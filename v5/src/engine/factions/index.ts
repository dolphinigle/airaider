// engine/factions: factions, part 1, the favour economy (D-1122; docs/design/factions.artifact.html "The system", "The math", "Each
// faction's loot table"; D-1103 points 342-431, 488-490). Favour is a good in `s.stock` under its faction's key (keys.ts): the Embassy's
// tiles make it as a workshop makes goods (2 a WP), it can go below 0, and it drops each week by the fixed decay of the ladder step it
// has reached, never below 20 (D-1103 point 1248; debt never recovers). Each faction has two lanes: the value lane (40 / 160 / 640) fills a meter with the
// step's WP a week toward a loot pull of 8 weeks of it from the faction's own loot table; the free lane (20 / 80 / 320 / 1000) counts
// weeks toward a unit of its race or a one-time blueprint. Rewards arrive as a notice in the week's report (deliverReward, the one place
// a reward lands, so the events system can turn it into an event card later). Part 2 (faction quests, the favour bonus, weird mods,
// relation events) builds on addFavour, factionLoot and the roster data.

import { P } from '../params';
import { FACTION, FACTIONS, FACTION_OF_RACE, NO_FACTION, type FactionDef } from '../data/factions';
import { raceLabel, raceWord } from '../data';
import type { BlueprintGot, Choice, FactionGift, FactionsState, GameEvent, GameState, LaneReward, LaneState, Lean, Merc, Ticket } from '../types';
import { chance, float, weighted } from '../rng';
import { hash, tally, earnGold } from '../util';
import { bestStarOdds, difficultyOdds, dropLabel, factionOnlyRows, goldChance, grantDrops, loot, lootTable, rollBestStar, type LootPull, type LootRow } from '../loot';
import { newTicket, prepareUnit } from '../roster';
import { promiseLean } from '../roster/tickets';
import { pensOpen } from '../roster/captives';
import { ticketLine } from '../text';
import { CAPTIVE_MARKET } from '../base/tree';
import { EMBASSY, favourKey, factionsOpen, hasBlueprint, raceBlueprint, t5Blueprint } from './keys';
import { forecastRelations, originOf, relationText, runningRelations } from './relations';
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
/** D-1103 point 1239 (was the reached step's fixed decay, points 375-382, 425): the decay a week at this favour, on the straight lines
 *  between P.factions.decayCurve's points; none at the first (20, point 1248) or below, held past the last; point 1252: 1 from 20 to 40 (the free lane's worth), 19 at 40. */
export const decayAt = (fav: number): number => {
  const c = P.factions.decayCurve;
  if (fav <= c[0]![0] + EPS) return 0; // point 1248: none at 20 or lower
  // D-1103 point 1252: a point's own step holds from its favour on (two points at 40: 1 below it, the free lane alone; 19 at it, the value lane opens)
  let i = 0;
  while (i + 1 < c.length && c[i + 1]![0] <= fav + EPS) i++;
  if (i >= c.length - 1) return c.at(-1)![1];
  const [x0, y0] = c[i]!, [x1, y1] = c[i + 1]!;
  return y0 + ((y1 - y0) * (fav - x0)) / (x1 - x0);
};
/** The value lane's row at its reached step (40 / 160 / 640), or null below 40. */
export const valueLaneRow = (fav: number) => P.factions.value.filter(v => fav + EPS >= v.step).at(-1) ?? null;
/** The free lane's row at its reached step (20 / 80 / 320 / 1000), or null below 20. */
export const freeLaneRow = (fav: number) => P.factions.free.filter(v => fav + EPS >= v.step).at(-1) ?? null;
/** D-1103 point 1239: the gift lane's fill a week (in WP) at this favour: what its decay is worth, less the unit lane's share; 0 below the
 *  first gift step (40, "the first tier of real gifts"). The gift's kind and size stay the reached step's (valueLaneRow). */
export const giftRate = (fav: number): number => (valueLaneRow(fav) ? Math.max(0, decayAt(fav) * P.factions.favourWp - (freeLaneRow(fav)?.share ?? 0)) : 0);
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

const LEAN_ROWS: Record<string, string[]> = { 'Recruit ticket': ['recruit'], 'Captive ticket': ['captive'], 'Relic ticket': ['relic'], Lootbox: ['box'], Goods: ['goods'], 'XP items': ['skillXp', 'anyXp'],
  Items: ['raise', 'raiseAny', 'raiseVolatile', 'addCraft', 'addMartial', 'addVolatile', 'heal', 'attrTrade', 'rerollAttack', 'annul'] };
/**
 * A faction's loot table, derived from its roster row, never hand-made (point 427): the general table with its loot lean's rows weighing
 * P.factions.leanWeight x their own weight (at least 1: a lean never lowers a row; Items: every item row; XP items: both Skill XP rows; Gold: its chance, factionGoldChance; none: nothing) and its
 * own specific Raise a skill and Skill XP rows (P.factions.lootRows, weighing 5), each naming one of its skills.
 */
