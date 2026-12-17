// engine/contracts: the Contracts Office board (D-0405, D-0409; design/requests.md). Offers a week by the office's tier (D-0644,
// P.contracts.byTier: one Supply of tier-1 goods as built, more offers, dearer goods and the other kinds with each tier step), each a
// Supply or a Merc loan, dealt every week while the Office stands lit (D-0508; startNextWeek calls `dealBoard`). D-1096 point 38: no Job.
//   Supply       deliver named home stock for gold above its value and below the Market's price. Delivered and paid on accept.
//   Merc loan    a merc whose BASE skill is at least the ask is away the whole week (its home Job idles); paid the fee and the
//                skill XP when the week resolves (`resolveContracts`, after the XP step). Cancel before End week gives the merc back.
// The Captive buyer and the Relic buyer are gone (D-1094 point 32 (7), D-1096 point 8): captive requests are the Broker's Hall's (contracts/broker.ts); D-1178: no relic request.
// Terms are stamped when the offer is dealt: accepting or reloading never changes them. D-1019: every offer pays what it takes plus a
// surplus S from the peg (P.contracts.surplusWp at the board's threat level), scaled by the office's Effectiveness against the level's
// target (officePay). Thrall loans, prisoner orders and competitions stay cut (D-0428). Choice ids: ca<n> accept a Supply, cl<n>m<merc>
// loan merc m, cx<n> cancel a loan, cd<n> decline (n = the offer's place on the board).

import { P, stepTarget, workW } from '../params';
import { GOODS, type SkillName } from '../data';
import type { CaptiveOffer, Choice, ContractsCommand, ContractsState, GameEvent, GameState, LoanOffer, Merc, Offer, OfferKind, Relic, RelicOffer, SupplyOffer, DealFaction } from '../types';
import { chance, int, pick, weighted } from '../rng';
import { err, findMerc, hashPick, idNum, newId, round1, tally, earnGold } from '../util';
import { QUEST_GIVERS } from '../data/pools';
import { activeNodes, activeTier, workBlock, workFits, buildingEff, dropLessons, goodValue, holderOf, homeJobsOf, lessonsOf, ownGoods, resting, unlockedGoods } from '../base';
import { conflictCard, worldLevel } from '../quest/board';
import { baseLevel, laidUp, captivePrice, fullyTrained, gainSkillXp, goneCard, organicXp, pensOpen, thingPrice } from '../roster';
import { OFFICE, loansOf, offerById } from './read';
import { bark } from '../quest/dialogue';
import { difficultyOdds, dropWords, goldChance, grantDrops, loot } from '../loot';
import { goldShare } from '../loot/table';
import { factionLoot, leanPick, openingDeals, payFavour, relationSlot, rollDeal, senderOf, stampDeal, type DealPick } from '../factions';
import { FACTION } from '../data/factions';
import { raceWord } from '../data';

export { OFFICE, awayIds, isLoaned, loanedOut, loansOf, offerById } from './read';
export * from './broker';
import { applyBrokerCommand } from './broker';

export function newContracts(): ContractsState {
  return { week: 0, offers: [], taken: { supply: 0, loan: 0, gold: 0 }, closed: '' };
}

const CLIENTS = [
  'a caravan master', 'the village reeve', 'a guild factor', 'a travelling tinker', 'the abbey steward', 'a river-barge captain', 'a hedge-knight\'s squire',
  'the keep\'s quartermaster', 'a spice merchant', 'the mill-wright', 'a border sheriff', 'a collector from the coast',
];
// D-1103 point 1186 (the designer: "remove AI flavoring side quest quest givers -- nobody reads them. instead, just have like 1000 or something
// possible quest givesr ... and picka random one. also include extra 100 per faction", then "ok get 2000 quest givers, and 200 per faction"):
// a side quest's giver from the written pool (E-0470; the twelve stock clients while it is empty), a faction's from its own 200
export const clientOf = (s: GameState, id: string): string => hashPick(`${s.seed}:${id}:client`, QUEST_GIVERS.general.length ? QUEST_GIVERS.general : CLIENTS);
/** A side quest's giver when a faction sends it: one of the faction's own givers (E-0470), else its envoy (senderOf). */
export const sideClient = (s: GameState, d: DealFaction | undefined, id: string, plain: string): string => {
  const pool = d ? QUEST_GIVERS.factions[d.id] ?? [] : [];
  return pool.length ? hashPick(`${s.seed}:${id}:giver`, pool) : senderOf(d, plain);
};

// ------------------------------------------------------------ reads

/** A [level, value] table read at a level, linear between its rows (the first and last hold beyond them). */
export { effTarget, stepTarget } from '../params';
/**
 * D-1019 (balance-numbers.md, the office table): what an offer pays over what it takes, now. `level`: the board's threat level (the
 * quest board's world level: the side incomes are pegged to the weekly quest's surplus, D-1035); `eff` the office's Effectiveness and
 * `target` the tier steps the level's row expects (D-1103 point 1014: no toggles); `wp` = P.contracts.surplusWp at the level x (1 + eff) / (1 + target), so an office at its target
 * pays the table's S; `gold` that at the peg. Stamped into each offer's price when it is dealt.
 */
