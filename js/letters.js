'use strict';
// The Dusty Study: letters. A little box with a word lock sits on the study desk; once it's open, folded notes
// turn up there now and then, and every note she finds is kept in the journal.
// The notes are scrambled in letters-data.js and only the word opens them. With no letters, none of this appears.
// Scripts share one global scope and load in order (see index.html).

// ---------- what's kept: state.letters = { word, found: { id: { at, text } }, next, waiting } ----------
const LETTER_DAYS = [2, 4];                              // days between finding one note and the next turning up
const LETTER_LATE = 2;                                   // a note for a special day can still turn up this many days later
let letterBook = null;                                   // the unscrambled letters, once the word is known
const lettersOpen = () => !!(state && state.letters && state.letters.word);
const boxOnDesk = () => !!(LETTERS || lettersOpen());

// ---------- the word (must match tools/letters.mjs) ----------
const letterWord = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
async function unscramble(word) {                        // the letters, or null if it's the wrong word
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), L = LETTERS;
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(L.salt), iterations: L.n }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(L.iv) }, key, bytes(L.data)))); }
  catch (e) { return null; }
}

// ---------- when a note turns up ----------
function letterTick(now = new Date()) {
  const s = state && state.letters; if (!s || !letterBook) return;
  if (s.waiting && !letterBook.letters.some(l => l.id === s.waiting)) s.waiting = null;       // that note was rewritten or removed
  const left = letterBook.letters.filter(l => !s.found[l.id]);
  const due = l => [0, 1, 2].slice(0, LETTER_LATE + 1).some(k => { const d = new Date(now); d.setDate(d.getDate() - k); return d.getMonth() + 1 === l.on[0] && d.getDate() === l.on[1]; });
  const today = left.find(l => l.on && due(l)), old = s.waiting;
  const held = left.find(l => l.id === s.waiting);
  if (held && held.on && !due(held)) s.waiting = null;                                         // a birthday note doesn't linger for weeks
  if (today) s.waiting = today.id;                                                             // a special day comes first
  else if (!s.waiting && +now >= s.next) { const any = left.filter(l => !l.on); if (any.length) s.waiting = any[Math.floor(Math.random() * any.length)].id; }
  if (s.waiting !== old) { save(); renderRoomTabs(); }
}
function keepLetter(id, text) {
  const s = state.letters, days = id === 'first' ? 2 / 1440 : LETTER_DAYS[0] + Math.random() * (LETTER_DAYS[1] - LETTER_DAYS[0]);
  s.found[id] = { at: Date.now(), text }; s.waiting = null; s.next = Date.now() + days * 864e5;
  save(); renderRoomTabs();
}

