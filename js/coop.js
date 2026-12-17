/* Co-op extras: reviving downed teammates (hold X), map pings (C) and quick-chat (T). Multiplayer only.
   The host decides everything; clients only send "I am holding X" / "I pinged here" / "I said line N". */
(function () {
  const ZS = window.ZS, U = ZS.U;
  const $ = (id) => document.getElementById(id);
  const REVIVE_TIME = 3, REVIVE_RANGE = 34;
  const LINES = ['Need ammo!', 'Need healing!', 'Help over here!', 'Gate is breaking!', 'Watch out!', 'Fall back!', 'Thanks!'];
  const COLS = ['#6ad0ff', '#ffd84a', '#6aff9a', '#ff8a5a'];

  const Coop = {
    LINES, pings: [], chats: {}, wheel: false,

    // ---------------------------------------------------------------- revive (host / single player)
    held(q) { return q.ctl ? !!q.ctl.rv : !!ZS.Input.keys['KeyX']; },
    updateRevive(g, dt) {
      if (g.players.length < 2) return;
      for (let i = 0; i < g.players.length; i++) {
        const d = g.players[i];
        if (!d.dead) { d.revT = 0; continue; }
        let by = null;
        for (let j = 0; j < g.players.length; j++) {
          const q = g.players[j];
          if (q === d || q.dead) continue;
          if (Math.hypot(q.x - d.x, q.y - d.y) < REVIVE_RANGE && this.held(q)) { by = q; break; }
        }
        if (by) {
          d.revT = (d.revT || 0) + dt;
          if (d.revT >= REVIVE_TIME * (by.role === 'medic' ? 0.5 : 1)) {
            d.dead = false; d.hp = Math.max(1, Math.ceil(d.maxHp * 0.45)); d.invuln = 2.5; d.regenDelay = 3; d.revT = 0; d.respawnT = 0;
            g.fx.ring(d.x, d.y, 18, '#6aff9a'); g.fx.burst(d.x, d.y, 8, '#6aff9a'); ZS.Audio.play('ready');
            g.fx.text(d.x, d.y - 14, (d.name || 'Player') + ' revived!', '#6aff9a');
            if (by === g.player) ZS.Ach && ZS.Ach.event('revive');
            else if (g.mp && by.id) ZS.MP.sendTo(by.id, { t: 'ach', e: 'revive' });
          }
        } else d.revT = Math.max(0, (d.revT || 0) - dt * 2);
      }
    },
    drawDowned(ctx, camX, camY, g) {
      const me = g.player;
      g.players.forEach((q) => {
        if (!q.dead) return;
        const x = Math.round(q.x - camX), y = Math.round(q.y - camY), t = performance.now() / 1000;
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 8, y + 1, 16, 4);
        ctx.fillStyle = q.B ? q.B.jacket : '#6a7a8a'; ctx.fillRect(x - 7, y - 4, 11, 6);
        ctx.fillStyle = '#e0b896'; ctx.fillRect(x + 4, y - 4, 5, 5);
        ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 6, y + 1, 4, 2); ctx.fillRect(x - 1, y + 1, 4, 2);
        const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * 3));
        ctx.fillStyle = 'rgba(214,58,58,' + pulse + ')'; ctx.fillRect(x - 1, y - 14, 3, 7); ctx.fillRect(x - 3, y - 12, 7, 3);
        ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center';
        const near = me && !me.dead && q !== me && Math.hypot(me.x - q.x, me.y - q.y) < REVIVE_RANGE * 2;
        const label = q === me ? 'YOU ARE DOWN - a teammate can revive you' : near ? 'HOLD X TO REVIVE ' + (q.name || '') : (q.name || '') + ' is down';
        ctx.fillStyle = '#000'; ctx.fillText(label, x + 1, y - 17); ctx.fillStyle = q === me || near ? '#ffd84a' : '#ddd'; ctx.fillText(label, x, y - 18);
        if (q.revT > 0) { ctx.fillStyle = '#000'; ctx.fillRect(x - 11, y + 7, 22, 4); ctx.fillStyle = '#6aff9a'; ctx.fillRect(x - 10, y + 8, Math.round(20 * Math.min(1, q.revT / REVIVE_TIME)), 2); }
        ctx.textAlign = 'left';
      });
    },

    // ---------------------------------------------------------------- pings and quick chat
    onKey(code) {
      const g = ZS.Game;
      if (!g.mp) return false;
      if (this.wheel) {
        if (code === 'Escape' || code === 'KeyT') { this.closeWheel(); return true; }
        const m = /^Digit([1-7])$/.exec(code); if (m) { this.say(Number(m[1]) - 1); this.closeWheel(); return true; }
        return false;
      }
      if (code === 'KeyC') { this.sendPing('p', g.mouseWorldX(), g.mouseWorldY()); return true; }
      if (code === 'KeyT') { this.openWheel(); return true; }
      return false;
    },
    openWheel() {
      let w = $('qc');
      if (!w) {
        w = document.createElement('div'); w.id = 'qc';
        w.innerHTML = '<h4>QUICK CHAT</h4>' + LINES.map((l, i) => '<button data-i="' + i + '"><em>' + (i + 1) + '</em> ' + l + '</button>').join('') + '<small>C = ping the map. T or Esc closes.</small>';
        document.body.appendChild(w);
        w.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.say(Number(b.dataset.i)); this.closeWheel(); }));
        w.addEventListener('mousedown', (e) => e.stopPropagation());
      }
      w.style.display = 'block'; this.wheel = true;
    },
    closeWheel() { const w = $('qc'); if (w) w.style.display = 'none'; this.wheel = false; },
    say(i) { const g = ZS.Game; this.sendPing(i, g.player.x, g.player.y); },
    sendPing(k, x, y) {
      const g = ZS.Game; if (!g.mp || g.player.dead && k === 'p') return;
      if (ZS.Ach) ZS.Ach.event('ping');
      if (g.mp.role === 'host') this.hostRecv(g.player, { k, x, y });
      else ZS.MP.sendR(ZS.MP.hostPeer(), { t: 'png', k, x, y });
    },
    hostRecv(p, m) {
      const g = ZS.Game, now = Date.now();
      if (p.pingT && now - p.pingT < 500) return;
      const k = m.k === 'p' ? 'p' : Number.isInteger(m.k) && m.k >= 0 && m.k < LINES.length ? m.k : null;
      if (k === null) return;
      p.pingT = now;
      const msg = { t: 'pngb', f: p.id || 'host', n: p.name || 'Player', k, x: Math.max(0, Math.min(ZS.World.w, +m.x || 0)), y: Math.max(0, Math.min(ZS.World.h, +m.y || 0)) };
      ZS.MP.broadcastR(msg); this.show(msg);
    },
    show(m) {
      const g = ZS.Game, idx = Math.max(0, g.players.findIndex((q) => q.id === m.f || (m.f === 'host' && q === g.player)));
      const col = COLS[idx % COLS.length], t = performance.now() / 1000;
      const who = String(m.n || 'Player').replace(/[<>&]/g, '');
      if (m.k === 'p') { this.pings = this.pings.filter((q) => q.f !== m.f); this.pings.push({ f: m.f, n: who, x: m.x, y: m.y, t, col }); ZS.Audio.play('ready'); }
      else { this.chats[m.f] = { text: LINES[m.k], t, col }; ZS.UI.toast(who + ': ' + LINES[m.k], null, 2600); ZS.Audio.play('click'); }
    },
    clear() { this.pings = []; this.chats = {}; this.closeWheel(); },
    drawPings(ctx, camX, camY, g) {
      const t = performance.now() / 1000, vw = g.vw, vh = g.vh;
      this.pings = this.pings.filter((p) => t - p.t < 7);
      this.pings.forEach((p) => {
        let x = p.x - camX, y = p.y - camY;
        const off = x < 6 || y < 6 || x > vw - 6 || y > vh - 6;
        x = U.clamp(x, 10, vw - 10); y = U.clamp(y, 12, vh - 12);
        const bob = Math.sin(t * 6) * 1.5, a = Math.min(1, (7 - (t - p.t)) / 1.5);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#000'; ctx.fillRect(Math.round(x) - 4, Math.round(y + bob) - 10, 9, 9);
        ctx.fillStyle = p.col; ctx.fillRect(Math.round(x) - 3, Math.round(y + bob) - 9, 7, 7); ctx.fillRect(Math.round(x) - 1, Math.round(y + bob) - 1, 3, 4);
        if (!off) { ctx.strokeStyle = p.col; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), 6 + ((t * 10) % 8), 0, 6.283); ctx.stroke(); }
        ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(p.n, Math.round(x) + 1, Math.round(y) - 12); ctx.fillStyle = p.col; ctx.fillText(p.n, Math.round(x), Math.round(y) - 13);
        ctx.textAlign = 'left'; ctx.globalAlpha = 1;
      });
      g.players.forEach((q) => {
        const c = this.chats[q.id] || (q === g.player && this.chats.host);
        if (!c || t - c.t > 4) return;
        const x = Math.round(q.x - camX), y = Math.round(q.y - camY) - 26;
        ctx.font = 'bold 6px monospace'; const w = ctx.measureText(c.text).width + 8;
        ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(Math.round(x - w / 2), y - 8, Math.round(w), 11);
        ctx.fillStyle = c.col; ctx.textAlign = 'center'; ctx.fillText(c.text, x, y); ctx.textAlign = 'left';
      });
    },
  };
  ZS.Coop = Coop;
})();
