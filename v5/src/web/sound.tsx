// Sound effects (GUI only; the CLI is silent): every sound is synthesized with the Web Audio API (oscillators, a noise buffer,
// envelopes), so there are no audio files; the one exception is the mercs' recorded voice clips (voiceClip, web/voice.ts, D-0785). The AudioContext starts on the first user gesture (browsers block audio before one).
// Mute and volume are a per-browser convenience in localStorage. Cosmetic only: nothing here reads or changes game state.
import { useSyncExternalStore } from 'react';

export type Sfx =
  | 'click' | 'hover' | 'arm' | 'deny' | 'swing' | 'hit' | 'crit' | 'miss' | 'coins' | 'coin' | 'heal' | 'shield' | 'statusBad' | 'statusGood'
  | 'deathsDoor' | 'death' | 'turn' | 'round' | 'win' | 'loss' | 'success' | 'failure' | 'levelUp';

/** k: intensity 0–1 (a hit's share of the target's HP); n: coin count; heads: a single coin's face; rate: playback speed (1, 2) */
export interface SfxOpts { k?: number; n?: number; heads?: boolean; rate?: number; foe?: boolean }

// ------------------------------------------------------------ prefs (mute, volume)

interface SoundPrefs { muted: boolean; volume: number; voices: boolean }
const KEY = 'airaider.v5.sound';
const DEFAULT: SoundPrefs = { muted: false, volume: 0.5, voices: true };
let prefs: SoundPrefs = (() => {
  try { const s = localStorage.getItem(KEY); return s ? { ...DEFAULT, ...(JSON.parse(s) as Partial<SoundPrefs>) } : DEFAULT; } catch { return DEFAULT; }
})();
const subs = new Set<() => void>();

export function setSoundPrefs(p: Partial<SoundPrefs>): void {
  prefs = { ...prefs, ...p, volume: Math.min(1, Math.max(0, p.volume ?? prefs.volume)) };
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage off: keep it for the session */ }
  applyVolume();
  subs.forEach(f => f());
}
export function useSoundPrefs(): SoundPrefs {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => prefs);
}

// ------------------------------------------------------------ the audio graph

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
const last: Partial<Record<Sfx, number>> = {};

const level = (): number => (prefs.muted ? 0 : prefs.volume * prefs.volume * 0.9); // a squared curve: the slider's low half stays quiet
function applyVolume(): void { if (ctx && master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.02); }

function unlock(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor(); // a safety net when sounds overlap
      comp.threshold.value = -18; comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = level();
      master.connect(comp).connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { ctx = null; master = null; }
}

const vary = (amt = 0.06): number => 1 + (Math.random() - 0.5) * amt; // slight pitch drift per play, so repeats don't grate

