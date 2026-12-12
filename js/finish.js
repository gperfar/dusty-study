'use strict';
// The Dusty Study: the painterly finish. A paper texture over every room, wood grain, and soft shadows where things meet the floor.
// Scripts share one global scope and load in order (see index.html).

// ---------- the paper: made once, laid over each frame in soft-light so it tints nothing, only textures ----------
const PAPER = (() => {
  const W = 800, H = 1400, R = rng(2027);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, W, H);
  // broad, uneven washes, like pigment settling into watercolour paper
  for (let i = 0; i < 70; i++) {
    const x = R() * W, y = R() * H, r = 60 + R() * 220, light = R() < .5;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, light ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'); rg.addColorStop(1, 'rgba(128,128,128,0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // paper fibres
  g.lineCap = 'round';
  for (let i = 0; i < 900; i++) {
    const x = R() * W, y = R() * H, a = R() * PI * 2, l = 6 + R() * 22;
    g.strokeStyle = R() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.08)'; g.lineWidth = .6 + R() * .8;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  // fine grain
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  g.putImageData(img, 0, 0);
  return cv;
})();
function drawPaper() {
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .7;
  ctx.drawImage(PAPER, 0, 0, VW, VH);
  ctx.restore();
}

// ---------- wood grain ----------
// Grain along a plank floor whose boards fan out toward the viewer (back edge y = 520, front edge y = 700, 1.25x wider).
function woodFloor(n, seed, alpha = 1) {
  const R = rng(seed), w = 320 / n, at = (x, t) => 200 + (x - 200) * (1 + .25 * t);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(40, 520); ctx.lineTo(360, 520); ctx.lineTo(400, 700); ctx.lineTo(0, 700); ctx.closePath(); ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const xa = 40 + i * w;
    ctx.fillStyle = `rgba(${R() < .5 ? '255,220,170' : '0,0,0'},${(.02 + R() * .035) * alpha})`;             // each board a slightly different shade
    poly([xa, 520, xa + w, 520, at(xa + w, 1), 700, at(xa, 1), 700], ctx.fillStyle);
    for (let k = 0; k < 4; k++) {                                                                       // long wavy grain lines
      const f = .15 + R() * .7, ph = R() * 6, amp = .4 + R() * .9;
      ctx.strokeStyle = `rgba(${k % 2 ? '20,10,4' : '255,214,160'},${(k % 2 ? .22 : .07) * alpha})`; ctx.lineWidth = .5 + R() * .6;
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const t = s / 12, y = 520 + t * 180, x = at(xa + f * w, t) + Math.sin(t * 9 + ph) * amp * (1 + t);
        s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    const j = R();                                                                                      // where two boards butt together
    if (j < .7) { const t = .1 + R() * .8, y = 520 + t * 180; ctx.strokeStyle = `rgba(0,0,0,${.35 * alpha})`; ctx.lineWidth = .8;
      ctx.beginPath(); ctx.moveTo(at(xa, t) + .5, y); ctx.lineTo(at(xa + w, t) - .5, y); ctx.stroke(); }
    if (R() < .35) {                                                                                    // a knot
      const t = .15 + R() * .75, x = at(xa + (.3 + R() * .4) * w, t), y = 520 + t * 180, s = 1 + t * .4;
      ctx.strokeStyle = `rgba(20,10,4,${.3 * alpha})`; ctx.lineWidth = .7;
      ctx.beginPath(); ctx.ellipse(x, y, 1.4 * s, 3.6 * s, 0, 0, PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, 2.8 * s, 6 * s, 0, 0, PI * 2); ctx.globalAlpha = .5; ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  // the boards are a touch darker where they meet the wall
  const sh = ctx.createLinearGradient(0, 520, 0, 556);
  sh.addColorStop(0, 'rgba(8,5,3,.38)'); sh.addColorStop(1, 'rgba(8,5,3,0)');
  ctx.fillStyle = sh; ctx.fillRect(0, 520, 400, 36);
  ctx.restore();
}
// A soft dark line where any floor meets the back wall (used on floors without boards).
function floorEdge(y = 520) {
  const sh = ctx.createLinearGradient(0, y, 0, y + 30);
  sh.addColorStop(0, 'rgba(8,5,3,.3)'); sh.addColorStop(1, 'rgba(8,5,3,0)');
  poly([40, y, 360, y, 367, y + 30, 33, y + 30], sh);
}
// Grain on a piece of wooden furniture: fine streaks running along a rectangle (horizontal, or vertical if vert).
function woodGrain(x, y, w, h, seed, vert = false, alpha = 1) {
  const R = rng(seed), len = vert ? h : w, across = vert ? w : h, n = Math.max(2, Math.round(across / 2.6));
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.lineWidth = .5;
  for (let i = 0; i < n; i++) {
    const o = (i + .5) / n * across, ph = R() * 6, amp = .3 + R() * .7, dark = R() < .6;
    ctx.strokeStyle = dark ? `rgba(20,10,4,${.22 * alpha})` : `rgba(255,214,160,${.09 * alpha})`;
    ctx.beginPath();
    for (let s = 0; s <= 10; s++) {
      const t = s / 10, a = t * len, b = o + Math.sin(t * 7 + ph) * amp;
      vert ? (s ? ctx.lineTo(x + b, y + a) : ctx.moveTo(x + b, y + a)) : (s ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b));
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- contact shadows: soft, so furniture sits on the floor instead of floating ----------
function contact(x, y, rx, ry, a = .4) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(6,4,2,${a})`); g.addColorStop(.55, `rgba(6,4,2,${a * .55})`); g.addColorStop(1, 'rgba(6,4,2,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, PI * 2); ctx.fill();
  ctx.restore();
}
// Each room's shadows, drawn on its floor before the furniture: [x, y, rx, ry, strength].
const CONTACT = {
  study: [[83, 521, 52, 7, .55], [276, 521, 86, 8, .4], [323, 520, 34, 5, .45], [208, 520, 9, 3, .4], [182, 535, 32, 6, .5], [352, 649, 26, 5, .5]],
  conservatory: [[200, 534, 66, 7, .35], [308, 532, 54, 6, .35]],
  library: [[200, 526, 62, 6, .4], [98, 624, 58, 9, .35], [160, 609, 14, 3.5, .4], [333, 562, 26, 4, .35]],
  attic: [[91, 522, 52, 6, .5], [328, 521, 36, 5, .45], [274, 524, 18, 4, .4], [192, 552, 52, 7, .4]],
  observatory: [[200, 521, 40, 6, .5], [88, 607, 50, 6, .4], [310, 601, 50, 6, .4]],
};
function contactShadows(room) { for (const [x, y, rx, ry, a] of CONTACT[room]) contact(x, y, rx, ry, a); }
