/* BASE DEFENCE: the fortified camp, structures, soldiers, wave flow and build actions.
   Pure game logic lives here (runs on the host / in single player); drawing is in base_gfx.js, UI in base_ui.js. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const CELL = 16;

  // Camp footprint (px). 36 x 27 cells, centred on the map centre. Players may build up to ZONE_PAD px beyond it.
  const CAMP = { x: 512, y: 384, w: 576, h: 432 };
  const PAD = 128;
  const ZONE = { x: CAMP.x - PAD, y: CAMP.y - PAD, w: CAMP.w + PAD * 2, h: CAMP.h + PAD * 2 };

  // Structure catalogue. Arrays are indexed by level - 1 (max level = array length).
  const TYPES = {
    wall: { name: 'Reinforced Wall', short: 'Wall', cells: [1, 1], price: 25, hp: [220, 380, 620], solid: true, up: [40, 90], desc: 'Blocks zombies. Upgrades: steel, then concrete.' },
    gate: { name: 'Reinforced Gate', short: 'Gate', cells: [2, 1], price: 80, hp: [340, 560, 900], solid: true, gate: true, up: [90, 180], desc: 'Zombies must break it. You walk straight through. [R] rotates.' },
    efence: { name: 'Electric Fence', short: 'E-Fence', cells: [1, 1], price: 70, hp: [150, 240, 340], dmg: [14, 24, 38], solid: true, up: [80, 160], desc: 'A wall that shocks any zombie touching it.' },
    turret: { name: 'Auto Turret', short: 'Turret', cells: [1, 1], price: 140, hp: [160, 240, 340], dmg: [10, 15, 21], interval: [0.34, 0.27, 0.21], range: [120, 135, 155], solid: true, up: [130, 260], desc: 'Fires at the nearest zombie. Upgrades: damage, speed, range.' },
    tower: { name: 'Watchtower', short: 'Tower', cells: [2, 2], price: 240, hp: [380, 580, 850], soldiers: [1, 2, 3], dmg: [13, 18, 25], interval: [0.6, 0.52, 0.45], range: [150, 170, 190], solid: true, up: [220, 400], desc: 'Soldiers shoot from the platform. Upgrades add soldiers.' },
    flood: { name: 'Floodlight', short: 'Light', cells: [1, 1], price: 55, hp: [90, 140, 200], radius: [75, 100, 130], solid: true, up: [60, 120], desc: 'Lights the area. Zombies in the light take +25% damage.' },
    wire: { name: 'Barbed Wire', short: 'Wire', cells: [1, 1], price: 20, hp: [70, 110, 160], dmg: [6, 10, 15], slow: [0.5, 0.4, 0.3], solid: false, up: [25, 50], desc: 'Slows and cuts zombies walking over it.' },
    spikes: { name: 'Spike Trap', short: 'Spikes', cells: [1, 1], price: 45, hp: [80, 120, 170], dmg: [26, 40, 58], solid: false, up: [50, 100], desc: 'Heavy damage to zombies stepping on it.' },
    mine: { name: 'Mine Trap', short: 'Mine', cells: [1, 1], price: 75, hp: [1], dmg: [130], radius: [40], solid: false, up: [], desc: 'One-shot explosion when zombies get close.' },
    core: { name: 'Command Building', short: 'Command', cells: [4, 3], price: 0, hp: [1800, 2600, 3600], solid: true, up: [300, 600], desc: 'Lose this and the base falls.' },
  };
  const ORDER = ['wall', 'gate', 'efence', 'turret', 'tower', 'flood', 'wire', 'spikes', 'mine'];

  // Static camp scenery in CELLS relative to the camp corner: [kind, cx, cy, cw, ch, variant]
  const DECOR = [
    ['container', 4, 2, 3, 1, 0], ['container', 4, 3, 3, 1, 1], ['tent', 9, 2, 2, 2, 0], ['tent', 12, 2, 2, 2, 1],
    ['container', 29, 2, 3, 1, 2], ['container', 29, 3, 3, 1, 0], ['tent', 23, 2, 2, 2, 1], ['tent', 26, 2, 2, 2, 0],
    ['container', 4, 22, 3, 1, 3], ['container', 4, 23, 3, 1, 1], ['crate', 9, 23, 1, 1, 0], ['crate', 10, 23, 1, 1, 1], ['crate', 9, 22, 1, 1, 1], ['generator', 12, 23, 2, 1, 0],
    ['container', 29, 23, 3, 1, 1], ['crate', 24, 23, 1, 1, 0], ['crate', 25, 23, 1, 1, 1], ['crate', 25, 22, 1, 1, 0], ['generator', 27, 22, 2, 1, 1],
    ['generator', 2, 8, 2, 1, 0], ['tent', 3, 17, 2, 2, 0], ['tent', 3, 20, 2, 2, 1], ['tent', 31, 8, 2, 2, 1], ['generator', 33, 18, 2, 1, 1],
    ['sandbag', 14, 4, 3, 1, 0], ['sandbag', 20, 4, 3, 1, 0], ['sandbag', 14, 22, 3, 1, 0], ['sandbag', 20, 22, 3, 1, 0],
    ['sandbag', 5, 10, 1, 2, 1], ['sandbag', 5, 16, 1, 2, 1], ['sandbag', 30, 10, 1, 2, 1], ['sandbag', 30, 16, 1, 2, 1],
  ];
  const GATES = [[17, 0, 0], [17, 26, 0], [0, 13, 1], [35, 13, 1]]; // cx, cy, rot (0 = 2 wide, 1 = 2 tall)

  const Base = {
    TYPES, ORDER, CAMP, ZONE, CELL, DECOR,
    active: false, structs: [], byId: {}, cells: new Map(), nextId: 1, rev: 0, dirty: new Set(), core: null, statics: [],
    sfxT: 0, clangT: 0, sides: [], prestarted: false,

    stat(s, key) { const v = TYPES[s.type][key]; return Array.isArray(v) ? v[Math.min(s.lvl, v.length) - 1] : v; },
    maxLvl(type) { return TYPES[type].hp.length; },
    key(gx, gy) { return gx + gy * 4096; },

    // ------------------------------------------------------------ level (static scenery)
    // Called by World when the base map is generated.
    trimTrees(L) {
      const z = { x: ZONE.x - 10, y: ZONE.y - 10, w: ZONE.w + 20, h: ZONE.h + 20 };
      L.trees = L.trees.filter((t) => !(t.x > z.x && t.x < z.x + z.w && t.y > z.y && t.y < z.y + z.h));
    },
    addStatic(L) {
      L.spawn = { x: 800, y: 656 };
      this.statics = DECOR.map((d) => ({ kind: d[0], x: CAMP.x + d[1] * CELL, y: CAMP.y + d[2] * CELL, w: d[3] * CELL, h: d[4] * CELL, v: d[5] }));
      this.statics.forEach((s) => {
        const inset = s.kind === 'tent' ? 2 : 0;
        L.props.push({ type: 'camp', kind: s.kind, x: s.x, y: s.y, w: s.w, h: s.h, collide: 'rect', box: { x: s.x, y: s.y, w: s.w, h: s.h }, v: s.v, inset });
      });
    },

    // ------------------------------------------------------------ match setup
    clear() { this.active = false; this.structs = []; this.byId = {}; this.cells = new Map(); this.core = null; this.dirty.clear(); this.rev++; },

    begin(g) {
      this.clear();
      this.active = true; this.nextId = 1;
      const mk = (type, gx, gy, rot) => this.add(type, gx, gy, rot || 0, true);
      const gx0 = CAMP.x / CELL, gy0 = CAMP.y / CELL, W = CAMP.w / CELL, H = CAMP.h / CELL;
      this.core = mk('core', gx0 + 16, gy0 + 12);
      const gateCells = new Set();
      GATES.forEach(([cx, cy, rot]) => { mk('gate', gx0 + cx, gy0 + cy, rot); gateCells.add(cx + ',' + cy); gateCells.add((cx + (rot ? 0 : 1)) + ',' + (cy + (rot ? 1 : 0))); });
      for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
        if (x !== 0 && y !== 0 && x !== W - 1 && y !== H - 1) continue;
        if (gateCells.has(x + ',' + y)) continue;
        mk('wall', gx0 + x, gy0 + y);
      }
      [[1, 1], [W - 3, 1], [1, H - 3], [W - 3, H - 3]].forEach(([x, y]) => mk('tower', gx0 + x, gy0 + y));
      [[16, 1], [19, H - 2], [1, 15], [W - 2, 12]].forEach(([x, y]) => mk('flood', gx0 + x, gy0 + y));
      [[15, 2], [20, H - 3]].forEach(([x, y]) => mk('turret', gx0 + x, gy0 + y));
      g.wave = 0; g.waveState = 'build'; g.prepT = 150; g.spawnQueue = [];
      g.buildOn = false; this.tool = 'place'; this.sel = 'wall'; this.rot = 0;
      this.sides = []; this.sfxT = 0;
    },

    // ------------------------------------------------------------ structure store
    footprint(type, gx, gy, rot) {
      const c = TYPES[type].cells;
      const gw = rot ? c[1] : c[0], gh = rot ? c[0] : c[1];
      return { gx, gy, gw, gh };
    },
    add(type, gx, gy, rot, free, id) {
      const T = TYPES[type], f = this.footprint(type, gx, gy, rot);
      const s = {
        id: id || this.nextId++, type, gx, gy, gw: f.gw, gh: f.gh, rot: rot || 0, lvl: 1,
        x: (gx + f.gw / 2) * CELL, y: (gy + f.gh / 2) * CELL, w: f.gw * CELL, h: f.gh * CELL,
        hp: T.hp[0], maxHp: T.hp[0], cd: Math.random() * 0.3, aim: Math.PI / 2, flash: 0, spent: T.price, dead: false,
        solid: !!T.solid, gate: !!T.gate, radius: Math.max(f.gw, f.gh) * CELL * 0.5 + (type === 'core' ? 2 : -2), B: { knockMul: 0 }, zapT: 0,
      };
      s.hurt = (dmg, g) => Base.hurt(s, dmg, g);
      if (id && id >= this.nextId) this.nextId = id + 1;
      this.structs.push(s); this.byId[s.id] = s;
      for (let i = 0; i < f.gw; i++) for (let j = 0; j < f.gh; j++) this.cells.set(this.key(gx + i, gy + j), s);
      this.rev++;
      return s;
    },
    remove(s) {
      s.dead = true;
      const i = this.structs.indexOf(s); if (i >= 0) this.structs.splice(i, 1);
      delete this.byId[s.id];
      for (let a = 0; a < s.gw; a++) for (let b = 0; b < s.gh; b++) if (this.cells.get(this.key(s.gx + a, s.gy + b)) === s) this.cells.delete(this.key(s.gx + a, s.gy + b));
      this.dirty.delete(s.id);
      this.rev++;
    },
    at(x, y) { return this.cells.get(this.key(Math.floor(x / CELL), Math.floor(y / CELL))) || null; },

    // Target interface for zombies (same shape as a Player): hurt(dmg, game, fx, fy).
    hurt(s, dmg, g, quiet) {
      if (s.dead) return;
      s.hp -= dmg; s.flash = 0.1; this.dirty.add(s.id);
      if (!quiet && this.clangT <= 0) { this.clangT = 0.15; ZS.Audio.play('clang'); }
      if (s.hp <= 0) this.destroy(s, g);
    },
    destroy(s, g) {
      if (s.dead) return;
      if (s.type === 'core') { s.hp = 0; s.dead = true; this.dirty.add(s.id); g.fx.explosion(s.x, s.y, 40); g.addShake(6); ZS.Audio.play('explosion'); return; }
      g.fx.dust(s.x, s.y, 14); g.fx.burst(s.x, s.y, 10, '#8a8f98');
      if (s.type === 'tower' || s.type === 'turret') g.fx.explosion(s.x, s.y, s.type === 'tower' ? 26 : 14);
      ZS.Audio.play('slam');
      this.remove(s);
    },
    blastStructs(g, x, y, radius, dmg) {
      this.structs.slice().forEach((s) => { if (!s.dead && Math.hypot(s.x - x, s.y - y) < radius + s.w / 2) this.hurt(s, dmg, g, true); });
    },
    spitHit(g, x, y, dmg) {
      const s = this.at(x, y);
      if (s && s.solid && !s.dead) { this.hurt(s, dmg * 1.5, g); return true; }
      return false;
    },

    // ------------------------------------------------------------ collision against structures
    collideEntity(e) {
      const r = e.radius;
      const x0 = Math.floor((e.x - r) / CELL), x1 = Math.floor((e.x + r) / CELL), y0 = Math.floor((e.y - r) / CELL), y1 = Math.floor((e.y + r) / CELL);
      let prev = null;
      for (let gx = x0; gx <= x1; gx++) for (let gy = y0; gy <= y1; gy++) {
        const s = this.cells.get(gx + gy * 4096);
        if (!s || s === prev || !s.solid || s.dead) continue;
        if (s.gate && !e.isZombie) continue;
        prev = s;
        if (U.resolveCircleRect(e, { x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h }) && e.isZombie) e.hitS = s;
      }
    },
    lit(x, y) {
      if (ZS.Events.blackout > 0) return false;
      for (let i = 0; i < this.structs.length; i++) {
        const s = this.structs[i];
        if (s.type === 'flood' && Math.hypot(s.x - x, s.y - y) < this.stat(s, 'radius')) return true;
      }
      return false;
    },

    // ------------------------------------------------------------ build actions (host / single player)
    canPlace(g, type, gx, gy, rot) {
      const T = TYPES[type];
      if (!T || type === 'core') return 'Unknown structure';
      const f = this.footprint(type, gx, gy, rot);
      const px = gx * CELL, py = gy * CELL, pw = f.gw * CELL, ph = f.gh * CELL;
      if (px < ZONE.x || py < ZONE.y || px + pw > ZONE.x + ZONE.w || py + ph > ZONE.y + ZONE.h) return 'Outside the build zone';
      for (let i = 0; i < f.gw; i++) for (let j = 0; j < f.gh; j++) if (this.cells.has(this.key(gx + i, gy + j))) return 'Space is taken';
      for (let i = 0; i < this.statics.length; i++) {
        const s = this.statics[i];
        if (px < s.x + s.w && px + pw > s.x && py < s.y + s.h && py + ph > s.y) return 'Blocked by camp equipment';
      }
      if (T.solid) {
        const ents = g.players.filter((p) => !p.dead).concat(g.zombies);
        for (let i = 0; i < ents.length; i++) {
          const e = ents[i], cx = U.clamp(e.x, px, px + pw), cy = U.clamp(e.y, py, py + ph);
          if (Math.hypot(e.x - cx, e.y - cy) < e.radius + 1) return 'Something is in the way';
        }
      }
      return null;
    },
    place(g, p, type, gx, gy, rot) {
      const T = TYPES[type];
      if (!T || type === 'core') return { ok: false, err: 'Unknown structure' };
      if (p.dead) return { ok: false, err: 'You are down' };
      const err = this.canPlace(g, type, gx, gy, type === 'gate' ? (rot ? 1 : 0) : 0);
      if (err) return { ok: false, err };
      if (p.coins < T.price) return { ok: false, err: 'Not enough coins' };
      p.coins -= T.price;
      const s = this.add(type, gx, gy, type === 'gate' ? (rot ? 1 : 0) : 0, false);
      g.fx.dust(s.x, s.y, 5); ZS.Audio.play('buy');
      return { ok: true, id: s.id };
    },
    upgradeCost(s) { const T = TYPES[s.type]; return s.lvl < this.maxLvl(s.type) ? T.up[s.lvl - 1] : 0; },
    upgrade(g, p, id) {
      const s = this.byId[id];
      if (!s || s.dead) return { ok: false, err: 'Gone' };
      if (s.lvl >= this.maxLvl(s.type)) return { ok: false, err: 'Already max level' };
      const cost = this.upgradeCost(s);
      if (p.coins < cost) return { ok: false, err: 'Not enough coins' };
      p.coins -= cost; s.spent += cost;
      const old = s.maxHp; s.lvl++; s.maxHp = TYPES[s.type].hp[s.lvl - 1];
      s.hp = Math.min(s.maxHp, s.hp + (s.maxHp - old));
      this.dirty.add(s.id); this.rev++;
      g.fx.ring(s.x, s.y, 14, '#ffe14d'); ZS.Audio.play('buy');
      return { ok: true };
    },
    repairCost(s) { return Math.ceil((s.maxHp - s.hp) * 0.1); },
    repair(g, p, id) {
      const s = this.byId[id];
      if (!s || s.dead) return { ok: false, err: 'Gone' };
      if (s.hp >= s.maxHp) return { ok: false, err: 'Already at full health' };
      const cost = this.repairCost(s);
      if (p.coins < cost) return { ok: false, err: 'Not enough coins' };
      p.coins -= cost; s.hp = s.maxHp; this.dirty.add(s.id);
      g.fx.burst(s.x, s.y, 6, '#6aff9a'); ZS.Audio.play('buy');
      return { ok: true };
    },
    repairAll(g, p) {
      const list = this.structs.filter((s) => s.hp < s.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
      if (!list.length) return { ok: false, err: 'Nothing needs repairing' };
      let n = 0;
      for (const s of list) { const c = this.repairCost(s); if (p.coins < c) break; p.coins -= c; s.hp = s.maxHp; this.dirty.add(s.id); n++; }
      if (!n) return { ok: false, err: 'Not enough coins' };
      ZS.Audio.play('buy');
      return { ok: true, n };
    },
    repairAllCost() { return this.structs.reduce((a, s) => a + (s.hp < s.maxHp ? this.repairCost(s) : 0), 0); },
    sell(g, p, id) {
      const s = this.byId[id];
      if (!s || s.dead || s.type === 'core') return { ok: false, err: 'Cannot sell that' };
      p.coins += Math.floor(s.spent * 0.5);
      g.fx.dust(s.x, s.y, 6); this.remove(s); ZS.Audio.play('coin');
      return { ok: true };
    },
    // Single entry point used by the local player (SP/host) and by remote requests (MP host).
    perform(g, p, req) {
      switch (req.op) {
        case 'place': return this.place(g, p, String(req.type), req.gx | 0, req.gy | 0, req.rot | 0);
        case 'upgrade': return this.upgrade(g, p, req.id | 0);
        case 'repair': return this.repair(g, p, req.id | 0);
        case 'repairAll': return this.repairAll(g, p);
        case 'sell': return this.sell(g, p, req.id | 0);
        case 'start': return this.startNow(g, p);
        case 'svKick': return ZS.Survivors.dismiss(g, p, req.id | 0);
        case 'svRecruit': return ZS.Survivors.recruit(g, p);
        case 'svJob': return ZS.Survivors.setJob(g, p, req.id | 0, String(req.job), req.exp ? String(req.exp) : '');
        default: return { ok: false, err: 'Unknown action' };
      }
    },
    // Local player's request: executes directly on the host / single player, over the network otherwise.
    request(g, req) {
      const p = g.player;
      if (g.mp && g.mp.role === 'client') { ZS.MP.sendR(ZS.MP.hostPeer(), Object.assign({ t: 'bd' }, req)); return { ok: true, pending: true }; }
      const r = this.perform(g, p, req);
      this.feedback(g, r);
      return r;
    },
    feedback(g, r) {
      if (!r.ok) { ZS.Audio.play('deny'); if (r.err) ZS.UI.toast(r.err, null, 1800); }
    },

    // ------------------------------------------------------------ waves
    startNow(g) {
      if (g.waveState !== 'build') return { ok: false, err: 'A wave is already running' };
      if (g.mp && g.mp.role === 'client') return { ok: false, err: 'Only the host starts waves' };
      g.prepT = 0;
      return { ok: true };
    },
    startWave(g, n) {
      g.wave = n;
      ZS.Survivors.onWaveStart();
      const evText = ZS.Events.roll(g, n);
      const np = Math.max(1, g.players.length);
      const total = Math.round((7 + n * 3.2 + n * n * 0.3) * (1 + 0.6 * (np - 1)) * g.mods.count);
      const q = [];
      for (let i = 0; i < total; i++) q.push(g.pickType(n));
      if (n % 5 === 0) for (let i = 0; i < Math.floor(n / 5) + np; i++) q.push('brute');
      for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
      g.spawnQueue = q;
      g.spawnInterval = Math.max(0.22, (1.2 - n * 0.05) * g.mods.interval / Math.sqrt(np));
      g.maxAlive = Math.min(85, 14 + n * 3 + 6 * (np - 1));
      g.spawnTimer = 0.5;
      g.waveState = 'active';
      // zombies approach from 1-3 directions
      const all = ['N', 'S', 'E', 'W'].sort(() => Math.random() - 0.5);
      this.sides = all.slice(0, Math.min(4, 1 + Math.ceil(n / 4)));
      const names = { N: 'north', S: 'south', E: 'east', W: 'west' };
      const intro = { 2: 'Runners appear', 3: 'Crawlers appear', 4: 'Bloaters burst on the walls', 5: 'Spitters attack from range' };
      ZS.UI.banner('WAVE ' + n, (evText ? evText + ' ' : '') + (n % 5 === 0 ? 'Boss wave! ' : '') + (intro[n] ? intro[n] + '. ' : '') + total + ' zombies from the ' + this.sides.map((s) => names[s]).join(' and '));
      ZS.Audio.play('wave');
    },
    spawnPoint(g) {
      const side = this.sides.length ? U.pick(this.sides) : U.pick(['N', 'S', 'E', 'W']);
      const m = 60, Wd = ZS.World.w, Hd = ZS.World.h;
      for (let i = 0; i < 30; i++) {
        let x, y;
        if (side === 'N') { x = U.rand(m, Wd - m); y = U.rand(m, CAMP.y - PAD - 30); }
        else if (side === 'S') { x = U.rand(m, Wd - m); y = U.rand(CAMP.y + CAMP.h + PAD + 30, Hd - m); }
        else if (side === 'W') { x = U.rand(m, CAMP.x - PAD - 30); y = U.rand(m, Hd - m); }
        else { x = U.rand(CAMP.x + CAMP.w + PAD + 30, Wd - m); y = U.rand(m, Hd - m); }
        if (ZS.World.isFree(x, y, 9)) return { x, y };
      }
      return null;
    },

    // Per-frame logic on the host / single player.
    update(g, dt) {
      this.sfxT -= dt; this.clangT -= dt;
      const players = g.players;
      // respawn downed players at the camp
      players.forEach((p, i) => {
        if (!p.dead) { p.respawnT = 0; return; }
        p.respawnT = (p.respawnT || 9) - dt;
        if (p.respawnT <= 0) {
          p.dead = false; p.hp = Math.ceil(p.maxHp * 0.6); p.invuln = 2; p.regenDelay = 3; p.respawnT = 0;
          p.x = ZS.World.spawn.x + (i % 2) * 14 - 7; p.y = ZS.World.spawn.y + Math.floor(i / 2) * 14;
          g.fx.ring(p.x, p.y, 16, '#6aff9a');
        }
      });

      if (g.waveState === 'build') {
        g.prepT -= dt;
        if (g.prepT <= 0) this.startWave(g, g.wave + 1);
      } else if (g.waveState === 'active') {
        g.spawnTimer -= dt;
        if (g.spawnQueue.length && g.zombies.length < g.maxAlive && g.spawnTimer <= 0) {
          const pt = this.spawnPoint(g);
          if (pt) { g.zombies.push(new ZS.Zombie(g.spawnQueue[g.spawnQueue.length - 1], pt.x, pt.y, g.wave, g.mods)); g.spawnQueue.pop(); }
          g.spawnTimer = g.spawnInterval * U.rand(0.7, 1.3);
        }
        if (!g.spawnQueue.length && !g.zombies.length) {
          g.waveState = 'clear'; g.clearT = 2; ZS.Events.endWave(g);
          const gross = Math.round((35 + g.wave * 12) * g.mods.coins), ration = ZS.Survivors.upkeep(), bonus = Math.max(0, gross - ration);
          players.forEach((q) => { q.coins += bonus; }); g.stats.coinsEarned += bonus;
          g.score += Math.round(g.wave * 60 * g.mods.score);
          ZS.UI.banner('WAVE ' + g.wave + ' CLEARED', '+' + bonus + ' coins' + (ration ? ' (' + ration + ' spent on survivor rations)' : '') + '. Repair and rebuild!');
          ZS.Audio.play('clear');
        }
      } else if (g.waveState === 'clear') {
        g.clearT -= dt;
        if (g.clearT <= 0) { g.waveState = 'build'; g.prepT = 100; }
      }

      this.updateStructs(g, dt);
      ZS.Events.update(g, dt);
      ZS.Survivors.update(g, dt);
      if (this.core && this.core.dead) g.gameOver();
    },

    updateStructs(g, dt) {
      const zs = g.zombies, list = this.structs.slice();
      for (let k = 0; k < list.length; k++) {
        const s = list[k];
        if (s.dead) continue;
        s.flash -= dt; s.cd -= dt;
        const T = s.type;
        if (T === 'turret' || T === 'tower') {
          if (s.cd > 0) continue;
          const range = this.stat(s, 'range');
          let best = null, bd = range * range;
          for (let i = 0; i < zs.length; i++) {
            const z = zs[i]; if (z.dead) continue;
            const d = (z.x - s.x) * (z.x - s.x) + (z.y - s.y) * (z.y - s.y);
            if (d < bd) { bd = d; best = z; }
          }
          if (!best || !ZS.World.lineClear(s.x, s.y, best.x, best.y)) { s.cd = 0.12; continue; }
          s.aim = Math.atan2(best.y - s.y, best.x - s.x);
          const n = T === 'tower' ? this.stat(s, 'soldiers') : 1;
          for (let i = 0; i < n; i++) {
            const tz = i === 0 ? best : zs[Math.floor(Math.random() * zs.length)];
            const aimTo = tz && !tz.dead && Math.hypot(tz.x - s.x, tz.y - s.y) < range ? tz : best;
            const a = Math.atan2(aimTo.y - s.y, aimTo.x - s.x) + U.rand(-0.05, 0.05);
            const sp = 420, ox = T === 'tower' ? (i - (n - 1) / 2) * 6 : 0;
            g.bullets.push({ x: s.x + Math.cos(a) * 9, y: s.y + Math.sin(a) * 9 + ox * 0.0, px: s.x, py: s.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: this.stat(s, 'dmg'), life: range / sp + 0.1, color: T === 'tower' ? '#9ad0ff' : '#ffd84a', pierce: 0, explosive: null, hitSet: null });
          }
          s.cd = this.stat(s, 'interval'); s.recoil = 0.08;
          const lp = g.player;
          if (this.sfxT <= 0 && lp && Math.hypot(lp.x - s.x, lp.y - s.y) < 300) { this.sfxT = 0.16; ZS.Audio.play(T === 'tower' ? 'rifle' : 'smg'); }
        } else if (T === 'efence') {
          if (s.cd > 0) continue;
          let hit = false;
          for (let i = 0; i < zs.length; i++) {
            const z = zs[i]; if (z.dead) continue;
            const dx = Math.max(s.x - s.w / 2 - z.x, 0, z.x - s.x - s.w / 2), dy = Math.max(s.y - s.h / 2 - z.y, 0, z.y - s.y - s.h / 2);
            if (Math.hypot(dx, dy) < z.radius + 2.5) {
              z.damage(this.stat(s, 'dmg') * ZS.Events.efenceMul(), g, Math.atan2(z.y - s.y, z.x - s.x), { knock: 60 });
              z.stunT = Math.max(z.stunT, 0.25); hit = true;
              g.fx.spark(z.x, z.y, z.x - s.x, z.y - s.y, 4, '#6ad0ff');
            }
          }
          s.zapT = hit ? 0.2 : s.zapT;
          s.cd = hit ? 0.6 : 0.12;
        } else if (T === 'wire' || T === 'spikes') {
          const half = s.w / 2;
          let wear = 0;
          for (let i = 0; i < zs.length; i++) {
            const z = zs[i]; if (z.dead) continue;
            if (Math.abs(z.x - s.x) < half + z.radius * 0.6 && Math.abs(z.y - s.y) < half + z.radius * 0.6) {
              if (T === 'wire') { z.slowT = 0.2; z.slowMul = this.stat(s, 'slow'); }
              if (!(z.trapT > 0)) {
                z.trapT = T === 'wire' ? 0.5 : 0.7;
                const d = this.stat(s, 'dmg') * (T === 'wire' ? 0.5 : 1);
                z.damage(d, g, Math.random() * 6.283, { knock: 0 });
                wear += T === 'wire' ? 2 : 5;
              }
            }
          }
          if (wear) this.hurt(s, wear, g, true);
        } else if (T === 'mine') {
          for (let i = 0; i < zs.length; i++) {
            const z = zs[i]; if (z.dead) continue;
            if (Math.hypot(z.x - s.x, z.y - s.y) < 12 + z.radius) {
              const r = this.stat(s, 'radius'), d = this.stat(s, 'dmg');
              this.remove(s);
              g.explode(s.x, s.y, r, d, { gib: true }); g.fx.scorch(s.x, s.y, 12);
              break;
            }
          }
        }
      }
      for (let i = 0; i < zs.length; i++) { if (zs[i].trapT > 0) zs[i].trapT -= dt; }
    },

    // ------------------------------------------------------------ zombie targeting
    targetFor(z, g) {
      const ps = g.players;
      let best = null, bd = 100 * 100;
      for (let i = 0; i < ps.length; i++) {
        const q = ps[i]; if (q.dead) continue;
        const d = (q.x - z.x) * (q.x - z.x) + (q.y - z.y) * (q.y - z.y);
        if (d < bd) { bd = d; best = q; }
      }
      return best || (this.core && !this.core.dead ? this.core : g.nearestPlayer(z.x, z.y));
    },

    // ------------------------------------------------------------ multiplayer packing
    pack() { return this.structs.map((s) => [s.id, s.type, s.gx, s.gy, s.rot, s.lvl, Math.ceil(s.hp), s.maxHp, s.spent]); },
    unpack(list) {
      const keep = {};
      list.forEach((r) => {
        let s = this.byId[r[0]];
        if (!s || s.type !== r[1] || s.gx !== r[2] || s.gy !== r[3] || s.rot !== r[4]) {
          if (s) this.remove(s);
          s = this.add(r[1], r[2], r[3], r[4], true, r[0]);
          if (r[1] === 'core') this.core = s;
        }
        s.lvl = r[5]; s.hp = r[6]; s.maxHp = r[7]; s.spent = r[8];
        keep[r[0]] = 1;
      });
      this.structs.slice().forEach((s) => { if (!keep[s.id]) this.remove(s); });
      this.active = true;
    },
    packDirty() {
      const out = [];
      this.dirty.forEach((id) => { const s = this.byId[id]; if (s) out.push([id, Math.ceil(s.hp)]); });
      this.dirty.clear();
      return out;
    },
    applyHp(list) { list.forEach((r) => { const s = this.byId[r[0]]; if (s) { if (r[1] < s.hp) s.flash = 0.1; s.hp = r[1]; } }); },
  };

  ZS.Base = Base;
})();
