// E-0397: particles and trails at shipped quality. PixiJS (WebGL): textured particles generated in code, additive blending under a bloom
// pass, mesh ribbon trails swept from the E-0396 anchors, heat haze, glow outlines. The game's own frames; stand-in sound.
(async () => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const opt = { speed: 1, light: .74, bloom: true, count: 1, snd: true };
const stageEl = $('#stage'), bgc = $('#bg'), hud = $('#hud');
if (!window.PIXI || !PIXI.filters || !PIXI.filters.AdvancedBloomFilter) { stageEl.appendChild(Object.assign(document.createElement('div'), { className: 'err', textContent: 'WebGL libraries did not load.' })); return; }

// ------------------------------------------------------------------ sound: browser stand-ins (the game uses the free packs, point 192)
const SFX = (() => {
  let ac = null, master = null, nbuf = null;
  const ctx = () => { if (!opt.snd) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch { return null; } return ac; };
  const buf = a => { if (nbuf) return nbuf; nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nbuf; };
  const sl = d => d / opt.speed;
  function noise(dur, type, f0, f1, g = .5, delay = 0, q = 1) { const a = ctx(); if (!a) return; dur = sl(dur); const t = a.currentTime + sl(delay), s = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain(); s.buffer = buf(a); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .008); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl).connect(gn).connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
  function tone(f0, f1, dur, type = 'sine', g = .4, delay = 0) { const a = ctx(); if (!a) return; dur = sl(dur); const t = a.currentTime + sl(delay), o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .006); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(master); o.start(t); o.stop(t + dur + .02); }
  return {
    unlock: ctx,
    ignite() { noise(.5, 'bandpass', 300, 2400, .35, 0, .8); noise(.6, 'lowpass', 600, 1800, .2); },
    whoosh(f) { noise(.2, 'bandpass', 500, 4200, .45, 0, 1.4); if (f) noise(.35, 'bandpass', 800, 2000, .3, .03); },
    boom(el) { tone(150, 40, .22, 'sine', .9); noise(.14, 'lowpass', 3000, 250, .6); if (el === 'Fire') noise(.6, 'bandpass', 600, 2400, .45, .02); },
    frost() { noise(.35, 'highpass', 6000, 3000, .25); [2093, 2637, 3136].forEach((f, i) => tone(f, f, .3, 'sine', .07, i * .03)); },
    twang() { tone(196, 150, .25, 'square', .12); tone(392, 300, .18, 'triangle', .1); noise(.06, 'highpass', 3000, 2000, .25); },
    charge() { tone(220, 880, .65, 'sine', .14); tone(330, 1320, .65, 'triangle', .07); },
    beam() { tone(660, 330, .45, 'sawtooth', .07); noise(.45, 'bandpass', 1200, 400, .3, 0, 1.5); tone(990, 990, .4, 'sine', .1); },
    shield() { [880, 1108, 1318].forEach((f, i) => tone(f, f, .5, 'sine', .07, i * .04)); },
    zap() { for (let i = 0; i < 5; i++) noise(.06, 'highpass', 5000, 2000, .3, i * .05); tone(120, 60, .3, 'sawtooth', .2); },
    heavy() { tone(110, 38, .32, 'sine', 1); noise(.3, 'lowpass', 1500, 90, .6); noise(.08, 'highpass', 4000, 3000, .3); },
    bubble() { for (let i = 0; i < 5; i++) tone(rnd(300, 600), rnd(700, 900), .07, 'sine', .08, i * .08); noise(.4, 'lowpass', 800, 300, .15); },
  };
})();

// ------------------------------------------------------------------ the app and its layers
const app = new PIXI.Application({ backgroundAlpha: 0, antialias: true, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, resizeTo: stageEl });
stageEl.insertBefore(app.view, hud);
const ADD = PIXI.BLEND_MODES.ADD, NORMAL = PIXI.BLEND_MODES.NORMAL;
const CMF = PIXI.ColorMatrixFilter || PIXI.filters.ColorMatrixFilter, DF = PIXI.DisplacementFilter || PIXI.filters.DisplacementFilter;
const world = new PIXI.Container(); app.stage.addChild(world);
const backAdd = new PIXI.Container(), decals = new PIXI.Container(), unitsL = new PIXI.Container(), smokeL = new PIXI.Container(), glowL = new PIXI.Container(), flashL = new PIXI.Container();
world.addChild(decals, backAdd, unitsL, smokeL, glowL, flashL);
const bloom = new PIXI.filters.AdvancedBloomFilter({ threshold: .2, bloomScale: 1.15, brightness: 1.05, blur: 7, quality: 6 });
const bloomB = new PIXI.filters.AdvancedBloomFilter({ threshold: .2, bloomScale: 1, brightness: 1, blur: 6, quality: 5 });
const setBloom = () => { glowL.filters = opt.bloom ? [bloom] : null; backAdd.filters = opt.bloom ? [bloomB] : null; };
setBloom();
let W = 0, H = 0, GY = 0;
function resize() { W = stageEl.clientWidth; H = stageEl.clientHeight; GY = H * .95; const d = Math.min(2, devicePixelRatio || 1); bgc.width = Math.round(W * d); bgc.height = Math.round(H * d); Object.values(U).forEach(place); }

