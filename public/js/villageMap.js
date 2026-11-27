import {
  CROP_CATALOG,
  LIVESTOCK_CATALOG,
  VILLAGE_NPCS,
  VILLAGE_ZONES,
  advanceFarmPlot,
  buildGameQuestion,
  buyLivestock,
  computeRankInfo,
  esc,
  feedLivestock,
  findNearestVillageZone,
  getCostumeById,
  getHeroById,
  getLivestockStatus,
  getPetById,
  resolveSoccerShot,
  restAtHome
} from './logic.js';
import {
  $,
  ar,
  beep,
  commitGameRun,
  config,
  fanfare,
  gameProfile,
  prefs,
  setGameProfilePref,
  speak,
  toast
} from './state.js';
import { drawHeroWithCostumeAndPet, openVillageActivity } from './gameVillage.js';

const MAP_W = 1160;
const MAP_H = 660;

let villageOpen = false;
let villageRafId = 0;
let lastTs = 0;
let lastDrawTs = 0;
let activeSubModal = null; // null | 'koloseum' | 'rumah' | 'peternakan' | 'bola' | 'plaza'
let onExitToTitleFn = null;
let onStartDuelFn = null;

// Player walk state (spawns in clear promenade west of central plaza)
const heroWalk = {
  x: 430,
  y: 348,
  targetX: null,
  targetY: null,
  pendingZoneId: null,
  pendingNpcId: null,
  speed: 230
};

let lastPromptKey = '';

const heldKeys = new Set();

// Wandering NPC runtime state
const npcStates = VILLAGE_NPCS.map((n, idx) => ({
  ...n,
  x: n.path[0].x,
  y: n.path[0].y,
  dir: 1,
  t: idx * 0.25,
  speed: 0.14 + (idx % 3) * 0.03
}));

// Selected/focused NPC bubble (also auto-shows nearest within proximity!)
let activeNpcBubbleId = null;
let npcBubbleTimer = 0;

// Livestock roaming offsets inside Peternakan fence
const barnAnimals = [
  { id: 'chicken', x: 895, y: 470, vx: 18, phase: 0 },
  { id: 'goat', x: 965, y: 488, vx: -14, phase: 1.7 },
  { id: 'cow', x: 935, y: 530, vx: 11, phase: 3.1 }
];

// Active quiz modal inside Peternakan or Soccer
let barnQuiz = null; // { animalId, question, locked }
let homeSleeping = false;

// Soccer mini-game state
const soccer = {
  goals: 0,
  kicks: 0,
  targetGoals: 3,
  selectedDir: 'left', // 'left' | 'center' | 'right'
  keeperDir: 'center',
  ballPhase: 'ready', // 'ready' | 'flying' | 'result'
  lastMsg: 'Pilih arah tendangan lalu jawab 1 soal Arab untuk menendang!',
  quiz: null,
  finished: false
};

export function isVillageMapOpen() {
  return villageOpen;
}

export function configureVillageMap({ onExitToTitle, onStartDuel }) {
  onExitToTitleFn = onExitToTitle;
  onStartDuelFn = onStartDuel;
}

export function openVillageMap() {
  const overlay = $('gm-village-overlay');
  if (!overlay) return;
  villageOpen = true;
  activeSubModal = null;
  barnQuiz = null;
  soccer.quiz = null;
  homeSleeping = false;
  lastPromptKey = '';
  heldKeys.clear();
  heroWalk.targetX = null;
  heroWalk.targetY = null;
  heroWalk.pendingZoneId = null;
  heroWalk.pendingNpcId = null;
  overlay.classList.remove('hidden');
  renderVillageShell();
  drawVillageCanvas();
  startVillageLoop();
}

