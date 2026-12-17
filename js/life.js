'use strict';
// The Dusty Study: small living things. A moth at the lamps after dark, a butterfly in the conservatory by day,
// and birds or a falling leaf passing the windows. All rare, quiet and harmless.
// Scripts share one global scope and load in order (see index.html).

// ---------- where the lamps are, room by room (only the ones that are lit) ----------
function lampsIn(room) {
  if (room === 'study') return [showsDecor('chandelier') ? [200, 118] : [200, 124], [331, 404], ...(showsDecor('sconce') ? [[230, 278]] : [])];
  if (room === 'conservatory') return [[200, 126]];
  if (room === 'library') return [...(showsDecor('candelabra') ? [[200, 336]] : []), ...(showsDecor('floorlamp') ? [[44, 450]] : [])];
  if (room === 'attic') return [[110, 410]];
  if (room === 'observatory') return [[122, 524]];
  return [];
}
// Flowers a butterfly can visit in the conservatory.
const BLOOMS = [[92, 470], [140, 300], [300, 440], [330, 470], [60, 560], [250, 590], [110, 210], [300, 190]];

let critter = null, nextCritter = 0;
function lifeReset() { critter = null; nextCritter = T + 400 + Math.random() * 900; }

function spawnCritter() {
  const room = curRoom(), C = SKY.cur, dark = C.day < .45;
  if (dark) {
    const lamps = lampsIn(room); if (!lamps.length) return;
    const home = lamps[Math.floor(Math.random() * lamps.length)], side = Math.random() < .5 ? -1 : 1;
    critter = { kind: 'moth', x: side < 0 ? -10 : 410, y: home[1] - 60 + Math.random() * 120, home, mode: 'in', a: Math.random() * 6, life: 900 + Math.random() * 900, rest: 0 };
  } else if (room === 'conservatory' && C.rain < .3) {
    const b = BLOOMS[Math.floor(Math.random() * BLOOMS.length)];
    critter = { kind: 'butterfly', x: Math.random() < .5 ? -10 : 410, y: 120 + Math.random() * 200, home: b, mode: 'in', a: 0, life: 1400 + Math.random() * 1200, rest: 0,
      hue: ['#f2c14e', '#f6f0e0', '#e88a5a', '#9cc0e8'][Math.floor(Math.random() * 4)] };
  }
}

function stepCritter() {
  const c = critter;
  c.life--;
  if (c.life <= 0 && c.mode !== 'out') { c.mode = 'out'; c.tx = c.x < 200 ? -20 : 420; c.ty = c.y - 80; }
  if (c.kind === 'moth') {
    if (c.mode === 'in' || c.mode === 'out') {
      const tx = c.mode === 'in' ? c.home[0] + 14 : c.tx, ty = c.mode === 'in' ? c.home[1] : c.ty;
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
      c.x += dx / Math.max(d, 1) * 1.6 + Math.sin(T * .3) * .8; c.y += dy / Math.max(d, 1) * 1.6 + Math.cos(T * .23) * .8;
      if (c.mode === 'in' && d < 6) c.mode = 'circle';
      if (c.mode === 'out' && d < 6) { critter = null; nextCritter = T + 1800 + Math.random() * 3000; }
    } else {                                              // loops around the light, and now and then bumps into it
      c.a += .07 + Math.sin(T * .05) * .04;
      const r = 12 + 5 * Math.sin(T * .021) + (Math.sin(T * .9) > .97 ? -8 : 0);
      c.x += (c.home[0] + Math.cos(c.a) * r - c.x) * .25; c.y += (c.home[1] + Math.sin(c.a) * r * .7 - c.y) * .25;
    }
  } else {                                                // a butterfly drifts from flower to flower and rests on each a while
    if (c.rest > 0) { c.rest--; return; }
    const tx = c.mode === 'out' ? c.tx : c.home[0], ty = c.mode === 'out' ? c.ty : c.home[1] - 4;
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    c.x += dx / Math.max(d, 1) * .9 + Math.sin(T * .07) * .5; c.y += dy / Math.max(d, 1) * .9 + Math.sin(T * .19) * .9;
    if (d < 3) {
      if (c.mode === 'out') { critter = null; nextCritter = T + 2400 + Math.random() * 3600; return; }
      c.rest = 160 + Math.random() * 260;
      let b; do b = BLOOMS[Math.floor(Math.random() * BLOOMS.length)]; while (b === c.home); c.home = b;
    }
  }
}

