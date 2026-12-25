'use strict';
// The Dusty Study: the real sky. Where the sun, moon, planets and bright stars are, worked out on the phone (no internet).
// Good to a fraction of a degree, which is plenty for a brass telescope. Angles are in radians unless the name says otherwise.
// Scripts share one global scope and load in order (see index.html).

const RAD = Math.PI / 180, turn = a => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
const daysJ2000 = ms => ms / 864e5 + 2440587.5 - 2451545;           // days since noon on 1 January 2000
const TILT = 23.4393 * RAD;                                          // the Earth's lean

// ---------- planets: orbits from NASA/JPL's approximate elements (1800-2050) ----------
// a, e, inclination, mean longitude, perihelion, node; then how much each changes per century
const ORBITS = {
  mercury: [[.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593], [.00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081]],
  venus: [[.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255], [.0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418]],
  earth: [[1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0], [.00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0]],
  mars: [[1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891], [.00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343]],
  jupiter: [[5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909], [-.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106]],
  saturn: [[9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448], [-.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794]],
};
function helio(name, d) {                                // where a planet is around the sun: x, y, z in Earth-sun distances
  const [k, r] = ORBITS[name], c = d / 36525, [a, e, inc, L, peri, node] = k.map((v, i) => v + r[i] * c);
  const M = turn((L - peri) * RAD), w = (peri - node) * RAD, N = node * RAD, I = inc * RAD;
  let E = M + e * Math.sin(M); for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), cw = Math.cos(w), sw = Math.sin(w), cN = Math.cos(N), sN = Math.sin(N), cI = Math.cos(I), sI = Math.sin(I);
  return [(cw * cN - sw * sN * cI) * x + (-sw * cN - cw * sN * cI) * y, (cw * sN + sw * cN * cI) * x + (-sw * sN + cw * cN * cI) * y, sw * sI * x + cw * sI * y];
}
// Ecliptic longitude and latitude (of the year 2000) to right ascension and declination
function toRaDec(lon, lat) {
  return { ra: turn(Math.atan2(Math.sin(lon) * Math.cos(TILT) - Math.tan(lat) * Math.sin(TILT), Math.cos(lon))),
    dec: Math.asin(Math.sin(lat) * Math.cos(TILT) + Math.cos(lat) * Math.sin(TILT) * Math.sin(lon)) };
}
function sunAt(d) {
  const [x, y, z] = helio('earth', d), lon = turn(Math.atan2(-y, -x)), dist = Math.hypot(x, y, z);
  return { ...toRaDec(lon, 0), lon, lat: 0, dist };
}
function planetAt(name, d) {
  const e = helio('earth', d); let p = helio(name, d);
  let v = p.map((q, i) => q - e[i]), dist = Math.hypot(...v);
  p = helio(name, d - dist * .0057755); v = p.map((q, i) => q - e[i]); dist = Math.hypot(...v);        // its light set out a little while ago
  const lon = turn(Math.atan2(v[1], v[0])), lat = Math.asin(v[2] / dist), r = Math.hypot(...p), R = Math.hypot(...e);
  return { ...toRaDec(lon, lat), lon, lat, dist, lit: (1 + (r * r + dist * dist - R * R) / (2 * r * dist)) / 2 };
}
function moonAt(d) {                                     // the main wobbles of the moon's path
  const f = (a, b) => (a + b * d) * RAD, L = 218.3165 + 13.17639648 * d, D = f(297.8502, 12.19074912), S = f(357.5291, .98560028), M = f(134.9634, 13.06499295), F = f(93.2721, 13.22935024), s = Math.sin, c = Math.cos;
  const lon = L + 6.2888 * s(M) + 1.274 * s(2 * D - M) + .6583 * s(2 * D) + .2136 * s(2 * M) - .1851 * s(S) - .1143 * s(2 * F) + .0588 * s(2 * D - 2 * M) + .0572 * s(2 * D - S - M) + .0533 * s(2 * D + M)
    + .0458 * s(2 * D - S) + .0409 * s(M - S) - .0347 * s(D) - .0304 * s(S + M);
  const lat = 5.1281 * s(F) + .2806 * s(M + F) + .2777 * s(M - F) + .1732 * s(2 * D - F) + .0554 * s(2 * D + F - M) + .0463 * s(2 * D - F - M) + .0326 * s(2 * D + F);
  const km = 385000.6 - 20905.4 * c(M) - 3699.1 * c(2 * D - M) - 2956 * c(2 * D) - 569.9 * c(2 * M);
  const lonJ = turn((lon - d / 36525 * 1.3969713) * RAD), la = lat * RAD, sun = sunAt(d);          // back to the year-2000 frame, like the rest
  const apart = Math.acos(c(la) * c(lonJ - sun.lon)), i = Math.atan2(sun.dist * 149597871 * s(apart), km - sun.dist * 149597871 * c(apart));
  return { ...toRaDec(lonJ, la), lon: lonJ, lat: la, km, lit: (1 + c(i)) / 2, age: turn(lonJ - sun.lon) / (2 * Math.PI) };   // age: 0 new, .25 first quarter, .5 full, .75 last quarter
}
// Which way the bright side points, measured from celestial north towards the east
const brightSide = (p, sun) => Math.atan2(Math.cos(sun.dec) * Math.sin(sun.ra - p.ra), Math.sin(sun.dec) * Math.cos(p.dec) - Math.cos(sun.dec) * Math.sin(p.dec) * Math.cos(sun.ra - p.ra));

