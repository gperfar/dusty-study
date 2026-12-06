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
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  S = Math.min(W / VW, H / VH); OX = (W - VW * S) / 2; OY = (H - VH * S) / 2;
}
addEventListener('resize', resize); resize();

function rng(seed) {
  return function () {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
