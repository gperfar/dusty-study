'use strict';
// The Dusty Study: Config, canvas sizing and the seeded random generator.
// Scripts share one global scope and load in order (see index.html).

// ---------- config ----------
const VW = 400, VH = 700;                 // virtual room size
const SPAWN_MS = 1 * 3600 * 1000;         // one new web per room every hour away (was 3 hours until Dec 2026)
const KEY = 'cobweb-corner-v1';
const CLEAR_BONUS = 20;

// ---------- canvas ----------
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let W, H, S, OX, OY, DPR;
// The room fits in the space between the top bar and the room tabs, so neither ever covers a web or a spider.
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  const hud = document.getElementById('hud'), tabs = document.getElementById('rooms');
  const top = hud ? hud.getBoundingClientRect().bottom + 6 : 0;
  const bottom = tabs && tabs.childElementCount ? H - tabs.getBoundingClientRect().top + 6 : 0;
  const avail = Math.max(240, H - top - bottom);
  S = Math.min(W / VW, avail / VH); OX = (W - VW * S) / 2; OY = top + (avail - VH * S) / 2;
}
addEventListener('resize', resize); resize();
if (window.ResizeObserver) {                         // re-fit when the top bar or the tabs change size (e.g. tabs wrap to two lines)
  const ro = new ResizeObserver(() => resize());
  for (const id of ['hud', 'rooms']) { const el = document.getElementById(id); if (el) ro.observe(el); }
}

function rng(seed) {
  return function () {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
