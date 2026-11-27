import {
  ASSET_PATHS,
  MAHFUZHAT,
  WELCOME_PHRASES,
  computeRankInfo,
  esc,
  getHeroById,
  safeUrl
} from './logic.js';
import {
  $,
  ar,
  beep,
  config,
  gameProfile,
  openModal,
  state
} from './state.js';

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

export function nextWelcomePhrase(withSound = false) {
  state.welcomeIdx = (state.welcomeIdx + 1) % WELCOME_PHRASES.length;
  renderWelcomePhrase(true);
  if (withSound) beep(820, 0.06, 0.05);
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

export function renderGamePosterSummary() {
  renderFeatureCounts();
  const hero = getHeroById(gameProfile.heroId);
  const rank = computeRankInfo(gameProfile.xp);

  if ($('poster-game-img')) $('poster-game-img').src = ASSET_PATHS.gamePoster;
  if ($('poster-game-rank')) {
    $('poster-game-rank').textContent = `Lv.${rank.level} ${rank.title} · ${hero.name}`;
  }
  if ($('poster-game-coins')) $('poster-game-coins').textContent = String(gameProfile.coins || 0);
  if ($('poster-game-best')) $('poster-game-best').textContent = String(gameProfile.bestScore || 0);
}

export function renderDashboardAll() {
  applyBranding();
  renderWelcomePhrase(false);
  renderMahf(false);
  renderBannerCarousel();
  renderGamePosterSummary();
}

