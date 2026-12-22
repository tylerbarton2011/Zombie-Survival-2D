/* Zombies: chase AI, wall sliding, unstick logic, attacks, and special behaviours. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const SMART = { walker: 1, runner: 1, crawler: 1, brute: 1, bloater: 1, riot: 1 };

  class Zombie {
    constructor(type, x, y, wave, mods) {
      mods = mods || { hp: 1, speed: 1, dmg: 1 };
      const d = C.ZOMBIES[type];
      this.id = ++Zombie.nextId;
      this.type = type; this.x = x; this.y = y; this.radius = d.radius;
      this.wave = wave; this.boss = !!d.boss; this.mapboss = !!d.mapboss; this.hidden = false; this.revUntil = 0; this.minion = false; this.burnT = 0; this.burnDps = 0;
      const hpMul = d.boss ? 1 + 0.03 * Math.max(0, wave - 10) : 1 + 0.07 * (wave - 1);
      const spMul = d.boss ? 1 : 1 + Math.min(0.35, 0.02 * (wave - 1));
      this.maxHp = Math.round(d.hp * hpMul * mods.hp * (d.boss ? (mods.bossHp || 1) : 1)); this.hp = this.maxHp;
      // Boss state: cooldown to the next attack, the attack being prepared (if any), and charge/enrage flags.
      this.cast = null; this.bcd = 2.5; this.lastAbil = ''; this.enraged = false; this.crashT = 0;
      this.speed = d.speed * spMul * mods.speed * U.rand(0.9, 1.1);
      this.dmg = Math.round(d.dmg * (1 + 0.03 * (wave - 1)) * mods.dmg);
      this.angle = 0; this.attackCd = U.rand(0, 0.5); this.flashT = 0;
      this.kx = 0; this.ky = 0; this.anim = U.rand(0, 6);
      this.avoidT = 0; this.avoidSign = 1; this.stuckT = 0; this.lx = x; this.ly = y;
      // Smarter movement: some zombies circle round to flank, all of the ordinary ones look ahead for walls and spread out.
      this.flank = (type === 'walker' || type === 'runner' || type === 'crawler') && Math.random() < 0.4 ? (Math.random() < 0.5 ? -1 : 1) : 0;
      this.sT = Math.random() * 0.15; this.sOff = 0; this.sCur = 0; this.sSide = Math.random() < 0.5 ? -1 : 1; this.sHold = 0; this.rx = 0; this.ry = 0; this.slot = (this.id * 2.399963) % 6.283; this.dodgeT = U.rand(0, 1); this.dodgeUntil = 0; this.dodgeV = [0, 0]; this.wary = Math.random() < 0.4; // wary ones learn to avoid mines, wire and grenades
      this.groanT = U.rand(2, 8); this.lunge = 0; this.dead = false;
      this.armor = !!d.armor; this.rageT = 0; this.scT = U.rand(3, 6); this.lp = null; this.lpCd = U.rand(1.5, 3.5);
      this.stunT = 0; this.forceGib = false; this.isZombie = true; this.hitS = null; this.slowT = 0; this.slowMul = 1; this.trapT = 0;
      // Spitter state
      this.spitT = U.rand(1, 2.5); this.wind = 0; this.strafe = Math.random() < 0.5 ? -1 : 1; this.strafeT = U.rand(1, 3);
    }

    // Smarter walking: look ahead for walls and curve round them (keeping to one side so it does not dither),
    // flankers swing out to one side while far away and close in as they get near, and neighbours push each other apart.
    smart(ux, uy, d, dt, game, p) {
      const W = ZS.World, x = this.x, y = this.y;
      this.sT -= dt;
      if (this.sT <= 0) {
        this.sT = 0.12 + Math.random() * 0.08;
        let off = 0;
        if (d > 16 && !W.lineClear(x, y, x + ux * 40, y + uy * 40)) {
          // Something is in the way: try wider and wider angles, preferring the side we chose last time.
          const tries = [0.5, 1.0, 1.5, 2.1];
          for (let i = 0; i < tries.length && !off; i++) for (let k = 0; k < 2; k++) {
            const a = tries[i] * (k ? -this.sSide : this.sSide), c = Math.cos(a), sn = Math.sin(a);
            if (W.lineClear(x, y, x + (ux * c - uy * sn) * 40, y + (ux * sn + uy * c) * 40)) { off = a; break; }
          }
          this.sHold = 0.5;
        } else if (this.sHold > 0) { this.sHold -= 0.15; off = this.sOff; }
        else if (this.flank && d > 90 && d < 340) off = this.flank * 0.8 * Math.min(1, (d - 90) / 200);
        if (off && off !== this.sOff && Math.sign(off) !== this.sSide && this.sHold > 0.3) this.sSide = Math.sign(off);
        this.sOff = off;
      }
      this.sCur += (this.sOff - this.sCur) * Math.min(1, dt * 7);
      let vx = ux, vy = uy;
      if (Math.abs(this.sCur) > 0.01) { const c = Math.cos(this.sCur), sn = Math.sin(this.sCur); vx = ux * c - uy * sn; vy = ux * sn + uy * c; }
      if (game && p) {
        // Surround: each zombie closes in on its own spot around the target (spread evenly), so they ring you instead of queuing.
        if (d < 150 && d > 26) {
          const sx = p.x + Math.cos(this.slot) * 24 - x, sy = p.y + Math.sin(this.slot) * 24 - y, sl = Math.hypot(sx, sy) || 1, k = Math.min(0.65, (150 - d) / 150 + 0.15);
          vx = vx * (1 - k) + (sx / sl) * k; vy = vy * (1 - k) + (sy / sl) * k;
        }
        // Learn the danger: walk round armed mines, barbed wire and spikes, and run from a grenade about to land.
        const ms = this.wary ? game.mines : []; for (let i = 0; i < ms.length; i++) { const m = ms[i]; if (!m.armed) continue; const dd = Math.hypot(x - m.x, y - m.y); if (dd < 36 && dd > 0.1) { vx += ((x - m.x) / dd) * 1.3; vy += ((y - m.y) / dd) * 1.3; } }
        const ts = this.wary ? game.traps : []; for (let i = 0; i < ts.length; i++) { const t = ts[i]; if (t.k !== 'wire' && t.k !== 'spike') continue; const dd = Math.hypot(x - t.x, y - t.y); if (dd < 28 && dd > 0.1) { vx += ((x - t.x) / dd) * 0.9; vy += ((y - t.y) / dd) * 0.9; } }
        const gs = this.wary ? game.grenades : []; for (let i = 0; i < gs.length; i++) { const g = gs[i]; if (g.tx === undefined) continue; const dd = Math.hypot(x - g.tx, y - g.ty); if (dd < 75 && dd > 0.1) { vx += ((x - g.tx) / dd) * 1.8; vy += ((y - g.ty) / dd) * 1.8; } }
        // Runners dodge: when a bullet is flying straight at them they sidestep with a burst of speed.
        this.dodgeT -= dt;
        if (this.type === 'runner' && this.dodgeT <= 0 && d > 40 && this.id % 4 === 0) { // only about one runner in four can dodge at all
          const bs = game.bullets;
          for (let i = 0; i < bs.length; i++) {
            const b = bs[i], rx = x - b.x, ry = y - b.y, dist = Math.hypot(rx, ry), sp = Math.hypot(b.vx, b.vy) || 1;
            if (dist > 55 || (rx * b.vx + ry * b.vy) / (dist * sp) < 0.985) continue;
            if (Math.random() > 0.4) { this.dodgeT = 0.5; break; } // often it just fails to react
            const side = Math.random() < 0.5 ? -1 : 1; this.dodgeV = [(-b.vy / sp) * side, (b.vx / sp) * side]; this.dodgeUntil = 0.14; this.dodgeT = 3.2; break;
          }
        }
        if (this.dodgeUntil > 0) { this.dodgeUntil -= dt; vx += this.dodgeV[0] * 1.3; vy += this.dodgeV[1] * 1.3; }
      }
      vx += this.rx * 0.7; vy += this.ry * 0.7; // spread out instead of walking in a conga line
      const l = Math.hypot(vx, vy) || 1;
      return [vx / l, vy / l];
    }

    update(dt, game, all) {
      if (this.script) return; // held still by a story cutscene
      const base = game.mode === 'base';
      const p = base ? ZS.Base.targetFor(this, game) : game.nearestPlayer(this.x, this.y);
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;
      this.angle = Math.atan2(uy, ux);
      this.attackCd -= dt; this.lunge -= dt; this.flashT -= dt;
      if (this.burnT > 0) {
        this.burnT -= dt;
        this.hp -= this.burnDps * dt * (this.boss ? 0.5 : 1);
        if (Math.random() < dt * 14) game.fx.add({ x: this.x + U.rand(-this.radius, this.radius) * 0.6, y: this.y + U.rand(-this.radius, this.radius) * 0.6, vx: U.rand(-6, 6), vy: U.rand(-26, -12), life: 0.42, max: 0.42, color: Math.random() < 0.5 ? '#ff9a2a' : '#ffd860', size: 1.5, drag: 1 });
        if (this.hp <= 0) { this.dead = true; return; }
      }

      let speedMul = 1;
      if (this.stunT > 0) {
        this.stunT -= dt; speedMul = 0;
      } else if (this.boss) {
        speedMul = this.bossAI(dt, game, p, d);
      } else if (this.type === 'spitter') {
        // Keep a medium distance and spit acid (at the base's structures when no survivor is near).
        this.strafeT -= dt;
        if (this.strafeT <= 0) { this.strafeT = U.rand(1.5, 3.5); this.strafe = -this.strafe; }
        if (base && !p.build) { if (d < 120) speedMul = 0; }
        else if (d < 85) { ux = -ux; uy = -uy; }
        else if (d <= 135) { const t = ux; ux = -uy * this.strafe; uy = t * this.strafe; speedMul = 0.55; }
        this.spitT -= dt;
        if (this.wind > 0) {
          this.wind -= dt; speedMul = 0;
          if (this.wind <= 0) game.spit(this.x, this.y, this.angle, this.dmg);
        } else if (this.spitT <= 0 && d < 190 && ZS.World.lineClear(this.x, this.y, p.x, p.y)) {
          this.wind = 0.45; this.spitT = U.rand(2.2, 3.4);
        }
      } else if (this.type === 'burner') {
        // Keeps a short distance and squirts a cone of flame, warning with an orange cone first.
        this.strafeT -= dt;
        if (this.strafeT <= 0) { this.strafeT = U.rand(1.5, 3); this.strafe = -this.strafe; }
        if (d < 55) { ux = -ux; uy = -uy; }
        else if (d <= 105) { const t = ux; ux = -uy * this.strafe; uy = t * this.strafe; speedMul = 0.5; }
        this.spitT -= dt;
        if (this.wind > 0) {
          this.wind -= dt; speedMul = 0; this.angle = Math.atan2(p.y - this.y, p.x - this.x);
          if (this.tele) { this.tele.angle = this.angle; this.tele.x = this.x; this.tele.y = this.y; }
          if (this.wind <= 0) { this.tele = null; ZS.MapBoss.burnerFire(this, game, p); }
        } else if (this.spitT <= 0 && d < 125 && ZS.World.lineClear(this.x, this.y, p.x, p.y)) {
          this.wind = 0.65; this.spitT = U.rand(2.6, 3.6); this.angle = Math.atan2(p.y - this.y, p.x - this.x);
          this.tele = game.fx.teleCone(this.x, this.y, this.angle, 130, 0.31, 0.65);
        }
      } else if (this.type === 'screamer') {
        // Keeps its distance and screams: nearby zombies run faster and more arrive.
        if (d < 95) { ux = -ux; uy = -uy; } else if (d <= 150) speedMul = 0.25;
        this.scT -= dt;
        if (this.wind > 0) { this.wind -= dt; speedMul = 0; if (this.wind <= 0) this.scream(game); }
        else if (this.scT <= 0 && d < 330) { this.wind = 1.0; this.scT = U.rand(7, 10); game.fx.text(this.x, this.y - 12, 'SCREAM!', '#ffb060'); ZS.Audio.play('tele'); }
      } else if (this.type === 'leaper') {
        // Crouches, then pounces in a straight line.
        this.lpCd -= dt;
        if (this.lp) { this.lp.t -= dt; if (this.lp.t > 0) { ux = this.lp.ux; uy = this.lp.uy; speedMul = 270 / this.speed; } else { this.lp = null; this.lpCd = U.rand(2.5, 4); } }
        else if (this.wind > 0) { this.wind -= dt; speedMul = 0.1; if (this.wind <= 0) this.lp = { t: 0.32, ux, uy }; }
        else if (this.lpCd <= 0 && d > 55 && d < 150 && ZS.World.lineClear(this.x, this.y, p.x, p.y)) { this.wind = 0.55; game.fx.text(this.x, this.y - 10, '!', '#ffd040'); }
      } else if (this.type === 'crawler') {
        // Bursts of speed.
        speedMul = 0.7 + 0.6 * Math.max(0, Math.sin(this.anim * 0.45));
      }

      if (!base && ZS.SmartAI !== false && SMART[this.type] && !this.boss && !this.lp && speedMul > 0) { const m = this.smart(ux, uy, d, dt, game, p); ux = m[0]; uy = m[1]; }

      if (this.avoidT > 0) {
        this.avoidT -= dt;
        const a = this.avoidSign * 1.3;
        const c = Math.cos(a), s = Math.sin(a);
        const nx = ux * c - uy * s; uy = ux * s + uy * c; ux = nx;
      }

      if (this.rageT > 0) { this.rageT -= dt; speedMul *= 1.35; if (Math.random() < dt * 6) game.fx.burst(this.x, this.y, 1, '#c03020'); }
      if (this.slowT > 0) { this.slowT -= dt; speedMul *= this.slowMul; }
      const sp = this.speed * speedMul * (this.lunge > 0 ? 1.6 : 1);
      this.x += (ux * sp + this.kx) * dt;
      this.y += (uy * sp + this.ky) * dt;
      const decay = Math.min(1, dt * 8);
      this.kx -= this.kx * decay; this.ky -= this.ky * decay;

      // Separate from other zombies (and remember a soft push away from close neighbours, used for steering next frame).
      let rx = 0, ry = 0;
      for (let i = 0; i < all.length; i++) {
        const o = all[i];
        if (o === this || o.dead) continue;
        const ox = this.x - o.x, oy = this.y - o.y;
        const min = this.radius + o.radius - 1;
        const d2 = ox * ox + oy * oy;
        const rng = (this.radius + o.radius) * 2.4;
        if (d2 < rng * rng && d2 > 0.0001) { const dd = Math.sqrt(d2), w = 1 - dd / rng; rx += (ox / dd) * w; ry += (oy / dd) * w; }
        if (d2 < min * min && d2 > 0.0001) {
          const dd = Math.sqrt(d2), push = (min - dd) * 0.5;
          this.x += (ox / dd) * push; this.y += (oy / dd) * push;
        }
      }

      this.rx = rx; this.ry = ry;

      // Soft collision with the player.
      const minP = this.radius + p.radius;
      if (d < minP) {
        const push = minP - d;
        this.x -= (dx / d) * push * 0.7; this.y -= (dy / d) * push * 0.7;
        p.x += (dx / d) * push * 0.3 * p.B.knockMul; p.y += (dy / d) * push * 0.3 * p.B.knockMul;
      }

      this.hitS = null;
      ZS.World.collide(this);

      // Base Defence: zombies that run into a wall, gate or fence tear it down instead of sidestepping.
      if (base && this.hitS && this.hitS !== p && !this.hitS.dead && this.stunT <= 0 && this.attackCd <= 0) {
        this.attackCd = 1.0; this.lunge = 0.15;
        ZS.Base.hurt(this.hitS, this.dmg * (this.type === 'brute' ? 1.6 : this.type === 'crawler' ? 0.6 : 1), game);
      }

      // Unstick: if barely moving for a while, sidestep around the obstacle.
      this.stuckT += dt;
      if (this.stuckT > 0.5 && !(base && this.hitS)) {
        const moved = Math.hypot(this.x - this.lx, this.y - this.ly);
        if (speedMul > 0 && moved < sp * 0.5 * 0.35 && d > this.radius + p.radius + 3 && this.avoidT <= 0) {
          this.avoidT = U.rand(0.6, 1.1); this.avoidSign = Math.random() < 0.5 ? -1 : 1;
        }
        this.lx = this.x; this.ly = this.y; this.stuckT = 0;
      }

      // Melee attack.
      this.anim += dt * (4 + sp * 0.12);
      if (this.stunT <= 0 && d < this.radius + p.radius + 2.5 && this.attackCd <= 0) {
        this.attackCd = 1.0;
        this.lunge = 0.15;
        p.hurt(this.dmg, game, this.x, this.y);
        if (this.variant) ZS.Variants.onHit(this, p);
      }

      this.groanT -= dt;
      if (this.groanT <= 0) {
        this.groanT = U.rand(4, 10);
        if (d < 160) ZS.Audio.play('groan');
      }
    }

    // ---------- Boss attacks ----------
    // Returns the movement speed multiplier for this frame (0 while preparing or using an attack).
    bossAI(dt, game, p, d) {
      const B = C.BOSSES[this.type], fx = game.fx, A = ZS.Audio;
      if (B.custom) return ZS.MapBoss.ai(this, dt, game, p, d, B);
      if (this.type === 'boss5' && !this.enraged && this.hp < this.maxHp * 0.5) {
        this.enraged = true; this.speed *= 1.25; A.play('bossRoar'); game.addShake(6);
        fx.text(this.x, this.y - 22, 'ENRAGED!', '#ff4a2a'); fx.ring(this.x, this.y, 60, '#ff4a2a');
      }
      const cdMul = this.enraged ? 0.65 : 1;
      let c = this.cast;
      if (!c) {
        this.wind = 0;
        this.bcd -= dt;
        if (this.bcd > 0 || d > 340) return 1;
        const opts = B.abil.filter((a) => a !== this.lastAbil && !(a === 'charge' && d < 50));
        const kind = U.pick(opts.length ? opts : B.abil);
        this.lastAbil = kind;
        const wind = { shock: 1.5, scream: 1.5, summon: 1.1, acid: 1.0, charge: 1.1, leap: 1.0 }[kind] * (this.enraged ? 0.8 : 1);
        c = this.cast = { kind, t: 0, wind, phase: 'wind', n: 0, ang: Math.atan2(p.y - this.y, p.x - this.x) };
        this.wind = wind;
        A.play(kind === 'summon' ? 'bossRoar' : 'tele');
        if (kind === 'shock' || kind === 'scream') { fx.tele(this.x, this.y, B.shock.r, wind, kind === 'scream' ? '#ffb060' : '#ff2a2a'); fx.text(this.x, this.y - 24, 'TAKE COVER!', '#ff5a3a'); }
        else if (kind === 'summon') fx.tele(this.x, this.y, 44, wind, '#a040ff');
        else if (kind === 'acid') fx.text(this.x, this.y - 24, 'ACID!', '#9ae040');
        else if (kind === 'charge') fx.text(this.x, this.y - 24, 'CHARGING!', '#ff5a3a');
        else if (kind === 'leap') { c.tx = p.x; c.ty = p.y; fx.tele(c.tx, c.ty, 70, wind, '#ff8a2a'); fx.text(this.x, this.y - 24, 'LEAP!', '#ffb060'); }
        return 0;
      }
      c.t += dt;
      if (c.phase === 'wind') {
        this.wind = Math.max(0.01, c.wind - c.t);
        if (c.kind === 'charge' && c.t < c.wind - 0.45) c.ang = Math.atan2(p.y - this.y, p.x - this.x); // keeps aiming, then locks
        if (c.kind === 'charge' && !c.lined && c.t >= c.wind - 0.45) { c.lined = true; fx.teleLine(this.x, this.y, c.ang, 250, 0.45); }
        this.angle = c.kind === 'charge' ? c.ang : this.angle;
        if (c.t < c.wind) return 0;
        // fire
        this.wind = 0; c.phase = 'act'; c.t = 0;
        if (c.kind === 'shock' || c.kind === 'scream') {
          game.addShock(this.x, this.y, B.shock.r, 175, 0.33, c.kind === 'scream' ? B.shock.slow : 0, c.kind === 'scream' ? '#ffb060' : '#ffe0a0');
          if (B.shock.rings > 1) c.second = true;
        } else if (c.kind === 'summon') {
          this.summon(game, B);
        } else if (c.kind === 'acid') {
          this.acid(game, p, 0);
        } else if (c.kind === 'charge') {
          c.ex = this.x; c.ey = this.y; A.play('bossRoar');
        } else if (c.kind === 'leap') {
          c.sx = this.x; c.sy = this.y; A.play('bossRoar');
          for (let k = 0; k < 12 && !ZS.World.isFree(c.tx, c.ty, this.radius); k++) { c.tx += U.rand(-14, 14); c.ty += U.rand(-14, 14); }
        }
        return 0;
      }
      // act / recover phases
      if (c.kind === 'shock' || c.kind === 'scream') {
        if (c.second && c.t >= 0.85) { c.second = false; fx.tele(this.x, this.y, B.shock.r, 0.01, '#ff2a2a'); game.addShock(this.x, this.y, B.shock.r, 175, 0.33, 0, '#ffe0a0'); }
        if (c.t >= (B.shock.rings > 1 ? 1.7 : 0.9)) { this.cast = null; this.bcd = U.rand(5, 7.5) * cdMul; }
        return 0;
      }
      if (c.kind === 'acid') {
        if (c.n === 0 && c.t >= 0.55) { c.n = 1; this.acid(game, p, 0.25); }
        if (c.t >= 1.1) { this.cast = null; this.bcd = U.rand(4.5, 6.5) * cdMul; }
        return 0;
      }
      if (c.kind === 'summon') {
        if (c.t >= 0.8) { this.cast = null; this.bcd = U.rand(6, 8.5) * cdMul; }
        return 0;
      }
      if (c.kind === 'leap') {
        // Jump through the air to the marked spot and slam down.
        const k = Math.min(1, c.t / 0.45);
        this.x = c.sx + (c.tx - c.sx) * k; this.y = c.sy + (c.ty - c.sy) * k - Math.sin(k * Math.PI) * 0; this.angle = Math.atan2(c.ty - c.sy, c.tx - c.sx);
        if (Math.random() < 0.5) game.fx.dust(this.x, this.y, 1);
        if (k >= 1 && !c.landed) { c.landed = true; game.addShock(this.x, this.y, 70, 230, 0, 0, '#ffb060'); game.fx.dust(this.x, this.y, 16); A.play('slam'); ZS.World.collide(this); }
        if (c.t >= 1.05) { this.cast = null; this.bcd = U.rand(3.5, 5.5) * cdMul; }
        return 0;
      }
      if (c.kind === 'charge') {
        // Dash in a straight line. A wall or building stops it and leaves the boss stunned.
        const sp = 290;
        if (c.t > 0.02) {
          const moved = Math.hypot(this.x - c.ex, this.y - c.ey);
          if (moved < sp * (c.lastDt || 0.016) * 0.45 && c.t > 0.08) {
            this.cast = null; this.stunT = 2.2; this.bcd = U.rand(4, 6) * cdMul; this.wind = 0;
            game.fx.text(this.x, this.y - 22, 'CRASHED!', '#ffe14d'); game.fx.dust(this.x, this.y, 18); game.addShake(5); A.play('slam');
            return 0;
          }
        }
        c.ex = this.x; c.ey = this.y; c.lastDt = dt;
        this.angle = c.ang;
        this.x += Math.cos(c.ang) * sp * dt; this.y += Math.sin(c.ang) * sp * dt;
        game.fx.dust(this.x, this.y, 1);
        const players = game.players;
        for (let i = 0; i < players.length; i++) {
          const q = players[i];
          if (q.dead) continue;
          if (Math.hypot(q.x - this.x, q.y - this.y) < this.radius + q.radius + 2) { q.hurt(this.dmg * 1.3, game, this.x, this.y); q.kx += Math.cos(c.ang) * 160; q.ky += Math.sin(c.ang) * 160; c.t = 9; }
        }
        if (c.t >= 0.75) { this.cast = null; this.bcd = U.rand(4, 6) * cdMul; }
        return 0;
      }
      this.cast = null;
      return 1;
    }

    scream(game) {
      const fx = game.fx; fx.ring(this.x, this.y, 150, '#ffb060'); ZS.Audio.play('bossRoar'); game.addShake(2);
      game.zombies.forEach((z) => { if (z !== this && !z.dead && !z.boss && Math.hypot(z.x - this.x, z.y - this.y) < 170) z.rageT = 5; });
      const mine = game.zombies.reduce((n, z) => n + (z.minion && !z.dead ? 1 : 0), 0);
      for (let k = 0, made = 0; k < 16 && made < 2 && mine + made < 8; k++) {
        const a = Math.random() * 6.283, dd = U.rand(14, 30), x = this.x + Math.cos(a) * dd, y = this.y + Math.sin(a) * dd;
        if (!ZS.World.isFree(x, y, 6)) continue;
        const z = new Zombie(Math.random() < 0.5 ? 'walker' : 'runner', x, y, Math.max(1, this.wave - 2), game.mods); z.minion = true; z.rageT = 5; game.zombies.push(z); made++;
      }
    }

    summon(game, B) {
      const mine = game.zombies.reduce((n, z) => n + (z.minion && !z.dead ? 1 : 0), 0);
      const want = Math.min(this.enraged ? 7 : 5, 3 + Math.floor(this.wave / 15));
      let made = 0;
      for (let k = 0; k < want * 8 && made < want && mine + made < 12; k++) {
        const a = Math.random() * 6.283, dd = this.radius + U.rand(12, 34);
        const x = this.x + Math.cos(a) * dd, y = this.y + Math.sin(a) * dd;
        if (!ZS.World.isFree(x, y, 7)) continue;
        const z = new Zombie(U.pick(B.minions), x, y, Math.max(1, this.wave - 4), game.mods);
        z.minion = true; game.zombies.push(z); made++;
        game.fx.burst(x, y, 6, '#a040ff');
      }
      game.fx.ring(this.x, this.y, 48, '#a040ff'); game.addShake(3);
    }

    acid(game, p, off) {
      const base = Math.atan2(p.y - this.y, p.x - this.x);
      for (let i = -3; i <= 3; i++) game.spit(this.x + Math.cos(base) * this.radius, this.y + Math.sin(base) * this.radius, base + i * 0.17 + off * (i % 2 ? 1 : -1) * 0.5, Math.round(14 + this.wave * 0.5));
    }

    damage(amount, game, angle, opts) {
      if (game.mode === 'base' && ZS.Base.lit(this.x, this.y)) amount *= 1.25;
      if (this.armor && !(opts && (opts.armorPierce || opts.silent))) { // riot armour: strong from the front, weak from behind
        const front = Math.cos(angle - (this.angle + Math.PI)) > 0.4;
        amount *= front ? 0.2 : 1.5;
        if (front) game.fx.burst(this.x + Math.cos(this.angle) * this.radius, this.y + Math.sin(this.angle) * this.radius, 2, '#d6dce2');
      }
      if (isFinite(angle)) this.hitAng = angle;
      this.hp -= amount; this.flashT = 0.07; if (this.mapboss) ZS.MapBoss.reveal(this);
      if (ZS.Settings.v.dmgNums && !(opts && opts.silent)) game.fx.dmgNum(this.x, this.y - this.radius, amount, this.id);
      const kb = (opts && opts.knock !== undefined ? opts.knock : 55) / (this.boss ? 14 : this.type === 'brute' || this.type === 'bloater' ? 3 : 1);
      this.kx += Math.cos(angle) * kb; this.ky += Math.sin(angle) * kb;
      if (!(opts && opts.silent)) {
        game.fx.blood(this.x, this.y, angle, Math.min(8, 2 + Math.floor(amount / 12)), this.type === 'spitter' ? 'acid' : 'blood');
        ZS.Audio.play('hit');
      }
      if (opts && opts.gib) this.forceGib = true;
      if (this.hp <= 0) this.dead = true;
    }

    draw(ctx, camX, camY) {
      const S = ZS.S;
      const frame = 1 + (Math.floor(this.anim) % 2);
      let spr = this.flashT > 0 ? S.zombieFlash[this.type][frame] : S.zombie[this.type][frame];
      if (this.variant && this.flashT <= 0) spr = ZS.Variants.sprite(this, spr, frame);
      const x = Math.round(this.x - camX), y = Math.round(this.y - camY);
      if (ZS.Settings && ZS.Settings.v.zring) { ctx.strokeStyle = this.boss ? '#ff5030' : '#ffc040'; ctx.lineWidth = 1; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, y + this.radius * 0.5, this.radius * 1.5, this.radius * 0.8, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.angle);
      if (this.variant) ctx.globalAlpha = ZS.Variants.alpha(this, ZS.Game);
      if (this.mapboss) { const al = ZS.MapBoss.alpha(this); if (al < 1) ctx.globalAlpha = al; }
      if (this.type === 'bloater') { const s = 1 + 0.07 * Math.sin(this.anim * 0.8); ctx.scale(s, s); }
      ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
      ctx.restore();
      ZS.Season.accessory(ctx, this, x, y);
      if (this.boss && this.wind > 0) { ctx.fillStyle = 'rgba(255,50,30,' + (0.18 + 0.15 * Math.sin(performance.now() / 60)) + ')'; ctx.beginPath(); ctx.arc(x, y, this.radius + 5, 0, 6.283); ctx.fill(); }
      if (this.boss && this.enraged) { ctx.strokeStyle = 'rgba(255,60,30,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, this.radius + 3, 0, 6.283); ctx.stroke(); }
      // Spitter wind-up telegraph and stun marker.
      if (this.wind > 0) { ctx.fillStyle = '#c8ff3a'; ctx.fillRect(x - 1, y - this.radius - 5, 3, 3); }
      if (this.stunT > 0) { ctx.fillStyle = '#ffe14d'; const o = Math.floor(this.anim * 3) % 3; ctx.fillRect(x - 4 + o * 3, y - this.radius - 5, 2, 2); }
      // Health bar for damaged zombies.
      if (this.hp < this.maxHp && !this.boss) {
        const w = this.type === 'brute' ? 18 : this.type === 'bloater' ? 16 : 12, by = y - this.radius - 7;
        ctx.fillStyle = '#000'; ctx.fillRect(x - w / 2 - 1, by - 1, w + 2, 4);
        ctx.fillStyle = '#5a1a1a'; ctx.fillRect(x - w / 2, by, w, 2);
        ctx.fillStyle = '#d63a3a'; ctx.fillRect(x - w / 2, by, Math.max(1, Math.round(w * this.hp / this.maxHp)), 2);
      }
    }
  }

  Zombie.nextId = 0;
  ZS.Zombie = Zombie;
})();
