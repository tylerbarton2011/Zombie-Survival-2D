/* The farmstead: scenery for the story-only "Sunset Farm, five years later" map (js/maps.js farm5).
   Dead crop fields, a broken perimeter fence with barricaded gates, a silo, hay bales, a wrecked tractor and a watchtower.
   Collidable objects become props (type 'farmobj'); everything is painted into the pre-baked ground layer. */
(function () {
  const ZS = window.ZS, Q = ZS.World.Q;
  const R = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) { const half = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2 + 1, 1); }
  }

  function lcg(seed) { let v = seed; return () => (v = (v * 16807) % 2147483647) / 2147483647; }
  const YARD = { x: 380, y: 270, w: 900, h: 700 };
  // gates through the perimeter fence: [side, centre along the side, half width]
  const GATES = [['W', 607, 30], ['E', 607, 30], ['N', 814, 30], ['S', 814, 30]];
  const FIELDS = [
    { x: 70, y: 660, w: 290, h: 440, v: true }, { x: 70, y: 90, w: 290, h: 430, v: true },
    { x: 1320, y: 90, w: 220, h: 450, v: false }, { x: 1320, y: 680, w: 220, h: 440, v: false },
  ];
  // kind, x, y, w, h (circles use r)
  const OBJ = [
    ['silo', 1196, 436, 0, 0, 15], ['tractor', 915, 648, 34, 20], ['well', 735, 542, 0, 0, 7], ['tower', 410, 300, 24, 24], ['trough', 560, 520, 28, 9],
    ['bale', 1040, 520, 15, 11], ['bale', 1057, 521, 15, 11], ['bale', 1049, 508, 15, 11], ['bale', 500, 560, 15, 11], ['bale', 517, 560, 15, 11], ['bale', 1100, 880, 15, 11],
    ['barricade', 372, 556, 18, 30], ['barricade', 372, 628, 18, 30], ['barricade', 1272, 556, 18, 30], ['barricade', 1272, 628, 18, 30],
    ['barricade', 764, 262, 30, 18], ['barricade', 836, 262, 30, 18], ['barricade', 764, 962, 30, 18], ['barricade', 836, 962, 30, 18],
    ['scarecrow', 220, 840, 0, 0, 3.5], ['scarecrow', 1420, 330, 0, 0, 3.5],
  ];
  const GRAVES = [[520, 440], [534, 446], [548, 440], [524, 462], [538, 468], [552, 462]];

  const Farmstead = {
    YARD, OBJ,
    addStatic(L, rng) {
      const dmg = !!L.map.damaged;
      const yard = { x: YARD.x - 20, y: YARD.y - 20, w: YARD.w + 40, h: YARD.h + 40 };
      L.trees = L.trees.filter((t) => !(t.x > yard.x && t.x < yard.x + yard.w && t.y > yard.y && t.y < yard.y + yard.h) && !FIELDS.some((f) => t.x > f.x - 10 && t.x < f.x + f.w + 10 && t.y > f.y - 10 && t.y < f.y + f.h + 10));
      const overlap = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
      const boxes = [];
      OBJ.forEach((o) => {
        const [kind, x, y, w, h, r] = o;
        if (dmg && kind === 'barricade' && x < 400) return; // the west gate barricades are smashed
        if (r) { L.props.push({ type: 'farmobj', kind, x, y, r, collide: 'circle', box: { x: x - r, y: y - r, w: r * 2, h: r * 2 }, v: Math.floor(rng() * 4) }); boxes.push({ x: x - r, y: y - r, w: r * 2, h: r * 2 }); }
        else { L.props.push({ type: 'farmobj', kind, x, y, w, h, collide: 'rect', box: { x, y, w, h }, v: Math.floor(rng() * 4) }); boxes.push({ x, y, w, h }); }
      });
      // scatter props (blood, rubble, bones, cars) must not sit on top of the farm objects
      L.props = L.props.filter((p) => p.type === 'farmobj' || !p.box || !boxes.some((b) => overlap(p.box, b, 6)));
      L.farmGraves = GRAVES;
      if (dmg) { // after the breach: the west gate lies in splinters, things are burning, the yard is bloodied
        const dr = lcg(9137), sc = (x, y, r) => L.props.push({ type: 'scorch', x, y, r });
        for (let i = 0; i < 14; i++) L.props.push({ type: 'rubble', x: 362 + dr() * 50, y: 548 + dr() * 120, s: 1 + dr() * 1.6 });
        for (let i = 0; i < 34; i++) { const west = i < 14; L.props.push({ type: 'blood', x: west ? 330 + dr() * 200 : 420 + dr() * 760, y: west ? 540 + dr() * 130 : 300 + dr() * 640, s: 2 + dr() * 5 }); }
        for (let i = 0; i < 8; i++) L.props.push({ type: 'bones', x: 340 + dr() * 420, y: 540 + dr() * 130, a: dr() * 6.283 });
        [[1049, 502, 1.2], [930, 654, 1.0], [1196, 436, 0.8], [640, 560, 1.0], [1150, 880, 1.1]].forEach(([x, y, z]) => { L.fires.push({ x, y, size: z + dr() * 0.4, seed: dr() * 100, big: true }); sc(x, y + 4, 8); });
        L.fires.push({ x: 780, y: 330, size: 1.0, seed: 12, big: true }); sc(780, 334, 7);
        L.props.filter((p) => p.type === 'car').forEach((p, i) => { if (i === 0) { p.burnt = true; L.fires.push({ x: p.x + p.w / 2, y: p.y + p.h / 2 - 4, size: 1.1, seed: 33 }); } });
        L.trees.filter((t) => t.x < 420 || t.x > 1250).slice(0, 5).forEach((t) => { t.burning = true; L.fires.push({ x: t.x, y: t.y - 14, size: 1.2, seed: t.x }); });
        L.farmBroken = true;
      }
    },
  };
  ZS.Farmstead = Farmstead;

  // ------------------------------------------------------------------ ground painting
  function drawField(g, f, rng) {
    R(g, '#5a4630', f.x, f.y, f.w, f.h);
    for (let i = 0; i < f.w * f.h / 12; i++) R(g, rng() < 0.5 ? '#4a3824' : '#66503a', f.x + rng() * f.w, f.y + rng() * f.h, 1, 1);
    const crop = ['#a88c3a', '#8a7430', '#b39a46', '#6e6a2a'], dead = ['#4a3e24', '#3a3020'];
    if (f.v) {
      for (let x = f.x + 5; x < f.x + f.w - 5; x += 10) {
        R(g, 'rgba(30,22,14,0.55)', x - 2, f.y + 2, 1, f.h - 4); R(g, 'rgba(30,22,14,0.55)', x + 3, f.y + 2, 1, f.h - 4);
        for (let y = f.y + 4; y < f.y + f.h - 4; y += 3) { if (rng() < 0.2) continue; const c = rng() < 0.16 ? dead[Math.floor(rng() * 2)] : crop[Math.floor(rng() * 4)]; R(g, c, x - 1 + (rng() < 0.3 ? 1 : 0), y, 2, 2 + (rng() < 0.4 ? 1 : 0)); }
      }
    } else {
      for (let y = f.y + 5; y < f.y + f.h - 5; y += 10) {
        R(g, 'rgba(30,22,14,0.55)', f.x + 2, y - 2, f.w - 4, 1); R(g, 'rgba(30,22,14,0.55)', f.x + 2, y + 3, f.w - 4, 1);
        for (let x = f.x + 4; x < f.x + f.w - 4; x += 3) { if (rng() < 0.2) continue; const c = rng() < 0.16 ? dead[Math.floor(rng() * 2)] : crop[Math.floor(rng() * 4)]; R(g, c, x, y - 1 + (rng() < 0.3 ? 1 : 0), 2 + (rng() < 0.4 ? 1 : 0), 2); }
      }
    }
    // trampled and burnt patches where the dead went through
    for (let i = 0; i < 9; i++) disc(g, f.x + rng() * f.w, f.y + rng() * f.h, 6 + Math.floor(rng() * 10), 'rgba(20,14,10,0.45)');
    R(g, '#3a2c1c', f.x, f.y, f.w, 2); R(g, '#3a2c1c', f.x, f.y + f.h - 2, f.w, 2); R(g, '#3a2c1c', f.x, f.y, 2, f.h); R(g, '#3a2c1c', f.x + f.w - 2, f.y, 2, f.h);
  }

  function fencePost(g, x, y, lean) { R(g, 'rgba(0,0,0,0.3)', x + 1, y + 2, 3, 2); R(g, '#7a5a38', x, y - (lean ? 1 : 3), 2, lean ? 4 : 6); R(g, '#9a7a50', x, y - (lean ? 1 : 3), 1, 2); }
  function drawFence(g, rng, dmg) {
    const Y = YARD, inGate = (side, v) => GATES.some((gt) => gt[0] === side && Math.abs(v - gt[1]) < gt[2] + 6);
    const run = (x0, y0, x1, y1, side) => {
      const horiz = y0 === y1, len = horiz ? x1 - x0 : y1 - y0;
      for (let d = 0; d < len; d += 12) {
        const x = horiz ? x0 + d : x0, y = horiz ? y0 : y0 + d, along = horiz ? x : y;
        if (inGate(side, along)) continue;
        if (dmg && (rng() < 0.16 || (side === 'W' && along > 480 && along < 740))) continue; // missing sections after the breach
        fencePost(g, x, y, dmg && rng() < 0.14);
        if (!dmg || rng() < 0.82) {
          const col = rng() < 0.5 ? '#8a6a44' : '#6e5232';
          if (horiz) { R(g, col, x + 2, y - 2, 10, 1); R(g, col, x + 2, y, 10, 1); } else { R(g, col, x - 1, y + 2, 1, 10); R(g, col, x + 1, y + 2, 1, 10); }
        }
      }
    };
    run(Y.x, Y.y, Y.x + Y.w, Y.y, 'N'); run(Y.x, Y.y + Y.h, Y.x + Y.w, Y.y + Y.h, 'S');
    run(Y.x, Y.y, Y.x, Y.y + Y.h, 'W'); run(Y.x + Y.w, Y.y, Y.x + Y.w, Y.y + Y.h, 'E');
  }

  // ------------------------------------------------------------------ objects
  function drawObj(g, p, rng) {
    const x = p.x, y = p.y;
    if (p.kind === 'silo') {
      disc(g, x + 2, y + 3, p.r + 1, 'rgba(0,0,0,0.35)');
      disc(g, x, y, p.r, '#6a7076'); disc(g, x, y, p.r - 2, '#8a9096'); disc(g, x, y, p.r - 5, '#a0a6ac'); disc(g, x - 2, y - 2, p.r - 9, '#bcc2c8');
      for (let a = 0; a < 6.283; a += 0.52) R(g, '#5a6066', x + Math.cos(a) * (p.r - 3), y + Math.sin(a) * (p.r - 3), 1, 1);
      R(g, '#6a7076', x - p.r + 3, y, p.r * 2 - 6, 1); R(g, '#7a4a2a', x - 5, y + 4, 3, 5); R(g, '#7a4a2a', x + 3, y - 6, 2, 4); // rust
    } else if (p.kind === 'tractor') {
      R(g, 'rgba(0,0,0,0.35)', x + 1, y + p.h, p.w, 3);
      [[2, -2], [2, p.h - 4], [p.w - 12, -3], [p.w - 12, p.h - 3]].forEach(([dx, dy]) => { R(g, '#14141a', x + dx, y + dy, 10, 5); R(g, '#2a2a32', x + dx + 1, y + dy + 1, 8, 1); });
      R(g, '#2f6a3a', x, y, p.w, p.h); R(g, '#3f8a4c', x, y, p.w, 2); R(g, '#1e4a28', x, y + p.h - 2, p.w, 2);
      R(g, '#2a5a34', x + 1, y + 3, 18, p.h - 6); R(g, '#1a2a1e', x + 20, y + 3, 11, p.h - 6); R(g, '#3a4a50', x + 22, y + 5, 7, p.h - 10);
      R(g, '#6a3a1e', x + 6, y + 5, 5, 3); R(g, '#6a3a1e', x + 12, y + 11, 4, 3); R(g, '#d8c060', x + 1, y + 2, 2, 2); R(g, '#d8c060', x + 1, y + p.h - 4, 2, 2); R(g, '#14100c', x + 15, y + 2, 6, 5);
    } else if (p.kind === 'well') {
      disc(g, x + 1, y + 2, p.r + 1, 'rgba(0,0,0,0.35)'); disc(g, x, y, p.r, '#7a7a74'); disc(g, x, y, p.r - 2, '#4a4a46'); disc(g, x, y, p.r - 3, '#0e1a22');
      R(g, '#6a4a2a', x - p.r - 1, y - 1, 2, 2); R(g, '#6a4a2a', x + p.r, y - 1, 2, 2); R(g, '#6a4a2a', x - p.r, y - 1, p.r * 2 + 1, 1);
    } else if (p.kind === 'tower') {
      R(g, 'rgba(0,0,0,0.35)', x + 3, y + p.h, p.w, 4);
      R(g, '#5a4028', x, y, p.w, p.h); R(g, '#7a5a38', x + 2, y + 2, p.w - 4, p.h - 4);
      for (let i = 3; i < p.w - 2; i += 4) R(g, '#6a4a2c', x + i, y + 2, 1, p.h - 4);
      R(g, '#3e2c1a', x, y, p.w, 2); R(g, '#3e2c1a', x, y + p.h - 2, p.w, 2); R(g, '#3e2c1a', x, y, 2, p.h); R(g, '#3e2c1a', x + p.w - 2, y, 2, p.h);
      R(g, '#9a7a50', x + 1, y + 1, 2, 2); R(g, '#9a7a50', x + p.w - 3, y + 1, 2, 2); R(g, '#9a7a50', x + 1, y + p.h - 3, 2, 2); R(g, '#9a7a50', x + p.w - 3, y + p.h - 3, 2, 2);
      R(g, '#2a2a30', x + 8, y + 8, 8, 8); R(g, '#d8c060', x + 10, y + 10, 4, 4); // a lamp left on
    } else if (p.kind === 'trough') {
      R(g, 'rgba(0,0,0,0.3)', x + 1, y + p.h, p.w, 2); R(g, '#5a4a30', x, y, p.w, p.h); R(g, '#2e4a58', x + 2, y + 2, p.w - 4, p.h - 4); R(g, '#4a6a7a', x + 3, y + 3, 6, 1);
    } else if (p.kind === 'bale') {
      R(g, 'rgba(0,0,0,0.3)', x + 1, y + p.h, p.w, 2); R(g, '#c8a848', x, y, p.w, p.h); R(g, '#e0c466', x, y, p.w, 2); R(g, '#9a7e30', x, y + p.h - 2, p.w, 2);
      for (let i = 3; i < p.w - 1; i += 4) R(g, '#8a6e28', x + i, y + 1, 1, p.h - 2); R(g, '#e8d488', x + 2, y + 4, 3, 1); R(g, '#e8d488', x + 9, y + 6, 4, 1);
    } else if (p.kind === 'barricade') {
      const horiz = p.w > p.h;
      R(g, 'rgba(0,0,0,0.35)', x + 1, y + p.h, p.w, 3);
      R(g, '#4a3a28', x, y, p.w, p.h);
      for (let i = 0; i < (horiz ? p.w : p.h); i += 7) {
        const c = ['#7a5a38', '#8a6a44', '#6a4a2c'][Math.floor(rng() * 3)];
        if (horiz) { R(g, c, x + i, y + 1, 6, p.h - 2); R(g, '#a0804e', x + i, y + 1, 6, 1); } else { R(g, c, x + 1, y + i, p.w - 2, 6); R(g, '#a0804e', x + 1, y + i, p.w - 2, 1); }
      }
      R(g, '#1a1a1e', x + (horiz ? 4 : 2), y + (horiz ? 2 : 4), 5, 5); R(g, '#3a3a40', x + (horiz ? 5 : 3), y + (horiz ? 3 : 5), 3, 3); // a tyre
      R(g, '#aaaab0', x, y + (horiz ? 0 : 3), p.w, 1); // barbed wire
      for (let i = 2; i < (horiz ? p.w : p.h); i += 5) R(g, '#8a8a90', x + (horiz ? i : 1), y + (horiz ? -1 : i), 1, 1);
    } else if (p.kind === 'scarecrow') {
      R(g, 'rgba(0,0,0,0.3)', x - 3, y + 3, 8, 2); R(g, '#6a4a2a', x - 1, y - 6, 2, 11); R(g, '#6a4a2a', x - 6, y - 3, 12, 2);
      R(g, '#8a5a3a', x - 4, y - 3, 8, 3); R(g, '#d8c070', x - 1, y - 9, 3, 3); R(g, '#5a4020', x - 3, y - 10, 7, 2); R(g, '#2a1a10', x - 1, y - 8, 1, 1); R(g, '#c0b078', x - 7, y - 2, 2, 3);
    }
  }

  Q.drawFarmstead = function (g0) {
    const g = g0, dmg = !!this.map.damaged, rng = lcg(5521); // a fixed local generator: both versions of the farm share identical fields and yard
    FIELDS.forEach((f) => drawField(g, f, rng));
    // trodden dirt in the yard: tracks from each gate and a worn circle in the middle
    for (let i = 0; i < 700; i++) R(g, rng() < 0.5 ? '#6a5236' : '#7c5f3e', YARD.x + 10 + rng() * (YARD.w - 20), YARD.y + 10 + rng() * (YARD.h - 20), 1 + (rng() < 0.2), 1);
    disc(g, 800, 600, 62, 'rgba(60,42,26,0.35)');
    for (let i = 0; i < 40; i++) R(g, 'rgba(30,22,14,0.5)', 720 + rng() * 160, 590 + rng() * 36, 3 + rng() * 6, 1);
    drawFence(g, lcg(dmg ? 77 : 78), dmg);
    // the graves Jake dug, with a few dry flowers
    (this.farmGraves || []).forEach(([x, y]) => {
      R(g, 'rgba(0,0,0,0.3)', x - 1, y + 5, 6, 2); R(g, '#5a4a34', x - 1, y + 2, 5, 3);
      R(g, '#a08a5c', x + 1, y - 5, 1, 8); R(g, '#a08a5c', x - 1, y - 3, 5, 1);
      R(g, '#c8a8d0', x - 2, y + 4, 1, 1); R(g, '#d0b040', x + 4, y + 4, 1, 1);
    });
    if (dmg) { // burnt ground and trampled field after the horde
      const dr = lcg(404); FIELDS.forEach((f) => { for (let i = 0; i < 6; i++) disc(g, f.x + dr() * f.w, f.y + dr() * f.h, 7 + Math.floor(dr() * 10), 'rgba(12,8,6,0.5)'); });
      for (let i = 0; i < 70; i++) R(g, 'rgba(14,10,8,0.5)', 330 + dr() * 280, 560 + dr() * 110, 3 + dr() * 10, 1 + dr() * 2);
    }
    this.props.filter((p) => p.type === 'farmobj').forEach((p) => drawObj(g, p, rng));
  };
})();
