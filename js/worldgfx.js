/* World rendering: pre-baked ground layer, props, roofs, fires, minimap and previews. */
(function () {
  const ZS = window.ZS, Q = ZS.World.Q, U = ZS.U;

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  const fillR = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      const half = Math.round(Math.sqrt(r * r - y * y));
      g.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2 + 1, 1);
    }
  }

  // Pixel-perfect line of thickness w.
  function pxLine(g, x0, y0, x1, y1, w, col) {
    g.fillStyle = col;
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n : 0;
      g.fillRect(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), w, w);
    }
  }

  const BLOOD = ['#8a1212', '#a01818', '#6e0e0e', '#b82020'];
  const CAR_COLS = ['#8a2a2a', '#2a4a8a', '#c0c0b8', '#2e2e32', '#a88a2a', '#3a6a3a'];

  function carSprite(col, burnt) {
    const [c, g] = canvas(24, 12);
    const bodyCol = burnt ? '#2a2523' : col, cab = burnt ? '#1a1614' : 'rgba(0,0,0,0.28)';
    fillR(g, bodyCol, 1, 1, 22, 10);
    fillR(g, 'rgba(255,255,255,0.12)', 15, 2, 8, 8);
    fillR(g, cab, 6, 2, 10, 8);
    fillR(g, burnt ? '#0a0a0a' : '#6a8aa0', 16, 2, 3, 8);
    fillR(g, burnt ? '#0a0a0a' : '#5a7a90', 4, 2, 2, 8);
    fillR(g, '#111', 3, 0, 5, 2); fillR(g, '#111', 3, 10, 5, 2); fillR(g, '#111', 16, 0, 5, 2); fillR(g, '#111', 16, 10, 5, 2);
    if (!burnt) { fillR(g, '#e8e0a0', 22, 2, 1, 2); fillR(g, '#e8e0a0', 22, 8, 1, 2); }
    fillR(g, 'rgba(0,0,0,0.35)', 9, 4, 3, 1); fillR(g, 'rgba(0,0,0,0.35)', 18, 6, 4, 1); // dents
    if (burnt) { fillR(g, '#6a3a1a', 2, 2, 3, 2); fillR(g, '#6a3a1a', 12, 8, 4, 2); }
    return c;
  }

  // ------------------------------------------------------------------ ground polish (texture layers)
  function ellipse(g, cx, cy, rx, ry, col) {
    g.fillStyle = col;
    for (let y = -ry; y <= ry; y++) { const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.001))); g.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2 + 1, 1); }
  }
  // Large soft colour variation, grass tufts / dead twigs and pebbles over the base terrain.
  Q.polishTerrain = function (g, pr) {
    const G = this.map.ground, w = this.w, h = this.h, burnt = !!G.soot, id = this.map.id;
    const dark = burnt ? 'rgba(18,6,0,0.07)' : id === 'frost' ? 'rgba(30,55,95,0.07)' : 'rgba(0,10,0,0.05)', light = burnt ? 'rgba(200,90,30,0.03)' : id === 'frost' ? 'rgba(255,255,255,0.12)' : (id === 'town' ? 'rgba(210,210,170,0.035)' : 'rgba(255,255,190,0.04)');
    for (let i = 0; i < w * h / 2200; i++) {
      const x = pr() * w, y = pr() * h, r = 12 + Math.floor(pr() * 22);
      if (this.inRoad(x, y, r * 0.5)) continue;
      const col = pr() < 0.55 ? dark : light, ry = 0.55 + pr() * 0.4;
      for (const k of [1, 0.72, 0.45]) ellipse(g, x, y, Math.round(r * k), Math.max(2, Math.round(r * k * ry)), col);
    }
    for (let i = 0; i < w * h / 420; i++) { // tufts / twigs
      const x = Math.floor(pr() * w), y = Math.floor(pr() * h);
      if (this.inRoad(x, y, 4) || this.inHouse(x, y, 4)) continue;
      if (burnt) { g.fillStyle = pr() < 0.5 ? '#2a2018' : '#3a2e22'; g.fillRect(x, y, 3, 1); g.fillRect(x + 2, y - 1, 1, 1); if (pr() < 0.3) g.fillRect(x + 1, y + 1, 2, 1); }
      else {
        const a = id === 'town' ? '#4a6a32' : G.blades[0], b = id === 'town' ? '#7f9a50' : G.blades[1];
        g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(x - 1, y + 1, 3, 1);
        g.fillStyle = a; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 2);
        g.fillStyle = b; g.fillRect(x, y - 2, 1, 1); if (pr() < 0.4) g.fillRect(x + 1, y - 1, 1, 1);
      }
    }
    for (let i = 0; i < w * h / 1500; i++) { // pebbles
      const x = Math.floor(pr() * w), y = Math.floor(pr() * h);
      if (this.inRoad(x, y, 3)) continue;
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x, y + 1, 3, 1);
      g.fillStyle = burnt ? '#4a423c' : '#7c7a70'; g.fillRect(x, y, 2, 1); g.fillStyle = burnt ? '#6a625a' : '#a09e92'; g.fillRect(x, y, 1, 1);
    }
  };
  // Grime, tyre tracks, oil, weeds and drifted dirt on the roads.
  Q.polishRoads = function (g, pr) {
    const G = this.map.ground, burnt = !!G.soot, id = this.map.id;
    const crossing = (r, x, y) => this.roads.some((o) => o !== r && o.dir !== r.dir && x > o.x - 2 && x < o.x + o.w + 2 && y > o.y - 2 && y < o.y + o.h + 2);
    this.roads.forEach((r) => {
      const horiz = r.dir === 'h', len = horiz ? r.w : r.h, wid = horiz ? r.h : r.w;
      const at = (a, b, ww, hh, col) => { if (horiz ? crossing(r, r.x + a + ww / 2, r.y + b) : crossing(r, r.x + b, r.y + a + ww / 2)) return; g.fillStyle = col; if (horiz) g.fillRect(r.x + a, r.y + b, ww, hh); else g.fillRect(r.x + b, r.y + a, hh, ww); };
      at(0, 2, len, 2, 'rgba(0,0,0,0.16)'); at(0, wid - 4, len, 2, 'rgba(0,0,0,0.16)'); // edge grime
      for (const lane of [wid * 0.28, wid * 0.72]) // tyre tracks
        for (let a = 0; a < len; a += 6 + Math.floor(pr() * 14)) { const l = 8 + Math.floor(pr() * 30); at(a, Math.floor(lane), l, 2, 'rgba(0,0,0,0.10)'); a += l; }
      for (let i = 0; i < len / 90; i++) { // oil stains
        const a = pr() * len, b = 4 + pr() * Math.max(1, wid - 8);
        ellipse(g, horiz ? r.x + a : r.x + b, horiz ? r.y + b : r.y + a, 3 + Math.floor(pr() * 4), 2 + Math.floor(pr() * 2), burnt ? 'rgba(0,0,0,0.3)' : 'rgba(10,12,25,0.28)');
      }
      for (let i = 0; i < len / 28; i++) { // dirt / leaves / ash drifted in from the verge
        const a = pr() * len, side = pr() < 0.5 ? 2 : wid - 5, b = side + (pr() - 0.2) * 3;
        const col = burnt ? 'rgba(150,150,145,0.16)' : (id === 'town' ? 'rgba(120,100,60,0.28)' : 'rgba(110,84,50,0.32)');
        ellipse(g, horiz ? r.x + a : r.x + b, horiz ? r.y + b : r.y + a, 3 + Math.floor(pr() * 5), 1 + Math.floor(pr() * 2), col);
      }
      if (!burnt && id !== 'frost') for (let i = 0; i < len / 20; i++) { // weeds pushing through the kerb
        const a = Math.floor(pr() * len), b = pr() < 0.5 ? 2 : wid - 3, x = horiz ? r.x + a : r.x + b, y = horiz ? r.y + b : r.y + a;
        if (crossing(r, x, y)) continue;
        g.fillStyle = '#3e6a2c'; g.fillRect(x, y - 1, 1, 2); g.fillStyle = '#6a9a46'; g.fillRect(x + 1, y - 2, 1, 1); g.fillStyle = '#3e6a2c'; g.fillRect(x - 1, y, 1, 1);
      }
    });
  };
  // Ground around a building: contact shadow and (on living maps) weeds creeping up the walls.
  Q.polishHouse = function (g, hs, pr) {
    const burnt = !!this.map.ground.soot;
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(hs.x - 3, hs.y - 2, hs.w + 8, hs.h + 8);
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(hs.x - 1, hs.y - 1, hs.w + 5, hs.h + 5);
    if (this.map.id === 'frost') { for (let i = 0; i < 8; i++) ellipse(g, hs.x - 3 + pr() * (hs.w + 6), hs.y + hs.h + pr() * 4, 3 + Math.floor(pr() * 5), 1 + Math.floor(pr() * 2), 'rgba(255,255,255,0.55)'); return; }
    if (burnt) { for (let i = 0; i < 10; i++) ellipse(g, hs.x - 4 + pr() * (hs.w + 8), hs.y - 4 + pr() * (hs.h + 8), 3 + Math.floor(pr() * 4), 2 + Math.floor(pr() * 2), 'rgba(10,6,4,0.3)'); return; }
    for (let i = 0; i < hs.w / 5 + hs.h / 5; i++) {
      const edge = Math.floor(pr() * 4), t = pr();
      const x = edge < 2 ? hs.x + t * hs.w : (edge === 2 ? hs.x - 2 : hs.x + hs.w + 2), y = edge >= 2 ? hs.y + t * hs.h : (edge === 0 ? hs.y - 2 : hs.y + hs.h + 3);
      if (this.inRoad(x, y, 3)) continue;
      const bx = Math.round(x), by = Math.round(y);
      g.fillStyle = '#3a6a30'; g.fillRect(bx - 1, by, 1, 1); g.fillRect(bx + 1, by, 1, 1); g.fillRect(bx, by - 1, 1, 2); g.fillStyle = '#6a9a4a'; g.fillRect(bx, by - 2, 1, 1);
    }
  };

  // ------------------------------------------------------------------ ground
  Q.renderGround = function (rng) {
    const G = this.map.ground, w = this.w, h = this.h;
    const [c, g] = canvas(w, h);
    const fill = (col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };

    // Base terrain
    const NS = 40, gw = Math.ceil(w / NS) + 2, gh = Math.ceil(h / NS) + 2, nz = [];
    for (let i = 0; i < gw * gh; i++) nz.push(rng());
    const noise = (x, y) => { const fx = x / NS, fy = y / NS, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), a = nz[iy * gw + ix], b = nz[iy * gw + ix + 1], c2 = nz[(iy + 1) * gw + ix], d = nz[(iy + 1) * gw + ix + 1]; return (a + (b - a) * sx) * (1 - sy) + (c2 + (d - c2) * sx) * sy; };
    const nt = G.tiles.length;
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) fill(G.tiles[Math.max(0, Math.min(nt - 1, Math.floor(noise(x, y) * nt * 0.999 + (rng() - 0.5) * 1.1)))], x, y, 4, 4);
    }
    for (let i = 0; i < w * h / G.bladeDensity; i++) {
      fill(rng() < 0.5 ? G.blades[0] : G.blades[1], Math.floor(rng() * w), Math.floor(rng() * h), 1, rng() < 0.3 ? 2 : 1);
    }
    const pr = U.mulberry32((this.map.seed | 0) + 4242); // own random stream: texture only, never changes the layout
    this.polishTerrain(g, pr);
    // Dirt / ash patches
    if (G.patches) {
      for (let i = 0; i < G.patches.count; i++) {
        const cx = rng() * w, cy = rng() * h;
        if (this.inRoad(cx, cy, 10)) continue;
        const col = rng() < 0.6 ? G.patches.col : G.patches.alt, n = 3 + Math.floor(rng() * 4);
        for (let k = 0; k < n; k++) disc(g, cx + (rng() - 0.5) * G.patches.size, cy + (rng() - 0.5) * G.patches.size, 3 + Math.floor(rng() * G.patches.size / 3), col);
      }
    }
    // Glowing cracks in scorched earth
    if (G.lava) {
      for (let i = 0; i < G.lava.count; i++) {
        let x = rng() * w, y = rng() * h, a = rng() * 6.283;
        if (this.inRoad(x, y, 6) || this.inHouse(x, y, 10)) continue;
        const pts = [[x, y]], n = 5 + Math.floor(rng() * 10);
        for (let k = 0; k < n; k++) { a += (rng() - 0.5) * 1.2; x += Math.cos(a) * (5 + rng() * 7); y += Math.sin(a) * (5 + rng() * 7); pts.push([x, y]); }
        for (let k = 1; k < pts.length; k++) pxLine(g, pts[k - 1][0] - 1, pts[k - 1][1] - 1, pts[k][0] - 1, pts[k][1] - 1, 3, G.lava.rim);
        for (let k = 1; k < pts.length; k++) pxLine(g, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1, rng() < 0.2 ? G.lava.glow : G.lava.core);
      }
    }
    // Flowers, rocks, bushes
    if (G.flowers) {
      const cols = ['#f4e04d', '#e8e8f0', '#d95a9a', '#e0763a'];
      for (let i = 0; i < 700; i++) {
        const x = Math.floor(rng() * w), y = Math.floor(rng() * h);
        if (this.inRoad(x, y, 4)) continue;
        fill(cols[Math.floor(rng() * 4)], x, y, 1, 1);
      }
    }
    for (let i = 0; i < 160; i++) {
      const x = Math.floor(rng() * w), y = Math.floor(rng() * h);
      if (this.inRoad(x, y, 6) || this.inHouse(x, y, 8)) continue;
      if (!G.flowers || rng() < 0.5) { if (G.rocks) { fill('#6b6b70', x, y, 5, 3); fill('#8d8d92', x, y, 3, 1); fill('#4d4d52', x + 1, y + 3, 4, 1); } }
      else { fill('#2a6a2a', x, y, 7, 4); fill('#358035', x + 1, y, 4, 2); fill('#4a9a3f', x + 2, y, 1, 1); }
    }
    // Tree shadows
    this.trees.forEach((t) => { ellipse(g, t.x + 2, t.y + 2, 11, 5, 'rgba(0,0,0,' + (G.shadow * 0.55).toFixed(3) + ')'); ellipse(g, t.x + 1, t.y + 1, 8, 4, 'rgba(0,0,0,' + (G.shadow * 0.65).toFixed(3) + ')'); });

    // Dirt paths from doors
    this.houses.forEach((hs) => {
      const d = hs.doorPos, L = 14, W = 14;
      const r = { N: [d.x - W / 2, d.y - L, W, L], S: [d.x - W / 2, d.y, W, L], W: [d.x - L, d.y - W / 2, L, W], E: [d.x, d.y - W / 2, L, W] }[hs.door];
      fill(G.soot ? '#5a4a34' : '#8a6b45', r[0], r[1], r[2], r[3]);
      for (let i = 0; i < 18; i++) fill('#6f5436', r[0] + rng() * r[2], r[1] + rng() * r[3], 1, 1);
    });

    // Roads
    this.roads.forEach((r) => {
      fill(G.road, r.x, r.y, r.w, r.h);
      for (let i = 0; i < r.w * r.h / 14; i++) fill(rng() < 0.5 ? G.roadDark : G.roadLight, r.x + Math.floor(rng() * r.w), r.y + Math.floor(rng() * r.h), 1, 1);
      if (r.dir === 'h') { fill(G.curb, r.x, r.y, r.w, 2); fill(G.curb, r.x, r.y + r.h - 2, r.w, 2); }
      else { fill(G.curb, r.x, r.y, 2, r.h); fill(G.curb, r.x + r.w - 2, r.y, 2, r.h); }
    });
    this.roads.forEach((r) => {
      if (r.dir === 'h') {
        for (let x = r.x + 6; x < r.x + r.w; x += 22) {
          if (this.roads.some((o) => o.dir === 'v' && x + 10 > o.x - 2 && x < o.x + o.w + 2 && r.y + 2 > o.y && r.y < o.y + o.h)) continue;
          if (rng() < (G.potholes ? 0.18 : 0)) continue; // faded paint
          fill(G.dash, x, r.y + r.h / 2 - 1, 11, 2);
        }
      } else {
        for (let y = r.y + 6; y < r.y + r.h; y += 22) {
          if (this.roads.some((o) => o.dir === 'h' && y + 10 > o.y - 2 && y < o.y + o.h + 2 && r.x + 2 > o.x && r.x < o.x + o.w)) continue;
          if (rng() < (G.potholes ? 0.18 : 0)) continue;
          fill(G.dash, r.x + r.w / 2 - 1, y, 2, 11);
        }
      }
    });
    for (let i = 0; i < G.cracks; i++) {
      const r = this.roads[Math.floor(rng() * this.roads.length)];
      const x = r.x + rng() * r.w, y = r.y + rng() * r.h;
      fill(G.roadDark, x, y, 2 + rng() * 6, 1);
      if (rng() < 0.4) fill(G.roadDark, x + 2, y + 1, 1, 2 + rng() * 4);
    }
    for (let i = 0; i < G.potholes; i++) {
      const r = this.roads[Math.floor(rng() * this.roads.length)];
      const x = r.x + 4 + rng() * (r.w - 8), y = r.y + 4 + rng() * (r.h - 8), rad = 2 + Math.floor(rng() * 3);
      disc(g, x, y, rad + 1, G.roadLight); disc(g, x, y, rad, G.roadDark);
    }

    this.polishRoads(g, pr);
    this.houses.forEach((hs) => this.polishHouse(g, hs, pr));
    this.drawProps(g, rng);
    if (this.map.base && this.drawCamp) this.drawCamp(g, rng);
    if (this.map.farmstead && this.drawFarmstead) this.drawFarmstead(g, rng);
    if (this.map.facility && this.drawRidge) this.drawRidge(g, rng);
    if (this.map.zero && this.drawZero) this.drawZero(g, rng);
    if (this.map.overgrown && this.drawOvergrowth) this.drawOvergrowth(g, rng);

    // House floors, furniture, walls
    this.houses.forEach((hs) => {
      fill(G.floor, hs.x, hs.y, hs.w, hs.h);
      for (let yy = hs.y; yy < hs.y + hs.h; yy += 4) fill(G.plank, hs.x, yy, hs.w, 1);
      const hr = U.mulberry32(hs.seed);
      const cx = hs.x + hs.w / 2, cy = hs.y + hs.h / 2;
      const rug = G.soot ? ['#4a2a2a', '#5a3434'] : ['#7a3b3b', '#a05050'];
      fill(rug[0], cx - 12, cy - 8, 24, 16); fill(rug[1], cx - 10, cy - 6, 20, 12);
      const far = { N: [hs.x + 8, hs.y + hs.h - 20], S: [hs.x + 8, hs.y + 8], E: [hs.x + 8, hs.y + 8], W: [hs.x + hs.w - 24, hs.y + 8] }[hs.door];
      fill(G.soot ? '#2a3a52' : '#3b5a8a', far[0], far[1], 14, 10); fill(G.soot ? '#a8a8a0' : '#e8e8e8', far[0], far[1], 4, 10);
      if (hr() < 0.7) { fill('#6a4a2a', hs.x + hs.w - 20, hs.y + hs.h - 18, 10, 7); fill('#8a6a3a', hs.x + hs.w - 19, hs.y + hs.h - 17, 8, 2); }
      // soot and debris for ruined maps
      for (let i = 0; i < G.soot; i++) fill('rgba(10,8,6,0.45)', hs.x + hr() * hs.w, hs.y + hr() * hs.h, 2 + hr() * 6, 2 + hr() * 4);
      if (hs.ruined) for (let i = 0; i < 6; i++) fill(hr() < 0.5 ? '#6a6258' : '#8a8278', hs.x + 6 + hr() * (hs.w - 12), hs.y + 6 + hr() * (hs.h - 12), 2 + hr() * 3, 2 + hr() * 3);
      hs.walls.forEach((wl) => {
        fill('rgba(0,0,0,0.3)', wl.x, wl.y + wl.h, wl.w, 3);
        fill(G.wall, wl.x, wl.y, wl.w, wl.h);
        fill(G.wallHi, wl.x, wl.y, wl.w, 1);
        fill(G.wallLo, wl.x, wl.y + wl.h - 1, wl.w, 1);
        if (G.soot) for (let i = 0; i < 3; i++) fill('rgba(0,0,0,0.35)', wl.x + hr() * wl.w, wl.y, 2 + hr() * 4, wl.h);
      });
    });

    this.ground = c;

    // Roofs (ruined houses have collapsed sections)
    this.houses.forEach((hs) => {
      const [rc, rg] = canvas(hs.w + 4, hs.h + 6);
      rg.fillStyle = hs.roofCol; rg.fillRect(0, 0, rc.width, rc.height);
      for (let yy = 0; yy < rc.height; yy += 4) {
        rg.fillStyle = 'rgba(0,0,0,0.22)'; rg.fillRect(0, yy, rc.width, 1);
        for (let xx = (yy / 4) % 2 ? 3 : 0; xx < rc.width; xx += 6) { rg.fillStyle = 'rgba(0,0,0,0.12)'; rg.fillRect(xx, yy, 1, 4); }
      }
      rg.fillStyle = 'rgba(255,255,255,0.14)'; rg.fillRect(0, rc.height / 2 - 1, rc.width, 2);
      rg.fillStyle = '#6a6a6e'; rg.fillRect(rc.width - 14, 6, 6, 6); rg.fillStyle = '#3a3a3e'; rg.fillRect(rc.width - 13, 7, 4, 4);
      rg.fillStyle = 'rgba(0,0,0,0.35)'; rg.fillRect(0, rc.height - 2, rc.width, 2);
      if (hs.ruined) {
        const hr = U.mulberry32(hs.seed + 7), holes = 2 + Math.floor(hr() * 3);
        for (let i = 0; i < holes; i++) {
          const hw = 8 + Math.floor(hr() * 12), hh = 6 + Math.floor(hr() * 8);
          const hx = Math.floor(hr() * (rc.width - hw)), hy = Math.floor(hr() * (rc.height - hh));
          rg.clearRect(hx, hy, hw, hh);
          rg.fillStyle = 'rgba(0,0,0,0.5)'; rg.fillRect(hx - 1, hy + hh, hw + 2, 1); // jagged edge shadow
        }
        if (G.soot) { rg.fillStyle = 'rgba(0,0,0,0.4)'; for (let i = 0; i < 8; i++) rg.fillRect(hr() * rc.width, hr() * rc.height, 4 + hr() * 8, 3 + hr() * 5); }
      }
      if (this.map.overgrown && this.overgrowRoof) this.overgrowRoof(rg, rc, hs);
      hs.roof = rc;
    });
  };

  // Static props drawn into the ground layer.
  Q.drawProps = function (g, rng) {
    const cars = {};
    this.props.forEach((p) => {
      if (p.type === 'car') {
        const key = p.burnt ? 'b' : p.variant;
        const spr = cars[key] || (cars[key] = carSprite(CAR_COLS[p.variant % CAR_COLS.length], p.burnt));
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(p.x + 1, p.y + p.h, p.w, 2);
        g.save();
        g.translate(Math.round(p.x + p.w / 2), Math.round(p.y + p.h / 2));
        if (!p.horiz) g.rotate(Math.PI / 2);
        g.drawImage(spr, -12, -6);
        g.restore();
        if (p.burnt) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(p.x - 3, p.y - 2, p.w + 6, 3); }
      } else if (p.type === 'barrier') {
        fillR(g, 'rgba(0,0,0,0.3)', p.x + 1, p.y + p.h, p.w, 2);
        fillR(g, '#8a8a86', p.x, p.y, p.w, p.h);
        for (let i = 0; i < (p.horiz ? p.w : p.h); i += 8) {
          if (p.horiz) fillR(g, '#c8a02a', p.x + i, p.y + 2, 4, p.h - 4); else fillR(g, '#c8a02a', p.x + 2, p.y + i, p.w - 4, 4);
        }
        fillR(g, 'rgba(255,255,255,0.2)', p.x, p.y, p.w, 1);
      } else if (p.type === 'barrel') {
        const cols = ['#7a2a1a', '#2a5a7a', '#6a6a30'];
        const col = p.burnt ? '#2a2a2a' : cols[p.variant % 3];
        fillR(g, 'rgba(0,0,0,0.3)', p.x - 3, p.y + 3, 7, 2);
        disc(g, p.x, p.y, 3, col); fillR(g, 'rgba(255,255,255,0.25)', p.x - 2, p.y - 2, 2, 1);
        fillR(g, 'rgba(0,0,0,0.35)', p.x - 3, p.y, 7, 1);
      } else if (p.type === 'rubble') {
        const n = 5 + Math.floor(p.s * 3);
        for (let i = 0; i < n; i++) fillR(g, ['#6a6258', '#8a8278', '#4a443e', '#5a5048'][i % 4], p.x + (rng() - 0.5) * 7 * p.s, p.y + (rng() - 0.5) * 5 * p.s, 1 + Math.floor(rng() * 3), 1 + Math.floor(rng() * 2));
      } else if (p.type === 'bones') {
        const bone = '#d8d0b8';
        fillR(g, bone, p.x, p.y, 3, 3); fillR(g, '#2a2420', p.x, p.y + 1, 1, 1); fillR(g, '#2a2420', p.x + 2, p.y + 1, 1, 1);
        fillR(g, bone, p.x + 4, p.y + 1, 5, 1); fillR(g, bone, p.x + 5, p.y - 1, 1, 5); fillR(g, bone, p.x + 7, p.y - 1, 1, 5);
      } else if (p.type === 'crater') {
        disc(g, p.x, p.y, Math.round(p.r + 3), 'rgba(20,14,12,0.5)');
        disc(g, p.x, p.y, Math.round(p.r + 1), '#4a3f38');
        disc(g, p.x, p.y, Math.round(p.r), '#241c18');
        disc(g, p.x + 1, p.y + 1, Math.round(p.r * 0.6), '#120d0b');
        for (let i = 0; i < 14; i++) { const a = rng() * 6.283, d = p.r + 2 + rng() * 6; fillR(g, '#1a1412', p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 1 + Math.floor(rng() * 2), 1); }
      } else if (p.type === 'scorch') {
        disc(g, p.x, p.y, p.r, 'rgba(10,8,8,0.6)');
      } else if (p.type === 'blood') {
        for (let i = 0; i < p.s * 6; i++) {
          const a = rng() * 6.283, d = rng() * p.s * 2;
          fillR(g, BLOOD[Math.floor(rng() * 4)], p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, rng() < 0.25 ? 2 : 1, 1);
        }
      }
    });
  };

  // ------------------------------------------------------------------ minimap & preview
  Q.renderMini = function () {
    const s = 0.125, M = this.map.mini;
    const [c, g] = canvas(Math.ceil(this.w * s), Math.ceil(this.h * s));
    g.fillStyle = M.grass; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = M.tree; this.trees.forEach((t) => g.fillRect(t.x * s, t.y * s, 1, 1));
    g.fillStyle = M.road; this.roads.forEach((r) => g.fillRect(r.x * s, r.y * s, Math.max(1, r.w * s), Math.max(1, r.h * s)));
    g.fillStyle = M.house; this.houses.forEach((h) => g.fillRect(h.x * s, h.y * s, h.w * s, h.h * s));
    this.mini = c;
  };

  Q.renderPreview = function () {
    const W = 320, H = 240, s = W / this.w;
    const [c, g] = canvas(W, H);
    g.imageSmoothingEnabled = true;
    g.drawImage(this.ground, 0, 0, W, H);
    this.houses.forEach((h) => g.drawImage(h.roof, h.x * s, h.y * s, h.roof.width * s, h.roof.height * s));
    this.trees.forEach((t) => { g.fillStyle = t.v === 5 ? '#14100e' : t.v === 4 ? '#6a5a48' : t.v % 2 ? '#2f7a3a' : '#2a6a35'; g.fillRect(t.x * s - 1, t.y * s - 2, 3, 3); });
    this.fires.forEach((f) => { g.fillStyle = 'rgba(255,120,30,0.35)'; g.fillRect(f.x * s - 3, f.y * s - 3, 7, 7); g.fillStyle = '#ffb040'; g.fillRect(f.x * s - 1, f.y * s - 1, 3, 3); });
    const A = this.map.ambient;
    if (A.tint) { g.fillStyle = A.tint; g.fillRect(0, 0, W, H); }
    this.preview = c;
  };

  // ------------------------------------------------------------------ per-frame drawing
  Q.drawGround = function (ctx, camX, camY, vw, vh) {
    ctx.drawImage(this.ground, camX, camY, vw, vh, 0, 0, vw, vh);
  };

  Q.updateRoofs = function (px, py, dt) {
    this.houses.forEach((h) => {
      const inside = px > h.x - 1 && px < h.x + h.w + 1 && py > h.y - 1 && py < h.y + h.h + 1;
      const target = inside ? 0.18 : 1;
      h.roofAlpha += (target - h.roofAlpha) * Math.min(1, dt * 10);
    });
  };

  Q.drawRoofs = function (ctx, camX, camY, vw, vh) {
    this.houses.forEach((h) => {
      if (h.x + h.w + 4 < camX || h.x - 4 > camX + vw || h.y + h.h + 6 < camY || h.y - 6 > camY + vh) return;
      ctx.globalAlpha = h.roofAlpha;
      ctx.drawImage(h.roof, Math.round(h.x - 2 - camX), Math.round(h.y - 4 - camY));
    });
    ctx.globalAlpha = 1;
  };

  // Animated flames with an additive glow.
  Q.drawFires = function (ctx, camX, camY, vw, vh, t) {
    for (let i = 0; i < this.fires.length; i++) {
      const f = this.fires[i];
      if (f.x < camX - 30 || f.x > camX + vw + 30 || f.y < camY - 30 || f.y > camY + vh + 40) continue;
      const sx = Math.round(f.x - camX), sy = Math.round(f.y - camY), k = t * 9 + f.seed, z = f.size;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,110,30,' + (0.1 + 0.03 * Math.sin(k)) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, (f.big ? 26 : 17) * z, 0, 6.283); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      const cols = f.big ? 5 : 3;
      for (let c = 0; c < cols; c++) {
        const off = (c - (cols - 1) / 2) * 2.6 * z;
        const hh = (5 + 3.5 * Math.sin(k + c * 2.1) + (f.big ? 3 : 0)) * z;
        ctx.fillStyle = '#d8300c'; ctx.fillRect(Math.round(sx + off - 1.5 * z), Math.round(sy - hh), Math.max(2, Math.round(3 * z)), Math.round(hh));
        ctx.fillStyle = '#ff8a1a'; ctx.fillRect(Math.round(sx + off - z), Math.round(sy - hh * 0.7), Math.max(1, Math.round(2 * z)), Math.round(hh * 0.7));
        ctx.fillStyle = '#ffd84a'; ctx.fillRect(Math.round(sx + off - 0.5 * z), Math.round(sy - hh * 0.4), Math.max(1, Math.round(z)), Math.round(hh * 0.4));
      }
    }
  };
})();
