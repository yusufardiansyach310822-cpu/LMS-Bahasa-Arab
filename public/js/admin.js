import {
  DEFAULT_CONFIG,
  OWNER_BOOTSTRAP_EMAIL,
  applyBulkGrades,
  buildClassGradesCsv,
  buildWhiteLabelStarterPackage,
  clone,
  computeAdminOverviewStats,
  computeClassEval,
  computeWhiteLabelReadiness,
  createCleanStarterConfig,
  esc,
  evaluateStudentPerformance,
  filterQuizItems,
  formatHiwarLines,
  formatStudentClassLabel,
  getRombelListForClass,
  matchesClassFilter,
  normalizeGmail,
  normalizeRombel,
  num,
  parseBulkStudentsText,
  parseClassFilterValue,
  parseHiwarLines,
  reorderArrayItem,
  safeParse,
  safeUrl,
  sanitizeNisn,
  validateBackupPayload,
  validateQuizInput,
  ytId
} from './logic.js';
import {
  $,
  DB,
  USE_FB,
  adminState,
  authState,
  closeModal,
  config,
  confirmDialog,
  fb,
  openModal,
  persist,
  prefs,
  sessionState,
  setConfig,
  signOutGoogle,
  syncDefaultThemeFromConfig,
  toast,
  today
} from './state.js';
import { babNumsFor } from './tools.js';

let refreshPublicFn = null;
let switchViewFn = null;
let openClassroomFn = null;
let editBannerInStudioFn = null;

export function setAdminCallbacks({ refreshPublic, switchView, openClassroom, editBannerInStudio }) {
  refreshPublicFn = refreshPublic;
  switchViewFn = switchView;
  openClassroomFn = openClassroom;
  editBannerInStudioFn = editBannerInStudio;
}

export function openAccessLockedModal(customMsg = '') {
  const isDirectGuest = Boolean(sessionState.directGuest && !sessionState.user);
  const emailEl = $('access-locked-email');
  if (emailEl) emailEl.textContent = sessionState.user?.email || '-';
  const msgEl = $('access-locked-msg');
  if (msgEl) {
    msgEl.textContent = customMsg
      ? customMsg
      : isDirectGuest
        ? 'Anda masuk langsung sebagai Penjelajah Gratis tanpa Gmail. Anda bebas mencoba Ruang Kelas, Mufrodat, Bioskop, Roda Acak, dan Arena Game contoh, namun tidak dapat menambah atau mengubah data.'
        : 'Akun Gmail Anda saat ini berada dalam Mode Penjelajah Gratis. Anda bebas mencoba Ruang Kelas, Mufrodat, Bioskop, Roda Acak, dan Arena Game dengan materi contoh, namun tidak dapat menambah, mengubah, atau menghapus data.';
  }
  const hintBox = $('access-locked-hint-box');
  if (hintBox) {
    if (isDirectGuest) {
      hintBox.innerHTML = '<b>Ingin mengelola sekolah &amp; data santri?</b><br>Klik <b>Masuk dengan Gmail</b> di bawah untuk masuk menggunakan akun Google Pemilik Penuh atau Akun Berizin.';
    } else {
      const em = esc(sessionState.user?.email || '-');
      hintBox.innerHTML = `<b>Ingin mengelola sekolah sendiri?</b><br>Minta Pemilik Utama mendaftarkan alamat Gmail Anda (<span id="access-locked-email" style="font-weight:700">${em}</span>) sebagai <b>Akun Berizin</b>, atau masuk ulang memakai Gmail yang sudah terdaftar.`;
    }
  }
  const switchBtn = $('access-locked-switch-btn');
  if (switchBtn) {
    switchBtn.textContent = isDirectGuest ? 'Masuk dengan Gmail' : 'Ganti Gmail';
  }
  openModal('modal-access-locked');
}

export function tryOpenAdmin() {
  if (sessionState.perms?.canOpenAdmin) {
    authState.isAdmin = true;
    openAdmin();
    return;
  }
  openAccessLockedModal();
}

export async function verifyAdminLogin() {
  tryOpenAdmin();
}

export function toggleAdminDrawer(force) {
  const root = $('view-admin');
  if (!root) return;
  const next = typeof force === 'boolean' ? force : !root.classList.contains('drawer-open');
  root.classList.toggle('drawer-open', next);
}

export async function adminLogout() {
  closeAdmin();
  try {
    await signOutGoogle();
  } catch { /* ignore */ }
  toast('Anda keluar dari akun Google');
}

export function closeAdmin() {
  const root = $('view-admin');
  if (root) {
    root.classList.remove('open');
    root.classList.remove('drawer-open');
  }
  document.body.style.overflow = '';
  if (refreshPublicFn) refreshPublicFn();
}

const ADMIN_MENU_GROUPS = [
  {
    label: 'Dasbor & Laporan',
    items: [
      ['ringkasan', '📊', 'Ringkasan'],
      ['evaluasi', '📈', 'Rekap KKM & CSV']
    ]
  },
  {
    label: 'Kurikulum & Santri',
    items: [
      ['jurnal', '📋', 'Jurnal & Bab'],
      ['mufrodat', '📚', 'Bank Mufrodat'],
      ['soal', '📝', 'Bank Soal Materi'],
      ['siswa', '👥', 'Data Siswa'],
      ['nilai', '💯', 'Input Nilai']
    ]
  },
  {
    label: 'Kelas, Media & Paket',
    items: [
      ['kelas', '🏫', 'Pengaturan Kelas'],
      ['branding', '🎨', 'Branding & Profil'],
      ['banner', '🖼️', 'Poster & Banner'],
      ['bioskop', '🎬', 'Galeri Bioskop'],
      ['akses', '🔑', 'Kelola Akses Gmail', 'owner'],
      ['cadangan', '💾', 'Cadangan & Paket', 'owner']
    ]
  }
];

function isAdminTabAllowed(tabKey) {
  if (tabKey === 'akses') return Boolean(sessionState.perms?.canManageAccessGrants);
  if (tabKey === 'cadangan') return Boolean(sessionState.perms?.canManageBackupsAndPackages);
  return Boolean(sessionState.perms?.canOpenAdmin);
}

function getAdminMenuCount(key) {
  if (key === 'mufrodat') return Array.isArray(config.mufrodat) ? config.mufrodat.length : 0;
  if (key === 'soal') return Array.isArray(config.quizBank) ? config.quizBank.length : 0;
  if (key === 'banner') return Array.isArray(config.banners) ? config.banners.length : 0;
  if (key === 'bioskop') return Array.isArray(config.videos) ? config.videos.length : 0;
  if (key === 'siswa') return Object.keys(authState.adminStudents || {}).length;
  if (key === 'akses') return Array.isArray(authState.adminGrants) ? authState.adminGrants.length : 0;
  return null;
}

export function renderAdminNav() {
  const nav = $('adm-nav');
  if (!nav) return;
  nav.innerHTML = ADMIN_MENU_GROUPS.map(group => {
    const visibleItems = group.items.filter(([, , , req]) => !req || sessionState.perms?.isOwner);
    if (!visibleItems.length) return '';
    return (
      `<div class="adm-nav-group">${esc(group.label)}</div>` +
      visibleItems
        .map(([key, ico, label]) => {
          const cnt = getAdminMenuCount(key);
          const countHtml = cnt !== null ? `<span class="adm-nav-cnt tabular-num">${cnt}</span>` : '';
          return `<button type="button" class="nav-btn ${adminState.tab === key ? 'on' : ''}" data-k="${key}" onclick="window.app.openAdminTab('${key}')"><span class="adm-nav-ico" aria-hidden="true">${ico}</span><span class="adm-nav-lbl">${label}</span>${countHtml}</button>`;
        })
        .join('')
    );
  }).join('');

  const modeEl = $('adm-storage-mode');
  if (modeEl) {
    modeEl.textContent = `${sessionState.perms?.roleBadgeShort || 'Admin'} · Firebase`;
  }
  const resetBtn = $('adm-btn-reset');
  if (resetBtn) {
    resetBtn.style.display = sessionState.perms?.canResetConfig ? '' : 'none';
  }
}

function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function openAdmin() {
  if (!sessionState.perms?.canOpenAdmin) {
    openAccessLockedModal();
    return;
  }
  document.body.style.overflow = 'hidden';
  $('view-admin').classList.add('open');
  renderAdminNav();
  if (!PAGES[adminState.tab] || !isAdminTabAllowed(adminState.tab)) adminState.tab = 'ringkasan';
  openAdminTab(adminState.tab);
}

export async function openAdminTab(k) {
  const aliasMap = { pengumuman: 'kelas', sandi: 'kelas', spinner: 'kelas' };
  const resolved = aliasMap[k] || k;
  let nextTab = PAGES[resolved] ? resolved : 'ringkasan';
  if (!isAdminTabAllowed(nextTab)) {
    toast('Menu tersebut khusus Pemilik Penuh.', 'err');
    nextTab = 'ringkasan';
  }
  adminState.tab = nextTab;
  toggleAdminDrawer(false);
  renderAdminNav();
  const c = $('adm-content');
  c.innerHTML = '<p style="color:#94a3b8">Memuat…</p>';
  try {
    c.innerHTML = await PAGES[nextTab]();
    if (PAGE_INIT[nextTab]) PAGE_INIT[nextTab]();
    renderAdminNav();
    const scroller = c.closest('.adm-main');
    if (scroller) scroller.scrollTop = 0;
  } catch (e) {
    console.error(e);
    c.innerHTML =
      '<div class="adm-warn">Gagal memuat halaman: ' +
      esc(e.code || e.message) +
      '</div>';
  }
}

const clsOptions = (sel, all) =>
  (all ? `<option value="all"${sel === 'all' ? ' selected' : ''}>Semua Kelas</option>` : '') +
  ['7', '8', '9']
    .map(c => `<option value="${c}"${String(sel) === c ? ' selected' : ''}>Ruang Kelas ${c}</option>`)
    .join('');

function rombelSelectOptions(cls, selRom = '', includeEmpty = true) {
  const c = ['7', '8', '9'].includes(String(cls)) ? String(cls) : '7';
  const normSel = normalizeRombel(selRom, c);
  const list = getRombelListForClass(config, c).slice();
  if (normSel && !list.includes(normSel)) list.push(normSel);
  return (
    (includeEmpty ? `<option value=""${!normSel ? ' selected' : ''}>Tanpa Rombel (Kelas ${c} Umum)</option>` : '') +
    list.map(r => `<option value="${esc(r)}"${normSel === r ? ' selected' : ''}>Kelas ${c}${esc(r)}</option>`).join('')
  );
}

function studentFilterOptions(sel = 'all', includeAll = true) {
  const { cls: selCls, rombel: selRom } = parseClassFilterValue(sel);
  const selKey = selCls === 'all' ? 'all' : selRom ? `${selCls}|${selRom}` : selCls;
  return (
    (includeAll ? `<option value="all"${selKey === 'all' ? ' selected' : ''}>Semua Kelas</option>` : '') +
    ['7', '8', '9']
      .map(c => {
        const roms = getRombelListForClass(config, c);
        return (
          `<option value="${c}"${selKey === c ? ' selected' : ''}>Kelas ${c} (Semua)</option>` +
          roms
            .map(r => `<option value="${c}|${esc(r)}"${selKey === `${c}|${r}` ? ' selected' : ''}>&nbsp;&nbsp;↳ Kelas ${c}${esc(r)}</option>`)
            .join('')
        );
      })
      .join('')
  );
}

function formatClassFilterTitle(filterVal) {
  const { cls, rombel } = parseClassFilterValue(filterVal);
  if (cls === 'all') return 'Semua Kelas';
  return formatStudentClassLabel(cls, rombel);
}

const head = (ico, t, s) => `<h2>${ico} ${t}</h2><div class="adm-sub">${s}</div>`;
const PAGES = {};
const PAGE_INIT = {};