// ---------- from the sky to the ground: height, compass bearing, and how far the view is tipped over ----------
const starTime = (d, lonDeg) => turn((280.46061837 + 360.98564736629 * d + lonDeg) * RAD);
function fromHere(p, d, place) {
  const H = starTime(d, place.lon) - p.ra - d * 2.2e-7 * 1.11, la = place.lat * RAD;                // (the small term follows the Earth's slow wobble since 2000)
  const alt = Math.asin(Math.sin(la) * Math.sin(p.dec) + Math.cos(la) * Math.cos(p.dec) * Math.cos(H));
  const az = turn(Math.atan2(-Math.cos(p.dec) * Math.sin(H), Math.sin(p.dec) * Math.cos(la) - Math.cos(p.dec) * Math.sin(la) * Math.cos(H)));
  return { alt, az, tip: Math.atan2(Math.sin(H), Math.tan(la) * Math.cos(p.dec) - Math.sin(p.dec) * Math.cos(H)) };
}
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const bearing = az => COMPASS[Math.round(az / (Math.PI / 4)) % 8];
// The next time something rises (up = true) or sets, within a day; null if it doesn't
function nextCrossing(find, ms, place, up) {
  const h = t => { const d = daysJ2000(t); return fromHere(find(d), d, place).alt + .0099; };
  for (let t = ms, a = h(t); t < ms + 864e5; t += 6e5) {
    const b = h(t + 6e5); if (up ? a < 0 && b >= 0 : a >= 0 && b < 0) return t + 6e5 * a / (a - b);
    a = b;
  }
  return null;
}

