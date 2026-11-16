// engine/roster/captives: captives, free stock in the pens, and their upgrade to thralls (D-0428; design/mercs.md "Captives and
// thralls", training.md "Captive skill lessons", base.md "Housing"). A captive is a merc-shaped unit with `captive: true` in
// `roster.pens`: no Job, Terror, wage, needs, level or character XP, and it costs nothing. The pens belong to the Captives' Yard
// (Claude's reading): P.captives.pens when built, + P.captives.pensPerTier a Yard tier. Captive tickets are dealt only once
// the pens stand (forge.ts `ticketKinds`). A captive learns one chosen skill at the Training Pit (its Trainer's output becomes
// skill XP through the star cap; no Terror ceiling, no level), sells at a price from its best BASE skill, fills a Contracts Office Captive buyer, or becomes a thrall for a free cell and a gold fee (one-way, Lv 1, 0 XP).
//
// Choice ids (ARCHITECTURE.md "Choice ids"): on the `pens` screen and the Training Pit's card, `cpt<captive id number>k<skill>`
// sets a lesson (skill: its place in ALL_SKILLS, 1-based), `cpx<captive id number>` stops it; on `pens`, `cup<captive id number>`
// upgrades to a thrall. Selling is the quest module's `sell<id number>` (the Market, Unknowns and the pens screen).
// Hook contract as in index.ts: commands get the state step() cloned; nothing here draws from s.rng.

import { P } from '../params';
import { ALL_SKILLS, type SkillName } from '../data';
import type { CaptiveOffer, Choice, GameEvent, GameState, Merc } from '../types';
import { err, idNum, round1, tally } from '../util';
import { starText } from '../text';
import { activeNodes, activeSlots, freeCells, houseUnit, joinBlock, jobOutput, manpowerWarn } from '../base';
import { awayIds } from '../contracts/read';
import { baseLevel, gainSkillXp, lessonWeeks, maxHp, unitStar, unitWorth } from './index';
import { unknownValue } from './tickets';

export const YARD = "Captives' Yard";
export const PIT = 'Training Pit';

// ------------------------------------------------------------ the pens

/** D-0428 (Claude's reading): the pens stand once the Captives' Yard is built. Before that no captive Unknown is dealt. */
export const pensOpen = (s: GameState): boolean => !!s.base.buildings[YARD];
/** D-0428 (sketch, BT-011): pens = P.captives.pens when the Yard is built, + P.captives.pensPerTier a Yard tier above 1; 0 without it. */
export function penCap(s: GameState): number {
  const b = s.base.buildings[YARD];
  return b ? P.captives.pens + P.captives.pensPerTier * (Math.max(1, b.tier) - 1) : 0;
}
export const freePens = (s: GameState): number => penCap(s) - (s.roster.pens?.length ?? 0);
export const findCaptive = (s: GameState, id: string): Merc | undefined => s.roster.pens?.find(c => c.id === id);

/** D-0428: the line both UIs show when a met captive has no free pen (as housingFull for rooms and cells): build the Yard or raise its tier, or sell. */
export function pensFull(s: GameState): string {
  const b = s.base.buildings[YARD];
  const step = !b ? `build the ${YARD} (its pens hold captives)` : `the ${YARD}'s next tier adds ${P.captives.pensPerTier} pens`;
  return `No free pen (${s.roster.pens?.length ?? 0}/${penCap(s)}): ${step}; or sell a captive (Pens) or this Stranger, or let it go.`;
}

// ------------------------------------------------------------ the price