/* ---- 1. Ringkasan Admin ---- */
PAGES.ringkasan = async () => {
  await loadAdminStudents();
  const stats = computeAdminOverviewStats(config, authState.adminStudents);
  const wl = computeWhiteLabelReadiness(config);
  const defaultClassPasswords = ['7', '8', '9'].some(c => String(config.classPass?.[c] || '') === 'qolamun');
  const isOwner = Boolean(sessionState.perms?.isOwner);

  const classCards = ['7', '8', '9']
    .map(c => {
      const babs = Array.isArray(config.bab?.[c]) ? config.bab[c] : [];
      const mtgs = babs.reduce((acc, b) => acc + (Array.isArray(b.pertemuan) ? b.pertemuan.length : 0), 0);
      const evalSummary = computeClassEval(authState.adminStudents, c, '', 75);
      const roms = getRombelListForClass(config, c);
      const romBreakdown = roms
        .map(r => `${c}${r}: ${stats.studentsByRombel[`${c}${r}`] || 0}`)
        .join(' · ');
      return `<div class="adm-cls-card">
        <div class="adm-cls-top">
          <div>
            <b>Ruang Kelas ${c}</b>
            <small>Sandi: <code>${esc(config.classPass?.[c] || '-')}</code>${romBreakdown ? ` · Rombel ${esc(romBreakdown)}` : ''}</small>
          </div>
          <span class="adm-badge">${stats.studentsByClass[c]} Santri</span>
        </div>
        <div class="adm-cls-meta">
          <span>${babs.length} Bab · ${mtgs} Pertemuan</span>
          <span>Rata-rata: <b>${evalSummary.scoredCount ? evalSummary.classAvg.toFixed(1) : '-'}</b></span>
        </div>
        <div class="adm-cls-actions">
          <button type="button" class="adm-btn ghost sm" onclick="window.app.setAdminJCls('${c}');window.app.openAdminTab('jurnal')">Edit Jurnal</button>
          <button type="button" class="adm-btn ghost sm" onclick="window.app.setAdminNCls('${c}');window.app.setAdminNMode('bulk');window.app.openAdminTab('nilai')">Input Sekelas</button>
          <button type="button" class="adm-btn sm" onclick="window.app.previewClassroomFromAdmin('${c}')">Pratinjau Kelas</button>
        </div>
      </div>`;
    })
    .join('');

  const healthItems = [
    {
      ok: wl.readyCount >= 4,
      title: 'Branding & Kontak Sekolah',
      desc: `${wl.readyCount}/${wl.totalCount} kelengkapan identitas terisi`,
      tab: 'branding',
      btn: 'Atur Branding'
    },
    {
      ok: !defaultClassPasswords,
      title: 'Kata Sandi Ruang Kelas',
      desc: defaultClassPasswords ? 'Masih memakai sandi bawaan (qolamun)' : 'Sandi kelas sudah disesuaikan',
      tab: 'kelas',
      btn: 'Ubah Sandi'
    },
    isOwner
      ? {
          ok: true,
          title: 'Keamanan & Akses Gmail',
          desc: `Login sebagai Pemilik Penuh (${sessionState.user?.email || '-'})`,
          tab: 'akses',
          btn: 'Kelola Gmail'
        }
      : {
          ok: true,
          title: 'Status Akun Berizin',
          desc: `Masuk sebagai ${sessionState.user?.email || '-'} (Klien LMS)`,
          tab: 'branding',
          btn: 'Profil Sekolah'
        }
  ];

  return (
    head('📊', 'Ringkasan Dapur Admin', 'Pantau data santri, kesiapan sekolah, materi bab, dan akses cepat tugas harian pengajar.') +
    `<div class="kpi">
      <div><b>${stats.totalStudents}</b><span>Total Santri Terdaftar</span></div>
      <div><b>${stats.totalBabs} Bab · ${stats.totalMeetings}</b><span>Pertemuan Kurikulum</span></div>
      <div><b>${stats.totalMufrodat} · ${stats.totalQuiz}</b><span>Mufrodat &amp; Soal Materi</span></div>
      <div><b>${stats.totalScoresLogged}</b><span>Entri Nilai Masuk</span></div>
    </div>` +
    `<div class="adm-card">
      <h4>Aksi Cepat Pengajar</h4>
      <div class="adm-quick-grid">
        <button type="button" class="adm-btn green" onclick="window.app.openAdminTab('siswa')">+ Tambah Data Santri</button>
        <button type="button" class="adm-btn" onclick="window.app.setAdminNMode('bulk');window.app.openAdminTab('nilai')">💯 Input Nilai Sekelas</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.openAdminTab('evaluasi')">📈 Rekap KKM &amp; CSV</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.openAdminTab('kelas')">🏫 Pengumuman &amp; Sandi</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.openStudioFromAdmin()">🎨 Studio Poster</button>
        ${
          isOwner
            ? `<button type="button" class="adm-btn ghost" onclick="window.app.openAdminTab('akses')">🔑 Kelola Akses Gmail</button>
               <button type="button" class="adm-btn ghost" onclick="window.app.openAdminTab('cadangan')">💾 Cadangan &amp; Paket</button>`
            : ''
        }
      </div>
    </div>` +
    `<div class="adm-card">
      <h4>Kesehatan &amp; Kesiapan Sekolah</h4>
      <div class="adm-health-grid">
        ${healthItems
          .map(
            h => `<div class="adm-health-item ${h.ok ? 'is-ok' : 'is-warn'}">
              <div>
                <b>${h.ok ? '✅' : '⚠️'} ${esc(h.title)}</b>
                <small>${esc(h.desc)}</small>
              </div>
              <button type="button" class="adm-btn ghost sm" onclick="window.app.openAdminTab('${h.tab}')">${esc(h.btn)}</button>
            </div>`
          )
          .join('')}
      </div>
    </div>` +
    `<div class="adm-cls-grid">${classCards}</div>`
  );
};

/* ---- 2. Branding ---- */
PAGES.branding = () =>
  head('🎨', 'Branding & Identitas Lembaga', 'Atur judul, logo sekolah, tema warna bawaan, dan profil pengampu untuk tampilan white-label.') +
  `<div class="adm-card">
    <label class="adm-lbl">Judul Website / Nama Lembaga</label><input class="adm-in" id="b-title" value="${esc(config.title)}">
    <label class="adm-lbl">Tagline</label><input class="adm-in" id="b-tag" value="${esc(config.tagline)}">
    <div class="r3">
      <div><label class="adm-lbl">Nama Pengampu</label><input class="adm-in" id="b-name" value="${esc(config.pengampu)}"></div>
      <div><label class="adm-lbl">Jabatan / Keterangan Pengampu</label><input class="adm-in" id="b-role" value="${esc(config.role)}"></div>
      <div>
        <label class="adm-lbl">Tema Warna Bawaan Sekolah</label>
        <select class="adm-in" id="b-theme">
          <option value="sky"${(config.defaultTheme || 'sky') === 'sky' ? ' selected' : ''}>Biru Langit (Default)</option>
          <option value="emerald"${config.defaultTheme === 'emerald' ? ' selected' : ''}>Hijau Zamrud (Madrasah)</option>
          <option value="gold"${config.defaultTheme === 'gold' ? ' selected' : ''}>Emas Andalusia</option>
        </select>
      </div>
    </div>
    <label class="adm-lbl">Logo Sekolah (URL gambar atau unggah file lokal)</label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">
      <input class="adm-in" id="b-school-logo" style="flex:1;min-width:220px;margin-bottom:0" value="${esc(config.schoolLogo || '')}" placeholder="Kosongkan untuk memakai lambang bawaan">
      <label class="adm-btn ghost sm" style="cursor:pointer;margin:0">
        🖼️ Unggah Logo
        <input type="file" accept="image/*" style="display:none" onchange="window.app.handleSchoolLogoUpload(this)">
      </label>
      <button type="button" class="adm-btn ghost sm" onclick="window.app.clearSchoolLogo()">Pakai Lambang Bawaan</button>
    </div>
    <label class="adm-lbl">Link Foto Pengampu (opsional, alamat gambar https://…)</label><input class="adm-in" id="b-photo" value="${esc(config.photo)}" placeholder="Kosongkan untuk memakai inisial nama">
    <div class="r2">
      <div><label class="adm-lbl">Alamat Sekolah (opsional)</label><input class="adm-in" id="b-address" value="${esc(config.schoolAddress || '')}" placeholder="Contoh: Jl. Pesantren No. 12, Bandung"></div>
      <div><label class="adm-lbl">Kontak / WhatsApp / Situs Sekolah (opsional)</label><input class="adm-in" id="b-contact" value="${esc(config.schoolContact || '')}" placeholder="Contoh: WA 0812-3456-7890 · mtsmimha.sch.id"></div>
    </div>
    <label class="adm-lbl">Tentang Website (muncul di pop-up logo)</label><textarea class="adm-in" id="b-about" rows="3">${esc(config.about)}</textarea>
    <label class="adm-lbl">Catatan Lisensi / Keterangan Lembaga (opsional, tampil di pop-up Profil)</label><input class="adm-in" id="b-vendor" value="${esc(config.vendorNote || '')}" placeholder="Contoh: Lisensi Resmi Sekolah · Tahun Ajaran 2026/2027">
  </div>` +
  `<div class="adm-card"><h4>Deskripsi Kartu Ruang Kelas</h4>${['7', '8', '9']
    .map(c => `<label class="adm-lbl">Kelas ${c}</label><input class="adm-in" id="b-d${c}" value="${esc(config.classDesc[c])}">`)
    .join('')}</div>` +
  `<button type="button" class="adm-btn" onclick="window.app.saveBranding()">Simpan Branding</button>`;

export function handleSchoolLogoUpload(inputEl) {
  const file = inputEl?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 256;
      const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = cv.toDataURL('image/png');
      if ($('b-school-logo')) $('b-school-logo').value = dataUrl;
      toast('Logo sekolah siap disimpan! Klik Simpan Branding.', 'ok');
    };
    img.onerror = () => toast('File gambar tidak dapat dibaca.', 'err');
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
  inputEl.value = '';
}

export function clearSchoolLogo() {
  if ($('b-school-logo')) $('b-school-logo').value = '';
  toast('Logo dikembalikan ke lambang bawaan. Klik Simpan Branding.');
}

export function saveBranding() {
  config.title = $('b-title').value.trim() || DEFAULT_CONFIG.title;
  config.tagline = $('b-tag').value.trim();
  config.pengampu = $('b-name').value.trim() || DEFAULT_CONFIG.pengampu;
  config.role = $('b-role').value.trim();
  config.photo = $('b-photo').value.trim();
  config.schoolLogo = ($('b-school-logo')?.value || '').trim();
  config.schoolAddress = ($('b-address')?.value || '').trim();
  config.schoolContact = ($('b-contact')?.value || '').trim();
  const nextTheme = $('b-theme')?.value || 'sky';
  config.defaultTheme = ['sky', 'emerald', 'gold'].includes(nextTheme) ? nextTheme : 'sky';
  config.vendorNote = ($('b-vendor')?.value || '').trim();
  config.about = $('b-about').value.trim();
  ['7', '8', '9'].forEach(c => {
    config.classDesc[c] = $('b-d' + c).value.trim();
  });
  syncDefaultThemeFromConfig(config.defaultTheme, true);
  document.documentElement.dataset.theme = prefs.theme;
  persist('Branding tersimpan');
}

/* ---- 3. Poster & Banner ---- */
const BANNER_SWATCHES = {
  sapphire: 'linear-gradient(135deg,#0f172a,#1d4ed8)',
  emerald: 'linear-gradient(135deg,#064e3b,#059669)',
  royal: 'linear-gradient(135deg,#2e1065,#7c3aed)',
  sunset: 'linear-gradient(135deg,#7c2d12,#ea580c)',
  desert: 'linear-gradient(135deg,#451a03,#d97706)',
  night: 'linear-gradient(135deg,#090d16,#334155)'
};

PAGES.banner = () => {
  const list = config.banners || [];
  return (
    head('🖼️', 'Poster & Banner Utama', 'Kelola urutan, pratinjau, atau edit langsung banner slider halaman utama lewat Studio Poster.') +
    `<div class="adm-card adm-flex-between">
      <div><h4 style="margin-bottom:4px">Studio Poster &amp; Banner Digital</h4><p style="margin:0;color:#94a3b8;font-size:13px">Buat desain poster baru atau unduh PNG lewat ruang studio visual.</p></div>
      <button type="button" class="adm-btn" onclick="window.app.openStudioFromAdmin()">+ Buat di Studio Poster</button>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="overflow-x:auto"><table class="adm-tbl">
        <thead><tr><th>Pratinjau</th><th>Format</th><th>Judul &amp; Arab</th><th>Aksi &amp; Urutan</th></tr></thead>
        <tbody>
          ${
            list.length
              ? list
                  .map((b, i) => {
                    const img = safeUrl(b.imgUrl);
                    const grad = BANNER_SWATCHES[b.theme] || BANNER_SWATCHES.sapphire;
                    const thumb = img
                      ? `<img src="${esc(img)}" alt="${esc(b.title)}" class="adm-banner-thumb-img">`
                      : `<div class="adm-banner-thumb" style="background:${grad}">${b.arab ? esc(b.arab.slice(0, 12)) : '🕌'}</div>`;
                    return `<tr>
                    <td>${thumb}</td>
                    <td class="k">${esc(b.format || '16:9')}</td>
                    <td>
                      <b>${esc(b.title)}</b>
                      ${b.kicker ? `<div style="font-size:11.5px;color:#94a3b8">${esc(b.kicker)}</div>` : ''}
                      ${b.arab ? `<div style="font-family:Amiri;font-size:18px;color:#fde68a">${esc(b.arab)}</div>` : ''}
                    </td>
                    <td>
                      <div class="adm-row-actions">
                        <button type="button" class="lnk y" onclick="window.app.moveAdminBanner(${i},-1)" ${i === 0 ? 'disabled style="opacity:.35;cursor:not-allowed"' : ''} title="Naikkan">↑</button>
                        <button type="button" class="lnk y" onclick="window.app.moveAdminBanner(${i},1)" ${i === list.length - 1 ? 'disabled style="opacity:.35;cursor:not-allowed"' : ''} title="Turunkan">↓</button>
                        <button type="button" class="lnk y" onclick="window.app.editBannerFromAdmin(${i})">Edit Studio</button>
                        <button type="button" class="lnk" onclick="window.app.delAdminBanner(${i})">Hapus</button>
                      </div>
                    </td>
                  </tr>`;
                  })
                  .join('')
              : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada banner.</td></tr>'
          }
        </tbody>
      </table></div>
    </div>`
  );
};

export function openStudioFromAdmin() {
  closeAdmin();
  if (switchViewFn) switchViewFn('poster');
}

