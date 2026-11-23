/* places.js - stand-in place kit backdrops for the quest stage (E-0395).
 * Vanilla canvas 2D, no images, no modules. Attaches window.Places.
 * Layers: sky (0), far (.1), mid (.35), ground (1), props (1), dressing (1), fore (1.4).
 * Static layer strips are cached as offscreen tiles keyed by terrain + time bucket + weather + size;
 * only animated bits (sails, water shimmer, flames, smoke, fog, rain, snow, embers) draw live. */
(function (root) {
'use strict';

/* ---------------- math and noise ---------------- */
var PI = Math.PI, TAU = PI * 2;
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
function frac(x) { return x - Math.floor(x); }
function strHash(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rngFor(a, b, i) { var r = mulberry((strHash(a + '|' + b) ^ Math.imul((i | 0) + 7919, 0x9E3779B1)) >>> 0); r(); r(); return r; }
function h1(seed, i) { var t = Math.imul((i | 0) ^ seed, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x85ebca6b); t ^= t >>> 13; t = Math.imul(t, 0xc2b2ae35); t ^= t >>> 16; return (t >>> 0) / 4294967296; }
function vnoise(seed, x) { var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); var a = h1(seed, i), b = h1(seed, i + 1); return a + (b - a) * u; }
function fbm(seed, x, oct) { var s = 0, a = 1, n = 0, f = 1; for (var k = 0; k < oct; k++) { s += a * vnoise(seed + k * 1013, x * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }
function hr(i, k) { return h1(k | 0, i); }

/* ---------------- colour ---------------- */
var HEXC = {};
function rgb(c) {
  if (typeof c !== 'string') return c;
  var v = HEXC[c]; if (v) return v;
  var s = c.charAt(0) === '#' ? c.slice(1) : c;
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  v = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  HEXC[c] = v; return v;
}
function mix(a, b, t) { a = rgb(a); b = rgb(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function mul(a, b) { a = rgb(a); return [a[0] * b[0], a[1] * b[1], a[2] * b[2]]; }
function scl(a, k) { a = rgb(a); return [a[0] * k, a[1] * k, a[2] * k]; }
function lum(a) { return a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11; }
function desat(a, t) { var l = lum(a); return [lerp(a[0], l, t), lerp(a[1], l, t), lerp(a[2], l, t)]; }
function css(c, al) {
  c = rgb(c);
  return 'rgba(' + clamp(Math.round(c[0]), 0, 255) + ',' + clamp(Math.round(c[1]), 0, 255) + ',' + clamp(Math.round(c[2]), 0, 255) + ',' + (al == null ? 1 : clamp(al, 0, 1).toFixed(3)) + ')';
}
var WARM = [255, 190, 105], SNOW = [236, 241, 248];

/* ---------------- time of day ---------------- */
var KEYS = [
  { t: 0.00, top: '#2b3462', mid: '#8c6f93', hor: '#f3a67c', haze: '#c29aa4', sun: '#ffc896', light: [0.86, 0.70, 0.68] },
  { t: 0.30, top: '#5a8bc8', mid: '#a5c3df', hor: '#e8ead6', haze: '#b6c8d4', sun: '#fff1d0', light: [1.00, 0.96, 0.90] },
  { t: 0.50, top: '#4683c9', mid: '#98c0e4', hor: '#d5e6ee', haze: '#afc8dc', sun: '#fffbe8', light: [1.02, 1.02, 1.00] },
  { t: 0.75, top: '#383163', mid: '#a86a86', hor: '#f49c5c', haze: '#c88676', sun: '#ffa868', light: [0.96, 0.67, 0.53] },
  { t: 1.00, top: '#060a1d', mid: '#121b3b', hor: '#283760', haze: '#22304d', sun: '#e8eeff', light: [0.30, 0.37, 0.58] }
];
function keyAt(t) {
  t = clamp(t, 0, 1);
  for (var i = 0; i < KEYS.length - 1; i++) {
    var a = KEYS[i], b = KEYS[i + 1];
    if (t <= b.t) {
      var u = smooth(0, 1, (t - a.t) / (b.t - a.t));
      return { top: mix(a.top, b.top, u), mid: mix(a.mid, b.mid, u), hor: mix(a.hor, b.hor, u), haze: mix(a.haze, b.haze, u), sun: mix(a.sun, b.sun, u),
        light: [lerp(a.light[0], b.light[0], u), lerp(a.light[1], b.light[1], u), lerp(a.light[2], b.light[2], u)] };
    }
  }
  var z = KEYS[KEYS.length - 1];
  return { top: rgb(z.top), mid: rgb(z.mid), hor: rgb(z.hor), haze: rgb(z.haze), sun: rgb(z.sun), light: z.light.slice() };
}
var DEPTH = { sky: 0, far1: 0.50, far2: 0.34, mid: 0.16, ground: 0.05, props: 0.08, dress: 0.06, fore: 0 };

function makeGrade(tk, time, weather) {
  var T = TER[tk], k = keyAt(time);
  var top = k.top, mid = k.mid, hor = k.hor, haze = k.haze, light = k.light.slice(), sun = k.sun;
  if (T.skyTint) {
    var st = mul(T.skyTint, light);
    top = mix(top, st, T.skyAmt * 0.5); mid = mix(mid, st, T.skyAmt); hor = mix(hor, st, T.skyAmt);
    haze = mix(haze, mul(T.hazeTint || T.skyTint, light), T.hazeAmt || T.skyAmt);
  }
  var L = (light[0] + light[1] + light[2]) / 3, over = 0, hz = 0, ds = 0.14;
  if (weather === 'rain') {
    over = 1; var gr = [116, 124, 134];
    top = mix(top, scl(gr, L * 0.72), 0.8); mid = mix(mid, scl(gr, L * 0.88), 0.8); hor = mix(hor, scl(gr, L), 0.72);
    haze = mix(haze, scl(gr, L * 0.95), 0.6); light = scl(light, 0.74); hz = 0.12; ds = 0.4;
  } else if (weather === 'fog') {
    over = 0.85; var fg = mix(haze, scl([214, 218, 220], L), 0.55);
    top = mix(top, fg, 0.6); mid = mix(mid, fg, 0.8); hor = mix(hor, fg, 0.88); haze = fg; hz = 0.3; ds = 0.3;
  } else if (weather === 'snow') {
    over = 0.75; var sn = scl([204, 211, 222], L);
    top = mix(top, sn, 0.55); mid = mix(mid, sn, 0.65); hor = mix(hor, sn, 0.65); haze = mix(haze, sn, 0.55);
    light = [light[0] * 0.96, light[1] * 0.99, light[2] * 1.05]; hz = 0.14; ds = 0.25;
  } else if (weather === 'embers') {
    over = 0.35; var em = scl([150, 72, 44], L + 0.2);
    top = mix(top, scl([66, 30, 28], L + 0.25), 0.5); mid = mix(mid, em, 0.45); hor = mix(hor, scl([232, 124, 62], L + 0.25), 0.5);
    haze = mix(haze, em, 0.45); light = [light[0] * 1.04, light[1] * 0.86, light[2] * 0.72]; hz = 0.08; ds = 0.05;
  }
  var g = {
    time: time, weather: weather, top: top, mid: mid, hor: hor, haze: haze, sun: sun, light: light, L: L, over: over, hz: hz, ds: ds,
    night: smooth(0.8, 0.97, time), lamp: smooth(0.68, 0.9, time) + 0.25 * (1 - smooth(0, 0.12, time)),
    dawn: 1 - smooth(0, 0.18, time), dusk: smooth(0.6, 0.74, time) * (1 - smooth(0.82, 0.93, time)),
    snow: weather === 'snow'
  };
  g.lamp = clamp(g.lamp, 0, 1);
  g.rim = g.snow ? scl(SNOW, clamp(L * 1.05, 0.35, 1)) : mix(mul([255, 244, 222], light), mul(sun, light), 0.4);
  g.R = function (c, depth, snowAmt) {
    var cc = rgb(c);
    if (g.snow && snowAmt) cc = mix(cc, SNOW, snowAmt * 0.72);
    cc = desat(mul(cc, light), ds);
    var d = DEPTH[depth] || 0;
    var a = clamp(d + hz * (d > 0.1 ? 1 : 0.45), 0, 0.93);
    return mix(cc, haze, a);
  };
  g.C = function (c, depth, snowAmt, al) { return css(g.R(c, depth, snowAmt), al); };
  return g;
}

/* ---------------- canvas cache ---------------- */
function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
var CACHE = new Map(), CMAX = 140;
function cget(k) { var v = CACHE.get(k); if (v) { CACHE.delete(k); CACHE.set(k, v); } return v; }
function cput(k, v) { CACHE.set(k, v); while (CACHE.size > CMAX) CACHE.delete(CACHE.keys().next().value); return v; }
var PREQ = [], PREKEYS = {}, preScheduled = false;
function prefetch(key, fn) {
  if (CACHE.has(key) || PREKEYS[key]) return;
  PREKEYS[key] = 1; PREQ.push([key, fn]);
  if (!preScheduled) { preScheduled = true; (root.requestIdleCallback || function (f) { return setTimeout(f, 16); })(runPre); }
}
function runPre() {
  preScheduled = false;
  var job = PREQ.shift();
  if (job) { delete PREKEYS[job[0]]; if (!CACHE.has(job[0])) cput(job[0], job[1]()); }
  if (PREQ.length) { preScheduled = true; (root.requestIdleCallback || function (f) { return setTimeout(f, 16); })(runPre); }
}

/* ---------------- primitives ---------------- */
function poly(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var k = 2; k < p.length; k += 2) c.lineTo(p[k], p[k + 1]); c.closePath(); }
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); }
function glow(c, x, y, r, col, a, add) {
  if (a <= 0.005 || r <= 0) return;
  var gr = c.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, css(col, a)); gr.addColorStop(0.4, css(col, a * 0.45)); gr.addColorStop(1, css(col, 0));
  var op = c.globalCompositeOperation; if (add) c.globalCompositeOperation = 'lighter';
  c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.globalCompositeOperation = op;
}
function window_(e, x, y, w, h, base) {
  var c = e.ctx, g = e.g, dark = g.R(base || '#2a2420', 'mid');
  c.fillStyle = css(mix(dark, WARM, g.lamp * 0.95)); c.fillRect(x, y, w, h);
  if (g.lamp > 0.05) glow(c, x + w / 2, y + h / 2, Math.max(w, h) * 4, WARM, 0.32 * g.lamp, true);
}
function pine(c, x, yb, ht, col) {
  var w = ht * 0.24, n = 4, k, yy, ww;
  c.fillStyle = col; c.beginPath(); c.moveTo(x, yb - ht);
  for (k = 1; k <= n; k++) { yy = yb - ht + ht * 0.88 * k / n; ww = w * (0.3 + 0.7 * k / n); c.lineTo(x + ww, yy); if (k < n) c.lineTo(x + ww * 0.42, yy - ht * 0.03); }
  c.lineTo(x + w * 0.1, yb - ht * 0.12); c.lineTo(x + w * 0.1, yb + 1); c.lineTo(x - w * 0.1, yb + 1); c.lineTo(x - w * 0.1, yb - ht * 0.12);
  for (k = n; k >= 1; k--) { yy = yb - ht + ht * 0.88 * k / n; ww = w * (0.3 + 0.7 * k / n); c.lineTo(x - ww, yy); if (k > 1) { var y2 = yb - ht + ht * 0.88 * (k - 1) / n, w2 = w * (0.3 + 0.7 * (k - 1) / n); c.lineTo(x - w2 * 0.42, y2 - ht * 0.03); } }
  c.closePath(); c.fill();
}
function roundTree(c, x, yb, ht, col, colL, r) {
  c.fillStyle = col; var tw = Math.max(1, ht * 0.08);
  c.beginPath(); c.moveTo(x - tw * 0.8, yb + 1); c.lineTo(x - tw * 0.4, yb - ht * 0.5); c.lineTo(x + tw * 0.4, yb - ht * 0.5); c.lineTo(x + tw * 0.8, yb + 1); c.fill();
  var cy = yb - ht * 0.62, R0 = ht * 0.27;
  c.beginPath();
  for (var k = 0; k < 6; k++) { var a = k / 6 * TAU + r(), rr = R0 * (0.5 + 0.3 * r()), px = x + Math.cos(a) * R0 * 0.55, py = cy + Math.sin(a) * R0 * 0.42; c.moveTo(px + rr, py); c.arc(px, py, rr, 0, TAU); }
  c.moveTo(x + R0 * 0.8, cy); c.arc(x, cy, R0 * 0.8, 0, TAU); c.fill();
  if (colL) { c.fillStyle = colL; c.beginPath(); c.arc(x - R0 * 0.28, cy - R0 * 0.3, R0 * 0.42, 0, TAU); c.moveTo(x + R0 * 0.1, cy - R0 * 0.52); c.arc(x + R0 * 0.02, cy - R0 * 0.5, R0 * 0.26, 0, TAU); c.fill(); }
}
function deadTree(c, x, yb, ht, col, r, wid, depth) {
  c.strokeStyle = col; c.lineCap = 'round';
  function br(x0, y0, a, len, w, d) {
    var x2 = x0 + Math.cos(a) * len, y2 = y0 + Math.sin(a) * len;
    c.lineWidth = Math.max(0.6, w); c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x2) / 2 + (r() - 0.5) * len * 0.3, (y0 + y2) / 2, x2, y2); c.stroke();
    if (d > 0) { var n = r() < 0.3 ? 3 : 2; for (var k = 0; k < n; k++) br(x2, y2, a + (r() - 0.5) * 1.4 + (a < -PI / 2 ? -0.08 : 0.08), len * (0.55 + 0.2 * r()), w * 0.6, d - 1); }
  }
  br(x, yb + 1, -PI / 2 + (r() - 0.5) * 0.3, ht * 0.42, wid, depth);
}
function burntTrunk(c, x, yb, ht, wd, col, r) {
  var tx = x + (r() - 0.5) * 0.08 * ht, top = yb - ht;
  c.fillStyle = col; c.beginPath();
  c.moveTo(x - wd * 0.95, yb + 2); c.quadraticCurveTo(x - wd * 0.5, yb - wd * 0.3, x - wd * 0.5, yb - wd * 1.2);
  c.lineTo(tx - wd * 0.24, top + wd * 0.5); c.lineTo(tx - wd * 0.1, top - wd * 0.9 * r()); c.lineTo(tx + wd * 0.02, top + wd * 0.6);
  c.lineTo(tx + wd * 0.16, top - wd * 0.5 * r()); c.lineTo(tx + wd * 0.26, top + wd * 0.7);
  c.lineTo(x + wd * 0.5, yb - wd * 1.2); c.quadraticCurveTo(x + wd * 0.5, yb - wd * 0.3, x + wd * 1.0, yb + 2); c.closePath(); c.fill();
  c.strokeStyle = col; c.lineCap = 'round';
  var n = 2 + Math.floor(r() * 3);
  for (var k = 0; k < n; k++) {
    var t = 0.3 + 0.6 * r(), px = lerp(x, tx, t), py = yb - ht * t, sd = r() < 0.5 ? -1 : 1, bw = wd * (0.18 + 0.16 * r());
    var ex = px + sd * wd * (1.4 + 2.5 * r()), ey = py - wd * (0.8 + 2.2 * r());
    c.lineWidth = bw; c.beginPath(); c.moveTo(px, py); c.lineTo(ex, ey); c.stroke();
    if (r() < 0.5) { c.lineWidth = bw * 0.5; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + sd * wd * 0.9, ey - wd * 1.2 * r()); c.stroke(); }
  }
  return tx;
}
function reeds(c, x, yb, ht, col, colHead, r, n, S) {
  c.strokeStyle = col; c.lineWidth = 1.1 * S; c.lineCap = 'round'; c.beginPath();
  var heads = [];
  for (var k = 0; k < n; k++) {
    var bx = x + (r() - 0.5) * ht * 0.55, hh = ht * (0.45 + 0.55 * r()), lean = (r() - 0.5) * ht * 0.4;
    c.moveTo(bx, yb + 1); c.quadraticCurveTo(bx + lean * 0.2, yb - hh * 0.6, bx + lean, yb - hh);
    if (r() < 0.3) heads.push(bx + lean * 0.92, yb - hh * 0.88);
  }
  c.stroke();
  if (heads.length) { c.fillStyle = colHead || col; c.beginPath(); for (k = 0; k < heads.length; k += 2) { c.moveTo(heads[k] + 1.8 * S, heads[k + 1]); c.ellipse(heads[k], heads[k + 1], 1.8 * S, ht * 0.07, 0, 0, TAU); } c.fill(); }
}
function tuft(c, x, yb, ht, col, r, n) {
  c.fillStyle = col; c.beginPath();
  for (var k = 0; k < n; k++) {
    var bx = x + (r() - 0.5) * ht * 0.7, bw = ht * (0.04 + 0.05 * r()), hh = ht * (0.45 + 0.55 * r()), lean = (r() - 0.5) * ht * 0.8;
    c.moveTo(bx - bw, yb + 1); c.quadraticCurveTo(bx - bw * 0.2 + lean * 0.35, yb - hh * 0.6, bx + lean, yb - hh);
    c.quadraticCurveTo(bx + bw * 0.2 + lean * 0.35, yb - hh * 0.6, bx + bw, yb + 1); c.closePath();
  }
  c.fill();
}
function rock(c, x, yb, wd, ht, col, colL, r) {
  var n = 7, pts = [];
  for (var k = 0; k <= n; k++) { var a = PI + k / n * PI, rr = 0.78 + 0.3 * r(); pts.push(x + Math.cos(a) * wd * 0.5 * rr, yb + Math.sin(a) * ht * rr); }
  c.fillStyle = col; c.beginPath(); c.moveTo(x - wd * 0.52, yb + 1);
  for (k = 0; k < pts.length; k += 2) c.lineTo(pts[k], pts[k + 1]);
  c.lineTo(x + wd * 0.52, yb + 1); c.closePath(); c.fill();
  if (colL) { c.fillStyle = colL; c.beginPath(); c.moveTo(pts[2], pts[3]); c.lineTo(pts[4], pts[5]); c.lineTo(pts[6], pts[7]); c.lineTo(pts[8], pts[9]); c.lineTo(x - wd * 0.02, yb - ht * 0.45); c.lineTo(x - wd * 0.3, yb - ht * 0.25); c.closePath(); c.fill(); }
}
function block(c, x, yb, wd, ht, d, cf, ct, cs) {
  c.fillStyle = cf; c.fillRect(x, yb - ht, wd, ht);
  c.fillStyle = ct; poly(c, [x, yb - ht, x + d, yb - ht - d * 0.55, x + wd + d, yb - ht - d * 0.55, x + wd, yb - ht]); c.fill();
  c.fillStyle = cs; poly(c, [x + wd, yb - ht, x + wd + d, yb - ht - d * 0.55, x + wd + d, yb - d * 0.55, x + wd, yb]); c.fill();
}
function fence(c, x0, x1, yb, ht, col, r, S, broken) {
  c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'butt';
  var step = ht * 1.5, posts = [];
  for (var x = x0; x <= x1; x += step * (0.85 + 0.3 * r())) { var tilt = (r() - 0.5) * ht * 0.25, ph = ht * (0.95 + 0.15 * r()); posts.push([x, tilt, ph]); c.lineWidth = 2.4 * S; c.beginPath(); c.moveTo(x, yb + 1); c.lineTo(x + tilt, yb - ph); c.stroke(); }
  c.lineWidth = 1.6 * S;
  for (var k = 0; k < posts.length - 1; k++) {
    if (broken && r() < 0.25) continue;
    var a = posts[k], b = posts[k + 1];
    c.beginPath(); c.moveTo(a[0] + a[1] * 0.8, yb - a[2] * 0.8); c.lineTo(b[0] + b[1] * 0.8, yb - b[2] * 0.8);
    c.moveTo(a[0] + a[1] * 0.4, yb - a[2] * 0.4); c.lineTo(b[0] + b[1] * 0.4, yb - b[2] * 0.4 + (broken && r() < 0.3 ? ht * 0.3 : 0)); c.stroke();
  }
}
function hut(e, x, yb, s, depth, r) {
  var c = e.ctx, g = e.g;
  c.fillStyle = g.C('#6e655a', depth); c.fillRect(x - s * 0.6, yb - s * 0.6, s * 1.2, s * 0.6 + 1);
  c.fillStyle = g.C('#4e443c', depth, 0.8); poly(c, [x - s * 0.8, yb - s * 0.55, x, yb - s * 1.15, x + s * 0.8, yb - s * 0.55]); c.fill();
  if (depth !== 'far1') window_(e, x - s * 0.15, yb - s * 0.42, s * 0.22, s * 0.2, '#2a2622');
}