// ------------------------------------------------------------------ textures, generated in code (what a VFX artist would paint)
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let o = 0; o < 4; o++) { s += a * vnoise(x * f, y * f); f *= 2; a *= .5; } return s; };
function pixels(w, h, fn) { const [c, g] = cv(w, h), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, gg, b, a] = fn(x / w, y / h, x, y), i = (y * w + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = a; } g.putImageData(im, 0, 0); return c; }
const T = {};
T.glow = PIXI.Texture.from(pixels(64, 64, (u, v) => { const d = Math.hypot(u - .5, v - .5) * 2, a = Math.max(0, 1 - d); return [255, 255, 255, 255 * a * a]; }));
T.core = PIXI.Texture.from(pixels(32, 32, (u, v) => { const d = Math.hypot(u - .5, v - .5) * 2, a = Math.max(0, 1 - d); return [255, 255, 255, 255 * Math.pow(a, 3.5)]; }));
T.streak = PIXI.Texture.from(pixels(128, 20, (u, v) => { const a = Math.pow(u, 1.6) * Math.exp(-Math.pow((v - .5) * 5, 2)); return [255, 255, 255, 255 * a]; }));
T.smoke = [0, 1, 2].map(s => PIXI.Texture.from(pixels(96, 96, (u, v) => { const d = Math.hypot(u - .5, v - .5) * 2, n = fbm(u * 4 + s * 7, v * 4 + s * 3), a = clamp((1 - d) * 1.6 - (1 - n) * 1.1, 0, 1); return [255, 255, 255, 255 * a]; })));
T.flame = Array.from({ length: 16 }, (_, f) => PIXI.Texture.from(pixels(64, 96, (u, v) => {
  const t = f / 16, wdt = .2 + .26 * Math.pow(v, .8), dx = (u - .5) / wdt, dy = (v - .74) / (v < .74 ? .62 : .3), r = Math.hypot(dx, dy);
  const n = fbm(u * 3.6 + 3.1, v * 3.2 + t * 2.6), e = clamp(1.15 - r - (n - .5) * 1.1 - t * .55, 0, 1), I = Math.pow(e, 1.25);
  const R = 255, G = clamp(40 + I * 300, 0, 255), B = clamp(I * I * 330 - 90, 0, 255), a = clamp(e * 2.2, 0, 1) * (1 - t * .3);
  return [R, G, B, 255 * a];
})));
T.ring = PIXI.Texture.from(pixels(128, 128, (u, v) => { const d = Math.hypot(u - .5, v - .5) * 2, a = Math.exp(-Math.pow((d - .82) * 12, 2)); return [255, 255, 255, 255 * a]; }));
T.star = PIXI.Texture.from(pixels(64, 64, (u, v) => { const x = Math.abs(u - .5) * 2, y = Math.abs(v - .5) * 2, a = Math.max(Math.exp(-x * 14) * (1 - y), Math.exp(-y * 14) * (1 - x), Math.max(0, 1 - Math.hypot(x, y) * 2.4)); return [255, 255, 255, 255 * clamp(a, 0, 1)]; }));
T.shard = PIXI.Texture.from(pixels(24, 48, (u, v) => { const x = Math.abs(u - .5) * 2, y = Math.abs(v - .5) * 2, a = x + y < 1 ? 1 - (x + y) * .4 : 0; return [235, 248, 255, 255 * a]; }));
T.chunk = PIXI.Texture.from(pixels(24, 24, (u, v) => { const x = Math.abs(u - .5) * 2, y = Math.abs(v - .5) * 2, a = Math.max(x, y * 1.2) < .9 ? 1 : 0, s = 140 + 60 * hash(Math.floor(u * 6), Math.floor(v * 6)); return [s * .8, s * .7, s * .6, 255 * a]; }));
T.drop = PIXI.Texture.from(pixels(24, 24, (u, v) => { const d = Math.hypot(u - .5, v - .5) * 2, a = d < .8 ? 1 : Math.max(0, (1 - d) * 5); return [255, 255, 255, 255 * a]; }));
// the ribbon: transparent at the tail (u 0), hot at the head (u 1); across, the outer edge (v 1) burns brightest
T.ribbon = PIXI.Texture.from(pixels(256, 64, (u, v) => { const n = fbm(u * 9, v * 2.5), along = Math.pow(u, 1.3), across = Math.pow(v, 2.2) * (.55 + .45 * n) + Math.exp(-Math.pow((v - .9) * 14, 2)) * .9; return [255, 255, 255, 255 * clamp(along * across, 0, 1)]; }));
T.rune = (() => { const [c, g] = cv(256, 256); g.translate(128, 128); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 96, 0, 7); g.stroke();
  for (let i = 0; i < 24; i++) { g.save(); g.rotate(i / 24 * Math.PI * 2); g.fillStyle = '#fff'; g.fillRect(-2, -116, 4, i % 3 ? 12 : 20); g.restore(); }
  g.lineWidth = 2.5; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI * 2 + k * Math.PI / 3 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 94, Math.sin(a) * 94); } g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 107, Math.sin(a) * 107, 6, 0, 7); g.stroke(); } return PIXI.Texture.from(c); })();
T.hex = PIXI.Texture.from(pixels(160, 200, (u, v) => { const x = (u - .5) * 2, y = (v - .5) * 2, d = Math.hypot(x, y * 1.0); if (d > 1) return [0, 0, 0, 0]; const edge = Math.pow(d, 6), hx = u * 9, hy = v * 9 * 1.15 + (Math.floor(hx) % 2) * .5, hex = Math.max(Math.abs(hx - Math.round(hx)), Math.abs(hy - Math.round(hy))) > .44 ? .35 : 0; return [255, 245, 200, 255 * clamp(edge + hex * d * d + .04, 0, 1)]; }));
T.disp = PIXI.Texture.from(pixels(128, 128, (u, v) => [255 * fbm(u * 6, v * 6), 255 * fbm(u * 6 + 9, v * 6 + 4), 128, 255]));
T.disp.baseTexture.wrapMode = PIXI.WRAP_MODES.REPEAT;
// the game's frames
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const F = {}; for (const k of Object.keys(A)) F[k] = PIXI.Texture.from(await loadImg(A[k]));

// ------------------------------------------------------------------ clock: speed and hit-stop
let V = 0, freezeUntil = 0, gen = 0, timers = [], shakeA = 0, shakeT = 0;
const sleep = ms => { const g = gen; return new Promise((res, rej) => timers.push({ t: V + ms / 1000, fn: () => (g === gen ? res() : rej('stale')) })); };
const after = (ms, f) => { const g = gen; timers.push({ t: V + ms / 1000, fn: () => g === gen && f() }); };
const hitstop = ms => { freezeUntil = performance.now() + ms / opt.speed; };
const shake = (a, s = .28) => { shakeA = a; shakeT = s; };

