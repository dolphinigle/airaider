// E-0389 demo: the game's own sprite frames, decorated at runtime. PixiJS 7 (WebGL): one shader on every unit sprite (flash, tint,
// element overlay clipped to the sprite, outline aura), a blade sprite from the per-frame mask (weapon glow), Graphics for trails,
// bolts, rings and shields, a small particle system, hit stop, screen shake and numbers. The effect recipes are data (FX below).
(() => {
'use strict';
const W = 1100, H = 470, GY = 420;
const app = new PIXI.Application({ width: W, height: H, backgroundAlpha: 0, antialias: true, resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true });
const host = document.getElementById('stage');
host.appendChild(app.view);
app.view.setAttribute('aria-label', 'Effects demo stage: a sword merc on the left, two foes on the right');

// ------------------------------------------------------------------ data: the effect library (element × ability shape)
const EL = {
  Physical: { core: 0xffffff, mid: 0xdfe6ee, edge: 0x9aa7b5, num: 0xf4f1e8, ov: 6, label: 'Physical' },
  Fire: { core: 0xfff1a8, mid: 0xff8a1f, edge: 0xff3b1f, num: 0xffa040, ov: 1, label: 'Fire' },
  Frost: { core: 0xeefcff, mid: 0x7fd6ff, edge: 0x3a8cff, num: 0x9fe4ff, ov: 2, label: 'Frost' },
  Lightning: { core: 0xffffff, mid: 0x9ff3ff, edge: 0x8f6bff, num: 0xc8f7ff, ov: 3, label: 'Lightning' },
  Dark: { core: 0xf0d2ff, mid: 0xa75cff, edge: 0x4a1680, num: 0xd2a2ff, ov: 4, label: 'Dark' },
  Spirit: { core: 0xfffbe8, mid: 0xffe08a, edge: 0xffb84a, num: 0xffe7a0, ov: 5, label: 'Spirit' },
};
const AB = {
  attack: { label: 'Attack', windup: 380, dmg: 42, stop: 70, shake: 3, knock: 16 },
  heavy: { label: 'Heavy Attack', windup: 760, dmg: 88, stop: 150, shake: 11, knock: 34, big: true },
  cleave: { label: 'Cleave', windup: 420, dmg: 34, stop: 70, shake: 4, knock: 16, second: 0.5 },
  area: { label: 'Area Attack', windup: 520, dmg: 24, stop: 60, shake: 6, knock: 12, all: true },
  dot: { label: 'DoT', windup: 380, dmg: 25, stop: 50, shake: 2, knock: 10, dot: 3 },
  stun: { label: 'Stun', windup: 420, dmg: 36, stop: 110, shake: 5, knock: 26, stun: true },
  weaken: { label: 'Weaken', windup: 400, dmg: 34, stop: 60, shake: 3, knock: 14, weak: true },
  ward: { label: 'Ward', windup: 420, ward: true },
};
const layers = { shader: true, blade: true, trail: true, particles: true, stop: true, shake: true, numbers: true };
const state = { el: 'Fire', ab: 'attack', speed: 1, enchant: false, elite: false, buff: false, busy: false };

// ------------------------------------------------------------------ the unit shader (one filter for every unit sprite)
const FRAG = `
precision highp float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec4 inputSize; uniform vec4 inputClamp; uniform vec4 outputFrame;
uniform float uTime, uFlash, uTintAmt, uDesat, uDark, uOv, uOvAmt, uGlow, uRadius, uSeed;
uniform vec3 uTint, uGlowCol, uOvCol;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
float A(vec2 uv){ return texture2D(uSampler, clamp(uv, inputClamp.xy, inputClamp.zw)).a; }
void main(){
  vec4 c = texture2D(uSampler, vTextureCoord);
  vec2 px = vTextureCoord * inputSize.xy + outputFrame.xy;
  float rel = clamp((vTextureCoord.y - inputClamp.y) / max(inputClamp.w - inputClamp.y, 1e-4), 0.0, 1.0);
  float g = 0.0;
  if (uGlow > 0.0) {
    for (int i = 0; i < 16; i++) {
      float an = 6.2832 * float(i) / 16.0; vec2 d = vec2(cos(an), sin(an)) * inputSize.zw * uRadius;
      g += A(vTextureCoord + d) * 0.55 + A(vTextureCoord + d * 0.5) * 0.45;
    }
    g = clamp(g / 9.0, 0.0, 1.0);
    g *= 0.65 + 0.55 * fbm(px * 0.035 + vec2(uSeed, -uTime * 2.2));
  }
  vec3 col = c.rgb; float a = c.a;
  if (a > 0.0) {
    vec3 base = col / a;
    float l = dot(base, vec3(0.299, 0.587, 0.114));
    base = mix(base, vec3(l), uDesat);
    base = mix(base, base * uTint * 1.25 + uTint * 0.12, uTintAmt);
    base *= 1.0 - uDark;
    if (uOvAmt > 0.0) {
      float n = fbm(vec2(px.x * 0.03 + uSeed, px.y * 0.022 + uTime * 2.6));
      if (uOv < 1.5) {            // Fire: flames licking up from below, clipped to the body
        float f = smoothstep(0.42, 0.78, n + rel * 0.38);
        base += uOvCol * f * 1.05 * uOvAmt; base = mix(base, base * vec3(1.0, 0.75, 0.55), 0.35 * uOvAmt);
      } else if (uOv < 2.5) {     // Frost: blue cast, pale rime and glints
        base = mix(base, base * vec3(0.55, 0.82, 1.2) + vec3(0.06, 0.16, 0.3), 0.85 * uOvAmt);
        float s = step(0.988, hash(floor(px / 3.0) + floor(uTime * 5.0)));
        base += vec3(0.9, 1.0, 1.0) * s * uOvAmt + vec3(0.6, 0.85, 1.0) * smoothstep(0.62, 0.8, n) * 0.4 * uOvAmt;
      } else if (uOv < 3.5) {     // Lightning: crawling arcs, strobing
        float arc = smoothstep(0.035, 0.0, abs(fbm(px * 0.045 + vec2(uTime * 9.0, uSeed)) - 0.5));
        float strobe = step(0.45, fract(uTime * 11.0 + uSeed));
        base += uOvCol * arc * 1.6 * uOvAmt * strobe + vec3(0.1, 0.12, 0.2) * uOvAmt;
      } else if (uOv < 4.5) {     // Dark: drained colour, violet smoke inside
        base = mix(base, vec3(l) * 0.55, 0.6 * uOvAmt);
        base += uOvCol * smoothstep(0.52, 0.82, n) * 0.9 * uOvAmt;
      } else if (uOv < 5.5) {     // Spirit: warm light breathing over the body
        base += uOvCol * (0.25 + 0.2 * sin(uTime * 5.0)) * uOvAmt + uOvCol * smoothstep(0.6, 0.85, n) * 0.5 * uOvAmt;
      } else {                    // Physical DoT: bleeding, red streaks running down
        float st = smoothstep(0.6, 0.95, noise(vec2(px.x * 0.12 + uSeed, px.y * 0.012 - uTime * 1.5)));
        base = mix(base, base * vec3(1.0, 0.55, 0.55), 0.25 * uOvAmt); base = mix(base, vec3(0.75, 0.04, 0.06), st * 0.7 * uOvAmt);
      }
    }
    base = mix(base, vec3(1.0), uFlash);
    col = clamp(base, 0.0, 4.0) * a;
  }
  float ga = g * uGlow * (1.0 - a);
  gl_FragColor = vec4(col, a) + vec4(uGlowCol * ga, ga);
}`;
const rgb = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
function unitFilter(seed) {
  const f = new PIXI.Filter(undefined, FRAG, {
    uTime: 0, uFlash: 0, uTintAmt: 0, uDesat: 0, uDark: 0, uOv: 0, uOvAmt: 0, uGlow: 0, uRadius: 7, uSeed: seed,
    uTint: rgb(0xffffff), uGlowCol: rgb(0xffffff), uOvCol: rgb(0xffffff),
  });
  f.padding = 26;
  return f;
}

// ------------------------------------------------------------------ the stage
const world = new PIXI.Container(); app.stage.addChild(world);
const ZOOM = 1.22, zoom = new PIXI.Container(); zoom.scale.set(ZOOM); zoom.position.set((W / 2) * (1 - ZOOM), GY * (1 - ZOOM) + 26); world.addChild(zoom);
const bg = new PIXI.Graphics(); zoom.addChild(bg);
(function drawBg() {
  for (let i = 0; i < 24; i++) { const t = i / 23; bg.beginFill(lerpC(0x1b1530, 0x2c2238, t)).drawRect(-140, (H + 160) * t - 120, W + 280, (H + 160) / 23 + 2).endFill(); }
  bg.beginFill(0x15101f).drawRect(-140, GY - 6, W + 280, H - GY + 86).endFill();
  bg.beginFill(0x3a2e4a, 0.55).drawRect(-40, GY - 6, W + 80, 3).endFill();
  for (let x = -40; x < W + 40; x += 46) bg.beginFill(0x231a30, 0.9).drawRect(x, GY + 10 + ((x / 46) % 2) * 9, 26, 3).endFill();
})();
const behind = new PIXI.Container(), units = new PIXI.Container(), front = new PIXI.Container(), ui = new PIXI.Container();
zoom.addChild(behind, units, front, ui);
const flashRect = new PIXI.Graphics().beginFill(0xffffff).drawRect(0, 0, W, H).endFill(); flashRect.alpha = 0; flashRect.blendMode = PIXI.BLEND_MODES.ADD; app.stage.addChild(flashRect);

function lerpC(a, b, t) { const A = rgb(a), B = rgb(b); return (Math.round((A[0] + (B[0] - A[0]) * t) * 255) << 16) | (Math.round((A[1] + (B[1] - A[1]) * t) * 255) << 8) | Math.round((A[2] + (B[2] - A[2]) * t) * 255); }

const T = {}; // textures
function tex(uri) { return PIXI.Texture.from(uri); }
for (const k of Object.keys(ASSETS.merc)) { T['m-' + k] = tex(ASSETS.merc[k]); T['b-' + k] = tex(ASSETS.mask[k]); }
for (const k of Object.keys(ASSETS.foeA)) { T['a-' + k] = tex(ASSETS.foeA[k]); T['z-' + k] = tex(ASSETS.foeB[k]); }
function canvasTex(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return PIXI.Texture.from(c); }
const P = {
  dot: canvasTex(64, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
  streak: canvasTex(64, (g, s) => { const r = g.createLinearGradient(0, 0, s, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.7, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, s / 2 - 3, s, 6); }),
  shard: canvasTex(64, (g, s) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(s / 2, 2); g.lineTo(s / 2 + 9, s / 2); g.lineTo(s / 2, s - 2); g.lineTo(s / 2 - 9, s / 2); g.closePath(); g.fill(); }),
  smoke: canvasTex(96, (g, s) => { const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.6, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, s, s); }),
  star: canvasTex(64, (g, s) => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 28, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } g.closePath(); g.fill(); }),
};

