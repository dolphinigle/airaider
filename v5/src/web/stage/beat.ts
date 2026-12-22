// One fight action on the play clock: the six-phase beat (telegraph, release, travel, contact, hold, linger; D-0592's holds) of the
// Unit Effects System, ported from E-0399's renderer (planBeat and Beat; D-1103 points 250-271). The delivery comes from the attacking
// item's shape (a swing lunges and sweeps, a bow shoots, a thrown item lobs, a focus or open hand casts by form), an area move plays one
// cleave or one big burst over the group, and each target gets its flash, hurt frame, number and debris by material.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Actor, END, DOT_TYPE, arcPoints, sweepBand, type FxArc, type FxItem } from './actor';
import { Beam, COL, EL, FX, Pillar, Proj, RIM, SPEED, Stream, clamp, easeIn, easeIO, easeOut, glowAt, lerp, rgba, rnd, waveFx, type Element, type World } from './fx';
import { bodyOf, lowBy, weaponOf } from '../audio/labels';
import type { SoundName } from './sound';

const CONTACT = new Set(['blade', 'haft', 'point', 'flexible', 'unarmed', 'natural', 'companion']);
export const TELE = { light: 180, normal: 260, heavy: 380 }, REL = { light: 80, normal: 100, heavy: 120 }, STREAM = { light: 250, normal: 350, heavy: 500 };
const WSCALE = { light: 0.75, normal: 1, heavy: 1.3 };
export const HOLD = { small: 120, medium: 320, big: 600 }, STOP = { small: 30, medium: 70, big: 120 }, SHAKE = { small: 2, medium: 5, big: 9 }, PUSH = { small: 0, medium: 0.03, big: 0.06 };
export type Outcome = 'normal' | 'crit' | 'weak' | 'resist' | 'immune' | 'blocked' | 'ethereal' | 'miss';
export type Tier = 'small' | 'medium' | 'big';
export type Weight = 'light' | 'normal' | 'heavy';
const OUT: Record<Outcome, { scale: number; tier: Tier; tag?: string; tagCol?: string; grey?: boolean }> = {
  normal: { scale: 1, tier: 'small' }, crit: { scale: 1.6, tier: 'medium', tag: 'CRIT', tagCol: '#fff3b0' }, weak: { scale: 1.8, tier: 'medium', tag: 'WEAK', tagCol: '#ffd24a' },
  resist: { scale: 0.5, tier: 'small', tag: 'RESISTS', tagCol: '#aab0bb', grey: true }, immune: { scale: 0, tier: 'small', tag: 'IMMUNE', tagCol: '#aab0bb' },
  blocked: { scale: 0.7, tier: 'small', tag: 'BLOCKED', tagCol: COL.shield }, ethereal: { scale: 0.5, tier: 'small' }, miss: { scale: 0, tier: 'small', tag: 'MISS', tagCol: '#aab0bb' },
};
// cast forms (point 265): the projectile and the effect on the enemy each come from data, else the element's default (point 269)
const FORM_DEFAULT: Record<Element, string> = { Fire: 'orb', Frost: 'shards', Storm: 'lightning', Dark: 'beam', Spirit: 'none', Physical: 'beam' };
const FORM_DEL: Record<string, string> = { beam: 'beam', orb: 'orb', shards: 'shards', stream: 'jet', none: 'ontarget', lightning: 'instant' };
const EFFECT_DEFAULT: Partial<Record<Element, string>> = { Spirit: 'pillar' };

/** One target's share of an attack: its id, the number shown, whether it falls, and its HP after (for the bar). */
export interface Hit { target: string; dmg?: number; kill?: boolean; hp?: number; outcome?: Outcome }
/** An attack as data (the quest player builds these from the sim's events). */
export interface AttackSpec {
  actor: string; hits: Hit[];
  el?: Element | string; kind?: 'attack' | 'cast'; weight?: Weight;
  outcome?: Outcome; tier?: Tier;
  applies?: 'none' | 'dot' | 'stun' | 'weaken' | 'mark';
  form?: 'beam' | 'orb' | 'shards' | 'stream' | 'none' | 'lightning'; effect?: 'impact' | 'pillar';
  ability?: string; // shown over the attacker on use (point 165)
  key?: string | number; // the caller's id for this action, handed back on its hit and kill cues (D-1116)
}
export interface BeatHost extends World { stop: number; shakeA: number; push: { x: number; y: number; a: number; a0: number } | null; whiteA: number; slow: number; finish?(target: string, actor: string, at?: number[]): void; sound(n: SoundName, volume?: number, rate?: number): void; cue(name: string, data: any): void }

