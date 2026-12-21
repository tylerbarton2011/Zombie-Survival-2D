/* LOADOUT: weapons you unlock permanently with Loadout Coins (earned from runs) and pick as your starting weapon.
   Logged in: saved on your account. Logged out: saved on this device. Solo survival only (not Daily, co-op, Sandbox or Base Defence). */
(function () {
  'use strict';
  const ZS = window.ZS, C = ZS.CFG, U = ZS.U;
  const $ = (id) => document.getElementById(id);
  const GROUPS = [
    { id: 'pistol', name: 'Pistols', weapons: ['pistol', 'revolver', 'machinepistol', 'marksmanpistol', 'handcannon'] },
    { id: 'smg', name: 'SMGs', weapons: ['smg', 'microsmg', 'tacticalsmg', 'heavysmg', 'pdw'] },
    { id: 'shotgun', name: 'Shotguns', weapons: ['shotgun', 'sawnoff', 'pump', 'slug', 'autoshotgun'] },
    { id: 'rifle', name: 'Rifles', weapons: ['carbine', 'rifle', 'sniper', 'battlerifle', 'marksmanrifle'] },
    { id: 'heavy', name: 'Heavy weapons', weapons: ['grenadelauncher', 'flamethrower', 'rocket', 'minigun', 'railgun'] },
  ];
  // Loadout Coins. Keep in sync with api/lb.js.
  const COST = {
    pistol: 0, revolver: 200, machinepistol: 350, marksmanpistol: 600, handcannon: 1000,
    smg: 400, microsmg: 500, tacticalsmg: 750, heavysmg: 1100, pdw: 1600,
    shotgun: 300, sawnoff: 400, pump: 650, slug: 1000, autoshotgun: 1500,
    carbine: 400, rifle: 600, sniper: 800, battlerifle: 1000, marksmanrifle: 1300,
    grenadelauncher: 900, flamethrower: 1000, rocket: 1200, minigun: 1800, railgun: 2500,
  };
  const KEY = 'zs2d_loadout';

  const Loadout = {
    GROUPS, COST, tab: 'pistol', ld: { pts: 0, owned: { pistol: true }, start: 'pistol' }, msg: '',
    local() { const v = U.store.get(KEY, null); const d = { pts: 0, owned: { pistol: true }, start: 'pistol' }; return v && typeof v === 'object' ? Object.assign(d, v, { owned: Object.assign({ pistol: true }, v.owned || {}) }) : d; },
    saveLocal() { U.store.set(KEY, this.ld); },
    online() { return !!ZS.Online.user; },
    async load() {
      this.ld = this.local();
      if (this.online()) { const j = await ZS.Online.call('POST', { action: 'ld_get', token: ZS.Online.user.token }); if (j && j.ok) this.ld = j.ld; }
      return this.ld;
    },
    // Loadout Coins for a finished solo survival run: score / 50, and half value above 20,000 score (so one huge run cannot unlock everything).
    gain(score) { const sc = Math.max(0, Math.min(150000, Math.floor(score || 0))); return sc <= 20000 ? Math.floor(sc / 50) : 400 + Math.floor((sc - 20000) / 100); },
    async earn(run) {
      const g = this.gain(run.score);
      if (this.online()) { const j = await ZS.Online.seq(() => ZS.Online.call('POST', { action: 'ld_earn', token: ZS.Online.user.token, score: run.score, wave: run.wave, run: ZS.Game.runId || '' })); this.err = ''; if (j && j.ok) { this.ld = j.ld; return j.gain; } this.err = (j && j.error) || 'No connection'; return 0; } // the server did not pay out: no coins, and none are made up locally
      this.ld = this.local(); this.ld.pts += g; this.saveLocal(); return g;
    },
    async buy(id) {
      if (this.ld.owned[id] || this.ld.pts < COST[id]) return false;
      if (this.online()) { const j = await ZS.Online.call('POST', { action: 'ld_buy', token: ZS.Online.user.token, id }); if (!j.ok) { this.msg = j.error || 'Could not buy'; return false; } this.ld = j.ld; return true; }
      this.ld.pts -= COST[id]; this.ld.owned[id] = true; this.saveLocal(); return true;
    },
    async equip(id) {
      if (!this.ld.owned[id]) return false;
      if (this.online()) { const j = await ZS.Online.call('POST', { action: 'ld_equip', token: ZS.Online.user.token, id }); if (!j.ok) { this.msg = j.error || 'Could not equip'; return false; } this.ld = j.ld; return true; }
      this.ld.start = id; this.saveLocal(); return true;
    },
    // Called from Game.newGame for solo survival runs.
    applyStart(g, p) {
      if (g.sandbox || g.story || g.daily || g.mp || g.mode === 'base') return;
      const id = this.ld.start; if (!id || id === 'pistol' || !this.ld.owned[id] || !C.WEAPONS[id]) return;
      p.owned[id] = true; if (C.WEAPON_ORDER.indexOf(id) < 0) p.extra = id; // Loadout-only guns get their own key: 0
      p.setWeapon(id); g.ldStart = id;
    },
    // ---------------- screen ----------------
    stats(w) {
      const total = w.dmg * w.pellets, rate = 1 / w.interval;
      let dmg = w.flame ? w.dmg + ' x' + w.pellets + ' + burn' : w.pellets > 1 ? w.dmg + ' x' + w.pellets : String(w.dmg);
      return { dmg, rate: rate >= 10 ? Math.round(rate) + '/s' : rate.toFixed(1) + '/s', dmgBar: Math.min(1, total / 120), rateBar: Math.min(1, rate / 20), mag: w.heat ? 'Heat' : w.flame ? w.mag + ' fuel' : w.mag };
    },
    draw(cv, id) {
      if (ZS.GunArt && ZS.GunArt.draw(cv, id)) return;
      const spr = ZS.S && ZS.S.weapons && ZS.S.weapons[id], x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
      if (!spr) return; x.imageSmoothingEnabled = false;
      const sc = Math.max(1, Math.floor(Math.min((cv.width - 12) / spr.width, (cv.height - 8) / spr.height)));
      x.drawImage(spr, Math.round((cv.width - spr.width * sc) / 2), Math.round((cv.height - spr.height * sc) / 2), spr.width * sc, spr.height * sc);
    },
    async open() { ZS.UI.show('loadout'); this.msg = ''; this.render(); await this.load(); this.render(); },
    render() {
      const L = this.ld, root = $('ld-groups'); if (!root) return;
      $('ld-pts').textContent = L.pts; $('ld-start').textContent = C.WEAPONS[L.start] ? C.WEAPONS[L.start].name : 'Pistol';
      $('ld-where').textContent = this.online() ? 'Saved to your account' : 'Saved on this device. Log in to keep it on your account';
      $('ld-msg').textContent = this.msg;
      root.textContent = '';
      const tabs = $('ld-tabs'); tabs.textContent = '';
      GROUPS.forEach((gr) => {
        const t = document.createElement('button'); t.className = 'ld-tab' + (gr.id === this.tab ? ' on' : ''); const n = gr.weapons.filter((w) => L.owned[w]).length; t.textContent = gr.name + ' ' + n + '/' + gr.weapons.length;
        t.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); this.tab = gr.id; this.render(); }); tabs.appendChild(t);
      });
      const gr = GROUPS.find((x) => x.id === this.tab) || GROUPS[0];
      const row = document.createElement('div'); row.className = 'ld-row';
      gr.weapons.forEach((id) => {
        const w = C.WEAPONS[id], st = this.stats(w), own = !!L.owned[id], eq = L.start === id;
        const card = document.createElement('div'); card.className = 'ld-card' + (eq ? ' equipped' : own ? ' owned' : '');
        const cv = document.createElement('canvas'); cv.width = 384; cv.height = 144; cv.className = 'ld-prev'; this.draw(cv, id);
        card.appendChild(cv);
        const nm = document.createElement('div'); nm.className = 'ld-name'; nm.textContent = w.name; card.appendChild(nm);
        const bars = document.createElement('div'); bars.className = 'ld-stats';
        bars.innerHTML = '<div><span>Damage</span><b>' + st.dmg + '</b><i><u style="width:' + Math.round(st.dmgBar * 100) + '%"></u></i></div>' +
          '<div><span>Fire rate</span><b>' + st.rate + '</b><i><u style="width:' + Math.round(st.rateBar * 100) + '%"></u></i></div>' +
          '<div><span>Magazine</span><b>' + st.mag + '</b></div>';
        card.appendChild(bars);
        const b = document.createElement('button'); b.className = 'btn mini ld-buy';
        if (eq) { b.textContent = 'EQUIPPED'; b.disabled = true; }
        else if (own) { b.textContent = 'EQUIP'; b.addEventListener('click', async () => { ZS.Audio.init(); ZS.Audio.play('click'); await this.equip(id); this.render(); }); }
        else { b.textContent = 'UNLOCK ' + COST[id]; b.disabled = L.pts < COST[id]; b.addEventListener('click', async () => { ZS.Audio.init(); const ok = await this.buy(id); ZS.Audio.play(ok ? 'buy' : 'deny'); this.render(); }); }
        card.appendChild(b);
        row.appendChild(card);
      });
      root.appendChild(row);
    },
  };
  ZS.Loadout = Loadout;
  Loadout.ld = Loadout.local();
})();
