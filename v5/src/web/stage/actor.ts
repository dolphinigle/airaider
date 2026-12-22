// A unit on the stage, drawn from its sheet and its effects read (`<key>.fx.json` beside the sheet: body points, held items, swing arcs
// and the sprite's own particle sources per frame; tools/fx-read.py, D-1103 points 250-259). Ported from E-0399's renderer (the Unit
// class); stand-in looks. A frame's pixels stay in its own image px; the actor maps them to world px by its height in cm, its facing,
// the idle frame's ground x and each frame's own ground y (so a crouch or a kneel stays on the walking line).
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Particles, type Emitters, type ParticleSource } from './particle-system';
import type { UnitSound } from '../../engine/types';
import { COL, EL, type Element, type World, clamp, easeOut, glowAt, lerp, rgba, rnd, silhouette } from './fx';

export type P2 = [number, number];
export interface FxItem { slot: string; shape: string; ok: boolean; grip?: P2; base?: P2; tip?: P2; head?: P2; emit?: P2; face?: P2; strike?: P2; glow?: number[][]; [k: string]: any }
export interface FxPoints { head: P2; chest: P2; ground: P2; mouth?: P2; neck?: P2; handF?: P2; handB?: P2; belt?: P2; _fallback?: string[] }
export interface FxFrame { role: string; size: P2; box: [number, number, number, number]; points: FxPoints; items: FxItem[]; sources: ParticleSource[]; foot?: P2 }
export interface FxArc { item?: string; shape: string; from: P2; to: P2; via?: P2; pivot?: P2; travel?: number; trail?: boolean; gripFrom?: P2; gripTo?: P2; baseFrom?: P2; baseTo?: P2 }
export interface FxRead { v?: number; set?: string; layout?: string; frames: Record<string, FxFrame>; arcs: Record<string, FxArc>; checks?: { ok: boolean; flags: string[] } }

/** Where a unit's art lives. `base` is the sheet's URL prefix: frames at `${base}-${role}.webp`, the read at `${base}.fx.json`. */
/** `drawnCm`: a regenerated set (D-1215) is cut at one scale, CANVAS_PPC px a cm at this height (its height read), so the actor scales by
 * it; any other sheet maps its idle's box to `cm`, which counts a weapon held up over the head as height. */
export interface SheetRef { base: string; kind: 'merc' | 'foe'; cm: number; material?: string; drawnCm?: number; sound?: UnitSound } // sound: its words (audio/labels.ts)
/** The regenerate's cut canvas: 220 cm on 501 px (server/unitart/cut.py PPC_CANVAS). */
export const CANVAS_PPC = 501 / 220;
/** A loaded sheet: the read (or a fallback built from the frames' alpha when the read is missing) and the frame images. */
export interface Sheet extends SheetRef { read: FxRead; img: Record<string, HTMLImageElement>; material: string; body: string; fallback: boolean }

export const END: Record<string, string> = { blade: 'tip', point: 'tip', flexible: 'tip', haft: 'head', launcher: 'emit', focus: 'emit', shield: 'face', thrown: 'emit', unarmed: 'strike', natural: 'strike', companion: 'strike' };
export const DOT_TYPE: Record<Element, [string, string]> = { Physical: ['blood', COL.blood], Fire: ['embers', EL.Fire], Frost: ['rime', '#cdeeff'], Storm: ['arcs', '#4a6cf0'], Dark: ['hex', EL.Dark], Spirit: ['magic', EL.Spirit] };
/** an item glow's particles by element (the Physical glow has none) */
export const GLOW_EMIT: Partial<Record<Element, [string, string]>> = { Fire: ['embers', EL.Fire], Frost: ['rime', '#cdeeff'], Storm: ['arcs', '#4a6cf0'], Dark: ['hex', '#8a3ab0'], Spirit: ['magic', EL.Spirit] };

// ------------------------------------------------------------------ the curve through a read arc (part 6), in frame px
export function arcPoints(arc: FxArc, shape: string, n = 28): P2[] {
  const p0 = arc.from, p2 = arc.to, pts: P2[] = [];
  if (shape === 'point' || (!arc.via && !arc.pivot)) { for (let i = 0; i <= n; i++) { const t = i / n; pts.push([lerp(p0[0], p2[0], t), lerp(p0[1], p2[1], t)]); } return pts; }
  if (arc.via) {
    const v = arc.via, c = [2 * v[0] - (p0[0] + p2[0]) / 2, 2 * v[1] - (p0[1] + p2[1]) / 2] as P2;
    for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]]); }
    return pts;
  }
  const g = arc.pivot!, r0 = Math.hypot(p0[0] - g[0], p0[1] - g[1]), r2 = Math.hypot(p2[0] - g[0], p2[1] - g[1]);
  const a0 = Math.atan2(p0[1] - g[1], p0[0] - g[0]); let a2 = Math.atan2(p2[1] - g[1], p2[0] - g[0]);
  if (a2 - a0 > Math.PI) a2 -= 2 * Math.PI; if (a0 - a2 > Math.PI) a2 += 2 * Math.PI;
  for (let i = 0; i <= n; i++) { const t = i / n, a = lerp(a0, a2, t), r = lerp(r0, r2, t); pts.push([g[0] + r * Math.cos(a), g[1] + r * Math.sin(a)]); }
  return pts;
}