const itemEnd = (it: FxItem | null | undefined): number[] | undefined => (it ? it[END[it.shape]!] : undefined);

/**
 * D-1103 point 1150 (the designer: "for merc particles do you only allow one? eg for dual wielders?" / "yea fix it"): a weapon's own swing
 * into frame rA. The read keys its arcs by frame and shape (tools/fx-read.py derive), so a dual wielder's two blades share one key and the
 * second overwrote the first; the read's arc stands when it is this hand's, else the arc is made here from this hand's own points, as
 * derive makes it: its end in the wind-up frame to its end now, through the read's swing point when it lies between them, else round the grip.
 */
export function slotArc(A: Actor, rW: string, rA: string, it: FxItem): FxArc | undefined {
  if (!CONTACT.has(it.shape) || !it.ok) return undefined;
  const read = A.S.read.arcs[rA + ':' + it.shape];
  if (read && (read.item ?? 'main') === it.slot) return read;
  const prev = A.fr(rW).items.find((j) => j.slot === it.slot && j.shape === it.shape), e = END[it.shape]!;
  const p0 = prev?.[e] as number[] | undefined, p2 = it[e] as number[] | undefined;
  if (!p0 || !p2) return undefined;
  const F = A.fr(rA), hgt = F.box[3] - F.box[1], travel = Math.hypot(p2[0]! - p0[0]!, p2[1]! - p0[1]!);
  const arc: FxArc = { item: it.slot, shape: it.shape, from: p0 as any, to: p2 as any, travel: travel / hgt, trail: travel > 0.15 * hgt };
  for (const k of ['grip', 'base'] as const) if (prev![k] && it[k]) { (arc as any)[k + 'From'] = prev![k]; (arc as any)[k + 'To'] = it[k]; }
  const v = it.swing as number[] | undefined, d0 = v ? Math.hypot(v[0]! - p0[0]!, v[1]! - p0[1]!) : 0, d2 = v ? Math.hypot(v[0]! - p2[0]!, v[1]! - p2[1]!) : 0;
  if (v && travel && d0 < 1.3 * travel && d2 < 1.3 * travel && Math.min(d0, d2) > 0.1 * travel) arc.via = v as any;
  else arc.pivot = (it.grip ?? F.points.handF ?? F.points.chest) as any;
  return arc;
}

