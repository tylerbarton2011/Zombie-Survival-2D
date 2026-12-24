/* Map boss sprites. Every boss is a zombie in the same pixel style as the rest of the game (outstretched arms, red eyes),
   but each one has its own build, colours and gear, so no two share a body. Top-down, facing +x, 3 frames (stand, walk, walk). */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  function ell(g, col, cx, cy, rx, ry) {
    g.fillStyle = col; ry = Math.max(0.5, ry);
    for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) {
      const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      if (h > 0) g.fillRect(Math.round(cx - h), Math.round(cy + y), h * 2, 1);
    }
  }
  function ln(g, col, x1, y1, x2, y2, th) {
    g.fillStyle = col; th = th || 1;
    const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i < n + 1; i++) g.fillRect(Math.round(x1 + ((x2 - x1) * i) / n - th / 2), Math.round(y1 + ((y2 - y1) * i) / n - th / 2), th, th);
  }
  const rc = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); };

  // size, skin, shirt, shade, hair, boot, tw (torso width), th (torso height), foot, al (arm length), at (arm thickness), hw (head), stride, eye.
  // back(): drawn behind the body. extra(): drawn on top. K gives handy positions: yT / yB = arm rows, hx = hand x, tx / ty = torso corner.
  const DEF = {
    // ---------------- Story mode: Chapter 1 boss ----------------
    riot: { size: 50, skin: '#6f9a4a', shirt: '#1e2a44', shade: '#10182a', hair: '#1a1a22', boot: '#0e0e12', tw: 24, th: 32, foot: 8, al: 12, at: 5, hw: 11, stride: 2, eye: '#ff2a2a', // Riot Police Officer
      extra(g, c, f, w, o, K) {
        rc(g, '#2c3c60', c - 7, c - 12, 12, 24); rc(g, '#3a4c74', c - 7, c - 12, 12, 2); // body armour
        ell(g, '#2c3c60', c - 2, c - 15, 5, 3); ell(g, '#2c3c60', c - 2, c + 15, 5, 3); // pauldrons
        ell(g, '#5f8a3e', c + 3, c, 7, 7); ell(g, '#7fae52', c + 3, c, 5, 5); // rotting green face, helmet knocked back
        ell(g, '#14141c', c - 2, c, 6, 8); ell(g, '#22222e', c - 3, c - 1, 4, 6); rc(g, '#7ab8e0', c - 5, c - 6, 1, 3); // cracked helmet pushed to the back of the head
        rc(g, '#ff2a2a', c + 6, c - 4, 2, 2); rc(g, '#ff2a2a', c + 6, c + 2, 2, 2); rc(g, '#ffd0d0', c + 6, c - 4, 1, 1); // glowing eyes
        rc(g, '#2a0a0a', c + 7, c - 1, 2, 3); rc(g, '#9a1414', c + 6, c, 2, 4); rc(g, '#9a1414', c + 5, c + 4, 3, 2); // gaping, bloody mouth
        rc(g, '#f1c40f', c - 14, c - 9, 3, 18); rc(g, '#14141c', c - 13, c - 7, 1, 14); // POLICE stripe on the back
        ln(g, '#2a2a30', K.hx - 1, K.yB + 1, K.hx + 7, K.yB - 3 + w, 2); rc(g, '#14141c', K.hx + 6, K.yB - 4 + w, 2, 2); // baton
        rc(g, '#10182a', c + 10, c - 18, 8, 30); rc(g, 'rgba(150,200,230,0.85)', c + 11, c - 17, 6, 28); // the riot shield
        rc(g, 'rgba(230,245,255,0.7)', c + 12, c - 16, 1, 26); rc(g, '#f1c40f', c + 14, c - 8, 2, 12); // POLICE band
        rc(g, '#1a2a4a', c + 11, c - 17, 6, 2); rc(g, '#1a2a4a', c + 11, c + 9, 6, 2);
        // zombie: rotting green skin shows at the visor, blood everywhere
        const B = '#9a1414', B2 = '#6a0a0a', B3 = '#c42020';
        [[-5, -9, 3, 2], [-3, -2, 2, 4], [-6, 3, 4, 2], [-4, 8, 2, 3], [-1, -7, 2, 2], [-2, 5, 3, 2]].forEach(([x, y, w2, h2]) => { rc(g, B, c + x, c + y, w2, h2); rc(g, B3, c + x, c + y, 1, 1); }); // blood across the armour
        [[12, -12, 3, 5], [13, -3, 2, 7], [11, 4, 4, 3], [14, 9, 2, 4], [12, -16, 2, 2]].forEach(([x, y, w2, h2]) => { rc(g, B, c + x, c + y, w2, h2); rc(g, B2, c + x + 1, c + y + 1, 1, h2 - 1); }); // blood smeared down the shield
        rc(g, B, c + 17, c - 6, 1, 8); rc(g, B2, c + 18, c - 2, 1, 4); // dripping off the edge
        rc(g, B, c + 1, c - 6, 3, 2); rc(g, B3, c + 1, c - 6, 1, 1); rc(g, B2, c + 2, c + 6, 2, 2); // blood spatter on the face
        [K.yT, K.yB].forEach((y) => { rc(g, B, K.hx - 2, y - 1, 3, 3); rc(g, B2, K.hx - 1, y, 1, 1); }); // blood on the hands
        rc(g, '#4a6a2e', c - 8, c - 13, 2, 2); rc(g, '#4a6a2e', c - 8, c + 11, 2, 2); // green patches of exposed rot at the shoulders
      } },
    // ---------------- Story mode: Part 2 Chapter 1 boss ----------------
    harvester: { size: 58, skin: '#7a8a52', shirt: '#3a5a8a', shade: '#24385a', hair: '#cdbb88', boot: '#2a1e14', tw: 24, th: 32, foot: 8, al: 13, at: 5, hw: 11, stride: 2, eye: '#ffcc30', // The Harvester, a zombie farmer
      extra(g, c, f, w, o, K) {
        rc(g, '#2a4468', c - 6, c - 14, 3, 28); rc(g, '#2a4468', c + 2, c - 14, 3, 28); rc(g, '#8a8a90', c - 6, c - 12, 2, 2); rc(g, '#8a8a90', c + 3, c - 12, 2, 2); // dungaree straps and buttons
        [[-8, -9, 4, 3], [-3, 4, 5, 3], [0, -4, 3, 3]].forEach(([x, y, w2, h2]) => rc(g, '#7a1a1a', c + x, c + y, w2, h2)); // old stains
        rc(g, '#a88a42', c - 7, c + 11, 5, 3); rc(g, '#a88a42', c - 9, c - 13, 4, 2); // straw caught in the cloth
        ell(g, '#6a7a42', c + 3, c, 7, 7); // rotten face
        ell(g, '#d8bc60', c + 1, c, 11, 11); ell(g, '#e8d078', c + 1, c, 9, 9); ell(g, '#c8a848', c + 1, c, 6, 6); rc(g, '#8a6a2c', c - 3, c - 3, 7, 1); rc(g, '#8a6a2c', c - 2, c + 2, 6, 1); // wide straw hat, seen from above
        rc(g, '#d8bc60', c - 9, c - 7, 2, 2); rc(g, '#d8bc60', c + 8, c + 8, 3, 2); rc(g, '#a88a42', c + 5, c - 10, 3, 2); // frayed brim
        rc(g, '#ffcc30', c + 9, c - 5, 2, 2); rc(g, '#ffcc30', c + 9, c + 3, 2, 2); // glowing eyes peeking under the brim
        ln(g, '#6a4a2a', K.hx - 6, K.yT, K.hx + 8, K.yT, 2); ln(g, '#6a4a2a', K.hx - 6, K.yB, K.hx + 2, K.yB, 2); // scythe handle held in both hands
        rc(g, '#c8ccd2', K.hx + 7, K.yT - 5, 3, 13); rc(g, '#e8ecf0', K.hx + 8, K.yT - 5, 1, 13); rc(g, '#c8ccd2', K.hx + 5, K.yT - 6, 3, 2); rc(g, '#7a1a1a', K.hx + 7, K.yT + 2, 3, 3); // curved blade, bloodied
      } },
    // ---------------- Story mode: Chapter 2 boss ----------------
    cinder: { size: 50, skin: '#6a7a48', shirt: '#4a5230', shade: '#2e341c', hair: '#14110e', boot: '#1c1812', tw: 22, th: 30, foot: 7, al: 13, at: 5, hw: 10, stride: 2, eye: '#ff8a1a', // Cinder, burn team trooper
      extra(g, c, f, w, o, K) {
        // leaking fuel tank on the back
        rc(g, '#2e3a22', c - 18, c - 9, 10, 18); rc(g, '#4a5e3a', c - 18, c - 9, 10, 2); rc(g, '#4a5e3a', c - 18, c + 7, 10, 2); rc(g, '#e8742a', c - 15, c - 9, 2, 18); rc(g, '#8a8a8a', c - 14, c - 12, 3, 3);
        rc(g, '#ff9a2a', c - 19, c + 1, 1, 4); rc(g, '#ffd060', c - 19, c + 2, 1, 1); rc(g, '#ff7a18', c - 20, c + 5, 2, 2); rc(g, '#ffd060', c - 20, c + 5, 1, 1); // fuel dripping and burning
        // scorched, sooty fatigues
        [[-6, -9, 4, 3], [-2, 3, 5, 3], [-8, 7, 3, 3], [0, -5, 3, 2], [-4, -1, 2, 2]].forEach(([x, y, w2, h2]) => rc(g, '#17130f', c + x, c + y, w2, h2));
        [[-3, -11, 2, 1], [1, 9, 2, 1], [-7, 1, 1, 2]].forEach(([x, y, w2, h2]) => rc(g, '#ff7a18', c + x, c + y, w2, h2)); // glowing embers in the cloth
        rc(g, '#e8742a', c - 6, c - 14, 6, 2); rc(g, '#e8742a', c - 6, c + 12, 6, 2); // orange burn-team shoulder bands
        // helmet and gas mask
        ell(g, '#2a3020', c + 2, c, 8, 8); ell(g, '#3a4430', c + 2, c, 6, 6); rc(g, '#4a5a3a', c, c - 7, 4, 1);
        ell(g, '#1c1c20', c + 6, c, 6, 6); ell(g, '#2a2a30', c + 5, c - 1, 4, 4);
        rc(g, '#ff8a1a', c + 8, c - 5, 2, 3); rc(g, '#ff8a1a', c + 8, c + 2, 2, 3); rc(g, '#ffe0a0', c + 8, c - 5, 1, 1); rc(g, '#ffe0a0', c + 8, c + 2, 1, 1); // glowing lenses
        rc(g, '#4a4a52', c + 11, c - 1, 4, 3); rc(g, '#2a2a30', c + 13, c, 1, 1); // filter canister
        rc(g, '#6a7a48', c - 1, c + 6, 3, 2); rc(g, '#9a1414', c - 1, c + 7, 2, 1); // rotting skin showing under the strap
        ln(g, '#22222a', c - 8, c - 2, c, c - 5, 1); // hose from the tank to the mask
        // flamethrower
        ln(g, '#2a2a30', c - 8, c + 4, K.hx, K.yB, 1);
        rc(g, '#5a5a62', K.hx - 1, K.yB - 2, 10, 3); rc(g, '#2a2a30', K.hx + 8, K.yB - 2, 2, 3); rc(g, '#8a8a92', K.hx, K.yB - 2, 3, 1);
        rc(g, '#ff7a18', K.hx + 10, K.yB - 1, 3, 2); rc(g, '#ffe080', K.hx + 11, K.yB - 1, 1, 1); // pilot flame
        // blood on the hands and chest
        const B = '#9a1414', B2 = '#6a0a0a';
        [[-3, -3, 3, 2], [0, 4, 2, 3], [-5, 9, 3, 2]].forEach(([x, y, w2, h2]) => { rc(g, B, c + x, c + y, w2, h2); rc(g, B2, c + x + 1, c + y + 1, 1, 1); });
        [K.yT, K.yB].forEach((y) => { rc(g, B, K.hx - 2, y - 1, 3, 3); rc(g, B2, K.hx - 1, y, 1, 1); });
      } },
    burner: { size: 22, skin: '#8a9484', shirt: '#c8651a', shade: '#8a4210', hair: '#2a2a2a', boot: '#141414', tw: 8, th: 12, foot: 5, al: 6, at: 3, hw: 7, stride: 2, eye: '#ffd040', // fire-suit trooper: only a little bigger than a normal zombie, orange suit and silver hood so he is not mistaken for Cinder
      extra(g, c, f, w, o, K) {
        rc(g, '#8a1c1c', c - 8, c - 4, 4, 8); rc(g, '#f0c030', c - 7, c - 4, 1, 8); rc(g, '#d0d0d0', c - 7, c - 5, 2, 1); rc(g, '#ff9a2a', c - 9, c + 1, 1, 2); // red fuel tank with a yellow band
        rc(g, '#3a1a08', c - 3, c - 4, 2, 1); rc(g, '#3a1a08', c - 1, c + 2, 2, 2); // scorch marks
        rc(g, '#f0c030', c - 3, c - 6, 3, 1); rc(g, '#f0c030', c - 3, c + 5, 3, 1); // reflective bands
        ell(g, '#b8bcc4', c + 1, c, 4, 4); ell(g, '#8a8e96', c + 1, c, 2, 2); // silver fire hood
        rc(g, '#101014', c + 3, c - 2, 2, 4); rc(g, '#ffb020', c + 3, c - 1, 1, 1); rc(g, '#ffb020', c + 3, c + 1, 1, 1); // dark visor, glowing
        ln(g, '#2a2a30', c - 4, c + 2, K.hx, K.yB, 1); rc(g, '#9a9aa2', K.hx - 1, K.yB - 1, 5, 2); rc(g, '#ff7a18', K.hx + 4, K.yB - 1, 2, 2); rc(g, '#ffe080', K.hx + 5, K.yB - 1, 1, 1); // flamethrower
        rc(g, '#9a1414', c - 1, c - 1, 1, 1);
      } },
    // ---------------- Story mode: Part 2 Chapter 2 (Black Ridge) ----------------
    guard: { size: 24, skin: '#8a9484', shirt: '#2a3038', shade: '#161a20', hair: '#14141a', boot: '#101014', tw: 9, th: 13, foot: 5, al: 6, at: 3, hw: 7, stride: 2, eye: '#6ac8ff', // infected facility guard: black vest, helmet and a cold blue glint
      extra(g, c, f, w, o, K) {
        rc(g, '#d0b020', c - 4, c - 6, 2, 1); rc(g, '#d0b020', c - 4, c + 5, 2, 1); rc(g, '#3a4048', c, c - 4, 3, 3); rc(g, '#3a4048', c, c + 2, 3, 3);
        ell(g, '#3a4048', c + 1, c, 4, 4); ell(g, '#2a3036', c + 1, c, 3, 3); rc(g, '#0a1218', c + 3, c - 2, 1, 4); rc(g, '#6ac8ff', c + 3, c - 1, 1, 1);
      } },
    warden: { size: 56, skin: '#7a8a8a', shirt: '#2a3038', shade: '#14181e', hair: '#101014', boot: '#0e0e12', tw: 24, th: 32, foot: 8, al: 13, at: 5, hw: 11, stride: 2, eye: '#6ac8ff', // Warden Kessler: armoured commander in a black coat
      extra(g, c, f, w, o, K) {
        rc(g, '#3a4048', c - 8, c - 14, 6, 28); rc(g, '#4a525a', c - 8, c - 14, 6, 2); rc(g, '#1c2026', c - 2, c - 13, 2, 26); // heavy plate across the back
        rc(g, '#d0b020', c - 6, c - 12, 3, 1); rc(g, '#d0b020', c - 6, c + 11, 3, 1); rc(g, '#c8c8c0', c + 2, c - 8, 3, 2); rc(g, '#c8c8c0', c + 2, c + 6, 3, 2); // rank stripes
        [[-7, -4, 4, 3], [-4, 5, 4, 3]].forEach(([x, y, w2, h2]) => rc(g, '#7a1a1a', c + x, c + y, w2, h2));
        ell(g, '#3a4048', c + 2, c, 8, 8); ell(g, '#2a3036', c + 2, c, 6, 6); ell(g, '#4a525a', c + 1, c - 1, 4, 3); // peaked cap seen from above
        rc(g, '#0a1218', c + 7, c - 3, 2, 7); rc(g, '#6ac8ff', c + 8, c - 2, 1, 1); rc(g, '#6ac8ff', c + 8, c + 1, 1, 1);
      } },
    patientzero: { size: 62, skin: '#a8b49a', shirt: '#d8d8d0', shade: '#2a3a2a', hair: '#1a221a', boot: '#2a2a28', tw: 26, th: 34, foot: 8, al: 14, at: 6, hw: 12, stride: 2, eye: '#9aff6a', // Patient Zero: a pale, wasted figure in a torn hospital gown, tubes and black veins all over
      extra(g, c, f, w, o, K) {
        rc(g, '#e8e8e0', c - 6, c - 14, 12, 28); rc(g, '#b8b8b0', c - 6, c - 14, 2, 28); rc(g, '#7a1a1a', c - 3, c - 6, 4, 6); rc(g, '#7a1a1a', c + 1, c + 3, 3, 5); // hospital gown with blood
        for (let i = 0; i < 6; i++) rc(g, '#1a2a1a', c - 8 + i * 3, c - 12 + (i % 3) * 8, 1, 6); // black veins
        rc(g, '#9aff6a', c - 9, c - 15, 2, 8); rc(g, '#9aff6a', c - 9, c + 8, 2, 7); // IV tubes torn out of the arms, glowing
        ell(g, '#a8b49a', c + 3, c, 9, 9); ell(g, '#8a967c', c + 3, c, 6, 6); rc(g, '#9aff6a', c + 9, c - 3, 2, 2); rc(g, '#9aff6a', c + 9, c + 2, 2, 2); rc(g, '#14201a', c + 9, c - 1, 2, 3);
      } },
    // ---------------- Pine Hollow: the forest taking over ----------------
    pine1: { size: 42, skin: '#5f8a3a', shirt: '#4a3a22', shade: '#32260f', hair: '#2e5a1e', boot: '#2a2014', tw: 20, th: 28, foot: 7, al: 12, at: 6, hw: 12, stride: 2, eye: '#ffb020', // Old Mossback
      extra(g, c, f, w, o, K) {
        [[-6, -8, 4], [-2, 6, 5], [-8, 2, 3], [2, -10, 3], [-5, 11, 3]].forEach(([x, y, r]) => { ell(g, '#6aa838', c + x, c + y, r, r); ell(g, '#8acf5a', c + x - 1, c + y - 1, r / 2, r / 2); });
        [[-9, -4], [-7, 8], [-10, 1]].forEach(([x, y]) => { rc(g, '#e8e0c0', c + x, c + y, 2, 3); ell(g, '#c0392b', c + x + 1, c + y - 1, 3, 2); rc(g, '#fff', c + x, c + y - 2, 1, 1); });
        [K.yT, K.yB].forEach((y, i) => { ln(g, '#3a2a18', K.hx - 2, y, K.hx + 3, y + (i ? 2 : -2), 1); ln(g, '#3a2a18', K.hx - 2, y, K.hx + 4, y, 1); });
        ln(g, '#3e2a18', c - 14, c - 6, c - 20, c - 9 + w, 2); ln(g, '#3e2a18', c - 14, c + 6, c - 20, c + 9 - w, 2); // roots trailing behind
        rc(g, '#6aa838', c + 1, c - o.hw / 2 - 1, 4, 2);
      } },
    pine2: { size: 46, skin: '#d6d0b8', shirt: '#5a4630', shade: '#3a2c1c', hair: '#5a4a30', boot: '#3a2c1c', tw: 12, th: 22, foot: 5, al: 15, at: 4, hw: 9, stride: 3, eye: '#7cff6a', // Hollow Stag
      extra(g, c, f, w, o, K) {
        for (let i = -4; i <= 4; i++) rc(g, '#efe8d2', c - 4, c + i * 2, 8, 1); // ribs
        rc(g, '#10281a', c - 3, c - 1, 4, 3);
        [-1, 1].forEach((s) => { const y = c + s * 4; ln(g, '#cbb78a', c + 4, y, c + 9, c + s * 12, 2); ln(g, '#cbb78a', c + 9, c + s * 12, c + 14, c + s * 17, 2); ln(g, '#cbb78a', c + 8, c + s * 10, c + 15, c + s * 10, 1); ln(g, '#cbb78a', c + 12, c + s * 15, c + 16, c + s * 13, 1); ln(g, '#cbb78a', c + 14, c + s * 17, c + 12, c + s * 21, 1); });
        rc(g, '#efe8d2', c + 6, c - 2, 4, 5); rc(g, '#1a1a14', c + 8, c - 2, 2, 1); rc(g, '#1a1a14', c + 8, c + 2, 2, 1);
      } },
    pine3: { size: 44, skin: '#c8a850', shirt: '#e0a418', shade: '#7a5a10', hair: '#2a1c0a', boot: '#2a1c0a', tw: 16, th: 22, foot: 5, al: 10, at: 5, hw: 10, stride: 1, eye: '#ff3030', // Hive Matron
      back(g, c, f, w) { const fl = f === 0 ? 8 : f === 1 ? 11 : 6; ell(g, 'rgba(215,230,245,0.8)', c - 4, c - 11, 8, fl * 0.7); ell(g, 'rgba(215,230,245,0.8)', c - 4, c + 11, 8, fl * 0.7); ell(g, 'rgba(255,255,255,0.5)', c - 6, c - 11, 4, fl * 0.4); ell(g, 'rgba(255,255,255,0.5)', c - 6, c + 11, 4, fl * 0.4); },
      extra(g, c, f, w) {
        [-8, -3, 2].forEach((x) => rc(g, '#2a1c0a', c + x, c - 11, 3, 22));
        [[-6, -4], [-2, 4], [-7, 5], [0, -6]].forEach(([x, y]) => { rc(g, '#a06a10', c + x, c + y, 3, 3); rc(g, '#ffe27a', c + x + 1, c + y, 1, 1); });
        ln(g, '#2a1c0a', c - 11, c, c - 15, c, 2); rc(g, '#d03030', c - 16, c - 1, 2, 2); // stinger
        ln(g, '#2a1c0a', c + 6, c - 6, c + 9, c - 9, 1); ln(g, '#2a1c0a', c + 6, c + 6, c + 9, c + 9, 1); // antennae
      } },
    pine4: { size: 52, skin: '#8a6038', shirt: '#5a3d22', shade: '#3a2812', hair: '#2a5a22', boot: '#2a1c10', tw: 24, th: 32, foot: 8, al: 14, at: 8, hw: 12, stride: 2, eye: '#ffb020', // The Heartwood
      extra(g, c, f, w, o, K) {
        for (let r = 9; r >= 3; r -= 3) { ell(g, r % 2 ? '#7a5430' : '#5a3d22', c - 4, c, r, r); }
        ell(g, '#8a1818', c - 3, c, 6, 6); ell(g, '#e04040', c - 3, c - 1, 4, 4 + (f === 1 ? 1 : 0)); rc(g, '#ffb0a0', c - 5, c - 3, 2, 2);
        [K.yT, K.yB].forEach((y, i) => { const s = i ? 1 : -1; ln(g, '#3e2a16', K.hx - 4, y, K.hx + 4, y + s * 3, 2); ln(g, '#3e2a16', K.hx - 4, y, K.hx + 6, y, 2); ell(g, '#3f8a34', K.hx + 7, y + s * 3, 4, 4); ell(g, '#66b84a', K.hx + 6, y + s * 3 - 1, 2, 2); ell(g, '#3f8a34', K.hx + 8, y, 3, 3); });
        [[-1, -1], [-1, 1], [0, -1.3], [0, 1.3]].forEach(([dx, dy]) => { ln(g, '#3e2a16', c - 6, c + dy * 12, c - 6 + dx * 10, c + dy * 18, 2); ell(g, '#3f8a34', c - 6 + dx * 11, c + dy * 19, 3, 3); });
        [[0, -7], [3, -5], [3, 5], [0, 7]].forEach(([x, y]) => ell(g, '#4f9a3a', c + 1 + x, c + y, 3, 3)); // leaf crown
      } },
    // ---------------- Ashbury: toxic town ----------------
    town1: { size: 42, skin: '#7aa832', shirt: '#5a6a40', shade: '#3e4a2a', hair: '#2e322a', boot: '#222', tw: 20, th: 26, foot: 6, al: 11, at: 6, hw: 11, stride: 2, eye: '#e8ff40', // Sludge Warden
      back(g, c, f, w) { ell(g, '#c8a41c', c - 10, c, 6, 8); rc(g, '#6a5010', c - 16, c - 1, 12, 2); rc(g, '#222', c - 12, c - 3, 3, 6); rc(g, '#ffe14d', c - 11, c - 2, 1, 3); },
      extra(g, c, f, w, o, K) {
        [[6, 9], [-6, 11], [-8, -9], [3, -11], [10, -9]].forEach(([x, y]) => { ell(g, '#4a8a20', c + x, c + y, 3, 3); rc(g, '#cfff60', c + x - 1, c + y - 1, 1, 1); });
        ln(g, '#9aa098', c - 2, c - 10, c + 6, c - 4, 1); ln(g, '#9aa098', c - 2, c + 10, c + 6, c + 4, 1);
        rc(g, '#6a7078', c - 1, c - o.hw / 2, 5, o.hw); rc(g, '#8a9098', c + 2, c - o.hw / 2 - 1, 3, o.hw + 2); // warden cap
        ell(g, '#5ec030', K.hx + 1, K.yT, 3, 3); ell(g, '#5ec030', K.hx + 1, K.yB, 3, 3);
      } },
    town2: { size: 46, skin: '#e0c224', shirt: '#c8a814', shade: '#8a7408', hair: '#8a7408', boot: '#222', tw: 24, th: 30, foot: 7, al: 12, at: 7, hw: 12, stride: 2, eye: '#5fe0ff', // Hazmat Hulk
      back(g, c) { ell(g, '#7a7e84', c - 12, c - 7, 4, 7); ell(g, '#b03030', c - 12, c + 7, 4, 7); rc(g, '#3a3a3a', c - 13, c - 9, 2, 16); },
      extra(g, c, f, w, o, K) {
        rc(g, '#6a5a0a', c - 3, c - 14, 1, 28); rc(g, '#2a2a2a', c - 8, c - 3, 4, 6);
        ell(g, '#101820', K.hx + 1, K.yT, 3, 3); ell(g, '#101820', K.hx + 1, K.yB, 3, 3);
        ell(g, '#e0c224', c + 2, c, 8, 8); ell(g, '#101820', c + 5, c, 5, 5); ln(g, '#5fe0ff', c + 3, c - 3, c + 7, c + 2, 1); rc(g, '#bde8f0', c + 4, c - 4, 2, 1); // helmet + cracked visor
        rc(g, '#a48a10', c + 4, c + 7, 6, 1);
      } },
    town3: { size: 40, skin: '#b8c0aa', shirt: '#5a8a6a', shade: '#3a5a4a', hair: '#2a2a22', boot: '#2a3a2a', tw: 9, th: 20, foot: 5, al: 16, at: 3, hw: 7, stride: 3, eye: '#e8ff40', // Rot Surgeon
      extra(g, c, f, w, o, K) {
        rc(g, '#e8e4d8', c - 3, c - 6, 7, 12); rc(g, '#a02828', c - 1, c - 4, 3, 5); rc(g, '#a02828', c + 1, c + 1, 2, 3); rc(g, '#a02828', c - 3, c + 3, 2, 2); // bloody apron
        rc(g, '#8ac0d8', c + 3, c - 3, 4, 6); rc(g, '#cfeaf2', c + 4, c - 2, 1, 4); // surgical mask
        rc(g, '#ffe14d', c, c - 5, 2, 2); // head lamp
        ln(g, '#9aa0a8', K.hx, K.yT, K.hx + 6, K.yT - 1, 1); ln(g, '#9aa0a8', K.hx + 6, K.yT - 1, K.hx + 8, K.yT + 3, 1); ln(g, '#9aa0a8', K.hx + 8, K.yT + 3, K.hx + 5, K.yT + 5, 1); // meat hook
        [-2, 0, 2].forEach((d) => ln(g, '#dfe6ea', K.hx, K.yB + d * 0.7, K.hx + 7, K.yB + d * 1.6, 1)); // scalpel fingers
        ln(g, '#9aa0a8', c - 8, c - 8, c - 8, c + 8, 1); [-5, 0, 5].forEach((y) => rc(g, '#cfd4d8', c - 10, c + y, 3, 1)); // bone saw on back
      } },
    town4: { size: 44, skin: '#d6d0c0', shirt: '#e4e0d4', shade: '#bdb7a6', hair: '#6a6458', boot: '#8a8478', tw: 20, th: 26, foot: 6, al: 11, at: 5, hw: 10, stride: 2, eye: '#a0ff30', // Patient Null
      extra(g, c, f, w, o, K) {
        ln(g, '#5a2a6a', c - 2, c - 12, c - 2, c + 12, 1);
        [[-6, -9, 6, -4], [-8, 8, 3, 5], [-3, -11, 2, -5], [0, 10, 8, 8]].forEach(([x1, y1, x2, y2]) => ln(g, '#7a2a9a', c + x1, c + y1, c + x2, c + y2, 1));
        [[-6, -5], [4, 4], [-8, 6], [5, -7]].forEach(([x, y]) => { ell(g, '#8a3aaa', c + x, c + y, 3, 3); rc(g, '#d8ff60', c + x, c + y, 1, 1); });
        rc(g, '#e8e8e8', K.hx - 2, K.yT - 2, 3, 4); rc(g, '#7a2a9a', K.hx - 2, K.yB - 2, 3, 3);
        ell(g, '#d6d0c0', c + 8, c + 7, 3, 3); // second small head budding out
      } },
    // ---------------- Ground Zero: burnt ruins ----------------
    waste1: { size: 48, skin: '#3a322c', shirt: '#2a2420', shade: '#14100c', hair: '#ff7a18', boot: '#1a1612', tw: 26, th: 32, foot: 8, al: 14, at: 8, hw: 12, stride: 2, eye: '#ffd040', // Cinder Colossus
      extra(g, c, f, w, o, K) {
        [[-10, -10, -2, 0], [-2, 0, 6, 9], [-8, 9, -1, 3], [-3, -12, 4, -4], [4, 2, 10, 7]].forEach(([x1, y1, x2, y2]) => { ln(g, '#ff6a10', c + x1, c + y1, c + x2, c + y2, 2); ln(g, '#ffc040', c + x1, c + y1, c + x2, c + y2, 1); });
        [K.yT, K.yB].forEach((y) => { ell(g, '#ff7a18', K.hx + 2, y, 5, 5); ell(g, '#ffc040', K.hx + 2, y, 3, 3); });
        [-4, -2, 0, 2, 4].forEach((d) => rc(g, f === 1 ? '#ffd040' : '#ff7a18', c + d, c - o.hw / 2 - 2 - Math.abs(d) / 2, 1, 3));
      } },
    waste2: { size: 38, skin: '#8a9a7a', shirt: '#4a5238', shade: '#26291a', hair: '#2a2a22', boot: '#2a3020', tw: 11, th: 18, foot: 5, al: 9, at: 3, hw: 7, stride: 3, eye: '#ff2a2a', // Blast Sapper
      back(g, c) { rc(g, '#34382a', c - 10, c - 6, 7, 12); rc(g, '#d04030', c - 9, c - 3, 5, 6); rc(g, '#fff', c - 8, c - 2, 1, 1); rc(g, '#ff2a2a', c - 6, c - 2, 2, 2); },
      extra(g, c, f, w, o, K) {
        [-5, -2, 1, 4].forEach((y) => { rc(g, '#c02828', c - 4, c + y - 1, 8, 2); rc(g, '#e8e0c0', c - 4, c + y - 1, 1, 2); });
        ln(g, '#e8c040', c - 5, c - 6, c + 3, c + 5, 1); ln(g, '#e8c040', c - 5, c + 6, c + 3, c - 5, 1);
        ell(g, '#2a2a22', c + 3, c, 4, 4); rc(g, '#9ad0e0', c + 4, c - 3, 2, 2); rc(g, '#9ad0e0', c + 4, c + 2, 2, 2); // gas mask + goggles
        ell(g, '#2a2a22', K.hx + 1, K.yB, 3, 3); rc(g, '#ff2a2a', K.hx + 1, K.yB - 1, 1, 1);
      } },
    waste3: { size: 44, skin: '#9a968c', shirt: '#7a766c', shade: '#52504a', hair: '#22201c', boot: '#3a3834', tw: 20, th: 26, foot: 6, al: 10, at: 4, hw: 10, stride: 1, eye: '#ff7a18', // Ashen Chaplain
      back(g, c, f) { for (let i = 0; i < 10; i++) { const a = i * 0.628 + f * 0.2; rc(g, i % 2 ? '#ff9a30' : '#ffd060', c + Math.cos(a) * 19, c + Math.sin(a) * 19, 2, 2); } },
      extra(g, c, f, w, o, K) {
        ell(g, '#6a665c', c - 1, c, o.hw / 2 + 3, o.hw / 2 + 3); ell(g, '#8a867c', c + 1, c, o.hw / 2 + 1, o.hw / 2 + 1); ell(g, '#16130f', c + 3, c, 3, 3); eyes2(g, '#ff7a18', c + 5, c); // hood
        ln(g, '#3a3834', c - 4, c - 8, c + 4, c + 8, 1); [0, 3, 6].forEach((d) => rc(g, '#d0b060', c - 3 + d, c - 6 + d * 1.4, 2, 2)); // rosary
        ln(g, '#777', K.hx, K.yB, K.hx + 4 + w * 2, K.yB + 8, 1); ell(g, '#5a4a3a', K.hx + 5 + w * 2, K.yB + 9, 4, 4); ell(g, '#ff7a18', K.hx + 5 + w * 2, K.yB + 9, 3, 3); ell(g, '#ffd060', K.hx + 5 + w * 2, K.yB + 9, 1, 1); // censer
      } },
    waste4: { size: 52, skin: '#6a645a', shirt: '#4a443c', shade: '#2a2620', hair: '#15121a', boot: '#1a1612', tw: 28, th: 36, foot: 8, al: 15, at: 9, hw: 13, stride: 2, eye: '#ff4a10', // The Crater King
      back(g, c, f, w) { ell(g, '#3a342e', c - 14, c, 8, 15); ln(g, '#2a2420', c - 10, c - 14, c - 22, c - 10 + w, 4); ln(g, '#2a2420', c - 10, c + 14, c - 22, c + 10 - w, 4); },
      extra(g, c, f, w, o, K) {
        ell(g, '#2a2620', c - 4, c, 9, 10); ell(g, '#ff5a10', c - 4, c, 7, 7); ell(g, '#ffa020', c - 5, c - 1, 5, 5); ell(g, '#fff0a0', c - 5, c - 1, 2, 2); // magma core
        [-1, 1].forEach((s) => { ell(g, '#7a746a', c + 1, c + s * 17, 8, 5); ell(g, '#3a342e', c + 3, c + s * 17, 5, 3); });
        [K.yT, K.yB].forEach((y) => { ell(g, '#ff7a18', K.hx + 2, y, 5, 5); ell(g, '#ffd060', K.hx + 2, y, 2, 2); });
        for (let i = -3; i <= 3; i++) ln(g, '#15121a', c + 3, c + i * 2.4, c - 1 - (3 - Math.abs(i)), c + i * 3.6, 2); // obsidian crown
      } },
    // ---------------- Sunset Farm ----------------
    farm1: { size: 46, skin: '#e0b090', shirt: '#d8b040', shade: '#a8842c', hair: '#6a4018', boot: '#4a3a2a', tw: 24, th: 26, foot: 7, al: 12, at: 6, hw: 10, stride: 2, eye: '#e03a2a', // Hay-Bale Hank
      extra(g, c, f, w, o, K) {
        [-7, 0, 7].forEach((d) => rc(g, '#8a6a20', c - 12, c + d - 1, 24, 1)); rc(g, '#8a6a20', c - 1, c - 13, 1, 26);
        rc(g, '#3a5a9a', c - 5, c - 13, 4, 26); rc(g, '#3a5a9a', c + 4, c - 13, 3, 26); rc(g, '#e8e8e8', c - 4, c - 5, 2, 2); rc(g, '#e8e8e8', c - 4, c + 4, 2, 2);
        [[-13, -9], [-13, 6], [-12, 10]].forEach(([x, y]) => ln(g, '#e8c860', c + x, c + y, c + x - 3, c + y + 2, 1));
        ell(g, '#e8d08a', c + 1, c, 11, 4); ell(g, '#c8a040', c + 1, c, 7, 7); ell(g, '#e8d08a', c + 1, c, 5, 5); rc(g, '#7a3a1a', c - 1, c - 1, 3, 2); // straw hat
        ln(g, '#6a4a2a', K.hx - 1, K.yB, K.hx + 12, K.yB, 2); [-3, 0, 3].forEach((d) => ln(g, '#c8ccd0', K.hx + 12, K.yB + d, K.hx + 17, K.yB + d, 1)); // pitchfork
      } },
    farm2: { size: 46, skin: '#c8a868', shirt: '#5a2a6a', shade: '#3a1a4a', hair: '#3a2a10', boot: '#3a2a1a', tw: 14, th: 22, foot: 5, al: 13, at: 4, hw: 10, stride: 2, eye: '#ff8a20', // Scarecrow King
      back(g, c) { ln(g, '#6a4a2a', c - 2, c - 21, c - 2, c + 21, 3); ell(g, '#e8c860', c - 2, c - 21, 3, 3); ell(g, '#e8c860', c - 2, c + 21, 3, 3); ln(g, '#e8c860', c - 2, c - 21, c - 5, c - 23, 1); ln(g, '#e8c860', c - 2, c + 21, c - 5, c + 23, 1); },
      extra(g, c, f, w, o, K) {
        [[-5, -6], [-3, 5], [-7, 1]].forEach(([x, y]) => { rc(g, '#d8b040', c + x, c + y, 3, 3); rc(g, '#8a6a20', c + x + 1, c + y + 1, 1, 1); });
        ln(g, '#4a3418', c + 2, c - 3, c + 5, c, 1); ln(g, '#4a3418', c + 5, c - 3, c + 2, c, 1); ln(g, '#4a3418', c + 2, c + 1, c + 5, c + 4, 1); ln(g, '#4a3418', c + 5, c + 1, c + 2, c + 4, 1); // stitched X eyes
        [-4, -2, 0, 2, 4].forEach((d) => ln(g, '#f0c020', c + 1 - Math.abs(d) / 2, c + d * 1.9, c - 2 - Math.abs(d) / 2, c + d * 2.6, 2)); // crown
        ell(g, '#18181c', c - 5, c - 9, 4, 3); rc(g, '#e8c040', c - 1, c - 9, 2, 1); // crow on shoulder
        [K.yT, K.yB].forEach((y) => ln(g, '#e8c860', K.hx, y, K.hx + 4, y - 1, 1));
      } },
    farm3: { size: 50, skin: '#c8788a', shirt: '#c0392b', shade: '#8a2418', hair: '#5a1a14', boot: '#1a1a1a', tw: 26, th: 32, foot: 8, al: 13, at: 6, hw: 10, stride: 2, eye: '#ffe14d', // Combine Harvester
      back(g, c) { rc(g, '#777', c - 12, c - 17, 2, 4); rc(g, '#aaa', c - 12, c - 20, 2, 3); [[-12, -18], [-12, 14], [6, -18], [6, 14]].forEach(([x, y]) => { rc(g, '#1a1a1a', c + x, c + y, 9, 5); rc(g, '#3a3a3a', c + x + 1, c + y, 2, 5); }); },
      extra(g, c, f, w, o, K) {
        rc(g, '#9ad0e0', c - 8, c - 8, 9, 16); rc(g, '#cfeaf2', c - 7, c - 7, 3, 5); rc(g, '#8a2418', c - 8, c - 1, 9, 2); // cab window
        rc(g, '#8a2418', K.hx + 3, c - 18, 4, 36);
        for (let i = 0; i < 4; i++) { const y = ((i * 9 + f * 3) % 36) - 18; rc(g, '#e8c040', K.hx + 7, c + y, 7, 3); rc(g, '#9a7a1a', K.hx + 11, c + y, 3, 3); } // spinning reel
        [[-6, 9], [4, -11]].forEach(([x, y]) => rc(g, '#d8909a', c + x, c + y, 3, 2));
      } },
    farm4: { size: 50, skin: '#8a98a4', shirt: '#6a7884', shade: '#4a5660', hair: '#2a3640', boot: '#2a2a2e', tw: 26, th: 34, foot: 8, al: 12, at: 8, hw: 13, stride: 2, eye: '#ff3030', // The Silo Beast
      extra(g, c, f, w, o, K) {
        [-12, -6, 0, 6, 12].forEach((d) => rc(g, '#4a5660', c - 12 + d, c - 16, 1, 32)); // ribs of the silo
        [11, 8, 5].forEach((r, i) => ell(g, i % 2 ? '#8a98a4' : '#5a6874', c - 5, c, r, r)); ell(g, '#3a4650', c - 5, c, 2, 2); // roof cone
        ell(g, '#2a0a0a', c + 4, c, 5, 8); ell(g, '#8a1a1a', c + 4, c, 3, 6); for (let i = -2; i <= 2; i++) rc(g, '#f0e8d0', c + 2, c + i * 3 - 1, 3, 2); // maw
        [[-10, -12], [-8, 13], [0, 15], [2, -16]].forEach(([x, y]) => { rc(g, '#e8b030', c + x, c + y, 3, 3); rc(g, '#f8d060', c + x, c + y, 1, 1); }); // spilled grain
        ell(g, '#18181c', c - 10, c - 14, 3, 2);
      } },
    // ---------------- Frostbite Yard ----------------
    frost1: { size: 46, skin: '#a8c8e0', shirt: '#e8f4fb', shade: '#8ab4d4', hair: '#6a8aa8', boot: '#6a98b8', tw: 24, th: 28, foot: 7, al: 13, at: 7, hw: 11, stride: 2, eye: '#10305a', // Icicle Brute
      extra(g, c, f, w, o, K) {
        for (let i = -4; i <= 4; i++) { const a = Math.PI + i * 0.32; ln(g, '#7ec8f0', c - 2 + Math.cos(a) * 10, c + Math.sin(a) * 12, c - 2 + Math.cos(a) * 19, c + Math.sin(a) * 21, 2); rc(g, '#e8fbff', c - 2 + Math.cos(a) * 18, c + Math.sin(a) * 20, 1, 1); }
        ell(g, '#8ab4d4', c - 6, c + 5, 5, 4); ell(g, '#bfe0f4', c - 2, c - 6, 4, 3);
        ln(g, '#5ab8f0', K.hx, K.yB, K.hx + 10, K.yB, 4); ln(g, '#e8fbff', K.hx, K.yB - 1, K.hx + 9, K.yB - 1, 1); // ice club
        [-3, 0, 3].forEach((d) => ln(g, '#7ec8f0', c - 1, c + d * 2, c - 4, c + d * 3, 2));
      } },
    frost2: { size: 40, skin: '#dce6ee', shirt: '#b8c8d6', shade: '#8aa0b4', hair: '#7a92a8', boot: '#5a6a7a', tw: 11, th: 17, foot: 5, al: 15, at: 3, hw: 8, stride: 3, eye: '#5ad0ff', // Blizzard Stalker
      back(g, c, f, w) { ln(g, 'rgba(255,255,255,0.7)', c - 12, c, c - 20, c + 2 * w, 3); ln(g, 'rgba(255,255,255,0.4)', c - 18, c + 2 * w, c - 24, c + 3 * w, 2); },
      extra(g, c, f, w, o, K) {
        ln(g, '#ff8aa0', c + 1, c - 4, c - 8, c - 2 - w, 3); ln(g, '#ff8aa0', c - 8, c - 2 - w, c - 14, c + 3 + w, 2); // scarf
        [-8, -4, 0, 4].forEach((d) => { ln(g, '#9ab4c8', c + d, c - 8, c + d - 2, c - 11, 1); ln(g, '#9ab4c8', c + d, c + 8, c + d - 2, c + 11, 1); }); // frost fur spikes
        [K.yT, K.yB].forEach((y) => { ln(g, '#f4f8fb', K.hx + 1, y, K.hx + 6, y - 1, 1); ln(g, '#f4f8fb', K.hx + 1, y, K.hx + 6, y + 1, 1); }); // claws
      } },
    frost3: { size: 44, skin: '#dff2fb', shirt: 'rgba(130,195,240,0.9)', shade: 'rgba(90,150,200,0.9)', hair: '#5a98c8', boot: 'rgba(0,0,0,0)', tw: 14, th: 22, foot: 1, al: 14, at: 4, hw: 9, stride: 1, eye: '#7ae0ff', // Frost Wraith
      back(g, c, f) { for (let i = 0; i < 5; i++) ell(g, 'rgba(160,215,245,' + (0.5 - i * 0.09) + ')', c - 6 - i * 3, c + Math.sin(i + f * 1.3) * 3, 8 - i, 8 - i * 1.2); },
      extra(g, c, f, w, o, K) {
        [[-6, -4], [-2, 5], [-8, 3]].forEach(([x, y]) => ln(g, '#e8fbff', c + x, c + y, c + x - 3, c + y + 3, 1));
        for (let i = -3; i <= 3; i++) ln(g, '#a8e8ff', c + 3, c + i * 2, c + 1 - Math.abs(i) / 2, c + i * 2.8, 2); // ice crown
        [K.yT, K.yB].forEach((y, i) => { const s = i ? 1 : -1; [-1, 0, 1].forEach((d) => ln(g, '#e8fbff', K.hx, y, K.hx + 6, y + s * 1 + d * 2, 1)); });
        rc(g, '#0a1a2e', c + 5, c - 1, 1, 3); // skull mouth
      } },
    frost4: { size: 54, skin: '#b8d8ec', shirt: '#8ab4d4', shade: '#5a8ab0', hair: '#4a7aa0', boot: '#5a8ab0', tw: 30, th: 38, foot: 9, al: 15, at: 10, hw: 13, stride: 2, eye: '#ffffff', // Permafrost Titan
      extra(g, c, f, w, o, K) {
        [[-12, -10, 9, 8], [-3, 2, 10, 9], [-12, 6, 8, 7], [2, -13, 8, 6]].forEach(([x, y, ww, h]) => { rc(g, '#dff0fa', c + x, c + y, ww, h); rc(g, '#a0c8e0', c + x, c + y + h - 2, ww, 2); });
        [[-8, -5], [-1, 6], [-11, 9]].forEach(([x, y]) => { ell(g, '#2a3a4a', c + x, c + y, 2, 3); rc(g, '#2a3a4a', c + x - 1, c + y + 2, 3, 3); }); // trapped survivors
        [[-1, -1], [-0.3, -1.4], [-1, 0.8], [-0.4, 1.4]].forEach(([dx, dy]) => ln(g, '#e8fbff', c - 10 + dx * 6, c + dy * 14, c - 10 + dx * 18, c + dy * 24, 3)); // spires
        [K.yT, K.yB].forEach((y) => { ell(g, '#cfe8f6', K.hx + 3, y, 6, 6); ell(g, '#e8fbff', K.hx + 2, y - 1, 3, 3); });
      } },
    // ---------------- The Undercity ----------------
    metro1: { size: 46, skin: '#4a5c30', shirt: '#3a4a26', shade: '#26321a', hair: '#2a3216', boot: '#26321a', tw: 16, th: 24, foot: 6, al: 12, at: 5, hw: 11, stride: 2, eye: '#e8d020', // Sewer Leech
      back(g, c, f) { [[-14, 6], [-19, 5], [-24, 4]].forEach(([x, r], i) => { const yy = Math.sin(i * 1.3 + f * 1.6) * 3; ell(g, i % 2 ? '#3a4a26' : '#46582e', c + x, c + yy, r, r + 1); }); },
      extra(g, c, f) {
        [-8, -3, 2].forEach((x) => { ln(g, '#26321a', c + x, c - 10, c + x + 1, c + 10, 1); ln(g, 'rgba(160,200,120,0.5)', c + x + 1, c - 9, c + x + 2, c - 4, 1); });
        [[-6, -7], [-9, 5], [2, 7]].forEach(([x, y]) => { rc(g, '#a05a4a', c + x, c + y, 3, 3); rc(g, '#d8a090', c + x, c + y, 1, 1); });
        ell(g, '#d87a8a', c + 6, c, 5, 5); ell(g, '#5a1a2a', c + 6, c, 3, 3); for (let i = 0; i < 8; i++) { const a = i * 0.785; rc(g, '#f4eed8', c + 6 + Math.cos(a) * 4, c + Math.sin(a) * 4, 1, 1); } // toothed sucker mouth
      } },
    metro2: { size: 44, skin: '#c0c0ce', shirt: '#3a3a44', shade: '#26262e', hair: '#1a1a22', boot: '#26262e', tw: 11, th: 20, foot: 5, al: 16, at: 3, hw: 12, stride: 3, eye: '#ffffff', // Tunnel Whisperer
      back(g, c, f, w) { for (let i = 0; i < 6; i++) ln(g, '#2a2a34', c - 2, c + (i - 2.5) * 3, c - 17 - i, c + (i - 2.5) * 5 + w * 2, 1); },
      extra(g, c, f, w, o, K) {
        [[3, -5], [6, -2], [2, 1], [5, 4], [8, -4], [7, 3]].forEach(([x, y]) => { rc(g, '#1a1a22', c + x, c + y, 2, 2); rc(g, '#e8e8f0', c + x, c + y, 1, 1); }); // many small mouths
        ln(g, '#666', K.hx - 2, K.yB, K.hx + 3, K.yB + 6, 1); ell(g, '#08080e', K.hx + 4, K.yB + 7, 4, 4); ell(g, 'rgba(120,150,255,0.6)', K.hx + 4, K.yB + 7, 5, 5); ell(g, '#08080e', K.hx + 4, K.yB + 7, 3, 3); // lantern of darkness
        [K.yT].forEach((y) => ln(g, '#c4c4d0', K.hx, y, K.hx + 6, y - 2, 1));
      } },
    metro3: { size: 48, skin: '#a87a2c', shirt: '#9a6a2a', shade: '#6a4a1a', hair: '#6a4a1a', boot: '#3a2a14', tw: 24, th: 30, foot: 7, al: 12, at: 7, hw: 12, stride: 2, eye: '#9ad8f0', // Flood Warden
      back(g, c) { ell(g, 'rgba(60,130,190,0.4)', c, c, 22, 20); ell(g, '#4a8a8a', c - 12, c - 7, 4, 7); ell(g, '#4a8a8a', c - 12, c + 7, 4, 7); rc(g, '#2a5a5a', c - 14, c - 12, 3, 24); },
      extra(g, c, f, w, o, K) {
        rc(g, '#6a4a1a', c - 3, c - 15, 2, 30); [-9, -4, 1, 6].forEach((d) => rc(g, '#6a4a1a', c - 10, c + d, 1, 1));
        ln(g, '#2a6a6a', c, c - 4, c - 8, c - 14, 2); ln(g, '#2a6a6a', c + 2, c + 4, c - 8, c + 13, 2); // hoses
        [[-6, 3], [-8, -6], [2, 9], [3, -10]].forEach(([x, y]) => { ell(g, '#d8d4c0', c + x, c + y, 2, 2); rc(g, '#8a8a78', c + x, c + y, 1, 1); }); // barnacles
        ell(g, '#a87a2c', c + 3, c, 8, 8); ell(g, '#c89a44', c + 2, c - 2, 5, 4); ell(g, '#2a5a70', c + 6, c, 4, 5); rc(g, '#9ad8f0', c + 6, c - 3, 2, 2); // diving helmet
        ln(g, '#8a8e92', K.hx, K.yT, K.hx + 12, K.yT, 3); ell(g, '#8a8e92', K.hx + 13, K.yT, 3, 4); rc(g, '#2a2e32', K.hx + 13, K.yT - 1, 3, 3); // wrench
      } },
    metro4: { size: 48, skin: '#d8d0c0', shirt: '#4a2e66', shade: '#2a1a3a', hair: '#5a5040', boot: '#2a1a3a', tw: 22, th: 30, foot: 7, al: 14, at: 4, hw: 10, stride: 2, eye: 'rgba(0,0,0,0)', // The Blind King
      back(g, c, f, w) { ell(g, '#3a2450', c - 14, c, 12, 12); ln(g, '#2a1a3a', c - 6, c - 12, c - 24, c - 9 + w, 5); ln(g, '#2a1a3a', c - 6, c + 12, c - 24, c + 9 - w, 5); [[-12, -6], [-18, 5], [-22, -2]].forEach(([x, y]) => rc(g, '#5a3a78', c + x, c + y, 4, 2)); },
      extra(g, c, f, w, o, K) {
        rc(g, '#d8b040', c - 6, c - 14, 12, 2); rc(g, '#d8b040', c - 6, c + 12, 12, 2); ln(g, '#6a4890', c - 2, c - 12, c + 1, c + 12, 1);
        ell(g, '#cfc6b6', c, c - 7, 3, 4); ell(g, '#cfc6b6', c, c + 7, 3, 4); // big ears
        rc(g, '#8a8070', c + 1, c - 4, 6, 8); rc(g, '#4a4036', c + 5, c - 4, 2, 8); // blindfold
        for (let i = -3; i <= 3; i++) ln(g, '#a08a30', c + 1, c + i * 2.2, c - 1 + (3 - Math.abs(i)) * 0.6, c + i * 3.2, 2); // rusted crown
        [K.yT, K.yB].forEach((y) => { [-1, 1].forEach((d) => ln(g, '#e8e0d0', K.hx, y, K.hx + 6, y + d * 2, 1)); rc(g, '#d8b040', K.hx - 2, y - 1, 2, 2); }); // clawed, ringed hands
      } },
  };
  // tiny helper used above: two eye dots
  function eyes2(g, col, x, y) { rc(g, col, x, y - 3, 2, 2); rc(g, col, x, y + 2, 2, 2); }

  // The small helper monsters keep simple shapes.
  const POD = (g, c) => { ell(g, '#2a5a2a', c, c, 6, 6); ell(g, '#5ab04a', c - 1, c - 1, 4, 4); ell(g, '#c8283a', c, c, 2, 2); rc(g, '#ff9aa0', c - 1, c - 1, 1, 1); ln(g, '#2a5a2a', c - 6, c, c - 9, c + 2, 1); ln(g, '#2a5a2a', c + 6, c, c + 9, c - 2, 1); };

  // Same body template as the normal zombies, so the bosses look like they belong in the game.
  function zombieFrame(mk, o, f) {
    const S = o.size, c = S / 2, d = [0, o.stride, -o.stride][f], a = f === 0 ? 0 : 1, w = [0, 1, -1][f];
    return mk(S, S, (g, p) => {
      const tx = c - Math.floor(o.tw / 2), ty = c - Math.floor(o.th / 2);
      const K = { yT: ty + 1 + o.at / 2, yB: ty + o.th - 1 - o.at / 2, hx: c + 1 + o.al + a, tx, ty };
      if (o.back) o.back(g, c, f, w, o, K);
      p(o.boot, c - 2 + d, ty - 1, o.foot, 3); p(o.boot, c - 2 - d, ty + o.th - 2, o.foot, 3);
      p(o.shirt, tx, ty, o.tw, o.th);
      p(o.shade, tx, ty, 2, o.th);
      p(o.skin, tx + 2, ty + Math.floor(o.th / 2) - 1, 2, 2);
      p(o.skin, c + 1, ty + 1, o.al + a, o.at);
      p(o.skin, c + 1, ty + o.th - 1 - o.at, o.al + a, o.at);
      p(o.skin, c + o.al + a, ty + 1, 2, o.at + 1);
      p(o.skin, c + o.al + a, ty + o.th - 2 - o.at, 2, o.at + 1);
      const hw = o.hw + 3, hx = c + 1 - hw / 2, hy = c - hw / 2;
      p(o.shade, hx - 1, hy + 1, hw + 2, hw - 2); p(o.shade, hx, hy - 1, hw, hw + 2); // dark rim so the head reads against the body
      p(o.skin, hx, hy + 1, hw, hw - 2); p(o.skin, hx + 1, hy, hw - 2, hw);
      p(o.hair, hx, hy + 1, Math.ceil(hw / 2), hw - 2);
      p(o.eye || '#ff2a2a', hx + hw - 1, hy + 1, 1, 1); p(o.eye || '#ff2a2a', hx + hw - 1, hy + hw - 2, 1, 1);
      p('#3a0d0d', hx + hw - 1, hy + Math.floor(hw / 2), 1, 1);
      if (o.extra) o.extra(g, c, f, w, o, K);
    });
  }

  const SIZE = { pod: 16 };
  Object.keys(DEF).forEach((k) => { SIZE[k] = DEF[k].size; });
  ZS.MapBossArt = { ell, ln, rc, DEF, SIZE, PAINT: Object.assign({ pod: 1 }, DEF) };

  function build() {
    const S = ZS.S;
    if (!S || !S.mk) return;
    const mk = S.mk;
    const flash = (src) => mk(src.width, src.height, (g) => { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(0, 0, src.width, src.height); });
    const tint = (src, col) => mk(src.width, src.height, (g) => { g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, src.width, src.height); });
    Object.keys(DEF).forEach((k) => { S.zombie[k] = [0, 1, 2].map((f) => zombieFrame(mk, DEF[k], f)); });
    S.zombie.pod = [0, 1, 2].map(() => mk(16, 16, (g) => POD(g, 8)));
    Object.keys(S.zombie).forEach((k) => { if (SIZE[k] && !S.zombieFlash[k]) { S.zombieFlash[k] = S.zombie[k].map(flash); S.corpse[k] = tint(S.zombie[k][0], 'rgba(30,0,0,0.45)'); } });
    // Scarecrow decoys look exactly like the king, so you have to pick the real one.
    S.zombie.decoy = S.zombie.farm2; S.zombieFlash.decoy = S.zombieFlash.farm2; S.corpse.decoy = S.corpse.farm2;
    // Patient Null's splinters are small copies of the boss.
    const half = (src) => mk(26, 26, (g) => { g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 26, 26); });
    S.zombie.nullling = S.zombie.town4.map(half); S.zombieFlash.nullling = S.zombie.nullling.map(flash); S.corpse.nullling = tint(S.zombie.nullling[0], 'rgba(30,0,0,0.45)');
  }
  ZS.MapBossArt.build = build;
  const orig = ZS.buildSprites;
  ZS.buildSprites = function () { orig.apply(this, arguments); build(); };
})();
