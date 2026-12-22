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
      ZS.View = { x: camX, y: camY }; ZS.Weather.shown = false;
      this.drawAtmosphere(ctx);
      ZS.Season.draw(ctx, vw, vh, performance.now() / 1000, 1);
      return;
    }

    const p = this.player;
    this.fx.drawBloodLayer(ctx, camX, camY, vw, vh);
    this.fx.drawDecals(ctx, camX, camY, vw, vh);
    if (this.mode === 'base') ZS.Base.draw(ctx, camX, camY, vw, vh, this, performance.now() / 1000);
    this.drawPickups(ctx, camX, camY);
    ZS.StoryMode.drawGround(ctx, camX, camY, this);
    this.drawMines(ctx, camX, camY);
    this.drawTraps(ctx, camX, camY);
    this.drawScenery(ctx, camX, camY, p);
    World.drawFires(ctx, camX, camY, vw, vh, performance.now() / 1000);
    this.drawBullets(ctx, camX, camY);
    this.drawProjectiles(ctx, camX, camY);
    ZS.MapBoss.draw(ctx, camX, camY, this);
    ZS.StoryMode.draw(ctx, camX, camY, this);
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

    if (this.mp) ZS.Coop.drawDowned(ctx, camX, camY, this);
    this.fx.drawTexts(ctx, camX, camY);
    if (this.mp) ZS.Coop.drawPings(ctx, camX, camY, this);

    if (this.mode === 'base') { ZS.Base.drawBuild(ctx, camX, camY, vw, vh, this); ZS.Base.drawNight(ctx, camX, camY, vw, vh, this); ZS.Events.drawWeather(ctx, vw, vh, this, performance.now() / 1000); }
    ZS.WaveEvents.drawWorld(ctx, camX, camY);
    ZS.MapBoss.overlay(ctx, vw, vh, this);
    this.drawBounds(ctx, camX, camY, vw, vh);
    ZS.View = { x: camX, y: camY };
    // Only one kind of falling weather at a time: seasonal / map particles pause while rain, storm or fog is on.
    ZS.Weather.shown = this.mode === 'base' ? (ZS.Events.cond === 'fog' || ZS.Events.weather !== 'none') : ZS.Weather.now() !== 'none';
    this.drawAtmosphere(ctx);
    ZS.Season.draw(ctx, vw, vh, performance.now() / 1000, 1); // seasonal tint and particles (cosmetic)
    if (this.mode !== 'base') ZS.Weather.draw(ctx, vw, vh, performance.now() / 1000);
    ZS.WaveEvents.drawScreen(ctx, vw, vh);

    // Wave-based dusk tint.
    const dusk = this.mode === 'base' ? 0 : Math.min(0.32, 0.035 * (this.wave - 1));
    if (dusk > 0) { ctx.fillStyle = 'rgba(8,10,50,' + dusk + ')'; ctx.fillRect(0, 0, vw, vh); }

    if (this.state === 'playing' && !this.buildOn) this.drawCrosshair(ctx);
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
        if (this.mode === 'base' && ZS.Events.hidden(e.z, this)) continue;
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
      const spr = o.type === 'coin' ? S.coin : o.type === 'ammo' ? (S.ammoBy[o.w] || S.ammo) : o.type === 'fuel' ? S.fuel : o.type === 'grenade' ? S.grenadeItem : o.type === 'mine' ? S.mineItem : S.medkit;
      const x = Math.round(o.x - camX - spr.width / 2), y = Math.round(o.y - camY - spr.height / 2);
      if (o.type === 'grenade' || o.type === 'mine') { ctx.fillStyle = 'rgba(160,230,100,' + (0.12 + 0.08 * Math.sin(o.bob)) + ')'; ctx.beginPath(); ctx.arc(x + spr.width / 2, y + spr.height / 2, 9, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 1, y + spr.height, spr.width - 1, 2);
      const lift = Math.round(Math.abs(Math.sin(o.bob)) * 2);
      ctx.drawImage(spr, x, y - lift);
      if (o.type === 'ammo') this.drawAmmoLabel(ctx, o, x + spr.width / 2, y - lift - 2);
    }
  };

  const AMMO_LABEL = { pistol: 'PISTOL', revolver: 'REVOLVER', smg: 'SMG', shotgun: 'SHELLS', rifle: 'RIFLE', sniper: 'SNIPER', rocket: 'ROCKETS' };
  // Text tag above ammo on the floor: tells you which gun it feeds (greyed out if you don't own that gun).
  Game.drawAmmoLabel = function (ctx, o, cx, top) {
    const w = ZS.CFG.WEAPONS[o.w];
    if (!w) return;
    const own = this.player.owned[o.w];
    ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center';
    const txt = AMMO_LABEL[o.w] || w.name.toUpperCase();
    ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.strokeText(txt, cx, top);
    ctx.fillStyle = own ? w.color : '#8a8a8a'; ctx.fillText(txt, cx, top);
    ctx.textAlign = 'left';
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

  // A clear edge to the map: a red warning band with hazard stripes, stronger as you get close, so you never walk into the border unaware.
  Game.drawBounds = function (ctx, camX, camY, vw, vh) {
    const W = World.w, H = World.h, B = 26, p = this.player;
    const near = p ? Math.min(p.x, p.y, W - p.x, H - p.y) : 999, pulse = near < 70 ? 0.55 + 0.3 * Math.sin(performance.now() / 120) : 0;
    const edge = (x, y, w, h, grad) => { // grad: 0 left, 1 right, 2 top, 3 bottom (where the edge is)
      const X = Math.round(x - camX), Y = Math.round(y - camY);
      if (X > vw || Y > vh || X + w < 0 || Y + h < 0) return;
      const g = grad < 2 ? ctx.createLinearGradient(X, 0, X + w, 0) : ctx.createLinearGradient(0, Y, 0, Y + h);
      const a = 0.38 + pulse * 0.3, rev = grad === 1 || grad === 3;
      g.addColorStop(rev ? 1 : 0, 'rgba(190,30,20,' + a + ')'); g.addColorStop(rev ? 0 : 1, 'rgba(190,30,20,0)');
      ctx.fillStyle = g; ctx.fillRect(X, Y, w, h);
    };
    edge(0, 0, B, H, 0); edge(W - B, 0, B, H, 1); edge(0, 0, W, B, 2); edge(0, H - B, W, B, 3);
    // hazard stripes along the very edge
    const stripe = (x, y, w, h, horiz) => {
      const X0 = Math.round(x - camX), Y0 = Math.round(y - camY);
      if (X0 > vw || Y0 > vh || X0 + w < 0 || Y0 + h < 0) return;
      const n = Math.ceil((horiz ? w : h) / 8);
      for (let i = 0; i < n; i++) {
        if (horiz) { const sx = X0 + i * 8; if (sx > vw || sx + 8 < 0) continue; ctx.fillStyle = i % 2 ? '#1a1a1a' : '#e0b020'; ctx.fillRect(sx, Y0, 8, h); }
        else { const sy = Y0 + i * 8; if (sy > vh || sy + 8 < 0) continue; ctx.fillStyle = i % 2 ? '#1a1a1a' : '#e0b020'; ctx.fillRect(X0, sy, w, 8); }
      }
    };
    stripe(0, 0, 4, H, false); stripe(W - 4, 0, 4, H, false); stripe(0, 0, W, 4, true); stripe(0, H - 4, W, 4, true);
  };

  // Map tint, drifting ash and rising embers (screen space).
  Game.drawAtmosphere = function (ctx) {
    const A = World.map && World.map.ambient;
    if (!A) return;
    const vw = this.vw, vh = this.vh, t = performance.now() / 1000;
    if (A.tint) { ctx.fillStyle = A.tint; ctx.fillRect(0, 0, vw, vh); }
    if (A.dark && ZS.Settings.v.dark !== false && this.player && this.cam && (this.state === 'playing' || this.state === 'dying' || this.state === 'shop')) {
      const px = this.player.x - this.cam.x, py = this.player.y - this.cam.y, fl = 1 + (Math.sin(t * 9) * 0.02 + (Math.sin(t * 23.7) > 0.96 ? -0.12 : 0)), r = A.dark * fl * (this.darkMul || 1);
      const gr = ctx.createRadialGradient(px, py, r * 0.25, px, py, r * 1.35);
      gr.addColorStop(0, 'rgba(0,4,8,0)'); gr.addColorStop(0.55, 'rgba(0,4,8,0.55)'); gr.addColorStop(1, 'rgba(0,3,6,0.93)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, vw, vh);
    }
    const V = ZS.View || { x: 0, y: 0 };
    for (let i = 0; i < (ZS.Weather.shown ? 0 : (A.ash || 0)); i++) {
      const sp = 6 + (i * 37 % 11), seed = i * 91.7;
      const x = ((seed * 3.1 + t * sp * 0.9 - V.x) % (vw + 10) + vw + 10) % (vw + 10) - 5; // tied to the map, not the screen
      const y = ((seed * 1.7 + t * (sp * 0.5 + 4) - V.y) % (vh + 10) + vh + 10) % (vh + 10) - 5;
      ctx.fillStyle = A.motes ? (i % 2 ? 'rgba(255,225,150,0.7)' : 'rgba(255,190,90,0.6)') : A.snow ? (i % 3 === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(215,230,246,0.75)') : (i % 3 === 0 ? 'rgba(210,205,195,0.55)' : 'rgba(90,85,80,0.6)');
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
      if (b.color === 'flame') {
        const fl = Math.random(), s = 2 + Math.floor(Math.random() * 3);
        ctx.fillStyle = fl < 0.35 ? '#ffe070' : fl < 0.75 ? '#ff9a2a' : '#e0521a';
        ctx.globalAlpha = 0.85; ctx.fillRect(Math.round(b.x - camX - s / 2), Math.round(b.y - camY - s / 2), s, s); ctx.globalAlpha = 1;
        continue;
      }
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

  // Minimap: zombies are bright, black-outlined and haloed so crowds read as red clusters on any map colour.
  const ZCOL = { brute: '#ff9a1a', spitter: '#9aff3a', bloater: '#d46aff', crawler: '#ff5a8a' };
  Game.drawMinimap = function () {
    const mm = document.getElementById('minimap');
    if (!mm) return;
    const g = mm.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(World.mini, 0, 0);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 0, mm.width, mm.height);
    const s = 0.125, p = this.player;
    // pickups
    this.pickups.forEach((o) => {
      if (o.type === 'coin') return;
      g.fillStyle = o.type === 'health' ? '#4cd964' : o.type === 'ammo' ? '#e0c060' : '#9ad06a';
      g.fillRect(Math.round(o.x * s) - 1, Math.round(o.y * s) - 1, 2, 2);
    });
    if (this.mode === 'base') ZS.Base.drawMini(g, s);
    // zombies: soft halo first so overlapping crowds still show as a dense red patch
    const zs = this.zombies;
    g.fillStyle = 'rgba(255,40,40,0.22)';
    for (let i = 0; i < zs.length; i++) { g.beginPath(); g.arc(Math.round(zs[i].x * s), Math.round(zs[i].y * s), 5, 0, 6.283); g.fill(); }
    for (let i = 0; i < zs.length; i++) {
      const z = zs[i], big = z.type === 'brute' || z.type === 'bloater' || z.boss, r = z.boss ? 8 : big ? 5 : 3;
      const x = Math.round(z.x * s - r / 2), y = Math.round(z.y * s - r / 2);
      g.fillStyle = '#000'; g.fillRect(x - 1, y - 1, r + 2, r + 2);
      g.fillStyle = ZCOL[z.type] || '#ff2a2a'; g.fillRect(x, y, r, r);
    }
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
    g.strokeRect(Math.round(this.cam.x * s) + 0.5, Math.round(this.cam.y * s) + 0.5, Math.round(this.vw * s), Math.round(this.vh * s));
    // teammates (cyan) then me (white with blue core), drawn last so they are never hidden by zombies
    this.players.forEach((q) => {
      if (q === p || q.dead) return;
      const x = Math.round(q.x * s), y = Math.round(q.y * s);
      g.fillStyle = '#000'; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#35e0ff'; g.fillRect(x - 2, y - 2, 5, 5);
    });
    const px = Math.round(p.x * s), py = Math.round(p.y * s);
    g.fillStyle = '#000'; g.fillRect(px - 3, py - 3, 7, 7); g.fillStyle = '#fff'; g.fillRect(px - 2, py - 2, 5, 5);
    g.fillStyle = '#2d8cff'; g.fillRect(px - 1, py - 1, 3, 3);
  };
})();
