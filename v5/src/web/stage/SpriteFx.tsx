// D-1103 point 1205 (the designer: "sprite particle effects (eg the frost blades in one my merc) should be applied even when at base /
// victory scren / etc"): a unit's sprite effects drawn over its frame wherever the GUI shows it outside the fight (the hold, the week
// report, the merc card, the moments, the tiles): the frame's own particle sources and, when its attack is enchanted (weaponGlowOf), the
// weapon's glow and its element's particles, or the body aura when no held weapon can glow (point 196). The same read (`<base>.fx.json`)
// and the same code as the stage's actors (actor.ts drawItemGlows, weaponsOf, glowAnchor, GLOW_EMIT; particles.js emitters).
//
// One canvas, placed as the last child of the element holding the frame <img>s (Frames stacks them, only the shown one visible); each
// tick it finds the shown frame, takes its box and CSS transform (a flip, the v3 shift), and draws in the frame's own pixels with a
// margin round it for what rises off the figure. One shared loop for every sprite on screen: only those in view, at most MAX_LIVE,
// at 30 fps when more than a few show, and fewer particles each the more there are. The player's graphics setting (stage/quality.ts:
// its particle rate, and Low's cheap 'lit' glow); nothing under reduced motion, as the hold's room particles (RoomFx).

import { memo, useEffect, useRef } from 'react';
import type { Merc } from '../../engine/types';
import { spriteBase } from '../look';
import { GLOW_EMIT, END, drawItemGlows, glowAnchor, weaponsOf, type FxFrame, type FxRead } from './actor';
import { weaponGlowOf } from './assets';
import { EL, silhouette, type Element } from './fx';
import { Particles, type Emitters } from './particle-system';
import { QUALITY, loadGfx, type QualitySpec } from './quality';

/** At most this many sprites draw effects at once (the rest of a crowded screen stands plain). */
const MAX_LIVE = 14;
/** Up to this many sprites run at the full particle rate; past it each runs at CROWD / n of it. */
const CROWD = 6;
/** The canvas's margin round the frame, a share of the frame's height (the item glow's halo pads 0.2). */
const PAD = 0.25;
const HEX = /^#[0-9a-f]{6}$/i;

const reads = new Map<string, Promise<FxRead | null>>();
/** A sheet's effects read, fetched once (null when it has none: older art draws nothing). */
function readOf(base: string): Promise<FxRead | null> {
  let p = reads.get(base);
  if (!p) {
    p = fetch(`${base}.fx.json`).then(r => (r.ok ? r.json() as Promise<FxRead> : null)).then(read => {
      if (!read?.frames) return null;
      for (const F of Object.values(read.frames)) F.sources = (F.sources ?? []).map(s => (s.color && HEX.test(s.color) ? s : { ...s, color: undefined }));
      return read;
    }).catch(() => null);
    reads.set(base, p);
  }
  return p;
}
/** The frame's picture at its own size, decoded once (the DOM img's width is its shown size, and the glow's caches key on the image). */
const pics = new Map<string, HTMLImageElement>();
function picOf(src: string): HTMLImageElement | null {
  let im = pics.get(src);
  if (!im) { im = new Image(); im.src = src; pics.set(src, im); }
  return im.complete && im.naturalWidth ? im : null;
}
const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

interface Live {
  canvas: HTMLCanvasElement; host: HTMLElement; base: string; el: Element | null; read: FxRead;
  seen: boolean; t: number; rate: number; em: Record<string, Emitters>; glowEm: Record<string, Emitters>; place: string; blank: boolean;
}
const lives = new Set<Live>();
let raf = 0, last = 0;

/** The frame <img> its host shows now (Frames hides the others), with its role from the file name. */
function shown(l: Live): { img: HTMLImageElement; role: string } | null {
  for (const n of Array.from(l.host.children)) {
    if (n.tagName !== 'IMG' || (n as HTMLElement).style.visibility === 'hidden') continue;
    const src = n.getAttribute('src') ?? '';
    if (src.startsWith(`${l.base}-`) && src.endsWith('.webp')) return { img: n as HTMLImageElement, role: src.slice(l.base.length + 1, -5) };
  }
  return null;
}
function blank(l: Live): void {
  if (l.blank) return;
  l.canvas.getContext('2d')?.clearRect(0, 0, l.canvas.width, l.canvas.height); l.blank = true;
}

