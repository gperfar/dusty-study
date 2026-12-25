'use strict';
// The Dusty Study: how each cleaning tool and sweep looks and moves, in the hand and as little pictures in the shop.
// Scripts share one global scope and load in order (see index.html).

// ---------- the six tools; g: where to draw, (x, y): the business end, rs: how wide the sweep is (1 to 1.5), t: time ----------
function drawToolHead(g, level, x, y, rs, t, jig = 0) {
  if (level >= 4) return drawVacuumHead(g, level, x, y, t, jig);
  const line = (x0, y0, x1, y1, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  g.lineCap = 'round';
  line(x + 8, y + 10, x + 34, y + 48, 4.5, ['#6a4a30', '#3a2418', '#8a5a3a', '#c9a45c'][level]);
  if (level === 3) {                                     // gilded, with rings and a tassel
    line(x + 9, y + 10, x + 34, y + 47, 1.2, '#f4e2ae'); for (const k of [.3, .6, .9]) line(x + 6 + 26 * k, y + 12 + 38 * k, x + 11 + 26 * k, y + 8.5 + 38 * k, 1.6, '#8a6a36');
    const sw = Math.sin(t * .09) * 4; g.strokeStyle = '#8a2a4e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 34, y + 48); g.quadraticCurveTo(x + 36 + sw, y + 54, x + 34 + sw, y + 58); g.stroke(); line(x + 34 + sw, y + 58, x + 34 + sw * 1.3, y + 64, 3.4, '#a83a62');
  } else if (level === 1) line(x + 24, y + 33, x + 27, y + 37.5, 5.4, '#b8914f');
  line(x + 7, y + 9, x + 10, y + 13, level ? 5.5 : 4.5, level ? '#b8914f' : '#4a3020');
  g.save(); g.translate(x + jig, y); g.scale(rs, rs);
  if (level === 0) {                                     // a plain, slightly scruffy feather duster
    const cols = ['#2a2224', '#4a3c3f', '#3a2f31', '#5e4e50'];
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + Math.sin(t * .2 + i) * .08, l = 10 + (i * 7 % 4); g.fillStyle = cols[i % 4]; g.beginPath(); g.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, l, 3.2, a, 0, PI * 2); g.fill(); }
  } else if (level === 1) {                              // long ostrich plumes whose tips curl over and sway
    for (let i = 0; i < 15; i++) {
      const a = i / 15 * PI * 2 + Math.sin(t * .07 + i * 1.7) * .13, c = .55 + Math.sin(t * .09 + i) * .15; g.save(); g.rotate(a);
      g.fillStyle = ['#7a675c', '#5a4a42', '#94806f'][i % 3]; g.beginPath(); g.moveTo(2, 0); g.bezierCurveTo(9, -5.5, 18, -5, 20.5, 5 * c); g.bezierCurveTo(16, 1.5, 9, 4.5, 2, 0); g.fill();
      g.strokeStyle = 'rgba(226,208,186,.55)'; g.lineWidth = .6; g.beginPath(); g.moveTo(3, 0); g.quadraticCurveTo(13, -2.4, 19.5, 4 * c); g.stroke(); g.restore();
    }
  } else if (level === 2) {                              // a soft cloud of lambswool that squashes and puffs
    const br = 1 + Math.sin(t * .1) * .04; for (const [n, r, s, c] of [[11, 12.5, 6, '#bfb296'], [9, 9.5, 6.4, '#d8cdb6'], [6, 5, 6.4, '#ece4d2']]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + r; g.fillStyle = c; g.beginPath(); g.arc(Math.cos(a) * r * br, Math.sin(a) * r / br - (13 - r) * .16, s, 0, PI * 2); g.fill(); }
    g.strokeStyle = 'rgba(150,134,104,.5)'; g.lineWidth = .7; for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 4 + i * 1.7; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2.6, a, a + 3.6); g.stroke(); }
  } else {                                               // the Grand Duster: plum plumes with golden eyes, in two layers
    for (const [n, L, c1, c2] of [[14, 21, '#4a1f3a', '#6a2c52'], [9, 14, '#7e3a62', '#96507a']]) for (let i = 0; i < n; i++) {
      const a = i / n * PI * 2 + L + Math.sin(t * .1 + i * 1.3) * .07; g.save(); g.rotate(a); g.fillStyle = i % 2 ? c1 : c2; g.beginPath(); g.moveTo(1, 0); g.bezierCurveTo(L * .4, -5, L * .85, -4.4, L, 0); g.bezierCurveTo(L * .85, 4.4, L * .4, 5, 1, 0); g.fill();
      if (n === 14) { g.fillStyle = '#d6b06a'; g.beginPath(); g.ellipse(L - 4, 0, 2.7, 1.9, 0, 0, PI * 2); g.fill(); g.fillStyle = '#23305a'; g.beginPath(); g.arc(L - 3.8, 0, 1.05, 0, PI * 2); g.fill(); } g.restore();
    }
  }
  g.restore();
  g.fillStyle = ['#1e1819', '#2c211c', '#a8987a', '#c9a45c'][level]; g.beginPath(); g.arc(x + jig, y, level === 2 ? 3 : 5, 0, PI * 2); g.fill();
}
function drawVacuumHead(g, level, x, y, t, jig) {
  const steam = level >= 5, metal = steam ? '#b8734a' : '#c9a45c', dark = steam ? '#7a4628' : '#8a6a36', shine = steam ? '#e0a27a' : '#ecd08a';
  const th = -.6, nx = x + jig + 20 * Math.sin(-th), ny = y + 20 * Math.cos(th);
  g.lineCap = 'round'; g.strokeStyle = steam ? '#3a231c' : '#231b1b'; g.lineWidth = 8;                      // the hose
  g.beginPath(); g.moveTo(nx, ny); g.bezierCurveTo(nx + 18, ny + 40, nx + 70, ny + 30, nx + 90, ny + 140); g.stroke();
  g.strokeStyle = steam ? 'rgba(224,162,122,.35)' : 'rgba(255,255,255,.1)'; g.setLineDash([1.5, 3]); g.lineDashOffset = t * .25; g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;   // its ribs ripple as it draws
  g.save(); g.translate(x + jig, y); g.rotate(th);
  const w = steam ? 13 : 11; g.beginPath(); g.moveTo(-w, 0); g.lineTo(w, 0); g.lineTo(4.5, 21); g.lineTo(-4.5, 21); g.closePath(); g.fillStyle = metal; g.fill();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-7, 2, 2.5, 16); g.fillStyle = dark; g.fillRect(-6, 13, 12, 3);
  if (steam) {                                           // rivets, and a pressure gauge with a jumpy needle
    g.fillStyle = shine; for (const rx of [-9, 9]) { g.beginPath(); g.arc(rx * .9, 5, .9, 0, PI * 2); g.fill(); }
    g.fillStyle = '#efe5cc'; g.beginPath(); g.arc(0, 8, 4.4, 0, PI * 2); g.fill(); g.strokeStyle = '#d6b06a'; g.lineWidth = 1.2; g.stroke(); const a = -.9 + Math.sin(t * .13) * .3 + Math.sin(t * .9) * .12; g.strokeStyle = '#8a2a2e'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, 8); g.lineTo(Math.cos(a) * 3.4, 8 + Math.sin(a) * 3.4); g.stroke();
  }
  g.fillStyle = '#120d0d'; g.beginPath(); g.ellipse(0, 0, w, 3.8, 0, 0, PI * 2); g.fill();
  if (!steam) { g.save(); g.scale(1, .34); g.rotate(t * .35); g.fillStyle = '#6a5228'; for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.ellipse(5, 0, 4.4, 1.7, .5, 0, PI * 2); g.fill(); } g.restore(); }   // the little brass fan
  else { g.fillStyle = `rgba(255,140,60,${.35 + .2 * Math.sin(t * .1)})`; g.beginPath(); g.ellipse(0, .4, 8, 2, 0, 0, PI * 2); g.fill(); }                                                                 // the glow of the boiler
  g.strokeStyle = shine; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, w, 3.8, 0, 0, PI * 2); g.stroke(); g.restore();
  if (steam) for (let i = 0; i < 4; i++) { const ph = (t * .018 + i / 4) % 1; g.fillStyle = `rgba(236,234,236,${.34 * (1 - ph)})`; g.beginPath(); g.arc(nx + 12 + ph * 12 + Math.sin(ph * 6 + i) * 2, ny + 4 - ph * 28, 2 + ph * 5, 0, PI * 2); g.fill(); }
}

