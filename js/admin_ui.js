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
      $('adm-code').style.display = $('btn-adm-claim').style.display = on ? 'none' : '';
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
    async news() {
      const j = await this.call('ad_announce', { text: $('adm-news').value });
      if (j.ok) { this.msg(j.text ? 'Announcement posted.' : 'Announcement cleared.'); this.showNews(j.text); $('adm-news').value = ''; } else this.msg(j.error || 'Failed', true);
    },
    showNews(t) { const n = $('menu-news'); if (!n) return; n.textContent = t || ''; n.style.display = t ? 'block' : 'none'; },
    async loadNews() { const j = await ZS.Online.call('POST', { action: 'an_get' }); if (j && j.ok) this.showNews(j.text); },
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
