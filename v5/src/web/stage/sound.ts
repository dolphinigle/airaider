// The stage's sound hook (D-1115): the stage plays nothing itself; it emits named events whose names are E-0405's sounds.json events (loops: ambience.json, `amb:<dir>` and `wx:<kind>`)
// (files in /home/irvan/airaider-assets/sound/picked/), and whoever owns the audio maps them to takes. Loops come as a start and a stop.

import { locationAt } from '../../engine/data/locations';

export type SoundName =
  | 'hit-flesh' | 'hit-metal' | 'hit-wood' | 'hit-stone' | 'hit-jelly' | 'hit-bone' | 'hit-small' | 'hit-medium' | 'hit-big' | 'crit' | 'miss'
  | 'swing-light' | 'swing-heavy' | 'shot-bow' | 'throw' | 'bomb'
  | 'cast-physical' | 'cast-fire' | 'cast-frost' | 'cast-storm' | 'cast-dark' | 'cast-spirit'
  | 'heal' | 'ward' | 'buff' | 'debuff-weaken' | 'debuff-poison' | 'debuff-stun' | 'debuff-mark'
  | 'kill' | 'merc-downed' | 'boss-death' | 'cutin' | 'cry-man' | 'cry-woman' | 'cry-monster'
  | 'check-step' | 'roll-tick' | 'pass' | 'fail' | 'lock-open' | 'chest' | 'door' | 'coins-few' | 'coins-pile'
  | 'loot-common' | 'loot-uncommon' | 'loot-rare' | 'loot-epic' | 'loot-legendary' | 'loot-mythic' | 'bag'
  | 'step-dirt' | 'step-stone' | 'step-wood' | 'step-snow' | 'step-mud' | 'rustle' | 'thunder' | 'fire'
  // The loops (E-0405 ambience.json, D-1103 points 301-305): one bed per LOCATION and one per weather kind.
  | `amb:${string}` | `wx:${string}`;

/** once: a one-shot; loop-start / loop-stop: a loop (ambience, weather); muffled: heard from indoors (sounds.json: "indoor rooms play it quieter") */
export interface SoundCue { name: SoundName; kind: 'once' | 'loop-start' | 'loop-stop'; volume?: number; muffled?: boolean }
export type SoundHook = (cue: SoundCue) => void;

/** The place's steady ambience bed. A painted addition uses its former stand-in's bed in the same terrain. */
export const ambOf = (dir: string): SoundName => `amb:${locationAt(dir)?.ambienceDir ?? dir}`;
/** The weather layer's loop: ambience.json `weather[<kind>]` (one take per kind, point 301); clear has none. A storm's thunder is the one-shot 'thunder'. */
export const wxOf = (weather: string): SoundName | undefined => (weather && weather !== 'clear' ? `wx:${weather}` : undefined);
/** A footstep by the ground under the room: snow when it snows outside, mud in the rain or by water, wood in a settlement's rooms, stone under a roof and in the stony places, else dirt. */
export function stepSound(locationType: string, cover: string, weather: string): SoundName {
  const outside = cover !== 'indoor';
  if (outside && weather === 'snowfall') return 'step-snow';
  if (cover === 'outdoor' && (weather === 'rain' || weather === 'storm' || locationType === 'Waterside')) return 'step-mud';
  if (cover !== 'outdoor' && locationType === 'Settlement') return 'step-wood';
  if (cover !== 'outdoor' || ['Caves / Undercity', 'Ruins', 'Stronghold', 'Sanctum'].includes(locationType)) return 'step-stone';
  return locationType === 'Mountains / Frozen North' ? 'step-snow' : 'step-dirt';
}
/** A find's tune by its rarity word, Common to Mythic (E-0610, D-1103 point 1968: one rising call, longer and fuller each step). */
export const LOOT_SOUND = ['loot-common', 'loot-uncommon', 'loot-rare', 'loot-epic', 'loot-legendary', 'loot-mythic'] as const;
/** A hit's sound by the target's material (the unit effects' material table). */
export const HIT_SOUND: Record<string, SoundName> = { flesh: 'hit-flesh', bone: 'hit-bone', stone: 'hit-stone', slime: 'hit-jelly', plant: 'hit-wood', spirit: 'hit-small' };
