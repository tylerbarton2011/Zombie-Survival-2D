/* The player: build traits, movement, aiming, weapons, abilities, upgrades. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;

  class Player {
    constructor(x, y, build) {
      this.items = { grenade: 0, mine: 0, wire: 0, spike: 0, barrel: 0, turret: 0 };
      this.spec = { inc: 0, ap: 0, exp: 0 }; this.special = null; // special rounds in stock, and the type loaded now
      this.regenDelay = 0; this.regen = false;
      this.id = ''; this.ctl = null; this.coins = 0; // ctl: remote input source (multiplayer host)
      this.build = build || 'medium';
      this.B = C.BUILDS[this.build];
      this.x = x; this.y = y; this.radius = this.B.radius;
      this.angle = 0; this.kx = 0; this.ky = 0;
      this.up = {}; C.UPGRADES.forEach((u) => (this.up[u.id] = 0));
      this.maxHp = Math.round(C.PLAYER.hp * this.B.hpMul); this.hp = this.maxHp;
      this.owned = {}; this.mag = {}; this.reserve = {};
      this.extra = ''; // a Loadout starting gun that has no normal weapon slot (key 0)
      Object.keys(C.WEAPONS).forEach((k) => {
        this.owned[k] = k === 'pistol';
        this.mag[k] = C.WEAPONS[k].mag;
        this.reserve[k] = C.WEAPONS[k].startReserve;
      });
      this.cur = 'pistol'; this.role = '';
      this.slowT = 0; this.rootT = 0; this.heat = 0; this.overheat = false; this.heatHold = 0; this.spin = 0; // minigun
      this.cool = 0; this.reloadT = 0; this.reloadDur = 0; this.dryT = 0;
      this.invuln = 0; this.anim = 0; this.moving = false; this.flashT = 0; this.muzzleT = 0;
      this.dead = false;
      // Abilities (Q = first, E = second)
      this.abil = this.B.abilities.map((id) => ({ id, cd: 0 }));
      this.dashT = 0; this.dashVx = 0; this.dashVy = 0;
      this.adrenT = 0; this.stimT = 0; this.ironT = 0; this.readyPing = [false, false];
    }

    aim(game) { return this.ctl ? { x: this.ctl.ax, y: this.ctl.ay } : { x: game.mouseWorldX(), y: game.mouseWorldY() }; }
    get weapon() { return C.WEAPONS[this.cur]; }
    // Total bonus of an upgrade: full value per level up to 'soft', a smaller value for levels beyond it.
    upBonus(id) { const u = C.UPGRADES.find((x) => x.id === id), n = this.up[id] || 0; return u.per * Math.min(n, u.soft) + u.per2 * Math.max(0, n - u.soft); }
    magSize(k) { return Math.ceil(C.WEAPONS[k].mag * (1 + this.upBonus('mag'))); }
    pickupRange() { return 34 * (1 + this.upBonus('magnet')) * (this.role === 'scout' ? 1.3 : 1); }
    moveSpeed() {
      if (this.rootT > 0) return 0;
      return C.PLAYER.speed * (1 + this.upBonus('speed')) * (this.role === 'scout' ? 1.1 : 1) * this.B.speedMul *
        (this.adrenT > 0 ? 1.35 : 1) * (this.stimT > 0 ? 1.25 : 1) * (this.reloadT > 0 ? 0.92 : 1) * (this.slowT > 0 ? 0.55 : 1);
    }

    update(dt, game) {
      const I = this.ctl || ZS.Input;
      const ax = I.axis();
      this.moving = ax.x !== 0 || ax.y !== 0;

      // health regeneration after a few seconds without taking damage
      if (this.regenDelay > 0) { this.regenDelay -= dt; this.regen = false; }
      else if (this.hp < this.maxHp) { this.hp = Math.min(this.maxHp, this.hp + this.maxHp * C.REGEN.rate * dt); this.regen = true; }
      else this.regen = false;

      if (this.dashT > 0) {
        this.dashT -= dt;
        this.x += this.dashVx * dt; this.y += this.dashVy * dt;
        game.fx.burst(this.x, this.y, 2, '#ffffff');
      } else {
        const speed = this.moveSpeed();
        this.x += (ax.x * speed + this.kx) * dt;
        this.y += (ax.y * speed + this.ky) * dt;
      }
      const decay = Math.min(1, dt * 12);
      this.kx -= this.kx * decay; this.ky -= this.ky * decay;
      ZS.World.collide(this);

      const aim = this.aim(game);
      this.angle = Math.atan2(aim.y - this.y, aim.x - this.x);

      if (this.moving) this.anim += dt * 9;
      this.cool -= dt; this.invuln -= dt; this.dryT -= dt;
      this.flashT -= dt; this.muzzleT -= dt;
      this.adrenT -= dt; this.stimT -= dt; this.ironT -= dt; this.slowT -= dt; this.rootT -= dt;
      if (this.adrenT > 0 && Math.random() < 0.5) game.fx.burst(this.x, this.y, 1, '#ffd040');
      this.abil.forEach((a, i) => {
        if (a.cd > 0) {
          a.cd -= dt;
          if (a.cd <= 0) { a.cd = 0; if (!this.ctl) ZS.Audio.play('ready'); }
        }
      });

      if (this.reloadT > 0) {
        this.reloadT -= dt;
        if (this.reloadT <= 0) this.finishReload();
      }

      I.mouse.pressT -= dt;
      const w = this.weapon;
      // Minigun: spins up while the trigger is held, builds heat, cools down when released.
      this.heatHold -= dt;
      if (this.heatHold <= 0 && this.heat > 0) {
        this.heat = Math.max(0, this.heat - (this.overheat ? 0.32 : 0.28) * dt);
      }
      if (this.overheat && this.heat <= 0.3) this.overheat = false;
      const trig = !(game.buildOn && !this.ctl) && I.mouse.down && this.cur === 'minigun' && !this.overheat;
      this.spin = trig ? Math.min(1, this.spin + dt / 0.45) : Math.max(0, this.spin - dt * 2.2);
      const blockFire = game.buildOn && !this.ctl;
      if (blockFire) I.mouse.pressT = 0;
      const wantsFire = !blockFire && (w.auto ? I.mouse.down : I.mouse.pressT > 0);
      if (wantsFire && this.cool <= 0) {
        if (this.shoot(game) && !w.auto) I.mouse.pressT = 0;
      }
      if (this.mag[this.cur] <= 0 && this.reserve[this.cur] > 0 && this.reloadT <= 0 && this.cool <= 0) this.startReload();

      // Bleeding when badly hurt.
      if (this.hp < this.maxHp * 0.3 && !this.dead) {
        game.fx.dripT -= dt;
        if (game.fx.dripT <= 0) { game.fx.dripT = 0.35; game.fx.drip(this.x, this.y); }
      }
    }

    // ---------- Combat ----------
    shoot(game) {
      const w = this.weapon;
      if (this.reloadT > 0) return false;
      if (w.heat) {
        if (this.overheat) { if (this.dryT <= 0) { ZS.Audio.play('empty'); this.dryT = 0.3; } return false; }
      } else if (this.mag[this.cur] <= 0) {
        if (this.reserve[this.cur] > 0) this.startReload();
        else if (this.dryT <= 0) { ZS.Audio.play('empty'); this.dryT = 0.3; }
        return false;
      }
      if (w.heat) {
        this.heat = Math.min(1, this.heat + w.heatPerShot); this.heatHold = 0.35;
        if (this.heat >= 1) { this.overheat = true; ZS.Audio.play('overheat'); game.fx.burst(this.x, this.y, 10, '#d8d8d8'); game.fx.text(this.x, this.y - 12, 'OVERHEAT!', '#ff7a30'); }
      } else if (w.fuel) this.mag[this.cur] = Math.max(0, this.mag[this.cur] - w.fuel);
      else this.mag[this.cur]--;
      this.cool = w.interval / (1 + this.upBonus('rate')) / (this.adrenT > 0 ? 1.35 : 1) / (w.heat ? 0.4 + 0.6 * this.spin : 1);
      const dmg = w.dmg * (1 + this.upBonus('damage')) * this.B.damageMul;
      // Special rounds: one per shot, for ordinary guns only.
      let sp = null;
      if (this.special && !w.heat && !w.flame && !w.explosive) {
        if (this.spec[this.special] > 0) { sp = this.special; this.spec[sp]--; if (this.spec[sp] <= 0) { this.spec[sp] = 0; this.special = null; if (this === game.player) game.fx.text(this.x, this.y - 12, 'OUT OF ' + C.SPECIAL[sp].name.toUpperCase(), '#ffb060'); } }
        else this.special = null;
      }
      const cos = Math.cos(this.angle), sin = Math.sin(this.angle);
      const mo = w.muzzle * this.B.scale;
      const mx = this.x + cos * mo - sin * 0.5, my = this.y + sin * mo + cos * 0.5;
      const spread = w.spread * this.B.spreadMul;
      for (let i = 0; i < w.pellets; i++) {
        const a = this.angle + (Math.random() - 0.5) * 2 * spread;
        const s = w.speed * (0.92 + Math.random() * 0.16);
        game.bullets.push({
          x: mx, y: my, px: mx, py: my, vx: Math.cos(a) * s, vy: Math.sin(a) * s, dmg, life: w.life,
          color: sp ? C.SPECIAL[sp].color : w.color, pierce: w.flame ? 99 : sp === 'ap' ? Math.max(3, w.pierce || 0) : (w.pierce || 0), explosive: sp === 'exp' ? { radius: 20, dmg: Math.max(30, dmg * 1.4) } : (w.explosive || null), hitSet: null, flame: !!w.flame, burnT: sp === 'inc' ? 3 : (w.burnTime || 0), burnDps: sp === 'inc' ? 6 : (w.burnDps || 0), ap: sp === 'ap', inc: sp === 'inc',
        });
      }
      this.kx -= cos * w.kick * this.B.knockMul; this.ky -= sin * w.kick * this.B.knockMul;
      this.muzzleT = 0.05;
      game.addShake(w.shake);
      if (!w.flame) game.fx.spark(mx, my, cos, sin, 3, w.color);
      if (!w.explosive && !w.flame) game.fx.casing(this.x, this.y, this.angle);
      ZS.Audio.play(this.cur);
      game.stats.shots++;
      return true;
    }

    startReload() {
      if (this.reloadT > 0) return;
      const k = this.cur;
      if (C.WEAPONS[k].heat || C.WEAPONS[k].flame) return;
      if (this.mag[k] >= this.magSize(k) || this.reserve[k] <= 0) return;
      const mul = (1 - this.upBonus('reload')) * this.B.reloadMul * (this.adrenT > 0 ? 0.75 : 1);
      this.reloadDur = Math.max(0.25, C.WEAPONS[k].reload * mul);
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

    weaponList() { if (this.storyList && ZS.Game && ZS.Game.story) return this.storyList; return this.extra ? C.WEAPON_ORDER.concat(this.extra) : C.WEAPON_ORDER; }
    weaponAt(i) { if (this.storyList && ZS.Game && ZS.Game.story) { const k = i < 0 ? null : this.storyList[i]; return k && this.owned[k] ? this.setWeapon(k) : false; } const k = i < 0 ? this.extra : C.WEAPON_ORDER[i]; return k ? this.setWeapon(k) : false; }

    cycleWeapon(dir) {
      const order = this.weaponList().filter((k) => this.owned[k]);
      if (order.length < 2) return;
      const i = order.indexOf(this.cur);
      this.setWeapon(order[(i + dir + order.length) % order.length]);
    }

    // B: cycle through plain rounds and whichever special rounds you have in stock.
    cycleSpecial() {
      const opts = [null].concat(C.SPECIAL_ORDER.filter((k) => this.spec[k] > 0));
      if (opts.length < 2) { if (this === ZS.Game.player) ZS.Audio.play('empty'); return; }
      this.special = opts[(opts.indexOf(this.special) + 1) % opts.length];
      if (this === ZS.Game.player) ZS.Audio.play('click');
    }

    heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); }

    hurt(dmg, game, fromX, fromY) {
      if (this.invuln > 0 || this.dead) return;
      dmg *= this.B.damageTaken * (this.ironT > 0 ? 0.4 : 1);
      this.hp -= dmg;
      this.invuln = 0.25; this.flashT = 0.12; this.regenDelay = C.REGEN.delay; this.regen = false;
      const a = Math.atan2(this.y - fromY, this.x - fromX);
      const kn = this.B.knockMul * (this.ironT > 0 ? 0 : 1);
      this.kx += Math.cos(a) * 40 * kn; this.ky += Math.sin(a) * 40 * kn;
      if (this === game.player) { game.addShake(3); game.hurtFlash = 0.5; ZS.Audio.play('hurt'); }
      game.fx.blood(this.x, this.y, a, 6);
      if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    }

    // ---------- Abilities ----------
    useAbility(i, game) {
      const a = this.abil[i];
      if (!a || a.cd > 0 || this.dead) return false;
      const def = C.ABILITIES[a.id];
      const A = ZS.Audio;
      switch (a.id) {
        case 'dash': {
          const ax = (this.ctl || ZS.Input).axis();
          let dx = ax.x, dy = ax.y;
          if (!dx && !dy) { dx = Math.cos(this.angle); dy = Math.sin(this.angle); }
          this.dashT = 0.18; this.dashVx = dx * 300; this.dashVy = dy * 300;
          this.invuln = Math.max(this.invuln, 0.3);
          game.fx.burst(this.x, this.y, 8, '#ffffff');
          A.play('dash');
          break;
        }
        case 'adrenaline':
          this.adrenT = def.dur; game.fx.ring(this.x, this.y, 26, '#ffd040'); A.play('adrenaline');
          break;
        case 'grenade': {
          const aim = this.aim(game);
          let tx = aim.x, ty = aim.y;
          const d = Math.hypot(tx - this.x, ty - this.y), max = 150;
          if (d > max) { tx = this.x + ((tx - this.x) / d) * max; ty = this.y + ((ty - this.y) / d) * max; }
          game.throwGrenade(this.x, this.y, tx, ty, def);
          A.play('throw');
          break;
        }
        case 'stim':
          this.heal(40); this.stimT = def.dur;
          game.fx.text(this.x, this.y - 12, '+40 HP', '#7aff9a'); game.fx.ring(this.x, this.y, 22, '#5aff8a');
          A.play('stim');
          break;
        case 'slam':
          game.slam(this.x, this.y, def.radius, def.dmg);
          break;
        case 'ironskin':
          this.ironT = def.dur; game.fx.ring(this.x, this.y, 24, '#b8c0d0'); A.play('ironskin');
          break;
      }
      a.cd = def.cd;
      return true;
    }

    // 0..1 progress of an ability still running (for HUD), or 0
    activeFrac(id) {
      const d = C.ABILITIES[id];
      if (id === 'adrenaline') return Math.max(0, this.adrenT / d.dur);
      if (id === 'stim') return Math.max(0, this.stimT / d.dur);
      if (id === 'ironskin') return Math.max(0, this.ironT / d.dur);
      return 0;
    }

    // Rising green crosses while health is regenerating.
    drawRegen(ctx, camX, camY) {
      const t = performance.now() / 1000;
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.9 + i / 3) % 1;
        const x = Math.round(this.x - camX + (i - 1) * 5), y = Math.round(this.y - camY - 6 - ph * 12);
        ctx.fillStyle = 'rgba(80,255,130,' + (1 - ph) * 0.95 + ')';
        ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1);
      }
    }

    draw(ctx, camX, camY) {
      this.drawBody(ctx, camX, camY);
      if (this.regen && !this.dead) this.drawRegen(ctx, camX, camY);
    }

    drawBody(ctx, camX, camY) {
      if (ZS.StoryMode && ZS.StoryMode.S && ZS.StoryMode.S.hidePlayer && this === ZS.Game.player) return; // e.g. Jake inside the truck
      const S = ZS.S;
      const frame = this.moving ? 1 + (Math.floor(this.anim) % 2) : 0;
      const SMd = ZS.StoryMode, jk = !!(SMd && SMd.S && SMd.S.ch.hero === 'jake' && ZS.Game.story && this === ZS.Game.player);
      const spr = jk ? (this.flashT > 0 ? S.jakeFlash[frame] : S.jake[frame]) : (this.flashT > 0 ? S.playerFlash[this.build][frame] : S.player[this.build][frame]);
      const x = Math.round(this.x - camX), y = Math.round(this.y - camY);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.angle);
      ctx.scale(this.B.scale * (jk ? 0.93 : 1), this.B.scale * (jk ? 0.93 : 1));
      ctx.drawImage(spr, -8, -8);
      const gun = S.weapons[this.cur];
      ctx.drawImage(gun, 2, -Math.floor(gun.height / 2));
      if (this.muzzleT > 0) {
        const m = this.weapon.muzzle;
        if (this.weapon.flame) { ctx.fillStyle = '#ff7a1a'; ctx.fillRect(m - 2, -2, 6, 4); ctx.fillStyle = '#ffe070'; ctx.fillRect(m, -1, 4, 2); }
        else { ctx.fillStyle = '#fff6b0'; ctx.fillRect(m - 1, -2, 5, 4);
        ctx.fillStyle = '#ffb030'; ctx.fillRect(m + 3, -1, 4, 2); }
      }
      ctx.restore();
      if (this.ironT > 0) {
        ctx.globalAlpha = 0.45 + 0.25 * Math.sin(this.ironT * 14);
        ctx.strokeStyle = '#c8d4ea'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 10, 0, 6.283); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  ZS.Player = Player;
})();
