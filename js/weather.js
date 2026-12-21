/* Weather for normal survival: from wave 2 some waves bring rain, fog or a thunderstorm. Looks and mood only, nothing changes
   damage or scores. (Base Defence has its own condition system in events.js.) The host rolls it; clients receive it in snapshots. */
(function () {
  const ZS = window.ZS, U = ZS.U;
  const W = {
    type: 'none', flash: 0, strikes: 0, seen: 0, lightIn: 6, override: null, ORDER: ['rain', 'storm', 'fog', 'none'],
    TEXT: { rain: 'Rain is coming down.', storm: 'A thunderstorm rolls in.', fog: 'A thick fog settles over the map.' },

    reset() { this.type = 'none'; this.flash = 0; this.strikes = 0; this.seen = 0; },
    roll(g, n) { // returns a short line for the wave banner, or ''
      if (g.mode === 'base' || g.sandbox || g.story) return '';
      this.type = 'none';
      if (n >= 2) { const r = Math.random(); this.type = r < 0.10 ? 'storm' : r < 0.30 ? 'rain' : r < 0.42 ? 'fog' : 'none'; }
      this.lightIn = U.rand(3, 7);
      return this.TEXT[this.type] || '';
    },
    now() { return this.override || this.type; },
    update(g, dt) {
      this.flash = Math.max(0, this.flash - dt * 2.2);
      if (g.mp && g.mp.role === 'client') return;
      if (this.now() === 'storm' && (g.waveState === 'active' || g.sandbox)) {
        this.lightIn -= dt;
        if (this.lightIn <= 0) { this.lightIn = U.rand(6, 14); this.strikes++; this.strike(g); }
      }
    },
    strike(g) { this.flash = 1; this.seen = this.strikes; setTimeout(() => ZS.Audio.play('slam'), 250 + Math.random() * 500); },
    pack() { return [this.type, this.strikes]; },
    applyNet(a) { if (!a) return; this.type = a[0]; if (a[1] !== this.seen) { this.seen = a[1]; this.strikes = a[1]; this.strike(ZS.Game); } },

    draw(ctx, vw, vh, t) {
      const k = this.now(); if (k === 'none') { if (this.flash > 0) this.drawFlash(ctx, vw, vh); return; }
      if (k === 'fog') {
        ctx.fillStyle = 'rgba(170,180,186,0.2)'; ctx.fillRect(0, 0, vw, vh);
        for (let i = 0; i < 7; i++) {
          const x = ((i * 173 + t * (6 + i * 2)) % (vw + 260)) - 130, y = (i * 61) % vh, r = 70 + (i % 3) * 30;
          const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(205,212,216,0.22)'); g.addColorStop(1, 'rgba(205,212,216,0)');
          ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
        const v = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.25, vw / 2, vh / 2, vh * 0.85); v.addColorStop(0, 'rgba(150,160,166,0)'); v.addColorStop(1, 'rgba(150,160,166,0.35)'); ctx.fillStyle = v; ctx.fillRect(0, 0, vw, vh);
        return;
      }
      const storm = k === 'storm', n = storm ? 220 : 110;
      ctx.fillStyle = 'rgba(10,18,36,' + (storm ? 0.2 : 0.09) + ')'; ctx.fillRect(0, 0, vw, vh);
      ctx.strokeStyle = 'rgba(175,195,225,0.42)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const sp = 210 + (i % 7) * 20, x = ((i * 97.3 + t * (storm ? 70 : 40)) % (vw + 40)) - 20, y = ((i * 53.7 + t * sp) % (vh + 20)) - 10;
        ctx.moveTo(x, y); ctx.lineTo(x - (storm ? 3 : 2), y + 6);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,215,240,0.35)'; // splashes
      for (let i = 0; i < n / 3; i++) { const ph = (t * 3 + i * 0.37) % 1, x = (i * 131.7) % vw, y = (i * 79.3 + Math.floor(t * 3 + i * 0.37) * 53) % vh; if (ph < 0.4) { const r = 1 + Math.floor(ph * 6); ctx.fillRect(Math.round(x - r), Math.round(y), r * 2, 1); } }
      if (this.flash > 0) this.drawFlash(ctx, vw, vh);
    },
    drawFlash(ctx, vw, vh) { ctx.fillStyle = 'rgba(235,240,255,' + (this.flash * (ZS.Settings && ZS.Settings.v.calm ? 0.08 : 0.5)) + ')'; ctx.fillRect(0, 0, vw, vh); },
  };
  ZS.Weather = W;
})();
