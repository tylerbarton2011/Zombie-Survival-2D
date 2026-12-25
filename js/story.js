/* Story mode (admin preview). Only accounts with admin can see it while it is being built.
   This file holds the dialogue box, the cutscene overlay (background + characters), the title card and the talk sounds. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const $ = (id) => document.getElementById(id);
  const ART = {
    mark: (g, e, n) => window.MarkArt.portrait(g, e, n),
    jake: (g, e, n) => window.StoryCast.jake(g, e, n),
    jaket: (g, e, n) => window.StoryCast.jakeTeen(g, e, n),
    wife: (g, e, n) => window.StoryCast.wife(g, e, n),
    soldier: (g, e, n) => window.StoryCast.soldier(g, e, n),
    tech: (g, e, n) => window.StoryCast.tech(g, e, n),
  };

  const Story = {
    chars: {
      mark: { name: 'Mark', art: ART.mark, td: true, voice: [105, 150, 'square', 0.045], expr: ['neutral', 'angry', 'shock', 'grief', 'smile'] },
      jake: { name: 'Jake', art: ART.jake, voice: [420, 560, 'triangle', 0.085], expr: ['neutral', 'smile', 'shock', 'scared', 'grief'] },
      jaket: { name: 'Jake', art: ART.jaket, voice: [300, 400, 'triangle', 0.075], expr: ['neutral', 'smile', 'shock', 'scared', 'grief', 'angry'] },
      wife: { name: 'Wife', art: ART.wife, voice: [250, 330, 'triangle', 0.085], expr: ['neutral', 'smile', 'shock', 'scared', 'grief'] },
      soldier: { name: 'Sgt. Cole', art: ART.soldier, voice: [90, 125, 'square', 0.05], expr: ['neutral', 'grief'] },
      tech: { name: 'Lab Technician', art: ART.tech, voice: [190, 250, 'triangle', 0.07], expr: ['neutral', 'grief'] },
      director: { name: 'Director Halden', voice: [150, 210, 'sawtooth', 0.05] },
      rhea: { name: 'Rhea', voice: [260, 340, 'triangle', 0.075] },
      tomas: { name: 'Tomas', voice: [110, 150, 'square', 0.05] },
      trooper: { name: 'Soldier', voice: [85, 120, 'square', 0.05] },
      unk: { name: 'Unknown Voice', voice: [70, 95, 'sawtooth', 0.04] },
      narr: { name: '', narr: true }, sfx: { name: '', narr: true },
    },
    allowed() { return true; }, // Part 1 is public; later parts are admin-only (see chapterAllowed)
    isAdmin() { return !!(ZS.AdminUI && ZS.AdminUI.isAdmin()); },
    chapterAllowed(ch) { return ch.part < 2 || this.isAdmin(); },
    syncMenu() { const d = $('btn-story-demo'); if (d) d.hidden = !this.isAdmin(); const n = $('story-admin-note'); if (n) n.hidden = !this.isAdmin(); },
    busy() { return !!(this.cur || this.cardOn || this.docOn); },

    // ---------------------------------------------------------------- talk sound: short blips, no real words
    blip(c) {
      const A = ZS.Audio; if (!A || !A.ctx || !c || !c.voice) return;
      const v = c.voice, f = v[0] + Math.random() * (v[1] - v[0]);
      A.tone(f, 0.055, v[2], v[3], f * (Math.random() < 0.5 ? 0.88 : 1.12));
    },

    // ---------------------------------------------------------------- dialogue box
    dlg: null, scn: null, queue: [], cur: null, typed: 0, done: false, onDone: null, timer: 0, exprs: {}, scene: null, cardOn: false,
    build() {
      if (this.dlg) return;
      const sc = document.createElement('div'); sc.id = 'story-scene';
      sc.innerHTML = '<canvas id="ss-cv" width="320" height="180"></canvas><div id="ss-flash"></div><div id="ss-card"><b></b><span></span></div>';
      document.body.appendChild(sc); this.scn = sc;
      const d = document.createElement('div'); d.id = 'story-dlg';
      d.innerHTML = '<div class="sd-pf"><canvas width="40" height="44"></canvas></div><div class="sd-rt"><div class="sd-nm"></div><div class="sd-tx"><span class="sd-t"></span><u>[E] NEXT &nbsp; [ESC] SKIP</u><i>&#9660;</i></div></div>';
      document.body.appendChild(d); this.dlg = d;
      d.addEventListener('click', () => this.next());
      sc.addEventListener('click', () => { if (this.cardOn) this.endCard(); });
      window.addEventListener('keydown', (e) => {
        if (!this.cur && !this.cardOn && !this.docOn) return;
        const k = e.code === 'Escape' || e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space'; if (!k) return;
        e.preventDefault(); e.stopPropagation();
        if (this.docOn) { this.closeDoc(); return; }
        if (this.cardOn) { this.endCard(); return; }
        if (e.code === 'Escape') this.skip(); else this.next();
      }, true);
    },

    // title card: big text on black, e.g. card('BEFORE THE APOCALYPSE', 'Ashbury suburbs - 6:42 PM', cb)
    card(title, sub, cb) {
      this.build(); this.cardOn = true; this.cardCb = cb || null;
      const sc = this.scn; sc.classList.add('on', 'card'); const c = $('ss-card');
      c.querySelector('b').textContent = title; c.querySelector('span').textContent = sub || '';
      c.classList.remove('show'); void c.offsetWidth; c.classList.add('show');
      clearTimeout(this.cardT); this.cardT = setTimeout(() => this.endCard(), 4600);
    },
    endCard() {
      if (!this.cardOn) return; this.cardOn = false; clearTimeout(this.cardT);
      this.scn.classList.remove('card'); if (!this.cur) this.scn.classList.remove('on');
      const f = this.cardCb; this.cardCb = null; if (f) f();
    },

    // a found document: paper on a dark screen. doc('TITLE', ['paragraph', ...], cb). [[text]] is blacked out.
    doc(title, paras, cb) {
      this.build(); let d = $('story-doc');
      if (!d) { d = document.createElement('div'); d.id = 'story-doc'; document.body.appendChild(d); d.addEventListener('click', () => this.closeDoc()); }
      const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      d.innerHTML = '<div class="sdoc"><div class="sdoc-st">CLASSIFIED</div><h3>' + esc(title) + '</h3>' + paras.map((p) => '<p>' + esc(p).replace(/\[\[(.*?)\]\]/g, '<s>$1</s>') + '</p>').join('') + '<u>[E] CLOSE</u></div>';
      d.classList.add('on'); this.docOn = true; this.docCb = cb || null;
    },
    closeDoc() {
      if (!this.docOn) return; this.docOn = false; const d = $('story-doc'); if (d) d.classList.remove('on');
      const f = this.docCb; this.docCb = null; if (f) f();
    },

    // fade to black, run mid() while the screen is black, then fade back in and call cb()
    fade(mid, cb) {
      this.build(); const sc = this.scn; sc.classList.add('on', 'black'); sc.style.transition = 'none'; sc.style.opacity = 0; void sc.offsetWidth; sc.style.transition = 'opacity .45s'; sc.style.opacity = 1;
      setTimeout(() => { if (mid) mid(); sc.style.opacity = 0; setTimeout(() => { sc.classList.remove('on', 'black'); sc.style.transition = ''; sc.style.opacity = ''; if (cb) cb(); }, 500); }, 520);
    },

    // lines: [{ who: 'mark', expr: 'grief', text: '...' }]. opts.scene: 'kitchen' shows a background with the cast behind the box.
    say(lines, onDone, opts) {
      this.build(); this.queue = lines.slice(); this.onDone = onDone || null;
      this.scene = opts && opts.scene ? window.StoryCast[opts.scene] : null; this.exprs = {};
      this.scn.classList.toggle('on', !!this.scene);
      this.show(this.queue.shift());
    },
    drawScene(speaker) {
      if (!this.scene) return;
      window.StoryCast.drawScene($('ss-cv').getContext('2d'), this.scene, speaker, this.exprs, ART);
    },
    show(l) {
      if (!l) { this.close(); return; }
      this.cur = l; this.typed = 0; this.done = false;
      const c = this.chars[l.who] || { name: l.who || '' };
      if (c.art) this.exprs[l.who] = l.expr || 'neutral';
      this.dlg.querySelector('.sd-nm').textContent = c.name;
      this.dlg.classList.toggle('narr', !!c.narr);
      const cv = this.dlg.querySelector('canvas'), g = cv.getContext('2d'); g.clearRect(0, 0, 40, 44);
      if (c.art) c.art(g, l.expr || 'neutral');
      this.dlg.querySelector('.sd-pf').style.display = c.art ? '' : 'none';
      this.dlg.classList.add('on'); this.dlg.classList.remove('full');
      this.drawScene(c.art ? l.who : null);
      if (l.who === 'sfx' && this.scene) { this.scn.classList.remove('hit'); void this.scn.offsetWidth; this.scn.classList.add('hit'); }
      this.dlg.querySelector('.sd-t').textContent = '';
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        this.typed += 1;
        const ch = this.cur.text[this.typed - 1];
        if (ch && ch !== ' ' && this.typed % 2 === 1) this.blip(c);
        this.dlg.querySelector('.sd-t').textContent = this.cur.text.slice(0, this.typed);
        if (this.typed >= this.cur.text.length) { this.finish(); }
      }, 28);
    },
    finish() { clearInterval(this.timer); this.done = true; this.dlg.querySelector('.sd-t').textContent = this.cur.text; this.dlg.classList.add('full'); },
    next() { if (!this.cur) return; if (!this.done) { this.finish(); return; } this.show(this.queue.shift()); },
    skip() { clearInterval(this.timer); this.queue = []; this.close(); },
    close() {
      clearInterval(this.timer); this.cur = null; if (this.dlg) this.dlg.classList.remove('on');
      if (this.scn && !this.cardOn) this.scn.classList.remove('on');
      const f = this.onDone; this.onDone = null; if (f) f();
    },

    // ---------------------------------------------------------------- admin story screen
    open() {
      if (!this.allowed()) return;
      this.syncMenu(); this.renderChapters(); ZS.UI.show('story');
    },
    // The chapter list is split into one page per part (tabs). Players only ever see the parts they are allowed to play.
    renderChapters() {
      const box = $('story-chapters'), tabs = $('story-tabs'); box.innerHTML = ''; tabs.innerHTML = ''; const done = ZS.StoryMode.save().done;
      const list = ZS.StoryMode.CHAPTERS.filter((ch) => this.chapterAllowed(ch)), parts = Array.from(new Set(list.map((c) => c.part))).sort();
      if (parts.indexOf(this.part) < 0) this.part = parts[0] || 1;
      if (parts.length > 1) parts.forEach((pt) => {
        const t = document.createElement('button'); t.className = 'btn st-tab' + (pt === this.part ? ' on' : ''); t.textContent = 'PART ' + pt;
        t.addEventListener('click', () => { this.part = pt; this.renderChapters(); }); tabs.appendChild(t);
      });
      list.filter((ch) => ch.part === this.part).forEach((ch) => {
        const b = document.createElement('button'); b.className = 'btn st-ch' + (ch.locked ? ' locked' : ''); b.disabled = !!ch.locked;
        b.innerHTML = '<small>PART ' + ch.part + ' - CHAPTER ' + (ch.no || ch.id) + '</small><b>' + ch.title + '</b><em>' + (done[ch.id] ? 'COMPLETED' : ch.sub) + '</em>';
        b.addEventListener('click', () => ZS.StoryMode.start(ch.id));
        box.appendChild(b);
      });
    },
    demo() {
      this.card('BEFORE THE APOCALYPSE', 'Ashbury suburbs - 6:42 PM', () => this.say([
        { who: 'narr', text: 'This is the cutscene test.' },
        { who: 'jake', expr: 'smile', text: 'Hi! I have a McChicken.' },
        { who: 'wife', expr: 'smile', text: 'Eat it slowly, sweetheart.' },
        { who: 'mark', expr: 'neutral', text: 'Press E for the next line, Esc to skip.' },
      ], null, { scene: 'kitchen' }));
    },
  };
  ZS.Story = Story;
  setInterval(() => Story.syncMenu(), 600);
})();
