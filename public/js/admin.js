import {
  ASSET_PATHS,
  DEFAULT_CONFIG,
  clone,
  computeClassEval,
  esc,
  num,
  sanitizeNisn,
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
  setConfig,
  toast,
  today
} from './state.js';
import { babNumsFor } from './tools.js';

let refreshPublicFn = null;
let switchViewFn = null;

export function setAdminCallbacks({ refreshPublic, switchView }) {
  refreshPublicFn = refreshPublic;
  switchViewFn = switchView;
}

export function tryOpenAdmin() {
  if (authState.isAdmin || (USE_FB && fb && fb.auth.currentUser)) {
    authState.isAdmin = true;
    openAdmin();
    return;
  }
  $('input-admin-user').type = USE_FB ? 'email' : 'text';
  $('input-admin-user').placeholder = USE_FB ? 'Email admin' : 'Username (admin)';
  $('input-admin-pass').value = '';
  $('login-note').textContent = USE_FB
    ? 'Login memakai akun admin dari Firebase Authentication.'
    : 'Mode lokal: username admin, password admin.';
  openModal('modal-login-admin');
}

export async function verifyAdminLogin() {
  const u = $('input-admin-user').value.trim();
  const p = $('input-admin-pass').value;
  if (USE_FB) {
    try {
      await fb.signIn(fb.auth, u, p);
      authState.isAdmin = true;
      closeModal('modal-login-admin');
      openAdmin();
    } catch (e) {
      console.error(e);
      toast('Email atau password salah', 'err');
    }
  } else {
    if (u === 'admin' && p === 'admin') {
      authState.isAdmin = true;
      closeModal('modal-login-admin');
      openAdmin();
    } else {
      toast('Kredensial admin salah', 'err');
    }
  }
}

export async function adminLogout() {
  try {
    if (USE_FB && fb) await fb.signOut(fb.auth);
  } catch { /* ignore */ }
  authState.isAdmin = false;
  closeAdmin();
  toast('Kamu sudah keluar dari admin');
}

export function closeAdmin() {
  $('view-admin').classList.remove('open');
  document.body.style.overflow = '';
  if (refreshPublicFn) refreshPublicFn();
}

const ADMIN_MENU = [
  ['branding', '🎨', 'Branding & Profil Ustaz'],
  ['banner', '🖼️', 'Poster & Banner Utama'],
  ['jurnal', '📋', 'Jurnal CP/TP (Pertemuan)'],
  ['pengumuman', '📢', 'Papan Pengumuman'],
  ['siswa', '👥', 'Data Siswa'],
  ['nilai', '💯', 'Input Nilai'],
  ['mufrodat', '📚', 'Bank Mufrodat'],
  ['soal', '📝', 'Bank Soal Materi'],
  ['sandi', '🔑', 'Kata Sandi Kelas'],
  ['spinner', '🎰', 'Preset Roda Spinner'],
  ['bioskop', '🎬', 'Galeri Bioskop Mini'],
  ['evaluasi', '🤖', 'Evaluasi AI Bulanan'],
  ['diskusi', '💬', 'Teman Diskusi AI']
];

export function openAdmin() {
  document.body.style.overflow = 'hidden';
  $('view-admin').classList.add('open');
  $('adm-nav').innerHTML = ADMIN_MENU.map(
    m =>
      `<button type="button" class="nav-btn" data-k="${m[0]}" onclick="window.app.openAdminTab('${m[0]}')"><span>${m[1]}</span>${m[2]}</button>`
  ).join('');
  openAdminTab(adminState.tab);
}

export async function openAdminTab(k) {
  adminState.tab = k;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  const c = $('adm-content');
  c.innerHTML = '<p style="color:#94a3b8">Memuat…</p>';
  try {
    const modeBanner = USE_FB
      ? '<div class="adm-ok">Terhubung ke Firebase — data tersimpan online dan terlihat oleh siswa.</div>'
      : '<div class="adm-warn"><b>Mode lokal:</b> data tersimpan di browser ini (localStorage).</div>';
    c.innerHTML = modeBanner + (await PAGES[k]());
    if (PAGE_INIT[k]) PAGE_INIT[k]();
    c.scrollTop = 0;
  } catch (e) {
    console.error(e);
    c.innerHTML =
      '<div class="adm-warn">Gagal memuat halaman: ' +
      esc(e.code || e.message) +
      (e.code === 'permission-denied' ? '<br>Pastikan sudah login admin dan rules Firestore sudah dipasang.' : '') +
      '</div>';
  }
}

const clsOptions = (sel, all) =>
  (all ? `<option value="all"${sel === 'all' ? ' selected' : ''}>Semua Kelas</option>` : '') +
  ['7', '8', '9']
    .map(c => `<option value="${c}"${String(sel) === c ? ' selected' : ''}>Ruang Kelas ${c}</option>`)
    .join('');