// ------------------------------------------------------------------ the clock: game time stops in a hit stop, slows with the speed
let gt = 0, stop = 0; const waits = [], tweens = [], parts = [], ticks = [];
const wait = ms => new Promise(res => waits.push({ t: gt + ms, res }));
function tween(dur, fn, done) { tweens.push({ t0: gt, dur, fn, done }); fn(0); }
function hitStop(ms) { if (layers.stop) stop = Math.max(stop, ms); }
let shakeAmt = 0;
function shake(a) { if (layers.shake) shakeAmt = Math.max(shakeAmt, a); }
app.ticker.add(() => {
  const real = app.ticker.deltaMS;
  let dt = 0;
  if (stop > 0) stop -= real; else dt = real * state.speed;
  gt += dt;
  for (let i = waits.length - 1; i >= 0; i--) if (waits[i].t <= gt) { waits[i].res(); waits.splice(i, 1); }
  for (const w of tweens.slice()) { const p = Math.min(1, (gt - w.t0) / w.dur); w.fn(p); if (p >= 1) { tweens.splice(tweens.indexOf(w), 1); w.done && w.done(); } } // in start order: a later tween (a lasting status) wins over an earlier one (the hit)
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.life += dt;
    const p = q.life / q.max;
    if (p >= 1) { q.s.destroy(); parts.splice(i, 1); continue; }
    const k = dt / 1000;
    q.vx *= Math.pow(q.drag, k * 60); q.vy = q.vy * Math.pow(q.drag, k * 60) + q.grav * k;
    if (q.tx !== undefined) { q.s.x += (q.tx - q.s.x) * Math.min(1, k * q.pull); q.s.y += (q.ty - q.s.y) * Math.min(1, k * q.pull); }
    q.s.x += q.vx * k; q.s.y += q.vy * k; q.s.rotation += q.spin * k;
    if (q.align) q.s.rotation = Math.atan2(q.vy, q.vx);
    const sc = q.s0 + (q.s1 - q.s0) * p; q.s.scale.set(sc * (q.sx || 1), sc);
    q.s.alpha = q.a0 * (p < q.fadeIn ? p / q.fadeIn : 1 - Math.max(0, (p - q.fadeOut) / (1 - q.fadeOut)));
  }
  for (const f of ticks) f(dt);
  const s = shakeAmt; world.x = s ? (Math.random() * 2 - 1) * s : 0; world.y = s ? (Math.random() * 2 - 1) * s * 0.6 : 0;
  shakeAmt = Math.max(0, shakeAmt - real * 0.04);
  for (const u of all) u.f.uniforms.uTime = gt / 1000;
  if (merc.bladeF) merc.bladeF.uniforms.uTime = gt / 1000;
});
function part(o) {
  if (!layers.particles) return;
  const s = new PIXI.Sprite(o.tex || P.dot); s.anchor.set(0.5); s.tint = o.color ?? 0xffffff; s.blendMode = o.normal ? PIXI.BLEND_MODES.NORMAL : PIXI.BLEND_MODES.ADD;
  s.x = o.x; s.y = o.y; s.rotation = o.rot || 0; (o.layer || front).addChild(s);
  parts.push({ s, life: 0, max: o.life || 600, vx: o.vx || 0, vy: o.vy || 0, drag: o.drag ?? 0.96, grav: o.grav || 0, spin: o.spin || 0, s0: o.s0 ?? 0.5, s1: o.s1 ?? 0.1, sx: o.sx, a0: o.a ?? 1, fadeIn: o.fadeIn ?? 0.05, fadeOut: o.fadeOut ?? 0.4, align: o.align, tx: o.tx, ty: o.ty, pull: o.pull });
}
const rnd = (a, b) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ units
const all = [];
function makeUnit(o) {
  const c = new PIXI.Container(); c.x = o.x; c.y = GY;
  const s = new PIXI.Sprite(T[o.key + 'idle']); s.anchor.set(o.ax, 1); s.scale.set(o.sx, o.sy);
  const f = unitFilter(Math.random() * 50); s.filters = [f];
  c.addChild(s); units.addChild(c);
  const bar = new PIXI.Graphics(); c.addChild(bar);
  const u = { ...o, c, s, f, pose: 'idle', bar, atb: Math.random() * 0.6, statuses: {}, home: o.x };
  all.push(u); return u;
}
const merc = makeUnit({ name: 'merc', key: 'm-', x: 190, ax: 0, sx: 1, sy: 1, w: 320, h: 256 });
const foeA = makeUnit({ name: 'Bandit', key: 'a-', x: 680, ax: 0.5, sx: -0.86, sy: 0.86, w: 512, h: 256, head: -200 });
const foeB = makeUnit({ name: 'Skeleton', key: 'z-', x: 875, ax: 0.5, sx: -0.86, sy: 0.86, w: 512, h: 256, head: -215 });
const foes = [foeA, foeB];
window.__fx = { state, merc, get gt() { return gt; }, get stop() { return stop; }, waits, tweens };
// the merc's blade: the mask of its current frame, drawn over the sprite, lit by the same shader in additive blend
const blade = new PIXI.Sprite(T['b-idle']); blade.anchor.set(0, 1); merc.c.addChild(blade); blade.alpha = 0;
merc.bladeF = unitFilter(7); merc.bladeF.blendMode = PIXI.BLEND_MODES.ADD; merc.bladeF.padding = 30; blade.filters = [merc.bladeF];
function setPose(u, pose) {
  u.pose = pose;
  const k = u === merc ? (pose === 'idle' && Math.floor(gt / 700) % 2 ? 'idle-b' : pose) : pose;
  const t = T[u.key + k] || T[u.key + 'idle'];
  if (u.s.texture !== t) u.s.texture = t;
  if (u === merc) { blade.texture = T['b-' + k] || T['b-idle']; }
}
const cx = u => (u === merc ? u.c.x + 165 : u.c.x);
function chest(u) { return { x: cx(u), y: GY - 120 }; }
// the merc's anchors in stage space for its current frame (the mask's two points)
function anchor(name) { const k = merc.s.texture === T['m-idle-b'] ? 'idle-b' : merc.pose; const a = ASSETS.anch[k] || ASSETS.anch.idle; return { x: merc.c.x + a[name][0], y: GY - a.h + a[name][1] }; }
// idle breathing for every unit, the attack bars, and the persistent states
ticks.push(dt => {
  for (const u of all) {
    if (u.pose === 'idle') setPose(u, 'idle');
    if (u !== merc && u.pose === 'idle') { const b = 1 + Math.sin(gt / 360 + u.home) * 0.008; u.s.scale.y = u.sy * b; }
    u.atb = Math.min(1, u.atb + dt / 5200); if (u.atb >= 1) u.atb = 0;
    const bw = 90, by = 14, bx = u === merc ? 115 : -bw / 2;
    u.bar.clear().beginFill(0x0c0812, 0.85).drawRoundedRect(bx - 2, by - 2, bw + 4, 9, 3).endFill()
      .beginFill(u.statuses.stunned ? 0xffd25a : 0x8fd3ff).drawRoundedRect(bx, by, bw * u.atb, 5, 2).endFill();
  }
  ambient(dt);
});

