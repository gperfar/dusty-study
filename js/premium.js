'use strict';
// The Dusty Study: premium decorations, two per room, as long-term goals (35,000 to 120,000 silk).
// Like every decoration they can be shown or hidden in the shop. They draw on each room's `under` layer:
// after the room itself, beneath the other decorations (so a new rug sits under the chess set).
// Scripts share one global scope and load in order (see index.html).

DECOR.push(
  { id: 'silkrug', room: 'study', name: 'Silk Persian rug', desc: 'Midnight blue and gold, with a long fringe.', cost: 35000, at: [200, 615] },
  { id: 'chandelier', room: 'study', name: 'Crystal chandelier', desc: 'Six candles and a hundred little rainbows. Replaces the green lamp.', cost: 60000, at: [200, 100] },
  { id: 'roses', room: 'conservatory', name: 'Climbing roses', desc: 'Pink roses twining up the iron frame.', cost: 40000, at: [200, 300] },
  { id: 'terrariums', room: 'conservatory', name: 'Hanging terrariums', desc: 'Glass globes of moss and tiny ferns.', cost: 70000, at: [240, 150] },
  { id: 'bust', room: 'library', name: 'Marble bust', desc: 'A stern poet keeps an eye on the gallery.', cost: 45000, at: [330, 222] },
  { id: 'grandglobe', room: 'library', name: 'Grand floor globe', desc: 'Old seas, sea monsters, and a brass meridian.', cost: 80000, at: [330, 600] },
  { id: 'fairylights', room: 'attic', name: 'Fairy lights', desc: 'Strung along the beams. Twinkle after dark.', cost: 45000, at: [200, 214] },
  { id: 'nook', room: 'attic', name: 'Cushion nook', desc: 'A heap of cushions, a blanket and a stack of books.', cost: 75000, at: [205, 620] },
  { id: 'nebula', room: 'observatory', name: 'Painted nebula', desc: 'The whole dome painted as a night sky in colour.', cost: 90000, at: [110, 160] },
  { id: 'planetarium', room: 'observatory', name: 'Planetarium lamp', desc: 'Casts slowly turning stars across the room after dark.', cost: 120000, at: [345, 620] },
);

