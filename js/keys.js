/* Remappable keys (saved on this device). Game code keeps using the default key codes: every key press is translated
   first, so pressing the key you chose for "Reload" reaches the game as the default reload key and the old key does nothing.
   Not translated: menus, Base Defence, Sandbox and the co-op ping/wheel, which keep their normal keys. */
(function () {
  'use strict';
  const ZS = (window.ZS = window.ZS || {});
  const ACTIONS = [
    { id: 'up', name: 'Move up', def: 'KeyW' }, { id: 'down', name: 'Move down', def: 'KeyS' },
    { id: 'left', name: 'Move left', def: 'KeyA' }, { id: 'right', name: 'Move right', def: 'KeyD' },
    { id: 'reload', name: 'Reload', def: 'KeyR' }, { id: 'ammo', name: 'Switch ammo type', def: 'KeyB' },
    { id: 'grenade', name: 'Throw grenade', def: 'KeyG' }, { id: 'mine', name: 'Plant mine', def: 'KeyF' },
    { id: 'trap', name: 'Place trap', def: 'KeyV' }, { id: 'trapcycle', name: 'Next trap', def: 'KeyN' },
    { id: 'abil1', name: 'Ability 1', def: 'KeyQ' }, { id: 'abil2', name: 'Ability 2', def: 'KeyE' },
    { id: 'pause', name: 'Pause (Esc always works)', def: 'KeyP' },
  ];
  const RESERVED = ['Escape', 'Enter', 'Tab', 'Space', 'KeyM', 'KeyC', 'KeyT', 'KeyX', 'KeyZ', 'KeyK', 'KeyH', 'KeyJ', 'KeyU', 'KeyL', 'KeyI', 'KeyO', 'Digit0', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'ArrowLeft', 'ArrowRight'];
  const K = {
    ACTIONS, RESERVED, bind: {}, rev: {}, off: {}, capturing: null,
    load() { const s = ZS.U.store.get('zs2d_keys', {}); this.bind = {}; ACTIONS.forEach((a) => { if (typeof s[a.id] === 'string') this.bind[a.id] = s[a.id]; }); this.build(); },
    save() { ZS.U.store.set('zs2d_keys', this.bind); },
    key(id) { return this.bind[id] || ACTIONS.find((a) => a.id === id).def; },
    // Rebuild the translation tables: rev[pressed] = default code; off[default] = true when that default key is no longer used.
    build() {
      this.rev = {}; this.off = {};
      ACTIONS.forEach((a) => { const k = this.key(a.id); if (k !== a.def) this.rev[k] = a.def; });
      ACTIONS.forEach((a) => { if (this.key(a.id) !== a.def && !(a.def in this.rev)) this.off[a.def] = true; });
    },
    active() { const g = ZS.Game; return g && g.state !== 'menu' && g.mode !== 'base' && !g.sandbox && !g.story; },
    map(code) {
      if (!this.active()) return code;
      if (code in this.rev) return this.rev[code];
      return this.off[code] ? '' : code;
    },
    // Show a key code the way people say it.
    pretty(code) {
      if (!code) return '?';
      if (/^Key[A-Z]$/.test(code)) return code.slice(3);
      if (/^Digit\d$/.test(code)) return code.slice(5);
      const m = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', ShiftLeft: 'L-Shift', ShiftRight: 'R-Shift', ControlLeft: 'L-Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'L-Alt', AltRight: 'R-Alt', Space: 'Space' };
      return m[code] || code.replace(/^Numpad/, 'Num ');
    },
    label(id) { return this.pretty(this.key(id)); },
    set(id, code) {
      if (RESERVED.includes(code)) return 'That key is reserved.';
      const a = ACTIONS.find((x) => x.id === id), old = this.key(id);
      const other = ACTIONS.find((x) => x.id !== id && this.key(x.id) === code);
      if (other) { this.bind[other.id] = old; if (old === other.def) delete this.bind[other.id]; } // swap with the action that had it
      if (code === a.def) delete this.bind[id]; else this.bind[id] = code;
      this.save(); this.build(); this.labels(); return '';
    },
    reset() { this.bind = {}; this.save(); this.build(); this.labels(); },
    // Update HUD text that names a key.
    labels() {
      const $ = (i) => document.getElementById(i), q = (s, v) => { const e = document.querySelector(s); if (e) e.textContent = v; };
      q('#it-grenade b', this.label('grenade')); q('#it-mine b', this.label('mine')); q('#it-trap b', this.label('trap')); q('#it-trap small', '[' + this.label('trapcycle') + ']');
      const h = $('ammo-hint'); if (h) h.textContent = '[' + this.label('reload') + '] reload  [' + this.label('ammo') + '] ammo type';
      document.querySelectorAll('.ability .ak').forEach((e, i) => { e.textContent = this.label(i ? 'abil2' : 'abil1'); });
      if (ZS.UI && ZS.UI.renderKeys) ZS.UI.renderKeys();
    },
  };
  K.load();
  ZS.Keys = K;
})();
