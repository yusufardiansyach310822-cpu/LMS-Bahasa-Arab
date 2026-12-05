import {
  DEFAULT_CONFIG,
  DEFAULT_GAME_PROFILE,
  clone,
  createDefaultFarmPlots,
  createDefaultLivestock,
  normalizeGameModeId,
  normalizeQuestionType,
  safeParse,
  sanitizeNisn,
  stripHarakat,
  updateGameProfile
} from './logic.js';

export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: ''
};
export const USE_FB = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

export const $ = id => document.getElementById(id);

export const state = {
  activeView: 'dashboard',
  activeClass: null,
  activeBab: 0,
  crTab: 'materi',
  mfCls: 'all',
  mfMode: 'list',
  mfOnlyUnmastered: false,
  mfCardIdx: 0,
  mfCardFlipped: false,
  mahf: 0,
  welcomeIdx: 0,
  bannerIdx: 0,
  passTarget: null
};

export const PREF_KEY = 'mimha_prefs_v1';
export const GAME_PROFILE_KEY = 'mimha_game_profile_v1';
export const MASTERED_MUFRODAT_KEY = 'mimha_mastered_mufrodat_v1';
export const CLASS_PROGRESS_KEY = 'mimha_class_progress_v1';
export let prefs = Object.assign(
  { dark: false, theme: 'sky', scale: 1, sound: true, harakat: true },
  safeParse(lsGet(PREF_KEY)) || {}
);

export let masteredMufrodat = Array.isArray(safeParse(lsGet(MASTERED_MUFRODAT_KEY)))
  ? safeParse(lsGet(MASTERED_MUFRODAT_KEY)).filter(Boolean)
  : [];

export function isMufrodatMastered(key) {
  return !!key && masteredMufrodat.includes(key);
}

export function toggleMasteredMufrodat(key) {
  if (!key) return false;
  const idx = masteredMufrodat.indexOf(key);
  let nextState = false;
  if (idx >= 0) {
    masteredMufrodat.splice(idx, 1);
    nextState = false;
  } else {
    masteredMufrodat.push(key);
    nextState = true;
  }
  lsSet(MASTERED_MUFRODAT_KEY, JSON.stringify(masteredMufrodat));
  return nextState;
}

export let completedMeetings = Array.isArray(safeParse(lsGet(CLASS_PROGRESS_KEY)))
  ? safeParse(lsGet(CLASS_PROGRESS_KEY)).filter(Boolean)
  : [];

export function isMeetingCompleted(key) {
  return !!key && completedMeetings.includes(key);
}

export function toggleMeetingCompleted(key) {
  if (!key) return false;
  const idx = completedMeetings.indexOf(key);
  let nextState = false;
  if (idx >= 0) {
    completedMeetings.splice(idx, 1);
    nextState = false;
  } else {
    completedMeetings.push(key);
    nextState = true;
  }
  lsSet(CLASS_PROGRESS_KEY, JSON.stringify(completedMeetings));
  return nextState;
}

export let gameProfile = Object.assign(
  {},
  DEFAULT_GAME_PROFILE,
  safeParse(lsGet(GAME_PROFILE_KEY)) || {}
);
gameProfile.modeId = normalizeGameModeId(gameProfile.modeId);
gameProfile.questionType = normalizeQuestionType(gameProfile.questionType);
if (!Array.isArray(gameProfile.ownedCostumes) || !gameProfile.ownedCostumes.length) {
  gameProfile.ownedCostumes = ['classic'];
}
if (!Array.isArray(gameProfile.ownedPets)) {
  gameProfile.ownedPets = [];
}
if (!Array.isArray(gameProfile.farmPlots) || gameProfile.farmPlots.length !== 6) {
  gameProfile.farmPlots = createDefaultFarmPlots();
}
if (!gameProfile.fishBasket || typeof gameProfile.fishBasket !== 'object') {
  gameProfile.fishBasket = {};
}
gameProfile.energy = Math.max(0, Math.min(100, Number.isFinite(Number(gameProfile.energy)) ? Number(gameProfile.energy) : 100));
gameProfile.livestock = Object.assign(createDefaultLivestock(), gameProfile.livestock && typeof gameProfile.livestock === 'object' ? gameProfile.livestock : {});
if (!Array.isArray(gameProfile.greetedNpcs)) {
  gameProfile.greetedNpcs = [];
}
gameProfile.dishesCooked = Math.max(0, Number(gameProfile.dishesCooked) || 0);
gameProfile.scholarStars = Math.max(0, Number(gameProfile.scholarStars) || 0);
gameProfile.relicsCount = Math.max(0, Number(gameProfile.relicsCount) || 0);

