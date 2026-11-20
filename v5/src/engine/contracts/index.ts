// engine/contracts: the Contracts Office board (D-0405, D-0409; design/requests.md). Offers a week by the office's tier (D-0644,
// P.contracts.byTier: one Supply of tier-1 goods as built, more offers, dearer goods and the other kinds with each tier step), each a
// Supply, a Merc loan, a Relic buyer or a Captive buyer, dealt every week while the Office stands lit, with no Broker needed (D-0508; startNextWeek calls `dealBoard`).
//   Supply       deliver named home stock for gold above its value and below the Market's price. Delivered and paid on accept.
//   Merc loan    a merc whose BASE skill is at least the ask is away the whole week (its home Job idles); paid the fee and the
//                skill XP when the week resolves (`resolveContracts`, after the XP step). Cancel before End week gives the merc back.
//   Relic buyer  a relic of the asked Type at the star or better leaves for good for a fixed price. Paid on accept.
//   Captive buyer (D-0428) a captive from the pens with the asked BASE skill level (and the asked gender, race or trait, if any)
//                leaves for good for a fixed price above its floor. Paid on accept. Dealt only once the pens stand. It stays on the
//                board P.contracts.captiveWeeks weeks (D-0435), the rest of the board going each week, so a captive can be trained toward it.
// Terms are stamped when the offer is dealt: accepting or reloading never changes them. D-1019: every offer pays what it takes plus a
// surplus S from the peg (P.contracts.surplusWp at the board's threat level), scaled by the office's Effectiveness against the level's
// target (officePay); the Broker's work is paid as gold at the peg each week (brokerGold). Thrall loans, prisoner orders and
// competitions stay cut (D-0428). Choice ids: ca<n> accept a Supply, cl<n>m<merc> loan merc m, cr<n>r<relic> sell relic r,
// cc<n>u<captive id number> sell a captive to a Captive buyer (D-0428), cx<n> cancel a loan, cd<n> decline (n = the offer's place on the board).

import { P, workW } from '../params';
import { COMMON_SKILLS, GENDERS, GOODS, RELIC_TYPES, raceWord, type RelicType, type SkillName } from '../data';
import type { CaptiveOffer, Choice, ContractsCommand, ContractsState, GameEvent, GameState, LoanOffer, Merc, Offer, RelicOffer, SupplyOffer } from '../types';
import { chance, int, pick, weighted } from '../rng';
import { err, findMerc, hashPick, idNum, newId, round1, tally } from '../util';
import { activeNodes, activeTier, buildingEff, buildingOutput, goodValue, homeJobsOf, lessonsOf, ownGoods, resting, slotName, unlockedGoods } from '../base';
import { squadSize, worldLevel } from '../quest/board';
import { unitStar, isLocked, baseLevel, captiveFloorAt, captiveMatches, captivePrice, captiveMarketOpen, floorOf, gainSkillXp, holdsCond, lessonWeeks, pensOpen, pickRace, pitCap, pitOutput, unknownValue } from '../roster';
import { starText } from '../text';
import { OFFICE, loansOf, offerById } from './read';
import { difficultyRarity, dropWords, grantDrops, loot } from '../loot';

export { OFFICE, awayIds, isLoaned, loanedOut, loansOf, offerById } from './read';

export function newContracts(): ContractsState {
  return { week: 0, offers: [], taken: { supply: 0, loan: 0, relic: 0, captive: 0, gold: 0 }, closed: '' };
}

const CLIENTS = [
  'a caravan master', 'the village reeve', 'a guild factor', 'a travelling tinker', 'the abbey steward', 'a river-barge captain', 'a hedge-knight\'s squire',
  'the keep\'s quartermaster', 'a spice merchant', 'the mill-wright', 'a border sheriff', 'a collector from the coast',
];
const clientOf = (s: GameState, id: string): string => hashPick(`${s.seed}:${id}:client`, CLIENTS);

// ------------------------------------------------------------ reads

