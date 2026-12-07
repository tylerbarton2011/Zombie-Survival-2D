/* The player: movement, aiming, weapons, upgrades. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;

  class Player {
    constructor(x, y) {
      this.x = x; this.y = y; this.radius = C.PLAYER.radius;
      this.angle = 0; this.kx = 0; this.ky = 0;
      this.up = {}; C.UPGRADES.forEach((u) => (this.up[u.id] = 0));
      this.maxHp = C.PLAYER.hp; this.hp = this.maxHp;
      this.owned = {}; this.mag = {}; this.reserve = {};
      C.WEAPON_ORDER.forEach((k) => {
        this.owned[k] = k === 'pistol';
        this.mag[k] = C.WEAPONS[k].mag;
        this.reserve[k] = C.WEAPONS[k].startReserve;
      });
      this.cur = 'pistol';
      this.cool = 0; this.reloadT = 0; this.reloadDur = 0; this.dryT = 0;
      this.invuln = 0; this.anim = 0; this.moving = false; this.flashT = 0; this.muzzleT = 0;
      this.dead = false;
    }

    get weapon() { return C.WEAPONS[this.cur]; }
    magSize(k) { return Math.ceil(C.WEAPONS[k].mag * (1 + 0.2 * this.up.mag)); }
    pickupRange() { return 34 * (1 + 0.3 * this.up.magnet); }

    update(dt, game) {
      const I = ZS.Input;
      const ax = I.axis();
      this.moving = ax.x !== 0 || ax.y !== 0;
      const speed = C.PLAYER.speed * (1 + 0.06 * this.up.speed) * (this.reloadT > 0 ? 0.92 : 1);
      this.x += (ax.x * speed + this.kx) * dt;
      this.y += (ax.y * speed + this.ky) * dt;
      const decay = Math.min(1, dt * 12);
      this.kx -= this.kx * decay; this.ky -= this.ky * decay;
      ZS.World.collide(this);

      // Aim at the mouse (world space).
      this.angle = Math.atan2(game.mouseWorldY() - this.y, game.mouseWorldX() - this.x);

      if (this.moving) this.anim += dt * 9;
      this.cool -= dt; this.invuln -= dt; this.dryT -= dt;
      this.flashT -= dt; this.muzzleT -= dt;

      if (this.reloadT > 0) {
        this.reloadT -= dt;
        if (this.reloadT <= 0) this.finishReload();
      }

      I.mouse.pressT -= dt;
      const w = this.weapon;
      const wantsFire = w.auto ? I.mouse.down : I.mouse.pressT > 0;
      if (wantsFire && this.cool <= 0) {
        if (this.shoot(game) && !w.auto) I.mouse.pressT = 0;
      }
      // Auto-reload when the magazine is empty.
      if (this.mag[this.cur] <= 0 && this.reserve[this.cur] > 0 && this.reloadT <= 0 && this.cool <= 0) this.startReload();
    }

    shoot(game) {
      const w = this.weapon;
      if (this.reloadT > 0) return false;
      if (this.mag[this.cur] <= 0) {
        if (this.reserve[this.cur] > 0) this.startReload();
        else if (this.dryT <= 0) { ZS.Audio.play('empty'); this.dryT = 0.3; }
        return false;
      }
      this.mag[this.cur]--;
      this.cool = w.interval / (1 + 0.1 * this.up.rate);
      const dmg = w.dmg * (1 + 0.12 * this.up.damage);
      const cos = Math.cos(this.angle), sin = Math.sin(this.angle);
      const mx = this.x + cos * w.muzzle - sin * 0.5, my = this.y + sin * w.muzzle + cos * 0.5;
      for (let i = 0; i < w.pellets; i++) {
        const a = this.angle + (Math.random() - 0.5) * 2 * w.spread;
        const s = w.speed * (0.92 + Math.random() * 0.16);
        game.bullets.push({ x: mx, y: my, px: mx, py: my, vx: Math.cos(a) * s, vy: Math.sin(a) * s, dmg, life: w.life, color: w.color });
      }
      this.kx -= cos * w.kick; this.ky -= sin * w.kick;
      this.muzzleT = 0.05;
      game.addShake(w.shake);
      game.fx.spark(mx, my, cos, sin, 3, w.color);
      game.fx.casing(this.x, this.y, this.angle);
      ZS.Audio.play(this.cur);
      game.stats.shots++;
      return true;
    }

    startReload() {
      if (this.reloadT > 0) return;
      const k = this.cur;
      if (this.mag[k] >= this.magSize(k) || this.reserve[k] <= 0) return;
      this.reloadDur = C.WEAPONS[k].reload * (1 - 0.12 * this.up.reload);
      this.reloadT = this.reloadDur;
      ZS.Audio.play('reload');
    }

    finishReload() {
      const k = this.cur;
      const take = Math.min(this.magSize(k) - this.mag[k], this.reserve[k]);
      this.mag[k] += take; this.reserve[k] -= take;
      this.reloadT = 0;
      ZS.Audio.play('reloadDone');
    }

    setWeapon(k) {
      if (!this.owned[k] || k === this.cur) return false;
      this.cur = k; this.reloadT = 0; this.cool = 0.18;
      ZS.Audio.play('switch');
      return true;
    }

    cycleWeapon(dir) {
      const order = C.WEAPON_ORDER.filter((k) => this.owned[k]);
      if (order.length < 2) return;
      const i = order.indexOf(this.cur);
      this.setWeapon(order[(i + dir + order.length) % order.length]);
    }

    heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }

    hurt(dmg, game, fromX, fromY) {
      if (this.invuln > 0 || this.dead) return;
      this.hp -= dmg;
      this.invuln = 0.25; this.flashT = 0.12;
      const a = Math.atan2(this.y - fromY, this.x - fromX);
      this.kx += Math.cos(a) * 40; this.ky += Math.sin(a) * 40;
      game.addShake(3); game.hurtFlash = 0.5;
      ZS.Audio.play('hurt');
      game.fx.blood(this.x, this.y, a, 6, '#a01818');
      if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    }

    draw(ctx, camX, camY) {
      const S = ZS.S;
      const frame = this.moving ? 1 + (Math.floor(this.anim) % 2) : 0;
      const spr = this.flashT > 0 ? S.playerFlash[frame] : S.player[frame];
      const x = Math.round(this.x - camX), y = Math.round(this.y - camY);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.angle);
      ctx.drawImage(spr, -8, -8);
      const gun = S.weapons[this.cur];
      ctx.drawImage(gun, 2, -Math.floor(gun.height / 2));
      if (this.muzzleT > 0) {
        const m = this.weapon.muzzle;
        ctx.fillStyle = '#fff6b0'; ctx.fillRect(m - 1, -2, 5, 4);
        ctx.fillStyle = '#ffb030'; ctx.fillRect(m + 3, -1, 4, 2);
      }
      ctx.restore();
    }
  }

  ZS.Player = Player;
})();
