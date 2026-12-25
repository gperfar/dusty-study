'use strict';
// The Dusty Study: the Conservatory, a Victorian glasshouse (spots, drawing, light and decorations).
// Scripts share one global scope and load in order (see index.html).

// ---------- where webs grow ----------
// The back wall is glass in iron bays 40 wide (x = 40..360), with transoms at y = 130, 220 and 310,
// above a brick knee wall (y = 400..520). Webs gather in pane corners, among the plants and under the furniture.
const CONSERVATORY_SPOTS = [
  corner(40, 40, 0, PI / 2, 70),            // top-left glass corner
  corner(360, 40, PI, PI / 2, 70),          // top-right glass corner
  corner(120, 130, 0, PI / 2, 34),          // pane corner below a transom
  corner(320, 130, PI, PI / 2, 34),         // pane corner below a transom
  orb(160, 220, 240, 310),                  // across the middle panes
  orb(80, 80, 160, 130),                    // in the arched upper bays
  orb(240, 130, 320, 220),                  // across two panes, right
  strands(130, 270, 40, 40, 110),           // hanging from the roof bars
  strands(96, 124, 154, 20, 55),            // under the left hanging basket
  strands(286, 314, 154, 20, 55),           // under the right hanging basket
  corner(152, 492, 0, PI / 2, 26),          // under the bench seat
  corner(264, 478, 0, PI / 2, 36),          // under the potting table, left
  corner(350, 478, PI, PI / 2, 36),         // under the potting table, right
  corner(40, 520, 0, -PI / 2, 50),          // floor corner, left
  corner(360, 520, PI, 1.5 * PI, 50),       // floor corner, right
  orb(56, 352, 136, 428),                   // between the palm fronds
  corner(200, 399, PI, 1.5 * PI, 30),       // where the middle mullion meets the stone coping
  corner(280, 399, 1.5 * PI, 2 * PI, 28),   // another mullion foot
  orb(304, 588, 362, 640),                  // among the potted plants
];
const CONSERVATORY_GIANT = CONSERVATORY_SPOTS.length;
CONSERVATORY_SPOTS.push(orb(44, 44, 356, 396, [24, 4], [14, 3]));   // the giant web, across the whole glass wall

ROOMS.conservatory = {
  id: 'conservatory', name: 'The Conservatory', short: 'Conservatory', cost: 8000, spots: CONSERVATORY_SPOTS,
  giant: CONSERVATORY_GIANT, max: 30, teaser: 'A Victorian glasshouse full of plants, shut up for years.',
  welcome: "The Conservatory is yours! Nobody has been in here for years… mind the dusty webs.",
};
ROOM_ORDER.push('conservatory');

DECOR.push(
  { id: 'lemon', room: 'conservatory', name: 'Lemon tree', desc: 'In a wooden planter. Smells of summer.', cost: 3500, at: [50, 600] },
  { id: 'orchids', room: 'conservatory', name: 'Orchids', desc: 'Pale and patient, on the potting table.', cost: 5000, at: [296, 430] },
  { id: 'armchair', room: 'conservatory', name: 'Wicker armchair', desc: 'With a sage cushion. The best seat for watching rain.', cost: 8000, at: [250, 610] },
  { id: 'lights', room: 'conservatory', name: 'String lights', desc: 'Strung along the roof. Glow softly after dark.', cost: 12000, at: [200, 60] },
  { id: 'fountain', room: 'conservatory', name: 'Stone fountain', desc: 'A little basin of trickling water.', cost: 18000, at: [155, 620] },
);

// ---------- drawing ----------
const IRON = '#1d2622', IRON_HI = '#34453c';
const sideY = y => (y - 40) * (700 / 480);              // where a back-wall height meets the outer edge of a side wall
const FLOOR_ROWS = [520, 540, 563, 590, 621, 657, 700];