// the sweep band (D-1103 points 260, 262): the item turns as ONE RIGID PIECE from its wind-up pose (grip, base, tip) to its attack pose,
// the way round that passes in front of the body. Null without the read's grip and base at both ends (claws, fists and whips keep the
// ribbon through their read arc).
export function sweepBand(arc: FxArc, shape: string, n = 28, scale = 1): { tip: P2[]; base: P2[]; grip: P2[] } | null {
  if (!arc.gripFrom || !arc.baseFrom || !arc.gripTo || !arc.baseTo || !['blade', 'haft', 'point'].includes(shape)) return null;
  const g0 = arc.gripFrom, g1 = arc.gripTo, ang = (g: P2, q: P2): number => Math.atan2(q[1] - g[1], q[0] - g[0]), len = (g: P2, q: P2): number => Math.hypot(q[0] - g[0], q[1] - g[1]);
  const a0 = ang(g0, arc.from), a1 = ang(g1, arc.to), L0 = len(g0, arc.from), L1 = len(g1, arc.to), k = shape === 'haft' ? 0.5 : 1;
  const B0 = len(g0, arc.baseFrom) * k * Math.sqrt(scale), B1 = len(g1, arc.baseTo) * k * Math.sqrt(scale);
  let d = a1 - a0; while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI;
  const other = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
  const midX = (dd: number): number => lerp(g0[0], g1[0], 0.5) + lerp(L0, L1, 0.5) * Math.cos(a0 + dd / 2);
  if (shape !== 'point' && midX(other) > midX(d) + 1) d = other;
  const tip: P2[] = [], base: P2[] = [], grip: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, g: P2 = [lerp(g0[0], g1[0], t), lerp(g0[1], g1[1], t)], a = a0 + d * t, L = lerp(L0, L1, t) * scale, B = Math.min(lerp(B0, B1, t), 0.85 * L);
    tip.push([g[0] + L * Math.cos(a), g[1] + L * Math.sin(a)]); base.push([g[0] + B * Math.cos(a), g[1] + B * Math.sin(a)]); grip.push(g);
  }
  return { tip, base, grip };
}

// ------------------------------------------------------------------ loading
const MERC_ROLES = ['idle', 'idle-b', 'windup', 'attack', 'hurt', 'celebrate', 'walk', 'walk-b', 'work', 'work-b'];
const FOE_ROLES = ['idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'cast-windup', 'cast', 'kneel', 'cry'];
const HEX = /^#[0-9a-f]{6}$/i;
const loadImg = (src: string): Promise<HTMLImageElement | null> => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });

/** The opaque columns in the lowest 6% of the figure (the contact shadow's width) and the median-ish body colour round the chest. */
function measure(im: HTMLImageElement, box: number[], chest?: P2): { foot: P2; body: string | null } {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const y0 = Math.max(0, Math.floor(box[3]! - 0.06 * (box[3]! - box[1]!))), y1 = Math.min(im.height - 1, Math.ceil(box[3]!)), d = g.getImageData(0, y0, im.width, Math.max(1, y1 - y0 + 1)).data;
  let lo = Infinity, hi = -Infinity;
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 40) { const x = ((i - 3) / 4) % im.width; if (x < lo) lo = x; if (x > hi) hi = x; }
  let body: string | null = null;
  if (chest) {
    const r = Math.max(2, Math.round(0.06 * (box[3]! - box[1]!))), px = g.getImageData(Math.max(0, chest[0] - r), Math.max(0, chest[1] - r), 2 * r, 2 * r).data, acc = [0, 0, 0]; let n = 0;
    for (let i = 0; i < px.length; i += 4) if (px[i + 3]! > 200) { acc[0]! += px[i]!; acc[1]! += px[i + 1]!; acc[2]! += px[i + 2]!; n++; }
    if (n) body = '#' + acc.map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
  }
  return { foot: lo <= hi ? [lo, hi] : [box[0]!, box[2]!], body };
}
/** The alpha's bounding box of a frame (a missing read's fallback). */
function alphaBox(im: HTMLImageElement): [number, number, number, number] {
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, im.width, im.height).data; let x0 = im.width, y0 = im.height, x1 = 0, y1 = 0;
  for (let y = 0; y < im.height; y += 2) for (let x = 0; x < im.width; x += 2) if (d[(y * im.width + x) * 4 + 3]! > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 > x0 ? [x0, y0, x1, y1] : [0, 0, im.width, im.height];
}
/** A missing or failed read (point 196): every frame gets body points from its alpha box and no items, so hits land at the centre and
 * a glow falls back to a body aura. */
function fallbackFrame(role: string, im: HTMLImageElement): FxFrame {
  const b = alphaBox(im), w = b[2] - b[0], h = b[3] - b[1], cx = b[0] + w * 0.5, at = (f: number): number => b[1] + h * f;
  return { role, size: [im.width, im.height], box: b, items: [], sources: [],
    points: { head: [cx, at(0.1)], mouth: [cx + w * 0.08, at(0.16)], neck: [cx, at(0.2)], chest: [cx, at(0.33)], handF: [b[0] + w * 0.8, at(0.45)], handB: [b[0] + w * 0.2, at(0.45)], belt: [cx, at(0.5)], ground: [cx, b[3]], _fallback: ['all'] } };
}