export function editBannerFromAdmin(i) {
  closeAdmin();
  if (editBannerInStudioFn) editBannerInStudioFn(i);
  else openStudioFromAdmin();
}

export async function moveAdminBanner(i, dir) {
  const list = config.banners || [];
  const next = reorderArrayItem(list, i, dir);
  config.banners = next;
  await persist('Urutan banner diperbarui');
  openAdminTab('banner');
}

export async function delAdminBanner(i) {
  const list = config.banners || [];
  const target = list[i];
  if (!target) return;
  const ok = await confirmDialog(`Hapus banner "${target.title}"?`, 'Hapus');
  if (!ok) return;
  config.banners.splice(i, 1);
  if (!config.banners.length) config.banners = clone(DEFAULT_CONFIG.banners.slice(0, 1));
  await persist('Banner dihapus');
  openAdminTab('banner');
}

/* ---- 4. Pengaturan Kelas (Rombel Paralel, Pengumuman, Kata Sandi & Preset Roda Acak) ---- */
PAGES.kelas = () =>
  head('🏫', 'Pengaturan Kelas, Rombel & Akses', 'Atur kelas paralel (7A, 7B, dst.), papan pengumuman, kata kunci masuk kelas, dan preset Roda Acak.') +
  `<div class="adm-card">
    <h4>🏷️ Daftar Rombel / Kelas Paralel (mis. 7A, 7B, 8A, 8B)</h4>
    <p style="margin:0 0 12px;color:#94a3b8;font-size:13px">Pisahkan akhiran rombel dengan koma (contoh: <b>A, B</b> atau <b>A, B, C, Tahfidz</b>). Rombel akan muncul di Data Siswa, Input Nilai Sekelas, dan Rekap KKM.</p>
    <div class="r3">
      ${['7', '8', '9']
        .map(c => `<div><label class="adm-lbl">Rombel Kelas ${c}</label><input class="adm-in" id="rb-${c}" value="${esc(getRombelListForClass(config, c).join(', '))}" placeholder="A, B"></div>`)
        .join('')}
    </div>
    <div style="margin-top:12px"><button type="button" class="adm-btn green" onclick="window.app.saveRombelOptions()">Simpan Daftar Rombel</button></div>
  </div>` +
  `<div class="adm-card">
    <h4>📢 Papan Pengumuman Ruang Kelas</h4>
    ${['7', '8', '9']
      .map(c => `<label class="adm-lbl">Pengumuman Kelas ${c}</label><textarea class="adm-in" id="a-${c}" rows="2">${esc(config.announcements[c])}</textarea>`)
      .join('')}
    <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.saveAnn()">Simpan Pengumuman</button></div>
  </div>` +
  `<div class="adm-card">
    <h4>🔑 Kata Sandi Masuk Ruang Kelas</h4>
    <div class="r3">
      ${['7', '8', '9']
        .map(c => `<div><label class="adm-lbl">Kata sandi Kelas ${c}</label><input class="adm-in" id="pw-${c}" value="${esc(config.classPass[c])}"></div>`)
        .join('')}
    </div>
    <label class="adm-lbl">Petunjuk (hint) di pop-up sandi</label>
    <input class="adm-in" id="pw-hint" value="${esc(config.passHint)}">
    <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.savePw()">Simpan Kata Sandi</button></div>
  </div>` +
  `<div class="adm-card">
    <h4>🎰 Preset Daftar Nama Roda Acak</h4>
    ${['7', '8', '9']
      .map(c => `<label class="adm-lbl">Daftar Nama Siswa Kelas ${c} (pisahkan koma)</label><textarea class="adm-in" id="sp-${c}" rows="2">${esc(config.spinner[c])}</textarea>`)
      .join('')}
    <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.saveSpinnerPreset()">Simpan Preset Roda Acak</button></div>
  </div>`;

PAGES.pengumuman = PAGES.kelas;
PAGES.sandi = PAGES.kelas;
PAGES.spinner = PAGES.kelas;

export function saveRombelOptions() {
  config.rombelOptions = config.rombelOptions || {};
  ['7', '8', '9'].forEach(c => {
    const raw = $('rb-' + c)?.value || '';
    const list = [];
    const seen = new Set();
    raw.split(/[,\n]/).forEach(part => {
      const clean = normalizeRombel(part, c);
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        list.push(clean);
      }
    });
    config.rombelOptions[c] = list.slice(0, 12);
  });
  persist('Daftar rombel kelas paralel tersimpan');
}

export function saveAnn() {
  ['7', '8', '9'].forEach(c => {
    config.announcements[c] = $('a-' + c).value.trim();
  });
  persist('Pengumuman tersimpan');
}

export function savePw() {
  for (const c of ['7', '8', '9']) {
    const v = $('pw-' + c).value.trim();
    if (!v) {
      toast('Kata sandi Kelas ' + c + ' tidak boleh kosong', 'err');
      return;
    }
    config.classPass[c] = v;
  }
  config.passHint = $('pw-hint').value.trim();
  persist('Kata sandi tersimpan');
}

/* ---- 6. Jurnal CP/TP ---- */
PAGES.jurnal = () => {
  const c = adminState.jCls;
  const babs = (config.bab[c] = config.bab[c] || []);
  let h =
    head('📋', 'Jurnal CP/TP (Pertemuan)', 'Susun bab, intisari kaidah, hiwar, dan tiap pertemuan lalu simpan atau pratinjau langsung tampilan kelas.') +
    `<div class="adm-card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <select class="adm-in" style="width:auto" onchange="window.app.setAdminJCls(this.value)">${clsOptions(c)}</select>
      <button type="button" class="adm-btn green" onclick="window.app.addBab()">+ Tambah Bab</button>
      <button type="button" class="adm-btn" onclick="window.app.saveJurnal()">Simpan Semua</button>
      <button type="button" class="adm-btn ghost" onclick="window.app.previewClassroomFromAdmin('${esc(c)}')">👁️ Pratinjau Kelas ${esc(c)}</button>
    </div>`;
  if (!babs.length) h += '<div class="adm-card" style="text-align:center;color:#94a3b8">Belum ada bab. Klik "+ Tambah Bab".</div>';
  babs.forEach((b, bi) => {
    const mtgCount = (b.pertemuan || []).length;
    h += `<details class="bab-box" ${bi === 0 ? 'open' : ''}>
      <summary class="bab-sum">
        <div>
          <span class="adm-badge">Bab ${esc(b.no || bi + 1)}</span>
          <b>${esc(b.judul || 'Bab Tanpa Judul')}</b>
        </div>
        <span class="bab-sum-meta">${mtgCount} Pertemuan ▾</span>
      </summary>
      <div class="bab-body">
        <div class="r3">
          <div><label class="adm-lbl">No. Bab</label><input class="adm-in" value="${esc(b.no)}" oninput="window.app.jSet(${bi},-1,'no',this.value)"></div>
          <div style="grid-column:span 2"><label class="adm-lbl">Judul Bab</label><input class="adm-in" value="${esc(b.judul)}" oninput="window.app.jSet(${bi},-1,'judul',this.value)" placeholder="Contoh: Perkenalan (التَّعَارُفُ)"></div>
        </div>
        <label class="adm-lbl">Ringkasan Bab</label><textarea class="adm-in" rows="2" oninput="window.app.jSet(${bi},-1,'desc',this.value)">${esc(b.desc)}</textarea>
        <label class="adm-lbl">Tujuan Pembelajaran (TP)</label><textarea class="adm-in" rows="2" oninput="window.app.jSet(${bi},-1,'tp',this.value)">${esc(b.tp)}</textarea>
        <div class="mtg-box" style="margin-top:12px">
          <h5>Inti Kaidah &amp; Hiwar Singkat Bab Ini (Opsional)</h5>
          <div class="r3" style="margin-bottom:8px">
            <div><label class="adm-lbl">Judul Kaidah</label><input class="adm-in" value="${esc(b.kaidah?.title || '')}" placeholder="Misal: Dhomir Mufrad" oninput="window.app.jSetKaidah(${bi},'title',this.value)"></div>
            <div style="grid-column:span 2"><label class="adm-lbl">Pola / Rumus Arab</label><input class="adm-in" value="${esc(b.kaidah?.formula || '')}" placeholder="مَا اسْمُكَ؟ ← اِسْمِي ..." oninput="window.app.jSetKaidah(${bi},'formula',this.value)"></div>
          </div>
          <label class="adm-lbl">Catatan Kaidah</label><textarea class="adm-in" rows="2" oninput="window.app.jSetKaidah(${bi},'notes',this.value)">${esc(b.kaidah?.notes || '')}</textarea>
          <label class="adm-lbl">Hiwar / Percakapan Singkat (1 baris: Pembicara | Teks Arab | Arti Indonesia)</label>
          <textarea class="adm-in" rows="3" placeholder="Zaid | السَّلَامُ عَلَيْكُمْ | Assalamu'alaikum" oninput="window.app.jSetHiwar(${bi},this.value)">${esc(formatHiwarLines(b.hiwar))}</textarea>
        </div>`;
    (b.pertemuan = b.pertemuan || []).forEach((m, mi) => {
      h += `<div class="mtg-box">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h5>Pertemuan ke-${esc(m.no)}</h5>
          <button type="button" class="lnk" onclick="window.app.delMtg(${bi},${mi})">Hapus pertemuan</button>
        </div>
        <div class="r3">
          <div><label class="adm-lbl">Pertemuan ke-</label><input class="adm-in" value="${esc(m.no)}" oninput="window.app.jSet(${bi},${mi},'no',this.value)"></div>
          <div style="grid-column:span 2"><label class="adm-lbl">Judul / Topik</label><input class="adm-in" value="${esc(m.judul)}" oninput="window.app.jSet(${bi},${mi},'judul',this.value)"></div>
        </div>
        <label class="adm-lbl">Mempelajari apa?</label><textarea class="adm-in" rows="2" oninput="window.app.jSet(${bi},${mi},'isi',this.value)">${esc(m.isi)}</textarea>
        <label class="adm-lbl">Alur pembelajaran (satu langkah per baris)</label><textarea class="adm-in" rows="5" oninput="window.app.jSet(${bi},${mi},'alur',this.value)">${esc(m.alur)}</textarea>
        <div class="r3" style="margin-top:12px">
          <div><label class="adm-lbl">Link Slide Canva / PPT</label><input class="adm-in" value="${esc(m.slide)}" placeholder="https://…" oninput="window.app.jSet(${bi},${mi},'slide',this.value)"></div>
          <div><label class="adm-lbl">Link LKPD (jika ada)</label><input class="adm-in" value="${esc(m.lkpd)}" placeholder="https://…" oninput="window.app.jSet(${bi},${mi},'lkpd',this.value)"></div>
          <div><label class="adm-lbl">Link Game (jika ada)</label><input class="adm-in" value="${esc(m.game)}" placeholder="https://…" oninput="window.app.jSet(${bi},${mi},'game',this.value)"></div>
          <div><label class="adm-lbl">Nama/jenis game (opsional)</label><input class="adm-in" value="${esc(m.gameNote)}" placeholder="Contoh: Kuis Wayground" oninput="window.app.jSet(${bi},${mi},'gameNote',this.value)"></div>
        </div>
      </div>`;
    });
    h += `<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
      <button type="button" class="adm-btn green sm" onclick="window.app.addMtg(${bi})">+ Tambah Pertemuan</button>
      <button type="button" class="adm-btn red sm" onclick="window.app.delBab(${bi})">Hapus Bab ini</button>
    </div></div></details>`;
  });
  return h;
};

export function previewClassroomFromAdmin(c) {
  closeAdmin();
  if (openClassroomFn) openClassroomFn(c || adminState.jCls || '7');
}

export function setAdminJCls(v) {
  adminState.jCls = v;
  if (adminState.tab === 'jurnal') openAdminTab('jurnal');
}

export function jSet(bi, mi, key, val) {
  const b = config.bab[adminState.jCls][bi];
  if (mi < 0) b[key] = val;
  else b.pertemuan[mi][key] = val;
}

export function jSetKaidah(bi, field, val) {
  const b = config.bab[adminState.jCls][bi];
  if (!b) return;
  b.kaidah = Object.assign({ title: '', formula: '', notes: '' }, b.kaidah || {}, { [field]: val });
}

export function jSetHiwar(bi, rawText) {
  const b = config.bab[adminState.jCls][bi];
  if (!b) return;
  b.hiwar = parseHiwarLines(rawText);
}

export function addBab() {
  const a = config.bab[adminState.jCls];
  const nx = a.length ? Math.max(...a.map(b => num(b.no))) + 1 : 1;
  a.push({
    no: String(nx),
    judul: '',
    desc: '',
    tp: '',
    kaidah: { title: '', formula: '', notes: '' },
    hiwar: [],
    pertemuan: []
  });
  openAdminTab('jurnal');
}

export async function delBab(bi) {
  const ok = await confirmDialog('Hapus seluruh bab dan pertemuannya?', 'Hapus Bab');
  if (!ok) return;
  config.bab[adminState.jCls].splice(bi, 1);
  openAdminTab('jurnal');
}

export function addMtg(bi) {
  const b = config.bab[adminState.jCls][bi];
  const nx = b.pertemuan.length ? Math.max(...b.pertemuan.map(m => num(m.no))) + 1 : 1;
  b.pertemuan.push({ no: String(nx), judul: '', isi: '', alur: '', slide: '', lkpd: '', game: '', gameNote: '' });
  openAdminTab('jurnal');
}

