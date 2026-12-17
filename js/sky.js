'use strict';
// The Dusty Study: time of day and weather outside the window.
// Scripts share one global scope and load in order (see index.html).

// Each time of day sets the sky colours, the light through the window and how much daylight fills the room.
const PHASES = {
  night: { top: [18, 27, 49], bot: [44, 61, 94], beam: [170, 190, 235], beamA: .16, room: [0, 0, 0], roomA: 0, vig: .6, stars: 1, moon: 1, sun: 0, day: 0, roof: [20, 26, 34] },
  dawn:  { top: [92, 108, 166], bot: [246, 188, 156], beam: [255, 210, 168], beamA: .22, room: [255, 190, 140], roomA: .1, vig: .45, stars: .15, moon: 0, sun: .75, day: .6, roof: [50, 48, 64] },
  day:   { top: [104, 164, 218], bot: [208, 230, 243], beam: [255, 238, 196], beamA: .32, room: [255, 228, 190], roomA: .21, vig: .28, stars: 0, moon: 0, sun: 1, day: 1, roof: [72, 82, 98] },
  dusk:  { top: [62, 56, 116], bot: [240, 144, 96], beam: [255, 166, 108], beamA: .24, room: [255, 150, 96], roomA: .1, vig: .45, stars: .3, moon: 0, sun: .65, day: .55, roof: [40, 34, 52] },
};
// Weather greys the sky, dims the beam and adds clouds, rain, snow or fog.
const WEATHERS = {
  clear:  { grey: 0,   beam: 1,   clouds: 0,  rain: 0,   snow: 0, fog: 0 },
  partly: { grey: .15, beam: .8,  clouds: .5, rain: 0,   snow: 0, fog: 0 },
  cloudy: { grey: .65, beam: .35, clouds: 1,  rain: 0,   snow: 0, fog: 0 },
  rain:   { grey: .75, beam: .2,  clouds: 1,  rain: 1,   snow: 0, fog: 0 },
  storm:  { grey: .9,  beam: .1,  clouds: 1,  rain: 1.5, snow: 0, fog: 0 },
  snow:   { grey: .72, beam: .4,  clouds: 1,  rain: 0,   snow: 1, fog: 0 },
  fog:    { grey: .7,  beam: .3,  clouds: 0,  rain: 0,   snow: 0, fog: 1 },
};
const WEATHER_LABEL = { clear: 'clear skies', partly: 'a few clouds', cloudy: 'overcast', rain: 'rain', storm: 'thunderstorms', snow: 'snow', fog: 'fog' };

const SKY = { phase: 'night', weather: 'clear', cur: null, flash: 0, override: null };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function skyTarget() {
  const ph = PHASES[SKY.phase], w = WEATHERS[SKY.weather];
  const grey = mix([38, 42, 52], [158, 164, 174], ph.day);
  return {
    top: mix(ph.top, grey, w.grey), bot: mix(ph.bot, mix(grey, [255, 255, 255], .12), w.grey),
    beam: ph.beam, beamA: ph.beamA * w.beam, room: ph.room, roomA: ph.roomA * (.55 + .45 * w.beam), vig: ph.vig, day: ph.day,
    stars: ph.stars * (1 - Math.min(1, w.clouds * .9 + w.fog)), moon: ph.moon * (1 - w.grey) * (1 - w.clouds * .9), sun: ph.sun * (1 - w.grey) * (1 - w.clouds * .9),   // heavy cloud hides them
    roof: ph.roof, clouds: w.clouds, rain: w.rain, snow: w.snow, fog: w.fog,
  };
}
// Ease the current sky toward the target, so dusk and passing weather change gently.
function skyStep() {
  const t = skyTarget();
  if (!SKY.cur) SKY.cur = t;
  for (const k in t) SKY.cur[k] = Array.isArray(t[k]) ? mix(SKY.cur[k], t[k], .02) : SKY.cur[k] + (t[k] - SKY.cur[k]) * .02;
  if (SKY.weather === 'storm' && Math.random() < 1 / 700) { SKY.flash = 1; setTimeout(thunder, 600 + Math.random() * 1600); }
  SKY.flash = Math.max(0, SKY.flash - .045);
  sunStep();
}

