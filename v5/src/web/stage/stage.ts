// THE STAGE (D-1115): one canvas that the quest player, the board and the base draw on. Plain TypeScript and canvas 2D, no React (the
// wrapper is Stage.tsx). Inputs are data: a LOCATION and its rooms (engine locations.json), the hour and the weather (Quest.place), the
// actors (merc and foe sheets with their effects reads) and a timeline of beats (StageBeat) that the quest player builds from the
// sim's events. It draws E-0398's room stage (sky by hour, weather by cover, curios with their aura and states, room particles, the
// walk) with E-0399's unit effects (sheets and fx reads, the six-phase fight beat, sweep bands, casts by form, bursts, shadows, auras,
// states, work impacts) through the one particle system (particles.js). Stand-in looks (D-1103 point 236).
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Location } from '../../engine';
import { Actor, loadSheet, type SheetRef, type Status } from './actor';
import { curioSrc, particlesOf, roomSrc } from './assets';
import { FightBeat, type AttackSpec, type BeatHost } from './beat';
import { FX, clamp, easeIO, elementOf, lerp, rnd, type WorkMaterial } from './fx';
import { Particles } from './particle-system';
import { QUALITY, type Quality, type QualitySpec } from './quality';
import { CurioOnStage, FOOT, H, Land, UNIT_H, W, Weather, breathShows, cleanSources, coverLight, drawSky, lightAt, loadImage, loadJson, sunAt, underlay, weatherLook, type CurioArt, type RoomArt, type RoomUnder } from './room';
import { groundOf } from '../audio/labels';
import { ambOf, detailOf, openBed, wxOf, stepSound, type SoundCue, type SoundHook, type SoundName } from './sound';

/** E-0399's world scale: px per cm in world px (a 180 cm unit is 153 world px tall); the stage maps world px onto the room's px by Z. */
const PXCM = 0.85, Z = UNIT_H / (180 * PXCM), WW = W / Z, GY = FOOT / Z;
/** D-1103 point 1046: the boss finisher's timing in real seconds: the freeze frame, the slow motion after it, the whole. */
const FIN = { freeze: 1.1, slow: 1.4, total: 2.9 };
// D-1103 point 1303 (the designer: "in quests mercs should be spaced a bit wider, thres still space to the left"): 0.14 apart (was 0.11),
// closer only when more than three stand on the squad's side, so the last keeps clear of the left edge
const SQUAD_X = (i: number, n = 3): number => WW * (0.37 - i * Math.min(0.14, 0.28 / Math.max(1, n - 1))), FOE_X = (i: number): number => WW * (0.62 + i * 0.13);

export interface ActorSpec { id: string; side: 'squad' | 'foe'; sheet: SheetRef; slot?: number; at?: number; facing?: 1 | -1; hp?: number; max?: number; boss?: boolean; status?: Partial<Status> }
/** A timeline beat. The quest player builds a list of these from the sim's events and hands it to `play`. */
export type StageBeat =
  | { t: 'room'; room: string }                                         // cut to a room (the first one)
  | { t: 'walk'; room: string; setup?: StageBeat[] }                    // the squad walks off the right, the next room, in from the left (point 201);
  // setup: the room's contents (its foes standing, its curio) placed at the cut, so the squad walks in to them (D-1103 point 306)
  | { t: 'spawn'; actors: ActorSpec[]; enter?: 'stand' | 'walk' }       // units appear (foes walk in from the right with enter 'walk')
  | { t: 'remove'; ids?: string[]; fade?: number }                     // units leave (default: every foe); fade: over that many ms (D-1116)
  // the room's curio (slug of the LOCATION's curio), or none; naming the curio already on stage moves it to x / scale over `move` ms and
  // opens it with state 'open' (D-1116: the boss's hoard comes forward and opens)
  // add: a reward curio beside the room's own (D-1103 point 742: one curio a reward kind at the quest's end); naming it again moves or opens it
  | { t: 'curio'; curio: string | null; state?: 'closed' | 'open'; x?: number; scale?: number; move?: number; add?: boolean }
  | { t: 'check'; actor: string; pass: boolean; impact?: WorkMaterial | 'none'; word?: string; act?: string; thing?: string } // the checker steps up, works, the curio opens or holds
  | ({ t: 'attack' } & AttackSpec)                                      // one fight action (beat.ts)
  | { t: 'status'; actor: string; set: Partial<Status>; hp?: number; dead?: boolean; shield?: number; ready?: number | null; cd?: number } // dead false: stands again (a downed merc at the next node, D-1116)
  | { t: 'say'; actor: string; text: string; ms?: number; wait?: boolean; voice?: string } // voice: the face sound the owner plays with it (D-1103 point 954)
  | { t: 'item'; actor: string; look: 'heal' | 'rise' | 'buff' | 'ward' | 'bomb'; el?: string } // D-1119: a battle item takes effect on its carrier
  | { t: 'hour'; hour: number; ms?: number }                            // the light shifts (gently, room to room: point 289)
  | { t: 'weather'; weather: string }
  | { t: 'wait'; ms: number }
  | { t: 'time'; at: number; reset?: boolean } // D-1103 point 787: the fight clock moves on to this fight second (reset: a fight starts)
  ;
/** A room the stage shows that is not one of its LOCATION's (D-1103 point 887: a hold room, for a raid fought at home), by slug: its picture
 *  (relative, like the rest of the art), the picture shown when that one is missing, its name and cover, its particle read (a json of reads
 *  by key: img/hold/particles.json) and its footstep. */
export interface RoomSpec { src: string; fallback?: string; name: string; cover: string; particles?: { url: string; key: string }; step?: SoundName; under?: RoomUnder } // under: what its own picture (never the fallback) stands over
/** One fetch a particle file for the session (img/hold/particles.json holds every hold room's reads). */
const sharedJson = new Map<string, Promise<any>>();
const jsonOnce = (src: string): Promise<any> => { let p = sharedJson.get(src); if (!p) { p = loadJson(src); sharedJson.set(src, p); } return p; };
export interface StageOptions { quality?: Quality; onSound?: SoundHook; onCue?: (name: string, data: any) => void; assetBase?: string; hud?: boolean }
export interface StageStats { fps: number; frameMs: number; drawMs: number; parts: number }

