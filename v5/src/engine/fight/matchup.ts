// engine/fight/matchup: the quest trait chips (D-0556 item 7, D-0561 item 9). One pure function reads the fields the fight
// reads (the class rule, the move, the mods, the damage type) and says good or bad with a reason for a merc on a quest; a chip
// exists only where a fight rule does. Both UIs print them in the squad picker; the quest card prints traitWants.

import { P } from '../params';
import { typeLabel, type DamageType } from '../data';
import type { FightMerc, Quest } from '../types';
import { rulesOf } from './classes';
import { modValue } from './mods';

export interface Matchup { trait: string; good: boolean; why: string }
type QuestTraits = Pick<Quest, 'mods' | 'weak' | 'resist' | 'immune' | 'difficulty'> & Partial<Pick<Quest, 'stars'>>;

/** A merc's chips on a quest: one per quest trait one of its fight rules answers (good) or suffers from (bad). D-1001: the new mods too. */
export function matchups(m: FightMerc, q: QuestTraits): Matchup[] {
  const R = rulesOf(m.move), has = (x: string): boolean => m.mods.some(y => y.mod === x), out: Matchup[] = [];
  const add = (trait: string, good: boolean, why: string): void => { out.push({ trait, good, why }); };
  const phys = m.cls === 'Melee' || m.cls === 'Ranged';
  for (const mod of q.mods) {
    if (mod === 'Swarm') {
      if (R.all) add(mod, true, 'hits every foe, past the Guardian');
      else if (R.two) add(mod, true, 'hits two foes');
      else if (R.cleave) add(mod, true, 'cleaves into the next foe');
      else if (has('Cleaving')) add(mod, true, 'Cleaving: spills onto every foe');
      else if (!R.weakest) add(mod, false, 'stuck on the Guardian');
    } else if (mod === 'Single target') {
      if (has('Focused')) add(mod, true, 'Focused: strong against a lone foe');
      else if (R.all) add(mod, false, 'its blast is made for many foes');
    } else if (mod === 'Evasive') {
      if (R.sure) add(mod, true, 'never dodged');
      else if (has('Accurate')) add(mod, true, 'Accurate: never dodged');
      else if (m.cooldown >= modValue(q, 'Evasive every', 'Evasive')) add(mod, false, 'slow hits: each one shrugged off');
    } else if (mod === 'Thorns' || mod === 'Mirrored') {
      const hit = (mod === 'Thorns') === phys;
      if (!hit) add(mod, true, mod === 'Thorns' ? 'Magic and Spirit hits are not reflected' : 'Melee and Ranged hits are not reflected');
      else if (has('Warded')) add(mod, true, 'Warded: ignores thorns');
      else add(mod, false, mod === 'Thorns' ? 'its hits are reflected' : 'its spells are reflected');
    } else if (mod === 'Regenerating') {
      if (R.noHeal || has('Wounding')) add(mod, true, 'stops their healing');
      else if (R.all) add(mod, false, 'spreads its damage');
    } else if (mod === 'Ethereal') {
      if (m.type !== 'Physical') add(mod, true, `deals ${typeLabel(m.type)}, not physical`);
      else add(mod, false, 'physical hits pass through');
    } else if (mod === 'Volatile') {
      if (!phys || m.cls === 'Ranged') add(mod, true, 'kills from the back');
    } else if (mod === 'Venomous' || mod === 'Ambush') {
      if (R.heal || R.regrow || R.ward) add(mod, true, 'keeps the squad standing');
    }
  }
  if (m.type && q.weak && m.type === q.weak) add(`Weak to ${typeLabel(q.weak)}`, true, `deals ${typeLabel(m.type)}`);
  if (m.type && q.resist && m.type === q.resist) add(`Resists ${typeLabel(q.resist)}`, false, `deals ${typeLabel(m.type)}`);
  if (has('Slayer')) add('Boss', true, 'Slayer: strong against the boss');
  if ((q.difficulty === 'hard' || q.difficulty === 'nightmare') && (R.heal || R.regrow || R.ward)) add('Long quest', true, 'keeps the squad standing');
  return out;
}

/** The quest card's line per trait: which classes it wants (D-0556 item 7); D-1001: and the item that counters it. */
export function traitWants(q: QuestTraits): { trait: string; wants: string }[] {
  const W: Record<string, string> = {
    Swarm: 'wants hits on every foe (Magic, bombs, Explosion)', 'Single target': 'wants Melee and Ranged (one big foe)', Evasive: 'wants Ranged (never dodged); Paralytic Poison counters it',
    Thorns: 'hurts Melee and Ranged; Corrosive Poison counters it', Mirrored: 'hurts Magic and Spirit; Null ward counters it', Regenerating: 'Withering rite counters it; Withering Blast and Wounding slow it',
    Vampiric: 'Venom counters it', Venomous: 'Purifying incense counters it', Ambush: 'Vigil charm counters it', Volatile: 'Numbing Poison counters it; Ranged and Magic kill from the back',
    Ethereal: 'wants elemental damage; Soulbane Poison counters it',
  };
  const out: { trait: string; wants: string }[] = q.mods.filter(m => W[m]).map(m => ({ trait: m, wants: W[m]! }));
  const t = (x: DamageType | null): string => typeLabel(x);
  if (q.weak) out.push({ trait: `Weak to ${t(q.weak)}`, wants: `wants ${t(q.weak)} damage (x${P.fight.typeWeak})` });
  if (q.resist) out.push({ trait: `Resists ${t(q.resist)}`, wants: `${t(q.resist)} damage x${Math.round(modValue(q, 'Resist') * 100) / 100}` });
  if (q.difficulty === 'hard' || q.difficulty === 'nightmare') out.push({ trait: 'Long quest', wants: 'Spirit pays (heals and wards)' });
  return out;
}
