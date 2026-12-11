// D-1112: injuries with stars. A down deals one fixed star (the highest whose fee fits the quest's cap) on a random kind; a kind held
// stacks to the lowest star worth both (point 1292); a Patient bed or a healing potion heals one whole. No death. Design: docs/design/mercs.md "Injuries".

import { P } from '../params';
import { pick, type RngState } from '../rng';
import { INJURY_KINDS, type InjuryKind } from '../data/content';
import type { Difficulty } from '../types/quest';
import type { Injury, Merc } from '../types/roster';

export const INJURY_KIND_LIST = Object.keys(INJURY_KINDS) as InjuryKind[];
/** The injury stars, 1★ to 5★ in half stars (P.roster.injuryFee's order). */
export const INJURY_STARS: readonly number[] = P.roster.injuryFee.map((_, i) => 1 + i / 2);
export const INJURY_TOP = INJURY_STARS.at(-1)!;

/** D-1112: an injury's fee by its star (its value: a Patient bed's price, a healing potion's value). */
export const injuryFee = (star: number): number => P.roster.injuryFee[Math.max(0, Math.min(P.roster.injuryFee.length - 1, Math.round((star - 1) * 2)))]!;
/** D-1112: a difficulty's cap, the share of a quest's whole reward a down may cost: injuryCapShare x (1 - 1/mult) (easy 29% .. nightmare 40%). */
export const injuryCap = (d: Difficulty): number => P.roster.injuryCapShare * (1 - 1 / (P.quest.mult[d] ?? 1));
/** D-1112: the star a down deals on a quest: the highest whose fee is at most its cap x its whole reward; 1★ when none fits (Lv 1-2). */
export const dealtStar = (q: { budget: number; difficulty: Difficulty }): number => {
  const cap = injuryCap(q.difficulty) * q.budget;
  return INJURY_STARS.reduce((b, x) => (injuryFee(x) <= cap ? x : b), INJURY_STARS[0]!);
};

/** D-1103 point 1300: an injury's name at its star, one of that star's names (half stars have their own) by `seed` (a hash: no RNG draw,
 *  so the game's other draws stay where they were); no seed, the first. */
export const injuryName = (kind: InjuryKind, star: number, seed = ''): string => {
  const names = INJURY_KINDS[kind].names[Math.max(0, Math.min(INJURY_STARS.length - 1, Math.round((star - 1) * 2)))]!;
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return names[seed ? h % names.length : 0]!;
};
/** A new injury of a kind and star, this week; `seed` picks its name (a unit's id with the week). */
export const newInjury = (kind: InjuryKind, star: number, week: number, seed = ''): Injury => ({ kind, star, name: injuryName(kind, star, seed), attr: INJURY_KINDS[kind].attr, week });
/** Raises a held injury to a star (its name follows, dealt anew). */
export const setInjuryStar = (i: Injury, star: number, seed = ''): void => { i.star = star; i.name = injuryName(i.kind, star, seed); };
/**
 * D-1103 point 1422 (the designer: "instead of increasing the star, instead just make a merc have at most three injuries. at three injuries
 * they cannot work etc, just have to heal in infirmary"; "the "increase star" injury system is not working well"; point 1292's stacking
 * gone): a unit at P.roster.maxInjuries is laid up: no Job but a Patient bed, no quest, lesson or loan, until a heal takes one off.
 */
export const laidUp = (m: Pick<Merc, 'injuries'>): boolean => m.injuries.length >= P.roster.maxInjuries;
/** An injury's attribute cost in tenths (−10 a star). */
export const injuryTenths = (i: Pick<Injury, 'star'>): number => Math.round(P.roster.injuryAttrTenths * i.star);



/**
 * D-1112, D-1103 point 1422: a down of `star` on a merc: a new injury of a random kind (a kind held twice is two injuries), never past
 * P.roster.maxInjuries (null then: a laid-up unit takes no more). No star rises.
 */
export function landInjury(r: RngState, m: Merc, star: number, week: number): { injury: Injury } | null {
  if (laidUp(m)) return null;
  const kind = pick(r, INJURY_KIND_LIST), seed = `${m.id}:${kind}:${week}:${m.injuries.length}`; // point 1300: which of the star's names
  const injury = newInjury(kind, star, week, seed);
  m.injuries.push(injury);
  return { injury };
}

/** The worst injury first (the Patient bed's order): the highest star, then the oldest. */
export const worstInjury = (m: Pick<Merc, 'injuries'>): Injury | undefined =>
  m.injuries.reduce<Injury | undefined>((b, i) => (!b || i.star > b.star ? i : b), undefined);

/** D-1103 point 1415 (the designer: "the victory scren, if someone got injured, should tell what the injury does"): an injury's effect in
 *  words, "STR −4 until healed (treatment 38 gold)". */
export const injuryEffect = (i: Pick<Injury, 'star' | 'attr'>): string => `${i.attr} −${Math.abs(injuryTenths(i)) / 10} until healed (treatment ${injuryFee(i.star)} gold)`;
/** "3½★" */
export const injuryStarText = (star: number): string => `${Math.floor(star)}${star % 1 ? '½' : ''}★`;
/** "Broken Arm 3½★" */
export const injuryLabel = (i: Pick<Injury, 'name' | 'star'>): string => `${i.name} ${injuryStarText(i.star)}`;

/** D-1112, D-1103 point 1422 (shown as data): what a down costs a merc on a quest dealing `star`: "3½★ (2 of 3: the third lays it up)". */
export function downText(m: Pick<Merc, 'injuries'>, star: number): string {
  const n = m.injuries.length + 1, max = P.roster.maxInjuries;
  return `${injuryStarText(star)} (${Math.min(n, max)} of ${max}${n >= max ? ': it lays it up' : ''})`;
}

/** D-1112 (shown as data on the quest card): what one down costs on this quest: "a down: 3½★, 421 gold". */
export const downCostText = (q: { budget: number; difficulty: Difficulty }): string => { const x = dealtStar(q); return `a down: ${injuryStarText(x)}, ${injuryFee(x)} gold`; };
