/* Shared helpers */
(function () {
  const ZS = (window.ZS = window.ZS || {});
  // The website talks to its own /api. The packaged desktop app (file:// or Electron) talks to the live server instead.
  ZS.API_BASE = (location.protocol === 'file:' || /Electron\//.test(navigator.userAgent)) ? 'https://zombie-survival-2d.vercel.app' : '';
  ZS.IS_APP = ZS.API_BASE !== '';

  const U = {
    rand: (a, b) => a + Math.random() * (b - a),
    randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    clamp: (v, a, b) => (v < a ? a : v > b ? b : v),
    lerp: (a, b, t) => a + (b - a) * t,
    dist: (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],

    // Deterministic RNG so the map is identical every run.
    mulberry32(seed) {
      return function () {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    // Push circle entity e (x,y,radius) out of axis-aligned rect r (x,y,w,h).
    resolveCircleRect(e, r) {
      const cx = U.clamp(e.x, r.x, r.x + r.w);
      const cy = U.clamp(e.y, r.y, r.y + r.h);
      const dx = e.x - cx;
      const dy = e.y - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 >= e.radius * e.radius) return false;
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const p = e.radius - d;
        e.x += (dx / d) * p;
        e.y += (dy / d) * p;
      } else {
        const l = e.x - r.x, rr = r.x + r.w - e.x, t = e.y - r.y, b = r.y + r.h - e.y;
        const m = Math.min(l, rr, t, b);
        if (m === l) e.x = r.x - e.radius;
        else if (m === rr) e.x = r.x + r.w + e.radius;
        else if (m === t) e.y = r.y - e.radius;
        else e.y = r.y + r.h + e.radius;
      }
      return true;
    },

    // Push circle entity out of a static circle ob (x,y,r).
    resolveCircleCircle(e, ob) {
      const dx = e.x - ob.x;
      const dy = e.y - ob.y;
      const min = e.radius + ob.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min) return false;
      const d = Math.sqrt(d2) || 0.001;
      const p = min - d;
      e.x += (dx / d) * p;
      e.y += (dy / d) * p;
      return true;
    },

    store: {
      get(key, fallback) {
        try {
          const v = localStorage.getItem(key);
          return v === null ? fallback : JSON.parse(v);
        } catch (e) {
          return fallback;
        }
      },
      set(key, value) {
        try {
          localStorage.setItem(key, JSON.stringify(value));
        } catch (e) { /* storage unavailable */ }
      },
    },
  };

  ZS.U = U;
})();