export function factionLootRows(f: FactionDef): LootRow[] {
  const lean = (w: number): number => P.factions.leanWeight * Math.max(1, w), leaned = LEAN_ROWS[f.lean ?? ''] ?? [];
  return [...lootTable().map(r => (leaned.includes(r.row) ? { ...r, weight: lean(r.weight), ...(r.early != null ? { early: lean(r.early) } : {}) } : r)), ...factionOnlyRows().map(r => ({ ...r, skills: f.skills }))];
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
    odds: difficultyOdds(o.difficulty), gold: factionGoldChance(f, o.difficulty), level: o.level, difficulty: o.difficulty, from: o.from ?? 'faction', rows: [...factionLootRows(f), ...(o.deal ? [FAVOUR_ROW] : [])],
    goods: Object.values(f.goods).flat(), race: f.race, faction: f.id, ...(o.deal ? { favour: favourKey(f) } : {}), ...(o.lean?.length ? { lean: o.lean, leanMult: o.leanMult } : {}), ...(o.off?.length ? { off: o.off.filter(k => k !== 'gold') } : {}),
    ...(o.off?.includes('gold') ? { gold: 0 } : {}),
  });
}

// ------------------------------------------------------------ the two lanes (points 375, 381-384, 399, 428-430)

const factionsState = (s: GameState): FactionsState => (s.factions ??= { lanes: {}, blueprints: [] });
const emptyLane = (): LaneState => ({ cur: null, saved: [] });

/** A value reward: a pull worth P.factions.valueWeeks of the step's WP, its meter ±P.loot.variance (point 384: it fluctuates). */
function startValue(s: GameState, step: number): LaneReward {
  const row = P.factions.value.find(v => v.step === step)!;
  return { step, need: row.wp * P.factions.valueWeeks * (1 + (float(s.rng) * 2 - 1) * P.loot.variance), fill: 0, kind: 'pull' };
}
/** A free reward, rolled at its start and hidden: the race search blueprint (90% while not owned), at the top step the T5 blueprint
 *  (90% while not owned), else a unit, its star the Inn's best of the row's rolls (D-1103 points 1572, 1574, 1576). */
function startFree(s: GameState, f: FactionDef, step: number): LaneReward {
  const r = s.rng, F = P.factions, top = F.free.at(-1)!.step, waits = (k: 'race' | 't5'): boolean => !!s.factions?.held?.[firstId(f.id, k)]; // point 1657: one that waits for its event is as good as sent
  if (!hasBlueprint(s, raceBlueprint(f.race)) && !waits('race') && chance(r, F.blueprintChance)) return { step, need: F.freeWeeks.blueprint, fill: 0, kind: 'race' };
  if (step >= top && !hasBlueprint(s, t5Blueprint(f.t5)) && !waits('t5') && chance(r, F.blueprintChance)) return { step, need: F.freeWeeks.blueprint, fill: 0, kind: 't5' };
  const row = F.free.find(v => v.step === step)!;
  return { step, need: F.freeWeeks.unit, fill: 0, kind: 'unit', star: freeStar(s, row) };
}
/** D-1103 point 1299: a lane's first reward starts P.factions.headStart filled (to draw the player to the Embassy). */
function head(lane: LaneState, r: LaneReward): LaneReward {
  if (!lane.begun) { r.fill = r.need * P.factions.headStart; lane.begun = true; }
  return r;
}
/** Point 382: the saved reward of the highest step favour has reached again, taken off the saved list. */
function resume(lane: LaneState, step: number): LaneReward | null {
  let at = -1;
  lane.saved.forEach((x, i) => { if (x.step <= step && (at < 0 || x.step > lane.saved[at]!.step)) at = i; });
  return at < 0 ? null : lane.saved.splice(at, 1)[0]!;
}
/** A faction's first-time event's id: 'faction.<id>.<what>', what `quests` (favour 10), `race` / `t5` (a blueprint), `recruit<step>`, `gift<step>`. */
export const firstId = (faction: string, what: string): string => `faction.${faction}.${what}`;
/** D-1103 point 1657: queue a faction's event the first time (false: it had it). */
export function queueFirst(s: GameState, id: string): boolean {
  const st = factionsState(s), had = (st.firsts ??= []);
  if (had.includes(id)) return false;
  had.push(id); s.events.queue.push(id);
  return true;
}
/** A full meter: the first reward of its kind waits for its queued event, which brings it (events/firsts.ts, point 1657); any other lands now. */
function land(s: GameState, f: FactionDef, r: LaneReward, ev: GameEvent[]): string {
  if (r.kind === 'unit') r.unit = unitKind(s, f);
  const what = r.kind === 'pull' ? `gift${r.step}` : r.kind !== 'unit' ? r.kind : r.unit === 'recruit' ? `recruit${r.step}` : null, id = what && firstId(f.id, what);
  if (!id || !queueFirst(s, id)) return deliverReward(s, f, r, ev);
  (factionsState(s).held ??= {})[id] = r;
  return `${f.name} has something on the way to the fort.`;
}

/**
 * One lane's week (point 382): a reward whose step favour fell below is saved; the lane works a saved one it has reached again, else a
 * new one at its step; the meter fills by `rate` (the reached step's); a full meter delivers and the leftover carries into the next.
 * A climb finishes the reward in progress first (it keeps its own step and size).
 */
function advance(s: GameState, f: FactionDef, lane: LaneState, step: number, rate: number, start: (step: number) => LaneReward, ev: GameEvent[], lines: string[]): void {
  if (lane.cur && lane.cur.step > step) { lane.saved.push(lane.cur); lane.cur = null; }
  if (!step) return;
  if (!lane.cur) lane.cur = resume(lane, step) ?? head(lane, start(step));
  lane.cur.fill += rate;
  while (lane.cur && lane.cur.fill + EPS >= lane.cur.need) {
    const done = lane.cur, left = done.fill - done.need;
    lines.push(land(s, f, done, ev));
    lane.cur = resume(lane, step) ?? start(step);
    lane.cur.fill += Math.max(0, left);
  }
}

