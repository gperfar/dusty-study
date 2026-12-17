'use strict';
// The Dusty Study: the rest of the year's special dates, each with a small touch in every room (December lives in seasonal.js).
// Valentine's, Easter, the fiestas patrias, the first days of spring, Halloween, and New Year's fireworks.
// House rules: cosy and friendly, no cats, and never any pretend cobwebs (she'd want to sweep them).
// Scripts share one global scope and load in order (see index.html).

// ---------- shared pieces ----------
// A string hanging between hooks, with n things on each span: item(x, y, count).
function swag(pts, sag, n, item, line = 'rgba(201,164,92,.8)') {
  let c = 0;
  ctx.strokeStyle = line; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) ctx.quadraticCurveTo((pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2 + sag * 2, ...pts[i]);
  ctx.stroke();
  for (let i = 1; i < pts.length; i++) for (let k = 1; k <= n; k++) {
    const t = (k - .5) / n, [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    item(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * sag * t * (1 - t), c++);
  }
}
const dot = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill(); };
const oval = (x, y, rx, ry, a, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, PI * 2); ctx.fill(); };
// Runs draw() with (x, y) as the origin, scaled by s and turned by a.
function at(x, y, s, a, draw) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); draw(); ctx.restore(); }
const sway = i => Math.sin(T * .02 + i * 1.7) * .09;
function afterDark(x, y, r, col, a) {                    // a pool of candlelight that only matters at night
  const k = a * (1 - SKY.cur.day * .8) * flick(), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Where each room's string hangs: [hooks, sag, things per span]. The study has two.
const HOOKS = {
  study: [[[[42, 123], [84, 123], [126, 123]], 5, 4], [[[122, 76], [200, 76], [278, 76]], 8, 7]],
  library: [[[[144, 379], [200, 379], [256, 379]], 6, 5]],
  conservatory: [[[[40, 122], [110, 122], [200, 112], [300, 122], [360, 122]], 9, 5]],
  attic: [[[[40, 216], [120, 216], [200, 216], [280, 216], [360, 216]], 8, 5]],
  observatory: [[[[0, 331], [100, 331], [200, 331], [300, 331], [400, 331]], 8, 6]],
};
function hang(item, line) { for (const [pts, sag, n] of HOOKS[curRoom()]) swag(pts, sag, n, item, line); }

// ---------- Valentine's: paper hearts, roses and a letter ----------
const ROSY = ['#c8324a', '#e38aa0', '#efd9d0', '#a8243c'];
function heart(x, y, s, col, a = 0) {
  at(x, y, s, a, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-7, -1, -4, -6, 0, -2.5); ctx.bezierCurveTo(4, -6, 7, -1, 0, 4); ctx.fill(); });
}
function potOf(x, y, s, flower, col = '#b8714a') {       // a pot of five stems; flower(x, y, i) draws each bloom
  at(x, y, s, 0, () => {
    oval(0, 0, 9, 1.6, 0, 'rgba(0,0,0,.25)');
    for (let i = 0; i < 5; i++) {
      const fx = (i - 2) * 5, fy = -22 - (i % 2) * 5 - (i === 2 ? 3 : 0);
      ctx.strokeStyle = '#4a7a44'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(fx * .4, -15, fx, fy); ctx.stroke();
      oval(fx * .7, -14 - (i % 2) * 2, 3.4, 1.5, i % 2 ? .7 : -.7, '#3f6a3a');
    }
    for (let i = 0; i < 5; i++) flower((i - 2) * 5, -22 - (i % 2) * 5 - (i === 2 ? 3 : 0), i);
    poly([-7, -11, 7, -11, 5, 0, -5, 0], col); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-8, -12, 16, 2.6);
  });
}
const rose = (x, y) => { dot(x, y, 3.4, '#b8283e'); dot(x - .6, y - .5, 2.2, '#d24a5e'); ctx.strokeStyle = '#8a1c30'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 4.4); ctx.stroke(); };
function loveLetter(x, y, s = 1, a = -.12) {
  at(x, y, s, a, () => { rrect(-12, -16, 24, 16, 1, '#f2e6cf'); ctx.strokeStyle = 'rgba(120,90,60,.55)'; ctx.lineWidth = .8;
    ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(0, -7); ctx.lineTo(12, -16); ctx.stroke(); heart(0, -6.5, .75, '#b8283e'); });
}

