'use strict';
// The Dusty Study: spiders you meet on the webs, catching them under a glass, and the naturalist's journal.
// Scripts share one global scope and load in order (see index.html).
// Spiders are never harmed: sweeping makes them scurry away, and caught ones are set free in the garden.

// ---------- the species ----------
// rooms: where it can appear (null = anywhere). when(): extra conditions (time of day, weather, decorations).
// weight 0 = only appears in special webs (golden or giant). style and colours drive the drawing.
const isMorning = () => SKY.phase === 'dawn' || (SKY.phase === 'day' && new Date().getHours() < 12);
const SPECIES = [
  { id: 'pholcus', name: 'Daddy long-legs spider', latin: 'Pholcus phalangioides', style: 'longleg', size: .9,
    col: { abd: '#cdb894', mark: '#9c8662', head: '#d8c6a2', leg: '#a8916c' }, rooms: ['study', 'library', 'attic'], weight: 3,
    trivia: 'When something disturbs its web, it whirls round so fast that it becomes a blur.',
    hint: 'Lanky and pale, it keeps to quiet corners: the study, the library, the attic.' },
  { id: 'money', name: 'Money spider', latin: 'family Linyphiidae', style: 'tiny', size: .6,
    col: { abd: '#2a2224', mark: '#4a3c3f', head: '#3a2f31', leg: '#5a4a48' }, rooms: null, weight: 3,
    trivia: 'Travels by "ballooning": it lets out a thread of silk and floats off on the breeze, sometimes for hundreds of kilometres. Finding one is said to bring luck.',
    hint: 'Tiny, glossy and lucky. It turns up anywhere.' },
  { id: 'zebra', name: 'Zebra jumping spider', latin: 'Salticus scenicus', style: 'jumper', size: .85,
    col: { abd: '#2a2422', mark: '#efe6d6', head: '#3a302c', leg: '#4a3c36' }, rooms: ['conservatory', 'observatory'], weight: 2,
    when: () => SKY.phase !== 'night' && ['clear', 'partly'].includes(SKY.weather),
    trivia: 'Spins no web to hunt. It stalks by sight with remarkable eyes that see colour, and will turn its head to look at you.',
    hint: 'Loves sunshine on glass. Look in the conservatory or the observatory on a bright day.' },
  { id: 'argiope', name: 'Silver garden spider', latin: 'Argiope argentata', style: 'zigzag', size: 1.15, ar: true,
    col: { abd: '#e9e6dc', mark: '#d9a23a', head: '#cfcabb', leg: '#3a3430' }, rooms: ['conservatory'], weight: 2,
    when: () => isMorning() && !['rain', 'storm'].includes(SKY.weather),
    trivia: 'Common in Argentine gardens. It weaves bright zigzag ribbons of silk into its web, and scientists still argue about why.',
    hint: 'Something weaves silver zigzags in the glasshouse on fine mornings.' },
  { id: 'crab', name: 'Crab spider', latin: 'Misumena vatia', style: 'crab', size: .9,
    col: { abd: '#f2e28a', mark: '#d9867a', head: '#f4ecc4', leg: '#ecdf9c' }, rooms: ['conservatory'], weight: 2,
    when: () => hasDecor('lemon') || hasDecor('orchids'),
    trivia: 'Waits on flowers for visiting insects, and can slowly change colour between white and yellow to match its bloom.',
    hint: 'It hides among flowers. Perhaps the conservatory needs some.' },
  { id: 'wolf', name: 'Wolf spider', latin: 'family Lycosidae', style: 'wolf', size: 1.15,
    col: { abd: '#6b5038', mark: '#a88a62', head: '#7a5e42', leg: '#5e4630' }, rooms: ['library', 'attic'], weight: 2,
    trivia: 'Hunts on foot rather than with a web. Mothers carry their babies on their backs until they are old enough to set off alone.',
    hint: 'A hunter that roams the library floor.' },
  { id: 'lace', name: 'Lace-weaver spider', latin: 'Amaurobius similis', style: 'lace', size: .95,
    col: { abd: '#4a3426', mark: '#a88a62', head: '#5a3e2b', leg: '#6b4a2a' }, rooms: ['library', 'attic'], weight: 2,
    trivia: 'Combs its silk into a fluffy, woolly lace that tangles insects’ feet. No glue needed.',
    hint: 'It makes woolly webs among old books.' },
  { id: 'flattie', name: 'Flattie', latin: 'Selenops', style: 'flat', size: 1.1, ar: true,
    col: { abd: '#8a7a66', mark: '#5e5244', head: '#9a8a74', leg: '#7a6a56' }, rooms: ['study', 'library', 'attic'], weight: 2,
    trivia: 'A familiar visitor in Argentine homes. It is so flat it slips behind picture frames, and it can spin round to catch prey faster than almost any other animal.',
    hint: 'Very flat, very fast. It lives behind picture frames.' },
  { id: 'bolas', name: 'Bolas spider', latin: 'Mastophora', style: 'bolas', size: 1, ar: true,
    col: { abd: '#e2cfa8', mark: '#a07a52', head: '#d4bc92', leg: '#b8a07a' }, rooms: null, weight: 2, when: () => SKY.phase === 'night',
    trivia: 'Fishes for moths at night by swinging a single sticky ball on a thread, and even gives off a scent that mimics a female moth.',
    hint: 'Only out at night, fishing with a sticky ball.' },
  { id: 'cross', name: 'Garden orb-weaver', latin: 'Araneus diadematus', style: 'orb', size: 1.05,
    col: { abd: '#8a5a32', mark: '#f2e6cc', head: '#7a4e2c', leg: '#6b4a2a' }, rooms: null, weight: 2, when: () => ['rain', 'storm'].includes(SKY.weather),
    trivia: 'Eats its old web each evening, recycling the silk, then spins a fresh one. It carries a little white cross on its back.',
    hint: 'Comes indoors when it rains.' },
  { id: 'spiny', name: 'Spiny orb-weaver', latin: 'Micrathena', style: 'spiny', size: .95, ar: true,
    col: { abd: '#f2ead6', mark: '#2a2422', head: '#3a302c', leg: '#3a302c' }, rooms: ['conservatory'], weight: 2,
    trivia: 'Its body is armoured with little spines, which makes it a prickly mouthful for any bird that tries.',
    hint: 'A prickly little character among the glasshouse plants.' },
  { id: 'communal', name: 'Communal orb-weaver', latin: 'Parawixia bistriata', style: 'communal', size: 1, ar: true,
    col: { abd: '#b8743a', mark: '#5a3418', head: '#a8642e', leg: '#7a4a24' }, rooms: null, weight: 1, when: () => SKY.phase === 'dusk',
    trivia: 'Lives in colonies of hundreds in Argentina and Paraguay. By day they huddle together in a ball; at dusk they spread out and spin one great shared web.',
    hint: 'Sociable. Comes out at dusk.' },
  { id: 'lynx', name: 'Green lynx spider', latin: 'Peucetia', style: 'lynx', size: 1.05, ar: true,
    col: { abd: '#6cc05a', mark: '#d24a4a', head: '#86d070', leg: '#9ad48a' }, rooms: ['conservatory'], weight: 2, when: () => SKY.phase === 'day',
    trivia: 'Bright green and spiny-legged, it hunts on plants without a web, pouncing on insects that visit the flowers.',
    hint: 'Green as a leaf. Hunts among plants in daylight.' },
  { id: 'golden', name: 'Golden silk orb-weaver', latin: 'Trichonephila clavipes', style: 'golden', size: 1.35, ar: true, weight: 0,
    col: { abd: '#e0c060', mark: '#f4eed8', head: '#5a4a3a', leg: '#3a2e24' }, rooms: null,
    trivia: 'Spins silk that shines gold in the sun. A cape woven entirely from golden orb-weaver silk was shown at the Victoria and Albert Museum in London.',
    hint: 'Look for a web that glints gold.' },
  { id: 'darwin', name: "Darwin's bark spider", latin: 'Caerostris darwini', style: 'bark', size: 1.3, weight: 0,
    col: { abd: '#8a8274', mark: '#5e5850', head: '#7a7266', leg: '#6a6258' }, rooms: null,
    trivia: 'Spins the biggest webs known, right across rivers, with silk tougher than Kevlar. Named for Charles Darwin, who once explored Argentina.',
    hint: 'Only a truly giant web could hold this one.' },
];
const SPEC = Object.fromEntries(SPECIES.map(s => [s.id, s]));
const SPIDER_SCALE = .62;                        // size in the room (the journal draws them bigger)
const SPIDER_CHANCE = .12, MAX_SPIDERS = 3, NEW_SPECIES_SILK = 200, RELEASE_SILK = 10;

