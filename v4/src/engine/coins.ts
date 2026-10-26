// D-0218: which attribute(s) a skill or ability flips, and the coin sum spelled out. One place for both UIs; the rule itself is
// coinParts (battle, damage.ts) and checkParts (checks, career.ts) (D-0069, D-0074, D-0163). Display only.

import type { Ability, Stat, Unit } from './types';
import { CHECK_SKILLS, SKILLS } from './data/abilities';
import { coinParts } from './fight/damage';
import { attrsByValue, stat } from './fight/core';
import { P } from './params';
import { checkParts } from './campaign/career';
import { skillLabel } from './text';

/** a skill's attributes: the merc's own skill record first, then the battle and check skill tables; 'Generic' = STR; [] when unknown (foe skills) */
export function skillAttrs(skill: string, u?: Unit | null): Stat[] {
  if (u && u.side !== 'merc') return [];
  return u?.skills?.[skill]?.attrs ?? SKILLS[skill]?.attrs ?? CHECK_SKILLS[skill] ?? (skill === 'Generic' ? ['STR'] : []);
}
/** "CHA", "DEX+STR"; '' when the skill flips no merc attribute */
export const skillAttrText = (skill: string, u?: Unit | null): string => skillAttrs(skill, u).join('+');
/** a skill with its attributes: "Holy (CHA)", "Dual Wield (DEX+STR)" */
export function skillWithAttr(skill: string, u?: Unit | null): string {
  const a = skillAttrText(skill, u);
  return a ? `${skill} (${a})` : skill;
}
/** the attribute an ability flips: its flip skill's (a support card flips the attack skill, skillLabel); '' for a foe */
export const abilityAttrText = (ab: Pick<Ability, 'skill'>, u?: Unit | null): string => skillAttrText(ab.skill, u);
/** skillLabel with the flipped skill's attributes: "Holy (CHA)", "Leadership, flips Dual Wield (DEX+STR)" */
export function abilitySkillText(ab: Pick<Ability, 'skill' | 'rider'>, u?: Unit | null): string {
  const a = abilityAttrText(ab, u);
  return a ? `${skillLabel(ab)} (${a})` : skillLabel(ab);
}

export interface CoinBreakdown {
  skill: string;
  attrs: { attr: Stat; value: number }[];
  attrPart: number;              // the attribute, or 80% of the stronger of two + 20% of the weaker, rounded half up (D-0277)
  skillLevel: number;
  extras: { what: string; n: number }[]; // kit +2 to a skill, an injury on checks
  kitCap: number | null;         // battle flips only
  raw: number;                   // before the cap
  total: number;                 // the coins flipped
  parts: string;                 // "CHA 11 + Holy 2", "(80% DEX 12, 20% STR 9) = 11 + Dual Wield 2"
  text: string;                  // parts + "= 13 coins", with the kit cap when there is one
}

/** the coins a merc flips for an ability (battle, kit cap) or a skill name (a check, no cap), part by part; null for a foe */
export function coinBreakdown(u: Unit, x: Pick<Ability, 'skill'> | string): CoinBreakdown | null {
  if (u.side !== 'merc') return null;
  const battle = typeof x !== 'string';
  const skill = battle ? x.skill : x;
  let attrs: Stat[], attrPart: number, level: number, extras: { what: string; n: number }[], cap: number | null, raw: number, total: number;
  if (battle) {
    const cp = coinParts(u, x);
    attrs = cp.attrs as Stat[]; attrPart = cp.attr; level = cp.level; cap = cp.cap; raw = cp.raw; total = cp.n;
    extras = cp.bonus ? [{ what: 'kit', n: cp.bonus }] : [];
  } else {
    const cp = checkParts(u, skill);
    attrs = cp.attrs; attrPart = cp.attr; level = cp.level; cap = null; raw = cp.n; total = cp.n;
    extras = [...(cp.trained ? [{ what: 'trained', n: cp.trained }] : []), ...(cp.kit ? [{ what: 'kit', n: cp.kit }] : []), ...(cp.other ? [{ what: cp.other < 0 ? 'injury' : 'bonus', n: cp.other }] : [])];
  }
  const vals = attrsByValue(u, attrs).map(a => ({ attr: a, value: stat(u, a) }));
  const w = [P.dualStrong, 1 - P.dualStrong].map(x => `${Math.round(x * 100)}%`);
  const head = vals.length > 1 ? `(${vals.map((v, i) => `${w[i]} ${v.attr} ${v.value}`).join(', ')}) = ${attrPart}` : `${vals[0]?.attr ?? 'STR'} ${attrPart}`;
  const parts = [head, `${skill} ${level}`, ...extras.map(e => `${e.what} ${e.n}`)].join(' + ').replace(/\+ (\w+) -(\d+)/g, '− $1 $2');
  const coins = (n: number): string => `${n} coin${n === 1 ? '' : 's'}`;
  const text = cap != null && raw > cap ? `${parts} = ${raw}, kit cap ${cap}: ${coins(total)}` : `${parts} = ${coins(total)}${cap != null ? `, kit cap ${cap}` : ''}`;
  return { skill, attrs: vals, attrPart, skillLevel: level, extras, kitCap: cap, raw, total, parts, text };
}
