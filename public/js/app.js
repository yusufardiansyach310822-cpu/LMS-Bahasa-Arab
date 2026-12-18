import { esc, formatGoogleAuthError, mergeConfig, safeUrl } from './logic.js';
import {
  $,
  DB,
  USE_FB,
  closeModal,
  config,
  enterDirectGuestMode,
  exitDirectGuestMode,
  fb,
  initFirebase,
  openModal,
  prefs,
  resetPrefsState,
  resolveConfirm,
  sessionState,
  setConfig,
  setRefreshCallback,
  signInWithGoogle,
  signOutGoogle,
  state,
  syncDefaultThemeFromConfig,
  syncUserSession,
  toast,
  updatePrefState
} from './state.js';
import {
  claimDailyBonus,
  goToBanner,
  interactWithMascot,
  nextBanner,
  nextMahfuzhat,
  nextWelcomePhrase,
  openBannerLightbox,
  openDailyMissionModal,
  openGuideModal,
  prevBanner,
  renderDashboardAll,
  renderGamePosterSummary,
  renderMahf,
  renderWelcomePhrase,
  speakWordOfTheDay
} from './dashboard.js';
import {
  mountGameArena,
  setGameShellActive
} from './gameArena.js';
import {
  applyPosterTemplate,
  cancelEditBanner,
  clearPosterCustomBg,
  clearPosterPhoto,
  downloadPosterPng,
  editInstalledBanner,
  handlePosterBgUpload,
  handlePosterPhotoUpload,
  initPosterStudio,
  insertPosterArab,
  moveInstalledBanner,
  publishPosterToDashboard,
  pullRandomMufrodatToPoster,
  removeBanner,
  setPosterArabFont,
  setPosterArabSize,
  setPosterFormat,
  setPosterSticker,
  setPosterTheme,
  updatePosterDraftFromInputs
} from './posterStudio.js';
import {
  answerClassroomQuiz,
  checkStudentScore,
  downloadCertificatePng,
  launchClassroomGame,
  nextClassroomQuizQuestion,
  openCertificateFromCelebration,
  openCertificateModal,
  openClassPasswordModal,
  openClassroomView,
  openFullMufrodatForClass,
  playAllHiwar,
  renderClassroom,
  selectBab,
  setClassroomSwitchView,
  setClassroomTab,
  speakClassroomText,
  speakHiwarLine,
  startClassroomQuiz,
  toggleClassroomMeetingDone,
  toggleClassroomMufrodatMaster,
  updateCertificatePreview,
  verifyClassPassword
} from './classroom.js';
import {
  answerFlashQuiz,
  answerSpinnerChallenge,
  answerVideoQuiz,
  closeBioskopTheater,
  copyGroupsToClipboard,
  divideGroups,
  drawWheel,
  exitSpinnerFullscreen,
  flipFlashcard,
  loadSpinnerChallenge,
  loadSpinnerSource,
  nextFlashQuizQuestion,
  nextFlashcard,
  openBioskopAdmin,
  openBioskopTheater,
  openFlashQuizModal,
  prevFlashcard,
  renderBioskop,
  renderMufrodat,
  resetSpinnerList,
  setBioskopCategory,
  setBioskopClass,
  setMufrodatMode,
  setSpinnerMode,
  speakBioskopWord,
  speakExampleIdx,
  speakFlashQuizWord,
  speakIdx,
  speakSpinnerChallenge,
  spinWheel,
  startVideoQuiz,
  stopMufrodatAutoPlay,
  toggleMasterMufrodat,
  toggleMufrodatAutoPlay,
  toggleSpinnerFullscreen,
  toggleUnmasteredOnly
} from './tools.js';
import {
  addBab,
  addMtg,
  addMufrodat,
  addNilai,
  addQuizSoal,
  addVideo,
  adminLogout,
  applyCleanStarterTemplate,
  bulkMufrodat,
  bulkQuizSoal,
  bulkStudents,
  cancelEditMufrodat,
  cancelEditQuizSoal,
  clearAccessGrantForm,
  clearSchoolLogo,
  clearStudentForm,
  closeAdmin,
  delAccessGrant,
  delAdminBanner,
  delBab,
  delMtg,
  delMufrodat,
  delNilai,
  delQuizSoal,
  delStudent,
  delVideo,
  downloadGradesCsv,
  downloadWhiteLabelPackage,
  editAccessGrant,
  editBannerFromAdmin,
  editMufrodat,
  editQuizSoal,
  editStudent,
  exportAdminBackup,
  handleSchoolLogoUpload,
  importAdminBackup,
  moveAdminBanner,
  onStudentClassChange,
  openAdminTab,
  openStudioFromAdmin,
  previewClassroomFromAdmin,
  quickGrantGmail,
  renderEvaluasi,
  renderNilai,
  renderStudentTable,
  resetConfig,
  resetLocalAdminPass,
  restoreDemoTemplate,
  saveAccessGrantForm,
  saveAnn,
  saveBranding,
  saveBulkGrades,
  saveJurnal,
  saveLocalAdminPass,
  savePw,
  saveRombelOptions,
  saveSpinnerPreset,
  saveStudentForm,
  selNilai,
  setAdminCallbacks,
  setAdminJCls,
  setAdminMBab,
  setAdminMCls,
  setAdminMQuery,
  setAdminNCls,
  setAdminNMode,
  setAdminQBab,
  setAdminQCls,
  setAdminQQuery,
  setAdminSFilter,
  toggleAccessGrantStatus,
  toggleAdminDrawer,
  tryOpenAdmin,
  verifyAdminLogin,
  jSet,
  jSetHiwar,
  jSetKaidah
} from './admin.js';