const head = (ico, t, s) => `<h2>${ico} ${t}</h2><div class="adm-sub">${s}</div>`;
const PAGES = {};
const PAGE_INIT = {};

/* ---- Branding ---- */
PAGES.branding = () =>
  head('🎨', 'Branding & Profil Ustaz', 'Atur judul, profil pengampu, dan deskripsi kelas di halaman utama.') +
  `<div class="adm-card">
    <label class="adm-lbl">Judul Website</label><input class="adm-in" id="b-title" value="${esc(config.title)}">
    <label class="adm-lbl">Tagline</label><input class="adm-in" id="b-tag" value="${esc(config.tagline)}">
    <label class="adm-lbl">Nama Pengampu</label><input class="adm-in" id="b-name" value="${esc(config.pengampu)}">
    <label class="adm-lbl">Jabatan / Keterangan Pengampu</label><input class="adm-in" id="b-role" value="${esc(config.role)}">
    <label class="adm-lbl">Link Foto Pengampu (opsional, alamat gambar https://…)</label><input class="adm-in" id="b-photo" value="${esc(config.photo)}" placeholder="Kosongkan untuk memakai inisial nama">
    <label class="adm-lbl">Tentang Website (muncul di pop-up logo)</label><textarea class="adm-in" id="b-about" rows="3">${esc(config.about)}</textarea>
  </div>` +
  `<div class="adm-card"><h4>Deskripsi Kartu Ruang Kelas</h4>${['7', '8', '9']
    .map(c => `<label class="adm-lbl">Kelas ${c}</label><input class="adm-in" id="b-d${c}" value="${esc(config.classDesc[c])}">`)
    .join('')}</div>` +
  `<button type="button" class="adm-btn" onclick="window.app.saveBranding()">Simpan Branding</button>`;

export function saveBranding() {
  config.title = $('b-title').value.trim() || DEFAULT_CONFIG.title;
  config.tagline = $('b-tag').value.trim();
  config.pengampu = $('b-name').value.trim() || DEFAULT_CONFIG.pengampu;
  config.role = $('b-role').value.trim();
  config.photo = $('b-photo').value.trim();
  config.about = $('b-about').value.trim();
  ['7', '8', '9'].forEach(c => {
    config.classDesc[c] = $('b-d' + c).value.trim();
  });
  persist('Branding tersimpan');
}

/* ---- Poster & Banner ---- */
PAGES.banner = () => {
  const list = config.banners || [];
  return (
    head('🖼️', 'Poster & Banner Utama', 'Kelola banner dan poster digital yang tampil di slider halaman utama.') +
    `<div class="adm-card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <div><h4 style="margin-bottom:4px">Studio Poster & Banner Digital</h4><p style="margin:0;color:#94a3b8;font-size:13px">Buat desain poster baru atau unduh PNG lewat ruang studio visual.</p></div>
      <button type="button" class="adm-btn" onclick="window.app.openStudioFromAdmin()">Buka Studio Poster</button>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <table class="adm-tbl">
        <thead><tr><th>Format</th><th>Judul & Arab</th><th>Keterangan</th><th>Aksi</th></tr></thead>
        <tbody>
          ${
            list.length
              ? list
                  .map(
                    (b, i) => `<tr>
                    <td class="k">${esc(b.format || '16:9')}</td>
                    <td><b>${esc(b.title)}</b>${b.arab ? `<div style="font-family:Amiri;font-size:18px;color:#fde68a">${esc(b.arab)}</div>` : ''}</td>
                    <td style="color:#94a3b8">${esc(b.kicker || '-')}</td>
                    <td><button type="button" class="lnk" onclick="window.app.delAdminBanner(${i})">Hapus</button></td>
                  </tr>`
                  )
                  .join('')
              : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada banner.</td></tr>'
          }
        </tbody>
      </table>
    </div>`
  );
};

