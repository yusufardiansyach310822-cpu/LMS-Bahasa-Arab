import {
  ASSET_PATHS,
  DEFAULT_BANNERS,
  POSTER_TEMPLATES,
  POSTER_THEMES,
  clone,
  esc,
  validateBannerInput,
  wrapWordsByLimit
} from './logic.js';
import { $, config, confirmDialog, persist, toast, today } from './state.js';

const imageCache = new Map();

function loadImageCached(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);
  const p = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, p);
  return p;
}

export const posterDraft = {
  format: '16:9',
  theme: 'sapphire',
  kicker: POSTER_TEMPLATES[0].kicker,
  arab: POSTER_TEMPLATES[0].arab,
  title: POSTER_TEMPLATES[0].title,
  subtitle: POSTER_TEMPLATES[0].subtitle,
  footer: POSTER_TEMPLATES[0].footer,
  showFrame: true,
  showLanterns: true,
  showEmblem: true,
  customBg: ''
};

export function initPosterStudio() {
  const tplBox = $('poster-templates');
  if (tplBox) {
    tplBox.innerHTML = POSTER_TEMPLATES.map(
      t => `<button type="button" class="studio-chip" onclick="window.app.applyPosterTemplate('${t.id}')">${esc(t.label)}</button>`
    ).join('');
  }

  const thBox = $('poster-themes');
  if (thBox) {
    thBox.innerHTML = Object.entries(POSTER_THEMES)
      .map(
        ([k, th]) =>
          `<button type="button" class="studio-theme-btn ${posterDraft.theme === k ? 'on' : ''}" data-pt="${k}" onclick="window.app.setPosterTheme('${k}')">
            <span class="swatch" style="background:linear-gradient(135deg,${th.bg1},${th.bg2});border-color:${th.accent}"></span>
            <span>${esc(th.name)}</span>
          </button>`
      )
      .join('');
  }

  syncPosterInputs();
  renderPosterCanvas();
  renderInstalledBannersList();
}

function syncPosterInputs() {
  if ($('ps-kicker')) $('ps-kicker').value = posterDraft.kicker;
  if ($('ps-arab')) $('ps-arab').value = posterDraft.arab;
  if ($('ps-title')) $('ps-title').value = posterDraft.title;
  if ($('ps-subtitle')) $('ps-subtitle').value = posterDraft.subtitle;
  if ($('ps-footer')) $('ps-footer').value = posterDraft.footer;
  if ($('ps-frame')) $('ps-frame').checked = posterDraft.showFrame;
  if ($('ps-lanterns')) $('ps-lanterns').checked = posterDraft.showLanterns;
  if ($('ps-emblem')) $('ps-emblem').checked = posterDraft.showEmblem;
  document.querySelectorAll('[data-pfmt]').forEach(b => {
    b.classList.toggle('on', b.dataset.pfmt === posterDraft.format);
  });
  document.querySelectorAll('[data-pt]').forEach(b => {
    b.classList.toggle('on', b.dataset.pt === posterDraft.theme);
  });
}

export function setPosterFormat(fmt) {
  posterDraft.format = fmt === '3:4' ? '3:4' : '16:9';
  syncPosterInputs();
  renderPosterCanvas();
}

export function setPosterTheme(themeKey) {
  if (!POSTER_THEMES[themeKey]) return;
  posterDraft.theme = themeKey;
  posterDraft.customBg = '';
  syncPosterInputs();
  renderPosterCanvas();
}

export function applyPosterTemplate(id) {
  const t = POSTER_TEMPLATES.find(x => x.id === id);
  if (!t) return;
  posterDraft.format = t.format;
  posterDraft.theme = t.theme;
  posterDraft.kicker = t.kicker;
  posterDraft.arab = t.arab;
  posterDraft.title = t.title;
  posterDraft.subtitle = t.subtitle;
  posterDraft.footer = t.footer;
  posterDraft.customBg = '';
  syncPosterInputs();
  renderPosterCanvas();
}

export function updatePosterDraftFromInputs() {
  posterDraft.kicker = $('ps-kicker')?.value || '';
  posterDraft.arab = $('ps-arab')?.value || '';
  posterDraft.title = $('ps-title')?.value || '';
  posterDraft.subtitle = $('ps-subtitle')?.value || '';
  posterDraft.footer = $('ps-footer')?.value || '';
  posterDraft.showFrame = !!$('ps-frame')?.checked;
  posterDraft.showLanterns = !!$('ps-lanterns')?.checked;
  posterDraft.showEmblem = !!$('ps-emblem')?.checked;
  renderPosterCanvas();
}

export function insertPosterArab(snippet) {
  const inp = $('ps-arab');
  if (!inp) return;
  inp.value = snippet;
  posterDraft.arab = snippet;
  renderPosterCanvas();
}

