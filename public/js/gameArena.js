import {
  ASSET_PATHS,
  GAME_HEROES,
  GAME_MODES,
  buildGameQuestion,
  computeRankInfo,
  computeSpellDamage,
  esc,
  getCostumeById,
  getHeroById,
  getPetById,
  normalizeGameModeId,
  normalizeQuestionType,
  pickHintEliminationIndices
} from './logic.js';
import {
  $,
  ar,
  commitGameRun,
  config,
  gameProfile,
  prefs,
  setGameProfilePref,
  speak,
  updatePrefState
} from './state.js';
import {
  closeVillageOverlay,
  drawHeroWithCostumeAndPet,
  handleVillageKeydown,
  isVillageOverlayOpen,
  openVillageActivity,
  setVillageHubRefresh
} from './gameVillage.js';
import {
  closeVillageMap,
  configureVillageMap,
  handleVillageMapKeydown,
  handleVillageMapKeyup,
  isVillageMapOpen,
  openVillageMap
} from './villageMap.js';

const WORLD_W = 1280;
const WORLD_H = 760;
const GROUND_Y = 505;
const HERO_HOME_X = 195;
const BARRIER_X = 258;
const MAX_PARTICLES = 180;
const MAX_FLOAT_TEXTS = 32;

let gameShellEl = null;
let canvas = null;
let ctx = null;
let rafId = 0;
let lastTs = 0;
let mounted = false;

let gameState = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
let resizeObserver = null;

// Isolated procedural Web Audio SFX
let sfxCtx = null;
function playSfx(type, pitchJitter = 0) {
  if (!prefs.sound) return;
  try {
    sfxCtx = sfxCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    const t = sfxCtx.currentTime;
    const osc = sfxCtx.createOscillator();
    const gain = sfxCtx.createGain();
    const mult = 1 + (Math.random() * 2 - 1) * pitchJitter;

    if (type === 'shoot') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540 * mult, t);
      osc.frequency.exponentialRampToValueAtTime(1040 * mult, t + 0.1);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220 * mult, t);
      osc.frequency.exponentialRampToValueAtTime(85, t + 0.09);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    } else if (type === 'ko') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360 * mult, t);
      osc.frequency.exponentialRampToValueAtTime(740 * mult, t + 0.15);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
    } else if (type === 'hint') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.14);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    } else if (type === 'wrong') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(195, t);
      osc.frequency.linearRampToValueAtTime(135, t + 0.14);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.17);
    } else if (type === 'hurt') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(170, t);
      osc.frequency.exponentialRampToValueAtTime(60, t + 0.22);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    } else if (type === 'shield') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(660, t + 0.12);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    } else if (type === 'telegraph') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.linearRampToValueAtTime(620, t + 0.22);
      gain.gain.setValueAtTime(0.04, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    } else if (type === 'ulti') {
      [440, 554, 659, 880].forEach((freq, idx) => {
        const o = sfxCtx.createOscillator();
        const g = sfxCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, t + idx * 0.045);
        g.gain.setValueAtTime(0.09, t + idx * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.045 + 0.35);
        o.connect(g);
        g.connect(sfxCtx.destination);
        o.start(t + idx * 0.045);
        o.stop(t + idx * 0.045 + 0.36);
      });
    }
  } catch {
    /* ignore audio restrictions */
  }
}

// Pre-allocated zero-GC particle ring buffer
const particles = Array.from({ length: MAX_PARTICLES }, () => ({
  active: false,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  life: 0,
  maxLife: 0.4,
  size: 5,
  color: '#fbbf24'
}));
let particleCursor = 0;

function spawnParticles(x, y, count, color, speedMin = 70, speedMax = 260, sizeBase = 5) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor];
    particleCursor = (particleCursor + 1) % MAX_PARTICLES;
    const ang = Math.random() * Math.PI * 2;
    const spd = speedMin + Math.random() * (speedMax - speedMin);
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(ang) * spd;
    p.vy = Math.sin(ang) * spd - 45;
    p.maxLife = 0.28 + Math.random() * 0.34;
    p.life = p.maxLife;
    p.size = sizeBase * (0.65 + Math.random() * 0.7);
    p.color = color;
  }
}

const floatTexts = Array.from({ length: MAX_FLOAT_TEXTS }, () => ({
  active: false,
  x: 0,
  y: 0,
  vy: -46,
  life: 0,
  maxLife: 0.85,
  text: '',
  color: '#fbbf24'
}));
let floatCursor = 0;

function spawnFloatText(x, y, text, color = '#fbbf24') {
  const ft = floatTexts[floatCursor];
  floatCursor = (floatCursor + 1) % MAX_FLOAT_TEXTS;
  ft.active = true;
  ft.x = x;
  ft.y = y;
  ft.vy = -52;
  ft.maxLife = 0.85;
  ft.life = 0.85;
  ft.text = text;
  ft.color = color;
}

const ENEMY_GLYPHS = ['ظِلّ', 'سَحَاب', 'صَخْر', 'رِيح', 'شَرَر', 'غَيْم'];

const sim = {
  modeId: 'adventure', // 'adventure' | 'relax'
  hero: getHeroById('zaid'),
  costume: getCostumeById('classic'),
  petId: 'none',
  clsFilter: 'all',
  questionType: 'all',
  elapsed: 0,
  hitstop: 0,
  trauma: 0,
  stage: 1,
  maxStages: 3,
  stageKills: 0,
  stageTarget: 5,
  stageBannerTimer: 0,
  spawnTimer: 1.0,
  score: 0,
  coins: 0,
  combo: 0,
  maxCombo: 0,
  correctCount: 0,
  wrongCount: 0,
  hintsLeft: 3,
  eliminatedIndices: new Set(),
  ultiCharge: 0,
  ultiWaveX: -200,
  ultiWaveActive: false,
  slashArcTimer: 0,
  barrierFlashTimer: 0,
  skillLockTimer: 0,
  recentWords: [],
  question: null,
  player: {
    x: HERO_HOME_X,
    y: GROUND_Y,
    dashOffset: 0,
    hp: 5,
    maxHp: 5,
    ghostHp: 5,
    invuln: 0,
    flash: 0,
    scaleX: 1,
    scaleY: 1,
    swingTimer: 0
  },
  enemies: [],
  bolts: [],
  enemyOrbs: [],
  runSnapshot: null,
  victory: false
};

const hudRefs = {
  hpWrap: null,
  stageLabel: null,
  stageValue: null,
  scoreVal: null,
  coinVal: null,
  comboVal: null,
  hintBtn: null,
  hintCount: null,
  ultiFill: null,
  ultiBtn: null,
  wordAr: null,
  wordPrompt: null,
  wordMeta: null,
  skillBtns: [],
  bossBarWrap: null,
  bossBarFill: null,
  modeFinishBtn: null
};

let lastHudHp = -1;
let lastHudScore = -1;
let lastHudCoins = -1;
let lastHudCombo = -1;
let lastHudUlti = -1;
let lastHudHints = -1;
let lastHudStageStr = '';
let lastBossPct = -1;

function syncBodyState(next) {
  gameState = next;
  document.body.dataset.state = next;
}

export function setGameShellActive(active) {
  document.body.dataset.gameActive = active ? 'true' : 'false';
}

function loadNextQuestion() {
  const q = buildGameQuestion(
    config,
    {
      clsFilter: sim.clsFilter,
      questionType: sim.questionType,
      recentKeys: sim.recentWords
    }
  );
  sim.question = q;
  sim.eliminatedIndices.clear();
  sim.recentWords.push(q.key);
  if (sim.recentWords.length > 7) sim.recentWords.shift();
  renderQuestionDock();
}

