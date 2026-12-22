// engine/contracts/broker: the Broker's Hall (FT-109, D-1103 points 1659-1686; design/captives.md "The rework"). It trains the captives'
// Obedience by itself and deals side quests that ask for trained captives.
// - The queue (point 1669): its Handlers' work this week (one Job on Intimidation, mercs, unlimited places, summed; its Effectiveness
//   from the tier steps, its three toggles and a Handler's relic) goes to one captive at a time: those a side quest is being trained for first (train and fulfill), then the ones put
//   first, then the rest greedily, the least work left first (point 1896). Work left over goes to the next in the same week. A captive worth X gold needs X / 10 WP
//   (roster/captives trainNeed). A captive marked "do not train" waits; one in a conversion lesson or on the run is skipped.
// - Fully trained, a captive marked "train, then sell" sells at its whole price at the Captive Market (once it stands), and one being
//   trained for a side quest is handed over if the side quest still stands. Every other trained captive waits in its pen.
// - Side quests, under the Contracts Office's rules (points 1669, 1672, 1684): P.broker.places places, the tier-2 Second Request a
//   second; each stands P.contracts.weeks (-1, 0 or +1, point 1172), a reroll P.contracts.reroll gold. Each asks a fully trained captive
//   with a skill at a least star (never Intimidation, D-1096 point 22); a harder one a trait too. The ask's star follows the board's tier
//   (P.broker.askStar); P.broker.fromPens of them are built from a captive in the pens. Pay: the captive's price x P.broker.mult (harder:
//   harderMult) + the Contracts Office's surplus S at the board's level, stamped as `bonus`. A faction's side quest pays its free favour.
// Choice ids: on 'broker' (its own screen) and 'board': hf<n>u<captive> fill side quest n, hr<n> reroll it, ha<n>u<captive> train and fulfill, hs<n> stop
// that; on 'broker', 'pens' and a captive's card: bm<captive><t|s|h> its mark, bf<captive> put it first (again: back to its place). Draws from s.rng
// only when it deals (the week's own stream, week/dealWeek).

import { P } from '../params';
import { ALL_SKILLS, GENDERS, raceWord, type SkillName } from '../data';
import type { BrokerRequest, BrokerState, CaptiveRequest, Choice, ContractsCommand, GameEvent, GameState, Merc } from '../types';
import { chance, pick } from '../rng';
import { err, hashPick, idNum, newId, round1, tally, earnGold } from '../util';
import { activeNodes, buildingOutput, buildingWp } from '../base';
import { worldLevel } from '../quest/board';
import { levelTier } from '../loot/table';
import { captiveMarketOpen, captivePrice, fullyTrained, goneCard, markOf, MARK_WORDS, pensOpen, pickRace, sellThing, trainLeft, trainNeed, unitStar } from '../roster';
import { starText } from '../text';
import { lessonsOf } from '../base/training';
import { clientOf, sideClient } from './index';
import { broughtBy, dealFactionName, favourWords, payFavour, rollDeal, stampDeal } from '../factions';

export const BROKER = "Broker's Hall";
/** FT-109 (point 1669: "later an ugprade allows two requests"): the Hall's tier-2 upgrade, a second side quest place. */
export const BROKER_SECOND = 'special:Second Request';
const runs = (s: GameState, id: string): boolean => { const b = s.base.buildings[BROKER]; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };

// ------------------------------------------------------------ reads

