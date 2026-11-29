// engine/contracts/broker: the Broker's Hall, the captive requests' War Room (D-1094 points 25 to 35, D-1096 points 19, 22, 53, D-1097
// point 14; design/captives.md section 4). A copy of the quest board (quest/board.ts) with three differences: a request stands several
// weeks, a reroll costs gold, and the asked level L follows the player's slider (P.broker.minLevel up to the highest merc level).
// - The board: two requests at the start; the Hall's ladder (Medium Requests T1, a request more at T2, Hard Requests T3, Nightmare Requests
//   T4) changes the mix as the War Room's does (brokerDiffs). Captive requests are dealt only while the pens stand.
// - A request (easy one skill at L; medium + a second at about 2/3 L; hard + one trait; nightmare + a third skill: L, L, 2/3 L) asks a
//   captive holding each skill at its level. Never Intimidation (D-1096 point 22). Easy and medium ask skills a captive in the pens holds
//   (Nature and Athletics always); hard and nightmare any skill. Hard's trait is drawn from a captive in the pens, nightmare's freely.
// - Its budget = the ask's training XP (Obedience to L and each asked skill, 1 gold an XP) x the difficulty's multiplier x (1 + the Hall's
//   Effectiveness). It pays the captive's full price plus the bonus: the asked part at the budget, the rest of the captive at its price.
//   The budget is paid its difficulty's gold share in gold, the rest as loot (D-1100), stamped when dealt (D-1097 point 14; the preload rule); the rest of the captive's price is
//   gold at the sale (Claude's). It stands its training weeks at its row x P.broker.leeway, rounded up.
// - Reroll: P.broker.reroll gold, a new request in its place next week (D-1094 point 36b). Reward targeting (tier 2): the ticked loot rows
//   lean the requests' loot, as the War Room's lean does (D-1099 point 6).
// - The one relic request (relics.md section 6; D-1096 points 15, 17, 18, 36, 49, 53): set by its "looking for" menu (the Type, the
//   difficulty its Hall's ladder has unlocked, the asked Value star), dealt while the Forge stands; it stands until filled; a menu change
//   brings a new one next week, free. It pays the relic's whole price x P.broker.relicMult x (1 + the Hall's Effectiveness).
// Choice ids (the 'contracts' screen, the one requests screen, D-1096 point 19): hf<n>u<captive id number> fill request n, hr<n> reroll,
// hl<L> set the slider, ht<kind> tick a reward lean; the relic request: hy<relic id number> fill it, hyt<n> its Type, hyd<difficulty>,
// hys<star> its Value star. Draws from s.rng only when it deals (the week's own stream, week/dealWeek).

import { P } from '../params';
import { ALL_SKILLS, COMMON_SKILLS, GENDERS, QUALITY_VALUES, RELIC_TRAITS, RELIC_TYPES, raceWord, type QualityGroup, type SkillName } from '../data';
import type { BrokerAsk, BrokerRequest, BrokerState, CaptiveRequest, Choice, ContractsCommand, GameEvent, GameState, Material, Merc, Relic, RelicAsk, RelicMenu, RelicRequest, RequestDifficulty } from '../types';
import { chance, pick, shuffle } from '../rng';
import { err, idNum, newId, tally } from '../util';
import { activeNodes, buildingEff, slotName } from '../base';
import { TARGET_KINDS } from '../quest/board';
import { OBEDIENCE, baseLevel, captivePrice, forgeOpen, goneCard, forgeUpgradeShare, forgedValue, isLocked, typePicks, lessonWeeksAt, pensOpen, pickRace, skillXpTo, thingPrice, valueRow, valueStar } from '../roster';
import { starText } from '../text';
import { difficultyOdds, dropWords, goldChance, grantDrops, loot } from '../loot';
import { goldShare } from '../loot/table';
import { clientOf } from './index';

export const BROKER = "Broker's Hall";
export const BROKER_MEDIUM = 'special:Medium Requests';
export const BROKER_TARGET = 'special:Reward targeting';
export const BROKER_HARD = 'special:Hard Requests';
export const BROKER_NIGHTMARE = 'special:Nightmare Requests';
const runs = (s: GameState, id: string): boolean => { const b = s.base.buildings[BROKER]; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };

// ------------------------------------------------------------ reads

