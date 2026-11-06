// engine/craft: the Artisans' Hall's Crafting desk (D-0403, D-0409; design/crafting.md). One bench for every wing: a request wants
// exact element sums, the player picks up to three Materials whose sums hit it while keeping the stars high, and the Artisans'
// work points do the labour.
//   Materials   one element (amount 1-3), a base star (becomes the Craftsmanship), 0-3 qualities, 0-1 trait. They come from the
//               Market's stall (rotates every week) and from won quests (unidentified; the engine identifies them, no player choice).
//   Requests    3 (4 with the upgrade) a week per open wing, 1-2 elements with exact amounts, an optional quality bonus or trait.
//               Mostly dealt at random, P.craft.fromShelf of them built from the shelf so one is fillable. Dealt at week start.
//   Bench       up to 3 picks; Craftsmanship = the average effective star (a trait multiplies its Material's star by the skill the
//               request tests). "Suggest a set" fills the best exact set. A reroll (one orb, bought at the Market) redraws a
//               Material's qualities only, with the Path-of-Exile risk: the new ones replace the old, even if worse.
//   Labour      Craft queues the job (Materials spent, pay stamped). At End week the Artisans' output (WP) finishes the queue,
//               oldest first, a craft carrying over weeks if the labour is short (D-0419); delivery pays gold. Crafts are exempt
//               from weekly output events (they scale goods production only: events/outputMult), D-0406.
// Choice ids: kt<n> tab, kq<id> select a request, kp<id> pick/unpick, kc clear, ks suggest, kr<id> reroll, kf craft, kx<id> cancel,
// kb<id> buy, ko buy an orb, kv<id> sell, ki identify. Draws come only from s.rng and only once the Hall stands, so a game
// without a Hall plays exactly as before.

import { P } from '../params';
import { JOBS, type SkillName } from '../data';
import type { Choice, CraftCommand, CraftGroup, CraftJob, CraftMat, CraftQuality, CraftRequest, CraftState, GameEvent, GameState, Merc } from '../types';
import { chance, int, pick, shuffle, weighted, type RngState } from '../rng';
import { err, findUnit, hashPick, idNum, newId, round1, tally } from '../util';
import { activeNodes, activeSlots, jobOutput } from '../base';
import { baseLevel, gainSkillXp } from '../roster';
import { awayIds } from '../contracts/read';
import { CLIENTS, GROUPS, GROUP_IDS, NODES, groupOf, type GroupDef, type TraitDef } from './data';
import { HALL, shelfOf } from './read';

export { GROUPS, GROUP_IDS, NODES, groupOf } from './data';
export { HALL, shelfOf } from './read';
export type { GroupDef, QualityDef, TraitDef, TypeDef } from './data';

export function newCraft(): CraftState {
  return { week: 0, opened: false, tab: 'Pieces', shelf: [], market: [], orbsForSale: 0, buys: 0, orbs: 0, requests: [], bench: { request: null, picks: [] }, queue: [], taken: { crafts: 0, gold: 0 }, closed: '' };
}

const EPS = 1e-9;
const idx = (r: RngState, weights: readonly number[]): number => weighted(r, weights.map((_, i) => i), i => weights[i]!);
const stars = (n: number): string => `★${round1(n)}`;

// ------------------------------------------------------------ reads

/** The Hall's active upgrade nodes ({} when it is not built). */
function hallNodes(s: GameState): Record<string, number> {
  const b = s.base.buildings[HALL];
  return b ? activeNodes(s, b) : {};
}
/** Why the desk offers nothing ('' when it does), for both screens. */
export function closedReason(s: GameState): string {
  const b = s.base.buildings[HALL];
  if (!b) return "The Artisans' Hall is not built (research it in the Library tree, then build it).";
  if (b.eff <= 0) return "The Artisans' Hall is dark (its Prestige is short): enable it again.";
  return '';
}
/** The wings open on the desk now: Pieces from Build, the others when their upgrade node is on (the card's "Goods wing" / "Inspirations wing"). */
export function openGroups(s: GameState): CraftGroup[] {
  if (closedReason(s)) return [];
  const act = hallNodes(s);
  return GROUPS.filter(g => !g.wing || (act[g.wing] ?? 0) > 0).map(g => g.id);
}
/** The wings still locked, each with the upgrade that opens it (for the tab line). */
export const lockedGroups = (s: GameState): { group: CraftGroup; node: string }[] =>
  GROUPS.filter(g => g.wing && !openGroups(s).includes(g.id)).map(g => ({ group: g.id, node: g.wing!.replace(/^special:/, '') }));

