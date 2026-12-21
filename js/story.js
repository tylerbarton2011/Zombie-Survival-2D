/* Story mode (admin preview). Only accounts with admin can see it while it is being built.
   This file holds the dialogue box and the story screen; the chapters themselves come later. */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  const $ = (id) => document.getElementById(id);

  const Story = {
    chars: {
      jake: { name: 'Jake' }, wife: { name: 'Wife' }, sfx: { name: '' },
      mark: { name: 'Mark', art: (g, e) => window.MarkArt.portrait(g, e), expr: ['neutral', 'angry', 'shock', 'grief', 'smile'] },
    },
    allowed() { return !!(ZS.AdminUI && ZS.AdminUI.isAdmin()); },
    syncMenu() { const b = $('btn-story'); if (b) b.hidden = !this.allowed(); },

    // ---------------------------------------------------------------- dialogue box
    dlg: null, queue: [], cur: null, typed: 0, done: false, onDone: null, timer: 0,
    build() {
      if (this.dlg) return;
      const d = document.createElement('div'); d.id = 'story-dlg';
      d.innerHTML = '<div class="sd-pf"><canvas width="40" height="44"></canvas></div><div class="sd-rt"><div class="sd-nm"></div><div class="sd-tx"><span class="sd-t"></span><u>[E] NEXT &nbsp; [ESC] SKIP</u><i>&#9660;</i></div></div>';
      document.body.appendChild(d); this.dlg = d;
      d.addEventListener('click', () => this.next());
      window.addEventListener('keydown', (e) => {
        if (!this.cur) return;
        if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); this.skip(); }
        else if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); this.next(); }
      }, true);
    },
    // lines: [{ who: 'mark', expr: 'grief', text: '...' }]
    say(lines, onDone) {
      this.build(); this.queue = lines.slice(); this.onDone = onDone || null; this.show(this.queue.shift());
    },
    show(l) {
      if (!l) { this.close(); return; }
      this.cur = l; this.typed = 0; this.done = false;
      const c = this.chars[l.who] || { name: l.who || '' };
      this.dlg.querySelector('.sd-nm').textContent = c.name;
      const cv = this.dlg.querySelector('canvas'), g = cv.getContext('2d'); g.clearRect(0, 0, 40, 44);
      if (c.art) c.art(g, l.expr || 'neutral');
      this.dlg.querySelector('.sd-pf').style.display = c.art ? '' : 'none';
      this.dlg.classList.add('on'); this.dlg.classList.remove('full');
      this.dlg.querySelector('.sd-t').textContent = '';
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        this.typed += 1;
        this.dlg.querySelector('.sd-t').textContent = this.cur.text.slice(0, this.typed);
        if (this.typed >= this.cur.text.length) { this.finish(); }
      }, 26);
    },
    finish() { clearInterval(this.timer); this.done = true; this.dlg.querySelector('.sd-t').textContent = this.cur.text; this.dlg.classList.add('full'); },
    next() { if (!this.cur) return; if (!this.done) { this.finish(); return; } this.show(this.queue.shift()); },
    skip() { clearInterval(this.timer); this.queue = []; this.close(); },
    close() {
      clearInterval(this.timer); this.cur = null; if (this.dlg) this.dlg.classList.remove('on');
      const f = this.onDone; this.onDone = null; if (f) f();
    },

    // ---------------------------------------------------------------- admin preview screen
    open() {
      if (!this.allowed()) return;
      this.renderChapters(); this.render(); ZS.UI.show('story');
    },
    renderChapters() {
      const box = $('story-chapters'); box.innerHTML = ''; const done = ZS.StoryMode.save().done;
      ZS.StoryMode.CHAPTERS.forEach((ch) => {
        const b = document.createElement('button'); b.className = 'btn st-ch' + (ch.locked ? ' locked' : ''); b.disabled = !!ch.locked;
        b.innerHTML = '<small>PART ' + ch.part + ' - CHAPTER ' + ch.id + '</small><b>' + ch.title + '</b><em>' + (done[ch.id] ? 'COMPLETED' : ch.sub) + '</em>';
        b.addEventListener('click', () => ZS.StoryMode.start(ch.id));
        box.appendChild(b);
      });
    },
    render() {
      const list = $('story-chars'); list.innerHTML = '';
      Object.keys(this.chars).filter((k) => this.chars[k].art).forEach((k) => {
        const c = this.chars[k], row = document.createElement('div'); row.className = 'st-char';
        const pf = document.createElement('canvas'); pf.width = 40; pf.height = 44; pf.className = 'st-pf'; c.art(pf.getContext('2d'), 'neutral');
        const td = document.createElement('canvas'); td.width = 28; td.height = 28; td.className = 'st-td';
        const info = document.createElement('div'); info.className = 'st-info';
        info.innerHTML = '<b>' + c.name.toUpperCase() + '</b><span>Click an expression to hear him say it.</span>';
        const ex = document.createElement('div'); ex.className = 'st-ex';
        (c.expr || []).forEach((e) => {
          const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = e;
          b.addEventListener('click', () => { pf.getContext('2d').clearRect(0, 0, 40, 44); c.art(pf.getContext('2d'), e); this.say([{ who: k, expr: e, text: this.sample[e] || '...' }]); });
          ex.appendChild(b);
        });
        info.appendChild(ex); row.appendChild(pf); row.appendChild(td); row.appendChild(info); list.appendChild(row);
        let f = 0; clearInterval(this.walk);
        this.walk = setInterval(() => { if (!document.body.contains(td)) return; f = (f + 1) % 3; const g = td.getContext('2d'); window.MarkArt.topdown(g, [0, 1, 0, 2][f % 4] === undefined ? 0 : [0, 1, 2][f]); }, 220);
        window.MarkArt.topdown(td.getContext('2d'), 0);
      });
    },
    sample: {
      neutral: 'This is a test line. Neutral face.',
      angry: 'This is a test line. Angry face.',
      shock: 'This is a test line. Shocked face.',
      grief: 'This is a test line. Grieving face.',
      smile: 'This is a test line. Smiling face.',
    },
    demo() {
      this.say([
        { who: 'mark', expr: 'neutral', text: 'This is what the dialogue box looks like. Press E for the next line.' },
        { who: 'mark', expr: 'smile', text: 'The text types out one letter at a time. Press E to show it all at once.' },
        { who: 'mark', expr: 'neutral', text: 'Press Escape to skip the whole conversation.' },
      ]);
    },
  };
  ZS.Story = Story;
  setInterval(() => Story.syncMenu(), 600);
})();
