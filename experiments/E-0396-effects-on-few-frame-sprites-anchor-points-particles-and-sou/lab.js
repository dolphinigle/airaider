// E-0396 effects lab: code effects on the game's frames, placed by per-frame anchors (anchors.json), with synthesized stand-in sound.
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const lerp = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const opt = { speed: 1, fx: true, clean: true, anch: false, snd: true };

// ------------------------------------------------------------------ sound: stand-ins synthesized in the browser
const SFX = (() => {
  let ac = null, master = null, nbuf = null;
  const ctx = () => { if (!opt.snd) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch { return null; } return ac; };
  const buf = a => { if (nbuf) return nbuf; nbuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nbuf; };
  const sl = d => d / opt.speed; // slow motion stretches the sound's timing, not its pitch
  function noise(dur, type, f0, f1, g = .5, delay = 0, q = 1) {
    const a = ctx(); if (!a) return; dur = sl(dur); const t = a.currentTime + sl(delay), s = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain();
    s.buffer = buf(a); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .008); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl).connect(gn).connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  function tone(f0, f1, dur, type = 'sine', g = .4, delay = 0) {
    const a = ctx(); if (!a) return; dur = sl(dur); const t = a.currentTime + sl(delay), o = a.createOscillator(), gn = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .006); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(master); o.start(t); o.stop(t + dur + .02);
  }
  return {
    unlock: ctx,
    ignite() { noise(.5, 'bandpass', 300, 2400, .35, 0, .8); noise(.6, 'lowpass', 600, 1800, .2); tone(90, 140, .5, 'sawtooth', .05); },
    whoosh(el) { noise(.22, 'bandpass', 500, 4200, .45, 0, 1.4); if (el === 'Fire') noise(.35, 'bandpass', 800, 2000, .3, .03); },
    hit(el, big) { const k = big ? .9 : .55; tone(150, 46, .14, 'sine', k); noise(.1, 'lowpass', 2800, 300, k * .7); if (el === 'Fire') noise(.45, 'bandpass', 700, 2600, .4, .02); if (el === 'Spirit') { tone(880, 1320, .3, 'triangle', .18); tone(1320, 1760, .3, 'sine', .1, .05); } },
    weak() { tone(520, 820, .16, 'sawtooth', .08); },
    draw() { noise(.4, 'bandpass', 300, 900, .18, 0, 6); tone(180, 240, .4, 'triangle', .04); },
    twang() { tone(196, 150, .25, 'square', .12); tone(392, 300, .18, 'triangle', .1); noise(.06, 'highpass', 3000, 2000, .25); },
    arrow() { noise(.16, 'highpass', 5000, 2500, .16); },
    thunk() { tone(220, 70, .09, 'sine', .7); noise(.05, 'lowpass', 1800, 400, .4); },
    debuff() { [660, 520, 400, 300].forEach((f, i) => tone(f, f * .97, .16, 'triangle', .12, i * .07)); },
    charge() { tone(220, 880, .6, 'sine', .14); tone(330, 1320, .6, 'triangle', .07); noise(.6, 'bandpass', 2000, 6000, .06, 0, 3); },
    beam() { tone(660, 330, .45, 'sawtooth', .07); noise(.45, 'bandpass', 1200, 400, .3, 0, 1.5); tone(990, 990, .4, 'sine', .1); },
    shield() { [880, 1108, 1318].forEach((f, i) => tone(f, f, .5, 'sine', .07, i * .04)); },
    heavy() { tone(110, 40, .3, 'sine', 1); noise(.25, 'lowpass', 1500, 100, .6); noise(.08, 'highpass', 4000, 3000, .3); },
    tick(i) { tone(1800 + (i % 2) * 200, 1800, .03, 'square', .05); },
    pass() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .25, 'triangle', .14, i * .07)); },
    fail() { tone(220, 180, .4, 'sawtooth', .1); tone(185, 150, .45, 'sawtooth', .08, .05); },
    creak() { noise(.5, 'bandpass', 200, 500, .25, 0, 8); },
    coins() { for (let i = 0; i < 6; i++) { tone(1318 + rnd(-60, 60), 1318, .1, 'triangle', .1, i * .06); tone(1975, 1975, .14, 'triangle', .07, i * .06 + .04); } },
    step(k) { noise(.06, 'lowpass', k ? 520 : 460, 160, .14); },
  };
})();