// ---------- Easter: painted eggs, a nest, and a chocolate rabbit ----------
const EGGS = [['#e8a0b0', '#fbeee6'], ['#8fb8d0', '#f6edd8'], ['#e8c77a', '#b8714a'], ['#9cc09a', '#fbf2dc'], ['#b8a0d0', '#f6e6b0']];
function egg(x, y, s, i, a = 0) {                        // (x, y) is the bottom of the egg
  const [base, trim] = EGGS[i % EGGS.length];
  at(x, y, s, a, () => {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-7, 0, -6, -13, 0, -13); ctx.bezierCurveTo(6, -13, 7, 0, 0, 0); ctx.fillStyle = base; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = trim; ctx.strokeStyle = trim; ctx.lineWidth = 1.1;
    if (i % 3 === 0) { ctx.fillRect(-7, -8, 14, 1.3); ctx.fillRect(-7, -4, 14, 1.3); }
    else if (i % 3 === 1) for (const [dx, dy] of [[-3, -4], [0, -7], [3, -4], [0, -2], [-2.5, -9.5], [2.5, -9.5]]) { ctx.beginPath(); ctx.arc(dx, dy, .95, 0, PI * 2); ctx.fill(); }
    else { ctx.beginPath(); for (let k = -6; k <= 6; k += 2) ctx.lineTo(k, -6 + (k / 2 % 2 ? 1.5 : -1.5)); ctx.stroke(); }
    ctx.restore(); oval(-2, -8.5, 1, 2, .3, 'rgba(255,255,255,.45)');
  });
}
function nest(x, y, s = 1, k = 0) {
  at(x, y, s, 0, () => { egg(-7, -4, .95, k, -.25); egg(6, -4, .95, k + 1, .25); egg(0, -3, 1.05, k + 2);
    oval(0, -2, 15, 5, 0, '#8a6a3e'); ctx.strokeStyle = '#c9a062'; ctx.lineWidth = .8;
    for (let i = 0; i < 11; i++) { ctx.beginPath(); ctx.moveTo(-14 + i * 2.4, -4 + i % 3); ctx.lineTo(-9 + i * 2.2, -1 + (i * 5) % 4); ctx.stroke(); } });
}
function chocolateRabbit(x, y, s = 1) {
  at(x, y, s, 0, () => { const c = '#5a3320'; oval(0, 0, 11, 2, 0, 'rgba(0,0,0,.25)');
    oval(-2.5, -26, 2.2, 7, -.15, c); oval(3, -26, 2.2, 7, .2, c); oval(0, -8, 8, 9, 0, c); dot(0, -18, 5.4, c); dot(7.5, -5, 2.6, c);
    oval(-3, -10, 1.8, 5, .2, 'rgba(255,220,180,.22)'); dot(-2, -19, .8, '#f2e0c0'); dot(2, -19, .8, '#f2e0c0');
    bow(0, -12.5, .8); });
}

