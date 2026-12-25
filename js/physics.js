'use strict';
// The Dusty Study: Thread physics, sweeping, vacuum suction and touch input.
// Scripts share one global scope and load in order (see index.html).

// ---------- physics ----------
function kill(w, s) {
  if (!s.alive) return;
  s.alive = false; w.alive--; silk += w.value; w.dirty = true;
}
function hasAlive(q) { for (const s of q.adj) if (s.alive) return true; return false; }
function recompute(w) {
  const seen = new Set(), stack = [];
  for (const q of w.P) if (!q.dead && (q.pin || q.snag) && hasAlive(q)) { seen.add(q); stack.push(q); }
  while (stack.length) {
    const q = stack.pop();
    for (const s of q.adj) {
      if (!s.alive) continue;
      const o = s.a === q ? s.b : s.a;
      if (!seen.has(o)) { seen.add(o); stack.push(o); }
    }
  }
  for (const q of w.P) {
    if (q.dead) continue;
    if (!hasAlive(q)) { q.dead = true; continue; }
    if (!seen.has(q) && !q.fall) { q.fall = true; q.py -= 0.6 + Math.random(); }
  }
}

const ptr = { x: 0, y: 0, down: false };
let snagged = [], T = 0;

function step() {
  T++;
  suck();
  spiderStep();
  for (const w of webs) {
    if (w.alpha < 1) w.alpha = Math.min(1, w.alpha + 0.015);
    if (w.build < 1) w.build = Math.min(1, w.build + 1 / 260);
    for (const q of w.P) {
      if (q.dead) continue;
      if (q.snag) {
        q.ox *= 0.86; q.oy *= 0.86; q.px = q.x; q.py = q.y;
        q.x = ptr.x + q.ox; q.y = ptr.y + q.oy; continue;
      }
      if (q.pin) continue;
      const vx = (q.x - q.px) * 0.975, vy = (q.y - q.py) * 0.975;
      q.px = q.x; q.py = q.y;
      q.x += vx + Math.sin(T * 0.02 + q.y * 0.05) * 0.004;
      q.y += vy + (q.fall ? 0.22 : 0.03);
      if (q.fall) { q.a -= 0.022; if (q.a <= 0) { for (const s of q.adj) kill(w, s); q.dead = true; } }
    }
    for (let it = 0; it < 6; it++) {
      for (const s of w.L) {
        if (!s.alive) continue;
        const a = s.a, b = s.b, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d <= s.r) continue;                          // threads only resist stretching
        if (d > s.r * s.br + 4) { kill(w, s); snap(); spark((a.x + b.x) / 2, (a.y + b.y) / 2); continue; }
        const fa = (a.pin || a.snag) ? 0 : 1, fb = (b.pin || b.snag) ? 0 : 1;
        if (!fa && !fb) continue;
        const k = (d - s.r) / d / (fa + fb);
        a.x += dx * k * fa; a.y += dy * k * fa; b.x -= dx * k * fb; b.y -= dy * k * fb;
      }
    }
    if (w.dirty) { w.dirty = false; recompute(w); }
  }
  // finished webs
  for (let i = webs.length - 1; i >= 0; i--) {
    const w = webs[i];
    if (w.alive > 0) continue;
    webs.splice(i, 1);
    if (w.spider) spiderFlee(w);                      // its web is gone: off it scurries
    if (w.touched) {
      const bonus = w.kind === 'gold' ? 100 : w.kind === 'giant' ? 150 : CLEAR_BONUS;
      const label = w.kind === 'gold' ? 'Golden web! ' : w.kind === 'giant' ? 'Giant web cleared! ' : 'Cleared! ';
      silk += bonus; if (w.kind === 'gold' || w.kind === 'giant') glint(); else chime();
      const c = w.P[0]; floaters.push({ x: Math.min(330, Math.max(70, c.x)), y: Math.max(60, c.y), text: label + '+' + bonus, life: 1.2, big: true });
      if (houseClean()) dailyClean();                   // the last web in a spotless house
    }
    save();
  }
  // effects
  for (const f of floaters) { f.y -= 0.5; f.life -= 0.012; }
  floaters = floaters.filter(f => f.life > 0);
  for (const p of puffs) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= .96; p.life -= 0.03; }
  puffs = puffs.filter(p => p.life > 0);
  for (const m of motes) { m.x += m.vx + Math.sin(T * 0.01 + m.p) * 0.08; m.y += m.vy; if (m.y > 690) m.y = 256; if (m.y < 256) m.y = 690; }
}