export function planBeat(A: Actor, Ts: Actor[], cfg: Required<Pick<AttackSpec, 'kind' | 'weight' | 'outcome' | 'applies'>> & AttackSpec & { el: Element }): any {
  const S = A.S, n = Ts.length, el = cfg.el;
  const hasCast = A.has('cast-windup') && A.has('cast'), cast = cfg.kind === 'cast';
  const rW = cast && hasCast ? 'cast-windup' : 'windup', rA = cast && hasCast ? 'cast' : 'attack';
  const FA = A.fr(rA), items = FA.items.filter((i) => i.shape !== 'shield');
  let item: FxItem | null | undefined;
  const heldThrown = cast && !items.some((i) => i.shape === 'focus') && A.fr(rW).items.find((i) => i.shape === 'thrown');
  if (heldThrown) { const hand = items.find((i) => i.shape === 'unarmed' || i.shape === 'thrown'); item = { slot: heldThrown.slot, shape: 'thrown', ok: heldThrown.ok, emit: ((hand && (hand.strike || hand.emit)) || FA.points.handF || heldThrown.emit) as any }; }
  else if (cast) item = items.find((i) => i.shape === 'focus') || items.find((i) => i.shape === 'unarmed') || items.find((i) => i.shape === 'natural') || items.find((i) => i.slot === 'main') || items[0];
  else item = items.find((i) => S.read.arcs[rA + ':' + i.shape]) || items.find((i) => i.slot === 'main') || items[0];
  item = item || FA.items[0] || null;
  const shape = item ? item.shape : 'unarmed', storm = el === 'Storm';
  let del: string;
  const fromItem = cast && ['blade', 'haft', 'point', 'flexible', 'shield'].includes(shape);
  const castish = fromItem || shape === 'focus' || (cast && shape === 'unarmed');
  if (fromItem) del = storm ? 'instant' : 'beam';
  else if (CONTACT.has(shape) || shape === 'shield') del = cast && shape === 'natural' ? 'stream' : cast && shape === 'unarmed' ? (storm ? 'instant' : 'beam') : 'contact';
  else if (shape === 'launcher') del = storm ? 'instant' : 'arrow';
  else if (shape === 'thrown') del = 'bomb';
  else del = storm ? 'instant' : 'beam';
  if (castish) del = FORM_DEL[cfg.form || FORM_DEFAULT[el]] ?? 'beam';
  let shown = del;
  if (n > 1) shown = ({ contact: ['blade', 'haft', 'point', 'flexible', 'natural', 'companion'].includes(shape) ? 'cleave' : 'wave', bolt: 'wave', beam: 'sweep', orb: 'blast', shards: 'shardfan', jet: 'cone', ontarget: 'ontarget', arrow: 'volley', instant: 'chain', stream: 'cone', bomb: 'bomb' } as Record<string, string>)[del] ?? del;
  const end = itemEnd(item);
  const reach = end || [FA.box[2], FA.points.chest[1]];
  const emit = (del === 'stream' ? FA.points.mouth || end : end) || FA.points.handF || FA.points.chest;
  const arc = item ? (slotArc(A, rW, rA, item) ?? S.read.arcs[rA + ':' + shape]) : undefined;
  const trailOn = del === 'contact' && !!arc && (!!arc.trail || shown === 'cleave') && !!item && item.ok;
  // point 1150: every other weapon swinging into this frame (a dual wielder's off hand) draws its own trail beside the first
  const more = del === 'contact' && item ? items.filter((i) => i !== item).map((i) => ({ it: i, arc: slotArc(A, rW, rA, i) })).filter((x) => x.arc && (x.arc.trail || shown === 'cleave')) as { it: FxItem; arc: FxArc }[] : [];
  const T = TELE[cfg.weight], R = REL[cfg.weight], o = OUT[cfg.outcome];
  const tier: Tier = cfg.tier ?? (cfg.hits.some((h) => h.kill) ? 'big' : o.tier);
  let L = 0;
  const T0 = Ts[0]!, FT = T0.fr('idle'), frontX = T0.x + T0.f * (FT.box[2] - T0.gx0) * T0.k, widthT = (FT.box[2] - FT.box[0]) * T0.k;
  // the lunge only closes distance (D-1152): a unit whose attack frame already reaches the target strikes from where it stands, never
  // sliding back first (a negative L eased the front row backward through its wind-up and hit, D-1103 point 633)
  if (shown === 'contact' || shown === 'cleave') { const want = frontX + A.f * 0.04 * widthT, have = A.P(reach, rA, 0)[0]; L = A.f * Math.max(0, A.f * (want - have)); }
  const chestOf = (u: Actor): number[] => { const c = u.P(u.fr('hurt').points.chest, 'hurt'), fh = u.figH(); return [c[0] + rnd(-0.04, 0.04) * fh, c[1] + rnd(-0.05, 0.05) * fh]; };
  const hits = Ts.map((u) => chestOf(u));
  if (shown === 'contact' || shown === 'cleave') { const r = A.P(reach, rA, L), F = T0.fr('idle'), top = T0.P(F.points.head, 'idle')[1], bot = T0.P(F.points.belt || F.points.chest, 'idle')[1]; hits[0] = [r[0], clamp(r[1], top, Math.max(top, bot))]; }
  const emitS = A.P(emit, rA, 0);
  const center = [hits.reduce((s, h) => s + h[0]!, 0) / n, hits.reduce((s, h) => s + h[1]!, 0) / n];
  let tc: number[] = [], rel = R, kind: string | null = null, flight: number[] = [];
  const oneShot = n > 1 && (del === 'bomb' || shown === 'blast'), fanned = shown === 'volley' || shown === 'shardfan';
  if (shown === 'contact') tc = [T + R];
  else if (shown === 'cleave') tc = Ts.map((_, i) => T + R * 0.7 + i * 45);
  else if (shown === 'sweep') { rel = Math.max(STREAM[cfg.weight], 90 + 120 * (n - 1) + 150); tc = Ts.map((_, i) => T + 90 + i * 120); }
  else if (shown === 'instant') tc = [T + 30];
  else if (shown === 'chain') tc = Ts.map((_, i) => T + 30 + i * 50);
  else if (shown === 'stream' || shown === 'cone' || shown === 'beam' || shown === 'jet') { rel = STREAM[cfg.weight]; tc = Ts.map((_, i) => T + 90 + i * 50); }
  else if (shown === 'ontarget') tc = Ts.map((_, i) => T + 160 + i * 60);
  else if (shown === 'wave') { const x0 = A.P(reach, rA, 0)[0]; tc = Ts.map((u) => T + R * 0.5 + (Math.abs(u.x - u.f * 0.25 * widthT - x0) / SPEED.wave!) * 1000); }
  else {
    kind = shown === 'volley' ? 'arrow' : del === 'bomb' ? 'bomb' : del; const sp = SPEED[kind] ?? 1500;
    const tgt = oneShot ? [center] : hits;
    flight = tgt.map((h) => Math.hypot(h[0]! - emitS[0], h[1]! - emitS[1]) / sp * 1000);
    tc = oneShot ? Ts.map((_, i) => T + R + flight[0]! + i * 50) : Ts.map((_, i) => T + R + flight[i]! + (fanned ? i * 30 : 0));
  }
  const H = HOLD[tier], last = Math.max(...tc), endHold = Math.max(last + H, T + rel), total = endHold + 1000;
  return { castish, oneShot, fanned, A, Ts, n, rW, rA, item, shape, del, shown, el, cfg, o, tier, T, R, rel, L, hits, emit, emitS, center, tc, H, endHold, total, arc, trailOn, more, kind, flight, cast, hasCast, reach };
}