/* ---------------- tile environment helpers ---------------- */
function each(e, tag, fn) { for (var j = e.i - 1; j <= e.i + 1; j++) fn(rngFor(e.tk, e.layer + tag, j), (j - e.i) * e.TW, j === e.i); }
function ridge(e, o) {
  var c = e.ctx, h = e.h, st = Math.max(2, Math.round(3 * e.S)), bot = o.bottom != null ? o.bottom : e.y1 + 2, sb = e.seedBase + o.seed * 7919;
  var f = function (x) {
    var n = fbm(sb, (e.x0 + x) / h * o.freq, o.oct || 3);
    if (o.sharp) { n = 1 - Math.abs(n * 2 - 1); n = n * n * 0.9 + 0.05; }
    if (o.step) n = Math.round(n / o.step) * o.step;
    return (o.base - o.amp * (n - 0.5) * 2) * h;
  };
  var x;
  c.beginPath(); c.moveTo(-st, bot); for (x = -st; x <= e.TW + st; x += st) c.lineTo(x, f(x)); c.lineTo(e.TW + st, bot); c.closePath();
  var top = (o.base - o.amp) * h, gr = c.createLinearGradient(0, top, 0, bot);
  gr.addColorStop(0, css(o.col)); gr.addColorStop(1, css(o.col2 || mix(o.col, e.g.haze, 0.3)));
  c.fillStyle = gr; c.fill();
  if (o.clip) { c.save(); c.clip(); o.clip(f); c.restore(); }
  if (o.rim !== 0) {
    c.beginPath(); for (x = -st; x <= e.TW + st; x += st) { var y = f(x) + 0.7 * e.S; if (x === -st) c.moveTo(x, y); else c.lineTo(x, y); }
    c.strokeStyle = css(e.g.rim, (o.rim || 0.2) * (e.g.snow ? 2.6 : 1)); c.lineWidth = (e.g.snow ? 2.6 : 1.3) * e.S; c.stroke();
  }
  return f;
}
function water(e, x0, x1, y0, y1, o) {
  o = o || {};
  var c = e.ctx, g = e.g, gr = c.createLinearGradient(0, y0, 0, y1);
  var refl = mix(g.hor, g.top, 0.25), deep = g.R(o.deep || '#2f4a55', o.depth || 'mid');
  gr.addColorStop(0, css(mix(refl, deep, 0.35))); gr.addColorStop(0.5, css(mix(refl, deep, 0.6))); gr.addColorStop(1, css(deep));
  c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  var r = rngFor(e.tk, e.layer + 'wst', e.i), n = Math.round((x1 - x0) * (y1 - y0) / (e.h * e.h) * 220);
  c.fillStyle = css(mix(refl, [255, 255, 255], 0.25), 0.22); c.beginPath();
  for (var k = 0; k < n; k++) { var y = y0 + Math.pow(r(), 0.8) * (y1 - y0), x = x0 + r() * (x1 - x0), ln = (8 + 30 * r()) * e.S * (0.5 + (y - y0) / (y1 - y0 + 1)); c.rect(x, y, ln, Math.max(0.8, 0.9 * e.S)); }
  c.fill();
  if (o.own !== false) e.anim.push({ t: 'shim', x: x0, x1: x1, y0: y0, y1: y1, col: css(mix(refl, [255, 255, 255], 0.55), 1), a: 0.35 * (1 - g.over * 0.4) });
  return refl;
}

function groundBand(e, top, bot, o) {
  o = o || {};
  var c = e.ctx, g = e.g, h = e.h, TW = e.TW, S = e.S, gt = e.gt, st = Math.max(2, Math.round(4 * S)), x;
  var sb = e.seedBase + 77;
  var edge = function (x) { return gt + (fbm(sb, (e.x0 + x) / h * 2.2, 3) - 0.5) * 0.016 * h; };
  c.beginPath(); c.moveTo(-st, h + 2); for (x = -st; x <= TW + st; x += st) c.lineTo(x, edge(x)); c.lineTo(TW + st, h + 2); c.closePath();
  var gr = c.createLinearGradient(0, gt - 0.01 * h, 0, h);
  gr.addColorStop(0, g.C(top, 'ground', 0.85)); gr.addColorStop(0.5, g.C(mix(top, bot, 0.55), 'ground', 0.7)); gr.addColorStop(1, g.C(bot, 'ground', 0.5));
  c.fillStyle = gr; c.fill();
  var r = rngFor(e.tk, 'gtex', e.i), n = Math.round(TW / h * (o.tex || 170));
  var pl = new Path2D(), pd = new Path2D();
  for (var k = 0; k < n; k++) {
    var t = Math.pow(r(), 1.3), y = gt + 0.01 * h + t * (h - gt), xx = r() * TW, ln = (3 + 10 * r()) * S * (0.6 + t), th = Math.max(1, S * (0.8 + 1.2 * t));
    (r() < 0.45 ? pl : pd).rect(xx, y, ln, th);
  }
  c.fillStyle = g.C(o.texL || mix(top, '#ffffff', 0.15), 'ground', 0.95, 0.22); c.fill(pl);
  c.fillStyle = g.C(o.texD || mix(bot, '#000000', 0.2), 'ground', 0.4, 0.3); c.fill(pd);
  c.beginPath(); for (x = -st; x <= TW + st; x += st) { var yy = edge(x) + 0.8 * S; if (x === -st) c.moveTo(x, yy); else c.lineTo(x, yy); }
  c.strokeStyle = css(g.rim, g.snow ? 0.5 : 0.2); c.lineWidth = 1.5 * S; c.stroke();
  if (o.fringe) { var rf = rngFor(e.tk, 'gfr', e.i); var fc = g.C(o.fringe, 'ground', 0.6); for (k = 0; k < TW / (14 * S); k++) { var fx = rf() * TW; tuft(c, fx, edge(fx) + 2 * S, (5 + 7 * rf()) * S, fc, rf, 4); } }
  return edge;
}

/* ---------------- terrains ---------------- */
var TER = {};

TER.marsh = {
  farTop: 0.5, midTop: 0.4,
  name: 'The salt marsh', blurb: 'Flat brackish pools, reed beds and drowned trees under a wide pale sky.',
  skyTint: '#b9c6b6', skyAmt: 0.18, hazeTint: '#bac7bf', hazeAmt: 0.25, foreKinds: ['reed', 'reed', 'grass'], groundBot: '#2d2f24',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    var f1 = ridge(e, { seed: 1, base: 0.62, amp: 0.016, freq: 0.6, col: g.R('#95a49c', 'far1', 0.5) });
    each(e, 'a', function (r, dx) { for (var k = 0; k < 6; k++) { var x = dx + r() * e.TW, y = f1(x) + 1; if (r() < 0.55) roundTree(c, x, y, h * (0.02 + 0.02 * r()), g.C('#87958d', 'far1', 0.3), null, r); else deadTree(c, x, y, h * (0.035 + 0.03 * r()), g.C('#7f8c86', 'far1'), r, 1.0 * e.S, 3); } });
    var f2 = ridge(e, { seed: 2, base: 0.69, amp: 0.012, freq: 1.1, col: g.R('#71806e', 'far2', 0.5) });
    each(e, 'b', function (r, dx) {
      for (var k = 0; k < 4; k++) { var x = dx + r() * e.TW; deadTree(c, x, f2(x) + 1, h * (0.05 + 0.05 * r()), g.C('#5c6a5c', 'far2'), r, 1.4 * e.S, 4); }
      if (r() < 0.8) { var hx = dx + r() * e.TW; hut(e, hx, f2(hx) + 1, h * 0.03, 'far2', r); }
    });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    water(e, -2, TW + 2, 0.705 * h, e.gt + 0.06 * h, { deep: '#3e5450' });
    each(e, 'i', function (r, dx) {
      var n = 3;
      for (var k = 0; k < n; k++) {
        var x = dx + (k + r()) / n * TW, y = (0.72 + 0.08 * r()) * h, wdt = h * (0.12 + 0.18 * r()), ht = h * 0.012;
        c.fillStyle = g.C('#33402f', 'mid', 0.3, 0.35); ell(c, x, y + ht * 1.6, wdt * 0.55, ht * 1.2); c.fill();
        c.fillStyle = g.C('#55613f', 'mid', 0.7); ell(c, x, y, wdt * 0.5, ht); c.fill();
        var rc = g.C('#5b6744', 'mid', 0.5);
        for (var q = 0; q < 4; q++) reeds(c, x + (r() - 0.5) * wdt * 0.8, y, h * (0.03 + 0.04 * r()), rc, g.C('#5b4632', 'mid'), r, 10, S);
        if (r() < 0.55) { var tc = g.C('#3a3933', 'mid'); deadTree(c, x + (r() - 0.5) * wdt * 0.4, y, h * (0.16 + 0.14 * r()), tc, r, h * 0.012, 4); }
      }
      for (k = 0; k < 4; k++) { var px = dx + r() * TW, py = (0.74 + 0.07 * r()) * h, ph = h * (0.02 + 0.03 * r()); c.fillStyle = g.C('#3b3a33', 'mid'); c.fillRect(px, py - ph, 2.2 * S, ph); c.fillStyle = g.C('#3b3a33', 'mid', 0, 0.25); c.fillRect(px, py, 2.2 * S, ph * 0.7); }
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    groundBand(e, '#727659', '#2e3025', { fringe: '#626b47' });
    each(e, 's', function (r, dx) {
      for (var k = 0; k < 6; k++) { c.fillStyle = g.C('#d6d4c0', 'ground', 0, 0.22); ell(c, dx + r() * e.TW, e.gt + (0.02 + 0.08 * r()) * h, h * (0.04 + 0.08 * r()), h * (0.004 + 0.004 * r())); c.fill(); }
      for (k = 0; k < 2; k++) {
        var x = dx + (k + 0.15 + 0.7 * r()) / 2 * e.TW, y = e.gt + (0.035 + 0.04 * r()) * h, rx = h * (0.12 + 0.12 * r()), ry = h * (0.012 + 0.008 * r());
        c.fillStyle = g.C('#3a3a2c', 'ground'); ell(c, x, y + 1.5 * S, rx * 1.04, ry * 1.3); c.fill();
        c.save(); ell(c, x, y, rx, ry); c.clip(); water(e, x - rx, x + rx, y - ry, y + ry, { deep: '#2c3b38', depth: 'ground', own: false }); c.restore();
        tuft(c, x - rx * 0.9, y + ry * 0.3, h * 0.03, g.C('#4f5a3a', 'ground'), r, 6); tuft(c, x + rx * 0.85, y, h * 0.025, g.C('#4f5a3a', 'ground'), r, 5);
      }
    });
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'r', function (r, dx) {
      var col = g.C('#5e6a45', 'props', 0.4), hc = g.C('#5a4430', 'props');
      for (var k = 0; k < 5; k++) { var x = dx + r() * e.TW; reeds(c, x, e.gt + (0.008 + 0.012 * r()) * h, h * (0.06 + 0.07 * r()), col, hc, r, 16, S); }
      if (r() < 0.6) { var px = dx + r() * e.TW, py = e.gt + 0.02 * h; c.save(); c.translate(px, py); c.rotate((r() - 0.5) * 0.4); c.fillStyle = g.C('#4a4236', 'props'); c.fillRect(-2 * S, -h * 0.08, 4 * S, h * 0.08); c.restore(); }
    });
  }
};

TER.mill = {
  farTop: 0.4, midTop: 0.3,
  name: 'The old mill', blurb: 'Rolling farmland, patchwork fields and a windmill turning on the hill.',
  foreKinds: ['wheat', 'grass', 'grass'], groundBot: '#3a3c24',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    ridge(e, { seed: 1, base: 0.56, amp: 0.06, freq: 0.5, col: g.R('#93a9c0', 'far1', 0.6) });
    var fields = ['#b9b468', '#8cab5e', '#a78d5d', '#c9b86c', '#7d9b55'];
    var f2 = ridge(e, { seed: 2, base: 0.665, amp: 0.045, freq: 0.8, col: g.R('#8aa465', 'far2', 0.7), clip: function () {
      for (var k = Math.floor(e.x0 / (0.11 * h)) - 3; (k * 0.11 * h - e.x0) < e.TW + 0.2 * h; k++) {
        var x = k * 0.11 * h - e.x0, cc = fields[Math.floor(hr(k, 5) * fields.length)];
        c.fillStyle = g.C(cc, 'far2', 0.9); poly(c, [x, e.y1, x + 0.11 * h + 0.06 * h, e.y1, x + 0.11 * h + 0.16 * h, 0.5 * h, x + 0.1 * h, 0.5 * h]); c.fill();
        c.strokeStyle = g.C('#4f6b3c', 'far2', 0.2, 0.7); c.lineWidth = 2 * e.S; c.beginPath(); c.moveTo(x, e.y1); c.lineTo(x + 0.1 * h, 0.5 * h); c.stroke();
      }
    } });
    each(e, 'w', function (r, dx) { if (r() < 0.7) { var x = dx + r() * e.TW, y = f2(x) + 1, s = h * 0.04, cc = g.C('#7d8c80', 'far2'); c.fillStyle = cc; poly(c, [x - s * 0.18, y, x - s * 0.1, y - s, x + s * 0.1, y - s, x + s * 0.18, y]); c.fill(); c.strokeStyle = cc; c.lineWidth = e.S; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 1.4); c.lineTo(x + s * 0.5, y - s * 0.6); c.moveTo(x + s * 0.5, y - s * 1.4); c.lineTo(x - s * 0.5, y - s * 0.6); c.stroke(); } });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var f = ridge(e, { seed: 3, base: 0.775, amp: 0.035, freq: 0.9, col: g.R('#6f8f4b', 'mid', 0.8), rim: 0.25 });
    each(e, 't', function (r, dx, own) {
      for (var k = 0; k < 5; k++) { var x = dx + r() * TW; roundTree(c, x, f(x) + 2, h * (0.07 + 0.06 * r()), g.C('#4b6a36', 'mid', 0.4), g.C('#6a8a48', 'mid', 0.6), r); }
      for (k = 0; k < 3; k++) { var hx = dx + r() * TW, hy = f(hx) + 2, hs = h * (0.025 + 0.01 * r()); c.fillStyle = g.C('#c3a14e', 'mid', 0.7); c.beginPath(); c.moveTo(hx - hs, hy); c.quadraticCurveTo(hx - hs, hy - hs * 1.5, hx, hy - hs * 1.6); c.quadraticCurveTo(hx + hs, hy - hs * 1.5, hx + hs, hy); c.fill(); c.fillStyle = g.C('#8f7438', 'mid', 0.3, 0.6); c.fillRect(hx - hs, hy - hs * 0.4, hs * 2, hs * 0.15); }
      var wx = dx + (0.3 + 0.4 * r()) * TW, wy = f(wx) + 3 * S, s = h;
      // second building: barn or watermill
      var bx = wx + (r() < 0.5 ? -1 : 1) * (0.2 + 0.15 * r()) * h, by = f(bx) + 3 * S, water_ = (e.i + (dx / TW)) % 2 !== 0;
      if (!water_) {
        var bw = h * 0.11, bh = h * 0.06;
        c.fillStyle = g.C('#8c3d2c', 'mid', 0.2); c.fillRect(bx - bw / 2, by - bh, bw, bh);
        c.fillStyle = g.C('#5a3a2c', 'mid', 0.9); poly(c, [bx - bw * 0.58, by - bh, bx - bw * 0.3, by - bh * 1.75, bx + bw * 0.3, by - bh * 1.75, bx + bw * 0.58, by - bh]); c.fill();
        c.strokeStyle = g.C('#d8c7a8', 'mid', 0, 0.7); c.lineWidth = 1.2 * S; c.strokeRect(bx - bw * 0.15, by - bh * 0.75, bw * 0.3, bh * 0.75); c.beginPath(); c.moveTo(bx - bw * 0.15, by - bh * 0.75); c.lineTo(bx + bw * 0.15, by); c.moveTo(bx + bw * 0.15, by - bh * 0.75); c.lineTo(bx - bw * 0.15, by); c.stroke();
        window_(e, bx + bw * 0.28, by - bh * 0.7, bw * 0.1, bh * 0.22);
      } else {
        var mw = h * 0.08, mh = h * 0.065;
        c.fillStyle = g.C('#3f5f68', 'mid'); c.fillRect(bx - mw, by - 0.004 * h, mw * 2.6, 0.012 * h);
        c.fillStyle = g.C('#cbb894', 'mid', 0.2); c.fillRect(bx - mw / 2, by - mh, mw, mh);
        c.fillStyle = g.C('#6e4834', 'mid', 0.9); poly(c, [bx - mw * 0.62, by - mh, bx, by - mh * 1.7, bx + mw * 0.62, by - mh]); c.fill();
        window_(e, bx - mw * 0.2, by - mh * 0.7, mw * 0.18, mh * 0.25);
        if (own) e.anim.push({ t: 'wheel', x: bx + mw * 0.75, y: by - mh * 0.3, r: h * 0.042, col: g.C('#4c3626', 'mid'), sp: 1 });
        else { c.strokeStyle = g.C('#4c3626', 'mid'); c.lineWidth = 2 * S; c.beginPath(); c.arc(bx + mw * 0.75, by - mh * 0.3, h * 0.042, 0, TAU); c.stroke(); }
      }
      // windmill
      var H = 0.2 * s, bw2 = 0.075 * s, tw = 0.048 * s, topY = wy - H;
      var gr = c.createLinearGradient(wx - bw2 / 2, 0, wx + bw2 / 2, 0);
      gr.addColorStop(0, g.C('#e2d7c1', 'mid', 0.2)); gr.addColorStop(0.6, g.C('#c9bea8', 'mid', 0.2)); gr.addColorStop(1, g.C('#958b78', 'mid', 0.2));
      c.fillStyle = gr; poly(c, [wx - bw2 / 2, wy, wx - tw / 2, topY, wx + tw / 2, topY, wx + bw2 / 2, wy]); c.fill();
      c.fillStyle = g.C('#6a4532', 'mid', 0.9); c.beginPath(); c.moveTo(wx - tw * 0.62, topY + 1); c.quadraticCurveTo(wx - tw * 0.5, topY - 0.05 * s, wx, topY - 0.055 * s); c.quadraticCurveTo(wx + tw * 0.5, topY - 0.05 * s, wx + tw * 0.62, topY + 1); c.fill();
      c.fillStyle = g.C('#3a2a20', 'mid'); c.beginPath(); c.moveTo(wx - 0.011 * s, wy); c.lineTo(wx - 0.011 * s, wy - 0.025 * s); c.arc(wx, wy - 0.025 * s, 0.011 * s, PI, 0); c.lineTo(wx + 0.011 * s, wy); c.fill();
      window_(e, wx - 0.006 * s, topY + H * 0.35, 0.012 * s, 0.016 * s);
      window_(e, wx - 0.005 * s, topY + H * 0.12, 0.01 * s, 0.013 * s);
      var hub = { t: 'sails', x: wx, y: topY - 0.012 * s, r: 0.15 * s, col: g.C('#ece2ce', 'mid', 0, 0.92), cold: g.C('#4e3a2c', 'mid'), sp: 0.7 + 0.5 * r(), ph: r() * TAU };
      if (own) e.anim.push(hub);
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    groundBand(e, '#7f8f4a', '#3a3c24', { fringe: '#6e7e3c' });
    var y0 = e.gt + 0.03 * h, y1 = e.gy + 0.03 * h;
    var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, g.C('#957b54', 'ground', 0.8)); gr.addColorStop(1, g.C('#6a553a', 'ground', 0.6));
    c.fillStyle = gr; c.beginPath(); c.moveTo(-2, y0); for (var x = 0; x <= TW + 8; x += 8) c.lineTo(x, y0 + Math.sin((e.x0 + x) / h * 9) * 1.5 * S); c.lineTo(TW + 2, y1); c.lineTo(-2, y1); c.fill();
    c.strokeStyle = g.C('#4e3e2a', 'ground', 0, 0.5); c.lineWidth = 2 * S; c.beginPath(); c.moveTo(-2, y0 + (y1 - y0) * 0.35); c.lineTo(TW + 2, y0 + (y1 - y0) * 0.35); c.moveTo(-2, y0 + (y1 - y0) * 0.75); c.lineTo(TW + 2, y0 + (y1 - y0) * 0.75); c.stroke();
    var r = rngFor(e.tk, 'stb', e.i); c.strokeStyle = g.C('#a49a54', 'ground', 0.5, 0.5); c.lineWidth = S; c.beginPath();
    for (var k = 0; k < TW / (5 * S); k++) { var sx = r() * TW, sy = e.gt + (0.006 + 0.02 * r()) * h; c.moveTo(sx, sy); c.lineTo(sx + (r() - 0.5) * 2 * S, sy - (3 + 4 * r()) * S); }
    c.stroke();
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'p', function (r, dx) {
      var fx = dx + r() * e.TW * 0.6; fence(c, fx, fx + h * (0.25 + 0.3 * r()), e.gt + 0.02 * h, h * 0.045, g.C('#5a4430', 'props', 0.5), r, S, true);
      for (var k = 0; k < 3; k++) {
        var x = dx + r() * e.TW, y = e.gt + (0.02 + 0.006 * r()) * h, s = h * (0.035 + 0.01 * r());
        c.fillStyle = g.C('#c2a24e', 'props', 0.6); poly(c, [x - s * 0.45, y + 1, x - s * 0.15, y - s * 0.6, x - s * 0.35, y - s, x, y - s * 0.75, x + s * 0.35, y - s, x + s * 0.15, y - s * 0.6, x + s * 0.45, y + 1]); c.fill();
        c.fillStyle = g.C('#7b6230', 'props', 0.2); c.fillRect(x - s * 0.2, y - s * 0.62, s * 0.4, s * 0.08);
      }
    });
  }
};

