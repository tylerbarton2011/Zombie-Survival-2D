/* Sandbox mode (singleplayer only): no waves, no score, nothing saved.
   Spawn any zombie or boss at the cursor, every gun unlocked, infinite coins, ammo and god mode toggles. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U, World = ZS.World;
  const $ = (id) => document.getElementById(id);

  const Sandbox = {
    open: true, type: 'walker', count: 1, level: 10,
    god: true, ammo: true, freeze: false, slow: false,
    built: false,

    // ---- setup (called from Game.newGame) ----
    begin(g) {
      const p = g.player;
      g.wave = this.level; g.waveState = 'sandbox'; g.spawnQueue = []; g.bossType = null; g.bossT = 0; g.coins = 99999;
      C.WEAPON_ORDER.forEach((k) => { p.owned[k] = true; p.mag[k] = p.magSize(k); p.reserve[k] = C.WEAPONS[k].maxReserve || 0; });
      p.items.grenade = 9; p.items.mine = 9; C.TRAP_ORDER.forEach((k) => { p.items[k] = C.TRAPS[k].max; }); C.SPECIAL_ORDER.forEach((k) => { p.spec[k] = C.SPECIAL[k].max; });
      this.build(); this.open = true; this.refresh();
      ZS.UI.setupWeapons && ZS.UI.setupWeapons();
    },
    end() { ZS.Weather.override = null; const el = $('sb-panel'); if (el) el.style.display = 'none'; document.body.classList.remove('sb-open'); },

    // ---- panel ----
    build() {
      if (this.built) return; this.built = true;
      const root = document.createElement('div'); root.id = 'sb-panel';
      const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
      root.appendChild(mk('div', 'sb-title', 'SANDBOX'));

      root.appendChild(mk('div', 'sb-h', 'ZOMBIE'));
      const grid = mk('div', 'sb-grid'); grid.id = 'sb-types';
      Object.keys(C.ZOMBIES).forEach((k) => {
        const d = C.ZOMBIES[k], b = mk('button', 'sb-btn' + (d.boss ? ' boss' : ''), d.name); b.dataset.t = k;
        b.addEventListener('click', () => { this.type = k; this.refresh(); });
        grid.appendChild(b);
      });
      root.appendChild(grid);

      const row = mk('div', 'sb-row');
      row.appendChild(mk('span', null, 'Amount'));
      [1, 5, 10].forEach((n) => { const b = mk('button', 'sb-btn sm', 'x' + n); b.dataset.n = n; b.addEventListener('click', () => { this.count = n; this.refresh(); }); row.appendChild(b); });
      root.appendChild(row);
      const lv = mk('div', 'sb-row');
      lv.appendChild(mk('span', null, 'Level'));
      [[-5, '-5'], [-1, '-'], [1, '+'], [5, '+5']].forEach(([d, t]) => { const b = mk('button', 'sb-btn sm', t); b.addEventListener('click', () => { this.level = U.clamp(this.level + d, 1, 60); this.refresh(); }); lv.appendChild(b); });
      const lvv = mk('b', 'sb-lv', ''); lvv.id = 'sb-level'; lv.appendChild(lvv);
      root.appendChild(lv);

      const act = mk('div', 'sb-row');
      const sp = mk('button', 'sb-btn wide primary', 'Spawn [Z]'); sp.addEventListener('click', () => this.spawn());
      const cl = mk('button', 'sb-btn wide', 'Clear [K]'); cl.addEventListener('click', () => this.clear());
      act.appendChild(sp); act.appendChild(cl); root.appendChild(act);

      root.appendChild(mk('div', 'sb-h', 'PLAYER'));
      const tg = mk('div', 'sb-grid');
      [['god', 'God mode'], ['ammo', 'Infinite ammo'], ['freeze', 'Freeze zombies'], ['slow', 'Slow motion']].forEach(([k, t]) => {
        const b = mk('button', 'sb-btn', t); b.dataset.k = k; b.addEventListener('click', () => { this[k] = !this[k]; this.refresh(); }); tg.appendChild(b);
      });
      root.appendChild(tg);
      const ac = mk('div', 'sb-grid');
      [['Heal [H]', () => this.heal()], ['Max upgrades', () => this.maxUp()], ['Drop supplies', () => this.supplies()], ['Respawn here', () => this.moveToCursor()]].forEach(([t, fn]) => {
        const b = mk('button', 'sb-btn', t); b.addEventListener('click', fn); ac.appendChild(b);
      });
      root.appendChild(ac);
      const sb = mk('button', 'sb-btn wide', 'Season: Auto'); sb.id = 'sb-season'; sb.style.marginTop = '4px';
      sb.addEventListener('click', () => { const S = ZS.Season, o = S.ORDER, i = S.override ? o.indexOf(S.override) : -1; S.override = i + 1 < o.length ? o[i + 1] : null; this.refresh(); });
      root.appendChild(sb);
      const wb = mk('button', 'sb-btn wide', 'Weather: Off'); wb.id = 'sb-weather'; wb.style.marginTop = '4px';
      wb.addEventListener('click', () => { const W = ZS.Weather, o = ['rain', 'storm', 'fog', 'none'], i = o.indexOf(W.override); W.override = i + 1 < o.length ? o[i + 1] : (i === o.length - 1 ? null : o[0]); this.refresh(); });
      root.appendChild(wb);
      root.appendChild(mk('div', 'sb-hint', 'Z spawn at cursor, K clear, H heal, Tab hide panel. Nothing is saved or scored.'));
      root.addEventListener('click', (e) => { if (e.target.blur) e.target.blur(); });
      $('hud').appendChild(root);
    },
    refresh() {
      const root = $('sb-panel'); if (!root) return;
      root.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === this.type));
      root.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) === this.count));
      root.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', !!this[b.dataset.k]));
      $('sb-level').textContent = this.level; $('sb-weather').textContent = 'Weather: ' + (ZS.Weather.override ? ZS.Weather.override[0].toUpperCase() + ZS.Weather.override.slice(1) : 'Auto'); $('sb-season').textContent = 'Season: ' + (ZS.Season.override ? ZS.Season.LOOK[ZS.Season.override].name : 'Auto' + (ZS.Season.name() ? ' (' + ZS.Season.name() + ')' : ''));
      const show = this.open && ZS.Game.sandbox; root.style.display = show ? 'block' : 'none'; document.body.classList.toggle('sb-open', !!show);
    },
    toggle() { this.open = !this.open; this.refresh(); },

    // ---- actions ----
    spawn() {
      const g = ZS.Game; if (!g.sandbox || g.state !== 'playing') return;
      const mx = g.mouseWorldX(), my = g.mouseWorldY(), d = C.ZOMBIES[this.type];
      const n = d.boss ? 1 : this.count; let made = 0;
      for (let i = 0; i < n; i++) {
        for (let t = 0; t < 40; t++) {
          const ang = U.rand(0, Math.PI * 2), r = (i === 0 && n === 1 ? 0 : U.rand(6, 14 + n * 3)) + (t > 8 ? t : 0);
          const x = mx + Math.cos(ang) * r, y = my + Math.sin(ang) * r;
          if (x < 8 || y < 8 || x > World.w - 8 || y > World.h - 8) continue;
          if (!World.isFree(x, y, Math.max(d.radius, 5))) continue;
          const z = new ZS.Zombie(this.type, x, y, this.level, g.mods);
          g.zombies.push(z); made++;
          if (z.boss) g.bossIntro(z);
          g.fx.burst(x, y, 6, '#7a8a6a');
          break;
        }
      }
      if (!made) g.fx.text(mx, my - 8, 'NO ROOM', '#ff6a50');
    },
    clear() { const g = ZS.Game; g.zombies.length = 0; g.spits.length = 0; g.shocks.length = 0; g.fx.teles && (g.fx.teles.length = 0); },
    heal() { const p = ZS.Game.player; if (p) { p.hp = p.maxHp; p.dead = false; } },
    maxUp() {
      const g = ZS.Game, p = g.player;
      C.UPGRADES.forEach((u) => { p.up[u.id] = u.max; });
      p.maxHp = Math.round(C.PLAYER.hp * p.B.hpMul) + 25 * p.up.health; p.hp = p.maxHp;
      C.WEAPON_ORDER.forEach((k) => { p.mag[k] = p.magSize(k); });
    },
    supplies() {
      const g = ZS.Game, p = g.player;
      g.addPickup('health', p.x - 14, p.y + 10, { v: 40, life: 60 });
      g.addPickup('fuel', p.x + 14, p.y + 10, { v: C.FUEL.canister, life: 60 });
      g.addPickup('grenade', p.x - 14, p.y - 12, { life: 60 });
      g.addPickup('mine', p.x + 14, p.y - 12, { life: 60 });
      p.items.grenade = Math.max(p.items.grenade, 9); p.items.mine = Math.max(p.items.mine, 9); C.TRAP_ORDER.forEach((k) => { p.items[k] = Math.max(p.items[k] || 0, C.TRAPS[k].max); });
    },
    moveToCursor() { const g = ZS.Game, p = g.player, x = g.mouseWorldX(), y = g.mouseWorldY(); if (World.isFree(x, y, p.radius || 5)) { p.x = x; p.y = y; } },

    onKey(code) {
      if (code === 'Tab') { this.toggle(); return true; }
      if (code === 'KeyZ') { this.spawn(); return true; }
      if (code === 'KeyK') { this.clear(); return true; }
      if (code === 'KeyH') { this.heal(); return true; }
      return false;
    },

    // ---- per-frame ----
    update(g) {
      const p = g.player; if (!p) return;
      if (this.god && !p.dead) { p.hp = p.maxHp; p.invuln = Math.max(p.invuln, 0.2); }
      if (this.ammo) {
        const k = p.cur, w = C.WEAPONS[k];
        p.mag[k] = p.magSize(k); if (w.maxReserve) p.reserve[k] = w.maxReserve;
        p.heat = 0; p.overheat = false; C.SPECIAL_ORDER.forEach((k) => { p.spec[k] = C.SPECIAL[k].max; });
        p.items.grenade = Math.max(p.items.grenade, 9); p.items.mine = Math.max(p.items.mine, 9); C.TRAP_ORDER.forEach((k) => { p.items[k] = Math.max(p.items[k] || 0, C.TRAPS[k].max); });
      }
      g.coins = 99999;
      if (p.dead) {
        this.deadT = (this.deadT || 0) + 1 / 60;
        if (this.deadT > 1.5) { this.deadT = 0; p.dead = false; p.hp = p.maxHp; p.invuln = 2; p.x = World.spawn.x; p.y = World.spawn.y; }
      }
      // Anything dropped by zombies that cannot be used here is not needed, so keep the floor tidy.
      if (g.pickups.length > 60) g.pickups.splice(0, g.pickups.length - 60);
    },
  };
  ZS.Sandbox = Sandbox;
})();
