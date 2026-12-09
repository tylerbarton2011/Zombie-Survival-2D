/* DOM UI: menus, HUD, shop, banners, game over. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const $ = (id) => document.getElementById(id);

  const UI = {
    screens: ['menu', 'maps', 'builds', 'howto', 'pause', 'shop', 'gameover'], current: 'menu', selected: 'medium', selectedMap: 'forest',
    cache: {}, bannerTimer: null,

    init() {
      const G = ZS.Game, A = ZS.Audio;
      const on = (id, fn) => $(id).addEventListener('click', () => { A.init(); A.play('click'); fn(); });

      on('btn-play', () => G.openMapSelect());
      on('btn-map-next', () => { G.setMap(this.selectedMap); G.openBuildSelect(); });
      on('btn-map-back', () => this.show('menu'));
      on('btn-build-start', () => G.newGame(this.selected, this.selectedMap));
      on('btn-build-back', () => this.showMaps());
      on('btn-howto', () => this.show('howto'));
      on('btn-howto-back', () => this.show('menu'));
      on('btn-sound', () => this.toggleSound());
      on('btn-fullscreen', () => this.toggleFullscreen());
      on('btn-resume', () => G.resume());
      on('btn-restart', () => G.newGame(G.build, G.mapId));
      on('btn-pause-sound', () => this.toggleSound());
      on('btn-pause-menu', () => G.toMenu());
      on('btn-next-wave', () => G.closeShopAndStart());
      on('btn-again', () => G.openMapSelect());
      on('btn-go-menu', () => G.toMenu());

      // Weapon slots in the HUD.
      const wrap = $('weapons');
      C.WEAPON_ORDER.forEach((k, i) => {
        const d = document.createElement('div');
        d.className = 'slot'; d.id = 'slot-' + k;
        d.innerHTML = '<b>' + (i + 1) + '</b><span>' + C.WEAPONS[k].name + '</span>';
        wrap.appendChild(d);
      });

      this.mapCards();
      this.buildCards();
      this.refreshSoundLabels();
      $('best-score').textContent = this.bestText();
      this.show('menu');
    },

    // ---------- Map select ----------
    mapCards() {
      const wrap = $('map-cards'); wrap.innerHTML = '';
      ZS.MAP_ORDER.forEach((id, i) => {
        const m = ZS.MAPS[id];
        const el = document.createElement('div');
        el.className = 'build-card map-card ' + m.bodyClass; el.dataset.map = id;
        const stars = '<span class="stars">' + '\u2605'.repeat(m.level) + '<i>' + '\u2605'.repeat(3 - m.level) + '</i></span>';
        el.innerHTML = '<div class="bc-title">' + m.name + '</div>' +
          '<div class="bc-fig map-fig"></div>' +
          '<div class="bc-body"><p class="bc-tag">' + m.diffLabel + ' ' + stars + '</p><p class="map-tag">' + m.tagline + '</p>' +
          '<ul>' + m.notes.map((t) => '<li>' + t + '</li>').join('') + '</ul><p class="map-best"></p></div>';
        const fig = el.querySelector('.map-fig');
        const L = ZS.World.levels[id];
        if (L && L.preview) { L.preview.className = 'map-prev'; fig.appendChild(L.preview); }
        fig.insertAdjacentHTML('beforeend', '<span class="bc-key">' + (i + 1) + '</span>');
        el.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.selectMap(id); });
        wrap.appendChild(el);
      });
    },

    selectMap(id) {
      if (!ZS.MAPS[id]) return;
      this.selectedMap = id;
      document.querySelectorAll('.map-card').forEach((c) => c.classList.toggle('selected', c.dataset.map === id));
    },

    showMaps() {
      this.selectMap(ZS.Game.mapId);
      document.querySelectorAll('.map-card').forEach((c) => {
        const b = ZS.Game.bestFor(c.dataset.map);
        c.querySelector('.map-best').textContent = b.score > 0 ? 'BEST: ' + b.score + ' pts - wave ' + b.wave : 'NO RECORD YET';
      });
      this.show('maps');
    },

    // ---------- Build select ----------
    silhouette(sw, hw, hr) {
      return '<svg viewBox="0 0 100 120"><circle cx="50" cy="24" r="' + hr + '"/>' +
        '<path d="M' + (50 - sw) + ' 46 Q50 40 ' + (50 + sw) + ' 46 L' + (50 + sw + 4) + ' 92 L' + (50 + sw - 8) + ' 92 L' + (50 + hw) + ' 66 L' + (50 + hw - 2) + ' 116 L52 116 L52 84 L48 84 L48 116 L' + (50 - hw + 2) + ' 116 L' + (50 - hw) + ' 66 L' + (50 - sw + 8) + ' 92 L' + (50 - sw - 4) + ' 92 Z"/></svg>';
    },

    buildCards() {
      const wrap = $('build-cards'); wrap.innerHTML = '';
      const shape = { light: [20, 14, 9], medium: [26, 18, 10], heavy: [36, 26, 12] };
      C.BUILD_ORDER.forEach((id) => {
        const b = C.BUILDS[id], sh = shape[id];
        const el = document.createElement('div');
        el.className = 'build-card'; el.dataset.build = id;
        el.innerHTML = '<div class="bc-title">' + b.name + '</div>' +
          '<div class="bc-fig">' + this.silhouette(sh[0], sh[1], sh[2]) + '<span class="bc-key">' + b.key + '</span></div>' +
          '<div class="bc-body"><p class="bc-tag">' + b.tagline + '</p>' +
          '<h4>Traits</h4><ul>' + b.traits.map((t) => '<li>' + t + '</li>').join('') + '</ul>' +
          '<h4>Abilities</h4><ul class="abil">' + b.abilities.map((a, i) => '<li><b>' + (i ? 'E' : 'Q') + '</b> ' + C.ABILITIES[a].name + ' <span>- ' + C.ABILITIES[a].desc + '</span></li>').join('') + '</ul></div>';
        el.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.selectBuild(id); });
        wrap.appendChild(el);
      });
      this.selectBuild(ZS.Game.build);
    },

    selectBuild(id) {
      if (!C.BUILDS[id]) return;
      this.selected = id;
      document.querySelectorAll('.build-card').forEach((c) => c.classList.toggle('selected', c.dataset.build === id));
    },

    showBuilds() { this.selectBuild(ZS.Game.build); this.show('builds'); },

    // HUD ability boxes for the chosen build
    setupAbilities() {
      const p = ZS.Game.player, wrap = $('abilities');
      wrap.innerHTML = '';
      p.abil.forEach((a, i) => {
        const d = document.createElement('div');
        d.className = 'ability'; d.id = 'abil-' + i;
        d.innerHTML = '<span class="ak">' + (i ? 'E' : 'Q') + '</span><div class="an">' + C.ABILITIES[a.id].name + '</div><div class="at"></div><div class="cd"></div>';
        wrap.appendChild(d);
      });
      $('build-label').textContent = p.B.name.toUpperCase() + ' - ' + ZS.MAPS[ZS.Game.mapId].name.toUpperCase();
      this.cache.abilities = null;
    },

    bestText() {
      const G = ZS.Game, b = G.bestFor(), n = ZS.MAPS[G.mapId].name.toUpperCase();
      return b.score > 0 ? n + ' BEST: ' + b.score + ' pts  -  WAVE ' + b.wave : n + ': NO HIGH SCORE YET';
    },

    show(name) {
      this.current = name;
      this.screens.forEach((s) => $(s).classList.toggle('show', s === name));
      if (name === 'menu') $('best-score').textContent = this.bestText();
      document.body.classList.toggle('in-game', !!ZS.Game.player && ZS.Game.state !== 'menu');
    },

    toggleSound() {
      ZS.Audio.setMuted(!ZS.Audio.muted);
      this.refreshSoundLabels();
    },
    refreshSoundLabels() {
      const t = 'Sound: ' + (ZS.Audio.muted ? 'OFF' : 'ON');
      $('btn-sound').textContent = t; $('btn-pause-sound').textContent = t;
    },
    toggleFullscreen() {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } catch (e) { /* not supported */ }
    },

    banner(title, sub) {
      $('banner-title').textContent = title;
      $('banner-sub').textContent = sub || '';
      const b = $('banner');
      b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
    },

    // ---------- Shop ----------
    showShop() {
      this.renderShop();
      this.show('shop');
    },

    renderShop() {
      const G = ZS.Game, p = G.player;
      $('shop-title').textContent = 'WAVE ' + G.wave + ' CLEARED';
      $('shop-coins').textContent = G.coins;
      $('btn-next-wave').textContent = 'Start wave ' + (G.wave + 1) + '  [Enter]';

      const item = (name, desc, price, level, maxed, can, onBuy, extra) => {
        const d = document.createElement('div');
        d.className = 'item' + (maxed ? ' maxed' : '');
        const pips = level ? '<div class="pips">' + level + '</div>' : '';
        d.innerHTML = '<div class="info"><div class="iname">' + name + '</div><div class="idesc">' + desc + '</div>' + pips + '</div>';
        const b = document.createElement('button');
        b.className = 'buy';
        b.textContent = maxed ? (extra || 'MAX') : '$' + price;
        b.disabled = maxed || !can;
        b.addEventListener('click', () => {
          ZS.Audio.init();
          if (onBuy()) this.renderShop(); else ZS.Audio.play('deny');
        });
        d.appendChild(b);
        return d;
      };
      const pipText = (n, max) => '■'.repeat(n) + '□'.repeat(max - n);

      const wl = $('shop-weapons'); wl.innerHTML = '';
      C.WEAPON_ORDER.forEach((k) => {
        const w = C.WEAPONS[k];
        if (k === 'pistol') return;
        const stats = Math.round(w.dmg * w.pellets) + ' dmg/shot, ' + w.mag + ' rounds';
        wl.appendChild(item(w.name, stats, w.price, 0, p.owned[k], G.coins >= w.price, () => G.buy('weapon', k), 'OWNED'));
      });

      const ul = $('shop-upgrades'); ul.innerHTML = '';
      C.UPGRADES.forEach((u) => {
        const lvl = p.up[u.id], maxed = lvl >= u.max, cost = G.upgradeCost(u);
        const d = item(u.name, u.desc, cost, 0, maxed, G.coins >= cost, () => G.buy('upgrade', u.id));
        d.querySelector('.info').insertAdjacentHTML('beforeend', '<div class="pips">' + pipText(lvl, u.max) + '</div>');
        ul.appendChild(d);
      });

      const sl = $('shop-supplies'); sl.innerHTML = '';
      sl.appendChild(item('Medical Kit', 'Restore full health (' + Math.ceil(p.hp) + '/' + p.maxHp + ')', C.HEAL_PRICE, 0, p.hp >= p.maxHp, G.coins >= C.HEAL_PRICE, () => G.buy('heal'), 'FULL'));
      C.WEAPON_ORDER.forEach((k) => {
        if (!p.owned[k]) return;
        const w = C.WEAPONS[k], full = p.reserve[k] >= w.maxReserve;
        sl.appendChild(item(w.name + ' Ammo', 'Refill reserve (' + p.reserve[k] + '/' + w.maxReserve + ')', w.ammoPrice, 0, full, G.coins >= w.ammoPrice, () => G.buy('ammo', k), 'FULL'));
      });
    },

    // ---------- Game over ----------
    showGameOver() {
      const G = ZS.Game, s = G.stats;
      const mins = Math.floor(s.time / 60), secs = Math.floor(s.time % 60);
      const acc = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
      $('go-wave').textContent = G.wave;
      $('go-map').textContent = ZS.MAPS[G.mapId].name + ' (' + ZS.MAPS[G.mapId].diffLabel + ')';
      $('go-score').textContent = G.score;
      const parts = Object.keys(s.byType).filter((k) => s.byType[k] > 0).map((k) => C.ZOMBIES[k].name + ' ' + s.byType[k]);
      $('go-kills').textContent = s.kills + (parts.length ? '  (' + parts.join(', ') + ')' : '');
      $('go-coins').textContent = s.coinsEarned;
      $('go-time').textContent = mins + ':' + String(secs).padStart(2, '0');
      $('go-acc').textContent = acc + '%';
      $('go-new').style.display = G.newBest ? 'block' : 'none';
      $('go-best').textContent = this.bestText();
      this.show('gameover');
    },

    // ---------- HUD ----------
    updateHUD() {
      const G = ZS.Game, p = G.player, c = this.cache;
      const visible = !!p && G.state !== 'menu' && G.state !== 'gameover';
      if (c.visible !== visible) { $('hud').style.display = visible ? 'block' : 'none'; c.visible = visible; }
      $('hurt').style.opacity = G.hurtFlash;
      if (!visible) return;

      const set = (id, v) => { if (c[id] !== v) { $(id).textContent = v; c[id] = v; } };
      const hpPct = Math.round((p.hp / p.maxHp) * 100);
      if (c.hp !== hpPct + ':' + p.maxHp) {
        $('hp-fill').style.width = hpPct + '%';
        $('hp-fill').style.background = hpPct > 50 ? '#3fae4f' : hpPct > 25 ? '#e0a030' : '#d63a3a';
        c.hp = hpPct + ':' + p.maxHp;
      }
      document.body.classList.toggle('low-hp', hpPct <= 25 && !p.dead);
      set('hp-text', Math.ceil(p.hp) + ' / ' + p.maxHp);
      set('stat-wave', 'WAVE ' + G.wave);
      set('stat-score', 'SCORE ' + G.score);
      set('stat-coins', '$ ' + G.coins);
      const left = G.zombies.length + G.spawnQueue.length;
      set('stat-left', 'ZOMBIES ' + left);

      p.abil.forEach((a, i) => {
        const el = $('abil-' + i);
        if (!el) return;
        const def = C.ABILITIES[a.id], act = p.activeFrac(a.id);
        const key = a.cd > 0 ? Math.ceil(a.cd) + ':' + act : 'ready:' + act;
        if (el.dataset.k === key) return;
        el.dataset.k = key;
        el.classList.toggle('ready', a.cd <= 0);
        el.classList.toggle('active', act > 0);
        el.querySelector('.at').textContent = act > 0 ? Math.ceil(act * def.dur) + 's' : a.cd > 0 ? Math.ceil(a.cd) + 's' : 'READY';
        el.querySelector('.cd').style.height = a.cd > 0 ? Math.round((a.cd / def.cd) * 100) + '%' : '0';
      });

      ['grenade', 'mine'].forEach((id) => {
        const el = $('it-' + id), n = p.items[id];
        if (c['it' + id] !== n) { c['it' + id] = n; el.querySelector('span').textContent = n; el.classList.toggle('has', n > 0); }
      });

      const k = p.cur, w = C.WEAPONS[k];
      const ammo = p.reloadT > 0 ? 'RELOADING' : p.mag[k] + ' / ' + p.reserve[k];
      set('ammo-big', ammo);
      $('ammo-big').classList.toggle('warn', p.reloadT <= 0 && p.mag[k] === 0);
      set('ammo-name', w.name);
      C.WEAPON_ORDER.forEach((id) => {
        const el = $('slot-' + id);
        el.classList.toggle('owned', p.owned[id]);
        el.classList.toggle('active', id === k);
      });
    },
  };

  ZS.UI = UI;
})();
