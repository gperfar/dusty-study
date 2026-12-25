'use strict';
// The Dusty Study: The game loop and start-up.
// Scripts share one global scope and load in order (see index.html).

// ---------- loop ----------
let acc = 0, last = performance.now();
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
  draw();
  requestAnimationFrame(frame);
}

// ---------- boot ----------
if (!load()) {
  state = newState();
  for (let i = 0; i < 5; i++) spawnWeb();
  save();
  toast('Welcome to the study. Press and sweep to clear the cobwebs.');
} else { if (silk > 0) seenHint('swipe'); tick(true); }
setInterval(() => tick(false), 30e3);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick(true); });
addEventListener('pagehide', save);

document.querySelectorAll('#dev [data-skip]').forEach(b => b.addEventListener('click', () => {
  state.lastTick -= +b.dataset.skip; tick(true);
}));
document.getElementById('richer').addEventListener('click', () => { silk += 1000; save(); toast('A benefactor sends 1000 silk.'); });
document.getElementById('reset').addEventListener('click', resetProgress);
updateSky(); refreshWeather(); spiderBootstrap(); seasonNote(); lettersBoot(); renderDoze();
requestAnimationFrame(frame);

// Offline support: only possible over https or on localhost.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