export function setGameProfilePref(patch) {
  gameProfile = Object.assign({}, gameProfile, patch);
  lsSet(GAME_PROFILE_KEY, JSON.stringify(gameProfile));
  return gameProfile;
}

export function commitGameRun(runResult) {
  gameProfile = updateGameProfile(gameProfile, runResult);
  lsSet(GAME_PROFILE_KEY, JSON.stringify(gameProfile));
  return gameProfile;
}

export let config = clone(DEFAULT_CONFIG);
export function setConfig(next) {
  config = next;
}

export const authState = {
  isAdmin: false,
  adminStudents: {}
};

export const adminState = {
  tab: 'ringkasan',
  jCls: '7',
  nCls: '7',
  nMode: 'single',
  nSel: null,
  sFilter: 'all',
  mCls: '7',
  mBab: 'all',
  mQuery: '',
  mEditIdx: null,
  qCls: '7',
  qBab: 'all',
  qQuery: '',
  qEditIdx: null
};

export const LOCAL_ADMIN_AUTH_KEY = 'mimha_local_admin_auth_v1';

export function getLocalAdminCreds() {
  const saved = safeParse(lsGet(LOCAL_ADMIN_AUTH_KEY));
  if (saved && typeof saved.user === 'string' && saved.user.trim() && typeof saved.pass === 'string' && saved.pass) {
    return { user: saved.user.trim(), pass: saved.pass, isDefault: false };
  }
  return { user: 'admin', pass: 'admin', isDefault: true };
}

export function saveLocalAdminCreds(user, pass) {
  const cleanUser = String(user || '').trim();
  const cleanPass = String(pass || '');
  if (!cleanUser || cleanPass.length < 4) return false;
  lsSet(LOCAL_ADMIN_AUTH_KEY, JSON.stringify({ user: cleanUser, pass: cleanPass }));
  return true;
}

export function resetLocalAdminCreds() {
  try { localStorage.removeItem(LOCAL_ADMIN_AUTH_KEY); } catch { /* ignore */ }
}

export function lsGet(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}

