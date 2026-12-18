'use strict';
// The Dusty Study: Drawing webs, the duster or vacuum, effects, and each frame.
// Scripts share one global scope and load in order (see index.html).

function drawWebs() {
  ctx.lineCap = 'round';
  for (const w of webs) {
    // attached threads: one path, stroked twice (soft shadow + silvery line)
    const lim = w.build >= 1 ? w.L.length : Math.floor(w.build * w.L.length);
    const gold = w.kind === 'gold', dusty = w.kind === 'dusty';
    if (gold) {                                         // a warm glow around golden webs
      const live = w.P.filter(q => !q.dead && !q.fall);
      if (live.length) {
        const gx = live.reduce((a, q) => a + q.x, 0) / live.length, gy = live.reduce((a, q) => a + q.y, 0) / live.length;
        const r = ctx.createRadialGradient(gx, gy, 2, gx, gy, 46);
        r.addColorStop(0, `rgba(255,200,90,${(.16 + .06 * Math.sin(T * .05)) * w.alpha})`); r.addColorStop(1, 'rgba(255,200,90,0)');
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = r; ctx.fillRect(gx - 46, gy - 46, 92, 92); ctx.restore();
      }
    }
    ctx.beginPath();
    for (let i = 0; i < lim; i++) { const s = w.L[i]; if (s.alive && !s.a.fall && !s.b.fall) { ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); } }
    ctx.globalAlpha = w.alpha;
    ctx.strokeStyle = gold ? 'rgba(60,35,0,.45)' : dusty ? 'rgba(0,0,0,.42)' : 'rgba(0,0,0,.35)'; ctx.lineWidth = dusty ? 2.5 : 1.8; ctx.stroke();
    ctx.strokeStyle = gold ? 'rgba(255,212,120,.95)' : dusty ? 'rgba(168,156,138,.92)' : 'rgba(236,230,214,.9)'; ctx.lineWidth = dusty ? 1.35 : .8; ctx.stroke();
    if (dusty) {                                        // clumps of dust caught in old threads
      ctx.fillStyle = 'rgba(150,140,124,.85)';
      for (let i = 0; i < lim; i += 5) { const s = w.L[i]; if (!s.alive || s.a.fall) continue;
        ctx.beginPath(); ctx.arc((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2, 1 + (i % 3) * .35, 0, PI * 2); ctx.fill(); }
    }
    // a soft sheen drifts diagonally across the threads, as if they catch the light
    const band = dusty ? -1e9 : (T * 1.1 + w.seed % 400) % 900 - 150;
    ctx.beginPath();
    for (let i = 0; i < lim; i++) {
      const s = w.L[i]; if (!s.alive || s.a.fall || s.b.fall) continue;
      const m = (s.a.x + s.a.y + s.b.x + s.b.y) / 2 - band;
      if (m > 0 && m < 36) { ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); }
    }
    ctx.strokeStyle = gold ? 'rgba(255,240,190,.95)' : 'rgba(255,246,222,.75)'; ctx.lineWidth = 1.05; ctx.stroke();
    if (w.build < 1 && lim > 0) {                       // the end of the newest strand glints as it's spun
      const s = w.L[lim - 1];
      ctx.fillStyle = 'rgba(255,248,230,.9)'; ctx.beginPath(); ctx.arc(s.b.x, s.b.y, 1.6, 0, PI * 2); ctx.fill();
    }
    // dewdrops that twinkle, with a little star when they catch the light
    if (w.build >= 1 && !dusty) for (const q of w.P) {
      if (!q.dew || q.dead || q.fall) continue;
      const g = .5 + .5 * Math.sin(T * .045 + q.ph);
      ctx.globalAlpha = w.alpha * (.55 + .45 * g);
      ctx.fillStyle = gold ? '#ffe7a0' : '#fff8e8'; ctx.beginPath(); ctx.arc(q.x, q.y, .95 * q.dew, 0, PI * 2); ctx.fill();
      if (g > .96) {
        const r = 3.2 * q.dew * (g - .96) / .04;
        ctx.strokeStyle = 'rgba(255,250,236,.85)'; ctx.lineWidth = .5;
        ctx.beginPath(); ctx.moveTo(q.x - r, q.y); ctx.lineTo(q.x + r, q.y); ctx.moveTo(q.x, q.y - r); ctx.lineTo(q.x, q.y + r); ctx.stroke();
      }
    }
    ctx.globalAlpha = w.alpha;
    // falling bits
    for (const s of w.L) {
      if (!s.alive || !(s.a.fall || s.b.fall)) continue;
      ctx.globalAlpha = Math.max(0, Math.min(s.a.a, s.b.a)) * w.alpha;
      ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y);
      ctx.strokeStyle = 'rgba(200,192,176,.6)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // dust blobs on strands
    for (const q of w.P) {
      if (!q.blob || q.dead || w.build < 1) continue;
      ctx.globalAlpha = w.alpha * q.a;
      ctx.fillStyle = 'rgba(170,162,150,.8)';
      ctx.beginPath(); ctx.arc(q.x, q.y + 1, 3.2, 0, PI * 2); ctx.arc(q.x + 2.2, q.y - .5, 2.2, 0, PI * 2); ctx.arc(q.x - 2, q.y, 2, 0, PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawDuster() {
  if (!ptr.down) return;
  const x = ptr.x, y = ptr.y;
  const fill = Math.min(1, snagged.length / cap()), full = fill >= 1;
  const jig = full ? Math.sin(T * .9) * 1.2 : 0;                 // full duster trembles
  if (vacuum()) return drawVacuum(x, y, fill, full, jig);
  ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(x + 34, y + 48); ctx.stroke();
  const tk = inHand(), rs = reach() / 16;
  if (tk === 3) { ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x + 8, y + 10); ctx.lineTo(x + 34, y + 48); ctx.stroke(); }
  ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 7, y + 9); ctx.lineTo(x + 10, y + 13); ctx.stroke();
  const cols = [['#2a2224', '#4a3c3f', '#3a2f31', '#5e4e50'], ['#5a4a42', '#7a675c', '#4a3c36', '#8c7a6c'],
    ['#d8cdb6', '#c4b89c', '#e6dcc6', '#b8aa8c'], ['#4a1f3a', '#6a2c52', '#3a1830', '#7e3a62']][tk];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * PI * 2 + Math.sin(T * .2 + i) * .08;
    ctx.fillStyle = cols[i % 4];
    ctx.beginPath(); ctx.ellipse(x + jig + Math.cos(a) * 8 * rs, y + Math.sin(a) * 8 * rs, 11 * rs, 4 * rs, a, 0, PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1e1819'; ctx.beginPath(); ctx.arc(x + jig, y, 6, 0, PI * 2); ctx.fill();
  if (snagged.length) { ctx.fillStyle = 'rgba(222,215,200,.9)'; ctx.beginPath(); ctx.arc(x + jig, y, 3 + fill * 11, 0, PI * 2); ctx.fill(); }
  // capacity ring
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.35)';
  const rr = reach() + 6;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, PI * 2); ctx.stroke();
  if (fill > 0) {
    ctx.strokeStyle = full ? `rgba(230,120,90,${.7 + .3 * Math.sin(T * .3)})` : '#d6b06a';
    ctx.beginPath(); ctx.arc(x, y, rr, -PI / 2, -PI / 2 + fill * PI * 2); ctx.stroke();
  }
}

