/* Public player profile: lifetime numbers and best score on each map. Opened from the leaderboard or your account. */
(function () {
  const ZS = window.ZS, $ = (id) => document.getElementById(id);
  const fmtTime = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? h + 'h ' + m + 'm' : m + 'm ' + (s % 60) + 's'; };
  const clean = (s) => String(s).replace(/[<>&"]/g, '');
  const Profile = {
    from: 'account',
    async show(name, from) {
      this.from = from || this.from;
      $('pf-name').textContent = String(name).toUpperCase(); $('pf-sub').textContent = ''; $('pf-tiles').textContent = ''; $('pf-best').textContent = '';
      $('pf-msg').textContent = 'Loading...';
      ZS.UI.show('profile');
      const j = await ZS.Online.getProfile(name);
      if (ZS.UI.current !== 'profile') return;
      if (!j.ok) { $('pf-msg').textContent = j.error || 'Profile unavailable'; return; }
      $('pf-name').textContent = j.name.toUpperCase() + (j.admin ? '  [ADMIN]' : '');
      $('pf-sub').textContent = j.since ? 'Survivor since ' + new Date(j.since).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';
      const st = j.stats, acc = st.shots ? Math.round((st.hits / st.shots) * 100) + '%' : '-';
      const tiles = [['Games', st.games], ['Kills', j.kills], ['Play time', st.games || st.time ? fmtTime(st.time) : '-'], ['Bosses', st.bosses], ['Accuracy', acc], ['Achievements', j.ach + '/' + j.achTotal]];
      const box = $('pf-tiles');
      tiles.forEach(([k, v]) => { const d = document.createElement('div'); d.className = 'pf-tile'; const b = document.createElement('b'); b.textContent = v; const s = document.createElement('span'); s.textContent = k; d.appendChild(b); d.appendChild(s); box.appendChild(d); });
      const rows = ZS.MAP_ORDER.map((id) => {
        const b = j.best[id];
        return '<tr><td>' + clean(ZS.MAPS[id].name) + '</td>' + (b ? '<td>' + b.score + '</td><td>Wave ' + b.wave + '</td><td>#' + b.rank + ' of ' + b.of + '</td>' : '<td colspan="3">Not played</td>') + '</tr>';
      }).join('');
      $('pf-best').innerHTML = '<tr class="hd"><td>Map</td><td>Best score</td><td>Wave</td><td>Rank</td></tr>' + rows;
      $('pf-msg').textContent = j.stats.games ? '' : 'Lifetime stats start counting from the next game this player finishes.';
    },
  };
  ZS.Profile = Profile;
  document.addEventListener('DOMContentLoaded', () => { $('btn-pf-back').addEventListener('click', () => { if (Profile.from === 'board') ZS.UI.showBoard(ZS.UI.boardMap || ZS.Game.mapId); else ZS.UI.showAccount(); }); });
})();