// ---------- fiestas patrias: celeste and white, escarapelas, and a mate ----------
const CELESTE = '#8fc0e0', BLANCO = '#f6f2e6';
function pennant(x, y, i) { at(x, y, 1, sway(i), () => poly([-5, 0, 5, 0, 0, 11], i % 2 ? BLANCO : CELESTE)); }
function escarapela(x, y, s = 1) {
  at(x, y, s, 0, () => { poly([-3, 3, 0, 3, -2, 15, -5, 13], CELESTE); poly([3, 3, 0, 3, 2, 15, 5, 13], BLANCO);
    for (let k = 0; k < 10; k++) dot(Math.cos(k * PI / 5) * 5, Math.sin(k * PI / 5) * 5, 2.2, CELESTE);
    dot(0, 0, 4.8, BLANCO); dot(0, 0, 2.3, CELESTE); });
}
function mate(x, y, s = 1) {
  at(x, y, s, 0, () => { oval(0, 0, 7, 1.3, 0, 'rgba(0,0,0,.25)');
    ctx.strokeStyle = '#d8d2c4'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(1, -12); ctx.lineTo(7, -23); ctx.lineTo(9, -23); ctx.stroke();
    oval(0, -6, 7, 6.4, 0, '#6b3a22'); rrect(-5, -14, 10, 4.5, 1, '#c9c2b2'); oval(0, -13.6, 4.4, 1.2, 0, '#6f8a3e'); oval(-3, -7, 1.3, 3, .3, 'rgba(255,255,255,.2)'); });
  drawSteam(x - s, y - 15 * s, 2, .6 * s);
}
const ceibo = (x, y) => { for (const a of [-.7, 0, .7]) oval(x + Math.sin(a) * 2, y + 1 - Math.cos(a) * 2, 1.6, 3.6, a, '#d0362e'); };   // Argentina's national flower

// ---------- the first days of spring: blossom everywhere ----------
const PETALS = ['#e79ab8', '#f2c1d0', '#f6e6ee', '#d982b0'];
function blossom(x, y, s, i = 0) {
  at(x, y, s, i, () => { for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; oval(Math.cos(a) * 2.6, Math.sin(a) * 2.6, 2.4, 1.7, a, PETALS[i % 4]); } dot(0, 0, 1.3, '#e8b84a'); });
}
function flowerString(x, y, i) { oval(x - 4, y, 3.4, 1.7, .5, '#4f7a45'); oval(x + 4, y, 3.4, 1.7, -.5, '#6a9a58'); blossom(x, y, 1.05, i); }
function blossomBranch(x, y, s = 1) {                    // lapacho in a vase: Rosario's streets turn pink with it
  at(x, y, s, 0, () => { oval(0, 0, 8, 1.5, 0, 'rgba(0,0,0,.25)'); ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 1.2;
    const tips = [[-13, -34], [-5, -41], [5, -38], [13, -31]];
    for (const [a, b] of tips) { ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(a * .2, b * .6, a, b); ctx.stroke(); }
    tips.forEach(([a, b], i) => { for (let k = 0; k < 4; k++) blossom(a * (.55 + k * .15) + (k % 2 ? 2.5 : -2.5), -12 + (b + 12) * (.5 + k * .17), .9, i + k); });
    ctx.fillStyle = '#5f8f9a'; ctx.beginPath(); ctx.moveTo(-3, -15); ctx.quadraticCurveTo(-9, -4, -5, 0); ctx.lineTo(5, 0); ctx.quadraticCurveTo(9, -4, 3, -15); ctx.closePath(); ctx.fill();
    oval(-3, -6, 1.1, 3, .2, 'rgba(255,255,255,.35)'); });
}
const tulip = (x, y, i) => { const c = ['#d24a4a', '#e8b84a', '#e38aa0'][i % 3]; oval(x, y, 2.8, 3.8, 0, c); poly([x - 2.8, y - 1, x - 2.4, y - 5, x, y - 2.5, x + 2.4, y - 5, x + 2.8, y - 1], c); };

