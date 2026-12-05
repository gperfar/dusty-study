'use strict';
// The Dusty Study: Shop catalogue, save data, web spawning and time away.
// Scripts share one global scope and load in order (see index.html).

// ---------- shop ----------
const TOOLS = {
  capacity: { label: 'Cleaning tool', tiers: [
    { name: 'Feather duster', val: 70 },
    { name: 'Ostrich-plume duster', desc: 'Holds 110 bits of web.', val: 110, cost: 1500 },
    { name: 'Lambswool duster', desc: 'Holds 160 bits of web.', val: 160, cost: 4000 },
    { name: 'The Grand Duster', desc: 'Holds 230. Gilded handle.', val: 230, cost: 9000 },
    { name: 'Brass hand vacuum', desc: 'Holds 320. Gently draws in loose threads nearby.', val: 320, cost: 20000,
      vac: { pull: 46, force: 1.0, rate: 2 } },
    { name: 'The Copper Steam Vacuum', desc: 'Holds 450. Strong, steady suction. Deeply satisfying.', val: 450, cost: 45000,
      vac: { pull: 64, force: 1.6, rate: 3 } }] },
  reach: { label: 'Sweep', tiers: [
    { name: 'Narrow sweep', val: 16 },
    { name: 'Broad sweep', desc: 'Fuller plumes catch more threads.', val: 20, cost: 3000 },
    { name: 'Sweeping arc', desc: 'The widest reach of all.', val: 24, cost: 10000 }] },
};
const DECOR = [
  { id: 'fern', name: 'Potted fern', desc: 'Lives atop the bookcase. Very forgiving.', cost: 400, at: [102, 92] },
  { id: 'tea', name: 'Cup of tea', desc: 'Always warm, somehow.', cost: 600, at: [225, 378] },
  { id: 'sconce', name: 'Brass wall sconce', desc: 'More candlelight above the desk.', cost: 1500, at: [230, 272] },
  { id: 'rubber', name: 'Rubber plant', desc: 'Tall, glossy, and impossible to kill.', cost: 2500, at: [140, 436] },
  { id: 'gramophone', name: 'Gramophone', desc: 'Spins a record while you tidy.', cost: 5000, at: [62, 590] },
  { id: 'owl', name: 'Owl', desc: 'Keeps watch from the bookcase. Blinks.', cost: 8000, at: [62, 86] },
  { id: 'ivy', name: 'Trailing ivy', desc: 'Spills down the side of the bookcase.', cost: 3000, at: [122, 190] },
  { id: 'flowers', name: 'Pressed flowers', desc: 'A little gilt frame of summer, below the window.', cost: 4000, at: [176, 296] },
  { id: 'throw', name: 'Tartan throw', desc: 'Draped over the chair, for chilly evenings.', cost: 6000, at: [163, 430] },
  { id: 'chess', name: 'Chess set', desc: 'A game in progress on the rug. Nobody remembers whose turn it is.', cost: 10000, at: [134, 606] },
  { id: 'clock', name: 'Wall clock', desc: 'Brass, above the desk. Keeps the real time.', cost: 14000, at: [314, 292] },
  { id: 'telescope', name: 'Brass telescope', desc: 'Pointed at the window, for clear nights.', cost: 20000, at: [290, 572] },
];
function newState() { return { v: 1, lastTick: Date.now(), carry: 0, silk: 0, webs: [], tools: { capacity: 0, reach: 0 }, decor: {}, hidden: {}, streak: { n: 0, day: '' } }; }
function tier(id) { return (state && state.tools && state.tools[id]) || 0; }
// The tool in hand: any level bought so far. Defaults to the best one owned.
function inHand() { const e = state && state.equipped; return e == null ? tier('capacity') : Math.min(e, tier('capacity')); }
function cap() { return TOOLS.capacity.tiers[inHand()].val; }
function reach() { return TOOLS.reach.tiers[tier('reach')].val; }
function vacuum() { return TOOLS.capacity.tiers[inHand()].vac || null; }
function showsDecor(id) { return hasDecor(id) && !(state.hidden && state.hidden[id]); }   // owned and not hidden
function hasDecor(id) { return !!(state && state.decor && state.decor[id]); }

