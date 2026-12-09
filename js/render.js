/* Drawing: world, entities, effects, crosshair and minimap. */
(function () {
  const ZS = window.ZS, Game = ZS.Game, World = ZS.World, U = ZS.U, C = ZS.CFG;

  Game.render = function () {
    const ctx = this.ctx, vw = this.vw, vh = this.vh;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, vw, vh);

    let camX, camY;
    if (this.state === 'menu') {
      // Slow cinematic pan over the map behind the main menu.
      const t = this.menuT * 0.12;
      camX = U.clamp(Math.round(800 - vw / 2 + Math.sin(t) * 520), 0, Math.max(0, World.w - vw));
      camY = U.clamp(Math.round(600 - vh / 2 + Math.cos(t * 0.8) * 300), 0, Math.max(0, World.h - vh));
    } else {
      const sh = this.shake;
      camX = U.clamp(this.cam.x + Math.round(U.rand(-sh, sh)), 0, Math.max(0, World.w - vw));
      camY = U.clamp(this.cam.y + Math.round(U.rand(-sh, sh)), 0, Math.max(0, World.h - vh));
    }

    World.drawGround(ctx, camX, camY, vw, vh);

    if (this.state === 'menu' || !this.player) {
      this.drawScenery(ctx, camX, camY, null);
      World.drawFires(ctx, camX, camY, vw, vh, performance.now() / 1000);
      World.drawRoofs(ctx, camX, camY, vw, vh);
      this.drawAtmosphere(ctx);
      return;
    }

    const p = this.player;
    this.fx.drawBloodLayer(ctx, camX, camY, vw, vh);
    this.fx.drawDecals(ctx, camX, camY, vw, vh);
    this.drawPickups(ctx, camX, camY);
    this.drawMines(ctx, camX, camY);
    this.drawScenery(ctx, camX, camY, p);
    World.drawFires(ctx, camX, camY, vw, vh, performance.now() / 1000);
    this.drawBullets(ctx, camX, camY);
    this.drawProjectiles(ctx, camX, camY);
    this.fx.drawParticles(ctx, camX, camY);
    this.fx.drawRings(ctx, camX, camY);
    World.drawRoofs(ctx, camX, camY, vw, vh);

    // Reload progress bar.
    if (p.reloadT > 0 && !p.dead) {
      const x = Math.round(p.x - camX) - 9, y = Math.round(p.y - camY) + 11;
      const f = 1 - p.reloadT / p.reloadDur;
      ctx.fillStyle = '#000'; ctx.fillRect(x - 1, y - 1, 20, 5);
      ctx.fillStyle = '#444'; ctx.fillRect(x, y, 18, 3);
      ctx.fillStyle = '#f1c40f'; ctx.fillRect(x, y, Math.round(18 * f), 3);
    }

    this.fx.drawTexts(ctx, camX, camY);

    this.drawAtmosphere(ctx);

    // Wave-based dusk tint.
    const dusk = Math.min(0.32, 0.035 * (this.wave - 1));
    if (dusk > 0) { ctx.fillStyle = 'rgba(8,10,50,' + dusk + ')'; ctx.fillRect(0, 0, vw, vh); }

    if (this.state === 'playing') this.drawCrosshair(ctx);
    this.drawMinimap();
  };

  // Trees, zombies and the player sorted by Y for correct overlap.
  Game.drawScenery = function (ctx, camX, camY, p) {
    const vw = this.vw, vh = this.vh, list = [];
    const S = ZS.S;
    for (let i = 0; i < World.trees.length; i++) {
      const t = World.trees[i];
      if (t.x < camX - 20 || t.x > camX + vw + 20 || t.y < camY - 4 || t.y > camY + vh + 40) continue;
      list.push({ y: t.y, tree: t });
    }
    if (p) {
      for (let i = 0; i < this.zombies.length; i++) {
        const z = this.zombies[i];
        if (z.x < camX - 24 || z.x > camX + vw + 24 || z.y < camY - 24 || z.y > camY + vh + 24) continue;
        list.push({ y: z.y, z });
      }
      if (this.state !== 'dying' && this.state !== 'gameover') this.players.forEach((q) => { if (!q.dead) list.push({ y: q.y, player: q }); });
    }
    list.sort((a, b) => a.y - b.y);
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e.tree) {
        const t = e.tree, spr = S.trees[t.v];
        const x = Math.round(t.x - camX - spr.width / 2), y = Math.round(t.y - camY - spr.height + 2);
        // See-through canopy when something is hiding behind it.
        const hide = p && p.y < t.y && Math.abs(p.x - t.x) < spr.width / 2 && p.y > t.y - spr.height + 4;
        if (hide) ctx.globalAlpha = 0.5;
        ctx.drawImage(spr, x, y);
        ctx.globalAlpha = 1;
      } else if (e.z) {
        this.drawShadow(ctx, e.z.x - camX, e.z.y - camY, e.z.radius);
        e.z.draw(ctx, camX, camY);
      } else {
        const q = e.player;
        this.drawShadow(ctx, q.x - camX, q.y - camY, q.radius);
        q.draw(ctx, camX, camY);
        if (q !== p) this.drawName(ctx, q, camX, camY);
      }
    }
  };

  // Teammate name tag and health bar.
  Game.drawName = function (ctx, q, camX, camY) {
    const x = Math.round(q.x - camX), y = Math.round(q.y - camY) - 13;
    ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#000'; ctx.fillText(q.name || '', x + 1, y + 1);
    ctx.fillStyle = q.B.jacket; ctx.fillText(q.name || '', x, y);
    ctx.fillStyle = '#000'; ctx.fillRect(x - 8, y + 2, 16, 3);
    ctx.fillStyle = '#d63a3a'; ctx.fillRect(x - 7, y + 3, Math.max(1, Math.round(14 * q.hp / q.maxHp)), 1);
    ctx.textAlign = 'left';
  };

  Game.drawShadow = function (ctx, x, y, r) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.round(x - r), Math.round(y + r - 2), Math.round(r * 2), 3);
  };

  Game.drawPickups = function (ctx, camX, camY) {
    const S = ZS.S;
    for (let i = 0; i < this.pickups.length; i++) {
      const o = this.pickups[i];
      if (o.life < 4 && Math.floor(o.life * 6) % 2 === 0) continue; // blink before despawn
      const spr = o.type === 'coin' ? S.coin : o.type === 'ammo' ? S.ammo : o.type === 'grenade' ? S.grenadeItem : o.type === 'mine' ? S.mineItem : S.medkit;
      const x = Math.round(o.x - camX - spr.width / 2), y = Math.round(o.y - camY - spr.height / 2);
      if (o.type === 'grenade' || o.type === 'mine') { ctx.fillStyle = 'rgba(160,230,100,' + (0.12 + 0.08 * Math.sin(o.bob)) + ')'; ctx.beginPath(); ctx.arc(x + spr.width / 2, y + spr.height / 2, 9, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 1, y + spr.height, spr.width - 1, 2);
      ctx.drawImage(spr, x, y - Math.round(Math.abs(Math.sin(o.bob)) * 2));
    }
  };

  Game.drawMines = function (ctx, camX, camY) {
    const S = ZS.S;
    for (let i = 0; i < this.mines.length; i++) {
      const m = this.mines[i];
      const x = Math.round(m.x - camX), y = Math.round(m.y - camY);
      if (x < -10 || y < -10 || x > this.vw + 10 || y > this.vh + 10) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 4, y + 2, 9, 2);
      ctx.drawImage(S.mineItem, x - 5, y - 4);
      if (m.armed && Math.floor(m.blink * 2.5) % 2 === 0) { ctx.fillStyle = '#ff4a2a'; ctx.fillRect(x - 1, y - 1, 2, 2); ctx.fillStyle = 'rgba(255,60,30,0.2)'; ctx.fillRect(x - 3, y - 3, 6, 6); }
    }
  };

  // Map tint, drifting ash and rising embers (screen space).
  Game.drawAtmosphere = function (ctx) {
    const A = World.map && World.map.ambient;
    if (!A) return;
    const vw = this.vw, vh = this.vh, t = performance.now() / 1000;
    if (A.tint) { ctx.fillStyle = A.tint; ctx.fillRect(0, 0, vw, vh); }
    for (let i = 0; i < (A.ash || 0); i++) {
      const sp = 6 + (i * 37 % 11), seed = i * 91.7;
      const x = ((seed * 3.1 + t * sp * 0.9) % (vw + 10) + vw + 10) % (vw + 10) - 5;
      const y = ((seed * 1.7 + t * (sp * 0.5 + 4)) % (vh + 10) + vh + 10) % (vh + 10) - 5;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(210,205,195,0.55)' : 'rgba(90,85,80,0.6)';
      ctx.fillRect(Math.round(x), Math.round(y), i % 4 === 0 ? 2 : 1, 1);
    }
    for (let i = 0; i < (A.embers || 0); i++) {
      const seed = i * 53.3, sp = 10 + (i * 29 % 14);
      const x = (((seed * 2.3 + Math.sin(t + i) * 8) % vw) + vw) % vw;
      const y = vh - ((((seed * 1.3 + t * sp) % (vh + 10)) + vh + 10) % (vh + 10)) + 5;
      ctx.fillStyle = i % 2 ? 'rgba(255,150,40,0.85)' : 'rgba(255,90,20,0.8)';
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  };

  Game.drawBullets = function (ctx, camX, camY) {
    for (let i = 0; i < this.bullets.length; i++) {
      const b = this.bullets[i];
      const a = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(Math.round(b.x - camX), Math.round(b.y - camY));
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(255,200,80,0.45)'; ctx.fillRect(-7, -0.5, 5, 1);
      ctx.fillStyle = b.color; ctx.fillRect(-3, -0.75, 5, 1.5);
      ctx.restore();
    }
  };

  Game.drawProjectiles = function (ctx, camX, camY) {
    for (let i = 0; i < this.grenades.length; i++) {
      const g = this.grenades[i];
      const x = Math.round(g.x - camX), y = Math.round(g.y - camY);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(x - 2, y, 4, 2);
      const h = Math.round(g.h || 0);
      ctx.fillStyle = '#2f4a22'; ctx.fillRect(x - 2, y - h - 3, 4, 4);
      ctx.fillStyle = '#5a7a3a'; ctx.fillRect(x - 2, y - h - 3, 2, 2);
      ctx.fillStyle = '#d9d040'; ctx.fillRect(x, y - h - 4, 1, 1);
    }
    for (let i = 0; i < this.spits.length; i++) {
      const s = this.spits[i];
      const x = Math.round(s.x - camX), y = Math.round(s.y - camY);
      ctx.fillStyle = '#3e8a14'; ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.fillStyle = '#9ae040'; ctx.fillRect(x - 1, y - 1, 2, 2);
    }
  };

  Game.drawCrosshair = function (ctx) {
    const m = ZS.Input.mouse, w = this.player.weapon;
    const x = Math.round(m.x), y = Math.round(m.y);
    const gap = 3 + Math.round(w.spread * this.player.B.spreadMul * 28);
    const col = this.player.reloadT > 0 ? '#f1c40f' : '#ffffff';
    const arm = (c, ox, oy) => {
      ctx.fillStyle = c;
      ctx.fillRect(x + ox.x, y + ox.y, ox.w, ox.h);
    };
    [['#000', 1], [col, 0]].forEach(([c, o]) => {
      arm(c, { x: -gap - 3 + o, y: o, w: 3, h: 1 });
      arm(c, { x: gap + o, y: o, w: 3, h: 1 });
      arm(c, { x: o, y: -gap - 3 + o, w: 1, h: 3 });
      arm(c, { x: o, y: gap + o, w: 1, h: 3 });
    });
    ctx.fillStyle = '#ff3b3b'; ctx.fillRect(x, y, 1, 1);
  };

  Game.drawMinimap = function () {
    const mm = document.getElementById('minimap');
    if (!mm) return;
    const g = mm.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(World.mini, 0, 0);
    const s = 0.1, p = this.player;
    g.fillStyle = '#ff4040';
    this.zombies.forEach((z) => { const r = z.type === 'brute' ? 3 : 2; g.fillRect(Math.round(z.x * s - r / 2), Math.round(z.y * s - r / 2), r, r); });
    g.fillStyle = '#f1c40f';
    this.pickups.forEach((o) => { if (o.type !== 'coin') g.fillRect(Math.round(o.x * s), Math.round(o.y * s), 2, 2); });
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1;
    g.strokeRect(Math.round(this.cam.x * s) + 0.5, Math.round(this.cam.y * s) + 0.5, Math.round(this.vw * s), Math.round(this.vh * s));
    g.fillStyle = '#fff'; g.fillRect(Math.round(p.x * s) - 1, Math.round(p.y * s) - 1, 3, 3);
    g.fillStyle = '#2d8cff'; g.fillRect(Math.round(p.x * s), Math.round(p.y * s), 1, 1);
  };
})();
