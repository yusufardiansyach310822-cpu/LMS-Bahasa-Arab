import {
  COSTUME_CATALOG,
  CROP_CATALOG,
  FISH_CATALOG,
  PET_CATALOG,
  advanceFarmPlot,
  buildGameQuestion,
  computeRankInfo,
  equipShopItem,
  esc,
  getCostumeById,
  getHeroById,
  getPetById,
  harvestFarmPlot,
  pickRandomFish,
  purchaseShopItem,
  resolve2PDuelState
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
import { drawGardenSceneCanvas, drawShopInteriorCanvas } from './villageInteriors.js';

let activeActivity = null; // null | 'garden' | 'fishing' | 'duel2p' | 'shop'
let onCloseHubRefresh = null;
let returnToVillageFn = null;

// Farm state
let selectedCropId = 'kurma';
let farmTimerId = 0;
let gardenRafId = 0;

// Shared question challenge modal state (for garden & fishing)
let activeQuizTask = null; // { mode: 'plant'|'water'|'fish', plotIdx, cropId, question, locked }

// Fishing state
let fishPhase = 'idle'; // 'idle' | 'waiting' | 'bite' | 'caught'
let fishBiteTimeout = 0;
let fishLastCatch = null;
let fishRafId = 0;

// Shop preview & bargain discount state
let shopRafId = 0;
let shopHasDiscount = false;
let shopBargainQuiz = null;

// 2-Player Fast Duel state
const duel2p = {
  targetWins: 7,
  p1Score: 0,
  p2Score: 0,
  p1LockUntil: 0,
  p2LockUntil: 0,
  roundResolved: false,
  finished: false,
  winner: 0,
  question: null,
  recentKeys: [],
  roundMsg: 'Siapa cepat & tepat, dia mencetak poin!'
};

export function isVillageOverlayOpen() {
  return activeActivity !== null;
}

export function setVillageHubRefresh(fn) {
  onCloseHubRefresh = fn;
}

export function closeVillageOverlay({ skipReturnToVillage = false } = {}) {
  const reopenVillage = !skipReturnToVillage ? returnToVillageFn : null;
  returnToVillageFn = null;
  activeActivity = null;
  activeQuizTask = null;
  shopBargainQuiz = null;
  clearInterval(farmTimerId);
  farmTimerId = 0;
  cancelAnimationFrame(gardenRafId);
  gardenRafId = 0;
  clearTimeout(fishBiteTimeout);
  fishBiteTimeout = 0;
  cancelAnimationFrame(fishRafId);
  fishRafId = 0;
  cancelAnimationFrame(shopRafId);
  shopRafId = 0;

  const overlay = $('gm-village-overlay');
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }
  if (typeof reopenVillage === 'function') {
    reopenVillage();
    return;
  }
  if (typeof onCloseHubRefresh === 'function') onCloseHubRefresh();
}

function awardCozyProgress(coins, xp, correctCount = 1) {
  commitGameRun({
    earnedCoins: Math.max(0, Math.round(coins)),
    earnedXp: Math.max(0, Math.round(xp)),
    score: 0,
    correctCount
  });
}

function nextActivityQuestion(recentKeys = []) {
  return buildGameQuestion(config, {
    clsFilter: gameProfile.clsFilter || 'all',
    questionType: gameProfile.questionType || 'all',
    recentKeys
  });
}

function renderTopVillageHeader(title, subtitle) {
  const rank = computeRankInfo(gameProfile.xp);
  const pet = getPetById(gameProfile.equippedPet);
  return `
    <div class="gmv-topbar">
      <div class="gmv-top-left">
        <span class="gmv-top-kicker">DESA HIKMAH · ${esc(title)}</span>
        <div class="gmv-top-sub">${esc(subtitle)}</div>
      </div>
      <div class="gmv-top-right">
        <div class="gmv-coin-pill tabular-num">🪙 <strong id="gmv-coins-val">${gameProfile.coins}</strong> Koin</div>
        <div class="gmv-rank-pill tabular-num">⭐ Lv.${rank.level} ${esc(rank.title)}${pet.id !== 'none' ? ` · 🐾 ${esc(pet.name)}` : ''}</div>
        <button type="button" class="gmv-close-btn" id="gmv-btn-back-hub">${returnToVillageFn ? 'Kembali ke Desa' : 'Kembali ke Hub'}</button>
      </div>
    </div>
  `;
}

function renderQuizPromptCard() {
  if (!activeQuizTask) return '';
  const q = activeQuizTask.question;
  const actionLabel =
    activeQuizTask.mode === 'plant'
      ? `Tanam ${activeQuizTask.cropName}`
      : activeQuizTask.mode === 'water'
        ? 'Siram & Percepat Tumbuh (+16d)'
        : 'Tarik Kail Pancing!';
  return `
    <div class="gmv-quiz-backdrop" role="dialog" aria-modal="true" aria-label="Tantangan Bahasa Arab">
      <div class="gmv-quiz-card">
        <div class="gmv-quiz-kicker">${esc(actionLabel)} · ${esc(q.meta)}</div>
        ${q.arab ? `<div class="ar gmv-quiz-arab">${esc(ar(q.arab))}</div>` : ''}
        <p class="gmv-quiz-question">${esc(q.promptText)}</p>
        <div class="gmv-quiz-opts">
          ${q.options
            .map(
              (o, i) => `
            <button type="button" class="gmv-quiz-opt" data-qopt="${i}">
              <span class="gmv-opt-key">${i + 1}</span>
              <span>${esc(o.text)}</span>
            </button>`
            )
            .join('')}
        </div>
        <div class="gmv-quiz-foot">
          <button type="button" class="gmv-btn-speak" id="gmv-quiz-speak">🔊 Dengar (jika tersedia)</button>
          <button type="button" class="gmv-btn-cancel" id="gmv-quiz-cancel">Batal</button>
        </div>
      </div>
    </div>
  `;
}

