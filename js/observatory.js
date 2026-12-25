'use strict';
// The Dusty Study: the Observatory, the last room (spots, drawing, light, decorations).
// Scripts share one global scope and load in order (see index.html).

// Layout: a dome (y = 0..330) with an opening slit (x = 168..232, down to y = 300) above panelled walls
// (y = 330..520). The great telescope stands on a stone pier in the middle; an orrery on a table, front right;
// a writing desk, front left.
const SLIT = { x0: 168, x1: 232, bottom: 300 };

// ---------- where webs grow ----------
const OBSERVATORY_SPOTS = [
  corner(40, 330, 0, -PI / 2, 50),          // where the dome meets the wall, left
  corner(360, 330, PI, 1.5 * PI, 50),       // where the dome meets the wall, right
  corner(168, 300, PI, 1.5 * PI, 30),       // beside the slit's sill, left
  corner(232, 300, -PI / 2, 0, 30),         // beside the slit's sill, right
  orb(60, 150, 150, 260),                   // across a dome panel, left
  orb(250, 150, 340, 260),                  // across a dome panel, right
  strands(80, 150, 30, 40, 120),            // hanging from the dome, left
  strands(250, 320, 30, 40, 120),           // hanging from the dome, right
  corner(180, 519, PI, 1.5 * PI, 26),       // at the foot of the telescope pier, left
  corner(220, 519, -PI / 2, 0, 26),         // at the foot of the telescope pier, right
  corner(56, 346, 0, PI / 2, 28),           // over the round star chart
  corner(344, 346, PI, PI / 2, 28),         // over the corner of the star chart, right
  corner(40, 520, 0, -PI / 2, 50),          // floor corner, left
  corner(360, 520, PI, 1.5 * PI, 50),       // floor corner, right
  corner(270, 546, 0, PI / 2, 28),          // under the orrery table, left
  corner(350, 546, PI, PI / 2, 28),         // under the orrery table, right
  strands(176, 226, 316, 14, 46),           // from the telescope tube
  corner(48, 556, 0, PI / 2, 28),           // under the writing desk
];
const OBSERVATORY_GIANT = OBSERVATORY_SPOTS.length;
OBSERVATORY_SPOTS.push(orb(44, 20, 356, 320, [26, 4], [14, 3]));   // the giant web, across the whole dome

ROOMS.observatory = {
  id: 'observatory', name: 'The Observatory', short: 'Observatory', cost: 65000, spots: OBSERVATORY_SPOTS,
  giant: OBSERVATORY_GIANT, max: 32,
  teaser: 'The crown of the house: a domed room, a great brass telescope, and the whole sky.',
  welcome: 'The Observatory is yours! The whole sky, and a great deal of dust between you and it.',
};
ROOM_ORDER.push('observatory');

DECOR.push(
  { id: 'celestial', room: 'observatory', name: 'Celestial globe', desc: 'The constellations, in gold leaf, on the desk.', cost: 25000, at: [86, 520] },
  { id: 'chaise', room: 'observatory', name: 'Stargazing chaise', desc: 'Velvet, and angled just right for the slit.', cost: 32000, at: [190, 620] },
  { id: 'astrolabe', room: 'observatory', name: 'Brass astrolabe', desc: 'Hangs beside the telescope, catching the light.', cost: 40000, at: [130, 380] },
  { id: 'armillary', room: 'observatory', name: 'Armillary sphere', desc: 'Rings within rings, slowly turning.', cost: 50000, at: [300, 380] },
  { id: 'meteors', room: 'observatory', name: 'Meteor showers', desc: 'Shooting stars streak past the slit on clear nights.', cost: 65000, at: [200, 120] },
);