// ------------------------------------------------------------------ persistent decoration: weapon enchant, elite aura, Strength
let ambT = 0;
function ambient(dt) {
  ambT += dt;
  const e = EL[state.el], on = layers.shader;
  // merc: Strength aura, or the enchant's softer glow
  const mf = merc.f.uniforms;
  if (!merc.flashing) {
    mf.uGlow = on && state.buff ? 0.95 : 0; mf.uGlowCol = rgb(0xff6a3a); mf.uRadius = 9;
  }
  const af = foeA.f.uniforms;
  if (!foeA.flashing) { af.uGlow = on && state.elite ? 1.0 : (foeA.statuses.weak && on ? 0.6 : 0); af.uGlowCol = rgb(state.elite ? 0xff2b55 : 0x9b6bff); af.uRadius = state.elite ? 10 : 6; }
  const bf = foeB.f.uniforms;
  if (!foeB.flashing) { bf.uGlow = foeB.statuses.weak && on ? 0.6 : 0; bf.uGlowCol = rgb(0x9b6bff); bf.uRadius = 6; }
  if (!state.busy) {
    const want = state.enchant && layers.blade ? 0.8 : 0;
    blade.alpha += (want - blade.alpha) * Math.min(1, dt / 120);
    if (blade.alpha > 0.05) lightBlade(e, blade.alpha);
  }
  if (ambT > 70) {
    ambT = 0;
    if (state.enchant && layers.blade && !state.busy) bladeMote(e, 0.6);
    if (state.buff && on) { const x = merc.c.x + rnd(110, 230), y = GY - rnd(20, 200); part({ tex: P.streak, x, y, vy: -rnd(60, 120), color: 0xff7a3a, s0: 0.35, s1: 0.2, sx: 0.4, rot: -Math.PI / 2, life: 700, a: 0.8, layer: behind }); }
    if (state.elite && on) { const x = foeA.c.x + rnd(-60, 60), y = GY - rnd(10, 180); part({ x, y, vy: -rnd(30, 70), color: 0xff2b55, s0: 0.4, s1: 0, life: 900, a: 0.7, layer: behind }); }
  }
}
function lightBlade(e, a) {
  const u = merc.bladeF.uniforms;
  u.uTintAmt = 1; u.uDesat = 1; u.uTint = rgb(e.mid); u.uGlow = 1.3 * a; u.uGlowCol = rgb(e.mid); u.uRadius = 7;
  u.uOv = e.ov; u.uOvAmt = e.ov === 6 ? 0 : 0.8; u.uOvCol = rgb(e.core);
}
function bladePoint(t) { const h = anchor('hilt'), p = anchor('tip'); return { x: h.x + (p.x - h.x) * t, y: h.y + (p.y - h.y) * t }; }
function bladeMote(e, k) {
  const p = bladePoint(rnd(0.15, 1));
  if (state.el === 'Fire') part({ x: p.x, y: p.y, vx: rnd(-15, 15), vy: -rnd(50, 110), color: Math.random() < 0.5 ? e.mid : e.core, s0: 0.28 * k + 0.1, s1: 0, life: 650 });
  else if (state.el === 'Frost') part({ tex: Math.random() < 0.3 ? P.shard : P.smoke, x: p.x, y: p.y, vx: rnd(-10, 10), vy: rnd(10, 35), color: e.mid, s0: 0.16, s1: 0.32, a: 0.55, life: 900 });
  else if (state.el === 'Lightning') sparkArc(p, e, 22);
  else if (state.el === 'Dark') part({ tex: P.smoke, x: p.x, y: p.y, vx: rnd(-8, 8), vy: -rnd(15, 40), color: 0x3a0f66, normal: true, s0: 0.15, s1: 0.45, a: 0.7, life: 1000 });
  else if (state.el === 'Spirit') part({ x: p.x + rnd(-6, 6), y: p.y, vy: -rnd(20, 50), color: e.core, s0: 0.22, s1: 0, life: 800 });
  else part({ tex: P.star, x: p.x, y: p.y, color: 0xffffff, s0: 0.0, s1: 0.4, a: 0.9, life: 260, fadeOut: 0.3, spin: 3 });
}
function sparkArc(p, e, len) {
  if (!layers.particles) return;
  const g = new PIXI.Graphics(); g.blendMode = PIXI.BLEND_MODES.ADD; front.addChild(g);
  const pts = boltPts(p.x, p.y, p.x + rnd(-len, len), p.y + rnd(-len, len), len * 0.4, 3);
  g.lineStyle(3, e.edge, 0.7).moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.lineStyle(1.2, 0xffffff, 1).moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  tween(120, p2 => { g.alpha = 1 - p2; }, () => g.destroy());
}
function boltPts(x0, y0, x1, y1, disp, depth) {
  let pts = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) { const n = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; n.push([ax, ay], [(ax + bx) / 2 + rnd(-disp, disp), (ay + by) / 2 + rnd(-disp, disp)]); } n.push(pts[pts.length - 1]); pts = n; disp *= 0.55; }
  return pts.flat();
}

