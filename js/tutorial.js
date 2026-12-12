/* BASE DEFENCE tutorial: a short, skippable walkthrough shown the first time (saved to the account, or to this device
   for guests). Highlights real interface elements and buildings. In solo play the world pauses while it is open; in
   multiplayer it never pauses the match. Press H (or HELP) in Base Defence to replay it. */
(function () {
  const ZS = window.ZS, G = ZS.Game, Base = ZS.Base;
  const $ = (id) => document.getElementById(id);
  const FLAG = 'tutBase';

  const find = (type) => Base.structs.filter((s) => s.type === type);
  const STEPS = [
    { t: 'Your objective', x: 'Zombies attack in waves. They smash walls and gates to reach the <b>Command Building</b>. Keep it standing: if it is destroyed, the base falls. Every wave is harder.', world: () => Base.core, sel: '#bd-top' },
    { t: 'Coins', x: 'You earn <b>coins</b> from kills and a bonus for every wave you clear. Spend them on defences, upgrades, repairs and survivors. Your coins are shown here.', sel: '#stat-coins', enter: () => { G.buildOn = false; } },
    { t: 'Buy and place defences', x: 'Press <b>B</b> for the build menu. Pick a structure (keys <b>1-9</b>) and <b>click</b> the ground to place it. Green means valid, red means blocked. <b>R</b> turns gates. Right-click closes the menu.', sel: '#bd-bar', enter: () => { G.buildOn = true; Base.tool = 'place'; } },
    { t: 'Upgrade defences', x: 'Choose <b>UPGRADE</b> (U) and click a turret, electric fence, wall or tower to make it stronger: more damage, health, fire rate or soldiers. Upgrades cost coins.', world: () => find('turret')[0] || find('tower')[0], sel: '.bd-mode[data-tool="upgrade"]', enter: () => { G.buildOn = true; Base.tool = 'upgrade'; } },
    { t: 'Repair damage', x: 'Use <b>REPAIR</b> (X) on a damaged wall or gate, or <b>REPAIR ALL</b>. Repairs cost coins per missing health. Destroyed structures must be rebuilt.', world: () => find('gate')[0], sel: '#bd-repall', enter: () => { G.buildOn = true; Base.tool = 'repair'; } },
    { t: 'Survivors', x: 'Open <b>SURVIVORS</b> (J). Recruit settlers, then give them jobs: <b>GOLD</b> workers earn a little coin at the generators and crates, <b>REPAIR</b> crews slowly patch damaged structures between waves. They cost rations every wave and shelter when zombies attack. Helpful, never essential.', sel: '#sv-panel', enter: () => { G.buildOn = true; Base.tool = 'surv'; } },
    { t: 'Prepare, then fight', x: 'Between waves you get <b>prep time</b>. Build, upgrade, repair, grab supplies from the <b>Armoury</b> (N), then press <b>Start wave</b> (Enter) when ready. In multiplayer only the host starts waves. Good luck, soldier!', sel: '#bd-top', enter: () => { G.buildOn = false; } },
  ];

  const T = {
    active: false, i: 0, manual: false, shown: false,
    // Called when a Base Defence match starts.
    maybeStart() {
      this.active = false; this.hide();
      if (ZS.Online.flag(FLAG)) return;
      this.start(false);
    },
    start(manual) {
      this.manual = !!manual; this.i = 0; this.active = true; this.render();
    },
    finish(saveIt) {
      this.active = false; this.hide(); G.buildOn = false;
      if (saveIt && !this.manual && !ZS.Online.flag(FLAG)) ZS.Online.setFlag(FLAG);
      ZS.Input.reset();
    },
    next() { if (this.i >= STEPS.length - 1) this.finish(true); else { this.i++; this.render(); } },
    back() { if (this.i > 0) { this.i--; this.render(); } },
    skip() { this.finish(true); },
    onKey(code) {
      if (!this.active) return false;
      if (code === 'Enter' || code === 'ArrowRight' || code === 'Space') { this.next(); return true; }
      if (code === 'ArrowLeft') { this.back(); return true; }
      if (code === 'Escape') { this.skip(); return true; }
      return false; // movement and other keys still work (multiplayer keeps running)
    },
    ensureDom() {
      if ($('tut')) return;
      const d = document.createElement('div'); d.id = 'tut';
      d.innerHTML = '<div id="tut-spot"></div><div id="tut-card"><div id="tut-step"></div><h3 id="tut-title"></h3><p id="tut-text"></p><div id="tut-dots"></div><div id="tut-btns"><button id="tut-skip" class="btn mini">Skip</button><span style="flex:1"></span><button id="tut-back" class="btn mini">Back</button><button id="tut-next" class="btn mini primary">Next</button></div><div id="tut-note"></div></div>';
      document.body.appendChild(d);
      $('tut-skip').addEventListener('click', () => this.skip());
      $('tut-back').addEventListener('click', () => this.back());
      $('tut-next').addEventListener('click', () => this.next());
      d.addEventListener('mousedown', (e) => e.stopPropagation());
    },
    hide() { const d = $('tut'); if (d) d.style.display = 'none'; },
    render() {
      this.ensureDom();
      const s = STEPS[this.i];
      if (s.enter) s.enter();
      const d = $('tut'); d.style.display = 'block';
      $('tut-step').textContent = 'BASE DEFENCE TUTORIAL  ' + (this.i + 1) + '/' + STEPS.length;
      $('tut-title').textContent = s.t; $('tut-text').innerHTML = s.x;
      $('tut-dots').innerHTML = STEPS.map((_, k) => '<i class="' + (k === this.i ? 'on' : k < this.i ? 'done' : '') + '"></i>').join('');
      $('tut-back').style.visibility = this.i ? 'visible' : 'hidden';
      $('tut-next').textContent = this.i === STEPS.length - 1 ? 'Start playing' : 'Next';
      $('tut-note').textContent = G.mp ? 'Multiplayer: the match keeps running while you read.' : 'The game is paused while you read.';
    },
    // Keeps the spotlight on its target (interface element, or a building in the world).
    track() {
      if (!this.active) { this.hide(); return; }
      this.ensureDom();
      const s = STEPS[this.i], spot = $('tut-spot'), card = $('tut-card');
      let r = null;
      if (s.world) {
        const o = s.world();
        if (o && G.canvas) {
          const cr = G.canvas.getBoundingClientRect(), k = cr.width / G.vw;
          r = { left: cr.left + (o.x - o.w / 2 - G.cam.x) * k - 6, top: cr.top + (o.y - o.h / 2 - G.cam.y) * k - 6, width: o.w * k + 12, height: o.h * k + 12 };
        }
      }
      if (!r && s.sel) { const e = document.querySelector(s.sel); if (e && e.offsetParent !== null) { const b = e.getBoundingClientRect(); r = { left: b.left - 4, top: b.top - 4, width: b.width + 8, height: b.height + 8 }; } }
      if (r) { spot.style.display = 'block'; spot.style.left = r.left + 'px'; spot.style.top = r.top + 'px'; spot.style.width = r.width + 'px'; spot.style.height = r.height + 'px'; } else spot.style.display = 'none';
      // keep the card clear of what it points at
      const low = r && r.top > window.innerHeight * 0.45;
      card.style.top = low ? '70px' : 'auto'; card.style.bottom = low ? 'auto' : '20px';
    },
  };
  ZS.Tutorial = T;
  // follow the highlighted thing every frame
  (function loop() { try { T.track(); } catch (e) { /* never let the tutorial break the game */ } requestAnimationFrame(loop); })();
})();
