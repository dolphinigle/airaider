// engine/roster/captives: captives, free stock in the pens, and their way to a thrall or a merc (D-0428, D-0857; design/captives.md,
// mercs.md "Captives and thralls", base.md "Housing"). A captive is a merc-shaped unit with `captive: true` in `roster.pens`: no Job,
// Morale, wage or needs, and it costs nothing. Its level is its top skill (D-1094 point 33); its Obedience (D-1096) is what every captive
// request asks at its level (D-1244: it caps no skill). The pens belong to the Prison (D-1063): P.captives.pens for each Prison (D-1103 point 1238). Captive tickets
// are dealt only once the pens stand. A captive learns at the Training Pit (base/training.ts, the one lesson rule), sells at the
// Captive Market at half its price (D-1094 point 13), fills a Broker's Hall request (contracts/broker.ts), or becomes a thrall or a
// merc in its own Training Pit lesson (convert.ts, D-1244). A thrall's way back is convert.ts's `pb`; selling is the
// quest module's `sell<id number>`. Hook contract as in index.ts: commands get the state step() cloned; nothing here draws from s.rng.

import { P } from '../params';
import { ALL_SKILLS } from '../data';
import type { GameState, Merc } from '../types';
import type { SkillName } from '../data/content';
import { idNum, round1 } from '../util';
import { starText } from '../text';
import { unitTicketValue } from '../loot/table';
import { OBEDIENCE, heldXp, marketSale, skillXpNeed, unitStar } from './index';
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
  return `No free pen (${s.roster.pens?.length ?? 0}/${penCap(s)}): ${step}; or sell a captive (Pens) or this Stranger, or let it go.`;
}

// ------------------------------------------------------------ the price (D-1094 points 11, 32 (4); captives.md section 1)

/** D-1094 point 32 (4): a star's worth, the token line 10 + 22.5 x (star - 1) gold (1★ 10, 5★ 100; P.loot.ticketValue). */
export const starWorthGold = (star: number): number => unitTicketValue(star);
/** D-1103 point 1061 (the designer: "any skill above theoir obedience is lowered to the obedience"): the level a captive's skill counts at
 *  for its worth, at most its Obedience level (a thrall or merc: its own level), and the cut (0 when none; "3 -2" in both UIs). */
export function worthLevel(c: Pick<Merc, 'skills' | 'obedience' | 'captive'>, k: SkillName): { level: number; cut: number } {
  const lv = c.skills[k]?.level ?? 0, cap = c.captive ? (c.obedience?.level ?? 1) : Infinity, level = Math.min(lv, cap);
  return { level, cut: lv - level };
}
/** The XP a unit's skills hold, a captive's Obedience included (Claude's: it is training the budget pays; D-1244: a thrall has none), at 1 gold an XP.
 *  A captive's skill above its Obedience counts as that skill at the Obedience level, no bar past it (point 1061). */
export const skillsXp = (c: Pick<Merc, 'skills' | 'obedience' | 'captive'>): number => (Object.entries(c.skills) as [SkillName, Merc['skills'][SkillName]][])
  .reduce((a, [k, sk]) => { const w = worthLevel(c, k); return a + heldXp(sk && w.cut ? { level: w.level, xp: 0 } : sk); }, 0) + (c.captive ? heldXp(c.obedience) : 0);
/** A captive's skill level as both UIs show it: "5", or "3 -2" when its worth counts it at Obedience 3 (point 1061). */
export const worthLevelText = (c: Merc, k: SkillName): string => { const w = worthLevel(c, k); return w.cut ? `${w.level} -${w.cut}` : String(w.level); };
/** D-1094 points 11, 32 (4): a captive's (and a thrall's) full price: its star's worth + the XP its skills hold. A fresh one is its star's worth. */
export const captivePrice = (c: Merc): number => Math.round(starWorthGold(unitStar(c)) + skillsXp(c));
/** D-1094 point 11: its top skill level (every skill, battle ones included); the screens' readout. */
export const bestBase = (m: Merc): number => Math.max(1, ...Object.values(m.skills).map(k => k?.level ?? 0));