const sheetCache = new Map<string, Promise<Sheet>>();
/** Loads a sheet once (its read and every frame the read names; without a read, the kind's usual frames and a fallback read). The same
 * pictures at another height (a merc's height edit, D-1211) share the load and take the asked cm. */
export function loadSheet(ref: SheetRef): Promise<Sheet> {
  const hit = sheetCache.get(ref.base); if (hit) return hit.then(sh => (sh.cm === ref.cm ? sh : { ...sh, cm: ref.cm }));
  const p = (async (): Promise<Sheet> => {
    let read: FxRead | null = null;
    try { const r = await fetch(`${ref.base}.fx.json`); if (r.ok) read = await r.json() as FxRead; } catch { read = null; }
    const roles = read ? Object.keys(read.frames) : ref.kind === 'merc' ? MERC_ROLES : FOE_ROLES;
    const img: Record<string, HTMLImageElement> = {};
    await Promise.all(roles.map(async (role) => { const im = await loadImg(`${ref.base}-${role}.webp`); if (im) img[role] = im; }));
    const fallback = !read || !img.idle;
    if (!read) read = { frames: {}, arcs: {} };
    for (const role of Object.keys(img)) {
      const F = read.frames[role] ?? fallbackFrame(role, img[role]!);
      F.sources = (F.sources ?? []).map((s) => (s.color && HEX.test(s.color) ? s : { ...s, color: undefined }));
      read.frames[role] = F;
    }
    for (const role of Object.keys(read.frames)) if (!img[role]) delete read.frames[role]; // a frame the read names but the folder lacks
    if (!read.frames.idle) { const any = Object.keys(read.frames)[0]; if (any) read.frames.idle = read.frames[any]!; }
    const idle = read.frames.idle, idleImg = img.idle;
    let body = '#7fd16a';
    for (const [role, F] of Object.entries(read.frames)) { const im = img[role]; if (!im) continue; const m = measure(im, F.box, role === 'idle' ? F.points.chest : undefined); F.foot = m.foot; if (m.body) body = m.body; }
    if (!idle || !idleImg) throw new Error(`no frames at ${ref.base}`);
    return { ...ref, read, img, material: ref.material ?? 'flesh', body, fallback };
  })();
  sheetCache.set(ref.base, p);
  return p;
}

// ------------------------------------------------------------------ the item glow (the stage's actors and SpriteFx)
/** D-1103 point 1150: every weapon a frame holds (a dual wielder's two), the main first; a shield never glows */
export function weaponsOf(F: FxFrame): FxItem[] { const xs = F.items.filter((i) => i.shape !== 'shield'); return [...xs.filter((i) => i.slot === 'main'), ...xs.filter((i) => i.slot !== 'main')].slice(0, 2); }
/** Where a weapon's glow particles rise from, in frame px: the read's glow circles' centre (weighted by area), else the item's end. */
export function glowAnchor(it: FxItem): P2 | undefined {
  const circ = it.glow && it.glow.length ? it.glow : null, end = it[END[it.shape]!] as P2 | undefined;
  if (!circ) return end;
  const wsum = circ.reduce((a, c) => a + c[2]! * c[2]!, 0);
  return [circ.reduce((a, c) => a + c[0]! * c[2]! * c[2]!, 0) / wsum, circ.reduce((a, c) => a + c[1]! * c[2]! * c[2]!, 0) / wsum];
}
/** The item glow on each weapon a frame holds (points 257-259, 1150), drawn by the central particle system with ctx set so the frame
 * draws at (0, 0, its size). The stage's actors and the GUI's sprites outside the fight (SpriteFx, D-1103 point 1205) share it. */
export function drawItemGlows(ctx: CanvasRenderingContext2D, F: FxFrame, img: HTMLImageElement, el: Element, look: Status['look'], t: number, a: number): void {
  // drawn on a cached copy of the frame about 260 px tall (E-0399's size): its blur filters on a full 768 px frame cost ~250 ms a frame
  const sm = small(img), k = sm.width / (img.naturalWidth || img.width), sc = (p: number[]): number[] => p.map((v) => v * k);
  for (const it of weaponsOf(F)) {
    const end = it[END[it.shape]!]; if (!end || !it.glow || !it.glow.length || !it.ok) continue;
    ctx.save(); ctx.scale(1 / k, 1 / k);
    Particles.itemGlow(ctx, sm, sm.width, sm.height, it.glow.map(sc), EL[el], { look, t, a, from: it.grip && sc(it.grip), to: sc(end) });
    ctx.restore();
  }
}
const smallCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
/** a frame scaled down to about 260 px tall, for the item glow's filters */
function small(img: HTMLImageElement): HTMLCanvasElement {
  const hit = smallCache.get(img); if (hit) return hit;
  const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height; // a DOM img's width is its shown size (SpriteFx)
  const k = Math.min(1, 260 / H), c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); smallCache.set(img, c); return c;
}
// ------------------------------------------------------------------ the actor
export interface Status { dot: Element | null; stun: boolean; weak: boolean; mark: boolean; glow: Element | null; look: 'aura' | 'lit' | 'both'; aura: 'elite' | 'boss' | 'str' | null; ring: string | null; sources: boolean; breath: boolean }
export interface Bars { hp: number; max: number; shield?: number; ready?: number; cd?: number } // ready: the fight second it acts next, cd its cooldown (D-1103 point 787) // shield: a Block or Ward's pool, drawn blue after the HP (D-1103 point 780)

