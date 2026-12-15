import {
  ASSET_PATHS,
  MAHFUZHAT,
  MASCOT_GREETINGS,
  WELCOME_PHRASES,
  computeEarnedBadges,
  computeRankInfo,
  esc,
  getHeroById,
  pickWordOfTheDay,
  safeUrl
} from './logic.js';
import {
  $,
  ar,
  beep,
  claimDailyBonusState,
  closeModal,
  completedMeetings,
  confetti,
  config,
  dailyStreak,
  fanfare,
  gameProfile,
  masteredMufrodat,
  openModal,
  refreshDailyStreak,
  speak,
  state,
  toast,
  today
} from './state.js';

let dashboardSwitchViewFn = null;
export function setDashboardSwitchView(fn) {
  dashboardSwitchViewFn = fn;
}

export function avatarHTML(size) {
  const p = safeUrl(config.photo);
  const ini = (config.pengampu || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size / 2.7)}px">${
    p
      ? `<img src="${esc(p)}" alt="${esc(config.pengampu)}" referrerpolicy="no-referrer" onerror="this.remove()">`
      : esc(ini)
  }</div>`;
}

export function applyBranding() {
  document.title = config.title;
  const brandWordmark = $('nav-brand-title');
  if (brandWordmark) brandWordmark.textContent = config.title;

  if ($('display-site-title')) $('display-site-title').textContent = config.title;
  if ($('display-tagline')) $('display-tagline').textContent = config.tagline;
  if ($('display-ustaz-name')) $('display-ustaz-name').textContent = config.pengampu;
  if ($('ustaz-avatar-hero')) $('ustaz-avatar-hero').innerHTML = avatarHTML(46);
  if ($('ustaz-avatar-modal')) $('ustaz-avatar-modal').innerHTML = avatarHTML(96);
  if ($('pu-name')) $('pu-name').textContent = config.pengampu;
  if ($('pu-role')) $('pu-role').textContent = config.role;
  if ($('pw-title')) $('pw-title').textContent = config.title;
  if ($('pw-about')) $('pw-about').textContent = config.about;
  const vendorNoteEl = $('pw-vendor-note');
  if (vendorNoteEl) {
    const vn = String(config.vendorNote || '').trim();
    vendorNoteEl.textContent = vn;
    vendorNoteEl.classList.toggle('hidden', !vn);
  }
  const contactParts = [String(config.schoolAddress || '').trim(), String(config.schoolContact || '').trim()].filter(Boolean);
  const contactText = contactParts.join(' · ');
  const pwContactEl = $('pw-contact');
  if (pwContactEl) {
    pwContactEl.textContent = contactText;
    pwContactEl.classList.toggle('hidden', !contactText);
  }
  const footerContactEl = $('footer-contact');
  if (footerContactEl) {
    footerContactEl.textContent = contactText;
    footerContactEl.classList.toggle('hidden', !contactText);
  }
  const logoSrc = safeUrl(config.schoolLogo) || ASSET_PATHS.emblem;
  if ($('academy-logo-hero')) $('academy-logo-hero').src = logoSrc;
  if ($('academy-logo-modal')) $('academy-logo-modal').src = logoSrc;
  if ($('footer-copy')) $('footer-copy').textContent = '© ' + new Date().getFullYear() + ' ' + config.title;

  ['7', '8', '9'].forEach(c => {
    const descEl = $('cdesc-' + c);
    if (descEl) descEl.textContent = config.classDesc[c] || '';
    const statEl = $('cmeta-' + c);
    if (statEl) {
      const babs = (config.bab[c] || []).length;
      const words = (config.mufrodat || []).filter(m => String(m.cls) === c).length;
      statEl.textContent = `Fase D · ${babs} Bab · ${words} Mufrodat`;
    }
  });
}

export function renderWelcomePhrase(anim = false) {
  const p = WELCOME_PHRASES[state.welcomeIdx % WELCOME_PHRASES.length];
  const wrap = $('welcome-kinetic-box');
  const apply = () => {
    if ($('welcome-ar-text')) $('welcome-ar-text').textContent = ar(p.ar);
    if ($('welcome-id-text')) $('welcome-id-text').textContent = p.id;
    if ($('welcome-sub-text')) $('welcome-sub-text').textContent = p.sub;
  };
  if (!anim || !wrap) {
    apply();
    return;
  }
  wrap.classList.add('is-swapping');
  setTimeout(() => {
    apply();
    wrap.classList.remove('is-swapping');
  }, 240);
}

export function spawnHijaiyahBurst(originEl) {
  const host = originEl && originEl.getBoundingClientRect ? originEl : $('qitthun-mascot-btn');
  if (!host) return;
  const r = host.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const glyphs = ['أ', 'ب', 'ت', '✦', 'ع'];
  glyphs.forEach((ch, i) => {
    const el = document.createElement('span');
    el.className = 'hijaiyah-particle';
    el.textContent = ch;
    const angle = (-Math.PI * 0.85) + (i / (glyphs.length - 1)) * (Math.PI * 0.7);
    const dist = 38 + (i % 2) * 18;
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.setProperty('--tx', `${Math.round(Math.cos(angle) * dist)}px`);
    el.style.setProperty('--ty', `${Math.round(Math.sin(angle) * dist - 14)}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 750);
  });
}

