import {
  DEFAULT_CONFIG,
  VIDEO_CATEGORIES,
  buildGameQuestion,
  buildMufrodatQuestion,
  computeWheelTarget,
  esc,
  filterMufrodatItems,
  filterVideos,
  formatGroupsForCopy,
  getMufrodatKey,
  getMufrodatMasteryStats,
  getRombelListForClass,
  matchesClassFilter,
  normalizeRombel,
  num,
  safeUrl,
  splitGroups,
  ytId
} from './logic.js';
import {
  $,
  DB,
  ar,
  authState,
  beep,
  commitGameRun,
  confetti,
  config,
  fanfare,
  isMufrodatMastered,
  masteredMufrodat,
  openModal,
  sessionState,
  speak,
  state,
  toast,
  toggleMasteredMufrodat
} from './state.js';
import { getBabs } from './classroom.js';
import { renderGamePosterSummary } from './dashboard.js';
import { openAdmin, openAdminTab, tryOpenAdmin } from './admin.js';

/* ===================== BANK MUFRODAT TERPUSAT ===================== */
export function babNumsFor(c) {
  const s = new Set();
  const classes = !c || c === 'all' ? ['7', '8', '9'] : [String(c)];
  classes.forEach(cls => {
    getBabs(cls).forEach(b => s.add(String(b.no)));
  });
  (config.mufrodat || [])
    .filter(m => !c || c === 'all' || String(m.cls) === String(c))
    .forEach(m => s.add(String(m.bab)));
  return [...s].sort((a, b) => num(a) - num(b));
}

export function babTitle(c, n) {
  if (!c || c === 'all') return '';
  const b = (config.bab[c] || []).find(x => String(x.no) === String(n));
  return b && b.judul ? ' — ' + b.judul.split('(')[0].trim() : '';
}

let currentMufrodatList = [];
let autoPlayTimer = null;
let autoPlayIdx = -1;

export function stopMufrodatAutoPlay() {
  if (autoPlayTimer) {
    clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }
  autoPlayIdx = -1;
  const btn = $('mf-autoplay-btn');
  if (btn) {
    btn.classList.remove('playing');
    btn.innerHTML = '<i class="fas fa-play" aria-hidden="true"></i> Putar Beruntun';
  }
  document.querySelectorAll('#mufrodat-grid .mcard.is-speaking').forEach(el => {
    el.classList.remove('is-speaking');
  });
}