TER.road = {
  farTop: 0.3, midTop: 0.5,
  name: 'The north road', blurb: 'Rolling hills under far mountains, a road with fences and a waymarker.',
  foreKinds: ['grass', 'grass', 'rock'], groundBot: '#36422a',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    ridge(e, { seed: 1, base: 0.5, amp: 0.13, freq: 0.55, sharp: true, col: g.R('#8fa3c6', 'far1', 0.85), col2: mix(g.R('#8fa3c6', 'far1'), g.haze, 0.5), rim: 0.35 });
    var f2 = ridge(e, { seed: 2, base: 0.635, amp: 0.06, freq: 1.0, col: g.R('#7e9a8a', 'far2', 0.7) });
    var pc = g.C('#63806f', 'far2', 0.4);
    each(e, 'p', function (r, dx) { for (var k = 0; k < 26; k++) { var x = dx + r() * e.TW; pine(c, x, f2(x) + 3 * e.S, h * (0.02 + 0.025 * r()), pc); } });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var a = ridge(e, { seed: 3, base: 0.705, amp: 0.06, freq: 1.5, col: g.R('#7b9a5c', 'mid', 0.8), col2: g.R('#6b8a4f', 'mid', 0.6), rim: 0.28 });
    var st = 4 * S, x, rc = g.C('#c7b18a', 'mid', 0.5);
    c.strokeStyle = rc; c.lineWidth = 3.2 * S; c.lineCap = 'round'; c.beginPath();
    var roadY = function (x) { var wx = (e.x0 + x) / h; return a(x) + (0.012 + 0.03 * (0.5 + 0.5 * Math.sin(wx * 2.1))) * h; };
    for (x = -st; x <= TW + st; x += st) { if (x === -st) c.moveTo(x, roadY(x)); else c.lineTo(x, roadY(x)); }
    c.stroke();
    c.strokeStyle = g.C('#4e3c2c', 'mid'); c.lineWidth = 1.2 * S; c.beginPath();
    for (x = 0; x <= TW; x += 9 * S) { var wx = (e.x0 + x) / h; if (Math.sin(wx * 0.7) > 0.2) { var y = roadY(x) - 2.5 * S; c.moveTo(x, y); c.lineTo(x, y - 4 * S); } }
    c.stroke();
    var b = ridge(e, { seed: 4, base: 0.785, amp: 0.035, freq: 2.0, col: g.R('#6a8c4c', 'mid', 0.8), col2: g.R('#5c7c43', 'mid', 0.6), rim: 0.25 });
    each(e, 't', function (r, dx) {
      for (var k = 0; k < 7; k++) { var tx = dx + r() * TW, onA = r() < 0.5, ty = (onA ? a(tx) : b(tx)) + 3 * S, ht = h * (onA ? 0.05 + 0.04 * r() : 0.08 + 0.06 * r()); if (r() < 0.5) pine(c, tx, ty, ht * 1.2, g.C('#3f6040', 'mid', 0.6)); else roundTree(c, tx, ty, ht, g.C('#4a6b3a', 'mid', 0.4), g.C('#6a8b4b', 'mid', 0.6), r); }
      if (r() < 0.7) { var fx = dx + r() * TW, fy = a(fx) + h * 0.02; c.fillStyle = g.C('#d4c7ad', 'mid'); c.fillRect(fx - h * 0.02, fy - h * 0.025, h * 0.04, h * 0.025); c.fillStyle = g.C('#6b4436', 'mid', 0.9); poly(c, [fx - h * 0.026, fy - h * 0.025, fx, fy - h * 0.045, fx + h * 0.026, fy - h * 0.025]); c.fill(); window_(e, fx - h * 0.006, fy - h * 0.018, h * 0.008, h * 0.008); }
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW, x;
    groundBand(e, '#7a9450', '#34402a', { fringe: '#6a8442' });
    var y0 = e.gt + 0.028 * h, y1 = Math.min(h - 0.01 * h, e.gy + 0.035 * h), st = 6 * S;
    var topE = function (x) { return y0 + (fbm(e.seedBase + 9, (e.x0 + x) / h * 5, 2) - 0.5) * 0.012 * h; };
    var botE = function (x) { return y1 + (fbm(e.seedBase + 19, (e.x0 + x) / h * 5, 2) - 0.5) * 0.012 * h; };
    c.beginPath(); for (x = -st; x <= TW + st; x += st) { if (x === -st) c.moveTo(x, topE(x)); else c.lineTo(x, topE(x)); } for (x = TW + st; x >= -st; x -= st) c.lineTo(x, botE(x)); c.closePath();
    var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, g.C('#ad9268', 'ground', 0.85)); gr.addColorStop(1, g.C('#7a6246', 'ground', 0.7)); c.fillStyle = gr; c.fill();
    c.strokeStyle = g.C('#5a4632', 'ground', 0.3, 0.55); c.lineWidth = 2.2 * S; c.beginPath();
    c.moveTo(-2, lerp(y0, y1, 0.32)); c.lineTo(TW + 2, lerp(y0, y1, 0.32)); c.moveTo(-2, lerp(y0, y1, 0.7)); c.lineTo(TW + 2, lerp(y0, y1, 0.7)); c.stroke();
    var r = rngFor(e.tk, 'rs', e.i);
    for (var k = 0; k < TW / (22 * S); k++) { var sx = r() * TW, sy = lerp(y0, y1, r()); c.fillStyle = g.C('#c9b898', 'ground', 0.5, 0.6); ell(c, sx, sy, (1.5 + 2 * r()) * S, (1 + r()) * S); c.fill(); }
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'p', function (r, dx) {
      var yb = e.gt + 0.022 * h;
      var fx = dx + r() * e.TW * 0.5; fence(c, fx, fx + h * (0.35 + 0.35 * r()), yb, h * 0.05, g.C('#5d4633', 'props', 0.5), r, S, true);
      var mx = dx + (0.55 + 0.35 * r()) * e.TW, ms = h * 0.11;
      c.fillStyle = g.C('#8c8a80', 'props', 0.4); c.beginPath(); c.moveTo(mx - ms * 0.09, yb + 1); c.lineTo(mx - ms * 0.07, yb - ms * 0.62); c.quadraticCurveTo(mx, yb - ms * 0.72, mx + ms * 0.07, yb - ms * 0.62); c.lineTo(mx + ms * 0.09, yb + 1); c.fill();
      c.fillStyle = g.C('#b4b2a6', 'props', 0.4, 0.6); c.fillRect(mx - ms * 0.07, yb - ms * 0.6, ms * 0.03, ms * 0.6);
      c.fillStyle = g.C('#5c4430', 'props', 0.5); c.fillRect(mx - ms * 0.02, yb - ms * 1.0, ms * 0.04, ms * 0.42);
      c.fillStyle = g.C('#8a6a44', 'props', 0.6); poly(c, [mx, yb - ms * 0.98, mx + ms * 0.36, yb - ms * 0.98, mx + ms * 0.46, yb - ms * 0.9, mx + ms * 0.36, yb - ms * 0.82, mx, yb - ms * 0.82]); c.fill();
      poly(c, [mx, yb - ms * 0.78, mx - ms * 0.32, yb - ms * 0.78, mx - ms * 0.42, yb - ms * 0.7, mx - ms * 0.32, yb - ms * 0.62, mx, yb - ms * 0.62]); c.fill();
      c.strokeStyle = g.C('#3e2c1e', 'props', 0, 0.7); c.lineWidth = S; c.beginPath(); c.moveTo(mx + ms * 0.06, yb - ms * 0.9); c.lineTo(mx + ms * 0.3, yb - ms * 0.9); c.moveTo(mx - ms * 0.06, yb - ms * 0.7); c.lineTo(mx - ms * 0.28, yb - ms * 0.7); c.stroke();
      for (var k = 0; k < 3; k++) { var bx = dx + r() * e.TW; roundTree(c, bx, yb, h * (0.04 + 0.02 * r()), g.C('#4b6a37', 'props', 0.5), g.C('#66874a', 'props', 0.6), r); }
    });
  }
};

