import {
  ASSET_PATHS,
  CLASS_THEME,
  esc,
  evaluateStudentPerformance,
  getClassProgressStats,
  getClassroomMufrodat,
  getClassroomQuizPool,
  getMeetingKey,
  getMufrodatKey,
  num,
  safeUrl,
  sanitizeNisn
} from './logic.js';
import {
  $,
  DB,
  ar,
  beep,
  closeModal,
  commitGameRun,
  completedMeetings,
  config,
  fanfare,
  isMeetingCompleted,
  isMufrodatMastered,
  openModal,
  setGameProfilePref,
  speak,
  state,
  toast,
  toggleMasteredMufrodat,
  toggleMeetingCompleted
} from './state.js';

let switchViewFn = null;
export function setClassroomSwitchView(fn) {
  switchViewFn = fn;
}

const crQuizState = {
  cls: null,
  babNo: null,
  status: 'idle', // 'idle' | 'active' | 'done'
  questions: [],
  idx: 0,
  selectedOpt: null,
  correctCount: 0,
  rewardAwarded: null
};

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
  state.crTab = 'materi';
  resetClassroomQuizState();

  const t = CLASS_THEME[c];
  const v = $('view-classroom');
  v.style.setProperty('--cp', t.g2);
  v.style.setProperty('--cp2', t.g1);
  v.style.setProperty('--cs', t.sh);
  v.style.setProperty('--cr-bg-img', `url("${ASSET_PATHS.classroomBg}")`);

  const h = $('cr-hero');
  h.style.setProperty('--h1', t.gd);
  h.style.setProperty('--h2', t.g2);
  h.style.setProperty('--h3', t.g1);
  const bgEl = h.querySelector('.cr-hero-bg');
  if (bgEl) bgEl.style.backgroundImage = `url("${ASSET_PATHS.classroomBg}")`;

  $('cr-num').textContent = { '7': '٧', '8': '٨', '9': '٩' }[c];
  $('student-nisn-check').value = '';
  $('student-score-result').classList.add('hidden');
  $('student-score-result').innerHTML = '';

  renderClassroom();
  if (switchViewFn) switchViewFn('classroom');
}

function resetClassroomQuizState() {
  crQuizState.cls = state.activeClass;
  crQuizState.babNo = null;
  crQuizState.status = 'idle';
  crQuizState.questions = [];
  crQuizState.idx = 0;
  crQuizState.selectedOpt = null;
  crQuizState.correctCount = 0;
  crQuizState.rewardAwarded = null;
}

