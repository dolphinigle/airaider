// engine/names/moves: a merc's move name from parts (E-0479; the designer, 2026-12-09: "move names: modifier: have like 150 for every
// personality and every ability mod, action word list also best if we can get 100 ish for each (COMBAT STYLE x move name)"). The front word
// comes from the merc's nature (a personality trait) or the move's mod, the rest from the move as done in its style: "Furious Rank Breaker".
// It is the offline game's name (the fight call's fallback) and the AI's one dealt example. Hashed, never the rng.

import MODIFIERS from '../data/pools/move-modifiers.json';
import ACTIONS from '../data/pools/move-actions.json';
import { FOE_ABILITIES } from '../data/foes';
import type { Merc } from '../types';
import { hash } from '../util';

const MOD = MODIFIERS as Record<string, string[]>, ACT = ACTIONS as Record<string, string[]>;
const words = (x: string): string[] => x.toLowerCase().split(/[ -]/);

/** The name of move `ability` done in `style` by merc `m` with `mods` (mod names), or undefined when the pools hold no parts for it. */
export function pooledMoveName(seed: number, m: Pick<Merc, 'id' | 'traits'>, skill: string, style: string | undefined, ability: string, mods: readonly string[]): string | undefined {
  const move = FOE_ABILITIES[ability]?.name ?? ability, acts = style ? ACT[`${skill}/${style}/${move}`] : undefined;
  if (!acts?.length) return undefined;
  const k = `${seed}:${m.id}:${skill}:${ability}`, act = acts[hash(`${k}:act`) % acts.length]!;
  // the front word's sources: the move's mods and the merc's personality, each a pool key; a word sharing a word with the action is passed over
  const from = [...mods, ...m.traits.filter(t => t.kind === 'personality').map(t => t.name)].filter(x => MOD[x]?.length);
  if (!from.length) return act;
  const pool = MOD[from[hash(`${k}:from`) % from.length]!]!, start = hash(`${k}:mod`) % pool.length;
  for (let i = 0; i < pool.length; i++) {
    const w = pool[(start + i) % pool.length]!;
    if (!words(w).some(x => words(act).includes(x))) return `${w} ${act}`;
  }
  return act;
}

