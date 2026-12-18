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
const SPIDER_CHANCE = .12, MAX_SPIDERS = 3, NEW_SPECIES_SILK = 200, RELEASE_SILK = 100;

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
let fleeing = [], hold = null, cine = null;
const HOLD_FRAMES = 21;                                  // about 0.35 s of pressing and holding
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
  if (cine) { endCine(); return true; }                 // a tap skips the close-up
  if (!settings.spiders) return false;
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
  if (cine) cineStep();
}
// Caught! The finger can lift: a short close-up plays away from where it was (see drawCine).
function startCatch(w) {
  const sp = w.spider; w.spider = null;
  const isNew = !state.journal[sp.id];
  buzz(20, true);
  cine = { id: sp.id, t: 0, isNew, ph: sp.ph, cy: sp.y > 330 ? 215 : 465, day: SKY.cur.day };
  recordCatch(sp.id);
}
function recordCatch(id) {
  const j = state.journal[id];
  if (!j) { state.journal[id] = { first: Date.now(), room: curRoom(), count: 1 }; silk += NEW_SPECIES_SILK; seenHint('spiderCaught'); }
  else { j.count++; silk += RELEASE_SILK; }
  if (journalComplete() && !hasDecor('specimens')) { state.decor.specimens = true; completedJournal = true; }   // the reward (celebrated after the close-up)
  save();
}
// ---------- the reward for finding every species: a framed watercolour of all of them, in the study ----------
let completedJournal = false;
const journalComplete = () => SPECIES.every(s => state.journal[s.id]);
DECOR.push({ id: 'specimens', room: 'study', name: 'Framed spider watercolours', reward: true,
  desc: 'All fifteen species, painted in one gilt frame. Earned by finding every spider in the journal.', at: [314, 216], cost: 0 });
