/* Admin account tools. An account becomes admin by entering the secret code (the server's ADMIN_KEY). The server checks
   everything again on every action, so these buttons are only a convenience: they do nothing for a non-admin. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const $ = (id) => document.getElementById(id);
  const A = {
    isAdmin() { return !!(ZS.Online && ZS.Online.user && ZS.Online.admin); },
    call(action, extra) { return ZS.Online.call('POST', Object.assign({ action, token: ZS.Online.user ? ZS.Online.user.token : '' }, extra || {})); },
    msg(t, bad) { const m = $('adm-msg'); if (m) { m.textContent = t || ''; m.style.color = bad ? '#ff8a7a' : '#8fd49a'; } },
    refresh() {
      const on = this.isAdmin();
      $('acc-admin').style.display = ZS.Online.user ? 'block' : 'none';
      document.querySelector('#acc-admin .adm-row').style.display = on ? 'none' : 'flex';
      $('adm-on').style.display = on ? 'block' : 'none';
      $('adm-state').textContent = on ? 'ADMIN account. You can edit ideas, remove leaderboard scores and post an announcement.' : 'Have an admin code? Enter it to make this account an admin.';
      this.msg('');
    },
    async claim() {
      const code = $('adm-code').value; if (!code) return;
      this.msg('Checking...');
      const j = await this.call('admin_claim', { code });
      $('adm-code').value = '';
      if (j.ok) { ZS.Online.admin = true; this.refresh(); this.msg('You are now an admin.'); } else this.msg(j.error || 'Could not unlock', true);
    },
    async off() { const j = await this.call('admin_off'); if (j.ok) { ZS.Online.admin = false; this.refresh(); this.msg('Admin removed from this account.'); } else this.msg(j.error || 'Failed', true); },
    items: [],
    async news() {
      const text = $('adm-news').value.trim(); if (!text) return;
      const j = await this.call('ad_announce', { text, from: $('adm-from').value, until: $('adm-until').value });
      if (j.ok) { $('adm-news').value = ''; $('adm-from').value = ''; $('adm-until').value = ''; this.showNews(j.items); this.msg('Announcement added.'); } else this.msg(j.error || 'Failed', true);
    },
    async newsDel(id) { const j = await this.call(id === 'all' ? 'ad_announce_clear' : 'ad_announce_del', { id }); if (j.ok) { this.showNews(j.items); this.msg('Removed.'); } else this.msg(j.error || 'Failed', true); },
    // Menu banner list for everyone, plus (for admins) the list with a remove button on each one in the account page.
    showNews(items) {
      this.items = items || [];
      const today = new Date().toISOString().slice(0, 10), live = (i) => (!i.from || i.from <= today) && (!i.until || i.until >= today);
      const w = $('menu-news'); if (w) { w.textContent = ''; this.items.filter(live).forEach((i) => { const n = document.createElement('p'); n.className = 'news'; n.textContent = i.text; w.appendChild(n); }); }
      const l = $('adm-news-list'); if (!l) return; l.textContent = '';
      this.items.forEach((i) => {
        const r = document.createElement('div'); r.className = 'news-row';
        const t = document.createElement('span'); t.textContent = i.text + (i.from || i.until ? '  [' + (live(i) ? 'live' : (i.from && i.from > today ? 'scheduled' : 'ended')) + ': ' + (i.from || 'now') + ' to ' + (i.until || 'no end') + ']' : '');
        const x = document.createElement('button'); x.className = 'news-x'; x.textContent = '\u2715'; x.title = 'Remove this announcement'; x.addEventListener('click', () => this.newsDel(i.id));
        r.appendChild(t); r.appendChild(x); l.appendChild(r);
      });
      if (this.items.length > 1) { const c = document.createElement('button'); c.className = 'btn small'; c.textContent = 'Remove all'; c.addEventListener('click', () => this.newsDel('all')); l.appendChild(c); }
    },
    async loadNews() { const j = this.isAdmin() ? await this.call('ad_announce_list') : await ZS.Online.call('POST', { action: 'an_get' }); if (j && j.ok) this.showNews(j.items); },
    // helpers used by the idea list and leaderboard
    async idea(action, id, extra) {
      const j = await this.call(action, Object.assign({ id }, extra || {}));
      if (!j.ok) { ZS.UI.toast(j.error || 'Admin action failed', null, 2200); return false; }
      return true;
    },
    async removeScore(map, name) {
      if (!confirm('Remove ' + name + ' from this leaderboard?')) return false;
      const j = await this.call('ad_lb_del', { map, name });
      if (!j.ok) { ZS.UI.toast(j.error || 'Admin action failed', null, 2200); return false; }
      return true;
    },
  };
  ZS.AdminUI = A;
  document.addEventListener('DOMContentLoaded', () => {
    $('btn-adm-claim').addEventListener('click', () => A.claim());
    $('adm-code').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') A.claim(); });
    $('adm-code').addEventListener('keyup', (e) => e.stopPropagation());
    $('adm-news').addEventListener('keydown', (e) => e.stopPropagation());
    $('adm-news').addEventListener('keyup', (e) => e.stopPropagation());
    $('btn-adm-off').addEventListener('click', () => A.off());
    $('btn-adm-news').addEventListener('click', () => A.news());
    A.loadNews();
  });
})();
