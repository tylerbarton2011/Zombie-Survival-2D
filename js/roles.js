/* Co-op roles: each player picks one in the lobby. They add a team job on top of the build. Co-op only. */
(function () {
  'use strict';
  const ZS = window.ZS;
  const DEFS = {
    medic: { name: 'Medic', desc: 'Revives teammates twice as fast and slowly heals nearby teammates', color: '#6aff9a' },
    engineer: { name: 'Engineer', desc: 'Traps cost 25% less and you can carry one extra of each', color: '#ffd84a' },
    scout: { name: 'Scout', desc: '+10% move speed and a bigger pickup range', color: '#6ad0ff' },
  };
  const ORDER = ['medic', 'engineer', 'scout'];
  const Roles = {
    DEFS, ORDER,
    valid(r) { return DEFS[r] ? r : ''; },
    is(p, r) { return !!p && p.role === r; },
    trapMax(p, k) { return ZS.CFG.TRAPS[k].max + (this.is(p, 'engineer') ? 1 : 0); },
    trapPrice(p, k) { const b = ZS.CFG.TRAPS[k].price; return this.is(p, 'engineer') ? Math.round(b * 0.75) : b; },
    // Host / solo: medics heal teammates standing close to them.
    update(g, dt) {
      if (g.players.length < 2) return;
      g.players.forEach((m) => {
        if (m.dead || m.role !== 'medic') return;
        g.players.forEach((q) => { if (q !== m && !q.dead && q.hp < q.maxHp && Math.hypot(q.x - m.x, q.y - m.y) < 70) q.heal(1.5 * dt); });
      });
    },
  };
  ZS.Roles = Roles;
})();
