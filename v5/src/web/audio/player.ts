// The one audio player (D-1118): Web Audio, the picked takes of E-0405. Buffers load lazily and stay cached (one-shots, 1.5 MB in
// all, warm after the first gesture; loop beds are dropped again once stopped, a few kept). One-shots play at a random pitch and
// volume inside their event's range; loops play gapless (the files loop clean) with short fades in and out, and muffle (lowpass and
// less gain) under a roof. Buses: effects, ambience (beds, weather, fire), streamed music, under a master and a soft compressor.
// The browser's autoplay rule: nothing exists before the first gesture (unlock); loops asked for before it start on it.
import { busOf, fileOf, filesOf, isLoop, loopParams, shotParams, sliderGain, SOUND_BASE, SOUNDS, type Bus, type CueLike } from './table';

export interface Levels { muted: boolean; master: number; effects: number; ambience: number; music: number }
export interface Cue extends CueLike { kind: 'once' | 'loop-start' | 'loop-stop' }

const FADE_IN = 0.8, FADE_OUT = 0.8, MUFFLE_S = 0.5; // seconds
const REPEAT_S = 0.03;   // the same one-shot again within this: dropped (an area move's hits land together)
const LATE_S = 0.25;     // a one-shot whose file took longer than this to arrive is stale: dropped
const MAX_SHOTS = 32;    // one-shots sounding at once
const KEEP_BEDS = 4;     // decoded loop beds kept after they stop (about 14 MB each)

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const bus: Partial<Record<Bus, GainNode>> = {};
let levels: Levels = { muted: false, master: 0.5, effects: 1, ambience: 1, music: 1 };
const buffers = new Map<string, Promise<AudioBuffer | null>>();
const lastAt = new Map<string, number>();
let shots = 0;
const tunes = new Map<AudioBufferSourceNode, GainNode>(); // the tune sounding (and any fading out under it)
const TUNE_OUT = 0.12, DUCK = 0.3; // a new tune fades the last one out; the music under a tune, times its level
const heard: string[] = []; // the last cues that sounded (the GUI check reads them)
const hear = (n: string): void => { heard.push(n); if (heard.length > 300) heard.shift(); };

// refs: the stages holding it (the quest's, the briefing's, the homecoming's may overlap a moment); it fades out when the last lets go
interface Loop { name: string; src: AudioBufferSourceNode | null; gain: GainNode | null; lp: BiquadFilterNode | null; want: boolean; refs: number; target: Cue; stopAt: number }
const loops = new Map<string, Loop>();
const bedsDone: string[] = []; // loop files no longer playing, oldest first

const levelOf = (b: Bus | 'master'): number => (b === 'master' ? (levels.muted ? 0 : sliderGain(levels.master) * 0.9) : sliderGain(levels[b]));

function apply(): void {
  if (!ctx || !master) return;
  master.gain.setTargetAtTime(levelOf('master'), ctx.currentTime, 0.03);
  for (const b of ['effects', 'ambience', 'music'] as const) bus[b]?.gain.setTargetAtTime(levelOf(b) * (b === 'music' && tunes.size ? DUCK : 1), ctx.currentTime, b === 'music' ? 0.15 : 0.03);
}

/** The first gesture: make the context (or resume it), start the loops asked for so far, warm the one-shots. */
export function unlock(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); // a safety net when many sounds overlap
      comp.threshold.value = -12; comp.knee.value = 12; comp.ratio.value = 3;
      master = ctx.createGain(); master.gain.value = levelOf('master');
      master.connect(comp).connect(ctx.destination);
      for (const b of ['effects', 'ambience', 'music'] as const) { const g = ctx.createGain(); g.gain.value = levelOf(b); g.connect(master); bus[b] = g; }
      for (const l of loops.values()) if (l.want) void startLoop(l);
      warm();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { ctx = null; master = null; }
}

export function setLevels(l: Partial<Levels>): void { levels = { ...levels, ...l }; apply(); }
/** The context and a bus, for the voice clips (sound.tsx); null before the first gesture. */
export function output(b: Bus): { ctx: AudioContext; out: GainNode } | null { return ctx && bus[b] ? { ctx, out: bus[b]! } : null; }

