/* Menu backgrounds: procedural pixel-art scenes of an abandoned, overgrown world (checkpoint, street, camp, command room).
   Drawn once into small offscreen canvases; only fog, dust, light flicker and foliage sway are animated. Runs only while a menu screen is open. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const W = 384, H = 216, GY = 150; // GY = ground line
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let sv = 1; const rnd = () => (sv = (sv * 16807) % 2147483647) / 2147483647; const seed = (s) => { sv = s; };
  const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const K = { ink: '#0b0d0b', char: '#171a18', char2: '#222623', grey: '#42463f', grey2: '#5f6359', olive0: '#161f15', olive1: '#212d1c', olive2: '#33432a', olive3: '#4d5f35', mil: '#4a5336', mil2: '#363e2a', rust0: '#33200f', rust1: '#5e3519', rust2: '#7e4a22', rust3: '#9a6330', cream: '#b4a784', cream2: '#857d62', red: '#7a1e1b' };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const A = (g, a, fn) => { const o = g.globalAlpha; g.globalAlpha = a; fn(); g.globalAlpha = o; };

  // ---------- drawing helpers ----------
  function corrugate(g, x, y, w, h, base, dk, lt) { R(g, x, y, w, h, base); for (let i = 0; i < w; i += 3) { R(g, x + i, y, 1, h, dk); R(g, x + i + 1, y, 1, h, lt); } }
  function streaks(g, x, y, w, h, n, c) { A(g, 0.55, () => { for (let i = 0; i < n; i++) R(g, x + ri(0, w - 1), y + ri(0, h >> 1), ri(1, 2), ri(3, Math.max(4, h)), c || K.rust1); }); }
  function moss(g, x, y, w, c) { for (let i = 0; i < w; i += 2) { const h = ri(0, 3); R(g, x + i, y - h + 1, 2, h + 1, rnd() < 0.5 ? K.olive3 : K.olive2); } }
  function vine(g, x, y, len) { for (let j = 0; j < len; j++) { R(g, x + (Math.sin(j * 0.6 + x) > 0 ? 0 : 1), y + j, 1, 1, K.olive2); if (j % 4 === 2) R(g, x - 1, y + j, 3, 1, K.olive3); } }
  function wheel(g, x, y, r, flat) { for (let yy = -r; yy <= r; yy++) { const hw = Math.round(Math.sqrt(r * r - yy * yy)); R(g, x - hw, y + yy + (flat ? 1 : 0), hw * 2, 1, K.ink); } R(g, x - 1, y - 1 + (flat ? 1 : 0), 3, 3, K.grey); }
  function tufts(g, x0, x1, y, n) { for (let i = 0; i < n; i++) { const x = ri(x0, x1), h = ri(2, 6); for (let k = -1; k <= 1; k++) R(g, x + k * 2, y - h + Math.abs(k) * 2, 1, h - Math.abs(k) * 2, rnd() < 0.5 ? K.olive2 : K.olive3); } }
  function pine(g, x, y, h, c, c2) { const w0 = Math.max(6, h * 0.42); R(g, x - 1, y - 4, 2, 4, K.rust0); for (let i = 0; i < h; i += 3) { const t = i / h, ww = Math.round(w0 * (1 - t) * 0.5) + 1; R(g, x - ww, y - 4 - i, ww * 2, 3, i % 6 === 0 ? c : c2); } }
  function deadTree(g, x, y, h, c) { R(g, x - 1, y - h, 3, h, c); let by = y - h * 0.8; for (let i = 0; i < 5; i++) { const dir = i % 2 ? 1 : -1, len = ri(6, 14); for (let k = 0; k < len; k++) R(g, x + dir * k, by - k * 0.6, 1, 1, c); by += h * 0.12; } }
  function bush(g, x, y, w, c1, c2) { for (let i = 0; i < w; i += 3) { const h = ri(4, 9); R(g, x + i, y - h, 4, h, rnd() < 0.5 ? c1 : c2); } }
  function treeline(g, y, hMin, hMax, col, s) { seed(s); let h = hMax; for (let x = 0; x < W; x += 2) { h = Math.max(hMin, Math.min(hMax, h + ri(-3, 3))); R(g, x, y - h, 2, h + 20, col); if (rnd() < 0.18) R(g, x, y - h - 4, 2, 4, col); } }
  function sky(g, a, b, c) { const gr = g.createLinearGradient(0, 0, 0, GY); gr.addColorStop(0, a); gr.addColorStop(0.65, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  function glowSpot(g, x, y, r, rgb, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }

  function container(g, x, y, w, h, col) {
    const dk = '#0006', lt = '#fff1';
    corrugate(g, x, y, w, h, col, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.06)');
    R(g, x, y, w, 2, K.ink); R(g, x, y + h - 2, w, 2, K.ink); R(g, x, y, 2, h, '#0005'); R(g, x + w - 2, y, 2, h, '#0005');
    R(g, x + w - 14, y + 3, 1, h - 6, K.ink); R(g, x + w - 11, y + 3, 1, h - 6, K.ink); R(g, x + w - 13, y + h / 2, 2, 5, K.grey);
    A(g, 0.5, () => R(g, x + 5, y + 5, 12, 2, K.cream2));
    streaks(g, x + 1, y + 2, w - 2, h - 3, Math.round(w / 6), K.rust2); moss(g, x + 2, y, w - 4);
  }
  function jersey(g, x, y, w) { R(g, x, y - 4, w, 4, K.grey2); R(g, x + 3, y - 10, w - 6, 6, K.grey); R(g, x + 5, y - 13, w - 10, 3, K.grey2); A(g, 0.6, () => { for (let i = 0; i < w - 8; i += 8) R(g, x + 4 + i, y - 9, 4, 2, K.rust2); }); R(g, x, y - 1, w, 1, K.ink); tufts(g, x, x + w, y, 2); }
  function sandbags(g, x, y, n, rows) { for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) { const bx = x + i * 11 + r * 5, by = y - (r + 1) * 6; R(g, bx, by, 11, 6, r % 2 ? '#6a6244' : '#7a7050'); R(g, bx, by + 5, 11, 1, '#0004'); R(g, bx + 1, by, 9, 1, '#fff2'); } }
  function sign(g, x, y, w, h, text, col, tcol) { R(g, x + w / 2 - 1, y + h, 2, 18, K.grey); R(g, x, y, w, h, col); R(g, x, y, w, 1, '#0006'); R(g, x, y + h - 1, w, 1, '#0006'); g.font = '7px Impact, Anton, sans-serif'; g.fillStyle = tcol; g.textAlign = 'center'; A(g, 0.8, () => g.fillText(text, x + w / 2, y + h / 2 + 3)); streaks(g, x, y, w, h, 4, K.rust1); }
  function fence(g, x0, x1, y, h) { corrugate(g, x0, y - h, x1 - x0, h, '#4b4f43', 'rgba(0,0,0,.35)', 'rgba(255,255,255,.07)'); streaks(g, x0, y - h, x1 - x0, h, Math.round((x1 - x0) / 5), K.rust2); for (let x = x0; x <= x1; x += 34) { R(g, x, y - h - 4, 3, h + 4, K.char); } R(g, x0, y - h - 1, x1 - x0, 1, K.char); for (let k = 0; k < 2; k++) { A(g, 0.9, () => { for (let x = x0; x < x1; x += 2) R(g, x, y - h - 4 - k * 3 + ((x >> 1) % 2), 1, 1, K.ink); }); } moss(g, x0, y, x1 - x0); }
  function tower(g, x, y, h) {
    const top = y - h;
    for (let i = 0; i < h; i += 2) { const t = i / h; R(g, x - 15 + t * 3, y - i, 2, 2, K.char2); R(g, x + 13 - t * 3, y - i, 2, 2, K.char2); }
    for (let i = 0; i < h - 14; i += 14) { for (let k = 0; k < 28; k += 2) R(g, x - 14 + k, y - i - (k * 14) / 28 - 2, 1, 1, K.grey); for (let k = 0; k < 28; k += 2) R(g, x + 13 - k, y - i - 14 + (k * 14) / 28 - 2 + 14 - 14, 1, 1, K.char2); }
    R(g, x - 24, top, 48, 3, K.char); // platform
    corrugate(g, x - 20, top - 22, 40, 22, K.mil2, 'rgba(0,0,0,.4)', 'rgba(255,255,255,.05)');
    R(g, x - 15, top - 16, 30, 7, K.ink); for (let k = 0; k < 30; k += 5) R(g, x - 15 + k, top - 16, 1, 7, K.grey); // slit window with bars
    A(g, 0.5, () => { R(g, x - 4, top - 16, 6, 3, '#1b2622'); });
    for (let r = 0; r < 6; r++) R(g, x - 26 + r * 2, top - 26 + r, 52 - r * 4, 1, r < 2 ? K.rust1 : K.rust0); // roof
    R(g, x - 26, top - 20, 52, 2, K.rust0); moss(g, x - 22, top - 25, 44);
    R(g, x - 24, top - 8, 2, 8, K.char); R(g, x + 22, top - 8, 2, 8, K.char); // posts
    for (let i = 0; i < h; i += 5) R(g, x + 18, y - i, 6, 1, K.grey); R(g, x + 18, y - h, 1, h, K.grey); R(g, x + 23, y - h, 1, h, K.grey); // ladder
    R(g, x - 24, top - 2, 9, 2, K.rust2); streaks(g, x - 20, top - 22, 40, 22, 7, K.rust1);
    for (let j = 0; j < 4; j++) vine(g, x - 16 + j * 9, top, ri(10, 30));
  }
  function truck(g, x, y) {
    R(g, x, y - 30, 52, 24, K.mil2); A(g, 0.6, () => { for (let i = 0; i < 52; i += 6) R(g, x + i, y - 30, 1, 24, K.ink); }); R(g, x - 1, y - 32, 54, 3, K.mil);
    R(g, x + 52, y - 26, 22, 20, K.mil); R(g, x + 56, y - 24, 14, 9, K.ink); R(g, x + 62, y - 24, 1, 9, '#2a3a38'); R(g, x + 64, y - 22, 5, 1, '#2a3a38');
    R(g, x + 72, y - 12, 4, 6, K.grey); R(g, x, y - 8, 76, 3, K.char);
    wheel(g, x + 10, y - 4, 6, false); wheel(g, x + 26, y - 4, 6, true); wheel(g, x + 62, y - 4, 6, false);
    A(g, 0.45, () => { R(g, x + 20, y - 20, 4, 8, K.cream); R(g, x + 18, y - 17, 8, 2, K.cream); });
    streaks(g, x, y - 30, 76, 28, 12, K.rust2); moss(g, x + 2, y - 30, 50); tufts(g, x - 4, x + 80, y + 1, 5);
  }
  function car(g, x, y, col) {
    R(g, x, y - 12, 44, 9, col); R(g, x + 9, y - 21, 24, 9, col); R(g, x + 11, y - 19, 8, 6, K.ink); R(g, x + 22, y - 19, 9, 6, K.ink); R(g, x + 15, y - 18, 1, 5, '#27312e'); R(g, x + 26, y - 17, 1, 4, '#27312e');
    R(g, x, y - 5, 44, 2, K.char); wheel(g, x + 9, y - 3, 5, true); wheel(g, x + 35, y - 3, 5, false);
    A(g, 0.6, () => { R(g, x + 30, y - 10, 11, 4, K.rust1); R(g, x + 2, y - 11, 6, 3, K.rust2); }); streaks(g, x, y - 20, 44, 17, 7, K.rust1); moss(g, x + 10, y - 21, 22);
  }
  function building(g, x, y, w, h, col, s, lit) {
    seed(s); const t = mk(w, h), c = t.getContext('2d');
    R(c, 0, 0, w, h, col); for (let i = 0; i < w; i += 4) R(c, i, 0, 1, h, 'rgba(0,0,0,.18)');
    for (let wy = 8; wy < h - 10; wy += 14) for (let wx = 6; wx < w - 8; wx += 12) { R(c, wx, wy, 7, 9, K.ink); R(c, wx - 1, wy + 9, 9, 1, '#0006'); if (rnd() < 0.25) { R(c, wx, wy + 3, 7, 2, K.rust1); R(c, wx, wy + 6, 7, 2, K.rust0); } else if (rnd() < 0.15) R(c, wx + 3, wy, 1, 9, '#2c3a36'); }
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) { const nx = ri(0, w - 10), nw = ri(6, 16); c.fillRect(nx, 0, nw, ri(3, 11)); } c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 6; i++) R(c, ri(0, w - 3), ri(4, h - 20), 2, ri(10, 30), 'rgba(40,60,28,.45)');
    R(c, 0, h - 5, w, 5, 'rgba(0,0,0,.3)'); g.drawImage(t, x, y - h);
    for (let i = 0; i < 3; i++) vine(g, x + ri(3, w - 4), y - h + ri(2, 14), ri(12, 40));
  }
  function crate(g, x, y, s) { R(g, x, y - s, s, s, K.rust1); R(g, x, y - s, s, 1, K.rust2); R(g, x, y - 1, s, 1, K.rust0); R(g, x + s / 2, y - s, 1, s, K.rust0); R(g, x, y - s / 2, s, 1, K.rust0); }
  function roadStrip(g, y, col) {
    R(g, 0, y, W, H - y, col); for (let i = 0; i < 70; i++) { const x = ri(0, W), yy = ri(y, H - 2); A(g, 0.25, () => R(g, x, yy, ri(4, 18), 1, K.ink)); }
    for (let i = 0; i < 22; i++) { let x = ri(0, W), yy = ri(y + 4, H - 4); A(g, 0.8, () => { for (let k = 0; k < ri(8, 26); k++) { R(g, x, yy, 1, 1, K.ink); x += ri(0, 2); yy += rnd() < 0.5 ? 1 : 0; } }); }
    for (let x = 0; x < W; x += 34) A(g, 0.35, () => R(g, x + ri(0, 4), y + 28, 18, 2, K.cream2));
    A(g, 0.5, () => { glowSpot(g, 120, y + 30, 40, '70,80,75', 0.35); });
  }

  // ---------- scenes ----------
  const scenes = {};
  function make(name, build) { const back = mk(W, H), fore = mk(W, H), s = { back, fore, lights: [], fogY: 120, fogA: 0.5, dust: 1 }; build(back.getContext('2d'), fore.getContext('2d'), s); scenes[name] = s; return s; }

  function foliageFrame(f, left, right) {
    seed(77);
    if (left) { for (let i = 0; i < 3; i++) pine(f, 6 + i * 14, H + 4 + i * 6, ri(120, 170), K.olive0, K.olive1); }
    if (right) { for (let i = 0; i < 3; i++) pine(f, W - 8 - i * 15, H + 4 + i * 6, ri(110, 160), K.olive0, K.olive1); }
    for (let i = 0; i < 10; i++) bush(f, ri(0, W), H - 2, ri(16, 34), K.olive0, K.olive1);
    for (let i = 0; i < 9; i++) { const x = rnd() < 0.5 ? ri(0, 70) : ri(W - 90, W); vine(f, x, 0, ri(14, 46)); }
    for (let i = 0; i < 30; i++) { const x = ri(0, W), y = H - ri(0, 14); R(f, x, y, 1, ri(4, 11), rnd() < 0.5 ? K.olive2 : K.olive1); }
  }

  make('checkpoint', (g, f, s) => {
    sky(g, '#12181a', '#2d372f', '#6c6b52'); glowSpot(g, 150, 132, 130, '190,150,80', 0.32);
    treeline(g, 132, 8, 26, '#212a20', 11); treeline(g, 140, 6, 20, '#18211a', 12);
    seed(5); for (let i = 0; i < 12; i++) pine(g, ri(0, W), 142, ri(26, 52), '#18221a', '#1d2a1d'); deadTree(g, 250, 146, 56, K.char); deadTree(g, 20, 148, 44, K.char);
    R(g, 0, 140, W, 16, '#1e2619'); tufts(g, 0, W, 150, 40);
    tower(g, 312, 150, 92); fence(g, 160, 290, 152, 24);
    R(g, 218, 128, 24, 24, '#242621'); R(g, 218, 128, 1, 24, K.ink); R(g, 241, 128, 1, 24, K.ink); R(g, 229, 128, 1, 24, K.ink); // gate
    for (let k = 0; k < 9; k++) R(g, 222 + k, 140 + (k % 3), 1, 6, K.grey2); // chain
    sign(g, 175, 104, 40, 18, 'QUARANTINE', '#6e6444', K.char); sign(g, 252, 110, 26, 14, 'HALT', K.red, K.cream);
    container(g, 30, 132, 52, 20, '#4d4a33'); container(g, 34, 112, 52, 20, '#5a3a20');
    roadStrip(g, 156, '#262826'); truck(g, 110, 176); jersey(g, 188, 186, 28); jersey(g, 220, 190, 28); jersey(g, 262, 184, 28); jersey(g, 292, 192, 28);
    sandbags(g, 300, 174, 4, 2); crate(g, 338, 182, 14); crate(g, 350, 182, 12); tufts(g, 0, W, 205, 26);
    s.lights.push({ x: 312, y: 62, r: 46, rgb: '255,190,110', a: 0.35, fl: 0.7 }, { x: 150, y: 132, r: 110, rgb: '200,160,90', a: 0.1, fl: 0.1 });
    foliageFrame(f, true, true); s.fogY = 128;
  });

  make('street', (g, f, s) => {
    sky(g, '#12181a', '#2c352f', '#625f4b'); glowSpot(g, 240, 120, 120, '180,140,80', 0.26);
    treeline(g, 126, 6, 18, '#1d2620', 21);
    seed(31); let x = -10; while (x < W) { const w = ri(34, 60), h = ri(60, 120); building(g, x, GY - 6, w, h, rnd() < 0.5 ? '#2c3430' : '#363a32', ri(1, 9999)); x += w + ri(-2, 6); }
    R(g, 0, GY - 6, W, 12, '#1c211b'); roadStrip(g, GY + 4, '#252726');
    for (let i = 0; i < 6; i++) A(g, 0.6, () => R(g, 20 + i * 66, GY + 36, 28, 2, K.cream2));
    car(g, 70, 182, '#4b4f46'); car(g, 190, 176, '#5b4636'); car(g, 276, 196, '#3a4a50');
    R(g, 120, 160, 80, 1, '#0004'); crate(g, 340, 200, 16); tufts(g, 0, W, 208, 34); tufts(g, 0, W, 156, 40);
    for (let k = 0; k < 2; k++) { const lx = 150 + k * 180; R(g, lx, 100, 2, 56, K.char2); R(g, lx - 6, 100, 8, 2, K.char2); R(g, lx - 7, 102, 4, 3, K.grey); s.lights.push({ x: lx - 5, y: 105, r: 34, rgb: '200,190,140', a: 0.25, fl: k ? 1.7 : 0.4 }); }
    foliageFrame(f, true, true); s.fogY = 122;
  });

  make('camp', (g, f, s) => {
    sky(g, '#0d1517', '#222d2a', '#515548'); glowSpot(g, 180, 125, 140, '170,130,70', 0.2);
    treeline(g, 128, 8, 24, '#18201a', 41);
    R(g, 0, 138, W, 18, '#1b2318'); tufts(g, 0, W, 150, 26);
    tower(g, 70, 150, 80); tower(g, 330, 150, 86);
    fence(g, 110, 290, 152, 26); sandbags(g, 110, 154, 8, 2); sandbags(g, 214, 154, 7, 2);
    container(g, 20, 150, 54, 21, '#3c4631'); container(g, 24, 129, 54, 21, '#5b3a20'); container(g, 300, 150, 54, 21, '#4a4733');
    roadStrip(g, 158, '#232621'); // dirt yard
    R(g, 0, 158, W, 58, '#2b2a20'); for (let i = 0; i < 120; i++) A(g, 0.3, () => R(g, ri(0, W), ri(158, H), ri(2, 9), 1, '#16150f'));
    R(g, 140, 168, 64, 3, '#2a2b27'); // tents
    for (let t = 0; t < 2; t++) { const tx = 120 + t * 90; for (let r = 0; r < 20; r++) R(g, tx + (r >> 1), 190 - r, 56 - r, 1, r % 6 < 3 ? '#454a34' : '#3d422e'); R(g, tx + 24, 178, 10, 12, K.ink); }
    R(g, 226, 186, 12, 14, '#4a2a18'); R(g, 226, 186, 12, 2, K.char); s.lights.push({ x: 232, y: 184, r: 56, rgb: '255,150,60', a: 0.55, fl: 6 });
    for (let i = 0; i < 3; i++) A(g, 0.9, () => R(g, 229 + i * 3, 183 - i, 2, 3, '#e08a30'));
    crate(g, 60, 214, 14); crate(g, 340, 212, 12); tufts(g, 0, W, 212, 30);
    s.lights.push({ x: 70, y: 64, r: 52, rgb: '255,220,150', a: 0.28, fl: 0.6 }, { x: 330, y: 56, r: 52, rgb: '255,220,150', a: 0.28, fl: 0.9 });
    foliageFrame(f, true, true); s.fogY = 124;
  });

  make('command', (g, f, s) => {
    R(g, 0, 0, W, H, '#14160f'); corrugate(g, 0, 0, W, 150, '#23271f', 'rgba(0,0,0,.45)', 'rgba(255,255,255,.04)');
    for (let i = 0; i < 6; i++) R(g, i * 70 + 10, 0, 3, 150, '#15170f'); R(g, 0, 28, W, 4, '#101210'); R(g, 0, 22, W, 3, '#3a2a18'); // ceiling pipes
    for (let i = 0; i < 4; i++) R(g, 30 + i * 96, 12, 6, 3, K.grey);
    R(g, 0, 150, W, H - 150, '#1b1c19'); for (let i = 0; i < 80; i++) A(g, 0.3, () => R(g, ri(0, W), ri(150, H), ri(3, 14), 1, '#0a0a09')); R(g, 0, 150, W, 2, '#0c0d0b');
    // big map board
    R(g, 150, 42, 188, 96, '#2a2316'); R(g, 154, 46, 180, 88, '#6c6448'); A(g, 0.6, () => { R(g, 154, 46, 180, 88, '#3d3826'); }); seed(8);
    A(g, 0.5, () => { for (let i = 0; i < 9; i++) R(g, 154 + i * 22, 46, 1, 88, '#3a331f'); for (let i = 0; i < 5; i++) R(g, 154, 46 + i * 22, 180, 1, '#3a331f'); });
    A(g, 0.7, () => { let px = 160, py = 100; for (let k = 0; k < 70; k++) { R(g, px, py, 2, 2, '#4d4630'); px += ri(1, 3); py += ri(-2, 2); } for (let r = 0; r < 4; r++) R(g, 200 + r * 3, 64 + r * 14, ri(18, 40), 12, '#665c3d'); });
    g.strokeStyle = '#7a1e1b'; g.lineWidth = 1; A(g, 0.85, () => { g.beginPath(); g.arc(262, 88, 20, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(240, 70); g.lineTo(284, 108); g.moveTo(284, 70); g.lineTo(240, 108); g.stroke(); });
    for (let i = 0; i < 7; i++) { R(g, ri(165, 320), ri(52, 124), 2, 2, i % 3 ? '#8a2a22' : '#c8b878'); }
    streaks(g, 150, 42, 188, 96, 14, '#2a2114'); g.font = '8px Impact, Anton, sans-serif'; g.fillStyle = '#d0c49a'; A(g, 0.55, () => g.fillText('SECTOR 7  -  CONTAINMENT LINE', 160, 40));
    // shelves + crates left
    R(g, 10, 60, 100, 3, K.char); R(g, 10, 98, 100, 3, K.char); R(g, 10, 136, 100, 3, K.char); R(g, 12, 60, 3, 90, K.char); R(g, 106, 60, 3, 90, K.char);
    seed(3); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const sw = ri(14, 22); crate(g, 16 + c * 24, 60 + r * 38 - 1 + 36 + 0 * r, ri(14, 20)); }
    // desk + radio + lamp
    R(g, 190, 140, 150, 6, '#2a2418'); R(g, 194, 146, 4, 20, K.char); R(g, 332, 146, 4, 20, K.char); R(g, 210, 128, 30, 12, '#2f352a'); R(g, 214, 131, 12, 6, '#1a1f19'); R(g, 230, 132, 6, 5, '#7a1e1b'); A(g, 0.8, () => R(g, 217, 133, 6, 2, '#8a9a58'));
    R(g, 280, 138, 14, 2, K.grey); R(g, 286, 124, 2, 14, K.grey); R(g, 282, 122, 10, 4, '#4a4f3a');
    s.lights.push({ x: 287, y: 128, r: 60, rgb: '255,200,120', a: 0.3, fl: 2.3 }, { x: 250, y: 20, r: 60, rgb: '255,210,140', a: 0.22, fl: 0.5 });
    seed(2); for (let i = 0; i < 4; i++) vine(g, ri(0, W), 0, ri(10, 26)); s.fogY = 150; s.fogA = 0.3; s.dust = 1.4;
    foliageFrame(f, false, false); f.clearRect(0, 0, W, H); // no outdoor foliage in the command room
    for (let i = 0; i < 5; i++) vine(f, ri(0, W), 0, ri(16, 40)); for (let i = 0; i < 8; i++) bush(f, ri(0, W), H - 1, ri(14, 26), K.olive0, K.olive1);
  });

  // Story Mode cover: a red dusk over Ashbury, a lit house, smoke on the horizon and a lone man on the road.
  make('story', (g, f, s) => {
    const HZ = 122;
    const gr = g.createLinearGradient(0, 0, 0, HZ + 4); gr.addColorStop(0, '#140b1a'); gr.addColorStop(0.45, '#4a1e2a'); gr.addColorStop(0.8, '#b8502c'); gr.addColorStop(1, '#f0a050'); g.fillStyle = gr; g.fillRect(0, 0, W, HZ + 4);
    seed(31); for (let i = 0; i < 40; i++) R(g, ri(0, W), ri(0, 50), 1, 1, i % 4 ? '#6a4a5a' : '#c8a8a0'); // first stars
    glowSpot(g, 262, HZ, 120, '255,170,80', 0.45); R(g, 250, HZ - 14, 24, 14, '#f8c070'); R(g, 252, HZ - 16, 20, 2, '#f8c070'); R(g, 255, HZ - 18, 14, 2, '#f8c070'); // low sun
    A(g, 0.9, () => { R(g, 0, HZ - 3, W, 3, 'rgba(255,200,120,.35)'); });
    [[70, 60], [118, 70], [330, 50]].forEach(([x, h]) => { for (let j = 0; j < h; j++) { const w = 4 + j * 0.28, dx = Math.sin(j * 0.18 + x) * (j * 0.5); A(g, 0.5 - j / (h * 2.4), () => R(g, x + dx - w / 2, HZ - 6 - j, w, 2, '#1a1014')); } }); // smoke columns
    treeline(g, HZ, 5, 16, '#26141a', 41); treeline(g, HZ + 4, 3, 10, '#1a0f14', 42);
    // far roofs of the street
    seed(8); for (let i = 0; i < 9; i++) { const x = 8 + i * 44 + ri(-6, 6), w = ri(22, 34), h = ri(10, 16); R(g, x, HZ - h + 4, w, h, '#190f14'); for (let k = 0; k < 6; k++) R(g, x + k * (w / 6), HZ - h - k + 3, w / 6 + 1, 1, '#190f14'); }
    // the house
    const hx = 128, hy = HZ + 8;
    R(g, hx, hy - 34, 78, 34, '#120c10'); for (let k = 0; k < 20; k++) R(g, hx - 4 + k * 2, hy - 34 - 18 + Math.abs(k - 10) * 1.8, 2, 18 - Math.abs(k - 10) * 1.8 + 0, '#120c10'); R(g, hx - 6, hy - 36, 90, 3, '#120c10');
    R(g, hx + 60, hy - 58, 7, 18, '#120c10'); // chimney
    R(g, hx + 10, hy - 26, 12, 12, '#f0b050'); R(g, hx + 15, hy - 26, 1, 12, '#6a3a18'); R(g, hx + 10, hy - 21, 12, 1, '#6a3a18'); // lit window
    R(g, hx + 52, hy - 26, 12, 12, '#a85a28'); R(g, hx + 57, hy - 26, 1, 12, '#3a1a10'); R(g, hx + 36, hy - 22, 10, 22, '#1c1216'); R(g, hx + 44, hy - 11, 1, 2, '#f0b050');
    R(g, hx - 6, hy, 90, 3, '#0e090c'); // porch step shadow
    seed(4); for (let i = 0; i < 8; i++) R(g, hx - 8 + i * 12, hy - 7, 2, 7, '#1a1014'), R(g, hx - 8 + i * 12, hy - 6, 14, 1, '#1a1014'); // picket fence
    deadTree(g, 108, hy, 44, '#120c10'); deadTree(g, 330, HZ + 10, 34, '#120c10');
    // street
    R(g, 0, HZ + 6, W, H - HZ - 6, '#1c1417'); R(g, 0, HZ + 6, W, 2, '#2a1c20');
    R(g, 0, HZ + 10, W, 24, '#2a2024'); R(g, 0, HZ + 10, W, 2, '#3a2c30'); R(g, 0, HZ + 32, W, 2, '#150f12'); for (let x = -4; x < W; x += 30) R(g, x, HZ + 21, 16, 2, '#b8842c');
    for (let i = 0; i < 26; i++) R(g, ri(0, W), ri(HZ + 12, HZ + 31), ri(2, 6), 1, '#1a1216'); for (let i = 0; i < 6; i++) R(g, ri(0, W), ri(HZ + 14, HZ + 31), 2, 2, '#4a1a16');
    // pole + wires, a wrecked car
    R(g, 40, HZ - 36, 3, 80, '#150f12'); R(g, 28, HZ - 34, 28, 2, '#150f12'); R(g, 33, HZ - 28, 18, 2, '#150f12'); A(g, 0.6, () => { for (let x = 43; x < W; x += 1) R(g, x, HZ - 33 + Math.sin(x * 0.03) * 4 + (x - 43) * 0.01, 1, 1, '#150f12'); });
    R(g, 292, HZ + 18, 46, 11, '#1a1216'); R(g, 300, HZ + 11, 28, 8, '#1a1216'); R(g, 303, HZ + 13, 9, 5, '#3a2018'); R(g, 316, HZ + 13, 9, 5, '#3a2018'); R(g, 298, HZ + 26, 8, 4, '#0e090c'); R(g, 324, HZ + 26, 8, 4, '#0e090c');
    // Mark: a lone silhouette on the road with a rifle, long shadow stretching toward the viewer
    const mx = 238, my = HZ + 28;
    A(g, 0.5, () => { for (let k = 0; k < 40; k++) R(g, mx - 2 - k * 1.6, my + 2 + k * 0.05, 3, 2, '#0e090c'); });
    R(g, mx - 3, my - 22, 7, 9, '#0e090c'); R(g, mx - 2, my - 24, 5, 3, '#0e090c'); R(g, mx - 3, my - 14, 3, 14, '#0e090c'); R(g, mx + 1, my - 14, 3, 14, '#0e090c'); R(g, mx - 8, my - 19, 18, 2, '#0e090c'); R(g, mx + 8, my - 22, 2, 8, '#0e090c'); // body, legs, rifle
    A(g, 0.6, () => R(g, mx + 4, my - 22, 1, 8, '#f0a050')); // rim light from the sun
    s.lights.push({ x: 70, y: HZ - 6, r: 60, rgb: '255,110,40', a: 0.4, fl: 4 }, { x: hx + 16, y: hy - 20, r: 34, rgb: '255,180,90', a: 0.4, fl: 1.2 }, { x: 262, y: HZ - 6, r: 90, rgb: '255,160,70', a: 0.3, fl: 0.4 });
    s.fogY = 120; s.fogA = 0.22; s.dust = 1.2;
    seed(9); for (let i = 0; i < 12; i++) R(f, ri(0, W), H - ri(0, 12), 1, ri(4, 9), i % 2 ? '#1c1a12' : '#14120c'); // dead grass at the edge of frame
  });

  // ---------- fog / dust / runtime ----------
  const fogTex = mk(W * 2, 64);
  (function () { const g = fogTex.getContext('2d'); seed(99); for (let i = 0; i < 26; i++) { const x = ri(0, W * 2), y = ri(8, 56), r = ri(18, 44); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,160,145,.34)'); gr.addColorStop(1, 'rgba(150,160,145,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillRect(x - r - W * 2, y - r, r * 2, r * 2); g.fillRect(x - r + W * 2, y - r, r * 2, r * 2); } })();
  const dust = []; for (let i = 0; i < 38; i++) dust.push({ x: Math.random() * W, y: Math.random() * H, v: 0.4 + Math.random() * 0.9, ph: Math.random() * 6, a: 0.25 + Math.random() * 0.45 });

  const BG = {
    cv: null, ctx: null, cur: null, prev: null, fade: 1, on: false, last: 0, raf: 0,
    init() { this.cv = document.getElementById('menubg'); if (!this.cv) return; this.ctx = this.cv.getContext('2d'); this.cv.width = W; this.cv.height = H; },
    drawScene(g, sc, t, alpha) {
      g.globalAlpha = alpha; g.drawImage(sc.back, 0, 0);
      const amp = 1.6; for (let y = 0; y < H; y += 2) { const k = 1 - y / H, off = Math.sin(t * 0.8 + y * 0.045) * amp * k + Math.sin(t * 1.9 + y * 0.09) * 0.5 * k; g.drawImage(sc.fore, 0, y, W, 2, off, y, W, 2); }
      const fy = sc.fogY; for (let l = 0; l < 2; l++) { g.globalAlpha = alpha * sc.fogA * (l ? 0.7 : 1); const ox = -((t * (l ? 5 : 9)) % (W * 2)); g.drawImage(fogTex, ox, fy + l * 24 - 10); g.drawImage(fogTex, ox + W * 2, fy + l * 24 - 10); }
      g.globalCompositeOperation = 'lighter';
      sc.lights.forEach((L) => { const fl = L.fl > 3 ? 0.75 + 0.25 * Math.sin(t * 9 + Math.sin(t * 3.1) * 3) * Math.sin(t * 4.3) : 0.88 + 0.12 * Math.sin(t * (1 + L.fl) + L.x); g.globalAlpha = alpha * fl * 0.9; glowSpot(g, L.x, L.y, L.r, L.rgb, L.a); });
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = alpha * Math.min(1, sc.dust); dust.forEach((d) => { const x = (d.x + t * 6 * d.v) % W, y = (d.y + Math.sin(t * 0.5 + d.ph) * 6 + t * 1.5 * d.v) % H; g.fillStyle = 'rgba(214,200,160,' + (d.a * (0.6 + 0.4 * Math.sin(t * 1.3 + d.ph))) + ')'; g.fillRect(x | 0, y | 0, 1, 1); });
      if (ZS.Season) { g.globalAlpha = alpha; ZS.Season.draw(g, W, H, t, 1); }
      g.globalAlpha = 1;
    },
    frame(ts) {
      if (!BG.on) return; BG.raf = requestAnimationFrame(BG.frame);
      if (ts - BG.last < 33) return; BG.last = ts; const t = ts / 1000, g = BG.ctx;
      if (BG.fade < 1) BG.fade = Math.min(1, BG.fade + 0.045);
      g.clearRect(0, 0, W, H);
      if (BG.prev && BG.fade < 1) { BG.drawScene(g, BG.prev, t, 1); BG.drawScene(g, BG.cur, t, BG.fade); } else BG.drawScene(g, BG.cur, t, 1);
    },
    scene(name) { const sc = scenes[name]; if (!sc || sc === this.cur) return; this.prev = this.cur; this.cur = sc; this.fade = this.prev ? 0 : 1; this.name = name; },
    start() { if (!this.cv || this.on) return; this.on = true; document.body.classList.add('bg-on'); this.cv.style.display = 'block'; this.raf = requestAnimationFrame(this.frame); },
    stop() { this.on = false; document.body.classList.remove('bg-on'); cancelAnimationFrame(this.raf); if (this.cv) this.cv.style.display = 'none'; },
    // Which scene each menu screen uses; screens drawn over the live game (pause, shop, game over) get no backdrop.
    forScreen(name) {
      const map = { menu: 'checkpoint', modes: 'checkpoint', maps: 'street', builds: 'street', mp: 'command', lobby: 'command', ideas: 'command', settings: 'command', account: 'command', board: 'command', ach: 'command', howto: 'command' };
      const sc = map[name];
      if (name === 'builds' && ZS.UI && ZS.UI.baseFlow) return 'camp';
      return sc || null;
    },
    show(name) { if (!this.cv) this.init(); const sc = this.forScreen(name); if (!sc || (ZS.Game && ZS.Game.state !== 'menu')) { this.stop(); return; } this.scene(sc); this.start(); },
    // A cropped still of a scene (for the mode cards).
    thumb(name, sx, sy, sw, sh) { const sc = scenes[name], c = mk(sw, sh), g = c.getContext('2d'); g.drawImage(sc.back, sx, sy, sw, sh, 0, 0, sw, sh); g.drawImage(sc.fore, sx, sy, sw, sh, 0, 0, sw, sh); return c.toDataURL(); },
  };
  BG.wire = function () {
    this.init(); const $ = (id) => document.getElementById(id);
    [['mode-survival', 'street', 0, 40], ['mode-base', 'camp', 20, 70], ['mode-story', 'story', 20, 70]].forEach(([id, sc, sx, sy]) => {
      const el = $(id); if (!el) return; const art = el.querySelector('.mode-art');
      if (art) { art.style.backgroundImage = 'url(' + this.thumb(sc, sx + 40, sy, 220, 80) + ')'; art.classList.add('pic'); }
      const on = () => this.scene(sc), off = () => this.scene('checkpoint');
      el.addEventListener('mouseenter', on); el.addEventListener('focus', on); el.addEventListener('mouseleave', off); el.addEventListener('blur', off);
    });
  };
  ZS.MenuBG = BG; BG.wire();
})();
