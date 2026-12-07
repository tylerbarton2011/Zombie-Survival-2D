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

  // ---- Player (faces +x). Frames: 0 idle, 1 and 2 walking.
  function playerFrame(f) {
    const d = [0, 2, -2][f];
    return mk(16, 16, (g, p) => {
      p('#222a33', 5 + d, 2, 4, 3); p('#222a33', 5 - d, 11, 4, 3); // boots
      p('#5a4a32', 3, 5, 3, 6); // backpack
      p('#3b6ea8', 5, 3, 6, 10); p('#2f5788', 5, 3, 2, 10); // torso
      p('#3b6ea8', 9, 3, 3, 2); p('#3b6ea8', 11, 4, 3, 2); p('#e0ac69', 13, 5, 2, 2); // arm
      p('#3b6ea8', 9, 11, 3, 2); p('#3b6ea8', 11, 10, 3, 2); p('#e0ac69', 13, 9, 2, 2); // arm
      p('#e0ac69', 6, 6, 6, 4); p('#e0ac69', 7, 5, 4, 6); // head
      p('#4a2f1a', 5, 6, 5, 4); p('#4a2f1a', 6, 5, 4, 6); // hair
      p('#c0392b', 9, 5, 1, 6); // bandana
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
    });
  }

  const ZDEF = {
    walker: { size: 16, skin: '#7ea65a', shirt: '#5b6c7d', shade: '#46566a', hair: '#2f2a22', boot: '#4a3a2a', tw: 6, th: 10, foot: 4, al: 5, at: 2, hw: 6, stride: 2 },
    runner: { size: 16, skin: '#a6b85a', shirt: '#8a2f2f', shade: '#6d2020', hair: '#1c1c1c', boot: '#2a2a2a', tw: 5, th: 8, foot: 4, al: 5, at: 2, hw: 5, stride: 3 },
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

  function makeTrees() {
    const list = [
      pine('#2d6a35', '#215228', '#3a8443'),
      oak('#2f7a3a', '#245f2d', '#4a9a4a'),
      pine('#27603a', '#1b4a2b', '#33774a'),
      oak('#3a8a3a', '#2a6a2c', '#5aaa4a'),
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
  const medkit = mk(10, 10, (g, p) => {
    p('#888', 0, 0, 10, 10); p('#eee', 1, 1, 8, 8);
    p('#c0392b', 4, 2, 2, 6); p('#c0392b', 2, 4, 6, 2);
  });

  function build() {
    const S = ZS.S = {};
    S.player = [0, 1, 2].map(playerFrame);
    S.playerFlash = S.player.map(flash);
    S.zombie = {}; S.zombieFlash = {}; S.corpse = {};
    Object.keys(ZDEF).forEach((k) => {
      S.zombie[k] = [0, 1, 2].map((f) => zombieFrame(ZDEF[k], f));
      S.zombieFlash[k] = S.zombie[k].map(flash);
      S.corpse[k] = tint(S.zombie[k][0], 'rgba(30,0,0,0.45)');
    });
    S.weapons = weapons;
    S.trees = makeTrees();
    S.coin = coin; S.ammo = ammoBox; S.medkit = medkit;
    S.mk = mk; S.disc = disc;
  }

  ZS.buildSprites = build;
})();