function drawVacuum(x, y, fill, full, jig) {
  const v = vacuum(), steam = inHand() >= 5;
  const metal = steam ? '#b8734a' : '#c9a45c', dark = steam ? '#7a4628' : '#8a6a36', shine = steam ? '#e0a27a' : '#ecd08a';
  // suction streaks drifting into the mouth
  if (!full) {
    ctx.strokeStyle = 'rgba(225,232,255,.22)'; ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * PI * 2 + i * .7, ph = (T * .035 + i * .37) % 1, r = v.pull * (1 - ph);
      ctx.globalAlpha = Math.sin(ph * PI);
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // hose from the nozzle neck down and off to the bottom right
  const th = -0.6, nx = x + jig + 20 * Math.sin(-th), ny = y + 20 * Math.cos(th);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#231b1b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(nx, ny); ctx.bezierCurveTo(nx + 18, ny + 40, nx + 70, ny + 30, nx + 90, ny + 140); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 8; ctx.setLineDash([1.5, 3]); ctx.stroke(); ctx.setLineDash([]);
  // nozzle: a flared metal mouth
  ctx.save(); ctx.translate(x + jig, y); ctx.rotate(th);
  ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.lineTo(4.5, 21); ctx.lineTo(-4.5, 21); ctx.closePath(); ctx.fillStyle = metal; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-7, 2, 2.5, 16);
  ctx.fillStyle = dark; ctx.fillRect(-6, 13, 12, 3);
  if (steam) { ctx.fillStyle = shine; for (const rx of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(rx * .8, 7, .9, 0, PI * 2); ctx.fill(); } }
  ctx.fillStyle = '#120d0d'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 3.6, 0, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = shine; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
  // little puffs of steam from the copper vacuum
  if (steam) for (let i = 0; i < 3; i++) {
    const ph = (T * .02 + i / 3) % 1;
    ctx.fillStyle = `rgba(230,230,235,${.25 * (1 - ph)})`;
    ctx.beginPath(); ctx.arc(nx + 14 + ph * 10, ny + 6 - ph * 22, 2 + ph * 4, 0, PI * 2); ctx.fill();
  }
  // bag capacity ring
  const rr = reach() + 6;
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.arc(x, y, rr, 0, PI * 2); ctx.stroke();
  if (fill > 0) {
    ctx.strokeStyle = full ? `rgba(230,120,90,${.7 + .3 * Math.sin(T * .3)})` : '#d6b06a';
    ctx.beginPath(); ctx.arc(x, y, rr, -PI / 2, -PI / 2 + fill * PI * 2); ctx.stroke();
  }
}