/** The Hall stands lit. */
export const brokerOpen = (s: GameState): boolean => { const b = s.base.buildings[BROKER]; return !!b && b.eff > 0; };
export const newBroker = (): BrokerState => ({ requests: [], first: [], taken: { captive: 0, gold: 0 } });
/** The open side quests on the board, with their place number (the choice ids' n). */
export const openRequests = (s: GameState): { r: BrokerRequest; n: number }[] => (s.broker?.requests ?? []).flatMap((r, i) => (r.status === 'open' ? [{ r, n: i + 1 }] : []));
/** Side quest places: P.broker.places, and the Second Request's one. */
export const brokerPlaces = (s: GameState): number => P.broker.places + (runs(s, BROKER_SECOND) ? 1 : 0);
/** The board's tier (1-4): the tier of the level the quests are made at, as the Contracts Office's offers read it. */
export const brokerTier = (s: GameState): number => Math.min(P.broker.askStar.length, levelTier(worldLevel(s)));
/** The highest star a new side quest asks now (P.broker.askStar at the board's tier). */
export const askCap = (s: GameState): number => P.broker.askStar[brokerTier(s) - 1] ?? P.broker.minStar;
/** The Contracts Office's surplus S at the board's level, in gold (P.contracts.surplusWp x the peg): a side quest's bonus. */
export const brokerBonus = (s: GameState): number => { const t = P.contracts.surplusWp, l = worldLevel(s); return Math.round((t[Math.min(t.length, Math.max(1, l)) - 1] ?? 0) * P.base.wpToGold); };
/** The Hall's work a week as planned now (its Handlers' WP at its Effectiveness): the screens' estimate. The week spends its real work. */
export const hallWork = (s: GameState): number => (s.base.buildings[BROKER] ? Math.max(0, buildingWp(s, BROKER).wp) : 0);

/** A captive breaking out (its escape card on the board): nothing touches it (D-1103 point 1080). */
const onRun = (s: GameState, c: Merc): boolean => s.quest.board.some(q => q.threat?.kind === 'escape' && q.threat.unit === c.id);
/** A captive in a conversion lesson at the Training Pit: converting drops the Obedience, so the Hall leaves it be (Claude's). */
const converting = (s: GameState, c: Merc): boolean => lessonsOf(s, 'Training Pit').some(l => l.student === c.id && !!l.convert);
/** The captive a side quest is being trained for (its `unit`, while it stands in the pens). */
const aimedAt = (s: GameState, r: BrokerRequest): Merc | undefined => (r.unit ? (s.roster.pens ?? []).find(c => c.id === r.unit) : undefined);

/**
 * The queue, in the order the work goes (point 1669): the captives side quests are being trained for (board order), those put first
 * (in order), then the rest greedily, the least work left first (point 1896: a captive a week from done is not overtaken by a newcomer
 * three weeks long; the cheaper on a tie, then the pens' order). Not fully trained, not marked
 * "do not train", not converting, not on the run.
 */
export function trainQueue(s: GameState): Merc[] {
  const pens = (s.roster.pens ?? []).filter(c => !fullyTrained(c) && markOf(c) !== 'hold' && !converting(s, c) && !onRun(s, c));
  const at = new Map(pens.map((c, i) => [c.id, i])), out: Merc[] = [], seen = new Set<string>();
  const add = (c: Merc | undefined): void => { if (c && at.has(c.id) && !seen.has(c.id)) { seen.add(c.id); out.push(c); } };
  for (const { r } of openRequests(s)) add(aimedAt(s, r));
  for (const id of s.broker?.first ?? []) add(pens.find(c => c.id === id));
  [...pens].sort((a, b) => trainLeft(a) - trainLeft(b) || captivePrice(a) - captivePrice(b) || at.get(a.id)! - at.get(b.id)!).forEach(add);
  return out;
}
/** The whole weeks until each queued captive is fully trained at `work` a week (null with no work), the week's own counted. */
export function queueWeeks(s: GameState, work = hallWork(s)): Map<string, number | null> {
  let sum = 0;
  return new Map(trainQueue(s).map(c => { sum += trainLeft(c); return [c.id, work > 1e-9 ? Math.max(1, Math.ceil(sum / work - 1e-9)) : null]; }));
}
/** The WP each queued captive gets this week at `work` (down the queue, the leftover to the next): the screens' this-week bar. */
export function queueThisWeek(s: GameState, work = hallWork(s)): Map<string, number> {
  let left = Math.max(0, work);
  return new Map(trainQueue(s).map(c => { const put = Math.min(left, trainLeft(c)); left -= put; return [c.id, put]; }));
}
/** The captives in the pens the Hall does not train now, with why (not the fully trained ones): marked do not train, converting, on the run. */
export function notTraining(s: GameState): { c: Merc; why: string }[] {
  return (s.roster.pens ?? []).flatMap(c => (fullyTrained(c) ? [] : onRun(s, c) ? [{ c, why: 'on the run' }] : converting(s, c) ? [{ c, why: 'converting at the Training Pit' }] : markOf(c) === 'hold' ? [{ c, why: MARK_WORDS.hold }] : []));
}
/** The weeks a captive would take if it went first now (train and fulfill's estimate; null with no work). */
export const weeksFirst = (s: GameState, c: Merc, work = hallWork(s)): number | null => (fullyTrained(c) ? 0 : work > 1e-9 ? Math.max(1, Math.ceil(trainLeft(c) / work - 1e-9)) : null);
/** "ready in about 3 weeks" / "ready this week" / "no Handler at work in the Broker's Hall yet". */
export const weeksWords = (w: number | null | undefined): string => (w == null ? "no Handler at work in the Broker's Hall yet" : w <= 1 ? 'ready this week' : `ready in about ${w} weeks`);
/** The same, for a captive not first yet: "ready in about 3 weeks if first". */
export const firstWords = (w: number | null | undefined): string => (w == null ? weeksWords(w) : `${weeksWords(w)} if first`);