// ------------------------------------------------------------------ the pieces of an action
function flash(u, ms = 160) {
  if (!layers.shader) return;
  const f = u.f.uniforms; u.flashing = true;
  tween(ms, p => { f.uFlash = 1 - p; }, () => { f.uFlash = 0; u.flashing = false; });
}
function tintPulse(u, color, ms, amt = 0.7) {
  if (!layers.shader) return;
  const f = u.f.uniforms; f.uTint = rgb(color);
  tween(ms, p => { f.uTintAmt = amt * (1 - p); }, () => { f.uTintAmt = 0; });
}
function overlay(u, e, ms, from = 1, to = 0) {
  if (!layers.shader) return;
  const f = u.f.uniforms; f.uOv = e.ov; f.uOvCol = rgb(e.ov === 4 ? 0x8a3cff : e.mid);
  tween(ms, p => { f.uOvAmt = from + (to - from) * p; }, () => { f.uOvAmt = to; });
}
function knock(u, px, ms = 260) {
  const dir = u === merc ? -1 : 1;
  tween(ms, p => { const k = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75; u.c.x = u.home + dir * px * Math.sin(k * Math.PI / 2); });
}
function number(u, val, e, o = {}) {
  if (!layers.numbers) return;
  const t = new PIXI.Text(String(val), { fontFamily: 'Chakra Petch, Trebuchet MS, sans-serif', fontWeight: '700', fontSize: o.size || 34, fill: o.color ?? e.num, stroke: 0x140b1c, strokeThickness: 6, lineJoin: 'round' });
  t.anchor.set(0.5); const x0 = cx(u) + rnd(-14, 14) + (o.dx || 0), y0 = GY - 210 - (o.dy || 0); t.x = x0; t.y = y0; ui.addChild(t);
  tween(900, p => { const pop = p < 0.12 ? 1.7 - 0.7 * (p / 0.12) : 1; t.scale.set(pop); t.y = y0 - 46 * Math.sqrt(p); t.alpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1; }, () => t.destroy());
}
function tag(u, text, color) {
  if (!layers.numbers) return;
  const t = new PIXI.Text(text, { fontFamily: 'Chakra Petch, Trebuchet MS, sans-serif', fontWeight: '600', fontSize: 17, fill: color, stroke: 0x140b1c, strokeThickness: 4, letterSpacing: 1 });
  t.anchor.set(0.5); t.x = cx(u); t.y = GY - 255; ui.addChild(t);
  tween(1100, p => { t.y = GY - 255 - 14 * p; t.alpha = p > 0.75 ? 1 - (p - 0.75) / 0.25 : Math.min(1, p * 6); }, () => t.destroy());
}
function slash(e, big, target) {
  if (!layers.trail) return;
  // the arc from the wind-up's tip to the attack's tip, pivoting near the hand: drawn as a tapered crescent, glow under a sharp core
  // the pivot is the shoulder of the attack frame; the arc runs from the wind-up's tip angle to the attack's tip (both anchors)
  const A = ASSETS.anch, top = GY - A.attack.h, piv = { x: 0, y: 0 };
  const wt = { x: merc.c.x + A.windup.tip[0], y: GY - A.windup.h + A.windup.tip[1] }, at = { x: merc.c.x + A.attack.tip[0], y: top + A.attack.tip[1] };
  // the tip's path: a circle through the wind-up's tip and the attack's tip, bulging up (a sweep of about 110°), so the trail ends on the blade
  const sweep = (big ? 140 : 110) * Math.PI / 180, mx = (wt.x + at.x) / 2, my = (wt.y + at.y) / 2, cl = Math.hypot(at.x - wt.x, at.y - wt.y);
  let nx = -(at.y - wt.y) / cl, ny = (at.x - wt.x) / cl; if (ny < 0) { nx = -nx; ny = -ny; }
  const dd = (cl / 2) / Math.tan(sweep / 2); piv.x = mx + nx * dd; piv.y = my + ny * dd;
  const a0 = Math.atan2(wt.y - piv.y, wt.x - piv.x); let a1 = Math.atan2(at.y - piv.y, at.x - piv.x); if (a1 < a0) a1 += Math.PI * 2;
  const r = Math.hypot(at.x - piv.x, at.y - piv.y) + 6, wMax = big ? 62 : 44;
  const glow = new PIXI.Graphics(), core = new PIXI.Graphics(); glow.blendMode = core.blendMode = PIXI.BLEND_MODES.ADD;
  glow.filters = [new PIXI.BlurFilter(10)]; front.addChild(glow, core);
  const draw = rev => {
    glow.clear(); core.clear();
    const N = 26, end = a0 + (a1 - a0) * rev;
    for (let i = 0; i < N; i++) {
      const t0 = i / N, t1 = (i + 1) / N, b0 = a0 + (end - a0) * t0, b1 = a0 + (end - a0) * t1, w = wMax * Math.sin(Math.PI * Math.min(1, t1 * 1.05)) * (0.3 + 0.7 * t1);
      const pts = [piv.x + Math.cos(b0) * r, piv.y + Math.sin(b0) * r, piv.x + Math.cos(b1) * r, piv.y + Math.sin(b1) * r, piv.x + Math.cos(b1) * (r - w), piv.y + Math.sin(b1) * (r - w), piv.x + Math.cos(b0) * (r - w * 0.9), piv.y + Math.sin(b0) * (r - w * 0.9)];
      glow.beginFill(e.mid, 0.15 + 0.6 * t1).drawPolygon(pts).endFill();
      core.beginFill(lerpC(e.mid, e.core, t1), 0.1 + 0.85 * t1 * t1).drawPolygon(pts.map((v, j) => j % 2 ? piv.y + (v - piv.y) * 1.0 : v)).endFill();
    }
  };
  tween(90, p => draw(p), () => tween(240, p => { glow.alpha = core.alpha = 1 - p; }, () => { glow.destroy(); core.destroy(); }));
}
function afterimage(key, e) {
  if (!layers.trail) return;
  const g = new PIXI.Sprite(T[key]); g.anchor.set(0, 1); g.x = merc.c.x; g.y = GY; g.tint = e.mid; g.blendMode = PIXI.BLEND_MODES.ADD; behind.addChild(g);
  tween(220, p => { g.alpha = 0.45 * (1 - p); g.x = merc.c.x - 18 * p; }, () => g.destroy());
}
// the impact on a target: per element
function impact(u, e, scale = 1) {
  const p = chest(u), el = state.el;
  if (layers.particles) {
    // the core burst every element shares: a star, flash ring
    part({ tex: P.star, x: p.x, y: p.y, color: e.core, s0: 0.4 * scale, s1: 1.6 * scale, life: 180, fadeOut: 0.2, rot: rnd(0, 3) });
    part({ x: p.x, y: p.y, color: e.mid, s0: 1.2 * scale, s1: 3.2 * scale, a: 0.8, life: 260 });
  }
  if (el === 'Physical') {
    for (let i = 0; i < 16 * scale; i++) { const a = rnd(-1.2, 1.2), v = rnd(260, 620); part({ tex: P.streak, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: i % 3 ? 0xffe9a8 : 0xffffff, s0: 0.5, s1: 0.2, sx: 1.2, align: true, life: rnd(180, 340), drag: 0.9 }); }
    for (let i = 0; i < 6; i++) part({ x: p.x, y: p.y, vx: rnd(60, 240), vy: -rnd(120, 300), grav: 900, color: 0x3a2a24, normal: true, s0: 0.14, s1: 0.1, life: 600 });
  } else if (el === 'Fire') {
    for (let i = 0; i < 26 * scale; i++) { const a = rnd(-Math.PI, Math.PI), v = rnd(60, 340); part({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, grav: -120, color: [e.core, e.mid, e.edge][i % 3], s0: rnd(0.25, 0.55), s1: 0, life: rnd(400, 800), drag: 0.93 }); }
    for (let i = 0; i < 7; i++) part({ tex: P.smoke, x: p.x + rnd(-20, 20), y: p.y + rnd(-20, 20), vx: rnd(40, 120), vy: -rnd(40, 100), color: e.mid, s0: 0.4, s1: 1.1, a: 0.75, life: 500 });
    overlay(u, e, 700, 0.45, 0);
  } else if (el === 'Frost') {
    for (let i = 0; i < 18 * scale; i++) { const a = rnd(-1.6, 1.6), v = rnd(200, 480); part({ tex: P.shard, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: i % 2 ? e.mid : e.core, s0: 0.45, s1: 0.2, align: true, life: rnd(300, 520), drag: 0.9 }); }
    for (let i = 0; i < 10; i++) part({ tex: P.smoke, x: p.x + rnd(-30, 30), y: p.y + rnd(-30, 30), vy: rnd(5, 30), color: e.mid, s0: 0.3, s1: 0.8, a: 0.4, life: 900 });
    overlay(u, e, 1400, 1, 0);
  } else if (el === 'Lightning') {
    bolt(p.x + rnd(-40, 40), -10, p.x, p.y, e);
    for (let i = 0; i < 4; i++) sparkArc({ x: p.x + rnd(-30, 30), y: p.y + rnd(-60, 40) }, e, 40);
    screenFlash(0.18, e.mid); overlay(u, e, 900, 1, 0);
  } else if (el === 'Dark') {
    for (let i = 0; i < 20; i++) { const a = rnd(0, 6.28), d = rnd(70, 130); part({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, tx: p.x, ty: p.y, pull: 9, color: e.mid, s0: 0.35, s1: 0.1, life: 260 }); }
    for (let i = 0; i < 9; i++) part({ tex: P.smoke, x: p.x + rnd(-25, 25), y: p.y + rnd(-25, 25), vx: rnd(-40, 40), vy: -rnd(20, 70), color: 0x24083d, normal: true, s0: 0.5, s1: 1.4, a: 0.8, life: 900 });
    overlay(u, e, 1100, 1, 0);
  } else if (el === 'Spirit') {
    pillar(u, e);
    for (let i = 0; i < 18; i++) part({ x: p.x + rnd(-50, 50), y: p.y + rnd(-60, 80), vy: -rnd(40, 120), color: e.core, s0: 0.3, s1: 0, life: rnd(500, 900) });
    overlay(u, e, 900, 1, 0);
  }
}
function bolt(x0, y0, x1, y1, e) {
  if (!layers.particles) return;
  const g = new PIXI.Graphics(), c = new PIXI.Graphics(); g.blendMode = c.blendMode = PIXI.BLEND_MODES.ADD; g.filters = [new PIXI.BlurFilter(8)]; front.addChild(g, c);
  let n = 0;
  const redraw = () => { const pts = boltPts(x0, y0, x1, y1, 46, 6); g.clear().lineStyle(12, e.edge, 0.9); c.clear().lineStyle(3, 0xffffff, 1); for (const k of [g, c]) { k.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) k.lineTo(pts[i], pts[i + 1]); } };
  redraw();
  tween(260, p => { if (Math.floor(p * 4) !== n) { n = Math.floor(p * 4); redraw(); } g.alpha = c.alpha = 1 - p * p; }, () => { g.destroy(); c.destroy(); });
}
function pillar(u, e) {
  if (!layers.particles) return;
  const g = new PIXI.Graphics(); g.blendMode = PIXI.BLEND_MODES.ADD; g.filters = [new PIXI.BlurFilter(14)];
  for (let i = 0; i < 6; i++) g.beginFill(e.mid, 0.16).drawRect(u.c.x - 60 + i * 8, -20, 120 - i * 16, GY + 20).endFill();
  front.addChild(g); tween(600, p => { g.alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8; g.scale.x = 1; }, () => g.destroy());
}
function screenFlash(a, color) { if (!layers.shake) return; flashRect.tint = color; tween(160, p => { flashRect.alpha = a * (1 - p); }); }
function ring(x, y, e, maxR, ms) {
  if (!layers.particles) return;
  const g = new PIXI.Graphics(); g.blendMode = PIXI.BLEND_MODES.ADD; g.filters = [new PIXI.BlurFilter(4)]; behind.addChild(g);
  tween(ms, p => { const r = 20 + maxR * p; g.clear().lineStyle(10 * (1 - p) + 2, e.mid, 0.9 * (1 - p)).drawEllipse(x, y, r, r * 0.18).lineStyle(3, e.core, 1 - p).drawEllipse(x, y, r * 0.95, r * 0.17); }, () => g.destroy());
}

