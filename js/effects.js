/* Particles, gore, persistent blood layer, corpses, rings and floating text. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const U = ZS.U, C = ZS.CFG;

  const BLOOD = ['#8a1212', '#a01818', '#6e0e0e', '#b82020', '#5a0a0a'];
  const ACID = ['#5aa81e', '#7ac82e', '#3e8a14', '#9ae040', '#2f6e10'];
  const FLESH = ['#a83232', '#7a1a1a', '#d89090', '#e8e0c8', '#7ea65a'];

  class Effects {
    constructor() {
      // Permanent blood layer covering the whole map; stains stay for the run.
      this.layer = document.createElement('canvas');
      this.layer.width = C.MAP_W; this.layer.height = C.MAP_H;
      this.lg = this.layer.getContext('2d');
      this.clear();
    }

    clear() {
      this.parts = []; this.decals = []; this.texts = []; this.pools = []; this.rings = []; this.teles = []; this.shocks = [];
      this.lg.clearRect(0, 0, this.layer.width, this.layer.height);
      this.dripT = 0;
    }

    add(p) { if (this.parts.length < 900) this.parts.push(p); }

    // ---------- Persistent stains ----------
    splat(x, y, size, angle, pal) {
      pal = pal || BLOOD;
      const g = this.lg, n = Math.round(size * 5 + 4);
      for (let i = 0; i < n; i++) {
        let a, d;
        if (angle !== null && angle !== undefined && Math.random() < 0.6) { a = angle + U.rand(-0.5, 0.5); d = Math.random() * size * 2.4; }
        else { a = U.rand(0, 6.283); d = Math.random() * size; }
        g.fillStyle = pal[Math.floor(Math.random() * pal.length)];
        const s = Math.random() < 0.25 ? 2 : 1;
        g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), s, s);
      }
      const r = Math.max(1, Math.round(size * 0.45));
      g.fillStyle = pal[1];
      for (let yy = -r; yy <= r; yy++) {
        const half = Math.round(Math.sqrt(r * r - yy * yy));
        g.fillRect(Math.round(x) - half, Math.round(y) + yy, half * 2 + 1, 1);
      }
    }

    pool(x, y, max, pal) { this.pools.push({ x, y, r: 1, max, pal: pal || BLOOD, t: 0 }); }

    scorch(x, y, r) {
      const g = this.lg;
      g.fillStyle = 'rgba(10,8,8,0.55)';
      for (let yy = -r; yy <= r; yy++) {
        const half = Math.round(Math.sqrt(r * r - yy * yy) * (0.8 + Math.random() * 0.2));
        g.fillRect(Math.round(x) - half, Math.round(y) + yy, half * 2 + 1, 1);
      }
    }

    // ---------- Blood ----------
    // Spray in a direction, with ground splatter. kind: 'blood' | 'acid'
    blood(x, y, angle, n, kind) {
      const pal = kind === 'acid' || kind === '#5a8a2a' ? ACID : BLOOD;
      // Exit spray: a tight fan of droplets in the direction the shot was travelling, some of which land as streaks.
      for (let i = 0; i < n * 2; i++) {
        const a = angle + U.rand(-0.45, 0.45), s = U.rand(35, 150);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.25, 0.65), max: 0.65, color: pal[Math.floor(Math.random() * 4)], size: U.rand(1, 2.6), drag: 3.2, drop: true, pal, streak: Math.random() < 0.4 ? a : null });
      }
      // A little spatter back towards the shooter.
      for (let i = 0; i < Math.ceil(n / 2); i++) {
        const a = angle + Math.PI + U.rand(-0.7, 0.7), s = U.rand(15, 50);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.15, 0.35), max: 0.35, color: pal[Math.floor(Math.random() * 4)], size: U.rand(1, 1.8), drag: 4, drop: true, pal });
      }
      this.streak(x, y, angle, 6 + n * 3, n, pal);
    }

    // A line of splashes on the ground running the way the blood was thrown.
    streak(x, y, angle, len, n, pal) {
      const steps = Math.max(2, Math.round(len / 7));
      for (let k = 1; k <= steps; k++) {
        const d = (k / steps) * len * U.rand(0.7, 1.0), j = U.rand(-2.5, 2.5) * (k / steps);
        this.splat(x + Math.cos(angle) * d - Math.sin(angle) * j, y + Math.sin(angle) * d + Math.cos(angle) * j, Math.max(0.5, (1.5 + n * 0.3) * (1 - k / (steps + 1))), angle, pal);
      }
    }

    gibs(x, y, n, power, angle) {
      for (let i = 0; i < n; i++) {
        const a = angle === null || angle === undefined ? U.rand(0, 6.283) : angle + U.rand(-1.2, 1.2);
        const s = U.rand(power * 0.4, power);
        this.add({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.5, 1.0), max: 1.0,
          color: FLESH[Math.floor(Math.random() * FLESH.length)], size: Math.random() < 0.4 ? 3 : 2,
          drag: 2.6, gib: true, trailT: 0,
        });
      }
    }

    // Death gore. big = overkill / explosion: bursts into pieces with no corpse.
    goreBurst(x, y, angle, big, kind) {
      const pal = kind === 'acid' ? ACID : BLOOD, dir = angle !== null && angle !== undefined;
      const n = big ? 36 : 16;
      for (let i = 0; i < n; i++) {
        // Most of the blood goes the way the killing blow was travelling; a little drops straight down.
        const fwd = dir && Math.random() < (big ? 0.55 : 0.75);
        const a = fwd ? angle + U.rand(-0.55, 0.55) : U.rand(0, 6.283);
        const s = fwd ? U.rand(60, big ? 260 : 230) : U.rand(15, big ? 110 : 60);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.3, 0.8), max: 0.8, color: pal[Math.floor(Math.random() * 4)], size: U.rand(1, 3), drag: 3, drop: true, pal, streak: fwd && Math.random() < 0.5 ? a : null });
      }
      this.gibs(x, y, big ? U.randInt(10, 15) : U.randInt(3, 6), big ? 170 : 110, big ? null : angle);
      this.splat(x, y, big ? 9 : 5, null, pal);
      if (dir) { // long streaks thrown out behind the death
        const k = big ? 4 : 3;
        for (let i = 0; i < k; i++) this.streak(x, y, angle + U.rand(-0.35, 0.35), U.rand(30, big ? 85 : 64), 4, pal);
      }
      for (let i = 0; i < (big ? 6 : 3); i++) {
        const a = U.rand(0, 6.283), d = U.rand(4, big ? 20 : 12);
        this.splat(x + Math.cos(a) * d, y + Math.sin(a) * d, U.rand(2, big ? 5 : 3.5), a, pal);
      }
      this.pool(x, y, big ? 11 : 7, pal);
      if (big) this.pool(x + U.rand(-8, 8), y + U.rand(-8, 8), 6, pal);
    }

    acidPool(x, y, r) { this.pool(x, y, r, ACID); this.splat(x, y, 2.5, null, ACID); }

    drip(x, y) { this.splat(x + U.rand(-2, 2), y + U.rand(-2, 2), 0.8, null, BLOOD); }

    // ---------- Misc particles ----------
    spark(x, y, dx, dy, n, color) {
      for (let i = 0; i < n; i++) {
        const a = Math.atan2(dy, dx) + U.rand(-0.5, 0.5), s = U.rand(40, 110);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.05, 0.15), max: 0.15, color, size: 1, drag: 6 });
      }
    }

    casing(x, y, angle) {
      const a = angle + Math.PI / 2 + U.rand(-0.3, 0.3), s = U.rand(25, 50);
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5, max: 0.5, color: '#d9b34a', size: 1, drag: 5 });
    }

    burst(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = U.rand(0, 6.283), s = U.rand(20, 90);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.2, 0.6), max: 0.6, color, size: U.rand(1, 2.5), drag: 3 });
      }
    }

    dust(x, y, n) {
      for (let i = 0; i < n; i++) {
        const a = U.rand(0, 6.283), s = U.rand(40, 110);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.3, 0.6), max: 0.6, color: Math.random() < 0.5 ? '#b8a07a' : '#8a7858', size: U.rand(1.5, 3), drag: 4 });
      }
    }

    explosion(x, y, r) {
      this.rings.push({ x, y, max: r, t: 0, dur: 0.35, color: '#ffd070', fill: true });
      this.rings.push({ x, y, max: r * 1.25, t: 0, dur: 0.5, color: '#ff8030', fill: false });
      const cols = ['#fff2a0', '#ffc040', '#ff8020', '#d04010'];
      for (let i = 0; i < 46; i++) {
        const a = U.rand(0, 6.283), s = U.rand(30, 170);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.25, 0.7), max: 0.7, color: cols[Math.floor(Math.random() * 4)], size: U.rand(1.5, 3.5), drag: 3.5 });
      }
      for (let i = 0; i < 18; i++) {
        const a = U.rand(0, 6.283), s = U.rand(10, 55);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.6, 1.2), max: 1.2, color: Math.random() < 0.5 ? '#3a3a3a' : '#555', size: U.rand(2, 4), drag: 1.8 });
      }
      this.scorch(x, y, Math.round(r * 0.7));
    }

    // Boss attack warnings and shockwaves (visual only; damage is done by the host in Game.updateShocks).
    tele(x, y, r, dur, color) { this.teles.push({ x, y, r, t: 0, dur, color: color || '#ff2a2a' }); }
    teleCone(x, y, angle, len, half, dur) { const e = { x, y, angle, len, half, t: 0, dur, cone: true, color: '#ff9a2a' }; this.teles.push(e); return e; }
    teleLine(x, y, angle, len, dur) { this.teles.push({ x, y, angle, len, t: 0, dur, line: true, color: '#ff2a2a' }); }
    shock(x, y, max, speed, color) { this.shocks.push({ x, y, max, sp: speed, t: 0, color: color || '#ffe0a0' }); }

    ring(x, y, max, color) { this.rings.push({ x, y, max, t: 0, dur: 0.4, color, fill: false }); }

    corpse(z) {
      if (this.decals.length > 80) this.decals.shift();
      this.decals.push({ kind: 'corpse', type: z.type, x: z.x, y: z.y, angle: z.angle, life: 14 });
    }

    text(x, y, str, color) { this.texts.push({ x, y, str, color: color || '#fff', life: 1 }); }
    // Floating damage number. Hits on the same target within a moment are added together (shotgun pellets, flames).
    dmgNum(x, y, amount, zid) {
      const v = Math.round(amount); if (v < 1) return;
      for (let i = this.texts.length - 1; i >= 0 && i > this.texts.length - 14; i--) { const t = this.texts[i]; if (t.zid === zid && zid != null && t.life > 0.62) { t.val += v; t.str = '' + t.val; t.life = 0.75; t.size = t.val >= 60 ? 11 : t.val >= 25 ? 9 : 8; t.color = t.val >= 60 ? '#ff7a3a' : t.val >= 25 ? '#ffd870' : '#f0ead0'; return; } }
      if (this.texts.length > 80) return;
      this.texts.push({ x: x + (Math.random() - 0.5) * 8, y: y - 6, str: '' + v, val: v, zid, life: 0.75, size: v >= 60 ? 11 : v >= 25 ? 9 : 8, color: v >= 60 ? '#ff7a3a' : v >= 25 ? '#ffd870' : '#f0ead0' });
    }

    // ---------- Update ----------
    update(dt) {
      const g = this.lg;
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i];
        p.life -= dt;
        if (p.life <= 0) {
          if (p.gib) { g.fillStyle = p.color; g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); this.splat(p.x, p.y, 1.8, null, BLOOD); }
          else if (p.streak !== null && p.streak !== undefined) { this.splat(p.x, p.y, 0.9, p.streak, p.pal); }
          else if (p.drop && Math.random() < 0.5) { g.fillStyle = p.pal[Math.floor(Math.random() * 3)]; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
          this.parts.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k; p.vy *= k;
        if (p.gib) {
          p.trailT += dt;
          if (p.trailT > 0.045) { p.trailT = 0; g.fillStyle = BLOOD[Math.floor(Math.random() * 3)]; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
        }
      }
      for (let i = this.pools.length - 1; i >= 0; i--) {
        const p = this.pools[i];
        p.t += dt;
        if (p.r < p.max) {
          p.r = Math.min(p.max, p.r + dt * 9);
          const r = Math.round(p.r), px = Math.round(p.x), py = Math.round(p.y);
          for (let layer = 0; layer < 2; layer++) {
            const rr = layer === 0 ? r : Math.max(1, r - 2);
            g.fillStyle = p.pal[layer === 0 ? 1 : 2];
            for (let yy = -rr; yy <= rr; yy++) {
              const half = Math.round(Math.sqrt(rr * rr - yy * yy) * (layer === 0 ? 0.85 + Math.random() * 0.25 : 1));
              g.fillRect(px - half, py + yy, half * 2 + 1, 1);
            }
          }
        } else this.pools.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        this.rings[i].t += dt;
        if (this.rings[i].t >= this.rings[i].dur) this.rings.splice(i, 1);
      }
      for (let i = this.teles.length - 1; i >= 0; i--) { this.teles[i].t += dt; if (this.teles[i].t >= this.teles[i].dur) this.teles.splice(i, 1); }
      for (let i = this.shocks.length - 1; i >= 0; i--) { this.shocks[i].t += dt; if (this.shocks[i].sp * this.shocks[i].t >= this.shocks[i].max + 12) this.shocks.splice(i, 1); }
      for (let i = this.decals.length - 1; i >= 0; i--) {
        this.decals[i].life -= dt;
        if (this.decals[i].life <= 0) this.decals.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.life -= dt; t.y -= 14 * dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    }

    // ---------- Drawing ----------
    drawBloodLayer(ctx, cx, cy, vw, vh) {
      ctx.drawImage(this.layer, cx, cy, vw, vh, 0, 0, vw, vh);
    }

    drawDecals(ctx, cx, cy, vw, vh) {
      for (let i = 0; i < this.decals.length; i++) {
        const d = this.decals[i];
        if (d.x < cx - 24 || d.x > cx + vw + 24 || d.y < cy - 24 || d.y > cy + vh + 24) continue;
        ctx.globalAlpha = Math.min(1, d.life / 4) * 0.9;
        const spr = ZS.S.corpse[d.type];
        ctx.save();
        ctx.translate(Math.round(d.x - cx), Math.round(d.y - cy));
        ctx.rotate(d.angle);
        ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    drawParticles(ctx, cx, cy) {
      for (let i = 0; i < this.parts.length; i++) {
        const p = this.parts[i];
        ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.5);
        ctx.fillStyle = p.color;
        const s = Math.ceil(p.size);
        ctx.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), s, s);
      }
      ctx.globalAlpha = 1;
    }

    drawRings(ctx, cx, cy) {
      for (let i = 0; i < this.rings.length; i++) {
        const r = this.rings[i], k = r.t / r.dur;
        const rad = r.max * (0.25 + 0.75 * Math.sqrt(k));
        ctx.globalAlpha = (1 - k) * (r.fill ? 0.55 : 0.8);
        ctx.beginPath();
        ctx.arc(Math.round(r.x - cx), Math.round(r.y - cy), rad, 0, 6.283);
        if (r.fill) { ctx.fillStyle = r.color; ctx.fill(); }
        else { ctx.strokeStyle = r.color; ctx.lineWidth = 2; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < this.teles.length; i++) {
        const e = this.teles[i], k = e.t / e.dur, pulse = 0.5 + 0.5 * Math.sin(e.t * 16);
        const x = Math.round(e.x - cx), y = Math.round(e.y - cy);
        if (e.cone) { // an orange fan of flame: clearly not the red line of a dash
          ctx.save(); ctx.translate(x, y); ctx.rotate(e.angle);
          ctx.fillStyle = 'rgba(255,140,30,' + (0.12 + 0.16 * pulse) + ')'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, e.len, -e.half, e.half); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,200,80,' + (0.18 + 0.2 * k) + ')'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, e.len * k, -e.half, e.half); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,170,60,' + (0.6 + 0.35 * pulse) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-e.half) * e.len, Math.sin(-e.half) * e.len); ctx.arc(0, 0, e.len, -e.half, e.half); ctx.lineTo(0, 0); ctx.stroke();
          ctx.restore();
        } else if (e.line) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(e.angle);
          ctx.fillStyle = 'rgba(255,40,40,' + (0.12 + 0.2 * pulse) + ')'; ctx.fillRect(0, -7, e.len, 14);
          ctx.fillStyle = 'rgba(255,90,60,' + (0.5 + 0.4 * pulse) + ')'; ctx.fillRect(0, -7, e.len, 1); ctx.fillRect(0, 6, e.len, 1);
          ctx.restore();
        } else {
          ctx.fillStyle = 'rgba(255,40,40,' + (0.06 + 0.1 * pulse + 0.08 * k) + ')';
          ctx.beginPath(); ctx.arc(x, y, e.r, 0, 6.283); ctx.fill();
          ctx.strokeStyle = 'rgba(255,90,60,' + (0.55 + 0.4 * pulse) + ')'; ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(x, y, e.r, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(255,200,120,0.8)'; ctx.beginPath(); ctx.arc(x, y, e.r * k, 0, 6.283); ctx.stroke();
        }
      }
      for (let i = 0; i < this.shocks.length; i++) {
        const e = this.shocks[i], rad = e.sp * e.t, fade = Math.max(0, 1 - rad / (e.max + 12));
        const x = Math.round(e.x - cx), y = Math.round(e.y - cy);
        ctx.globalAlpha = 0.18 * fade; ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.fill();
        ctx.globalAlpha = 0.5 + 0.5 * fade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, Math.max(0, rad - 3), 0, 6.283); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    drawTexts(ctx, cx, cy) {
      ctx.font = 'bold 8px "Courier New", monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i < this.texts.length; i++) {
        const t = this.texts[i];
        ctx.globalAlpha = Math.min(1, t.life * 2);
        const x = Math.round(t.x - cx), y = Math.round(t.y - cy);
        if (t.size) ctx.font = 'bold ' + t.size + 'px "Courier New", monospace';
        ctx.fillStyle = '#000'; ctx.fillText(t.str, x + 1, y + 1);
        ctx.fillStyle = t.color; ctx.fillText(t.str, x, y);
        if (t.size) ctx.font = 'bold 8px "Courier New", monospace';
      }
      ctx.globalAlpha = 1;
    }
  }

  ZS.Effects = Effects;
})();