/** Does a captive hold a side quest's trait? */
const holdsTrait = (c: Merc, t: CaptiveRequest['trait']): boolean => !t || c.traits.some(x => x.name === t.value && (t.kind === 'trait' || x.kind === t.kind));
/** A captive fits a side quest's ask: the skill at its star or more, the trait (trained or not). */
export const fitsAsk = (r: BrokerRequest, c: Merc): boolean => (c.skills[r.skill as SkillName]?.star ?? 0) >= r.star - 1e-9 && holdsTrait(c, r.trait);
/** What a captive still lacks for a side quest, in words ([] when it fills it now). */
export function requestShort(r: BrokerRequest, c: Merc): string[] {
  const st = c.skills[r.skill as SkillName]?.star ?? 0;
  return [...(st < r.star - 1e-9 ? [st ? `${r.skill} ${starText(st)}, not ${starText(r.star)}` : `no ${r.skill}`] : []), ...(holdsTrait(c, r.trait) ? [] : [`not ${traitWords(r.trait!)}`]), ...(fullyTrained(c) ? [] : [`not fully trained (${round1(trainLeft(c))} WP to go)`])];
}
/** The captives that fill a side quest now: fully trained, fitting the ask. */
export const requestMatches = (s: GameState, r: BrokerRequest): Merc[] => (s.roster.pens ?? []).filter(c => fullyTrained(c) && fitsAsk(r, c) && !onRun(s, c));
/** The captives that fit the ask but are not trained yet: train and fulfill picks among them. */
export const requestNear = (s: GameState, r: BrokerRequest): Merc[] => (s.roster.pens ?? []).filter(c => !fullyTrained(c) && fitsAsk(r, c) && !onRun(s, c) && !converting(s, c));
/** What a side quest pays for a captive: its price x the multiplier + the stamped bonus. */
export const requestMult = (r: BrokerRequest): number => (r.harder ? P.broker.harderMult : P.broker.mult);
export function requestPay(r: BrokerRequest, c: Merc): { price: number; total: number } {
  const price = captivePrice(c);
  return { price, total: Math.round(price * requestMult(r)) + r.bonus };
}
/** The pay rule in words: "its price x1.1 + 26 gold". */
export const requestPayWords = (r: BrokerRequest): string => `the captive's price x${requestMult(r)} + ${r.bonus} gold`;
/** The weeks a side quest has left (this week counted). */
export const requestWeeksLeft = (s: GameState, r: BrokerRequest): number => Math.max(0, r.until - s.week + 1);
/** The ask in words: "Nature 2★, a wolfkin". */
export const requestAskText = (r: BrokerRequest): string => [`${r.skill} ${starText(r.star)}`, ...(r.trait ? [traitWords(r.trait)] : [])].join(', ');
const traitWords = (t: NonNullable<CaptiveRequest['trait']>): string => (t.kind === 'gender' ? `a ${t.value}` : t.kind === 'race' ? `${/^[aeiou]/i.test(raceWord(t.value)) ? 'an' : 'a'} ${raceWord(t.value)}` : `one who is ${t.value}`);