export const shelfCap = (s: GameState): number => P.craft.shelf + ((hallNodes(s)[NODES.largerShelf] ?? 0) > 0 ? P.craft.shelfUp : 0);
export const requestCount = (s: GameState): number => P.craft.requests + ((hallNodes(s)[NODES.fourthRequest] ?? 0) > 0 ? P.craft.requestsUp : 0);
export const orbStock = (s: GameState): number => P.craft.orbsForSale + ((hallNodes(s)[NODES.rerollSupply] ?? 0) > 0 ? P.craft.orbsForSaleUp : 0);
/** Materials and orbs are bought at the Market (D-0403): the building must stand. */
export const marketOpen = (s: GameState): boolean => !!s.base.buildings.Market;

/** The Hall's Artisans at home (in their active slots, not on the quest or on a Merc loan). */
export function artisans(s: GameState): Merc[] {
  const b = s.base.buildings[HALL];
  if (!b || !b.jobs[0]) return [];
  const away = new Set(awayIds(s));
  return b.jobs[0].workers.slice(0, activeSlots(hallNodes(s), 0, HALL)).filter(id => !away.has(id)).map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
}
/** The best BASE level in a skill among the Artisans (the tier gate, design/crafting.md). 0 when none holds it. */
export const bestBase = (s: GameState, skill: string): number => Math.max(0, ...artisans(s).map(m => baseLevel(m, skill as SkillName)));
/** WP of labour the Artisans would make if the week resolved now (the Job board's per-unit numbers summed; a taught student is not counted). */
export function labourNow(s: GameState): number {
  const b = s.base.buildings[HALL];
  if (!b || b.eff <= 0) return 0;
  return round1(artisans(s).reduce((a, m) => a + jobOutput(s, m.id, HALL, 0), 0));
}
/** WP the queue still needs, and the weeks the Artisans' labour as it stands takes to clear it (null: no labour). */
export function queueWork(s: GameState): { wp: number; weeks: number | null } {
  const wp = round1(s.craft.queue.reduce((a, j) => a + (j.labour - j.done), 0)), lab = labourNow(s);
  return { wp, weeks: wp <= EPS ? 0 : lab > EPS ? Math.ceil(wp / lab - EPS) : null };
}

/**
 * Weeks until a craft of `labour` WP queued now is delivered at the Artisans' labour as it stands (the queue ahead is done first);
 * null with no labour. (D-0419: both UIs show it on the Craft button.)
 */
export function etaWeeks(s: GameState, labour: number): number | null {
  const lab = labourNow(s);
  return lab > EPS ? Math.max(1, Math.ceil((queueWork(s).wp + labour) / lab - EPS)) : null;
}
/** The same for each craft in the queue, in queue order (null: no labour). */
export function queueEtas(s: GameState): (number | null)[] {
  const lab = labourNow(s);
  let ahead = 0;
  return s.craft.queue.map(j => { ahead += j.labour - j.done; return lab > EPS ? Math.max(1, Math.ceil(ahead / lab - EPS)) : null; });
}
export const etaText = (w: number | null): string => (w == null ? 'no Artisan labour' : w <= 1 ? 'delivers at End week' : `delivers in about ${w} weeks`);

// -- Materials: text, worth, prices

/** A trait's rule as the group's table words it ('x1.2 in Smithing, x0.6 in Tailoring'); '' for no trait. */
export const traitText = (group: CraftGroup, trait: string | null): string => (trait ? groupOf(group).traits.find((t: TraitDef) => t.name === trait)?.text ?? '' : '');
/** A shelf's Materials by element in the group's order, each sorted by amount then star (D-0403 §2): both UIs list them so. */
export function groupedMats(mats: CraftMat[], group: CraftGroup): { element: string; mats: CraftMat[] }[] {
  return groupOf(group).elements.map(element => ({ element, mats: mats.filter(m => m.element === element).sort((a, b) => b.amount - a.amount || b.star - a.star) })).filter(g => g.mats.length);
}
/** What stops a Market purchase of a stall offer ('' when it can be bought): the Market, the week's buys, the shelf, the gold. */
export function buyBlock(s: GameState, o: { mat: CraftMat; price: number }): string {
  const c = s.craft;
  return !marketOpen(s) ? 'Build the Market to buy Materials.'
    : c.buys >= P.craft.buyMax ? `Only ${P.craft.buyMax} buys a week.`
    : c.shelf.length >= shelfCap(s) ? 'The shelf is full: sell a Material first.'
    : s.gold < o.price ? `Short of gold (${o.price}).` : '';
}
export const orbBlock = (s: GameState): string =>
  !marketOpen(s) ? 'Build the Market to buy orbs.' : s.craft.orbsForSale < 1 ? 'No orbs on sale this week.' : s.gold < P.craft.orbPrice ? `Short of gold (${P.craft.orbPrice}).` : '';
/** What a request needs from the crew before it can be queued: the tier's BASE skill gate among the Artisans. */
export function requestGate(s: GameState, req: CraftRequest): { need: number; have: number; ok: boolean } {
  const need = P.craft.tierLevels[req.tier - 1]!, have = bestBase(s, req.skill);
  return { need, have, ok: have >= need };
}

