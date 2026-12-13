/* BASE DEFENCE survivors: recruitable settlement members who live in the camp and can be given jobs.
   Logic runs on the host / in single player; clients only receive the roster (names, jobs) and positions and draw them.
   Jobs: GOLD (produce a little coin at generators and supply crates) and REPAIR (slowly patch damaged structures
   between waves - never destroyed or badly broken ones, and never back to full health). */
(function () {
  const ZS = window.ZS, Base = ZS.Base, U = ZS.U;
  const CELL = 16, CAMP = Base.CAMP;

  const NAMES = ['Maya', 'Jonas', 'Rosa', 'Dmitri', 'Keiko', 'Tobias', 'Amara', 'Hector', 'Ines', 'Callum', 'Priya', 'Walt', 'Noor', 'Felix', 'Greta', 'Omar', 'Lena', 'Bruno', 'Sasha', 'Ivy'];
  const SKIN = ['#f0c8a0', '#d9a577', '#b27a50', '#8a5a38', '#5e3b24'];
  const HAIR = ['#2a1d12', '#5a3a1c', '#a8742a', '#d8c070', '#8a2a1a', '#c8c8c8', '#101010'];
  const SHIRT = ['#5c6b3a', '#7a6a44', '#4a5a6a', '#6a4a3a', '#6a6a6a', '#3f5f48'];
  const JOBS = { idle: 'IDLE', gold: 'GOLD', repair: 'REPAIR' };

  const CFG = {
    MAX: 6, COST: [60, 110, 170, 240, 320, 410],
    UPKEEP: 4,            // rations per survivor, taken from every wave-clear bonus
    GOLD_RATE: 0.2,       // coins / second for the first gold worker
    GOLD_EFF: [1, 0.85, 0.7, 0.55, 0.45, 0.4], // each extra gold worker is less productive
    GOLD_CAP: (wave) => 30 + wave * 10, // most coins survivors can make between two wave starts
    REPAIR_RATE: 6,       // hp / second per repair worker
    REPAIR_MIN: 0.3,      // structures below 30% are too broken for a quick patch
    REPAIR_MAX: 0.85,     // crews never take a structure past 85%: the rest is on the players
    SPEED: 34,
  };

  const S = {
    CFG, JOBS, list: [], nextId: 1, goldAcc: 0, goldMade: 0, payIdx: 0, stations: [], seen: 0,

    reset() { this.list = []; this.nextId = 1; this.goldAcc = 0; this.goldMade = 0; this.payIdx = 0; this.stations = []; },
    byId(id) { return this.list.find((s) => s.id === id) || null; },
    count() { return this.list.length; },
    nextCost() { return this.list.length >= CFG.MAX ? 0 : CFG.COST[this.list.length]; },
    upkeep() { return this.list.length * CFG.UPKEEP; },
    jobCount(j) { return this.list.filter((s) => s.job === j).length; },
    goldRate() { let r = 0; for (let i = 0; i < this.jobCount('gold'); i++) r += CFG.GOLD_RATE * CFG.GOLD_EFF[i]; return r; },
    goldCap(g) { return CFG.GOLD_CAP(g.wave || 0); },

    // ---------------------------------------------------------------- placement helpers
    blocked(x, y, r) {
      if (x < CAMP.x + 24 || x > CAMP.x + CAMP.w - 24 || y < CAMP.y + 24 || y > CAMP.y + CAMP.h - 24) return true;
      for (let i = 0; i < Base.statics.length; i++) {
        const s = Base.statics[i];
        if (x > s.x - r && x < s.x + s.w + r && y > s.y - r && y < s.y + s.h + r) return true;
      }
      const o = [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]];
      for (let i = 0; i < o.length; i++) { const c = Base.at(x + o[i][0], y + o[i][1]); if (c && c.solid && !c.gate) return true; }
      return false;
    },
    freeNear(x, y, spread) {
      for (let i = 0; i < 24; i++) { const px = x + U.rand(-spread, spread), py = y + U.rand(-spread, spread); if (!this.blocked(px, py, 6)) return { x: px, y: py }; }
      return null;
    },
    buildStations() {
      this.stations = [];
      Base.statics.forEach((s) => {
        if (s.kind !== 'generator' && s.kind !== 'crate') return;
        const spots = [[s.x + s.w / 2, s.y - 8], [s.x + s.w / 2, s.y + s.h + 8], [s.x - 8, s.y + s.h / 2], [s.x + s.w + 8, s.y + s.h / 2]];
        for (let i = 0; i < spots.length; i++) if (!this.blocked(spots[i][0], spots[i][1], 5)) { this.stations.push({ x: spots[i][0], y: spots[i][1], kind: s.kind, face: spots[i][0] < s.x ? 1 : -1, ox: s.x + s.w / 2, oy: s.y + s.h / 2 }); return; }
      });
      // spread: generators first so workers visibly tend them
      this.stations.sort((a, b) => (a.kind === 'generator' ? 0 : 1) - (b.kind === 'generator' ? 0 : 1));
    },
    coverPoint(i) {
      const c = Base.core;
      if (!c) return { x: CAMP.x + CAMP.w / 2, y: CAMP.y + CAMP.h / 2 };
      const p = { x: c.x + ((i % 6) - 2.5) * 11, y: c.y + c.h / 2 + 9 + Math.floor(i / 6) * 9 };
      return this.blocked(p.x, p.y, 4) ? (this.freeNear(c.x, c.y + c.h / 2 + 12, 30) || p) : p;
    },

    // ---------------------------------------------------------------- recruitment / jobs (host / single player)
    recruit(g, p) {
      if (this.list.length >= CFG.MAX) return { ok: false, err: 'The camp is full (' + CFG.MAX + ' survivors)' };
      const cost = this.nextCost();
      if (p.coins < cost) return { ok: false, err: 'Not enough coins' };
      p.coins -= cost;
      const used = this.list.map((s) => s.name);
      const pool = NAMES.filter((n) => used.indexOf(n) < 0);
      const name = U.pick(pool.length ? pool : NAMES);
      const pos = this.coverPoint(this.list.length);
      const s = this.make(this.nextId++, name, { skin: U.randInt(0, SKIN.length - 1), hair: U.randInt(0, HAIR.length - 1), shirt: U.randInt(0, SHIRT.length - 1), hat: U.randInt(0, 3) }, pos.x, pos.y);
      s.by = p.name || 'You';
      this.list.push(s);
      Base.rev++;
      g.fx.ring(s.x, s.y, 12, '#6aff9a'); ZS.Audio.play('buy');
      ZS.UI.toast(name + ' joined the camp', null, 2000);
      return { ok: true, id: s.id };
    },
    // `exp` is the job the requesting player saw. If somebody else changed it meanwhile the request is refused,
    // so two players can never both "win" the same survivor.
    setJob(g, p, id, job, exp) {
      const s = this.byId(id);
      if (!s) return { ok: false, err: 'Survivor not found' };
      if (!JOBS[job]) return { ok: false, err: 'Unknown job' };
      if (exp && exp !== s.job) return { ok: false, err: s.name + ' was just reassigned by ' + (s.by || 'someone') };
      if (s.lockT > 0 && s.by && s.by !== (p.name || 'You')) return { ok: false, err: s.by + ' is already giving ' + s.name + ' orders' };
      if (s.job === job) return { ok: true };
      s.job = job; s.by = p.name || 'You'; s.lockT = 1.2; s.tid = 0; s.wait = 0; s.st = 0;
      Base.rev++;
      ZS.Audio.play('click');
      return { ok: true };
    },

    // Sends a survivor away (no refund). Anyone can do it; a second player asking for the same one is told they are gone.
    dismiss(g, p, id) {
      const s = this.byId(id);
      if (!s) return { ok: false, err: 'That survivor has already left' };
      this.list = this.list.filter((q) => q !== s);
      Base.rev++;
      g.fx.dust(s.x, s.y, 6); ZS.Audio.play('slam');
      ZS.UI.toast(s.name + ' was sent away by ' + (p.name || 'you'), null, 2200);
      return { ok: true };
    },

    make(id, name, look, x, y) {
      return { id, name, look, job: 'idle', by: '', lockT: 0, x, y, tx: x, ty: y, st: 0, face: 1, anim: Math.random() * 6, wait: U.rand(0.5, 2), tid: 0, stuck: 0, lx: x, ly: y, bad: {}, station: -1, hitT: 0, swing: 0 };
    },

    // ---------------------------------------------------------------- simulation (host / single player)
    update(g, dt) {
      if (!this.stations.length) this.buildStations();
      const danger = g.waveState === 'active';
      let goldIdx = 0, repairTargets = {};
      const goldWorkers = [];
      this.list.forEach((s) => {
        s.lockT = Math.max(0, s.lockT - dt);
        for (const k in s.bad) { s.bad[k] -= dt; if (s.bad[k] <= 0) delete s.bad[k]; }
        if (danger) { this.doCover(s, dt); return; }
        if (s.job === 'gold') { s.station = goldIdx++; this.doGold(s, dt, goldWorkers); }
        else if (s.job === 'repair') this.doRepair(s, g, dt, repairTargets);
        else this.doIdle(s, dt);
        this.move(s, dt);
      });
      if (danger) { this.list.forEach((s) => this.move(s, dt)); return; }
      // gold: gradual, diminishing, capped per wave
      if (goldWorkers.length) {
        let r = 0; goldWorkers.forEach((w, i) => { r += CFG.GOLD_RATE * CFG.GOLD_EFF[Math.min(i, CFG.GOLD_EFF.length - 1)]; });
        this.goldAcc += r * dt;
        while (this.goldAcc >= 1) {
          this.goldAcc -= 1;
          if (this.goldMade >= this.goldCap(g)) { this.goldAcc = 0; break; }
          const ps = g.players; if (!ps.length) break;
          const p = ps[this.payIdx++ % ps.length];
          p.coins += 1; this.goldMade++;
          if (p === g.player) g.stats.coinsEarned += 1;
          const w = goldWorkers[this.payIdx % goldWorkers.length];
          g.fx.burst(w.x, w.y - 8, 3, '#ffd84a');
        }
      }
    },
    onWaveStart() { this.goldMade = 0; this.goldAcc = 0; },

    goto(s, x, y) { s.tx = x; s.ty = y; s.st = 1; },
    arrived(s) { return Math.hypot(s.tx - s.x, s.ty - s.y) < 2.5; },
    doCover(s, dt) {
      if (s.st !== 3) { const c = this.coverPoint(this.list.indexOf(s)); this.goto(s, c.x, c.y); s.tid = 0; }
      if (this.arrived(s)) s.st = 3;
    },
    doIdle(s, dt) {
      s.tid = 0;
      if (s.st === 3) s.st = 0;
      if (s.st === 1) { if (this.arrived(s)) { s.st = 0; s.wait = U.rand(2, 6); } return; }
      s.wait -= dt;
      if (s.wait <= 0) { const p = this.freeNear(s.x, s.y, 70); if (p) this.goto(s, p.x, p.y); else s.wait = 1; }
    },
    doGold(s, dt, workers) {
      s.tid = 0;
      const st = this.stations[s.station % Math.max(1, this.stations.length)];
      if (!st) return this.doIdle(s, dt);
      if (s.st === 2 && Math.hypot(st.x - s.x, st.y - s.y) < 4) { s.face = st.face; workers.push(s); s.swing += dt; return; }
      if (s.st !== 1 || Math.hypot(s.tx - st.x, s.ty - st.y) > 1) this.goto(s, st.x, st.y);
      if (this.arrived(s)) { s.st = 2; s.x = st.x; s.y = st.y; s.face = st.face; workers.push(s); }
    },
    doRepair(s, g, dt, taken) {
      let t = s.tid ? Base.byId[s.tid] : null;
      const ok = (o) => o && !o.dead && o.type !== 'mine' && o.hp < o.maxHp * CFG.REPAIR_MAX && o.hp >= o.maxHp * CFG.REPAIR_MIN;
      if (t && !ok(t)) { t = null; s.tid = 0; }
      if (!t) {
        let best = null, bf = 9;
        for (let i = 0; i < Base.structs.length; i++) {
          const o = Base.structs[i];
          if (!ok(o) || s.bad[o.id] || taken[o.id]) continue;
          const f = o.hp / o.maxHp; if (f < bf && this.standSpot(o)) { bf = f; best = o; }
        }
        if (!best) { for (let i = 0; i < Base.structs.length; i++) { const o = Base.structs[i]; if (ok(o) && !s.bad[o.id] && this.standSpot(o)) { best = o; break; } } } // help on the same one
        if (best) { t = best; s.tid = best.id; const sp = this.standSpot(best, s); this.goto(s, sp.x, sp.y); s.stand = sp; }
      }
      if (!t) return this.doIdle(s, dt);
      taken[t.id] = 1;
      if (s.st === 2 || this.arrived(s)) {
        s.st = 2; s.face = t.x >= s.x ? 1 : -1; s.swing += dt;
        const before = t.hp;
        t.hp = Math.min(t.maxHp * CFG.REPAIR_MAX, t.hp + CFG.REPAIR_RATE * dt * (t.type === 'core' ? 3 : 1));
        if (t.hp !== before) Base.dirty.add(t.id);
        s.hitT -= dt;
        if (s.hitT <= 0) { s.hitT = 0.45; g.fx.spark(t.x + U.rand(-4, 4), t.y + U.rand(-4, 4), 0, -1, 2, '#ffe9a0'); }
      } else if (s.stuck > 1.5) { s.bad[t.id] = 25; s.tid = 0; s.st = 0; s.stuck = 0; }
    },
    standSpot(o, from) {
      const hw = o.w / 2 + 8, hh = o.h / 2 + 8;
      const c = [[o.x - hw, o.y], [o.x + hw, o.y], [o.x, o.y - hh], [o.x, o.y + hh]];
      let best = null, bd = 1e9;
      for (let i = 0; i < c.length; i++) {
        if (this.blocked(c[i][0], c[i][1], 5)) continue;
        const d = from ? Math.hypot(c[i][0] - from.x, c[i][1] - from.y) : 0;
        if (d < bd) { bd = d; best = { x: c[i][0], y: c[i][1] }; }
      }
      return best;
    },
    move(s, dt) {
      if (s.st !== 1) { s.anim += dt * 2; s.stuck = 0; return; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
      if (d < 2.5) { s.st = s.job === 'idle' ? 0 : s.st; return; }
      const v = Math.min(d, CFG.SPEED * dt);
      s.x += dx / d * v; s.y += dy / d * v; s.face = dx >= 0 ? 1 : -1; s.anim += dt * 9;
      s.radius = 5; ZS.World.collide(s);
      if (Math.hypot(s.x - s.lx, s.y - s.ly) < 0.5 * dt * CFG.SPEED) s.stuck += dt; else { s.stuck = 0; }
      s.lx = s.x; s.ly = s.y;
      if (s.stuck > 1.2 && s.job !== 'repair') { s.st = 0; s.wait = 0.3; s.stuck = 0; }
    },

    // ---------------------------------------------------------------- multiplayer
    packFull() { return { l: this.list.map((s) => [s.id, s.name, s.look.skin, s.look.hair, s.look.shirt, s.look.hat, s.job, s.by]), gm: this.goldMade }; },
    unpackFull(d) {
      if (!d) return;
      const keep = {};
      d.l.forEach((r) => {
        let s = this.byId(r[0]);
        if (!s) { s = this.make(r[0], r[1], { skin: r[2], hair: r[3], shirt: r[4], hat: r[5] }, 0, 0); s.fresh = true; this.list.push(s); }
        s.job = r[6]; s.by = r[7]; keep[r[0]] = 1;
      });
      this.list = this.list.filter((s) => keep[s.id]);
      this.goldMade = d.gm | 0;
    },
    packPos() { return this.list.map((s) => [s.id, Math.round(s.x * 10) / 10, Math.round(s.y * 10) / 10, s.st, s.face, s.tid]); },
    applyPos(arr) {
      arr.forEach((r) => {
        const s = this.byId(r[0]); if (!s) return;
        if (s.fresh) { s.x = r[1]; s.y = r[2]; s.fresh = false; }
        s.tx = r[1]; s.ty = r[2]; s.st = r[3]; s.face = r[4]; s.tid = r[5];
      });
    },
    // client: glide towards the host's position
    clientStep(dt) {
      this.list.forEach((s) => {
        const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
        if (d > 60) { s.x = s.tx; s.y = s.ty; } else { const k = Math.min(1, dt * 10); s.x += dx * k; s.y += dy * k; }
        s.anim += dt * (d > 0.6 ? 9 : 2); if (s.st === 2) s.swing += dt;
      });
    },

    // human readable status for the management panel
    status(s) {
      if (ZS.Game.waveState === 'active') return 'Sheltering at the command building';
      if (s.job === 'gold') return s.st === 2 ? 'Working: producing gold' : 'Heading to a work station';
      if (s.job === 'repair') {
        const t = s.tid ? Base.byId[s.tid] : null;
        if (t) return (s.st === 2 ? 'Repairing ' : 'Heading to ') + Base.TYPES[t.type].short.toLowerCase() + ' (' + Math.round(t.hp / t.maxHp * 10) * 10 + '%)';
        return 'Nothing to repair right now';
      }
      return s.st === 1 ? 'Wandering the camp' : 'Resting';
    },
  };

  // ------------------------------------------------------------------ drawing
  S.draw = function (ctx, camX, camY, g, t) {
    const dt = Math.min(0.1, Math.max(0, t - (this.lastT || t))); this.lastT = t;
    if (g.mp && g.mp.role === 'client') this.clientStep(dt);
    if (!this.list.length) return;
    const near = g.player ? g.player : null;
    const order = this.list.slice().sort((a, b) => a.y - b.y);
    order.forEach((s) => {
      const x = Math.round(s.x - camX), y = Math.round(s.y - camY);
      if (x < -12 || y < -16 || x > g.vw + 12 || y > g.vh + 16) return;
      const L = s.look, skin = SKIN[L.skin % SKIN.length], hair = HAIR[L.hair % HAIR.length], shirt = SHIRT[L.shirt % SHIRT.length];
      const walking = s.st === 1, working = s.st === 2, cover = s.st === 3;
      const ph = Math.sin(s.anim), bob = walking ? Math.abs(ph) * 1 : working && s.job === 'gold' ? Math.abs(Math.sin(s.swing * 6)) * 1 : 0;
      const crouch = cover ? 3 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 4, y + 1, 9, 2);
      // legs
      const lo = walking ? Math.round(ph * 2) : 0;
      ctx.fillStyle = '#2d3138';
      ctx.fillRect(x - 3, y - 4 + crouch - 0, 2, 5 - crouch + Math.max(0, lo)); ctx.fillRect(x + 1, y - 4 + crouch, 2, 5 - crouch + Math.max(0, -lo));
      ctx.fillStyle = '#15171a'; ctx.fillRect(x - 3, y + 0, 2, 1); ctx.fillRect(x + 1, y + 0, 2, 1);
      // body
      const by = y - 10 + crouch - Math.round(bob);
      ctx.fillStyle = shirt; ctx.fillRect(x - 3, by, 7, 7 - crouch);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 3, by + 5 - crouch, 7, 1);
      ctx.fillStyle = '#c9c28a'; ctx.fillRect(x - 3, by + 3 - Math.floor(crouch / 2), 7, 1); // belt / webbing
      // head
      ctx.fillStyle = skin; ctx.fillRect(x - 2, by - 5, 5, 5);
      ctx.fillStyle = '#111'; ctx.fillRect(x + (s.face > 0 ? 1 : -1), by - 3, 1, 1);
      if (L.hat === 0) { ctx.fillStyle = '#4a5a3a'; ctx.fillRect(x - 3, by - 7, 7, 3); ctx.fillStyle = '#374428'; ctx.fillRect(x - 3, by - 5, 7, 1); } // helmet
      else if (L.hat === 1) { ctx.fillStyle = '#7a2a22'; ctx.fillRect(x - 2, by - 6, 5, 2); ctx.fillRect(x + (s.face > 0 ? -3 : 3), by - 5, 1, 2); } // bandana
      else { ctx.fillStyle = hair; ctx.fillRect(x - 2, by - 6, 5, 2); ctx.fillRect(x + (s.face > 0 ? -2 : 2), by - 5, 1, 3); if (L.hat === 3) ctx.fillRect(x - 3, by - 5, 1, 3); }
      // arms and tools
      const ax = s.face > 0 ? x + 3 : x - 4;
      if (working && s.job === 'repair') {
        const sw = Math.sin(s.swing * 12), up = sw > 0;
        ctx.fillStyle = shirt; ctx.fillRect(ax, by + 1 - (up ? 2 : 0), 2, 3); ctx.fillStyle = skin; ctx.fillRect(ax, by + 3 - (up ? 3 : 0), 2, 1);
        ctx.fillStyle = '#8a8f98'; ctx.fillRect(ax + (s.face > 0 ? 1 : -2), by - (up ? 3 : 0), 3, 2); ctx.fillStyle = '#6a4a28'; ctx.fillRect(ax + (s.face > 0 ? 1 : 0), by + 1 - (up ? 3 : 0), 1, 3);
      } else if (working && s.job === 'gold') {
        ctx.fillStyle = shirt; ctx.fillRect(x - 4, by + 1, 2, 3); ctx.fillRect(x + 3, by + 1, 2, 3);
        const k = Math.sin(s.swing * 8) > 0;
        ctx.fillStyle = k ? '#ffd84a' : '#c9a02e'; ctx.fillRect(x + (s.face > 0 ? 4 : -7), by + 2 + (k ? 0 : 1), 3, 2); // handling supplies
        if (Math.floor(s.swing * 3) % 4 === 0) { ctx.fillStyle = '#6ad0ff'; ctx.fillRect(x + s.face * 7, by - 2, 1, 1); } // spark from the generator
      } else {
        const sw = walking ? Math.round(ph * 2) : 0;
        ctx.fillStyle = shirt; ctx.fillRect(x - 4, by + 1 + sw, 2, 4 - crouch); ctx.fillRect(x + 3, by + 1 - sw, 2, 4 - crouch);
      }
      // job badge
      if (s.job !== 'idle') { ctx.fillStyle = s.job === 'gold' ? '#ffd84a' : '#6aff9a'; ctx.fillRect(x - 1, by - 9, 3, 3); ctx.fillStyle = '#000'; ctx.fillRect(x, by - 8, 1, 1); }
      // name tag when the player is close or building
      const showName = g.buildOn || (near && Math.hypot(near.x - s.x, near.y - s.y) < 46);
      if (showName) {
        ctx.font = '6px monospace'; ctx.textAlign = 'center';
        ctx.fillStyle = '#000'; ctx.fillText(s.name, x + 1, by - 11); ctx.fillStyle = '#e8f0d8'; ctx.fillText(s.name, x, by - 12);
      }
    });
  };

  ZS.Survivors = S;
  // keep a clean roster whenever the base is (re)started or cleared
  const begin = Base.begin, clear = Base.clear;
  Base.begin = function (g) { begin.call(this, g); S.reset(); S.buildStations(); };
  Base.clear = function () { clear.call(this); S.reset(); };
})();