/** A speech bubble's widest line (world px) and its word wrap (point 1308). */
const BUBBLE_W = 230;
function wrapText(ctx: CanvasRenderingContext2D, text: string, w: number): string[] {
  const out: string[] = []; let cur = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(next).width > w) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur);
  return out.length ? out : [''];
}

export class Actor {
  S: Sheet; fh: number; k: number; gx0: number; H: number;
  force: string | null = null; loop: { roles: string[]; ms: number } = { roles: ['idle', 'idle-b'], ms: 520 }; lt = Math.random() * 500; role = 'idle';
  lunge = 0; kb = 0; punch = 0; jolt = 0; alpha = 1; // punch: a short size punch on its own attack or hit (D-1103 point 316); jolt: its own shake on them (point 322); both decay in step
   flash = 0; rime = 0; wash = -1; ghost = false; bubble = 0; crack = 0; wardT = -9; lastShield = 0; markStamp: number | undefined; dead = false; back = 0; slot: number | undefined; facing: 1 | -1 | undefined; at: number | undefined; // facing: which way it turns once in place (point 309); at: its own spot as a share of the stage width (the homecoming spreads the squad, point 308)
  st: Status = { dot: null, stun: false, weak: false, mark: false, glow: null, look: 'aura', aura: null, ring: null, sources: true, breath: false };
  em: Record<string, Emitters> = {}; anc: Record<string, any> = {}; dotEm: Emitters | null = null; dotEl: Element | null = null; glowEm: Record<string, Emitters> = {}; glowEl: Element | null = null; breathEm: Emitters | null = null;
  tick = 0; t = 0; glowA = 0;
  bars: Bars | null = null; say: { text: string; age: number; life: number } | null = null;
  onFrame: ((u: Actor, role: string, prev: string) => void) | null = null;
  constructor(public w: World, public id: string, sheet: Sheet, public x: number, public f: 1 | -1, pxPerCm: number, public side: 'squad' | 'foe' = 'squad', public boss = false) {
    this.S = sheet; const idle = sheet.read.frames.idle!; this.fh = idle.box[3] - idle.box[1];
    this.k = sheet.drawnCm ? (sheet.cm / sheet.drawnCm) * pxPerCm / CANVAS_PPC : (sheet.cm * pxPerCm) / this.fh; this.gx0 = idle.points.ground[0]; this.H = idle.size[1];
    if (boss) this.st.aura = 'boss';
  }
  has(role: string): boolean { return !!this.S.read.frames[role]; }
  fr(role = this.role): FxFrame { return this.S.read.frames[role] ?? this.S.read.frames.idle!; }
  image(role = this.role): HTMLImageElement | undefined { return this.S.img[role] ?? this.S.img.idle; }
  ox(): number { return this.x + this.lunge - this.f * this.kb; }
  P(p: P2 | number[], role = this.role, lunge: number | null = null): P2 { const F = this.fr(role), ox = lunge === null ? this.ox() : this.x + lunge, k = this.k * (1 + this.punch); return [ox + this.f * (p[0]! - this.gx0) * k, this.w.gy + (p[1]! - F.points.ground[1]) * k]; }
  applyT(ctx: CanvasRenderingContext2D, role = this.role): void { const F = this.fr(role), k = this.k * (1 + this.punch), j = this.jolt; ctx.translate(this.ox() + (j ? (Math.random() * 2 - 1) * j : 0), this.w.gy + (j ? (Math.random() * 2 - 1) * j * 0.5 : 0)); ctx.scale(this.f * k, k); ctx.translate(-this.gx0, -F.points.ground[1]); }
  figH(): number { return this.fh * this.k; }
  idleRoles(): string[] { return this.st.weak && this.has('kneel') ? ['kneel'] : this.loop.roles; }
  mainItem(F = this.fr()): FxItem | null { return F.items.find((i) => i.slot === 'main' && i.shape !== 'shield') || F.items.find((i) => i.shape !== 'shield') || null; }
  /** D-1103 point 1150: every weapon the frame holds (a dual wielder's two), the main first; a shield never glows */
  weapons(F = this.fr()): FxItem[] { return weaponsOf(F); }
  step(dt: number): void {
    this.t += dt;
    if (this.punch) this.punch = this.punch < 0.002 ? 0 : this.punch * Math.exp(-dt * 6);
    if (this.jolt) this.jolt = this.jolt < 0.2 ? 0 : this.jolt * Math.exp(-dt * 6);
    const prev = this.role;
    if (this.force) this.role = this.has(this.force) ? this.force : this.force === 'corpse' && this.has('hurt') ? 'hurt' : 'idle';
    else { this.lt += dt * 1000; const rs = this.idleRoles().filter((r) => this.has(r)); this.role = rs.length ? rs[Math.floor(this.lt / this.loop.ms) % rs.length]! : 'idle'; }
    const changed = this.role !== prev;
    if (changed && this.onFrame) this.onFrame(this, this.role, prev);
    const strike = changed && ((prev === 'windup' && this.role === 'attack') || (prev === 'cast-windup' && this.role === 'cast') || (prev === 'work' && this.role === 'work-b'));
    const F = this.fr(), q = this.w.q;
    if (this.st.sources && F.sources.length && !this.dead) (this.em[this.role] ??= Particles.emitters(F.sources, { rate: q.particles })).step(dt);
    this.flash = Math.max(0, this.flash - dt * 7); this.rime = Math.max(0, this.rime - dt * 1.2); this.crack = Math.max(0, this.crack - dt * 1.5);
    if (this.say) { this.say.age += dt; if (this.say.age > this.say.life) this.say = null; }
    // the DoT emitter at the chest: anchored per frame, its particles in world space; a small pop on each tick
    if (this.st.dot && !this.dead) {
      if (this.dotEl !== this.st.dot) { const [type, color] = DOT_TYPE[this.st.dot]; this.dotEm = Particles.emitters([{ type, x: 0.5, y: 0.5, w: 0.06, h: 0.06, color }], { rate: q.particles }); this.dotEl = this.st.dot; this.anc.dot = null; }
      const c = F.points.chest; this.moveEmitter('dot', this.dotEm!, this.P(c), changed, strike, dt, DOT_TYPE[this.st.dot][1]); this.dotEm!.step(dt);
      this.tick += dt; if (this.tick > 1) { this.tick = 0; const p = this.P(c); this.w.fx.burst(this.st.dot, p[0], p[1], 0.25, { unit: this }); }
    } else this.dotEl = null;
    if (this.st.breath && !this.dead && F.points.mouth) { // every breath showing (cold, snowfall)
      this.breathEm ??= Particles.emitters([{ type: 'breath', x: 0.5, y: 0.5, w: 0.01, h: 0.01, color: '#ffffff' }], { rate: q.particles });
      const S = this.H * this.k, m = this.P(F.points.mouth); this.breathEm.sources[0]!.x = m[0] / S; this.breathEm.sources[0]!.y = m[1] / S; this.breathEm.step(dt);
    }
    // the item glow follows the new frame at once; its emitter at the item's end eases to the new point (world-space particles).
    // D-1103 point 1150: one glow and one emitter per weapon held (a dual wielder's off hand burns too), keyed by its hand
    const ws = this.weapons(F), el = this.st.glow;
    this.glowA = lerp(this.glowA, el && ws.some((it) => it.ok && it[END[it.shape]!]) ? 1 : 0, Math.min(1, dt * 10));
    const ge = el ? GLOW_EMIT[el] : undefined;
    if (el && ge) {
      if (this.glowEl !== el) { this.glowEm = {}; this.glowEl = el; for (const k of Object.keys(this.anc)) if (k.startsWith('glow')) this.anc[k] = null; }
      for (const slot of new Set([...Object.keys(this.glowEm), ...ws.map((it) => it.slot)])) {
        const it = ws.find((x) => x.slot === slot), key = 'glow:' + slot, [type, color] = ge;
        const em = (this.glowEm[slot] ??= Particles.emitters([{ type, x: 0.5, y: 0.5, w: 0.03, h: 0.03, color, noHalo: true }], { rate: q.particles }));
        const s0 = em.sources[0]!, end = it && it[END[it.shape]!];
        const circ = it && it.glow && it.glow.length ? it.glow : null;
        const c0 = it ? glowAnchor(it) : undefined;
        if (it && end && it.ok && c0) {
          if (this.anc[key] && this.anc[key].off) { this.anc[key] = null; s0.acc = 0; }
          this.moveEmitter(key, em, this.P(c0), changed, strike, dt, EL[el]);
          if (circ) { const qq = Particles.pointInCircles(circ), S = this.H * this.k, a = this.P(qq), b = this.P(c0); s0.x += (a[0] - b[0]) / S; s0.y += (a[1] - b[1]) / S; }
        } else { s0.acc = -1; if (this.anc[key]) this.anc[key].off = true; }
        em.step(dt);
      }
    } else this.glowEl = null;
  }
  // an attached emitter's source, in world px: snaps on the strike, otherwise eases from the old frame's point to the new one over ~80 ms
  moveEmitter(key: string, em: Emitters, target: P2, changed: boolean, strike: boolean, dt: number, color: string): void {
    let a = this.anc[key];
    if (!a) a = this.anc[key] = { pos: target.slice(), from: target.slice(), t: 1 };
    if (changed && !strike) { a.from = a.pos.slice(); a.t = 0; }
    if (changed && strike) { a.from = target.slice(); a.t = 1; }
    const old = a.pos.slice();
    if (a.t < 1) { a.t = Math.min(1, a.t + dt / 0.08); const k = easeOut(a.t); a.pos = [lerp(a.from[0], target[0], k), lerp(a.from[1], target[1], k)]; }
    else a.pos = target.slice();
    if (a.t < 1 || (changed && !strike)) {
      const d = Math.hypot(a.pos[0] - old[0], a.pos[1] - old[1]), n = Math.min(8, Math.ceil(d / 3));
      for (let i = 0; i < n; i++) { const qq = (i + Math.random()) / n; this.w.fx.p({ kind: 'dot', x: lerp(old[0], a.pos[0], qq), y: lerp(old[1], a.pos[1], qq), vx: rnd(-6, 6), vy: rnd(-14, -4), life: rnd(0.18, 0.3), color, size: 1.1, a: 0.45 }); }
    }
    const S = this.H * this.k; em.sources[0]!.x = a.pos[0] / S; em.sources[0]!.y = a.pos[1] / S;
  }
  drawShadow(ctx: CanvasRenderingContext2D): void {
    const F = this.fr(), g = this.P(F.points.ground), foot = F.foot ?? [F.box[0], F.box[2]], fh = this.fh;
    const hover = Math.max(0, (F.points.ground[1] - F.box[3]) / fh - 0.05); // a flyer's shadow is smaller and fainter the higher it hovers
    const w = Math.max(20, (foot[1] - foot[0]) * this.k * 1.05) * Math.max(0.5, 1 - hover), cx = this.ox() + this.f * ((foot[0] + foot[1]) / 2 - this.gx0) * this.k;
    const a = 0.5 * Math.max(0.25, 1 - hover * 1.5) * this.alpha;
    ctx.save(); ctx.translate(cx, g[1]); ctx.scale(1, 0.16);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.6, `rgba(0,0,0,${a * 0.6})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, w / 2, 0, 7); ctx.fill(); ctx.restore();
  }
  // the sprite's silhouette flattened onto the ground, flipped toward the viewer (sy < 0) and skewed (part 9b)
  drawCastShadow(ctx: CanvasRenderingContext2D, skew: number, sy: number, a: number, soft: boolean): void {
    const F = this.fr(), img = this.image(); if (!img || a <= 0.005) return;
    const g = this.P(F.points.ground), k = this.k, gyf = F.points.ground[1], sil = silhouette(img, '#000000', soft ? 0.008 * img.height : 0);
    ctx.save(); ctx.globalAlpha = a * this.alpha;
    ctx.transform(this.f * k, 0, -skew * k, sy * k, g[0] - this.f * k * this.gx0 + skew * k * gyf, g[1] - sy * k * gyf);
    ctx.drawImage(sil.c, -sil.pad, -sil.pad); ctx.restore();
  }
  drawRing(ctx: CanvasRenderingContext2D): void {
    if (!this.st.ring || this.dead) return;
    const F = this.fr(), g = this.P(F.points.ground), foot = F.foot ?? [F.box[0], F.box[2]], w = Math.max(40, (foot[1] - foot[0]) * this.k * 0.75), pul = 0.75 + 0.25 * Math.sin(this.t * 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(g[0], g[1]); ctx.scale(1, 0.24);
    ctx.strokeStyle = rgba(this.st.ring, 0.75 * pul); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.stroke();
    ctx.strokeStyle = rgba(this.st.ring, 0.25 * pul); ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.stroke(); ctx.restore();
  }
  drawAura(ctx: CanvasRenderingContext2D, F: FxFrame, img: HTMLImageElement): void {
    const failed = !!this.st.glow && !this.weapons(F).some((it) => it.ok); // a failed item gets a body aura in place of its glow (point 196; point 1150: when no weapon held glows)
    const kind = this.dead ? null : this.st.aura || (failed ? 'elite' : null); if (!kind) return;
    const col = kind === 'str' ? COL.buff : kind === 'boss' ? (this.st.glow ? EL[this.st.glow] : '#ffcf5a') : this.st.glow ? EL[this.st.glow] : '#dfe6f5';
    const H = F.size[1], soft = this.w.q.glow;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (kind === 'str') {
      const sil = silhouette(img, col, soft ? 0.02 * H : 0);
      // D-1103 point 316 ("constant enlarge/shrinking on allied units"): a glow in place, its light breathing slowly; the rising copies read as the unit growing
      ctx.globalAlpha = 0.34 + 0.1 * Math.sin(this.t * 1.6); ctx.drawImage(sil.c, -sil.pad, -sil.pad);
    } else {
      const boss = kind === 'boss', a = boss ? 0.6 + 0.3 * Math.sin(this.t * Math.PI) : 0.3 + 0.04 * Math.sin(this.t * 1.2); // point 316: a merc's or elite's aura barely breathes
      const sil = silhouette(img, col, soft ? (boss ? 0.035 : 0.018) * H : 0);
      ctx.globalAlpha = soft ? a : a * 0.6;
      const s = boss ? 1.03 : 1, cx = this.gx0, cy = F.points.ground[1]; // point 316: only the boss's aura is drawn larger than the unit
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); ctx.drawImage(sil.c, -sil.pad, -sil.pad); if (boss) ctx.drawImage(sil.c, -sil.pad, -sil.pad);
    }
    ctx.restore();
  }
  drawItemGlow(ctx: CanvasRenderingContext2D, F: FxFrame, img: HTMLImageElement): void {
    if (this.glowA < 0.02 || !this.st.glow || this.dead) return;
    // the read's circles on the glowing part (points 257-259), drawn by the central particle system; Low draws the cheap 'lit' look
    drawItemGlows(ctx, F, img, this.st.glow, this.w.q.glow ? this.st.look : 'lit', this.t, this.glowA);
  }
  /** the body: aura, sprite, the hour's tint on its own pixels, flash, rime, the weaken wash, the item glow and the sprite's own particles */
  draw(ctx: CanvasRenderingContext2D, env: { dark: number; tint: [string, number][] }): void {
    const F = this.fr(), img = this.image(); if (!img) return;
    ctx.save(); this.applyT(ctx);
    this.drawAura(ctx, F, img);
    ctx.globalAlpha = this.alpha * (this.ghost ? 0.55 : 1);
    ctx.drawImage(img, 0, 0, F.size[0], F.size[1]);
    for (const [col, a] of env.tint) if (a > 0.01) { ctx.globalAlpha = a * this.alpha; ctx.drawImage(silhouette(img, col).c, 0, 0); } // the actors lit more softly than the room (point 232)
    if (this.st.weak && !this.dead) { ctx.globalAlpha = 0.45 * this.alpha; ctx.drawImage(silhouette(img, '#7a7f88').c, 0, 0); } // weakened: tinted grey (points 187, 250)
    ctx.globalCompositeOperation = 'lighter';
    if (this.flash > 0) { ctx.globalAlpha = Math.min(1, this.flash) * 0.6; ctx.drawImage(silhouette(img, '#ffffff').c, 0, 0); }
    if (this.rime > 0) { ctx.globalAlpha = Math.min(1, this.rime) * 0.5; ctx.drawImage(silhouette(img, '#7fd6ff').c, 0, 0); }
    if (this.wash >= 0 && this.wash < 1) { // weaken's grey wash rolling down the figure
      const top = F.box[1] + (F.box[3] - F.box[1]) * (this.wash * 1.3 - 0.3), band = (F.box[3] - F.box[1]) * 0.3;
      ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.beginPath(); ctx.rect(0, top, F.size[0], band); ctx.clip();
      ctx.globalAlpha = 0.6; ctx.drawImage(silhouette(img, '#9aa0aa').c, 0, 0); ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    this.drawItemGlow(ctx, F, img);
    const em = this.em[this.role]; if (this.st.sources && em && !this.dead) em.draw(ctx, { x: 0, y: 0, w: F.size[0], h: F.size[1] }, env);
    ctx.restore();
  }
  /** what floats on the unit, in world space: the attached emitters, the stun sparks, the mark, the shield bubble */
  drawOver(ctx: CanvasRenderingContext2D, env: { dark: number }): void {
    if (this.dead) return;
    const F = this.fr(), S = this.H * this.k, wbox = { x: 0, y: 0, w: S, h: S };
    if (this.dotEm && this.st.dot) this.dotEm.draw(ctx, wbox, env);
    if (this.st.glow) for (const em of Object.values(this.glowEm)) em.draw(ctx, wbox, env); // point 1150: one a weapon
    if (this.breathEm && this.st.breath) this.breathEm.draw(ctx, wbox, env);
    const head = this.P(F.points.head), fh = this.figH();
    if (this.st.stun) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 4; j++) { const a = this.t * 4 + j * Math.PI / 2, x = head[0] + Math.cos(a) * fh * 0.13, y = head[1] - fh * 0.08 + Math.sin(a) * fh * 0.04; glowAt(ctx, x, y, fh * 0.035, '#fff2a0', Math.sin(a) > 0 ? 1 : 0.5); }
      ctx.restore();
    }
    if (this.st.mark) this.drawBrand(ctx, head[0], head[1] - fh * 0.2, fh * 0.07, 1);
    else if (this.markStamp !== undefined && this.markStamp < 1) { const k = easeOut(clamp(this.markStamp, 0, 1)); this.drawBrand(ctx, head[0], head[1] - fh * 0.2, fh * 0.07 * (2.2 - 1.2 * k), k); }
    // D-1103 point 1182 (the designer: "skilsl that apply ward (aka defense buffs) should have a visual effect, e.g., a barrier or something"):
    // while a ward holds (its shield on the bar), a faint hex-latticed dome around the unit, shimmering; a bright flash as it goes up
    const sh = this.bars?.shield ?? 0;
    if (sh > this.lastShield + 0.5) this.wardT = this.t;
    this.lastShield = sh;
    if (sh > 0.5 && this.bubble <= 0) {
      const c = this.P(F.points.chest), r = fh * 0.58, up = clamp(1 - (this.t - this.wardT) / 0.7, 0, 1), pul = 0.5 + 0.5 * Math.sin(this.t * 2.4);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(c[0], c[1]); ctx.scale(0.74 * (1 + 0.12 * up), 1 + 0.12 * up);
      const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
      g.addColorStop(0, rgba(COL.shield, 0)); g.addColorStop(1, rgba(COL.shield, 0.24 + 0.08 * pul + 0.3 * up));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip(); // the lattice: hexagons inside the dome
      ctx.strokeStyle = rgba(COL.shield, 0.2 + 0.07 * pul + 0.3 * up); ctx.lineWidth = 1.5;
      const hs = r * 0.26, hh = hs * Math.sqrt(3);
      for (let gy = -r - hh; gy < r + hh; gy += hh) for (let gx = -r - hs * 3, odd = Math.round((gy + r) / hh) % 2; gx < r + hs * 3; gx += hs * 3) {
        const ox = gx + (odd ? hs * 1.5 : 0); ctx.beginPath();
        for (let k = 0; k < 7; k++) { const an = Math.PI / 3 * k; const px = ox + hs * Math.cos(an), py = gy + hs * Math.sin(an); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = rgba(COL.shield, 0.6 + 0.15 * pul + 0.3 * up); ctx.lineWidth = 3 + 3 * up; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
      ctx.restore();
    }
    if (this.bubble > 0) {
      const c = this.P(F.points.chest), r = fh * 0.55;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(c[0], c[1]); ctx.scale(0.72, 1);
      ctx.strokeStyle = rgba(COL.shield, 0.25 * this.bubble + 0.6 * this.crack); ctx.lineWidth = 3 + 4 * this.crack; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
      ctx.fillStyle = rgba(COL.shield, 0.05 * this.bubble + 0.15 * this.crack); ctx.fill();
      ctx.restore();
    }
  }
  drawBrand(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number): void {
    const pul = 0.75 + 0.25 * Math.sin(this.t * 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, x, y, r * 2.2, COL.debuff, 0.5 * a * pul);
    ctx.globalAlpha = a; ctx.strokeStyle = '#d9c2f0'; ctx.lineWidth = Math.max(2, r * 0.18); ctx.beginPath(); ctx.arc(x, y, r * 0.7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke(); ctx.restore();
  }
  /** the HP bar with the status pills over it (point 187), and a merc's speech bubble (3-8 words) */
  drawHud(ctx: CanvasRenderingContext2D, clock = 0): void {
    const F = this.fr('idle'), head = this.P(F.points.head, 'idle'), fh = this.figH(), top = head[1] - fh * 0.14;
    if (this.bars && !this.dead) {
      const w = 64, x = this.ox() - w / 2 + this.f * ((F.box[0] + F.box[2]) / 2 - this.gx0) * this.k * 0.3, k = clamp(this.bars.hp / Math.max(1, this.bars.max), 0, 1);
      ctx.save(); ctx.fillStyle = 'rgba(8,10,14,.78)'; ctx.beginPath(); ctx.roundRect(x - 2, top - 2, w + 4, 9, 3); ctx.fill();
      ctx.fillStyle = this.side === 'squad' ? '#5cc79c' : '#e2584a'; ctx.fillRect(x, top, w * k, 5);
      // D-1103 point 780 (the designer: "combat hp bar should show the shield as blue lifebar (the ones from ward etc)"): the shield after the HP, kept inside the bar
      const sk = clamp((this.bars.shield ?? 0) / Math.max(1, this.bars.max), 0, 1);
      if (sk > 0) { const sx = Math.min(x + w * k, x + w - w * sk); ctx.fillStyle = '#5aa8ff'; ctx.fillRect(sx, top, w * sk, 5); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(sx, top, w * sk, 1.5); }
      // D-1103 point 787 (the designer: "the attack cooldown bar (how close to attacking) should show under hp bars in quests"): a thin bar
      // under the HP, full when the unit acts, filling on the stage's fight clock
      if (this.bars.ready !== undefined && this.bars.cd) {
        const rk = clamp(1 - (this.bars.ready - clock) / this.bars.cd, 0, 1);
        ctx.fillStyle = 'rgba(8,10,14,.78)'; ctx.beginPath(); ctx.roundRect(x - 2, top + 7, w + 4, 6, 2); ctx.fill();
        ctx.fillStyle = rk >= 0.98 ? '#ffffff' : '#e8c35a'; ctx.fillRect(x, top + 8.5, w * rk, 3);
      }
      const pills = [this.st.weak && 'Weakened', this.st.dot && (this.st.dot === 'Physical' ? 'Bleeding' : this.st.dot === 'Fire' ? 'Burning' : 'Poisoned'), this.st.stun && 'Stunned', this.st.mark && 'Marked'].filter(Boolean) as string[];
      ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      let px = x; for (const p of pills) { const pw = ctx.measureText(p).width + 10; ctx.fillStyle = 'rgba(20,16,30,.88)'; ctx.beginPath(); ctx.roundRect(px, top - 17, pw, 14, 7); ctx.fill(); ctx.fillStyle = '#f2e9ff'; ctx.fillText(p, px + 5, top - 10); px += pw + 3; }
      ctx.restore();
    }
    if (this.say) {
      const s = this.say, a = Math.min(1, s.age * 6, (s.life - s.age) * 4); ctx.save(); ctx.globalAlpha = Math.max(0, a);
      ctx.font = '600 15px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      // D-1103 point 1308 (the designer: "text bubbles sometimes go off screen, probably just make them text wrap"): the line wraps at
      // BUBBLE_W and the bubble stays inside the visible stage (its tail still points at the speaker)
      const lines = wrapText(ctx, s.text, BUBBLE_W), lh = 19, tw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 18, bh = lines.length * lh + 8;
      const m = ctx.getTransform(), xMin = -m.e / m.a + 6, xMax = (ctx.canvas.width - m.e) / m.a - 6, yMin = -m.f / m.d + 4;
      const x = this.x, bx = clamp(x - tw / 2, xMin, Math.max(xMin, xMax - tw)), by = Math.max(yMin, top - 23 - bh), tx = clamp(x, bx + 12, bx + tw - 12);
      ctx.fillStyle = 'rgba(250,247,240,.96)'; ctx.beginPath(); ctx.roundRect(bx, by, tw, bh, 9); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tx - 6, by + bh - 1); ctx.lineTo(tx, by + bh + 8); ctx.lineTo(tx + 6, by + bh - 1); ctx.fill();
      ctx.fillStyle = '#1b2230'; lines.forEach((l, i) => ctx.fillText(l, bx + tw / 2, by + 4 + lh * (i + 0.5) + 1)); ctx.restore();
    }
  }
}