/** The Hall stands lit. */
export const brokerOpen = (s: GameState): boolean => { const b = s.base.buildings[BROKER]; return !!b && b.eff > 0; };
export const newBroker = (): BrokerState => ({ level: P.broker.minLevel, requests: [], lean: [], taken: { captive: 0, relic: 0, gold: 0 } });
/** The open requests on the board, with their place number (the choice ids' n). */
export const openRequests = (s: GameState): { r: BrokerRequest; n: number }[] => (s.broker?.requests ?? []).flatMap((r, i) => (r.status === 'open' ? [{ r, n: i + 1 }] : []));
/** D-1094 point 26: the slider's top, the highest level among the mercs (never below P.broker.minLevel). */
export const sliderTop = (s: GameState): number => Math.max(P.broker.minLevel, ...s.roster.mercs.map(m => m.level));
/** The asked level new requests take: the slider, held to its range. */
export const askedLevel = (s: GameState): number => Math.max(P.broker.minLevel, Math.min(sliderTop(s), s.broker?.level ?? P.broker.minLevel));
/** The Hall's Effectiveness (0.5 = +50%): what raises every new request's budget. */
export const brokerEff = (s: GameState): number => buildingEff(s, BROKER);
/** Reward targeting runs (the Hall's tier-2 upgrade, D-1094 point 25). */
export const brokerTargeting = (s: GameState): boolean => runs(s, BROKER_TARGET);

/**
 * The board's difficulties, the War Room's ladder one place smaller (captives.md section 4; the mix Claude's): two easy at the start;
 * Medium Requests: easy, medium; from tier 2 three places (easy, medium, medium); Hard Requests: easy, medium, hard; Nightmare Requests:
 * easy, hard, nightmare. One easy place stays at every stage.
 */
export function brokerDiffs(s: GameState): RequestDifficulty[] {
  const tier = s.base.buildings[BROKER]?.tier ?? 0;
  const top: RequestDifficulty[] = runs(s, BROKER_HARD) ? (runs(s, BROKER_NIGHTMARE) ? ['hard', 'nightmare'] : ['medium', 'hard'])
    : runs(s, BROKER_MEDIUM) ? (tier >= 2 ? ['medium', 'medium'] : ['medium']) : [];
  const n = Math.max(tier >= 2 ? 3 : 2, top.length + 1);
  return [...Array<RequestDifficulty>(n - top.length).fill('easy'), ...top];
}

/** D-1094 point 28 (Claude's 2/3): the lower asked level, about 2/3 L, at least Lv 1. */
export const lowerLevel = (L: number): number => Math.max(1, Math.round(L * P.broker.secondSkill));
/** The asked levels by difficulty: easy [L]; medium and hard [L, 2/3 L]; nightmare [L, L, 2/3 L]. */
export const askLevels = (d: RequestDifficulty, L: number): number[] => (d === 'easy' ? [L] : d === 'nightmare' ? [L, L, lowerLevel(L)] : [L, lowerLevel(L)]);
/** The ask's training XP: Obedience to L and each asked skill from Lv 1 (D-1096 point 30), 1 gold an XP. */
export const askXpOf = (L: number, levels: readonly number[]): number => skillXpTo(L) + levels.reduce((a, l) => a + skillXpTo(l), 0);
/**
 * The ask's training weeks at its row (captives.md section 1): its lessons' weeks w(l) (Obedience to L and each asked skill above Lv 1), one
 * Trainer back to back below Lv 11, two side by side from Lv 11 (the second Trainer place, D-1096 point 43).
 */
export function askWeeks(L: number, levels: readonly number[]): number {
  const lessons = [L, ...levels].filter(l => l > 1).map(lessonWeeksAt);
  return lessons.reduce((a, w) => a + w, 0) / (L >= P.training.lessonWeeks.at ? 2 : 1);
}
/** D-1173: the route's factor on every request's budget, by the Hall's hardest open difficulty (P.broker.scale: Medium, Hard, Nightmare Requests). */
export const brokerScale = (s: GameState): number => (P.broker.scale ?? [])[runs(s, BROKER_NIGHTMARE) ? 2 : runs(s, BROKER_HARD) ? 1 : 0] ?? 1;
/** A difficulty's multiplier as it pays now: P.broker.mult x the route's factor (D-1173). */
export const requestMult = (s: GameState, d: RequestDifficulty): number => (P.broker.mult[d] ?? 1) * brokerScale(s);
/** D-1094 point 25: a request's budget in gold: the ask's XP x the difficulty's multiplier (D-1173: x the route's factor) x (1 + the Hall's Effectiveness). */
export const requestBudget = (s: GameState, d: RequestDifficulty, askXp: number): number => Math.round(askXp * requestMult(s, d) * (1 + buildingEff(s, BROKER)));

