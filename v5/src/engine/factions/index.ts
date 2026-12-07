// engine/factions: factions, part 1, the favour economy (D-1122; docs/design/factions.artifact.html "The system", "The math", "Each
// faction's loot table"; D-1103 points 342-431, 488-490). Favour is a good in `s.stock` under its faction's key (keys.ts): the Embassy's
// tiles make it as a workshop makes goods (2 a WP), it can go below 0, and it drops each week by the fixed decay of the ladder step it
// has reached, never below 10 (debt never recovers). Each faction has two lanes: the value lane (40 / 160 / 640) fills a meter with the
// step's WP a week toward a loot pull of 8 weeks of it from the faction's own loot table; the free lane (20 / 80 / 320 / 1000) counts
// weeks toward a unit of its race or a one-time blueprint. Rewards arrive as a notice in the week's report (deliverReward, the one place
// a reward lands, so the events system can turn it into an event card later). Part 2 (faction quests, the favour bonus, weird mods,
// relation events) builds on addFavour, factionLoot and the roster data.

import { P } from '../params';
import { FACTION, FACTIONS, FACTION_OF_RACE, NO_FACTION, type FactionDef } from '../data/factions';
import { RACES, raceLabel, raceWord } from '../data';
import type { Choice, FactionsCommand, FactionsState, GameEvent, GameState, LaneReward, LaneState, Lean, Merc, Ticket } from '../types';
import { chance, float, weighted } from '../rng';
import { err, hash, info, tally } from '../util';
import { difficultyOdds, dropLabel, factionOnlyRows, goldChance, grantDrops, loot, lootTable, type LootPull, type LootRow } from '../loot';
import { newTicket, prepareUnit } from '../roster';
import { promiseLean } from '../roster/tickets';
import { pensOpen } from '../roster/captives';
import { ticketLine } from '../text';
import { CAPTIVE_MARKET } from '../base/tree';
import { EMBASSY, favourKey, factionsOpen, hasBlueprint, raceBlueprint, raceSearched, t5Blueprint } from './keys';
import { forecastRelations, relationText, runningRelations } from './relations';
import { postEvent } from '../events/post';
import { POSTS } from '../events/data';
import { dealOdds, dealWeight, factionPeopleLine } from './deals';

export * from './keys';
export * from './relations';
export * from './deals';
export { FACTION, FACTIONS, FACTION_OF_RACE, NO_FACTION, type FactionDef } from '../data/factions';

const EPS = 1e-9;
const r1 = (x: number): number => Math.round(x * 10) / 10;
const signed = (x: number): string => `${x >= 0 ? '+' : '−'}${r1(Math.abs(x))}`;

// ------------------------------------------------------------ favour and the ladder

/** A faction's favour now (below 0: a debt). */
export const favour = (s: GameState, id: string): number => s.stock[favourKey(id)] ?? 0;
/** D-1103 points 358, 369, 377: favour's worth in WP: 0.5 a point, a point of debt 0.25. */
export const favourWp = (fav: number): number => (fav >= 0 ? fav * P.factions.favourWp : fav * P.factions.debtWp);
/** The ladder step favour has reached (point 375), 0 below the first. */
export const stepAt = (fav: number): number => P.factions.ladder.filter(x => fav + EPS >= x).at(-1) ?? 0;
/** The next step up, or null past the top. */
export const nextStep = (fav: number): number | null => P.factions.ladder.find(x => fav + EPS < x) ?? null;
/** D-1103 points 375-382, 425: the fixed decay a week at the reached step (0 below 10). */
export const decayAt = (fav: number): number => { const i = P.factions.ladder.indexOf(stepAt(fav)); return i < 0 ? 0 : P.factions.decay[i] ?? 0; };
/** The value lane's row at its reached step (40 / 160 / 640), or null below 40. */
export const valueLaneRow = (fav: number) => P.factions.value.filter(v => fav + EPS >= v.step).at(-1) ?? null;
/** The free lane's row at its reached step (20 / 80 / 320 / 1000), or null below 20. */
export const freeLaneRow = (fav: number) => P.factions.free.filter(v => fav + EPS >= v.step).at(-1) ?? null;
/** Point 375: at 10 the faction's quests open (part 2 reads it). */
export const questsOpen = (s: GameState, id: string): boolean => factionsOpen(s) && favour(s, id) + EPS >= P.factions.questsAt;

/**
 * Part 2's door: add (or take, a negative amount) favour with a faction, e.g. a faction quest's free bonus. Nothing before the
 * Embassy stands (point 349: "no faction" moves no favour). Returns the report line, or null when nothing moved.
 */
export function addFavour(s: GameState, id: string, amount: number, why: string): string | null {
  const f = FACTION[id];
  if (!f || !factionsOpen(s) || Math.abs(amount) < EPS) return null;
  const k = favourKey(f), before = s.stock[k] ?? 0;
  s.stock[k] = before + amount;
  return `${f.name} favour ${signed(amount)} (${why}): ${r1(before)} → ${r1(s.stock[k]!)}.`;
}

// ------------------------------------------------------------ each faction's loot table (points 426-430, tools/faction-lane-odds.ts)

