/* Core game logic: state machine, waves, combat, pickups, shop actions. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U, World = ZS.World;

  const Game = {
    state: 'menu', // menu | playing | paused | shop | dying | gameover
    canvas: null, ctx: null, vw: 480, vh: C.VIEW_H,
    cam: { x: 0, y: 0, fx: 0, fy: 0 }, shake: 0, hurtFlash: 0, menuT: 0,
    player: null, zombies: [], bullets: [], pickups: [], spits: [], grenades: [], fx: new ZS.Effects(),
    build: U.store.get('zs2d_build', 'medium'),
    coins: 0, score: 0, wave: 0, stats: null,
    waveState: 'prep', prepT: 0, clearT: 0, spawnQueue: [], spawnTimer: 0, spawnInterval: 1, maxAlive: 15, deathT: 0,
    mode: 'survival', sandbox: false, story: false, buildOn: false, mapId: U.store.get('zs2d_map', 'forest'), surMap: 'forest', mods: { hp: 1, speed: 1, dmg: 1, count: 1, interval: 1, alive: 0, coins: 1, score: 1 },
    mines: [], floorTimer: 0, pkId: 0, mp: null, shopT: 0,
    bests: (function () {
      let b = U.store.get('zs2d_best2', null);
      if (!b) { b = {}; const old = U.store.get('zs2d_best', null); if (old) b.forest = old; }
      return b;
    })(),
    bestFor(id) { return this.bests[id || this.mapId] || { score: 0, wave: 0 }; },

    init(canvas) {
      if (!ZS.MAP_ORDER.includes(this.mapId)) this.mapId = 'forest';
      this.surMap = this.mapId;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.resetStats();
    },

    resize() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      this.vh = C.VIEW_H;
      this.vw = U.clamp(Math.ceil(this.vh * aspect), 320, 1000);
      this.canvas.width = this.vw; this.canvas.height = this.vh;
      this.ctx.imageSmoothingEnabled = false;
    },

    resetStats() {
      const byType = {}; Object.keys(C.ZOMBIES).forEach((k) => (byType[k] = 0));
      this.stats = { kills: 0, shots: 0, hits: 0, coinsEarned: 0, time: 0, byType, bosses: 0, special: 0 };
    },

    // All players in the match (just the local one in single player).
    players: [],
    get coins() { return this.player ? this.player.coins : 0; },
    set coins(v) { if (this.player) this.player.coins = v; },
    nearestPlayer(x, y) {
      let best = this.player, bd = Infinity;
      for (let i = 0; i < this.players.length; i++) {
        const q = this.players[i];
        if (q.dead) continue;
        let d = (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y);
        if (ZS.SmartAI !== false && this.players.length > 1 && q.hp < q.maxHp * 0.35) d *= 0.45; // go for the wounded teammate
        if (d < bd) { bd = d; best = q; }
      }
      return best;
    },
    alivePlayers() { return this.players.filter((q) => !q.dead); },

    mouseWorldX() { return this.cam.x + ZS.Input.mouse.x; },
    mouseWorldY() { return this.cam.y + ZS.Input.mouse.y; },
    addShake(n) { this.shake = Math.min(6, this.shake + n * (ZS.Settings ? ZS.Settings.v.shake / 100 : 1)); },

    // ---------- Flow ----------
    // Survival map picker. Always Survival: the mode is chosen explicitly by the caller (see playAgain).
    openMapSelect() {
      if (this.mp) { ZS.MP.backToLobby(); return; }
      this.mode = 'survival'; ZS.UI.baseFlow = false; this.daily = null;
      if (this.mapId === 'base' || ZS.MAPS[this.mapId].story) this.setMap(this.surMap);
      this.state = 'menu'; ZS.UI.showMaps();
    },
    // Game-over "play again": stays in whichever mode was just played.
    playAgain() {
      if (this.mp) { ZS.MP.backToLobby(); return; }
      if (this.mode === 'base') { ZS.UI.startBaseFlow(); return; }
      this.openMapSelect();
    },
    openBuildSelect() { this.state = 'menu'; ZS.UI.showBuilds(); },
    setMap(id) {
      if (!ZS.MAPS[id]) id = 'forest';
      this.mapId = id;
      if (id !== 'base' && !ZS.MAPS[id].story) { this.surMap = id; U.store.set('zs2d_map', id); }
      World.use(id);
      this.mods = Object.assign({ hp: 1, speed: 1, dmg: 1, count: 1, interval: 1, alive: 0, coins: 1, score: 1 }, World.map.mods);
      document.body.classList.remove('map-forest', 'map-town', 'map-waste', 'map-frost', 'map-farm', 'map-metro');
      document.body.classList.add(World.map.bodyClass);
    },

    newGame(build, mapId, mp) {
      this.setMap(mapId || this.mapId);
      if (build && C.BUILDS[build]) { this.build = build; U.store.set('zs2d_build', build); }
      if (!C.BUILDS[this.build]) this.build = 'medium';
      this.mode = this.mapId === 'base' ? 'base' : 'survival'; this.buildOn = false;
      this.sandbox = !!(ZS.UI.sandboxFlow && !mp && this.mode === 'survival');
      this.story = !!(ZS.StoryMode.pending && !mp && this.mode === 'survival'); if (!this.story) ZS.StoryMode.pending = null;
      if (mp || this.mode === 'base') this.daily = null;
      if (this.daily) ZS.Daily.apply(this);
      this.diff = this.mode === 'base' ? ((mp && mp.diff) || ZS.Events.diff) : 'normal';
      if (this.mode === 'base') ZS.Events.applyDiff(this);
      this.player = new ZS.Player(World.spawn.x, World.spawn.y, this.build);
      if (this.daily) ZS.Daily.afterPlayer(this);
      this.ldStart = ''; if (!this.story) ZS.Loadout.applyStart(this, this.player); ZS.Online.runStart();
      this.players = [this.player]; this.mp = null; this.shopT = 0;
      if (mp) ZS.MP.setupPlayers(this, mp);
      this.zombies = []; this.bullets = []; this.pickups = []; this.spits = []; this.grenades = []; this.mines = []; this.traps = []; if (this.clearReplay) this.clearReplay(); ZS.Weather.reset(); this.shocks = []; ZS.MapBoss.reset(this); this.bossType = null; this.bossT = 0; this.fx.clear();
      ZS.WaveEvents.reset(this); this.coins = this.mode === 'base' ? ZS.Events.startCoins(this) : 0; this.score = 0; this.wave = 0; this.shake = 0; this.hurtFlash = 0;
      if (this.mode === 'base') this.players.forEach((q) => { q.coins = ZS.Events.startCoins(this); });
      this.resetStats();
      if (this.mode === 'base') { if (this.mp && this.mp.role === 'client') { ZS.Base.clear(); ZS.Base.active = true; } else ZS.Base.begin(this); } else ZS.Base.clear();
      ZS.Input.reset();
      this.cam.fx = this.player.x - this.vw / 2; this.cam.fy = this.player.y - this.vh / 2;
      ZS.Ach.newMatch(); ZS.UI.clearFeed();
      this.state = 'playing';
      if (this.story) ZS.StoryMode.begin(this);
      else if (this.sandbox) ZS.Sandbox.begin(this);
      else if (this.mode !== 'base' && !(this.mp && this.mp.role === 'client')) this.startWave(1);
      ZS.UI.show(null);
      ZS.UI.setupAbilities();
      if (this.mode === 'base') { this.prepT = ZS.Events.prepTime(this); if (this.waveState === 'build') this.prepT = ZS.Events.prepTime(this); }
      if (this.mode === 'base' && ZS.Tutorial) ZS.Tutorial.maybeStart();
    },

    startWave(n) {
      this.wave = n;
      const M = this.mods;
      this.bossType = this.mode !== 'base' ? C.bossFor(n, this.mapId) : null; this.bossT = this.bossType ? 5 : 0;
      const total = Math.round((6 + n * 3.5 + n * n * 0.25) * M.count * (this.bossType ? 0.65 : 1));
      const q = [];
      for (let i = 0; i < total; i++) q.push(this.pickType(n));
      { let sc = 0; const cap = 1 + Math.floor(n / 15); for (let i = 0; i < q.length; i++) if (q[i] === 'screamer' && ++sc > cap) q[i] = 'walker'; }
      if (n % 5 === 0) for (let i = 0; i < Math.floor(n / 5) + 1; i++) q.push('brute');
      // Shuffle so brutes arrive throughout the wave.
      for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
      this.spawnQueue = q;
      this.spawnInterval = Math.max(0.2, (1.1 - n * 0.06) * M.interval);
      this.maxAlive = Math.min(75, 14 + n * 3 + M.alive);
      this.spawnTimer = 0;
      this.waveState = 'prep'; this.prepT = 2.2;

      // Free pistol resupply and loot in houses.
      this.players.forEach((p, i) => {
        p.reserve.pistol = Math.min(C.WEAPONS.pistol.maxReserve, p.reserve.pistol + 24);
        if (p.dead) { // teammates revive at the start of the next wave
          p.dead = false; p.hp = Math.ceil(p.maxHp * 0.5); p.invuln = 2; p.regenDelay = 3;
          p.x = World.spawn.x + (i % 2) * 14 - 7; p.y = World.spawn.y + Math.floor(i / 2) * 14;
        }
      });
      this.spawnHouseLoot();
      this.spawnFloorItems();
      const bossName = this.bossType ? C.ZOMBIES[this.bossType].name : '';
      const intro = { 2: 'Runners appear - fast but fragile', 3: 'Crawlers appear - small and quick', 4: 'Bloaters appear - they explode when killed', 5: 'Spitters appear - they spit acid from range', 7: 'Leapers appear - they pounce, dodge sideways', 9: 'Riot zombies appear - shoot them in the back', 12: 'Screamers appear - kill them first' };
      const wxLine = ZS.Weather.roll(this, n);
      const evLine = ZS.WaveEvents.roll(this, n);
      ZS.UI.banner(evLine ? 'WAVE ' + n + ' - ' + evLine.split(':')[0] : 'WAVE ' + n, evLine ? evLine.split(': ')[1] : (this.bossType ? 'BOSS WAVE: ' + bossName.toUpperCase() + ' is coming' : n % 5 === 0 ? 'Brutes incoming!' : (intro[n] || total + ' zombies approaching')) + (wxLine ? ' - ' + wxLine : ''));
      ZS.Audio.play('wave');
    },

    pickType(n) {
      const r = Math.random();
      const table = [
        ...(this.mode === 'base' ? [] : [['screamer', n >= 12 ? Math.min(0.02 + 0.005 * (n - 12), 0.04) : 0], ['riot', n >= 9 ? Math.min(0.03 + 0.01 * (n - 9), 0.07) : 0], ['leaper', n >= 7 ? Math.min(0.04 + 0.01 * (n - 7), 0.08) : 0]]),
        ['brute', n >= 4 ? Math.min(0.04 + 0.012 * (n - 4), 0.14) : 0],
        ['spitter', n >= 5 ? Math.min(0.06 + 0.015 * (n - 5), 0.14) : 0],
        ['bloater', n >= 4 ? Math.min(0.05 + 0.015 * (n - 4), 0.12) : 0],
        ['crawler', n >= 3 ? Math.min(0.08 + 0.02 * (n - 3), 0.2) : 0],
        ['runner', n >= 2 ? Math.min(0.12 + 0.03 * (n - 2), 0.3) : 0],
      ];
      let t = 0;
      for (let i = 0; i < table.length; i++) { t += table[i][1]; if (r < t) return table[i][0]; }
      return 'walker';
    },

    spawnHouseLoot() {
      const houses = World.houses.slice().sort(() => Math.random() - 0.5).slice(0, 4);
      houses.forEach((h) => {
        if (this.pickups.some((pk) => pk.house === h)) return;
        const x = h.x + h.w / 2 + U.rand(-10, 10), y = h.y + h.h / 2 + U.rand(-6, 6);
        const r = Math.random();
        if (r < 0.14) this.addPickup('grenade', x, y, { house: h, life: 999 });
        else if (r < 0.24) this.addPickup('mine', x, y, { house: h, life: 999 });
        else if (r < 0.46) { for (let i = 0; i < 3; i++) this.addPickup('coin', x + i * 5 - 5, y, { v: 6 + this.wave, house: h, life: 999 }); }
        else if (r < 0.78) this.addPickup('ammo', x, y, { w: this.randomOwnedWeapon(), house: h, life: 999 });
        else this.addPickup('health', x, y, { v: 30, house: h, life: 999 });
      });
    },

    // Grenades and mines lying around the map: a couple per wave, outside houses.
    spawnFloorItems() {
      const n = 2 + Math.floor(Math.random() * 2) + (World.map.mods.count > 1.2 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < 40; i++) {
          const x = U.rand(30, World.w - 30), y = U.rand(30, World.h - 30);
          if (World.inHouse(x, y, 4) || !World.isFree(x, y, 8)) continue;
          if (this.players.some((q) => Math.hypot(x - q.x, y - q.y) < 40)) continue;
          this.addPickup(Math.random() < 0.55 ? 'grenade' : 'mine', x, y, { life: 999, vx: 0, vy: 0, floor: true });
          break;
        }
      }
    },

    randomOwnedWeapon() {
      const src = this.players[Math.floor(Math.random() * this.players.length)] || this.player;
      const owned = src.weaponList().filter((k) => src.owned[k] && !C.WEAPONS[k].heat && !C.WEAPONS[k].flame);
      return U.pick(owned);
    },

    addPickup(type, x, y, o) {
      this.pickups.push(Object.assign({ id: ++this.pkId, type, x, y, v: 1, w: 'pistol', life: 30, bob: U.rand(0, 6), vx: U.rand(-25, 25), vy: U.rand(-25, 25), spd: 0 }, o));
    },

    togglePause() {
      if (this.mp) { // online: the match cannot be paused, the menu just opens over it
        if (ZS.UI.current === 'pause') ZS.UI.show(null); else { ZS.Input.reset(); ZS.UI.show('pause'); }
        return;
      }
      if (this.state === 'playing') { this.state = 'paused'; ZS.Input.reset(); ZS.UI.show('pause'); }
      else if (this.state === 'paused') this.resume();
    },
    resume() { if (this.state !== 'paused') return; this.state = 'playing'; ZS.Input.reset(); ZS.UI.show(null); },
    toMenu() { if (!this.sandbox && !this.story) ZS.Ach.matchEnd(this); if (this.mp) { ZS.MP.leaveMatch(); return; } this.buildOn = false; this.mode = 'survival'; if (this.sandbox) ZS.Sandbox.end(); this.sandbox = false; if (this.story) { ZS.StoryMode.end(); this.story = false; } ZS.UI.baseFlow = false; ZS.UI.sandboxFlow = false; this.daily = null; if (this.mapId === 'base' || ZS.MAPS[this.mapId].story) this.setMap(this.surMap); this.state = 'menu'; ZS.Input.reset(); ZS.UI.show('menu'); },

    openShop() {
      this.shopT = 60;
      this.state = 'shop'; ZS.Input.reset();
      ZS.UI.showShop();
      ZS.Audio.play('clear');
    },
    closeShopAndStart() {
      if (this.mode === 'base') { ZS.UI.closeArmoury(); return; }
      if (this.state !== 'shop' || (this.mp && this.mp.role === 'client')) return;
      this.state = 'playing'; ZS.Input.reset();
      ZS.UI.show(null);
      this.startWave(this.wave + 1);
    },

    gameOver() {
      this.state = 'dying'; this.deathT = 1.4;
      ZS.Audio.play('gameover');
      this.fx.burst(this.player.x, this.player.y, 24, '#a01818');
      this.fx.splat(this.player.x, this.player.y, 9, null);
      this.fx.pool(this.player.x, this.player.y, 10);
      const old = this.bestFor();
      const newBest = this.mode !== 'base' && !this.daily && this.score > old.score;
      if (this.mode !== 'base' && !this.daily && (newBest || this.wave > old.wave)) {
        this.bests[this.mapId] = { score: Math.max(this.score, old.score), wave: Math.max(this.wave, old.wave) };
        U.store.set('zs2d_best2', this.bests);
      }
      this.newBest = newBest;
    },

    // ---------- Shop ----------
    upgradeCost(u) { return u.base + u.step * this.player.up[u.id]; },

    buy(kind, id) {
      if (this.mp && this.mp.role === 'client') { ZS.MP.sendR(ZS.MP.hostPeer(), { t: 'buy', kind, id }); return true; }
      return this.buyFor(this.player, kind, id);
    },

    buyFor(p, kind, id) {
      let cost = 0, ok = false;
      if (kind === 'upgrade') {
        const u = C.UPGRADES.find((x) => x.id === id);
        cost = this.upgradeCost(u);
        if (p.up[id] >= u.max || p.coins < cost) return false;
        p.up[id]++;
        if (id === 'health') { p.maxHp += 25; p.heal(25); }
        ok = true;
      } else if (kind === 'trap') {
        const d = C.TRAPS[id]; if (!d || this.mode === 'base') return false;
        cost = ZS.Roles.trapPrice(p, id);
        if (p.items[id] >= ZS.Roles.trapMax(p, id) || p.coins < cost) return false;
        p.items[id]++; ok = true;
      } else if (kind === 'weapon') {
        const w = C.WEAPONS[id]; cost = w.price;
        if (p.owned[id] || p.coins < cost) return false;
        p.owned[id] = true; p.mag[id] = p.magSize(id); p.reserve[id] = w.startReserve;
        p.setWeapon(id); ok = true;
      } else if (kind === 'ammo') {
        const w = C.WEAPONS[id]; cost = w.ammoPrice;
        if (!w || w.heat) return false;
        if (w.flame) { // fuel refill
          if (!p.owned[id] || p.mag[id] >= p.magSize(id) - 0.5 || p.coins < cost) return false;
          p.mag[id] = p.magSize(id); ok = true;
        } else {
          if (!p.owned[id] || p.reserve[id] >= w.maxReserve || p.coins < cost) return false;
          p.reserve[id] = w.maxReserve; ok = true;
        }
      } else if (kind === 'special') {
        const s = C.SPECIAL[id]; if (!s) return false; cost = s.price;
        if (p.spec[id] >= s.max || p.coins < cost) return false;
        p.spec[id] = Math.min(s.max, p.spec[id] + s.n); ok = true;
      } else if (kind === 'heal') {
        cost = C.HEAL_PRICE;
        if (p.hp >= p.maxHp || p.coins < cost) return false;
        p.hp = p.maxHp; ok = true;
      }
      if (ok) { p.coins -= cost; if (p === this.player) ZS.Audio.play('buy'); }
      return ok;
    },

    // ---------- Update ----------
    update(dt) {
      if (this.state === 'replay') { this.updateReplay(dt); return; }
      if (this.state === 'playing' || this.state === 'dying') this.recordReplay(dt);
      if (this.sandbox && ZS.Sandbox.slow) dt *= 0.3;
      this.hurtFlash = Math.max(0, this.hurtFlash - dt * 1.5);
      this.shake = Math.max(0, this.shake - dt * 14);

      if (this.mp && this.mp.role === 'client') { this.updateClient(dt); return; }
      if (this.state === 'menu') { this.menuT += dt; return; }
      if (this.mp && ZS.UI.current === 'pause') ZS.Input.reset(); // the match keeps running behind the menu
      if (this.mode === 'base' && ZS.Tutorial && ZS.Tutorial.active && !this.mp) { ZS.Input.reset(); this.updateCamera(dt); return; } // tutorial: solo pauses the world
      if (this.mode === 'base' && ZS.UI.current === 'shop') { ZS.Input.reset(); if (!this.mp) return; } // armoury overlay: solo pauses the world
      if (this.state === 'paused' || this.state === 'shop' || this.state === 'gameover') { if (this.mp) this.updateHost(dt); return; }
      if (this.story && ZS.StoryMode.cineOn()) { ZS.Input.reset(); ZS.StoryMode.cineUpdate(this, dt); World.updateRoofs(this.player.x, this.player.y, dt); this.fx.update(dt); this.updateCamera(dt); return; }
      if (this.story && ZS.StoryMode.talking()) { ZS.Input.reset(); this.fx.update(dt); this.updateCamera(dt); return; }

      const p = this.player;
      if (this.state === 'dying') {
        this.fx.update(dt); this.updateZombies(dt); this.updateCamera(dt);
        if (this.mp) this.updateHost(dt);
        this.deathT -= dt;
        if (this.deathT <= 0) { if (this.story) { this.state = 'paused'; ZS.StoryMode.onDeath(this); } else { this.state = 'gameover'; ZS.UI.showGameOver(); } }
        return;
      }

      this.stats.time += dt;
      for (let i = 0; i < this.players.length; i++) { if (!this.players[i].dead) this.players[i].update(dt, this); }
      if (this.mp) { ZS.Coop.updateRevive(this, dt); ZS.Roles.update(this, dt); }
      World.updateRoofs(p.x, p.y, dt);
      if (this.story) ZS.StoryMode.update(this, dt); else if (this.sandbox) ZS.Sandbox.update(this); else if (this.mode === 'base') ZS.Base.update(this, dt); else this.updateWave(dt);
      this.updateZombies(dt);
      this.updateShocks(dt);
      ZS.MapBoss.update(this, dt);
      this.updateBullets(dt);
      this.updateProjectiles(dt);
      this.updateMines(dt);
      this.updateTraps(dt);
      ZS.Weather.update(this, dt);
      ZS.WaveEvents.update(this, dt);
      this.updatePickups(dt);
      this.fx.update(dt);
      this.updateCamera(dt);
      if (this.mp) this.updateHost(dt);
      if (this.mode !== 'base' && !this.sandbox && !(this.story && this.state !== 'playing') && this.players.every((q) => q.dead)) this.gameOver();
    },

    updateWave(dt) {
      if (this.waveState === 'prep') {
        this.prepT -= dt;
        if (this.prepT <= 0) this.waveState = 'active';
        return;
      }
      if (this.waveState === 'active') {
        if (this.bossType) { this.bossT -= dt; if (this.bossT <= 0 && this.spawnBoss()) this.bossType = null; }
        this.spawnTimer -= dt;
        if (this.spawnQueue.length && this.zombies.length < this.maxAlive && this.spawnTimer <= 0) {
          if (this.spawnZombie(this.spawnQueue[this.spawnQueue.length - 1])) this.spawnQueue.pop();
          this.spawnTimer = this.spawnInterval * U.rand(0.7, 1.3);
        }
        if (!this.spawnQueue.length && !this.zombies.length && !this.bossType) {
          this.waveState = 'clear'; this.clearT = 1.8; ZS.Weather.type = 'none'; ZS.WaveEvents.end(this);
          const bonus = Math.round((10 + this.wave * 5) * this.mods.coins);
          this.players.forEach((q) => { q.coins += bonus; }); this.stats.coinsEarned += bonus; this.score += Math.round(this.wave * 50 * this.mods.score);
          ZS.UI.banner('WAVE ' + this.wave + ' CLEARED', '+' + bonus + ' coins bonus');
          ZS.Audio.play('clear');
        }
      } else if (this.waveState === 'clear') {
        this.clearT -= dt;
        if (this.clearT <= 0) this.openShop();
      }
    },

    spawnZombie(type) {
      if (this.mode === 'base') { const pt = ZS.Base.spawnPoint(this); if (!pt) return false; this.zombies.push(new ZS.Zombie(type, pt.x, pt.y, this.wave, this.mods)); return true; }
      const alive = this.alivePlayers();
      const p = alive.length ? alive[Math.floor(Math.random() * alive.length)] : this.player;
      const minD = Math.hypot(this.vw, this.vh) / 2 + 24;
      const tries = C.ZOMBIES[type].boss ? 120 : 30;
      for (let i = 0; i < tries; i++) {
        const a = Math.random() * Math.PI * 2, d = minD + U.rand(0, 90);
        const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
        if (x < 14 || y < 14 || x > World.w - 14 || y > World.h - 14) continue;
        if (World.inHouse(x, y, 6) || !World.isFree(x, y, Math.max(9, C.ZOMBIES[type].radius + 3))) continue;
        const z = new ZS.Zombie(type, x, y, this.wave, this.mods);
        if (z.boss) { z.maxHp = Math.round(z.maxHp * (1 + 0.6 * (this.players.length - 1))); z.hp = z.maxHp; }
        if (this.mode !== 'base') ZS.Variants.apply(z, this.mapId, this.wave);
        this.zombies.push(z);
        if (z.boss) this.bossIntro(z);
        return true;
      }
      return false;
    },

    spawnBoss() { return this.spawnZombie(this.bossType); },

    bossIntro(z) {
      const B = C.BOSSES[z.type];
      ZS.UI.banner('BOSS: ' + C.ZOMBIES[z.type].name.toUpperCase(), B.tag);
      ZS.Audio.play('bossRoar'); this.addShake(5);
    },

    // ---- Boss shockwaves: an expanding ring that hurts everyone it reaches unless solid cover is in the way ----
    addShock(x, y, max, sp, dmgF, slow, color) {
      this.shocks.push({ x, y, max, sp, t: 0, hit: {}, dmgF, slow });
      this.fx.shock(x, y, max, sp, color); ZS.Audio.play('shockwave'); this.addShake(7);
    },

    updateShocks(dt) {
      for (let i = this.shocks.length - 1; i >= 0; i--) {
        const s = this.shocks[i];
        s.t += dt;
        const r = s.sp * s.t;
        for (let k = 0; k < this.players.length; k++) {
          const p = this.players[k];
          if (p.dead || s.hit[k]) continue;
          const d = Math.hypot(p.x - s.x, p.y - s.y);
          if (d > s.max + p.radius || r < d - p.radius) continue;
          s.hit[k] = 1;
          if (World.coverBlocked(s.x, s.y, p.x, p.y)) {
            this.fx.text(p.x, p.y - 12, 'BLOCKED', '#8fd4ff');
            if (p === this.player) ZS.Ach.event('cover'); else if (this.mp && p.id) ZS.MP.sendTo(p.id, { t: 'ach', e: 'cover' });
            continue;
          }
          if (p.invuln > 0) continue; // dashing through it
          p.hurt(Math.max(30, p.maxHp * s.dmgF), this, s.x, s.y);
          p.kx += ((p.x - s.x) / (d || 1)) * 120; p.ky += ((p.y - s.y) / (d || 1)) * 120;
          if (s.slow) p.slowT = s.slow;
        }
        if (r > s.max + 20) this.shocks.splice(i, 1);
      }
    },

    updateZombies(dt) {
      const zs = this.zombies;
      if (!(this.sandbox && ZS.Sandbox.freeze)) for (let i = 0; i < zs.length; i++) zs[i].update(dt, this, zs);
      for (let i = zs.length - 1; i >= 0; i--) {
        if (zs[i].dead) { this.killZombie(zs[i]); zs.splice(i, 1); }
      }
    },

    killZombie(z) {
      const d = C.ZOMBIES[z.type], p = this.nearestPlayer(z.x, z.y);
      this.stats.kills++; this.stats.byType[z.type]++;
      if (z.variant) { ZS.Variants.onDeath(z, this); this.stats.special++; }
      ZS.UI.feed(z.boss ? d.name + ' defeated' : ZS.Variants.name(z) + d.name, z.boss ? 'boss' : z.minion ? 'minion' : '', Math.round((d.score + this.wave) * this.mods.score));
      this.score += Math.round((d.score + this.wave) * this.mods.score);
      if (z.keepBody) { this.stats.bosses++; this.addShake(6); ZS.Audio.play('bossRoar'); }
      else if (z.boss) {
        this.stats.bosses++; if (z.mapboss) ZS.MapBoss.onBossDeath(this, z);
        ZS.UI.banner('BOSS DEFEATED', d.name + ' is dead');
        this.addShake(9); ZS.Audio.play('explosion');
        this.fx.explosion(z.x, z.y, 40); this.fx.ring(z.x, z.y, 90, '#ffd040');
        // Big reward: health, ammo for everything owned and fuel canisters.
        const nrew = d.mini ? 2 : 3;
        for (let i = 0; i < nrew; i++) this.addPickup('health', z.x, z.y, { v: 40, life: 60 });
        for (let i = 0; i < nrew; i++) this.addPickup('fuel', z.x, z.y, { v: C.FUEL.canister, life: 60 });
        for (let i = 0; i < nrew; i++) this.addPickup('ammo', z.x, z.y, { w: this.randomOwnedWeapon(), life: 60 });
      }
      const kind = z.type === 'spitter' ? 'acid' : 'blood';
      const hitA = z.hitAng !== undefined ? z.hitAng : z.angle; // blood goes the way the killing blow was travelling
      const big = !z.keepBody && (z.forceGib || z.type === 'bloater' || z.hp <= -z.maxHp * 0.6);
      if (z.keepBody) {
        ZS.StoryMode.leaveBody(this, z);
        this.fx.goreBurst(z.x, z.y, hitA, false, kind); this.fx.pool(z.x, z.y, 15); ZS.Audio.play('zdie');
      } else if (big) {
        this.fx.goreBurst(z.x, z.y, hitA, true, kind);
        ZS.Audio.play('gib');
      } else {
        this.fx.corpse(z);
        this.fx.goreBurst(z.x, z.y, hitA, false, kind);
        ZS.Audio.play('zdie');
      }
      if (z.type === 'bloater') {
        if (this.mode === 'base') ZS.Base.blastStructs(this, z.x, z.y, 34, 90);
        // Pops in a burst of gore that hurts everything nearby.
        this.fx.ring(z.x, z.y, 36, '#a8d060');
        this.blast(z.x, z.y, 34, 45, { hurtsPlayer: true, playerDmg: 26, gib: true });
        this.addShake(4);
      } else this.addShake(z.type === 'brute' ? 3 : 0.8);
      if (kind === 'acid') this.fx.acidPool(z.x, z.y, 7);
      // Coins
      const total = Math.round(U.randInt(d.coins[0], d.coins[1]) * (z.boss ? 1 : 1 + 0.04 * (this.wave - 1)) * p.B.coinMul * this.mods.coins * (z.minion ? 0.3 : 1) * ZS.Variants.coins(z));
      const pieces = Math.min(z.boss ? 12 : 4, Math.max(1, Math.ceil(total / (z.boss ? 25 : 6))));
      for (let i = 0; i < (z.keepBody || this.story ? 0 : pieces); i++) {
        this.addPickup('coin', z.x, z.y, { v: Math.max(1, Math.round(total / pieces)) });
      }
      // Ammo / health drops
      const totalAmmo = p.weaponList().reduce((s, k) => s + (p.owned[k] ? p.reserve[k] + p.mag[k] : 0), 0);
      const ammoOnGround = this.pickups.some((pk) => pk.type === 'ammo');
      if (Math.random() < 0.18 || (totalAmmo <= 0 && !ammoOnGround)) {
        this.addPickup('ammo', z.x, z.y, { w: totalAmmo <= 0 ? 'pistol' : this.randomOwnedWeapon() });
      }
      if (Math.random() < 0.07) this.addPickup('health', z.x, z.y, { v: 25 });
      // Fuel canisters from big zombies, only while somebody carries a flamethrower.
      if ((z.type === 'brute' || z.type === 'bloater') && !z.minion && this.players.some((q) => q.owned.flamethrower) && Math.random() < (z.type === 'brute' ? C.FUEL.bruteChance : C.FUEL.bloaterChance)) this.addPickup('fuel', z.x, z.y, { v: C.FUEL.canister, life: 45 });
      if (Math.random() < 0.035) this.addPickup(Math.random() < 0.6 ? 'grenade' : 'mine', z.x, z.y, { life: 40 });
    },

    // Area damage without visuals. Used by explosions, grenades, bloaters.
    blast(x, y, radius, dmg, opts) {
      opts = opts || {};
      for (let i = 0; i < this.zombies.length; i++) {
        const z = this.zombies[i];
        if (z.dead || z === opts.skip) continue;
        const d = Math.hypot(z.x - x, z.y - y), reach = radius + z.radius;
        if (d > reach) continue;
        const f = Math.max(0.4, 1 - (d / reach) * 0.6);
        z.damage(dmg * f, this, Math.atan2(z.y - y, z.x - x), { knock: 220 * f, gib: opts.gib !== false, armorPierce: true });
        if (opts.stun && !z.boss) z.stunT = opts.stun;
        this.stats.hits++;
      }
      if (opts.hurtsPlayer) {
        for (let i = 0; i < this.players.length; i++) {
          const p = this.players[i];
          if (p.dead) continue;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < radius + p.radius) p.hurt(opts.playerDmg * Math.max(0.4, 1 - d / (radius + p.radius)), this, x, y);
        }
      }
    },

    explode(x, y, radius, dmg, opts) {
      this.fx.explosion(x, y, radius);
      ZS.Audio.play('explosion');
      this.addShake(Math.min(6, radius / 7));
      this.blast(x, y, radius, dmg, opts);
    },

    slam(x, y, radius, dmg) {
      ZS.Audio.play('slam');
      this.addShake(6);
      this.fx.ring(x, y, radius, '#e8d8b0'); this.fx.ring(x, y, radius * 0.6, '#ffffff');
      this.fx.dust(x, y, 26);
      this.blast(x, y, radius, dmg, { stun: 1.4, gib: false });
    },

    throwGrenade(x, y, tx, ty, def) {
      this.grenades.push({ x, y, sx: x, sy: y, tx, ty, t: 0, dur: 0.55, def });
    },

    // ---- Floor items: G throws a grenade, F plants a mine ----
    useGrenade() {
      if (this.mp && this.mp.role === 'client') { ZS.MP.sendEv('g'); return; }
      this.useGrenadeFor(this.player, this.mouseWorldX(), this.mouseWorldY());
    },

    useGrenadeFor(p, tx, ty) {
      if (!p || p.dead || p.items.grenade <= 0) { if (p && !p.dead && p === this.player) ZS.Audio.play('empty'); return; }
      const IT = C.ITEMS.grenade;
      const d = Math.hypot(tx - p.x, ty - p.y);
      if (d > IT.range) { tx = p.x + ((tx - p.x) / d) * IT.range; ty = p.y + ((ty - p.y) / d) * IT.range; }
      p.items.grenade--;
      this.throwGrenade(p.x, p.y, tx, ty, IT);
      ZS.Audio.play('throw');
    },

    plantMine() {
      if (this.mp && this.mp.role === 'client') { ZS.MP.sendEv('f'); return; }
      this.plantMineFor(this.player);
    },

    plantMineFor(p) {
      if (!p || p.dead || p.items.mine <= 0) { if (p && !p.dead && p === this.player) ZS.Audio.play('empty'); return; }
      if (World.blocked(p.x, p.y)) return;
      p.items.mine--;
      this.mines.push({ x: p.x, y: p.y, t: 0, armed: false, blink: 0 });
      ZS.Audio.play('minePlant');
    },

    updateMines(dt) {
      const IT = C.ITEMS.mine;
      for (let i = this.mines.length - 1; i >= 0; i--) {
        const m = this.mines[i];
        m.t += dt; m.blink += dt;
        if (!m.armed && m.t >= IT.arm) { m.armed = true; ZS.Audio.play('mineArm'); }
        if (!m.armed) continue;
        let hit = false;
        for (let k = 0; k < this.zombies.length; k++) {
          const z = this.zombies[k];
          if (!z.dead && Math.hypot(z.x - m.x, z.y - m.y) < IT.trigger + z.radius * 0.5) { hit = true; break; }
        }
        if (hit) {
          this.mines.splice(i, 1);
          this.explode(m.x, m.y, IT.radius, IT.dmg, { gib: true });
          this.fx.scorch(m.x, m.y, 12);
        }
      }
    },

    spit(x, y, angle, dmg) {
      ZS.Audio.play('spit');
      this.spits.push({ x, y, vx: Math.cos(angle) * 115, vy: Math.sin(angle) * 115, dmg, life: 2 });
    },

    updateProjectiles(dt) {
      for (let i = this.grenades.length - 1; i >= 0; i--) {
        const g = this.grenades[i];
        g.t += dt;
        const k = Math.min(1, g.t / g.dur);
        g.x = g.sx + (g.tx - g.sx) * k; g.y = g.sy + (g.ty - g.sy) * k;
        g.h = Math.sin(k * Math.PI) * 14; // arc height for drawing
        if (g.t >= g.dur) {
          this.explode(g.tx, g.ty, g.def.radius, g.def.dmg, { gib: true });
          this.grenades.splice(i, 1);
        }
      }
      for (let i = this.spits.length - 1; i >= 0; i--) {
        const s = this.spits[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        const a = Math.atan2(s.vy, s.vx);
        if (Math.random() < 0.5) this.fx.add({ x: s.x, y: s.y, vx: 0, vy: 0, life: 0.25, max: 0.25, color: '#7ac82e', size: 1.5, drag: 1 });
        let end = false;
        if (World.blocked(s.x, s.y) || s.life <= 0) end = true;
        else if (this.mode === 'base' && ZS.Base.spitHit(this, s.x, s.y, s.dmg)) end = true;
        else {
          for (let k = 0; k < this.players.length; k++) {
            const p = this.players[k];
            if (!p.dead && Math.hypot(p.x - s.x, p.y - s.y) < p.radius + 2) {
              p.hurt(s.dmg, this, s.x - s.vx * 0.1, s.y - s.vy * 0.1);
              end = true; break;
            }
          }
        }
        if (end) {
          this.fx.blood(s.x, s.y, a + Math.PI, 3, 'acid');
          this.fx.acidPool(s.x, s.y, 4);
          ZS.Audio.play('splat');
          this.spits.splice(i, 1);
        }
      }
    },

    updateBullets(dt) {
      const bs = this.bullets, zs = this.zombies;
      for (let i = bs.length - 1; i >= 0; i--) {
        const b = bs[i];
        b.px = b.x; b.py = b.y;
        const dist = Math.hypot(b.vx, b.vy) * dt;
        const steps = Math.max(1, Math.ceil(dist / 2.5));
        const sx = (b.vx * dt) / steps, sy = (b.vy * dt) / steps;
        let dead = false;
        for (let s = 0; s < steps && !dead; s++) {
          b.x += sx; b.y += sy;
          if (World.blocked(b.x, b.y)) {
            if (b.explosive) this.explode(b.x - sx, b.y - sy, b.explosive.radius, b.explosive.dmg);
            else if (b.flame) { /* flames just die against walls */ }
            else this.fx.spark(b.x, b.y, -b.vx, -b.vy, 3, '#cfcfcf');
            dead = true; break;
          }
          for (let j = 0; j < zs.length; j++) {
            const z = zs[j];
            if (z.dead || (b.hitSet && b.hitSet.has(z))) continue;
            const dx = z.x - b.x, dy = z.y - b.y, r = z.radius + (b.flame ? 3 : 1);
            if (dx * dx + dy * dy < r * r) {
              if (b.flame) { z.damage(b.dmg, this, Math.atan2(b.vy, b.vx), { knock: 0, silent: true }); z.burnT = b.burnT; z.burnDps = b.burnDps; }
              else { z.damage(b.dmg, this, Math.atan2(b.vy, b.vx), b.ap ? { armorPierce: true } : undefined); if (b.inc) { z.burnT = b.burnT; z.burnDps = b.burnDps; } }
              this.stats.hits++;
              if (b.explosive) { this.explode(b.x, b.y, b.explosive.radius, b.explosive.dmg, { skip: z }); dead = true; break; }
              if (b.pierce > 0) {
                b.pierce--; if (!b.flame) b.dmg *= 0.8;
                (b.hitSet || (b.hitSet = new Set())).add(z);
                continue;
              }
              dead = true; break;
            }
          }
        }
        if (b.explosive && !dead && Math.random() < 0.8) this.fx.add({ x: b.x, y: b.y, vx: U.rand(-8, 8), vy: U.rand(-8, 8), life: 0.45, max: 0.45, color: Math.random() < 0.3 ? '#ffb040' : '#8a8a8a', size: 2, drag: 2 });
        b.life -= dt;
        if (!dead && b.life <= 0 && b.explosive) { this.explode(b.x, b.y, b.explosive.radius, b.explosive.dmg); dead = true; }
        if (dead || b.life <= 0) bs.splice(i, 1);
      }
    },

    updatePickups(dt) {
      const pk = this.pickups, ps = this.alivePlayers();
      const vacuum = this.waveState === 'clear';
      for (let i = pk.length - 1; i >= 0; i--) {
        const o = pk[i];
        o.life -= dt; o.bob += dt * 4;
        o.x += o.vx * dt; o.y += o.vy * dt;
        o.vx *= Math.max(0, 1 - 6 * dt); o.vy *= Math.max(0, 1 - 6 * dt);
        if (o.life <= 0) { pk.splice(i, 1); continue; }

        const w = C.WEAPONS[o.w] || C.WEAPONS.pistol;
        const IT = C.ITEMS[o.type];
        let best = null, bd = Infinity;
        for (let k = 0; k < ps.length; k++) {
          const p = ps[k];
          const canTake = o.type === 'coin' || (IT && p.items[o.type] < (C.TRAPS[o.type] ? ZS.Roles.trapMax(p, o.type) : IT.max)) ||
            (o.type === 'ammo' && p.owned[o.w] && p.reserve[o.w] < w.maxReserve) ||
            (o.type === 'fuel' && p.owned.flamethrower && p.mag.flamethrower < p.magSize('flamethrower') - 0.5) ||
            (o.type === 'health' && p.hp < p.maxHp);
          if (!canTake) continue;
          const d = Math.hypot(p.x - o.x, p.y - o.y);
          if (d < bd && d < (vacuum ? 9999 : p.pickupRange())) { bd = d; best = p; }
        }
        if (best) {
          o.spd = Math.min(260, o.spd + 600 * dt);
          const a = Math.atan2(best.y - o.y, best.x - o.x);
          o.x += Math.cos(a) * o.spd * dt; o.y += Math.sin(a) * o.spd * dt;
          if (bd < 8) this.collect(o, i, best);
        }
      }
    },

    collect(o, idx, p) {
      const mine = p === this.player;
      if (o.type === 'coin') {
        p.coins += o.v; this.stats.coinsEarned += o.v;
        if (mine) ZS.Audio.play('coin');
      } else if (C.ITEMS[o.type]) {
        p.items[o.type]++;
        this.fx.text(p.x, p.y - 12, '+1 ' + C.ITEMS[o.type].name, '#9ad06a');
        if (mine) ZS.Audio.play('pickup');
      } else if (o.type === 'fuel') {
        p.mag.flamethrower = Math.min(p.magSize('flamethrower'), p.mag.flamethrower + o.v);
        this.fx.text(p.x, p.y - 12, '+FUEL', '#ff9a3a');
        if (mine) ZS.Audio.play('pickup');
      } else if (o.type === 'ammo') {
        const w = C.WEAPONS[o.w];
        const amt = Math.max(1, Math.round(w.pickup * p.B.ammoMul));
        p.reserve[o.w] = Math.min(w.maxReserve, p.reserve[o.w] + amt);
        this.fx.text(p.x, p.y - 12, '+' + amt + ' ' + w.name + ' ammo', '#e0c060');
        if (mine) ZS.Audio.play('pickup');
      } else {
        p.heal(o.v);
        this.fx.text(p.x, p.y - 12, '+' + o.v + ' HP', '#ff7a7a');
        if (mine) ZS.Audio.play('pickup');
      }
      this.pickups.splice(idx, 1);
    },

    updateHost(dt) { ZS.MP.updateHost(dt); },
    updateClient(dt) { ZS.MP.updateClient(dt); },

    // Spectating: while you are down in co-op, ← / → pick which living teammate the camera follows.
    specTargets() { return this.players.filter((q) => q !== this.player && !q.dead); },
    specTarget() { const t = this.specTargets(); return t.length ? t[((this.specSel || 0) % t.length + t.length) % t.length] : null; },
    spectateKey(code) {
      if (!this.mp || !this.player.dead || (code !== 'ArrowLeft' && code !== 'ArrowRight')) return false;
      if (this.specTargets().length < 2) return true;
      this.specSel = (this.specSel || 0) + (code === 'ArrowRight' ? 1 : -1); ZS.Audio.play('click'); return true;
    },

    updateCamera(dt) {
      const m = ZS.Input.mouse;
      const p = this.player.dead ? (this.specTarget() || this.player) : this.player;
      const tx = p.x + (m.x - this.vw / 2) * 0.18 - this.vw / 2;
      const ty = p.y + (m.y - this.vh / 2) * 0.18 - this.vh / 2;
      const k = Math.min(1, dt * 8);
      this.cam.fx += (tx - this.cam.fx) * k; this.cam.fy += (ty - this.cam.fy) * k;
      this.cam.x = U.clamp(Math.round(this.cam.fx), 0, Math.max(0, World.w - this.vw));
      this.cam.y = U.clamp(Math.round(this.cam.fy), 0, Math.max(0, World.h - this.vh));
    },
  };

  ZS.Game = Game;
})();
