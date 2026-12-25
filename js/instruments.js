'use strict';
// The Dusty Study: the panel for looking closer at things, and the observatory's working instruments. Tap the great telescope, the orrery or the round star chart
// to look closer. Everything shown is the real sky over the player's place, from js/astro.js.
// Scripts share one global scope and load in order (see index.html).

const insEl = document.getElementById('instrument'), insCv = document.getElementById('insArt'), ig = insCv.getContext('2d');
const IW = 320, IH = 300, TAU = Math.PI * 2;
const ins = { id: null, tab: 'moon', how: false, off: 0, run: false, drag: null, said: 0, t: 0 };   // off: how far time has been wound, in milliseconds
const skyPlace = () => (weatherSource() === 'here' ? { lat: wx.lat, lon: wx.lon, name: 'where you are' } : { ...HOME, name: 'Rosario' });
const insNow = () => Date.now() + ins.off;
const clockText = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dateText = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- small brass helpers ----------
function disc(x, y, r, fill) { ig.beginPath(); ig.arc(x, y, r, 0, TAU); ig.fillStyle = fill; ig.fill(); }
function ring(x, y, r, w, col) { ig.beginPath(); ig.arc(x, y, r, 0, TAU); ig.lineWidth = w; ig.strokeStyle = col; ig.stroke(); }
function brassRing(x, y, r, w) { ring(x, y, r, w, '#8a6a36'); ring(x, y, r + w * .18, w * .5, '#c9a45c'); ring(x, y, r + w * .32, w * .12, '#f0dca4'); }
function gear(g, x, y, r, teeth, a, col, spokes = 4) {
  const h = Math.min(4, r * .16);
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const s = TAU / teeth, b = i * s;
    for (const [k, rr] of [[-.3, r - h], [-.16, r + h * .7], [.16, r + h * .7], [.3, r - h]]) g.lineTo(Math.cos(b + k * s) * rr, Math.sin(b + k * s) * rr);
  }
  g.closePath();
  if (r > 9) for (let i = 0; i < spokes; i++) {              // cut-outs between the spokes
    const b = i / spokes * TAU + .22, e = (i + 1) / spokes * TAU - .22, o = r * .72, n = r * .3;
    g.moveTo(Math.cos(b) * o, Math.sin(b) * o); g.arc(0, 0, o, b, e); g.lineTo(Math.cos(e) * n, Math.sin(e) * n); g.arc(0, 0, n, e, b, true); g.closePath();
  }
  g.fill('evenodd'); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(0, 0, Math.max(1, r * .1), 0, TAU); g.fill(); g.restore();
}
function label(text, x, y, col = '#d9c9a2', size = 11, align = 'center') { ig.font = `italic ${size}px "EB Garamond",Georgia,serif`; ig.textAlign = align; ig.textBaseline = 'middle'; ig.fillStyle = col; ig.fillText(text, x, y); }