// ---------- the study ----------
ROOMS.study.under = () => {
  if (showsDecor('silkrug')) {                           // over the old rug: midnight blue silk with a gold border
    poly([90, 560, 310, 560, 342, 672, 58, 672], '#1c2e4a');
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(100, 566); ctx.lineTo(300, 566); ctx.lineTo(329, 665); ctx.lineTo(71, 665); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = '#8a2a2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(108, 572); ctx.lineTo(292, 572); ctx.lineTo(318, 659); ctx.lineTo(82, 659); ctx.closePath(); ctx.stroke();
    poly([200, 578, 268, 615, 200, 654, 132, 615], '#7a2a2e');
    poly([200, 588, 248, 615, 200, 644, 152, 615], '#c9a45c');
    poly([200, 596, 232, 615, 200, 636, 168, 615], '#1c2e4a');
    ctx.fillStyle = '#efe3c8'; ctx.beginPath(); ctx.arc(200, 615, 4, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a45c'; for (const [x, y] of [[120, 580], [280, 580], [96, 650], [304, 650]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#e9dcbc'; ctx.lineWidth = .8; for (let x = 60; x < 342; x += 4) { ctx.beginPath(); ctx.moveTo(x, 672); ctx.lineTo(x, 678); ctx.stroke(); }
  }
  if (showsDecor('chandelier')) {                        // a crystal chandelier where the green lamp hung
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 1.5; ctx.setLineDash([2.5, 1.5]); ctx.beginPath(); ctx.moveTo(200, 40); ctx.lineTo(200, 92); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(200, 112, 34, 7, 0, 0, PI * 2); ctx.stroke();
    ctx.lineWidth = 1.4; for (const dx of [-30, -15, 15, 30]) { ctx.beginPath(); ctx.moveTo(200, 94); ctx.quadraticCurveTo(200 + dx * .5, 100, 200 + dx, 110); ctx.stroke(); }
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(200, 94, 4, 0, PI * 2); ctx.fill();
    for (let k = 0; k < 6; k++) {                        // candles, with flames
      const a = k / 6 * PI * 2, x = 200 + Math.cos(a) * 30, y = 112 + Math.sin(a) * 6 - 7;
      rrect(x - 2, y, 4, 8, 1, '#efe5cc');
      const f = .85 + .15 * Math.sin(T * .2 + k);
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(x, y - 3, 1.6, 3.4 * f, 0, 0, PI * 2); ctx.fill();
    }
    for (let k = 0; k < 14; k++) {                       // crystal drops catching the light
      const a = k / 14 * PI * 2, x = 200 + Math.cos(a) * 32, y = 118 + Math.sin(a) * 6.5;
      const tw = .5 + .5 * Math.sin(T * .07 + k * 1.3);
      ctx.strokeStyle = 'rgba(230,240,255,.5)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = `rgba(${220 + 35 * tw | 0},${230 + 25 * tw | 0},255,${.6 + .4 * tw})`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1.6, y + 3); ctx.lineTo(x, y + 6); ctx.lineTo(x - 1.6, y + 3); ctx.closePath(); ctx.fill();
    }
    const g = ctx.createRadialGradient(200, 112, 4, 200, 112, 120);
    g.addColorStop(0, 'rgba(255,214,150,.22)'); g.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(80, 0, 240, 240); ctx.restore();
  }
};

// ---------- the conservatory ----------
ROOMS.conservatory.under = () => {
  if (showsDecor('roses')) {                             // climbing roses up some of the mullions
    for (const x of [40, 120, 280, 360]) {
      const sw = Math.sin(T * .01 + x) * .8;
      ctx.strokeStyle = '#3f5f36'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, 398);
      for (let y = 380; y >= 140; y -= 20) ctx.lineTo(x + Math.sin(y * .08 + x) * 5 + sw, y); ctx.stroke();
      for (let y = 386; y >= 146; y -= 13) {
        const lx = x + Math.sin(y * .08 + x) * 5 + sw;
        ctx.fillStyle = (y + x) % 3 ? '#4f7a45' : '#3f6a3a'; ctx.beginPath(); ctx.ellipse(lx + ((y / 13) % 2 ? 4 : -4), y, 3, 1.8, ((y / 13) % 2 ? .5 : -.5), 0, PI * 2); ctx.fill();
        if ((y + x) % 4 === 0 || y % 39 === 0) {
          ctx.fillStyle = '#e38aa0'; ctx.beginPath(); ctx.arc(lx + 1, y - 2, 3.4, 0, PI * 2); ctx.fill();
          ctx.fillStyle = '#c95a78'; ctx.beginPath(); ctx.arc(lx + 1, y - 2, 1.6, 0, PI * 2); ctx.fill();
        }
      }
    }
  }
  if (showsDecor('terrariums')) {                        // glass globes hanging from the roof bars
    for (const [x, len, r] of [[150, 70, 13], [244, 104, 16], [330, 80, 12]]) {
      const sw = Math.sin(T * .012 + x) * 1.5, y = 40 + len;
      ctx.strokeStyle = '#4a4440'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + sw, y - r); ctx.stroke();
      ctx.fillStyle = 'rgba(214,236,232,.22)'; ctx.beginPath(); ctx.arc(x + sw, y, r, 0, PI * 2); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(x + sw, y, r - .8, 0, PI * 2); ctx.clip();
      ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + sw - r, y + r * .35, r * 2, r);
      ctx.fillStyle = '#4f8a4e'; ctx.beginPath(); ctx.ellipse(x + sw, y + r * .3, r * .8, r * .3, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = '#5e9152'; for (const dx of [-.4, 0, .35]) { ctx.beginPath(); ctx.ellipse(x + sw + dx * r, y, r * .14, r * .4, dx, 0, PI * 2); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(240,250,255,.65)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + sw, y, r, 0, PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x + sw - r * .3, y - r * .3, r * .45, PI * 1.05, PI * 1.5); ctx.stroke();
    }
  }
};