const ITEM_ROWS = ['raise', 'addSkill', 'heal', 'attrTrade', 'rerollAttack', 'annul'];
const LEAN_ROW: Record<string, string> = { 'Recruit ticket': 'recruit', 'Captive ticket': 'captive', 'Relic ticket': 'relic', Lootbox: 'box', Goods: 'goods', 'XP items': 'skillXp' };
/**
 * A faction's loot table, derived from its roster row, never hand-made (point 427): the general table with its loot lean's row weighing
 * P.factions.leanWeight (Items: every item row; XP items: the Skill XP row; Gold: its chance, factionGoldChance; none: nothing) and its
 * own specific Raise a skill and Skill XP rows (P.factions.lootRows, weighing 5), each naming one of its skills.
 */
export function factionLootRows(f: FactionDef): LootRow[] {
  const w = P.factions.leanWeight, leaned = (row: string): boolean => (f.lean === 'Items' && ITEM_ROWS.includes(row)) || (!!f.lean && LEAN_ROW[f.lean] === row);
  return [...lootTable().map(r => (leaned(r.row) ? { ...r, weight: w } : r)), ...factionOnlyRows().map(r => ({ ...r, skills: f.skills }))];
}
/** Point 429: a Gold lean weighs the Gold chance 5 against the rest (medium 40% → 77%); other leans keep the difficulty's. */
export function factionGoldChance(f: FactionDef, difficulty: string): number {
  const g = goldChance(difficulty), w = P.factions.leanWeight;
  return f.lean === 'Gold' ? (w * g) / (1 + (w - 1) * g) : g;
}
/** D-1124 (D-1103 point 399): a faction quest's and request's own row: Favour at Common, the budget left converted at favour's value. */
const FAVOUR_ROW: LootRow = { row: 'favour', price: 1, weight: 1, unlock: 'always', cells: { 0: [{ thing: 'favour' }] } };
/**
 * Part 2's door too: one pull from a faction's own table at a difficulty's odds (its goods ×5 in a goods draw, its tickets of its race).
 * D-1124: `deal` (a faction quest or request, point 399) adds the Favour row; `lean` / `leanMult` the War Room's ticks as on any quest;
 * `from` where its Unknowns say they came from.
 */
export function factionLoot(s: GameState, id: string, budget: number, o: { difficulty: string; level: number; deal?: boolean; lean?: readonly string[]; leanMult?: number; from?: Ticket['from']; off?: readonly string[] }): LootPull {
  const f = FACTION[id]!;
  return loot(s, budget, {
    odds: difficultyOdds(o.difficulty), gold: factionGoldChance(f, o.difficulty), level: o.level, from: o.from ?? 'faction', rows: [...factionLootRows(f), ...(o.deal ? [FAVOUR_ROW] : [])],
    goods: Object.values(f.goods).flat(), race: f.race, faction: f.id, ...(o.deal ? { favour: favourKey(f) } : {}), ...(o.lean?.length ? { lean: o.lean, leanMult: o.leanMult } : {}), ...(o.off?.length ? { off: o.off.filter(k => k !== 'gold') } : {}),
    ...(o.off?.includes('gold') ? { gold: 0 } : {}),
  });
}

// ------------------------------------------------------------ the two lanes (points 375, 381-384, 399, 428-430)

const factionsState = (s: GameState): FactionsState => (s.factions ??= { lanes: {}, blueprints: [], searches: [] });
const emptyLane = (): LaneState => ({ cur: null, saved: [] });

/** A value reward: a pull worth P.factions.valueWeeks of the step's WP, its meter ±P.loot.variance (point 384: it fluctuates). */
function startValue(s: GameState, step: number): LaneReward {
  const row = P.factions.value.find(v => v.step === step)!;
  return { step, need: row.wp * P.factions.valueWeeks * (1 + (float(s.rng) * 2 - 1) * P.loot.variance), fill: 0, kind: 'pull' };
}
/** A free reward, rolled at its start and hidden: the race search blueprint (90% while not owned), at the top step the T5 blueprint
 *  (90% while not owned), else a unit at the step's star (half a star above one time in 4, which takes longer). */
function startFree(s: GameState, f: FactionDef, step: number): LaneReward {
  const r = s.rng, F = P.factions, top = F.free.at(-1)!.step;
  if (!hasBlueprint(s, raceBlueprint(f.race)) && chance(r, F.blueprintChance)) return { step, need: F.freeWeeks.blueprint, fill: 0, kind: 'race' };
  if (step >= top && !hasBlueprint(s, t5Blueprint(f.t5)) && chance(r, F.blueprintChance)) return { step, need: F.freeWeeks.blueprint, fill: 0, kind: 't5' };
  const better = chance(r, F.betterChance), star = F.free.find(v => v.step === step)!.star + (better ? 0.5 : 0);
  return { step, need: better ? F.freeWeeks.better : F.freeWeeks.usual, fill: 0, kind: 'unit', star };
}
/** Point 382: the saved reward of the highest step favour has reached again, taken off the saved list. */
function resume(lane: LaneState, step: number): LaneReward | null {
  let at = -1;
  lane.saved.forEach((x, i) => { if (x.step <= step && (at < 0 || x.step > lane.saved[at]!.step)) at = i; });
  return at < 0 ? null : lane.saved.splice(at, 1)[0]!;
}
/**
 * One lane's week (point 382): a reward whose step favour fell below is saved; the lane works a saved one it has reached again, else a
 * new one at its step; the meter fills by `rate` (the reached step's); a full meter delivers and the leftover carries into the next.
 * A climb finishes the reward in progress first (it keeps its own step and size).
 */