function glassPath() {                                   // roof, back wall and the upper side walls: everything that's glass
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(400, 0); ctx.lineTo(360, 40); ctx.lineTo(40, 40); ctx.closePath();
  ctx.rect(40, 40, 320, 360);
  ctx.moveTo(0, 0); ctx.lineTo(40, 40); ctx.lineTo(40, 400); ctx.lineTo(0, sideY(400)); ctx.closePath();
  ctx.moveTo(400, 0); ctx.lineTo(360, 40); ctx.lineTo(360, 400); ctx.lineTo(400, sideY(400)); ctx.closePath();
}

function drawConservatory() {
  const C = SKY.cur;
  // the sky through all the glass, with the garden outside
  ctx.save(); glassPath(); ctx.clip();
  drawSky(0, 0, 400, sideY(400), C => {
    const g = mix(C.roof, [34, 62, 44], .55);
    ctx.fillStyle = rgb(mix(g, [10, 14, 12], .2));
    ctx.beginPath(); ctx.ellipse(300, 300, 42, 70, 0, 0, PI * 2); ctx.ellipse(272, 330, 30, 46, 0, 0, PI * 2); ctx.fill();   // a garden tree
    ctx.fillRect(296, 330, 6, 80);
    ctx.fillStyle = rgb(g);
    for (let x = -10; x < 420; x += 26) { ctx.beginPath(); ctx.ellipse(x, 392, 18, 22 + (x % 3) * 4, 0, 0, PI * 2); ctx.fill(); }  // hedges
  });
  ctx.fillStyle = 'rgba(200,232,220,.06)'; ctx.fillRect(0, 0, 400, 560);                       // a faint green tint in the glass
  ctx.restore();
  if (dozing) drawBlinds();                              // asleep (sleep.js)

  // the iron frame
  ctx.lineCap = 'butt';
  ctx.strokeStyle = IRON; ctx.lineWidth = 2.5;
  for (let xb = 40; xb <= 360; xb += 40) { ctx.beginPath(); ctx.moveTo(200 + (xb - 200) * 1.25, 0); ctx.lineTo(xb, 40); ctx.stroke(); }   // roof bars
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 40); ctx.lineTo(360, 40); ctx.stroke();
  ctx.lineWidth = 3;
  for (let x = 40; x <= 360; x += 40) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 400); ctx.stroke(); }                     // mullions
  ctx.lineWidth = 2.5;
  for (const y of [130, 220, 310]) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(360, y); ctx.stroke(); }                      // transoms
  ctx.lineWidth = 1.8;
  for (let x = 40; x < 360; x += 40) { ctx.beginPath(); ctx.moveTo(x, 82); ctx.quadraticCurveTo(x + 20, 56, x + 40, 82); ctx.stroke(); }   // arched tops
  for (const s of [-1, 1]) {                                                                                     // side-wall glazing bars
    const ex = s < 0 ? 0 : 400, bx = s < 0 ? 40 : 360;
    for (const y of [130, 220, 310]) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(ex, sideY(y)); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(bx + (ex - bx) * .5, 20); ctx.lineTo(bx + (ex - bx) * .5, (400 + sideY(400)) / 2); ctx.stroke();
  }
  ctx.strokeStyle = IRON_HI; ctx.lineWidth = .7;
  for (let x = 40; x <= 360; x += 40) { ctx.beginPath(); ctx.moveTo(x - 1, 42); ctx.lineTo(x - 1, 398); ctx.stroke(); }

  // brick knee wall with a stone coping
  ctx.fillStyle = '#8a5a44'; ctx.fillRect(40, 400, 320, 120);
  poly([0, sideY(400), 40, 400, 40, 520, 0, 700], '#734a39'); poly([400, sideY(400), 360, 400, 360, 520, 400, 700], '#734a39');
  ctx.strokeStyle = 'rgba(60,34,24,.55)'; ctx.lineWidth = 1;
  for (let y = 410, r = 0; y < 520; y += 10, r++) {
    ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(360, y); ctx.stroke();
    for (let x = 40 + (r % 2) * 11; x < 360; x += 22) { ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y); ctx.stroke(); }
  }
  rrect(34, 394, 332, 9, 1.5, '#cbbba1'); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(36, 402, 328, 3);
  if (C.snow > .02) { ctx.fillStyle = rgb([244, 246, 252], .9 * C.snow); ctx.beginPath(); ctx.roundRect(35, 391, 330, 4, 2); ctx.fill(); }

  // floor: terracotta and cream tiles
  for (let r = 0; r < FLOOR_ROWS.length - 1; r++) {
    const ya = FLOOR_ROWS[r], yb = FLOOR_ROWS[r + 1], ta = (ya - 520) / 180, tb = (yb - 520) / 180;
    for (let c = 0; c < 8; c++) {
      const xa = 40 + c * 40, xc = xa + 40, at = (x, t) => 200 + (x - 200) * (1 + .25 * t);
      poly([at(xa, ta), ya, at(xc, ta), ya, at(xc, tb), yb, at(xa, tb), yb], (r + c) % 2 ? '#9a5636' : '#cbb792');
    }
  }
  ctx.strokeStyle = 'rgba(70,40,25,.25)'; ctx.lineWidth = .8;
  for (const y of FLOOR_ROWS) { const t = (y - 520) / 180; ctx.beginPath(); ctx.moveTo(200 - 160 * (1 + .25 * t), y); ctx.lineTo(200 + 160 * (1 + .25 * t), y); ctx.stroke(); }
  floorEdge(); contactShadows('conservatory');

  drawPalm();
  drawBench();
  drawPottingTable();
  drawBasket(110, C); drawBasket(300, C);
  // the hanging lantern (its flame and glow are drawn with the light)
  ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 1.3; ctx.setLineDash([2.5, 1.5]);
  ctx.beginPath(); ctx.moveTo(200, 40); ctx.lineTo(200, 112); ctx.stroke(); ctx.setLineDash([]);
  poly([192, 112, 208, 112, 212, 118, 188, 118], '#2a2a26');
  ctx.fillStyle = 'rgba(255,226,160,.28)'; ctx.fillRect(190, 118, 20, 20);
  ctx.strokeStyle = '#2a2a26'; ctx.lineWidth = 1.5; ctx.strokeRect(190, 118, 20, 20);
  ctx.beginPath(); ctx.moveTo(200, 118); ctx.lineTo(200, 138); ctx.stroke();
  poly([188, 138, 212, 138, 206, 144, 194, 144], '#2a2a26');
  rrect(197.5, 126, 5, 10, 1, '#efe5cc');
  // potted plants at the front
  drawPot(318, 640, 20, '#a95f3b'); drawFern(318, 616, 1);
  drawPot(352, 652, 16, '#8f4c33');
  for (const [x, y] of [[344, 628], [352, 622], [360, 630], [348, 636], [358, 638]]) { ctx.fillStyle = '#3f6a3a'; ctx.beginPath(); ctx.ellipse(x, y + 4, 5, 3, 0, 0, PI * 2); ctx.fill(); }
  for (const [x, y] of [[346, 624], [355, 619], [361, 627], [351, 631]]) { ctx.fillStyle = '#c8424a'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, PI * 2); ctx.fill(); }   // geraniums
}

