'use strict';
// The Dusty Study: Drawing the study: room, furniture, decorations and lighting.
// Scripts share one global scope and load in order (see index.html).

// ---------- drawing ----------
let floaters = [], puffs = [];
function spark(x, y) {
  if (puffs.length > 260) return;
  for (let i = 0; i < 2; i++) {
    const a = Math.random() * PI * 2, v = .6 + Math.random() * 1.6;
    puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .4, life: .55, r: .5 + Math.random() * .7, c: '255,232,175' });
  }
}
const motes = Array.from({ length: 40 }, () => ({ x: 130 + Math.random() * 150, y: 256 + Math.random() * 430, vx: (Math.random() - .5) * .05, vy: (Math.random() - .5) * .12, p: Math.random() * 9 }));

function poly(pts, fill) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function rrect(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }

const ly = y => (y - 40) * (700 / 480);   // side-wall outer edge for a back-wall height
function flick() { return 0.9 + 0.06 * Math.sin(T * 0.13) + 0.04 * Math.sin(T * 0.37 + 1); }

const BOOKS = (() => {          // [x, y, w, h, color, lying?], generated once so the shelves stay put
  const R = rng(1871), out = [], cols = ['#5a1820', '#2f4a3a', '#3a2a4a', '#6b4a2a', '#1f3040', '#7a2a2e', '#4a3a22', '#2a3a30'];
  const rows = [[134, 200, 51, 116, true], [205, 270, 51, 90, false], [275, 340, 51, 116, false], [345, 410, 51, 90, false], [415, 470, 51, 116, true]];
  for (const [top, bot, x0, x1, stack] of rows) {
    let x = x0; const end = stack ? x1 - 22 : x1;
    while (x < end - 4) {
      const w = Math.min(end - x, 5 + Math.floor(R() * 6)), h = (bot - top) * (0.6 + R() * 0.32);
      out.push([x, bot - h, w - 0.6, h, cols[Math.floor(R() * cols.length)]]); x += w;
    }
    if (stack) { let y = bot; for (let i = 0; i < 3; i++) { const h = 5 + R() * 2; y -= h; out.push([x1 - 21 + R() * 2, y, 19, h - 0.5, cols[Math.floor(R() * cols.length)], true]); } }
  }
  return out;
})();