function load(file: string): Promise<AudioBuffer | null> {
  let p = buffers.get(file);
  if (!p) {
    const c = ctx!;
    p = fetch(SOUND_BASE + file).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status} ${file}`)))).then(b => c.decodeAudioData(b)).catch(() => { buffers.delete(file); return null; }); // tried again at its next play
    buffers.set(file, p);
  }
  return p;
}
/** Fetch and decode every one-shot ahead, one at a time in the background (1.5 MB), so the first hit of a fight is on time. */
function warm(): void {
  const files = [...new Set(Object.values(SOUNDS).filter(t => !t.loop).flatMap(filesOf))];
  const next = (): void => { const f = files.shift(); if (f && ctx) void load(f).then(next); };
  next();
}

/** One cue: a one-shot, or a loop's start or stop. */
export function play(cue: Cue): void {
  if (cue.kind === 'loop-start') return loopStart(cue);
  if (cue.kind === 'loop-stop') return loopStop(cue);
  if (isLoop(cue.name)) return; // a loop asked for once: nothing (loops come as a start and a stop)
  once(cue);
}

function once(cue: CueLike): void {
  if (!ctx || ctx.state === 'closed' || levels.muted) return; // suspended only between the first gesture and its resume
  const p = shotParams(cue);
  if (!p || levelOf(p.bus) <= 0) return;
  const now = ctx.currentTime;
  if ((lastAt.get(cue.name) ?? -1) > now - REPEAT_S || shots >= MAX_SHOTS) return;
  lastAt.set(cue.name, now);
  const c = ctx, asked = now;
  void load(p.file).then(buf => {
    if (!buf || c.currentTime - asked > LATE_S || shots >= MAX_SHOTS) return;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = p.rate; g.gain.value = p.gain;
    let head: AudioNode = g;
    if (p.lowpassHz != null) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = p.lowpassHz; lp.connect(g); head = lp; }
    src.connect(head); g.connect(bus[p.bus]!);
    hear(cue.name);
    const tune = !!SOUNDS[cue.name]?.tune;
    if (tune) {
      for (const [s, sg] of tunes) { const t = c.currentTime; sg.gain.cancelScheduledValues(t); sg.gain.setValueAtTime(sg.gain.value, t); sg.gain.linearRampToValueAtTime(0, t + TUNE_OUT); s.stop(t + TUNE_OUT); }
      tunes.set(src, g); apply();
    }
    shots++; src.onended = () => { shots--; src.disconnect(); g.disconnect(); if (tunes.delete(src)) apply(); };
    src.start();
  });
}

function loopStart(cue: Cue): void {
  if (!fileOf(cue.name)) return;
  const l = loops.get(cue.name);
  if (l) { // already playing or fading out (a cover change sends a stop and a start): ramp to the new level and muffle
    l.refs = l.want ? l.refs + 1 : 1; l.want = true; l.target = cue; l.stopAt = 0;
    if (l.src && ctx) ramp(l, MUFFLE_S); else if (ctx) void startLoop(l);
    return;
  }
  const n: Loop = { name: cue.name, src: null, gain: null, lp: null, want: true, refs: 1, target: cue, stopAt: 0 };
  loops.set(cue.name, n);
  if (ctx) void startLoop(n);
}

function ramp(l: Loop, s: number): void {
  const p = loopParams(l.target);
  if (!ctx || !l.gain || !l.lp || !p) return;
  const t = ctx.currentTime;
  for (const [param, v] of [[l.gain.gain, p.gain], [l.lp.frequency, p.lowpassHz ?? 20000]] as const) {
    param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(v, t + s);
  }
}

async function startLoop(l: Loop): Promise<void> {
  const p = loopParams(l.target);
  if (!ctx || !p || l.src) return;
  const c = ctx, buf = await load(p.file);
  if (!buf || !l.want || l.src || loops.get(l.name) !== l) return;
  const i = bedsDone.indexOf(p.file); if (i >= 0) bedsDone.splice(i, 1);
  const src = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf; src.loop = true;
  lp.type = 'lowpass'; lp.frequency.value = p.lowpassHz ?? 20000; lp.Q.value = 0.5;
  g.gain.value = 0;
  src.connect(lp).connect(g).connect(bus[busOf(l.name)]!);
  src.start(c.currentTime, Math.random() * buf.duration); // a bed starts anywhere in its loop
  l.src = src; l.lp = lp; l.gain = g;
  hear(`loop:${l.name}`);
  ramp(l, FADE_IN);
}

function loopStop(cue: Cue): void {
  const l = loops.get(cue.name);
  if (!l || !l.want) return;
  if (--l.refs > 0) return; // another stage still holds it
  l.want = false;
  if (!ctx || !l.src || !l.gain) { loops.delete(cue.name); return; }
  const t = ctx.currentTime, g = l.gain.gain;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + FADE_OUT);
  const at = (l.stopAt = t + FADE_OUT);
  setTimeout(() => {
    if (l.want || l.stopAt !== at || loops.get(l.name) !== l) return; // started again meanwhile
    try { l.src?.stop(); } catch { /* ended */ }
    l.src?.disconnect(); l.lp?.disconnect(); l.gain?.disconnect();
    loops.delete(l.name);
    const file = fileOf(l.name);
    if (file) { bedsDone.push(file); while (bedsDone.length > KEEP_BEDS) buffers.delete(bedsDone.shift()!); }
  }, FADE_OUT * 1000 + 60);
}

/** What plays now (the GUI check reads it): the context's state, the loops and their muffle, the buffers loaded. */
export function audioState(): { state: string; loops: { name: string; playing: boolean; muffled: boolean }[]; buffers: number; shots: number; heard: string[] } {
  return { state: ctx?.state ?? 'none', loops: [...loops.values()].map(l => ({ name: l.name, playing: !!l.src, muffled: !!l.target.muffled })), buffers: buffers.size, shots, heard: [...heard] };
}
/** Fetch and decode a file without caching it (the GUI check: every file of the set loads and decodes). */
export async function probe(file: string): Promise<{ status: number; seconds: number }> {
  if (!ctx) return { status: 0, seconds: 0 };
  const r = await fetch(SOUND_BASE + file);
  if (!r.ok) return { status: r.status, seconds: 0 };
  try { return { status: r.status, seconds: (await ctx.decodeAudioData(await r.arrayBuffer())).duration }; } catch { return { status: r.status, seconds: -1 }; }
}
