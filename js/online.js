/* Online accounts, saved progression and leaderboard (talks to /api/lb). Falls back gracefully if offline. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const U = ZS.U;
  const Online = {
    admin: false, // set by the server when this account has unlocked admin
    user: U.store.get('zs2d_user', null), // { name, token }
    profile: U.store.get('zs2d_profile', {}), // progression flags saved to the account (e.g. Base Defence tutorial done)
    async call(method, body, query) {
      try {
        const r = await fetch(ZS.API_BASE + '/api/lb' + (query || ''), method === 'GET' ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        return await r.json();
      } catch (e) { return { ok: false, error: 'Cannot reach the server. Check your connection.' }; }
    },
    setProfile(p) { this.profile = Object.assign({}, p || {}); U.store.set('zs2d_profile', this.profile); },
    guest() { return U.store.get('zs2d_guest_flags', {}); },
    data() { return this.user ? this.profile : this.guest(); },
    // Progression (tutorial flag, achievements, lifetime kills): per account when logged in, per device for guests.
    async save(patch) {
      const d = Object.assign({}, this.data());
      if (patch.ach) d.ach = Object.assign({}, d.ach || {}, patch.ach);
      if (typeof patch.kills === 'number') d.kills = Math.max(d.kills || 0, patch.kills);
      Object.keys(patch).forEach((k) => { if (typeof patch[k] === 'boolean') d[k] = patch[k]; });
      if (!this.user) { U.store.set('zs2d_guest_flags', d); return { ok: true }; }
      this.setProfile(d);
      const j = await this.call('POST', { action: 'profile', token: this.user.token, patch });
      if (j.ok) this.setProfile(Object.assign({}, j.profile, { ach: Object.assign({}, d.ach || {}, j.profile.ach || {}) }));
      return j;
    },
    async auth(action, name, password) {
      const j = await this.call('POST', { action, name, password });
      if (j.ok) {
        this.user = { name: j.name, token: j.token }; U.store.set('zs2d_user', this.user); this.admin = !!j.admin;
        this.setProfile(j.profile || {});
        // Progress made as a guest on this device is carried over to the account.
        const g = this.guest(), patch = {};
        Object.keys(g).forEach((k) => { if (g[k] === true && !this.profile[k]) patch[k] = true; });
        if (g.ach && Object.keys(g.ach).some((id) => !(this.profile.ach || {})[id])) patch.ach = g.ach;
        if (typeof g.kills === 'number' && g.kills > (this.profile.kills || 0)) patch.kills = g.kills;
        if (Object.keys(patch).length) await this.save(patch);
      }
      return j;
    },
    // Called at start-up: confirms the saved session is still valid and refreshes the saved progression.
    async restore() {
      if (!this.user) return;
      const j = await this.call('POST', { action: 'me', token: this.user.token });
      if (j.ok) { this.setProfile(j.profile); this.admin = !!j.admin; }
      else if (/log in again/i.test(j.error || '')) this.logout();
    },
    logout() { this.user = null; this.admin = false; U.store.set('zs2d_user', null); this.setProfile({}); },
    flag(k) { return !!this.data()[k]; },
    setFlag(k) { return this.save({ [k]: true }); },
    top(map, f) { f = f || {}; return this.call('GET', null, '?map=' + encodeURIComponent(map) + (f.build ? '&build=' + f.build : '') + (f.period ? '&period=' + f.period : '')); },
    getProfile(name) { return this.call('POST', { action: 'profile_get', name }); },
    // Game-over saves go one after another so two of them never rewrite the same account at the same moment.
    q: Promise.resolve(),
    seq(fn) { const r = this.q.then(fn, fn); this.q = r.catch(() => {}); return r; },
    runStart() { const G = ZS.Game; G.runId = ''; if (!this.user || G.sandbox || G.story || G.mp || G.mode === 'base') return; const tk = this.user.token; this.call('POST', { action: 'run_start', token: tk }).then((j) => { if (j && j.ok) G.runId = j.id; }).catch(() => {}); },
    addStats(add) { return this.user ? this.seq(() => this.call('POST', { action: 'stats_add', token: this.user.token, add })) : Promise.resolve({ ok: false }); },
    async submit(map, score, wave, extra) {
      if (!this.user) return { ok: false, error: 'guest' };
      const j = await this.seq(() => this.call('POST', Object.assign({ action: 'submit', token: this.user.token, map, score, wave, run: ZS.Game.runId || '' }, extra || {})));
      if (!j.ok && /log in again/i.test(j.error || '')) this.logout();
      return j;
    },
  };
  ZS.Online = Online;
})();