/** Does a captive hold a request's trait? */
const holdsTrait = (c: Merc, t: CaptiveRequest['trait']): boolean => !t || c.traits.some(x => x.name === t.value && (t.kind === 'trait' || x.kind === t.kind));
/** The captives in the pens that fill a request now: every asked skill at its level, the trait, not locked by the Warden (D-0859). */
export const requestMatches = (s: GameState, r: BrokerRequest): Merc[] =>
  (s.roster.pens ?? []).filter(c => !isLocked(s, c.id) && holdsTrait(c, r.trait) && r.asks.every(a => baseLevel(c, a.skill) >= a.level));
/** The captives that hold every asked skill and the trait but sit below a level: trained at the Pit, they fill it. */
export const requestNear = (s: GameState, r: BrokerRequest): Merc[] =>
  (s.roster.pens ?? []).filter(c => holdsTrait(c, r.trait) && r.asks.every(a => baseLevel(c, a.skill) > 0) && r.asks.some(a => baseLevel(c, a.skill) < a.level));
/** What a captive's sale to a request pays: the stamped budget (its gold and loot) and the rest of the captive at its price, in gold. */
export function requestPay(r: BrokerRequest, c: Merc): { gold: number; rest: number; total: number } {
  const rest = Math.max(0, captivePrice(c) - r.askXp);
  return { gold: r.pay.gold + rest, rest, total: r.budget + rest };
}
/** The pay in words: "420 gold + Raise Cooking 2★ + its worth over the ask in gold". */
export const requestPayWords = (r: BrokerRequest): string => [`${r.pay.gold} gold`, ...r.pay.drops.map(dropWords)].join(' + ');
/** The weeks a request has left (this week counted). */
export const requestWeeksLeft = (s: GameState, r: BrokerRequest): number => Math.max(0, r.until - s.week + 1);
/** The ask in words: "Nature 6, Cooking 4, a wolfkin". */
export const requestAskText = (r: BrokerRequest): string => [...r.asks.map(a => `${a.skill} ${a.level}`), ...(r.trait ? [traitWords(r.trait)] : [])].join(', ');
const traitWords = (t: NonNullable<CaptiveRequest['trait']>): string => (t.kind === 'gender' ? `a ${t.value}` : t.kind === 'race' ? `${/^[aeiou]/i.test(raceWord(t.value)) ? 'an' : 'a'} ${raceWord(t.value)}` : `one who is ${t.value}`);

/** What the open requests want of one captive (its card and the pens, both UIs): the request it fills, or what to train for one. */
export function captiveWants(s: GameState, c: Merc): string[] {
  return openRequests(s).flatMap(({ r, n }) => {
    if (requestMatches(s, r).some(x => x.id === c.id)) return [`fills request ${n} (${r.client}, ${requestPay(r, c).total} gold)`];
    if (!requestNear(s, r).some(x => x.id === c.id)) return [];
    const short = r.asks.filter(a => baseLevel(c, a.skill) < a.level).map(a => `${a.skill} ${baseLevel(c, a.skill)} → ${a.level}`);
    const ob = baseLevel(c, OBEDIENCE) < r.level ? [`Obedience ${baseLevel(c, OBEDIENCE)} → ${r.level}`] : [];
    return [`train ${[...ob, ...short].join(', ')} by week ${r.until} for request ${n} (${r.budget} gold and more)`];
  });
}

// ------------------------------------------------------------ dealing

/** The skills a difficulty may ask (D-1094 point 28): easy and medium a pens captive's (Nature, Athletics always), hard and nightmare any; never Intimidation. */
function askable(s: GameState, d: RequestDifficulty): SkillName[] {
  const all = ALL_SKILLS.filter(k => k !== 'Intimidation');
  if (d === 'hard' || d === 'nightmare') return [...all];
  const held = new Set<SkillName>(COMMON_SKILLS);
  for (const c of s.roster.pens ?? []) for (const k of Object.keys(c.skills) as SkillName[]) held.add(k);
  return all.filter(k => held.has(k));
}
/** Hard's trait from a captive in the pens (not a background or a style), nightmare's freely (Claude's: a race or a gender); null below hard. */
function dealTrait(s: GameState, d: RequestDifficulty): CaptiveRequest['trait'] {
  if (d !== 'hard' && d !== 'nightmare') return null;
  const pens = (s.roster.pens ?? []).filter(c => c.traits.some(t => t.kind !== 'background' && t.kind !== 'style'));
  if (d === 'hard' && pens.length) {
    const t = pick(s.rng, pick(s.rng, pens).traits.filter(x => x.kind !== 'background' && x.kind !== 'style'));
    return { kind: t.kind === 'gender' || t.kind === 'race' ? t.kind : 'trait', value: t.name };
  }
  return chance(s.rng, 0.5) ? { kind: 'gender', value: pick(s.rng, GENDERS) } : { kind: 'race', value: pickRace(s.rng) };
}

