/* Player settings (saved in this browser only): volume, screen shake, damage numbers, kill feed. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const $ = (id) => document.getElementById(id);
  const DEF = { volume: 100, shake: 100, dmgNums: true, killFeed: true, season: true, hats: true, dark: true, blur: true, fps: false, calm: false, cb: false, zring: false, hud: 100 };
  const S = {
    v: Object.assign({}, DEF, ZS.U.store.get('zs2d_settings', {})),
    save() { ZS.U.store.set('zs2d_settings', this.v); },
    set(k, val) { this.v[k] = val; this.save(); this.apply(); this.render(); },
    apply() { const b = document.body, v = this.v; b.classList.toggle('calm', !!v.calm); b.classList.toggle('cb', !!v.cb); b.classList.toggle('hud-l', v.hud === 125); b.classList.toggle('hud-xl', v.hud === 150); const f = $('fps'); if (f && !v.fps) f.style.display = 'none'; if (ZS.Audio && ZS.Audio.applyVolume) ZS.Audio.applyVolume(); if (ZS.setVersionLabel) ZS.setVersionLabel(); },
    init() {
      const on = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); fn(); }); };
      const vol = $('set-volume');
      vol.addEventListener('input', () => { this.v.volume = Number(vol.value); this.apply(); this.render(true); });
      vol.addEventListener('change', () => { this.save(); ZS.Audio.init(); ZS.Audio.play('pickup'); });
      vol.addEventListener('keydown', (e) => e.stopPropagation());
      on('set-shake', () => this.set('shake', this.v.shake === 100 ? 50 : this.v.shake === 50 ? 0 : 100));
      on('set-dmg', () => this.set('dmgNums', !this.v.dmgNums));
      on('set-feed', () => this.set('killFeed', !this.v.killFeed));
      on('set-hats', () => this.set('hats', this.v.hats === false));
      on('set-dark', () => this.set('dark', this.v.dark === false));
      on('set-blur', () => this.set('blur', this.v.blur === false));
      on('set-fps', () => this.set('fps', !this.v.fps));
      on('set-calm', () => this.set('calm', !this.v.calm));
      on('set-cb', () => this.set('cb', !this.v.cb));
      on('set-zring', () => this.set('zring', !this.v.zring));
      on('set-hud', () => this.set('hud', this.v.hud === 100 ? 125 : this.v.hud === 125 ? 150 : 100));
      on('set-season', () => this.set('season', this.v.season === false));
      on('btn-set-back', () => { const f = ZS.UI.setFrom; ZS.UI.setFrom = 'menu'; ZS.UI.show(f === 'pause' && ZS.Game.state === 'paused' ? 'pause' : 'menu'); });
      on('set-reset', () => { this.v = Object.assign({}, DEF); this.save(); this.apply(); this.render(); });
      this.render(); this.apply(); if (ZS.Keys) ZS.Keys.labels();
    },
    render(skipSlider) {
      const v = this.v;
      if (!skipSlider) $('set-volume').value = v.volume;
      $('set-volume-val').textContent = v.volume + '%';
      $('set-shake').textContent = v.shake === 100 ? 'Full' : v.shake === 50 ? 'Low' : 'Off';
      $('set-dmg').textContent = v.dmgNums ? 'On' : 'Off';
      $('set-hats').textContent = v.hats === false ? 'Off' : 'On';
      $('set-dark').textContent = v.dark === false ? 'Off' : 'On';
      $('set-blur').textContent = v.blur === false ? 'Off' : 'On';
      $('set-fps').textContent = v.fps ? 'On' : 'Off';
      $('set-calm').textContent = v.calm ? 'On' : 'Off';
      $('set-cb').textContent = v.cb ? 'On' : 'Off';
      $('set-zring').textContent = v.zring ? 'On' : 'Off';
      $('set-hud').textContent = v.hud === 125 ? 'Large' : v.hud === 150 ? 'Extra large' : 'Normal';
      $('set-feed').textContent = v.killFeed ? 'On' : 'Off';
      $('set-season').textContent = v.season === false ? 'Off' : (ZS.Season && ZS.Season.name() ? 'Auto: ' + ZS.Season.name() : 'Auto');
    },
  };
  ZS.Settings = S;
})();
