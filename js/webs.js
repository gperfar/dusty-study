'use strict';
// The Dusty Study: Web shapes (corner, orb, strands, tangle) and the spots where webs can grow.
// Scripts share one global scope and load in order (see index.html).

// ---------- webs ----------
class Web {
  constructor(spot, seed, room = curRoom()) {
    this.spot = spot; this.seed = seed; this.room = room;
    this.P = []; this.L = []; this.alpha = 0; this.touched = false; this.dirty = false;
    ROOMS[room].spots[spot](this, rng(seed));
    this.total = this.alive = this.L.length;
    this.build = 1;                                     // < 1 while the web is being spun in front of you
    const R = rng(seed + 977);                          // dewdrops on some of the free threads
    for (const q of this.P) if (!q.pin && !q.blob && R() < .17) { q.dew = .8 + R() * .9; q.ph = R() * 6.3; }
  }
  // Silk per thread: golden webs are worth triple.
  get value() { return this.kind === 'gold' ? 3 : 1; }
  // Restore from a save: re-break the threads that were broken and quietly drop any loose bits.
  restore(o) {
    if (o.kind) this.kind = o.kind;
    if (o.spider) this._spider = o.spider;            // attached once the web is fully restored
    if (o.dead && o.n === this.L.length) {
      for (const k of o.dead.split(',')) { const s = this.L[parseInt(k, 36)]; if (s && s.alive) { s.alive = false; this.alive--; } }
      recompute(this);
      for (const q of this.P) if (q.fall) { q.dead = true; for (const s of q.adj) if (s.alive) { s.alive = false; this.alive--; } }
    }
    if (this._spider) { attachSpider(this, this._spider); delete this._spider; }
    return this;
  }
  deadList() { const d = []; this.L.forEach((s, i) => { if (!s.alive) d.push(i.toString(36)); }); return d.join(','); }
  p(x, y, pin) {
    const q = { x, y, px: x, py: y, pin: !!pin, snag: false, ox: 0, oy: 0, fall: false, a: 1, dead: false, adj: [], blob: false };
    this.P.push(q); return q;
  }
  s(a, b, slack = 1.02) {
    if (a === b) return;
    const st = { a, b, r: Math.hypot(a.x - b.x, a.y - b.y) * slack, alive: true, br: 1.8 + Math.random() * 0.7 };
    this.L.push(st); a.adj.push(st); b.adj.push(st);
  }
}

// Sheet web tucked into a corner: spokes fan between two edge directions.
function corner(ax, ay, a1, a2, L) {
  return (w, R) => {
    const n = 5 + Math.floor(R() * 4), rings = 4 + Math.floor(R() * 3);
    const apex = w.p(ax, ay, true), spokes = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), ang = a1 + (a2 - a1) * (t + (i && i < n - 1 ? (R() - .5) * .08 : 0));
      const edge = i === 0 || i === n - 1;
      const len = edge ? L : L * (0.75 + R() * 0.35);
      const pts = [apex];
      for (let k = 1; k <= rings; k++) {
        const f = k / rings, j = edge ? 0 : (R() - .5) * 3;
        pts.push(w.p(ax + Math.cos(ang) * len * f + j, ay + Math.sin(ang) * len * f + j, edge));
      }
      for (let k = 1; k < pts.length; k++) w.s(pts[k - 1], pts[k]);
      spokes.push(pts);
    }
    for (let k = 1; k <= rings; k++)
      for (let i = 0; i < n - 1; i++) w.s(spokes[i][k], spokes[i + 1][k], k === rings ? 1.12 : 1.05);
    const extra = 2 + Math.floor(R() * 4);           // messy cross threads
    for (let e = 0; e < extra; e++) {
      const i = Math.floor(R() * (n - 1)), k1 = 1 + Math.floor(R() * rings), k2 = 1 + Math.floor(R() * rings);
      w.s(spokes[i][k1], spokes[i + 1][k2], 1.08);
    }
  };
}

// Classic orb web inside a rectangle, spokes glued to the rectangle's edges.
function orb(x0, y0, x1, y1, spokeCount = [10, 5], ringCount = [5, 3]) {
  return (w, R) => {
    const cx = (x0 + x1) / 2 + (R() - .5) * (x1 - x0) * .2, cy = (y0 + y1) / 2 + (R() - .5) * (y1 - y0) * .2;
    const n = spokeCount[0] + Math.floor(R() * spokeCount[1]), rings = ringCount[0] + Math.floor(R() * ringCount[1]), off = R() * Math.PI;
    const hub = w.p(cx, cy, false), dirs = [];
    let rmax = 1e9;
    for (let i = 0; i < n; i++) {
      const ang = off + i / n * Math.PI * 2 + (R() - .5) * .25, dx = Math.cos(ang), dy = Math.sin(ang);
      let t = 1e9;
      if (dx > 1e-6) t = Math.min(t, (x1 - cx) / dx); if (dx < -1e-6) t = Math.min(t, (x0 - cx) / dx);
      if (dy > 1e-6) t = Math.min(t, (y1 - cy) / dy); if (dy < -1e-6) t = Math.min(t, (y0 - cy) / dy);
      dirs.push({ dx, dy, t }); rmax = Math.min(rmax, t);
    }
    rmax *= 0.92;
    const spokes = dirs.map(d => {
      const pts = [hub];
      for (let k = 1; k <= rings; k++) {
        const r = rmax * (0.18 + 0.82 * k / rings);
        pts.push(w.p(cx + d.dx * r, cy + d.dy * r, false));
      }
      pts.push(w.p(cx + d.dx * d.t, cy + d.dy * d.t, true));
      for (let k = 1; k < pts.length; k++) w.s(pts[k - 1], pts[k]);
      return pts;
    });
    for (let k = 1; k <= rings; k++)
      for (let i = 0; i < n; i++) if (R() > 0.06) w.s(spokes[i][k], spokes[(i + 1) % n][k], 1.03);
  };
}