/** One captive request at the slider's level (its budget, weeks and pay stamped now). */
export function dealRequest(s: GameState, d: RequestDifficulty): CaptiveRequest {
  const L = askedLevel(s), levels = askLevels(d, L), skills = shuffle(s.rng, askable(s, d)).slice(0, levels.length);
  const asks: BrokerAsk[] = skills.map((skill, i) => ({ skill, level: levels[i]! }));
  const trait = dealTrait(s, d), askXp = askXpOf(L, asks.map(a => a.level)), budget = requestBudget(s, d, askXp);
  const weeks = askWeeks(L, asks.map(a => a.level)), until = s.week + Math.max(1, Math.ceil(weeks * P.broker.leeway - 1e-9)) - 1;
  const half = Math.round(budget * goldShare(d)), odds = difficultyOdds(d); // D-1100: its difficulty's gold share, the rest loot
  const pull = loot(s, budget - half, { odds, gold: goldChance(d), level: L, from: 'contract', lean: brokerTargeting(s) ? s.broker?.lean ?? [] : [] });
  const id = newId(s, 'br'), client = clientOf(s, id);
  const r: CaptiveRequest = { id, kind: 'captive', status: 'open', difficulty: d, level: L, asks, trait, askXp, budget, weeks, until, pay: { gold: half + pull.gold, drops: pull.drops }, client, text: '' };
  r.text = `${client} wants a captive with ${requestAskText(r)} by week ${until}: ${requestPayWords(r)}, and its worth over the ask in gold.`;
  return r;
}

/**
 * Week start (week/dealWeek, after the Contracts Office board): the requests filled, rerolled or out of weeks go; each place of the
 * ladder with no standing request of its difficulty gets a new one. Nothing is dealt while the Hall is dark or the pens are not standing.
 */
export function dealBroker(s: GameState, ev: GameEvent[]): void {
  if (!s.base.buildings[BROKER]) return;
  const b = (s.broker ??= newBroker());
  b.taken = { captive: 0, relic: 0, gold: 0 };
  b.requests = b.requests.filter(r => r.status === 'open' && r.until >= s.week);
  dealRelicRequest(s, ev);
  if (!brokerOpen(s) || !pensOpen(s)) return;
  const want = brokerDiffs(s), kept = [...b.requests], fresh: BrokerRequest[] = [];
  for (const d of want) {
    const i = kept.findIndex(r => r.difficulty === d);
    if (i >= 0) kept.splice(i, 1); else fresh.push(dealRequest(s, d));
  }
  b.requests.push(...fresh);
  if (fresh.length) ev.push({ t: 'info', text: `The ${BROKER}: ${fresh.length} new request${fresh.length === 1 ? '' : 's'} (${b.requests.length} on the board).` });
}

// ------------------------------------------------------------ the relic request (relics.md section 6)

/** The Hall deals its relic request: lit, and the Forge stands (captives.md section 4: it deals only the kinds whose buildings stand). */
export const relicOpen = (s: GameState): boolean => brokerOpen(s) && forgeOpen(s);
/** The "looking for" menu as it stands (Claude's start: the first Type, easy, Value 1★). */
export const relicMenuOf = (s: GameState): RelicMenu => s.broker?.menu ?? { type: RELIC_TYPES[0]!, difficulty: 'easy', star: 1 };
/** D-1096 point 18: the difficulties the menu offers: easy, and those the Hall's ladder has unlocked (as the War Room's). */
export const relicDiffs = (s: GameState): RequestDifficulty[] =>
  ['easy', ...(runs(s, BROKER_MEDIUM) ? ['medium' as const] : []), ...(runs(s, BROKER_HARD) ? ['hard' as const] : []), ...(runs(s, BROKER_NIGHTMARE) ? ['nightmare' as const] : [])];