function advance(s: GameState, f: FactionDef, lane: LaneState, step: number, rate: number, start: (step: number) => LaneReward, ev: GameEvent[], lines: string[]): void {
  if (lane.cur && lane.cur.step > step) { lane.saved.push(lane.cur); lane.cur = null; }
  if (!step) return;
  lane.cur ??= resume(lane, step) ?? start(step);
  lane.cur.fill += rate;
  while (lane.cur && lane.cur.fill + EPS >= lane.cur.need) {
    const done = lane.cur, left = done.fill - done.need;
    lines.push(deliverReward(s, f, done, ev));
    lane.cur = resume(lane, step) ?? start(step);
    lane.cur.fill += Math.max(0, left);
  }
}

/**
 * Loop step 7f (after the goods' decay): each faction's favour decays by its reached step's fixed amount (never below 10; a debt
 * not at all), then its value and free lanes run. Nothing before the Embassy stands. Returns the report's lines (the rewards).
 */
export function factionWeek(s: GameState, ev: GameEvent[]): string[] {
  if (!factionsOpen(s)) return [];
  const lines: string[] = [], F = P.factions;
  for (const f of FACTIONS) {
    const k = favourKey(f), fav0 = s.stock[k] ?? 0;
    if (fav0 + EPS >= F.floor) s.stock[k] = Math.max(F.floor, fav0 - decayAt(fav0)); // points 375, 377, 425
    const fav = s.stock[k] ?? 0, v = valueLaneRow(fav), fr = freeLaneRow(fav);
    if (!v && !fr && !s.factions?.lanes[f.id]) continue;
    const ln = (factionsState(s).lanes[f.id] ??= { value: emptyLane(), free: emptyLane() });
    advance(s, f, ln.value, v?.step ?? 0, v?.wp ?? 0, st => startValue(s, st), ev, lines);
    advance(s, f, ln.free, fr?.step ?? 0, 1, st => startFree(s, f, st), ev, lines);
  }
  return lines;
}

/** D-1127: what a ladder step starts, in words (the New standing notice names it): quests at 10, a lane's reward at its steps. */
function stepStarts(step: number): string {
  const F = P.factions, v = F.value.find(x => x.step === step), fr = F.free.find(x => x.step === step), out: string[] = [];
  if (step === F.questsAt) out.push('their quests and requests open');
  if (v) out.push(`their value lane: a gift worth ${F.valueWeeks} weeks of ${v.wp} WP at ${v.difficulty} odds`);
  if (fr) out.push(`their free lane: a ${Math.floor(fr.star)}${fr.star % 1 ? '½' : ''}★ unit of their people every ${F.freeWeeks.usual} weeks, or a blueprint`);
  return out.join('; ') || 'more of their work';
}

/**
 * D-1127 (the Event list's factions rows; D-1103 points 488, 490), week step 7h: each faction's standing changes posted as events, read
 * off its favour against what was seen: a ladder step higher than any before (New standing, a notice naming what starts), falling under
 * 10 (Out of favour, a notice), reaching −10 (In debt, a headline: "they may come to collect"), climbing back above it (Debt settled, news).
 * A step lost and regained is silent (only a new highest step posts). Nothing before the Embassy stands (favour never moves).
 */
export function standingWeek(s: GameState, ev: GameEvent[]): void {
  if (!factionsOpen(s)) return;
  const st = (factionsState(s).standing ??= {}), D = P.factionDeals.debtLine;
  for (const f of FACTIONS) {
    const fav = favour(s, f.id), step = stepAt(fav), band = fav <= D + EPS ? 'debt' : fav + EPS >= P.factions.questsAt ? 'ok' : 'out';
    const was = st[f.id] ?? { best: 0, band: 'out' as const };
    const post = (k: 'standing' | 'out' | 'inDebt' | 'settled', line: string): void => {
      const x = POSTS[k];
      postEvent(s, { id: x.id, poster: 'factions', class: x.class, star: x.star, title: `${x.title} ${k === 'inDebt' ? 'to' : 'with'} ${f.name}`, line, good: k === 'standing' || k === 'settled', faction: f.id }, ev);
    };
    // one notice, naming what each step passed starts (a jump from 0 to 22 opens the quests at 10 and the free lane at 20)
    if (step > was.best) post('standing', `${f.name} favour reached ${step}: ${P.factions.ladder.filter(x => x > was.best && x <= step).map(stepStarts).join('; ')}.`);
    if (band === 'debt' && was.band !== 'debt') post('inDebt', `${f.name} favour is ${r1(fav)}, at or below ${D}: they may come to collect (Debt Collectors). Only the Embassy's lobbying repays it.`);
    if (band !== 'debt' && was.band === 'debt') post('settled', `${f.name} favour is back above ${D} (${r1(fav)}): no more Debt Collectors.`);
    if (band === 'out' && was.band === 'ok') post('out', `${f.name} favour fell below ${P.factions.questsAt} (${r1(fav)}): they post no work until it is back at ${P.factions.questsAt}.`);
    st[f.id] = { best: Math.max(was.best, step), band };
  }
}