/**
 * Loop step 7f (after the goods' decay): each faction's favour decays by its reached step's fixed amount (never below 20, point 1248; a debt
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
    advance(s, f, ln.value, v?.step ?? 0, giftRate(fav), st => startValue(s, st), ev, lines); // D-1103 point 1239: the decay's worth
    advance(s, f, ln.free, fr?.step ?? 0, 1, st => startFree(s, f, st), ev, lines);
  }
  return lines;
}

/** D-1127: what a ladder step starts, in words (the New standing notice names it): quests at 10, a lane's reward at its steps. */
function stepStarts(step: number): string {
  const F = P.factions, v = F.value.find(x => x.step === step), fr = F.free.find(x => x.step === step), out: string[] = [];
  if (step === F.questsAt) out.push('their quests and requests open');
  if (v) out.push(`their value lane: a gift worth ${F.valueWeeks} weeks of ${v.wp} WP at ${v.difficulty} odds`);
  if (fr) out.push(`their free lane: a ${freeBand(fr).text} unit of their people every ${F.freeWeeks.unit} weeks, or a blueprint`);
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
    // point 1657: reaching 10 the first time is an event of its own, queued, with a quest of theirs that week
    const news = P.factions.ladder.filter(x => x > was.best && x <= step && x !== P.factions.questsAt);
    if (step > was.best && was.best < P.factions.questsAt) queueFirst(s, firstId(f.id, 'quests'));
    if (news.length) post('standing', `${f.name} favour reached ${step}: ${news.map(stepStarts).join('; ')}.`);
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
 * Unknowns, items, a box) given at once; a blueprint kept for good; a unit Unknown of the faction's race. `event` (point 1657): its own
 * event brings it, so no news beside it, and a unit is the man or woman the event tells of. Returns the report line.
 */
export function deliverReward(s: GameState, f: FactionDef, r: LaneReward, ev: GameEvent[], event?: { gender?: string }): string {
  const st = factionsState(s), race = raceLabel(f.race);
  let text: string, bp: BlueprintGot | undefined, items: string[] = [];
  if (r.kind === 'pull') {
    const row = P.factions.value.find(v => v.step === r.step) ?? P.factions.value[0]!;
    const pull = factionLoot(s, f.id, r.need * P.base.wpToGold, { difficulty: row.difficulty, level: row.level });
    const gold = pull.gold + grantDrops(s, pull.drops, ev);
    earnGold(s, gold);
    items = [...pull.drops.map(dropLabel), ...(gold ? [`${gold} gold`] : [])];
    text = `${f.name} sends a gift (favour ${r.step}): ${items.join(' + ') || 'nothing'}.`;
  } else if (r.kind === 'race' && !hasBlueprint(s, raceBlueprint(f.race))) {
    st.blueprints.push(raceBlueprint(f.race));
    bp = { kind: 'race', faction: f.id, name: f.race };
    items = [`the ${race} search blueprint`];
    text = `${f.name} sends the ${race} search blueprint: the Inn's and the ${CAPTIVE_MARKET}'s Kin notices can now tick ${race}.`; // point 1306: no upgrade to click
  } else if (r.kind === 't5' && !hasBlueprint(s, t5Blueprint(f.t5))) {
    st.blueprints.push(t5Blueprint(f.t5));
    bp = { kind: 't5', faction: f.id, name: f.t5 };
    items = [`the ${f.t5} T5 blueprint`];
    text = `${f.name} sends the ${f.t5} T5 blueprint: its T5 upgrade (+${Math.round(P.factions.t5Mod * 100)}% Effectiveness) can be bought at tier 4.`;
  } else {
    const row = P.factions.free.find(v => v.step === r.step) ?? P.factions.free[0]!, star = r.star ?? freeStar(s, row), kind = r.unit ?? unitKind(s, f);
    const raceLean: Lean = { group: 'Trait', kind: 'race', name: f.race, strength: 'guaranteed' };
    const t = newTicket(s, kind, star, row.level, 'faction', [promiseLean(s.rng, star), raceLean, ...(event?.gender ? [{ group: 'Trait', kind: 'gender', name: event.gender, strength: 'guaranteed' } as Lean] : [])], false);
    t.star = star; t.text = ticketLine(s, t); // the race is the faction's promise, not a star of its own
    t.faction = f.id; // D-1137: its unit leans the faction's favoured traits and backgrounds
    s.roster.tickets.push(t);
    prepareUnit(s, t);
    tally(s, 'unknown');
    items = [`a ${Math.floor(star)}${star % 1 ? '½' : ''}★ ${raceWord(f.race)} ${kind} Unknown`];
    text = `${f.name} sends a ${Math.floor(star)}${star % 1 ? '½' : ''}★ ${raceWord(f.race)} ${kind} Unknown (favour ${r.step}): it waits on Unknowns.`;
  }
  const gk: FactionGift['kind'] = r.kind === 'pull' ? 'pull' : bp ? bp.kind : 'unit';
  ev.push({ t: 'info', text, ...(bp ? { blueprint: bp } : {}), gift: { faction: f.id, kind: gk, items } }); // point 1528: the report's gift box // point 1305: a blueprint is the report's popup (once a playthrough)
  // D-1126 (points 468, 381): a lane's gift arrives as an event, news (a blueprint also the report's popup, point 1305), its star the prize's (a unit's star; a blueprint 3★, the T5 one 5★; a pull 1★ to its best piece's)
  const star = r.kind === 'unit' ? r.star ?? 1 : r.kind === 'race' ? 3 : r.kind === 't5' ? 5 : 1;
  if (!event) postEvent(s, { id: `faction.gift.${r.kind}`, poster: 'factions', class: 'news', star, title: `A gift from ${f.name}`, line: text, good: true, faction: f.id });
  return text;
}