export function nextWelcomePhrase(withSound = false, originEl = null) {
  state.welcomeIdx = (state.welcomeIdx + 1) % WELCOME_PHRASES.length;
  renderWelcomePhrase(true);
  if (withSound) {
    beep(820, 0.06, 0.05);
    spawnHijaiyahBurst(originEl);
  }
}

export function renderMahf(anim = false) {
  const m = MAHFUZHAT[state.mahf % MAHFUZHAT.length];
  const apply = () => {
    if ($('mahfuzhat-arabic')) $('mahfuzhat-arabic').textContent = ar(m.ar);
    if ($('mahfuzhat-translation')) $('mahfuzhat-translation').textContent = '"' + m.id + '"';
  };
  if (!anim) {
    apply();
    return;
  }
  const t = $('mahf-txt');
  if (!t) {
    apply();
    return;
  }
  t.classList.add('out');
  setTimeout(() => {
    apply();
    t.classList.remove('out');
  }, 280);
}

export function nextMahfuzhat() {
  state.mahf = (state.mahf + 1) % MAHFUZHAT.length;
  renderMahf(true);
}

/* ===================== GALERI BANNER & POSTER ===================== */
export function renderBannerCarousel() {
  const stage = $('banner-stage');
  const dots = $('banner-dots');
  const counter = $('banner-counter');
  if (!stage) return;

  const list = config.banners || [];
  if (!list.length) {
    stage.innerHTML = `<div class="empty">Belum ada banner. Klik "Buat Poster / Banner" untuk mendesain yang pertama.</div>`;
    if (dots) dots.innerHTML = '';
    if (counter) counter.textContent = '0 / 0';
    return;
  }

  if (state.bannerIdx >= list.length) state.bannerIdx = 0;
  if (state.bannerIdx < 0) state.bannerIdx = list.length - 1;
  const b = list[state.bannerIdx];
  const isPoster = b.format === '3:4';
  const bgSrc = safeUrl(b.bgImage) || ASSET_PATHS.bannerSapphire;

  if (b.renderedImage) {
    stage.innerHTML = `
      <div class="banner-slide ${isPoster ? 'is-poster' : ''}">
        <div class="banner-rendered-wrap">
          <img src="${esc(b.renderedImage)}" alt="${esc(b.title)}" class="banner-rendered-img" referrerpolicy="no-referrer">
        </div>
        <div class="banner-caption-bar">
          <div>
            <div class="banner-meta">${esc(b.kicker || 'Poster Digital')} · ${esc(b.format || '16:9')}</div>
            <h3>${esc(b.title)}</h3>
          </div>
          <button type="button" class="btn-glass-dark" onclick="window.app.openBannerLightbox(${state.bannerIdx})">
            <i class="fas fa-expand"></i> Perbesar
          </button>
        </div>
      </div>`;
  } else {
    stage.innerHTML = `
      <div class="banner-slide ${isPoster ? 'is-poster' : ''}">
        <img src="${esc(bgSrc)}" alt="${esc(b.title)}" class="banner-bg-img" referrerpolicy="no-referrer">
        <div class="banner-scrim"></div>
        <div class="banner-overlay-content">
          <div class="banner-meta">${esc(b.kicker || "Baitul 'Arabiyyah MIMHa")}</div>
          ${b.arab ? `<div class="banner-ar">${esc(ar(b.arab))}</div>` : ''}
          <h3>${esc(b.title)}</h3>
          ${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ''}
          <div class="banner-foot-row">
            <span>${esc(b.footer || config.pengampu)}</span>
            <button type="button" class="btn-glass-light" onclick="window.app.openBannerLightbox(${state.bannerIdx})">
              <i class="fas fa-expand"></i> Lihat Penuh
            </button>
          </div>
        </div>
      </div>`;
  }

  if (counter) counter.textContent = `${state.bannerIdx + 1} / ${list.length}`;
  if (dots) {
    dots.innerHTML = list
      .map(
        (item, idx) =>
          `<button type="button" class="bdot ${idx === state.bannerIdx ? 'on' : ''}" onclick="window.app.goToBanner(${idx})" aria-label="Lihat banner ${idx + 1}: ${esc(item.title)}"></button>`
      )
      .join('');
  }
}

