// engine/contracts: the Contracts Office board (D-0405, D-0409; design/requests.md). Three offers a week, each a Supply, a Merc
// loan or a Relic buyer, dealt when the week begins from the Broker's last week of work (startNextWeek calls `dealBoard`).
//   Supply       deliver named home stock for gold above its value and below the Market's price. Delivered and paid on accept.
//   Merc loan    a merc whose BASE skill is at least the ask is away the whole week (its home Job idles); paid the fee and the
//                skill XP when the week resolves (`resolveContracts`, after the XP step). Cancel before End week gives the merc back.
//   Relic buyer  a relic of the asked Type at the star or better leaves for good for a fixed price. Paid on accept.
//   Captive buyer (D-0428) a captive from the pens with the asked BASE skill level (and the asked gender, race or trait, if any)
//                leaves for good for a fixed price above its floor. Paid on accept. Dealt only once the pens stand. It stays on the
//                board P.contracts.captiveWeeks weeks (D-0435), the rest of the board going each week, so a captive can be trained toward it.
// Terms are stamped when the offer is dealt: reassigning the Broker, accepting or reloading never changes them. The Broker's
// output (WP, last week's) scales what offers pay (P.contracts.payPerWp, capped). Thrall loans, prisoner orders and
// competitions stay cut (D-0428). Choice ids: ca<n> accept a Supply, cl<n>m<merc> loan merc m, cr<n>r<relic> sell relic r,
// cc<n>u<captive id number> sell a captive to a Captive buyer (D-0428), cx<n> cancel a loan, cd<n> decline (n = the offer's place on the board).

import { P, workW } from '../params';
import { COMMON_SKILLS, GENDERS, GOODS, RACES, RELIC_TYPES, type RelicType, type SkillName } from '../data';
import type { CaptiveOffer, Choice, ContractsCommand, ContractsState, GameEvent, GameState, LoanOffer, Merc, Offer, RelicOffer, SupplyOffer } from '../types';
import { chance, float, int, pick, weighted } from '../rng';
import { err, findMerc, hashPick, idNum, newId, round1, tally } from '../util';
import { activeNodes, buildingOutput, homeJobsOf, lessonsOf, ownGoods, resting, slotName, unlockedGoods } from '../base';
import { baseLevel, captiveFloorAt, captivePrice, floorOf, gainSkillXp, lessonWeeks, pensOpen, pitOutput, unknownValue } from '../roster';
import { starText } from '../text';
import { OFFICE, loansOf, offerById } from './read';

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

/** The Broker's pay factor from last week's output: x (1 + payPerWp * (output - 1)), between 1 and payCap (D-0405: output scales offers and pay). */
export function payFactor(s: GameState): number {
  const c = P.contracts;
  return Math.max(1, Math.min(c.payCap, 1 + c.payPerWp * (buildingOutput(s, OFFICE) - 1)));
}
/** Offers on the board now: the base three plus the card's "Fourth offer" / "Fifth offer" upgrades that are on. */
export function boardSize(s: GameState): number {
  const b = s.base.buildings[OFFICE], act = b ? activeNodes(s, b) : {};
  return P.contracts.offers + (act['special:Fourth offer'] ? 1 : 0) + (act['special:Fifth offer'] ? 1 : 0);
}
/** Why the office offers nothing this week ('' when it does), for both screens. */
export function closedReason(s: GameState): string {
  const b = s.base.buildings[OFFICE];
  if (!b) return 'The Contracts Office is not built (research it in the Library tree, then build it).';
  if (b.eff <= 0) return 'The Contracts Office is dark (its Prestige is short): enable it again.';
  if (!b.jobs[0]?.workers.length) return 'No Broker: assign a unit with Negotiation to the Broker Job. Offers come from a Broker\'s week of work.';
  if (buildingOutput(s, OFFICE) <= 0) return 'The Broker did no work last week (away or idle): offers come the week after a Broker works.';
  return '';
}