function renderQuestionDock() {
  if (!sim.question || !hudRefs.wordAr) return;
  if (sim.question.arab) {
    hudRefs.wordAr.classList.remove('hidden');
    hudRefs.wordAr.textContent = ar(sim.question.arab);
  } else {
    hudRefs.wordAr.classList.add('hidden');
    hudRefs.wordAr.textContent = '';
  }
  if (hudRefs.wordPrompt) {
    hudRefs.wordPrompt.textContent = sim.question.promptText || '';
    hudRefs.wordPrompt.classList.toggle('hidden', sim.question.kind === 'mufrodat');
  }
  if (hudRefs.wordMeta) {
    hudRefs.wordMeta.textContent = sim.question.meta;
  }
  sim.question.options.forEach((opt, i) => {
    const btn = hudRefs.skillBtns[i];
    if (!btn) return;
    const isElim = sim.eliminatedIndices.has(i);
    btn.classList.remove('is-correct', 'is-wrong');
    btn.classList.toggle('is-eliminated', isElim);
    btn.disabled = isElim;
    const txt = btn.querySelector('.sk-txt');
    if (txt) txt.textContent = opt.text;
  });
}

function renderHpSockets() {
  if (!hudRefs.hpWrap) return;
  if (sim.modeId === 'relax') {
    hudRefs.hpWrap.innerHTML = `<span class="gm-relax-shield">Perisai Abadi</span>`;
    return;
  }
  const max = sim.player.maxHp;
  const hp = Math.max(0, Math.ceil(sim.player.hp));
  let html = '';
  for (let i = 0; i < max; i++) {
    const cls = i < hp ? 'full' : 'empty';
    html += `<svg class="hp-pip ${cls}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" stroke="#091122" stroke-width="2" />
    </svg>`;
  }
  hudRefs.hpWrap.innerHTML = html;
}

function syncHudDiscrete() {
  const hpInt = sim.modeId === 'relax' ? 999 : Math.max(0, Math.ceil(sim.player.hp));
  if (hpInt !== lastHudHp) {
    lastHudHp = hpInt;
    renderHpSockets();
  }

  const sInt = Math.round(sim.score);
  if (sInt !== lastHudScore && hudRefs.scoreVal) {
    lastHudScore = sInt;
    hudRefs.scoreVal.textContent = String(sInt);
  }

  const cInt = Math.round(sim.coins);
  if (cInt !== lastHudCoins && hudRefs.coinVal) {
    lastHudCoins = cInt;
    hudRefs.coinVal.textContent = String(cInt);
  }

  if (sim.combo !== lastHudCombo && hudRefs.comboVal) {
    lastHudCombo = sim.combo;
    hudRefs.comboVal.textContent = sim.combo > 0 ? `${sim.combo}x` : '0x';
  }

  if (sim.hintsLeft !== lastHudHints) {
    lastHudHints = sim.hintsLeft;
    if (hudRefs.hintCount) hudRefs.hintCount.textContent = String(sim.hintsLeft);
    if (hudRefs.hintBtn) hudRefs.hintBtn.disabled = sim.hintsLeft <= 0;
  }

  const ultiInt = Math.round(sim.ultiCharge);
  if (ultiInt !== lastHudUlti) {
    lastHudUlti = ultiInt;
    if (hudRefs.ultiFill) hudRefs.ultiFill.style.width = `${ultiInt}%`;
    if (hudRefs.ultiBtn) {
      hudRefs.ultiBtn.classList.toggle('is-ready', ultiInt >= 100);
      hudRefs.ultiBtn.disabled = ultiInt < 100;
    }
  }

  let stageStr = '';
  if (sim.modeId === 'relax') {
    if (hudRefs.stageLabel) hudRefs.stageLabel.textContent = 'KATA';
    stageStr = `${sim.correctCount}`;
  } else {
    if (hudRefs.stageLabel) hudRefs.stageLabel.textContent = 'BABAK';
    stageStr = `${sim.stage}/${sim.maxStages}`;
  }
  if (stageStr !== lastHudStageStr && hudRefs.stageValue) {
    lastHudStageStr = stageStr;
    hudRefs.stageValue.textContent = stageStr;
  }

  if (hudRefs.modeFinishBtn) {
    hudRefs.modeFinishBtn.classList.toggle('hidden', sim.modeId !== 'relax');
  }

  const boss = sim.enemies.find(e => e.type === 'boss' && e.koTimer <= 0);
  if (hudRefs.bossBarWrap) {
    if (boss) {
      hudRefs.bossBarWrap.classList.remove('hidden');
      const pct = Math.max(0, Math.round((boss.hp / boss.maxHp) * 100));
      if (pct !== lastBossPct) {
        lastBossPct = pct;
        if (hudRefs.bossBarFill) hudRefs.bossBarFill.style.width = `${pct}%`;
      }
    } else if (lastBossPct !== -1) {
      lastBossPct = -1;
      hudRefs.bossBarWrap.classList.add('hidden');
    }
  }
}

function spawnSideEnemy(forceType = null, forceX = null) {
  const maxAlive = sim.modeId === 'relax' ? 4 : 6;
  if (sim.enemies.length >= maxAlive && forceType !== 'boss') return;

  let type = forceType;
  if (!type) {
    const r = Math.random();
    if (sim.stage === 1 && sim.elapsed < 12) {
      type = 'wisp';
    } else if (r < 0.48) {
      type = 'wisp';
    } else if (r < 0.8) {
      type = 'guardian';
    } else {
      type = 'caster';
    }
  }

  const stageSpeedBoost = 1 + (sim.stage - 1) * 0.12;
  const label = ENEMY_GLYPHS[(Math.random() * ENEMY_GLYPHS.length) | 0];
  const x = forceX != null ? forceX : WORLD_W + 46;

  if (type === 'boss') {
    sim.enemies.push({
      type: 'boss',
      x: WORLD_W + 70,
      y: GROUND_Y - 22,
      baseY: GROUND_Y - 22,
      radius: 52,
      hp: 12,
      maxHp: 12,
      speed: 26,
      color: '#e11d48',
      trim: '#fde68a',
      label: 'المَلِك',
      flash: 0,
      koTimer: 0,
      aiState: 'march',
      stateTimer: 3.4,
      gait: 0,
      bobPhase: 0
    });
    return;
  }

  if (type === 'guardian') {
    sim.enemies.push({
      type: 'guardian',
      x,
      y: GROUND_Y - 4,
      baseY: GROUND_Y - 4,
      radius: 30,
      hp: 2,
      maxHp: 2,
      speed: 48 * stageSpeedBoost,
      color: '#f59e0b',
      trim: '#fef3c7',
      label,
      flash: 0,
      koTimer: 0,
      aiState: 'march',
      stateTimer: 2.2 + Math.random(),
      gait: 0,
      bobPhase: Math.random() * Math.PI * 2
    });
    return;
  }

  if (type === 'caster') {
    sim.enemies.push({
      type: 'caster',
      x,
      y: GROUND_Y - 12,
      baseY: GROUND_Y - 12,
      radius: 26,
      hp: 2,
      maxHp: 2,
      speed: 58 * stageSpeedBoost,
      stopX: 830 + Math.random() * 210,
      color: '#a855f7',
      trim: '#e9d5ff',
      label,
      flash: 0,
      koTimer: 0,
      aiState: 'approach',
      stateTimer: 2.0,
      gait: 0,
      bobPhase: Math.random() * Math.PI * 2
    });
    return;
  }

  // wisp (floating desert spirit)
  sim.enemies.push({
    type: 'wisp',
    x,
    y: GROUND_Y - 38,
    baseY: GROUND_Y - 38,
    radius: 24,
    hp: 1,
    maxHp: 1,
    speed: 62 * stageSpeedBoost,
    color: '#10b981',
    trim: '#d1fae5',
    label,
    flash: 0,
    koTimer: 0,
    aiState: 'hover',
    stateTimer: 0,
    gait: 0,
    bobPhase: Math.random() * Math.PI * 2
  });
}