export interface OfficePay { level: number; eff: number; target: number; wp: number; gold: number }
export function officePay(s: GameState): OfficePay {
  // D-1103 point 1014: the target is the row's tier steps (the office has no toggles): the surplus is the table's at its Effectiveness row
  const c = P.contracts, level = worldLevel(s), eff = buildingEff(s, OFFICE), target = stepTarget(level);
  const wp = (c.surplusWp[Math.min(c.surplusWp.length, Math.max(1, level)) - 1] ?? 0) * (1 + eff) / (1 + target);
  return { level, eff, target, wp, gold: Math.round(wp * P.base.wpToGold) };
}
/** The pay rule in words, for the screens' tips. */
export function payRule(s: GameState): string {
  const p = officePay(s), pc = (x: number): string => `${Math.round(x * 100)}%`;
  return `Every offer pays what it takes + ${p.gold} gold: the surplus at Threat Lv ${p.level} × (1 + the office's Effectiveness ${pc(p.eff)}) ÷ (1 + the tier steps expected ${pc(p.target)})`;
}
/** D-0644: the office's row of P.contracts.byTier at a tier (1-4). */
export const officeRow = (tier: number) => P.contracts.byTier[Math.max(1, Math.min(P.contracts.byTier.length, tier)) - 1]!;
/** D-0644: the tier the office deals at: the tier it runs at (a dark tier step runs lower); 1 when unbuilt. */
export function officeTier(s: GameState): number {
  const b = s.base.buildings[OFFICE];
  return b ? activeTier(activeNodes(s, b)) : 1;
}
/** D-1103 point 1164 (the designer: "you havent made the contract office T2 upgrade that increase fetch quest count by 1?"): the office's tier-2 upgrade, one offer more. */
export const OFFICE_SECOND = 'special:Second Offer';
const secondOffer = (s: GameState): number => { const b = s.base.buildings[OFFICE]; return b && (activeNodes(s, b)[OFFICE_SECOND] ?? 0) > 0 ? 1 : 0; };
/** Offers on the board a week: the office's tier row (D-0644), and the Second Offer upgrade's one. */
export const boardSize = (s: GameState): number => officeRow(officeTier(s)).offers + secondOffer(s);
const KIND_NAME: Record<string, string> = { loan: 'Merc loans' };
/** Every offer kind: a conflict's opening work is found whatever the office deals (point 1444), then placed by what it can. */
const ALL_KINDS: readonly OfferKind[] = ['supply', 'loan', 'captive', 'relic'];
/**
 * D-0644: what the office offers at a tier, in words for both UIs: "1 request a week · Supply of goods up to tier 1"; with
 * `from`, the kinds that tier adds over that one only ("... · Relic buyers · Captive buyers (once the pens stand)").
 */
export function officeText(tier: number, from?: number, more = 0): string {
  const r = { ...officeRow(tier), offers: officeRow(tier).offers + more }, o = from ? officeRow(from) : null;
  const kinds = r.kinds.filter(k => k !== 'supply' && !o?.kinds.includes(k)).map(k => KIND_NAME[k] ?? k);
  const count = o && o.offers === r.offers ? [] : [`${r.offers} offer${r.offers === 1 ? '' : 's'} standing ${P.contracts.weeks} weeks`]; // D-1103 point 1120
  const second = from && from < 2 && tier >= 2 ? ['the Second Offer upgrade (one offer more)'] : []; // point 1164
  return [...count, `Supply of goods up to tier ${r.goodTier}`, ...kinds, ...second].join(' · ');
}
/** D-0644: the office's tier now and what its next tier step gives, both UIs' two lines (no next line past the top tier). */
export function officeLines(s: GameState): string[] {
  const t = officeTier(s);
  return [`Now (T${t}): ${officeText(t, undefined, secondOffer(s))}`, ...(t < P.contracts.byTier.length ? [`Tier ${t + 1} gives: ${officeText(t + 1, t)}`] : [])];
}
/** Why the office offers nothing this week (D-0508: only that it is unbuilt or dark) ('' when it does), for both screens. */
export function closedReason(s: GameState): string {
  const b = s.base.buildings[OFFICE];
  if (!b) return 'The Contracts Office is not built (research it in the Library tree, then build it).';
  if (b.eff <= 0) return 'The Contracts Office is dark (its Prestige is short): enable it again.';
  return '';
}

/**
 * D-0800: a good's value in gold: its value (goodValue, the WP to make it the cheapest way) x the WP peg. The Market's stall
 * (base/stall.ts, D-1138) sells at its tier's P.quest.goodsMarkup x this, and the Supply is priced on the same value.
 */