/**
 * A good's value as the Market prices it: the tier's frame (P.base.goodValueWp, 1 / 2 / 4 / 8 WP) x the WP peg. The Market's stall
 * (roster/restockMarket) sells at P.quest.marketMarkup x this, so the Supply is priced on the same frame: computed values
 * (goodValue) run above the frame for 40 of the 71 goods, and a Supply built on them would pay more than the Market charges.
 */
export const frameValue = (g: string): number => (P.base.goodValueWp[(GOODS[g]?.tier ?? 1) - 1] ?? 1) * P.base.wpToGold;
/** One unit of a good as a Supply pays: supplyMult x its frame value (scaled by the pay factor, held under maxMult), always under the Market's price (marketMarkup x). */
export function supplyUnit(g: string, factor: number): number {
  const c = P.contracts, value = frameValue(g);
  return Math.min(value * Math.min(c.maxMult, c.supplyMult * factor), value * P.quest.marketMarkup * 0.95);
}
/** A relic buyer's fixed price at the ask: relicMult x the Market floor at that star and level (scaled, held under maxMult x). */
export function relicPrice(star: number, level: number, factor: number): number {
  const c = P.contracts;
  return Math.round(unknownValue(star, level) * Math.min(c.maxMult, c.relicMult * factor));
}

/** The mercs who can take a loan now: BASE skill at the ask or better, at home (not in the planned squad, not on another loan, not resting as a Patient). */
export function loanCandidates(s: GameState, o: LoanOffer): Merc[] {
  const taken = new Set(loansOf(s).filter(x => x.id !== o.id).map(x => x.unit));
  return s.roster.mercs.filter(m => baseLevel(m, o.skill as SkillName) >= o.level && !s.quest.plan.squad.includes(m.id) && !taken.has(m.id) && !resting(s, m.id));
}
/** The relics that match a Relic buyer's ask: the Type and the star or better. */
export const relicMatches = (s: GameState, o: RelicOffer) => s.roster.relics.filter(r => r.type === o.type && r.star >= o.star);

/** D-0428: does a captive hold a Captive buyer's condition (its gender, its race, or a trait by name)? */
const holdsCond = (c: Merc, cond: CaptiveOffer['cond']): boolean => !cond || c.traits.some(t => t.name === cond.value && (cond.kind === 'trait' || t.kind === cond.kind));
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
/**
 * D-0435 (D-0428 item 6): the highest level, `want` at most and the skill's BASE level at least, that the Training Pit at its pace
 * now (the Trainers at home, pitOutput) takes a captive's skill to in the weeks a Captive buyer stands before its last
 * (P.contracts.captiveWeeks - 1 weeks of lessons). With no Trainer at work it is the BASE level: an ask a captive fills now.
 */
export function captiveReach(s: GameState, c: Merc, skill: SkillName, want: number): number {
  const base = baseLevel(c, skill), xp = Math.round(pitOutput(s) * P.captives.xpPerWp), weeks = P.contracts.captiveWeeks - 1;
  if (xp <= 0 || weeks <= 0) return base;
  for (let lv = Math.min(want, P.roster.maxLevel); lv > base; lv--) { const w = lessonWeeks(c, skill, lv, xp); if (w != null && w <= weeks) return lv; }
  return base;
}
/** A captive as the generator makes one, for the reach of a common skill (every captive holds it at 1★, Lv 1; D-0298). */
const freshCaptive = (skill: SkillName): Merc => ({ id: 'u0', name: 'a captive', captive: true, skills: { [skill]: { star: 1, level: 1, xp: 0 } } }) as unknown as Merc;

/**
 * D-0428 (the relic buyer's frame, D-0405/D-0418): a Captive buyer's fixed price from the captive floor at the ask (`floor`, see
 * dealCaptive) x captiveMult, x captiveCondMult with a condition, x the pay factor, held under maxMult.
 */
