import { mergeConfig } from './logic.js';
import {
  $,
  DB,
  USE_FB,
  closeModal,
  initFirebase,
  openModal,
  prefs,
  resetPrefsState,
  resolveConfirm,
  setConfig,
  setRefreshCallback,
  state,
  toast,
  updatePrefState
} from './state.js';
import {
  nextBanner,
  nextMahfuzhat,
  nextWelcomePhrase,
  openBannerLightbox,
  prevBanner,
  goToBanner,
  renderDashboardAll,
  renderGamePosterSummary,
  renderMahf,
  renderWelcomePhrase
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
  launchClassroomGame,
  nextClassroomQuizQuestion,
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
  verifyClassPassword
} from './classroom.js';
import {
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
  nextFlashcard,
  openBioskopAdmin,
  openBioskopTheater,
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
  bulkMufrodat,
  bulkQuizSoal,
  bulkStudents,
  cancelEditMufrodat,
  cancelEditQuizSoal,
  clearStudentForm,
  closeAdmin,
  delAdminBanner,
  delBab,
  delMtg,
  delMufrodat,
  delNilai,
  delQuizSoal,
  delStudent,
  delVideo,
  downloadGradesCsv,
  editBannerFromAdmin,
  editMufrodat,
  editQuizSoal,
  editStudent,
  exportAdminBackup,
  importAdminBackup,
  moveAdminBanner,
  openAdminTab,
  openStudioFromAdmin,
  previewClassroomFromAdmin,
  renderEvaluasi,
  renderNilai,
  renderStudentTable,
  resetConfig,
  resetLocalAdminPass,
  saveAnn,
  saveBranding,
  saveBulkGrades,
  saveJurnal,
  saveLocalAdminPass,
  savePw,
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
  resetPrefs,
  nextWelcomePhrase,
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
  openAdminTab,
  saveBranding,
  openStudioFromAdmin,
  editBannerFromAdmin,
  moveAdminBanner,
  delAdminBanner,
  saveAnn,
  savePw,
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
  exportAdminBackup,
  importAdminBackup,
  saveLocalAdminPass,
  resetLocalAdminPass,
  resetConfig
};

(async function init() {
  applyPrefs();
  renderDashboardAll();
  setHijri();
  updateClock();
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
  try {
    if (USE_FB) await initFirebase();
    setConfig(mergeConfig(await DB.loadConfig()));
  } catch (e) {
    console.error(e);
    toast('Belum bisa memuat data online, memakai data bawaan.', 'err');
    setConfig(mergeConfig(null));
  }
  renderDashboardAll();
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    switchView('game', { autostart: true });
  } else if (params.get('view') === 'game') {
    switchView('game', { autostart: false });
  }
})();