export function matText(m: CraftMat): string {
  const rest = m.known ? [m.quals.map(q => `${q.q}★${q.star}`).join(' ') || 'no qualities', ...(m.trait ? [m.trait] : [])] : ['unidentified'];
  return `${m.element} ${m.amount} ${stars(m.star)} · ${rest.join(' · ')}`;
}
/** A Material's worth in gold: amount, base star, qualities and trait (sketch, P.craft). */
export function matValue(m: CraftMat): number {
  const c = P.craft;
  return Math.round(c.valuePerPoint * m.amount * (1 + c.starStep * (m.star - 1)) + c.qualValue * m.quals.reduce((a, q) => a + q.star, 0) + (m.trait ? c.traitValue : 0));
}
export const buyPrice = (m: CraftMat): number => Math.max(1, Math.round(matValue(m) * P.craft.marketMarkup));
export const sellPrice = (m: CraftMat): number => Math.round(matValue(m) * P.craft.sellShare);

// -- the bench

/** A trait's multiplier on its Material's star for the skill a request tests (1 when the trait does not speak to it). */
export function traitMult(group: CraftGroup, trait: string | null, skill: string): number {
  const t = trait ? groupOf(group).traits.find((x: TraitDef) => x.name === trait) : undefined;
  return t?.mult[skill as SkillName] ?? 1;
}

export interface BenchEval {
  picks: CraftMat[];
  sum: Record<string, number>;
  off: number;              // element points off the request, over and under together
  exact: boolean;
  traitOk: boolean;         // the requested trait (if any) is among the picks
  gate: { need: number; have: number; ok: boolean }; // the tier's BASE skill gate among the Artisans
  craftsmanship: number;    // the average effective star
  stars: number[];          // each pick's effective star (base star x its trait's multiplier for the skill tested), in pick order
  qavg: number;             // the bonus quality's average star over the picks (0 with no bonus ask)
  bonusMet: boolean;
  ok: boolean;              // can be queued now
  why: string;              // the first thing in the way ('' when ok)
  pay: number;
  labour: number;           // WP
}

/** The bench against a request: sums, Craftsmanship, the bonus, the gate, the pay and labour, and why it cannot be queued. */
export function evalBench(s: GameState, req: CraftRequest, picks: CraftMat[]): BenchEval {
  const c = P.craft, sum: Record<string, number> = {};
  for (const m of picks) sum[m.element] = (sum[m.element] ?? 0) + m.amount;
  let off = 0;
  for (const e of new Set([...Object.keys(req.need), ...Object.keys(sum)])) off += Math.abs((sum[e] ?? 0) - (req.need[e] ?? 0));
  const exact = picks.length > 0 && off === 0, traitOk = !req.trait || picks.some(m => m.trait === req.trait);
  const gate = { need: c.tierLevels[req.tier - 1]!, have: bestBase(s, req.skill), ok: false };
  gate.ok = gate.have >= gate.need;
  // a requested trait counts x1: the request turns its penalty into a requirement (D-0403 §2)
  const eff = (m: CraftMat): number => m.star * (m.trait && m.trait === req.trait ? 1 : traitMult(m.group, m.trait, req.skill));
  const stars = picks.map(eff);
  const craftsmanship = picks.length ? stars.reduce((a, b) => a + b, 0) / picks.length : 0;
  const qavg = req.bonus && picks.length ? picks.reduce((a, m) => a + (m.quals.find(q => q.q === req.bonus!.q)?.star ?? 0), 0) / picks.length : 0;
  const bonusMet = !!req.bonus && qavg + EPS >= req.bonus.min;
  const pay = exact && traitOk ? Math.round(req.points * c.payPerPoint * c.tierPay[req.tier - 1]! * (1 + c.payPerStar * Math.max(0, craftsmanship - 1)) * (bonusMet ? c.bonusMult : 1)) : 0;
  const labour = round1(req.points * c.labourPerPoint);
  const why = req.status !== 'open' ? 'This request is already queued.'
    : !picks.length ? 'Add Materials.'
    : !exact ? `Off by ${off} element point${off === 1 ? '' : 's'}: ${Object.entries(req.need).map(([e, n]) => `${e} ${sum[e] ?? 0}/${n}`).join(', ')}${Object.keys(sum).filter(e => !(e in req.need)).map(e => `, ${e} ${sum[e]}/0`).join('')}.`
    : !traitOk ? `The request needs a ${req.trait} Material.`
    : !gate.ok ? `Tier ${'I'.repeat(req.tier)} needs an Artisan with BASE ${req.skill} ${gate.need} (best: ${gate.have}).`
    : s.craft.queue.length >= c.queueMax ? `The queue is full (${c.queueMax} crafts): wait for labour or cancel one.` : '';
  return { picks, sum, off, exact, traitOk, gate, craftsmanship, stars, qavg, bonusMet, ok: !why, why, pay, labour };
}

