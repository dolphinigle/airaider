// engine/fight/mods: the quest's counter mods in words (R99, Enemy Mods sections 4-5) for the sim's readers, the estimate and both UIs'
// chips; the enemy type's Resist star (D-1000, the one star left). Pure reads of P.fight.counter, P.items and P.fight.modStars.

import { P } from '../params';
import type { StarredMod } from '../data';
import type { FightInput, Quest } from '../types';
import { balancedMerc, effectiveness } from './foes';

/** A star table's value at a (half) star: 1★ to 5★, linear between whole stars, clamped (D-1000). */
export function starValue(key: string, star: number): number {
  const t = P.fight.modStars[key];
  if (!t?.length) return 0;
  const x = Math.max(1, Math.min(t.length, star)) - 1, i = Math.floor(x), f = x - i;
  return i + 1 < t.length ? t[i]! + (t[i + 1]! - t[i]!) * f : t[i]!;
}
/** The Resist's star on a card or a fight (absent: 1★). */
export const modStar = (q: Pick<Quest, 'stars'> | Pick<FightInput, 'stars'>, mod: StarredMod): number => q.stars?.[mod] ?? 1;
/** The Resist's value on a fight: its table at the fight's star. */
export const modValue = (q: Pick<FightInput, 'stars'>, key: string, mod: StarredMod = key as StarredMod): number => starValue(key, modStar(q, mod));

type Card = Pick<Quest, 'difficulty' | 'level'>;
const pc = (x: number): string => `${Math.round(x * 100)}%`;
/**
 * R99: a counter mod's bite left on, in plain words with the card's whole numbers (both UIs): Regenerating from the balanced merc's damage
 * a second at the card (R93-R94; the fight reads the squad's own), Vampiric's (1 + E) ÷ 3 at the card. The Resist reads its star.
 */
export function modText(mod: string, q: Card | number): string {
  const C = P.fight.counter, L = P.foes.length;
  const card = typeof q === 'number' ? null : q, Y = card ? Math.round(balancedMerc(card.difficulty, card.level).Y) : 0;
  switch (mod) {
    case 'Regenerating': return `each foe heals ${card ? `about ${Math.round(C.regen * Y)}` : 'a merc\'s damage'} a second (your average merc's damage a second)`;
    case 'Vampiric': return `the damage foes deal heals the most hurt foe ${card ? pc((1 + effectiveness(card.difficulty, card.level)) / C.vampDiv) : 'part'} of it`;
    case 'Thorns': return `a Melee or Ranged hit hurts its attacker ${pc(C.reflect)} of that foe's hit`;
    case 'Mirrored': return `a Magic or Spirit hit hurts its caster ${pc(C.reflect)} of that foe's hit`;
    case 'Ethereal': return `foes take ${pc(C.ethereal)} damage from Melee and Ranged`;
    case 'Ambush': return `the squad acts at half speed for the first ${L.normal} s of each fight (${L.boss} s in the boss fight)`;
    case 'Fire-touched': case 'Frost-touched': case 'Storm-touched': return `the foes deal ${mod.split('-')[0]} damage, ×${C.touched}`;
    case 'Iron-skinned': case 'Hex-skinned': case 'Radiant-skinned': return `foes take ${pc(C.skin)} of all damage until a bomb breaks the skin`;
    case 'Resist': return `damage of that element x${Math.round(starValue('Resist', typeof q === 'number' ? q : 1) * 100) / 100}`;
    default: return '';
  }
}

/** R99: a card's counter mods as chips for both UIs, in card order: the mod (no star: R99) and its bite in words. */
export interface ModChip { mod: string; star: number | null; text: string }
export const modChips = (q: Pick<Quest, 'mods' | 'difficulty' | 'level'>): ModChip[] => q.mods.map(m => ({ mod: m, star: null, text: modText(m, q) }));
