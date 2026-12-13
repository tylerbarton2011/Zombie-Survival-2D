/* Desktop app only: shows "Quit game" and uses the compact two-column menu. Does nothing on the website. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  if (!ZS.IS_APP) { // website: remove the short-lived service worker an earlier version registered
    try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {}); if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {}); } catch (e) { /* ignore */ }
    return;
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('app');
    const q = document.getElementById('btn-quit'); if (!q) return;
    q.hidden = false;
    q.addEventListener('click', () => { if (window.deadSectorApp) window.deadSectorApp.quit(); else window.close(); });
  });
})();
