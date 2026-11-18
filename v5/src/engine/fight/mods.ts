// engine/fight/mods: the quest mods' stars (D-1000, D-1001): a starred mod's bite read from its star, for the sim, the estimate and
// both UIs' chips. Pure reads of P.fight.modStars.

import { P } from '../params';
import type { StarredMod } from '../data';
import type { FightInput, Quest } from '../types';

/** A star table's value at a (half) star: 1★ to 5★, linear between whole stars, clamped (D-1000). */
export function starValue(key: string, star: number): number {
  const t = P.fight.modStars[key];
  if (!t?.length) return 0;
  const x = Math.max(1, Math.min(t.length, star)) - 1, i = Math.floor(x), f = x - i;
  return i + 1 < t.length ? t[i]! + (t[i + 1]! - t[i]!) * f : t[i]!;
}
/** A mod's star on a card or a fight (absent: 1★). */
export const modStar = (q: Pick<Quest, 'stars'> | Pick<FightInput, 'stars'>, mod: StarredMod): number => q.stars?.[mod] ?? 1;
/** A mod's value on a fight: its table at the fight's star for it. */
export const modValue = (q: Pick<FightInput, 'stars'>, key: string, mod: StarredMod = key as StarredMod): number => starValue(key, modStar(q, mod));

/** The mod chip's text for both UIs: a starred mod's bite in plain words at its star (D-1000: the chip shows the star in its rarity colour). */
export function modText(mod: string, star: number): string {
  const pc = (k: string): string => `${Math.round(starValue(k, star) * 100)}%`;
  switch (mod) {
    case 'Regenerating': return `foes heal ${pc('Regenerating')} of their max HP a second`;
    case 'Vampiric': return `foes heal ${pc('Vampiric')} of the damage they deal`;
    case 'Evasive': return `the next hit on each foe −${pc('Evasive cut')}, back every ${starValue('Evasive every', star)} s`;
    case 'Thorns': return `Melee and Ranged hits hurt the attacker ${pc('Thorns')} of the foe's hit`;
    case 'Mirrored': return `Magic and Spirit hits hurt the attacker ${pc('Mirrored')} of the foe's hit`;
    case 'Volatile': return `a slain foe bursts on the front merc for ${pc('Volatile')} of its max HP`;
    case 'Ethereal': return `foes take ${pc('Ethereal')} less physical damage`;
    case 'Venomous': return `foe hits poison a merc: ${pc('Venomous')} of its max HP a second`;
    case 'Ambush': return `the squad acts at half speed for the first ${starValue('Ambush', star)} s`;
    case 'Swarm': return `five foes, the first a Guardian with ${starValue('Swarm', star)}x a foe's HP`;
    case 'Resist': return `damage of that element x${Math.round(starValue('Resist', star) * 100) / 100}`;
    case 'Single target': return 'one big foe';
    default: return '';
  }
}

/** D-1000: a card's mods as chips for both UIs, in card order: the mod, its star (null: unstarred, Single target) and its bite in words. */
export interface ModChip { mod: string; star: number | null; text: string }
export function modChips(q: Pick<Quest, 'mods' | 'stars'>): ModChip[] {
  return q.mods.filter(m => m !== 'Boss').map(m => {
    const starred = m !== 'Single target', star = starred ? modStar(q, m as StarredMod) : null;
    return { mod: m, star, text: modText(m, star ?? 1) };
  });
}
