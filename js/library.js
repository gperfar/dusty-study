'use strict';
// The Dusty Study: the Library, two storeys of books with a gallery, a ladder and a fire (spots, drawing, light, decorations).
// Scripts share one global scope and load in order (see index.html).

// Layout: upper storey y = 40..246 (shelves either side of a tall arched window), gallery rail y = 246..270,
// lower storey y = 270..520 (shelves, two columns, the fireplace in the middle), floor 520..700.
const LIB_WIN = { x0: 168, x1: 232, top: 62, spring: 100, bottom: 238 };
const LADDER = { top: [292, 266], bottom: [322, 560], width: 22 };

// ---------- where webs grow ----------
const LIBRARY_SPOTS = [
  corner(40, 40, 0, PI / 2, 70),            // ceiling corner, left
  corner(360, 40, PI, PI / 2, 70),          // ceiling corner, right
  corner(168, 238, -PI / 2, 0, 26),         // inside the window, bottom left
  corner(232, 238, PI, 1.5 * PI, 26),       // inside the window, bottom right
  orb(50, 120, 150, 200),                   // across an upper shelf bay, left
  orb(250, 70, 350, 150),                   // across an upper shelf bay, right
  orb(56, 280, 136, 348),                   // across a lower shelf, left
  corner(153, 270, 0, PI / 2, 30),          // under the gallery, beside the left column
  corner(247, 270, PI, PI / 2, 30),         // under the gallery, beside the right column
  strands(170, 230, 270, 18, 60),           // hanging from the gallery, in front of the painting
  strands(80, 140, 40, 40, 120),            // from the ceiling
  strands(300, 318, 330, 14, 40),           // from a ladder rung
  corner(150, 385, 0, PI / 2, 24),          // under the mantelpiece, left
  corner(250, 385, PI, PI / 2, 24),         // under the mantelpiece, right
  corner(62, 612, 0, -PI / 2, 22),          // by the armchair's leg
  corner(40, 520, 0, -PI / 2, 50),          // floor corner, left
  corner(360, 520, PI, 1.5 * PI, 50),       // floor corner, right
  corner(40, 246, 0, -PI / 2, 40),          // above the gallery rail, left
  corner(360, 246, PI, 1.5 * PI, 40),       // above the gallery rail, right
  orb(264, 290, 352, 360),                  // across a lower shelf, right
];
const LIBRARY_GIANT = LIBRARY_SPOTS.length;
LIBRARY_SPOTS.push(orb(44, 44, 356, 244, [24, 4], [13, 3]));   // the giant web, across the whole upper storey

ROOMS.library = {
  id: 'library', name: 'The Library', short: 'Library', cost: 20000, spots: LIBRARY_SPOTS,
  giant: LIBRARY_GIANT, max: 32, teaser: 'Two storeys of books, a gallery, a rolling ladder and a real fire.',
  welcome: 'The Library is yours! Two storeys of books, and dust on every one of them.',
};
ROOM_ORDER.push('library');

DECOR.push(
  { id: 'candelabra', room: 'library', name: 'Candelabra', desc: 'Three candles on the mantelpiece.', cost: 6000, at: [200, 352] },
  { id: 'galleryivy', room: 'library', name: 'Ivy on the gallery', desc: 'Trailing over the railing, a little wild.', cost: 9000, at: [200, 272] },
  { id: 'footstool', room: 'library', name: 'Velvet footstool', desc: 'With an open book and a pair of spectacles.', cost: 12000, at: [176, 600] },
  { id: 'floorlamp', room: 'library', name: 'Brass floor lamp', desc: 'A warm pool of light by the reading chair.', cost: 15000, at: [44, 462] },
  { id: 'stainedglass', room: 'library', name: 'Stained-glass window', desc: 'Ruby, emerald and gold, glowing in the sun.', cost: 22000, at: [200, 140] },
);