// ---------- on the desk ----------
const BOX_AT = { x: 281, y: 426 };                       // where the open book used to lie
function letterBox(g, x, y, s, locked = true) {          // (x, y) is the middle of its base; about 24 wide and 17 tall
  g.save(); g.translate(x, y); g.scale(s, s);
  const r = (a, b, w, h, rad, c) => { g.beginPath(); g.roundRect(a, b, w, h, rad); g.fillStyle = c; g.fill(); };
  r(-12, -11, 24, 11, .8, '#7a3f2a'); r(-12, -16, 24, 6, [2.5, 2.5, 0, 0], '#8f4c33');
  g.fillStyle = 'rgba(255,225,180,.28)'; g.fillRect(-11, -15.4, 22, .8); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-12, -10.8, 24, .8);
  for (const a of [-12, 9.2]) { r(a, -16, 2.8, 3, .6, '#d6b06a'); r(a, -3, 2.8, 3, .6, '#d6b06a'); }
  r(-5.5, -12.6, 11, 5, 1.2, '#d6b06a');                 // the brass word lock: four little wheels
  for (let i = 0; i < 4; i++) { r(-4.6 + i * 2.4, -11.6, 1.9, 3, .4, '#f2e6cc'); g.fillStyle = '#5a3e2b'; g.fillRect(-4.2 + i * 2.4, locked ? -10.8 + (i * 7 % 3) * .5 : -10.2, 1.1, .6); }
  if (locked) {                                          // a tag on a red ribbon
    g.strokeStyle = '#b8283e'; g.lineWidth = .7; g.beginPath(); g.moveTo(5, -9); g.quadraticCurveTo(10, -9, 9.5, -6); g.stroke();
    g.save(); g.translate(9.5, -6); g.rotate(.18); r(-3, 0, 6.4, 4.6, .6, '#f2e6cc'); g.fillStyle = 'rgba(90,62,43,.6)'; g.fillRect(-2, 1.4, 4.2, .5); g.fillRect(-2, 2.7, 3, .5); g.restore();
  }
  g.restore();
}
function foldedNote(x, y) {                              // propped up on the box like a little tent
  ctx.save(); ctx.translate(x, y);
  poly([-9, 0, -7.5, -11, 8.5, -11, 7, 0], '#fbf4e2'); poly([7, 0, 8.5, -11, 11, -1], '#d9ccae');
  ctx.strokeStyle = 'rgba(120,95,65,.5)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7.5, -11); ctx.lineTo(8.5, -11); ctx.stroke();
  heart(0, -5.2, .72, '#b8283e'); ctx.restore();
}
const letterWaiting = () => !!(letterBook && state.letters && state.letters.waiting);
function drawLetterbox() { if (curRoom() === 'study' && boxOnDesk()) { oval(BOX_AT.x, BOX_AT.y, 14, 1.6, 0, 'rgba(0,0,0,.35)'); letterBox(ctx, BOX_AT.x, BOX_AT.y, 1, !lettersOpen()); } }
// Over the light, so a note catches the eye.
function drawLetterGlow() {
  if (curRoom() !== 'study' || !boxOnDesk() || (lettersOpen() && !letterWaiting())) return;
  const { x } = BOX_AT, base = BOX_AT.y, y = base - 8, locked = !lettersOpen(), pulse = .5 + .5 * Math.sin(T * .045), R = 44 + pulse * 8;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255,205,110,${.5 + pulse * .25})`); g.addColorStop(.45, `rgba(255,185,85,${.2 + pulse * .12})`); g.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
  for (let i = 0; i < 9; i++) {                          // slow rays, fanned out above the desk
    const t = -PI + (i + .5) * PI / 9 + Math.sin(T * .008 + i) * .07, len = 36 + 12 * Math.sin(T * .03 + i * 2.1), w = .07;
    const r = ctx.createRadialGradient(x, y, 8, x, y, len); r.addColorStop(0, `rgba(255,225,150,${.22 + pulse * .16})`); r.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(t - w) * len, y + Math.sin(t - w) * len); ctx.lineTo(x + Math.cos(t + w) * len, y + Math.sin(t + w) * len); ctx.fill();
  }
  ctx.restore();
  // the box again, over its own light; while locked it gives a little shake now and then
  const k = T % 420, shake = locked && !calm.matches && k < 36 ? Math.sin(k * .9) * .07 * (1 - k / 36) : 0;
  ctx.save(); ctx.translate(x, base); ctx.rotate(shake); ctx.shadowColor = 'rgba(255,215,130,.95)'; ctx.shadowBlur = (5 + pulse * 5) * S * DPR; letterBox(ctx, 0, 0, 1, locked); ctx.shadowBlur = 0; letterBox(ctx, 0, 0, 1, locked); ctx.restore();
  if (letterWaiting()) foldedNote(x, base - 14.5);
  for (let i = 0; i < 5; i++) { const p = (T * .006 + i * .37) % 1; star(x - 20 + i * 10, base - 14 - p * 24, 3 * Math.sin(p * PI), '#fff0c4'); }
}
function letterTap(p) {                                  // a tap (not a sweep) on the box or the note
  if (curRoom() !== 'study' || !boxOnDesk() || roomPan || Math.abs(p.x - BOX_AT.x) > 22 || p.y < 388 || p.y > 438) return;
  setTimeout(() => { if (!lettersOpen()) openLock(); else if (letterWaiting()) openWaiting(); else openLetters(); }, 80);   // a beat, so the same tap can't close it again
}

// ---------- the word lock ----------
const lockEl = document.getElementById('lock'), lockWord = document.getElementById('lockWord'), lockMsg = document.getElementById('lockMsg');
function openLock() {
  hideToast();
  const g = document.getElementById('lockArt').getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 220, 130);
  g.fillStyle = 'rgba(60,40,20,.2)'; g.beginPath(); g.ellipse(110, 122, 88, 6, 0, 0, PI * 2); g.fill(); letterBox(g, 110, 121, 6.8);
  lockWord.value = ''; lockMsg.textContent = ''; lockEl.classList.add('open'); lockEl.setAttribute('aria-hidden', 'false');
}
function closeLock() { lockWord.blur(); lockEl.classList.remove('open'); lockEl.setAttribute('aria-hidden', 'true'); }
let lockBusy = false;
async function tryLock() {
  const word = letterWord(lockWord.value); if (!word || lockBusy) return;
  lockBusy = true; let book = null, broken = false;
  try { book = await unscramble(word); } catch (e) { broken = true; }
  lockBusy = false;
  if (!book) {
    const art = document.getElementById('lockArt'); art.classList.remove('rattle'); void art.offsetWidth; art.classList.add('rattle');
    if (AC && settings.sfx) for (let i = 0; i < 3; i++) burst(1500, 3, .05, .04, 'bandpass', i * .07);
    lockMsg.textContent = broken ? 'The lock is stuck. Try again from the installed game.' : 'The lock rattles, but stays shut.'; return;
  }
  const found = state.letters && state.letters.found || {}, again = !!found.first;   // the word changed: nothing already found is lost
  letterBook = book; state.letters = { word, found, next: Date.now(), waiting: null };
  clink(); setTimeout(glint, 250); applySpiderSetting(); closeLock();
  if (again) { save(); letterTick(); return; }
  keepLetter('first', book.first);
  setTimeout(() => showLetter(book.first, true), 350);
}
document.getElementById('lockForm').addEventListener('submit', e => { e.preventDefault(); tryLock(); });
document.getElementById('closeLock').addEventListener('click', closeLock);
lockEl.addEventListener('click', e => { if (e.target === lockEl) closeLock(); });

// ---------- reading one ----------
const letterEl = document.getElementById('letter');
let letterFresh = false;
function showLetter(text, fresh) {
  hideToast(); letterFresh = fresh; document.getElementById('letterText').textContent = text;
  document.getElementById('letterSign').textContent = letterBook && letterBook.sign || '';
  document.getElementById('letterKept').textContent = fresh ? 'Tap to keep it in your journal' : 'Tap to fold it away';
  letterEl.classList.add('open'); letterEl.setAttribute('aria-hidden', 'false'); if (fresh) paperSlide();
}
function openWaiting() {
  const l = letterBook.letters.find(o => o.id === state.letters.waiting); if (!l) return;
  keepLetter(l.id, l.text); showLetter(l.text, true); setTimeout(chime, 250);
}
letterEl.addEventListener('click', () => {
  letterEl.classList.remove('open'); letterEl.setAttribute('aria-hidden', 'true');
  if (letterFresh) document.getElementById('journalBtn').classList.add('nudge');
});

// ---------- the Letters half of the journal ----------
let journalPart = 'spiders';
function showJournalPart(part) {
  journalPart = lettersOpen() && (part === 'letters' || !settings.spiders) ? 'letters' : 'spiders';
  const letters = journalPart === 'letters'; letterFresh = false;
  document.getElementById('journalTabs').hidden = !lettersOpen() || !settings.spiders;
  for (const b of document.querySelectorAll('#journalTabs button')) { const on = b.dataset.part === journalPart; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }
  document.getElementById('journalTitle').textContent = letters ? 'Letters' : "A Naturalist's Journal";
  for (const id of ['journalPage', 'journalGrid']) document.getElementById(id).hidden = letters;
  document.getElementById('letterList').hidden = !letters;
  if (letters) renderLetters(); else renderJournal();
}
function renderLetters() {
  const all = Object.values(state.letters.found).sort((a, b) => b.at - a.at), list = document.getElementById('letterList');
  document.getElementById('journalCount').textContent = all.length === 1 ? 'One letter, kept safe.' : `${all.length} letters, kept safe.`;
  list.innerHTML = '';
  for (const l of all) {
    const b = document.createElement('button'); b.className = 'kept';
    const d = document.createElement('span'); d.className = 'kicker'; d.textContent = 'Found on ' + fmtFound(l.at);
    const t = document.createElement('span'); t.className = 'hand'; t.textContent = l.text;
    b.append(t, d); b.addEventListener('click', () => showLetter(l.text, false)); list.appendChild(b);
  }
}
function openLetters() { journalPart = 'letters'; openJournal(); }
document.getElementById('journalTabs').addEventListener('click', e => { const b = e.target.closest('[data-part]'); if (b) showJournalPart(b.dataset.part); });

// ---------- start-up ----------
async function lettersBoot() {
  if (!LETTERS) return;
  if (lettersOpen()) {
    let wrong = false; try { letterBook = await unscramble(state.letters.word); wrong = !letterBook; } catch (e) {}
    if (letterBook) letterTick(); else if (wrong) { state.letters.word = ''; save(); applySpiderSetting(); }   // the word was changed: the box is locked again
  } else if (!hints.letterbox) setTimeout(() => { if (!lettersOpen()) { seenHint('letterbox'); toast('Someone has left a little locked box on the study desk. There is a tag on it…'); } }, 10000);
}
setInterval(() => letterTick(), 30e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) letterTick(); });
document.getElementById('letterTest').addEventListener('click', () => {   // testing: a note turns up now
  if (!letterBook) return toast(LETTERS ? 'Open the box first.' : 'There are no letters yet.');
  state.letters.next = 0; letterTick(); toast(letterWaiting() ? 'A note is on the study desk.' : 'She has found every note.');
});