export function nextBanner() {
  const len = (config.banners || []).length;
  if (!len) return;
  state.bannerIdx = (state.bannerIdx + 1) % len;
  renderBannerCarousel();
}

export function prevBanner() {
  const len = (config.banners || []).length;
  if (!len) return;
  state.bannerIdx = (state.bannerIdx - 1 + len) % len;
  renderBannerCarousel();
}

export function goToBanner(idx) {
  state.bannerIdx = idx;
  renderBannerCarousel();
}

export function openBannerLightbox(idx) {
  const list = config.banners || [];
  const b = list[idx];
  if (!b) return;
  const body = $('lightbox-banner-body');
  if (!body) return;

  if (b.renderedImage) {
    body.innerHTML = `
      <img src="${esc(b.renderedImage)}" alt="${esc(b.title)}" class="lightbox-img" referrerpolicy="no-referrer">
      <div class="lightbox-meta">
        <h4>${esc(b.title)}</h4>
        ${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ''}
      </div>`;
  } else {
    const bgSrc = safeUrl(b.bgImage) || ASSET_PATHS.bannerSapphire;
    body.innerHTML = `
      <div class="lightbox-card">
        <img src="${esc(bgSrc)}" alt="${esc(b.title)}" class="banner-bg-img" referrerpolicy="no-referrer">
        <div class="banner-scrim"></div>
        <div class="banner-overlay-content">
          <div class="banner-meta">${esc(b.kicker || '')}</div>
          ${b.arab ? `<div class="banner-ar">${esc(ar(b.arab))}</div>` : ''}
          <h3>${esc(b.title)}</h3>
          ${b.subtitle ? `<p>${esc(b.subtitle)}</p>` : ''}
          <div class="banner-foot-row"><span>${esc(b.footer || '')}</span></div>
        </div>
      </div>`;
  }
  openModal('modal-banner-lightbox');
}

/* ===================== GAME SHOWCASE POSTER & PUSAT FITUR ===================== */
export function renderFeatureCounts() {
  const wordsCount = (config.mufrodat || []).length;
  const videosCount = (config.videos || []).length;
  const bannerCount = (config.banners || []).length;
  const presetCount = Object.keys(config.spinner || {}).length;

  if ($('fc-meta-mufrodat')) $('fc-meta-mufrodat').textContent = `${wordsCount} Kosakata · Audio`;
  if ($('fc-meta-bioskop')) $('fc-meta-bioskop').textContent = `${videosCount} Video · Edukasi`;
  if ($('fc-meta-spinner')) $('fc-meta-spinner').textContent = `${presetCount} Preset Kelas · Kelompok`;
  if ($('fc-meta-poster')) $('fc-meta-poster').textContent = `${bannerCount} Karya Terpasang`;
}

export function getCurrentBadgeSummary() {
  const st = refreshDailyStreak();
  return computeEarnedBadges({
    masteredCount: masteredMufrodat.length,
    meetingsCount: completedMeetings.length,
    flashQuizDone: gameProfile.flashQuizDone || 0,
    streakCount: st.count || 0,
    gamesPlayed: gameProfile.gamesPlayed || 0,
    coins: gameProfile.coins || 0
  });
}

export function renderGamePosterSummary() {
  renderFeatureCounts();
  const hero = getHeroById(gameProfile.heroId);
  const rank = computeRankInfo(gameProfile.xp);
  const badges = getCurrentBadgeSummary();

  if ($('poster-game-img')) $('poster-game-img').src = ASSET_PATHS.gamePoster;
  if ($('poster-game-rank')) {
    $('poster-game-rank').textContent = `Lv.${rank.level} ${rank.title} · ${hero.name}`;
  }
  if ($('poster-game-coins')) $('poster-game-coins').textContent = String(gameProfile.coins || 0);
  if ($('poster-game-best')) $('poster-game-best').textContent = String(gameProfile.bestScore || 0);
  if ($('poster-game-badges')) $('poster-game-badges').textContent = `${badges.unlockedCount}/${badges.totalCount}`;
}