// ------------------------------------------------------------------ the actions
async function wind(ab, e) {
  setPose(merc, 'windup');
  if (layers.blade) {
    tween(ab.windup * 0.8, p => { blade.alpha = Math.max(blade.alpha, p); lightBlade(e, 0.35 + 0.9 * p * (ab.big ? 1.25 : 1)); });
    const n = Math.round(ab.windup / 45);
    for (let i = 0; i < n; i++) setTimeoutGame(i * 45, () => bladeMote(e, 0.6 + i / n));
  }
  if (ab.big) { tintPulse(merc, e.mid, ab.windup, 0.35); if (layers.particles) for (let i = 0; i < 14; i++) setTimeoutGame(i * 40, () => { const a = rnd(0, 6.28); const x = merc.c.x + 170, y = GY - 120; part({ x: x + Math.cos(a) * 110, y: y + Math.sin(a) * 110, tx: x, ty: y, pull: 6, color: e.mid, s0: 0.3, s1: 0.05, life: 380 }); }); }
  await wait(ab.windup);
}
function setTimeoutGame(ms, fn) { wait(ms).then(fn); }
async function strike(target, ab, e, mult = 1) {
  const dmg = Math.round(ab.dmg * mult * rnd(0.92, 1.08));
  flash(target, 120); tintPulse(target, e.mid, 380, 0.3);
  setPose(target, 'hurt'); impact(target, e, ab.big ? 1.5 : mult < 1 ? 0.7 : 1);
  hitStop(ab.stop * (mult < 1 ? 0.6 : 1)); shake(ab.shake * mult);
  knock(target, ab.knock * mult, ab.big ? 360 : 260);
  number(target, dmg, e, { size: ab.big ? 52 : mult < 1 ? 26 : 36 });
  setTimeoutGame(420, () => { if (target.pose === 'hurt') setPose(target, 'idle'); });
  return dmg;
}
async function act() {
  if (state.busy) return; state.busy = true; setButtons(true);
  try {
    const ab = AB[state.ab], e = EL[state.el];
    if (ab.ward) { await doWard(e); return; }
    await wind(ab, e);
    afterimage('m-windup', e);
    setPose(merc, 'attack');
    if (ab.all) {
      slash(e, false, null); ring(merc.c.x + 250, GY - 2, e, 760, 520); shake(4);
      await wait(150); strike(foeA, ab, e); await wait(120); strike(foeB, ab, e);
    } else {
      slash(e, ab.big, null);
      await wait(70); strike(foeA, ab, e);
      if (ab.second) { await wait(110); slashSecond(e); await wait(60); strike(foeB, ab, e, ab.second); }
      if (ab.dot) burn(foeA, e, ab.dot);
      if (ab.stun) stun(foeA, e);
      if (ab.weak) weaken(foeA, e);
    }
    await wait(330); setPose(merc, 'idle');
    tween(260, p => { if (!state.enchant || !layers.blade) blade.alpha = Math.min(blade.alpha, 1 - p); });
    await wait(400);
  } finally { state.busy = false; setButtons(false); }
}
function slashSecond(e) {
  if (!layers.trail) return;
  const g = new PIXI.Graphics(); g.blendMode = PIXI.BLEND_MODES.ADD; g.filters = [new PIXI.BlurFilter(3)]; front.addChild(g);
  const x = foeB.c.x, y = GY - 130;
  tween(200, p => { g.clear().lineStyle(14 * (1 - p) + 2, e.mid, 1 - p).moveTo(x - 70, y - 60).quadraticCurveTo(x + 10, y - 20, x + 60, y + 50); }, () => g.destroy());
}
function burn(u, e, secs) {
  u.statuses.dot = true;
  if (layers.shader) { const f = u.f.uniforms; f.uOv = e.ov; f.uOvCol = rgb(e.ov === 4 ? 0x8a3cff : e.ov === 6 ? 0xb01020 : e.mid); tween(secs * 1000, p => { f.uOvAmt = 0.85 * (p > 0.85 ? (1 - p) / 0.15 : 1); }, () => { f.uOvAmt = 0; u.statuses.dot = false; }); }
  for (let i = 1; i <= secs; i++) setTimeoutGame(i * 1000, () => {
    number(u, Math.round(rnd(9, 13)), e, { size: 22, dy: -20 }); flash(u, 90);
    const p = chest(u);
    if (state.el === 'Physical') for (let j = 0; j < 6; j++) part({ x: p.x + rnd(-25, 25), y: p.y + rnd(-30, 30), vx: rnd(-30, 30), vy: rnd(-80, 0), grav: 700, color: 0xb0101a, normal: true, s0: 0.12, s1: 0.08, life: 600 });
    else for (let j = 0; j < 8; j++) part({ x: p.x + rnd(-35, 35), y: p.y + rnd(-50, 60), vy: -rnd(40, 100), color: e.mid, s0: 0.3, s1: 0, life: 600 });
  });
  setTimeoutGame(400, () => tag(u, state.el === 'Physical' ? 'BLEEDING' : state.el === 'Fire' ? 'BURNING' : state.el === 'Frost' ? 'FROSTBITE' : state.el === 'Lightning' ? 'SHOCKED' : state.el === 'Dark' ? 'BLIGHTED' : 'SEARED', e.num));
}
function stun(u, e) {
  u.statuses.stunned = true; tag(u, 'KNOCKED BACK', 0xffd25a);
  const a0 = u.atb; tween(260, p => { u.atb = Math.max(0, a0 - 0.35 * p); });
  const stars = [];
  if (layers.particles) for (let i = 0; i < 3; i++) { const s = new PIXI.Sprite(P.star); s.anchor.set(0.5); s.scale.set(0.42); s.tint = 0xffe27a; s.blendMode = PIXI.BLEND_MODES.ADD; front.addChild(s); stars.push(s); }
  tween(1600, p => { stars.forEach((s, i) => { const a = gt / 260 + i * 2.09; s.x = u.c.x + Math.cos(a) * 34; s.y = GY + u.head + Math.sin(a) * 9; s.alpha = p > 0.8 ? (1 - p) / 0.2 : 1; }); }, () => { stars.forEach(s => s.destroy()); u.statuses.stunned = false; });
}
function weaken(u, e) {
  u.statuses.weak = true; tag(u, 'WEAK · deals 15% less', 0xc9a2ff);
  const f = u.f.uniforms;
  if (layers.shader) tween(3000, p => { const k = p > 0.85 ? (1 - p) / 0.15 : Math.min(1, p * 8); f.uDesat = 0.45 * k; f.uDark = 0.18 * k; }, () => { f.uDesat = 0; f.uDark = 0; u.statuses.weak = false; });
  else setTimeoutGame(3000, () => { u.statuses.weak = false; });
  for (let i = 0; i < 14; i++) setTimeoutGame(i * 200, () => {
    if (!layers.particles) return;
    const g = new PIXI.Graphics(); g.blendMode = PIXI.BLEND_MODES.ADD; front.addChild(g);
    const x = u.c.x + rnd(-50, 50), y = GY - rnd(150, 230);
    g.lineStyle(4, 0xa07cff, 1).moveTo(-9, -5).lineTo(0, 4).lineTo(9, -5); g.x = x; g.y = y;
    tween(700, p => { g.y = y + 50 * p; g.alpha = 1 - p; }, () => g.destroy());
  });
}
async function doWard(e) {
  // Ward: the merc's shield on itself (a Block on the next hit), then the front foe's attack lands on it
  await wind({ windup: 360 }, e);
  const sh = new PIXI.Graphics(), glow = new PIXI.Graphics(); sh.blendMode = glow.blendMode = PIXI.BLEND_MODES.ADD; glow.filters = [new PIXI.BlurFilter(12)];
  const cx = merc.c.x + 170, cy = GY - 112; front.addChild(glow, sh);
  const drawSh = (k, crack) => {
    sh.clear(); glow.clear();
    glow.lineStyle(14, e.mid, 0.6 * k).drawEllipse(cx, cy, 128, 138);
    sh.beginFill(e.mid, 0.08 * k).lineStyle(3, e.core, 0.9 * k).drawEllipse(cx, cy, 124, 134).endFill();
    for (let i = 0; i < 6; i++) { const a = gt / 900 + i * Math.PI / 3; const x = cx + Math.cos(a) * 70, y = cy + Math.sin(a) * 76; sh.lineStyle(1.5, e.core, 0.45 * k); const hx = []; for (let j = 0; j < 6; j++) { const b = j * Math.PI / 3; hx.push(x + Math.cos(b) * 24, y + Math.sin(b) * 24); } sh.drawPolygon(hx); }
    if (crack) { sh.lineStyle(2.5, 0xffffff, k); const pts = boltPts(cx + 120, cy - 20, cx + 40, cy + 30, 18, 3); sh.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) sh.lineTo(pts[i], pts[i + 1]); }
  };
  setPose(merc, 'idle'); tag(merc, 'WARD', e.num);
  tween(220, p => drawSh(p, false));
  const keep = dt => drawSh(1, false); ticks.push(keep);
  await wait(700);
  // the foe's attack
  setPose(foeA, 'attack'); tween(160, p => { foeA.c.x = foeA.home - 60 * Math.sin(p * Math.PI / 2); });
  await wait(160);
  ticks.splice(ticks.indexOf(keep), 1);
  drawSh(1, true); hitStop(90); shake(5); screenFlash(0.12, e.mid);
  number(merc, 'BLOCKED 14', e, { size: 26, color: e.num, dx: 10 });
  if (layers.particles) for (let i = 0; i < 18; i++) { const a = rnd(-2.6, -0.6) + Math.PI, v = rnd(150, 380); part({ tex: P.shard, x: cx + 110, y: cy, vx: -Math.cos(a) * v, vy: Math.sin(a) * v, color: i % 2 ? e.mid : e.core, s0: 0.4, s1: 0.1, align: true, life: 480 }); }
  await wait(120);
  tween(220, p => { sh.alpha = glow.alpha = 1 - p; sh.scale.set(1 + 0.05 * p); }, () => { sh.destroy(); glow.destroy(); });
  tween(260, p => { foeA.c.x = foeA.home - 60 * (1 - p); }, () => setPose(foeA, 'idle'));
  await wait(500);
}