/** A [level, value] table read at a level, linear between its rows (the first and last hold beyond them). */
function rowAt(rows: [number, number][], level: number): number {
  for (let i = 0; i < rows.length - 1; i++) { const [a, x] = rows[i]!, [b, y] = rows[i + 1]!; if (level <= b) return level <= a ? x : x + ((y - x) * (level - a)) / (b - a); }
  return rows[rows.length - 1]![1];
}
/** D-1019: the key table's target Effectiveness at a level (P.contracts.effTarget; 0.5 = +50%). */
export const effTarget = (level: number): number => rowAt(P.contracts.effTarget, level);
/**
 * D-1019 (balance-numbers.md, the office table): what an offer pays over what it takes, now. `level`: the board's threat level (the
 * quest board's world level: the side incomes are pegged to the weekly quest's surplus, D-1035); `eff` the office's Effectiveness and
 * `target` the level's (0.5 = +50%); `wp` = P.contracts.surplusWp at the level x (1 + eff) / (1 + target), so an office at its target
 * pays the table's S; `gold` that at the peg. Stamped into each offer's price when it is dealt.
 */
export interface OfficePay { level: number; eff: number; target: number; wp: number; gold: number }
export function officePay(s: GameState): OfficePay {
  const c = P.contracts, level = worldLevel(s, squadSize(s)), eff = buildingEff(s, OFFICE), target = effTarget(level);
  const wp = (c.surplusWp[Math.min(c.surplusWp.length, Math.max(1, level)) - 1] ?? 0) * (1 + eff) / (1 + target);
  return { level, eff, target, wp, gold: Math.round(wp * P.base.wpToGold) };
}
/** The pay rule in words, for the screens' tips. */
export function payRule(s: GameState): string {
  const p = officePay(s), pc = (x: number): string => `${Math.round(x * 100)}%`;
  return `Every offer pays what it takes + ${p.gold} gold: the surplus at Threat Lv ${p.level} × (1 + the office's Effectiveness ${pc(p.eff)}) ÷ (1 + the level's target ${pc(p.target)})`;
}
/** D-1019, D-1035 ("broker is just converting WP to gold, its production"): the gold the Broker's work of this week pays, the office's WP at the peg. */
export const brokerGold = (s: GameState): number => Math.round(buildingOutput(s, OFFICE) * P.base.wpToGold);
/** D-0644: the office's row of P.contracts.byTier at a tier (1-4). */
export const officeRow = (tier: number) => P.contracts.byTier[Math.max(1, Math.min(P.contracts.byTier.length, tier)) - 1]!;
/** D-0644: the tier the office deals at: the tier it runs at (a dark tier step runs lower); 1 when unbuilt. */
export function officeTier(s: GameState): number {
  const b = s.base.buildings[OFFICE];
  return b ? activeTier(activeNodes(s, b)) : 1;
}
/** Offers on the board a week: the office's tier row (D-0644). */
export const boardSize = (s: GameState): number => officeRow(officeTier(s)).offers;
const KIND_NAME: Record<string, string> = { loan: 'Merc loans', relic: 'Relic buyers', captive: 'Captive buyers (once the pens stand)' };
/**
 * D-0644: what the office offers at a tier, in words for both UIs: "1 request a week · Supply of goods up to tier 1"; with
 * `from`, the kinds that tier adds over that one only ("... · Relic buyers · Captive buyers (once the pens stand)").
 */
export function officeText(tier: number, from?: number): string {
  const r = officeRow(tier), o = from ? officeRow(from) : null;
  const kinds = r.kinds.filter(k => k !== 'supply' && !o?.kinds.includes(k)).map(k => KIND_NAME[k] ?? k);
  return [`${r.offers} request${r.offers === 1 ? '' : 's'} a week`, `Supply of goods up to tier ${r.goodTier}`, ...kinds].join(' · ');
}
/** D-0644: the office's tier now and what its next tier step gives, both UIs' two lines (no next line past the top tier). */
export function officeLines(s: GameState): string[] {
  const t = officeTier(s);
  return [`Now (T${t}): ${officeText(t)}`, ...(t < P.contracts.byTier.length ? [`Tier ${t + 1} gives: ${officeText(t + 1, t)}`] : [])];
}
/** Why the office offers nothing this week (D-0508: only that it is unbuilt or dark; no Broker is needed) ('' when it does), for both screens. */
export function closedReason(s: GameState): string {
  const b = s.base.buildings[OFFICE];
  if (!b) return 'The Contracts Office is not built (research it in the Library tree, then build it).';
  if (b.eff <= 0) return 'The Contracts Office is dark (its Prestige is short): enable it again.';
  return '';
}