// ---------- Halloween: lanterns, paper bats and a shy ghost ----------
function pumpkin(x, y, s = 1, mood = 0) {                // (x, y) is where it sits; the candle inside glows after dark
  afterDark(x, y - 9 * s, 34 * s, '255,160,60', .42);
  at(x, y, s, 0, () => { oval(0, 0, 13, 2.2, 0, 'rgba(0,0,0,.3)');
    poly([-1.5, -17, 2, -17, 3.5, -22, .5, -22], '#5a7a3a');
    for (const [dx, w, c] of [[-7, 6, '#c8621e'], [7, 6, '#c8621e'], [-3.6, 6, '#dc7426'], [3.6, 6, '#dc7426'], [0, 5, '#e88432']]) oval(dx, -9, w, 9, 0, c);
    const lit = 1 - SKY.cur.day * .55; ctx.fillStyle = `rgba(255,${210 + 15 * Math.sin(T * .13 + x)},110,${lit})`;
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (const e of [-1, 1]) { ctx.beginPath(); if (mood === 1 && e > 0) { ctx.moveTo(2.6, -11); ctx.lineTo(6.4, -11); ctx.stroke(); } else { ctx.arc(e * 4.4, -11, 1.9, 0, PI * 2); ctx.fill(); } }   // round eyes, or a wink
    ctx.beginPath(); ctx.moveTo(-6.5, -6.5); ctx.quadraticCurveTo(0, -4.5, 6.5, -6.5); ctx.quadraticCurveTo(0, .8, -6.5, -6.5); ctx.fill(); ctx.fillStyle = '#c8621e'; ctx.fillRect(-1.2, -5.8, 2.2, 1.8); });
}
function paperBat(x, y, i) {
  at(x, y + 4, .95, sway(i), () => { ctx.fillStyle = i % 2 ? '#3a2c48' : '#d0702a'; 
    if (i % 2) { ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(-5, -7, -10, -3); ctx.quadraticCurveTo(-7, -2, -6, 2); ctx.quadraticCurveTo(-3, 0, 0, 4); ctx.quadraticCurveTo(3, 0, 6, 2); ctx.quadraticCurveTo(7, -2, 10, -3); ctx.quadraticCurveTo(5, -7, 0, -3); ctx.fill();
      dot(-1.1, -1.5, .7, '#f2e6c8'); dot(1.1, -1.5, .7, '#f2e6c8'); }
    else poly([-5, -4, 5, -4, 0, 7], ctx.fillStyle); });
}
function ghost(x, y, s = 1) {                            // small, round and rather bashful
  const b = Math.sin(T * .03) * 4, peek = .72 + .12 * Math.sin(T * .017);
  afterDark(x, y + b, 34 * s, '220,230,255', .22);
  at(x, y + b, s, Math.sin(T * .02) * .06, () => { ctx.globalAlpha *= peek; ctx.fillStyle = '#f2eee2'; ctx.beginPath(); ctx.moveTo(-11, 14); ctx.quadraticCurveTo(-13, -16, 0, -16); ctx.quadraticCurveTo(13, -16, 11, 14);
    for (let k = 0; k < 3; k++) ctx.quadraticCurveTo(7.5 - k * 7.3, 9 + (k % 2) * 8, 3.7 - k * 7.3, 14); ctx.closePath(); ctx.fill(); friendlyFace(0, -4, 1); });
}
function friendlyFace(x, y, s) { at(x, y, s, 0, () => { oval(-3.6, 0, 1.5, 2.1, 0, '#2a2224'); oval(3.6, 0, 1.5, 2.1, 0, '#2a2224'); dot(-3.1, -.8, .5, '#fff'); dot(4.1, -.8, .5, '#fff');
  oval(-6.4, 3.4, 1.7, 1, 0, 'rgba(226,140,140,.6)'); oval(6.4, 3.4, 1.7, 1, 0, 'rgba(226,140,140,.6)'); ctx.strokeStyle = '#2a2224'; ctx.lineWidth = .9; ctx.beginPath(); ctx.arc(0, 2.4, 1.7, .3, PI - .3); ctx.stroke(); }); }