/** A curio act that is speech, by the merc's own voice; and the acts too long to repeat at each stroke. */
const SPOKEN: Record<string, string> = { talk: 'base', threaten: 'angry' }, LONG = new Set(['heave', 'pour', 'burn', 'read', 'magic', 'pray', 'music', 'shoot']);

interface Runner { ready?: Promise<unknown>; done: boolean; step(dt: number): void; finish(): void }

export class Stage implements BeatHost {
  readonly cv: HTMLCanvasElement; readonly ctx: CanvasRenderingContext2D;
  quality: Quality; q: QualitySpec; fx: FX; gy = GY;
  // the camera and the clock (BeatHost)
  clock = 0; clockTo = 0; stop = 0; shakeA = 0; push: BeatHost['push'] = null; whiteA = 0; slow = 0; speed = 1; paused = false;
  /** D-1103 point 1046 (the designer: "when you kill the boss should be animated more dramatically" / "eh big freeze frame, darken the
   *  background, add outer border, etc"): the boss finisher's clock in real seconds (null: none). */
  private fin: { t: number; at: number[] | null } | null = null;
  /** The boss finisher: a long freeze frame with a white flash and a shake, then slow motion; the background darkens behind the units, a
   *  gold border frames the screen and the banner reads BOSS DEFEATED, all fading out at its end. */
  finish(target: string, _actor: string, at?: number[]): void { // D-1103 point 1048: called on the killing blow's impact, the camera on it
    this.fin = { t: 0, at: at ?? null };
    const u = this.actors.get(target); if (u) u.flash = Math.min(u.flash, 0.3); // the hit's white flash would hold through the freeze and wash the boss out
    this.stop = Math.max(this.stop, FIN.freeze * 1000); this.slow = Math.max(this.slow, FIN.freeze + FIN.slow);
    this.whiteA = Math.max(this.whiteA, 0.75); this.shakeA = Math.max(this.shakeA, 14);
  }
  /** The finisher's strength now, 0 to 1: up fast, held, down over its last half second. */
  private finA(): number {
    const f = this.fin; if (!f) return 0;
    return clamp(f.t / 0.12, 0, 1) * clamp((FIN.total - f.t) / 0.5, 0, 1);
  }
  hud: boolean;
  /** measuring only: read a pixel after each draw, so the frame time includes the canvas's rasterizing (off in play) */
  flush = false;
  private loc: Location | null = null; private own: Record<string, RoomSpec> | null = null; private hour = 12; private hourTo: { from: number; to: number; t: number; ms: number } | null = null; private weather = 'clear';
  private room: RoomArt | null = null; private roomOld: { art: RoomArt; land: Land; a: number } | null = null; private land = new Land(); private wx = new Weather();
  private rooms = new Map<string, Promise<RoomArt>>(); private curios = new Map<string, Promise<CurioArt>>();
  private curio: CurioOnStage | null = null;
  private extras = new Map<string, CurioOnStage>(); // D-1103 point 742: the reward curios beside the room's own
  readonly actors = new Map<string, Actor>();
  private queue: { beat: StageBeat; resolve?: () => void }[] = []; private run: Runner | null = null; private waiting = false;
  private beat: FightBeat | null = null;
  private onSound: SoundHook | null; private onCueFn: ((name: string, data: any) => void) | null; private base: string;
  private loops = new Map<string, SoundCue>();
  private raf = 0; private last = 0; private lastDraw = 0; private t = 0; private scale = 1; private ox = 0; private oy = 0; private ro: ResizeObserver | null = null;
  private stat = { frames: 0, acc: 0, draw: 0, since: 0, fps: 0, frameMs: 0, drawMs: 0 };

