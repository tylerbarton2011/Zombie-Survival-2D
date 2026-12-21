/* WAVE EVENTS (solo Survival only): from wave 3 some waves bring a random event.
   Meteor shower: meteors rain down (warning rings first), blasting zombies and dropping coins. Hurts you too if you stand in a ring.
   Supply drop: a crate lands near you full of ammo, health and coins.
   Blood moon: red night, zombies are faster but drop more coins.
   Not used in Daily, co-op, Sandbox or Base Defence (they stay identical for everyone). */
(function () {
  'use strict';
  const ZS = window.ZS, C = ZS.CFG, U = ZS.U;
  const NAMES = { meteor: 'METEOR SHOWER', supply: 'SUPPLY DROP', moon: 'BLOOD MOON' };
  const TEXT = { meteor: 'Meteors are falling. Stay out of the red rings!', supply: 'A supply crate is dropping nearby.', moon: 'Zombies are faster, but they drop more coins.' };
  const E = {
    NAMES, TEXT, cur: null, t: 0, next: 0, meteors: [], craters: [], crate: null, mod: null,
    enabled(g) { return g.mode !== 'base' && !g.sandbox && !g.story && !g.daily && !g.mp; },
    reset(g) { if (this.mod) { g.mods.speed /= this.mod.speed; g.mods.coins /= this.mod.coins; } this.cur = null; this.meteors = []; this.craters = []; this.crate = null; this.mod = null; this.tag(''); },
    tag(txt) {
      let el = document.getElementById('evtag');
      if (!el) { el = document.createElement('div'); el.id = 'evtag'; (document.getElementById('hud') || document.body).appendChild(el); }
      el.textContent = txt; el.style.display = txt ? '' : 'none';
    },
    roll(g, n) { // returns a banner line or ''
      this.end(g);
      if (!this.enabled(g) || n < 3 || n % 5 === 0 || g.bossType || Math.random() > 0.25) return '';
      const kinds = ['meteor', 'supply', 'moon'];
      this.cur = kinds[Math.floor(Math.random() * kinds.length)]; this.t = 0; this.next = 1.5;
      this.tag(NAMES[this.cur]);
      if (this.cur === 'moon') { this.mod = { speed: 1.18, coins: 1.5 }; g.mods.speed *= 1.18; g.mods.coins *= 1.5; }
      if (this.cur === 'supply') this.dropCrate(g);
      return NAMES[this.cur] + ': ' + TEXT[this.cur];
    },
    end(g) {
      if (this.mod) { g.mods.speed /= this.mod.speed; g.mods.coins /= this.mod.coins; this.mod = null; }
      this.cur = null; this.tag('');
    },
    spot(g, near, rmin, rmax) {
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * 6.283, d = U.rand(rmin, rmax);
        const x = U.clamp(near.x + Math.cos(a) * d, 24, C.MAP_W - 24), y = U.clamp(near.y + Math.sin(a) * d, 24, C.MAP_H - 24);
        if (ZS.World.isFree(x, y, 8)) return { x, y };
      }
      return null;
    },
    dropCrate(g) { const s = this.spot(g, g.player, 60, 170); if (s) this.crate = { x: s.x, y: s.y, t: 0, landed: false }; },
    update(g, dt) {
      this.craters = this.craters.filter((c) => (c.t += dt) < 8);
      if (this.crate && !this.crate.landed) {
        const c = this.crate; c.t += dt;
        if (c.t >= 2.6) {
          c.landed = true; g.addShake(3); ZS.Audio.play('slam'); g.fx.dust(c.x, c.y, 18);
          g.addPickup('health', c.x - 8, c.y, { v: 40, life: 90 }); g.addPickup('health', c.x + 8, c.y, { v: 30, life: 90 });
          for (let i = 0; i < 2; i++) g.addPickup('ammo', c.x, c.y + (i ? 8 : -8), { w: g.randomOwnedWeapon(), life: 90 });
          for (let i = 0; i < 5; i++) g.addPickup('coin', c.x + (i - 2) * 6, c.y + 10, { v: 8 + g.wave, life: 90 });
          g.addPickup('grenade', c.x - 14, c.y + 10, { life: 90 });
        }
      } else if (this.crate && this.crate.landed && (this.crate.t += dt) > 8) this.crate = null;
      if (this.cur === 'meteor' && g.waveState === 'active' && !g.player.dead) {
        this.t += dt; this.next -= dt;
        if (this.next <= 0 && this.t < 28) {
          this.next = U.rand(0.8, 1.5);
          let s = null;
          if (Math.random() < 0.55 && g.zombies.length) { const z = U.pick(g.zombies); s = { x: z.x, y: z.y }; } else s = this.spot(g, g.player, 20, 120);
          if (s) this.meteors.push({ x: s.x, y: s.y, t: 0, dur: 1.2 });
        }
      }
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i]; m.t += dt;
        if (m.t >= m.dur) {
          this.meteors.splice(i, 1);
          g.explode(m.x, m.y, 34, 95, { gib: true, hurtsPlayer: true, playerDmg: 16 });
          this.craters.push({ x: m.x, y: m.y, t: 0 });
          g.addPickup('coin', m.x, m.y, { v: 6 + g.wave, life: 20 });
        }
      }
    },
    drawWorld(ctx, camX, camY) {
      this.craters.forEach((c) => { ctx.globalAlpha = Math.max(0, 1 - c.t / 8) * 0.7; ctx.fillStyle = '#1a1410'; ctx.beginPath(); ctx.ellipse(Math.round(c.x - camX), Math.round(c.y - camY), 13, 8, 0, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; });
      this.meteors.forEach((m) => {
        const k = m.t / m.dur, x = Math.round(m.x - camX), y = Math.round(m.y - camY);
        ctx.strokeStyle = 'rgba(255,60,40,' + (ZS.Settings && ZS.Settings.v.calm ? 0.6 : 0.35 + 0.4 * Math.abs(Math.sin(m.t * 14))) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 34 * Math.min(1, 0.4 + k), 0, 6.283); ctx.stroke();
        ctx.fillStyle = 'rgba(255,60,40,0.14)'; ctx.beginPath(); ctx.arc(x, y, 34, 0, 6.283); ctx.fill();
        const h = (1 - k) * 150; // the rock falls from above
        ctx.fillStyle = '#ffb040'; ctx.fillRect(x - 3, Math.round(y - h) - 3, 6, 6); ctx.fillStyle = '#ff5a20'; ctx.fillRect(x - 2, Math.round(y - h) - 9, 4, 6); ctx.fillStyle = 'rgba(255,120,40,0.5)'; ctx.fillRect(x - 1, Math.round(y - h) - 20, 2, 11);
      });
      const c = this.crate;
      if (c) {
        const x = Math.round(c.x - camX), y = Math.round(c.y - camY);
        if (!c.landed) { const k = c.t / 2.6; ctx.strokeStyle = 'rgba(120,230,140,0.8)'; ctx.beginPath(); ctx.arc(x, y, 10 + 6 * Math.sin(c.t * 8), 0, 6.283); ctx.stroke(); const h = (1 - k) * 160; ctx.fillStyle = '#d8d8c0'; ctx.fillRect(x - 6, Math.round(y - h) - 22, 12, 7); ctx.fillStyle = '#6a5a30'; ctx.fillRect(x - 5, Math.round(y - h) - 10, 10, 8); ctx.fillStyle = '#c8a040'; ctx.fillRect(x - 5, Math.round(y - h) - 10, 10, 2); }
        else { ctx.fillStyle = '#6a5a30'; ctx.fillRect(x - 6, y - 5, 12, 9); ctx.fillStyle = '#c8a040'; ctx.fillRect(x - 6, y - 5, 12, 2); ctx.fillRect(x - 1, y - 5, 2, 9); }
      }
    },
    drawScreen(ctx, vw, vh) {
      if (this.cur !== 'moon') return;
      ctx.fillStyle = 'rgba(120,0,10,0.22)'; ctx.fillRect(0, 0, vw, vh);
      const v = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.3, vw / 2, vh / 2, vh * 0.85); v.addColorStop(0, 'rgba(90,0,0,0)'); v.addColorStop(1, 'rgba(60,0,0,0.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, vw, vh);
    },
  };
  ZS.WaveEvents = E;
})();