/** D-0428: a unit's best BASE skill level (every skill, battle ones included). */
export const bestBase = (m: Merc): number => Math.max(1, ...Object.values(m.skills).map(k => k?.level ?? 0));
/** D-0428 (D-0404 item 4; balance.md "Sell floor"): R(1★, its Unknown's level) x its worth from its skills' stars (D-0464 item 2) x (1 + 0.15 x (best BASE skill - 1)), so training raises it a little. */
export function captivePrice(c: Merc): number {
  return Math.round(captiveFloorAt(c, 1));
}
/** The same floor, unrounded, once one of the captive's skills stands at `ask` (its best BASE skill then at least that): a Captive buyer's price base (D-0428 item 6). */
export const captiveFloorAt = (c: Merc, ask: number): number => floorOf(unitWorth(c), c.dropLevel, Math.max(bestBase(c), ask));
/** The floor of a captive of this worth (roster's unitWorth: R(1★)s from its skills' stars; 1 a plain one), from an Unknown of this level, whose best BASE skill is `best`. */
export const floorOf = (worth: number, level: number, best: number): number => P.captives.sell.mult * unknownValue(1, level) * worth * (1 + P.captives.sell.perSkill * (best - 1));

// ------------------------------------------------------------ Captive buyers (the Contracts Office's, read here: they ask for the pens' captives)

/** D-0428: does a captive hold a Captive buyer's condition (its gender, its race, or a trait by name)? */
export const holdsCond = (c: Merc, cond: CaptiveOffer['cond']): boolean => !cond || c.traits.some(t => t.name === cond.value && (cond.kind === 'trait' || t.kind === cond.kind));
/**
 * D-0428 item 6, D-0437: the captives in the pens that fill a Captive buyer now: BASE skill at the ask or better, the condition held, and
 * a Market floor below the buyer's fixed price (the price is "above the Market floor"; a captive worth more sells at the Market).
 */
export const captiveMatches = (s: GameState, o: CaptiveOffer): Merc[] => (s.roster.pens ?? []).filter(c => baseLevel(c, o.skill as SkillName) >= o.level && holdsCond(c, o.cond) && captivePrice(c) < o.price);
/** D-0428: the captives that hold the condition and the skill but sit below the level (they can be trained toward it at the Pit), their floor at the ask below the price. */
export const captiveNear = (s: GameState, o: CaptiveOffer): Merc[] =>
  (s.roster.pens ?? []).filter(c => holdsCond(c, o.cond) && c.skills[o.skill as SkillName] && baseLevel(c, o.skill as SkillName) < o.level && Math.round(captiveFloorAt(c, o.level)) < o.price);
/** The captives that hold the ask but sell for more at the Market than the buyer pays (both UIs say why they are not listed). */
export const captiveDear = (s: GameState, o: CaptiveOffer): Merc[] => (s.roster.pens ?? []).filter(c => baseLevel(c, o.skill as SkillName) >= o.level && holdsCond(c, o.cond) && captivePrice(c) >= o.price);
/** The open Captive buyers on the board, with their place number on it (the Contracts Office's cc<n> / cd<n> ids). */
export const captiveBuyers = (s: GameState): { o: CaptiveOffer; n: number }[] =>
  (s.contracts?.offers ?? []).flatMap((o, i) => (o.kind === 'captive' && o.status === 'open' ? [{ o, n: i + 1 }] : []));
/** D-0435: a Captive buyer's weeks left on the board (this week included) and the most it ever stands (P.contracts.captiveWeeks), for both UIs. */
export const buyerWeeks = (s: GameState, o: CaptiveOffer): { left: number; max: number } => ({ left: Math.max(0, o.until - s.week + 1), max: P.contracts.captiveWeeks });
/** D-0438: the Pens screen's line on one open Captive buyer, both UIs: who fills it now, else who could train toward it at the Pit. */
export function buyerFit(s: GameState, o: CaptiveOffer): string {
  const fill = captiveMatches(s, o), near = captiveNear(s, o);
  return fill.length ? `Fills it: ${fill.map(c => c.name).join(', ')}.` : near.length ? `Train toward it at the ${PIT} by week ${o.until}: ${near.map(c => c.name).join(', ')}.` : 'No captive here fits it.';
}
/** D-0438: what the open Captive buyers want of one captive (its card, both UIs): the offer it fills, or the level it could train toward. */
export const captiveWants = (s: GameState, c: Merc): string[] => captiveBuyers(s).flatMap(({ o, n }) =>
  captiveMatches(s, o).some(x => x.id === c.id) ? [`fills offer ${n} (${o.client}, ${o.price}g)`]
    : captiveNear(s, o).some(x => x.id === c.id) ? [`train ${o.skill} to ${o.level} by week ${o.until} for offer ${n} (${o.price}g)`] : []);