/** What the open side quests want of one captive (its card and the pens, both UIs): the one it fills, or the one it fits once trained. */
export function captiveWants(s: GameState, c: Merc): string[] {
  return openRequests(s).flatMap(({ r, n }) => {
    if (!fitsAsk(r, c)) return [];
    if (fullyTrained(c)) return [`fills side quest ${n} (${r.client}, ${requestPay(r, c).total} gold)`];
    return [`fits side quest ${n} once trained (${r.client}, ${requestPay(r, c).total} gold; ${r.unit === c.id ? 'being trained for it' : firstWords(weeksFirst(s, c))}; through week ${r.until})`];
  });
}

// ------------------------------------------------------------ the week: the Hall's work on the queue

/**
 * resolveWeek step 3d' (after the Pit's conversions): the Hall's work this week goes down the queue; a captive fully trained is handed to
 * the side quest it was trained for (if that still stands) or, marked "train, then sell", sold at the Captive Market (once it stands).
 * Returns the report lines.
 */
export function hallWeek(s: GameState, ev: GameEvent[]): string[] {
  if (!s.base.buildings[BROKER] || !pensOpen(s)) return [];
  const lines: string[] = [], work = buildingOutput(s, BROKER);
  let left = work;
  for (const c of trainQueue(s)) {
    if (left <= 1e-9) break;
    const put = Math.min(left, trainLeft(c));
    c.obedience = (c.obedience ?? 0) + put;
    left -= put;
    if (fullyTrained(c)) { c.obedience = trainNeed(c); lines.push(`${BROKER}: ${c.name} ${starText(unitStar(c))} is fully trained (worth ${captivePrice(c)} gold).`); }
  }
  if (work > 1e-9) lines.unshift(`${BROKER}: the Handlers put ${round1(work - left)} WP into the captives' Obedience${left > 1e-9 ? ` (${round1(left)} WP had nobody left to train)` : ''}.`);
  // train and fulfill: the captive goes to its side quest once trained
  for (const { r } of openRequests(s)) {
    const c = aimedAt(s, r);
    if (c && fullyTrained(c) && fitsAsk(r, c)) lines.push(fill(s, r, c, ev));
  }
  // train, then sell
  if (captiveMarketOpen(s)) for (const c of [...(s.roster.pens ?? [])]) {
    if (markOf(c) === 'sell' && fullyTrained(c) && !onRun(s, c) && !openRequests(s).some(({ r }) => r.unit === c.id)) {
      const price = captivePrice(c);
      if (sellThing(s, 'captive', c.id, ev)) lines.push(`Captive Market: ${c.name} sold for ${price} gold (marked train, then sell).`);
    }
  }
  if (s.broker) s.broker.first = s.broker.first.filter(id => (s.roster.pens ?? []).some(c => c.id === id && !fullyTrained(c)));
  return lines;
}

// ------------------------------------------------------------ dealing

/** Hard's trait from a captive (not a background, a style or a Body type), as the Hall's old requests did. */
const askTrait = (t: Merc['traits'][number]): boolean => t.kind !== 'background' && t.kind !== 'style' && t.kind !== 'build';
const traitOf = (t: Merc['traits'][number]): NonNullable<CaptiveRequest['trait']> => ({ kind: t.kind === 'gender' || t.kind === 'race' ? t.kind : 'trait', value: t.name });
const askSkills = ALL_SKILLS.filter(k => k !== 'Intimidation');
/** The stars a free ask may draw: P.broker.minStar to the cap, by half stars. */
const askStars = (cap: number): number[] => { const out: number[] = []; for (let x = P.broker.minStar; x <= cap + 1e-9; x += 0.5) out.push(x); return out.length ? out : [P.broker.minStar]; };