export function openStudioFromAdmin() {
  closeAdmin();
  if (switchViewFn) switchViewFn('poster');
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

/* ---- Pengumuman ---- */
PAGES.pengumuman = () =>
  head('📢', 'Papan Pengumuman', 'Pengumuman tampil di bagian atas tiap ruang kelas.') +
  `<div class="adm-card">${['7', '8', '9']
    .map(c => `<label class="adm-lbl">Pengumuman Kelas ${c}</label><textarea class="adm-in" id="a-${c}" rows="2">${esc(config.announcements[c])}</textarea>`)
    .join('')}</div>` +
  `<button type="button" class="adm-btn" onclick="window.app.saveAnn()">Simpan Pengumuman</button>`;

export function saveAnn() {
  ['7', '8', '9'].forEach(c => {
    config.announcements[c] = $('a-' + c).value.trim();
  });
  persist('Pengumuman tersimpan');
}

/* ---- Kata sandi kelas ---- */
PAGES.sandi = () =>
  head('🔑', 'Kata Sandi Kelas', 'Tiap kelas punya kata sandi sendiri. Siswa memasukkannya di pop-up sebelum masuk kelas.') +
  `<div class="adm-card">${['7', '8', '9']
    .map(c => `<label class="adm-lbl">Kata sandi Kelas ${c}</label><input class="adm-in" id="pw-${c}" value="${esc(config.classPass[c])}">`)
    .join('')}
    <label class="adm-lbl">Petunjuk (hint) di pop-up</label><input class="adm-in" id="pw-hint" value="${esc(config.passHint)}"></div>` +
  `<button type="button" class="adm-btn" onclick="window.app.savePw()">Simpan Kata Sandi</button>`;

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

/* ---- Jurnal CP/TP ---- */
PAGES.jurnal = () => {
  const c = adminState.jCls;
  const babs = (config.bab[c] = config.bab[c] || []);
  let h =
    head('📋', 'Jurnal CP/TP (Pertemuan)', 'Susun bab, lalu isi tiap pertemuan: topik, alur pembelajaran, slide, LKPD, dan game.') +
    `<div class="adm-card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <select class="adm-in" style="width:auto" onchange="window.app.setAdminJCls(this.value)">${clsOptions(c)}</select>
      <button type="button" class="adm-btn green" onclick="window.app.addBab()">+ Tambah Bab</button>
      <button type="button" class="adm-btn" onclick="window.app.saveJurnal()">Simpan Semua</button>
    </div>`;
  if (!babs.length) h += '<div class="adm-card" style="text-align:center;color:#94a3b8">Belum ada bab. Klik "+ Tambah Bab".</div>';
  babs.forEach((b, bi) => {
    h += `<div class="bab-box">
      <div class="r3">
        <div><label class="adm-lbl">No. Bab</label><input class="adm-in" value="${esc(b.no)}" oninput="window.app.jSet(${bi},-1,'no',this.value)"></div>
        <div style="grid-column:span 2"><label class="adm-lbl">Judul Bab</label><input class="adm-in" value="${esc(b.judul)}" oninput="window.app.jSet(${bi},-1,'judul',this.value)" placeholder="Contoh: Perkenalan (التَّعَارُفُ)"></div>
      </div>
      <label class="adm-lbl">Ringkasan Bab</label><textarea class="adm-in" rows="2" oninput="window.app.jSet(${bi},-1,'desc',this.value)">${esc(b.desc)}</textarea>
      <label class="adm-lbl">Tujuan Pembelajaran (TP)</label><textarea class="adm-in" rows="2" oninput="window.app.jSet(${bi},-1,'tp',this.value)">${esc(b.tp)}</textarea>`;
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
    </div></div>`;
  });
  return h;
};

export function setAdminJCls(v) {
  adminState.jCls = v;
  openAdminTab('jurnal');
}

export function jSet(bi, mi, key, val) {
  const b = config.bab[adminState.jCls][bi];
  if (mi < 0) b[key] = val;
  else b.pertemuan[mi][key] = val;
}

export function addBab() {
  const a = config.bab[adminState.jCls];
  const nx = a.length ? Math.max(...a.map(b => num(b.no))) + 1 : 1;
  a.push({ no: String(nx), judul: '', desc: '', tp: '', pertemuan: [] });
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

/* ---- Data Siswa ---- */
async function loadAdminStudents() {
  authState.adminStudents = await DB.listStudents();
}

PAGES.siswa = async () => {
  await loadAdminStudents();
  return (
    head('👥', 'Master Data Siswa', 'Di sini hanya NISN, nama, dan kelas. Nilai diinput di menu Input Nilai.') +
    `<div class="adm-card"><h4>Tambah / Edit Data Siswa:</h4>
      <div class="r3"><input class="adm-in" id="s-nisn" placeholder="NISN"><input class="adm-in" id="s-name" placeholder="Nama siswa"><select class="adm-in" id="s-cls">${clsOptions('7')}</select></div>
      <button type="button" class="adm-btn green" id="s-btn" onclick="window.app.saveStudentForm()">+ Tambah Data Siswa</button>
      <button type="button" class="adm-btn ghost" onclick="window.app.clearStudentForm()">Kosongkan</button>
    </div>` +
    `<div class="adm-card"><h4>Tempel banyak siswa sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu siswa per baris, format: <b>NISN, Nama</b></p>
      <div class="r3"><select class="adm-in" id="bulk-cls">${clsOptions('7')}</select></div>
      <textarea class="adm-in" id="bulk-txt" rows="4" placeholder="12345, Fulan Ahmad&#10;12346, Aisyah Humaira"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkStudents()">Tambahkan Semua</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;flex-wrap:wrap">
        <select class="adm-in" style="width:auto" id="s-filter" onchange="window.app.setAdminSFilter(this.value)">${clsOptions(adminState.sFilter, true)}</select>
        <input class="adm-in" style="flex:1;min-width:180px" id="s-search" placeholder="Cari nama / NISN…" oninput="window.app.renderStudentTable()">
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>NISN</th><th>Nama Siswa</th><th>Kelas</th><th>Aksi</th></tr></thead><tbody id="s-tbody"></tbody></table></div>
    </div>`
  );
};
PAGE_INIT.siswa = () => renderStudentTable();

export function setAdminSFilter(v) {
  adminState.sFilter = v;
  renderStudentTable();
}

export function renderStudentTable() {
  const q = ($('s-search')?.value || '').toLowerCase();
  const f = adminState.sFilter;
  const rows = Object.values(authState.adminStudents)
    .filter(s => (f === 'all' || String(s.cls) === f) && (!q || s.name.toLowerCase().includes(q) || s.nisn.includes(q)))
    .sort((a, b) => String(a.cls).localeCompare(String(b.cls)) || a.name.localeCompare(b.name));
  $('s-tbody').innerHTML = rows.length
    ? rows
        .map(
          s =>
            `<tr>
              <td class="k">${esc(s.nisn)}</td>
              <td>${esc(s.name)}</td>
              <td>Kelas ${esc(s.cls)}</td>
              <td>
                <button type="button" class="lnk y" onclick="window.app.editStudent('${esc(s.nisn)}')">Edit</button>
                &nbsp;
                <button type="button" class="lnk" onclick="window.app.delStudent('${esc(s.nisn)}')">Hapus</button>
              </td>
            </tr>`
        )
        .join('')
    : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada data siswa.</td></tr>';
}

export function clearStudentForm() {
  $('s-nisn').value = '';
  $('s-name').value = '';
  $('s-nisn').readOnly = false;
  $('s-btn').textContent = '+ Tambah Data Siswa';
}

export function editStudent(n) {
  const s = authState.adminStudents[n];
  $('s-nisn').value = s.nisn;
  $('s-nisn').readOnly = true;
  $('s-name').value = s.name;
  $('s-cls').value = s.cls;
  $('s-btn').textContent = 'Simpan Perubahan';
  $('s-name').focus();
}

export async function saveStudentForm() {
  const nisn = sanitizeNisn($('s-nisn').value);
  const name = $('s-name').value.trim();
  const cls = $('s-cls').value;
  if (!nisn || !name) {
    toast('Lengkapi NISN dan nama dulu', 'err');
    return;
  }
  const old = authState.adminStudents[nisn];
  const st = { nisn, name, cls, nilai: old ? old.nilai || [] : [] };
  try {
    await DB.saveStudent(st);
    authState.adminStudents[nisn] = st;
    toast(old ? 'Data siswa diperbarui' : 'Siswa ditambahkan', 'ok');
    clearStudentForm();
    renderStudentTable();
  } catch (e) {
    console.error(e);
    toast('Gagal menyimpan: ' + (e.code || e.message), 'err');
  }
}

export async function bulkStudents() {
  const cls = $('bulk-cls').value;
  const lines = $('bulk-txt').value.split('\n').map(l => l.trim()).filter(Boolean);
  let ok = 0;
  try {
    for (const l of lines) {
      const i = l.search(/[,;\t]/);
      if (i < 0) continue;
      const nisn = sanitizeNisn(l.slice(0, i));
      const name = l.slice(i + 1).trim();
      if (!nisn || !name) continue;
      const old = authState.adminStudents[nisn];
      const st = { nisn, name, cls, nilai: old ? old.nilai || [] : [] };
      await DB.saveStudent(st);
      authState.adminStudents[nisn] = st;
      ok++;
    }
    toast(ok + ' siswa berhasil ditambahkan', ok ? 'ok' : '');
    $('bulk-txt').value = '';
    renderStudentTable();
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
    renderStudentTable();
    toast('Siswa dihapus');
  } catch (e) {
    toast('Gagal menghapus: ' + (e.code || e.message), 'err');
  }
}

/* ---- Input Nilai ---- */
PAGES.nilai = async () => {
  await loadAdminStudents();
  return (
    head('💯', 'Input Nilai Siswa', 'Pilih kelas, cari siswa lewat nama atau NISN, lalu masukkan nilai beserta keterangannya.') +
    `<div class="adm-card">
      <div class="r3">
        <div><label class="adm-lbl">Kelas</label><select class="adm-in" id="n-cls" onchange="window.app.setAdminNCls(this.value)">${clsOptions(adminState.nCls)}</select></div>
        <div style="grid-column:span 2"><label class="adm-lbl">Cari siswa (nama atau NISN)</label><input class="adm-in" id="n-search" placeholder="Ketik nama atau NISN…" oninput="window.app.renderNilai()"></div>
      </div>
      <div class="adm-pick" id="n-results"></div>
    </div><div id="n-detail"></div>`
  );
};
PAGE_INIT.nilai = () => renderNilai();

export function setAdminNCls(v) {
  adminState.nCls = v;
  adminState.nSel = null;
  renderNilai();
}

export function renderNilai() {
  const q = ($('n-search')?.value || '').toLowerCase();
  const c = adminState.nCls;
  const list = Object.values(authState.adminStudents)
    .filter(s => String(s.cls) === c && (!q || s.name.toLowerCase().includes(q) || s.nisn.includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 60);
  $('n-results').innerHTML = list.length
    ? list
        .map(
          s =>
            `<button type="button" class="${adminState.nSel === s.nisn ? 'on' : ''}" onclick="window.app.selNilai('${esc(s.nisn)}')">${esc(s.name)}<small>${esc(s.nisn)}</small></button>`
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
  const st = authState.adminStudents[adminState.nSel];
  if (!st) {
    d.innerHTML = '';
    return;
  }
  const items = st.nilai || [];
  const avg = items.length ? items.reduce((s, x) => s + num(x.val), 0) / items.length : 0;
  d.innerHTML =
    `<div class="adm-card"><h4>${esc(st.name)} <span style="color:#94a3b8;font-weight:600">· NISN ${esc(st.nisn)} · Kelas ${esc(st.cls)}</span></h4>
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
          ? `<table class="adm-tbl"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Nilai</th><th>Aksi</th></tr></thead><tbody>${items
              .map(
                (x, i) =>
                  `<tr><td>${esc(x.tgl || '-')}</td><td>${esc(x.ket)}</td><td class="k">${esc(x.val)}</td><td><button type="button" class="lnk" onclick="window.app.delNilai(${i})">Hapus</button></td></tr>`
              )
              .reverse()
              .join('')}</tbody></table>`
          : '<span style="color:#94a3b8;font-size:13px">Belum ada nilai.</span>'
      }</div>`;
}

export async function addNilai() {
  const st = authState.adminStudents[adminState.nSel];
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

/* ---- Bank Mufrodat ---- */
PAGES.mufrodat = () => {
  const c = adminState.mCls;
  return (
    head('📚', 'Bank Mufrodat', 'Tambah kosakata per kelas dan bab. Nomor bab bebas, bisa sampai berapa pun.') +
    `<div class="adm-card"><h4>Tambah satu kata</h4>
      <div class="r3">
        <select class="adm-in" id="m-cls">${clsOptions(c)}</select>
        <input class="adm-in" id="m-bab" type="number" min="1" placeholder="Bab ke-" value="1">
        <input class="adm-in" id="m-ar" dir="rtl" placeholder="الكلمة" style="font-family:Amiri;font-size:20px">
        <input class="adm-in" id="m-id" placeholder="Arti Indonesia">
      </div>
      <button type="button" class="adm-btn green" onclick="window.app.addMufrodat()">+ Tambah Kata</button>
    </div>` +
    `<div class="adm-card"><h4>Tempel banyak kata sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu kata per baris, format: <b>العربية = arti</b></p>
      <textarea class="adm-in" id="m-bulk" rows="4" dir="auto" placeholder="مَدْرَسَةٌ = Sekolah&#10;قَلَمٌ = Pulpen"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkMufrodat()">Tambahkan Semua</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;flex-wrap:wrap">
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminMCls(this.value)">${clsOptions(c)}</select>
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminMBab(this.value)"><option value="all">Semua Bab</option>${babNumsFor(c)
          .map(n => `<option value="${esc(n)}"${adminState.mBab === n ? ' selected' : ''}>Bab ${esc(n)}</option>`)
          .join('')}</select>
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Bab</th><th>Arab</th><th>Arti</th><th>Aksi</th></tr></thead><tbody>
      ${
        config.mufrodat
          .map((m, i) => ({ m, i }))
          .filter(o => o.m.cls === c && (adminState.mBab === 'all' || String(o.m.bab) === adminState.mBab))
          .map(
            o =>
              `<tr><td class="k">${esc(o.m.bab)}</td><td style="font-family:Amiri;font-size:20px" dir="rtl">${esc(o.m.arab)}</td><td>${esc(o.m.text)}</td><td><button type="button" class="lnk" onclick="window.app.delMufrodat(${o.i})">Hapus</button></td></tr>`
          )
          .join('') || '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada kata.</td></tr>'
      }</tbody></table></div>
    </div>`
  );
};

export function setAdminMCls(v) {
  adminState.mCls = v;
  adminState.mBab = 'all';
  openAdminTab('mufrodat');
}

export function setAdminMBab(v) {
  adminState.mBab = v;
  openAdminTab('mufrodat');
}

export function addMufrodat() {
  const arb = $('m-ar').value.trim();
  const id = $('m-id').value.trim();
  const bab = String(parseInt($('m-bab').value, 10) || 1);
  const cls = $('m-cls').value;
  if (!arb || !id) {
    toast('Isi kata Arab dan artinya', 'err');
    return;
  }
  config.mufrodat.push({ arab: arb, text: id, cls, bab });
  adminState.mCls = cls;
  persist('Kata ditambahkan').then(() => openAdminTab('mufrodat'));
}

export function bulkMufrodat() {
  const cls = $('m-cls').value;
  const bab = String(parseInt($('m-bab').value, 10) || 1);
  let n = 0;
  $('m-bulk')
    .value.split('\n')
    .forEach(l => {
      const i = l.indexOf('=');
      if (i < 0) return;
      const a = l.slice(0, i).trim();
      const t = l.slice(i + 1).trim();
      if (a && t) {
        config.mufrodat.push({ arab: a, text: t, cls, bab });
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
  config.mufrodat.splice(i, 1);
  persist('Kata dihapus').then(() => openAdminTab('mufrodat'));
}

/* ---- Bank Soal Materi ---- */
PAGES.soal = () => {
  const c = adminState.qCls || '7';
  const list = (config.quizBank || [])
    .map((q, i) => ({ q, i }))
    .filter(o => String(o.q.cls) === String(c));

  return (
    head('📝', 'Bank Soal Materi & Kuis Game', 'Tambahkan soal percakapan, tata bahasa (nahwu/shorof), atau pemahaman teks untuk muncul di game.') +
    `<div class="adm-card"><h4>Tambah 1 Soal Materi</h4>
      <div class="r3">
        <div><label class="adm-lbl">Kelas</label><select class="adm-in" id="q-cls">${clsOptions(c)}</select></div>
        <div><label class="adm-lbl">Bab ke-</label><input class="adm-in" id="q-bab" type="number" min="1" value="1"></div>
        <div><label class="adm-lbl">Topik Materi</label><input class="adm-in" id="q-topic" placeholder="Contoh: Hiwar / Dhomir"></div>
      </div>
      <label class="adm-lbl">Teks / Kalimat Arab (opsional)</label>
      <input class="adm-in" id="q-ar" dir="rtl" placeholder="مَا اسْمُكَ؟" style="font-family:Amiri;font-size:20px">
      <label class="adm-lbl">Pertanyaan Soal</label>
      <input class="adm-in" id="q-text" placeholder="Contoh: Apa arti ungkapan tersebut saat berkenalan?">
      <div class="r3">
        <div><label class="adm-lbl">Pilihan A</label><input class="adm-in" id="q-o0" placeholder="Jawaban A"></div>
        <div><label class="adm-lbl">Pilihan B</label><input class="adm-in" id="q-o1" placeholder="Jawaban B"></div>
        <div><label class="adm-lbl">Pilihan C</label><input class="adm-in" id="q-o2" placeholder="Jawaban C"></div>
        <div><label class="adm-lbl">Pilihan D</label><input class="adm-in" id="q-o3" placeholder="Jawaban D"></div>
        <div><label class="adm-lbl">Jawaban Benar</label>
          <select class="adm-in" id="q-ans">
            <option value="0">Pilihan A</option>
            <option value="1">Pilihan B</option>
            <option value="2">Pilihan C</option>
            <option value="3">Pilihan D</option>
          </select>
        </div>
      </div>
      <div style="margin-top:12px"><button type="button" class="adm-btn green" onclick="window.app.addQuizSoal()">+ Tambah Soal Materi</button></div>
    </div>` +
    `<div class="adm-card"><h4>Tempel Banyak Soal Sekaligus</h4>
      <p style="margin:0 0 10px;color:#94a3b8;font-size:13px">Satu soal per baris, format: <b>Topik | Teks Arab | Pertanyaan | OptA;OptB;OptC;OptD | NoBenar(1-4)</b></p>
      <textarea class="adm-in" id="q-bulk" rows="4" placeholder="Hiwar | كَيْفَ حَالُكَ؟ | Apa arti ungkapan ini? | Apa kabarmu?;Siapa namamu?;Dari mana?;Mau ke mana? | 1"></textarea>
      <div style="margin-top:12px"><button type="button" class="adm-btn" onclick="window.app.bulkQuizSoal()">Tambahkan Semua Soal</button></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden">
      <div style="padding:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <select class="adm-in" style="width:auto" onchange="window.app.setAdminQCls(this.value)">${clsOptions(c)}</select>
        <span style="color:#94a3b8;font-size:13px">Menampilkan ${list.length} soal materi Kelas ${esc(c)}</span>
      </div>
      <div style="overflow-x:auto"><table class="adm-tbl"><thead><tr><th>Bab/Topik</th><th>Soal &amp; Arab</th><th>Jawaban Benar</th><th>Aksi</th></tr></thead><tbody>
      ${
        list.length
          ? list
              .map(
                o => `<tr>
                  <td class="k">Bab ${esc(o.q.bab || '1')}<div style="font-size:11px;color:#94a3b8">${esc(o.q.topic || 'Materi')}</div></td>
                  <td>${o.q.arab ? `<div style="font-family:Amiri;font-size:18px;color:#fde68a" dir="rtl">${esc(o.q.arab)}</div>` : ''}<div>${esc(o.q.question)}</div></td>
                  <td style="color:#86efac;font-weight:700">${esc(o.q.options?.[o.q.correctIndex || 0] || '-')}</td>
                  <td><button type="button" class="lnk" onclick="window.app.delQuizSoal(${o.i})">Hapus</button></td>
                </tr>`
              )
              .join('')
          : '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada soal materi untuk kelas ini.</td></tr>'
      }</tbody></table></div>
    </div>`
  );
};

export function setAdminQCls(v) {
  adminState.qCls = v;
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
  config.quizBank.push({
    id: 'qb-' + Date.now(),
    cls,
    bab,
    topic,
    arab,
    question: check.data.question,
    options: check.data.options,
    correctIndex: check.data.correctIndex
  });
  adminState.qCls = cls;
  persist('Soal materi ditambahkan').then(() => openAdminTab('soal'));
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
  if (!Array.isArray(config.quizBank)) return;
  config.quizBank.splice(i, 1);
  persist('Soal materi dihapus').then(() => openAdminTab('soal'));
}

/* ---- Preset Roda ---- */
PAGES.spinner = () =>
  head('🎰', 'Preset Roda Acak Per Kelas', 'Masukkan daftar nama siswa per kelas (pisahkan dengan koma).') +
  ['7', '8', '9']
    .map(c => `<label class="adm-lbl">Daftar Nama Siswa Kelas ${c}:</label><textarea class="adm-in" id="sp-${c}" rows="3">${esc(config.spinner[c])}</textarea>`)
    .join('') +
  `<div style="margin-top:22px"><button type="button" class="adm-btn" onclick="window.app.saveSpinnerPreset()">Simpan Preset Spinner</button></div>`;

export function saveSpinnerPreset() {
  ['7', '8', '9'].forEach(c => {
    config.spinner[c] = $('sp-' + c).value.trim();
  });
  persist('Preset roda tersimpan');
}

/* ---- Bioskop ---- */
PAGES.bioskop = () =>
  head('🎬', 'Galeri Bioskop Mini', 'Tempel link video YouTube, otomatis tampil sebagai pemutar di halaman Bioskop Mini.') +
  `<div class="adm-card"><h4>Tambah video</h4>
    <div class="r3"><input class="adm-in" id="vd-title" placeholder="Judul video"><input class="adm-in" id="vd-url" placeholder="Link YouTube"></div>
    <button type="button" class="adm-btn green" onclick="window.app.addVideo()">+ Tambah Video</button>
  </div>` +
  `<div class="adm-card" style="padding:0;overflow:hidden">
    <table class="adm-tbl"><thead><tr><th>Judul</th><th>Link</th><th>Aksi</th></tr></thead><tbody>
    ${
      config.videos
        .map(
          (v, i) =>
            `<tr><td>${esc(v.title)}</td><td style="color:#94a3b8;word-break:break-all">${esc(v.url)}</td><td><button type="button" class="lnk" onclick="window.app.delVideo(${i})">Hapus</button></td></tr>`
        )
        .join('') || '<tr><td colspan="3" style="text-align:center;color:#94a3b8;padding:24px">Belum ada video.</td></tr>'
    }</tbody></table>
  </div>`;

export function addVideo() {
  const t = $('vd-title').value.trim();
  const u = $('vd-url').value.trim();
  if (!t || !u) {
    toast('Isi judul dan link video', 'err');
    return;
  }
  if (!ytId(u)) toast('Link belum dikenali sebagai YouTube — video akan tampil sebagai tombol', '');
  config.videos.push({ title: t, url: u });
  persist('Video ditambahkan').then(() => openAdminTab('bioskop'));
}

export function delVideo(i) {
  config.videos.splice(i, 1);
  persist('Video dihapus').then(() => openAdminTab('bioskop'));
}

/* ---- Evaluasi ---- */
PAGES.evaluasi = async () => {
  await loadAdminStudents();
  return (
    head('🤖', 'Evaluasi AI Bulanan', 'Ringkasan nilai otomatis per kelas. Analisis AI akan disambungkan di tahap berikutnya.') +
    `<div class="adm-card"><div class="r3">
      <div><label class="adm-lbl">Kelas</label><select class="adm-in" id="e-cls" onchange="window.app.renderEvaluasi()">${clsOptions('7')}</select></div>
      <div><label class="adm-lbl">Bulan</label><input type="month" class="adm-in" id="e-bln" value="${today().slice(0, 7)}" onchange="window.app.renderEvaluasi()"></div>
      <div><label class="adm-lbl">KKM</label><input type="number" class="adm-in" id="e-kkm" value="75" oninput="window.app.renderEvaluasi()"></div>
    </div></div><div id="e-out"></div>
    <div class="adm-card"><h4>Analisis AI</h4><p style="margin:0;color:#94a3b8;font-size:13.5px;line-height:1.6">Fitur narasi evaluasi otomatis oleh AI (analisis kemajuan, saran remedial/pengayaan) akan ditambahkan setelah website utama selesai.</p></div>`
  );
};
PAGE_INIT.evaluasi = () => renderEvaluasi();

export function renderEvaluasi() {
  const c = $('e-cls').value;
  const bln = $('e-bln').value;
  const kkm = num($('e-kkm').value);
  const { rows, scoredCount, belowCount, classAvg, highest } = computeClassEval(
    authState.adminStudents,
    c,
    bln,
    kkm
  );

  $('e-out').innerHTML =
    `<div class="kpi">
      <div><b>${rows.length}</b><span>Siswa</span></div>
      <div><b>${scoredCount ? classAvg.toFixed(1) : '-'}</b><span>Rata-rata kelas</span></div>
      <div><b>${scoredCount ? highest.toFixed(0) : '-'}</b><span>Tertinggi</span></div>
      <div><b>${belowCount}</b><span>Di bawah KKM</span></div>
    </div>` +
    `<div class="adm-card" style="padding:0;overflow:hidden"><table class="adm-tbl"><thead><tr><th>Nama</th><th>Jml nilai</th><th>Rata-rata</th><th>Status</th></tr></thead><tbody>
    ${
      rows
        .map(
          r =>
            `<tr><td>${esc(r.name)}</td><td>${r.n}</td><td class="k">${r.avg === null ? '-' : r.avg.toFixed(1)}</td><td>${
              r.avg === null
                ? '<span style="color:#94a3b8">Belum ada nilai</span>'
                : r.avg >= kkm
                ? '<span style="color:#86efac">Tuntas</span>'
                : '<span style="color:#fda4af">Perlu remedial</span>'
            }</td></tr>`
        )
        .join('') || '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:24px">Belum ada data siswa.</td></tr>'
    }</tbody></table></div>`;
}

/* ---- Teman Diskusi ---- */
PAGES.diskusi = () =>
  head('💬', 'Teman Diskusi AI', 'Asisten untuk berdiskusi ide pembelajaran. Tampilan sudah siap, koneksi AI menyusul.') +
  `<div class="adm-chat">
    <div class="bub a">Assalamu'alaikum, Ustadz! Mau diskusi materi apa hari ini?</div>
    <div class="bub u">Bantu saya susun alur pembelajaran Bab 1 kelas 7.</div>
    <div class="bub a" style="opacity:.7">… (fitur ini akan aktif setelah AI disambungkan)</div>
  </div>
  <div style="display:flex;gap:10px;margin-top:14px"><input class="adm-in" disabled placeholder="Segera hadir…"><button type="button" class="adm-btn" disabled style="opacity:.5;cursor:not-allowed">Kirim</button></div>`;

/* ---- Reset ---- */
export async function resetConfig() {
  const ok = await confirmDialog(
    'Kembalikan semua pengaturan, bab, mufrodat, banner, dan pengumuman ke bawaan? (Data siswa & nilai TIDAK ikut dihapus.)',
    'Reset Pengaturan'
  );
  if (!ok) return;
  setConfig(clone(DEFAULT_CONFIG));
  if (await persist('Dikembalikan ke setelan awal')) openAdminTab(adminState.tab);
}