// ---------- the library ----------
ROOMS.library.under = () => {
  if (showsDecor('bust')) {                              // a marble bust on the gallery rail
    rrect(318, 232, 24, 12, 1.5, '#d9d2c4'); ctx.fillStyle = '#c8c0b0'; ctx.fillRect(318, 242, 24, 2);
    ctx.fillStyle = '#e6e0d4'; ctx.beginPath(); ctx.moveTo(316, 232); ctx.quadraticCurveTo(330, 214, 344, 232); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(330, 210, 8, 10, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#cfc7b8'; ctx.beginPath(); ctx.ellipse(330, 203, 8.5, 5, 0, PI, 0); ctx.fill();   // laurel-ish hair
    ctx.fillStyle = 'rgba(120,110,95,.4)'; ctx.beginPath(); ctx.ellipse(333, 212, 3, 5, 0, 0, PI * 2); ctx.fill();
  }
  if (showsDecor('grandglobe')) {                        // a grand floor globe, front right
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(330, 664, 30, 5, 0, 0, PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(306, 662); ctx.lineTo(318, 622); ctx.moveTo(354, 662); ctx.lineTo(342, 622); ctx.moveTo(330, 666); ctx.lineTo(330, 624); ctx.stroke();
    ctx.fillStyle = '#4a2f20'; ctx.beginPath(); ctx.ellipse(330, 622, 34, 6, 0, 0, PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(322, 584, 4, 330, 592, 32); g.addColorStop(0, '#d9c79a'); g.addColorStop(1, '#9a8458');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(330, 592, 30, 0, PI * 2); ctx.fill();
    const turn = (T * .004) % 1;
    ctx.save(); ctx.beginPath(); ctx.arc(330, 592, 30, 0, PI * 2); ctx.clip();
    ctx.fillStyle = '#7a6a3e';
    for (const [lx, ly, rx, ry] of [[0, -10, 12, 8], [.35, 6, 9, 13], [.62, -4, 14, 9], [.85, 12, 7, 6]]) {
      const x = 300 + ((lx + turn) % 1) * 90 - 15; ctx.beginPath(); ctx.ellipse(x, 592 + ly, rx, ry, .4, 0, PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(90,70,40,.35)'; ctx.lineWidth = .6; for (const y of [575, 592, 609]) { ctx.beginPath(); ctx.moveTo(300, y); ctx.lineTo(360, y); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(330, 592, 34, PI * .62, PI * 2.38); ctx.stroke();
  }
};

// ---------- the attic ----------
ROOMS.attic.under = () => {
  if (showsDecor('nook')) {                              // a heap of cushions, a blanket and books
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(205, 660, 64, 8, 0, 0, PI * 2); ctx.fill();
    rrect(146, 626, 120, 34, 10, '#8a5a6a');
    for (const [x, y, w, h, c] of [[150, 604, 40, 30, '#c9a05a'], [184, 598, 44, 34, '#5f7f9a'], [222, 606, 40, 30, '#8db3a5'], [168, 622, 36, 24, '#d98c7a']]) rrect(x, y, w, h, 10, c);
    ctx.fillStyle = '#efe3c8'; for (let k = 0; k < 5; k++) { ctx.fillRect(152 + k * 22, 652, 10, 7); }
    rrect(244, 636, 26, 6, 1, '#5a1820'); rrect(246, 630, 22, 6, 1, '#2f4a3a'); rrect(245, 625, 24, 5, 1, '#6b4a2a');
  }
  if (showsDecor('fairylights')) {                       // fairy lights along the tie beam and up the rafters
    const night = 1 - SKY.cur.day, pts = [];
    for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([40 + 320 * t, 217 + Math.sin(t * PI * 4) * 4 + 4]); }
    for (let i = 1; i < 9; i++) { const t = i / 9; pts.push([40 + 160 * t, 200 - 160 * t + 6]); pts.push([360 - 160 * t, 200 - 160 * t + 6]); }
    ctx.strokeStyle = '#2a2622'; ctx.lineWidth = .7; ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const [x, y] = pts[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    pts.forEach(([x, y], i) => {
      const tw = .55 + .45 * Math.sin(T * .05 + i * 1.9);
      if (night > .2) { const g = ctx.createRadialGradient(x, y, 0, x, y, 8); g.addColorStop(0, `rgba(255,214,140,${.32 * night * tw})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 8, y - 8, 16, 16); }
      ctx.fillStyle = `rgba(255,${200 + 40 * tw | 0},150,${.5 + .5 * night * tw})`; ctx.beginPath(); ctx.arc(x, y + 1.5, 1.6, 0, PI * 2); ctx.fill();
    });
  }
};

// ---------- the observatory ----------
ROOMS.observatory.under = () => {
  if (showsDecor('nebula')) {                            // the dome painted as a colourful night sky (around the slit)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 400, 324); ctx.rect(SLIT.x0 - 6, 0, SLIT.x1 - SLIT.x0 + 12, SLIT.bottom + 8); ctx.clip('evenodd');
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, c] of [[90, 120, 110, '120,60,160'], [320, 90, 100, '40,110,150'], [110, 260, 90, '160,60,110'], [300, 250, 90, '60,90,170']]) {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(${c},.35)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    const R = rng(777); ctx.fillStyle = '#e8c77a';
    for (let i = 0; i < 60; i++) { const x = R() * 400, y = R() * 320, tw = .5 + .5 * Math.sin(T * .03 + i); ctx.globalAlpha = .4 + .6 * tw; ctx.beginPath(); ctx.arc(x, y, .7 + R() * .9, 0, PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
  }
  if (showsDecor('planetarium')) {                       // a brass planetarium lamp that casts turning stars after dark
    const night = 1 - SKY.cur.day;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(345, 662, 18, 4, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3824'; ctx.fillRect(343, 628, 4, 32); ctx.beginPath(); ctx.ellipse(345, 660, 12, 3, 0, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(345, 620, 13, 0, PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a36'; for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2 + T * .003; ctx.beginPath(); ctx.arc(345 + Math.cos(a) * 8, 620 + Math.sin(a) * 8, 1.3, 0, PI * 2); ctx.fill(); }
    if (night > .3) {
      const R = rng(31337), a0 = T * .0015;
      ctx.fillStyle = `rgba(255,240,200,${.55 * night})`;
      for (let i = 0; i < 70; i++) {
        const r = 60 + R() * 380, a = R() * PI * 2 + a0, x = 345 + Math.cos(a) * r, y = 300 + Math.sin(a) * r * .55;
        if (x < 0 || x > 400 || y < 0 || y > 700) continue;
        ctx.beginPath(); ctx.arc(x, y, .8 + R() * .8, 0, PI * 2); ctx.fill();
      }
    }
  }
};
