/* Installable app support: registers the service worker and shows an "Install app" button when the browser allows it. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  if (ZS.IS_APP) return; // inside the packaged desktop app there is nothing to install
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  let deferred = null;
  const btn = () => document.getElementById('btn-install');
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferred = e;
    const b = btn(); if (b) b.hidden = false;
  });
  window.addEventListener('appinstalled', () => { deferred = null; const b = btn(); if (b) b.hidden = true; });
  document.addEventListener('DOMContentLoaded', () => {
    const b = btn(); if (!b) return;
    b.hidden = !deferred;
    b.addEventListener('click', async () => {
      if (!deferred) return;
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) { /* ignore */ }
      deferred = null; b.hidden = true;
    });
  });
})();
