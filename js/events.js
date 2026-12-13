/* BASE DEFENCE difficulties and wave conditions.
   Easy / Normal never get special conditions. HARD and NIGHTMARE add night waves, fog waves and rain / storm weather.
   Conditions are rolled by the host (or single player) when a wave starts and sent to everyone in snapshots. */
(function () {
  const ZS = window.ZS, U = ZS.U;
  const $ = (id) => document.getElementById(id);

  const DIFFS = {
    easy:      { name: 'EASY',      tag: 'Fewer and weaker zombies, more coins, longer prep.', mods: { count: 0.75, hp: 0.85, dmg: 0.8, speed: 1, coins: 1.25 }, start: 450, prep: 180, ev: null },
    normal:    { name: 'NORMAL',    tag: 'The standard Base Defence experience.', mods: { count: 1, hp: 1, dmg: 1, speed: 1, coins: 1 }, start: 350, prep: 150, ev: null },
    hard:      { name: 'HARD',      tag: 'Tougher zombies. Night waves, fog and rain can strike.', mods: { count: 1.25, hp: 1.25, dmg: 1.2, speed: 1.05, coins: 1 }, start: 300, prep: 130, ev: { from: 3, night: 0.3, fog: 0.2, rain: 0.25, storm: 0.1 } },
    nightmare: { name: 'NIGHTMARE', tag: 'Brutal swarms. Frequent night, fog and storms.', mods: { count: 1.6, hp: 1.6, dmg: 1.5, speed: 1.12, coins: 0.9 }, start: 250, prep: 110, ev: { from: 2, night: 0.4, fog: 0.3, rain: 0.25, storm: 0.3 } },
  };
  const ORDER = ['easy', 'normal', 'hard', 'nightmare'];

  const E = {
    DIFFS, ORDER,
    diff: DIFFS[U.store.get('zs2d_diff', 'normal')] ? U.store.get('zs2d_diff', 'normal') : 'normal',
    cond: 'clear', weather: 'none', blackout: 0, strikes: 0, flash: 0, lightIn: 8, seenStrikes: 0,

    get(id) { return DIFFS[id] || DIFFS.normal; },
    setDiff(id) {
      if (!DIFFS[id]) return;
      this.diff = id; U.store.set('zs2d_diff', id);
      const mp = ZS.MP;
      if (ZS.Net && ZS.Net.st.lobby && mp && mp.isHost()) mp.broadcastR({ t: 'diff', d: id });
      this.renderRows();
    },

    // ---------------------------------------------------------------- match setup
    applyDiff(g) { // called from Game.newGame for Base Defence
      const D = this.get(g.diff);
      Object.keys(D.mods).forEach((k) => { g.mods[k] = (g.mods[k] || 1) * D.mods[k]; });
      g.baseMods = Object.assign({}, g.mods);
      this.cond = 'clear'; this.weather = 'none'; this.blackout = 0; this.strikes = 0; this.seenStrikes = 0; this.flash = 0;
    },
    startCoins(g) { return this.get(g.diff).start; },
    prepTime(g) { return this.get(g.diff).prep; },

    // ---------------------------------------------------------------- per-wave conditions (host / single player)
    roll(g, n) {
      const D = this.get(g.diff), ev = D.ev;
      g.mods = Object.assign({}, g.baseMods || g.mods);
      this.cond = 'clear'; this.weather = 'none'; this.blackout = 0;
      if (!ev || n < ev.from) return '';
      const r = Math.random();
      if (r < ev.night) this.cond = 'night'; else if (r < ev.night + ev.fog) this.cond = 'fog';
      const w = Math.random();
      if (w < ev.storm) this.weather = 'storm'; else if (w < ev.storm + ev.rain) this.weather = 'rain';
      if (this.cond === 'night') { g.mods.speed *= 1.08; g.mods.dmg *= 1.15; }
      if (this.weather === 'storm') g.mods.speed *= 1.05;
      this.lightIn = U.rand(4, 9);
      return this.bannerText();
    },
    endWave(g) { g.mods = Object.assign({}, g.baseMods || g.mods); this.cond = 'clear'; this.weather = 'none'; this.blackout = 0; },
    bannerText() {
      const t = [];
      if (this.cond === 'night') t.push('NIGHT WAVE: it is darker and they hit harder. Floodlights matter.');
      if (this.cond === 'fog') t.push('FOG WAVE: you cannot see zombies until they are close or lit.');
      if (this.weather === 'rain') t.push('Rain: electric fences hit harder.');
      if (this.weather === 'storm') t.push('STORM: lightning can black out floodlights. Electric fences hit harder.');
      return t.join(' ');
    },
    hudLabel(g) {
      const t = [this.get(g.diff).name];
      if (this.cond !== 'clear') t.push(this.cond.toUpperCase());
      if (this.weather !== 'none') t.push(this.weather.toUpperCase());
      return t.join(' - ');
    },
    efenceMul() { return this.weather === 'none' ? 1 : 1.4; },

    update(g, dt) { // host / single player, every frame in Base Defence
      this.blackout = Math.max(0, this.blackout - dt);
      this.flash = Math.max(0, this.flash - dt * 2.5);
      if (this.weather === 'storm' && g.waveState === 'active') {
        this.lightIn -= dt;
        if (this.lightIn <= 0) {
          this.lightIn = U.rand(6, 13); this.strikes++; this.flash = 1; this.seenStrikes = this.strikes;
          if (Math.random() < 0.45) this.blackout = 3.5;
          ZS.Audio.play('slam'); g.addShake(2);
        }
      }
    },

    // ---------------------------------------------------------------- multiplayer
    pack() { return [this.cond, this.weather, this.blackout > 0 ? 1 : 0, this.strikes]; },
    applyNet(a) {
      if (!a) return;
      this.cond = a[0]; this.weather = a[1]; this.blackout = a[2] ? 1 : 0;
      if (a[3] !== this.seenStrikes) { this.seenStrikes = a[3]; this.flash = 1; }
    },

    // ---------------------------------------------------------------- drawing
    dark(g) { return this.cond === 'night' ? 0.8 : this.weather === 'storm' ? 0.62 : this.cond === 'fog' ? 0.56 : 0.5; },
    hidden(z, g) { // fog: zombies far from every player and not lit are invisible
      if (this.cond !== 'fog') return false;
      for (let i = 0; i < g.players.length; i++) { const p = g.players[i]; if (!p.dead && Math.hypot(p.x - z.x, p.y - z.y) < 105) return false; }
      return !(ZS.Base.lit(z.x, z.y));
    },
    drawWeather(ctx, vw, vh, g, t) {
      if (this.cond === 'fog') {
        const c = this._fc || (this._fc = document.createElement('canvas'));
        if (c.width !== vw || c.height !== vh) { c.width = vw; c.height = vh; }
        const n = c.getContext('2d');
        n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, vw, vh); n.fillStyle = 'rgba(165,175,185,0.5)'; n.fillRect(0, 0, vw, vh);
        n.globalCompositeOperation = 'destination-out';
        const hole = (x, y, r) => { x -= g.cam.x; y -= g.cam.y; const gr = n.createRadialGradient(x, y, r * 0.3, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = gr; n.beginPath(); n.arc(x, y, r, 0, 6.283); n.fill(); };
        g.players.forEach((p) => { if (!p.dead) hole(p.x, p.y, 105); });
        ZS.Base.structs.forEach((s) => { if (s.type === 'flood' && !(this.blackout > 0)) hole(s.x, s.y, ZS.Base.stat(s, 'radius') * 0.9); });
        n.globalCompositeOperation = 'source-over';
        ctx.drawImage(c, 0, 0);
      }
      if (this.weather !== 'none') {
        const n = this.weather === 'storm' ? 230 : 120;
        ctx.strokeStyle = 'rgba(170,190,220,0.45)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const sp = 190 + (i % 7) * 18, x = ((i * 97.3 + t * 40) % (vw + 40)) - 20, y = ((i * 53.7 + t * sp) % (vh + 20)) - 10;
          ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 6);
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(10,18,40,' + (this.weather === 'storm' ? 0.16 : 0.08) + ')'; ctx.fillRect(0, 0, vw, vh);
      }
      if (this.flash > 0) { ctx.fillStyle = 'rgba(235,240,255,' + (this.flash * 0.55) + ')'; ctx.fillRect(0, 0, vw, vh); }
    },

    // ---------------------------------------------------------------- difficulty selector UI
    rowHtml(canPick) {
      return '<div class="diff-row">' + ORDER.map((id) => '<button class="diff-btn d-' + id + (this.diff === id ? ' on' : '') + '" data-d="' + id + '"' + (canPick ? '' : ' disabled') + '>' + DIFFS[id].name + '</button>').join('') + '</div><p class="diff-tag">' + DIFFS[this.diff].tag + '</p>';
    },
    renderRows() {
      document.querySelectorAll('.diff-mount').forEach((el) => {
        const can = !el.dataset.lobby || (ZS.MP && ZS.MP.isHost());
        const sig = this.diff + (can ? 1 : 0); if (el.dataset.sig === sig && el.firstChild) return; el.dataset.sig = sig;
        el.innerHTML = this.rowHtml(can);
        el.querySelectorAll('.diff-btn').forEach((b) => b.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.setDiff(b.dataset.d); }));
      });
    },
    mount(parent, before, lobby) {
      if (parent.querySelector('.diff-mount')) return;
      const d = document.createElement('div'); d.className = 'diff-mount'; if (lobby) d.dataset.lobby = '1';
      parent.insertBefore(d, before || null); this.renderRows();
    },
  };
  ZS.Events = E;
})();
