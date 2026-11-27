import { computeWheelTarget, esc, num, safeUrl, splitGroups, ytId } from './logic.js';
import { $, ar, beep, confetti, config, fanfare, speak, state, toast } from './state.js';
import { getBabs } from './classroom.js';

/* ===================== MUFRODAT ===================== */
export function babNumsFor(c) {
  const s = new Set();
  getBabs(c).forEach(b => s.add(String(b.no)));
  config.mufrodat.filter(m => m.cls === c).forEach(m => s.add(String(m.bab)));
  return [...s].sort((a, b) => num(a) - num(b));
}

export function babTitle(c, n) {
  const b = (config.bab[c] || []).find(x => String(x.no) === String(n));
  return b && b.judul ? ' — ' + b.judul.split('(')[0].trim() : '';
}

let currentMufrodatList = [];

export function renderMufrodat(c = state.mfCls) {
  const cls = c || state.mfCls || '7';
  state.mfCls = cls;
  ['7', '8', '9'].forEach(x => {
    const btn = $('mf-c-' + x);
    if (btn) btn.classList.toggle('on', x === cls);
  });
  const sel = $('mufrodat-bab-filter');
  const prev = sel.value || 'all';
  const nums = babNumsFor(cls);
  sel.innerHTML =
    '<option value="all">Semua Bab</option>' +
    nums.map(n => `<option value="${esc(n)}">Bab ${esc(n)}${esc(babTitle(cls, n))}</option>`).join('');
  sel.value = nums.includes(prev) ? prev : 'all';

  const q = $('mufrodat-search').value.trim().toLowerCase();
  const list = config.mufrodat.filter(
    m =>
      m.cls === cls &&
      (sel.value === 'all' || String(m.bab) === sel.value) &&
      (!q || m.text.toLowerCase().includes(q) || m.arab.includes(q))
  );
  currentMufrodatList = list;
  $('mufrodat-count').textContent = list.length + ' kata ditemukan';
  $('mufrodat-grid').innerHTML = list.length
    ? list
        .map(
          (m, i) => `
          <div class="mcard">
            <div>
              <div class="ar" style="--fs:1.9rem;font-weight:700;color:var(--p);text-align:left">${esc(ar(m.arab))}</div>
              <div style="font-size:14px;font-weight:700;margin-top:2px">${esc(m.text)}</div>
              <div class="mcard-meta">Kelas ${esc(m.cls)} · Bab ${esc(m.bab)}</div>
            </div>
            <button type="button" class="spk" onclick="window.app.speakIdx(${i})" aria-label="Dengarkan ${esc(m.text)}">
              <i class="fas fa-volume-high"></i>
            </button>
          </div>`
        )
        .join('')
    : '<div class="empty" style="grid-column:1/-1">Belum ada mufrodat untuk pilihan ini.</div>';
}

export function speakIdx(i) {
  if (currentMufrodatList[i]) speak(currentMufrodatList[i].arab);
}