/** D-1103 point 1305: a blueprint's popup words (both UIs): what arrived, from whom, and how to use it. */
export function blueprintNews(b: BlueprintGot): { title: string; headline: string; lines: string[] } {
  const f = FACTIONS.find(x => x.id === b.faction), from = `A gift from ${f?.name ?? 'a faction'}`;
  if (b.kind === 'race') {
    const race = raceLabel(b.name);
    return { title: 'Blueprint received!', headline: `The ${race} search`, lines: [from, `The Inn's and the ${CAPTIVE_MARKET}'s Kin notices can now tick ${race}: their Unknowns lean ${race}.`] };
  }
  return { title: 'Blueprint received!', headline: `The ${b.name} T5 upgrade`, lines: [from, `+${Math.round(P.factions.t5Mod * 100)}% Effectiveness for the ${b.name}.`, `Its T5 upgrade can be bought once the ${b.name} is tier 4.`] };
}

// ------------------------------------------------------------ a merc's origin (point 425)

export { originOf } from './relations'; // moved beside factionTie (D-1103 point 1311)
export const originText = (s: GameState, m: Pick<Merc, 'id' | 'traits'>): string => originOf(s, m)?.name ?? NO_FACTION;

// ------------------------------------------------------------ the views both UIs read

export interface LaneView { step: number; fill: number; need: number; unit: 'WP' | 'weeks'; saved: { step: number; fill: number; need: number }[]; rate: number }
export interface FactionView {
  def: FactionDef; favour: number; worthWp: number; step: number; next: number | null; decay: number; questsOpen: boolean; debt: boolean;
  value: LaneView | null; free: LaneView | null; tiles: number; target: number | null;
  fresh: { value: boolean; free: boolean }; // point 1299: the lane's first reward has not started (it starts P.factions.headStart filled)
}
const laneView = (lane: LaneState | undefined, step: number, rate: number, unit: LaneView['unit']): LaneView | null => {
  if (!lane?.cur && !lane?.saved.length && !step) return null;
  return { step: lane?.cur?.step ?? step, fill: lane?.cur?.fill ?? 0, need: lane?.cur?.need ?? 0, unit, saved: (lane?.saved ?? []).map(x => ({ step: x.step, fill: x.fill, need: x.need })), rate };
};
/** D-1103 point 1324: a gift under way, for the week's paper (once the Embassy is built): the faction, the lane (`gift` the value lane's quest
 *  loot, `unit` the free lane's hidden unit or blueprint), its step and the weeks left at this week's rate (the Embassy's own count). */
export interface GiftAhead { faction: string; name: string; lane: 'gift' | 'unit'; step: number; weeks: number; text: string }
/** Every running lane's next reward, soonest first; null before the Embassy (the paper shows no column). Paused lanes (favour under
 *  their step) are left out: the Embassy names them. */