export function closeVillageMap({ silent = false } = {}) {
  villageOpen = false;
  activeSubModal = null;
  barnQuiz = null;
  soccer.quiz = null;
  homeSleeping = false;
  heldKeys.clear();
  cancelAnimationFrame(villageRafId);
  villageRafId = 0;
  const overlay = $('gm-village-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }
  if (!silent && typeof onExitToTitleFn === 'function') {
    onExitToTitleFn();
  }
}

function nextVillageQuestion() {
  return buildGameQuestion(config, {
    clsFilter: gameProfile.clsFilter || 'all',
    questionType: gameProfile.questionType || 'all'
  });
}

function awardVillageProgress(coins, xp, correctCount = 1) {
  commitGameRun({
    earnedCoins: Math.max(0, Math.round(coins)),
    earnedXp: Math.max(0, Math.round(xp)),
    score: 0,
    correctCount
  });
  updateHudCounters();
}

function updateHudCounters() {
  const cEl = $('gmv-map-coins');
  const eEl = $('gmv-map-energy');
  const rEl = $('gmv-map-rank');
  if (cEl) cEl.textContent = String(gameProfile.coins || 0);
  if (eEl) eEl.textContent = `${gameProfile.energy ?? 100}/100`;
  if (rEl) {
    const rank = computeRankInfo(gameProfile.xp);
    const pet = getPetById(gameProfile.equippedPet);
    rEl.textContent = `⭐ Lv.${rank.level} ${rank.title}${pet.id !== 'none' ? ` · 🐾 ${pet.name}` : ''}`;
  }
}

function triggerZoneAction(zoneId) {
  heldKeys.clear();
  heroWalk.targetX = null;
  heroWalk.targetY = null;
  heroWalk.pendingZoneId = null;

  if (zoneId === 'kebun' || zoneId === 'kolam' || zoneId === 'toko') {
    const mapAct = zoneId === 'kebun' ? 'garden' : zoneId === 'kolam' ? 'fishing' : 'shop';
    cancelAnimationFrame(villageRafId);
    villageRafId = 0;
    villageOpen = false;
    openVillageActivity(mapAct, {
      onReturnToVillage: () => {
        openVillageMap();
      }
    });
    return;
  }

  activeSubModal = zoneId;
  cancelAnimationFrame(villageRafId);
  villageRafId = 0;
  if (zoneId === 'bola') {
    soccer.goals = 0;
    soccer.kicks = 0;
    soccer.finished = false;
    soccer.ballPhase = 'ready';
    soccer.keeperDir = 'center';
    soccer.lastMsg = 'Pilih sudut gawang lalu jawab 1 soal Arab untuk menendang!';
    soccer.quiz = null;
  }
  renderSubModal();
}

function greetNpc(npc) {
  activeNpcBubbleId = npc.id;
  npcBubbleTimer = 5.5;
  const greeted = Array.isArray(gameProfile.greetedNpcs) ? gameProfile.greetedNpcs.slice() : [];
  if (!greeted.includes(npc.id)) {
    greeted.push(npc.id);
    setGameProfilePref({ greetedNpcs: greeted });
    awardVillageProgress(2, 5, 0);
    if (prefs.sound) beep(740, 0.1, 0.06);
    toast(`Menyapa ${npc.name}: "${npc.indo}" (+2 Koin, +5 XP)`, 'ok');
  } else {
    if (prefs.sound) beep(620, 0.07, 0.04);
  }
  updateNearestSign();
}

/* ==================== VILLAGE CANVAS RENDERER ==================== */
function updateVillageSim(dt) {
  const t = performance.now() / 1000;

  // Move NPCs smoothly along patrol segments
  for (const n of npcStates) {
    n.t += n.speed * dt * n.dir;
    if (n.t >= 1) {
      n.t = 1;
      n.dir = -1;
    } else if (n.t <= 0) {
      n.t = 0;
      n.dir = 1;
    }
    const a = n.path[0];
    const b = n.path[1];
    n.x = a.x + (b.x - a.x) * n.t;
    n.y = a.y + (b.y - a.y) * n.t;
  }

  // Roam livestock inside pasture
  for (const animal of barnAnimals) {
    animal.x += animal.vx * dt;
    if (animal.x > 1015) {
      animal.x = 1015;
      animal.vx *= -1;
    } else if (animal.x < 880) {
      animal.x = 880;
      animal.vx *= -1;
    }
    animal.phase += dt * 3;
  }

  if (npcBubbleTimer > 0) {
    npcBubbleTimer = Math.max(0, npcBubbleTimer - dt);
    if (npcBubbleTimer === 0) activeNpcBubbleId = null;
  }

  // Player keyboard movement (disabled when sub-modal open)
  if (!activeSubModal) {
    let dx = 0;
    let dy = 0;
    if (heldKeys.has('KeyA') || heldKeys.has('ArrowLeft')) dx -= 1;
    if (heldKeys.has('KeyD') || heldKeys.has('ArrowRight')) dx += 1;
    if (heldKeys.has('KeyW') || heldKeys.has('ArrowUp')) dy -= 1;
    if (heldKeys.has('KeyS') || heldKeys.has('ArrowDown')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      heroWalk.targetX = null;
      heroWalk.targetY = null;
      heroWalk.pendingZoneId = null;
      heroWalk.pendingNpcId = null;
      heroWalk.x = Math.max(55, Math.min(MAP_W - 55, heroWalk.x + (dx / len) * heroWalk.speed * dt));
      heroWalk.y = Math.max(85, Math.min(MAP_H - 42, heroWalk.y + (dy / len) * heroWalk.speed * dt));
    } else if (heroWalk.targetX !== null && heroWalk.targetY !== null) {
      const rx = heroWalk.targetX - heroWalk.x;
      const ry = heroWalk.targetY - heroWalk.y;
      const dist = Math.hypot(rx, ry);
      if (dist <= 10) {
        heroWalk.x = heroWalk.targetX;
        heroWalk.y = heroWalk.targetY;
        heroWalk.targetX = null;
        heroWalk.targetY = null;
        if (heroWalk.pendingZoneId) {
          const z = heroWalk.pendingZoneId;
          heroWalk.pendingZoneId = null;
          triggerZoneAction(z);
        } else if (heroWalk.pendingNpcId) {
          const npc = npcStates.find(n => n.id === heroWalk.pendingNpcId);
          heroWalk.pendingNpcId = null;
          if (npc) greetNpc(npc);
        }
      } else {
        heroWalk.x += (rx / dist) * heroWalk.speed * dt;
        heroWalk.y += (ry / dist) * heroWalk.speed * dt;
      }
    }
  }

  // Auto-detect nearest NPC for speech cloud display
  if (!activeNpcBubbleId) {
    let near = null;
    let nearD = 115;
    for (const n of npcStates) {
      const d = Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y);
      if (d < nearD) {
        near = n;
        nearD = d;
      }
    }
    if (near) {
      updateNearestSign(near);
    } else {
      updateNearestSign(null);
    }
  }
  void t;
}

function updateNearestSign(nearbyNpc = null) {
  const signEl = $('gmv-map-prompt');
  if (!signEl) return;
  const zone = findNearestVillageZone(heroWalk.x, heroWalk.y, VILLAGE_ZONES);
  const nextKey = zone ? `z:${zone.id}` : nearbyNpc ? `n:${nearbyNpc.id}` : 'tip';
  if (nextKey === lastPromptKey) return;
  lastPromptKey = nextKey;

  if (zone) {
    signEl.innerHTML = `<button type="button" class="gmv-enter-pill" id="gmv-btn-enter-zone">${zone.icon} Masuk <strong>${esc(zone.label)}</strong> (Enter)</button>`;
    $('gmv-btn-enter-zone')?.addEventListener('click', () => triggerZoneAction(zone.id));
    return;
  }
  if (nearbyNpc) {
    signEl.innerHTML = `<button type="button" class="gmv-enter-pill is-npc" id="gmv-btn-talk-npc">💬 Sapa <strong>${esc(nearbyNpc.name)}</strong> (E)</button>`;
    $('gmv-btn-talk-npc')?.addEventListener('click', () => greetNpc(nearbyNpc));
    return;
  }
  signEl.innerHTML = `<span class="gmv-walk-tip">🚶 Gerak: <b>WASD / Panah</b> atau <b>Klik bangunan/peta</b> untuk berjalan</span>`;
}

function drawRoundedBuildingLabel(c, x, y, title, icon) {
  c.save();
  c.font = '800 13px "Outfit", sans-serif';
  const txt = `${icon} ${title}`;
  const tw = c.measureText(txt).width + 20;
  c.fillStyle = 'rgba(9, 17, 34, 0.85)';
  c.strokeStyle = 'rgba(251, 191, 36, 0.65)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(x - tw / 2, y - 13, tw, 26, 9);
  c.fill();
  c.stroke();
  c.fillStyle = '#fde68a';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, x, y);
  c.restore();
}

