// Mark: portrait (40x44 pixel art, several expressions) and top-down in-game sprite.
/* Story mode character art (admin preview). Pixel-art portraits and top-down sprites drawn in code. */
window.MarkArt = (function () {
  const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w || 1, h || 1); };
  function ell(g, col, cx, cy, rx, ry, clip) {
    g.fillStyle = col;
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (clip && !clip(y)) continue;
      const k = 1 - ((y - cy) * (y - cy)) / (ry * ry); if (k < 0) continue;
      const h = Math.round(rx * Math.sqrt(k)); g.fillRect(Math.round(cx - h), y, h * 2, 1);
    }
  }
  const SKIN = '#e6b08c', SKIN_D = '#c98f6c', SKIN_DD = '#a8725a', HAIR = '#3b2a1f', HAIR_L = '#5a4030';

  function portrait(g, expr, nobg) {
    expr = expr || 'neutral';
    // sky behind (dusk, like the prologue street)
    const gr = g.createLinearGradient(0, 0, 0, 44); gr.addColorStop(0, '#5a6ab8'); gr.addColorStop(0.7, '#c88a6a'); gr.addColorStop(1, '#8a5a4a');
    if (!nobg) { g.fillStyle = gr; g.fillRect(0, 0, 40, 44);
    px(g, '#3a3a5a', 0, 30, 6, 14); px(g, '#3a3a5a', 34, 26, 6, 18); px(g, '#2a2a46', 2, 27, 3, 3); px(g, '#ffd870', 3, 33, 1, 1); px(g, '#ffd870', 36, 30, 1, 1); } // house silhouettes + lit windows
    // shoulders: red plaid flannel over a grey tee
    ell(g, '#8a2a2a', 20, 46, 17, 13); 
    for (let x = 4; x < 38; x += 4) px(g, '#5e1a1a', x, 34, 1, 10);
    for (let y = 35; y < 44; y += 4) px(g, '#5e1a1a', 4, y, 32, 1);
    for (let x = 6; x < 36; x += 8) px(g, '#b04040', x, 34, 1, 10);
    px(g, '#9a9aa4', 15, 34, 10, 10); px(g, '#7a7a86', 15, 34, 10, 1); // grey tee
    px(g, '#6a1c1c', 12, 33, 3, 6); px(g, '#6a1c1c', 25, 33, 3, 6); // collar
    // neck
    px(g, SKIN_D, 16, 29, 8, 6); px(g, SKIN_DD, 16, 33, 8, 2);
    // ears
    ell(g, SKIN_D, 9.5, 20, 1.6, 3); ell(g, SKIN_D, 30.5, 20, 1.6, 3);
    // head
    ell(g, SKIN, 20, 19.5, 10, 11.5);
    ell(g, SKIN_D, 20, 27, 8, 3.2, (y) => y >= 27); // jaw shade
    px(g, SKIN_D, 11, 22, 1, 5); px(g, SKIN_D, 28, 22, 1, 5);
    // hair: short, slightly messy
    ell(g, HAIR, 20, 11, 11, 7.5); px(g, HAIR, 9, 12, 3, 8); px(g, HAIR, 28, 12, 3, 8);
    ell(g, SKIN, 20, 17, 8.5, 4.4, (y) => y >= 13); // forehead cut-out
    [13, 15, 17, 19, 22, 24, 26].forEach((x, i) => px(g, HAIR, x, 13 + (i % 2), 2, 1 + (i % 3 === 0 ? 1 : 0)));
    px(g, HAIR_L, 15, 7, 6, 1); px(g, HAIR_L, 22, 8, 4, 1);
    // tired eyes + brows by expression
    const browY = expr === 'angry' ? 16 : expr === 'shock' ? 14 : 15;
    const brow = (x, inner) => { // inner = true for left brow's inner side (right edge)
      if (expr === 'angry') { px(g, HAIR, x, browY + (inner ? 1 : 0), 2, 1); px(g, HAIR, x + 2, browY + (inner ? 1 : 0) + (inner ? 0 : 0), 2, 1); px(g, HAIR, inner ? x + 3 : x - 1, browY + (inner ? 2 : -0), 1, 1); }
      else if (expr === 'grief') { px(g, HAIR, x, browY + (inner ? 0 : 1), 4, 1); px(g, HAIR, inner ? x + 3 : x, browY - 1 + (inner ? 0 : 1) , 1, 1); }
      else px(g, HAIR, x, browY, 4, 1);
    };
    brow(13, true); brow(23, false);
    const eyeY = expr === 'shock' ? 17 : 18;
    [[14, 0], [24, 1]].forEach(([x, r]) => {
      px(g, '#f4f0ea', x, eyeY, 4, expr === 'shock' ? 4 : 2); px(g, '#3a2a1e', x + (expr === 'angry' ? 1 : 1), eyeY, 2, expr === 'shock' ? 3 : 2); px(g, '#fff', x + 1, eyeY, 1, 1);
      if (expr === 'grief') px(g, '#6a8ac8', x + 1, eyeY + 3, 1, 1);
      px(g, SKIN_DD, x, eyeY + (expr === 'shock' ? 4 : 2), 4, 1); // eye bags
    });
    if (expr === 'grief') { px(g, '#8ab0e8', 15, 22, 1, 3); px(g, '#8ab0e8', 25, 22, 1, 4); px(g, '#c0d8ff', 15, 22, 1, 1); px(g, '#c0d8ff', 25, 22, 1, 1); }
    // nose
    px(g, SKIN_D, 19, 20, 2, 4); px(g, SKIN_DD, 18, 24, 4, 1); px(g, '#f0c4a4', 20, 20, 1, 2);
    // stubble
    for (let i = 0; i < 18; i++) { const a = 0.35 + (i / 18) * (Math.PI - 0.7), x = Math.round(20 + Math.cos(a) * 8.5), y = Math.round(26 + Math.sin(a) * 4); if (i % 2 === 0) px(g, '#9a7a68', x, y, 1, 1); }
    // mouth
    if (expr === 'neutral') { px(g, '#8a4a40', 17, 27, 6, 1); px(g, SKIN_DD, 17, 28, 6, 1); }
    else if (expr === 'grief') { px(g, '#8a4a40', 17, 27, 6, 1); px(g, '#8a4a40', 16, 28, 1, 1); px(g, '#8a4a40', 23, 28, 1, 1); px(g, SKIN_DD, 18, 29, 4, 1); }
    else if (expr === 'angry') { px(g, '#7a3a34', 17, 27, 6, 1); px(g, '#f4f0ea', 18, 28, 4, 1); px(g, '#7a3a34', 17, 29, 6, 1); px(g, '#7a3a34', 16, 28, 1, 1); px(g, '#7a3a34', 23, 28, 1, 1); }
    else if (expr === 'shock') { px(g, '#5a2a2a', 18, 27, 4, 4); px(g, '#f4f0ea', 18, 27, 4, 1); }
    else { px(g, '#8a4a40', 17, 27, 6, 1); px(g, '#8a4a40', 23, 26, 1, 1); } // 'smile' (wistful)
    if (expr === 'smile') px(g, '#8a4a40', 16, 26, 1, 1);
  }

  // top-down in-game sprite, facing right (same camera view as the zombies). 3 frames: stand, walk, walk.
  function topdown(g, f) {
    const S = 28, c = 14, w = [0, 1, -1][f];
    g.clearRect(0, 0, S, S);
    px(g, '#2a3a5a', c - 4 + w, 5, 6, 3); px(g, '#2a3a5a', c - 4 - w, 20, 6, 3); // jeans
    px(g, '#1e1e28', c + 1 + w, 5, 3, 3); px(g, '#1e1e28', c + 1 - w, 20, 3, 3); // shoes
    px(g, '#8a2a2a', c - 5, 8, 10, 12); px(g, '#6a1c1c', c - 5, 8, 2, 12); px(g, '#a83a3a', c - 1, 8, 1, 12); px(g, '#6a1c1c', c + 2, 8, 1, 12); px(g, '#6a1c1c', c - 5, 13, 10, 1); // plaid flannel
    px(g, '#8a2a2a', c + 1, 8, 5, 2); px(g, '#8a2a2a', c + 1, 18, 5, 2); // sleeves
    px(g, SKIN, c + 5, 9, 4, 2); px(g, SKIN, c + 5, 17, 4, 2); px(g, SKIN, c + 8, 9, 2, 3); px(g, SKIN, c + 8, 16, 2, 3); // arms + hands
    px(g, '#15151a', c + 9, 12, 7, 3); px(g, '#3a3a44', c + 10, 12, 6, 1); px(g, '#15151a', c + 9, 14, 2, 3); // pistol held two-handed
    ell(g, SKIN_D, c + 1, 14, 4.6, 5.6); // head from above
    ell(g, HAIR, c - 0.5, 14, 3.6, 5.2); px(g, HAIR, c + 2, 10, 2, 1); px(g, HAIR, c + 2, 18, 2, 1);
    px(g, HAIR_L, c - 2, 11, 2, 1); px(g, HAIR_L, c - 1, 15, 2, 1);
    px(g, SKIN, c + 3, 12, 2, 5); px(g, '#2a1a12', c + 4, 12, 1, 1); px(g, '#2a1a12', c + 4, 16, 1, 1); // brow line / eyes at the front
    px(g, SKIN_D, c + 6, 14, 1, 1); // nose
  }
  return { portrait, topdown };
})();