/** Point 429: a free unit is a recruit or a captive, 2 : 1, its loot lean 5; with no pens always a recruit. */
function unitKind(s: GameState, f: FactionDef): 'recruit' | 'captive' {
  if (!pensOpen(s)) return 'recruit';
  const w = P.factions.unitWeights, L = P.factions.leanWeight;
  const rec = f.lean === 'Recruit ticket' ? L : w.recruit, cap = f.lean === 'Captive ticket' ? L : w.captive;
  return weighted(s.rng, ['recruit', 'captive'] as const, k => (k === 'recruit' ? rec : cap));
}

/**
 * The one place a lane's reward lands (D-1122: the events system will turn this into an event card): a value pull (goods, gold,
 * Unknowns, items, a box) given at once; a blueprint kept for good; a unit Unknown of the faction's race. Returns the report line.
 */
export function deliverReward(s: GameState, f: FactionDef, r: LaneReward, ev: GameEvent[]): string {
  const st = factionsState(s), race = raceLabel(f.race);
  let text: string;
  if (r.kind === 'pull') {
    const row = P.factions.value.find(v => v.step === r.step) ?? P.factions.value[0]!;
    const pull = factionLoot(s, f.id, r.need * P.base.wpToGold, { difficulty: row.difficulty, level: row.level });
    const gold = pull.gold + grantDrops(s, pull.drops, ev);
    s.gold += gold;
    text = `${f.name} sends a gift (favour ${r.step}): ${[...pull.drops.map(dropLabel), ...(gold ? [`${gold} gold`] : [])].join(' + ') || 'nothing'}.`;
  } else if (r.kind === 'race' && !hasBlueprint(s, raceBlueprint(f.race))) {
    st.blueprints.push(raceBlueprint(f.race));
    text = `${f.name} sends the ${race} search blueprint: the ${race} search is a free upgrade on the Factions screen; then the Inn's and the ${CAPTIVE_MARKET}'s Kin notices can tick ${race}.`;
  } else if (r.kind === 't5' && !hasBlueprint(s, t5Blueprint(f.t5))) {
    st.blueprints.push(t5Blueprint(f.t5));
    text = `${f.name} sends the ${f.t5} T5 blueprint: its T5 upgrade (+${Math.round(P.factions.t5Mod * 100)}% Effectiveness) can be bought at tier 4.`;
  } else {
    const row = P.factions.free.find(v => v.step === r.step) ?? P.factions.free[0]!, star = r.star ?? row.star, kind = unitKind(s, f);
    const raceLean: Lean = { group: 'Trait', kind: 'race', name: f.race, strength: 'guaranteed' };
    const t = newTicket(s, kind, star, row.level, 'faction', [promiseLean(s.rng, star), raceLean], false);
    t.star = star; t.text = ticketLine(s, t); // the race is the faction's promise, not a star of its own
    t.faction = f.id; // D-1137: its unit leans the faction's favoured traits and backgrounds
    s.roster.tickets.push(t);
    prepareUnit(s, t);
    tally(s, 'unknown');
    text = `${f.name} sends a ${Math.floor(star)}${star % 1 ? '½' : ''}★ ${raceWord(f.race)} ${kind} Unknown (favour ${r.step}): it waits on Unknowns.`;
  }
  ev.push({ t: 'info', text });
  // D-1126 (points 468, 381): a lane's gift arrives as an event, news (never a popup), its star the prize's (a unit's star; a blueprint 3★, the T5 one 5★; a pull 1★ to its best piece's)
  const star = r.kind === 'unit' ? r.star ?? 1 : r.kind === 'race' ? 3 : r.kind === 't5' ? 5 : 1;
  postEvent(s, { id: `faction.gift.${r.kind}`, poster: 'factions', class: 'news', star, title: `A gift from ${f.name}`, line: text, good: true, faction: f.id });
  return text;
}

// ------------------------------------------------------------ a merc's origin (point 425)

/** D-1122 (Claude's reading of point 425): a unit's origin faction, flavour only: its race's faction, or the factionless
 *  (P.factions.factionless of the time), read from the seed and its id (no rng draw, so every seed plays as before). */
export function originOf(s: GameState, m: Pick<Merc, 'id' | 'traits'>): FactionDef | null {
  const race = m.traits.find(t => t.kind === 'race')?.name, f = race ? FACTION_OF_RACE[race as keyof typeof FACTION_OF_RACE] : undefined;
  if (!f) return null;
  return (hash(`${s.seed}:origin:${m.id}`) % 1000) / 1000 < P.factions.factionless ? null : f;
}
export const originText = (s: GameState, m: Pick<Merc, 'id' | 'traits'>): string => originOf(s, m)?.name ?? NO_FACTION;

// ------------------------------------------------------------ the views both UIs read