export async function delMtg(bi, mi) {
  const ok = await confirmDialog('Hapus pertemuan ini?', 'Hapus');
  if (!ok) return;
  config.bab[adminState.jCls][bi].pertemuan.splice(mi, 1);
  openAdminTab('jurnal');
}

export async function saveJurnal() {
  ['7', '8', '9'].forEach(c => {
    (config.bab[c] || [])
      .sort((a, b) => num(a.no) - num(b.no))
      .forEach(b => (b.pertemuan || []).sort((x, y) => num(x.no) - num(y.no)));
  });
  if (await persist('Jurnal tersimpan')) openAdminTab('jurnal');
}

/* ---- 7. Data Siswa ---- */
async function loadAdminStudents() {
  authState.adminStudents = await DB.listStudents();
}

PAGES.siswa = async () => {
  await loadAdminStudents();
  const stats = computeAdminOverviewStats(config, authState.adminStudents);
  const rombelChips = Object.entries(stats.studentsByRombel || {})
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([key, cnt]) => `<span class="adm-chip-muted">Kelas ${esc(key)}: <b>${cnt}</b></span>`)
    .join('');
  const defRombel7 = getRombelListForClass(config, '7')[0] || '';
  return (
    head('👥', 'Master Data Siswa', 'Kelola NISN, nama, tingkat kelas, dan rombel paralel (mis. 7A, 7B). Nilai diinput di menu Input Nilai.') +
    `<div class="adm-card adm-flex-between">
      <div class="adm-chip-row">
        <span class="adm-badge">Total: ${stats.totalStudents}</span>
        <span class="adm-chip-muted">Kelas 7: <b>${stats.studentsByClass['7']}</b></span>
        <span class="adm-chip-muted">Kelas 8: <b>${stats.studentsByClass['8']}</b></span>
        <span class="adm-chip-muted">Kelas 9: <b>${stats.studentsByClass['9']}</b></span>
        ${rombelChips}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="adm-btn ghost sm" onclick="window.app.openAdminTab('kelas')">🏷️ Atur Rombel</button>
        <button type="button" class="adm-btn ghost sm" onclick="window.app.downloadGradesCsv('filter', 75)">📥 Ekspor CSV</button>
      </div>
    </div>` +
    `<div class="adm-card"><h4>Tambah / Edit Data Siswa:</h4>
      <div class="r3">
        <div><label class="adm-lbl">NISN</label><input class="adm-in" id="s-nisn" placeholder="NISN"></div>
        <div><label class="adm-lbl">Nama Siswa</label><input class="adm-in" id="s-name" placeholder="Nama lengkap siswa"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div><label class="adm-lbl">Tingkat</label><select class="adm-in" id="s-cls" onchange="window.app.onStudentClassChange('s-cls','s-rombel')">${clsOptions('7')}</select></div>
          <div><label class="adm-lbl">Rombel / Paralel</label><select class="adm-in" id="s-rombel">${rombelSelectOptions('7', defRombel7)}</select></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="adm-btn green" id="s-btn" onclick="window.app.saveStudentForm()">+ Tambah Data Siswa</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.clearStudentForm()">Kosongkan</button>
      </div>
    </div>` +
    `<div class="adm-card"><h4>Tempel banyak siswa sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu siswa per baris, format: <b>NISN, Nama</b> (pakai rombel terpilih di bawah) atau <b>NISN, Nama, A</b></p>
      <div class="r3">
        <div><label class="adm-lbl">Tingkat Kelas</label><select class="adm-in" id="bulk-cls" onchange="window.app.onStudentClassChange('bulk-cls','bulk-rombel')">${clsOptions('7')}</select></div>
        <div><label class="adm-lbl">Masuk ke Rombel</label><select class="adm-in" id="bulk-rombel">${rombelSelectOptions('7', defRombel7)}</select></div>
      </div>
      <textarea class="adm-in" id="bulk-txt" rows="4" placeholder="12345, Fulan Ahmad&#10;12346, Aisyah Humaira&#10;12347, Bilal Karim, B"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkStudents()">Tambahkan Semua</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;flex-wrap:wrap">
        <select class="adm-in" style="width:auto" id="s-filter" onchange="window.app.setAdminSFilter(this.value)">${studentFilterOptions(adminState.sFilter, true)}</select>
        <input class="adm-in" style="flex:1;min-width:180px" id="s-search" placeholder="Cari nama / NISN…" oninput="window.app.renderStudentTable()">
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>NISN</th><th>Nama Siswa</th><th>Kelas / Rombel</th><th>Nilai</th><th>Aksi</th></tr></thead><tbody id="s-tbody"></tbody></table></div>
    </div>`
  );
};
PAGE_INIT.siswa = () => renderStudentTable();

export function onStudentClassChange(clsId, rombelId, selectedRombel = '') {
  const clsEl = $(clsId);
  const romEl = $(rombelId);
  if (!clsEl || !romEl) return;
  const c = clsEl.value;
  const def = selectedRombel || getRombelListForClass(config, c)[0] || '';
  romEl.innerHTML = rombelSelectOptions(c, def);
}

export function setAdminSFilter(v) {
  adminState.sFilter = v;
  renderStudentTable();
}

export function renderStudentTable() {
  const tbody = $('s-tbody');
  if (!tbody) return;
  const q = ($('s-search')?.value || '').toLowerCase();
  const f = adminState.sFilter;
  const rows = Object.values(authState.adminStudents)
    .filter(s => matchesClassFilter(s, f) && (!q || s.name.toLowerCase().includes(q) || s.nisn.includes(q)))
    .sort(
      (a, b) =>
        String(a.cls).localeCompare(String(b.cls)) ||
        normalizeRombel(a.rombel, a.cls).localeCompare(normalizeRombel(b.rombel, b.cls)) ||
        a.name.localeCompare(b.name)
    );
  tbody.innerHTML = rows.length
    ? rows
        .map(s => {
          const ev = evaluateStudentPerformance(s, 75);
          return `<tr>
              <td class="k">${esc(s.nisn)}</td>
              <td>${esc(s.name)}</td>
              <td><b>${esc(formatStudentClassLabel(s.cls, s.rombel))}</b></td>
              <td>${ev.count ? `${ev.avg.toFixed(1)} (${ev.count}x)` : '<span style="color:#94a3b8">-</span>'}</td>
              <td>
                <button type="button" class="lnk y" onclick="window.app.editStudent('${esc(s.nisn)}')">Edit</button>
                &nbsp;
                <button type="button" class="lnk" onclick="window.app.delStudent('${esc(s.nisn)}')">Hapus</button>
              </td>
            </tr>`;
        })
        .join('')
    : '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px">Belum ada data siswa.</td></tr>';
}

export function clearStudentForm() {
  $('s-nisn').value = '';
  $('s-name').value = '';
  $('s-nisn').readOnly = false;
  const c = $('s-cls')?.value || '7';
  const romEl = $('s-rombel');
  if (romEl) romEl.innerHTML = rombelSelectOptions(c, getRombelListForClass(config, c)[0] || '');
  $('s-btn').textContent = '+ Tambah Data Siswa';
}

export function editStudent(n) {
  const s = authState.adminStudents[n];
  if (!s) return;
  $('s-nisn').value = s.nisn;
  $('s-nisn').readOnly = true;
  $('s-name').value = s.name;
  $('s-cls').value = s.cls;
  if ($('s-rombel')) {
    $('s-rombel').innerHTML = rombelSelectOptions(s.cls, normalizeRombel(s.rombel, s.cls));
  }
  $('s-btn').textContent = 'Simpan Perubahan';
  $('s-name').focus();
}

export async function saveStudentForm() {
  const nisn = sanitizeNisn($('s-nisn').value);
  const name = $('s-name').value.trim();
  const cls = $('s-cls').value;
  const rombel = normalizeRombel($('s-rombel')?.value || '', cls);
  if (!nisn || !name) {
    toast('Lengkapi NISN dan nama dulu', 'err');
    return;
  }
  const old = authState.adminStudents[nisn];
  const st = { nisn, name, cls, rombel, nilai: old ? old.nilai || [] : [] };
  try {
    await DB.saveStudent(st);
    authState.adminStudents[nisn] = st;
    toast(old ? 'Data siswa diperbarui' : 'Siswa ditambahkan', 'ok');
    clearStudentForm();
    openAdminTab('siswa');
  } catch (e) {
    console.error(e);
    toast('Gagal menyimpan: ' + (e.code || e.message), 'err');
  }
}

export async function bulkStudents() {
  const cls = $('bulk-cls').value;
  const defaultRombel = normalizeRombel($('bulk-rombel')?.value || '', cls);
  const parsed = parseBulkStudentsText($('bulk-txt').value, cls, defaultRombel);
  let ok = 0;
  try {
    for (const item of parsed) {
      const old = authState.adminStudents[item.nisn];
      const st = {
        nisn: item.nisn,
        name: item.name,
        cls: item.cls,
        rombel: item.rombel,
        nilai: old ? old.nilai || [] : []
      };
      await DB.saveStudent(st);
      authState.adminStudents[item.nisn] = st;
      ok++;
    }
    toast(ok + ' siswa berhasil ditambahkan', ok ? 'ok' : '');
    $('bulk-txt').value = '';
    openAdminTab('siswa');
  } catch (e) {
    console.error(e);
    toast('Gagal: ' + (e.code || e.message), 'err');
  }
}

export async function delStudent(n) {
  const ok = await confirmDialog('Hapus siswa ini beserta seluruh nilainya?', 'Hapus Siswa');
  if (!ok) return;
  try {
    await DB.deleteStudent(n);
    delete authState.adminStudents[n];
    if (adminState.nSel === n) adminState.nSel = null;
    openAdminTab('siswa');
    toast('Siswa dihapus');
  } catch (e) {
    toast('Gagal menghapus: ' + (e.code || e.message), 'err');
  }
}

/* ---- 8. Input Nilai (Satuan & Massal Sekelas / Per Rombel) ---- */
PAGES.nilai = async () => {
  await loadAdminStudents();
  const mode = adminState.nMode === 'bulk' ? 'bulk' : 'single';
  return (
    head('💯', 'Input Nilai Siswa', 'Pilih kelas atau rombel (mis. Kelas 7A / 7B) lalu isi nilai satuan atau seluruh kelas sekaligus.') +
    `<div class="adm-card adm-flex-between">
      <div class="adm-seg">
        <button type="button" class="${mode === 'single' ? 'on' : ''}" onclick="window.app.setAdminNMode('single')">Mode Satuan</button>
        <button type="button" class="${mode === 'bulk' ? 'on' : ''}" onclick="window.app.setAdminNMode('bulk')">Mode Input Sekelas</button>
      </div>
      <div style="display:flex;gap:10px;align-items:center">
        <label class="adm-lbl" style="margin:0">Kelas / Rombel</label>
        <select class="adm-in" style="width:auto" id="n-cls" onchange="window.app.setAdminNCls(this.value)">${studentFilterOptions(adminState.nCls, false)}</select>
      </div>
    </div>` +
    (mode === 'single'
      ? `<div class="adm-card">
          <label class="adm-lbl">Cari siswa (nama atau NISN)</label>
          <input class="adm-in" id="n-search" placeholder="Ketik nama atau NISN…" oninput="window.app.renderNilai()">
          <div class="adm-pick" style="margin-top:12px" id="n-results"></div>
        </div><div id="n-detail"></div>`
      : `<div id="n-bulk-wrap"></div>`)
  );
};
PAGE_INIT.nilai = () => {
  if (adminState.nMode === 'bulk') renderBulkNilai();
  else renderNilai();
};

export function setAdminNMode(mode) {
  adminState.nMode = mode === 'bulk' ? 'bulk' : 'single';
  if (adminState.tab === 'nilai') openAdminTab('nilai');
}

export function setAdminNCls(v) {
  adminState.nCls = v;
  adminState.nSel = null;
  if (adminState.tab === 'nilai') {
    if (adminState.nMode === 'bulk') renderBulkNilai();
    else renderNilai();
  }
}

