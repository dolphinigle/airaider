// The room layer of the stage: the sky by the hour, the room's picture tinted by the hour and graded by the weather, the weather by the
// room's cover (outdoor, sheltered, indoor), the room's particles, and the curio with its gold aura and closed/open states. Ported from
// the E-0398 slice's stage (slice/slice.src.html; D-1103 points 201-249) with the hour made continuous and every weather kind of
// particles.js WEATHER drawn by cover (stand-ins). Coordinates are the room art's own px: 1824 x 1024.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Particles, type Emitters, type ParticleSource } from './particle-system';
import { clamp, lerp, rgba, silhouette } from './fx';
import type { QualitySpec } from './quality';

export const W = 1824, H = 1024;
/** the walking line (feet), as the slice: 0.865 of the height */
export const FOOT = H * 0.865;
/** a 180 cm unit's height on the stage (point 232: sprites two fifths of the height) */
export const UNIT_H = H * 0.4;
/** a curio's height by its size, in UNIT_H (points 234-235: small 0.6, large 1.1) */
export const CURIO_SIZE: Record<string, number> = { small: 0.6, medium: 1, large: 1.1 };

// ------------------------------------------------------------------ the hour (D-1103 points 202, 232, 289)
type RGB = [number, number, number];
interface Light { dark: number; tint: RGB; act: [string, number][]; sky: [RGB, RGB]; night: number; stars: number }
const hex = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb = (c: RGB): string => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// the slice's four looks (morning, noon, dusk, night); the actors' tint is lighter than the room's (point 232)
const LOOK: Record<string, Light> = {
  night: { dark: 1, tint: [62, 80, 145], act: [['#161e48', 0.4]], sky: [hex('#060a1c'), hex('#1d2a55')], night: 0.35, stars: 1 },
  morning: { dark: 0.15, tint: [255, 232, 205], act: [['#ffbe8c', 0.08]], sky: [hex('#9cc7ef'), hex('#f6d9b8')], night: 0, stars: 0 },
  noon: { dark: 0, tint: [255, 255, 255], act: [], sky: [hex('#6fb1ee'), hex('#cfe6f7')], night: 0, stars: 0 },
  dusk: { dark: 0.6, tint: [255, 165, 125], act: [['#823c28', 0.18]], sky: [hex('#3b3f7a'), hex('#f19a6b')], night: 0, stars: 0.15 },
};
const KEY_HOURS: [number, string][] = [[0, 'night'], [5, 'night'], [7, 'morning'], [10, 'noon'], [15, 'noon'], [18.5, 'dusk'], [20.5, 'night'], [24, 'night']];
/** The light at an hour (0-24, fractional): the particles' darkness, the room's multiply tint, the actors' tint, the sky's two colours. */
export function lightAt(hour: number): Light {
  const h = ((hour % 24) + 24) % 24;
  let i = 0; while (i < KEY_HOURS.length - 2 && KEY_HOURS[i + 1]![0] <= h) i++;
  const [h0, k0] = KEY_HOURS[i]!, [h1, k1] = KEY_HOURS[i + 1]!, f = h1 > h0 ? clamp((h - h0) / (h1 - h0), 0, 1) : 0, A = LOOK[k0]!, B = LOOK[k1]!;
  const act = new Map<string, number>(); for (const [c, a] of A.act) act.set(c, (act.get(c) ?? 0) + a * (1 - f)); for (const [c, a] of B.act) act.set(c, (act.get(c) ?? 0) + a * f);
  return { dark: lerp(A.dark, B.dark, f), tint: mix(A.tint, B.tint, f), act: [...act], sky: [mix(A.sky[0], B.sky[0], f), mix(A.sky[1], B.sky[1], f)], night: lerp(A.night, B.night, f), stars: lerp(A.stars, B.stars, f) };
}
/** The sun: its angle and height (0 below the horizon .. 1 at noon), for the cast shadows (part 9b). */
export const sunAt = (hour: number): { th: number; e: number; day: boolean } => { const th = Math.PI * (hour - 6) / 12; return { th, e: Math.max(0, Math.sin(th)), day: hour > 6 && hour < 18 }; };
/** A room under a roof feels the hour less (point 202: indoor rooms shift a little with the hour). */
export function coverLight(L: Light, cover: string): Light {
  if (cover === 'outdoor') return L;
  const k = cover === 'indoor' ? 0.35 : 0.7, white: RGB = [255, 255, 255];
  return { ...L, tint: mix(white, L.tint, k), act: L.act.map(([c, a]) => [c, a * k]), dark: Math.max(cover === 'indoor' ? 0.45 : 0.25, L.dark), night: L.night * k };
}

