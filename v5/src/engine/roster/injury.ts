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
/** D-1103 point 1292 (the designer: "so say merc X got injury A. then it got another injury B. the new severity should be the lowest thats at
 *  least the value of A plus the value of B"; was D-1112's one star over the higher): a kind already held rises to the lowest star whose
 *  value (its fee) is at least the two injuries' values together, up to 5★. */
export const stackedStar = (held: number, dealt: number): number => {
  const want = injuryFee(held) + injuryFee(dealt);
  return INJURY_STARS.find(x => injuryFee(x) >= want - 1e-9) ?? INJURY_TOP;
};
/** An injury's attribute cost in tenths (−10 a star). */
export const injuryTenths = (i: Pick<Injury, 'star'>): number => Math.round(P.roster.injuryAttrTenths * i.star);

/** D-1112: the kinds a down can land on: any of the five, or only the held ones once the merc carries P.roster.maxInjuries. */
export const landingKinds = (m: Pick<Merc, 'injuries'>): InjuryKind[] =>
  m.injuries.length >= P.roster.maxInjuries ? m.injuries.map(i => i.kind) : INJURY_KIND_LIST;

/**
 * D-1112: a down of `star` on a merc: a random kind (landingKinds); a new kind is a new injury at the star, a held one rises
 * (stackedStar). Returns the injury and its star before (null: new).
 */
export function landInjury(r: RngState, m: Merc, star: number, week: number): { injury: Injury; from: number | null } {
  const kind = pick(r, landingKinds(m)), held = m.injuries.find(i => i.kind === kind);
  const seed = `${m.id}:${kind}:${week}:${m.injuries.length}`; // point 1300: which of the star's names
  if (!held) { const injury = newInjury(kind, star, week, seed); m.injuries.push(injury); return { injury, from: null }; }
  const from = held.star;
  setInjuryStar(held, stackedStar(from, star), seed);
  held.week = week;
  return { injury: held, from };
}

/** The worst injury first (the Patient bed's order): the highest star, then the oldest. */
export const worstInjury = (m: Pick<Merc, 'injuries'>): Injury | undefined =>
  m.injuries.reduce<Injury | undefined>((b, i) => (!b || i.star > b.star ? i : b), undefined);

/** "3½★" */
export const injuryStarText = (star: number): string => `${Math.floor(star)}${star % 1 ? '½' : ''}★`;
/** "Broken Arm 3½★" */
export const injuryLabel = (i: Pick<Injury, 'name' | 'star'>): string => `${i.name} ${injuryStarText(i.star)}`;

/**
 * D-1112 (shown as data): what a down costs a merc on a quest dealing `star`: "3½★ new" and each held kind it may stack on, with its odds
 * ("Broken Arm 3½★ → 4½★ (1 in 5)").
 */
export function downText(m: Pick<Merc, 'injuries'>, star: number): string {
  const kinds = landingKinds(m), n = kinds.length, held = m.injuries.filter(i => kinds.includes(i.kind));
  const fresh = n - held.length, parts: string[] = [];
  if (fresh > 0) parts.push(`${injuryStarText(star)} new${held.length ? ` (${fresh} in ${n})` : ''}`);
  for (const i of held) {
    const to = stackedStar(i.star, star);
    parts.push(`${injuryLabel(i)} → ${injuryStarText(to)}${i.star >= INJURY_TOP ? ' (no worse)' : ''} (1 in ${n})`);
  }
  return parts.join(', or ');
}

/** D-1112 (shown as data on the quest card): what one down costs on this quest: "a down: 3½★, 421 gold". */
export const downCostText = (q: { budget: number; difficulty: Difficulty }): string => { const x = dealtStar(q); return `a down: ${injuryStarText(x)}, ${injuryFee(x)} gold`; };