// ---------- the sun's path: light moves across the room as the real day goes by ----------
// arc runs 0 at sunrise to 1 at sunset. slant tilts the window's light (-1 in the morning, falling to the right; +1 in the evening, to the left);
// low is 1 when the sun is near the horizon (long, warm light) and 0 at midday. SKY.sunP (0..1) overrides the clock, for testing.
function sunTarget() {
  let arc = SKY.sunP;
  if (arc == null) {
    const now = new Date(), h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const live = wx.date === today && wx.rise != null, rise = live ? wx.rise : 7, set = live ? wx.set : 18.5;
    arc = Math.max(0, Math.min(1, (h - rise) / (set - rise)));
  }
  const night = 1 - SKY.cur.day;                       // after dark the moonlight falls straight in
  return { arc, slant: (arc * 2 - 1) * (1 - night), low: (1 - Math.sin(arc * PI)) * (1 - night) };
}
const SUN = { arc: .5, slant: 0, low: 0, ready: false };
function sunStep() {
  const t = sunTarget(), k = SUN.ready ? .01 : 1; SUN.ready = true;
  for (const key of ['arc', 'slant', 'low']) SUN[key] += (t[key] - SUN[key]) * k;
}
// The colour of the light coming in: warmer and more golden when the sun is low.
function beamCol() { return mix(SKY.cur.beam, [255, 172, 98], SUN.low * .55); }

// ---------- time of day: the phone's clock, with real sunrise and sunset once the weather has loaded ----------
function phaseNow() {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const live = wx.date === today && wx.rise != null;
  const rise = live ? wx.rise : 7, set = live ? wx.set : 18.5;
  if (h >= rise - .75 && h < rise + .75) return 'dawn';
  if (h >= rise + .75 && h < set - .75) return 'day';
  if (h >= set - .75 && h < set + .75) return 'dusk';
  return 'night';
}

// ---------- weather: home (Rosario) by default, the phone's location if chosen, storybook as a fallback ----------
const HOME = { name: 'Rosario, Argentina', lat: -32.9, lon: -60.6 };
const WX_KEY = 'dusty-weather-v1';
const wx = (() => { try { return JSON.parse(localStorage.getItem(WX_KEY)) || {}; } catch (e) { return {}; } })();
function saveWx() { try { localStorage.setItem(WX_KEY, JSON.stringify(wx)); } catch (e) {} }
function codeToWeather(c) {             // WMO weather codes, as used by Open-Meteo
  if (c <= 1) return 'clear';
  if (c === 2) return 'partly';
  if (c === 3) return 'cloudy';
  if (c === 45 || c === 48) return 'fog';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c >= 95) return 'storm';
  return 'cloudy';
}
// Before any weather has loaded (say, offline on first launch), the study picks its own, changing every few hours.
function storybookWeather() {
  const r = rng(Math.floor(Date.now() / (4 * 3600e3)) * 7919)();
  return r < .42 ? 'clear' : r < .62 ? 'partly' : r < .78 ? 'cloudy' : r < .93 ? 'rain' : r < .97 ? 'fog' : 'storm';
}
function updateSky() {
  const o = SKY.override;
  SKY.phase = o ? o[0] : phaseNow();
  SKY.weather = o ? o[1] : wx.code != null && Date.now() - wx.at < 12 * 3600e3 ? codeToWeather(wx.code) : storybookWeather();
  ambApply();
}
// The location is rounded to about 10 km before it leaves the phone, and only goes to Open-Meteo.
function askLocation() {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(false);
    navigator.geolocation.getCurrentPosition(p => {
      wx.lat = Math.round(p.coords.latitude * 10) / 10; wx.lon = Math.round(p.coords.longitude * 10) / 10;
      wx.at = 0; delete wx.denied; saveWx(); resolve(true);
    }, () => { wx.denied = true; saveWx(); resolve(false); },
    { enableHighAccuracy: false, timeout: 20000, maximumAge: 6 * 3600e3 });
  });
}
function weatherSource() { return settings.weather && wx.lat != null ? 'here' : 'home'; }
async function refreshWeather(force) {
  const src = weatherSource(), lat = src === 'here' ? wx.lat : HOME.lat, lon = src === 'here' ? wx.lon : HOME.lon;
  if (!force && wx.src === src && Date.now() - (wx.at || 0) < 30 * 60e3) return;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=weather_code&daily=sunrise,sunset&timezone=auto&forecast_days=1';
    const d = await (await fetch(url)).json();
    const hrs = s => { const [h, m] = s.split('T')[1].split(':'); return +h + m / 60; };
    wx.code = d.current.weather_code; wx.at = Date.now(); wx.src = src;
    wx.rise = hrs(d.daily.sunrise[0]); wx.set = hrs(d.daily.sunset[0]); wx.date = d.daily.sunrise[0].slice(0, 10);
    saveWx(); updateSky();
    if (settingsEl.classList.contains('open')) renderSettings();
  } catch (e) { /* offline: keep the last known weather */ }
}
setInterval(updateSky, 60e3);
setInterval(() => refreshWeather(), 5 * 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refreshWeather(); updateSky(); } });

