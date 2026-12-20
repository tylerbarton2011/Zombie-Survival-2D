/* Online multiplayer.
 *  - ZS.Net: talks to /api/mp (presence, friends, invites, lobbies, WebRTC signalling) with adaptive polling.
 *  - ZS.MP:  WebRTC data channels between the lobby host and each player. The host runs the full simulation for
 *            every player; clients send their input and render the snapshots the host streams back (20 Hz). */
(function () {
  const C_BOSS = (w) => { const t = ZS.CFG.bossFor(w, ZS.Game.mapId); return t ? ZS.CFG.ZOMBIES[t].name.toUpperCase() : ''; };
  const ZS = window.ZS, C = ZS.CFG, U = ZS.U, World = ZS.World;
  const Game = ZS.Game;
  const C_NAME = (z) => C.ZOMBIES[z.type].name;
  const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] };
  const SNAP_DT = 1 / 20, INPUT_DT = 1 / 30;
  const r1 = (v) => Math.round(v * 10) / 10;
  const r2 = (v) => Math.round(v * 100) / 100;
  const num = (v, lim) => (Number.isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : 0);
  const keyOf = (n) => String(n || '').toLowerCase();

  // ===================================================================== Net (HTTP side)
  const Net = (ZS.Net = {
    st: { friends: [], incoming: [], invites: [], lobby: null, error: '' },
    seen: {}, lastHb: 0, lastFull: 0, forceFull: true, running: false, timer: null, busy: false, subs: [],
    onChange(fn) { this.subs.push(fn); },
    emit() { this.subs.forEach((f) => { try { f(); } catch (e) { /* UI errors must not stop polling */ } }); },
    get me() { return ZS.Online.user ? keyOf(ZS.Online.user.name) : null; },

    async api(action, data) {
      const O = ZS.Online;
      if (!O.user) return { ok: false, error: 'Log in first' };
      const j = await O.call('POST', Object.assign({ action, token: O.user.token }, data || {}), '', '/api/mp');
      if (!j.ok && /log in again/i.test(j.error || '')) { O.logout(); this.stop(); this.st.lobby = null; this.emit(); }
      return j;
    },
    // Forget everything tied to the previous account (called on log out / log in as someone else).
    reset() { this.stop(); this.st = { friends: [], incoming: [], invites: [], lobby: null, error: '' }; this.seen = {}; this.lastHb = 0; this.lastFull = 0; this.forceFull = true; this.emit(); },
    start() { if (this.running || !ZS.Online.user) return; this.running = true; this.forceFull = true; this.loop(); },
    stop() { this.running = false; clearTimeout(this.timer); },
    kick() { if (!this.running) return; clearTimeout(this.timer); this.loop(); },
    delay() {
      if (this.st.lobby) return ZS.MP.connecting() ? 800 : (Game.mp ? 8000 : 2000);
      return ZS.UI.current === 'mp' ? 3000 : 60000;
    },
    async loop() {
      if (!this.running) return;
      if (!this.busy) { this.busy = true; try { await this.tick(); } catch (e) { /* retry next round */ } this.busy = false; }
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.loop(), this.delay());
    },
    async tick() {
      if (!ZS.Online.user) { this.stop(); return; }
      const L = this.st.lobby, now = Date.now();
      const hb = now - this.lastHb > ((L || ZS.UI.current === 'mp') ? 25000 : 80000), full = this.forceFull || now - this.lastFull > (L ? 8000 : (ZS.UI.current === 'mp' ? 8000 : 60000));
      const sigFrom = L ? ZS.MP.sigPeers() : [];
      const j = await this.api('poll', { lobby: L ? L.code : null, hb, full, sigFrom, seen: this.seen });
      if (!j.ok) { this.st.error = j.error || 'Offline'; this.emit(); return; }
      this.st.error = '';
      if (hb) this.lastHb = now;
      if (full) { this.lastFull = now; this.forceFull = false; }
      const known = new Set(this.st.invites.map((i) => i.code + i.from));
      this.st.incoming = j.incoming || [];
      if (j.friends) this.st.friends = j.friends;
      this.st.invites = j.invites || [];
      this.st.invites.forEach((i) => { if (!known.has(i.code + i.from)) ZS.UI.toastInvite(i); });
      if (L) {
        if (!j.lobby) this.lobbyLost('The lobby was closed');
        else if (this.st.lobby && j.lobby.rev !== this.st.lobby.rev) this.setLobby(j.lobby);
        else if (this.st.lobby) ZS.MP.syncPeers();
      }
      (j.sig || []).sort((a, b) => a.seq - b.seq).forEach((m) => {
        if (m.seq > (this.seen[m.from] || 0)) { this.seen[m.from] = m.seq; ZS.MP.onSignal(m); }
      });
      this.emit();
    },

    setLobby(l) {
      const first = !this.st.lobby;
      if (first) this.seen = {};
      this.st.lobby = l;
      ZS.MP.onLobby(l, first);
      this.emit();
    },
    lobbyLost(msg) {
      if (!this.st.lobby) return;
      this.st.lobby = null; this.seen = {};
      ZS.MP.closeAll();
      if (Game.mp) ZS.MP.endMatchLocal();
      ZS.UI.toast(msg || 'Left the lobby');
      ZS.UI.afterLobbyLeft();
      this.emit();
    },
    // ---- actions
    async createLobby(map, build) {
      const j = await this.api('lobby_create', { map, build });
      if (j.ok) { this.setLobby(j.lobby); this.kick(); }
      return j;
    },
    async joinLobby(code, build) {
      const j = await this.api('lobby_join', { code, build });
      if (j.ok) { this.setLobby(j.lobby); this.kick(); }
      return j;
    },
    async leaveLobby() {
      const L = this.st.lobby;
      if (!L) return;
      this.st.lobby = null; this.seen = {};
      ZS.MP.closeAll();
      if (Game.mp) ZS.MP.endMatchLocal();
      await this.api('lobby_leave', { code: L.code });
      this.emit();
    },
    async setLobbyOpts(o) {
      const L = this.st.lobby;
      if (!L) return { ok: false };
      const j = await this.api('lobby_set', Object.assign({ code: L.code }, o));
      if (j.ok) this.setLobby(j.lobby);
      return j;
    },
    async friendAction(action, data) { const j = await this.api(action, data); this.forceFull = true; this.kick(); return j; },
    async invite(name) { const L = this.st.lobby; return this.api('invite', { code: L.code, to: name }); },
    async dismissInvite(i) { this.st.invites = this.st.invites.filter((x) => x !== i); this.emit(); return this.api('invite_clear', { code: i.code }); },
  });

  // Online.call needs to accept a custom endpoint for /api/mp.
  const origCall = ZS.Online.call;
  ZS.Online.call = function (method, body, query, endpoint) {
    if (!endpoint) return origCall.call(this, method, body, query);
    return fetch(ZS.API_BASE + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => r.json()).catch(() => ({ ok: false, error: 'Cannot reach the server. Check your connection.' }));
  };

  // ===================================================================== MP (WebRTC + game sync)
  function gathered(pc, ms) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') return resolve();
      const done = () => { pc.removeEventListener('icegatheringstatechange', chk); clearTimeout(t); resolve(); };
      const chk = () => { if (pc.iceGatheringState === 'complete') done(); };
      const t = setTimeout(done, ms);
      pc.addEventListener('icegatheringstatechange', chk);
    });
  }

  const MP = (ZS.MP = {
    peers: {}, attempt: 0, rec: null, fxDepth: 0,
    get me() { return Net.me; },
    isHost() { const L = Net.st.lobby; return !!L && L.host === Net.me; },
    ready(k) { const p = this.peers[k]; return !!p && p.ready; },
    connecting() {
      const L = Net.st.lobby;
      if (!L || Game.mp) return false;
      return L.members.some((m) => m.k !== Net.me && !this.ready(m.k) && (this.isHost() || m.k === L.host));
    },
    // Whose signalling documents we need to read right now.
    sigPeers() {
      const L = Net.st.lobby;
      if (!L || Game.mp) return [];
      if (this.isHost()) return L.members.filter((m) => m.k !== Net.me && !this.ready(m.k)).map((m) => m.k);
      return this.ready(L.host) ? [] : [L.host];
    },

    // ---------------------------------------------------------------- connection management
    onLobby(l) { this.syncPeers(); },
    syncPeers() {
      const L = Net.st.lobby;
      if (!L) return;
      Object.keys(this.peers).forEach((k) => { if (!L.members.some((m) => m.k === k)) this.drop(k); });
      if (!this.isHost() && !Game.mp) {
        const p = this.peers[L.host];
        if (!p || p.dead || (!p.ready && Date.now() - p.t0 > 14000)) this.connectToHost(L.host);
      }
    },
    drop(k) {
      const p = this.peers[k];
      if (!p) return;
      p.closing = true;
      try { p.pc.close(); } catch (e) { /* ignore */ }
      delete this.peers[k];
      if (Game.mp && Game.mp.role === 'host') this.hostDropPlayer(k);
      Net.emit();
    },
    closeAll() { Object.keys(this.peers).forEach((k) => { const p = this.peers[k]; p.closing = true; try { p.pc.close(); } catch (e) { /* ignore */ } }); this.peers = {}; },

    newPeer(k) {
      const pc = new RTCPeerConnection(ICE);
      const peer = { lastMsg: Date.now(), k, pc, r: null, u: null, ready: false, dead: false, t0: Date.now(), closing: false, ctl: null, player: null, n: 0 };
      pc.onconnectionstatechange = () => {
        if ((pc.connectionState === 'failed' || pc.connectionState === 'closed') && !peer.closing) this.peerLost(peer);
      };
      return peer;
    },
    wire(peer, ch) {
      const label = ch.label;
      peer[label] = ch;
      ch.onopen = () => { if (peer.r && peer.r.readyState === 'open' && peer.u && peer.u.readyState === 'open') { peer.ready = true; Net.emit(); if (!this.isHost()) this.sendR(peer, { t: 'hello' }); } };
      ch.onclose = () => { if (!peer.closing) this.peerLost(peer); };
      ch.onmessage = (e) => { peer.lastMsg = Date.now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } this.onMsg(peer.k, m); };
    },
    peerLost(peer) {
      if (peer.closing || this.peers[peer.k] !== peer) return;
      peer.ready = false; peer.dead = true;
      if (Game.mp) {
        if (Game.mp.role === 'client') { ZS.UI.toast('Lost connection to the host'); this.leaveMatch(true); }
        else this.drop(peer.k);
      }
      Net.emit();
    },

    // Client: open a connection to the host and send the offer through the signalling service.
    async connectToHost(hostKey) {
      const old = this.peers[hostKey];
      if (old) { old.closing = true; try { old.pc.close(); } catch (e) { /* ignore */ } }
      const peer = this.newPeer(hostKey);
      peer.n = ++this.attempt;
      this.peers[hostKey] = peer;
      this.wire(peer, peer.pc.createDataChannel('r', { ordered: true }));
      this.wire(peer, peer.pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 }));
      try {
        await peer.pc.setLocalDescription(await peer.pc.createOffer());
        await gathered(peer.pc, 3000);
        if (this.peers[hostKey] !== peer) return;
        const L = Net.st.lobby;
        if (!L) return;
        await Net.api('sig', { code: L.code, to: hostKey, type: 'offer', data: { n: peer.n, sdp: peer.pc.localDescription.sdp } });
      } catch (e) { peer.dead = true; }
    },
    async onSignal(m) {
      const L = Net.st.lobby;
      if (!L) return;
      if (m.type === 'offer' && this.isHost()) {
        const old = this.peers[m.from];
        if (old && old.n === m.data.n) return; // duplicate
        if (old) { old.closing = true; try { old.pc.close(); } catch (e) { /* ignore */ } }
        const peer = this.newPeer(m.from);
        peer.n = m.data.n;
        peer.pc.ondatachannel = (e) => this.wire(peer, e.channel);
        const keep = old && old.player ? old.player : null;
        peer.player = keep;
        this.peers[m.from] = peer;
        try {
          await peer.pc.setRemoteDescription({ type: 'offer', sdp: m.data.sdp });
          await peer.pc.setLocalDescription(await peer.pc.createAnswer());
          await gathered(peer.pc, 3000);
          await Net.api('sig', { code: L.code, to: m.from, type: 'answer', data: { n: peer.n, sdp: peer.pc.localDescription.sdp } });
        } catch (e) { peer.dead = true; }
      } else if (m.type === 'answer' && !this.isHost()) {
        const peer = this.peers[m.from];
        if (!peer || peer.n !== m.data.n || peer.pc.signalingState !== 'have-local-offer') return;
        try { await peer.pc.setRemoteDescription({ type: 'answer', sdp: m.data.sdp }); } catch (e) { peer.dead = true; }
      }
    },

    // ---------------------------------------------------------------- sending
    sendTo(k, obj) { this.sendR(this.peers[k], obj); },
    sendR(peer, obj) { if (peer && peer.r && peer.r.readyState === 'open') { try { peer.r.send(JSON.stringify(obj)); } catch (e) { /* closing */ } } },
    sendU(peer, obj) {
      if (peer && peer.u && peer.u.readyState === 'open' && peer.u.bufferedAmount < 256000) { try { peer.u.send(JSON.stringify(obj)); } catch (e) { /* closing */ } }
    },
    broadcastR(obj) { Object.keys(this.peers).forEach((k) => this.sendR(this.peers[k], obj)); },
    hostPeer() { const L = Net.st.lobby; return L ? this.peers[L.host] : null; },
    sendEv(e, v) { if (Game.mp && Game.mp.role === 'client') this.sendR(this.hostPeer(), { t: 'ev', e, v }); },

    // ---------------------------------------------------------------- match start / end
    // Host presses Start in the lobby.
    async hostStart() {
      const L = Net.st.lobby;
      if (!L || !this.isHost()) return { ok: false, error: 'Only the host can start' };
      const others = L.members.filter((m) => m.k !== Net.me);
      const missing = others.filter((m) => !this.ready(m.k));
      if (missing.length) return { ok: false, error: 'Still connecting to ' + missing.map((m) => m.d).join(', ') };
      const j = await Net.api('lobby_start', { code: L.code });
      if (!j.ok) return j;
      // The server's member list is authoritative; make sure everyone on it is actually connected.
      const late = j.lobby.members.filter((m) => m.k !== Net.me && !this.ready(m.k));
      if (late.length) {
        const e = await Net.api('lobby_end', { code: L.code });
        if (e.ok) Net.st.lobby = e.lobby;
        Net.kick();
        return { ok: false, error: 'Still connecting to ' + late.map((m) => m.d).join(', ') };
      }
      Net.st.lobby = j.lobby;
      const members = j.lobby.members.map((m) => ({ k: m.k, d: m.d, build: m.build, role: ZS.Roles.valid(m.role) }));
      const msg = { t: 'start', map: j.lobby.map, members, diff: ZS.Events.diff };
      this.broadcastR(msg);
      Game.build = (members.find((m) => m.k === Net.me) || {}).build || 'medium';
      Game.newGame(Game.build, j.lobby.map, { role: 'host', members, diff: ZS.Events.diff });
      return { ok: true };
    },
    onStart(m) {
      if (Game.mp) return;
      const me = m.members.find((x) => x.k === Net.me);
      if (!me) return;
      Game.build = me.build;
      Game.newGame(me.build, m.map, { role: 'client', members: m.members, diff: ZS.Events.get(m.diff) === ZS.Events.DIFFS[m.diff] ? m.diff : 'normal' });
    },

    // Called from Game.newGame: builds the player list and the sync state.
    setupPlayers(g, mp) {
      const me = Net.me, members = mp.members;
      const spawnAt = (i) => ({ x: World.spawn.x + (i % 2) * 14 - 7, y: World.spawn.y + Math.floor(i / 2) * 14 });
      const players = [];
      members.forEach((m, i) => {
        const sp = spawnAt(i);
        const p = m.k === me ? g.player : new ZS.Player(sp.x, sp.y, m.build);
        p.id = m.k; p.name = m.d; p.role = ZS.Roles.valid(m.role);
        if (m.k === me) { p.x = sp.x; p.y = sp.y; }
        if (mp.role === 'host' && m.k !== me) {
          p.ctl = { x: 0, y: 0, ax: sp.x, ay: sp.y, lc: 0, mouse: { down: false, pressT: 0 }, axis() { return { x: this.x, y: this.y }; } };
          const peer = this.peers[m.k];
          if (peer) peer.player = p;
        }
        p.tx = p.x; p.ty = p.y; p.coins = 0;
        players.push(p);
      });
      g.players = players;
      g.mp = { lastSnap: Date.now(), role: mp.role, members, acc: 0, tick: 0, sendT: 0, zmap: {}, pmap: {}, pkmap: {}, click: 0, lastHp: g.player.hp, lastWave: 0, lastState: 'playing', events: [], shopSig: '' };
      if (mp.role === 'host') this.hookEffects(g); else this.hookClientPlayer(g);
    },
    hookClientPlayer(g) {
      const p = g.player;
      p.startReload = () => this.sendEv('r');
      p.useAbility = (i) => { this.sendEv('a', i); return true; };
      p.weaponAt = (i) => { this.sendEv('w', i); return true; };
      p.cycleWeapon = (d) => this.sendEv('cw', d);
      p.cycleSpecial = () => this.sendEv('sp');
    },
    // Host: record every visual / audio effect so clients can replay it.
    hookEffects(g) {
      this.unhookEffects(g);
      const fx = g.fx, rec = (a) => { if (g.mp.events.length < 160) g.mp.events.push(a); };
      const names = ['splat', 'pool', 'scorch', 'blood', 'gibs', 'goreBurst', 'acidPool', 'drip', 'spark', 'casing', 'burst', 'dust', 'explosion', 'ring', 'corpse', 'text', 'tele', 'teleLine', 'shock'];
      names.forEach((n) => {
        const orig = Object.getPrototypeOf(fx)[n];
        fx[n] = (...a) => {
          const top = this.fxDepth === 0; this.fxDepth++;
          try { return orig.apply(fx, a); } finally { this.fxDepth--; if (top && g.mp) rec(n === 'corpse' ? [n, { type: a[0].type, x: r1(a[0].x), y: r1(a[0].y), angle: r2(a[0].angle) }] : [n].concat(a)); }
        };
      });
      const A = ZS.Audio, play = Object.getPrototypeOf(A) === Object.prototype ? A.play : A.play;
      this._audioPlay = play;
      A.play = function (name) {
        play.apply(A, arguments);
        if (g.mp && !['hurt', 'ready', 'deny', 'click', 'buy', 'coin', 'pickup'].includes(name)) rec(['@a', name]);
      };
      const shake = g.addShake;
      this._shake = shake;
      g.addShake = function (n) { shake.call(g, n); if (g.mp && n >= 2) rec(['@s', n]); };
    },
    unhookEffects(g) {
      ['splat', 'pool', 'scorch', 'blood', 'gibs', 'goreBurst', 'acidPool', 'drip', 'spark', 'casing', 'burst', 'dust', 'explosion', 'ring', 'corpse', 'text', 'tele', 'teleLine', 'shock'].forEach((n) => { delete g.fx[n]; });
      if (this._audioPlay) { ZS.Audio.play = this._audioPlay; this._audioPlay = null; }
      if (this._shake) { g.addShake = this._shake; this._shake = null; }
    },

    // Leave the match and go back to the lobby screen (lobby membership is kept).
    endMatchLocal() {
      const g = Game;
      if (g.mp && g.mp.role === 'host') this.unhookEffects(g);
      ZS.Base.clear(); g.buildOn = false; ZS.Coop.clear();
      g.mp = null; g.players = g.player ? [g.player] : [];
      g.zombies = []; g.bullets = []; g.pickups = []; g.mines = []; g.traps = []; g.grenades = []; g.spits = [];
      g.state = 'menu'; ZS.Input.reset(); document.body.classList.remove('in-game');
    },
    async backToLobby() {
      const g = Game, host = g.mp && g.mp.role === 'host';
      this.endMatchLocal();
      if (host) { this.broadcastR({ t: 'lobby' }); await Net.api('lobby_end', { code: Net.st.lobby && Net.st.lobby.code }); }
      else this.sendR(this.hostPeer(), { t: 'leavematch' });
      ZS.UI.showLobby();
      Net.kick();
    },
    // Quit to the main menu from the pause screen: leave the lobby altogether.
    async leaveMatch(silent) {
      await Net.leaveLobby();
      Game.state = 'menu'; ZS.UI.show('menu');
      if (!silent) ZS.UI.toast('You left the match');
    },
    hostDropPlayer(k) {
      const g = Game;
      const i = g.players.findIndex((p) => p.id === k);
      if (i > 0) { g.fx.text(g.players[i].x, g.players[i].y - 12, g.players[i].name + ' left', '#aaa'); g.players.splice(i, 1); }
    },

    // ---------------------------------------------------------------- message handling
    onMsg(k, m) {
      const g = Game;
      if (this.isHost()) {
        const peer = this.peers[k];
        if (!peer || !g.mp) return;
        const p = peer.player;
        if (m.t === 'in' && p && p.ctl) {
          const c = p.ctl;
          c.x = num(m.x, 1); c.y = num(m.y, 1);
          c.ax = num(m.ax, World.w); c.ay = num(m.ay, World.h);
          c.mouse.down = !!m.d; c.rv = !!m.rv;
          if (m.c !== c.lc) { c.lc = m.c; c.mouse.pressT = 0.15; }
        } else if (m.t === 'ev' && p && !p.dead) {
          if (m.e === 'r') p.startReload();
          else if (m.e === 'a' && (m.v === 0 || m.v === 1)) p.useAbility(m.v, g);
          else if (m.e === 'w') p.weaponAt(num(m.v, 20) | 0);
          else if (m.e === 'cw') p.cycleWeapon(m.v < 0 ? -1 : 1);
          else if (m.e === 'sp') p.cycleSpecial();
          else if (m.e === 'g') g.useGrenadeFor(p, p.ctl.ax, p.ctl.ay);
          else if (m.e === 'f') g.plantMineFor(p);
          else if (m.e === 't') g.placeTrapFor(p, String(m.v || ''));
        } else if (m.t === 'buy' && p && (g.state === 'shop' || g.mode === 'base')) {
          if (['upgrade', 'weapon', 'ammo', 'heal', 'special', 'trap'].includes(m.kind)) g.buyFor(p, m.kind, String(m.id || ''));
        } else if (m.t === 'bd' && p && g.mode === 'base') {
          let r;
          if (m.op === 'start') r = { ok: false, err: 'Only the host starts waves' };
          else r = ZS.Base.perform(g, p, { op: String(m.op), type: m.type, gx: m.gx, gy: m.gy, rot: m.rot, id: m.id, job: m.job, exp: m.exp });
          this.sendR(peer, { t: 'bdr', ok: !!r.ok, err: r.err || '' });
        } else if (m.t === 'png' && p) {
          ZS.Coop.hostRecv(p, m);
        } else if (m.t === 'leavematch') {
          this.hostDropPlayer(k);
        }
        return;
      }
      // client side
      if (m.t === 'diff') { if (ZS.Events.DIFFS[m.d]) { ZS.Events.diff = m.d; ZS.Events.renderRows(); } }
      else if (m.t === 'start') this.onStart(m);
      else if (m.t === 'snap') this.applySnap(m);
      else if (m.t === 'fx') this.replay(m.a);
      else if (m.t === 'pngb') ZS.Coop.show(m);
      else if (m.t === 'ach') { if (ZS.Ach) ZS.Ach.event(m.e); }
      else if (m.t === 'bs') { if (g.mp && g.mode === 'base') { ZS.Base.unpack(m.list); ZS.Survivors.unpackFull(m.sv); } }
      else if (m.t === 'bdr') { if (m.ok) ZS.Audio.play('buy'); else { ZS.Audio.play('deny'); if (m.err) ZS.UI.toast(m.err, null, 1800); } }
      else if (m.t === 'lobby') { if (g.mp) { this.endMatchLocal(); ZS.UI.showLobby(); } }
    },
    replay(list) {
      const g = Game;
      if (!g.mp) return;
      for (let i = 0; i < list.length; i++) {
        const e = list[i], n = e[0];
        if (n === '@a') ZS.Audio.play(e[1]);
        else if (n === '@s') g.addShake(e[1]);
        else if (typeof g.fx[n] === 'function') g.fx[n].apply(g.fx, e.slice(1));
      }
    },

    // ---------------------------------------------------------------- host: tick + snapshots
    updateHost(dt) {
      const g = Game, mp = g.mp;
      if (g.state === 'shop') {
        g.shopT -= dt;
        if (g.shopT <= 0) g.closeShopAndStart();
      }
      // Drop players whose connection went silent (closed tab, lost network).
      const t = Date.now();
      Object.keys(this.peers).forEach((k) => { const p = this.peers[k]; if (p.player && t - p.lastMsg > 10000) this.drop(k); });
      if (g.mode === 'base') {
        if (mp.bsRev !== ZS.Base.rev || t - (mp.bsT || 0) > 1500) { mp.bsRev = ZS.Base.rev; mp.bsT = t; this.broadcastR({ t: 'bs', list: ZS.Base.pack(), sv: ZS.Survivors.packFull() }); }
      }
      mp.acc += dt;
      if (mp.acc < SNAP_DT) return;
      mp.acc = 0; mp.tick++;
      const peers = Object.keys(this.peers).map((k) => this.peers[k]).filter((p) => p.ready && p.player);
      if (mp.events.length) { const ev = mp.events; mp.events = []; this.broadcastR({ t: 'fx', a: ev }); }
      if (!peers.length) return;
      const base = this.buildSnap(g, mp);
      if (g.mode === 'base') { base.bh = ZS.Base.packDirty(); base.sv = ZS.Survivors.packPos(); base.wx = ZS.Events.pack(); }
      peers.forEach((peer) => { base.me = this.meBlock(peer.player); this.sendU(peer, base); });
    },
    buildSnap(g, mp) {
      const flags = (p) => (p.dead ? 1 : 0) | (p.moving ? 2 : 0) | (p.flashT > 0 ? 4 : 0) | (p.muzzleT > 0 ? 8 : 0) | (p.ironT > 0 ? 16 : 0) | (p.dashT > 0 ? 32 : 0) | (p.regen ? 64 : 0);
      return {
        t: 'snap', tk: mp.tick, st: g.state, w: g.wave, ws: g.waveState, pt: r1(g.prepT || 0), sc: g.score, q: g.spawnQueue.length + (g.bossType ? 1 : 0), sh: Math.max(0, Math.ceil(g.shopT)),
        stt: { k: g.stats.kills, tm: r1(g.stats.time), ce: g.stats.coinsEarned, sh: g.stats.shots, hi: g.stats.hits, bt: g.stats.byType, bs: g.stats.bosses || 0 }, nb: !!g.newBest,
        pl: g.players.map((p) => [p.id, r1(p.x), r1(p.y), r2(p.angle), Math.ceil(p.hp), p.maxHp, p.cur, flags(p), r1(p.anim), r2(p.revT || 0)]),
        z: g.zombies.map((z) => [z.id, z.type, r1(z.x), r1(z.y), r2(z.angle), Math.ceil(z.hp), z.maxHp, r1(z.anim), (z.flashT > 0 ? 1 : 0) | (z.wind > 0 ? 2 : 0) | (z.stunT > 0 ? 4 : 0) | (z.burnT > 0 ? 8 : 0) | (z.enraged ? 16 : 0) | (z.hidden ? 32 : 0), z.variant || '']),
        hz: ZS.MapBoss.pack(g), mbf: [+(g.darkMul || 1).toFixed(2), +Math.max(0, g.grainT || 0).toFixed(1)],
        b: g.bullets.map((b) => [r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.color]),
        pk: g.pickups.map((o) => [o.id, o.type, r1(o.x), r1(o.y), o.w, o.v]),
        sp: g.spits.map((s) => [r1(s.x), r1(s.y), Math.round(s.vx), Math.round(s.vy)]),
        gr: g.grenades.map((o) => [r1(o.x), r1(o.y), r1(o.h || 0)]),
        mn: g.mines.map((o) => [r1(o.x), r1(o.y), o.armed ? 1 : 0]),
        wz: g.mode === 'base' ? null : ZS.Weather.pack(),
        tp: g.traps.map((o) => [o.k, r1(o.x), r1(o.y), r2(o.aim || 0), o.k === 'turret' ? o.ammo : o.k === 'wire' ? Math.round(o.hp) : o.k === 'spike' ? o.uses : Math.round(o.burning * 10), o.recoil > 0 ? 1 : 0]),
      };
    },
    meBlock(p) {
      return {
        coins: p.coins, up: p.up, owned: p.owned, mag: p.mag, reserve: p.reserve, items: p.items, cur: p.cur, spec: p.spec, sc: p.special,
        cd: p.abil.map((a) => r1(a.cd)), rt: r2(Math.max(0, p.reloadT)), rd: r2(p.reloadDur), sl: r1(Math.max(0, p.slowT)), rt2: r1(Math.max(0, p.rootT || 0)), at: r1(Math.max(0, p.adrenT)), stt: r1(Math.max(0, p.stimT)), it: r1(Math.max(0, p.ironT)),
        ht: r2(p.heat), oh: p.overheat ? 1 : 0, hp: Math.ceil(p.hp), mx: p.maxHp, dead: p.dead, x: r1(p.x), y: r1(p.y), rs: r1(p.respawnT || 0),
      };
    },

    // ---------------------------------------------------------------- client: apply snapshots + per-frame update
    applySnap(s) {
      const g = Game, mp = g.mp;
      if (!mp || s.tk < (mp.lastTk || 0) - 100) return;
      mp.lastTk = s.tk; mp.lastSnap = Date.now();
      const prevWave = g.wave, prevState = g.state;
      g.wave = s.w; g.waveState = s.ws; g.prepT = s.pt; g.score = s.sc;
      g.spawnQueue = new Array(Math.max(0, s.q));
      g.stats = { kills: s.stt.k, time: s.stt.tm, coinsEarned: s.stt.ce, shots: s.stt.sh, hits: s.stt.hi, byType: s.stt.bt, bosses: s.stt.bs || 0 };
      g.newBest = false; g.shopT = s.sh;

      // players
      s.pl.forEach((r) => {
        const p = g.players.find((q) => q.id === r[0]);
        if (!p) return;
        const f = r[7];
        if (p !== g.player) { p.tx = r[1]; p.ty = r[2]; p.angle = r[3]; p.hp = r[4]; p.maxHp = r[5]; p.cur = r[6]; p.dead = !!(f & 1); }
        else { p.sx = r[1]; p.sy = r[2]; }
        p.regen = !!(f & 64); p.moving = !!(f & 2); p.flashT = f & 4 ? 0.06 : 0; p.muzzleT = f & 8 ? 0.05 : 0; p.ironT = f & 16 ? 1 : 0;
        if (p !== g.player) p.anim = r[8];
        p.revT = r[9] || 0;
      });
      // my private state
      const me = s.me, p = g.player;
      if (me) {
        if (me.hp < mp.lastHp - 0.5 && !p.dead) { g.hurtFlash = 0.5; g.addShake(3); ZS.Audio.play('hurt'); }
        mp.lastHp = me.hp;
        p.coins = me.coins; p.up = me.up; p.owned = me.owned; p.mag = me.mag; p.reserve = me.reserve; p.items = me.items; p.cur = me.cur; p.spec = me.spec || p.spec; p.special = me.sc || null;
        p.hp = me.hp; p.maxHp = me.mx; p.dead = me.dead; p.respawnT = me.rs || 0;
        p.abil.forEach((a, i) => { a.cd = me.cd[i]; });
        p.heat = me.ht || 0; p.overheat = !!me.oh; p.reloadT = me.rt; p.reloadDur = me.rd; p.adrenT = me.at; p.slowT = me.sl || 0; p.rootT = me.rt2 || 0; p.stimT = me.stt; p.ironT = Math.max(p.ironT, me.it);
        if (p.sx === undefined || Math.hypot(me.x - p.x, me.y - p.y) > 60) { p.x = me.x; p.y = me.y; }
        if (g.state === 'shop' || (g.mode === 'base' && ZS.UI.current === 'shop')) {
          const sig = me.coins + '|' + JSON.stringify(me.up) + JSON.stringify(me.owned) + me.hp + JSON.stringify(me.reserve);
          if (sig !== mp.shopSig) { mp.shopSig = sig; ZS.UI.renderShop(); }
        }
      }
      if (g.mode === 'base' && s.bh) ZS.Base.applyHp(s.bh);
      if (g.mode === 'base' && s.sv) ZS.Survivors.applyPos(s.sv);
      if (g.mode === 'base' && s.wx) ZS.Events.applyNet(s.wx);
      // zombies
      const seen = {};
      s.z.forEach((r) => {
        let z = mp.zmap[r[0]]; const fresh = !z;
        if (!z) { z = new ZS.Zombie(r[1], r[2], r[3], 1, null); z.id = r[0]; mp.zmap[r[0]] = z; if (z.boss) g.bossIntro(z); }
        if (!fresh && z.hp > r[5] && ZS.Settings.v.dmgNums) z.accD = (z.accD || 0) + (z.hp - r[5]);
        if (z.accD >= 1) { g.fx.dmgNum(z.x, z.y - z.radius, z.accD, z.id); z.accD = 0; }
        z.tx = r[2]; z.ty = r[3]; z.angle = r[4]; z.hp = r[5]; z.maxHp = r[6]; z.anim = r[7];
        z.flashT = r[8] & 1 ? 0.06 : 0; z.wind = r[8] & 2 ? 1 : 0; z.stunT = r[8] & 4 ? 1 : 0; z.burnT = r[8] & 8 ? 1 : 0; z.enraged = !!(r[8] & 16); z.hidden = !!(r[8] & 32); if (z.mapboss && (r[8] & 1)) ZS.MapBoss.reveal(z); z.variant = r[9] || undefined;
        seen[r[0]] = 1;
      });
      Object.keys(mp.zmap).forEach((id) => { if (!seen[id]) { const z = mp.zmap[id]; ZS.UI.feed(z.boss ? C_NAME(z) + ' defeated' : C_NAME(z), z.boss ? 'boss' : '', null); delete mp.zmap[id]; } });
      g.zombies = Object.keys(mp.zmap).map((id) => mp.zmap[id]);
      // projectiles
      g.bullets = s.b.map((r) => ({ x: r[0], y: r[1], vx: r[2], vy: r[3], color: r[4] }));
      ZS.MapBoss.unpack(g, s.hz, s.mbf);
      g.spits = s.sp.map((r) => ({ x: r[0], y: r[1], vx: r[2], vy: r[3] }));
      g.grenades = s.gr.map((r) => ({ x: r[0], y: r[1], h: r[2] }));
      g.traps = (s.tp || []).map((r) => ({ k: r[0], x: r[1], y: r[2], aim: r[3], ammo: r[4], hp: r[4], uses: r[4], burning: r[0] === 'barrel' ? r[4] / 10 : 0, recoil: r[5] ? 0.05 : 0 }));
      if (s.wz) ZS.Weather.applyNet(s.wz);
      g.mines = s.mn.map((r) => ({ x: r[0], y: r[1], armed: !!r[2], blink: performance.now() / 1000 }));
      const pseen = {};
      s.pk.forEach((r) => {
        let o = mp.pkmap[r[0]];
        if (!o) { o = { id: r[0], type: r[1], x: r[2], y: r[3], w: r[4], v: r[5], bob: Math.random() * 6 }; mp.pkmap[r[0]] = o; }
        o.tx = r[2]; o.ty = r[3]; pseen[r[0]] = 1;
      });
      Object.keys(mp.pkmap).forEach((id) => { if (!pseen[id]) delete mp.pkmap[id]; });
      g.pickups = Object.keys(mp.pkmap).map((id) => mp.pkmap[id]);

      // state / UI transitions
      if (s.st !== prevState) {
        g.state = s.st;
        if (s.st === 'shop') { mp.shopSig = ''; ZS.UI.showShop(); }
        else if (s.st === 'playing' && prevState === 'shop') ZS.UI.show(null);
        else if (s.st === 'gameover') ZS.UI.showGameOver();
        else if (s.st === 'dying') ZS.Audio.play('gameover');
      }
      if (s.st === 'shop') ZS.UI.updateShopTimer();
      if (g.wave !== prevWave && s.st === 'playing') {
        ZS.UI.banner('WAVE ' + g.wave, g.mode === 'base' ? (ZS.Events.bannerText() || 'Hold the base together') : (C_BOSS(g.wave) ? 'BOSS WAVE: ' + C_BOSS(g.wave) : 'Survive together'));
      }
    },
    updateClient(dt) {
      const g = Game, mp = g.mp, p = g.player, I = ZS.Input;
      ZS.Weather.update(g, dt);
      if (mp.lastSnap && Date.now() - mp.lastSnap > 12000) { ZS.UI.toast('Lost connection to the host'); this.leaveMatch(true); return; }
      // smooth everything the host owns
      const k = Math.min(1, dt * 16);
      g.players.forEach((q) => {
        if (q === p) return;
        q.x += (q.tx - q.x) * k; q.y += (q.ty - q.y) * k;
        if (q.moving) q.anim += dt * 9;
      });
      for (let i = 0; i < g.zombies.length; i++) {
        const z = g.zombies[i]; z.x += (z.tx - z.x) * k; z.y += (z.ty - z.y) * k;
        if (z.burnT > 0 && Math.random() < dt * 14) g.fx.add({ x: z.x + (Math.random() - 0.5) * z.radius, y: z.y + (Math.random() - 0.5) * z.radius, vx: 0, vy: -20, life: 0.4, max: 0.4, color: Math.random() < 0.5 ? '#ff9a2a' : '#ffd860', size: 1.5, drag: 1 });
      }
      for (let i = 0; i < g.pickups.length; i++) { const o = g.pickups[i]; o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; o.bob += dt * 4; }
      g.bullets.forEach((b) => { b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; });
      g.spits.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; });
      ZS.MapBoss.tick(g, dt);

      // local prediction for my own player
      const menuOpen = ZS.UI.current === 'pause' || (g.mode === 'base' && ZS.UI.current === 'shop');
      if (menuOpen) I.reset();
      const ax = I.axis();
      if (!p.dead && g.state === 'playing') {
        const sp = p.moveSpeed();
        p.x += ax.x * sp * dt; p.y += ax.y * sp * dt;
        World.collide(p);
        p.moving = ax.x !== 0 || ax.y !== 0;
        if (p.moving) p.anim += dt * 9;
        const aim = p.aim(g);
        p.angle = Math.atan2(aim.y - p.y, aim.x - p.x);
        if (p.sx !== undefined) {
          const ex = p.sx - p.x, ey = p.sy - p.y;
          if (Math.hypot(ex, ey) > 40) { p.x = p.sx; p.y = p.sy; } else { p.x += ex * dt * 1.2; p.y += ey * dt * 1.2; }
        }
      } else if (p.sx !== undefined) { p.x = p.sx; p.y = p.sy; }
      p.reloadT = Math.max(0, p.reloadT - dt);
      p.adrenT -= dt; p.stimT -= dt; p.ironT -= dt;
      p.abil.forEach((a) => { a.cd = Math.max(0, a.cd - dt); });
      g.fx.update(dt);
      World.updateRoofs(p.x, p.y, dt);
      g.updateCamera(dt);

      // send input
      mp.sendT += dt;
      if (mp.sendT >= INPUT_DT) {
        mp.sendT = 0;
        if (I.mouse.pressT > 0) { if (!g.buildOn) mp.click++; I.mouse.pressT = 0; }
        const aim = p.aim(g);
        this.sendU(this.hostPeer(), { t: 'in', x: ax.x, y: ax.y, ax: r1(aim.x), ay: r1(aim.y), d: I.mouse.down && !menuOpen && !g.buildOn && g.state === 'playing' ? 1 : 0, c: mp.click, rv: I.keys.KeyX ? 1 : 0 });
      }
    },
  });

  // Player.aim for the local client uses the mouse (ctl is null), so nothing else to patch.
})();