// ---------- the telescope ----------
const MOON_SEAS = [[-16, 33, 18], [17, 28, 11], [31, 8, 13], [59, 17, 7], [51, -8, 11], [35, -15, 6], [-17, -21, 12], [-39, -24, 6], [-57, 18, 19], [-42, 2, 13], [-22, 7, 8], [0, 56, 7], [-25, 57, 7]];   // longitude, latitude, size, in degrees
const MOON_CRATERS = [[-11, -43, 3.4, 1], [-20, 10, 3, 1], [-38, 8, 1.8, 1], [-47, 24, 1.6, 1], [-14, -58, 5, 0], [-2, -9, 3.6, 0], [26, -11, 2.6, 0], [61, -9, 3, 1], [-9, 51, 2.6, 0], [5, -33, 3.4, 0], [40, -40, 3, 0], [14, -50, 3.4, 0], [-40, -44, 3, 0]];
function moonBump(lon, lat, R) { const a = lon * RAD, b = lat * RAD; return [Math.cos(b) * Math.sin(a) * R, -Math.sin(b) * R, Math.cos(a) * Math.cos(b)]; }
function shadeDark(R, lit, side, col) {                    // cover the part of a ball the sun doesn't reach; side: where the bright edge points
  ig.save(); ig.rotate(Math.atan2(-Math.cos(side), -Math.sin(side)));
  const k = 2 * lit - 1;
  for (const [soft, a] of [[.05, .35], [.02, .45], [-.015, .8]]) {
    ig.globalAlpha = a; ig.beginPath(); ig.arc(0, 0, R + .8, Math.PI / 2, Math.PI * 1.5);
    for (let i = 0; i <= 40; i++) { const t = -Math.PI / 2 + i / 40 * Math.PI; ig.lineTo(Math.cos(t) * (R + .8) * Math.max(-1, Math.min(1, -k + soft)), Math.sin(t) * (R + .8)); }
    ig.closePath(); ig.fillStyle = col; ig.fill();
  }
  ig.restore(); ig.globalAlpha = 1;
}
const TELE = {
  moon: { name: 'Moon', at: d => moonAt(d) }, venus: { name: 'Venus', at: d => planetAt('venus', d) },
  jupiter: { name: 'Jupiter', at: d => planetAt('jupiter', d) }, saturn: { name: 'Saturn', at: d => planetAt('saturn', d) },
};
function moonName(m) {
  if (m.lit < .02) return 'New moon'; if (m.lit > .98) return 'Full moon';
  if (Math.abs(m.lit - .5) < .06) return m.age < .5 ? 'First quarter' : 'Last quarter';
  return (m.age < .5 ? 'Waxing ' : 'Waning ') + (m.lit < .5 ? 'crescent' : 'gibbous');
}
// If it isn't up yet, the telescope shows it as it will look a couple of hours after it rises.
function viewTime() {
  const k = ins.tab + Math.floor(Date.now() / 6e4); if (ins.viewKey === k) return ins.view;
  const ms = Date.now(), at = TELE[ins.tab].at, up = fromHere(at(daysJ2000(ms)), daysJ2000(ms), skyPlace()).alt > -.0099, r = up ? null : nextCrossing(at, ms, skyPlace(), true);
  ins.viewKey = k; return ins.view = r ? r + 72e5 - ms : 0;
}
function drawEyepiece() {
  const ms = Date.now() + viewTime(), d = daysJ2000(ms), place = skyPlace(), p = TELE[ins.tab].at(d), sun = sunAt(d), here = fromHere(p, d, place), bright = Math.max(0, Math.min(1, fromHere(sun, d, place).alt / RAD / 12 + .5));
  const bg = rgb(mix([6, 9, 18], ins.tab === 'moon' ? [92, 138, 184] : [44, 70, 112], bright)), side = brightSide(p, sun), cx = IW / 2, cy = IH / 2, R0 = 138;
  ig.save(); ig.beginPath(); ig.arc(cx, cy, R0, 0, TAU); ig.clip(); ig.fillStyle = bg; ig.fillRect(0, 0, IW, IH);
  const R = rng(ins.tab.length * 77); for (let i = 0; i < 26; i++) { ig.globalAlpha = (1 - bright) * (.3 + .5 * R()); disc(cx - R0 + R() * R0 * 2, cy - R0 + R() * R0 * 2, .4 + R() * .7, '#e9e1cc'); } ig.globalAlpha = 1;
  const t = ins.t * .05; ig.translate(cx + Math.sin(t) * .5 + Math.sin(t * 2.7) * .3, cy + Math.cos(t * 1.3) * .5);        // the air shimmers a little
  ig.rotate(here.tip);                                       // turned the way it really hangs over this place
  if (ins.tab === 'moon') {
    const M = 104, g = ig.createRadialGradient(0, 0, 10, 0, 0, M); g.addColorStop(0, '#f4eedc'); g.addColorStop(.8, '#e4dbc4'); g.addColorStop(1, '#c4baa2'); disc(0, 0, M, g);
    ig.save(); ig.beginPath(); ig.arc(0, 0, M, 0, TAU); ig.clip();
    const blob = (lon, lat, s, col, a) => { const [x, y, z] = moonBump(lon, lat, M); if (z < .05) return; ig.save(); ig.translate(x, y); ig.rotate(Math.atan2(y, x)); ig.globalAlpha = a; ig.beginPath(); ig.ellipse(0, 0, Math.sin(s * RAD) * M * Math.max(.2, z), Math.sin(s * RAD) * M, 0, 0, TAU); ig.fillStyle = col; ig.fill(); ig.restore(); };
    for (const [lo, la, s] of MOON_SEAS) { blob(lo, la, s * 1.12, '#a49c8c', .35); blob(lo + 1, la - 1, s, '#8f8879', .5); }
    for (const [lo, la, s, rays] of MOON_CRATERS) {
      const [x, y] = moonBump(lo, la, M);
      if (rays) { ig.strokeStyle = 'rgba(255,252,240,.28)'; ig.lineWidth = 1.1; for (let i = 0; i < 9; i++) { const a = i * .7 + lo, l = s * (i % 3 ? 5 : 9); ig.beginPath(); ig.moveTo(x, y); ig.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ig.stroke(); } }
      blob(lo, la, s, '#cfc6b0', .9); blob(lo + .8, la - .8, s * .7, '#8a8272', .55); blob(lo, la, s * .16, '#fffaf0', .9);
    }
    const E = rng(12); for (let i = 0; i < 70; i++) { const lo = E() * 150 - 75, la = -8 - E() * 68; blob(lo, la, .7 + E() * 1.3, i % 2 ? '#b4ab96' : '#f2ecda', .5); }
    ig.restore(); shadeDark(M, p.lit, side, bg);
    if (bright < .4 && p.lit < .5) { ig.globalAlpha = .07; disc(0, 0, M, '#b8c4dc'); ig.globalAlpha = 1; }                  // earthshine
  } else if (ins.tab === 'venus') {
    const V = 13 + 26 * Math.min(1, .28 / p.dist), g = ig.createRadialGradient(0, 0, V * .5, 0, 0, V * 3); g.addColorStop(0, 'rgba(255,246,214,.35)'); g.addColorStop(1, 'rgba(255,246,214,0)'); disc(0, 0, V * 3, g);
    disc(0, 0, V, '#fff8e0'); shadeDark(V, p.lit, side, bg);
  } else if (ins.tab === 'jupiter') {
    const J = 17, k = 4.6, moons = jupiterMoons(d), up = [...moons].sort((a, b) => a.x - b.x).filter((m, i) => i % 2);   // names alternate above and below
    const moon = m => { const x = m.x * k * (Math.abs(m.x) < 1 ? J / k : 1), sx = Math.abs(m.x) < 3.7 ? Math.sign(m.x) * (Math.abs(x) + (Math.abs(m.x) >= 1 ? (3.7 - Math.abs(m.x)) * 4 : 0)) : x; disc(sx, 0, 2.3, '#f4ead0'); if (Math.abs(m.x) < 1.2) return; ig.save(); ig.translate(sx, 0); ig.rotate(-here.tip); label(m.name, 0, up.includes(m) ? -13 : 14, 'rgba(233,225,204,.8)', 10.5); ig.restore(); };
    for (const m of moons) if (!m.front && Math.abs(m.x) > 1) moon(m);
    ig.save(); ig.beginPath(); ig.ellipse(0, 0, J, J * .94, 0, 0, TAU); ig.clip(); ig.fillStyle = '#e6d2ae'; ig.fillRect(-J, -J, J * 2, J * 2);
    for (const [y, h, c] of [[-13, 4, '#b89a74'], [-7.5, 4.5, '#a8713e'], [3, 4.5, '#b07a4a'], [10, 3, '#c4a47c']]) { ig.fillStyle = c; ig.globalAlpha = .75; ig.fillRect(-J, y, J * 2, h); } ig.globalAlpha = 1;
    const s = ig.createRadialGradient(-3, -3, J * .5, 0, 0, J); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(40,20,5,.45)'); ig.fillStyle = s; ig.fillRect(-J, -J, J * 2, J * 2); ig.restore();
    for (const m of moons) if (m.front) moon(m);
  } else {
    const Q = 38, tilt = saturnTilt(p, d), sq = Math.max(.012, Math.abs(Math.sin(tilt))), nearLow = tilt > 0;
    const half = low => { ig.save(); ig.beginPath(); ig.rect(-110, low ? 0 : -110, 220, 110); ig.clip(); for (const [r, w, c] of [[2.14, .24, '#cdb98e'], [1.72, .42, '#ead8ac'], [1.36, .24, '#9a8a6c']]) { ig.beginPath(); ig.ellipse(0, 0, (r + w / 2) * Q, (r + w / 2) * Q * sq, 0, 0, TAU); ig.ellipse(0, 0, (r - w / 2) * Q, (r - w / 2) * Q * sq, 0, 0, TAU, true); ig.fillStyle = c; ig.fill(); } ig.restore(); };
    ig.rotate(-.08); half(!nearLow);
    ig.save(); ig.beginPath(); ig.ellipse(0, 0, Q, Q * .91, 0, 0, TAU); ig.clip(); const g = ig.createLinearGradient(0, -Q, 0, Q); for (const [o, c] of [[0, '#b89c6c'], [.25, '#e2cc98'], [.45, '#f0deb0'], [.6, '#d8be88'], [1, '#a88c5c']]) g.addColorStop(o, c); ig.fillStyle = g; ig.fillRect(-Q, -Q, Q * 2, Q * 2);
    const s = ig.createRadialGradient(-8, -6, Q * .5, 0, 0, Q); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(40,24,6,.5)'); ig.fillStyle = s; ig.fillRect(-Q, -Q, Q * 2, Q * 2); ig.restore();
    half(nearLow);
  }
  ig.restore();
  const v = ig.createRadialGradient(cx, cy, R0 * .75, cx, cy, R0); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); disc(cx, cy, R0, v);
  brassRing(cx, cy, R0 + 5, 12);
}
function sayTelescope() {
  const later = viewTime(), ms = Date.now(), d = daysJ2000(ms), place = skyPlace(), what = TELE[ins.tab], p = what.at(d), h = fromHere(p, d, place), sun = fromHere(sunAt(d), d, place), deg = Math.round(h.alt / RAD);
  let a = '';
  if (ins.tab === 'moon') a = `${moonName(p)}, ${Math.round(p.lit * 100)}% lit, ${Math.round(p.km / 1000)},000 km away.`;
  else if (ins.tab === 'venus') a = p.lit < .97 ? `Venus has phases, just like the moon: ${Math.round(p.lit * 100)}% of it is lit today.` : 'Venus, almost full, on the far side of the sun.';
  else if (ins.tab === 'jupiter') { const hid = jupiterMoons(daysJ2000(ms + later)).filter(m => Math.abs(m.x) < 1).map(m => m.name); a = `Jupiter and the four moons Galileo found, ${later ? 'as they\'ll look when it\'s up' : 'where they are right now'}.` + (hid.length ? ` ${hid.join(' and ')} ${hid.length > 1 ? 'are' : 'is'} hidden against it.` : ''); }
  else { const tl = Math.abs(saturnTilt(p, d) / RAD); a = tl < 3 ? 'Saturn, with its rings edge-on: they almost vanish.' : tl < 14 ? 'Saturn. Its rings are tipped only a little towards us these days.' : 'Saturn, with its rings tipped wide open.'; }
  const close = Math.acos(Math.max(-1, Math.min(1, Math.sin(p.dec) * Math.sin(sunAt(d).dec) + Math.cos(p.dec) * Math.cos(sunAt(d).dec) * Math.cos(p.ra - sunAt(d).ra)))) / RAD < 12;
  let b;
  if (h.alt > -.0099) { const s = nextCrossing(what.at, ms, place, false); b = `It's up now, ${deg > 65 ? 'almost overhead' : `in the ${bearing(h.az)}, ${deg < 12 ? 'low down' : deg > 40 ? 'high up' : 'halfway up'}`}${s ? `, until ${clockText(s)}` : ''}.` + (sun.alt > -.1 && ins.tab !== 'moon' ? ' The daylight hides it, though.' : ''); }
  else { const r = nextCrossing(what.at, ms, place, true); b = r ? `It rises at ${clockText(r)}, in the ${bearing(fromHere(what.at(daysJ2000(r)), daysJ2000(r), place).az)}.` : 'It stays below the horizon today.'; }
  if (close) b += ' It\'s too near the sun to see for now.';
  return `${a} ${b}`;
}
function howTelescope() {                                    // cut open, with the starlight running through it
  const y = 138, lens = 58, focus = 226, eye = 252, H = 38, t = (ins.t * .012) % 1;
  ig.fillStyle = '#17130f'; ig.fillRect(0, 0, IW, IH);
  ig.fillStyle = '#c9a45c'; ig.fillRect(52, y - 48, 150, 6); ig.fillRect(52, y + 42, 150, 6); ig.fillStyle = '#8a6a36'; ig.beginPath(); ig.moveTo(202, y - 48); ig.lineTo(222, y - 20); ig.lineTo(262, y - 20); ig.lineTo(262, y - 14); ig.lineTo(219, y - 14); ig.lineTo(199, y - 42); ig.fill(); ig.beginPath(); ig.moveTo(202, y + 48); ig.lineTo(222, y + 20); ig.lineTo(262, y + 20); ig.lineTo(262, y + 14); ig.lineTo(219, y + 14); ig.lineTo(199, y + 42); ig.fill();
  ig.fillStyle = 'rgba(255,240,200,.07)'; ig.fillRect(52, y - 42, 150, 84);
  const out = H * (eye - focus) / (focus - lens);
  for (const k of [-1, -.5, 0, .5, 1]) {
    const pts = [[0, y + k * H], [lens, y + k * H], [focus, y], [eye, y - k * out], [300, y - k * out]];
    ig.strokeStyle = 'rgba(255,226,150,.5)'; ig.lineWidth = 1.2; ig.beginPath(); pts.forEach(([a, b], i) => i ? ig.lineTo(a, b) : ig.moveTo(a, b)); ig.stroke();
    for (let n = 0; n < 5; n++) { const x = ((t + n / 5) % 1) * 300; for (let i = 0; i < 4; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) { const f = (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]); disc(x, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, 2, '#fff3c8'); break; } }
  }
  ig.fillStyle = 'rgba(170,205,235,.55)'; ig.strokeStyle = '#d8ecff'; ig.lineWidth = 1;
  for (const [x, h, w] of [[lens, 41, 7], [eye, 13, 5]]) { ig.beginPath(); ig.moveTo(x, y - h); ig.quadraticCurveTo(x + w * 2, y, x, y + h); ig.quadraticCurveTo(x - w * 2, y, x, y - h); ig.fill(); ig.stroke(); }
  ig.strokeStyle = '#e9dcbc'; ig.lineWidth = 1.6; ig.beginPath(); ig.moveTo(316, y - 11); ig.quadraticCurveTo(296, y, 316, y + 11); ig.stroke(); disc(308, y, 4, '#6a4630'); disc(307, y, 1.8, '#120d0d');
  label('starlight', 22, y - 54); label('the big lens', 64, y + 66); label('where the picture forms', 214, y - 66); ig.strokeStyle = 'rgba(217,201,162,.5)'; ig.lineWidth = .7; ig.beginPath(); ig.moveTo(focus, y - 58); ig.lineTo(focus, y - 4); ig.stroke(); label('the eyepiece', 252, y + 38); label('you', 308, y + 24);
  // the clock drive, below
  const a = ins.t * .01; gear(ig, 92, 248, 26, 24, a, '#c9a45c', 5); gear(ig, 128.5, 248, 11, 10, -a * 2.4 + .3, '#a8834a', 3); gear(ig, 150, 248, 10, 9, a * 2.7, '#d6b06a', 3); label('the clock drive turns it with the sky', 236, 248, '#d9c9a2', 11);
}