function draw(l: Live, q: QualitySpec, dt: number): void {
  const on = shown(l), F: FxFrame | undefined = on ? l.read.frames[on.role] : undefined, pic = on && picOf(on.img.getAttribute('src')!);
  if (!on || !F || !pic || !on.img.offsetHeight) { blank(l); return; }
  const glows = l.el ? weaponsOf(F).filter(it => it.ok && it[END[it.shape]!]) : [], aura = !!l.el && !weaponsOf(F).some(it => it.ok);
  if (!F.sources.length && !glows.length && !aura && !Object.keys(l.glowEm).length) { blank(l); return; }
  // the canvas over the shown frame: its box grown by the margin, its transform (and origin, moved by the margin) copied
  const [W, H] = F.size, img = on.img, k = img.offsetHeight / H, pad = PAD * H, pc = pad * k, cs = getComputedStyle(img);
  const [ox = 0, oy = 0] = cs.transformOrigin.split(' ').map(parseFloat);
  const place = `${img.offsetLeft}|${img.offsetTop}|${img.offsetWidth}|${img.offsetHeight}|${cs.transform}|${ox}|${oy}`;
  const c = l.canvas;
  if (place !== l.place) {
    l.place = place;
    Object.assign(c.style, { left: `${img.offsetLeft - pc}px`, top: `${img.offsetTop - pc}px`, width: `${img.offsetWidth + 2 * pc}px`, height: `${img.offsetHeight + 2 * pc}px`,
      transform: cs.transform === 'none' ? '' : cs.transform, transformOrigin: `${ox + pc}px ${oy + pc}px` });
    const s = Math.min(1, (k * (window.devicePixelRatio || 1) * q.res)), bw = Math.max(1, Math.round((W + 2 * pad) * s)), bh = Math.max(1, Math.round((H + 2 * pad) * s));
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; }
  }
  const ctx = c.getContext('2d'); if (!ctx) return;
  const s = c.width / (W + 2 * pad);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); l.blank = false;
  ctx.setTransform(s, 0, 0, s, pad * s, pad * s); // from here on, the frame's own pixels
  l.t += dt;
  const el = l.el;
  if (el && aura) { // point 196: no held weapon can glow, so the body takes the element's aura (the fight's elite aura), round the figure only
    const sil = silhouette(pic, EL[el], q.glow ? 0.018 * H : 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (q.glow ? 1 : 0.6) * (0.3 + 0.04 * Math.sin(l.t * 1.2));
    ctx.drawImage(sil.c, -sil.pad, -sil.pad); ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = 1; ctx.drawImage(pic, 0, 0, W, H); ctx.restore();
  }
  if (el && glows.length) drawItemGlows(ctx, F, pic, el, q.glow ? 'aura' : 'lit', l.t, 1);
  if (F.sources.length) { const em = (l.em[on.role] ??= Particles.emitters(F.sources, { rate: l.rate })); em.step(dt); em.draw(ctx, { x: 0, y: 0, w: W, h: H }); }
  // the element's particles off each glowing weapon (point 1150: one emitter a hand), anchored in the frame's pixels
  const ge = el ? GLOW_EMIT[el] : undefined;
  if (ge) {
    for (const it of glows) l.glowEm[it.slot] ??= Particles.emitters([{ type: ge[0], x: 0.5, y: 0.5, w: 0.03, h: 0.03, color: ge[1], noHalo: true }], { rate: l.rate });
    for (const [slot, em] of Object.entries(l.glowEm)) {
      const it = glows.find(x => x.slot === slot), s0 = em.sources[0]!, at = it && (it.glow?.length ? Particles.pointInCircles(it.glow) : glowAnchor(it));
      if (at) { s0.x = at[0] / H; s0.y = at[1] / H; if (s0.acc < 0) s0.acc = 0; } else s0.acc = -1; // a frame without the weapon: no new ones
      em.step(dt); em.draw(ctx, { x: 0, y: 0, w: H, h: H });
    }
  }
}

function tick(now: number): void {
  raf = 0;
  if (!lives.size) return;
  const q = QUALITY[loadGfx()], on = [...lives].filter(l => l.seen).slice(0, MAX_LIVE);
  const fps = on.length > 4 ? 30 : q.fps || 60;
  if (last && now - last < 1000 / fps - 2) { raf = requestAnimationFrame(tick); return; }
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / fps; last = now;
  const rate = q.particles * Math.min(1, CROWD / Math.max(1, on.length));
  for (const l of lives) {
    if (!on.includes(l)) { blank(l); continue; }
    if (Math.abs(l.rate - rate) > 0.01) { l.rate = rate; l.em = {}; l.glowEm = {}; } // a new crowd or setting: emitters at the new rate
    try { draw(l, q, dt); } catch { blank(l); }
  }
  raf = requestAnimationFrame(tick);
}
const run = (): void => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };

/** A unit's sprite effects over its shown frame; put it last inside the element that holds the frame images. */
export const SpriteFx = memo(function SpriteFx({ m }: { m: Merc }) {
  const ref = useRef<HTMLCanvasElement>(null), base = spriteBase(m), el = weaponGlowOf(m); // D-1103 point 1242: the effects read beside the frames shown
  useEffect(() => {
    const canvas = ref.current, host = canvas?.parentElement;
    if (!canvas || !host || !base || reduced()) return;
    let l: Live | null = null, io: IntersectionObserver | null = null, gone = false;
    void readOf(base).then(read => {
      if (gone || !read) return;
      const me: Live = l = { canvas, host, base, el, read, seen: typeof IntersectionObserver === 'undefined', t: Math.random() * 5, rate: -1, em: {}, glowEm: {}, place: '', blank: true };
      if (!me.seen) { io = new IntersectionObserver(es => { for (const e of es) me.seen = e.isIntersecting; }, { rootMargin: '80px' }); io.observe(host); }
      lives.add(me); run();
    });
    return () => { gone = true; io?.disconnect(); if (l) lives.delete(l); };
  }, [base, el]);
  if (!base || reduced()) return null;
  return <canvas ref={ref} className="sprfx" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, pointerEvents: 'none', maxWidth: 'none' }} />;
});
