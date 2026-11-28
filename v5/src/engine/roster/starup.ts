// engine/roster/starup.ts: Skill Star-up (D-0308, D-0468; readings D-0474; mercs.md "Skill Star-up").
//
// Players hate replacing units (D-0468): any held skill of a merc or thrall can be raised half a star at a time, up to 5★, with a
// costly earned step paid in gold and goods, never Prestige, each step dearer (D-0464's open hole), once the Library stands
// (P.starUp.building). The skill keeps its level and XP; the raised star lifts its soft cap (starCap), its XP rate past the cap and
// its worth (unitWorth). Nothing reads the unit's star (D-0464 item 2), so the readout simply follows. Battle-skill mods were dealt
// once at the reveal and stay (KISS). Captives in the pens are stock, not grown units, and have no star-up.

import { P } from '../params';
import { ALL_SKILLS, costMaterials, tierHalf, type SkillName } from '../data';
import type { Choice, GameEvent, GameState, Merc, RosterCommand } from '../types';
import { err, findUnit, tally } from '../util';
import { costText, pay, shortOf, type Cost } from '../base';
import { starNum } from './finds';

/** D-0474: the step's place: 1 for the step to 1½★, 8 for the step to 5★. */
const stepOf = (to: number): number => Math.round((to - 1) * 2);
/** D-0474: the cost-rung tier of a target star (1½–2★ T1, 2½–3★ T2, 3½–4★ T3, 4½–5★ T4): the goods are that tier's build materials. */
export const starUpTier = (to: number): number => Math.min(4, Math.max(1, Math.ceil(to - 1)));

/** D-0474: what raising a skill to `to` costs: gold and WP of the target tier's cost-rung materials, both × growth a half star; never Prestige. */
export function starUpCost(to: number): Cost {
  const c = P.starUp, k = stepOf(to) - 1, tier = starUpTier(to);
  return { prestige: 0, gold: Math.round(c.gold * c.goldGrowth ** k), wp: Math.round(c.wp * c.wpGrowth ** k * 10) / 10, materials: costMaterials(P.starUp.building, tierHalf(tier, true)), seed: null, tier }; // D-1136: its building's line; D-1165: no upgrade, so its tier's TX.5 row (Claude's: the old tier rows past T1)
}

/** D-0474: Skill Star-up is open once its building stands; D-0632: only while P.starUp.on (off: stars rise by a rare endgame item, not built). */
export const starUpOpen = (s: GameState): boolean => P.starUp.on && !!s.base.buildings[P.starUp.building];

/** One skill's star-up as both UIs show it: from and to, the cost and its words, what is short, why it cannot run now (null: it can), the choice id. */
export interface StarUpRow { skill: SkillName; from: number; to: number; cost: Cost; costText: string; short: string[]; why: string | null; id: string }

/** D-0474: the choice id: `su` + the skill's place in ALL_SKILLS (1-based), stable as stars rise. */
export const starUpId = (skill: SkillName): string => `su${ALL_SKILLS.indexOf(skill) + 1}`;

/** A held skill of a merc or thrall below 5★, with its next step (captives: none; they are pen stock, D-0428). Order: ALL_SKILLS. */
export function starUpRows(s: GameState, m: Merc): StarUpRow[] {
  if (m.captive || !P.starUp.on) return []; // D-0632: switched off, no rows (so no Raise button or line in either UI)
  const open = starUpOpen(s);
  return ALL_SKILLS.filter(k => (m.skills[k]?.star ?? 5) < 5).map(skill => {
    const from = m.skills[skill]!.star, to = Math.min(5, from + 0.5), cost = starUpCost(to), short = shortOf(s, cost);
    const why = !open ? `opens with the ${P.starUp.building}` : s.phase !== 'plan' ? 'only while planning' : short.length ? `short of ${short.join(' and ')}` : null;
    return { skill, from, to, cost, costText: costText(cost, s), short, why, id: starUpId(skill) };
  });
}

/** The words both UIs use: "Raise Doctor to 3★: 16.4 WP of wood · 328 g". */
export const starUpLabel = (r: Pick<StarUpRow, 'skill' | 'to' | 'costText'>): string => `Raise ${r.skill} to ${starNum(r.to)}: ${r.costText}`;

/** The merc card's Skill Star-up lines (the CLI prints them; the GUI's table shows the same rows). */
export function starUpLines(s: GameState, m: Merc): string[] {
  if (m.captive || !P.starUp.on) return []; // D-0632
  if (!starUpOpen(s)) return [`  Skill Star-up: opens with the ${P.starUp.building}: any skill rises ½★ a step for gold and goods, never Prestige.`];
  const rows = starUpRows(s, m);
  if (!rows.length) return ['  Skill Star-up: every skill is at 5★.'];
  return ['  Skill Star-up (½★ a step, gold and goods, each step dearer; the skill keeps its level):', ...rows.map(r => `    ${starUpLabel(r)}${r.why ? ` (${r.why})` : ''}`)];
}

/** The merc card's star-up choices (plan phase, a merc or thrall card): one per skill whose next step can be paid now. */
export function starUpChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'merc') return [];
  const m = findUnit(s, s.screen.id ?? '');
  if (!m) return [];
  return starUpRows(s, m).filter(r => !r.why).map(r => ({
    id: r.id, label: starUpLabel(r), group: 'starUp', cmd: { t: 'starUp', unit: m.id, skill: r.skill },
    preview: { skill: r.skill, from: r.from, to: r.to, gold: r.cost.gold, wp: r.cost.wp, materials: r.cost.materials.join('/'), cost: r.costText },
  }));
}

/** D-0474: raise one skill ½★: pay its gold and goods (never refunded, D-0308 Q28), keep its level and XP. */
export function applyStarUp(s: GameState, cmd: Extract<RosterCommand, { t: 'starUp' }>, ev: GameEvent[]): void {
  const m = findUnit(s, cmd.unit), sk = m?.skills[cmd.skill];
  if (!m || !sk) return err(ev, 'No such unit or skill.');
  const row = starUpRows(s, m).find(r => r.skill === cmd.skill);
  if (!row) return err(ev, `${cmd.skill} is already at 5★.`);
  if (row.why) return err(ev, `Cannot raise ${cmd.skill} now: ${row.why}.`);
  pay(s, row.cost);
  sk.star = row.to;
  tally(s, 'starUp');
  ev.push({ t: 'starUp', unit: m.id, skill: cmd.skill, from: row.from, to: row.to, gold: row.cost.gold, text: `${m.name}'s ${cmd.skill} rises to ${starNum(row.to)} (${row.costText}).` });
}
