/* DOM UI: menus, HUD, shop, banners, game over. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const $ = (id) => document.getElementById(id);

  const UI = {
    screens: ['menu', 'modes', 'mp', 'lobby', 'account', 'profile', 'board', 'ach', 'ideas', 'settings', 'maps', 'builds', 'howto', 'controls', 'loadout', 'keys', 'story', 'story-end', 'pause', 'shop', 'gameover'], current: 'menu', selected: 'medium', selectedMap: 'forest',
    cache: {}, bannerTimer: null,

    init() {
      const G = ZS.Game, A = ZS.Audio;
      const on = (id, fn) => $(id).addEventListener('click', () => { A.init(); A.play('click'); fn(); });

      on('btn-play', () => this.showModes('sp'));
      on('mode-daily', () => this.startDaily());
      on('mode-sandbox', () => { this.sandboxFlow = true; this.baseFlow = false; G.daily = null; G.openMapSelect(); });
      on('btn-ach', () => { ZS.Ach.render(); this.show('ach'); });
      on('btn-ach-back', () => this.show('menu'));
      on('btn-modes-back', () => this.show('menu'));
      const pick = (id, mode) => { const el = $(id); const go = () => { A.init(); A.play('click'); this.pickMode(mode); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }); };
      pick('mode-survival', 'survival'); pick('mode-base', 'base');
      on('btn-map-next', () => { G.setMap(this.selectedMap); G.openBuildSelect(); });
      on('btn-map-back', () => this.show('menu'));
      on('btn-build-start', () => this.startFromBuilds());
      on('btn-build-back', () => this.buildBack());
      on('btn-howto', () => this.show('howto'));
      on('btn-settings', () => { this.setFrom = 'menu'; ZS.Settings.render(); this.show('settings'); });
      { const st = $('mode-story'), go = () => { A.init(); A.play('click'); ZS.Story.open(); }; st.addEventListener('click', go); st.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); } on('btn-story-back', () => { ZS.Story.skip(); this.showModes('sp'); }); on('btn-story-demo', () => ZS.Story.demo()); on('btn-se-menu', () => { ZS.Game.toMenu(); });
      on('btn-rebind', () => { this.renderKeys(); this.show('keys'); });
      on('btn-keys-back', () => { ZS.Keys.capturing = null; this.show('settings'); });
      on('key-reset', () => { ZS.Keys.reset(); $('key-msg').textContent = 'Keys reset to the defaults.'; });
      on('btn-account', () => this.showAccount());
      on('btn-acc-back', () => this.show('menu'));
      on('btn-login', () => this.doAuth('login'));
      on('btn-register', () => this.doAuth('register'));
      on('btn-logout', async () => { const L = ZS.Net.st.lobby; if (L && !(ZS.Game.mp)) await ZS.Net.api('lobby_leave', { code: L.code }); ZS.Online.logout(); ZS.Net.reset(); this.showAccount(); });
      on('btn-loadout', () => ZS.Loadout.open());
      on('btn-loadout-back', () => this.show('menu'));
      on('btn-board', () => this.showBoard(ZS.Game.mapId));
      on('btn-my-profile', () => { if (ZS.Online.user) ZS.Profile.show(ZS.Online.user.name, 'account'); });
      on('btn-board-back', () => this.show(this.boardFrom || 'menu'));
      this.bf = { build: '', period: '' };
      ['build', 'period'].forEach((k) => $('bf-' + k).addEventListener('change', () => { this.bf[k] = $('bf-' + k).value; this.showBoard(this.boardMap || ZS.Game.mapId); }));
      $('acc-pass').addEventListener('keydown', (e) => { if (e.key === 'Enter') this.doAuth('login'); e.stopPropagation(); });
      $('acc-name').addEventListener('keydown', (e) => e.stopPropagation());
      ZS.MAP_ORDER.forEach((id) => {
        const t = document.createElement('button');
        t.className = 'tab'; t.dataset.map = id; t.textContent = ZS.MAPS[id].name;
        t.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.showBoard(id); });
        $('board-tabs').appendChild(t);
      });
      { const t = document.createElement('button'); t.className = 'tab'; t.dataset.map = 'daily'; t.textContent = 'Daily'; t.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.showBoard('daily'); }); $('board-tabs').appendChild(t); }
      on('btn-howto-back', () => this.show('menu'));
      on('btn-sound', () => this.toggleSound());
      on('btn-fullscreen', () => this.toggleFullscreen());
      on('btn-resume', () => G.resume());
      on('btn-restart', () => G.newGame(G.build, G.mapId));
      on('btn-pause-sound', () => this.toggleSound());
      on('btn-pause-settings', () => { this.setFrom = 'pause'; ZS.Settings.render(); this.show('settings'); });
      on('btn-pause-controls', () => { this.ctlFrom = 'pause'; this.show('controls'); });
      on('btn-controls-back', () => this.show(this.ctlFrom === 'pause' ? 'pause' : 'menu'));
      on('btn-pause-menu', () => G.toMenu());
      on('btn-next-wave', () => G.closeShopAndStart());
      on('btn-again', () => G.playAgain());
      on('btn-go-menu', () => G.toMenu());

      // Weapon slots in the HUD.
      const wrap = $('weapons');
      C.WEAPON_ORDER.forEach((k, i) => {
        const d = document.createElement('div');
        d.className = 'slot'; d.id = 'slot-' + k;
        d.innerHTML = '<b>' + (i + 1) + '</b><span>' + C.WEAPONS[k].name + '</span>';
        wrap.appendChild(d);
      });
      { const d = document.createElement('div'); d.className = 'slot'; d.id = 'slot-extra'; d.style.display = 'none'; wrap.appendChild(d); }

      this.mapCards();
      this.buildCards();
      this.refreshSoundLabels();
      $('best-score').textContent = this.bestText();
      this.show('menu');
    },

    // ---------- Game mode select (Singleplayer / Multiplayer -> Survival / Base Defence) ----------
    modeCtx: 'sp', baseFlow: false, sandboxFlow: false,
    showModes(ctx) {
      this.modeCtx = ctx; this.baseFlow = false; this.sandboxFlow = false; ZS.Game.daily = null;
      $('mode-sandbox').style.display = ctx === 'sp' ? '' : 'none'; $('mode-sandbox-sub').style.display = ctx === 'sp' ? '' : 'none';
      $('mode-daily').style.display = ctx === 'sp' ? '' : 'none'; $('mode-story').style.display = ctx === 'sp' ? '' : 'none';
      { const d = ZS.Daily.today(), D = ZS.Daily, st = D.status(), ex = $('daily-explain');
        $('mode-daily-sub').textContent = ctx === 'sp' ? 'Today: ' + ZS.MAPS[d.map].name + ' - ' + d.muts.map((k) => D.MUTS[k].n).join(' + ') : '';
        ex.style.display = ctx === 'sp' ? '' : 'none';
        ex.innerHTML = '<h4>Daily Challenge</h4><p>One shared run per day. Everyone gets the same map and the same two twists, and your score goes on a leaderboard that resets at midnight (UTC). Log in to post your score.</p>' +
          '<p><b>Today\'s twists</b></p><ul>' + d.muts.map((k) => '<li><b>' + D.MUTS[k].n + '</b>: ' + D.MUTS[k].d + '</li>').join('') + '</ul>' +
          '<p><b>Today\'s goals</b> (checked when your run ends)</p><ul>' + D.goals().map((g) => '<li>' + D.goalText(g) + '</li>').join('') + '</ul>' +
          '<p>Goals done today: <b>' + st.done + ' / 3</b> &nbsp; Streak (all 3 goals): <b>' + st.streak + ' day' + (st.streak === 1 ? '' : 's') + '</b></p>'; }
      $('modes-title').textContent = ctx === 'mp' ? 'MULTIPLAYER' : 'SINGLEPLAYER & STORY';
      $('mode-survival-sub').textContent = ctx === 'mp' ? 'ONLINE CO-OP, UP TO 4 PLAYERS' : 'SOLO RUN';
      $('mode-base-sub').textContent = ctx === 'mp' ? 'ONLINE CO-OP, SHARED BASE, UP TO 4 PLAYERS' : 'SOLO. YOUR BASE, YOUR RULES';
      this.show('modes');
    },
    pickMode(mode) {
      if (this.modeCtx === 'mp') { this.mpMode = mode; this.showMPHub(); return; }
      if (mode === 'survival') { this.baseFlow = false; this.sandboxFlow = false; ZS.Game.openMapSelect(); }
      else this.startBaseFlow();
    },
    startDaily() {
      const G = ZS.Game, d = ZS.Daily.today();
      this.baseFlow = false; this.sandboxFlow = false; G.daily = d; G.mode = 'survival'; this.selectedMap = d.map; G.setMap(d.map); G.state = 'menu'; this.showBuilds();
    },
    startBaseFlow() { this.baseFlow = true; this.sandboxFlow = false; ZS.Game.state = 'menu'; this.showBuilds(); },
    startFromBuilds() {
      const G = ZS.Game;
      if (this.baseFlow) G.newGame(this.selected, 'base'); else G.newGame(this.selected, this.selectedMap);
    },
    buildBack() { if (this.baseFlow || ZS.Game.daily) { ZS.Game.daily = null; this.showModes('sp'); } else this.showMaps(); },

    // ---------- Accounts & leaderboard ----------
    showAccount() {
      const O = ZS.Online;
      $('acc-form').style.display = O.user ? 'none' : 'block';
      $('acc-in').style.display = O.user ? 'block' : 'none';
      $('acc-title').textContent = O.user ? 'YOUR ACCOUNT' : 'LOG IN';
      if (O.user) $('acc-who').textContent = O.user.name;
      if (ZS.AdminUI) ZS.AdminUI.refresh();
      $('acc-msg').textContent = '';
      this.show('account');
    },
    async doAuth(action) {
      const msg = $('acc-msg'); msg.textContent = 'Please wait...';
      const j = await ZS.Online.auth(action, $('acc-name').value, $('acc-pass').value);
      if (!j.ok) { msg.textContent = j.error || 'Something went wrong'; return; }
      $('acc-pass').value = '';
      ZS.Net.reset(); ZS.Net.start();
      this.showAccount();
    },
    async showBoard(map) {
      this.boardFrom = this.current === 'gameover' ? 'gameover' : this.current === 'board' ? this.boardFrom : 'menu';
      document.querySelectorAll('#board-tabs .tab').forEach((t) => t.classList.toggle('on', t.dataset.map === map));
      const tbl = $('board-table'), msg = $('board-msg');
      tbl.innerHTML = ''; msg.textContent = 'Loading...';
      const adm = ZS.AdminUI && ZS.AdminUI.isAdmin(), bmap = map === 'daily' ? ZS.Daily.board() : map;
      const head = '<tr class="hd"><td>#</td><td>Player</td><td>Score</td><td>Wave</td><td>Kills</td><td>Time</td><td>Build</td>' + (adm ? '<td></td>' : '') + '</tr>';
      this.show('board');
      this.boardMap = map; $('bf-build').value = this.bf.build; $('bf-period').value = this.bf.period;
      const j = await ZS.Online.top(map === 'daily' ? ZS.Daily.board() : map, this.bf);
      if (this.current !== 'board') return;
      if (!j.ok) { msg.textContent = j.error || 'Leaderboard unavailable'; return; }
      const me = ZS.Online.user && ZS.Online.user.name.toLowerCase();
      tbl.innerHTML = head + j.rows.map((r, i) => '<tr' + (me && r.name.toLowerCase() === me ? ' class="me"' : '') + '><td>' + (i + 1) + '</td><td><a href="#" class="pf-link" data-p="' + r.name.replace(/[^A-Za-z0-9_-]/g, '') + '">' + r.name.replace(/[<>&]/g, '') + '</a></td><td>' + r.score + '</td><td>' + r.wave + '</td><td>' + r.kills + '</td><td>' + Math.floor(r.time / 60) + ':' + String(r.time % 60).padStart(2, '0') + '</td><td>' + (r.build ? r.build[0].toUpperCase() + r.build.slice(1) : '-') + '</td>' + (adm ? '<td><button class="admdel" data-n="' + r.name.replace(/[^A-Za-z0-9_-]/g, '') + '">remove</button></td>' : '') + '</tr>').join('');
      tbl.querySelectorAll('.pf-link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ZS.Profile.show(a.dataset.p, 'board'); }));
      if (adm) tbl.querySelectorAll('.admdel').forEach((b) => b.addEventListener('click', async () => { if (await ZS.AdminUI.removeScore(bmap, b.dataset.n)) this.showBoard(map); }));
      msg.textContent = j.rows.length ? (ZS.Online.user ? '' : 'Log in from the main menu to post your own scores.') : (this.bf.build || this.bf.period ? 'No scores match these filters.' : 'No scores yet. Be the first!');
    },

    // ---------- Map select ----------
    mapCards() {
      const wrap = $('map-cards'); wrap.innerHTML = '';
      ZS.MAP_ORDER.forEach((id, i) => {
        const m = ZS.MAPS[id];
        const el = document.createElement('div');
        el.className = 'build-card map-card ' + m.bodyClass; el.dataset.map = id;
        const stars = '<span class="stars">' + '\u2605'.repeat(Math.min(3, m.level)) + '<i>' + '\u2605'.repeat(Math.max(0, 3 - m.level)) + '</i></span>';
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
    // Per-build presentation: class code, accent colour and 0-100 stat bars.
    OPS: {
      light: { code: 'SCOUT', role: 'Hit and run', accent: '#f0a030', stats: { Speed: 92, Health: 45, Damage: 60, Reload: 85 } },
      medium: { code: 'OPERATIVE', role: 'Jack of all trades', accent: '#4aa0e8', stats: { Speed: 66, Health: 62, Damage: 66, Reload: 66 } },
      heavy: { code: 'JUGGERNAUT', role: 'Immovable wall', accent: '#d8584a', stats: { Speed: 44, Health: 96, Damage: 78, Reload: 55 } },
    },

    // The in-game player sprite, rotated to face up and scaled by build size.
    buildPortrait(id) {
      const spr = ZS.S.player[id][0], sc = C.BUILDS[id].scale;
      const c = document.createElement('canvas'); c.width = 24; c.height = 24; c.className = 'op-sprite';
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      g.translate(12, 12); g.rotate(-Math.PI / 2); g.scale(sc, sc);
      g.drawImage(spr, -8, -8);
      c.style.height = Math.round(132 * (0.9 + (sc - 0.94) * 1.5)) + 'px';
      return c;
    },

    buildCards() {
      const wrap = $('build-cards'); wrap.innerHTML = '';
      C.BUILD_ORDER.forEach((id) => {
        const b = C.BUILDS[id], op = this.OPS[id];
        const el = document.createElement('div');
        el.className = 'op-card op-' + id; el.dataset.build = id;
        el.style.setProperty('--ac', op.accent);
        const bars = Object.keys(op.stats).map((k) => '<div class="bar-row"><span>' + k + '</span><div class="bar-t"><i style="width:' + op.stats[k] + '%"></i></div></div>').join('');
        const abil = b.abilities.map((a, i) => '<li><b>' + (i ? 'E' : 'Q') + '</b><div><em>' + C.ABILITIES[a].name + '</em><span>' + C.ABILITIES[a].desc + '</span></div></li>').join('');
        el.innerHTML = '<div class="op-head"><span class="op-code">' + op.code + '</span><span class="op-key">' + b.key + '</span></div>' +
          '<div class="op-fig"><div class="op-name">' + b.name.replace(' Build', '').toUpperCase() + '</div></div>' +
          '<div class="op-body"><p class="op-role">' + op.role + ' <small>- ' + b.tagline + '</small></p>' +
          '<div class="op-bars">' + bars + '</div>' +
          '<h4>Traits</h4><ul class="op-traits">' + b.traits.map((t) => '<li>' + t + '</li>').join('') + '</ul>' +
          '<h4>Abilities</h4><ul class="op-abil">' + abil + '</ul></div>' +
          '<div class="op-tick">SELECTED</div>';
        el.querySelector('.op-fig').appendChild(this.buildPortrait(id));
        el.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.selectBuild(id); });
        wrap.appendChild(el);
      });
      this.selectBuild(ZS.Game.build);
    },

    selectBuild(id) {
      if (!C.BUILDS[id]) return;
      this.selected = id;
      document.querySelectorAll('.op-card').forEach((c) => c.classList.toggle('selected', c.dataset.build === id));
    },

    showBuilds() {
      this.selectBuild(ZS.Game.build);
      const dl = ZS.Game.daily;
      $('builds-title').textContent = this.baseFlow ? 'CHOOSE YOUR BUILD - BASE DEFENCE' : dl ? 'DAILY CHALLENGE ' + dl.date : 'CHOOSE YOUR BUILD';
      let di = $('daily-info'); if (!di) { di = document.createElement('p'); di.id = 'daily-info'; di.className = 'hint'; $('builds-title').after(di); }
      di.style.display = dl && !this.baseFlow ? 'block' : 'none';
      if (dl) di.textContent = ZS.MAPS[dl.map].name + '  -  ' + ZS.Daily.describe(dl) + '  |  Goals: ' + ZS.Daily.goals().map((g) => ZS.Daily.goalText(g)).join('; ');
      ZS.Events.mount($('builds').querySelector('.builds-wrap'), $('build-cards'));
      document.querySelector('#builds .diff-mount').style.display = this.baseFlow ? 'block' : 'none';
      this.show('builds');
    },

    // The Change Keys screen: one row per action, click then press the new key.
    renderKeys() {
      const root = $('key-list'); if (!root) return; root.textContent = '';
      ZS.Keys.ACTIONS.forEach((a) => {
        const row = document.createElement('div'); row.className = 'set-row';
        const lab = document.createElement('label'); lab.textContent = a.name; row.appendChild(lab);
        const c = document.createElement('span'); c.className = 'set-ctl';
        const b = document.createElement('button'); b.className = 'btn mini key-btn'; b.textContent = ZS.Keys.label(a.id); if (ZS.Keys.key(a.id) !== a.def) b.classList.add('changed');
        b.addEventListener('click', () => {
          ZS.Audio.init(); ZS.Audio.play('click'); b.textContent = 'Press a key...'; b.classList.add('wait');
          ZS.Keys.capturing = (e) => {
            e.preventDefault(); ZS.Keys.capturing = null;
            if (e.code === 'Escape') { this.renderKeys(); return; }
            const err = ZS.Keys.set(a.id, e.code); $('key-msg').textContent = err ? err + ' Choose another key.' : a.name + ': ' + ZS.Keys.pretty(e.code) + '.'; this.renderKeys();
          };
        });
        c.appendChild(b); row.appendChild(c); root.appendChild(row);
      });
    },

    // HUD ability boxes for the chosen build
    setupAbilities() {
      const p = ZS.Game.player, wrap = $('abilities');
      wrap.innerHTML = '';
      p.abil.forEach((a, i) => {
        const d = document.createElement('div');
        d.className = 'ability'; d.id = 'abil-' + i;
        d.innerHTML = '<span class="ak">' + ZS.Keys.label(i ? 'abil2' : 'abil1') + '</span><div class="an">' + C.ABILITIES[a.id].name + '</div><div class="at"></div><div class="cd"></div>';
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
      if (['menu', 'modes', 'maps', 'builds'].includes(name) && ZS.Game.mapId === 'base' && ZS.Game.state === 'menu' && !ZS.Game.mp) ZS.Game.setMap(ZS.Game.surMap);
      if (name === 'menu') $('best-score').textContent = this.bestText();
      document.body.classList.toggle('in-game', !!ZS.Game.player && ZS.Game.state !== 'menu');
      if (ZS.MenuBG) ZS.MenuBG.show(name);
    },

    // Kill feed: the last few kills, each fading after a few seconds.
    feed(name, kind, pts) {
      if (!ZS.Settings.v.killFeed) return;
      const box = $('killfeed'); if (!box) return;
      const row = document.createElement('div'); row.className = 'kf ' + (kind || '');
      const a = document.createElement('span'); a.textContent = name; const b = document.createElement('b'); b.textContent = pts != null ? '+' + pts : '';
      row.appendChild(a); row.appendChild(b); box.appendChild(row);
      while (box.children.length > 5) box.removeChild(box.firstChild);
      setTimeout(() => { row.classList.add('out'); setTimeout(() => row.remove(), 600); }, 4200);
    },
    clearFeed() { const box = $('killfeed'); if (box) box.textContent = ''; },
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
      this.shopPage = 'upgrades'; // the shop always opens on the Upgrades page
      this.renderShop();
      this.show('shop');
    },

    setShopPage(pg) {
      this.shopPage = pg;
      document.querySelectorAll('#shop-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.page === pg));
      document.querySelectorAll('#shop-pages section').forEach((s) => { s.hidden = s.dataset.page !== pg || (s.id === 'shop-traps-sec' && !$('shop-traps').children.length); });
    },

    renderShop() {
      const G = ZS.Game, p = G.player;
      if (!this._shopTabs) {
        this._shopTabs = true;
        document.querySelectorAll('#shop-tabs button').forEach((b) => b.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.setShopPage(b.dataset.page); }));
        window.addEventListener('keydown', (e) => {
          if (this.current !== 'shop' || (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight')) return;
          const ids = G.mode === 'base' ? ['guns', 'upgrades', 'supplies'] : ['guns', 'upgrades', 'supplies'], i = Math.max(0, ids.indexOf(this.shopPage || 'guns'));
          this.setShopPage(ids[(i + (e.code === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]); e.preventDefault();
        });
      }
      const bd = G.mode === 'base';
      $('shop-title').textContent = bd ? 'ARMOURY' : 'WAVE ' + G.wave + ' CLEARED';
      $('shop-coins').textContent = G.coins;
      $('btn-next-wave').textContent = bd ? 'Back to base  [Enter]' : 'Start wave ' + (G.wave + 1) + '  [Enter]';
      $('btn-next-wave').style.display = !bd && G.mp && G.mp.role === 'client' ? 'none' : '';
      this.updateShopTimer();

      const item = (name, desc, price, level, maxed, can, onBuy, extra) => {
        const d = document.createElement('div');
        d.className = 'item' + (maxed ? ' maxed' : '') + (!maxed && !can ? ' poor' : '');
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
        const stats = w.heat ? 'No ammo needed. Overheats if fired too long' : w.flame ? 'Sets zombies on fire. Fuel drops from brutes and bosses' : Math.round(w.dmg * w.pellets) + ' dmg/shot, ' + w.mag + ' rounds';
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
      const tl = $('shop-traps'); tl.innerHTML = '';
      if (G.mode !== 'base') C.TRAP_ORDER.forEach((k) => {
        const d = C.TRAPS[k];
        tl.appendChild(item(d.name, d.desc + ' (' + (p.items[k] || 0) + '/' + ZS.Roles.trapMax(p, k) + '). Press V to place, N to switch', ZS.Roles.trapPrice(p, k), 0, (p.items[k] || 0) >= ZS.Roles.trapMax(p, k), G.coins >= ZS.Roles.trapPrice(p, k), () => G.buy('trap', k), 'FULL'));
      });
      C.SPECIAL_ORDER.forEach((k) => {
        const s = C.SPECIAL[k];
        sl.appendChild(item(s.name + ' Rounds', s.desc + ' (' + p.spec[k] + '/' + s.max + '). Press B to switch', s.price, 0, p.spec[k] >= s.max, G.coins >= s.price, () => G.buy('special', k), 'FULL'));
      });
      p.weaponList().forEach((k) => {
        if (!p.owned[k] || C.WEAPONS[k].heat) return;
        const w = C.WEAPONS[k];
        if (w.flame) { const fullF = p.mag[k] >= p.magSize(k) - 0.5; sl.appendChild(item('Flamethrower Fuel', 'Refill the tank (' + Math.ceil(p.mag[k]) + '/' + p.magSize(k) + ')', w.ammoPrice, 0, fullF, G.coins >= w.ammoPrice, () => G.buy('ammo', k), 'FULL')); return; }
        const full = p.reserve[k] >= w.maxReserve;
        sl.appendChild(item(w.name + ' Ammo', 'Refill reserve (' + p.reserve[k] + '/' + w.maxReserve + ')', w.ammoPrice, 0, full, G.coins >= w.ammoPrice, () => G.buy('ammo', k), 'FULL'));
      });
      this.setShopPage(this.shopPage || 'guns');
    },

    // ---------- Game over ----------
    showGameOver() {
      ZS.Ach.matchEnd(ZS.Game);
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
      $('go-sp').textContent = s.special || 0; $('go-sp-row').style.display = s.special ? '' : 'none';
      const bdm = G.mode === 'base';
      $('go-title').textContent = bdm ? 'BASE OVERRUN' : G.daily ? 'DAILY CHALLENGE OVER' : 'YOU DIED';
      $('go-new').style.display = G.newBest ? 'block' : 'none';
      $('btn-again').textContent = G.mp ? 'Back to lobby' : 'Play again';
      $('go-best').textContent = bdm ? 'The command building held for ' + Math.max(0, G.wave - (G.waveState === 'active' ? 1 : 0)) + ' full waves' : this.bestText();
      $('go-online').textContent = '';
      { const ls = $('go-ld') || (() => { const e = document.createElement('p'); e.id = 'go-ld'; e.className = 'hint'; $('go-online').before(e); return e; })();
        if (!bdm && !G.sandbox && !G.mp) { ls.textContent = ''; ZS.Loadout.earn({ score: G.score, wave: G.wave }).then((n) => { const L = ZS.Loadout, owned = L.ld.owned || {}; let nx = null; Object.keys(L.COST).forEach((k) => { if (!owned[k] && (nx === null || L.COST[k] < L.COST[nx])) nx = k; });
          if (!n && ZS.Loadout.err) { ls.textContent = 'No Loadout coins this run: ' + ZS.Loadout.err; return; }
          ls.textContent = '+' + n + ' Loadout coins (total ' + L.ld.pts + ')' + (nx ? (L.ld.pts >= L.COST[nx] ? '  -  you can unlock the ' + C.WEAPONS[nx].name + '!' : '  -  ' + (L.COST[nx] - L.ld.pts) + ' to the ' + C.WEAPONS[nx].name) : ''); }); } else ls.textContent = ''; }
      const gg = $('go-goals');
      if (G.daily && !bdm) {
        const res = ZS.Daily.check({ wave: G.wave, kills: s.kills, score: G.score, special: s.special || 0, time: s.time, shots: s.shots, hits: s.hits }), v = ZS.Daily.record(res);
        gg.style.display = '';
        gg.innerHTML = '<div><b>Daily goals</b> (' + res.filter((x) => x.done).length + ' / 3)</div>' + res.map((x) => '<div class="' + (x.done ? 'ok' : '') + '">' + (x.done ? '&#10003; ' : '&#10007; ') + x.text + (x.done ? '' : ' (' + x.p + ' / ' + x.t + ')') + '</div>').join('') + (v.streak ? '<div>Streak: ' + v.streak + ' day' + (v.streak === 1 ? '' : 's') + '</div>' : '');
      } else gg.style.display = 'none';
      this.show('gameover');
      $('btn-killcam').style.display = G.canReplay() ? '' : 'none';
      const on = $('go-online'), O = ZS.Online;
      if (bdm) on.textContent = 'Base Defence runs are not posted to the leaderboard.';
      else if (G.ldStart && !G.daily) on.textContent = 'Runs that start with a Loadout gun are not posted to the leaderboard.';
      else if (!O.user) on.innerHTML = 'Log in from the main menu to post scores to the leaderboard.';
      else {
        on.textContent = 'Posting score...';
        O.addStats({ map: ZS.Game.mapId, games: 1, time: Math.floor(s.time), bosses: s.bosses || 0, shots: s.shots || 0, hits: s.hits || 0 });
        O.submit(G.daily ? ZS.Daily.board() : G.mapId, G.score, G.wave, { kills: s.kills, time: Math.floor(s.time), build: G.build, sw: G.ldStart || '' }).then((j) => {
          on.innerHTML = j.ok ? 'Score posted to the leaderboard as ' + O.user.name + '. <a href="#" id="go-lb" style="color:#f1c40f">View</a>' : 'Could not post score: ' + (j.error || 'error');
          const a = $('go-lb'); if (a) a.addEventListener('click', (e) => { e.preventDefault(); this.showBoard(G.daily ? 'daily' : G.mapId); });
        });
      }
    },

    // ---------- HUD ----------
    updateHUD() {
      const G = ZS.Game, p = G.player, c = this.cache;
      const visible = !!p && G.state !== 'menu' && G.state !== 'gameover' && G.state !== 'replay';
      if (c.visible !== visible) { $('hud').style.display = visible ? 'block' : 'none'; c.visible = visible; }
      $('hurt').style.opacity = G.hurtFlash;
      if (!visible) { if (c.spec) { c.spec = ''; $('spec').style.display = 'none'; } return; }

      const set = (id, v) => { if (c[id] !== v) { $(id).textContent = v; c[id] = v; } };
      const hpPct = Math.round((p.hp / p.maxHp) * 100);
      if (c.hp !== hpPct + ':' + p.maxHp) {
        $('hp-fill').style.width = hpPct + '%';
        $('hp-fill').style.background = hpPct > 50 ? '#3fae4f' : hpPct > 25 ? '#e0a030' : '#d63a3a';
        c.hp = hpPct + ':' + p.maxHp;
      }
      document.body.classList.toggle('low-hp', hpPct <= 25 && !p.dead);
      $('hp-fill').classList.toggle('regen', !!p.regen && !p.dead);
      set('hp-text', Math.ceil(p.hp) + ' / ' + p.maxHp + (p.regen && !p.dead ? '  +' : ''));
      this.updateBaseHUD();
      { const t = G.mp && p.dead && G.state === 'playing' ? G.specTarget() : null, sp = $('spec'), show = !!t;
        if (c.spec !== (show ? t.name || 'Teammate' : '')) { c.spec = show ? t.name || 'Teammate' : ''; sp.style.display = show ? 'block' : 'none'; $('spec-name').textContent = c.spec; }
        $('spec-keys').style.display = show && G.specTargets().length > 1 ? '' : 'none'; }
      set('stat-wave', G.story ? 'STORY' : G.sandbox ? 'SANDBOX' : 'WAVE ' + G.wave);
      set('stat-score', G.story ? 'CHAPTER ' + (ZS.StoryMode.S ? (ZS.StoryMode.S.ch.no || ZS.StoryMode.S.ch.id) : '') : G.sandbox ? 'NOTHING IS SAVED' : 'SCORE ' + G.score);
      set('stat-coins', G.story ? '' : G.sandbox ? '$ UNLIMITED' : '$ ' + G.coins);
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

      { // selected trap
        const tid = G.selectedTrap(), tn = p.items[tid] || 0, el = $('it-trap'), key = tid + tn + (G.mode === 'base');
        if (c.ittrap !== key) { c.ittrap = key; el.querySelector('i').textContent = C.TRAPS[tid].name; el.querySelector('span').textContent = tn; el.classList.toggle('has', tn > 0); el.style.display = G.mode === 'base' ? 'none' : ''; }
      }
      const k = p.cur, w = C.WEAPONS[k];
      let ammo, warn;
      if (w.heat) { const n = Math.round(p.heat * 10); ammo = p.overheat ? 'OVERHEATED' : 'HEAT ' + '\u25A0'.repeat(n) + '\u25A1'.repeat(10 - n); warn = p.overheat || p.heat > 0.8; }
      else if (w.flame) { ammo = 'FUEL ' + Math.ceil(p.mag[k]); warn = p.mag[k] < 15; }
      else { ammo = p.reloadT > 0 ? 'RELOADING' : p.mag[k] + ' / ' + p.reserve[k]; warn = p.reloadT <= 0 && p.mag[k] === 0; }
      set('ammo-big', ammo);
      { let la = '';
        if (!w.heat && !w.flame && p.reloadT <= 0 && !p.dead) { if (p.mag[k] === 0) la = p.reserve[k] > 0 ? 'RELOAD [' + ZS.Keys.label('reload') + ']' : 'NO AMMO'; else if (p.mag[k] <= Math.max(1, Math.floor(p.magSize(k) * 0.2)) && p.reserve[k] === 0) la = 'LAST ROUNDS'; }
        else if (w.flame && p.mag[k] < 15 && !p.dead) la = 'LOW FUEL';
        set('lowammo', la); $('lowammo').style.display = la ? 'block' : 'none'; }
      $('ammo-big').classList.toggle('warn', !!warn);
      // Boss health bar
      let boss = null;
      for (let i = 0; i < G.zombies.length; i++) if (G.zombies[i].boss) { boss = G.zombies[i]; break; }
      const bb = $('boss-bar');
      if (boss) {
        bb.classList.add('show');
        set('boss-name', C.ZOMBIES[boss.type].name.toUpperCase() + (boss.enraged ? '  (ENRAGED)' : ''));
        $('boss-fill').style.width = Math.max(0, Math.round(100 * boss.hp / boss.maxHp)) + '%';
      } else bb.classList.remove('show');
      const sp = p.special && !w.heat && !w.flame && !w.explosive ? p.special : null;
      set('ammo-name', sp ? w.name + ' - ' + C.SPECIAL[sp].name + ' x' + p.spec[sp] : w.name);
      $('ammo-name').style.color = sp ? C.SPECIAL[sp].color : '';
      const sl = G.story && p.storyList ? p.storyList : null;
      C.WEAPON_ORDER.forEach((id) => {
        const el = $('slot-' + id), n = sl ? sl.indexOf(id) : -1;
        if (sl) { el.style.display = n < 0 ? 'none' : ''; el.style.order = n; const b = el.firstChild; if (b && b.textContent !== '' + (n + 1)) b.textContent = n + 1; }
        else if (el.style.display === 'none' || el.style.order) { el.style.display = ''; el.style.order = ''; el.firstChild.textContent = C.WEAPON_ORDER.indexOf(id) + 1; }
        el.classList.toggle('owned', p.owned[id]);
        el.classList.toggle('active', id === k);
      });
      { const ex = $('slot-extra');
        if (p.extra) { if (ex.dataset.w !== p.extra) { ex.dataset.w = p.extra; ex.innerHTML = '<b>0</b><span>' + C.WEAPONS[p.extra].name + '</span>'; } ex.style.display = ''; ex.classList.add('owned'); ex.classList.toggle('active', p.extra === k); }
        else ex.style.display = 'none'; }
    },
  };

  ZS.UI = UI;
})();