// ------------------------------------------------------------------ controls
const $ = s => document.querySelector(s);
function chips(sel, items, key, labelOf) {
  const box = $(sel); box.innerHTML = '';
  for (const k of Object.keys(items)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = labelOf(k); b.dataset.k = k; b.setAttribute('aria-pressed', String(state[key] === k));
    if (key === 'el') b.style.setProperty('--sw', '#' + EL[k].mid.toString(16).padStart(6, '0'));
    b.addEventListener('click', () => { state[key] = k; box.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.k === k))); if (key === 'ab' || key === 'el') act(); });
    box.appendChild(b);
  }
}
chips('#els', EL, 'el', k => EL[k].label);
chips('#abs', AB, 'ab', k => AB[k].label);
function setButtons(b) { $('#play').disabled = b; }
$('#play').addEventListener('click', act);
for (const k of Object.keys(layers)) { const c = $('#L-' + k); if (c) c.addEventListener('change', () => { layers[k] = c.checked; }); }
for (const k of ['enchant', 'elite', 'buff']) { const c = $('#S-' + k); c.addEventListener('change', () => { state[k] = c.checked; }); }
$('#slow').addEventListener('change', e => { state.speed = e.target.checked ? 0.25 : 1; });
$('#bare').addEventListener('click', () => { const on = !Object.values(layers).every(v => !v); for (const k of Object.keys(layers)) { layers[k] = !on; const c = $('#L-' + k); if (c) c.checked = !on; } $('#bare').textContent = on ? 'Turn decoration back on' : "Show today's game (frames only)"; });
// a first swing so the page opens moving
(document.fonts && document.fonts.load ? document.fonts.load('700 34px "Chakra Petch"').catch(() => {}) : Promise.resolve()).then(() => setTimeout(() => act(), 700));