// ---------- drawing ----------
const shelfCache = {};
// Books for one shelf unit, generated once per unit so the shelves stay put.
function shelfBooks(key, x0, y0, x1, y1, rows, seed) {
  if (shelfCache[key]) return shelfCache[key];
  const R = rng(seed), out = [], rh = (y1 - y0) / rows;
  const cols = ['#5a1820', '#2f4a3a', '#3a2a4a', '#6b4a2a', '#1f3040', '#7a2a2e', '#4a3a22', '#2a3a30', '#5a4a2a'];
  for (let r = 0; r < rows; r++) {
    const bot = y0 + (r + 1) * rh - 4, top = y0 + r * rh + 3;
    let x = x0 + 3;
    while (x < x1 - 6) {
      if (R() < .05) { x += 5 + R() * 6; continue; }                       // a gap
      if (R() < .06 && x < x1 - 22) {                                       // a little stack lying flat
        let y = bot; for (let i = 0; i < 3; i++) { const h = 3.5 + R() * 2; y -= h; out.push([x + R() * 2, y, 16, h - .4, cols[Math.floor(R() * cols.length)], 1]); }
        x += 19; continue;
      }
      const w = 3.5 + Math.floor(R() * 5), h = (bot - top) * (.55 + R() * .4);
      out.push([x, bot - h, w - .6, h, cols[Math.floor(R() * cols.length)]]); x += w;
    }
  }
  return (shelfCache[key] = out);
}
function drawShelves(key, x0, y0, x1, y1, rows, seed) {
  ctx.fillStyle = '#1b110b'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (const [x, y, w, h, c, flat] of shelfBooks(key, x0, y0, x1, y1, rows, seed)) {
    ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(201,164,92,.7)';
    if (flat) ctx.fillRect(x + 2, y + .6, 1, h - 1.2); else { ctx.fillRect(x + .5, y + 3, w - 1, .9); if (h > 14) ctx.fillRect(x + .5, y + h - 5, w - 1, .9); }
  }
  const rh = (y1 - y0) / rows;
  for (let r = 1; r <= rows; r++) { const y = y0 + r * rh - 4; ctx.fillStyle = '#4a2f20'; ctx.fillRect(x0, y, x1 - x0, 4); ctx.fillStyle = '#6b4630'; ctx.fillRect(x0, y, x1 - x0, 1); }
  ctx.fillStyle = '#3a2418'; ctx.fillRect(x0 - 3, y0, 4, y1 - y0); ctx.fillRect(x1 - 1, y0, 4, y1 - y0);
}
function libArch() {
  const { x0, x1, top, spring, bottom } = LIB_WIN, m = (x0 + x1) / 2;
  ctx.beginPath(); ctx.moveTo(x0, bottom); ctx.lineTo(x0, spring); ctx.quadraticCurveTo(x0, top, m, top); ctx.quadraticCurveTo(x1, top, x1, spring); ctx.lineTo(x1, bottom); ctx.closePath();
}

