/* Killcam: the game quietly records the last few seconds around you (10 frames a second, only what is near you).
   After you die, "Watch killcam" on the game over screen replays them, in slow motion for the last moments. */
(function () {
  const ZS = window.ZS, Game = ZS.Game, U = ZS.U, C = ZS.CFG, $ = (id) => document.getElementById(id);
  const KEEP = 6, STEP = 0.1, NEAR = 270;

  Game.replayFrames = [];
  Game._recT = 0;

  Game.recordReplay = function (dt) {
    this._recT += dt;
    if (this._recT < STEP) return;
    this._recT = 0;
    const p = this.player; if (!p) return;
    const z = [];
    for (let i = 0; i < this.zombies.length && z.length < 45; i++) {
      const q = this.zombies[i]; if (q.dead) continue;
      if (Math.abs(q.x - p.x) < NEAR && Math.abs(q.y - p.y) < NEAR) z.push([q.id, q.type, q.x, q.y, q.angle, q.maxHp ? q.hp / q.maxHp : 1, q.anim || 0]);
    }
    const b = [];
    for (let i = 0; i < this.bullets.length && b.length < 60; i++) { const o = this.bullets[i]; if (Math.abs(o.x - p.x) < NEAR && Math.abs(o.y - p.y) < NEAR) b.push([o.x, o.y, o.vx, o.vy, o.color]); }
    this.replayFrames.push({ px: p.x, py: p.y, pa: p.angle, cur: p.cur, hp: p.hp, anim: p.anim || 0, z, b });
    if (this.replayFrames.length > KEEP / STEP) this.replayFrames.shift();
  };

  Game.clearReplay = function () { this.replayFrames = []; this._recT = 0; };
  Game.canReplay = function () { return !this.sandbox && !this.story && this.replayFrames.length >= 12; };

  Game.startReplay = function () {
    if (!this.canReplay() || this.state !== 'gameover') return;
    const p = this.player;
    this.replaySaved = { zombies: this.zombies, bullets: this.bullets, x: p.x, y: p.y, a: p.angle, cur: p.cur, dead: p.dead, anim: p.anim, hp: p.hp };
    this.replayPool = {}; this.replayT = 0; this.zombies = []; this.bullets = [];
    this.fx.clear && this.fx.clear();
    this.state = 'replay'; ZS.UI.show(null); ZS.Input.reset();
    const bar = $('killcam'); bar.style.display = 'block';
  };

  Game.endReplay = function () {
    if (this.state !== 'replay') return;
    const s = this.replaySaved, p = this.player;
    this.zombies = s.zombies; this.bullets = s.bullets; p.x = s.x; p.y = s.y; p.angle = s.a; p.cur = s.cur; p.dead = s.dead; p.anim = s.anim; p.hp = s.hp;
    $('killcam').style.display = 'none';
    this.state = 'gameover'; ZS.UI.show('gameover');
  };

  Game.updateReplay = function (dt) {
    const F = this.replayFrames, total = (F.length - 1) * STEP;
    const slow = this.replayT > total - 2 ? 0.4 : 1; // slow motion for the last two seconds
    this.replayT += dt * slow;
    if (this.replayT >= total + 0.8) { this.endReplay(); return; }
    const t = Math.min(this.replayT, total), i = Math.min(F.length - 2, Math.floor(t / STEP)), k = (t - i * STEP) / STEP, a = F[i], b = F[i + 1];
    const p = this.player, L = (x, y) => x + (y - x) * k;
    p.x = L(a.px, b.px); p.y = L(a.py, b.py); p.angle = b.pa; p.cur = b.cur; p.dead = false; p.hp = b.hp; p.anim = L(a.anim, b.anim);
    // zombies: match by id between the two frames and blend
    const bz = {}; b.z.forEach((r) => { bz[r[0]] = r; });
    const list = [];
    a.z.forEach((r) => {
      const n = bz[r[0]]; if (!n) return;
      let q = this.replayPool[r[0]];
      if (!q) { q = this.replayPool[r[0]] = new ZS.Zombie(r[1], r[2], r[3], this.wave, this.mods); q.stunT = 0; }
      q.x = L(r[2], n[2]); q.y = L(r[3], n[3]); q.angle = n[4]; q.hp = Math.max(1, q.maxHp * L(r[5], n[5])); q.anim = L(r[6], n[6]); q.flashT = 0; q.dead = false; q.burnT = 0;
      list.push(q);
    });
    this.zombies = list;
    this.bullets = b.b.map((r) => ({ x: r[0], y: r[1], vx: r[2], vy: r[3], color: r[4] }));
    this.updateCamera(1); this.cam.fx = p.x - this.vw / 2; this.cam.fy = p.y - this.vh / 2;
    this.cam.x = U.clamp(Math.round(this.cam.fx), 0, Math.max(0, ZS.World.w - this.vw)); this.cam.y = U.clamp(Math.round(this.cam.fy), 0, Math.max(0, ZS.World.h - this.vh));
    const f = $('killcam-fill'); if (f) f.style.width = Math.round(Math.min(1, this.replayT / total) * 100) + '%';
  };

  document.addEventListener('DOMContentLoaded', () => {
    const skip = () => { if (Game.state === 'replay') Game.endReplay(); };
    $('btn-killcam').addEventListener('click', () => Game.startReplay());
    $('killcam').addEventListener('click', skip);
    window.addEventListener('keydown', (e) => { if (Game.state === 'replay') { e.stopPropagation(); if (['Space', 'Escape', 'Enter'].includes(e.code)) skip(); } }, true);
  });
})();
