// The stage's sound hook (D-1115): the stage plays nothing itself; it emits named events whose names are E-0405's sounds.json events
// (files in /home/irvan/airaider-assets/sound/picked/), and whoever owns the audio maps them to takes. Loops come as a start and a stop.

export type SoundName =
  | 'hit-flesh' | 'hit-metal' | 'hit-wood' | 'hit-stone' | 'hit-jelly' | 'hit-bone' | 'hit-small' | 'hit-medium' | 'hit-big' | 'crit' | 'miss'
  | 'swing-light' | 'swing-heavy' | 'shot-bow' | 'throw' | 'bomb'
  | 'cast-physical' | 'cast-fire' | 'cast-frost' | 'cast-storm' | 'cast-dark' | 'cast-spirit'
  | 'heal' | 'ward' | 'buff' | 'debuff-weaken' | 'debuff-poison' | 'debuff-stun' | 'debuff-mark'
  | 'kill' | 'merc-downed' | 'boss-death' | 'cutin' | 'cry-man' | 'cry-woman' | 'cry-monster'
  | 'check-step' | 'roll-tick' | 'pass' | 'fail' | 'lock-open' | 'chest' | 'door' | 'coins-few' | 'coins-pile'
  | 'loot-common' | 'loot-rare' | 'loot-epic' | 'loot-legendary' | 'bag'
  | 'step-dirt' | 'step-stone' | 'step-wood' | 'step-snow' | 'step-mud' | 'rustle'
  | 'amb-wilderness' | 'amb-mountains' | 'amb-caves' | 'amb-waterside' | 'amb-wastes' | 'amb-ruins' | 'amb-settlement' | 'amb-stronghold' | 'amb-sanctum' | 'amb-otherworld'
  | 'wx-rain' | 'wx-storm' | 'wx-wind' | 'wx-fog' | 'wx-snow' | 'fire';

/** once: a one-shot; loop-start / loop-stop: a loop (ambience, weather); muffled: heard from indoors (sounds.json: "indoor rooms play it quieter") */
export interface SoundCue { name: SoundName; kind: 'once' | 'loop-start' | 'loop-stop'; volume?: number; muffled?: boolean }
export type SoundHook = (cue: SoundCue) => void;

/** The ambience loop of a location type (sounds.json amb-*). */
export const AMB: Record<string, SoundName> = {
  Wilderness: 'amb-wilderness', 'Mountains / Frozen North': 'amb-mountains', 'Caves / Undercity': 'amb-caves', Waterside: 'amb-waterside', Wastes: 'amb-wastes',
  Ruins: 'amb-ruins', Settlement: 'amb-settlement', Stronghold: 'amb-stronghold', Sanctum: 'amb-sanctum', Otherworld: 'amb-otherworld',
};
/** The weather layer's loop (sounds.json wx-*); clear has none. A storm's thunder is the one-shot 'wx-storm'. */
export const WX: Record<string, SoundName | undefined> = {
  rain: 'wx-rain', storm: 'wx-storm', snowfall: 'wx-snow', cold: 'wx-snow', fog: 'wx-fog', gloom: 'wx-fog', sandstorm: 'wx-wind', ashfall: 'wx-wind', dusty: 'wx-wind', smoky: 'fire',
};
/** A footstep by the ground under the room: snow when it snows outside, mud in the rain or by water, wood in a settlement's rooms, stone under a roof and in the stony places, else dirt. */
export function stepSound(locationType: string, cover: string, weather: string): SoundName {
  const outside = cover !== 'indoor';
  if (outside && weather === 'snowfall') return 'step-snow';
  if (cover === 'outdoor' && (weather === 'rain' || weather === 'storm' || locationType === 'Waterside')) return 'step-mud';
  if (cover !== 'outdoor' && locationType === 'Settlement') return 'step-wood';
  if (cover !== 'outdoor' || ['Caves / Undercity', 'Ruins', 'Stronghold', 'Sanctum'].includes(locationType)) return 'step-stone';
  return locationType === 'Mountains / Frozen North' ? 'step-snow' : 'step-dirt';
}
/** A hit's sound by the target's material (the unit effects' material table). */
export const HIT_SOUND: Record<string, SoundName> = { flesh: 'hit-flesh', bone: 'hit-bone', stone: 'hit-stone', slime: 'hit-jelly', plant: 'hit-wood', spirit: 'hit-small' };