function drawPot(x, y, w, col) {
  poly([x - w / 2, y - w * .9, x + w / 2, y - w * .9, x + w * .38, y, x - w * .38, y], col);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x - w / 2 - 1, y - w * .9 - 2, w + 2, 4);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, w * .45, 2, 0, 0, PI * 2); ctx.fill();
}
function drawFern(x, y, s) {
  const sw = Math.sin(T * .02 + x) * .6;
  for (let i = 0; i < 7; i++) {
    const a = -PI / 2 + (i - 3) * .38, ex = x + Math.cos(a) * 26 * s + sw, ey = y + Math.sin(a) * 22 * s + Math.abs(i - 3) * 3;
    ctx.strokeStyle = '#3f6a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (ex - x) * .5, ey - 6, ex, ey); ctx.stroke();
    ctx.fillStyle = '#4f8a4e';
    for (let t = .3; t <= 1; t += .14) { const px = x + (ex - x) * t, py = y + (ey - 6 - y) * t * (2 - t) + (ey - (ey - 6)) * t * t; ctx.beginPath(); ctx.ellipse(px, py, 2.8 * (1.2 - t * .6), 1.1, a + 1.2, 0, PI * 2); ctx.fill(); }
  }
}
function drawPalm() {                                    // a kentia palm in a big terracotta urn, left of the bench
  const sw = Math.sin(T * .01) * 1.2;
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(92, 552); ctx.quadraticCurveTo(90, 490, 96 + sw * .3, 432); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,26,14,.5)'; ctx.lineWidth = 1;
  for (let y = 545; y > 440; y -= 9) { ctx.beginPath(); ctx.moveTo(89, y); ctx.lineTo(96, y - 2); ctx.stroke(); }
  const fronds = [[36, 404], [44, 360], [76, 338], [118, 344], [150, 372], [162, 420], [26, 448], [128, 452]];
  for (const [fx, fy] of fronds) {
    const ex = fx + sw, ey = fy, mx = (96 + ex) / 2, my = Math.min(432, ey) - 26;
    ctx.strokeStyle = '#3a6a3e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(96, 432); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    for (let t = .2; t <= .98; t += .07) {
      const px = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * 432 + 2 * (1 - t) * t * my + t * t * ey;
      const dx = 2 * (1 - t) * (mx - 96) + 2 * t * (ex - mx), dy = 2 * (1 - t) * (my - 432) + 2 * t * (ey - my), d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d, ny = dx / d, len = 11 * (1 - t * .55);
      ctx.strokeStyle = t * 10 % 2 < 1 ? '#4f8a4e' : '#3f7a44'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + nx * len + dx / d * 3, py + ny * len + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - nx * len + dx / d * 3, py - ny * len + 4); ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.moveTo(60, 548); ctx.lineTo(124, 548); ctx.quadraticCurveTo(122, 580, 108, 598); ctx.lineTo(76, 598); ctx.quadraticCurveTo(62, 580, 60, 548); ctx.closePath();
  ctx.fillStyle = '#b8714a'; ctx.fill();
  ctx.fillStyle = '#c9845c'; ctx.fillRect(57, 544, 70, 7); ctx.fillStyle = 'rgba(255,230,200,.15)'; ctx.fillRect(66, 552, 6, 36);
  ctx.strokeStyle = 'rgba(90,40,20,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(64, 566); ctx.lineTo(120, 566); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(92, 600, 22, 3.5, 0, 0, PI * 2); ctx.fill();
}
function drawBench() {                                   // a wrought-iron garden bench against the knee wall
  ctx.strokeStyle = IRON; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.strokeRect(152, 440, 96, 46);
  for (let x = 164; x < 248; x += 12) { ctx.beginPath(); ctx.moveTo(x, 442); ctx.lineTo(x, 484); ctx.stroke(); }
  ctx.lineWidth = 1.4;
  for (let x = 170; x < 240; x += 24) { ctx.beginPath(); ctx.arc(x, 452, 5, 0, PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 12, 474, 4, 0, PI * 2); ctx.stroke(); }
  rrect(146, 486, 108, 7, 2, '#6b4a2a'); ctx.fillStyle = 'rgba(255,220,180,.12)'; ctx.fillRect(148, 486, 104, 1.5);
  ctx.strokeStyle = IRON; ctx.lineWidth = 2.6;
  for (const [x0, x1] of [[150, 146], [250, 254]]) { ctx.beginPath(); ctx.moveTo(x0, 492); ctx.quadraticCurveTo(x1 - (x1 - x0) * 3, 512, x1, 532); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(160, 492); ctx.lineTo(158, 524); ctx.moveTo(240, 492); ctx.lineTo(242, 524); ctx.stroke();
}
function drawPottingTable() {                            // a weathered potting table with seedlings and a watering can
  ctx.fillStyle = '#5a3a26'; ctx.fillRect(266, 478, 6, 52); ctx.fillRect(344, 478, 6, 52);
  rrect(264, 508, 88, 5, 1, '#6b4a2a');
  drawPot(282, 507, 13, '#a95f3b'); drawPot(300, 507, 13, '#8f4c33'); drawPot(291, 499, 11, '#b8714a');   // stacked spare pots
  rrect(260, 470, 96, 9, 1.5, '#7a5236'); woodGrain(260, 471, 96, 8, 601); ctx.fillStyle = 'rgba(255,220,180,.15)'; ctx.fillRect(262, 470, 92, 1.5);
  for (const x of [274, 296]) {
    drawPot(x, 470, 14, '#a95f3b');
    ctx.strokeStyle = '#4f7a45'; ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x, 458); ctx.lineTo(x + i * 3, 451); ctx.stroke(); ctx.fillStyle = '#5e9152'; ctx.beginPath(); ctx.ellipse(x + i * 3.4, 450, 2.4, 1.3, i * .6, 0, PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = '#3f6a54'; ctx.beginPath(); ctx.roundRect(322, 452, 22, 18, 3); ctx.fill();          // watering can
  ctx.strokeStyle = '#3f6a54'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(322, 460); ctx.lineTo(310, 448); ctx.stroke();
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(333, 452, 7, PI, 0); ctx.stroke();
  ctx.fillStyle = '#b8914f'; ctx.fillRect(307, 445, 5, 3);
}
function drawBasket(x, C) {                              // a hanging basket of trailing fuchsias
  ctx.strokeStyle = '#4a4440'; ctx.lineWidth = .8;
  for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + dx, 140); ctx.stroke(); }
  const sw = Math.sin(T * .013 + x) * 1.2;
  for (let v = 0; v < 6; v++) {
    const vx = x - 12 + v * 5, len = 30 + (v * 13) % 28;
    ctx.strokeStyle = '#3f6a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(vx, 148); ctx.quadraticCurveTo(vx + sw, 148 + len * .6, vx + sw * 1.6, 148 + len); ctx.stroke();
    for (let t = .25; t <= 1; t += .25) { ctx.fillStyle = '#4f8a4e'; ctx.beginPath(); ctx.ellipse(vx + sw * 1.6 * t + (t * 8 % 2 ? 2 : -2), 148 + len * t, 2.4, 1.4, .4, 0, PI * 2); ctx.fill(); }
    if (v % 2 === 0) { ctx.fillStyle = '#d9668a'; ctx.beginPath(); ctx.ellipse(vx + sw * 1.6, 150 + len, 2, 3.2, 0, 0, PI * 2); ctx.fill(); ctx.fillStyle = '#7a4a9a'; ctx.fillRect(vx + sw * 1.6 - .6, 152 + len, 1.2, 3); }
  }
  ctx.beginPath(); ctx.moveTo(x - 15, 140); ctx.lineTo(x + 15, 140); ctx.quadraticCurveTo(x + 13, 156, x, 157); ctx.quadraticCurveTo(x - 13, 156, x - 15, 140); ctx.closePath();
  ctx.fillStyle = '#8a6a44'; ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.lineWidth = .7; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 13 + i, 144 + i * 4); ctx.lineTo(x + 13 - i, 144 + i * 4); ctx.stroke(); }
  ctx.fillStyle = '#4f8a4e'; ctx.beginPath(); ctx.ellipse(x, 139, 15, 4, 0, 0, PI * 2); ctx.fill();
}