// ---------- drawing a spider (in the room, or big in the journal) ----------
// Friendly on purpose: rounded bodies, big shiny eyes. g is any canvas context.
// outline: a pale edge around legs and body, so even dark spiders stand out against dark wood.
function drawSpider(g, x, y, s, sp, t, alpha = 1, pencil = false, outline = false) {
  const EDGE = 'rgba(250,242,224,.85)';
  const c = pencil ? { abd: '#cfc2a4', mark: '#b8aa8c', head: '#cfc2a4', leg: '#b8aa8c' } : sp.col, st = sp.style;
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= alpha; g.lineCap = 'round'; g.lineJoin = 'round';
  const legLen = st === 'longleg' ? 2.5 : st === 'golden' || st === 'lynx' || st === 'zigzag' ? 1.8 : st === 'crab' ? 1.5 : st === 'tiny' || st === 'jumper' || st === 'bolas' ? 1 : 1.3;
  const flat = st === 'flat' ? 1.25 : 1, lw = st === 'longleg' ? 1 : st === 'tiny' ? 1.6 : 2;
  // eight legs: two bones each, knees up, a gentle twitch
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    let ang = (-.95 + i * .62) * (st === 'flat' ? .75 : 1);
    if (st === 'crab' && i < 2) ang -= .35;
    const tw = Math.sin(t * .08 + i * 1.7 + side) * .05, len = 9 * legLen * (st === 'crab' && i < 2 ? 1.35 : 1) * (i === 3 ? .95 : 1);
    const a = ang + tw, kx = side * Math.cos(a) * len * .55 * flat, ky = Math.sin(a) * len * .55 - 4 * legLen;
    const fx = side * Math.cos(a) * len * flat, fy = Math.sin(a) * len + 3 * legLen;
    g.beginPath(); g.moveTo(side * 2.5, -1 + i * .8); g.lineTo(kx, ky); g.lineTo(fx, fy);
    if (outline) { g.strokeStyle = EDGE; g.lineWidth = lw + 2; g.stroke(); }
    g.strokeStyle = c.leg; g.lineWidth = lw; g.stroke();
    if (!pencil && (st === 'zigzag' || st === 'golden')) { g.strokeStyle = st === 'golden' ? '#d9b84a' : '#d9c8a8'; g.lineWidth = lw * .8; g.beginPath(); g.moveTo(kx + (fx - kx) * .35, ky + (fy - ky) * .35); g.lineTo(kx + (fx - kx) * .55, ky + (fy - ky) * .55); g.stroke(); }
    if (!pencil && st === 'lynx') { g.strokeStyle = '#2a4a24'; g.lineWidth = .5; for (let k = .3; k < 1; k += .2) { const px = kx + (fx - kx) * k, py = ky + (fy - ky) * k; g.beginPath(); g.moveTo(px, py); g.lineTo(px + side * 1.4, py - 1.4); g.stroke(); } }
  }
  // abdomen
  const ab = { longleg: [4, 7.5, 6], tiny: [4.5, 4.8, 4.5], jumper: [5.5, 6.5, 6.5], zigzag: [7.5, 8, 8], crab: [7.5, 6.5, 5.5],
    wolf: [6, 7.5, 7], lace: [6, 7, 7], flat: [7, 6, 6], bolas: [7.5, 7.5, 7], orb: [7.5, 8, 7.5], spiny: [7.5, 6, 6.5],
    communal: [6.5, 7, 7], lynx: [5, 8.5, 8], golden: [5, 11, 10], bark: [8, 8.5, 8] }[st];
  const ay = ab[2];
  g.fillStyle = c.abd; g.beginPath(); g.ellipse(0, ay, ab[0], ab[1], 0, 0, PI * 2);
  if (outline) { g.strokeStyle = EDGE; g.lineWidth = 2; g.stroke(); }
  g.fill();
  if (!pencil) {
    g.fillStyle = c.mark; g.strokeStyle = c.mark;
    if (st === 'jumper') for (const k of [-.3, .15, .6]) { g.beginPath(); g.ellipse(0, ay + k * ab[1], ab[0] * .85, 1.1, 0, 0, PI * 2); g.fill(); }
    if (st === 'zigzag') { g.beginPath(); g.ellipse(0, ay + 2.5, ab[0] * .8, ab[1] * .55, 0, 0, PI * 2); g.fill(); g.fillStyle = '#2a2422'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 2.6, ay + 3, 1.2, 0, PI * 2); g.fill(); } }
    if (st === 'crab') { g.fillStyle = c.mark; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 4, ay, 1.2, 3, k * .3, 0, PI * 2); g.fill(); } }
    if (st === 'wolf' || st === 'lace' || st === 'communal') { g.lineWidth = 1.1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-3 + k * .6, ay - 2 + k * 3); g.lineTo(0, ay + k * 3); g.lineTo(3 - k * .6, ay - 2 + k * 3); g.stroke(); } }
    if (st === 'wolf') { g.fillStyle = '#d8c4a0'; for (const [bx, by] of [[-3, ay - 3], [2, ay - 1], [-1, ay + 3], [3, ay + 4], [-3, ay + 5]]) { g.beginPath(); g.arc(bx, by, 1.1, 0, PI * 2); g.fill(); } }
    if (st === 'flat' || st === 'bark') { for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(Math.cos(k * 2.1) * ab[0] * .55, ay + Math.sin(k * 1.7) * ab[1] * .5, 1.1, 0, PI * 2); g.fill(); } }
    if (st === 'bolas') { g.beginPath(); g.arc(-2.5, ay - 2, 1.6, 0, PI * 2); g.arc(2.5, ay - 2, 1.6, 0, PI * 2); g.fill(); }
    if (st === 'orb') { g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, ay - 4); g.lineTo(0, ay + 3); g.moveTo(-2.5, ay - 1); g.lineTo(2.5, ay - 1); g.stroke(); for (const [dx, dy] of [[-3, ay - 4], [3, ay - 4], [-3, ay + 3], [3, ay + 3]]) { g.beginPath(); g.arc(dx, dy, .9, 0, PI * 2); g.fill(); } }
    if (st === 'spiny') { g.fillStyle = c.mark; for (const [sx, sy] of [[-6, ay - 2], [6, ay - 2], [-5, ay + 4], [5, ay + 4], [0, ay + 6.5]]) { g.beginPath(); g.moveTo(sx * .75, sy - 1); g.lineTo(sx * 1.3, sy + (sy > ay ? 2 : -1)); g.lineTo(sx * .75, sy + 1.5); g.fill(); } g.beginPath(); g.ellipse(0, ay, 2.2, 3, 0, 0, PI * 2); g.fill(); }
    if (st === 'lynx') { g.lineWidth = .9; g.beginPath(); g.moveTo(-1.5, ay - 6); g.lineTo(-1.5, ay + 5); g.moveTo(1.5, ay - 6); g.lineTo(1.5, ay + 5); g.stroke(); }
    if (st === 'golden') { g.fillStyle = c.mark; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(-2.2, ay - 5 + k * 3.2, .9, 0, PI * 2); g.arc(2.2, ay - 5 + k * 3.2, .9, 0, PI * 2); g.fill(); } }
    if (st === 'longleg') { g.lineWidth = .8; g.beginPath(); g.moveTo(0, ay - 4); g.lineTo(0, ay + 5); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-ab[0] * .35, ay - ab[1] * .35, ab[0] * .3, ab[1] * .22, -.5, 0, PI * 2); g.fill();   // a soft shine
  }
  // head, with big friendly eyes
  const hr = st === 'jumper' ? 5 : st === 'tiny' ? 3.2 : st === 'golden' ? 4 : 4.2;
  g.fillStyle = c.head; g.beginPath(); g.ellipse(0, -2, hr * (st === 'flat' ? 1.3 : 1.05), hr, 0, 0, PI * 2);
  if (outline) { g.strokeStyle = EDGE; g.lineWidth = 2; g.stroke(); }
  g.fill();
  if (!pencil) {
    const er = st === 'jumper' ? 2.2 : st === 'tiny' ? 1.3 : 1.6, ey = -3;
    g.fillStyle = '#1a1210'; g.beginPath(); g.arc(-1.9 * er / 1.6, ey, er, 0, PI * 2); g.arc(1.9 * er / 1.6, ey, er, 0, PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-1.9 * er / 1.6 + .5, ey - .6, er * .38, 0, PI * 2); g.arc(1.9 * er / 1.6 + .5, ey - .6, er * .38, 0, PI * 2); g.fill();
  } else { g.strokeStyle = '#a89878'; g.lineWidth = .8; g.setLineDash([2, 1.5]); g.beginPath(); g.ellipse(0, ay, ab[0], ab[1], 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }
  if (st === 'bolas' && !pencil) {                                       // the sticky ball on its thread
    g.strokeStyle = 'rgba(240,235,220,.8)'; g.lineWidth = .5; const bx = 7 + Math.sin(t * .05) * 2, by = 20;
    g.beginPath(); g.moveTo(5, 3); g.lineTo(bx, by); g.stroke(); g.fillStyle = 'rgba(250,240,200,.9)'; g.beginPath(); g.arc(bx, by + 1.5, 1.8, 0, PI * 2); g.fill();
  }
  g.restore();
}