/* ===================== BIOSKOP ===================== */
export function renderBioskop() {
  const g = $('bioskop-grid');
  if (!g) return;
  if (!config.videos.length) {
    g.innerHTML = '<div class="empty" style="grid-column:1/-1">Belum ada video.</div>';
    return;
  }
  g.innerHTML = config.videos
    .map(v => {
      const id = ytId(v.url);
      return `<div class="vcard">
        ${
          id
            ? `<div class="vbox"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${id}" allowfullscreen title="${esc(v.title)}"></iframe></div>`
            : `<div class="vbox" style="display:flex;align-items:center;justify-content:center"><a class="btn" href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">Buka video</a></div>`
        }
        <h3 style="margin:0;font-size:15px">${esc(v.title)}</h3>
      </div>`;
    })
    .join('');
}

/* ===================== RODA ACAK & KELOMPOK ===================== */
let wheelRot = 0;
let spinning = false;
const WHEEL_COLORS = ['#f97316', '#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#ef4444'];

const getNames = () =>
  ($('spinner-input-names')?.value || '')
    .split(/[,\n]/)
    .map(n => n.trim())
    .filter(Boolean);

export function loadSpinnerSource() {
  const s = $('sp-source').value;
  if (s !== 'manual') $('spinner-input-names').value = config.spinner[s] || '';
  drawWheel();
}

export function drawWheel() {
  const cvs = $('wheelCanvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const names = getNames();
  const n = names.length;
  $('sp-count').textContent = n + ' nama';
  ctx.clearRect(0, 0, 360, 360);
  const cx = 180;
  const R = 172;
  if (!n) {
    ctx.beginPath();
    ctx.arc(cx, cx, R, 0, 7);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Isi nama dulu', cx, cx + 5);
    return;
  }
  const arc = (2 * Math.PI) / n;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, cx);
    ctx.arc(cx, cx, R, i * arc, (i + 1) * arc);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cx);
    ctx.rotate(i * arc + arc / 2);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.max(10, Math.min(18, 320 / n)) + 'px "Plus Jakarta Sans", sans-serif';
    const nm = names[i].length > 14 ? names[i].slice(0, 13) + '…' : names[i];
    ctx.shadowColor = 'rgba(0,0,0,.35)';
    ctx.shadowBlur = 3;
    ctx.fillText(nm, R - 14, 0);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cx, 22, 0, 7);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cx, 11, 0, 7);
  ctx.fillStyle = '#f59e0b';
  ctx.fill();
}

export function spinWheel() {
  if (spinning) return;
  const names = getNames();
  const n = names.length;
  if (n < 2) {
    toast('Isi minimal 2 nama ya');
    return;
  }
  spinning = true;
  $('btn-spin').disabled = true;
  $('spinner-winner-result').innerHTML = '';

  const cvs = $('wheelCanvas');
  const seg = 360 / n;
  const w = Math.floor(Math.random() * n);
  const targetRot = computeWheelTarget(wheelRot, w, n, 5 + Math.floor(Math.random() * 3), Math.random() - 0.5);
  const start = wheelRot;
  const delta = targetRot - start;
  const dur = 5000;
  const t0 = performance.now();
  let last = -1;

  (function frame(t) {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 4);
    wheelRot = start + delta * e;
    cvs.style.transform = 'rotate(' + wheelRot + 'deg)';
    const idx = Math.floor((((270 - wheelRot) % 360) + 360) % 360 / seg);
    if (idx !== last) {
      if (last !== -1) beep(500 + 300 * (1 - p), 0.03, 0.04);
      last = idx;
    }
    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      spinning = false;
      $('btn-spin').disabled = false;
      $('spinner-winner-result').innerHTML = '<span class="w">' + esc(names[w]) + '</span>';
      fanfare();
      confetti();
      if ($('sp-remove').checked) {
        names.splice(w, 1);
        $('spinner-input-names').value = names.join(', ');
        setTimeout(drawWheel, 1400);
      }
    }
  })(t0);
}

export function divideGroups() {
  const names = getNames();
  const k = parseInt($('group-divide-count').value, 10);
  const box = $('group-results');
  const btn = $('btn-group');
  if (names.length < k) {
    toast('Jumlah nama harus >= jumlah kelompok');
    return;
  }
  btn.disabled = true;
  const draw = (g, rolling) =>
    g
      .map(
        (m, i) =>
          `<div class="gbox ${rolling ? 'rolling' : ''}" style="animation-delay:${rolling ? 0 : i * 0.16}s">
            <b>${rolling ? '<span class="spinning-ic">🎲</span> ' : ''}Kelompok ${i + 1}</b>
            ${m.map(n => `<span class="gname">${esc(n)}</span>`).join('')}
          </div>`
      )
      .join('');

  let ticks = 0;
  const iv = setInterval(() => {
    box.innerHTML = draw(splitGroups(names, k), true);
    beep(400 + Math.random() * 500, 0.03, 0.035);
    if (++ticks > 20) {
      clearInterval(iv);
      box.innerHTML = draw(splitGroups(names, k), false);
      fanfare();
      confetti();
      btn.disabled = false;
    }
  }, 95);
}
