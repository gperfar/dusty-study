'use strict';
// The Dusty Study: the Attic, under the roof (spots, drawing, light, decorations). The dustiest room in the house.
// Scripts share one global scope and load in order (see index.html).

// Layout: the back wall is a timber gable (eaves at y = 200 on both sides, ridge at (200, 40)) with a round window
// at (200, 140). A tie beam crosses at y = 206..216 with a king post up to the ridge. The roof slopes away on both sides.
const ATTIC_WIN = { x: 200, y: 132, r: 34 };

// ---------- where webs grow ----------
const ATTIC_SPOTS = [
  corner(40, 200, PI / 2, -PI / 4, 50),     // where the left roof slope meets the wall
  corner(360, 200, PI / 2, 1.25 * PI, 50),  // where the right roof slope meets the wall
  corner(200, 42, .75 * PI, .25 * PI, 40),  // right up under the ridge
  corner(196, 206, PI, 1.5 * PI, 34),       // above the tie beam, left of the king post
  corner(204, 206, -PI / 2, 0, 34),         // above the tie beam, right of the king post
  orb(60, 222, 150, 300),                   // across the gable wall, left
  orb(250, 222, 340, 300),                  // across the gable wall, right
  strands(60, 340, 216, 30, 110),           // hanging from the tie beam
  corner(132, 519, -PI / 2, 0, 28),         // on the floor beside the trunks
  strands(262, 288, 404, 15, 40),           // from the dress form's shoulders
  corner(356, 430, PI, 1.5 * PI, 30),       // above the stacked paintings
  corner(40, 520, 0, -PI / 2, 50),          // floor corner, left
  corner(360, 520, PI, 1.5 * PI, 50),       // floor corner, right
  strands(40, 120, 150, 30, 90),            // from the rafters, left
  strands(280, 360, 150, 30, 90),           // from the rafters, right
  orb(96, 140, 164, 204),                   // between the rafters, left of the window
  orb(236, 140, 304, 204),                  // between the rafters, right of the window
  corner(150, 560, 0, -PI / 2, 26),         // beside the rocking chair
];
const ATTIC_GIANT = ATTIC_SPOTS.length;
ATTIC_SPOTS.push(orb(60, 90, 340, 420, [24, 4], [14, 3]));      // the giant web, across the whole gable

ROOMS.attic = {
  id: 'attic', name: 'The Attic', short: 'Attic', cost: 40000, spots: ATTIC_SPOTS, giant: ATTIC_GIANT, max: 36, dusty: .45,
  teaser: 'Under the roof: old trunks, forgotten treasures, and the dustiest webs in the house.',
  welcome: "The Attic is yours! It hasn't been opened in decades… the dustiest room in the house.",
};
ROOM_ORDER.push('attic');

DECOR.push(
  { id: 'rocker', room: 'attic', name: 'Uncover the rocking chair', desc: 'Off with the dust sheet; on with a cushion.', cost: 12000, at: [190, 500] },
  { id: 'herbs', room: 'attic', name: 'Drying herbs', desc: 'Bundles of lavender and rosemary hung from the beam.', cost: 18000, at: [200, 236] },
  { id: 'quilt', room: 'attic', name: 'Patchwork quilt', desc: 'Folded over the old trunks.', cost: 24000, at: [90, 450] },
  { id: 'rockinghorse', room: 'attic', name: 'Wooden rocking horse', desc: 'Somebody loved this one very much.', cost: 32000, at: [305, 600] },
  { id: 'dollhouse', room: 'attic', name: 'Dollhouse', desc: 'Its tiny windows glow after dark.', cost: 40000, at: [65, 590] },
);

