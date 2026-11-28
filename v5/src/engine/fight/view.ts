// engine/fight/view: a merc's ability in numbers, as both UIs show it (D-1103 point 626, D-1149; display only). Every number is read off
// the fight's own entry (fightMerc: its 100% hit, cooldown, damage a second, type, mods) and the sim's own rules (sim.ts `use`: the damage
// part's share, the DoT, each effect's size; steps.ts: the merc acts on the first tick at or after its timer). Its hit on the front foe and
// the seconds between uses; its single-target damage a second on the front foe (the hit and its DoT, no crit, no place bonus: both
// change with the roll and the line); its damage type; each mod's name and what it does in plain words with its number.

import { P } from '../params';
import { ATTR_NAME, PASSIVE_MODS, isPassive, typeLabel, type DamageType } from '../data';
import type { FightMerc } from '../types';
import { abilityOf, MERC_USER, partsOf, ruleOf } from './abilities';
import { mercEvery } from './steps';

/** One mod as shown: its key (the icon's: 'to' an Element), its name ("Keen", "to Fire"), what it does; an Element's type. */
export interface ModView { mod: string; name: string; text: string; type?: DamageType }
/**
 * A merc's ability in numbers: `per` its hit on the front foe, `every` the seconds between its uses, `dot` the DoT that hit leaves on
 * it (its own and Poisonous's), `dps` its single-target damage a second ((per + dot) ÷ every), `hitText` "8 every 2s" (with its reach),
 * `dpsText` "4 a second", `gives` what its effect gives in numbers ('' for none), its type and label, its mods.
 */
export interface AbilityView {
  per: number; every: number; dot: number; dps: number; hitText: string; dpsText: string; gives: string;
  type: DamageType; typeText: string; mods: ModView[];
}

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** An amount as the fight log shows one (sim.ts num): whole numbers, one decimal below 10. */
const num = (x: number): string => (x < 10 ? String(r1(x)) : String(Math.round(x)));
const sec = (x: number): string => `${r1(x)}s`;
const pc = (x: number): string => `${Math.round(x * 100)}%`;

/** A mod in plain words with its number (P.foes.abilityMods, read as sim.ts `use` reads it; an improvised merc's effect sizes × fxK). */
function modText(f: FightMerc, mod: string): string {
  const AM = P.foes.abilityMods, K = f.improvised ? P.fight.improvised : 1, cd = f.cooldown, hps = f.dps;
  if (isPassive(mod)) return `+1 ${ATTR_NAME[PASSIVE_MODS[mod]]}`;
  switch (mod) {
    case 'Potent': return `hits ${pc(AM.Potent!.hit! - 1)} harder, already in its hit`;
    case 'Keen': return `crits ${pc(AM.Keen!.crit!)} more often, a crit hits ×${P.fight.critMult}`;
    case 'Quick': return `attacks ${pc(1 - AM.Quick!.cd!)} faster, already in its timer`;
    case 'Heavy': return `attacks ${pc(AM.Heavy!.cd! - 1)} slower but hits ×${AM.Heavy!.hit}, already in its hit and timer`;
    case 'Guarded': return `blocks ${num(AM.Guarded!.block! * hps * cd)} of the next hit it takes, each use`;
    case 'Leeching': return `heals itself ${num(AM.Leeching!.heal! * hps * cd)} each use`;
    case 'Poisonous': return `each hit poisons for ${pc(AM.Poisonous!.dot!)} more over ${P.foes.dotSeconds}s, already in its damage a second`;
    case 'Stunning': return `knocks the front foe's attack back ${sec(AM.Stunning!.knock! * K * cd)}`;
    case 'Weakening': return `the front foe hits ${pc(AM.Weakening!.weak! * K)} weaker for ${sec(AM.Weakening!.time! * cd)}`;
    case 'Strengthening': return `another ally hits ${pc(AM.Strengthening!.str! * K)} harder for ${sec(AM.Strengthening!.time! * cd)}`;
    case 'Berserking': return `hits up to ${pc(AM.Berserking!.scale!)} harder as it gets hurt`;
    case 'Executioner': return `hits up to ${pc(AM.Executioner!.scale!)} harder on hurt foes`;
    case 'Slow Start': return `hits ${pc(AM['Slow Start']!.step!)} harder each use, up to +${pc(AM['Slow Start']!.max!)}`;
    case 'Lumbering': { const L = AM.Lumbering!; return `hits ${pc(L.start!)} harder at first, ${pc(-L.step!)} less each use, down to +${pc(L.min!)}`; }
    default: return '';
  }
}