// ---------- drawing ----------
function drawObservatory() {
  const C = SKY.cur;
  // the dome: dark plaster with ribs curving up to the crown
  ctx.fillStyle = '#2a2f3c'; ctx.fillRect(0, 0, 400, 340);
  const dg = ctx.createRadialGradient(200, 360, 40, 200, 300, 380);
  dg.addColorStop(0, 'rgba(60,66,82,.0)'); dg.addColorStop(1, 'rgba(10,12,18,.55)'); ctx.fillStyle = dg; ctx.fillRect(0, 0, 400, 340);
  ctx.strokeStyle = '#3a4050'; ctx.lineWidth = 3;
  for (const x of [40, 100, 300, 360]) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.quadraticCurveTo(x + (200 - x) * .15, 120, 200 + (x - 200) * .22, -10); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(80,86,104,.6)'; ctx.lineWidth = 1.5;
  for (const y of [90, 190, 270]) { ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.quadraticCurveTo(200, y - 30, 400, y + 30); ctx.stroke(); }
  // the opening slit, showing the sky
  ctx.save(); ctx.beginPath(); ctx.rect(SLIT.x0, 0, SLIT.x1 - SLIT.x0, SLIT.bottom); ctx.clip();
  drawSky(SLIT.x0, 0, SLIT.x1 - SLIT.x0, SLIT.bottom);
  if (showsDecor('meteors')) drawMeteors(C);
  ctx.restore();
  if (dozing) drawShutter();                             // asleep (sleep.js)
  ctx.fillStyle = '#b8914f'; ctx.fillRect(SLIT.x0 - 5, 0, 5, SLIT.bottom + 4); ctx.fillRect(SLIT.x1, 0, 5, SLIT.bottom + 4);
  ctx.fillStyle = 'rgba(255,240,200,.25)'; ctx.fillRect(SLIT.x0 - 5, 0, 1.5, SLIT.bottom); ctx.fillRect(SLIT.x1, 0, 1.5, SLIT.bottom);
  rrect(SLIT.x0 - 8, SLIT.bottom, SLIT.x1 - SLIT.x0 + 16, 7, 1.5, '#8a6a36');
  if (C.snow > .02) { ctx.fillStyle = rgb([244, 246, 252], .9 * C.snow); ctx.beginPath(); ctx.roundRect(SLIT.x0 - 6, SLIT.bottom - 3, SLIT.x1 - SLIT.x0 + 12, 4, 2); ctx.fill(); }
  // the walls: a brass ring at the dome's edge, then dark panelling
  ctx.fillStyle = '#3a2418'; ctx.fillRect(0, 330, 400, 190);
  poly([0, 330, 40, 330, 40, 520, 0, 700], '#2c1c12'); poly([400, 330, 360, 330, 360, 520, 400, 700], '#2c1c12');
  for (let i = 0; i < 4; i++) {
    const x = 50 + i * 77; ctx.fillStyle = '#452c1e'; ctx.fillRect(x, 448, 69, 64);
    ctx.fillStyle = '#2c1c13'; ctx.fillRect(x, 510, 69, 2); ctx.fillStyle = '#6a4630'; ctx.fillRect(x, 448, 69, 1.5);
  }
  rrect(0, 324, 400, 8, 0, '#b8914f'); ctx.fillStyle = 'rgba(255,240,200,.3)'; ctx.fillRect(0, 324, 400, 1.5);
  drawWallChart(); drawStarChart(256, 346, 1);           // the round one works (instruments.js)
  // floor: dark boards and a brass ring around the telescope
  poly([40, 520, 360, 520, 400, 700, 0, 700], '#3a281c');
  ctx.strokeStyle = 'rgba(0,0,0,.32)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) { const x = 40 + i * 40; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(200 + (x - 200) * 1.25, 700); ctx.stroke(); }
  woodFloor(8, 74);
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(200, 556, 120, 26, 0, 0, PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(184,145,79,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(200, 556, 104, 20, 0, 0, PI * 2); ctx.stroke();
  contactShadows('observatory');

  drawDesk();
  drawTelescope();
  drawOrrery();
}
function drawStarChart(x, y, seed) {                     // a parchment star chart with a few constellations
  rrect(x - 3, y - 3, 94, 90, 2, '#5a3824'); ctx.fillStyle = '#d9c9a2'; ctx.fillRect(x, y, 88, 84);
  ctx.strokeStyle = 'rgba(90,62,43,.4)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x + 44, y + 42, 36, 0, PI * 2); ctx.stroke();
  const R = rng(91 + seed * 17);
  for (let k = 0; k < 3; k++) {
    const pts = []; let px = x + 18 + R() * 52, py = y + 16 + R() * 52;
    for (let i = 0; i < 4; i++) { pts.push([px, py]); px += (R() - .5) * 22; py += (R() - .5) * 22; px = Math.max(x + 8, Math.min(x + 80, px)); py = Math.max(y + 8, Math.min(y + 76, py)); }
    ctx.strokeStyle = 'rgba(90,62,43,.55)'; ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
    ctx.fillStyle = '#3a2a4a'; for (const [a, b] of pts) { ctx.beginPath(); ctx.arc(a, b, 1.4, 0, PI * 2); ctx.fill(); }
  }
}
function drawTelescope() {                               // the great brass telescope on its stone pier, aimed at the slit
  ctx.fillStyle = '#7a7266'; ctx.fillRect(180, 430, 40, 90); ctx.fillStyle = '#8a8274'; ctx.fillRect(176, 424, 48, 8); ctx.fillRect(176, 512, 48, 8);
  ctx.strokeStyle = 'rgba(40,36,30,.4)'; ctx.lineWidth = 1; for (const y of [452, 476, 500]) { ctx.beginPath(); ctx.moveTo(180, y); ctx.lineTo(220, y); ctx.stroke(); }
  drawClockDrive();
  rrect(192, 404, 16, 22, 3, '#8a6a36');
  ctx.save(); ctx.translate(200, 404); ctx.rotate(-1.18);
  rrect(-36, -11, 150, 22, 6, '#c9a45c'); rrect(114, -13, 20, 26, 4, '#d6b06a');
  ctx.fillStyle = '#8a6a36'; for (const x of [-30, 10, 50, 90]) ctx.fillRect(x, -11, 4, 22);
  ctx.fillStyle = 'rgba(255,255,255,.32)'; ctx.fillRect(-34, -8, 146, 3);
  ctx.fillStyle = '#1a1a22'; ctx.beginPath(); ctx.ellipse(134, 0, 3, 11, 0, 0, PI * 2); ctx.fill();
  rrect(-52, -5, 18, 10, 2, '#8a6a36'); rrect(-60, -3.5, 9, 7, 2, '#2a2a2a');                    // eyepiece
  ctx.restore();
  ctx.fillStyle = '#2a2a2a'; ctx.beginPath(); ctx.arc(200, 404, 5, 0, PI * 2); ctx.fill();
}
function drawOrrery() {                                  // a brass orrery on a little table; the planets really orbit
  ctx.fillStyle = '#2a1a11'; ctx.fillRect(272, 544, 5, 56); ctx.fillRect(343, 544, 5, 56);
  rrect(266, 538, 88, 8, 2, '#5a3824'); woodGrain(266, 539, 88, 7, 502); ctx.fillStyle = '#7a5236'; ctx.fillRect(266, 538, 88, 1.5);
  const cx = 310, cy = 506;
  ctx.fillStyle = '#8a6a36'; ctx.fillRect(308.5, 512, 3, 26); ctx.beginPath(); ctx.ellipse(310, 537, 12, 2.5, 0, 0, PI * 2); ctx.fill();
  const orbits = [[12, 3.2, '#a8a8b0', .05], [20, 3.6, '#e8c77a', .032], [29, 4, '#6a9ac8', .022], [38, 3.4, '#c86a4a', .014]];
  for (const [r, pr, col, sp] of orbits) {
    ctx.strokeStyle = 'rgba(184,145,79,.55)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .3, 0, 0, PI * 2); ctx.stroke();
    const a = T * sp + r, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * .3;
    ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py - 2, pr, 0, PI * 2); ctx.fill();
  }
  const sg = ctx.createRadialGradient(cx, cy - 2, 1, cx, cy - 2, 9); sg.addColorStop(0, '#fff3c8'); sg.addColorStop(1, '#e8a83a');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy - 2, 6, 0, PI * 2); ctx.fill();
}
function drawDesk() {                                    // a writing desk with the observation log
  ctx.fillStyle = '#2a1a11'; ctx.fillRect(48, 554, 5, 52); ctx.fillRect(124, 554, 5, 52);
  rrect(44, 546, 90, 9, 1.5, '#5a3824'); woodGrain(44, 547, 90, 8, 501); ctx.fillStyle = '#7a5236'; ctx.fillRect(44, 546, 90, 1.5);
  poly([60, 545, 84, 541, 84, 545, 61, 547], '#e9dcbc'); poly([84, 541, 108, 545, 107, 547, 84, 545], '#ddd0ae');
  ctx.strokeStyle = 'rgba(80,60,40,.5)'; ctx.lineWidth = .5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(64, 545 - i * .6); ctx.lineTo(80, 542.5 - i * .6); ctx.stroke(); }
  rrect(112, 538, 6, 8, 2, '#1a1414');
  rrect(118, 530, 9, 16, 1.5, '#efe5cc');                                                       // a red-shaded astronomer's lamp
  poly([114, 530, 131, 530, 128, 522, 117, 522], '#8a2a2e');
}
function drawMeteors(C) {                                // shooting stars, on clear nights
  if (C.stars < .3) return;
  for (let i = 0; i < 2; i++) {
    const per = 260 + i * 130, ph = (T + i * 97) % per;
    if (ph > 26) continue;
    const t = ph / 26, sx = SLIT.x1 + 10 - i * 30 - t * 90, sy = 20 + i * 70 + t * 60;
    const g = ctx.createLinearGradient(sx, sy, sx + 28, sy - 18);
    g.addColorStop(0, `rgba(255,250,230,${1 - t})`); g.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 28, sy - 18); ctx.stroke();
  }
}

