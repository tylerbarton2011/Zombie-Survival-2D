/* Achievements. Unlocks are saved to the account (or to this device for guests) through ZS.Online.save().
   Progress is checked from the local game state every few frames, so it works the same in solo and multiplayer. */
(function () {
  const ZS = window.ZS;
  const $ = (id) => document.getElementById(id);

  const DEFS = [
    { id: 'first_blood', n: 'First Blood', d: 'Kill your first zombie.' },
    { id: 'slayer', n: 'Zombie Slayer', d: 'Kill 500 zombies in total.' },
    { id: 'survivor5', n: 'Still Standing', d: 'Reach wave 5 in Survival.' },
    { id: 'survivor10', n: 'Veteran', d: 'Reach wave 10 in Survival.' },
    { id: 'wasteland8', n: 'Ground Zero', d: 'Reach wave 8 on Ground Zero.' },
    { id: 'farm8', n: 'Harvest Home', d: 'Reach wave 8 on Sunset Farm.' },
    { id: 'metro8', n: 'Rock Bottom', d: 'Reach wave 8 on The Undercity.' },
    { id: 'frost8', n: 'Cold Snap', d: 'Reach wave 8 on Frostbite Yard.' },
    { id: 'bd5', n: 'Hold the Line', d: 'Reach wave 5 in Base Defence.' },
    { id: 'bd_hard8', n: 'Hard Core', d: 'Reach wave 8 in Base Defence on Hard or Nightmare.' },
    { id: 'bd_nightmare5', n: 'Nightmare Fuel', d: 'Reach wave 5 in Base Defence on Nightmare.' },
    { id: 'settlement', n: 'Settlement', d: 'Have 6 survivors living in your base.' },
    { id: 'reviver', n: 'Medic!', d: 'Revive a downed teammate.' },
    { id: 'teamwork', n: 'Teamwork', d: 'Reach wave 4 in a multiplayer match.' },
    { id: 'caller', n: 'Loud and Clear', d: 'Use a ping or quick-chat in multiplayer.' },
    { id: 'stormy', n: 'Eye of the Storm', d: 'Clear a storm wave in Base Defence.' },
    { id: 'foggy', n: 'Into the Mist', d: 'Clear a fog wave in Base Defence.' },
    { id: 'nightowl', n: 'Night Owl', d: 'Clear a night wave in Base Defence.' },
    { id: 'daily3', n: 'Daily Grind', d: 'Reach wave 3 in a Daily Challenge.' },
    { id: 'boss_first', n: 'Giant Killer', d: 'Defeat your first boss.' },
    { id: 'boss_three', n: 'Boss Hunter', d: 'Defeat 3 bosses in one run.' },
    { id: 'boss_final', n: 'Patient Zero', d: 'Defeat the wave 50 boss.' },
    { id: 'cover', n: 'Duck and Cover', d: 'Block a boss shockwave by hiding behind a building.' },
    { id: 'overheat', n: 'Meltdown', d: 'Overheat the minigun.' },
    { id: 'pyro', n: 'Barbecue', d: 'Have 10 zombies on fire at once.' },
    { id: 'survivor20', n: 'Hardened', d: 'Reach wave 20 in Survival.' },
    { id: 'untouched', n: 'Not a Scratch', d: 'Clear a Base Defence wave (2 or later) without the command building taking damage.' },
  ];
  const BY = {}; DEFS.forEach((d) => { BY[d.id] = d; });

  const Ach = {
    DEFS, t: 0, prevBosses: 0, prevWs: '', startCond: null, coreStart: 0, matchSaved: false, pending: {},
    unlocked() { return Object.assign({}, ZS.Online.data().ach || {}); },
    has(id) { return !!this.unlocked()[id] || !!this.pending[id]; },
    unlock(id) {
      if (!BY[id] || this.has(id) || (ZS.Game && (ZS.Game.sandbox || ZS.Game.story))) return;
      this.pending[id] = 1;
      ZS.UI.toast('ACHIEVEMENT UNLOCKED: ' + BY[id].n, null, 4500);
      ZS.Audio.play('ready');
      ZS.Online.save({ ach: { [id]: true } });
    },
    event(name) { // from other systems: 'revive', 'ping'
      if (name === 'revive') this.unlock('reviver');
      else if (name === 'ping') this.unlock('caller');
      else if (name === 'cover') this.unlock('cover');
    },
    // Called every frame from the main loop.
    tick(g, dt) {
      if (g.sandbox || g.story || (g.state !== 'playing' && g.state !== 'paused')) return;
      this.t -= dt; if (this.t > 0) return; this.t = 0.4;
      const k = g.stats ? g.stats.kills : 0;
      if (k >= 1) this.unlock('first_blood');
      if ((ZS.Online.data().kills || 0) + k >= 500) this.unlock('slayer');
      const w = g.wave;
      if (g.mode === 'survival') {
        if (w >= 5) this.unlock('survivor5');
        if (w >= 10) this.unlock('survivor10');
        if (w >= 20) this.unlock('survivor20');
        const bk = g.stats.bosses || 0;
        if (bk >= 1) this.unlock('boss_first');
        if (bk >= 3) this.unlock('boss_three');
        if (bk > this.prevBosses && w >= 50) this.unlock('boss_final');
        this.prevBosses = bk;
        if (g.mapId === 'waste' && w >= 8) this.unlock('wasteland8');
        if (g.mapId === 'frost' && w >= 8) this.unlock('frost8');
        if (g.mapId === 'farm' && w >= 8) this.unlock('farm8');
        if (g.mapId === 'metro' && w >= 8) this.unlock('metro8');
        if (g.daily && w >= 3) this.unlock('daily3');
      } else if (g.mode === 'base') {
        if (w >= 5) this.unlock('bd5');
        if ((g.diff === 'hard' || g.diff === 'nightmare') && w >= 8) this.unlock('bd_hard8');
        if (g.diff === 'nightmare' && w >= 5) this.unlock('bd_nightmare5');
        if (ZS.Survivors.list.length >= 6) this.unlock('settlement');
        const E = ZS.Events, core = ZS.Base.core, ws = g.waveState;
        if (ws === 'active' && this.prevWs !== 'active') { this.startCond = { c: E.cond, w: E.weather }; this.coreStart = core ? core.hp : 0; }
        if (this.prevWs === 'active' && ws !== 'active' && this.startCond && core && !core.dead && !g.player.dead) {
          if (this.startCond.c === 'night') this.unlock('nightowl');
          if (this.startCond.c === 'fog') this.unlock('foggy');
          if (this.startCond.w === 'storm') this.unlock('stormy');
          if (w >= 2 && core.hp >= this.coreStart) this.unlock('untouched');
        }
        this.prevWs = ws;
      }
      if (g.mp && g.players.length >= 2 && w >= 4) this.unlock('teamwork');
      if (g.player && g.player.overheat) this.unlock('overheat');
      let burning = 0; for (let i = 0; i < g.zombies.length; i++) if (g.zombies[i].burnT > 0) burning++;
      if (burning >= 10) this.unlock('pyro');
    },
    // Lifetime kills are added once per match, when it ends.
    matchEnd(g) {
      if (g.sandbox || g.story || this.matchSaved || !g.stats) return; this.matchSaved = true;
      if (g.stats.kills > 0) ZS.Online.save({ kills: (ZS.Online.data().kills || 0) + g.stats.kills });
    },
    newMatch() { this.prevBosses = 0; this.matchSaved = false; this.prevWs = ''; this.startCond = null; },

    // ---------------------------------------------------------------- screen
    render() {
      const u = this.unlocked(), n = DEFS.filter((d) => u[d.id]).length;
      $('ach-sum').textContent = n + ' / ' + DEFS.length + ' unlocked  -  ' + (ZS.Online.data().kills || 0) + ' lifetime kills' + (ZS.Online.user ? '' : '  (guest: saved on this device. Log in to keep them on your account)');
      $('ach-list').innerHTML = DEFS.map((d) => '<div class="ach' + (u[d.id] ? ' got' : '') + '"><b>' + (u[d.id] ? '★ ' : '☆ ') + d.n + '</b><span>' + d.d + '</span></div>').join('');
    },
  };
  ZS.Ach = Ach;
})();