export const goldValue = (g: string): number => goodValue(g) * P.base.wpToGold;
/** One unit of a good as a Supply pays: supplyMult x its value in gold, under every tier's Market price (D-1025 point 3). */
export const supplyMultOf = (g: string): number => P.contracts.supplyMult[(GOODS[g]?.tier ?? 1) - 1] ?? P.contracts.supplyMult[0]!; // D-1085: by the good's tier
export const supplyUnit = (g: string): number => goldValue(g) * supplyMultOf(g);

/** The mercs who can take a loan now: BASE skill at the ask or better, at home (not in the planned squad, not on another loan, not resting as a Patient). */
export function loanCandidates(s: GameState, o: LoanOffer): Merc[] {
  const taken = new Set(loansOf(s).filter(x => x.id !== o.id).map(x => x.unit));
  return s.roster.mercs.filter(m => baseLevel(m, o.skill as SkillName) >= o.level && !s.quest.plan.squad.includes(m.id) && !taken.has(m.id) && !resting(s, m.id) && !laidUp(m) && workFits(s, m)); // D-0859's lock went with the Warden (D-1188); a locked Warden stays home
}


// ------------------------------------------------------------ dealing the board

/** D-1019: a Supply's bundle is worth S / (supplyMult - 1) WP in its good (whole units, at least one), so its surplus is S. */
function dealSupply(s: GameState, pay: OfficePay, dealt: DealPick | null = null): SupplyOffer {
  const id = newId(s, 'o'), row = officeRow(officeTier(s)), fav = dealt ? Object.values(dealt.faction.goods).flat() : undefined;
  // the goods the base makes or holds or builds with (never a good nothing at home could ever fill), up to the office's good tier (D-0644)
  const made = Object.values(s.base.buildings).flatMap(b => unlockedGoods(s, b));
  const held = Object.entries(s.stock).filter(([, n]) => n > 0.5).map(([g]) => g);
  const all = [...new Set([...made, ...held, ...ownGoods(s)])].filter(g => GOODS[g]).sort();
  const low = Math.min(...all.map(g => GOODS[g]!.tier)), goods = all.filter(g => GOODS[g]!.tier <= Math.max(row.goodTier, low)); // the base's lowest tier when it holds nothing that low
  const good = leanPick(s.rng, goods, fav), wp = pay.wp / (supplyMultOf(good) - 1); // D-1124 (point 403): a faction's goods x5
  const qty = Math.max(1, Math.round(wp / goodValue(good))), price = Math.round(qty * supplyUnit(good));
  const o: SupplyOffer = { id, kind: 'supply', status: 'open', client: clientOf(s, id), good, qty, price, text: '' };
  if (dealt) { o.faction = stampDeal(s, dealt, id, Math.max(0, price - qty * goldValue(good)), false); o.client = sideClient(s, o.faction, id, o.client); }
  o.text = `${o.client}${o.faction ? ',' : ''} wants ${qty} ${good} for ${price} gold.`;
  return o;
}
function dealLoan(s: GameState, pay: OfficePay, dealt: DealPick | null = null): LoanOffer {
  const c = P.contracts, id = newId(s, 'o'), m = pick(s.rng, s.roster.mercs);
  const skill = leanPick(s.rng, Object.keys(m.skills) as SkillName[], dealt?.faction.skills), base = baseLevel(m, skill); // D-1124 (point 402): a faction's skills x5
  const level = Math.min(P.roster.maxLevel, int(s.rng, 1, Math.max(1, base)) + (chance(s.rng, c.loanOver) ? 1 : 0));
  const week = Math.round(workW(level) * (1 + pay.target) * P.base.wpToGold), fee = week + pay.gold; // D-1019: the merc's week + S
  const xp = Math.round(organicXp(level)); // captives.md section 7: a loan's skill XP is a week of work's at the asked level (the bar / the key table's weeks)
  const o: LoanOffer = { id, kind: 'loan', status: 'open', client: clientOf(s, id), skill, level, fee, xp, target: pay.target, text: '' };
  if (dealt) {
    // D-1124 (point 398, Claude's): a faction loan pays the merc's week in gold and its surplus S as a pull from the faction's table, stamped now
    o.faction = stampDeal(s, dealt, id, pay.gold, false);
    o.client = sideClient(s, o.faction, o.id, o.client);
    const pull = factionLoot(s, dealt.faction.id, pay.gold, { difficulty: 'easy', level: pay.level, deal: true, from: 'contract' });
    o.pay = { gold: week + pull.gold, drops: pull.drops };
  }
  o.text = `${o.client}${o.faction ? ',' : ''} needs a hand with ${skill} (Lv ${level} or better) for the week: ${payWords(o)} and ${xp} ${skill} XP for whoever goes.`;
  return o;
}


// ------------------------------------------------------------ D-1137: a relation event's one-off captive sale and relic request

