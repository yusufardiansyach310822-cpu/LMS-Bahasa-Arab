import {
  ASSET_PATHS,
  DEFAULT_BANNERS,
  POSTER_ARAB_FONTS,
  POSTER_STICKERS,
  POSTER_TEMPLATES,
  POSTER_THEMES,
  clone,
  esc,
  pickRandomMufrodatSummary,
  reorderArrayItem,
  validateBannerInput,
  wrapWordsByLimit
} from './logic.js';
import { $, config, confirmDialog, persist, sessionState, toast, today } from './state.js';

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

let posterRenderSeq = 0;
let editingBannerIdx = null;

export const posterDraft = {
  format: '16:9',
  theme: 'sapphire',
  kicker: POSTER_TEMPLATES[0].kicker,
  arab: POSTER_TEMPLATES[0].arab,
  title: POSTER_TEMPLATES[0].title,
  subtitle: POSTER_TEMPLATES[0].subtitle,
  footer: POSTER_TEMPLATES[0].footer,
  arabFont: 'ruqaa',
  arabSize: 'md',
  sticker: 'moon',
  showFrame: true,
  showLanterns: true,
  showEmblem: true,
  customBg: '',
  customPhoto: ''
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

  const stBox = $('poster-stickers');
  if (stBox) {
    stBox.innerHTML = POSTER_STICKERS.map(
      st =>
        `<button type="button" class="studio-chip ${posterDraft.sticker === st.id ? 'on' : ''}" data-pstk="${st.id}" onclick="window.app.setPosterSticker('${st.id}')">${esc(st.label)}</button>`
    ).join('');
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
  if ($('ps-arab-font')) $('ps-arab-font').value = posterDraft.arabFont;
  if ($('ps-frame')) $('ps-frame').checked = posterDraft.showFrame;
  if ($('ps-lanterns')) $('ps-lanterns').checked = posterDraft.showLanterns;
  if ($('ps-emblem')) $('ps-emblem').checked = posterDraft.showEmblem;
  if ($('btn-clear-ps-photo')) $('btn-clear-ps-photo').classList.toggle('hidden', !posterDraft.customPhoto);

  const canEdit = Boolean(sessionState.perms?.canEditLmsContent);
  const roNotice = $('poster-readonly-notice');
  if (roNotice) roNotice.classList.toggle('hidden', canEdit);

  const editBadge = $('poster-edit-badge');
  if (editBadge) editBadge.classList.toggle('hidden', !canEdit || editingBannerIdx === null);
  const pubBtn = $('btn-publish-poster');
  if (pubBtn) {
    pubBtn.classList.toggle('hidden', !canEdit);
    pubBtn.innerHTML =
      editingBannerIdx !== null
        ? '<i class="fas fa-check" aria-hidden="true"></i> Simpan Perubahan Banner'
        : '<i class="fas fa-thumbtack" aria-hidden="true"></i> Pasang ke Halaman Utama';
  }

  document.querySelectorAll('[data-pfmt]').forEach(b => {
    b.classList.toggle('on', b.dataset.pfmt === posterDraft.format);
  });
  document.querySelectorAll('[data-pt]').forEach(b => {
    b.classList.toggle('on', b.dataset.pt === posterDraft.theme);
  });
  document.querySelectorAll('[data-pasz]').forEach(b => {
    b.classList.toggle('on', b.dataset.pasz === posterDraft.arabSize);
  });
  document.querySelectorAll('[data-pstk]').forEach(b => {
    b.classList.toggle('on', b.dataset.pstk === posterDraft.sticker);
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

export function setPosterArabFont(fontKey) {
  posterDraft.arabFont = POSTER_ARAB_FONTS.some(f => f.id === fontKey) ? fontKey : 'ruqaa';
  syncPosterInputs();
  renderPosterCanvas();
}

export function setPosterArabSize(sz) {
  posterDraft.arabSize = ['sm', 'md', 'lg'].includes(sz) ? sz : 'md';
  syncPosterInputs();
  renderPosterCanvas();
}

export function setPosterSticker(st) {
  posterDraft.sticker = POSTER_STICKERS.some(s => s.id === st) ? st : 'none';
  syncPosterInputs();
  renderPosterCanvas();
}

export function applyPosterTemplate(id) {
  const t = POSTER_TEMPLATES.find(x => x.id === id);
  if (!t) return;
  posterDraft.format = t.format;
  posterDraft.theme = t.theme;
  posterDraft.sticker = t.sticker || 'none';
  posterDraft.kicker = t.kicker;
  posterDraft.arab = t.arab;
  posterDraft.title = t.title;
  posterDraft.subtitle = t.subtitle;
  posterDraft.footer = t.footer;
  posterDraft.customBg = '';
  syncPosterInputs();
  renderPosterCanvas();
}

export function pullRandomMufrodatToPoster() {
  const picked = pickRandomMufrodatSummary(config.mufrodat, 3);
  posterDraft.arab = picked.arabLine;
  posterDraft.subtitle = picked.subtitleLine;
  if (!posterDraft.title.trim() || posterDraft.title.includes('Semangat')) {
    posterDraft.title = `${picked.count} Mufrodat Pilihan Hari Ini`;
  }
  syncPosterInputs();
  renderPosterCanvas();
  toast(`${picked.count} mufrodat acak dimasukkan ke poster!`, 'ok');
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

export function handlePosterPhotoUpload(file) {
  if (!file) return;
  if (file.size > 2.5 * 1024 * 1024) {
    toast('Ukuran foto maksimal 2.5 MB', 'err');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    posterDraft.customPhoto = String(reader.result || '');
    syncPosterInputs();
    renderPosterCanvas();
    toast('Foto berhasil ditambahkan ke poster', 'ok');
  };
  reader.readAsDataURL(file);
}

export function clearPosterPhoto() {
  posterDraft.customPhoto = '';
  if ($('ps-photo-upload')) $('ps-photo-upload').value = '';
  syncPosterInputs();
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

function drawIslamicSticker(ctx, stickerId, W, H, isPortrait, accent) {
  if (!stickerId || stickerId === 'none') return;
  ctx.save();
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;

  if (stickerId === 'moon') {
    const r = isPortrait ? 38 : 34;
    const size = r * 3;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    const ocx = size / 2;
    octx.fillStyle = accent;
    octx.beginPath();
    octx.arc(ocx, ocx, r, 0, Math.PI * 2);
    octx.fill();
    octx.globalCompositeOperation = 'destination-out';
    octx.beginPath();
    octx.arc(ocx + r * 0.36, ocx - r * 0.14, r * 0.84, 0, Math.PI * 2);
    octx.fill();
    const cx = W - (isPortrait ? 130 : 140);
    const cy = isPortrait ? 155 : 135;
    ctx.globalAlpha = 0.94;
    ctx.drawImage(off, cx - ocx, cy - ocx);
  } else if (stickerId === 'mosque') {
    const baseY = H - (isPortrait ? 130 : 96);
    const cx = W / 2;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(cx, baseY - 26, 46, Math.PI, 0);
    ctx.lineTo(cx + 68, baseY);
    ctx.lineTo(cx - 68, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 88, baseY - 58, 14, 58);
    ctx.fillRect(cx + 74, baseY - 58, 14, 58);
  } else if (stickerId === 'stars') {
    const pts = isPortrait
      ? [[130, 140], [W - 130, 140], [130, H - 140], [W - 130, H - 140]]
      : [[110, 110], [W - 110, 110], [110, H - 110], [W - 110, H - 110]];
    ctx.globalAlpha = 0.78;
    pts.forEach(([sx, sy]) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? 15 : 6;
        const px = sx + Math.cos(ang) * rad;
        const py = sy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    });
  } else if (stickerId === 'ribbon') {
    const bx = W - (isPortrait ? 128 : 138);
    const by = isPortrait ? 148 : 122;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(bx, by, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - 12, by + 24);
    ctx.lineTo(bx - 20, by + 56);
    ctx.lineTo(bx - 4, by + 44);
    ctx.lineTo(bx + 12, by + 56);
    ctx.lineTo(bx + 12, by + 24);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★1', bx, by + 1);
  }
  ctx.restore();
}

export async function renderPosterCanvas() {
  const cvs = $('poster-canvas');
  if (!cvs) return;
  const seq = ++posterRenderSeq;
  const isPortrait = posterDraft.format === '3:4';
  const W = isPortrait ? 900 : 1200;
  const H = isPortrait ? 1200 : 675;
  const th = POSTER_THEMES[posterDraft.theme] || POSTER_THEMES.sapphire;
  const bgSrc = posterDraft.customBg || th.bgImage;

  const [bgImg, emblemImg, photoImg] = await Promise.all([
    bgSrc ? loadImageCached(bgSrc) : Promise.resolve(null),
    posterDraft.showEmblem ? loadImageCached(ASSET_PATHS.emblem) : Promise.resolve(null),
    posterDraft.customPhoto ? loadImageCached(posterDraft.customPhoto) : Promise.resolve(null)
  ]);

  if (seq !== posterRenderSeq) return;

  cvs.width = W;
  cvs.height = H;
  cvs.dataset.format = posterDraft.format;

  const ctx = cvs.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (bgImg) {
    const scale = Math.max(W / bgImg.width, H / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.fillStyle = th.light ? 'rgba(249, 246, 236, 0.72)' : 'rgba(9, 17, 34, 0.64)';
    ctx.fillRect(0, 0, W, H);
  }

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

  drawIslamicSticker(ctx, posterDraft.sticker, W, H, isPortrait, th.accent);

  if (emblemImg) {
    const r = isPortrait ? 48 : 38;
    const ex = W / 2;
    const ey = isPortrait ? 140 : 96;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(emblemImg, ex - r, ey - r, r * 2, r * 2);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (photoImg) {
    const pr = isPortrait ? 64 : 58;
    const px = isPortrait ? W / 2 : 165;
    const py = isPortrait ? (posterDraft.showEmblem ? 270 : 185) : H / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const s = Math.max((pr * 2) / photoImg.width, (pr * 2) / photoImg.height);
    const pw = photoImg.width * s;
    const ph = photoImg.height * s;
    ctx.drawImage(photoImg, px - pw / 2, py - ph / 2, pw, ph);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px, py, pr + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textCenterX = !isPortrait && posterDraft.customPhoto ? W * 0.57 : W / 2;
  let cursorY = posterDraft.showEmblem ? (isPortrait ? 240 : 176) : (isPortrait ? 160 : 120);
  if (isPortrait && posterDraft.customPhoto) {
    cursorY += 132;
  }

  if (posterDraft.kicker.trim()) {
    ctx.fillStyle = th.accent;
    ctx.font = `700 ${isPortrait ? 22 : 19}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(posterDraft.kicker.trim().toUpperCase(), textCenterX, cursorY);
    cursorY += isPortrait ? 62 : 48;
  }

  if (posterDraft.arab.trim()) {
    const fontEntry = POSTER_ARAB_FONTS.find(f => f.id === posterDraft.arabFont) || POSTER_ARAB_FONTS[0];
    const szMult = posterDraft.arabSize === 'sm' ? 0.82 : posterDraft.arabSize === 'lg' ? 1.2 : 1.0;
    const arPx = Math.round((isPortrait ? 64 : 54) * szMult);
    cursorY += Math.round(arPx * 0.34);
    ctx.fillStyle = th.light ? '#065f46' : '#fde68a';
    ctx.font = `700 ${arPx}px ${fontEntry.family}`;
    const arLines = wrapWordsByLimit(posterDraft.arab.trim(), isPortrait ? 24 : 34);
    arLines.slice(0, 2).forEach(line => {
      ctx.fillText(line, textCenterX, cursorY);
      cursorY += Math.round(arPx * 1.28);
    });
    cursorY += 12;
  }

  if (posterDraft.title.trim()) {
    ctx.fillStyle = th.text;
    const tSize = isPortrait ? 52 : 44;
    ctx.font = `800 ${tSize}px "Outfit", "Plus Jakarta Sans", sans-serif`;
    const tLines = wrapWordsByLimit(posterDraft.title.trim(), isPortrait ? 24 : 32);
    tLines.slice(0, 3).forEach(line => {
      ctx.fillText(line, textCenterX, cursorY);
      cursorY += tSize * 1.24;
    });
    cursorY += 14;
  }

  if (posterDraft.subtitle.trim()) {
    ctx.fillStyle = th.subtext;
    const sSize = isPortrait ? 26 : 22;
    ctx.font = `500 ${sSize}px "Plus Jakarta Sans", sans-serif`;
    const sLines = wrapWordsByLimit(posterDraft.subtitle.trim(), isPortrait ? 38 : 52);
    sLines.slice(0, 4).forEach(line => {
      ctx.fillText(line, textCenterX, cursorY);
      cursorY += sSize * 1.46;
    });
  }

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
  if (!sessionState.perms?.canEditLmsContent) {
    toast('Mode Penjelajah Gratis tidak dapat memasang atau mengubah banner beranda.', 'err');
    return;
  }
  const check = validateBannerInput(posterDraft);
  if (!check.ok) {
    toast(check.error, 'err');
    return;
  }
  await renderPosterCanvas();
  const cvs = $('poster-canvas');
  const renderedDataUrl = cvs ? cvs.toDataURL('image/jpeg', 0.86) : '';
  const th = POSTER_THEMES[posterDraft.theme] || POSTER_THEMES.sapphire;
  const isEditing = editingBannerIdx !== null && config.banners?.[editingBannerIdx];

  const item = {
    id: isEditing ? config.banners[editingBannerIdx].id : 'bn-' + Date.now(),
    format: posterDraft.format,
    theme: posterDraft.theme,
    bgImage: posterDraft.customBg || th.bgImage || ASSET_PATHS.bannerSapphire,
    renderedImage: renderedDataUrl,
    kicker: posterDraft.kicker.trim() || "Baitul 'Arabiyyah MIMHa",
    arab: check.data.arab,
    title: check.data.title,
    subtitle: check.data.subtitle,
    footer: posterDraft.footer.trim() || config.pengampu,
    createdAt: isEditing ? config.banners[editingBannerIdx].createdAt || today() : today(),
    draftSnapshot: clone(posterDraft)
  };

  if (isEditing) {
    config.banners[editingBannerIdx] = item;
    editingBannerIdx = null;
  } else {
    config.banners = [item, ...(config.banners || [])];
  }

  const saved = await persist(isEditing ? 'Perubahan banner disimpan!' : 'Poster & Banner dipasang ke halaman utama!');
  if (saved) {
    syncPosterInputs();
    renderInstalledBannersList();
  }
}

export function editInstalledBanner(idx) {
  if (!sessionState.perms?.canEditLmsContent) {
    toast('Mode Penjelajah Gratis hanya dapat melihat atau mengunduh PNG.', 'err');
    return;
  }
  const b = (config.banners || [])[idx];
  if (!b) return;
  editingBannerIdx = idx;
  const snap = b.draftSnapshot || {};
  posterDraft.format = snap.format || b.format || '16:9';
  posterDraft.theme = snap.theme || b.theme || 'sapphire';
  posterDraft.kicker = snap.kicker ?? b.kicker ?? '';
  posterDraft.arab = snap.arab ?? b.arab ?? '';
  posterDraft.title = snap.title ?? b.title ?? '';
  posterDraft.subtitle = snap.subtitle ?? b.subtitle ?? '';
  posterDraft.footer = snap.footer ?? b.footer ?? '';
  posterDraft.arabFont = snap.arabFont || 'ruqaa';
  posterDraft.arabSize = snap.arabSize || 'md';
  posterDraft.sticker = snap.sticker || 'none';
  posterDraft.showFrame = snap.showFrame ?? true;
  posterDraft.showLanterns = snap.showLanterns ?? true;
  posterDraft.showEmblem = snap.showEmblem ?? true;
  posterDraft.customBg = snap.customBg || '';
  posterDraft.customPhoto = snap.customPhoto || '';

  syncPosterInputs();
  renderPosterCanvas();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast(`Mengedit "${b.title}" — ubah lalu klik Simpan Perubahan Banner`);
}

export function cancelEditBanner() {
  editingBannerIdx = null;
  syncPosterInputs();
}

export async function moveInstalledBanner(idx, dir) {
  if (!sessionState.perms?.canEditLmsContent) return;
  const list = config.banners || [];
  const next = reorderArrayItem(list, idx, dir);
  if (next === list) return;
  config.banners = next;
  if (editingBannerIdx === idx) editingBannerIdx = idx + dir;
  await persist('Urutan banner diperbarui');
  renderInstalledBannersList();
}

export function renderInstalledBannersList() {
  const box = $('poster-installed-list');
  if (!box) return;
  const list = config.banners || [];
  if (!list.length) {
    box.innerHTML = '<div class="empty">Belum ada banner terpasang. Desain di atas lalu klik Pasang ke Halaman Utama.</div>';
    return;
  }
  const canEdit = Boolean(sessionState.perms?.canEditLmsContent);
  box.innerHTML = list
    .map(
      (b, idx) => `
      <div class="installed-banner-row ${editingBannerIdx === idx ? 'is-editing' : ''}">
        <div class="thumb">
          <img src="${esc(b.renderedImage || b.bgImage || ASSET_PATHS.bannerSapphire)}" alt="${esc(b.title)}" referrerpolicy="no-referrer">
        </div>
        <div class="meta">
          <div class="kicker">${esc(b.format || '16:9')} · ${esc(b.kicker || 'Banner LMS')}</div>
          <strong>${esc(b.title)}</strong>
          ${b.arab ? `<div class="ar-mini">${esc(b.arab)}</div>` : ''}
        </div>
        <div class="actions">
          ${
            canEdit
              ? `<button type="button" class="btn-soft-sm" ${idx === 0 ? 'disabled' : ''} onclick="window.app.moveInstalledBanner(${idx}, -1)" aria-label="Geser naik ${esc(b.title)}">
                  <i class="fas fa-arrow-up" aria-hidden="true"></i>
                </button>
                <button type="button" class="btn-soft-sm" ${idx === list.length - 1 ? 'disabled' : ''} onclick="window.app.moveInstalledBanner(${idx}, 1)" aria-label="Geser turun ${esc(b.title)}">
                  <i class="fas fa-arrow-down" aria-hidden="true"></i>
                </button>
                <button type="button" class="btn-soft-sm" onclick="window.app.editInstalledBanner(${idx})">Edit</button>`
              : ''
          }
          <button type="button" class="btn-soft-sm" onclick="window.app.openBannerLightbox(${idx})">Lihat</button>
          ${
            canEdit
              ? `<button type="button" class="btn-danger-sm" onclick="window.app.removeBanner(${idx})" aria-label="Hapus ${esc(b.title)}">Hapus</button>`
              : ''
          }
        </div>
      </div>`
    )
    .join('');
}

export async function removeBanner(idx) {
  if (!sessionState.perms?.canEditLmsContent) return;
  const list = config.banners || [];
  const target = list[idx];
  if (!target) return;
  const ok = await confirmDialog(`Hapus banner "${target.title}" dari galeri utama?`, 'Hapus Banner');
  if (!ok) return;
  if (editingBannerIdx === idx) editingBannerIdx = null;
  config.banners.splice(idx, 1);
  if (!config.banners.length) {
    config.banners = clone(DEFAULT_BANNERS.slice(0, 1));
    toast('Banner default dipertahankan agar galeri tidak kosong');
  }
  await persist('Banner diperbarui');
  syncPosterInputs();
  renderInstalledBannersList();
}