export function renderBulkNilai() {
  const wrap = $('n-bulk-wrap');
  if (!wrap) return;
  const c = adminState.nCls;
  const clsLabel = formatClassFilterTitle(c);
  const list = Object.values(authState.adminStudents)
    .filter(s => matchesClassFilter(s, c))
    .sort(
      (a, b) =>
        normalizeRombel(a.rombel, a.cls).localeCompare(normalizeRombel(b.rombel, b.cls)) ||
        a.name.localeCompare(b.name)
    );

  wrap.innerHTML =
    `<div class="adm-card">
      <h4>Input Nilai Sekelas — ${esc(clsLabel)}</h4>
      <div class="r3">
        <div style="grid-column:span 2"><label class="adm-lbl">Keterangan Penilaian (berlaku untuk semua baris terisi)</label><input class="adm-in" id="nb-ket" placeholder="Contoh: Kuis Mufrodat Bab 1 / UTS Ganjil"></div>
        <div><label class="adm-lbl">Tanggal</label><input type="date" class="adm-in" id="nb-tgl" value="${today()}"></div>
      </div>
      ${
        list.length
          ? `<div style="overflow-x:auto"><table class="adm-tbl adm-bulk-tbl">
              <thead><tr><th>NISN</th><th>Nama Santri</th><th>Kelas</th><th>Rata-rata</th><th>Nilai Baru (0–100)</th></tr></thead>
              <tbody>
                ${list
                  .map(s => {
                    const ev = evaluateStudentPerformance(s, 75);
                    return `<tr>
                      <td class="k">${esc(s.nisn)}</td>
                      <td><b>${esc(s.name)}</b></td>
                      <td>${esc(formatStudentClassLabel(s.cls, s.rombel))}</td>
                      <td>${ev.count ? `${ev.avg.toFixed(1)} (${ev.count}x)` : '<span style="color:#94a3b8">-</span>'}</td>
                      <td style="width:140px"><input type="number" min="0" max="100" class="adm-in" data-bulk-nisn="${esc(s.nisn)}" data-bulk-name="${esc(s.name)}" placeholder="Kosong = lewati"></td>
                    </tr>`;
                  })
                  .join('')}
              </tbody>
            </table></div>
            <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
              <span style="font-size:12.5px;color:#94a3b8">Kosongkan kolom nilai bagi santri yang tidak ikut ujian/tugas.</span>
              <button type="button" class="adm-btn green" onclick="window.app.saveBulkGrades()">Simpan Semua Nilai Terisi</button>
            </div>`
          : '<p style="color:#94a3b8;margin:8px 0 0">Belum ada santri terdaftar di ' + esc(clsLabel) + '. Tambahkan dulu lewat menu Data Siswa.</p>'
      }
    </div>`;
}

export async function saveBulkGrades() {
  const ket = $('nb-ket')?.value || '';
  const tgl = $('nb-tgl')?.value || today();
  const inputs = Array.from(document.querySelectorAll('[data-bulk-nisn]'));
  const entries = inputs.map(el => ({
    nisn: el.dataset.bulkNisn,
    name: el.dataset.bulkName,
    rawVal: el.value
  }));

  const res = applyBulkGrades(authState.adminStudents, entries, { ket, tgl });
  if (!res.ok) {
    toast(res.error, 'err');
    return;
  }

  try {
    for (const st of res.updatedStudents) {
      await DB.saveStudent(st);
      authState.adminStudents[st.nisn] = st;
    }
    toast(`${res.count} nilai siswa berhasil disimpan`, 'ok');
    renderBulkNilai();
  } catch (e) {
    console.error(e);
    toast('Gagal menyimpan nilai massal: ' + (e.code || e.message), 'err');
  }
}

export function renderNilai() {
  const resEl = $('n-results');
  if (!resEl) return;
  const q = ($('n-search')?.value || '').toLowerCase();
  const c = adminState.nCls;
  const list = Object.values(authState.adminStudents)
    .filter(s => matchesClassFilter(s, c) && (!q || s.name.toLowerCase().includes(q) || s.nisn.includes(q)))
    .sort(
      (a, b) =>
        normalizeRombel(a.rombel, a.cls).localeCompare(normalizeRombel(b.rombel, b.cls)) ||
        a.name.localeCompare(b.name)
    )
    .slice(0, 60);
  resEl.innerHTML = list.length
    ? list
        .map(
          s =>
            `<button type="button" class="${adminState.nSel === s.nisn ? 'on' : ''}" onclick="window.app.selNilai('${esc(s.nisn)}')">${esc(s.name)}<small>${esc(s.nisn)} · ${esc(formatStudentClassLabel(s.cls, s.rombel))}</small></button>`
        )
        .join('')
    : '<span style="color:#94a3b8;font-size:13px">Tidak ada siswa. Tambahkan dulu di menu Data Siswa.</span>';
  renderNilaiDetail();
}

