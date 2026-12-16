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
      const n = L.n;
      if (id === 'winter' || id === 'christmas') {
        ctx.fillStyle = 'rgba(245,250,255,0.85)';
        for (let i = 0; i < n; i++) {
          const sp = 14 + (i % 5) * 6, x = ((i * 97.3 + t * 7 + Math.sin(t * 0.8 + i) * 9) % (vw + 12) + vw + 12) % (vw + 12) - 6, y = (i * 53.7 + t * sp) % (vh + 8) - 4;
          const s = (i % 4 === 0 ? 2 : 1) * k; ctx.fillRect(x | 0, y | 0, s, s);
        }
      } else if (id === 'spring') {
        const ph = t % 100, shower = ph < 26 ? Math.min(1, ph / 3, (26 - ph) / 3) : 0; // a shower for 26 s of every 100 s
        if (shower > 0) {
          ctx.strokeStyle = 'rgba(175,200,225,' + (0.4 * shower) + ')'; ctx.lineWidth = k; ctx.beginPath();
          for (let i = 0; i < 80; i++) { const sp = 170 + (i % 7) * 16, x = ((i * 97.3 + t * 30) % (vw + 30)) - 15, y = ((i * 53.7 + t * sp) % (vh + 16)) - 8; ctx.moveTo(x, y); ctx.lineTo(x - 1.5 * k, y + 5 * k); }
          ctx.stroke(); ctx.fillStyle = 'rgba(30,50,70,' + (0.07 * shower) + ')'; ctx.fillRect(0, 0, vw, vh);
        }
        for (let i = 0; i < n; i++) { // petals
          const x = ((i * 83.1 + t * 9 + Math.sin(t * 0.9 + i * 2) * 12) % (vw + 12) + vw + 12) % (vw + 12) - 6, y = (i * 47.3 + t * (9 + (i % 4) * 3)) % (vh + 8) - 4;
          ctx.fillStyle = i % 3 === 0 ? '#f4c6d4' : i % 3 === 1 ? '#f8f0d8' : '#fff'; ctx.fillRect(x | 0, y | 0, 2 * k, 1 * k + 1);
        }
      } else if (id === 'summer') {
        const gl = ctx.createRadialGradient(vw * 0.9, vh * 0.05, 4, vw * 0.9, vh * 0.05, Math.max(vw, vh) * 0.6); gl.addColorStop(0, 'rgba(255,235,170,0.22)'); gl.addColorStop(1, 'rgba(255,235,170,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, vw, vh);
        for (let i = 0; i < n; i++) { // warm dust and pollen rising in the heat
          const x = (i * 71.9 + Math.sin(t * 0.5 + i) * 14 + vw * 4) % vw, y = vh - ((i * 41.3 + t * (6 + (i % 4) * 3)) % vh);
          ctx.fillStyle = 'rgba(255,235,160,' + (0.25 + 0.3 * Math.abs(Math.sin(t * 1.3 + i))) + ')'; ctx.fillRect(x | 0, y | 0, k, k);
        }
      } else { // autumn / halloween: falling leaves
        const cols = id === 'halloween' ? HLEAF : LEAF;
        for (let i = 0; i < n; i++) {
          const x = ((i * 89.7 + t * 12 + Math.sin(t * 1.1 + i * 1.7) * 16) % (vw + 16) + vw + 16) % (vw + 16) - 8, y = (i * 49.1 + t * (16 + (i % 5) * 4)) % (vh + 8) - 4;
          ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x | 0, y | 0, (2 + (i % 2)) * k, 2 * k - (i % 2 ? 1 : 0));
        }
      }
    },

    // A small seasonal hat or accessory on some zombies. x, y is the zombie's centre on screen.
    accessory(ctx, z, x, y) {
      if (z.boss) return;
      const id = this.id(); if (!id || (Math.imul(z.id | 0, 2654435761) >>> 0) % 3 !== 0) return;
      const r = Math.max(2.5, z.radius * 0.5);
      if (id === 'christmas') { ctx.fillStyle = '#b02020'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x - 1, y + r - 1, 3, 2); ctx.beginPath(); ctx.arc(x + 1, y + r + 1, 1.2, 0, 6.283); ctx.fill(); }
      else if (id === 'winter') { ctx.fillStyle = '#4a78b8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#e8eef8'; ctx.fillRect(x - 1, y - 1, 2, 2); }
      else if (id === 'halloween') { ctx.fillStyle = '#e8741a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#1a0e08'; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 1, y - 1, 1, 1); ctx.fillStyle = '#3a6a20'; ctx.fillRect(x - 1, y - r - 1, 2, 2); }
      else if (id === 'spring') { ctx.fillStyle = '#f08ab0'; for (let k = 0; k < 4; k++) ctx.fillRect(x + [-2, 1, -2, 1][k] + 1, y + [-2, -2, 1, 1][k], 2, 2); ctx.fillStyle = '#f8d848'; ctx.fillRect(x, y - 1, 2, 2); }
      else if (id === 'summer') { ctx.save(); ctx.translate(x, y); ctx.rotate(z.angle); ctx.fillStyle = '#10100c'; ctx.fillRect(r - 1, -r + 1, 2, 2); ctx.fillRect(r - 1, r - 3, 2, 2); ctx.fillRect(r - 1, -r + 2, 1, 2 * r - 4); ctx.restore(); }
      else if (id === 'autumn') { ctx.fillStyle = '#d0601a'; ctx.fillRect(x - 1, y - 2, 3, 3); ctx.fillStyle = '#a83a14'; ctx.fillRect(x, y - 1, 1, 2); }
    },
  };
  ZS.Season = Season;
})();
