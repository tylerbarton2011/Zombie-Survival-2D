/* Seasons: the look of the game follows the calendar (Winter Dec-Feb, Spring Mar-May, Summer Jun-Aug, Autumn Sep-Nov),
   with a Halloween week (24-31 Oct) and a Christmas week (20-27 Dec). Cosmetic only: no effect on gameplay, scores or leaderboards.
   Preview any of them with ?season=winter in the address (or the Sandbox panel). Turn it off in Settings. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const LOOK = {
    winter:    { name: 'Winter',    tint: [185, 205, 255, 0.10], edge: [215, 232, 255, 0.16], n: 90 },
    christmas: { name: 'Christmas', tint: [185, 205, 255, 0.10], edge: [255, 214, 200, 0.16], n: 150 },
    spring:    { name: 'Spring',    tint: [150, 205, 120, 0.05], edge: [190, 235, 160, 0.08], n: 26 },
    summer:    { name: 'Summer',    tint: [255, 185, 80, 0.09],  edge: [255, 225, 150, 0.14], n: 34 },
    autumn:    { name: 'Autumn',    tint: [225, 125, 40, 0.09],  edge: [200, 100, 30, 0.12],  n: 38 },
    halloween: { name: 'Halloween', tint: [110, 55, 150, 0.12],  edge: [255, 120, 30, 0.14],  n: 44 },
  };
  const ORDER = ['winter', 'spring', 'summer', 'autumn', 'halloween', 'christmas'];
  const detect = (d) => {
    const m = d.getMonth() + 1, day = d.getDate();
    if (m === 10 && day >= 24) return 'halloween';
    if (m === 12 && day >= 20 && day <= 27) return 'christmas';
    if (m === 12 || m <= 2) return 'winter';
    if (m <= 5) return 'spring';
    if (m <= 8) return 'summer';
    return 'autumn';
  };
  const fromUrl = (() => { try { const s = new URLSearchParams(location.search).get('season'); return LOOK[s] ? s : null; } catch (e) { return null; } })();
  const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? c[3] : a) + ')';
  const LEAF = ['#c8601e', '#a8401a', '#d89a2a', '#7a3a14'], HLEAF = ['#e8741a', '#8a3cb0', '#d89a2a', '#4a2a6a'];

  const Season = {
    LOOK, ORDER, detect,
    override: fromUrl, // set by the URL or the Sandbox panel
    // The active season id, or null when seasons are switched off in Settings.
    id() {
      if (ZS.Game && ZS.Game.story) return null; // no seasonal hats, tints or snow in story mode
      if (this.override) return this.override;
      if (ZS.Settings && ZS.Settings.v.season === false) return null;
      return detect(new Date());
    },
    name() { const i = this.id(); return i ? LOOK[i].name : ''; },

    // Screen-space tint + falling bits. Everything is a function of time (no stored state), so it costs very little.
    draw(ctx, vw, vh, t, k) {
      const id = this.id(); if (!id) return; const L = LOOK[id]; k = k || 1;
      ctx.fillStyle = rgba(L.tint); ctx.fillRect(0, 0, vw, vh);
      const g = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.45, vw / 2, vh / 2, Math.max(vw, vh) * 0.75);
      g.addColorStop(0, rgba(L.edge, 0)); g.addColorStop(1, rgba(L.edge)); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
      const n = ZS.Weather && ZS.Weather.shown ? 0 : L.n, V = ZS.View || { x: 0, y: 0 }, W = (v, m) => ((v % m) + m) % m;
      if (id === 'winter' || id === 'christmas') {
        ctx.fillStyle = 'rgba(245,250,255,0.85)';
        for (let i = 0; i < n; i++) {
          const sp = 14 + (i % 5) * 6, x = W(i * 97.3 + t * 7 + Math.sin(t * 0.8 + i) * 9 - V.x, vw + 12) - 6, y = W(i * 53.7 + t * sp - V.y, vh + 8) - 4;
          const s = (i % 4 === 0 ? 2 : 1) * k; ctx.fillRect(x | 0, y | 0, s, s);
        }
      } else if (id === 'spring') {
        const ph = t % 100, shower = !(ZS.Weather && ZS.Weather.shown) && ph < 26 ? Math.min(1, ph / 3, (26 - ph) / 3) : 0; // a shower for 26 s of every 100 s
        if (shower > 0) {
          ctx.strokeStyle = 'rgba(175,200,225,' + (0.4 * shower) + ')'; ctx.lineWidth = k; ctx.beginPath();
          for (let i = 0; i < 80; i++) { const sp = 170 + (i % 7) * 16, x = ((i * 97.3 + t * 30) % (vw + 30)) - 15, y = ((i * 53.7 + t * sp) % (vh + 16)) - 8; ctx.moveTo(x, y); ctx.lineTo(x - 1.5 * k, y + 5 * k); }
          ctx.stroke(); ctx.fillStyle = 'rgba(30,50,70,' + (0.07 * shower) + ')'; ctx.fillRect(0, 0, vw, vh);
        }
        for (let i = 0; i < n; i++) { // petals
          const x = W(i * 83.1 + t * 9 + Math.sin(t * 0.9 + i * 2) * 12 - V.x, vw + 12) - 6, y = W(i * 47.3 + t * (9 + (i % 4) * 3) - V.y, vh + 8) - 4;
          ctx.fillStyle = i % 3 === 0 ? '#f4c6d4' : i % 3 === 1 ? '#f8f0d8' : '#fff'; ctx.fillRect(x | 0, y | 0, 2 * k, 1 * k + 1);
        }
      } else if (id === 'summer') {
        const gl = ctx.createRadialGradient(vw * 0.9, vh * 0.05, 4, vw * 0.9, vh * 0.05, Math.max(vw, vh) * 0.6); gl.addColorStop(0, 'rgba(255,235,170,0.22)'); gl.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, vw, vh);
        for (let i = 0; i < n; i++) { // warm dust and pollen rising in the heat
          const x = W(i * 71.9 + Math.sin(t * 0.5 + i) * 14 - V.x, vw), y = W(-(i * 41.3 + t * (6 + (i % 4) * 3)) - V.y, vh);
          ctx.fillStyle = 'rgba(255,235,160,' + (0.25 + 0.3 * Math.abs(Math.sin(t * 1.3 + i))) + ')'; ctx.fillRect(x | 0, y | 0, k, k);
        }
      } else { // autumn / halloween: falling leaves
        const cols = id === 'halloween' ? HLEAF : LEAF;
        for (let i = 0; i < n; i++) {
          const x = W(i * 89.7 + t * 12 + Math.sin(t * 1.1 + i * 1.7) * 16 - V.x, vw + 16) - 8, y = W(i * 49.1 + t * (16 + (i % 5) * 4) - V.y, vh + 8) - 4;
          ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x | 0, y | 0, (2 + (i % 2)) * k, 2 * k - (i % 2 ? 1 : 0));
        }
      }
    },

    // A small seasonal hat or accessory on some zombies, drawn pixel by pixel on the head and turned with the zombie.
    accessory(ctx, z, x, y) {
      if (z.boss) return;
      if (ZS.Settings && ZS.Settings.v.hats === false) return;
      const id = this.id(); if (!id || (Math.imul(z.id | 0, 2654435761) >>> 0) % 3 !== 0) return;
      const R = Math.max(3, Math.round(z.radius * 0.5)), px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
      const disc = (c, cx, cy, r) => { ctx.fillStyle = c; for (let j = -r; j <= r; j++) { const hw = Math.round(Math.sqrt(r * r + 0.5 - j * j)); ctx.fillRect(cx - hw, cy + j, hw * 2 + 1, 1); } };
      ctx.save(); ctx.translate(x, y); ctx.rotate(z.angle); ctx.translate(1, 0); // origin = head centre, +x = facing
      if (id === 'winter') { // knitted beanie: stripe, ribbed cuff at the front, white bobble
        disc('#1f3a64', 0, 0, R + 1); disc('#3f6fb0', 0, 0, R); px('#e8eef8', -1, -R, 2, R * 2 + 1); px('#6a96d0', R - 1, -R + 1, 2, R * 2 - 1);
        for (let k = -R + 1; k < R; k += 2) px('#2a4c80', R - 1, k, 1, 1);
        disc('#cfd8e6', -1, 0, 2); px('#ffffff', -2, -1, 2, 2);
      } else if (id === 'christmas') { // Santa hat: red, thick white trim, pompom
        disc('#6a1010', 0, 0, R + 1); disc('#c42626', 0, 0, R); px('#e84a3a', -R + 1, -R + 1, 2, 2);
        for (let k = -R; k <= R; k++) px('#f4f4f4', R - 1, k, 2, 1); px('#d8d8d8', R - 1, -R, 1, 1); px('#d8d8d8', R - 1, R, 1, 1);
        disc('#f4f4f4', -R, R - 1, 2); px('#bbbbbb', -R + 1, R, 1, 1);
      } else if (id === 'halloween') { // pumpkin on the head: ridges, stem, a glowing carved face
        disc('#5a2a06', 0, 0, R + 1); disc('#e8741a', 0, 0, R); for (const k of [-2, 0, 2]) px('#b85a10', -R + 1, k, R * 2 - 1, 1);
        px('#2f5a1a', -1, -2, 2, 2); px('#4a8a2a', -1, -2, 1, 1);
        px('#ffd23a', R - 2, -2, 1, 1); px('#ffd23a', R - 2, 1, 1, 1); px('#ffd23a', R - 1, -1, 1, 3);
      } else if (id === 'spring') { // flower crown
        const n = R * 3 + 2;
        for (let k = 0; k < n; k++) { const a = (k / n) * 6.283, fx = Math.round(Math.cos(a) * (R + 0.5)), fy = Math.round(Math.sin(a) * (R + 0.5)); px(k % 3 === 0 ? '#3f8a34' : (k % 3 === 1 ? '#f08ab0' : '#f8f0ff'), fx - 1, fy - 1, 2, 2); }
        px('#f8d848', R, 0, 1, 1); px('#f8d848', -R - 1, 1, 1, 1); px('#f8d848', 0, -R - 1, 1, 1);
      } else if (id === 'summer') { // sunglasses
        px('#0c0c0a', R - 2, -R, 1, R * 2 + 1); px('#0c0c0a', R - 3, -R, 3, 1); px('#0c0c0a', R - 3, R, 3, 1);
        px('#15151a', R - 1, -R + 1, 2, R - 1); px('#15151a', R - 1, 1, 2, R - 1); px('#6ab0e8', R - 1, -R + 1, 1, 1); px('#6ab0e8', R - 1, 1, 1, 1);
        px('#0c0c0a', -1, -R, R - 2, 1); px('#0c0c0a', -1, R, R - 2, 1);
      } else if (id === 'autumn') { // maple leaf cap
        disc('#5a2a0a', 0, 0, R + 1); disc('#d0601a', 0, 0, R);
        px('#e8a02a', -2, -2, 5, 5); px('#c0301a', -1, -1, 3, 3); px('#e8a02a', -3, 0, 7, 1); px('#e8a02a', 0, -3, 1, 7); px('#4a2a0a', -R - 1, 0, 2, 1);
      }
      ctx.restore();
    },
  };
  ZS.Season = Season;
})();