// ---------- drawing ----------
function drawAttic() {
  const C = SKY.cur;
  // the sloping roof on both sides, with rafters
  poly([0, 0, 200, 0, 200, 40, 40, 200, 0, 270], '#3a2a1e'); poly([400, 0, 200, 0, 200, 40, 360, 200, 400, 270], '#33251a');
  ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 7;
  for (let t = .1; t < 1; t += .2) {
    ctx.beginPath(); ctx.moveTo(200 * t, 270 * (1 - t)); ctx.lineTo(40 + 160 * t, 200 - 160 * t); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(400 - 200 * t, 270 * (1 - t)); ctx.lineTo(360 - 160 * t, 200 - 160 * t); ctx.stroke();
  }
  // side walls under the eaves
  poly([0, 270, 40, 200, 40, 520, 0, 700], '#4a3424'); poly([400, 270, 360, 200, 360, 520, 400, 700], '#4a3424');
  // the gable wall: weathered vertical boards
  ctx.save(); ctx.beginPath(); ctx.moveTo(40, 520); ctx.lineTo(40, 200); ctx.lineTo(200, 40); ctx.lineTo(360, 200); ctx.lineTo(360, 520); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#6b4a32'; ctx.fillRect(40, 40, 320, 480);
  for (let x = 40, i = 0; x < 360; x += 16, i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(0,0,0,.07)' : i % 3 === 1 ? 'rgba(255,220,180,.04)' : 'rgba(0,0,0,.02)'; ctx.fillRect(x, 40, 16, 480);
    ctx.fillStyle = 'rgba(30,18,10,.45)'; ctx.fillRect(x, 40, 1.2, 480);
    ctx.fillStyle = 'rgba(40,24,14,.35)'; ctx.beginPath(); ctx.arc(x + 8, 120 + (i * 97) % 380, 1.4, 0, PI * 2); ctx.fill();   // knots
  }
  ctx.restore();
  // the round window
  ctx.fillStyle = '#3a281d'; ctx.beginPath(); ctx.arc(ATTIC_WIN.x, ATTIC_WIN.y, ATTIC_WIN.r + 7, 0, PI * 2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(ATTIC_WIN.x, ATTIC_WIN.y, ATTIC_WIN.r, 0, PI * 2); ctx.clip();
  drawSky(ATTIC_WIN.x - ATTIC_WIN.r, ATTIC_WIN.y - ATTIC_WIN.r, ATTIC_WIN.r * 2, ATTIC_WIN.r * 2, C =>
    poly([166, 166, 166, 150, 180, 144, 194, 150, 206, 140, 222, 148, 234, 146, 234, 166], rgb(C.roof)));
  ctx.restore();
  ctx.strokeStyle = '#3a281d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(ATTIC_WIN.x - ATTIC_WIN.r, ATTIC_WIN.y); ctx.lineTo(ATTIC_WIN.x + ATTIC_WIN.r, ATTIC_WIN.y); ctx.moveTo(ATTIC_WIN.x, ATTIC_WIN.y - ATTIC_WIN.r); ctx.lineTo(ATTIC_WIN.x, ATTIC_WIN.y + ATTIC_WIN.r); ctx.stroke();
  // the roof timbers: tie beam, king post and the gable's edge rafters
  ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 9; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(40, 200); ctx.lineTo(200, 40); ctx.lineTo(360, 200); ctx.stroke();
  rrect(36, 206, 328, 11, 1.5, '#4a3020'); ctx.fillStyle = 'rgba(255,220,180,.08)'; ctx.fillRect(36, 206, 328, 2);
  ctx.fillStyle = '#4a3020'; ctx.fillRect(194, 166, 12, 42); ctx.fillRect(194, 40, 12, 58);
  ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(200, 206); ctx.lineTo(130, 112); ctx.moveTo(200, 206); ctx.lineTo(270, 112); ctx.stroke();
  // floor: wide rough boards
  poly([40, 520, 360, 520, 400, 700, 0, 700], '#5a3e2a');
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { const x = 40 + i * 53; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(200 + (x - 200) * 1.25, 700); ctx.stroke(); }
  woodFloor(6, 73, 1.3);
  for (const [x, y] of [[96, 560], [230, 610], [310, 660], [150, 680]]) { ctx.fillStyle = 'rgba(30,18,10,.4)'; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, PI * 2); ctx.fill(); }
  contactShadows('attic');

  drawTrunks();
  drawPaintingsStack();
  drawDressForm();
  drawMusicBoxShelf();                                   // it works (curios.js)
  if (!showsDecor('rocker')) drawDustSheet();
  // the oil lamp on the top trunk (its glow is drawn with the light)
  rrect(104, 418, 12, 4, 1.5, '#8a6a36'); ctx.fillStyle = 'rgba(255,226,160,.35)'; ctx.beginPath(); ctx.ellipse(110, 410, 6, 9, 0, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(110, 410, 6, 9, 0, 0, PI * 2); ctx.stroke();
}
function drawTrunks() {                                  // two old travel trunks, one on top of the other
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(48, 518, 88, 4);
  rrect(48, 470, 86, 50, 3, '#5a3020'); woodGrain(48, 480, 86, 38, 401);
  ctx.beginPath(); ctx.moveTo(48, 478); ctx.quadraticCurveTo(91, 456, 134, 478); ctx.lineTo(134, 482); ctx.lineTo(48, 482); ctx.closePath(); ctx.fillStyle = '#6b3a26'; ctx.fill();
  ctx.fillStyle = '#3a2016'; ctx.fillRect(64, 466, 7, 54); ctx.fillRect(111, 466, 7, 54);
  ctx.fillStyle = '#b8914f'; for (const [x, y] of [[48, 470], [128, 470], [48, 514], [128, 514]]) ctx.fillRect(x, y, 6, 6);
  rrect(87, 488, 8, 9, 1, '#b8914f');
  rrect(60, 432, 62, 36, 3, '#3a4a52'); ctx.fillStyle = '#2a363c'; ctx.fillRect(60, 446, 62, 4);
  ctx.fillStyle = '#b8914f'; for (const [x, y] of [[60, 432], [117, 432], [60, 463], [117, 463]]) ctx.fillRect(x, y, 5, 5);
}
function drawPaintingsStack() {                          // paintings leaning against the wall, right
  const frames = [[300, 432, 54, 86, -.05, '#a98445', '#3a4a3a'], [310, 452, 46, 66, -.12, '#6b4a2a', '#5a3a4a'], [318, 474, 38, 46, -.18, '#a98445', '#4a5a6a']];
  for (const [x, y, w, h, a, fr, inner] of frames) {
    ctx.save(); ctx.translate(x + w / 2, y + h); ctx.rotate(a);
    rrect(-w / 2, -h, w, h, 1.5, fr); ctx.fillStyle = inner; ctx.fillRect(-w / 2 + 4, -h + 4, w - 8, h - 8);
    ctx.fillStyle = 'rgba(255,240,210,.12)'; ctx.beginPath(); ctx.ellipse(0, -h * .6, w * .25, h * .18, 0, 0, PI * 2); ctx.fill();
    ctx.restore();
  }
}
function drawDressForm() {                               // a tailor's dress form
  ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(274, 470); ctx.lineTo(274, 514); ctx.moveTo(274, 514); ctx.lineTo(262, 522); ctx.moveTo(274, 514); ctx.lineTo(286, 522); ctx.moveTo(274, 514); ctx.lineTo(274, 524); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(262, 404); ctx.quadraticCurveTo(274, 398, 286, 404); ctx.quadraticCurveTo(292, 422, 284, 440); ctx.quadraticCurveTo(292, 458, 288, 472);
  ctx.lineTo(260, 472); ctx.quadraticCurveTo(256, 458, 264, 440); ctx.quadraticCurveTo(256, 422, 262, 404); ctx.closePath();
  ctx.fillStyle = '#c9a98a'; ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,.4)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(274, 402); ctx.lineTo(274, 472); ctx.stroke();
  rrect(270, 394, 8, 8, 2, '#3a2416');
  ctx.strokeStyle = '#d9667a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(262, 440); ctx.quadraticCurveTo(274, 446, 286, 440); ctx.stroke();   // a tape measure
}
function drawDustSheet() {                               // the rocking chair, still under its dust sheet
  ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, 556); ctx.quadraticCurveTo(190, 566, 232, 552); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(160, 470); ctx.quadraticCurveTo(150, 430, 178, 424); ctx.quadraticCurveTo(206, 420, 214, 444);
  ctx.quadraticCurveTo(232, 470, 236, 520); ctx.quadraticCurveTo(222, 544, 196, 548); ctx.quadraticCurveTo(170, 552, 154, 540); ctx.quadraticCurveTo(146, 504, 160, 470); ctx.closePath();
  ctx.fillStyle = '#cfc4ad'; ctx.fill();                                          // old linen, not too bright
  ctx.strokeStyle = 'rgba(120,110,95,.45)'; ctx.lineWidth = 1;
  for (const [x0, y0, x1, y1] of [[176, 430, 168, 540], [200, 432, 206, 544], [220, 470, 226, 530], [162, 480, 156, 530]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1); ctx.stroke(); }
  ctx.fillStyle = 'rgba(150,140,124,.25)'; ctx.beginPath(); ctx.ellipse(190, 440, 22, 8, 0, 0, PI * 2); ctx.fill();          // dust on top
}