function chapelRuins(e, r, dx, wl) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
  var stone = g.R('#8c867a', 'mid', 0.3), dark = g.R('#5e5950', 'mid', 0.1), lite = g.R('#aaa395', 'mid', 0.6);
  var x0 = dx + (0.08 + 0.2 * r()) * TW, n = 3 + Math.floor(r() * 3), span = h * 0.075, pier = h * 0.02, spring = wl - h * 0.09;
  var wallTop = spring - h * 0.09, x = x0;
  c.fillStyle = css(stone); c.beginPath();
  var tops = [];
  for (var k = 0; k <= n; k++) { tops.push(wallTop - h * 0.05 * r() + (k === n ? h * 0.06 : 0)); }
  c.moveTo(x0, wl + 2); c.lineTo(x0, tops[0]);
  for (k = 0; k < n; k++) { var xa = x0 + k * (span + pier); c.lineTo(xa + (span + pier) * 0.5, tops[k] - h * 0.02 * r()); c.lineTo(xa + span + pier, tops[k + 1]); }
  var x1 = x0 + n * (span + pier) + pier; c.lineTo(x1, tops[n]); c.lineTo(x1, wl + 2); c.closePath();
  for (k = 0; k < n; k++) { var ax = x0 + pier + k * (span + pier); c.moveTo(ax, wl + 2); c.lineTo(ax, spring); c.quadraticCurveTo(ax, spring - span * 0.75, ax + span / 2, spring - span * 0.95); c.quadraticCurveTo(ax + span, spring - span * 0.75, ax + span, spring); c.lineTo(ax + span, wl + 2); c.closePath(); }
  c.fill('evenodd');
  c.strokeStyle = css(dark, 0.6); c.lineWidth = 1.2 * S;
  for (k = 0; k < n; k++) { ax = x0 + pier + k * (span + pier); c.beginPath(); c.moveTo(ax + span + 0.5 * S, wl); c.lineTo(ax + span + 0.5 * S, spring); c.quadraticCurveTo(ax + span, spring - span * 0.75, ax + span / 2, spring - span * 0.95); c.stroke(); }
  c.fillStyle = css(lite, 0.5); for (k = 0; k <= n; k++) c.fillRect(x0 + k * (span + pier), wallTop + h * 0.01, 1.5 * S, wl - wallTop);
  c.strokeStyle = css(dark, 0.25); c.lineWidth = S; c.beginPath();
  for (var yy = wallTop + h * 0.02; yy < spring; yy += h * 0.018) { c.moveTo(x0, yy); c.lineTo(x1, yy); } c.stroke();
  // gable with rose window
  if (r() < 0.6) {
    var gx = x1 + h * 0.03, gw = h * 0.14, gtp = wallTop - h * 0.12;
    c.fillStyle = css(stone); poly(c, [gx, wl + 2, gx, wallTop + h * 0.02, gx + gw * 0.5, gtp, gx + gw * 0.62, gtp + h * 0.03, gx + gw * 0.7, gtp + h * 0.05, gx + gw, wallTop + h * 0.05, gx + gw, wl + 2]); c.fill();
    c.fillStyle = css(dark); c.beginPath(); c.arc(gx + gw / 2, wallTop + h * 0.03, gw * 0.18, 0, TAU); c.fill();
    c.strokeStyle = css(stone); c.lineWidth = 1.4 * S; c.beginPath(); for (var q = 0; q < 6; q++) { var a = q / 6 * PI; c.moveTo(gx + gw / 2 - Math.cos(a) * gw * 0.18, wallTop + h * 0.03 - Math.sin(a) * gw * 0.18); c.lineTo(gx + gw / 2 + Math.cos(a) * gw * 0.18, wallTop + h * 0.03 + Math.sin(a) * gw * 0.18); } c.stroke();
    c.fillStyle = css(dark); c.beginPath(); c.moveTo(gx + gw * 0.38, wl + 2); c.lineTo(gx + gw * 0.38, wl - h * 0.05); c.quadraticCurveTo(gx + gw * 0.5, wl - h * 0.09, gx + gw * 0.62, wl - h * 0.05); c.lineTo(gx + gw * 0.62, wl + 2); c.fill();
    c.fillStyle = css(lite, 0.45); c.fillRect(gx, wallTop + h * 0.02, 1.5 * S, wl - wallTop);
  }
  // tilted bell tower
  var tx = dx + (0.7 + 0.2 * r()) * TW, tw = h * 0.06, th = h * 0.26, tilt = (r() < 0.5 ? -1 : 1) * (0.07 + 0.08 * r());
  c.save(); c.translate(tx, wl + h * 0.03); c.rotate(tilt);
  var gr = c.createLinearGradient(-tw / 2, 0, tw / 2, 0); gr.addColorStop(0, css(lite)); gr.addColorStop(0.5, css(stone)); gr.addColorStop(1, css(dark));
  c.fillStyle = gr; c.fillRect(-tw / 2, -th, tw, th);
  c.fillStyle = g.C('#4a4440', 'mid', 0.9); poly(c, [-tw * 0.62, -th, 0, -th - tw * 1.5, tw * 0.62, -th]); c.fill();
  c.fillStyle = css(dark); c.beginPath(); c.moveTo(-tw * 0.22, -th + tw * 0.9); c.lineTo(-tw * 0.22, -th + tw * 0.45); c.quadraticCurveTo(0, -th + tw * 0.15, tw * 0.22, -th + tw * 0.45); c.lineTo(tw * 0.22, -th + tw * 0.9); c.fill();
  c.fillStyle = g.C('#7a6a40', 'mid'); c.beginPath(); c.moveTo(-tw * 0.12, -th + tw * 0.8); c.quadraticCurveTo(0, -th + tw * 0.35, tw * 0.12, -th + tw * 0.8); c.fill();
  c.restore();
}
TER.chapel = {
  farTop: 0.42, midTop: 0.3,
  name: 'The sunken chapel', blurb: 'Gothic arches and a leaning bell tower half drowned in still black water.',
  skyTint: '#99a4b8', skyAmt: 0.14, foreKinds: ['rubble', 'grass', 'rock'], groundBot: '#2a2922',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    ridge(e, { seed: 1, base: 0.57, amp: 0.05, freq: 0.6, col: g.R('#919fb1', 'far1', 0.6) });
    var f2 = ridge(e, { seed: 2, base: 0.66, amp: 0.035, freq: 1.0, col: g.R('#79868f', 'far2', 0.6) });
    each(e, 's', function (r, dx) {
      var cc = g.C('#5f6b74', 'far2', 0.3);
      for (var k = 0; k < 5; k++) { var x = dx + r() * e.TW; deadTree(c, x, f2(x) + 1, h * (0.04 + 0.04 * r()), cc, r, 1.2 * e.S, 3); }
      if (r() < 0.75) { var x2 = dx + r() * e.TW, y2 = f2(x2) + 2, s = h * 0.1; c.fillStyle = cc; c.fillRect(x2 - s * 0.08, y2 - s * 0.7, s * 0.16, s * 0.7); poly(c, [x2 - s * 0.1, y2 - s * 0.7, x2 - s * 0.02, y2 - s * 1.05, x2 + s * 0.04, y2 - s * 0.9, x2 + s * 0.1, y2 - s * 0.7]); c.fill(); c.fillRect(x2 - s * 0.35, y2 - s * 0.3, s * 0.3, s * 0.3); }
    });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, TW = e.TW;
    var wl = 0.775 * h;
    ridge(e, { seed: 3, base: 0.735, amp: 0.012, freq: 1.5, col: g.R('#5d6a5c', 'mid', 0.6), rim: 0.15 });
    each(e, 'r', function (r, dx) { chapelRuins(e, r, dx, wl); });
    water(e, -2, TW + 2, wl, e.gt + 0.07 * h, { deep: '#26343a' });
    c.save(); c.beginPath(); c.rect(-2, wl, TW + 4, e.gt + 0.07 * h - wl); c.clip(); c.globalAlpha = 0.28; c.translate(0, wl * 2 + 2 * e.S); c.scale(1, -1);
    each(e, 'r', function (r, dx) { chapelRuins(e, r, dx, wl); }); c.restore();
    c.fillStyle = css(mix(g.hor, [255, 255, 255], 0.3), 0.35); c.fillRect(-2, wl, TW + 4, 1.2 * e.S);
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    groundBand(e, '#625e4b', '#2a2922', { fringe: '#555a40' });
    each(e, 'f', function (r, dx) {
      for (var k = 0; k < 7; k++) { var x = dx + r() * e.TW, y = e.gt + (0.02 + 0.09 * r()) * h, w = h * (0.03 + 0.03 * r()), hh = h * (0.007 + 0.006 * r()), sk = (r() - 0.5) * w * 0.4; c.fillStyle = g.C('#8a8575', 'ground', 0.5, 0.75); poly(c, [x, y, x + w, y + sk * 0.2, x + w - 2 * S, y + hh, x - 2 * S, y + hh - sk * 0.2]); c.fill(); c.fillStyle = g.C('#2e2c25', 'ground', 0, 0.5); c.fillRect(x - 2 * S, y + hh - 1, w, 1.4 * S); }
      for (k = 0; k < 2; k++) { var px = dx + r() * e.TW, py = e.gt + (0.04 + 0.05 * r()) * h, rx = h * (0.05 + 0.06 * r()), ry = h * 0.007; c.save(); ell(c, px, py, rx, ry); c.clip(); water(e, px - rx, px + rx, py - ry, py + ry, { deep: '#24302f', depth: 'ground', own: false }); c.restore(); }
    });
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'c', function (r, dx) {
      var yb = e.gt + 0.02 * h;
      for (var k = 0; k < 2; k++) {
        var x = dx + r() * e.TW, cw = h * 0.034, ch = h * (0.05 + 0.07 * r());
        var gr = c.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0); gr.addColorStop(0, g.C('#b0a998', 'props', 0.5)); gr.addColorStop(0.55, g.C('#8a8476', 'props', 0.5)); gr.addColorStop(1, g.C('#5e5a50', 'props', 0.5));
        c.fillStyle = g.C('#77726a', 'props', 0.4); c.fillRect(x - cw * 0.7, yb - h * 0.008, cw * 1.4, h * 0.008 + 1);
        c.fillStyle = gr; poly(c, [x - cw / 2, yb - h * 0.008, x - cw / 2, yb - ch, x - cw * 0.1, yb - ch - h * 0.01 * r(), x + cw * 0.2, yb - ch + h * 0.012, x + cw / 2, yb - ch + h * 0.004, x + cw / 2, yb - h * 0.008]); c.fill();
        c.strokeStyle = g.C('#4e4a42', 'props', 0, 0.4); c.lineWidth = S; c.beginPath(); c.moveTo(x - cw * 0.15, yb - h * 0.01); c.lineTo(x - cw * 0.15, yb - ch + h * 0.01); c.moveTo(x + cw * 0.18, yb - h * 0.01); c.lineTo(x + cw * 0.18, yb - ch + h * 0.015); c.stroke();
      }
      var lx = dx + r() * e.TW; block(c, lx, yb + h * 0.006, h * 0.05, h * 0.025, h * 0.015, g.C('#827d70', 'props', 0.5), g.C('#a8a292', 'props', 0.8), g.C('#5e5a50', 'props'));
      rock(c, dx + r() * e.TW, yb + h * 0.004, h * 0.04, h * 0.02, g.C('#6e6a60', 'props', 0.6), g.C('#8e897d', 'props', 0.8), r);
    });
  }
};

TER.quarry = {
  farTop: 0.36, midTop: 0.22,
  name: 'The quarry', blurb: 'Pale stepped cliffs of cut stone, a wooden crane and stacked blocks.',
  skyTint: '#e0cfb4', skyAmt: 0.1, foreKinds: ['rubble', 'rock', 'grass'], groundBot: '#4a4234',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    var strata = function () { c.strokeStyle = g.C('#e8dcc4', 'far1', 0, 0.25); c.lineWidth = e.S; c.beginPath(); for (var y = 0.4 * h; y < e.y1; y += 0.014 * h) { c.moveTo(0, y); c.lineTo(e.TW, y); } c.stroke(); };
    ridge(e, { seed: 1, base: 0.55, amp: 0.09, freq: 0.6, step: 0.16, col: g.R('#cfc0a6', 'far1', 0.5), clip: strata });
    ridge(e, { seed: 2, base: 0.645, amp: 0.06, freq: 1.0, step: 0.2, col: g.R('#b19d82', 'far2', 0.5) });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var face = g.R('#a99377', 'mid', 0.3), faceD = g.R('#7e6c56', 'mid', 0.2);
    var cut = function (f) {
      c.strokeStyle = css(faceD, 0.45); c.lineWidth = S; c.beginPath();
      var rh = 0.028 * h, row = 0;
      for (var y = 0.35 * h; y < e.y1; y += rh, row++) { c.moveTo(-2, y); c.lineTo(TW + 2, y); var sp = 0.06 * h, off = (row % 2) * sp * 0.5; for (var k = Math.floor((e.x0 - off) / sp) - 1; k * sp + off - e.x0 < TW + sp; k++) { var x = k * sp + off - e.x0; c.moveTo(x, y); c.lineTo(x, y + rh); } }
      c.stroke();
      var gr = c.createLinearGradient(0, 0.45 * h, 0, e.y1); gr.addColorStop(0, css(faceD, 0)); gr.addColorStop(1, css(faceD, 0.6)); c.fillStyle = gr; c.fillRect(-2, 0.45 * h, TW + 4, e.y1);
    };
    var benches = [[3, 0.53, 0.1, 1.0, '#c6b496'], [6, 0.63, 0.1, 1.5, '#ae987a'], [7, 0.73, 0.07, 2.1, '#98836a']], f;
    for (var bi = 0; bi < benches.length; bi++) {
      var B = benches[bi], fc = g.R(B[4], 'mid', 0.4);
      f = ridge(e, { seed: B[0], base: B[1], amp: B[2], freq: B[3], step: 0.25, oct: 2, col: mix(fc, [255, 250, 235], 0.06), col2: mix(fc, faceD, 0.55), clip: cut, rim: 0.55 });
      var st = 3 * S, prev = f(-st);
      for (var x = -st; x <= TW + st; x += st) {
        var y = f(x);
        if (y > prev + 2) { var sg = c.createLinearGradient(x - st, 0, x - st + 10 * S, 0); sg.addColorStop(0, css(faceD, 0.75)); sg.addColorStop(1, css(faceD, 0)); c.fillStyle = sg; c.fillRect(x - st, prev, 10 * S, e.y1 - prev); }
        else if (y < prev - 2) { c.fillStyle = css(faceD, 0.8); c.fillRect(x - 2.5 * S, y, 2.5 * S, prev - y); }
        prev = y;
      }
    }
    ridge(e, { seed: 4, base: 0.81, amp: 0.02, freq: 2, col: g.R('#9a8a70', 'mid', 0.6), rim: 0.3 });
    each(e, 'k', function (r, dx, own) {
      var cx = dx + (0.25 + 0.5 * r()) * TW, by = e.gt + 0.045 * h, mh = h * 0.34, wood = g.C('#5a3f2b', 'mid', 0.3), woodL = g.C('#7d5a3c', 'mid', 0.3);
      c.strokeStyle = wood; c.lineCap = 'round';
      c.lineWidth = 4 * S; c.beginPath(); c.moveTo(cx, by); c.lineTo(cx, by - mh); c.stroke();
      c.lineWidth = 2.4 * S; c.beginPath(); c.moveTo(cx - h * 0.05, by); c.lineTo(cx, by - mh * 0.6); c.lineTo(cx + h * 0.05, by); c.stroke();
      var ang = -0.55 - 0.3 * r(), bl = h * 0.24, bx = cx + Math.cos(ang) * bl, byy = by - mh * 0.75 + Math.sin(ang) * bl;
      c.lineWidth = 3 * S; c.beginPath(); c.moveTo(cx, by - mh * 0.75); c.lineTo(bx, byy); c.stroke();
      c.lineWidth = 1 * S; c.beginPath(); c.moveTo(cx, by - mh); c.lineTo(bx, byy); c.moveTo(bx, byy); var hangY = by - h * (0.08 + 0.06 * r()); c.lineTo(bx, hangY); c.stroke();
      block(c, bx - h * 0.025, hangY + h * 0.035, h * 0.05, h * 0.035, h * 0.012, g.C('#b8a68a', 'mid', 0.5), g.C('#d4c4a8', 'mid', 0.8), g.C('#8a7a62', 'mid'));
      var wr = h * 0.045, wx = cx - h * 0.075; c.strokeStyle = woodL; c.lineWidth = 2.4 * S; c.beginPath(); c.arc(wx, by - wr, wr, 0, TAU); c.stroke(); c.lineWidth = 1.2 * S; c.beginPath(); for (var q = 0; q < 8; q++) { var a = q / 8 * TAU; c.moveTo(wx, by - wr); c.lineTo(wx + Math.cos(a) * wr, by - wr + Math.sin(a) * wr); } c.stroke();
      c.strokeStyle = wood; c.lineWidth = 1.4 * S; c.beginPath(); for (q = 0; q < 2; q++) { var sx = dx + r() * TW, sy = f(sx); c.moveTo(sx, sy); c.lineTo(sx, sy + h * 0.12); c.moveTo(sx + 6 * S, sy); c.lineTo(sx + 6 * S, sy + h * 0.12); for (var yy = sy + 6 * S; yy < sy + h * 0.12; yy += 6 * S) { c.moveTo(sx, yy); c.lineTo(sx + 6 * S, yy); } } c.stroke();
      var hx = dx + r() * TW, hy = e.gt + 0.045 * h; c.fillStyle = g.C('#6a5040', 'mid', 0.2); c.fillRect(hx, hy - h * 0.04, h * 0.06, h * 0.04); c.fillStyle = g.C('#4a3a30', 'mid', 0.9); poly(c, [hx - h * 0.006, hy - h * 0.04, hx + h * 0.066, hy - h * 0.052, hx + h * 0.066, hy - h * 0.04]); c.fill(); window_(e, hx + h * 0.02, hy - h * 0.03, h * 0.012, h * 0.01);
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    groundBand(e, '#b8a888', '#4a4234', { tex: 220 });
    var r = rngFor(e.tk, 'ch', e.i);
    for (var k = 0; k < e.TW / (10 * S); k++) { var x = r() * e.TW, y = e.gt + (0.01 + 0.15 * Math.pow(r(), 1.2)) * h, s = (1.5 + 3 * r()) * S; c.fillStyle = g.C(r() < 0.5 ? '#d8ccb2' : '#6e624e', 'ground', 0.4, 0.7); poly(c, [x, y, x + s, y - s * 0.5, x + s * 1.5, y + s * 0.2, x + s * 0.4, y + s * 0.5]); c.fill(); }
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'b', function (r, dx) {
      var yb = e.gt + 0.025 * h;
      for (var k = 0; k < 2; k++) {
        var x = dx + r() * e.TW, bw = h * 0.055, bh = h * 0.032, d = h * 0.014, rows = 1 + Math.floor(r() * 2.5);
        for (var q = 0; q < rows; q++) for (var p = 0; p < rows - q + (q === 0 ? 1 : 0); p++) block(c, x + p * bw + q * bw * 0.5, yb - q * bh, bw - 1.5 * S, bh - 1.5 * S, d, g.C('#b3a184', 'props', 0.5), g.C('#d6c7aa', 'props', 0.9), g.C('#83735c', 'props', 0.3));
      }
      var cx = dx + r() * e.TW, cy = yb; c.fillStyle = g.C('#5f4532', 'props', 0.4); c.fillRect(cx - h * 0.04, cy - h * 0.035, h * 0.08, h * 0.022); c.strokeStyle = g.C('#3e2c1e', 'props'); c.lineWidth = 2 * S; c.beginPath(); c.arc(cx - h * 0.018, cy - h * 0.012, h * 0.012, 0, TAU); c.moveTo(cx + h * 0.04, cy - h * 0.03); c.lineTo(cx + h * 0.075, cy - h * 0.012); c.stroke();
      for (k = 0; k < 3; k++) rock(c, dx + r() * e.TW, yb + h * 0.006, h * (0.02 + 0.03 * r()), h * (0.012 + 0.012 * r()), g.C('#8e7f68', 'props', 0.5), g.C('#c0b196', 'props', 0.8), r);
    });
  }
};