export function giftsAhead(s: GameState): GiftAhead[] | null {
  if (!factionsOpen(s)) return null;
  const out: GiftAhead[] = [];
  for (const f of FACTIONS) {
    const v = factionView(s, f);
    if (v.value?.need && v.value.rate > 0) {
      const row = P.factions.value.find(x => x.step === v.value!.step);
      out.push({ faction: f.id, name: f.name, lane: 'gift', step: v.value.step, weeks: weeksFor(v.value.need - v.value.fill, v.value.rate), text: `${row?.difficulty ?? 'quest'} quest loot` });
    }
    if (v.free?.need && v.free.rate > 0) out.push({ faction: f.id, name: f.name, lane: 'unit', step: v.free.step, weeks: weeksFor(v.free.need - v.free.fill, v.free.rate), text: 'a unit of their people, or a blueprint' });
  }
  return out.sort((a, b) => a.weeks - b.weeks || a.name.localeCompare(b.name));
}
/** One faction as both UIs show it: favour, its worth, the step and the next, the week's decay, both lanes' meters, the Embassy tiles lobbying it. */
export function factionView(s: GameState, f: FactionDef): FactionView {
  const fav = favour(s, f.id), ln = s.factions?.lanes[f.id], v = valueLaneRow(fav), fr = freeLaneRow(fav), b = s.base.buildings[EMBASSY];
  return {
    def: f, favour: fav, worthWp: favourWp(fav), step: stepAt(fav), next: nextStep(fav), decay: fav + EPS >= P.factions.floor ? Math.min(decayAt(fav), fav - P.factions.floor) : 0,
    questsOpen: questsOpen(s, f.id), debt: fav < 0,
    value: laneView(ln?.value, v?.step ?? 0, giftRate(fav), 'WP'), free: laneView(ln?.free, fr?.step ?? 0, fr ? 1 : 0, 'weeks'),
    tiles: b?.tiles.filter(k => k === favourKey(f)).length ?? 0, target: b?.targets?.[favourKey(f)] ?? null,
    fresh: { value: !ln?.value.begun, free: !ln?.free.begun },
  };
}
const meter = (l: LaneView | null, what: string, fresh = false): string => {
  if (!l) return `${what}: not reached${fresh ? `, starts ${Math.round(P.factions.headStart * 100)}% done` : ''}`;
  const saved = l.saved.length ? ` · saved: ${l.saved.map(x => `${x.step}'s ${r1(x.fill)}/${r1(x.need)}`).join(', ')}` : '';
  const unit = l.unit === 'WP' ? '⚒ work' : l.unit; // D-1103 point 1230: no WP on the faction screens
  return l.need ? `${what} (${l.step}): ${r1(l.fill)} / ${r1(l.need)} ${unit}${l.rate ? ` (+${r1(l.rate)} a week)` : ' (paused: favour below its step)'}${saved}` : `${what}: paused${saved}`;
};
/** The Factions screen's text (the CLI prints it; the GUI's panel draws factionView). */
export function factionLines(s: GameState): string[] {
  if (!factionsOpen(s)) return [`Factions open when the ${EMBASSY} is built (research it under the Market). Until then every quest, request and event is "${NO_FACTION}".`, ...relationLines(s)];
  const F = P.factions, D = P.factionDeals, out = [
    `Favour is made at the ${EMBASSY} (${1 / F.favourWp} for each ⚒ work, each tile set to the faction it lobbies) and decays each week, more the higher it stands; the gift fills by what that decay is worth. Below 0 it is a debt that never recovers on its own.`,
    `Steps ${F.ladder.join(' · ')}: quests open at ${F.questsAt}; gifts at ${F.value.map(v => v.step).join(' / ')}, units at ${F.free.map(v => v.step).join(' / ')}.`,
    // D-1124: the faction-or-not roll and the free favour, in words
    `Work: each quest card (${pct(dealOdds(s, 'quest'))} now, ${pct(D.cardOdds)} at the cap) and each Contracts Office offer (${pct(dealOdds(s, 'offer'))}, ${pct((D.perWeek * (1 - D.questShare)) / D.offers)} at the cap) may be a faction's; a faction gets 1 share of them from ${F.questsAt}, +1 at ${D.weightSteps.join(', ')}. A won faction quest pays ${pct(D.bonus.quest)} of its budget as free favour (${pct(D.bonus.weird)} with a weird mod), a request ${pct(D.bonus.request)} of its surplus.`,
    ...relationLines(s),
  ];
  FACTIONS.forEach((f, i) => {
    const v = factionView(s, f);
    out.push(
      `${i + 1}. ${f.name} [banner ${f.banner.join(' / ')}: ${f.mark}] · ${raceLabel(f.race)} · favour ${whole(favourShown(v.favour))}${v.debt ? ' (DEBT)' : ''}${dealWeight(s, f.id) ? ` · ${dealWeight(s, f.id)} share${dealWeight(s, f.id) === 1 ? '' : 's'} of faction work` : ''} (worth ${Math.round(v.worthWp * P.base.wpToGold)} gold) · step ${v.step || 'none'}${v.next ? `, next ${v.next}` : ''} · ${v.decay > 0.005 ? `decay −${Math.round(v.decay)} a week` : 'no decay'}${v.questsOpen ? ' · quests open' : ''} · ${v.tiles} Embassy tile${v.tiles === 1 ? '' : 's'}${v.target != null ? `, until ${v.target}` : ''}`,
      `     ${meter(v.value, 'Gift', v.fresh.value)} · ${meter(v.free, 'Unit', v.fresh.free)}`,
      `     ${factionPeopleLine(s, f)}. ${f.home}. ${f.story}`,
      `     Leans: ${f.lean ?? 'no loot lean'}; its skills ${f.skills.join(', ')}; T5 blueprint: ${f.t5}${hasBlueprint(s, t5Blueprint(f.t5)) ? ' (OWNED)' : ''}; ${raceLabel(f.race)} search blueprint${hasBlueprint(s, raceBlueprint(f.race)) ? ' (OWNED: the Kin notices can tick it)' : ' (not yet)'}`,
    );
  });
  return out;
}

const pct = (x: number): string => `${Math.round(x * 1000) / 10}%`;

// ------------------------------------------------------------ the Embassy's page (both UIs; the designer: "embassy shoudl also tell about the
// decays", "embassy ui in general should be completely reworked so the benefits, tiers, decay, everything is noted"; Mock C, Embassy Floor).
// D-1103 point 1230 (the designer: "pls also remove weird jargons like WP and stuffs from the embassy screen. its also very cluttered with
// texts"; "also round the numbers pls"): every face text is a short plain phrase in whole numbers; the detail rides in a `tip`.

/** One thing a ladder step gives: an icon and a short face text, the detail in its tip. */
export interface EmbassyGive { icon: string; text: string; tip: string }
/** One ladder step of one faction, as the Embassy page draws it: what it gives, its decay a week, where favour stands. */
export interface EmbassyStep { at: number; decay: number; gift: number; gives: EmbassyGive[]; state: 'reached' | 'here' | 'next' | 'locked' } // gift: the gift work a week at this favour (point 1239)
/** One lane's meter: the gift lane (in work) or the unit lane (in weeks); `need` 0 while it has not started. `text` the face, `tip` the detail. */
export interface EmbassyLane { fill: number; need: number; text: string; tip: string }
/** One faction's row: favour now, this week's lobbying gain and decay (the decay read at favour after the gain, as the week runs it), the
 *  net, the step and the next, a short status with its tone, the week's sum in words (`why`), its share of faction work (`jobs`), the ladder
 *  and lanes. Favour and the week's numbers are shown whole (`shown`, `round`). */