/** The fight beat: plays one AttackSpec on the actors; `done` once its linger is over (about a second after the hold). */
export class FightBeat {
  p: any; private touch = false; private weapon = ''; private landed = false; t = 0; ev: { t: number; fn: () => void }[] = []; done = false; held = false;
  constructor(public sc: BeatHost, A: Actor, Ts: Actor[], spec: AttackSpec & { el: Element }) {
    const cfg = { kind: 'attack' as const, weight: 'normal' as const, outcome: 'normal' as const, applies: 'none' as const, ...spec };
    this.p = planBeat(A, Ts, cfg);
    this.touch = this.p.del === 'contact';
    this.weapon = weaponOf(A.S.sound, this.p.shape, this.touch);
    const p = this.p, fx: FX = sc.fx;
    for (const u of p.Ts as Actor[]) { u.ghost = cfg.outcome === 'ethereal'; u.bubble = cfg.outcome === 'blocked' ? 1 : 0; u.force = null; u.wash = -1; }
    const at = (t: number, fn: () => void): void => { const i = this.ev.findIndex((e) => e.t > t); this.ev.splice(i < 0 ? this.ev.length : i, 0, { t, fn }); };
    const ws = WSCALE[cfg.weight], c = EL[p.el as Element];
    // the telegraph's sound: a swing's whoosh, a bow's draw, a cast's charge
    at(0, () => {
      if (cfg.ability) { const hd = A.P(A.fr('idle').points.head, 'idle'); fx.text(A.x, hd[1] - A.figH() * 0.3, '', '#fff', 20, cfg.ability, '#f2e9ff', 1.1); }
    });
    // the attacker's own weapon (its label): a swing whose whoosh leads the blow by about a tenth of a second, a shot at the release
    if (this.touch) at(Math.max(0, p.T - 80), () => sc.sound(`swing-${this.weapon}`, undefined, lowBy(A.S.cm)));
    at(p.T, () => {
      if (p.shown !== 'contact' && p.shown !== 'wave') { const e = A.P(p.emit, p.rA); fx.glow(e[0], e[1], 34 * ws, c, 0.18, 1); fx.glow(e[0], e[1], 14 * ws, RIM[p.el as Element], 0.1); }
      if (!p.castish && !this.touch && (p.kind || p.del === 'instant') && this.weapon) sc.sound(`swing-${this.weapon}`, undefined, lowBy(A.S.cm));
      else if (p.castish || p.del === 'stream' || p.del === 'beam' || p.del === 'instant') sc.sound(('cast-' + (p.el === 'Physical' ? 'physical' : (p.el as string).toLowerCase())) as SoundName);
      const trail = (arc: FxArc, shape: string): void => {
        const lungeOf = p.shown === 'contact' || p.shown === 'cleave' ? p.L : 0, toStage = (q: number[]): number[] => A.P(q, p.rA, lungeOf);
        const pts = arcPoints(arc, shape).map(toStage);
        let scale = 1;
        if (p.shown === 'cleave' && arc.gripTo) { const g = toStage(arc.gripTo), tp = toStage(arc.to), far = Math.max(...p.hits.map((h: number[]) => Math.hypot(h[0]! - g[0]!, h[1]! - g[1]!))); scale = clamp((far + 30) / Math.max(20, Math.hypot(tp[0]! - g[0]!, tp[1]! - g[1]!)), 1, 4); }
        const phys = p.el === 'Physical', band = sweepBand(arc, shape, 28, scale);
        if (band) fx.ribbons.push({ tip: band.tip.map(toStage), base: band.base.map(toStage), grip: band.grip.map(toStage), age: 0, sweep: p.R / 1000, hold: (p.endHold - p.T - p.R) / 1000, fade: 0.9, color: phys ? '#9fb0c8' : c, edge: phys ? '#ffffff' : RIM[p.el as Element], edgeW: 2.5 * ws * (A.figH() / 170), alpha: phys ? 0.85 : 1, el: p.el });
        else fx.ribbons.push({ pts, age: 0, sweep: p.R / 1000, hold: (p.endHold - p.T - p.R) / 1000, fade: 0.9, width: 26 * ws * (A.figH() / 170), color: phys ? '#e8ecf2' : c, core: phys ? null : RIM[p.el as Element], alpha: phys ? 0.55 : 0.95, flex: shape === 'flexible' ? 0.08 * A.figH() : 0, el: p.el });
      };
      if (p.trailOn || (p.shown === 'wave' && p.arc && p.arc.trail && p.item.ok)) {
        trail(p.arc, p.shape);
        for (const x of p.more as { it: FxItem; arc: FxArc }[]) trail(x.arc, x.it.shape); // point 1150: the off hand's own trail
      }
      if (p.shown === 'instant' || p.shown === 'chain') p.Ts.forEach((_: Actor, i: number) => at(p.tc[i] - 30, () => this.lightning(A.P(p.emit, p.rA), p.hits[i])));
      if (p.shown === 'stream' || p.shown === 'cone') fx.streams.push(new Stream(fx, p.el, () => A.P(p.emit, p.rA), p.hits, p.rel / 1000));
      if (p.shown === 'sweep') fx.streams.push(new Beam(fx, p.el, () => A.P(p.emit, p.rA), p.hits, p.rel / 1000, 11 * ws * (A.figH() / 170), 'beam'));
      if (p.shown === 'beam' || p.shown === 'jet') fx.streams.push(new Beam(fx, p.el, () => A.P(p.emit, p.rA), p.hits[0], p.rel / 1000, 11 * ws * (A.figH() / 170), p.shown === 'jet' ? 'stream' : 'beam'));
      if ((cfg.effect || (p.castish ? EFFECT_DEFAULT[p.el as Element] : null)) === 'pillar') p.Ts.forEach((_: Actor, i: number) => at(Math.max(p.T, p.tc[i] - 160), () => fx.streams.push(new Pillar(fx, p.el, p.hits[i], sc.gy, 13 * ws * (A.figH() / 170)))));
      if (p.shown === 'wave') { const x0 = A.P(p.reach, p.rA, 0)[0]; const far = Math.max(...p.Ts.map((u: Actor) => Math.abs(u.x - x0))) + 60; fx.waves.push(waveFx(x0, sc.gy, A.f, far, SPEED.wave!, p.el, ws, p.R / 2000)); }
    });
    if (p.kind) {
      const launch = p.T + p.R * 0.5, tgts = p.oneShot ? [p.center] : p.hits;
      tgts.forEach((h: number[], i: number) => at(launch + (p.fanned ? i * 30 : 0), () => { const e = A.P(p.emit, p.rA), d = Math.hypot(h[0]! - e[0], h[1]! - e[1]);
        fx.projs.push(new Proj(fx, p.kind, p.el, e, h, (p.tc[p.oneShot ? 0 : i] - launch - (p.fanned ? i * 30 : 0)) / 1000, { big: p.shown === 'blast', arcH: p.kind === 'bomb' ? d * 0.35 : p.kind === 'arrow' ? d * 0.06 : 0 })); }));
    }
    const dir = A.f;
    if (p.n > 1) at(Math.min(...p.tc), () => { this.impact(p.center, null, 1 + 0.45 * (p.n - 1), dir); if (p.kind === 'bomb') sc.sound('bomb'); });
    // D-1103 point 1048: the boss's killing blow: slow motion from the release into the hit, then the finisher freezes on the impact
    const bossAt = p.Ts.findIndex((u: Actor, i: number) => u.boss && u.side !== 'squad' && p.cfg.hits[i]?.kill);
    if (bossAt >= 0) at(p.T, () => { sc.slow = Math.max(sc.slow, (p.tc[bossAt] - p.T) / 350 + 0.05); });
    p.Ts.forEach((u: Actor, i: number) => at(p.tc[i], () => this.hitTarget(u, i, dir)));
    at(p.endHold, () => this.afterHold());
  }
  lightning(from: number[], to: number[]): void {
    this.sc.fx.zigs.push({ x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.07, age: 0, w: 4, jit: 16 }, { x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.07, age: -0.11, w: 4, jit: 16 }, { x0: from[0], y0: from[1], x1: to[0], y1: to[1], life: 0.35, age: -0.18, w: 1.5, jit: 5 });
  }
  outOf(i: number): Outcome { return this.p.cfg.hits[i]?.outcome ?? this.p.cfg.outcome; }
  impact(at: number[], u: Actor | null, scale: number, dir: number, out: Outcome = this.p.cfg.outcome): void {
    const p = this.p, o = OUT[out], fx: FX = this.sc.fx, ws = WSCALE[p.cfg.weight as Weight];
    if (out === 'miss') return;
    if (out === 'immune') { fx.ring(at[0]!, at[1]!, 4, 22, 0.25, '#9aa0aa', 2); for (let i = 0; i < 4; i++) fx.p({ kind: 'spark', x: at[0], y: at[1], vx: -dir * rnd(120, 260), vy: rnd(-160, -40), g: 400, life: 0.2, color: '#9aa0aa', size: 1.6 }); return; }
    let x = at[0]!; let y = at[1]!; const s = o.scale * scale * ws;
    if (out === 'blocked' && u) { const c = u.P(u.fr().points.chest); x = c[0] - u.f * u.figH() * 0.55 * 0.72; y = c[1]; }
    if (out === 'ethereal') { fx.ring(x, y, 6, 60 * scale, 0.45, '#cfe6ff', 2, 1.3); x += dir * 30; }
    fx.burst(p.el, x, y, s, { grey: o.grey, dir, unit: u });
    if (out === 'weak') fx.ring(x, y, 10, 80 * s / 1.8, 0.4, '#ffd24a', 3);
    fx.linger(p.el, x, y, this.sc.gy, u, s);
  }
  hitTarget(u: Actor, i: number, dir: number): void {
    const p = this.p, sc = this.sc, fx: FX = sc.fx, ws = WSCALE[p.cfg.weight as Weight], h = p.hits[i], out = this.outOf(i), o = OUT[out], hit: Hit = p.cfg.hits[i] ?? { target: u.id };
    sc.cue('hit', { target: u.id, actor: p.A.id, key: p.cfg.key, index: i, outcome: out, kill: !!hit.kill, dmg: hit.dmg });
    if (out === 'miss') { u.kb = -8; fx.text(u.x, u.P(u.fr('idle').points.head, 'idle')[1] - 0.12 * u.figH(), '', '#fff', 24, 'MISS', '#c0c4cc'); sc.sound('miss'); return; }
    if (PUSH[p.tier as Tier]) u.punch = Math.max(u.punch, PUSH[p.tier as Tier]); // point 316: the defender too
    u.jolt = Math.max(u.jolt, SHAKE[p.tier as Tier]); // point 322: the hit unit shakes, never the whole world
    u.force = 'hurt'; u.flash = out === 'crit' ? 1.6 : out === 'immune' ? 0.4 : 1; u.kb = { small: 6, medium: 11, big: 16 }[p.tier as Tier] * ws;
    if (p.n === 1) this.impact(h, u, 1, dir, out);
    if (out === 'blocked') u.crack = 1;
    if (out !== 'immune' && out !== 'blocked' && out !== 'ethereal') fx.debris(u.S.material, h[0], h[1], (o.scale || 0.5) * ws, dir, u.S.body);
    const head = u.P(u.fr('hurt').points.head, 'hurt')[1] - 0.12 * u.figH();
    const dmg = hit.dmg;
    fx.text(u.x, head, out === 'immune' || dmg === undefined ? '' : String(dmg), out === 'crit' ? '#fff3b0' : out === 'resist' ? '#c0c4cc' : '#ffffff', out === 'crit' ? 44 : out === 'weak' ? 38 : 30, o.tag ?? null, o.tagCol ?? null);
    if (hit.hp !== undefined && u.bars) u.bars.hp = hit.hp;
    if (out !== 'immune') this.land(u, i, out, !!hit.kill);
    if (out === 'crit') sc.sound('crit');
    if (hit.kill && u.boss && u.side !== 'squad') sc.finish?.(u.id, p.A.id, h); // point 1048: frozen on the impact: the boss in its hurt pose, the merc mid-attack
    if (i === 0) { sc.stop = Math.max(sc.stop, STOP[p.tier as Tier]); p.A.jolt = Math.max(p.A.jolt, SHAKE[p.tier as Tier]); if (PUSH[p.tier as Tier]) p.A.punch = Math.max(p.A.punch, PUSH[p.tier as Tier]); if (out === 'crit') sc.whiteA = 0.45; } // D-1103 point 316: the attacker and the hit unit punch in size, never the whole world
    const ap = p.cfg.applies; if (!ap || ap === 'none' || out === 'immune' || out === 'blocked' || hit.kill) return;
    const c = u.P(u.fr('hurt').points.chest, 'hurt'), fh = u.figH();
    if (ap === 'dot') { const [type] = DOT_TYPE[p.el as Element]; if (p.el === 'Physical') fx.debris('flesh', c[0], c[1], 1.4, dir); else fx.burst(p.el, c[0], c[1], 0.45, { unit: u, dir }); if (type === 'embers') for (let k = 0; k < 6; k++) fx.p({ kind: 'glowp', x: c[0] + rnd(-15, 15), y: c[1] + rnd(-20, 20), vx: 0, vy: -50, life: 0.5, color: EL.Fire, size: 10 }); sc.sound('debuff-poison'); }
    if (ap === 'stun') { fx.ring(c[0], c[1], 10, fh * 0.6, 0.4, '#ffffff', 4); sc.sound('debuff-stun'); }
    if (ap === 'weaken') { u.wash = 0; sc.sound('debuff-weaken'); }
    if (ap === 'mark') { u.markStamp = 0; sc.sound('debuff-mark'); }
  }
  /** A blow landing: the weapon, then the body it meets, louder with the blow; a heavy one draws the struck enemy's voice. A blow at
   *  everyone lands once. A merc's own voice is the owner's (the 'hit' cue). */
  private land(u: Actor, i: number, out: Outcome, kill: boolean): void {
    if (this.landed) return; this.landed = true;
    const p = this.p, sc = this.sc, k = p.tier === 'big' ? 1 : p.tier === 'medium' ? 0.85 : 0.7, spell = p.castish || !(this.touch || p.kind || p.del === 'instant');
    if (p.kind !== 'bomb' || p.n === 1) sc.sound(spell ? `land-spell-${(p.el as string).toLowerCase()}` : `land-${this.weapon}`, k, spell ? undefined : lowBy(p.A.S.cm));
    sc.sound(out === 'blocked' ? 'hit-metal' : `body-${bodyOf(u.S.sound, u.S.material)}`, k, lowBy(u.S.cm));
    if (p.tier === 'big' && !kill) this.cry(u, i, 1);
  }
  private cry(u: Actor, i: number, rate: number): void {
    const v = u.S.sound?.voice; if (u.side === 'squad' || !v) return;
    if (v === 'man' || v === 'woman') this.sc.cue('person-speak', { seed: `${u.S.base}:${u.id}`, sex: v, voice: 'hurt' });
    else this.sc.sound(`voice-${v}-hurt`, i ? 0.7 : 1, lowBy(u.S.cm) * rate);
  }
  afterHold(): void {
    if (this.held) return; this.held = true;
    const p = this.p, A: Actor = p.A, sc = this.sc;
    A.force = null;
    p.Ts.forEach((u: Actor, i: number) => {
      u.force = null; u.bubble = 0;
      const hit: Hit = p.cfg.hits[i] ?? { target: u.id }, out = this.outOf(i);
      if (hit.kill) { // the death cue: a burst by material, then the corpse (a downed merc lies hurt) with a pool or a scorch
        const c = u.P(u.fr('hurt').points.chest, 'hurt'); sc.fx.debris(u.S.material, c[0], c[1], 1, A.f, u.S.body, true);
        if (u.S.material === 'bone' || u.S.material === 'stone') for (let k = 0; k < 8; k++) sc.fx.p({ kind: 'smoke', add: false, x: c[0] + rnd(-30, 30), y: sc.gy - rnd(0, 30), vx: rnd(-40, 40), vy: rnd(-30, -5), drag: 1.5, life: rnd(0.8, 1.3), color: '#b8ada0', size: rnd(10, 16), a: 0.35, grow: 1.4 });
        u.force = u.has('corpse') ? 'corpse' : 'hurt'; u.dead = true; u.st = { ...u.st, dot: null, stun: false, weak: false, mark: false, aura: null, ring: null };
        const pool = p.el === 'Fire' ? '#1a0d06' : ({ flesh: '#5a0a0e', bone: '#6a6050', stone: '#3a3632', plant: '#8a9a30', slime: u.S.body, spirit: '#1c2a36' } as Record<string, string>)[u.S.material] ?? '#5a0a0e';
        sc.fx.decal(u.x, sc.gy, u.figH() * 0.45, pool, 0.75, 600); // the fallen stay where they fell; the walk clears them
        if (u.side === 'squad') sc.sound('merc-downed');
        else { if (u.boss || !u.S.sound?.voice) sc.sound(u.boss ? 'boss-death' : 'kill'); this.cry(u, i, 0.86); sc.sound(`body-${bodyOf(u.S.sound, u.S.material)}`, 0.8, lowBy(u.S.cm) * 0.9); }
        if (p.tier === 'big') sc.slow = 0.5; // slow motion on the kill (point 183)
        sc.cue('kill', { target: u.id, actor: p.A.id, key: p.cfg.key });
        return;
      }
      const ap = p.cfg.applies; if (out === 'immune' || out === 'blocked' || out === 'miss' || !ap || ap === 'none') return;
      if (ap === 'dot') { u.st.dot = p.el; u.tick = 0; }
      if (ap === 'stun') u.st.stun = true;
      if (ap === 'weaken') u.st.weak = true;
      if (ap === 'mark') u.st.mark = true;
    });
  }
  step(dtms: number): void {
    this.t += dtms; const p = this.p, A: Actor = p.A, t = this.t;
    while (this.ev.length && this.ev[0]!.t <= t) this.ev.shift()!.fn();
    if (t < p.T) A.force = p.rW; else if (t < p.endHold) A.force = p.rA;
    const L = p.L;
    if (!L) A.lunge = 0;
    else if (t < p.T) A.lunge = L * 0.2 * easeIn(t / p.T);
    else if (t < p.T + p.R * 0.4) A.lunge = lerp(0.2 * L, L, easeOut((t - p.T) / (p.R * 0.4)));
    else if (t < p.endHold) A.lunge = L;
    else A.lunge = L * (1 - easeIO(clamp((t - p.endHold) / 280, 0, 1)));
    for (const u of p.Ts as Actor[]) {
      if (u.kb) u.kb = Math.abs(u.kb) < 0.2 ? 0 : u.kb * (1 - Math.min(1, dtms / 250));
      if (u.wash >= 0 && u.wash < 1) u.wash += dtms / 450;
      if (u.markStamp !== undefined && u.markStamp < 1) u.markStamp += dtms / 300;
    }
    if (t > p.total) this.done = true;
  }
  /** the cast circle under a caster during the telegraph */
  drawUnder(c: CanvasRenderingContext2D): void {
    const p = this.p, A: Actor = p.A, t = this.t; if (!p.cast || t > p.T + p.rel) return;
    const g = A.P(A.fr().points.ground), a = clamp(t / p.T, 0, 1) * (t > p.T ? 1 - (t - p.T) / p.rel : 1), r = A.figH() * 0.42, el = p.el as Element;
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(g[0], g[1]); c.scale(1, 0.22); c.rotate(t / 300);
    c.strokeStyle = rgba(el === 'Storm' ? '#4a6cf0' : EL[el], 0.8 * a); c.lineWidth = 4; c.setLineDash([18, 10]); c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.setLineDash([]);
    c.strokeStyle = rgba(RIM[el], 0.5 * a); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r * 0.75, 0, 7); c.stroke(); c.restore();
  }
  /** the telegraph: the item charges at its end in the element's colour (a breath drawn in for a stream) */
  draw(c: CanvasRenderingContext2D): void {
    const p = this.p, A: Actor = p.A, t = this.t, el = p.el as Element;
    if (t < p.T + 40) {
      const FW = A.fr(p.rW), itW = FW.items.find((i) => i.shape === p.shape) || null, e = itemEnd(itW) || (p.del === 'stream' ? FW.points.mouth : null) || itemEnd(p.item);
      if (e) { const q = A.P(e, p.rW), k = clamp(t / p.T, 0, 1), r = A.figH() * 0.09 * WSCALE[p.cfg.weight as Weight] * easeIn(k);
        c.save(); c.globalCompositeOperation = 'lighter'; glowAt(c, q[0], q[1], r * 2, el === 'Storm' ? '#4a6cf0' : EL[el], 0.7 * k); glowAt(c, q[0], q[1], r * 0.8, RIM[el], 0.8 * k); c.restore();
        if (p.del === 'stream' && Math.random() < 0.6) { const a = rnd(0, 6.283), d = A.figH() * 0.3; this.sc.fx.p({ kind: 'dot', x: q[0] + Math.cos(a) * d, y: q[1] + Math.sin(a) * d, vx: -Math.cos(a) * d * 4, vy: -Math.sin(a) * d * 4, life: 0.22, color: RIM[el], size: 1.4 }); } }
    }
  }
  /** Skip (point 254: Skip plays none): the end state at once */
  finish(): void {
    this.ev.length = 0;
    (this.p.Ts as Actor[]).forEach((u, i) => { const h: Hit | undefined = this.p.cfg.hits[i]; if (h?.hp !== undefined && u.bars) u.bars.hp = h.hp; u.kb = 0; u.flash = 0; });
    if (!this.held) this.afterHold();
    this.p.A.force = null; this.p.A.lunge = 0; this.done = true;
  }
}