function witchHat(x, y, s, a) {
  at(x, y, s, a, () => { oval(0, 0, 15, 3.4, 0, '#2e2438'); ctx.fillStyle = '#3a2c48'; ctx.beginPath(); ctx.moveTo(-9, -1); ctx.quadraticCurveTo(-4, -12, 5, -25); ctx.quadraticCurveTo(5, -12, 9, -1); ctx.closePath(); ctx.fill();
    poly([-8.6, -2, 8.6, -2, 7.6, -6, -6.8, -6], '#d0702a'); rrect(-2.6, -7, 5.2, 5.4, .8, '#e8c77a'); rrect(-1.2, -5.6, 2.4, 2.6, .4, '#d0702a'); });
}
const telescopeTip = () => [200 + Math.cos(-1.18) * 136, 404 + Math.sin(-1.18) * 136];

// ---------- the calendar (months count from 0) ----------
function easterSunday(y) {                               // the usual (Gregorian) calculation
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
}
const between = (d, m, from, to) => d.getMonth() === m && d.getDate() >= from && d.getDate() <= to;
SEASONS.push(
  { id: 'valentine', name: "Valentine's", when: d => between(d, 1, 7, 15), note: 'Someone has been cutting out paper hearts, and there is a letter on the window sill. ❤️',
    rooms: {
      study() { hang((x, y, i) => heart(x, y + 5, 1.15, ROSY[i % 4], sway(i))); potOf(159, 260, .95, rose, '#efe5cc'); loveLetter(232, 260); },
      library() { hang((x, y, i) => heart(x, y + 5, 1.2, ROSY[i % 4], sway(i))); potOf(160, 376, .8, rose, '#efe5cc'); loveLetter(240, 376, .85, .1); },
      conservatory() { hang((x, y, i) => heart(x, y + 5, 1.3, ROSY[i % 4], sway(i))); for (const x of [72, 200, 328]) potOf(x, 394, 1.15, rose); },
      attic() { hang((x, y, i) => heart(x, y + 5, 1.3, ROSY[i % 4], sway(i)));   // a hatbox of old love letters
        oval(122, 551, 24, 3, 0, 'rgba(0,0,0,.28)'); loveLetter(115, 532, .8, -.3); loveLetter(130, 532, .8, .25); rrect(102, 528, 40, 22, 2, '#c98a94'); ctx.fillStyle = '#efd9d0'; ctx.fillRect(119, 528, 6, 22); bow(122, 529, 1.1); },
      observatory() { hang((x, y, i) => heart(x, y + 5, 1.3, ROSY[i % 4], sway(i)));
        const pts = [[200, 228], [188, 216], [177, 198], [180, 182], [191, 180], [200, 192], [209, 180], [220, 182], [223, 198], [212, 216]], n = 1 - SKY.cur.day;   // a new constellation
        ctx.strokeStyle = n > .4 ? 'rgba(255,214,224,.5)' : 'rgba(168,36,60,.5)'; ctx.lineWidth = .9; ctx.beginPath(); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.stroke();
        pts.forEach(([x, y], i) => star(x, y, 3 + Math.sin(T * .05 + i) * .6, n > .4 ? '#ffe3ea' : '#b8283e')); loveLetter(240, 532, 1); },
    } },
  { id: 'easter', name: 'Easter', when: d => { const t = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - easterSunday(d.getFullYear())) / 864e5); return t >= -8 && t <= 1; },
    note: 'Painted eggs have turned up all over the house. Nobody knows who hid them. 🥚',
    rooms: {
      study() { hang((x, y, i) => egg(x, y + 12, .85, i, sway(i))); nest(161, 260, 1); chocolateRabbit(232, 260, .85); egg(88, 548, 1.1, 1, .2); egg(102, 552, 1, 4, -.3); },
      library() { hang((x, y, i) => egg(x, y + 12, .85, i, sway(i))); nest(162, 376, .85, 2); chocolateRabbit(240, 376, .75); egg(276, 540, 1.1, 0, .3); egg(288, 543, 1, 3, -.2); },
      conservatory() { hang((x, y, i) => egg(x, y + 13, 1, i, sway(i))); nest(72, 394, 1.15); nest(328, 394, 1.15, 3); potOf(200, 394, 1, tulip); for (const [x, y, i] of [[150, 545, 1], [164, 549, 2], [242, 547, 4]]) egg(x, y, 1.2, i, (i - 2) * .15); },
      attic() { hang((x, y, i) => egg(x, y + 13, 1, i, sway(i))); nest(122, 550, 1.3, 1); chocolateRabbit(246, 538, 1.1); egg(91, 430, 1, 3, .1); },
      observatory() { hang((x, y, i) => egg(x, y + 13, 1, i, sway(i))); nest(242, 532, 1.1, 1); egg(158, 530, 1.6, 4); star(158, 523, 3); },
    } },
  { id: 'patria', name: 'Fiestas patrias', when: d => between(d, 4, 18, 25) || between(d, 5, 17, 20) || between(d, 6, 5, 9),   // 25 de Mayo, Día de la Bandera, 9 de Julio
    note: 'The house is dressed in celeste and white for the fiesta patria, and the mate is ready. 🇦🇷',
    rooms: {
      study() { hang(pennant, '#e6dcc4'); for (const x of [122, 200, 278]) escarapela(x, 77, .8); mate(160, 260, 1); },
      library() { hang(pennant, '#e6dcc4'); for (const x of [144, 200, 256]) escarapela(x, 380, .8); mate(240, 376, .8); },
      conservatory() { hang(pennant, '#e6dcc4'); for (const x of [72, 200, 328]) potOf(x, 394, 1.15, ceibo); },
      attic() { hang(pennant, '#e6dcc4'); for (const x of [120, 200, 280]) escarapela(x, 217); mate(122, 550, 1.3); },
      observatory() { hang(pennant, '#e6dcc4'); for (const x of [100, 300]) escarapela(x, 332); const [x, y] = telescopeTip(); escarapela(x, y, 1.1); mate(242, 532, 1.1); },
    } },
  { id: 'spring', name: 'First days of spring', when: d => homeSouth() ? between(d, 8, 18, 30) : between(d, 2, 18, 31),
    note: 'Spring is here! There is blossom in every room, and petals on the breeze. 🌸',
    rooms: {
      study() { hang(flowerString, '#5a7a4a'); blossomBranch(160, 260, .95); potOf(234, 260, .8, tulip); },
      library() { hang(flowerString, '#5a7a4a'); blossomBranch(162, 376, .8); potOf(242, 376, .75, tulip); },
      conservatory() { hang(flowerString, '#5a7a4a'); potOf(72, 394, 1.2, tulip); blossomBranch(200, 394, 1.1); potOf(328, 394, 1.2, tulip); },
      attic() { hang(flowerString, '#5a7a4a'); blossomBranch(122, 550, 1.1);   // a straw hat for the dress form
        oval(274, 397, 17, 4, 0, '#d9b878'); ctx.fillStyle = '#e8cc92'; ctx.beginPath(); ctx.ellipse(274, 396, 9, 10, 0, PI, 0); ctx.fill(); ctx.fillStyle = '#d982b0'; ctx.fillRect(265, 392, 18, 3.4); blossom(282, 393, 1); },
      observatory() { hang(flowerString, '#5a7a4a'); blossomBranch(242, 532, 1.1); const [x, y] = telescopeTip(); [0, 1, 2].forEach(i => blossom(x - 7 + i * 7, y + i * 2.5, 1.3, i)); },
    } },
  { id: 'halloween', name: 'Halloween', when: d => between(d, 9, 20, 31) || between(d, 10, 1, 2),
    note: 'Pumpkins have appeared around the house, and something shy is hiding in the attic. 🎃',
    rooms: {
      study() { hang(paperBat); pumpkin(160, 260, .85); pumpkin(234, 260, .65, 1); pumpkin(88, 552, 1.15, 1); },
      library() { hang(paperBat); pumpkin(162, 376, .75, 1); pumpkin(240, 376, .75); pumpkin(276, 546, 1.2); pumpkin(298, 552, .8, 1); },
      conservatory() { hang(paperBat); pumpkin(72, 394, 1.1); pumpkin(200, 394, .8, 1); pumpkin(328, 394, 1.1, 1); pumpkin(152, 550, 1.3); },
      attic() { hang(paperBat); pumpkin(122, 551, 1.15, 1); if (!showsDecor('rocker')) friendlyFace(192, 452, 1.5); ghost(showsDecor('rocker') ? 236 : 246, 470, 1); },
      observatory() { hang(paperBat); pumpkin(244, 534, 1.2); pumpkin(156, 532, .9, 1); const [x, y] = telescopeTip(); witchHat(x, y + 2, 1.1, .3); },
    } },
);