function fortTower(e, x, wd, top, base, round, roof, r, own) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S;
  var stone = g.R('#8e897e', 'mid', 0.3), dark = g.R('#625d55', 'mid', 0.2), lite = g.R('#aca596', 'mid', 0.5);
  var gr = c.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0);
  if (round) { gr.addColorStop(0, css(mix(stone, lite, 0.4))); gr.addColorStop(0.3, css(lite)); gr.addColorStop(0.7, css(stone)); gr.addColorStop(1, css(dark)); }
  else { gr.addColorStop(0, css(stone)); gr.addColorStop(0.78, css(stone)); gr.addColorStop(0.8, css(dark)); gr.addColorStop(1, css(dark)); }
  c.fillStyle = gr; c.fillRect(x - wd / 2, top, wd, base - top);
  c.fillRect(x - wd / 2 - 0.006 * h, top - 0.012 * h, wd + 0.012 * h, 0.014 * h);
  c.strokeStyle = css(dark, 0.3); c.lineWidth = S; c.beginPath(); for (var y = top + 0.02 * h; y < base; y += 0.02 * h) { c.moveTo(x - wd / 2, y); c.lineTo(x + wd / 2, y); } c.stroke();
  if (roof) {
    c.fillStyle = g.C('#5b4238', 'mid', 0.9); poly(c, [x - wd / 2 - 0.01 * h, top - 0.01 * h, x, top - wd * 1.25, x + wd / 2 + 0.01 * h, top - 0.01 * h]); c.fill();
    c.fillStyle = g.C('#7a5a4c', 'mid', 0.9, 0.6); poly(c, [x - wd / 2 - 0.01 * h, top - 0.01 * h, x, top - wd * 1.25, x - wd * 0.1, top - 0.01 * h]); c.fill();
    c.strokeStyle = g.C('#3a3028', 'mid'); c.lineWidth = 1.2 * S; c.beginPath(); c.moveTo(x, top - wd * 1.25); c.lineTo(x, top - wd * 1.25 - 0.05 * h); c.stroke();
    c.fillStyle = g.C('#a8382c', 'mid'); poly(c, [x, top - wd * 1.25 - 0.05 * h, x + 0.045 * h, top - wd * 1.25 - 0.04 * h, x, top - wd * 1.25 - 0.03 * h]); c.fill();
  } else {
    var m = wd / 7; c.fillStyle = css(stone); c.beginPath(); for (var k = 0; k < 4; k++) c.rect(x - wd / 2 - 0.006 * h + k * 2 * m + m * 0.1, top - 0.012 * h - 0.022 * h, m * 1.1, 0.022 * h + 1); c.fill();
  }
  c.fillStyle = css(mix(dark, [20, 18, 16], 0.5));
  for (k = 0; k < 2; k++) { var sy = top + (0.08 + 0.09 * k) * h; c.fillRect(x - 1.2 * S + (k ? wd * 0.18 : -wd * 0.18), sy, 2.4 * S, 0.035 * h); }
  window_(e, x - 0.008 * h, top + 0.03 * h, 0.016 * h, 0.022 * h, '#26221e');
}
TER.fort = {
  farTop: 0.4, midTop: 0.28,
  name: 'The border fort', blurb: 'A long crenellated curtain wall with towers and banners on a grassy bank.',
  foreKinds: ['grass', 'rock', 'grass'], groundBot: '#332b22',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    ridge(e, { seed: 1, base: 0.55, amp: 0.07, freq: 0.6, sharp: true, col: g.R('#94a4b8', 'far1', 0.8), rim: 0.3 });
    var f2 = ridge(e, { seed: 2, base: 0.64, amp: 0.04, freq: 1.0, col: g.R('#7f8d90', 'far2', 0.6) });
    each(e, 't', function (r, dx) {
      var cc = g.C('#69777c', 'far2', 0.3), x = dx + r() * e.TW, y = f2(x) + 2, s = h * 0.07; c.fillStyle = cc; c.fillRect(x - s * 0.12, y - s, s * 0.24, s); c.fillRect(x - s * 0.16, y - s - s * 0.08, s * 0.32, s * 0.1); c.fillRect(x - s * 0.6, y - s * 0.4, s * 1.2, s * 0.4);
      for (var k = 0; k < 10; k++) { var px = dx + r() * e.TW; pine(c, px, f2(px) + 3, h * (0.02 + 0.02 * r()), cc); }
    });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var wt = 0.6 * h, wb = 0.86 * h;
    var stone = g.R('#8e897e', 'mid', 0.3), dark = g.R('#625d55', 'mid', 0.2), lite = g.R('#aca596', 'mid', 0.5);
    var gr = c.createLinearGradient(0, wt, 0, wb); gr.addColorStop(0, css(lite)); gr.addColorStop(0.15, css(stone)); gr.addColorStop(1, css(mix(stone, dark, 0.7)));
    c.fillStyle = gr; c.fillRect(-2, wt, TW + 4, wb - wt);
    var m = 0.026 * h, p = m * 1.8, k;
    c.fillStyle = css(stone); c.beginPath(); for (k = Math.floor(e.x0 / p) - 1; k * p - e.x0 < TW + p; k++) c.rect(k * p - e.x0, wt - 0.024 * h, m, 0.024 * h + 1); c.fill();
    c.fillStyle = css(lite, 0.6); c.beginPath(); for (k = Math.floor(e.x0 / p) - 1; k * p - e.x0 < TW + p; k++) c.rect(k * p - e.x0, wt - 0.024 * h, m, 1.2 * S); c.fill();
    c.fillStyle = css(dark, 0.6); c.fillRect(-2, wt + 0.004 * h, TW + 4, 0.006 * h);
    c.strokeStyle = css(dark, 0.32); c.lineWidth = S; c.beginPath();
    var row = 0, ch = 0.022 * h, jw = 0.05 * h;
    for (var y = wt + 0.012 * h; y < wb; y += ch, row++) { c.moveTo(-2, y); c.lineTo(TW + 2, y); var off = (row % 2) * jw * 0.5; for (k = Math.floor((e.x0 - off) / jw) - 1; k * jw + off - e.x0 < TW + jw; k++) { var jx = k * jw + off - e.x0; c.moveTo(jx, y); c.lineTo(jx, y + ch); } }
    c.stroke();
    each(e, 'w', function (r, dx, own) {
      var t1 = dx + (0.08 + 0.3 * r()) * TW, t2 = dx + (0.58 + 0.3 * r()) * TW;
      if (r() < 0.6) {
        var gx = (t1 + t2) / 2, gw = 0.075 * h, gtop = 0.74 * h;
        c.fillStyle = css(mix(dark, [16, 14, 12], 0.6)); c.beginPath(); c.moveTo(gx - gw / 2, wb); c.lineTo(gx - gw / 2, gtop + gw * 0.5); c.arc(gx, gtop + gw * 0.5, gw / 2, PI, 0); c.lineTo(gx + gw / 2, wb); c.fill();
        c.strokeStyle = g.C('#3a3530', 'mid'); c.lineWidth = 1.5 * S; c.beginPath(); for (var q = 1; q < 5; q++) { c.moveTo(gx - gw / 2 + q * gw / 5, gtop + gw * 0.1); c.lineTo(gx - gw / 2 + q * gw / 5, 0.82 * h); } for (q = 0; q < 4; q++) { c.moveTo(gx - gw / 2, gtop + gw * 0.5 + q * 0.018 * h); c.lineTo(gx + gw / 2, gtop + gw * 0.5 + q * 0.018 * h); } c.stroke();
        c.strokeStyle = css(lite, 0.7); c.lineWidth = 2 * S; c.beginPath(); c.arc(gx, gtop + gw * 0.5, gw / 2 + 2 * S, PI, 0); c.stroke();
      }
      for (var b = 0; b < 2; b++) {
        var bx = dx + r() * TW, bw = 0.03 * h, bh = 0.09 * h, by = wt + 0.012 * h;
        c.fillStyle = g.C('#8c2e28', 'mid', 0.1); poly(c, [bx, by, bx + bw, by, bx + bw, by + bh, bx + bw / 2, by + bh - 0.014 * h, bx, by + bh]); c.fill();
        c.fillStyle = g.C('#d6b25a', 'mid', 0, 0.85); c.beginPath(); c.arc(bx + bw / 2, by + bh * 0.4, bw * 0.25, 0, TAU); c.fill();
        c.fillStyle = g.C('#3a2a20', 'mid'); c.fillRect(bx - 2 * S, by - 1, bw + 4 * S, 2 * S);
      }
      fortTower(e, t1, 0.1 * h, 0.44 * h + 0.04 * h * r(), wb, true, r() < 0.6, r, own);
      fortTower(e, t2, 0.085 * h, 0.47 * h + 0.04 * h * r(), wb, r() < 0.5, r() < 0.4, r, own);
      for (var tq = 0; tq < 3; tq++) {
        var tx = dx + (tq + 0.5) / 3 * TW, ty = wt + 0.035 * h;
        c.fillStyle = g.C('#2c241e', 'mid'); c.fillRect(tx - 1.2 * S, ty, 2.4 * S, 0.014 * h);
        if (own && g.lamp > 0.05) { glow(c, tx, ty - 0.004 * h, 0.06 * h, WARM, 0.45 * g.lamp, true); e.anim.push({ t: 'flame', x: tx, y: ty, s: 0.012 * h, a: g.lamp, ph: tq * 2.1 }); }
      }
    });
    ridge(e, { seed: 5, base: 0.815, amp: 0.022, freq: 1.4, col: g.R('#5f6f47', 'mid', 0.8), col2: g.R('#4f5e3c', 'mid', 0.6), rim: 0.25 });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    groundBand(e, '#7c6c51', '#332b22', { fringe: '#5e6a40' });
    c.strokeStyle = g.C('#55472f', 'ground', 0.3, 0.5); c.lineWidth = 2 * S; c.beginPath(); c.moveTo(-2, e.gt + 0.05 * h); c.lineTo(e.TW + 2, e.gt + 0.05 * h); c.moveTo(-2, e.gt + 0.085 * h); c.lineTo(e.TW + 2, e.gt + 0.085 * h); c.stroke();
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'b', function (r, dx) {
      var yb = e.gt + 0.024 * h;
      for (var k = 0; k < 3; k++) {
        var x = dx + r() * e.TW, bw = h * 0.032, bh = h * 0.045;
        var gr = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0); gr.addColorStop(0, g.C('#8a6a48', 'props', 0.5)); gr.addColorStop(0.4, g.C('#7a5a3c', 'props', 0.5)); gr.addColorStop(1, g.C('#4a3626', 'props', 0.5));
        c.fillStyle = gr; c.beginPath(); c.moveTo(x - bw * 0.45, yb); c.quadraticCurveTo(x - bw * 0.56, yb - bh / 2, x - bw * 0.45, yb - bh); c.lineTo(x + bw * 0.45, yb - bh); c.quadraticCurveTo(x + bw * 0.56, yb - bh / 2, x + bw * 0.45, yb); c.fill();
        c.fillStyle = g.C('#3a3430', 'props'); c.fillRect(x - bw * 0.52, yb - bh * 0.25, bw * 1.04, 1.6 * S); c.fillRect(x - bw * 0.52, yb - bh * 0.78, bw * 1.04, 1.6 * S);
        if (r() < 0.5) block(c, x + bw * 0.7, yb, h * 0.04, h * 0.032, h * 0.012, g.C('#8a6a44', 'props', 0.5), g.C('#a88a5e', 'props', 0.9), g.C('#5a4430', 'props'));
      }
      var sx = dx + r() * e.TW; c.strokeStyle = g.C('#5a4430', 'props', 0.4); c.lineWidth = 2.6 * S; c.beginPath(); for (k = 0; k < 4; k++) { var px = sx + k * h * 0.022; c.moveTo(px, yb); c.lineTo(px + h * 0.02, yb - h * 0.06); c.moveTo(px + h * 0.02, yb); c.lineTo(px, yb - h * 0.06); } c.stroke();
    });
  }
};

TER.ashwoods = {
  farTop: 0.2, midTop: 0,
  name: 'The ash woods', blurb: 'A burnt forest of black trunks, smouldering embers and smoke on the ridges.',
  skyTint: '#a37462', skyAmt: 0.34, hazeTint: '#806460', hazeAmt: 0.45, foreKinds: ['twig', 'twig', 'grass'], groundBot: '#141010', foreCol: '#100c0b',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    var f1 = ridge(e, { seed: 1, base: 0.575, amp: 0.05, freq: 0.7, col: g.R('#6e6264', 'far1', 0.5), rim: 0.1 });
    var poles = function (f, n, hmin, hmax, col, r) { c.strokeStyle = col; c.lineWidth = 1.3 * S; c.beginPath(); for (var k = 0; k < n; k++) { var x = r() * e.TW, y = f(x) + 2, ht = h * (hmin + (hmax - hmin) * r()); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 2 * S, y - ht); if (r() < 0.4) { c.moveTo(x, y - ht * 0.6); c.lineTo(x + (r() - 0.5) * 8 * S, y - ht * 0.8); } } c.stroke(); };
    poles(f1, 70, 0.03, 0.07, g.C('#6e6264', 'far1'), rngFor(e.tk, 'p1', e.i));
    each(e, 'sm', function (r, dx) { for (var k = 0; k < 2; k++) { var x = dx + r() * e.TW, y = f1(x); for (var q = 0; q < 6; q++) glow(c, x + q * q * 2.2 * S, y - q * 0.05 * h, h * (0.04 + q * 0.018), g.R('#a0908a', 'far1'), 0.22 - q * 0.025, false); } });
    var f2 = ridge(e, { seed: 2, base: 0.665, amp: 0.035, freq: 1.2, col: g.R('#4c4244', 'far2', 0.5), rim: 0.1 });
    poles(f2, 55, 0.05, 0.12, g.C('#4c4244', 'far2'), rngFor(e.tk, 'p2', e.i));
    var gr = c.createLinearGradient(0, 0.64 * h, 0, e.y1); gr.addColorStop(0, css([255, 110, 40], 0)); gr.addColorStop(1, css([255, 110, 40], 0.22 + 0.15 * g.night));
    c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(-2, 0.64 * h, e.TW + 4, e.y1); c.globalCompositeOperation = 'source-over';
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var f = ridge(e, { seed: 3, base: 0.8, amp: 0.022, freq: 1.3, col: g.R('#2e2626', 'mid'), rim: 0.12 });
    each(e, 't', function (r, dx, own) {
      var n = 6;
      for (var k = 0; k < n; k++) {
        var x = dx + (k + 0.2 + 0.6 * r()) / n * TW, y = f(x) + 3 * S, ht = h * (0.55 + 0.45 * r()), wd = h * (0.018 + 0.02 * r());
        var near = r() < 0.4, col = near ? g.C('#171313', 'props') : g.C('#1d1818', 'mid');
        burntTrunk(c, x, y, ht, wd, col, r);
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = css([255, 120, 40], 0.5 + 0.3 * g.night); c.lineWidth = 1.1 * S; c.beginPath();
        var cy = y - wd * 1.5; c.moveTo(x - wd * 0.2, cy); for (var q = 0; q < 4; q++) { cy -= wd * (0.6 + 0.6 * r()); c.lineTo(x + (r() - 0.5) * wd * 0.6, cy); } c.stroke(); c.globalCompositeOperation = 'source-over';
        if (r() < 0.5) { glow(c, x, y, h * 0.07, [255, 110, 40], 0.3 + 0.2 * g.night, true); if (own) e.anim.push({ t: 'glow', x: x, y: y - 2 * S, r: h * 0.05, col: [255, 140, 50], a: 0.35, sp: 0.6 + r(), ph: r() * TAU }); }
      }
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    groundBand(e, '#4b4240', '#141010', { texL: '#8a8080', tex: 200 });
    each(e, 'c', function (r, dx, own) {
      c.globalCompositeOperation = 'lighter';
      for (var k = 0; k < 5; k++) {
        var x = dx + r() * e.TW, y = e.gt + (0.02 + 0.12 * r()) * h, len = h * (0.04 + 0.08 * r());
        c.strokeStyle = css([255, 104, 30], 0.55 + 0.3 * g.night); c.lineWidth = 1.2 * S; c.beginPath(); c.moveTo(x, y); var px = x, py = y; for (var q = 0; q < 5; q++) { px += len / 5; py += (r() - 0.5) * 4 * S; c.lineTo(px, py); } c.stroke();
        glow(c, x + len / 2, y, len * 0.6, [255, 100, 30], 0.18 + 0.12 * g.night, true);
        if (own && k < 3) e.anim.push({ t: 'glow', x: x + len / 2, y: y, r: len * 0.45, col: [255, 130, 40], a: 0.3, sp: 0.8 + r(), ph: r() * TAU });
      }
      c.globalCompositeOperation = 'source-over';
    });
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 's', function (r, dx, own) {
      var yb = e.gt + 0.024 * h;
      for (var k = 0; k < 2; k++) { var x = dx + r() * e.TW; burntTrunk(c, x, yb, h * (0.03 + 0.03 * r()), h * 0.016, g.C('#1a1515', 'props'), r); }
      var lx = dx + r() * e.TW, lw = h * (0.14 + 0.08 * r()), lh = h * 0.022;
      c.fillStyle = g.C('#1e1918', 'props'); c.beginPath(); c.moveTo(lx, yb); c.lineTo(lx + lw, yb - lh * 0.3); c.arc(lx + lw, yb - lh * 0.8, lh * 0.5, PI / 2, -PI / 2, true); c.lineTo(lx, yb - lh); c.closePath(); c.fill();
      c.fillStyle = g.C('#3a3030', 'props'); ell(c, lx + lw, yb - lh * 0.8, lh * 0.3, lh * 0.45); c.fill();
      for (var q = 0; q < 3; q++) glow(c, lx + lw * (0.2 + 0.6 * r()), yb - lh * 0.5, h * 0.02, [255, 110, 30], 0.5, true);
      if (own) e.anim.push({ t: 'smoke', x: lx + lw * 0.5, y: yb - lh, hgt: h * 0.16, s: S, col: css(g.R('#8a8080', 'props'), 1), sp: 0.7 });
    });
  }
};

TER.ford = {
  farTop: 0.42, midTop: 0.52,
  name: 'The river ford', blurb: 'A wide river running across the stage; the road wades it on stepping stones.',
  foreKinds: ['reed', 'rock', 'grass'], groundBot: '#2f3b20',
  far: function (e) {
    var c = e.ctx, g = e.g, h = e.h;
    ridge(e, { seed: 1, base: 0.565, amp: 0.06, freq: 0.6, col: g.R('#88a2ae', 'far1', 0.7) });
    var f2 = ridge(e, { seed: 2, base: 0.66, amp: 0.02, freq: 1.2, col: g.R('#5c7a6c', 'far2', 0.6) });
    var pc = g.C('#4f6c5e', 'far2', 0.4);
    each(e, 'p', function (r, dx) { for (var k = 0; k < 40; k++) { var x = dx + r() * e.TW; pine(c, x, f2(x) + 3 * e.S, h * (0.04 + 0.04 * r()), pc); } });
  },
  mid: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    var bank = ridge(e, { seed: 3, base: 0.705, amp: 0.012, freq: 1.4, col: g.R('#6d8a50', 'mid', 0.8), col2: g.R('#56703f', 'mid'), rim: 0.25 });
    each(e, 't', function (r, dx) {
      for (var k = 0; k < 7; k++) { var x = dx + r() * TW; roundTree(c, x, bank(x) + 3 * S, h * (0.07 + 0.06 * r()), g.C('#3f5e3a', 'mid', 0.4), g.C('#5c7e4a', 'mid', 0.6), r); }
      if (r() < 0.7) { var hx = dx + r() * TW; hut(e, hx, bank(hx) + 3 * S, h * 0.04, 'mid', r); }
    });
    var wy = 0.722 * h;
    water(e, -2, TW + 2, wy, e.gt + 0.07 * h, { deep: '#2d5262' });
    c.fillStyle = g.C('#56703f', 'mid', 0.5); c.fillRect(-2, wy - 1, TW + 4, 2 * S);
    each(e, 'r', function (r, dx) {
      for (var k = 0; k < 5; k++) { var x = dx + r() * TW, y = wy + (0.02 + 0.07 * r()) * h, w = h * (0.015 + 0.02 * r()); rock(c, x, y, w, w * 0.45, g.C('#59616a', 'mid', 0.6), g.C('#7d868e', 'mid', 0.8), r); c.strokeStyle = css([240, 248, 255], 0.35 * g.L); c.lineWidth = S; c.beginPath(); c.moveTo(x - w * 0.7, y + 1); c.lineTo(x + w * 0.9, y + 1); c.stroke(); }
      reeds(c, dx + r() * TW, wy + 2 * S, h * 0.04, g.C('#5f7a44', 'mid'), g.C('#5a4632', 'mid'), r, 12, S);
    });
  },
  ground: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S, TW = e.TW;
    groundBand(e, '#71894a', '#2f3b20', { fringe: '#5f7a3e' });
    c.save(); c.beginPath(); c.rect(-2, e.gt - 0.04 * h, TW + 4, 0.052 * h); c.clip(); water(e, -2, TW + 2, e.gt - 0.04 * h, e.gt + 0.012 * h, { deep: '#2d5262', depth: 'ground' }); c.restore();
    c.fillStyle = g.C('#4e5a32', 'ground', 0.3); c.fillRect(-2, e.gt + 0.008 * h, TW + 4, 0.006 * h);
    each(e, 'x', function (r, dx, own) {
      var cx = dx + (0.3 + 0.4 * r()) * TW, wt = h * (0.3 + 0.08 * r()), wb = wt * 1.35, yt = e.gt + 0.006 * h;
      var shape = function (gr_) { c.beginPath(); c.moveTo(cx - wt / 2 - gr_, yt); c.lineTo(cx + wt / 2 + gr_, yt); c.bezierCurveTo(cx + wt / 2 + gr_ * 2, yt + (h - yt) * 0.4, cx + wb / 2 - wt * 0.12 + gr_, h - (h - yt) * 0.3, cx + wb / 2 + gr_ * 1.5, h + 2); c.lineTo(cx - wb / 2 - gr_ * 1.5, h + 2); c.bezierCurveTo(cx - wb / 2 + wt * 0.12 - gr_, h - (h - yt) * 0.3, cx - wt / 2 - gr_ * 2, yt + (h - yt) * 0.4, cx - wt / 2 - gr_, yt); c.closePath(); };
      shape(0.06 * h); var mg = c.createLinearGradient(0, yt, 0, h); mg.addColorStop(0, g.C('#7a6a4a', 'ground', 0.3)); mg.addColorStop(1, g.C('#3e3222', 'ground', 0.2)); c.fillStyle = mg; c.fill();
      shape(0.02 * h); c.fillStyle = g.C('#5a4a34', 'ground', 0.2, 0.8); c.fill();
      c.save(); shape(0); c.clip(); var rf = water(e, cx - wb, cx + wb, yt - 1, h + 2, { deep: '#244656', depth: 'ground', own: false }); c.restore();
      if (own) e.anim.push({ t: 'shim', x: cx - wt * 0.45, x1: cx + wt * 0.45, y0: yt + 2, y1: h - 4, col: css(mix(rf, [255, 255, 255], 0.55), 1), a: 0.4 * (1 - g.over * 0.4) });
      var ns = 5;
      for (var k = 0; k < ns; k++) {
        var sx = cx - wb * 0.42 + (k + 0.5) / ns * wb * 0.84 + (r() - 0.5) * 6 * S, sy = e.gy - 0.008 * h + (r() - 0.5) * 0.012 * h, sw = h * (0.04 + 0.015 * r()), sh = h * 0.012;
        c.strokeStyle = css([235, 245, 255], 0.45 * clamp(g.L, 0.3, 1)); c.lineWidth = 1.2 * S; c.beginPath(); c.ellipse(sx, sy + sh * 0.6, sw * 0.62, sh * 0.6, 0, 0, TAU); c.stroke();
        c.fillStyle = g.C('#4e555c', 'ground', 0.6); ell(c, sx, sy + sh * 0.3, sw * 0.52, sh * 0.75); c.fill();
        c.fillStyle = g.C('#8a9298', 'ground', 0.9); ell(c, sx - sw * 0.05, sy, sw * 0.45, sh * 0.5); c.fill();
      }
    });
  },
  props: function (e) {
    var c = e.ctx, g = e.g, h = e.h, S = e.S;
    each(e, 'r', function (r, dx) {
      var yb = e.gt + 0.016 * h;
      for (var k = 0; k < 4; k++) reeds(c, dx + r() * e.TW, yb, h * (0.05 + 0.05 * r()), g.C('#5c7540', 'props', 0.4), g.C('#5a4430', 'props'), r, 14, S);
      for (k = 0; k < 2; k++) rock(c, dx + r() * e.TW, yb + 0.006 * h, h * (0.03 + 0.03 * r()), h * (0.015 + 0.01 * r()), g.C('#5d6468', 'props', 0.6), g.C('#868d90', 'props', 0.8), r);
      var px = dx + r() * e.TW; c.fillStyle = g.C('#4e3b2a', 'props', 0.4); c.fillRect(px - 1.8 * S, yb - h * 0.075, 3.6 * S, h * 0.075); c.fillStyle = g.C('#c8c0a8', 'props', 0, 0.8); c.fillRect(px - 2.2 * S, yb - h * 0.06, 4.4 * S, 2 * S); c.fillRect(px - 2.2 * S, yb - h * 0.045, 4.4 * S, 2 * S);
    });
  }
};