export function renderMascotAndStreak() {
  const st = refreshDailyStreak();
  const labelEl = $('hero-streak-label');
  if (labelEl) {
    labelEl.textContent = `🔥 ${st.count} Hari`;
  }
  const greet = MASCOT_GREETINGS[state.mascotIdx % MASCOT_GREETINGS.length];
  const bubble = $('mascot-bubble');
  if (bubble && greet) {
    bubble.innerHTML = `<span class="mascot-bubble-ar">${esc(ar(greet.ar))}</span><small>${esc(greet.id)}</small>`;
  }
}

export function cycleMascotBubble() {
  state.mascotIdx = (state.mascotIdx + 1) % MASCOT_GREETINGS.length;
  renderMascotAndStreak();
}

export function interactWithMascot() {
  const btn = $('qitthun-mascot-btn');
  if (btn) {
    btn.classList.remove('is-hopping');
    void btn.offsetWidth;
    btn.classList.add('is-hopping');
  }
  beep(880, 0.07, 0.06);
  setTimeout(() => beep(1100, 0.08, 0.05), 85);
  spawnHijaiyahBurst(btn);
  cycleMascotBubble();
  openDailyMissionModal();
}

export function speakWordOfTheDay() {
  const word = pickWordOfTheDay(config.mufrodat, today());
  if (word?.arab) speak(word.arab);
}

export function renderDailyMissionModal() {
  const body = $('daily-mission-body');
  const sub = $('mission-streak-sub');
  if (!body) return;
  const st = refreshDailyStreak();
  const todayStr = today();
  const claimedToday = st.claimedDate === todayStr;
  const word = pickWordOfTheDay(config.mufrodat, todayStr);
  const masteredCount = masteredMufrodat.length;
  const meetingsCount = completedMeetings.length;

  if (sub) {
    sub.textContent = `Streak Belajar: 🔥 ${st.count} Hari Berturut-turut · ${gameProfile.coins || 0} Koin Desa`;
  }

  const badges = getCurrentBadgeSummary();

  body.innerHTML = `
    <div class="mission-wotd-card">
      <div class="mission-wotd-top">
        <span>Kata Arab Hari Ini (Kalimatul Yaum)</span>
        <button type="button" class="spk" aria-label="Dengarkan kata hari ini" onclick="window.app.speakWordOfTheDay()">
          <i class="fas fa-volume-high" aria-hidden="true"></i>
        </button>
      </div>
      <div class="mission-wotd-ar arabic" dir="rtl">${esc(ar(word.arab))}</div>
      ${word.latin ? `<div class="mission-wotd-latin">${esc(word.latin)}</div>` : ''}
      <div class="mission-wotd-id">${esc(word.text)}</div>
      ${
        word.example
          ? `<div class="mission-wotd-ex">
              <div class="arabic" dir="rtl">${esc(ar(word.example))}</div>
              ${word.exampleMeaning ? `<small>${esc(word.exampleMeaning)}</small>` : ''}
            </div>`
          : ''
      }
    </div>

    <div class="mission-list">
      <div class="mission-row ${masteredCount > 0 ? 'is-done' : ''}">
        <div>
          <b>Tandai Mufrodat Hafal</b>
          <small>${masteredCount} kosakata sudah ditandai hafal</small>
        </div>
        <button type="button" class="btn-soft-sm" onclick="window.app.closeModal('modal-daily-mission');window.app.switchView('mufrodat')">Buka Mufrodat</button>
      </div>
      <div class="mission-row ${meetingsCount > 0 ? 'is-done' : ''}">
        <div>
          <b>Pelajari Materi Ruang Kelas</b>
          <small>${meetingsCount} pertemuan telah ditandai selesai</small>
        </div>
        <button type="button" class="btn-soft-sm" onclick="window.app.closeModal('modal-daily-mission');window.app.scrollToClasses()">Pilih Kelas</button>
      </div>
      <div class="mission-row ${(gameProfile.gamesPlayed || 0) > 0 ? 'is-done' : ''}">
        <div>
          <b>Jelajahi Desa Hikmah &amp; Duel</b>
          <small>Skor Terbaik: ${gameProfile.bestScore || 0}</small>
        </div>
        <button type="button" class="btn-soft-sm" onclick="window.app.closeModal('modal-daily-mission');window.app.openGameArena(false)">Masuk Desa</button>
      </div>
    </div>

    <div class="badges-section">
      <div class="badges-head">
        <span>🏅 Koleksi Lencana Santri</span>
        <strong class="tabular-num">${badges.unlockedCount} / ${badges.totalCount} Terbuka</strong>
      </div>
      <div class="badges-grid">
        ${badges.all
          .map(
            b => `<div class="badge-tile ${b.unlocked ? 'is-unlocked' : 'is-locked'}" title="${esc(b.desc)}">
              <div class="badge-ico" aria-hidden="true">${b.icon}</div>
              <div class="badge-ar arabic">${esc(ar(b.arab))}</div>
              <div class="badge-title">${esc(b.title)}</div>
              <small>${esc(b.desc)}</small>
            </div>`
          )
          .join('')}
      </div>
    </div>

    <div class="mission-claim-bar">
      <button type="button" id="btn-claim-daily-bonus" class="btn" style="width:100%" ${claimedToday ? 'disabled' : ''} onclick="window.app.claimDailyBonus()">
        <i class="fas ${claimedToday ? 'fa-circle-check' : 'fa-gift'}" aria-hidden="true"></i>
        ${claimedToday ? 'Bonus Harian Hari Ini Sudah Diklaim' : 'Klaim Bonus Harian (+15 Koin & +20 XP)'}
      </button>
    </div>
  `;
}

