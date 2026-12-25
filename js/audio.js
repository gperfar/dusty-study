'use strict';
// The Dusty Study: Haptics, settings storage, sound effects and ambience.
// Scripts share one global scope and load in order (see index.html).

// ---------- haptics ----------
// Android: navigator.vibrate. iPhone (iOS 18+): Safari has no vibrate API, but toggling a native
// <input switch> gives a haptic tick. That only works inside a touch event, so ticks are queued and
// flushed from the pointer handlers.
let lastBuzz = 0, hapticPending = false;
const iosSwitch = (() => {
  if (navigator.vibrate) return null;
  const l = document.createElement('label'), i = document.createElement('input');
  i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i);
  l.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
  document.body.appendChild(l); return l;
})();
function buzz(ms, now) {
  const t = performance.now(); if (t - lastBuzz < 60) return;
  if (navigator.vibrate) { lastBuzz = t; try { navigator.vibrate(ms); } catch (e) {} }
  else if (now) { lastBuzz = t; iosSwitch && iosSwitch.click(); }
  else hapticPending = true;
}
function flushHaptic() {
  if (!hapticPending || !iosSwitch) return;
  const t = performance.now(); if (t - lastBuzz < 60) return;
  hapticPending = false; lastBuzz = t; iosSwitch.click();
}

// ---------- settings (kept per phone, separate from the save) ----------
const SETTINGS_KEY = 'dusty-settings-v1';
const settings = Object.assign({ sfx: true, rain: true, clock: true, candle: true, weather: false, spiders: true, music: true },
  (() => { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) { return {}; } })());
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }

// ---------- sound ----------
let AC = null, lastSnap = 0, hum = null, NOISE = null;
function audio() {
  try {
    // 'ambient' follows the silent switch and mixes with music or podcasts instead of stopping them.
    if (navigator.audioSession && navigator.audioSession.type !== 'ambient') navigator.audioSession.type = 'ambient';
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      NOISE = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === 'suspended') AC.resume();
    ambApply();
  } catch (e) {}
}
// A short burst of filtered noise: the building block for snaps, ticks, drips and crackles.
function burst(freq, q, gain, dur, type = 'bandpass', when = 0) {
  const t = AC.currentTime + when, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(f).connect(g).connect(AC.destination); src.start(t, Math.random() * 1.5, dur + .02);
}
function snap() {
  const now = performance.now();
  buzz(15);
  if (!AC || !settings.sfx || now - lastSnap < 28) return; lastSnap = now;
  // a soft silky "tik": bright filtered noise plus a faint high pluck, different every time
  burst(2600 + Math.random() * 2600, 6 + Math.random() * 6, .05 + Math.random() * .03, .035 + Math.random() * .03);
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = 1800 + Math.random() * 1600;
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + .07);
  g.gain.setValueAtTime(.012, t); g.gain.exponentialRampToValueAtTime(.0001, t + .08);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .09);
}
function whoosh() {
  if (!AC || !settings.sfx) return;
  const t = AC.currentTime, len = .38, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(1700, t + len * .6); f.frequency.exponentialRampToValueAtTime(900, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  src.connect(f).connect(g).connect(AC.destination); src.start(t, Math.random(), len + .05);
  for (let i = 0; i < 3; i++) burst(1200 + Math.random() * 900, 3, .02, .05, 'bandpass', .05 + i * .07);   // little dusty puffs
}
function chime() {
  if (!AC || !settings.sfx) return;
  [784, 988, 1319].forEach((fr, i) => {
    const t = AC.currentTime + i * .09, o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .6);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .65);
  });
}
function glint() {                         // a bright sparkle for golden and giant webs
  if (!AC || !settings.sfx) return;
  [1568, 2093, 2637, 3136].forEach((fr, i) => {
    const t = AC.currentTime + i * .07, o = AC.createOscillator(), g = AC.createGain();
    o.type = 'sine'; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .75);
  });
}
function thunder() {                        // a distant, low rumble (with the rain sounds)
  if (!AC || !settings.rain || AC.state !== 'running') return;
  const t = AC.currentTime, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = NOISE; f.type = 'lowpass'; f.frequency.value = 160;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .25); g.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
  src.connect(f).connect(g).connect(AC.destination); src.start(t, Math.random() * .2, 2);
}
function poof() {                          // a soft dusty puff
  if (!AC || !settings.sfx) return;
  burst(700, .7, .1, .3, 'lowpass'); burst(1400, 1, .03, .2, 'bandpass', .03);
}
function thud() {
  if (!AC || !settings.sfx) return;
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(70, t + .15);
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .22);
}
function humStart() {                       // vacuum motor: low saw + octave, muffled
  if (!AC || hum || !settings.sfx) return;
  const base = inHand() >= 5 ? 62 : 80, t = AC.currentTime;
  const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
  o.type = 'sawtooth'; o.frequency.value = base; o2.type = 'triangle'; o2.frequency.value = base * 2.01;
  f.type = 'lowpass'; f.frequency.value = 480; g.gain.value = 0; g.gain.setTargetAtTime(.05, t, .08);
  o.connect(f); o2.connect(f); f.connect(g).connect(AC.destination); o.start(t); o2.start(t);
  hum = { o, o2, g, base };
}
function humStop() {
  if (!hum) return;
  const { o, o2, g } = hum, t = AC.currentTime; hum = null;
  g.gain.setTargetAtTime(0, t, .06); o.stop(t + .4); o2.stop(t + .4);
}