/** One side quest (its ask, bonus and weeks stamped now). */
export function dealRequest(s: GameState): CaptiveRequest {
  const cap = askCap(s), harder = chance(s.rng, P.broker.harderShare);
  const from = (s.roster.pens ?? []).filter(c => askSkills.some(k => (c.skills[k]?.star ?? 0) >= P.broker.minStar));
  let skill: string, star: number, trait: CaptiveRequest['trait'] = null;
  if (from.length && chance(s.rng, P.broker.fromPens)) {
    const c = pick(s.rng, from), k = pick(s.rng, askSkills.filter(x => (c.skills[x]?.star ?? 0) >= P.broker.minStar));
    skill = k; star = Math.min(cap, c.skills[k]!.star);
    const ts = c.traits.filter(askTrait);
    if (harder) trait = ts.length ? traitOf(pick(s.rng, ts)) : null;
  } else {
    skill = pick(s.rng, askSkills); star = pick(s.rng, askStars(cap));
  }
  if (harder && !trait) trait = chance(s.rng, 0.5) ? { kind: 'gender', value: pick(s.rng, GENDERS) } : { kind: 'race', value: pickRace(s.rng) };
  const id = newId(s, 'br'), bonus = brokerBonus(s), mult = harder ? P.broker.harderMult : P.broker.mult;
  const dealt = rollDeal(s, 'offer', P.factionDeals.offers), faction = dealt ? stampDeal(s, dealt, id, Math.round(captiveWorthAt(star) * mult) + bonus, false) : undefined;
  const client = sideClient(s, faction, id, clientOf(s, id)); // D-1103 point 1180: a faction's side quest, its free favour too
  const until = s.week + P.contracts.weeks - 1 + hashPick(`${s.seed}:${id}:weeks`, [-1, 0, 1]); // D-1103 point 1172
  const r: CaptiveRequest = { id, dealt: s.week, kind: 'captive', status: 'open', harder, skill, star, trait, bonus, until, client, text: '', ...(faction ? { faction } : {}) };
  r.text = `${client} wants a fully trained captive with ${requestAskText(r)} by week ${until}: ${requestPayWords(r)}.`;
  return r;
}
/** A captive's price at a star (the ask's least: what a faction's favour is stamped on). */
const captiveWorthAt = (star: number): number => captivePrice({ skills: { Nature: { star, level: 1, xp: 0 } } } as Pick<Merc, 'skills'>);

/**
 * Week start (week/dealWeek, after the Contracts Office board): the side quests filled, rerolled or out of weeks go; each empty place gets a
 * new one. Nothing is dealt while the Hall is dark or the pens are not standing.
 */
export function dealBroker(s: GameState, ev: GameEvent[]): void {
  if (!s.base.buildings[BROKER]) return;
  const b = (s.broker ??= newBroker());
  b.first ??= [];
  b.taken = { captive: 0, gold: 0 };
  b.requests = b.requests.filter(r => r.status === 'open' && r.until >= s.week);
  if (!brokerOpen(s) || !pensOpen(s)) return;
  let n = 0;
  while (b.requests.length < brokerPlaces(s)) { b.requests.push(dealRequest(s)); n++; }
  if (n) ev.push({ t: 'info', text: `The ${BROKER}: ${n} new side quest${n === 1 ? '' : 's'} (${b.requests.length} on the board).` });
}

// ------------------------------------------------------------ choices and commands