/**
 * D-0800: a good's value in gold: its value (goodValue, the WP to make it the cheapest way) x the WP peg. The Market's stall
 * (roster/restockMarket) sells at its tier's P.quest.goodsMarkup x this, and the Supply is priced on the same value.
 */
export const goldValue = (g: string): number => goodValue(g) * P.base.wpToGold;
/** One unit of a good as a Supply pays: supplyMult x its value in gold, under every tier's Market price (D-1025 point 3). */
export const supplyMultOf = (g: string): number => P.contracts.supplyMult[(GOODS[g]?.tier ?? 1) - 1] ?? P.contracts.supplyMult[0]!; // D-1085: by the good's tier
export const supplyUnit = (g: string): number => goldValue(g) * supplyMultOf(g);
/** D-1019: a buyer's fixed price: the floor plus the surplus (gold), never more than maxMult x the floor (D-1025 point 3). */
const buyerPrice = (floor: number, surplus: number): number => Math.round(Math.min(floor * P.contracts.maxMult, floor + surplus));
/** A relic buyer's fixed price at the ask: the Market floor at that star and level + the surplus S (gold). */
export const relicPrice = (star: number, level: number, surplus: number): number => buyerPrice(unknownValue(star, level), surplus);

/** The mercs who can take a loan now: BASE skill at the ask or better, at home (not in the planned squad, not on another loan, not resting as a Patient). */
export function loanCandidates(s: GameState, o: LoanOffer): Merc[] {
  const taken = new Set(loansOf(s).filter(x => x.id !== o.id).map(x => x.unit));
  return s.roster.mercs.filter(m => baseLevel(m, o.skill as SkillName) >= o.level && !s.quest.plan.squad.includes(m.id) && !taken.has(m.id) && !resting(s, m.id) && !isLocked(s, m.id)); // D-0859: a locked Warden stays home
}
/** The relics that match a Relic buyer's ask: the Type and the star or better. */
export const relicMatches = (s: GameState, o: RelicOffer) => s.roster.relics.filter(r => r.type === o.type && r.star >= o.star);

// D-0428 item 6, D-0437: captiveMatches / captiveNear / captiveDear / holdsCond read the pens, so they live in roster/captives.ts (the Pens screen shows them too).
export { captiveDear, captiveMatches, captiveNear } from '../roster';
/**
 * D-0435 (D-0428 item 6): the highest level, `want` at most and the skill's BASE level at least, that the Training Pit at its pace
 * now (the Trainers at home, pitOutput) takes a captive's skill to in the weeks a Captive buyer stands before its last
 * (P.contracts.captiveWeeks - 1 weeks of lessons). With no Trainer at work it is the BASE level: an ask a captive fills now.
 */
export function captiveReach(s: GameState, c: Merc, skill: SkillName, want: number): number {
  const base = baseLevel(c, skill), xp = Math.round(pitOutput(s) * P.captives.xpPerWp), weeks = P.contracts.captiveWeeks - 1;
  if (xp <= 0 || weeks <= 0) return base;
  // D-1094 point 16: no further than the Trainers' level
  for (let lv = Math.min(want, P.roster.maxLevel, Math.max(base, pitCap(s))); lv > base; lv--) { const w = lessonWeeks(c, skill, lv, xp); if (w != null && w <= weeks) return lv; }
  return base;
}
/** A captive as the generator makes one, for the reach of a common skill (every captive holds it at 1★, Lv 1; D-0298). */
const freshCaptive = (skill: SkillName): Merc => ({ id: 'u0', name: 'a captive', captive: true, skills: { [skill]: { star: 1, level: 1, xp: 0 } } }) as unknown as Merc;

/**
 * D-0428, D-1019 (the relic buyer's frame): a Captive buyer's fixed price: the captive floor at the ask (`floor`, see dealCaptive)
 * + the surplus S (gold), x captiveCondMult with a condition, held under maxMult x the floor.
 */
export const captiveBuyerPrice = (floor: number, cond: boolean, surplus: number): number => buyerPrice(floor, surplus * (cond ? P.contracts.captiveCondMult : 1));

// ------------------------------------------------------------ dealing the board

