/* Personal traps and the deployable turret for normal survival: bought in the shop, T places the selected one, C switches.
   Logic runs on the host (or in singleplayer); clients only receive and draw them. */
(function () {
  const ZS = window.ZS, Game = ZS.Game, World = ZS.World, U = ZS.U, C = ZS.CFG;

  Object.assign(C.TRAPS = C.TRAPS || {}, {
    wire: { name: 'Barbed Wire', price: 30, max: 4, desc: 'Slows and cuts zombies that walk through it', hp: 100, radius: 11, slow: 0.45, dps: 7 },
    spike: { name: 'Spike Strip', price: 35, max: 4, desc: 'Stabs zombies that cross it', uses: 14, radius: 10, dmg: 32 },
    barrel: { name: 'Fire Barrel', price: 50, max: 3, desc: 'Bursts into flames when zombies get close', trigger: 20, radius: 34, burn: 5.5 },
    turret: { name: 'Auto Turret', price: 150, max: 2, desc: 'Shoots the nearest zombie until its ammo runs out', ammo: 55, range: 125, dmg: 11, interval: 0.3, life: 60 },
  });
  C.TRAP_ORDER = ['wire', 'spike', 'barrel', 'turret'];

  Game.traps = [];
  Game.trapSel = 0;

  Game.cycleTrap = function () { this.trapSel = (this.trapSel + 1) % C.TRAP_ORDER.length; ZS.Audio.play('click'); };
  Game.selectedTrap = function () { return C.TRAP_ORDER[this.trapSel % C.TRAP_ORDER.length]; };

  Game.placeTrap = function () {
    if (this.mode === 'base') return;
    const id = this.selectedTrap();
    if (this.mp && this.mp.role === 'client') { ZS.MP.sendEv('t', id); return; }
    this.placeTrapFor(this.player, id);
  };

  Game.placeTrapFor = function (p, id) {
    const D = C.TRAPS[id];
    if (!p || p.dead || !D || this.mode === 'base') return;
    if (!(p.items[id] > 0)) { if (p === this.player) ZS.Audio.play('empty'); return; }
    const x = p.x + Math.cos(p.angle) * 14, y = p.y + Math.sin(p.angle) * 14;
    if (World.blocked(x, y)) { if (p === this.player) ZS.Audio.play('deny'); return; }
    if (this.traps.length >= 24) this.traps.shift(); // oldest one goes
    p.items[id]--;
    const t = { k: id, x, y, t: 0, hp: D.hp || 1, uses: D.uses || 0, ammo: D.ammo || 0, cd: 0.6, aim: p.angle, burning: 0, own: p.id || 'host', blink: 0 };
    this.traps.push(t);
    this.fx.burst(x, y, 4, '#bdb27a');
    ZS.Audio.play('minePlant');
  };

  Game.updateTraps = function (dt) {
    const zs = this.zombies, T = C.TRAPS;
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const t = this.traps[i], D = T[t.k]; t.t += dt; t.blink += dt;
      let gone = false;
      if (t.k === 'wire') {
        let wear = 0;
        for (let j = 0; j < zs.length; j++) { const z = zs[j]; if (z.dead) continue;
          if (Math.hypot(z.x - t.x, z.y - t.y) < D.radius + z.radius * 0.4) {
            z.slowT = 0.2; z.slowMul = z.boss ? 0.75 : D.slow;
            z.damage(D.dps * dt, this, 0, { silent: true, knock: 0 }); wear += dt * (z.boss ? 40 : 12);
          } }
        t.hp -= wear; gone = t.hp <= 0;
      } else if (t.k === 'spike') {
        for (let j = 0; j < zs.length; j++) { const z = zs[j]; if (z.dead || z.trapT > 0) continue;
          if (Math.hypot(z.x - t.x, z.y - t.y) < D.radius + z.radius * 0.4) {
            z.trapT = 0.6; z.damage(D.dmg, this, Math.random() * 6.283, { knock: 0 }); z.stunT = Math.max(z.stunT, 0.2);
            this.fx.spark(z.x, z.y, z.x - t.x, z.y - t.y, 4, '#d0d4d8'); t.uses--; ZS.Audio.play('clang');
          } }
        gone = t.uses <= 0;
      } else if (t.k === 'barrel') {
        if (!t.burning) {
          for (let j = 0; j < zs.length; j++) { const z = zs[j]; if (!z.dead && Math.hypot(z.x - t.x, z.y - t.y) < D.trigger + z.radius * 0.5) { t.burning = D.burn; this.fx.explosion(t.x, t.y, 14); this.fx.scorch(t.x, t.y, 12); ZS.Audio.play('explosion'); break; } }
        } else {
          t.burning -= dt;
          for (let j = 0; j < zs.length; j++) { const z = zs[j]; if (!z.dead && Math.hypot(z.x - t.x, z.y - t.y) < D.radius + z.radius * 0.5) { z.burnT = Math.max(z.burnT, 2.5); z.burnDps = Math.max(z.burnDps, 9); } }
          gone = t.burning <= 0;
        }
      } else if (t.k === 'turret') {
        t.life = (t.life === undefined ? D.life : t.life) - dt; t.cd -= dt;
        let best = null, bd = D.range * D.range;
        for (let j = 0; j < zs.length; j++) { const z = zs[j]; if (z.dead) continue; const d = (z.x - t.x) * (z.x - t.x) + (z.y - t.y) * (z.y - t.y); if (d < bd) { bd = d; best = z; } }
        if (best && World.lineClear(t.x, t.y, best.x, best.y)) {
          t.aim = Math.atan2(best.y - t.y, best.x - t.x);
          if (t.cd <= 0 && t.ammo > 0) {
            const a = t.aim + U.rand(-0.04, 0.04), sp = 420;
            this.bullets.push({ x: t.x + Math.cos(a) * 8, y: t.y + Math.sin(a) * 8, px: t.x, py: t.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg: D.dmg, life: D.range / sp + 0.1, color: '#ffd84a', pierce: 0, explosive: null, hitSet: null });
            t.ammo--; t.cd = D.interval; t.recoil = 0.07;
            const lp = this.player; if (this.trapSfx <= 0 && lp && Math.hypot(lp.x - t.x, lp.y - t.y) < 300) { this.trapSfx = 0.15; ZS.Audio.play('smg'); }
          }
        }
        if (t.recoil > 0) t.recoil -= dt;
        gone = t.ammo <= 0 && t.cd < -1.2 || t.life <= 0;
      }
      if (gone) { this.fx.burst(t.x, t.y, 5, '#8a8a7a'); this.traps.splice(i, 1); }
    }
    this.trapSfx = Math.max(0, (this.trapSfx || 0) - dt);
  };

  // ---- drawing (also used by multiplayer clients, which only have k/x/y/aim/f) ----
  Game.drawTraps = function (ctx, camX, camY) {
    const now = performance.now() / 1000;
    for (let i = 0; i < this.traps.length; i++) {
      const t = this.traps[i], x = Math.round(t.x - camX), y = Math.round(t.y - camY);
      if (x < -30 || y < -30 || x > this.vw + 30 || y > this.vh + 30) continue;
      const r = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
      r('rgba(0,0,0,0.28)', -7, 3, 14, 3);
      if (t.k === 'wire') {
        for (let k = -9; k <= 9; k += 2) { const yy = Math.round(Math.sin(k * 0.9) * 2); r('#8a8e94', k, yy - 1, 2, 1); r('#5a5e64', k, yy, 2, 1); }
        for (const k of [-8, -3, 3, 8]) { r('#c8ccd2', k, -4, 1, 2); r('#c8ccd2', k + 1, 3, 1, 2); }
        r('#4a3a22', -10, -3, 2, 6); r('#4a3a22', 8, -3, 2, 6);
        if (t.f !== undefined ? t.f < 0.4 : t.hp < 40) r('rgba(255,80,40,0.4)', -10, -1, 20, 2);
      } else if (t.k === 'spike') {
        r('#2c2e34', -8, -4, 16, 8); r('#4a4e56', -7, -3, 14, 6);
        for (let a = -6; a <= 4; a += 3) for (let b = -2; b <= 1; b += 3) { r('#e0e4e8', a, b, 2, 2); r('#9aa0a8', a + 1, b + 1, 1, 1); }
      } else if (t.k === 'barrel') {
        if (t.burning) {
          const rad = C.TRAPS.barrel.radius;
          ctx.fillStyle = 'rgba(255,90,20,0.22)'; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
          for (let k = 0; k < 16; k++) { const a = k * 2.4 + now * 3, d = (k * 7.3 % rad) * 0.95, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d - Math.abs(Math.sin(now * 9 + k)) * 5; ctx.fillStyle = k % 3 === 0 ? '#ffe060' : k % 3 === 1 ? '#ff8a20' : '#e04a10'; ctx.fillRect(Math.round(fx), Math.round(fy), 2, 3); }
          r('#2a1a10', -4, -3, 8, 6);
        } else {
          r('#1c1410', -5, -5, 10, 10); r('#9a2a1a', -4, -4, 8, 8); r('#c4442a', -4, -4, 8, 2); r('#5a1a10', -4, 2, 8, 2); r('#1c1410', -4, -1, 8, 1); r('#ffd84a', -1, -3, 2, 1); r('#ffd84a', -1, 1, 2, 1);
          if (Math.floor(now * 2) % 2 === 0) r('#ff7a2a', 3, -4, 1, 1);
        }
      } else if (t.k === 'turret') {
        const a = t.aim || 0, rec = t.recoil > 0 ? 1.5 : 0;
        r('#1c1f24', -6, -6, 12, 12); r('#4a505a', -5, -5, 10, 10); r('#6a727c', -5, -5, 10, 2); r('#2a2e34', -3, -3, 6, 6);
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.fillStyle = '#15171a'; ctx.fillRect(-2 - rec, -2, 12, 4); ctx.fillStyle = '#7c848e'; ctx.fillRect(-1 - rec, -1, 10, 2); ctx.fillStyle = '#d0d6dc'; ctx.fillRect(-1 - rec, -1, 10, 1);
        if (t.recoil > 0) { ctx.fillStyle = '#ffe48a'; ctx.fillRect(10, -2, 3, 4); }
        ctx.restore();
        const lowAmmo = (t.ammo !== undefined ? t.ammo : 99) < 12;
        r(lowAmmo && Math.floor(now * 4) % 2 ? '#ff3a2a' : '#5fe05a', -4, 4, 2, 1);
      }
    }
  };
})();
