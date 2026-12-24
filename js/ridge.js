/* Story-only scenery for Part 2, Chapter 2 ("Dead Winter"):
   - Black Ridge (map 'ridge'): a walled military research facility in the snow, with a survivor camp outside the gate.
   - The Overgrowth (map 'overgrown'): a dead city that the forest is taking back (moss, vines and weeds over roads and walls).
   Solid objects become props of type 'facobj' (rect or circle collision); everything is painted into the pre-baked ground layer. */
(function () {
  const ZS = window.ZS, Q = ZS.World.Q;
  const R = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) { const half = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2 + 1, 1); }
  }
  function lcg(seed) { let v = seed; return () => (v = (v * 16807) % 2147483647) / 2147483647; }

  const F = { x: 560, y: 110, w: 940, h: 760 }, T = 16;
  // the perimeter wall: [x, y, w, h]; gaps are the south gate (x 960-1100), a blasted hole in the west wall and a gap in the east wall
  const WALLS = [
    [F.x, F.y, F.w, T],
    [F.x, F.y, T, 310], [F.x, 530, T, 340],
    [F.x + F.w - T, F.y, T, 430], [F.x + F.w - T, 650, T, 220],
    [F.x, 852, 400, T], [1100, 852, 400, T],
  ];
  const TOWERS = [[F.x - 10, F.y - 10], [F.x + F.w - 26, F.y - 10], [F.x - 10, 846], [F.x + F.w - 26, 846], [940, 842], [1100, 842]];
  // kind, x, y, w, h  (circles: r)
  const OBJ = [
    ['crate', 700, 480, 22, 16], ['crate', 724, 484, 18, 14], ['crate', 1360, 500, 20, 16], ['crate', 1384, 496, 18, 20],
    ['container', 600, 540, 60, 24], ['container', 1400, 780, 64, 26], ['container', 830, 640, 60, 24],
    ['sandbag', 900, 700, 40, 10], ['sandbag', 1100, 700, 40, 10], ['sandbag', 930, 468, 44, 10], ['sandbag', 1066, 468, 44, 10],
    ['sandbag', 970, 830, 30, 10], ['sandbag', 1070, 830, 30, 10],
    ['jeep', 780, 530, 38, 20], ['jeep', 1230, 560, 38, 20], ['jeep', 1100, 540, 20, 38],
    ['tent', 160, 900, 44, 32], ['tent', 300, 930, 44, 32], ['tent', 120, 1060, 44, 32], ['tent', 330, 1060, 44, 32],
    ['crate', 220, 960, 20, 16], ['crate', 244, 962, 18, 14], ['campfire', 230, 1035, 0, 0, 8],
  ];

  const Ridge = {
    F, WALLS, OBJ,
    addStatic(L, rng) {
      const keep = (t) => !(t.x > F.x - 30 && t.x < F.x + F.w + 30 && t.y > F.y - 30 && t.y < F.y + F.h + 30) && !(t.x > -10 && t.x < 470 && t.y > 840 && t.y < 1200) && !(t.y > 960 && t.y < 1040) && !(t.x > 1000 && t.x < 1060 && t.y > 860);
      L.trees = L.trees.filter(keep);
      const overlap = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
      const boxes = [];
      const add = (p) => { L.props.push(p); boxes.push(p.box); };
      WALLS.forEach(([x, y, w, h]) => add({ type: 'facobj', kind: 'wall', x, y, w, h, collide: 'rect', box: { x, y, w, h } }));
      TOWERS.forEach(([x, y]) => add({ type: 'facobj', kind: 'tower', x, y, w: 36, h: 36, collide: 'rect', box: { x, y, w: 36, h: 36 } }));
      OBJ.forEach((o) => {
        const [kind, x, y, w, h, r] = o;
        if (r) add({ type: 'facobj', kind, x, y, r, collide: 'circle', box: { x: x - r, y: y - r, w: r * 2, h: r * 2 }, v: Math.floor(rng() * 4) });
        else add({ type: 'facobj', kind, x, y, w, h, collide: 'rect', box: { x, y, w, h }, v: Math.floor(rng() * 4) });
      });
      // random scatter (cars, barrels, rubble ...) must not sit on the facility objects, the gate road or the spawn camp
      const lane = [{ x: 940, y: 800, w: 180, h: 120 }, { x: 990, y: 300, w: 80, h: 520 }, { x: 150, y: 960, w: 160, h: 100 }, { x: 560, y: 420, w: 60, h: 110 }];
      L.props = L.props.filter((p) => p.type === 'facobj' || !p.box || (!boxes.some((b) => overlap(p.box, b, 8)) && !lane.some((b) => overlap(p.box, b, 4))));
      L.fires = L.fires.filter((f) => !(f.x > 0 && f.x < 480 && f.y > 880));
      L.fires.push({ x: 230, y: 1030, size: 1.0, seed: 7, big: true }); // the camp fire
      L.fires.push({ x: 565, y: 470, size: 1.1, seed: 11, big: true }); // the blasted hole in the west wall is still smouldering
      L.ridgeLamps = [[960, 836], [1100, 836], [700, 300], [1400, 300], [800, 600], [1250, 600], [1030, 220], [700, 780], [1380, 760]];
    },
  };
  ZS.Ridge = Ridge;

  // ------------------------------------------------------------------ objects
  function drawObj(g, p) {
    const x = p.x, y = p.y;
    if (p.kind === 'wall') {
      const horiz = p.w > p.h;
      R(g, 'rgba(0,0,0,0.35)', x + 2, y + p.h, p.w, 4);
      R(g, '#4a5058', x, y, p.w, p.h); R(g, '#6a727c', x, y, p.w, 3); R(g, '#363c44', x, y + p.h - 3, p.w, 3);
      R(g, '#8a929c', x + 1, y + 1, p.w - 2, 1);
      const len = horiz ? p.w : p.h;
      for (let i = 12; i < len - 4; i += 20) { if (horiz) R(g, '#3a4048', x + i, y + 3, 1, p.h - 6); else R(g, '#3a4048', x + 3, y + i, p.w - 6, 1); }
      for (let i = 2; i < len; i += 5) { const a = i % 10 ? 0 : -1; if (horiz) R(g, '#9aa0a8', x + i, y - 2 + a, 1, 2); else R(g, '#9aa0a8', x - 2 + a, y + i, 2, 1); } // razor wire on top
      if (horiz) R(g, 'rgba(210,214,220,0.8)', x, y - 1, p.w, 1); else R(g, 'rgba(210,214,220,0.8)', x - 1, y, 1, p.h);
    } else if (p.kind === 'tower') {
      R(g, 'rgba(0,0,0,0.4)', x + 3, y + p.h, p.w, 5);
      R(g, '#2c3238', x, y, p.w, p.h); R(g, '#4a525a', x + 2, y + 2, p.w - 4, p.h - 4); R(g, '#363e46', x + 6, y + 6, p.w - 12, p.h - 12);
      R(g, '#6a727c', x + 2, y + 2, p.w - 4, 2); R(g, '#8ad0ff', x + 12, y + 12, 12, 12); R(g, '#d8f0ff', x + 14, y + 14, 5, 5); // searchlight lamp
      R(g, '#c8a020', x + 2, y + 2, 3, 3); R(g, '#c8a020', x + p.w - 5, y + 2, 3, 3); R(g, '#c8a020', x + 2, y + p.h - 5, 3, 3); R(g, '#c8a020', x + p.w - 5, y + p.h - 5, 3, 3);
    } else if (p.kind === 'crate') {
      R(g, 'rgba(0,0,0,0.3)', x + 1, y + p.h, p.w, 2); R(g, '#5a6a3a', x, y, p.w, p.h); R(g, '#7a8a52', x, y, p.w, 2); R(g, '#3a4626', x, y + p.h - 2, p.w, 2);
      R(g, '#4a5830', x + 2, y + 2, p.w - 4, p.h - 4); R(g, '#2a321c', x + 2, y + Math.floor(p.h / 2), p.w - 4, 1); R(g, '#d8d0a0', x + 3, y + 4, 4, 2);
    } else if (p.kind === 'container') {
      R(g, 'rgba(0,0,0,0.35)', x + 2, y + p.h, p.w, 3);
      const col = ['#6a3a2a', '#2e4a5e', '#4a5a3a', '#7a6a2a'][p.v % 4];
      R(g, col, x, y, p.w, p.h); R(g, 'rgba(255,255,255,0.18)', x, y, p.w, 2); R(g, 'rgba(0,0,0,0.3)', x, y + p.h - 2, p.w, 2);
      for (let i = 4; i < p.w - 2; i += 5) R(g, 'rgba(0,0,0,0.22)', x + i, y + 2, 1, p.h - 4);
      R(g, '#d0d0c8', x + 4, y + 4, 12, 2);
    } else if (p.kind === 'sandbag') {
      R(g, 'rgba(0,0,0,0.3)', x + 1, y + p.h, p.w, 2);
      for (let i = 0; i < p.w; i += 8) { R(g, '#a89868', x + i, y + 1, 8, p.h - 2); R(g, '#c8b888', x + i, y + 1, 8, 2); R(g, '#7a6c46', x + i, y + p.h - 3, 8, 2); R(g, '#5a4e30', x + i + 7, y + 1, 1, p.h - 2); }
    } else if (p.kind === 'jeep') {
      R(g, 'rgba(0,0,0,0.35)', x + 1, y + p.h, p.w, 3);
      const horiz = p.w > p.h;
      R(g, '#3e4a2e', x, y, p.w, p.h); R(g, '#566640', x + 1, y + 1, p.w - 2, 2); R(g, '#2a321e', x + 1, y + p.h - 3, p.w - 2, 2);
      if (horiz) { R(g, '#8ab4c8', x + p.w - 12, y + 3, 6, p.h - 6); R(g, '#1c2216', x + 6, y + 4, 12, p.h - 8); R(g, '#14181a', x + 10, y + 8, 8, 3); R(g, '#d8d0a0', x + 2, y + 2, 2, 2); }
      else { R(g, '#8ab4c8', x + 3, y + p.h - 12, p.w - 6, 6); R(g, '#1c2216', x + 4, y + 6, p.w - 8, 12); R(g, '#14181a', x + 8, y + 10, 3, 8); }
    } else if (p.kind === 'tent') {
      R(g, 'rgba(0,0,0,0.3)', x + 2, y + p.h, p.w, 3);
      const col = ['#5a6a4a', '#6a5a3a', '#4a5a6a', '#6a4a3a'][p.v % 4];
      R(g, col, x, y, p.w, p.h); R(g, 'rgba(255,255,255,0.22)', x, y, p.w, 3); R(g, 'rgba(0,0,0,0.28)', x, y + p.h - 3, p.w, 3);
      R(g, 'rgba(0,0,0,0.3)', x + p.w / 2, y, 1, p.h); R(g, '#1a1a1e', x + p.w / 2 - 4, y + p.h - 9, 8, 9); R(g, '#e8f0f8', x + 2, y + 1, p.w - 4, 1); // snow on the ridge
    } else if (p.kind === 'tank') {
      disc(g, x, y + 3, p.r + 4, 'rgba(0,0,0,0.35)'); disc(g, x, y, p.r + 3, '#3a4048'); disc(g, x, y, p.r, '#1c2a24'); disc(g, x, y, p.r - 4, '#2e5a44'); disc(g, x, y, p.r - 10, '#3e8a62');
      disc(g, x - 6, y - 6, 8, 'rgba(210,255,230,0.35)'); R(g, '#0e1814', x - 5, y - 9, 10, 18); disc(g, x, y - 12, 5, '#0e1814'); // a figure floating in the green fluid
      R(g, '#9aff6a', x - 2, y - 13, 1, 1); R(g, '#9aff6a', x + 1, y - 13, 1, 1);
    } else if (p.kind === 'campfire') {
      disc(g, x, y, p.r + 4, 'rgba(255,220,160,0.22)'); disc(g, x, y, p.r, '#3a3430'); disc(g, x, y, p.r - 2, '#221e1a');
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; R(g, '#7a5a3a', x + Math.cos(a) * (p.r - 1) - 1, y + Math.sin(a) * (p.r - 1) - 1, 3, 2); }
    }
  }

  // ------------------------------------------------------------------ Black Ridge
  Q.drawRidge = function (g) {
    const rng = lcg(8087);
    // the concrete pad inside the walls
    R(g, '#6a7078', F.x, F.y, F.w, F.h);
    for (let i = 0; i < 1800; i++) R(g, rng() < 0.5 ? '#626870' : '#747a82', F.x + rng() * F.w, F.y + rng() * F.h, 2 + (rng() < 0.3), 1);
    for (let x = F.x + 40; x < F.x + F.w; x += 80) R(g, 'rgba(0,0,0,0.18)', x, F.y, 1, F.h);
    for (let y = F.y + 40; y < F.y + F.h; y += 80) R(g, 'rgba(0,0,0,0.18)', F.x, y, F.w, 1);
    // drifted snow along the walls and in the corners
    for (let i = 0; i < 260; i++) disc(g, F.x + 10 + rng() * (F.w - 20), rng() < 0.5 ? F.y + 20 + rng() * 50 : F.y + F.h - 20 - rng() * 50, 2 + Math.floor(rng() * 6), 'rgba(236,242,250,0.55)');
    for (let i = 0; i < 120; i++) disc(g, rng() < 0.5 ? F.x + 20 + rng() * 40 : F.x + F.w - 20 - rng() * 40, F.y + 20 + rng() * (F.h - 40), 2 + Math.floor(rng() * 5), 'rgba(236,242,250,0.5)');
    // the helipad
    disc(g, 820, 480, 46, '#4a5058'); disc(g, 820, 480, 42, '#6a727c'); disc(g, 820, 480, 38, '#5a626c');
    R(g, '#e8e0a0', 806, 462, 4, 36); R(g, '#e8e0a0', 830, 462, 4, 36); R(g, '#e8e0a0', 806, 478, 28, 4);
    // yellow hazard stripes at the gate and the cell block door
    for (let i = 0; i < 140; i += 14) { R(g, '#d8b020', 960 + i, 858, 7, 6); R(g, '#16161a', 967 + i, 858, 7, 6); }
    for (let i = 0; i < 70; i += 14) { R(g, '#d8b020', 995 + i, 284, 7, 5); R(g, '#16161a', 1002 + i, 284, 7, 5); }
    // painted lines: parking bays at the motor pool, an arrow into the compound
    for (let i = 0; i < 6; i++) R(g, 'rgba(230,230,200,0.45)', 640 + i * 26, 770, 1, 26);
    R(g, 'rgba(230,230,200,0.5)', 1028, 905, 4, 40); R(g, 'rgba(230,230,200,0.5)', 1020, 905, 20, 4);
    // oil, scorch and blood where the fighting was
    for (let i = 0; i < 40; i++) disc(g, F.x + 30 + rng() * (F.w - 60), F.y + 30 + rng() * (F.h - 60), 3 + Math.floor(rng() * 7), 'rgba(20,20,24,0.28)');
    // rutted snow road and camp ground outside the wall
    for (let i = 0; i < 160; i++) R(g, 'rgba(70,76,84,0.4)', rng() * 1040, 990 + rng() * 22, 4 + rng() * 10, 1);
    disc(g, 230, 1030, 70, 'rgba(120,126,134,0.3)'); disc(g, 230, 1030, 44, 'rgba(70,64,60,0.35)');
    // painted sign over the gate
    g.save(); g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillStyle = 'rgba(230,230,210,0.55)'; g.fillText('BLACK RIDGE', 1030, 885); g.restore();
    // floodlight pools
    (this.ridgeLamps || []).forEach(([x, y]) => { const gr = g.createRadialGradient(x, y, 2, x, y, 70); gr.addColorStop(0, 'rgba(255,248,210,0.32)'); gr.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = gr; g.fillRect(x - 70, y - 70, 140, 140); });
    // blasted hole in the west wall: rubble and scorch
    for (let i = 0; i < 18; i++) { R(g, ['#4a5058', '#6a727c', '#363c44'][i % 3], 548 + rng() * 40, 424 + rng() * 100, 2 + rng() * 4, 2 + rng() * 3); }
    for (let i = 0; i < 4; i++) disc(g, 570 + rng() * 40, 440 + rng() * 70, 6 + rng() * 8, 'rgba(10,10,12,0.4)');
    this.props.filter((p) => p.type === 'facobj').forEach((p) => drawObj(g, p));
  };

  // ------------------------------------------------------------------ The Overgrowth
  // Ivy smothering a roof: a thick carpet of leaves with the old roof showing through in places, and tendrils hanging over the edges.
  Q.overgrowRoof = function (g, c, hs) {
    const rng = lcg(hs.seed + 31), L = ['#1e3a16', '#2a4e1e', '#376a28', '#4a8434', '#5e9e44', '#74b455'];
    const w = c.width, h = c.height;
    for (let i = 0; i < w * h / 3; i++) { if (rng() < 0.22) continue; const k = rng(), col = L[k < 0.3 ? 0 : k < 0.55 ? 1 : k < 0.78 ? 2 : k < 0.92 ? 3 : 4 + (rng() < 0.4 ? 1 : 0)]; R(g, col, rng() * w, rng() * h, 2 + Math.floor(rng() * 3), 1 + Math.floor(rng() * 2)); }
    for (let i = 0; i < 6; i++) { const x = rng() * w, y = rng() * h, r = 4 + Math.floor(rng() * 8); disc(g, x, y, r, 'rgba(34,66,24,0.8)'); disc(g, x - 1, y - 1, Math.max(1, r - 3), 'rgba(80,140,58,0.75)'); }
    for (let i = 0; i < 4; i++) R(g, '#5a2a1a', rng() * w, rng() * h, 3, 1); // a few bare patches of old tile
    for (let x = 0; x < w; x += 2) { if (rng() < 0.5) R(g, rng() < 0.5 ? '#2a4e1e' : '#4a8434', x, h - 2 - Math.floor(rng() * 4), 1, 3 + Math.floor(rng() * 4)); }
  };

  Q.drawOvergrowth = function (g) {
    const rng = lcg(6151), W = this.w, H = this.h;
    const dark = ['#1e3a16', '#2a4e1e', '#376a28'], lite = ['#4a8434', '#5e9e44', '#78b458', '#92c870'];
    // the roads are mostly swallowed: moss and grass over the asphalt, wet pools in the low spots, only the odd stretch of road left
    this.roads.forEach((r) => {
      const n = Math.floor(r.w * r.h / 5);
      for (let i = 0; i < n; i++) {
        const x = r.x + rng() * r.w, y = r.y + rng() * r.h, edge = r.dir === 'h' ? Math.min(y - r.y, r.y + r.h - y) / (r.h / 2) : Math.min(x - r.x, r.x + r.w - x) / (r.w / 2);
        if (rng() > 0.45 + (1 - edge) * 0.55) continue;
        R(g, (rng() < 0.5 ? dark : lite)[Math.floor(rng() * 3)], x, y, 1 + Math.floor(rng() * 3), 1 + Math.floor(rng() * 2));
      }
      for (let i = 0; i < r.w * r.h / 520; i++) { const x = r.x + rng() * r.w, y = r.y + rng() * r.h, rr = 3 + Math.floor(rng() * 7); disc(g, x, y, rr, 'rgba(46,84,32,0.8)'); disc(g, x - 1, y - 1, Math.max(1, rr - 2), 'rgba(92,150,64,0.8)'); }
      for (let i = 0; i < r.w * r.h / 2600; i++) { const x = r.x + 6 + rng() * (r.w - 12), y = r.y + 4 + rng() * (r.h - 8), rr = 4 + Math.floor(rng() * 6); disc(g, x, y, rr, 'rgba(94,120,128,0.55)'); disc(g, x - 1, y - 1, Math.max(1, rr - 2), 'rgba(150,176,184,0.5)'); } // wet pools on the road
    });
    // vines on the ground against building walls and thick bushes at their feet
    this.houses.forEach((h) => {
      for (let k = 0; k < 14 + Math.floor(h.w / 6); k++) {
        let x = h.x - 3 + rng() * (h.w + 6), y = h.y + h.h + 3;
        const len = 8 + Math.floor(rng() * 34);
        for (let i = 0; i < len; i++) { R(g, i % 3 ? '#2a4e1e' : '#5e9e44', x, y, 2, 2); y -= 1; x += rng() < 0.4 ? (rng() < 0.5 ? -1 : 1) : 0; if (rng() < 0.16) R(g, '#92c870', x + 2, y, 2, 1); }
      }
      for (let k = 0; k < 10 + h.w / 8; k++) { const x = h.x - 4 + rng() * (h.w + 8), y = h.y + h.h + rng() * 7, rr = 3 + Math.floor(rng() * 6); disc(g, x, y, rr, 'rgba(30,60,22,0.9)'); disc(g, x - 1, y - 1, Math.max(1, rr - 2), 'rgba(80,140,58,0.85)'); }
    });
    // long grass everywhere: dark-rooted tufts with bright tips, like a meadow that took the street
    for (let i = 0; i < 5200; i++) {
      const x = rng() * W, y = rng() * H; if (this.inRoad(x, y, -6) && rng() < 0.6) continue;
      const hgt = 3 + Math.floor(rng() * 5), lean = rng() < 0.5 ? -1 : 1;
      R(g, '#1e3a16', x, y, 1, hgt); R(g, '#2f5e22', x + lean, y - 1, 1, hgt); R(g, lite[Math.floor(rng() * 4)], x + lean, y - 2, 1, 2);
    }
    for (let i = 0; i < 70; i++) { const x = rng() * W, y = rng() * H; R(g, ['#e8d860', '#f0f0e8', '#d890c8'][i % 3], x, y, 2, 2); }
    // a soft mossy cast over the whole ground
    g.fillStyle = 'rgba(40,80,40,0.12)'; g.fillRect(0, 0, W, H);
  };

  // ------------------------------------------------------------------ Ground Zero
  const ZW = [ // ruined ring wall of the Sector Zero complex
    [560, 180, 200, T], [860, 180, 240, T], [1200, 180, 140, T],
    [1324, 180, T, 240], [1324, 520, T, 280], [1324, 900, T, 180],
    [560, 1064, 140, T], [800, 1064, 200, T], [1100, 1064, 240, T],
    [560, 180, T, 380], [560, 700, T, 380],
  ];
  const ZOBJ = [
    ['crate', 700, 560, 22, 16], ['crate', 724, 566, 18, 14], ['container', 1180, 420, 64, 26], ['container', 640, 420, 60, 24],
    ['sandbag', 760, 700, 44, 10], ['sandbag', 1060, 540, 44, 10], ['jeep', 860, 960, 38, 20], ['jeep', 1000, 440, 38, 20],
  ];
  Ridge.addZero = function (L, rng) {
    const Z = { x: 560, y: 180, w: 780, h: 900 }, pit = { x: 950, y: 630, r: 120 };
    L.trees = L.trees.filter((t) => !(t.x > Z.x - 20 && t.x < Z.x + Z.w + 20 && t.y > Z.y - 20 && t.y < Z.y + Z.h + 20) && !(t.x < 520 && t.y > 540 && t.y < 740) && !(t.x < 520 && t.y < 560));
    const overlap = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y, boxes = [];
    const add = (pr) => { L.props.push(pr); boxes.push(pr.box); };
    ZW.forEach(([x, y, w, h]) => add({ type: 'facobj', kind: 'wall', x, y, w, h, collide: 'rect', box: { x, y, w, h } }));
    ZOBJ.forEach(([kind, x, y, w, h]) => add({ type: 'facobj', kind, x, y, w, h, collide: 'rect', box: { x, y, w, h }, v: Math.floor(rng() * 4) }));
    add({ type: 'facobj', kind: 'tank', x: pit.x, y: pit.y, r: 38, collide: 'circle', box: { x: pit.x - 38, y: pit.y - 38, w: 76, h: 76 } });
    const lane = [{ x: 0, y: 590, w: 620, h: 100 }, { x: pit.x - pit.r, y: pit.y - pit.r, w: pit.r * 2, h: pit.r * 2 }, { x: 100, y: 540, w: 140, h: 200 }];
    L.props = L.props.filter((p) => p.type === 'facobj' || !p.box || (!boxes.some((b) => overlap(p.box, b, 8)) && !lane.some((b) => overlap(p.box, b, 4))));
    L.fires = L.fires.filter((f) => !(f.x < 480 && ((f.y > 520 && f.y < 760) || f.y < 560)));
    [[880, 560], [1030, 710], [700, 680], [1230, 620], [850, 360]].forEach(([x, y], i) => L.fires.push({ x, y, size: 1.0 + (i % 2) * 0.3, seed: 40 + i, big: true }));
    L.zeroGlow = [pit.x, pit.y];
  };
  Q.drawZero = function (g) {
    const rng = lcg(4422), pit = { x: 950, y: 630, r: 120 };
    // a blasted concrete apron inside the ring
    R(g, '#4a4640', 560, 180, 780, 900);
    for (let i = 0; i < 2600; i++) R(g, rng() < 0.5 ? '#403c36' : '#58524a', 560 + rng() * 780, 180 + rng() * 900, 2 + (rng() < 0.3), 1);
    for (let x = 640; x < 1340; x += 80) R(g, 'rgba(0,0,0,0.2)', x, 180, 1, 900);
    for (let y = 260; y < 1080; y += 80) R(g, 'rgba(0,0,0,0.2)', 560, y, 780, 1);
    // scorched craters and blood
    for (let i = 0; i < 60; i++) disc(g, 570 + rng() * 760, 190 + rng() * 880, 3 + Math.floor(rng() * 9), 'rgba(10,8,8,0.35)');
    // the containment pit: concentric hazard rings, glowing red cracks and the tank at the centre
    disc(g, pit.x, pit.y, pit.r + 10, '#2a2622'); disc(g, pit.x, pit.y, pit.r + 4, '#d8b020'); disc(g, pit.x, pit.y, pit.r, '#1c1a18');
    for (let a = 0; a < 40; a++) { const an = a / 40 * 6.283; R(g, a % 2 ? '#d8b020' : '#16161a', pit.x + Math.cos(an) * (pit.r + 7) - 2, pit.y + Math.sin(an) * (pit.r + 7) - 2, 4, 4); }
    disc(g, pit.x, pit.y, pit.r - 8, '#262220'); disc(g, pit.x, pit.y, pit.r - 30, '#322c28'); disc(g, pit.x, pit.y, pit.r - 60, '#1c1816');
    for (let i = 0; i < 14; i++) { const an = rng() * 6.283; for (let d = 40; d < pit.r - 10; d += 3) R(g, d % 6 ? '#8a1a10' : '#e0481c', pit.x + Math.cos(an + d * 0.01) * d, pit.y + Math.sin(an + d * 0.01) * d, 2, 2); }
    const gl = g.createRadialGradient(pit.x, pit.y, 10, pit.x, pit.y, 200); gl.addColorStop(0, 'rgba(120,255,140,0.3)'); gl.addColorStop(1, 'rgba(120,255,140,0)'); g.fillStyle = gl; g.fillRect(pit.x - 200, pit.y - 200, 400, 400);
    // the catwalk on the north side of the pit (the Director watches from here)
    R(g, '#2a2e34', 860, 456, 180, 22); R(g, '#4a525a', 860, 456, 180, 3); R(g, '#363c44', 860, 475, 180, 3);
    for (let x = 866; x < 1040; x += 10) R(g, '#1c2026', x, 460, 1, 14);
    R(g, '#8a929c', 860, 452, 180, 2); R(g, '#8a929c', 860, 478, 180, 2);
    // painted sign
    g.save(); g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillStyle = 'rgba(230,200,170,0.5)'; g.fillText('SECTOR ZERO', 950, 220); g.restore();
    // rubble where the ring wall has fallen
    for (let i = 0; i < 90; i++) R(g, ['#4a5058', '#6a727c', '#363c44'][i % 3], 540 + rng() * 820, 170 + rng() * 920, 2 + rng() * 4, 2 + rng() * 3);
    this.props.filter((p) => p.type === 'facobj').forEach((p) => drawObj(g, p));
  };
})();