export function openDailyMissionModal() {
  renderDailyMissionModal();
  openModal('modal-daily-mission');
}

export function openGuideModal() {
  const titleEl = $('guide-modal-title');
  const body = $('guide-body');
  if (titleEl) titleEl.textContent = `Panduan · ${config.title}`;
  if (!body) return;
  const contactLine = [String(config.schoolAddress || '').trim(), String(config.schoolContact || '').trim()].filter(Boolean).join(' · ');
  body.innerHTML = `
    <div class="guide-grid">
      <article class="guide-card">
        <div class="guide-card-head"><span>🏫</span><b>1. Ruang Kelas &amp; Cek Nilai NISN</b></div>
        <p>Masuk ke Kelas 7, 8, atau 9 menggunakan kata kunci kelas dari guru pengampu (${esc(config.pengampu)}). Pelajari Alur Pertemuan, Kaidah, Hiwar ber-audio, dan cek rekap nilai dengan NISN.</p>
      </article>
      <article class="guide-card">
        <div class="guide-card-head"><span>📖</span><b>2. Bank Mufrodat &amp; Kuis Kilat</b></div>
        <p>Gunakan fitur suara Arab (kecepatan bisa diatur 0.6x–1.0x di Pengaturan), mode Kartu Hafalan, serta tantangan <b>Kuis Kilat 5 Soal</b> untuk mengumpulkan Koin Desa &amp; Lencana Santri.</p>
      </article>
      <article class="guide-card">
        <div class="guide-card-head"><span>🏰</span><b>3. Desa Hikmah &amp; Piagam PNG</b></div>
        <p>Belanja kostum/pet, berkebun, memancing, atau berduel di Desa Hikmah. Tuntaskan 100% pertemuan Bab atau raih KKM di Kuis untuk mengunduh <b>Piagam Penghargaan Belajar (PNG)</b>.</p>
      </article>
      <article class="guide-card">
        <div class="guide-card-head"><span>🍳</span><b>4. Dapur Admin &amp; Paket Sekolah</b></div>
        <p>Guru/Admin dapat mengubah identitas lembaga, logo sekolah, sandi kelas, bank mufrodat/soal, nilai sekelas + CSV, hingga mengunduh <b>Paket Sekolah Siap Pasang (.json)</b> di menu Cadangan.</p>
      </article>
    </div>
    ${
      contactLine || config.vendorNote
        ? `<div class="guide-footer-note">
            ${contactLine ? `<div><i class="fas fa-location-dot" aria-hidden="true"></i> ${esc(contactLine)}</div>` : ''}
            ${config.vendorNote ? `<div><i class="fas fa-shield-halved" aria-hidden="true"></i> ${esc(config.vendorNote)}</div>` : ''}
          </div>`
        : ''
    }
    <div style="display:flex;justify-content:flex-end;margin-top:14px">
      <button type="button" class="btn" onclick="window.app.closeModal('modal-guide')">Mengerti, Tutup Panduan</button>
    </div>
  `;
  openModal('modal-guide');
}

export function claimDailyBonus() {
  const res = claimDailyBonusState();
  if (!res.ok) {
    toast('Bonus hari ini sudah kamu klaim. Kembali lagi besok ya!', '');
    renderDailyMissionModal();
    return;
  }
  confetti();
  fanfare();
  toast(`MasyaAllah! +${res.rewardCoins} Koin Desa & +${res.rewardXp} XP diklaim!`, 'ok');
  renderMascotAndStreak();
  renderGamePosterSummary();
  renderDailyMissionModal();
}

export function renderDashboardAll() {
  applyBranding();
  renderWelcomePhrase(false);
  renderMascotAndStreak();
  renderMahf(false);
  renderBannerCarousel();
  renderGamePosterSummary();
}