export interface LaneView { step: number; fill: number; need: number; unit: 'WP' | 'weeks'; saved: { step: number; fill: number; need: number }[]; rate: number }
export interface FactionView {
  def: FactionDef; favour: number; worthWp: number; step: number; next: number | null; decay: number; questsOpen: boolean; debt: boolean;
  value: LaneView | null; free: LaneView | null; tiles: number; target: number | null;
}
const laneView = (lane: LaneState | undefined, step: number, rate: number, unit: LaneView['unit']): LaneView | null => {
  if (!lane?.cur && !lane?.saved.length && !step) return null;
  return { step: lane?.cur?.step ?? step, fill: lane?.cur?.fill ?? 0, need: lane?.cur?.need ?? 0, unit, saved: (lane?.saved ?? []).map(x => ({ step: x.step, fill: x.fill, need: x.need })), rate };
};
/** One faction as both UIs show it: favour, its worth, the step and the next, the week's decay, both lanes' meters, the Embassy tiles lobbying it. */
export function factionView(s: GameState, f: FactionDef): FactionView {
  const fav = favour(s, f.id), ln = s.factions?.lanes[f.id], v = valueLaneRow(fav), fr = freeLaneRow(fav), b = s.base.buildings[EMBASSY];
  return {
    def: f, favour: fav, worthWp: favourWp(fav), step: stepAt(fav), next: nextStep(fav), decay: fav + EPS >= P.factions.floor ? Math.min(decayAt(fav), fav - P.factions.floor) : 0,
    questsOpen: questsOpen(s, f.id), debt: fav < 0,
    value: laneView(ln?.value, v?.step ?? 0, v?.wp ?? 0, 'WP'), free: laneView(ln?.free, fr?.step ?? 0, fr ? 1 : 0, 'weeks'),
    tiles: b?.tiles.filter(k => k === favourKey(f)).length ?? 0, target: b?.targets?.[favourKey(f)] ?? null,
  };
}
const meter = (l: LaneView | null, what: string): string => {
  if (!l) return `${what}: not reached`;
  const saved = l.saved.length ? ` · saved: ${l.saved.map(x => `${x.step}'s ${r1(x.fill)}/${r1(x.need)}`).join(', ')}` : '';
  return l.need ? `${what} (${l.step}): ${r1(l.fill)} / ${r1(l.need)} ${l.unit}${l.rate ? ` (+${r1(l.rate)} a week)` : ' (paused: favour below its step)'}${saved}` : `${what}: paused${saved}`;
};
/** The Factions screen's text (the CLI prints it; the GUI's panel draws factionView). */
export function factionLines(s: GameState): string[] {
  if (!factionsOpen(s)) return [`Factions open when the ${EMBASSY} is built (research it under the Market). Until then every quest, request and event is "${NO_FACTION}".`, ...relationLines(s)];
  const F = P.factions, D = P.factionDeals, out = [
    `Favour is made at the ${EMBASSY} (${1 / F.favourWp} a WP, each tile set to the faction it lobbies) and drops each week by its step's fixed decay, never below ${F.floor}; below 0 it is a debt that never recovers on its own.`,
    `Ladder ${F.ladder.join(' · ')}: quests open at ${F.questsAt}; the value lane pays at ${F.value.map(v => v.step).join(' / ')}, the free lane at ${F.free.map(v => v.step).join(' / ')}.`,
    // D-1124: the faction-or-not roll and the free favour, in words
    `Work: each quest card (${pct(dealOdds(s, 'quest'))} now, ${pct((D.perWeek * D.questShare) / D.cards)} at the cap) and each Contracts Office offer (${pct(dealOdds(s, 'offer'))}, ${pct((D.perWeek * (1 - D.questShare)) / D.offers)} at the cap) may be a faction's; a faction's pick weight is 1 from ${F.questsAt}, +1 at ${D.weightSteps.join(', ')}. A won faction quest pays ${pct(D.bonus.quest)} of its budget as free favour (${pct(D.bonus.weird)} with a weird mod), a request ${pct(D.bonus.request)} of its surplus.`,
    ...relationLines(s),
  ];
  FACTIONS.forEach((f, i) => {
    const v = factionView(s, f);
    out.push(
      `${i + 1}. ${f.name} [banner ${f.banner.join(' / ')}: ${f.mark}] · ${raceLabel(f.race)} · favour ${r1(v.favour)}${v.debt ? ' (DEBT)' : ''}${dealWeight(s, f.id) ? ` · deal weight ${dealWeight(s, f.id)}` : ''} (worth ${r1(v.worthWp)} WP) · step ${v.step || 'none'}${v.next ? `, next ${v.next}` : ''} · decay −${r1(v.decay)} a week${v.questsOpen ? ' · quests open' : ''} · ${v.tiles} Embassy tile${v.tiles === 1 ? '' : 's'}${v.target != null ? `, until ${v.target}` : ''}`,
      `     ${meter(v.value, 'Value lane')} · ${meter(v.free, 'Free lane')}`,
      `     ${factionPeopleLine(s, f)}. ${f.home}. ${f.story}`,
      `     Leans: ${f.lean ?? 'no loot lean'}; its skills ${f.skills.join(', ')}; T5 blueprint: ${f.t5}${hasBlueprint(s, t5Blueprint(f.t5)) ? ' (OWNED)' : ''}; ${raceLabel(f.race)} search blueprint${hasBlueprint(s, raceBlueprint(f.race)) ? raceSearched(s, f.race) ? ' (owned, search bought)' : ' (OWNED: buy the free search)' : ' (not yet)'}`,
    );
  });
  return out;
}