// ---------- spiders living on webs ----------
let fleeing = [], hold = null, catching = null;
const HOLD_FRAMES = 38;                                  // about 0.6 s of pressing and holding
function spidersIn(room) {
  return room === curRoom() ? webs.filter(w => w.spider).length : roomData(room).webs.filter(o => o.spider).length;
}
// Which species might be on a new web here, now? Unfound species are a little more likely, so the journal fills up.
function pickSpecies(room, kind) {
  if (kind === 'gold' && Math.random() < .5) return 'golden';
  if (kind === 'giant') return Math.random() < .7 ? 'darwin' : null;
  const ok = SPECIES.filter(s => s.weight > 0 && (!s.rooms || s.rooms.includes(room)) && (!s.when || s.when()));
  const wt = s => s.weight * (state.journal && state.journal[s.id] ? 1 : 2);
  let r = Math.random() * ok.reduce((a, s) => a + wt(s), 0);
  for (const s of ok) { r -= wt(s); if (r <= 0) return s.id; }
  return null;
}
function maybeSpider(room, kind) {
  if (!settings.spiders || spidersIn(room) >= MAX_SPIDERS) return null;
  if (kind !== 'giant' && kind !== 'gold' && Math.random() >= SPIDER_CHANCE) return null;
  if (kind === 'gold' && Math.random() >= .6) return null;
  return pickSpecies(room, kind);
}
function attachSpider(w, id) {
  if (!SPEC[id]) return;
  let qi = -1, best = -1;                                // sit near the hub: the busiest free point
  w.P.forEach((q, i) => { if (!q.pin && !q.dead && !q.fall && q.adj.length > best) { best = q.adj.length; qi = i; } });
  if (qi < 0) return;
  const q = w.P[qi];
  w.spider = { id, qi, x: q.x, y: q.y, ph: Math.random() * 9 };
}
function spiderFlee(w) {                                 // off it scurries, unharmed; another web will bring it back
  const sp = w.spider; if (!sp) return; w.spider = null;
  fleeing.push({ id: sp.id, x: sp.x, y: sp.y, vx: (sp.x < 200 ? -1 : 1) * 2.6, ph: sp.ph });
}
function spiderDodge(x, y) {                             // the duster comes close: hop to the far side of the web
  if (!settings.spiders) return;
  for (const w of webs) {
    const sp = w.spider; if (!sp || Math.hypot(sp.x - x, sp.y - y) > reach() + 14) continue;
    let bi = -1, bd = 0;
    w.P.forEach((q, i) => { if (q.dead || q.fall || q.snag) return; const d = Math.hypot(q.x - x, q.y - y); if (d > bd) { bd = d; bi = i; } });
    if (bi < 0 || bd < reach() + 12) spiderFlee(w); else sp.qi = bi;
  }
}
function updateSpider(w, sp) {
  let q = w.P[sp.qi];
  if (!q || q.dead || q.fall || q.snag) {
    let bi = -1, bd = 1e9;
    w.P.forEach((p, i) => { if (p.dead || p.fall || p.snag) return; const d = Math.hypot(p.x - sp.x, p.y - sp.y); if (d < bd) { bd = d; bi = i; } });
    if (bi < 0) return spiderFlee(w);
    sp.qi = bi; q = w.P[bi];
  }
  sp.x += (q.x - sp.x) * .22; sp.y += (q.y + 2 - sp.y) * .22;
}
function spiderAt(p) {
  for (const w of webs) { const sp = w.spider; if (sp && w.build >= 1 && Math.hypot(sp.x - p.x, sp.y - p.y) < 24) return w; }
  return null;
}