// ---------- the three sweeps: the trail each leaves behind ----------
// pts: where it has been, oldest first; r: its reach
function drawSweepTrail(g, level, pts, r, t) {
  if (pts.length < 4) return;
  pts = pts.map((p, i) => { let x = 0, y = 0, c = 0; for (let j = Math.max(0, i - 2); j <= Math.min(pts.length - 1, i + 2); j++) { x += pts[j].x; y += pts[j].y; c++; } return i === pts.length - 1 ? p : { x: x / c, y: y / c }; });   // smooth the hand's wobble
  const n = pts.length;
  const side = [], back = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 2)], b = pts[Math.min(n - 1, i + 2)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, w = r * Math.pow(i / (n - 1), .8);
    side.push([pts[i].x - dy / d * w, pts[i].y + dx / d * w]); back.unshift([pts[i].x + dy / d * w, pts[i].y - dx / d * w]);
  }
  const path = p => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); }, edge = back.slice().reverse();
  const h = pts[n - 1], o = pts[0], f = g.createLinearGradient(o.x, o.y, h.x + .01, h.y);
  const [col, a] = [['233,225,204', .1], ['236,222,184', .19], ['240,204,120', .3]][level];
  f.addColorStop(0, `rgba(${col},0)`); f.addColorStop(1, `rgba(${col},${a})`); path(side); const an = Math.atan2(side[n - 1][1] - h.y, side[n - 1][0] - h.x); g.arc(h.x, h.y, r, an, an + PI, false); back.forEach(([p, q]) => g.lineTo(p, q)); g.closePath(); g.fillStyle = f; g.fill();   // hollowed where the tool itself is
  if (level === 0) return;                               // narrow: just a wisp of stirred air
  const s = g.createLinearGradient(o.x, o.y, h.x + .01, h.y); s.addColorStop(0, `rgba(${col},0)`); s.addColorStop(1, `rgba(${col},${level === 2 ? .85 : .4})`); g.strokeStyle = s; g.lineCap = 'round';
  g.lineWidth = level === 2 ? 1.8 : 1; path(side); g.stroke(); path(edge); g.stroke();                        // broad: a ribbon with soft edges
  if (level === 2) for (let i = 2; i < n; i += 3) { const p = i % 2 ? side[i] : edge[i], q = Math.abs(Math.sin(t * .15 + i)); g.fillStyle = `rgba(255,240,196,${q * i / n})`; g.beginPath(); g.arc(p[0], p[1], 1.5 * q + .3, 0, PI * 2); g.fill(); }   // the arc: golden, with glints along its rims
}

