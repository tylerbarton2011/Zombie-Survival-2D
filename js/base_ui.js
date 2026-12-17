/* BASE DEFENCE interface: command-building bar, phase indicator, build / upgrade / repair menus, tooltips and keys. */
(function () {
  const ZS = window.ZS, Base = ZS.Base, UI = ZS.UI, Game = ZS.Game;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[<>&"]/g, '');

  Base.tool = 'place'; Base.sel = 'wall'; Base.rot = 0; Base.ghost = null; Base.hover = null;
  const mouse = { x: 0, y: 0 };
  const TOOLS = [['place', 'BUILD', 'B'], ['upgrade', 'UPGRADE', 'U'], ['repair', 'REPAIR', 'X'], ['sell', 'SELL', 'V'], ['surv', 'SURVIVORS', 'J']];

  function build() {
    const hud = $('hud');
    const top = document.createElement('div'); top.id = 'bd-top';
    top.innerHTML = '<div class="bd-core"><span>COMMAND BUILDING</span><div class="bd-bar"><i id="bd-core-fill"></i><b id="bd-core-text"></b></div></div>' +
      '<div id="bd-phase"></div><button id="bd-start" class="btn mini">Start wave [Enter]</button>';
    hud.appendChild(top);
    const bar = document.createElement('div'); bar.id = 'bd-bar';
    bar.innerHTML = '<div id="bd-modes"></div><div id="bd-items"></div><div id="sv-panel"></div><div id="bd-info"></div>';
    hud.appendChild(bar);
    const ks = document.createElement('div'); ks.id = 'bd-keys'; ks.innerHTML = '<span><b>N</b> Shop (Armoury)</span><span><b>B</b> Build</span><span><b>Enter</b> Start wave</span><span><b>H</b> Help</span>'; hud.appendChild(ks);
    const tip = document.createElement('div'); tip.id = 'bd-tip'; document.body.appendChild(tip);
    const dn = document.createElement('div'); dn.id = 'bd-down'; hud.appendChild(dn);

    const modes = $('bd-modes');
    TOOLS.forEach(([id, label, key]) => {
      const b = document.createElement('button'); b.className = 'bd-mode'; b.dataset.tool = id; b.innerHTML = label + ' <em>' + key + '</em>';
      b.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); Base.setTool(id); });
      modes.appendChild(b);
    });
    const ra = document.createElement('button'); ra.className = 'bd-mode act'; ra.id = 'bd-repall'; ra.addEventListener('click', () => { Base.request(Game, { op: 'repairAll' }); });
    modes.appendChild(ra);
    const ar = document.createElement('button'); ar.className = 'bd-mode act'; ar.id = 'bd-armoury'; ar.innerHTML = 'SHOP / ARMOURY <em>[N]</em>'; ar.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); UI.openArmoury(); });
    modes.appendChild(ar);
    const hp = document.createElement('button'); hp.className = 'bd-mode act'; hp.id = 'bd-help'; hp.innerHTML = 'HELP <em>H</em>'; hp.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); ZS.Tutorial.start(true); });
    modes.appendChild(hp);
    const cl = document.createElement('button'); cl.className = 'bd-mode act'; cl.id = 'bd-close'; cl.innerHTML = 'CLOSE <em>B</em>'; cl.addEventListener('click', () => { Game.buildOn = false; });
    modes.appendChild(cl);

    const items = $('bd-items');
    Base.ORDER.forEach((id, i) => {
      const T = Base.TYPES[id];
      const b = document.createElement('button'); b.className = 'bd-item'; b.dataset.type = id;
      const c = document.createElement('canvas'); c.width = 34; c.height = 34;
      b.appendChild(c);
      b.insertAdjacentHTML('beforeend', '<span class="bn">' + T.short + '</span><span class="bp">$' + T.price + '</span><em>' + (i + 1) + '</em>');
      b.addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); Base.setTool('place'); Base.sel = id; });
      items.appendChild(b);
    });
    $('bd-start').addEventListener('click', () => { ZS.Audio.init(); Base.request(Game, { op: 'start' }); });
    window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    // clicks on the game canvas place / upgrade / repair / sell
    $('game').addEventListener('mousedown', (e) => {
      if (Game.mode !== 'base' || !Game.buildOn || Game.state !== 'playing') return;
      if (e.button === 2) { Game.buildOn = false; return; }
      if (e.button === 0) Base.click(Game);
    });
  }

  Base.setTool = function (t) { this.tool = t; Game.buildOn = true; };
  Base.click = function (g) {
    if (this.tool === 'surv') return;
    if (this.tool === 'place') {
      const gh = this.ghost;
      if (!gh) return;
      if (gh.err) { ZS.Audio.play('deny'); UI.toast(gh.err, null, 1500); return; }
      this.request(g, { op: 'place', type: this.sel, gx: gh.gx, gy: gh.gy, rot: gh.rot });
    } else if (this.hover) {
      this.request(g, { op: this.tool, id: this.hover.id });
    }
  };

  // Keyboard. Returns true when the key was used by Base Defence.
  Base.onKey = function (code) {
    const g = Game;
    if (UI.current === 'shop') { if (code === 'Escape' || code === 'KeyN' || code === 'Enter') { UI.closeArmoury(); return true; } return true; }
    if (code === 'KeyB') { if (!g.player.dead) { g.buildOn = !g.buildOn; if (g.buildOn) this.tool = 'place'; } return true; }
    if (code === 'KeyN') { UI.openArmoury(); return true; }
    if (code === 'KeyJ' && !g.player.dead) { g.buildOn = true; this.tool = 'surv'; return true; }
    if (code === 'Enter') { if (g.waveState === 'build') this.request(g, { op: 'start' }); return true; }
    if (!g.buildOn) return false;
    if (code === 'Escape') { g.buildOn = false; return true; }
    if (code === 'KeyJ') { this.tool = 'surv'; return true; }
    if (code === 'KeyH') { ZS.Tutorial.start(true); return true; }
    if (code === 'KeyU') { this.tool = 'upgrade'; return true; }
    if (code === 'KeyX') { this.tool = 'repair'; return true; }
    if (code === 'KeyV') { this.tool = 'sell'; return true; }
    if (code === 'KeyR') { this.rot = this.rot ? 0 : 1; return true; }
    if (/^Digit[1-9]$/.test(code)) { const t = this.ORDER[Number(code.slice(5)) - 1]; if (t) { this.tool = 'place'; this.sel = t; } return true; }
    return false;
  };

  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const cache = {};
  const setText = (id, v) => { if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } };

  // ---- survivor management panel
  const SK = ['#f0c8a0', '#d9a577', '#b27a50', '#8a5a38', '#5e3b24'], HR = ['#2a1d12', '#5a3a1c', '#a8742a', '#d8c070', '#8a2a1a', '#c8c8c8', '#101010'], SH = ['#5c6b3a', '#7a6a44', '#4a5a6a', '#6a4a3a', '#6a6a6a', '#3f5f48'];
  function portrait(L) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 18; const x = c.getContext('2d');
    x.fillStyle = SH[L.shirt % SH.length]; x.fillRect(2, 10, 12, 8); x.fillStyle = SK[L.skin % SK.length]; x.fillRect(4, 2, 8, 8);
    x.fillStyle = '#111'; x.fillRect(6, 5, 1, 2); x.fillRect(10, 5, 1, 2);
    if (L.hat === 0) { x.fillStyle = '#4a5a3a'; x.fillRect(3, 0, 10, 4); } else if (L.hat === 1) { x.fillStyle = '#7a2a22'; x.fillRect(4, 1, 8, 3); } else { x.fillStyle = HR[L.hair % HR.length]; x.fillRect(4, 1, 8, 3); if (L.hat === 3) x.fillRect(3, 2, 1, 6); }
    return c;
  }
  let svKey = '', svHold = 0;
  Base.renderSurvivors = function () {
    const S = ZS.Survivors, G = Game, el = $('sv-panel');
    const rows = S.list.map((s) => s.id + s.job + s.by + S.status(s));
    const k = rows.join('|') + ':' + G.coins + ':' + S.goldMade + ':' + G.waveState + ':' + G.wave;
    if (svHold > Date.now()) return; // keep the 'SURE?' confirmation on screen
    if (k === svKey) return; svKey = k;
    const cost = S.nextCost(), full = S.list.length >= S.CFG.MAX;
    const rate = S.goldRate() * 60, cap = S.goldCap(G);
    let h = '<div class="sv-head"><b>SURVIVORS ' + S.list.length + '/' + S.CFG.MAX + '</b>' +
      '<span>Rations: -' + S.upkeep() + ' coins per wave</span>' +
      '<span>Gold crew: ~' + rate.toFixed(1) + '/min (' + S.goldMade + '/' + cap + ' this wave)</span>' +
      '<span>Repair crew: ' + S.jobCount('repair') + ' (up to 85% health only)</span>' +
      '<button id="sv-recruit" class="bd-mode act' + (full || G.coins < cost ? ' poor' : '') + '">' + (full ? 'CAMP FULL' : 'RECRUIT <em>$' + cost + '</em>') + '</button></div>';
    h += '<div class="sv-list">';
    if (!S.list.length) h += '<div class="sv-empty">Nobody lives here yet. Recruit a survivor to get started.</div>';
    S.list.forEach((s) => {
      h += '<div class="sv-row" data-id="' + s.id + '"><span class="sv-av" data-look="' + s.id + '"></span><div class="sv-info"><b>' + esc(s.name) + '</b><i>' + esc(S.status(s)) + (s.by ? ' · set by ' + esc(s.by) : '') + '</i></div><div class="sv-jobs">';
      ['idle', 'gold', 'repair'].forEach((j) => { h += '<button class="bd-mode sv-job' + (s.job === j ? ' on' : '') + '" data-job="' + j + '">' + S.JOBS[j] + '</button>'; });
      h += '<button class="bd-mode sv-kick" title="Send away">&#10005;</button></div></div>';
    });
    el.innerHTML = h + '</div>';
    el.querySelectorAll('.sv-av').forEach((n) => { const s = S.byId(Number(n.dataset.look)); if (s) n.appendChild(portrait(s.look)); });
    const rb = $('sv-recruit'); if (rb) rb.addEventListener('click', () => { ZS.Audio.init(); Base.request(Game, { op: 'svRecruit' }); });
    el.querySelectorAll('.sv-row').forEach((row) => {
      const id = Number(row.dataset.id);
      const kick = row.querySelector('.sv-kick');
      kick.addEventListener('click', () => {
        if (kick.dataset.arm) { Base.request(Game, { op: 'svKick', id }); return; }
        kick.dataset.arm = 1; kick.textContent = 'SURE?'; kick.classList.add('on'); svKey = 'hold'; svHold = Date.now() + 3000;
        setTimeout(() => { svHold = 0; svKey = ''; }, 3000);
      });
      row.querySelectorAll('.sv-job').forEach((b) => b.addEventListener('click', () => { const s = S.byId(id); if (s && s.job !== b.dataset.job) Base.request(Game, { op: 'svJob', id, job: b.dataset.job, exp: s.job }); }));
    });
  };

  UI.openArmoury = function () { if (Game.mode !== 'base') return; Game.buildOn = false; Game.player && ZS.Input.reset(); this.renderShop(); this.show('shop'); };
  UI.closeArmoury = function () { if (this.current === 'shop') { this.show(null); ZS.Input.reset(); } };

  UI.updateBaseHUD = function () {
    const G = Game, p = G.player, on = G.mode === 'base';
    document.body.classList.toggle('mode-base', on);
    if (!on) { cache.on = false; return; }
    if (!$('bd-top')) build();
    const core = Base.core, T = Base.TYPES;
    const f = core ? Math.max(0, core.hp) / core.maxHp : 0;
    $('bd-core-fill').style.width = Math.round(f * 100) + '%';
    $('bd-core-fill').style.background = f > 0.5 ? '#3fae4f' : f > 0.25 ? '#e0a030' : '#d63a3a';
    setText('bd-core-text', core ? Math.ceil(core.hp) + ' / ' + core.maxHp + (core.lvl > 1 ? '  LV' + core.lvl : '') : '--');
    const host = !G.mp || G.mp.role === 'host';
    let phase = '';
    if (G.waveState === 'build') phase = 'BUILD PHASE  -  WAVE ' + (G.wave + 1) + ' IN ' + fmt(Math.max(0, G.prepT));
    else if (G.waveState === 'active') phase = 'WAVE ' + G.wave + ' IN PROGRESS';
    else phase = 'WAVE ' + G.wave + ' CLEARED';
    setText('bd-phase', phase + '   [' + ZS.Events.hudLabel(G) + ']');
    $('bd-phase').className = G.waveState === 'build' ? 'prep' : 'fight';
    const st = $('bd-start'); st.style.display = G.waveState === 'build' && host ? '' : 'none';
    $('bd-bar').classList.toggle('open', !!G.buildOn);
    $('bd-bar').style.display = p && !G.player.dead ? '' : 'none';
    document.querySelectorAll('.bd-mode[data-tool]').forEach((b) => b.classList.toggle('on', G.buildOn && b.dataset.tool === Base.tool));
    $('bd-items').style.display = Base.tool === 'surv' ? 'none' : '';
    $('sv-panel').style.display = Base.tool === 'surv' ? 'block' : 'none';
    if (Base.tool === 'surv' && G.buildOn) Base.renderSurvivors();
    const key = G.coins + ':' + Base.sel + ':' + Base.tool + ':' + Base.rev + ':' + (G.buildOn ? 1 : 0);
    if (cache.items !== key) {
      cache.items = key;
      document.querySelectorAll('.bd-item').forEach((b) => {
        const t = b.dataset.type, price = T[t].price;
        b.classList.toggle('poor', G.coins < price); b.classList.toggle('on', Base.tool === 'place' && Base.sel === t);
        if (!b.dataset.drawn && ZS.S && ZS.S.disc) {
          const spr = Base.previewSprite(t, 0), c = b.querySelector('canvas'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 34, 34);
          const sc = Math.min(2, 30 / Math.max(spr.width, spr.height));
          x.drawImage(spr, 0, 0, spr.width, spr.height, (34 - spr.width * sc) / 2, (34 - spr.height * sc) / 2, spr.width * sc, spr.height * sc); b.dataset.drawn = 1;
        }
      });
      const cost = Base.repairAllCost();
      $('bd-repall').innerHTML = 'REPAIR ALL ' + (cost ? '<em>$' + cost + '</em>' : '<em>-</em>');
      $('bd-repall').classList.toggle('poor', !cost || G.coins < Math.min(cost, 1));
      const sel = T[Base.sel];
      $('bd-info').innerHTML = Base.tool === 'surv' ? '<b>SURVIVORS</b> - recruit settlers and give them jobs. They live in the camp and shelter during waves.' : Base.tool === 'place'
        ? '<b>' + sel.name + '</b> - $' + sel.price + '. ' + sel.desc + ' <i>Click to place. Right click or Esc to close.</i>'
        : '<b>' + { upgrade: 'UPGRADE', repair: 'REPAIR', sell: 'SELL' }[Base.tool] + ' MODE</b> - click a structure. ' + { upgrade: 'Costs coins, increases health and power.', repair: 'Costs coins per missing health.', sell: 'Refunds half of what was spent.' }[Base.tool];
    }
    // tooltip
    const tip = $('bd-tip'); let html = '';
    if (G.buildOn && G.state === 'playing' && UI.current === null) {
      if (Base.tool === 'place' && Base.ghost) {
        const t = T[Base.sel];
        html = '<b>' + t.name + '</b> $' + t.price + (Base.ghost.err ? '<br><span class="bad">' + esc(Base.ghost.err) + '</span>' : (G.coins < t.price ? '<br><span class="bad">Not enough coins</span>' : '<br><span class="good">Click to place</span>'));
      } else if (Base.hover) {
        const s = Base.hover, t = T[s.type];
        html = '<b>' + t.name + '</b>  LV' + s.lvl + '/' + Base.maxLvl(s.type) + '<br>HP ' + Math.ceil(s.hp) + ' / ' + s.maxHp;
        const extra = [];
        if (t.dmg) extra.push('Damage ' + Base.stat(s, 'dmg'));
        if (t.interval) extra.push('Rate ' + (1 / Base.stat(s, 'interval')).toFixed(1) + '/s');
        if (t.range) extra.push('Range ' + Base.stat(s, 'range'));
        if (t.soldiers) extra.push('Soldiers ' + Base.stat(s, 'soldiers'));
        if (t.radius && s.type === 'flood') extra.push('Light radius ' + Base.stat(s, 'radius'));
        if (extra.length) html += '<br>' + extra.join('  ');
        if (Base.tool === 'upgrade') html += s.lvl >= Base.maxLvl(s.type) ? '<br><span class="bad">Max level</span>' : '<br><span class="' + (G.coins >= Base.upgradeCost(s) ? 'good' : 'bad') + '">Upgrade to LV' + (s.lvl + 1) + ': $' + Base.upgradeCost(s) + '</span>';
        else if (Base.tool === 'repair') html += s.hp >= s.maxHp ? '<br>Full health' : '<br><span class="' + (G.coins >= Base.repairCost(s) ? 'good' : 'bad') + '">Repair: $' + Base.repairCost(s) + '</span>';
        else if (Base.tool === 'sell') html += s.type === 'core' ? '<br><span class="bad">Cannot sell</span>' : '<br>Sell for $' + Math.floor(s.spent * 0.5);
      }
    }
    tip.style.display = html ? 'block' : 'none';
    if (html) { tip.innerHTML = html; tip.style.left = Math.min(window.innerWidth - 190, mouse.x + 18) + 'px'; tip.style.top = Math.min(window.innerHeight - 90, mouse.y + 18) + 'px'; }
    // downed
    const dn = $('bd-down');
    dn.style.display = p.dead && G.state === 'playing' ? 'block' : 'none';
    if (p.dead) dn.textContent = 'YOU ARE DOWN - RESPAWNING IN ' + Math.max(1, Math.ceil(p.respawnT || 9)) + 's';
  };
})();
