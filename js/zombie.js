/* Zombies: chase AI, wall sliding, unstick logic, attacks. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;

  class Zombie {
    constructor(type, x, y, wave) {
      const d = C.ZOMBIES[type];
      this.type = type; this.x = x; this.y = y; this.radius = d.radius;
      const hpMul = 1 + 0.07 * (wave - 1);
      const spMul = 1 + Math.min(0.35, 0.02 * (wave - 1));
      this.maxHp = Math.round(d.hp * hpMul); this.hp = this.maxHp;
      this.speed = d.speed * spMul * U.rand(0.9, 1.1);
      this.dmg = Math.round(d.dmg * (1 + 0.03 * (wave - 1)));
      this.angle = 0; this.attackCd = U.rand(0, 0.5); this.flashT = 0;
      this.kx = 0; this.ky = 0; this.anim = U.rand(0, 6);
      this.avoidT = 0; this.avoidSign = 1; this.stuckT = 0; this.lx = x; this.ly = y;
      this.groanT = U.rand(2, 8); this.lunge = 0; this.dead = false;
    }

    update(dt, game, all) {
      const p = game.player;
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      let ux = dx / d, uy = dy / d;

      if (this.avoidT > 0) {
        this.avoidT -= dt;
        const a = this.avoidSign * 1.3;
        const c = Math.cos(a), s = Math.sin(a);
        const nx = ux * c - uy * s; uy = ux * s + uy * c; ux = nx;
      }
      this.angle = Math.atan2(uy, ux);

      const sp = this.speed * (this.lunge > 0 ? 1.6 : 1);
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
        this.x -= ux * push * 0.7; this.y -= uy * push * 0.7;
        p.x += ux * push * 0.3; p.y += uy * push * 0.3;
      }

      ZS.World.collide(this);

      // Unstick: if barely moving for a while, sidestep around the obstacle.
      this.stuckT += dt;
      if (this.stuckT > 0.5) {
        const moved = Math.hypot(this.x - this.lx, this.y - this.ly);
        if (moved < sp * 0.5 * 0.35 && d > this.radius + p.radius + 3 && this.avoidT <= 0) {
          this.avoidT = U.rand(0.6, 1.1); this.avoidSign = Math.random() < 0.5 ? -1 : 1;
        }
        this.lx = this.x; this.ly = this.y; this.stuckT = 0;
      }

      // Attack.
      this.attackCd -= dt; this.lunge -= dt; this.flashT -= dt;
      this.anim += dt * (4 + sp * 0.12);
      if (d < this.radius + p.radius + 2.5 && this.attackCd <= 0) {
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

    damage(amount, game, angle) {
      this.hp -= amount; this.flashT = 0.07;
      this.kx += Math.cos(angle) * 55 / (this.type === 'brute' ? 3 : 1);
      this.ky += Math.sin(angle) * 55 / (this.type === 'brute' ? 3 : 1);
      game.fx.blood(this.x, this.y, angle, 3, '#5a8a2a');
      ZS.Audio.play('hit');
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
      ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
      ctx.restore();
      // Health bar for damaged zombies.
      if (this.hp < this.maxHp) {
        const w = this.type === 'brute' ? 18 : 12, by = y - this.radius - 7;
        ctx.fillStyle = '#000'; ctx.fillRect(x - w / 2 - 1, by - 1, w + 2, 4);
        ctx.fillStyle = '#5a1a1a'; ctx.fillRect(x - w / 2, by, w, 2);
        ctx.fillStyle = '#d63a3a'; ctx.fillRect(x - w / 2, by, Math.max(1, Math.round(w * this.hp / this.maxHp)), 2);
      }
    }
  }

  ZS.Zombie = Zombie;
})();