/* ---------------- foreground ---------------- */
function foreLayer(e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, T = TER[e.tk];
  var col = css(mix(g.R(T.foreCol || mix(T.groundBot || '#2a2a20', '#000000', 0.5), 'fore'), [4, 4, 6], 0.25));
  each(e, 'f', function (r, dx) {
    var n = 9;
    for (var k = 0; k < n; k++) {
      var x = dx + r() * e.TW, kind = T.foreKinds[Math.floor(r() * T.foreKinds.length)], big = r() < 0.35, ht = h * (big ? 0.12 + 0.12 * r() : 0.04 + 0.05 * r()), yb = h + 2;
      if (kind === 'grass' || kind === 'wheat') tuft(c, x, yb, ht, col, r, big ? 14 : 8);
      else if (kind === 'reed') reeds(c, x, yb, ht * 1.3, col, col, r, big ? 18 : 10, S * 1.8);
      else if (kind === 'rock' || kind === 'rubble') { rock(c, x, yb, ht * 1.6, ht * 0.7, col, null, r); if (kind === 'rubble') rock(c, x + ht * 0.9, yb, ht * 0.8, ht * 0.4, col, null, r); }
      else if (kind === 'twig') { deadTree(c, x, yb, ht * 1.05, col, r, ht * 0.07, 3); tuft(c, x, yb, ht * 0.4, col, r, 6); }
      if (kind === 'wheat' && big) { c.fillStyle = col; for (var q = 0; q < 5; q++) { ell(c, x + (r() - 0.5) * ht * 0.4, yb - ht * (0.8 + 0.3 * r()), 2 * S, ht * 0.06); c.fill(); } }
    }
  });
}

/* ---------------- dressing (foe camps) ---------------- */
function skull(c, x, y, s, bone, dark) {
  c.fillStyle = bone; c.beginPath(); c.arc(x, y, s, PI * 0.9, PI * 2.1); c.lineTo(x + s * 0.6, y + s * 0.9); c.lineTo(x - s * 0.6, y + s * 0.9); c.closePath(); c.fill();
  c.fillStyle = dark; ell(c, x - s * 0.38, y + s * 0.1, s * 0.25, s * 0.3); c.fill(); ell(c, x + s * 0.38, y + s * 0.1, s * 0.25, s * 0.3); c.fill();
  c.fillRect(x - s * 0.08, y + s * 0.45, s * 0.16, s * 0.2);
}
var DRESS = {};
DRESS.greenskins = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'gs', 0);
  var wood = g.R('#6b4a2e', 'dress', 0.3), woodL = g.R('#8e6a44', 'dress', 0.5), woodD = g.R('#3e2a1a', 'dress'), bone = g.C('#d8ccb0', 'dress', 0.2), dark = g.C('#2a1e16', 'dress');
  var sx = W * 0.04, ex = W * 0.56;
  for (var x = sx; x < ex; x += h * (0.02 + 0.006 * r())) {
    var ht = h * (0.09 + 0.06 * r()), lean = (r() - 0.5) * 0.12, sw = h * 0.009;
    c.save(); c.translate(x, yb); c.rotate(lean);
    c.fillStyle = css(wood); poly(c, [-sw, 0, -sw, -ht, 0, -ht - sw * 2.4, sw, -ht, sw, 0]); c.fill();
    c.fillStyle = css(woodL, 0.7); c.fillRect(-sw, -ht, sw * 0.5, ht);
    c.restore();
  }
  c.strokeStyle = css(woodD); c.lineWidth = 2 * S; c.beginPath(); c.moveTo(sx - 4 * S, yb - h * 0.03); c.lineTo(ex, yb - h * 0.028); c.moveTo(sx - 4 * S, yb - h * 0.07); c.lineTo(ex, yb - h * 0.066); c.stroke();
  skull(c, W * 0.2, yb - h * 0.13, h * 0.012, bone, dark); skull(c, W * 0.42, yb - h * 0.135, h * 0.012, bone, dark);
  var tx = W * 0.72, tb = yb + h * 0.01;
  c.fillStyle = css(woodD); c.fillRect(tx - 2.5 * S, tb - h * 0.24, 5 * S, h * 0.24);
  c.strokeStyle = bone; c.lineWidth = 3.5 * S; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx - 2 * S, tb - h * 0.235); c.quadraticCurveTo(tx - h * 0.04, tb - h * 0.25, tx - h * 0.045, tb - h * 0.29); c.moveTo(tx + 2 * S, tb - h * 0.235); c.quadraticCurveTo(tx + h * 0.04, tb - h * 0.25, tx + h * 0.045, tb - h * 0.29); c.stroke();
  for (var k = 0; k < 3; k++) skull(c, tx, tb - h * (0.215 - k * 0.04), h * (0.016 - k * 0.002), bone, dark);
  c.fillStyle = g.C('#8a2a20', 'dress'); for (k = 0; k < 3; k++) { var fx = tx + (k - 1) * 4 * S; poly(c, [fx - 1.5 * S, tb - h * 0.1, fx + 1.5 * S, tb - h * 0.1, fx + 2 * S + (r() - 0.5) * 4 * S, tb - h * 0.04, fx - 1 * S, tb - h * 0.045]); c.fill(); }
  c.fillStyle = css(wood); for (k = 0; k < 2; k++) { var px = W * (0.86 + 0.07 * k); c.save(); c.translate(px, yb + h * 0.015); c.rotate(-0.5 - 0.2 * k); poly(c, [-h * 0.006, 0, 0, -h * 0.1, h * 0.006, 0]); c.fill(); c.restore(); }
  skull(c, W * 0.9, yb + h * 0.02, h * 0.011, bone, dark);
};
DRESS.bandits = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'bd', 0);
  var tx = W * 0.3, tw = h * 0.24, th = h * 0.14;
  c.strokeStyle = g.C('#3e2e22', 'dress'); c.lineWidth = S; c.beginPath(); c.moveTo(tx, yb - th); c.lineTo(tx - tw * 0.75, yb + 2 * S); c.moveTo(tx, yb - th); c.lineTo(tx + tw * 0.75, yb + 2 * S); c.stroke();
  c.fillStyle = g.C('#a8916a', 'dress', 0.6); poly(c, [tx - tw / 2, yb, tx, yb - th, tx + tw / 2, yb]); c.fill();
  c.fillStyle = g.C('#7d6a4c', 'dress', 0.3); poly(c, [tx, yb - th, tx + tw / 2, yb, tx + tw * 0.08, yb]); c.fill();
  c.fillStyle = g.C('#8a5a3a', 'dress', 0.3, 0.8); c.fillRect(tx - tw * 0.3, yb - th * 0.4, tw * 0.1, th * 0.14); c.fillRect(tx + tw * 0.2, yb - th * 0.3, tw * 0.08, th * 0.12);
  c.fillStyle = g.C('#1e1812', 'dress'); poly(c, [tx - tw * 0.1, yb, tx, yb - th * 0.75, tx + tw * 0.06, yb]); c.fill();
  c.strokeStyle = g.C('#4e3a28', 'dress'); c.lineWidth = 2.4 * S; c.beginPath(); c.moveTo(tx, yb - th - h * 0.02); c.lineTo(tx, yb - th + 2 * S); c.stroke();
  var fx = W * 0.66, fy = e.gy - 0.035 * h;
  glow(c, fx, fy, h * 0.16, WARM, 0.14 + 0.3 * g.lamp, true);
  c.fillStyle = g.C('#3a2a1e', 'dress'); c.save(); c.translate(fx, fy); c.rotate(0.25); c.fillRect(-h * 0.03, -2 * S, h * 0.06, 4 * S); c.rotate(-0.5); c.fillRect(-h * 0.03, -2 * S, h * 0.06, 4 * S); c.restore();
  for (var k = 0; k < 7; k++) { var a = k / 7 * PI; rock(c, fx - Math.cos(a) * h * 0.036, fy + 2 * S, h * 0.014, h * 0.009, g.C('#5e5a54', 'dress', 0.6), g.C('#8a857c', 'dress', 0.8), r); }
  e.anim.push({ t: 'flame', x: fx, y: fy - 1 * S, s: h * 0.035, a: 1, ph: 0 });
  e.anim.push({ t: 'smoke', x: fx, y: fy - h * 0.05, hgt: h * 0.3, s: S * 1.6, col: css(mix(g.haze, [90, 90, 92], 0.5), 1), sp: 1 });
  var bx = W * 0.88;
  for (k = 0; k < 2; k++) block(c, bx - k * h * 0.045, yb + h * 0.01 - (k ? 0 : 0), h * 0.04, h * 0.035, h * 0.012, g.C('#7a5a3a', 'dress', 0.4), g.C('#9a7a52', 'dress', 0.9), g.C('#4e3a28', 'dress'));
  block(c, bx - h * 0.025, yb + h * 0.01 - h * 0.035, h * 0.04, h * 0.03, h * 0.012, g.C('#7a5a3a', 'dress', 0.4), g.C('#9a7a52', 'dress', 0.9), g.C('#4e3a28', 'dress'));
  c.fillStyle = g.C('#8a7a5a', 'dress', 0.5); ell(c, W * 0.05, yb + h * 0.006, h * 0.03, h * 0.02); c.fill(); ell(c, W * 0.1, yb + h * 0.008, h * 0.025, h * 0.016); c.fill();
  c.fillStyle = g.C('#3a2a1e', 'dress'); c.fillRect(W * 0.98, yb - h * 0.16, 2.4 * S, h * 0.16 + h * 0.01); c.fillRect(W * 0.98 - h * 0.03, yb - h * 0.16, h * 0.03, 2 * S);
  window_(e, W * 0.98 - h * 0.03, yb - h * 0.155, h * 0.012, h * 0.016, '#3a3020');
};
DRESS.cultists = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'cu', 0);
  var stones = [[0.08, 0.12, 0.04], [0.28, 0.17, 0.055], [0.52, 0.2, 0.065], [0.73, 0.13, 0.045]];
  for (var k = 0; k < stones.length; k++) {
    var x = W * stones[k][0], ht = h * stones[k][1], wd = h * stones[k][2], tl = (r() - 0.5) * wd * 0.4;
    c.fillStyle = g.C('#7d7a76', 'dress', 0.5); poly(c, [x - wd * 0.5, yb + 2, x - wd * 0.42 + tl, yb - ht * 0.85, x - wd * 0.1 + tl, yb - ht, x + wd * 0.35 + tl, yb - ht * 0.92, x + wd * 0.5, yb + 2]); c.fill();
    c.fillStyle = g.C('#a6a29a', 'dress', 0.8, 0.7); poly(c, [x - wd * 0.5, yb + 2, x - wd * 0.42 + tl, yb - ht * 0.85, x - wd * 0.1 + tl, yb - ht, x - wd * 0.15, yb + 2]); c.fill();
    c.fillStyle = g.C('#4e4c48', 'dress', 0, 0.6); poly(c, [x + wd * 0.25, yb + 2, x + wd * 0.3 + tl, yb - ht * 0.9, x + wd * 0.35 + tl, yb - ht * 0.92, x + wd * 0.5, yb + 2]); c.fill();
    c.strokeStyle = css(mix(g.R('#3a3836', 'dress'), [190, 120, 255], 0.25 + 0.6 * g.lamp), 0.8); c.lineWidth = 1.4 * S; c.beginPath();
    var ry = yb - ht * 0.55; c.moveTo(x - wd * 0.15, ry); c.lineTo(x + wd * 0.1, ry - wd * 0.3); c.lineTo(x + wd * 0.1, ry + wd * 0.3); c.closePath(); c.moveTo(x - wd * 0.02, ry - wd * 0.5); c.lineTo(x - wd * 0.02, ry + wd * 0.5); c.stroke();
    if (g.lamp > 0.05) glow(c, x, ry, wd * 1.2, [170, 110, 255], 0.25 * g.lamp, true);
    var nc = 3 + Math.floor(r() * 3);
    for (var q = 0; q < nc; q++) {
      var cx = x - wd * 0.8 + q * wd * 0.4 + (r() - 0.5) * 3 * S, cy = yb + h * (0.008 + 0.012 * r()), chh = h * (0.01 + 0.012 * r());
      c.fillStyle = g.C('#e8e0cc', 'dress', 0, 1); c.fillRect(cx - 1.4 * S, cy - chh, 2.8 * S, chh);
      e.anim.push({ t: 'candle', x: cx, y: cy - chh, s: S, ph: r() * TAU });
    }
  }
  var bx = W * 0.92, bt = yb - h * 0.26;
  c.fillStyle = g.C('#2e241c', 'dress'); c.fillRect(bx - 2 * S, bt, 4 * S, yb - bt + h * 0.01); c.fillRect(bx - h * 0.04, bt + h * 0.01, h * 0.08, 2.4 * S);
  c.fillStyle = g.C('#6e1f2a', 'dress', 0.1); poly(c, [bx - h * 0.036, bt + h * 0.015, bx + h * 0.036, bt + h * 0.015, bx + h * 0.036, bt + h * 0.13, bx + h * 0.024, bt + h * 0.115, bx + h * 0.012, bt + h * 0.135, bx, bt + h * 0.115, bx - h * 0.012, bt + h * 0.14, bx - h * 0.024, bt + h * 0.12, bx - h * 0.036, bt + h * 0.13]); c.fill();
  c.strokeStyle = g.C('#d0ae6a', 'dress', 0, 0.9); c.lineWidth = 1.6 * S; c.beginPath(); c.arc(bx, bt + h * 0.06, h * 0.02, 0, TAU); c.moveTo(bx, bt + h * 0.035); c.lineTo(bx - h * 0.02, bt + h * 0.075); c.lineTo(bx + h * 0.02, bt + h * 0.075); c.closePath(); c.stroke();
};
DRESS.undead = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'ud', 0);
  deadTree(c, W * 0.86, yb + h * 0.01, h * 0.34, g.C('#2a2624', 'dress'), r, h * 0.022, 5);
  var stone = g.C('#8a8a86', 'dress', 0.6), stoneL = g.C('#aaa9a2', 'dress', 0.8), dark = g.C('#4a4844', 'dress'), dirt = g.C('#4e4234', 'dress', 0.4);
  var items = [0.06, 0.17, 0.3, 0.42, 0.55, 0.68];
  for (var k = 0; k < items.length; k++) {
    var x = W * items[k] + (r() - 0.5) * 8 * S, y = yb + h * (0.004 + 0.012 * r()), tilt = (r() - 0.5) * 0.35;
    c.fillStyle = dirt; ell(c, x + h * 0.012, y + h * 0.006, h * 0.035, h * 0.008); c.fill();
    c.save(); c.translate(x, y); c.rotate(tilt);
    if (k % 3 === 1) {
      c.fillStyle = g.C('#5a4632', 'dress', 0.3); c.fillRect(-2 * S, -h * 0.08, 4 * S, h * 0.08); c.fillRect(-h * 0.018, -h * 0.062, h * 0.036, 3.5 * S);
    } else {
      var sw = h * (0.018 + 0.006 * r()), sh = h * (0.04 + 0.015 * r());
      c.fillStyle = stone; c.beginPath(); c.moveTo(-sw, 0); c.lineTo(-sw, -sh + sw); c.arc(0, -sh + sw, sw, PI, 0); c.lineTo(sw, 0); c.fill();
      c.fillStyle = stoneL; c.fillRect(-sw, -sh + sw, sw * 0.35, sh - sw);
      c.strokeStyle = dark; c.lineWidth = S; c.beginPath(); c.moveTo(-sw * 0.4, -sh * 0.65); c.lineTo(sw * 0.4, -sh * 0.65); c.moveTo(-sw * 0.4, -sh * 0.5); c.lineTo(sw * 0.3, -sh * 0.5); if (r() < 0.5) { c.moveTo(sw * 0.2, -sh); c.lineTo(0, -sh * 0.6); c.lineTo(sw * 0.3, -sh * 0.35); } c.stroke();
    }
    c.restore();
  }
  e.anim.push({ t: 'wisp', x: W * 0.5, y: yb - h * 0.07, r: h * 0.03, ph: 0 });
  e.anim.push({ t: 'wisp', x: W * 0.2, y: yb - h * 0.05, r: h * 0.022, ph: 2.4 });
};
DRESS.beasts = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'bs', 0);
  var mx = W * 0.5, mw = h * 0.36, mh = h * 0.13;
  c.fillStyle = g.C('#5d4b36', 'dress', 0.6); c.beginPath(); c.moveTo(mx - mw / 2, yb + 3 * S); c.bezierCurveTo(mx - mw * 0.4, yb - mh * 1.1, mx + mw * 0.3, yb - mh * 1.3, mx + mw / 2, yb + 3 * S); c.fill();
  c.fillStyle = g.C('#7a6448', 'dress', 0.8, 0.6); c.beginPath(); c.moveTo(mx - mw * 0.45, yb); c.bezierCurveTo(mx - mw * 0.35, yb - mh * 0.95, mx, yb - mh * 1.05, mx + mw * 0.05, yb - mh * 0.85); c.quadraticCurveTo(mx - mw * 0.2, yb - mh * 0.6, mx - mw * 0.3, yb); c.fill();
  c.fillStyle = g.C('#120e0a', 'dress'); c.beginPath(); c.moveTo(mx - mw * 0.16, yb + 2 * S); c.quadraticCurveTo(mx - mw * 0.15, yb - mh * 0.6, mx + mw * 0.02, yb - mh * 0.62); c.quadraticCurveTo(mx + mw * 0.17, yb - mh * 0.55, mx + mw * 0.16, yb + 2 * S); c.fill();
  e.anim.push({ t: 'eyes', x: mx, y: yb - mh * 0.3, s: h * 0.006, gap: h * 0.016 });
  for (var k = 0; k < 6; k++) tuft(c, mx - mw * 0.45 + r() * mw * 0.9, yb - mh * 0.2 * r(), h * 0.025, g.C('#4a5232', 'dress', 0.5), r, 5);
  var bone = g.C('#d6ccb4', 'dress', 0.2);
  c.strokeStyle = bone; c.lineCap = 'round';
  for (k = 0; k < 4; k++) { var bx = W * (0.06 + 0.22 * r()), by = yb + h * (0.008 + 0.014 * r()), a = (r() - 0.5) * 1.2, bl = h * 0.03; c.lineWidth = 2.2 * S; c.beginPath(); c.moveTo(bx - Math.cos(a) * bl / 2, by - Math.sin(a) * bl / 2); c.lineTo(bx + Math.cos(a) * bl / 2, by + Math.sin(a) * bl / 2); c.stroke(); c.fillStyle = bone; c.beginPath(); c.arc(bx - Math.cos(a) * bl / 2, by - Math.sin(a) * bl / 2, 2.2 * S, 0, TAU); c.arc(bx + Math.cos(a) * bl / 2, by + Math.sin(a) * bl / 2, 2.2 * S, 0, TAU); c.fill(); }
  var rx = W * 0.2, ry = yb + h * 0.004; c.lineWidth = 2 * S; c.beginPath(); c.moveTo(rx - h * 0.04, ry); c.lineTo(rx + h * 0.04, ry - h * 0.006); c.stroke();
  for (k = 0; k < 5; k++) { var px = rx - h * 0.03 + k * h * 0.015; c.beginPath(); c.moveTo(px, ry - h * 0.003); c.quadraticCurveTo(px + h * 0.012, ry - h * 0.04, px + h * 0.004, ry - h * 0.05 + k * h * 0.003); c.stroke(); }
  var sx = W * 0.86, sw = h * 0.07, sh = h * 0.06;
  c.fillStyle = g.C('#6a4a30', 'dress', 0.4); c.beginPath(); c.moveTo(sx - sw * 0.6, yb + 2 * S); c.lineTo(sx - sw * 0.5, yb - sh); c.lineTo(sx + sw * 0.5, yb - sh); c.lineTo(sx + sw * 0.6, yb + 2 * S); c.fill();
  c.fillStyle = g.C('#a88a64', 'dress', 0.8); ell(c, sx, yb - sh, sw * 0.5, sh * 0.12); c.fill();
  c.strokeStyle = g.C('#d8bc90', 'dress', 0.3); c.lineWidth = 1.6 * S; c.beginPath(); for (k = 0; k < 3; k++) { c.moveTo(sx - sw * 0.35 + k * sw * 0.15, yb - sh * 0.85); c.lineTo(sx - sw * 0.1 + k * sw * 0.15, yb - sh * 0.25); } c.stroke();
  skull(c, W * 0.95, yb + h * 0.012, h * 0.012, bone, g.C('#2a2018', 'dress'));
};
DRESS.constructs = function (e) {
  var c = e.ctx, g = e.g, h = e.h, S = e.S, W = e.cw, yb = e.gt + 0.03 * h, r = rngFor('dress', 'cn', 0);
  var rust = g.R('#7a4a2c', 'dress', 0.3), rustL = g.R('#a0683e', 'dress', 0.5), rustD = g.R('#4a2e1e', 'dress');
  var fx0 = W * 0.18, fx1 = W * 0.55, ft = yb - h * 0.2, bw = h * 0.014;
  c.fillStyle = css(rust); c.fillRect(fx0, ft, bw, yb - ft); c.fillRect(fx1, ft + h * 0.03, bw, yb - ft - h * 0.03);
  c.save(); c.translate(fx0, ft); c.rotate(0.06); c.fillRect(0, 0, fx1 - fx0 + bw, bw); c.restore();
  c.fillStyle = css(rustL, 0.7); c.fillRect(fx0, ft, bw * 0.3, yb - ft);
  c.strokeStyle = css(rustD); c.lineWidth = 2.4 * S; c.beginPath(); c.moveTo(fx0 + bw, ft + bw); c.lineTo(fx1, yb - h * 0.02); c.moveTo(fx1, ft + h * 0.04); c.lineTo(fx0 + bw + h * 0.04, yb - h * 0.05); c.stroke();
  c.fillStyle = css(rustD); for (var k = 0; k < 8; k++) { c.beginPath(); c.arc(fx0 + bw / 2, ft + h * 0.01 + k * h * 0.024, 1.2 * S, 0, TAU); c.fill(); }
  c.fillStyle = css(rust); c.fillRect((fx0 + fx1) / 2 - h * 0.03, ft + h * 0.05, h * 0.06, h * 0.05);
  c.fillStyle = css(rustL, 0.6); c.fillRect((fx0 + fx1) / 2 - h * 0.03, ft + h * 0.05, h * 0.06, 2 * S);
  c.strokeStyle = g.C('#5c5650', 'dress', 0.3); c.lineWidth = 4 * S; c.beginPath(); c.moveTo((fx0 + fx1) / 2, ft + h * 0.1); c.lineTo((fx0 + fx1) / 2 + h * 0.02, ft + h * 0.16); c.lineTo((fx0 + fx1) / 2 + h * 0.06, ft + h * 0.15); c.stroke();
  e.anim.push({ t: 'blink', x: (fx0 + fx1) / 2 + h * 0.018, y: ft + h * 0.07, s: 2.2 * S });
  var gear = function (x, y, R, teeth, miss) {
    c.fillStyle = css(rust); c.beginPath();
    for (var q = 0; q < teeth; q++) { if (miss && q < 3) continue; var a0 = q / teeth * TAU, a1 = (q + 0.5) / teeth * TAU; c.moveTo(x, y); c.arc(x, y, R * 1.15, a0, a1); c.lineTo(x, y); }
    c.fill(); c.beginPath(); c.arc(x, y, R, miss ? 3 / teeth * TAU : 0, TAU); c.lineTo(x, y); c.fill();
    c.fillStyle = css(rustD); c.beginPath(); c.arc(x, y, R * 0.68, 0, TAU); c.fill();
    c.strokeStyle = css(rust); c.lineWidth = R * 0.14; c.beginPath(); for (q = 0; q < 4; q++) { var a = q / 4 * TAU + 0.3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * R * 0.7, y + Math.sin(a) * R * 0.7); } c.stroke();
    c.fillStyle = css(rustL); c.beginPath(); c.arc(x, y, R * 0.16, 0, TAU); c.fill();
  };
  c.save(); c.beginPath(); c.rect(0, 0, W, yb + h * 0.008); c.clip(); gear(W * 0.72, yb + h * 0.02, h * 0.075, 14, true); c.restore();
  gear(W * 0.08, yb + h * 0.004, h * 0.022, 9, false); gear(W * 0.9, yb + h * 0.012, h * 0.03, 10, false);
  c.strokeStyle = g.C('#5c5650', 'dress', 0.3); c.lineWidth = 5 * S; c.beginPath(); c.moveTo(W * 0.58, yb + h * 0.01); c.quadraticCurveTo(W * 0.62, yb - h * 0.08, W * 0.66, yb - h * 0.04); c.stroke();
  for (k = 0; k < 3; k++) { c.fillStyle = g.C('#6a4630', 'dress', 0.4); c.save(); c.translate(W * (0.3 + 0.2 * r()), yb + h * 0.012); c.rotate((r() - 0.5) * 0.6); c.fillRect(-h * 0.02, -h * 0.004, h * 0.04, h * 0.008); c.restore(); }
};