function resetSimulation() {
  const hero = getHeroById(gameProfile.heroId);
  const costume = getCostumeById(gameProfile.equippedCostume);
  const petId = gameProfile.equippedPet || 'none';
  const bonusHp = petId === 'camel' ? 1 : 0;

  sim.modeId = normalizeGameModeId(gameProfile.modeId);
  sim.clsFilter = gameProfile.clsFilter || 'all';
  sim.questionType = normalizeQuestionType(gameProfile.questionType);
  sim.hero = hero;
  sim.costume = costume;
  sim.petId = petId;
  sim.elapsed = 0;
  sim.hitstop = 0;
  sim.trauma = 0;
  sim.stage = 1;
  sim.stageKills = 0;
  sim.stageTarget = 5;
  sim.stageBannerTimer = 2.0;
  sim.spawnTimer = 2.0;
  sim.score = 0;
  sim.coins = 0;
  sim.combo = 0;
  sim.maxCombo = 0;
  sim.correctCount = 0;
  sim.wrongCount = 0;
  sim.hintsLeft = 3;
  sim.eliminatedIndices.clear();
  sim.ultiCharge = 0;
  sim.ultiWaveX = -200;
  sim.ultiWaveActive = false;
  sim.slashArcTimer = 0;
  sim.barrierFlashTimer = 0;
  sim.skillLockTimer = 0;
  sim.recentWords = [];
  sim.enemies = [];
  sim.bolts = [];
  sim.enemyOrbs = [];
  sim.victory = false;
  sim.runSnapshot = null;

  sim.player.x = HERO_HOME_X;
  sim.player.y = GROUND_Y;
  sim.player.dashOffset = 0;
  sim.player.hp = hero.maxHp + bonusHp;
  sim.player.maxHp = hero.maxHp + bonusHp;
  sim.player.ghostHp = hero.maxHp + bonusHp;
  sim.player.invuln = 0.8;
  sim.player.flash = 0;
  sim.player.scaleX = 1;
  sim.player.scaleY = 1;
  sim.player.swingTimer = 0;

  particles.forEach(p => { p.active = false; });
  floatTexts.forEach(ft => { ft.active = false; });

  lastHudHp = -1;
  lastHudScore = -1;
  lastHudCoins = -1;
  lastHudCombo = -1;
  lastHudUlti = -1;
  lastHudHints = -1;
  lastHudStageStr = '';
  lastBossPct = -1;

  // Approachable opener: two well-spaced wisps on the right courtyard
  spawnSideEnemy('wisp', 940);
  spawnSideEnemy('wisp', 1140);
  loadNextQuestion();
  syncHudDiscrete();
}

function hitBarrier(amount, srcX, srcY) {
  if (gameState !== 'playing') return;
  sim.barrierFlashTimer = 0.35;

  if (sim.modeId === 'relax') {
    sim.player.scaleX = 1.15;
    sim.player.scaleY = 0.88;
    spawnParticles(BARRIER_X, GROUND_Y - 20, 12, '#38bdf8', 80, 220, 5);
    spawnFloatText(BARRIER_X + 20, GROUND_Y - 64, 'PERISAI CAHAYA!', '#7dd3fc');
    playSfx('shield');
    return;
  }

  if (sim.player.invuln > 0) return;
  sim.player.hp = Math.max(0, sim.player.hp - amount);
  sim.player.invuln = 1.0;
  sim.player.flash = 0.16;
  sim.player.scaleX = 1.28;
  sim.player.scaleY = 0.74;
  sim.combo = 0;
  sim.hitstop = 0.055;
  sim.trauma = Math.min(1, sim.trauma + 0.56);
  spawnParticles(srcX, srcY, 16, '#fb7185', 80, 260, 6);
  spawnFloatText(HERO_HOME_X + 10, GROUND_Y - 72, `-${amount} NYAWA`, '#fb7185');
  playSfx('hurt');
  syncHudDiscrete();

  if (sim.player.hp <= 0) {
    finishRun(false);
  }
}

function hurtEnemy(enemy, dmg) {
  if (enemy.koTimer > 0) return;
  enemy.hp -= dmg;
  enemy.flash = 0.09;
  enemy.x = Math.min(WORLD_W - 40, enemy.x + (enemy.type === 'boss' ? 16 : 36));

  if (enemy.hp <= 0) {
    enemy.koTimer = 0.34;
    sim.hitstop = Math.max(sim.hitstop, enemy.type === 'boss' ? 0.08 : 0.04);
    sim.trauma = Math.min(1, sim.trauma + (enemy.type === 'boss' ? 0.65 : 0.24));
    const pts = (enemy.type === 'boss' ? 500 : 100) + sim.combo * 15;
    sim.score += Math.round(pts * sim.hero.scoreBonus);
    sim.coins += enemy.type === 'boss' ? 20 : 4;
    spawnParticles(enemy.x, enemy.y - 16, enemy.type === 'boss' ? 32 : 16, enemy.color, 90, 290, 6);
    spawnFloatText(enemy.x, enemy.y - 52, `+${pts}`, '#fde68a');
    playSfx('ko', 0.08);

    if (sim.modeId === 'adventure') {
      sim.stageKills += 1;
      if (enemy.type === 'boss') {
        finishRun(true);
        return;
      }
      if (sim.stageKills >= sim.stageTarget && sim.stage < sim.maxStages) {
        sim.stage += 1;
        sim.stageKills = 0;
        sim.stageTarget = 5 + sim.stage * 2;
        sim.stageBannerTimer = 2.4;
        sim.hintsLeft = Math.min(3, sim.hintsLeft + 1);
        sim.player.hp = Math.min(sim.player.maxHp, sim.player.hp + 1);
        spawnFloatText(HERO_HOME_X + 40, GROUND_Y - 96, '+1 NYAWA · +1 LENTERA!', '#34d399');
        if (sim.stage === sim.maxStages) {
          spawnSideEnemy('boss');
        }
      }
    }
  } else {
    sim.hitstop = Math.max(sim.hitstop, 0.03);
    sim.trauma = Math.min(1, sim.trauma + 0.14);
    spawnParticles(enemy.x, enemy.y - 16, 8, '#ffffff', 60, 180, 4);
    playSfx('hit', 0.08);
  }
}

export function triggerHint() {
  if (gameState !== 'playing' || !sim.question || sim.hintsLeft <= 0) return;
  const remainingWrong = sim.question.options.filter(
    (opt, idx) => !opt.isCorrect && !sim.eliminatedIndices.has(idx)
  );
  if (!remainingWrong.length) return;

  const elim = pickHintEliminationIndices(sim.question.options, sim.question.correctIndex, 2);
  elim.forEach(idx => sim.eliminatedIndices.add(idx));
  sim.hintsLeft = Math.max(0, sim.hintsLeft - 1);
  spawnParticles(HERO_HOME_X + 35, GROUND_Y - 56, 12, '#fde68a', 50, 150, 5);
  spawnFloatText(HERO_HOME_X + 35, GROUND_Y - 82, 'LENTERA PETUNJUK!', '#fde68a');
  playSfx('hint');
  renderQuestionDock();
  syncHudDiscrete();
}