// ------------------------------------------------------------------ particles: a small emitter (texture or flipbook, colour over life, size over life, stretch along velocity)
const live = [];
const hex = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const mix = (cols, k) => { const n = cols.length - 1, i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i, a = hex(cols[i]), b = hex(cols[Math.min(n, i + 1)]); return (Math.round(lerp(a[0], b[0], f)) << 16) | (Math.round(lerp(a[1], b[1], f)) << 8) | Math.round(lerp(a[2], b[2], f)); };
function emit(o) {
  const s = new PIXI.Sprite(Array.isArray(o.tex) ? o.tex[0] : o.tex); s.anchor.set(o.ax ?? .5, o.ay ?? .5); s.blendMode = o.blend === 'normal' ? NORMAL : ADD;
  (o.layer || glowL).addChild(s);
  const p = { s, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, g: o.g || 0, drag: o.drag || 0, life: o.life, t: 0, s0: o.s0 ?? 1, s1: o.s1 ?? o.s0 ?? 1, a: o.a ?? 1, fin: o.fin ?? .08, cols: o.cols || [0xffffff], rot: o.rot ?? 0, vr: o.vr || 0, stretch: o.stretch || 0, frames: Array.isArray(o.tex) ? o.tex : null, sy: o.sy ?? 1, follow: o.follow };
  live.push(p); return p;
}
const N = n => Math.max(1, Math.round(n * opt.count));
function stepParticles(dt) {
  for (let i = live.length - 1; i >= 0; i--) {
    const p = live[i]; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { p.s.destroy(); live.splice(i, 1); continue; }
    const dr = Math.max(0, 1 - p.drag * dt); p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const sc = lerp(p.s0, p.s1, k), al = p.a * Math.min(1, k / p.fin) * (1 - Math.pow(k, 2.2));
    p.s.position.set(p.x, p.y); p.s.alpha = al; p.s.tint = mix(p.cols, k);
    if (p.frames) p.s.texture = p.frames[Math.min(p.frames.length - 1, Math.floor(k * p.frames.length))];
    if (p.stretch) { const sp = Math.hypot(p.vx, p.vy); p.s.rotation = Math.atan2(p.vy, p.vx); p.s.scale.set(sc * (1 + sp * p.stretch), sc * p.sy); }
    else { p.s.rotation = p.rot; p.s.scale.set(sc, sc * p.sy); }
  }
}
// recipes (the colour ramps are the element's look)
const COL = { Fire: [0xffffff, 0xffe08a, 0xff8a2b, 0xd63a12, 0x401008], Frost: [0xffffff, 0xd8f6ff, 0x7fd3ff, 0x2e7fd0], Spirit: [0xffffff, 0xfff2b0, 0xffd45a, 0xd99a20], Storm: [0xffffff, 0xe6e0ff, 0x9f8cff, 0x5b45e0], Poison: [0xf0ffd0, 0xa8f060, 0x4fb030, 0x1d5a14], Steel: [0xffffff, 0xe8eef8, 0xaab6c8, 0x6a7280], Smoke: [0x6a5a50, 0x3a302a, 0x1a1612], Dust: [0xcab79a, 0x9a8668, 0x5a4c3a] };
function sparks(x, y, n, el, o = {}) { for (let i = 0; i < N(n); i++) { const a = (o.dir ?? rnd(0, 6.28)) + rnd(-1, 1) * (o.spread ?? 3.2), v = rnd(220, 760) * (o.v ?? 1); emit({ tex: T.streak, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, drag: 2.5, life: rnd(.22, .5), s0: rnd(.22, .4), s1: .05, stretch: .0016, sy: .9, cols: COL[el] }); } }
function embers(x, y, n, el, o = {}) { for (let i = 0; i < N(n); i++) emit({ tex: T.glow, x: x + rnd(-1, 1) * (o.rx ?? 20), y: y + rnd(-1, 1) * (o.ry ?? 14), vx: rnd(-80, 80), vy: -rnd(60, 220) * (o.up ?? 1), g: -40, drag: 1.2, life: rnd(.6, 1.4) * (o.life ?? 1), s0: rnd(.12, .26) * (o.size ?? 1), s1: .02, cols: COL[el].slice(1) }); }
function flames(x, y, n, o = {}) { for (let i = 0; i < N(n); i++) { const a = (o.dir ?? -Math.PI / 2) + rnd(-1, 1) * (o.spread ?? .9), v = rnd(60, 260) * (o.v ?? 1); emit({ tex: T.flame, x: x + rnd(-1, 1) * (o.rx ?? 10), y: y + rnd(-1, 1) * (o.ry ?? 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: -160, drag: 2, life: rnd(.35, .7) * (o.life ?? 1), s0: rnd(.7, 1.3) * (o.size ?? 1), s1: rnd(1.2, 1.9) * (o.size ?? 1), rot: rnd(-.3, .3), cols: o.cols || [0xffffff, 0xffd9a0, 0xff8a40], layer: o.layer, ay: .7, a: o.a ?? .85 }); } }
function smoke(x, y, n, o = {}) { for (let i = 0; i < N(n); i++) emit({ tex: T.smoke[i % 3], blend: 'normal', layer: smokeL, x: x + rnd(-1, 1) * (o.rx ?? 26), y: y + rnd(-1, 1) * (o.ry ?? 16), vx: rnd(-50, 50) + (o.vx ?? 0), vy: -rnd(30, 110) * (o.up ?? 1), drag: 1.5, life: rnd(.9, 1.8), s0: rnd(.5, .9) * (o.size ?? 1), s1: rnd(1.5, 2.4) * (o.size ?? 1), rot: rnd(0, 6), vr: rnd(-.8, .8), a: o.a ?? .55, fin: .15, cols: o.cols || COL.Smoke, sy: o.sy ?? 1 }); }
function ring(x, y, el, size = 1, o = {}) { emit({ tex: T.ring, x, y, life: o.life ?? .38, s0: .15 * size, s1: 2.4 * size, a: o.a ?? .95, fin: .02, cols: COL[el].slice(0, 3), sy: o.sy ?? 1 }); }
function glow(x, y, el, size = 1, life = .25, a = 1) { emit({ tex: T.glow, x, y, life, s0: 3.2 * size, s1: 4.4 * size, a, fin: .02, cols: COL[el].slice(0, 3) }); }
function stars(x, y, n, el, o = {}) { for (let i = 0; i < N(n); i++) emit({ tex: T.star, x: x + rnd(-1, 1) * (o.rx ?? 40), y: y + rnd(-1, 1) * (o.ry ?? 40), vx: rnd(-40, 40), vy: rnd(-60, 10), drag: 2, life: rnd(.4, .9), s0: rnd(.4, .9), s1: .1, rot: rnd(0, 1), vr: rnd(-3, 3), cols: COL[el].slice(0, 3) }); }
function screenFlash(col = 0xffffff, a = .35, ms = 140) { const g = new PIXI.Graphics(); g.beginFill(col).drawRect(0, 0, W, H).endFill(); g.blendMode = ADD; g.alpha = a; flashL.addChild(g); const t0 = V; const f = () => { const k = (V - t0) / (ms / 1000); if (k >= 1 || g.destroyed) { g.destroy(); return; } g.alpha = a * (1 - k); requestAnimationFrame(f); }; f(); }
function bloomKick(k = 2.2, ms = 260) { const b0 = 1.15; bloom.bloomScale = k; const t0 = V; const f = () => { const e = (V - t0) / (ms / 1000); bloom.bloomScale = e >= 1 ? b0 : lerp(k, b0, e); if (e < 1) requestAnimationFrame(f); }; f(); }

// ------------------------------------------------------------------ ribbon trails: a triangle strip between the blade's inner point and its tip, swept from the wind-up pose to the attack pose
function swing(u, el, from, to, ms, o = {}) {
  const NS = 28, verts = new Float32Array((NS + 1) * 4), uvs = new Float32Array((NS + 1) * 4), idx = new Uint16Array(NS * 6);
  for (let k = 0; k <= NS; k++) { uvs[k * 4] = k / NS; uvs[k * 4 + 1] = 0; uvs[k * 4 + 2] = k / NS; uvs[k * 4 + 3] = 1; }
  for (let k = 0; k < NS; k++) { const a = k * 2; idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], k * 6); }
  const meshes = [[COL[el][2], 1.12, .95], [COL[el][1], 1.0, .9], [0xffffff, .9, .8]].map(([tint, reach, al]) => {
    const g = new PIXI.MeshGeometry(new Float32Array(verts), uvs, idx), m = new PIXI.Mesh(g, new PIXI.MeshMaterial(T.ribbon)); m.blendMode = ADD; m.tint = tint; m.alpha = al; glowL.addChild(m); return { m, g, reach };
  });
  const [g0, t0] = from, [g1, t1] = to, ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a0 = ang(g0, t0); let d = ang(g1, t1) - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const l0 = len(g0, t0), l1 = len(g1, t1);
  const pose = (p, reach) => { const e = 1 - Math.pow(1 - p, 2.2), g = [lerp(g0[0], g1[0], e), lerp(g0[1], g1[1], e)], a = a0 + d * e, l = lerp(l0, l1, e) * reach; return [[g[0] + Math.cos(a) * l * .3, g[1] + Math.sin(a) * l * .3], [g[0] + Math.cos(a) * l, g[1] + Math.sin(a) * l]]; };
  const tSwing = ms / 1000, tFade = (o.fade ?? 260) / 1000, born = V;
  const tick = () => {
    if (meshes[0].m.destroyed) return;
    const t = V - born, head = clamp(t / tSwing, 0, 1), tail = t < tSwing ? Math.max(0, head - .9) : clamp((t - tSwing) / tFade, 0, 1);
    for (const { m, g, reach } of meshes) {
      const vb = g.getBuffer('aVertexPosition'), v = vb.data;
      for (let k = 0; k <= NS; k++) { const p = lerp(tail, head, k / NS), [inn, out] = pose(p, reach); v[k * 4] = inn[0]; v[k * 4 + 1] = inn[1]; v[k * 4 + 2] = out[0]; v[k * 4 + 3] = out[1]; }
      vb.update(); if (t > tSwing) m.alpha *= .93;
    }
    // sparks thrown off the moving tip
    if (t < tSwing && Math.random() < .9) { const [, out] = pose(head, 1); sparks(out[0], out[1], 2, el, { dir: a0 + d * head + Math.sign(d) * Math.PI / 2, spread: .6, v: .6 }); if (el === 'Fire') embers(out[0], out[1], 2, 'Fire', { rx: 4, ry: 4 }); }
    if (t > tSwing + tFade) { meshes.forEach(x => x.m.destroy()); return; }
    requestAnimationFrame(tick);
  };
  tick();
}

