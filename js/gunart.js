/* Detailed gun art for the Loadout screen only (the in-game sprites stay small pixel art).
   Every gun is a list of shaded parts [x, y, w, h, colour, radius, flags] in a 120 x 44 box, muzzle on the right.
   Flags: 'g' = glows, 'o' = ellipse. */
(function () {
  'use strict';
  const ST = '#7a808a', DK = '#2e3137', GN = '#4d5a3c', WD = '#8a5a2e', BR = '#d4a63a', BL = '#7fd0ff', RD = '#ff4a3a', MG = '#3f434b', SL = '#a3a9b2', OR = '#ff9a2a';
  const G = {
    pistol: [[34, 26, 15, 16, DK, 4], [50, 26, 14, 3, DK, 1], [30, 12, 54, 11, ST, 2], [84, 14, 8, 7, DK, 1], [32, 22, 34, 5, DK, 1], [37, 8, 5, 4, DK], [78, 8, 4, 4, DK], [40, 14, 20, 2, SL, 1]],
    revolver: [[28, 22, 13, 19, WD, 5], [62, 18, 30, 4, DK], [60, 11, 42, 7, ST, 2], [28, 12, 22, 12, ST, 3], [46, 10, 17, 15, SL, 4], [27, 8, 6, 6, DK, 1], [51, 13, 2, 2, DK, 1, 'o'], [57, 18, 2, 2, DK, 1, 'o'], [100, 8, 4, 4, DK], [49, 24, 15, 3, DK, 1]],
    machinepistol: [[44, 22, 10, 21, MG, 2], [30, 22, 12, 17, DK, 3], [28, 10, 50, 12, DK, 2], [78, 12, 12, 7, ST, 1], [88, 11, 6, 9, DK, 1], [34, 7, 6, 3, ST], [34, 14, 22, 2, MG, 1], [50, 26, 14, 3, DK]],
    marksmanpistol: [[34, 26, 14, 16, WD, 4], [26, 12, 58, 10, ST, 2], [84, 14, 24, 4, DK, 1], [38, 3, 34, 7, DK, 3], [69, 4, 4, 5, BL, 1, 'g'], [42, 9, 4, 3, DK], [60, 9, 4, 3, DK], [30, 21, 32, 4, DK, 1], [50, 26, 14, 3, DK]],
    handcannon: [[28, 22, 16, 19, WD, 5], [26, 9, 62, 14, SL, 3], [86, 10, 16, 12, ST, 2], [30, 6, 8, 4, DK], [96, 7, 6, 4, DK], [52, 12, 12, 3, BR, 1], [44, 25, 16, 3, DK], [70, 12, 12, 2, DK, 1]],
    smg: [[2, 13, 28, 6, DK, 2], [2, 11, 4, 12, MG, 1], [42, 22, 10, 19, MG, 2], [30, 22, 11, 15, DK, 3], [28, 11, 44, 12, DK, 2], [72, 12, 14, 10, DK, 1], [86, 14, 14, 5, ST, 1], [34, 7, 16, 4, ST, 1], [76, 14, 7, 1, ST]],
    microsmg: [[8, 14, 28, 2, ST], [8, 14, 3, 10, ST, 1], [44, 22, 8, 18, MG, 2], [36, 22, 9, 14, DK, 3], [34, 11, 32, 12, DK, 2], [66, 13, 16, 5, ST, 1], [80, 12, 5, 7, DK, 1], [38, 8, 10, 3, ST]],
    tacticalsmg: [[6, 13, 20, 7, DK, 2], [40, 22, 10, 19, MG, 2], [30, 22, 10, 15, DK, 3], [26, 10, 46, 12, DK, 2], [28, 6, 36, 3, ST, 1], [44, 1, 11, 6, DK, 2], [53, 2, 2, 4, RD, 0, 'g'], [68, 11, 22, 10, MG, 2], [90, 13, 12, 5, ST, 1], [76, 21, 5, 10, DK, 1]],
    heavysmg: [[2, 12, 25, 9, DK, 2], [2, 10, 4, 13, MG, 1], [42, 22, 16, 18, '#4a4f56', 4], [30, 22, 11, 15, DK, 3], [26, 9, 50, 14, DK, 2], [76, 12, 26, 7, ST, 2], [76, 10, 4, 11, BR, 1], [32, 5, 24, 4, ST, 1], [58, 13, 12, 2, SL]],
    pdw: [[12, 12, 20, 10, GN, 3], [38, 22, 10, 21, '#37403a', 2], [32, 22, 9, 14, DK, 3], [28, 10, 40, 12, GN, 2], [66, 13, 20, 6, ST, 1], [84, 12, 4, 8, DK, 1], [40, 3, 12, 6, DK, 2], [49, 4, 2, 4, RD, 0, 'g'], [32, 14, 26, 2, SL, 1]],
    shotgun: [[2, 14, 28, 11, WD, 4], [30, 10, 24, 13, ST, 2], [54, 9, 62, 6, ST, 2], [54, 16, 52, 4, DK, 1], [66, 16, 22, 8, WD, 3], [32, 22, 12, 3, DK], [112, 7, 4, 3, DK], [40, 24, 8, 14, DK, 3]],
    sawnoff: [[12, 16, 18, 10, WD, 4], [28, 12, 18, 11, ST, 2], [46, 11, 36, 5, DK, 1], [46, 16, 36, 5, DK, 1], [80, 11, 5, 10, SL, 1], [34, 22, 8, 14, WD, 3], [30, 8, 4, 5, DK]],
    pump: [[2, 14, 28, 11, WD, 4], [30, 10, 22, 12, DK, 2], [52, 9, 52, 6, ST, 2], [52, 15, 46, 5, DK, 1], [62, 15, 24, 9, DK, 3], [64, 17, 20, 1, SL], [100, 7, 5, 3, DK], [36, 22, 8, 14, DK, 3]],
    slug: [[2, 13, 28, 12, WD, 4], [30, 10, 24, 13, ST, 2], [54, 9, 58, 8, '#5d646e', 3], [54, 17, 44, 4, DK, 1], [36, 1, 34, 7, DK, 3], [67, 2, 4, 5, BL, 1, 'g'], [60, 12, 6, 3, BR, 1], [64, 20, 20, 7, WD, 3], [38, 22, 8, 14, DK, 3]],
    autoshotgun: [[2, 12, 24, 9, DK, 3], [38, 22, 18, 17, '#4a4f56', 8, 'o'], [24, 8, 46, 15, DK, 2], [70, 10, 34, 7, ST, 2], [28, 4, 32, 3, ST, 1], [102, 8, 4, 11, DK, 1], [74, 18, 22, 4, MG, 1], [26, 22, 10, 15, DK, 3]],
    carbine: [[4, 14, 22, 8, DK, 2], [38, 21, 9, 18, MG, 2, ''], [28, 22, 9, 14, DK, 3], [26, 10, 34, 12, DK, 2], [58, 10, 24, 9, MG, 2], [82, 12, 18, 5, ST, 1], [32, 5, 14, 5, ST, 1], [60, 13, 14, 2, SL]],
    rifle: [[2, 12, 26, 11, DK, 3], [44, 21, 11, 19, MG, 2], [30, 22, 10, 15, DK, 3], [26, 9, 40, 13, GN, 2], [66, 10, 26, 10, DK, 2], [92, 12, 20, 5, ST, 1], [34, 3, 22, 6, DK, 3], [58, 6, 8, 3, ST], [108, 9, 5, 9, DK, 1]],
    battlerifle: [[2, 12, 28, 11, WD, 4], [46, 20, 12, 17, MG, 2], [32, 22, 9, 15, DK, 3], [30, 10, 38, 11, DK, 2], [68, 10, 28, 9, WD, 3], [96, 12, 16, 5, ST, 1], [38, 2, 26, 7, DK, 3], [61, 3, 3, 5, BL, 1, 'g'], [108, 9, 5, 10, DK, 1]],
    marksmanrifle: [[2, 12, 28, 11, WD, 4], [46, 20, 10, 14, MG, 2], [32, 22, 9, 14, DK, 3], [30, 10, 38, 10, DK, 2], [68, 11, 18, 8, WD, 3], [84, 13, 30, 3, ST, 1], [32, 0, 40, 9, DK, 4], [70, 2, 4, 6, BL, 1, 'g'], [38, 3, 3, 3, SL], [90, 18, 2, 14, DK], [96, 18, 2, 14, DK]],
    sniper: [[2, 12, 32, 12, WD, 5], [34, 11, 34, 9, DK, 2], [68, 13, 42, 4, ST, 1], [108, 10, 8, 9, DK, 1], [34, 0, 46, 9, DK, 4], [78, 1, 5, 7, BL, 1, 'g'], [40, 2, 4, 4, SL], [40, 20, 8, 12, DK, 3], [74, 18, 2, 18, DK], [86, 18, 2, 18, DK]],
    grenadelauncher: [[2, 14, 22, 9, DK, 3], [24, 9, 32, 14, GN, 2], [56, 8, 36, 16, ST, 5], [90, 10, 10, 12, DK, 2], [36, 22, 18, 18, '#3a4232', 8, 'o'], [40, 2, 8, 7, DK, 1], [66, 12, 12, 3, BR, 1], [26, 22, 8, 14, DK, 3]],
    rocket: [[8, 8, 9, 20, DK, 3], [14, 8, 82, 17, GN, 7], [16, 10, 78, 4, '#6b7e52', 2], [94, 5, 14, 23, DK, 4], [104, 9, 12, 15, '#b8301f', 6], [44, 25, 10, 15, DK, 3], [44, 2, 12, 6, DK, 2], [30, 12, 3, 12, DK]],
    minigun: [[8, 12, 20, 17, GN, 3], [24, 6, 28, 19, DK, 4], [34, 24, 9, 16, DK, 3], [50, 7, 62, 4, ST, 2], [50, 13, 62, 4, SL, 2], [50, 19, 62, 4, ST, 2], [68, 4, 4, 23, DK, 1], [94, 4, 4, 23, DK, 1], [110, 6, 4, 19, DK, 1], [26, 4, 14, 4, BR, 1]],
    flamethrower: [[4, 5, 24, 30, '#a82c1c', 7], [10, 1, 11, 5, '#d8d8d8', 1], [8, 14, 16, 3, '#e8e8e8', 1], [26, 16, 30, 9, DK, 2], [56, 17, 38, 5, ST, 1], [94, 14, 9, 11, DK, 2], [103, 18, 9, 5, OR, 2, 'g'], [38, 25, 8, 13, DK, 3], [30, 26, 3, 8, SL]],
    railgun: [[34, 24, 10, 15, DK, 3], [18, 7, 52, 17, '#39445a', 5], [22, 13, 66, 5, BL, 2, 'g'], [68, 5, 42, 5, '#8c98b4', 2], [68, 21, 42, 5, '#8c98b4', 2], [78, 3, 4, 25, BL, 1, 'g'], [92, 3, 4, 25, BL, 1, 'g'], [2, 11, 18, 11, DK, 3], [108, 12, 8, 6, BL, 2, 'g']],
  };
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(h, t, to) { const c = rgb(h); return 'rgb(' + c.map((v) => Math.round(v + (to - v) * t)).join(',') + ')'; }
  function rr(x, c, px, py, w, h, r) { x.beginPath(); if (r > 0 && x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); }
  // Pixel-art renderer, in the same style as the in-game sprites (flat colours, no outline) but on a finer 96 x 36 grid with extra detail:
  // light top row, soft upper shade, dark bottom row, a dark end cap, panel seams, vents on barrels and a shine pixel on big parts.
  const GW = 96, GH = 36, K = 0.8;
  function px(x, c, X, Y, W, H) { x.fillStyle = c; x.fillRect(X, Y, W, H); }
  function pixPart(x, p) {
    const X = Math.round(p[0] * K), Y = Math.round(p[1] * K), W = Math.max(1, Math.round(p[2] * K)), H = Math.max(1, Math.round(p[3] * K)), col = p[4], fl = p[6] || '';
    const hi = mix(col, 0.4, 255), mid = mix(col, 0.16, 255), lo = mix(col, 0.35, 0), deep = mix(col, 0.55, 0);
    if (fl.indexOf('o') >= 0) { // pixel ellipse (drums, wheels)
      const cx = X + W / 2, cy = Y + H / 2;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const d = ((X + i + 0.5 - cx) / (W / 2)) ** 2 + ((Y + j + 0.5 - cy) / (H / 2)) ** 2;
        if (d <= 1) px(x, d > 0.72 ? lo : (i + j < (W + H) * 0.28 ? hi : col), X + i, Y + j, 1, 1);
      }
      if (W >= 8) { px(x, deep, Math.round(cx) - 1, Math.round(cy) - 1, 2, 2); px(x, hi, Math.round(cx) - 1, Math.round(cy) - 1, 1, 1); }
      return;
    }
    px(x, col, X, Y, W, H);
    if (H >= 5) px(x, mid, X, Y + 1, W, Math.max(1, Math.floor(H / 4))); // soft upper shade
    if (H >= 3) px(x, lo, X, Y + H - 1, W, 1); if (H >= 6) px(x, lo, X, Y + H - 2, W, 1);
    if (H >= 2 && W >= 2) px(x, hi, X, Y, W, 1);
    if (W >= 6 && H >= 3) px(x, deep, X + W - 1, Y + 1, 1, H - 1); // dark end cap
    if (fl.indexOf('g') >= 0) { px(x, '#ffffff', X, Y + Math.floor(H / 2), Math.max(1, W), 1); return; }
    if (W >= 14 && H >= 4) px(x, deep, X + Math.round(W * 0.34), Y + 1, 1, H - 2); // panel seam
    if (W >= 22 && H >= 4) px(x, deep, X + Math.round(W * 0.68), Y + 1, 1, H - 2);
    if (W >= 16 && H <= 6 && H >= 3) for (let i = 4; i < W - 3; i += 4) px(x, lo, X + i, Y + Math.floor(H / 2), 2, 1); // barrel vents
    if (W >= 6 && H >= 8) px(x, hi, X + 1, Y + 2, 2, 1); // shine
    if (H >= 9 && W <= 12) for (let j = 3; j < H - 3; j += 3) px(x, lo, X + 1, Y + j, W - 2, 1); // grip / mag grooves
  }
  const GunArt = {
    has(id) { return !!G[id]; },
    draw(cv, id) {
      const parts = G[id]; if (!parts) return false;
      const lo = document.createElement('canvas'); lo.width = GW; lo.height = GH; const x = lo.getContext('2d'); x.imageSmoothingEnabled = false;
      x.translate(1, 1);
      parts.forEach((p) => pixPart(x, p));
      const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
      const s = Math.max(1, Math.floor(Math.min(cv.width / GW, cv.height / GH))), w = GW * s, h = GH * s;
      c.drawImage(lo, 0, 0, GW, GH, Math.round((cv.width - w) / 2), Math.round((cv.height - h) / 2), w, h);
      return true;
    },
    drawSmooth(cv, id) {
      const parts = G[id], x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); if (!parts) return false;
      const s = Math.min(cv.width / 124, cv.height / 46), ox = (cv.width - 120 * s) / 2, oy = (cv.height - 44 * s) / 2 + 1 * s;
      x.save(); x.translate(ox, oy); x.scale(s, s); x.lineJoin = 'round';
      // soft floor shadow
      x.fillStyle = 'rgba(0,0,0,0.28)'; x.beginPath(); x.ellipse(60, 43, 46, 2.2, 0, 0, 6.283); x.fill();
      parts.forEach((p) => {
        const px = p[0], py = p[1], w = p[2], h = p[3], col = p[4], r = p[5] || 0, fl = p[6] || '';
        const gr = x.createLinearGradient(0, py, 0, py + h); gr.addColorStop(0, mix(col, 0.42, 255)); gr.addColorStop(0.4, col); gr.addColorStop(1, mix(col, 0.5, 0));
        if (fl.indexOf('g') >= 0) { x.shadowColor = col; x.shadowBlur = 8; } else x.shadowBlur = 0;
        x.fillStyle = gr;
        if (fl.indexOf('o') >= 0) { x.beginPath(); x.ellipse(px + w / 2, py + h / 2, w / 2, h / 2, 0, 0, 6.283); } else rr(x, col, px, py, w, h, r);
        x.fill(); x.shadowBlur = 0;
        x.lineWidth = 0.9; x.strokeStyle = 'rgba(8,9,11,0.95)'; x.stroke();
        if (w > 6 && h > 3 && fl.indexOf('o') < 0) { x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 0.7; x.beginPath(); x.moveTo(px + r * 0.6 + 1, py + 1); x.lineTo(px + w - r * 0.6 - 1, py + 1); x.stroke(); }
      });
      x.restore(); return true;
    },
  };
  window.ZS.GunArt = GunArt;
})();
