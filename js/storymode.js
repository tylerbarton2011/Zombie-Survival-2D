/* Story mode engine. A chapter is a list of steps (talk / goto / kill / end). Progress is saved on this device only.
   While the story is being built, only admin accounts can start it (see ZS.Story.allowed). */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const C = ZS.CFG, U = ZS.U, World = ZS.World;
  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------------ chapters
  const M = (t, e) => ({ who: 'mark', expr: e || 'neutral', text: t });
  const J = (t) => ({ who: 'jake', text: t });
  const W = (t) => ({ who: 'wife', text: t });

  const CHAPTERS = [
    {
      id: 1, part: 1, title: "Mark's Revenge", sub: 'Prologue', map: 'town', level: 3,
      steps: [
        { card: { title: 'BEFORE THE APOCALYPSE', sub: 'Ashbury suburbs  -  6:42 PM' } },
        { scene: 'kitchen', talk: [
          { who: 'narr', text: 'Just another Friday evening. Dinner is on the table. Nobody in this kitchen knows it is the last one they will ever share.' },
          { who: 'jake', expr: 'smile', text: 'Dad! Dad, look! I have a McChicken!' },
          M('Eat slowly, bud. It is not going anywhere.', 'smile'),
          { who: 'wife', expr: 'smile', text: 'Dinner is getting cold, Mark. Put the phone down, just for tonight.' },
          M('Five more minutes. The news keeps saying people are getting sick...'),
          { who: 'sfx', text: '* A loud crash outside *' },
          M('What was that?', 'shock'),
          { who: 'wife', expr: 'shock', text: 'Mark... that was the Hales\' house next door.' },
          M('Stay inside. Lock the door. Jake, get behind the couch with your mum. Now.', 'angry'),
          { who: 'jake', expr: 'scared', text: 'Dad, I am scared.' },
          M('I know, bud. I will be right back. I promise.'),
        ] },
        { goto: { x: 0, y: 150, r: 26 }, obj: 'Check the front garden', ammo: 36 },
        { talk: [
          M('Mr. Hale? Hey, are you...', 'shock'),
          M('Get away from me! GET BACK!', 'angry'),
        ] },
        { kill: 8, obj: 'Hold the street', rate: 1.4, alive: 4 },
        { talk: [
          M('That is all of them. Back to the house. Back to my family.'),
          M('The front door is smashed in. There is blood on the floor.', 'shock'),
          M('Hey! Answer me! Jake! JAKE!', 'shock'),
          { who: 'narr', text: 'Mark finds his wife on the kitchen floor. She is gone.' },
          M('No... no, no, no. Please. Please, not her.', 'grief'),
          M('I am so sorry. I should never have left you.', 'grief'),
        ] },
        { goto: { x: 0, y: -40, r: 26, home: true }, obj: 'Look for Jake', ammo: 24 },
        { talk: [
          M('The back door is open. There are small footprints in the blood, heading into the street.', 'grief'),
          M('Jake ran. He is eight years old and he ran out into that. There is no way he made it. There is no way.', 'grief'),
          M('Whoever did this... I will find every one of them.', 'angry'),
        ] },
        { kill: 16, obj: 'Fight your way out of the suburb', rate: 1.0, alive: 6, ammo: 36 },
        { goto: { x: 520, y: 0, r: 30, far: true }, obj: 'Reach the edge of town', ammo: 24 },
        { talk: [
          M('This was not an accident. Somebody started this.', 'angry'),
          M('Ashbury is next on the road out. Someone there knows what is going on. And they are going to tell me.'),
        ] },
        { end: true },
      ],
    },
    { id: 2, part: 1, title: 'Ashes of Ashbury', sub: 'Coming soon', locked: true },
    { id: 3, part: 1, title: 'Marked for Death', sub: 'Coming soon', locked: true },
  ];

  const SM = {
    CHAPTERS, pending: null, S: null,
    save() { return U.store.get('zs2d_story', { done: {} }); },
    markDone(id) { const s = this.save(); s.done[id] = true; U.store.set('zs2d_story', s); },

    // ---- entry ----
    start(id, step) {
      if (!ZS.Story.allowed()) return;
      const ch = CHAPTERS.find((c) => c.id === id); if (!ch || ch.locked) return;
      const G = ZS.Game; G.daily = null; ZS.UI.baseFlow = false; ZS.UI.sandboxFlow = false;
      this.pending = { ch, step: step || 0 };
      G.newGame('medium', ch.map);
    },
    begin(g) {
      const pd = this.pending; this.pending = null;
      const p = g.player, ch = pd.ch;
      g.wave = ch.level; g.waveState = 'story'; g.spawnQueue = []; g.bossType = null; g.bossT = 0; g.coins = 0; g.score = 0;
      this.S = { ch, i: pd.step, ready: false, kills0: 0, spawnT: 1, t: 0, target: null, done: false };
      const hx = World.spawn.x, hy = World.spawn.y; this.home = { x: hx, y: hy };
      Object.keys(C.WEAPONS).forEach((k) => { p.owned[k] = k === 'pistol'; });
      p.weaponAt && p.weaponAt(0);
      p.reserve.pistol = 36; p.mag.pistol = p.magSize('pistol');
      p.items.grenade = 0; p.items.mine = 0;
      this.enter(g);
      ZS.UI.setupWeapons && ZS.UI.setupWeapons();
    },
    end() { const o = $('story-obj'); if (o) o.style.display = 'none'; this.S = null; this.pending = null; },
    talking() { return !!(this.S && ZS.Story.busy()); },

    // find a walkable spot near (x,y)
    spot(x, y) {
      x = U.clamp(x, 30, World.w - 30); y = U.clamp(y, 30, World.h - 30);
      for (let r = 0; r < 260; r += 8) for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (px > 20 && py > 20 && px < World.w - 20 && py < World.h - 20 && World.isFree(px, py, 10) && !World.inHouse(px, py, 10)) return { x: px, y: py };
      }
      return { x, y };
    },

    // ---- step runner ----
    enter(g) {
      const S = this.S, st = S.ch.steps[S.i]; if (!st) return;
      S.t = 0; S.target = null; S.kills0 = g.stats.kills; S.ready = true;
      const p = g.player;
      if (st.ammo) p.reserve.pistol = Math.max(p.reserve.pistol, st.ammo);
      if (st.checkpoint !== false && (st.goto || st.kill)) S.cp = S.i;
      if (st.card) { this.setObj(''); ZS.Input.reset(); ZS.Story.card(st.card.title, st.card.sub, () => this.next(g)); return; }
      if (st.talk) { this.setObj(''); ZS.Input.reset(); ZS.Story.say(st.talk, () => this.next(g), st.scene ? { scene: st.scene } : null); return; }
      if (st.obj) this.setObj(st.obj);
      if (st.goto) {
        const base = st.goto.far ? { x: p.x, y: p.y } : this.home;
        S.target = this.spot(st.goto.far ? Math.min(World.w - 80, p.x + st.goto.x) : base.x + st.goto.x, st.goto.far ? p.y + st.goto.y : base.y + st.goto.y);
        if (st.goto.far) S.target = this.spot(World.w - 120, World.h / 2);
      }
      if (st.end) this.complete(g);
    },
    next(g) { const S = this.S; if (!S) return; S.i++; this.enter(g); },
    setObj(t) {
      let o = $('story-obj'); if (!o) { o = document.createElement('div'); o.id = 'story-obj'; $('hud').appendChild(o); }
      o.style.display = t ? 'block' : 'none'; o.dataset.base = t; o.textContent = t ? 'OBJECTIVE: ' + t : '';
    },
    update(g, dt) {
      const S = this.S; if (!S || S.done || !S.ready) return;
      const st = S.ch.steps[S.i]; if (!st || st.talk || st.card || st.end) return;
      const p = g.player; S.t += dt;
      if (st.goto) {
        const d = Math.hypot(p.x - S.target.x, p.y - S.target.y);
        if (d < (st.goto.r || 26) + 6) { ZS.Audio.play('clear'); this.next(g); return; }
        if (S.ch.steps[S.i + 1] && !S.ch.steps[S.i + 1].kill && !st.goto.far) return;
      }
      if (st.kill) {
        const k = g.stats.kills - S.kills0; $('story-obj').textContent = 'OBJECTIVE: ' + st.obj + '  (' + Math.min(k, st.kill) + ' / ' + st.kill + ')';
        if (k >= st.kill) { g.zombies.forEach((z) => { if (!z.dead) z.hp = 0; }); ZS.Audio.play('clear'); this.next(g); return; }
        S.spawnT -= dt;
        const alive = g.zombies.filter((z) => !z.dead).length;
        if (S.spawnT <= 0 && alive < (st.alive || 5) && k + alive < st.kill + 2) { S.spawnT = st.rate || 1.2; g.spawnZombie(g.pickType(g.wave)); }
      } else if (st.goto && st.goto.far) {
        S.spawnT -= dt; const alive = g.zombies.filter((z) => !z.dead).length;
        if (S.spawnT <= 0 && alive < 5) { S.spawnT = 2.2; g.spawnZombie(g.pickType(g.wave)); }
      }
    },
    complete(g) {
      const S = this.S; S.done = true; this.markDone(S.ch.id); this.setObj('');
      g.state = 'paused'; ZS.Input.reset();
      const el = $('story-end'); $('se-title').textContent = 'CHAPTER ' + S.ch.id + ' COMPLETE';
      $('se-name').textContent = S.ch.title.toUpperCase();
      const nx = CHAPTERS.find((c) => c.id === S.ch.id + 1);
      $('se-next').textContent = nx ? 'NEXT: ' + nx.title.toUpperCase() + (nx.locked ? '  -  COMING SOON' : '') : 'TO BE CONTINUED';
      ZS.UI.show('story-end');
    },
    onDeath(g) {
      const S = this.S; if (!S) return;
      ZS.UI.banner('YOU DIED', 'Back to the last checkpoint');
      const ch = S.ch, cp = S.cp || 0;
      setTimeout(() => { if (ZS.Game.story) this.start(ch.id, cp); }, 900);
    },

    // ---- drawing: objective marker + pointer ----
    draw(ctx, cx, cy, g) {
      const S = this.S; if (!S || !S.target || S.done) return;
      const t = performance.now() / 1000, x = Math.round(S.target.x - cx), y = Math.round(S.target.y - cy);
      ctx.save(); ctx.strokeStyle = '#f1c40f'; ctx.fillStyle = 'rgba(241,196,15,0.18)'; ctx.lineWidth = 2;
      const r = 14 + Math.sin(t * 4) * 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1c40f'; ctx.fillRect(x - 1, y - 30 - Math.round(Math.sin(t * 5) * 2), 3, 12); ctx.fillRect(x - 3, y - 20 - Math.round(Math.sin(t * 5) * 2), 7, 3);
      // arrow near the player when the goal is off screen
      const p = g.player, dx = S.target.x - p.x, dy = S.target.y - p.y, d = Math.hypot(dx, dy);
      if (d > 90 && (x < 0 || y < 0 || x > g.vw || y > g.vh || d > 220)) {
        const a = Math.atan2(dy, dx), ax = Math.round(p.x - cx + Math.cos(a) * 34), ay = Math.round(p.y - cy + Math.sin(a) * 34);
        ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = '#f1c40f'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    },
  };
  ZS.StoryMode = SM;
})();
