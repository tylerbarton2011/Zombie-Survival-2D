/* Procedural pixel-art sprites, drawn once onto offscreen canvases. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  function mk(w, h, fn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const p = (col, x, y, ww, hh) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
    fn(g, p);
    return c;
  }

  function disc(g, cx, cy, r, col) {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y) + 0.5);
      g.fillRect(cx - half, cy + y, half * 2, 1);
    }
  }

  function flash(src) {
    return mk(src.width, src.height, (g) => {
      g.drawImage(src, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.fillRect(0, 0, src.width, src.height);
    });
  }

  function tint(src, color) {
    return mk(src.width, src.height, (g) => {
      g.drawImage(src, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = color;
      g.fillRect(0, 0, src.width, src.height);
    });
  }

  // ---- Player (faces +x). Frames: 0 idle, 1 and 2 walking. Coloured per build.
  function playerFrame(f, jacket, dark, heavy) {
    const d = [0, 2, -2][f];
    return mk(16, 16, (g, p) => {
      p('#222a33', 5 + d, 2, 4, 3); p('#222a33', 5 - d, 11, 4, 3); // boots
      p('#5a4a32', 3, 5, 3, 6); // backpack
      p(jacket, 5, 3, 6, 10); p(dark, 5, 3, 2, 10); // torso
      if (heavy) { p('#9a9ca6', 6, 4, 4, 2); p('#9a9ca6', 6, 10, 4, 2); p('#34363e', 4, 3, 1, 10); } // armour plates
      p(jacket, 9, 3, 3, 2); p(jacket, 11, 4, 3, 2); p('#e0ac69', 13, 5, 2, 2); // arm
      p(jacket, 9, 11, 3, 2); p(jacket, 11, 10, 3, 2); p('#e0ac69', 13, 9, 2, 2); // arm
      p('#e0ac69', 6, 6, 6, 4); p('#e0ac69', 7, 5, 4, 6); // head
      p('#4a2f1a', 5, 6, 5, 4); p('#4a2f1a', 6, 5, 4, 6); // hair
      p('#c0392b', 9, 5, 1, 6); // bandana
    });
  }

  // ---- Jake at thirteen (story Part 2): olive hoodie, backwards cap, no bandana, a little smaller than Mark
  function jakeFrame(f) {
    const d = [0, 2, -2][f];
    return mk(16, 16, (g, p) => {
      p('#2a2420', 5 + d, 2, 4, 3); p('#2a2420', 5 - d, 11, 4, 3); // boots
      p('#6a5a3a', 3, 5, 3, 6); p('#8a7a52', 3, 5, 3, 1); // small tan backpack
      p('#4e6a3a', 5, 3, 6, 10); p('#3a5229', 5, 3, 2, 10); // olive hoodie
      p('#4e6a3a', 9, 3, 3, 2); p('#4e6a3a', 11, 4, 3, 2); p('#f0bf9a', 13, 5, 2, 2); // arm
      p('#4e6a3a', 9, 11, 3, 2); p('#4e6a3a', 11, 10, 3, 2); p('#f0bf9a', 13, 9, 2, 2); // arm
      p('#f0bf9a', 6, 6, 6, 4); p('#f0bf9a', 7, 5, 4, 6); // head
      p('#7a5a34', 5, 6, 5, 4); p('#7a5a34', 6, 5, 4, 6); // hair
      p('#7a2a2a', 4, 6, 4, 4); p('#9a3a3a', 4, 6, 4, 1); p('#7a2a2a', 9, 6, 3, 1); p('#7a2a2a', 9, 9, 3, 1); // red cap worn backwards, peak behind
    });
  }

  // ---- Zombies (face +x)
  function zombieFrame(o, f) {
    const S = o.size, c = S / 2;
    const d = [0, o.stride, -o.stride][f];
    const a = f === 0 ? 0 : 1;
    return mk(S, S, (g, p) => {
      const tx = c - Math.floor(o.tw / 2), ty = c - Math.floor(o.th / 2);
      p(o.boot, c - 2 + d, ty - 1, o.foot, 3); p(o.boot, c - 2 - d, ty + o.th - 2, o.foot, 3);
      p(o.shirt, tx, ty, o.tw, o.th);
      p(o.shade, tx, ty, 2, o.th);
      p(o.skin, tx + 2, ty + Math.floor(o.th / 2) - 1, 2, 2); // torn shirt
      // outstretched arms
      p(o.skin, c + 1, ty + 1, o.al + a, o.at);
      p(o.skin, c + 1, ty + o.th - 1 - o.at, o.al + a, o.at);
      p(o.skin, c + o.al + a, ty + 1, 2, o.at + 1);
      p(o.skin, c + o.al + a, ty + o.th - 2 - o.at, 2, o.at + 1);
      // head
      const hw = o.hw, hx = c + 1 - hw / 2, hy = c - hw / 2;
      p(o.skin, hx, hy + 1, hw, hw - 2); p(o.skin, hx + 1, hy, hw - 2, hw);
      p(o.hair, hx, hy + 1, Math.ceil(hw / 2), hw - 2);
      p('#ff2a2a', hx + hw - 1, hy + 1, 1, 1); p('#ff2a2a', hx + hw - 1, hy + hw - 2, 1, 1);
      p('#3a0d0d', hx + hw - 1, hy + Math.floor(hw / 2), 1, 1);
      if (o.extra) o.extra(g, p, c, f);
    });
  }

  const ZDEF = {
    walker: { size: 16, skin: '#7ea65a', shirt: '#5b6c7d', shade: '#46566a', hair: '#2f2a22', boot: '#4a3a2a', tw: 6, th: 10, foot: 4, al: 5, at: 2, hw: 6, stride: 2 },
    runner: { size: 16, skin: '#a6b85a', shirt: '#8a2f2f', shade: '#6d2020', hair: '#1c1c1c', boot: '#2a2a2a', tw: 5, th: 8, foot: 4, al: 5, at: 2, hw: 5, stride: 3 },
    crawler: { size: 12, skin: '#6a8a5a', shirt: '#4a4a3a', shade: '#33332a', hair: '#222', boot: '#2a2a2a', tw: 4, th: 7, foot: 3, al: 4, at: 2, hw: 4, stride: 2 },
    spitter: {
      size: 16, skin: '#b6d04a', shirt: '#3f5a2a', shade: '#2c4220', hair: '#1a2a10', boot: '#2a3a1a', tw: 6, th: 9, foot: 4, al: 4, at: 2, hw: 6, stride: 1,
      extra: (g, p, c) => { p('#d8ff50', c + 4, c - 1, 2, 2); p('#8ab030', c - 1, c - 4, 3, 2); p('#8ab030', c - 1, c + 3, 3, 2); },
    },
    bloater: {
      size: 22, skin: '#b8c27a', shirt: '#7a8a4a', shade: '#5c6a38', hair: '#444', boot: '#3a3a2a', tw: 14, th: 14, foot: 5, al: 6, at: 3, hw: 7, stride: 1,
      extra: (g, p, c) => { p('#e8e8a0', c - 4, c - 3, 2, 2); p('#d06060', c - 1, c + 3, 2, 2); p('#e8e8a0', c - 5, c + 2, 2, 2); p('#d06060', c + 1, c - 5, 2, 2); p('#e8e8a0', c - 2, c, 2, 2); },
    },
    riot: {
      size: 20, skin: '#8a9a7a', shirt: '#4a5058', shade: '#33383e', hair: '#2a2f36', boot: '#22262a', tw: 8, th: 12, foot: 5, al: 5, at: 2, hw: 7, stride: 1,
      extra: (g, p, c) => { p('#5a6068', c - 2, c - 4, 6, 8); p('#9aa6b0', c + 4, c - 4, 2, 8); p('#c8d0d8', c + 7, c - 7, 2, 14); p('#6a727a', c + 7, c - 7, 2, 2); p('#6a727a', c + 7, c + 5, 2, 2); },
    },
    screamer: {
      size: 16, skin: '#cfd2bc', shirt: '#5a4a6a', shade: '#3e3250', hair: '#2a2a2a', boot: '#2a2a2a', tw: 5, th: 9, foot: 4, al: 3, at: 2, hw: 6, stride: 1,
      extra: (g, p, c) => { p('#1a0808', c + 3, c - 2, 3, 4); p('#e8e8e0', c + 3, c - 2, 1, 1); p('#e8e8e0', c + 3, c + 1, 1, 1); },
    },
    leaper: {
      size: 16, skin: '#8fa86a', shirt: '#3a3a36', shade: '#2a2a26', hair: '#1c1c1c', boot: '#3a2a1a', tw: 4, th: 7, foot: 4, al: 8, at: 2, hw: 5, stride: 3,
      extra: (g, p, c) => { p('#e8e8d0', c + 9, c - 4, 2, 1); p('#e8e8d0', c + 9, c + 3, 2, 1); p('#b8c88a', c - 2, c - 2, 2, 4); },
    },
    // Mid-bosses
    mb1: { size: 30, skin: '#6a7a5a', shirt: '#3a3226', shade: '#262016', hair: '#222', boot: '#222', tw: 12, th: 18, foot: 6, al: 9, at: 5, hw: 9, stride: 2,
      extra: (g, p, c) => { p('#6a4a2a', c + 2, c - 9, 2, 16); p('#8a8e92', c + 2, c + 7, 5, 4); p('#8a8e92', c + 3, c + 7, 3, 5); } },
    mb2: { size: 30, skin: '#9ab84a', shirt: '#5a6a2a', shade: '#3e4a1c', hair: '#2a3a10', boot: '#2a3a1a', tw: 14, th: 16, foot: 5, al: 8, at: 4, hw: 9, stride: 1,
      extra: (g, p, c) => { [[-4, -5], [-2, 3], [-5, 1], [0, -7]].forEach(([x, y]) => { p('#e0e090', c + x, c + y, 3, 3); p('#c05050', c + x + 1, c + y + 1, 1, 1); }); p('#d8ff50', c + 4, c - 2, 2, 2); } },
    mb3: { size: 32, skin: '#7a8a6a', shirt: '#3a4a2a', shade: '#26321a', hair: '#222', boot: '#1c1c14', tw: 14, th: 20, foot: 6, al: 10, at: 5, hw: 10, stride: 2,
      extra: (g, p, c) => { p('#4a5a32', c - 2, c - 5, 6, 10); p('#2e3a20', c - 2, c - 5, 6, 2); p('#c8a030', c - 5, c - 2, 2, 2); p('#a02020', c - 6, c - 9, 3, 2); p('#a02020', c - 6, c + 7, 3, 2); } },
    mb4: { size: 30, skin: '#5a6a70', shirt: '#1a2024', shade: '#0e1316', hair: '#0a0e10', boot: '#0e1316', tw: 9, th: 16, foot: 5, al: 13, at: 3, hw: 9, stride: 3,
      extra: (g, p, c) => { p('#ffd040', c + 3, c - 3, 2, 2); p('#ffd040', c + 3, c + 2, 2, 2); p('#e8e8d0', c + 14, c - 6, 3, 1); p('#e8e8d0', c + 14, c + 6, 3, 1); } },
    mb5: { size: 36, skin: '#9a7a8a', shirt: '#4a2a2a', shade: '#2e1818', hair: '#1a1018', boot: '#1c1218', tw: 16, th: 22, foot: 6, al: 12, at: 6, hw: 11, stride: 2,
      extra: (g, p, c) => { p('#6a8a5a', c - 6, c - 8, 5, 5); p('#7a6a4a', c - 2, c + 1, 5, 6); p('#8a8e96', c - 7, c + 6, 4, 4); p('#d8d8c0', c + 4, c - 5, 2, 2); p('#d8d8c0', c + 4, c + 3, 2, 2); p('#a02020', c - 3, c - 3, 1, 5); } },
    // Bosses
    boss1: { // The Warden: huge brute with spiked shoulders
      size: 40, skin: '#4f6e3a', shirt: '#6a3a26', shade: '#432416', hair: '#111', boot: '#222', tw: 18, th: 26, foot: 7, al: 12, at: 6, hw: 12, stride: 3,
      extra: (g, p, c) => { p('#9a9a9a', c - 4, c - 15, 3, 4); p('#cfcfcf', c - 3, c - 16, 1, 2); p('#9a9a9a', c - 4, c + 11, 3, 4); p('#cfcfcf', c - 3, c + 14, 1, 2); p('#3a3a3a', c - 5, c - 4, 8, 2); p('#b02020', c - 1, c - 3, 2, 1); },
    },
    boss2: { // Brood Mother: swollen, covered in egg sacs
      size: 38, skin: '#a6b84a', shirt: '#6a7a2a', shade: '#4a5a1c', hair: '#2a3a10', boot: '#2a3a1a', tw: 20, th: 22, foot: 6, al: 10, at: 5, hw: 11, stride: 2,
      extra: (g, p, c) => { [[-6, -6], [-3, 4], [-7, 2], [-1, -9], [-4, 9], [0, 7]].forEach(([x, y]) => { p('#e8e8a0', c + x, c + y, 4, 4); p('#d06060', c + x + 1, c + y + 1, 2, 2); }); p('#d8ff50', c + 5, c - 1, 3, 3); },
    },
    boss3: { // The Howler: pale, with a huge open mouth
      size: 34, skin: '#c8d0d4', shirt: '#555a66', shade: '#3a3f4a', hair: '#222', boot: '#2a2a2a', tw: 12, th: 20, foot: 5, al: 11, at: 4, hw: 11, stride: 3,
      extra: (g, p, c) => { p('#1a0808', c + 3, c - 3, 5, 7); p('#e8e8e0', c + 3, c - 3, 1, 2); p('#e8e8e0', c + 3, c + 2, 1, 2); p('#e8e8e0', c + 6, c - 3, 1, 2); p('#e8e8e0', c + 6, c + 2, 1, 2); },
    },
    boss4: { // The Juggernaut: armour plates and a red visor
      size: 44, skin: '#6a7078', shirt: '#4a4f58', shade: '#2f333a', hair: '#222', boot: '#222', tw: 22, th: 28, foot: 8, al: 13, at: 7, hw: 12, stride: 2,
      extra: (g, p, c) => { p('#8a9098', c - 8, c - 12, 8, 3); p('#8a9098', c - 8, c + 9, 8, 3); p('#8a9098', c - 5, c - 4, 6, 8); p('#2a2d33', c - 5, c - 4, 6, 1); p('#ff3030', c + 4, c - 3, 3, 2); p('#ff3030', c + 4, c + 1, 3, 2); },
    },
    boss5: { // Patient Zero: dark, with glowing veins
      size: 40, skin: '#8a5a9a', shirt: '#2a1a3a', shade: '#1a0f26', hair: '#100818', boot: '#120a1c', tw: 16, th: 24, foot: 6, al: 12, at: 5, hw: 11, stride: 3,
      extra: (g, p, c) => { p('#d060ff', c - 6, c - 8, 1, 6); p('#d060ff', c - 5, c - 3, 4, 1); p('#d060ff', c - 2, c - 2, 1, 7); p('#d060ff', c - 6, c + 3, 5, 1); p('#d060ff', c + 4, c - 9, 1, 4); p('#d060ff', c + 4, c + 6, 1, 4); p('#ff80ff', c + 5, c - 1, 2, 2); },
    },
    brute: { size: 24, skin: '#58783f', shirt: '#5a3f2a', shade: '#3f2b1b', hair: '#222', boot: '#2d2418', tw: 10, th: 16, foot: 6, al: 8, at: 4, hw: 8, stride: 2 },
  };

  // ---- Weapons (centre line at y = h/2, muzzle at right)
  const weapons = {
    pistol: mk(9, 5, (g, p) => {
      p('#444', 0, 1, 7, 2); p('#666', 6, 1, 3, 2); p('#222', 1, 3, 2, 2);
    }),
    shotgun: mk(20, 5, (g, p) => {
      p('#6b4423', 0, 1, 7, 3); p('#8a5a2e', 1, 1, 5, 1);
      p('#2a2a2a', 7, 1, 13, 1); p('#3a3a3a', 7, 2, 13, 2); p('#8a5a2e', 9, 3, 5, 2);
    }),
    revolver: mk(10, 5, (g, p) => {
      p('#6b4423', 0, 1, 3, 4); p('#777', 3, 1, 4, 2); p('#555', 3, 0, 2, 1); p('#999', 7, 1, 3, 1); p('#777', 7, 2, 3, 1);
    }),
    smg: mk(14, 6, (g, p) => {
      p('#222', 0, 1, 3, 4); p('#3a3a3a', 3, 1, 7, 3); p('#555', 10, 2, 4, 1); p('#222', 6, 4, 2, 2); p('#777', 4, 0, 3, 1);
    }),
    sniper: mk(28, 5, (g, p) => {
      p('#4a3a28', 0, 1, 6, 3); p('#2a2a2a', 6, 1, 12, 2); p('#444', 18, 2, 10, 1);
      p('#111', 9, 0, 6, 1); p('#4aa0ff', 9, 0, 1, 1); p('#222', 8, 3, 3, 2);
    }),
    rocket: mk(26, 8, (g, p) => {
      p('#556b2f', 3, 1, 18, 6); p('#6b8a3a', 3, 1, 18, 2); p('#3a4a20', 3, 5, 18, 2);
      p('#444', 21, 2, 4, 4); p('#333', 0, 2, 3, 4); p('#222', 10, 6, 3, 2);
    }),
    minigun: mk(26, 10, (g, p) => {
      p('#2a2a2a', 0, 3, 5, 4); p('#4a3a28', 1, 4, 3, 3);
      p('#3a3a3a', 5, 2, 6, 6); p('#555', 6, 2, 4, 1); p('#222', 7, 7, 3, 2);
      p('#6a6a6a', 11, 2, 15, 2); p('#4a4a4a', 11, 4, 15, 2); p('#6a6a6a', 11, 6, 15, 2);
      p('#222', 17, 1, 1, 8); p('#222', 22, 1, 1, 8); p('#d8a030', 4, 0, 4, 2);
    }),
    flamethrower: mk(22, 8, (g, p) => {
      p('#a02a1a', 0, 0, 6, 8); p('#c8402a', 1, 1, 4, 6); p('#e8e8e8', 2, 0, 2, 1); p('#222', 0, 3, 6, 1);
      p('#3a3a3a', 6, 3, 9, 2); p('#555', 6, 3, 9, 1); p('#222', 15, 2, 4, 4); p('#777', 19, 2, 2, 4); p('#ff9a2a', 21, 3, 1, 2);
    }),
    // ---- Loadout guns (same small pixel style)
    machinepistol: mk(11, 6, (g, p) => {
      p('#2c2c2c', 0, 1, 3, 3); p('#444', 3, 1, 6, 2); p('#777', 9, 1, 2, 1); p('#222', 4, 3, 2, 3); p('#666', 4, 0, 3, 1);
    }),
    marksmanpistol: mk(13, 5, (g, p) => {
      p('#3a2a1c', 0, 1, 3, 3); p('#555', 3, 1, 7, 2); p('#8a8a8a', 10, 1, 3, 1); p('#222', 5, 0, 3, 1); p('#4aa0ff', 5, 0, 1, 1); p('#222', 1, 3, 2, 2);
    }),
    handcannon: mk(13, 6, (g, p) => {
      p('#6b4423', 0, 1, 3, 4); p('#888', 3, 1, 6, 3); p('#aaa', 9, 1, 4, 2); p('#666', 3, 0, 3, 1); p('#c8a030', 5, 2, 1, 1);
    }),
    microsmg: mk(11, 6, (g, p) => {
      p('#222', 0, 1, 2, 4); p('#3a3a3a', 2, 1, 6, 3); p('#555', 8, 2, 3, 1); p('#222', 4, 4, 2, 2);
    }),
    tacticalsmg: mk(16, 6, (g, p) => {
      p('#222', 0, 1, 3, 4); p('#3a3a3a', 3, 1, 8, 3); p('#555', 11, 2, 5, 1); p('#222', 7, 4, 2, 2); p('#4aa0ff', 6, 0, 3, 1); p('#777', 4, 0, 1, 1);
    }),
    heavysmg: mk(17, 7, (g, p) => {
      p('#2a2a2a', 0, 1, 4, 4); p('#444', 4, 1, 8, 4); p('#666', 12, 2, 5, 2); p('#222', 7, 5, 3, 2); p('#888', 5, 0, 5, 1); p('#c8a030', 2, 2, 1, 1);
    }),
    pdw: mk(15, 6, (g, p) => {
      p('#2a3a2a', 0, 1, 3, 4); p('#3a4a3a', 3, 1, 8, 3); p('#555', 11, 2, 4, 1); p('#222', 5, 4, 4, 2); p('#777', 4, 0, 4, 1);
    }),
    sawnoff: mk(14, 5, (g, p) => {
      p('#6b4423', 0, 2, 5, 3); p('#8a5a2e', 1, 2, 3, 1); p('#2a2a2a', 5, 1, 9, 1); p('#3a3a3a', 5, 2, 9, 1); p('#555', 5, 3, 3, 1);
    }),
    pump: mk(21, 5, (g, p) => {
      p('#6b4423', 0, 1, 6, 3); p('#2a2a2a', 6, 1, 15, 1); p('#3a3a3a', 6, 2, 15, 1); p('#222', 6, 3, 14, 1); p('#8a5a2e', 10, 3, 6, 2);
    }),
    slug: mk(21, 5, (g, p) => {
      p('#444', 0, 1, 6, 3); p('#2a2a2a', 6, 1, 15, 2); p('#c0a040', 6, 3, 13, 1); p('#8a8a8a', 10, 0, 5, 1); p('#222', 8, 3, 4, 2);
    }),
    autoshotgun: mk(19, 6, (g, p) => {
      p('#222', 0, 1, 5, 4); p('#3a3a3a', 5, 1, 14, 3); p('#555', 14, 2, 5, 1); p('#222', 8, 4, 5, 2); p('#777', 6, 0, 6, 1);
    }),
    carbine: mk(18, 6, (g, p) => {
      p('#222', 0, 1, 3, 4); p('#3a3a3a', 3, 1, 8, 3); p('#555', 11, 2, 7, 1); p('#222', 6, 4, 2, 2); p('#777', 4, 0, 4, 1);
    }),
    battlerifle: mk(24, 6, (g, p) => {
      p('#4a3a28', 0, 1, 6, 4); p('#2a2a2a', 6, 1, 9, 3); p('#444', 15, 2, 9, 1); p('#222', 9, 4, 3, 2); p('#777', 7, 0, 6, 1); p('#4aa0ff', 8, 0, 1, 1);
    }),
    marksmanrifle: mk(26, 5, (g, p) => {
      p('#4a3a28', 0, 1, 6, 3); p('#2a2a2a', 6, 1, 10, 2); p('#444', 16, 2, 10, 1); p('#111', 8, 0, 5, 1); p('#4aa0ff', 8, 0, 1, 1); p('#222', 8, 3, 3, 2);
    }),
    grenadelauncher: mk(20, 8, (g, p) => {
      p('#3a4a2a', 0, 2, 5, 4); p('#556b2f', 5, 2, 10, 4); p('#2a2a2a', 15, 3, 5, 2); p('#222', 8, 6, 2, 2); p('#aaa', 6, 1, 4, 1); p('#c8a030', 11, 3, 2, 2);
    }),
    railgun: mk(28, 8, (g, p) => {
      p('#333', 0, 2, 6, 4); p('#556', 6, 1, 14, 6); p('#80f0ff', 6, 3, 14, 2); p('#223', 8, 6, 8, 1); p('#aaa', 20, 2, 8, 1); p('#aaa', 20, 5, 8, 1); p('#80f0ff', 22, 3, 6, 2); p('#222', 3, 6, 2, 2);
    }),
    rifle: mk(20, 6, (g, p) => {
      p('#222', 0, 1, 4, 4); p('#3a3a3a', 4, 1, 9, 3); p('#555', 13, 2, 7, 1);
      p('#222', 7, 4, 2, 2); p('#777', 5, 0, 4, 1);
    }),
  };

  // ---- Trees (anchor: bottom centre). Return {canvas,w,h}
  function pine(base, dark, light) {
    return mk(24, 34, (g, p) => {
      p('#5a3d22', 10, 28, 4, 6); p('#3f2a16', 10, 28, 1, 6);
      [[2, 10, 7], [8, 11, 9], [15, 13, 11]].forEach(([y0, hh, hw]) => {
        for (let r = 0; r < hh; r++) {
          const half = Math.max(1, Math.round(((r + 1) / hh) * hw));
          p(base, 12 - half, y0 + r, half * 2, 1);
          p(dark, 12 - half, y0 + r, Math.max(1, Math.ceil(half * 0.6)), 1);
          p(light, 12 + half - 2, y0 + r, 2, 1);
        }
      });
    });
  }

  function oak(base, dark, light) {
    return mk(28, 34, (g, p) => {
      p('#6a4a2a', 12, 24, 4, 10); p('#4a331c', 12, 24, 1, 10);
      disc(g, 7, 17, 6, dark); disc(g, 21, 17, 6, dark);
      disc(g, 14, 16, 11, dark); disc(g, 14, 14, 10, base);
      disc(g, 10, 10, 5, light); disc(g, 18, 12, 3, light);
      p(dark, 8, 20, 12, 2);
    });
  }

  // Dead tree: bare trunk and twisted branches. Burnt: blackened stump with embers.
  function deadTree(trunk, trunkDark, burnt) {
    return mk(26, 34, (g, p) => {
      p(trunk, 11, 14, 4, 20); p(trunkDark, 11, 14, 1, 20);
      p(trunk, 7, 18, 4, 2); p(trunk, 5, 14, 2, 5); p(trunk, 3, 11, 2, 4);
      p(trunk, 15, 12, 5, 2); p(trunk, 19, 8, 2, 5); p(trunk, 21, 5, 2, 4);
      p(trunk, 12, 8, 2, 7); p(trunk, 10, 4, 2, 5); p(trunk, 14, 3, 2, 6);
      p(trunkDark, 8, 19, 3, 1); p(trunkDark, 16, 13, 3, 1);
      if (burnt) { p('#1a1210', 11, 28, 4, 6); p('#e0521a', 12, 20, 1, 1); p('#ff9a2a', 12, 25, 1, 1); p('#e0521a', 6, 15, 1, 1); p('#ff9a2a', 20, 9, 1, 1); }
      else { p('#5a4a3a', 13, 24, 1, 4); }
    });
  }

  function makeTrees() {
    const list = [
      pine('#2d6a35', '#215228', '#3a8443'),
      oak('#2f7a3a', '#245f2d', '#4a9a4a'),
      pine('#27603a', '#1b4a2b', '#33774a'),
      oak('#3a8a3a', '#2a6a2c', '#5aaa4a'),
      deadTree('#6a5a4a', '#4a3e32', false),
      deadTree('#2a2522', '#14100e', true),
    ];
    return list;
  }

  // ---- Pickups
  const coin = mk(6, 6, (g, p) => {
    p('#b9770e', 1, 0, 4, 6); p('#b9770e', 0, 1, 6, 4);
    p('#f1c40f', 1, 1, 4, 4); p('#fff3a0', 1, 1, 2, 1);
  });
  const ammoBox = mk(10, 8, (g, p) => {
    p('#2e3a22', 0, 0, 10, 8); p('#4b5d3a', 1, 1, 8, 5);
    p('#e0b040', 2, 2, 1, 3); p('#e0b040', 4, 2, 1, 3); p('#e0b040', 6, 2, 1, 3);
  });
  // One ammo crate per weapon: shape of the rounds + colour band identify the type at a glance.
  function ammoCrate(kind, band, base) {
    return mk(14, 11, (g, p) => {
      p('#000', 0, 1, 14, 10); p(base, 1, 2, 12, 8); p(band, 1, 2, 12, 2); p('rgba(255,255,255,0.12)', 1, 4, 12, 1);
      const brass = '#e0b040', cu = '#c8803a', red = '#d63a3a', steel = '#b8c0c8', dark = '#1c1c1c';
      if (kind === 'pistol') { [3, 6, 9].forEach((x) => { p(brass, x, 5, 2, 4); p(cu, x, 5, 2, 1); }); }
      else if (kind === 'revolver') { [3, 7].forEach((x) => { p(steel, x, 5, 3, 4); p(cu, x, 5, 3, 2); }); }
      else if (kind === 'smg') { [2, 4, 6, 8, 10].forEach((x) => { p(brass, x, 5, 1, 4); p(cu, x, 5, 1, 1); }); }
      else if (kind === 'shotgun') { [3, 8].forEach((x) => { p(red, x, 5, 3, 3); p(brass, x, 8, 3, 1); p('#7a1a1a', x, 5, 3, 1); }); }
      else if (kind === 'rifle') { [3, 7].forEach((x) => { p(cu, x, 5, 2, 4); p(dark, x, 5, 2, 1); }); p(brass, 11, 5, 1, 4); }
      else if (kind === 'sniper') { p(steel, 3, 5, 2, 5); p(dark, 3, 5, 2, 1); p(steel, 7, 5, 2, 5); p(dark, 7, 5, 2, 1); p('#6fb4e8', 11, 5, 1, 4); }
      else { p('#aaa', 3, 6, 8, 3); p(red, 11, 6, 2, 3); p('#555', 2, 5, 2, 1); p('#555', 2, 9, 2, 1); p('#ffb347', 1, 7, 1, 1); }
    });
  }
  const fuelCan = mk(8, 10, (g, p) => {
    p('#000', 0, 1, 8, 9); p('#c8402a', 1, 2, 6, 7); p('#e0603a', 1, 2, 2, 7); p('#e8e8e8', 2, 0, 3, 2); p('#ffd040', 2, 5, 4, 2); p('#7a1a10', 1, 8, 6, 1);
  });
  const medkit = mk(10, 10, (g, p) => {
    p('#888', 0, 0, 10, 10); p('#eee', 1, 1, 8, 8);
    p('#c0392b', 4, 2, 2, 6); p('#c0392b', 2, 4, 6, 2);
  });

  const grenadeItem = mk(8, 10, (g, p) => {
    p('#1c2a14', 2, 0, 4, 2); p('#9a9a9a', 3, 0, 2, 1); p('#3a5a28', 1, 2, 6, 7); p('#2f4a22', 0, 4, 8, 4);
    p('#4f7a38', 2, 3, 2, 2); p('#1c2a14', 1, 9, 6, 1); p('#c8c8c8', 6, 1, 1, 2);
  });
  const mineItem = mk(10, 8, (g, p) => {
    p('#222', 1, 2, 8, 5); p('#3a3a3a', 2, 1, 6, 6); p('#555', 3, 2, 4, 2);
    p('#d63a3a', 4, 3, 2, 2); p('#111', 0, 3, 1, 3); p('#111', 9, 3, 1, 3);
  });
  const mineArmed = mk(10, 8, (g, p) => {
    p('#222', 1, 2, 8, 5); p('#3a3a3a', 2, 1, 6, 6); p('#555', 3, 2, 4, 2);
    p('#ff4a2a', 4, 3, 2, 2); p('#111', 0, 3, 1, 3); p('#111', 9, 3, 1, 3);
  });

  function build() {
    const S = ZS.S = {};
    S.player = {}; S.playerFlash = {};
    ZS.CFG.BUILD_ORDER.forEach((k) => {
      const b = ZS.CFG.BUILDS[k];
      S.player[k] = [0, 1, 2].map((f) => playerFrame(f, b.jacket, b.jacketDark, k === 'heavy'));
      S.playerFlash[k] = S.player[k].map(flash);
    });
    S.jake = [0, 1, 2].map(jakeFrame); S.jakeFlash = S.jake.map(flash);
    S.zombie = {}; S.zombieFlash = {}; S.corpse = {};
    Object.keys(ZDEF).forEach((k) => {
      S.zombie[k] = [0, 1, 2].map((f) => zombieFrame(ZDEF[k], f));
      S.zombieFlash[k] = S.zombie[k].map(flash);
      S.corpse[k] = tint(S.zombie[k][0], 'rgba(30,0,0,0.45)');
    });
    S.weapons = weapons;
    S.fuel = fuelCan;
    S.trees = makeTrees();
    S.ammoBy = {};
    const crates = { pistol: ['#e8c850', '#3a3a22'], revolver: ['#e8e8f0', '#38302a'], smg: ['#f0a040', '#2a3a40'], shotgun: ['#e05050', '#3a2626'], rifle: ['#6cc070', '#26362a'], sniper: ['#6fb4e8', '#262c3a'], rocket: ['#ff7a30', '#3a2c20'] };
    Object.keys(crates).forEach((k) => { S.ammoBy[k] = ammoCrate(k, crates[k][0], crates[k][1]); });
    S.coin = coin; S.ammo = ammoBox; S.medkit = medkit; S.grenadeItem = grenadeItem; S.mineItem = mineItem; S.mineArmed = mineArmed;
    S.mk = mk; S.disc = disc;
  }

  ZS.buildSprites = build;
})();
