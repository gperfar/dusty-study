'use strict';
// The Dusty Study: Shop and settings panels, first-time hints, save book and toasts.
// Scripts share one global scope and load in order (see index.html).

// ---------- shop panel ----------
const shopEl = document.getElementById('shop');
function itemRow(kicker, name, desc, key, cost, ownedText, icon = '') {
  const btn = ownedText ? `<button class="buy owned" disabled>${ownedText}</button>`
    : `<button class="buy${silk < cost ? ' poor' : ''}" data-buy="${key}">${cost} silk</button>`;
  return `<div class="item">${icon}<div class="info">${kicker ? `<div class="kicker">${kicker}</div>` : ''}<div class="name">${name}</div>` +
    `${desc ? `<div class="desc">${desc}</div>` : ''}</div>${btn}</div>`;
}
function renderShop() {
  document.getElementById('purse').textContent = silk;
  document.getElementById('ownedTools').innerHTML = TOOLS.capacity.tiers.slice(0, tier('capacity') + 1).map((t, i) => {
    const btn = i === inHand() ? '<button class="buy owned" disabled>In hand</button>' : `<button class="buy use" data-use="${i}">Use</button>`;
    return `<div class="item">${toolIcon('capacity', i)}<div class="info"><div class="kicker">Level ${i + 1}</div><div class="name">${t.name}</div>` +
      `<div class="desc">Holds ${t.val} bits of web${t.vac ? ', and draws in loose threads' : ''}.</div></div>${btn}</div>`;
  }).join('');
  const sweepNow = TOOLS.reach.tiers[tier('reach')];       // nothing to equip: the sweep works with every tool
  document.getElementById('ownedSweep').innerHTML = itemRow(`Level ${tier('reach') + 1} of ${TOOLS.reach.tiers.length}`, sweepNow.name, sweepNow.desc, '', 0, 'Always on', toolIcon('reach', tier('reach')));
  document.getElementById('toolList').innerHTML = Object.entries(TOOLS).map(([id, t]) => {
    const k = tier(id), next = t.tiers[k + 1];
    return next ? itemRow(`${t.label} · level ${k + 2} of ${t.tiers.length}`, next.name, next.desc, 'tool:' + id, next.cost, '', toolIcon(id, k + 1)) : '';
  }).join('') || '<p class="note">You have the finest of everything.</p>';
  if (!iconsOn) animateIcons();
  // the next room to open up (only one is offered at a time)
  const next = nextLockedRoom();
  document.getElementById('roomList').innerHTML = next ? '<h3>A bigger house</h3>' +
    itemRow('Next room', ROOMS[next].name, ROOMS[next].teaser, 'room:' + next, ROOMS[next].cost) : '';
  // decorations, grouped by room, cheapest first
  document.getElementById('decorList').innerHTML = state.unlocked.map(room =>
    `<h3>For ${roomLabel(room)}</h3>` + DECOR.filter(d => (d.room || 'study') === room).sort((a, b) => (a.reward ? 1e9 : a.cost) - (b.reward ? 1e9 : b.cost)).map(d =>
    !hasDecor(d.id) ? itemRow('', d.name, d.desc, 'decor:' + d.id, d.cost, d.reward ? 'Find all 15' : '')
      : `<div class="item"><div class="info"><div class="name">${d.name}</div><div class="desc">${d.desc}</div></div>` +
        `<button class="buy ${showsDecor(d.id) ? 'on' : 'use'}" data-show="${d.id}" aria-pressed="${showsDecor(d.id)}">${showsDecor(d.id) ? 'Shown' : 'Hidden'}</button></div>`).join('')).join('');
}
function openShop() { if (ptr.down) return; document.querySelector('#silk .cta').classList.remove('nudge'); renderShop(); shopEl.classList.add('open'); shopEl.setAttribute('aria-hidden', 'false'); animateIcons(); }
function closeShop() { shopEl.classList.remove('open'); shopEl.setAttribute('aria-hidden', 'true'); }
function celebrate(x, y, text) {
  floaters.push({ x, y: y - 6, text, life: 1.4, big: true });
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * PI * 2, v = .6 + Math.random() * 2.2;
    puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, life: 1, r: .8 + Math.random() * 1.8, c: '232,199,122' });
  }
}
function buy(key, btn) {
  const [kind, id] = key.split(':');
  const item = kind === 'tool' ? TOOLS[id].tiers[tier(id) + 1] : kind === 'room' ? ROOMS[id] : DECOR.find(d => d.id === id);
  if (!item || item.reward || (kind === 'decor' && hasDecor(id)) || (kind === 'room' && (state.unlocked.includes(id) || id !== nextLockedRoom()))) return;
  if (silk < item.cost) {
    btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
    btn.textContent = `${item.cost - silk} short`; setTimeout(renderShop, 1100); return;
  }
  silk -= item.cost; audio(); chime();
  if (kind === 'tool') { state.tools[id] = tier(id) + 1; if (id === 'capacity') state.equipped = state.tools[id]; save(); renderShop(); toast(`${item.name} acquired. ${id === 'reach' ? 'It works right away, with every tool.' : item.desc}`); return; }
  if (kind === 'room') { save(); closeShop(); unlockRoom(id); return; }
  state.decor[id] = true; save(); closeShop();
  wakeRoom(item.room || 'study', true);                 // a sleeping room wakes for something new
  switchRoom(item.room || 'study');                     // show it where it lives
  celebrate(item.at[0], item.at[1], item.name + '!');
}
document.getElementById('silk').addEventListener('click', openShop);
document.getElementById('closeShop').addEventListener('click', closeShop);
shopEl.addEventListener('click', e => {
  const sh = e.target.closest('[data-show]');
  if (sh) { const id = sh.dataset.show; state.hidden[id] = !state.hidden[id]; save(); renderShop(); return; }
  const u = e.target.closest('[data-use]');
  if (u) { state.equipped = +u.dataset.use; save(); renderShop(); return; }
  if (e.target === shopEl) return closeShop();
  const b = e.target.closest('[data-buy]'); if (b) buy(b.dataset.buy, b);
});