export function applyPrefs() {
  const r = document.documentElement;
  r.classList.toggle('dark', !!prefs.dark);
  r.dataset.theme = prefs.theme;
  r.style.setProperty('--arab-scale', prefs.scale);
  if ($('set-dark')) $('set-dark').checked = !!prefs.dark;
  if ($('set-sound')) $('set-sound').checked = !!prefs.sound;
  if ($('set-harakat')) $('set-harakat').checked = !!prefs.harakat;
  if ($('set-scale')) $('set-scale').value = prefs.scale;
  if ($('set-scale-val')) $('set-scale-val').textContent = Math.round(prefs.scale * 100) + '%';
  document.querySelectorAll('.th').forEach(b => b.classList.toggle('on', b.dataset.t === prefs.theme));
  const curRate = Number(prefs.speechRate) || 0.8;
  document.querySelectorAll('.speed-btn').forEach(b => {
    b.classList.toggle('on', Math.abs(Number(b.dataset.rate) - curRate) < 0.05);
  });
  renderWelcomePhrase(false);
  renderMahf(false);
  renderGamePosterSummary();
  if (!$('view-mufrodat').classList.contains('hidden')) renderMufrodat(state.mfCls);
  if (!$('view-classroom').classList.contains('hidden')) renderClassroom();
}

export function setPref(k, v) {
  updatePrefState(k, v);
  applyPrefs();
}

export function setSpeechRate(rate) {
  const safeRate = Number(rate);
  updatePrefState('speechRate', safeRate >= 0.5 && safeRate <= 1.5 ? safeRate : 0.8);
  applyPrefs();
}

export function resetPrefs() {
  resetPrefsState();
  applyPrefs();
  toast('Pengaturan dikembalikan');
}

function updateClock() {
  const el = $('live-clock');
  if (el) {
    el.textContent =
      new Date().toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour12: false }) + ' WIB';
  }
}

function setHijri() {
  let s = '';
  try {
    s = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
    if (!/H$/.test(s.trim())) s += ' H';
  } catch { /* ignore */ }
  if (s && $('hijri-date')) $('hijri-date').textContent = s;
  else if ($('hijri-pill')) $('hijri-pill').classList.add('hidden');
}

export function switchView(id, opts = {}) {
  if (id !== 'mufrodat') stopMufrodatAutoPlay();
  if (id !== 'spinner') exitSpinnerFullscreen();

  state.activeView = id;
  document.querySelectorAll('main > .view').forEach(v => v.classList.add('hidden'));
  const target = $('view-' + id);
  if (target) target.classList.remove('hidden');

  setGameShellActive(id === 'game');

  document.querySelectorAll('.topnav-link').forEach(a => {
    a.classList.toggle('on', a.dataset.view === id);
  });

  const drawer = $('mobile-nav-drawer');
  if (drawer) drawer.classList.remove('open');

  if (id !== 'game') window.scrollTo({ top: 0, behavior: 'smooth' });
  if (id === 'dashboard') renderDashboardAll();
  if (id === 'mufrodat') renderMufrodat(state.mfCls);
  if (id === 'bioskop') renderBioskop();
  if (id === 'spinner') loadSpinnerSource();
  if (id === 'poster') initPosterStudio();
  if (id === 'game') mountGameArena(opts);
}