/** The captive sale's ask kinds: its race, a trait (personality, body, mark) or its background (the page's "a captive request's race and trait", "background"). */
const ASK_KIND: Record<string, CaptiveOffer['trait']['kind']> = { race: 'race', background: 'background', personality: 'trait', body: 'trait', mark: 'trait' };
/** The captives in the pens a sale could ask about. */
const saleCaptives = (s: GameState): Merc[] => (pensOpen(s) ? s.roster.pens ?? [] : []);
/** The extra offer kinds a relation event can deal this week (D-1137): a captive sale while a captive sits in the pens, a relic request while a relic is held. */
export const eventKinds = (s: GameState): OfferKind[] => [...(saleCaptives(s).length ? ['captive' as const] : []), ...(s.roster.relics.length ? ['relic' as const] : [])];
/** A captive holds a sale's trait (its kind and name; a trait ask matches any of the plain trait kinds). */
const holdsAsk = (c: Merc, t: CaptiveOffer['trait']): boolean => c.traits.some(x => x.name === t.value && ASK_KIND[x.kind] === t.kind);
/** The captives that fill a captive sale now: the skill at its level or more (BASE), the trait, and fully trained (FT-109, Claude's: as
 *  every captive sale). */
export const saleMatches = (s: GameState, o: CaptiveOffer): Merc[] => saleCaptives(s).filter(c => baseLevel(c, o.skill as SkillName) >= o.level && fullyTrained(c) && holdsAsk(c, o.trait));
/** The relics that fill a relic request now: any Value, of its Type. */
export const relicOfferMatches = (s: GameState, o: RelicOffer): Relic[] => s.roster.relics.filter(x => x.type === o.relicType);
/** What a captive sale or relic request pays for one thing: the thing's price in gold (what it takes) + the stamped surplus pull. */
export const salePay = (o: CaptiveOffer | RelicOffer, price: number): { gold: number; total: number } => ({ gold: price + (o.pay?.gold ?? 0), total: price + (o.pay?.gold ?? 0) });
const traitAskWords = (t: CaptiveOffer['trait']): string => (t.kind === 'race' ? `${/^[aeiou]/i.test(raceWord(t.value)) ? 'an' : 'a'} ${raceWord(t.value)}` : t.kind === 'background' ? `a former ${t.value}` : `one who is ${t.value}`);
/** The sale's ask in words: "fully trained, Nature 3, an elf" (FT-109). */
export const saleAskText = (o: CaptiveOffer): string => `fully trained, ${o.skill} ${o.level}, ${traitAskWords(o.trait)}`;
/** The surplus pull's words (its gold and drops), "" when it is nothing. */
const pullWords = (o: Offer): string => (o.pay ? [...(o.pay.gold ? [`${o.pay.gold} gold`] : []), ...o.pay.drops.map(dropWords)].join(' + ') : '');

/**
 * D-1137 (D-1103 point 390: intelligence "buying captives"): a faction's captive sale, dealt as a loan is (D-1124's machinery): a captive
 * from the pens picked at random, the ask's skill among its skills and its trait among its race, traits and background, each leaning the
 * faction's favoured rows x P.factionDeals.lean (its skills; its race, traits and backgrounds), the level from Lv 1 to its BASE level. FT-109:
 * it asks a fully trained captive, drawn among the trained ones when there are. Pays the captive's price in gold at the sale (what it takes) + the surplus S as a pull from the faction's table.
 */
function dealCaptiveSale(s: GameState, pay: OfficePay, dealt: DealPick): CaptiveOffer {
  const trained = saleCaptives(s).filter(fullyTrained), id = newId(s, 'o'), f = dealt.faction, c = pick(s.rng, trained.length ? trained : saleCaptives(s)); // FT-109: a fully trained one first, so the one-week offer can be filled
  const skill = leanPick(s.rng, (Object.keys(c.skills) as SkillName[]).filter(k => k !== 'Intimidation'), f.skills); // never Intimidation, as the Broker's (D-1096 point 22)
  const level = int(s.rng, 1, Math.max(1, baseLevel(c, skill)));
  const asks = c.traits.filter(x => ASK_KIND[x.kind]), t = leanPick(s.rng, asks.map(x => x.name), [f.race, ...f.traits, ...f.backgrounds]);
  const o: CaptiveOffer = { id, kind: 'captive', status: 'open', client: clientOf(s, id), skill, level, trait: { kind: ASK_KIND[asks.find(x => x.name === t)!.kind]!, value: t, of: asks.find(x => x.name === t)!.kind }, text: '' };
  o.faction = stampDeal(s, dealt, id, pay.gold, false);
  o.client = sideClient(s, o.faction, o.id, o.client);
  const pull = factionLoot(s, f.id, pay.gold, { difficulty: 'easy', level: pay.level, deal: true, from: 'contract' });
  o.pay = { gold: pull.gold, drops: pull.drops };
  o.text = `${o.client}, wants a captive with ${saleAskText(o)}, for good: the captive's worth in gold${pullWords(o) ? ` + ${pullWords(o)}` : ''}.`;
  return o;
}
/**
 * D-1137 (D-1103 point 391: trade "goods and relic requests"): a faction's relic request: any relic of a Type, the Type among the Types of the
 * relics held (D-1237: Style is cut). Pays the relic's price in gold (what it takes) + S as a faction pull.
 */