// Single dusty strands hanging from somewhere.
function strands(x0, x1, y, minLen, maxLen) {
  return (w, R) => {
    const count = 1 + Math.floor(R() * 3);
    for (let c = 0; c < count; c++) {
      const x = x0 + R() * (x1 - x0), len = minLen + R() * (maxLen - minLen), segs = Math.max(4, Math.round(len / 10));
      let prev = w.p(x, y, true);
      for (let i = 1; i <= segs; i++) { const q = w.p(x + (R() - .5) * 2, y + len * i / segs, false); w.s(prev, q, 1.0); prev = q; }
      prev.blob = true;
    }
  };
}

// Messy tangled cobweb anchored to some lines.
function tangle(x0, y0, x1, y1, lines) {
  return (w, R) => {
    const pts = [];
    const nA = 5 + Math.floor(R() * 4);
    for (let i = 0; i < nA; i++) {
      const [ax, ay, bx, by] = lines[Math.floor(R() * lines.length)], t = R();
      pts.push(w.p(ax + (bx - ax) * t, ay + (by - ay) * t, true));
    }
    const nF = 12 + Math.floor(R() * 8);
    for (let i = 0; i < nF; i++) pts.push(w.p(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), false));
    const made = new Set();
    for (const a of pts) {
      const near = pts.filter(b => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
      const k = 2 + Math.floor(R() * 2);
      for (let i = 0; i < k; i++) {
        const b = near[i], id = pts.indexOf(a) < pts.indexOf(b) ? pts.indexOf(a) + ':' + pts.indexOf(b) : pts.indexOf(b) + ':' + pts.indexOf(a);
        if (made.has(id) || (a.pin && b.pin)) continue;
        made.add(id); w.s(a, b, 1.06);
      }
    }
  };
}

const PI = Math.PI;
const SPOTS = [
  corner(40, 40, 0, PI / 2, 95),            // back wall, top-left corner
  corner(360, 40, PI, PI / 2, 95),          // back wall, top-right corner
  corner(40, 520, 0, -PI / 2, 60),          // floor corner left
  corner(360, 520, PI, 1.5 * PI, 60),       // floor corner right
  orb(154, 124, 246, 256),                  // inside the window
  corner(40, 40, PI / 2, 1.25 * PI, 40),    // left wall / ceiling
  corner(360, 40, PI / 2, -0.25 * PI, 40),  // right wall / ceiling
  corner(116, 205, PI, PI / 2, 36),                                                  // inside a bookcase shelf
  corner(297, 437, PI, PI / 2, 52),                                                  // under the desk, by the drawers
  strands(170, 230, 129, 25, 70),           // from the lamp shade
  strands(70, 150, 40, 40, 140),            // ceiling, left
  strands(250, 340, 40, 40, 140),           // ceiling, right
  orb(280, 40, 356, 176),                   // between drapes, ceiling and painting
  corner(116, 345, PI, PI / 2, 30),         // bookcase shelf, above the bust
  corner(126, 120, 0, -PI / 2, 32),         // where the bookcase top meets the wall
  strands(50, 116, 132, 18, 55),            // dusty strands off the bookcase cornice
  corner(212, 437, 0, PI / 2, 40),          // under the desk, left side
  corner(165, 480, 0, PI / 2, 30),          // under the chair seat
  corner(154, 256, -PI / 2, 0, 28),         // window, bottom-left pane
  corner(344, 180, -PI / 2, 0, 24),         // above the painting's corner
  strands(160, 240, 75, 18, 55),            // hanging from the curtain rod
  corner(122, 518, 0, -PI / 2, 30),         // floor by the bookcase
];
// The giant web: only appears after 5+ days away, spanning the wall between bookcase, ceiling and chair rail.
const GIANT_SPOT = SPOTS.length;
SPOTS.push(orb(132, 46, 352, 322, [22, 4], [13, 3]));


// ---------- rooms ----------
// Each room brings its own web spots, a cap, and (attached later, in its drawing file) how it's drawn.
// Rooms are unlocked in this order; the first is free.
const ROOMS = {
  study: { id: 'study', name: 'The Study', short: 'Study', cost: 0, spots: SPOTS, giant: GIANT_SPOT, max: 32 },
};
const ROOM_ORDER = ['study'];