/* ---------------- live animation ---------------- */
function drawAnim(c, it, ox, now, P) {
  var x = ox + it.x, S = P.S, k, a;
  switch (it.t) {
    case 'shim': {
      var x0 = ox + it.x, x1 = ox + it.x1; if (x1 < 0 || x0 > P.w) return;
      var lo = Math.max(x0, 0), hi = Math.min(x1, P.w), n = Math.round((hi - lo) / (26 * S) * Math.max(0.4, (it.y1 - it.y0) / (0.06 * P.h)));
      c.fillStyle = it.col; c.globalAlpha = it.a; c.beginPath();
      for (k = 0; k < n; k++) {
        var yy = it.y0 + 1 + frac(hr(k, 31) * 7.13) * (it.y1 - it.y0 - 2), sp = 0.4 + hr(k, 32);
        var xx = lo + frac(hr(k, 33) + now * 0.00002 * sp) * (hi - lo), ln = (4 + 12 * hr(k, 34)) * S * (0.5 + 0.5 * Math.sin(now * 0.002 * sp + k * 1.7));
        if (ln > 0.5) c.rect(xx, yy, ln, Math.max(0.8, S));
      }
      c.fill(); c.globalAlpha = 1; return;
    }
    case 'sails': {
      a = now * 0.0008 * it.sp + it.ph; var R = it.r;
      for (k = 0; k < 4; k++) {
        var an = a + k * PI / 2, ca = Math.cos(an), sa = Math.sin(an), nx = -sa, ny = ca;
        c.strokeStyle = it.cold; c.lineWidth = 2.2 * S; c.beginPath(); c.moveTo(x, it.y); c.lineTo(x + ca * R, it.y + sa * R); c.stroke();
        var p0 = 0.22 * R, w = 0.2 * R;
        c.fillStyle = it.col; c.beginPath(); c.moveTo(x + ca * p0, it.y + sa * p0); c.lineTo(x + ca * R, it.y + sa * R); c.lineTo(x + ca * R + nx * w, it.y + sa * R + ny * w); c.lineTo(x + ca * p0 + nx * w * 0.8, it.y + sa * p0 + ny * w * 0.8); c.closePath(); c.fill();
        c.lineWidth = 0.8 * S; c.beginPath(); for (var q = 1; q < 4; q++) { var t = p0 + (R - p0) * q / 4; c.moveTo(x + ca * t, it.y + sa * t); c.lineTo(x + ca * t + nx * w * 0.9, it.y + sa * t + ny * w * 0.9); } c.stroke();
      }
      c.fillStyle = it.cold; c.beginPath(); c.arc(x, it.y, 3 * S, 0, TAU); c.fill(); return;
    }
    case 'wheel': {
      a = now * 0.0012 * it.sp; c.strokeStyle = it.col; c.lineWidth = 2.2 * S; c.beginPath(); c.arc(x, it.y, it.r, 0, TAU); c.stroke();
      c.lineWidth = 1.3 * S; c.beginPath(); for (k = 0; k < 8; k++) { var an2 = a + k / 8 * TAU; c.moveTo(x, it.y); c.lineTo(x + Math.cos(an2) * it.r * 1.18, it.y + Math.sin(an2) * it.r * 1.18); } c.stroke(); return;
    }
    case 'glow': {
      var f = 0.6 + 0.4 * Math.sin(now * 0.003 * it.sp + it.ph) * Math.sin(now * 0.0017 * it.sp + it.ph * 2);
      glow(c, x, it.y, it.r, it.col, it.a * f, true); return;
    }
    case 'flame': {
      if (it.a <= 0.02) return;
      var fl = 0.8 + 0.2 * Math.sin(now * 0.02 + it.ph) + 0.1 * Math.sin(now * 0.033 + it.ph * 3), s = it.s * fl;
      c.globalAlpha = it.a; c.globalCompositeOperation = 'lighter';
      glow(c, x, it.y - s * 0.4, s * 2.4, WARM, 0.35, false);
      c.fillStyle = 'rgba(255,140,40,0.9)'; c.beginPath(); c.moveTo(x - s * 0.4, it.y); c.quadraticCurveTo(x - s * 0.45, it.y - s * 0.6, x + Math.sin(now * 0.01 + it.ph) * s * 0.15, it.y - s * 1.3); c.quadraticCurveTo(x + s * 0.45, it.y - s * 0.6, x + s * 0.4, it.y); c.fill();
      c.fillStyle = 'rgba(255,230,150,0.9)'; c.beginPath(); c.moveTo(x - s * 0.2, it.y); c.quadraticCurveTo(x - s * 0.2, it.y - s * 0.4, x, it.y - s * 0.75); c.quadraticCurveTo(x + s * 0.2, it.y - s * 0.4, x + s * 0.2, it.y); c.fill();
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; return;
    }
    case 'candle': {
      var fk = 0.75 + 0.25 * Math.sin(now * 0.025 + it.ph) * Math.sin(now * 0.011 + it.ph);
      c.globalCompositeOperation = 'lighter';
      glow(c, x, it.y - 2 * S, 9 * S * fk, WARM, 0.35, false);
      c.fillStyle = 'rgba(255,214,130,0.95)'; ell(c, x, it.y - 2.2 * S, 1.3 * S, 2.8 * S * fk); c.fill();
      c.globalCompositeOperation = 'source-over'; return;
    }
    case 'smoke': {
      c.fillStyle = it.col; var N = 7;
      for (k = 0; k < N; k++) {
        var ph = frac(now * 0.00018 * it.sp + k / N), yy2 = it.y - ph * it.hgt, xx2 = x + Math.sin(ph * 4 + k) * 5 * it.s + ph * 26 * it.s, rr = (3 + ph * 16) * it.s;
        c.globalAlpha = (1 - ph) * ph * 1.1; c.beginPath(); c.arc(xx2, yy2, rr, 0, TAU); c.fill();
      }
      c.globalAlpha = 1; return;
    }
    case 'eyes': {
      var bl = frac(now * 0.00025); if (bl > 0.93 && bl < 0.96) return;
      var ey = it.y + Math.sin(now * 0.0007) * 1.5 * S, exx = x + Math.sin(now * 0.0003) * 4 * S;
      c.globalCompositeOperation = 'lighter'; glow(c, exx - it.gap / 2, ey, it.s * 4, [255, 200, 60], 0.4, false); glow(c, exx + it.gap / 2, ey, it.s * 4, [255, 200, 60], 0.4, false);
      c.fillStyle = 'rgba(255,220,90,1)'; ell(c, exx - it.gap / 2, ey, it.s, it.s * 0.6); c.fill(); ell(c, exx + it.gap / 2, ey, it.s, it.s * 0.6); c.fill();
      c.globalCompositeOperation = 'source-over'; return;
    }
    case 'wisp': {
      var wx = x + Math.sin(now * 0.0006 + it.ph) * it.r * 2, wy = it.y + Math.sin(now * 0.0011 + it.ph) * it.r * 0.7, wa = 0.25 + 0.15 * Math.sin(now * 0.002 + it.ph);
      glow(c, wx, wy, it.r * 2.2, [150, 255, 190], wa, true); glow(c, wx, wy, it.r * 0.5, [220, 255, 230], wa * 1.8, true); return;
    }
    case 'blink': {
      var on = frac(now * 0.0008) < 0.5; if (!on) return;
      glow(c, x, it.y, it.s * 5, [255, 70, 50], 0.5, true); c.fillStyle = 'rgba(255,120,90,1)'; c.beginPath(); c.arc(x, it.y, it.s, 0, TAU); c.fill(); return;
    }
  }
}