/** The Hall's choices: the side quests on 'contracts' and the quest board (D-1103 point 1139), the marks on 'pens' and a captive's card. */
export function brokerChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || !s.base.buildings[BROKER]) return [];
  const out: Choice[] = [], sc = s.screen.name;
  if (sc === 'broker' || sc === 'board') for (const { r, n } of openRequests(s)) {
    for (const c of requestMatches(s, r)) {
      const p = requestPay(r, c);
      out.push({ id: `hf${n}u${idNum(c.id)}`, group: 'broker', cmd: { t: 'brokerFill', request: r.id, unit: c.id },
        label: `Hand ${c.name} ${starText(unitStar(c))} to ${r.client} (side quest ${n}: ${requestAskText(r)}) for ${p.total} gold (its price ${p.price} x${requestMult(r)} + ${r.bonus}), for good`,
        preview: { gold: p.total, price: p.price, unit: c.id } });
    }
    for (const c of requestNear(s, r)) {
      if (r.unit === c.id) continue;
      const w = weeksFirst(s, c);
      out.push({ id: `ha${n}u${idNum(c.id)}`, group: 'broker', cmd: { t: 'brokerAim', request: r.id, unit: c.id },
        label: `Train ${c.name} ${starText(unitStar(c))} first and hand it to ${r.client} once trained (side quest ${n}, ${requestPay(r, c).total} gold; ${weeksWords(w)}; it stands through week ${r.until})${r.unit ? ` in place of ${aimedAt(s, r)?.name ?? 'the one picked'}` : ''}`,
        preview: { weeks: w, gold: requestPay(r, c).total, unit: c.id } });
    }
    if (r.unit) out.push({ id: `hs${n}`, group: 'broker', cmd: { t: 'brokerAim', request: r.id, unit: null }, label: `Stop training ${aimedAt(s, r)?.name ?? 'a captive'} for side quest ${n} (it goes back to its place in the queue)` });
    if (s.gold >= P.contracts.reroll) out.push({ id: `hr${n}`, group: 'broker', cmd: { t: 'brokerReroll', request: r.id }, label: `Reroll side quest ${n} for ${P.contracts.reroll} gold (a new one comes next week)`, preview: { gold: P.contracts.reroll } });
  }
  const card = sc === 'merc' ? (s.roster.pens ?? []).find(c => c.id === s.screen.id) : undefined;
  if (sc === 'pens' || sc === 'broker' || card) for (const c of card ? [card] : s.roster.pens ?? []) { // the designer, 2026-12-17: the Hall's page is the captives' main menu
    const n = idNum(c.id);
    for (const [k, m] of [['t', 'train'], ['s', 'sell'], ['h', 'hold']] as const) {
      if (markOf(c) !== m) out.push({ id: `bm${n}${k}`, group: 'broker', cmd: { t: 'brokerMark', unit: c.id, mark: m }, label: `Mark ${c.name}: ${MARK_WORDS[m]}${m === 'sell' ? ' (sold at its whole price at the Captive Market once fully trained)' : m === 'hold' ? " (the Broker's Hall skips it)" : ''}` });
    }
    if (!fullyTrained(c)) {
      const isFirst = (s.broker?.first ?? []).includes(c.id);
      out.push({ id: `bf${n}`, group: 'broker', cmd: { t: 'brokerFirst', unit: c.id }, label: isFirst ? `Put ${c.name} back in its place in the queue` : `Train ${c.name} first (${weeksWords(weeksFirst(s, c))})`, preview: { first: !isFirst, weeks: weeksFirst(s, c) } });
    }
  }
  return out;
}

/** A fully trained captive leaves for a side quest: paid, the favour, the card kept. */
function fill(s: GameState, r: BrokerRequest, c: Merc, ev: GameEvent[]): string {
  const b = (s.broker ??= newBroker()), p = requestPay(r, c);
  s.roster.fallen.push(goneCard(s, c, 'sold')); // D-1121: a captive sold keeps its card
  s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
  s.base.lessons = (s.base.lessons ?? []).filter(l => l.student !== c.id);
  b.first = b.first.filter(id => id !== c.id);
  earnGold(s, p.total);
  r.status = 'done';
  r.result = `Handed ${c.name} to ${r.client} (${requestAskText(r)}) for ${p.total} gold.`;
  b.taken.captive++; b.taken.gold += p.total;
  tally(s, 'contract');
  const fav = payFavour(s, r.faction, `${r.client}'s side quest`); // D-1103 point 1180
  const text = `${r.result}${fav.length ? ` ${fav.join(' ')}` : ''} (gold ${s.gold})`;
  ev.push({ t: 'contract', offer: r.id, kind: 'captive', gold: p.total, unit: c.id, text });
  return text;
}