export function triggerSkillOption(index) {
  if (gameState !== 'playing' || !sim.question || sim.skillLockTimer > 0) return;
  if (sim.eliminatedIndices.has(index)) return;
  const opt = sim.question.options[index];
  if (!opt) return;

  const btn = hudRefs.skillBtns[index];
  if (opt.isCorrect) {
    if (btn) btn.classList.add('is-correct');
    sim.combo += 1;
    if (sim.combo > sim.maxCombo) sim.maxCombo = sim.combo;
    sim.correctCount += 1;
    const petScoreMult = sim.petId === 'falcon' ? 1.2 : 1;
    sim.score += Math.round((70 + sim.combo * 20) * sim.hero.scoreBonus * petScoreMult);
    sim.coins += 2;
    sim.ultiCharge = Math.min(100, sim.ultiCharge + 26 * sim.hero.ultGainBonus);

    // Hero kinetic attack dash + golden slash
    sim.player.dashOffset = 58;
    sim.player.swingTimer = 0.26;
    sim.player.scaleX = 1.24;
    sim.player.scaleY = 0.82;
    sim.slashArcTimer = 0.24;

    const dmg = computeSpellDamage(sim.combo, false);
    const liveEnemies = sim.enemies
      .filter(e => e.koTimer <= 0)
      .sort((a, b) => a.x - b.x);
    const shotCount = sim.combo >= 3 && liveEnemies.length >= 2 ? 2 : 1;

    for (let s = 0; s < shotCount; s++) {
      const target = liveEnemies[s] || liveEnemies[0] || null;
      const startY = GROUND_Y - 34 - s * 14;
      sim.bolts.push({
        x: HERO_HOME_X + 76,
        y: startY,
        vx: 760,
        vy: target ? ((target.y - 16 - startY) * 1.4) : 0,
        radius: 13 + (dmg > 1 ? 3 : 0),
        dmg,
        life: 1.45,
        color: sim.hero.accent,
        target
      });
    }

    // Also shatter any incoming enemy orb closest to hero!
    if (sim.enemyOrbs.length) {
      const orb = sim.enemyOrbs.shift();
      spawnParticles(orb.x, orb.y, 10, '#fde68a', 70, 180, 5);
      spawnFloatText(orb.x, orb.y - 18, 'TANGKIS!', '#7dd3fc');
    }

    spawnParticles(HERO_HOME_X + 64, GROUND_Y - 30, 10, sim.hero.accent, 70, 220, 5);
    spawnFloatText(
      HERO_HOME_X + 46,
      GROUND_Y - 84,
      dmg > 1 ? `JURUS ${sim.combo}x (${dmg} DMG)` : `BENAR! ${sim.combo}x`,
      '#34d399'
    );
    playSfx('shoot', 0.08);
    setTimeout(() => {
      if (gameState === 'playing') loadNextQuestion();
    }, 120);
  } else {
    if (btn) btn.classList.add('is-wrong');
    sim.combo = 0;
    sim.wrongCount += 1;
    sim.skillLockTimer = 0.42;
    sim.trauma = Math.min(1, sim.trauma + 0.14);
    spawnFloatText(HERO_HOME_X + 20, GROUND_Y - 70, 'Coba lagi!', '#fca5a5');
    playSfx('wrong');
    setTimeout(() => {
      if (btn) btn.classList.remove('is-wrong');
    }, 320);
  }
  syncHudDiscrete();
}

export function triggerUltimateSkill() {
  if (gameState !== 'playing' || sim.ultiCharge < 100) return;
  sim.ultiCharge = 0;
  sim.ultiWaveActive = true;
  sim.ultiWaveX = HERO_HOME_X + 40;
  sim.hitstop = 0.07;
  sim.trauma = 0.72;
  sim.player.dashOffset = 72;
  sim.player.swingTimer = 0.34;
  sim.player.scaleX = 1.28;
  sim.player.scaleY = 0.76;
  playSfx('ulti');
  spawnParticles(HERO_HOME_X + 60, GROUND_Y - 40, 34, '#fbbf24', 120, 400, 7);
  spawnFloatText(HERO_HOME_X + 90, GROUND_Y - 102, 'BADAI KALIGRAFI!', '#fde68a');

  const ultiDmg = computeSpellDamage(sim.combo, true);
  sim.enemies.forEach(e => {
    if (e.koTimer <= 0) hurtEnemy(e, ultiDmg);
  });
  sim.enemyOrbs = [];
  syncHudDiscrete();
}

function finishRun(victory) {
  if (gameState === 'gameover') return;
  sim.victory = victory;
  const earnedCoins = Math.round((sim.coins + sim.correctCount * 2 + (victory ? 30 : 6)) * sim.hero.coinBonus);
  const earnedXp = Math.round(sim.score * 0.15 + sim.correctCount * 14 + (victory ? 90 : 24));
  const totalAns = sim.correctCount + sim.wrongCount;
  const accuracy = totalAns > 0 ? Math.round((sim.correctCount / totalAns) * 100) : 100;

  const updated = commitGameRun({
    earnedXp,
    earnedCoins,
    score: sim.score,
    correctCount: sim.correctCount
  });
  const rank = computeRankInfo(updated.xp);

  sim.runSnapshot = {
    victory,
    modeId: sim.modeId,
    score: Math.round(sim.score),
    bestScore: updated.bestScore,
    accuracy,
    maxCombo: sim.maxCombo,
    correctCount: sim.correctCount,
    earnedXp,
    earnedCoins,
    rankTitle: rank.title,
    level: rank.level,
    stageReached: sim.stage
  };

  if (victory) playSfx('ulti');
  syncBodyState('gameover');
  renderGameOverModal();
}