/** A merc's ability in numbers (see AbilityView), from its fight entry. */
export function abilityView(f: FightMerc): AbilityView {
  const R = ruleOf(f.ability), [p0, p1] = partsOf(f.ability, MERC_USER), K = f.improvised ? P.fight.improvised : 1, cd = f.cooldown;
  const has = (n: string): boolean => f.mods.some(x => x.mod === n), AM = P.foes.abilityMods;
  const per = f.hit * p0, every = mercEvery(cd);
  // sim.ts use: the DoT on a struck foe, the ability's own (its second part's share of the 100% hit) and Poisonous's (its share of this hit)
  const dot = (R.fx === 'dot' ? f.hit * p1 : 0) + (has('Poisonous') ? AM.Poisonous!.dot! * per : 0);
  const dps = (per + dot) / every;
  const dotText = dot > 0 ? `+${num(dot)} over ${P.foes.dotSeconds}s` : '';
  const at = `${num(per)} every ${sec(every)}`;
  const hitText = R.reach === 'all' ? `${at} to every foe${dotText ? ` (${dotText} on each)` : ''}`
    : R.reach === 'two' ? `${at} to each of the front two${dotText ? ` (${dotText} on each)` : ''}`
    : R.reach === 'cleave' ? `${at} (${[dotText, `${num(f.hit * p1)} to the next foe`].filter(Boolean).join(', ')})`
    : `${at}${dotText ? ` (${dotText})` : ''}`;
  // sim.ts use: a block or heal is its second part × its HPS (its damage a second) × its cooldown; the marks last its cooldown
  const give = num(p1 * f.dps * cd), them = R.fxAll ? 'every foe hit' : 'the foe';
  const gives: Record<string, string> = {
    block: `blocks ${give} of the next hit it takes`, ward: `blocks ${give} of the next hit on the front ally`,
    selfheal: `heals itself ${give}`, heal: `heals the most hurt ally ${give}`,
    brace: `takes ${pc(p1 * K)} less from the next hit`, spikes: `strikes back for ${num(p1 * f.hit)} the first time it is struck`,
    knock: `knocks ${R.fxAll ? "every foe's attack" : "the foe's attack"} back ${sec(p1 * K * cd)}`,
    weak: `${them} hits ${pc(p1 * K)} weaker for ${sec(cd)}`, mark: `the foe takes ${pc(p1 * K)} more from every ally for ${sec(cd)}`,
    rally: `the other allies attack ${sec(p1 * K * cd)} sooner`, inspire: `every other ally hits ${pc(p1 * K)} harder for ${sec(cd)}`,
    empower: `another ally hits ${pc(p1 * K)} harder for ${sec(cd)}`,
  };
  // sim.ts use: Execute and Berserk × (1 + scale × the share of HP lost: the target's, its own)
  const sc = abilityOf(f.ability).scale ?? 0;
  const scaled = R.scale === 'target' ? `hits up to ${pc(sc)} harder on a nearly dead foe` : R.scale === 'own' ? `hits up to ${pc(sc)} harder when it is nearly down` : '';
  return {
    per, every, dot, dps, hitText, dpsText: `${num(dps)} a second`, gives: (R.fx ? gives[R.fx] : undefined) ?? scaled,
    type: f.type, typeText: typeLabel(f.type),
    mods: f.mods.map(x => (x.mod === 'to'
      ? { mod: 'to', name: `to ${typeLabel(x.type)}`, text: `its damage turns ${typeLabel(x.type)} and hits ${pc(AM.Element!.hit! - 1)} harder, already in its hit`, type: x.type }
      : { mod: x.mod, name: x.mod, text: modText(f, x.mod) })),
  };
}

/** One line for the text UI: "8 every 2s, 4 a second (single target) · Physical · heals … · mods: Keen (crits 10% more often)". */
export function abilityLine(v: AbilityView): string {
  return [`${v.hitText}, ${v.dpsText} (single target)`, v.typeText, v.gives, v.mods.length ? `mods: ${v.mods.map(m => `${m.name} (${m.text})`).join(', ')}` : '']
    .filter(Boolean).join(' · ');
}
