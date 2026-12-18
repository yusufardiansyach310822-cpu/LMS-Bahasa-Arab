import {
  DEFAULT_CONFIG,
  DEFAULT_GAME_PROFILE,
  claimDailyMissionBonus,
  clone,
  createDefaultFarmPlots,
  createDefaultLivestock,
  emailToGrantId,
  getRolePermissions,
  normalizeGameModeId,
  normalizeGmail,
  normalizeQuestionType,
  normalizeRombel,
  prepareSiteConfigPayload,
  resolveUserAccessRole,
  safeParse,
  sanitizeNisn,
  stripHarakat,
  updateDailyStreak,
  updateGameProfile,
  validateAccessGrantInput
} from './logic.js';

export const DEFAULT_FIRESTORE_DATABASE_ID = 'ai-studio-lmspembelajaranb-b3cf4405-c79e-47a3-8f8b-21c8e9105530';

export let USE_FB = true;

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
  mascotIdx: 0,
  bannerIdx: 0,
  passTarget: null
};

export const PREF_KEY = 'mimha_prefs_v1';
export const GAME_PROFILE_KEY = 'mimha_game_profile_v1';
export const MASTERED_MUFRODAT_KEY = 'mimha_mastered_mufrodat_v1';
export const CLASS_PROGRESS_KEY = 'mimha_class_progress_v1';
export const DAILY_STREAK_KEY = 'mimha_daily_streak_v1';
const rawSavedPrefs = safeParse(lsGet(PREF_KEY)) || {};
let hasCustomThemePref = Boolean(rawSavedPrefs && rawSavedPrefs.theme);
export let prefs = Object.assign(
  { dark: false, theme: 'sky', scale: 1, sound: true, harakat: true, speechRate: 0.8 },
  rawSavedPrefs
);

export let dailyStreak = updateDailyStreak(
  safeParse(lsGet(DAILY_STREAK_KEY)) || { count: 0, lastDate: '', claimedDate: '' },
  today()
);
lsSet(DAILY_STREAK_KEY, JSON.stringify(dailyStreak));

export function refreshDailyStreak() {
  dailyStreak = updateDailyStreak(dailyStreak, today());
  lsSet(DAILY_STREAK_KEY, JSON.stringify(dailyStreak));
  return dailyStreak;
}

export function claimDailyBonusState() {
  const res = claimDailyMissionBonus(dailyStreak, gameProfile, today());
  dailyStreak = res.streak;
  lsSet(DAILY_STREAK_KEY, JSON.stringify(dailyStreak));
  if (res.ok) {
    gameProfile = res.profile;
    lsSet(GAME_PROFILE_KEY, JSON.stringify(gameProfile));
  }
  return res;
}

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
gameProfile.flashQuizDone = Math.max(0, Number(gameProfile.flashQuizDone) || 0);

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

export const DIRECT_GUEST_KEY = 'mimha_direct_guest_v1';

export function hasDirectGuestFlag() {
  try { return sessionStorage.getItem(DIRECT_GUEST_KEY) === '1'; } catch { return false; }
}

function setDirectGuestFlag(enabled) {
  try {
    if (enabled) sessionStorage.setItem(DIRECT_GUEST_KEY, '1');
    else sessionStorage.removeItem(DIRECT_GUEST_KEY);
  } catch { /* ignore */ }
}

export const sessionState = {
  authReady: false,
  fbReady: false,
  directGuest: false,
  user: null,
  role: 'guest',
  grantDoc: null,
  perms: getRolePermissions('guest'),
  authError: ''
};

export const authState = {
  isAdmin: false,
  adminStudents: {},
  adminGrants: [],
  adminUsers: []
};

export function enterDirectGuestMode() {
  setDirectGuestFlag(true);
  sessionState.directGuest = true;
  sessionState.user = null;
  sessionState.grantDoc = null;
  sessionState.role = 'free';
  sessionState.perms = getRolePermissions('free');
  sessionState.authReady = true;
  sessionState.authError = '';
  authState.isAdmin = false;
  authState.adminStudents = {};
  authState.adminGrants = [];
  authState.adminUsers = [];
  return sessionState;
}

export function exitDirectGuestMode() {
  setDirectGuestFlag(false);
  sessionState.directGuest = false;
  if (!sessionState.user) {
    sessionState.role = 'guest';
    sessionState.perms = getRolePermissions('guest');
    authState.isAdmin = false;
  }
  return sessionState;
}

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
  hasCustomThemePref = false;
  const defTheme = ['sky', 'emerald', 'gold'].includes(config?.defaultTheme) ? config.defaultTheme : 'sky';
  prefs = { dark: false, theme: defTheme, scale: 1, sound: true, harakat: true, speechRate: 0.8 };
  try { localStorage.removeItem(PREF_KEY); } catch { /* ignore */ }
}