export function selNilai(n) {
  adminState.nSel = n;
  renderNilai();
  setTimeout(() => {
    const d = $('n-detail');
    if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

export function renderNilaiDetail() {
  const d = $('n-detail');
  if (!d) return;
  const st = authState.adminStudents[adminState.nSel];
  if (!st) {
    d.innerHTML = '';
    return;
  }
  const items = st.nilai || [];
  const avg = items.length ? items.reduce((s, x) => s + num(x.val), 0) / items.length : 0;
  d.innerHTML =
    `<div class="adm-card"><h4>${esc(st.name)} <span style="color:#94a3b8;font-weight:600">· NISN ${esc(st.nisn)} · ${esc(formatStudentClassLabel(st.cls, st.rombel))}</span></h4>
      <div class="r3">
        <div><label class="adm-lbl">Nilai (0–100)</label><input type="number" min="0" max="100" class="adm-in" id="v-val" placeholder="85"></div>
        <div style="grid-column:span 2"><label class="adm-lbl">Keterangan</label><input class="adm-in" id="v-ket" placeholder="Contoh: Tugas mufrodat Bab 1"></div>
        <div><label class="adm-lbl">Tanggal</label><input type="date" class="adm-in" id="v-tgl" value="${today()}"></div>
      </div>
      <button type="button" class="adm-btn green" onclick="window.app.addNilai()">+ Simpan Nilai</button>
    </div>` +
    `<div class="adm-card"><h4>Riwayat Nilai ${items.length ? '· rata-rata ' + avg.toFixed(1) : ''}</h4>
      ${
        items.length
          ? `<div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Nilai</th><th>Aksi</th></tr></thead><tbody>${items
              .map(
                (x, i) =>
                  `<tr><td>${esc(x.tgl || '-')}</td><td>${esc(x.ket)}</td><td class="k">${esc(x.val)}</td><td><button type="button" class="lnk" onclick="window.app.delNilai(${i})">Hapus</button></td></tr>`
              )
              .reverse()
              .join('')}</tbody></table></div>`
          : '<span style="color:#94a3b8;font-size:13px">Belum ada nilai.</span>'
      }</div>`;
}

export async function addNilai() {
  const st = authState.adminStudents[adminState.nSel];
  if (!st) return;
  const val = parseFloat($('v-val').value);
  const ket = $('v-ket').value.trim();
  if (isNaN(val) || val < 0 || val > 100) {
    toast('Nilai harus angka 0–100', 'err');
    return;
  }
  if (!ket) {
    toast('Isi keterangan nilainya dulu ya', 'err');
    return;
  }
  st.nilai = st.nilai || [];
  st.nilai.push({ ket, val, tgl: $('v-tgl').value || today() });
  try {
    await DB.saveStudent(st);
    toast('Nilai tersimpan', 'ok');
    renderNilaiDetail();
  } catch (e) {
    st.nilai.pop();
    toast('Gagal menyimpan: ' + (e.code || e.message), 'err');
  }
}

export async function delNilai(i) {
  const st = authState.adminStudents[adminState.nSel];
  if (!st) return;
  const ok = await confirmDialog('Hapus nilai ini?', 'Hapus');
  if (!ok) return;
  const removed = st.nilai.splice(i, 1);
  try {
    await DB.saveStudent(st);
    renderNilaiDetail();
    toast('Nilai dihapus');
  } catch (e) {
    st.nilai.splice(i, 0, removed[0]);
    toast('Gagal: ' + (e.code || e.message), 'err');
  }
}

/* ---- 9. Bank Mufrodat ---- */
PAGES.mufrodat = () => {
  const c = adminState.mCls;
  const editItem =
    adminState.mEditIdx !== null && config.mufrodat[adminState.mEditIdx]
      ? config.mufrodat[adminState.mEditIdx]
      : null;
  if (!editItem && adminState.mEditIdx !== null) adminState.mEditIdx = null;

  return (
    head('📚', 'Bank Mufrodat', 'Tambah, edit, dan cari kosakata per kelas lengkap dengan cara baca latin, contoh kalimat Arab, dan artinya.') +
    `<div class="adm-card ${editItem ? 'adm-editing' : ''}">
      <h4>${editItem ? '✏️ Edit Kosakata Terpilih' : 'Tambah satu kata'}</h4>
      <div class="r3">
        <select class="adm-in" id="m-cls">${clsOptions(editItem ? editItem.cls : c)}</select>
        <input class="adm-in" id="m-bab" type="number" min="1" placeholder="Bab ke-" value="${esc(editItem ? editItem.bab || '1' : '1')}">
        <input class="adm-in" id="m-ar" dir="rtl" placeholder="الكلمة" style="font-family:Amiri;font-size:20px" value="${esc(editItem ? editItem.arab || '' : '')}">
        <input class="adm-in" id="m-id" placeholder="Arti Indonesia" value="${esc(editItem ? editItem.text || '' : '')}">
        <input class="adm-in" id="m-latin" placeholder="Cara baca latin (opsional)" value="${esc(editItem ? editItem.latin || '' : '')}">
        <input class="adm-in" id="m-ex" dir="rtl" placeholder="Contoh kalimat Arab (opsional)" style="font-family:Amiri;font-size:18px" value="${esc(editItem ? editItem.example || '' : '')}">
        <input class="adm-in" id="m-ex-id" style="grid-column:1 / -1" placeholder="Arti contoh kalimat Indonesia (opsional)" value="${esc(editItem ? editItem.exampleMeaning || '' : '')}">
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="adm-btn green" onclick="window.app.addMufrodat()">${editItem ? 'Simpan Perubahan' : '+ Tambah Kata'}</button>
        ${editItem ? '<button type="button" class="adm-btn ghost" onclick="window.app.cancelEditMufrodat()">Batal Edit</button>' : ''}
      </div>
    </div>` +
    `<div class="adm-card"><h4>Tempel banyak kata sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu kata per baris, format: <b>العربية = arti</b> (atau tambahkan <b>= latin</b> di belakang)</p>
      <textarea class="adm-in" id="m-bulk" rows="4" dir="auto" placeholder="مَدْرَسَةٌ = Sekolah = Madrasatun&#10;قَلَمٌ = Pulpen = Qalamun"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkMufrodat()">Tambahkan Semua</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminMCls(this.value)">${clsOptions(c)}</select>
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminMBab(this.value)"><option value="all">Semua Bab</option>${babNumsFor(c)
          .map(n => `<option value="${esc(n)}"${adminState.mBab === n ? ' selected' : ''}>Bab ${esc(n)}</option>`)
          .join('')}</select>
        <input class="adm-in" id="m-search" style="flex:1;min-width:180px" placeholder="Cari kata Arab / arti / latin…" value="${esc(adminState.mQuery)}" oninput="window.app.setAdminMQuery(this.value)">
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Bab</th><th>Arab &amp; Contoh</th><th>Arti</th><th>Aksi</th></tr></thead><tbody id="m-tbody"></tbody></table></div>
    </div>`
  );
};
PAGE_INIT.mufrodat = () => renderMufrodatTable();

export function renderMufrodatTable() {
  const tbody = $('m-tbody');
  if (!tbody) return;
  const c = adminState.mCls;
  const q = String(adminState.mQuery || '').trim().toLowerCase();
  const rows = (config.mufrodat || [])
    .map((m, i) => ({ m, i }))
    .filter(o => {
      if (String(o.m.cls) !== String(c)) return false;
      if (adminState.mBab !== 'all' && String(o.m.bab) !== String(adminState.mBab)) return false;
      if (q) {
        const hay = `${o.m.text || ''} ${o.m.latin || ''} ${o.m.exampleMeaning || ''}`.toLowerCase();
        const arHay = `${o.m.arab || ''} ${o.m.example || ''}`;
        if (!hay.includes(q) && !arHay.includes(q)) return false;
      }
      return true;
    });

  tbody.innerHTML = rows.length
    ? rows
        .map(
          o =>
            `<tr class="${adminState.mEditIdx === o.i ? 'adm-row-hl' : ''}">
              <td class="k">${esc(o.m.bab)}</td>
              <td>
                <div style="font-family:Amiri;font-size:20px" dir="rtl">${esc(o.m.arab)}</div>
                ${o.m.latin ? `<div style="font-size:11px;color:#94a3b8">${esc(o.m.latin)}</div>` : ''}
                ${o.m.example ? `<div style="font-family:Amiri;font-size:15px;color:#fde68a;margin-top:4px" dir="rtl">${esc(o.m.example)}</div>` : ''}
                ${o.m.exampleMeaning ? `<div style="font-size:11px;color:#94a3b8">${esc(o.m.exampleMeaning)}</div>` : ''}
              </td>
              <td>${esc(o.m.text)}</td>
              <td>
                <button type="button" class="lnk y" onclick="window.app.editMufrodat(${o.i})">Edit</button>
                &nbsp;
                <button type="button" class="lnk" onclick="window.app.delMufrodat(${o.i})">Hapus</button>
              </td>
            </tr>`
        )
        .join('')
    : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Tidak ada kosakata yang cocok.</td></tr>';
}

export function setAdminMCls(v) {
  adminState.mCls = v;
  adminState.mBab = 'all';
  adminState.mEditIdx = null;
  openAdminTab('mufrodat');
}

export function setAdminMBab(v) {
  adminState.mBab = v;
  renderMufrodatTable();
}

export function setAdminMQuery(v) {
  adminState.mQuery = v;
  renderMufrodatTable();
}

export function editMufrodat(i) {
  if (!config.mufrodat?.[i]) return;
  adminState.mEditIdx = i;
  openAdminTab('mufrodat');
}

export function cancelEditMufrodat() {
  adminState.mEditIdx = null;
  openAdminTab('mufrodat');
}

export function addMufrodat() {
  const arb = $('m-ar').value.trim();
  const id = $('m-id').value.trim();
  const latin = ($('m-latin')?.value || '').trim();
  const example = ($('m-ex')?.value || '').trim();
  const exampleMeaning = ($('m-ex-id')?.value || '').trim();
  const bab = String(parseInt($('m-bab').value, 10) || 1);
  const cls = $('m-cls').value;
  if (!arb || !id) {
    toast('Isi kata Arab dan artinya', 'err');
    return;
  }
  const entry = { arab: arb, text: id, cls, bab };
  if (latin) entry.latin = latin;
  if (example) entry.example = example;
  if (exampleMeaning) entry.exampleMeaning = exampleMeaning;

  const isEdit = adminState.mEditIdx !== null && config.mufrodat[adminState.mEditIdx];
  if (isEdit) {
    config.mufrodat[adminState.mEditIdx] = entry;
    adminState.mEditIdx = null;
  } else {
    config.mufrodat.push(entry);
  }
  adminState.mCls = cls;
  persist(isEdit ? 'Kosakata diperbarui' : 'Kata ditambahkan').then(() => openAdminTab('mufrodat'));
}

export function bulkMufrodat() {
  const cls = $('m-cls').value;
  const bab = String(parseInt($('m-bab').value, 10) || 1);
  let n = 0;
  $('m-bulk')
    .value.split('\n')
    .forEach(l => {
      const parts = l.split('=').map(x => x.trim());
      if (parts.length < 2) return;
      const [a, t, lat] = parts;
      if (a && t) {
        const entry = { arab: a, text: t, cls, bab };
        if (lat) entry.latin = lat;
        config.mufrodat.push(entry);
        n++;
      }
    });
  if (!n) {
    toast('Format belum sesuai: العربية = arti', 'err');
    return;
  }
  adminState.mCls = cls;
  persist(n + ' kata ditambahkan').then(() => openAdminTab('mufrodat'));
}

export function delMufrodat(i) {
  if (!config.mufrodat?.[i]) return;
  config.mufrodat.splice(i, 1);
  if (adminState.mEditIdx === i) adminState.mEditIdx = null;
  else if (adminState.mEditIdx !== null && adminState.mEditIdx > i) adminState.mEditIdx -= 1;
  persist('Kata dihapus').then(() => openAdminTab('mufrodat'));
}

/* ---- 10. Bank Soal Materi ---- */
PAGES.soal = () => {
  const c = adminState.qCls || '7';
  const editItem =
    adminState.qEditIdx !== null && config.quizBank?.[adminState.qEditIdx]
      ? config.quizBank[adminState.qEditIdx]
      : null;
  if (!editItem && adminState.qEditIdx !== null) adminState.qEditIdx = null;

  const opts = editItem?.options || ['', '', '', ''];
  const babOpts = [...new Set([...babNumsFor(c), ...(config.quizBank || []).filter(q => String(q.cls) === String(c)).map(q => String(q.bab || '1'))])].sort(
    (a, b) => num(a) - num(b)
  );

  return (
    head('📝', 'Bank Soal Materi & Kuis Game', 'Tambahkan, edit, atau filter soal percakapan dan tata bahasa untuk muncul di game dan kuis kelas.') +
    `<div class="adm-card ${editItem ? 'adm-editing' : ''}">
      <h4>${editItem ? '✏️ Edit Soal Terpilih' : 'Tambah 1 Soal Materi'}</h4>
      <div class="r3">
        <div><label class="adm-lbl">Kelas</label><select class="adm-in" id="q-cls">${clsOptions(editItem ? editItem.cls : c)}</select></div>
        <div><label class="adm-lbl">Bab ke-</label><input class="adm-in" id="q-bab" type="number" min="1" value="${esc(editItem ? editItem.bab || '1' : '1')}"></div>
        <div><label class="adm-lbl">Topik Materi</label><input class="adm-in" id="q-topic" placeholder="Contoh: Hiwar / Dhomir" value="${esc(editItem ? editItem.topic || '' : '')}"></div>
      </div>
      <label class="adm-lbl">Teks / Kalimat Arab (opsional)</label>
      <input class="adm-in" id="q-ar" dir="rtl" placeholder="مَا اسْمُكَ؟" style="font-family:Amiri;font-size:20px" value="${esc(editItem ? editItem.arab || '' : '')}">
      <label class="adm-lbl">Pertanyaan Soal</label>
      <input class="adm-in" id="q-text" placeholder="Contoh: Apa arti ungkapan tersebut saat berkenalan?" value="${esc(editItem ? editItem.question || '' : '')}">
      <div class="r3">
        <div><label class="adm-lbl">Pilihan A</label><input class="adm-in" id="q-o0" placeholder="Jawaban A" value="${esc(opts[0] || '')}"></div>
        <div><label class="adm-lbl">Pilihan B</label><input class="adm-in" id="q-o1" placeholder="Jawaban B" value="${esc(opts[1] || '')}"></div>
        <div><label class="adm-lbl">Pilihan C</label><input class="adm-in" id="q-o2" placeholder="Jawaban C" value="${esc(opts[2] || '')}"></div>
        <div><label class="adm-lbl">Pilihan D</label><input class="adm-in" id="q-o3" placeholder="Jawaban D" value="${esc(opts[3] || '')}"></div>
        <div><label class="adm-lbl">Jawaban Benar</label>
          <select class="adm-in" id="q-ans">
            ${[0, 1, 2, 3]
              .map(idx => `<option value="${idx}"${Number(editItem?.correctIndex || 0) === idx ? ' selected' : ''}>Pilihan ${String.fromCharCode(65 + idx)}</option>`)
              .join('')}
          </select>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="adm-btn green" onclick="window.app.addQuizSoal()">${editItem ? 'Simpan Perubahan Soal' : '+ Tambah Soal Materi'}</button>
        ${editItem ? '<button type="button" class="adm-btn ghost" onclick="window.app.cancelEditQuizSoal()">Batal Edit</button>' : ''}
      </div>
    </div>` +
    `<div class="adm-card"><h4>Tempel Banyak Soal Sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu soal per baris, format: <b>Topik | Teks Arab | Pertanyaan | OptA;OptB;OptC;OptD | NoBenar(1-4)</b></p>
      <textarea class="adm-in" id="q-bulk" rows="4" placeholder="Hiwar | كَيْفَ حَالُكَ؟ | Apa arti ungkapan ini? | Apa kabarmu?;Siapa namamu?;Dari mana?;Mau ke mana? | 1"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkQuizSoal()">Tambahkan Semua Soal</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminQCls(this.value)">${clsOptions(c)}</select>
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminQBab(this.value)"><option value="all">Semua Bab</option>${babOpts
          .map(n => `<option value="${esc(n)}"${adminState.qBab === n ? ' selected' : ''}>Bab ${esc(n)}</option>`)
          .join('')}</select>
        <input class="adm-in" id="q-search" style="flex:1;min-width:180px" placeholder="Cari topik / soal / teks Arab…" value="${esc(adminState.qQuery)}" oninput="window.app.setAdminQQuery(this.value)">
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Bab/Topik</th><th>Soal &amp; Arab</th><th>Jawaban Benar</th><th>Aksi</th></tr></thead><tbody id="q-tbody"></tbody></table></div>
    </div>`
  );
};
PAGE_INIT.soal = () => renderQuizTable();

export function renderQuizTable() {
  const tbody = $('q-tbody');
  if (!tbody) return;
  const list = filterQuizItems(config.quizBank || [], {
    cls: adminState.qCls || '7',
    bab: adminState.qBab || 'all',
    query: adminState.qQuery || ''
  });
  tbody.innerHTML = list.length
    ? list
        .map(
          o => `<tr class="${adminState.qEditIdx === o.index ? 'adm-row-hl' : ''}">
            <td class="k">Bab ${esc(o.item.bab || '1')}<div style="font-size:11px;color:#94a3b8">${esc(o.item.topic || 'Materi')}</div></td>
            <td>${o.item.arab ? `<div style="font-family:Amiri;font-size:18px;color:#fde68a" dir="rtl">${esc(o.item.arab)}</div>` : ''}<div>${esc(o.item.question)}</div></td>
            <td style="color:#86efac;font-weight:700">${esc(o.item.options?.[o.item.correctIndex || 0] || '-')}</td>
            <td>
              <button type="button" class="lnk y" onclick="window.app.editQuizSoal(${o.index})">Edit</button>
              &nbsp;
              <button type="button" class="lnk" onclick="window.app.delQuizSoal(${o.index})">Hapus</button>
            </td>
          </tr>`
        )
        .join('')
    : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada soal materi yang cocok.</td></tr>';
}

export function setAdminQCls(v) {
  adminState.qCls = v;
  adminState.qBab = 'all';
  adminState.qEditIdx = null;
  openAdminTab('soal');
}

export function setAdminQBab(v) {
  adminState.qBab = v;
  renderQuizTable();
}

export function setAdminQQuery(v) {
  adminState.qQuery = v;
  renderQuizTable();
}

export function editQuizSoal(i) {
  if (!config.quizBank?.[i]) return;
  adminState.qEditIdx = i;
  openAdminTab('soal');
}

export function cancelEditQuizSoal() {
  adminState.qEditIdx = null;
  openAdminTab('soal');
}

export function addQuizSoal() {
  const cls = $('q-cls').value;
  const bab = String(parseInt($('q-bab').value, 10) || 1);
  const topic = $('q-topic').value.trim() || 'Materi Bab ' + bab;
  const arab = $('q-ar').value.trim();
  const question = $('q-text').value;
  const options = [0, 1, 2, 3].map(i => $('q-o' + i).value);
  const correctIndex = parseInt($('q-ans').value, 10) || 0;

  const check = validateQuizInput({ question, options, correctIndex });
  if (!check.ok) {
    toast(check.error, 'err');
    return;
  }

  config.quizBank = config.quizBank || [];
  const isEdit = adminState.qEditIdx !== null && config.quizBank[adminState.qEditIdx];
  const nextObj = {
    id: isEdit ? config.quizBank[adminState.qEditIdx].id || 'qb-' + Date.now() : 'qb-' + Date.now(),
    cls,
    bab,
    topic,
    arab,
    question: check.data.question,
    options: check.data.options,
    correctIndex: check.data.correctIndex
  };

  if (isEdit) {
    config.quizBank[adminState.qEditIdx] = nextObj;
    adminState.qEditIdx = null;
  } else {
    config.quizBank.push(nextObj);
  }
  adminState.qCls = cls;
  persist(isEdit ? 'Soal materi diperbarui' : 'Soal materi ditambahkan').then(() => openAdminTab('soal'));
}

export function bulkQuizSoal() {
  const cls = $('q-cls').value;
  const bab = String(parseInt($('q-bab').value, 10) || 1);
  let n = 0;
  config.quizBank = config.quizBank || [];

  $('q-bulk')
    .value.split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .forEach((line, idx) => {
      const parts = line.split('|').map(s => s.trim());
      if (parts.length < 5) return;
      const [topic, arab, question, optsRaw, ansRaw] = parts;
      const options = optsRaw.split(';').map(s => s.trim()).filter(Boolean);
      const correctIndex = Math.max(0, Math.min(3, (parseInt(ansRaw, 10) || 1) - 1));
      const check = validateQuizInput({ question, options, correctIndex });
      if (check.ok) {
        config.quizBank.push({
          id: 'qb-' + Date.now() + '-' + idx,
          cls,
          bab,
          topic: topic || 'Materi',
          arab,
          question: check.data.question,
          options: check.data.options,
          correctIndex: check.data.correctIndex
        });
        n++;
      }
    });

  if (!n) {
    toast('Format belum sesuai: Topik | Arab | Pertanyaan | A;B;C;D | 1', 'err');
    return;
  }
  adminState.qCls = cls;
  persist(n + ' soal materi ditambahkan').then(() => openAdminTab('soal'));
}

export function delQuizSoal(i) {
  if (!Array.isArray(config.quizBank) || !config.quizBank[i]) return;
  config.quizBank.splice(i, 1);
  if (adminState.qEditIdx === i) adminState.qEditIdx = null;
  else if (adminState.qEditIdx !== null && adminState.qEditIdx > i) adminState.qEditIdx -= 1;
  persist('Soal materi dihapus').then(() => openAdminTab('soal'));
}

export function saveSpinnerPreset() {
  ['7', '8', '9'].forEach(c => {
    config.spinner[c] = $('sp-' + c).value.trim();
  });
  persist('Preset roda tersimpan');
}

/* ---- 12. Bioskop ---- */
PAGES.bioskop = () =>
  head('🎬', 'Galeri Bioskop Mini', 'Tempel link video YouTube lengkap dengan kategori dan ringkasan belajar untuk halaman Bioskop Mini.') +
  `<div class="adm-card"><h4>Tambah video</h4>
    <div class="r3">
      <input class="adm-in" id="vd-title" placeholder="Judul video">
      <input class="adm-in" id="vd-url" placeholder="Link YouTube">
      <select class="adm-in" id="vd-cat">
        <option value="Lagu Arab">Lagu Arab</option>
        <option value="Kartun Hiwar">Kartun Hiwar</option>
        <option value="Materi Kelas">Materi Kelas</option>
      </select>
      <select class="adm-in" id="vd-cls">${clsOptions('all', true)}</select>
      <input class="adm-in" id="vd-desc" style="grid-column:span 2" placeholder="Ringkasan materi video (opsional)">
    </div>
    <button type="button" class="adm-btn green" onclick="window.app.addVideo()">+ Tambah Video</button>
  </div>` +
  `<div class="adm-card" style="padding:0;overflow:hidden">
    <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Judul &amp; Kategori</th><th>Link</th><th>Aksi</th></tr></thead><tbody>
    ${
      config.videos
        .map(
          (v, i) =>
            `<tr><td><b>${esc(v.title)}</b><div style="font-size:11px;color:#94a3b8">${esc(v.category || 'Materi Kelas')} · ${v.cls && v.cls !== 'all' ? 'Kelas ' + esc(v.cls) : 'Semua Kelas'}</div></td><td style="color:#94a3b8;word-break:break-all">${esc(v.url)}</td><td><button type="button" class="lnk" onclick="window.app.delVideo(${i})">Hapus</button></td></tr>`
        )
        .join('') || '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:24px">Belum ada video.</td></tr>'
    }</tbody></table></div>
  </div>`;

export function addVideo() {
  const t = $('vd-title').value.trim();
  const u = $('vd-url').value.trim();
  const category = ($('vd-cat')?.value || 'Materi Kelas').trim();
  const cls = $('vd-cls')?.value || 'all';
  const desc = ($('vd-desc')?.value || '').trim();
  if (!t || !u) {
    toast('Isi judul dan link video', 'err');
    return;
  }
  if (!ytId(u)) toast('Link belum dikenali sebagai YouTube — video akan tampil sebagai tombol', '');
  config.videos.push({ title: t, url: u, category, cls, desc });
  persist('Video ditambahkan').then(() => openAdminTab('bioskop'));
}

export function delVideo(i) {
  config.videos.splice(i, 1);
  persist('Video dihapus').then(() => openAdminTab('bioskop'));
}

/* ---- 13. Rekap KKM & Ekspor CSV ---- */
PAGES.evaluasi = async () => {
  await loadAdminStudents();
  return (
    head('📈', 'Rekap KKM & Analisis Kelas', 'Rekap otomatis ketuntasan santri per kelas atau per rombel (7A, 7B, dst.) dan ekspor laporan CSV/Excel.') +
    `<div class="adm-card"><div class="r3" style="margin-bottom:0;align-items:end">
      <div><label class="adm-lbl">Kelas / Rombel</label><select class="adm-in" id="e-cls" onchange="window.app.renderEvaluasi()">${studentFilterOptions('7', true)}</select></div>
      <div><label class="adm-lbl">Filter Bulan (opsional)</label><input type="month" class="adm-in" id="e-bln" value="" onchange="window.app.renderEvaluasi()"></div>
      <div><label class="adm-lbl">Nilai KKM</label><input type="number" class="adm-in" id="e-kkm" value="75" min="1" max="100" oninput="window.app.renderEvaluasi()"></div>
      <div><button type="button" class="adm-btn green" style="width:100%;justify-content:center" onclick="window.app.downloadGradesCsv()">📥 Unduh Rekap CSV</button></div>
    </div></div><div id="e-out"></div>`
  );
};
PAGE_INIT.evaluasi = () => renderEvaluasi();

export function downloadGradesCsv(clsOverride, kkmOverride) {
  const cls = clsOverride === 'filter' ? adminState.sFilter || 'all' : clsOverride || $('e-cls')?.value || 'all';
  const kkm = kkmOverride || num($('e-kkm')?.value) || 75;
  const csv = buildClassGradesCsv(authState.adminStudents, cls, kkm);
  const { cls: parsedCls, rombel } = parseClassFilterValue(cls);
  const label = parsedCls === 'all' ? 'semua-kelas' : `kelas-${parsedCls}${rombel ? rombel.toLowerCase().replace(/[^a-z0-9]/g, '') : ''}`;
  downloadTextFile(`rekap-nilai-${label}-${today()}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8;');
  toast('File CSV rekap nilai diunduh', 'ok');
}

export function renderEvaluasi() {
  const out = $('e-out');
  if (!out) return;
  const c = $('e-cls').value;
  const clsLabel = formatClassFilterTitle(c);
  const bln = $('e-bln').value;
  const kkm = Math.max(1, num($('e-kkm').value) || 75);
  const { rows, scoredCount, belowCount, classAvg, highest } = computeClassEval(
    authState.adminStudents,
    c,
    bln,
    kkm
  );

  const passedList = rows.filter(r => r.avg !== null && r.avg >= kkm);
  const remedialList = rows.filter(r => r.avg !== null && r.avg < kkm);
  const passedPct = scoredCount ? Math.round((passedList.length / scoredCount) * 100) : 0;

  out.innerHTML =
    `<div class="kpi">
      <div><b>${rows.length}</b><span>Total Santri (${esc(clsLabel)})</span></div>
      <div><b>${scoredCount ? classAvg.toFixed(1) : '-'}</b><span>Rata-rata</span></div>
      <div><b>${scoredCount ? passedPct + '%' : '-'}</b><span>Tuntas KKM (${passedList.length}/${scoredCount})</span></div>
      <div><b>${belowCount}</b><span>Perlu Pengayaan (&lt; ${kkm})</span></div>
    </div>` +
    `<div class="adm-cls-grid" style="margin-bottom:18px">
      <div class="adm-card" style="margin-bottom:0">
        <h4>✅ Santri Tuntas KKM (${passedList.length})</h4>
        <div class="adm-chip-row">
          ${passedList.length ? passedList.map(r => `<span class="adm-chip-ok">${esc(r.name)} (${esc(formatStudentClassLabel(r.cls, r.rombel))}) · ${r.avg.toFixed(1)}</span>`).join('') : '<span style="color:#94a3b8;font-size:13px">Belum ada data tuntas.</span>'}
        </div>
      </div>
      <div class="adm-card" style="margin-bottom:0">
        <h4>⚠️ Perlu Pengayaan (${remedialList.length})</h4>
        <div class="adm-chip-row">
          ${remedialList.length ? remedialList.map(r => `<span class="adm-chip-warn">${esc(r.name)} (${esc(formatStudentClassLabel(r.cls, r.rombel))}) · ${r.avg.toFixed(1)}</span>`).join('') : '<span style="color:#94a3b8;font-size:13px">Tidak ada santri di bawah KKM.</span>'}
        </div>
      </div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden"><div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Nama Santri</th><th>Kelas / Rombel</th><th>Jumlah Nilai</th><th>Rata-rata</th><th>Status KKM</th></tr></thead><tbody>
    ${
      rows
        .map(
          r =>
            `<tr><td>${esc(r.name)}</td><td>${esc(formatStudentClassLabel(r.cls, r.rombel))}</td><td>${r.n}</td><td class="k">${r.avg === null ? '-' : r.avg.toFixed(1)}</td><td>${
              r.avg === null
                ? '<span style="color:#94a3b8">Belum ada nilai</span>'
                : r.avg >= kkm
                ? '<span style="color:#86efac;font-weight:700">Tuntas</span>'
                : '<span style="color:#fda4af;font-weight:700">Perlu Pengayaan</span>'
            }</td></tr>`
        )
        .join('') || '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px">Belum ada data siswa untuk kelas ini.</td></tr>'
    }</tbody></table></div>${highest ? `<div style="padding:12px 16px;font-size:12.5px;color:#94a3b8;border-top:1px solid #1b2744">Nilai rata-rata tertinggi: <b style="color:#fbbf24">${highest.toFixed(1)}</b></div>` : ''}</div>`;
}

/* ---- 14. Kelola Akses Gmail (Khusus Pemilik Penuh) ---- */
PAGES.akses = async () => {
  if (!sessionState.perms?.canManageAccessGrants) {
    return '<div class="adm-warn">Menu ini hanya tersedia untuk Pemilik Penuh.</div>';
  }
  const [grants, users] = await Promise.all([DB.listAccessGrants(), DB.listUserProfiles()]);
  authState.adminGrants = grants || [];
  authState.adminUsers = users || [];

  const activeLicensedCount = authState.adminGrants.filter(g => g.status === 'active' && g.role === 'licensed').length;
  const activeOwnerCount = authState.adminGrants.filter(g => g.status === 'active' && g.role === 'owner').length + 1;
  const grantEmailSet = new Set(authState.adminGrants.map(g => normalizeGmail(g.email)));
  const freeExplorers = authState.adminUsers.filter(u => {
    const em = normalizeGmail(u.email);
    return em && em !== OWNER_BOOTSTRAP_EMAIL && !grantEmailSet.has(em);
  });

  return (
    head('🔑', 'Kelola Akses Akun Google (Gmail)', 'Tambahkan, tangguhkan, atau hapus akun Gmail yang diberi izin masuk sebagai Akun Berizin atau Co-Owner.') +
    `<div class="kpi">
      <div><b>${authState.adminGrants.length}</b><span>Gmail Terdaftar</span></div>
      <div><b>${activeLicensedCount}</b><span>Akun Berizin Aktif</span></div>
      <div><b>${activeOwnerCount}</b><span>Pemilik Penuh</span></div>
      <div><b>${freeExplorers.length}</b><span>Penjelajah Gratis Tercatat</span></div>
    </div>` +
    `<div class="adm-ok">
      <b>Pemilik Utama Permanen:</b> <code>${esc(OWNER_BOOTSTRAP_EMAIL)}</code> · Memiliki akses penuh termasuk mengelola daftar Gmail ini dan mengekspor paket white-label.
    </div>` +
    `<div class="adm-card">
      <h4>Tambah atau Perbarui Izin Gmail</h4>
      <div class="r3">
        <div>
          <label class="adm-lbl">Alamat Gmail Google *</label>
          <input type="email" class="adm-in" id="ag-email" placeholder="contoh: kepalasekolah@gmail.com">
        </div>
        <div>
          <label class="adm-lbl">Nama Guru / Lembaga</label>
          <input class="adm-in" id="ag-name" placeholder="Contoh: Ust. Ahmad · MTs Al-Hikmah">
        </div>
        <div>
          <label class="adm-lbl">Tingkat Akses</label>
          <select class="adm-in" id="ag-role">
            <option value="licensed">Bagian 2 · Akun Berizin (Kelola LMS tanpa Ekspor Paket &amp; Kelola Gmail)</option>
            <option value="owner">Bagian 1 · Pemilik Penuh (Full Akses Semua Fitur)</option>
          </select>
        </div>
        <div>
          <label class="adm-lbl">Status Izin</label>
          <select class="adm-in" id="ag-status">
            <option value="active">Aktif (Boleh Masuk Dapur Admin)</option>
            <option value="suspended">Ditangguhkan (Turun ke Penjelajah Gratis)</option>
          </select>
        </div>
        <div style="grid-column:span 2">
          <label class="adm-lbl">Catatan Lisensi (opsional)</label>
          <input class="adm-in" id="ag-note" placeholder="Contoh: Paket Sekolah 2026/2027">
        </div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="adm-btn green" onclick="window.app.saveAccessGrantForm()">+ Simpan Akses Gmail</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.clearAccessGrantForm()">Kosongkan Form</button>
      </div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px 18px 8px"><h4 style="margin:0">Daftar Gmail Berizin (${authState.adminGrants.length})</h4></div>
      <div style="overflow-x:auto"><table class="adm-tbl">
        <thead><tr><th>Email Gmail</th><th>Nama / Lembaga</th><th>Tingkat</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>
          ${
            authState.adminGrants.length
              ? authState.adminGrants
                  .map(g => {
                    const isAct = g.status === 'active';
                    const roleLbl = g.role === 'owner' ? '👑 Pemilik Penuh' : '🏫 Akun Berizin';
                    return `<tr>
                      <td class="k">${esc(g.email)}${g.note ? `<div style="font-size:11px;color:#94a3b8;font-family:inherit">${esc(g.note)}</div>` : ''}</td>
                      <td>${esc(g.displayName || '-')}</td>
                      <td>${roleLbl}</td>
                      <td>${isAct ? '<span style="color:#86efac;font-weight:700">Aktif</span>' : '<span style="color:#fda4af;font-weight:700">Ditangguhkan</span>'}</td>
                      <td>
                        <div class="adm-row-actions">
                          <button type="button" class="lnk y" onclick="window.app.editAccessGrant('${esc(g.id)}')">Edit</button>
                          <button type="button" class="lnk y" onclick="window.app.toggleAccessGrantStatus('${esc(g.id)}')">${isAct ? 'Tangguhkan' : 'Aktifkan'}</button>
                          <button type="button" class="lnk" onclick="window.app.delAccessGrant('${esc(g.id)}')">Hapus</button>
                        </div>
                      </td>
                    </tr>`;
                  })
                  .join('')
              : '<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:24px">Belum ada Gmail tambahan. Tambahkan di form atas untuk memberi izin ke pengajar/pembeli LMS.</td></tr>'
          }
        </tbody>
      </table></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px 18px 8px">
        <h4 style="margin:0 0 4px">Riwayat Gmail Penjelajah Gratis (${freeExplorers.length})</h4>
        <p style="margin:0;color:#94a3b8;font-size:12.5px">Akun Google yang sudah login melihat demo gratis. Klik tombol di kanan untuk langsung mengangkatnya menjadi Akun Berizin.</p>
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl">
        <thead><tr><th>Email Gmail</th><th>Nama Tampilan Google</th><th>Aksi Cepat</th></tr></thead>
        <tbody>
          ${
            freeExplorers.length
              ? freeExplorers
                  .map(
                    u => `<tr>
                      <td class="k">${esc(u.email)}</td>
                      <td>${esc(u.displayName || '-')}</td>
                      <td><button type="button" class="adm-btn green sm" onclick="window.app.quickGrantGmail('${esc(
                        String(u.email || '').replace(/'/g, "\\'")
                      )}','${esc(String(u.displayName || '').replace(/'/g, "\\'"))}')">+ Beri Akses Berizin</button></td>
                    </tr>`
                  )
                  .join('')
              : '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:20px">Belum ada penjelajah gratis lainnya yang login.</td></tr>'
          }
        </tbody>
      </table></div>
    </div>`
  );
};

export function clearAccessGrantForm() {
  if ($('ag-email')) {
    $('ag-email').value = '';
    $('ag-email').readOnly = false;
  }
  if ($('ag-name')) $('ag-name').value = '';
  if ($('ag-role')) $('ag-role').value = 'licensed';
  if ($('ag-status')) $('ag-status').value = 'active';
  if ($('ag-note')) $('ag-note').value = '';
}

export function editAccessGrant(id) {
  const g = (authState.adminGrants || []).find(x => x.id === id);
  if (!g) return;
  if ($('ag-email')) {
    $('ag-email').value = g.email || '';
    $('ag-email').readOnly = true;
  }
  if ($('ag-name')) $('ag-name').value = g.displayName || '';
  if ($('ag-role')) $('ag-role').value = g.role === 'owner' ? 'owner' : 'licensed';
  if ($('ag-status')) $('ag-status').value = g.status === 'suspended' ? 'suspended' : 'active';
  if ($('ag-note')) $('ag-note').value = g.note || '';
  $('ag-name')?.focus();
}

export async function saveAccessGrantForm() {
  if (!sessionState.perms?.canManageAccessGrants) return toast('Khusus Pemilik Penuh.', 'err');
  const email = $('ag-email')?.value || '';
  const displayName = $('ag-name')?.value || '';
  const role = $('ag-role')?.value || 'licensed';
  const status = $('ag-status')?.value || 'active';
  const note = $('ag-note')?.value || '';
  try {
    await DB.saveAccessGrant({ email, displayName, role, status, note });
    toast('Akses Gmail berhasil disimpan', 'ok');
    clearAccessGrantForm();
    openAdminTab('akses');
  } catch (e) {
    console.error(e);
    toast(e.message || 'Gagal menyimpan akses Gmail', 'err');
  }
}

export async function toggleAccessGrantStatus(id) {
  if (!sessionState.perms?.canManageAccessGrants) return;
  const g = (authState.adminGrants || []).find(x => x.id === id);
  if (!g) return;
  const nextStatus = g.status === 'active' ? 'suspended' : 'active';
  try {
    await DB.saveAccessGrant({
      email: g.email,
      displayName: g.displayName || '',
      role: g.role || 'licensed',
      status: nextStatus,
      note: g.note || ''
    });
    toast(nextStatus === 'active' ? 'Akses Gmail diaktifkan kembali' : 'Akses Gmail ditangguhkan', 'ok');
    openAdminTab('akses');
  } catch (e) {
    console.error(e);
    toast(e.message || 'Gagal memperbarui status', 'err');
  }
}

export async function quickGrantGmail(email, displayName) {
  if (!sessionState.perms?.canManageAccessGrants) return;
  const ok = await confirmDialog(`Berikan akses Klien Berizin kepada ${email}?`, 'Beri Akses');
  if (!ok) return;
  try {
    await DB.saveAccessGrant({
      email,
      displayName,
      role: 'licensed',
      status: 'active',
      note: 'Diberi izin via Riwayat Login'
    });
    toast(`${email} kini menjadi Akun Berizin`, 'ok');
    openAdminTab('akses');
  } catch (e) {
    console.error(e);
    toast(e.message || 'Gagal memberi akses', 'err');
  }
}

export async function delAccessGrant(id) {
  if (!sessionState.perms?.canManageAccessGrants) return;
  const g = (authState.adminGrants || []).find(x => x.id === id);
  if (!g) return;
  const ok = await confirmDialog(`Hapus izin ${g.email}? Akun tersebut akan otomatis kembali ke Mode Penjelajah Gratis.`, 'Hapus Izin');
  if (!ok) return;
  try {
    await DB.deleteAccessGrant(id);
    toast('Izin Gmail dihapus');
    openAdminTab('akses');
  } catch (e) {
    console.error(e);
    toast(e.message || 'Gagal menghapus izin', 'err');
  }
}

/* ---- 15. Cadangan Data & Paket White-Label (Khusus Pemilik Penuh) ---- */
PAGES.cadangan = async () => {
  if (!sessionState.perms?.canManageBackupsAndPackages) {
    return '<div class="adm-warn">Menu Cadangan &amp; Paket hanya tersedia untuk Pemilik Penuh.</div>';
  }
  await loadAdminStudents();
  const stats = computeAdminOverviewStats(config, authState.adminStudents);
  const wl = computeWhiteLabelReadiness(config);

  return (
    head('💾', 'Cadangan Data & Paket Sekolah', 'Ekspor seluruh pengaturan, kurikulum, mufrodat, soal, dan nilai siswa ke file JSON, atau pulihkan dari cadangan.') +
    `<div class="adm-card">
      <h4>Ekspor &amp; Pemulihan Data Lengkap (.json)</h4>
      <p style="margin:0 0 14px;color:#94a3b8;font-size:13.5px;line-height:1.6">
        Cadangan mencakup <b>${stats.totalBabs} Bab</b>, <b>${stats.totalMufrodat} Mufrodat</b>, <b>${stats.totalQuiz} Soal Materi</b>, dan <b>${stats.totalStudents} Data Santri</b> beserta riwayat nilainya.
      </p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <button type="button" class="adm-btn green" onclick="window.app.exportAdminBackup()">⬇️ Unduh Cadangan (.json)</button>
        <label class="adm-btn ghost" style="cursor:pointer">
          ⬆️ Pulihkan dari File (.json)
          <input type="file" accept=".json,application/json" style="display:none" onchange="window.app.importAdminBackup(this)">
        </label>
      </div>
    </div>` +
    `<div class="adm-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
        <h4 style="margin:0">Paket Template Jual &amp; Distribusi Sekolah (White-Label)</h4>
        <span class="adm-badge">${wl.readyCount} / ${wl.totalCount} Siap Pasang</span>
      </div>
      <p style="margin:0 0 12px;color:#94a3b8;font-size:13.5px;line-height:1.6">
        Siapkan aplikasi kosong siap pakai untuk sekolah pembeli (mempertahankan branding, logo &amp; kontak sekolah, mengosongkan data demo &amp; siswa), atau unduh langsung file Paket Sekolah Siap Pasang.
      </p>
      <div class="adm-wl-checks">
        ${wl.checks
          .map(
            c => `<div class="adm-wl-item ${c.ok ? 'is-ok' : 'is-miss'}">
              <span>${c.ok ? '✅' : '⏳'}</span>
              <div>
                <b>${esc(c.label)}</b>
                ${c.ok ? '' : `<small>${esc(c.hint)}</small>`}
              </div>
            </div>`
          )
          .join('')}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px">
        <button type="button" class="adm-btn green" onclick="window.app.downloadWhiteLabelPackage()">📦 Unduh Paket Sekolah Siap Pasang (.json)</button>
        <button type="button" class="adm-btn" onclick="window.app.applyCleanStarterTemplate()">🧹 Terapkan Template Bersih (Sekolah Baru)</button>
        <button type="button" class="adm-btn ghost" onclick="window.app.restoreDemoTemplate()">✨ Isi Data Contoh Demo</button>
      </div>
    </div>` +
    `<div class="adm-card">
      <h4>Keamanan Akun Google</h4>
      <p style="margin:0;color:#94a3b8;font-size:13.5px;line-height:1.6">
        LMS dilindungi autentikasi wajib Google (Gmail) &amp; aturan hak akses 3 tingkat di Firebase. Gunakan menu <b>🔑 Kelola Akses Gmail</b> untuk menambah atau mencabut izin pengguna kapan saja.
      </p>
    </div>`
  );
};

export async function exportAdminBackup() {
  if (!sessionState.perms?.canManageBackupsAndPackages) return toast('Fitur cadangan khusus Pemilik Penuh.', 'err');
  await loadAdminStudents();
  const payload = {
    app: 'baitul-arabiyyah-mimha',
    exportedAt: new Date().toISOString(),
    config: clone(config),
    students: clone(authState.adminStudents)
  };
  downloadTextFile(`cadangan-mimha-${today()}.json`, JSON.stringify(payload, null, 2), 'application/json');
  toast('File cadangan lengkap berhasil diunduh', 'ok');
}

export function importAdminBackup(inputEl) {
  if (!sessionState.perms?.canManageBackupsAndPackages) {
    if (inputEl) inputEl.value = '';
    return toast('Fitur pemulihan cadangan khusus Pemilik Penuh.', 'err');
  }
  const file = inputEl?.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    const parsed = safeParse(String(reader.result || ''));
    const check = validateBackupPayload(parsed);
    if (!check.ok) {
      toast(check.error, 'err');
      inputEl.value = '';
      return;
    }
    const ok = await confirmDialog(
      `Pulihkan cadangan ini? ${check.config ? 'Konfigurasi, bab, mufrodat & soal' : ''} ${check.studentCount ? `dan ${check.studentCount} data siswa` : ''} akan diperbarui.`,
      'Pulihkan Data'
    );
    if (!ok) {
      inputEl.value = '';
      return;
    }
    try {
      if (check.config) {
        setConfig(check.config);
        await DB.saveConfig(check.config);
      }
      for (const st of Object.values(check.students)) {
        await DB.saveStudent(st);
        authState.adminStudents[st.nisn] = st;
      }
      if (refreshPublicFn) refreshPublicFn();
      toast('Data cadangan berhasil dipulihkan', 'ok');
      openAdminTab('cadangan');
    } catch (e) {
      console.error(e);
      toast('Gagal memulihkan cadangan: ' + (e.code || e.message), 'err');
    } finally {
      inputEl.value = '';
    }
  };
  reader.readAsText(file);
}

export async function applyCleanStarterTemplate() {
  if (!sessionState.perms?.canManageBackupsAndPackages) return toast('Fitur template khusus Pemilik Penuh.', 'err');
  const ok = await confirmDialog(
    'Kosongkan materi contoh, mufrodat, video, dan bank soal menjadi template bersih untuk sekolah baru? (Branding & logo tetap dipertahankan.)',
    'Siapkan Template Bersih'
  );
  if (!ok) return;
  const starter = createCleanStarterConfig(config);
  setConfig(starter);
  if (await persist('Template bersih sekolah baru siap digunakan')) {
    openAdminTab('cadangan');
  }
}

export function downloadWhiteLabelPackage() {
  if (!sessionState.perms?.canManageBackupsAndPackages) return toast('Fitur ekspor paket khusus Pemilik Penuh.', 'err');
  const pkg = buildWhiteLabelStarterPackage(config);
  const slug =
    String(config.title || 'sekolah')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'sekolah';
  downloadTextFile(`paket-sekolah-${slug}-${today()}.json`, JSON.stringify(pkg, null, 2), 'application/json');
  toast('Paket sekolah siap pasang berhasil diunduh', 'ok');
}

export async function restoreDemoTemplate() {
  if (!sessionState.perms?.canManageBackupsAndPackages) return toast('Fitur isi demo khusus Pemilik Penuh.', 'err');
  const ok = await confirmDialog(
    'Isi kembali kurikulum bab, mufrodat, video, dan soal contoh demo? (Data siswa TIDAK dihapus.)',
    'Isi Data Demo'
  );
  if (!ok) return;
  const demo = clone(DEFAULT_CONFIG);
  demo.title = config.title || DEFAULT_CONFIG.title;
  demo.tagline = config.tagline || DEFAULT_CONFIG.tagline;
  demo.pengampu = config.pengampu || DEFAULT_CONFIG.pengampu;
  demo.role = config.role || DEFAULT_CONFIG.role;
  demo.photo = config.photo || '';
  demo.schoolLogo = config.schoolLogo || '';
  demo.schoolAddress = config.schoolAddress || '';
  demo.schoolContact = config.schoolContact || '';
  demo.defaultTheme = config.defaultTheme || 'sky';
  demo.vendorNote = config.vendorNote || '';
  setConfig(demo);
  if (await persist('Data contoh demo berhasil dimuat')) {
    openAdminTab('cadangan');
  }
}

export function saveLocalAdminPass() {
  toast('Keamanan akun dikelola melalui login Google (Gmail).');
}

export async function resetLocalAdminPass() {
  toast('Keamanan akun dikelola melalui login Google (Gmail).');
}

/* ---- Reset ---- */
export async function resetConfig() {
  if (!sessionState.perms?.canResetConfig) return toast('Reset awal khusus Pemilik Penuh.', 'err');
  const ok = await confirmDialog(
    'Kembalikan semua pengaturan, bab, mufrodat, banner, dan pengumuman ke bawaan? (Data siswa & nilai TIDAK ikut dihapus.)',
    'Reset Pengaturan'
  );
  if (!ok) return;
  setConfig(clone(DEFAULT_CONFIG));
  if (await persist('Dikembalikan ke setelan awal')) openAdminTab(adminState.tab);
}
