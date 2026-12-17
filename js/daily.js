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

  // Goals: three things to do in today's run, picked from the date. Checked when the run ends.
  const GOAL_KINDS = {
    wave:  { make: (r) => ({ n: 6 + r(5) }), text: (g) => 'Reach wave ' + g.n, prog: (g, s) => s.wave, target: (g) => g.n },
    kills: { make: (r) => ({ n: 80 + r(10) * 20 }), text: (g) => 'Kill ' + g.n + ' zombies', prog: (g, s) => s.kills, target: (g) => g.n },
    score: { make: (r) => ({ n: 3000 + r(10) * 500 }), text: (g) => 'Score ' + g.n + ' points', prog: (g, s) => s.score, target: (g) => g.n },
    special: { make: (r) => ({ n: 8 + r(8) }), text: (g) => 'Kill ' + g.n + ' special map zombies', prog: (g, s) => s.special, target: (g) => g.n },
    time:  { make: (r) => ({ n: 4 + r(5) }), text: (g) => 'Survive ' + g.n + ' minutes', prog: (g, s) => Math.floor(s.time / 60), target: (g) => g.n },
    acc:   { make: (r) => ({ n: 40 + r(5) * 5 }), text: (g) => 'Finish with ' + g.n + '% accuracy or better (50+ shots)', prog: (g, s) => (s.shots >= 50 ? s.acc : 0), target: (g) => g.n },
  };
  const GK = Object.keys(GOAL_KINDS);
  const Daily = {
    MUTS, GOAL_KINDS,
    goals(date) {
      let h = hash('goals-' + (date || this.date()));
      const r = (m) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h % m; };
      const pool = GK.slice(), out = [];
      for (let i = 0; i < 3; i++) { const k = pool.splice(r(pool.length), 1)[0]; out.push(Object.assign({ k }, GOAL_KINDS[k].make(r))); }
      return out;
    },
    goalText(g) { return GOAL_KINDS[g.k].text(g); },
    // s: { wave, kills, score, special, time, shots, hits }
    check(s) {
      const st = Object.assign({}, s, { acc: s.shots ? Math.round(100 * s.hits / s.shots) : 0 });
      return this.goals().map((g) => { const K = GOAL_KINDS[g.k], p = K.prog(g, st), t = K.target(g); return { text: K.text(g), done: p >= t, p: Math.min(p, t), t }; });
    },
    saved() { const v = U.store.get('zs2d_daily', null); return v && typeof v === 'object' ? v : { date: '', done: 0, streak: 0, last: '' }; },
    // Remember the best goal count today and keep a streak of days where all three were completed.
    record(res) {
      const v = this.saved(), d = this.date(), n = res.filter((x) => x.done).length;
      if (v.date !== d) { v.date = d; v.done = 0; }
      v.done = Math.max(v.done, n);
      if (n === 3 && v.last !== d) { const y = dayStr(new Date(Date.now() - 864e5)); v.streak = v.last === y ? v.streak + 1 : 1; v.last = d; }
      U.store.set('zs2d_daily', v); return v;
    },
    status() { const v = this.saved(), d = this.date(), y = dayStr(new Date(Date.now() - 864e5)); return { done: v.date === d ? v.done : 0, streak: v.last === d || v.last === y ? v.streak : 0 }; },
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