// ---------- press and hold to catch; moving turns it back into a sweep ----------
function spiderPointerDown(p) {
  if (!settings.spiders || catching) return false;
  const w = spiderAt(p); if (!w) return false;
  hold = { w, x: p.x, y: p.y, t: 0 }; return true;
}
function spiderPointerMove(p) {
  if (!hold) return false;
  if (Math.hypot(p.x - hold.x, p.y - hold.y) < 12) return true;
  const h = hold; hold = null;
  ptr.x = h.x; ptr.y = h.y; ptr.down = true; if (vacuum()) humStart(); sweep(h.x, h.y, h.x, h.y);
  return false;
}
function spiderPointerUp() { if (!hold) return false; hold = null; return true; }
function spiderStep() {
  if (hold) {
    if (!webs.includes(hold.w) || !hold.w.spider) hold = null;
    else if (++hold.t >= HOLD_FRAMES) { startCatch(hold.w); hold = null; }
  }
  if (catching && ++catching.t > 75) catching = null;
}
function startCatch(w) {
  const sp = w.spider; w.spider = null;
  const g = ROOMS[curRoom()].garden || [200, 160];
  catching = { id: sp.id, x: sp.x, y: sp.y, gx: g[0], gy: g[1], t: 0, ph: sp.ph };
  clink(); buzz(20, true);
  recordCatch(sp.id);
}
function recordCatch(id) {
  const s = SPEC[id], j = state.journal[id];
  if (!j) {
    state.journal[id] = { first: Date.now(), room: curRoom(), count: 1 };
    silk += NEW_SPECIES_SILK; glint(); seenHint('spiderCaught');
    setTimeout(() => {
      celebrate(200, 260, 'A new species!');
      toast(`A new page in the journal: the ${s.name}! Set free in the garden. +${NEW_SPECIES_SILK} silk`);
      document.getElementById('journalBtn').classList.add('nudge');
    }, 500);
  } else {
    j.count++; silk += RELEASE_SILK;
    setTimeout(() => floaters.push({ x: catching ? catching.x : 200, y: (catching ? catching.y : 200) - 20, text: `Set free! +${RELEASE_SILK}`, life: 1 }), 400);
  }
  save();
}
function clink() {                                       // the glass meeting the wall
  if (!AC || !settings.sfx) return;
  [2600, 3900].forEach((fr, i) => {
    const t = AC.currentTime + i * .02, o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .4);
  });
}
function drawGlass(x, y, a) {                            // an upturned drinking glass
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(x - 10, y + 11); ctx.lineTo(x - 8, y - 14); ctx.lineTo(x + 8, y - 14); ctx.lineTo(x + 10, y + 11); ctx.closePath();
  ctx.fillStyle = 'rgba(215,232,245,.22)'; ctx.fill(); ctx.strokeStyle = 'rgba(240,248,255,.75)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(x - 5, y - 11); ctx.lineTo(x - 6.5, y + 7); ctx.stroke();
  ctx.restore();
}
function drawSpiders() {
  if (!settings.spiders) { fleeing = []; return; }
  for (const w of webs) {
    const sp = w.spider; if (!sp) continue;
    updateSpider(w, sp); if (!w.spider || w.build < 1) continue;
    const held = hold && hold.w === w;
    const bob = held ? 0 : Math.sin(T * .05 + sp.ph) * .8, sx = sp.x, sy = sp.y + bob;
    const halo = ctx.createRadialGradient(sx, sy + 2, 1, sx, sy + 2, 18);   // a faint glow, so they're easy to spot
    halo.addColorStop(0, `rgba(255,244,222,${.3 * w.alpha})`); halo.addColorStop(1, 'rgba(255,244,222,0)');
    ctx.fillStyle = halo; ctx.fillRect(sx - 18, sy - 16, 36, 36);
    drawSpider(ctx, sx, sy, SPIDER_SCALE * SPEC[sp.id].size, SPEC[sp.id], held ? 0 : T + sp.ph, w.alpha, false, true);
    if (!hints.spider && w.alpha > .8) { seenHint('spider'); toast('A little spider! Press and hold it to catch it under a glass. It will be set free in the garden.'); }
    if (held) {                                          // the glass coming down, with a ring filling up
      const p = hold.t / HOLD_FRAMES;
      drawGlass(sp.x, sp.y - 26 * (1 - p), .35 + .65 * p);
      ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sp.x, sp.y, 17, -PI / 2, -PI / 2 + p * PI * 2); ctx.stroke();
    }
  }
  for (const f of fleeing) { f.x += f.vx; f.y += .35; drawSpider(ctx, f.x, f.y, SPIDER_SCALE * SPEC[f.id].size, SPEC[f.id], T * 3 + f.ph, 1, false, true); }
  fleeing = fleeing.filter(f => f.x > -20 && f.x < 420);
  if (catching) {                                        // a card slides under, then off to the garden
    const c = catching, t = c.t;
    const lift = Math.max(0, Math.min(1, (t - 16) / 50)), e = lift * lift * (3 - 2 * lift);
    const x = c.x + (c.gx - c.x) * e, y = c.y + (c.gy - c.y) * e - Math.sin(e * PI) * 30, a = 1 - Math.max(0, (t - 55) / 20);
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    drawSpider(ctx, x, y, SPIDER_SCALE * SPEC[c.id].size * (1 - e * .4), SPEC[c.id], 0, 1, false, true);
    drawGlass(x, y, 1);
    const slide = Math.min(1, t / 14); ctx.fillStyle = '#efe3c8'; ctx.fillRect(x - 13 + (1 - slide) * 22, y + 10, 26, 3);
    ctx.restore();
    if (t === 30) floaters.push({ x: c.gx, y: c.gy - 14, text: 'Off to the garden', life: 1 });
  }
}