// ---------- state ----------
let state, webs = [], silk = 0;
function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 1) return false;
  state.tools = state.tools || { capacity: 0, reach: 0 }; state.decor = state.decor || {};
  state.hidden = state.hidden || {}; state.streak = state.streak || { n: 0, day: '' };
  if (state.decor.cat) { delete state.decor.cat; state.decor.rubber = true; }   // the cat was replaced by a plant
  silk = state.silk || 0;
  webs = (state.webs || []).filter(o => o.spot < SPOTS.length)
    .map(o => { const w = new Web(o.spot, o.seed); w.alpha = 1; return w.restore(o); }).filter(w => w.alive > 0);
  return true;
}
let replacingSave = false;           // set while loading a save code, so the reload doesn't save over it
function save() {
  if (replacingSave) return;
  state.silk = silk;
  state.webs = webs.filter(w => w.alive > 0).map(w => {
    const o = { spot: w.spot, seed: w.seed };
    if (w.kind) o.kind = w.kind;
    if (w.alive < w.total) { o.n = w.L.length; o.dead = w.deadList(); }   // remember half-cleared webs
    return o;
  });
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}
// Empty spots fill first; once every spot has a web, a second web can grow over the first.
const MAX_WEBS = 32, MAX_PER_SPOT = 2;
// Rare kinds: about 1 in 20 webs is golden; some are old and dusty (more of them after a long absence).
const GOLD_CHANCE = .05, DUSTY_CHANCE = .1, DUSTY_CHANCE_OLD = .3, GIANT_AFTER_MS = 5 * 864e5;
function spawnWeb(spin, old) {
  if (webs.length >= MAX_WEBS) return null;
  const count = SPOTS.map(() => 0); for (const w of webs) count[w.spot]++;
  const pool = SPOTS.map((_, i) => i).filter(i => i !== GIANT_SPOT);
  const least = Math.min(...pool.map(i => count[i])); if (least >= MAX_PER_SPOT) return null;
  const pick = pool.filter(i => count[i] === least);
  const w = new Web(pick[Math.floor(Math.random() * pick.length)], Math.floor(Math.random() * 2 ** 31));
  const roll = Math.random();
  if (roll < GOLD_CHANCE) w.kind = 'gold';
  else if (roll < GOLD_CHANCE + (old ? DUSTY_CHANCE_OLD : DUSTY_CHANCE)) w.kind = 'dusty';
  if (spin) { w.build = 0; w.alpha = 1; if (w.kind === 'gold') { glint(); toast('A golden web is being spun. Catch it for triple silk!'); } }
  webs.push(w);
  return w;
}
// ---------- daily rhythm: a bonus for the first spotless study each day, and a gentle streak ----------
const DAILY_BONUS = 50;
const dayKey = (t = new Date()) => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`;
const yesterdayKey = () => { const y = new Date(); y.setDate(y.getDate() - 1); return dayKey(y); };
function dailyClean() {
  const st = state.streak, today = dayKey();
  if (st.day === today) return;                         // already had today's bonus
  st.n = st.day === yesterdayKey() ? st.n + 1 : 1; st.day = today;
  silk += DAILY_BONUS; glint();
  celebrate(200, 300, `Spotless! +${DAILY_BONUS}`);
  toast(`A spotless study! Daily tidy bonus: +${DAILY_BONUS} silk.` + (st.n >= 2 ? ` That's ${st.n} days in a row.` : ''));
  save();
}
// Shown only from 2 days on, and only while it's alive (cleaned today or yesterday). Missing a day just resets it.
function streakText() {
  const st = state.streak;
  return st && st.n >= 2 && (st.day === dayKey() || st.day === yesterdayKey()) ? `· ${st.n} days` : '';
}
function fmtDur(ms) {
  const h = ms / 3600e3;
  if (h < 1) return Math.max(1, Math.round(ms / 60e3)) + ' min';
  if (h < 36) return Math.round(h) + ' hour' + (Math.round(h) === 1 ? '' : 's');
  return Math.round(h / 24) + ' days';
}
function tick(show) {
  const now = Date.now(), el = Math.max(0, now - state.lastTick);
  state.lastTick = now; state.carry += el;
  const n = Math.floor(state.carry / SPAWN_MS); state.carry -= n * SPAWN_MS;
  let spawned = 0, golden = 0, giant = false;
  for (let i = 0; i < n; i++) {
    const w = spawnWeb(!show, el >= 2 * 864e5);
    if (!w) { state.carry = 0; break; }
    spawned++; if (w.kind === 'gold') golden++;
  }
  if (el >= GIANT_AFTER_MS && !webs.some(w => w.kind === 'giant')) {
    const w = new Web(GIANT_SPOT, Math.floor(Math.random() * 2 ** 31)); w.kind = 'giant'; webs.push(w); giant = true;
  }
  save();
  if (show && el > 20 * 60e3) {
    let msg;
    if (webs.length >= MAX_WEBS - 2) msg = `Away ${fmtDur(el)}… the spiders have claimed the study. Fetch the duster.`;
    else if (spawned) msg = `Away ${fmtDur(el)}. ${spawned} new web${spawned > 1 ? 's have' : ' has'} been spun.`;
    else if (!webs.length) msg = `Away ${fmtDur(el)}. The study remains immaculate.`;
    else msg = `Away ${fmtDur(el)}. Nothing new in the corners.`;
    if (giant) msg += ' A giant web stretches across the wall!';
    if (golden) msg += golden > 1 ? ` ${golden} of them glint gold.` : ' One of them glints gold.';
    toast(msg);
  }
}