function celebrateJournal() {
  completedJournal = false; glint(); setTimeout(chime, 500);
  celebrate(200, 260, 'Every spider found!');
  toast('You found every spider in the journal! A framed watercolour of the whole collection now hangs in the study. ✨');
}
function drawSpecimenFrame() {                           // hangs where the study's portrait was, 3 across and 5 down
  rrect(282, 178, 64, 80, 2, '#a98445'); ctx.strokeStyle = '#d6b06a'; ctx.lineWidth = 1; ctx.strokeRect(285, 181, 58, 74);
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(288, 184, 52, 68);
  ctx.fillStyle = 'rgba(216,230,210,.6)'; ctx.beginPath(); ctx.ellipse(314, 216, 22, 30, 0, 0, PI * 2); ctx.fill();
  SPECIES.forEach((s, i) => {
    const x = 297 + (i % 3) * 17, y = 193 + Math.floor(i / 3) * 12.6;
    drawSpider(ctx, x, y, .21 * (s.style === 'longleg' ? .8 : s.style === 'golden' || s.style === 'bark' ? .85 : 1), s, 0);
  });
  ctx.fillStyle = '#8a6a36'; ctx.fillRect(300, 254, 28, 3);
}
{ const under = ROOMS.study.under; ROOMS.study.under = () => { if (under) under(); if (showsDecor('specimens')) drawSpecimenFrame(); }; }
// ---------- the catch close-up ----------
// About 2.8 seconds: the glass comes down (clink), a card slides under, then the scene changes to the garden,
// the glass lifts and the spider strolls off into the grass. Tap anywhere to skip.
const CINE_LEN = 170, CINE_GARDEN = 80;
function cineStep() {
  const c = cine, t = ++c.t;
  if (t === 26) clink();
  if (t === 40) paperSlide();
  if (t === CINE_GARDEN + 6) gardenSounds(c.day);
  if (t === CINE_GARDEN + 40 && c.isNew) glint();
  if (t >= CINE_LEN) endCine();
}
function endCine() {
  const c = cine; cine = null;
  if (c && c.isNew) { document.getElementById('journalBtn').classList.add('nudge'); openJournalAt(c.id); }
  if (completedJournal) celebrateJournal();
}
function paperSlide() { if (AC && settings.sfx) burst(1900, 1.1, .035, .16, 'bandpass'); }
function gardenSounds(day) {                             // birdsong by day, crickets after dark
  if (!AC || !settings.sfx) return;
  if (day > .4) for (let i = 0; i < 3; i++) {
    const t = AC.currentTime + i * .16 + Math.random() * .05, o = AC.createOscillator(), g = AC.createGain(), f = 2600 + Math.random() * 900;
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.35, t + .07); o.frequency.exponentialRampToValueAtTime(f * .95, t + .12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .15);
  } else for (let i = 0; i < 6; i++) burst(4300, 22, .012, .03, 'bandpass', i * .055 + (i > 2 ? .25 : 0));
}
function clink() {                                       // the glass meeting the wall
  if (!AC || !settings.sfx) return;
  [2600, 3900].forEach((fr, i) => {
    const t = AC.currentTime + i * .02, o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(.04, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .4);
  });
}
// The close-up's glass, upturned: wide enough for long legs. Measurements are from its centre.
const GLASS = { top: -62, rim: 48, topW: 43, rimW: 52 };
function drawGlass(x, y, a) {
  const { top, rim, topW, rimW } = GLASS;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-rimW, rim); ctx.lineTo(-topW, top + 7); ctx.quadraticCurveTo(-topW, top, -topW + 7, top);
  ctx.lineTo(topW - 7, top); ctx.quadraticCurveTo(topW, top, topW, top + 7); ctx.lineTo(rimW, rim); ctx.closePath();
  ctx.fillStyle = 'rgba(215,232,245,.11)'; ctx.fill(); ctx.strokeStyle = 'rgba(240,248,255,.75)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(240,248,255,.3)'; ctx.fillRect(-topW + 5, top + 2, topW * 2 - 10, 5);                // the thick base
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-topW + 9, top + 16); ctx.lineTo(-rimW + 11, rim - 22); ctx.stroke();
  ctx.restore();
}
// How far a species reaches from its centre, legs, twitches and all (measured once from a drawing of it).
const spiderBoxes = {};
function spiderBox(sp) {
  if (spiderBoxes[sp.id]) return spiderBoxes[sp.id];
  const N = 160, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true });
  for (let t = 0; t < 130; t += 9) drawSpider(g, N / 2, N / 2, 2, sp, t, 1, false, true);
  const d = g.getImageData(0, 0, N, N).data; let w = 0, y0 = N, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 20) { w = Math.max(w, Math.abs(x - N / 2)); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return spiderBoxes[sp.id] = { w: w / 2, top: (y0 - N / 2) / 2, bottom: (y1 - N / 2) / 2 };
}
// Its size in the close-up: true to the species, but always with room to spare inside the glass.
// mid centres it in the glass, stand puts its feet on the card.
function cinePose(sp) {
  const b = spiderBox(sp), s = Math.min(2.7 * sp.size, (GLASS.topW - 5) / b.w, (GLASS.rim - GLASS.top - 24) / (b.bottom - b.top));
  return { s, mid: (GLASS.top + GLASS.rim) / 2 - (b.top + b.bottom) / 2 * s, stand: GLASS.rim - 4 - b.bottom * s };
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
    if (held) {                                          // a big ring fills up around the finger, so it peeks out on every side
      const p = hold.t / HOLD_FRAMES;
      ctx.lineWidth = 4.5; ctx.strokeStyle = 'rgba(239,229,204,.35)'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, 0, PI * 2); ctx.stroke();
      ctx.strokeStyle = '#e8c77a'; ctx.beginPath(); ctx.arc(sp.x, sp.y, 36, -PI / 2, -PI / 2 + p * PI * 2); ctx.stroke();
    }
  }
  for (const f of fleeing) { f.x += f.vx; f.y += .35; drawSpider(ctx, f.x, f.y, SPIDER_SCALE * SPEC[f.id].size, SPEC[f.id], T * 3 + f.ph, 1, false, true); }
  fleeing = fleeing.filter(f => f.x > -20 && f.x < 420);
}