// ---------- drawing the sky in the window (called inside the window's clip) ----------
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
// Draws the sky (time of day and weather) into any rectangle; call inside a clip of the glass.
// Sizes and counts scale with the area, relative to the study's window (100 x 180).
// `skyline` draws whatever is outside (rooftops, a garden), between the clouds and the weather.
function drawSky(x0, y0, w, h, skyline) {
  const C = SKY.cur, k = Math.sqrt(w * h / 18000), sz = Math.min(1.6, k);
  const g = ctx.createLinearGradient(0, y0 + 10, 0, y0 + h - 4); g.addColorStop(0, rgb(C.top)); g.addColorStop(1, rgb(C.bot));
  ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
  if (C.stars > .02) {
    const R = rng(4242); ctx.fillStyle = rgb([233, 225, 204], C.stars);
    for (let i = 0, n = Math.min(70, Math.round(8 * k * k)); i < n; i++) { ctx.beginPath(); ctx.arc(x0 + R() * w, y0 + R() * h * .8, .8 + R() * .4, 0, PI * 2); ctx.fill(); }
  }
  const bx = x0 + .76 * w;
  if (C.moon > .02) {
    const my = y0 + .39 * h;
    ctx.fillStyle = rgb([241, 230, 200], .12 * C.moon); ctx.beginPath(); ctx.arc(bx, my, 22 * sz, 0, PI * 2); ctx.fill();
    ctx.fillStyle = rgb([241, 230, 200], C.moon); ctx.beginPath(); ctx.arc(bx, my, 10 * sz, 0, PI * 2); ctx.fill();
  }
  if (C.sun > .02) {
    const sy = y0 + (.62 - .32 * (1 - SUN.low)) * h, sx = x0 + (.22 + .56 * SUN.arc) * w + 4;   // rises on the left, sets on the right, high at midday
    const bx = sx; const r = ctx.createRadialGradient(bx - 4, sy, 4, bx - 4, sy, 40 * sz);
    r.addColorStop(0, rgb([255, 244, 214], .55 * C.sun)); r.addColorStop(1, rgb([255, 244, 214], 0));
    ctx.fillStyle = r; ctx.fillRect(bx - 4 - 40 * sz, sy - 40 * sz, 80 * sz, 80 * sz);
    ctx.fillStyle = rgb([255, 247, 222], C.sun); ctx.beginPath(); ctx.arc(bx - 4, sy, 10 * sz, 0, PI * 2); ctx.fill();
  }
  if (C.clouds > .02) {                                 // soft clouds drifting past
    const col = mix(mix([52, 58, 74], [238, 240, 244], C.day), C.top, .25), n = Math.max(5, Math.round(5 * k));
    for (let i = 0; i < n; i++) {
      const x = x0 - 30 + ((i * 53 * k + T * .05 * (1 + i % 3 * .4)) % (w + 70)), y = y0 + 22 + (i * 29 * k) % (h * .5), s = (.8 + (i % 3) * .3) * Math.min(1.4, k);
      ctx.fillStyle = rgb(mix(col, [255, 255, 255], i % 2 * .08), .85 * C.clouds);
      ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 7 * s, 0, 0, PI * 2); ctx.ellipse(x + 10 * s, y - 5 * s, 12 * s, 7 * s, 0, 0, PI * 2);
      ctx.ellipse(x - 11 * s, y - 2 * s, 10 * s, 5 * s, 0, 0, PI * 2); ctx.fill();
    }
  }
  drawFireworks(x0, y0, w, h, sz);                      // New Year (holidays.js)
  drawFlyer(x0, y0, w, h, C, sz);                       // birds or a leaf going by (life.js)
  if (skyline) skyline(C);
  if (C.fog > .02) {
    ctx.fillStyle = rgb(mix([70, 74, 84], [214, 214, 218], C.day), .55 * C.fog); ctx.fillRect(x0, y0, w, h);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = rgb([230, 230, 234], .18 * C.fog); ctx.fillRect(x0, y0 + h * (.39 + i * .18) + Math.sin(T * .01 + i) * 6, w, 14); }
  }
  if (C.snow > .02) {
    ctx.fillStyle = rgb([250, 250, 255], .9 * C.snow);
    for (let i = 0, n = Math.min(140, Math.round(26 * k * k)); i < n; i++) {
      const x = x0 + ((i * 29 + Math.sin(T * .02 + i) * 6 + T * .12) % w), y = y0 + ((i * 47 + T * .5 * (1 + (i % 3) * .3)) % h);
      ctx.beginPath(); ctx.arc(x, y, 1.1 + (i % 3) * .5, 0, PI * 2); ctx.fill();
    }
  }
  if (C.rain > .02) {                                    // rain streaks, and drops on the glass
    ctx.strokeStyle = rgb([190, 205, 235], .3 * Math.min(1, C.rain)); ctx.lineWidth = .7;
    for (let i = 0, n = Math.min(110, Math.round(16 * C.rain * k * k)); i < n; i++) {
      const x = x0 + 4 + ((i * 37 + T * .4) % (w - 8)), y = y0 + 10 + ((i * 53 + T * 3.2) % (h - 10));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 1.2, y + 7); ctx.stroke();
    }
    ctx.fillStyle = rgb([200, 215, 240], .35 * Math.min(1, C.rain));
    for (let i = 0, n = Math.min(60, Math.round(9 * k * k)); i < n; i++) {
      const x = x0 + 8 + (i * 47) % (w - 16), y = y0 + 30 + ((i * 71 + T * .05 * (1 + i % 3)) % (h - 40));
      ctx.beginPath(); ctx.arc(x, y, .9 + (i % 3) * .3, 0, PI * 2); ctx.fill();
    }
  }
  if (SKY.flash > 0) { ctx.fillStyle = rgb([236, 240, 255], .75 * SKY.flash); ctx.fillRect(x0, y0, w, h); }
}
// The study's window, with distant rooftops.
function drawWindowSky() {
  drawSky(150, 80, 100, 180, C => poly([154, 256, 154, 236, 178, 224, 204, 232, 226, 218, 246, 228, 246, 256], rgb(C.roof)));
}
