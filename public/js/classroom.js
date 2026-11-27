import { CLASS_THEME, computeStudentStats, esc, num, safeUrl, sanitizeNisn } from './logic.js';
import { $, DB, closeModal, config, openModal, state, toast } from './state.js';

let switchViewFn = null;
export function setClassroomSwitchView(fn) {
  switchViewFn = fn;
}

export const getBabs = c =>
  (config.bab[c] || []).slice().sort((a, b) => num(a.no) - num(b.no));

export function openClassPasswordModal(c) {
  state.passTarget = c;
  $('modal-pass-title').textContent = 'Masuk Ruang Kelas ' + c;
  $('input-class-password').value = '';
  $('pass-hint').textContent = config.passHint || '';
  $('pass-hint').classList.toggle('hidden', !config.passHint);
  openModal('modal-password-class');
  setTimeout(() => $('input-class-password')?.focus(), 100);
}

export function verifyClassPassword() {
  const v = $('input-class-password').value.trim().toLowerCase();
  const real = String(config.classPass[state.passTarget] || '').trim().toLowerCase();
  if (real && v === real) {
    closeModal('modal-password-class');
    openClassroomView(state.passTarget);
  } else {
    toast('Kata sandi yang kamu masukkan salah', 'err');
  }
}

export function openClassroomView(c) {
  state.activeClass = c;
  state.activeBab = 0;
  const t = CLASS_THEME[c];
  const v = $('view-classroom');
  v.style.setProperty('--cp', t.g2);
  v.style.setProperty('--cp2', t.g1);
  v.style.setProperty('--cs', t.sh);
  const h = $('cr-hero');
  h.style.setProperty('--h1', t.gd);
  h.style.setProperty('--h2', t.g2);
  h.style.setProperty('--h3', t.g1);
  $('cr-num').textContent = { '7': '٧', '8': '٨', '9': '٩' }[c];
  $('student-nisn-check').value = '';
  $('student-score-result').classList.add('hidden');
  renderClassroom();
  if (switchViewFn) switchViewFn('classroom');
}

export function renderClassroom() {
  const c = state.activeClass;
  if (!c) return;
  const babs = getBabs(c);
  const mt = babs.reduce((s, b) => s + (b.pertemuan || []).length, 0);
  $('class-title-text').textContent = 'Ruang Kelas ' + c;
  $('cr-stat-bab').textContent = babs.length + ' Bab';
  $('cr-stat-mtg').textContent = mt + ' Pertemuan';
  $('cr-stat-teacher').textContent = config.pengampu;
  $('class-announcement-text').textContent = config.announcements[c] || 'Belum ada pengumuman.';
  if (state.activeBab >= babs.length) state.activeBab = 0;
  $('bab-tabs').innerHTML = babs.length
    ? babs
        .map(
          (b, i) =>
            `<button type="button" class="babchip ${i === state.activeBab ? 'on' : ''}" onclick="window.app.selectBab(${i})">
              <span class="n">${esc(b.no)}</span>
              <span>Bab ${esc(b.no)}<br><small style="font-weight:500;opacity:.85">${esc(
                (b.judul || '').split('(')[0].trim() || 'Tanpa judul'
              )}</small></span>
            </button>`
        )
        .join('')
    : '';
  renderBabPanel();
}

export function selectBab(i) {
  state.activeBab = i;
  renderClassroom();
}

