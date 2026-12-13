/* DAILY CHALLENGE: a Survival run with a map and two twists chosen from today's UTC date, the same for everyone,
   with its own leaderboard that resets every day. Solo only. */
(function () {
  const ZS = window.ZS, U = ZS.U;
  const MUTS = {
    swarm:    { n: 'Swarm',         d: '+40% zombies', mods: { count: 1.4 } },
    tank:     { n: 'Thick Skin',    d: 'Zombies have +40% health', mods: { hp: 1.4 } },
    sprint:   { n: 'Sprinters',     d: 'Zombies move 15% faster', mods: { speed: 1.15 } },
    poor:     { n: 'Hard Times',    d: 'Coins drops are 40% smaller', mods: { coins: 0.6 } },
    rich:     { n: 'Gold Rush',     d: '+40% coins but 15% more zombies', mods: { coins: 1.4, count: 1.15 } },
    reckless: { n: 'Reckless',      d: 'Zombies hit 40% harder, score x1.25', mods: { dmg: 1.4, score: 1.25 } },
    glass:    { n: 'Glass Cannon',  d: 'You start with 40% less max health', hp: 0.6 },
  };
  const KEYS = Object.keys(MUTS);
  const dayStr = (d) => d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  const Daily = {
    MUTS,
    date() { return dayStr(new Date()); },
    board() { return 'daily-' + this.date(); },
    today() {
      const date = this.date(), h = hash('dead-sector-' + date);
      const a = KEYS[h % KEYS.length]; let b = KEYS[(h >>> 8) % KEYS.length]; if (b === a) b = KEYS[(KEYS.indexOf(a) + 3) % KEYS.length];
      return { date, map: ZS.MAP_ORDER[(h >>> 4) % ZS.MAP_ORDER.length], muts: [a, b] };
    },
    describe(c) { return c.muts.map((k) => MUTS[k].n + ' (' + MUTS[k].d + ')').join('  +  '); },
    apply(g) { // after the map's own modifiers are set, before the player exists
      g.daily.muts.forEach((k) => { const m = MUTS[k].mods; if (m) Object.keys(m).forEach((q) => { g.mods[q] = (g.mods[q] || 1) * m[q]; }); });
    },
    afterPlayer(g) {
      g.daily.muts.forEach((k) => { if (MUTS[k].hp) { g.player.maxHp = Math.max(20, Math.round(g.player.maxHp * MUTS[k].hp)); g.player.hp = g.player.maxHp; } });
    },
  };
  ZS.Daily = Daily;
})();