function dealRelicSale(s: GameState, pay: OfficePay, dealt: DealPick): RelicOffer {
  const id = newId(s, 'o'), f = dealt.faction;
  const types = [...new Set(s.roster.relics.map(x => x.type))].sort();
  const o: RelicOffer = { id, kind: 'relic', status: 'open', client: clientOf(s, id), relicType: pick(s.rng, types), text: '' };
  o.faction = stampDeal(s, dealt, id, pay.gold, false);
  o.client = sideClient(s, o.faction, o.id, o.client);
  const pull = factionLoot(s, f.id, pay.gold, { difficulty: 'easy', level: pay.level, deal: true, from: 'contract' });
  o.pay = { gold: pull.gold, drops: pull.drops };
  o.text = `${o.client}, wants ${/^[AEIOU]/.test(o.relicType) ? 'an' : 'a'} ${o.relicType} relic, for good: the relic's worth in gold${pullWords(o) ? ` + ${pullWords(o)}` : ''}.`;
  return o;
}


/**
 * Week start (startNextWeek, after the events): the old board goes and the new one is dealt (D-0508; D-1019: each offer's surplus from
 * officePay). Draws from s.rng only when it deals, so a game with no office plays as it did without this module.
 */
export function dealBoard(s: GameState, ev: GameEvent[]): void {
  const closed = closedReason(s);
  // D-1103 point 1120: an open offer stands until filled, rerolled or its weeks run out (P.contracts.weeks); the places left get new ones
  const kept = (s.contracts?.offers ?? []).filter(o => o.status === 'open' && (o.until ?? s.week) >= s.week);
  s.contracts = { ...newContracts(), week: s.week, offers: closed ? [] : kept, closed: s.base.buildings[OFFICE] ? closed : '' };
  // D-1103 point 1333: a Trade or Cold war starting this week deals one of its works for sure. Point 1444: always: an offer when the office
  // can deal one of its kinds (on a full board, one place more this week), else a quest card on this week's board (conflictCard)
  const dealt = new Set([...s.quest.board, ...s.contracts.offers].flatMap(x => (x.faction?.event ? [x.faction.event] : []))); // once a week: building the office deals again
  const conflicts = openingDeals(s, 'offer', ALL_KINDS).filter(d => !dealt.has(d.event!.id));
  if (closed || !s.base.buildings[OFFICE]) { for (const d of conflicts) conflictCard(s, d); return; }
  // D-0644: the kinds the office's tier deals (P.contracts.byTier)
  const pay = officePay(s), allowed = officeRow(officeTier(s)).kinds, kinds = Object.keys(P.contracts.kindWeights).filter(k => allowed.includes(k)) as OfferKind[];
  const fresh0 = s.contracts.offers.length, dealable = (d: DealPick): boolean => (relationSlot(d.event!).kinds ?? []).some(k => [...kinds, ...eventKinds(s)].includes(k));
  const opening = conflicts.filter(dealable);
  for (const d of conflicts.filter(d => !dealable(d))) conflictCard(s, d);
  const n = Math.max(boardSize(s), fresh0 + opening.length);
  for (let i = fresh0; i < n; i++) {
    // D-1124 (D-1103 point 402): each offer first rolls faction-or-not; a relation event's offer is one of its kinds (trade a Supply or a relic
    // request, intelligence a loan or a captive sale; D-1137: the event's captive and relic kinds at any office tier, while the base holds one)
    const can = [...kinds, ...eventKinds(s)], dealt = opening[i - fresh0] ?? rollDeal(s, 'offer', n, can);
    const ek = dealt?.event ? (relationSlot(dealt.event).kinds ?? []).filter(k => can.includes(k)) : [];
    const kind = ek.length ? (ek.length > 1 ? pick(s.rng, ek) : ek[0]!) : weighted(s.rng, kinds, k => P.contracts.kindWeights[k]!); // D-1137: an event's kinds at even odds
    const o = kind === 'captive' ? dealCaptiveSale(s, pay, dealt!) : kind === 'relic' ? dealRelicSale(s, pay, dealt!) : kind === 'supply' ? dealSupply(s, pay, dealt) : dealLoan(s, pay, dealt);
    if (o.kind === 'supply') stampPay(s, o, pay.level);
    o.dealt = s.week; // D-1103 point 1179
    o.until = s.week + P.contracts.weeks - 1 + hashPick(`${s.seed}:${o.id}:weeks`, [-1, 0, 1]); // D-1103 point 1172 (the designer: "side quest expiration should be a random -1 0 +1 duration")
    s.contracts.offers.push(o);
  }
  if (s.contracts.offers.length > fresh0) ev.push({ t: 'info', text: `The Contracts Office: ${s.contracts.offers.length - fresh0} new offer${s.contracts.offers.length - fresh0 === 1 ? '' : 's'} (${s.contracts.offers.length} on the board).` });
}