// ---------- Jupiter's four big moons, and the tilt of Saturn's rings (after Meeus) ----------
function jupiterMoons(d) {                               // x: distance to the west in Jupiter radii; front: on our side
  const s = a => Math.sin(a * RAD), c = a => Math.cos(a * RAD), V = 172.74 + .00111588 * d, M = 357.529 + .9856003 * d, N = 20.02 + .0830853 * d + .329 * s(V), J = 66.115 + .9025179 * d - .329 * s(V);
  const A = 1.915 * s(M) + .02 * s(2 * M), B = 5.555 * s(N) + .168 * s(2 * N), K = J + A - B, R = 1.00014 - .01671 * c(M) - .00014 * c(2 * M), r = 5.20872 - .25208 * c(N) - .00611 * c(2 * N);
  const far = Math.sqrt(r * r + R * R - 2 * r * R * c(K)), psi = Math.asin(R / far * s(K)) / RAD, t = d - far / 173;
  return [['Io', 163.8069, 203.4058646, 5.9057], ['Europa', 358.414, 101.2916335, 9.3966], ['Ganymede', 5.7176, 50.234518, 14.9883], ['Callisto', 224.8092, 21.48798, 26.3627]]
    .map(([name, u0, per, dist]) => { const u = u0 + per * t + psi - B; return { name, x: dist * s(u), front: c(u) > 0 }; });
}
function saturnTilt(p, d) {                              // positive: we see the north side of the rings
  const c = d / 36525, i = (28.075216 - .012998 * c) * RAD, node = (169.50847 + 1.394681 * c - 1.3969713 * c) * RAD;
  return Math.asin(Math.sin(i) * Math.cos(p.lat) * Math.sin(p.lon - node) - Math.cos(i) * Math.sin(p.lat));
}

