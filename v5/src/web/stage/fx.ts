// The effect layers of the stage: hit particles, rings, decals, swing ribbons and sweep bands, projectiles, beams, pillars, streams,
// waves and floating numbers. Ported from E-0399's stand-in renderer (renderer/app.js, D-1103 points 250-271), stand-in quality: the
// real game rebuilds the looks at E-0397's quality (point 236) and keeps the timing and placement. Coordinates are WORLD px (E-0399's
// scale: a 180 cm unit is 153 px tall); the stage maps the world onto its canvas.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { QualitySpec } from './quality';

export type Element = 'Physical' | 'Fire' | 'Frost' | 'Storm' | 'Dark' | 'Spirit';
/** The engine's damage types to the effects' element names (Lightning is Storm, Chaos is Dark). */
export const elementOf = (t: string | null | undefined): Element =>
  t === 'Lightning' ? 'Storm' : t === 'Chaos' ? 'Dark' : (['Fire', 'Frost', 'Storm', 'Dark', 'Spirit'].includes(t ?? '') ? (t as Element) : 'Physical');

export const EL: Record<Element, string> = { Physical: '#e8ecf2', Fire: '#ff7a2e', Frost: '#8fe0ff', Storm: '#2f4fc8', Dark: '#6a2a8a', Spirit: '#ffe7a0' };
export const RIM: Record<Element, string> = { Physical: '#ffffff', Fire: '#ffd08a', Frost: '#e6fbff', Storm: '#9fb4ff', Dark: '#c58ae6', Spirit: '#fff7dc' }; // a glow's hot core
export const COL = { buff: '#ffd24a', debuff: '#8a6fa8', heal: '#5fd47a', blood: '#b3121b', shield: '#bfe4ff', grey: '#8a8f99' };
/** each element's three tones for a drawn body: outer, middle, core */
export const TONES: Record<Element, [string, string, string]> = { Fire: ['#ff6a1a', '#ffb347', '#fff0b0'], Frost: ['#5ab8ff', '#a8e4ff', '#ffffff'], Storm: ['#2f4fc8', '#6a86ff', '#e6ecff'], Dark: ['#8a3ab0', '#5a1a80', '#d6a8ff'], Spirit: ['#ffc93a', '#ffe48a', '#ffffff'], Physical: ['#8a9ab4', '#cfd8e6', '#ffffff'] };
export const SPEED = { arrow: 2400, bolt: 1500, bomb: 1100, wave: 1400, orb: 1150, shards: 2300 } as Record<string, number>; // world px a second
export type WorkMaterial = 'wood' | 'rock' | 'anvil' | 'steam' | 'paper';

// ------------------------------------------------------------------ helpers
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeIn = (t: number): number => t * t, easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
export const easeIO = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
export const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
export const rgba = (hex: string, a: number): string => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const canvas = (w: number, h: number): HTMLCanvasElement => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const glowCache: Record<string, HTMLCanvasElement> = {};
export function glowSprite(color: string): HTMLCanvasElement {
  const hit = glowCache[color]; if (hit) return hit;
  const c = canvas(64, 64), g = c.getContext('2d')!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (glowCache[color] = c);
}
export function glowAt(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number): void {
  if (r <= 0 || a <= 0) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(glowSprite(color), x - r, y - r, r * 2, r * 2);
}
/** The image's alpha filled with one colour, blurred by `blur` px of the image (pre-blurred once and cached, so a soft aura or shadow
 * costs one drawImage a frame instead of a canvas filter; D-1115, for integrated graphics). Draw it at (-pad, -pad). */