/* ==================== 1. KEBUN OASIS (FARMING) ==================== */
function startGardenLoop() {
  cancelAnimationFrame(gardenRafId);
  let lastDraw = 0;
  const tick = ts => {
    if (activeActivity !== 'garden') return;
    if (!lastDraw || ts - lastDraw >= 40) {
      lastDraw = ts;
      drawGardenSceneCanvas($('gmv-garden-canvas'), {
        plots: gameProfile.farmPlots || [],
        hero: getHeroById(gameProfile.heroId),
        costume: getCostumeById(gameProfile.equippedCostume),
        petId: gameProfile.equippedPet,
        CROP_CATALOG,
        advanceFarmPlot,
        t: performance.now() / 1000,
        drawHero: drawHeroWithCostumeAndPet
      });
    }
    gardenRafId = requestAnimationFrame(tick);
  };
  gardenRafId = requestAnimationFrame(tick);
}

function renderGardenView() {
  const root = $('gm-village-overlay');
  if (!root) return;
  const now = Date.now();
  const plots = gameProfile.farmPlots || [];
  const pet = getPetById(gameProfile.equippedPet);

  root.innerHTML = `
    <div class="gmv-shell gmv-garden-theme">
      ${renderTopVillageHeader('Kebun Oasis', 'Tanam bibit, siram dengan menjawab soal Bahasa Arab, lalu panen koin!')}

      <div class="gmv-interior-stage">
        <canvas id="gmv-garden-canvas" class="gmv-interior-canvas" width="980" height="190" aria-label="Pemandangan Kebun Oasis"></canvas>
      </div>

      <div class="gmv-seed-bar">
        <span class="gmv-seed-lbl">Pilih Bibit:</span>
        <div class="gmv-seed-list">
          ${CROP_CATALOG.map(c => {
            const on = selectedCropId === c.id ? 'on' : '';
            return `<button type="button" class="gmv-seed-btn ${on}" data-seed="${esc(c.id)}">
              <strong>${esc(c.name)}</strong> <span class="ar">${esc(ar(c.arab))}</span>
              <small>${c.seedCost === 0 ? 'Gratis' : `${c.seedCost} Koin`} · Panen +${c.coinReward} Koin</small>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="gmv-farm-grid">
        ${plots
          .map(plot => {
            const info = advanceFarmPlot(plot, now, CROP_CATALOG);
            if (info.status === 'empty') {
              return `
                <button type="button" class="gmv-plot is-empty" data-plot-act="plant" data-plot="${plot.idx}">
                  <div class="gmv-plot-art">🌱</div>
                  <div class="gmv-plot-title">Lahan Kosong #${plot.idx + 1}</div>
                  <div class="gmv-plot-sub">Klik &amp; jawab 1 soal untuk menanam</div>
                </button>`;
            }
            if (info.status === 'ready') {
              const bonus = pet.id === 'hudhud' ? Math.round(info.crop.coinReward * 1.2) : info.crop.coinReward;
              return `
                <button type="button" class="gmv-plot is-ready" data-plot-act="harvest" data-plot="${plot.idx}" style="--crop-c:${esc(info.crop.color)}">
                  <div class="gmv-plot-art">${info.crop.id === 'kurma' ? '🌴' : info.crop.id === 'delima' ? '🍎' : info.crop.id === 'zaitun' ? '🫒' : '🌹'}</div>
                  <div class="gmv-plot-title">${esc(info.crop.name)} Siap Panen!</div>
                  <div class="gmv-plot-sub">+${bonus} Koin · +${info.crop.xpReward} XP</div>
                </button>`;
            }
            return `
              <div class="gmv-plot is-growing" style="--crop-c:${esc(info.crop.color)}">
                <div class="gmv-plot-art">${info.stage === 1 ? '🌱' : '🌿'}</div>
                <div class="gmv-plot-title">${esc(info.crop.name)} (${info.pct}%)</div>
                <div class="gmv-plot-bar"><span style="width:${info.pct}%"></span></div>
                <div class="gmv-plot-sub">Sisa ${info.remainingSec} detik</div>
                <button type="button" class="gmv-water-btn" data-plot-act="water" data-plot="${plot.idx}">💧 Siram (Jawab Soal)</button>
              </div>`;
          })
          .join('')}
      </div>

      <div class="gmv-bottom-note">
        Total Panen: <strong class="tabular-num">${gameProfile.totalHarvests || 0}</strong> tanaman
        ${pet.id === 'hudhud' ? ' · Bonus Burung Hud-Hud aktif (+20% Koin panen)' : ''}
      </div>

      ${renderQuizPromptCard()}
    </div>
  `;

  $('gmv-btn-back-hub')?.addEventListener('click', closeVillageOverlay);
  root.querySelectorAll('[data-seed]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCropId = btn.dataset.seed;
      renderGardenView();
    });
  });
  root.querySelectorAll('[data-plot-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.plot);
      const act = btn.dataset.plotAct;
      handlePlotClick(idx, act);
    });
  });
  bindQuizModalHandlers();
  startGardenLoop();
}

function handlePlotClick(plotIdx, act) {
  const plots = (gameProfile.farmPlots || []).slice();
  const plot = plots[plotIdx];
  if (!plot) return;

  if (act === 'harvest') {
    const res = harvestFarmPlot(plot, Date.now(), gameProfile.equippedPet, CROP_CATALOG);
    if (!res.ok) {
      toast(res.error);
      return;
    }
    plots[plotIdx] = res.nextPlot;
    setGameProfilePref({
      farmPlots: plots,
      totalHarvests: (gameProfile.totalHarvests || 0) + 1
    });
    awardCozyProgress(res.coins, res.xp, 0);
    if (prefs.sound) fanfare();
    toast(`Panen ${res.crop.name}! +${res.coins} Koin & +${res.xp} XP`, 'ok');
    renderGardenView();
    return;
  }

  if (act === 'plant') {
    const crop = CROP_CATALOG.find(c => c.id === selectedCropId) || CROP_CATALOG[0];
    if (gameProfile.coins < crop.seedCost) {
      toast(`Koin kurang! Bibit ${crop.name} butuh ${crop.seedCost} Koin.`, 'err');
      return;
    }
    activeQuizTask = {
      mode: 'plant',
      plotIdx,
      cropId: crop.id,
      cropName: crop.name,
      seedCost: crop.seedCost,
      question: nextActivityQuestion(),
      locked: false
    };
    renderGardenView();
    return;
  }

  if (act === 'water') {
    const crop = CROP_CATALOG.find(c => c.id === plot.cropId) || CROP_CATALOG[0];
    activeQuizTask = {
      mode: 'water',
      plotIdx,
      cropId: crop.id,
      cropName: crop.name,
      seedCost: 0,
      question: nextActivityQuestion(),
      locked: false
    };
    renderGardenView();
  }
}

/* ==================== 2. KOLAM MANCING (FISHING) ==================== */
function drawFishingCanvas() {
  const cvs = $('gmv-fishing-canvas');
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;
  const t = performance.now() / 1000;

  // Sunset / Oasis Sky & Water
  const sky = c.createLinearGradient(0, 0, 0, 150);
  sky.addColorStop(0, '#0f294a');
  sky.addColorStop(1, '#1d4ed8');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 150);

  // Crescent Moon
  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(w - 95, 58, 22, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#123166';
  c.beginPath();
  c.arc(w - 86, 53, 19, 0, Math.PI * 2);
  c.fill();

  // Pond water
  const water = c.createLinearGradient(0, 150, 0, h);
  water.addColorStop(0, '#0284c7');
  water.addColorStop(1, '#0c4a6e');
  c.fillStyle = water;
  c.fillRect(0, 150, w, h - 150);

  // Shimmering waves
  c.strokeStyle = 'rgba(186, 230, 253, 0.25)';
  c.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const wy = 178 + i * 26;
    const wx = ((i * 140 + t * 24) % (w + 120)) - 60;
    c.beginPath();
    c.moveTo(wx, wy);
    c.lineTo(wx + 55, wy);
    c.stroke();
  }

  // Swimming fish silhouettes under water
  FISH_CATALOG.forEach((f, i) => {
    const fx = ((t * (28 + i * 7) + i * 165) % (w + 100)) - 50;
    const fy = 195 + (i % 3) * 38 + Math.sin(t * 2 + i) * 6;
    c.save();
    c.translate(fx, fy);
    c.fillStyle = 'rgba(7, 29, 54, 0.45)';
    c.beginPath();
    c.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-16, 0);
    c.lineTo(-27, -7);
    c.lineTo(-27, 7);
    c.closePath();
    c.fill();
    c.restore();
  });

  // Wooden Pier on Left
  c.fillStyle = '#78350f';
  c.fillRect(0, 128, 210, 26);
  c.fillStyle = '#92400e';
  c.fillRect(0, 124, 212, 8);
  c.fillRect(42, 154, 16, 70);
  c.fillRect(160, 154, 16, 70);

  // Hero & Companion Pet on Pier
  const costume = getCostumeById(gameProfile.equippedCostume);
  drawMiniHeroAndPet(c, 130, 124, costume, gameProfile.equippedPet, t);

  // Fishing Rod & Line
  const bobX = Math.round(w * 0.56);
  const bobY = fishPhase === 'bite' ? 196 + Math.sin(t * 24) * 7 : 188 + Math.sin(t * 3) * 3;
  c.strokeStyle = '#fde68a';
  c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(154, 96);
  c.lineTo(290, 56);
  c.stroke();

  if (fishPhase !== 'idle') {
    c.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(290, 56);
    c.lineTo(bobX, bobY);
    c.stroke();

    // Ripple rings
    c.strokeStyle = fishPhase === 'bite' ? '#fbbf24' : 'rgba(255, 255, 255, 0.5)';
    c.lineWidth = 2;
    const r = (t * 28) % 24;
    c.beginPath();
    c.ellipse(bobX, bobY + 4, 12 + r, 5 + r * 0.35, 0, 0, Math.PI * 2);
    c.stroke();

    // Bobber
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(bobX, bobY, 8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(bobX, bobY + 3, 5, 0, Math.PI);
    c.fill();

    if (fishPhase === 'bite') {
      c.fillStyle = '#fde68a';
      c.font = '800 20px "Outfit", sans-serif';
      c.textAlign = 'center';
      c.fillText('IKAN MENYAMBAR! JAWAB SOAL!', bobX, bobY - 26);
    }
  }
}

function startFishingLoop() {
  cancelAnimationFrame(fishRafId);
  const tick = () => {
    if (activeActivity !== 'fishing') return;
    drawFishingCanvas();
    fishRafId = requestAnimationFrame(tick);
  };
  fishRafId = requestAnimationFrame(tick);
}

function renderFishingView() {
  const root = $('gm-village-overlay');
  if (!root) return;
  const basket = gameProfile.fishBasket || {};
  const pet = getPetById(gameProfile.equippedPet);

  root.innerHTML = `
    <div class="gmv-shell gmv-fish-theme">
      ${renderTopVillageHeader('Kolam Mancing Oasis', 'Lempar kail, tunggu ikan menyambar, lalu jawab pertanyaan Arab untuk menangkapnya!')}

      <div class="gmv-fish-stage">
        <canvas id="gmv-fishing-canvas" width="980" height="300"></canvas>
      </div>

      <div class="gmv-fish-controls">
        ${
          fishPhase === 'idle' || fishPhase === 'caught'
            ? `<button type="button" class="gmv-btn-cast" id="gmv-btn-cast">🎣 Lempar Kail Sekarang</button>`
            : fishPhase === 'waiting'
              ? `<div class="gmv-fish-wait">⏳ Menunggu ikan menggigit umpan…</div>`
              : `<button type="button" class="gmv-btn-cast is-bite" id="gmv-btn-reel">⚡ Tarik Kail! (Jawab Soal)</button>`
        }
        ${
          fishLastCatch
            ? `<div class="gmv-catch-card" style="border-color:${esc(fishLastCatch.color)}">
                <span>Tangkapan Terakhir:</span>
                <strong>${esc(fishLastCatch.name)}</strong> (<span class="ar">${esc(ar(fishLastCatch.arab))}</span>)
                · <small>${esc(fishLastCatch.rarity)} · +${fishLastCatch.coins} Koin · +${fishLastCatch.xp} XP</small>
              </div>`
            : ''
        }
      </div>

      <div class="gmv-fish-basket">
        <div class="gmv-basket-head">
          <span>Koleksi Ikan (${gameProfile.totalFish || 0} ekor tertangkap)</span>
          ${pet.id === 'cat' ? '<small>Bonus Kucing Oasis aktif: Peluang Ikan Langka lebih tinggi!</small>' : ''}
        </div>
        <div class="gmv-basket-grid">
          ${FISH_CATALOG.map(f => {
            const count = Number(basket[f.id] || 0);
            return `<div class="gmv-fish-chip ${count > 0 ? 'has' : ''}">
              <strong style="color:${esc(f.color)}">${esc(f.name)}</strong>
              <small>${esc(f.rarity)} · ${count}x</small>
            </div>`;
          }).join('')}
        </div>
      </div>

      ${renderQuizPromptCard()}
    </div>
  `;

  $('gmv-btn-back-hub')?.addEventListener('click', closeVillageOverlay);
  $('gmv-btn-cast')?.addEventListener('click', () => {
    fishLastCatch = null;
    fishPhase = 'waiting';
    if (prefs.sound) beep(520, 0.08, 0.05);
    renderFishingView();
    clearTimeout(fishBiteTimeout);
    fishBiteTimeout = setTimeout(() => {
      if (activeActivity !== 'fishing') return;
      fishPhase = 'bite';
      if (prefs.sound) beep(860, 0.12, 0.08);
      activeQuizTask = {
        mode: 'fish',
        question: nextActivityQuestion(),
        locked: false
      };
      renderFishingView();
    }, 950);
  });
  $('gmv-btn-reel')?.addEventListener('click', () => {
    activeQuizTask = {
      mode: 'fish',
      question: nextActivityQuestion(),
      locked: false
    };
    renderFishingView();
  });

  bindQuizModalHandlers();
  startFishingLoop();
}

function bindQuizModalHandlers() {
  if (!activeQuizTask) return;
  const root = $('gm-village-overlay');
  if (!root) return;

  root.querySelectorAll('[data-qopt]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeQuizTask || activeQuizTask.locked) return;
      const idx = Number(btn.dataset.qopt);
      const opt = activeQuizTask.question.options[idx];
      if (!opt) return;

      if (opt.isCorrect) {
        btn.classList.add('is-ok');
        activeQuizTask.locked = true;
        if (prefs.sound) beep(880, 0.12, 0.07);
        const task = activeQuizTask;
        activeQuizTask = null;

        if (task.mode === 'plant') {
          const plots = (gameProfile.farmPlots || []).slice();
          plots[task.plotIdx] = {
            idx: task.plotIdx,
            cropId: task.cropId,
            plantedAt: Date.now(),
            boostSec: 0
          };
          setGameProfilePref({
            coins: Math.max(0, gameProfile.coins - (task.seedCost || 0)),
            farmPlots: plots
          });
          awardCozyProgress(2, 8, 1);
          toast(`Benar! ${task.cropName} berhasil ditanam (+8 XP).`, 'ok');
          renderGardenView();
        } else if (task.mode === 'water') {
          const plots = (gameProfile.farmPlots || []).slice();
          const cur = plots[task.plotIdx];
          if (cur && cur.cropId) {
            cur.boostSec = (cur.boostSec || 0) + 16;
            plots[task.plotIdx] = cur;
            setGameProfilePref({ farmPlots: plots });
          }
          awardCozyProgress(3, 10, 1);
          toast('Benar! Tanaman disiram & tumbuh lebih cepat (+3 Koin)!', 'ok');
          renderGardenView();
        } else if (task.mode === 'fish') {
          const caught = pickRandomFish(gameProfile.equippedPet);
          const basket = Object.assign({}, gameProfile.fishBasket || {});
          basket[caught.id] = (Number(basket[caught.id]) || 0) + 1;
          setGameProfilePref({
            fishBasket: basket,
            totalFish: (gameProfile.totalFish || 0) + 1
          });
          awardCozyProgress(caught.coins, caught.xp, 1);
          fishPhase = 'caught';
          fishLastCatch = caught;
          if (prefs.sound) fanfare();
          toast(`Dapat ${caught.name}! +${caught.coins} Koin & +${caught.xp} XP`, 'ok');
          renderFishingView();
        }
      } else {
        btn.classList.add('is-wrong');
        if (prefs.sound) beep(200, 0.14, 0.06);
        toast('Kurang tepat! Coba jawaban lain atau ganti soal.', 'err');
      }
    });
  });

  $('gmv-quiz-speak')?.addEventListener('click', () => {
    if (activeQuizTask?.question?.speakText) speak(activeQuizTask.question.speakText);
  });
  $('gmv-quiz-cancel')?.addEventListener('click', () => {
    activeQuizTask = null;
    if (activeActivity === 'fishing') {
      fishPhase = 'idle';
      renderFishingView();
    } else if (activeActivity === 'garden') {
      renderGardenView();
    }
  });
}

/* ==================== 3. ADU CEPAT 2 PEMAIN ==================== */
const P1_KEYS = ['A', 'S', 'D', 'F'];
const P2_KEYS = ['J', 'K', 'L', ';'];

function start2PDuelMatch() {
  duel2p.p1Score = 0;
  duel2p.p2Score = 0;
  duel2p.p1LockUntil = 0;
  duel2p.p2LockUntil = 0;
  duel2p.roundResolved = false;
  duel2p.finished = false;
  duel2p.winner = 0;
  duel2p.recentKeys = [];
  duel2p.roundMsg = 'Baca soal di tengah — siapa paling cepat menjawab benar mencetak 1 poin!';
  load2PNextQuestion();
}

function load2PNextQuestion() {
  const q = nextActivityQuestion(duel2p.recentKeys);
  duel2p.question = q;
  duel2p.roundResolved = false;
  duel2p.p1LockUntil = 0;
  duel2p.p2LockUntil = 0;
  duel2p.recentKeys.push(q.key);
  if (duel2p.recentKeys.length > 8) duel2p.recentKeys.shift();
  renderDuel2PView();
}

export function trigger2PAnswer(playerNum, optIndex) {
  if (activeActivity !== 'duel2p' || duel2p.finished || duel2p.roundResolved || !duel2p.question) return;
  const now = Date.now();
  if (playerNum === 1 && now < duel2p.p1LockUntil) return;
  if (playerNum === 2 && now < duel2p.p2LockUntil) return;

  const opt = duel2p.question.options[optIndex];
  if (!opt) return;

  if (opt.isCorrect) {
    duel2p.roundResolved = true;
    if (playerNum === 1) duel2p.p1Score += 1;
    else duel2p.p2Score += 1;
    duel2p.roundMsg = `⚡ Pemain ${playerNum} mencetak poin! Jawaban: "${opt.text}"`;
    if (prefs.sound) beep(playerNum === 1 ? 780 : 920, 0.12, 0.07);

    const status = resolve2PDuelState(duel2p.p1Score, duel2p.p2Score, duel2p.targetWins);
    if (status.finished) {
      duel2p.finished = true;
      duel2p.winner = status.winner;
      const petBonus = gameProfile.equippedPet === 'falcon' ? 1.2 : 1;
      awardCozyProgress(Math.round(28 * petBonus), Math.round(50 * petBonus), duel2p.targetWins);
      if (prefs.sound) fanfare();
      renderDuel2PView();
      return;
    }
    renderDuel2PView();
    setTimeout(() => {
      if (activeActivity === 'duel2p' && !duel2p.finished) load2PNextQuestion();
    }, 680);
  } else {
    if (playerNum === 1) duel2p.p1LockUntil = now + 900;
    else duel2p.p2LockUntil = now + 900;
    duel2p.roundMsg = `Pemain ${playerNum} kurang tepat (terkunci sebentar) — Kesempatan lawan!`;
    if (prefs.sound) beep(190, 0.12, 0.06);
    renderDuel2PView();
  }
}

function renderDuel2PView() {
  const root = $('gm-village-overlay');
  if (!root) return;
  const q = duel2p.question;
  const barPct = Math.round(50 + ((duel2p.p1Score - duel2p.p2Score) / duel2p.targetWins) * 44);

  root.innerHTML = `
    <div class="gmv-shell gmv-duel2p-theme">
      ${renderTopVillageHeader('Adu Cepat 2 Pemain', `Pertandingan 1 layar (Target ${duel2p.targetWins} poin) · Klik layar sentuh atau pakai keyboard!`)}

      <div class="gmv-2p-arena-bar">
        <div class="gmv-2p-side-score p1">
          <span>PEMAIN 1 (BIRU)</span>
          <strong class="tabular-num">${duel2p.p1Score} / ${duel2p.targetWins}</strong>
        </div>
        <div class="gmv-2p-tug-track">
          <div class="gmv-2p-tug-fill" style="width:${Math.max(8, Math.min(92, barPct))}%"></div>
          <span class="gmv-2p-tug-lbl">${esc(duel2p.roundMsg)}</span>
        </div>
        <div class="gmv-2p-side-score p2">
          <span>PEMAIN 2 (EMAS)</span>
          <strong class="tabular-num">${duel2p.p2Score} / ${duel2p.targetWins}</strong>
        </div>
      </div>

      ${
        duel2p.finished
          ? `<div class="gmv-2p-winner-card">
              <div class="gmv-quiz-kicker">PERTANDINGAN SELESAI!</div>
              <h3>🏆 Pemain ${duel2p.winner} Menang!</h3>
              <p>Skor Akhir: <strong>${duel2p.p1Score} — ${duel2p.p2Score}</strong> · Hadiah berlatih: +28 Koin &amp; +50 XP!</p>
              <div class="gmv-2p-win-btns">
                <button type="button" class="gm-btn-primary" id="gmv-2p-rematch">Tanding Lagi</button>
                <button type="button" class="gm-btn-secondary" id="gmv-2p-exit">Kembali ke Hub</button>
              </div>
            </div>`
          : `
            <div class="gmv-2p-question-box">
              <div class="gmv-quiz-kicker">${esc(q.meta)}</div>
              ${q.arab ? `<div class="ar gmv-2p-arab">${esc(ar(q.arab))}</div>` : ''}
              <div class="gmv-2p-qtxt">${esc(q.promptText)}</div>
            </div>

            <div class="gmv-2p-split">
              <div class="gmv-2p-pad p1">
                <div class="gmv-2p-pad-head">Pemain 1 · Tombol A S D F</div>
                <div class="gmv-2p-opt-grid">
                  ${q.options
                    .map(
                      (o, i) => `
                    <button type="button" class="gmv-2p-btn p1" data-p="1" data-idx="${i}">
                      <span class="gmv-opt-key">${P1_KEYS[i]}</span>
                      <span>${esc(o.text)}</span>
                    </button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="gmv-2p-pad p2">
                <div class="gmv-2p-pad-head">Pemain 2 · Tombol J K L ;</div>
                <div class="gmv-2p-opt-grid">
                  ${q.options
                    .map(
                      (o, i) => `
                    <button type="button" class="gmv-2p-btn p2" data-p="2" data-idx="${i}">
                      <span class="gmv-opt-key">${P2_KEYS[i]}</span>
                      <span>${esc(o.text)}</span>
                    </button>`
                    )
                    .join('')}
                </div>
              </div>
            </div>`
      }
    </div>
  `;

  $('gmv-btn-back-hub')?.addEventListener('click', closeVillageOverlay);
  $('gmv-2p-rematch')?.addEventListener('click', start2PDuelMatch);
  $('gmv-2p-exit')?.addEventListener('click', closeVillageOverlay);
  root.querySelectorAll('[data-p][data-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      trigger2PAnswer(Number(btn.dataset.p), Number(btn.dataset.idx));
    });
  });
}

