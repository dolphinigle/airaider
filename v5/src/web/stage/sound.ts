// The stage's sound hook (D-1115): the stage plays nothing itself; it emits named events whose names are E-0405's sounds.json events (loops: ambience.json, `amb:<dir>` and `wx:<kind>`)
// (files in /home/irvan/airaider-assets/sound/picked/), and whoever owns the audio maps them to takes. Loops come as a start and a stop.

import { locationAt } from '../../engine/data/locations';
import type { Ground } from '../audio/labels';

export type SoundName =
  | 'hit-metal' | 'hit-flesh' | 'hit-wood' | 'hit-stone' | 'crit' | 'miss' | 'bomb'
  | 'cast-physical' | 'cast-fire' | 'cast-frost' | 'cast-storm' | 'cast-dark' | 'cast-spirit'
  | 'heal' | 'ward' | 'buff' | 'debuff-weaken' | 'debuff-poison' | 'debuff-stun' | 'debuff-mark'
  | 'kill' | 'merc-downed' | 'boss-death' | 'cutin' | 'cry-man' | 'cry-woman' | 'cry-monster'
  | 'check-step' | 'roll-tick' | 'pass' | 'fail' | 'lock-open' | 'chest' | 'door' | 'coins-few' | 'coins-pile'
  | 'loot-common' | 'loot-uncommon' | 'loot-rare' | 'loot-epic' | 'loot-legendary' | 'loot-mythic' | 'bag'
  | 'rustle' | 'thunder' | 'fire'
  // The loops (E-0405 ambience.json, D-1103 points 301-305): one bed per LOCATION and one per weather kind.
  | `amb:${string}` | `wx:${string}`
  // By label (audio/labels.ts, E-0617): the ground, a room's detail loop, a curio's action and its thing opening or holding, a fight's weapon, body and voice.
  | `step-${Ground}` | `room-${string}` | `act-${string}` | `open-${string}` | `shut-${string}` | `swing-${string}` | `land-${string}` | `body-${string}` | `voice-${string}`;

/** once: a one-shot; loop-start / loop-stop: a loop (ambience, weather); muffled: heard from indoors (sounds.json: "indoor rooms play it quieter") */
export interface SoundCue { name: SoundName; kind: 'once' | 'loop-start' | 'loop-stop'; volume?: number; muffled?: boolean; rate?: number }
export type SoundHook = (cue: SoundCue) => void;

/** The place's steady ambience bed. A painted addition uses its former stand-in's bed in the same terrain. */
export const ambOf = (dir: string): SoundName => `amb:${locationAt(dir)?.ambienceDir ?? dir}`;
/** The weather layer's loop: ambience.json `weather[<kind>]` (one take per kind, point 301); clear has none. A storm's thunder is the one-shot 'thunder'. */
export const wxOf = (weather: string): SoundName | undefined => (weather && weather !== 'clear' ? `wx:${weather}` : undefined);
/** A footstep by the room's own ground (its label); outdoors, snowfall covers it (not water) and rain turns dirt to mud. A room without a
 *  label takes its terrain's. */
export function stepSound(locationType: string, cover: string, weather: string, ground?: Ground): SoundName {
  const g = ground ?? (cover !== 'outdoor' && locationType === 'Settlement' ? 'wood' : cover !== 'outdoor' || STONY.has(locationType) ? 'stone' : locationType === 'Mountains / Frozen North' ? 'snow' : 'dirt');
  if (cover === 'outdoor' && weather === 'snowfall' && g !== 'water') return 'step-snow';
  if (cover === 'outdoor' && (weather === 'rain' || weather === 'storm') && g === 'dirt') return 'step-mud';
  return `step-${g}`;
}
const STONY = new Set(['Caves / Undercity', 'Ruins', 'Stronghold', 'Sanctum']);
/** The one soft loop of what the room's picture shows (its particle read), the strongest first. */
const DETAIL: [string, string[]][] = [['lava', ['lava']], ['fire', ['flame', 'embers']], ['water', ['water', 'flow', 'spray']], ['steam', ['steam']], ['bubbles', ['bubbles']], ['drips', ['drips']], ['swarm', ['swarm']], ['arcs', ['arcs', 'sparks']]];
export const detailOf = (sources: readonly { type: string }[]): SoundName | undefined => { const d = DETAIL.find(([, types]) => sources.some(s => types.includes(s.type))); return d && `room-${d[0]}`; };
/** Whether a place's bed is the open air's (most of its rooms are not indoors), so it is muffled in its indoor rooms. */
export const openBed = (l: { rooms: readonly { cover: string }[] }): boolean => l.rooms.filter(r => r.cover === 'indoor').length * 2 < l.rooms.length;
/** A find's tune by its rarity word, Common to Mythic (E-0610, D-1103 point 1968: one rising call, longer and fuller each step). */
export const LOOT_SOUND = ['loot-common', 'loot-uncommon', 'loot-rare', 'loot-epic', 'loot-legendary', 'loot-mythic'] as const;
