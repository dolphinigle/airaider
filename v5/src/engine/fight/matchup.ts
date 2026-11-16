// engine/fight/matchup: the quest trait chips (D-0556 item 7, D-0561 item 9). One pure function reads the fields the fight
// reads (the class rule, the move, the mods, the damage type) and says good or bad with a reason for a merc on a quest; a chip
// exists only where a fight rule does. Both UIs print them in the squad picker; the quest card prints traitWants.

import { P } from '../params';
import { typeLabel, type DamageType } from '../data';
import type { FightMerc, Quest } from '../types';
import { rulesOf } from './classes';

export interface Matchup { trait: string; good: boolean; why: string }
type QuestTraits = Pick<Quest, 'mods' | 'weak' | 'resist' | 'immune' | 'difficulty'>;

/** A merc's chips on a quest: one per quest trait one of its fight rules answers (good) or suffers from (bad). */
export function matchups(m: FightMerc, q: QuestTraits): Matchup[] {
  const R = rulesOf(m.move), has = (x: string): boolean => m.mods.some(y => y.mod === x), out: Matchup[] = [];
  const add = (trait: string, good: boolean, why: string): void => { out.push({ trait, good, why }); };
  for (const mod of q.mods) {
    if (mod === 'Swarm') {
      if (R.all) add(mod, true, 'hits every foe');
      else if (R.two) add(mod, true, 'hits two foes');
      else if (R.cleave) add(mod, true, 'cleaves into the next foe');
      else if (has('Cleaving')) add(mod, true, 'Cleaving: spills onto every foe');
    } else if (mod === 'Single target') {
      if (has('Focused')) add(mod, true, 'Focused: strong against a lone foe');
      else if (R.all) add(mod, false, 'its blast is made for many foes');
    } else if (mod === 'Evasive') {
      if (R.sure) add(mod, true, 'never dodged');
      else if (has('Accurate')) add(mod, true, 'Accurate: never dodged');
      else if (m.cooldown >= P.fight.evasiveEvery) add(mod, false, 'slow hits: each one shrugged off');
    } else if (mod === 'Thorns') {
      if (!R.touch) add(mod, true, 'never touches');
      else if (has('Warded')) add(mod, true, 'Warded: ignores thorns');
      else add(mod, false, 'touches: hurt by thorns');
    } else if (mod === 'Regenerating') {
      if (R.noHeal || has('Wounding')) add(mod, true, 'stops their healing');
      else if (R.all) add(mod, false, 'spreads its damage');
    }
  }
  if (m.type && q.weak && m.type === q.weak) add(`Weak to ${typeLabel(q.weak)}`, true, `deals ${typeLabel(m.type)}`);
  if (m.type && q.resist && m.type === q.resist) add(`${q.immune ? 'Immune' : 'Resists'} ${typeLabel(q.resist)}`, false, `deals ${typeLabel(m.type)}`);
  if (has('Slayer')) add('Boss', true, 'Slayer: strong against the boss');
  if ((q.difficulty === 'hard' || q.difficulty === 'nightmare') && (R.heal || R.regrow || R.ward)) add('Long quest', true, 'keeps the squad standing');
  return out;
}

/** The quest card's line per trait: which classes it wants (D-0556 item 7). */
export function traitWants(q: QuestTraits): { trait: string; wants: string }[] {
  const W: Record<string, string> = {
    Swarm: 'wants Magic (hits every foe)', 'Single target': 'wants Melee and Ranged (one big foe)', Evasive: 'wants Ranged (never dodged)',
    Thorns: 'hurts Melee and mercs with no combat skill (they touch)', Regenerating: 'wants focused hits; Withering Blast and Wounding stop it',
  };
  const out: { trait: string; wants: string }[] = q.mods.filter(m => W[m]).map(m => ({ trait: m, wants: W[m]! }));
  const t = (x: DamageType | null): string => typeLabel(x);
  if (q.weak) out.push({ trait: `Weak to ${t(q.weak)}`, wants: `wants ${t(q.weak)} damage` });
  if (q.resist) out.push({ trait: `${q.immune ? 'Immune to' : 'Resists'} ${t(q.resist)}`, wants: `${q.immune ? 'takes nothing from' : 'takes half from'} ${t(q.resist)}` });
  if (q.difficulty === 'hard' || q.difficulty === 'nightmare') out.push({ trait: 'Long quest', wants: 'Spirit pays (heals and wards)' });
  return out;
}