function drawRoom() {
  // ceiling with beams
  poly([0, 0, 400, 0, 360, 40, 40, 40], '#231a16');
  for (const bx of [110, 200, 290]) poly([200 + (bx - 7 - 200) * 1.25, 0, 200 + (bx + 7 - 200) * 1.25, 0, bx + 6, 40, bx - 6, 40], '#36271e');
  // side walls: green upper, wood lower
  poly([0, 0, 40, 40, 40, 330, 0, ly(330)], '#1f2b24');
  poly([0, ly(330), 40, 330, 40, 520, 0, 700], '#33211a');
  poly([400, 0, 360, 40, 360, 330, 400, ly(330)], '#1f2b24');
  poly([400, ly(330), 360, 330, 360, 520, 400, 700], '#33211a');
  // back wall: damask green
  ctx.fillStyle = '#2b3a31'; ctx.fillRect(40, 40, 320, 290);
  ctx.fillStyle = '#324438';
  for (let y = 62; y < 326; y += 22) for (let x = 52 + ((y / 22) % 2) * 11; x < 356; x += 22) {
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 3.5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 3.5, y); ctx.closePath(); ctx.fill();
  }
  // crown molding
  ctx.fillStyle = '#4a3426'; ctx.fillRect(40, 40, 320, 9); ctx.fillStyle = '#6b4b33'; ctx.fillRect(40, 47, 320, 2);
  // wainscot
  ctx.fillStyle = '#452c1e'; ctx.fillRect(40, 330, 320, 180);
  for (let i = 0; i < 4; i++) {
    const x = 50 + i * 77, y = 342, w = 69, h = 154;
    ctx.fillStyle = '#4f3322'; ctx.fillRect(x, y, w, h); woodGrain(x, y, w, h, 300 + i, true, .8);
    ctx.fillStyle = '#2c1c13'; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 2, y, 2, h);
    ctx.fillStyle = '#6a4630'; ctx.fillRect(x, y, w, 1.5); ctx.fillRect(x, y, 1.5, h);
  }
  woodGrain(40, 330, 320, 12, 309, false, .7);
  ctx.fillStyle = '#6b4630'; ctx.fillRect(40, 326, 320, 7);
  ctx.fillStyle = '#8a5f40'; ctx.fillRect(40, 326, 320, 1.5);
  ctx.fillStyle = '#241710'; ctx.fillRect(40, 506, 320, 14);                 // baseboard
  // floor: dark oak planks
  poly([40, 520, 360, 520, 400, 700, 0, 700], '#3f2a1c');
  for (let i = 0; i < 8; i++) {
    const xa = 40 + i * 40, xb = xa + 40;
    if (i % 2) poly([xa, 520, xb, 520, 200 + (xb - 200) * 1.25, 700, 200 + (xa - 200) * 1.25, 700], 'rgba(255,210,160,.035)');
  }
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) { const x = 40 + i * 40; ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(200 + (x - 200) * 1.25, 700); ctx.stroke(); }
  woodFloor(8, 71);                                                            // grain and joints (finish.js)
  // persian rug
  poly([92, 562, 308, 562, 340, 670, 60, 670], '#5c1a1f');
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(102, 568); ctx.lineTo(298, 568); ctx.lineTo(326, 663); ctx.lineTo(74, 663); ctx.closePath(); ctx.stroke();
  poly([200, 580, 262, 615, 200, 652, 138, 615], '#7a2a2e');
  ctx.strokeStyle = 'rgba(201,164,92,.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(200, 592); ctx.lineTo(240, 615); ctx.lineTo(200, 640); ctx.lineTo(160, 615); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(200, 615, 4, 0, PI * 2); ctx.fill();
  contactShadows('study');
  // gothic window
  const arch = (x0, x1, yb, ys, ya) => { const m = (x0 + x1) / 2; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x0, ys); ctx.quadraticCurveTo(x0, ys - (ys - ya) * .75, m, ya); ctx.quadraticCurveTo(x1, ys - (ys - ya) * .75, x1, ys); ctx.lineTo(x1, yb); ctx.closePath(); };
  arch(144, 256, 266, 126, 78); ctx.fillStyle = '#3a281d'; ctx.fill();
  arch(154, 246, 256, 128, 90);
  ctx.save(); ctx.clip();
  drawWindowSky();                                                                          // time of day and weather (sky.js)
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = .8;                                // leaded diamonds
  for (let k = -140; k < 140; k += 16) { ctx.beginPath(); ctx.moveTo(154 + k, 90); ctx.lineTo(154 + k + 170, 260); ctx.moveTo(246 - k, 90); ctx.lineTo(246 - k - 170, 260); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#3a281d'; ctx.fillRect(198, 92, 4, 164); ctx.fillRect(154, 186, 92, 4);
  rrect(136, 260, 128, 9, 2, '#4a3426');
  if (SKY.cur.snow > .02) {                                                                  // snow piling on the sill
    ctx.fillStyle = rgb([244, 246, 252], .95 * SKY.cur.snow);
    ctx.beginPath(); ctx.roundRect(137, 256.5, 126, 5, 2.5); ctx.fill();
    ctx.beginPath(); ctx.ellipse(170, 257, 12, 2.6, 0, PI, 0); ctx.ellipse(228, 257, 15, 3, 0, PI, 0); ctx.fill();
  }
  // velvet drapes + brass rod
  const air = Math.sin(T * .011) * 1.4 + Math.sin(T * .029 + 1) * .7 + Math.max(0, Math.sin(T * .004)) ** 6 * 2.5;   // a slow draught, with the odd stronger breath
  for (const s of [-1, 1]) {
    const x = s < 0 ? 128 : 272, inner = s < 0 ? 152 : 248, hem = air * (s < 0 ? 1 : .8);
    ctx.beginPath(); ctx.moveTo(x - s * 4, 74); ctx.lineTo(inner, 74);
    ctx.quadraticCurveTo(inner - s * 10 + hem * .3, 170, inner + s * 2 + hem, 274); ctx.lineTo(x - s * 6 + hem, 276);
    ctx.quadraticCurveTo(x + s * 6 + hem * .3, 170, x - s * 4, 74); ctx.closePath(); ctx.fillStyle = '#5a1820'; ctx.fill();
    ctx.strokeStyle = '#3f0f15'; ctx.lineWidth = 2;
    for (const f of [.35, .7]) { const fx = x + (inner - x) * f; ctx.beginPath(); ctx.moveTo(fx, 78); ctx.quadraticCurveTo(fx + s * 3 + hem * .4, 180, fx + hem, 272); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,190,170,.07)'; ctx.beginPath(); ctx.moveTo(inner - s * 3, 80); ctx.quadraticCurveTo(inner - s * 12 + hem * .3, 170, inner - s * 2 + hem, 270);   // velvet sheen
    ctx.lineTo(inner - s * 7 + hem, 270); ctx.quadraticCurveTo(inner - s * 16 + hem * .3, 170, inner - s * 8, 80); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.ellipse((x + inner) / 2 - s * 2 + hem * .25, 196, 13, 3, 0, 0, PI * 2); ctx.fill();   // tieback
  }
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(120, 73); ctx.lineTo(280, 73); ctx.stroke();
  ctx.fillStyle = '#d6b06a'; ctx.beginPath(); ctx.arc(118, 73, 3.5, 0, PI * 2); ctx.arc(282, 73, 3.5, 0, PI * 2); ctx.fill();
  // oil painting in gilt frame
  rrect(284, 180, 60, 76, 2, '#a98445'); ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 1; ctx.strokeRect(287, 183, 54, 70);
  ctx.fillStyle = '#1d2621'; ctx.fillRect(290, 186, 48, 64);
  ctx.fillStyle = '#3a3324'; ctx.beginPath(); ctx.ellipse(314, 236, 15, 16, 0, PI, 0); ctx.fill();               // shoulders
  ctx.fillStyle = '#b89a72'; ctx.beginPath(); ctx.ellipse(314, 210, 7, 9, 0, 0, PI * 2); ctx.fill();            // face
  ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.ellipse(314, 204, 8, 6, 0, PI, 0); ctx.fill();               // hair
  ctx.fillStyle = '#e6dcc4'; ctx.fillRect(310, 222, 8, 3);                                                     // collar
  // tall bookcase
  rrect(40, 120, 86, 12, 1.5, '#4a2f20'); ctx.fillStyle = '#6b4630'; ctx.fillRect(40, 120, 86, 1.5);   // cornice
  ctx.fillStyle = '#3a2418'; ctx.fillRect(44, 132, 78, 388);
  ctx.fillStyle = '#1e130c'; ctx.fillRect(50, 134, 66, 336);                                              // dark interior
  for (const [x, y, w, h, c, lying] of BOOKS) {
    if (lying) { rrect(x, y, w, h, 1, c); ctx.fillStyle = 'rgba(201,164,92,.75)'; ctx.fillRect(x + 3, y + 1, 1.2, h - 2); continue; }
    rrect(x, y, w, h, 1, c);
    ctx.fillStyle = 'rgba(201,164,92,.75)'; ctx.fillRect(x + 1, y + 4, w - 2, 1.1); ctx.fillRect(x + 1, y + h - 6, w - 2, 1.1);
  }
  // little treasures on the shelves
  ctx.fillStyle = '#d6cdb6'; ctx.beginPath(); ctx.arc(103, 389, 8, 0, PI * 2); ctx.fill();                  // plaster bust
  ctx.fillRect(97, 396, 12, 6); rrect(94, 402, 18, 6, 1, '#b8b09a');
  ctx.fillStyle = '#b8914f'; ctx.fillRect(98, 248, 12, 2); ctx.fillRect(98, 268, 12, 2);                   // hourglass
  ctx.fillStyle = 'rgba(220,200,150,.55)'; ctx.beginPath(); ctx.moveTo(100, 250); ctx.lineTo(108, 250); ctx.lineTo(104, 259); ctx.lineTo(108, 268); ctx.lineTo(100, 268); ctx.lineTo(104, 259); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.moveTo(101, 268); ctx.lineTo(107, 268); ctx.lineTo(104, 263); ctx.closePath(); ctx.fill();
  for (const y of [200, 270, 340, 410]) { ctx.fillStyle = '#4a2f20'; ctx.fillRect(48, y, 70, 5); ctx.fillStyle = '#6b4630'; ctx.fillRect(48, y, 70, 1.2); }
  ctx.fillStyle = '#4a2f20'; ctx.fillRect(48, 470, 70, 48);                                               // cabinet
  for (const x of [52, 85]) { ctx.fillStyle = '#553624'; ctx.fillRect(x, 476, 29, 38); woodGrain(x, 476, 29, 36, x, true); ctx.fillStyle = '#2c1c13'; ctx.fillRect(x, 512, 29, 2); }
  ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.arc(79, 494, 1.6, 0, PI * 2); ctx.arc(88, 494, 1.6, 0, PI * 2); ctx.fill();
  // writing desk
  ctx.fillStyle = '#2e1c12'; ctx.fillRect(204, 436, 8, 82);                                               // left leg
  rrect(298, 436, 50, 82, 1, '#4a2f20');                                                                  // drawer pedestal
  for (const y of [442, 468, 494]) {
    ctx.fillStyle = '#553624'; ctx.fillRect(302, y, 42, 22); woodGrain(302, y, 42, 20, y); ctx.fillStyle = '#2c1c13'; ctx.fillRect(302, y + 20, 42, 2);
    ctx.fillStyle = '#b8914f'; ctx.fillRect(318, y + 9, 10, 2.5);
  }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(212, 436, 86, 6);                                       // shadow under the top
  rrect(198, 426, 156, 11, 1.5, '#5a3824'); woodGrain(198, 427, 156, 10, 311); ctx.fillStyle = '#7a5236'; ctx.fillRect(198, 426, 156, 1.5);
  ctx.fillStyle = '#2f4a3a'; ctx.fillRect(226, 425, 70, 2);                                               // leather inlay edge
  // on the desk: books, candle, open book, quill, inkwell, banker's lamp
  rrect(206, 414, 38, 12, 1, '#5a1820'); rrect(209, 404, 33, 10, 1, '#2f4a3a'); rrect(207, 396, 36, 8, 1, '#6b4a2a');
  ctx.fillStyle = 'rgba(201,164,92,.7)'; ctx.fillRect(209, 419, 32, 1); ctx.fillRect(212, 408, 27, 1);
  rrect(254, 422, 14, 4, 1.5, '#b8914f');                                                                 // candle holder
  rrect(258, 402, 7, 21, 1.5, '#efe5cc'); ctx.fillStyle = '#e2d6b8'; ctx.fillRect(258, 405, 2.5, 7);
  if (!boxOnDesk()) {                                    // the open book makes room for the letterbox (letters.js)
  poly([270, 424, 288, 421, 288, 425, 270, 427], '#e9dcbc'); poly([288, 421, 306, 424, 306, 427, 288, 425], '#ddd0ae');
  ctx.strokeStyle = 'rgba(80,60,40,.5)'; ctx.lineWidth = .6;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(274, 424.5 - i * .6 + 0); ctx.lineTo(285, 422.6 - i * .6 + 1); ctx.stroke(); }
  }
  ctx.fillStyle = '#1a1414'; rrect(290, 419, 7, 7, 2, '#1a1414');                                         // inkwell
  ctx.strokeStyle = '#efe5cc'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(293, 420); ctx.quadraticCurveTo(298, 404, 306, 396); ctx.stroke();
  ctx.fillStyle = 'rgba(239,229,204,.85)'; ctx.beginPath(); ctx.ellipse(302, 402, 2.5, 8, .7, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.ellipse(331, 425, 10, 2.5, 0, 0, PI * 2); ctx.fill();   // banker's lamp
  ctx.fillRect(330, 404, 2.5, 21);
  ctx.beginPath(); ctx.moveTo(312, 408); ctx.quadraticCurveTo(331, 392, 350, 408); ctx.closePath(); ctx.fillStyle = '#24503a'; ctx.fill();
  ctx.fillStyle = 'rgba(160,220,180,.3)'; ctx.beginPath(); ctx.ellipse(324, 401, 6, 2, -.3, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#b8914f'; ctx.fillRect(312, 407, 38, 2);
  ctx.fillStyle = 'rgba(255,230,160,.9)'; ctx.fillRect(316, 409, 30, 1.5);
  // leather chair, pulled out, seen from the side
  ctx.fillStyle = '#2e1c12';
  ctx.fillRect(160, 470, 5, 64); ctx.fillRect(196, 478, 5, 56);                                           // legs
  ctx.fillStyle = '#24160e'; ctx.fillRect(166, 488, 4, 46);
  rrect(156, 396, 14, 82, 4, '#3a2418');                                                                  // back post
  rrect(158, 404, 12, 60, 3, '#5e1b1d');                                                                  // leather back
  ctx.fillStyle = '#b8914f'; for (let y = 408; y < 462; y += 6) { ctx.beginPath(); ctx.arc(169, y, .8, 0, PI * 2); ctx.fill(); }
  rrect(156, 466, 50, 12, 4, '#6b2022'); ctx.fillStyle = 'rgba(255,200,170,.1)'; ctx.fillRect(160, 467, 42, 2);   // seat
  ctx.fillStyle = '#3a2418'; ctx.fillRect(158, 476, 46, 4);
  // globe on a stand
  ctx.strokeStyle = '#2a1a11'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(338, 646); ctx.lineTo(352, 604); ctx.lineTo(366, 646); ctx.moveTo(352, 604); ctx.lineTo(352, 650); ctx.stroke();
  ctx.fillStyle = '#a88a52'; ctx.beginPath(); ctx.arc(352, 578, 22, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#6f5c33'; ctx.beginPath(); ctx.ellipse(345, 570, 8, 6, .4, 0, PI * 2); ctx.ellipse(360, 586, 6, 9, -.3, 0, PI * 2); ctx.ellipse(346, 592, 4, 3, 0, 0, PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,235,190,.18)'; ctx.beginPath(); ctx.ellipse(344, 568, 9, 13, -.5, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(352, 578, 26, PI * .65, PI * 2.35); ctx.stroke();
  // pendant lamp: brass chain, green glass shade (replaced by the crystal chandelier, if shown)
  if (showsDecor('chandelier')) return;
  ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 1.5; ctx.setLineDash([2.5, 1.5]);
  ctx.beginPath(); ctx.moveTo(200, 40); ctx.lineTo(200, 100); ctx.stroke(); ctx.setLineDash([]);
  poly([181, 100, 219, 100, 234, 129, 166, 129], '#24503a');
  poly([188, 102, 196, 102, 186, 126, 178, 126], 'rgba(160,220,180,.25)');
  ctx.fillStyle = '#b8914f'; ctx.fillRect(166, 126, 68, 3.5); ctx.fillRect(194, 96, 12, 5);
}

// ---------- decorations bought in the shop ----------
function drawDecor() {
  const ser = 'italic 600 10px "EB Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  drawMoreDecor();
  if (showsDecor('owl')) {                                  // perched on the bookcase cornice
    const x = 62, y = 106, body = '#5a3c22';
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x, y, 10, 14, 0, 0, PI * 2); ctx.fill();
    poly([x - 9, y - 9, x - 7, y - 19, x - 3, y - 11], body); poly([x + 9, y - 9, x + 7, y - 19, x + 3, y - 11], body);
    ctx.fillStyle = '#a88a62'; ctx.beginPath(); ctx.ellipse(x, y + 4, 6.5, 8.5, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,34,.6)'; ctx.lineWidth = .8;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y + 1 + i * 3.5, 3, .2 * PI, .8 * PI); ctx.stroke(); }
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.arc(x - 4.2, y - 6, 4.6, 0, PI * 2); ctx.arc(x + 4.2, y - 6, 4.6, 0, PI * 2); ctx.fill();
    if (T % 280 < 9) {                                    // blink
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.moveTo(x - 7, y - 6); ctx.lineTo(x - 1.5, y - 6); ctx.moveTo(x + 1.5, y - 6); ctx.lineTo(x + 7, y - 6); ctx.stroke();
    } else {
      const look = Math.sin(T * .004) > .6 ? 1 : Math.sin(T * .004) < -.6 ? -1 : 0;
      ctx.fillStyle = '#e8b14a'; ctx.beginPath(); ctx.arc(x - 4.2, y - 6, 3, 0, PI * 2); ctx.arc(x + 4.2, y - 6, 3, 0, PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1010'; ctx.beginPath(); ctx.arc(x - 4.2 + look, y - 6, 1.5, 0, PI * 2); ctx.arc(x + 4.2 + look, y - 6, 1.5, 0, PI * 2); ctx.fill();
    }
    poly([x - 1.5, y - 3, x + 1.5, y - 3, x, y], '#c9a45c');
    ctx.fillStyle = '#c9a45c'; ctx.fillRect(x - 5, y + 13, 3, 2); ctx.fillRect(x + 2, y + 13, 3, 2);
  }
  if (showsDecor('fern')) {                                 // on the bookcase cornice, next to the owl
    const fronds = [[78, 116, 82, 94], [84, 94, 88, 80], [98, 82, 96, 72], [110, 84, 108, 72], [122, 96, 118, 80], [128, 116, 124, 94]];
    for (const [ex, ey, cx, cy] of fronds) {
      const sw = Math.sin(T * .02 + ex) * .8;
      ctx.strokeStyle = '#4f7a45'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(102, 104); ctx.quadraticCurveTo(cx + sw, cy, ex + sw, ey); ctx.stroke();
      ctx.fillStyle = '#5e9152';
      for (let t = .25; t <= 1; t += .12) {
        const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
        const px = a * 102 + b * (cx + sw) + c * (ex + sw), py = a * 104 + b * cy + c * ey;
        ctx.beginPath(); ctx.ellipse(px, py, 3.2 * (1.1 - t * .6), 1.3, t * 2 + ex, 0, PI * 2); ctx.fill();
      }
    }
    poly([93, 106, 111, 106, 108, 120, 96, 120], '#8a4a32'); ctx.fillStyle = '#a35a3c'; ctx.fillRect(92, 104, 20, 4);
  }
  if (showsDecor('tea')) {                                  // on top of the book stack
    ctx.fillStyle = '#e9dcbc'; ctx.beginPath(); ctx.ellipse(225, 396, 11, 2.2, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#efe5cc'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(232.5, 390, 3, -PI / 2, PI / 2); ctx.stroke();
    poly([217, 385, 233, 385, 231, 395, 219, 395], '#efe5cc');
    ctx.fillStyle = '#b8914f'; ctx.fillRect(217, 385, 16, 1.2);
    ctx.fillStyle = '#6b3a1e'; ctx.beginPath(); ctx.ellipse(225, 385.6, 7.4, 1.2, 0, 0, PI * 2); ctx.fill();
    drawSteam(225, 384, 3, .9);

  }
  if (showsDecor('sconce')) {                               // on the wall above the desk (flame drawn in drawLight)
    rrect(214, 298, 9, 18, 2, '#b8914f'); ctx.fillStyle = '#8a6a36'; ctx.fillRect(216, 301, 5, 12);
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(221, 307); ctx.quadraticCurveTo(231, 308, 230, 296); ctx.stroke();
    rrect(224, 294, 12, 3, 1.5, '#b8914f');
    rrect(227, 279, 6, 15, 1.5, '#efe5cc');
  }
  if (showsDecor('rubber')) {                               // tall rubber plant on the floor, by the bookcase
    const sw = Math.sin(T * .015) * .7;
    ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(140, 510); ctx.quadraticCurveTo(137, 470, 141 + sw, 424); ctx.stroke();
    ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(139, 488); ctx.quadraticCurveTo(148, 470, 152 + sw, 450); ctx.stroke();
    const leaves = [[141, 424, -.1, 19], [134, 432, -.6, 17], [148, 432, .55, 17], [131, 444, -1.0, 18], [151, 442, .9, 18],
      [127, 462, -1.3, 18], [155, 456, 1.15, 17], [140, 452, .1, 15], [131, 482, -1.1, 17], [150, 474, 1.0, 17],
      [137, 470, -.3, 14], [134, 500, -1.4, 14], [146, 497, 1.3, 14]];
    for (const [x, y, a, l] of leaves) {
      ctx.save(); ctx.translate(x + sw * (520 - y) / 100, y); ctx.rotate(a);
      ctx.fillStyle = (x + y) % 3 ? '#2b5a38' : '#244d31'; ctx.beginPath(); ctx.ellipse(0, -l * .5, l * .4, l * .62, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(160,220,170,.2)'; ctx.beginPath(); ctx.ellipse(-l * .13, -l * .6, l * .12, l * .38, 0, 0, PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(140,60,50,.55)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -l * 1.05); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(140, 535, 14, 2.5, 0, 0, PI * 2); ctx.fill();
    poly([126, 508, 154, 508, 150, 534, 130, 534], '#7a3f2a');
    ctx.fillStyle = '#8f4c33'; ctx.fillRect(124, 505, 32, 5);
    ctx.fillStyle = 'rgba(201,164,92,.6)'; ctx.fillRect(128, 516, 24, 1.2);
  }
  if (showsDecor('gramophone')) {                           // floor, front left
    rrect(22, 622, 48, 24, 2, '#4a2f20'); ctx.fillStyle = '#5a3824'; ctx.fillRect(22, 622, 48, 4);
    ctx.fillStyle = '#2c1c13'; ctx.fillRect(26, 644, 5, 8); ctx.fillRect(61, 644, 5, 8);
    ctx.fillStyle = '#141012'; ctx.beginPath(); ctx.ellipse(42, 621, 16, 3.5, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2a2e'; ctx.beginPath(); ctx.ellipse(42, 621, 4, 1, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = .6; const sp = T * .15;
    ctx.beginPath(); ctx.moveTo(42 + Math.cos(sp) * 12, 621 + Math.sin(sp) * 2.6); ctx.lineTo(42 + Math.cos(sp) * 7, 621 + Math.sin(sp) * 1.5); ctx.stroke();
    ctx.strokeStyle = '#8a6a36'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(62, 622); ctx.quadraticCurveTo(66, 606, 60, 600); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, 604); ctx.quadraticCurveTo(64, 586, 84, 568); ctx.lineTo(96, 584); ctx.quadraticCurveTo(76, 594, 63, 607); ctx.closePath();
    ctx.fillStyle = '#c9a45c'; ctx.fill();
    ctx.fillStyle = '#8a6a36'; ctx.beginPath(); ctx.ellipse(90, 576, 5, 11, -.65, 0, PI * 2); ctx.fill();
    ctx.font = '15px Georgia, serif';
    if (!dozing) for (let k = 0; k < 2; k++) {
      const ph = ((T + k * 90) % 180) / 180;
      ctx.globalAlpha = Math.sin(ph * PI) * .8; ctx.fillStyle = '#e8c77a';
      ctx.fillText(k ? '♫' : '♪', 98 + ph * 14 + Math.sin(ph * 6) * 3, 568 - ph * 40);
    }
    ctx.globalAlpha = 1;
  }
}

// Steam rising from a cup: a few soft ribbons that curl wider as they rise and fade.
function drawSteam(x, y, n, k = 1) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let o = 0; o < n; o++) {
    const ph = ((T * .35 + o * 120 / n) % 120) / 120, base = y - ph * 10 * k;
    for (const [lw, a] of [[3.2, .1], [1.2, .32]]) {
      ctx.strokeStyle = `rgba(240,236,226,${a * Math.sin(ph * PI)})`; ctx.lineWidth = lw * k; ctx.beginPath();
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, yy = base - t * 22 * k, xx = x + (o - (n - 1) / 2) * 3 * k + Math.sin(t * 5 + T * .045 + o * 2.1) * (1 + t * 4) * k;
        i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

// The window's shape laid on the floor: four panes split by the mullions, a rounded far end for the arch.
// px(y) gives the patch's centre at a floor height y; hw is its half width.
function sunPatch(px, top, bot, hw, col) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
  const mid = (top + bot) / 2, gap = 2.2, w = y => hw * (1 + (y - 520) / 720);   // a touch wider nearer the viewer
  const pane = (y0, y1, s, cap) => {
    const a = px(y0), b = px(y1), i0 = s * gap, o0 = s * w(y0), i1 = s * gap, o1 = s * w(y1);
    ctx.beginPath(); ctx.moveTo(a + i0, y0); ctx.lineTo(a + o0, y0); ctx.lineTo(b + o1, y1);
    if (cap) ctx.quadraticCurveTo(b + o1 * .5, y1 + (y1 - y0) * .35, b + i1, y1 + (y1 - y0) * .45);
    else ctx.lineTo(b + i1, y1);
    ctx.closePath(); ctx.fill();
  };
  for (const s of [-1, 1]) { pane(top, mid - gap, s, false); pane(mid + gap, bot, s, true); }
  ctx.restore();
}

function drawLight(dirt) {
  const fl = flick();
  ctx.save();
  const C = SKY.cur;
  // light through the window: moonbeam at night, sunbeam by day, dimmer when it's grey outside
  const bc = beamCol(), sl = SUN.slant, lo = SUN.low;
  const pt = 548 + lo * 34, pb = Math.min(694, 612 + lo * 70), px = y => 200 - sl * (y - 470) * .85;   // the patch on the floor: nearer the wall at midday, long when the sun is low
  const g = ctx.createLinearGradient(0, 256, 0, pb);
  g.addColorStop(0, rgb(bc, C.beamA)); g.addColorStop(1, rgb(bc, C.beamA * .15));
  poly([154, 256, 246, 256, px(pb) + 62, pb, px(pb) - 62, pb], g);
  sunPatch(px, pt, pb, 54, rgb(bc, C.beamA * .9));
  ctx.globalCompositeOperation = 'lighter';
  if (C.roomA > .005) {                                // daylight filling the room
    ctx.fillStyle = rgb(C.room, C.roomA); ctx.fillRect(0, 0, VW, VH);
    const sp = ctx.createRadialGradient(200, 330, 10, 200, 360, 240);         // centred below the window, so the glass isn't washed out
    sp.addColorStop(0, rgb(C.beam, C.beamA * .55)); sp.addColorStop(1, rgb(C.beam, 0));
    ctx.fillStyle = sp; ctx.fillRect(0, 0, VW, VH);
  }
  if (SKY.flash > 0) { ctx.fillStyle = rgb([200, 212, 255], .22 * SKY.flash); ctx.fillRect(0, 0, VW, VH); }
  // lamp + candle glow
  let r = ctx.createRadialGradient(200, 132, 4, 200, 150, 200);
  r.addColorStop(0, `rgba(255,190,110,${.24 * fl * (1 - .75 * C.day)})`); r.addColorStop(1, 'rgba(255,190,110,0)');   // the hanging lamp matters less by day
  ctx.fillStyle = r; ctx.fillRect(0, 0, VW, VH);
  r = ctx.createRadialGradient(262, 400, 2, 262, 400, 85);
  r.addColorStop(0, `rgba(255,170,90,${.32 * fl})`); r.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = r; ctx.fillRect(170, 310, 180, 180);
  r = ctx.createRadialGradient(331, 418, 2, 331, 430, 80);                       // banker's lamp pool
  r.addColorStop(0, 'rgba(255,215,140,.3)'); r.addColorStop(1, 'rgba(255,215,140,0)');
  ctx.fillStyle = r; ctx.fillRect(250, 350, 160, 160);
  if (showsDecor('sconce')) {
    r = ctx.createRadialGradient(230, 276, 2, 230, 280, 80);
    r.addColorStop(0, `rgba(255,175,95,${.3 * fl})`); r.addColorStop(1, 'rgba(255,175,95,0)');
    ctx.fillStyle = r; ctx.fillRect(140, 190, 180, 180);
  }
  ctx.globalCompositeOperation = 'source-over';
  // candle flame
  const sway = Math.sin(T * .09) * .6;
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(261.5 + sway, 396, 2.6, 6 * fl, sway * .1, 0, PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.ellipse(261.5 + sway * .7, 397.5, 1.2, 3, 0, 0, PI * 2); ctx.fill();
  if (showsDecor('sconce')) {
    const s2 = Math.sin(T * .11 + 2) * .6;
    ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(230 + s2, 274, 2.4, 5.5 * fl, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c8'; ctx.beginPath(); ctx.ellipse(230 + s2 * .7, 275.5, 1.1, 2.7, 0, 0, PI * 2); ctx.fill();
  }
  // dust motes in the moonbeam: more when it's dusty
  const visible = Math.round(6 + dirt * 34);
  for (let i = 0; i < visible; i++) {
    const m = motes[i], tw = .3 + .3 * Math.sin(T * .03 + m.p);
    ctx.fillStyle = rgb(mix(bc, [255, 255, 255], .4), tw * (.5 + C.beamA * 2)); ctx.beginPath(); ctx.arc(m.x - sl * Math.max(0, m.y - 256) * .4, m.y, .9, 0, PI * 2); ctx.fill();
  }
  // dusty haze + vignette
  if (dirt > 0) { ctx.fillStyle = `rgba(140,130,120,${dirt * .07})`; ctx.fillRect(0, 0, VW, VH); }
  const v = ctx.createRadialGradient(200, 330, 170, 200, 360, 470);
  v.addColorStop(0, 'rgba(8,5,4,0)'); v.addColorStop(1, `rgba(8,5,4,${C.vig})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

// ---------- the second set of decorations (item 11) ----------
function drawMoreDecor() {
  if (showsDecor('chess')) {                              // a game in progress on the rug
    const q = [112, 598, 158, 598, 164, 624, 106, 624];      // board corners: TL, TR, BR, BL
    const at = (u, v) => [q[0] + (q[2] - q[0]) * u + ((q[6] + (q[4] - q[6]) * u) - (q[0] + (q[2] - q[0]) * u)) * v, q[1] + (q[7] - q[1]) * v];
    poly([q[0] - 2, q[1] - 1.5, q[2] + 2, q[3] - 1.5, q[4] + 2.5, q[5] + 2, q[6] - 2.5, q[7] + 2], '#5a3824');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const a = at(c / 4, r / 4), b = at((c + 1) / 4, r / 4), d = at((c + 1) / 4, (r + 1) / 4), e = at(c / 4, (r + 1) / 4);
      poly([...a, ...b, ...d, ...e], (r + c) % 2 ? '#2a1c14' : '#e9dcbc');
    }
    const piece = (u, v, light, tall) => {
      const [x, y] = at(u, v), h = tall ? 9 : 5.5;
      ctx.fillStyle = light ? '#f4ead2' : '#1a1414';
      ctx.beginPath(); ctx.ellipse(x, y, 2.6, 1.2, 0, 0, PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 1.6, y); ctx.lineTo(x - .8, y - h + 2); ctx.lineTo(x + .8, y - h + 2); ctx.lineTo(x + 1.6, y); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - h + 1.5, tall ? 1.8 : 1.6, 0, PI * 2); ctx.fill();
      if (tall) { ctx.fillRect(x - .4, y - h - 2.5, .8, 2.5); ctx.fillRect(x - 1.2, y - h - 1.8, 2.4, .8); }
    };
    piece(.15, .2, false, true); piece(.4, .15, false); piece(.65, .35, false); piece(.85, .1, false);
    piece(.3, .65, true); piece(.6, .85, true, true); piece(.9, .6, true); piece(.1, .9, true);
    ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.ellipse(172, 627, 2.6, 1.2, .3, 0, PI * 2); ctx.fill();   // a captured piece
  }
  if (showsDecor('throw')) {                              // tartan throw draped over the chair back
    ctx.save();
    ctx.beginPath(); ctx.moveTo(150, 402); ctx.quadraticCurveTo(163, 396, 176, 402); ctx.lineTo(180, 438);
    ctx.quadraticCurveTo(176, 452, 181, 470); ctx.quadraticCurveTo(166, 476, 149, 472); ctx.quadraticCurveTo(153, 440, 150, 402); ctx.closePath();
    ctx.fillStyle = '#7a2a2e'; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(47,74,58,.75)'; for (let x = 148; x < 184; x += 12) ctx.fillRect(x, 396, 5, 80);
    for (let y = 400; y < 478; y += 12) ctx.fillRect(146, y, 40, 5);
    ctx.strokeStyle = 'rgba(232,199,122,.7)'; ctx.lineWidth = .6;
    for (let x = 151; x < 184; x += 12) { ctx.beginPath(); ctx.moveTo(x, 396); ctx.lineTo(x, 478); ctx.stroke(); }
    for (let y = 403; y < 478; y += 12) { ctx.beginPath(); ctx.moveTo(146, y); ctx.lineTo(186, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(146, 396, 9, 80);                  // fold in shadow
    ctx.restore();
    ctx.strokeStyle = '#c99a8c'; ctx.lineWidth = .8;                                    // fringe
    for (let x = 151; x < 180; x += 2.5) { const y = 472 + Math.sin(x) * 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .3, y + 4); ctx.stroke(); }
  }
  if (showsDecor('flowers')) {                            // pressed flowers in a small gilt frame, below the window
    rrect(163, 281, 27, 33, 1.5, '#a98445'); ctx.fillStyle = '#efe3c8'; ctx.fillRect(166, 284, 21, 27);
    ctx.strokeStyle = '#6b8a5a'; ctx.lineWidth = .7;
    for (const [x0, x1, y1] of [[172, 170, 290], [176.5, 177, 288], [181, 183, 291]]) { ctx.beginPath(); ctx.moveTo(x0, 309); ctx.quadraticCurveTo(x0, 300, x1, y1); ctx.stroke(); }
    ctx.fillStyle = '#7f9a6a'; ctx.beginPath(); ctx.ellipse(174, 302, 2.4, 1, -.6, 0, PI * 2); ctx.ellipse(179, 299, 2.4, 1, .6, 0, PI * 2); ctx.fill();
    for (const [x, y, c] of [[170, 290, '#d98c9a'], [177, 288, '#9a86c4'], [183, 291, '#e8c77a']]) {
      ctx.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 1.6, y + Math.sin(a) * 1.6, 1.3, 0, PI * 2); ctx.fill(); }
      ctx.fillStyle = '#f4e3a8'; ctx.beginPath(); ctx.arc(x, y, .8, 0, PI * 2); ctx.fill();
    }
  }
  if (showsDecor('clock')) {                              // brass wall clock above the desk, showing the real time
    const cx = 314, cy = 292, now = new Date();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(cx + 1.5, cy + 2, 17, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#efe5cc'; ctx.beginPath(); ctx.arc(cx, cy, 13.5, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a1c14'; ctx.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, r0 = k % 3 ? 11.5 : 10.3; ctx.lineWidth = k % 3 ? .6 : 1.1;
      ctx.beginPath(); ctx.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); ctx.lineTo(cx + Math.sin(a) * 12.8, cy - Math.cos(a) * 12.8); ctx.stroke(); }
    const h = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * PI * 2, m = (now.getMinutes() + now.getSeconds() / 60) / 60 * PI * 2, sec = now.getSeconds() / 60 * PI * 2;
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(h) * 6.5, cy - Math.cos(h) * 6.5); ctx.stroke();
    ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(m) * 10, cy - Math.cos(m) * 10); ctx.stroke();
    ctx.strokeStyle = '#7a2a2e'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(cx - Math.sin(sec) * 2.5, cy + Math.cos(sec) * 2.5); ctx.lineTo(cx + Math.sin(sec) * 11.5, cy - Math.cos(sec) * 11.5); ctx.stroke();
    ctx.fillStyle = '#b8914f'; ctx.beginPath(); ctx.arc(cx, cy, 1.4, 0, PI * 2); ctx.fill();
  }
  if (showsDecor('ivy')) {                                // trailing ivy in a little pot on the bookcase, spilling down its side
    const sw = Math.sin(T * .012) * .8;
    const vines = [[125, 108, 136, 160, 126, 236], [121, 110, 116, 150, 119, 198], [127, 107, 142, 136, 133, 182]];
    for (const [x0, y0, cx1, cy1, x1, y1] of vines) {
      ctx.strokeStyle = '#3f5f36'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx1 + sw, cy1, x1 + sw * 1.5, y1); ctx.stroke();
      for (let t = .12; t <= 1.001; t += .11) {
        const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
        const x = a * x0 + b * (cx1 + sw) + c * (x1 + sw * 1.5), y = a * y0 + b * cy1 + c * y1, side = Math.round(t * 9) % 2 ? 1 : -1;
        ctx.save(); ctx.translate(x + side * 2.2, y); ctx.rotate(side * .7 + t);
        ctx.fillStyle = Math.round(t * 9) % 3 ? '#4f7a45' : '#3f6a3a';                 // a small three-lobed ivy leaf
        ctx.beginPath(); ctx.ellipse(0, -1.6, 1.6, 2.4, 0, 0, PI * 2); ctx.ellipse(-1.7, 0, 1.5, 1.8, -.6, 0, PI * 2); ctx.ellipse(1.7, 0, 1.5, 1.8, .6, 0, PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    poly([112, 108, 128, 108, 126, 120, 114, 120], '#a95f3b');                          // its terracotta pot
    ctx.fillStyle = '#b8714a'; ctx.fillRect(111, 105.5, 18, 3.5);
    ctx.fillStyle = 'rgba(255,230,200,.15)'; ctx.fillRect(115, 109, 2, 10);
    for (const [lx, ly, r] of [[116, 104, .3], [121, 102, -.4], [126, 104, .7], [119, 106, -.9], [124, 106, 1.2]]) {   // a mound of leaves on top
      ctx.save(); ctx.translate(lx + sw * .3, ly); ctx.rotate(r); ctx.fillStyle = (lx + ly) % 2 ? '#4f7a45' : '#3f6a3a';
      ctx.beginPath(); ctx.ellipse(0, -1.6, 1.7, 2.5, 0, 0, PI * 2); ctx.ellipse(-1.8, 0, 1.6, 1.9, -.6, 0, PI * 2); ctx.ellipse(1.8, 0, 1.6, 1.9, .6, 0, PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  if (showsDecor('telescope')) {                          // brass telescope on a tripod, aimed at the window
    ctx.strokeStyle = '#2e1c12'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(296, 598); ctx.lineTo(280, 650); ctx.moveTo(296, 598); ctx.lineTo(312, 650); ctx.moveTo(296, 598); ctx.lineTo(300, 644); ctx.stroke();
    ctx.save(); ctx.translate(296, 594); ctx.rotate(-2.3);   // the big end points up-left, toward the window
    rrect(-30, -3.6, 52, 7.2, 2, '#c9a45c'); rrect(-40, -2.8, 12, 5.6, 1.5, '#d6b06a');
    ctx.fillStyle = '#8a6a36'; ctx.fillRect(-30, -3.6, 2.5, 7.2); ctx.fillRect(-6, -3.6, 2, 7.2); ctx.fillRect(18, -3.6, 2.5, 7.2);
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(-28, -3, 48, 1.4);
    ctx.fillStyle = '#1a1414'; ctx.beginPath(); ctx.ellipse(22.5, 0, 1.4, 3.4, 0, 0, PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#8a6a36'; ctx.beginPath(); ctx.arc(296, 597, 2.6, 0, PI * 2); ctx.fill();
  }
}

// The study's drawing, registered with its room.
Object.assign(ROOMS.study, { garden: [200, 180], draw: drawRoom, decor: drawDecor, light: drawLight });