function stepMufrodatAutoPlay() {
  if (!autoPlayTimer) return;
  autoPlayIdx += 1;
  if (autoPlayIdx >= currentMufrodatList.length) {
    stopMufrodatAutoPlay();
    toast('Murojaah audio selesai!', 'ok');
    return;
  }
  const item = currentMufrodatList[autoPlayIdx];
  if (state.mfMode === 'flashcard') {
    state.mfCardIdx = autoPlayIdx;
    state.mfCardFlipped = false;
    renderMufrodatFlashcard();
  } else {
    document.querySelectorAll('#mufrodat-grid .mcard.is-speaking').forEach(el => {
      el.classList.remove('is-speaking');
    });
    const card = document.querySelector(`#mufrodat-grid .mcard[data-midx="${autoPlayIdx}"]`);
    if (card) {
      card.classList.add('is-speaking');
      card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  speak(item.arab);
  autoPlayTimer = setTimeout(stepMufrodatAutoPlay, 2300);
}

export function toggleMufrodatAutoPlay() {
  if (autoPlayTimer) {
    stopMufrodatAutoPlay();
    return;
  }
  if (!currentMufrodatList.length) {
    toast('Tidak ada kosakata untuk diputar');
    return;
  }
  const btn = $('mf-autoplay-btn');
  if (btn) {
    btn.classList.add('playing');
    btn.innerHTML = '<i class="fas fa-stop" aria-hidden="true"></i> Stop Audio';
  }
  autoPlayIdx = -1;
  autoPlayTimer = setTimeout(stepMufrodatAutoPlay, 80);
}

export function setMufrodatMode(mode) {
  stopMufrodatAutoPlay();
  state.mfMode = mode === 'flashcard' ? 'flashcard' : 'list';
  state.mfCardFlipped = false;
  renderMufrodat(state.mfCls);
}

export function toggleUnmasteredOnly() {
  stopMufrodatAutoPlay();
  state.mfOnlyUnmastered = !state.mfOnlyUnmastered;
  state.mfCardIdx = 0;
  state.mfCardFlipped = false;
  renderMufrodat(state.mfCls);
}

export function toggleMasterMufrodat(idx) {
  const item = currentMufrodatList[idx];
  if (!item) return;
  const key = getMufrodatKey(item);
  const nowMastered = toggleMasteredMufrodat(key);
  beep(nowMastered ? 880 : 480, 0.06, 0.05);
  toast(nowMastered ? `"${item.text}" ditandai sudah hafal!` : `"${item.text}" dikembalikan ke daftar hafalan`, nowMastered ? 'ok' : '');
  renderMufrodat(state.mfCls);
}

export function flipFlashcard() {
  state.mfCardFlipped = !state.mfCardFlipped;
  beep(640, 0.04, 0.04);
  renderMufrodatFlashcard();
}

export function prevFlashcard() {
  if (!currentMufrodatList.length) return;
  state.mfCardIdx = (state.mfCardIdx - 1 + currentMufrodatList.length) % currentMufrodatList.length;
  state.mfCardFlipped = false;
  renderMufrodatFlashcard();
}

export function nextFlashcard() {
  if (!currentMufrodatList.length) return;
  state.mfCardIdx = (state.mfCardIdx + 1) % currentMufrodatList.length;
  state.mfCardFlipped = false;
  renderMufrodatFlashcard();
}

function renderMufrodatFlashcard() {
  const stage = $('mufrodat-flashcard');
  if (!stage) return;
  if (!currentMufrodatList.length) {
    stage.innerHTML = '<div class="empty">Hebat! Semua mufrodat pada filter ini sudah ditandai hafal, atau tidak ada kata yang cocok.</div>';
    return;
  }
  if (state.mfCardIdx >= currentMufrodatList.length) state.mfCardIdx = 0;
  if (state.mfCardIdx < 0) state.mfCardIdx = currentMufrodatList.length - 1;

  const idx = state.mfCardIdx;
  const m = currentMufrodatList[idx];
  const key = getMufrodatKey(m);
  const mastered = isMufrodatMastered(key);
  const flipped = !!state.mfCardFlipped;

  stage.innerHTML = `
    <div class="muf-fc-shell">
      <div class="muf-fc-topbar">
        <span class="muf-fc-pill">Kelas ${esc(m.cls)} · Bab ${esc(m.bab)}</span>
        <span class="muf-fc-counter tabular-num">Kartu ${idx + 1} / ${currentMufrodatList.length}</span>
        <button type="button" class="mcard-star ${mastered ? 'on' : ''}" onclick="window.app.toggleMasterMufrodat(${idx})" aria-label="Tandai hafal">
          <i class="fas ${mastered ? 'fa-star' : 'fa-regular fa-star'}" aria-hidden="true"></i>
          <span>${mastered ? 'Sudah Hafal' : 'Tandai Hafal'}</span>
        </button>
      </div>

      <div class="muf-fc-card ${flipped ? 'is-flipped' : ''}" role="button" tabindex="0" onclick="window.app.flipFlashcard()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.app.flipFlashcard();}">
        ${
          !flipped
            ? `<div class="muf-fc-face">
                <div class="muf-fc-hint-top">Sisi Depan · Tebak Artinya</div>
                <div class="ar muf-fc-arab">${esc(ar(m.arab))}</div>
                ${m.latin ? `<div class="muf-fc-latin">${esc(m.latin)}</div>` : ''}
                <div class="muf-fc-tap-tip"><i class="fas fa-hand-pointer" aria-hidden="true"></i> Klik kartu untuk membalik dan melihat arti</div>
              </div>`
            : `<div class="muf-fc-face is-back">
                <div class="muf-fc-hint-top">Arti &amp; Contoh Kalimat</div>
                <div class="ar muf-fc-arab-sm">${esc(ar(m.arab))}</div>
                <div class="muf-fc-meaning">${esc(m.text)}</div>
                ${m.latin ? `<div class="muf-fc-latin">${esc(m.latin)}</div>` : ''}
                ${
                  m.example
                    ? `<div class="muf-fc-example" onclick="event.stopPropagation()">
                        <div class="ar muf-fc-ex-ar">${esc(ar(m.example))}</div>
                        ${m.exampleMeaning ? `<div class="muf-fc-ex-id">"${esc(m.exampleMeaning)}"</div>` : ''}
                      </div>`
                    : ''
                }
              </div>`
        }
      </div>

      <div class="muf-fc-controls">
        <button type="button" class="btn-back" onclick="window.app.prevFlashcard()">
          <i class="fas fa-chevron-left" aria-hidden="true"></i> Sebelumnya
        </button>
        <button type="button" class="btn-soft-sm" onclick="window.app.speakIdx(${idx})">
          <i class="fas fa-volume-high" aria-hidden="true"></i> Dengar Kata
        </button>
        ${
          m.example
            ? `<button type="button" class="btn-soft-sm" onclick="window.app.speakExampleIdx(${idx})">
                <i class="fas fa-comment-dots" aria-hidden="true"></i> Dengar Kalimat
              </button>`
            : ''
        }
        <button type="button" class="btn" onclick="window.app.flipFlashcard()">
          <i class="fas fa-rotate" aria-hidden="true"></i> Balik Kartu
        </button>
        <button type="button" class="btn-back" onclick="window.app.nextFlashcard()">
          Berikutnya <i class="fas fa-chevron-right" aria-hidden="true"></i>
        </button>
      </div>
    </div>`;
}

export function renderMufrodat(c = state.mfCls) {
  const cls = c || state.mfCls || 'all';
  state.mfCls = cls;
  ['all', '7', '8', '9'].forEach(x => {
    const btn = $('mf-c-' + x);
    if (btn) btn.classList.toggle('on', x === cls);
  });

  const sel = $('mufrodat-bab-filter');
  const prev = sel ? sel.value || 'all' : 'all';
  const nums = babNumsFor(cls);
  if (sel) {
    sel.innerHTML =
      '<option value="all">Semua Bab</option>' +
      nums.map(n => `<option value="${esc(n)}">Bab ${esc(n)}${esc(babTitle(cls, n))}</option>`).join('');
    sel.value = nums.includes(prev) ? prev : 'all';
  }

  const babVal = sel ? sel.value : 'all';
  const q = $('mufrodat-search')?.value || '';

  const baseList = filterMufrodatItems(config.mufrodat, { cls, bab: babVal, query: q });
  const stats = getMufrodatMasteryStats(baseList, masteredMufrodat);
  const masteryText = $('mufrodat-mastery-text');
  const masteryFill = $('mufrodat-mastery-fill');
  if (masteryText) masteryText.textContent = `${stats.mastered} / ${stats.total} (${stats.pct}%)`;
  if (masteryFill) masteryFill.style.width = `${stats.pct}%`;

  const unmasteredBtn = $('mf-unmastered-btn');
  if (unmasteredBtn) unmasteredBtn.classList.toggle('on', !!state.mfOnlyUnmastered);

  const modeListBtn = $('mf-mode-list');
  const modeFcBtn = $('mf-mode-flashcard');
  if (modeListBtn) modeListBtn.classList.toggle('on', state.mfMode !== 'flashcard');
  if (modeFcBtn) modeFcBtn.classList.toggle('on', state.mfMode === 'flashcard');

  const list = filterMufrodatItems(config.mufrodat, {
    cls,
    bab: babVal,
    query: q,
    onlyUnmastered: state.mfOnlyUnmastered,
    masteredKeys: masteredMufrodat
  });
  currentMufrodatList = list;

  const countEl = $('mufrodat-count');
  if (countEl) {
    countEl.textContent = `${list.length} kata ditampilkan` + (state.mfOnlyUnmastered ? ' (belum hafal)' : '');
  }

  const gridEl = $('mufrodat-grid');
  const fcEl = $('mufrodat-flashcard');
  if (state.mfMode === 'flashcard') {
    if (gridEl) gridEl.classList.add('hidden');
    if (fcEl) fcEl.classList.remove('hidden');
    renderMufrodatFlashcard();
    return;
  }

  if (fcEl) fcEl.classList.add('hidden');
  if (gridEl) gridEl.classList.remove('hidden');
  if (!gridEl) return;

  gridEl.innerHTML = list.length
    ? list
        .map((m, i) => {
          const mastered = isMufrodatMastered(getMufrodatKey(m));
          return `
          <div class="mcard ${mastered ? 'is-mastered' : ''}" data-midx="${i}">
            <div class="mcard-top">
              <span class="mcard-badge">Kelas ${esc(m.cls)} · Bab ${esc(m.bab)}</span>
              <button type="button" class="mcard-star ${mastered ? 'on' : ''}" onclick="window.app.toggleMasterMufrodat(${i})" aria-label="Tandai ${esc(m.text)} sudah hafal">
                <i class="fas ${mastered ? 'fa-star' : 'fa-regular fa-star'}" aria-hidden="true"></i>
                <span>${mastered ? 'Hafal' : 'Tandai'}</span>
              </button>
            </div>
            <div class="mcard-main">
              <div class="mcard-words">
                <div class="ar mcard-ar">${esc(ar(m.arab))}</div>
                ${m.latin ? `<div class="mcard-latin">${esc(m.latin)}</div>` : ''}
                <div class="mcard-meaning">${esc(m.text)}</div>
              </div>
              <button type="button" class="spk" onclick="window.app.speakIdx(${i})" aria-label="Dengarkan ${esc(m.text)}">
                <i class="fas fa-volume-high" aria-hidden="true"></i>
              </button>
            </div>
            ${
              m.example
                ? `<div class="mcard-example">
                    <div class="mcard-ex-head">
                      <span class="ar mcard-ex-ar">${esc(ar(m.example))}</span>
                      <button type="button" class="mcard-ex-spk" onclick="window.app.speakExampleIdx(${i})" aria-label="Dengarkan contoh kalimat">
                        <i class="fas fa-volume-low" aria-hidden="true"></i>
                      </button>
                    </div>
                    ${m.exampleMeaning ? `<div class="mcard-ex-id">${esc(m.exampleMeaning)}</div>` : ''}
                  </div>`
                : ''
            }
          </div>`;
        })
        .join('')
    : '<div class="empty" style="grid-column:1/-1">Belum ada mufrodat untuk pilihan ini.</div>';
}

export function speakIdx(i) {
  if (currentMufrodatList[i]) speak(currentMufrodatList[i].arab);
}

export function speakExampleIdx(i) {
  if (currentMufrodatList[i]?.example) speak(currentMufrodatList[i].example);
}

/* ===================== KUIS KILAT MUFRODAT (5 SOAL) ===================== */
let flashQuizState = null;

export function openFlashQuizModal() {
  const sourcePool = currentMufrodatList.length
    ? currentMufrodatList
    : Array.isArray(config.mufrodat) && config.mufrodat.length
      ? config.mufrodat
      : DEFAULT_CONFIG.mufrodat;

  const recentArabs = [];
  const questions = [];
  for (let i = 0; i < 5; i++) {
    const q = buildMufrodatQuestion(sourcePool, 'all', recentArabs);
    if (q?.target?.arab) recentArabs.push(q.target.arab);
    questions.push(q);
  }
  flashQuizState = {
    questions,
    idx: 0,
    score: 0,
    selectedOpt: null,
    done: false
  };
  const sub = $('flashq-subtitle');
  if (sub) {
    const clsLbl = state.mfCls === 'all' ? 'Semua Kelas' : `Kelas ${state.mfCls}`;
    sub.textContent = `5 Soal Cepat (${clsLbl}) · Hadiah +10 Koin Desa & +15 XP`;
  }
  renderFlashQuizModal();
  openModal('modal-flash-quiz');
}

export function speakFlashQuizWord() {
  const q = flashQuizState?.questions?.[flashQuizState.idx];
  if (q?.target?.arab) speak(q.target.arab);
}

export function answerFlashQuiz(optIdx) {
  if (!flashQuizState || flashQuizState.done || flashQuizState.selectedOpt !== null) return;
  const q = flashQuizState.questions[flashQuizState.idx];
  if (!q) return;
  flashQuizState.selectedOpt = optIdx;
  if (optIdx === q.correctIndex) {
    flashQuizState.score += 1;
    beep(920, 0.08, 0.06);
  } else {
    beep(280, 0.1, 0.05);
  }
  renderFlashQuizModal();
}

export function nextFlashQuizQuestion() {
  if (!flashQuizState) return;
  if (flashQuizState.idx + 1 < flashQuizState.questions.length) {
    flashQuizState.idx += 1;
    flashQuizState.selectedOpt = null;
    renderFlashQuizModal();
    return;
  }
  flashQuizState.done = true;
  commitGameRun({
    earnedCoins: 10,
    earnedXp: 15,
    score: flashQuizState.score * 20,
    correctCount: flashQuizState.score,
    flashQuizCompleted: true
  });
  renderGamePosterSummary();
  confetti();
  fanfare();
  toast('Hebat! +10 Koin Desa & +15 XP dari Kuis Kilat!', 'ok');
  renderFlashQuizModal();
}

function renderFlashQuizModal() {
  const body = $('flash-quiz-body');
  if (!body || !flashQuizState) return;

  if (flashQuizState.done) {
    const total = flashQuizState.questions.length;
    const pct = Math.round((flashQuizState.score / Math.max(1, total)) * 100);
    body.innerHTML = `
      <div class="flashq-done">
        <div style="font-size:44px;line-height:1" aria-hidden="true">${pct >= 80 ? '🏆' : '🌟'}</div>
        <div class="flashq-score tabular-num">${flashQuizState.score} / ${total} Benar (${pct}%)</div>
        <p>MasyaAllah! Kamu meraih <b>+10 Koin Desa</b> dan <b>+15 XP</b> untuk progres santri.</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">
          <button type="button" class="btn" onclick="window.app.openFlashQuizModal()">
            <i class="fas fa-rotate-right" aria-hidden="true"></i> Main Kuis Kilat Lagi
          </button>
          <button type="button" class="btn-back" onclick="window.app.closeModal('modal-flash-quiz')">Tutup</button>
        </div>
      </div>
    `;
    return;
  }

  const q = flashQuizState.questions[flashQuizState.idx];
  const answered = flashQuizState.selectedOpt !== null;
  const total = flashQuizState.questions.length;
  const letters = ['A', 'B', 'C', 'D'];
  const pct = Math.round(((flashQuizState.idx + (answered ? 1 : 0)) / total) * 100);

  body.innerHTML = `
    <div class="flashq-meta-row">
      <span>Soal <strong class="tabular-num">${flashQuizState.idx + 1} / ${total}</strong></span>
      <span>Skor Benar: <strong class="tabular-num">${flashQuizState.score}</strong></span>
    </div>
    <div class="cr-quiz-bar" style="margin-bottom:14px"><div style="width:${pct}%"></div></div>
    <div class="flashq-word-box">
      <div class="flashq-ar arabic" dir="rtl">${esc(ar(q.target.arab))}</div>
      <button type="button" class="spk" aria-label="Dengarkan lafal Arab" onclick="window.app.speakFlashQuizWord()">
        <i class="fas fa-volume-high" aria-hidden="true"></i>
      </button>
    </div>
    <div class="flashq-prompt">Pilih arti kata Bahasa Arab di atas:</div>
    <div class="bioskop-quiz-opts">
      ${q.options
        .map((opt, idx) => {
          let cls = 'bioskop-q-opt';
          if (answered) {
            if (idx === q.correctIndex) cls += ' is-correct';
            else if (idx === flashQuizState.selectedOpt) cls += ' is-wrong';
          }
          return `<button type="button" class="${cls}" ${answered ? 'disabled' : ''} onclick="window.app.answerFlashQuiz(${idx})">
            <span class="cr-opt-key">${letters[idx]}</span>
            <span>${esc(opt.text)}</span>
          </button>`;
        })
        .join('')}
    </div>
    ${
      answered
        ? `<div class="cr-quiz-foot">
            <span class="cr-quiz-feedback ${flashQuizState.selectedOpt === q.correctIndex ? 'ok' : 'err'}">
              ${
                flashQuizState.selectedOpt === q.correctIndex
                  ? '<i class="fas fa-circle-check" aria-hidden="true"></i> Tepat sekali!'
                  : `<i class="fas fa-circle-info" aria-hidden="true"></i> Jawaban benar: ${esc(q.options[q.correctIndex]?.text || '')}`
              }
            </span>
            <button type="button" class="btn" onclick="window.app.nextFlashQuizQuestion()">
              ${flashQuizState.idx + 1 < total ? 'Soal Berikutnya →' : 'Lihat Hasil'}
            </button>
          </div>`
        : ''
    }
  `;
}

/* ===================== BIOSKOP MINI BAHASA ARAB ===================== */
let bioskopCategory = 'Semua';
let bioskopCls = 'all';
let theaterIdx = null;
let videoQuizState = null;

export function setBioskopCategory(cat) {
  bioskopCategory = cat || 'Semua';
  theaterIdx = null;
  videoQuizState = null;
  renderBioskop();
}

export function setBioskopClass(cls) {
  bioskopCls = cls || 'all';
  theaterIdx = null;
  videoQuizState = null;
  renderBioskop();
}

export function speakBioskopWord(arab) {
  if (arab) speak(arab);
}

export function openBioskopAdmin() {
  if (sessionState.perms?.canOpenAdmin) {
    openAdmin();
    openAdminTab('bioskop');
  } else {
    tryOpenAdmin();
  }
}

function buildVideoQuizQuestion(video) {
  const kws = Array.isArray(video?.keywords) ? video.keywords : [];
  if (kws.length && Math.random() < 0.65) {
    const picked = kws[Math.floor(Math.random() * kws.length)];
    const pool = [...(config.mufrodat || []), ...DEFAULT_CONFIG.mufrodat].filter(
      w => w.text && w.text.toLowerCase() !== picked.text.toLowerCase()
    );
    const distractors = [];
    const seen = new Set([picked.text.toLowerCase()]);
    for (const w of pool.sort(() => Math.random() - 0.5)) {
      const norm = w.text.toLowerCase();
      if (!seen.has(norm)) {
        seen.add(norm);
        distractors.push(w.text);
        if (distractors.length === 3) break;
      }
    }
    while (distractors.length < 3) distractors.push(`Pilihan ${distractors.length + 1}`);
    const options = [{ text: picked.text, isCorrect: true }, ...distractors.map(t => ({ text: t, isCorrect: false }))].sort(
      () => Math.random() - 0.5
    );
    return {
      meta: `Kuis Video · ${video.title}`,
      arab: picked.arab,
      promptText: 'Apa arti kosakata kunci dari video di atas?',
      options,
      correctIndex: options.findIndex(o => o.isCorrect)
    };
  }
  return buildGameQuestion(config, { clsFilter: video?.cls || 'all', questionType: 'all' });
}

export function openBioskopTheater(idx) {
  const list = filterVideos(config.videos, { cls: bioskopCls, category: bioskopCategory });
  if (!list[idx]) return;
  theaterIdx = idx;
  videoQuizState = null;
  renderBioskop();
  const stage = $('bioskop-theater');
  if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function closeBioskopTheater() {
  theaterIdx = null;
  videoQuizState = null;
  renderBioskop();
}

export function startVideoQuiz(idx) {
  const list = filterVideos(config.videos, { cls: bioskopCls, category: bioskopCategory });
  const v = list[idx];
  if (!v) return;
  theaterIdx = idx;
  videoQuizState = {
    videoIdx: idx,
    question: buildVideoQuizQuestion(v),
    answered: null,
    rewarded: false
  };
  renderBioskop();
  const stage = $('bioskop-theater');
  if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function answerVideoQuiz(optIdx) {
  if (!videoQuizState || videoQuizState.answered !== null) return;
  videoQuizState.answered = optIdx;
  const isCorrect = optIdx === videoQuizState.question.correctIndex;
  if (isCorrect) {
    videoQuizState.rewarded = true;
    commitGameRun({ earnedXp: 15, earnedCoins: 10, score: 100, correctCount: 1 });
    renderGamePosterSummary();
    fanfare();
    toast('Benar! +10 Koin Desa & +15 XP', 'ok');
  } else {
    beep(240, 0.14, 0.06);
    toast('Belum tepat, yuk coba soal berikutnya!', 'err');
  }
  renderBioskop();
}

function renderTheaterPanel(list) {
  const host = $('bioskop-theater');
  if (!host) return;
  if (theaterIdx === null || !list[theaterIdx]) {
    host.classList.add('hidden');
    host.innerHTML = '';
    return;
  }
  const v = list[theaterIdx];
  const id = ytId(v.url);
  host.classList.remove('hidden');

  const quizHtml = videoQuizState
    ? `<div class="bioskop-quiz-box">
        <div class="bioskop-quiz-head">
          <span><i class="fas fa-bolt" aria-hidden="true"></i> ${esc(videoQuizState.question.meta || 'Kuis Video')}</span>
          <span class="bioskop-reward-pill">+10 Koin · +15 XP</span>
        </div>
        ${
          videoQuizState.question.arab
            ? `<div class="ar bioskop-quiz-ar">${esc(ar(videoQuizState.question.arab))}</div>`
            : ''
        }
        <div class="bioskop-quiz-prompt">${esc(videoQuizState.question.promptText)}</div>
        <div class="bioskop-quiz-opts">
          ${videoQuizState.question.options
            .map((opt, oi) => {
              const cls =
                videoQuizState.answered === null
                  ? ''
                  : oi === videoQuizState.question.correctIndex
                  ? 'is-correct'
                  : oi === videoQuizState.answered
                  ? 'is-wrong'
                  : '';
              return `<button type="button" class="bioskop-q-opt ${cls}" ${videoQuizState.answered !== null ? 'disabled' : ''} onclick="window.app.answerVideoQuiz(${oi})">
                <span>${String.fromCharCode(65 + oi)}.</span> ${esc(opt.text)}
              </button>`;
            })
            .join('')}
        </div>
        ${
          videoQuizState.answered !== null
            ? `<div class="bioskop-quiz-foot">
                <button type="button" class="btn" onclick="window.app.startVideoQuiz(${theaterIdx})">
                  <i class="fas fa-rotate-right" aria-hidden="true"></i> Soal Lainnya
                </button>
              </div>`
            : ''
        }
      </div>`
    : '';

  host.innerHTML = `
    <div class="bioskop-theater-card">
      <div class="bioskop-theater-head">
        <div>
          <div class="bioskop-badges">
            <span class="bioskop-badge cat">${esc(v.category)}</span>
            <span class="bioskop-badge cls">${v.cls === 'all' ? 'Semua Kelas' : 'Kelas ' + esc(v.cls)}</span>
          </div>
          <h3>${esc(v.title)}</h3>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn" onclick="window.app.startVideoQuiz(${theaterIdx})">
            <i class="fas fa-gamepad" aria-hidden="true"></i> Jawab Kuis Video (+Koin)
          </button>
          <button type="button" class="btn-soft-sm" onclick="window.app.closeBioskopTheater()">
            <i class="fas fa-xmark" aria-hidden="true"></i> Tutup Teater
          </button>
        </div>
      </div>

      <div class="bioskop-theater-screen">
        ${
          id
            ? `<div class="vbox"><iframe src="https://www.youtube-nocookie.com/embed/${id}" allowfullscreen title="${esc(v.title)}"></iframe></div>`
            : `<div class="vbox" style="display:flex;align-items:center;justify-content:center"><a class="btn" href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">Buka Video</a></div>`
        }
      </div>

      <p class="bioskop-desc">${esc(v.desc)}</p>

      ${
        v.keywords.length
          ? `<div class="bioskop-kw-wrap">
              <span class="bioskop-kw-lbl">Kosakata Kunci Video (klik untuk dengar):</span>
              <div class="bioskop-kw-list">
                ${v.keywords
                  .map(
                    kw => `<button type="button" class="bioskop-kw-pill" onclick="window.app.speakBioskopWord('${esc(kw.arab)}')">
                      <span class="ar">${esc(ar(kw.arab))}</span>
                      <span class="kw-id">${esc(kw.text)}</span>
                      <i class="fas fa-volume-high" aria-hidden="true"></i>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
      ${quizHtml}
    </div>`;
}

export function renderBioskop() {
  const catHost = $('bioskop-cat-filters');
  if (catHost) {
    catHost.innerHTML = VIDEO_CATEGORIES.map(
      cat =>
        `<button type="button" class="chip ${bioskopCategory === cat ? 'on' : ''}" onclick="window.app.setBioskopCategory('${esc(cat)}')">${esc(cat)}</button>`
    ).join('');
  }
  const clsSel = $('bioskop-cls-filter');
  if (clsSel) clsSel.value = bioskopCls;

  const list = filterVideos(config.videos, { cls: bioskopCls, category: bioskopCategory });
  renderTheaterPanel(list);

  const g = $('bioskop-grid');
  if (!g) return;
  if (!list.length) {
    g.innerHTML = '<div class="empty" style="grid-column:1/-1">Belum ada video untuk filter ini. Coba pilih kategori "Semua".</div>';
    return;
  }

  g.innerHTML = list
    .map((v, idx) => {
      const id = ytId(v.url);
      return `<div class="vcard ${theaterIdx === idx ? 'is-active' : ''}">
        ${
          id
            ? `<div class="vbox"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${id}" allowfullscreen title="${esc(v.title)}"></iframe></div>`
            : `<div class="vbox" style="display:flex;align-items:center;justify-content:center"><a class="btn" href="${esc(safeUrl(v.url))}" target="_blank" rel="noopener">Buka video</a></div>`
        }
        <div class="bioskop-badges">
          <span class="bioskop-badge cat">${esc(v.category)}</span>
          <span class="bioskop-badge cls">${v.cls === 'all' ? 'Semua Kelas' : 'Kelas ' + esc(v.cls)}</span>
        </div>
        <h3 class="vcard-title">${esc(v.title)}</h3>
        <p class="vcard-desc">${esc(v.desc)}</p>
        ${
          v.keywords.length
            ? `<div class="bioskop-kw-list" style="margin-bottom:12px">
                ${v.keywords
                  .map(
                    kw => `<button type="button" class="bioskop-kw-pill" onclick="window.app.speakBioskopWord('${esc(kw.arab)}')">
                      <span class="ar">${esc(ar(kw.arab))}</span>
                      <span class="kw-id">${esc(kw.text)}</span>
                      <i class="fas fa-volume-high" aria-hidden="true"></i>
                    </button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
        <div class="vcard-actions">
          <button type="button" class="btn-soft-sm" onclick="window.app.openBioskopTheater(${idx})">
            <i class="fas fa-expand" aria-hidden="true"></i> Mode Teater
          </button>
          <button type="button" class="btn" onclick="window.app.startVideoQuiz(${idx})">
            <i class="fas fa-gamepad" aria-hidden="true"></i> Kuis Video (+Koin)
          </button>
        </div>
      </div>`;
    })
    .join('');
}

/* ===================== RODA ACAK & PEMBAGI KELOMPOK ===================== */
let wheelRot = 0;
let spinning = false;
let spinnerMode = 'names';
let lastSplitGroups = [];
let spinHistory = [];
let spinnerChallenge = null;
let spinnerChallengeAnswered = null;
let spinnerFullscreen = false;
const DEFAULT_MANUAL_NAMES = 'Ahmad, Bilal, Umar, Ali, Utsman, Fatimah, Aisyah, Khadijah';
const WHEEL_COLORS = ['#f97316', '#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#ef4444'];

const getWheelItems = () =>
  ($('spinner-input-names')?.value || '')
    .split(/[,\n]/)
    .map(n => n.trim())
    .filter(Boolean);

export function setSpinnerMode(mode) {
  spinnerMode = mode === 'mufrodat' ? 'mufrodat' : 'names';
  const btnNames = $('sp-mode-names');
  const btnMuf = $('sp-mode-mufrodat');
  if (btnNames) btnNames.classList.toggle('on', spinnerMode === 'names');
  if (btnMuf) btnMuf.classList.toggle('on', spinnerMode === 'mufrodat');

  const namesCtrl = $('sp-names-controls');
  const mufCtrl = $('sp-mufrodat-controls');
  if (namesCtrl) namesCtrl.classList.toggle('hidden', spinnerMode !== 'names');
  if (mufCtrl) mufCtrl.classList.toggle('hidden', spinnerMode !== 'mufrodat');

  const badge = $('spinner-mode-badge');
  if (badge) badge.textContent = spinnerMode === 'mufrodat' ? 'Mode: Mufrodat Arab' : 'Mode: Nama Siswa';

  loadSpinnerSource();
}

function refreshSpinnerClassOptions() {
  const sel = $('sp-source');
  if (!sel) return;
  const prev = sel.value || 'manual';
  let html =
    '<option value="manual">Ketik manual</option>' +
    '<option value="7">Preset Kelas 7</option>' +
    '<option value="8">Preset Kelas 8</option>' +
    '<option value="9">Preset Kelas 9</option>';

  const students = Object.values(authState.adminStudents || {});
  if (students.length) {
    const rombelKeys = new Set();
    ['7', '8', '9'].forEach(c => {
      getRombelListForClass(config, c).forEach(r => rombelKeys.add(`${c}|${r}`));
    });
    students.forEach(s => {
      const c = ['7', '8', '9'].includes(String(s?.cls)) ? String(s.cls) : '';
      const r = normalizeRombel(s?.rombel, c);
      if (c && r) rombelKeys.add(`${c}|${r}`);
    });
    const sorted = [...rombelKeys].sort();
    if (sorted.length) {
      html +=
        '<optgroup label="Data Santri per Rombel">' +
        sorted
          .map(k => {
            const [c, r] = k.split('|');
            const cnt = students.filter(s => matchesClassFilter(s, k)).length;
            return `<option value="stu:${esc(k)}">Santri Kelas ${esc(c)}${esc(r)} (${cnt})</option>`;
          })
          .join('') +
        '</optgroup>';
    }
  }
  sel.innerHTML = html;
  if (Array.from(sel.options).some(o => o.value === prev)) sel.value = prev;
}

export async function loadSpinnerSource() {
  const inp = $('spinner-input-names');
  if (!inp) return;

  if (spinnerMode === 'mufrodat') {
    const cls = $('sp-mufrodat-cls')?.value || 'all';
    const list = filterMufrodatItems(config.mufrodat, { cls });
    inp.value = list.map(m => `${ar(m.arab)} (${m.text})`).join('\n');
  } else {
    if (sessionState.perms?.canManageStudents && !Object.keys(authState.adminStudents || {}).length) {
      try {
        authState.adminStudents = await DB.listStudents();
      } catch { /* ignore */ }
    }
    refreshSpinnerClassOptions();
    const s = $('sp-source')?.value || 'manual';
    if (s.startsWith('stu:')) {
      const filterKey = s.slice(4);
      const names = Object.values(authState.adminStudents || {})
        .filter(st => matchesClassFilter(st, filterKey))
        .map(st => st.name)
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
      inp.value = names.length ? names.join('\n') : DEFAULT_MANUAL_NAMES;
    } else if (s !== 'manual') {
      inp.value = config.spinner[s] || DEFAULT_MANUAL_NAMES;
    } else if (!inp.value.trim() || inp.value.includes('(')) {
      inp.value = DEFAULT_MANUAL_NAMES;
    }
  }
  drawWheel();
}

export function resetSpinnerList() {
  if (spinnerMode === 'mufrodat') {
    loadSpinnerSource();
  } else {
    const s = $('sp-source')?.value || 'manual';
    const inp = $('spinner-input-names');
    if (inp) {
      if (s.startsWith('stu:')) {
        loadSpinnerSource();
      } else {
        inp.value = s !== 'manual' ? config.spinner[s] || DEFAULT_MANUAL_NAMES : DEFAULT_MANUAL_NAMES;
      }
    }
    drawWheel();
  }
  if ($('spinner-winner-result')) $('spinner-winner-result').innerHTML = '';
  const ch = $('spinner-challenge');
  if (ch) {
    ch.classList.add('hidden');
    ch.innerHTML = '';
  }
  toast('Daftar roda dikembalikan ke awal', 'ok');
}

export function toggleSpinnerFullscreen() {
  const card = $('spinner-stage-card');
  const btn = $('btn-sp-fullscreen');
  if (!card) return;
  spinnerFullscreen = !spinnerFullscreen;
  card.classList.toggle('is-fullscreen', spinnerFullscreen);
  if (btn) {
    btn.innerHTML = spinnerFullscreen
      ? '<i class="fas fa-compress" aria-hidden="true"></i> Tutup Layar Penuh'
      : '<i class="fas fa-expand" aria-hidden="true"></i> Layar Penuh';
  }
}

export function exitSpinnerFullscreen() {
  if (!spinnerFullscreen) return;
  toggleSpinnerFullscreen();
}

function renderSpinnerHistory() {
  const box = $('spinner-history');
  if (!box) return;
  if (!spinHistory.length) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  box.innerHTML = `
    <div class="sp-hist-lbl">Riwayat Terpilih:</div>
    <div class="sp-hist-pills">
      ${spinHistory.map((h, i) => `<span class="sp-hist-pill">#${spinHistory.length - i} ${esc(h)}</span>`).join('')}
    </div>`;
}

export function loadSpinnerChallenge() {
  const cls = spinnerMode === 'mufrodat' ? $('sp-mufrodat-cls')?.value || 'all' : 'all';
  spinnerChallenge = buildGameQuestion(config, { clsFilter: cls, questionType: 'all' });
  spinnerChallengeAnswered = null;
  renderSpinnerChallenge();
}

export function speakSpinnerChallenge() {
  if (spinnerChallenge?.speakText) speak(spinnerChallenge.speakText);
}

export function answerSpinnerChallenge(optIdx) {
  if (!spinnerChallenge || spinnerChallengeAnswered !== null) return;
  spinnerChallengeAnswered = optIdx;
  const ok = optIdx === spinnerChallenge.correctIndex;
  if (ok) {
    fanfare();
    commitGameRun({ earnedXp: 10, earnedCoins: 5, score: 60, correctCount: 1 });
    renderGamePosterSummary();
    toast('Tantangan dijawab benar! +5 Koin & +10 XP', 'ok');
  } else {
    beep(240, 0.14, 0.06);
    toast('Jawaban belum tepat — coba soal lain!', 'err');
  }
  renderSpinnerChallenge();
}

function renderSpinnerChallenge() {
  const box = $('spinner-challenge');
  if (!box) return;
  if (!spinnerChallenge) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  box.innerHTML = `
    <div class="sp-ch-head">
      <span><i class="fas fa-bolt" aria-hidden="true"></i> Tantangan Cepat di Kelas</span>
      <div style="display:flex;gap:6px">
        ${
          spinnerChallenge.speakText
            ? `<button type="button" class="btn-soft-sm" onclick="window.app.speakSpinnerChallenge()" aria-label="Dengarkan soal">
                <i class="fas fa-volume-high" aria-hidden="true"></i>
              </button>`
            : ''
        }
        <button type="button" class="btn-soft-sm" onclick="window.app.loadSpinnerChallenge()">Soal Lain</button>
      </div>
    </div>
    ${spinnerChallenge.arab ? `<div class="ar sp-ch-ar">${esc(ar(spinnerChallenge.arab))}</div>` : ''}
    <div class="sp-ch-prompt">${esc(spinnerChallenge.promptText)}</div>
    <div class="sp-ch-opts">
      ${spinnerChallenge.options
        .map((opt, idx) => {
          const cls =
            spinnerChallengeAnswered === null
              ? ''
              : idx === spinnerChallenge.correctIndex
              ? 'is-correct'
              : idx === spinnerChallengeAnswered
              ? 'is-wrong'
              : '';
          return `<button type="button" class="bioskop-q-opt ${cls}" ${spinnerChallengeAnswered !== null ? 'disabled' : ''} onclick="window.app.answerSpinnerChallenge(${idx})">
            <span>${String.fromCharCode(65 + idx)}.</span> ${esc(opt.text)}
          </button>`;
        })
        .join('')}
    </div>`;
}

export function drawWheel() {
  const cvs = $('wheelCanvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const names = getWheelItems();
  const n = names.length;
  if ($('sp-count')) $('sp-count').textContent = n + (spinnerMode === 'mufrodat' ? ' kata' : ' nama');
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
    ctx.fillText('Isi daftar dulu', cx, cx + 5);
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
    const hasArab = /[\u0600-\u06FF]/.test(names[i]);
    const fontSize = Math.max(10, Math.min(18, 320 / n));
    ctx.font = `bold ${fontSize}px ${hasArab ? '"Amiri", "Plus Jakarta Sans", sans-serif' : '"Plus Jakarta Sans", sans-serif'}`;
    const raw = hasArab ? names[i].split('(')[0].trim() : names[i];
    const nm = raw.length > 15 ? raw.slice(0, 14) + '…' : raw;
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
  const names = getWheelItems();
  const n = names.length;
  if (n < 2) {
    toast('Isi minimal 2 item di roda ya');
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
  const dur = 4200;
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
      const picked = names[w];
      const hasArab = /[\u0600-\u06FF]/.test(picked);
      const arabPart = hasArab ? picked.split('(')[0].trim() : '';
      $('spinner-winner-result').innerHTML = `
        <span class="w ${hasArab ? 'ar' : ''}">${esc(picked)}</span>
        ${
          arabPart
            ? `<button type="button" class="spk" style="display:inline-flex;margin-left:8px;vertical-align:middle" onclick="window.app.speakBioskopWord('${esc(arabPart)}')" aria-label="Dengarkan kata terpilih">
                <i class="fas fa-volume-high" aria-hidden="true"></i>
              </button>`
            : ''
        }`;
      if (arabPart) speak(arabPart);
      spinHistory = [picked, ...spinHistory].slice(0, 8);
      renderSpinnerHistory();
      loadSpinnerChallenge();
      fanfare();
      confetti();
      if ($('sp-remove')?.checked) {
        names.splice(w, 1);
        $('spinner-input-names').value = spinnerMode === 'mufrodat' ? names.join('\n') : names.join(', ');
        setTimeout(drawWheel, 1200);
      }
    }
  })(t0);
}

export function divideGroups() {
  const names = getWheelItems();
  const k = parseInt($('group-divide-count').value, 10);
  const box = $('group-results');
  const btn = $('btn-group');
  const copyBtn = $('btn-copy-groups');
  if (names.length < k) {
    toast('Jumlah item harus >= jumlah kelompok');
    return;
  }
  btn.disabled = true;
  if (copyBtn) copyBtn.classList.add('hidden');

  const draw = (g, rolling) =>
    g
      .map(
        (m, i) =>
          `<div class="gbox ${rolling ? 'rolling' : ''}" style="animation-delay:${rolling ? 0 : i * 0.14}s">
            <b>${rolling ? '<span class="spinning-ic">🎲</span> ' : ''}Kelompok ${i + 1}</b>
            ${m.map(n => `<span class="gname">${esc(n)}</span>`).join('')}
          </div>`
      )
      .join('');

  let ticks = 0;
  const iv = setInterval(() => {
    box.innerHTML = draw(splitGroups(names, k), true);
    beep(400 + Math.random() * 500, 0.03, 0.035);
    if (++ticks > 16) {
      clearInterval(iv);
      lastSplitGroups = splitGroups(names, k);
      box.innerHTML = draw(lastSplitGroups, false);
      if (copyBtn) copyBtn.classList.remove('hidden');
      fanfare();
      confetti();
      btn.disabled = false;
    }
  }, 85);
}

export async function copyGroupsToClipboard() {
  const text = formatGroupsForCopy(lastSplitGroups);
  if (!text) {
    toast('Bagi kelompok dulu sebelum menyalin');
    return;
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast('Daftar kelompok berhasil disalin!', 'ok');
  } catch {
    toast('Tidak dapat menyalin otomatis di perangkat ini', 'err');
  }
}