/** Apply a Broker's Hall command (already checked against choices()). */
export function applyBrokerCommand(s: GameState, cmd: Extract<ContractsCommand, { t: 'brokerFill' | 'brokerReroll' | 'brokerAim' | 'brokerMark' | 'brokerFirst' }>, ev: GameEvent[]): void {
  const b = (s.broker ??= newBroker());
  b.first ??= [];
  if (cmd.t === 'brokerMark' || cmd.t === 'brokerFirst') {
    const c = (s.roster.pens ?? []).find(x => x.id === cmd.unit);
    if (!c) return err(ev, 'No such captive in the pens.');
    if (cmd.t === 'brokerMark') {
      if (cmd.mark === 'train') delete c.mark; else c.mark = cmd.mark;
      ev.push({ t: 'info', text: `${c.name}: ${MARK_WORDS[cmd.mark]}.` });
      return;
    }
    if (b.first.includes(c.id)) { b.first = b.first.filter(id => id !== c.id); ev.push({ t: 'info', text: `${c.name} goes back to its place in the queue.` }); return; }
    if (c.mark === 'hold') delete c.mark; // put first, it trains
    b.first = [c.id, ...b.first];
    ev.push({ t: 'info', text: `${c.name} is trained first (${weeksWords(weeksFirst(s, c))}).` });
    return;
  }
  const r = b.requests.find(x => x.id === cmd.request);
  if (!r || r.status !== 'open') return err(ev, 'No such open side quest.');
  if (cmd.t === 'brokerReroll') {
    if (s.gold < P.contracts.reroll) return err(ev, `A reroll costs ${P.contracts.reroll} gold.`);
    s.gold -= P.contracts.reroll;
    r.status = 'rerolled';
    ev.push({ t: 'info', text: `${r.client}'s side quest is let go for ${P.contracts.reroll} gold: a new one comes next week.` });
    return;
  }
  if (cmd.t === 'brokerAim') {
    if (cmd.unit == null) { delete r.unit; ev.push({ t: 'info', text: `No captive is trained for ${r.client}'s side quest now.` }); return; }
    const c = (s.roster.pens ?? []).find(x => x.id === cmd.unit);
    if (!c || !fitsAsk(r, c)) return err(ev, `That captive does not fit the side quest (${requestAskText(r)}).`);
    for (const x of b.requests) if (x !== r && x.unit === c.id) delete x.unit; // one side quest a captive
    r.unit = c.id;
    if (c.mark === 'hold') delete c.mark;
    ev.push({ t: 'info', text: `${c.name} is trained first for ${r.client}'s side quest and handed over once trained (${weeksWords(weeksFirst(s, c))}; it stands through week ${r.until}).` });
    return;
  }
  const c = (s.roster.pens ?? []).find(x => x.id === cmd.unit);
  if (!c) return err(ev, 'No such captive in the pens.');
  const miss = requestShort(r, c);
  if (miss.length) return err(ev, `${c.name} does not fill the side quest yet: ${miss.join(', ')}.`);
  fill(s, r, c, ev);
}

// ------------------------------------------------------------ the screens' lines (both UIs; the CLI prints them)

