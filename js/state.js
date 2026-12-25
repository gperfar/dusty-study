'use strict';
// The Dusty Study: Shop catalogue, save data, web spawning and time away.
// Scripts share one global scope and load in order (see index.html).

// ---------- shop ----------
const TOOLS = {
  capacity: { label: 'Cleaning tool', tiers: [
    { name: 'Feather duster', val: 70 },
    { name: 'Ostrich-plume duster', desc: 'Holds 110 bits of web.', val: 110, cost: 1500 },
    { name: 'Lambswool duster', desc: 'Holds 160 bits of web.', val: 160, cost: 4000 },
    { name: 'The Grand Duster', desc: 'Holds 230 bits of web. Gilded handle.', val: 230, cost: 9000 },
    { name: 'Brass hand vacuum', desc: 'Holds 320 bits of web, and gently draws in loose threads nearby.', val: 320, cost: 20000,
      vac: { pull: 46, force: 1.0, rate: 2 } },
    { name: 'The Copper Steam Vacuum', desc: 'Holds 450 bits of web. Pulls harder, and from further away. Deeply satisfying.', val: 450, cost: 45000,
      vac: { pull: 64, force: 1.6, rate: 3 } }] },
  reach: { label: 'Sweep width', tiers: [
    { name: 'Narrow sweep', desc: 'Where everyone starts.', val: 16 },
    { name: 'Broad sweep', desc: 'Each stroke cleans 25% wider than at the start.', val: 20, cost: 3000 },
    { name: 'Sweeping arc', desc: 'Each stroke cleans 50% wider than at the start.', val: 24, cost: 10000 }] },
};
const DECOR = [                // room: which room it belongs in (the study unless stated)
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
function newState() {
  return { v: 1, lastTick: Date.now(), silk: 0, room: 'study', unlocked: ['study'], rooms: { study: { webs: [], carry: 0 } },
    tools: { capacity: 0, reach: 0 }, decor: {}, hidden: {}, asleep: {}, streak: { n: 0, day: '' }, journal: {} };
}
function tier(id) { return (state && state.tools && state.tools[id]) || 0; }
// The tool in hand: any level bought so far. Defaults to the best one owned.
function inHand() { const e = state && state.equipped; return e == null ? tier('capacity') : Math.min(e, tier('capacity')); }
function cap() { return TOOLS.capacity.tiers[inHand()].val; }
function reach() { return TOOLS.reach.tiers[tier('reach')].val; }
function vacuum() { return TOOLS.capacity.tiers[inHand()].vac || null; }
let dozing = false;                                          // true while a sleeping room is being drawn: lights out, nothing steaming or playing
const LIVELY = { tea: 1, lights: 1, fairylights: 1, planetarium: 1, meteors: 1 };
function showsDecor(id) { return hasDecor(id) && !(state.hidden && state.hidden[id]) && !(dozing && LIVELY[id]); }   // owned and not hidden
function hasDecor(id) { return !!(state && state.decor && state.decor[id]); }

// ---------- state ----------
// `webs` holds the live webs of the room you're in; other rooms keep theirs saved in state.rooms.
let state, webs = [], silk = 0;
const curRoom = () => (state && state.room) || 'study';
function roomData(id) { if (!state.rooms[id]) state.rooms[id] = { webs: [], carry: 0 }; return state.rooms[id]; }
// Rooms put to bed (sleep.js) grow no webs. While you visit one, `webs` is empty and its real webs stay safe in the save.
const isAsleep = id => !!(state && state.asleep && state.asleep[id]);
const awakeRooms = () => state.unlocked.filter(id => !isAsleep(id));
function webCount(id) { return isAsleep(id) ? 0 : id === curRoom() ? webs.length : roomData(id).webs.length; }
function serializeWebs(list) {
  return list.filter(w => w.alive > 0).map(w => {
    const o = { spot: w.spot, seed: w.seed };
    if (w.kind) o.kind = w.kind;
    if (w.spider) o.spider = w.spider.id;
    if (w.alive < w.total) { o.n = w.L.length; o.dead = w.deadList(); }   // remember half-cleared webs
    return o;
  });
}
function liveWebs(id) {
  return roomData(id).webs.filter(o => o.spot < ROOMS[id].spots.length)
    .map(o => { const w = new Web(o.spot, o.seed, id); w.alpha = 1; return w.restore(o); }).filter(w => w.alive > 0);
}
// Older saves had one room: move its webs into the study.
function migrate(st) {
  if (!st.rooms) { st.rooms = { study: { webs: st.webs || [], carry: st.carry || 0 } }; delete st.webs; delete st.carry; }
  st.unlocked = (st.unlocked || ['study']).filter(id => ROOMS[id]);
  if (!st.unlocked.includes('study')) st.unlocked.unshift('study');
  if (!st.room || !st.unlocked.includes(st.room)) st.room = 'study';
  st.journal = st.journal || {};
  st.asleep = st.asleep || {}; if (st.unlocked.every(id => st.asleep[id])) st.asleep = {};   // one room is always awake
  return st;
}
function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || state.v !== 1) return false;
  migrate(state);
  state.tools = state.tools || { capacity: 0, reach: 0 }; state.decor = state.decor || {};
  state.hidden = state.hidden || {}; state.streak = state.streak || { n: 0, day: '' };
  if (state.decor.cat) { delete state.decor.cat; state.decor.rubber = true; }   // the cat was replaced by a plant
  silk = state.silk || 0;
  webs = isAsleep(curRoom()) ? [] : liveWebs(curRoom());
  return true;
}
let replacingSave = false;           // set while loading a save code, so the reload doesn't save over it
function save() {
  if (replacingSave) return;
  state.silk = silk;
  if (!isAsleep(curRoom())) roomData(curRoom()).webs = serializeWebs(webs);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}