// ------------------------------------------------------------------ the stage
const root = $('#stage');
root.innerHTML = '<div class="cam"><canvas class="bg"></canvas><div class="world"></div><canvas class="fxc"></canvas></div><div class="hud"></div>';
const cam = $('.cam', root), bgc = $('.bg', root), fxc = $('.fxc', root), world = $('.world', root), hud = $('.hud', root);
const bg = bgc.getContext('2d'), fx = fxc.getContext('2d');
let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), scroll = 0;
const units = {};
const uh = () => H * (H / W > .5 ? .36 : .45);
function resize() { const r = root.getBoundingClientRect(); W = r.width; H = r.height; for (const c of [bgc, fxc]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } Object.values(units).forEach(place); }
new ResizeObserver(resize).observe(root);
// frame sizes in source pixels (anchors are in these)
const FH = u => (u.foe ? 768 : 512);
function place(u) {
  const h = uh() * (u.foe ? 1.5 : 1), nw = 1.25 * uh(), w = u.wide ? nw * 2 : nw, cx = u.x * W;
  u.h = h; u.nw = nw; u.w = w; u.left = u.foe && u.wide ? cx + nw / 2 - w : cx - nw / 2;
  Object.assign(u.el.style, { height: h + 'px', width: w + 'px', left: u.left + 'px' }); u.el.style.setProperty('--nw', nw + 'px');
  u.cx = cx; u.cy = H * .95 - h * (u.foe ? .36 : .45); u.top = H * .95 - h * (u.foe ? .78 : .9);
}
function add(id, art, x, foe) { const u = { id, art, x, foe, dx: 0, f: '' }; u.el = el('div', `u${foe ? ' foe' : ''}`); u.bd = el('div', 'bd'); u.img = el('img'); u.img.alt = id; u.bd.appendChild(u.img); u.el.appendChild(u.bd); world.appendChild(u.el); units[id] = u; frame(u, 'idle'); return u; }
function frame(u, f) {
  const clean = opt.clean && f === 'attack' && A[`${u.art}-attack-clean`];
  const key = clean ? `${u.art}-attack-clean` : `${u.art}-${f}`; if (!A[key]) return;
  u.f = f; u.img.src = A[key]; u.wide = f === 'attack'; place(u);
}
// an anchor, in stage pixels, from the frame now showing (mirrored for foes, moved by the lunge)
function anchor(u, name) {
  const a = ANCH[u.art]?.frames?.[u.f]?.[name]; if (!a) return null;
  const k = u.h / FH(u), fw = (u.wide ? 1280 : 640);
  const x = u.foe ? u.left + (fw - a[0]) * k : u.left + a[0] * k;
  return [x + u.dx, H * .95 - (FH(u) - a[1]) * k];
}
// ---- clock: V runs at the chosen speed; a hit-stop freezes it
let V = 0, last = 0, freezeUntil = 0, gen = 0, timers = [], shakeA = 0, shakeT = 0, zoom = 1, zoomTo = 1, zx = .5, zy = .7;
const sleep = ms => { const g = gen; return new Promise((res, rej) => timers.push({ t: V + ms / 1000, fn: () => (g === gen ? res() : rej('stale')) })); };
const after = (ms, f) => { const g = gen; timers.push({ t: V + ms / 1000, fn: () => g === gen && f() }); };
const hitstop = ms => { if (opt.fx) freezeUntil = performance.now() + ms / opt.speed; };
const shake = (a, ms = 260) => { if (opt.fx) { shakeA = a; shakeT = ms / 1000; } };
const punch = (z, x, y, ms) => { if (!opt.fx) return; zoomTo = z; zx = x / W; zy = y / H; after(ms, () => { zoomTo = 1; }); };
function lunge(u, dx, ms) { u.dx = dx; u.bd.style.transition = `transform ${ms / 1000 / opt.speed}s cubic-bezier(.3,.7,.4,1)`; u.bd.style.transform = `translateX(${dx}px)`; }
// ---- particles and attached effects (drawn every frame)
const P = [];   // short-lived particles
const ATT = []; // effects attached to a unit's anchors: blade glow, gathering orb, burning, ward bubble
function loop(now) {
  requestAnimationFrame(loop);
  if (!W) return;
  const dtR = Math.min(.05, (now - (last || now)) / 1000); last = now;
  const dt = now < freezeUntil ? 0 : dtR * opt.speed;
  V += dt;
  for (let i = 0; i < timers.length; i++) if (timers[i].t <= V) { const t = timers.splice(i--, 1)[0]; t.fn(); }
  // background
  bg.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (window.Places) Places.draw(bg, W, H, { terrain: 'ford', time: .42, weather: 'clear', dressing: 'greenskins', dressingAt: 0, scroll, now, groundY: .95 });
  // camera
  let sx = 0, sy = 0; if (shakeT > 0) { shakeT -= dtR; sx = rnd(-1, 1) * shakeA * clamp(shakeT * 4, 0, 1); sy = sx * .5; }
  zoom = lerp(zoom, zoomTo, 1 - Math.pow(.0005, dtR));
  cam.style.transformOrigin = `${zx * 100}% ${zy * 100}%`; cam.style.transform = `translate(${sx}px,${sy}px) scale(${zoom})`;
  // effects
  fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, W, H);
  for (let i = ATT.length - 1; i >= 0; i--) { const a = ATT[i]; a.t += dt; if (a.t >= a.life) { ATT.splice(i, 1); continue; } a.draw(a, dt); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } if (p.vx != null) { p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt; } drawP(p); }
  fx.globalAlpha = 1; fx.globalCompositeOperation = 'source-over';
  if (opt.anch) drawAnchors();
}
requestAnimationFrame(loop);
const PAL = { Fire: ['#fff3b0', '#ffc35a', '#ff7a2b', '#e0381a'], Physical: ['#ffffff', '#f1ead6', '#cfc6ae'], Spirit: ['#fffbe0', '#ffe68a', '#f2c443'], Weak: ['#f0e0ff', '#b98cff', '#7a3fd0'], Foe: ['#ffffff', '#ffd0c4', '#ff6a55'] };
const pick = a => a[(Math.random() * a.length) | 0];
function spark(x, y, n, el, o = {}) { if (!opt.fx) return; for (let i = 0; i < n; i++) { const a = o.dir != null ? o.dir + rnd(-1, 1) * (o.spread ?? .9) : rnd(0, 7), v = rnd(.3, 1) * (o.v || 420); P.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 700, life: rnd(.18, .4), t: 0, col: pick(PAL[el]), w: rnd(1.5, 3) }); } }
function ember(x, y, n, el, o = {}) { if (!opt.fx) return; for (let i = 0; i < n; i++) P.push({ k: 'ember', x: x + rnd(-1, 1) * (o.rx ?? 14), y: y + rnd(-1, 1) * (o.ry ?? 10), vx: rnd(-50, 50) + (o.vx || 0), vy: -rnd(40, 180) * (o.up ?? 1), g: -30, life: rnd(.4, 1) * (o.life ?? 1), t: 0, col: pick(PAL[el]), r: rnd(2, 4.5) * (o.size ?? 1) }); }
function ring(x, y, col, r = 60, w = 4, life = .32) { if (opt.fx) P.push({ k: 'ring', x, y, col, r1: r, w, life, t: 0 }); }
function chevron(x, y, n) { if (!opt.fx) return; for (let i = 0; i < n; i++) P.push({ k: 'chev', x: x + rnd(-30, 30), y: y - rnd(40, 90), vx: 0, vy: rnd(60, 110), g: 0, life: rnd(.6, .9), t: 0, col: pick(PAL.Weak), r: rnd(7, 11) }); }
function dust(x, y) { if (!opt.fx) return; for (let i = 0; i < 4; i++) P.push({ k: 'puff', x: x + rnd(-8, 8), y, vx: rnd(-40, 10), vy: -rnd(8, 30), g: 0, life: rnd(.35, .6), t: 0, col: '#c9b79a', r: rnd(5, 9) }); }
function drawP(p) {
  const k = p.t / p.life, a = 1 - k;
  if (p.k === 'puff') { fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = a * .45; fx.fillStyle = p.col; fx.beginPath(); fx.arc(p.x, p.y, p.r * (1 + k), 0, 7); fx.fill(); return; }
  fx.globalCompositeOperation = 'lighter';
  if (p.k === 'spark') { fx.globalAlpha = a; fx.strokeStyle = p.col; fx.lineWidth = p.w; fx.lineCap = 'round'; fx.beginPath(); fx.moveTo(p.x, p.y); fx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); fx.stroke(); }
  else if (p.k === 'ember') { fx.globalAlpha = a * (.75 + .25 * Math.sin(p.t * 30)); const g = fx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3); g.addColorStop(0, p.col); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(p.x, p.y, p.r * 3, 0, 7); fx.fill(); }
  else if (p.k === 'ring') { fx.globalAlpha = a; fx.strokeStyle = p.col; fx.lineWidth = p.w * a + .5; fx.beginPath(); fx.arc(p.x, p.y, lerp(6, p.r1, 1 - (1 - k) * (1 - k)), 0, 7); fx.stroke(); }
  else if (p.k === 'chev') { fx.globalAlpha = a; fx.strokeStyle = p.col; fx.lineWidth = 3; fx.beginPath(); fx.moveTo(p.x - p.r, p.y - p.r * .6); fx.lineTo(p.x, p.y + p.r * .4); fx.lineTo(p.x + p.r, p.y - p.r * .6); fx.stroke(); }
  else if (p.k === 'smear') drawSmear(p, a);
  else if (p.k === 'arrow' || p.k === 'beam') p.draw(p, k);
}
// ---- the swing smear: the blade swept from its wind-up pose to its attack pose (both from anchors), fading
function drawSmear(p, a) {
  const N = 14, pts = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, g = [lerp(p.g0[0], p.g1[0], s), lerp(p.g0[1], p.g1[1], s)];
    const ang = lerp(p.a0, p.a1, s), len = lerp(p.l0, p.l1, s);
    pts.push([g, [g[0] + Math.cos(ang) * len, g[1] + Math.sin(ang) * len]]);
  }
  const cols = PAL[p.el];
  for (let i = 1; i <= N; i++) {
    const s = i / N; fx.globalCompositeOperation = s > .7 ? 'lighter' : 'source-over'; fx.globalAlpha = a * Math.pow(s, 1.1) * .92;
    const [g0, t0] = pts[i - 1], [g1, t1] = pts[i];
    const m0 = [lerp(g0[0], t0[0], .35), lerp(g0[1], t0[1], .35)], m1 = [lerp(g1[0], t1[0], .35), lerp(g1[1], t1[1], .35)];
    fx.fillStyle = cols[Math.min(cols.length - 1, Math.floor((1 - s) * cols.length))];
    fx.beginPath(); fx.moveTo(m0[0], m0[1]); fx.lineTo(t0[0], t0[1]); fx.lineTo(t1[0], t1[1]); fx.lineTo(m1[0], m1[1]); fx.closePath(); fx.fill();
  }
  fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = a; fx.strokeStyle = '#fff'; fx.lineWidth = 4; fx.beginPath(); pts.forEach(([, t], i) => (i ? fx.lineTo(t[0], t[1]) : fx.moveTo(t[0], t[1]))); fx.stroke();
}
function smear(u, el, from, life = .28) {
  const g1 = anchor(u, 'grip'), t1 = anchor(u, 'tip'); if (!g1 || !t1 || !from) return;
  const [g0, t0] = from, ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a0 = ang(g0, t0); let d = ang(g1, t1) - a0; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const a1 = a0 + d; // the short way round
  if (opt.fx) P.push({ k: 'smear', el, g0, g1, a0, a1, l0: len(g0, t0) * 1.06, l1: len(g1, t1) * 1.06, life, t: 0 });
}
// ---- attached: a blade on fire (glow along grip → tip, embers shed from it), for as long as the swing lasts
function bladeFire(u, el, life) {
  if (!opt.fx) return;
  ATT.push({ t: 0, life, draw(a, dt) {
    const g = anchor(u, 'grip'), t = anchor(u, 'tip'); if (!g || !t) return;
    const fade = Math.min(1, (a.life - a.t) / .25, a.t / .12);
    fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
    for (const [w, c, al] of [[22, PAL[el][3], .25], [12, PAL[el][2], .5], [5, PAL[el][0], .9]]) { fx.globalAlpha = al * fade * (.85 + .15 * Math.sin(V * 40)); fx.strokeStyle = c; fx.lineWidth = w; fx.beginPath(); fx.moveTo(lerp(g[0], t[0], .18), lerp(g[1], t[1], .18)); fx.lineTo(t[0], t[1]); fx.stroke(); }
    if (dt && Math.random() < .9) { const s = rnd(.2, 1); ember(lerp(g[0], t[0], s), lerp(g[1], t[1], s), 1, el, { rx: 3, ry: 3, size: .8, life: .6 }); }
  } });
}
// ---- attached: light gathering at the cast origin
function gather(u, el, life) {
  if (!opt.fx) return;
  ATT.push({ t: 0, life, draw(a, dt) {
    const o = anchor(u, 'origin'); if (!o) return; const k = a.t / a.life;
    fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = .9;
    const r = 8 + 30 * k, g = fx.createRadialGradient(o[0], o[1], 0, o[0], o[1], r * 2); g.addColorStop(0, '#fff'); g.addColorStop(.35, PAL[el][1]); g.addColorStop(1, 'rgba(0,0,0,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(o[0], o[1], r * 2, 0, 7); fx.fill();
    if (dt && Math.random() < .8) { const an = rnd(0, 7), d = rnd(50, 90); P.push({ k: 'ember', x: o[0] + Math.cos(an) * d, y: o[1] + Math.sin(an) * d, vx: -Math.cos(an) * d * 2.2, vy: -Math.sin(an) * d * 2.2, g: 0, life: .42, t: 0, col: pick(PAL[el]), r: rnd(2, 3.5) }); }
  } });
}
function burning(u, life) { if (!opt.fx) return; ATT.push({ t: 0, life, draw(a, dt) { if (dt && Math.random() < .7) ember(u.cx + rnd(-u.nw * .16, u.nw * .16), u.cy + rnd(-10, u.h * .3), 1, 'Fire', { rx: 2, ry: 2, up: 1.3, size: 1.2 }); } }); }
function wardBubble(u, life) {
  if (!opt.fx) return;
  ATT.push({ t: 0, life, draw(a) {
    const k = a.t / a.life, al = Math.min(1, a.t / .15, (a.life - a.t) / .3), rx = u.nw * .36, ry = u.h * .55;
    fx.globalCompositeOperation = 'lighter'; fx.globalAlpha = al * .55;
    const g = fx.createRadialGradient(u.cx + u.dx, u.cy, rx * .4, u.cx + u.dx, u.cy, rx * 1.1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.8, 'rgba(255,226,120,.35)'); g.addColorStop(1, 'rgba(255,240,180,.9)');
    fx.fillStyle = g; fx.beginPath(); fx.ellipse(u.cx + u.dx, u.cy, rx, ry, 0, 0, 7); fx.fill();
    fx.globalAlpha = al * (.6 + .4 * Math.sin(k * 30)); fx.strokeStyle = '#fff2b0'; fx.lineWidth = 2; fx.stroke();
  } });
}
function projectile(kind, from, to, el, ms) {
  if (!opt.fx) return;
  const trail = [];
  P.push({ k: kind, t: 0, life: ms / 1000, draw(p, k) {
    const x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * (kind === 'arrow' ? 14 : 0); trail.push([x, y]); if (trail.length > 10) trail.shift();
    fx.globalCompositeOperation = 'lighter';
    for (let j = 1; j < trail.length; j++) { fx.globalAlpha = j / trail.length * .8; fx.strokeStyle = PAL[el][1]; fx.lineWidth = 6 * j / trail.length; fx.beginPath(); fx.moveTo(...trail[j - 1]); fx.lineTo(...trail[j]); fx.stroke(); }
    fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
    if (kind === 'arrow') { const ang = Math.atan2(to[1] - from[1], to[0] - from[0]); fx.save(); fx.translate(x, y); fx.rotate(ang); fx.strokeStyle = '#d9c7a0'; fx.lineWidth = 2.5; fx.beginPath(); fx.moveTo(-46, 0); fx.lineTo(0, 0); fx.stroke(); fx.fillStyle = '#e8e8ec'; fx.beginPath(); fx.moveTo(8, 0); fx.lineTo(-4, -5); fx.lineTo(-4, 5); fx.closePath(); fx.fill(); fx.fillStyle = PAL[el][2]; fx.fillRect(-48, -4, 8, 8); fx.restore(); }
  } });
}
function beam(from, to, el, ms) {
  if (!opt.fx) return;
  P.push({ k: 'beam', t: 0, life: ms / 1000, draw(p, k) {
    const w = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 26; fx.globalCompositeOperation = 'lighter'; fx.lineCap = 'round';
    for (const [m, c, al] of [[1, PAL[el][2], .35], [.55, PAL[el][1], .7], [.22, '#fff', 1]]) { fx.globalAlpha = al; fx.strokeStyle = c; fx.lineWidth = Math.max(1, w * m); fx.beginPath(); fx.moveTo(...from); fx.lineTo(...to); fx.stroke(); }
  } });
}
function num(u, text, o = {}) { const n = el('div', 'num', `${o.badge ? `<span class="bw ${o.badge[0]}">${o.badge[1]}</span>` : ''}${text}`); n.style.setProperty('--fs', (o.size || 24) + 'px'); n.style.left = (u.cx / W * 100) + '%'; n.style.top = ((u.top - 10) / H * 100) + '%'; hud.appendChild(n); setTimeout(() => n.remove(), 1600 / opt.speed); }
function pill(u, text) { const p = el('div', 'pill', text); p.style.left = (u.cx / W * 100) + '%'; p.style.top = ((u.top - 34) / H * 100) + '%'; hud.appendChild(p); return p; }
function cap(t) { $$('.cap', hud).forEach(c => c.remove()); if (t) hud.appendChild(el('div', 'cap', t)); }
function flash(u, ms = 90) { if (!opt.fx) return; u.el.classList.add('flash'); setTimeout(() => u.el.classList.remove('flash'), ms); }
function drawAnchors() {
  fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
  for (const u of Object.values(units)) for (const [n, c] of [['grip', '#2f8cff'], ['tip', '#ff2fc8'], ['origin', '#2fffb0']]) {
    const p = anchor(u, n); if (!p) continue; fx.strokeStyle = c; fx.lineWidth = 3; fx.beginPath(); fx.arc(p[0], p[1], 7, 0, 7); fx.stroke(); fx.font = '700 11px system-ui'; fx.fillStyle = '#fff'; fx.fillText(n, p[0] + 9, p[1] - 6);
    if (n === 'tip') { const g = anchor(u, 'grip'); if (g) { fx.strokeStyle = '#ffffffaa'; fx.lineWidth = 1.5; fx.beginPath(); fx.moveTo(...g); fx.lineTo(...p); fx.stroke(); } }
  }
}

// ------------------------------------------------------------------ the cast and the demos
const B = add('brann', 'brann', .36), M = add('mira', 'mira', .23), L = add('lyse', 'lyse', .1), O = add('orc', 'orc', .74, true);
const chest = el('div', 'u'); chest.innerHTML = '<div class="bd"><img alt="chest"></div>'; chest.hidden = true; world.appendChild(chest);
function reset() { gen++; timers = []; P.length = 0; ATT.length = 0; hud.innerHTML = ''; freezeUntil = 0; zoomTo = 1; for (const u of Object.values(units)) { u.dx = 0; u.bd.style.transform = ''; frame(u, 'idle'); } chest.hidden = true; }
const center = u => [u.cx, u.cy];
async function brannSlash() {
  cap('Brann · Kindling Cleave (Fire): the blade lights at the wind-up, the swing leaves a fire smear from the wind-up tip to the attack tip, the hit bursts and the foe burns.');
  frame(B, 'windup'); bladeFire(B, 'Fire', 1.15); SFX.ignite(); await sleep(480);
  lunge(B, Math.max(0, O.cx - B.cx - O.nw * .9), 110); const from = [anchor(B, 'grip'), anchor(B, 'tip')]; await sleep(90); // the wind-up pose where the lunge ends
  frame(B, 'attack'); smear(B, 'Fire', from); SFX.whoosh('Fire'); await sleep(70);
  hitstop(130); shake(9, 300); punch(1.05, O.cx, O.cy, 450); flash(O); frame(O, 'hurt');
  const c = center(O); spark(c[0], c[1], 22, 'Fire', { dir: 0, spread: 1.1 }); ember(c[0], c[1], 26, 'Fire', { size: 1.3 }); ring(c[0], c[1], '#ff9a4a', 90, 6); ring(c[0], c[1], '#fff', 55, 3);
  burning(O, 1.4); SFX.hit('Fire', true); SFX.weak(); num(O, '42', { badge: ['weak', '🔥WEAK'], size: 34 });
  await sleep(320); lunge(B, 0, 220); frame(O, 'idle'); await sleep(260); frame(B, 'idle'); await sleep(700);
}
async function lyseShot() {
  cap('Lyse · Hamstring Shot (Weaken): the draw gathers at the arrow tip, the arrow flies from the bow (drawn in code, not part of the frame), and the hit leaves the foe weakened: falling chevrons, its kneeling injured pose and a status pill.');
  frame(L, 'windup'); gather(L, 'Weak', .5); SFX.draw(); await sleep(500);
  frame(L, 'attack'); const o = anchor(L, 'origin'), t = center(O); SFX.twang(); SFX.arrow(); projectile('arrow', o, t, 'Weak', 200); await sleep(200);
  hitstop(60); flash(O); spark(t[0], t[1], 12, 'Physical', { dir: 0 }); SFX.thunk(); num(O, '9.5', { size: 22 });
  await sleep(90); chevron(t[0], t[1], 9); SFX.debuff(); frame(O, 'kneel'); const p = pill(O, '⬇ Weakened');
  await sleep(500); frame(L, 'idle'); await sleep(900); p.remove(); frame(O, 'idle'); await sleep(200);
}
async function miraCast() {
  cap('Mira · Sun Bulwark (Spirit): light gathers at the staff head, a beam strikes the foe, and a ward settles on Brann at the front.');
  frame(M, 'windup'); gather(M, 'Spirit', .62); SFX.charge(); await sleep(620);
  frame(M, 'attack'); const o = anchor(M, 'origin'), t = center(O); beam(o, t, 'Spirit', 340); SFX.beam(); await sleep(80);
  hitstop(70); flash(O); ember(t[0], t[1], 18, 'Spirit', { size: 1.1 }); ring(t[0], t[1], '#ffe68a', 70, 4); SFX.hit('Spirit'); num(O, '8', { size: 22 });
  await sleep(180); wardBubble(B, 1.6); ring(B.cx, B.cy, '#fff2b0', 80, 4, .45); SFX.shield(); num(B, '+4', { badge: ['ward', 'WARD'], size: 20 });
  await sleep(420); frame(M, 'idle'); await sleep(900);
}
async function orcChop() {
  cap('A foe\'s heavy chop: its own anchors (mirrored, since foes face left) place the smear; the hit on Brann throws sparks and shakes the screen.');
  frame(O, 'windup'); SFX.creak(); const tp = anchor(O, 'tip'); if (tp) spark(tp[0], tp[1], 6, 'Physical', { v: 120 }); await sleep(460);
  lunge(O, -Math.max(0, O.cx - B.cx - O.nw * .95), 110); const from = [anchor(O, 'grip'), anchor(O, 'tip')]; await sleep(90);
  frame(O, 'attack'); smear(O, 'Physical', from); SFX.whoosh(); await sleep(70);
  hitstop(150); shake(11, 320); flash(B); frame(B, 'hurt'); const c = center(B); spark(c[0], c[1], 24, 'Foe', { dir: Math.PI, spread: 1 }); ring(c[0], c[1], '#fff', 70, 4); SFX.heavy(); num(B, '17', { size: 30 });
  await sleep(320); lunge(O, 0, 240); await sleep(260); frame(O, 'idle'); frame(B, 'idle'); await sleep(700);
}
async function checkRoll() {
  cap('A reward check: the needle ticks as it sweeps, then a pass chime (or a fail thud), and the chest pops open with coins.');
  const L0 = L.x; L.x = .52; place(L); frame(L, 'work');
  Object.assign(chest.style, { left: (.66 * W) + 'px', width: (uh() * .9) + 'px', bottom: '5%' }); $('img', chest).src = A.chest; chest.hidden = false;
  const m = el('div', 'meter', '<i></i><b></b>'); hud.appendChild(m); const nd = $('b', m);
  const path = [0, 100, 15, 52]; let i = 0;
  for (let s = 0; s < path.length - 1; s++) for (let k = 0; k <= 12; k++) { nd.style.left = lerp(path[s], path[s + 1], k / 12) + '%'; SFX.tick(i++); await sleep(28 + s * 14); }
  SFX.pass(); $('img', chest).src = A['chest-open']; const cr = chest.getBoundingClientRect(), sr = root.getBoundingClientRect(), cx = cr.left - sr.left + cr.width / 2, cy = cr.top - sr.top + cr.height * .4;
  ember(cx, cy, 30, 'Spirit', { size: 1.2, rx: 30 }); ring(cx, cy, '#ffe68a', 110, 5, .5); SFX.coins(); frame(L, 'celebrate');
  await sleep(1300); m.remove(); L.x = L0; place(L); frame(L, 'idle'); chest.hidden = true;
}
async function walk() {
  cap('Walking: footsteps on alternate frames, a puff of dust at each foot, the layers scrolling.');
  let w = 0; const s0 = scroll, V0 = V;
  while (V - V0 < 2.4) {
    w++; for (const u of [B, M, L]) { frame(u, w % 2 ? 'walk' : 'walk-b'); dust(u.cx + (w % 2 ? -10 : 12), H * .95); }
    SFX.step(w % 2); const t0 = V; while (V - t0 < .2) { scroll = s0 + (V - V0) * W * .18; await sleep(16); }
  }
  for (const u of [B, M, L]) frame(u, 'idle');
}
const DEMOS = [['🔥 Fire slash (Brann)', brannSlash], ['🏹 Weakening shot (Lyse)', lyseShot], ['✨ Spirit cast (Mira)', miraCast], ['🪓 Foe heavy chop', orcChop], ['🎲 Reward check', checkRoll], ['👣 Walking', walk]];
$('#demos').innerHTML = DEMOS.map(([l], i) => `<button type="button" class="btn" data-i="${i}">${l}</button>`).join('') + '<button type="button" class="btn go" data-i="all">▶ Play all</button>';
$('#demos').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; SFX.unlock(); reset();
  try { if (b.dataset.i === 'all') { for (const [, f] of DEMOS.slice(0, 4)) await f(); } else await DEMOS[+b.dataset.i][1](); cap(''); } catch (err) { if (err !== 'stale') console.error(err); }
};
function seg(id, f) { const box = $(id); box.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', box).forEach(x => x.setAttribute('aria-pressed', String(x === b))); f(b.dataset.v); }; }
seg('#o-speed', v => { opt.speed = +v; });
seg('#o-fx', v => { opt.fx = v === 'on'; });
seg('#o-clean', v => { opt.clean = v === 'clean'; });
seg('#o-anch', v => { opt.anch = v === 'on'; });
seg('#o-snd', v => { opt.snd = v === 'on'; });
})();