export function scrollToClasses() {
  if (state.activeView !== 'dashboard') switchView('dashboard');
  setTimeout(() => {
    const sec = $('section-classes');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 40);
}

export function toggleMobileMenu() {
  const drawer = $('mobile-nav-drawer');
  if (drawer) drawer.classList.toggle('open');
}

function refreshPublic() {
  syncDefaultThemeFromConfig(config.defaultTheme, true);
  applyPrefs();
  renderDashboardAll();
  if (!$('view-classroom').classList.contains('hidden')) renderClassroom();
  if (!$('view-mufrodat').classList.contains('hidden')) renderMufrodat(state.mfCls);
  if (!$('view-bioskop').classList.contains('hidden')) renderBioskop();
  if (!$('view-poster').classList.contains('hidden')) initPosterStudio();
}

setRefreshCallback(refreshPublic);
setClassroomSwitchView(switchView);
setAdminCallbacks({
  refreshPublic,
  switchView,
  openClassroom: openClassroomView,
  editBannerInStudio: idx => {
    switchView('poster');
    editInstalledBanner(idx);
  }
});

function renderAuthGate() {
  const gate = $('auth-gate');
  const loadEl = $('auth-gate-loading');
  const actEl = $('auth-gate-actions');
  const msgEl = $('auth-gate-msg');
  const helpEl = $('auth-gate-help');
  const helpTxt = $('auth-gate-help-txt');
  const tabBtn = $('btn-open-full-tab');
  if (!gate) return;

  const isAllowedIn = Boolean(
    sessionState.authReady &&
      ((sessionState.user && sessionState.user.emailVerified) || sessionState.directGuest)
  );
  gate.classList.toggle('hidden', isAllowedIn);
  document.body.classList.toggle('auth-locked', !isAllowedIn);

  if (loadEl) loadEl.classList.toggle('hidden', sessionState.authReady);
  if (actEl) actEl.classList.toggle('hidden', !sessionState.authReady);

  if (msgEl) {
    const errText = sessionState.authError || '';
    msgEl.textContent = errText;
    msgEl.classList.toggle('hidden', !errText);
  }

  let inIframe = false;
  try { inIframe = window.self !== window.top; } catch { inIframe = true; }
  if (helpEl && tabBtn && helpTxt) {
    if (inIframe && !isAllowedIn && sessionState.authReady) {
      helpTxt.textContent = 'Jika jendela login Google gagal di dalam bingkai pratinjau, buka aplikasi ini di tab browser penuh atau pilih Opsi 2 untuk langsung menjelajah.';
      tabBtn.href = window.location.href;
      tabBtn.classList.remove('hidden');
      helpEl.classList.remove('hidden');
    } else if (!sessionState.authError) {
      helpEl.classList.add('hidden');
      tabBtn.classList.add('hidden');
    }
  }
}

function renderAvatarChipHtml(user, size = 30) {
  const safePhoto = safeUrl(user?.photoURL || '');
  const ini = String(user?.displayName || user?.email || 'G').trim().slice(0, 1).toUpperCase();
  return safePhoto
    ? `<img src="${esc(safePhoto)}" alt="${esc(user?.displayName || 'Profil')}" referrerpolicy="no-referrer" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block">`
    : `<span>${esc(ini)}</span>`;
}

function syncAccountUi() {
  const chip = $('btn-account-chip');
  const user = sessionState.user;
  const isDirectGuest = Boolean(!user && sessionState.directGuest);
  const perms = sessionState.perms;

  if (chip) {
    chip.classList.toggle('hidden', !user && !isDirectGuest);
    chip.dataset.role = perms.role;
    if (user) {
      if ($('acc-chip-ava')) $('acc-chip-ava').innerHTML = renderAvatarChipHtml(user, 28);
      if ($('acc-chip-name')) $('acc-chip-name').textContent = user.displayName || user.email;
      if ($('acc-chip-role')) $('acc-chip-role').textContent = perms.roleBadgeShort;
    } else if (isDirectGuest) {
      if ($('acc-chip-ava')) $('acc-chip-ava').innerHTML = '<span>🌿</span>';
      if ($('acc-chip-name')) $('acc-chip-name').textContent = 'Penjelajah Gratis';
      if ($('acc-chip-role')) $('acc-chip-role').textContent = 'Tanpa Gmail';
    }
  }

  const footerRoleTxt = $('footer-role-txt');
  if (footerRoleTxt) {
    footerRoleTxt.textContent = user ? `${perms.roleBadgeShort}` : isDirectGuest ? 'Penjelajah Gratis' : 'Akun Google';
  }

  const footerAdminBtn = $('footer-admin-btn');
  if (footerAdminBtn) {
    footerAdminBtn.innerHTML = perms.canOpenAdmin
      ? '<i class="fas fa-sliders" aria-hidden="true"></i> Dapur Admin'
      : '<i class="fas fa-lock" aria-hidden="true"></i> Mode Gratis';
  }

  const bioskopAdminBtn = $('btn-bioskop-admin');
  if (bioskopAdminBtn) {
    bioskopAdminBtn.classList.toggle('hidden', !perms.canOpenAdmin);
  }
}

let googleLoginInFlight = false;
export async function handleGoogleLogin() {
  if (googleLoginInFlight) return;
  googleLoginInFlight = true;
  const btn = $('btn-google-signin');
  const lbl = $('btn-google-signin-lbl');
  const msgEl = $('auth-gate-msg');
  const helpEl = $('auth-gate-help');
  const helpTxt = $('auth-gate-help-txt');
  const tabBtn = $('btn-open-full-tab');
  if (btn) btn.disabled = true;
  if (lbl) lbl.textContent = 'Membuka jendela Google…';
  if (msgEl) {
    msgEl.textContent = '';
    msgEl.classList.add('hidden');
  }
  try {
    await signInWithGoogle();
  } catch (e) {
    console.error('Google Sign-In Error:', e?.code || '', e);
    let inIframe = false;
    try { inIframe = window.self !== window.top; } catch { inIframe = true; }
    const diag = formatGoogleAuthError(e, window.location.hostname, inIframe);
    sessionState.authError = diag.message;
    if (msgEl) {
      msgEl.textContent = diag.message;
      msgEl.classList.remove('hidden');
    }
    if (helpEl && tabBtn && helpTxt && diag.showOpenNewTab) {
      helpTxt.textContent = 'Pratinjau iframe sering memblokir pop-up Google. Klik tombol di bawah untuk membuka di tab Chrome/Safari penuh:';
      tabBtn.href = window.location.href;
      tabBtn.classList.remove('hidden');
      helpEl.classList.remove('hidden');
    }
    toast(diag.message, 'err');
  } finally {
    googleLoginInFlight = false;
    if (btn) btn.disabled = false;
    if (lbl) lbl.textContent = 'Masuk dengan Google (Gmail)';
  }
}

export function enterDirectGuest() {
  enterDirectGuestMode();
  closeAdmin();
  setConfig(mergeConfig(null));
  syncDefaultThemeFromConfig(config.defaultTheme, true);
  renderAuthGate();
  syncAccountUi();
  refreshPublic();
  toast('Masuk sebagai Penjelajah Gratis (materi contoh).', 'ok');
}

export async function handleGoogleLogout() {
  closeModal('modal-account');
  closeModal('modal-access-locked');
  closeAdmin();
  try {
    await signOutGoogle();
    renderAuthGate();
    syncAccountUi();
    toast('Anda keluar dari sesi akun.');
  } catch (e) {
    console.error(e);
    toast('Gagal keluar akun', 'err');
  }
}

export async function handleAccountSwitchOrLogout() {
  closeModal('modal-account');
  closeModal('modal-access-locked');
  if (sessionState.directGuest && !sessionState.user) {
    exitDirectGuestMode();
    closeAdmin();
    renderAuthGate();
    syncAccountUi();
    return;
  }
  await handleGoogleLogout();
}

export function openAccountModal() {
  const user = sessionState.user;
  const isDirectGuest = Boolean(!user && sessionState.directGuest);
  if (!user && !isDirectGuest) {
    renderAuthGate();
    return;
  }
  const perms = sessionState.perms;
  const roleDescMap = {
    owner: 'Bagian 1 · Akses penuh ke seluruh fitur, ekspor paket white-label, dan manajemen daftar Gmail berizin.',
    licensed: 'Bagian 2 · Dapat mengelola ruang kelas, mufrodat, soal, siswa, nilai, dan branding sekolah sendiri.',
    free: isDirectGuest
      ? 'Masuk langsung tanpa Gmail (mode contoh). Anda bebas mencoba seluruh Ruang Kelas, Mufrodat, Bioskop, Roda Acak, dan Desa Hikmah tanpa mengubah data.'
      : 'Bagian 3 · Mode penjelajah gratis (read-only). Dapat membuka & mencoba seluruh materi contoh tanpa menambah atau mengubah data.'
  };
  if ($('acc-modal-avatar')) {
    $('acc-modal-avatar').innerHTML = user ? renderAvatarChipHtml(user, 64) : '<span>🌿</span>';
  }
  if ($('acc-modal-name')) {
    $('acc-modal-name').textContent = user ? user.displayName || 'Pengguna Google' : 'Penjelajah Gratis';
  }
  if ($('acc-modal-email')) {
    $('acc-modal-email').textContent = user ? user.email : 'Masuk langsung tanpa Gmail (Mode Contoh)';
  }
  const box = $('acc-modal-role-box');
  if (box) box.dataset.role = perms.role;
  if ($('acc-modal-role-title')) $('acc-modal-role-title').textContent = perms.roleLabel;
  if ($('acc-modal-role-desc')) $('acc-modal-role-desc').textContent = roleDescMap[perms.role] || '';
  const admBtn = $('acc-modal-admin-btn');
  if (admBtn) admBtn.classList.toggle('hidden', !perms.canOpenAdmin);
  const logoutLbl = $('acc-modal-logout-lbl');
  if (logoutLbl) {
    logoutLbl.textContent = isDirectGuest ? 'Masuk dengan Google (Gmail)' : 'Ganti Akun / Keluar Google';
  }
  openModal('modal-account');
}

document.addEventListener('click', e => {
  if (e.target.classList && e.target.classList.contains('modal')) {
    if (e.target.id === 'modal-confirm') resolveConfirm(false);
    else e.target.classList.remove('open');
  }
});

window.app = {
  switchView,
  scrollToClasses,
  toggleMobileMenu,
  openModal,
  closeModal,
  resolveConfirm,
  setPref,
  setSpeechRate,
  resetPrefs,
  nextWelcomePhrase,
  interactWithMascot,
  openDailyMissionModal,
  openGuideModal,
  claimDailyBonus,
  speakWordOfTheDay,
  nextMahfuzhat,
  nextBanner,
  prevBanner,
  goToBanner,
  openBannerLightbox,
  openGameArena: (autostart = false) => switchView('game', { autostart }),
  openClassPasswordModal,
  verifyClassPassword,
  openClassroomView,
  setClassroomTab,
  selectBab,
  toggleClassroomMeetingDone,
  launchClassroomGame,
  speakClassroomText,
  speakHiwarLine,
  playAllHiwar,
  toggleClassroomMufrodatMaster,
  openFullMufrodatForClass,
  startClassroomQuiz,
  answerClassroomQuiz,
  nextClassroomQuizQuestion,
  checkStudentScore,
  openCertificateModal,
  openCertificateFromCelebration,
  updateCertificatePreview,
  downloadCertificatePng,
  renderMufrodat,
  setMufrodatMode,
  toggleUnmasteredOnly,
  toggleMasterMufrodat,
  flipFlashcard,
  prevFlashcard,
  nextFlashcard,
  toggleMufrodatAutoPlay,
  stopMufrodatAutoPlay,
  speakIdx,
  speakExampleIdx,
  openFlashQuizModal,
  answerFlashQuiz,
  nextFlashQuizQuestion,
  speakFlashQuizWord,
  setBioskopCategory,
  setBioskopClass,
  openBioskopTheater,
  closeBioskopTheater,
  startVideoQuiz,
  answerVideoQuiz,
  speakBioskopWord,
  openBioskopAdmin,
  setSpinnerMode,
  loadSpinnerSource,
  resetSpinnerList,
  drawWheel,
  spinWheel,
  divideGroups,
  copyGroupsToClipboard,
  toggleSpinnerFullscreen,
  loadSpinnerChallenge,
  answerSpinnerChallenge,
  speakSpinnerChallenge,
  setPosterFormat,
  setPosterTheme,
  setPosterArabFont,
  setPosterArabSize,
  setPosterSticker,
  applyPosterTemplate,
  pullRandomMufrodatToPoster,
  updatePosterDraftFromInputs,
  insertPosterArab,
  handlePosterBgUpload,
  clearPosterCustomBg,
  handlePosterPhotoUpload,
  clearPosterPhoto,
  downloadPosterPng,
  publishPosterToDashboard,
  editInstalledBanner,
  cancelEditBanner,
  moveInstalledBanner,
  removeBanner,
  tryOpenAdmin,
  verifyAdminLogin,
  adminLogout,
  closeAdmin,
  toggleAdminDrawer,
  openAdminTab,
  saveBranding,
  handleSchoolLogoUpload,
  clearSchoolLogo,
  openStudioFromAdmin,
  editBannerFromAdmin,
  moveAdminBanner,
  delAdminBanner,
  saveAnn,
  savePw,
  saveRombelOptions,
  setAdminJCls,
  previewClassroomFromAdmin,
  jSet,
  jSetKaidah,
  jSetHiwar,
  addBab,
  delBab,
  addMtg,
  delMtg,
  saveJurnal,
  onStudentClassChange,
  setAdminSFilter,
  renderStudentTable,
  clearStudentForm,
  editStudent,
  saveStudentForm,
  bulkStudents,
  delStudent,
  setAdminNCls,
  setAdminNMode,
  renderNilai,
  selNilai,
  addNilai,
  delNilai,
  saveBulkGrades,
  setAdminMCls,
  setAdminMBab,
  setAdminMQuery,
  editMufrodat,
  cancelEditMufrodat,
  addMufrodat,
  bulkMufrodat,
  delMufrodat,
  setAdminQCls,
  setAdminQBab,
  setAdminQQuery,
  editQuizSoal,
  cancelEditQuizSoal,
  addQuizSoal,
  bulkQuizSoal,
  delQuizSoal,
  saveSpinnerPreset,
  addVideo,
  delVideo,
  renderEvaluasi,
  downloadGradesCsv,
  downloadWhiteLabelPackage,
  exportAdminBackup,
  importAdminBackup,
  applyCleanStarterTemplate,
  restoreDemoTemplate,
  saveLocalAdminPass,
  resetLocalAdminPass,
  resetConfig,
  clearAccessGrantForm,
  editAccessGrant,
  saveAccessGrantForm,
  toggleAccessGrantStatus,
  quickGrantGmail,
  delAccessGrant,
  enterDirectGuest,
  handleAccountSwitchOrLogout,
  handleGoogleLogin,
  handleGoogleLogout,
  openAccountModal
};

(async function init() {
  applyPrefs();
  renderDashboardAll();
  setHijri();
  updateClock();
  renderAuthGate();
  setInterval(updateClock, 1000);

  // Kinetic welcome cycle every 6.5s & Mahfuzhat every 14s when on dashboard
  setInterval(() => {
    if (!document.hidden && !$('view-dashboard').classList.contains('hidden')) {
      nextWelcomePhrase(false);
    }
  }, 6500);

  setInterval(() => {
    if (!document.hidden && !$('view-dashboard').classList.contains('hidden')) {
      nextMahfuzhat();
    }
  }, 14000);

  drawWheel();
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  try {
    await initFirebase();
    fb.onAuthStateChanged(fb.auth, async firebaseUser => {
      try {
        await syncUserSession(firebaseUser);
      } catch (e) {
        console.error(e);
        sessionState.authReady = true;
        const msg = String(e?.message || '');
        if (/does not exist|not-found/i.test(msg)) {
          sessionState.authError = 'Database Firestore belum dibuat di project Firebase (lms-bahasa-arab). Buat Firestore Database di Firebase Console lalu muat ulang.';
        } else if (/permission|insufficient/i.test(msg)) {
          sessionState.authError = 'Akses Firestore ditolak. Pastikan isi file firestore.rules sudah dipublikasikan di tab Firestore → Rules pada Firebase Console.';
        } else {
          sessionState.authError = 'Gagal memeriksa hak akses akun Google Anda.';
        }
      }

      renderAuthGate();
      syncAccountUi();

      if (sessionState.user && sessionState.user.emailVerified) {
        try {
          const remoteCfg = await DB.loadConfig();
          setConfig(mergeConfig(remoteCfg));
        } catch (e) {
          console.error(e);
          toast('Memakai template bawaan untuk tampilan awal.', '');
          setConfig(mergeConfig(null));
        }
        syncDefaultThemeFromConfig(config.defaultTheme, true);
        refreshPublic();

        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          switchView('game', { autostart: true });
        } else if (params.get('view') === 'game') {
          switchView('game', { autostart: false });
        }
      } else if (sessionState.directGuest) {
        closeAdmin();
        setConfig(mergeConfig(null));
        syncDefaultThemeFromConfig(config.defaultTheme, true);
        refreshPublic();
      } else {
        closeAdmin();
        setConfig(mergeConfig(null));
        refreshPublic();
      }
    });
  } catch (e) {
    console.error(e);
    sessionState.authReady = true;
    const detail = e?.message ? ` (${e.message})` : '';
    sessionState.authError = `Layanan login Google belum dapat dihubungi${detail}. Anda masih bisa masuk langsung lewat Opsi 2.`;
    renderAuthGate();
  }
})();