export function setClassroomTab(tab) {
  const allowed = ['materi', 'mufrodat', 'kuis', 'nilai'];
  state.crTab = allowed.includes(tab) ? tab : 'materi';

  document.querySelectorAll('.cr-subtab').forEach(btn => {
    const on = btn.dataset.crtab === state.crTab;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  allowed.forEach(k => {
    const pane = $('cr-pane-' + k);
    if (pane) pane.classList.toggle('hidden', k !== state.crTab);
  });

  if (state.crTab === 'materi') renderBabPanel();
  if (state.crTab === 'mufrodat') renderClassroomMufrodatTab();
  if (state.crTab === 'kuis') renderClassroomQuizTab();
  if (state.crTab === 'nilai') renderClassroomProgressSummary();
}

export function renderClassroom() {
  const c = state.activeClass;
  if (!c) return;
  const babs = getBabs(c);
  const progress = getClassProgressStats(babs, c, completedMeetings);

  $('class-title-text').textContent = 'Ruang Kelas ' + c;
  $('cr-stat-bab').textContent = babs.length + ' Bab';
  $('cr-stat-mtg').textContent = progress.totalMeetings + ' Pertemuan';
  $('cr-stat-teacher').textContent = config.pengampu;
  $('class-announcement-text').textContent = config.announcements[c] || 'Belum ada pengumuman.';

  const progLabel = $('cr-progress-label');
  const progFill = $('cr-progress-fill');
  const progWrap = $('cr-progress-bar-wrap');
  if (progLabel) {
    progLabel.textContent = `${progress.completedMeetings} / ${progress.totalMeetings} Pertemuan (${progress.pct}%)`;
  }
  if (progFill) progFill.style.width = progress.pct + '%';
  if (progWrap) progWrap.setAttribute('aria-valuenow', String(progress.pct));

  if (state.activeBab >= babs.length) state.activeBab = 0;
  $('bab-tabs').innerHTML = babs.length
    ? babs
        .map((b, i) => {
          const st = progress.byBab[String(b.no)] || { completed: 0, total: 0 };
          return `<button type="button" class="babchip ${i === state.activeBab ? 'on' : ''}" onclick="window.app.selectBab(${i})">
              <span class="n">${esc(b.no)}</span>
              <span>Bab ${esc(b.no)}<br><small style="font-weight:500;opacity:.88">${esc(
                (b.judul || '').split('(')[0].trim() || 'Tanpa judul'
              )} · ${st.completed}/${st.total}</small></span>
            </button>`;
        })
        .join('')
    : '';

  setClassroomTab(state.crTab || 'materi');
}

export function selectBab(i) {
  state.activeBab = i;
  resetClassroomQuizState();
  renderClassroom();
}

export function toggleClassroomMeetingDone(babNo, mtgNo) {
  const c = state.activeClass;
  if (!c) return;
  const key = getMeetingKey(c, babNo, mtgNo);
  const nowDone = toggleMeetingCompleted(key);
  if (nowDone) {
    beep(880, 0.08, 0.06);
    toast(`Pertemuan ${mtgNo} ditandai selesai dipelajari!`, 'ok');
  } else {
    toast(`Status Pertemuan ${mtgNo} dikembalikan.`);
  }
  renderClassroom();
}

export function launchClassroomGame() {
  const c = state.activeClass || 'all';
  setGameProfilePref({ clsFilter: String(c) });
  toast(`Membuka Desa Hikmah · Mode Soal Kelas ${c}`, 'ok');
  if (switchViewFn) switchViewFn('game', { autostart: true });
}

export function renderBabPanel() {
  const c = state.activeClass;
  const babs = getBabs(c);
  const p = $('bab-panel');
  if (!p) return;
  if (!babs.length) {
    p.innerHTML = '<div class="empty">Materi untuk kelas ini belum ditambahkan oleh guru.</div>';
    return;
  }
  const b = babs[state.activeBab];
  const mts = (b.pertemuan || []).slice().sort((x, y) => num(x.no) - num(y.no));
  const hasKaidah = b.kaidah && (b.kaidah.title || b.kaidah.formula || b.kaidah.notes);

  let h = `<div class="babhead">
    <div class="babhead-top">
      <div>
        <div class="babhead-kicker">Bab ${esc(b.no)} · Kelas ${esc(c)}</div>
        <h3>${esc(b.judul)}</h3>
      </div>
      <button type="button" class="btn-soft-sm" onclick="window.app.setClassroomTab('mufrodat')">
        <i class="fas fa-comments" aria-hidden="true"></i> Lihat Mufrodat &amp; Hiwar
      </button>
    </div>
    ${b.desc ? `<div class="babhead-desc">${esc(b.desc)}</div>` : ''}
    ${b.tp ? `<div class="tp"><b>Tujuan Pembelajaran:</b>\n${esc(b.tp)}</div>` : ''}
  </div>`;

  if (hasKaidah) {
    h += `<div class="card cr-kaidah-card">
      <div class="cr-kaidah-head">
        <div class="cr-kaidah-title">
          <span class="cr-kaidah-ico" aria-hidden="true"><i class="fas fa-compass"></i></span>
          <div>
            <div class="cr-kaidah-kicker">Inti Kaidah Bab Ini (Qawaid)</div>
            <h4>${esc(b.kaidah.title || 'Ringkasan Pola Kalimat')}</h4>
          </div>
        </div>
        ${
          b.kaidah.formula
            ? `<button type="button" class="btn-soft-sm" onclick="window.app.speakClassroomText('${esc(
                String(b.kaidah.formula).replace(/'/g, "\\'")
              )}')">
                <i class="fas fa-volume-high" aria-hidden="true"></i> Dengar Contoh
              </button>`
            : ''
        }
      </div>
      ${b.kaidah.formula ? `<div class="cr-kaidah-formula arabic" dir="rtl">${esc(ar(b.kaidah.formula))}</div>` : ''}
      ${b.kaidah.notes ? `<p class="cr-kaidah-notes">${esc(b.kaidah.notes)}</p>` : ''}
    </div>`;
  }

  if (!mts.length) h += '<div class="empty">Belum ada pertemuan pada bab ini.</div>';
  mts.forEach((m, i) => {
    const steps = String(m.alur || '')
      .split('\n')
      .map(s => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').trim())
      .filter(Boolean);
    const sl = safeUrl(m.slide);
    const lk = safeUrl(m.lkpd);
    const gm = safeUrl(m.game);
    const isDone = isMeetingCompleted(getMeetingKey(c, b.no, m.no));

    h += `<details class="mtg ${isDone ? 'is-done' : ''}"${i === 0 ? ' open' : ''}>
      <summary>
        <div class="mno">${isDone ? '<i class="fas fa-check" aria-hidden="true"></i>' : esc(m.no)}</div>
        <div>
          <div class="mt">Pertemuan ${esc(m.no)}${isDone ? ' · Sudah Dipelajari' : ''}</div>
          <div class="ms">${esc(m.judul || 'Tanpa judul')}</div>
        </div>
        <div class="mi">
          <span class="dot ${sl ? 'on' : ''}" title="Slide" style="${sl ? 'background:#6366f1' : ''}"><i class="fas fa-display" aria-hidden="true"></i></span>
          <span class="dot ${lk ? 'on' : ''}" title="LKPD" style="${lk ? 'background:#a855f7' : ''}"><i class="fas fa-pen-to-square" aria-hidden="true"></i></span>
          <span class="dot ${gm ? 'on' : ''}" title="Game" style="${gm ? 'background:#ec4899' : ''}"><i class="fas fa-gamepad" aria-hidden="true"></i></span>
          <i class="fas fa-chevron-down chev" aria-hidden="true"></i>
        </div>
      </summary>
      <div class="mbody">
        ${m.isi ? `<div class="msec"><h5>Yang dipelajari</h5><p>${esc(m.isi)}</p></div>` : ''}
        ${steps.length ? `<div class="msec"><h5>Alur pembelajaran</h5><ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : ''}
        <div class="mres">
          ${
            sl
              ? `<a class="rbtn slide" href="${esc(sl)}" target="_blank" rel="noopener"><i class="fas fa-display" aria-hidden="true"></i><span>Slide Canva<small>Materi presentasi</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-display" aria-hidden="true"></i><span>Slide<small>Belum tersedia</small></span></span>`
          }
          ${
            lk
              ? `<a class="rbtn lkpd" href="${esc(lk)}" target="_blank" rel="noopener"><i class="fas fa-pen-to-square" aria-hidden="true"></i><span>LKPD<small>Lembar kerja</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-pen-to-square" aria-hidden="true"></i><span>LKPD<small>Belum tersedia</small></span></span>`
          }
          ${
            gm
              ? `<a class="rbtn game" href="${esc(gm)}" target="_blank" rel="noopener"><i class="fas fa-gamepad" aria-hidden="true"></i><span>Game<small>${esc(m.gameNote || 'Main sekarang')}</small></span></a>`
              : `<span class="rbtn off"><i class="fas fa-gamepad" aria-hidden="true"></i><span>Game<small>Belum tersedia</small></span></span>`
          }
        </div>
        <div class="cr-mtg-foot">
          <button type="button" class="cr-mtg-done-btn ${isDone ? 'on' : ''}" onclick="window.app.toggleClassroomMeetingDone('${esc(b.no)}','${esc(m.no)}')">
            <i class="fas ${isDone ? 'fa-circle-check' : 'fa-check'}" aria-hidden="true"></i>
            ${isDone ? 'Sudah Dipelajari (Klik untuk batal)' : 'Tandai Sudah Dipelajari'}
          </button>
        </div>
      </div>
    </details>`;
  });
  p.innerHTML = h;
}

export function speakClassroomText(text) {
  if (!text) return;
  speak(text);
}

export function speakHiwarLine(idx) {
  const babs = getBabs(state.activeClass);
  const b = babs[state.activeBab];
  const line = b?.hiwar?.[idx];
  if (line?.arab) speak(line.arab);
}

export function playAllHiwar() {
  const babs = getBabs(state.activeClass);
  const b = babs[state.activeBab];
  const lines = (b?.hiwar || []).filter(l => l && l.arab);
  if (!lines.length) {
    toast('Belum ada teks hiwar untuk diputar.');
    return;
  }
  const combined = lines.map(l => l.arab).join(' ... ');
  speak(combined);
}

export function toggleClassroomMufrodatMaster(cls, bab, arab) {
  const key = getMufrodatKey({ cls, bab, arab });
  const nowMastered = toggleMasteredMufrodat(key);
  if (nowMastered) beep(920, 0.08, 0.06);
  renderClassroomMufrodatTab();
}

export function openFullMufrodatForClass() {
  const c = state.activeClass || 'all';
  state.mfCls = c;
  if (switchViewFn) switchViewFn('mufrodat');
}

export function renderClassroomMufrodatTab() {
  const c = state.activeClass;
  const container = $('cr-mufrodat-panel');
  if (!container || !c) return;

  const babs = getBabs(c);
  const b = babs[state.activeBab] || null;
  const hiwar = Array.isArray(b?.hiwar) ? b.hiwar.filter(l => l && l.arab) : [];
  const { items: mufList, isFallbackClassPool } = getClassroomMufrodat(config.mufrodat || [], c, b?.no);

  let html = `<div class="card cr-hiwar-card">
    <div class="cr-section-head">
      <div>
        <div class="cr-kaidah-kicker">Latihan Percakapan · ${b ? 'Bab ' + esc(b.no) : 'Kelas ' + esc(c)}</div>
        <h3 style="margin:2px 0 0;font-size:18px;font-weight:800">Hiwar (Percakapan Singkat)</h3>
      </div>
      ${
        hiwar.length
          ? `<button type="button" class="btn-soft-sm" onclick="window.app.playAllHiwar()">
              <i class="fas fa-play" aria-hidden="true"></i> Putar Semua Dialog
            </button>`
          : ''
      }
    </div>`;

  if (hiwar.length) {
    html += `<div class="cr-hiwar-list">` +
      hiwar
        .map(
          (line, idx) => `<div class="cr-hiwar-bubble ${idx % 2 === 1 ? 'is-alt' : ''}">
            <div class="cr-hiwar-meta">
              <span class="cr-hiwar-speaker">${esc(line.speaker || 'Santri')}</span>
              <button type="button" class="spk" aria-label="Dengarkan dialog ${esc(line.speaker || idx + 1)}" onclick="window.app.speakHiwarLine(${idx})">
                <i class="fas fa-volume-high" aria-hidden="true"></i>
              </button>
            </div>
            <div class="cr-hiwar-arab arabic" dir="rtl">${esc(ar(line.arab))}</div>
            ${line.indo ? `<div class="cr-hiwar-indo">${esc(line.indo)}</div>` : ''}
          </div>`
        )
        .join('') +
      `</div>`;
  } else {
    html += `<div class="empty" style="margin-top:12px">Belum ada teks hiwar di bab ini. Guru dapat menambahkannya lewat Dapur Admin → Jurnal CP/TP.</div>`;
  }
  html += `</div>`;

  html += `<div class="card cr-muf-deck-card">
    <div class="cr-section-head">
      <div>
        <div class="cr-kaidah-kicker">${
          isFallbackClassPool
            ? 'Menampilkan Mufrodat Kelas ' + esc(c)
            : 'Kosakata Bab ' + esc(b?.no || '1') + ' · Kelas ' + esc(c)
        }</div>
        <h3 style="margin:2px 0 0;font-size:18px;font-weight:800">Daftar Mufrodat Inti (${mufList.length} Kata)</h3>
      </div>
      <button type="button" class="btn-soft-sm" onclick="window.app.openFullMufrodatForClass()">
        <i class="fas fa-book-open" aria-hidden="true"></i> Buka Bank Mufrodat Lengkap
      </button>
    </div>`;

  if (mufList.length) {
    html += `<div class="cr-muf-grid">` +
      mufList
        .map(m => {
          const key = getMufrodatKey(m);
          const mastered = isMufrodatMastered(key);
          const safeArab = String(m.arab || '').replace(/'/g, "\\'");
          const safeCls = String(m.cls || c).replace(/'/g, "\\'");
          const safeBab = String(m.bab || '1').replace(/'/g, "\\'");
          return `<article class="cr-muf-item ${mastered ? 'is-mastered' : ''}">
            <div class="cr-muf-top">
              <span class="cr-muf-meta">Bab ${esc(m.bab || '1')}</span>
              <div style="display:flex;gap:6px;align-items:center">
                <button type="button" class="mcard-star ${mastered ? 'on' : ''}" onclick="window.app.toggleClassroomMufrodatMaster('${safeCls}','${safeBab}','${safeArab}')">
                  <i class="fas fa-star" aria-hidden="true"></i> ${mastered ? 'Hafal' : 'Tandai'}
                </button>
                <button type="button" class="spk" aria-label="Dengarkan kata ${esc(m.text)}" onclick="window.app.speakClassroomText('${safeArab}')">
                  <i class="fas fa-volume-high" aria-hidden="true"></i>
                </button>
              </div>
            </div>
            <div class="cr-muf-ar arabic" dir="rtl">${esc(ar(m.arab))}</div>
            ${m.latin ? `<div class="cr-muf-latin">${esc(m.latin)}</div>` : ''}
            <div class="cr-muf-id">${esc(m.text)}</div>
            ${
              m.example
                ? `<div class="cr-muf-ex">
                    <div class="arabic" dir="rtl">${esc(ar(m.example))}</div>
                    ${m.exampleMeaning ? `<small>${esc(m.exampleMeaning)}</small>` : ''}
                  </div>`
                : ''
            }
          </article>`;
        })
        .join('') +
      `</div>`;
  } else {
    html += `<div class="empty" style="margin-top:12px">Belum ada kosakata mufrodat untuk kelas ini.</div>`;
  }
  html += `</div>`;

  container.innerHTML = html;
}

export function startClassroomQuiz() {
  const c = state.activeClass;
  if (!c) return;
  const babs = getBabs(c);
  const b = babs[state.activeBab] || null;
  const pool = getClassroomQuizPool(config, c, b?.no || '1', 5);
  if (!pool.length) {
    toast('Belum ada soal tersedia untuk kelas ini.', 'err');
    return;
  }
  crQuizState.cls = c;
  crQuizState.babNo = b?.no || '1';
  crQuizState.status = 'active';
  crQuizState.questions = pool;
  crQuizState.idx = 0;
  crQuizState.selectedOpt = null;
  crQuizState.correctCount = 0;
  crQuizState.rewardAwarded = null;
  renderClassroomQuizTab();
}

export function answerClassroomQuiz(optIdx) {
  if (crQuizState.status !== 'active' || crQuizState.selectedOpt !== null) return;
  const q = crQuizState.questions[crQuizState.idx];
  if (!q) return;
  crQuizState.selectedOpt = optIdx;
  const isCorrect = optIdx === q.correctIndex;
  if (isCorrect) {
    crQuizState.correctCount += 1;
    beep(960, 0.09, 0.06);
  } else {
    beep(240, 0.14, 0.05);
  }
  renderClassroomQuizTab();
}

export function nextClassroomQuizQuestion() {
  if (crQuizState.status !== 'active') return;
  if (crQuizState.idx + 1 < crQuizState.questions.length) {
    crQuizState.idx += 1;
    crQuizState.selectedOpt = null;
  } else {
    crQuizState.status = 'done';
    const total = crQuizState.questions.length;
    const scorePct = total ? Math.round((crQuizState.correctCount / total) * 100) : 0;
    const earnedCoins = Math.max(5, crQuizState.correctCount * 6);
    const earnedXp = Math.max(10, crQuizState.correctCount * 10);
    commitGameRun({
      earnedCoins,
      earnedXp,
      score: scorePct,
      correctCount: crQuizState.correctCount
    });
    crQuizState.rewardAwarded = { scorePct, earnedCoins, earnedXp };
    fanfare();
  }
  renderClassroomQuizTab();
}

export function renderClassroomQuizTab() {
  const c = state.activeClass;
  const container = $('cr-kuis-panel');
  if (!container || !c) return;

  const babs = getBabs(c);
  const b = babs[state.activeBab] || null;
  if (crQuizState.cls !== c) resetClassroomQuizState();

  if (crQuizState.status === 'idle') {
    container.innerHTML = `<div class="card cr-quiz-intro">
      <div class="cr-quiz-intro-body">
        <div class="cr-kaidah-kicker">Latihan Mandiri · Kelas ${esc(c)}${b ? ' · Bab ' + esc(b.no) : ''}</div>
        <h3>Kuis Latihan Cepat Kelas ${esc(c)}</h3>
        <p>Uji pemahaman kaidah, hiwar, dan mufrodat kelasmu dalam 5 soal interaktif. Setiap jawaban benar berhadiah Koin Desa &amp; XP.</p>
        <div class="cr-quiz-actions">
          <button type="button" class="btn" style="background:var(--cp)" onclick="window.app.startClassroomQuiz()">
            <i class="fas fa-play" aria-hidden="true"></i> Mulai Kuis Sekarang (5 Soal)
          </button>
          <button type="button" class="btn-soft-sm" onclick="window.app.launchClassroomGame()">
            <i class="fas fa-gamepad" aria-hidden="true"></i> Adu Skor di Desa Hikmah
          </button>
        </div>
      </div>
    </div>`;
    return;
  }

  if (crQuizState.status === 'done') {
    const rw = crQuizState.rewardAwarded || { scorePct: 0, earnedCoins: 0, earnedXp: 0 };
    const total = crQuizState.questions.length || 5;
    const passed = rw.scorePct >= 75;
    container.innerHTML = `<div class="card cr-quiz-done">
      <div class="cr-eval-badge ${passed ? 'is-pass' : 'is-warn'}">
        <i class="fas ${passed ? 'fa-award' : 'fa-book-reader'}" aria-hidden="true"></i>
        <span>${passed ? 'Tuntas Latihan Kelas!' : 'Ayo Berlatih Lagi!'}</span>
      </div>
      <div class="cr-quiz-score tabular-num">${rw.scorePct}<span>/100</span></div>
      <p class="cr-quiz-summary">Kamu menjawab benar <b>${crQuizState.correctCount} dari ${total} soal</b> dan meraih <b>+${rw.earnedCoins} Koin Desa</b> serta <b>+${rw.earnedXp} XP</b>.</p>
      <div class="cr-quiz-actions" style="justify-content:center">
        <button type="button" class="btn" style="background:var(--cp)" onclick="window.app.startClassroomQuiz()">
          <i class="fas fa-rotate-right" aria-hidden="true"></i> Coba Soal Lain
        </button>
        <button type="button" class="btn-soft-sm" onclick="window.app.launchClassroomGame()">
          <i class="fas fa-gamepad" aria-hidden="true"></i> Main di Desa Hikmah
        </button>
      </div>
    </div>`;
    return;
  }

  const q = crQuizState.questions[crQuizState.idx];
  const answered = crQuizState.selectedOpt !== null;
  const total = crQuizState.questions.length;
  const letters = ['A', 'B', 'C', 'D'];

  container.innerHTML = `<div class="card cr-quiz-card">
    <div class="cr-quiz-top">
      <span class="cr-quiz-meta">${esc(q.topic)}</span>
      <span class="cr-quiz-counter tabular-num">Soal ${crQuizState.idx + 1} / ${total}</span>
    </div>
    <div class="cr-quiz-bar"><div style="width:${Math.round(((crQuizState.idx + (answered ? 1 : 0)) / total) * 100)}%"></div></div>
    ${
      q.arab
        ? `<div class="cr-quiz-ar-row">
            <div class="cr-quiz-ar arabic" dir="rtl">${esc(ar(q.arab))}</div>
            <button type="button" class="spk" aria-label="Dengarkan soal Arab" onclick="window.app.speakClassroomText('${esc(
              String(q.arab).replace(/'/g, "\\'")
            )}')">
              <i class="fas fa-volume-high" aria-hidden="true"></i>
            </button>
          </div>`
        : ''
    }
    <div class="cr-quiz-prompt">${esc(q.prompt)}</div>
    <div class="bioskop-quiz-opts">
      ${q.options
        .map((opt, idx) => {
          let cls = 'bioskop-q-opt';
          if (answered) {
            if (idx === q.correctIndex) cls += ' is-correct';
            else if (idx === crQuizState.selectedOpt) cls += ' is-wrong';
          }
          return `<button type="button" class="${cls}" ${answered ? 'disabled' : ''} onclick="window.app.answerClassroomQuiz(${idx})">
            <span class="cr-opt-key">${letters[idx]}</span>
            <span>${esc(opt.text)}</span>
          </button>`;
        })
        .join('')}
    </div>
    ${
      answered
        ? `<div class="cr-quiz-foot">
            <span class="cr-quiz-feedback ${crQuizState.selectedOpt === q.correctIndex ? 'ok' : 'err'}">
              ${
                crQuizState.selectedOpt === q.correctIndex
                  ? '<i class="fas fa-circle-check" aria-hidden="true"></i> Jawaban tepat! Mantap.'
                  : `<i class="fas fa-circle-info" aria-hidden="true"></i> Jawaban yang benar: ${esc(q.options[q.correctIndex]?.text || '')}`
              }
            </span>
            <button type="button" class="btn" style="background:var(--cp)" onclick="window.app.nextClassroomQuizQuestion()">
              ${crQuizState.idx + 1 < total ? 'Soal Berikutnya →' : 'Lihat Hasil Kuis'}
            </button>
          </div>`
        : ''
    }
  </div>`;
}

export function renderClassroomProgressSummary() {
  const c = state.activeClass;
  const el = $('cr-progress-summary-card');
  if (!el || !c) return;
  const babs = getBabs(c);
  const progress = getClassProgressStats(babs, c, completedMeetings);

  el.innerHTML = `<div class="cr-section-head">
    <div>
      <div class="cr-kaidah-kicker">Rekap Belajar Mandiri · Kelas ${esc(c)}</div>
      <h3 style="margin:2px 0 0;font-size:17px;font-weight:800">Progres Penyelesaian Pertemuan</h3>
    </div>
    <strong class="tabular-num" style="color:var(--cp);font-size:15px">${progress.pct}% Selesai</strong>
  </div>
  ${
    babs.length
      ? `<div class="cr-prog-list">` +
        babs
          .map(b => {
            const st = progress.byBab[String(b.no)] || { completed: 0, total: 0, pct: 0 };
            return `<div class="cr-prog-row">
              <div>
                <b>Bab ${esc(b.no)} · ${esc(b.judul)}</b>
                <small class="tabular-num">${st.completed} dari ${st.total} pertemuan sudah dipelajari</small>
              </div>
              <div class="cr-prog-mini-wrap">
                <div class="cr-prog-mini-track"><div style="width:${st.pct}%"></div></div>
                <span class="tabular-num">${st.pct}%</span>
              </div>
            </div>`;
          })
          .join('') +
        `</div>`
      : '<div class="empty" style="margin-top:10px">Belum ada bab di kelas ini.</div>'
  }`;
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
      const evalInfo = evaluateStudentPerformance(st, 75);
      const badgeCls =
        evalInfo.statusCode === 'excellent' || evalInfo.statusCode === 'passed'
          ? 'is-pass'
          : evalInfo.statusCode === 'remedial'
            ? 'is-warn'
            : 'is-neutral';
      const badgeIcon =
        evalInfo.statusCode === 'excellent'
          ? 'fa-award'
          : evalInfo.statusCode === 'passed'
            ? 'fa-circle-check'
            : evalInfo.statusCode === 'remedial'
              ? 'fa-book-open'
              : 'fa-clock';

      res.innerHTML = `<div class="scorebox">
        <div class="cr-eval-head">
          <div>
            <div style="font-size:11px;color:var(--muted);font-weight:700">DATA SANTRI DITEMUKAN · NISN ${esc(st.nisn)}</div>
            <div style="font-weight:900;font-size:18px;color:var(--cp);margin-top:2px">${esc(st.name)}</div>
          </div>
          <div class="cr-eval-badge ${badgeCls}">
            <i class="fas ${badgeIcon}" aria-hidden="true"></i>
            <span>${esc(evalInfo.statusLabel)}</span>
          </div>
        </div>
        ${
          items.length
            ? `<div class="cr-eval-metrics">
                <div class="cr-eval-metric">
                  <span>Rata-rata</span>
                  <strong class="tabular-num">${evalInfo.avg.toFixed(1)}</strong>
                </div>
                <div class="cr-eval-metric">
                  <span>Nilai Tertinggi</span>
                  <strong class="tabular-num">${esc(evalInfo.highest)}</strong>
                </div>
                <div class="cr-eval-metric">
                  <span>Batas KKM · Penilaian</span>
                  <strong class="tabular-num">${evalInfo.kkm} · ${evalInfo.count} Nilai</strong>
                </div>
              </div>`
            : ''
        }
        <p class="cr-eval-msg">${esc(evalInfo.summaryMessage)}</p>
        ${
          items.length
            ? items
                .slice()
                .reverse()
                .map(
                  x =>
                    `<div class="srow">
                      <div><b>${esc(x.ket)}</b><small>${esc(x.tgl || '')}</small></div>
                      <span class="sv ${x.val >= 80 ? 'g' : x.val >= 75 ? 'y' : 'r'}">${esc(x.val)}</span>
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