export function captiveBuyerPrice(floor: number, cond: boolean, factor: number): number {
  const c = P.contracts;
  return Math.round(floor * Math.min(c.maxMult, c.captiveMult * factor * (cond ? c.captiveCondMult : 1)));
}

// ------------------------------------------------------------ dealing the board

function dealSupply(s: GameState, factor: number): SupplyOffer {
  const c = P.contracts, id = newId(s, 'o');
  // the goods the base makes or holds or builds with (never a good nothing at home could ever fill)
  const made = Object.values(s.base.buildings).flatMap(b => unlockedGoods(s, b));
  const held = Object.entries(s.stock).filter(([, n]) => n > 0.5).map(([g]) => g);
  const goods = [...new Set([...made, ...held, ...ownGoods(s)])].filter(g => GOODS[g]).sort();
  const good = pick(s.rng, goods), wp = c.supplyWp[0] + float(s.rng) * (c.supplyWp[1] - c.supplyWp[0]);
  const qty = Math.max(1, Math.round(wp / (frameValue(good) / P.base.wpToGold))), price = Math.round(qty * supplyUnit(good, factor)), client = clientOf(s, id);
  return { id, kind: 'supply', status: 'open', client, good, qty, price, text: `${client} wants ${qty} ${good} for ${price} gold.` };
}
function dealLoan(s: GameState, factor: number): LoanOffer {
  const c = P.contracts, id = newId(s, 'o'), m = pick(s.rng, s.roster.mercs);
  const skill = pick(s.rng, Object.keys(m.skills) as SkillName[]), base = baseLevel(m, skill);
  const level = Math.min(P.roster.maxLevel, int(s.rng, 1, Math.max(1, base)) + (chance(s.rng, c.loanOver) ? 1 : 0));
  const fee = Math.round(workW(level) * P.base.wpToGold * c.loanFeeMult * factor), client = clientOf(s, id);
  return { id, kind: 'loan', status: 'open', client, skill, level, fee, xp: c.loanXp, text: `${client} needs a hand with ${skill} (Lv ${level} or better) for the week: ${fee} gold and ${c.loanXp} ${skill} XP for whoever goes.` };
}
function dealRelic(s: GameState, factor: number): RelicOffer {
  const c = P.contracts, id = newId(s, 'o'), own = s.roster.relics;
  const mine = own.length && chance(s.rng, c.relicOwnShare) ? pick(s.rng, own) : null;
  const type: RelicType = mine ? mine.type : pick(s.rng, RELIC_TYPES);
  const star = mine ? Math.max(1, Math.floor(mine.star * 2) / 2) : 1 + int(s.rng, 0, 4) / 2;
  const levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b), level = mine ? mine.level : levels[Math.floor(levels.length / 2)] ?? 1;
  const price = relicPrice(star, level, factor), client = clientOf(s, id);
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
function dealCaptive(s: GameState, factor: number): CaptiveOffer {
  const c = P.contracts, id = newId(s, 'o'), pens = s.roster.pens ?? [];
  const from = pens.length && chance(s.rng, c.captiveOwnShare) ? pick(s.rng, pens) : null;
  let skill: SkillName, level: number, cond: CaptiveOffer['cond'] = null;
  if (from) {
    skill = pick(s.rng, Object.keys(from.skills) as SkillName[]);
    level = captiveReach(s, from, skill, Math.max(2, baseLevel(from, skill) + int(s.rng, c.captiveUp[0], c.captiveUp[1])));
    if (chance(s.rng, c.captiveCond)) {
      const t = pick(s.rng, from.traits.filter(x => x.kind !== 'background'));
      cond = { kind: t.kind === 'gender' ? 'gender' : t.kind === 'race' ? 'race' : 'trait', value: t.name };
    }
  } else {
    skill = pick(s.rng, COMMON_SKILLS as readonly SkillName[]);
    const want = int(s.rng, c.captiveCommon[0], c.captiveCommon[1]);
    if (chance(s.rng, c.captiveCond)) cond = chance(s.rng, 0.5) ? { kind: 'gender', value: pick(s.rng, GENDERS) } : { kind: 'race', value: pick(s.rng, RACES) };
    const held = pens.filter(x => x.skills[skill] && holdsCond(x, cond));
    level = Math.max(...[freshCaptive(skill), ...held].map(x => captiveReach(s, x, skill, want)));
  }
  // D-0428 item 6, D-0437 (the price above the Market floor): the floor at the ask of the dearest captive in the pens that could fill it in
  // time (its own star, Unknown level and best BASE skill), else a fresh 1★ captive's from an Unknown at the roster's median level
  const fills = pens.filter(x => x.skills[skill] && holdsCond(x, cond) && captiveReach(s, x, skill, level) >= level);
  const levels = s.roster.mercs.map(m => m.level).sort((a, b) => a - b);
  const floor = fills.length ? Math.max(...fills.map(x => captiveFloorAt(x, level))) : floorOf(1, levels[Math.floor(levels.length / 2)] ?? 1, level);
  const price = captiveBuyerPrice(floor, !!cond, factor), client = clientOf(s, id), until = s.week + c.captiveWeeks - 1;
  const who = cond ? (cond.kind === 'gender' ? `a ${cond.value}` : cond.kind === 'race' ? `a ${cond.value}` : `one who is ${cond.value}`) : 'a captive';
  return { id, kind: 'captive', status: 'open', client, skill, level, cond, price, until, text: `${client} will pay ${price} gold for ${who} with ${skill} ${level} or better (BASE level), to keep. The offer stands through week ${until}.` };
}