// ------------------------------------------------------------ Training Pit lessons (training.md "Captive skill lessons")

/** The captives in a lesson, in pens order; only the first P.captives.pitSeats are taught (the choices never seat more). */
export const pitStudents = (s: GameState): Merc[] => (s.roster.pens ?? []).filter(c => c.pitSkill && c.skills[c.pitSkill]).slice(0, P.captives.pitSeats);
export const pitSeatsFree = (s: GameState): number => P.captives.pitSeats - pitStudents(s).length;

/** What the Pit's Trainers at home would put out this week (their WP, as the Job board's preview reads it): the lesson's pace. */
export function pitOutput(s: GameState): number {
  const b = s.base.buildings[PIT];
  if (!b) return 0;
  const away = new Set(awayIds(s)), slots = activeSlots(activeNodes(s, b), 0, PIT);
  return round1((b.jobs[0]?.workers ?? []).slice(0, slots).filter(id => !away.has(id)).reduce((a, id) => a + jobOutput(s, id, PIT, 0), 0));
}

/** D-0428: a captive's lesson as the screens show it: raw XP a week, the weeks to the skill's next level, or why it is paused. */
export function captiveLesson(s: GameState, c: Merc, skill: SkillName | undefined = c.pitSkill): { xp: number; weeks: number | null; why: string } {
  if (!skill || !c.skills[skill]) return { xp: 0, weeks: null, why: 'no lesson' };
  if (!s.base.buildings[PIT]) return { xp: 0, weeks: null, why: `no ${PIT}` };
  const xp = Math.round(pitOutput(s) * P.captives.xpPerWp);
  if (xp <= 0) return { xp: 0, weeks: null, why: `no Trainer at work at the ${PIT}` };
  const lv = c.skills[skill]!.level;
  return { xp, weeks: lv >= P.roster.maxLevel ? null : lessonWeeks(c, skill, lv + 1, xp), why: '' };
}
const weeksText = (w: number | null): string => (w == null ? 'no further level' : w > P.training.previewWeeks ? `${P.training.previewWeeks}+ weeks a level` : `${w} week${w === 1 ? '' : 's'} to the next level`);

/**
 * Week step 7c (after the XP): each captive in a Pit lesson gets P.captives.xpPerWp skill XP per WP of the Pit's output this week
 * (s.base.output, set by runHomeWork; 0 with no Trainer at work), through gainSkillXp: the star cap applies; a captive has no
 * level or Terror ceiling and never earns character XP (D-0428, D-0389 sections 3 to 5). Returns the report lines.
 */
export function trainCaptives(s: GameState, ev: GameEvent[]): string[] {
  const seated = pitStudents(s);
  if (!seated.length || !s.base.buildings[PIT]) return [];
  const out = s.base.output[PIT] ?? 0;
  if (out <= 0) return [`Training Pit: no Trainer at work, ${seated.length} captive lesson${seated.length === 1 ? '' : 's'} paused.`];
  return seated.map(c => {
    const k = c.pitSkill!, sk = c.skills[k]!, before = sk.level, xp = Math.round(out * P.captives.xpPerWp);
    gainSkillXp(c, k, xp, ev);
    ev.push({ t: 'xp', unit: c.id, amount: xp, skill: k, text: `${c.name} (captive) +${xp} ${k} XP at the ${PIT}.` });
    return `Training Pit: ${c.name} (captive) ${k} +${xp} XP${sk.level > before ? ` (${k} reaches ${sk.level})` : ` (${round1(sk.xp)}/${P.roster.skillXpToNext[sk.level] ?? '-'})`}.`;
  });
}

