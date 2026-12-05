import {
  CROP_CATALOG,
  GAME_HEROES,
  GAME_MODES,
  LIVESTOCK_CATALOG,
  RECIPE_CATALOG,
  VILLAGE_NPCS,
  VILLAGE_WORLD,
  VILLAGE_ZONES,
  advanceFarmPlot,
  buildGameQuestion,
  buyLivestock,
  computeCameraViewport,
  computeRankInfo,
  cookVillageDish,
  esc,
  feedLivestock,
  findNearestVillageZone,
  getCostumeById,
  getHeroById,
  getLivestockStatus,
  getPetById,
  normalizeGameModeId,
  normalizeQuestionType,
  resolveLibraryChallenge,
  resolveSoccerShot,
  resolveTreasureDig,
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
import {
  drawBarnInterior,
  drawColosseumInterior,
  drawKitchenInterior,
  drawLibraryInterior,
  drawPlazaInterior,
  drawRoomInterior,
  drawSoccerStadiumCanvas,
  drawTreasureTentInterior
} from './villageInteriors.js';

const WORLD_W = VILLAGE_WORLD.w;
const WORLD_H = VILLAGE_WORLD.h;
const VIEW_W = VILLAGE_WORLD.viewW;
const VIEW_H = VILLAGE_WORLD.viewH;

const MINI_X = 14;
const MINI_Y = 14;
const MINI_W = 180;
const MINI_H = 114;

let villageOpen = false;
let villageRafId = 0;
let interiorRafId = 0;
let lastTs = 0;
let lastDrawTs = 0;
let activeSubModal = null; // null | 'koloseum' | 'rumah' | 'peternakan' | 'bola' | 'plaza' | 'perpustakaan' | 'dapur' | 'hartakarun' | 'setup'
let onExitToTitleFn = null;
let onStartDuelFn = null;

let camX = 380;
let camY = 280;

// Player walk state (spawns in clear promenade just west of Alun-Alun Misi)
const heroWalk = {
  x: 910,
  y: 610,
  targetX: null,
  targetY: null,
  pendingZoneId: null,
  pendingNpcId: null,
  speed: 270
};

let lastPromptKey = '';
const heldKeys = new Set();

// Ambient butterflies fluttering across the expanded 2000x1260 oasis
const butterflies = [
  { cx: 395, cy: 620, rx: 54, ry: 24, speed: 1.5, phase: 0.4, color: '#fde047' },
  { cx: 985, cy: 585, rx: 65, ry: 28, speed: 1.2, phase: 2.1, color: '#f472b6' },
  { cx: 670, cy: 320, rx: 48, ry: 20, speed: 1.7, phase: 4.0, color: '#38bdf8' },
  { cx: 1490, cy: 560, rx: 52, ry: 24, speed: 1.4, phase: 1.2, color: '#a7f3d0' },
  { cx: 870, cy: 910, rx: 58, ry: 24, speed: 1.3, phase: 3.1, color: '#fde68a' }
];

// Flying white doves circling village rooftops
const doves = [
  { cx: 680, cy: 195, rx: 210, ry: 48, speed: 0.55, phase: 0.2 },
  { cx: 1180, cy: 310, rx: 260, ry: 62, speed: 0.48, phase: 2.4 },
  { cx: 1520, cy: 520, rx: 190, ry: 55, speed: 0.62, phase: 4.1 }
];

// Friendly roaming village cats outside Bazar & Plaza
const villageCats = [
  { x0: 1455, y0: 325, amp: 55, speed: 0.85, color: '#fb923c' },
  { x0: 845, y0: 665, amp: 45, speed: 0.72, color: '#e2e8f0' }
];

// Wandering NPC runtime state
const npcStates = VILLAGE_NPCS.map((n, idx) => ({
  ...n,
  x: n.path[0].x,
  y: n.path[0].y,
  dir: 1,
  t: (idx * 0.19) % 1,
  speed: 0.11 + (idx % 3) * 0.025
}));

let activeNpcBubbleId = null;
let npcBubbleTimer = 0;

// Livestock roaming offsets inside Peternakan fence (around 1365, 990)
const barnAnimals = [
  { id: 'chicken', x: 1300, y: 965, vx: 22, phase: 0 },
  { id: 'goat', x: 1375, y: 995, vx: -17, phase: 1.7 },
  { id: 'cow', x: 1345, y: 1030, vx: 14, phase: 3.1 }
];

// Active sub-modal state
let barnQuiz = null;
let homeSleeping = false;
let homeQuiz = null;

// Soccer mini-game state
const soccer = {
  goals: 0,
  kicks: 0,
  targetGoals: 3,
  selectedDir: 'left',
  keeperDir: 'center',
  ballPhase: 'ready',
  lastMsg: 'Pilih sudut gawang lalu jawab 1 soal Arab untuk menendang!',
  quiz: null,
  finished: false
};

// Maktabah Ilmu state
const library = {
  tab: 'quiz', // 'quiz' | 'kamus'
  search: '',
  streak: 0,
  targetStreak: 3,
  quiz: null,
  lastBanner: ''
};

// Dapur & Warung Oasis state
const kitchen = {
  recipeId: null,
  recipeName: '',
  quiz: null,
  lastDishMsg: ''
};

// Tenda Harta Karun state
const treasure = {
  tiles: [false, false, false, false, false, false],
  activeTile: null,
  quiz: null,
  lastFind: null
};

function syncCamera() {
  const vp = computeCameraViewport(heroWalk.x, heroWalk.y, WORLD_W, WORLD_H, VIEW_W, VIEW_H);
  camX = vp.camX;
  camY = vp.camY;
}

function stopInteriorLoop() {
  cancelAnimationFrame(interiorRafId);
  interiorRafId = 0;
}

function startInteriorLoop(renderFn) {
  stopInteriorLoop();
  let lastDraw = 0;
  const tick = ts => {
    if (!villageOpen || !activeSubModal) {
      interiorRafId = 0;
      return;
    }
    if (!lastDraw || ts - lastDraw >= 36) {
      lastDraw = ts;
      renderFn();
    }
    interiorRafId = requestAnimationFrame(tick);
  };
  interiorRafId = requestAnimationFrame(tick);
}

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
  stopInteriorLoop();
  barnQuiz = null;
  homeQuiz = null;
  soccer.quiz = null;
  library.quiz = null;
  kitchen.quiz = null;
  treasure.quiz = null;
  homeSleeping = false;
  lastPromptKey = '';
  heldKeys.clear();
  heroWalk.targetX = null;
  heroWalk.targetY = null;
  heroWalk.pendingZoneId = null;
  heroWalk.pendingNpcId = null;
  syncCamera();
  overlay.classList.remove('hidden');
  renderVillageShell();
  drawVillageCanvas();
  startVillageLoop();
}

export function closeVillageMap({ silent = false } = {}) {
  villageOpen = false;
  activeSubModal = null;
  stopInteriorLoop();
  barnQuiz = null;
  homeQuiz = null;
  soccer.quiz = null;
  library.quiz = null;
  kitchen.quiz = null;
  treasure.quiz = null;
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
    const hero = getHeroById(gameProfile.heroId);
    const pet = getPetById(gameProfile.equippedPet);
    rEl.textContent = `⭐ Lv.${rank.level} ${rank.title} · ${hero.name}${pet.id !== 'none' ? ` · 🐾 ${pet.name}` : ''}`;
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
    stopInteriorLoop();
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

  if (zoneId === 'rumah') {
    homeSleeping = false;
    homeQuiz = nextVillageQuestion();
  } else if (zoneId === 'bola') {
    soccer.goals = 0;
    soccer.kicks = 0;
    soccer.finished = false;
    soccer.ballPhase = 'ready';
    soccer.keeperDir = 'center';
    soccer.lastMsg = 'Pilih sudut gawang lalu jawab 1 soal Arab untuk menendang!';
    soccer.quiz = null;
  } else if (zoneId === 'perpustakaan') {
    library.quiz = library.tab === 'quiz' ? nextVillageQuestion() : null;
    library.streak = 0;
    library.lastBanner = '';
  } else if (zoneId === 'dapur') {
    kitchen.recipeId = null;
    kitchen.quiz = null;
    kitchen.lastDishMsg = '';
  } else if (zoneId === 'hartakarun') {
    treasure.activeTile = null;
    treasure.quiz = null;
    treasure.lastFind = null;
    if (treasure.tiles.every(Boolean)) {
      treasure.tiles = [false, false, false, false, false, false];
    }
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

/* ==================== VILLAGE SIMULATION & 2.5D OPEN-WORLD RENDERER ==================== */
function updateVillageSim(dt) {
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

  for (const animal of barnAnimals) {
    animal.x += animal.vx * dt;
    if (animal.x > 1450) {
      animal.x = 1450;
      animal.vx *= -1;
    } else if (animal.x < 1275) {
      animal.x = 1275;
      animal.vx *= -1;
    }
    animal.phase += dt * 3;
  }

  if (npcBubbleTimer > 0) {
    npcBubbleTimer = Math.max(0, npcBubbleTimer - dt);
    if (npcBubbleTimer === 0) activeNpcBubbleId = null;
  }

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
      heroWalk.x = Math.max(54, Math.min(WORLD_W - 54, heroWalk.x + (dx / len) * heroWalk.speed * dt));
      heroWalk.y = Math.max(120, Math.min(WORLD_H - 44, heroWalk.y + (dy / len) * heroWalk.speed * dt));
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
    syncCamera();
  }

  if (!activeNpcBubbleId) {
    let near = null;
    let nearD = 125;
    for (const n of npcStates) {
      const d = Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y);
      if (d < nearD) {
        near = n;
        nearD = d;
      }
    }
    updateNearestSign(near);
  }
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
  signEl.innerHTML = `<span class="gmv-walk-tip">🚶 Gerak: <b>WASD / Panah</b> atau <b>Klik bangunan, warga &amp; Peta Mini</b></span>`;
}