/** D-1019: a Supply's bundle is worth S / (supplyMult - 1) WP in its good (whole units, at least one), so its surplus is S. */
function dealSupply(s: GameState, pay: OfficePay): SupplyOffer {
  const id = newId(s, 'o'), row = officeRow(officeTier(s));
  // the goods the base makes or holds or builds with (never a good nothing at home could ever fill), up to the office's good tier (D-0644)
  const made = Object.values(s.base.buildings).flatMap(b => unlockedGoods(s, b));
  const held = Object.entries(s.stock).filter(([, n]) => n > 0.5).map(([g]) => g);
  const all = [...new Set([...made, ...held, ...ownGoods(s)])].filter(g => GOODS[g]).sort();
  const low = Math.min(...all.map(g => GOODS[g]!.tier)), goods = all.filter(g => GOODS[g]!.tier <= Math.max(row.goodTier, low)); // the base's lowest tier when it holds nothing that low
  const good = pick(s.rng, goods), wp = pay.wp / (supplyMultOf(good) - 1);
  const qty = Math.max(1, Math.round(wp / goodValue(good))), price = Math.round(qty * supplyUnit(good)), client = clientOf(s, id);
  return { id, kind: 'supply', status: 'open', client, good, qty, price, text: `${client} wants ${qty} ${good} for ${price} gold.` };
}
function dealLoan(s: GameState, pay: OfficePay): LoanOffer {
  const c = P.contracts, id = newId(s, 'o'), m = pick(s.rng, s.roster.mercs);
  const skill = pick(s.rng, Object.keys(m.skills) as SkillName[]), base = baseLevel(m, skill);
  const level = Math.min(P.roster.maxLevel, int(s.rng, 1, Math.max(1, base)) + (chance(s.rng, c.loanOver) ? 1 : 0));
  const fee = Math.round(workW(level) * (1 + pay.target) * P.base.wpToGold) + pay.gold, client = clientOf(s, id); // D-1019: the merc's week + S
  return { id, kind: 'loan', status: 'open', client, skill, level, fee, xp: c.loanXp, text: `${client} needs a hand with ${skill} (Lv ${level} or better) for the week: ${fee} gold and ${c.loanXp} ${skill} XP for whoever goes.` };
}
function dealRelic(s: GameState, pay: OfficePay): RelicOffer {
  const c = P.contracts, id = newId(s, 'o'), own = s.roster.relics;
  const mine = own.length && chance(s.rng, c.relicOwnShare) ? pick(s.rng, own) : null;
  const type: RelicType = mine ? mine.type : pick(s.rng, RELIC_TYPES);
  const star = mine ? Math.max(1, Math.floor(mine.star * 2) / 2) : 1 + int(s.rng, 0, 4) / 2;
  const levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b), level = mine ? mine.level : levels[Math.floor(levels.length / 2)] ?? 1;
  const price = relicPrice(star, level, pay.gold), client = clientOf(s, id);
  return { id, kind: 'relic', status: 'open', client, type, star, price, text: `${client} will pay ${price} gold for a ${type} relic of ${starText(star)} or better.` };
}

/**
 * D-0428 item 6 (requests.md): a Captive buyer. P.contracts.captiveOwnShare of the time (with captives in the pens) it is built on
 * one of them: one of its skills at its BASE level plus P.contracts.captiveUp (0: fillable now; above: train toward it at the Pit),
 * and maybe one of its own conditions (its gender, race or a trait); otherwise a common skill every captive holds (1★, its star
 * cap 5) at a level in P.contracts.captiveCommon, maybe with a gender or a race the generator deals. Never a trait the engine could
 * not have dealt: the asked trait is a held captive's own. D-0435: the level is held to what the Pit teaches before the offer's
 * last week (captiveReach: from that captive, else from the best captive holding the skill and the condition or a fresh one), so
 * every ask is one a captive can be trained toward in time. Priced at the ask, from the captive's star and Unknown level (else 1★ and the roster's median level).
 */
