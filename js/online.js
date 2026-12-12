/* Online accounts, saved progression and leaderboard (talks to /api/lb). Falls back gracefully if offline. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const U = ZS.U;
  const Online = {
    user: U.store.get('zs2d_user', null), // { name, token }
    profile: U.store.get('zs2d_profile', {}), // progression flags saved to the account (e.g. Base Defence tutorial done)
    async call(method, body, query) {
      try {
        const r = await fetch('/api/lb' + (query || ''), method === 'GET' ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        return await r.json();
      } catch (e) { return { ok: false, error: 'Cannot reach the server. Check your connection.' }; }
    },
    setProfile(p) { this.profile = Object.assign({}, p || {}); U.store.set('zs2d_profile', this.profile); },
    async auth(action, name, password) {
      const j = await this.call('POST', { action, name, password });
      if (j.ok) {
        this.user = { name: j.name, token: j.token }; U.store.set('zs2d_user', this.user);
        // Progress made as a guest on this device is kept when the account has none of its own yet.
        const guest = U.store.get('zs2d_guest_flags', {});
        const merged = Object.assign({}, j.profile || {});
        const push = {};
        Object.keys(guest).forEach((k) => { if (guest[k] && !merged[k]) { merged[k] = guest[k]; push[k] = guest[k]; } });
        this.setProfile(merged);
        if (Object.keys(push).length) this.call('POST', { action: 'profile', token: j.token, patch: push });
      }
      return j;
    },
    // Called at start-up: confirms the saved session is still valid and refreshes the saved progression.
    async restore() {
      if (!this.user) return;
      const j = await this.call('POST', { action: 'me', token: this.user.token });
      if (j.ok) this.setProfile(j.profile);
      else if (/log in again/i.test(j.error || '')) this.logout();
    },
    logout() { this.user = null; U.store.set('zs2d_user', null); this.setProfile({}); },
    // Progression flags: per account when logged in, per device for guests.
    flag(k) { return this.user ? !!this.profile[k] : !!U.store.get('zs2d_guest_flags', {})[k]; },
    async setFlag(k) {
      if (!this.user) { const g = U.store.get('zs2d_guest_flags', {}); g[k] = true; U.store.set('zs2d_guest_flags', g); return { ok: true }; }
      this.profile[k] = true; this.setProfile(this.profile);
      const j = await this.call('POST', { action: 'profile', token: this.user.token, patch: { [k]: true } });
      if (j.ok) this.setProfile(j.profile);
      return j;
    },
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