/** The key table's tier row a Value star sits on (1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21): the level its loot's Unknowns are made at. */
const starRowLevel = (star: number): number => 1 + 5 * (Math.max(1, Math.min(5, star)) - 1);
/** The least price that fills a request at a Value star: the 1★ base price + the Value row's value (relics.md section 5). */
export const relicRowPrice = (star: number): number => thingPrice({ star: 1, value: valueRow(star) });
/** The multiplier a new request takes: P.broker.relicMult[difficulty] x (1 + the Hall's Effectiveness, Claude's). */
export const relicMultOf = (s: GameState, d: RequestDifficulty): number => (P.broker.relicMult[d] ?? 1) * (1 + buildingEff(s, BROKER));

const holdsAsk = (x: Pick<Relic, 'qualities' | 'traits'>, r: Pick<RelicRequest, 'qualities' | 'trait'>): boolean =>
  r.qualities.every(a => x.qualities.some(q => q.group === a.group && q.value === a.value)) && (!r.trait || x.traits.includes(r.trait as Relic['traits'][number]));
/** The relics that fill the request: its Type, Value at the star or more, every asked quality (any stars) and the trait. */
export const relicMatches = (s: GameState, r: RelicRequest): Relic[] =>
  s.roster.relics.filter(x => x.type === r.type && valueStar(x.value) >= r.star && holdsAsk(x, r));
/** The held Materials that would fill it once forged as its Type (its Value after the Type pick's cut; none on a Type lean, D-1172). */
export const relicNear = (s: GameState, r: RelicRequest): Material[] =>
  s.roster.materials.filter(g => valueStar(forgedValue(g.value, typePicks(g, r.type), forgeUpgradeShare(s))) >= r.star && holdsAsk(g, r));
/** What a relic's sale to the request pays: the stamped budget (its gold and loot) and its price over the row at the same multiplier, in gold. */
export function relicPay(r: RelicRequest, x: Relic): { gold: number; extra: number; total: number } {
  const extra = Math.max(0, Math.round((thingPrice(x) - r.rowPrice) * r.mult));
  return { gold: r.pay.gold + extra, extra, total: r.budget + extra };
}
/** The pay in words: "160 gold + a 2★ recruit Unknown". */
export const relicPayWords = (r: RelicRequest): string => [`${r.pay.gold} gold`, ...r.pay.drops.map(dropWords)].join(' + ');
/** The ask in words: "a Tool of Value 3★ or more, with Style: Tribal, Sturdy". */
export const relicAskText = (r: Pick<RelicRequest, 'type' | 'star' | 'qualities' | 'trait'>): string =>
  `a ${r.type} of Value ${starText(r.star)} or more${r.qualities.length || r.trait ? `, with ${[...r.qualities.map(q => `${q.group}: ${q.value}`), ...(r.trait ? [r.trait] : [])].join(', ')}` : ''}`;

/** A quality drawn from the relics and Materials held (Claude's: medium's and hard's, so the ask is fillable), else freely. */
function heldQuality(s: GameState, not: readonly RelicAsk[]): RelicAsk {
  const free = (q: RelicAsk): boolean => !not.some(a => a.group === q.group && a.value === q.value);
  const held = [...s.roster.relics, ...s.roster.materials].flatMap(x => x.qualities.map(q => ({ group: q.group, value: q.value }))).filter(free);
  return held.length ? pick(s.rng, held) : freeQuality(s, not);
}
/** A quality drawn freely (nightmare's second, so a Material with it is hunted, Claude's). */
function freeQuality(s: GameState, not: readonly RelicAsk[]): RelicAsk {
  const group = pick(s.rng, ['Element', 'Style', 'Attribute', 'Skill'] as QualityGroup[]);
  const pool = QUALITY_VALUES[group].filter(v => !not.some(a => a.group === group && a.value === v));
  return { group, value: pick(s.rng, pool.length ? pool : QUALITY_VALUES[group]) };
}