function dealCaptive(s: GameState, pay: OfficePay): CaptiveOffer {
  const c = P.contracts, id = newId(s, 'o'), pens = s.roster.pens ?? [];
  const from = pens.length && chance(s.rng, c.captiveOwnShare) ? pick(s.rng, pens) : null;
  let skill: SkillName, level: number, cond: CaptiveOffer['cond'] = null;
  if (from) {
    skill = pick(s.rng, Object.keys(from.skills) as SkillName[]);
    level = captiveReach(s, from, skill, Math.max(2, baseLevel(from, skill) + int(s.rng, c.captiveUp[0], c.captiveUp[1])));
    if (chance(s.rng, c.captiveCond)) {
      const t = pick(s.rng, from.traits.filter(x => x.kind !== 'background' && x.kind !== 'style')); // D-0584: a buyer never asks for a fighting style
      cond = { kind: t.kind === 'gender' ? 'gender' : t.kind === 'race' ? 'race' : 'trait', value: t.name };
    }
  } else {
    skill = pick(s.rng, COMMON_SKILLS as readonly SkillName[]);
    const want = int(s.rng, c.captiveCommon[0], c.captiveCommon[1]);
    if (chance(s.rng, c.captiveCond)) cond = chance(s.rng, 0.5) ? { kind: 'gender', value: pick(s.rng, GENDERS) } : { kind: 'race', value: pickRace(s.rng) };
    const held = pens.filter(x => x.skills[skill] && holdsCond(x, cond));
    level = Math.max(...[freshCaptive(skill), ...held].map(x => captiveReach(s, x, skill, want)));
  }
  // D-0428 item 6, D-0437 (the price above the Market floor): the floor at the ask of the dearest captive in the pens that could fill it in
  // time (its own star, Unknown level and best BASE skill), else a fresh 1★ captive's from an Unknown at the roster's median level
  // E-0376 (D-1046: Survival is common): a common skill is held by every captive with no entry of its own, so a captive that holds the ask now (baseLevel,
  // as captiveMatches and captiveDear read it) fills it, whatever its training reach
  const fills = pens.filter(x => holdsCond(x, cond) && (baseLevel(x, skill) >= level || (!!x.skills[skill] && captiveReach(s, x, skill, level) >= level)));
  const levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b);
  const floor = fills.length ? Math.max(...fills.map(x => captiveFloorAt(x, level))) : floorOf(1, levels[Math.floor(levels.length / 2)] ?? 1, level);
  const price = captiveBuyerPrice(floor, !!cond, pay.gold), client = clientOf(s, id), until = s.week + c.captiveWeeks - 1;
  const who = cond ? (cond.kind === 'gender' ? `a ${cond.value}` : cond.kind === 'race' ? `${/^[aeiou]/i.test(raceWord(cond.value)) ? 'an' : 'a'} ${raceWord(cond.value)}` : `one who is ${cond.value}`) : 'a captive';
  return { id, kind: 'captive', status: 'open', client, skill, level, cond, price, until, text: `${client} will pay ${price} gold for ${who} with ${skill} ${level} or better (BASE level), to keep. The offer stands through week ${until}.` };
}

/** D-0435: the open Captive buyers that stand into week `week` (dealt within P.contracts.captiveWeeks, the pens and the office still standing). */
export const standingBuyers = (s: GameState, week: number): CaptiveOffer[] =>
  s.base.buildings[OFFICE] && pensOpen(s) && captiveMarketOpen(s) ? (s.contracts?.offers ?? []).filter((o): o is CaptiveOffer => o.kind === 'captive' && o.status === 'open' && o.until >= week) : [];

/**
 * D-0436: a kind's draw weight for a free place. kindWeights are each kind's share of the board's places week by week (D-0405,
 * requests.md: equal odds); a Captive buyer holds its place captiveWeeks weeks (D-0435), so it is drawn at its share / captiveWeeks
 * and, with no buyer filled or declined, holds a quarter of the places, the other kinds as many as a one-week offer would.
 */
const placeWeight = (k: string): number => P.contracts.kindWeights[k]! / (k === 'captive' ? P.contracts.captiveWeeks : 1);

/**
 * Week start (startNextWeek, after the events): the old board goes and the new one is dealt (no Broker needed, D-0508; D-1019: each offer's surplus from officePay). D-0435: an open Captive buyer stays until its last week (first on the board, taking one of its
 * places), whether or not the office deals this week. Draws from s.rng only when it deals, so a game with no office plays as it did without this module.
 */
