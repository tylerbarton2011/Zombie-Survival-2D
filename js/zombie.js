/* Zombies: chase AI, wall sliding, unstick logic, attacks, and special behaviours. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;

  class Zombie {
    constructor(type, x, y, wave, mods) {
      mods = mods || { hp: 1, speed: 1, dmg: 1 };
      const d = C.ZOMBIES[type];
      this.id = ++Zombie.nextId;
      this.type = type; this.x = x; this.y = y; this.radius = d.radius;
      const hpMul = 1 + 0.07 * (wave - 1);
      const spMul = 1 + Math.min(0.35, 0.02 * (wave - 1));
      this.maxHp = Math.round(d.hp * hpMul * mods.hp); this.hp = this.maxHp;
      this.speed = d.speed * spMul * mods.speed * U.rand(0.9, 1.1);
      this.dmg = Math.round(d.dmg * (1 + 0.03 * (wave - 1)) * mods.dmg);
      this.angle = 0; this.attackCd = U.rand(0, 0.5); this.flashT = 0;
      this.kx = 0; this.ky = 0; this.anim = U.rand(0, 6);
      this.avoidT = 0; this.avoidSign = 1; this.stuckT = 0; this.lx = x; this.ly = y;
      this.groanT = U.rand(2, 8); this.lunge = 0; this.dead = false;
      this.stunT = 0; this.forceGib = false; this.isZombie = true; this.hitS = null; this.slowT = 0; this.slowMul = 1; this.trapT = 0;
      // Spitter state
      this.spitT = U.rand(1, 2.5); this.wind = 0; this.strafe = Math.random() < 0.5 ? -1 : 1; this.strafeT = U.rand(1, 3);
    }

    update(dt, game, all) {
      const base = game.mode === 'base';
      const p = base ? ZS.Base.targetFor(this, game) : game.nearestPlayer(this.x, this.y);
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;
      this.angle = Math.atan2(uy, ux);
      this.attackCd -= dt; this.lunge -= dt; this.flashT -= dt;

      let speedMul = 1;
      if (this.stunT > 0) {
        this.stunT -= dt; speedMul = 0;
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
      } else if (this.type === 'crawler') {
        // Bursts of speed.
        speedMul = 0.7 + 0.6 * Math.max(0, Math.sin(this.anim * 0.45));
      }

      if (this.avoidT > 0) {
        this.avoidT -= dt;
        const a = this.avoidSign * 1.3;
        const c = Math.cos(a), s = Math.sin(a);
        const nx = ux * c - uy * s; uy = ux * s + uy * c; ux = nx;
      }

      if (this.slowT > 0) { this.slowT -= dt; speedMul *= this.slowMul; }
      const sp = this.speed * speedMul * (this.lunge > 0 ? 1.6 : 1);
      this.x += (ux * sp + this.kx) * dt;
      this.y += (uy * sp + this.ky) * dt;
      const decay = Math.min(1, dt * 8);
      this.kx -= this.kx * decay; this.ky -= this.ky * decay;

      // Separate from other zombies.
      for (let i = 0; i < all.length; i++) {
        const o = all[i];
        if (o === this || o.dead) continue;
        const ox = this.x - o.x, oy = this.y - o.y;
        const min = this.radius + o.radius - 1;
        const d2 = ox * ox + oy * oy;
        if (d2 < min * min && d2 > 0.0001) {
          const dd = Math.sqrt(d2), push = (min - dd) * 0.5;
          this.x += (ox / dd) * push; this.y += (oy / dd) * push;
        }
      }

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
      }

      this.groanT -= dt;
      if (this.groanT <= 0) {
        this.groanT = U.rand(4, 10);
        if (d < 160) ZS.Audio.play('groan');
      }
    }

    damage(amount, game, angle, opts) {
      if (game.mode === 'base' && ZS.Base.lit(this.x, this.y)) amount *= 1.25;
      this.hp -= amount; this.flashT = 0.07;
      const kb = (opts && opts.knock !== undefined ? opts.knock : 55) / (this.type === 'brute' || this.type === 'bloater' ? 3 : 1);
      this.kx += Math.cos(angle) * kb; this.ky += Math.sin(angle) * kb;
      game.fx.blood(this.x, this.y, angle, Math.min(8, 2 + Math.floor(amount / 12)), this.type === 'spitter' ? 'acid' : 'blood');
      ZS.Audio.play('hit');
      if (opts && opts.gib) this.forceGib = true;
      if (this.hp <= 0) this.dead = true;
    }

    draw(ctx, camX, camY) {
      const S = ZS.S;
      const frame = 1 + (Math.floor(this.anim) % 2);
      const spr = this.flashT > 0 ? S.zombieFlash[this.type][frame] : S.zombie[this.type][frame];
      const x = Math.round(this.x - camX), y = Math.round(this.y - camY);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.angle);
      if (this.type === 'bloater') { const s = 1 + 0.07 * Math.sin(this.anim * 0.8); ctx.scale(s, s); }
      ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
      ctx.restore();
      // Spitter wind-up telegraph and stun marker.
      if (this.wind > 0) { ctx.fillStyle = '#c8ff3a'; ctx.fillRect(x - 1, y - this.radius - 5, 3, 3); }
      if (this.stunT > 0) { ctx.fillStyle = '#ffe14d'; const o = Math.floor(this.anim * 3) % 3; ctx.fillRect(x - 4 + o * 3, y - this.radius - 5, 2, 2); }
      // Health bar for damaged zombies.
      if (this.hp < this.maxHp) {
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