/** One relic request at the menu (its pay stamped now): easy the Type at the Value star; medium + a quality; hard + a trait; nightmare + a second quality. */
export function newRelicRequest(s: GameState, m: RelicMenu): RelicRequest {
  const d = m.difficulty, qualities: RelicAsk[] = [];
  if (d !== 'easy') qualities.push(heldQuality(s, qualities));
  let trait: string | null = null;
  if (d === 'hard' || d === 'nightmare') { // Claude's: hard's trait drawn from a relic or Material held, else freely
    const held = [...new Set([...s.roster.relics, ...s.roster.materials].flatMap(x => x.traits))];
    trait = held.length ? pick(s.rng, held) : pick(s.rng, RELIC_TRAITS);
  }
  if (d === 'nightmare') qualities.push(freeQuality(s, qualities));
  const rowPrice = relicRowPrice(m.star), mult = relicMultOf(s, d), budget = Math.round(rowPrice * mult);
  const half = Math.round(budget * goldShare(d)), odds = difficultyOdds(d); // D-1100: its difficulty's gold share, the rest loot
  const pull = loot(s, budget - half, { odds, gold: goldChance(d), level: starRowLevel(m.star), from: 'contract', lean: brokerTargeting(s) ? s.broker?.lean ?? [] : [] });
  const id = newId(s, 'bq'), client = clientOf(s, id);
  const r: RelicRequest = { id, status: 'open', week: s.week, type: m.type, difficulty: d, star: m.star, qualities, trait, rowPrice, mult, budget, pay: { gold: half + pull.gold, drops: pull.drops }, client, text: '' };
  r.text = `${client} wants ${relicAskText(r)}: ${relicPayWords(r)}, and its worth over the ask x${Math.round(mult * 100) / 100} in gold.`;
  return r;
}
const sameMenu = (r: RelicRequest, m: RelicMenu): boolean => r.type === m.type && r.difficulty === m.difficulty && r.star === m.star;

/** Week start (dealBroker): the relic request stands until filled; a filled one, or one whose menu changed, is replaced (no fee, Claude's). */
function dealRelicRequest(s: GameState, ev: GameEvent[]): void {
  const b = s.broker!, m = relicMenuOf(s);
  if (b.relic && b.relic.status === 'open' && sameMenu(b.relic, m)) return;
  b.relic = null;
  if (!relicOpen(s)) return;
  if (!relicDiffs(s).includes(m.difficulty)) return; // a difficulty switched off since (its upgrade dark): wait for the menu
  b.relic = newRelicRequest(s, m);
  ev.push({ t: 'info', text: `The ${BROKER}: a new relic request: ${b.relic.text}` });
}

/** The relic request's choices on the requests screen: fill it with each matching relic, and the menu. */
function relicChoices(s: GameState): Choice[] {
  const out: Choice[] = [], r = s.broker?.relic, m = relicMenuOf(s);
  if (!forgeOpen(s)) return out;
  if (r?.status === 'open') for (const x of relicMatches(s, r)) {
    const p = relicPay(r, x), where = x.slot ? slotName(s, x.slot) : null;
    out.push({
      id: `hy${idNum(x.id)}`, group: 'broker', cmd: { t: 'relicFill', relic: x.id },
      label: `Sell ${x.name} (${x.type}, Value ${starText(valueStar(x.value))}) to ${r.client} for ${relicPayWords(r)} + ${p.extra} gold for its worth over the ask (${p.total} in all), for good${where ? `; it leaves ${where}` : ''}`,
      preview: { gold: p.gold, extra: p.extra, total: p.total, relic: x.id, budget: r.budget, placedIn: where },
    });
  }
  const note = ' (a new request comes next week)';
  RELIC_TYPES.forEach((type, i) => { if (type !== m.type) out.push({ id: `hyt${i + 1}`, group: 'broker', cmd: { t: 'relicMenu', type }, label: `Look for a ${type} relic${note}`, preview: { type } }); });
  for (const d of relicDiffs(s)) if (d !== m.difficulty) out.push({ id: `hyd${d}`, group: 'broker', cmd: { t: 'relicMenu', difficulty: d }, label: `Ask a ${d} relic request (pays x${P.broker.relicMult[d]})${note}`, preview: { difficulty: d } });
  for (let st = 1; st <= P.relic.valueRows.length; st++) if (st !== m.star) {
    const pay = Math.round(relicRowPrice(st) * relicMultOf(s, m.difficulty));
    out.push({ id: `hys${st}`, group: 'broker', cmd: { t: 'relicMenu', star: st }, label: `Ask for a relic of Value ${starText(st)} or more (pays at least ${pay} gold)${note}`, preview: { star: st, pay } });
  }
  return out;
}