// ---------- ambience: rain, clock, candles (all very quiet) ----------
let rainNode = null, tickTock = false;
function ambApply() {
  if (!AC) return;
  const wet = settings.rain && typeof SKY !== 'undefined' && WEATHERS[SKY.weather].rain > 0;
  if (wet && !rainNode) {
    const src = AC.createBufferSource(), hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = NOISE; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 450; lp.type = 'lowpass'; lp.frequency.value = 3800;
    g.gain.value = 0; g.gain.setTargetAtTime(.022, AC.currentTime, 1.2);
    src.connect(hp).connect(lp).connect(g).connect(AC.destination); src.start();
    rainNode = { src, g };
  } else if (!wet && rainNode) {
    const { src, g } = rainNode; rainNode = null;
    g.gain.setTargetAtTime(0, AC.currentTime, .3); src.stop(AC.currentTime + 1.5);
  }
}
setInterval(() => {                                     // drips on the glass and candle crackles
  if (!AC || AC.state !== 'running' || document.hidden) return;
  if (rainNode && Math.random() < .3) burst(3200 + Math.random() * 2500, 14, .012 + Math.random() * .012, .025);
  if (settings.candle && !isAsleep(curRoom()) && Math.random() < (curRoom() === 'library' ? .22 : .06)) {   // the library fire crackles more
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) burst(1800 + Math.random() * 3000, 2, .018 + Math.random() * .02, .012, 'highpass', i * (.02 + Math.random() * .05));
  }
}, 120);
setInterval(() => {                                     // a slow, soft tick-tock
  if (!AC || AC.state !== 'running' || document.hidden || !settings.clock || isAsleep(curRoom())) return;   // the clocks are stopped in a sleeping room
  tickTock = !tickTock; burst(tickTock ? 3400 : 2700, 18, .022, .018);
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend(); else AC.resume().catch(() => {});
});

// ---------- the gramophone: a soft, original waltz in the study ----------
// Plays only in the study, only once the gramophone is owned and shown, and only with the music switch on.
// Music-box notes through a muffled "old record" filter, a waltz bass, and a faint vinyl crackle.
const WALTZ_BEAT = 60 / 84;                                // seconds per beat, three beats a bar
const WALTZ_MELODY = [                                     // [midi note, beats]: 16 bars in A minor (48 beats)
  [76, 3], [74, 1], [72, 1], [71, 1], [72, 2], [69, 1], [64, 3], [65, 1], [69, 1], [72, 1], [71, 2], [69, 1], [68, 1], [71, 1], [76, 1], [76, 3],
  [76, 2], [77, 1], [79, 2], [76, 1], [74, 1], [72, 1], [74, 1], [76, 3], [72, 1], [71, 1], [69, 1], [71, 2], [74, 1], [72, 1], [71, 1], [68, 1], [69, 3]];
const WALTZ_CHORDS = [[45, 57, 60, 64], [43, 55, 59, 62], [48, 55, 60, 64], [40, 56, 59, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64],
  [45, 57, 60, 64], [48, 55, 60, 64], [43, 55, 59, 62], [48, 55, 60, 64], [41, 57, 60, 65], [38, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64]];
const WALTZ_EVENTS = (() => { let b = 0; return WALTZ_MELODY.map(([m, d]) => { const e = { m, at: b, d }; b += d; return e; }); })();
let music = null;
function wantMusic() {
  return AC && AC.state === 'running' && !document.hidden && settings.music && typeof state !== 'undefined' && state &&
    curRoom() === 'study' && !isAsleep('study') && showsDecor('gramophone');
}
function musicNote(midi, when, dur, type, vol) {
  const o = AC.createOscillator(), g = AC.createGain(), f = 440 * Math.pow(2, (midi - 69) / 12);
  o.type = type; o.frequency.setValueAtTime(f, when);
  if (type === 'triangle') { o.frequency.setValueAtTime(f * 1.003, when + .15); }        // a hint of wobble, like an old record
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(vol, when + .012); g.gain.exponentialRampToValueAtTime(.0001, when + dur);
  o.connect(g).connect(music.bus); o.start(when); o.stop(when + dur + .05);
}
function scheduleBar(m) {
  const t0 = m.next, bar = m.bar, ch = WALTZ_CHORDS[bar];
  musicNote(ch[0], t0, WALTZ_BEAT * 1.6, 'sine', .05);                                   // oom
  for (const k of [1, 2]) for (const n of ch.slice(1)) musicNote(n, t0 + k * WALTZ_BEAT, WALTZ_BEAT * .7, 'sine', .012);   // pah, pah
  for (const e of WALTZ_EVENTS) if (e.at >= bar * 3 && e.at < bar * 3 + 3)
    musicNote(e.m, t0 + (e.at - bar * 3) * WALTZ_BEAT, WALTZ_BEAT * Math.max(1.1, e.d * .9), 'triangle', .045);
  for (let i = 0; i < 4; i++) if (Math.random() < .6) burst(2500 + Math.random() * 3000, 3, .006 + Math.random() * .008, .012, 'highpass', Math.random() * WALTZ_BEAT * 3);
  m.next += WALTZ_BEAT * 3; m.bar = (bar + 1) % 16;
  if (m.bar === 0) m.next += WALTZ_BEAT * 3;                                              // a breath between plays
}
setInterval(() => {
  if (!wantMusic()) {
    if (music) { const m = music; music = null; if (AC) m.out.gain.setTargetAtTime(0, AC.currentTime, .35); setTimeout(() => m.out.disconnect(), 2500); }
    return;
  }
  if (!music) {
    const out = AC.createGain(), lp = AC.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2100; lp.Q.value = .7;
    out.gain.value = 0; out.gain.setTargetAtTime(1, AC.currentTime, .8);
    lp.connect(out).connect(AC.destination);
    music = { bus: lp, out, next: AC.currentTime + .4, bar: 0 };
  }
  while (music.next < AC.currentTime + 1.2) scheduleBar(music);
}, 250);
