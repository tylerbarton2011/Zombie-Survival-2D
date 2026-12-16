/* Suggestion box: players send ideas, vote and report. Talks to /api/lb (sg_* actions). All text is shown with textContent. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const $ = (id) => document.getElementById(id);
  const Ideas = {
    items: [],
    async call(action, extra) {
      const O = ZS.Online;
      return O.call('POST', Object.assign({ action, token: O.user ? O.user.token : '' }, extra || {}));
    },
    msg(t, bad) { const m = $('idea-msg'); if (m) { m.textContent = t; m.style.color = bad ? '#ff8a7a' : '#8fd49a'; } },
    needLogin() { return !ZS.Online.user; },
    async send() {
      if (this.needLogin()) { this.msg('Log in to send an idea.', true); return; }
      const t = $('idea-text'), text = t.value.trim();
      if (text.length < 8) { this.msg('Write a little more (at least 8 characters).', true); return; }
      $('idea-send').disabled = true;
      const j = await this.call('sg_add', { text });
      $('idea-send').disabled = false;
      if (j.ok) { t.value = ''; this.msg('Sent! Thanks for the idea.'); this.items = j.items; }
      else this.msg(j.error || 'Could not send. Try again.', true);
    },
    async open() {
      this.render([], 'Loading...');
      ZS.UI.show('ideas');
      const j = await this.call('sg_list');
      if (j.ok) { this.items = j.items; this.render(this.items); } else this.render([], j.error || 'Could not load ideas.');
    },
    render(list, note) {
      const box = $('ideas-list'); box.textContent = '';
      if (!list.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = note || 'No ideas yet. Be the first to send one from the menu.'; box.appendChild(p); return; }
      list.forEach((it) => {
        const row = document.createElement('div'); row.className = 'idea';
        const vt = document.createElement('div'); vt.className = 'vt';
        const vb = document.createElement('button'); vb.textContent = '▲ ' + it.votes; if (it.mine) vb.className = 'on';
        vb.addEventListener('click', () => this.act('sg_vote', it.id));
        vt.appendChild(vb);
        const tx = document.createElement('div'); tx.className = 'tx';
        if (it.st) { const bd = document.createElement('span'); bd.className = 'st st-' + it.st; bd.textContent = it.st === 'done' ? 'DONE' : 'PLANNED'; tx.appendChild(bd); }
        tx.appendChild(document.createTextNode(it.text));
        const sm = document.createElement('small'); sm.textContent = 'by ' + it.by + ' ';
        if (!it.own) { const rp = document.createElement('button'); rp.className = 'rp'; rp.textContent = 'report'; rp.addEventListener('click', () => { if (confirm('Report this idea as spam or abuse?')) this.act('sg_report', it.id); }); sm.appendChild(rp); }
        tx.appendChild(sm);
        if (ZS.AdminUI && ZS.AdminUI.isAdmin()) {
          const bar = document.createElement('div'); bar.className = 'admbar';
          if (it.rep) { const r = document.createElement('span'); r.className = 'rep'; r.textContent = it.rep + ' report' + (it.rep > 1 ? 's' : ''); bar.appendChild(r); }
          const btn = (label, fn, on) => { const b = document.createElement('button'); b.textContent = label; if (on) b.className = 'on'; b.addEventListener('click', fn); bar.appendChild(b); };
          const A = ZS.AdminUI, again = async (ok) => { if (ok) this.open(); };
          btn('Planned', async () => again(await A.idea('ad_set', it.id, { st: it.st === 'planned' ? '' : 'planned' })), it.st === 'planned');
          btn('Done', async () => again(await A.idea('ad_set', it.id, { st: it.st === 'done' ? '' : 'done' })), it.st === 'done');
          btn('Edit', async () => { const t = prompt('Edit this idea:', it.text); if (t !== null && t.trim()) again(await A.idea('ad_edit', it.id, { text: t })); });
          if (it.rep) btn('Clear reports', async () => again(await A.idea('ad_clear', it.id)));
          btn('Delete', async () => { if (confirm('Delete this idea for everyone?')) again(await A.idea('ad_del', it.id)); });
          tx.appendChild(bar);
        }
        row.appendChild(vt); row.appendChild(tx); box.appendChild(row);
      });
    },
    async act(action, id) {
      if (this.needLogin()) { ZS.UI.toast('Log in to vote or report', null, 2200); return; }
      const j = await this.call(action, { id });
      if (j.ok) { this.items = j.items; this.render(this.items); } else ZS.UI.toast(j.error || 'Could not do that', null, 2200);
    },
  };
  ZS.Ideas = Ideas;
  document.addEventListener('DOMContentLoaded', () => {
    $('idea-send').addEventListener('click', () => Ideas.send());
    $('idea-all').addEventListener('click', () => Ideas.open());
    $('btn-ideas-back').addEventListener('click', () => ZS.UI.show('menu'));
    // keep game hotkeys from firing while typing an idea
    $('idea-text').addEventListener('keydown', (e) => e.stopPropagation());
    $('idea-text').addEventListener('keyup', (e) => e.stopPropagation());
  });
})();