// The close-up, drawn over the room in a round window away from where the finger was.
function drawCine() {
  if (!cine) return;
  const c = cine, t = c.t, sp = SPEC[c.id], ease = x => x * x * (3 - 2 * x);
  const k = Math.min(1, t / 12) * (1 - Math.max(0, (t - (CINE_LEN - 14)) / 14));
  const cx = 200, cy = c.cy, R = 108 * ease(k);
  ctx.save();
  ctx.fillStyle = `rgba(12,8,6,${.55 * k})`; ctx.fillRect(-60, -60, VW + 120, VH + 120);
  if (R > 2) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, PI * 2); ctx.clip();
    if (t < CINE_GARDEN) cineIndoor(cx, cy, t, sp, c); else cineGarden(cx, cy, t - CINE_GARDEN, sp, c);
    const f = 1 - Math.abs(t - CINE_GARDEN) / 10;                         // a soft flash as the scene changes
    if (f > 0) { ctx.fillStyle = `rgba(255,248,232,${f * .9})`; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); }
    ctx.restore();
    ctx.strokeStyle = '#b8914f'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(239,227,200,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, PI * 2); ctx.stroke();
  }
  if (t > CINE_GARDEN + 14) {                                              // the caption
    const a = Math.min(1, (t - CINE_GARDEN - 14) / 12) * k, below = cy < 350, y0 = below ? cy + 108 + 34 : cy - 108 - 46;
    ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#1a1210';
    const line = (txt, y, font, col) => { ctx.font = font; ctx.strokeText(txt, cx, y); ctx.fillStyle = col; ctx.fillText(txt, cx, y); };
    if (c.isNew) line('A new species for the journal!', y0 - 22, 'italic 600 15px "EB Garamond", Georgia, serif', '#e8c77a');
    line(sp.name, y0, '600 21px "EB Garamond", Georgia, serif', '#efe5cc');
    line(`Set free in the garden · +${c.isNew ? NEW_SPECIES_SILK : RELEASE_SILK} silk`, y0 + 22, 'italic 600 16px "EB Garamond", Georgia, serif', '#d6b06a');
    ctx.globalAlpha = a * .55; line('tap to skip', y0 + 42, 'italic 13px "EB Garamond", Georgia, serif', '#efe5cc');
  }
  ctx.restore();
}
function cineIndoor(cx, cy, t, sp, c) {                  // the spider on its web; the glass comes down, a card slides under
  const g = ctx.createRadialGradient(cx, cy - 20, 10, cx, cy, 120); g.addColorStop(0, '#5a4030'); g.addColorStop(1, '#24170f');
  ctx.fillStyle = g; ctx.fillRect(cx - 120, cy - 120, 240, 240);
  ctx.strokeStyle = 'rgba(236,230,214,.45)'; ctx.lineWidth = .8;          // the web behind it
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120); ctx.stroke(); }
  for (let r = 22; r < 120; r += 18) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, PI * 2); ctx.stroke(); }
  const pose = cinePose(sp), p = ease01((t - 34) / 20), lift = t > 56 ? ease01((t - 56) / 20) * 12 : 0;
  const gy = cy + 4 - 175 * (1 - ease01(t / 26)) - lift;                  // the glass descends, lands at t = 26
  drawSpider(ctx, cx, cy + 4 - lift + pose.mid + (pose.stand - pose.mid) * p, pose.s, sp, t < 26 ? t * 2 + c.ph : 0, 1, false, true);   // it steps down onto the card
  drawGlass(cx, gy, 1);
  if (t > 34) drawCard(cx + 170 * (1 - p), cy + 4 + GLASS.rim - lift);     // the card slides in under the rim
}
function drawCard(x, y) {
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(x - 60, y, 120, 6);
  ctx.fillStyle = 'rgba(90,62,43,.35)'; ctx.fillRect(x - 60, y + 6, 120, 1.5);
}
function cineGarden(cx, cy, tg, sp, c) {                 // set down on the grass; the glass lifts; off it strolls
  const C = SKY.cur;
  const sky = ctx.createLinearGradient(0, cy - 110, 0, cy + 20); sky.addColorStop(0, rgb(C.top)); sky.addColorStop(1, rgb(C.bot));
  ctx.fillStyle = sky; ctx.fillRect(cx - 120, cy - 120, 240, 240);
  if (C.sun > .1) { ctx.fillStyle = rgb([255, 247, 222], C.sun); ctx.beginPath(); ctx.arc(cx + 52, cy - 58, 12, 0, PI * 2); ctx.fill(); }
  if (C.moon > .1) { ctx.fillStyle = rgb([241, 230, 200], C.moon); ctx.beginPath(); ctx.arc(cx + 52, cy - 58, 10, 0, PI * 2); ctx.fill(); }
  if (C.stars > .1) { const R = rng(55); ctx.fillStyle = rgb([233, 225, 204], C.stars); for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(cx - 100 + R() * 200, cy - 100 + R() * 80, .9, 0, PI * 2); ctx.fill(); } }
  const day = C.day, hedge = mix([22, 40, 28], [70, 120, 70], day), grass = mix([30, 52, 34], [96, 150, 82], day);
  ctx.fillStyle = rgb(hedge); for (let x = cx - 130; x < cx + 140; x += 30) { ctx.beginPath(); ctx.ellipse(x, cy - 2, 22, 26, 0, 0, PI * 2); ctx.fill(); }
  ctx.fillStyle = rgb(grass); ctx.fillRect(cx - 120, cy + 10, 240, 120);
  for (const [fx, fy, col] of [[-70, 40, '#e38aa0'], [-40, 66, '#f2d24a'], [58, 46, '#efe5cc'], [84, 70, '#9a86c4'], [-90, 78, '#f2d24a']]) {
    ctx.fillStyle = col; ctx.globalAlpha = .4 + .6 * day; ctx.beginPath(); ctx.arc(cx + fx, cy + fy, 3, 0, PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  const pose = cinePose(sp), ground = cy + 22;
  const land = ease01(Math.min(1, tg / 14)), walk = Math.max(0, tg - 22);
  const sx = cx + walk * 1.7, sy = ground - 70 * (1 - land) - (walk ? Math.abs(Math.sin(walk * .5)) * 1.2 : 0);
  ctx.globalAlpha = Math.max(0, 1 - Math.max(0, walk - 38) / 18);
  drawSpider(ctx, sx, sy + pose.stand, pose.s, sp, walk ? walk * 6 : 0);
  ctx.globalAlpha = 1;
  if (tg < 34) {                                                           // the glass and card, then lifted away
    const up = tg > 14 ? ease01((tg - 14) / 20) : 0;
    drawGlass(cx, sy - up * 120, 1 - up);
    if (tg < 30) drawCard(cx - Math.max(0, tg - 14) * 12, sy + GLASS.rim);
  }
  ctx.strokeStyle = rgb(mix(grass, [20, 40, 20], .35)); ctx.lineWidth = 1.6;                 // blades of grass in front
  for (let x = cx - 110; x < cx + 120; x += 7) { const h = 8 + (x * 7 % 9); ctx.beginPath(); ctx.moveTo(x, ground + 54); ctx.quadraticCurveTo(x + 2, ground + 54 - h * .6, x + 4 + Math.sin(T * .03 + x) * 1.5, ground + 54 - h); ctx.stroke(); }
}
const ease01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function openJournalAt(id) {                             // new species: the journal opens on its fresh page
  if (ptr.down) return;
  document.getElementById('journalBtn').classList.remove('nudge');
  journalSel = id; showJournalPart('spiders'); journalEl.classList.add('open'); journalEl.setAttribute('aria-hidden', 'false');
  const art = document.querySelector('#journalPage .jart'); if (art) { art.classList.remove('pasted'); void art.offsetWidth; art.classList.add('pasted'); }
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
  document.getElementById('journalCount').textContent = found.length === SPECIES.length
    ? `All ${SPECIES.length} species found and set free. ✨ Their watercolours hang in the study.` : `${found.length} of ${SPECIES.length} species found and set free.`;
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
function openJournal() { if (ptr.down) return; document.getElementById('journalBtn').classList.remove('nudge'); journalSel = null; showJournalPart(journalPart); journalEl.classList.add('open'); journalEl.setAttribute('aria-hidden', 'false'); }
function closeJournal() { journalEl.classList.remove('open'); journalEl.setAttribute('aria-hidden', 'true'); }
document.getElementById('journalBtn').addEventListener('click', () => { const b = document.getElementById('journalBtn'); if (b.classList.contains('nudge') && letterFresh) { letterFresh = false; journalPart = 'letters'; } openJournal(); });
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
function applySpiderSetting() { document.getElementById('journalBtn').hidden = !settings.spiders && !lettersOpen(); }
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
