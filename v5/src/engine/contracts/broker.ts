// engine/contracts/broker: the Broker's Hall, the captive requests' War Room (D-1094 points 25 to 35, D-1096 points 19, 22, 53, D-1097
// point 14; design/captives.md section 4). A copy of the quest board (quest/board.ts) with three differences: a request stands several
// weeks, a reroll costs gold, and the asked level L follows the player's slider (P.broker.minLevel up to the highest merc level).
// - The board: two requests at the start; the Hall's ladder (Medium Requests T1, a request more at T2, Hard Requests T3, Nightmare Requests
//   T4) changes the mix as the War Room's does (brokerDiffs). Captive requests are dealt only while the pens stand.
// - A request (easy one skill at L; medium + a second at about 2/3 L; hard + one trait; nightmare + a third skill: L, L, 2/3 L) asks a
//   captive holding each skill at its level and, every request, Obedience at L (D-1244: Obedience caps no skill, it is the requests' ask).
//   Never Intimidation (D-1096 point 22). Easy and medium ask skills a captive in the pens holds
//   (Nature and Athletics always); hard and nightmare any skill. Hard's trait is drawn from a captive in the pens, nightmare's freely.
// - Its budget = the ask's training XP (Obedience to L and each asked skill, 1 gold an XP) x the difficulty's multiplier x (1 + the Hall's
//   Effectiveness). It pays the captive's full price plus the bonus: the asked part at the budget, the rest of the captive at its price.
//   The budget is paid its difficulty's gold share in gold, the rest as loot (D-1100), stamped when dealt (D-1097 point 14; the preload rule); the rest of the captive's price is
//   gold at the sale (Claude's). It stands its training weeks at its row x P.broker.leeway, rounded up.
// - Reroll: P.broker.reroll gold, a new request in its place next week (D-1094 point 36b). Reward targeting (tier 2): the ticked loot rows
//   lean the requests' loot, as the War Room's lean does (D-1099 point 6).
// - D-1178 (D-1103 point 699): no relic request; the Hall deals captive requests only.
// Choice ids (the 'contracts' screen, the one requests screen, D-1096 point 19): hf<n>u<captive id number> fill request n, hr<n> reroll,
// hl<L> set the slider, ht<kind> tick a reward lean. Draws from s.rng only when it deals (the week's own stream, week/dealWeek).

import { P, rowPay } from '../params';
import { ALL_SKILLS, COMMON_SKILLS, GENDERS, raceWord, type SkillName } from '../data';
import type { BrokerAsk, BrokerRequest, BrokerState, CaptiveRequest, Choice, ContractsCommand, GameEvent, GameState, Merc, RequestDifficulty } from '../types';
import { chance, pick, shuffle } from '../rng';
import { err, hashPick, idNum, newId, tally, earnGold } from '../util';
import { activeNodes, buildingEff } from '../base';
import { TARGET_KINDS } from '../quest/board';
import { OBEDIENCE, baseLevel, captivePrice, goneCard, lessonWeeksAt, obedienceOf, pensOpen, pickRace, skillXpTo } from '../roster';
import { difficultyOdds, dropWords, goldChance, grantDrops, loot } from '../loot';
import { goldShare } from '../loot/table';
import { clientOf, sideClient } from './index';
import { broughtBy, dealFactionName, favourWords, payFavour, rollDeal, senderOf, stampDeal } from '../factions';

export const BROKER = "Broker's Hall";
export const BROKER_MEDIUM = 'special:Medium Requests';
export const BROKER_TARGET = 'special:Reward targeting';
export const BROKER_HARD = 'special:Hard Requests';
export const BROKER_NIGHTMARE = 'special:Nightmare Requests';
const runs = (s: GameState, id: string): boolean => { const b = s.base.buildings[BROKER]; return !!b && (activeNodes(s, b)[id] ?? 0) > 0; };

// ------------------------------------------------------------ reads

/** The Hall stands lit. */
export const brokerOpen = (s: GameState): boolean => { const b = s.base.buildings[BROKER]; return !!b && b.eff > 0; };
export const newBroker = (): BrokerState => ({ level: P.broker.minLevel, requests: [], lean: [], taken: { captive: 0, gold: 0 } });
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
 * Trainer back to back below T3, two side by side from T3's first level (the Pit's second Trainer place opens at T3, the ledger's "slot 2 at
 * T3"; D-1096 point 43 had it at Lv 11; D-1103 point 1271).
 */
