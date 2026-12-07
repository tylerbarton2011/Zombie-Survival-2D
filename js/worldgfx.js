/* World rendering: pre-baked ground layer, roofs, minimap. */
(function () {
  const ZS = window.ZS, World = ZS.World, U = ZS.U;

  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return [c, g];
  }

  World.renderGround = function (rng) {
    const [c, g] = canvas(this.w, this.h);
    const fill = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

    // Grass
    const greens = ['#3f7a3a', '#437f3d', '#3a7236', '#468541'];
    for (let y = 0; y < this.h; y += 8) {
      for (let x = 0; x < this.w; x += 8) fill(greens[Math.floor(rng() * greens.length)], x, y, 8, 8);
    }
    for (let i = 0; i < this.w * this.h / 30; i++) {
      const x = Math.floor(rng() * this.w), y = Math.floor(rng() * this.h);
      fill(rng() < 0.5 ? '#2f6a2f' : '#559a4c', x, y, 1, rng() < 0.3 ? 2 : 1);
    }
    // Flowers, rocks, bushes
    const flowerCols = ['#f4e04d', '#e8e8f0', '#d95a9a', '#e0763a'];
    for (let i = 0; i < 700; i++) {
      const x = Math.floor(rng() * this.w), y = Math.floor(rng() * this.h);
      if (this.inRoad(x, y, 4)) continue;
      fill(flowerCols[Math.floor(rng() * 4)], x, y, 1, 1);
    }
    for (let i = 0; i < 160; i++) {
      const x = Math.floor(rng() * this.w), y = Math.floor(rng() * this.h);
      if (this.inRoad(x, y, 6) || this.inHouse(x, y, 8)) continue;
      if (rng() < 0.5) { fill('#6b6b70', x, y, 5, 3); fill('#8d8d92', x, y, 3, 1); fill('#4d4d52', x + 1, y + 3, 4, 1); }
      else { fill('#2a6a2a', x, y, 7, 4); fill('#358035', x + 1, y, 4, 2); fill('#4a9a3f', x + 2, y, 1, 1); }
    }
    // Tree shadows
    g.fillStyle = 'rgba(0,0,0,0.22)';
    this.trees.forEach((t) => { g.fillRect(t.x - 8, t.y - 1, 16, 4); g.fillRect(t.x - 6, t.y - 3, 12, 8); });

    // Dirt paths from doors
    this.houses.forEach((h) => {
      const d = h.doorPos, L = 14, W = 14;
      const r = { N: [d.x - W / 2, d.y - L, W, L], S: [d.x - W / 2, d.y, W, L], W: [d.x - L, d.y - W / 2, L, W], E: [d.x, d.y - W / 2, L, W] }[h.door];
      fill('#8a6b45', r[0], r[1], r[2], r[3]);
      for (let i = 0; i < 18; i++) fill('#6f5436', r[0] + rng() * r[2], r[1] + rng() * r[3], 1, 1);
    });

    // Roads
    this.roads.forEach((r) => {
      fill('#46464e', r.x, r.y, r.w, r.h);
      for (let i = 0; i < r.w * r.h / 14; i++) {
        fill(rng() < 0.5 ? '#3d3d45' : '#53535c', r.x + Math.floor(rng() * r.w), r.y + Math.floor(rng() * r.h), 1, 1);
      }
      if (r.dir === 'h') { fill('#6d6d75', r.x, r.y, r.w, 2); fill('#6d6d75', r.x, r.y + r.h - 2, r.w, 2); }
      else { fill('#6d6d75', r.x, r.y, 2, r.h); fill('#6d6d75', r.x + r.w - 2, r.y, 2, r.h); }
    });
    // Centre dashes (skipped at crossings)
    this.roads.forEach((r) => {
      if (r.dir === 'h') {
        for (let x = r.x + 6; x < r.x + r.w; x += 22) {
          if (this.roads.some((o) => o.dir === 'v' && x + 10 > o.x - 2 && x < o.x + o.w + 2)) continue;
          fill('#d6c24a', x, r.y + r.h / 2 - 1, 11, 2);
        }
      } else {
        for (let y = r.y + 6; y < r.y + r.h; y += 22) {
          if (this.roads.some((o) => o.dir === 'h' && y + 10 > o.y - 2 && y < o.y + o.h + 2)) continue;
          fill('#d6c24a', r.x + r.w / 2 - 1, y, 2, 11);
        }
      }
    });
    // Cracks and oil stains
    for (let i = 0; i < 60; i++) {
      const r = this.roads[Math.floor(rng() * this.roads.length)];
      const x = r.x + rng() * r.w, y = r.y + rng() * r.h;
      fill('#2f2f36', x, y, 2 + rng() * 5, 1);
    }

    // House floors, furniture, walls
    this.houses.forEach((h) => {
      fill('#a8794a', h.x, h.y, h.w, h.h);
      for (let yy = h.y; yy < h.y + h.h; yy += 4) fill('#8e6339', h.x, yy, h.w, 1);
      const hr = U.mulberry32(h.seed);
      const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
      fill('#7a3b3b', cx - 12, cy - 8, 24, 16); fill('#a05050', cx - 10, cy - 6, 20, 12);
      const far = { N: [h.x + 8, h.y + h.h - 20], S: [h.x + 8, h.y + 8], E: [h.x + 8, h.y + 8], W: [h.x + h.w - 24, h.y + 8] }[h.door];
      fill('#3b5a8a', far[0], far[1], 14, 10); fill('#e8e8e8', far[0], far[1], 4, 10);
      if (hr() < 0.7) { fill('#6a4a2a', h.x + h.w - 20, h.y + h.h - 18, 10, 7); fill('#8a6a3a', h.x + h.w - 19, h.y + h.h - 17, 8, 2); }
      h.walls.forEach((w) => {
        fill('rgba(0,0,0,0.3)', w.x, w.y + w.h, w.w, 3);
        fill('#6b533f', w.x, w.y, w.w, w.h);
        fill('#8b6f55', w.x, w.y, w.w, 1);
        fill('#4a3a2c', w.x, w.y + w.h - 1, w.w, 1);
      });
    });

    this.ground = c;

    // Roof sprites
    this.houses.forEach((h) => {
      const [rc, rg] = canvas(h.w + 4, h.h + 6);
      rg.fillStyle = h.roofCol; rg.fillRect(0, 0, rc.width, rc.height);
      for (let yy = 0; yy < rc.height; yy += 4) {
        rg.fillStyle = 'rgba(0,0,0,0.22)'; rg.fillRect(0, yy, rc.width, 1);
        for (let xx = (yy / 4) % 2 ? 3 : 0; xx < rc.width; xx += 6) { rg.fillStyle = 'rgba(0,0,0,0.12)'; rg.fillRect(xx, yy, 1, 4); }
      }
      rg.fillStyle = 'rgba(255,255,255,0.18)'; rg.fillRect(0, rc.height / 2 - 1, rc.width, 2);
      rg.fillStyle = '#6a6a6e'; rg.fillRect(rc.width - 14, 6, 6, 6); rg.fillStyle = '#3a3a3e'; rg.fillRect(rc.width - 13, 7, 4, 4);
      rg.fillStyle = 'rgba(0,0,0,0.35)'; rg.fillRect(0, rc.height - 2, rc.width, 2);
      h.roof = rc;
    });
  };

  World.renderMini = function () {
    const s = 0.1;
    const [c, g] = canvas(Math.ceil(this.w * s), Math.ceil(this.h * s));
    g.fillStyle = '#2d5a2d'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#1f451f'; this.trees.forEach((t) => g.fillRect(t.x * s, t.y * s, 1, 1));
    g.fillStyle = '#7a7a82'; this.roads.forEach((r) => g.fillRect(r.x * s, r.y * s, Math.max(1, r.w * s), Math.max(1, r.h * s)));
    g.fillStyle = '#c28a5a'; this.houses.forEach((h) => g.fillRect(h.x * s, h.y * s, h.w * s, h.h * s));
    this.mini = c;
  };

  // Draw the visible slice of the ground layer.
  World.drawGround = function (ctx, camX, camY, vw, vh) {
    ctx.drawImage(this.ground, camX, camY, vw, vh, 0, 0, vw, vh);
  };

  // Roofs fade out while the player is inside.
  World.updateRoofs = function (px, py, dt) {
    this.houses.forEach((h) => {
      const inside = px > h.x - 1 && px < h.x + h.w + 1 && py > h.y - 1 && py < h.y + h.h + 1;
      const target = inside ? 0.18 : 1;
      h.roofAlpha += (target - h.roofAlpha) * Math.min(1, dt * 10);
    });
  };

  World.drawRoofs = function (ctx, camX, camY, vw, vh) {
    this.houses.forEach((h) => {
      if (h.x + h.w + 4 < camX || h.x - 4 > camX + vw || h.y + h.h + 6 < camY || h.y - 6 > camY + vh) return;
      ctx.globalAlpha = h.roofAlpha;
      ctx.drawImage(h.roof, Math.round(h.x - 2 - camX), Math.round(h.y - 4 - camY));
    });
    ctx.globalAlpha = 1;
  };
})();