/** D-0435: the open Captive buyers that stand into week `week` (dealt within P.contracts.captiveWeeks, the pens and the office still standing). */
export const standingBuyers = (s: GameState, week: number): CaptiveOffer[] =>
  s.base.buildings[OFFICE] && pensOpen(s) ? (s.contracts?.offers ?? []).filter((o): o is CaptiveOffer => o.kind === 'captive' && o.status === 'open' && o.until >= week) : [];

/**
 * D-0436: a kind's draw weight for a free place. kindWeights are each kind's share of the board's places week by week (D-0405,
 * requests.md: equal odds); a Captive buyer holds its place captiveWeeks weeks (D-0435), so it is drawn at its share / captiveWeeks
 * and, with no buyer filled or declined, holds a quarter of the places, the other kinds as many as a one-week offer would.
 */
const placeWeight = (k: string): number => P.contracts.kindWeights[k]! / (k === 'captive' ? P.contracts.captiveWeeks : 1);

/**
 * Week start (startNextWeek, after the events): the old board goes and the new one is dealt, a Broker's last week of work
 * deciding whether there is one. D-0435: an open Captive buyer stays until its last week (first on the board, taking one of its
 * places), whether or not the office deals this week. Draws from s.rng only when it deals, so a game with no office plays as it did without this module.
 */