function drawRoundedBuildingLabel(c, x, y, title, icon, highlight = false) {
  c.save();
  c.font = '800 12.5px "Outfit", sans-serif';
  const txt = `${icon} ${title}`;
  const tw = c.measureText(txt).width + 20;
  c.fillStyle = highlight ? 'rgba(120, 53, 15, 0.94)' : 'rgba(9, 17, 34, 0.86)';
  c.strokeStyle = highlight ? '#fde047' : 'rgba(251, 191, 36, 0.65)';
  c.lineWidth = highlight ? 2 : 1.4;
  c.beginPath();
  c.roundRect(x - tw / 2, y - 12, tw, 24, 8);
  c.fill();
  c.stroke();
  c.fillStyle = highlight ? '#ffffff' : '#fde68a';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(txt, x, y + 0.5);
  c.restore();
}

function drawSpeechCloud(c, x, y, npc) {
  c.save();
  c.font = '700 15.5px "Amiri", serif';
  const arW = c.measureText(npc.arab).width;
  c.font = '700 11px "Plus Jakarta Sans", sans-serif';
  const idW = c.measureText(npc.indo).width;
  const boxW = Math.min(295, Math.max(170, Math.max(arW, idW) + 26));
  const boxH = 52;
  const bx = Math.max(14, Math.min(WORLD_W - boxW - 14, x - boxW / 2));
  const by = Math.max(14, y - 92);

  c.fillStyle = 'rgba(15, 23, 42, 0.25)';
  c.beginPath();
  c.roundRect(bx + 3, by + 4, boxW, boxH, 15);
  c.fill();

  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0f172a';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(bx, by, boxW, boxH, 15);
  c.fill();
  c.stroke();

  const tailX = Math.max(bx + 18, Math.min(bx + boxW - 18, x));
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(tailX - 7, by + boxH - 1);
  c.lineTo(tailX, by + boxH + 9);
  c.lineTo(tailX + 7, by + boxH - 1);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(tailX - 7, by + boxH);
  c.lineTo(tailX, by + boxH + 9);
  c.lineTo(tailX + 7, by + boxH);
  c.stroke();

  c.fillStyle = '#0f172a';
  c.textAlign = 'center';
  c.font = '700 15.5px "Amiri", serif';
  c.fillText(ar(npc.arab), bx + boxW / 2, by + 19, boxW - 16);
  c.fillStyle = '#1d4ed8';
  c.font = '700 11px "Plus Jakarta Sans", sans-serif';
  c.fillText(npc.indo, bx + boxW / 2, by + 38, boxW - 16);
  c.restore();
}