function drawCritter() {
  const c = critter, flap = c.kind === 'butterfly' && c.rest > 0 ? .25 + .2 * Math.abs(Math.sin(T * .05)) : Math.abs(Math.sin(T * (c.kind === 'moth' ? .9 : .35)));
  ctx.save(); ctx.translate(c.x, c.y);
  if (c.kind === 'moth') {
    ctx.fillStyle = 'rgba(255,230,170,.16)'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, PI * 2); ctx.fill();      // lit up by the lamp
    ctx.fillStyle = 'rgba(240,228,198,.95)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 3.4 * flap, -.5, 3.8 * flap + .7, 2.6, s * .5, 0, PI * 2); ctx.fill(); }
    ctx.fillStyle = '#7a6a52'; ctx.beginPath(); ctx.ellipse(0, 0, 1.1, 2.8, 0, 0, PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = c.hue;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 3.4 * flap, -1.2, 3.4 * flap + .4, 2.8, s * .4, 0, PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 2.4 * flap, 1.8, 2.2 * flap + .3, 1.8, -s * .3, 0, PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(0, 0, .8, 2.8, 0, 0, PI * 2); ctx.fill();
  }
  ctx.restore();
}

let lifeRoom = null;
function drawLife() {
  if (lifeRoom !== curRoom()) { lifeRoom = curRoom(); lifeReset(); }
  if (!critter && T > nextCritter) { spawnCritter(); if (!critter) nextCritter = T + 600; }
  if (critter) { stepCritter(); if (critter) drawCritter(); }
}

// ---------- past the windows: a few birds by day, or a leaf on the wind (more of them in autumn) ----------
let flyer = null, nextFlyer = 300;
function autumn() {
  const m = new Date().getMonth();
  return homeSouth() ? m >= 2 && m <= 4 : m >= 8 && m <= 10;
}
function stepFlyer(C) {
  if (flyer && T - flyer.t0 > flyer.dur) { flyer = null; nextFlyer = T + 900 + Math.random() * 2400; }
  if (!flyer && T > nextFlyer) {
    if (C.rain > .3 || C.fog > .3 || C.snow > .3) { nextFlyer = T + 600; return; }
    const s = seasonNow(), petal = s && s.id === 'spring', leaf = Math.random() < (autumn() || petal ? .6 : .15);
    if (!leaf && C.day < .5) { nextFlyer = T + 600; return; }   // birds only by day
    flyer = { kind: leaf ? 'leaf' : 'birds', t0: T, dur: leaf ? 520 : 380, yf: .12 + Math.random() * .35, dir: Math.random() < .5 ? 1 : -1,
      n: 1 + Math.floor(Math.random() * 3), hue: (petal ? ['#e79ab8', '#f2c1d0', '#d982b0'] : ['#b8692e', '#c9a03a', '#8a4a2a'])[Math.floor(Math.random() * 3)] };
  }
}
// Called from drawSky for each window, so the same birds cross every window in view.
let flyerFrame = -1;
function drawFlyer(x0, y0, w, h, C, sz) {
  if (flyerFrame !== T) { flyerFrame = T; stepFlyer(C); }
  if (!flyer) return;
  const p = (T - flyer.t0) / flyer.dur, f = flyer;
  if (f.kind === 'birds') {
    ctx.strokeStyle = rgb([34, 34, 44], .85); ctx.lineWidth = 1.4 * sz; ctx.lineCap = 'round';
    for (let i = 0; i < f.n; i++) {
      const q = f.dir > 0 ? p - i * .035 : 1 - p + i * .035, x = x0 - 12 + q * (w + 24), y = y0 + f.yf * h + i * 5 * sz + Math.sin(T * .05 + i) * 2;
      const fl = Math.sin(T * .35 + i * 2) * 3 * sz, s = 5 * sz;
      ctx.beginPath(); ctx.moveTo(x - s, y - fl); ctx.quadraticCurveTo(x - s * .4, y - fl * .2 - 1, x, y); ctx.quadraticCurveTo(x + s * .4, y - fl * .2 - 1, x + s, y - fl); ctx.stroke();
    }
  } else {
    const q = f.dir > 0 ? p : 1 - p, x = x0 - 10 + q * (w + 20) + Math.sin(T * .04) * 8, y = y0 + (f.yf * .5 + p * .9) * h;
    ctx.save(); ctx.translate(x, y); ctx.rotate(T * .06 * f.dir); ctx.scale(1, .4 + .6 * Math.abs(Math.sin(T * .05)));
    ctx.fillStyle = f.hue; ctx.beginPath(); ctx.ellipse(0, 0, 4.4 * sz, 2.2 * sz, 0, 0, PI * 2); ctx.fill();
    ctx.restore();
  }
}