// ---------- the orrery ----------
const PLANETS = [['mercury', 'Mercury', 30, 3.4, '#a8a8b0'], ['venus', 'Venus', 45, 5, '#e8d08a'], ['earth', 'Earth', 63, 5.4, '#5a92c8'], ['mars', 'Mars', 82, 4.2, '#c8603e'], ['jupiter', 'Jupiter', 107, 9.5, '#d8b482'], ['saturn', 'Saturn', 134, 7.6, '#e2cc94']];
function drawOrreryClose() {
  const ms = insNow(), d = daysJ2000(ms), cx = IW / 2, cy = IH / 2;
  const w = ig.createRadialGradient(cx, cy, 20, cx, cy, 210); w.addColorStop(0, '#3a2a22'); w.addColorStop(1, '#17100c'); ig.fillStyle = w; ig.fillRect(0, 0, IW, IH);
  for (const [, , r] of PLANETS) ring(cx, cy, r, 1, 'rgba(201,164,92,.38)');
  brassRing(cx, cy, 146, 5); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; ig.strokeStyle = '#8a6a36'; ig.lineWidth = .8; ig.beginPath(); ig.moveTo(cx + Math.cos(a) * 143, cy + Math.sin(a) * 143); ig.lineTo(cx + Math.cos(a) * (i % 6 ? 140 : 136), cy + Math.sin(a) * (i % 6 ? 140 : 136)); ig.stroke(); }
  gear(ig, cx, cy, 20, 26, -d / 365.25 * TAU, '#8a6a36', 5);
  for (const [id, name, r, s, col] of [...PLANETS].reverse()) {
    const [x, y] = helio(id, d), a = -Math.atan2(y, x), px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;      // seen from above the north: they go anticlockwise
    ig.lineCap = 'round'; ig.strokeStyle = '#6a4e26'; ig.lineWidth = 3; ig.beginPath(); ig.moveTo(cx, cy); ig.lineTo(px, py); ig.stroke(); ig.strokeStyle = '#c9a45c'; ig.lineWidth = 1.5; ig.stroke();
    if (id === 'saturn') { ig.save(); ig.translate(px, py); ig.rotate(-.4); ig.strokeStyle = '#c4a870'; ig.lineWidth = 2.4; ig.beginPath(); ig.ellipse(0, 0, 14, 4.5, 0, 0, TAU); ig.stroke(); ig.restore(); }
    disc(px + 1, py + 2, s, 'rgba(0,0,0,.4)'); disc(px, py, s, col); disc(px - s * .3, py - s * .35, s * .32, 'rgba(255,255,255,.45)');
    if (id === 'jupiter') { ig.save(); ig.beginPath(); ig.arc(px, py, s, 0, TAU); ig.clip(); ig.fillStyle = 'rgba(150,90,50,.5)'; ig.fillRect(px - s, py - 4, s * 2, 2.6); ig.fillRect(px - s, py + 2, s * 2, 2.6); ig.restore(); }
    if (id === 'earth') { const m = moonAt(d), b = -m.lon, mx = px + Math.cos(b) * 10.5, my = py + Math.sin(b) * 10.5; ring(px, py, 10.5, .6, 'rgba(230,220,190,.45)'); disc(mx, my, 1.8, '#ece4d0'); }
    label(name, px, py + (id === 'earth' ? 18 : s + 9), 'rgba(233,220,188,.9)', 11);
  }
  const s = ig.createRadialGradient(cx, cy, 2, cx, cy, 26); s.addColorStop(0, 'rgba(255,220,130,.9)'); s.addColorStop(.4, 'rgba(255,190,80,.35)'); s.addColorStop(1, 'rgba(255,180,60,0)'); disc(cx, cy, 26, s);
  const g = ig.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 11); g.addColorStop(0, '#fff6d6'); g.addColorStop(1, '#e8a83a'); disc(cx, cy, 11, g);
}
function sayOrrery() {
  const ms = insNow(), away = Math.round(ins.off / 864e5);
  return away ? `${dateText(ms)}: this is where the planets ${away > 0 ? 'will be' : 'were'}. Earth ${away > 0 ? 'goes' : 'went'} round ${Math.abs(away / 365.25).toFixed(1)} times ${away > 0 ? 'to get there' : 'since'}.` : `${dateText(ms)}: the planets, just where they are today. Drag round the dial to wind time on or back.`;
}
function howOrrery() {
  ig.fillStyle = '#17130f'; ig.fillRect(0, 0, IW, IH);
  // one shaft of gears turned by the handle; each meets a gear on a planet's own sleeve. Sizes set the speed, in Earth years: .24, 1, 1.88
  const base = ins.t * .02, sx = 108, px = 206;
  const rows = [['Mercury', .2408, 62, '#a8a8b0', 'four times a year'], ['Earth', 1, 150, '#5a92c8', 'once a year'], ['Mars', 1.8808, 238, '#c8603e', 'once in two years']];
  ig.strokeStyle = 'rgba(201,164,92,.35)'; ig.lineWidth = 5; ig.beginPath(); ig.moveTo(sx, 20); ig.lineTo(sx, 282); ig.moveTo(px - 20, 20); ig.stroke();
  for (const [name, yr, y, col, how] of rows) {
    const sum = 78, r1 = sum / (1 + yr), r2 = sum - r1, n1 = Math.round(48 / (1 + yr)), n2 = 48 - n1, x2 = sx + sum;
    gear(ig, sx, y, r1 * .55, n1, base, '#a8834a', 4); gear(ig, sx + sum * .55, y, r2 * .55, n2, -base * n1 / n2 + (n2 % 2 ? 0 : Math.PI / n2), '#d6b06a', 4);
    const a = base * n1 / n2, gx = sx + sum * .55; ig.strokeStyle = '#e8d6a0'; ig.lineWidth = 1.6; ig.beginPath(); ig.moveTo(gx, y); ig.lineTo(gx + Math.cos(-a) * 38, y + Math.sin(-a) * 38); ig.stroke(); disc(gx + Math.cos(-a) * 38, y + Math.sin(-a) * 38, 5, col);
    label(name, 206, y - 8, '#efe3c8', 14, 'left'); label(how, 206, y + 9, '#c9b88e', 11.5, 'left');
  }
  ig.save(); ig.translate(34, 150); const c = Math.cos(base); ig.strokeStyle = '#8a6a36'; ig.lineWidth = 4; ig.beginPath(); ig.moveTo(0, 0); ig.lineTo(0, c * 24); ig.stroke(); ig.lineWidth = 3; ig.beginPath(); ig.moveTo(0, 0); ig.lineTo(sx - 34 - 10, 0); ig.stroke(); disc(0, c * 24, 6, '#5a3824'); ig.restore(); label('the handle', 36, 194);
}

