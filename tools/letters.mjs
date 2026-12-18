// Scrambles the letters for the game, so nobody can read them in its public code.
//   node tools/letters.mjs            reads private/letters.txt and writes js/letters-data.js
// Run it again whenever the letters change. private/ is never committed.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = process.argv[2] || root + 'private/letters.txt', out = process.argv[3] || root + 'js/letters-data.js';
const fail = msg => { console.error(msg); process.exit(1); };

// ---------- read the file ----------
const book = { sign: '', first: '', letters: [] }; let word = '';
readFileSync(src, 'utf8').split(/\r?\n/).forEach((raw, i) => {
  const line = raw.trim(); if (!line || line.startsWith('#')) return;
  const head = line.match(/^(word|sign|first)\s*:\s*(.*)$/i), text = s => s.replace(/\\n/g, '\n').trim();
  if (head) { const k = head[1].toLowerCase(); if (k === 'word') word = head[2]; else book[k] = text(head[2]); return; }
  const dated = line.match(/^(\d{1,2})\/(\d{1,2})\s*:\s*(.+)$/);
  const l = { text: text(dated ? dated[3] : line) };
  if (dated) {
    const [d, m] = [+dated[1], +dated[2]];
    if (m < 1 || m > 12 || d < 1 || d > new Date(2024, m, 0).getDate()) fail(`Line ${i + 1}: ${dated[1]}/${dated[2]} is not a day/month date.`);
    l.on = [m, d];
  }
  l.id = createHash('sha256').update(l.text).digest('hex').slice(0, 10);   // the same text keeps its place in the collection
  if (book.letters.some(o => o.id === l.id)) fail(`Line ${i + 1}: this letter appears twice.`);
  book.letters.push(l);
});

// ---------- scramble it ----------
// Must match letterWord() in js/letters.js: capitals, accents, spaces and punctuation don't matter.
const plain = word.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
if (plain.length < 4) fail('Add a line "Word: ..." with at least 4 letters.');
if (!book.first) fail('Add a line "First: ..." with the letter inside the box.');
const { subtle } = webcrypto, n = 300000, salt = webcrypto.getRandomValues(new Uint8Array(16)), iv = webcrypto.getRandomValues(new Uint8Array(12));
const base = await subtle.importKey('raw', new TextEncoder().encode(plain), 'PBKDF2', false, ['deriveKey']);
const key = await subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(book)));
const b64 = b => Buffer.from(b).toString('base64');
writeFileSync(out, `'use strict';
// The Dusty Study: the letters, scrambled. Made by tools/letters.mjs; don't edit by hand.
let LETTERS = ${JSON.stringify({ n, salt: b64(salt), iv: b64(iv), data: b64(data) })};
`);
console.log(`Scrambled ${book.letters.length} letters (${book.letters.filter(l => l.on).length} for special dates), plus the one in the box.`);