// ---------- light: a round window, an oil lamp, and dust in the air ----------
function drawAtticLight(dirt) {
  const C = SKY.cur, fl = flick();
  ctx.save();
  const g = ctx.createLinearGradient(0, 160, 0, 640);                                         // a round patch of light falling from the window
  const bc = beamCol(), lx = 205 - SUN.slant * 120, ly = 600 + SUN.low * 50;
  g.addColorStop(0, rgb(bc, C.beamA * 1.1)); g.addColorStop(1, rgb(bc, C.beamA * .2));
  poly([176, 150, 224, 150, lx + 40, ly, lx - 40, ly], g);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgb(bc, C.beamA * .8);                 // the window's round patch, crossed by its glazing bars
  for (let q = 0; q < 4; q++) {
    const a0 = q * PI / 2, ox = Math.cos(a0 + PI / 4) * 2, oy = Math.sin(a0 + PI / 4) * 1.5;
    ctx.beginPath(); ctx.moveTo(lx + ox, ly + oy); ctx.ellipse(lx + ox, ly + oy, 42 + SUN.low * 10, 13 + SUN.low * 6, 0, a0, a0 + PI / 2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgb(C.room, C.roomA * .6); ctx.fillRect(0, 0, VW, VH);
  let r = ctx.createRadialGradient(110, 410, 3, 110, 420, 170);
  r.addColorStop(0, `rgba(255,186,100,${.3 * fl})`); r.addColorStop(1, 'rgba(255,186,100,0)'); ctx.fillStyle = r; ctx.fillRect(0, 240, 320, 360);
  if (showsDecor('dollhouse')) {
    const night = 1 - C.day; r = ctx.createRadialGradient(65, 600, 2, 65, 600, 60);
    r.addColorStop(0, `rgba(255,200,120,${.18 * night})`); r.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = r; ctx.fillRect(0, 540, 140, 120);
  }
  if (SKY.flash > 0) { ctx.fillStyle = rgb([200, 212, 255], .16 * SKY.flash); ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'source-over';
  const s = Math.sin(T * .09) * .5;
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(110 + s, 410, 1.8, 4.2 * fl, 0, 0, PI * 2); ctx.fill();
  const visible = Math.round(14 + dirt * 26);                                                 // the air is always a little dusty up here
  for (let i = 0; i < visible; i++) {
    const m = motes[i], tw = .35 + .3 * Math.sin(T * .03 + m.p);
    ctx.fillStyle = rgb(mix(C.beam, [255, 255, 255], .4), tw * (.5 + C.beamA * 2)); ctx.beginPath(); ctx.arc(m.x + 10, m.y - 80, 1, 0, PI * 2); ctx.fill();
  }
  ctx.fillStyle = `rgba(140,130,120,${.03 + dirt * .07})`; ctx.fillRect(0, 0, VW, VH);
  const v = ctx.createRadialGradient(200, 380, 150, 200, 380, 460);
  v.addColorStop(0, 'rgba(8,5,4,0)'); v.addColorStop(1, `rgba(8,5,4,${Math.max(.5, C.vig)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

// ---------- decorations for the attic ----------
function drawAtticDecor() {
  if (showsDecor('rocker')) {                            // the rocking chair, uncovered, gently rocking
    const rock = Math.sin(T * .03) * .04;
    ctx.save(); ctx.translate(192, 552); ctx.rotate(rock);
    ctx.strokeStyle = '#5a3824'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-44, -2); ctx.quadraticCurveTo(0, 12, 44, -6); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(-26, -56); ctx.moveTo(26, 0); ctx.lineTo(24, -56); ctx.moveTo(-28, -36); ctx.lineTo(-30, -130); ctx.moveTo(-6, -36); ctx.lineTo(-8, -130); ctx.stroke();
    ctx.lineWidth = 2; for (let y = -120; y < -60; y += 14) { ctx.beginPath(); ctx.moveTo(-29, y); ctx.lineTo(-7, y); ctx.stroke(); }
    rrect(-32, -62, 62, 8, 3, '#6b4a2a');
    rrect(-28, -74, 54, 12, 6, '#7a2a2e'); ctx.fillStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(-1, -68, 1.6, 0, PI * 2); ctx.fill();
    rrect(-30, -118, 22, 30, 6, '#7a2a2e');
    ctx.restore();
  }
  if (showsDecor('quilt')) {                             // a patchwork quilt over the trunks
    const cols = ['#c9584a', '#e8c77a', '#5f7f9a', '#8db3a5', '#d9a07a', '#9a6a8a'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      ctx.fillStyle = cols[(r * 2 + c) % 6]; const x = 58 + c * 11, y = 428 + r * 9 + Math.sin(c) * 1.5;
      ctx.fillRect(x, y, 11, 9);
    }
    ctx.fillStyle = cols[0]; poly([58, 455, 124, 455, 130, 498, 116, 490, 104, 500, 90, 490, 76, 500, 62, 490, 54, 498], '#c9584a');
    ctx.strokeStyle = 'rgba(255,250,235,.6)'; ctx.setLineDash([1.5, 1.5]); ctx.lineWidth = .6; ctx.strokeRect(58, 428, 66, 27); ctx.setLineDash([]);
  }
  if (showsDecor('herbs')) {                             // bundles of herbs and lavender drying from the tie beam
    for (const [x, kind] of [[78, 0], [112, 1], [146, 0], [254, 1], [288, 0], [322, 1]]) {
      const sw = Math.sin(T * .015 + x) * 1.2;
      ctx.strokeStyle = '#c9a77a'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, 217); ctx.lineTo(x + sw * .4, 226); ctx.stroke();
      ctx.fillStyle = '#b84a4a'; ctx.fillRect(x - 3 + sw * .4, 225, 6, 2);
      for (let k = -3; k <= 3; k++) {
        ctx.strokeStyle = kind ? '#6a7a4a' : '#5a7a4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + sw * .4, 227); ctx.lineTo(x + k * 2.4 + sw, 252 - Math.abs(k)); ctx.stroke();
        ctx.fillStyle = kind ? '#9a86c4' : '#6f8f5a';
        for (let t = .5; t <= 1; t += .25) { ctx.beginPath(); ctx.arc(x + sw * .4 + (k * 2.4 + sw - sw * .4) * t, 227 + (25 - Math.abs(k)) * t, kind ? 1.2 : 1.6, 0, PI * 2); ctx.fill(); }
      }
    }
  }
  if (showsDecor('rockinghorse')) {                      // a dappled wooden rocking horse, front right
    const rock = Math.sin(T * .025) * .05;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(306, 648, 44, 5, 0, 0, PI * 2); ctx.fill();
    ctx.save(); ctx.translate(306, 640); ctx.rotate(rock);
    ctx.strokeStyle = '#7a2a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-42, -4); ctx.quadraticCurveTo(0, 8, 42, -4); ctx.stroke();
    ctx.strokeStyle = '#efe5cc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-18, -24); ctx.moveTo(-8, 2); ctx.lineTo(-10, -24); ctx.moveTo(10, 2); ctx.lineTo(12, -24); ctx.moveTo(24, 0); ctx.lineTo(20, -24); ctx.stroke();
    ctx.fillStyle = '#efe5cc'; ctx.beginPath(); ctx.ellipse(0, -32, 28, 12, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#b8b0a0'; for (const [x, y] of [[-14, -34], [-2, -28], [10, -36], [18, -30]]) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(18, -40); ctx.quadraticCurveTo(30, -64, 40, -62); ctx.lineTo(46, -52); ctx.quadraticCurveTo(36, -50, 30, -36); ctx.closePath(); ctx.fillStyle = '#efe5cc'; ctx.fill();
    ctx.fillStyle = '#5a3824'; ctx.beginPath(); ctx.moveTo(24, -50); ctx.quadraticCurveTo(28, -66, 38, -66); ctx.lineTo(30, -46); ctx.closePath(); ctx.fill();   // mane
    ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.arc(40, -58, 1.3, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2a2e'; ctx.fillRect(-8, -46, 16, 6);
    ctx.strokeStyle = '#5a3824'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-28, -34); ctx.quadraticCurveTo(-40, -30, -36, -18); ctx.stroke();   // tail
    ctx.restore();
  }
  if (showsDecor('dollhouse')) {                         // a little dollhouse whose windows glow after dark
    const night = 1 - SKY.cur.day;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(28, 646, 76, 5);
    rrect(32, 586, 66, 62, 2, '#d9c6a5');
    poly([26, 588, 65, 556, 104, 588], '#7a2a2e'); ctx.fillStyle = '#5a1820'; ctx.fillRect(26, 586, 78, 3);
    ctx.fillStyle = '#5a3824'; ctx.fillRect(58, 626, 14, 22);
    for (const [x, y] of [[40, 596], [78, 596], [40, 622], [80, 622], [58, 570]]) {
      ctx.fillStyle = night > .3 ? `rgba(255,${200 + (x % 30)},120,${.6 + .4 * night})` : '#9cc0d2'; ctx.fillRect(x, y, 10, 10);
      ctx.strokeStyle = '#fffaf2'; ctx.lineWidth = 1; ctx.strokeRect(x, y, 10, 10);
    }
  }
}

Object.assign(ROOMS.attic, { garden: [200, 132], draw: drawAttic, decor: drawAtticDecor, light: drawAtticLight });