function distSeg(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - x0) * dx + (py - y0) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t));
}
function crosses(ax, ay, bx, by, cx, cy, dx, dy) {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (!d) return false;
  const u = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d, v = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
  return u >= 0 && u <= 1 && v >= 0 && v <= 1;
}
let fullWarned = false;
function grab(w, q, x, y) {
  if (q.snag || q.dead || q.fall || snagged.length >= cap()) return;
  q.snag = true; q.pin = false; q.ox = q.x - x; q.oy = q.y - y;
  snagged.push(q); w.touched = true; w.dirty = true; seenHint('swipe');
}
// Old dusty webs take two passes: the first knocks the dust off, the next stroke can clear them.
function knockDust(w, x, y) {
  w.kind = undefined; w.dustedNow = true; w.touched = true; poof();
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * PI * 2, v = .4 + Math.random() * 1.8;
    puffs.push({ x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .3, life: 1, r: 1.5 + Math.random() * 3, c: '160,148,132' });
  }
  floaters.push({ x, y: y - 16, text: 'Dusted! Once more…', life: 1 });
  save();
}
function sweep(x0, y0, x1, y1) {
  spiderDodge(x1, y1);                               // spiders hop out of the duster's way
  for (const w of webs) {
    if (w.dustedNow) continue;                        // this stroke already knocked its dust off
    for (const q of w.P) {
      if (q.snag || q.dead || q.fall || distSeg(q.x, q.y, x0, y0, x1, y1) >= reach()) continue;
      if (w.kind === 'dusty') { knockDust(w, q.x, q.y); break; }
      if (snagged.length < cap()) { grab(w, q, x1, y1); continue; }
      if (!q.pin) {                                   // full: brush past, threads just wobble
        const dx = q.x - x1, dy = q.y - y1, d = Math.hypot(dx, dy) || 1;
        q.x += dx / d * 1.2; q.y += dy / d * 1.2;
      }
    }
    if (w.dustedNow || x0 === x1 && y0 === y1 || snagged.length >= cap()) continue;
    for (const s of w.L) {
      if (!s.alive || s.a.snag || s.b.snag) continue;
      if (crosses(x0, y0, x1, y1, s.a.x, s.a.y, s.b.x, s.b.y)) grab(w, s.a.pin ? s.b : s.a, x1, y1);
    }
  }
  warnFull(x1, y1);
}
function warnFull(x, y) {
  if (snagged.length < cap() || fullWarned) return;
  fullWarned = true; thud(); buzz(35, true);
  if (!hints.full) { seenHint('full'); toast(vacuum() ? 'The bag is full. Lift your finger to empty it, then carry on.' : 'Your duster is full. Lift your finger to shake it out, then keep sweeping.'); }
  floaters.push({ x, y: y - 34, text: vacuum() ? 'Bag full! Lift to empty' : 'Duster full! Lift to shake out', life: 1.3 });
}
// Vacuums draw loose threads toward the nozzle and swallow a few bits per frame.
// Anchored threads aren't pulled, so they still have to be swept by hand.
function suck() {
  const v = vacuum();
  if (!ptr.down || !v) return;
  let grabbed = 0;
  const full = snagged.length >= cap(), r = reach();
  for (const w of webs) for (const q of w.P) {
    if (w.kind === 'dusty' || w.dustedNow) break;       // dust must be swept off by hand first
    if (q.snag || q.dead) continue;
    const dx = ptr.x - q.x, dy = ptr.y - q.y, d = Math.hypot(dx, dy);
    if (q.fall) {                                  // broken-off bits fly into the nozzle instead of falling
      if (d > v.pull * 1.6) continue;
      if (d < r * .7) { for (const st of q.adj) kill(w, st); q.dead = true; continue; }
      const f = v.force * 3 * (1.2 - d / (v.pull * 1.6)); q.x += dx / d * f; q.y += dy / d * f - .2; q.a = Math.min(1, q.a + .03);
      continue;
    }
    if (d > v.pull || full) continue;
    if (d < r && grabbed < v.rate && snagged.length < cap()) { grab(w, q, ptr.x, ptr.y); grabbed++; continue; }
    if (!q.pin && d > 1) { const f = v.force * (1 - d / v.pull); q.x += dx / d * f; q.y += dy / d * f; }
  }
  warnFull(ptr.x, ptr.y);
  if (hum && T % 6 === 0) hum.o.frequency.setTargetAtTime(hum.base * (1 + .3 * Math.min(1, snagged.length / cap())), AC.currentTime, .1);
}
function release() {
  if (!ptr.down) return;
  ptr.down = false; humStop();
  let n = 0;
  for (const q of snagged) {
    for (const w of webs) if (w.P.includes(q)) { for (const s of q.adj) if (s.alive) { kill(w, s); n += w.value; } break; }
    q.snag = false; q.dead = true;
  }
  snagged = []; fullWarned = false;
  for (const w of webs) w.dustedNow = false;
  if (n) {
    lastBuzz = 0; buzz(25, true);               // runs inside pointerup, the one moment iOS allows a haptic tick
    floaters.push({ x: ptr.x, y: ptr.y - 10, text: '+' + n, life: 1 });
    for (let i = 0; i < Math.min(24, 6 + n / 4); i++) {
      const a = Math.random() * PI * 2, v = .5 + Math.random() * 2;
      puffs.push({ x: ptr.x, y: ptr.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 1, r: 1 + Math.random() * 2.5 });
    }
    whoosh();
  }
  save();
}

// ---------- input ----------
function toV(e) { return { x: (e.clientX - OX) / S, y: (e.clientY - OY) / S }; }
let tap = null;                                        // a quick press that hasn't moved
cv.addEventListener('pointerdown', e => {
  tap = null;
  audio(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} hideToast();   // capture can fail for odd pointers; never let it stop a tap   // a message never sits over what you're sweeping
  const p = toV(e);
  if (spiderPointerDown(p)) return;                    // pressing on a spider: hold to catch it
  tap = { x: p.x, y: p.y, t: performance.now() };
  ptr.x = p.x; ptr.y = p.y; ptr.down = true; if (vacuum()) humStart(); sweep(p.x, p.y, p.x, p.y);
});
cv.addEventListener('pointermove', e => {
  flushHaptic();
  if (spiderPointerMove(toV(e))) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) {
    const p = toV(ev);
    if (tap && Math.hypot(p.x - tap.x, p.y - tap.y) > 9) tap = null;
    if (ptr.down) sweep(ptr.x, ptr.y, p.x, p.y);
    ptr.x = p.x; ptr.y = p.y;
  }
});
cv.addEventListener('pointerup', () => {
  if (spiderPointerUp()) return;
  const swept = snagged.length || webs.some(w => w.dustedNow); release(); const t = tap; tap = null;
  if (t && performance.now() - t.t < 600) { letterTap(t); if (!swept) instrumentTap(t); }
});
cv.addEventListener('pointercancel', () => { if (!spiderPointerUp()) release(); });