const silCache = new Map<string, { c: HTMLCanvasElement; pad: number }>();
export function silhouette(img: HTMLImageElement | HTMLCanvasElement, color: string, blur = 0): { c: HTMLCanvasElement; pad: number } {
  const key = `${(img as HTMLImageElement).src ?? ''}|${img.width}x${img.height}|${color}|${Math.round(blur)}`, hit = silCache.get(key);
  if (hit) return hit;
  const pad = Math.ceil(blur * 2), w = img.width, h = img.height, c = canvas(w + 2 * pad, h + 2 * pad), g = c.getContext('2d')!;
  const flat = canvas(w, h), f = flat.getContext('2d')!;
  f.drawImage(img, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = color; f.fillRect(0, 0, w, h);
  if (blur > 0) g.filter = `blur(${blur.toFixed(1)}px)`;
  g.drawImage(flat, pad, pad);
  const out = { c, pad }; silCache.set(key, out); return out;
}
export function zig(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, jitter: number, n = 7): void {
  ctx.beginPath(); ctx.moveTo(x0, y0);
  for (let j = 1; j < n; j++) { const q = j / n; ctx.lineTo(lerp(x0, x1, q) + rnd(-jitter, jitter), lerp(y0, y1, q) + rnd(-jitter, jitter)); }
  ctx.lineTo(x1, y1); ctx.stroke();
}

/** What the effect layers need from the stage. */
export interface World { gy: number; q: QualitySpec; fx: FX }

// ------------------------------------------------------------------ the effect layers
export class FX {
  parts: any[] = []; rings: any[] = []; decals: any[] = []; ribbons: any[] = []; projs: any[] = []; texts: any[] = []; zigs: any[] = []; waves: any[] = []; streams: any[] = []; glows: any[] = [];
  stuck: any = null;
  constructor(public w: World) {}
  get k(): number { return this.w.q.particles; }
  // an elemental trail sheds a few particles from its outer edge while it sweeps and briefly after (D-1103 point 264)
  shed(r: any, dt: number): void {
    if (!r.el || r.el === 'Physical' || r.age > r.sweep + Math.min(r.hold, 0.15) + 0.1) return;
    const path = r.tip || r.pts, N = path.length - 1, head = clamp(r.age / r.sweep, 0, 1) * N, n = Math.floor(dt * 90 * this.k + Math.random());
    for (let i = 0; i < n; i++) {
      const j = Math.min(N, Math.floor(Math.random() * (head + 1))), p0 = path[j], q = r.base ? Math.sqrt(Math.random()) * 0.7 + 0.3 : 1;
      const x = r.base ? lerp(r.base[j][0], p0[0], q) : p0[0] + rnd(-4, 4), y = r.base ? lerp(r.base[j][1], p0[1], q) : p0[1] + rnd(-4, 4), c = EL[r.el as Element];
      if (r.el === 'Fire') this.p({ kind: 'glowp', x, y, vx: rnd(-30, 30), vy: rnd(-90, -30), life: rnd(0.35, 0.7), color: Math.random() < 0.35 ? RIM.Fire : c, size: rnd(4, 7) });
      else if (r.el === 'Frost') { if (Math.random() < 0.6) this.p({ kind: 'spark', x, y, vx: rnd(-25, 25), vy: rnd(-10, 30), life: rnd(0.3, 0.6), color: '#e6fbff', size: 1.5 }); else this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-10, 10), vy: rnd(-5, 15), life: 0.7, color: '#d8f4ff', size: 4, a: 0.22, grow: 1.6 }); }
      else if (r.el === 'Storm') { this.p({ kind: 'spark', x, y, vx: rnd(-120, 120), vy: rnd(-120, 120), life: rnd(0.08, 0.18), color: '#9fb4ff', size: 1.6 }); if (Math.random() < 0.12) this.zigs.push({ x0: x, y0: y, x1: x + rnd(-22, 22), y1: y + rnd(-22, 22), life: 0.07, age: 0, w: 1.5, jit: 5 }); }
      else if (r.el === 'Dark') this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-15, 15), vy: rnd(-35, -5), life: rnd(0.6, 0.9), color: EL.Dark, size: rnd(4, 7), a: 0.4, grow: 1.5 });
      else if (r.el === 'Spirit') this.p({ kind: 'dot', x, y, vx: rnd(-20, 20), vy: rnd(-45, -10), life: rnd(0.5, 0.9), color: Math.random() < 0.5 ? c : '#fff6d0', size: 1.5 });
    }
  }
  clear(): void { for (const k of ['parts', 'rings', 'decals', 'ribbons', 'projs', 'texts', 'zigs', 'waves', 'streams', 'glows'] as const) this[k].length = 0; this.stuck = null; }
  p(o: any): void { if (this.parts.length >= this.w.q.maxParts) return; this.parts.push(Object.assign({ age: 0, vx: 0, vy: 0, g: 0, drag: 0, size: 3, add: true, rot: 0, vr: 0 }, o)); }
  ring(x: number, y: number, r0: number, r1: number, life: number, color: string, width = 3, squash = 1): void { this.rings.push({ x, y, r0, r1, life, age: 0, color, width, squash }); }
  glow(x: number, y: number, r: number, color: string, life: number, a = 1): void { this.glows.push({ x, y, r, color, life, age: 0, a }); }
  decal(x: number, y: number, rx: number, color: string, a: number, life = 4): void { this.decals.push({ x, y, rx, color, a, life, age: 0 }); }
  text(x: number, y: number, s: string, color: string, size: number, tag: string | null = null, tagCol: string | null = null, life = 1.3): void { this.texts.push({ x, y, s, color, size, tag, tagCol, age: 0, life }); }
  private n(k: number, sc: number, big = false): number { return Math.max(1, Math.round(k * sc * (big ? 2.2 : 1) * this.k)); }
  // the element's burst (part 8): sc 1 = a normal hit; grey: a resisted fizzle
  burst(el: Element, x: number, y: number, sc: number, o: { grey?: boolean; dir?: number; unit?: { figH(): number } | null } = {}): void {
    if (sc <= 0) return;
    const grey = !!o.grey, c = grey ? COL.grey : EL[el], rim = grey ? '#c0c4cc' : RIM[el], n = (k: number): number => this.n(k, sc);
    const dir = o.dir || 0; // -1 / +1: the hit's travel, sparks lean that way
    if (el === 'Physical' || grey) {
      for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), v = rnd(250, 650) * Math.sqrt(sc); this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v + dir * 200, vy: Math.sin(a) * v, life: rnd(0.15, 0.32) * (grey ? 0.6 : 1), color: rim, size: 2.2, drag: 3 }); }
      this.ring(x, y, 4, 46 * sc, 0.22, rim, 3); this.glow(x, y, 40 * sc, c, 0.14);
    } else if (el === 'Fire') {
      this.glow(x, y, 70 * sc, c, 0.3, 1); this.glow(x, y, 34 * sc, rim, 0.16);
      for (let i = 0; i < n(18); i++) { const a = rnd(0, 6.283), v = rnd(60, 260) * sc; this.p({ kind: 'dot', x, y, vx: Math.cos(a) * v + dir * 60, vy: Math.sin(a) * v - 80, g: -60, drag: 1.5, life: rnd(0.6, 1.3), color: c, size: rnd(1.6, 3) }); }
      for (let i = 0; i < n(8); i++) { const a = rnd(0, 6.283), v = rnd(40, 140) * sc; this.p({ kind: 'glowp', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 3, life: rnd(0.2, 0.4), color: c, size: rnd(10, 18) * sc }); }
    } else if (el === 'Frost') {
      for (let i = 0; i < n(13); i++) { const a = rnd(0, 6.283), v = rnd(180, 480) * Math.sqrt(sc); this.p({ kind: 'shard', x, y, vx: Math.cos(a) * v + dir * 120, vy: Math.sin(a) * v - 60, g: 700, drag: 1, life: rnd(0.4, 0.7), color: rim, size: rnd(4, 8), rot: rnd(0, 6), vr: rnd(-12, 12) }); }
      for (let i = 0; i < n(7); i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-10, 10), y: y + rnd(-10, 10), vx: rnd(-50, 50), vy: rnd(-40, 10), drag: 2, life: rnd(0.6, 1), color: '#d8f4ff', size: rnd(10, 18) * sc, a: 0.35 });
      this.glow(x, y, 50 * sc, c, 0.2); this.ring(x, y, 4, 36 * sc, 0.25, c, 2);
    } else if (el === 'Storm') {
      const fh = o.unit ? o.unit.figH() : 120;
      for (let i = 0; i < n(6); i++) { const a = rnd(0, 6.283), r = rnd(0.1, 0.35) * fh; this.zigs.push({ x0: x + rnd(-0.15, 0.15) * fh, y0: y + rnd(-0.3, 0.3) * fh, x1: x + Math.cos(a) * r, y1: y + Math.sin(a) * r, life: rnd(0.15, 0.35), age: rnd(-0.12, 0), w: 2.5, jit: 7 }); }
      this.glow(x, y, 60 * sc, c, 0.25, 1.2); this.glow(x, y, 26 * sc, rim, 0.12);
    } else if (el === 'Dark') { // hex smoke drawn inward
      for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), r = rnd(35, 70) * sc; this.p({ kind: 'smoke', add: false, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.8, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 1.8, drag: 2.5, life: rnd(0.45, 0.7), color: c, size: rnd(8, 15) * sc, a: 0.55 }); }
      this.glow(x, y, 48 * sc, '#9a4ac0', 0.3, 0.9); this.ring(x, y, 50 * sc, 6, 0.3, RIM.Dark, 2);
    } else if (el === 'Spirit') {
      this.glow(x, y, 75 * sc, c, 0.28, 1.1); this.glow(x, y, 30 * sc, '#ffffff', 0.12);
      for (let i = 0; i < n(16); i++) { const a = rnd(0, 6.283), v = rnd(40, 200) * sc; this.p({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, drag: 2.2, g: -20, life: rnd(0.7, 1.3), color: c, size: rnd(1.5, 2.6) }); }
    }
  }
  /**
   * D-1119: a battle item taking effect on its carrier (chest at x, y; the ground at gy; fh the figure's height): heal, green motes rising
   * with a soft glow; rise, a gold ring at the feet and a column of motes (stands back up); buff, a gold flash and ring; ward, a pale blue
   * shell ring; bomb, a spark puff in the element's colour.
   */
  boon(look: 'heal' | 'rise' | 'buff' | 'ward' | 'bomb', x: number, y: number, gy: number, fh: number, el: Element = 'Physical'): void {
    const n = (k: number): number => this.n(k, 1);
    if (look === 'heal') {
      this.glow(x, y, fh * 0.45, COL.heal, 0.9, 0.7);
      for (let i = 0; i < n(22); i++) this.p({ kind: 'dot', x: x + rnd(-0.22, 0.22) * fh, y: y + rnd(-0.1, 0.35) * fh, vx: rnd(-12, 12), vy: rnd(-120, -50), drag: 0.6, life: rnd(0.8, 1.4), color: i % 3 ? COL.heal : '#d8ffe0', size: rnd(2.5, 4.5) });
      this.ring(x, gy, 6, fh * 0.32, 0.6, COL.heal, 3, 0.3);
    } else if (look === 'rise') {
      this.ring(x, gy, 6, fh * 0.45, 0.7, COL.buff, 4, 0.3); this.ring(x, gy, 4, fh * 0.3, 0.5, '#ffffff', 2, 0.3);
      this.glow(x, y, fh * 0.55, COL.buff, 1, 0.8);
      for (let i = 0; i < n(26); i++) this.p({ kind: 'dot', x: x + rnd(-0.18, 0.18) * fh, y: gy - rnd(0, 0.1) * fh, vx: rnd(-10, 10), vy: rnd(-320, -140), drag: 1.2, life: rnd(0.7, 1.2), color: i % 2 ? COL.buff : '#fff3c0', size: rnd(2.5, 4.5) });
    } else if (look === 'buff') {
      this.glow(x, y, fh * 0.5, COL.buff, 0.7, 0.8); this.ring(x, y, 8, fh * 0.42, 0.45, COL.buff, 3);
      for (let i = 0; i < n(14); i++) { const a = rnd(0, 6.283), v = rnd(60, 180); this.p({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, drag: 2, life: rnd(0.5, 0.9), color: COL.buff, size: rnd(2, 3.5) }); }
    } else if (look === 'ward') {
      this.ring(x, y, fh * 0.15, fh * 0.5, 0.6, COL.shield, 4); this.glow(x, y, fh * 0.5, COL.shield, 0.6, 0.6);
    } else {
      const c = EL[el];
      this.glow(x, y, fh * 0.35, c, 0.4, 0.9); this.ring(x, y, 6, fh * 0.3, 0.3, RIM[el], 3);
      for (let i = 0; i < n(14); i++) { const a = rnd(Math.PI, 2 * Math.PI), v = rnd(150, 380); this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, drag: 1, life: rnd(0.25, 0.45), color: i % 2 ? c : '#ffd27a', size: 2 }); }
    }
  }
  // the element's linger: a decal, rime, a crackle, a wisp, settling motes
  linger(el: Element, x: number, y: number, gy: number, u: { rime: number } | null, sc = 1): void {
    if (el === 'Fire') { this.decal(x, gy, 34 * sc, '#1a0d06', 0.55); for (let i = 0; i < 4; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-12, 12), y, vx: rnd(-8, 8), vy: rnd(-40, -25), life: rnd(1.2, 1.8), color: '#6a6460', size: rnd(8, 12), a: 0.25, grow: 1.5 }); }
    if (el === 'Frost') { this.decal(x, gy, 34 * sc, '#bfe9ff', 0.4); if (u) u.rime = 1.1; }
    if (el === 'Storm') for (let i = 0; i < 3; i++) this.zigs.push({ x0: x + rnd(-20, 20), y0: y + rnd(-30, 30), x1: x + rnd(-30, 30), y1: y + rnd(-30, 30), life: 0.15, age: -0.15 - i * 0.18, w: 1.5, jit: 5 });
    if (el === 'Dark') for (let i = 0; i < 5; i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-10, 10), y, vx: rnd(-6, 6), vy: rnd(-35, -20), life: rnd(1, 1.6), color: EL.Dark, size: rnd(7, 11), a: 0.45, grow: 1.2 });
    if (el === 'Spirit') for (let i = 0; i < 9; i++) this.p({ kind: 'dot', x: x + rnd(-30, 30), y: y + rnd(-40, 0), vx: rnd(-6, 6), vy: rnd(10, 30), life: rnd(1, 1.6), color: EL.Spirit, size: 1.6 });
  }
  // the target's material debris (part 8's material table); big = the death cue
  debris(mat: string, x: number, y: number, sc: number, dir: number, body?: string, big = false): void {
    const n = (k: number): number => this.n(k, sc, big), v0 = big ? 1.3 : 1;
    if (mat === 'flesh') for (let i = 0; i < n(5); i++) this.p({ kind: 'drop', add: false, x, y, vx: dir * rnd(60, 220) * v0 + rnd(-40, 40), vy: rnd(-200, -40) * v0, g: 900, life: rnd(0.5, 0.8), color: COL.blood, size: rnd(1.8, 3) });
    if (mat === 'bone') { for (let i = 0; i < n(6); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(60, 260) * v0 + rnd(-50, 50), vy: rnd(-260, -60) * v0, g: 900, life: rnd(0.5, 0.9), color: '#e8e0c8', size: rnd(3, 5), rot: rnd(0, 6), vr: rnd(-14, 14) }); for (let i = 0; i < n(4); i++) this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-40, 40), vy: rnd(-30, 0), drag: 2, life: rnd(0.6, 1), color: '#cbbfa6', size: rnd(8, 14), a: 0.35, grow: 1.4 }); }
    if (mat === 'stone') { for (let i = 0; i < n(9); i++) { const a = rnd(0, 6.283), v = rnd(200, 500) * v0; this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v + dir * 120, vy: Math.sin(a) * v, g: 500, drag: 2, life: rnd(0.2, 0.4), color: '#ffd9a0', size: 2 }); } for (let i = 0; i < n(6); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(40, 200) + rnd(-40, 40), vy: rnd(-220, -40) * v0, g: 900, life: rnd(0.5, 0.9), color: '#8a8278', size: rnd(2, 4), rot: rnd(0, 6), vr: rnd(-10, 10) }); }
    if (mat === 'spirit') for (let i = 0; i < n(7); i++) this.p({ kind: 'glowp', x, y, vx: dir * rnd(30, 160) + rnd(-50, 50), vy: rnd(-120, -20), drag: 2.5, life: rnd(0.4, 0.8), color: '#bfe6ff', size: rnd(8, 14) }); // a ghost: wisps of pale light, no blood
    if (mat === 'plant') { for (let i = 0; i < n(6); i++) this.p({ kind: 'leaf', add: false, x, y, vx: dir * rnd(40, 180) + rnd(-50, 50), vy: rnd(-200, -60) * v0, g: 260, drag: 2, life: rnd(0.9, 1.4), color: '#6fae4a', size: rnd(4, 6), rot: rnd(0, 6), vr: rnd(-8, 8) }); for (let i = 0; i < n(4); i++) this.p({ kind: 'drop', add: false, x, y, vx: dir * rnd(40, 160), vy: rnd(-160, -40), g: 900, life: rnd(0.5, 0.8), color: '#c8d860', size: 2.2 }); }
    if (mat === 'slime') for (let i = 0; i < n(9); i++) this.p({ kind: 'blob', add: false, x, y, vx: dir * rnd(40, 240) * v0 + rnd(-60, 60), vy: rnd(-260, -60) * v0, g: 900, life: rnd(0.5, 0.9), color: body || '#7fd16a', size: rnd(3, 6) });
  }
  work(mat: WorkMaterial, x: number, y: number, dir: number): void { // the work impact by the material (part 11)
    const n = (k: number): number => this.n(k, 1);
    if (mat === 'wood') for (let i = 0; i < n(9); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(20, 200) + rnd(-60, 60), vy: rnd(-260, -80), g: 900, life: rnd(0.5, 0.8), color: i % 3 ? '#c8a06a' : '#8a6438', size: rnd(2.5, 4.5), rot: rnd(0, 6), vr: rnd(-14, 14) });
    if (mat === 'rock') { for (let i = 0; i < n(8); i++) this.p({ kind: 'chip', add: false, x, y, vx: dir * rnd(20, 200) + rnd(-60, 60), vy: rnd(-240, -60), g: 900, life: rnd(0.5, 0.8), color: i % 2 ? '#9a948a' : '#6e6a64', size: rnd(2, 4), rot: rnd(0, 6), vr: rnd(-12, 12) }); for (let i = 0; i < n(3); i++) this.p({ kind: 'smoke', add: false, x, y, vx: rnd(-30, 30), vy: rnd(-25, -5), drag: 2, life: rnd(0.6, 0.9), color: '#b8ada0', size: rnd(6, 10), a: 0.3, grow: 1.4 }); }
    if (mat === 'anvil') for (let i = 0; i < n(16); i++) { const a = rnd(Math.PI, 2 * Math.PI), v = rnd(200, 520); this.p({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, drag: 1, life: rnd(0.25, 0.5), color: i % 3 ? '#ffcf6a' : '#ffffff', size: 2 }); }
    if (mat === 'paper') { for (let i = 0; i < n(3); i++) this.p({ kind: 'leaf', add: false, x: x + rnd(-10, 10), y, vx: dir * rnd(10, 70) + rnd(-30, 30), vy: rnd(-150, -70), g: 160, drag: 2.2, life: rnd(1.1, 1.6), color: i % 2 ? '#f4efe2' : '#e8dcc0', size: rnd(6, 9), rot: rnd(0, 6), vr: rnd(-6, 6) });
      for (let i = 0; i < n(3); i++) this.p({ kind: 'drop', add: false, x, y, vx: rnd(-60, 60), vy: rnd(-120, -40), g: 900, life: rnd(0.3, 0.5), color: '#1e2230', size: rnd(1.2, 2) }); }
    if (mat === 'steam') for (let i = 0; i < n(6); i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-8, 8), y, vx: rnd(-15, 15), vy: rnd(-70, -40), drag: 0.6, life: rnd(0.9, 1.4), color: '#f2f4f6', size: rnd(6, 10), a: 0.4, grow: 2 });
  }
  puff(x: number, y: number, dir: number, color = '#cdb89a'): void { for (let i = 0; i < this.n(3, 1); i++) this.p({ kind: 'smoke', add: false, x: x + rnd(-6, 6), y: y - 2, vx: -dir * rnd(10, 35), vy: rnd(-18, -6), drag: 1.5, life: rnd(0.45, 0.7), color, size: rnd(4, 7), a: 0.45, grow: 1.6 }); }
  step(dt: number): void {
    for (const L of [this.parts, this.rings, this.decals, this.texts, this.zigs, this.glows]) for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.age += dt; if (o.age > o.life) L.splice(i, 1); }
    for (const p of this.parts) { p.vy += p.g * dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    for (const pr of this.projs) pr.step(dt); this.projs = this.projs.filter((p) => !p.done);
    for (const s of this.streams) s.step(dt); this.streams = this.streams.filter((s) => !s.done);
    for (const w of this.waves) w.age += dt; this.waves = this.waves.filter((w) => w.age < w.life);
    for (const r of this.ribbons) { r.age += dt; this.shed(r, dt); } this.ribbons = this.ribbons.filter((r) => r.age < r.sweep + r.hold + r.fade);
    if (this.stuck) { this.stuck.age += dt; if (this.stuck.age > 0.5) this.stuck = null; }
  }
  drawUnder(ctx: CanvasRenderingContext2D): void {
    for (const d of this.decals) { const a = d.a * Math.min(1, (d.life - d.age) / 1.2) * Math.min(1, d.age * 6); ctx.save(); ctx.translate(d.x, d.y); ctx.scale(1, 0.2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, d.rx); g.addColorStop(0, rgba(d.color, a)); g.addColorStop(1, rgba(d.color, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, d.rx, 0, 7); ctx.fill(); ctx.restore(); }
    for (const w of this.waves) w.draw(ctx);
  }
  draw(ctx: CanvasRenderingContext2D): void {
    for (const r of this.ribbons) (r.tip ? drawBand : drawRibbon)(ctx, r, this.w.q.glow);
    for (const s of this.streams) s.draw(ctx);
    for (const pr of this.projs) pr.draw(ctx);
    ctx.save();
    for (const g of this.glows) { ctx.globalCompositeOperation = 'lighter'; const t = g.age / g.life; glowAt(ctx, g.x, g.y, g.r * (0.6 + 0.6 * t), g.color, g.a * (1 - t)); }
    for (const p of this.parts) {
      const t = p.age / p.life, a = (p.a ?? 1) * (1 - t);
      ctx.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; ctx.globalAlpha = Math.max(0, a);
      if (p.kind === 'spark') { ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
      else if (p.kind === 'dot') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); glowAt(ctx, p.x, p.y, p.size * 3, p.color, a * 0.4); }
      else if (p.kind === 'glowp') glowAt(ctx, p.x, p.y, p.size * (1 + t), p.color, a);
      else if (p.kind === 'smoke') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + t * (p.grow || 0.6)), 0, 7); ctx.fill(); }
      else if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.35, 0); ctx.lineTo(0, p.size); ctx.lineTo(-p.size * 0.35, 0); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x + Math.sin(p.age * 8) * 4, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'drop') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.7, p.size, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'blob') { ctx.globalAlpha = Math.max(0, a) * 0.9; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const r of this.rings) { const t = r.age / r.life, rad = lerp(r.r0, r.r1, easeOut(t)); ctx.globalAlpha = 1 - t; ctx.strokeStyle = r.color; ctx.lineWidth = r.width * (1 - t * 0.5); ctx.beginPath(); ctx.ellipse(r.x, r.y, Math.max(0, rad), Math.max(0, rad * r.squash), 0, 0, 7); ctx.stroke(); }
    for (const z of this.zigs) { if (z.age < 0) continue; const t = z.age / z.life; ctx.globalAlpha = (1 - t) * (Math.random() < 0.8 ? 1 : 0.3); ctx.lineCap = 'round'; ctx.strokeStyle = EL.Storm; ctx.lineWidth = z.w * 3; zig(ctx, z.x0, z.y0, z.x1, z.y1, z.jit, 5); ctx.strokeStyle = RIM.Storm; ctx.lineWidth = z.w; zig(ctx, z.x0, z.y0, z.x1, z.y1, z.jit, 5); }
    ctx.restore();
    if (this.stuck) { const s = this.stuck; ctx.save(); ctx.globalAlpha = 1 - s.age / 0.5; ctx.translate(s.x, s.y); ctx.rotate(s.ang || 0); ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.restore(); }
  }
  drawTexts(ctx: CanvasRenderingContext2D): void {
    ctx.save(); ctx.textAlign = 'center';
    for (const t of this.texts) {
      const u = t.age / t.life, y = t.y - 40 * easeOut(Math.min(1, u * 2)), a = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, pop = 1 + 0.4 * Math.max(0, 1 - t.age * 8);
      ctx.globalAlpha = a; ctx.font = `700 ${Math.round(t.size * pop)}px "Barlow Condensed", "Arial Narrow", sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.85)';
      if (t.s) { ctx.strokeText(t.s, t.x, y); ctx.fillStyle = t.color; ctx.fillText(t.s, t.x, y); }
      // the tag is stamped (D-1103 point 183, D-1116): it lands big and slams down to size in its first 0.14 s
      if (t.tag) { ctx.font = '700 15px "JetBrains Mono", monospace'; const w = ctx.measureText(t.tag).width + 14, ty = y - (t.s ? t.size * 0.95 : 0) - 4, st = 1 + 0.9 * Math.max(0, 1 - t.age / 0.14);
        ctx.save(); ctx.translate(t.x, ty - 4); ctx.scale(st, st); ctx.fillStyle = 'rgba(10,12,18,.8)'; ctx.beginPath(); ctx.roundRect(-w / 2, -11, w, 21, 10); ctx.fill(); ctx.fillStyle = t.tagCol; ctx.fillText(t.tag, 0, 5); ctx.restore(); }
    }
    ctx.restore();
  }
}

// a swing ribbon through the read arc (part 6): sweeps in `sweep` s, wide at the leading edge, tapering behind; fades in the linger
function drawRibbon(ctx: CanvasRenderingContext2D, r: any, glow: boolean): void {
  const N = r.pts.length - 1, u = clamp(r.age / r.sweep, 0, 1), head = u * N;
  const fadeT = clamp((r.age - r.sweep - r.hold) / r.fade, 0, 1), a = r.alpha * Math.pow(1 - fadeT, 1.6);
  if (a <= 0.01 || head < 1) return;
  const tail = r.age < r.sweep ? 0 : lerp(0, head, fadeT * 0.35);
  const L: number[][] = [], R: number[][] = [];
  for (let i = Math.floor(tail); i <= Math.ceil(head); i++) {
    const j = clamp(i, 0, N), p = r.pts[j], q = r.pts[clamp(j + 1, 0, N)], o = r.pts[clamp(j - 1, 0, N)];
    let nx = -(q[1] - o[1]), ny = q[0] - o[0]; const len = Math.hypot(nx, ny) || 1; nx /= len; ny /= len;
    const f = clamp((j - tail) / Math.max(1, head - tail), 0, 1), w = r.width * (0.08 + 0.92 * f * f);
    let px = p[0], py = p[1];
    if (r.flex) { const lag = Math.sin(Math.PI * (1 - f)) * r.flex; px += nx * lag; py += ny * lag; }
    L.push([px + nx * w / 2, py + ny * w / 2]); R.push([px - nx * w / 2, py - ny * w / 2]);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const path = (): void => { ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p[0]!, p[1]!) : ctx.moveTo(p[0]!, p[1]!))); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i]![0]!, R[i]![1]!); ctx.closePath(); };
  path(); if (glow) { ctx.globalAlpha = a * 0.2; ctx.strokeStyle = r.color; ctx.lineWidth = r.width * 0.6; ctx.lineJoin = 'round'; ctx.stroke(); } ctx.globalAlpha = a * 0.55; ctx.fillStyle = r.color; ctx.fill();
  if (r.core) { ctx.globalAlpha = a * 0.8; ctx.strokeStyle = r.core; ctx.lineWidth = Math.max(1.5, r.width * 0.18); ctx.beginPath(); for (let i = 0; i < L.length; i++) { const x = (L[i]![0]! + R[i]![0]!) / 2, y = (L[i]![1]! + R[i]![1]!) / 2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  ctx.restore();
}

// the sweep band, drawn as ONE shape: the band's outline filled with a radial gradient from the grip, faded along the sweep with a
// conic gradient (the older part dimmer, the leading part brightest); it sweeps in with the release, holds, and fades as an afterimage
let bandC: HTMLCanvasElement | null = null;
function drawBand(ctx: CanvasRenderingContext2D, r: any, glow: boolean): void {
  const N = r.tip.length - 1, u = clamp(r.age / r.sweep, 0, 1), head = Math.max(1, Math.round(u * N));
  const fadeT = clamp((r.age - r.sweep - r.hold) / r.fade, 0, 1), a = r.alpha * Math.pow(1 - fadeT, 1.6);
  if (a <= 0.01) return;
  // the scratch canvas covers only the band's box in device px (a full-canvas scratch cost ~20 ms a frame on a software canvas)
  const M = ctx.getTransform(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const P of [r.tip, r.base]) for (let j = 0; j <= head; j++) { const q = P[j], X = M.a * q[0] + M.c * q[1] + M.e, Y = M.b * q[0] + M.d * q[1] + M.f; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
  x0 = Math.max(0, Math.floor(x0 - 4)); y0 = Math.max(0, Math.floor(y0 - 4)); x1 = Math.min(ctx.canvas.width, Math.ceil(x1 + 4)); y1 = Math.min(ctx.canvas.height, Math.ceil(y1 + 4));
  const W = x1 - x0, H = y1 - y0; if (W < 2 || H < 2) return;
  bandC ??= document.createElement('canvas'); if (bandC.width < W || bandC.height < H) { bandC.width = Math.max(bandC.width, W); bandC.height = Math.max(bandC.height, H); }
  const g = bandC.getContext('2d')!, m = Math.floor(head / 2), c = r.grip ? r.grip[m] : r.base[m];
  const R0 = Math.hypot(r.base[m][0] - c[0], r.base[m][1] - c[1]), R1 = Math.max(R0 + 1, Math.hypot(r.tip[m][0] - c[0], r.tip[m][1] - c[1]));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.setTransform(M.a, M.b, M.c, M.d, M.e - x0, M.f - y0);
  g.beginPath(); for (let j = 0; j <= head; j++) (j ? g.lineTo(r.base[j][0], r.base[j][1]) : g.moveTo(r.base[j][0], r.base[j][1])); for (let j = head; j >= 0; j--) g.lineTo(r.tip[j][0], r.tip[j][1]); g.closePath();
  const rg = g.createRadialGradient(c[0], c[1], R0, c[0], c[1], R1 * 1.02);
  rg.addColorStop(0, rgba(r.color, 0)); rg.addColorStop(0.5, rgba(r.color, 0.32)); rg.addColorStop(0.86, rgba(r.color, 0.8)); rg.addColorStop(1, rgba(r.edge, 1));
  g.fillStyle = rg; g.fill();
  if (g.createConicGradient) {
    const ang = (q: number[]): number => Math.atan2(q[1]! - c[1], q[0]! - c[0]), a0 = ang(r.tip[0]), aH = ang(r.tip[head]), aM = ang(r.tip[m]);
    let d = aM - a0; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
    let span = aH - a0; if (d >= 0) { while (span < 0) span += 2 * Math.PI; } else { while (span > 0) span -= 2 * Math.PI; }
    const frac = clamp(Math.abs(span) / (2 * Math.PI), 0.001, 0.999);
    const cg = g.createConicGradient(d >= 0 ? a0 : aH, c[0], c[1]);
    if (d >= 0) { cg.addColorStop(0, 'rgba(0,0,0,0.3)'); cg.addColorStop(frac, 'rgba(0,0,0,1)'); cg.addColorStop(Math.min(1, frac + 0.001), 'rgba(0,0,0,1)'); cg.addColorStop(1, 'rgba(0,0,0,0.3)'); }
    else { cg.addColorStop(0, 'rgba(0,0,0,1)'); cg.addColorStop(frac, 'rgba(0,0,0,0.3)'); cg.addColorStop(Math.min(1, frac + 0.001), 'rgba(0,0,0,0.3)'); cg.addColorStop(1, 'rgba(0,0,0,1)'); }
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = cg; g.fill();
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(bandC, 0, 0, W, H, x0, y0, W, H); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let j = 0; j <= head; j++) (j ? ctx.lineTo(r.tip[j][0], r.tip[j][1]) : ctx.moveTo(r.tip[j][0], r.tip[j][1]));
  if (glow) { ctx.globalAlpha = a * 0.25; ctx.strokeStyle = r.color; ctx.lineWidth = r.edgeW * 4; ctx.stroke(); } // the edge's glow: a wide faint stroke (cheaper than shadowBlur)
  ctx.globalAlpha = a * 0.9; ctx.strokeStyle = r.edge; ctx.lineWidth = r.edgeW; ctx.stroke();
  ctx.restore();
}

// projectiles (part 7): arrow, bomb, magic bolt by element, the cast orb and shards (point 265); each lands at the hit point
export class Proj {
  age = 0; done = false; hist: number[][] = []; ang = 0; arcH: number; big: number; converted: boolean;
  constructor(public fx: FX, public kind: string, public el: Element, public from: number[], public to: number[], public dur: number, o: { arcH?: number; big?: boolean } = {}) {
    this.arcH = o.arcH || 0; this.big = o.big ? 1.8 : 1; this.converted = el !== 'Physical';
  }
  pos(u: number): number[] { const x = lerp(this.from[0]!, this.to[0]!, u), y = lerp(this.from[1]!, this.to[1]!, u) - 4 * this.arcH * u * (1 - u); const wob = this.kind === 'bolt' ? (this.el === 'Spirit' ? Math.sin(u * Math.PI) * 30 : Math.sin(u * 20) * 3) : 0; return [x, y + wob]; }
  step(dt: number): void {
    this.age += dt; const u = clamp(this.age / this.dur, 0, 1), p = this.pos(u); this.hist.push(p); if (this.hist.length > 18) this.hist.shift();
    if (u >= 1 && (this.kind !== 'shards' || this.age >= this.dur + 0.12)) { this.done = true; if (this.kind === 'arrow') this.fx.stuck = { x: p[0], y: p[1], ang: this.ang, age: 0 }; return; }
    const fx = this.fx, c = EL[this.el], P0 = p[0]!, P1 = p[1]!;
    if (this.kind === 'orb' || this.kind === 'shards') {
      const [o, , core] = TONES[this.el], n = this.kind === 'orb' ? 3 : 1;
      for (let k = 0; k < (this.kind === 'shards' ? 4 : 1); k++) { const q = this.kind === 'shards' ? this.shardPos(k) : p; if (!q) continue;
        for (let i = 0; i < n; i++) {
          const base = { x: q[0]! + rnd(-4, 4), y: q[1]! + rnd(-4, 4) };
          if (this.el === 'Fire') fx.p({ ...base, kind: 'glowp', vx: rnd(-30, 30), vy: rnd(-70, -20), life: rnd(0.25, 0.5), color: Math.random() < 0.3 ? core : o, size: rnd(6, 11) });
          else if (this.el === 'Frost') fx.p(Math.random() < 0.6 ? { ...base, kind: 'spark', vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.35, color: '#e6fbff', size: 1.5 } : { ...base, kind: 'smoke', add: false, vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.6, color: '#d8f4ff', size: 5, a: 0.25, grow: 1.6 });
          else if (this.el === 'Storm') { fx.p({ ...base, kind: 'spark', vx: rnd(-140, 140), vy: rnd(-140, 140), life: 0.12, color: '#9fb4ff', size: 1.6 }); if (Math.random() < 0.15) fx.zigs.push({ x0: q[0], y0: q[1], x1: q[0]! + rnd(-25, 25), y1: q[1]! + rnd(-25, 25), life: 0.06, age: 0, w: 1.5, jit: 5 }); }
          else if (this.el === 'Dark') fx.p({ ...base, kind: 'smoke', add: false, vx: rnd(-15, 15), vy: rnd(-25, 0), life: 0.7, color: EL.Dark, size: 6, a: 0.45, grow: 1.5 });
          else if (this.el === 'Spirit') fx.p({ ...base, kind: 'dot', vx: rnd(-25, 25), vy: rnd(-35, 5), life: rnd(0.4, 0.8), color: Math.random() < 0.5 ? o : '#ffffff', size: 1.6 });
          else fx.p({ ...base, kind: 'dot', vx: rnd(-15, 15), vy: rnd(-15, 15), life: 0.25, color: '#e8ecf2', size: 1.2, a: 0.6 });
        } }
    }
    if (this.kind === 'arrow' && this.converted) fx.p({ kind: this.el === 'Dark' || this.el === 'Frost' ? 'smoke' : 'dot', add: this.el !== 'Dark' && this.el !== 'Frost', x: P0, y: P1, vx: rnd(-20, 20), vy: rnd(-30, 10), life: 0.35, color: c, size: this.el === 'Dark' || this.el === 'Frost' ? 4 : 1.6, a: 0.6 });
    if (this.kind === 'bomb') { if (Math.random() < 0.9) fx.p({ kind: 'spark', x: P0, y: P1 - 11, vx: rnd(-90, 90), vy: rnd(-140, -20), g: 300, life: 0.25, color: '#ffd27a', size: 1.8 }); fx.p({ kind: 'smoke', add: false, x: P0, y: P1, vx: rnd(-10, 10), vy: rnd(-20, 0), life: 0.6, color: '#8a8278', size: 5, a: 0.3, grow: 1.6 }); }
    if (this.kind === 'bolt') {
      if (this.el === 'Fire') fx.p({ kind: 'glowp', x: P0 + rnd(-3, 3), y: P1 + rnd(-3, 3), vx: rnd(-20, 20), vy: rnd(-50, -10), life: 0.3, color: c, size: rnd(6, 10) });
      else if (this.el === 'Frost') fx.p({ kind: 'smoke', add: false, x: P0, y: P1, vx: rnd(-15, 15), vy: rnd(-15, 15), life: 0.5, color: '#d8f4ff', size: 5, a: 0.3, grow: 1.5 });
      else if (this.el === 'Dark') fx.p({ kind: 'smoke', add: false, x: P0, y: P1, vx: rnd(-15, 15), vy: rnd(-20, 0), life: 0.6, color: EL.Dark, size: 6, a: 0.5, grow: 1.4 });
      else if (this.el === 'Spirit') fx.p({ kind: 'dot', x: P0, y: P1, vx: rnd(-20, 20), vy: rnd(-20, 20), life: 0.6, color: c, size: 1.4 });
      else fx.p({ kind: 'dot', x: P0, y: P1, vx: rnd(-10, 10), vy: rnd(-10, 10), life: 0.2, color: RIM.Physical, size: 1, a: 0.4 });
    }
  }
  // a shard's place: four shards leave 40 ms apart in a small fan that closes on the target
  shardPos(k: number): number[] | null { const u = clamp((this.age - k * 0.04) / this.dur, 0, 1); if (this.age < k * 0.04) return null; const x = lerp(this.from[0]!, this.to[0]!, u), y = lerp(this.from[1]!, this.to[1]!, u), dx = this.to[0]! - this.from[0]!, dy = this.to[1]! - this.from[1]!, L = Math.hypot(dx, dy) || 1, off = (k - 1.5) * 16 * (1 - u) * Math.sin(Math.PI * Math.min(1, u * 2)); return [x - dy / L * off, y + dx / L * off, u]; }
  draw(ctx: CanvasRenderingContext2D): void {
    const u = clamp(this.age / this.dur, 0, 1), p = this.pos(u), q = this.pos(Math.max(0, u - 0.03)), ang = Math.atan2(p[1]! - q[1]!, p[0]! - q[0]!); this.ang = ang;
    const c = EL[this.el]; ctx.save();
    if (this.kind === 'orb' || this.kind === 'shards') { this.drawCast(ctx, p, ang); ctx.restore(); return; }
    if (this.kind === 'arrow') { // a solid arrow with a long tapered streak behind it (point 262)
      const sc2 = this.converted ? c : '#e8ecf2', H2 = this.hist;
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (let i = 1; i < H2.length; i++) { const f = i / H2.length; ctx.globalAlpha = 0.55 * f; ctx.strokeStyle = sc2; ctx.lineWidth = 1 + 5 * f; ctx.beginPath(); ctx.moveTo(H2[i - 1]![0]!, H2[i - 1]![1]!); ctx.lineTo(H2[i]![0]!, H2[i]![1]!); ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.translate(p[0]!, p[1]!); ctx.rotate(ang);
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = '#d8b888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#1e2228'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -4.5); ctx.lineTo(-2, 0); ctx.lineTo(-4, 4.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c4473a'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-48, -8); ctx.lineTo(-44, 0); ctx.lineTo(-48, 8); ctx.closePath(); ctx.fill();
      if (this.converted) { ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, 0, 0, 22, c, 0.9); glowAt(ctx, 0, 0, 8, RIM[this.el], 0.9); }
    } else if (this.kind === 'bomb') {
      ctx.translate(p[0]!, p[1]!); ctx.rotate(this.age * 9);
      ctx.fillStyle = '#14100e'; ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, 7); ctx.fill(); ctx.fillStyle = '#4a423c'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a8076'; ctx.beginPath(); ctx.arc(-3.5, -3.5, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#2a2420'; ctx.fillRect(-3, -15, 6, 5);
      ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, 0, -16, 16, '#ffb35c', 1); glowAt(ctx, 0, -16, 6, '#fff2c0', 1);
    } else if (this.kind === 'bolt') {
      ctx.globalCompositeOperation = 'lighter'; ctx.translate(p[0]!, p[1]!);
      if (this.el === 'Fire') { glowAt(ctx, 0, 0, 30, c, 0.9); glowAt(ctx, 0, 0, 13, RIM.Fire, 1); }
      else if (this.el === 'Frost') { ctx.rotate(ang); glowAt(ctx, 0, 0, 22, c, 0.6); ctx.fillStyle = '#e6fbff'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-6, -6); ctx.lineTo(-14, 0); ctx.lineTo(-6, 6); ctx.fill(); }
      else if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#2a0e3a'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = RIM.Dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.stroke(); glowAt(ctx, 0, 0, 24, '#8a3ab0', 0.7); }
      else if (this.el === 'Spirit') { glowAt(ctx, 0, 0, 26, c, 0.9); glowAt(ctx, 0, 0, 9, '#ffffff', 0.9); }
      else { ctx.rotate(ang); glowAt(ctx, 0, 0, 20, '#cfd6e6', 0.5); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-6, 0, 14, -1.1, 1.1); ctx.stroke(); }
    }
    ctx.restore();
  }
  drawCast(ctx: CanvasRenderingContext2D, p: number[], ang: number): void {
    const [o, m2, core] = TONES[this.el], t = this.age;
    ctx.globalCompositeOperation = 'lighter';
    if (this.kind === 'orb') {
      const B = this.big, H2 = this.hist; for (let i = 0; i < H2.length; i++) { const f = (i + 1) / H2.length; glowAt(ctx, H2[i]![0]!, H2[i]![1]!, 26 * f * B, o, 0.35 * f); }
      glowAt(ctx, p[0]!, p[1]!, 40 * B, o, 0.9); glowAt(ctx, p[0]!, p[1]!, 24 * B, m2, 0.9);
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1a0626'; ctx.beginPath(); ctx.arc(p[0]!, p[1]!, 12, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = core; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0]!, p[1]!, 13 + Math.sin(t * 20) * 1.5, 0, 7); ctx.stroke(); }
      else glowAt(ctx, p[0]!, p[1]!, 11, core, 1);
      if (this.el === 'Storm') { ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 1.5; for (let j = 0; j < 3; j++) { const a = rnd(0, 6.283); zig(ctx, p[0]!, p[1]!, p[0]! + Math.cos(a) * 26, p[1]! + Math.sin(a) * 26, 5, 4); } }
      if (this.el === 'Frost') { ctx.fillStyle = '#ffffff'; ctx.save(); ctx.translate(p[0]!, p[1]!); ctx.rotate(t * 4); for (let j = 0; j < 3; j++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-15, -1.2, 30, 2.4); } ctx.restore(); }
    } else for (let k = 0; k < 4; k++) {
      const q = this.shardPos(k); if (!q || q[2]! >= 1) continue;
      const back = [q[0]! - Math.cos(ang) * 40, q[1]! - Math.sin(ang) * 40];
      const gr = ctx.createLinearGradient(back[0]!, back[1]!, q[0]!, q[1]!); gr.addColorStop(0, rgba(o, 0)); gr.addColorStop(1, rgba(m2, 0.8));
      ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(back[0]!, back[1]!); ctx.lineTo(q[0]!, q[1]!); ctx.stroke();
      glowAt(ctx, q[0]!, q[1]!, 16, o, 0.7);
      ctx.save(); ctx.translate(q[0]!, q[1]!); ctx.rotate(ang);
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#1a0626'; } else ctx.fillStyle = core;
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -4); ctx.lineTo(-10, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = core; ctx.lineWidth = 1.2; ctx.stroke(); }
      ctx.restore();
    }
  }
}

// a beam (point 262): a cast shoots a beam or stream from the hand, focus or item end to the target, holds through the hit, then fades
export class Beam {
  age = 0; done = false; grow = 0.09; fade = 0.6; seed = Math.random() * 10;
  constructor(public fx: FX, public el: Element, public getFrom: () => number[], public to: number[] | number[][], public dur: number, public w: number, public form = 'beam') {}
  target(): number[] { if (!Array.isArray(this.to[0])) return this.to as number[]; const P = this.to as number[][], u = clamp((this.age - this.grow) / 0.12, 0, P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i; return [lerp(P[i]![0]!, P[i + 1]![0]!, f), lerp(P[i]![1]!, P[i + 1]![1]!, f)]; }
  k(): { front: number; alpha: number; wk: number; live: boolean } {
    const a = this.age, fadeT = clamp((a - this.grow - this.dur) / this.fade, 0, 1);
    return { front: clamp(a / this.grow, 0, 1), alpha: Math.pow(1 - fadeT, 1.5), wk: 1 - 0.5 * fadeT, live: a < this.grow + this.dur };
  }
  step(dt: number): void {
    this.age += dt; if (this.age > this.grow + this.dur + this.fade) { this.done = true; return; }
    const K = this.k(); if (!K.live) return;
    const f = this.getFrom(), t = this.target(), c = EL[this.el], n = Math.round(dt * 120 * this.fx.k), W = this.w;
    for (let i = 0; i < n; i++) {
      const q = Math.random() * K.front, x = lerp(f[0]!, t[0]!, q), y = lerp(f[1]!, t[1]!, q);
      if (this.el === 'Fire') this.fx.p({ kind: 'glowp', x, y, vx: rnd(-30, 30) + (t[0]! - f[0]!) * 0.8, vy: rnd(-60, -10), life: rnd(0.15, 0.3), color: Math.random() < 0.3 ? RIM.Fire : c, size: rnd(8, 14) * (0.5 + q) * W / 12 });
      else if (this.el === 'Frost') { if (Math.random() < 0.5) this.fx.p({ kind: 'spark', x: x + rnd(-W, W), y: y + rnd(-W, W), vx: rnd(-20, 20), vy: rnd(-20, 20), life: rnd(0.2, 0.4), color: '#e6fbff', size: 1.6 }); else this.fx.p({ kind: 'smoke', add: false, x, y, vx: rnd(-15, 15), vy: rnd(-25, 5), life: 0.6, color: '#d8f4ff', size: W * 0.5, a: 0.18, grow: 1.6 }); }
      else if (this.el === 'Dark') this.fx.p({ kind: 'smoke', add: false, x: x + rnd(-W, W) * 0.6, y: y + rnd(-W, W) * 0.6, vx: rnd(-20, 20), vy: rnd(-30, 0), life: 0.7, color: EL.Dark, size: W * 0.6, a: 0.35, grow: 1.5 });
      else if (this.el === 'Spirit') this.fx.p({ kind: 'dot', x, y, vx: rnd(-40, 40), vy: rnd(-50, 10), life: rnd(0.4, 0.8), color: Math.random() < 0.5 ? c : '#ffffff', size: 1.6 });
      else if (Math.random() < 0.4) this.fx.p({ kind: 'dot', x, y, vx: rnd(-30, 30), vy: rnd(-30, 30), life: 0.25, color: '#e8ecf2', size: 1.2, a: 0.6 });
    }
    if (K.front >= 1 && Math.random() < dt * 30) { const a = rnd(0, 6.283), v = rnd(80, 220); this.fx.p({ kind: 'spark', x: t[0], y: t[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, life: rnd(0.15, 0.3), color: RIM[this.el], size: 1.8 }); }
  }
  draw(ctx: CanvasRenderingContext2D): void {
    const K = this.k(); if (K.alpha <= 0.01) return;
    const f = this.getFrom(), T = this.target(), t = [lerp(f[0]!, T[0]!, K.front), lerp(f[1]!, T[1]!, K.front)], c = EL[this.el], W = this.w * K.wk, now = this.age + this.seed;
    const f0 = f[0]!, f1 = f[1]!, dx = t[0]! - f0, dy = t[1]! - f1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 24;
    const strip = (wf: (q: number) => number, off: (q: number) => number = () => 0): void => { const Lp: number[][] = [], Rp: number[][] = []; for (let i = 0; i <= N; i++) { const q = i / N, x = f0 + dx * q, y = f1 + dy * q, o = off(q), w = wf(q) / 2; Lp.push([x + nx * (o + w), y + ny * (o + w)]); Rp.push([x + nx * (o - w), y + ny * (o - w)]); } ctx.beginPath(); Lp.forEach((p, i) => (i ? ctx.lineTo(p[0]!, p[1]!) : ctx.moveTo(p[0]!, p[1]!))); for (let i = Rp.length - 1; i >= 0; i--) ctx.lineTo(Rp[i]![0]!, Rp[i]![1]!); ctx.closePath(); };
    const line = (off: (q: number) => number, lw: number, col: string, a: number): void => { ctx.globalAlpha = a * K.alpha; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= N; i++) { const q = i / N, o = off(q), x = f0 + dx * q + nx * o, y = f1 + dy * q + ny * o; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const flick = 0.85 + 0.15 * Math.sin(now * 40);
    if (this.form === 'stream') {
      const [o, m2, core] = TONES[this.el], wob = (q: number): number => Math.sin(q * 11 - now * 30) * W * 0.5 * q;
      if (this.fx.w.q.glow) { ctx.globalAlpha = 0.18 * K.alpha; ctx.fillStyle = o; strip((q) => W * (2 + 4.4 * q) * flick, wob); ctx.fill(); } ctx.globalAlpha = 0.45 * K.alpha; ctx.fillStyle = o; strip((q) => W * (1 + 3.2 * q) * flick, wob); ctx.fill();
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.8 * K.alpha; ctx.fillStyle = '#1a0626'; strip((q) => W * (0.5 + 1.5 * q), wob); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8 * K.alpha; ctx.strokeStyle = core; ctx.lineWidth = 2; strip((q) => W * (0.5 + 1.5 * q), wob); ctx.stroke(); }
      else { ctx.globalAlpha = 0.7 * K.alpha; ctx.fillStyle = m2; strip((q) => W * (0.6 + 1.9 * q) * flick, wob); ctx.fill(); ctx.globalAlpha = 0.9 * K.alpha; ctx.fillStyle = core; strip((q) => W * (0.25 + 0.8 * q), wob); ctx.fill(); }
    } else if (this.el === 'Fire') {
      const wob = (q: number): number => Math.sin(q * 20 - now * 40) * W * 0.15;
      line(wob, W * 2.4, c, 0.35); line(wob, W * 1.2, '#ffb347', 0.75); line(() => 0, W * 0.45, RIM.Fire, 1);
    } else if (this.el === 'Storm') {
      line(() => 0, W * 2.2, '#2f4fc8', 0.4); line(() => 0, W * 0.9, '#6a86ff', 0.8); line(() => 0, W * 0.35, '#ffffff', 1);
      for (let j = 0; j < 2; j++) { ctx.globalAlpha = 0.9 * K.alpha; ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 1.6; zig(ctx, f0, f1, t[0]!, t[1]!, W * 1.2, 12); }
    } else if (this.el === 'Frost') {
      line(() => 0, W * 2.2, c, 0.3); line(() => 0, W * 1.1, c, 0.6); line(() => 0, W * 0.4, '#ffffff', 1);
      for (let j = 0; j < 6; j++) { const q = ((now * 0.9 + j / 6) % 1) * K.front, x = f0 + dx * q, y = f1 + dy * q, r = W * 0.7; ctx.globalAlpha = 0.9 * K.alpha; ctx.fillStyle = '#e6fbff'; ctx.save(); ctx.translate(x, y); ctx.rotate(now * 3 + j); ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3); ctx.fillRect(-r * 0.15, -r, r * 0.3, r * 2); ctx.restore(); }
    } else if (this.el === 'Dark') {
      line(() => 0, W * 2.4, '#8a3ab0', 0.35);
      ctx.globalCompositeOperation = 'source-over'; line(() => 0, W * 0.9, '#1a0626', 0.9); ctx.globalCompositeOperation = 'lighter';
      line((q) => Math.sin(q * 12 - now * 12) * W * 0.7, W * 0.22, RIM.Dark, 0.9); line((q) => -Math.sin(q * 12 - now * 12) * W * 0.7, W * 0.22, '#b070e0', 0.8);
    } else if (this.el === 'Spirit') {
      line(() => 0, W * 2.6, c, 0.3); line(() => 0, W * 1.2, c, 0.7); line(() => 0, W * 0.45, '#ffffff', 1);
      for (let j = 0; j < 4; j++) { const q = ((now * 1.2 + j / 4) % 1) * K.front, x = f0 + dx * q, y = f1 + dy * q; ctx.globalAlpha = 0.6 * K.alpha; ctx.strokeStyle = '#fff2b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, W * 0.5, W * 1.3, Math.atan2(dy, dx), 0, 7); ctx.stroke(); }
    } else {
      line(() => 0, W * 1.8, '#9fb0c8', 0.3); line(() => 0, W * 0.7, '#e8ecf2', 0.75); line(() => 0, W * 0.25, '#ffffff', 1);
      for (let j = 0; j < 3; j++) { const q = ((now * 2.2 + j / 3) % 1) * K.front, x = f0 + dx * q, y = f1 + dy * q; glowAt(ctx, x, y, W * 1.4, '#e8ecf2', 0.8 * K.alpha); }
    }
    glowAt(ctx, f0, f1, W * 2.4 * flick, c, 0.8 * K.alpha); glowAt(ctx, f0, f1, W * 1.1, '#ffffff', 0.7 * K.alpha);
    if (K.front >= 1) { glowAt(ctx, T[0]!, T[1]!, W * 3.2 * flick, c, 0.85 * K.alpha); glowAt(ctx, T[0]!, T[1]!, W * 1.4, RIM[this.el], 0.9 * K.alpha); }
    ctx.restore();
  }
}

// a pillar (point 265): a column striking down from above onto the target, held a moment, then fading; Storm a bolt from the sky
export class Pillar {
  age = 0; done = false; drop = 0.16; dur = 0.35; fade = 0.6;
  constructor(public fx: FX, public el: Element, public at: number[], public gy: number, public w: number) {}
  step(dt: number): void {
    this.age += dt; if (this.age > this.drop + this.dur + this.fade) { this.done = true; return; }
    if (this.age > this.drop && this.age < this.drop + this.dur) for (let i = 0; i < Math.round(dt * 80 * this.fx.k); i++) { const [o, , core] = TONES[this.el]; this.fx.p({ kind: this.el === 'Dark' ? 'smoke' : 'glowp', add: this.el !== 'Dark', x: this.at[0]! + rnd(-this.w, this.w), y: this.gy - rnd(0, 6), vx: rnd(-60, 60), vy: rnd(-120, -30), life: rnd(0.3, 0.6), color: Math.random() < 0.4 ? core : o, size: rnd(5, 9), a: 0.6, grow: 1.4 }); }
  }
  draw(ctx: CanvasRenderingContext2D): void {
    const a0 = this.age, x = this.at[0]!, [o, m2, core] = TONES[this.el], W = this.w, top = -40; // world y 0 is the stage's top edge
    const fall = clamp(a0 / this.drop, 0, 1), fadeT = clamp((a0 - this.drop - this.dur) / this.fade, 0, 1), A = Math.pow(1 - fadeT, 1.5), bot = lerp(top, this.gy, fall * fall);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (this.el === 'Storm') { ctx.globalAlpha = A; ctx.strokeStyle = '#cdd8ff'; ctx.lineWidth = 4; zig(ctx, x + rnd(-20, 20), top, x, bot, 22, 10); ctx.strokeStyle = '#6a86ff'; ctx.lineWidth = 10; ctx.globalAlpha = 0.35 * A; zig(ctx, x, top, x, bot, 18, 10); }
    else {
      for (const [wk, col, al] of [[3, o, 0.3], [1.6, m2, 0.55], [0.6, core, 0.9]] as [number, string, number][]) { const gr = ctx.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(0.5, rgba(col, al)); gr.addColorStop(1, rgba(col, al)); ctx.globalAlpha = A; ctx.fillStyle = gr; ctx.fillRect(x - W * wk / 2, top, W * wk, bot - top); }
      if (this.el === 'Dark') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.7 * A; ctx.fillStyle = '#1a0626'; ctx.fillRect(x - W * 0.35, top, W * 0.7, bot - top); ctx.globalCompositeOperation = 'lighter'; }
    }
    if (fall >= 1) {
      const k = clamp((a0 - this.drop) / 0.3, 0, 1); ctx.globalAlpha = (1 - k) * A; ctx.strokeStyle = core; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, this.gy, W * (1.5 + 4 * k), W * (0.4 + 1 * k), 0, 0, 7); ctx.stroke();
      glowAt(ctx, x, this.at[1]!, W * 3.5, o, 0.8 * A); glowAt(ctx, x, this.gy, W * 2.5, core, 0.6 * A);
    }
    ctx.restore();
  }
}

// a stream (part 7): a jet from the mouth or emit point to the hit point, or a cone over several, held for the release
export class Stream {
  age = 0; done = false;
  constructor(public fx: FX, public el: Element, public getFrom: () => number[], public tos: number[][], public dur: number) {}
  step(dt: number): void {
    this.age += dt; if (this.age > this.dur + 0.35) { this.done = true; return; }
    if (this.age > this.dur) return;
    const f = this.getFrom(), n = Math.round(dt * 260 * this.fx.k), c = EL[this.el];
    for (let i = 0; i < n; i++) {
      const to = this.tos[Math.floor(Math.random() * this.tos.length)]!, d = Math.hypot(to[0]! - f[0]!, to[1]! - f[1]!), life = rnd(0.16, 0.24), sp = d / life * rnd(0.9, 1.15);
      const a = Math.atan2(to[1]! - f[1]!, to[0]! - f[0]!) + rnd(-0.07, 0.07), base = { x: f[0], y: f[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life };
      if (this.el === 'Fire') this.fx.p({ ...base, kind: 'glowp', color: Math.random() < 0.3 ? RIM.Fire : c, size: rnd(7, 13) });
      else if (this.el === 'Frost') this.fx.p({ ...base, kind: 'smoke', add: false, color: '#d8f4ff', size: rnd(4, 8), a: 0.35, grow: 1.6 });
      else if (this.el === 'Dark') this.fx.p({ ...base, kind: 'smoke', add: false, color: EL.Dark, size: rnd(4, 8), a: 0.5, grow: 1.4 });
      else if (this.el === 'Storm') { this.fx.p({ ...base, kind: 'dot', color: '#6a86ff', size: 1.6 }); if (Math.random() < 0.06) this.fx.zigs.push({ x0: f[0], y0: f[1], x1: to[0], y1: to[1], life: 0.06, age: 0, w: 2, jit: 9 }); }
      else if (this.el === 'Spirit') this.fx.p({ ...base, kind: 'glowp', color: c, size: rnd(5, 9) });
      else this.fx.p({ ...base, kind: 'glowp', color: '#cfd6e6', size: rnd(4, 7), a: 0.6 });
    }
  }
  draw(): void { /* its particles draw with the rest */ }
}

/** a front sweeping along the ground (an area swing or cast's wave) */
export function waveFx(x0: number, gy: number, dir: number, far: number, speed: number, el: Element, ws: number, delay: number): any {
  return { age: -delay, life: far / speed + 0.3 + delay, draw(c: CanvasRenderingContext2D) {
    if (this.age < 0) return; const x = x0 + dir * speed * this.age, a = clamp(1 - (this.age - far / speed) / 0.3, 0, 1), col = el === 'Storm' ? '#4a6cf0' : EL[el];
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.8 * a; c.translate(x, gy);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 60 * ws); g.addColorStop(0, rgba(RIM[el], 0.9)); g.addColorStop(0.35, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.beginPath(); c.ellipse(0, -10, 22 * ws, 60 * ws, 0, Math.PI, 2 * Math.PI); c.fill(); c.restore(); } };
}