export function askWeeks(L: number, levels: readonly number[]): number {
  const lessons = [L, ...levels].filter(l => l > 1).map(lessonWeeksAt);
  return lessons.reduce((a, w) => a + w, 0) / (L >= P.quest.tierStart[2]! ? 2 : 1);
}
/** D-1173: the route's factor on every request's budget, by the Hall's hardest open difficulty (P.broker.scale: Medium, Hard, Nightmare Requests). */
export const brokerScale = (s: GameState): number => (P.broker.scale ?? [])[runs(s, BROKER_NIGHTMARE) ? 2 : runs(s, BROKER_HARD) ? 1 : 0] ?? 1;
/** A difficulty's multiplier as it pays now: P.broker.mult x the route's factor (D-1173). */
export const requestMult = (s: GameState, d: RequestDifficulty): number => (P.broker.mult[d] ?? 1) * brokerScale(s);
/** D-1094 point 25: a request's budget in gold: the ask's XP x the difficulty's multiplier (D-1173: x the route's factor) x the Hall's pay factor
 *  at the asked level (D-1103 point 1014: rowPay, the row's Effectiveness target x the Hall's own over the tier steps; was x (1 + its Effectiveness)). */
export const requestBudget = (s: GameState, d: RequestDifficulty, askXp: number, level = askedLevel(s)): number => Math.round(askXp * requestMult(s, d) * rowPay(level, buildingEff(s, BROKER)));

/** Does a captive hold a request's trait? */
const holdsTrait = (c: Merc, t: CaptiveRequest['trait']): boolean => !t || c.traits.some(x => x.name === t.value && (t.kind === 'trait' || x.kind === t.kind));
/** D-1244 (D-1103 point 1056): what a captive still lacks for a request, in words ([] when it fills it): Obedience at the request's level
 *  (every captive request asks it: "just make every captive request require a certain level of obedience"), each asked skill at its level, the trait. */
export function requestShort(r: BrokerRequest, c: Merc): string[] {
  return [...(obedienceOf(c) < r.level ? [`Obedience ${obedienceOf(c)} → ${r.level}`] : []),
    ...r.asks.filter(a => baseLevel(c, a.skill) < a.level).map(a => `${a.skill} ${baseLevel(c, a.skill)} → ${a.level}`),
    ...(holdsTrait(c, r.trait) ? [] : [`not ${traitWords(r.trait!)}`])];
}
/** The captives in the pens that fill a request now: Obedience at its level (D-1244), every asked skill at its level, the trait. */
export const requestMatches = (s: GameState, r: BrokerRequest): Merc[] => (s.roster.pens ?? []).filter(c => !requestShort(r, c).length);
/** The captives that hold every asked skill and the trait but sit below a level (Obedience's included): trained at the Pit, they fill it. */
export const requestNear = (s: GameState, r: BrokerRequest): Merc[] =>
  (s.roster.pens ?? []).filter(c => holdsTrait(c, r.trait) && r.asks.every(a => baseLevel(c, a.skill) > 0) && requestShort(r, c).length > 0);
/** What a captive's sale to a request pays: the stamped budget (its gold and loot) and the rest of the captive at its price, in gold. */
export function requestPay(r: BrokerRequest, c: Merc): { gold: number; rest: number; total: number } {
  const rest = Math.max(0, captivePrice(c) - r.askXp);
  return { gold: r.pay.gold + rest, rest, total: r.budget + rest };
}
/** The pay in words: "420 gold + Raise Cooking 2★ + its worth over the ask in gold". */
export const requestPayWords = (r: BrokerRequest): string => [`${r.pay.gold} gold`, ...r.pay.drops.map(dropWords)].join(' + ');
/** The weeks a request has left (this week counted). */
export const requestWeeksLeft = (s: GameState, r: BrokerRequest): number => Math.max(0, r.until - s.week + 1);
/** The ask in words: "Obedience 6, Nature 6, Cooking 4, a wolfkin" (D-1244: every request asks Obedience at its level). */
export const requestAskText = (r: BrokerRequest): string => [`${OBEDIENCE} ${r.level}`, ...r.asks.map(a => `${a.skill} ${a.level}`), ...(r.trait ? [traitWords(r.trait)] : [])].join(', ');
const traitWords = (t: NonNullable<CaptiveRequest['trait']>): string => (t.kind === 'gender' ? `a ${t.value}` : t.kind === 'race' ? `${/^[aeiou]/i.test(raceWord(t.value)) ? 'an' : 'a'} ${raceWord(t.value)}` : `one who is ${t.value}`);

