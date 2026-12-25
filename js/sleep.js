'use strict';
// The Dusty Study: rooms that sleep. "A house can't be awake all over, all the time."
// A sleeping room grows no webs and loses nothing: its webs wait in the save, untouched, until the curtains open again.
// The rules live in state.js (isAsleep, tick, save); this file has the keys panel, falling asleep and waking, and the look of it.
// Scripts share one global scope and load in order (see index.html).

// ---------- to bed, and good morning ----------
let dozeFade = null;                                       // the last frame before a change, fading away
function dozeSnap() {
  if (calm.matches || !cv.width) { roomFade = 1; return; }
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); dozeFade = { c, a: 1 };
}
function curtainSound() { if (AC && settings.sfx) for (let i = 0; i < 9; i++) burst(1500 + i * 130 + Math.random() * 300, 3, .035, .05, 'bandpass', i * .045); }
function putToBed(id) {
  if (isAsleep(id) || !state.unlocked.includes(id) || awakeRooms().length < 2 || ptr.down || cine) return false;
  tick(false); save();                                     // count the webs up to this very moment, then keep them
  if (id === curRoom()) { dozeSnap(); webs = []; snagged = []; ghostWeb = null; hold = null; fleeing = []; }
  state.asleep = { ...state.asleep, [id]: Date.now() };
  save(); curtainSound(); renderRoomTabs(); renderDoze(); return true;
}
function wakeRoom(id, quiet) {
  if (!isAsleep(id) || ptr.down) return;
  tick(false);                                             // the sleeping hours grow nothing here
  const slept = Date.now() - state.asleep[id], n = roomData(id).webs.length;
  delete state.asleep[id];
  if (id === curRoom()) { dozeSnap(); webs = liveWebs(id); for (const w of webs) w.alpha = 0; }
  save(); curtainSound(); renderRoomTabs(); renderDoze();
  if (!quiet) toast(`Good morning, ${ROOMS[id].short}. ${slept > 36e5 ? `You slept for ${fmtDur(slept)}. ` : ''}${n ? `${n} web${n > 1 ? 's' : ''}, just where you left ${n > 1 ? 'them' : 'it'}.` : 'Not a web in sight.'}`);
}

// ---------- the plate shown in a sleeping room ----------
const dozeEl = document.getElementById('doze');
function renderDoze() {
  const id = curRoom(), z = isAsleep(id); dozeEl.hidden = !z;
  if (z) dozeEl.querySelector('span').textContent = `${ROOMS[id].name} is asleep`;
}
dozeEl.querySelector('button').addEventListener('click', () => { audio(); wakeRoom(curRoom()); });

// ---------- the keys ----------
const keysEl = document.getElementById('keys');
function renderKeys() {
  const last = awakeRooms().length < 2;
  document.getElementById('keyList').innerHTML = state.unlocked.map(id => {
    const z = isAsleep(id), n = z ? roomData(id).webs.length : webCount(id), webs = n ? `${n} web${n > 1 ? 's' : ''}` : '';
    const desc = z ? `${Date.now() - state.asleep[id] < 36e5 ? 'Just tucked in' : 'Asleep for ' + fmtDur(Date.now() - state.asleep[id])}. ${webs ? webs + ' under the sheets.' : 'Spotless under the sheets.'}` : webs ? `Awake, with ${webs}.` : 'Awake and spotless.';
    const btn = z ? `<button class="buy" data-wake="${id}">Wake</button>` : last ? '<button class="buy owned" disabled>Stays awake</button>' : `<button class="buy use" data-bed="${id}">Put to bed</button>`;
    return `<div class="item${z ? ' dozing' : ''}">${KEY_SVG}<div class="info"><div class="name">${ROOMS[id].name}</div><div class="desc">${desc}</div></div>${btn}</div>`;
  }).join('');
  document.getElementById('keyNote').textContent = last ? 'One room always stays awake, so there is somewhere to sit.' : 'Wake a room whenever you like. It costs nothing.';
}
function openKeys() { if (ptr.down || cine) return; seenHint('keys'); hideToast(); renderKeys(); keysEl.classList.add('open'); keysEl.setAttribute('aria-hidden', 'false'); }
function closeKeys() { keysEl.classList.remove('open'); keysEl.setAttribute('aria-hidden', 'true'); }
document.getElementById('closeKeys').addEventListener('click', closeKeys);
keysEl.addEventListener('click', e => {
  if (e.target === keysEl) return closeKeys();
  const b = e.target.closest('[data-bed]'), w = e.target.closest('[data-wake]'); if (!b && !w) return;
  audio(); if (b) putToBed(b.dataset.bed); else wakeRoom(w.dataset.wake, true); renderKeys();
});
setInterval(() => {                                        // offered once, when the house is getting to be a handful
  if (hints.keys || !hints.swipe || document.hidden || ptr.down || cine || toastEl.classList.contains('show') || document.querySelector('.sheet.open')) return;
  if (awakeRooms().length < 3 || awakeRooms().reduce((a, id) => a + webCount(id), 0) < 30) return;
  seenHint('keys'); toast('A lot of rooms to look after? The little key below puts one to bed. A sleeping room gathers no webs.');
}, 5000);