// ------------------------------------------------------------ choices and commands

const skillNo = (k: SkillName): number => ALL_SKILLS.indexOf(k) + 1;

function lessonChoices(s: GameState): Choice[] {
  const out: Choice[] = [];
  if (!s.base.buildings[PIT]) return out;
  const free = pitSeatsFree(s) > 0, seated = new Set(pitStudents(s).map(c => c.id));
  for (const c of s.roster.pens ?? []) {
    const n = idNum(c.id);
    if (!free && !seated.has(c.id)) continue; // every seat taken: stop a lesson first
    for (const k of ALL_SKILLS) {
      const sk = c.skills[k];
      if (!sk || k === c.pitSkill) continue;
      const l = captiveLesson(s, c, k);
      out.push({
        id: `cpt${n}k${skillNo(k)}`, group: 'pit', cmd: { t: 'pitLesson', unit: c.id, skill: k },
        label: `${c.pitSkill ? 'Switch' : 'Train'} ${c.name}'s ${k} ${starText(sk.star)} (BASE ${sk.level}) at the ${PIT}: ${l.why || `about ${l.xp} XP a week, ${weeksText(l.weeks)}`}`,
        preview: { skill: k, level: sk.level, xp: l.xp, weeks: l.weeks, why: l.why, seatsFree: pitSeatsFree(s) },
      });
    }
  }
  for (const c of pitStudents(s)) out.push({ id: `cpx${idNum(c.id)}`, group: 'pit', label: `Stop ${c.name}'s ${c.pitSkill} lesson (frees a Pit seat)`, cmd: { t: 'pitLesson', unit: c.id, skill: null } });
  return out;
}

/** Choices on the pens screen (lessons, the upgrade) and the Training Pit's card (lessons). Selling is the quest module's. */
export function captiveChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen;
  if (sc.name === 'building' && sc.id === PIT) return lessonChoices(s);
  if (sc.name !== 'pens' || !pensOpen(s)) return [];
  const out = lessonChoices(s), fee = P.captives.upgradeFee;
  if (s.base.buildings['Captive Quarters'] && !joinBlock(s, 'thrall') && s.gold >= fee) { // D-0813: a free cell (D-0839: the manpower limit warns, upgradeWarn)
    for (const c of s.roster.pens ?? []) out.push({
      id: `cup${idNum(c.id)}`, group: 'enthrall', cmd: { t: 'enthrall', unit: c.id },
      label: `Upgrade ${c.name} ${starText(unitStar(c))} to a thrall for ${fee} gold (a free cell; one-way: works Jobs under Terror from Lv 1)`,
      preview: { fee, gold: s.gold - fee, cellsFree: freeCells(s) - 1 },
    });
  }
  return out;
}

/** D-0428 item 7: the gold fee to upgrade a captive to a thrall, for both UIs (shown even while the upgrade is blocked). */
export const upgradeFee = (): number => P.captives.upgradeFee;

/** Why no upgrade choice is listed now ('' when they are), for both UIs. */
export function upgradeBlock(s: GameState): string {
  if (!(s.roster.pens ?? []).length) return '';
  if (!s.base.buildings['Captive Quarters']) return 'Upgrade to a thrall: build the Captive Quarters first (its cells hold thralls).';
  if (joinBlock(s, 'thrall')) return `Upgrade to a thrall: ${joinBlock(s, 'thrall')}`; // a full cell block (D-0813)
  if (s.gold < P.captives.upgradeFee) return `Upgrade to a thrall: needs ${P.captives.upgradeFee} gold (have ${s.gold}).`;
  return '';
}

/** D-0839, D-0840: the warning before an upgrade that would put (keep) the company over the manpower limit, both UIs; '' when it
 *  fits or the upgrade is not open (upgradeBlock says why). Nothing is blocked by it. */
