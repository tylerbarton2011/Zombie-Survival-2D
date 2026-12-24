/* Level generation and queries. Each map is generated once and cached; World.use() switches. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const WALL = 5, CELL = 64, DOOR = 24;
  const SPAWN = { x: 800, y: 600 };

  const rectDist = (px, py, r) => Math.hypot(Math.max(r.x - px, 0, px - r.x - r.w), Math.max(r.y - py, 0, py - r.y - r.h));
  const overlap = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;

  // Query + collision methods shared by every level and by the World singleton.
  const Q = {
    inRoad(x, y, m) {
      m = m || 0;
      return this.roads.some((r) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m);
    },
    inHouse(x, y, m) {
      m = m || 0;
      return this.houses.some((h) => x > h.x - m && x < h.x + h.w + m && y > h.y - m && y < h.y + h.h + m);
    },
    houseAt(x, y) {
      return this.houses.find((h) => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) || null;
    },

    // Resolve circle entity (x,y,radius) against all static obstacles.
    collide(e) {
      const r = e.radius;
      // Several relaxation passes: pushing out of one obstacle can push into the next (tree beside a wall),
      // which used to leave entities wedged.
      for (let pass = 0; pass < 4; pass++) {
        let hit = false;
        const x0 = Math.floor((e.x - r) / CELL), x1 = Math.floor((e.x + r) / CELL);
        const y0 = Math.floor((e.y - r) / CELL), y1 = Math.floor((e.y + r) / CELL);
        for (let cy = Math.max(0, y0); cy <= Math.min(this.rows - 1, y1); cy++) {
          for (let cx = Math.max(0, x0); cx <= Math.min(this.cols - 1, x1); cx++) {
            const list = this.grid[cx + cy * this.cols];
            for (let i = 0; i < list.length; i++) {
              const ob = list[i];
              if (ob.r !== undefined ? U.resolveCircleCircle(e, ob) : U.resolveCircleRect(e, ob)) hit = true;
            }
          }
        }
        e.x = U.clamp(e.x, r + 2, this.w - r - 2);
        e.y = U.clamp(e.y, r + 2, this.h - r - 2);
        if (!hit) break;
      }
      if (this.map && this.map.base && ZS.Base.active) ZS.Base.collideEntity(e);
      e.x = U.clamp(e.x, r + 2, this.w - r - 2);
      e.y = U.clamp(e.y, r + 2, this.h - r - 2);
    },

    // Is the point blocked by a wall, prop or trunk? (used by bullets)
    blocked(x, y) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return true;
      const list = this.grid[Math.floor(x / CELL) + Math.floor(y / CELL) * this.cols];
      for (let i = 0; i < list.length; i++) {
        const ob = list[i];
        if (ob.r !== undefined) {
          if (Math.hypot(x - ob.x, y - ob.y) < ob.r) return true;
        } else if (x >= ob.x && x <= ob.x + ob.w && y >= ob.y && y <= ob.y + ob.h) return true;
      }
      return false;
    },

    // Is there a clear line between two points?
    lineClear(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.ceil(d / 5);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (this.blocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
      }
      return true;
    },

    // Is there solid cover (a building wall, vehicle or other large block, not a tree) between two points? Used by boss shockwaves.
    coverBlocked(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(d / 4));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
        const list = this.grid[Math.floor(x / CELL) + Math.floor(y / CELL) * this.cols];
        for (let k = 0; k < list.length; k++) {
          const ob = list[k];
          if (ob.r === undefined && Math.max(ob.w, ob.h) >= 20 && x >= ob.x && x <= ob.x + ob.w && y >= ob.y && y <= ob.y + ob.h) return true;
        }
      }
      return false;
    },

    // Free point for spawning things (not inside obstacles).
    isFree(x, y, radius) {
      const probe = { x, y, radius };
      this.collide(probe);
      return Math.hypot(probe.x - x, probe.y - y) < 0.5;
    },
  };

  // ---------------------------------------------------------------- generation
  function makeHouse(def, rng, ruin, roofCols) {
    const [x, y, w, h, door] = def;
    const t = WALL;
    const split = (r, horiz) => {
      const [rx, ry, rw, rh] = r;
      if (horiz) { const a = rx + (rw - DOOR) / 2; return [[rx, ry, a - rx, rh], [a + DOOR, ry, rx + rw - a - DOOR, rh]]; }
      const a = ry + (rh - DOOR) / 2;
      return [[rx, ry, rw, a - ry], [rx, a + DOOR, rw, ry + rh - a - DOOR]];
    };
    const sides = { N: [x, y, w, t], S: [x, y + h - t, w, t], W: [x, y, t, h], E: [x + w - t, y, t, h] };
    let rects = [];
    Object.keys(sides).forEach((k) => {
      if (k === door) rects = rects.concat(split(sides[k], k === 'N' || k === 'S'));
      else rects.push(sides[k]);
    });
    // Ruined walls: knock gaps in the walls.
    if (ruin > 0) {
      const out = [];
      rects.forEach(([rx, ry, rw, rh]) => {
        const horiz = rw >= rh, len = horiz ? rw : rh;
        if (len >= 30 && rng() < ruin) {
          const gap = 10 + Math.floor(rng() * 7), off = 6 + Math.floor(rng() * Math.max(1, len - gap - 12));
          if (horiz) { out.push([rx, ry, off, rh], [rx + off + gap, ry, len - off - gap, rh]); }
          else { out.push([rx, ry, rw, off], [rx, ry + off + gap, rw, len - off - gap]); }
        } else out.push([rx, ry, rw, rh]);
      });
      rects = out;
    }
    const doorPos = {
      N: { x: x + w / 2, y: y }, S: { x: x + w / 2, y: y + h },
      W: { x: x, y: y + h / 2 }, E: { x: x + w, y: y + h / 2 },
    }[door];
    return {
      x, y, w, h, door, doorPos, ruined: ruin > 0,
      walls: rects.filter((r) => r[2] > 0.5 && r[3] > 0.5).map(([rx, ry, rw, rh]) => ({ x: rx, y: ry, w: rw, h: rh })),
      roofCol: roofCols[Math.floor(rng() * roofCols.length)],
      roof: null, roofAlpha: 1, seed: Math.floor(rng() * 1e6),
    };
  }

  function scatterHouses(L, count, rng) {
    const sizes = [[72, 56], [64, 48], [88, 64], [56, 48], [80, 56]];
    const defs = [], boxes = [];
    let tries = 0;
    while (defs.length < count && tries++ < 8000) {
      const [w, h] = sizes[Math.floor(rng() * sizes.length)];
      const x = Math.floor(30 + rng() * (L.w - 60 - w)), y = Math.floor(30 + rng() * (L.h - 60 - h));
      const box = { x, y, w, h };
      if (L.roads.some((r) => overlap(box, r, 14))) continue;
      if (boxes.some((b) => overlap(box, b, 26))) continue;
      if (Math.hypot(x + w / 2 - SPAWN.x, y + h / 2 - SPAWN.y) < 120) continue;
      // Door faces the nearest road.
      const mids = { N: [x + w / 2, y], S: [x + w / 2, y + h], W: [x, y + h / 2], E: [x + w, y + h / 2] };
      let door = 'S', best = 1e9;
      Object.keys(mids).forEach((k) => {
        const d = Math.min(...L.roads.map((r) => rectDist(mids[k][0], mids[k][1], r)));
        if (d < best) { best = d; door = k; }
      });
      boxes.push(box); defs.push([x, y, w, h, door]);
    }
    return defs;
  }

  function placeTrees(L, rng) {
    const T = L.map.trees, trees = [];
    const ok = (x, y, gap) => {
      if (x < 6 || y < 12 || x > L.w - 6 || y > L.h - 4) return false;
      if (L.inRoad(x, y - 4, 14) || L.inHouse(x, y, 20)) return false;
      if (Math.hypot(x - SPAWN.x, y - SPAWN.y) < 80) return false;
      for (let i = 0; i < trees.length; i++) if (Math.hypot(trees[i].x - x, trees[i].y - y) < gap) return false;
      return true;
    };
    const add = (x, y, gap) => {
      if (!ok(x, y, gap)) return;
      const v = T.variants[Math.floor(rng() * T.variants.length)];
      const t = { x, y, v };
      if (T.burnChance && rng() < T.burnChance) { t.burning = true; L.fires.push({ x: x + (rng() - 0.5) * 4, y: y - 14, size: 1.1 + rng() * 0.6, seed: rng() * 100 }); }
      trees.push(t);
    };
    if (T.border) {
      for (let x = 0; x < L.w; x += 13) { add(x + rng() * 6, 14 + rng() * 10, 10); add(x + rng() * 6, L.h - 6 - rng() * 8, 10); }
      for (let y = 0; y < L.h; y += 13) { add(8 + rng() * 8, y + rng() * 6, 10); add(L.w - 8 - rng() * 8, y + rng() * 6, 10); }
    }
    let tries = 0;
    while (trees.length < T.count && tries++ < 25000) add(rng() * L.w, rng() * L.h, 24);
    for (let c = 0; c < T.clumps; c++) {
      const cx = rng() * L.w, cy = rng() * L.h;
      for (let i = 0; i < 40; i++) {
        const a = rng() * 6.283, d = Math.sqrt(rng()) * 100;
        add(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 15);
      }
    }
    L.trees = trees;
  }

  function placeProps(L, rng) {
    const P = L.map.props || {};
    const props = L.props = [];
    const nearTree = (x, y, r) => L.trees.some((t) => Math.hypot(t.x - x, t.y - y) < r);
    const spawnClear = (x, y) => Math.hypot(x - SPAWN.x, y - SPAWN.y) > 46;
    const hits = (b, m) => props.some((p) => p.box && overlap(b, p.box, m)) || L.houses.some((h) => overlap(b, h, 6));

    const onRoad = (type, count, w, h, extra) => {
      let made = 0, tries = 0;
      while (made < count && tries++ < 500) {
        const r = L.roads[Math.floor(rng() * L.roads.length)];
        const horiz = r.dir === 'h';
        const pw = horiz ? w : h, ph = horiz ? h : w;
        if (r.w < pw + 4 || r.h < ph + 4) continue;
        const x = r.x + 2 + rng() * (r.w - pw - 4), y = r.y + 2 + rng() * (r.h - ph - 4);
        const box = { x, y, w: pw, h: ph };
        if (!spawnClear(x + pw / 2, y + ph / 2) || hits(box, 4)) continue;
        props.push(Object.assign({ type, x, y, w: pw, h: ph, horiz, box, collide: 'rect', variant: Math.floor(rng() * 6) }, extra || {}));
        made++;
      }
    };
    const maybeFire = (p, cx, cy) => {
      if (rng() < (P.fireChance || 0)) { p.burnt = true; L.fires.push({ x: cx, y: cy - 4, size: 0.9 + rng() * 0.5, seed: rng() * 100 }); }
    };
    const anywhere = (type, count, margin, fn) => {
      let made = 0, tries = 0;
      while (made < count && tries++ < 800) {
        const x = 20 + rng() * (L.w - 40), y = 20 + rng() * (L.h - 40);
        if (!spawnClear(x, y) || L.inHouse(x, y, margin) || nearTree(x, y, 10)) continue;
        if (fn(x, y) === false) continue;
        made++;
      }
    };

    onRoad('car', P.cars || 0, 24, 12);
    props.filter((p) => p.type === 'car').forEach((p) => maybeFire(p, p.x + p.w / 2, p.y + p.h / 2));
    onRoad('barrier', P.barriers || 0, 28, 7);

    anywhere('barrel', P.barrels || 0, 8, (x, y) => {
      if (L.inRoad(x, y, -1) && rng() < 0.5) return false;
      const p = { type: 'barrel', x, y, r: 3.4, collide: 'circle', box: { x: x - 4, y: y - 4, w: 8, h: 8 }, variant: Math.floor(rng() * 3) };
      if (hits(p.box, 2)) return false;
      maybeFire(p, x, y); props.push(p);
    });
    anywhere('rubble', P.rubble || 0, 4, (x, y) => { props.push({ type: 'rubble', x, y, s: 1 + rng() * 1.5 }); });
    anywhere('bones', P.bones || 0, 2, (x, y) => { props.push({ type: 'bones', x, y, a: rng() * 6.283 }); });
    anywhere('crater', P.craters || 0, 22, (x, y) => {
      if (L.inRoad(x, y, 8)) return false;
      props.push({ type: 'crater', x, y, r: 9 + rng() * 12 });
    });
    anywhere('bonfire', P.fires || 0, 10, (x, y) => {
      L.fires.push({ x, y, size: 1.2 + rng() * 0.8, seed: rng() * 100, big: true });
      props.push({ type: 'scorch', x, y, r: 7 });
    });
    anywhere('blood', P.blood || 0, 0, (x, y) => { props.push({ type: 'blood', x, y, s: 2 + rng() * 5 }); });
  }

  function buildGrid(L) {
    L.cols = Math.ceil(L.w / CELL);
    L.rows = Math.ceil(L.h / CELL);
    L.grid = Array.from({ length: L.cols * L.rows }, () => []);
    const put = (ob, x0, y0, x1, y1) => {
      for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(L.rows - 1, Math.floor(y1 / CELL)); cy++) {
        for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(L.cols - 1, Math.floor(x1 / CELL)); cx++) {
          L.grid[cx + cy * L.cols].push(ob);
        }
      }
    };
    L.trees.forEach((t) => {
      t.ob = { x: t.x, y: t.y - 1, r: 4 };
      put(t.ob, t.x - 4, t.y - 5, t.x + 4, t.y + 3);
    });
    L.houses.forEach((h) => h.walls.forEach((wl) => put(wl, wl.x, wl.y, wl.x + wl.w, wl.y + wl.h)));
    L.props.forEach((p) => {
      if (p.collide === 'rect') { p.ob = { x: p.x, y: p.y, w: p.w, h: p.h }; put(p.ob, p.x, p.y, p.x + p.w, p.y + p.h); }
      else if (p.collide === 'circle') { p.ob = { x: p.x, y: p.y, r: p.r }; put(p.ob, p.x - p.r, p.y - p.r, p.x + p.r, p.y + p.r); }
    });
  }

  function generate(map) {
    const L = Object.create(Q);
    L.map = map; L.w = C.MAP_W; L.h = C.MAP_H; L.spawn = map.spawn || SPAWN; L.roads = map.roads;
    L.houses = []; L.trees = []; L.props = []; L.fires = [];
    const rng = U.mulberry32(map.seed);
    const H = map.houses;
    const defs = H.fixed ? H.fixed : scatterHouses(L, H.scatter, rng);
    L.houses = defs.map((d) => makeHouse(d, rng, H.ruin || 0, map.roofCols));
    placeTrees(L, rng);
    if (map.base) ZS.Base.trimTrees(L);
    placeProps(L, rng);
    if (map.base) ZS.Base.addStatic(L);
    if (map.farmstead) ZS.Farmstead.addStatic(L, rng);
    if (map.facility) ZS.Ridge.addStatic(L, rng);
    if (map.zero) ZS.Ridge.addZero(L, rng);
    buildGrid(L);
    L.renderGround(rng);   // worldgfx.js
    L.renderMini();
    L.renderPreview();
    return L;
  }

  // ---------------------------------------------------------------- singleton
  const World = Object.create(Q);
  Object.assign(World, {
    w: C.MAP_W, h: C.MAP_H, spawn: SPAWN, levels: {}, mapId: null, map: null,
    roads: [], houses: [], trees: [], props: [], fires: [], grid: [], cols: 0, rows: 0, ground: null, mini: null, preview: null,

    // Build every map once so switching and previews are instant.
    buildAll() { ZS.MAP_ORDER.concat(['base', 'farm5', 'farm5b', 'overgrown', 'ridge', 'groundzero']).forEach((id) => { this.levels[id] = generate(ZS.MAPS[id]); }); },

    use(id) {
      const L = this.levels[id];
      if (!L) return false;
      Object.keys(L).forEach((k) => { this[k] = L[k]; });
      this.mapId = id;
      this.houses.forEach((h) => { h.roofAlpha = 1; });
      return true;
    },
  });

  World.Q = Q;
  ZS.World = World;
})();