// ------------------------------------------------------------------ units: the game's frames, placed as in the mocks; anchors from anchors.json
const U = {};
const FH = u => (u.foe ? 768 : 512);
function place(u) {
  const uh = H * (H / W > .5 ? .36 : .45), h = uh * (u.foe ? 1.5 : 1), nw = 1.25 * uh, w = u.wide ? nw * 2 : nw, cx = u.x * W;
  const tex = u.sp.texture, k = h / tex.height;
  u.h = h; u.nw = nw; u.cx = cx; u.left = u.foe && u.wide ? cx + nw / 2 - w : cx - nw / 2;
  u.sp.scale.set(u.foe ? -k : k, k); u.sp.position.set((u.foe ? u.left + w : u.left) + u.dx, GY);
  u.shadow.clear().beginFill(0x000000, .35).drawEllipse(cx + u.dx, GY + 2, nw * .26, nw * .05).endFill();
}
function add(id, art, x, foe) { const u = { id, art, x, foe, dx: 0, f: 'idle', wide: false }; u.shadow = new PIXI.Graphics(); decals.addChild(u.shadow); u.sp = new PIXI.Sprite(F[`${art}-idle`]); u.sp.anchor.set(0, 1); unitsL.addChild(u.sp); U[id] = u; return u; }
function frame(u, f) { const t = F[`${u.art}-${f}`]; if (!t) return; u.f = f; u.wide = f === 'attack'; u.sp.texture = t; place(u); }
function anchor(u, name) { const a = ANCH[u.art]?.frames?.[u.f]?.[name]; if (!a) return null; const kf = u.h / FH(u), fw = u.wide ? 1280 : 640; return [(u.foe ? u.left + (fw - a[0]) * kf : u.left + a[0] * kf) + u.dx, GY - (FH(u) - a[1]) * kf]; }
const center = u => [u.cx + u.dx, GY - u.h * (u.foe ? .36 : .45)];
function lunge(u, dx, ms) { const d0 = u.dx, t0 = V; const f = () => { const k = clamp((V - t0) / (ms / 1000), 0, 1), e = 1 - Math.pow(1 - k, 3); u.dx = lerp(d0, dx, e); place(u); if (k < 1) requestAnimationFrame(f); }; f(); }
function flash(u, ms = 90) { const cm = new CMF(); cm.brightness(2.6, false); u.sp.filters = [cm]; after(ms, () => { u.sp.filters = u.keep || null; }); }
function tint(u, col, ms) { u.sp.tint = col; after(ms, () => { u.sp.tint = 0xffffff; }); }
function glowOutline(u, col, ms, strength = 2.5) { if (!PIXI.filters.GlowFilter) return; const gf = new PIXI.filters.GlowFilter({ distance: 14, outerStrength: strength, innerStrength: 0, color: col, quality: .25 }); u.keep = [gf]; u.sp.filters = u.keep; const t0 = V; const f = () => { if (u.keep?.[0] !== gf) return; gf.outerStrength = strength * (.75 + .25 * Math.sin((V - t0) * 8)); if (V - t0 < ms / 1000) requestAnimationFrame(f); else { u.keep = null; u.sp.filters = null; } }; f(); }
function haze(x, y, ms) {
  const ds = new PIXI.Sprite(T.disp); ds.anchor.set(.5); ds.position.set(x, y); ds.scale.set(1.6); ds.renderable = false; world.addChild(ds);
  const df = new DF(ds, 0); unitsL.filters = [df]; const t0 = V;
  const f = () => { const k = (V - t0) / (ms / 1000); if (k >= 1) { unitsL.filters = null; ds.destroy(); return; } df.scale.set(16 * Math.sin(k * Math.PI)); ds.y = y - k * 40; ds.rotation += .02; requestAnimationFrame(f); }; f();
}
function scorch(x, y, ms = 3000) { const g = new PIXI.Graphics(); g.beginFill(0x120a06, .55).drawEllipse(x, y, 70, 12).endFill(); g.filters = [new PIXI.BlurFilter(6)]; decals.addChild(g); const t0 = V; const f = () => { const k = (V - t0) / (ms / 1000); if (k >= 1) { g.destroy(); return; } g.alpha = 1 - k; requestAnimationFrame(f); }; f(); }
function num(u, text, badge, size = 26) { const c = center(u), n = document.createElement('div'); n.className = 'num'; n.innerHTML = `${badge ? `<span class="bw" style="background:${badge[1]}">${badge[0]}</span>` : ''}${text}`; n.style.setProperty('--fs', size + 'px'); n.style.left = (c[0] / W * 100) + '%'; n.style.top = ((GY - u.h * (u.foe ? .8 : .95) - 20) / H * 100) + '%'; hud.appendChild(n); setTimeout(() => n.remove(), 1500 / opt.speed); }
function cap(t) { $$('.cap', hud).forEach(c => c.remove()); if (t) { const c = document.createElement('div'); c.className = 'cap'; c.textContent = t; hud.appendChild(c); } }
// attached, continuous emitters (blade on fire, gathering light, burning, aura): run each frame until they end
const ATT = [];
function attach(life, fn) { ATT.push({ t: 0, life, fn }); }