/** The queue in words: "1. Ana 2★ 4/10 WP (this week)". */
export function queueLines(s: GameState): string[] {
  if (!s.base.buildings[BROKER]) return [];
  const q = trainQueue(s), w = queueWeeks(s), work = hallWork(s), first = new Set(s.broker?.first ?? []), aimed = new Set(openRequests(s).flatMap(({ r }) => (r.unit ? [r.unit] : [])));
  const out = [`${BROKER}: the Handlers' work ${round1(work)} WP a week trains one captive at a time, the cheapest first (a captive worth X gold needs X / ${P.base.wpToGold} WP).`];
  if (!q.length) out.push('  Nobody to train (every captive fully trained or marked do not train).');
  const now = queueThisWeek(s, work), last = q.length ? w.get(q[q.length - 1]!.id) : undefined;
  q.forEach((c, i) => out.push(`  ${i + 1}. ${c.name} ${starText(unitStar(c))} worth ${captivePrice(c)}g · Obedience ${round1(c.obedience ?? 0)}/${round1(trainNeed(c))} WP${(now.get(c.id) ?? 0) > 1e-9 ? ` (+${round1(now.get(c.id)!)} this week)` : ''} · ${weeksWords(w.get(c.id))} · ${MARK_WORDS[markOf(c)]}${aimed.has(c.id) ? ' · for a side quest' : first.has(c.id) ? ' · put first' : ''}`));
  if (q.length && last != null) out.push(`  The whole queue is trained in about ${last} week${last === 1 ? '' : 's'}.`);
  const done = (s.roster.pens ?? []).filter(c => fullyTrained(c));
  if (done.length) out.push(`  Fully trained: ${done.map(c => `${c.name} ${starText(unitStar(c))} (${captivePrice(c)}g, ${MARK_WORDS[markOf(c)]})`).join(', ')}.`);
  const off = notTraining(s);
  if (off.length) out.push(`  Not training: ${off.map(({ c, why }) => `${c.name} ${starText(unitStar(c))} (${why})`).join(', ')}.`);
  return out;
}

/** The side quests screen's lines for the Hall (both UIs; the CLI prints them). */
export function brokerLines(s: GameState): string[] {
  if (!s.base.buildings[BROKER]) return [];
  const out = [`${BROKER}: ${brokerPlaces(s)} side quest place${brokerPlaces(s) === 1 ? '' : 's'}${runs(s, BROKER_SECOND) ? '' : ' (the tier-2 Second Request adds one)'} · asks up to ${starText(askCap(s))} at T${brokerTier(s)} · pays the captive's price x${P.broker.mult} (x${P.broker.harderMult} when it asks a trait too) + ${brokerBonus(s)} gold · stands ${P.contracts.weeks} weeks · a reroll ${P.contracts.reroll} gold`];
  if (!pensOpen(s)) out.push('  No side quests: captive buyers come once the pens (the Prison) stand.');
  else if (!brokerOpen(s)) out.push(`  The ${BROKER} is dark (its Prestige is short): no new side quests.`);
  for (const { r, n } of openRequests(s)) {
    const fit = requestMatches(s, r), near = requestNear(s, r), aim = aimedAt(s, r);
    out.push(`  ${n}. ${r.dealt === s.week ? 'NEW ' : ''}${r.harder ? '[harder] ' : ''}${r.client}: a fully trained captive with ${requestAskText(r)} · pays ${requestPayWords(r)} · ${requestWeeksLeft(s, r)} week${requestWeeksLeft(s, r) === 1 ? '' : 's'} left (through week ${r.until})`,
      `     ${fit.length ? `Fills it now: ${fit.map(c => `${c.name} (${requestPay(r, c).total} gold)`).join(', ')}.` : aim ? `Training ${aim.name} for it: ${weeksWords(weeksFirst(s, aim))}.` : near.length ? `Fits it once trained: ${near.map(c => `${c.name} (${firstWords(weeksFirst(s, c))})`).join(', ')}.` : 'No captive in the pens fits it.'}`,
      ...(r.faction ? [`       FACTION ${dealFactionName(r.faction)} · ${broughtBy(r.faction)} · free favour when filled: ${favourWords(r.faction)}`] : [])); // D-1103 point 1180
  }
  return out;
}
