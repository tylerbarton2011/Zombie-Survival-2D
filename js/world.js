/* Forest map: roads, houses, trees, ground rendering, collision. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const WALL = 5, CELL = 64, DOOR = 24;

  const ROADS = [
    { x: 0, y: 584, w: 1600, h: 32, dir: 'h' },
    { x: 784, y: 0, w: 32, h: 1200, dir: 'v' },
    { x: 0, y: 230, w: 1600, h: 24, dir: 'h' },
    { x: 0, y: 950, w: 1600, h: 24, dir: 'h' },
  ];

  // x, y, w, h, door side
  const HOUSES = [
    [560, 514, 72, 56, 'S'], [1000, 514, 88, 56, 'S'], [200, 514, 64, 56, 'S'],
    [480, 630, 72, 56, 'N'], [1020, 630, 56, 48, 'N'], [1300, 630, 88, 64, 'N'],
    [698, 360, 72, 56, 'E'], [830, 760, 72, 56, 'W'],
    [300, 266, 72, 56, 'N'], [1100, 266, 88, 64, 'N'],
    [560, 160, 72, 56, 'S'], [1300, 160, 64, 56, 'S'],
    [350, 880, 72, 56, 'S'], [1150, 880, 88, 56, 'S'],
    [600, 988, 72, 56, 'N'], [1000, 988, 72, 56, 'N'],
  ];

  const World = {
    w: C.MAP_W, h: C.MAP_H, roads: ROADS, houses: [], trees: [],
    spawn: { x: 800, y: 600 }, ground: null, mini: null, grid: null, cols: 0, rows: 0,

    build() {
      const rng = U.mulberry32(20241203);
      this.houses = HOUSES.map((d) => this.makeHouse(d, rng));
      this.placeTrees(rng);
      this.buildGrid();
      this.renderGround(rng);
      this.renderMini();
    },

    makeHouse([x, y, w, h, door], rng) {
      const t = WALL;
      const split = (r, horiz) => {
        const [rx, ry, rw, rh] = r;
        if (horiz) { const a = rx + (rw - DOOR) / 2; return [[rx, ry, a - rx, rh], [a + DOOR, ry, rx + rw - a - DOOR, rh]]; }
        const a = ry + (rh - DOOR) / 2;
        return [[rx, ry, rw, a - ry], [rx, a + DOOR, rw, ry + rh - a - DOOR]];
      };
      const sides = {
        N: [x, y, w, t], S: [x, y + h - t, w, t], W: [x, y, t, h], E: [x + w - t, y, t, h],
      };
      let rects = [];
      Object.keys(sides).forEach((k) => {
        if (k === door) rects = rects.concat(split(sides[k], k === 'N' || k === 'S'));
        else rects.push(sides[k]);
      });
      const doorPos = {
        N: { x: x + w / 2, y: y }, S: { x: x + w / 2, y: y + h },
        W: { x: x, y: y + h / 2 }, E: { x: x + w, y: y + h / 2 },
      }[door];
      const roofCols = ['#a8452f', '#7d4a32', '#4f5f6b', '#8a3a3a', '#6b5a3a'];
      return {
        x, y, w, h, door, doorPos,
        walls: rects.map(([rx, ry, rw, rh]) => ({ x: rx, y: ry, w: rw, h: rh })),
        roofCol: roofCols[Math.floor(rng() * roofCols.length)],
        roof: null, roofAlpha: 1, seed: Math.floor(rng() * 1e6),
      };
    },

    inRoad(x, y, m) {
      m = m || 0;
      return ROADS.some((r) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m);
    },
    inHouse(x, y, m) {
      m = m || 0;
      return this.houses.some((h) => x > h.x - m && x < h.x + h.w + m && y > h.y - m && y < h.y + h.h + m);
    },
    houseAt(x, y) {
      return this.houses.find((h) => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) || null;
    },

    placeTrees(rng) {
      const trees = [];
      const sp = this.spawn;
      const ok = (x, y, gap) => {
        if (x < 6 || y < 12 || x > this.w - 6 || y > this.h - 4) return false;
        if (this.inRoad(x, y - 4, 14) || this.inHouse(x, y, 20)) return false;
        if (Math.hypot(x - sp.x, y - sp.y) < 80) return false;
        for (let i = 0; i < trees.length; i++) {
          if (Math.hypot(trees[i].x - x, trees[i].y - y) < gap) return false;
        }
        return true;
      };
      const add = (x, y, gap) => {
        if (ok(x, y, gap)) trees.push({ x, y, v: Math.floor(rng() * 4) });
      };
      // Dense border so the map edge reads as forest.
      for (let x = 0; x < this.w; x += 13) { add(x + rng() * 6, 14 + rng() * 10, 10); add(x + rng() * 6, this.h - 6 - rng() * 8, 10); }
      for (let y = 0; y < this.h; y += 13) { add(8 + rng() * 8, y + rng() * 6, 10); add(this.w - 8 - rng() * 8, y + rng() * 6, 10); }
      // General scatter.
      let tries = 0;
      while (trees.length < 360 && tries++ < 25000) add(rng() * this.w, rng() * this.h, 24);
      // Denser forest clumps.
      for (let c = 0; c < 10; c++) {
        const cx = rng() * this.w, cy = rng() * this.h;
        for (let i = 0; i < 40; i++) {
          const a = rng() * 6.283, d = Math.sqrt(rng()) * 100;
          add(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 15);
        }
      }
      this.trees = trees;
    },

    buildGrid() {
      this.cols = Math.ceil(this.w / CELL);
      this.rows = Math.ceil(this.h / CELL);
      this.grid = Array.from({ length: this.cols * this.rows }, () => []);
      const put = (ob, x0, y0, x1, y1) => {
        for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(this.rows - 1, Math.floor(y1 / CELL)); cy++) {
          for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(this.cols - 1, Math.floor(x1 / CELL)); cx++) {
            this.grid[cx + cy * this.cols].push(ob);
          }
        }
      };
      this.trees.forEach((t) => {
        t.ob = { x: t.x, y: t.y - 1, r: 4 };
        put(t.ob, t.x - 4, t.y - 5, t.x + 4, t.y + 3);
      });
      this.houses.forEach((h) => h.walls.forEach((wl) => put(wl, wl.x, wl.y, wl.x + wl.w, wl.y + wl.h)));
    },

    // Resolve circle entity (x,y,radius) against all static obstacles.
    collide(e) {
      const r = e.radius;
      const x0 = Math.floor((e.x - r) / CELL), x1 = Math.floor((e.x + r) / CELL);
      const y0 = Math.floor((e.y - r) / CELL), y1 = Math.floor((e.y + r) / CELL);
      for (let cy = Math.max(0, y0); cy <= Math.min(this.rows - 1, y1); cy++) {
        for (let cx = Math.max(0, x0); cx <= Math.min(this.cols - 1, x1); cx++) {
          const list = this.grid[cx + cy * this.cols];
          for (let i = 0; i < list.length; i++) {
            const ob = list[i];
            if (ob.r !== undefined) U.resolveCircleCircle(e, ob);
            else U.resolveCircleRect(e, ob);
          }
        }
      }
      e.x = U.clamp(e.x, r + 2, this.w - r - 2);
      e.y = U.clamp(e.y, r + 2, this.h - r - 2);
    },

    // Is the point blocked by a wall or trunk? (used by bullets)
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

    // Is there a clear line between two points (no wall or trunk)?
    lineClear(x0, y0, x1, y1) {
      const d = Math.hypot(x1 - x0, y1 - y0), steps = Math.ceil(d / 5);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (this.blocked(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)) return false;
      }
      return true;
    },

    // Free point for spawning things (not inside obstacles).
    isFree(x, y, radius) {
      const probe = { x, y, radius };
      const ox = x, oy = y;
      this.collide(probe);
      return Math.hypot(probe.x - ox, probe.y - oy) < 0.5;
    },
  };

  ZS.World = World;
})();
