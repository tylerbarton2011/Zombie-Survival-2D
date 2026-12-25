/* Story mode cast and scenes: Jake and the wife (40x44 pixel portraits, same style as Mark) and the kitchen background for the opening cutscene. */
window.StoryCast = (function () {
  const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
  function ell(g, col, cx, cy, rx, ry, clip) {
    g.fillStyle = col;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (clip && !clip(y)) continue;
      const k = 1 - ((y - cy) * (y - cy)) / (ry * ry); if (k < 0) continue;
      const h = Math.round(rx * Math.sqrt(k)); g.fillRect(Math.round(cx - h), y, h * 2, 1);
    }
  }
  function bgFill(g) {
    const gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#c9a66b'); gr.addColorStop(1, '#a8844f');
    g.fillStyle = gr; g.fillRect(0, 0, 40, 44);
  }
  // eyes, brows and mouth shared by the kids and the wife. o = { lx, rx, ey, ew, eh, brow, iris, skinD, mouthY, lip }
  function face(g, o, expr) {
    const sad = expr === 'grief' || expr === 'scared', up = expr === 'shock' || expr === 'scared';
    const by = o.ey - 3 - (up ? 2 : 0) - (expr === 'smile' ? 1 : 0);
    [[o.lx, 0], [o.rx, 1]].forEach(([x, r]) => {
      if (sad) { px(g, o.brow, r ? x : x + 2, by, 2, 1); px(g, o.brow, r ? x + 2 : x, by + 1, 2, 1); } else px(g, o.brow, x, by, o.ew, 1);
      const h = up ? o.eh + 1 : o.eh;
      px(g, '#f6f2ec', x, o.ey, o.ew, h); px(g, o.iris, x + (up ? 1 : 1), o.ey, up ? 2 : 2, up ? h - 1 : h);
      px(g, '#fff', x + 1, o.ey, 1, 1);
      if (expr === 'grief' || expr === 'scared') { px(g, '#8ab0e8', x + (r ? o.ew - 1 : 0), o.ey + h + 1, 1, 3); px(g, '#c0d8ff', x + (r ? o.ew - 1 : 0), o.ey + h + 1, 1, 1); }
      if (expr === 'smile') px(g, o.skinD, x, o.ey + h, o.ew, 1); // cheeks lift under the eyes
    });
    const my = o.mouthY, mx = 17;
    if (expr === 'smile') { // wide, centred smile: raised corners, a row of teeth, a curved lower lip
      px(g, o.lip, 15, my - 1, 1, 1); px(g, o.lip, 24, my - 1, 1, 1);
      px(g, o.lip, 16, my, 8, 1); px(g, '#f6f2ec', 17, my + 1, 6, 1); px(g, o.lip, 17, my + 2, 6, 1); px(g, o.skinD, 18, my + 3, 4, 1); }
    else if (expr === 'shock' || expr === 'scared') { px(g, '#5a2a2a', mx + 1, my, 4, 3); px(g, '#f6f2ec', mx + 1, my, 4, 1); }
    else if (expr === 'grief') { px(g, o.lip, mx, my, 6, 1); px(g, o.lip, mx - 1, my + 1, 1, 1); px(g, o.lip, mx + 6, my + 1, 1, 1); }
    else { px(g, o.lip, mx, my, 6, 1); }
  }

  // ---------------------------------------------------------------- Jake (a boy of about eight)
  function jake(g, expr, nobg) {
    expr = expr || 'neutral';
    if (!nobg) bgFill(g);
    const SK = '#f0bf9a', SD = '#d29a76', HR = '#7a5a34', HL = '#a07c48';
    ell(g, '#3f8a54', 20, 47, 14, 12); px(g, '#2f6a40', 8, 36, 24, 1); // green dino tee
    px(g, '#f6f2ec', 16, 40, 2, 2); px(g, '#f6f2ec', 21, 39, 2, 2); px(g, '#f6f2ec', 25, 41, 2, 2); // spikes print
    px(g, SD, 16, 31, 8, 5);
    ell(g, SD, 8.5, 22, 1.8, 3); ell(g, SD, 31.5, 22, 1.8, 3);
    ell(g, SK, 20, 21, 11, 11.5);
    px(g, SD, 12, 28, 16, 1);
    ell(g, HR, 20, 12.5, 11.5, 7); px(g, HR, 8, 13, 3, 7); px(g, HR, 29, 13, 3, 7);
    ell(g, SK, 20, 19, 9, 4.2, (y) => y >= 15);
    [12, 14, 17, 21, 24, 27].forEach((x, i) => px(g, HR, x, 15 + (i % 2), 2, 1 + (i % 3 === 0 ? 1 : 0)));
    px(g, HL, 14, 8, 5, 1); px(g, HL, 23, 9, 4, 1); px(g, HR, 19, 4, 3, 2); px(g, HR, 24, 5, 2, 2); // messy tuft
    px(g, '#f2a090', 11, 26, 3, 2); px(g, '#f2a090', 26, 26, 3, 2); // cheeks
    face(g, { lx: 12, rx: 24, ey: 21, ew: 4, eh: 3, brow: HR, iris: '#3a5a8a', skinD: SD, mouthY: 29, lip: '#9a4a44' }, expr);
    px(g, SD, 19, 24, 2, 3); px(g, '#f8d4b8', 20, 24, 1, 1);
    if (expr === 'smile') { px(g, '#c8a04a', 18, 31, 4, 1); px(g, '#c8a04a', 20, 32, 1, 1); } // a crumb of burger
  }

  // ---------------------------------------------------------------- Jake at thirteen (Part 2)
  function jakeTeen(g, expr, nobg) {
    expr = expr || 'neutral';
    if (!nobg) bgFill(g);
    const SK = '#e8b48e', SD = '#c88f6a', HR = '#7a5a34', HL = '#a07c48';
    ell(g, '#4e6a3a', 20, 48, 17, 14); px(g, '#3a5229', 8, 36, 24, 1); px(g, '#3a5229', 9, 37, 2, 8); px(g, '#3a5229', 29, 37, 2, 8); // olive hoodie
    px(g, '#2c3d20', 15, 35, 2, 9); px(g, '#2c3d20', 23, 35, 2, 9); px(g, '#d8d0b8', 16, 36, 1, 4); px(g, '#d8d0b8', 23, 36, 1, 4); // drawstrings
    px(g, SD, 16, 30, 8, 6);
    ell(g, SD, 8.5, 22, 1.8, 3.2); ell(g, SD, 31.5, 22, 1.8, 3.2);
    ell(g, SK, 20, 20.5, 10.2, 12.2); // longer face than the boy
    px(g, SD, 13, 29, 14, 1); px(g, SD, 17, 31, 6, 1);
    ell(g, HR, 20, 11.5, 11.8, 7.5); px(g, HR, 8, 12, 3, 9); px(g, HR, 29, 12, 3, 9); // shaggy hair, grown out for five years
    ell(g, SK, 20, 18.5, 9, 3.6, (y) => y >= 15);
    [11, 13, 15, 17, 20, 23, 26, 28].forEach((x, i) => px(g, HR, x, 15 + (i % 3 === 0 ? 1 : 0), 2, 1 + (i % 2)));
    px(g, HL, 13, 7, 6, 1); px(g, HL, 23, 8, 4, 1); px(g, HR, 18, 3, 3, 2); px(g, HR, 23, 4, 3, 2);
    px(g, '#b87a6a', 27, 24, 1, 5); px(g, '#d8a090', 27, 24, 1, 1); // a scar on the cheek
    face(g, { lx: 12, rx: 24, ey: 20, ew: 4, eh: 3, brow: HR, iris: '#3a5a8a', skinD: SD, mouthY: 29, lip: '#a0504a' }, expr === 'angry' ? 'neutral' : expr);
    if (expr === 'angry') { [[12, 0], [24, 1]].forEach(([x, r]) => { px(g, HR, x, 16, 4, 1); px(g, HR, r ? x : x + 2, 17, 2, 1); }); px(g, '#a0504a', 17, 30, 6, 1); px(g, SD, 18, 31, 4, 1); }
    px(g, SD, 19, 23, 2, 4); px(g, '#f2d0b0', 20, 23, 1, 1);
    px(g, '#9a7a56', 14, 30, 1, 1); px(g, '#9a7a56', 25, 30, 1, 1); px(g, '#9a7a56', 17, 31, 1, 1); px(g, '#9a7a56', 22, 31, 1, 1); // first stubble
  }

  // ---------------------------------------------------------------- the wife
  function wife(g, expr, nobg) {
    expr = expr || 'neutral';
    if (!nobg) bgFill(g);
    const SK = '#efc0a0', SD = '#d09c7c', HR = '#4a2418', HL = '#6e3a28';
    px(g, HR, 6, 12, 28, 30); px(g, HR, 5, 20, 2, 22); px(g, HR, 33, 20, 2, 22); // long hair behind
    ell(g, '#2f7a82', 20, 48, 17, 14); px(g, '#e8dcc4', 12, 36, 16, 8); px(g, '#d0c4aa', 12, 36, 16, 1); // teal cardigan over cream top
    px(g, '#245f66', 11, 35, 2, 9); px(g, '#245f66', 27, 35, 2, 9);
    px(g, SD, 16, 30, 8, 6);
    px(g, '#d8b060', 18, 36, 4, 1); px(g, '#d8b060', 20, 37, 1, 1); // little necklace
    ell(g, SK, 20, 20, 9.5, 11);
    ell(g, SD, 20, 28, 7, 3, (y) => y >= 28);
    ell(g, HR, 20, 11, 11, 7.5); px(g, HR, 8, 12, 3, 15); px(g, HR, 29, 12, 3, 15); // fringe + sides
    ell(g, SK, 20, 17, 8, 4, (y) => y >= 14);
    px(g, HL, 14, 8, 6, 1); px(g, HL, 22, 9, 4, 1);
    for (let y = 14; y < 24; y++) { px(g, HR, 11, y, 1, 1); px(g, HR, 28, y, 1, 1); }
    face(g, { lx: 13, rx: 24, ey: 20, ew: 4, eh: 2, brow: '#3a1a12', iris: '#5a3a24', skinD: SD, mouthY: 28, lip: '#b0504a' }, expr);
    px(g, '#3a1a12', 13, 19, 4, 1); px(g, '#3a1a12', 24, 19, 4, 1); // lashes
    px(g, SD, 19, 23, 2, 3); px(g, '#f8d8c0', 20, 23, 1, 1);
    px(g, '#e88a80', 12, 25, 3, 1); px(g, '#e88a80', 26, 25, 3, 1);
  }


  // ---------------------------------------------------------------- Sergeant Cole (dying soldier, Chapter 2)
  function soldier(g, expr, nobg) {
    expr = expr || 'neutral';
    if (!nobg) { const gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#6a6a52'); gr.addColorStop(1, '#3e4030'); g.fillStyle = gr; g.fillRect(0, 0, 40, 44); }
    const SK = '#d6a07c', SD = '#b07e5c', HL = '#5c6e3a', HD = '#3c4a26';
    ell(g, '#566a3c', 20, 48, 17, 14); px(g, '#3c4a26', 6, 38, 28, 1); px(g, '#8a8a6a', 10, 36, 2, 8); px(g, '#8a8a6a', 28, 36, 2, 8); // vest + straps
    px(g, '#2a2a22', 16, 40, 8, 4); px(g, '#9a1010', 14, 38, 4, 5); px(g, '#c42020', 15, 38, 2, 3); // wound
    px(g, SD, 16, 31, 8, 5);
    ell(g, SD, 8.5, 22, 1.8, 3); ell(g, SD, 31.5, 22, 1.8, 3);
    ell(g, SK, 20, 21, 10.5, 11.5);
    px(g, SD, 12, 29, 16, 1);
    ell(g, HL, 20, 12, 12.5, 8.5); px(g, HL, 7, 13, 3, 7); px(g, HL, 30, 13, 3, 7); // helmet
    for (let x = 9; x < 32; x += 4) px(g, HD, x, 7 + (x % 8 ? 1 : 0), 2, 1); px(g, HD, 12, 11, 3, 1); px(g, HD, 22, 10, 4, 1); px(g, HD, 17, 13, 3, 1);
    px(g, '#2a3220', 8, 16, 24, 2); // helmet band
    px(g, '#8a6a50', 12, 19, 3, 1); px(g, '#8a6a50', 25, 27, 4, 1); px(g, '#8a6a50', 14, 28, 3, 1); // dirt
    px(g, '#9a1010', 24, 18, 2, 6); px(g, '#c42020', 24, 18, 1, 3); px(g, '#9a1010', 26, 23, 1, 3); // blood trickle
    for (let i = 0; i < 9; i++) px(g, '#9a7a60', 13 + i * 2, 29 + (i % 2), 1, 1); // stubble
    const sad = expr !== 'neutral';
    face(g, { lx: 12, rx: 24, ey: 20, ew: 4, eh: 2, brow: '#3a2a20', iris: '#3a2a20', skinD: SD, mouthY: 30, lip: '#8a4a40' }, sad ? 'grief' : 'neutral');
    px(g, SD, 19, 24, 2, 3);
  }
  function soldierTop(g, f) { // 28x28, faces right. 0 sitting, 2 dead
    const c = 14; g.clearRect(0, 0, 28, 28);
    if (f === 2) {
      ell(g, '#7a1414', c, 15, 11, 8); ell(g, '#a02020', c - 1, 15, 8, 5);
      px(g, '#566a3c', c - 9, 9, 13, 11); px(g, '#3c4a26', c - 9, 9, 3, 11); px(g, '#8a8a6a', c - 3, 9, 1, 11); px(g, '#2a3220', c - 1, 9, 5, 4);
      px(g, '#d6a07c', c + 3, 8, 2, 2); px(g, '#d6a07c', c + 4, 19, 2, 2); ell(g, '#5c6e3a', c + 6, 14, 4.5, 5.5); px(g, '#3c4a26', c + 4, 12, 3, 1);
      px(g, '#2a2a22', c - 12, 8, 5, 3); px(g, '#2a2a22', c - 12, 17, 5, 3); return;
    }
    px(g, '#2a2a22', c - 11, 6, 7, 4); px(g, '#2a2a22', c - 11, 18, 7, 4); px(g, '#3c4a26', c - 5, 7, 6, 3); px(g, '#3c4a26', c - 5, 18, 6, 3); // legs out in front of him
    px(g, '#566a3c', c - 4, 8, 9, 12); px(g, '#3c4a26', c - 4, 8, 2, 12); px(g, '#8a8a6a', c, 8, 1, 12); px(g, '#9a1010', c + 1, 12, 3, 5); // vest, wound
    px(g, '#d6a07c', c + 3, 10, 4, 2); px(g, '#d6a07c', c + 3, 16, 4, 2); px(g, '#9a1010', c + 4, 14, 3, 2);
    ell(g, '#d6a07c', c + 1, 14, 4, 4.8); ell(g, '#5c6e3a', c, 14, 4.6, 5.4); px(g, '#2a3220', c + 3, 10, 1, 8);
  }

  // ---------------------------------------------------------------- Lab technician (dying, Chapter 3)
  function tech(g, expr, nobg) {
    expr = expr || 'neutral';
    if (!nobg) { const gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#5a6670'); gr.addColorStop(1, '#2e363c'); g.fillStyle = gr; g.fillRect(0, 0, 40, 44); }
    const SK = '#e0b898', SD = '#b88c6c', HR = '#4a3626', HL = '#6a5038';
    ell(g, '#d8dce0', 20, 48, 17, 14); px(g, '#aab0b6', 6, 38, 28, 1); px(g, '#aab0b6', 19, 34, 2, 10); // white lab coat, open collar
    px(g, '#3a5a8a', 15, 36, 10, 8); px(g, '#2a4670', 15, 36, 1, 8); // blue shirt under it
    px(g, '#e8d070', 26, 38, 5, 4); px(g, '#7a6a20', 27, 39, 3, 1); // ID badge on a lanyard
    px(g, '#9a1010', 9, 40, 5, 4); px(g, '#c42020', 10, 40, 2, 3); // blood on the coat
    px(g, SD, 16, 31, 8, 5);
    ell(g, SD, 8.5, 22, 1.8, 3); ell(g, SD, 31.5, 22, 1.8, 3);
    ell(g, SK, 20, 21, 10.5, 11.5);
    ell(g, HR, 20, 12, 12, 8); px(g, HR, 8, 13, 3, 8); px(g, HR, 29, 13, 3, 8); px(g, HL, 13, 6, 5, 1); px(g, HL, 22, 7, 5, 1); px(g, HR, 11, 4, 3, 3); px(g, HR, 26, 5, 3, 2); // messy hair
    px(g, '#9a1010', 25, 15, 2, 7); px(g, '#c42020', 25, 15, 1, 3); px(g, '#7a5a4a', 12, 27, 5, 2); // blood trickle and a bruise
    px(g, '#2a2a30', 10, 19, 9, 1); px(g, '#2a2a30', 21, 19, 9, 1); px(g, '#2a2a30', 10, 24, 9, 1); px(g, '#2a2a30', 21, 24, 9, 1); px(g, '#2a2a30', 10, 20, 1, 4); px(g, '#2a2a30', 18, 20, 1, 4); px(g, '#2a2a30', 21, 20, 1, 4); px(g, '#2a2a30', 29, 20, 1, 4); px(g, '#2a2a30', 19, 21, 2, 1); // glasses frames
    px(g, 'rgba(200,230,255,0.35)', 11, 20, 7, 4); px(g, 'rgba(200,230,255,0.35)', 22, 20, 7, 4); // lenses
    face(g, { lx: 13, rx: 24, ey: 22, ew: 3, eh: 2, brow: '#3a2a20', iris: '#3a4a5a', skinD: SD, mouthY: 30, lip: '#9a5a50' }, expr === 'neutral' ? 'neutral' : 'grief');
    px(g, SD, 19, 25, 2, 3);
  }
  function techTop(g, f) { // 28x28, faces right. 0 sitting against the wall, 2 dead
    const c = 14; g.clearRect(0, 0, 28, 28);
    if (f === 2) {
      ell(g, '#7a1414', c, 15, 11, 8); ell(g, '#a02020', c - 1, 15, 8, 5);
      px(g, '#d8dce0', c - 9, 9, 13, 11); px(g, '#aab0b6', c - 9, 9, 3, 11); px(g, '#8a8e92', c - 3, 9, 1, 11); px(g, '#3a5a8a', c - 1, 9, 5, 4);
      px(g, '#e0b898', c + 3, 8, 2, 2); px(g, '#e0b898', c + 4, 19, 2, 2); ell(g, '#4a3626', c + 6, 14, 4.5, 5.5); px(g, '#2a2a30', c + 7, 12, 2, 1); px(g, '#2a2a30', c + 7, 15, 2, 1);
      px(g, '#2a2a22', c - 12, 8, 5, 3); px(g, '#2a2a22', c - 12, 17, 5, 3); return;
    }
    px(g, '#3a3a40', c - 11, 6, 7, 4); px(g, '#3a3a40', c - 11, 18, 7, 4); px(g, '#4a4a52', c - 5, 7, 6, 3); px(g, '#4a4a52', c - 5, 18, 6, 3);
    px(g, '#d8dce0', c - 4, 8, 9, 12); px(g, '#aab0b6', c - 4, 8, 2, 12); px(g, '#8a8e92', c, 8, 1, 12); px(g, '#9a1010', c + 1, 12, 3, 5);
    px(g, '#e0b898', c + 3, 10, 4, 2); px(g, '#e0b898', c + 3, 16, 4, 2); px(g, '#9a1010', c + 4, 14, 3, 2);
    ell(g, '#e0b898', c + 1, 14, 4, 4.8); ell(g, '#4a3626', c, 14, 4.6, 5.4); px(g, '#2a2a30', c + 4, 11, 1, 6);
  }

  // ---------------------------------------------------------------- burlap sack pulled over a head (top down, 14x14)
  function bag() {
    const c = document.createElement('canvas'); c.width = 14; c.height = 14; const g = c.getContext('2d');
    ell(g, '#2a1e12', 7, 7, 7, 7); ell(g, '#9a7a4e', 7, 7, 6, 6); ell(g, '#b08c5a', 6, 6, 4, 4);
    px(g, '#7a5c36', 2, 5, 1, 4); px(g, '#7a5c36', 5, 2, 4, 1); px(g, '#7a5c36', 11, 6, 1, 3); px(g, '#7a5c36', 6, 11, 3, 1); px(g, '#c8a468', 4, 4, 2, 1); px(g, '#c8a468', 8, 7, 2, 1); // weave and folds
    px(g, '#4a3420', 3, 10, 8, 1); px(g, '#4a3420', 4, 11, 6, 1); // rope tied round the neck
    return c;
  }

  // ---------------------------------------------------------------- PROJECT DEAD SECTOR trooper (top down, 28x28, faces right, 0 stand / 1 stride)
  function guardTop(g, f) {
    const c = 14; g.clearRect(0, 0, 28, 28);
    const a = f ? 2 : 0;
    px(g, '#16161a', c - 7 + a, 8, 6, 4); px(g, '#16161a', c - 7 - a, 16, 6, 4); // boots
    px(g, '#242830', c - 4, 7, 8, 14); px(g, '#16191f', c - 4, 7, 2, 14); px(g, '#3a3f4a', c, 9, 3, 3); px(g, '#3a3f4a', c, 16, 3, 3); // black tactical vest with pouches
    px(g, '#d0b020', c - 3, 6, 2, 1); px(g, '#d0b020', c - 3, 21, 2, 1); // shoulder tags
    px(g, '#242830', c + 2, 8, 6, 3); px(g, '#242830', c + 2, 17, 6, 3); px(g, '#101014', c + 7, 9, 2, 2); px(g, '#101014', c + 7, 17, 2, 2); // arms and gloves
    px(g, '#14141a', c + 3, 13, 10, 2); px(g, '#4a4a54', c + 9, 13, 4, 1); px(g, '#5a5a64', c + 5, 12, 3, 1); // rifle
    ell(g, '#3a4048', c + 1, 14, 5, 5.5); ell(g, '#2a3036', c + 1, 14, 4, 4.5); // helmet
    px(g, '#0a1218', c + 4, 11, 2, 6); px(g, '#6ac8ff', c + 5, 12, 1, 1); px(g, '#6ac8ff', c + 5, 15, 1, 1); // dark visor with a cold glint
  }

  // a friendly survivor / Mark in a jacket, top down, 28x28, faces right. pal = { coat, coatD, hair, hat?, scarf?, pack }
  function allyTop(g, f, pal) {
    const c = 14; g.clearRect(0, 0, 28, 28);
    const a = f ? 2 : 0;
    px(g, '#1c1a18', c - 7 + a, 8, 6, 4); px(g, '#1c1a18', c - 7 - a, 16, 6, 4); // boots
    px(g, pal.coat, c - 4, 7, 8, 14); px(g, pal.coatD, c - 4, 7, 2, 14); px(g, pal.coatD, c - 4, 12, 8, 1); // jacket
    px(g, pal.pack, c - 7, 9, 4, 10); px(g, '#00000040', c - 7, 9, 1, 10); // backpack
    px(g, pal.coat, c + 2, 8, 6, 3); px(g, pal.coat, c + 2, 17, 6, 3); px(g, pal.skin || '#c8a07a', c + 7, 9, 2, 2); px(g, pal.skin || '#c8a07a', c + 7, 17, 2, 2); // arms and hands
    px(g, '#14141a', c + 3, 13, 10, 2); px(g, '#5a4a38', c + 5, 12, 3, 1); px(g, '#4a4a54', c + 9, 13, 4, 1); // rifle
    ell(g, pal.hair, c + 1, 14, 5, 5.5); if (pal.hat) { ell(g, pal.hat, c + 1, 14, 5, 5.5); ell(g, pal.hatD || pal.hat, c + 1, 14, 3, 3.5); }
    if (pal.scarf) { px(g, pal.scarf, c - 2, 10, 3, 9); }
    px(g, pal.skin || '#c8a07a', c + 5, 12, 1, 4);
    if (pal.veins) { px(g, '#1a2a1a', c + 3, 9, 1, 3); px(g, '#1a2a1a', c + 6, 17, 1, 3); px(g, pal.veins, c + 2, 12, 1, 1); }
  }
  // a pool of blood (n = 0 small .. 3 large), and a soft glow / scorch mark for effects
  function bloodPool(n) {
    const r = [14, 22, 32, 42][Math.max(0, Math.min(3, n))], w = r * 2 + 8, cv = document.createElement('canvas'); cv.width = w; cv.height = w; const g = cv.getContext('2d'), c = w / 2;
    const blob = (rad, col, jit, seed) => { g.fillStyle = col; let v = seed; for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) { v = (v * 16807) % 2147483647; const d = Math.sqrt(x * x + y * y), edge = rad - jit * ((v / 2147483647)); if (d <= edge) g.fillRect(Math.round(c + x), Math.round(c + y), 1, 1); } };
    blob(r, '#3a0606', r * 0.22, 11); blob(Math.round(r * 0.86), '#5c0a0a', r * 0.16, 23); blob(Math.round(r * 0.55), '#7a1212', r * 0.12, 37);
    g.fillStyle = 'rgba(255,120,120,0.25)'; g.fillRect(Math.round(c - r * 0.3), Math.round(c - r * 0.35), Math.max(2, Math.round(r * 0.25)), 2);
    return cv;
  }
  function glow(r, col) { const w = r * 2, cv = document.createElement('canvas'); cv.width = w; cv.height = w; const g = cv.getContext('2d'), gr = g.createRadialGradient(r, r, 1, r, r, r); gr.addColorStop(0, col); gr.addColorStop(0.45, col.replace(/[\d.]+\)$/, '0.35)')); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(0, 0, w, w); return cv; }
  function scorch(r, col) { const w = r * 2 + 4, cv = document.createElement('canvas'); cv.width = w; cv.height = w; const g = cv.getContext('2d'); let v = 7; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { v = (v * 16807) % 2147483647; const d = Math.sqrt(x * x + y * y); if (d <= r - (v / 2147483647) * r * 0.35) { g.fillStyle = d < r * 0.5 ? 'rgba(8,10,8,0.85)' : col; g.fillRect(Math.round(r + 2 + x), Math.round(r + 2 + y), 1, 1); } } return cv; }
  // Mark lying on the ground (top down, 44x22)
  function markBody() {
    const cv = document.createElement('canvas'); cv.width = 44; cv.height = 22; const g = cv.getContext('2d');
    px(g, '#00000040', 3, 17, 38, 4); px(g, '#1c1a18', 34, 4, 7, 5); px(g, '#1c1a18', 34, 13, 7, 5); px(g, '#6a5a3a', 10, 5, 24, 12); px(g, '#4a3e28', 10, 5, 24, 2); px(g, '#4a3e28', 10, 11, 24, 1);
    px(g, '#3a3a40', 12, 6, 6, 10); px(g, '#6a5a3a', 6, 3, 8, 3); px(g, '#6a5a3a', 8, 16, 8, 3); px(g, '#9ab88a', 5, 3, 2, 2); px(g, '#9ab88a', 7, 17, 2, 2); ell(g, '#2a1d12', 6, 11, 5, 5.5); px(g, '#9ab88a', 3, 10, 3, 2);
    return cv;
  }

  // ---------------------------------------------------------------- Undercity lab entrance (top down, 64x44)
  function labDoor() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 44; const g = c.getContext('2d');
    g.fillStyle = 'rgba(210,235,255,0.22)'; g.fillRect(20, 24, 24, 20); g.fillStyle = 'rgba(210,235,255,0.14)'; g.fillRect(14, 34, 36, 10); // cold light spilling out
    px(g, '#2a3036', 0, 12, 22, 14); px(g, '#2a3036', 42, 12, 22, 14); px(g, '#4a5258', 0, 12, 22, 2); px(g, '#4a5258', 42, 12, 22, 2); px(g, '#1a1e22', 0, 24, 22, 2); px(g, '#1a1e22', 42, 24, 22, 2); // concrete wall
    px(g, '#d8d0e0', 22, 14, 20, 12); px(g, '#eef6ff', 24, 16, 16, 8); px(g, '#cfe0ee', 22, 14, 20, 1); // bright lab floor
    px(g, '#7a8490', 40, 2, 4, 22); px(g, '#5a636e', 40, 2, 1, 22); px(g, '#9aa4b0', 43, 4, 1, 18); // heavy steel door swung open
    px(g, '#7a8490', 20, 12, 2, 14); px(g, '#7a8490', 42, 24, 2, 2); // frame
    for (let i = 0; i < 5; i++) px(g, i % 2 ? '#14140e' : '#d8b020', 3 + i * 4, 19, 3, 4); // hazard stripes
    px(g, '#d02020', 31, 10, 3, 3); px(g, '#ff6060', 32, 11, 1, 1); // warning light
    return c;
  }

  // ---------------------------------------------------------------- crashed army truck (top down, ~84x34) and the pendant
  function truck() {
    const c = document.createElement('canvas'); c.width = 88; c.height = 40; const g = c.getContext('2d');
    px(g, '#000', 2, 4, 84, 32); px(g, '#4a5a30', 4, 6, 80, 28); px(g, '#3c4a26', 4, 6, 80, 3); px(g, '#3c4a26', 4, 31, 80, 3);
    px(g, '#6a7a4a', 6, 10, 52, 20); for (let x = 12; x < 56; x += 8) px(g, '#566a3c', x, 10, 1, 20); // tarp over the bed
    px(g, '#7a8a58', 8, 12, 48, 2);
    px(g, '#2a3220', 60, 8, 22, 24); px(g, '#4a5a30', 62, 10, 18, 20); px(g, '#8ab4c8', 72, 11, 6, 18); px(g, '#cfe8f4', 73, 12, 1, 14); // cab + windscreen
    px(g, '#1a1a14', 84, 10, 3, 6); px(g, '#1a1a14', 84, 24, 3, 6); px(g, '#e8d070', 85, 11, 2, 3); px(g, '#e8d070', 85, 25, 2, 3);
    [[10, 2], [30, 2], [50, 2], [10, 36], [30, 36], [50, 36]].forEach(([x, y]) => px(g, '#14140e', x, y, 12, 3)); // wheels
    px(g, '#e8e8e0', 22, 17, 8, 6); px(g, '#3c4a26', 25, 19, 2, 2); // star
    px(g, '#1a1a14', 38, 12, 10, 8); px(g, '#2a2a22', 14, 22, 8, 6); px(g, '#1a1a14', 66, 12, 4, 6); // scorching
    px(g, '#9a1010', 56, 20, 6, 4); px(g, '#7a0a0a', 58, 23, 3, 2); // blood on the door
    return c;
  }
  function pendant() { // small: a short broken chain and a gold locket, 8x8
    const c = document.createElement('canvas'); c.width = 8; c.height = 8; const g = c.getContext('2d');
    px(g, '#8a6a20', 0, 3, 1, 1); px(g, '#a8842a', 1, 2, 1, 1); px(g, '#8a6a20', 2, 2, 1, 1); px(g, '#a8842a', 3, 3, 1, 1);
    px(g, '#5a4410', 3, 4, 4, 4); px(g, '#5a4410', 4, 3, 2, 6); px(g, '#e0b838', 4, 4, 2, 3); px(g, '#e0b838', 3, 5, 4, 1); px(g, '#fff0a0', 4, 4, 1, 1);
    return c;
  }
  const _truck = { img: null };

  // ---------------------------------------------------------------- Part 2 props
  function gunCase(state) { // state 0: closed hard case, 1: open with the shotgun, 2: open and empty. 26x12, seen from above
    const c = document.createElement('canvas'); c.width = 26; c.height = 12; const g = c.getContext('2d');
    px(g, '#000', 0, 0, 26, 12); px(g, '#2a2c30', 1, 1, 24, 10);
    if (state === 0) { px(g, '#3a3d42', 2, 2, 22, 8); px(g, '#4a4e54', 2, 2, 22, 1); px(g, '#a8a8a0', 5, 1, 2, 10); px(g, '#a8a8a0', 19, 1, 2, 10); px(g, '#6a6a64', 12, 4, 3, 4); px(g, '#c8b060', 12, 5, 3, 1); return c; }
    px(g, '#5a2a22', 2, 2, 22, 8); px(g, '#7a3a2c', 2, 2, 22, 1); for (let x = 3; x < 23; x += 2) px(g, '#6a3026', x, 3, 1, 6); // red foam
    if (state === 1) { px(g, '#1a1a1c', 3, 5, 18, 2); px(g, '#4a4a52', 3, 5, 12, 1); px(g, '#6a4a2a', 17, 4, 7, 4); px(g, '#8a6a3a', 17, 4, 7, 1); px(g, '#a02020', 4, 8, 2, 2); px(g, '#a02020', 8, 8, 2, 2); }
    else { px(g, '#2a1410', 3, 5, 18, 3); px(g, '#2a1410', 17, 4, 7, 4); px(g, '#a02020', 4, 9, 2, 1); px(g, '#a02020', 8, 9, 2, 1); }
    return c;
  }
  function itemKnife() { const c = document.createElement('canvas'); c.width = 10; c.height = 5; const g = c.getContext('2d'); px(g, '#4a3420', 0, 1, 4, 3); px(g, '#6a4a2a', 0, 1, 4, 1); px(g, '#8a8a90', 4, 1, 6, 3); px(g, '#d0d0d8', 4, 1, 5, 1); px(g, '#a0a0a8', 9, 2, 1, 1); return c; }
  function itemPack() { const c = document.createElement('canvas'); c.width = 12; c.height = 10; const g = c.getContext('2d'); px(g, '#000', 0, 0, 12, 10); px(g, '#4a5a34', 1, 1, 10, 8); px(g, '#5a6a3e', 1, 1, 10, 2); px(g, '#3a4a28', 1, 6, 10, 3); px(g, '#8a7a4a', 4, 4, 4, 2); px(g, '#2a2a20', 5, 5, 2, 1); return c; }
  function itemShells() { const c = document.createElement('canvas'); c.width = 9; c.height = 7; const g = c.getContext('2d'); px(g, '#000', 0, 0, 9, 7); px(g, '#b02828', 1, 1, 7, 5); px(g, '#d03a3a', 1, 1, 7, 1); px(g, '#e8d070', 2, 3, 5, 2); px(g, '#2a2a20', 3, 3, 3, 1); return c; }
  function farmTruck() { // an old faded-red pickup facing +x, with supplies in the bed. 54x26
    const c = document.createElement('canvas'); c.width = 54; c.height = 26; const g = c.getContext('2d');
    [[6, 0], [34, 0], [6, 23], [34, 23]].forEach(([x, y]) => px(g, '#14140e', x, y, 11, 3)); // wheels
    px(g, '#000', 1, 2, 52, 22); px(g, '#8a2e24', 2, 3, 50, 20); px(g, '#a8382c', 2, 3, 50, 2); px(g, '#6a2018', 2, 21, 50, 2); // body
    px(g, '#3a2c20', 3, 5, 26, 16); px(g, '#5a4630', 4, 6, 24, 14); // bed
    px(g, '#8a7a44', 6, 8, 8, 5); px(g, '#a89458', 6, 8, 8, 1); px(g, '#6a5a30', 16, 14, 8, 5); px(g, '#2a4a2a', 22, 7, 4, 6); px(g, '#4a7a4a', 22, 7, 4, 1); // hay, a box, a jerrycan
    px(g, '#7a2018', 31, 5, 13, 16); px(g, '#c8b898', 33, 7, 9, 12); px(g, '#d8c8a8', 33, 7, 9, 1); // cab with a cream roof
    px(g, '#14202a', 44, 6, 3, 14); px(g, '#8ab4c8', 44, 7, 2, 12); // windscreen
    px(g, '#7a2018', 46, 4, 7, 18); px(g, '#6a1c14', 46, 11, 7, 1); px(g, '#e8d070', 52, 5, 2, 3); px(g, '#e8d070', 52, 18, 2, 3); px(g, '#2a2a22', 49, 10, 3, 6); // bonnet, headlights
    px(g, '#6a4a20', 12, 3, 1, 1); px(g, '#6a4a20', 38, 21, 3, 1); px(g, '#5a3a14', 20, 4, 2, 1); // rust
    return c;
  }

  // ---------------------------------------------------------------- kitchen background (320x180)
  function kitchen() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d');
    // wall
    g.fillStyle = '#c9a66b'; g.fillRect(0, 0, 320, 130);
    for (let x = 0; x < 320; x += 8) px(g, '#bf9a60', x, 0, 2, 130);
    px(g, '#7a5236', 0, 112, 320, 18); px(g, '#8a6240', 0, 112, 320, 2); // wainscot
    // floor
    g.fillStyle = '#6b4a32'; g.fillRect(0, 130, 320, 50);
    for (let y = 132; y < 180; y += 8) px(g, '#5a3c28', 0, y, 320, 1);
    for (let x = 0; x < 320; x += 24) for (let y = 130; y < 180; y += 16) px(g, '#5a3c28', x + ((y / 16) % 2) * 12, y, 1, 8);
    // window with dusk sky
    px(g, '#e8e0cc', 114, 16, 92, 70);
    const sk = g.createLinearGradient(0, 20, 0, 82); sk.addColorStop(0, '#4a5aa8'); sk.addColorStop(0.65, '#d08a68'); sk.addColorStop(1, '#8a5a4a');
    g.fillStyle = sk; g.fillRect(118, 20, 84, 62);
    px(g, '#30304e', 118, 60, 14, 22); px(g, '#26263e', 140, 52, 18, 30); px(g, '#30304e', 166, 62, 16, 20); px(g, '#26263e', 186, 56, 16, 26);
    px(g, '#ffd870', 122, 66, 2, 2); px(g, '#ffd870', 146, 60, 2, 2); px(g, '#ffd870', 150, 68, 2, 2); px(g, '#ffd870', 172, 70, 2, 2); px(g, '#ffd870', 192, 64, 2, 2);
    px(g, '#e8e0cc', 158, 20, 4, 62); px(g, '#e8e0cc', 118, 50, 84, 3); px(g, '#d8d0bc', 112, 84, 96, 4);
    px(g, '#a8453a', 106, 12, 10, 76); px(g, '#8a362e', 110, 12, 2, 76); px(g, '#a8453a', 204, 12, 10, 76); px(g, '#8a362e', 208, 12, 2, 76); px(g, '#7a2e28', 104, 10, 112, 4);
    // fridge
    px(g, '#000', 6, 24, 40, 104); px(g, '#dcdcdc', 8, 26, 36, 100); px(g, '#bcbcbc', 8, 62, 36, 2); px(g, '#9a9a9a', 38, 34, 2, 20); px(g, '#9a9a9a', 38, 70, 2, 24);
    px(g, '#e85a5a', 14, 34, 3, 3); px(g, '#5a8ae8', 20, 38, 3, 3); px(g, '#f1c40f', 26, 33, 3, 3);
    px(g, '#f6f2ec', 14, 44, 16, 12); px(g, '#3f8a54', 17, 47, 6, 5); px(g, '#e85a5a', 24, 49, 3, 3); // child drawing of a dinosaur
    // counter + cabinet + tv with the news on
    px(g, '#7a5236', 244, 14, 70, 34); px(g, '#5a3c28', 278, 14, 1, 34); px(g, '#c8a060', 272, 28, 3, 6); px(g, '#c8a060', 282, 28, 3, 6);
    px(g, '#bdbdbd', 238, 96, 82, 4); px(g, '#8a6240', 240, 100, 78, 14);
    px(g, '#000', 262, 56, 44, 34); px(g, '#2a3a5a', 264, 58, 40, 30); px(g, '#c0392b', 264, 78, 40, 6); px(g, '#f6f2ec', 267, 80, 18, 2); px(g, '#f6f2ec', 267, 62, 14, 10); px(g, '#e0e0e0', 285, 62, 16, 2); px(g, '#e0e0e0', 285, 67, 12, 2);
    px(g, '#3a3a3a', 280, 90, 12, 6);
    px(g, '#3a3a3a', 244, 84, 10, 12); px(g, '#c0392b', 246, 86, 3, 3); // kettle
    // clock + hanging lamp
    ell(g, '#f6f2ec', 76, 32, 9, 9); ell(g, '#2a2a2a', 76, 32, 9, 9, (y) => false); px(g, '#2a2a2a', 76, 26, 1, 7); px(g, '#2a2a2a', 76, 32, 5, 1); px(g, '#2a2a2a', 66, 31, 1, 3); px(g, '#2a2a2a', 86, 31, 1, 3);
    px(g, '#2a2a2a', 160, 0, 1, 10); px(g, '#e8b030', 150, 10, 21, 6); px(g, '#f7d060', 152, 10, 17, 2);
    g.fillStyle = 'rgba(255,214,110,0.13)'; g.beginPath(); g.moveTo(152, 16); g.lineTo(168, 16); g.lineTo(240, 150); g.lineTo(80, 150); g.closePath(); g.fill();
    return c;
  }
  function tableFront(g, t) {
    px(g, '#000', 0, 138, 320, 3); px(g, '#8a5a36', 0, 140, 320, 12); px(g, '#a8744a', 0, 140, 320, 2); px(g, '#6a4226', 0, 152, 320, 28); px(g, '#5a361e', 0, 152, 320, 1);
    px(g, '#c0392b', 20, 142, 280, 3); // red runner cloth
    // plates, a McChicken box in front of Jake, drinks
    [[56, 'plate'], [236, 'plate']].forEach(([x]) => { ell(g, '#f6f2ec', x, 145, 14, 3); ell(g, '#d8d2c6', x, 146, 9, 2); });
    px(g, '#d8362a', 138, 138, 24, 9); px(g, '#f1c40f', 138, 138, 24, 2); px(g, '#f1c40f', 148, 141, 4, 4); px(g, '#a02a20', 138, 146, 24, 1); // burger box
    px(g, '#f1c40f', 168, 139, 2, 6); px(g, '#f1c40f', 171, 140, 2, 5); px(g, '#f1c40f', 174, 138, 2, 7); // fries
    px(g, '#a8d0f0', 100, 136, 5, 8); px(g, '#a8d0f0', 276, 136, 5, 8); // glasses
  }
  const KITCHEN = { id: 'kitchen', cast: { wife: { x: 84, s: 1.25 }, jake: { x: 160, s: 1.0, y: 2 }, mark: { x: 240, s: 1.25 } }, order: ['wife', 'jake', 'mark'] };
  let bgCache = null;
  function drawScene(g, scene, speaker, exprs, art) {
    if (!bgCache) bgCache = kitchen();
    g.clearRect(0, 0, 320, 180); g.drawImage(bgCache, 0, 0);
    const tmp = document.createElement('canvas'); tmp.width = 40; tmp.height = 44; const tg = tmp.getContext('2d');
    scene.order.forEach((id) => {
      if (!scene.cast[id] || (scene.hide && scene.hide[id])) return;
      const sc = scene.cast[id]; tg.clearRect(0, 0, 40, 44); tg.globalCompositeOperation = 'source-over';
      art[id](tg, exprs[id] || 'neutral', true);
      if (speaker && speaker !== id) { tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(25,18,40,0.5)'; tg.fillRect(0, 0, 40, 44); }
      const w = 40 * sc.s, h = 44 * sc.s;
      g.imageSmoothingEnabled = false;
      g.drawImage(tmp, Math.round(sc.x - w / 2), Math.round(122 + (sc.y || 0) - h), Math.round(w), Math.round(h));
    });
    g.save(); g.translate(0, -24); tableFront(g); g.restore();
    const v = g.createRadialGradient(160, 90, 60, 160, 90, 220); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,20,0.45)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180);
  }
  function wifeTop(g, f) {
    const S = 28, c = 14; g.clearRect(0, 0, S, S);
    const SK = '#efc0a0', SD = '#d09c7c', HR = '#4a2418', HL = '#6e3a28';
    if (f === 2) { // fallen on her side, hair spread, blood under her
      ell(g, '#7a1414', c, 14, 11, 8); ell(g, '#a02020', c - 1, 14, 8, 5);
      px(g, '#245f66', c - 9, 9, 13, 10); px(g, '#2f7a82', c - 8, 10, 11, 8); px(g, '#e8dcc4', c - 3, 11, 3, 6);
      px(g, SK, c + 3, 8, 3, 2); px(g, SK, c + 4, 18, 3, 2);
      ell(g, HR, c + 5, 14, 6, 5.5); px(g, HR, c - 2, 12, 8, 6); px(g, HR, c - 6, 17, 6, 3); px(g, HL, c + 3, 11, 2, 1);
      px(g, SK, c + 8, 14, 2, 3); px(g, '#2a1a12', c + 9, 14, 1, 1);
      return;
    }
    const w = [0, 1, 0][f];
    px(g, '#3a3a52', c - 4 + w, 5, 6, 3); px(g, '#3a3a52', c - 4 - w, 20, 6, 3); // trousers
    px(g, '#241c1c', c + 1 + w, 5, 3, 3); px(g, '#241c1c', c + 1 - w, 20, 3, 3);
    px(g, '#2f7a82', c - 5, 8, 10, 12); px(g, '#245f66', c - 5, 8, 2, 12); px(g, '#e8dcc4', c - 1, 10, 3, 8); // teal cardigan
    px(g, '#2f7a82', c + 1, 8, 5, 2); px(g, '#2f7a82', c + 1, 18, 5, 2);
    px(g, SK, c + 5, 9, 3, 2); px(g, SK, c + 5, 17, 3, 2);
    px(g, HR, c - 9, 11, 7, 6); // long hair falling down her back
    ell(g, SK, c + 1, 14, 4.6, 5.4);
    ell(g, HR, c - 0.5, 14, 3.8, 5.4); px(g, HR, c + 2, 10, 2, 1); px(g, HR, c + 2, 18, 2, 1); px(g, HL, c - 2, 11, 2, 1);
    px(g, SK, c + 3, 12, 2, 5); px(g, '#2a1a12', c + 4, 12, 1, 1); px(g, '#2a1a12', c + 4, 16, 1, 1);
  }
  return { jake, jakeTeen, wife, wifeTop, soldier, soldierTop, tech, techTop, guardTop, allyTop, markBody, bloodPool, glow, scorch, bag, labDoor, truck, pendant, gunCase, itemKnife, itemPack, itemShells, farmTruck, kitchen: KITCHEN, drawScene };
})();