// ---------- the look: curtains, dust sheets, and a sliver of light ----------
const LINEN = [207, 196, 173];
// A sheet thrown over something: pts is the outline of its top, left to right; it falls to y1 in folds.
function drape(pts, y1, col = LINEN, flare = 6) {
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1], x0 = ax - flare, x1 = bx + flare, top = Math.min(...pts.map(p => p[1])), n = Math.max(3, Math.round((x1 - x0) / 15));
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y1 + 2, (x1 - x0) / 2 + 3, 4, 0, 0, PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, y1); ctx.quadraticCurveTo(ax - 1, (ay + y1) / 2, ax, ay);
  for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1], [qx, qy] = pts[i]; ctx.quadraticCurveTo(px + (qx - px) * .25, Math.min(py, qy) - 1.5, (px + qx) / 2, (py + qy) / 2 + 1); ctx.quadraticCurveTo(qx - (qx - px) * .2, qy, qx, qy); }
  ctx.quadraticCurveTo(bx + 1, (by + y1) / 2, x1, y1);
  for (let i = n; i > 0; i--) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i - 1) / n; ctx.quadraticCurveTo((a + b) / 2, y1 + (i % 2 ? 5 : -3), b, y1); }
  ctx.closePath();
  const g = ctx.createLinearGradient(x0, top, x1, y1); g.addColorStop(0, rgb(mix(col, [255, 250, 236], .35))); g.addColorStop(.5, rgb(col)); g.addColorStop(1, rgb(mix(col, [80, 74, 84], .35))); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 1; i < n; i++) {                            // the folds, each a soft shadow with a lit edge
    const hx = x0 + (x1 - x0) * i / n, tx = ax + (bx - ax) * i / n, ty = top + (y1 - top) * (.18 + (i * 37 % 20) / 60);
    for (const [d, c, w] of [[0, 'rgba(92,82,84,.3)', 3], [2, 'rgba(255,250,236,.28)', 1.2]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx + d, ty); ctx.quadraticCurveTo((hx + tx) / 2 + (i % 2 ? 3 : -3) + d, (ty + y1) / 2, hx + d, y1 + 4); ctx.stroke(); }
  }
  ctx.restore();
}
// Closed curtains that don't quite meet: the sky shows through the gap.
function closedCurtains(x0, x1, y0, y1, col) {
  const m = (x0 + x1) / 2;
  for (const [a, b, s] of [[x0, m - 1.4, 1], [m + 1.4, x1, -1]]) {
    const n = 6, w = (b - a) / n;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(a, y1, b - a, 4);
    for (let i = 0; i < n; i++) { const g = ctx.createLinearGradient(a + i * w, 0, a + (i + 1) * w, 0); g.addColorStop(0, rgb(mix(col, [10, 6, 8], .45))); g.addColorStop(.45, rgb(mix(col, [255, 220, 200], .1))); g.addColorStop(1, rgb(mix(col, [10, 6, 8], .35))); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a + i * w, y0); ctx.lineTo(a + (i + 1) * w, y0); ctx.lineTo(a + (i + 1) * w, y1); ctx.quadraticCurveTo(a + (i + .5) * w, y1 + 4, a + i * w, y1); ctx.fill(); }
  }
}
function drawBlinds() {                                    // the conservatory: linen blinds let down inside the glass (called from its drawing)
  for (let x = 40; x < 360; x += 40) {
    const y = 318 + (x * 7 % 3) * 9; ctx.fillStyle = 'rgba(214,202,172,.86)'; ctx.fillRect(x + 1, 41, 38, y - 41);
    ctx.fillStyle = 'rgba(90,74,56,.16)'; for (let k = 52; k < y; k += 11) ctx.fillRect(x + 1, k, 38, 1.4);
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(x + 1, y - 3, 38, 4); ctx.strokeStyle = 'rgba(70,52,36,.7)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x + 20, y); ctx.lineTo(x + 20, y + 12); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 20, y + 14, 2.2, 0, PI * 2); ctx.stroke();
  }
}
function drawShutter() {                                   // the observatory: the dome's shutter, not quite closed (called from its drawing)
  const m = (SLIT.x0 + SLIT.x1) / 2;
  for (const [a, b] of [[SLIT.x0, m - 1.5], [m + 1.5, SLIT.x1]]) { ctx.fillStyle = '#3c4354'; ctx.fillRect(a, 0, b - a, SLIT.bottom); ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 26; y < SLIT.bottom; y += 38) ctx.fillRect(a, y, b - a, 2); ctx.fillStyle = '#8a6a36'; for (let y = 12; y < SLIT.bottom; y += 38) { ctx.beginPath(); ctx.arc(a + 5, y, 1.3, 0, PI * 2); ctx.arc(b - 5, y, 1.3, 0, PI * 2); ctx.fill(); } }
}
const has = id => showsDecor(id);
const COVERS = {
  study() {
    closedCurtains(130, 270, 76, 272, [122, 42, 46]);
    drape([[284, 180], [314, 176], [346, 180]], 262, LINEN, 1);                               // the Professor's portrait
    if (has('gramophone')) drape([[30, 600], [52, 584], [80, 564], [100, 572]], 652);
    drape([[324, 578], [330, 556], [352, 547], [374, 556], [380, 578]], 652, LINEN, 2);                             // the globe
    if (has('telescope')) drape([[277, 580], [289, 575], [306, 590], [324, 620]], 652);
  },
  conservatory() {
    drape([[150, 442], [175, 438], [225, 438], [250, 442]], 530);                             // the bench
    if (has('fountain')) drape([[124, 646], [146, 616], [164, 616], [186, 646]], 678, LINEN, 3);
    if (has('armchair')) drape([[207, 612], [222, 580], [249, 563], [276, 580], [293, 612]], 672, LINEN, 4);
  },
  library() {
    closedCurtains(160, 240, 56, 243, [52, 82, 66]);
    rrect(158, 432, 84, 86, 3, '#a98445'); rrect(162, 436, 76, 78, 2, '#2c3f3a');             // a painted screen before the cold hearth
    ctx.strokeStyle = '#6f8f6a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(200, 508); ctx.quadraticCurveTo(192, 480, 200, 448); ctx.stroke();
    for (const [x, y, c] of [[186, 482, '#c9a0a8'], [214, 474, '#d9c08a'], [200, 452, '#c9a0a8'], [184, 458, '#d9c08a'], [215, 497, '#b8aed0']]) { ctx.beginPath(); ctx.moveTo(200, 492); ctx.lineTo(x, y); ctx.stroke(); ctx.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2, 0, PI * 2); ctx.fill(); } }
    drape([[50, 574], [54, 540], [74, 520], [122, 520], [142, 540], [146, 574]], 620);        // the wing chair
    if (has('grandglobe')) drape([[293, 592], [302, 566], [330, 552], [358, 566], [367, 592]], 666, LINEN, 1);
  },
  attic() {
    drape([[162, 92], [200, 88], [238, 92]], 172, LINEN, 1);                                  // a cloth pinned over the round window
    ctx.fillStyle = '#8a6a36'; for (const x of [164, 200, 236]) { ctx.beginPath(); ctx.arc(x, 92, 1.8, 0, PI * 2); ctx.fill(); }
    if (has('rocker')) drape([[158, 440], [166, 418], [186, 418], [196, 478], [224, 486]], 552);
    drape([[260, 408], [270, 392], [279, 392], [290, 408], [292, 440]], 516);                 // the dress form
    drape([[298, 440], [310, 430], [348, 432], [358, 446]], 522);                             // the paintings
    if (has('rockinghorse')) drape([[272, 604], [290, 594], [322, 592], [334, 576], [350, 584]], 640);
    if (has('dollhouse')) drape([[30, 588], [46, 566], [65, 556], [84, 566], [100, 588]], 648);
  },
  observatory() {
    drape([[170, 452], [190, 408], [218, 336], [240, 280], [264, 276]], 522, LINEN, 4);   // the great telescope
    drape([[262, 506], [288, 498], [310, 494], [334, 498], [358, 506]], 598);                 // the orrery
    drape([[42, 544], [70, has('celestial') ? 502 : 540], [100, has('celestial') ? 504 : 540], [118, 520], [134, 544]], 604);   // the desk
    if (has('chaise')) drape([[126, 612], [146, 592], [176, 606], [222, 606], [250, 614]], 654, LINEN, 3);
  },
};
const BEAMS = { study: [200, 80, 272], library: [200, 60, 243], observatory: [200, 0, 290] };  // where the gap in the curtains is
function drawAsleep(id) {
  COVERS[id]();
  const C = SKY.cur, d = C.day;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgb(mix([88, 96, 142], [150, 143, 150], d)); ctx.fillRect(0, 0, VW, VH);   // a hushed, blue-grey dusk
  ctx.globalCompositeOperation = 'lighter';
  const light = mix([120, 150, 220], [255, 224, 166], d), a = .16 + .16 * d, b = BEAMS[id];
  if (b) {                                                 // one blade of light through the gap, and across the floor
    const [x, y0, y1] = b, g = ctx.createLinearGradient(0, y0, 0, 660); g.addColorStop(0, rgb(light, a * 1.4)); g.addColorStop(1, rgb(light, a * .25));
    poly([x - 1.5, y0, x + 1.5, y0, x + 1.5, y1, x - 34, 660, x - 62, 660, x - 1.5, y1], g);
  } else { const r = ctx.createRadialGradient(200, id === 'attic' ? 130 : 200, 20, 200, 240, 300); r.addColorStop(0, rgb(light, a)); r.addColorStop(1, rgb(light, 0)); ctx.fillStyle = r; ctx.fillRect(0, 0, VW, VH); }
  ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 16; i++) { const m = motes[i], tw = .25 + .25 * Math.sin(T * .02 + m.p); ctx.fillStyle = rgb(mix(light, [255, 255, 255], .4), tw); ctx.beginPath(); ctx.arc(120 + (m.x % 120), m.y - 60, .9, 0, PI * 2); ctx.fill(); }
  const v = ctx.createRadialGradient(200, 360, 140, 200, 360, 460); v.addColorStop(0, 'rgba(8,6,12,0)'); v.addColorStop(1, 'rgba(8,6,12,.62)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
function drawDozeFade() {
  if (!dozeFade) return; const k = DPR * S;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = dozeFade.a; ctx.drawImage(dozeFade.c, DPR * OX, DPR * OY, VW * k, VH * k, DPR * OX, DPR * OY, VW * k, VH * k); ctx.restore();
  if ((dozeFade.a -= 1 / 45) <= 0) dozeFade = null;
}