export interface EmbassyRow {
  def: FactionDef; favour: number; gain: number; decay: number; net: number; step: number; next: number | null;
  from: number; to: number;             // the gauge's ends: the step reached and the next (in debt: the debt line and 0)
  tone: 'ok' | 'warn' | 'bad' | 'muted'; status: string; why: string; jobs: string; lean: string;
  tiles: number; target: number | null; steps: EmbassyStep[]; gift: EmbassyLane; unit: EmbassyLane; saved: string[]; blueprints: { text: string; owned: boolean; tip: string }[];
}
export interface EmbassyView { rows: EmbassyRow[]; gain: number; envoys: number; rules: string[]; dangers: string[] }

const half = (x: number): string => `${Math.floor(x)}${x % 1 ? '½' : ''}`;
/** D-1103 point 1577: a free step's rolls, derived as the Inn's (work / a Lv 1 merc's WP): the step's favour in WP x P.factions.freeBonus. */
export const freeRolls = (step: number): number => (step * P.factions.favourWp * P.factions.freeBonus) / (P.roster.mercWp[1] ?? 1);
/** D-1103 points 1572, 1574, 1576, 1577: a free unit's star, the Inn's best of its step's freeRolls one-roll draws, floor 2★. */
const freeStar = (s: GameState, row: { step: number }): number => rollBestStar(s, freeRolls(row.step), 0, 5);
/** D-1103 point 1572: a free-lane row's unit stars: the band of stars at 10% or more ("3–4★") and every star's chance in words. */
function freeBand(row: { step: number }): { text: string; odds: string } {
  const o = bestStarOdds(freeRolls(row.step), 0, 5), likely = o.filter(x => x[1] >= 0.1).map(x => x[0]);
  const lo = Math.min(...likely), hi = Math.max(...likely), st = (x: number): string => `${Math.floor(x)}${x % 1 ? '½' : ''}`;
  const pct = (p: number): string => { if (p >= 0.05) return `${Math.round(p * 100)}%`; const n = 1 / p, k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return `1 in ${(Math.round(n / k) * k).toLocaleString('en-US')}`; }; // rare stars as "1 in 250" (no decimals on the Embassy)
  return { text: lo === hi ? `${st(lo)}★` : `${st(lo)}–${st(hi)}★`, odds: o.filter(x => x[1] >= 0.0005).map(([x, p]) => `${st(x)}★ ${pct(p)}`).join(', ') };
}
/** Favour as the page shows it: whole, rounded down (44.5 shows 44, so "needs +36" still adds up to 80; −12.3 shows −13). */
export const favourShown = (x: number): number => Math.floor(x + 1e-6);
/** A week's gain, decay or net as the page shows it: the nearest whole, with a real minus. */
const whole = (x: number): string => { const n = Math.round(x); return n < 0 ? `−${-n}` : String(n); };
const signedWhole = (x: number): string => { const n = Math.round(x); return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0'; };
/** Whole weeks until `gap` is covered at `rate` a week (at least 1). */
const weeksFor = (gap: number, rate: number): number => Math.max(1, Math.ceil(gap / rate - 1e-6));
/** A step's decay on its card: "No decay" at 0 (point 1231; point 1248: none at 20 or lower). */
export const stepDecayText = (d: number): string => (d > 0.005 ? `Decay −${whole(d)} a week` : 'No decay');
/** D-1103 point 1239 (the designer: page text "yes"): the decay's worth to the gift, in the gift's own unit: "+9 gift work a week". */
export const stepGiftText = (g: number): string => (g > 0.005 ? `+${whole(g)} gift work a week` : '');

/** What one ladder step gives a faction (the gift and unit lanes' rows, quests at 10, more of their work at the weight steps); with no
 *  faction, the ladder every faction shares. */
function stepGives(s: GameState, f: FactionDef | null, at: number): EmbassyGive[] {
  const F = P.factions, v = F.value.find(x => x.step === at), fr = F.free.find(x => x.step === at), out: EmbassyGive[] = [];
  const race = f ? raceLabel(f.race) : 'their race';
  if (at === F.questsAt) out.push({ icon: '📜', text: 'Their quests and requests', tip: `They post quests and requests; none under ${F.questsAt}.` });
  if (v) out.push({ icon: '🎁', text: `Gift: ${v.difficulty} quest loot`, tip: `A ${v.difficulty} quest's loot, worth about ${Math.round(v.wp * F.valueWeeks * P.base.wpToGold)} gold: about every ${Math.round((v.wp * F.valueWeeks) / Math.max(1e-9, giftRate(at)))} weeks here, sooner the more favour you hold.` });
  if (fr) {
    const kind = f?.lean === 'Captive ticket' ? 'captive' : 'recruit';
    const band = freeBand(fr);
    out.push({ icon: '🧑', text: `${band.text} ${kind}`, tip: `One ${f ? `${raceWord(f.race)} unit` : 'unit of their race'} about every ${half(F.freeWeeks.unit)} weeks. Its star: ${band.odds}. A recruit, or a captive once the pens are open.` });
    if (at === F.free[0]!.step && (!f || !hasBlueprint(s, raceBlueprint(f.race)))) out.push({ icon: '📐', text: `Blueprint: ${f ? raceLabel(f.race) : 'their race\'s'} search`, tip: `Likely their first gift here. It lets the Inn's and the ${CAPTIVE_MARKET}'s Kin notices pick ${race}.` });
    if (at === F.free.at(-1)!.step && (!f || !hasBlueprint(s, t5Blueprint(f.t5)))) out.push({ icon: '📐', text: `Blueprint: ${f ? f.t5 : 'their'} T5`, tip: `Likely their first gift here: the T5 upgrade (+${Math.round(F.t5Mod * 100)}% Effectiveness), bought at tier 4.` });
  }
  if (P.factionDeals.weightSteps.includes(at)) out.push({ icon: '📜', text: 'More of their quests', tip: 'More of the faction quests and offers are theirs.' });
  return out;
}

/**
 * The Embassy's page, one read for both UIs: a row per faction and the rules and danger lines in plain words. `flows` is the Embassy's
 * goods this week (buildingFlows(s, EMBASSY)): each favour key's `made` is its lobbying gain. The week adds the gain first, then takes
 * the decay of the step favour then holds (factionWeek), never below 20, none at 20 or under or in debt (point 1248).
 */
export function embassyView(s: GameState, flows: readonly { good: string; made: number }[]): EmbassyView {
  const F = P.factions, D = P.factionDeals, debt = D.debtLine, made = new Map(flows.map(x => [x.good, x.made]));
  const weights = FACTIONS.reduce((a, f) => a + dealWeight(s, f.id), 0);
  const rows = FACTIONS.map((f): EmbassyRow => {
    const v = factionView(s, f), fav = v.favour, gain = made.get(favourKey(f)) ?? 0, after = fav + gain;
    const decay = after + EPS >= F.floor ? Math.min(decayAt(after), after - F.floor) : 0, net = gain - decay, at = stepAt(after);
    const why = `${gain > 0.005 ? `+${whole(gain)} from envoys` : 'No envoys'}, ${decay > 0.005 ? `−${whole(decay)} decay` : fav < 0 && after < 0 ? 'no decay in debt' : 'no decay'}`;
    let tone: EmbassyRow['tone'], status: string;
    if (fav <= debt + EPS) [tone, status] = ['bad', gain > 0.005 ? `Debt Collectors may come; out of debt in ${weeksFor(-fav, gain)} wk` : 'Debt Collectors may come'];
    else if (fav < 0) [tone, status] = ['bad', gain > 0.005 ? `In debt; out in ${weeksFor(-fav, gain)} wk` : 'In debt'];
    else if (fav + EPS < F.questsAt) [tone, status] = gain > 0.005 ? ['ok', `Quests in ${weeksFor(F.questsAt - fav, gain)} wk`] : ['muted', `No quests until ${F.questsAt}`];
    else if (at > v.step && after - decay + EPS < at) [tone, status] = ['warn', `Can't hold ${at} yet`];
    else if (net > 0.005 && v.next) [tone, status] = ['ok', `Reaches ${v.next} in ${weeksFor(v.next - fav, net)} wk`];
    else if (net < -0.005 && v.step > F.floor) [tone, status] = ['warn', `Falls below ${v.step} in ${Math.floor((fav - v.step) / -net + EPS) + 1} wk`];
    else if (net < -0.005) [tone, status] = ['muted', `Falls to ${F.floor} in ${weeksFor(fav - F.floor, -net)} wk`];
    else if (!v.next) [tone, status] = ['ok', 'Top step held'];
    else [tone, status] = ['muted', 'Steady'];
    const w = dealWeight(s, f.id);
    const jobs = w ? `${Math.round((w / Math.max(1, weights)) * 100)}% of faction quests and offers are theirs` : fav < 0 ? 'In debt: no quests from them' : `No quests from them under ${F.questsAt}`;
    const lane = (l: LaneView | null, open: number, unit: 'gift' | 'unit', fresh: boolean): EmbassyLane => {
      const hs = Math.round(P.factions.headStart * 100); // point 1299: the first reward is already part done
      if ((!l || !l.need) && fresh) return { fill: P.factions.headStart, need: 1, text: `Starts at ${open}`, tip: `Starts when favour reaches ${open}, already ${hs}% done.` };
      if (!l || !l.need) return { fill: 0, need: 0, text: `Starts at ${open}`, tip: `Starts when favour reaches ${open}.` };
      const left = l.need - l.fill, text = l.rate ? `In ~${weeksFor(left, l.rate)} wk` : `Paused under ${l.step}`;
      return unit === 'gift'
        ? { fill: l.fill, need: l.need, text, tip: `The step ${l.step} gift: ${Math.round(l.fill)} of ${Math.round(l.need)} ⚒ work done${l.rate ? `, +${Math.round(l.rate)} a week` : `; paused while favour is under ${l.step}`}.` }
        : { fill: l.fill, need: l.need, text, tip: `The step ${l.step} unit: ${half(Math.floor(l.fill * 2) / 2)} of ${half(Math.round(l.need * 2) / 2)} weeks${l.rate ? '' : `; paused while favour is under ${l.step}`}. Who comes stays a surprise.` };
    };
    const saved = [...(v.value?.saved ?? []).map(x => ({ ...x, what: 'gift' })), ...(v.free?.saved ?? []).map(x => ({ ...x, what: 'unit' }))]
      .map(x => `The ${x.step} ${x.what} waits until favour is back at ${x.step}`);
    const race = raceLabel(f.race), bp = hasBlueprint(s, raceBlueprint(f.race)), t5 = hasBlueprint(s, t5Blueprint(f.t5));
    const blueprints = [
      { text: `${race} search`, owned: bp,
        tip: bp ? `Owned: the Kin notices can pick ${race}.` : `Not yet: their unit gifts from ${F.free[0]!.step} send it.` },
      { text: `${f.t5} T5`, owned: t5, tip: t5 ? `Owned: the T5 upgrade (+${Math.round(F.t5Mod * 100)}% Effectiveness) at tier 4.` : `Not yet: their unit gifts at ${F.free.at(-1)!.step} send it (+${Math.round(F.t5Mod * 100)}% Effectiveness).` },
    ];
    const steps = F.ladder.map((x): EmbassyStep => ({
      at: x, decay: decayAt(x), gift: giftRate(x), gives: stepGives(s, f, x), state: x === v.step ? 'here' : x === v.next ? 'next' : x < v.step ? 'reached' : 'locked',
    }));
    return {
      def: f, favour: fav, gain, decay, net, step: v.step, next: v.next, from: fav < 0 ? debt : v.step, to: fav < 0 ? 0 : v.next ?? v.step,
      tone, status, why, jobs, lean: f.lean ? `Their gifts lean to ${f.lean}s` : 'Their gifts lean to nothing', tiles: v.tiles, target: v.target, steps,
      gift: lane(v.value, F.value[0]!.step, 'gift', v.fresh.value), unit: lane(v.free, F.free[0]!.step, 'unit', v.fresh.free), saved, blueprints,
    };
  });
  return {
    rows, gain: rows.reduce((a, r) => a + r.gain, 0), envoys: Math.floor(FACTIONS.length * F.workerShare),
    rules: [
      `Envoys make favour for the faction on their tile: ${1 / F.favourWp} for each ⚒ work.`,
      'Each week favour decays, more the higher it stands (on each step); the gift fills by what that decay is worth.',
      'A gift in progress waits when favour falls under its step, and goes on when it climbs back.',
      `Winning one of their quests adds ${pct(D.bonus.quest)} of its budget as favour (${pct(D.bonus.weird)} with a weird mod); a request ${pct(D.bonus.request)} of its surplus.`,
    ],
    dangers: [
      `Under ${F.questsAt}: no quests`,
      'Under 0: debt, only envoys repay it',
      `−${Math.abs(D.debtLine)}: Debt Collectors may come`,
    ],
  };
}

/** The Embassy card's text (the text UI): the rules, the ladder every faction shares (what each step gives, its decay), the danger lines,
 *  then a block per faction: its row (favour, this week's net and why, the step, the status), its lanes, its blueprints. Whole numbers. */
export function embassyLines(s: GameState, flows: readonly { good: string; made: number }[]): string[] {
  const e = embassyView(s, flows), F = P.factions, fav = (x: number): string => whole(favourShown(x));
  const out = [`  Favour: ${signedWhole(e.gain)} a week from envoys (at most ${e.envoys} envoys).`, ...e.rules.map(l => `  ${l}`),
    '  Steps (every faction):',
    ...F.ladder.map(at => `    ${String(at).padStart(4)}: ${stepGives(s, null, at).map(g => `${g.text} (${g.tip.replace(/\.$/, '')})`).join('; ')} · ${[stepDecayText(decayAt(at)), stepGiftText(giftRate(at))].filter(Boolean).join(', ')}`), // D-1103 points 1231, 1239
    `  Danger: ${e.dangers.join(' · ')}.`];
  for (const r of e.rows) {
    const nx = r.steps.find(x => x.state === 'next');
    out.push(`  ${r.def.name}: favour ${fav(r.favour)} · this week ${signedWhole(r.net)} (${r.why}) · step ${r.step || 'none'}${nx ? ` → next ${nx.at} (+${Math.ceil(nx.at - r.favour - 1e-6)}): ${nx.gives.map(g => g.text).join('; ')}` : ''} · ${r.status} · ${r.jobs}${r.tiles ? ` · ${r.tiles} tile${r.tiles === 1 ? '' : 's'}` : ''}${r.target != null ? `, until ${r.target}` : ''}`);
    const lane = (l: EmbassyLane): string => (l.need ? `${l.text} (${l.tip.replace(/\.$/, '')})` : l.text);
    out.push(`    Next gift: ${lane(r.gift)} · Next unit: ${lane(r.unit)}${r.saved.length ? ` · ${r.saved.join(' · ')}` : ''}`);
    out.push(`    Blueprints: ${r.blueprints.map(b => `${b.text}${b.owned ? '' : ' (not yet)'}`).join(' · ')}`);
  }
  return out;
}

/** D-1124: the relation events running and forecast, for the Factions screen (both UIs). */
export function relationLines(s: GameState): string[] {
  const run = runningRelations(s), fc = forecastRelations(s);
  return [`Relation events (at most ${P.factionDeals.relation.max} at once; about one in ${Math.round(1 / P.factionDeals.relation.chance)} weeks): ${run.length + fc.length ? '' : 'none now.'}`,
    ...run.map(e => `  RUNNING ${relationText(s, e)}`), ...fc.map(e => `  FORECAST ${relationText(s, e)}`)];
}

// ------------------------------------------------------------ choices

/** emb: open the Embassy, from the Factions screen (point 1306: a race's search is no choice: its blueprint unlocks it). */
export function factionsChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen, out: Choice[] = [];
  if (sc.name === 'factions' && s.base.buildings[EMBASSY]) out.push({ id: 'emb', label: `Open the ${EMBASSY} (set each tile to the faction it lobbies)`, group: 'open', cmd: { t: 'open', screen: 'building', id: EMBASSY } });
  return out;
}
