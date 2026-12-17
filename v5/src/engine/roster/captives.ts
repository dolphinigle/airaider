// engine/roster/captives: captives, free stock in the pens, and their way to gold, a thrall or a merc (D-0428, D-0857; design/captives.md
// "The rework" (FT-109), mercs.md "Captives and thralls", base.md "Housing"). A captive is a merc-shaped unit with `captive: true` in
// `roster.pens`: no Job, Morale, wage or needs, and it costs nothing. Its price is its star's (P.captives.price); a captive in the pens is
// no wealth until the Broker's Hall's work trains it (its Obedience bar, price / 10 WP, contracts/broker.ts); fully trained it sells at its
// whole price at the Captive Market or fills a side quest. The pens belong to the Prison (D-1063): P.captives.pens for each Prison (D-1103
// point 1238). Captive tickets are dealt only once the pens stand. The Training Pit no longer trains a captive (point 1661): it converts it
// to a thrall or a merc (convert.ts, D-1244). A thrall's way back is convert.ts's `pb`; selling is the quest module's `sell<id number>`.
// Hook contract as in index.ts: commands get the state step() cloned; nothing here draws from s.rng.

import { P } from '../params';
import { ALL_SKILLS } from '../data';
import type { GameState, Merc } from '../types';
import { idNum, round1 } from '../util';
import { starText } from '../text';
import { skillXpNeed, unitStar } from './index';
import { captiveConvertHint, captiveConvertNote } from './convert';

export const YARD = 'Captive Yard';
/** D-1063: the pens' building, the Prison (the thralls' cells' too; base/tree's PRISON). */
export const PENS = 'Prison';
export const PIT = 'Training Pit';

// ------------------------------------------------------------ the pens

/** D-0428, D-1063: the pens stand once the Prison is built. Before that no captive Unknown is dealt. */
export const pensOpen = (s: GameState): boolean => !!s.base.buildings[PENS];
/** D-0428 (sketch, BT-011), D-1063: pens = P.captives.pens for each Prison standing in the hold, 0 without one (D-1103 point 1238, the
 *  designer: "captive limit is bugged, still at 4 even though i have two prions" / "pen count should not be based on prison tier, it
 *  should be based on prison count, same as mercs": another Prison is 4 more pens, as another Dormitory is more beds; the tier adds none). */
export function penCap(s: GameState): number {
  const b = s.base.buildings[PENS];
  if (!b) return 0;
  const prisons = Math.max(1, Object.values(s.base.hold?.slots ?? {}).filter(n => n === PENS).length);
  return P.captives.pens * prisons;
}
export const freePens = (s: GameState): number => penCap(s) - (s.roster.pens?.length ?? 0);
export const findCaptive = (s: GameState, id: string): Merc | undefined => s.roster.pens?.find(c => c.id === id);

/** D-0428: the line both UIs show when a met captive has no free pen (as housingFull for rooms and cells): build the Prison or raise its tier, or sell. */
export function pensFull(s: GameState): string {
  const b = s.base.buildings[PENS];
  const step = !b ? `build the ${PENS} (its pens hold captives)` : `another ${PENS} adds ${P.captives.pens} pens`;
  return `No free pen (${s.roster.pens?.length ?? 0}/${penCap(s)}): ${step}; or sell a fully trained captive (Pens), or let this one go.`;
}

// ------------------------------------------------------------ the price and the Obedience bar (FT-109; captives.md "The rework" items 1, 2)

/** FT-109 (D-1103 points 1672, 1680): a captive's price by its star alone (its best skill star; skill levels no longer count),
 *  P.captives.price by half star from 1★. */
export const starPrice = (star: number): number => { const t = P.captives.price, i = Math.round((Math.max(1, Math.min(5, star)) - 1) * 2); return t[Math.min(t.length - 1, i)] ?? 0; };
/** FT-109: a captive's (and a thrall's) price. */
export const captivePrice = (c: Pick<Merc, 'skills'>): number => starPrice(unitStar(c));
/** FT-109 item 2: the Broker's Hall's work a captive needs, its one Obedience bar: its price / 10 in WP (P.base.wpToGold). A star raised by an
 *  item raises it; the work done stays. */
export const trainNeed = (c: Pick<Merc, 'skills'>): number => captivePrice(c) / P.base.wpToGold;
/** FT-109: the work still to do on a captive (0 once fully trained). */
export const trainLeft = (c: Merc): number => Math.max(0, trainNeed(c) - (c.obedience ?? 0));
/** FT-109: fully trained: only then it sells (at its whole price) or fills a side quest. */
export const fullyTrained = (c: Merc): boolean => !!c.captive && trainLeft(c) <= 1e-9;
/** FT-109 item 4: a captive's mark ('train' when unset: every new captive is train only). */
export const markOf = (c: Merc): 'train' | 'sell' | 'hold' => c.mark ?? 'train';
export const MARK_WORDS: Record<'train' | 'sell' | 'hold', string> = { train: 'train only', sell: 'train, then sell', hold: 'do not train' };
/** The Obedience bar in words: "Obedience 4.2/10 WP" or "fully trained". */
export const obedienceText = (c: Merc): string => (fullyTrained(c) ? 'fully trained' : `Obedience ${round1(c.obedience ?? 0)}/${round1(trainNeed(c))} WP`);
/** D-1094 point 11: its top skill level (every skill, battle ones included); the screens' readout. */
export const bestBase = (m: Merc): number => Math.max(1, ...Object.values(m.skills).map(k => k?.level ?? 0));