export function handlePosterBgUpload(file) {
  if (!file) return;
  if (file.size > 2.5 * 1024 * 1024) {
    toast('Ukuran gambar maksimal 2.5 MB', 'err');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    posterDraft.customBg = String(reader.result || '');
    renderPosterCanvas();
    toast('Latar gambar berhasil dimuat', 'ok');
  };
  reader.readAsDataURL(file);
}

export function clearPosterCustomBg() {
  posterDraft.customBg = '';
  if ($('ps-upload')) $('ps-upload').value = '';
  renderPosterCanvas();
}

function drawGeometricBorder(ctx, w, h, color, pad) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.4;
  ctx.strokeRect(pad + 10, pad + 10, w - (pad + 10) * 2, h - (pad + 10) * 2);

  // Corner diamonds
  const corners = [
    [pad, pad],
    [w - pad, pad],
    [pad, h - pad],
    [w - pad, h - pad]
  ];
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = color;
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  });
  ctx.restore();
}

function drawLantern(ctx, x, topY, len, scale, color) {
  ctx.save();
  ctx.translate(x, topY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, len);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-14, len + 12);
  ctx.quadraticCurveTo(0, len, 14, len + 12);
  ctx.lineTo(18, len + 46);
  ctx.quadraticCurveTo(0, len + 58, -18, len + 46);
  ctx.closePath();
  ctx.globalAlpha = 0.28;
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, len + 29, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export async function renderPosterCanvas() {
  const cvs = $('poster-canvas');
  if (!cvs) return;
  const isPortrait = posterDraft.format === '3:4';
  const W = isPortrait ? 900 : 1200;
  const H = isPortrait ? 1200 : 675;
  cvs.width = W;
  cvs.height = H;
  cvs.dataset.format = posterDraft.format;

  const ctx = cvs.getContext('2d');
  const th = POSTER_THEMES[posterDraft.theme] || POSTER_THEMES.sapphire;

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Background image if selected/uploaded
  const bgSrc = posterDraft.customBg || th.bgImage;
  if (bgSrc) {
    const img = await loadImageCached(bgSrc);
    if (img) {
      const scale = Math.max(W / img.width, H / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // Contrast scrim so text is always crisp
      ctx.fillStyle = th.light ? 'rgba(249, 246, 236, 0.72)' : 'rgba(9, 17, 34, 0.64)';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Subtle decorative glow orbs
  ctx.save();
  ctx.globalAlpha = th.light ? 0.12 : 0.2;
  const g1 = ctx.createRadialGradient(W * 0.85, H * 0.15, 20, W * 0.85, H * 0.15, W * 0.35);
  g1.addColorStop(0, th.accent);
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  if (posterDraft.showFrame) {
    drawGeometricBorder(ctx, W, H, th.accent, isPortrait ? 42 : 30);
  }

  if (posterDraft.showLanterns) {
    drawLantern(ctx, isPortrait ? 115 : 100, isPortrait ? 42 : 30, isPortrait ? 55 : 38, 0.9, th.accent);
    drawLantern(ctx, W - (isPortrait ? 115 : 100), isPortrait ? 42 : 30, isPortrait ? 75 : 52, 1.05, th.accent);
  }

  // Optional emblem
  if (posterDraft.showEmblem) {
    const emblem = await loadImageCached(ASSET_PATHS.emblem);
    if (emblem) {
      const r = isPortrait ? 48 : 38;
      const ex = W / 2;
      const ey = isPortrait ? 140 : 96;
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(emblem, ex - r, ey - r, r * 2, r * 2);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Typography layout
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let cursorY = posterDraft.showEmblem ? (isPortrait ? 240 : 176) : (isPortrait ? 160 : 120);

  if (posterDraft.kicker.trim()) {
    ctx.fillStyle = th.accent;
    ctx.font = `700 ${isPortrait ? 22 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(posterDraft.kicker.trim().toUpperCase(), W / 2, cursorY);
    cursorY += isPortrait ? 68 : 54;
  }

  if (posterDraft.arab.trim()) {
    ctx.fillStyle = th.light ? '#065f46' : '#fde68a';
    ctx.font = `700 ${isPortrait ? 66 : 56}px "Aref Ruqaa", "Amiri", serif`;
    const arLines = wrapWordsByLimit(posterDraft.arab.trim(), isPortrait ? 26 : 38);
    arLines.slice(0, 2).forEach(line => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += isPortrait ? 86 : 70;
    });
    cursorY += 10;
  }

  if (posterDraft.title.trim()) {
    ctx.fillStyle = th.text;
    const tSize = isPortrait ? 54 : 46;
    ctx.font = `800 ${tSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
    const tLines = wrapWordsByLimit(posterDraft.title.trim(), isPortrait ? 24 : 34);
    tLines.slice(0, 3).forEach(line => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += tSize * 1.24;
    });
    cursorY += 16;
  }

  if (posterDraft.subtitle.trim()) {
    ctx.fillStyle = th.subtext;
    const sSize = isPortrait ? 27 : 23;
    ctx.font = `500 ${sSize}px "Plus Jakarta Sans", sans-serif`;
    const sLines = wrapWordsByLimit(posterDraft.subtitle.trim(), isPortrait ? 40 : 58);
    sLines.slice(0, 4).forEach(line => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += sSize * 1.48;
    });
  }

  // Footer bar
  if (posterDraft.footer.trim()) {
    const fy = H - (isPortrait ? 92 : 66);
    ctx.save();
    ctx.strokeStyle = th.accent;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.25, fy - 28);
    ctx.lineTo(W * 0.75, fy - 28);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = th.accent;
    ctx.font = `700 ${isPortrait ? 22 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(posterDraft.footer.trim(), W / 2, fy);
  }
}

export async function downloadPosterPng() {
  await renderPosterCanvas();
  const cvs = $('poster-canvas');
  if (!cvs) return;
  const link = document.createElement('a');
  const slug = (posterDraft.title || 'poster-arabic')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32);
  link.download = `${slug || 'poster'}-${posterDraft.format.replace(':', 'x')}.png`;
  link.href = cvs.toDataURL('image/png');
  link.click();
  toast('Poster berhasil diunduh sebagai PNG', 'ok');
}

export async function publishPosterToDashboard() {
  const check = validateBannerInput(posterDraft);
  if (!check.ok) {
    toast(check.error, 'err');
    return;
  }
  await renderPosterCanvas();
  const cvs = $('poster-canvas');
  const renderedDataUrl = cvs ? cvs.toDataURL('image/jpeg', 0.86) : '';
  const th = POSTER_THEMES[posterDraft.theme] || POSTER_THEMES.sapphire;
  const item = {
    id: 'bn-' + Date.now(),
    format: posterDraft.format,
    theme: posterDraft.theme,
    bgImage: posterDraft.customBg || th.bgImage || ASSET_PATHS.bannerSapphire,
    renderedImage: renderedDataUrl,
    kicker: posterDraft.kicker.trim() || "Baitul 'Arabiyyah MIMHa",
    arab: check.data.arab,
    title: check.data.title,
    subtitle: check.data.subtitle,
    footer: posterDraft.footer.trim() || config.pengampu,
    createdAt: today()
  };

  config.banners = [item, ...(config.banners || [])];
  const saved = await persist('Poster & Banner dipasang ke halaman utama!');
  if (saved) {
    renderInstalledBannersList();
  }
}

export function renderInstalledBannersList() {
  const box = $('poster-installed-list');
  if (!box) return;
  const list = config.banners || [];
  if (!list.length) {
    box.innerHTML = '<div class="empty">Belum ada banner terpasang. Desain di atas lalu klik Pasang ke Halaman Utama.</div>';
    return;
  }
  box.innerHTML = list
    .map(
      (b, idx) => `
      <div class="installed-banner-row">
        <div class="thumb">
          <img src="${esc(b.renderedImage || b.bgImage || ASSET_PATHS.bannerSapphire)}" alt="${esc(b.title)}" referrerpolicy="no-referrer">
        </div>
        <div class="meta">
          <div class="kicker">${esc(b.format || '16:9')} · ${esc(b.kicker || 'Banner LMS')}</div>
          <strong>${esc(b.title)}</strong>
          ${b.arab ? `<div class="ar-mini">${esc(b.arab)}</div>` : ''}
        </div>
        <div class="actions">
          <button type="button" class="btn-soft-sm" onclick="window.app.openBannerLightbox(${idx})">Lihat</button>
          <button type="button" class="btn-danger-sm" onclick="window.app.removeBanner(${idx})" aria-label="Hapus ${esc(b.title)}">Hapus</button>
        </div>
      </div>`
    )
    .join('');
}

export async function removeBanner(idx) {
  const list = config.banners || [];
  const target = list[idx];
  if (!target) return;
  const ok = await confirmDialog(`Hapus banner "${target.title}" dari galeri utama?`, 'Hapus Banner');
  if (!ok) return;
  config.banners.splice(idx, 1);
  if (!config.banners.length) {
    config.banners = clone(DEFAULT_BANNERS.slice(0, 1));
    toast('Banner default dipertahankan agar galeri tidak kosong');
  }
  await persist('Banner diperbarui');
  renderInstalledBannersList();
}
