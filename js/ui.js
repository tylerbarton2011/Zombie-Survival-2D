/* DOM UI: menus, HUD, shop, banners, game over. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U;
  const $ = (id) => document.getElementById(id);

  const UI = {
    screens: ['menu', 'howto', 'pause', 'shop', 'gameover'],
    cache: {}, bannerTimer: null,

    init() {
      const G = ZS.Game, A = ZS.Audio;
      const on = (id, fn) => $(id).addEventListener('click', () => { A.init(); A.play('click'); fn(); });

      on('btn-play', () => G.newGame());
      on('btn-howto', () => this.show('howto'));
      on('btn-howto-back', () => this.show('menu'));
      on('btn-sound', () => this.toggleSound());
      on('btn-fullscreen', () => this.toggleFullscreen());
      on('btn-resume', () => G.resume());
      on('btn-restart', () => G.newGame());
      on('btn-pause-sound', () => this.toggleSound());
      on('btn-pause-menu', () => G.toMenu());
      on('btn-next-wave', () => G.closeShopAndStart());
      on('btn-again', () => G.newGame());
      on('btn-go-menu', () => G.toMenu());

      // Weapon slots in the HUD.
      const wrap = $('weapons');
      C.WEAPON_ORDER.forEach((k, i) => {
        const d = document.createElement('div');
        d.className = 'slot'; d.id = 'slot-' + k;
        d.innerHTML = '<b>' + (i + 1) + '</b><span>' + C.WEAPONS[k].name + '</span>';
        wrap.appendChild(d);
      });

      this.refreshSoundLabels();
      $('best-score').textContent = this.bestText();
      this.show('menu');
    },

    bestText() {
      const b = ZS.Game.best;
      return b.score > 0 ? 'BEST: ' + b.score + ' pts  -  WAVE ' + b.wave : 'NO HIGH SCORE YET';
    },

    show(name) {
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
      $('go-score').textContent = G.score;
      $('go-kills').textContent = s.kills + '  (W ' + s.byType.walker + ' / R ' + s.byType.runner + ' / B ' + s.byType.brute + ')';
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
