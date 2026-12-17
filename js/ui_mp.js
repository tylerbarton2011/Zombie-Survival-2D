/* Multiplayer screens: hub (lobbies + friends), lobby, invite toasts. */
(function () {
  const ZS = window.ZS, UI = ZS.UI, C = ZS.CFG, Net = ZS.Net, MP = ZS.MP;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[<>&"]/g, '');
  const on = (id, fn) => $(id).addEventListener('click', () => { ZS.Audio.init(); ZS.Audio.play('click'); fn(); });

  Object.assign(UI, {
    toast(msg, actions, ms) {
      const t = document.createElement('div');
      t.className = 'toast'; t.innerHTML = '<span>' + esc(msg) + '</span>';
      (actions || []).forEach((a) => {
        const b = document.createElement('button'); b.className = 'btn mini'; b.textContent = a.label;
        b.addEventListener('click', () => { a.fn(); t.remove(); });
        t.appendChild(b);
      });
      $('toasts').appendChild(t);
      setTimeout(() => t.remove(), ms || (actions ? 20000 : 3500));
      while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
    },
    toastInvite(inv) {
      this.toast(inv.from + ' invited you to a lobby', [
        { label: 'Join', fn: () => this.joinFromInvite(inv) },
        { label: 'Dismiss', fn: () => Net.dismissInvite(inv) },
      ]);
      ZS.Audio.play('ready');
    },
    async joinFromInvite(inv) {
      if (Net.st.lobby && Net.st.lobby.code !== inv.code) await Net.leaveLobby();
      const j = await Net.joinLobby(inv.code, this.selected);
      if (!j.ok) { this.toast(j.error || 'Could not join'); return; }
      Net.dismissInvite(inv);
      this.showLobby();
    },

    mpInit() {
      on('btn-multiplayer', () => this.showMP());
      on('btn-mp-back', () => this.showModes('mp'));
      on('btn-mp-login', () => this.showAccount());
      on('btn-lobby-create', async () => {
        $('mp-msg').textContent = 'Creating lobby...';
        const j = await Net.createLobby(this.mpMode === 'base' ? 'base' : ZS.Game.surMap, this.selected);
        $('mp-msg').textContent = j.ok ? '' : (j.error || 'Failed');
        if (j.ok) this.showLobby();
      });
      const join = async () => {
        const code = $('mp-code').value.trim().toUpperCase();
        if (code.length !== 4) { $('mp-msg').textContent = 'Enter the 4 character lobby code'; return; }
        $('mp-msg').textContent = 'Joining...';
        const j = await Net.joinLobby(code, this.selected);
        $('mp-msg').textContent = j.ok ? '' : (j.error || 'Failed');
        if (j.ok) this.showLobby();
      };
      on('btn-lobby-join', join);
      $('mp-code').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') join(); });
      $('mp-friend').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') this.addFriend(); });
      on('btn-friend-add', () => this.addFriend());
      on('btn-lb-leave', async () => { await Net.leaveLobby(); this.showMPHub(); });
      on('btn-lb-start', async () => {
        $('lb-msg').textContent = 'Starting...';
        const j = await MP.hostStart();
        $('lb-msg').textContent = j.ok ? '' : (j.error || 'Could not start');
      });
      C.BUILD_ORDER.forEach((id) => {
        const b = document.createElement('button');
        b.className = 'tab'; b.dataset.build = id; b.textContent = C.BUILDS[id].name.replace(' Build', '');
        b.addEventListener('click', () => { ZS.Audio.play('click'); this.selectBuild(id); if (Net.st.lobby) Net.setLobbyOpts({ build: id }); });
        $('lb-builds').appendChild(b);
      });
      ZS.UI.paintRole = function () { document.querySelectorAll('#lb-roles .tab').forEach((t) => t.classList.toggle('on', t.dataset.role === (this.myRole || ''))); const r = ZS.Roles.DEFS[this.myRole]; $('lb-role-desc').textContent = r ? r.desc : 'No role: just your build.'; };
      [''].concat(ZS.Roles.ORDER).forEach((id) => {
        const b = document.createElement('button');
        b.className = 'tab'; b.dataset.role = id; b.textContent = id ? ZS.Roles.DEFS[id].name : 'None';
        b.addEventListener('click', () => { ZS.Audio.play('click'); this.myRole = id; if (Net.st.lobby) Net.setLobbyOpts({ role: id }); this.paintRole(); });
        $('lb-roles').appendChild(b);
      });
      ZS.MAP_ORDER.forEach((id) => {
        const b = document.createElement('button');
        b.className = 'tab'; b.dataset.map = id; b.textContent = ZS.MAPS[id].name;
        b.addEventListener('click', () => { ZS.Audio.play('click'); if (MP.isHost()) Net.setLobbyOpts({ map: id }); });
        $('lb-maps').appendChild(b);
      });
      Net.onChange(() => this.renderMP());
      window.addEventListener('beforeunload', () => {
        const L = Net.st.lobby, O = ZS.Online;
        if (L && O.user && navigator.sendBeacon) navigator.sendBeacon(ZS.API_BASE + '/api/mp', new Blob([JSON.stringify({ action: 'lobby_leave', token: O.user.token, code: L.code })], { type: 'application/json' }));
      });
      if (ZS.Online.user) Net.start();
    },

    // Multiplayer button: pick a mode first, unless you are already in a lobby.
    showMP() {
      if (ZS.Online.user) Net.start();
      if (Net.st.lobby) { this.showLobby(); return; }
      this.showModes('mp');
    },
    showMPHub() {
      if (ZS.Online.user) Net.start();
      if (Net.st.lobby) { this.showLobby(); return; }
      Net.forceFull = true; Net.kick();
      const base = this.mpMode === 'base';
      $('mp-mode-label').textContent = base ? 'BASE DEFENCE' : 'SURVIVAL';
      $('mp-mode-label').className = 'mode-pill ' + (base ? 'base' : 'surv');
      this.show('mp');
      this.renderMP();
    },
    showLobby() {
      this.show('lobby');
      this.renderMP();
    },
    afterLobbyLeft() {
      if (this.current === 'lobby' || this.current === 'gameover' || (ZS.Game.state === 'menu' && this.current !== 'menu' && this.current !== 'modes')) this.showMPHub();
    },
    async addFriend() {
      const name = $('mp-friend').value.trim();
      if (!name) return;
      const j = await Net.friendAction('friend_add', { to: name });
      $('mp-friend-msg').textContent = j.ok ? j.msg : j.error;
      $('mp-friend-msg').className = 'msg' + (j.ok ? ' good' : '');
      if (j.ok) $('mp-friend').value = '';
    },

    renderMP() {
      const O = ZS.Online, S = Net.st;
      if (this.current === 'mp') {
        const logged = !!O.user;
        $('mp-login').style.display = logged ? 'none' : 'block';
        $('mp-main').style.display = logged ? 'flex' : 'none';
        if (logged) {
          $('mp-who').textContent = O.user.name;
          const req = $('mp-requests'); req.innerHTML = '';
          S.incoming.forEach((k) => {
            const d = document.createElement('div'); d.className = 'frow req';
            d.innerHTML = '<span class="fname">' + esc(k) + '</span><small>wants to be friends</small>';
            const a = document.createElement('button'); a.className = 'btn mini'; a.textContent = 'Accept';
            a.addEventListener('click', () => Net.friendAction('friend_accept', { from: k }));
            const x = document.createElement('button'); x.className = 'btn mini danger'; x.textContent = 'Decline';
            x.addEventListener('click', () => Net.friendAction('friend_decline', { from: k }));
            d.appendChild(a); d.appendChild(x); req.appendChild(d);
          });
          const fl = $('friend-list'); fl.innerHTML = '';
          const rows = S.friends.slice().sort((a, b) => (b.online - a.online) || a.name.localeCompare(b.name));
          if (!rows.length) fl.innerHTML = '<p class="hint">No friends yet. Add someone by username.</p>';
          rows.forEach((f) => {
            const d = document.createElement('div'); d.className = 'frow';
            d.innerHTML = '<i class="dot' + (f.online ? ' on' : '') + '"></i><span class="fname">' + esc(f.name) + '</span><small>' + (f.online ? (f.lobby ? 'in a lobby' : 'online') : 'offline') + '</small>';
            if (f.online && f.lobby) {
              const j = document.createElement('button'); j.className = 'btn mini'; j.textContent = 'Join';
              j.addEventListener('click', async () => { const r = await Net.joinLobby(f.lobby, this.selected); if (r.ok) this.showLobby(); else $('mp-msg').textContent = r.error; });
              d.appendChild(j);
            }
            const x = document.createElement('button'); x.className = 'btn mini danger'; x.textContent = 'x'; x.title = 'Remove friend';
            x.addEventListener('click', () => { if (confirm('Remove ' + f.name + ' from your friends?')) Net.friendAction('friend_remove', { name: f.name }); });
            d.appendChild(x); fl.appendChild(d);
          });
          if (S.error) $('mp-msg').textContent = S.error;
        }
      }
      if (this.current === 'lobby' && S.lobby) {
        const L = S.lobby, host = MP.isHost();
        $('lb-code').textContent = L.code;
        const isBase = L.map === 'base';
        $('lb-mode-label').textContent = isBase ? 'BASE DEFENCE' : 'SURVIVAL';
        $('lb-mode-label').className = 'mode-pill ' + (isBase ? 'base' : 'surv');
        $('lb-maps-wrap').style.display = isBase ? 'none' : '';
        ZS.Events.mount($('lb-maps-wrap').parentNode, $('lb-maps-wrap'), true);
        document.querySelector('#lobby .diff-mount').style.display = isBase ? 'block' : 'none';
        ZS.Events.renderRows();
        $('lb-count').textContent = L.members.length + '/4';
        const ml = $('lb-members'); ml.innerHTML = '';
        L.members.forEach((m) => {
          const me = m.k === Net.me, isHost = m.k === L.host;
          const ready = isHost || me ? true : MP.ready(m.k);
          const d = document.createElement('div'); d.className = 'frow member b-' + m.build;
          const status = isHost ? 'Host' : me ? (MP.ready(L.host) ? 'Connected' : 'Connecting...') : (host ? (ready ? 'Connected' : 'Connecting...') : 'Player');
          d.innerHTML = '<i class="dot' + (ready && (isHost || me ? (host || MP.ready(L.host)) : true) ? ' on' : '') + '"></i><span class="fname">' + esc(m.d) + (me ? ' (you)' : '') + '</span><small>' + esc(m.build) + (m.role ? ' / ' + esc(m.role) : '') + ' - ' + status + '</small>';
          ml.appendChild(d);
        });
        for (let i = L.members.length; i < 4; i++) { const d = document.createElement('div'); d.className = 'frow empty'; d.textContent = 'Waiting for player...'; ml.appendChild(d); }
        const mine = L.members.find((m) => m.k === Net.me);
        if (mine) { this.myRole = mine.role || ''; this.paintRole(); }
        document.querySelectorAll('#lb-builds .tab').forEach((t) => t.classList.toggle('on', mine && t.dataset.build === mine.build));
        document.querySelectorAll('#lb-maps .tab').forEach((t) => { t.classList.toggle('on', t.dataset.map === L.map); t.disabled = !host; });
        const il = $('lb-invites'); il.innerHTML = '';
        const inLobby = new Set(L.members.map((m) => m.k));
        const online = S.friends.filter((f) => f.online && !inLobby.has(f.name.toLowerCase()));
        if (!S.friends.length) il.innerHTML = '<p class="hint">Add friends from the multiplayer menu to invite them.</p>';
        else if (!online.length) il.innerHTML = '<p class="hint">None of your friends are online right now.</p>';
        online.forEach((f) => {
          const d = document.createElement('div'); d.className = 'frow';
          d.innerHTML = '<i class="dot on"></i><span class="fname">' + esc(f.name) + '</span>';
          const b = document.createElement('button'); b.className = 'btn mini'; b.textContent = 'Invite';
          b.disabled = L.members.length >= 4;
          b.addEventListener('click', async () => { const j = await Net.invite(f.name.toLowerCase()); b.textContent = j.ok ? 'Sent' : 'Failed'; b.disabled = true; if (!j.ok) this.toast(j.error); });
          d.appendChild(b); il.appendChild(d);
        });
        const others = L.members.filter((m) => m.k !== Net.me);
        const allReady = others.every((m) => MP.ready(m.k));
        $('btn-lb-start').style.display = host ? '' : 'none';
        $('btn-lb-start').disabled = !allReady;
        $('lb-info').textContent = host
          ? (others.length ? (allReady ? 'Everyone is connected. Start when ready.' : 'Waiting for players to connect...') : 'Share the code or invite friends. You can also start solo.')
          : (MP.ready(L.host) ? 'Connected. Waiting for the host to start...' : 'Connecting to the host...');
      }
    },
    updateShopTimer() {
      const G = ZS.Game, el = $('shop-wait');
      if (!el) return;
      const client = G.mp && G.mp.role === 'client';
      el.textContent = G.mp ? (client ? 'Waiting for the host to start the next wave' : 'Next wave starts automatically') + ' (' + Math.max(0, G.shopT) + 's)' : '';
      if (G.mp && !client) el.textContent = 'Next wave starts automatically in ' + Math.max(0, Math.ceil(G.shopT)) + 's';
    },
  });
})();
