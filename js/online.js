/* Online accounts and leaderboard (talks to /api/lb). Falls back gracefully if offline. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const U = ZS.U;
  const Online = {
    user: U.store.get('zs2d_user', null), // { name, token }
    async call(method, body, query) {
      try {
        const r = await fetch('/api/lb' + (query || ''), method === 'GET' ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json();
        return j;
      } catch (e) { return { ok: false, error: 'Cannot reach the server. Check your connection.' }; }
    },
    async auth(action, name, password) {
      const j = await this.call('POST', { action, name, password });
      if (j.ok) { this.user = { name: j.name, token: j.token }; U.store.set('zs2d_user', this.user); }
      return j;
    },
    logout() { this.user = null; U.store.set('zs2d_user', null); },
    top(map) { return this.call('GET', null, '?map=' + encodeURIComponent(map)); },
    async submit(map, score, wave, extra) {
      if (!this.user) return { ok: false, error: 'guest' };
      const j = await this.call('POST', Object.assign({ action: 'submit', token: this.user.token, map, score, wave }, extra || {}));
      if (!j.ok && /log in again/i.test(j.error || '')) this.logout();
      return j;
    },
  };
  ZS.Online = Online;
})();