function drawSpeechCloud(c, x, y, npc) {
  c.save();
  c.font = '700 16px "Amiri", serif';
  const arW = c.measureText(npc.arab).width;
  c.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
  const idW = c.measureText(npc.indo).width;
  const boxW = Math.min(290, Math.max(168, Math.max(arW, idW) + 26));
  const boxH = 56;
  const bx = Math.max(14, Math.min(MAP_W - boxW - 14, x - boxW / 2));
  const by = Math.max(12, y - 92);

  // Soft cloud shadow
  c.fillStyle = 'rgba(15, 23, 42, 0.28)';
  c.beginPath();
  c.roundRect(bx + 3, by + 4, boxW, boxH, 16);
  c.fill();

  // White cloud body
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0f172a';
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(bx, by, boxW, boxH, 16);
  c.fill();
  c.stroke();

  // Speech tail pointing down toward NPC
  const tailX = Math.max(bx + 18, Math.min(bx + boxW - 18, x));
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(tailX - 7, by + boxH - 1);
  c.lineTo(tailX, by + boxH + 10);
  c.lineTo(tailX + 7, by + boxH - 1);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(tailX - 7, by + boxH);
  c.lineTo(tailX, by + boxH + 10);
  c.lineTo(tailX + 7, by + boxH);
  c.stroke();

  // Arabic text + Indonesian meaning
  c.fillStyle = '#0f172a';
  c.textAlign = 'center';
  c.font = '700 16px "Amiri", serif';
  c.fillText(ar(npc.arab), bx + boxW / 2, by + 21, boxW - 16);
  c.fillStyle = '#1d4ed8';
  c.font = '700 11px "Plus Jakarta Sans", sans-serif';
  c.fillText(npc.indo, bx + boxW / 2, by + 41, boxW - 16);
  c.restore();
}