function drawLibrary() {
  const C = SKY.cur;
  // coffered ceiling and panelled walls
  poly([0, 0, 400, 0, 360, 40, 40, 40], '#24170f');
  ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 3;
  for (const t of [.33, .66]) { ctx.beginPath(); ctx.moveTo(400 * t, 0); ctx.lineTo(40 + 320 * t, 40); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(380, 20); ctx.stroke();
  poly([0, 0, 40, 40, 40, 520, 0, 700], '#2c1c12'); poly([400, 0, 360, 40, 360, 520, 400, 700], '#2c1c12');
  ctx.strokeStyle = 'rgba(80,52,34,.6)'; ctx.lineWidth = 2;                                      // shelf lines on the side walls
  for (let y = 80; y < 520; y += 40) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(0, (y - 40) * (700 / 480)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(360, y); ctx.lineTo(400, (y - 40) * (700 / 480)); ctx.stroke(); }
  ctx.fillStyle = '#3a2418'; ctx.fillRect(40, 40, 320, 480);

  // upper storey: shelves either side of the tall window
  drawShelves('upL', 44, 48, 156, 244, 4, 11); drawShelves('upR', 244, 48, 356, 244, 4, 23);
  ctx.fillStyle = '#3a281d'; ctx.beginPath(); ctx.roundRect(160, 54, 80, 192, [36, 36, 2, 2]); ctx.fill();   // window surround
  ctx.save(); libArch(); ctx.clip();
  drawSky(LIB_WIN.x0, LIB_WIN.top, LIB_WIN.x1 - LIB_WIN.x0, LIB_WIN.bottom - LIB_WIN.top, C => {
    poly([168, 238, 168, 214, 184, 206, 196, 212, 212, 200, 232, 210, 232, 238], rgb(C.roof));        // rooftops and a spire
    poly([205, 205, 209, 176, 213, 205], rgb(C.roof));
  });
  ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = .7;
  for (let k = -100; k < 120; k += 12) { ctx.beginPath(); ctx.moveTo(168 + k, 60); ctx.lineTo(168 + k + 120, 240); ctx.moveTo(232 - k, 60); ctx.lineTo(232 - k - 120, 240); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#3a281d'; ctx.fillRect(198, 64, 4, 176); ctx.fillRect(168, 150, 64, 3);

  // the gallery: floor, rail and balusters
  ctx.fillStyle = '#4a2f20'; ctx.fillRect(40, 262, 320, 9); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(40, 271, 320, 4);
  ctx.fillStyle = '#4a2f20'; for (let x = 44; x < 358; x += 9) ctx.fillRect(x, 251, 2.6, 11);
  rrect(38, 244, 324, 7, 2, '#5a3824'); ctx.fillStyle = '#7a5236'; ctx.fillRect(40, 244, 320, 1.5);

  // lower storey: shelves, two columns, the chimney breast
  drawShelves('loL', 44, 276, 142, 518, 5, 37); drawShelves('loR', 258, 276, 356, 518, 5, 53);
  for (const x of [142, 250]) { rrect(x, 270, 8, 250, 1, '#4a2f20'); ctx.fillStyle = '#6b4630'; ctx.fillRect(x, 270, 1.5, 250); }
  ctx.fillStyle = '#5e5248'; ctx.fillRect(150, 275, 100, 245);
  ctx.strokeStyle = 'rgba(30,22,16,.45)'; ctx.lineWidth = 1;
  for (let y = 285, r = 0; y < 520; y += 14, r++) {
    ctx.beginPath(); ctx.moveTo(150, y); ctx.lineTo(250, y); ctx.stroke();
    for (let x = 150 + (r % 2) * 14; x < 250; x += 28) { ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y); ctx.stroke(); }
  }
  // a seascape above the mantel
  rrect(166, 292, 68, 60, 2, '#a98445'); ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 1; ctx.strokeRect(169, 295, 62, 54);
  ctx.fillStyle = '#2a3a44'; ctx.fillRect(172, 298, 56, 48); ctx.fillStyle = '#3e5560'; ctx.fillRect(172, 326, 56, 20);
  poly([190, 326, 196, 306, 199, 326], '#d9cfb8'); poly([199, 326, 202, 312, 207, 326], '#c9bfa8'); ctx.fillStyle = '#4a3020'; ctx.fillRect(188, 326, 22, 3);
  // mantelpiece and the fire
  rrect(138, 376, 124, 9, 1.5, '#5a3824'); ctx.fillStyle = '#7a5236'; ctx.fillRect(138, 376, 124, 1.5);
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(150, 385, 100, 8);
  ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.moveTo(166, 520); ctx.lineTo(166, 446); ctx.quadraticCurveTo(200, 418, 234, 446); ctx.lineTo(234, 520); ctx.closePath(); ctx.fill();
  drawFire();
  rrect(150, 516, 100, 9, 1.5, '#8a7d70');                                                    // hearth stone
  rrect(40, 506, 102, 14, 0, '#24170f'); rrect(258, 506, 102, 14, 0, '#24170f');               // baseboards

  // floor: dark oak, and a green rug before the fire
  poly([40, 520, 360, 520, 400, 700, 0, 700], '#3f291b');
  ctx.strokeStyle = 'rgba(0,0,0,.32)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) { const x = 40 + i * 40; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(200 + (x - 200) * 1.25, 700); ctx.stroke(); }
  woodFloor(8, 72);
  ctx.fillStyle = '#2f4a3a'; ctx.beginPath(); ctx.ellipse(200, 600, 112, 30, 0, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(200, 600, 100, 24, 0, 0, PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(184,145,79,.5)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(200, 600, 60, 13, 0, 0, PI * 2); ctx.stroke();
  contactShadows('library');

  drawLadder();
  drawWingChair();
}

function drawFire() {                                    // logs and flickering flames in the grate
  ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.roundRect(176, 502, 48, 8, 4); ctx.fill(); ctx.beginPath(); ctx.roundRect(182, 496, 38, 7, 3.5); ctx.fill();
  ctx.fillStyle = '#ff7a2a'; ctx.fillRect(180, 508, 40, 3);
  const layers = [['#c8401a', 1, 30], ['#ff8a2a', .8, 24], ['#ffc24a', .58, 17], ['#fff0b8', .32, 9]];
  for (const [col, s, hMax] of layers) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(176 + (1 - s) * 22, 506);
    for (let i = 0; i <= 6; i++) {
      const x = 176 + (1 - s) * 22 + i * (48 * s) / 6, h = hMax * (.55 + .45 * Math.abs(Math.sin(T * .17 + i * 1.9 + s * 3))) * (1 + .7 * Math.max(0, 1 - (T - fireT) / 90)) * (1 - Math.abs(i - 3) / 5);
      ctx.quadraticCurveTo(x - 2, 506 - h * 1.1, x + 2, 506 - h * .5);
    }
    ctx.lineTo(176 + (1 - s) * 22 + 48 * s, 506); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 3; i++) {                                                                // a few rising sparks
    const ph = (T * .015 + i * .33) % 1;
    ctx.fillStyle = `rgba(255,200,120,${1 - ph})`; ctx.beginPath(); ctx.arc(190 + i * 10 + Math.sin(T * .1 + i) * 4, 496 - ph * 40, .9, 0, PI * 2); ctx.fill();
  }
}
function drawLadder() {                                  // a rolling ladder hooked onto a brass rail under the gallery
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(258, 268); ctx.lineTo(356, 268); ctx.stroke();
  const [tx, ty] = LADDER.top, [bx, by] = LADDER.bottom, w = LADDER.width;
  ctx.strokeStyle = '#5a3824'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by); ctx.moveTo(tx + w, ty); ctx.lineTo(bx + w, by); ctx.stroke();
  ctx.lineWidth = 2.2;
  for (let t = .07; t < 1; t += .085) { const x = tx + (bx - tx) * t, y = ty + (by - ty) * t; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
  ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.arc(tx, ty, 2.4, 0, PI * 2); ctx.arc(tx + w, ty, 2.4, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a11'; ctx.beginPath(); ctx.arc(bx, by + 2, 2.6, 0, PI * 2); ctx.arc(bx + w, by + 2, 2.6, 0, PI * 2); ctx.fill();
}
function drawWingChair() {                               // an oxblood leather wing-back, with a side table of books
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(98, 624, 50, 7, 0, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#1d120c'; ctx.fillRect(60, 608, 5, 16); ctx.fillRect(130, 608, 5, 16);
  ctx.beginPath(); ctx.moveTo(62, 600); ctx.lineTo(60, 530); ctx.quadraticCurveTo(98, 512, 136, 530); ctx.lineTo(134, 600); ctx.closePath();
  ctx.fillStyle = '#5e1b1d'; ctx.fill();
  ctx.fillStyle = '#3d0f12'; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.beginPath(); ctx.arc(74 + c * 16 + (r % 2) * 8, 538 + r * 13, 1.3, 0, PI * 2); ctx.fill(); }
  rrect(52, 540, 16, 48, 6, '#561719'); rrect(128, 540, 16, 48, 6, '#561719');                 // the wings
  rrect(58, 582, 80, 26, 6, '#6b2022'); ctx.fillStyle = 'rgba(255,200,170,.08)'; ctx.fillRect(62, 583, 72, 2);
  rrect(48, 572, 16, 38, 6, '#5a191b'); rrect(132, 572, 16, 38, 6, '#5a191b');                // the arms
  ctx.fillStyle = '#b8914f'; for (let y = 578; y < 606; y += 6) { ctx.beginPath(); ctx.arc(62, y, .8, 0, PI * 2); ctx.arc(134, y, .8, 0, PI * 2); ctx.fill(); }
  ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.ellipse(160, 566, 14, 4, 0, 0, PI * 2); ctx.fill();   // side table
  ctx.fillStyle = '#2a1a11'; ctx.fillRect(158.5, 568, 3, 40); ctx.beginPath(); ctx.ellipse(160, 608, 9, 2.5, 0, 0, PI * 2); ctx.fill();
  rrect(151, 556, 18, 6, 1, '#2f4a3a'); rrect(153, 550, 15, 6, 1, '#7a2a2e'); rrect(152, 545, 17, 5, 1, '#6b4a2a');
}

// ---------- light: the fire is the heart of the room ----------
function drawLibraryLight(dirt) {
  const C = SKY.cur, fl = .82 + .1 * Math.sin(T * .21) + .08 * Math.sin(T * .53 + 1);
  ctx.save();
  const g = ctx.createLinearGradient(0, 238, 0, 270);                                          // a little light from the window onto the gallery
  g.addColorStop(0, rgb(C.beam, C.beamA)); g.addColorStop(1, rgb(C.beam, 0));
  poly([168, 238, 232, 238, 250, 270, 150, 270], g);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgb(C.room, C.roomA * .55); ctx.fillRect(0, 0, VW, VH);                     // daylight is modest in here
  let r = ctx.createRadialGradient(200, 480, 10, 200, 500, 260);                                // the fire
  r.addColorStop(0, `rgba(255,150,70,${.38 * fl})`); r.addColorStop(.5, `rgba(255,130,60,${.12 * fl})`); r.addColorStop(1, 'rgba(255,130,60,0)');
  ctx.fillStyle = r; ctx.fillRect(0, 0, VW, VH);
  if (showsDecor('candelabra')) {
    r = ctx.createRadialGradient(200, 352, 2, 200, 352, 90);
    r.addColorStop(0, `rgba(255,180,100,${.26 * fl})`); r.addColorStop(1, 'rgba(255,180,100,0)'); ctx.fillStyle = r; ctx.fillRect(100, 260, 200, 190);
  }
  if (showsDecor('floorlamp')) {
    r = ctx.createRadialGradient(44, 470, 4, 60, 540, 130);
    r.addColorStop(0, 'rgba(255,214,150,.34)'); r.addColorStop(1, 'rgba(255,214,150,0)'); ctx.fillStyle = r; ctx.fillRect(0, 400, 200, 260);
  }
  if (SKY.flash > 0) { ctx.fillStyle = rgb([200, 212, 255], .14 * SKY.flash); ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'source-over';
  const visible = Math.round(6 + dirt * 34);                                                   // dust drifting in the firelight
  for (let i = 0; i < visible; i++) {
    const m = motes[i], tw = .3 + .3 * Math.sin(T * .03 + m.p);
    ctx.fillStyle = `rgba(255,214,170,${tw * .8})`; ctx.beginPath(); ctx.arc(m.x - 20, m.y - 90, .9, 0, PI * 2); ctx.fill();
  }
  if (dirt > 0) { ctx.fillStyle = `rgba(140,130,120,${dirt * .07})`; ctx.fillRect(0, 0, VW, VH); }
  const v = ctx.createRadialGradient(200, 400, 160, 200, 380, 470);
  v.addColorStop(0, 'rgba(8,5,4,0)'); v.addColorStop(1, `rgba(8,5,4,${Math.max(.45, C.vig)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

// ---------- decorations for the library ----------
function drawLibraryDecor() {
  if (showsDecor('stainedglass')) {                      // coloured panes over the window
    ctx.save(); libArch(); ctx.clip();
    const cols = ['rgba(170,30,50,.42)', 'rgba(30,120,80,.4)', 'rgba(220,170,40,.42)', 'rgba(40,70,160,.4)'];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = cols[(r + c * 3) % 4]; ctx.fillRect(168 + c * 16, 62 + r * 20, 16, 20); }
    ctx.strokeStyle = 'rgba(20,14,10,.75)'; ctx.lineWidth = 1.2;
    for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(168 + c * 16, 60); ctx.lineTo(168 + c * 16, 240); ctx.stroke(); }
    for (let r = 1; r < 9; r++) { ctx.beginPath(); ctx.moveTo(168, 62 + r * 20); ctx.lineTo(232, 62 + r * 20); ctx.stroke(); }
    ctx.fillStyle = 'rgba(240,200,90,.55)'; ctx.beginPath(); ctx.arc(200, 100, 12, 0, PI * 2); ctx.fill();          // a rose window at the top
    ctx.strokeStyle = 'rgba(20,14,10,.75)'; for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; ctx.beginPath(); ctx.moveTo(200, 100); ctx.lineTo(200 + Math.cos(a) * 12, 100 + Math.sin(a) * 12); ctx.stroke(); }
    ctx.restore();
  }
  if (showsDecor('galleryivy')) {                        // ivy trailing over the gallery rail
    const sw = Math.sin(T * .012) * .8;
    for (const [x, len] of [[58, 34], [92, 22], [128, 40], [176, 18], [226, 30], [268, 24], [318, 38], [346, 20]]) {
      ctx.strokeStyle = '#3f5f36'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 247); ctx.quadraticCurveTo(x + 4 + sw, 247 + len * .6, x + sw * 1.5, 247 + len); ctx.stroke();
      for (let t = 0; t <= 1.001; t += .2) {
        const lx = x + (4 + sw) * 2 * t * (1 - t) + sw * 1.5 * t * t, ly = 247 + len * t, side = Math.round(t * 5) % 2 ? 1 : -1;
        ctx.fillStyle = Math.round(t * 5) % 3 ? '#4f7a45' : '#3f6a3a';
        ctx.beginPath(); ctx.ellipse(lx + side * 2.2, ly, 2.3, 1.6, side * .6, 0, PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#4f7a45'; for (let x = 44; x < 358; x += 7) { ctx.beginPath(); ctx.ellipse(x, 244 + (x % 3), 2.6, 1.7, (x % 5) * .5, 0, PI * 2); ctx.fill(); }
    for (const x0 of [42, 322]) {                         // planter boxes at either end of the rail, where the ivy grows from
      rrect(x0, 230, 36, 14, 1.5, '#5a3824'); ctx.fillStyle = '#7a5236'; ctx.fillRect(x0, 230, 36, 1.5);
      ctx.fillStyle = '#b8914f'; ctx.fillRect(x0 + 3, 236, 2, 2); ctx.fillRect(x0 + 31, 236, 2, 2);
      for (let k = 0; k < 9; k++) {
        ctx.fillStyle = k % 3 ? '#4f7a45' : '#3f6a3a';
        ctx.beginPath(); ctx.ellipse(x0 + 3 + k * 3.8, 228 - (k % 3) * 2.5, 3, 2, (k % 4) * .6, 0, PI * 2); ctx.fill();
      }
    }
  }
  if (showsDecor('candelabra')) {                        // a brass candelabra on the mantelpiece
    ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.ellipse(200, 375, 9, 2.4, 0, 0, PI * 2); ctx.fill(); ctx.fillRect(198.6, 360, 2.8, 15);
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(184, 362); ctx.quadraticCurveTo(200, 374, 216, 362); ctx.stroke();
    for (const x of [184, 200, 216]) {
      const top = x === 200 ? 344 : 350;
      rrect(x - 2.5, top, 5, (x === 200 ? 360 : 362) - top, 1, '#efe5cc');
      const s = Math.sin(T * .1 + x) * .6;
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(x + s, top - 4, 1.8, 4, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.ellipse(x + s * .7, top - 3, .8, 1.9, 0, 0, PI * 2); ctx.fill();
    }
  }
  if (showsDecor('floorlamp')) {                         // a brass floor lamp beside the chair
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(44, 618, 11, 2.5, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.ellipse(44, 616, 9, 2.4, 0, 0, PI * 2); ctx.fill(); ctx.fillRect(42.8, 478, 2.4, 138);
    poly([30, 478, 58, 478, 52, 458, 36, 458], '#c9a05a');
    ctx.fillStyle = 'rgba(255,236,190,.5)'; ctx.fillRect(31, 476, 26, 2.5);
    ctx.fillStyle = '#8a6a36'; for (let x = 31; x < 58; x += 3) ctx.fillRect(x, 478, 1, 3);
  }
  if (showsDecor('footstool')) {                         // a velvet footstool with an open book and spectacles
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(176, 626, 26, 4, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1a11'; ctx.fillRect(156, 612, 4, 12); ctx.fillRect(192, 612, 4, 12);
    rrect(152, 598, 48, 16, 6, '#2f4a3a'); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(156, 599, 40, 2);
    ctx.fillStyle = '#b8914f'; for (let x = 156; x < 198; x += 5) { ctx.beginPath(); ctx.arc(x, 612, .7, 0, PI * 2); ctx.fill(); }
    poly([162, 598, 176, 594, 176, 599, 163, 601], '#e9dcbc'); poly([176, 594, 190, 598, 189, 601, 176, 599], '#ddd0ae');
    ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(184, 592, 2.2, 0, PI * 2); ctx.moveTo(188.4, 592); ctx.arc(190.6, 592, 2.2, PI, PI * 3); ctx.stroke();
  }
}

Object.assign(ROOMS.library, { garden: [200, 150], draw: drawLibrary, decor: drawLibraryDecor, light: drawLibraryLight });