function drawFx() {
  for (const p of puffs) { ctx.fillStyle = `rgba(${p.c || '222,215,200'},${p.life})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, PI * 2); ctx.fill(); }
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.min(1, f.life * 2);
    ctx.font = `italic 600 ${f.big ? 19 : 16}px "EB Garamond", Georgia, serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = '#1a1210'; ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.big ? '#e8c77a' : '#efe5cc'; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// ---------- moving between rooms: the old room slides away as the next one slides in, in the order of the tabs ----------
const PAN_LEN = 34, calm = matchMedia('(prefers-reduced-motion: reduce)');
let roomPan = null;
function startRoomPan(from, to) {
  if (calm.matches || !cv.width) { roomFade = 1; return; }
  const snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height;
  snap.getContext('2d').drawImage(cv, 0, 0);            // the last frame of the room you're leaving
  roomPan = { snap, t: 0, dir: ROOM_ORDER.indexOf(to) > ROOM_ORDER.indexOf(from) ? 1 : -1 };
}
const easeInOut = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
function panOffset() { return roomPan ? roomPan.dir * VW * (1 - easeInOut(Math.min(1, roomPan.t / PAN_LEN))) : 0; }
// Drawn after the new room (which was shifted by panOffset), inside the room's clip.
function drawRoomPan() {
  const p = roomPan, e = easeInOut(Math.min(1, p.t / PAN_LEN)), off = panOffset();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1 - e * .35;                        // the room you leave dims a little as it goes
  const k = DPR * S;                                    // only the room itself, not the margin around it
  ctx.drawImage(p.snap, DPR * OX, DPR * OY, VW * k, VH * k, DPR * OX - p.dir * e * VW * k, DPR * OY, VW * k, VH * k);
  ctx.restore();
  const seam = p.dir > 0 ? off : VW + off;
  const g = ctx.createLinearGradient(seam - 14, 0, seam + 14, 0);
  g.addColorStop(0, 'rgba(10,7,5,0)'); g.addColorStop(.5, 'rgba(10,7,5,.75)'); g.addColorStop(1, 'rgba(10,7,5,0)');
  ctx.fillStyle = g; ctx.fillRect(seam - 14, 0, 28, VH);
  ctx.fillStyle = 'rgba(184,145,79,.45)'; ctx.fillRect(seam - .75, 0, 1.5, VH);
  if (++p.t > PAN_LEN) roomPan = null;
}

// Big numbers are shortened in the top bar (the shop shows the full amount): 9,850 / 12.5k / 298k / 1.2M.
const fmtSilk = n => n < 10000 ? String(n) : n < 1e6 ? (n / 1000).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, '') + 'k' : (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
const silkEl = document.getElementById('silkN'), cleanEl = document.getElementById('clean'), streakEl = document.getElementById('streak');
let lastHud = '';
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#15100e'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, VW, VH, 6); ctx.clip();
  const R = ROOMS[curRoom()], dirt = Math.min(1, webs.length / R.max);
  skyStep();
  const pan = panOffset(); if (pan) { ctx.save(); ctx.translate(pan, 0); }
  R.draw();                                             // the room, its decorations and its light
  if (R.under) R.under();                               // premium pieces that sit beneath the other decorations
  R.decor();
  drawLetterbox();                                      // the locked box on the desk (letters.js)
  drawSeason();                                         // touches for special dates (seasonal.js, holidays.js)
  R.light(dirt);
  drawPaper();                                          // the painterly paper texture (finish.js)
  drawLetterGlow();                                     // a note waiting on it
  drawLife();                                           // a moth, a butterfly (life.js)
  drawWebs();
  drawSpiders();
  if (pan) ctx.restore();
  if (roomPan) drawRoomPan();
  if (roomFade > 0) { ctx.fillStyle = `rgba(21,16,14,${roomFade})`; ctx.fillRect(0, 0, VW, VH); roomFade = Math.max(0, roomFade - .05); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(184,145,79,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-3, -3, VW + 6, VH + 6, 8); ctx.stroke();
  drawFx();
  drawDuster();
  const clean = Math.max(0, Math.round(100 * (1 - webs.reduce((a, w) => a + w.alive / w.total, 0) / R.max)));
  const hud = silk + '|' + clean + '|' + streakText() + '|' + curRoom() + '|' + state.unlocked.map(webCount).join();
  if (hud !== lastHud) { lastHud = hud; silkEl.textContent = fmtSilk(silk); cleanEl.textContent = clean + '% tidy'; streakEl.textContent = streakText(); checkShopHint(); renderRoomTabs(); }
  drawGhostHand();
  drawCine();                                           // the spider-catching close-up, over everything
}