/** The relic request's lines for the requests screen (both UIs; the CLI prints them). */
export function relicLines(s: GameState): string[] {
  if (!s.base.buildings[BROKER]) return [];
  const m = relicMenuOf(s), r = s.broker?.relic;
  const out = [`Relic request (one at a time; it stands until filled): looking for a ${m.type}, ${m.difficulty}, Value ${starText(m.star)} or more · pays the relic's whole price x${P.broker.relicMult[m.difficulty]} x (1 + the Hall's ${Math.round(buildingEff(s, BROKER) * 100)}%) · difficulties open: ${relicDiffs(s).join(', ')}`];
  if (!forgeOpen(s)) { out.push('  No relic request: relic buyers come once the Forge stands.'); return out; }
  if (!r || r.status !== 'open') { out.push(brokerOpen(s) ? '  A new relic request comes next week (the menu changed or the last one was filled).' : `  The ${BROKER} is dark: no new relic request.`); return out; }
  const fill = relicMatches(s, r), near = relicNear(s, r);
  out.push(`  [${r.difficulty}, Value ${starText(r.star)}] ${r.client}: ${relicAskText(r)} · pays ${relicPayWords(r)} (the ask ${r.budget} gold) + the relic's worth over ${r.rowPrice} gold x${Math.round(r.mult * 100) / 100}${sameMenu(r, m) ? '' : ' · the menu changed: replaced next week'}`,
    `     ${fill.length ? `Fills it: ${fill.map(x => x.name).join(', ')}.` : near.length ? `Forge a ${r.type} from ${near.map(g => g.name).join(', ')} to fill it.` : 'No relic or Material here fills it yet.'}`);
  return out;
}

// ------------------------------------------------------------ choices and commands

/** The Hall's choices on the requests screen ('contracts'). */
export function brokerChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'contracts' || !s.base.buildings[BROKER]) return [];
  const out: Choice[] = [], b = s.broker ?? newBroker();
  for (const { r, n } of openRequests(s)) {
    for (const c of requestMatches(s, r)) {
      const p = requestPay(r, c);
      out.push({
        id: `hf${n}u${idNum(c.id)}`, group: 'broker', cmd: { t: 'brokerFill', request: r.id, unit: c.id },
        label: `Sell ${c.name} to ${r.client} (request ${n}: ${requestAskText(r)}) for ${requestPayWords(r)} + ${p.rest} gold for the rest of the captive (${p.total} in all), for good`,
        preview: { gold: p.gold, rest: p.rest, total: p.total, unit: c.id, budget: r.budget },
      });
    }
    if (s.gold >= P.broker.reroll) out.push({ id: `hr${n}`, group: 'broker', cmd: { t: 'brokerReroll', request: r.id }, label: `Reroll request ${n} for ${P.broker.reroll} gold (a new ${r.difficulty} request comes next week)`, preview: { gold: P.broker.reroll } });
  }
  for (let L = P.broker.minLevel; L <= sliderTop(s); L++) {
    if (L === askedLevel(s)) continue;
    const easy = askXpOf(L, askLevels('easy', L)), budget = requestBudget(s, 'easy', easy);
    out.push({ id: `hl${L}`, group: 'broker', cmd: { t: 'brokerLevel', level: L }, label: `Ask for Lv ${L} captives in new requests (an easy one pays about ${budget} gold and the captive's worth)`, preview: { level: L, budget } });
  }
  if (brokerTargeting(s)) for (const k of TARGET_KINDS) out.push({ id: `ht${k}`, group: 'broker', cmd: { t: 'brokerLean', kind: k }, label: `${b.lean.includes(k) ? 'Stop leaning' : 'Lean'} new requests' loot toward ${k}`, preview: { on: !b.lean.includes(k) } });
  return [...out, ...relicChoices(s)];
}

