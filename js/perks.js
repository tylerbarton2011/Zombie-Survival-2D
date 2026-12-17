/* Perks between waves: after each wave you pick 1 of 3 random perks (free). Perks last for the run and can stack. */
(function () {
  'use strict';
  const ZS = window.ZS;
  const DEFS = {
    bloodthirst: { name: 'Bloodthirst', max: 3, desc: 'Heal 1 HP per kill, per level' },
    hollow: { name: 'Hollow Points', max: 3, desc: '+10% bullet damage per level' },
    trigger: { name: 'Trigger Happy', max: 3, desc: '+8% fire rate per level' },
    fingers: { name: 'Quick Fingers', max: 3, desc: '-12% reload time per level' },
    feet: { name: 'Light Feet', max: 3, desc: '+7% move speed per level' },
    skin: { name: 'Thick Skin', max: 3, desc: '-10% damage taken per level' },
    treasure: { name: 'Treasure Hunter', max: 3, desc: '+15% coins from kills per level' },
    secondskin: { name: 'Tough Guy', max: 3, desc: '+20 max health per level (and heals 20 now)' },
    laststand: { name: 'Last Stand', max: 1, desc: 'Once per run: survive a killing blow with 30% health' },
  };
  const ORDER = Object.keys(DEFS);
  const Perks = {
    DEFS, ORDER,
    n(p, id) { return (p && p.perks && p.perks[id]) || 0; },
    // The same three offers for the same player and wave on host and client (seeded).
    offer(p, wave) {
      const pool = ORDER.filter((id) => this.n(p, id) < DEFS[id].max);
      let s = (wave * 7919 + 104729 + (p.pid || 0) * 31) >>> 0;
      const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      return pool.slice(0, 3);
    },
    canPick(p, wave) { return (p.perkWave || 0) < wave; },
    pick(game, p, id) {
      if (game.mode === 'base' || game.state !== 'shop' || !this.canPick(p, game.wave)) return false;
      if (!this.offer(p, game.wave).includes(id)) return false;
      p.perks = p.perks || {}; p.perks[id] = (p.perks[id] || 0) + 1; p.perkWave = game.wave;
      if (id === 'secondskin') { p.maxHp += 20; p.heal(20); }
      return true;
    },
  };
  ZS.Perks = Perks;
})();