/** A captive's skills as one line (BASE levels and bars). */
export function captiveSkillsText(c: Merc): string {
  const bar = (k: { level: number; xp: number }): string => (k.xp ? ` (${round1(k.xp)}/${Number.isFinite(skillXpNeed(k.level)) ? skillXpNeed(k.level) : '-'} XP)` : '');
  return ALL_SKILLS.filter(k => c.skills[k]).map(k => `${k} ${starText(c.skills[k]!.star)} ${c.skills[k]!.level}${bar(c.skills[k]!)}`).join(', ');
}

/** D-0428 (ui-ai.md Pens: "opens its card"): a captive card's status line, both UIs: in the pens, its price, its Obedience, its mark. */
export function captiveStatus(s: GameState, c: Merc): string {
  const run = s.quest.board.find(q => q.threat?.kind === 'escape' && q.threat.unit === c.id); // D-1103 point 1080: locked while on the run
  if (run) return `Captive ${starText(unitStar(c))} · ON THE RUN: broke out and hiding; nothing can be done with ${c.name} until the escape card "${run.title}" is won (left or lost, ${c.name} is gone for good).`;
  const done = fullyTrained(c);
  return `Captive ${starText(unitStar(c))} in the pens (${PENS}) · worth ${captivePrice(c)}g · ${obedienceText(c)} · ${MARK_WORDS[markOf(c)]} · ${done ? 'sells at its whole price at the Captive Market or fills a side quest' : "the Broker's Hall trains it; fully trained, it sells at its whole price"}. ${captiveConvertNote(s, c) ? `${captiveConvertNote(s, c)}.` : captiveConvertHint(s, c)}`;
}

/** D-0438: the captive Strangers waiting on Unknowns, for the Pens screen ('' when none); with no free pen the screen adds `pensFull`. */
export function pensWaiting(s: GameState): string {
  const n = s.roster.met.filter(m => m.captive).length;
  return n ? `${n} captive Stranger${n === 1 ? '' : 's'} waiting on Unknowns${freePens(s) > 0 ? ': keep them into a free pen there.' : '.'}` : '';
}
/** D-0438: the Roster's line on the captives held ('' when none), both UIs. */
export function captivesHeld(s: GameState): string {
  const n = s.roster.pens?.length ?? 0;
  return n ? `${n} captive${n === 1 ? '' : 's'} in the pens (they never work; the Broker's Hall trains them to sell, or the Training Pit makes them thralls or mercs, on Pens). Thralls are the cells' workers.` : '';
}

/**
 * The pens screen as text (the CLI prints it; the GUI's Pens screen draws the same reads, D-0438): the cap, the captive Strangers waiting,
 * and each captive's star, price, Obedience bar, mark, skills and traits. The Hall's queue and side quests are contracts/broker's lines.
 */
export function pensLines(s: GameState): string[] {
  const ro = s.roster;
  if (!pensOpen(s)) return [`No pens: build the ${PENS} (research it in the Captives tree). Captive Unknowns are found only once the pens stand.`];
  const out = [
    `Pens ${ro.pens.length}/${penCap(s)} (+${P.captives.pens} for each ${PENS}). Captives cost nothing and never work. The Broker's Hall trains them one at a time, the cheapest first (a captive worth X gold needs X / ${P.base.wpToGold} WP); fully trained, one sells at its whole price at the Captive Market or fills a side quest. At the ${PIT} make one a thrall (1 week, a Trainer with any Intimidation) or win it over as a merc (more weeks, a Trainer with Leadership).`,
  ];
  const waiting = pensWaiting(s);
  if (waiting) out.push(waiting, ...(freePens(s) <= 0 ? [pensFull(s)] : []));
  out.push(ro.pens.length ? 'Captives:' : '  (no captives: keep one from a captive Stranger on Unknowns)');
  ro.pens.forEach((c, i) => {
    out.push(`  ${i + 1}. ${c.name} ${starText(unitStar(c))} · worth ${captivePrice(c)}g · ${obedienceText(c)} · ${MARK_WORDS[markOf(c)]} [bm${idNum(c.id)}t / s / h; first: bf${idNum(c.id)}]`,
      `     skills (BASE levels): ${captiveSkillsText(c)}`,
      `     traits: ${c.traits.map(t => t.name).join(', ')}`,
      `     ${captiveConvertNote(s, c) || captiveConvertHint(s, c)}`);
  });
  // D-0857 point 1: the thralls can go back to the pens (pb<n>), free
  if (ro.thralls.length) out.push(`Thralls (${ro.thralls.length}): send one back to the pens for free with a free pen (keeps its skills and traits, its Obedience to train again; frees its cell): ${ro.thralls.map(t => `${t.name} Lv ${t.level} [pb${idNum(t.id)}]`).join(', ')}`);
  return out;
}