function updateSimulation(dt) {
  sim.elapsed += dt;
  if (sim.skillLockTimer > 0) sim.skillLockTimer = Math.max(0, sim.skillLockTimer - dt);
  if (sim.stageBannerTimer > 0) sim.stageBannerTimer = Math.max(0, sim.stageBannerTimer - dt);
  if (sim.slashArcTimer > 0) sim.slashArcTimer = Math.max(0, sim.slashArcTimer - dt);
  if (sim.barrierFlashTimer > 0) sim.barrierFlashTimer = Math.max(0, sim.barrierFlashTimer - dt);
  if (sim.trauma > 0) sim.trauma = Math.max(0, sim.trauma - dt * 1.9);

  if (sim.ultiWaveActive) {
    sim.ultiWaveX += 1180 * dt;
    if (sim.ultiWaveX > WORLD_W + 180) sim.ultiWaveActive = false;
  }

  if (sim.hitstop > 0) {
    sim.hitstop = Math.max(0, sim.hitstop - dt);
    updateParticles(dt);
    return;
  }

  // Smoothly damp Hero dash & squash-and-stretch back to idle pose
  sim.player.dashOffset *= Math.pow(0.0005, dt);
  sim.player.scaleX += (1 - sim.player.scaleX) * Math.min(1, dt * 12);
  sim.player.scaleY += (1 - sim.player.scaleY) * Math.min(1, dt * 12);
  sim.player.ghostHp += (sim.player.hp - sim.player.ghostHp) * Math.min(1, dt * 4);
  if (sim.player.invuln > 0) sim.player.invuln = Math.max(0, sim.player.invuln - dt);
  if (sim.player.flash > 0) sim.player.flash = Math.max(0, sim.player.flash - dt);
  if (sim.player.swingTimer > 0) sim.player.swingTimer = Math.max(0, sim.player.swingTimer - dt);

  // Enemy spawning
  sim.spawnTimer -= dt;
  const interval = Math.max(1.85, 3.3 - sim.stage * 0.35);
  if (sim.spawnTimer <= 0) {
    sim.spawnTimer = interval;
    if (sim.modeId === 'relax' || sim.stage < sim.maxStages) {
      spawnSideEnemy();
    } else if (sim.enemies.filter(e => e.type !== 'boss' && e.koTimer <= 0).length < 2) {
      spawnSideEnemy('wisp');
    }
  }

  // Update enemies along the horizontal courtyard lane
  for (let i = sim.enemies.length - 1; i >= 0; i--) {
    const e = sim.enemies[i];
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);

    if (e.koTimer > 0) {
      e.koTimer -= dt;
      if (e.koTimer <= 0) sim.enemies.splice(i, 1);
      continue;
    }

    if (e.type === 'wisp') {
      e.x -= e.speed * dt;
      e.y = e.baseY + Math.sin(sim.elapsed * 3.8 + e.bobPhase) * 14;
      e.gait += e.speed * dt;
    } else if (e.type === 'guardian') {
      e.stateTimer -= dt;
      if (e.aiState === 'march') {
        e.x -= e.speed * dt;
        e.gait += e.speed * dt;
        if (e.stateTimer <= 0 && e.x < 780) {
          e.aiState = 'windup';
          e.stateTimer = 0.65;
          playSfx('telegraph');
        }
      } else if (e.aiState === 'windup') {
        if (e.stateTimer <= 0) {
          e.aiState = 'lunge';
          e.stateTimer = 0.38;
        }
      } else if (e.aiState === 'lunge') {
        e.x -= 210 * dt;
        e.gait += 210 * dt;
        if (e.stateTimer <= 0) {
          e.aiState = 'march';
          e.stateTimer = 2.4;
        }
      }
      e.y = e.baseY;
    } else if (e.type === 'caster') {
      e.stateTimer -= dt;
      if (e.aiState === 'approach') {
        e.x -= e.speed * dt;
        e.gait += e.speed * dt;
        if (e.x <= e.stopX) {
          e.aiState = 'windup';
          e.stateTimer = 0.85;
          playSfx('telegraph');
        }
      } else if (e.aiState === 'windup') {
        if (e.stateTimer <= 0) {
          sim.enemyOrbs.push({
            x: e.x - 24,
            y: e.y - 16,
            vx: -215,
            radius: 12,
            color: '#c084fc'
          });
          e.aiState = 'cooldown';
          e.stateTimer = 2.8;
        }
      } else if (e.aiState === 'cooldown') {
        if (e.stateTimer <= 0) {
          e.aiState = 'windup';
          e.stateTimer = 0.85;
          playSfx('telegraph');
        }
      }
      e.y = e.baseY + Math.sin(sim.elapsed * 2.5 + e.bobPhase) * 6;
    } else if (e.type === 'boss') {
      e.stateTimer -= dt;
      if (e.aiState === 'march') {
        if (e.x > 880) {
          e.x -= e.speed * dt;
          e.gait += e.speed * dt;
        }
        if (e.stateTimer <= 0) {
          e.aiState = 'windup';
          e.stateTimer = 0.9;
          playSfx('telegraph');
        }
      } else if (e.aiState === 'windup') {
        if (e.stateTimer <= 0) {
          sim.enemyOrbs.push({
            x: e.x - 42,
            y: GROUND_Y - 36,
            vx: -235,
            radius: 15,
            color: '#fb7185'
          });
          e.aiState = 'march';
          e.stateTimer = 3.5;
        }
      }
      e.y = e.baseY;
    }

    // Contact with Hero barrier
    if (e.x - e.radius <= BARRIER_X) {
      hitBarrier(1, e.x, e.y);
      if (sim.modeId === 'relax' || e.type === 'boss') {
        e.x = e.type === 'boss' ? 920 : e.x + 260;
      } else {
        e.koTimer = 0.25;
      }
    }
  }

  // Update Hero spell bolts
  for (let i = sim.bolts.length - 1; i >= 0; i--) {
    const b = sim.bolts[i];
    b.life -= dt;
    if (b.target && b.target.koTimer <= 0 && b.target.hp > 0) {
      const dx = b.target.x - b.x;
      const dy = b.target.y - 16 - b.y;
      const dist = Math.hypot(dx, dy) || 1;
      b.vx = (dx / dist) * 790;
      b.vy = (dy / dist) * 790;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    let hit = false;
    for (const e of sim.enemies) {
      if (e.koTimer <= 0 && Math.hypot(e.x - b.x, e.y - 14 - b.y) < e.radius + b.radius + 8) {
        hurtEnemy(e, b.dmg);
        hit = true;
        break;
      }
    }
    if (hit || b.life <= 0 || b.x > WORLD_W + 80) {
      sim.bolts.splice(i, 1);
    }
  }

  // Update enemy magic orbs
  for (let i = sim.enemyOrbs.length - 1; i >= 0; i--) {
    const orb = sim.enemyOrbs[i];
    orb.x += orb.vx * dt;
    if (orb.x - orb.radius <= BARRIER_X) {
      hitBarrier(1, orb.x, orb.y);
      sim.enemyOrbs.splice(i, 1);
      continue;
    }
    if (orb.x < 0) sim.enemyOrbs.splice(i, 1);
  }

  updateParticles(dt);
  syncHudDiscrete();
}

function updateParticles(dt) {
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const p = particles[i];
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.vx *= 0.95;
  }
  for (let i = 0; i < MAX_FLOAT_TEXTS; i++) {
    const ft = floatTexts[i];
    if (!ft.active) continue;
    ft.life -= dt;
    if (ft.life <= 0) {
      ft.active = false;
      continue;
    }
    ft.y += ft.vy * dt;
  }
}