// ---------- what each tool stirs up as it moves ----------
let toolTrail = [], toolBits = [], toolT = 0, toolLevel = 0;
function toolStep(x, y) {                                // once per tick while drawing
  const n = Math.min(4, T - toolT); toolT = T; if (n <= 0 || calm.matches) return;
  const lv = toolLevel = ptr.down ? inHand() : toolLevel;
  if (ptr.down) {
    const p = toolTrail[toolTrail.length - 1], mv = p ? Math.hypot(x - p.x, y - p.y) : 9;
    if (mv > 2.5) toolTrail.push({ x, y }); else if (T % 2 === 0) toolTrail.shift();          // and it fades when the hand rests

    if (lv < 5 && lv !== 4 && mv > 2 && Math.random() < [.18, .3, .4, .55][lv] && toolBits.length < 36) { const a = Math.random() * PI * 2; toolBits.push({ k: lv, x: x + Math.cos(a) * reach() * .8, y: y + Math.sin(a) * reach() * .8, vx: (Math.random() - .5) * .8, vy: [.3, .15, -.05, -.25][lv] + Math.random() * .3, r: Math.random() * 6, life: 1, s: .7 + Math.random() * .7 }); }
  } else if (toolTrail.length) toolTrail.splice(0, 2 * n);
  while (toolTrail.length > [9, 12, 16][tier('reach')]) toolTrail.shift();
  for (const b of toolBits) { b.life -= .02 * n; b.x += (b.vx + Math.sin(T * .08 + b.r) * .3) * n; b.y += b.vy * n; b.r += .03 * n; }
  toolBits = toolBits.filter(b => b.life > 0);
}
function drawToolBits() {
  for (const b of toolBits) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.globalAlpha = Math.min(1, b.life * 1.6) * .85;
    if (b.k === 0) { ctx.fillStyle = '#8a8078'; ctx.beginPath(); ctx.arc(0, 0, b.s, 0, PI * 2); ctx.fill(); }                                                              // specks of dust
    else if (b.k === 1) { ctx.strokeStyle = '#c4b09c'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-4 * b.s, 0); ctx.quadraticCurveTo(0, -2.6, 4 * b.s, .6); ctx.stroke(); ctx.lineWidth = .5; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(i * 1.4, -.8); ctx.lineTo(i * 1.4 - 1, 1.6); ctx.stroke(); } }   // wisps of plume
    else if (b.k === 2) { ctx.fillStyle = '#efe8d8'; for (const [a, c] of [[0, 0], [1.7, .5], [-1.4, .9], [.3, -1.4]]) { ctx.beginPath(); ctx.arc(a * b.s, c * b.s, 1.6 * b.s, 0, PI * 2); ctx.fill(); } }                            // tufts of wool
    else star(0, 0, 3 * b.s * (.6 + .4 * Math.sin(T * .3 + b.r)), b.s > 1 ? '#fff0c4' : '#e8c77a');                                                                                        // gold dust
    ctx.restore();
  }
}
function drawDuster() {
  toolStep(ptr.x, ptr.y);
  if (toolTrail.length) drawSweepTrail(ctx, tier('reach'), toolTrail, reach(), T);
  drawToolBits();
  if (!ptr.down) return;
  const x = ptr.x, y = ptr.y, fill = Math.min(1, snagged.length / cap()), full = fill >= 1, jig = full ? Math.sin(T * .9) * 1.2 : 0;   // a full duster trembles
  const v = vacuum(), lv = inHand();
  if (v && !full) {                                      // air drawn into the mouth: straight for the brass one, a whirl for the copper
    ctx.strokeStyle = lv === 5 ? 'rgba(255,214,180,.34)' : 'rgba(225,232,255,.24)'; ctx.lineWidth = lv === 5 ? 1.4 : 1;
    for (let i = 0, n = lv === 5 ? 12 : 8; i < n; i++) {
      const ph = (T * (lv === 5 ? .045 : .035) + i * .37) % 1, r = v.pull * (1 - ph), a = i / n * PI * 2 + i * .7 + (lv === 5 ? ph * 2.4 : 0); ctx.globalAlpha = Math.sin(ph * PI); ctx.beginPath();
      if (lv === 5) ctx.arc(x, y, r, a, a + .32); else { ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); } ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  drawToolHead(ctx, lv, x, y, reach() / 16, T, jig);
  if (!v && snagged.length) { ctx.fillStyle = 'rgba(222,215,200,.9)'; ctx.beginPath(); ctx.arc(x + jig, y, 3 + fill * 11, 0, PI * 2); ctx.fill(); }
  // the ring shows how wide it sweeps, and fills up as it does
  const rr = reach() + 6, sw = tier('reach'); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x, y, rr, 0, PI * 2); ctx.stroke();
  if (sw) { ctx.strokeStyle = sw === 2 ? 'rgba(232,199,122,.75)' : 'rgba(233,225,204,.4)'; ctx.lineWidth = 1; for (let i = 0; i < sw * 2; i++) { const a = T * .03 + i * PI / sw; ctx.beginPath(); ctx.arc(x, y, rr + 3.5, a, a + .55); ctx.stroke(); } }
  if (fill > 0) { ctx.lineWidth = 2.5; ctx.strokeStyle = full ? `rgba(230,120,90,${.7 + .3 * Math.sin(T * .3)})` : '#d6b06a'; ctx.beginPath(); ctx.arc(x, y, rr, -PI / 2, -PI / 2 + fill * PI * 2); ctx.stroke(); }
}