// ---------- New Year: silent fireworks outside every window, all through the nights of 31 December and 1 January ----------
function newYearOn(d = new Date()) {
  if (settings.seasonal === false) return false;
  if (SEASON_PREVIEW) return SEASON_PREVIEW === 'newyear';
  return between(d, 11, 31, 31) && d.getHours() >= 12 || between(d, 0, 1, 1);
}
function drawFireworks(x0, y0, w, h, sz) {
  const dark = 1 - SKY.cur.day; if (dark < .5 || !newYearOn()) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const n = w > 200 ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const len = 150 + i * 23, t = T + i * 61, p = (t % len) / len, R = rng(Math.floor(t / len) * 7919 + i * 104729 + 5);
    const x = x0 + (.15 + R() * .7) * w, y = y0 + (.12 + R() * .4) * h, col = ['255,200,110', '255,120,130', '140,190,255', '170,235,170', '225,160,255'][(Math.floor(t / len) + i * 2) % 5], r = (17 + R() * 12) * sz;
    if (p < .25) {                                       // the rocket climbs
      const q = p / .25, yy = y0 + h * .85 + (y - y0 - h * .85) * (1 - (1 - q) ** 2);
      ctx.strokeStyle = `rgba(255,230,180,${.7 * dark})`; ctx.lineWidth = sz; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x, yy + 7 * sz); ctx.stroke(); continue;
    }
    const q = (p - .25) / .75, out = 1 - (1 - q) ** 3, a = Math.min(1, (1 - q) * 1.9) * dark;
    if (q < .15) dot(x, y, r * .5, `rgba(255,250,230,${(1 - q / .15) * .6 * dark})`);
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = 1.7 * sz;
    for (let k = 0; k < 14; k++) { const b = k / 14 * PI * 2 + i, d = r * out * (k % 2 ? 1 : .72), g = q * q * 9 * sz;   // petals of light that droop as they fade
      ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * d * .6, y + Math.sin(b) * d * .6 + g * .5); ctx.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d + g); ctx.stroke(); dot(x + Math.cos(b) * d, y + Math.sin(b) * d + g, 1.1 * sz, `rgba(255,248,230,${a * (.5 + .5 * Math.sin(T * .6 + k * 2))})`); }
  }
  ctx.restore();
}

// ---------- testing: step through the seasons whatever the date (hidden testing buttons) ----------
document.getElementById('seasonTest').addEventListener('click', () => {
  const ids = [null, ...SEASONS.map(s => s.id), 'newyear'];
  SEASON_PREVIEW = ids[(ids.indexOf(SEASON_PREVIEW) + 1) % ids.length]; seasonCache.at = -1e9;
  SKY.override = SEASON_PREVIEW === 'newyear' ? ['night', 'clear'] : null; updateSky();   // fireworks need the dark
  toast('Season: ' + (SEASON_PREVIEW === 'newyear' ? "New Year's fireworks" : SEASON_PREVIEW ? SEASONS.find(s => s.id === SEASON_PREVIEW).name : 'following the calendar'));
});
