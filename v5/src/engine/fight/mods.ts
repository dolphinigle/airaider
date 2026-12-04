// engine/fight/mods.ts: the quest's counter mods in words (R99, Enemy Mods sections 4-5) for the sim's readers, the estimate and both UIs'
// chips; the enemy type's Resist, a flat x0.5 with no star (D-1185). Pure reads of P.fight.counter, P.fight.typeResist and P.items.

import { P } from '../params';
import type { Quest } from '../types';
import { balancedMerc, effectiveness } from './foes';

type Card = Pick<Quest, 'difficulty' | 'level'>;
const pc = (x: number): string => `${Math.round(x * 100)}%`;
/**
 * R99: a counter mod's bite left on, in plain words with the card's whole numbers (both UIs): Regenerating from the balanced merc's damage
 * a second at the card (R93-R94; the fight reads the squad's own), Vampiric's (1 + E) ÷ 3 at the card. The Resist a flat x0.5 (D-1185).
 */
export function modText(mod: string, q?: Card): string {
  const C = P.fight.counter, L = P.foes.length;
  const card = q ?? null, Y = card ? Math.round(balancedMerc(card.difficulty, card.level).Y) : 0;
  switch (mod) {
    case 'Regenerating': return `each foe heals ${card ? `about ${Math.round(C.regen * Y)}` : 'a merc\'s damage'} a second (your average merc's damage a second)`;
    case 'Vampiric': return `the damage foes deal heals the most hurt foe ${card ? pc((1 + effectiveness(card.difficulty, card.level)) / C.vampDiv) : 'part'} of it`;
    case 'Thorns': return `a Melee or Ranged hit hurts its attacker ${pc(C.reflect)} of that foe's hit`;
    case 'Mirrored': return `a Magic or Spirit hit hurts its caster ${pc(C.reflect)} of that foe's hit`;
    case 'Ethereal': return `foes take ${pc(C.ethereal)} damage from Melee and Ranged`;
    case 'Ambush': return `the squad acts at half speed for the first ${L.normal} s of each fight (${L.boss} s in the boss fight)`;
    case 'Fire-touched': case 'Frost-touched': case 'Storm-touched': return `the foes deal ${mod.split('-')[0]} damage, ×${C.touched}`;
    case 'Iron-skinned': case 'Hex-skinned': case 'Radiant-skinned': return `foes take ${pc(C.skin)} of all damage until a bomb breaks the skin`;
    case 'Resist': return `damage of that element x${P.fight.typeResist}`;
    default: return '';
  }
}

/** D-1103 point 969: a counter mod's bite in a few words, for the picked poster's chip (modText the full line in its tip). */
export function modShort(mod: string): string {
  const C = P.fight.counter;
  switch (mod) {
    case 'Regenerating': return 'foes heal over time';
    case 'Vampiric': return 'foes heal as they hit';
    case 'Thorns': return `melee & ranged hits hurt the hitter`;
    case 'Mirrored': return `magic & spirit hits hurt the caster`;
    case 'Ethereal': return `melee & ranged deal ×${C.ethereal}`;
    case 'Ambush': return 'the squad starts slow';
    case 'Fire-touched': case 'Frost-touched': case 'Storm-touched': return `foes hit ×${C.touched}`;
    case 'Iron-skinned': case 'Hex-skinned': case 'Radiant-skinned': return 'tough until a bomb';
    default: return '';
  }
}

/** R99: a card's counter mods as chips for both UIs, in card order: the mod (no star: R99) and its bite in words. */
export interface ModChip { mod: string; text: string }
export const modChips = (q: Pick<Quest, 'mods' | 'difficulty' | 'level'>): ModChip[] => q.mods.map(m => ({ mod: m, text: modText(m, q) }));
