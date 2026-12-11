'use strict';
// The Dusty Study: December touches. From 1 December to 6 January (Día de Reyes) a few festive things appear
// in every room, then pack themselves away until next year. They can be turned off in Settings.
// No fake snow: the weather outside stays Rosario's real (summer) weather.
// Scripts share one global scope and load in order (see index.html).

let FORCE_SEASON = false;                                // testing: show the touches whatever the date
function festiveSeason(d = new Date()) { return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); }
function festiveOn() { return settings.seasonal !== false && (FORCE_SEASON || festiveSeason()); }

// ---------- shared pieces ----------
const BAUBLES = ['#c8323c', '#d6b06a', '#2f6a8a', '#efe3c8'];
// A swag of greenery hanging between points, with baubles at the dips and red bows at the hooks.
function garland(points, sag = 8, bows = true) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i], [x1, y1] = points[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
    for (let t = 0; t <= 1.001; t += .07) {
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
      ctx.fillStyle = (Math.round(t * 14) + i) % 2 ? '#2f5a34' : '#3f6a3a';
      ctx.beginPath(); ctx.ellipse(x, y, 3.4, 2.4, t * 3 + i, 0, PI * 2); ctx.fill();
    }
    const bx = (x0 + 2 * mx + x1) / 4, by = (y0 + 2 * my + y1) / 4 + 3;                    // a bauble at the low point
    ctx.fillStyle = BAUBLES[i % BAUBLES.length]; ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(bx - .8, by - .9, .8, 0, PI * 2); ctx.fill();
  }
  if (bows) for (const [x, y] of points) bow(x, y);
}
function bow(x, y, s = 1) {
  ctx.fillStyle = '#c8323c';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5 * s, y - 3 * s); ctx.lineTo(x - 5 * s, y + 3 * s); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5 * s, y - 3 * s); ctx.lineTo(x + 5 * s, y + 3 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a2a30'; ctx.fillRect(x - 1.3 * s, y - 1.5 * s, 2.6 * s, 3 * s);
  ctx.strokeStyle = '#c8323c'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x - 2.5 * s, y + 7 * s); ctx.moveTo(x, y + 1); ctx.lineTo(x + 2.5 * s, y + 7 * s); ctx.stroke();
}
function twinkleLights(pts, k = 1) {                     // little lights that twinkle, glowing more after dark
  const night = 1 - SKY.cur.day;
  pts.forEach(([x, y], i) => {
    const tw = .55 + .45 * Math.sin(T * .06 + i * 2.3), col = ['255,214,120', '255,140,120', '170,210,255', '255,240,200'][i % 4];
    if (night > .2) { const g = ctx.createRadialGradient(x, y, 0, x, y, 6 * k); g.addColorStop(0, `rgba(${col},${.35 * night * tw})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - 6 * k, y - 6 * k, 12 * k, 12 * k); }
    ctx.fillStyle = `rgba(${col},${.55 + .45 * tw})`; ctx.beginPath(); ctx.arc(x, y, 1.2 * k, 0, PI * 2); ctx.fill();
  });
}
function star(x, y, r, col = '#e8c77a') {
  ctx.fillStyle = col; ctx.beginPath();
  for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, rr = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}

// ---------- each room ----------
const FESTIVE = {
  study() {
    garland([[42, 124], [84, 126], [126, 124]], 7);                                       // along the bookcase top
    garland([[122, 76], [160, 76], [200, 76], [240, 76], [278, 76]], 9);                  // along the curtain rod
    // a little lit tree in a pot on the window sill
    poly([151, 250, 167, 250, 165, 260, 153, 260], '#8a4a32'); ctx.fillStyle = '#a35a3c'; ctx.fillRect(150, 248, 18, 3);
    for (const [y, w] of [[246, 15], [236, 12], [226, 9]]) poly([159 - w, y, 159 + w, y, 159, y - 16], '#2f5a34');
    ctx.fillStyle = '#4a7a44'; for (const [x, y] of [[152, 243], [164, 241], [156, 231], [162, 229], [159, 219]]) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, PI * 2); ctx.fill(); }
    twinkleLights([[151, 242], [158, 244], [166, 241], [154, 232], [163, 233], [157, 222], [161, 219]], .9);
    star(159, 208, 4.5);
  },
  library() {
    garland([[140, 378], [176, 378], [200, 378], [224, 378], [260, 378]], 7);             // along the mantelpiece
    for (const [x, col, cuff] of [[176, '#c8323c', '#efe3c8'], [224, '#2f6a4a', '#efe3c8']]) {   // two stockings over the fire
      const sw = Math.sin(T * .02 + x) * .8;
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, 386); ctx.lineTo(x + sw * .3, 392); ctx.stroke();
      ctx.save(); ctx.translate(x + sw * .3, 392);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(6, 4); ctx.lineTo(6, 22); ctx.quadraticCurveTo(14, 22, 14, 28); ctx.quadraticCurveTo(14, 33, 4, 33); ctx.quadraticCurveTo(-6, 33, -6, 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = cuff; ctx.fillRect(-7.5, 0, 15, 6);
      ctx.fillStyle = 'rgba(255,255,255,.5)'; for (const [dx, dy] of [[-2, 12], [2, 17], [-1, 22], [5, 27]]) { ctx.beginPath(); ctx.arc(dx, dy, .9, 0, PI * 2); ctx.fill(); }
      ctx.restore();
    }
  },
  conservatory() {
    for (const x of [72, 328]) {                                                         // poinsettias on the stone ledge
      poly([x - 8, 383, x + 8, 383, x + 6, 394, x - 6, 394], '#b8714a'); ctx.fillStyle = '#c9845c'; ctx.fillRect(x - 9, 381, 18, 3);
      ctx.fillStyle = '#3f6a3a'; for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * .6; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 8, 376 + Math.sin(a) * 6, 4.5, 2.2, a, 0, PI * 2); ctx.fill(); }
      ctx.fillStyle = '#c8323c'; for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 5.5, 371 + Math.sin(a) * 4, 4, 1.9, a, 0, PI * 2); ctx.fill(); }
      ctx.fillStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(x, 371, 1.6, 0, PI * 2); ctx.fill();
    }
    bow(110, 122, .9); bow(300, 122, .9);                                                // red bows on the hanging baskets' chains
  },
  attic() {
    garland([[40, 214], [100, 214], [160, 214], [200, 214], [240, 214], [300, 214], [360, 214]], 8);   // along the tie beam
    // a cardboard box of ornaments beside the trunks
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(138, 518, 42, 4);
    rrect(138, 498, 40, 22, 1, '#b89068'); poly([138, 498, 130, 490, 146, 494], '#a88058'); poly([178, 498, 186, 490, 170, 494], '#a88058');
    for (const [x, y, c] of [[146, 496, '#c8323c'], [154, 494, '#d6b06a'], [163, 496, '#2f6a8a'], [171, 495, '#c8323c']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(x - 1, y - 1, 1, 0, PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(140, 500); ctx.quadraticCurveTo(128, 512, 136, 519); ctx.stroke();   // a strand of tinsel
  },
  observatory() {
    garland([[0, 330], [66, 330], [133, 330], [200, 330], [266, 330], [333, 330], [400, 330]], 9, false);   // along the brass ring
    for (const x of [66, 133, 266, 333]) bow(x, 330);
    const tx = 200 + Math.cos(-1.18) * 136, ty = 404 + Math.sin(-1.18) * 136;                 // a gold star on the telescope's tip
    star(tx, ty - 2, 6 + Math.sin(T * .05) * .6);
  },
};
// Draw them on top of the room's decorations, but under the webs.
for (const id in FESTIVE) ROOMS[id].festive = FESTIVE[id];

// ---------- the setting, and a note when the season starts each year ----------
function renderSeasonRow() {
  const on = settings.seasonal !== false;
  document.getElementById('seasonRow').innerHTML =
    `<div class="item"><div class="info"><div class="name">December touches</div><div class="desc">${on ? 'From 1 December to 6 January: a little tree, garlands, stockings and more.' : 'Off: no seasonal decorations.'}</div></div>` +
    `<button class="buy ${on ? 'on' : 'use'}" id="seasonBtn" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`;
}
document.getElementById('settings').addEventListener('click', e => {
  if (!e.target.closest('#seasonBtn')) return;
  settings.seasonal = settings.seasonal === false; saveSettings(); renderSeasonRow();
});
function seasonNote() {
  if (!festiveOn()) return;
  const d = new Date(), key = 'festive' + (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());
  if (hints[key]) return;
  seenHint(key);
  setTimeout(() => toast('December has come to the house: a little tree, some garlands, and stockings by the fire. ✨'), 4500);
}