// ---------- the journal ----------
const journalEl = document.getElementById('journal');
let journalSel = null;
function sizedCanvas(w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3), cnv = document.createElement('canvas');
  cnv.width = w * dpr; cnv.height = h * dpr; cnv.style.width = w + 'px'; cnv.style.height = h + 'px';
  const g = cnv.getContext('2d'); g.scale(dpr, dpr); return [cnv, g];
}
function washCanvas(g, w, h, seed, found) {             // a soft watercolour wash behind the drawing
  const R = rng(seed);
  for (let i = 0; i < 4; i++) {
    const x = w * (.3 + R() * .4), y = h * (.35 + R() * .3), r = Math.min(w, h) * (.28 + R() * .2);
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    const col = found ? ['216,230,210', '232,214,190', '222,214,236', '238,226,200'][i] : '226,216,196';
    grad.addColorStop(0, `rgba(${col},.75)`); grad.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
  }
}
function fmtFound(ts) { return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
function renderJournal() {
  const found = SPECIES.filter(s => state.journal[s.id]);
  document.getElementById('journalCount').textContent = `${found.length} of ${SPECIES.length} species found and set free.`;
  if (!journalSel) journalSel = (found[found.length - 1] || SPECIES[0]).id;
  const s = SPEC[journalSel], j = state.journal[s.id], page = document.getElementById('journalPage');
  const [big, bg] = sizedCanvas(300, 170);
  washCanvas(bg, 300, 170, s.id.length * 97, !!j);
  drawSpider(bg, 150, 78, 4.2 * (s.style === 'longleg' ? .75 : s.style === 'golden' || s.style === 'bark' ? .82 : 1), s, 0, 1, !j);
  page.innerHTML = '';
  const art = document.createElement('div'); art.className = 'jart'; art.appendChild(big); page.appendChild(art);
  const txt = document.createElement('div'); txt.className = 'jtext';
  txt.innerHTML = j
    ? `<div class="name">${s.name}${s.ar ? ' <span class="ar" title="Found in Argentina">Argentina</span>' : ''}</div><div class="kicker">${s.latin}</div>` +
      `<div class="desc">First found in ${roomLabel(j.room)} on ${fmtFound(j.first)}. Set free ${j.count === 1 ? 'once' : j.count + ' times'}.</div>` +
      `<p class="trivia">${s.trivia}</p>`
    : `<div class="name">Not yet found</div><p class="trivia">${s.hint}</p>`;
  page.appendChild(txt);
  const grid = document.getElementById('journalGrid'); grid.innerHTML = '';
  for (const sp of SPECIES) {
    const b = document.createElement('button'); b.className = 'jtile' + (sp.id === journalSel ? ' sel' : ''); b.dataset.sp = sp.id;
    b.setAttribute('aria-label', state.journal[sp.id] ? sp.name : 'Not yet found');
    const [cv2, g2] = sizedCanvas(52, 52);
    if (state.journal[sp.id]) { washCanvas(g2, 52, 52, sp.id.length * 31, true); drawSpider(g2, 26, 22, 1.05 * (sp.style === 'longleg' ? .7 : sp.style === 'golden' || sp.style === 'bark' ? .8 : 1), sp, 0); }
    else { g2.fillStyle = '#b8aa8c'; g2.font = 'italic 22px Georgia, serif'; g2.textAlign = 'center'; g2.fillText('?', 26, 34); }
    b.appendChild(cv2); grid.appendChild(b);
  }
}
function openJournal() { if (ptr.down) return; document.getElementById('journalBtn').classList.remove('nudge'); journalSel = null; renderJournal(); journalEl.classList.add('open'); journalEl.setAttribute('aria-hidden', 'false'); }
function closeJournal() { journalEl.classList.remove('open'); journalEl.setAttribute('aria-hidden', 'true'); }
document.getElementById('journalBtn').addEventListener('click', openJournal);
document.getElementById('closeJournal').addEventListener('click', closeJournal);
journalEl.addEventListener('click', e => {
  if (e.target === journalEl) return closeJournal();
  const t = e.target.closest('[data-sp]'); if (t) { journalSel = t.dataset.sp; renderJournal(); }
});

// ---------- setting: spiders on or off ----------
function renderCreatureRow() {
  const on = settings.spiders;
  document.getElementById('creatureRow').innerHTML =
    `<div class="item"><div class="info"><div class="name">Spiders</div><div class="desc">${on ? 'Little spiders visit the webs. Catch them for the journal.' : 'Off: no spiders appear, and the journal is put away.'}</div></div>` +
    `<button class="buy ${on ? 'on' : 'use'}" id="spiderBtn" aria-pressed="${on}">${on ? 'On' : 'Off'}</button></div>`;
}
function applySpiderSetting() { document.getElementById('journalBtn').hidden = !settings.spiders; }
document.getElementById('settings').addEventListener('click', e => {   // ui.js loads later, so look the panel up directly
  if (!e.target.closest('#spiderBtn')) return;
  settings.spiders = !settings.spiders; saveSettings(); applySpiderSetting(); renderCreatureRow();
});
// When spiders first arrive, the first one is waiting on a web you can already see.
function spiderBootstrap() {
  applySpiderSetting();
  if (!settings.spiders || Object.keys(state.journal).length || state.unlocked.some(id => spidersIn(id))) return;
  const ready = webs.filter(w => w.build >= 1 && w.kind !== 'giant'); if (!ready.length) return;
  const id = pickSpecies(curRoom()); if (id) attachSpider(ready[Math.floor(Math.random() * ready.length)], id);
}