// ------------------------------------------------------------------ the frame loop
const ctxBg = bgc.getContext('2d');
app.ticker.add(() => {
  const now = performance.now(), dtR = Math.min(.05, app.ticker.deltaMS / 1000), dt = now < freezeUntil ? 0 : dtR * opt.speed;
  V += dt;
  for (let i = 0; i < timers.length; i++) if (timers[i].t <= V) { const t = timers.splice(i--, 1)[0]; t.fn(); }
  for (let i = ATT.length - 1; i >= 0; i--) { const a = ATT[i]; a.t += dt; if (a.t >= a.life) { ATT.splice(i, 1); continue; } if (dt) a.fn(a, dt); }
  stepParticles(dt);
  if (shakeT > 0) { shakeT -= dtR; world.position.set(rnd(-1, 1) * shakeA * clamp(shakeT * 4, 0, 1), rnd(-1, 1) * shakeA * .5 * clamp(shakeT * 4, 0, 1)); } else world.position.set(0, 0);
  const d = Math.min(2, devicePixelRatio || 1); ctxBg.setTransform(d, 0, 0, d, 0, 0);
  if (window.Places) Places.draw(ctxBg, W, H, { terrain: 'ford', time: opt.light, weather: 'clear', dressing: 'greenskins', dressingAt: 0, scroll: 0, now, groundY: .95 });
});

const dbg = new PIXI.Graphics(); app.stage.addChild(dbg);
app.ticker.add(() => { dbg.clear(); if (location.hash !== '#debug') return; for (const u of Object.values(U)) for (const [n, c] of [['grip', 0x2f8cff], ['tip', 0xff2fc8], ['origin', 0x2fffb0], ['head', 0xffff00]]) { const p = anchor(u, n); if (p) dbg.lineStyle(3, c, 1).drawCircle(p[0], p[1], 8); } });
// ------------------------------------------------------------------ the cast
const B = add('brann', 'brann', .36), M = add('mira', 'mira', .23), L = add('lyse', 'lyse', .1), O = add('orc', 'orc', .74, true);
new ResizeObserver(resize).observe(stageEl); resize();
function reset() { gen++; timers = []; ATT.length = 0; live.splice(0).forEach(p => p.s.destroy()); glowL.removeChildren().forEach(c => c.destroy()); hud.innerHTML = ''; freezeUntil = 0; unitsL.filters = null; for (const u of Object.values(U)) { u.dx = 0; u.keep = null; u.sp.filters = null; u.sp.tint = 0xffffff; frame(u, 'idle'); } }