// ------------------------------------------------------------------ the weather by cover (points 192, 247-249; particles.js WEATHER)
export type WxLayer = 'rain' | 'storm' | 'drips' | 'snow' | 'flurry' | 'veil' | 'lowmist' | 'sand' | 'ash' | 'darkmist' | 'dust' | 'motes' | 'smoke' | 'ceiling' | 'rime';
export interface WxLook { back: WxLayer[]; front: WxLayer[]; grade: RGB | null; flash: boolean }
const G = { cool: [205, 214, 230] as RGB, dark: [165, 172, 190] as RGB, cold: [218, 230, 255] as RGB, ochre: [238, 205, 150] as RGB, smoky: [205, 198, 190] as RGB, gloom: [168, 162, 186] as RGB, dry: [242, 228, 204] as RGB, warm: [255, 232, 208] as RGB };
/** What a weather kind draws under a cover: `back` behind the room's picture (seen through its sky and windows), `front` over the scene. */
export function weatherLook(kind: string, cover: string): WxLook {
  const o = cover === 'outdoor', s = cover === 'sheltered', none: WxLook = { back: [], front: [], grade: null, flash: false };
  switch (kind) {
    case 'rain': return o ? { back: [], front: ['rain'], grade: G.cool, flash: false } : s ? { back: ['rain'], front: ['drips'], grade: G.cool, flash: false } : { back: ['rain'], front: [], grade: null, flash: false };
    case 'storm': return o ? { back: [], front: ['storm'], grade: G.dark, flash: true } : s ? { back: ['storm'], front: ['drips'], grade: G.dark, flash: true } : { back: ['storm'], front: [], grade: null, flash: true };
    case 'snowfall': return o ? { back: [], front: ['snow'], grade: G.cold, flash: false } : s ? { back: ['snow'], front: ['flurry'], grade: G.cold, flash: false } : { back: ['snow'], front: [], grade: G.cold, flash: false };
    case 'fog': return o ? { back: [], front: ['veil'], grade: null, flash: false } : s ? { back: [], front: ['lowmist'], grade: null, flash: false } : { back: ['veil'], front: [], grade: null, flash: false };
    case 'sandstorm': return o ? { back: [], front: ['sand'], grade: G.ochre, flash: false } : s ? { back: ['sand'], front: ['dust'], grade: G.ochre, flash: false } : { back: ['sand'], front: [], grade: G.ochre, flash: false };
    case 'ashfall': return o ? { back: [], front: ['ash'], grade: G.smoky, flash: false } : { back: ['ash'], front: s ? ['ash'] : [], grade: G.smoky, flash: false };
    case 'gloom': return { back: [], front: ['darkmist'], grade: G.gloom, flash: false };
    case 'dusty': return o ? { back: [], front: ['dust'], grade: G.dry, flash: false } : { back: [], front: ['motes'], grade: G.dry, flash: false };
    case 'smoky': return o ? { back: ['smoke'], front: [], grade: G.warm, flash: false } : { back: [], front: ['ceiling'], grade: G.warm, flash: false };
    case 'cold': return { back: [], front: o ? ['rime'] : s ? ['rime'] : [], grade: G.cold, flash: false };
    default: return none;
  }
}
/** Breath shows in the cold (particles.js WEATHER: snowfall sheltered, cold snap everywhere). */
export const breathShows = (kind: string, cover: string): boolean => kind === 'cold' || (kind === 'snowfall' && cover !== 'indoor');