// ------------------------------------------------------------ a request's pay: easy's gold share, the rest loot (D-1097 point 14, D-1100)

/**
 * D-1097 point 14, D-1100: a Supply pays easy's gold share of its price (70%) in gold and gives the rest to the loot engine, pulled when
 * the offer is dealt (D-0720's preload: the board shows what it pays). An offer has no difficulty: its loot reads easy's cap and
 * increased rarity (Claude's), its Unknowns at the board's threat level.
 */
function stampPay(s: GameState, o: SupplyOffer, level: number): void {
  if (o.faction) { // D-1124 (point 398, Claude's): a faction Supply pays the goods' worth in gold and its surplus S as a pull from the faction's table
    const worth = Math.round(o.qty * goldValue(o.good)), pull = factionLoot(s, o.faction.id, Math.max(0, o.price - worth), { difficulty: 'easy', level, deal: true, from: 'contract' });
    o.pay = { gold: worth + pull.gold, drops: pull.drops };
    o.text = o.text.replace(`${o.price} gold`, payWords(o));
    return;
  }
  const half = Math.round(o.price * goldShare('easy')), pull = loot(s, o.price - half, { odds: difficultyOdds('easy'), gold: goldChance('easy'), level, from: 'contract', difficulty: 'easy' }); // D-1100 point 28: a Supply reads easy's Gold chance
  o.pay = { gold: half + pull.gold, drops: pull.drops };
  o.text = o.text.replace(`${o.price} gold`, payWords(o));
}
/**
 * D-1177 (D-1103 point 692, the designer: "i thought the goal is to make it scale so its roughly proporitonal to the merc WP"): a loan pays
 * the merc it gets, its own week: W(its BASE level in the skill) x (1 + the row's Effectiveness) in gold, plus the surplus S as before. The
 * gold over the asked level's week.
 */
const loanWeek = (o: LoanOffer, level: number): number => Math.round(workW(level) * (1 + (o.target ?? 0)) * P.base.wpToGold);
export const loanOver = (o: LoanOffer, m: Merc): number => Math.max(0, loanWeek(o, Math.max(o.level, baseLevel(m, o.skill as SkillName))) - loanWeek(o, o.level));
/** Move a loan's fee (and a faction loan's gold) to `over` gold above the asked level's week. */
function setOver(o: LoanOffer, over: number): void {
  const d = over - (o.over ?? 0);
  o.fee += d;
  if (o.pay) o.pay.gold += d;
  if (over) o.over = over; else delete o.over;
}
/** An offer's pay in words: "60 gold + 3 wood + a 1★ recruit Unknown" (the whole price in gold on an offer with no pay stamped). */
export const payWords = (o: Offer): string =>
  o.kind === 'captive' || o.kind === 'relic' ? [`the ${o.kind}'s worth in gold`, ...(pullWords(o) ? [pullWords(o)] : [])].join(' + ')
    : o.pay ? [`${o.pay.gold} gold`, ...o.pay.drops.map(dropWords)].join(' + ') : o.kind === 'loan' ? `${o.fee} gold` : `${o.price} gold`;
