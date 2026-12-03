// Procedural FX textures, drawn once on 2D canvases and uploaded as GPU textures.
// Particles share ONE atlas source (ParticleContainer needs one base texture).
import { Texture, Rectangle } from 'pixi.js';

const CELL = 64;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Small deterministic RNG so every run draws identical textures.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function radial(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function drawDot(ctx, ox, oy) {
  radial(ctx, ox + 32, oy + 32, 30, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
}

function drawSpark(ctx, ox, oy) {
  const g = ctx.createLinearGradient(ox + 2, 0, ox + 62, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(ox + 32, oy + 32, 30, 4, 0, 0, Math.PI * 2); ctx.fill();
}

function drawShard(ctx, ox, oy) {
  ctx.save(); ctx.translate(ox + 32, oy + 32);
  const g = ctx.createLinearGradient(-26, 0, 26, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.6, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.6)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(4, -9); ctx.lineTo(28, 0); ctx.lineTo(4, 9); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawAsh(ctx, ox, oy, r) {
  ctx.save(); ctx.translate(ox + 32, oy + 32);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2; const d = 6 + r() * 7;
    ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.7);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawFlame(ctx, ox, oy, frame, r) {
  // Rising teardrop built from blurred lobes; each frame shifts lobes = flicker.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const t = i / (lobes - 1);
    const y = oy + 54 - t * 40 - frame * 0.6;
    const x = ox + 32 + Math.sin(frame * 0.9 + i * 1.7) * (3 + t * 7) + (r() - 0.5) * 3;
    const rad = (1 - t) * 17 + 5;
    const a = 0.35 * (1 - t * 0.6);
    radial(ctx, x, y, rad, [[0, `rgba(255,${Math.round(240 - t * 120)},${Math.round(150 - t * 140)},${a})`], [1, 'rgba(255,60,0,0)']]);
  }
  radial(ctx, ox + 32, oy + 48, 9, [[0, 'rgba(255,255,230,0.7)'], [1, 'rgba(255,200,80,0)']]);
  ctx.restore();
}

function drawSmoke(ctx, ox, oy, frame, r) {
  const grow = 0.55 + frame * 0.06;
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2; const d = r() * 12 * grow;
    radial(ctx, ox + 32 + Math.cos(a) * d, oy + 32 + Math.sin(a) * d, (10 + r() * 10) * grow,
      [[0, `rgba(255,255,255,${0.22 - frame * 0.012})`], [1, 'rgba(255,255,255,0)']]);
  }
}

function drawRingCell(ctx, ox, oy) {
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(ox + 32, oy + 32, 24, 0, Math.PI * 2); ctx.stroke();
}

// Atlas layout: row 0 = dot, spark, shard, ash, ring; row 1 = flame x8; row 2 = smoke x8.
export function makeParticleAtlas() {
  const c = canvas(CELL * 8, CELL * 3);
  const ctx = c.getContext('2d');
  const r = rng(7);
  drawDot(ctx, 0, 0);
  drawSpark(ctx, CELL, 0);
  drawShard(ctx, CELL * 2, 0);
  drawAsh(ctx, CELL * 3, 0, r);
  drawRingCell(ctx, CELL * 4, 0);
  for (let f = 0; f < 8; f++) drawFlame(ctx, f * CELL, CELL, f, r);
  for (let f = 0; f < 8; f++) drawSmoke(ctx, f * CELL, CELL * 2, f, rng(100 + (f >> 1)));
  const base = Texture.from(c);
  const cell = (col, row) => new Texture({ source: base.source, frame: new Rectangle(col * CELL, row * CELL, CELL, CELL) });
  return {
    base,
    dot: cell(0, 0), spark: cell(1, 0), shard: cell(2, 0), ash: cell(3, 0), ring: cell(4, 0),
    flame: Array.from({ length: 8 }, (_, i) => cell(i, 1)),
    smoke: Array.from({ length: 8 }, (_, i) => cell(i, 2)),
  };
}

export function makeGlow(size = 128) {
  const c = canvas(size, size); const ctx = c.getContext('2d');
  radial(ctx, size / 2, size / 2, size / 2, [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,0.65)'], [0.5, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
  return Texture.from(c);
}

// Soft capsule along +x, used for the glowing weapon blade (grip -> tip).
export function makeBeam() {
  const c = canvas(256, 64); const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(16, 0, 224, 64);
  radial(ctx, 16, 32, 16, [[0, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']]);
  radial(ctx, 240, 32, 16, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]);
  return Texture.from(c);
}

// Ribbon: along u (x) the tail fades in, the head is hot; across v a soft band.
export function makeRibbon() {
  const c = canvas(256, 48); const ctx = c.getContext('2d');
  const img = ctx.createImageData(256, 48);
  for (let y = 0; y < 48; y++) {
    const v = 1 - Math.abs(y / 47 - 0.5) * 2;
    for (let x = 0; x < 256; x++) {
      const u = x / 255;
      const a = Math.pow(v, 1.6) * Math.pow(u, 1.3);
      const core = Math.pow(v, 6) * u;
      const i = (y * 256 + x) * 4;
      img.data[i] = 255; img.data[i + 1] = Math.round(255 * (0.55 + 0.45 * core)); img.data[i + 2] = Math.round(255 * (0.35 + 0.65 * core));
      img.data[i + 3] = Math.round(255 * Math.min(1, a));
    }
  }
  ctx.putImageData(img, 0, 0);
  return Texture.from(c);
}

export function makeRing(size = 256) {
  const c = canvas(size, size); const ctx = c.getContext('2d');
  const m = size / 2;
  for (const [w, a] of [[18, 0.18], [8, 0.45], [3, 1]]) {
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = w;
    ctx.beginPath(); ctx.arc(m, m, m - 14, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(m + Math.cos(a) * (m - 30) - 3, m + Math.sin(a) * (m - 30) - 3, 6, 6);
  }
  return Texture.from(c);
}

export function makeScorch(size = 256) {
  const c = canvas(size, size); const ctx = c.getContext('2d');
  const r = rng(31);
  const m = size / 2;
  radial(ctx, m, m, m, [[0, 'rgba(10,6,4,0.95)'], [0.45, 'rgba(25,14,8,0.7)'], [1, 'rgba(30,20,10,0)']]);
  ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    let x = m; let y = m; let a = r() * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 14; y += Math.sin(a) * 14; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  return Texture.from(c);
}

// Impact flipbook (AnimatedSprite): expanding ring + rays over 8 frames.
export function makeImpactFrames() {
  const frames = [];
  for (let f = 0; f < 8; f++) {
    const c = canvas(128, 128); const ctx = c.getContext('2d');
    const t = (f + 1) / 8;
    const r = rng(50);
    ctx.globalCompositeOperation = 'lighter';
    radial(ctx, 64, 64, 18 + t * 30, [[0, `rgba(255,255,255,${0.9 * (1 - t)})`], [1, 'rgba(255,255,255,0)']]);
    ctx.strokeStyle = `rgba(255,255,255,${1 - t})`; ctx.lineWidth = 6 * (1 - t) + 1;
    ctx.beginPath(); ctx.arc(64, 64, 10 + t * 50, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = r() * Math.PI * 2; const l0 = 8 + t * 30; const l1 = l0 + 12 + r() * 20 * (1 - t);
      ctx.beginPath(); ctx.moveTo(64 + Math.cos(a) * l0, 64 + Math.sin(a) * l0); ctx.lineTo(64 + Math.cos(a) * l1, 64 + Math.sin(a) * l1); ctx.stroke();
    }
    frames.push(Texture.from(c));
  }
  return frames;
}

// Tileable noise for the heat-haze displacement map, centred on 128 (no shift).
export function makeHazeNoise(size = 128) {
  const c = canvas(size, size); const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const T = Math.PI * 2 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n1 = Math.sin(x * T * 3 + Math.sin(y * T * 2) * 2) * 0.5 + Math.sin(y * T * 5 + x * T * 2) * 0.3 + Math.sin((x + y) * T * 7) * 0.2;
      const n2 = Math.cos(y * T * 4 + Math.sin(x * T * 3) * 2) * 0.5 + Math.sin(x * T * 6 - y * T * 3) * 0.3 + Math.cos((x - y) * T * 5) * 0.2;
      const i = (y * size + x) * 4;
      img.data[i] = Math.round(128 + n1 * 127); img.data[i + 1] = Math.round(128 + n2 * 127); img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return Texture.from(c);
}

export function makeFxTextures() {
  return {
    atlas: makeParticleAtlas(),
    glow: makeGlow(),
    beam: makeBeam(),
    ribbon: makeRibbon(),
    ring: makeRing(),
    scorch: makeScorch(),
    impact: makeImpactFrames(),
    hazeNoise: makeHazeNoise(),
  };
}
