// engine/fight/matchup: the quest trait chips (D-0556 item 7, D-0561 item 9). One pure function reads the fields the fight
// reads (the class rule, the move, the mods, the damage type) and says good or bad with a reason for a merc on a quest; a chip
// exists only where a fight rule does. Both UIs print them in the squad picker; the quest card prints traitWants.

import { P } from '../params';
import { BATTLE_ITEMS, typeLabel, type DamageType } from '../data';
import type { FightMerc, Quest } from '../types';
import { rulesOf } from './classes';
import { modValue } from './mods';

export interface Matchup { trait: string; good: boolean; why: string }
type QuestTraits = Pick<Quest, 'mods' | 'weak' | 'resist' | 'immune' | 'difficulty'> & Partial<Pick<Quest, 'stars'>>;

/** A merc's chips on a quest: one per quest trait one of its fight rules answers (good) or suffers from (bad); R99: the counter mods. */
export function matchups(m: FightMerc, q: QuestTraits): Matchup[] {
  const R = rulesOf(m.move), has = (x: string): boolean => m.mods.some(y => y.mod === x), out: Matchup[] = [];
  const add = (trait: string, good: boolean, why: string): void => { out.push({ trait, good, why }); };
  const phys = m.cls === 'Melee' || m.cls === 'Ranged';
  for (const mod of q.mods) {
    // R99: the counter mods a merc's own rules answer or suffer (the counter item answers them all: traitWants names it)
    if (mod === 'Thorns' || mod === 'Mirrored') {
      const hit = (mod === 'Thorns') === phys;
      if (!hit) add(mod, true, mod === 'Thorns' ? 'Magic and Spirit hits are not reflected' : 'Melee and Ranged hits are not reflected');
      else if (has('Warded')) add(mod, true, 'Warded: ignores thorns');
      else add(mod, false, mod === 'Thorns' ? 'its hits are reflected' : 'its spells are reflected');
    } else if (mod === 'Regenerating') {
      if (R.noHeal || has('Wounding')) add(mod, true, 'stops their healing');
      else if (R.all) add(mod, false, 'spreads its damage');
    } else if (mod === 'Ethereal') {
      if (!phys) add(mod, true, `${m.cls} hits land whole`);
      else add(mod, false, 'Melee and Ranged hits pass through by half');
    } else if (mod === 'Vampiric' || mod === 'Ambush' || mod.endsWith('-touched')) {
      if (R.heal || R.regrow || R.ward) add(mod, true, 'keeps the squad standing');
    }
  }
  if (m.type && q.weak && m.type === q.weak) add(`Weak to ${typeLabel(q.weak)}`, true, `deals ${typeLabel(m.type)}`);
  if (m.type && q.resist && m.type === q.resist) add(`Resists ${typeLabel(q.resist)}`, false, `deals ${typeLabel(m.type)}`);
  if (has('Slayer')) add('Boss', true, 'Slayer: strong against the boss');
  if ((q.difficulty === 'hard' || q.difficulty === 'nightmare') && (R.heal || R.regrow || R.ward)) add('Long quest', true, 'keeps the squad standing');
  return out;
}

/** The quest card's line per trait: which classes it wants (D-0556 item 7); R99: and the item that answers it. */
export function traitWants(q: QuestTraits): { trait: string; wants: string }[] {
  // R99: each counter mod's answer, its one T3 item (squad-wide, carrier down or not), and what else it hurts or spares
  const answer = (mod: string): string => { const d = BATTLE_ITEMS.find(x => x.mod === mod); return d ? `${d.name} (${d.who}) answers it` : ''; };
  const W: Record<string, string> = {
    Thorns: 'hurts Melee and Ranged', Mirrored: 'hurts Magic and Spirit', Regenerating: 'Withering Blast and Wounding slow it', Ethereal: 'halves Melee and Ranged',
    Vampiric: 'feeds on the damage it deals', Ambush: 'a slow start', 'Fire-touched': 'heavy Fire hits', 'Frost-touched': 'heavy Frost hits', 'Storm-touched': 'heavy Storm hits',
    'Iron-skinned': 'takes a third less until its bomb breaks it', 'Hex-skinned': 'takes a third less until its bomb breaks it', 'Radiant-skinned': 'takes a third less until its bomb breaks it',
  };
  const out: { trait: string; wants: string }[] = q.mods.map(m => ({ trait: m, wants: [W[m], answer(m)].filter(Boolean).join('; ') }));
  const t = (x: DamageType | null): string => typeLabel(x);
  if (q.weak) out.push({ trait: `Weak to ${t(q.weak)}`, wants: `wants ${t(q.weak)} damage (x${P.fight.typeWeak})` });
  if (q.resist) out.push({ trait: `Resists ${t(q.resist)}`, wants: `${t(q.resist)} damage x${Math.round(modValue(q, 'Resist') * 100) / 100}` });
  if (q.difficulty === 'hard' || q.difficulty === 'nightmare') out.push({ trait: 'Long quest', wants: 'Spirit pays (heals and wards)' });
  return out;
}