const pct = (x: number): string => `${Math.round(x * 1000) / 10}%`;

// ------------------------------------------------------------ the Embassy's page (both UIs; the designer: "embassy shoudl also tell about the
// decays", "embassy ui in general should be completely reworked so the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor)

/** One ladder step of one faction, as the Embassy page draws it: what it gives in plain words, its decay a week, where favour stands. */
export interface EmbassyStep { at: number; decay: number; gives: string[]; state: 'reached' | 'here' | 'next' | 'locked' }
/** One lane's meter in words: the gift lane (in WP) or the unit lane (in weeks); `need` 0 while it has not started. */
export interface EmbassyLane { fill: number; need: number; text: string }
/** One faction's row: favour now, this week's lobbying gain and decay (the decay read at favour after the gain, as the week runs it), the
 *  net, the step and the next, a status in words with its tone, the decay rule in words, its share of faction jobs, the ladder and lanes. */
export interface EmbassyRow {
  def: FactionDef; favour: number; gain: number; decay: number; net: number; step: number; next: number | null;
  from: number; to: number;             // the gauge's ends: the step reached and the next (in debt: the debt line and 0)
  tone: 'ok' | 'warn' | 'bad' | 'muted'; status: string; why: string; rule: string; jobs: string;
  tiles: number; target: number | null; steps: EmbassyStep[]; gift: EmbassyLane; unit: EmbassyLane; saved: string[]; blueprints: string[];
}
export interface EmbassyView { rows: EmbassyRow[]; gain: number; envoys: number; rules: string[]; dangers: string[] }

const stars = (x: number): string => `${Math.floor(x)}${x % 1 ? '½' : ''}★`;
const half = (x: number): string => `${Math.floor(x)}${x % 1 ? '½' : ''}`;
/** Whole weeks until `gap` is covered at `rate` a week (at least 1). */
const weeksFor = (gap: number, rate: number): number => Math.max(1, Math.ceil(gap / rate - 1e-6));

/** What one ladder step gives a faction, in plain words (the gift and unit lanes' rows, quests at 10, a share of faction jobs); with no
 *  faction, the ladder every faction shares ("a unit of their race"). */
function stepGives(s: GameState, f: FactionDef | null, at: number): string[] {
  const F = P.factions, v = F.value.find(x => x.step === at), fr = F.free.find(x => x.step === at), out: string[] = [];
  if (at === F.questsAt) out.push('Their quests and requests', '1 share of faction jobs');
  if (v) out.push(`${Math.round(v.wp * F.valueWeeks)} WP gift every ~${F.valueWeeks} wk (${v.difficulty} quest loot)`);
  if (fr) {
    out.push(`${stars(fr.star)} ${f ? `${raceWord(f.race)} unit` : 'unit of their race'} every ~${half(F.freeWeeks.usual)} wk`);
    if (at === F.free[0]!.step && (!f || !hasBlueprint(s, raceBlueprint(f.race)))) out.push(`First likely: ${f ? raceLabel(f.race) : 'their race\'s'} search blueprint`);
    if (at === F.free.at(-1)!.step && (!f || !hasBlueprint(s, t5Blueprint(f.t5)))) out.push(`First likely: ${f ? f.t5 : 'their'} T5 blueprint`);
  }
  if (P.factionDeals.weightSteps.includes(at)) out.push('+1 share of faction jobs');
  return out;
}

/**
 * The Embassy's page, one read for both UIs: a row per faction and the rules and danger lines in plain words. `flows` is the Embassy's
 * goods this week (buildingFlows(s, EMBASSY)): each favour key's `made` is its lobbying gain. The week adds the gain first, then takes
 * the decay of the step favour then holds (factionWeek), never below 10, none under 10 or in debt.
 */