function drawGroundShadow(c, x, y, rx, ry) {
  c.save();
  c.fillStyle = 'rgba(6, 24, 18, 0.28)';
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawVillageLantern(c, x, y, t) {
  c.save();
  c.translate(x, y);
  drawGroundShadow(c, 0, 2, 7, 3);
  c.fillStyle = '#334155';
  c.fillRect(-2, -26, 4, 28);
  const glow = 0.28 + Math.sin(t * 4 + x) * 0.07;
  c.fillStyle = `rgba(251, 191, 36, ${glow})`;
  c.beginPath();
  c.arc(0, -30, 14, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fef08a';
  c.strokeStyle = '#92400e';
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(-4.5, -35, 9, 11, 3);
  c.fill();
  c.stroke();
  c.restore();
}

function drawPalmTree(c, px, py, scale, t) {
  c.save();
  c.translate(px, py);
  c.scale(scale, scale);
  drawGroundShadow(c, 4, 6, 16, 6);
  c.strokeStyle = '#78350f';
  c.lineWidth = 8;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, 4);
  c.quadraticCurveTo(4, -14, 1, -28);
  c.stroke();
  c.strokeStyle = '#92400e';
  c.lineWidth = 4;
  c.stroke();
  c.fillStyle = '#b45309';
  c.beginPath();
  c.arc(-2, -26, 3.2, 0, Math.PI * 2);
  c.arc(3, -25, 3.2, 0, Math.PI * 2);
  c.fill();
  for (let k = 0; k < 6; k++) {
    c.save();
    c.translate(1, -28);
    c.rotate(k * 1.05 + Math.sin(t * 1.8 + px * 0.05) * 0.07);
    c.fillStyle = k % 2 === 0 ? '#16a34a' : '#22c55e';
    c.beginPath();
    c.ellipse(14, 0, 15, 5, 0.12, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
}

function drawMiniMap(c, t) {
  c.save();
  c.fillStyle = 'rgba(9, 17, 34, 0.82)';
  c.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(MINI_X, MINI_Y, MINI_W, MINI_H, 12);
  c.fill();
  c.stroke();

  const sx = MINI_W / WORLD_W;
  const sy = MINI_H / WORLD_H;

  // Mini terrain & river hint
  c.fillStyle = 'rgba(34, 197, 94, 0.22)';
  c.beginPath();
  c.roundRect(MINI_X + 5, MINI_Y + 18, MINI_W - 10, MINI_H - 22, 7);
  c.fill();

  c.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(MINI_X + 6, MINI_Y + 800 * sy);
  c.lineTo(MINI_X + 870 * sx, MINI_Y + 1005 * sy);
  c.stroke();

  // Zone dots
  for (const z of VILLAGE_ZONES) {
    c.fillStyle = z.id === 'koloseum' ? '#ef4444' : z.id === 'plaza' ? '#38bdf8' : '#fde68a';
    c.beginPath();
    c.arc(MINI_X + z.x * sx, MINI_Y + z.y * sy, 3.2, 0, Math.PI * 2);
    c.fill();
  }

  // NPC tiny cyan dots
  c.fillStyle = '#93c5fd';
  for (const n of npcStates) {
    c.fillRect(MINI_X + n.x * sx - 1, MINI_Y + n.y * sy - 1, 2, 2);
  }

  // Camera viewport box
  c.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  c.lineWidth = 1.4;
  c.strokeRect(MINI_X + camX * sx, MINI_Y + camY * sy, VIEW_W * sx, VIEW_H * sy);

  // Hero pulsing dot
  const pulse = 3.8 + Math.sin(t * 7) * 0.9;
  c.fillStyle = '#22c55e';
  c.strokeStyle = '#ffffff';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(MINI_X + heroWalk.x * sx, MINI_Y + heroWalk.y * sy, pulse, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  c.fillStyle = '#fde68a';
  c.font = '800 9.5px "Outfit", sans-serif';
  c.textAlign = 'left';
  c.fillText('PETA DESA (2000×1260)', MINI_X + 10, MINI_Y + 12);
  c.restore();
}

function drawVillageCanvas() {
  const cvs = $('gm-village-canvas');
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const t = performance.now() / 1000;
  const nowMs = Date.now();
  const nearestZone = findNearestVillageZone(heroWalk.x, heroWalk.y, VILLAGE_ZONES);

  c.clearRect(0, 0, VIEW_W, VIEW_H);
  c.save();
  c.translate(-camX, -camY);

  // 1. GOLDEN OASIS SKY HORIZON & DESERT DUNES (top y: 0..118)
  const sky = c.createLinearGradient(0, 0, 0, 120);
  sky.addColorStop(0, '#0c2348');
  sky.addColorStop(0.55, '#1d567c');
  sky.addColorStop(1, '#f59e0b');
  c.fillStyle = sky;
  c.fillRect(0, 0, WORLD_W, 120);

  // Sun glow
  const sunG = c.createRadialGradient(1480, 48, 8, 1480, 48, 110);
  sunG.addColorStop(0, 'rgba(254, 240, 138, 0.94)');
  sunG.addColorStop(0.45, 'rgba(251, 191, 36, 0.35)');
  sunG.addColorStop(1, 'rgba(251, 191, 36, 0)');
  c.fillStyle = sunG;
  c.beginPath();
  c.arc(1480, 48, 110, 0, Math.PI * 2);
  c.fill();

  // Drifting clouds across 2000px sky
  c.fillStyle = 'rgba(255, 255, 255, 0.24)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 360 + t * 11) % (WORLD_W + 180)) - 90;
    const cy = 28 + (i % 2) * 18;
    c.beginPath();
    c.ellipse(cx, cy, 48, 12, 0, 0, Math.PI * 2);
    c.ellipse(cx + 24, cy - 5, 28, 9, 0, 0, Math.PI * 2);
    c.fill();
  }

  // Rolling golden dunes
  c.fillStyle = '#c28b48';
  c.beginPath();
  c.moveTo(0, 108);
  for (let x = 0; x <= WORLD_W; x += 60) {
    c.lineTo(x, 82 + Math.sin(x * 0.006) * 14);
  }
  c.lineTo(WORLD_W, 126);
  c.lineTo(0, 126);
  c.closePath();
  c.fill();

  // 2. LUSH OASIS TERRAIN BASE
  const grass = c.createLinearGradient(0, 106, 0, WORLD_H);
  grass.addColorStop(0, '#2a7b4f');
  grass.addColorStop(0.5, '#2f8c59');
  grass.addColorStop(1, '#226b44');
  c.fillStyle = grass;
  c.fillRect(0, 106, WORLD_W, WORLD_H - 106);

  // Sunlit meadow patches & wildflowers
  c.fillStyle = 'rgba(134, 239, 172, 0.10)';
  for (let i = 0; i < 16; i++) {
    c.beginPath();
    c.ellipse(165 + (i % 6) * 320, 210 + Math.floor(i / 6) * 350, 130, 64, 0.15, 0, Math.PI * 2);
    c.fill();
  }
  const flowers = [
    [125, 420, '#fde047'], [465, 290, '#f9a8d4'], [820, 385, '#ffffff'],
    [1310, 395, '#fde047'], [1855, 420, '#f9a8d4'], [135, 810, '#fde047'],
    [615, 1140, '#ffffff'], [1145, 1120, '#f9a8d4'], [1885, 790, '#fde047'],
    [710, 740, '#fde047'], [1525, 415, '#ffffff']
  ];
  for (const [fx, fy, col] of flowers) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(fx, fy, 3.6, 0, Math.PI * 2);
    c.arc(fx + 10, fy + 5, 2.8, 0, Math.PI * 2);
    c.fill();
  }

  // 3. FLOWING TURQUOISE STREAM feeding Kolam Mancing (870, 1005)
  c.save();
  c.strokeStyle = '#0284c7';
  c.lineCap = 'round';
  c.lineWidth = 38;
  c.beginPath();
  c.moveTo(-30, 805);
  c.bezierCurveTo(320, 785, 620, 865, 870, 1005);
  c.bezierCurveTo(990, 1075, 1120, 1190, 1245, 1290);
  c.stroke();
  c.strokeStyle = '#38bdf8';
  c.lineWidth = 24;
  c.stroke();
  c.strokeStyle = 'rgba(224, 242, 254, 0.55)';
  c.lineWidth = 2.5;
  c.setLineDash([14, 20]);
  c.lineDashOffset = -t * 26;
  c.stroke();
  c.restore();

  // 4. SANDSTONE & COBBLESTONE ROADS LINKING ALL 11 ZONES & EXTRA LANDMARKS
  const drawRoads = (width, color) => {
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = width;
    c.beginPath();
    // Top avenue
    c.moveTo(260, 265); c.lineTo(670, 235); c.lineTo(905, 195); c.lineTo(1125, 225); c.lineTo(1410, 255); c.lineTo(1680, 265);
    // Middle avenue
    c.moveTo(270, 635); c.lineTo(545, 635); c.lineTo(1000, 610); c.lineTo(1320, 585); c.lineTo(1690, 615);
    // Bottom avenue
    c.moveTo(310, 985); c.lineTo(870, 1005); c.lineTo(1365, 990); c.lineTo(1755, 965);
    // Vertical & radial plaza links
    c.moveTo(260, 265); c.lineTo(270, 635); c.lineTo(310, 985);
    c.moveTo(670, 235); c.lineTo(1000, 610); c.lineTo(870, 1005);
    c.moveTo(1125, 225); c.lineTo(1000, 610); c.lineTo(1365, 990);
    c.moveTo(1680, 265); c.lineTo(1690, 615); c.lineTo(1755, 965);
    c.stroke();
  };
  drawRoads(44, '#b9935a');
  drawRoads(30, '#edd5a7');

  // Arched Wooden Bridges over the Oasis Stream
  for (const [bx, by, rot] of [[292, 822, -0.08], [670, 882, 0.28]]) {
    c.save();
    c.translate(bx, by);
    c.rotate(rot);
    c.fillStyle = '#78350f';
    c.strokeStyle = '#451a03';
    c.lineWidth = 2.2;
    c.beginPath();
    c.roundRect(-24, -26, 48, 52, 6);
    c.fill();
    c.stroke();
    c.strokeStyle = '#b45309';
    for (let p = -16; p <= 16; p += 8) {
      c.beginPath();
      c.moveTo(-22, p);
      c.lineTo(22, p);
      c.stroke();
    }
    c.restore();
  }

  // ==================== EXTRA SCENIC LANDMARKS (MAKING VILLAGE ALIVE!) ====================
  // A. GERBANG & MENARA JAM DESA (905, 175)
  c.save();
  c.translate(905, 175);
  drawGroundShadow(c, 0, 32, 60, 16);
  c.fillStyle = '#e7cfa0';
  c.strokeStyle = '#78350f';
  c.lineWidth = 2.4;
  c.fillRect(-46, -10, 22, 46);
  c.strokeRect(-46, -10, 22, 46);
  c.fillRect(24, -10, 22, 46);
  c.strokeRect(24, -10, 22, 46);
  // Central clock tower
  c.fillStyle = '#fef3c7';
  c.fillRect(-24, -56, 48, 72);
  c.strokeRect(-24, -56, 48, 72);
  c.fillStyle = '#0f766e';
  c.beginPath();
  c.moveTo(-28, -56);
  c.lineTo(0, -84);
  c.lineTo(28, -56);
  c.closePath();
  c.fill();
  c.stroke();
  // Animated clock face
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(0, -32, 13, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = '#0f172a';
  c.beginPath();
  c.moveTo(0, -32);
  c.lineTo(0, -40);
  c.moveTo(0, -32);
  c.lineTo(Math.cos(t * 1.4) * 9, -32 + Math.sin(t * 1.4) * 9);
  c.stroke();
  c.restore();

  // B. SUMUR TUA & KINCIR ANGIN (545, 635)
  c.save();
  c.translate(545, 635);
  drawGroundShadow(c, 0, 20, 48, 16);
  // Stone well
  c.fillStyle = '#94a3b8';
  c.strokeStyle = '#334155';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(-26, 8, 20, 12, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#0ea5e9';
  c.beginPath();
  c.ellipse(-26, 6, 13, 7, 0, 0, Math.PI * 2);
  c.fill();
  // Windmill tower
  c.fillStyle = '#fef3c7';
  c.strokeStyle = '#78350f';
  c.beginPath();
  c.moveTo(10, 20);
  c.lineTo(18, -36);
  c.lineTo(34, -36);
  c.lineTo(42, 20);
  c.closePath();
  c.fill();
  c.stroke();
  // Rotating sails
  c.save();
  c.translate(26, -30);
  c.rotate(t * 1.2);
  c.strokeStyle = '#78350f';
  c.lineWidth = 3;
  for (let b = 0; b < 4; b++) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -28);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.fillRect(2, -26, 8, 18);
  }
  c.restore();
  c.restore();

  // C. TAMAN KURMA & GAZEBO (1325, 555)
  c.save();
  c.translate(1325, 555);
  drawGroundShadow(c, 0, 24, 54, 18);
  c.fillStyle = '#e7cfa0';
  c.strokeStyle = '#78350f';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(0, 16, 46, 20, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  // Gazebo wooden pillars & dome roof
  c.fillStyle = '#78350f';
  c.fillRect(-26, -14, 6, 30);
  c.fillRect(20, -14, 6, 30);
  c.fillStyle = '#047857';
  c.beginPath();
  c.moveTo(-40, -12);
  c.lineTo(0, -46);
  c.lineTo(40, -12);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();

  // D. PASAR KARPET & REMPAH (1410, 240)
  c.save();
  c.translate(1410, 240);
  drawGroundShadow(c, 0, 22, 62, 16);
  const rugs = ['#dc2626', '#1d4ed8', '#d97706'];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = rugs[i];
    c.strokeStyle = '#fde68a';
    c.lineWidth = 1.8;
    c.fillRect(-52 + i * 36, -6, 28, 36);
    c.strokeRect(-52 + i * 36, -6, 28, 36);
  }
  c.fillStyle = '#b45309';
  c.fillRect(-58, -22, 116, 16);
  c.restore();

  // E. PANGGUNG KALIGRAFI (755, 590)
  c.save();
  c.translate(755, 590);
  drawGroundShadow(c, 0, 22, 40, 12);
  c.fillStyle = '#78350f';
  c.fillRect(-26, -24, 52, 42);
  c.fillStyle = '#fffbeb';
  c.fillRect(-22, -20, 44, 28);
  c.fillStyle = '#0f766e';
  c.font = '700 11px "Amiri", serif';
  c.textAlign = 'center';
  c.fillText('مَرْحَبًا', 0, -2);
  c.restore();

  // F. OASIS UNTA & KAFILAH (1565, 815)
  c.save();
  c.translate(1565, 815);
  drawGroundShadow(c, 0, 12, 34, 10);
  c.fillStyle = '#d97706';
  c.strokeStyle = '#78350f';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(-22, -16, 36, 22, 9);
  c.fill();
  c.stroke();
  c.beginPath();
  c.roundRect(10, -30, 13, 20, 5);
  c.fill();
  c.stroke();
  // Cargo basket
  c.fillStyle = '#92400e';
  c.fillRect(-10, -24, 16, 12);
  c.restore();

  // 5. ALUN-ALUN ZELLIGE PLAZA & FOUNTAIN (1000, 610)
  c.save();
  c.translate(1000, 610);
  drawGroundShadow(c, 0, 6, 86, 66);
  c.fillStyle = '#e7cfa0';
  c.strokeStyle = '#92400e';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 80, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = '#0369a1';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, 0, 60, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#0ea5e9';
  c.strokeStyle = '#fde68a';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, 32, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = 'rgba(224, 242, 254, 0.65)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, 12 + ((t * 14) % 18), 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = '#fef3c7';
  c.beginPath();
  c.arc(0, 0, 8, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#78350f';
  c.fillRect(46, -38, 28, 20);
  c.fillStyle = '#fef3c7';
  c.fillRect(49, -35, 22, 14);
  c.restore();

  // 6. RUMAH SANTRI (260, 265)
  c.save();
  c.translate(260, 265);
  drawGroundShadow(c, 2, 36, 78, 20);
  c.fillStyle = '#9a3412';
  c.fillRect(36, -66, 14, 28);
  for (let s = 0; s < 3; s++) {
    const sy = -74 - ((t * 14 + s * 11) % 28);
    const sx = 43 + Math.sin(t * 2 + s) * 4;
    c.fillStyle = `rgba(255,255,255,${0.45 - ((sy + 74) / -32) * 0.3})`;
    c.beginPath();
    c.arc(sx, sy, 5 + s * 1.4, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#fef3c7';
  c.strokeStyle = '#78350f';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(-64, -24, 128, 68, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#c2410c';
  c.beginPath();
  c.moveTo(-76, -22);
  c.lineTo(0, -70);
  c.lineTo(76, -22);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#78350f';
  c.beginPath();
  c.roundRect(-15, 8, 30, 36, [15, 15, 0, 0]);
  c.fill();
  for (const wx of [-48, 26]) {
    c.fillStyle = '#fde047';
    c.strokeStyle = '#78350f';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(wx, -6, 22, 20, [8, 8, 2, 2]);
    c.fill();
    c.stroke();
    c.fillStyle = '#15803d';
    c.fillRect(wx - 2, 14, 26, 6);
  }
  c.restore();

  // 7. MAKTABAH ILMU & MASJID (670, 235)
  c.save();
  c.translate(670, 235);
  drawGroundShadow(c, 2, 38, 80, 20);
  c.fillStyle = '#f8fafc';
  c.strokeStyle = '#0f766e';
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-66, -68, 20, 108, 4);
  c.fill();
  c.stroke();
  c.fillStyle = '#0d9488';
  c.beginPath();
  c.moveTo(-70, -68);
  c.lineTo(-56, -90);
  c.lineTo(-42, -68);
  c.closePath();
  c.fill();
  c.fillStyle = '#fffbeb';
  c.strokeStyle = '#0f766e';
  c.beginPath();
  c.roundRect(-44, -22, 106, 62, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#0d9488';
  c.beginPath();
  c.arc(9, -22, 35, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(9, -57);
  c.lineTo(9, -69);
  c.stroke();
  c.beginPath();
  c.arc(9, -74, 5, 0.6, Math.PI * 1.9);
  c.stroke();
  c.fillStyle = '#0f766e';
  c.beginPath();
  c.roundRect(-7, 6, 32, 34, [16, 16, 0, 0]);
  c.fill();
  c.fillStyle = '#fde68a';
  c.fillRect(-1, -12, 20, 10);
  c.restore();

  // 8. KOLOSEUM HIKMAH (1125, 225)
  c.save();
  c.translate(1125, 225);
  drawGroundShadow(c, 0, 24, 118, 44);
  c.fillStyle = '#b45309';
  c.strokeStyle = '#451a03';
  c.lineWidth = 2.8;
  c.beginPath();
  c.ellipse(0, 12, 112, 50, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.ellipse(0, 0, 100, 42, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#78350f';
  c.beginPath();
  c.ellipse(0, 2, 70, 26, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#451a03';
  for (let a = -3; a <= 3; a++) {
    c.beginPath();
    c.roundRect(a * 24 - 6, 20, 12, 16, [6, 6, 0, 0]);
    c.fill();
  }
  const wave = Math.sin(t * 5) * 3;
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(-90, -50);
  c.lineTo(-64, -46 + wave);
  c.lineTo(-64, -34 + wave);
  c.lineTo(-90, -36);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(90, -50);
  c.lineTo(116, -46 - wave);
  c.lineTo(116, -34 - wave);
  c.lineTo(90, -36);
  c.closePath();
  c.fill();
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-90, -54); c.lineTo(-90, -14);
  c.moveTo(90, -54); c.lineTo(90, -14);
  c.stroke();
  c.restore();

  // 9. TOKO & BAZAR KOSTUM (1680, 265)
  c.save();
  c.translate(1680, 265);
  drawGroundShadow(c, 0, 38, 78, 18);
  c.fillStyle = '#fffbeb';
  c.strokeStyle = '#1e3a8a';
  c.lineWidth = 2.6;
  c.beginPath();
  c.roundRect(-70, -20, 140, 64, 10);
  c.fill();
  c.stroke();
  const stripes = ['#1d4ed8', '#fbbf24', '#1d4ed8', '#fbbf24', '#1d4ed8', '#fbbf24'];
  for (let i = 0; i < 6; i++) {
    c.fillStyle = stripes[i];
    c.fillRect(-76 + i * 25.3, -42, 25.3, 24);
    c.beginPath();
    c.arc(-76 + i * 25.3 + 12.6, -18, 12.6, 0, Math.PI);
    c.fill();
  }
  c.strokeStyle = '#0f172a';
  c.strokeRect(-76, -42, 152, 24);
  c.fillStyle = '#92400e';
  c.fillRect(-50, 20, 100, 16);
  for (const [jx, col] of [[-34, '#ec4899'], [-12, '#38bdf8'], [10, '#22c55e'], [32, '#f59e0b']]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(jx, 16, 6, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // 10. KEBUN OASIS WITH LIVE GROWING PLANTS (270, 635)
  c.save();
  c.translate(270, 635);
  drawGroundShadow(c, 0, 6, 118, 64);
  c.fillStyle = '#5c3a21';
  c.strokeStyle = '#3b2313';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-110, -70, 220, 138, 14);
  c.fill();
  c.stroke();
  const plots = gameProfile.farmPlots || [];
  for (let i = 0; i < 6; i++) {
    const px = -66 + (i % 3) * 66;
    const py = -25 + Math.floor(i / 3) * 56;
    const info = advanceFarmPlot(plots[i], nowMs, CROP_CATALOG);
    c.fillStyle = info.status === 'ready' ? '#713f12' : '#452814';
    c.strokeStyle = info.status === 'ready' ? '#fbbf24' : '#78350f';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(px - 24, py - 18, 48, 36, 7);
    c.fill();
    c.stroke();
    if (info.status === 'growing') {
      c.fillStyle = '#22c55e';
      const sz = info.stage === 1 ? 6.5 : 11;
      c.beginPath();
      c.arc(px, py - 2 + Math.sin(t * 3 + i) * 1.5, sz, 0, Math.PI * 2);
      c.fill();
    } else if (info.status === 'ready' && info.crop) {
      c.fillStyle = info.crop.leaf;
      c.beginPath();
      c.arc(px, py - 5 + Math.sin(t * 4 + i) * 2, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = info.crop.color;
      c.beginPath();
      c.arc(px + 5, py + 2, 5.5, 0, Math.PI * 2);
      c.arc(px - 5, py + 3, 5, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();

  // 11. DAPUR & WARUNG OASIS (310, 985)
  c.save();
  c.translate(310, 985);
  drawGroundShadow(c, 0, 36, 78, 18);
  c.fillStyle = '#fef3c7';
  c.strokeStyle = '#9a3412';
  c.lineWidth = 2.6;
  c.beginPath();
  c.roundRect(-66, -22, 132, 62, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#ea580c';
  c.beginPath();
  c.roundRect(-72, -40, 144, 22, 6);
  c.fill();
  c.stroke();
  c.fillStyle = '#9a3412';
  c.beginPath();
  c.roundRect(-48, -2, 34, 38, [16, 16, 2, 2]);
  c.fill();
  c.fillStyle = '#fb923c';
  c.beginPath();
  c.arc(-31, 20, 8, Math.PI, 0);
  c.fill();
  for (let s = 0; s < 3; s++) {
    const sy = -24 - ((t * 15 + s * 9) % 24);
    c.fillStyle = 'rgba(255, 255, 255, 0.45)';
    c.beginPath();
    c.arc(-30 + Math.sin(t * 3 + s) * 4, sy, 4.5, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#78350f';
  c.fillRect(-4, 14, 52, 20);
  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(14, 12, 6, 0, Math.PI);
  c.arc(34, 12, 6, 0, Math.PI);
  c.fill();
  c.restore();

  // 12. KOLAM MANCING OASIS (870, 1005)
  c.save();
  c.translate(870, 1005);
  c.fillStyle = '#0369a1';
  c.strokeStyle = '#d6b47c';
  c.lineWidth = 6;
  c.beginPath();
  c.ellipse(0, 0, 128, 72, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#0ea5e9';
  c.beginPath();
  c.ellipse(0, 2, 100, 52, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#16a34a';
  c.beginPath();
  c.arc(-70, 16, 11, 0.4, Math.PI * 2);
  c.arc(64, -18, 9, 0.8, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f472b6';
  c.beginPath();
  c.arc(-70, 16, 4.5, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(224, 242, 254, 0.5)';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(-28, -8, 10 + ((t * 16) % 16), 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 3; i++) {
    const fx = Math.sin(t * 1.3 + i * 2.1) * 62;
    const fy = -18 + i * 20;
    c.fillStyle = 'rgba(7, 29, 54, 0.42)';
    c.beginPath();
    c.ellipse(fx, fy, 10, 4.5, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#78350f';
  c.fillRect(-15, -76, 30, 46);
  c.save();
  c.translate(48, 22 + Math.sin(t * 2.2) * 2.5);
  c.fillStyle = '#92400e';
  c.strokeStyle = '#fde68a';
  c.lineWidth = 1.5;
  c.beginPath();
  c.ellipse(0, 0, 18, 7, -0.1, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();
  c.restore();

  // 13. PETERNAKAN BAROKAH (1365, 990)
  c.save();
  c.translate(1365, 990);
  drawGroundShadow(c, 0, 6, 118, 64);
  c.fillStyle = '#65a30d';
  c.strokeStyle = '#92400e';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(-114, -68, 228, 134, 14);
  c.fill();
  c.stroke();
  c.fillStyle = '#d6b47c';
  for (let fx = -96; fx <= 96; fx += 32) {
    c.fillRect(fx - 3, -72, 6, 10);
    c.fillRect(fx - 3, 62, 6, 10);
  }
  c.fillStyle = '#eab308';
  c.strokeStyle = '#854d0e';
  c.lineWidth = 1.6;
  c.fillRect(-98, -52, 22, 14);
  c.strokeRect(-98, -52, 22, 14);
  c.fillStyle = '#991b1b';
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(38, -58, 62, 46, 6);
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(48, -48); c.lineTo(90, -18);
  c.moveTo(90, -48); c.lineTo(48, -18);
  c.stroke();
  c.restore();

  // Roaming Cow, Goat & Chicken inside Peternakan!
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
      c.moveTo(10, -2); c.lineTo(16, 0); c.lineTo(10, 3);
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

  // 14. LAPANGAN BOLA OASIS / STADION (1690, 615)
  c.save();
  c.translate(1690, 615);
  drawGroundShadow(c, 0, 5, 108, 60);
  // Bleachers border around pitch
  c.fillStyle = '#1e293b';
  c.beginPath();
  c.roundRect(-108, -64, 216, 128, 14);
  c.fill();
  c.fillStyle = '#15803d';
  c.beginPath();
  c.roundRect(-94, -50, 188, 100, 10);
  c.fill();
  c.fillStyle = '#16a34a';
  for (let i = 0; i < 3; i++) {
    c.fillRect(-92 + i * 62, -48, 31, 96);
  }
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2.2;
  c.strokeRect(-92, -48, 184, 96);
  c.beginPath();
  c.moveTo(0, -48); c.lineTo(0, 48);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 19, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = '#fef08a';
  c.lineWidth = 3;
  c.strokeRect(-98, -18, 8, 36);
  c.strokeRect(90, -18, 8, 36);
  const ballX = Math.sin(t * 1.8) * 34;
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0f172a';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(ballX, 0, 7, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.restore();

  // 15. TENDA HARTA KARUN OASIS (1755, 965)
  c.save();
  c.translate(1755, 965);
  drawGroundShadow(c, 0, 32, 68, 18);
  c.fillStyle = '#eab308';
  c.beginPath();
  c.ellipse(-36, 24, 24, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#991b1b';
  c.font = '800 12px "Outfit", sans-serif';
  c.textAlign = 'center';
  c.fillText('✕', -36, 28);
  c.fillStyle = '#b91c1c';
  c.strokeStyle = '#fef08a';
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-50, 18);
  c.lineTo(0, -44);
  c.lineTo(52, 18);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#fbbf24';
  c.beginPath();
  c.moveTo(-19, 18);
  c.lineTo(0, -39);
  c.lineTo(19, 18);
  c.closePath();
  c.fill();
  c.fillStyle = '#78350f';
  c.strokeStyle = '#fbbf24';
  c.fillRect(24, 6, 24, 16);
  c.strokeRect(24, 6, 24, 16);
  c.restore();

  // 16. PALM TREES & VILLAGE LANTERNS across 2000x1260
  const palms = [
    [96, 155, 0.95], [455, 160, 0.88], [820, 148, 0.92], [1345, 156, 0.95], [1890, 175, 0.92],
    [105, 515, 0.9], [105, 895, 0.9], [645, 1140, 0.95], [1165, 1140, 0.92], [1895, 765, 0.9],
    [1895, 1130, 0.95], [1265, 485, 0.88]
  ];
  for (const [px, py, sc] of palms) {
    drawPalmTree(c, px, py, sc, t);
  }
  for (const [lx, ly] of [
    [905, 540], [1095, 540], [905, 680], [1095, 680],
    [605, 315], [1565, 295]
  ]) {
    drawVillageLantern(c, lx, ly, t);
  }

  // Roaming friendly village cats
  for (const cat of villageCats) {
    const cx = cat.x0 + Math.sin(t * cat.speed) * cat.amp;
    const cy = cat.y0 + Math.cos(t * cat.speed * 1.4) * 8;
    c.save();
    c.translate(cx, cy);
    c.fillStyle = cat.color;
    c.strokeStyle = '#0f172a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.roundRect(-8, -7, 16, 11, 5);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(7, -9, 5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.restore();
  }

  // Highlight nearest zone ring under hero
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

  // 17. WANDERING DIVERSE NPCs (scholar, guard, merchant, chef, farmer, player, kid)
  for (const n of npcStates) {
    const bob = Math.sin(t * 6 + n.x * 0.05) * 2.2;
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

    // Apron / sports stripe detail
    if (n.kind === 'player') {
      c.fillStyle = n.accent;
      c.fillRect(-3, -17, 6, 19);
    } else if (n.kind === 'chef' || n.kind === 'farmer') {
      c.fillStyle = '#fef3c7';
      c.fillRect(-6, -11, 12, 13);
    }

    // Head
    c.fillStyle = '#fde68a';
    c.beginPath();
    c.arc(0, -24, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Distinct headwear by NPC role
    if (n.kind === 'chef') {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.roundRect(-8, -38, 16, 11, 5);
      c.fill();
      c.stroke();
    } else if (n.kind === 'farmer') {
      c.fillStyle = '#eab308';
      c.beginPath();
      c.ellipse(0, -30, 14, 4.5, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    } else if (n.kind === 'guard') {
      c.fillStyle = '#cbd5e1';
      c.beginPath();
      c.arc(0, -27, 9.5, Math.PI, 0);
      c.fill();
      c.stroke();
      // Guard staff
      c.strokeStyle = '#fde68a';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(12, 4);
      c.lineTo(12, -32);
      c.stroke();
    } else if (n.kind === 'merchant' || n.kind === 'scholar') {
      c.fillStyle = '#fef3c7';
      c.beginPath();
      c.roundRect(-11, -35, 22, 8, 4);
      c.fill();
      c.stroke();
    } else {
      c.fillStyle = n.accent;
      c.fillRect(-8, -32, 16, 5);
    }

    c.fillStyle = '#ffffff';
    c.font = '700 10.5px "Outfit", sans-serif';
    c.textAlign = 'center';
    c.fillText(n.name, 0, 19);
    c.restore();
  }

  // 18. PLAYER HERO + EQUIPPED COSTUME + EQUIPPED PET
  c.save();
  c.translate(heroWalk.x, heroWalk.y);
  c.scale(0.58, 0.58);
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

  // 19. BUTTERFLIES & GLIDING DOVES
  for (const bf of butterflies) {
    const bx = bf.cx + Math.cos(t * bf.speed + bf.phase) * bf.rx;
    const by = bf.cy + Math.sin(t * bf.speed * 1.4 + bf.phase) * bf.ry;
    const wing = Math.abs(Math.sin(t * 14 + bf.phase)) * 4 + 1;
    c.fillStyle = bf.color;
    c.beginPath();
    c.ellipse(bx - 2, by, wing, 2.5, -0.3, 0, Math.PI * 2);
    c.ellipse(bx + 2, by, wing, 2.5, 0.3, 0, Math.PI * 2);
    c.fill();
  }
  for (const dv of doves) {
    const dx = dv.cx + Math.cos(t * dv.speed + dv.phase) * dv.rx;
    const dy = dv.cy + Math.sin(t * dv.speed * 1.3 + dv.phase) * dv.ry;
    const flap = Math.sin(t * 9 + dv.phase) * 5;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(dx - 8, dy - flap);
    c.quadraticCurveTo(dx - 3, dy - 3, dx, dy);
    c.quadraticCurveTo(dx + 3, dy - 3, dx + 8, dy - flap);
    c.stroke();
  }

  // 20. CRISP BUILDING LABELS
  for (const z of VILLAGE_ZONES) {
    const labelY =
      z.id === 'koloseum'
        ? z.y + 56
        : z.id === 'plaza'
          ? z.y + 58
          : z.id === 'hartakarun'
            ? z.y + 46
            : z.id === 'kolam'
              ? z.y + 72
              : z.y + 62;
    drawRoundedBuildingLabel(c, z.x, labelY, z.label, z.icon, nearestZone?.id === z.id);
  }

  // Extra scenic landmark subtitles
  drawRoundedBuildingLabel(c, 905, 224, 'Gerbang Menara Jam', '🕰️', false);
  drawRoundedBuildingLabel(c, 1325, 594, 'Taman Gazebo', '🌴', false);

  // 21. NPC ARABIC SPEECH CLOUDS ("Awan bicara")
  let shownBubbleNpc = npcStates.find(n => n.id === activeNpcBubbleId) || null;
  if (!shownBubbleNpc) {
    let minD = 108;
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

  c.restore();

  // 22. SCREEN-SPACE MINI-MAP RADAR
  drawMiniMap(c, t);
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
  const hero = getHeroById(gameProfile.heroId);
  const pet = getPetById(gameProfile.equippedPet);

  root.innerHTML = `
    <div class="gmv-shell gmv-map-shell">
      <div class="gmv-topbar">
        <div class="gmv-top-left">
          <span class="gmv-top-kicker">DESA HIKMAH 'ARABIYYAH</span>
          <div class="gmv-top-sub">Jelajahi desa luas 2000×1260, masuk ruangan tiap gedung, sapa 11 warga, masak, bertani &amp; tanding!</div>
        </div>
        <div class="gmv-top-right">
          <div class="gmv-energy-pill tabular-num">⚡ Energi <strong id="gmv-map-energy">${gameProfile.energy ?? 100}/100</strong></div>
          <div class="gmv-coin-pill tabular-num">🪙 <strong id="gmv-map-coins">${gameProfile.coins}</strong> Koin</div>
          <div class="gmv-rank-pill tabular-num" id="gmv-map-rank">⭐ Lv.${rank.level} ${esc(rank.title)} · ${esc(hero.name)}${pet.id !== 'none' ? ` · 🐾 ${esc(pet.name)}` : ''}</div>
          <button type="button" class="gmv-setup-btn" id="gmv-btn-setup">⚙️ Hero &amp; Soal</button>
          <button type="button" class="gmv-close-btn" id="gmv-btn-exit-map">Kembali ke LMS</button>
        </div>
      </div>

      <div class="gmv-map-stage">
        <canvas id="gm-village-canvas" width="${VIEW_W}" height="${VIEW_H}" tabindex="0" aria-label="Peta interaktif Desa Hikmah"></canvas>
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
  $('gmv-btn-setup')?.addEventListener('click', () => triggerZoneAction('setup'));

  root.querySelectorAll('[data-zone]').forEach(btn => {
    btn.addEventListener('click', () => triggerZoneAction(btn.dataset.zone));
  });

  const cvs = $('gm-village-canvas');
  cvs?.addEventListener('click', e => {
    if (activeSubModal) return;
    const rect = cvs.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((e.clientY - rect.top) / rect.height) * VIEW_H;

    // Click inside Mini-Map Radar -> walk toward clicked world coordinate!
    if (sx >= MINI_X && sx <= MINI_X + MINI_W && sy >= MINI_Y && sy <= MINI_Y + MINI_H) {
      const tx = ((sx - MINI_X) / MINI_W) * WORLD_W;
      const ty = ((sy - MINI_Y) / MINI_H) * WORLD_H;
      heroWalk.targetX = Math.max(54, Math.min(WORLD_W - 54, tx));
      heroWalk.targetY = Math.max(120, Math.min(WORLD_H - 44, ty));
      heroWalk.pendingZoneId = null;
      heroWalk.pendingNpcId = null;
      return;
    }

    const mx = camX + sx;
    const my = camY + sy;

    for (const n of npcStates) {
      if (Math.hypot(mx - n.x, my - n.y) <= 36) {
        if (Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y) <= 150) {
          greetNpc(n);
        } else {
          heroWalk.targetX = n.x;
          heroWalk.targetY = n.y + 30;
          heroWalk.pendingNpcId = n.id;
          heroWalk.pendingZoneId = null;
        }
        return;
      }
    }

    const zone = findNearestVillageZone(mx, my, VILLAGE_ZONES);
    if (zone) {
      if (Math.hypot(heroWalk.x - zone.x, heroWalk.y - zone.y) <= zone.r + 50) {
        triggerZoneAction(zone.id);
      } else {
        heroWalk.targetX = zone.x;
        heroWalk.targetY = zone.y + 20;
        heroWalk.pendingZoneId = zone.id;
        heroWalk.pendingNpcId = null;
      }
      return;
    }

    heroWalk.targetX = Math.max(54, Math.min(WORLD_W - 54, mx));
    heroWalk.targetY = Math.max(120, Math.min(WORLD_H - 44, my));
    heroWalk.pendingZoneId = null;
    heroWalk.pendingNpcId = null;
  });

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

/* ==================== SUB-MODALS WITH REAL ROOM INTERIORS ==================== */
function closeSubModal() {
  activeSubModal = null;
  stopInteriorLoop();
  barnQuiz = null;
  homeQuiz = null;
  soccer.quiz = null;
  library.quiz = null;
  kitchen.quiz = null;
  treasure.quiz = null;
  homeSleeping = false;
  const host = $('gmv-submodal-host');
  if (host) host.innerHTML = '';
  updateHudCounters();
  drawVillageCanvas();
  startVillageLoop();
}

function renderInlineQuizHtml(kickerTitle, question, attrName) {
  return `
    <div class="gmv-inline-quiz">
      <div class="gmv-quiz-kicker">${esc(kickerTitle)} · ${esc(question.meta)}</div>
      ${question.arab ? `<div class="ar gmv-quiz-arab">${esc(ar(question.arab))}</div>` : ''}
      <p class="gmv-quiz-question">${esc(question.promptText)}</p>
      <div class="gmv-quiz-opts">
        ${question.options
          .map(
            (o, i) => `<button type="button" class="gmv-quiz-opt" ${attrName}="${i}">
              <span class="gmv-opt-key">${i + 1}</span><span>${esc(o.text)}</span>
            </button>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function getHeroRenderCtx() {
  return {
    hero: getHeroById(gameProfile.heroId),
    costume: getCostumeById(gameProfile.equippedCostume),
    petId: gameProfile.equippedPet,
    drawHero: drawHeroWithCostumeAndPet
  };
}

function renderSubModal() {
  const host = $('gmv-submodal-host');
  if (!host) return;
  stopInteriorLoop();
  if (!activeSubModal) {
    host.innerHTML = '';
    return;
  }

  if (activeSubModal === 'setup') {
    const curMode = normalizeGameModeId(gameProfile.modeId);
    const curQType = normalizeQuestionType(gameProfile.questionType);
    const classes = [
      { id: 'all', label: 'Semua Kelas' },
      { id: '7', label: 'Kelas 7' },
      { id: '8', label: 'Kelas 8' },
      { id: '9', label: 'Kelas 9' }
    ];
    const qTypes = [
      { id: 'all', label: 'Campur (Kosakata + Materi)' },
      { id: 'mufrodat', label: 'Kosakata Saja' },
      { id: 'materi', label: 'Soal Materi Bab' }
    ];
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Pengaturan Hero dan Soal">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">⚙️ PENGATURAN DESA · KARAKTER &amp; SOAL</div>
          <h3>Pilih Hero, Mode &amp; Jenis Soal</h3>
          <div class="gmv-setup-sec">
            <div class="gmv-setup-lbl">Pilih Hero</div>
            <div class="gm-pick-grid">
              ${GAME_HEROES.map(
                h => `<button type="button" class="gm-pick-card ${gameProfile.heroId === h.id ? 'on' : ''}" data-set-hero="${esc(h.id)}">
                  <span class="gm-hero-dot" style="background:${esc(h.accent)}"></span>
                  <span><strong>${esc(h.name)} · ${esc(h.title)}</strong><small>${esc(h.role)}</small></span>
                </button>`
              ).join('')}
            </div>
          </div>
          <div class="gmv-setup-sec">
            <div class="gmv-setup-lbl">Mode Duel Benteng</div>
            <div class="gm-pick-grid gm-mode-grid">
              ${GAME_MODES.map(
                m => `<button type="button" class="gm-pick-card ${curMode === m.id ? 'on' : ''}" data-set-mode="${esc(m.id)}">
                  <span><strong>${esc(m.name)}</strong><small>${esc(m.badge)}</small></span>
                </button>`
              ).join('')}
            </div>
          </div>
          <div class="gmv-setup-sec">
            <div class="gmv-setup-lbl">Kelas &amp; Jenis Soal di Seluruh Desa</div>
            <div class="gm-cls-row">
              ${classes
                .map(
                  c => `<button type="button" class="gm-cls-btn ${gameProfile.clsFilter === c.id ? 'on' : ''}" data-set-cls="${esc(c.id)}">${esc(c.label)}</button>`
                )
                .join('')}
            </div>
            <div class="gm-cls-row">
              ${qTypes
                .map(
                  qt => `<button type="button" class="gm-cls-btn ${curQType === qt.id ? 'on' : ''}" data-set-qtype="${esc(qt.id)}">${esc(qt.label)}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="gmv-modal-foot is-center">
            <button type="button" class="gmv-btn-cast" id="gmv-sub-close">Simpan &amp; Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    host.querySelectorAll('[data-set-hero]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ heroId: btn.dataset.setHero });
        updateHudCounters();
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-set-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ modeId: btn.dataset.setMode });
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-set-cls]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ clsFilter: btn.dataset.setCls });
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-set-qtype]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ questionType: btn.dataset.setQtype });
        renderSubModal();
      });
    });
    return;
  }

  if (activeSubModal === 'koloseum') {
    const hero = getHeroById(gameProfile.heroId);
    const mode = GAME_MODES.find(m => m.id === normalizeGameModeId(gameProfile.modeId)) || GAME_MODES[0];
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Koloseum Hikmah">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🏟️ KOLOSEUM HIKMAH · ARENA PERTANDINGAN</div>
          <h3>Pilih Mode Pertandingan</h3>
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="190" aria-label="Pemandangan dalam Koloseum Hikmah"></canvas>
          </div>
          <p class="gmv-modal-desc">Hero aktif: <strong>${esc(hero.name)}</strong> · Mode: <strong>${esc(mode.name)}</strong> · Kelas: <strong>${gameProfile.clsFilter === 'all' ? 'Semua' : `Kelas ${esc(gameProfile.clsFilter)}`}</strong></p>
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
            <button type="button" class="gmv-btn-speak" id="gmv-col-setup">⚙️ Ganti Hero / Soal</button>
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-col-setup')?.addEventListener('click', () => triggerZoneAction('setup'));
    $('gmv-col-duel1p')?.addEventListener('click', () => {
      closeVillageMap({ silent: true });
      if (typeof onStartDuelFn === 'function') onStartDuelFn();
    });
    $('gmv-col-duel2p')?.addEventListener('click', () => {
      cancelAnimationFrame(villageRafId);
      villageRafId = 0;
      stopInteriorLoop();
      villageOpen = false;
      activeSubModal = null;
      openVillageActivity('duel2p', {
        onReturnToVillage: () => openVillageMap()
      });
    });
    startInteriorLoop(() => {
      drawColosseumInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        t: performance.now() / 1000
      });
    });
    return;
  }

  if (activeSubModal === 'rumah') {
    const energy = gameProfile.energy ?? 100;
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Rumah Santri">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🏡 RUMAH SANTRI · KAMAR TIDUR, TV &amp; ENERGI</div>
          <h3>${homeSleeping ? '🌙 Selamat Tidur &amp; Istirahat…' : 'Kamar Santri · Jawab Soal Sebelum Tidur!'}</h3>

          <div class="gmv-room-split">
            <div class="gmv-room-visual-pane">
              <div class="gmv-interior-stage">
                <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="220" aria-label="Interior Kamar Rumah Santri"></canvas>
              </div>
              <div class="gmv-home-scene">
                <div class="ar gmv-home-ar">${ar('اَلْحَمْدُ لِلّٰهِ الَّذِي أَحْيَانَا')}</div>
                <small>Kasur empuk, TV Edukasi, jam dinding, rak buku &amp; sajadah siap menemanimu.</small>
              </div>
              <div class="gmv-energy-meter">
                <span>Energi Santri: <strong class="tabular-num">${energy} / 100</strong></span>
                <div class="gmv-plot-bar"><span style="width:${energy}%"></span></div>
              </div>
            </div>

            <div class="gmv-room-quiz-pane">
              ${
                homeQuiz && !homeSleeping
                  ? renderInlineQuizHtml('DOA & SOAL PENGANTAR TIDUR', homeQuiz, 'data-hopt')
                  : `<div class="gmv-lib-banner" style="margin-top:8px">🌙 Zzz… Hero tidur nyenyak di kamar! Energi pulih ke 100/100!</div>`
              }
              <div class="gmv-modal-foot is-center">
                <button type="button" class="gmv-btn-cast" id="gmv-btn-sleep">${homeSleeping ? '☀️ Bangun & Latihan Soal Lagi' : '🛌 Langsung Tidur (+Energi)'}</button>
                <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Keluar Rumah</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    const doRest = withBonusQuiz => {
      const res = restAtHome(gameProfile, Date.now(), 25);
      setGameProfilePref(res.profile);
      homeSleeping = true;
      homeQuiz = null;
      if (withBonusQuiz) awardVillageProgress(4, 8, 1);
      else updateHudCounters();
      if (prefs.sound) fanfare();
      if (res.awardBonus || withBonusQuiz) {
        toast(`Tidur nyenyak! Energi 100% · Dapat +${res.bonusCoins + (withBonusQuiz ? 4 : 0)} Koin & +${res.bonusXp + (withBonusQuiz ? 8 : 0)} XP!`, 'ok');
      } else {
        toast(`Energi pulih ke 100%! (Bonus istirahat berikutnya ${res.cooldownRemainingSec}d lagi)`, 'ok');
      }
      renderSubModal();
    };

    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-btn-sleep')?.addEventListener('click', () => {
      if (homeSleeping) {
        homeSleeping = false;
        homeQuiz = nextVillageQuestion();
        renderSubModal();
      } else {
        doRest(false);
      }
    });
    host.querySelectorAll('[data-hopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!homeQuiz) return;
        const opt = homeQuiz.options[Number(btn.dataset.hopt)];
        if (!opt?.isCorrect) {
          btn.classList.add('is-wrong');
          if (prefs.sound) beep(200, 0.12, 0.06);
          toast('Hampir tepat! Pilih jawaban yang benar untuk tidur nyenyak.', 'err');
          return;
        }
        doRest(true);
      });
    });
    startInteriorLoop(() => {
      drawRoomInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        sleeping: homeSleeping,
        energy: gameProfile.energy ?? 100,
        t: performance.now() / 1000
      });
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
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="210" aria-label="Pemandangan Kandang Peternakan Barokah"></canvas>
          </div>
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

          ${barnQuiz ? renderInlineQuizHtml(`BERI MAKAN ${barnQuiz.animalName}`, barnQuiz.question, 'data-bopt') : ''}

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
    startInteriorLoop(() => {
      drawBarnInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        livestock: gameProfile.livestock || {},
        t: performance.now() / 1000
      });
    });
    return;
  }

  if (activeSubModal === 'perpustakaan') {
    const allWords = Array.isArray(config?.mufrodat) ? config.mufrodat : [];
    const filterKamus = q => {
      const term = String(q || '').trim().toLowerCase();
      return allWords
        .filter(w => {
          if (!term) return true;
          const hay = `${w.arab} ${w.text} kelas ${w.cls} bab ${w.bab}`.toLowerCase();
          return hay.includes(term);
        })
        .slice(0, 12);
    };
    const renderKamusCards = words => {
      if (!words.length) {
        return '<div class="gmv-modal-desc" style="grid-column:1/-1;margin:8px 0">Kosakata tidak ditemukan. Coba kata seperti "buku", "kelas 7", atau ketik huruf Arab.</div>';
      }
      return words
        .map(
          w => `<div class="gmv-kamus-item">
            <div class="ar gmv-kamus-ar">${esc(ar(w.arab))}</div>
            <strong>${esc(w.text)}</strong>
            <small>Kelas ${esc(w.cls)} · Bab ${esc(w.bab)}</small>
            <button type="button" class="gmv-btn-speak" data-lib-say="${esc(w.arab)}">🔊 Dengar</button>
          </div>`
        )
        .join('');
    };
    const filteredWords = filterKamus(library.search);

    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Maktabah Ilmu dan Masjid">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🕌 MAKTABAH ILMU · RUANG BUKU, KAMUS &amp; CERDAS CERMAT</div>
          <h3>Perpustakaan &amp; Rumah Mufrodat</h3>
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="210" aria-label="Ruangan Maktabah Ilmu Penuh Rak Buku"></canvas>
          </div>
          <div class="gmv-lib-tabs">
            <button type="button" class="gmv-dir-btn ${library.tab === 'quiz' ? 'on' : ''}" data-lib-tab="quiz">🏆 Cerdas Cermat (3 Soal)</button>
            <button type="button" class="gmv-dir-btn ${library.tab === 'kamus' ? 'on' : ''}" data-lib-tab="kamus">📖 Kamus Mufrodat (${allWords.length})</button>
          </div>
          ${
            library.tab === 'quiz'
              ? `<div class="gmv-lib-panel">
                  <div class="gmv-lib-streak">Bintang Ilmu Kamu: <strong class="tabular-num">⭐ ${gameProfile.scholarStars || 0}</strong> · Progres Babak: <strong class="tabular-num">${library.streak} / ${library.targetStreak}</strong></div>
                  ${library.lastBanner ? `<div class="gmv-lib-banner">${esc(library.lastBanner)}</div>` : ''}
                  ${
                    library.quiz
                      ? renderInlineQuizHtml(`SOAL ${library.streak + 1} DARI ${library.targetStreak}`, library.quiz, 'data-lopt')
                      : `<div class="gmv-modal-foot is-center">
                          <button type="button" class="gmv-btn-cast" id="gmv-lib-start">📚 Mulai 3 Soal Cerdas Cermat (+Hadiah!)</button>
                        </div>`
                  }
                </div>`
              : `<div class="gmv-lib-panel">
                  <input type="search" id="gmv-lib-search" class="gmv-lib-search" placeholder="Cari kosakata Indonesia, Arab, atau kelas..." value="${esc(library.search)}">
                  <div class="gmv-kamus-grid" id="gmv-kamus-grid">
                    ${renderKamusCards(filteredWords)}
                  </div>
                </div>`
          }
          <div class="gmv-modal-foot">
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    const bindSayBtns = scope => {
      scope?.querySelectorAll('[data-lib-say]').forEach(btn => {
        btn.addEventListener('click', () => speak(btn.dataset.libSay));
      });
    };
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    host.querySelectorAll('[data-lib-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        library.tab = btn.dataset.libTab;
        if (library.tab === 'quiz' && !library.quiz) {
          library.quiz = nextVillageQuestion();
        }
        renderSubModal();
      });
    });
    $('gmv-lib-search')?.addEventListener('input', e => {
      library.search = e.target.value;
      const grid = $('gmv-kamus-grid');
      if (grid) {
        grid.innerHTML = renderKamusCards(filterKamus(library.search));
        bindSayBtns(grid);
      }
    });
    bindSayBtns(host);
    $('gmv-lib-start')?.addEventListener('click', () => {
      library.streak = 0;
      library.lastBanner = '';
      library.quiz = nextVillageQuestion();
      renderSubModal();
    });
    host.querySelectorAll('[data-lopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!library.quiz) return;
        const idx = Number(btn.dataset.lopt);
        const opt = library.quiz.options[idx];
        if (!opt?.isCorrect) {
          btn.classList.add('is-wrong');
          if (prefs.sound) beep(200, 0.12, 0.06);
          toast('Belum tepat! Coba perhatikan artinya lagi.', 'err');
          return;
        }
        library.streak += 1;
        if (prefs.sound) beep(760, 0.09, 0.06);
        if (library.streak >= library.targetStreak) {
          const res = resolveLibraryChallenge(gameProfile, library.targetStreak);
          setGameProfilePref(res.profile);
          awardVillageProgress(0, 0, library.targetStreak);
          library.quiz = null;
          library.streak = 0;
          library.lastBanner = `🎉 Hebat! 3 Soal Benar! Dapat ⭐ Bintang Ilmu +${res.coins} Koin & +${res.xp} XP!`;
          if (prefs.sound) fanfare();
          toast(`Cerdas Cermat Tuntas! +${res.coins} Koin & +${res.xp} XP!`, 'ok');
        } else {
          library.quiz = nextVillageQuestion();
        }
        renderSubModal();
      });
    });
    startInteriorLoop(() => {
      drawLibraryInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        streak: library.streak,
        scholarStars: gameProfile.scholarStars || 0,
        t: performance.now() / 1000
      });
    });
    return;
  }

  if (activeSubModal === 'dapur') {
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Dapur dan Warung Oasis">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🍲 DAPUR &amp; WARUNG OASIS · KULINER ARAB</div>
          <h3>Masak Hidangan &amp; Pulihkan Energi</h3>
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="210" aria-label="Suasana Dapur Warung Oasis"></canvas>
          </div>
          <p class="gmv-modal-desc">Pilih resep desa lalu jawab 1 soal Arab untuk memasak. Punya hasil Kebun, Kolam, atau Ternak memberi <strong>+35% Bonus Koin</strong>!</p>
          ${kitchen.lastDishMsg ? `<div class="gmv-lib-banner">${esc(kitchen.lastDishMsg)}</div>` : ''}
          <div class="gmv-recipe-grid">
            ${RECIPE_CATALOG.map(
              r => `<div class="gmv-barn-card">
                <div class="gmv-barn-emoji">${r.emoji}</div>
                <strong>${esc(r.name)}</strong>
                <div class="ar gmv-barn-ar">${esc(ar(r.arab))}</div>
                <small>${esc(r.ingredient)}</small>
                <small>+${r.coins} Koin · +${r.energyGain} ⚡ Energi</small>
                <button type="button" class="gmv-shop-btn is-own" data-cook-id="${esc(r.id)}">🍳 Masak Sekarang</button>
              </div>`
            ).join('')}
          </div>
          ${kitchen.quiz ? renderInlineQuizHtml(`PESANAN DAPUR · ${kitchen.recipeName || ''}`, kitchen.quiz, 'data-kopt') : ''}
          <div class="gmv-modal-foot">
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    host.querySelectorAll('[data-cook-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rec = RECIPE_CATALOG.find(x => x.id === btn.dataset.cookId);
        kitchen.recipeId = btn.dataset.cookId;
        kitchen.recipeName = rec?.name || 'Masakan';
        kitchen.quiz = nextVillageQuestion();
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-kopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!kitchen.quiz || !kitchen.recipeId) return;
        const idx = Number(btn.dataset.kopt);
        const opt = kitchen.quiz.options[idx];
        if (!opt?.isCorrect) {
          btn.classList.add('is-wrong');
          if (prefs.sound) beep(200, 0.12, 0.06);
          toast('Bumbu kurang pas! Pilih jawaban yang tepat.', 'err');
          return;
        }
        const res = cookVillageDish(gameProfile, kitchen.recipeId);
        kitchen.quiz = null;
        kitchen.recipeId = null;
        if (res.ok) {
          setGameProfilePref(res.profile);
          awardVillageProgress(0, 0, 1);
          if (prefs.sound) fanfare();
          kitchen.lastDishMsg = `🍽️ ${res.recipe.name} selesai! +${res.coins} Koin, +${res.xp} XP, +${res.energyGain} Energi${res.hasStockBonus ? ' (Bonus Bahan Segar!)' : ''}`;
          toast(kitchen.lastDishMsg, 'ok');
        }
        renderSubModal();
      });
    });
    startInteriorLoop(() => {
      drawKitchenInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        t: performance.now() / 1000
      });
    });
    return;
  }

  if (activeSubModal === 'hartakarun') {
    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Tenda Harta Karun Oasis">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">🧭 TENDA HARTA KARUN · EKSPEDISI PASIR</div>
          <h3>Gali Petak Pasir Misteri</h3>
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="200" aria-label="Dalam Tenda Harta Karun"></canvas>
          </div>
          <p class="gmv-modal-desc">Pilih gundukan pasir bertanda ✕ dan jawab 1 soal Arab untuk menemukan Dinar Emas, Permata Safir, atau Relik Langka! (Relik terkumpul: <strong class="tabular-num">${gameProfile.relicsCount || 0}</strong>)</p>
          ${
            treasure.lastFind
              ? `<div class="gmv-lib-banner">${treasure.lastFind.emoji} Ditemukan: <strong>${esc(treasure.lastFind.name)}</strong> (<span class="ar">${esc(ar(treasure.lastFind.arab))}</span>) · +${treasure.lastFind.coins} Koin &amp; +${treasure.lastFind.xp} XP!</div>`
              : ''
          }
          <div class="gmv-dig-grid">
            ${treasure.tiles
              .map(
                (dug, i) => `<button type="button" class="gmv-dig-tile ${dug ? 'is-dug' : ''} ${treasure.activeTile === i ? 'is-active' : ''}" data-dig-tile="${i}" ${dug ? 'disabled' : ''}>
                  <span>${dug ? '✨' : '🏜️'}</span>
                  <strong>${dug ? 'Sudah Digali' : `Gali Petak #${i + 1}`}</strong>
                </button>`
              )
              .join('')}
          </div>
          ${treasure.quiz ? renderInlineQuizHtml(`GALI PETAK #${(treasure.activeTile ?? 0) + 1}`, treasure.quiz, 'data-topt') : ''}
          <div class="gmv-modal-foot">
            <button type="button" class="gmv-btn-speak" id="gmv-dig-reset">🔄 Peta Baru</button>
            <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
          </div>
        </div>
      </div>
    `;
    $('gmv-sub-close')?.addEventListener('click', closeSubModal);
    $('gmv-dig-reset')?.addEventListener('click', () => {
      treasure.tiles = [false, false, false, false, false, false];
      treasure.activeTile = null;
      treasure.quiz = null;
      renderSubModal();
    });
    host.querySelectorAll('[data-dig-tile]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.digTile);
        if (treasure.tiles[idx]) return;
        treasure.activeTile = idx;
        treasure.quiz = nextVillageQuestion();
        renderSubModal();
      });
    });
    host.querySelectorAll('[data-topt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!treasure.quiz || treasure.activeTile === null) return;
        const idx = Number(btn.dataset.topt);
        const opt = treasure.quiz.options[idx];
        if (!opt?.isCorrect) {
          btn.classList.add('is-wrong');
          if (prefs.sound) beep(200, 0.12, 0.06);
          toast('Sekop membentur batu! Coba jawaban lain.', 'err');
          return;
        }
        treasure.tiles[treasure.activeTile] = true;
        treasure.activeTile = null;
        treasure.quiz = null;
        const res = resolveTreasureDig(gameProfile);
        setGameProfilePref(res.profile);
        awardVillageProgress(0, 0, 1);
        treasure.lastFind = res.find;
        if (prefs.sound) fanfare();
        toast(`Ketemu ${res.find.name}! +${res.find.coins} Koin & +${res.find.xp} XP!`, 'ok');
        renderSubModal();
      });
    });
    startInteriorLoop(() => {
      drawTreasureTentInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        tiles: treasure.tiles,
        relicsCount: gameProfile.relicsCount || 0,
        t: performance.now() / 1000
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

    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Lapangan Bola Bahasa Arab">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">⚽ STADION OASIS · كُرَةُ الْقَدَمِ</div>
          <h3>Tendangan Penalti Bahasa Arab (Gol: <span class="tabular-num">${soccer.goals} / ${soccer.targetGoals}</span>)</h3>

          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="230" aria-label="Tampilan Stadion Lapangan Bola"></canvas>
          </div>
          <div class="gmv-lib-banner" style="margin-bottom:12px">${esc(soccer.lastMsg)}</div>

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
                ? `${renderInlineQuizHtml(
                    `TENDANG KE ${soccer.selectedDir === 'left' ? 'SUDUT KIRI' : soccer.selectedDir === 'right' ? 'SUDUT KANAN' : 'TENGAH'}`,
                    soccer.quiz,
                    'data-sopt'
                  )}
                  <div class="gmv-modal-foot is-center">
                    <button type="button" class="gmv-btn-speak" id="gmv-soccer-cancel-shot">Ganti Arah Tendangan</button>
                    <button type="button" class="gmv-btn-cancel" id="gmv-sub-close">Kembali ke Desa</button>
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
    $('gmv-soccer-cancel-shot')?.addEventListener('click', () => {
      soccer.quiz = null;
      renderSubModal();
    });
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
    startInteriorLoop(() => {
      drawSoccerStadiumCanvas($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        soccer,
        t: performance.now() / 1000
      });
    });
    return;
  }

  if (activeSubModal === 'plaza') {
    const greetedCount = (gameProfile.greetedNpcs || []).length;
    const farmFishCount = (gameProfile.totalHarvests || 0) + (gameProfile.totalFish || 0) + (gameProfile.dishesCooked || 0);
    const activeCount = (gameProfile.soccerWins || 0) + (gameProfile.gamesPlayed || 0) + (gameProfile.scholarStars || 0);
    const m1 = greetedCount >= 2;
    const m2 = farmFishCount >= 1;
    const m3 = activeCount >= 1;
    const allDone = m1 && m2 && m3;
    const doneCount = Number(m1) + Number(m2) + Number(m3);

    host.innerHTML = `
      <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Alun-Alun Misi Desa">
        <div class="gmv-modal-box gmv-modal-wide">
          <div class="gmv-quiz-kicker">📜 ALUN-ALUN DESA HIKMAH · MISI SANTRI</div>
          <h3>Papan Misi &amp; Hikmah Desa</h3>
          <div class="gmv-interior-stage">
            <canvas id="gmv-interior-canvas" class="gmv-interior-canvas" width="660" height="200" aria-label="Papan Misi dan Air Mancur Alun-Alun"></canvas>
          </div>
          <div class="gmv-quest-list">
            <div class="gmv-quest-row ${m1 ? 'is-done' : ''}">
              <span>${m1 ? '✅' : '⬜'}</span>
              <span>Sapa minimal 2 warga desa Arab (<strong>${Math.min(2, greetedCount)}/2</strong>)</span>
            </div>
            <div class="gmv-quest-row ${m2 ? 'is-done' : ''}">
              <span>${m2 ? '✅' : '⬜'}</span>
              <span>Panen Kebun, Pancing Ikan, atau Masak Dapur (<strong>${Math.min(1, farmFishCount)}/1</strong>)</span>
            </div>
            <div class="gmv-quest-row ${m3 ? 'is-done' : ''}">
              <span>${m3 ? '✅' : '⬜'}</span>
              <span>Menang Penalti, Maktabah, atau Duel Koloseum (<strong>${Math.min(1, activeCount)}/1</strong>)</span>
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
    startInteriorLoop(() => {
      drawPlazaInterior($('gmv-interior-canvas'), {
        ...getHeroRenderCtx(),
        doneCount,
        t: performance.now() / 1000
      });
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
    if (homeQuiz || barnQuiz || soccer.quiz || library.quiz || kitchen.quiz || treasure.quiz) {
      const idxMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
      if (e.code in idxMap) {
        e.preventDefault();
        const attr = homeQuiz
          ? 'data-hopt'
          : barnQuiz
            ? 'data-bopt'
            : soccer.quiz
              ? 'data-sopt'
              : library.quiz
                ? 'data-lopt'
                : kitchen.quiz
                  ? 'data-kopt'
                  : 'data-topt';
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
    const nearNpc = npcStates.find(n => Math.hypot(heroWalk.x - n.x, heroWalk.y - n.y) < 125);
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