// ---------- the bright stars: right ascension (hours), declination (degrees), brightness, name ----------
const STARS = {
  acrux: [12.443, -63.1, .8], mimosa: [12.795, -59.69, 1.25], gacrux: [12.519, -57.11, 1.6], dcru: [12.252, -58.75, 2.8],
  rigil: [14.66, -60.83, -.3, 'Alpha Centauri'], hadar: [14.064, -60.37, .6], menkent: [14.111, -36.37, 2.1], ecen: [13.665, -53.47, 2.3], zcen: [13.926, -47.29, 2.6], gcen: [12.692, -48.96, 2.2], dcen: [12.139, -50.72, 2.6],
  canopus: [6.399, -52.7, -.74, 'Canopus'], avior: [8.375, -59.51, 1.9], miap: [9.22, -69.72, 1.7], icar: [9.285, -59.28, 2.2], dvel: [8.745, -54.71, 2], kvel: [9.369, -55.01, 2.5], gvel: [8.159, -47.34, 1.8], lvel: [9.133, -43.43, 2.2],
  betel: [5.919, 7.41, .5, 'Betelgeuse'], rigel: [5.242, -8.2, .13, 'Rigel'], bella: [5.419, 6.35, 1.6], saiph: [5.796, -9.67, 2.1], mint: [5.533, -.3, 2.2], alnilam: [5.604, -1.2, 1.7], alnitak: [5.679, -1.94, 1.8],
  sirius: [6.752, -16.72, -1.46, 'Sirius'], mirzam: [6.378, -17.96, 2], wezen: [7.14, -26.39, 1.8], adhara: [6.977, -28.97, 1.5], aludra: [7.402, -29.3, 2.5],
  procyon: [7.655, 5.22, .34, 'Procyon'], gomeisa: [7.453, 8.29, 2.9], castor: [7.577, 31.89, 1.6], pollux: [7.755, 28.03, 1.1, 'Pollux'], alhena: [6.629, 16.4, 1.9], mebsuta: [6.732, 25.13, 3], wasat: [7.335, 21.98, 3.5],
  alde: [4.599, 16.51, .85, 'Aldebaran'], elnath: [5.438, 28.61, 1.7], ztau: [5.627, 21.14, 3], gtau: [4.33, 15.63, 3.6], capella: [5.278, 46, .08, 'Capella'],
  achernar: [1.629, -57.24, .46, 'Achernar'], fomal: [22.961, -29.62, 1.2, 'Fomalhaut'], alnair: [22.137, -46.96, 1.7], bgru: [22.711, -46.88, 2.1], ggru: [21.899, -37.36, 3], peacock: [20.427, -56.74, 1.9], ankaa: [.438, -42.31, 2.4], diphda: [.7265, -17.99, 2],
  antares: [16.49, -26.43, 1, 'Antares'], dsco: [16.006, -22.62, 2.3], acrab: [16.091, -19.81, 2.6], psco: [15.981, -26.11, 2.9], tsco: [16.598, -28.22, 2.8], esco: [16.836, -34.29, 2.3], msco: [16.864, -38.05, 3], zsco: [16.91, -42.36, 3.6], hsco: [17.203, -43.24, 3.3], sargas: [17.622, -43, 1.9], isco: [17.793, -40.13, 3], ksco: [17.708, -39.03, 2.4], shaula: [17.56, -37.1, 1.6],
  kausA: [18.403, -34.38, 1.9], kausM: [18.35, -29.83, 2.7], kausB: [18.466, -25.42, 2.8], psgr: [18.761, -26.99, 3.2], nunki: [18.921, -26.3, 2.1], tsgr: [19.116, -27.67, 3.3], ascella: [19.044, -29.88, 2.6], alnasl: [18.097, -30.42, 3],
  regulus: [10.14, 11.97, 1.4, 'Regulus'], algieba: [10.333, 19.84, 2], zleo: [10.278, 23.42, 3.4], denebola: [11.818, 14.57, 2.1], zosma: [11.235, 20.52, 2.6], tleo: [11.237, 15.43, 3.3],
  spica: [13.42, -11.16, 1, 'Spica'], porrima: [12.694, -1.45, 2.7], vindem: [13.036, 10.96, 2.8], arcturus: [14.261, 19.18, -.05, 'Arcturus'], vega: [18.616, 38.78, .03, 'Vega'], altair: [19.846, 8.87, .77, 'Altair'], tarazed: [19.771, 10.61, 2.7], deneb: [20.69, 45.28, 1.25, 'Deneb'],
  gcrv: [12.263, -17.54, 2.6], dcrv: [12.498, -16.52, 2.9], bcrv: [12.573, -23.4, 2.7], ecrv: [12.169, -22.62, 3], atria: [16.811, -69.03, 1.9], btra: [15.919, -63.43, 2.8], gtra: [15.315, -68.68, 2.9],
  markab: [23.079, 15.21, 2.5], scheat: [23.063, 28.08, 2.4], algenib: [.2206, 15.18, 2.8], alpheratz: [.1398, 29.09, 2.1], hamal: [2.12, 23.46, 2], alphard: [9.46, -8.66, 2],
};
const FIGURES = [                                        // name on the chart, the star it's written beside, and the lines
  ['Southern Cross', 'gacrux', ['acrux gacrux', 'mimosa dcru']],
  ['Orion', 'bella', ['betel bella mint rigel saiph alnitak betel', 'mint alnilam alnitak']],
  ['Las Tres Marías', 'alnilam', []],
  ['Great Dog', 'wezen', ['mirzam sirius wezen adhara', 'wezen aludra']],
  ['Little Dog', '', ['procyon gomeisa']], ['Twins', 'mebsuta', ['castor pollux wasat alhena', 'castor mebsuta']],
  ['Bull', 'ztau', ['elnath alde gtau', 'alde ztau']],
  ['Scorpion', 'esco', ['acrab dsco psco', 'dsco antares tsco esco msco zsco hsco sargas isco ksco shaula']],
  ['The Teapot', 'ascella', ['alnasl kausM kausB psgr nunki tsgr ascella kausA alnasl', 'kausA kausM psgr ascella']],
  ['Centaur', 'zcen', ['rigil hadar ecen gcen dcen', 'ecen zcen menkent']],
  ['Lion', 'zosma', ['regulus algieba zleo', 'algieba zosma denebola tleo regulus']],
  ['Virgin', 'porrima', ['spica porrima vindem']], ['Crow', 'bcrv', ['gcrv dcrv bcrv ecrv gcrv']],
  ['Ship\'s Keel', 'miap', ['canopus avior icar miap']], ['Sails', 'lvel', ['gvel dvel kvel lvel gvel']],
  ['Crane', 'bgru', ['ggru alnair bgru']], ['Winged Horse', 'algenib', ['markab scheat alpheratz algenib markab']],
  ['Eagle', '', ['altair tarazed']], ['Southern Triangle', 'btra', ['atria btra gtra atria']],
];