export function embassyView(s: GameState, flows: readonly { good: string; made: number }[]): EmbassyView {
  const F = P.factions, D = P.factionDeals, debt = D.debtLine, made = new Map(flows.map(x => [x.good, x.made]));
  const weights = FACTIONS.reduce((a, f) => a + dealWeight(s, f.id), 0);
  const rows = FACTIONS.map((f): EmbassyRow => {
    const v = factionView(s, f), fav = v.favour, gain = made.get(favourKey(f)) ?? 0, after = fav + gain;
    const decay = after + EPS >= F.floor ? Math.min(decayAt(after), after - F.floor) : 0, net = gain - decay, at = stepAt(after);
    const plus = gain > 0.005 ? `+${r1(gain)} from envoys` : 'no envoys';
    const why = fav < 0 && after < 0 ? `${plus}, no decay in debt` : after + EPS < F.floor ? `${plus}, no decay under ${F.floor}`
      : decay < 0.005 ? `${plus}, decay stops at ${F.floor}` : gain > 0.005 ? `${plus} − ${r1(decay)} decay` : `−${r1(decay)} decay, no envoys`;
    const rule = fav < 0 && after < 0 ? 'Debt has no decay, and never shrinks on its own'
      : after + EPS < F.floor ? `No decay under ${F.floor}`
        : decay + EPS < decayAt(after) ? `Decay ${r1(decayAt(after))} a week at step ${at}, but never below ${F.floor}`
          : at > v.step ? `Decay ${r1(decayAt(after))} a week: this week's gain reaches step ${at}, the highest held`
            : `Decay ${r1(decayAt(after))} a week while ${at} is the highest step held`;
    let tone: EmbassyRow['tone'], status: string;
    if (fav <= debt + EPS) [tone, status] = ['bad', `Debt Collectors may come${gain > 0.005 ? `; out of debt in ${weeksFor(-fav, gain)} wk` : '; only envoys repay it'}`];
    else if (fav < 0) [tone, status] = ['bad', `In debt; Debt Collectors at −${Math.abs(debt)}${gain > 0.005 ? `; out of debt in ${weeksFor(-fav, gain)} wk` : ''}`];
    else if (fav + EPS < F.questsAt) [tone, status] = gain > 0.005 ? ['ok', `Their work starts in ${weeksFor(F.questsAt - fav, gain)} wk (at ${F.questsAt})`] : ['muted', `No work from them until ${F.questsAt}`];
    else if (at > v.step && after - decay + EPS < at) [tone, status] = ['warn', `Reaches ${at} but cannot hold it: the decay there is ${r1(decayAt(after))} a week`];
    else if (net > 0.005 && v.next) [tone, status] = ['ok', `Reaches ${v.next} in ${weeksFor(v.next - fav, net)} wk`];
    else if (net < -0.005 && v.step > F.floor) [tone, status] = ['warn', `Falls below ${v.step} in ${Math.floor((fav - v.step) / -net + EPS) + 1} wk`];
    else if (net < -0.005) [tone, status] = ['muted', `Falls to ${F.floor} in ${weeksFor(fav - F.floor, -net)} wk, then holds`];
    else if (!v.next) [tone, status] = ['ok', 'Top step held'];
    else [tone, status] = ['muted', fav <= F.floor + 0.05 ? `Held at ${F.floor}: decay stops there` : 'Holding steady'];
    const w = dealWeight(s, f.id);
    const jobs = w ? `${Math.round((w / Math.max(1, weights)) * 100)}% of faction jobs` : fav < 0 ? 'In debt: no work' : `No work under ${F.questsAt}`;
    const lane = (l: LaneView | null, open: number, unit: 'gift' | 'unit'): EmbassyLane => {
      if (!l || !l.need) return { fill: 0, need: 0, text: unit === 'gift' ? `Gifts start at ${open}` : `Units start at ${open}` };
      const left = l.need - l.fill, eta = l.rate ? ` · ~${weeksFor(left, l.rate)} wk` : ' · paused: favour under its step';
      return unit === 'gift'
        ? { fill: l.fill, need: l.need, text: `Gift (step ${l.step}): ${r1(l.fill)} of ${r1(l.need)} WP, +${r1(l.rate)} a week${eta}` }
        : { fill: l.fill, need: l.need, text: `Unit (step ${l.step}): ${r1(l.fill)} of ${half(Math.round(l.need * 2) / 2)} wk${eta}; what comes stays a surprise` };
    };
    const saved = [...(v.value?.saved ?? []).map(x => ({ ...x, what: 'gift', unit: 'WP' })), ...(v.free?.saved ?? []).map(x => ({ ...x, what: 'unit', unit: 'wk' }))]
      .map(x => `Saved: step ${x.step}'s ${x.what}, ${r1(x.fill)} of ${x.unit === 'wk' ? half(Math.round(x.need * 2) / 2) : r1(x.need)} ${x.unit}; it resumes when favour is back at ${x.step}`);
    const race = raceLabel(f.race), bp = hasBlueprint(s, raceBlueprint(f.race));
    const blueprints = [
      `${race} search: ${bp ? raceSearched(s, f.race) ? 'bought' : 'blueprint owned, buy the free search on the Factions screen' : 'not yet (the unit lane sends its blueprint)'}`,
      `${f.t5} T5 blueprint (+${Math.round(F.t5Mod * 100)}% Effectiveness): ${hasBlueprint(s, t5Blueprint(f.t5)) ? 'owned' : `not yet (the unit lane at ${F.free.at(-1)!.step})`}`,
    ];
    const steps = F.ladder.map((x, i): EmbassyStep => ({
      at: x, decay: F.decay[i] ?? 0, gives: stepGives(s, f, x), state: x === v.step ? 'here' : x === v.next ? 'next' : x < v.step ? 'reached' : 'locked',
    }));
    return {
      def: f, favour: fav, gain, decay, net, step: v.step, next: v.next, from: fav < 0 ? debt : v.step, to: fav < 0 ? 0 : v.next ?? v.step,
      tone, status, why, rule, jobs, tiles: v.tiles, target: v.target, steps, gift: lane(v.value, F.value[0]!.step, 'gift'), unit: lane(v.free, F.free[0]!.step, 'unit'), saved, blueprints,
    };
  });
  return {
    rows, gain: rows.reduce((a, r) => a + r.gain, 0), envoys: Math.floor(FACTIONS.length * F.workerShare),
    rules: [
      `Each envoy tile makes ${1 / F.favourWp} favour for each WP of work it gets.`,
      `Each week favour drops by the decay of the highest step it holds (the red number on each step), never below ${F.floor}.`,
      'A higher step replaces the one below it in its lane (gifts or units). A reward in progress is saved when favour falls under its step, and resumes when it climbs back.',
      `A won faction quest adds ${pct(D.bonus.quest)} of its budget as favour (${pct(D.bonus.weird)} with a weird mod); a request ${pct(D.bonus.request)} of its surplus.`,
    ],
    dangers: [
      `Under ${F.questsAt}: they send no quests or requests.`,
      'Under 0: debt. No decay, and it never shrinks on its own; only envoys repay it.',
      `At −${Math.abs(D.debtLine)} or lower: Debt Collectors may come.`,
    ],
  };
}