// ---------- settings panel ----------
const settingsEl = document.getElementById('settings');
const SOUNDS = [['sfx', 'Sound effects', 'Snaps, sweeps and chimes.'], ['music', 'Gramophone music', 'A soft waltz in the study, once you own the gramophone.'], ['rain', 'Rain sounds', 'A soft patter, and distant thunder, whenever it rains outside.'],
  ['clock', 'Ticking clock', 'A slow tick-tock somewhere in the study.'], ['candle', 'Crackling candles', 'The odd pop from the wick.']];
function renderSettings() {
  document.getElementById('soundList').innerHTML = SOUNDS.map(([k, name, desc]) =>
    `<div class="item"><div class="info"><div class="name">${name}</div><div class="desc">${desc}</div></div>` +
    `<button class="buy ${settings[k] ? 'on' : 'use'}" data-toggle="${k}" aria-pressed="${settings[k]}">${settings[k] ? 'On' : 'Off'}</button></div>`).join('');
}
let weatherAsking = false;
function renderWeatherRow() {
  const on = settings.weather;
  const age = wx.at ? Math.round((Date.now() - wx.at) / 60e3) : null;
  const now = wx.code != null ? `${WEATHER_LABEL[codeToWeather(wx.code)]}${age > 90 ? ` (as of ${Math.round(age / 60)} h ago)` : ''}` : null;
  const desc = weatherAsking ? 'Finding your location…'
    : on ? (now && wx.src === 'here' ? `Now: ${now} where you are.` : 'Checking the weather where you are…')
    : (wx.denied ? "Location wasn't allowed, so the weather comes from " : 'Off: the weather comes from ') + HOME.name +
      (now && wx.src === 'home' ? ` (now: ${now}).` : '.');
  document.getElementById('weatherRow').innerHTML =
    `<div class="item"><div class="info"><div class="name">Use my location</div><div class="desc">${desc}</div></div>` +
    `<button class="buy ${on ? 'on' : 'use'}" id="weatherBtn" aria-pressed="${on}" ${weatherAsking ? 'disabled' : ''}>${on ? 'On' : 'Off'}</button></div>`;
}
async function toggleWeather() {
  if (settings.weather) { settings.weather = false; saveSettings(); renderWeatherRow(); await refreshWeather(true); renderWeatherRow(); updateSky(); return; }
  weatherAsking = true; renderWeatherRow();
  const ok = await askLocation();
  weatherAsking = false;
  if (ok) { settings.weather = true; saveSettings(); renderWeatherRow(); await refreshWeather(true); }
  renderWeatherRow(); updateSky();
}
function openSettings() { if (ptr.down) return; renderSettings(); renderWeatherRow(); renderCreatureRow(); renderSeasonRow(); settingsEl.classList.add('open'); settingsEl.setAttribute('aria-hidden', 'false'); }
function closeSettings() { settingsEl.classList.remove('open'); settingsEl.setAttribute('aria-hidden', 'true'); }
document.getElementById('gear').addEventListener('click', openSettings);
document.getElementById('closeSettings').addEventListener('click', closeSettings);
settingsEl.addEventListener('click', e => {
  if (e.target === settingsEl) return closeSettings();
  if (e.target.closest('#weatherBtn')) return toggleWeather();
  const b = e.target.closest('[data-toggle]');
  if (b) { const k = b.dataset.toggle; settings[k] = !settings[k]; saveSettings(); audio(); ambApply(); renderSettings(); }
});
function resetProgress() {
  localStorage.removeItem(KEY); webs = []; silk = 0; snagged = [];
  const letters = state.letters; state = newState(); if (letters) state.letters = letters;   // letters are never thrown away
  for (let i = 0; i < 5; i++) spawnWeb(); save(); toast('A fresh term begins: five webs to clear.');
}
document.getElementById('startOver').addEventListener('click', () => {
  if (!confirm('Start over? Your silk, tools and decorations on this phone will be gone for good.')) return;
  closeSettings(); resetProgress();
});