/** The bench's picks as Materials (in the order picked; ones that left the shelf are dropped). */
export const benchPicks = (s: GameState): CraftMat[] => s.craft.bench.picks.map(id => s.craft.shelf.find(m => m.id === id)).filter((m): m is CraftMat => !!m);
export const requestOf = (s: GameState, id: string | null): CraftRequest | undefined => (id ? s.craft.requests.find(r => r.id === id) : undefined);

/**
 * Suggest a set (D-0403 §4, D-0394's Repeat best): the exact set of identified shelf Materials (up to P.craft.picks) with the best pay
 * (the bonus counts), fewest picks, then the oldest Materials. null when the shelf holds none.
 */
export function suggestSet(s: GameState, req: CraftRequest): CraftMat[] | null {
  const cand = shelfOf(s, req.group).filter(m => m.known && (req.need[m.element] ?? 0) >= m.amount);
  let best: { picks: CraftMat[]; pay: number } | null = null;
  const rec = (start: number, cur: CraftMat[], sum: Record<string, number>): void => {
    if (cur.length) {
      const ev = evalBench(s, req, cur);
      if (ev.exact && ev.traitOk && (!best || ev.pay > best.pay || (ev.pay === best.pay && cur.length < best.picks.length))) best = { picks: cur.slice(), pay: ev.pay };
    }
    if (cur.length >= P.craft.picks) return;
    for (let i = start; i < cand.length; i++) {
      const m = cand[i]!;
      if ((sum[m.element] ?? 0) + m.amount > (req.need[m.element] ?? 0)) continue;
      sum[m.element] = (sum[m.element] ?? 0) + m.amount;
      cur.push(m);
      rec(i + 1, cur, sum);
      cur.pop();
      sum[m.element]! -= m.amount;
    }
  };
  rec(0, [], {});
  return best ? (best as { picks: CraftMat[] }).picks : null;
}
/** Can the shelf fill this request exactly now (the request list's marker)? */
export const fillable = (s: GameState, req: CraftRequest): boolean => req.status === 'open' && !!suggestSet(s, req);

// ------------------------------------------------------------ rolling Materials and requests

function rollQuals(s: GameState, g: GroupDef): CraftQuality[] {
  const n = idx(s.rng, P.craft.qualCountWeights), out: CraftQuality[] = [];
  while (out.length < n) {
    const q = weighted(s.rng, g.qualities.filter(x => !out.some(o => o.q === x.name)), x => x.weight);
    out.push({ q: q.name, star: 1 + idx(s.rng, P.craft.qualStarWeights) });
  }
  return out;
}
const rollTrait = (s: GameState, g: GroupDef): string | null => (g.traits.length && chance(s.rng, P.craft.traitChance) ? weighted(s.rng, g.traits, t => t.weight).name : null);

/** A new Material of a group. `known` false: a quest drop, its qualities and trait are rolled when it is identified. */
export function rollMat(s: GameState, group: CraftGroup, known = true): CraftMat {
  const g = groupOf(group), id = newId(s, 'mt');
  const element = pick(s.rng, g.elements), amount = int(s.rng, 1, 3), star = 1 + idx(s.rng, P.craft.starWeights);
  return { id, group, element, amount, star, quals: known ? rollQuals(s, g) : [], trait: known ? rollTrait(s, g) : null, known };
}

const tierName = (t: number): string => 'I'.repeat(t);
const an = (w: string): string => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
function requestText(r: Omit<CraftRequest, 'text'>): string {
  const need = Object.entries(r.need).map(([e, n]) => `${e} ${n}`).join(' + ');
  return `${r.client} wants ${an(r.type)} (${need})${r.bonus ? `, bonus: ${r.bonus.q} average ${stars(r.bonus.min)} or better` : ''}${r.trait ? `, must include a ${r.trait} Material` : ''} · Tier ${tierName(r.tier)} ${r.skill}`;
}