// ------------------------------------------------------------------ the anchor / mask strip (2D canvas, the same assets)
const strip = document.getElementById('anchors');
if (strip) {
  for (const k of ['idle', 'windup', 'attack', 'hurt']) {
    const fig = document.createElement('figure'), cv = document.createElement('canvas'), a = ASSETS.anch[k];
    cv.width = a.w; cv.height = a.h; fig.appendChild(cv); if (k === 'attack') fig.className = 'wide';
    const cap = document.createElement('figcaption'); cap.textContent = k === 'windup' ? 'wind-up' : k; fig.appendChild(cap); strip.appendChild(fig);
    const im = new Image(), mk = new Image(); let n = 0;
    const go = () => {
      if (++n < 2) return; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
      const t = document.createElement('canvas'); t.width = a.w; t.height = a.h; const tg = t.getContext('2d'); tg.drawImage(mk, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#ff4d2e'; tg.fillRect(0, 0, a.w, a.h);
      g.globalAlpha = 0.85; g.drawImage(t, 0, 0); g.globalAlpha = 1;
      g.strokeStyle = '#ffe27a'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(a.hilt[0], a.hilt[1]); g.lineTo(a.tip[0], a.tip[1]); g.stroke(); g.setLineDash([]);
      for (const [p, c] of [[a.hilt, '#7fd6ff'], [a.tip, '#ffe27a']]) { g.fillStyle = c; g.strokeStyle = '#140b1c'; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 5, 0, 6.3); g.fill(); g.stroke(); }
    };
    im.onload = mk.onload = go; im.src = ASSETS.merc[k]; mk.src = ASSETS.mask[k];
  }
}
})();
