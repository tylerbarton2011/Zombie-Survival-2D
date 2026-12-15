/* Keyboard + mouse state. Coordinates are in internal canvas pixels. */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  const Input = {
    keys: {}, mouse: { x: 0, y: 0, down: false, pressT: 0 }, canvas: null, handlers: {},

    init(canvas, handlers) {
      this.canvas = canvas;
      this.handlers = handlers; // { onKey(code), onWheel(dir), onBlur(), onFirstGesture() }
      const GAME_KEYS = ['Tab', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyR'];

      window.addEventListener('keydown', (e) => {
        if (GAME_KEYS.includes(e.code) && ZS.Game.state !== 'menu') e.preventDefault();
        // Enter is handled by the game (start wave / play again); stop it re-clicking a focused button.
        if (e.code === 'Enter' && ['menu', 'shop', 'gameover'].includes(ZS.Game.state)) e.preventDefault();
        if (this.handlers.onFirstGesture) this.handlers.onFirstGesture();
        if (!e.repeat) this.handlers.onKey(e.code);
        this.keys[e.code] = true;
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
      window.addEventListener('blur', () => { this.reset(); this.handlers.onBlur(); });

      canvas.addEventListener('mousemove', (e) => this.setMouse(e));
      canvas.addEventListener('mousedown', (e) => {
        this.setMouse(e);
        if (this.handlers.onFirstGesture) this.handlers.onFirstGesture();
        if (e.button === 0) { this.mouse.down = true; this.mouse.pressT = 0.15; }
      });
      window.addEventListener('mouseup', (e) => { if (e.button === 0) this.mouse.down = false; });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      canvas.addEventListener('wheel', (e) => { e.preventDefault(); this.handlers.onWheel(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    },

    setMouse(e) {
      const r = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (this.canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (this.canvas.height / r.height);
    },

    reset() { this.keys = {}; this.mouse.down = false; this.mouse.pressT = 0; },

    axis() {
      const k = this.keys;
      let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
      let y = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0);
      if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
      return { x, y };
    },
  };

  ZS.Input = Input;
})();