/** One request of a wing; `fromShelf` builds the target from known Materials on the shelf, so it is fillable. */
function dealRequest(s: GameState, group: CraftGroup, fromShelf: boolean): CraftRequest {
  const c = P.craft, g = groupOf(group), id = newId(s, 'cq');
  const tier = (1 + idx(s.rng, c.tierWeights)) as 1 | 2 | 3, type = weighted(s.rng, g.types, t => t.weight);
  const [lo, hi] = c.tierMats[tier - 1]!, k = int(s.rng, lo, hi);
  let need: Record<string, number> | null = null;
  if (fromShelf) {
    const pool = shuffle(s.rng, shelfOf(s, group).filter(m => m.known));
    // the first k Materials (in the shuffled order) whose elements stay within two kinds
    const take: CraftMat[] = [];
    for (const m of pool) {
      if (take.length >= k) break;
      if (new Set([...take.map(x => x.element), m.element]).size <= 2) take.push(m);
    }
    if (take.length === k) { need = {}; for (const m of take) need[m.element] = (need[m.element] ?? 0) + m.amount; }
  }
  if (!need) { // random: k Materials' worth of at most two elements
    for (let guard = 0; guard < 50 && !need; guard++) {
      const t: Record<string, number> = {};
      for (let i = 0; i < k; i++) { const e = pick(s.rng, g.elements); t[e] = (t[e] ?? 0) + int(s.rng, 1, 3); }
      if (Object.keys(t).length <= 2) need = t;
    }
    need ??= { [g.elements[0]!]: int(s.rng, 2, 4) };
  }
  const bonus = chance(s.rng, c.bonusChance) ? { q: weighted(s.rng, g.qualities, x => x.weight).name, min: pick(s.rng, c.bonusMin[tier - 1]!) } : null;
  const trait = !fromShelf && g.traits.length && chance(s.rng, c.traitAsk[tier - 1]!) ? weighted(s.rng, g.traits, t => t.weight).name : null;
  const base = { id, group, type: type.name, skill: type.skill, tier, need, points: Object.values(need).reduce((a, b) => a + b, 0), bonus, trait, client: hashPick(`${s.seed}:${id}:client`, CLIENTS), status: 'open' as const };
  return { ...base, text: requestText(base) };
}

// ------------------------------------------------------------ the shelf

/** Add a Material to the shelf; one that does not fit is sold at once. Returns true if it stayed. */
function shelve(s: GameState, m: CraftMat, ev: GameEvent[], what: string): boolean {
  if (s.craft.shelf.length >= shelfCap(s)) {
    const gold = sellPrice(m);
    s.gold += gold;
    ev.push({ t: 'craft', kind: 'sold', text: `${what}: the shelf is full, so the ${m.element} ${m.amount} ${stars(m.star)} sold for ${gold} gold.`, gold });
    return false;
  }
  s.craft.shelf.push(m);
  return true;
}
/** Roll an unidentified Material's qualities and trait (the engine's draw, no player choice). */
function identify(s: GameState, m: CraftMat): void {
  const g = groupOf(m.group);
  m.quals = rollQuals(s, g);
  m.trait = rollTrait(s, g);
  m.known = true;
  tally(s, 'identify');
}

// ------------------------------------------------------------ the week

/** The Hall was just built (step() calls it after a build): the first shelf, orbs, board and stall. */
export function openHall(s: GameState, ev: GameEvent[]): void {
  if (s.craft.opened || closedReason(s)) return;
  dealCraftWeek(s, ev);
}

/**
 * Week start (startNextWeek, after the Contracts Office's deal): the old board and stall go, the bench clears, and each open wing gets
 * `requestCount` requests (P.craft.fromShelf built from the shelf) and its stall of Materials. The shelf, the orbs and the queue stay.
 * Draws nothing without a lit Hall.
 */
export function dealCraftWeek(s: GameState, ev: GameEvent[]): void {
  const c: CraftState = s.craft = { ...s.craft, week: s.week, market: [], requests: [], buys: 0, orbsForSale: 0, bench: { request: null, picks: [] }, taken: { crafts: 0, gold: 0 }, closed: s.base.buildings[HALL] ? closedReason(s) : '' };
  const groups = openGroups(s);
  if (!groups.length) return;
  if (!c.opened) { // the Hall is lit for the first time: its first shelf and orb
    c.opened = true;
    c.orbs += P.craft.startOrbs;
    for (let i = 0; i < P.craft.startShelf; i++) c.shelf.push(rollMat(s, 'Pieces'));
  }
  if (!groups.includes(c.tab)) c.tab = groups[0]!;
  c.orbsForSale = orbStock(s);
  for (const g of groups) {
    for (let i = 0; i < requestCount(s); i++) c.requests.push(dealRequest(s, g, i < P.craft.fromShelf));
    for (let i = 0; i < P.craft.marketSize; i++) { const mat = rollMat(s, g); c.market.push({ mat, price: buyPrice(mat) }); }
  }
  ev.push({ t: 'info', text: `The Crafting desk: ${c.requests.length} client requests on the board.` });
}

/**
 * A Hall upgrade was just bought, or the Hall came back from dark with its week undealt (step() calls it): a new wing gets its board and stall now (not a week later), and "Fourth request"
 * adds the missing request. The shelf-built request only comes with a fresh deal. Draws only for what is missing.
 */
export function syncDesk(s: GameState, ev: GameEvent[]): void {
  const c = s.craft;
  if (!c.opened || closedReason(s)) return;
  // the week was dealt while the Hall was dark (an empty desk): lit again, it gets the week's deal now, as a fresh week would
  const relit = !!c.closed;
  if (relit) { c.closed = ''; c.orbsForSale = orbStock(s); }
  let added = 0;
  for (const g of openGroups(s)) {
    for (let i = c.requests.filter(r => r.group === g).length; i < requestCount(s); i++) { c.requests.push(dealRequest(s, g, relit && i < P.craft.fromShelf)); added++; }
    if (!c.market.some(o => o.mat.group === g)) for (let i = 0; i < P.craft.marketSize; i++) { const mat = rollMat(s, g); c.market.push({ mat, price: buyPrice(mat) }); }
  }
  if (added) ev.push({ t: 'info', text: `The Crafting desk: ${added} more client request${added === 1 ? '' : 's'} on the board.` });
}

