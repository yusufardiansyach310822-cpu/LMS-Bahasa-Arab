// Dedicated 2.5D HTML5 Canvas Interior & Location Scene Renderers for Desa Hikmah

function drawFloorAndWall(c, w, h, wallTop, wallBot, floorTop, floorBot, floorLineColor = null) {
  const wg = c.createLinearGradient(0, 0, 0, h * 0.62);
  wg.addColorStop(0, wallTop);
  wg.addColorStop(1, wallBot);
  c.fillStyle = wg;
  c.fillRect(0, 0, w, Math.round(h * 0.62));

  const fg = c.createLinearGradient(0, h * 0.62, 0, h);
  fg.addColorStop(0, floorTop);
  fg.addColorStop(1, floorBot);
  c.fillStyle = fg;
  c.fillRect(0, Math.round(h * 0.62), w, h - Math.round(h * 0.62));

  // Baseboard trim
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.fillRect(0, Math.round(h * 0.62) - 4, w, 7);

  if (floorLineColor) {
    c.strokeStyle = floorLineColor;
    c.lineWidth = 1.4;
    for (let x = -40; x <= w + 40; x += 64) {
      c.beginPath();
      c.moveTo(x, Math.round(h * 0.62));
      c.lineTo(x + (x - w / 2) * 0.35, h);
      c.stroke();
    }
  }
}

function drawHangingLantern(c, x, y, len, t) {
  c.save();
  const sway = Math.sin(t * 2 + x * 0.03) * 2.5;
  c.strokeStyle = '#d97706';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, 0);
  c.lineTo(x + sway, len);
  c.stroke();

  c.translate(x + sway, len + y);
  const glow = c.createRadialGradient(0, 6, 3, 0, 6, 36);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  c.fillStyle = glow;
  c.beginPath();
  c.arc(0, 6, 36, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = '#f59e0b';
  c.strokeStyle = '#78350f';
  c.lineWidth = 1.8;
  c.beginPath();
  c.roundRect(-9, -4, 18, 22, 5);
  c.fill();
  c.stroke();
  c.fillStyle = '#fef9c3';
  c.fillRect(-5, 0, 10, 13);
  c.restore();
}

function drawNpcSimple(c, x, y, robe, accent, hat = 'cap', scale = 1) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.beginPath();
  c.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = robe;
  c.strokeStyle = '#091122';
  c.lineWidth = 2.4;
  c.beginPath();
  c.roundRect(-14, -36, 28, 38, 10);
  c.fill();
  c.stroke();

  c.fillStyle = accent;
  c.fillRect(-13, -18, 26, 6);

  c.fillStyle = '#fde68a';
  c.beginPath();
  c.arc(0, -48, 13, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  if (hat === 'chef') {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(-12, -70, 24, 15, 7);
    c.fill();
    c.stroke();
  } else if (hat === 'turban') {
    c.fillStyle = '#fef3c7';
    c.beginPath();
    c.roundRect(-15, -66, 30, 14, 7);
    c.fill();
    c.stroke();
  } else {
    c.fillStyle = accent;
    c.fillRect(-11, -61, 22, 6);
  }
  c.fillStyle = '#0f172a';
  c.fillRect(-6, -50, 3.5, 4);
  c.fillRect(3, -50, 3.5, 4);
  c.restore();
}