/* ==================== 4. TOKO KOSTUM & SAHABAT HEWAN ==================== */
export function drawHeroWithCostumeAndPet(c, x, y, hero, costume, petId, t, options = {}) {
  const { flash = false, swingTimer = 0, slashArcTimer = 0 } = options;

  // Draw Hero
  c.save();
  c.translate(x, y);

  c.fillStyle = 'rgba(0, 0, 0, 0.42)';
  c.beginPath();
  c.ellipse(0, 4, 30, 10, 0, 0, Math.PI * 2);
  c.fill();

  // Flowing Cloak (uses costume cloak color)
  c.fillStyle = flash ? '#ffffff' : costume.cloak;
  c.strokeStyle = '#091122';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-22, -48);
  c.lineTo(-46 - Math.sin(t * 5) * 5, -8);
  c.lineTo(-10, -4);
  c.closePath();
  c.fill();
  c.stroke();

  // Torso Armor/Jubah
  c.fillStyle = flash ? '#ffffff' : costume.armor;
  c.beginPath();
  c.roundRect(-21, -50, 42, 46, 12);
  c.fill();
  c.stroke();

  // Gold belt sash
  c.fillStyle = '#fbbf24';
  c.fillRect(-20, -24, 40, 7);

  // Head
  c.fillStyle = flash ? '#ffffff' : '#fde68a';
  c.beginPath();
  c.roundRect(-17, -82, 34, 30, 11);
  c.fill();
  c.stroke();

  // Headband / Crown / Turban
  if (costume.crown === 'turban') {
    c.fillStyle = '#fef3c7';
    c.beginPath();
    c.roundRect(-21, -93, 42, 20, 10);
    c.fill();
    c.stroke();
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.arc(0, -86, 5, 0, Math.PI * 2);
    c.fill();
  } else if (costume.crown === 'crest') {
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.moveTo(-18, -76);
    c.lineTo(-10, -94);
    c.lineTo(0, -82);
    c.lineTo(10, -94);
    c.lineTo(18, -76);
    c.closePath();
    c.fill();
    c.stroke();
  } else {
    c.fillStyle = costume.accent;
    c.beginPath();
    c.roundRect(-18, -80, 36, 10, 5);
    c.fill();
    c.stroke();
  }

  // Eyes facing right
  c.fillStyle = '#091122';
  c.fillRect(0, -66, 5, 6);
  c.fillRect(9, -66, 5, 6);

  // Weapon
  const swingRot = swingTimer > 0 ? Math.sin(swingTimer * 24) * 0.95 : -0.18;
  c.save();
  c.translate(22, -30);
  c.rotate(swingRot);
  c.fillStyle = '#fbbf24';
  c.strokeStyle = '#091122';
  c.lineWidth = 2.5;
  if (hero.weapon === 'shield') {
    c.beginPath();
    c.roundRect(-6, -20, 18, 40, 7);
    c.fill();
    c.stroke();
    c.fillStyle = costume.accent;
    c.beginPath();
    c.arc(3, 0, 5, 0, Math.PI * 2);
    c.fill();
  } else {
    c.beginPath();
    c.roundRect(-4, -38, 8, 56, 4);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(254, 243, 199, 0.35)';
    c.beginPath();
    c.arc(0, -40, 14, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fef3c7';
    c.beginPath();
    c.arc(0, -40, 7, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  if (slashArcTimer > 0) {
    const a = slashArcTimer / 0.24;
    c.strokeStyle = `rgba(251, 191, 36, ${a})`;
    c.lineWidth = 9 * a;
    c.beginPath();
    c.arc(26, -34, 62, -0.95, 0.95);
    c.stroke();
  }
  c.restore();

  // Draw Companion Pet beside Hero
  if (petId && petId !== 'none') {
    c.save();
    const isFlying = petId === 'hudhud' || petId === 'falcon';
    const px = x - 58;
    const py = isFlying ? y - 62 + Math.sin(t * 5) * 8 : y - 4 + Math.abs(Math.sin(t * 4)) * -4;
    c.translate(px, py);
    c.strokeStyle = '#091122';
    c.lineWidth = 2.5;

    if (petId === 'hudhud' || petId === 'falcon') {
      c.fillStyle = petId === 'hudhud' ? '#f59e0b' : '#38bdf8';
      c.beginPath();
      c.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Wing flap
      c.fillStyle = '#fde68a';
      c.beginPath();
      c.ellipse(-4, -5 + Math.sin(t * 14) * 5, 10, 5, -0.3, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      // Beak
      c.fillStyle = '#fb923c';
      c.beginPath();
      c.moveTo(13, -2);
      c.lineTo(22, 1);
      c.lineTo(13, 4);
      c.closePath();
      c.fill();
    } else if (petId === 'cat') {
      c.fillStyle = '#fb923c';
      c.beginPath();
      c.roundRect(-14, -22, 28, 22, 9);
      c.fill();
      c.stroke();
      // Ears
      c.beginPath();
      c.moveTo(-12, -20);
      c.lineTo(-8, -32);
      c.lineTo(-2, -21);
      c.moveTo(2, -21);
      c.lineTo(8, -32);
      c.lineTo(12, -20);
      c.fill();
      c.stroke();
    } else if (petId === 'camel') {
      c.fillStyle = '#eab308';
      c.beginPath();
      c.roundRect(-18, -28, 34, 24, 10);
      c.fill();
      c.stroke();
      // Neck & head
      c.beginPath();
      c.roundRect(10, -40, 14, 22, 6);
      c.fill();
      c.stroke();
    }
    // Pet eye
    c.fillStyle = '#091122';
    c.fillRect(isFlying ? 6 : 5, isFlying ? -4 : -18, 3.5, 4);
    c.restore();
  }
}

function drawMiniHeroAndPet(c, x, y, costume, petId, t) {
  c.save();
  c.translate(x, y);
  c.scale(0.68, 0.68);
  drawHeroWithCostumeAndPet(c, 0, 0, getHeroById(gameProfile.heroId), costume, petId, t);
  c.restore();
}

function startShopPreviewLoop() {
  cancelAnimationFrame(shopRafId);
  let lastDraw = 0;
  const tick = ts => {
    if (activeActivity !== 'shop') return;
    if (!lastDraw || ts - lastDraw >= 40) {
      lastDraw = ts;
      drawShopInteriorCanvas($('gmv-shop-preview'), {
        hero: getHeroById(gameProfile.heroId),
        costume: getCostumeById(gameProfile.equippedCostume),
        petId: gameProfile.equippedPet,
        hasDiscount: shopHasDiscount,
        t: performance.now() / 1000,
        drawHero: drawHeroWithCostumeAndPet
      });
    }
    shopRafId = requestAnimationFrame(tick);
  };
  shopRafId = requestAnimationFrame(tick);
}

function renderShopView() {
  const root = $('gm-village-overlay');
  if (!root) return;
  const ownedCostumes = gameProfile.ownedCostumes || ['classic'];
  const ownedPets = gameProfile.ownedPets || [];
  const curCostume = getCostumeById(gameProfile.equippedCostume);
  const curPet = getPetById(gameProfile.equippedPet);
  const priceOf = baseCost => (shopHasDiscount && baseCost > 0 ? Math.max(1, Math.round(baseCost * 0.8)) : baseCost);

  root.innerHTML = `
    <div class="gmv-shell gmv-shop-theme">
      ${renderTopVillageHeader('Toko & Bazar Kostum', 'Masuki ruang toko, lihat etalase kostum & sahabat hewan, atau tawar diskon dengan soal Arab!')}

      <div class="gmv-interior-stage">
        <canvas id="gmv-shop-preview" class="gmv-interior-canvas" width="660" height="216" aria-label="Ruang Toko dan Etalase Bazar"></canvas>
      </div>

      <div class="gmv-shop-bargain-bar">
        <div class="gmv-shop-equip-row">
          <span><strong>Kostum Aktif:</strong> ${esc(curCostume.name)}</span>
          <span>·</span>
          <span><strong>Sahabat:</strong> ${esc(curPet.name)} <small>(${esc(curPet.desc)})</small></span>
        </div>
        ${
          shopHasDiscount
            ? '<span class="gmv-claimed-tag">🏷️ Diskon Tawar -20% Aktif untuk Pembelian Berikutnya!</span>'
            : '<button type="button" class="gmv-btn-speak" id="gmv-shop-bargain-btn">🏷️ Tawar Harga (-20% Jawab Soal Arab)</button>'
        }
      </div>

      ${
        shopBargainQuiz
          ? `<div class="gmv-quiz-card" style="width:100%;margin:0 auto">
              <div class="gmv-quiz-kicker">TAWAR HARGA BAZAR · ${esc(shopBargainQuiz.meta)}</div>
              ${shopBargainQuiz.arab ? `<div class="ar gmv-quiz-arab">${esc(ar(shopBargainQuiz.arab))}</div>` : ''}
              <p class="gmv-quiz-question">${esc(shopBargainQuiz.promptText)}</p>
              <div class="gmv-quiz-opts">
                ${shopBargainQuiz.options
                  .map(
                    (o, i) => `<button type="button" class="gmv-quiz-opt" data-sbopt="${i}">
                      <span class="gmv-opt-key">${i + 1}</span><span>${esc(o.text)}</span>
                    </button>`
                  )
                  .join('')}
              </div>
              <div class="gmv-quiz-foot">
                <button type="button" class="gmv-btn-speak" id="gmv-sb-speak">🔊 Dengar</button>
                <button type="button" class="gmv-btn-cancel" id="gmv-sb-cancel">Batal</button>
              </div>
            </div>`
          : ''
      }

      <div class="gmv-shop-catalog">
        <div class="gmv-shop-sec">
          <h4>🛡️ Etalase Kostum Kesatria</h4>
          <div class="gmv-shop-grid">
            ${COSTUME_CATALOG.map(c => {
              const owned = ownedCostumes.includes(c.id);
              const equipped = gameProfile.equippedCostume === c.id;
              const finalCost = priceOf(c.cost);
              return `<div class="gmv-shop-card ${equipped ? 'is-equipped' : ''}">
                <div class="gmv-swatch-row"><span class="gmv-swatch" style="background:${esc(c.armor)}"></span><span class="gmv-swatch" style="background:${esc(c.cloak)}"></span></div>
                <strong>${esc(c.name)}</strong>
                <small>${esc(c.desc)}</small>
                <button type="button" class="gmv-shop-btn ${equipped ? 'is-eq' : owned ? 'is-own' : ''}" data-buy-type="costume" data-buy-id="${esc(c.id)}">
                  ${equipped ? 'Sedang Dipakai' : owned ? 'Pakai Kostum' : shopHasDiscount && finalCost < c.cost ? `Beli ${finalCost} Koin (Hemat!)` : `Beli ${finalCost} Koin`}
                </button>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="gmv-shop-sec">
          <h4>🐾 Etalase Sahabat Hewan (Pet)</h4>
          <div class="gmv-shop-grid">
            ${PET_CATALOG.map(p => {
              const owned = p.id === 'none' || ownedPets.includes(p.id);
              const equipped = gameProfile.equippedPet === p.id;
              const finalCost = priceOf(p.cost);
              return `<div class="gmv-shop-card ${equipped ? 'is-equipped' : ''}">
                <div class="gmv-pet-perk">${esc(p.perk)}</div>
                <strong>${esc(p.name)}</strong>
                <small>${esc(p.desc)}</small>
                <button type="button" class="gmv-shop-btn ${equipped ? 'is-eq' : owned ? 'is-own' : ''}" data-buy-type="pet" data-buy-id="${esc(p.id)}">
                  ${equipped ? 'Menemanimu' : owned ? 'Ajak Pet' : shopHasDiscount && finalCost < p.cost ? `Adopsi ${finalCost} Koin (Hemat!)` : `Adopsi ${finalCost} Koin`}
                </button>
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  $('gmv-btn-back-hub')?.addEventListener('click', closeVillageOverlay);
  $('gmv-shop-bargain-btn')?.addEventListener('click', () => {
    shopBargainQuiz = nextActivityQuestion();
    renderShopView();
  });
  $('gmv-sb-speak')?.addEventListener('click', () => {
    if (shopBargainQuiz?.speakText) speak(shopBargainQuiz.speakText);
  });
  $('gmv-sb-cancel')?.addEventListener('click', () => {
    shopBargainQuiz = null;
    renderShopView();
  });
  root.querySelectorAll('[data-sbopt]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!shopBargainQuiz) return;
      const opt = shopBargainQuiz.options[Number(btn.dataset.sbopt)];
      if (!opt?.isCorrect) {
        btn.classList.add('is-wrong');
        if (prefs.sound) beep(200, 0.12, 0.06);
        toast('Belum berhasil menawar, coba pilihan lain!', 'err');
        return;
      }
      shopBargainQuiz = null;
      shopHasDiscount = true;
      awardCozyProgress(2, 8, 1);
      if (prefs.sound) fanfare();
      toast('Berhasil menawar! Semua item diskon -20% untuk pembelianmu berikutnya!', 'ok');
      renderShopView();
    });
  });

  root.querySelectorAll('[data-buy-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.buyType;
      const id = btn.dataset.buyId;
      const owned =
        type === 'costume'
          ? (gameProfile.ownedCostumes || ['classic']).includes(id)
          : id === 'none' || (gameProfile.ownedPets || []).includes(id);

      const res = owned
        ? equipShopItem(gameProfile, type, id)
        : purchaseShopItem(gameProfile, type, id, shopHasDiscount);
      if (!res.ok) {
        toast(res.error, 'err');
        return;
      }
      if (!owned && shopHasDiscount) shopHasDiscount = false;
      setGameProfilePref(res.profile);
      if (prefs.sound) beep(owned ? 720 : 940, 0.1, 0.06);
      toast(owned ? 'Berhasil dipakai!' : `Berhasil membeli ${res.purchased?.name || 'item'}!`, 'ok');
      renderShopView();
    });
  });

  startShopPreviewLoop();
}

export function openVillageActivity(activity, options = {}) {
  const overlay = $('gm-village-overlay');
  if (!overlay) return;
  clearInterval(farmTimerId);
  cancelAnimationFrame(gardenRafId);
  clearTimeout(fishBiteTimeout);
  cancelAnimationFrame(fishRafId);
  cancelAnimationFrame(shopRafId);

  returnToVillageFn = typeof options.onReturnToVillage === 'function' ? options.onReturnToVillage : null;
  activeActivity = activity;
  activeQuizTask = null;
  shopBargainQuiz = null;
  overlay.classList.remove('hidden');

  if (activity === 'garden') {
    renderGardenView();
    farmTimerId = setInterval(() => {
      if (activeActivity === 'garden' && !activeQuizTask) {
        renderGardenView();
      }
    }, 1000);
  } else if (activity === 'fishing') {
    fishPhase = 'idle';
    fishLastCatch = null;
    renderFishingView();
  } else if (activity === 'duel2p') {
    start2PDuelMatch();
  } else if (activity === 'shop') {
    renderShopView();
  }
}

export function handleVillageKeydown(e) {
  if (!isVillageOverlayOpen()) return false;
  if (e.code === 'Escape') {
    e.preventDefault();
    if (activeQuizTask) {
      activeQuizTask = null;
      if (activeActivity === 'fishing') {
        fishPhase = 'idle';
        renderFishingView();
      } else if (activeActivity === 'garden') {
        renderGardenView();
      }
    } else {
      closeVillageOverlay();
    }
    return true;
  }

  if (activeQuizTask) {
    const idxMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
    if (e.code in idxMap) {
      e.preventDefault();
      const btn = $('gm-village-overlay')?.querySelector(`[data-qopt="${idxMap[e.code]}"]`);
      btn?.click();
      return true;
    }
  }

  if (activeActivity === 'duel2p' && !duel2p.finished) {
    const p1Map = { KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3 };
    const p2Map = { KeyJ: 0, KeyK: 1, KeyL: 2, Semicolon: 3 };
    if (e.code in p1Map) {
      e.preventDefault();
      trigger2PAnswer(1, p1Map[e.code]);
      return true;
    }
    if (e.code in p2Map) {
      e.preventDefault();
      trigger2PAnswer(2, p2Map[e.code]);
      return true;
    }
  }
  return true;
}