/** Apply a Broker's Hall command (already checked against choices()). */
export function applyBrokerCommand(s: GameState, cmd: Extract<ContractsCommand, { t: 'brokerFill' | 'brokerReroll' | 'brokerLevel' | 'brokerLean' | 'relicMenu' | 'relicFill' }>, ev: GameEvent[]): void {
  const b = (s.broker ??= newBroker());
  if (cmd.t === 'relicMenu') {
    const m = { ...relicMenuOf(s), ...(cmd.type ? { type: cmd.type } : {}), ...(cmd.difficulty ? { difficulty: cmd.difficulty } : {}), ...(cmd.star ? { star: cmd.star } : {}) };
    b.menu = m;
    ev.push({ t: 'info', text: `The ${BROKER} looks for a ${m.type}, ${m.difficulty}, Value ${starText(m.star)} or more: a new relic request comes next week.` });
    return;
  }
  if (cmd.t === 'relicFill') {
    const r = b.relic, x = s.roster.relics.find(y => y.id === cmd.relic);
    if (!r || r.status !== 'open' || !x || !relicMatches(s, r).some(y => y.id === x.id)) return err(ev, 'That relic does not fill the relic request.');
    const p = relicPay(r, x);
    s.roster.relics = s.roster.relics.filter(y => y.id !== x.id); // for good; a placed relic leaves its slot with it (Relic.slot is the only record)
    if (s.roster.draft?.relic === x.id) s.roster.draft = null;
    const gold = p.gold + grantDrops(s, r.pay.drops, ev);
    s.gold += gold;
    r.status = 'done';
    r.result = `Sold ${x.name} to ${r.client} (${relicAskText(r)}) for ${relicPayWords(r)} + ${p.extra} gold.`;
    b.taken.relic = (b.taken.relic ?? 0) + 1; b.taken.gold += gold;
    tally(s, 'contract');
    ev.push({ t: 'contract', offer: r.id, kind: 'relic', gold, text: `${r.result} (gold ${s.gold})` });
    return;
  }
  if (cmd.t === 'brokerLevel') { b.level = cmd.level; ev.push({ t: 'info', text: `The ${BROKER} asks for Lv ${cmd.level} in its new requests.` }); return; }
  if (cmd.t === 'brokerLean') { b.lean = b.lean.includes(cmd.kind) ? b.lean.filter(k => k !== cmd.kind) : [...b.lean, cmd.kind]; ev.push({ t: 'info', text: `The ${BROKER}'s new requests lean toward: ${b.lean.join(', ') || 'nothing'}.` }); return; }
  const r = b.requests.find(x => x.id === cmd.request);
  if (!r || r.status !== 'open') return err(ev, 'No such open request.');
  if (cmd.t === 'brokerReroll') {
    if (s.gold < P.broker.reroll) return err(ev, `A reroll costs ${P.broker.reroll} gold.`);
    s.gold -= P.broker.reroll;
    r.status = 'rerolled';
    ev.push({ t: 'info', text: `${r.client}'s request is let go for ${P.broker.reroll} gold: a new one comes next week.` });
    return;
  }
  const c = (s.roster.pens ?? []).find(x => x.id === cmd.unit);
  if (!c || !requestMatches(s, r).some(x => x.id === c.id)) return err(ev, 'That captive does not fill the request.');
  const p = requestPay(r, c);
  s.roster.fallen.push(goneCard(s, c, 'sold')); // D-1121: a captive sold keeps its card
  s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
  s.base.lessons = (s.base.lessons ?? []).filter(l => l.student !== c.id);
  const gold = p.gold + grantDrops(s, r.pay.drops, ev);
  s.gold += gold;
  r.status = 'done';
  r.result = `Sold ${c.name} to ${r.client} (${requestAskText(r)}) for ${requestPayWords(r)} + ${p.rest} gold.`;
  b.taken.captive++; b.taken.gold += gold;
  tally(s, 'contract');
  ev.push({ t: 'contract', offer: r.id, kind: 'captive', gold, unit: c.id, text: `${r.result} (gold ${s.gold})` });
}

/** The requests screen's lines for the Hall (both UIs; the CLI prints them). */
export function brokerLines(s: GameState): string[] {
  if (!s.base.buildings[BROKER]) return [];
  return [...captiveLines(s), ...relicLines(s)];
}
function captiveLines(s: GameState): string[] {
  const out = [`${BROKER}: asked level Lv ${askedLevel(s)} (slider Lv ${P.broker.minLevel} to ${sliderTop(s)}: your best merc's level) · the Hall's Effectiveness +${Math.round(buildingEff(s, BROKER) * 100)}% raises every new budget${brokerTargeting(s) ? ` · loot leans: ${s.broker?.lean.join(', ') || 'none'}` : ''} · a reroll costs ${P.broker.reroll} gold`];
  if (!pensOpen(s)) out.push('  No requests: captive buyers come once the pens (the Prison) stand.');
  else if (!brokerOpen(s)) out.push(`  The ${BROKER} is dark (its Prestige is short): no new requests.`);
  for (const { r, n } of openRequests(s)) {
    const fill = requestMatches(s, r), near = requestNear(s, r);
    out.push(`  ${n}. [${r.difficulty}, Lv ${r.level}] ${r.client}: ${requestAskText(r)} · pays ${requestPayWords(r)} (the ask ${r.budget} gold at x${Math.round(requestMult(s, r.difficulty) * 100) / 100}) + the captive's worth over the ask · ${requestWeeksLeft(s, r)} week${requestWeeksLeft(s, r) === 1 ? '' : 's'} left (through week ${r.until}; about ${Math.round(r.weeks * 10) / 10} weeks of training)`,
      `     ${fill.length ? `Fills it: ${fill.map(c => c.name).join(', ')}.` : near.length ? `Train toward it at the Training Pit: ${near.map(c => c.name).join(', ')}.` : 'No captive here holds every asked skill yet.'}`);
  }
  return out;
}