/* 1. RUMAH SANTRI: KAMAR TIDUR + KASUR + TV + SAJADAH */
export function drawRoomInterior(cvs, { hero, costume, petId, sleeping, energy, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  drawFloorAndWall(c, w, h, '#1e293b', '#334155', '#78350f', '#5c280b', 'rgba(69,26,3,0.35)');

  // Arched Window showing starry night sky & crescent moon
  c.save();
  c.fillStyle = '#0b1936';
  c.strokeStyle = '#92400e';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(42, 22, 106, 94, [52, 52, 8, 8]);
  c.fill();
  c.stroke();
  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(105, 55, 13, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#0b1936';
  c.beginPath();
  c.arc(110, 52, 11, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffffff';
  for (const [sx, sy] of [[65, 48], [76, 82], [126, 76]]) {
    c.beginPath();
    c.arc(sx, sy, 2, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // Wall Clock
  c.save();
  c.translate(215, 58);
  c.fillStyle = '#fef3c7';
  c.strokeStyle = '#b45309';
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(0, 0, 22, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = '#0f172a';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(0, -12);
  c.moveTo(0, 0);
  c.lineTo(Math.cos(t) * 14, Math.sin(t) * 14);
  c.stroke();
  c.restore();

  // Bookshelf on left wall
  c.fillStyle = '#78350f';
  c.strokeStyle = '#451a03';
  c.lineWidth = 2;
  c.fillRect(265, 48, 86, 92);
  c.strokeRect(265, 48, 86, 92);
  for (let row = 0; row < 2; row++) {
    const sy = 56 + row * 40;
    c.fillStyle = '#451a03';
    c.fillRect(268, sy + 28, 80, 5);
    const cols = ['#ef4444', '#38bdf8', '#22c55e', '#f59e0b', '#a855f7'];
    for (let b = 0; b < 5; b++) {
      c.fillStyle = cols[(b + row * 2) % cols.length];
      c.fillRect(274 + b * 14, sy + 4, 11, 24);
    }
  }

  // Prayer Mat (Sajadah) on floor
  c.save();
  c.fillStyle = '#047857';
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(195, 166, 130, 44, 6);
  c.fill();
  c.stroke();
  c.strokeStyle = '#fde68a';
  c.strokeRect(204, 173, 112, 30);
  c.restore();

  // TV Stand & Glowing Animated TV on right
  c.save();
  c.fillStyle = '#451a03';
  c.fillRect(515, 120, 128, 44);
  c.fillStyle = '#0f172a';
  c.strokeStyle = '#94a3b8';
  c.lineWidth = 4;
  c.beginPath();
  c.roundRect(524, 42, 110, 74, 8);
  c.fill();
  c.stroke();
  // Animated screen inside TV
  const screenG = c.createLinearGradient(530, 48, 628, 110);
  screenG.addColorStop(0, '#0284c7');
  screenG.addColorStop(1, '#1e3a8a');
  c.fillStyle = screenG;
  c.fillRect(530, 48, 98, 62);
  c.fillStyle = '#fde047';
  c.font = '700 18px "Amiri", serif';
  c.textAlign = 'center';
  c.fillText('قَنَاةُ الْعِلْمِ', 579, 76);
  c.fillStyle = '#bae6fd';
  c.font = '700 10px "Plus Jakarta Sans", sans-serif';
  c.fillText('TV Edukasi Arab', 579, 96);
  c.restore();

  // Bedside Lamp
  c.fillStyle = '#fbbf24';
  c.fillRect(468, 122, 24, 34);
  const lampGlow = c.createRadialGradient(480, 102, 4, 480, 102, 46);
  lampGlow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
  lampGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  c.fillStyle = lampGlow;
  c.beginPath();
  c.arc(480, 102, 46, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fef08a';
  c.beginPath();
  c.moveTo(465, 118);
  c.lineTo(472, 95);
  c.lineTo(488, 95);
  c.lineTo(495, 118);
  c.closePath();
  c.fill();

  // Wooden Bed with Pillow, Blanket & Sleeping Hero!
  c.save();
  // Headboard & Bed frame
  c.fillStyle = '#78350f';
  c.strokeStyle = '#451a03';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(356, 98, 18, 72, 5);
  c.fill();
  c.stroke();
  c.fillStyle = '#92400e';
  c.beginPath();
  c.roundRect(356, 146, 150, 34, 6);
  c.fill();
  c.stroke();

  // Mattress & Pillow
  c.fillStyle = '#f8fafc';
  c.beginPath();
  c.roundRect(368, 130, 134, 22, 8);
  c.fill();
  c.stroke();
  c.fillStyle = '#e0f2fe';
  c.beginPath();
  c.roundRect(374, 122, 34, 14, 6);
  c.fill();

  if (sleeping) {
    // Hero lying peacefully asleep in bed!
    c.fillStyle = '#fde68a';
    c.strokeStyle = '#091122';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(392, 122, 13, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Closed peaceful eyes
    c.strokeStyle = '#0f172a';
    c.beginPath();
    c.moveTo(387, 123);
    c.lineTo(392, 123);
    c.moveTo(395, 123);
    c.lineTo(400, 123);
    c.stroke();
    // Cozy Blanket over body
    c.fillStyle = costume.cloak || '#0284c7';
    c.strokeStyle = '#091122';
    c.beginPath();
    c.roundRect(404, 124, 96, 28, 10);
    c.fill();
    c.stroke();
    // Floating Zzz
    c.fillStyle = '#fde68a';
    c.font = '800 15px "Outfit", sans-serif';
    for (let i = 0; i < 3; i++) {
      const zy = 104 - ((t * 16 + i * 16) % 42);
      c.fillText('Z', 396 + i * 12, zy);
    }
  } else {
    // Hero reclining on the bed ("posisi kayak mau tidur") while answering question
    c.fillStyle = '#fde68a';
    c.strokeStyle = '#091122';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(392, 118, 13, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Awake eyes looking toward TV / question
    c.fillStyle = '#0f172a';
    c.fillRect(394, 115, 3, 4);
    c.fillRect(399, 115, 3, 4);
    // Hero cloak/blanket tucked up to chest on bed
    c.fillStyle = costume.armor || '#1d4ed8';
    c.strokeStyle = '#091122';
    c.beginPath();
    c.roundRect(404, 124, 34, 24, 7);
    c.fill();
    c.stroke();
    c.fillStyle = costume.cloak || '#0284c7';
    c.beginPath();
    c.roundRect(426, 125, 74, 27, 10);
    c.fill();
    c.stroke();
  }
  c.restore();

  // Energy badge overlay in corner
  c.fillStyle = 'rgba(9, 17, 34, 0.78)';
  c.beginPath();
  c.roundRect(12, 12, 130, 26, 8);
  c.fill();
  c.fillStyle = '#6ee7b7';
  c.font = '800 12px "Outfit", sans-serif';
  c.fillText(`⚡ Energi: ${energy}/100`, 24, 29);
}

/* 2. MAKTABAH ILMU: PERPUSTAKAAN BUKU & MEJA BACA */
export function drawLibraryInterior(cCanvas, { hero, costume, petId, streak, scholarStars, t, drawHero }) {
  if (!cCanvas) return;
  const c = cCanvas.getContext('2d');
  const w = cCanvas.width;
  const h = cCanvas.height;

  drawFloorAndWall(c, w, h, '#0f3f3c', '#115e59', '#92400e', '#78350f', 'rgba(69,26,3,0.3)');

  // Arched Mosque Windows with sunbeams
  for (const wx of [235, 425]) {
    c.fillStyle = '#bae6fd';
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(wx - 34, 24, 68, 86, [34, 34, 4, 4]);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(254, 240, 138, 0.14)';
    c.beginPath();
    c.moveTo(wx - 28, 110);
    c.lineTo(wx + 28, 110);
    c.lineTo(wx + 60, h);
    c.lineTo(wx - 10, h);
    c.closePath();
    c.fill();
  }

  drawHangingLantern(c, w / 2, 16, 26, t);

  // Tall Mahogany Bookshelves on left and right packed with books
  const shelfCols = ['#ef4444', '#fbbf24', '#38bdf8', '#22c55e', '#f97316', '#a855f7'];
  for (const sx of [20, w - 160]) {
    c.fillStyle = '#5c280b';
    c.strokeStyle = '#291003';
    c.lineWidth = 2.5;
    c.fillRect(sx, 20, 140, 132);
    c.strokeRect(sx, 20, 140, 132);
    for (let row = 0; row < 3; row++) {
      const ry = 28 + row * 40;
      c.fillStyle = '#3b1805';
      c.fillRect(sx + 4, ry + 28, 132, 6);
      for (let b = 0; b < 9; b++) {
        c.fillStyle = shelfCols[(b + row * 2) % shelfCols.length];
        c.fillRect(sx + 8 + b * 14, ry + 3 + (b % 2) * 3, 11, 25 - (b % 2) * 3);
      }
    }
  }

  // Persian Library Rug
  c.fillStyle = '#991b1b';
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(190, 160, 280, 48, 8);
  c.fill();
  c.stroke();

  // Reading Desk + Open Arabic Kitab + Globe
  c.fillStyle = '#78350f';
  c.strokeStyle = '#451a03';
  c.lineWidth = 2;
  c.fillRect(255, 138, 150, 32);
  c.strokeRect(255, 138, 150, 32);
  // Open book on desk
  c.fillStyle = '#fefce8';
  c.beginPath();
  c.roundRect(306, 126, 44, 16, 3);
  c.fill();
  c.strokeStyle = '#0f172a';
  c.beginPath();
  c.moveTo(328, 126);
  c.lineTo(328, 142);
  c.stroke();
  // Globe
  c.fillStyle = '#0284c7';
  c.beginPath();
  c.arc(384, 124, 10, 0, Math.PI * 2);
  c.fill();

  // Librarian NPC & Hero
  drawNpcSimple(c, 224, 164, '#0f766e', '#fde68a', 'turban', 0.9);
  if (typeof drawHero === 'function') {
    c.save();
    c.translate(442, 174);
    c.scale(0.58, 0.58);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }

  // Top-right Star Badge
  c.fillStyle = 'rgba(9, 17, 34, 0.78)';
  c.beginPath();
  c.roundRect(w - 172, 12, 160, 26, 8);
  c.fill();
  c.fillStyle = '#fde68a';
  c.font = '800 12px "Outfit", sans-serif';
  c.fillText(`⭐ ${scholarStars} Bintang · ${streak}/3`, w - 160, 29);
}

/* 3. KOLOSEUM HIKMAH BANNER */
export function drawColosseumInterior(cvs, { hero, costume, petId, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(0.5, '#7c2d12');
  sky.addColorStop(1, '#d97706');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // Colosseum stone arches in background
  c.fillStyle = '#92400e';
  c.fillRect(0, 42, w, 90);
  c.fillStyle = '#451a03';
  for (let x = 28; x < w; x += 68) {
    c.beginPath();
    c.roundRect(x, 60, 40, 72, [20, 20, 0, 0]);
    c.fill();
  }

  // Sand arena floor
  c.fillStyle = '#e7cfa0';
  c.fillRect(0, 126, w, h - 126);
  c.strokeStyle = '#dc2626';
  c.lineWidth = 3;
  c.beginPath();
  c.ellipse(w / 2, 162, 180, 30, 0, 0, Math.PI * 2);
  c.stroke();

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(w * 0.34, 166);
    c.scale(0.64, 0.64);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }

  // Opponent silhouette on right
  drawNpcSimple(c, w * 0.68, 164, '#991b1b', '#fbbf24', 'turban', 1.05);
  c.fillStyle = '#fef3c7';
  c.font = '800 22px "Outfit", sans-serif';
  c.textAlign = 'center';
  c.fillText('⚔️ VS ⚡', w / 2, 152);
}

/* 4. TOKO & BAZAR: RUANG TOKO + MEJA KASIR + ETALASE */
export function drawShopInteriorCanvas(cvs, { hero, costume, petId, hasDiscount, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  drawFloorAndWall(c, w, h, '#1e1b4b', '#312e81', '#78350f', '#451a03', 'rgba(251,191,36,0.16)');

  // Striped bazaar awning cornice at top
  const stripes = ['#1d4ed8', '#fbbf24'];
  for (let i = 0; i < 12; i++) {
    c.fillStyle = stripes[i % 2];
    c.fillRect(i * (w / 12), 0, w / 12 + 1, 20);
  }

  drawHangingLantern(c, 75, 12, 22, t);
  drawHangingLantern(c, w - 75, 12, 22, t);

  // Glass Display Showcases (Etalase Kostum & Hewan) on back wall
  for (const [ex, title, colors] of [
    [28, 'ETALASE KOSTUM', ['#0284c7', '#059669', '#b45309', '#881337']],
    [w - 208, 'SAHABAT HEWAN', ['#f59e0b', '#fb923c', '#eab308', '#38bdf8']]
  ]) {
    c.fillStyle = '#0f172a';
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 2.5;
    c.beginPath();
    c.roundRect(ex, 36, 180, 94, 10);
    c.fill();
    c.stroke();

    c.fillStyle = '#fde68a';
    c.font = '800 10px "Outfit", sans-serif';
    c.textAlign = 'center';
    c.fillText(title, ex + 90, 51);

    for (let k = 0; k < 4; k++) {
      const sx = ex + 12 + k * 41;
      c.fillStyle = 'rgba(186, 230, 253, 0.14)';
      c.fillRect(sx, 58, 34, 58);
      c.fillStyle = colors[k];
      if (title.includes('KOSTUM')) {
        // Miniature tunic/robe + shoulder cape silhouette
        c.beginPath();
        c.roundRect(sx + 8, 74, 18, 28, 5);
        c.fill();
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.arc(sx + 17, 68, 5, 0, Math.PI * 2);
        c.fill();
        c.fillRect(sx + 9, 86, 16, 4);
      } else {
        // Miniature cute pet figure + eyes
        c.beginPath();
        c.arc(sx + 17, 86, 10, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#fde68a';
        c.beginPath();
        c.arc(sx + 12, 76, 4, 0, Math.PI * 2);
        c.arc(sx + 22, 76, 4, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        c.fillRect(sx + 13, 84, 2.5, 2.5);
        c.fillRect(sx + 19, 84, 2.5, 2.5);
      }
    }
  }

  // Pedagang Zaidun + Wooden Shop Counter (Meja Toko)
  drawNpcSimple(c, w * 0.56, 134, '#4338ca', '#fde047', 'turban', 0.92);
  c.fillStyle = '#92400e';
  c.strokeStyle = '#451a03';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(w * 0.42, 124, 178, 44, 7);
  c.fill();
  c.stroke();
  c.fillStyle = '#fbbf24';
  c.fillRect(w * 0.42, 124, 178, 8);

  // Coin jar & cloth roll on counter
  c.fillStyle = '#fef08a';
  c.beginPath();
  c.arc(w * 0.48, 118, 8, 0, Math.PI * 2);
  c.fill();

  // Hero standing in front wearing current Costume & Pet!
  if (typeof drawHero === 'function') {
    c.save();
    c.translate(w * 0.25, 198);
    c.scale(0.75, 0.75);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }

  if (hasDiscount) {
    c.fillStyle = '#059669';
    c.strokeStyle = '#fde047';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(w / 2 - 96, 26, 192, 26, 99);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffffff';
    c.font = '800 12px "Outfit", sans-serif';
    c.textAlign = 'center';
    c.fillText('🏷️ DISKON TAWAR -20% AKTIF!', w / 2, 43);
  }
}

/* 5. LAPANGAN BOLA: VIEW STADION + PENONTON + GAWANG + KIPER */
export function drawSoccerStadiumCanvas(cvs, { hero, costume, petId, soccer, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  // Stadium Twilight Sky & Floodlights
  const sky = c.createLinearGradient(0, 0, 0, 108);
  sky.addColorStop(0, '#091122');
  sky.addColorStop(1, '#1e3a8a');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 108);

  for (const fx of [75, w - 75]) {
    c.fillStyle = '#64748b';
    c.fillRect(fx - 4, 12, 8, 56);
    c.fillStyle = '#fef08a';
    c.fillRect(fx - 18, 8, 36, 12);
    const beam = c.createRadialGradient(fx, 18, 4, fx, 60, 120);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    c.fillStyle = beam;
    c.beginPath();
    c.arc(fx, 40, 120, 0, Math.PI * 2);
    c.fill();
  }

  // Stadium Bleachers & Cheering Crowd
  c.fillStyle = '#1e293b';
  c.fillRect(0, 56, w, 52);
  const fanCols = ['#ef4444', '#38bdf8', '#fbbf24', '#22c55e', '#f472b6', '#ffffff'];
  for (let i = 0; i < 36; i++) {
    const px = 22 + i * 18;
    const py = 68 + (i % 2) * 14 + Math.sin(t * 6 + i) * 2.5;
    c.fillStyle = fanCols[i % fanCols.length];
    c.beginPath();
    c.arc(px, py, 5, 0, Math.PI * 2);
    c.fill();
  }

  // Striped Grass Pitch
  c.fillStyle = '#15803d';
  c.fillRect(0, 104, w, h - 104);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let s = 0; s < 8; s += 2) {
    c.fillRect(s * (w / 8), 104, w / 8, h - 104);
  }
  // Penalty box lines
  c.strokeStyle = 'rgba(255,255,255,0.85)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(w * 0.2, 104);
  c.lineTo(w * 0.1, h - 10);
  c.lineTo(w * 0.9, h - 10);
  c.lineTo(w * 0.8, 104);
  c.stroke();

  // 3D Goal Frame & Net
  const gx = w / 2 - 140;
  const gw = 280;
  const gy = 68;
  const gh = 68;
  c.fillStyle = 'rgba(255,255,255,0.14)';
  c.fillRect(gx, gy, gw, gh);
  c.strokeStyle = 'rgba(255,255,255,0.3)';
  c.lineWidth = 1;
  for (let nx = gx + 18; nx < gx + gw; nx += 18) {
    c.beginPath();
    c.moveTo(nx, gy);
    c.lineTo(nx, gy + gh);
    c.stroke();
  }
  c.strokeStyle = '#ffffff';
  c.lineWidth = 5;
  c.strokeRect(gx, gy, gw, gh);

  // Diving Goalkeeper Tariq
  const kx = soccer.keeperDir === 'left' ? gx + 48 : soccer.keeperDir === 'right' ? gx + gw - 48 : w / 2;
  drawNpcSimple(c, kx, 134, '#b91c1c', '#fef08a', 'cap', 0.84);

  // Hero Striker on bottom left
  if (typeof drawHero === 'function') {
    c.save();
    c.translate(w / 2 - 75, 212);
    c.scale(0.58, 0.58);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }

  // Soccer Ball
  const bx =
    soccer.ballPhase === 'flying'
      ? soccer.selectedDir === 'left'
        ? gx + 54
        : soccer.selectedDir === 'right'
          ? gx + gw - 54
          : w / 2
      : w / 2;
  const by = soccer.ballPhase === 'flying' ? 102 : 196;
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(bx, by + 11, 11, 4, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#0f172a';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(bx, by, 12, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}

/* 6. PETERNAKAN BAROKAH: KANDANG SAPI, KAMBING & AYAM */
export function drawBarnInterior(cvs, { livestock, hero, costume, petId, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  const sky = c.createLinearGradient(0, 0, 0, 92);
  sky.addColorStop(0, '#0ea5e9');
  sky.addColorStop(1, '#bae6fd');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 92);

  c.fillStyle = '#4d7c0f';
  c.fillRect(0, 88, w, h - 88);

  // Red Barn on left
  c.fillStyle = '#b91c1c';
  c.strokeStyle = '#450a0a';
  c.lineWidth = 2.5;
  c.fillRect(24, 52, 138, 86);
  c.strokeRect(24, 52, 138, 86);
  c.fillStyle = '#78350f';
  c.beginPath();
  c.moveTo(12, 54);
  c.lineTo(93, 18);
  c.lineTo(174, 54);
  c.closePath();
  c.fill();
  c.stroke();

  // Hay bales & fence
  c.fillStyle = '#eab308';
  c.strokeStyle = '#854d0e';
  c.fillRect(195, 118, 42, 24);
  c.strokeRect(195, 118, 42, 24);

  c.strokeStyle = '#fef3c7';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(22, 162);
  c.lineTo(w - 22, 162);
  c.stroke();

  // Animated Chicken, Goat, Cow in paddock!
  c.textAlign = 'center';
  // Chicken
  const chX = 290 + Math.sin(t * 2) * 18;
  c.fillStyle = '#fef08a';
  c.strokeStyle = '#091122';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(chX, 148, 12, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#dc2626';
  c.fillRect(chX - 3, 132, 6, 5);

  // Goat
  if (livestock?.goat?.owned) {
    const gtX = 415 + Math.cos(t * 1.5) * 20;
    c.fillStyle = '#f1f5f9';
    c.beginPath();
    c.roundRect(gtX - 18, 126, 36, 22, 8);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(gtX + 18, 124, 9, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  // Cow
  if (livestock?.cow?.owned) {
    const cwX = 540 + Math.sin(t * 1.1) * 16;
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(cwX - 24, 118, 48, 28, 10);
    c.fill();
    c.stroke();
    c.fillStyle = '#0f172a';
    c.fillRect(cwX - 10, 123, 12, 10);
    c.fillRect(cwX + 8, 130, 10, 8);
  }

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(215, 198);
    c.scale(0.56, 0.56);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }
}

/* 7. DAPUR & WARUNG OASIS */
export function drawKitchenInterior(cvs, { hero, costume, petId, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  drawFloorAndWall(c, w, h, '#7c2d12', '#9a3412', '#d6b47c', '#b48a4e');

  // Brick Hearth & Glowing Fire Oven
  c.fillStyle = '#7f1d1d';
  c.strokeStyle = '#450a0a';
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(36, 46, 138, 110, [68, 68, 8, 8]);
  c.fill();
  c.stroke();
  c.fillStyle = '#fb923c';
  c.beginPath();
  c.arc(105, 136, 32, Math.PI, 0);
  c.fill();

  // Bubbling Cauldron + Rising Steam
  c.fillStyle = '#1e293b';
  c.beginPath();
  c.arc(255, 136, 28, 0, Math.PI);
  c.fill();
  c.fillStyle = '#fbbf24';
  c.fillRect(225, 132, 60, 6);
  for (let s = 0; s < 4; s++) {
    const sy = 114 - ((t * 22 + s * 16) % 52);
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath();
    c.arc(255 + Math.sin(t * 3 + s) * 8, sy, 6 + s, 0, Math.PI * 2);
    c.fill();
  }

  // Hanging Copper Pans
  c.fillStyle = '#f59e0b';
  for (const px of [340, 392, 444]) {
    c.fillRect(px - 2, 26, 4, 24);
    c.beginPath();
    c.arc(px, 60, 14, 0, Math.PI * 2);
    c.fill();
  }

  // Chef Maryam & Hero behind Wooden Prep Table
  drawNpcSimple(c, 520, 146, '#9a3412', '#fed7aa', 'chef', 0.96);
  c.fillStyle = '#78350f';
  c.fillRect(320, 136, 265, 42);
  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(380, 132, 10, 0, Math.PI);
  c.arc(430, 132, 10, 0, Math.PI);
  c.fill();

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(195, 198);
    c.scale(0.56, 0.56);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }
}

/* 8. TENDA HARTA KARUN */
export function drawTreasureTentInterior(cvs, { hero, costume, petId, tiles, relicsCount, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  // Bedouin Tent Canopy + Oasis Sand Floor
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#7c2d12');
  bg.addColorStop(0.55, '#b45309');
  bg.addColorStop(1, '#e7cfa0');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  // Striped tent drapes
  c.fillStyle = '#dc2626';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(130, 0);
  c.lineTo(0, 110);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(w, 0);
  c.lineTo(w - 130, 0);
  c.lineTo(w, 110);
  c.closePath();
  c.fill();

  drawHangingLantern(c, w / 2, 12, 24, t);

  // Open Treasure Chest on left
  c.fillStyle = '#92400e';
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 3;
  c.fillRect(62, 126, 74, 42);
  c.strokeRect(62, 126, 74, 42);
  c.fillStyle = '#fde047';
  c.beginPath();
  c.arc(99, 126, 16, Math.PI, 0);
  c.fill();

  // 6 Miniature Sand Dig Mounds
  for (let i = 0; i < 6; i++) {
    const mx = 295 + (i % 3) * 86;
    const my = 122 + Math.floor(i / 3) * 42;
    const dug = Boolean(tiles?.[i]);
    c.fillStyle = dug ? '#0f293a' : '#d97706';
    c.strokeStyle = dug ? '#34d399' : '#78350f';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(mx, my, 28, 12, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = dug ? '#6ee7b7' : '#fef3c7';
    c.font = '800 12px "Outfit", sans-serif';
    c.textAlign = 'center';
    c.fillText(dug ? '✓' : '✕', mx, my + 4);
  }

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(185, 194);
    c.scale(0.58, 0.58);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }

  c.fillStyle = 'rgba(9,17,34,0.75)';
  c.beginPath();
  c.roundRect(w - 154, 12, 142, 26, 8);
  c.fill();
  c.fillStyle = '#fde68a';
  c.font = '800 12px "Outfit", sans-serif';
  c.fillText(`📜 Relik: ${relicsCount || 0}`, w - 83, 29);
}

/* 9. ALUN-ALUN MISI */
export function drawPlazaInterior(cvs, { hero, costume, petId, doneCount, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;

  drawFloorAndWall(c, w, h, '#0c4a6e', '#1d4ed8', '#d6b47c', '#b9935a');

  // Marble Fountain
  c.fillStyle = '#0ea5e9';
  c.strokeStyle = '#fef3c7';
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(w * 0.3, 155, 76, 26, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = 'rgba(224,242,254,0.8)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(w * 0.3, 145, 12 + ((t * 16) % 18), 0, Math.PI * 2);
  c.stroke();

  // Papan Misi Desa
  c.fillStyle = '#78350f';
  c.strokeStyle = '#fbbf24';
  c.lineWidth = 3;
  c.fillRect(w * 0.54, 48, 175, 108);
  c.strokeRect(w * 0.54, 48, 175, 108);
  c.fillStyle = '#fef3c7';
  for (let i = 0; i < 3; i++) {
    c.fillRect(w * 0.54 + 14 + i * 52, 62, 42, 54);
  }
  c.fillStyle = '#059669';
  c.font = '800 13px "Outfit", sans-serif';
  c.textAlign = 'center';
  c.fillText(`MISI SELESAI: ${doneCount}/3`, w * 0.54 + 87, 140);

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(w * 0.44, 186);
    c.scale(0.58, 0.58);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }
}

/* 10. KEBUN OASIS LANDSCAPE HEADER */
export function drawGardenSceneCanvas(cvs, { plots, hero, costume, petId, CROP_CATALOG, advanceFarmPlot, t, drawHero }) {
  if (!cvs) return;
  const c = cvs.getContext('2d');
  const w = cvs.width;
  const h = cvs.height;
  const nowMs = Date.now();

  const sky = c.createLinearGradient(0, 0, 0, 74);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(1, '#bae6fd');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 74);

  c.fillStyle = '#15803d';
  c.fillRect(0, 70, w, h - 70);

  // Wooden garden fence
  c.fillStyle = '#92400e';
  c.fillRect(0, 64, w, 8);
  for (let x = 20; x < w; x += 48) {
    c.fillRect(x, 48, 10, 32);
  }

  // 6 Live Garden Plots matching player state!
  for (let i = 0; i < 6; i++) {
    const px = 225 + i * 118;
    const py = 128;
    const info = advanceFarmPlot(plots?.[i], nowMs, CROP_CATALOG);
    c.fillStyle = info.status === 'ready' ? '#713f12' : '#452814';
    c.strokeStyle = info.status === 'ready' ? '#fbbf24' : '#78350f';
    c.lineWidth = 2.5;
    c.beginPath();
    c.roundRect(px - 44, py - 24, 88, 48, 8);
    c.fill();
    c.stroke();

    if (info.status === 'growing') {
      c.fillStyle = '#22c55e';
      c.beginPath();
      c.arc(px, py - 6 + Math.sin(t * 3 + i) * 2, info.stage === 1 ? 8 : 14, 0, Math.PI * 2);
      c.fill();
    } else if (info.status === 'ready' && info.crop) {
      c.fillStyle = info.crop.leaf;
      c.beginPath();
      c.arc(px, py - 12 + Math.sin(t * 4 + i) * 2, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = info.crop.color;
      c.beginPath();
      c.arc(px + 6, py - 2, 6, 0, Math.PI * 2);
      c.arc(px - 6, py, 5.5, 0, Math.PI * 2);
      c.fill();
    }
  }

  if (typeof drawHero === 'function') {
    c.save();
    c.translate(105, 162);
    c.scale(0.64, 0.64);
    drawHero(c, 0, 0, hero, costume, petId, t);
    c.restore();
  }
}