// ---------- the little pictures in the shop ----------
const toolIcon = (kind, level) => `<canvas class="ticon" width="156" height="156" data-icon="${kind}:${level}" aria-hidden="true"></canvas>`;
function drawToolIcon(c, t) {
  const [kind, lv] = c.dataset.icon.split(':'), level = +lv, g = c.getContext('2d'); g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, 52, 52);
  g.save(); g.beginPath(); g.roundRect(0, 0, 52, 52, 5); g.clip(); const b = g.createRadialGradient(22, 20, 4, 26, 26, 40); b.addColorStop(0, '#4a3a2e'); b.addColorStop(1, '#261a13'); g.fillStyle = b; g.fillRect(0, 0, 52, 52);
  if (kind === 'capacity') { g.translate(18, 17); g.scale(.68, .68); if (level >= 4) g.translate(2, -2); g.rotate(Math.sin(t * .05) * .05); drawToolHead(g, level, 0, 0, 1, t); }
  else {                                                 // the tool swishing to and fro, wider with each level
    const at = k => ({ x: 26 + Math.cos(k * .045) * 13.5, y: 26 + Math.sin(k * .045) * 13.5 }), pts = []; for (let i = 18; i >= 0; i--) pts.push(at(t - i * 4.2));
    const r = [4.6, 7, 10][level]; drawSweepTrail(g, level, pts, r, t); const h = pts[18]; g.strokeStyle = ['#c9bfa8', '#e6d6ae', '#e8c77a'][level]; g.lineWidth = 1.4; g.beginPath(); g.arc(h.x, h.y, r, 0, PI * 2); g.stroke(); g.fillStyle = '#efe3c8'; g.beginPath(); g.arc(h.x, h.y, 2, 0, PI * 2); g.fill();
  }
  g.restore();
}
let iconsOn = false;
function animateIcons() {                                // only while the shop is open
  if (iconsOn) return; iconsOn = true; const t0 = performance.now();
  (function go(now) {
    const list = document.querySelectorAll('#shop .ticon'); for (const c of list) drawToolIcon(c, calm.matches ? 12 : (now - t0) * .06);
    if (shopEl.classList.contains('open') && !calm.matches) requestAnimationFrame(go); else iconsOn = false;
  })(t0);
}