export function dealBoard(s: GameState, ev: GameEvent[]): void {
  const closed = closedReason(s), kept = standingBuyers(s, s.week);
  s.contracts = { ...newContracts(), week: s.week, offers: kept, closed: s.base.buildings[OFFICE] ? closed : '' };
  if (closed || !s.base.buildings[OFFICE]) return;
  // D-0428: a Captive buyer only once the pens stand (before, the kinds and the draw are as they were)
  const factor = payFactor(s), kinds = Object.keys(P.contracts.kindWeights).filter(k => k !== 'captive' || pensOpen(s));
  for (let i = kept.length, n = boardSize(s); i < n; i++) {
    const kind = weighted(s.rng, kinds, placeWeight);
    s.contracts.offers.push(kind === 'supply' ? dealSupply(s, factor) : kind === 'loan' ? dealLoan(s, factor) : kind === 'captive' ? dealCaptive(s, factor) : dealRelic(s, factor));
  }
  ev.push({ t: 'info', text: `The Contracts Office: ${s.contracts.offers.length} offers on the board${kept.length ? ` (${kept.length} Captive buyer${kept.length === 1 ? '' : 's'} from earlier weeks)` : ''}.` });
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
        id: `ca${n}`, label: `Deliver ${o.qty} ${o.good} to ${o.client} for ${o.price} gold (stock ${round1(have)} → ${round1(have - o.qty)})`, group: 'contracts', cmd: { t: 'offer', offer: o.id },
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
          label: `Sell ${c.name} ${starText(c.star)} (${o.skill} ${baseLevel(c, o.skill as SkillName)}) to ${o.client} for ${o.price} gold, for good (Market floor ${floor})${c.pitSkill ? `; their ${c.pitSkill} lesson ends` : ''}`,
          preview: { gold: o.price, leaves: c.name, floor, unit: c.id, matches: captiveMatches(s, o).map(x => x.name) },
        });
      }
    } else {
      for (const r of relicMatches(s, o)) {
        const floor = unknownValue(r.star, r.level), where = r.slot ? slotName(s, r.slot) : null;
        out.push({
          id: `cr${n}r${idNum(r.id)}`, group: 'contracts', cmd: { t: 'offer', offer: o.id, relic: r.id },
          label: `Sell ${r.name} (${r.type} ${starText(r.star)}) to ${o.client} for ${o.price} gold, for good (Market floor ${floor})${where ? `; it leaves ${where}` : ''}`,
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
    s.gold += o.price;
    o.status = 'done';
    o.result = `Delivered ${o.qty} ${o.good} to ${o.client} for ${o.price} gold.`;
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
    s.gold += o.price;
    o.status = 'done';
    o.result = `Sold ${c.name} (${o.skill} ${baseLevel(c, o.skill as SkillName)}) to ${o.client} for ${o.price} gold.`;
    take(s, 'captive', o.price);
    ev.push({ t: 'contract', offer: o.id, kind: 'captive', gold: o.price, text: `${o.result} (gold ${s.gold})` });
    return;
  }
  const r = s.roster.relics.find(x => x.id === cmd.relic);
  if (!r || r.type !== o.type || r.star < o.star) return err(ev, 'That relic does not match the ask.');
  s.roster.relics = s.roster.relics.filter(x => x.id !== r.id); // permanent; a placed relic leaves its slot with it (Relic.slot is the only record)
  s.gold += o.price;
  o.status = 'done';
  o.result = `Sold ${r.name} (${r.type} ${starText(r.star)}) to ${o.client} for ${o.price} gold.`;
  take(s, 'relic', o.price);
  ev.push({ t: 'contract', offer: o.id, kind: 'relic', gold: o.price, text: `${o.result} (gold ${s.gold})` });
}

// ------------------------------------------------------------ the week

/**
 * Week step 7b (after the XP): each accepted Merc loan pays its fee and the skill XP to the merc that went, and ends. A loan whose
 * merc is gone (dismissed in the same week) falls through unpaid. Returns the report lines for every offer resolved this week,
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
    gainSkillXp(m, o.skill as SkillName, o.xp, ev);
    o.result = `${m.name} worked ${o.skill} for ${o.client}: ${o.fee} gold and ${o.xp} XP${baseLevel(m, o.skill as SkillName) > before ? ` (${o.skill} reaches ${baseLevel(m, o.skill as SkillName)})` : ''}.`;
    take(s, 'loan', o.fee);
    ev.push({ t: 'contract', offer: o.id, kind: 'loan', gold: o.fee, text: o.result });
  }
  return (s.contracts?.offers ?? []).filter(o => o.status === 'done' && o.result).map(o => `Contracts: ${o.result}`);
}
