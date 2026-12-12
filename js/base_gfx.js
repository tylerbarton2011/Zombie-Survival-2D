/* BASE DEFENCE graphics: the military camp, structure sprites, build ghost, night lighting, minimap. */
(function () {
  const ZS = window.ZS, Base = ZS.Base, Q = ZS.World.Q, U = ZS.U;
  const CELL = Base.CELL;

  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  const R = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  // ------------------------------------------------------------------ camp ground + static scenery
  const CONT = ['#a8452f', '#3a6a8a', '#6b7a3a', '#8a6a2a'];
  Q.drawCamp = function (g, rng) {
    const C = Base.CAMP;
    // gravel yard
    R(g, '#6b6048', C.x, C.y, C.w, C.h);
    for (let i = 0; i < C.w * C.h / 5; i++) R(g, rng() < 0.5 ? '#5d533e' : '#7a6e54', C.x + rng() * C.w, C.y + rng() * C.h, 1 + (rng() < 0.2), 1);
    // darker worn lanes from each gate to the command building
    g.fillStyle = 'rgba(40,34,24,0.35)';
    g.fillRect(784, C.y, 32, C.h); g.fillRect(C.x, 592, C.w, 32);
    for (let i = 0; i < 90; i++) R(g, 'rgba(30,26,18,0.5)', 786 + rng() * 28, C.y + rng() * C.h, 1, 3 + rng() * 6);
    for (let i = 0; i < 90; i++) R(g, 'rgba(30,26,18,0.5)', C.x + rng() * C.w, 594 + rng() * 28, 3 + rng() * 6, 1);
    // painted hazard lines in front of each gate
    [[784, C.y + 20, 32, 4], [784, C.y + C.h - 24, 32, 4], [C.x + 20, 592, 4, 32], [C.x + C.w - 24, 592, 4, 32]].forEach((r) => {
      for (let i = 0; i < Math.max(r[2], r[3]); i += 8) R(g, i % 16 < 8 ? '#e0a030' : '#1a1710', r[0] + (r[2] > r[3] ? i : 0), r[1] + (r[2] > r[3] ? 0 : i), r[2] > r[3] ? 8 : r[2], r[2] > r[3] ? r[3] : 8);
    });
    // helipad-style marking around the command building
    g.strokeStyle = 'rgba(230,230,210,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(800, 600, 54, 0, 6.283); g.stroke();
    // supply-area floor patches
    [[C.x + 9 * CELL - 6, C.y + 21 * CELL - 6, 62, 52], [C.x + 24 * CELL - 6, C.y + 21 * CELL - 6, 52, 52]].forEach((r) => { R(g, 'rgba(30,26,18,0.35)', r[0], r[1], r[2], r[3]); });

    Base.statics.forEach((s) => {
      const x = s.x, y = s.y, w = s.w, h = s.h;
      R(g, 'rgba(0,0,0,0.32)', x + 2, y + h - 1, w, 4);
      if (s.kind === 'container') {
        const c = CONT[s.v % 4];
        R(g, c, x, y, w, h); R(g, 'rgba(255,255,255,0.18)', x, y, w, 2); R(g, 'rgba(0,0,0,0.3)', x, y + h - 2, w, 2);
        for (let i = 3; i < w - 2; i += 4) R(g, 'rgba(0,0,0,0.22)', x + i, y + 2, 1, h - 4);
        R(g, '#1a1a1a', x, y, 1, h); R(g, '#1a1a1a', x + w - 1, y, 1, h);
        R(g, '#d8c070', x + 4, y + 4, 3, 1); // stencil
        if (s.v % 2 === 0) { R(g, '#222', x + w - 8, y + 5, 5, h - 8); R(g, '#e8d890', x + w - 7, y + 6, 3, 2); } // converted door + window light
        else { R(g, '#e8d890', x + 12, y + 5, 4, 3); R(g, '#222', x + 11, y + 4, 6, 1); }
      } else if (s.kind === 'tent') {
        const gc = s.v ? '#6a7a4a' : '#56693a';
        R(g, gc, x + 1, y + 2, w - 2, h - 3); R(g, 'rgba(255,255,255,0.14)', x + 1, y + 2, w - 2, 2);
        R(g, 'rgba(0,0,0,0.28)', x + w / 2, y + 2, w / 2 - 1, h - 3);
        R(g, '#2f3a22', x + w / 2 - 1, y + 2, 2, h - 3); // ridge
        R(g, '#1a1f12', x + w / 2 - 4, y + h - 5, 8, 4); // door flap
        for (let i = 0; i < 4; i++) R(g, '#cbbf94', x + 2 + i * (w - 6) / 3, y + h - 1, 1, 2);
      } else if (s.kind === 'crate') {
        R(g, '#8a6a3a', x, y, w, h); R(g, '#a8844a', x + 1, y + 1, w - 2, 2); R(g, '#5a4224', x, y + h - 2, w, 2);
        R(g, '#5a4224', x + 2, y + 2, 1, h - 4); R(g, '#5a4224', x + w - 3, y + 2, 1, h - 4); R(g, '#c0392b', x + 5, y + 6, 6, 2);
      } else if (s.kind === 'generator') {
        const c = s.v ? '#c8a02a' : '#4a6a3a';
        R(g, '#222', x, y, w, h); R(g, c, x + 1, y + 1, w - 2, h - 3); R(g, 'rgba(255,255,255,0.2)', x + 1, y + 1, w - 2, 2);
        R(g, '#333', x + 3, y + 5, w - 8, 3); R(g, '#7fff7a', x + w - 5, y + 3, 2, 2); R(g, '#111', x + 4, y - 3, 3, 4); // exhaust
        R(g, '#3a3a3a', x + w - 7, y - 2, 4, 3);
      } else if (s.kind === 'sandbag') {
        const horiz = w >= h;
        const n = Math.ceil((horiz ? w : h) / 8);
        for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
          const bx = horiz ? x + i * 8 + (j % 2) * 3 : x + j * 8, by = horiz ? y + j * 8 : y + i * 8 + (j % 2) * 3;
          if (horiz && j > 0 && h < 16) continue;
          if (!horiz && j > 0 && w < 16) continue;
          R(g, '#8a7a4a', bx, by, 8, 8); R(g, '#a89860', bx + 1, by + 1, 6, 3); R(g, '#5a4e2c', bx, by + 6, 8, 2); R(g, '#5a4e2c', bx + 4, by + 1, 1, 6);
        }
      }
    });
    // cables from generators towards the centre
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 1;
    Base.statics.filter((s) => s.kind === 'generator').forEach((s) => {
      g.beginPath(); g.moveTo(s.x + s.w / 2, s.y + s.h); g.lineTo(s.x + s.w / 2, 600 + (s.y > 600 ? 40 : -40)); g.lineTo(800, 600 + (s.y > 600 ? 40 : -40)); g.stroke();
    });
  };

  // ------------------------------------------------------------------ structure sprites
  const LV = [
    { body: '#7d838c', hi: '#b2b8c2', lo: '#4a4f57', post: '#5a5f68', acc: '#c8a02a' },
    { body: '#4f5762', hi: '#8a94a4', lo: '#2a2f36', post: '#343a44', acc: '#d8dde8' },
    { body: '#8f8b84', hi: '#bdb8ae', lo: '#55524c', post: '#6a665e', acc: '#e0a030' },
  ];
  const cache = {};
  const memo = (k, fn) => cache[k] || (cache[k] = fn());

  function wallSprite(lvl, mask, kind) {
    return memo('w' + kind + lvl + '_' + mask, () => {
      const [c, g] = cv(16, 16), L = LV[lvl - 1];
      R(g, 'rgba(0,0,0,0.35)', 3, 6, 11, 10);
      const arm = (x, y, w, h, vert) => {
        R(g, L.body, x, y, w, h);
        R(g, L.hi, x, y, vert ? 1 : w, vert ? h : 1);
        R(g, L.lo, vert ? x + w - 1 : x, vert ? y : y + h - 1, vert ? 1 : w, vert ? h : 1);
        if (kind === 'wall' && lvl === 1) for (let i = 1; i < (vert ? h : w); i += 3) R(g, 'rgba(0,0,0,0.18)', vert ? x : x + i, vert ? y + i : y, vert ? w : 1, vert ? 1 : h);
        if (kind === 'wall' && lvl === 3) R(g, L.acc, vert ? x + 2 : x + 1, vert ? y + 1 : y + 2, vert ? 2 : 2, vert ? 2 : 2);
      };
      if (mask & 1) arm(5, 0, 6, 8, true); if (mask & 4) arm(5, 8, 6, 8, true);
      if (mask & 8) arm(0, 5, 8, 6, false); if (mask & 2) arm(8, 5, 8, 6, false);
      R(g, L.post, 4, 4, 8, 8); R(g, L.hi, 4, 4, 8, 1); R(g, L.lo, 4, 11, 8, 1); R(g, L.body, 5, 5, 6, 6);
      if (lvl >= 2) { R(g, L.acc, 6, 6, 1, 1); R(g, L.acc, 9, 6, 1, 1); R(g, L.acc, 6, 9, 1, 1); R(g, L.acc, 9, 9, 1, 1); }
      if (kind === 'efence') {
        R(g, '#d8c030', 5, 5, 2, 2); R(g, '#d8c030', 9, 9, 2, 2);
        [[1, 5, 0, 8], [4, 5, 8, 8]].forEach(() => {});
        g.fillStyle = '#6ad0ff';
        if (mask & 8) g.fillRect(0, 7, 5, 1); if (mask & 2) g.fillRect(11, 7, 5, 1); if (mask & 1) g.fillRect(7, 0, 1, 5); if (mask & 4) g.fillRect(7, 11, 1, 5);
        R(g, '#e8f8ff', 7, 7, 2, 2);
      }
      return c;
    });
  }
  function gateSprite(lvl, rot) {
    return memo('g' + lvl + rot, () => {
      const [c0, g] = cv(32, 16), L = LV[lvl - 1];
      R(g, 'rgba(0,0,0,0.35)', 2, 6, 29, 10);
      R(g, L.post, 0, 2, 5, 12); R(g, L.post, 27, 2, 5, 12); R(g, L.hi, 0, 2, 5, 1); R(g, L.hi, 27, 2, 5, 1);
      [5, 16].forEach((x) => { R(g, L.body, x, 3, 11, 10); R(g, L.hi, x, 3, 11, 1); R(g, L.lo, x, 12, 11, 1); for (let i = 0; i < 11; i += 4) { R(g, '#e0a030', x + i, 5, 2, 6); } R(g, 'rgba(0,0,0,0.25)', x + 5, 5, 1, 6); });
      R(g, '#15130f', 15, 3, 2, 10);
      R(g, L.acc, 2, 5, 1, 1); R(g, L.acc, 29, 5, 1, 1);
      if (lvl >= 2) { R(g, L.acc, 8, 6, 2, 2); R(g, L.acc, 20, 6, 2, 2); }
      if (!rot) return c0;
      const [c1, g1] = cv(16, 32); g1.translate(16, 0); g1.rotate(Math.PI / 2); g1.drawImage(c0, 0, 0); return c1;
    });
  }
  function turretBase(lvl) {
    return memo('t' + lvl, () => {
      const [c, g] = cv(16, 16), L = LV[lvl - 1];
      R(g, 'rgba(0,0,0,0.35)', 2, 7, 13, 9);
      R(g, '#2a2d33', 2, 2, 12, 12); R(g, L.body, 3, 3, 10, 10); R(g, L.hi, 3, 3, 10, 1); R(g, L.lo, 3, 12, 10, 1);
      [[3, 3], [11, 3], [3, 11], [11, 11]].forEach(([x, y]) => R(g, L.acc, x, y, 2, 2));
      return c;
    });
  }
  function floodSprite(lvl) {
    return memo('f' + lvl, () => {
      const [c, g] = cv(16, 16);
      R(g, 'rgba(0,0,0,0.35)', 3, 10, 10, 5);
      R(g, '#3a3d44', 5, 9, 6, 5); R(g, '#555a62', 7, 4, 2, 7); R(g, '#2a2d33', 4, 1, 8, 5); R(g, '#555a62', 4, 1, 8, 1);
      R(g, '#fff4b0', 5, 2, 6, 2); R(g, '#ffffff', 6, 2, 2, 1);
      if (lvl >= 2) R(g, '#fff4b0', 3, 3, 1, 1), R(g, '#fff4b0', 12, 3, 1, 1);
      if (lvl >= 3) R(g, '#fff4b0', 7, 0, 2, 1);
      return c;
    });
  }
  function wireSprite(lvl) {
    return memo('wi' + lvl, () => {
      const [c, g] = cv(16, 16);
      g.strokeStyle = lvl > 1 ? '#c9ced6' : '#9aa0a8'; g.lineWidth = 1;
      for (let k = 0; k < 2 + lvl; k++) { g.beginPath(); const y = 3 + k * (10 / (1 + lvl)); g.moveTo(1, y); for (let x = 1; x < 15; x += 3) g.lineTo(x + 1.5, y + ((x / 3) % 2 ? 3 : -3)); g.stroke(); }
      for (let i = 0; i < 6; i++) R(g, '#b02a2a', 2 + i * 2.4, 2 + (i * 5) % 11, 1, 1);
      R(g, '#3a3226', 0, 0, 1, 16); R(g, '#3a3226', 15, 0, 1, 16);
      return c;
    });
  }
  function spikeSprite(lvl) {
    return memo('sp' + lvl, () => {
      const [c, g] = cv(16, 16);
      R(g, '#25282d', 1, 1, 14, 14); R(g, '#3a3f47', 2, 2, 12, 12);
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const px = 3 + x * 4, py = 3 + y * 4; R(g, lvl > 1 ? '#e0e4ea' : '#b8bec8', px, py, 2, 3); R(g, '#fff', px, py, 1, 1); R(g, '#6a707a', px + 1, py + 2, 1, 1); }
      if (lvl === 3) R(g, '#d63a3a', 1, 1, 14, 1);
      return c;
    });
  }
  function mineSprite() {
    return memo('mn', () => { const [c, g] = cv(16, 16); R(g, 'rgba(0,0,0,0.35)', 3, 9, 10, 4); ZS.S.disc(g, 8, 8, 5, '#2a2d33'); ZS.S.disc(g, 8, 8, 4, '#4a5058'); R(g, '#222', 5, 7, 6, 2); R(g, '#8a8f98', 6, 5, 4, 1); return c; });
  }
  function towerSprite(lvl) {
    return memo('tw' + lvl, () => {
      const [c, g] = cv(32, 32), L = LV[lvl - 1];
      R(g, 'rgba(0,0,0,0.38)', 3, 8, 28, 24);
      R(g, '#3a2e22', 3, 3, 26, 26); R(g, '#7a6446', 4, 4, 24, 24); // wooden deck
      for (let i = 5; i < 28; i += 4) R(g, '#5a4830', 4, i, 24, 1);
      R(g, L.body, 2, 2, 28, 3); R(g, L.body, 2, 27, 28, 3); R(g, L.body, 2, 2, 3, 28); R(g, L.body, 27, 2, 3, 28); // railing
      R(g, L.hi, 2, 2, 28, 1); R(g, L.lo, 2, 29, 28, 1);
      [[1, 1], [27, 1], [1, 27], [27, 27]].forEach(([x, y]) => { R(g, L.post, x, y, 4, 4); R(g, L.hi, x, y, 4, 1); R(g, L.acc, x + 1, y + 1, 2, 2); });
      R(g, '#8a7a4a', 9, 22, 14, 4); R(g, '#a89860', 9, 22, 14, 1); // sandbag front
      return c;
    });
  }
  function coreSprite(lvl) {
    return memo('co' + lvl, () => {
      const [c, g] = cv(64, 48);
      R(g, 'rgba(0,0,0,0.4)', 3, 8, 62, 40);
      R(g, '#2a2d33', 0, 0, 64, 46); R(g, ['#8c8f94', '#6c7480', '#9a948a'][lvl - 1], 1, 1, 62, 44);
      R(g, 'rgba(255,255,255,0.18)', 1, 1, 62, 2);
      R(g, '#3d4046', 5, 5, 54, 30); R(g, '#4b4f57', 6, 6, 52, 28); // roof
      for (let x = 10; x < 56; x += 6) R(g, 'rgba(0,0,0,0.22)', x, 6, 1, 28);
      R(g, '#2a2d33', 12, 10, 10, 8); R(g, '#555a62', 13, 11, 8, 6); R(g, '#2a2d33', 40, 10, 10, 8); R(g, '#555a62', 41, 11, 8, 6); // vents
      ZS.S.disc(g, 31, 24, 6, '#6a707a'); ZS.S.disc(g, 31, 24, 4, '#9aa0a8'); R(g, '#d63a3a', 31, 20, 1, 5); // radar dish
      R(g, '#d8c070', 24, 36, 16, 3); R(g, '#15130f', 28, 39, 8, 7); // HQ sign + door
      [8, 18, 40, 52].forEach((x) => R(g, '#f1e29a', x, 37, 4, 4));
      R(g, '#5a6068', 1, 1, 3, 44); R(g, '#5a6068', 60, 1, 3, 44);
      if (lvl >= 2) { R(g, '#d8dde8', 2, 2, 60, 1); R(g, '#d8dde8', 2, 43, 60, 1); }
      if (lvl >= 3) { R(g, '#e0a030', 5, 36, 6, 1); R(g, '#e0a030', 53, 36, 6, 1); }
      return c;
    });
  }

  function wallMask(s) {
    const n = (gx, gy) => { const o = Base.cells.get(Base.key(gx, gy)); return o && (o.type === 'wall' || o.type === 'efence' || o.type === 'gate' || o.type === 'tower') ? 1 : 0; };
    return n(s.gx, s.gy - 1) | (n(s.gx + 1, s.gy) << 1) | (n(s.gx, s.gy + 1) << 2) | (n(s.gx - 1, s.gy) << 3);
  }

  Base.sprite = function (s) {
    switch (s.type) {
      case 'wall': return wallSprite(s.lvl, wallMask(s), 'wall');
      case 'efence': return wallSprite(s.lvl, wallMask(s), 'efence');
      case 'gate': return gateSprite(s.lvl, s.rot);
      case 'turret': return turretBase(s.lvl);
      case 'flood': return floodSprite(s.lvl);
      case 'wire': return wireSprite(s.lvl);
      case 'spikes': return spikeSprite(s.lvl);
      case 'mine': return mineSprite();
      case 'tower': return towerSprite(s.lvl);
      case 'core': return coreSprite(s.lvl);
    }
    return null;
  };

  // Preview sprite for the build menu / ghost.
  Base.previewSprite = function (type, rot) {
    const fake = { type, lvl: 1, rot: rot || 0, gx: -999, gy: -999 };
    return this.sprite(fake);
  };

  // ------------------------------------------------------------------ per-frame drawing
  const tmpSoldier = (ctx, x, y, a, col) => {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
    ctx.fillStyle = '#000'; ctx.fillRect(-3, -3, 6, 6);
    ctx.fillStyle = col; ctx.fillRect(-2, -2, 4, 4); ctx.fillStyle = '#e8c9a0'; ctx.fillRect(0, -1, 2, 2);
    ctx.fillStyle = '#222'; ctx.fillRect(2, -1, 6, 2); ctx.fillStyle = '#555'; ctx.fillRect(6, -1, 2, 2);
    ctx.restore();
  };

  Base.nearestZombieAngle = function (g, s, range) {
    let best = null, bd = range * range;
    for (let i = 0; i < g.zombies.length; i++) { const z = g.zombies[i], d = (z.x - s.x) * (z.x - s.x) + (z.y - s.y) * (z.y - s.y); if (d < bd) { bd = d; best = z; } }
    return best ? Math.atan2(best.y - s.y, best.x - s.x) : null;
  };

  Base.draw = function (ctx, camX, camY, vw, vh, g, t) {
    if (!this.active) return;
    const list = this.structs, solids = [];
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (s.x + s.w / 2 < camX - 4 || s.x - s.w / 2 > camX + vw + 4 || s.y + s.h / 2 < camY - 4 || s.y - s.h / 2 > camY + vh + 4) continue;
      const spr = this.sprite(s); if (!spr) continue;
      const x = Math.round(s.x - s.w / 2 - camX), y = Math.round(s.y - s.h / 2 - camY);
      ctx.drawImage(spr, x, y);
      if (s.flash > 0) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff'; ctx.fillRect(x + 1, y + 1, s.w - 2, s.h - 2); ctx.globalAlpha = 1; }
      const f = s.hp / s.maxHp;
      if (f < 0.66 && s.type !== 'mine' && s.type !== 'wire') { // cracks and scorching
        ctx.fillStyle = 'rgba(0,0,0,' + (f < 0.33 ? 0.4 : 0.22) + ')';
        for (let k = 0; k < (f < 0.33 ? 5 : 3); k++) ctx.fillRect(x + ((s.id * 7 + k * 11) % Math.max(2, s.w - 3)), y + ((s.id * 5 + k * 13) % Math.max(2, s.h - 3)), 1 + (k % 2), 2 + (k % 3));
      }
      if (s.type === 'turret') {
        const a = (this.nearestZombieAngle(g, s, 160) ?? s.aim);
        s.aim = a; ctx.save(); ctx.translate(Math.round(s.x - camX), Math.round(s.y - camY)); ctx.rotate(a);
        const rec = s.recoil > 0 ? 2 : 0; s.recoil = (s.recoil || 0) - 0.016;
        ctx.fillStyle = '#15171a'; ctx.fillRect(-3, -3, 7, 6); ctx.fillStyle = '#6a707a'; ctx.fillRect(-2, -2, 5, 4);
        ctx.fillStyle = '#222'; ctx.fillRect(2 - rec, -1, 7, 2); ctx.fillStyle = '#9aa0a8'; ctx.fillRect(2 - rec, -1, 7, 1);
        if (s.lvl > 1) { ctx.fillStyle = '#222'; ctx.fillRect(2 - rec, -3, 5, 1); ctx.fillRect(2 - rec, 2, 5, 1); }
        if (rec) { ctx.fillStyle = '#fff6b0'; ctx.fillRect(9, -1, 3, 2); }
        ctx.restore();
      } else if (s.type === 'tower') {
        const n = this.stat(s, 'soldiers'), a = this.nearestZombieAngle(g, s, this.stat(s, 'range'));
        for (let k = 0; k < n; k++) {
          const px = s.x - camX + (n === 1 ? 0 : (k - (n - 1) / 2) * 9), py = s.y - camY - 1 + (n === 3 && k === 1 ? 3 : 0);
          tmpSoldier(ctx, px, py, a === null ? Math.PI / 2 + k * 0.3 : a, ['#4a6a3a', '#3a5a7a', '#6a4a3a'][k % 3]);
        }
      } else if (s.type === 'efence' && (s.zapT > 0 || (Math.floor(t * 6 + s.id) % 9 === 0))) {
        s.zapT -= 0.016; ctx.fillStyle = '#bff0ff';
        for (let k = 0; k < 3; k++) ctx.fillRect(x + ((Math.floor(t * 30) * 7 + k * 5) % 14), y + ((Math.floor(t * 20) * 5 + k * 4) % 14), 1, 2);
      } else if (s.type === 'mine') {
        if (Math.floor(t * 2.5 + s.id) % 2 === 0) { ctx.fillStyle = '#ff4a2a'; ctx.fillRect(x + 7, y + 7, 2, 2); }
      } else if (s.type === 'flood') {
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,170,0.07)';
        ctx.beginPath(); ctx.arc(Math.round(s.x - camX), Math.round(s.y - camY), this.stat(s, 'radius') * 0.8, 0, 6.283); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
      }
      // level pips + health bar
      if (s.lvl > 1 && s.type !== 'wall') { ctx.fillStyle = '#000'; ctx.fillRect(x, y + s.h - 4, s.lvl * 3 + 1, 4); ctx.fillStyle = '#ffe14d'; for (let k = 0; k < s.lvl; k++) ctx.fillRect(x + 1 + k * 3, y + s.h - 3, 2, 2); }
      if (f < 0.999 && s.type !== 'mine') {
        const bw = Math.min(s.w, 24), bx = Math.round(s.x - camX - bw / 2), by = y - 4;
        ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
        ctx.fillStyle = f > 0.5 ? '#3fae4f' : f > 0.25 ? '#e0a030' : '#d63a3a'; ctx.fillRect(bx, by, Math.max(1, Math.round(bw * f)), 2);
      }
    }
    ZS.Survivors.draw(ctx, camX, camY, g, t);
  };

  // Night darkness with light holes around floodlights, players, towers and the command building.
  Base.drawNight = function (ctx, camX, camY, vw, vh, g) {
    const c = this._nc || (this._nc = document.createElement('canvas'));
    if (c.width !== vw || c.height !== vh) { c.width = vw; c.height = vh; }
    const n = c.getContext('2d');
    n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, vw, vh);
    n.fillStyle = 'rgba(4,8,26,0.5)'; n.fillRect(0, 0, vw, vh);
    n.globalCompositeOperation = 'destination-out';
    const light = (x, y, r, a) => {
      x -= camX; y -= camY;
      if (x < -r || y < -r || x > vw + r || y > vh + r) return;
      const gr = n.createRadialGradient(x, y, r * 0.15, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.6, 'rgba(0,0,0,' + a * 0.55 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      n.fillStyle = gr; n.beginPath(); n.arc(x, y, r, 0, 6.283); n.fill();
    };
    this.structs.forEach((s) => {
      if (s.type === 'flood') light(s.x, s.y, this.stat(s, 'radius'), 1);
      else if (s.type === 'tower') light(s.x, s.y, 46, 0.7);
      else if (s.type === 'core') light(s.x, s.y + 8, 70, 0.8);
      else if (s.type === 'turret') light(s.x, s.y, 24, 0.5);
    });
    this.statics.forEach((s) => { if (s.kind === 'generator') light(s.x + s.w / 2, s.y + s.h / 2, 30, 0.6); });
    g.players.forEach((p) => { if (!p.dead) light(p.x, p.y, 62, 0.9); });
    n.globalCompositeOperation = 'source-over';
    ctx.drawImage(c, 0, 0);
  };

  // Build-mode ghost, grid and highlights.
  Base.drawBuild = function (ctx, camX, camY, vw, vh, g) {
    if (!g.buildOn || !this.active) return;
    const Z = Base.ZONE;
    // faint zone outline
    ctx.strokeStyle = 'rgba(255,225,77,0.35)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(Z.x - camX) + 0.5, Math.round(Z.y - camY) + 0.5, Z.w, Z.h); ctx.setLineDash([]);
    const m = ZS.Input.mouse, wx = camX + m.x, wy = camY + m.y;
    if (this.tool === 'place') {
      const T = this.TYPES[this.sel], rot = this.sel === 'gate' ? this.rot : 0;
      const f = this.footprint(this.sel, 0, 0, rot);
      const gx = Math.floor(wx / CELL - (f.gw - 1) / 2 + 0.0001), gy = Math.floor(wy / CELL - (f.gh - 1) / 2 + 0.0001);
      this.ghost = { gx: Math.round(wx / CELL - f.gw / 2), gy: Math.round(wy / CELL - f.gh / 2), rot };
      const gh = this.ghost; const err = this.canPlace(g, this.sel, gh.gx, gh.gy, rot);
      gh.err = err;
      const x = Math.round(gh.gx * CELL - camX), y = Math.round(gh.gy * CELL - camY);
      // grid cells under the ghost
      ctx.fillStyle = err ? 'rgba(255,60,60,0.28)' : 'rgba(80,255,130,0.22)'; ctx.fillRect(x, y, f.gw * CELL, f.gh * CELL);
      const spr = this.previewSprite(this.sel, rot);
      if (spr) { ctx.globalAlpha = 0.75; ctx.drawImage(spr, x, y); ctx.globalAlpha = 1; }
      ctx.strokeStyle = err ? '#ff5a5a' : '#6aff9a'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, f.gw * CELL - 1, f.gh * CELL - 1);
      const cx = x + f.gw * CELL / 2, cy = y + f.gh * CELL / 2;
      const rad = this.sel === 'turret' ? T.range[0] : this.sel === 'tower' ? T.range[0] : this.sel === 'flood' ? T.radius[0] : this.sel === 'mine' ? T.radius[0] : 0;
      if (rad) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
      this.hover = null;
    } else if (this.tool === 'surv') {
      this.hover = null; this.ghost = null;
    } else {
      const s = this.at(wx, wy);
      this.hover = s;
      this.ghost = null;
      if (s) {
        const x = Math.round(s.x - s.w / 2 - camX), y = Math.round(s.y - s.h / 2 - camY);
        const col = this.tool === 'upgrade' ? '#ffe14d' : this.tool === 'repair' ? '#6aff9a' : '#ff8a5a';
        ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, s.w + 1, s.h + 1);
        if (s.type === 'turret' || s.type === 'tower') { ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(Math.round(s.x - camX), Math.round(s.y - camY), this.stat(s, 'range'), 0, 6.283); ctx.stroke(); }
        if (s.type === 'flood') { ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(Math.round(s.x - camX), Math.round(s.y - camY), this.stat(s, 'radius'), 0, 6.283); ctx.stroke(); }
      }
    }
  };

  // Structures on the minimap.
  Base.drawMini = function (g, s) {
    const rect = this.CAMP;
    g.fillStyle = 'rgba(160,140,100,0.35)'; g.fillRect(Math.round(rect.x * s), Math.round(rect.y * s), Math.round(rect.w * s), Math.round(rect.h * s));
    this.structs.forEach((o) => {
      const x = Math.round((o.x - o.w / 2) * s), y = Math.round((o.y - o.h / 2) * s), w = Math.max(2, Math.round(o.w * s)), h = Math.max(2, Math.round(o.h * s));
      const col = { wall: '#cfd4dc', gate: '#ffcf3a', efence: '#6ad0ff', turret: '#4aff9a', tower: '#4a9aff', flood: '#fff4b0', core: '#ffd84a', wire: '#9aa0a8', spikes: '#c8ccd2', mine: '#ff6a4a' }[o.type] || '#fff';
      if (o.type === 'core') { g.fillStyle = '#000'; g.fillRect(x - 1, y - 1, w + 2, h + 2); }
      g.fillStyle = col; g.fillRect(x, y, w, h);
    });
  };
})();