/** What the open requests want of one captive (its card and the pens, both UIs): the request it fills, or what to train for one. */
export function captiveWants(s: GameState, c: Merc): string[] {
  return openRequests(s).flatMap(({ r, n }) => {
    if (requestMatches(s, r).some(x => x.id === c.id)) return [`fills request ${n} (${r.client}, ${requestPay(r, c).total} gold)`];
    if (!requestNear(s, r).some(x => x.id === c.id)) return [];
    return [`train ${requestShort(r, c).join(', ')} by week ${r.until} for request ${n} (${r.budget} gold and more)`];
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
/** Hard's trait from a captive in the pens (not a background, a style or D-1212's Body type, a noun: "one who is Bear"), nightmare's freely (Claude's: a race or a gender); null below hard. */
const askTrait = (t: Merc['traits'][number]): boolean => t.kind !== 'background' && t.kind !== 'style' && t.kind !== 'build';
function dealTrait(s: GameState, d: RequestDifficulty): CaptiveRequest['trait'] {
  if (d !== 'hard' && d !== 'nightmare') return null;
  const pens = (s.roster.pens ?? []).filter(c => c.traits.some(askTrait));
  if (d === 'hard' && pens.length) {
    const t = pick(s.rng, pick(s.rng, pens).traits.filter(askTrait));
    return { kind: t.kind === 'gender' || t.kind === 'race' ? t.kind : 'trait', value: t.name };
  }
  return chance(s.rng, 0.5) ? { kind: 'gender', value: pick(s.rng, GENDERS) } : { kind: 'race', value: pickRace(s.rng) };
}

/** One captive request at the slider's level (its budget, weeks and pay stamped now). */
export function dealRequest(s: GameState, d: RequestDifficulty): CaptiveRequest {
  const L = askedLevel(s), levels = askLevels(d, L), skills = shuffle(s.rng, askable(s, d)).slice(0, levels.length);
  const asks: BrokerAsk[] = skills.map((skill, i) => ({ skill, level: levels[i]! }));
  const trait = dealTrait(s, d), askXp = askXpOf(L, asks.map(a => a.level)), budget = requestBudget(s, d, askXp, L);
  const weeks = askWeeks(L, asks.map(a => a.level)), span = Math.ceil(weeks * P.broker.leeway - 1e-9);
  const half = Math.round(budget * goldShare(d)), odds = difficultyOdds(d); // D-1100: its difficulty's gold share, the rest loot
  const pull = loot(s, budget - half, { odds, gold: goldChance(d), level: L, from: 'contract', lean: brokerTargeting(s) ? s.broker?.lean ?? [] : [] });
  const id = newId(s, 'br'), dealt = rollDeal(s, 'offer', P.factionDeals.offers), faction = dealt ? stampDeal(s, dealt, id, budget, false) : undefined, client = sideClient(s, faction, id, clientOf(s, id)); // D-1103 point 1180 (the designer: "contract and broker requests, once you unlock embassy should start appearing from factions. same free \"favour\" bonus as well")
  const until = s.week + Math.max(1, span + hashPick(`${s.seed}:${id}:weeks`, [-1, 0, 1])) - 1; // D-1103 point 1172 (the designer: "side quest expiration should be a random -1 0 +1 duration"), by hash
  const r: CaptiveRequest = { id, dealt: s.week, kind: 'captive', status: 'open', difficulty: d, level: L, asks, trait, askXp, budget, weeks, until, pay: { gold: half + pull.gold, drops: pull.drops }, client, text: '', ...(faction ? { faction } : {}) };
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
  b.taken = { captive: 0, gold: 0 };
  b.requests = b.requests.filter(r => r.status === 'open' && r.until >= s.week);
  if (!brokerOpen(s) || !pensOpen(s)) return;
  const want = brokerDiffs(s), kept = [...b.requests], fresh: BrokerRequest[] = [];
  for (const d of want) {
    const i = kept.findIndex(r => r.difficulty === d);
    if (i >= 0) kept.splice(i, 1); else fresh.push(dealRequest(s, d));
  }
  b.requests.push(...fresh);
  if (fresh.length) ev.push({ t: 'info', text: `The ${BROKER}: ${fresh.length} new request${fresh.length === 1 ? '' : 's'} (${b.requests.length} on the board).` });
}

// ------------------------------------------------------------ choices and commands

/** The Hall's choices on the requests screen ('contracts'). D-1103 point 1139: the quest board lists its requests as fetch quests, with
 *  the same fill and reroll choices (same ids); the asked-level slider and the loot leans stay on the requests screen. */
export function brokerChoices(s: GameState): Choice[] {
  const board = s.screen.name === 'board';
  if (s.phase !== 'plan' || (s.screen.name !== 'contracts' && !board) || !s.base.buildings[BROKER]) return [];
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
  if (board) return out;
  for (let L = P.broker.minLevel; L <= sliderTop(s); L++) {
    if (L === askedLevel(s)) continue;
    const easy = askXpOf(L, askLevels('easy', L)), budget = requestBudget(s, 'easy', easy, L);
    out.push({ id: `hl${L}`, group: 'broker', cmd: { t: 'brokerLevel', level: L }, label: `Ask for Lv ${L} captives in new requests (an easy one pays about ${budget} gold and the captive's worth)`, preview: { level: L, budget } });
  }
  if (brokerTargeting(s)) for (const k of TARGET_KINDS) out.push({ id: `ht${k}`, group: 'broker', cmd: { t: 'brokerLean', kind: k }, label: `${b.lean.includes(k) ? 'Stop leaning' : 'Lean'} new requests' loot toward ${k}`, preview: { on: !b.lean.includes(k) } });
  return out;
}

/** Apply a Broker's Hall command (already checked against choices()). */
export function applyBrokerCommand(s: GameState, cmd: Extract<ContractsCommand, { t: 'brokerFill' | 'brokerReroll' | 'brokerLevel' | 'brokerLean' }>, ev: GameEvent[]): void {
  const b = (s.broker ??= newBroker());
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
  if (!c) return err(ev, 'No such captive in the pens.');
  const miss = requestShort(r, c);
  if (miss.length) return err(ev, `${c.name} does not fill the request yet: ${miss.join(', ')}.`); // D-1244: Obedience at the request's level first
  const p = requestPay(r, c);
  s.roster.fallen.push(goneCard(s, c, 'sold')); // D-1121: a captive sold keeps its card
  s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
  s.base.lessons = (s.base.lessons ?? []).filter(l => l.student !== c.id);
  const gold = p.gold + grantDrops(s, r.pay.drops, ev);
  earnGold(s, gold);
  r.status = 'done';
  r.result = `Sold ${c.name} to ${r.client} (${requestAskText(r)}) for ${requestPayWords(r)} + ${p.rest} gold.`;
  b.taken.captive++; b.taken.gold += gold;
  tally(s, 'contract');
  const fav = payFavour(s, r.faction, `${r.client}'s captive request`); // D-1103 point 1180: a faction request's free favour, on the sale
  ev.push({ t: 'contract', offer: r.id, kind: 'captive', gold, unit: c.id, text: `${r.result}${fav ? ` ${fav}` : ''} (gold ${s.gold})` });
}

/** The requests screen's lines for the Hall (both UIs; the CLI prints them). */
export function brokerLines(s: GameState): string[] {
  if (!s.base.buildings[BROKER]) return [];
  return captiveLines(s);
}
function captiveLines(s: GameState): string[] {
  const out = [`${BROKER}: asked level Lv ${askedLevel(s)} (slider Lv ${P.broker.minLevel} to ${sliderTop(s)}: your best merc's level) · the Hall's Effectiveness +${Math.round(buildingEff(s, BROKER) * 100)}% raises every new budget${brokerTargeting(s) ? ` · loot leans: ${s.broker?.lean.join(', ') || 'none'}` : ''} · a reroll costs ${P.broker.reroll} gold`];
  if (!pensOpen(s)) out.push('  No requests: captive buyers come once the pens (the Prison) stand.');
  else if (!brokerOpen(s)) out.push(`  The ${BROKER} is dark (its Prestige is short): no new requests.`);
  for (const { r, n } of openRequests(s)) {
    const fill = requestMatches(s, r), near = requestNear(s, r);
    out.push(`  ${n}. ${r.dealt === s.week ? 'NEW ' : ''}[${r.difficulty}, Lv ${r.level}] ${r.client}: ${requestAskText(r)} · pays ${requestPayWords(r)} (the ask ${r.budget} gold at x${Math.round(requestMult(s, r.difficulty) * 100) / 100}) + the captive's worth over the ask · ${requestWeeksLeft(s, r)} week${requestWeeksLeft(s, r) === 1 ? '' : 's'} left (through week ${r.until}; about ${Math.round(r.weeks * 10) / 10} weeks of training)`,
      `     ${fill.length ? `Fills it: ${fill.map(c => c.name).join(', ')}.` : near.length ? `Train toward it at the Training Pit: ${near.map(c => c.name).join(', ')}.` : 'No captive here holds every asked skill yet.'}`,
      ...(r.faction ? [`       FACTION ${dealFactionName(r.faction)} · ${broughtBy(r.faction)} · free favour when filled: ${favourWords(r.faction)}`] : [])) // D-1103 point 1180;
  }
  return out;
}