function drawVillageCanvas() {
  const cvs = $('gm-village-canvas');
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const t = performance.now() / 1000;
  const nowMs = Date.now();

  // 1. Lush Oasis Terrain Gradient
  const bg = c.createLinearGradient(0, 0, 0, MAP_H);
  bg.addColorStop(0, '#1e5b43');
  bg.addColorStop(0.55, '#2b7a53');
  bg.addColorStop(1, '#226546');
  c.fillStyle = bg;
  c.fillRect(0, 0, MAP_W, MAP_H);

  // Subtle sunlit meadow patches
  c.fillStyle = 'rgba(134, 239, 172, 0.08)';
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.ellipse(130 + (i % 4) * 295, 110 + Math.floor(i / 4) * 390, 120, 62, 0.2, 0, Math.PI * 2);
    c.fill();
  }

  // 2. Warm Sandstone Footpaths radiating from Central Plaza
  c.strokeStyle = '#d6b47c';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 44;
  c.beginPath();
  // Cross roads
  c.moveTo(200, 175);
  c.lineTo(580, 325);
  c.lineTo(960, 175);
  c.moveTo(580, 125);
  c.lineTo(580, 515);
  c.moveTo(205, 485);
  c.lineTo(580, 325);
  c.lineTo(950, 500);
  c.moveTo(580, 325);
  c.lineTo(950, 332);
  c.stroke();

  c.strokeStyle = '#ebd4a7';
  c.lineWidth = 30;
  c.stroke();

  // Central Fountain Plaza Circle
  c.fillStyle = '#e7cfa0';
  c.strokeStyle = '#92400e';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(580, 325, 62, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Fountain water
  c.fillStyle = '#0ea5e9';
  c.beginPath();
  c.arc(580, 325, 25, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#bae6fd';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(580, 325, 10 + ((t * 14) % 14), 0, Math.PI * 2);
  c.stroke();

  // 3. KOLOSEUM HIKMAH (North: 580, 110)
  c.save();
  c.translate(580, 108);
  c.fillStyle = '#b45309';
  c.strokeStyle = '#451a03';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(0, 12, 115, 56, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.ellipse(0, 0, 106, 48, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#78350f';
  c.beginPath();
  c.ellipse(0, 2, 74, 30, 0, 0, Math.PI * 2);
  c.fill();
  // Arches
  c.fillStyle = '#451a03';
  for (let a = -3; a <= 3; a++) {
    c.beginPath();
    c.roundRect(a * 26 - 7, 26, 14, 18, [7, 7, 0, 0]);
    c.fill();
  }
  // Flags
  c.fillStyle = '#ef4444';
  c.fillRect(-92, -52, 22, 13);
  c.fillRect(70, -52, 22, 13);
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-92, -54);
  c.lineTo(-92, -16);
  c.moveTo(92, -54);
  c.lineTo(92, -16);
  c.stroke();
  c.restore();

  // 4. RUMAH SANTRI (NW: 200, 155)
  c.save();
  c.translate(200, 155);
  c.fillStyle = '#fef3c7';
  c.strokeStyle = '#78350f';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-64, -26, 128, 72, 10);
  c.fill();
  c.stroke();
  // Warm terracotta roof & crescent dome
  c.fillStyle = '#c2410c';
  c.beginPath();
  c.moveTo(-76, -24);
  c.lineTo(0, -68);
  c.lineTo(76, -24);
  c.closePath();
  c.fill();
  c.stroke();
  // Door & glowing windows
  c.fillStyle = '#78350f';
  c.beginPath();
  c.roundRect(-16, 10, 32, 36, [14, 14, 0, 0]);
  c.fill();
  c.fillStyle = '#fbbf24';
  c.fillRect(-48, -4, 22, 20);
  c.fillRect(26, -4, 22, 20);
  c.restore();

  // 5. TOKO & BAZAR KOSTUM (NE: 960, 155)
  c.save();
  c.translate(960, 155);
  c.fillStyle = '#fffbeb';
  c.strokeStyle = '#1e3a8a';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-68, -22, 136, 68, 10);
  c.fill();
  c.stroke();
  // Striped market awning
  const stripes = ['#1d4ed8', '#fbbf24', '#1d4ed8', '#fbbf24', '#1d4ed8', '#fbbf24'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = stripes[i];
    c.fillRect(-74 + i * 24.6, -42, 24.6, 24);
  }
  c.strokeStyle = '#0f172a';
  c.strokeRect(-74, -42, 148, 24);
  // Display counter
  c.fillStyle = '#92400e';
  c.fillRect(-46, 20, 92, 16);
  c.restore();

  // 6. KEBUN OASIS WITH LIVE GROWING PLANTS (SW: 205, 485)
  c.save();
  c.translate(205, 485);
  c.fillStyle = '#5c3a21';
  c.strokeStyle = '#3b2313';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-115, -72, 230, 142, 16);
  c.fill();
  c.stroke();
  const plots = gameProfile.farmPlots || [];
  for (let i = 0; i < 6; i++) {
    const px = -70 + (i % 3) * 70;
    const py = -28 + Math.floor(i / 3) * 58;
    const info = advanceFarmPlot(plots[i], nowMs, CROP_CATALOG);
    c.fillStyle = info.status === 'ready' ? '#713f12' : '#452814';
    c.strokeStyle = info.status === 'ready' ? '#fbbf24' : '#78350f';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(px - 26, py - 20, 52, 40, 8);
    c.fill();
    c.stroke();
    if (info.status === 'growing') {
      c.fillStyle = '#22c55e';
      const sz = info.stage === 1 ? 7 : 12;
      c.beginPath();
      c.arc(px, py - 2 + Math.sin(t * 3 + i) * 1.5, sz, 0, Math.PI * 2);
      c.fill();
    } else if (info.status === 'ready' && info.crop) {
      c.fillStyle = info.crop.leaf;
      c.beginPath();
      c.arc(px, py - 6 + Math.sin(t * 4 + i) * 2, 13, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = info.crop.color;
      c.beginPath();
      c.arc(px + 5, py + 2, 6, 0, Math.PI * 2);
      c.arc(px - 5, py + 3, 5, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();

  // 7. KOLAM MANCING OASIS (South-Center: 580, 515)
  c.save();
  c.translate(580, 515);
  c.fillStyle = '#0284c7';
  c.strokeStyle = '#d6b47c';
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(0, 0, 128, 72, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Shimmer & swimming fish
  c.strokeStyle = 'rgba(224, 242, 254, 0.45)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(-32, -8, 12 + ((t * 16) % 18), 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 3; i++) {
    const fx = Math.sin(t * 1.2 + i * 2.1) * 68;
    const fy = -22 + i * 24;
    c.fillStyle = 'rgba(7, 29, 54, 0.42)';
    c.beginPath();
    c.ellipse(fx, fy, 11, 5, 0, 0, Math.PI * 2);
    c.fill();
  }
  // Wooden pier
  c.fillStyle = '#78350f';
  c.fillRect(-16, -78, 32, 46);
  c.restore();

  // 8. PETERNAKAN BAROKAH WITH LIVING COW, GOAT, CHICKEN (SE: 950, 500)
  c.save();
  c.translate(950, 500);
  c.fillStyle = '#65a30d';
  c.strokeStyle = '#92400e';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(-118, -70, 236, 142, 16);
  c.fill();
  c.stroke();
  // Fence posts along top & bottom edges
  c.fillStyle = '#d6b47c';
  for (let fx = -102; fx <= 102; fx += 34) {
    c.fillRect(fx - 3, -74, 6, 10);
    c.fillRect(fx - 3, 66, 6, 10);
  }
  // Wooden Barn Top-Right with cross beam
  c.fillStyle = '#991b1b';
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(45, -62, 60, 44, 6);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(55, -52);
  c.lineTo(95, -24);
  c.moveTo(95, -52);
  c.lineTo(55, -24);
  c.stroke();
  c.restore();

  // Draw owned livestock roaming in Peternakan pasture!
  const ls = gameProfile.livestock || {};
  for (const b of barnAnimals) {
    if (!ls[b.id]?.owned) continue;
    const bob = Math.abs(Math.sin(b.phase)) * 3;
    const facing = b.vx >= 0 ? 1 : -1;
    c.save();
    c.translate(b.x, b.y - bob);
    c.scale(facing, 1);
    if (b.id === 'chicken') {
      c.fillStyle = '#fef08a';
      c.strokeStyle = '#78350f';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#ef4444';
      c.fillRect(-1, -11, 5, 4);
      c.fillStyle = '#f97316';
      c.beginPath();
      c.moveTo(10, -2);
      c.lineTo(16, 0);
      c.lineTo(10, 3);
      c.closePath();
      c.fill();
      c.fillStyle = '#0f172a';
      c.fillRect(4, -3, 2.5, 2.5);
    } else if (b.id === 'goat') {
      c.fillStyle = '#f1f5f9';
      c.strokeStyle = '#334155';
      c.lineWidth = 2;
      c.beginPath();
      c.roundRect(-14, -10, 26, 16, 6);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(13, -12, 6, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#0f172a';
      c.fillRect(14, -13, 2.5, 2.5);
    } else if (b.id === 'cow') {
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#0f172a';
      c.lineWidth = 2.2;
      c.beginPath();
      c.roundRect(-19, -14, 36, 22, 8);
      c.fill();
      c.stroke();
      c.fillStyle = '#1e293b';
      c.beginPath();
      c.arc(-4, -5, 6, 0, Math.PI * 2);
      c.arc(8, 1, 4.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(18, -14, 8, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#0f172a';
      c.fillRect(20, -16, 2.5, 2.5);
    }
    c.restore();
  }

  // 9. LAPANGAN BOLA PADANG PASIR (East: 950, 332)
  c.save();
  c.translate(950, 332);
  c.fillStyle = '#15803d';
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(-94, -52, 188, 104, 10);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(0, -52);
  c.lineTo(0, 52);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 20, 0, Math.PI * 2);
  c.stroke();
  // Goals
  c.strokeStyle = '#fef08a';
  c.lineWidth = 3;
  c.strokeRect(-98, -18, 8, 36);
  c.strokeRect(90, -18, 8, 36);
  // Rolling ball
  const ballX = Math.sin(t * 1.8) * 32;
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0f172a';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(ballX, 0, 7, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();

  // Palm trees & decorative oasis rocks
  const palms = [
    [72, 82],
    [355, 92],
    [795, 92],
    [1088, 86],
    [76, 335],
    [405, 588],
    [755, 588],
    [1088, 598]
  ];
  for (const [px, py] of palms) {
    c.save();
    c.translate(px, py);
    c.fillStyle = '#78350f';
    c.fillRect(-4, -18, 8, 22);
    c.fillStyle = '#16a34a';
    for (let k = 0; k < 5; k++) {
      c.save();
      c.translate(0, -18);
      c.rotate(k * 1.25 + Math.sin(t * 2 + px) * 0.06);
      c.beginPath();
      c.ellipse(12, 0, 14, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  }

  // Highlight nearest zone ring under hero
  const nearestZone = findNearestVillageZone(heroWalk.x, heroWalk.y, VILLAGE_ZONES);
  if (nearestZone) {
    c.save();
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    c.beginPath();
    c.arc(nearestZone.x, nearestZone.y, nearestZone.r - 12, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // Click-to-walk target ripple
  if (heroWalk.targetX !== null && heroWalk.targetY !== null) {
    c.save();
    c.strokeStyle = '#fde68a';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(heroWalk.targetX, heroWalk.targetY, 10 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  // 10. WANDERING NPCs
  for (const n of npcStates) {
    const bob = Math.sin(t * 6 + n.x * 0.05) * 2;
    c.save();
    c.translate(n.x, n.y + bob);
    c.fillStyle = 'rgba(0,0,0,0.32)';
    c.beginPath();
    c.ellipse(0, 6, 13, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = n.robe;
    c.strokeStyle = '#091122';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-10, -18, 20, 22, 7);
    c.fill();
    c.stroke();
    c.fillStyle = '#fde68a';
    c.beginPath();
    c.arc(0, -24, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = n.accent;
    c.fillRect(-8, -32, 16, 5);
    c.fillStyle = '#ffffff';
    c.font = '700 10.5px "Outfit", sans-serif';
    c.textAlign = 'center';
    c.fillText(n.name, 0, 19);
    c.restore();
  }

  // 11. PLAYER HERO + EQUIPPED COSTUME + EQUIPPED PET
  c.save();
  c.translate(heroWalk.x, heroWalk.y);
  c.scale(0.56, 0.56);
  drawHeroWithCostumeAndPet(
    c,
    0,
    0,
    getHeroById(gameProfile.heroId),
    getCostumeById(gameProfile.equippedCostume),
    gameProfile.equippedPet,
    t
  );
  c.restore();

  // 12. BUILDING SIGNS (drawn crisp above buildings)
  for (const z of VILLAGE_ZONES) {
    drawRoundedBuildingLabel(c, z.x, z.y + (z.id === 'koloseum' ? 54 : z.id === 'plaza' ? 44 : 58), z.label, z.icon);
  }

  // 13. NPC ARABIC SPEECH CLOUDS ("Awan bicara")
  let shownBubbleNpc = npcStates.find(n => n.id === activeNpcBubbleId) || null;
  if (!shownBubbleNpc) {
    let minD = 120;
    for (const n of npcStates) {
      const d = Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y);
      if (d < minD) {
        minD = d;
        shownBubbleNpc = n;
      }
    }
  }
  if (shownBubbleNpc) {
    drawSpeechCloud(c, shownBubbleNpc.x, shownBubbleNpc.y, shownBubbleNpc);
  }
}

function startVillageLoop() {
  cancelAnimationFrame(villageRafId);
  lastTs = 0;
  lastDrawTs = 0;
  const tick = ts => {
    if (!villageOpen || activeSubModal) {
      villageRafId = 0;
      return;
    }
    if (!lastTs) lastTs = ts;
    if (!lastDrawTs || ts - lastDrawTs >= 32) {
      const dt = Math.min(0.06, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      lastDrawTs = ts;
      updateVillageSim(dt);
      drawVillageCanvas();
    }
    villageRafId = requestAnimationFrame(tick);
  };
  villageRafId = requestAnimationFrame(tick);
}

/* ==================== VILLAGE SHELL & QUICK BAR ==================== */
function renderVillageShell() {
  const root = $('gm-village-overlay');
  if (!root) return;
  const rank = computeRankInfo(gameProfile.xp);
  const pet = getPetById(gameProfile.equippedPet);

  root.innerHTML = `
    <div class="gmv-shell gmv-map-shell">
      <div class="gmv-topbar">
        <div class="gmv-top-left">
          <span class="gmv-top-kicker">PETUALANGAN SANTAI · DESA HIKMAH</span>
          <div class="gmv-top-sub">Jelajahi bangunan desa, temui warga berbahasa Arab, berkebun, beternak &amp; main bola!</div>
        </div>
        <div class="gmv-top-right">
          <div class="gmv-energy-pill tabular-num">⚡ Energi <strong id="gmv-map-energy">${gameProfile.energy ?? 100}/100</strong></div>
          <div class="gmv-coin-pill tabular-num">🪙 <strong id="gmv-map-coins">${gameProfile.coins}</strong> Koin</div>
          <div class="gmv-rank-pill tabular-num" id="gmv-map-rank">⭐ Lv.${rank.level} ${esc(rank.title)}${pet.id !== 'none' ? ` · 🐾 ${esc(pet.name)}` : ''}</div>
          <button type="button" class="gmv-close-btn" id="gmv-btn-exit-map">Kembali ke Menu</button>
        </div>
      </div>

      <div class="gmv-map-stage">
        <canvas id="gm-village-canvas" width="${MAP_W}" height="${MAP_H}" tabindex="0" aria-label="Peta interaktif Desa Hikmah"></canvas>
        <div class="gmv-map-controls-bar">
          <div class="gmv-map-prompt" id="gmv-map-prompt"></div>

          <div class="gmv-dpad" aria-label="Kontrol arah sentuh">
            <button type="button" data-dir="ArrowUp" aria-label="Jalan ke atas">▲</button>
            <div class="gmv-dpad-mid">
              <button type="button" data-dir="ArrowLeft" aria-label="Jalan ke kiri">◀</button>
              <button type="button" data-dir="ArrowDown" aria-label="Jalan ke bawah">▼</button>
              <button type="button" data-dir="ArrowRight" aria-label="Jalan ke kanan">▶</button>
            </div>
          </div>
        </div>
      </div>

      <div class="gmv-zone-bar" aria-label="Pintas lokasi Desa Hikmah">
        ${VILLAGE_ZONES.map(
          z => `<button type="button" class="gmv-zone-chip" data-zone="${esc(z.id)}">
            <span>${z.icon}</span>
            <span>${esc(z.label)}</span>
          </button>`
        ).join('')}
      </div>

      <div id="gmv-submodal-host"></div>
    </div>
  `;

  $('gmv-btn-exit-map')?.addEventListener('click', () => closeVillageMap());

  root.querySelectorAll('[data-zone]').forEach(btn => {
    btn.addEventListener('click', () => triggerZoneAction(btn.dataset.zone));
  });

  // Canvas click-to-walk / click building / click NPC
  const cvs = $('gm-village-canvas');
  cvs?.addEventListener('click', e => {
    if (activeSubModal) return;
    const rect = cvs.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const my = ((e.clientY - rect.top) / rect.height) * MAP_H;

    // Check NPC click first
    for (const n of npcStates) {
      if (Math.hypot(mx - n.x, my - n.y) <= 34) {
        if (Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y) <= 135) {
          greetNpc(n);
        } else {
          heroWalk.targetX = n.x;
          heroWalk.targetY = n.y + 32;
          heroWalk.pendingNpcId = n.id;
          heroWalk.pendingZoneId = null;
        }
        return;
      }
    }

    // Check Building Zone click
    const zone = findNearestVillageZone(mx, my, VILLAGE_ZONES);
    if (zone) {
      if (Math.hypot(heroWalk.x - zone.x, heroWalk.y - zone.y) <= zone.r + 45) {
        triggerZoneAction(zone.id);
      } else {
        heroWalk.targetX = zone.x;
        heroWalk.targetY = zone.y + 18;
        heroWalk.pendingZoneId = zone.id;
        heroWalk.pendingNpcId = null;
      }
      return;
    }

    // Walk to empty ground spot
    heroWalk.targetX = Math.max(55, Math.min(MAP_W - 55, mx));
    heroWalk.targetY = Math.max(85, Math.min(MAP_H - 42, my));
    heroWalk.pendingZoneId = null;
    heroWalk.pendingNpcId = null;
  });

  // Mobile touch D-Pad press & release
  root.querySelectorAll('[data-dir]').forEach(btn => {
    const code = btn.dataset.dir;
    const down = ev => {
      ev.preventDefault();
      heldKeys.add(code);
    };
    const up = () => heldKeys.delete(code);
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  updateNearestSign();
}

/* ==================== SUB-MODALS (KOLOSEUM, RUMAH, PETERNAKAN, BOLA, MISI) ==================== */
function closeSubModal() {
  activeSubModal = null;
  barnQuiz = null;
  soccer.quiz = null;
  homeSleeping = false;
  const host = $('gmv-submodal-host');
  if (host) host.innerHTML = '';
  updateHudCounters();
  drawVillageCanvas();
  startVillageLoop();
}

function renderSubModal() {
  const host = $('gmv-submodal-host');
  if (!host) return;
  if (!activeSubModal) {
    host.innerHTML = '';
    return;
  }

  if (activeSubModal === 'koloseum') {
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Koloseum Hikmah">
        <div class="gmv-modal-box">
          <div class="gmv-quiz-kicker">🏟️ KOLOSEUM HIKMAH · ARENA PERTANDINGAN</div>
          <h3>Pilih Mode Pertandingan</h3>
          <p class="gmv-modal-desc">Uji ketangkasan kosakata &amp; materi Bahasa Arab di arena kebanggaan desa!</p>
          <div class="gmv-col-grid">
            <button type="button" class="gmv-col-card" id="gmv-col-duel1p">
              <span class="gmv-col-ico">⚔️</span>
              <strong>Duel Benteng (Aksi)</strong>
              <small>Kalahkan pasukan bayangan &amp; Raja Bayangan lewat 3 babak!</small>
            </button>
            <button type="button" class="gmv-col-card is-gold" id="gmv-col-duel2p">
              <span class="gmv-col-ico">⚡</span>
              <strong>Adu Cepat 2 Pemain</strong>
              <small>Lomba 1 layar (Pemain 1 vs Pemain 2) cocok untuk teman sebangku!</small>
            </button>
          </div>
          <div class="gmv-modal-foot">
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-col-duel1p')?.addEventListener('click', () => {
      closeVillageMap({ silent: true });
      if (typeof onStartDuelFn === 'function') onStartDuelFn();
    });
    $('gmv-col-duel2p')?.addEventListener('click', () => {
      cancelAnimationFrame(villageRafId);
      villageRafId = 0;
      villageOpen = false;
      activeSubModal = null;
      openVillageActivity('duel2p', {
        onReturnToVillage: () => openVillageMap()
      });
    });
    return;
  }

  if (activeSubModal === 'rumah') {
    const energy = gameProfile.energy ?? 100;
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Rumah Santri">
        <div class="gmv-modal-box">
          <div class="gmv-quiz-kicker">🏡 RUMAH SANTRI · ISTIRAHAT &amp; ENERGI</div>
          <h3>${homeSleeping ? '🌙 Selamat Istirahat…' : 'Waktunya Memulihkan Tenaga!'}</h3>
          <div class="gmv-home-scene">
            <div class="gmv-home-art">${homeSleeping ? '🛌💤' : '🏡🕯️'}</div>
            <div class="ar gmv-home-ar">${ar('اَلْحَمْدُ لِلّٰهِ الَّذِي أَحْيَانَا')}</div>
            <small>Segala puji bagi Allah yang menghidupkan kita dengan penuh semangat.</small>
          </div>
          <div class="gmv-energy-meter">
            <span>Energi Santri: <strong class="tabular-num">${energy} / 100</strong></span>
            <div class="gmv-plot-bar"><span style="width:${energy}%"></span></div>
          </div>
          <div class="gmv-modal-foot is-center">
            <button type="button" class="gmv-btn-cast" id="gmv-btn-sleep">${homeSleeping ? 'Pulih Penuh!' : '🛌 Tidur & Kumpulkan Energi (+Poin)'}</button>
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Keluar Rumah</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-btn-sleep')?.addEventListener('click', () => {
      const res = restAtHome(gameProfile, Date.now(), 25);
      setGameProfilePref(res.profile);
      homeSleeping = true;
      updateHudCounters();
      if (prefs.sound) fanfare();
      if (res.awardBonus) {
        toast(`Energi 100%! Dapat +${res.bonusCoins} Koin & +${res.bonusXp} XP semangat!`, 'ok');
      } else {
        toast(`Energi pulih ke 100%! (Bonus poin berikutnya ${res.cooldownRemainingSec}d lagi)`, 'ok');
      }
      renderSubModal();
    });
    return;
  }

  if (activeSubModal === 'peternakan') {
    const nowMs = Date.now();
    const ls = gameProfile.livestock || {};
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Peternakan Barokah">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🐄 PETERNAKAN BAROKAH · SAPI, KAMBING &amp; AYAM</div>
          <h3>Rawat Hewan &amp; Panen Hasil Ternak</h3>
          <p class="gmv-modal-desc">Beri makan hewan ternak dengan menjawab 1 soal Bahasa Arab untuk mendapatkan Telur, Susu, dan Koin!</p>

          <div class="gmv-barn-grid">
            ${LIVESTOCK_CATALOG.map(a => {
              const st = getLivestockStatus(ls[a.id], nowMs, a);
              return `<div class="gmv-barn-card ${st.owned ? 'is-owned' : ''}">
                <div class="gmv-barn-emoji">${a.emoji}</div>
                <strong>${esc(a.name)}</strong>
                <div class="ar gmv-barn-ar">${esc(ar(a.arab))}</div>
                <small>Hasil: ${esc(a.product)} (+${a.feedCoins} Koin)</small>
                ${
                  !st.owned
                    ? `<button type="button" class="gmv-shop-btn" data-barn-buy="${esc(a.id)}">Pelihara (${a.buyCost} Koin)</button>`
                    : st.ready
                      ? `<button type="button" class="gmv-shop-btn is-own" data-barn-feed="${esc(a.id)}">🌾 Beri Makan (Jawab Soal)</button>`
                      : `<div class="gmv-barn-wait">Sudah kenyang · ${st.remainingSec}d lagi</div>`
                }
              </div>`;
            }).join('')}
          </div>

          ${
            barnQuiz
              ? `<div class="gmv-inline-quiz">
                  <div class="gmv-quiz-kicker">BERI MAKAN ${esc(barnQuiz.animalName)} · ${esc(barnQuiz.question.meta)}</div>
                  ${barnQuiz.question.arab ? `<div class="ar gmv-quiz-arab">${esc(ar(barnQuiz.question.arab))}</div>` : ''}
                  <p class="gmv-quiz-question">${esc(barnQuiz.question.promptText)}</p>
                  <div class="gmv-quiz-opts">
                    ${barnQuiz.question.options
                      .map(
                        (o, i) => `<button type="button" class="gmv-quiz-opt" data-bopt="${i}">
                          <span class="gmv-opt-key">${i + 1}</span><span>${esc(o.text)}</span>
                        </button>`
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          <div class="gmv-modal-foot">
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    host.querySelectorAll('[data-barn-buy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = buyLivestock(gameProfile, btn.dataset.barnBuy);
        if (!res.ok) {
          toast(res.error, 'err');
          return;
        }
        setGameProfilePref(res.profile);
        updateHudCounters();
        if (prefs.sound) fanfare();
        toast(`Berhasil memelihara ${res.animal.name}! Lihat di kandang desa!`, 'ok');
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-barn-feed]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.barnFeed;
        const a = LIVESTOCK_CATALOG.find(x => x.id === id);
        barnQuiz = { animalId: id, animalName: a?.name || 'Ternak', question: nextVillageQuestion() };
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-bopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!barnQuiz) return;
        const idx = Number(btn.dataset.bopt);
        const opt = barnQuiz.question.options[idx];
        if (!opt?.isCorrect) {
          btn.classList.add('is-wrong');
          if (prefs.sound) beep(200, 0.12, 0.06);
          toast('Jawaban kurang tepat, coba pilihan lain!', 'err');
          return;
        }
        const res = feedLivestock(gameProfile, barnQuiz.animalId, Date.now());
        barnQuiz = null;
        if (res.ok) {
          setGameProfilePref(res.profile);
          awardVillageProgress(0, 0, 1);
          if (prefs.sound) fanfare();
          toast(`Mantap! Panen ${res.animal.product} (+${res.coins} Koin, +${res.xp} XP)!`, 'ok');
        }
        renderSubModal();
      });
    });
    return;
  }

  if (activeSubModal === 'bola') {
    const dirs = [
      { id: 'left', label: '↖ Sudut Kiri' },
      { id: 'center', label: '⬆ Tengah' },
      { id: 'right', label: '↗ Sudut Kanan' }
    ];
    const keeperX = soccer.keeperDir === 'left' ? '22%' : soccer.keeperDir === 'right' ? '78%' : '50%';
    const ballPos =
      soccer.ballPhase === 'flying'
        ? soccer.selectedDir === 'left'
          ? 'left:20%;top:28%'
          : soccer.selectedDir === 'right'
            ? 'left:80%;top:28%'
            : 'left:50%;top:24%'
        : 'left:50%;top:80%';

    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Lapangan Bola Bahasa Arab">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">⚽ LAPANGAN BOLA OASIS · كُرَةُ الْقَدَمِ</div>
          <h3>Tendangan Penalti Bahasa Arab (Gol: <span class="tabular-num">${soccer.goals} / ${soccer.targetGoals}</span>)</h3>

          <div class="gmv-soccer-pitch">
            <div class="gmv-soccer-goal">
              <div class="gmv-keeper" style="left:${keeperX}">🧤</div>
            </div>
            <div class="gmv-soccer-ball" style="${ballPos}">⚽</div>
            <div class="gmv-soccer-msg">${esc(soccer.lastMsg)}</div>
          </div>

          ${
            soccer.finished
              ? `<div class="gmv-soccer-win">
                  <strong>🏆 JUARA PENALTI! Kamu mencetak ${soccer.targetGoals} Gol!</strong>
                  <div class="gmv-modal-foot is-center">
                    <button type="button" class="gmv-btn-cast" id="gmv-soccer-again">Main Penalti Lagi</button>
                    <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
                  </div>
                </div>`
              : soccer.quiz
                ? `<div class="gmv-inline-quiz">
                    <div class="gmv-quiz-kicker">TENDANG KE ${esc(soccer.selectedDir.toUpperCase())} · ${esc(soccer.quiz.meta)}</div>
                    ${soccer.quiz.arab ? `<div class="ar gmv-quiz-arab">${esc(ar(soccer.quiz.arab))}</div>` : ''}
                    <p class="gmv-quiz-question">${esc(soccer.quiz.promptText)}</p>
                    <div class="gmv-quiz-opts">
                      ${soccer.quiz.options
                        .map(
                          (o, i) => `<button type="button" class="gmv-quiz-opt" data-sopt="${i}">
                            <span class="gmv-opt-key">${i + 1}</span><span>${esc(o.text)}</span>
                          </button>`
                        )
                        .join('')}
                    </div>
                  </div>`
                : `<div class="gmv-soccer-controls">
                    <div class="gmv-dir-row">
                      ${dirs
                        .map(
                          d => `<button type="button" class="gmv-dir-btn ${soccer.selectedDir === d.id ? 'on' : ''}" data-sdir="${d.id}">${d.label}</button>`
                        )
                        .join('')}
                    </div>
                    <div class="gmv-modal-foot is-center">
                      <button type="button" class="gmv-btn-cast" id="gmv-btn-kick">⚽ Siap Tendang (Jawab Soal)</button>
                      <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
                    </div>
                  </div>`
          }
        </div>
      </div>
    `;

    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-soccer-again')?.addEventListener('click', () => triggerZoneAction('bola'));
    host.querySelectorAll('[data-sdir]').forEach(btn => {
      btn.addEventListener('click', () => {
        soccer.selectedDir = btn.dataset.sdir;
        renderSubModal();
      });
    });
    $('gmv-btn-kick')?.addEventListener('click', () => {
      soccer.quiz = nextVillageQuestion();
      soccer.ballPhase = 'ready';
      renderSubModal();
    });
    host.querySelectorAll('[data-sopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!soccer.quiz) return;
        const idx = Number(btn.dataset.sopt);
        const opt = soccer.quiz.options[idx];
        const dirPool = ['left', 'center', 'right'];
        const keeperDir = dirPool[Math.floor(Math.random() * dirPool.length)];
        soccer.keeperDir = keeperDir;
        soccer.kicks += 1;
        soccer.ballPhase = 'flying';
        const outcome = resolveSoccerShot(soccer.selectedDir, keeperDir, Boolean(opt?.isCorrect));
        soccer.lastMsg = outcome.label;
        soccer.quiz = null;

        if (outcome.goal) {
          soccer.goals += 1;
          if (prefs.sound) fanfare();
          if (soccer.goals >= soccer.targetGoals) {
            soccer.finished = true;
            setGameProfilePref({ soccerWins: (gameProfile.soccerWins || 0) + 1 });
            awardVillageProgress(24, 36, soccer.targetGoals);
            toast('GOOOL Penalti Menang! +24 Koin & +36 XP!', 'ok');
          } else {
            awardVillageProgress(6, 10, 1);
          }
        } else {
          if (prefs.sound) beep(200, 0.14, 0.07);
        }
        renderSubModal();
      });
    });
    return;
  }

  if (activeSubModal === 'plaza') {
    const greetedCount = (gameProfile.greetedNpcs || []).length;
    const farmFishCount = (gameProfile.totalHarvests || 0) + (gameProfile.totalFish || 0);
    const activeCount = (gameProfile.soccerWins || 0) + (gameProfile.gamesPlayed || 0);
    const m1 = greetedCount >= 2;
    const m2 = farmFishCount >= 1;
    const m3 = activeCount >= 1;
    const allDone = m1 && m2 && m3;

    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Alun-Alun Misi Desa">
        <div class="gmv-modal-box">
          <div class="gmv-quiz-kicker">📜 ALUN-ALUN DESA HIKMAH · MISI SANTRI</div>
          <h3>Papan Misi &amp; Hikmah Desa</h3>
          <div class="gmv-quest-list">
            <div class="gmv-quest-row ${m1 ? 'is-done' : ''}">
              <span>${m1 ? '✅' : '⬜'}</span>
              <span>Sapa minimal 2 warga desa Arab (<strong>${Math.min(2, greetedCount)}/2</strong>)</span>
            </div>
            <div class="gmv-quest-row ${m2 ? 'is-done' : ''}">
              <span>${m2 ? '✅' : '⬜'}</span>
              <span>Panen Kebun Oasis atau Tangkap Ikan (<strong>${Math.min(1, farmFishCount)}/1</strong>)</span>
            </div>
            <div class="gmv-quest-row ${m3 ? 'is-done' : ''}">
              <span>${m3 ? '✅' : '⬜'}</span>
              <span>Main Koloseum atau Menang Sepak Bola (<strong>${Math.min(1, activeCount)}/1</strong>)</span>
            </div>
          </div>
          <div class="gmv-modal-foot is-center">
            ${
              gameProfile.dailyClaimed
                ? '<span class="gmv-claimed-tag">🎁 Peti Hadiah Desa Sudah Diklaim!</span>'
                : `<button type="button" class="gmv-btn-cast" id="gmv-claim-chest" ${allDone ? '' : 'disabled'}>🎁 Klaim Peti (+30 Koin &amp; +40 XP)</button>`
            }
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Tutup</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-claim-chest')?.addEventListener('click', () => {
      if (!allDone || gameProfile.dailyClaimed) return;
      setGameProfilePref({ dailyClaimed: true });
      awardVillageProgress(30, 40, 0);
      if (prefs.sound) fanfare();
      toast('Peti Misi Desa dibuka! +30 Koin & +40 XP!', 'ok');
      renderSubModal();
    });
  }
}

export function handleVillageMapKeydown(e) {
  if (!villageOpen) return false;
  if (e.code === 'Escape') {
    e.preventDefault();
    if (activeSubModal) closeSubModal();
    else closeVillageMap();
    return true;
  }

  if (activeSubModal) {
    if (barnQuiz || soccer.quiz) {
      const idxMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
      if (e.code in idxMap) {
        e.preventDefault();
        const attr = barnQuiz ? 'data-bopt' : 'data-sopt';
        $('gmv-submodal-host')?.querySelector(`[${attr}="${idxMap[e.code]}"]`)?.click();
        return true;
      }
    }
    return true;
  }

  if (e.code === 'Enter') {
    const z = findNearestVillageZone(heroWalk.x, heroWalk.y, VILLAGE_ZONES);
    if (z) {
      e.preventDefault();
      triggerZoneAction(z.id);
      return true;
    }
  }
  if (e.code === 'KeyE') {
    const nearNpc = npcStates.find(n => Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y) < 120);
    if (nearNpc) {
      e.preventDefault();
      greetNpc(nearNpc);
      return true;
    }
  }

  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
    heldKeys.add(e.code);
    return true;
  }
  return true;
}

export function handleVillageMapKeyup(e) {
  heldKeys.delete(e.code);
}