export function upgradeWarn(s: GameState): string {
  if (!(s.roster.pens ?? []).length || upgradeBlock(s) || !s.base.buildings['Captive Quarters']) return '';
  const w = manpowerWarn(s, 'thrall');
  return w ? `Upgrade to a thrall: ${w}` : '';
}

/** D-0428: apply a Pit lesson or an upgrade (already checked against choices()). */
export function applyCaptiveCommand(s: GameState, cmd: { t: 'pitLesson'; unit: string; skill: SkillName | null } | { t: 'enthrall'; unit: string }, ev: GameEvent[]): void {
  const c = findCaptive(s, cmd.unit);
  if (!c) return err(ev, 'No such captive.');
  if (cmd.t === 'pitLesson') {
    if (cmd.skill == null) { const k = c.pitSkill; delete c.pitSkill; ev.push({ t: 'info', text: `${c.name}'s ${k ?? ''} lesson stops.` }); return; }
    if (!c.skills[cmd.skill]) return err(ev, `${c.name} does not hold ${cmd.skill}.`); // training never adds a skill (D-0389 section 4)
    if (!c.pitSkill && pitSeatsFree(s) <= 0) return err(ev, 'Every Pit seat is taken.');
    c.pitSkill = cmd.skill;
    const l = captiveLesson(s, c);
    ev.push({ t: 'info', text: `${c.name} trains ${cmd.skill} at the ${PIT}${l.why ? ` (paused: ${l.why})` : `: about ${l.xp} XP a week`}.` });
    return;
  }
  const fee = P.captives.upgradeFee;
  if (!s.base.buildings['Captive Quarters'] || freeCells(s) <= 0) return err(ev, 'No free cell.');
  const over = manpowerWarn(s, 'thrall'); // D-0839: the overall manpower limit blocks nothing; the line says what going over costs
  if (s.gold < fee) return err(ev, `The upgrade needs ${fee} gold.`);
  // D-0428 item 7: one-way; keeps identity, stars, skills (BASE levels and their XP), traits; Lv 1 with 0 XP; Terror from now on
  s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
  delete c.captive;
  delete c.pitSkill;
  Object.assign(c, { thrall: true, level: 1, xp: 0, morale: 0, needs: {}, moraleLevel: 1, joined: s.week });
  c.hp = maxHp(c);
  s.roster.thralls.push(c);
  const outRelic = houseUnit(s, c.id, true);
  s.gold -= fee;
  tally(s, 'enthrall');
  ev.push({ t: 'enthrall', unit: c.id, text: `${c.name} becomes a thrall in a cell for ${fee} gold (gold ${s.gold}).${outRelic ? ` ${outRelic} does not fit the cell's slot and goes back to the stock.` : ''}${over ? ` ${over}` : ''}` });
}

/** D-0428 (ui-ai.md Pens: "opens its card"): a captive card's status line, both UIs: in the pens, its sale price, its Pit lesson. No Level, XP, wage or Morale: a captive never works. */
export function captiveStatus(s: GameState, c: Merc): string {
  const l = captiveLesson(s, c);
  return `Captive ${starText(unitStar(c))} in the pens (${YARD}), from a Lv ${c.dropLevel} Unknown · sells ${captivePrice(c)}g (best BASE skill ${bestBase(c)}) · ${c.pitSkill ? `${PIT} lesson: ${c.pitSkill}${l.why ? ` (paused: ${l.why})` : ` +${l.xp} XP a week, ${weeksText(l.weeks)}`}` : 'no lesson'}. Train, sell or upgrade it on Pens.`;
}

/** D-0438: the upgrade's state on the Pens screen, both UIs: the free cells, the fee, the gold. */
export const upgradeLine = (s: GameState): string =>
  `${s.base.buildings['Captive Quarters'] ? `${freeCells(s)} free cell${freeCells(s) === 1 ? '' : 's'} in Captive Quarters` : 'no Captive Quarters'} · fee ${P.captives.upgradeFee} gold (gold ${s.gold})`;
/** D-0438: the captive Strangers waiting on Unknowns, for the Pens screen ('' when none); with no free pen the screen adds `pensFull`. */
export function pensWaiting(s: GameState): string {
  const n = s.roster.met.filter(m => m.captive).length;
  return n ? `${n} captive Stranger${n === 1 ? '' : 's'} waiting on Unknowns${freePens(s) > 0 ? ': keep them into a free pen there.' : '.'}` : '';
}
/** D-0438: the Roster's line on the captives held ('' when none), both UIs. */
export function captivesHeld(s: GameState): string {
  const n = s.roster.pens?.length ?? 0;
  return n ? `${n} captive${n === 1 ? '' : 's'} in the pens (they never work; train, sell or upgrade them on Pens). Thralls are the cells' workers.` : '';
}

/**
 * The pens screen as text (the CLI prints it; the GUI's Pens screen draws the same reads, D-0438): the cap, the Pit, the upgrade
 * (cells, fee, gold, what blocks it), the captive Strangers waiting, the open Captive buyers and who fills or could train toward
 * each, and each captive's stars, BASE skills, traits, price, lesson and the buyers that want it.
 */
export function pensLines(s: GameState): string[] {
  const ro = s.roster;
  if (!pensOpen(s)) return [`No pens: build the ${YARD} (research it in the Captives tree). Captive Unknowns are found only once the pens stand.`];
  const pit = s.base.buildings[PIT];
  const out = [
    `Pens ${ro.pens.length}/${penCap(s)} (${YARD} T${s.base.buildings[YARD]!.tier}; +${P.captives.pensPerTier} a tier). Captives cost nothing and never work; train, sell, fill a Captive buyer (Contracts Office) or upgrade to a thrall (${P.captives.upgradeFee} gold and a free cell).`,
    pit ? `${PIT}: ${pitStudents(s).length}/${P.captives.pitSeats} lesson seats, Trainer output about ${pitOutput(s)} WP = ${Math.round(pitOutput(s) * P.captives.xpPerWp)} skill XP a week each (${P.captives.xpPerWp} XP a WP)` : `No ${PIT}: build it to train captives' skills.`,
    `Upgrade: ${upgradeLine(s)}`,
  ];
  const block = upgradeBlock(s), warn = upgradeWarn(s), waiting = pensWaiting(s), bs = captiveBuyers(s);
  if (block) out.push(block);
  if (warn) out.push(warn); // D-0840: before the click
  if (waiting) out.push(waiting, ...(freePens(s) <= 0 ? [pensFull(s)] : []));
  if (bs.length) out.push(`Captive buyers on the board (accept on the Contracts Office):`, ...bs.map(({ o, n }) => `  ${n}. ${o.text} ${buyerFit(s, o)}`));
  out.push(ro.pens.length ? 'Captives:' : '  (no captives: keep one from a captive Stranger on Unknowns)');
  ro.pens.forEach((c, i) => {
    const skills = ALL_SKILLS.filter(k => c.skills[k]).map(k => `${k} ${starText(c.skills[k]!.star)} ${c.skills[k]!.level}${c.skills[k]!.xp ? ` (${round1(c.skills[k]!.xp)}/${P.roster.skillXpToNext[c.skills[k]!.level] ?? '-'} XP)` : ''}`);
    const l = captiveLesson(s, c);
    out.push(`  ${i + 1}. ${c.name} ${starText(unitStar(c))} · sells ${captivePrice(c)}g (best BASE skill ${bestBase(c)}) · ${c.pitSkill ? `lesson: ${c.pitSkill}${l.why ? ` (paused: ${l.why})` : ` +${l.xp} XP a week, ${weeksText(l.weeks)}`}` : 'no lesson'}`,
      `     skills (BASE levels): ${skills.join(', ')}`,
      `     traits: ${c.traits.map(t => t.name).join(', ')}`,
      ...captiveWants(s, c).map(w => `     Captive buyer: ${w}`));
  });
  return out;
}