export function syncDefaultThemeFromConfig(defaultTheme, forceIfUnset = true) {
  if (!['sky', 'emerald', 'gold'].includes(defaultTheme)) return;
  if (!forceIfUnset || !hasCustomThemePref) {
    prefs.theme = defaultTheme;
  }
}

export function updatePrefState(k, v) {
  if (k === 'theme') hasCustomThemePref = true;
  prefs[k] = v;
  lsSet(PREF_KEY, JSON.stringify(prefs));
}

/* ===================== DATABASE & AUTH (Firebase + Guarded RBAC) ===================== */
export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

export let fb = null;

export function handleFirestoreError(error, operationType, path) {
  const user = fb?.auth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid || null,
      email: user?.email || null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId || null,
      providerInfo: (user?.providerData || []).map(p => ({
        providerId: p.providerId,
        email: p.email
      }))
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!fb?.db || typeof window === 'undefined') return;
  try {
    await fb.getDocFromServer(fb.doc(fb.db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function initFirebase() {
  if (fb) return fb;
  const V = '11.4.0';
  const B = 'https://www.gstatic.com/firebasejs/' + V + '/';
  const [cfgResp, a, f, au] = await Promise.all([
    fetch('/firebase-config.json'),
    import(B + 'firebase-app.js'),
    import(B + 'firebase-firestore.js'),
    import(B + 'firebase-auth.js')
  ]);
  if (!cfgResp.ok) throw new Error('Konfigurasi Firebase (/firebase-config.json) tidak ditemukan.');
  const cfg = await cfgResp.json();
  const app = a.getApps().length ? a.getApp() : a.initializeApp(cfg);
  const databaseId = String(cfg.firestoreDatabaseId || DEFAULT_FIRESTORE_DATABASE_ID).trim() || DEFAULT_FIRESTORE_DATABASE_ID;
  const db = f.getFirestore(app, databaseId);
  const auth = au.getAuth(app);
  const googleProvider = new au.GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  fb = {
    app,
    db,
    auth,
    googleProvider,
    doc: f.doc,
    getDoc: f.getDoc,
    getDocFromServer: f.getDocFromServer,
    setDoc: f.setDoc,
    updateDoc: f.updateDoc,
    deleteDoc: f.deleteDoc,
    collection: f.collection,
    query: f.query,
    limit: f.limit,
    getDocs: f.getDocs,
    serverTimestamp: f.serverTimestamp,
    onAuthStateChanged: au.onAuthStateChanged,
    signInWithPopup: au.signInWithPopup,
    signOut: au.signOut
  };
  sessionState.fbReady = true;
  if (!hasDirectGuestFlag()) testConnection();
  return fb;
}

export async function signInWithGoogle() {
  if (!fb) await initFirebase();
  sessionState.authError = '';
  return fb.signInWithPopup(fb.auth, fb.googleProvider);
}

export async function signOutGoogle() {
  exitDirectGuestMode();
  if (!fb) return;
  await fb.signOut(fb.auth);
}

export async function syncUserSession(firebaseUser) {
  if (!firebaseUser) {
    if (hasDirectGuestFlag()) {
      return enterDirectGuestMode();
    }
    sessionState.directGuest = false;
    sessionState.user = null;
    sessionState.grantDoc = null;
    sessionState.role = 'guest';
    sessionState.perms = getRolePermissions('guest');
    sessionState.authReady = true;
    authState.isAdmin = false;
    authState.adminStudents = {};
    authState.adminGrants = [];
    authState.adminUsers = [];
    return sessionState;
  }
  setDirectGuestFlag(false);
  sessionState.directGuest = false;

  const cleanEmail = normalizeGmail(firebaseUser.email);
  const grantId = emailToGrantId(cleanEmail);
  let grantDoc = null;

  if (firebaseUser.emailVerified && grantId) {
    const grantPath = `access_grants/${grantId}`;
    try {
      const snap = await fb.getDoc(fb.doc(fb.db, 'access_grants', grantId));
      grantDoc = snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, grantPath);
    }
  }

  const role = resolveUserAccessRole({
    email: cleanEmail,
    emailVerified: Boolean(firebaseUser.emailVerified),
    grantDoc
  });
  const perms = getRolePermissions(role);

  sessionState.user = {
    uid: firebaseUser.uid,
    email: cleanEmail,
    emailVerified: Boolean(firebaseUser.emailVerified),
    displayName: String(firebaseUser.displayName || '').trim() || cleanEmail.split('@')[0],
    photoURL: String(firebaseUser.photoURL || '').trim()
  };
  sessionState.grantDoc = grantDoc;
  sessionState.role = role;
  sessionState.perms = perms;
  sessionState.authReady = true;
  sessionState.authError = firebaseUser.emailVerified ? '' : 'Akun Google ini belum terverifikasi emailnya.';
  authState.isAdmin = perms.canOpenAdmin;

  if (firebaseUser.emailVerified) {
    const profilePath = `user_profiles/${firebaseUser.uid}`;
    try {
      const pRef = fb.doc(fb.db, 'user_profiles', firebaseUser.uid);
      const pSnap = await fb.getDoc(pRef);
      const displayName = sessionState.user.displayName.slice(0, 120);
      const photoURL = sessionState.user.photoURL.slice(0, 580);
      if (!pSnap.exists()) {
        await fb.setDoc(pRef, {
          uid: firebaseUser.uid,
          email: cleanEmail.slice(0, 120),
          displayName,
          photoURL,
          createdAt: fb.serverTimestamp(),
          updatedAt: fb.serverTimestamp()
        });
      } else {
        const cur = pSnap.data();
        if (cur.displayName !== displayName || cur.photoURL !== photoURL) {
          await fb.updateDoc(pRef, {
            displayName,
            photoURL,
            updatedAt: fb.serverTimestamp()
          });
        }
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, profilePath);
    }
  }

  return sessionState;
}

const LS_CFG = 'mimha_config_v1';
const LS_STU = 'mimha_students_v1';
const localStudents = () => safeParse(lsGet(LS_STU)) || {};

export const DB = {
  async loadConfig() {
    if (USE_FB && fb?.auth?.currentUser) {
      const path = 'site/config';
      try {
        const s = await fb.getDoc(fb.doc(fb.db, 'site', 'config'));
        return s.exists() ? s.data() : null;
      } catch (e) {
        handleFirestoreError(e, OperationType.GET, path);
      }
    }
    return safeParse(lsGet(LS_CFG));
  },
  async saveConfig(c) {
    if (!sessionState.perms.canEditLmsContent) {
      throw new Error('Akses gratis hanya dapat melihat contoh tanpa mengubah data.');
    }
    if (USE_FB) {
      const uid = fb?.auth?.currentUser?.uid;
      if (!uid) throw new Error('Silakan masuk dengan Google terlebih dahulu.');
      const path = 'site/config';
      const payload = Object.assign(prepareSiteConfigPayload(c, uid), {
        updatedAt: fb.serverTimestamp()
      });
      try {
        await fb.setDoc(fb.doc(fb.db, 'site', 'config'), payload);
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, path);
      }
    } else {
      lsSet(LS_CFG, JSON.stringify(clone(c)));
    }
  },
  async getStudent(nisn) {
    nisn = sanitizeNisn(nisn);
    if (!nisn) return null;
    if (USE_FB) {
      if (!sessionState.perms.canManageStudents) {
        if (nisn === '12345') {
          return {
            nisn: '12345',
            name: 'Santri Contoh (Mode Penjelajah)',
            cls: state.activeClass || '7',
            nilai: [
              { ket: 'Contoh Kuis Mufrodat Bab 1', val: 88, tgl: today() },
              { ket: 'Contoh Tugas Hiwar', val: 92, tgl: today() }
            ],
            isDemoPreview: true
          };
        }
        return null;
      }
      const path = `siswa/${nisn}`;
      try {
        const s = await fb.getDoc(fb.doc(fb.db, 'siswa', nisn));
        return s.exists() ? s.data() : null;
      } catch (e) {
        handleFirestoreError(e, OperationType.GET, path);
      }
    }
    return localStudents()[nisn] || null;
  },
  async listStudents() {
    if (USE_FB) {
      if (!sessionState.perms.canManageStudents) return {};
      const path = 'siswa';
      try {
        const q = fb.query(fb.collection(fb.db, 'siswa'), fb.limit(300));
        const snap = await fb.getDocs(q);
        const o = {};
        snap.forEach(d => { o[d.id] = d.data(); });
        return o;
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, path);
      }
    }
    return localStudents();
  },
  async saveStudent(s) {
    if (!sessionState.perms.canManageStudents) {
      throw new Error('Akses gratis tidak dapat mengubah data santri.');
    }
    const cleanNisn = sanitizeNisn(s?.nisn);
    const cls = ['7', '8', '9'].includes(String(s?.cls)) ? String(s.cls) : '7';
    const data = {
      nisn: cleanNisn.slice(0, 32),
      name: String(s?.name || '').trim().slice(0, 120),
      cls,
      rombel: normalizeRombel(s?.rombel, cls).slice(0, 16),
      nilai: Array.isArray(s?.nilai) ? clone(s.nilai.slice(0, 200)) : []
    };
    if (USE_FB) {
      const uid = fb?.auth?.currentUser?.uid || '';
      const path = `siswa/${data.nisn}`;
      try {
        await fb.setDoc(fb.doc(fb.db, 'siswa', data.nisn), {
          ...data,
          updatedBy: uid,
          updatedAt: fb.serverTimestamp()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, path);
      }
    } else {
      const all = localStudents();
      all[data.nisn] = data;
      lsSet(LS_STU, JSON.stringify(all));
    }
  },
  async deleteStudent(nisn) {
    if (!sessionState.perms.canManageStudents) {
      throw new Error('Akses gratis tidak dapat menghapus data santri.');
    }
    const cleanNisn = sanitizeNisn(nisn);
    if (USE_FB) {
      const path = `siswa/${cleanNisn}`;
      try {
        await fb.deleteDoc(fb.doc(fb.db, 'siswa', cleanNisn));
      } catch (e) {
        handleFirestoreError(e, OperationType.DELETE, path);
      }
    } else {
      const all = localStudents();
      delete all[cleanNisn];
      lsSet(LS_STU, JSON.stringify(all));
    }
  },
  async listAccessGrants() {
    if (!USE_FB || !sessionState.perms.canManageAccessGrants) return [];
    const path = 'access_grants';
    try {
      const q = fb.query(fb.collection(fb.db, 'access_grants'), fb.limit(200));
      const snap = await fb.getDocs(q);
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      return list.sort((a, b) => String(a.email || '').localeCompare(String(b.email || '')));
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
    }
  },
  async saveAccessGrant(input) {
    if (!sessionState.perms.canManageAccessGrants) {
      throw new Error('Hanya pemilik penuh yang dapat mengelola akses Gmail.');
    }
    const check = validateAccessGrantInput(input);
    if (!check.ok) throw new Error(check.error);
    const uid = fb?.auth?.currentUser?.uid || '';
    const ref = fb.doc(fb.db, 'access_grants', check.grantId);
    const path = `access_grants/${check.grantId}`;
    try {
      const existing = await fb.getDoc(ref);
      if (!existing.exists()) {
        await fb.setDoc(ref, {
          ...check.data,
          addedBy: uid,
          createdAt: fb.serverTimestamp(),
          updatedAt: fb.serverTimestamp()
        });
      } else {
        await fb.updateDoc(ref, {
          displayName: check.data.displayName,
          role: check.data.role,
          status: check.data.status,
          note: check.data.note,
          updatedAt: fb.serverTimestamp()
        });
      }
      return check;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
    }
  },
  async deleteAccessGrant(grantId) {
    if (!sessionState.perms.canManageAccessGrants) {
      throw new Error('Hanya pemilik penuh yang dapat menghapus akses Gmail.');
    }
    const cleanId = String(grantId || '').replace(/[^a-zA-Z0-9_\-]/g, '');
    if (!cleanId) return;
    const path = `access_grants/${cleanId}`;
    try {
      await fb.deleteDoc(fb.doc(fb.db, 'access_grants', cleanId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, path);
    }
  },
  async listUserProfiles() {
    if (!USE_FB || !sessionState.perms.canManageAccessGrants) return [];
    const path = 'user_profiles';
    try {
      const q = fb.query(fb.collection(fb.db, 'user_profiles'), fb.limit(120));
      const snap = await fb.getDocs(q);
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      return list;
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, path);
    }
  }
};

let refreshCallback = null;
export function setRefreshCallback(fn) {
  refreshCallback = fn;
}

export async function persist(msg) {
  if (!sessionState.perms.canEditLmsContent) {
    toast('Mode Penjelajah Gratis hanya dapat melihat contoh tanpa mengubah data.', 'err');
    return false;
  }
  try {
    await DB.saveConfig(config);
    toast(msg || 'Tersimpan', 'ok');
    if (refreshCallback) refreshCallback();
    return true;
  } catch (e) {
    console.error(e);
    toast(
      'Gagal menyimpan: ' +
        (e.code || e.message || 'error'),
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
  const rate = Number(prefs.speechRate);
  u.rate = rate >= 0.5 && rate <= 1.5 ? rate : 0.8;
  const v = speechSynthesis.getVoices().find(x => /^ar/i.test(x.lang));
  if (v) u.voice = v;
  else if (speechSynthesis.getVoices().length) {
    toast('Suara bahasa Arab belum terpasang di perangkat ini');
  }
  speechSynthesis.speak(u);
}