// ---------- light: a glass room is lit by the sky ----------
function drawConservatoryLight(dirt) {
  const C = SKY.cur, fl = flick(), night = 1 - C.day;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgb(C.room, C.roomA * 1.1); ctx.fillRect(0, 0, VW, VH);                     // daylight from every side
  for (const [x0, x1] of [[90, 140], [190, 240], [290, 330]]) {                               // soft shafts of sun through the glass
    const g = ctx.createLinearGradient(0, 60, 0, 680);
    const bc = beamCol(), lean = -70 - SUN.slant * 110;
    g.addColorStop(0, rgb(bc, C.beamA * .55)); g.addColorStop(1, rgb(bc, 0));
    poly([x0, 60, x1, 60, x1 + lean + 10, 680, x0 + lean - 10, 680], g);
  }
  let r = ctx.createRadialGradient(200, 130, 3, 200, 150, 170);                                // the lantern, mostly after dark
  r.addColorStop(0, `rgba(255,190,110,${(.1 + .22 * night) * fl})`); r.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = r; ctx.fillRect(0, 0, VW, VH);
  if (SKY.flash > 0) { ctx.fillStyle = rgb([200, 212, 255], .3 * SKY.flash); ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'source-over';
  const sway = Math.sin(T * .09) * .5;
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(200 + sway, 123, 2, 4.5 * fl, 0, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.ellipse(200 + sway * .7, 124, 1, 2.2, 0, 0, PI * 2); ctx.fill();
  const visible = Math.round(6 + dirt * 34);                                                   // dust motes in the light
  for (let i = 0; i < visible; i++) {
    const m = motes[i], tw = .3 + .3 * Math.sin(T * .03 + m.p);
    ctx.fillStyle = rgb(mix(C.beam, [255, 255, 255], .4), tw * (.5 + C.beamA * 2)); ctx.beginPath(); ctx.arc(m.x, m.y - 120, .9, 0, PI * 2); ctx.fill();
  }
  if (dirt > 0) { ctx.fillStyle = `rgba(140,130,120,${dirt * .07})`; ctx.fillRect(0, 0, VW, VH); }
  const v = ctx.createRadialGradient(200, 330, 170, 200, 360, 470);
  v.addColorStop(0, 'rgba(8,5,4,0)'); v.addColorStop(1, `rgba(8,5,4,${C.vig * .9})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

// ---------- decorations for the conservatory ----------
function drawConservatoryDecor() {
  if (showsDecor('lights')) {                            // string lights along the roof, glowing after dark
    const night = 1 - SKY.cur.day;
    for (let seg = 0; seg < 4; seg++) {
      const xa = 40 + seg * 80, xb = xa + 80;
      ctx.strokeStyle = '#2a2622'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(xa, 44); ctx.quadraticCurveTo((xa + xb) / 2, 70, xb, 44); ctx.stroke();
      for (let i = 1; i < 8; i++) {
        const t = i / 8, x = xa + (xb - xa) * t, y = 44 + 26 * 2 * t * (1 - t) * 1.0 + 1;
        const tw = .6 + .4 * Math.sin(T * .04 + i * 1.7 + seg);
        if (night > .2) { const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, `rgba(255,214,140,${.35 * night * tw})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18); }
        ctx.fillStyle = `rgba(255,${200 + 30 * tw | 0},140,${.5 + .5 * night * tw})`; ctx.beginPath(); ctx.arc(x, y + 1.5, 1.7, 0, PI * 2); ctx.fill();
      }
    }
  }
  if (showsDecor('orchids')) {                           // orchids on the potting table
    drawPot(316, 470, 13, '#e9dcbc');
    ctx.fillStyle = '#3f6a3a'; ctx.beginPath(); ctx.ellipse(310, 458, 7, 2.4, -.3, 0, PI * 2); ctx.ellipse(322, 459, 7, 2.4, .3, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a6a3a'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(316, 458); ctx.quadraticCurveTo(314, 424, 298, 420); ctx.stroke();
    for (const [x, y] of [[312, 432], [306, 425], [299, 421], [292, 423]]) {
      ctx.fillStyle = '#f3e4ef'; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 2.2, 1.4, a, 0, PI * 2); ctx.fill(); }
      ctx.fillStyle = '#b8507a'; ctx.beginPath(); ctx.arc(x, y + .5, 1.1, 0, PI * 2); ctx.fill();
    }
  }
  if (showsDecor('lemon')) {                             // a lemon tree in a wooden planter, front left
    rrect(22, 648, 52, 34, 2, '#6b4a2a'); ctx.fillStyle = '#7a5236'; ctx.fillRect(20, 644, 56, 6);
    ctx.strokeStyle = 'rgba(40,26,14,.5)'; ctx.lineWidth = 1; for (const x of [35, 48, 61]) { ctx.beginPath(); ctx.moveTo(x, 650); ctx.lineTo(x, 682); ctx.stroke(); }
    ctx.strokeStyle = '#5a3e2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(48, 645); ctx.lineTo(48, 600); ctx.stroke();
    const sw = Math.sin(T * .012) * .8;
    for (const [x, y, r] of [[48, 584, 24], [34, 594, 15], [62, 592, 16], [48, 568, 15]]) { ctx.fillStyle = '#3f6a3a'; ctx.beginPath(); ctx.arc(x + sw, y, r, 0, PI * 2); ctx.fill(); }
    ctx.fillStyle = '#4f7a45'; for (const [x, y] of [[40, 576], [56, 580], [46, 596], [30, 590], [62, 596], [50, 562]]) { ctx.beginPath(); ctx.ellipse(x + sw, y, 5, 2.6, (x + y) % 3, 0, PI * 2); ctx.fill(); }
    ctx.fillStyle = '#f2d24a'; for (const [x, y] of [[38, 586], [56, 574], [62, 598], [44, 600], [50, 570], [28, 596]]) { ctx.beginPath(); ctx.ellipse(x + sw, y, 3.2, 2.5, .4, 0, PI * 2); ctx.fill(); }
  }
  if (showsDecor('fountain')) {                          // a small stone fountain, front centre
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(155, 676, 36, 6, 0, 0, PI * 2); ctx.fill();
    poly([124, 650, 186, 650, 180, 674, 130, 674], '#b8ab94');
    ctx.fillStyle = '#cbbfa6'; ctx.beginPath(); ctx.ellipse(155, 650, 32, 7, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#5b7f8a'; ctx.beginPath(); ctx.ellipse(155, 650, 27, 5, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,250,.5)'; ctx.lineWidth = .7;
    for (let i = 0; i < 3; i++) { const r = ((T * .3 + i * 9) % 26); ctx.globalAlpha = 1 - r / 26; ctx.beginPath(); ctx.ellipse(155, 650, r, r * .18, 0, 0, PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
    rrect(151, 620, 8, 30, 2, '#b8ab94'); ctx.fillStyle = '#cbbfa6'; ctx.beginPath(); ctx.ellipse(155, 620, 12, 3.4, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(200,230,245,.75)'; ctx.lineWidth = 1;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(155, 617); ctx.quadraticCurveTo(155 + s * 9, 606, 155 + s * 14, 646); ctx.stroke(); }
    ctx.fillStyle = 'rgba(220,240,250,.8)'; for (let i = 0; i < 4; i++) { const t = (T * .05 + i * .25) % 1; ctx.beginPath(); ctx.arc(155 + (i % 2 ? 1 : -1) * (6 + 8 * t), 610 + 36 * t * t, .9, 0, PI * 2); ctx.fill(); }
  }
  if (showsDecor('armchair')) {                          // a wicker armchair with a sage cushion, front right of centre
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(250, 672, 38, 6, 0, 0, PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(218, 640); ctx.quadraticCurveTo(212, 574, 250, 566); ctx.quadraticCurveTo(288, 574, 282, 640); ctx.closePath();
    ctx.fillStyle = '#b8925c'; ctx.fill();
    ctx.strokeStyle = 'rgba(110,80,40,.45)'; ctx.lineWidth = .8;
    for (let y = 578; y < 640; y += 5) { ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(280, y); ctx.stroke(); }
    rrect(214, 632, 72, 26, 6, '#b8925c'); rrect(206, 612, 14, 46, 6, '#a8824c'); rrect(280, 612, 14, 46, 6, '#a8824c');
    rrect(222, 626, 56, 13, 5, '#8db3a5'); rrect(228, 596, 44, 30, 8, '#9cc0b2');
    ctx.fillStyle = '#5a3e2b'; ctx.fillRect(214, 656, 5, 14); ctx.fillRect(281, 656, 5, 14);
  }
}

Object.assign(ROOMS.conservatory, { garden: [330, 250], draw: drawConservatory, decor: drawConservatoryDecor, light: drawConservatoryLight });