export function lsSet(k, v) {
  try { localStorage.setItem(k, v); } catch { /* ignore */ }
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export const ar = t => stripHarakat(t, prefs.harakat);

let toastT;
export function toast(msg, type = '') {
  const t = $('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'show ' + type;
  clearTimeout(toastT);
  toastT = setTimeout(() => { t.className = ''; }, 3200);
}

export function openModal(id) {
  const el = $(id);
  if (el) el.classList.add('open');
}

export function closeModal(id) {
  const el = $(id);
  if (el) el.classList.remove('open');
}

let confirmResolver = null;
export function confirmDialog(message, confirmLabel = 'Ya, Lanjutkan') {
  return new Promise(resolve => {
    confirmResolver = resolve;
    const msgEl = $('confirm-modal-msg');
    const okBtn = $('confirm-modal-ok');
    if (msgEl) msgEl.textContent = message;
    if (okBtn) okBtn.textContent = confirmLabel;
    openModal('modal-confirm');
  });
}

export function resolveConfirm(val) {
  closeModal('modal-confirm');
  if (confirmResolver) {
    const r = confirmResolver;
    confirmResolver = null;
    r(val);
  }
}

export function resetPrefsState() {
  prefs = { dark: false, theme: 'sky', scale: 1, sound: true, harakat: true };
  lsSet(PREF_KEY, JSON.stringify(prefs));
}

export function updatePrefState(k, v) {
  prefs[k] = v;
  lsSet(PREF_KEY, JSON.stringify(prefs));
}

/* ===================== DATABASE (Firebase / LocalStorage) ===================== */
export let fb = null;
export async function initFirebase() {
  const V = '10.12.2';
  const B = 'https://www.gstatic.com/firebasejs/' + V + '/';
  const [a, f, au] = await Promise.all([
    import(B + 'firebase-app.js'),
    import(B + 'firebase-firestore.js'),
    import(B + 'firebase-auth.js')
  ]);
  const app = a.initializeApp(FIREBASE_CONFIG);
  fb = {
    db: f.getFirestore(app),
    auth: au.getAuth(app),
    doc: f.doc,
    getDoc: f.getDoc,
    setDoc: f.setDoc,
    collection: f.collection,
    getDocs: f.getDocs,
    deleteDoc: f.deleteDoc,
    signIn: au.signInWithEmailAndPassword,
    signOut: au.signOut
  };
}

const LS_CFG = 'mimha_config_v1';
const LS_STU = 'mimha_students_v1';
const localStudents = () => safeParse(lsGet(LS_STU)) || {};

export const DB = {
  async loadConfig() {
    if (USE_FB) {
      const s = await fb.getDoc(fb.doc(fb.db, 'site', 'config'));
      return s.exists() ? s.data() : null;
    }
    return safeParse(lsGet(LS_CFG));
  },
  async saveConfig(c) {
    const data = clone(c);
    if (USE_FB) await fb.setDoc(fb.doc(fb.db, 'site', 'config'), data);
    else lsSet(LS_CFG, JSON.stringify(data));
  },
  async getStudent(nisn) {
    nisn = sanitizeNisn(nisn);
    if (!nisn) return null;
    if (USE_FB) {
      const s = await fb.getDoc(fb.doc(fb.db, 'siswa', nisn));
      return s.exists() ? s.data() : null;
    }
    return localStudents()[nisn] || null;
  },
  async listStudents() {
    if (USE_FB) {
      const snap = await fb.getDocs(fb.collection(fb.db, 'siswa'));
      const o = {};
      snap.forEach(d => { o[d.id] = d.data(); });
      return o;
    }
    return localStudents();
  },
  async saveStudent(s) {
    const data = clone(s);
    if (USE_FB) await fb.setDoc(fb.doc(fb.db, 'siswa', data.nisn), data);
    else {
      const all = localStudents();
      all[data.nisn] = data;
      lsSet(LS_STU, JSON.stringify(all));
    }
  },
  async deleteStudent(nisn) {
    if (USE_FB) await fb.deleteDoc(fb.doc(fb.db, 'siswa', nisn));
    else {
      const all = localStudents();
      delete all[nisn];
      lsSet(LS_STU, JSON.stringify(all));
    }
  }
};

let refreshCallback = null;
export function setRefreshCallback(fn) {
  refreshCallback = fn;
}

export async function persist(msg) {
  try {
    await DB.saveConfig(config);
    toast(msg || 'Tersimpan', 'ok');
    if (refreshCallback) refreshCallback();
    return true;
  } catch (e) {
    console.error(e);
    toast(
      'Gagal menyimpan: ' +
        (e.code || e.message || 'error') +
        (e.code === 'permission-denied' ? ' (login admin dulu / cek rules)' : ''),
      'err'
    );
    return false;
  }
}

/* ===================== SUARA, KONFETI & SPEECH ===================== */
let actx;
export function beep(f = 700, d = 0.04, vol = 0.05) {
  if (!prefs.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    g.gain.value = vol;
    o.connect(g);
    g.connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + d);
  } catch { /* ignore */ }
}

export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.16, 0.07), i * 120));
}

export function confetti() {
  if (!prefs.sound) return;
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:250';
  c.width = innerWidth;
  c.height = innerHeight;
  document.body.appendChild(c);
  const x = c.getContext('2d');
  const cols = ['#f59e0b', '#0284c7', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
  const ps = Array.from({ length: 130 }, () => ({
    x: c.width / 2 + (Math.random() - 0.5) * 240,
    y: c.height * 0.4,
    vx: (Math.random() - 0.5) * 15,
    vy: -Math.random() * 15 - 4,
    s: Math.random() * 8 + 5,
    c: cols[(Math.random() * cols.length) | 0],
    r: Math.random() * 6,
    vr: (Math.random() - 0.5) * 0.4
  }));
  const t0 = performance.now();
  (function frame(t) {
    const el = t - t0;
    x.clearRect(0, 0, c.width, c.height);
    ps.forEach(p => {
      p.vy += 0.36;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.globalAlpha = Math.max(0, 1 - el / 3000);
      x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
      x.restore();
    });
    if (el < 3000) requestAnimationFrame(frame);
    else c.remove();
  })(t0);
}

export function speak(t) {
  if (!('speechSynthesis' in window)) {
    toast('Perangkat ini belum mendukung suara');
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = 'ar-SA';
  u.rate = 0.8;
  const v = speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang));
  if (v) u.voice = v;
  else if (speechSynthesis.getVoices().length) {
    toast('Suara bahasa Arab belum terpasang di perangkat ini');
  }
  speechSynthesis.speak(u);
}