export function dealBoard(s: GameState, ev: GameEvent[]): void {
  const closed = closedReason(s), kept = standingBuyers(s, s.week);
  s.contracts = { ...newContracts(), week: s.week, offers: kept, closed: s.base.buildings[OFFICE] ? closed : '' };
  if (closed || !s.base.buildings[OFFICE]) return;
  // D-0428: a Captive buyer only once the pens stand (before, the kinds and the draw are as they were)
  // D-0644: the kinds the office's tier deals (P.contracts.byTier)
  const pay = officePay(s), allowed = officeRow(officeTier(s)).kinds, kinds = Object.keys(P.contracts.kindWeights).filter(k => allowed.includes(k) && (k !== 'captive' || (pensOpen(s) && captiveMarketOpen(s)))); // D-1068: Captive buyers once the Captive Market stands
  for (let i = kept.length, n = boardSize(s); i < n; i++) {
    const kind = weighted(s.rng, kinds, placeWeight);
    const o = kind === 'supply' ? dealSupply(s, pay) : kind === 'loan' ? dealLoan(s, pay) : kind === 'captive' ? dealCaptive(s, pay) : dealRelic(s, pay);
    if (o.kind !== 'loan') stampPay(s, o, pay.level);
    s.contracts.offers.push(o);
  }
  ev.push({ t: 'info', text: `The Contracts Office: ${s.contracts.offers.length} offers on the board${kept.length ? ` (${kept.length} Captive buyer${kept.length === 1 ? '' : 's'} from earlier weeks)` : ''}.` });
}

// ------------------------------------------------------------ a request's pay: half gold, half loot (D-1097 point 14)

/**
 * D-1097 point 14: a Supply, Relic or Captive buyer pays half its price in gold and gives the other half to the loot engine, pulled when
 * the offer is dealt (D-0720's preload: the board shows what it pays). An offer has no difficulty: its loot reads easy's cap and
 * increased rarity (Claude's), its Unknowns at the board's threat level.
 */
function stampPay(s: GameState, o: SupplyOffer | RelicOffer | CaptiveOffer, level: number): void {
  const half = Math.round(o.price / 2), { cap, ir } = difficultyRarity('easy'), pull = loot(s, o.price - half, { cap, ir, level, from: 'contract' });
  o.pay = { gold: half + pull.gold, drops: pull.drops };
  o.text = o.text.replace(`${o.price} gold`, payWords(o));
}
/** An offer's pay in words: "60 gold + 3 wood + a 1★ recruit Unknown" (the whole price in gold on an offer with no pay stamped). */
export const payWords = (o: Offer): string => (o.kind === 'loan' ? `${o.fee} gold` : o.pay ? [`${o.pay.gold} gold`, ...o.pay.drops.map(dropWords)].join(' + ') : `${o.price} gold`);
/** Pay an accepted request: its gold, then its loot to the base (a lootbox opened at once, D-1099 point 8). Returns the gold paid. */
function payOffer(s: GameState, o: SupplyOffer | RelicOffer | CaptiveOffer, ev: GameEvent[]): number {
  if (!o.pay) { s.gold += o.price; return o.price; }
  const gold = o.pay.gold + grantDrops(s, o.pay.drops, ev);
  s.gold += gold;
  return gold;
}

// ------------------------------------------------------------ choices

const offerNo = (s: GameState, o: Offer): number => s.contracts.offers.indexOf(o) + 1;
const mercNo = (s: GameState, id: string): number => s.roster.mercs.findIndex(m => m.id === id) + 1;
const stockOf = (s: GameState, g: string): number => s.stock[g] ?? 0;

/** What a loan costs home: the loaned merc's Job idles, and a Training Ground program naming it pauses. */
export function loanCost(s: GameState, unit: string): string[] {
  const idles = homeJobsOf(s, unit), lessons = lessonsOf(s).filter(l => l.student === unit || l.trainer === unit);
  return [...(idles.length ? [`idles ${idles.join(', ')}`] : []), ...(lessons.length ? ['their lesson pauses'] : [])];
}

