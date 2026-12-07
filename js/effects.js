/* Particles, blood decals, corpses and floating text. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const U = ZS.U;

  class Effects {
    constructor() { this.clear(); }

    clear() { this.parts = []; this.decals = []; this.texts = []; }

    add(p) { if (this.parts.length < 600) this.parts.push(p); }

    blood(x, y, angle, n, color) {
      for (let i = 0; i < n; i++) {
        const a = angle + U.rand(-0.7, 0.7), s = U.rand(20, 80);
        this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: U.rand(0.2, 0.5), max: 0.5, color, size: U.rand(1, 2.4), drag: 4 });
      }
      if (this.decals.length < 220 && Math.random() < 0.6) {
        this.decals.push({ kind: 'blood', x: x + U.rand(-3, 3), y: y + U.rand(-3, 3), r: U.rand(1, 2.5), color, life: 14 });
      }
    }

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

    corpse(z) {
      if (this.decals.length > 220) this.decals.shift();
      this.decals.push({ kind: 'corpse', type: z.type, x: z.x, y: z.y, angle: z.angle, life: 12 });
      this.burst(z.x, z.y, 10, '#5a8a2a');
      this.decals.push({ kind: 'blood', x: z.x, y: z.y, r: 4, color: '#3d6a1d', life: 14 });
    }

    text(x, y, str, color) {
      this.texts.push({ x, y, str, color: color || '#fff', life: 1 });
    }

    update(dt) {
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i];
        p.life -= dt;
        if (p.life <= 0) { this.parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k; p.vy *= k;
      }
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

    drawDecals(ctx, cx, cy, vw, vh) {
      for (let i = 0; i < this.decals.length; i++) {
        const d = this.decals[i];
        if (d.x < cx - 20 || d.x > cx + vw + 20 || d.y < cy - 20 || d.y > cy + vh + 20) continue;
        const a = Math.min(1, d.life / 4);
        ctx.globalAlpha = a * (d.kind === 'corpse' ? 0.85 : 0.7);
        if (d.kind === 'blood') {
          ctx.fillStyle = d.color;
          ctx.fillRect(Math.round(d.x - cx), Math.round(d.y - cy), Math.ceil(d.r), Math.ceil(d.r));
        } else {
          const spr = ZS.S.corpse[d.type];
          ctx.save();
          ctx.translate(Math.round(d.x - cx), Math.round(d.y - cy));
          ctx.rotate(d.angle);
          ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }

    drawParticles(ctx, cx, cy) {
      for (let i = 0; i < this.parts.length; i++) {
        const p = this.parts[i];
        ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.5);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - cx), Math.round(p.y - cy), Math.ceil(p.size), Math.ceil(p.size));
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
        ctx.fillStyle = '#000'; ctx.fillText(t.str, x + 1, y + 1);
        ctx.fillStyle = t.color; ctx.fillText(t.str, x, y);
      }
      ctx.globalAlpha = 1;
    }
  }

  ZS.Effects = Effects;
})();