/** A captive's skills as one line (BASE levels and bars), Obedience first. */
export function captiveSkillsText(c: Merc): string {
  const bar = (k: { level: number; xp: number }): string => (k.xp ? ` (${round1(k.xp)}/${Number.isFinite(skillXpNeed(k.level)) ? skillXpNeed(k.level) : '-'} XP)` : '');
  return [...(c.obedience ? [`${OBEDIENCE} ${c.obedience.level}${bar(c.obedience)}`] : []), ...ALL_SKILLS.filter(k => c.skills[k]).map(k => `${k} ${starText(c.skills[k]!.star)} ${worthLevelText(c, k)}${bar(c.skills[k]!)}`)].join(', ');
}

/** D-0428 (ui-ai.md Pens: "opens its card"): a captive card's status line, both UIs: in the pens, its price, its Obedience. */
export function captiveStatus(s: GameState, c: Merc): string {
  const run = s.quest.board.find(q => q.threat?.kind === 'escape' && q.threat.unit === c.id); // D-1103 point 1080: locked while on the run
  if (run) return `Captive ${starText(unitStar(c))} · ON THE RUN: broke out and hiding; nothing can be done with ${c.name} until the escape card "${run.title}" is won (left or lost, ${c.name} is gone for good).`;
  return `Captive ${starText(unitStar(c))} in the pens (${PENS}) · Lv ${c.level} · Obedience ${c.obedience?.level ?? 1} · worth ${captivePrice(c)}g (the Captive Market pays ${marketSale(c)}g) · train it at the ${PIT}, fill a Broker's Hall request or sell it. ${captiveConvertNote(s, c) ? `${captiveConvertNote(s, c)}.` : captiveConvertHint(s, c)}`;
}

/** D-0438: the captive Strangers waiting on Unknowns, for the Pens screen ('' when none); with no free pen the screen adds `pensFull`. */
export function pensWaiting(s: GameState): string {
  const n = s.roster.met.filter(m => m.captive).length;
  return n ? `${n} captive Stranger${n === 1 ? '' : 's'} waiting on Unknowns${freePens(s) > 0 ? ': keep them into a free pen there.' : '.'}` : '';
}
/** D-0438: the Roster's line on the captives held ('' when none), both UIs. */
export function captivesHeld(s: GameState): string {
  const n = s.roster.pens?.length ?? 0;
  return n ? `${n} captive${n === 1 ? '' : 's'} in the pens (they never work; train, sell, or make them thralls or mercs at the Training Pit, on Pens). Thralls are the cells' workers.` : '';
}

/**
 * The pens screen as text (the CLI prints it; the GUI's Pens screen draws the same reads, D-0438): the cap, the captive
 * Strangers waiting, and each captive's stars, Obedience and skills, traits and price. The Pit's lessons and the Broker's Hall's requests
 * are their own modules' lines (base/training, contracts/broker).
 */
export function pensLines(s: GameState): string[] {
  const ro = s.roster;
  if (!pensOpen(s)) return [`No pens: build the ${PENS} (research it in the Captives tree). Captive Unknowns are found only once the pens stand.`];
  const out = [
    `Pens ${ro.pens.length}/${penCap(s)} (+${P.captives.pens} for each ${PENS}). Captives cost nothing and never work; train them at the ${PIT} (every request asks Obedience at its level), fill a Broker's Hall request, sell at the Captive Market for half their worth, or at the ${PIT} make one a thrall (1 week, a Trainer with any Intimidation) or win it over as a merc (more weeks, any Trainer).`,
  ];
  const waiting = pensWaiting(s);
  if (waiting) out.push(waiting, ...(freePens(s) <= 0 ? [pensFull(s)] : []));
  out.push(ro.pens.length ? 'Captives:' : '  (no captives: keep one from a captive Stranger on Unknowns)');
  ro.pens.forEach((c, i) => {
    out.push(`  ${i + 1}. ${c.name} ${starText(unitStar(c))} · Lv ${c.level} · worth ${captivePrice(c)}g (Market ${marketSale(c)}g)`,
      `     skills (BASE levels): ${captiveSkillsText(c)}`,
      `     traits: ${c.traits.map(t => t.name).join(', ')}`,
      `     ${captiveConvertNote(s, c) || captiveConvertHint(s, c)}`);
  });
  // D-0857 point 1: the thralls can go back to the pens (pb<n>), free
  if (ro.thralls.length) out.push(`Thralls (${ro.thralls.length}): send one back to the pens for free with a free pen (keeps its skills and traits, Obedience from Lv 1; frees its cell): ${ro.thralls.map(t => `${t.name} Lv ${t.level} [pb${idNum(t.id)}]`).join(', ')}`);
  return out;
}
