/* Map zombie variants: each survival map has its own special zombie that appears among the normal ones. */
(function () {
  'use strict';
  const ZS = window.ZS;
  const DEFS = {
    mossy: { name: 'Mossy', tint: '#4f9a3a', hp: 1.25, tag: 'Overgrown, tougher' },
    toxic: { name: 'Toxic', tint: '#b8d83a', hp: 1.1, tag: 'Leaves an acid pool when it dies' },
    charred: { name: 'Charred', tint: '#ff5a1e', hp: 1.2, tag: 'Bursts into flames when it dies' },
    scarecrow: { name: 'Scarecrow', tint: '#e0b040', hp: 0.9, speed: 0.85, coins: 2, tag: 'Slow, drops double coins' },
    frozen: { name: 'Frozen', tint: '#7fc8ff', hp: 1.4, tag: 'Tough, its hits slow you' },
    shade: { name: 'Shade', tint: '#0a1418', hp: 0.9, speed: 1.3, tag: 'Fast and nearly invisible in the dark' },
  };
  const BY_MAP = { forest: 'mossy', town: 'toxic', waste: 'charred', farm: 'scarecrow', frost: 'frozen', metro: 'shade' };
  const OK = { walker: 1, runner: 1, brute: 1, crawler: 1 };
  const cache = {};
  const Variants = {
    DEFS, BY_MAP,
    forMap(id) { return BY_MAP[id] || null; },
    apply(z, mapId, wave) {
      const v = BY_MAP[mapId]; if (!v || !OK[z.type] || z.boss || z.minion) return;
      if (Math.random() > 0.18 + Math.min(0.22, 0.012 * wave)) return;
      const d = DEFS[v]; z.variant = v;
      z.maxHp = Math.round(z.maxHp * d.hp); z.hp = z.maxHp; z.speed *= d.speed || 1;
    },
    name(z) { return z.variant ? DEFS[z.variant].name + ' ' : ''; },
    // A tinted copy of the zombie sprite, cached per type, variant and frame.
    sprite(z, spr, key) {
      const k = z.type + z.variant + key; let c = cache[k];
      if (!c) {
        c = document.createElement('canvas'); c.width = spr.width; c.height = spr.height;
        const x = c.getContext('2d'); x.drawImage(spr, 0, 0);
        x.globalCompositeOperation = 'source-atop'; x.globalAlpha = z.variant === 'shade' ? 0.7 : 0.42; x.fillStyle = DEFS[z.variant].tint; x.fillRect(0, 0, c.width, c.height);
        cache[k] = c;
      }
      return c;
    },
    alpha(z, game) { // shades fade into the dark and show up when close
      if (z.variant !== 'shade' || !game || !game.player || ZS.Settings.v.dark === false) return 1;
      const d = Math.hypot(z.x - game.player.x, z.y - game.player.y);
      return Math.max(0.12, Math.min(1, 1.25 - d / 120));
    },
    onHit(z, p) { if (z.variant === 'frozen') p.slowT = Math.max(p.slowT || 0, 1.3); },
    onDeath(z, game) {
      if (z.variant === 'toxic') game.fx.acidPool(z.x, z.y, 9);
      else if (z.variant === 'charred') { game.fx.ring(z.x, z.y, 30, '#ff7a20'); game.blast(z.x, z.y, 30, 20, { hurtsPlayer: true, playerDmg: 14 }); }
    },
    coins(z) { return z.variant ? (DEFS[z.variant].coins || 1) : 1; },
  };
  ZS.Variants = Variants;
})();
// Show each map's special zombie on its card.
(function () { const ZS = window.ZS; if (!ZS.MAPS) return; Object.keys(ZS.Variants.BY_MAP).forEach((id) => { const m = ZS.MAPS[id], d = ZS.Variants.DEFS[ZS.Variants.BY_MAP[id]]; if (m && m.notes && !m.vnote) { m.vnote = 1; m.notes.push('Special: ' + d.name + ' zombie (' + d.tag.toLowerCase() + ')'); } }); })();