/** The Embassy card's text (the text UI): the rules, the ladder every faction shares (what each step gives, its decay), the danger lines,
 *  then a block per faction: its row (favour, this week's net and why, the step, the status), what its next step gives, its lanes. */
export function embassyLines(s: GameState, flows: readonly { good: string; made: number }[]): string[] {
  const e = embassyView(s, flows), F = P.factions, sg = (x: number): string => `${x > 0.005 ? '+' : x < -0.005 ? '−' : ''}${r1(Math.abs(x))}`;
  const out = [`  Favour: +${r1(e.gain)} a week from the envoys (at most ${e.envoys} envoys, half the factions).`, ...e.rules.map(l => `  ${l}`),
    '  Ladder (every faction; a step\'s decay is taken each week while it is the highest held):',
    ...F.ladder.map((at, i) => `    ${String(at).padStart(4)}: ${stepGives(s, null, at).join('; ')} · decay ${r1(F.decay[i] ?? 0)} a week${at <= F.floor ? ` above ${F.floor}, none at ${F.floor}` : ''}`), // D-1103 point 1229
    `  Danger lines: ${e.dangers.join(' ')}`];
  for (const r of e.rows) {
    const nx = r.steps.find(x => x.state === 'next');
    out.push(`  ${r.def.name}: favour ${r1(r.favour)} · this week ${sg(r.net)} (${r.why}) · step ${r.step || 'none'}${r.next ? ` → next ${r.next}` : ''} · ${r.status} · ${r.jobs}${r.tiles ? ` · ${r.tiles} tile${r.tiles === 1 ? '' : 's'}` : ''}${r.target != null ? `, until ${r.target}` : ''}`);
    out.push(`    ${r.rule}.${nx ? ` At ${nx.at} (needs +${r1(nx.at - r.favour)}): ${nx.gives.join('; ')}.` : ''}`);
    out.push(`    ${r.gift.text} · ${r.unit.text}${r.saved.length ? ` · ${r.saved.join(' · ')}` : ''}`);
    out.push(`    ${r.blueprints.join(' · ')}`);
  }
  return out;
}

/** D-1124: the relation events running and forecast, for the Factions screen (both UIs). */
export function relationLines(s: GameState): string[] {
  const run = runningRelations(s), fc = forecastRelations(s);
  return [`Relation events (at most ${P.factionDeals.relation.max} at once; about one in ${Math.round(1 / P.factionDeals.relation.chance)} weeks): ${run.length + fc.length ? '' : 'none now.'}`,
    ...run.map(e => `  RUNNING ${relationText(s, e)}`), ...fc.map(e => `  FORECAST ${relationText(s, e)}`)];
}

// ------------------------------------------------------------ choices and the command (the free race search, point 385)

const KIN_SCREENS = ['Inn', CAPTIVE_MARKET];
/** fs<n>: buy race n's free search (its place in RACES, 1-based), once its blueprint is owned; on the Factions screen and the Inn's and Captive Market's cards. emb: open the Embassy. */
export function factionsChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen, here = sc.name === 'factions' || (sc.name === 'building' && KIN_SCREENS.includes(sc.id ?? ''));
  if (!here) return [];
  const out: Choice[] = [];
  RACES.forEach((race, i) => {
    if (hasBlueprint(s, raceBlueprint(race)) && !raceSearched(s, race)) out.push({ id: `fs${i + 1}`, label: `Buy the ${raceLabel(race)} search (free; the Kin notices can then tick ${raceLabel(race)})`, group: 'factions', cmd: { t: 'raceSearch', race } });
  });
  if (sc.name === 'factions' && s.base.buildings[EMBASSY]) out.push({ id: 'emb', label: `Open the ${EMBASSY} (set each tile to the faction it lobbies)`, group: 'open', cmd: { t: 'open', screen: 'building', id: EMBASSY } });
  return out;
}
export function applyFactionsCommand(s: GameState, cmd: FactionsCommand, ev: GameEvent[]): void {
  switch (cmd.t) {
    case 'raceSearch': {
      if (!hasBlueprint(s, raceBlueprint(cmd.race))) return err(ev, `No ${raceLabel(cmd.race)} search blueprint yet.`);
      if (raceSearched(s, cmd.race)) return err(ev, `The ${raceLabel(cmd.race)} search is already bought.`);
      factionsState(s).searches.push(cmd.race);
      tally(s, 'upgrade');
      return info(ev, `Bought the ${raceLabel(cmd.race)} search: the Inn's and the ${CAPTIVE_MARKET}'s Kin notices can tick ${raceLabel(cmd.race)}.`);
    }
  }
}