// Empty spots fill first; once every spot has a web, a second web can grow over the first.
const MAX_PER_SPOT = 2;
// Rare kinds: about 1 in 20 webs is golden; some are old and dusty (more of them after a long absence).
const GOLD_CHANCE = .05, DUSTY_CHANCE = .1, DUSTY_CHANCE_OLD = .3, GIANT_AFTER_MS = 5 * 864e5;
// Grows a web in any room: a live Web in the room you're in, or a saved description in the others.
function spawnWeb(room = curRoom(), spin, old) {
  const R = ROOMS[room], live = room === curRoom(), list = live ? webs : roomData(room).webs;
  if (list.length >= R.max) return null;
  const count = R.spots.map(() => 0); for (const w of list) count[w.spot]++;
  const pool = R.spots.map((_, i) => i).filter(i => i !== R.giant);
  const least = Math.min(...pool.map(i => count[i])); if (least >= MAX_PER_SPOT) return null;
  const pick = pool.filter(i => count[i] === least), spot = pick[Math.floor(Math.random() * pick.length)];
  const seed = Math.floor(Math.random() * 2 ** 31), roll = Math.random();
  const dusty = Math.max(R.dusty || 0, old ? DUSTY_CHANCE_OLD : DUSTY_CHANCE);   // some rooms (the attic) are dustier
  const kind = roll < GOLD_CHANCE ? 'gold' : roll < GOLD_CHANCE + dusty ? 'dusty' : undefined;
  const spider = maybeSpider(room, kind);                // now and then, a little spider comes with it
  if (!live) { const o = { spot, seed }; if (kind) o.kind = kind; if (spider) o.spider = spider; list.push(o); return o; }
  const w = new Web(spot, seed, room); w.kind = kind; if (spider) attachSpider(w, spider);
  if (spin) { w.build = 0; w.alpha = 1; if (w.kind === 'gold') { glint(); toast('A golden web is being spun. Catch it for triple silk!'); } }
  webs.push(w);
  return w;
}
function addGiant(room) {
  const R = ROOMS[room], seed = Math.floor(Math.random() * 2 ** 31);
  const spider = maybeSpider(room, 'giant');
  if (room !== curRoom()) { const o = { spot: R.giant, seed, kind: 'giant' }; if (spider) o.spider = spider; roomData(room).webs.push(o); return; }
  const w = new Web(R.giant, seed, room); w.kind = 'giant'; if (spider) attachSpider(w, spider); webs.push(w);
}
const houseClean = () => awakeRooms().every(id => webCount(id) === 0);
const roomLabel = id => 'the ' + ROOMS[id].short.toLowerCase();   // "the study", "the conservatory"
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
  toast(`A spotless ${state.unlocked.length > 1 ? 'house' : 'study'}! Daily tidy bonus: +${DAILY_BONUS} silk.` + (st.n >= 2 ? ` That's ${st.n} days in a row.` : ''));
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
// Every room that's awake grows its own webs while you're away.
function tick(show) {
  const now = Date.now(), el = Math.max(0, now - state.lastTick);
  state.lastTick = now;
  let spawned = 0, golden = 0; const giants = [], perRoom = {};
  for (const id of awakeRooms()) {
    const rd = roomData(id); rd.carry = (rd.carry || 0) + el;
    const n = Math.floor(rd.carry / SPAWN_MS); rd.carry -= n * SPAWN_MS;
    for (let i = 0; i < n; i++) {
      const w = spawnWeb(id, !show && id === curRoom(), el >= 2 * 864e5);
      if (!w) { rd.carry = 0; break; }
      spawned++; perRoom[id] = (perRoom[id] || 0) + 1; if (w.kind === 'gold') golden++;
    }
    const list = id === curRoom() ? webs : rd.webs;
    if (ROOMS[id].giant != null && el >= GIANT_AFTER_MS && !list.some(w => w.kind === 'giant')) { addGiant(id); giants.push(id); }
  }
  save();
  if (show && el > 20 * 60e3) {
    const cur = curRoom(), others = state.unlocked.filter(id => id !== cur && perRoom[id]);
    let msg;
    if (webs.length >= ROOMS[cur].max - 2) msg = `Away ${fmtDur(el)}… the spiders have claimed ${roomLabel(cur)}. Fetch the duster.`;
    else if (spawned) msg = `Away ${fmtDur(el)}. ${spawned} new web${spawned > 1 ? 's have' : ' has'} been spun.`;
    else if (houseClean()) msg = `Away ${fmtDur(el)}. Everything remains immaculate.`;
    else msg = `Away ${fmtDur(el)}. Nothing new in the corners.`;
    if (others.length) msg += ' ' + others.map(id => `${perRoom[id]} in ${roomLabel(id)}`).join(', ') + '.';
    if (giants.length) msg += ` A giant web stretches across ${roomLabel(giants[0])}!`;
    if (golden) msg += golden > 1 ? ` ${golden} of them glint gold.` : ' One of them glints gold.';
    toast(msg);
  }
}

// ---------- moving between rooms, and unlocking new ones ----------
let roomFade = 0;
function switchRoom(id) {
  if (id === curRoom() || !state.unlocked.includes(id) || ptr.down) return;
  save();                                               // keeps the room you're leaving exactly as it is
  startRoomPan(curRoom(), id);                          // render.js: slide across to the new room (or fade, with reduced motion)
  state.room = id; webs = isAsleep(id) ? [] : liveWebs(id); snagged = []; ghostWeb = null; hold = null; fleeing = [];
  save(); renderRoomTabs(); renderDoze();
}
function nextLockedRoom() { return ROOM_ORDER.find(id => !state.unlocked.includes(id)); }
// A newly opened room has been shut up for years: lots of webs, most of them old and dusty.
function unlockRoom(id) {
  state.unlocked.push(id);
  const rd = roomData(id); rd.webs = []; rd.carry = 0;
  for (let i = 0; i < 16; i++) { const o = spawnWeb(id, false, true); if (o && Math.random() < .55) o.kind = 'dusty'; }
  switchRoom(id);
  celebrate(200, 300, ROOMS[id].name + '!');
  toast(ROOMS[id].welcome || `${ROOMS[id].name} is yours.`);
}