// ---------- first-time hints (per phone) ----------
const HINTS_KEY = 'dusty-hints-v1';
const hints = (() => { try { return JSON.parse(localStorage.getItem(HINTS_KEY)) || {}; } catch (e) { return {}; } })();
function seenHint(k) { if (hints[k]) return; hints[k] = true; try { localStorage.setItem(HINTS_KEY, JSON.stringify(hints)); } catch (e) {} }
function cheapestPrice() {
  const prices = DECOR.filter(d => !d.reward && !hasDecor(d.id) && state.unlocked.includes(d.room || 'study')).map(d => d.cost);
  const next = nextLockedRoom(); if (next) prices.push(ROOMS[next].cost);
  for (const id in TOOLS) { const n = TOOLS[id].tiers[tier(id) + 1]; if (n) prices.push(n.cost); }
  return prices.length ? Math.min(...prices) : Infinity;
}
function checkShopHint() {
  if (hints.shop || silk < cheapestPrice()) return;
  seenHint('shop'); document.querySelector('#silk .cta').classList.add('nudge');
  toast("You've gathered enough silk for something nice. Tap Shop to have a look.");
}
// The ghost hand: shows the press-and-sweep gesture over a web until the first thread is caught.
let ghostWeb = null;
function drawGhostHand() {
  if (hints.swipe || ptr.down || cine || !webs.length || document.querySelector('.sheet.open')) return;
  if (!ghostWeb || !webs.includes(ghostWeb)) {
    ghostWeb = webs.reduce((best, w) => { const h = w.P[0], d = Math.hypot(h.x - 200, h.y - 300);
      return !best || d < best.d ? { w, d } : best; }, null).w;
  }
  const live = ghostWeb.P.filter(q => !q.dead && !q.fall);
  if (!live.length) { ghostWeb = null; return; }
  const cx = live.reduce((a, q) => a + q.x, 0) / live.length, cy = live.reduce((a, q) => a + q.y, 0) / live.length;
  const ph = (T % 150) / 150, mv = Math.min(1, Math.max(0, (ph - .15) / .55)), ease = mv * mv * (3 - 2 * mv);
  const x = cx - 32 + 64 * ease, y = cy - 24 + 48 * ease, a = ph < .08 ? ph / .08 : ph > .85 ? (1 - ph) / .15 : 1;
  ctx.save(); ctx.globalAlpha = a * .85;
  if (ph > .08 && ph < .3) {                         // press ripple
    const r = (ph - .08) / .22;
    ctx.strokeStyle = `rgba(239,229,204,${1 - r})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx - 32, cy - 24, 6 + r * 14, 0, PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(239,229,204,.35)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  if (ease > 0) { ctx.beginPath(); ctx.moveTo(cx - 32, cy - 24); ctx.lineTo(x, y); ctx.stroke(); }
  ctx.translate(x, y); ctx.rotate(-.5);                // a simple pointing finger
  ctx.fillStyle = '#efe5cc'; ctx.beginPath(); ctx.roundRect(-5, 0, 10, 26, 5); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-9, 14, 22, 26, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,43,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 4, 3, PI, 0); ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.font = 'italic 600 16px "EB Garamond", Georgia, serif';
  ctx.lineWidth = 4; ctx.strokeStyle = '#1a1210'; ctx.strokeText('Press and sweep', cx, cy - 46); ctx.fillStyle = '#efe5cc'; ctx.fillText('Press and sweep', cx, cy - 46);
  ctx.restore();
}

// ---------- save book: move progress between phones or web addresses ----------
const SAVE_PREFIX = 'DUSTY1:';
function exportCode() { save(); return SAVE_PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(state)))); }
function parseCode(code) {
  code = (code || '').trim().replace(/\s+/g, '');
  if (!code.startsWith(SAVE_PREFIX)) return null;
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(code.slice(SAVE_PREFIX.length)))));
    return o && o.v === 1 && (Array.isArray(o.webs) || (o.rooms && typeof o.rooms === 'object')) && typeof o.lastTick === 'number' ? o : null;
  } catch (e) { return null; }
}
const saveMsg = document.getElementById('saveMsg');
document.getElementById('copySave').addEventListener('click', async () => {
  const box = document.getElementById('saveCode');
  box.value = exportCode(); box.hidden = false; box.focus(); box.select();
  let ok = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(box.value); ok = true; } } catch (e) {}
  if (!ok) { try { ok = document.execCommand('copy'); } catch (e) {} }
  saveMsg.textContent = ok ? 'Copied. Paste it somewhere safe.' : 'Select the code above and copy it.';
});
document.getElementById('showLoad').addEventListener('click', () => {
  const lb = document.getElementById('loadBox'); lb.hidden = !lb.hidden; saveMsg.textContent = '';
});
document.getElementById('doLoad').addEventListener('click', () => {
  const o = parseCode(document.getElementById('loadCode').value);
  if (!o) { saveMsg.textContent = "That doesn't look like a save code. Check it was copied in full."; return; }
  if (!confirm(`Replace this study with the saved one (${o.silk || 0} silk)? The current progress here will be lost.`)) return;
  if (!o.letters && state.letters) o.letters = state.letters;   // an older save code never costs her the letters
  replacingSave = true; localStorage.setItem(KEY, JSON.stringify(o)); location.reload();
});

// ---------- toast ----------
const toastEl = document.getElementById('toast'); let toastTimer;
function hideToast() { toastEl.classList.remove('show'); clearTimeout(toastTimer); }
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
}

// Testing: cycle through every sky (time of day and weather), then back to automatic.
const SKY_TESTS = [['night', 'clear'], ['dawn', 'clear'], ['day', 'clear'], ['day', 'partly'], ['day', 'cloudy'], ['day', 'rain'],
  ['day', 'snow'], ['day', 'fog'], ['dusk', 'clear'], ['dusk', 'cloudy'], ['night', 'rain'], ['night', 'storm'], ['night', 'snow'], null];
let skyTest = -1;
document.getElementById('skyBtn').addEventListener('click', () => {
  skyTest = (skyTest + 1) % SKY_TESTS.length; SKY.override = SKY_TESTS[skyTest]; updateSky();
  toast(SKY.override ? `Testing the sky: ${SKY.phase}, ${WEATHER_LABEL[SKY.weather]}` : 'Sky back to automatic');
});

// ---------- room tabs ----------
const KEY_SVG = '<svg class="key" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="12" r="4"/><path d="M11 12h10M17 12v4M20.5 12v3"/></svg>';
const MOON_SVG = '<svg class="moon" viewBox="0 0 24 24" aria-label="asleep"><path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z"/></svg>';
// One tab per room you own (with a count of webs waiting elsewhere), plus a teaser for the next room.
const roomsEl = document.getElementById('rooms');
function renderRoomTabs() {
  const cur = curRoom(), next = nextLockedRoom();
  roomsEl.innerHTML = state.unlocked.map(id => {
    const n = webCount(id);
    const note = id === 'study' && id !== cur && letterWaiting() ? '<span class="badge mail" aria-label="a letter">✉\uFE0E</span>' : '';
    return `<button class="roomtab${id === cur ? ' active' : ''}${isAsleep(id) ? ' asleep' : ''}" data-room="${id}" aria-pressed="${id === cur}">${ROOMS[id].short}` + (isAsleep(id) ? MOON_SVG : '') +
      (n && id !== cur ? `<span class="badge" aria-label="${n} webs">${n}</span>` : '') + note + '</button>';
  }).join('') + (next ? `<button class="roomtab locked" data-unlock="${next}">+ ${ROOMS[next].short}</button>` : '') +
    (state.unlocked.length > 1 ? `<button class="roomtab keys" data-keys aria-label="The house keys: put rooms to bed or wake them">${KEY_SVG}</button>` : '');
  document.getElementById('title').textContent = ROOMS[cur].name;
}
roomsEl.addEventListener('click', e => {
  const b = e.target.closest('[data-room]'); if (b) return switchRoom(b.dataset.room);
  if (e.target.closest('[data-keys]')) return openKeys();
  if (e.target.closest('[data-unlock]')) { openShop(); document.querySelector('#shop .ledger').scrollTop = 0; }
});

// ---------- testing buttons: hidden unless the tidy counter is tapped 5 times quickly ----------
const devEl = document.getElementById('dev');
let devTaps = [];
devEl.hidden = localStorage.getItem('dusty-dev') !== '1';
document.getElementById('tidyPill').addEventListener('click', () => {
  const now = Date.now(); devTaps = devTaps.filter(t => now - t < 2500); devTaps.push(now);
  if (devTaps.length < 5) return;
  devTaps = []; devEl.hidden = !devEl.hidden; localStorage.setItem('dusty-dev', devEl.hidden ? '0' : '1');
  toast(devEl.hidden ? 'Testing buttons hidden.' : 'Testing buttons shown.');
});
