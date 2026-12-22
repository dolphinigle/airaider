// The sound set as data (D-1118; E-0405, D-1103 points 294-305): which file a sound name plays, on which bus, with what pitch and
// volume. Pure: no Web Audio here, so it is tested (test/audio.test.ts). `sounds.json` is ported from E-0405 by scripts/port-sounds.mjs.
// A `tune` (E-0610: the rarity tunes, Prestige) plays one at a time, over quieter music.
// The files are outside git (/home/irvan/airaider-assets/sound/picked), served at `sound/` (v5/public/sound, a gitignored link).
import SOUNDS_JSON from './sounds.json';

/** `more`: further takes of the same sound; a play never repeats the take before it (takeOf). */
export interface Take { file: string; more?: readonly string[]; pitch: readonly [number, number]; volume: readonly [number, number]; loop?: boolean; tune?: boolean }
export const SOUNDS: Readonly<Record<string, Take>> = SOUNDS_JSON as unknown as Record<string, Take>;
/** A sounds.json event (fights, checks, the walk, home and the UI). */
export type SoundEvent = keyof typeof SOUNDS_JSON;
/** Every name the player takes: an event, or a loop of ambience.json (`amb:<LOCATION dir>`, `wx:<weather kind>`). */
export type AudioName = SoundEvent | `amb:${string}` | `wx:${string}`;

export type Bus = 'effects' | 'ambience' | 'music';
export const SOUND_BASE = 'sound/';

/** The file under SOUND_BASE: an event's take, a place's bed (amb/<dir>/1.ogg) or a weather kind's loop (amb/<kind>/1.ogg); null for an unknown name. */
export function fileOf(name: string): string | null {
  if (name.startsWith('amb:')) return name.length > 4 ? `amb/${name.slice(4)}/1.ogg` : null;
  if (name.startsWith('wx:')) return name.length > 3 && name !== 'wx:clear' ? `amb/${name.slice(3)}/1.ogg` : null;
  return SOUNDS[name]?.file ?? null;
}
export const filesOf = (t: Take): string[] => [t.file, ...(t.more ?? [])];
const lastTake = new Map<string, number>();
/** A one-shot's take: any of its files but the one it played last. */
export function takeOf(name: string, t: Take, r: number): string {
  const all = filesOf(t), n = all.length;
  if (n < 2) return t.file;
  const last = lastTake.get(name), k = last === undefined ? Math.min(n - 1, Math.floor(r * n)) : (last + 1 + Math.min(n - 2, Math.floor(r * (n - 1)))) % n;
  lastTake.set(name, k);
  return all[k]!;
}
export const isLoop = (name: string): boolean => name.startsWith('amb:') || name.startsWith('wx:') || !!SOUNDS[name]?.loop;
/** Beds, weather and the event loops (fire) are ambience; every one-shot is an effect. The soundtrack streams separately. */
export const busOf = (name: string): Bus => (isLoop(name) ? 'ambience' : 'effects');

/** A value inside a [low, high] range at `r` in 0-1 (Math.random in play, fixed in tests). */
export const pickIn = (range: readonly [number, number], r: number): number => range[0] + (range[1] - range[0]) * Math.min(1, Math.max(0, r));

/** Heard from indoors (the stage's `muffled`: a storm's thunder and the weather loop under a roof): a lowpass and less gain. */
export const MUFFLE = { lowpassHz: 1400, gain: 0.65 } as const; // D-1103 point 1424 (the designer: "when its raining outside and you're in indoor location the rain sound should be still hearable just muffled"): was 650 Hz and 0.45, which cut rain (mostly above 1 kHz) to near silence
/** Open air: the loops' lowpass sits here (out of hearing), so muffling is a ramp of one filter. */
export const OPEN_HZ = 20000;

export interface PlayParams { file: string; bus: Bus; rate: number; gain: number; lowpassHz: number | null }
/** rate: on top of the drawn pitch (a big unit sounds lower) */
export interface CueLike { name: string; volume?: number; muffled?: boolean; rate?: number }

/** A one-shot's draw: a pitch (playback rate) and a gain inside its event's ranges, times the cue's own volume, muffled if heard from indoors. */
export function shotParams(cue: CueLike, rnd: () => number = Math.random): PlayParams | null {
  const t = SOUNDS[cue.name];
  if (!t || !fileOf(cue.name)) return null;
  const rate = pickIn(t.pitch, rnd()) * (cue.rate ?? 1), vol = pickIn(t.volume, rnd());
  return { file: takeOf(cue.name, t, rnd()), bus: 'effects', rate, gain: vol * (cue.volume ?? 1) * (cue.muffled ? MUFFLE.gain : 1), lowpassHz: cue.muffled ? MUFFLE.lowpassHz : null };
}

/** A loop's level: the beds and weather loops at their files' own levels (the bed -30 LUFS under the weather's -24, E-0405), an event
 * loop (fire) at the middle of its volume range; times the cue's volume; muffled under a roof. */
export function loopParams(cue: CueLike): PlayParams | null {
  const file = fileOf(cue.name);
  if (!file || !isLoop(cue.name)) return null;
  const t = SOUNDS[cue.name];
  const base = t ? (t.volume[0] + t.volume[1]) / 2 : 1;
  return { file, bus: 'ambience', rate: 1, gain: base * (cue.volume ?? 1) * (cue.muffled ? MUFFLE.gain : 1), lowpassHz: cue.muffled ? MUFFLE.lowpassHz : OPEN_HZ };
}

/** A slider's 0-1 to a gain: a squared curve, so the slider's low half stays quiet. */
export const sliderGain = (v: number): number => Math.min(1, Math.max(0, v)) ** 2;

// ------------------------------------------------------------ the old synthesized names (sound.tsx's Sfx), onto the set

/** The GUI's earlier names (the synth, before D-1118) and their options: k a hit's share of HP, n a coin count. */
export type Sfx =
  | 'click' | 'hover' | 'arm' | 'deny' | 'swing' | 'hit' | 'crit' | 'miss' | 'coins' | 'coin' | 'heal' | 'shield' | 'statusBad' | 'statusGood'
  | 'deathsDoor' | 'death' | 'turn' | 'round' | 'win' | 'loss' | 'success' | 'failure' | 'levelUp';
export interface SfxOpts { k?: number; n?: number; heads?: boolean; rate?: number; foe?: boolean }

const ALIAS: Partial<Record<Sfx, SoundEvent>> = {
  arm: 'confirm', swing: 'swing-light', coin: 'coins-few', shield: 'ward', statusBad: 'debuff-weaken', statusGood: 'buff',
  deathsDoor: 'merc-downed', death: 'kill', round: 'cutin', win: 'loot-rare', loss: 'merc-downed', success: 'pass', failure: 'fail', levelUp: 'level-up',
};
/** The events an old name plays (E-0405's mapping): a hit is its material and its tier by `k`; coins by `n`; `turn` plays none. */
export function eventsOf(name: Sfx | SoundEvent, o: SfxOpts = {}): SoundEvent[] {
  if (name === 'turn') return [];
  if (name === 'hit') { const k = o.k ?? 0.3; return ['hit-flesh', k >= 0.5 ? 'hit-big' : k >= 0.2 ? 'hit-medium' : 'hit-small']; }
  if (name === 'coins') return [(o.n ?? 3) >= 6 ? 'coins-pile' : 'coins-few'];
  const a = ALIAS[name as Sfx];
  if (a) return [a];
  return SOUNDS[name] ? [name as SoundEvent] : [];
}