interface ToneSpec { type?: OscillatorType; f: number; f1?: number; dur: number; gain: number; attack?: number; at?: number; lp?: number }
function tone(t0: number, s: ToneSpec): void {
  if (!ctx || !master) return;
  const t = t0 + (s.at ?? 0), a = s.attack ?? 0.004;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = s.type ?? 'sine';
  o.frequency.setValueAtTime(s.f, t);
  if (s.f1) o.frequency.exponentialRampToValueAtTime(s.f1, t + s.dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(s.gain, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.dur);
  let out: AudioNode = g;
  if (s.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = s.lp; g.connect(fl); out = fl; }
  o.connect(g); out.connect(master);
  o.start(t); o.stop(t + s.dur + 0.03);
}

interface NoiseSpec { dur: number; gain: number; filter: BiquadFilterType; f: number; f1?: number; q?: number; attack?: number; at?: number }
function noise(t0: number, s: NoiseSpec): void {
  if (!ctx || !master || !noiseBuf) return;
  const t = t0 + (s.at ?? 0), a = s.attack ?? 0.003;
  const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf;
  fl.type = s.filter; fl.Q.value = s.q ?? 0.8;
  fl.frequency.setValueAtTime(s.f, t);
  if (s.f1) fl.frequency.exponentialRampToValueAtTime(s.f1, t + s.dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(s.gain, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.dur);
  src.connect(fl).connect(g).connect(master);
  src.start(t, Math.random() * 0.5); src.stop(t + s.dur + 0.03);
}

const NOTE = (semis: number): number => 523.25 * Math.pow(2, semis / 12); // semitones from C5

// ------------------------------------------------------------ the sounds (≤ 300 ms; stingers ≤ 1.2 s)

/** play a named sound; a no-op before the first gesture, when muted, or for a repeat of the same sound within 25 ms */
export function sfx(name: Sfx, o: SfxOpts = {}): void {
  if (!ctx || !master || prefs.muted || prefs.volume <= 0) return;
  const now = ctx.currentTime;
  if ((last[name] ?? -1) > now - 0.025) return;
  last[name] = now;
  const t0 = now + 0.005;
  const sp = 1 / Math.sqrt(Math.max(1, o.rate ?? 1)); // faster playback: tighter sounds
  const v = vary();
  const k = Math.min(1, Math.max(0, o.k ?? 0.3));
  switch (name) {
    case 'click':
      tone(t0, { type: 'triangle', f: 1500 * v, f1: 900 * v, dur: 0.035, gain: 0.16 });
      noise(t0, { dur: 0.015, gain: 0.05, filter: 'highpass', f: 3000 });
      break;
    case 'hover': tone(t0, { f: 2600 * v, dur: 0.018, gain: 0.025 }); break;
    case 'arm':
      tone(t0, { type: 'triangle', f: 660 * v, dur: 0.05, gain: 0.12 });
      tone(t0, { type: 'triangle', f: 990 * v, dur: 0.08, gain: 0.12, at: 0.045 });
      break;
    case 'deny': tone(t0, { type: 'square', f: 180 * v, dur: 0.07, gain: 0.06, lp: 900 }); break;
    case 'swing': noise(t0, { dur: 0.13 * sp, gain: 0.07, filter: 'bandpass', f: 600 * v, f1: 1800 * v, q: 1.2, attack: 0.04 * sp }); break;
    case 'hit':
      noise(t0, { dur: (0.1 + 0.08 * k) * sp, gain: 0.25 + 0.3 * k, filter: 'lowpass', f: 1400 * v, f1: 220 });
      tone(t0, { f: (150 - 30 * k) * v, f1: 48, dur: (0.13 + 0.07 * k) * sp, gain: 0.4 + 0.3 * k });
      break;
    case 'crit':
      noise(t0, { dur: 0.05, gain: 0.45, filter: 'bandpass', f: 2600 * v, q: 1.5 });
      noise(t0, { dur: 0.2 * sp, gain: 0.55, filter: 'lowpass', f: 1800 * v, f1: 200 });
      tone(t0, { f: 130 * v, f1: 40, dur: 0.22 * sp, gain: 0.75 });
      tone(t0, { type: 'triangle', f: 1250 * v, f1: 700 * v, dur: 0.12 * sp, gain: 0.1, at: 0.01 });
      break;
    case 'miss': noise(t0, { dur: 0.24 * sp, gain: 0.16, filter: 'bandpass', f: 400 * v, f1: 2600 * v, q: 1.6, attack: 0.09 * sp }); break;
    case 'coins': {
      const n = Math.min(8, Math.max(1, o.n ?? 3)), gap = Math.min(0.04, 0.28 / n) * sp;
      for (let i = 0; i < n; i++) {
        const f = 2700 * vary(0.12);
        tone(t0, { type: 'triangle', f, dur: 0.03, gain: 0.06, at: i * gap });
        tone(t0, { f: f * 1.5, dur: 0.02, gain: 0.025, at: i * gap });
      }
      break;
    }
    case 'coin': {
      const f = (o.heads ? 3000 : 1900) * vary(0.08);
      tone(t0, { type: 'triangle', f, dur: 0.05, gain: o.heads ? 0.08 : 0.05 });
      if (o.heads) tone(t0, { f: f * 1.5, dur: 0.06, gain: 0.03, at: 0.015 });
      break;
    }
    case 'heal':
      [0, 4, 7].forEach((s, i) => tone(t0, { f: NOTE(s) * v, f1: NOTE(s) * v * 1.02, dur: 0.22 * sp, gain: 0.07, attack: 0.02, at: i * 0.05 * sp }));
      break;
    case 'shield':
      [420, 1130, 1870].forEach((f, i) => tone(t0, { type: i ? 'sine' : 'triangle', f: f * v, dur: (0.2 - i * 0.04) * sp, gain: 0.08 - i * 0.015 }));
      noise(t0, { dur: 0.03, gain: 0.08, filter: 'highpass', f: 2500 });
      break;
    case 'statusBad':
      tone(t0, { type: 'square', f: 330 * v, dur: 0.07, gain: 0.05, lp: 1400 });
      tone(t0, { type: 'square', f: 247 * v, dur: 0.1, gain: 0.05, lp: 1200, at: 0.075 * sp });
      break;
    case 'statusGood':
      tone(t0, { type: 'triangle', f: 660 * v, dur: 0.07, gain: 0.08 });
      tone(t0, { type: 'triangle', f: 880 * v, dur: 0.1, gain: 0.08, at: 0.07 * sp });
      break;
    case 'deathsDoor':
      tone(t0, { f: 75 * v, f1: 45, dur: 0.12, gain: 0.5 });
      tone(t0, { f: 70 * v, f1: 42, dur: 0.14, gain: 0.4, at: 0.16 * sp });
      break;
    case 'death':
      tone(t0, { f: 95 * v, f1: 32, dur: 0.3 * sp, gain: 0.6 });
      noise(t0, { dur: 0.22 * sp, gain: 0.22, filter: 'lowpass', f: 380, f1: 90 });
      break;
    case 'turn': tone(t0, { f: (o.foe ? 520 : 780) * v, dur: 0.05, gain: o.foe ? 0.025 : 0.035, attack: 0.008 }); break;
    case 'round':
      tone(t0, { f: 115 * v, f1: 55, dur: 0.24 * sp, gain: 0.35 });
      noise(t0, { dur: 0.07, gain: 0.1, filter: 'lowpass', f: 700 });
      tone(t0, { f: 100 * v, f1: 50, dur: 0.18 * sp, gain: 0.2, at: 0.15 * sp });
      break;
    case 'win':
      [0, 4, 7].forEach((s, i) => tone(t0, { type: 'triangle', f: NOTE(s), dur: 0.2, gain: 0.09, at: i * 0.1 }));
      tone(t0, { type: 'triangle', f: NOTE(12), dur: 0.65, gain: 0.1, attack: 0.01, at: 0.3 });
      tone(t0, { f: NOTE(16), dur: 0.6, gain: 0.04, attack: 0.02, at: 0.3 });
      break;
    case 'loss':
      [7, 3, 0].forEach((s, i) => tone(t0, { type: 'triangle', f: NOTE(s - 12), dur: 0.28, gain: 0.08, lp: 1600, at: i * 0.16 }));
      tone(t0, { type: 'triangle', f: NOTE(-24), dur: 0.65, gain: 0.1, lp: 900, attack: 0.02, at: 0.48 });
      tone(t0, { f: 65, f1: 40, dur: 0.4, gain: 0.25, at: 0.48 });
      break;
    case 'success':
      tone(t0, { type: 'triangle', f: NOTE(7), dur: 0.12, gain: 0.09 });
      tone(t0, { type: 'triangle', f: NOTE(12), dur: 0.3, gain: 0.09, at: 0.1 });
      break;
    case 'failure':
      tone(t0, { type: 'triangle', f: NOTE(-5), dur: 0.14, gain: 0.08, lp: 1400 });
      tone(t0, { type: 'triangle', f: NOTE(-11), dur: 0.3, gain: 0.08, lp: 1100, at: 0.13 });
      break;
    case 'levelUp':
      [0, 4, 7, 12, 16].forEach((s, i) => {
        tone(t0, { type: 'square', f: NOTE(s), dur: 0.16, gain: 0.04, lp: 3500, at: i * 0.07 });
        tone(t0, { type: 'triangle', f: NOTE(s), dur: 0.18, gain: 0.06, at: i * 0.07 });
      });
      tone(t0, { type: 'triangle', f: NOTE(19), dur: 0.6, gain: 0.07, attack: 0.01, at: 0.35 });
      tone(t0, { f: NOTE(31), dur: 0.4, gain: 0.025, attack: 0.01, at: 0.4 });
      break;
  }
}

// ------------------------------------------------------------ recorded voice clips (D-0785)

const clips = new Map<string, Promise<AudioBuffer | null>>();
let voiceSrc: AudioBufferSourceNode | null = null, voiceEnd = 0;
const VOICE_GAIN = 0.85, LATE_S = 1; // a clip that took longer than this to load is stale and stays silent

/** One voice at a time: a clip while another plays is dropped, unless `cut` (it stops the one playing). Missing files stay silent. */
export function voiceClip(url: string, cut = false): void {
  if (!ctx || !master || prefs.muted || prefs.volume <= 0 || !prefs.voices) return;
  if (!cut && ctx.currentTime < voiceEnd) return;
  const c = ctx, at = c.currentTime;
  let p = clips.get(url);
  if (!p) {
    p = fetch(url).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(b => c.decodeAudioData(b)).catch(() => null);
    clips.set(url, p);
  }
  void p.then(buf => {
    if (!buf || !master || c.currentTime - at > LATE_S || (!cut && c.currentTime < voiceEnd)) return;
    if (cut && voiceSrc) { try { voiceSrc.stop(); } catch { /* already ended */ } }
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = buf; src.playbackRate.value = vary(0.03); g.gain.value = VOICE_GAIN;
    src.connect(g).connect(master); src.start();
    voiceSrc = src; voiceEnd = c.currentTime + buf.duration;
  });
}
/** fetch and decode clips ahead (a quest's squad), so the first line plays on time */
export function preloadVoice(urls: readonly string[]): void {
  if (!ctx) return;
  const c = ctx;
  for (const u of urls) if (!clips.has(u)) clips.set(u, fetch(u).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(b => c.decodeAudioData(b)).catch(() => null));
}

// ------------------------------------------------------------ wiring: first gesture, button clicks

let installed = false;
/** once: start audio on the first gesture and click on every button press (a button picks another sound with data-sfx="arm",
 *  or none with data-sfx="") */
export function installSound(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);
  document.addEventListener('click', e => {
    unlock();
    const el = (e.target as Element | null)?.closest?.('button, [role="button"], select, summary');
    if (!el || (el as HTMLButtonElement).disabled) return;
    const want = (el as HTMLElement).dataset.sfx;
    if (want === '') return;
    sfx((want as Sfx | undefined) ?? 'click');
  }, true);
}

// ------------------------------------------------------------ the control: mute toggle + volume (in the ⚙ settings drawer, shell.tsx)

export function SoundControl() {
  const p = useSoundPrefs();
  const off = p.muted || p.volume <= 0;
  return (
    <span className={`snd ${off ? 'off' : ''}`}>
      <button type="button" className="btn small" data-sfx="" aria-pressed={off} aria-label={off ? 'Sound off: turn on' : 'Sound on: mute'}
        data-tip={off ? 'Sound off\nPress to turn on' : 'Sound on\nPress to mute'}
        onClick={() => { setSoundPrefs({ muted: !off, volume: p.volume <= 0 ? 0.5 : p.volume }); if (off) setTimeout(() => sfx('click'), 30); }}>
        <span>{off ? '🔇' : p.volume < 0.4 ? '🔈' : p.volume < 0.75 ? '🔉' : '🔊'}</span>
      </button>
      <input type="range" className="snd-vol" min={0} max={100} step={5} value={Math.round(p.volume * 100)} aria-label="Volume" data-tip={`Volume\n${Math.round(p.volume * 100)}%`}
        onChange={e => setSoundPrefs({ volume: Number(e.target.value) / 100, muted: false })}
        onPointerUp={() => sfx('click')} onKeyUp={() => sfx('click')} />
      <button type="button" className="btn small" aria-pressed={!p.voices} aria-label={p.voices ? 'Voices on: turn off' : 'Voices off: turn on'}
        data-tip={p.voices ? 'Merc voices on\nPress to turn off' : 'Merc voices off\nPress to turn on'} onClick={() => setSoundPrefs({ voices: !p.voices })}>
        <span>{p.voices ? '🗣' : '🤐'}</span>
      </button>
    </span>
  );
}