// ------------------------------------------------------------------ the demos
// a blade on fire: a glow streak laid along grip -> tip each frame, flames hugging the blade, embers off the tip (all from the anchors)
function bladeOnFire(u, secs) {
  const core = new PIXI.Sprite(T.streak), halo = new PIXI.Sprite(T.glow); for (const s of [halo, core]) { s.anchor.set(s === core ? 0 : .5, .5); s.blendMode = ADD; glowL.addChild(s); }
  core.tint = 0xffd080; halo.tint = 0xff6a20;
  attach(secs, (a) => {
    if (core.destroyed || halo.destroyed) return; const g = anchor(u, 'grip'), t = anchor(u, 'tip'); if (!g || !t) return;
    const b0 = [lerp(g[0], t[0], .2), lerp(g[1], t[1], .2)], L = Math.hypot(t[0] - b0[0], t[1] - b0[1]), ang = Math.atan2(t[1] - b0[1], t[0] - b0[0]), fl = .85 + .15 * Math.sin(V * 37), fade = Math.min(1, a.t / .12, (a.life - a.t) / .2);
    core.position.set(...b0); core.rotation = ang; core.scale.set(L / 128, .55 * fl); core.alpha = .9 * fade;
    halo.position.set(lerp(b0[0], t[0], .55), lerp(b0[1], t[1], .55)); halo.rotation = ang; halo.scale.set(L / 40, .9 * fl); halo.alpha = .55 * fade;
    for (let i = 0; i < N(2); i++) { const s = rnd(.25, 1); emit({ tex: T.flame, x: lerp(g[0], t[0], s) + rnd(-3, 3), y: lerp(g[1], t[1], s) + rnd(-3, 3), vx: rnd(-15, 15), vy: -rnd(30, 70), g: -60, drag: 3, life: rnd(.22, .38), s0: rnd(.28, .42), s1: rnd(.4, .6), cols: [0xffffff], ay: .72, a: .9 * fade }); }
    if (Math.random() < .5) embers(t[0], t[1], 1, 'Fire', { rx: 4, ry: 4, size: .7 });
    if (a.t + .02 >= a.life) { core.destroy(); halo.destroy(); }
  });
  after(secs * 1000 + 50, () => { if (!core.destroyed) core.destroy(); if (!halo.destroyed) halo.destroy(); });
}
async function fireSlash() {
  cap('Fire slash: the blade catches fire at the wind-up (flame frames and a glow along grip → tip), the swing leaves a fire ribbon throwing sparks, and the hit explodes: flash, flame burst, sparks, embers, smoke, a shockwave, heat haze, a scorch and a lingering burn.');
  frame(B, 'windup'); SFX.ignite();
  bladeOnFire(B, 1.25);
  await sleep(520);
  lunge(B, Math.max(0, O.cx - B.cx - O.nw * .9), 110); await sleep(40);
  const from = [anchor(B, 'grip'), anchor(B, 'tip')]; await sleep(70);
  frame(B, 'attack'); const to = [anchor(B, 'grip'), anchor(B, 'tip')]; swing(B, 'Fire', from, to, 110); SFX.whoosh(true); await sleep(110);
  const c = center(O); hitstop(140); shake(12); screenFlash(0xffb060, .22); bloomKick(1.8); flash(O, 110); frame(O, 'hurt');
  glow(c[0], c[1], 'Fire', .5, .16, .75); ring(c[0], c[1], 'Fire', 1.3); ring(c[0], c[1] + 40, 'Fire', 1.6, { sy: .3, life: .45 });
  flames(c[0], c[1], 18, { dir: 0, spread: 2.2, v: 1.5, size: 1, rx: 18, ry: 28 }); sparks(c[0], c[1], 60, 'Fire', { dir: 0, spread: 1.4 }); embers(c[0], c[1], 40, 'Fire', { rx: 30, ry: 40, size: 1.2 });
  smoke(c[0] + 20, c[1] - 10, 12, { size: 1.2 }); haze(c[0], c[1], 900); scorch(O.cx, GY + 2);
  SFX.boom('Fire'); num(O, '42', ['🔥WEAK', '#ff7a2b'], 34);
  attach(1.8, (a) => { const k = a.t / a.life; if (Math.random() < .8 * (1 - k)) { flames(O.cx + rnd(-O.nw * .15, O.nw * .15), GY - rnd(10, O.h * .55), 1, { size: .55, v: .4, life: .7 }); } if (Math.random() < .3) smoke(O.cx, GY - O.h * .6, 1, { size: .5, a: .35 }); });
  await sleep(320); lunge(B, 0, 230); frame(O, 'idle'); await sleep(260); frame(B, 'idle'); await sleep(900);
}
async function frostShot() {
  cap('Frost shot: cold mist gathers at the arrow tip, the arrow flies trailing mist and ice, and the hit bursts into spinning shards, a frost flash and a chill on the foe.');
  frame(L, 'windup'); SFX.frost();
  attach(.5, () => { const o = anchor(L, 'origin'); if (!o) return; const a = rnd(0, 6.28), r = rnd(40, 70); emit({ tex: T.glow, x: o[0] + Math.cos(a) * r, y: o[1] + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, life: .4, s0: .2, s1: .05, cols: COL.Frost }); glow(o[0], o[1], 'Frost', .35, .06, .6); });
  await sleep(500);
  frame(L, 'attack'); const o = anchor(L, 'origin'), c = center(O); SFX.twang();
  const arrow = emit({ tex: T.streak, x: o[0], y: o[1], life: 10, s0: .9, cols: [0xffffff], sy: .5 }); const head = emit({ tex: T.glow, x: o[0], y: o[1], life: 10, s0: .5, cols: [0xd8f6ff] });
  const t0 = V, dur = .2; await new Promise(res => { const f = () => { const k = clamp((V - t0) / dur, 0, 1), x = lerp(o[0], c[0], k), y = lerp(o[1], c[1], k) - Math.sin(k * Math.PI) * 12; arrow.x = x - 50; arrow.y = y; head.x = x; head.y = y; if (Math.random() < .9) { emit({ tex: T.smoke[0], x, y, vx: rnd(-30, 0), vy: rnd(-20, 20), life: .5, s0: .25, s1: .7, a: .45, cols: COL.Frost.slice(1) }); if (Math.random() < .5) emit({ tex: T.shard, x, y, vx: rnd(-80, -20), vy: rnd(-40, 40), g: 300, life: .4, s0: .3, s1: .1, rot: rnd(0, 6), vr: rnd(-8, 8), cols: COL.Frost }); } if (k >= 1) res(); else requestAnimationFrame(f); }; f(); });
  arrow.t = arrow.life; head.t = head.life;
  hitstop(80); shake(5); flash(O); SFX.frost(); screenFlash(0xbfe8ff, .18, 120);
  glow(c[0], c[1], 'Frost', .7, .22); ring(c[0], c[1], 'Frost', 1); stars(c[0], c[1], 8, 'Frost', { rx: 20, ry: 20 });
  for (let i = 0; i < N(22); i++) { const a = rnd(-1.2, 1.2) + (Math.random() < .3 ? Math.PI : 0), v = rnd(200, 520); emit({ tex: T.shard, x: c[0], y: c[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, g: 1100, life: rnd(.5, .9), s0: rnd(.4, .8), s1: .2, rot: rnd(0, 6), vr: rnd(-14, 14), cols: COL.Frost }); }
  smoke(c[0], c[1], 10, { cols: [0xe8fbff, 0x9fdcff, 0x5a9fd0], a: .4, size: 1 }); for (const s of smokeL.children.slice(-N(10))) s.blendMode = ADD;
  tint(O, 0x9fd8ff, 1400); num(O, '17', ['❄️WEAK', '#8fdcff'], 28);
  attach(1.4, () => { if (Math.random() < .4) emit({ tex: T.glow, x: O.cx + rnd(-50, 50), y: GY - rnd(20, O.h * .7), vy: -rnd(10, 40), life: .8, s0: .12, s1: .04, cols: COL.Frost }); });
  await sleep(500); frame(L, 'idle'); await sleep(1000);
}
async function spiritCast() {
  cap('Spirit cast: a rune circle opens at the staff head as light spirals in, a beam of light strikes with rays and stars, and a shield of light settles on Brann.');
  frame(M, 'windup'); SFX.charge();
  const o0 = anchor(M, 'origin'), rune = emit({ tex: T.rune, x: o0[0], y: o0[1], life: .95, s0: .05, s1: .55, a: .95, fin: .3, cols: [0xfff2b0, 0xffd45a], vr: 2.4 });
  attach(.7, (a) => { const o = anchor(M, 'origin'); if (!o) return; rune.x = o[0]; rune.y = o[1]; for (let i = 0; i < N(3); i++) { const an = rnd(0, 6.28), r = rnd(60, 110); emit({ tex: T.glow, x: o[0] + Math.cos(an) * r, y: o[1] + Math.sin(an) * r, vx: -Math.cos(an) * r * 2 - Math.sin(an) * 120, vy: -Math.sin(an) * r * 2 + Math.cos(an) * 120, life: .45, s0: .18, s1: .04, cols: COL.Spirit }); } glow(o[0], o[1], 'Spirit', .3 + a.t * 1.4, .06, .8); });
  await sleep(700);
  frame(M, 'attack'); const o = anchor(M, 'origin'), c = center(O); SFX.beam(); rune.x = o[0]; rune.y = o[1];
  const dx = c[0] - o[0], dy = c[1] - o[1], L0 = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  const beams = [[COL.Spirit[3], 1.0], [COL.Spirit[2], .55], [0xffffff, .22]].map(([col, w]) => { const s = new PIXI.Sprite(T.streak); s.anchor.set(0, .5); s.blendMode = ADD; s.tint = col; s.position.set(o[0], o[1]); s.rotation = ang; glowL.addChild(s); return [s, w]; });
  const t0 = V; attach(.42, () => { const k = (V - t0) / .42, w = Math.sin(clamp(k * 1.3, 0, 1) * Math.PI); for (const [s, wm] of beams) { if (s.destroyed) continue; s.scale.set(L0 / 128 * 1.02, w * wm * 2.4); s.alpha = .95; } if (Math.random() < .8) { const p = rnd(0, 1); stars(lerp(o[0], c[0], p), lerp(o[1], c[1], p), 1, 'Spirit', { rx: 4, ry: 8 }); } });
  after(430, () => beams.forEach(([s]) => s.destroy()));
  await sleep(90);
  hitstop(70); flash(O); screenFlash(0xfff0b0, .16); bloomKick(1.6); glow(c[0], c[1], 'Spirit', .6, .2);
  for (let i = 0; i < N(14); i++) { const a = i / 14 * Math.PI * 2; emit({ tex: T.streak, x: c[0], y: c[1], vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, drag: 5, life: .45, s0: .55, s1: .2, stretch: .002, cols: COL.Spirit }); }
  ring(c[0], c[1], 'Spirit', 1.2); stars(c[0], c[1], 16, 'Spirit', { rx: 30, ry: 40 }); embers(c[0], c[1], 20, 'Spirit', { size: .9 });
  SFX.boom('Spirit'); num(O, '8', null, 24);
  await sleep(200);
  // the ward on Brann: a hex shield of light and a glow outline
  SFX.shield(); const sh = emit({ tex: T.hex, x: 0, y: 0, life: 1.8, s0: 1, a: .85, fin: .12, cols: [0xfff2b0, 0xffd45a] });
  attach(1.8, (a) => { if (sh.s.destroyed) return; const cb = center(B); sh.x = cb[0]; sh.y = cb[1]; const sc = B.h / 200 * 1.15; sh.s0 = sh.s1 = sc * (1 + .03 * Math.sin(a.t * 9)); if (Math.random() < .3) stars(cb[0], cb[1], 1, 'Spirit', { rx: B.nw * .3, ry: B.h * .4 }); });
  glowOutline(B, 0xffd45a, 1800, 2); num(B, '+4', ['WARD', '#7fb8ff'], 20);
  await sleep(500); frame(M, 'idle'); await sleep(1300);
}
// a jagged bolt, redrawn every few frames (Graphics, additive, under the bloom)
function bolt(g, a, b, jag = 26) { const pts = [a]; const n = 9; for (let i = 1; i < n; i++) { const k = i / n, nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, off = rnd(-1, 1) * jag * Math.sin(k * Math.PI); pts.push([lerp(a[0], b[0], k) + nx / l * off, lerp(a[1], b[1], k) + ny / l * off]); } pts.push(b); for (const [w, c, al] of [[10, COL.Storm[3], .35], [5, COL.Storm[2], .7], [2, 0xffffff, 1]]) { g.lineStyle(w, c, al); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); } return pts; }
async function stormBolt() {
  cap('Storm cast: sparks crackle at the staff head, then a forked bolt jumps to the foe, and arcs crawl over it after the hit.');
  frame(M, 'windup'); SFX.zap();
  const g = new PIXI.Graphics(); g.blendMode = ADD; glowL.addChild(g);
  attach(.5, () => { const o = anchor(M, 'origin'); if (!o) return; g.clear(); for (let i = 0; i < 2; i++) bolt(g, o, [o[0] + rnd(-45, 45), o[1] + rnd(-45, 45)], 10); glow(o[0], o[1], 'Storm', .5, .05, .7); });
  await sleep(500);
  frame(M, 'attack'); const o = anchor(M, 'origin'), c = center(O); SFX.zap();
  attach(.3, () => { g.clear(); const pts = bolt(g, o, [c[0] + rnd(-8, 8), c[1] + rnd(-20, 20)], 34); const j = pts[4 + ((Math.random() * 3) | 0)]; bolt(g, j, [j[0] + rnd(20, 80), j[1] + rnd(30, 90)], 14); });
  await sleep(60); hitstop(90); shake(7); screenFlash(0xd8d0ff, .35, 100); bloomKick(2.8); flash(O, 140);
  sparks(c[0], c[1], 40, 'Storm'); ring(c[0], c[1], 'Storm', 1); glow(c[0], c[1], 'Storm', .7, .2);
  num(O, '21', null, 28);
  await sleep(260); g.clear();
  attach(1, (a) => { g.clear(); if (Math.random() < .6) { const p = [O.cx + rnd(-50, 50), GY - rnd(30, O.h * .7)]; bolt(g, p, [p[0] + rnd(-40, 40), p[1] + rnd(-40, 40)], 8); } });
  after(1050, () => g.destroy());
  await sleep(500); frame(M, 'idle'); await sleep(900);
}
async function heavyChop() {
  cap('A heavy physical chop: a steel ribbon, then dust rolling along the ground, rock chunks, sparks, a flattened shockwave and a heavy shake.');
  frame(O, 'windup'); const tp = anchor(O, 'tip'); if (tp) emit({ tex: T.star, x: tp[0], y: tp[1], life: .35, s0: 1.1, s1: .2, cols: COL.Steel }); await sleep(460);
  lunge(O, -Math.max(0, O.cx - B.cx - O.nw * .95), 110); await sleep(40);
  const from = [anchor(O, 'grip'), anchor(O, 'tip')]; await sleep(70);
  frame(O, 'attack'); const to = [anchor(O, 'grip'), anchor(O, 'tip')]; swing(O, 'Steel', from, to, 120); SFX.whoosh(); await sleep(120);
  const c = center(B); hitstop(160); shake(15, .34); screenFlash(0xffffff, .2, 100); flash(B, 110); frame(B, 'hurt'); SFX.heavy();
  sparks(c[0], c[1], 40, 'Steel', { dir: Math.PI, spread: 1.4 }); ring(B.cx, GY - 4, 'Steel', 1.8, { sy: .22, life: .5 });
  smoke(B.cx + 20, GY - 10, 14, { cols: COL.Dust, sy: .6, up: .4, size: 1.2, a: .6 }); for (let i = 0; i < N(14); i++) emit({ tex: T.chunk, blend: 'normal', layer: smokeL, x: B.cx + rnd(-20, 30), y: GY - 6, vx: rnd(-260, 120), vy: -rnd(200, 520), g: 1500, life: rnd(.6, 1), s0: rnd(.4, .9), s1: .3, rot: rnd(0, 6), vr: rnd(-12, 12), a: 1, fin: .01 });
  num(B, '17', null, 30);
  await sleep(320); lunge(O, 0, 240); await sleep(260); frame(O, 'idle'); frame(B, 'idle'); await sleep(800);
}
async function poisonHit() {
  cap('Poison: a toxic splash on the hit, droplets falling, a green cloud, then bubbles and a sickly glow while the poison ticks.');
  frame(O, 'windup'); await sleep(400);
  lunge(O, -Math.max(0, O.cx - B.cx - O.nw * .95), 110); await sleep(40);
  const from = [anchor(O, 'grip'), anchor(O, 'tip')]; await sleep(70);
  frame(O, 'attack'); swing(O, 'Poison', from, [anchor(O, 'grip'), anchor(O, 'tip')], 120); SFX.whoosh(); await sleep(120);
  const c = center(B); hitstop(90); shake(6); flash(B); frame(B, 'hurt'); SFX.bubble();
  for (let i = 0; i < N(24); i++) { const a = rnd(Math.PI * .6, Math.PI * 1.6), v = rnd(150, 420); emit({ tex: T.drop, blend: 'normal', layer: smokeL, x: c[0], y: c[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 1300, life: rnd(.4, .8), s0: rnd(.25, .5), s1: .15, a: .95, cols: [0xa8f060, 0x4fb030] }); }
  smoke(c[0], c[1], 12, { cols: [0xb8ff80, 0x5fb040, 0x2a5a1a], a: .5, size: 1.1 }); glow(c[0], c[1], 'Poison', 1.1, .25);
  num(B, '9', ['☠ POISON', '#8ee06a'], 24);
  glowOutline(B, 0x6fd040, 2400, 1.8);
  attach(2.4, () => { if (Math.random() < .5) emit({ tex: T.ring, x: B.cx + rnd(-B.nw * .2, B.nw * .2), y: GY - rnd(10, B.h * .8), vy: -rnd(30, 70), life: rnd(.5, .9), s0: .08, s1: .14, a: .9, cols: COL.Poison }); });
  await sleep(320); lunge(O, 0, 240); await sleep(260); frame(O, 'idle'); frame(B, 'idle'); await sleep(1600);
}
async function auras() {
  cap('Auras: an elite foe wreathed in violet fire with a glow outline; Brann under a Strength buff (red outline, rising streaks); Lyse Weakened (dark drips, drained colour).');
  glowOutline(O, 0xa060ff, 4500, 3);
  attach(4.5, () => { for (let i = 0; i < N(2); i++) { const side = Math.random() < .5 ? -1 : 1; flames(O.cx + side * rnd(O.nw * .12, O.nw * .3), GY - rnd(0, O.h * .7), 1, { size: .7, v: .3, life: .9, cols: [0xffffff, 0xd0a0ff, 0x8040ff], layer: backAdd }); } });
  glowOutline(B, 0xff5030, 4500, 2.2);
  attach(4.5, () => { if (Math.random() < .5) emit({ tex: T.streak, x: B.cx + rnd(-B.nw * .25, B.nw * .25), y: GY - rnd(0, B.h * .5), vy: -rnd(120, 220), life: .6, s0: .35, s1: .1, stretch: .004, cols: [0xffd0c0, 0xff5030], layer: backAdd }); });
  const cm = new CMF(); cm.desaturate(); L.keep = [cm]; L.sp.filters = L.keep; frame(L, 'idle');
  attach(4.5, () => { if (Math.random() < .35) emit({ tex: T.drop, blend: 'normal', layer: smokeL, x: L.cx + rnd(-L.nw * .2, L.nw * .2), y: GY - rnd(L.h * .4, L.h * .9), vy: rnd(40, 90), g: 200, life: .7, s0: .18, s1: .08, a: .8, cols: [0x5a2a80, 0x2a1040] }); });
  await sleep(4600); L.keep = null; L.sp.filters = null;
}
// a mod made visible: Greenskins with Convert to Fire. The axe head (its 'head' point on every frame that shows the axe) smoulders in the
// base pose, keeps burning when the orc kneels, and the chop comes out as fire (D-1103 point 194)
async function fireAxe() {
  cap('A mod made visible (Convert to Fire): the axe head smoulders even at rest, follows the axe into the kneeling pose, and the chop comes out as fire. Only the weapon glows: a partial glow placed by its "head" point.');
  frame(O, 'idle');
  const smoulder = (a) => { const h = anchor(O, 'head'); if (!h) return; glow(h[0], h[1], 'Fire', .55 + .08 * Math.sin(V * 9), .06, .75); for (let i = 0; i < N(2); i++) emit({ tex: T.flame, x: h[0] + rnd(-12, 12), y: h[1] + rnd(-16, 14), vx: rnd(-10, 10), vy: -rnd(25, 60), g: -50, drag: 3, life: rnd(.3, .5), s0: rnd(.32, .5), s1: rnd(.5, .7), cols: [0xffffff], ay: .72, a: .9 }); if (Math.random() < .35) embers(h[0], h[1], 1, 'Fire', { rx: 10, ry: 14, size: .8 }); };
  attach(6.6, smoulder);
  await sleep(1900); frame(O, 'kneel'); cap('Kneeling (weakened or poisoned, point 187): the glow stays on the axe head, wherever the frame puts it.'); await sleep(1600); frame(O, 'idle'); await sleep(600);
  cap('The chop: the fire-converted axe leaves a fire ribbon, and the hit burns.');
  frame(O, 'windup'); SFX.ignite(); await sleep(420);
  lunge(O, -Math.max(0, O.cx - B.cx - O.nw * .95), 110); await sleep(40);
  const from = [anchor(O, 'grip'), anchor(O, 'tip')]; await sleep(70);
  frame(O, 'attack'); swing(O, 'Fire', from, [anchor(O, 'grip'), anchor(O, 'tip')], 120); SFX.whoosh(true); await sleep(120);
  const c = center(B); hitstop(130); shake(11); screenFlash(0xffb060, .25); bloomKick(2.2); flash(B, 110); frame(B, 'hurt'); SFX.boom('Fire');
  flames(c[0], c[1], 18, { dir: Math.PI, spread: 2, v: 1.2, size: 1.1 }); sparks(c[0], c[1], 40, 'Fire', { dir: Math.PI, spread: 1.3 }); ring(c[0], c[1], 'Fire', 1.1); smoke(c[0] - 10, c[1], 8);
  num(B, '14', null, 28);
  await sleep(320); lunge(O, 0, 240); await sleep(260); frame(O, 'idle'); frame(B, 'idle'); await sleep(900);
}
const DEMOS = [['🔥 Fire slash', fireSlash], ['🪓🔥 Fire-converted axe (a mod)', fireAxe], ['❄️ Frost shot', frostShot], ['✨ Spirit cast and ward', spiritCast], ['⚡ Storm bolt', stormBolt], ['🪓 Heavy chop', heavyChop], ['☠ Poison hit', poisonHit], ['🜂 Auras: elite, buff, debuff', auras]];
$('#demos').innerHTML = DEMOS.map(([l], i) => `<button type="button" class="btn" data-i="${i}">${l}</button>`).join('') + '<button type="button" class="btn go" data-i="all">▶ Play all</button>';
$('#demos').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; SFX.unlock(); reset();
  try { if (b.dataset.i === 'all') { for (const [, f] of DEMOS) await f(); } else await DEMOS[+b.dataset.i][1](); cap(''); } catch (err) { if (err !== 'stale') console.error(err); }
};
function seg(id, f) { const box = $(id); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); f(b.dataset.v); }; }
seg('#o-speed', v => { opt.speed = +v; });
seg('#o-light', v => { opt.light = +v; });
seg('#o-bloom', v => { opt.bloom = v === 'on'; setBloom(); });
seg('#o-count', v => { opt.count = +v; });
seg('#o-snd', v => { opt.snd = v === 'on'; });
})();
