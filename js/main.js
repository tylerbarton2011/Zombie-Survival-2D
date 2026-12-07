/* Bootstrap: build assets, wire input, run the main loop. */
(function () {
  const ZS = window.ZS;
  const Game = ZS.Game, UI = ZS.UI, Input = ZS.Input, Audio = ZS.Audio;

  function start() {
    const canvas = document.getElementById('game');
    ZS.buildSprites();
    ZS.World.build();
    Game.init(canvas);

    Input.init(canvas, {
      onFirstGesture() { Audio.init(); },
      onKey(code) {
        const p = Game.player;
        if (code === 'KeyM') { UI.toggleSound(); return; }
        if (Game.state === 'playing') {
          if (code === 'Escape' || code === 'KeyP') Game.togglePause();
          else if (code === 'KeyR') p.startReload();
          else if (code === 'Digit1') p.setWeapon('pistol');
          else if (code === 'Digit2') p.setWeapon('shotgun');
          else if (code === 'Digit3') p.setWeapon('rifle');
          else if (code === 'KeyQ') p.cycleWeapon(1);
        } else if (Game.state === 'paused') {
          if (code === 'Escape' || code === 'KeyP') Game.resume();
        } else if (Game.state === 'shop') {
          if (code === 'Enter') Game.closeShopAndStart();
        } else if (Game.state === 'gameover') {
          if (code === 'Enter') Game.newGame();
        } else if (Game.state === 'menu') {
          if (code === 'Enter') { Audio.init(); Game.newGame(); }
        }
      },
      onWheel(dir) { if (Game.state === 'playing') Game.player.cycleWeapon(dir); },
      onBlur() { if (Game.state === 'playing') Game.togglePause(); },
    });

    UI.init();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && Game.state === 'playing') Game.togglePause();
    });

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      Game.update(dt);
      Game.render();
      UI.updateHUD();
      document.body.classList.toggle('aiming', Game.state === 'playing');
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('DOMContentLoaded', start);
})();