  constructor(canvas: HTMLCanvasElement, o: StageOptions = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d')!;
    this.quality = o.quality ?? 'medium'; this.q = QUALITY[this.quality];
    this.fx = new FX(this); this.onSound = o.onSound ?? null; this.onCueFn = o.onCue ?? null; this.base = o.assetBase ?? ''; this.hud = o.hud ?? true;
    this.wx.onThunder = () => this.sound('thunder');
    if (typeof ResizeObserver !== 'undefined') { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas); }
    this.resize();
    this.raf = requestAnimationFrame(this.frame);
  }
  destroy(): void { cancelAnimationFrame(this.raf); this.ro?.disconnect(); for (const c of this.loops.values()) this.onSound?.({ ...c, kind: 'loop-stop' }); this.loops.clear(); this.skip(); }

  // ------------------------------------------------------------------ settings and place
  setQuality(q: Quality): void { this.quality = q; this.q = QUALITY[q]; this.resize(); for (const a of this.actors.values()) { a.em = {}; a.dotEl = null; a.glowEl = null; a.breathEm = null; } if (this.room) this.room.em = null; if (this.curio) this.curio.em = {}; }
  /** The quest's place: its LOCATION (engine `questLocation(quest)`), the starting hour (0-24) and the one weather (Quest.place). `rooms`:
   *  rooms of the place's own by slug, shown instead of the LOCATION's (D-1103 point 887: a raid at home, in the hold's rooms); its curios
   *  stay the LOCATION's, and with them the LOCATION's ambience is not played (the fort is not out there). */
  setPlace(p: { location: Location; hour?: number; weather?: string; rooms?: Record<string, RoomSpec> }): void {
    this.loc = p.location; this.own = p.rooms && Object.keys(p.rooms).length ? p.rooms : null; if (p.hour !== undefined) this.hour = p.hour; if (p.weather !== undefined) this.weather = p.weather;
    this.syncLoops();
  }
  setHour(hour: number, ms = 0): void { if (ms > 0) this.hourTo = { from: this.hour, to: hour, t: 0, ms }; else { this.hour = hour; this.hourTo = null; } }
  setWeather(weather: string): void { this.weather = weather; this.syncLoops(); }
  getHour(): number { return this.hour; }
  getWeather(): string { return this.weather; }
  get roomSlug(): string | null { return this.room?.slug ?? null; }
  get cover(): string { return this.room?.cover ?? 'outdoor'; }
  /** Frames a second and the stage's own time per frame (step + draw, in ms), averaged over the last second. */
  stats(): StageStats { return { fps: this.stat.fps, frameMs: this.stat.frameMs, drawMs: this.stat.drawMs, parts: this.fx.parts.length }; }

  // ------------------------------------------------------------------ assets
  loadRoom(slug: string): Promise<RoomArt> {
    const loc = this.loc; if (!loc) return Promise.reject(new Error('setPlace first'));
    const own = this.own?.[slug];
    if (own) { // D-1103 point 887: a room of the place's own (a hold room), its fallback picture when its own is missing
      const key = `own:${slug}:${own.src}:${own.under ? JSON.stringify(own.under) : ''}`, hit = this.rooms.get(key); if (hit) return hit;
      const img = loadImage(this.base + own.src).then((im) => (!im ? (own.fallback ? loadImage(this.base + own.fallback) : null) : own.under ? underlay(im, own.under, this.base) : im));
      const parts = own.particles ? jsonOnce(this.base + own.particles.url).then((j) => ({ sources: j?.[own.particles!.key] })) : Promise.resolve(null);
      const p = Promise.all([img, parts]).then(([im, j]) => ({ slug, name: own.name, cover: own.cover, img: im, sources: cleanSources(j), em: null }));
      this.rooms.set(key, p); return p;
    }
    const key = `${loc.dir}/${slug}`, hit = this.rooms.get(key); if (hit) return hit;
    const meta = loc.rooms.find((r) => r.slug === slug), src = roomSrc(loc, slug, this.base);
    const p = Promise.all([loadImage(src), loadJson(particlesOf(src))]).then(([img, j]) => ({ slug, name: meta?.name ?? slug, cover: meta?.cover ?? 'outdoor', img, sources: cleanSources(j), em: null }));
    this.rooms.set(key, p); return p;
  }
  loadCurio(slug: string): Promise<CurioArt> {
    const loc = this.loc; if (!loc) return Promise.reject(new Error('setPlace first'));
    const key = `${loc.dir}/${slug}`, hit = this.curios.get(key); if (hit) return hit;
    const meta = loc.curios.find((c) => c.slug === slug), cs = curioSrc(loc, slug, 'closed', this.base), os = curioSrc(loc, slug, 'open', this.base);
    const p = Promise.all([loadImage(cs), loadImage(os), loadJson(particlesOf(cs)), loadJson(particlesOf(os))]).then(([ci, oi, cj, oj]) =>
      ({ slug, name: meta?.name ?? slug, size: meta?.size ?? 'medium', form: meta?.form ?? 'object', img: { closed: ci, open: oi }, sources: { closed: cleanSources(cj), open: cleanSources(oj) } }));
    this.curios.set(key, p); return p;
  }
  /** Loads ahead (a quest's rooms, curios and sheets), so the beats never wait on the network. */
  preload(o: { rooms?: string[]; curios?: string[]; sheets?: SheetRef[] }): Promise<void> {
    return Promise.all([...(o.rooms ?? []).map((r) => this.loadRoom(r)), ...(o.curios ?? []).map((c) => this.loadCurio(c)), ...(o.sheets ?? []).map((s) => loadSheet(s))]).then(() => undefined);
  }

  // ------------------------------------------------------------------ the timeline
  /** Queues beats; resolves when the last one has played (or was skipped). */
  play(beats: StageBeat[]): Promise<void> {
    if (!beats.length) return Promise.resolve();
    return new Promise((resolve) => { beats.forEach((beat, i) => this.queue.push({ beat, resolve: i === beats.length - 1 ? resolve : undefined })); });
  }
  /** Skip (point 254: "Skip plays none"): every queued beat jumps to its end state at once. */
  skip(): void {
    if (this.run) { this.run.finish(); this.run = null; }
    // the beat that was playing resolves too: a play() awaiting it (the quest player's batch) would otherwise hang (Skip stuck at the start)
    const cur = this.current; this.current = null; this.waiting = false; cur?.resolve?.();
    this.beat = null;
    while (this.queue.length) { const q = this.queue.shift()!; const r = this.runner(q.beat); r.finish(); q.resolve?.(); }
    this.fx.clear();
  }
  /** D-1103 point 1210 (the designer: "in quest, clicking the screen on non cobat scene should allow players to "skip""): ends the beat
   *  playing now, at once in its end state (a line closes, a walk or a check jumps to its end), and only that one: the next starts on
   *  the next frame. Never a fight action, never a beat still loading its art, never while paused. True when it ended one. */
  skipOne(): boolean {
    const r = this.run, cur = this.current;
    if (!r || !cur || r.done || this.waiting || this.paused || cur.beat.t === 'attack') return false;
    r.finish(); this.run = null; this.current = null; cur.resolve?.();
    return true;
  }
  /** When the beat playing now started (performance.now() ms): the quest player's click guard reads it (point 1210). */
  beatAt = 0;
  get busy(): boolean { return !!this.run || this.queue.length > 0; }
  private current: { beat: StageBeat; resolve?: () => void } | null = null;
  private advance(dt: number): void {
    if (this.waiting) return;
    if (!this.run) {
      const next = this.queue.shift(); if (!next) return;
      this.current = next; this.run = this.runner(next.beat); this.beatAt = performance.now();
      if (this.run.ready) { this.waiting = true; this.run.ready.then(() => { this.waiting = false; }, () => { this.waiting = false; }); return; }
    }
    this.run.step(dt);
    if (this.run.done) { this.run = null; this.current?.resolve?.(); this.current = null; }
  }
  private runner(b: StageBeat): Runner {
    const done = (fn: () => void, ready?: Promise<unknown>): Runner => { const r: Runner = { done: false, ready, step: () => { fn(); r.done = true; }, finish: () => { fn(); r.done = true; } }; return r; };
    switch (b.t) {
      case 'room': { const p = this.loadRoom(b.room); let art: RoomArt | null = null; p.then((a) => { art = a; }, () => {});
        return done(() => { if (art) this.setRoom(art, false); else void p.then((a) => this.setRoom(a, false)); }, p); }
      case 'walk': return this.walkRunner(b.room, b.setup ?? []);
      case 'spawn': return this.spawnRunner(b.actors, b.enter ?? 'stand');
      case 'remove': return this.removeRunner(b.ids, b.fade ?? 0);
      case 'curio': { if (!b.curio) return done(() => { this.curio = null; this.extras.clear(); });
        if (this.curio && this.curio.art.slug === b.curio) return this.curioRunner(this.curio, b);
        const ex = this.extras.get(b.curio); if (ex) return this.curioRunner(ex, b);
        if (b.add) { const slug = b.curio, p = this.loadCurio(slug); let art: CurioArt | null = null; p.then((a) => { art = a; }, () => {});
          return done(() => { const set = (a: CurioArt): void => { const cu = new CurioOnStage(a, W * (b.x ?? 0.85), b.scale ?? 1); if (b.state === 'open') { cu.state = 'open'; cu.aura = false; } this.extras.set(slug, cu); }; if (art) set(art); else void p.then(set); }, p); }
        const p = this.loadCurio(b.curio); let art: CurioArt | null = null; p.then((a) => { art = a; }, () => {});
        return done(() => { const set = (a: CurioArt): void => { this.curio = new CurioOnStage(a, W * (b.x ?? 0.78), b.scale ?? 1); if (b.state === 'open') { this.curio.state = 'open'; this.curio.aura = false; } }; if (art) set(art); else void p.then(set); }, p); }
      case 'check': return this.checkRunner(b);
      case 'attack': return this.attackRunner(b);
      case 'status': return done(() => { const a = this.actors.get(b.actor); if (!a) return; Object.assign(a.st, b.set); if (b.set.dot !== undefined && b.set.dot) a.st.dot = elementOf(b.set.dot); if (b.set.glow) a.st.glow = elementOf(b.set.glow); if (b.hp !== undefined && a.bars) a.bars.hp = b.hp; if (b.shield !== undefined && a.bars) a.bars.shield = b.shield; if (b.ready !== undefined && a.bars) a.bars.ready = b.ready ?? undefined; if (b.cd !== undefined && a.bars) a.bars.cd = b.cd; if (b.dead) { a.dead = true; a.force = a.has('corpse') ? 'corpse' : 'hurt'; } else if (b.dead === false && a.dead) { a.dead = false; a.force = null; a.alpha = 1; } });
      case 'say': { const a = this.actors.get(b.actor), ms = b.ms ?? 1800; if (a) { a.say = { text: b.text, age: 0, life: ms / 1000 }; this.cue('say', { actor: b.actor, voice: b.voice }); }
        if (!b.wait) return done(() => {});
        let t = 0; const r: Runner = { done: false, step: (dt) => { t += dt * 1000; if (t >= ms) r.done = true; }, finish: () => { if (a) a.say = null; r.done = true; } }; return r; }
      case 'item': return done(() => { const a = this.actors.get(b.actor); if (!a) return; const F = a.fr(), c = a.P(F.points.chest), g = a.P(F.points.ground); this.fx.boon(b.look, c[0], c[1], g[1], a.figH(), elementOf(b.el)); });
      case 'hour': return done(() => this.setHour(b.hour, b.ms ?? 1500));
      case 'weather': return done(() => this.setWeather(b.weather));
      case 'time': return done(() => { if (b.reset) this.clock = this.clockTo = b.at; else this.clockTo = Math.max(this.clockTo, b.at); });
      case 'wait': { let t = 0; const r: Runner = { done: false, step: (dt) => { t += dt * 1000; if (t >= b.ms) r.done = true; }, finish: () => { r.done = true; } }; return r; }
    }
  }
  private removeRunner(ids: string[] | undefined, fade: number): Runner {
    const list = (): string[] => [...this.actors].filter(([id, a]) => (ids ? ids.includes(id) : a.side === 'foe')).map(([id]) => id);
    const gone = list(), drop = (): void => { for (const id of gone) this.actors.delete(id); };
    let t = 0;
    const r: Runner = { done: false,
      step: (dt) => { t += dt * 1000; const k = fade > 0 ? clamp(1 - t / fade, 0, 1) : 0; for (const id of gone) { const a = this.actors.get(id); if (a) a.alpha = k; } if (k <= 0) { drop(); r.done = true; } },
      finish: () => { drop(); r.done = true; } };
    return r;
  }
  private curioRunner(cu: CurioOnStage, b: Extract<StageBeat, { t: 'curio' }>): Runner {
    const x0 = cu.cx, s0 = cu.scale, x1 = b.x !== undefined ? W * b.x : x0, s1 = b.scale ?? s0, ms = b.move ?? 0;
    let t = 0;
    const end = (): void => { cu.cx = x1; cu.scale = s1; if (b.state === 'open' && cu.state !== 'open') cu.open(); else if (b.state === 'closed' && cu.state === 'open') { cu.state = 'closed'; cu.aura = true; } };
    const r: Runner = { done: false,
      step: (dt) => { t += dt * 1000; const k = ms > 0 ? easeIO(clamp(t / ms, 0, 1)) : 1; cu.cx = lerp(x0, x1, k); cu.scale = lerp(s0, s1, k); if (k >= 1) { end(); r.done = true; } },
      finish: () => { end(); cu.openT = 1; cu.flashT = 0; r.done = true; } };
    return r;
  }
  private setRoom(art: RoomArt, fade: boolean): void {
    if (fade && this.room?.img) this.roomOld = { art: this.room, land: this.land, a: 1 };
    this.room = art; this.land = new Land(); this.curio = null; this.extras.clear();
    for (const [id, a] of this.actors) if (a.side === 'foe') this.actors.delete(id); // the walk scrolls the fallen away
    this.fx.decals.length = 0;
    this.syncLoops();
  }
  private squad(): Actor[] { return [...this.actors.values()].filter((a) => a.side === 'squad' && !a.dead); }
  private slotX(a: Actor): number { if (a.at !== undefined) return WW * a.at; const list = [...this.actors.values()].filter((u) => u.side === a.side), i = list.indexOf(a); return a.side === 'squad' ? SQUAD_X(a.slot ?? i, list.length) : FOE_X(a.slot ?? i); }
  private walkTo(a: Actor, to: number, ms: number): (dt: number) => boolean { // returns a stepper: true when arrived
    const from = a.x; let t = 0; a.loop = a.has('walk') ? { roles: ['walk', 'walk-b'], ms: 190 } : { roles: ['idle', 'idle-b'], ms: 260 };
    a.f = to >= from ? (a.side === 'squad' ? 1 : 1) : -1;
    return (dt) => { t += dt * 1000; const k = clamp(t / ms, 0, 1); a.x = lerp(from, to, k); if (k >= 1) { a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; a.f = a.facing ?? (a.side === 'squad' ? 1 : -1); return true; } return false; };
  }
  private stepHook = (u: Actor, role: string): void => { // footsteps with dust and sound by ground (point 232)
    if (!role.startsWith('walk')) return;
    const g = u.P(u.fr().points.ground), loc = this.loc; this.fx.puff(g[0], g[1], u.f);
    const own = this.room ? this.own?.[this.room.slug]?.step : undefined; // a hold room's own footstep (D-1103 point 887)
    if (own) this.sound(own, 0.5); else if (loc) this.sound(stepSound(loc.type, this.cover, this.weather, groundOf(loc.dir, this.room?.slug ?? '')), 0.5);
  };
  private walkRunner(slug: string, setup: StageBeat[]): Runner {
    const p = this.loadRoom(slug); let art: RoomArt | null = null; p.then((a) => { art = a; }, () => {});
    const subs = setup.map((b) => this.runner(b)); let placed = false; // point 306: foes are already in the room, never walk in
    const place = (): void => { if (placed) return; placed = true; for (const s of subs) s.finish(); };
    const sq = this.squad(); let phase = 0, steppers: ((dt: number) => boolean)[] = [], t = 0;
    const startOut = (): void => { steppers = sq.map((a, i) => this.walkTo(a, WW + 90 + (sq.length - 1 - i) * 70, 1100)); };
    const swap = (): void => { if (art) this.setRoom(art, true); place(); sq.forEach((a, i) => { a.x = -90 - i * 70; }); this.sound('rustle', 0.4); };
    const startIn = (): void => { steppers = sq.map((a) => this.walkTo(a, this.slotX(a), 1300)); };
    const r: Runner = { done: false, ready: Promise.all([p, ...subs.map((s) => s.ready)]),
      step: (dt) => {
        if (phase === 0) { startOut(); phase = 1; }
        if (phase === 1) { if (steppers.map((s) => s(dt)).every(Boolean) || !sq.length) { swap(); phase = 2; t = 0; } return; }
        if (phase === 2) { t += dt; if (t > 0.25) { startIn(); phase = 3; } return; }
        if (phase === 3 && steppers.map((s) => s(dt)).every(Boolean)) r.done = true;
      },
      finish: () => { if (phase < 2) { if (art) { this.setRoom(art, false); place(); } else void p.then((a) => { this.setRoom(a, false); place(); }); } this.roomOld = null; for (const a of sq) { a.x = this.slotX(a); a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; a.f = 1; } r.done = true; } };
    return r;
  }
  private spawnRunner(specs: ActorSpec[], enter: 'stand' | 'walk'): Runner {
    const sheets = Promise.all(specs.map((s) => loadSheet(s.sheet).catch(() => null)));
    let made: Actor[] = [], steppers: ((dt: number) => boolean)[] = [], started = false;
    const make = (loaded: (Awaited<ReturnType<typeof loadSheet>> | null)[]): void => {
      made = [];
      specs.forEach((s, i) => { const sh = loaded[i]; if (!sh) return;
        const a = new Actor(this, s.id, sh, 0, s.side === 'squad' ? 1 : -1, PXCM, s.side, !!s.boss);
        a.slot = s.slot; a.at = s.at; a.facing = s.facing; a.onFrame = this.stepHook;
        if (s.hp !== undefined || s.max !== undefined) a.bars = { hp: s.hp ?? s.max ?? 1, max: s.max ?? s.hp ?? 1 };
        if (s.status) { Object.assign(a.st, s.status); if (s.status.glow) a.st.glow = elementOf(s.status.glow); if (s.status.dot) a.st.dot = elementOf(s.status.dot); }
        this.actors.set(s.id, a); made.push(a); });
      const idx = (a: Actor): number => [...this.actors.values()].filter((u) => u.side === a.side).indexOf(a);
      for (const a of made) { a.back = idx(a); a.x = this.slotX(a); a.st.breath = breathShows(this.weather, this.cover); }
    };
    let loaded: (Awaited<ReturnType<typeof loadSheet>> | null)[] = [];
    const ready = sheets.then((l) => { loaded = l; });
    const r: Runner = { done: false, ready,
      step: (dt) => {
        if (!started) { started = true; make(loaded); if (enter === 'walk') steppers = made.map((a) => { const to = a.x; a.x = a.side === 'squad' ? -90 : WW + 90; return this.walkTo(a, to, 1000); }); }
        if (!steppers.length || steppers.map((s) => s(dt)).every(Boolean)) r.done = true;
      },
      finish: () => { if (!started) { started = true; if (loaded.length) make(loaded); else void ready.then(() => make(loaded)); } for (const a of made) { a.x = this.slotX(a); a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; a.f = a.facing ?? (a.side === 'squad' ? 1 : -1); } r.done = true; } };
    return r;
  }
  private checkRunner(b: Extract<StageBeat, { t: 'check' }>): Runner {
    const a = this.actors.get(b.actor), cu = this.curio; let phase = 0, t = 0, step: ((dt: number) => boolean) | null = null;
    if (!a) return { done: true, step: () => {}, finish: () => {} };
    const home = this.slotX(a);
    const target = (): number => { const bx = cu?.box(); return bx ? bx.x / Z - a.figH() * 0.32 : WW * 0.6; };
    let strokes = 0, answer: (() => void) | null = null;
    const person = b.thing === 'man' || b.thing === 'woman';
    // what the merc does, heard as it works: words in its own voice, a long act once, any other at each stroke (E-0616)
    const work = (): void => {
      if (!b.act || (strokes++ && (SPOKEN[b.act] || LONG.has(b.act)))) return;
      if (SPOKEN[b.act]) this.cue('check-speak', { actor: a.id, voice: SPOKEN[b.act] }); else this.sound(`act-${b.act}`);
    };
    const workHook = (u: Actor, role: string): void => {
      this.stepHook(u, role);
      if (role === 'work-b' || role === 'attack') work();
      if (role !== 'work-b' || b.impact === 'none') return;
      const F = u.fr('work-b'), it = u.mainItem(F), e = (it && (it.tip || it.head || it.emit || it.strike)) || F.points.handF || F.points.chest, q = u.P(e, 'work-b');
      this.fx.work(b.impact ?? 'wood', q[0], q[1], u.f);
    };
    const result = (): void => {
      this.cue('check-result', { actor: a.id, pass: b.pass });
      if (b.pass) { cu?.open(); a.force = a.has('celebrate') ? 'celebrate' : null; this.sound('pass'); }
      else { if (cu) cu.shake = 1; this.sound('fail'); const bx = cu?.box(); if (bx) { this.fx.puff((bx.x + bx.w / 2) / Z, FOOT / Z, -1, '#9a9a9a'); if (b.word) this.fx.text((bx.x + bx.w / 2) / Z, bx.y / Z, '', '#fff', 20, b.word, '#d8dbe2', 1.6); } }
      // then the curio's own answer: a person speaks, a thing opens or holds
      answer = (): void => {
        if (person) this.cue('person-speak', { seed: cu?.art.slug ?? '', sex: b.thing, voice: b.pass ? 'happy' : 'angry', cut: true });
        else if (b.thing) this.sound(`${b.pass ? 'open' : 'shut'}-${b.thing}`);
        else if (b.pass) this.sound(cu?.art.form === 'person' ? 'door' : 'lock-open', 0.7);
      };
    };
    const r: Runner = { done: false,
      step: (dt) => {
        t += dt;
        if (phase === 0) { step = this.walkTo(a, target(), 600); this.sound('check-step'); phase = 1; }
        if (phase === 1 && step!(dt)) { phase = 2; t = 0; a.onFrame = workHook; a.loop = a.has('work') ? { roles: ['work', 'work-b'], ms: 300 } : { roles: ['windup', 'attack'], ms: 300 }; this.cue('check-roll', { actor: a.id, pass: b.pass }); }
        if (phase === 2 && t > 1.2) { phase = 3; t = 0; a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; a.onFrame = this.stepHook; result(); }
        if (phase === 3 && t > 0.2 && answer) { answer(); answer = null; }
        if (phase === 3 && t > 0.9) { phase = 4; a.force = null; step = this.walkTo(a, home, 600); }
        if (phase === 4 && step!(dt)) r.done = true;
      },
      // a skipped check still shows its roll and result on the panel (point 1210: a click jumps it to its end); Skip all ignores the cues
      finish: () => { if (phase < 2) this.cue('check-roll', { actor: a.id, pass: b.pass }); if (phase < 3) { this.cue('check-result', { actor: a.id, pass: b.pass }); if (b.pass) cu?.open(); } a.force = null; a.onFrame = this.stepHook; a.loop = { roles: ['idle', 'idle-b'], ms: 520 }; a.x = home; a.f = 1; if (cu) { cu.openT = 1; cu.flashT = 0; cu.shake = 0; } r.done = true; } };
    return r;
  }
  private attackRunner(b: Extract<StageBeat, { t: 'attack' }>): Runner {
    const A = this.actors.get(b.actor), Ts = b.hits.map((h) => this.actors.get(h.target)).filter((u): u is Actor => !!u && !u.dead);
    if (!A || A.dead || !Ts.length) return { done: true, step: () => {}, finish: () => {} };
    const fb = new FightBeat(this, A, Ts, { ...b, hits: b.hits.filter((h) => Ts.some((u) => u.id === h.target)), el: elementOf(b.el as string) });
    this.beat = fb;
    const r: Runner = { done: false,
      step: () => { if (fb.t > fb.p.endHold + 420) { r.done = true; } }, // the next action may start in the linger (its effects play on)
      finish: () => { fb.finish(); if (this.beat === fb) this.beat = null; r.done = true; } };
    return r;
  }

  // ------------------------------------------------------------------ sound and cues
  sound(name: SoundName, volume?: number, rate?: number): void { this.onSound?.({ name, kind: 'once', ...(volume !== undefined ? { volume } : {}), ...(rate !== undefined ? { rate } : {}), ...(this.cover === 'indoor' && (name === 'thunder' || name.startsWith('wx:')) ? { muffled: true } : {}) }); }
  cue(name: string, data: any): void { this.onCueFn?.(name, data); }
  private syncLoops(): void { // the ambience by place and the weather layer over it, muffled indoors
    const want = new Map<string, SoundCue>(), muffled = this.cover === 'indoor';
    const amb = this.loc && !this.own ? ambOf(this.loc.dir) : undefined; if (amb) want.set(amb, { name: amb, kind: 'loop-start', muffled: muffled && openBed(this.loc!) });
    const detail = this.room ? detailOf(this.room.sources) : undefined; if (detail) want.set(detail, { name: detail, kind: 'loop-start' });
    const wx = wxOf(this.weather); if (wx) want.set(wx, { name: wx, kind: 'loop-start', muffled });
    for (const [k, c] of this.loops) { const w = want.get(k); if (!w || w.muffled !== c.muffled) { this.onSound?.({ ...c, kind: 'loop-stop' }); this.loops.delete(k); } }
    for (const [k, c] of want) if (!this.loops.has(k)) { this.loops.set(k, c); this.onSound?.(c); }
    for (const a of this.actors.values()) a.st.breath = breathShows(this.weather, this.cover);
  }
  /** Where an actor's head is, in CSS px from the canvas's top left (for overlays: bubbles, cut-ins, the needle). */
  screenPos(id: string, point: 'head' | 'chest' | 'ground' = 'head'): { x: number; y: number } | null {
    const a = this.actors.get(id); if (!a) return null;
    const p = a.P(a.fr().points[point]), r = this.cv.getBoundingClientRect(), k = r.width / Math.max(1, this.cv.width);
    return { x: (this.ox + p[0] * Z * this.scale) * k, y: (this.oy + p[1] * Z * this.scale) * k };
  }

  /** Where the room's curio stands, its box's centre and size in CSS px from the canvas's top left (loot pops from it, D-1116). */
  curioPos(slug?: string): { x: number; y: number; w: number; h: number } | null {
    const bx = (slug ? this.extras.get(slug) ?? (this.curio?.art.slug === slug ? this.curio : null) : this.curio)?.box(); if (!bx) return null;
    const r = this.cv.getBoundingClientRect(), k = r.width / Math.max(1, this.cv.width), s = this.scale;
    return { x: (this.ox + (bx.x + bx.w / 2) * s) * k, y: (this.oy + (bx.y + bx.h / 2) * s) * k, w: bx.w * s * k, h: bx.h * s * k };
  }

  // ------------------------------------------------------------------ the loop
  private resize(): void {
    const r = this.cv.getBoundingClientRect(), dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
    const cssW = r.width || this.cv.width || W, cssH = r.height || (cssW * H) / W, bw = Math.max(64, Math.round(Math.min(cssW * dpr, W) * this.q.res)), bh = Math.max(36, Math.round(bw * cssH / cssW));
    if (this.cv.width !== bw || this.cv.height !== bh) { this.cv.width = bw; this.cv.height = bh; }
    this.scale = Math.min(bw / W, bh / H); this.ox = (bw - W * this.scale) / 2; this.oy = (bh - H * this.scale) / 2;
  }
  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const cap = this.q.fps; if (cap && this.lastDraw && now - this.lastDraw < 1000 / cap - 1.5) return;
    const dtReal = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016); this.last = now; this.lastDraw = now;
    const t0 = performance.now();
    if (!this.paused) this.step(dtReal);
    const t1 = performance.now(); this.draw(); if (this.flush) this.ctx.getImageData(0, 0, 1, 1); const t2 = performance.now();
    const s = this.stat; s.frames++; s.acc += t2 - t0; s.draw += t2 - t1;
    if (now - s.since > 1000) { s.fps = (s.frames * 1000) / (now - s.since || 1); s.frameMs = s.acc / Math.max(1, s.frames); s.drawMs = s.draw / Math.max(1, s.frames); s.frames = 0; s.acc = 0; s.draw = 0; s.since = now; }
  };
  /** Advances the stage by dt seconds of real time (the loop calls it; tests may too). */
  step(dtReal: number): void {
    // the telegraph never under 90 ms of real time, whatever the speed (D-1103 point 254, D-1116)
    const tele = this.beat && !this.beat.done && this.beat.t < this.beat.p.T ? Math.max(1, this.beat.p.T / 90) : Infinity;
    const dt = dtReal * Math.min(this.speed, tele) * (this.slow > 0 ? 0.35 : 1); this.t += dt;
    if (this.slow > 0) this.slow = Math.max(0, this.slow - dtReal);
    if (this.fin) { this.fin.t += dtReal; if (this.fin.t >= FIN.total) this.fin = null; } // real time: it plays through the freeze
    this.shakeA = Math.max(0, this.shakeA - dtReal * this.shakeA * 6); this.whiteA = Math.max(0, this.whiteA - dtReal * 10);
    if (this.hourTo) { const h = this.hourTo; h.t += dt * 1000; const k = easeIO(clamp(h.t / h.ms, 0, 1)); this.hour = lerp(h.from, h.to, k); if (k >= 1) this.hourTo = null; }
    if (this.roomOld) { this.roomOld.a -= dtReal / 0.35; if (this.roomOld.a <= 0) this.roomOld = null; }
    const look = weatherLook(this.weather, this.cover); this.wx.step(dt, look);
    if (this.room) { this.room.em ??= Particles.emitters(this.room.sources, { rate: this.q.particles }); this.room.em.step(dt); }
    this.curio?.step(dt, this.q);
    for (const cu of this.extras.values()) cu.step(dt, this.q);
    this.clock += (this.clockTo - this.clock) * Math.min(1, dt * 4); // D-1103 point 787: the shown fight clock eases to the action's second
    if (this.stop > 0) { this.stop -= dt * 1000; return; } // hit-stop: the world stands still a moment
    this.advance(dt);
    if (this.beat) { this.beat.step(dt * 1000); if (this.beat.done) this.beat = null; }
    for (const u of this.actors.values()) u.step(dt);
    this.fx.step(dt);
  }
  draw(): void {
    const c = this.ctx, s = this.scale, L0 = lightAt(this.hour), cover = this.cover, L = coverLight(L0, cover), look = weatherLook(this.weather, cover), q = this.q;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    if (this.ox > 0.5 || this.oy > 0.5) { c.fillStyle = '#000'; c.fillRect(0, 0, this.cv.width, this.cv.height); } // the letterbox
    const logical = (): void => c.setTransform(s, 0, 0, s, this.ox, this.oy);
    logical(); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    // 1. the sky (code) and the weather behind the picture: seen through the open sky and the windows (point 249)
    const bake = !look.back.length && !look.flash && L0.stars < 0.02 && !this.roomOld && !!this.room?.img; // a still sky goes into the cached picture
    if (!bake) drawSky(c, L0, look.grade, this.t, this.wx.flash * (look.flash ? 1 : 0));
    this.wx.draw(c, look.back, q, L.dark);
    // 2. the room's picture, tinted by the hour and graded by the weather (cached), crossfading on the walk
    if (this.roomOld?.art.img) { const o = this.roomOld, OL = coverLight(L0, o.art.cover); o.land.draw(c, o.art.img!, OL, weatherLook(this.weather, o.art.cover).grade, s, this.ox, this.oy, o.art.slug, 1); }
    if (this.room?.img) this.land.draw(c, this.room.img, L, look.grade, s, this.ox, this.oy, this.room.slug, this.roomOld ? 1 - this.roomOld.a : 1, bake ? L0 : null);
    logical();
    // 3. the room's particles right above its own layer, behind the units and the curio (point 241)
    const env = { dark: L.dark, tint: L.act };
    if (this.room?.em) this.room.em.draw(c, { x: 0, y: 0, w: W, h: H }, env);
    // 4. the curio, its aura and its particles
    this.curio?.draw(c, env, q);
    for (const cu of this.extras.values()) cu.draw(c, env, q);
    // D-1103 point 1046: the boss finisher darkens the background behind the units
    const fa = this.finA(); if (fa > 0) { c.fillStyle = `rgba(6,4,10,${0.68 * fa})`; c.fillRect(0, 0, W, H); }
    // 5. the world: decals, shadows, rings, the units, the effects
    c.setTransform(s * Z, 0, 0, s * Z, this.ox, this.oy);
    if (this.push && this.push.a > 0.001) { const p = this.push; c.translate(p.x, p.y); c.scale(1 + p.a, 1 + p.a); c.translate(-p.x, -p.y); }
    this.fx.drawUnder(c);
    // D-1103 point 918, the designer: "the sprite when someone attack should be at the TOP layer": the fight beat's attacker draws last,
    // its weapon over its targets
    const atk: Actor | undefined = this.beat?.p.A, top = (u: Actor): number => Number(u === atk);
    const units = [...this.actors.values()].sort((a, b) => (top(a) - top(b)) || (Number(b.dead) - Number(a.dead)) || (b.back - a.back));
    this.drawCastShadows(c, units, cover);
    for (const u of units) u.drawShadow(c);
    for (const u of units) u.drawRing(c);
    this.beat?.drawUnder(c);
    for (const u of units) u.draw(c, env);
    for (const u of units) u.drawOver(c, env);
    this.beat?.draw(c);
    this.fx.draw(c);
    // 6. the weather over the scene, then the numbers and the HUD over the weather
    logical(); this.wx.draw(c, look.front, q, L.dark);
    if (look.flash && cover !== 'indoor' && this.wx.flash > 0) { c.fillStyle = `rgba(230,236,255,${(cover === 'outdoor' ? 0.32 : 0.2) * this.wx.flash})`; c.fillRect(0, 0, W, H); }
    c.setTransform(s * Z, 0, 0, s * Z, this.ox, this.oy);
    if (this.hud) for (const u of units) u.drawHud(c, this.clock);
    this.fx.drawTexts(c);
    c.restore();
    if (fa > 0) { this.zoomFinish(c, fa); logical(); this.drawFinish(c, fa); }
    if (this.whiteA > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = this.whiteA; c.fillStyle = '#ffffff'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  }
  /** D-1103 point 1048: the camera pushed in on the impact: the frame drawn so far, cropped around the hit and scaled up (up to 1.22x). */
  private zoomFinish(c: CanvasRenderingContext2D, a: number): void {
    const at = this.fin?.at, z = 1 + 0.22 * a; if (!at || z < 1.005) return;
    const cw = this.cv.width, ch = this.cv.height, k = this.scale * Z, fx = this.ox + at[0]! * k, fy = this.oy + at[1]! * k;
    const sw = cw / z, sh = ch / z, sx = clamp(fx - sw / 2, 0, cw - sw), sy = clamp(fy - sh / 2, 0, ch - sh);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(this.cv, sx, sy, sw, sh, 0, 0, cw, ch); c.restore();
  }
  /** The finisher's frame: a gold border with a red glow inside it, corner marks, and the banner popping in. */
  private drawFinish(c: CanvasRenderingContext2D, a: number): void {
    const t = this.fin?.t ?? 0, bw = 14, pop = 1 + 0.35 * Math.max(0, 1 - t / 0.25);
    c.save(); c.globalAlpha = a;
    const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(120,10,10,0)'); g.addColorStop(1, 'rgba(150,12,12,0.55)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineWidth = bw; c.strokeStyle = '#e8b64a'; c.strokeRect(bw / 2, bw / 2, W - bw, H - bw);
    c.lineWidth = 3; c.strokeStyle = '#2a1406'; c.strokeRect(bw + 2, bw + 2, W - 2 * bw - 4, H - 2 * bw - 4);
    c.fillStyle = '#e8b64a'; const k = 46;
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]] as const) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + sx * k * 2, y); c.lineTo(x, y + sy * k * 2); c.closePath(); c.fill(); }
    c.translate(W / 2, H * 0.2); c.scale(pop, pop);
    c.font = '800 64px "Barlow Condensed", "Arial Narrow", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 10; c.strokeStyle = 'rgba(0,0,0,.9)'; c.strokeText('BOSS DEFEATED', 0, 0);
    c.fillStyle = '#ffd45a'; c.fillText('BOSS DEFEATED', 0, 0);
    c.restore();
  }
  private castA = 0;
  private drawCastShadows(c: CanvasRenderingContext2D, units: Actor[], cover: string): void {
    if (this.q.shadows === 'contact') return;
    // by day outdoors the sun is behind the scene: the silhouette drops to the front, short at noon, longer toward dusk; none indoors,
    // sheltered, in fog or storm; a faint firelight shadow at night (points 253, 267)
    const { th, e, day } = sunAt(this.hour), murk = ['fog', 'storm', 'gloom', 'sandstorm'].includes(this.weather);
    const sun = cover === 'outdoor' && day && !murk ? clamp(e / 0.25, 0, 1) : 0, night = !day ? 0.35 : 0;
    this.castA = lerp(this.castA, Math.max(sun, night), 0.15);
    if (this.castA < 0.01) return;
    const skew = sun > 0 ? clamp(Math.cos(th) * 0.7, -1, 1) : 0.25, sy = sun > 0 ? -(0.12 + 0.32 * (1 - e)) : -0.16, a = sun > 0 ? 0.36 : 0.12;
    for (const u of units) u.drawCastShadow(c, skew, sy, a * this.castA, this.q.shadows === 'soft');
  }
}