/** Pay an accepted request: its gold, then its loot to the base (a lootbox opened at once, D-1099 point 8). Returns the gold paid. */
function payOffer(s: GameState, o: SupplyOffer | LoanOffer, ev: GameEvent[]): number {
  if (!o.pay) { const g = o.kind === 'loan' ? o.fee : o.price; earnGold(s, g); return g; }
  const gold = o.pay.gold + grantDrops(s, o.pay.drops, ev);
  earnGold(s, gold);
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

/** D-1103 point 1139: an offer the quest board lists as a side quest (point 1166, the designer: "merc loan quest is not currently shown in quest list? it should be in
 *  the "fetch quest" which should be renamed to side quests"): open, done this week, or a Merc loan accepted (its merc away, cancellable). */
export const sideShown = (o: Offer): boolean => o.status === 'open' || o.status === 'done' || (o.kind === 'loan' && o.status === 'accepted');

/** Choices on the Contracts Office screen (phase plan only). Open offers: accept (each way it can be filled) and decline; accepted loans: cancel.
 *  D-1103 points 1139, 1166: the quest board lists the same choices for its side quests, same ids. */
export function contractsChoices(s: GameState): Choice[] {
  const board = s.screen.name === 'board'; // D-1103 point 1166: every offer, a Merc loan too, is a side quest there
  if (s.phase !== 'plan' || (s.screen.name !== 'contracts' && !board) || !s.base.buildings[OFFICE]) return [];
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
        const cost = loanCost(s, m.id), over = loanOver(o, m), as: LoanOffer = { ...o, fee: o.fee + over, ...(o.pay ? { pay: { ...o.pay, gold: o.pay.gold + over } } : {}) }; // D-1177: this merc's week
        out.push({
          id: `cl${n}m${mercNo(s, m.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, unit: m.id },
          label: `Loan ${m.name} (${o.skill} ${baseLevel(m, o.skill as SkillName)}) to ${o.client} for the week: ${payWords(as)}${over ? ` (+${over} for its level over the ask)` : ''} + ${o.xp} ${o.skill} XP${cost.length ? `; ${cost.join('; ')}` : ''}`,
          preview: { gold: as.fee, over, xp: o.xp, skill: o.skill, away: m.name, unit: m.id, idles: homeJobsOf(s, m.id), cost },
        });
      }
    } else if (o.kind === 'captive') { // D-1137: sell a matching captive from the pens, for good
      for (const c of saleMatches(s, o)) {
        const p = salePay(o, captivePrice(c));
        out.push({
          id: `cc${n}u${idNum(c.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, unit: c.id },
          label: `Sell ${c.name} (${o.skill} ${baseLevel(c, o.skill as SkillName)}) to ${o.client} for ${captivePrice(c)} gold (its worth)${pullWords(o) ? ` + ${pullWords(o)}` : ''}, for good`,
          preview: { gold: p.gold, total: p.total, captive: c.id, worth: captivePrice(c) },
        });
      }
    } else if (o.kind === 'relic') { // D-1137: sell a relic of the Type, for good; D-1179: a held one comes off its unit
      for (const x of relicOfferMatches(s, o)) {
        const p = salePay(o, thingPrice(x)), where = x.holder ? holderOf(s, x)?.name ?? null : null;
        out.push({
          id: `cr${n}r${idNum(x.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, relic: x.id },
          label: `Sell ${x.name} (${x.type}) to ${o.client} for ${thingPrice(x)} gold (its worth)${pullWords(o) ? ` + ${pullWords(o)}` : ''}, for good${where ? `; it comes off ${where}` : ''}`,
          preview: { gold: p.gold, total: p.total, relic: x.id, worth: thingPrice(x), placedIn: where },
        });
      }
    }
    if (s.gold >= P.contracts.reroll) out.push({ id: `cd${n}`, label: `Reroll offer ${n} for ${P.contracts.reroll} gold (a new ${o.kind === 'loan' ? 'offer' : 'one'} next week; this one stands to week ${o.until ?? s.week})`, group: 'contracts', cmd: { t: 'declineOffer', offer: o.id } }); // D-1103 point 1120: was a free Decline
  }
  return out;
}

// ------------------------------------------------------------ commands

const take = (s: GameState, kind: Offer['kind'], gold: number): void => { s.contracts.taken[kind] = (s.contracts.taken[kind] ?? 0) + 1; s.contracts.taken.gold += gold; tally(s, 'contract'); };

/** Apply a ContractsCommand (already checked against choices()). */
export function applyContractsCommand(s: GameState, cmd: ContractsCommand, ev: GameEvent[]): void {
  if (cmd.t === 'brokerFill' || cmd.t === 'brokerReroll' || cmd.t === 'brokerAim' || cmd.t === 'brokerMark' || cmd.t === 'brokerFirst') return applyBrokerCommand(s, cmd, ev);
  const o = offerById(s, cmd.offer);
  if (!o) return err(ev, 'No such offer.');
  if (cmd.t === 'declineOffer') { // D-1103 point 1120: a reroll, the Broker's price
    if (s.gold < P.contracts.reroll) return err(ev, `A reroll costs ${P.contracts.reroll} gold.`);
    s.gold -= P.contracts.reroll; o.status = 'declined';
    ev.push({ t: 'info', text: `${o.client}'s offer is let go for ${P.contracts.reroll} gold: a new one comes next week.` }); return;
  }
  if (cmd.t === 'cancelLoan') {
    if (o.kind !== 'loan' || o.status !== 'accepted') return err(ev, 'That loan is not accepted.');
    const name = findMerc(s, o.unit ?? '')?.name ?? 'The merc';
    o.status = 'open';
    delete o.unit;
    if (o.kind === 'loan') setOver(o, 0); // D-1177: back to the asked level's fee
    ev.push({ t: 'info', text: `${name} stays home: the loan to ${o.client} is off.` });
    return;
  }
  if (o.status !== 'open') return err(ev, 'That offer is not open.');
  if (o.kind === 'supply') {
    if (stockOf(s, o.good) + 1e-9 < o.qty) return err(ev, `Short of ${o.good}.`);
    s.stock[o.good] = stockOf(s, o.good) - o.qty;
    payOffer(s, o, ev);
    o.status = 'done';
    const fav = payFavour(s, o.faction, `${o.client}'s Supply`); // D-1124: a request's free favour (10% of its surplus), on delivery
    o.result = `Delivered ${o.qty} ${o.good} to ${o.client} for ${payWords(o)}.${fav.length ? ` ${fav.join(' ')}` : ''}`;
    take(s, 'supply', o.price);
    ev.push({ t: 'contract', offer: o.id, kind: 'supply', gold: o.price, text: `${o.result} (gold ${s.gold})` });
    return;
  }
  if (o.kind === 'captive' || o.kind === 'relic') return sellToOffer(s, o, cmd, ev);
  if (o.kind === 'loan') {
    const m = findMerc(s, cmd.unit ?? '');
    if (m && !workFits(s, m)) return err(ev, workBlock(s, m)); // D-1103 point 1031: only the manpower limit's worth works
    if (!m || !loanCandidates(s, o).some(x => x.id === m.id)) return err(ev, 'That merc cannot take this loan.');
    o.status = 'accepted';
    o.unit = m.id;
    setOver(o, loanOver(o, m)); // D-1177: the merc's own week, not the asked level's
    ev.push({ t: 'info', text: `${m.name} will go to ${o.client} for the week (${payWords(o)} and ${o.xp} ${o.skill} XP at End week).` });
    bark(s, m, 'quest', ev); // D-1103 point 1313 (the designer: "merc should say their accept quest line when assigned to merc loans too")
    return;
  }
}

/**
 * D-1137: fill a faction's captive sale (a captive from the pens, for good: its card kept, D-1121) or relic request (a relic, for good; a
 * placed one leaves its slot): paid the thing's price in gold, then the stamped pull, then the free favour (10% of S) on delivery.
 */
function sellToOffer(s: GameState, o: CaptiveOffer | RelicOffer, cmd: Extract<ContractsCommand, { t: 'offer' }>, ev: GameEvent[]): void {
  let name: string, price: number, unit: string | undefined;
  if (o.kind === 'captive') {
    const c = saleMatches(s, o).find(x => x.id === cmd.unit);
    if (!c) return err(ev, 'That captive does not fill this sale.');
    name = c.name; price = captivePrice(c); unit = c.id;
    s.roster.fallen.push(goneCard(s, c, 'sold'));
    s.roster.pens = s.roster.pens.filter(x => x.id !== c.id);
    dropLessons(s, c.id);
  } else {
    const x = relicOfferMatches(s, o).find(r => r.id === cmd.relic);
    if (!x) return err(ev, 'That relic does not fill this request.');
    name = x.name; price = thingPrice(x);
    s.roster.relics = s.roster.relics.filter(r => r.id !== x.id); // for good; D-1179: a held relic comes off its unit with it (Relic.holder is the only record)
  }
  const gold = price + (o.pay?.gold ?? 0) + grantDrops(s, o.pay?.drops ?? [], ev);
  earnGold(s, gold);
  o.status = 'done';
  const fav = payFavour(s, o.faction, `${o.client}'s ${o.kind === 'captive' ? 'captive sale' : 'relic request'}`);
  o.result = `Sold ${name} to ${o.client} for ${price} gold${pullWords(o) ? ` + ${pullWords(o)}` : ''}.${fav.length ? ` ${fav.join(' ')}` : ''}`;
  take(s, o.kind, gold);
  ev.push({ t: 'contract', offer: o.id, kind: o.kind, gold, ...(unit ? { unit } : {}), text: `${o.result} (gold ${s.gold})` });
}

// ------------------------------------------------------------ the week

/**
 * Week step 7b (after the XP): each accepted Merc loan pays its fee and the skill XP to the merc that went, and ends. A loan whose
 * merc is gone (dismissed in the same week) falls through unpaid. D-1019, D-1035: the Broker's work of the week is paid as gold
 * (brokerGold; counted in the week's takings). Returns the report lines for every offer resolved this week,
 * the Supply ones done on accept included. XP goes through gainSkillXp, so the star cap, the unit's level and Morale apply.
 */
export function resolveContracts(s: GameState, ev: GameEvent[]): string[] {
  for (const o of s.contracts?.offers ?? []) {
    if (o.kind !== 'loan' || o.status !== 'accepted') continue;
    const m = findMerc(s, o.unit ?? '');
    o.status = 'done';
    if (!m) { o.result = `The loan to ${o.client} fell through: nobody went.`; continue; }
    const before = baseLevel(m, o.skill as SkillName);
    payOffer(s, o, ev); // D-1124: a faction loan's stamped pay (its week in gold, its surplus a faction pull), else the fee
    gainSkillXp(m, o.skill as SkillName, o.xp, ev, 'loan');
    const fav = payFavour(s, o.faction, `${m.name}'s loan`); // D-1124: a request's free favour, when the loan is worked
    o.result = `${m.name} worked ${o.skill} for ${o.client}: ${payWords(o)} and ${o.xp} XP${baseLevel(m, o.skill as SkillName) > before ? ` (${o.skill} reaches ${baseLevel(m, o.skill as SkillName)})` : ''}.${fav.length ? ` ${fav.join(' ')}` : ''}`;
    take(s, 'loan', o.fee);
    ev.push({ t: 'contract', offer: o.id, kind: 'loan', gold: o.fee, text: o.result });
  }
  return (s.contracts?.offers ?? []).filter(o => o.status === 'done' && o.result).map(o => `Contracts: ${o.result}`);
}