/** Quest drops (bankRun calls it on a win): unidentified Materials of the open wings, once the Hall stands. */
export function dropMaterials(s: GameState, ev: GameEvent[]): void {
  const groups = openGroups(s);
  if (!groups.length || !s.craft.opened) return;
  let kept = 0;
  for (let i = 0; i < P.craft.dropsWin; i++) if (shelve(s, rollMat(s, pick(s.rng, groups), false), ev, 'Quest drop')) kept++;
  if (kept) ev.push({ t: 'craft', kind: 'dropped', text: `The quest dropped ${kept} Material${kept === 1 ? '' : 's'} for the Artisans' Hall (unidentified).` });
}

/**
 * Week step 7c (after the Contracts Office): the Artisans' output this week (WP, base.output) goes to the queue, oldest first; a
 * craft it finishes is delivered for its stamped pay, and gives the best Artisan in its skill some skill XP. What the queue cannot
 * use is lost (like any idle work). Returns the report lines.
 */
export function resolveCraft(s: GameState, ev: GameEvent[]): string[] {
  const b = s.base.buildings[HALL], c = s.craft, lines: string[] = [];
  if (!b || !c) return lines;
  let labour = b.eff > 0 ? s.base.output[HALL] ?? 0 : 0;
  const total = labour, still: CraftJob[] = [];
  for (const j of c.queue) {
    const take = Math.min(labour, j.labour - j.done);
    j.done += take;
    labour -= take;
    if (j.labour - j.done > EPS) { still.push(j); continue; }
    s.gold += j.pay;
    c.taken.crafts++;
    c.taken.gold += j.pay;
    tally(s, 'craft');
    const smith = artisansAtHome(s).sort((x, y) => baseLevel(y, j.skill as SkillName) - baseLevel(x, j.skill as SkillName))[0];
    if (smith && baseLevel(smith, j.skill as SkillName) > 0) gainSkillXp(smith, j.skill as SkillName, P.craft.skillXp, ev);
    const text = `Delivered ${an(j.type)} to ${j.client}: Craftsmanship ${stars(j.craftsmanship)}${j.bonusMet ? ', bonus met' : ''}, ${j.pay} gold.`;
    ev.push({ t: 'craft', kind: 'delivered', text, gold: j.pay });
    lines.push(`Crafting: ${text}`);
  }
  c.queue = still;
  if (c.queue.length) lines.push(`Crafting: ${c.queue.length} craft${c.queue.length === 1 ? '' : 's'} still in the queue (${round1(c.queue.reduce((a, j) => a + j.labour - j.done, 0))} WP to go).`);
  if (labour > EPS && total > EPS) lines.push(`Crafting: ${round1(labour)} of ${round1(total)} WP of the Artisans' labour went unused (the queue was empty).`);
  return lines;
}
/** Everyone in the Hall's Job slots (the best Artisan gets the skill XP even if the quest took them). */
function artisansAtHome(s: GameState): Merc[] {
  const b = s.base.buildings[HALL];
  return (b?.jobs[0]?.workers ?? []).map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
}

// ------------------------------------------------------------ choices

const rid = (id: string): string => idNum(id);

