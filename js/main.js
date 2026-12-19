/* Bootstrap: build assets, wire input, run the main loop. */
(function () {
  const ZS = window.ZS;
  const Game = ZS.Game, UI = ZS.UI, Input = ZS.Input, Audio = ZS.Audio;

  function start() {
    const canvas = document.getElementById('game');
    ZS.buildSprites();
    ZS.World.buildAll();
    Game.init(canvas);
    Game.setMap(Game.mapId);
    const boot = document.getElementById('boot');
    if (boot) { boot.classList.add('done'); setTimeout(() => boot.remove(), 700); }

    Input.init(canvas, {
      onFirstGesture() { Audio.init(); },
      onKey(code) {
        const p = Game.player;
        if (code === 'KeyM' && !(Game.state === 'menu' && UI.current === 'builds')) { UI.toggleSound(); return; }
        if (Game.state === 'playing') {
          if (Game.sandbox && ZS.Sandbox.onKey(code)) return;
          if (Game.spectateKey(code)) return;
          if (ZS.Coop.onKey(code)) return;
          if (Game.mode === 'base' && ZS.Tutorial.onKey(code)) return;
          if (Game.mode === 'base' && ZS.Base.onKey(code)) return;
          if (code === 'Escape' || code === 'KeyP') Game.togglePause();
          else if (code === 'KeyR') p.startReload();
          else if (code === 'KeyB') p.cycleSpecial();
          else if (code === 'KeyG') Game.useGrenade();
          else if (code === 'KeyF') Game.plantMine();
          else if (code === 'KeyV') Game.placeTrap();
          else if (code === 'KeyN') Game.cycleTrap();
          else if (code === 'KeyQ') p.useAbility(0, Game);
          else if (code === 'KeyE') p.useAbility(1, Game);
          else if (/^Digit[1-9]$/.test(code)) p.weaponAt(Number(code.slice(5)) - 1);
          else if (code === 'Digit0' && p.extra) p.weaponAt(-1);
        } else if (Game.state === 'paused') {
          if (code === 'Escape' || code === 'KeyP') Game.resume();
        } else if (Game.state === 'shop') {
          if (code === 'Enter') Game.closeShopAndStart();
        } else if (Game.state === 'gameover') {
          if (code === 'Enter') Game.playAgain();
        } else if (Game.state === 'menu') {
          if (UI.current === 'builds') {
            if (code === 'KeyL') UI.selectBuild('light');
            else if (code === 'KeyM') UI.selectBuild('medium');
            else if (code === 'KeyH') UI.selectBuild('heavy');
            else if (code === 'Enter') { Audio.init(); UI.startFromBuilds(); }
            else if (code === 'Escape') UI.buildBack();
          } else if (UI.current === 'maps') {
            if (/^Digit[1-6]$/.test(code)) UI.selectMap(ZS.MAP_ORDER[Number(code.slice(5)) - 1]);
            else if (code === 'Enter') { Audio.init(); Game.setMap(UI.selectedMap); Game.openBuildSelect(); }
            else if (code === 'Escape') UI.showModes('sp');
          } else if (UI.current === 'modes' && code === 'Escape') UI.show('menu');
          else if (UI.current === 'menu' && code === 'Enter') { Audio.init(); UI.showModes('sp'); }
        }
      },
      onWheel(dir) { if (Game.state === 'playing') Game.player.cycleWeapon(dir); },
      onBlur() { if (Game.state === 'playing' && ZS.Settings.v.blur !== false) Game.togglePause(); },
    });

    UI.init();
    ZS.Settings.init(); ZS.Audio.applyVolume();
    ZS.Online.restore();
    UI.mpInit();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Game.state === 'playing') Game.togglePause();
    });

    let last = performance.now();
    let lastErr = '', fpsN = 0, fpsT = 0;
    function frame(now) {
      requestAnimationFrame(frame); // always schedule the next frame, even if this one throws
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fpsN++; fpsT += dt; if (fpsT >= 0.5) { const f = document.getElementById('fps'); if (f) { f.style.display = ZS.Settings.v.fps ? 'block' : 'none'; if (ZS.Settings.v.fps) f.textContent = Math.round(fpsN / fpsT) + ' FPS'; } fpsN = 0; fpsT = 0; }
      try {
        Game.update(dt);
        ZS.Ach.tick(Game, dt);
        Game.render();
        UI.updateHUD();
        document.body.classList.toggle('aiming', Game.state === 'playing');
      } catch (e) {
        if (String(e) !== lastErr) { lastErr = String(e); console.error(e); }
      }
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('DOMContentLoaded', start);
})();