/** Choices on the Contracts Office screen (phase plan only). Open offers: accept (each way it can be filled) and decline; accepted loans: cancel. */
export function contractsChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'contracts' || !s.base.buildings[OFFICE]) return [];
  const out: Choice[] = [];
  for (const o of s.contracts?.offers ?? []) {
    const n = offerNo(s, o);
    if (o.status === 'accepted' && o.kind === 'loan') {
      const m = findMerc(s, o.unit ?? '');
      out.push({ id: `cx${n}`, label: `Cancel the loan of ${m?.name ?? '?'} (${o.skill} for ${o.client}): they stay home`, group: 'contracts', cmd: { t: 'cancelLoan', offer: o.id } });
      continue;
    }
    if (o.status !== 'open') continue;
    if (o.kind === 'supply') {
      const have = stockOf(s, o.good);
      if (have + 1e-9 >= o.qty) out.push({
        id: `ca${n}`, label: `Deliver ${o.qty} ${o.good} to ${o.client} for ${payWords(o)} (stock ${round1(have)} → ${round1(have - o.qty)})`, group: 'contracts', cmd: { t: 'offer', offer: o.id },
        preview: { gold: o.price, leaves: `${o.qty} ${o.good}`, good: o.good, qty: o.qty, stockAfter: round1(have - o.qty) },
      });
    } else if (o.kind === 'loan') {
      for (const m of loanCandidates(s, o)) {
        const cost = loanCost(s, m.id);
        out.push({
          id: `cl${n}m${mercNo(s, m.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, unit: m.id },
          label: `Loan ${m.name} (${o.skill} ${baseLevel(m, o.skill as SkillName)}) to ${o.client} for the week: ${o.fee} gold + ${o.xp} ${o.skill} XP${cost.length ? `; ${cost.join('; ')}` : ''}`,
          preview: { gold: o.fee, xp: o.xp, skill: o.skill, away: m.name, unit: m.id, idles: homeJobsOf(s, m.id), cost },
        });
      }
    } else if (o.kind === 'captive') {
      for (const c of captiveMatches(s, o)) {
        const floor = captivePrice(c);
        out.push({
          id: `cc${n}u${idNum(c.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, unit: c.id },
          label: `Sell ${c.name} ${starText(unitStar(c))} (${o.skill} ${baseLevel(c, o.skill as SkillName)}) to ${o.client} for ${payWords(o)}, for good (Market floor ${floor})${c.pitSkill ? `; their ${c.pitSkill} lesson ends` : ''}`,
          preview: { gold: o.price, leaves: c.name, floor, unit: c.id, matches: captiveMatches(s, o).map(x => x.name) },
        });
      }
    } else {
      for (const r of relicMatches(s, o)) {
        const floor = unknownValue(r.star, r.level), where = r.slot ? slotName(s, r.slot) : null;
        out.push({
          id: `cr${n}r${idNum(r.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, relic: r.id },
          label: `Sell ${r.name} (${r.type} ${starText(r.star)}) to ${o.client} for ${payWords(o)}, for good (Market floor ${floor})${where ? `; it leaves ${where}` : ''}`,
          preview: { gold: o.price, leaves: r.name, floor, placedIn: where },
        });
      }
    }
    out.push({ id: `cd${n}`, label: `Decline offer ${n} (${o.kind})`, group: 'contracts', cmd: { t: 'declineOffer', offer: o.id } });
  }
  return out;
}

// ------------------------------------------------------------ commands

const take = (s: GameState, kind: Offer['kind'], gold: number): void => { s.contracts.taken[kind] = (s.contracts.taken[kind] ?? 0) + 1; s.contracts.taken.gold += gold; tally(s, 'contract'); };

/** Apply a ContractsCommand (already checked against choices()). */
export function applyContractsCommand(s: GameState, cmd: ContractsCommand, ev: GameEvent[]): void {
  const o = offerById(s, cmd.offer);
  if (!o) return err(ev, 'No such offer.');
  if (cmd.t === 'declineOffer') { o.status = 'declined'; ev.push({ t: 'info', text: `Declined ${o.client}'s offer.` }); return; }
  if (cmd.t === 'cancelLoan') {
    if (o.kind !== 'loan' || o.status !== 'accepted') return err(ev, 'That loan is not accepted.');
    const name = findMerc(s, o.unit ?? '')?.name ?? 'The merc';
    o.status = 'open';
    delete o.unit;
    ev.push({ t: 'info', text: `${name} stays home: the loan to ${o.client} is off.` });
    return;
  }
  if (o.status !== 'open') return err(ev, 'That offer is not open.');
  if (o.kind === 'supply') {
    if (stockOf(s, o.good) + 1e-9 < o.qty) return err(ev, `Short of ${o.good}.`);
    s.stock[o.good] = stockOf(s, o.good) - o.qty;
    payOffer(s, o, ev);
    o.status = 'done';
    o.result = `Delivered ${o.qty} ${o.good} to ${o.client} for ${payWords(o)}.`;
    take(s, 'supply', o.price);
    ev.push({ t: 'contract', offer: o.id, kind: 'supply', gold: o.price, text: `${o.result} (gold ${s.gold})` });
    return;
  }
  if (o.kind === 'loan') {
    const m = findMerc(s, cmd.unit ?? '');
    if (!m || !loanCandidates(s, o).some(x => x.id === m.id)) return err(ev, 'That merc cannot take this loan.');
    o.status = 'accepted';
    o.unit = m.id;
    ev.push({ t: 'info', text: `${m.name} will go to ${o.client} for the week (${o.fee} gold and ${o.xp} ${o.skill} XP at End week).` });
    return;
  }
  if (o.kind === 'captive') { // D-0428: the captive leaves the pens for good
    const c = (s.roster.pens ?? []).find(x => x.id === cmd.unit);
    if (!c || !captiveMatches(s, o).some(x => x.id === c.id)) return err(ev, 'That captive does not match the ask.');
    s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
    payOffer(s, o, ev);
    o.status = 'done';
    o.result = `Sold ${c.name} (${o.skill} ${baseLevel(c, o.skill as SkillName)}) to ${o.client} for ${payWords(o)}.`;
    take(s, 'captive', o.price);
    ev.push({ t: 'contract', offer: o.id, kind: 'captive', gold: o.price, text: `${o.result} (gold ${s.gold})` });
    return;
  }
  const r = s.roster.relics.find(x => x.id === cmd.relic);
  if (!r || r.type !== o.type || r.star < o.star) return err(ev, 'That relic does not match the ask.');
  s.roster.relics = s.roster.relics.filter(x => x.id !== r.id); // permanent; a placed relic leaves its slot with it (Relic.slot is the only record)
  payOffer(s, o, ev);
  o.status = 'done';
  o.result = `Sold ${r.name} (${r.type} ${starText(r.star)}) to ${o.client} for ${payWords(o)}.`;
  take(s, 'relic', o.price);
  ev.push({ t: 'contract', offer: o.id, kind: 'relic', gold: o.price, text: `${o.result} (gold ${s.gold})` });
}

// ------------------------------------------------------------ the week

/**
 * Week step 7b (after the XP): each accepted Merc loan pays its fee and the skill XP to the merc that went, and ends. A loan whose
 * merc is gone (dismissed in the same week) falls through unpaid. D-1019, D-1035: the Broker's work of the week is paid as gold
 * (brokerGold; counted in the week's takings). Returns the report lines for every offer resolved this week,
 * the Supply and Relic ones done on accept included. XP goes through gainSkillXp, so the star cap, the unit's level and Morale apply.
 */
export function resolveContracts(s: GameState, ev: GameEvent[]): string[] {
  for (const o of s.contracts?.offers ?? []) {
    if (o.kind !== 'loan' || o.status !== 'accepted') continue;
    const m = findMerc(s, o.unit ?? '');
    o.status = 'done';
    if (!m) { o.result = `The loan to ${o.client} fell through: nobody went.`; continue; }
    const before = baseLevel(m, o.skill as SkillName);
    s.gold += o.fee;
    gainSkillXp(m, o.skill as SkillName, o.xp, ev, 'loan');
    o.result = `${m.name} worked ${o.skill} for ${o.client}: ${o.fee} gold and ${o.xp} XP${baseLevel(m, o.skill as SkillName) > before ? ` (${o.skill} reaches ${baseLevel(m, o.skill as SkillName)})` : ''}.`;
    take(s, 'loan', o.fee);
    ev.push({ t: 'contract', offer: o.id, kind: 'loan', gold: o.fee, text: o.result });
  }
  const broker = brokerGold(s);
  if (broker > 0 && s.contracts) { s.gold += broker; s.contracts.taken.gold += broker; ev.push({ t: 'info', text: `The Broker's work brought in ${broker} gold.` }); }
  return [...(s.contracts?.offers ?? []).filter(o => o.status === 'done' && o.result).map(o => `Contracts: ${o.result}`), ...(broker > 0 ? [`Contracts: the Broker's work brought in ${broker} gold.`] : [])];
}
