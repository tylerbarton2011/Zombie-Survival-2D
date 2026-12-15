/* Synthesised sound effects (no audio files needed). */
(function () {
  const ZS = (window.ZS = window.ZS || {});

  const Audio = {
    ctx: null, master: null, noiseBuf: null, muted: ZS.U.store.get('zs2d_muted', false), last: {},

    init() {
      if (this.ctx) { this.resume(); return; }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.applyVolume();
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { this.ctx = null; }
    },
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },

    setMuted(m) {
      this.muted = m;
      ZS.U.store.set('zs2d_muted', m);
      this.applyVolume();
    },
    applyVolume() { if (this.master) this.master.gain.value = this.muted ? 0 : 0.45 * ((ZS.Settings ? ZS.Settings.v.volume : 100) / 100); },

    tone(freq, dur, type, vol, slideTo, delay) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + (delay || 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.02);
    },

    noise(dur, vol, cutoff, delay) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime + (delay || 0);
      const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      s.buffer = this.noiseBuf;
      f.type = 'lowpass'; f.frequency.value = cutoff;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(g); g.connect(this.master);
      s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
    },

    play(name) {
      if (!this.ctx || this.muted) return;
      const now = performance.now();
      const gap = { hit: 45, zdie: 40, coin: 30, groan: 250 }[name] || 20;
      if (this.last[name] && now - this.last[name] < gap) return;
      this.last[name] = now;
      switch (name) {
        case 'pistol': this.noise(0.1, 0.35, 3200); this.tone(190, 0.09, 'sawtooth', 0.18, 60); break;
        case 'shotgun': this.noise(0.28, 0.6, 1800); this.tone(95, 0.22, 'sawtooth', 0.3, 35); break;
        case 'rifle': this.noise(0.07, 0.3, 3600); this.tone(230, 0.07, 'square', 0.12, 90); break;
        case 'reload': this.tone(500, 0.04, 'square', 0.12); this.tone(750, 0.05, 'square', 0.12, 0, 0.3); this.tone(420, 0.06, 'square', 0.14, 0, 0.0); break;
        case 'reloadDone': this.tone(300, 0.05, 'square', 0.14); this.tone(900, 0.06, 'square', 0.12, 0, 0.06); break;
        case 'empty': this.tone(1200, 0.025, 'square', 0.1); break;
        case 'switch': this.tone(400, 0.04, 'square', 0.1); this.tone(600, 0.04, 'square', 0.1, 0, 0.05); break;
        case 'hit': this.noise(0.06, 0.18, 800); this.tone(130, 0.06, 'sawtooth', 0.1, 70); break;
        case 'zdie': this.tone(150, 0.3, 'sawtooth', 0.2, 45); this.noise(0.18, 0.2, 600); break;
        case 'coin': this.tone(988, 0.05, 'square', 0.09); this.tone(1480, 0.09, 'square', 0.09, 0, 0.05); break;
        case 'pickup': this.tone(500, 0.12, 'triangle', 0.2, 900); break;
        case 'hurt': this.tone(210, 0.25, 'sawtooth', 0.3, 70); this.noise(0.15, 0.3, 900); break;
        case 'wave': this.tone(110, 0.9, 'sawtooth', 0.25, 90); this.tone(165, 0.9, 'sawtooth', 0.18, 130); break;
        case 'clang': this.noise(0.05, 0.22, 2600); this.tone(260, 0.07, 'square', 0.1, 140); break;
        case 'click': this.tone(620, 0.04, 'square', 0.08); break;
        case 'buy': this.tone(700, 0.06, 'square', 0.12); this.tone(1050, 0.06, 'square', 0.12, 0, 0.06); this.tone(1400, 0.1, 'square', 0.12, 0, 0.12); break;
        case 'deny': this.tone(160, 0.12, 'square', 0.15, 110); break;
        case 'groan': this.tone(70 + Math.random() * 30, 0.5, 'sawtooth', 0.07, 45 + Math.random() * 15); break;
        case 'revolver': this.noise(0.16, 0.55, 2600); this.tone(140, 0.16, 'sawtooth', 0.28, 45); break;
        case 'smg': this.noise(0.05, 0.25, 4200); this.tone(260, 0.05, 'square', 0.1, 120); break;
        case 'sniper': this.noise(0.35, 0.7, 2200); this.tone(70, 0.4, 'sawtooth', 0.35, 28); this.tone(900, 0.08, 'square', 0.1, 200); break;
        case 'rocket': this.noise(0.5, 0.45, 900); this.tone(120, 0.45, 'sawtooth', 0.25, 40); break;
        case 'explosion': this.noise(0.7, 0.9, 700); this.tone(70, 0.6, 'sawtooth', 0.45, 24); this.noise(0.25, 0.5, 2400); break;
        case 'spit': this.noise(0.12, 0.2, 1500); this.tone(380, 0.14, 'sine', 0.14, 160); break;
        case 'splat': this.noise(0.1, 0.25, 500); this.tone(90, 0.08, 'sawtooth', 0.12, 50); break;
        case 'gib': this.noise(0.22, 0.45, 450); this.tone(80, 0.2, 'sawtooth', 0.2, 30); break;
        case 'dash': this.noise(0.18, 0.3, 1800); this.tone(500, 0.15, 'sine', 0.1, 900); break;
        case 'adrenaline': this.tone(330, 0.1, 'square', 0.12); this.tone(495, 0.1, 'square', 0.12, 0, 0.08); this.tone(660, 0.16, 'square', 0.12, 0, 0.16); break;
        case 'mineArm': this.tone(900, 0.05, 'square', 0.1); this.tone(900, 0.05, 'square', 0.1, 0, 0.12); break;
        case 'minePlant': this.noise(0.05, 0.2, 900); this.tone(240, 0.08, 'square', 0.12, 140); break;
        case 'throw': this.noise(0.12, 0.2, 1400); this.tone(300, 0.1, 'sine', 0.08, 500); break;
        case 'stim': this.tone(600, 0.2, 'triangle', 0.2, 1100); this.tone(900, 0.2, 'triangle', 0.15, 1400, 0.1); break;
        case 'slam': this.noise(0.5, 0.8, 500); this.tone(60, 0.5, 'sawtooth', 0.45, 22); break;
        case 'ironskin': this.tone(150, 0.4, 'square', 0.2, 300); this.noise(0.25, 0.3, 3000); break;
        case 'minigun': this.noise(0.05, 0.28, 3000); this.tone(150, 0.05, 'square', 0.12, 80); break;
        case 'flamethrower': this.noise(0.1, 0.3, 700); break;
        case 'overheat': this.noise(0.4, 0.4, 5000); this.tone(900, 0.3, 'sawtooth', 0.1, 200); break;
        case 'bossRoar': this.tone(70, 1.1, 'sawtooth', 0.4, 38); this.tone(105, 1.1, 'square', 0.18, 60); this.noise(0.6, 0.35, 400); break;
        case 'tele': this.tone(440, 0.12, 'square', 0.14); this.tone(330, 0.12, 'square', 0.14, 0, 0.14); this.tone(440, 0.12, 'square', 0.14, 0, 0.28); break;
        case 'shockwave': this.noise(0.8, 0.9, 380); this.tone(48, 0.8, 'sawtooth', 0.55, 20); this.tone(200, 0.3, 'square', 0.15, 60); break;
        case 'ready': this.tone(880, 0.05, 'square', 0.06); break;
        case 'gameover': this.tone(300, 0.6, 'sawtooth', 0.25, 60); this.tone(200, 0.9, 'sawtooth', 0.2, 40, 0.3); break;
        case 'clear': this.tone(523, 0.12, 'square', 0.12); this.tone(659, 0.12, 'square', 0.12, 0, 0.12); this.tone(784, 0.2, 'square', 0.12, 0, 0.24); break;
      }
    },
  };

  ZS.Audio = Audio;
})();