/** Choices on the Crafting desk (phase plan only). */
export function craftChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'craft' || closedReason(s)) return [];
  const c = s.craft, out: Choice[] = [], groups = openGroups(s), tab = groups.includes(c.tab) ? c.tab : groups[0]!;
  if (!groups.length) return out;
  const req = requestOf(s, c.bench.request), picks = benchPicks(s);
  // tabs: every other open wing (a locked wing is shown on the screen with the upgrade that opens it)
  groups.forEach((g, i) => { if (g !== tab) out.push({ id: `kt${i + 1}`, label: `Open the ${g} tab`, group: 'craft', cmd: { t: 'craftTab', group: g } }); });
  // the week's requests of this wing
  for (const r of c.requests.filter(x => x.group === tab && x.status === 'open' && x.id !== c.bench.request)) {
    const fill = fillable(s, r);
    out.push({
      id: `kq${rid(r.id)}`, group: 'craft', cmd: { t: 'craftSelect', request: r.id },
      label: `Work on: ${r.text}${fill ? ' (your shelf can fill it)' : ''}`, preview: { request: r.id, fillable: fill, points: r.points },
    });
  }
  // the bench
  if (req && req.group === tab && req.status === 'open') {
    for (const m of shelfOf(s, tab).filter(x => x.known)) {
      const on = c.bench.picks.includes(m.id);
      if (on || picks.length < P.craft.picks) out.push({ id: `kp${rid(m.id)}`, label: `${on ? 'Take off the bench' : 'Put on the bench'}: ${matText(m)}`, group: 'craft', cmd: { t: 'craftPick', mat: m.id } });
    }
    if (picks.length) out.push({ id: 'kc', label: 'Clear the bench', group: 'craft', cmd: { t: 'craftClear' } });
    const sug = suggestSet(s, req);
    if (sug) {
      const ev = evalBench(s, req, sug);
      out.push({ id: 'ks', label: `Suggest a set: ${sug.map(m => `${m.element} ${m.amount} ${stars(m.star)}`).join(' + ')} → Craftsmanship ${stars(ev.craftsmanship)}${ev.bonusMet ? ' with the bonus' : ''}, ${ev.pay} gold`, group: 'craft', cmd: { t: 'craftSuggest' }, preview: { picks: sug.map(m => m.id), pay: ev.pay, craftsmanship: round1(ev.craftsmanship) } });
    }
    if (c.orbs > 0) for (const m of picks) {
      out.push({ id: `kr${rid(m.id)}`, label: `Reroll the qualities of ${matText(m)} (1 orb, ${c.orbs} owned; risky: the new ones replace the old)`, group: 'craft', cmd: { t: 'craftReroll', mat: m.id }, preview: { orbs: c.orbs, old: m.quals } });
    }
    const ev = evalBench(s, req, picks);
    if (ev.ok) {
      const q = queueWork(s), lab = labourNow(s), eta = etaWeeks(s, ev.labour);
      out.push({
        id: 'kf', group: 'craft', cmd: { t: 'craftMake' },
        label: `Craft it: ${req.type} for ${req.client}, Craftsmanship ${stars(ev.craftsmanship)}${ev.bonusMet ? ' with the bonus' : ''}, pays ${ev.pay} gold on delivery; ${ev.labour} WP of labour (the Artisans make ${lab} WP a week, ${q.wp} WP queued ahead): ${etaText(eta)}`,
        preview: { pay: ev.pay, labour: ev.labour, craftsmanship: round1(ev.craftsmanship), bonusMet: ev.bonusMet, labourNow: lab, queued: q.wp, eta },
      });
    }
  }
  // the queue
  for (const j of c.queue) out.push({ id: `kx${rid(j.id)}`, label: `Cancel the queued ${j.type} for ${j.client} (${round1(j.done)}/${j.labour} WP done; the Materials return, the labour is lost)`, group: 'craft', cmd: { t: 'craftCancel', job: j.id } });
  // identify
  if (c.shelf.some(m => !m.known)) out.push({ id: 'ki', label: `Identify ${c.shelf.filter(m => !m.known).length} unidentified Material${c.shelf.filter(m => !m.known).length === 1 ? '' : 's'} (free; the engine rolls their qualities and traits)`, group: 'craft', cmd: { t: 'craftIdentify' } });
  // the Market's stall (the Market must stand)
  if (marketOpen(s)) {
    if (c.buys < P.craft.buyMax && c.shelf.length < shelfCap(s)) {
      for (const o of c.market.filter(x => x.mat.group === tab && x.price <= s.gold)) out.push({ id: `kb${rid(o.mat.id)}`, label: `Buy ${matText(o.mat)} for ${o.price} gold (${P.craft.buyMax - c.buys} buys left)`, group: 'market', cmd: { t: 'craftBuy', mat: o.mat.id }, preview: { price: o.price } });
    }
    if (c.orbsForSale > 0 && s.gold >= P.craft.orbPrice) out.push({ id: 'ko', label: `Buy a reroll orb for ${P.craft.orbPrice} gold (${c.orbsForSale} on sale, ${c.orbs} owned)`, group: 'market', cmd: { t: 'craftOrb' }, preview: { price: P.craft.orbPrice } });
  }
  // sell (only when the shelf is full: no chore otherwise)
  if (c.shelf.length >= shelfCap(s)) for (const m of c.shelf.filter(x => !c.bench.picks.includes(x.id))) out.push({ id: `kv${rid(m.id)}`, label: `Sell ${matText(m)} for ${sellPrice(m)} gold (the shelf is full)`, group: 'craft', cmd: { t: 'craftSell', mat: m.id }, preview: { price: sellPrice(m) } });
  return out;
}

// ------------------------------------------------------------ commands