// ---------- light: starlight through the slit, the red desk lamp, and the sky ----------
function drawObservatoryLight(dirt) {
  const C = SKY.cur, night = 1 - C.day;
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 600);                                           // a shaft of light down through the slit
  g.addColorStop(0, rgb(C.beam, C.beamA * 1.1)); g.addColorStop(1, rgb(C.beam, 0));
  poly([SLIT.x0, 0, SLIT.x1, 0, 260, 600, 140, 600], g);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgb(C.room, C.roomA * .55); ctx.fillRect(0, 0, VW, VH);
  ctx.fillStyle = `rgba(110,130,190,${.05 * night})`; ctx.fillRect(0, 0, VW, VH);             // cool starlight after dark
  let r = ctx.createRadialGradient(122, 528, 2, 122, 540, 90);
  r.addColorStop(0, `rgba(255,110,90,${.16 + .12 * night})`); r.addColorStop(1, 'rgba(255,110,90,0)'); ctx.fillStyle = r; ctx.fillRect(20, 440, 210, 200);
  r = ctx.createRadialGradient(310, 504, 2, 310, 504, 50);
  r.addColorStop(0, 'rgba(255,214,140,.18)'); r.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = r; ctx.fillRect(250, 450, 120, 110);
  if (SKY.flash > 0) { ctx.fillStyle = rgb([200, 212, 255], .25 * SKY.flash); ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'source-over';
  const visible = Math.round(6 + dirt * 34);
  for (let i = 0; i < visible; i++) {
    const m = motes[i], tw = .3 + .3 * Math.sin(T * .03 + m.p);
    ctx.fillStyle = rgb(mix(C.beam, [255, 255, 255], .4), tw * (.5 + C.beamA * 2)); ctx.beginPath(); ctx.arc(m.x, m.y - 200, .9, 0, PI * 2); ctx.fill();
  }
  if (dirt > 0) { ctx.fillStyle = `rgba(140,130,120,${dirt * .07})`; ctx.fillRect(0, 0, VW, VH); }
  const v = ctx.createRadialGradient(200, 400, 160, 200, 380, 470);
  v.addColorStop(0, 'rgba(8,5,4,0)'); v.addColorStop(1, `rgba(8,5,4,${Math.max(.45, C.vig)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

// ---------- decorations for the observatory ----------
function drawObservatoryDecor() {
  if (showsDecor('celestial')) {                         // a celestial globe on the desk
    ctx.fillStyle = '#8a6a36'; ctx.fillRect(84, 534, 4, 12); ctx.beginPath(); ctx.ellipse(86, 545, 9, 2.4, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#23305a'; ctx.beginPath(); ctx.arc(86, 520, 15, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c77a'; for (const [x, y] of [[80, 512], [90, 516], [84, 526], [94, 524], [78, 522], [88, 508]]) { ctx.beginPath(); ctx.arc(x, y, .9, 0, PI * 2); ctx.fill(); }
    ctx.strokeStyle = 'rgba(232,199,122,.6)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(80, 512); ctx.lineTo(90, 516); ctx.lineTo(94, 524); ctx.stroke();
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(86, 520, 18, PI * .7, PI * 2.3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.ellipse(80, 514, 5, 8, -.5, 0, PI * 2); ctx.fill();
  }
  if (showsDecor('astrolabe')) {                         // a brass astrolabe hanging on the wall
    const sw = Math.sin(T * .02) * .05;
    ctx.save(); ctx.translate(130, 362); ctx.rotate(sw);
    ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(0, 18, 16, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a36'; ctx.beginPath(); ctx.arc(0, 18, 12.5, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#e8c77a'; ctx.lineWidth = .8; for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, 18 + Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 12, 18 + Math.sin(a) * 12); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(-2, 16, 6, 0, PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 1.2; const a = T * .004; ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 11, 18 - Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 11, 18 + Math.sin(a) * 11); ctx.stroke();
    ctx.restore();
  }
  if (showsDecor('armillary')) {                         // an armillary sphere on a stand, slowly turning
    const cx = 300, cy = 392, a = T * .01;
    ctx.fillStyle = '#5a3824'; ctx.fillRect(296, 412, 8, 30); ctx.beginPath(); ctx.ellipse(300, 442, 14, 3, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, 20, 6, .4, 0, PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(Math.cos(a)) * 20 + .5, 20, 0, 0, PI * 2); ctx.stroke();
    ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, cy, 20, Math.abs(Math.sin(a * .7)) * 20 + .5, .2, 0, PI * 2); ctx.stroke();
    ctx.fillStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a36'; ctx.beginPath(); ctx.moveTo(cx - 24, cy + 10); ctx.lineTo(cx + 24, cy - 10); ctx.stroke();
  }
  if (showsDecor('chaise')) {                            // a velvet chaise for lying back and looking up
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(190, 652, 62, 6, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a11'; for (const x of [140, 236]) ctx.fillRect(x, 636, 5, 16);
    rrect(134, 618, 112, 22, 8, '#4a2a5a');
    ctx.beginPath(); ctx.moveTo(134, 630); ctx.quadraticCurveTo(122, 600, 140, 586); ctx.quadraticCurveTo(156, 584, 162, 620); ctx.closePath(); ctx.fillStyle = '#5a3468'; ctx.fill();
    rrect(140, 610, 104, 10, 5, '#6a4078'); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(144, 611, 96, 2);
    ctx.fillStyle = '#b8914f'; for (let x = 150; x < 240; x += 8) { ctx.beginPath(); ctx.arc(x, 636, .8, 0, PI * 2); ctx.fill(); }
    rrect(214, 604, 22, 12, 5, '#e8c77a');
  }
}

Object.assign(ROOMS.observatory, { garden: [200, 120], draw: drawObservatory, decor: drawObservatoryDecor, light: drawObservatoryLight });