let courtyardCanvas = null;
function ensureCourtyardCanvas() {
  if (courtyardCanvas) return courtyardCanvas;
  courtyardCanvas = document.createElement('canvas');
  courtyardCanvas.width = WORLD_W;
  courtyardCanvas.height = WORLD_H;
  const c = courtyardCanvas.getContext('2d');

  // Rich twilight Arabian sky gradient
  const sky = c.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#071128');
  sky.addColorStop(0.5, '#132756');
  sky.addColorStop(0.85, '#26386e');
  sky.addColorStop(1, '#373b74');
  c.fillStyle = sky;
  c.fillRect(0, 0, WORLD_W, GROUND_Y);

  // Subtle stars
  c.fillStyle = 'rgba(254, 243, 199, 0.78)';
  for (let i = 0; i < 48; i++) {
    const sx = ((i * 193) % (WORLD_W - 60)) + 30;
    const sy = ((i * 97) % 210) + 22;
    const r = (i % 3) + 1;
    c.beginPath();
    c.arc(sx, sy, r * 0.75, 0, Math.PI * 2);
    c.fill();
  }

  // Crescent Moon with soft halo
  c.save();
  c.translate(WORLD_W * 0.79, 96);
  const moonGlow = c.createRadialGradient(0, 0, 14, 0, 0, 96);
  moonGlow.addColorStop(0, 'rgba(253, 230, 138, 0.25)');
  moonGlow.addColorStop(1, 'rgba(253, 230, 138, 0)');
  c.fillStyle = moonGlow;
  c.beginPath();
  c.arc(0, 0, 96, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(0, 0, 31, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0d1d42';
  c.beginPath();
  c.arc(12, -6, 27, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Distant fortress silhouettes, domes & minarets
  c.fillStyle = '#0c1b3a';
  c.fillRect(0, 295, WORLD_W, GROUND_Y - 295);
  // Wall battlements (merlons)
  for (let mx = 0; mx < WORLD_W; mx += 36) {
    c.fillRect(mx, 282, 20, 15);
  }

  // Left & right fortress towers with warm arched windows
  const drawTower = (tx, ty, tw, domeR) => {
    c.fillStyle = '#13264e';
    c.fillRect(tx, ty, tw, GROUND_Y - ty);
    c.beginPath();
    c.arc(tx + tw / 2, ty, domeR, Math.PI, 0);
    c.fill();
    // Finial spire
    c.fillStyle = '#fbbf24';
    c.fillRect(tx + tw / 2 - 2, ty - domeR - 18, 4, 18);
    c.beginPath();
    c.arc(tx + tw / 2, ty - domeR - 20, 5, 0, Math.PI * 2);
    c.fill();
    // Glowing window
    c.fillStyle = '#fbbf24';
    c.beginPath();
    c.roundRect(tx + tw / 2 - 12, ty + 28, 24, 38, [12, 12, 2, 2]);
    c.fill();
  };
  drawTower(28, 175, 134, 67);
  drawTower(WORLD_W - 178, 190, 146, 73);

  // Palm silhouettes flanking courtyard
  const drawPalm = (px, py, flip = 1) => {
    c.save();
    c.translate(px, py);
    c.scale(flip, 1);
    c.strokeStyle = '#0a1733';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(18, -80, 32, -145);
    c.stroke();
    c.fillStyle = '#0d1f44';
    for (let a = -2.2; a <= 1.2; a += 0.65) {
      c.save();
      c.translate(32, -145);
      c.rotate(a);
      c.beginPath();
      c.ellipse(34, 0, 38, 9, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.restore();
  };
  drawPalm(185, GROUND_Y, 1);
  drawPalm(WORLD_W - 210, GROUND_Y, -1);

  // Ornate Courtyard Arcade Arches + Brass Hanging Lanterns
  for (let ax = 260; ax <= 1020; ax += 190) {
    c.fillStyle = '#193262';
    c.beginPath();
    c.moveTo(ax - 62, GROUND_Y);
    c.lineTo(ax - 62, 305);
    c.arc(ax, 305, 62, Math.PI, 0);
    c.lineTo(ax + 62, GROUND_Y);
    c.closePath();
    c.fill();

    // Inner arch recess
    c.fillStyle = '#0f2043';
    c.beginPath();
    c.moveTo(ax - 44, GROUND_Y);
    c.lineTo(ax - 44, 315);
    c.arc(ax, 315, 44, Math.PI, 0);
    c.lineTo(ax + 44, GROUND_Y);
    c.closePath();
    c.fill();

    // Warm lantern radial halo
    const lg = c.createRadialGradient(ax, 298, 4, ax, 298, 88);
    lg.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
    lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = lg;
    c.beginPath();
    c.arc(ax, 298, 88, 0, Math.PI * 2);
    c.fill();

    // Brass lantern body
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(ax, 266);
    c.lineTo(ax, 286);
    c.stroke();
    c.fillStyle = '#f59e0b';
    c.beginPath();
    c.moveTo(ax - 9, 288);
    c.lineTo(ax + 9, 288);
    c.lineTo(ax + 12, 304);
    c.lineTo(ax, 312);
    c.lineTo(ax - 12, 304);
    c.closePath();
    c.fill();
    c.fillStyle = '#fef3c7';
    c.fillRect(ax - 5, 292, 10, 12);
  }

  // Courtyard stone floor with perspective mosaic tiles
  const floor = c.createLinearGradient(0, GROUND_Y, 0, WORLD_H);
  floor.addColorStop(0, '#2a416e');
  floor.addColorStop(0.32, '#162749');
  floor.addColorStop(1, '#081022');
  c.fillStyle = floor;
  c.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);

  // Perspective tile lines
  c.strokeStyle = 'rgba(251, 191, 36, 0.14)';
  c.lineWidth = 1.5;
  for (let tx = -120; tx <= WORLD_W + 120; tx += 110) {
    c.beginPath();
    c.moveTo(tx, GROUND_Y);
    c.lineTo(tx + (tx - WORLD_W / 2) * 0.35, WORLD_H);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(0, GROUND_Y + 42);
  c.lineTo(WORLD_W, GROUND_Y + 42);
  c.moveTo(0, GROUND_Y + 102);
  c.lineTo(WORLD_W, GROUND_Y + 102);
  c.stroke();

  // Golden Courtyard Edge Trim
  c.fillStyle = '#d97706';
  c.fillRect(0, GROUND_Y - 4, WORLD_W, 6);
  c.fillStyle = '#fde68a';
  c.fillRect(0, GROUND_Y - 4, WORLD_W, 2);

  return courtyardCanvas;
}

function drawArena() {
  if (!ctx) return;
  ctx.save();

  const shake = sim.trauma * sim.trauma * 12;
  if (shake > 0.2) {
    ctx.translate((Math.random() * 2 - 1) * shake, (Math.random() * 2 - 1) * shake);
  }

  ctx.drawImage(ensureCourtyardCanvas(), 0, 0);

  // Subtle Hero Sanctuary Rune Circle on Courtyard Floor
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(HERO_HOME_X + 10, GROUND_Y + 14, 72, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Protective Calligraphy Barrier at BARRIER_X
  const bAlpha = sim.barrierFlashTimer > 0 ? 0.78 : 0.28;
  ctx.save();
  ctx.strokeStyle = `rgba(56, 189, 248, ${bAlpha})`;
  ctx.lineWidth = sim.barrierFlashTimer > 0 ? 5 : 2.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(BARRIER_X, GROUND_Y - 125);
  ctx.lineTo(BARRIER_X, GROUND_Y + 10);
  ctx.stroke();
  ctx.restore();

  // Ultimate Calligraphy Wave sweeping across courtyard
  if (sim.ultiWaveActive) {
    ctx.save();
    const g = ctx.createLinearGradient(sim.ultiWaveX - 130, 0, sim.ultiWaveX + 24, 0);
    g.addColorStop(0, 'rgba(251, 191, 36, 0)');
    g.addColorStop(0.75, 'rgba(251, 191, 36, 0.62)');
    g.addColorStop(1, 'rgba(254, 243, 199, 0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(sim.ultiWaveX - 130, 190, 154, GROUND_Y - 175);
    ctx.restore();
  }

  // Draw Hero with Equipped Costume & Companion Pet
  {
    const pl = sim.player;
    const blinkHide = pl.invuln > 0 && Math.floor(sim.elapsed * 16) % 2 === 0;
    if (!blinkHide) {
      const idleBob = Math.sin(sim.elapsed * 3.4) * 3;
      const hx = pl.x + pl.dashOffset;
      const hy = pl.y + idleBob;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(pl.scaleX, pl.scaleY);
      drawHeroWithCostumeAndPet(
        ctx,
        0,
        0,
        sim.hero,
        sim.costume || getCostumeById(gameProfile.equippedCostume),
        sim.petId || 'none',
        sim.elapsed,
        {
          flash: pl.flash > 0,
          swingTimer: pl.swingTimer,
          slashArcTimer: sim.slashArcTimer
        }
      );
      ctx.restore();
    }
  }

  // Draw Enemies
  for (const e of sim.enemies) {
    ctx.save();
    ctx.translate(e.x, e.y);

    if (e.koTimer > 0) {
      const k = e.koTimer / 0.34;
      ctx.globalAlpha = k;
      ctx.scale(1.3 - k * 0.3, k);
    }

    // Windup telegraph
    if (e.koTimer <= 0 && e.aiState === 'windup') {
      ctx.save();
      ctx.strokeStyle = e.type === 'boss' ? '#fb7185' : '#fbbf24';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -24, e.radius + 15 + Math.sin(sim.elapsed * 22) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '800 20px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -e.radius * 2 - 26);
      ctx.restore();
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 4, e.radius * 0.95, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
    ctx.strokeStyle = '#091122';
    ctx.lineWidth = 3;

    if (e.type === 'boss') {
      // Dark shadow aura
      ctx.fillStyle = 'rgba(225, 29, 72, 0.22)';
      ctx.beginPath();
      ctx.arc(0, -e.radius * 0.9, e.radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
      ctx.beginPath();
      ctx.roundRect(-e.radius, -e.radius * 1.75, e.radius * 2, e.radius * 1.75, 16);
      ctx.fill();
      ctx.stroke();

      // Crown & Horns
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(-30, -e.radius * 1.75);
      ctx.lineTo(-18, -e.radius * 1.75 - 20);
      ctx.lineTo(0, -e.radius * 1.75 - 7);
      ctx.lineTo(18, -e.radius * 1.75 - 20);
      ctx.lineTo(30, -e.radius * 1.75);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'guardian') {
      ctx.beginPath();
      ctx.roundRect(-e.radius, -e.radius * 1.7, e.radius * 2, e.radius * 1.7, 11);
      ctx.fill();
      ctx.stroke();
      // Helmet Crest
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-e.radius + 6, -e.radius * 1.7 - 5, e.radius * 2 - 12, 7);
      // Front Shield
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(-e.radius - 10, -e.radius * 1.4, 14, e.radius * 1.15, 5);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'caster') {
      // Hooded Desert Mage
      ctx.beginPath();
      ctx.moveTo(0, -e.radius * 2.0);
      ctx.lineTo(e.radius + 4, 0);
      ctx.lineTo(-e.radius - 4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Floating violet focus orb
      ctx.fillStyle = '#f3e8ff';
      ctx.beginPath();
      ctx.arc(-e.radius - 8, -e.radius * 0.9, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Ethereal Desert Wisp with flowing tail
      ctx.beginPath();
      ctx.arc(0, -e.radius, e.radius, Math.PI * 0.15, Math.PI * 1.85);
      ctx.lineTo(e.radius + 14, -e.radius * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Glowing Eyes facing left
    ctx.fillStyle = e.type === 'boss' ? '#fef08a' : '#091122';
    const eyeY = e.type === 'boss' ? -e.radius * 1.2 : -e.radius * 1.05;
    ctx.fillRect(-13, eyeY, 5, 6);
    ctx.fillRect(-2, eyeY, 5, 6);

    // Floating Arabic glyph & mini HP bar
    if (e.koTimer <= 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 16px "Amiri", serif';
      ctx.textAlign = 'center';
      ctx.fillText(e.label, 0, -e.radius * 2.0 - 12);

      if (e.maxHp > 1 && e.type !== 'boss') {
        const bw = 44;
        ctx.fillStyle = '#091122';
        ctx.fillRect(-bw / 2, -e.radius * 2.0 - 4, bw, 6);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-bw / 2 + 1, -e.radius * 2.0 - 3, (bw - 2) * (e.hp / e.maxHp), 4);
      }
    }

    ctx.restore();
  }

  // Draw Enemy Magic Orbs
  for (const orb of sim.enemyOrbs) {
    ctx.save();
    ctx.fillStyle = 'rgba(192, 132, 252, 0.3)';
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius + 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = orb.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Draw Hero Spell Bolts with glowing tail
  for (const b of sim.bolts) {
    ctx.save();
    const tail = ctx.createLinearGradient(b.x - 42, b.y, b.x, b.y);
    tail.addColorStop(0, 'rgba(251, 191, 36, 0)');
    tail.addColorStop(1, b.color);
    ctx.strokeStyle = tail;
    ctx.lineWidth = b.radius * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x - 40, b.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    ctx.fillStyle = b.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Pooled Particles
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const p = particles[i];
    if (!p.active) continue;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // Floating Combat Texts
  ctx.textAlign = 'center';
  ctx.font = '800 17px "Outfit", sans-serif';
  for (let i = 0; i < MAX_FLOAT_TEXTS; i++) {
    const ft = floatTexts[i];
    if (!ft.active) continue;
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.strokeStyle = '#091122';
    ctx.lineWidth = 4;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  // Stage Announcement Banner
  if (sim.stageBannerTimer > 0 && sim.modeId === 'adventure') {
    ctx.save();
    ctx.globalAlpha = Math.min(1, sim.stageBannerTimer);
    ctx.fillStyle = 'rgba(9, 17, 34, 0.84)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(WORLD_W / 2 - 200, 96, 400, 52, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 21px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    const label = sim.stage === sim.maxStages ? 'BABAK FINAL · RAJA BAYANGAN!' : `BABAK ${sim.stage} · PERTAHANKAN BENTENG`;
    ctx.fillText(label, WORLD_W / 2, 129);
    ctx.restore();
  }

  ctx.restore();
}

function stopGameLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function ensureGameLoop() {
  if (!rafId && gameState === 'playing') {
    lastTs = 0;
    rafId = requestAnimationFrame(gameLoop);
  }
}

function gameLoop(ts) {
  if (gameState !== 'playing') {
    rafId = 0;
    return;
  }
  rafId = requestAnimationFrame(gameLoop);
  if (!lastTs) lastTs = ts;
  const rawDt = Math.max(0, (ts - lastTs) / 1000);
  lastTs = ts;
  const dt = Math.min(rawDt, 0.05);

  updateSimulation(dt);
  drawArena();
}

function renderTitleSelections() {
  if (!gameShellEl) return;
  const heroGrid = $('gm-hero-picker');
  const modeGrid = $('gm-mode-picker');
  const clsGrid = $('gm-class-picker');
  const qTypeGrid = $('gm-qtype-picker');
  const rankBadge = $('gm-title-rank');

  if (rankBadge) {
    const rank = computeRankInfo(gameProfile.xp);
    const pet = getPetById(gameProfile.equippedPet);
    const petTxt = pet.id !== 'none' ? ` · 🐾 ${pet.name}` : '';
    rankBadge.textContent = `Lv.${rank.level} ${rank.title} · 🪙 ${gameProfile.coins} Koin · Skor Terbaik ${gameProfile.bestScore}${petTxt}`;
  }

  if (heroGrid) {
    heroGrid.innerHTML = GAME_HEROES.map(h => {
      const active = gameProfile.heroId === h.id ? 'on' : '';
      return `<button type="button" class="gm-pick-card ${active}" data-hero="${esc(h.id)}">
        <span class="gm-hero-dot" style="background:${esc(h.accent)}"></span>
        <span>
          <strong>${esc(h.name)} · ${esc(h.title)}</strong>
          <small>${esc(h.role)}</small>
        </span>
      </button>`;
    }).join('');
    heroGrid.querySelectorAll('[data-hero]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ heroId: btn.dataset.hero });
        renderTitleSelections();
      });
    });
  }

  if (modeGrid) {
    const activeMode = normalizeGameModeId(gameProfile.modeId);
    modeGrid.innerHTML = GAME_MODES.map(m => {
      const active = activeMode === m.id ? 'on' : '';
      return `<button type="button" class="gm-pick-card ${active}" data-mode="${esc(m.id)}">
        <span>
          <strong>${esc(m.name)}</strong>
          <small>${esc(m.badge)}</small>
        </span>
      </button>`;
    }).join('');
    modeGrid.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ modeId: btn.dataset.mode });
        renderTitleSelections();
      });
    });
  }

  if (clsGrid) {
    const classes = [
      { id: 'all', label: 'Semua Kelas' },
      { id: '7', label: 'Kelas 7' },
      { id: '8', label: 'Kelas 8' },
      { id: '9', label: 'Kelas 9' }
    ];
    clsGrid.innerHTML = classes
      .map(
        c =>
          `<button type="button" class="gm-cls-btn ${gameProfile.clsFilter === c.id ? 'on' : ''}" data-cls="${esc(c.id)}">${esc(c.label)}</button>`
      )
      .join('');
    clsGrid.querySelectorAll('[data-cls]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ clsFilter: btn.dataset.cls });
        renderTitleSelections();
      });
    });
  }

  if (qTypeGrid) {
    const curQType = normalizeQuestionType(gameProfile.questionType);
    const qTypes = [
      { id: 'all', label: 'Campur (Kosakata + Materi)' },
      { id: 'mufrodat', label: 'Kosakata Saja' },
      { id: 'materi', label: 'Soal Materi Bab' }
    ];
    qTypeGrid.innerHTML = qTypes
      .map(
        qt =>
          `<button type="button" class="gm-cls-btn ${curQType === qt.id ? 'on' : ''}" data-qtype="${esc(qt.id)}">${esc(qt.label)}</button>`
      )
      .join('');
    qTypeGrid.querySelectorAll('[data-qtype]').forEach(btn => {
      btn.addEventListener('click', () => {
        setGameProfilePref({ questionType: btn.dataset.qtype });
        renderTitleSelections();
      });
    });
  }
}

function renderGameOverModal() {
  const box = $('gm-gameover-card');
  if (!box || !sim.runSnapshot) return;
  const s = sim.runSnapshot;
  const heading = s.modeId === 'relax'
    ? 'Latihan Hebat!'
    : s.victory
      ? 'Benteng Selamat, Juara!'
      : 'Coba Lagi, Kesatria!';
  const kicker = s.modeId === 'relax'
    ? 'LATIHAN SANTAI SELESAI'
    : s.victory
      ? 'MISI SELESAI · KEMENANGAN!'
      : 'PERTARUNGAN BERAKHIR';

  box.innerHTML = `
    <div class="gm-modal-kicker">${kicker}</div>
    <h3>${heading}</h3>
    <p class="gm-modal-sub">Rank saat ini: <strong>Lv.${s.level} ${esc(s.rankTitle)}</strong></p>
    <div class="gm-stat-grid">
      <div><span>SKOR</span><strong class="tabular-num">${s.score}</strong><small>Terbaik ${s.bestScore}</small></div>
      <div><span>AKURASI</span><strong class="tabular-num">${s.accuracy}%</strong><small>${s.correctCount} Mufrodat</small></div>
      <div><span>HADIAH</span><strong class="tabular-num">+${s.earnedXp} XP</strong><small>+${s.earnedCoins} Koin</small></div>
    </div>
    <div class="gm-modal-actions">
      <button type="button" class="gm-btn-primary" data-start="true" id="gm-btn-retry">Main Lagi</button>
      <button type="button" class="gm-btn-secondary" id="gm-btn-to-title">🗺️ Kembali ke Desa</button>
      <button type="button" class="gm-btn-ghost" id="gm-btn-exit-over">Beranda LMS</button>
    </div>
  `;
  $('gm-btn-retry')?.addEventListener('click', startGame);
  $('gm-btn-to-title')?.addEventListener('click', () => {
    syncBodyState('title');
    openVillageMap();
  });
  $('gm-btn-exit-over')?.addEventListener('click', exitGameToDashboard);
}

export function startGame(e) {
  if (e?.currentTarget?.blur) e.currentTarget.blur();
  if (document.activeElement?.blur) document.activeElement.blur();
  resetSimulation();
  syncBodyState('playing');
  lastTs = 0;
  drawArena();
  ensureGameLoop();
  canvas?.focus();
}

export function showTitleScreen() {
  stopGameLoop();
  syncBodyState('title');
  renderTitleSelections();
}

export function pauseGame() {
  if (gameState !== 'playing') return;
  stopGameLoop();
  syncBodyState('paused');
}

export function resumeGame() {
  if (gameState !== 'paused') return;
  syncBodyState('playing');
  lastTs = 0;
  ensureGameLoop();
  canvas?.focus();
}

export function toggleMuteInGame(btn) {
  updatePrefState('sound', !prefs.sound);
  if (btn) {
    btn.setAttribute('aria-pressed', prefs.sound ? 'false' : 'true');
    btn.title = prefs.sound ? 'Matikan Suara [M]' : 'Nyalakan Suara [M]';
    btn.classList.toggle('is-muted', !prefs.sound);
  }
  btn?.blur();
}

export function exitGameToDashboard() {
  closeVillageMap({ silent: true });
  closeVillageOverlay({ skipReturnToVillage: true });
  stopGameLoop();
  setGameShellActive(false);
  syncBodyState('title');
  if (typeof window.app?.switchView === 'function') {
    window.app.switchView('dashboard');
  }
}

export function mountGameArena({ autostart = false } = {}) {
  gameShellEl = $('view-game');
  canvas = $('arena-canvas');
  if (!gameShellEl || !canvas) return;
  ctx = canvas.getContext('2d');

  hudRefs.hpWrap = $('gm-hud-hp');
  hudRefs.stageLabel = $('gm-hud-wave-lbl');
  hudRefs.stageValue = $('gm-hud-wave-val');
  hudRefs.scoreVal = $('gm-hud-score-val');
  hudRefs.coinVal = $('gm-hud-coin-val');
  hudRefs.comboVal = $('gm-hud-combo-val');
  hudRefs.hintBtn = $('gm-btn-hint');
  hudRefs.hintCount = $('gm-hint-count');
  hudRefs.ultiFill = $('gm-ulti-fill');
  hudRefs.ultiBtn = $('gm-btn-ulti');
  hudRefs.wordAr = $('gm-q-arab');
  hudRefs.wordPrompt = $('gm-q-prompt');
  hudRefs.wordMeta = $('gm-q-meta');
  hudRefs.bossBarWrap = $('gm-boss-wrap');
  hudRefs.bossBarFill = $('gm-boss-fill');
  hudRefs.modeFinishBtn = $('gm-btn-finish-relax');
  hudRefs.skillBtns = [0, 1, 2, 3].map(i => $(`gm-skill-${i}`));

  if (!mounted) {
    mounted = true;
    setVillageHubRefresh(renderTitleSelections);
    configureVillageMap({
      onExitToTitle: () => {
        exitGameToDashboard();
      },
      onStartDuel: () => {
        startGame();
      }
    });

    const titleArt = $('gm-title-art');
    if (titleArt) titleArt.src = ASSET_PATHS.arenaTitleBg;

    $('gm-btn-start')?.addEventListener('click', startGame);
    $('gm-btn-village')?.addEventListener('click', openVillageMap);
    $('gm-btn-garden')?.addEventListener('click', () => openVillageActivity('garden'));
    $('gm-btn-fishing')?.addEventListener('click', () => openVillageActivity('fishing'));
    $('gm-btn-duel2p')?.addEventListener('click', () => openVillageActivity('duel2p'));
    $('gm-btn-shop')?.addEventListener('click', () => openVillageActivity('shop'));
    $('gm-btn-back-lms')?.addEventListener('click', exitGameToDashboard);
    $('gm-btn-pause')?.addEventListener('click', e => {
      e.currentTarget.blur();
      pauseGame();
    });
    $('gm-btn-mute')?.addEventListener('click', e => toggleMuteInGame(e.currentTarget));
    $('gm-btn-exit')?.addEventListener('click', () => {
      stopGameLoop();
      syncBodyState('title');
      openVillageMap();
    });
    $('gm-btn-speak')?.addEventListener('click', e => {
      e.currentTarget.blur();
      if (sim.question?.speakText) speak(sim.question.speakText);
    });
    $('gm-btn-hint')?.addEventListener('click', e => {
      e.currentTarget.blur();
      triggerHint();
    });
    $('gm-btn-finish-relax')?.addEventListener('click', e => {
      e.currentTarget.blur();
      finishRun(true);
    });
    hudRefs.ultiBtn?.addEventListener('click', e => {
      e.currentTarget.blur();
      triggerUltimateSkill();
    });

    hudRefs.skillBtns.forEach((btn, idx) => {
      btn?.addEventListener('click', e => {
        e.currentTarget.blur();
        triggerSkillOption(idx);
      });
    });

    $('gm-btn-resume')?.addEventListener('click', resumeGame);
    $('gm-btn-restart-pause')?.addEventListener('click', startGame);
    $('gm-btn-quit-pause')?.addEventListener('click', () => {
      stopGameLoop();
      syncBodyState('title');
      openVillageMap();
    });

    window.addEventListener('keydown', e => {
      if (document.body.dataset.gameActive !== 'true') return;
      if (isVillageMapOpen() && handleVillageMapKeydown(e)) return;
      if (isVillageOverlayOpen() && handleVillageKeydown(e)) return;

      if (gameState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          startGame();
        } else if (e.code === 'Escape') {
          exitGameToDashboard();
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        if (gameState === 'playing') pauseGame();
        else if (gameState === 'paused') resumeGame();
        return;
      }

      if (e.code === 'KeyM') {
        toggleMuteInGame($('gm-btn-mute'));
        return;
      }

      if (gameState !== 'playing') {
        if (gameState === 'gameover' && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (e.code === 'Digit1' || e.code === 'Numpad1') triggerSkillOption(0);
      else if (e.code === 'Digit2' || e.code === 'Numpad2') triggerSkillOption(1);
      else if (e.code === 'Digit3' || e.code === 'Numpad3') triggerSkillOption(2);
      else if (e.code === 'Digit4' || e.code === 'Numpad4') triggerSkillOption(3);
      else if (e.code === 'KeyH') triggerHint();
      else if (e.code === 'Space' || e.code === 'KeyE') {
        e.preventDefault();
        triggerUltimateSkill();
      } else if (e.code === 'KeyQ' && sim.question?.speakText) {
        speak(sim.question.speakText);
      }
    });

    window.addEventListener('keyup', e => {
      if (isVillageMapOpen()) handleVillageMapKeyup(e);
    });

    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => {
        if (gameState !== 'title') drawArena();
      });
      resizeObserver.observe(canvas);
    }
  }

  closeVillageMap({ silent: true });
  closeVillageOverlay({ skipReturnToVillage: true });
  setGameShellActive(true);
  if (autostart) {
    startGame();
  } else {
    syncBodyState('title');
    openVillageMap();
  }
}

export function destroyGameArena() {
  stopGameLoop();
  resizeObserver?.disconnect();
}