/** Apply a CraftCommand (already checked against choices()). */
export function applyCraftCommand(s: GameState, cmd: CraftCommand, ev: GameEvent[]): void {
  const c = s.craft;
  switch (cmd.t) {
    case 'craftTab': c.tab = cmd.group; c.bench = { request: null, picks: [] }; return;
    case 'craftSelect': c.bench = { request: cmd.request, picks: [] }; return;
    case 'craftPick': {
      const i = c.bench.picks.indexOf(cmd.mat);
      if (i >= 0) c.bench.picks.splice(i, 1); else c.bench.picks.push(cmd.mat);
      return;
    }
    case 'craftClear': c.bench.picks = []; return;
    case 'craftSuggest': {
      const req = requestOf(s, c.bench.request), sug = req && suggestSet(s, req);
      if (!sug) return err(ev, 'No exact set on your shelf for this request. Try the Market.');
      c.bench.picks = sug.map(m => m.id);
      return;
    }
    case 'craftReroll': {
      const m = c.shelf.find(x => x.id === cmd.mat);
      if (!m || !m.known || c.orbs < 1) return err(ev, 'No orb, or no such Material.');
      c.orbs--;
      const old = m.quals.map(q => `${q.q}★${q.star}`).join(' ') || 'none';
      m.quals = rollQuals(s, groupOf(m.group)); // D-0403 §5: the new qualities replace the old, no keep-old step, no undo
      const text = `Rerolled the ${m.element} ${m.amount} ${stars(m.star)}: ${old} → ${m.quals.map(q => `${q.q}★${q.star}`).join(' ') || 'none'} (${c.orbs} orbs left).`;
      ev.push({ t: 'craft', kind: 'rerolled', text });
      return;
    }
    case 'craftMake': {
      const req = requestOf(s, c.bench.request), mats = benchPicks(s);
      if (!req) return err(ev, 'No request on the bench.');
      const e = evalBench(s, req, mats);
      if (!e.ok) return err(ev, e.why);
      const job: CraftJob = {
        id: newId(s, 'cj'), group: req.group, type: req.type, skill: req.skill, client: req.client, request: req.id, mats, craftsmanship: e.craftsmanship,
        bonusMet: e.bonusMet, pay: e.pay, labour: e.labour, done: 0, week: s.week, text: req.text,
      };
      c.shelf = c.shelf.filter(m => !mats.some(x => x.id === m.id));
      c.queue.push(job);
      req.status = 'taken';
      c.bench = { request: null, picks: [] };
      ev.push({ t: 'craft', kind: 'queued', text: `Queued ${an(req.type)} for ${req.client}: ${e.labour} WP of labour, ${e.pay} gold on delivery.` });
      return;
    }
    case 'craftCancel': {
      const j = c.queue.find(x => x.id === cmd.job);
      if (!j) return err(ev, 'No such craft.');
      c.queue = c.queue.filter(x => x !== j);
      let kept = 0;
      for (const m of j.mats) if (shelve(s, m, ev, `Cancelled ${j.type}`)) kept++;
      const r = c.requests.find(x => x.id === j.request);
      if (r) r.status = 'open';
      ev.push({ t: 'info', text: `The ${j.type} for ${j.client} is off: ${kept} of ${j.mats.length} Materials are back on the shelf${kept < j.mats.length ? ' (the rest sold, the shelf was full)' : ''}.` });
      return;
    }
    case 'craftBuy': {
      const o = c.market.find(x => x.mat.id === cmd.mat);
      if (!o || !marketOpen(s) || c.buys >= P.craft.buyMax || c.shelf.length >= shelfCap(s) || s.gold < o.price) return err(ev, 'You cannot buy that.');
      s.gold -= o.price;
      c.buys++;
      c.market = c.market.filter(x => x !== o);
      c.shelf.push(o.mat);
      ev.push({ t: 'craft', kind: 'bought', text: `Bought ${matText(o.mat)} for ${o.price} gold.`, gold: -o.price });
      return;
    }
    case 'craftOrb':
      if (!marketOpen(s) || c.orbsForSale < 1 || s.gold < P.craft.orbPrice) return err(ev, 'You cannot buy an orb.');
      s.gold -= P.craft.orbPrice;
      c.orbsForSale--;
      c.orbs++;
      ev.push({ t: 'craft', kind: 'bought', text: `Bought a reroll orb for ${P.craft.orbPrice} gold (${c.orbs} owned).`, gold: -P.craft.orbPrice });
      return;
    case 'craftSell': {
      const m = c.shelf.find(x => x.id === cmd.mat);
      if (!m) return err(ev, 'No such Material.');
      const gold = sellPrice(m);
      c.shelf = c.shelf.filter(x => x !== m);
      c.bench.picks = c.bench.picks.filter(id => id !== m.id);
      s.gold += gold;
      ev.push({ t: 'craft', kind: 'sold', text: `Sold ${matText(m)} for ${gold} gold.`, gold });
      return;
    }
    case 'craftIdentify': {
      let n = 0;
      for (const m of c.shelf) if (!m.known) { identify(s, m); n++; }
      ev.push({ t: 'craft', kind: 'identified', text: `Identified ${n} Material${n === 1 ? '' : 's'}.` });
      return;
    }
  }
}

/** Job names for the screens (the Hall has one Job). */
export const ARTISAN = JOBS[HALL]?.[0]?.name ?? 'Artisan';