/* ---------------- sky, clouds, fog, vignette ---------------- */
function buildSky(P) {
  var w = P.w, h = P.h, g = P.g, S = P.S, cv = makeCanvas(w * P.dpr, h * P.dpr), c = cv.getContext('2d'), t = g.time;
  c.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  var gr = c.createLinearGradient(0, 0, 0, P.gy);
  gr.addColorStop(0, css(g.top)); gr.addColorStop(0.42, css(g.mid)); gr.addColorStop(0.72, css(g.hor)); gr.addColorStop(1, css(mix(g.hor, g.haze, 0.4)));
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  var starA = (g.night * 0.9 + g.dawn * 0.25) * (1 - g.over);
  if (starA > 0.02) { var r = rngFor(P.tk, 'stars', 0); c.fillStyle = '#ffffff'; for (var k = 0; k < 170; k++) { var sx = r() * w, sy = r() * h * 0.6, sz = r() < 0.1 ? 1.7 : 1; c.globalAlpha = starA * (0.25 + 0.75 * r()) * (1 - sy / (h * 0.62)); c.fillRect(sx, sy, sz * S, sz * S); } c.globalAlpha = 1; }
  var st = clamp(t / 0.8, 0, 1), sunVis = 1 - smooth(0.78, 0.87, t), sx2 = w * (0.12 + 0.76 * st), sy2 = h * (0.62 - 0.5 * Math.sin(PI * st));
  var low = g.dawn + g.dusk;
  if (sunVis > 0.01) {
    glow(c, sx2, sy2, h * (0.3 + 0.3 * low), g.sun, (0.16 + 0.22 * low) * sunVis * (1 - 0.55 * g.over), false);
    glow(c, sx2, sy2, h * 0.09, [255, 255, 245], 0.35 * sunVis * (1 - 0.7 * g.over), false);
    c.fillStyle = css(mix(g.sun, [255, 255, 255], 0.5), sunVis * (1 - 0.88 * g.over)); c.beginPath(); c.arc(sx2, sy2, h * 0.03, 0, TAU); c.fill();
  }
  if (low > 0.05) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(sx2, P.gy * 0.72); c.scale(3.2, 1); glow(c, 0, 0, h * 0.22, g.sun, 0.22 * low * (1 - 0.5 * g.over), false); c.restore(); }
  var mv = smooth(0.82, 0.95, t) * (1 - 0.75 * g.over);
  if (mv > 0.01) {
    var mx = w * 0.76, my = h * 0.17, mr = h * 0.042;
    glow(c, mx, my, mr * 6, [200, 215, 255], 0.22 * mv, true);
    c.fillStyle = css([240, 238, 225], mv); c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    c.fillStyle = css([190, 190, 185], 0.35 * mv); c.beginPath(); c.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.22, 0, TAU); c.arc(mx + mr * 0.25, my + mr * 0.3, mr * 0.16, 0, TAU); c.arc(mx + mr * 0.35, my - mr * 0.35, mr * 0.1, 0, TAU); c.fill();
  }
  c.save(); c.translate(w / 2, h * 0.5); c.scale(w / h * 0.62, 1);
  var rg = c.createRadialGradient(0, 0, h * 0.45, 0, 0, h * 0.95); rg.addColorStop(0, 'rgba(6,6,12,0)'); rg.addColorStop(1, 'rgba(6,6,12,0.28)');
  c.fillStyle = rg; c.fillRect(-h, -h, 2 * h, 2 * h); c.restore();
  return { cv: cv };
}
function cloudTile(e) {
  var c = e.ctx, g = e.g, h = e.h, wthr = g.weather;
  var n = wthr === 'rain' ? 8 : wthr === 'snow' ? 6 : wthr === 'fog' ? 2 : wthr === 'embers' ? 5 : 3;
  var lit = mix(mix(g.hor, [255, 255, 255], 0.45), g.sun, 0.25 * (g.dawn + g.dusk)), shade = mix(g.top, g.hor, 0.45);
  if (wthr === 'rain' || wthr === 'snow') { lit = mix(lit, g.mid, 0.6); shade = mix(shade, g.top, 0.3); }
  if (wthr === 'embers') { lit = mix(lit, [120, 80, 70], 0.5); shade = mix(shade, [50, 30, 30], 0.5); }
  lit = mix(lit, g.top, g.night * 0.55); shade = mix(shade, g.top, g.night * 0.4);
  for (var j = e.i - 1; j <= e.i + 1; j++) {
    var r = rngFor(e.tk + wthr, 'cloud', j), dx = (j - e.i) * e.TW;
    for (var k = 0; k < n; k++) {
      var cx = dx + r() * e.TW, cy = h * (0.08 + 0.32 * r()), cw = h * (0.25 + 0.4 * r()) * (wthr === 'rain' ? 1.5 : 1), ch = cw * (0.16 + 0.08 * r()), np = 6 + Math.floor(r() * 4);
      var puffs = [];
      for (var q = 0; q < np; q++) { var t = q / (np - 1), px = cx - cw / 2 + t * cw, pr = ch * (0.5 + 0.7 * Math.sin(PI * t)) * (0.7 + 0.5 * r()); puffs.push(px, cy - pr * 0.25, pr); }
      c.save(); c.beginPath(); c.rect(cx - cw, cy - cw, cw * 2, cw + ch * 0.25); c.clip();
      c.beginPath(); for (q = 0; q < puffs.length; q += 3) { c.moveTo(puffs[q] + puffs[q + 2], puffs[q + 1]); c.arc(puffs[q], puffs[q + 1], puffs[q + 2], 0, TAU); }
      var cg = c.createLinearGradient(0, cy - ch * 1.2, 0, cy + ch * 0.25); cg.addColorStop(0, css(lit, 0.92)); cg.addColorStop(0.55, css(mix(lit, shade, 0.35), 0.9)); cg.addColorStop(1, css(shade, 0.85));
      c.fillStyle = cg; c.fill();
      c.restore();
    }
  }
}
function fogTile(e) {
  var c = e.ctx, g = e.g, h = e.h, col = mix(g.haze, [235, 238, 240], 0.35 * g.L);
  for (var j = e.i - 1; j <= e.i + 1; j++) {
    var r = rngFor(e.tk, e.layer, j), dx = (j - e.i) * e.TW;
    for (var k = 0; k < 12; k++) {
      var x = dx + r() * e.TW, y = e.layer === 'fogA' ? h * (0.62 + 0.12 * r()) : e.gt + h * (0.0 + 0.06 * r()), rx = h * (0.3 + 0.35 * r()), ry = h * (0.05 + 0.05 * r());
      c.save(); c.translate(x, y); c.scale(1, ry / rx); glow(c, 0, 0, rx, col, 0.55, false); c.restore();
    }
  }
}
function buildForeMask(P) {
  var w = P.w, h = P.h, y0 = Math.floor(P.foreY0), bh = h - y0, cv = makeCanvas(w * P.dpr, bh * P.dpr), c = cv.getContext('2d');
  c.setTransform(P.dpr, 0, 0, P.dpr, 0, -y0 * P.dpr);
  var gr = c.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.1, 'rgba(0,0,0,1)'); gr.addColorStop(0.22, 'rgba(0,0,0,0)'); gr.addColorStop(0.78, 'rgba(0,0,0,0)'); gr.addColorStop(0.9, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = gr; c.fillRect(0, y0, w, bh);
  var vg = c.createLinearGradient(0, P.gy, 0, P.gy + 0.04 * h); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = vg; c.fillRect(0, P.gy, w, h - P.gy);
  return { cv: cv, y0: y0, h: bh };
}

/* ---------------- tiles ---------------- */
var BANDS = {
  cloud: function (P) { return [0, 0.5 * P.h]; },
  far: function (P) { return [(TER[P.tk].farTop || 0.3) * P.h, P.gt + 0.07 * P.h]; },
  mid: function (P) { return [(TER[P.tk].midTop || 0) * P.h, P.gt + 0.08 * P.h]; },
  ground: function (P) { return [P.gt - 0.05 * P.h, P.h]; },
  props: function (P) { return [P.gt - 0.16 * P.h, P.h]; },
  fore: function (P) { return [P.foreY0, P.h]; },
  fogA: function (P) { return [0.45 * P.h, P.h]; },
  fogB: function (P) { return [0.6 * P.h, P.h]; }
};
function buildTile(layer, P, i) {
  var b = BANDS[layer](P), y0 = Math.floor(b[0]), y1 = Math.ceil(b[1]);
  var cv = makeCanvas(P.TW * P.dpr, (y1 - y0) * P.dpr), ctx = cv.getContext('2d');
  ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, -y0 * P.dpr);
  var e = { ctx: ctx, tk: P.tk, layer: layer, i: i, x0: i * P.TW, TW: P.TW, w: P.w, h: P.h, S: P.S, gy: P.gy, gt: P.gt, g: P.g, anim: [], y0: y0, y1: y1, seedBase: strHash(P.tk) & 0xffff };
  if (layer === 'cloud') cloudTile(e);
  else if (layer === 'fogA' || layer === 'fogB') fogTile(e);
  else if (layer === 'fore') {
    foreLayer(e);
    var bl = makeCanvas(cv.width, cv.height), bc = bl.getContext('2d');
    bc.filter = 'blur(' + (1.4 * P.S * P.dpr).toFixed(1) + 'px)'; bc.drawImage(cv, 0, 0); cv = bl;
  }
  else { var fn = TER[P.tk][layer]; if (fn) fn(e); }
  if (layer === 'ground') {
    ctx.setTransform(P.dpr, 0, 0, P.dpr, 0, -y0 * P.dpr);
    var vg = ctx.createLinearGradient(0, P.gt - 0.02 * P.h, 0, P.h); vg.addColorStop(0, 'rgba(8,8,14,0)'); vg.addColorStop(0.6, 'rgba(8,8,14,0.18)'); vg.addColorStop(1, 'rgba(8,8,14,0.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, P.gt - 0.02 * P.h, P.TW, P.h);
  }
  return { cv: cv, y0: y0, h: y1 - y0, anim: e.anim };
}
function tileKey(layer, P, i) { return P.key + '|' + layer + '|' + i; }
function getTile(layer, P, i) {
  var k = tileKey(layer, P, i), t = cget(k);
  if (!t) t = cput(k, buildTile(layer, P, i));
  return t;
}
var PCACHE = {};
function params(tk, tb, weather, w, h, gyF, dpr) {
  var key = tk + '|' + tb + '|' + weather + '|' + w + 'x' + h + '|' + gyF + '|' + dpr;
  var P = PCACHE[key]; if (P) return P;
  var gy = gyF * h;
  P = { key: key, tk: tk, tb: tb, weather: weather, w: w, h: h, dpr: dpr, S: h / 540, TW: Math.round(2 * h), gy: gy, gt: gy - 0.105 * h, g: makeGrade(tk, tb / TIME_STEPS, weather) };
  P.foreY0 = Math.floor(0.7 * h);
  PCACHE[key] = P;
  var ks = Object.keys(PCACHE); if (ks.length > 64) delete PCACHE[ks[0]];
  return P;
}
var TIME_STEPS = 48;

function blitLayer(ctx, layer, rate, P, scroll, now, drift) {
  var off = scroll * rate + (drift || 0), TW = P.TW, w = P.w;
  var base = Math.round(off * P.dpr) / P.dpr;
  var v0 = Math.floor(off / TW), v1 = Math.floor((off + w) / TW), i, t, sx;
  for (i = v0; i <= v1; i++) { t = getTile(layer, P, i); sx = i * TW - base; ctx.drawImage(t.cv, sx, t.y0, TW, t.h); }
  for (i = v0 - 1; i <= v1 + 1; i++) {
    t = (i < v0 || i > v1) ? cget(tileKey(layer, P, i)) : getTile(layer, P, i);
    if (!t) { (function (ii) { prefetch(tileKey(layer, P, ii), function () { return buildTile(layer, P, ii); }); })(i); continue; }
    sx = i * TW - base;
    for (var k = 0; k < t.anim.length; k++) drawAnim(ctx, t.anim[k], sx, now, P);
  }
  (function (a, b) { prefetch(tileKey(layer, P, a), function () { return buildTile(layer, P, a); }); prefetch(tileKey(layer, P, b), function () { return buildTile(layer, P, b); }); })(v1 + 2, v0 - 2);
}

/* ---------------- weather particles ---------------- */
function weatherFx(ctx, P, weather, scroll, now) {
  var w = P.w, h = P.h, S = P.S, g = P.g, k, n, x, y, sp;
  if (weather === 'rain') {
    n = Math.round(w * h / 2600);
    ctx.strokeStyle = css(mix(g.hor, [255, 255, 255], 0.45), 0.32); ctx.lineWidth = Math.max(1, 1.1 * S); ctx.beginPath();
    for (k = 0; k < n; k++) { sp = 0.7 + 0.6 * hr(k, 3); y = frac(hr(k, 1) + now * 0.0013 * sp) * (h + 60 * S) - 30 * S; x = frac(hr(k, 2) - (scroll * 0.9 + y * 0.18) / (w + 40)) * (w + 40) - 20; var ln = (12 + 12 * sp) * S; ctx.moveTo(x, y); ctx.lineTo(x - ln * 0.18, y + ln); }
    ctx.stroke();
  } else if (weather === 'snow') {
    n = Math.round(w * h / 3200);
    ctx.fillStyle = 'rgba(250,252,255,0.85)'; ctx.beginPath();
    for (k = 0; k < n; k++) { sp = 0.5 + hr(k, 3); var sz = (0.8 + 1.6 * hr(k, 4)) * S * (0.6 + sp * 0.5); y = frac(hr(k, 1) + now * 0.00009 * sp) * (h + 20) - 10; x = frac(hr(k, 2) - scroll * 0.7 * sp / w) * (w + 40) - 20 + Math.sin(now * 0.0011 * sp + k) * 9 * S; ctx.moveTo(x + sz, y); ctx.arc(x, y, sz, 0, TAU); }
    ctx.fill();
  } else if (weather === 'embers') {
    n = Math.round(w * h / 9000);
    ctx.globalCompositeOperation = 'lighter';
    var p1 = new Path2D(), p2 = new Path2D();
    for (k = 0; k < n; k++) {
      sp = 0.5 + hr(k, 3); var life = frac(hr(k, 1) + now * 0.00011 * sp); y = h * 1.02 - life * h * 1.05;
      x = frac(hr(k, 2) - scroll * 0.8 / w) * (w + 40) - 20 + Math.sin(now * 0.0014 * sp + k * 2.3) * 16 * S + life * 30 * S;
      var fl = (0.5 + 0.5 * Math.sin(now * 0.012 * sp + k)) * (1 - life), rr = (0.9 + 1.4 * hr(k, 5)) * S;
      if (fl < 0.08) continue;
      p1.moveTo(x + rr * 3.5, y); p1.arc(x, y, rr * 3.5, 0, TAU); p2.moveTo(x + rr, y); p2.arc(x, y, rr, 0, TAU);
    }
    ctx.fillStyle = 'rgba(255,110,30,0.16)'; ctx.fill(p1); ctx.fillStyle = 'rgba(255,200,110,0.9)'; ctx.fill(p2);
    ctx.globalCompositeOperation = 'source-over';
  }
}

/* ---------------- public draw ---------------- */
var foreBuf = null;
function draw(ctx, w, h, opts) {
  opts = opts || {};
  var tk = TER[opts.terrain] ? opts.terrain : 'road';
  var time = opts.time == null ? 0.5 : clamp(+opts.time, 0, 1);
  var weather = opts.weather || 'clear', dressing = opts.dressing || 'none';
  var scroll = +opts.scroll || 0, now = opts.now != null ? +opts.now : (root.performance ? performance.now() : Date.now());
  var L = opts.layers || {}, on = function (k) { return L[k] !== false; };
  var gyF = opts.groundY || 0.94;
  var tr = ctx.getTransform ? ctx.getTransform() : null, dpr = tr ? Math.round(Math.abs(tr.a) * 4) / 4 || 1 : 1;
  w = Math.round(w); h = Math.round(h);
  var P = params(tk, Math.round(time * TIME_STEPS), weather, w, h, gyF, dpr);
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  if (on('sky')) {
    var sk = cget(P.key + '|sky') || cput(P.key + '|sky', buildSky(P));
    ctx.drawImage(sk.cv, 0, 0, w, h);
    blitLayer(ctx, 'cloud', 0, P, 0, now, now * 0.004 * P.S);
  }
  if (on('far')) blitLayer(ctx, 'far', 0.1, P, scroll, now);
  if (weather === 'fog') { ctx.globalAlpha = 0.85; blitLayer(ctx, 'fogA', 0.2, P, scroll, now, now * 0.008 * P.S); ctx.globalAlpha = 1; }
  if (on('mid')) blitLayer(ctx, 'mid', 0.35, P, scroll, now);
  if (weather === 'fog') { ctx.globalAlpha = 0.75; blitLayer(ctx, 'fogB', 0.6, P, scroll, now, now * 0.014 * P.S); ctx.globalAlpha = 1; }
  if (on('ground')) blitLayer(ctx, 'ground', 1, P, scroll, now);
  if (on('props')) blitLayer(ctx, 'props', 1, P, scroll, now);
  if (on('dressing') && dressing !== 'none' && DRESS[dressing]) drawDressing(ctx, P, dressing, scroll - (+opts.dressingAt || 0), now);
  weatherFx(ctx, P, weather, scroll, now);
  if (on('fore')) {
    var fm = cget(P.key + '|fmask') || cput(P.key + '|fmask', buildForeMask(P));
    var bw = Math.ceil(w * dpr), bh = Math.ceil(fm.h * dpr);
    if (!foreBuf) foreBuf = makeCanvas(bw, bh);
    if (foreBuf.width !== bw || foreBuf.height !== bh) { foreBuf.width = bw; foreBuf.height = bh; }
    var fc = foreBuf.getContext('2d');
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalCompositeOperation = 'source-over'; fc.clearRect(0, 0, bw, bh);
    fc.setTransform(dpr, 0, 0, dpr, 0, -fm.y0 * dpr);
    blitLayer(fc, 'fore', 1.4, P, scroll, now);
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalCompositeOperation = 'destination-in'; fc.drawImage(fm.cv, 0, 0); fc.globalCompositeOperation = 'source-over';
    ctx.drawImage(foreBuf, 0, fm.y0, w, fm.h);
  }
  ctx.restore();
}
function drawDressing(ctx, P, dk, rel, now) {
  var w = P.w, cw = Math.round(0.42 * w), x0 = 0.55 * w - rel;
  if (x0 > w || x0 + cw < 0) return;
  var key = P.key + '|dress|' + dk, d = cget(key);
  if (!d) {
    var y0 = Math.floor(0.3 * P.h), cv = makeCanvas(cw * P.dpr, (P.h - y0) * P.dpr), c = cv.getContext('2d');
    c.setTransform(P.dpr, 0, 0, P.dpr, 0, -y0 * P.dpr);
    var e = { ctx: c, h: P.h, w: w, S: P.S, g: P.g, gt: P.gt, gy: P.gy, cw: cw, anim: [] };
    DRESS[dk](e);
    d = cput(key, { cv: cv, y0: y0, h: P.h - y0, cw: cw, anim: e.anim });
  }
  var bx = Math.round(x0 * P.dpr) / P.dpr;
  ctx.drawImage(d.cv, bx, d.y0, d.cw, d.h);
  for (var k = 0; k < d.anim.length; k++) drawAnim(ctx, d.anim[k], bx, now, P);
}

var TERRAINS = ['marsh', 'mill', 'road', 'chapel', 'quarry', 'fort', 'ashwoods', 'ford'].map(function (k) { return { key: k, name: TER[k].name, blurb: TER[k].blurb }; });
var DRESSINGS = [
  { key: 'none', name: 'No camp' }, { key: 'greenskins', name: 'Greenskin camp' }, { key: 'bandits', name: 'Bandit camp' }, { key: 'cultists', name: 'Cult circle' },
  { key: 'undead', name: 'Graveyard' }, { key: 'beasts', name: 'Beast den' }, { key: 'constructs', name: 'Machine wreck' }
];
root.Places = { TERRAINS: TERRAINS, DRESSINGS: DRESSINGS, WEATHERS: ['clear', 'fog', 'rain', 'snow', 'embers'], draw: draw, clearCache: function () { CACHE.clear(); PCACHE = {}; } };
})(typeof window !== 'undefined' ? window : this);