export function renderBabPanel() {
  const babs = getBabs(state.activeClass);
  const p = $('bab-panel');
  if (!babs.length) {
    p.innerHTML = '<div class="empty">Materi untuk kelas ini belum ditambahkan oleh guru.</div>';
    return;
  }
  const b = babs[state.activeBab];
  const mts = (b.pertemuan || []).slice().sort((x, y) => num(x.no) - num(y.no));
  let h = `<div class="babhead">
    <div class="babhead-kicker">Bab ${esc(b.no)}</div>
    <h3>${esc(b.judul)}</h3>
    ${b.desc ? `<div class="babhead-desc">${esc(b.desc)}</div>` : ''}
    ${b.tp ? `<div class="tp"><b>Tujuan Pembelajaran:</b>\n${esc(b.tp)}</div>` : ''}
  </div>`;
  if (!mts.length) h += '<div class="empty">Belum ada pertemuan pada bab ini.</div>';
  mts.forEach((m, i) => {
    const steps = String(m.alur || '')
      .split('\n')
      .map(s => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim())
      .filter(Boolean);
    const sl = safeUrl(m.slide);
    const lk = safeUrl(m.lkpd);
    const gm = safeUrl(m.game);
    h += `<details class="mtg"${i === 0 ? ' open' : ''}>
      <summary>
        <div class="mno">${esc(m.no)}</div>
        <div>
          <div class="mt">Pertemuan ${esc(m.no)}</div>
          <div class="ms">${esc(m.judul || 'Tanpa judul')}</div>
        </div>
        <div class="mi">
          <span class="dot ${sl ? 'on' : ''}" style="${sl ? 'background:#6366f1' : ''}"><i class="fas fa-display"></i></span>
          <span class="dot ${lk ? 'on' : ''}" style="${lk ? 'background:#a855f7' : ''}"><i class="fas fa-pen-to-square"></i></span>
          <span class="dot ${gm ? 'on' : ''}" style="${gm ? 'background:#ec4899' : ''}"><i class="fas fa-gamepad"></i></span>
          <i class="fas fa-chevron-down chev"></i>
        </div>
      </summary>
      <div class="mbody">
        ${m.isi ? `<div class="msec"><h5>Yang dipelajari</h5><p>${esc(m.isi)}</p></div>` : ''}
        ${steps.length ? `<div class="msec"><h5>Alur pembelajaran</h5><ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
        <div class="mres">
          ${
            sl
              ? `<a class="rbtn slide" href="${esc(sl)}" target="_blank" rel="noopener"><i class="fas fa-display"></i><span>Slide Canva<small>Materi presentasi</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-display"></i><span>Slide<small>Belum tersedia</small></span></span>`
          }
          ${
            lk
              ? `<a class="rbtn lkpd" href="${esc(lk)}" target="_blank" rel="noopener"><i class="fas fa-pen-to-square"></i><span>LKPD<small>Lembar kerja</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-pen-to-square"></i><span>LKPD<small>Belum tersedia</small></span></span>`
          }
          ${
            gm
              ? `<a class="rbtn game" href="${esc(gm)}" target="_blank" rel="noopener"><i class="fas fa-gamepad"></i><span>Game<small>${esc(m.gameNote || 'Main sekarang')}</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-gamepad"></i><span>Game<small>Belum tersedia</small></span></span>`
          }
        </div>
      </div>
    </details>`;
  });
  p.innerHTML = h;
}

export async function checkStudentScore() {
  const nisn = sanitizeNisn($('student-nisn-check').value);
  const res = $('student-score-result');
  res.classList.remove('hidden');
  if (!nisn) {
    res.innerHTML = '<div class="empty">Ketik NISN dulu ya.</div>';
    return;
  }
  res.innerHTML = '<div class="empty">Mencari data…</div>';
  try {
    const st = await DB.getStudent(nisn);
    if (st && String(st.cls) === String(state.activeClass)) {
      const items = st.nilai || [];
      const stats = computeStudentStats(st);
      res.innerHTML = `<div class="scorebox">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <div style="font-size:11px;color:var(--muted);font-weight:700">DATA DITEMUKAN</div>
            <div style="font-weight:900;font-size:17px;color:var(--cp)">${esc(st.name)}</div>
          </div>
          ${
            items.length
              ? `<div style="text-align:right">
                  <div style="font-size:11px;color:var(--muted);font-weight:700">RATA-RATA</div>
                  <div style="font-weight:900;font-size:24px;font-variant-numeric:tabular-nums">${stats.avg.toFixed(1)}</div>
                </div>`
              : ''
          }
        </div>
        ${
          items.length
            ? items
                .slice()
                .reverse()
                .map(
                  x =>
                    `<div class="srow">
                      <div><b>${esc(x.ket)}</b><small>${esc(x.tgl || '')}</small></div>
                      <span class="sv ${x.val >= 80 ? 'g' : x.val >= 70 ? 'y' : 'r'}">${esc(x.val)}</span>
                    </div>`
                )
                .join('')
            : '<div class="srow" style="justify-content:center;color:var(--muted)">Belum ada nilai yang diinput guru.</div>'
        }
      </div>`;
    } else {
      res.innerHTML = `<div class="empty" style="color:#dc2626;border-color:#fecaca">NISN tidak ditemukan di Kelas ${esc(state.activeClass)}.</div>`;
    }
  } catch (e) {
    console.error(e);
    res.innerHTML = '<div class="empty" style="color:#dc2626">Gagal mengambil data. Coba lagi nanti.</div>';
  }
}