interface Flake { x: number; y: number; s: number; v: number; ph: number }
/** The weather's particles, pooled per layer; counts scale with the graphics setting. */
export class Weather {
  pools = new Map<WxLayer, Flake[]>(); t = 0; flash = 0; nextFlash = 3; onThunder: (() => void) | null = null;
  private pool(k: WxLayer, n: number, q: QualitySpec): Flake[] {
    const want = Math.max(4, Math.round(n * q.weather)); let p = this.pools.get(k);
    if (!p || p.length !== want) { p = Array.from({ length: want }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random(), v: Math.random(), ph: Math.random() * 6.28 })); this.pools.set(k, p); }
    return p;
  }
  step(dt: number, look: WxLook): void {
    this.t += dt; this.flash = Math.max(0, this.flash - dt * 2.5);
    if (look.flash) { this.nextFlash -= dt; if (this.nextFlash <= 0) { this.flash = 1; this.nextFlash = 4 + Math.random() * 6; this.onThunder?.(); } }
  }
  draw(ctx: CanvasRenderingContext2D, layers: WxLayer[], q: QualitySpec, dark: number): void {
    const t = this.t;
    for (const k of layers) {
      ctx.save();
      if (k === 'rain' || k === 'storm') {
        const heavy = k === 'storm', p = this.pool(k, heavy ? 280 : 170, q), vy = heavy ? 2100 : 1500, vx = heavy ? -520 : -330, len = heavy ? 46 : 34;
        ctx.strokeStyle = `rgba(200,215,235,${heavy ? 0.42 : 0.34})`; ctx.lineWidth = heavy ? 2.4 : 2; ctx.beginPath();
        for (const f of p) { const y = (f.y + t * vy * (0.8 + 0.4 * f.v)) % (H + 80) - 40, x = ((f.x + t * vx * (0.8 + 0.4 * f.v)) % (W + 200) + W + 200) % (W + 200) - 100; ctx.moveTo(x, y); ctx.lineTo(x + len * vx / vy, y + len); }
        ctx.stroke();
      } else if (k === 'drips') { // drips from the roof: short drops falling from the top band and splashing on the floor
        const p = this.pool(k, 18, q); ctx.fillStyle = 'rgba(205,225,245,.75)';
        for (const f of p) { const cyc = (t * (0.6 + 0.5 * f.v) + f.ph) % 1.6, y = H * 0.08 + f.s * H * 0.12 + cyc * cyc * H * 0.55; if (y < FOOT) { ctx.beginPath(); ctx.ellipse(f.x, y, 2.4, 6, 0, 0, 7); ctx.fill(); } else if (cyc < 1.25) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(f.x, FOOT + 4, 10 * (cyc - 1), 2.5, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
      } else if (k === 'snow' || k === 'flurry' || k === 'ash') {
        const p = this.pool(k, k === 'snow' ? 150 : k === 'ash' ? 90 : 45, q), col = k === 'ash' ? '#b8b0a8' : '#ffffff', vy = k === 'ash' ? 40 : 70, vx = k === 'flurry' ? 120 : 25;
        ctx.fillStyle = col; ctx.globalAlpha = k === 'ash' ? 0.75 : 0.85;
        for (const f of p) { const y = (f.y + t * vy * (0.6 + 0.8 * f.v)) % (H + 20) - 10, x = ((f.x + t * vx + Math.sin(t * 1.3 + f.ph) * 18) % (W + 40) + W + 40) % (W + 40) - 20, r = k === 'ash' ? 2 + 2 * f.s : 2 + 3 * f.s;
          if (k === 'flurry' && x > W * 0.35) continue; // blowing in at the openings
          if (k === 'ash') ctx.fillRect(x, y, r, r); else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
      } else if (k === 'veil') { // a pale veil, thicker toward the back (the top of the picture)
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(220,226,232,${0.55 - 0.25 * dark})`); g.addColorStop(0.65, `rgba(220,226,232,${0.32 - 0.12 * dark})`); g.addColorStop(1, `rgba(220,226,232,${0.18 - 0.06 * dark})`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); this.blobs(ctx, 'rgba(232,236,240,0.16)', H * 0.55, 160, 5, 0.03);
      } else if (k === 'lowmist') this.blobs(ctx, 'rgba(225,232,238,0.22)', FOOT - 20, 90, 7, 0.05);
      else if (k === 'darkmist') this.blobs(ctx, 'rgba(26,18,40,0.32)', FOOT - 10, 80, 8, 0.04);
      else if (k === 'smoke') this.blobs(ctx, 'rgba(120,110,104,0.22)', H * 0.22, 140, 6, 0.02);
      else if (k === 'ceiling') this.blobs(ctx, 'rgba(110,100,94,0.24)', H * 0.08, 120, 7, 0.02);
      else if (k === 'sand' || k === 'dust') {
        const p = this.pool(k, k === 'sand' ? 150 : 50, q); ctx.strokeStyle = k === 'sand' ? 'rgba(214,176,112,.5)' : 'rgba(205,184,154,.35)'; ctx.lineWidth = 2; ctx.beginPath();
        for (const f of p) { const x = ((f.x + t * (k === 'sand' ? 900 : 240) * (0.7 + 0.6 * f.v)) % (W + 200)) - 100, y = k === 'sand' ? f.y : FOOT - 140 + f.s * 170 + Math.sin(t + f.ph) * 6; ctx.moveTo(x, y); ctx.lineTo(x - (k === 'sand' ? 40 : 22), y + 2); }
        ctx.stroke();
      } else if (k === 'motes') {
        const p = this.pool(k, 40, q); ctx.fillStyle = 'rgba(240,226,200,.6)';
        for (const f of p) { const x = f.x + Math.sin(t * 0.3 + f.ph) * 20, y = f.y * 0.9 + Math.cos(t * 0.25 + f.ph) * 16, a = 0.3 + 0.3 * Math.sin(t * 0.8 + f.ph); ctx.globalAlpha = a; ctx.fillRect(x, y, 2.5, 2.5); }
      } else if (k === 'rime') { // rime glinting on everything
        const p = this.pool(k, 40, q); ctx.fillStyle = '#eaf6ff';
        for (const f of p) { const b = Math.pow(Math.max(0, Math.sin(t * 1.4 + f.ph * 3)), 6); if (b < 0.05) continue; const x = f.x, y = H * 0.45 + f.y * 0.5, r = 6 * b; ctx.globalAlpha = b; ctx.fillRect(x - r, y - 0.6, 2 * r, 1.2); ctx.fillRect(x - 0.6, y - r, 1.2, 2 * r); }
      }
      ctx.restore();
    }
  }
  private blobs(ctx: CanvasRenderingContext2D, color: string, y: number, ry: number, n: number, speed: number): void {
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { const x = ((i / n + this.t * speed * (1 + (i % 3) * 0.3)) % 1.3 - 0.15) * W, r = ry * (1 + (i % 2) * 0.4); ctx.save(); ctx.translate(x, y + Math.sin(this.t * 0.3 + i) * 10); ctx.scale(3, 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); }
  }
}

// ------------------------------------------------------------------ the sky
const STARS = Array.from({ length: 90 }, (_, i) => [(Math.sin(i * 91.7) * 0.5 + 0.5) * W, (Math.sin(i * 47.3) * 0.5 + 0.5) * H * 0.55] as const);
export function drawSky(ctx: CanvasRenderingContext2D, L: Light, grade: RGB | null, t: number, flash: number): void {
  const g = grade ? (c: RGB): RGB => [c[0] * grade[0] / 255, c[1] * grade[1] / 255, c[2] * grade[2] / 255] : (c: RGB): RGB => c;
  const gr = ctx.createLinearGradient(0, 0, 0, H * 0.7); gr.addColorStop(0, rgb(g(L.sky[0]))); gr.addColorStop(1, rgb(g(L.sky[1]))); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (L.stars > 0.02 && !grade) { ctx.fillStyle = '#fff'; STARS.forEach(([x, y], i) => { ctx.globalAlpha = L.stars * (0.4 + 0.4 * Math.sin(t * 1.4 + i)); ctx.fillRect(x, y, 2, 2); }); ctx.globalAlpha = 1; }
  if (flash > 0) { ctx.fillStyle = `rgba(235,240,255,${0.75 * flash})`; ctx.fillRect(0, 0, W, H); }
}

// ------------------------------------------------------------------ the room's picture, tinted (a cached layer: redrawn only when the room, the hour, the weather or the size changes)
export class Land {
  c: HTMLCanvasElement | null = null; key = '';
  /** sky: bake the hour's sky gradient behind the picture (when nothing animates behind it: no stars, no weather through the windows) */
  draw(ctx: CanvasRenderingContext2D, img: RoomPic, L: Light, grade: RGB | null, scale: number, ox: number, oy: number, roomKey: string, alpha = 1, sky: Light | null = null): void {
    const tw = Math.max(1, Math.round(W * scale)), th = Math.max(1, Math.round(H * scale)), key = `${roomKey}|${tw}|${L.tint.map(Math.round).join(',')}|${L.night.toFixed(2)}|${grade ? grade.join(',') : ''}|${sky ? sky.sky.flat().map(Math.round).join(',') : ''}`;
    if (key !== this.key || !this.c) {
      this.c ??= document.createElement('canvas'); if (this.c.width !== tw || this.c.height !== th) { this.c.width = tw; this.c.height = th; }
      const g = this.c.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, tw, th);
      g.drawImage(img, 0, 0, tw, th);
      const tint: RGB = grade ? [L.tint[0] * grade[0] / 255, L.tint[1] * grade[1] / 255, L.tint[2] * grade[2] / 255] : L.tint;
      if (tint.some((v) => v < 254.5)) { g.globalCompositeOperation = 'multiply'; g.fillStyle = rgb(tint); g.fillRect(0, 0, tw, th); }
      if (L.night > 0.01) { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(8,12,36,${L.night})`; g.fillRect(0, 0, tw, th); }
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, tw, th); // keep the picture's own alpha (the sky and the windows stay open)
      if (sky) { g.globalCompositeOperation = 'destination-over'; g.setTransform(scale, 0, 0, scale, 0, 0); drawSky(g, sky, grade, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); }
      this.key = key;
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.drawImage(this.c, ox, oy); ctx.restore();
  }
}

// ------------------------------------------------------------------ a room and a curio, loaded
/** A room's picture: its file, or a canvas composed over an underlay (underlay below). */
export type RoomPic = HTMLImageElement | HTMLCanvasElement;
export interface RoomArt { slug: string; name: string; cover: string; img: RoomPic | null; sources: ParticleSource[]; em: Emitters | null }
export interface CurioArt { slug: string; name: string; size: string; form: string; img: { closed: HTMLImageElement | null; open: HTMLImageElement | null }; sources: { closed: ParticleSource[]; open: ParticleSource[] } }
const HEX = /^#[0-9a-f]{6}$/i;
export const cleanSources = (j: any): ParticleSource[] => ((j && Array.isArray(j.sources) ? j.sources : []) as ParticleSource[]).filter((s) => Particles.TYPES[s.type]).map((s) => (s.color && HEX.test(s.color) ? s : { ...s, color: undefined }));
export const loadImage = (src: string): Promise<HTMLImageElement | null> => new Promise((res) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
/** What a cut-out room picture stands over (D-1103 point 889: the fort's Entrance over the hold's panorama): a sky gradient (top to the
 *  panorama's bottom), then a picture (`src`, else `fallback`) scaled to the room's width with its bottom at `bottom` px of the room
 *  picture's own height. */
export interface RoomUnder { sky: [string, string]; src: string; fallback?: string; bottom: number }
/** The room picture composed over its underlay, at the picture's own size (no 2D context: the picture alone). */
export async function underlay(im: HTMLImageElement, u: RoomUnder, base = ''): Promise<RoomPic> {
  const pano = (await loadImage(base + u.src)) ?? (u.fallback ? await loadImage(base + u.fallback) : null);
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'); if (!g) return im;
  const gr = g.createLinearGradient(0, 0, 0, Math.max(1, u.bottom)); gr.addColorStop(0, u.sky[0]); gr.addColorStop(1, u.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  if (pano && pano.naturalWidth) { const h = (c.width * pano.naturalHeight) / pano.naturalWidth; g.drawImage(pano, 0, u.bottom - h, c.width, h); }
  g.drawImage(im, 0, 0);
  return c;
}
export const loadJson = async (src: string): Promise<any> => { try { const r = await fetch(src); return r.ok ? await r.json() : null; } catch { return null; } };

/** A curio on the stage (one at a time): its box on the walking line at the squad's right, its state, its aura until opened. */
export class CurioOnStage {
  state: 'closed' | 'open' = 'closed'; openT = 1; shake = 0; flashT = 0; aura = true; t = 0; em: Partial<Record<'closed' | 'open', Emitters>> = {};
  constructor(public art: CurioArt, public cx = W * 0.78, public scale = 1) {}
  box(): { x: number; y: number; w: number; h: number } | null {
    const im = this.art.img.closed ?? this.art.img.open; if (!im) return null;
    const h = UNIT_H * (CURIO_SIZE[this.art.size] ?? 1) * this.scale, w = h * im.width / im.height;
    return { x: this.cx - w / 2, y: FOOT + H * 0.005 - h, w, h };
  }
  open(): void { this.state = 'open'; this.openT = 0; this.flashT = 1; this.aura = false; }
  step(dt: number, q: QualitySpec): void {
    this.t += dt; this.openT = Math.min(1, this.openT + dt / 0.35); this.flashT = Math.max(0, this.flashT - dt / 0.7); this.shake = Math.max(0, this.shake - dt * 2.5);
    const e = (this.em[this.state] ??= Particles.emitters(this.art.sources[this.state], { rate: q.particles })); e.step(dt);
  }
  draw(ctx: CanvasRenderingContext2D, env: { dark: number; tint: [string, number][] }, q: QualitySpec): void {
    const b = this.box(); if (!b) return;
    const dx = this.shake > 0 ? Math.sin(this.t * 60) * 7 * this.shake : 0; // "the lock holds" (point 14): the prop shakes on a fail
    const one = (im: HTMLImageElement | null, a: number, aura: boolean): void => {
      if (!im || a <= 0.01) return;
      if (aura) { // the gold aura until opened (point 239): a pre-blurred gold silhouette, pulsing
        const sil = silhouette(im, '#ffd678', q.glow ? 0.045 * im.height : 0.012 * im.height), k = b.w / im.width, pulse = 0.65 + 0.35 * Math.sin(this.t * 2.4);
        ctx.save(); ctx.globalCompositeOperation = q.glow ? 'lighter' : 'source-over'; ctx.globalAlpha = (q.glow ? 0.95 : 0.6) * pulse * a; for (let j = 0; j < (q.glow ? 2 : 1); j++) ctx.drawImage(sil.c, b.x + dx - sil.pad * k, b.y - sil.pad * k, sil.c.width * k, sil.c.height * k); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, b.x + dx, b.y, b.w, b.h);
      for (const [col, ta] of env.tint) if (ta > 0.01) { ctx.globalAlpha = ta * a; ctx.drawImage(silhouette(im, col).c, b.x + dx, b.y, b.w, b.h); }
      ctx.restore();
    };
    if (this.state === 'open' && this.openT < 1) one(this.art.img.closed, 1 - this.openT, false);
    one(this.state === 'open' ? this.art.img.open ?? this.art.img.closed : this.art.img.closed, this.state === 'open' ? this.openT : 1, this.aura);
    this.em[this.state]?.draw(ctx, { x: b.x + dx, y: b.y, w: b.w, h: b.h }, env);
    if (this.flashT > 0) { const gg = ctx.createRadialGradient(b.x + b.w / 2, b.y + b.h / 2, 0, b.x + b.w / 2, b.y + b.h / 2, b.h); gg.addColorStop(0, rgba('#fff0be', 0.7 * this.flashT)); gg.addColorStop(1, rgba('#fff0be', 0)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gg; ctx.fillRect(b.x - b.h, b.y - b.h, b.w + b.h * 2, b.h * 3); ctx.restore(); }
  }
}