// ---------- the star chart (a planisphere) ----------
function chartSpot(h, cx, cy, R) { const r = (Math.PI / 2 - h.alt) / (Math.PI / 2) * R; return [cx - Math.sin(h.az) * r, cy - Math.cos(h.az) * r]; }   // straight up in the middle, the horizon at the rim, north at the top and east on the left
function drawChartClose() {
  const ms = insNow(), d = daysJ2000(ms), place = skyPlace(), cx = IW / 2, cy = IH / 2, R = 128, seen = {}, sun = sunAt(d), hs = fromHere(sun, d, place), day = Math.max(0, Math.min(1, (hs.alt / RAD + 14) / 16));
  ig.fillStyle = '#2a1c14'; ig.fillRect(0, 0, IW, IH); disc(cx, cy, 147, '#d9c9a2'); brassRing(cx, cy, 145, 5); ring(cx, cy, R + 1, 1.5, '#8a6a36');
  for (const [n, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) label(n, cx - Math.sin(a * RAD) * 135.5, cy - Math.cos(a * RAD) * 135.5, '#4a2f1c', 14);
  ig.save(); ig.beginPath(); ig.arc(cx, cy, R, 0, TAU); ig.clip();
  const g = ig.createRadialGradient(cx, cy, 10, cx, cy, R); g.addColorStop(0, rgb(mix([14, 20, 44], [74, 104, 150], day))); g.addColorStop(1, rgb(mix([32, 42, 78], [126, 146, 176], day))); ig.fillStyle = g; ig.fillRect(0, 0, IW, IH);
  const fade = 1 - day * .55;
  for (const [ra, dec, s] of [[5.39, -69.76, 9], [.877, -72.8, 5]]) { const h = fromHere({ ra: ra * 15 * RAD, dec: dec * RAD }, d, place); if (h.alt > 0) { const [x, y] = chartSpot(h, cx, cy, R), m = ig.createRadialGradient(x, y, 0, x, y, s); m.addColorStop(0, `rgba(215,220,240,${.4 * fade})`); m.addColorStop(1, 'rgba(215,220,240,0)'); disc(x, y, s, m); } }   // the Magellanic Clouds
  for (const id in STARS) { const [ra, dec] = STARS[id], h = fromHere({ ra: ra * 15 * RAD, dec: dec * RAD }, d, place); seen[id] = { h, at: chartSpot(h, cx, cy, R) }; }
  ig.strokeStyle = `rgba(201,176,116,${.55 * fade})`; ig.lineWidth = .8;
  for (const [, , lines] of FIGURES) for (const l of lines) { const ids = l.split(' '); for (let i = 1; i < ids.length; i++) { const a = seen[ids[i - 1]], b = seen[ids[i]]; if (a.h.alt < -.06 || b.h.alt < -.06) continue; ig.beginPath(); ig.moveTo(...a.at); ig.lineTo(...b.at); ig.stroke(); } }
  for (const id in STARS) { const s = seen[id]; if (s.h.alt < 0) continue; const m = STARS[id][2], tw = 1 + .12 * Math.sin(ins.t * .08 + STARS[id][0] * 40); ig.globalAlpha = Math.max(.35, 1 - m * .12) * fade; disc(...s.at, Math.max(.7, 2.7 - m * .62) * tw, '#fff6e0'); }
  { const h = fromHere({ ra: 3.791 * 15 * RAD, dec: 24.11 * RAD }, d, place); if (h.alt > 0) { const [x, y] = chartSpot(h, cx, cy, R); for (const [a, b] of [[0, 0], [2, 1], [-2, 1], [1, -2], [-1, 2.4], [3, -1]]) disc(x + a, y + b, .7, '#dce6ff'); } }   // the Pleiades
  ig.globalAlpha = 1;
  const taken = []; for (const id in STARS) if (seen[id].h.alt > 0 && STARS[id][2] < 2.3) taken.push([...seen[id].at, 2]);
  const put = (text, x, y, col, size, beside) => {       // names step aside for each other
    ig.font = `italic ${size}px "EB Garamond",Georgia,serif`; const w = ig.measureText(text).width / 2 + 2;
    const near = [[0, 10], [0, -10]], sides = [[w + 6, 0], [-w - 6, 0]], far = [[w + 14, 8], [-w - 14, 8], [w + 14, -8], [-w - 14, -8], [0, 19], [0, -19]];
    for (const [dx, dy] of beside ? [...sides, ...far, ...near] : [...near, ...sides, ...far]) {
      const a = x + dx, b = y + dy; if (Math.hypot(Math.abs(a - cx) + w, b - cy) > R - 3 || taken.some(q => Math.abs(q[0] - a) < q[2] + w && Math.abs(q[1] - b) < (q[2] === 2 ? 6 : 10))) continue;
      taken.push([a, b, w]); label(text, a, b, col, size); return;
    }
  };
  const wander = [['Moon', moonAt(d)], ['Sun', sun], ...['venus', 'jupiter', 'saturn', 'mars', 'mercury'].map(n => [n[0].toUpperCase() + n.slice(1), planetAt(n, d)])].map(([n, p]) => [n, p, fromHere(p, d, place)]).filter(o => o[2].alt > 0);
  for (const [n, p, h] of wander) {
    const [x, y] = chartSpot(h, cx, cy, R); taken.push([x, y, 5]);
    if (n === 'Moon') { disc(x, y, 9, 'rgba(240,232,208,.2)'); disc(x, y, 5.5, '#f1e6c8'); ig.save(); ig.translate(x, y); const [ux, uy] = chartSpot(fromHere({ ra: p.ra, dec: p.dec + .02 }, d, place), cx, cy, R); ig.rotate(Math.atan2(ux - x, -(uy - y))); shadeDark(5.5, p.lit, brightSide(p, sun), '#1a2342'); ig.restore(); }
    else if (n === 'Sun') { disc(x, y, 13, 'rgba(255,226,150,.35)'); disc(x, y, 6.5, '#ffe7a0'); }
    else disc(x, y, n === 'Venus' || n === 'Jupiter' ? 3.2 : 2.5, n === 'Mars' ? '#ff9a70' : '#ffe2a0');
  }
  for (const [n, , h] of wander) put(n, ...chartSpot(h, cx, cy, R), '#ffe2a0', 12);
  for (const [name, by] of FIGURES) if (by && seen[by].h.alt > .12) put(name, ...seen[by].at, `rgba(214,190,130,${fade})`, 11.5, true);
  for (const id in STARS) if (STARS[id][3] && seen[id].h.alt > .08) put(STARS[id][3], ...seen[id].at, `rgba(233,238,255,${.85 * fade})`, 10);
  ig.restore();
}
function sayChart() {
  const ms = insNow(), d = daysJ2000(ms), place = skyPlace(), night = fromHere(sunAt(d), d, place).alt / RAD, when = Math.abs(ins.off) < 6e4 ? 'right now' : `on ${new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} at ${clockText(ms)}`;
  return `The sky over ${place.name === 'Rosario' ? 'Rosario' : 'you'} ${when}${night > -6 ? ', stars and all, if the sun would only dim' : ''}. Hold it overhead, with S towards the south. Drag round the edge to turn the night.`;
}
function howChart() {
  const a = -ins.t * .006, cx = 104, cy = 150, R = 86;
  ig.fillStyle = '#17130f'; ig.fillRect(0, 0, IW, IH);
  disc(cx, cy, R, '#1c2748'); const r = rng(8); for (let i = 0; i < 60; i++) { const q = Math.sqrt(r()) * R * .95, b = r() * TAU + a; disc(cx + Math.cos(b) * q, cy + Math.sin(b) * q, .6 + r() * 1.3, '#efe6cc'); }
  ig.fillStyle = 'rgba(217,201,162,.86)'; ig.beginPath(); ig.arc(cx, cy, R, 0, TAU); ig.ellipse(cx, cy + 24, 60, 50, 0, 0, TAU, true); ig.fill(); ring(cx, cy, R + 2, 4, '#b8914f'); ig.beginPath(); ig.ellipse(cx, cy + 24, 60, 50, 0, 0, TAU); ig.lineWidth = 1.6; ig.strokeStyle = '#8a6a36'; ig.stroke(); disc(cx, cy, 3.4, '#c9a45c');
  label('your horizon', cx, cy - 42, '#4a2f1c', 12); label('stars that', cx, cy + 102, '#d9c9a2'); label('are up now', cx, cy + 114, '#d9c9a2');
  const ex = 256, ey = 150, sp = ins.t * .006; disc(ex, ey, 30, '#3f6f9e'); ig.save(); ig.beginPath(); ig.arc(ex, ey, 30, 0, TAU); ig.clip(); for (let i = 0; i < 4; i++) { const o = ((sp * 14 + i * 34) % 136) - 68; ig.fillStyle = '#6f8f5a'; ig.beginPath(); ig.ellipse(ex + o, ey - 8 + i % 2 * 16, 11, 9, .3, 0, TAU); ig.fill(); } ig.restore();
  ig.strokeStyle = 'rgba(233,220,188,.7)'; ig.lineWidth = 1; ig.beginPath(); ig.moveTo(ex, ey - 42); ig.lineTo(ex, ey - 30); ig.moveTo(ex, ey + 30); ig.lineTo(ex, ey + 42); ig.stroke();
  ig.beginPath(); ig.ellipse(ex, ey, 44, 11, 0, .3, 2.6); ig.stroke(); ig.beginPath(); ig.moveTo(ex + 42, ey + 3); ig.lineTo(ex + 36, ey + 9.5); ig.lineTo(ex + 45, ey + 10); ig.closePath(); ig.fillStyle = 'rgba(233,220,188,.8)'; ig.fill(); label('it\'s really us turning', ex, ey + 62, '#d9c9a2');
}

const INSTRUMENTS = {
  telescope: { name: 'The great telescope', draw: drawEyepiece, say: sayTelescope, how: howTelescope,
    about: 'The big lens gathers far more starlight than your eye can and bends it to a point. The little eyepiece works as a magnifying glass on the tiny picture that forms there. Meanwhile the gears in the pier turn the whole tube once a day, so the stars stay still in view.' },
  orrery: { name: 'The orrery', draw: drawOrreryClose, say: sayOrrery, how: howOrrery, wind: a => -a / TAU * 365.25 * 864e5, speed: 6 * 36e5, back: 'Today',
    about: 'One handle turns everything. Each planet rides on its own gear, cut to a different size, so a single turn moves Mercury a long way and Mars only a little, just as in the sky. The sizes of the paths are squeezed to fit on a table.' },
  chart: { name: 'The star chart', draw: drawChartClose, say: sayChart, how: howChart, wind: a => (skyPlace().lat < 0 ? 1 : -1) * a / TAU * 86164e3, speed: 6e4, back: 'Now',
    about: 'A disc with every star on it turns behind a window shaped like your horizon. Whatever shows in the window is up tonight. One full turn is a day, and a little extra each night is why Orion belongs to summer here and the Scorpion to winter.' },
};

// ---------- the panel ----------
function openInstrument(id) {
  hideToast(); seenHint('tap_' + curRoom()); Object.assign(ins, { id, how: false, off: 0, run: false, drag: null, t: 0, dt: 0, wet: -999 }); if (INSTRUMENTS[id].open) INSTRUMENTS[id].open();
  if (id === 'telescope') { const d = daysJ2000(Date.now()), place = skyPlace(), up = Object.keys(TELE).filter(k => fromHere(TELE[k].at(d), d, place).alt > .1); ins.tab = up[0] || 'moon'; }   // start on something that's up
  document.getElementById('insTitle').textContent = INSTRUMENTS[id].name;
  renderInstrument(); insEl.classList.add('open'); insEl.setAttribute('aria-hidden', 'false'); clink(); refocus();
  requestAnimationFrame(instrumentFrame);
}
function closeInstrument() { ins.id = null; insEl.classList.remove('open'); insEl.setAttribute('aria-hidden', 'true'); }
function refocus() { if (ins.id !== 'telescope') return; insCv.classList.remove('focus'); void insCv.offsetWidth; insCv.classList.add('focus'); }
function renderInstrument() {
  const I = INSTRUMENTS[ins.id], tabs = document.getElementById('insTabs'), page = document.getElementById('insPage'), how = document.getElementById('insHow'), b = (act, text, on) => `<button data-act="${act}" class="${on ? 'sel' : ''}"${on == null ? '' : ` aria-pressed="${!!on}"`}>${text}</button>`;
  tabs.innerHTML = (ins.how ? '' : I.buttons ? I.buttons(b, ins.id) : ins.id === 'telescope' ? Object.entries(TELE).map(([k, v]) => b('tab:' + k, v.name, k === ins.tab)).join('') : b('run', ins.run ? 'Pause' : 'Let it run') + b('back', I.back)) + '';
  tabs.hidden = !tabs.innerHTML; how.hidden = !I.how; how.textContent = ins.how ? 'Back to the view' : 'How it works';
  insCv.setAttribute('aria-label', ins.how ? `How ${I.name.toLowerCase()} works` : I.name); insCv.classList.toggle('winds', !!(I.wind || I.wind2) && !ins.how);
  page.hidden = !I.page; insCv.hidden = !!I.page; document.getElementById('insSay').hidden = !!I.page;
  if (I.page) { const p = I.page(ins.id); page.lang = p.es ? 'es' : 'en'; page.innerHTML = '<h3></h3><p class="by"></p><p class="txt"></p><p class="num"></p>'; const [h, by, tx, num] = page.children; h.textContent = p.title.replace(/'/g, '’'); by.textContent = p.by || ''; tx.textContent = p.text.replace(/'/g, '’'); tx.classList.toggle('verse', !!p.by); num.textContent = p.of > 1 ? `${p.n} of ${p.of}` : ''; page.scrollTop = 0; }
  else sayInstrument();
}
function sayInstrument() { const I = INSTRUMENTS[ins.id], el = document.getElementById('insSay'), s = ins.how ? I.about : I.say(); if (el.textContent !== s) el.textContent = s; }
let insLast = 0;
function instrumentFrame(now) {
  if (!ins.id || INSTRUMENTS[ins.id].page) return;
  const dt = Math.min(50, now - insLast) / (1000 / 60); insLast = now; ins.t += dt; ins.dt = dt;
  if (ins.run && !ins.how && !ins.drag) ins.off += INSTRUMENTS[ins.id].speed * dt;
  const k = Math.min(3, window.devicePixelRatio || 1); if (insCv.width !== IW * k) { insCv.width = IW * k; insCv.height = IH * k; }
  ig.setTransform(k, 0, 0, k, 0, 0); ig.clearRect(0, 0, IW, IH); ig.globalAlpha = 1;
  INSTRUMENTS[ins.id][ins.how ? 'how' : 'draw']();
  if (now - ins.said > (ins.id === 'telescope' ? 2000 : 150)) { ins.said = now; sayInstrument(); }
  requestAnimationFrame(instrumentFrame);
}
document.getElementById('closeInstrument').addEventListener('click', closeInstrument);
insEl.addEventListener('click', e => {
  if (e.target === insEl) return closeInstrument();
  const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
  const own = INSTRUMENTS[ins.id].act; if (own && act !== 'how') { own(act, ins.id); return renderInstrument(); }
  if (act === 'how') ins.how = !ins.how; else if (act === 'run') ins.run = !ins.run; else if (act === 'back') { ins.off = 0; ins.run = false; } else { ins.tab = act.slice(4); refocus(); }
  renderInstrument();
});
const insAngle = e => { const r = insCv.getBoundingClientRect(), [x, y] = INSTRUMENTS[ins.id].dial || [IW / 2, IH / 2]; return Math.atan2(e.clientY - r.top - r.height * y / IH, e.clientX - r.left - r.width * x / IW); };
insCv.addEventListener('pointerdown', e => { if (!ins.id || ins.how || !(INSTRUMENTS[ins.id].wind || INSTRUMENTS[ins.id].wind2)) return; try { insCv.setPointerCapture(e.pointerId); } catch (err) {} ins.drag = { a: insAngle(e) }; });
insCv.addEventListener('pointermove', e => {
  if (!ins.drag || !ins.id) return; let a = insAngle(e), da = a - ins.drag.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
  ins.drag.a = a; if (INSTRUMENTS[ins.id].wind2) return INSTRUMENTS[ins.id].wind2(da);
  ins.off += INSTRUMENTS[ins.id].wind(da); const lim = 100 * 365.25 * 864e5; ins.off = Math.max(-lim, Math.min(lim, ins.off));
});
for (const n of ['pointerup', 'pointercancel']) insCv.addEventListener(n, () => { ins.drag = null; });

// ---------- in the room ----------
const CHART_AT = { x: 94, y: 388, r: 34 };
function drawWallChart() {                                 // the round star chart on the left wall; its disc follows the real sky
  const { x, y, r } = CHART_AT, a = starTime(daysJ2000(Date.now()), skyPlace().lon) * (homeSouth() ? 1 : -1), R = rng(55);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, r + 4, 0, TAU); ctx.fill();
  ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.fill(); ctx.fillStyle = '#d9c9a2'; ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#26345e'; ctx.beginPath(); ctx.arc(x, y, r - 4, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,43,.8)'; ctx.lineWidth = .7; for (let i = 0; i < 24; i++) { const b = i / 24 * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * (r - 3), y + Math.sin(b) * (r - 3)); ctx.lineTo(x + Math.cos(b) * (r + (i % 6 ? -1 : 1)), y + Math.sin(b) * (r + (i % 6 ? -1 : 1))); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const pts = []; for (let i = 0; i < 26; i++) { const q = Math.sqrt(R()) * (r - 6), b = R() * TAU; pts.push([Math.cos(b) * q, Math.sin(b) * q]); ctx.fillStyle = '#f0e2b8'; ctx.beginPath(); ctx.arc(...pts[i], .5 + R() * .8, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(232,199,122,.5)'; ctx.lineWidth = .5; ctx.beginPath(); for (const [i, j] of [[0, 1], [4, 5], [8, 9], [12, 13]]) { ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); } ctx.stroke(); ctx.restore();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y + 5, r - 11, r - 14, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, TAU); ctx.fill();
}
function drawClockDrive() {                                // the gears in the telescope's pier, ticking round
  ctx.fillStyle = '#2a241c'; ctx.beginPath(); ctx.roundRect(184, 440, 32, 48, 3); ctx.fill(); ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.4; ctx.stroke();
  const tk = Math.floor(T / 30), e = Math.min(1, T % 30 / 6), a = (tk + e) * TAU / 40;
  gear(ctx, 197, 456, 10, 16, a, '#c9a45c'); gear(ctx, 208, 467, 5.6, 9, -a * 16 / 9 + .2, '#a8834a'); const sw = Math.sin(T * PI / 30) * .3;
  ctx.save(); ctx.translate(200, 468); ctx.rotate(sw); ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke(); ctx.fillStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(0, 13, 2.8, 0, TAU); ctx.fill(); ctx.restore();
}
function instrumentAt(p) {
  if (Math.hypot(p.x - CHART_AT.x, p.y - CHART_AT.y) < CHART_AT.r + 6) return 'chart';
  if (p.x > 264 && p.x < 356 && p.y > 484 && p.y < 546) return 'orrery';
  if (distSeg(p.x, p.y, 177, 459, 251, 280) < 18 || (p.x > 174 && p.x < 226 && p.y > 404 && p.y < 520)) return 'telescope';
  return null;
}
function instrumentTap(p) {                                // a tap that didn't sweep anything away
  const room = curRoom(); if (roomPan || cine || isAsleep(room)) return;
  const id = room === 'observatory' ? instrumentAt(p) : (CURIOS[room] || []).find(([, hit, , there]) => hit(p) && (!there || there()))?.[0]; if (!id) return;
  if (SURPRISES[id]) { seenHint('tap_' + room); return SURPRISES[id](); }
  setTimeout(() => openInstrument(id), 80);   // a beat, so the same tap can't close it again
}
let insRoomT = 0, insRoom = '';
function drawGlints() {                                    // a glint on each thing worth tapping: often until one has been tried in that room, then now and then
  const room = curRoom(); if (roomPan || room !== insRoom) { insRoomT = 0; insRoom = room; return; }
  const seen = hints['tap_' + room], sky = room === 'observatory', note = sky ? 'instrumentsNote' : 'curiosNote';
  if (++insRoomT > 420 && !seen && !hints[note] && !ptr.down && !cine && hints.swipe && !toastEl.classList.contains('show') && !document.querySelector('.sheet.open')) { seenHint(note); toast(sky ? 'The telescope, the orrery and the round star chart all work. Tap one to look closer.' : 'Some things in the house can be looked at more closely. When something glints, tap it.'); }
  const spots = sky ? [[251, 280], [310, 500], [76, 366]] : (CURIOS[room] || []).filter(c => !c[3] || c[3]()).map(c => c[2]), per = seen ? 1500 : Math.max(240, spots.length * 70);
  spots.forEach(([x, y], i) => { const p = ((T + i * per / spots.length) % per) / 46; if (p < 1) star(x, y, 7 * Math.sin(p * PI), '#fff0c4'); });
}
