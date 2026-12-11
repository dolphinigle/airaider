// engine/relations: D-1123, relationships (design/relationships.artifact.html; D-1103 points 431-450, 491-492). The chain is
// chemistry → opinion → status (point 435), for every pair of mercs, shared both ways:
// - Chemistry (−10..+10) is read, never stored: shared and opposite personality traits, the same background and race, kin, a couple or
//   exes, and the pair's spark (two hashed dice). It sets the odds an interaction is good: 60% + 3% × chemistry.
// - Interactions are the only thing that moves opinion (point 441): a quest together, sharing a building (1 in 3 a week), and the week's
//   random pairings, biased by ties (the soft cap). Each leaves an opinion moodlet of ±6 that fades evenly over 24 weeks.
// - Opinion = a fixed part (family, romance, looks when attracted, Kind / Cruel) + those moodlets, held to ±100.
// - The status follows opinion with a 10-point hold; romance grows from Good friend and can break (with its no-loop guards).
// The week's step (relationsWeek) runs in resolveWeek before setMorale, on a dice stream of its own (hashed by the seed and the week), so
// no other system's rolls move. The step hook (relationsStep) reads each command's events: a hire or a captive kept rolls kin, a unit gone
// gives the leaving moodlets. Status changes post through ONE function, postRelationshipNotice: a memory (D-1121's remember) and a line
// for the next report's "In the company" (the events rework routes it into events later).

import { P } from '../params';
import type { BuildingState, GameEvent, GameState, Interaction, Merc, Orientation, PairState, RelNotice, Romance, Where } from '../types';
import { allUnits, hash } from '../util';
import { chance, int, seedRng, weighted, type RngState } from '../rng';
import { PERSONALITY_PAIRS } from '../data/content';
import { memoryText, personName, remember } from '../chronicle';
import { postEvent } from '../events/post';
import { starTier } from '../inventory';
import { giveMoodlet, dropMoodlet, pruneMoodlets } from './moodlets';
import { familyOf, genderOf, joinKin, kinName, kinOffset, kinTie, kinWord, raceOf, rel } from './kin';
import { holdOrder } from '../base/hold';

export * from './moodlets';
export { KIN_WORD, familyOf, joinKin, kinName, kinOffset, kinTie, kinWord, newRelations, type KinTie } from './kin';

const EPS = 1e-9;
const R_ = P.relations;

// ------------------------------------------------------------ pairs and their reads

export const pairKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);
/** The pair's state, if it has any (a read: never made here). */
export const pairOf = (s: GameState, a: string, b: string): PairState | undefined => s.relations?.pairs[pairKey(a, b)];
function ensurePair(s: GameState, a: string, b: string): PairState {
  const [x, y] = a < b ? [a, b] : [b, a];
  return (rel(s).pairs[pairKey(a, b)] ??= { a: x, b: y, ops: [], status: 0 });
}
const COUPLE: readonly Romance[] = ['lovers', 'engaged', 'married'];
/** A pair that is a couple now (lovers, engaged or married). */
export const isCouple = (p: PairState | undefined): boolean => !!p?.romance && COUPLE.includes(p.romance);
const has = (m: Pick<Merc, 'traits'>, name: string): boolean => m.traits.some(t => t.name === name);
const traitOf = (m: Pick<Merc, 'traits'>, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

/** Point 436: a unit's orientation, hashed by the seed and its id at the real-life rates (P.relations.orientation); no s.rng draw. */
export function rollOrientation(seed: number, id: string): Orientation {
  const w = R_.orientation;
  return weighted(seedRng(hash(`${seed}:${id}:orientation`)), Object.keys(w), k => w[k]!) as Orientation;
}
export const orientationOf = (m: Pick<Merc, 'orientation'>): Orientation => m.orientation ?? 'Straight';
/** Whether `a` is attracted to `b` (point 442: whose looks count; a romance against it is ×0.1, never barred). */
export function attracted(a: Merc, b: Merc): boolean {
  const o = orientationOf(a), same = genderOf(a) === genderOf(b);
  return o === 'Bisexual' || (o === 'Straight' && !same) || (o === 'Gay' && same);
}

/** Point 441: the pair's spark, a hidden roll made once per pair: two dice (a stream seeded by the seed and the pair), 2d6 − 7, −5..+5. */
export function spark(s: GameState, a: string, b: string): number {
  const r = seedRng(hash(`${s.seed}:spark:${pairKey(a, b)}`)), d = R_.chem.dice;
  return int(r, 1, d) + int(r, 1, d) - (d + 1);
}

/** Chemistry's parts (the card's reason) and its total, held to ±10 (point 442's list; the spark is hidden from the reason). */
export interface ChemParts { total: number; shared: string[]; clash: string[]; background: boolean; race: boolean; kin: boolean; couple: boolean; exes: boolean }
export function chemParts(s: GameState, a: Merc, b: Merc): ChemParts {
  const c = R_.chem, shared: string[] = [], clash: string[] = [];
  for (const [x, y] of PERSONALITY_PAIRS) {
    if ((has(a, x) && has(b, x)) || (has(a, y) && has(b, y))) shared.push(has(a, x) ? x : y);
    else if ((has(a, x) && has(b, y)) || (has(a, y) && has(b, x))) clash.push(`${x} / ${y}`);
  }
  const background = !!traitOf(a, 'background') && traitOf(a, 'background') === traitOf(b, 'background'), race = raceOf(a) === raceOf(b);
  const kin = !!kinTie(s, a.id, b.id), p = pairOf(s, a.id, b.id), couple = isCouple(p), exes = p?.romance === 'exLovers' || p?.romance === 'exSpouses';
  const raw = c.shared * shared.length + c.opposite * clash.length + (background ? c.background : 0) + (race ? c.race : 0) + (kin ? c.kin : 0)
    + (couple ? c.couple : 0) + (exes ? c.exes : 0) + spark(s, a.id, b.id);
  return { total: Math.max(-c.cap, Math.min(c.cap, raw)), shared, clash, background, race, kin, couple, exes };
}
export const chemistry = (s: GameState, a: Merc, b: Merc): number => chemParts(s, a, b).total;
/** The card's reason, in words ("share Brave; clash Kind / Cruel; same race"); the spark is never named. */
export function chemWhy(c: ChemParts): string {
  return [c.shared.length ? `share ${c.shared.join(', ')}` : '', ...c.clash.map(x => `clash ${x}`), c.race ? 'same race' : '', c.background ? 'same background' : '',
    c.kin ? 'kin' : '', c.couple ? 'a couple' : '', c.exes ? 'exes' : ''].filter(Boolean).join('; ');
}
/** Point 440: the chance an interaction is good, 60% + 3% × chemistry. */
export const goodChance = (chem: number): number => Math.max(0, Math.min(1, R_.goodBase + R_.goodPerChem * chem));

/** Opinion's fixed part (points 437, 442, 448): family by the tree, a romance or a past one, looks where the other is attracted, Kind / Cruel. */
export function fixedOpinion(s: GameState, a: Merc, b: Merc): number {
  const p = pairOf(s, a.id, b.id), looks = (x: Merc, y: Merc): number => (attracted(x, y) ? y.traits.reduce((v, t) => v + (R_.looks[t.name] ?? 0), 0) : 0);
  const manner = (x: Merc): number => x.traits.reduce((v, t) => v + (R_.manner[t.name] ?? 0), 0);
  return kinOffset(kinTie(s, a.id, b.id)) + (p?.romance ? R_.romanceOpinion[p.romance] ?? 0 : 0) + looks(a, b) + looks(b, a) + manner(a) + manner(b);
}
/** The opinion moodlets' sum this week: each ±6 fades evenly to 0 over 24 weeks (point 439). */
export const opinionMoodlets = (p: PairState | undefined, week: number): number =>
  (p?.ops ?? []).reduce((a, [w, v]) => { const age = week - w; return a + (age >= 0 && age < R_.fadeWeeks ? (v * (R_.fadeWeeks - age)) / R_.fadeWeeks : 0); }, 0);
/** Point 437: opinion = the fixed part + the opinion moodlets, held to ±100 (shared both ways). */
export function opinion(s: GameState, a: Merc, b: Merc, week = s.week, p = pairOf(s, a.id, b.id)): number {
  return Math.max(-100, Math.min(100, fixedOpinion(s, a, b) + opinionMoodlets(p, week)));
}

/**
 * D-1155 (D-1103 point 639): what one recorded interaction did to the pair's opinion (shared both ways): its opinion moodlet's worth now
 * (the opinion with it less the opinion without it, the one formula above, so a pair held at ±100 shows 0) and the opinion now, both
 * rounded as the unit card shows them. Null when either merc has left or the moodlet is gone. A read: nothing is stored.
 */
export function interactionChange(s: GameState, i: Interaction): { points: number; now: number } | null {
  const a = relPool(s).find(m => m.id === i.a), b = relPool(s).find(m => m.id === i.b), p = pairOf(s, i.a, i.b);
  const k = p ? p.ops.findIndex(([w, v]) => w === i.week && (v > 0) === i.good) : -1;
  if (!a || !b || !p || k < 0) return null;
  const now = opinion(s, a, b), without = opinion(s, a, b, s.week, { ...p, ops: p.ops.filter((_, j) => j !== k) });
  return { points: Math.round(now - without), now: Math.round(now) };
}

/**
 * Point 435's statuses with the hold: rank 3 Best friend (70), 2 Good friend (40), 1 Friend (20), −1 Rival (−20), −2 Nemesis (−60); a
 * status is lost 10 under the threshold that gave it, then the pair holds the highest lower one it still keeps.
 */
export function nextStatus(op: number, cur: number): number {
  const T = (r: number): number => R_.status[String(r)]!, h = R_.hold;
  const reach = op >= 0 ? [3, 2, 1].find(r => op >= T(r) - EPS) ?? 0 : [-2, -1].find(r => op <= T(r) + EPS) ?? 0;
  if (cur > 0) { for (let t = cur; t >= 1; t--) if (op >= T(t) - h - EPS) return Math.max(t, reach); return reach; }
  if (cur < 0) { for (let t = cur; t <= -1; t++) if (op <= T(t) + h + EPS) return Math.min(t, reach); return reach; }
  return reach;
}
export const STATUS_WORD: Record<string, string> = { '3': 'best friend', '2': 'good friend', '1': 'friend', '0': '', '-1': 'rival', '-2': 'nemesis' };

/** D-1103 point 1426 (the designer: "thralls can just get any pair, merc merc, merc thrall, thrall thrall. just take pool randomly."): the
 *  units that meet, tie and pair up: the mercs and the thralls, one pool. */
export const relPool = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.thralls];
/** A merc's ties (point 437's soft cap: friends, rivals and lovers combined), among the mercs in the company. */
export function tiesOf(s: GameState, id: string): number {
  return relPool(s).reduce((n, m) => { if (m.id === id) return n; const p = pairOf(s, id, m.id); return n + (p && (p.status !== 0 || isCouple(p)) ? 1 : 0); }, 0);
}
/** A merc's couple partner in the company (lovers, engaged or married), if any. */
export const partnerOf = (s: GameState, id: string): Merc | undefined => relPool(s).find(m => m.id !== id && isCouple(pairOf(s, id, m.id)));
const friendly = (p: PairState | undefined): boolean => !!p && (p.status > 0 || isCouple(p));
const hostile = (p: PairState | undefined): boolean => !!p && p.status < 0 && !isCouple(p);

// ------------------------------------------------------------ notices (the one door the events system will route later)

/** The class each notice posts as (the Events page's Relationships rows: Engaged, Divorced and Kin in chains are news, the wedding the headline). */
const NOTICE_CLASS: Record<string, RelNotice['class']> = { engaged: 'news', divorced: 'news', kinChains: 'news', wedding: 'headline' };

/**
 * D-1123 (the Events page, point 491): post one relationship notice: a memory (D-1121's remember, kind `tie`, its rarity the notice's star)
 * and a line for the next report's "In the company". `who` the people it happened to, `with` those named beside them, `about` the words in
 * brackets (the interaction that tipped it, the wedding's week, the family word). The events system routes this into events later.
 */
export function postRelationshipNotice(s: GameState, kind: string, who: string[], about?: string, withs: string[] = []): RelNotice {
  const star = R_.stars[kind] ?? 1;
  const e = remember(s, { kind: 'tie', people: [...who.map(id => ({ id, role: 'who' as const })), ...withs.map(id => ({ id, role: 'with' as const }))], about: { ref: kind, star, ...(about ? { name: about } : {}) }, rarity: starTier(star) });
  const n: RelNotice = { week: s.week, kind, star, class: NOTICE_CLASS[kind] ?? 'notice', text: memoryText(s, e), people: [...who, ...withs] };
  rel(s).notices.push(n);
  // D-1126: routed into the events (the next paper's "In the company"; the wedding a headline, news in the paper); its memory is the tie above
  postEvent(s, { id: `rel.${kind}`, poster: 'relations', class: n.class, star, title: n.text, line: n.text, people: n.people, memory: false });
  return n;
}
const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
/** The notices posted since the last report, as the report's "In the company" lines ("★★ A and B became friends (...)."); taken (cleared). */
export function takeNotices(s: GameState): string[] {
  const R = s.relations;
  if (!R?.notices.length) return [];
  const out = R.notices.map(n => `${STAR(n.star)} ${n.text}${n.class === 'headline' ? ' (headline)' : n.class === 'news' ? ' (news)' : ''}`);
  R.notices = [];
  return out;
}
/** Where an interaction happened, in words for a notice's brackets and the card's chip. */
export const whereText = (i: Pick<Interaction, 'where' | 'at'>): string =>
  i.where === 'quest' ? `on the quest "${i.at ?? ''}"` : i.where === 'building' ? `at the ${i.at ?? 'work'}` : 'at the base';

// ------------------------------------------------------------ the week (resolveWeek, before setMorale)

/** One interaction: good or bad on the chemistry odds; its opinion moodlet; the pair's last; on a good one, the romance roll. */
function interact(s: GameState, r: RngState, a: Merc, b: Merc, where: Where, at: string | undefined, tipped: Map<string, Interaction>, love: Set<string>): void {
  const good = chance(r, goodChance(chemistry(s, a, b))), p = ensurePair(s, a.id, b.id), R = rel(s);
  const i: Interaction = { week: s.week, a: p.a, b: p.b, good, where, ...(at ? { at } : {}) };
  p.ops.push([s.week, good ? R_.size : -R_.size]);
  p.last = i;
  R.week.push(i);
  tipped.set(pairKey(a.id, b.id), i);
  if (good) romanceRoll(s, r, a, b, p, love);
}

/** The romance factor of one merc toward the other (point 442: a mismatch ×0.1, Asexual ×0.1; Lustful ×2, Chaste ×¼). */
const romanceSide = (a: Merc, b: Merc): number => {
  const k = R_.romance;
  return (orientationOf(a) === 'Asexual' ? k.asexual : attracted(a, b) ? 1 : k.mismatch) * a.traits.reduce((v, t) => v * (k.traits[t.name] ?? 1), 1);
};
/** Single and free to start one: no couple in the company, and no break-up in the last 24 weeks (point 448's no-loop guard). */
const free = (s: GameState, id: string): boolean => !partnerOf(s, id) && s.week - (s.relations?.brokeUp[id] ?? -Infinity) >= R_.breakup.cooldown;

/** Point 448: the chance a good interaction makes this pair a couple: 10% × both sides' factors; 0 below Good friend, for kin, for a couple,
 *  when either is taken or broke up in the last 24 weeks, and for exes who made up once already. */
export function romanceChance(s: GameState, a: Merc, b: Merc): number {
  const p = pairOf(s, a.id, b.id);
  if (!p || isCouple(p) || p.status < R_.romance.fromRank || kinTie(s, a.id, b.id) || !free(s, a.id) || !free(s, b.id)) return 0;
  if (a.thrall && b.thrall) return 0; // D-1103 point 1426 (the designer: "no thrall-thrall romance. merc-thrall is fine")
  if ((p.romance === 'exLovers' || p.romance === 'exSpouses') && p.madeUp) return 0;
  return R_.romance.chance * romanceSide(a, b) * romanceSide(b, a);
}
/** A good interaction's romance roll (point 448): lovers (Fell in love), or exes back together once (Made up). */
function romanceRoll(s: GameState, r: RngState, a: Merc, b: Merc, p: PairState, love: Set<string>): void {
  const exes = p.romance === 'exLovers' || p.romance === 'exSpouses', c = romanceChance(s, a, b);
  if (!c || !chance(r, c)) return;
  Object.assign(p, { romance: 'lovers', since: s.week, high: 0 });
  delete p.trouble; delete p.wedding;
  love.add(pairKey(a.id, b.id));
  if (exes) { p.madeUp = true; postRelationshipNotice(s, 'madeUp', [a.id, b.id]); return; }
  for (const m of [a, b]) giveMoodlet(m, 'fellInLove', s.week);
  postRelationshipNotice(s, 'love', [a.id, b.id]);
}

/** The product of a merc's break-up trait factors (point 448: ×1.5 Fickle, Wrathful, Lustful, Deceitful; ×⅔ Patient, Calm, Honest, Chaste). */
const breakSide = (m: Merc): number => m.traits.reduce((v, t) => v * (R_.breakup.traits[t.name] ?? 1), 1);
/** Point 448: a couple's break-up chance this week: 0 above its line (Lovers and Engaged +20, Married 0) or in its first 12 weeks, else 10% ×
 *  both sides' trait factors, married ×½ (a divorce). */
export function breakupChance(s: GameState, a: Merc, b: Merc): number {
  const p = pairOf(s, a.id, b.id), k = R_.breakup;
  if (!p || !isCouple(p)) return 0;
  const married = p.romance === 'married';
  if (opinion(s, a, b) >= (married ? k.married : k.lovers) - EPS || s.week - (p.since ?? s.week) < k.grace) return 0;
  return k.chance * breakSide(a) * breakSide(b) * (married ? k.marriedMult : 1);
}

/** Point 448: a couple's week: under its line a notice once and the break-up roll (none in its first 12 weeks); lovers above +60 for 8 weeks
 *  in a row may become engaged (10% a week), and the wedding comes 4 weeks later. */
function coupleWeek(s: GameState, r: RngState, a: Merc, b: Merc, p: PairState, love: Set<string>): void {
  const op = opinion(s, a, b), married = p.romance === 'married', k = R_.breakup, line = married ? k.married : k.lovers, key = pairKey(a.id, b.id);
  if (op < line - EPS) {
    if (!p.trouble) { p.trouble = true; postRelationshipNotice(s, 'trouble', [a.id, b.id]); love.add(key); }
    if (chance(r, breakupChance(s, a, b))) {
      // the one who leaves: the more restless side (its break-up factor), a tie by a coin; the one left gets the worse moodlet
      const fa = breakSide(a), fb = breakSide(b), leaver = fa > fb + EPS ? a : fb > fa + EPS ? b : chance(r, 0.5) ? a : b, left = leaver === a ? b : a;
      Object.assign(p, { romance: married ? 'exSpouses' : 'exLovers', since: s.week });
      delete p.high; delete p.wedding; delete p.trouble;
      const R = rel(s);
      R.brokeUp[a.id] = s.week; R.brokeUp[b.id] = s.week;
      giveMoodlet(left, married ? 'divorced' : 'dumped', s.week);
      giveMoodlet(leaver, 'brokeOff', s.week);
      postRelationshipNotice(s, married ? 'divorced' : 'brokeUp', [leaver.id], undefined, [left.id]);
      love.add(key);
      return;
    }
  } else if (p.trouble && op >= line + k.rearm - EPS) delete p.trouble;
  const e = R_.engage;
  if (p.romance === 'lovers') {
    p.high = op > e.line + EPS ? (p.high ?? 0) + 1 : 0;
    if (p.high >= e.weeks && chance(r, e.chance)) {
      Object.assign(p, { romance: 'engaged', wedding: s.week + e.wedding });
      delete p.high;
      postRelationshipNotice(s, 'engaged', [a.id, b.id], `the wedding in week ${p.wedding}`);
      love.add(key);
    }
  } else if (p.romance === 'engaged' && s.week >= (p.wedding ?? Infinity)) {
    p.romance = 'married';
    delete p.wedding;
    for (const m of [a, b]) giveMoodlet(m, 'married', s.week);
    for (const m of s.roster.mercs) if (m !== a && m !== b) giveMoodlet(m, 'wedding', s.week);
    postRelationshipNotice(s, 'wedding', [a.id, b.id]);
    love.add(key);
  }
}

const NOTICE_UP: Record<string, string> = { '1': 'friend', '2': 'goodFriend', '3': 'bestFriend', '-1': 'rival', '-2': 'nemesis' };

/**
 * The week's relationships (resolveWeek, before setMorale; `away` the quest's squad, `gone` the units whose Jobs idle). In order: the old
 * moodlets drop; the interactions (every pair on the quest, each pair sharing a building at 1 in 3, then each merc's random pairing by its
 * ties); the statuses follow opinion (a step up posts its notice naming the interaction that tipped it; a step down within a tie is silent;
 * a tie lost posts Drifted apart or Buried the hatchet); the couples' week; then the Morale moodlets of the week: With a friend and Beside a
 * rival (on the quest or a building together), My love (opinion ÷ 10, while the partner stays) and Kin in chains (while kin are held).
 * Returns the report's "In the company" lines (every notice since the last report).
 */
export function relationsWeek(s: GameState, away: string[], gone: string[]): string[] {
  const R = rel(s), week = s.week, mercs = relPool(s), r = seedRng(hash(`${s.seed}:relations:${week}`)); // D-1103 point 1426: mercs and thralls, one pool
  for (const m of mercs) pruneMoodlets(m, week);
  for (const p of Object.values(R.pairs)) if (p.ops.length) p.ops = p.ops.filter(([w]) => week - w < R_.fadeWeeks);
  R.week = [];
  const tipped = new Map<string, Interaction>(), love = new Set<string>();
  const pairsIn = (ms: Merc[]): [Merc, Merc][] => ms.flatMap((a, i) => ms.slice(i + 1).map(b => [a, b] as [Merc, Merc]));
  // 1. the quest together (point 437: one interaction a pair, whatever its difficulty)
  const squad = mercs.filter(m => away.includes(m.id)), title = s.quest.run?.quest.title;
  for (const [a, b] of pairsIn(squad)) interact(s, r, a, b, 'quest', title, tipped, love);
  // 2. sharing a building (point 441: 1 in 3 a week a pair)
  const crews = buildingCrews(s, gone);
  for (const [name, crew] of crews) for (const [a, b] of pairsIn(crew)) if (chance(r, R_.buildingChance)) interact(s, r, a, b, 'building', name, tipped, love);
  // 3. the random pairings (point 441): a merc starts one by its ties; a partner by 2^(|chem| ÷ 2) × (1 + |opinion| ÷ 20), ×¼ untied and busy
  for (const a of mercs) {
    const t = tiesOf(s, a.id);
    if (mercs.length < 2 || !chance(r, R_.startByTies[Math.min(t, R_.startByTies.length - 1)]!)) continue;
    const others = mercs.filter(m => m !== a), b = weighted(r, others, m => pairWeight(s, a, m, t));
    interact(s, r, a, b, 'base', undefined, tipped, love);
  }
  // 4. the statuses (after the week's interactions)
  for (const [a, b] of pairsIn(mercs)) {
    const p = pairOf(s, a.id, b.id), cur = p?.status ?? 0, ns = nextStatus(opinion(s, a, b), cur);
    if (ns === cur) continue;
    const q = p ?? ensurePair(s, a.id, b.id), key = pairKey(a.id, b.id), quiet = isCouple(q) || love.has(key);
    q.status = ns;
    if (quiet) continue; // a couple's friendship steps are not news; its romance posts instead
    const i = tipped.get(key), why = i ? `${i.good ? 'a good' : 'a bad'} time ${whereText(i)}` : undefined;
    if (cur > 0 && ns <= 0) postRelationshipNotice(s, 'drifted', [a.id, b.id]);
    if (cur < 0 && ns >= 0) postRelationshipNotice(s, 'hatchet', [a.id, b.id], why);
    if ((ns > 0 && ns > cur) || (ns < 0 && ns < cur)) postRelationshipNotice(s, NOTICE_UP[String(ns)]!, [a.id, b.id], why);
  }
  // 5. the couples
  for (const [a, b] of pairsIn(mercs)) { const p = pairOf(s, a.id, b.id); if (p && isCouple(p)) coupleWeek(s, r, a, b, p, love); }
  // 6. the week's Morale moodlets
  const together = new Map<string, Merc[]>();
  const meet = (ms: Merc[]): void => { for (const [a, b] of pairsIn(ms)) { together.set(a.id, [...(together.get(a.id) ?? []), b]); together.set(b.id, [...(together.get(b.id) ?? []), a]); } };
  meet(squad);
  for (const [, crew] of crews) meet(crew);
  for (const m of mercs) {
    const along = together.get(m.id) ?? [];
    if (along.some(o => friendly(pairOf(s, m.id, o.id)))) giveMoodlet(m, 'friend', week);
    if (along.some(o => hostile(pairOf(s, m.id, o.id)))) giveMoodlet(m, 'rival', week);
    const lover = partnerOf(s, m.id), k = P.moodlets.kinds.love!;
    if (lover) giveMoodlet(m, 'love', week, Math.max(-10, Math.min(10, opinion(s, m, lover) * (k.perOpinion ?? 0))), 0); else dropMoodlet(m, 'love');
    if (kinHeld(s, m.id).length) { if (!m.moodlets?.some(x => x.kind === 'kinChains')) giveMoodlet(m, 'kinChains', week); } else dropMoodlet(m, 'kinChains');
  }
  return takeNotices(s);
}

/** Point 441's partner weight for `a` (holding `ta` ties) and `b`. */
export function pairWeight(s: GameState, a: Merc, b: Merc, ta = tiesOf(s, a.id)): number {
  const p = pairOf(s, a.id, b.id), tied = !!p && (p.status !== 0 || isCouple(p));
  const busy = !tied && (ta >= R_.busyTies || tiesOf(s, b.id) >= R_.busyTies);
  return 2 ** (Math.abs(chemistry(s, a, b)) / 2) * (1 + Math.abs(opinion(s, a, b)) / R_.weightOpinion) * (busy ? R_.busyMult : 1);
}

/** Each building's mercs at work this week (in any of its Jobs, not away or taught), in the hold's order. */
export function buildingCrews(s: GameState, gone: string[] = []): [string, Merc[]][] {
  const out: [string, Merc[]][] = [];
  for (const b of holdOrder(s).map(n => s.base.buildings[n]!)) {
    const ids = [...new Set(b.jobs.flatMap(j => j.workers))].filter(id => !gone.includes(id));
    const crew = relPool(s).filter(m => ids.includes(m.id)); // D-1103 point 1426: thralls at work there too
    if (crew.length > 1) out.push([b.name, crew]);
  }
  return out;
}

/** A merc's kin held by the company (captives in the pens, thralls in the cells): Kin in chains. */
export const kinHeld = (s: GameState, id: string): Merc[] => [...(s.roster.pens ?? []), ...s.roster.thralls].filter(u => kinTie(s, id, u.id));

// ------------------------------------------------------------ the effects (point 442: slight, for those two only)

/** A merc's damage factor on a quest: +1% with a friend (or partner) along, +3% with a rival along (each kind counted once). */
export function tieDamage(s: GameState, id: string, squad: readonly string[]): number {
  const e = R_.effects, ps = squad.filter(x => x !== id).map(x => pairOf(s, id, x));
  return 1 + (ps.some(friendly) ? e.friendDamage : 0) + (ps.some(hostile) ? e.rivalDamage : 0);
}
/** A worker's Effectiveness mod in a building: +1% with a friend at work there, +3% with a rival (each kind counted once). */
export function tieWork(s: GameState | undefined, id: string, b: Pick<BuildingState, 'jobs'>): number {
  if (!s?.relations) return 0;
  const e = R_.effects, ps = [...new Set(b.jobs.flatMap(j => j.workers))].filter(x => x !== id).map(x => pairOf(s, id, x));
  return (ps.some(friendly) ? e.friendEff : 0) + (ps.some(hostile) ? e.rivalEff : 0);
}

// ------------------------------------------------------------ the step hook: newcomers and leavers

/** A merc's first standing with every other merc, set silently from its fixed opinion (a first impression is not news). */
export function seedPairs(s: GameState, id: string): void {
  const m = s.roster.mercs.find(x => x.id === id);
  if (!m) return;
  for (const o of relPool(s)) { // D-1103 point 1426: the thralls too
    if (o.id === id || pairOf(s, id, o.id)?.status) continue;
    const st = nextStatus(opinion(s, m, o), 0);
    if (st) ensurePair(s, id, o.id).status = st;
  }
}

/**
 * Point 449 and the Events page's "Left, sold, freed or dismissed": a unit gone gives those tied: a partner Heartbroken, a friend A friend
 * is gone, kin Family is gone, a rival Good riddance (each kind once). It stays on the family tree (its card keeps its fate); its pairs go.
 * `week`: the week the moodlets start (a leave while the week resolves counts from the next).
 */
export function unitGone(s: GameState, id: string, week: number): void {
  const R = s.relations;
  if (!R) return;
  for (const m of relPool(s)) {
    const p = R.pairs[pairKey(id, m.id)];
    if (isCouple(p)) giveMoodlet(m, 'heartbroken', week);
    else if (friendly(p)) giveMoodlet(m, 'friendGone', week);
    if (kinTie(s, m.id, id)) giveMoodlet(m, 'familyGone', week);
    if (hostile(p)) giveMoodlet(m, 'riddance', week);
  }
  for (const k of Object.keys(R.pairs)) if (R.pairs[k]!.a === id || R.pairs[k]!.b === id) delete R.pairs[k];
}

/** A newcomer (a hire, or a captive kept): kin rolled (Kin found, or Kin in chains for a captive), then its first standings. */
function newcomer(s: GameState, u: Merc, captive: boolean): void {
  const anchor = joinKin(s, u);
  if (anchor) {
    postRelationshipNotice(s, captive ? 'kinChains' : 'kinFound', [u.id], kinWord(s, u.id, anchor) ?? undefined, [anchor]);
  }
  if (!captive) seedPairs(s, u.id);
}

/** After every step (index.ts, before the chronicle's): a hire or a captive kept is a newcomer; a captive won over is a merc now; every
 *  unit no longer in the company or the pens has gone. Founders: newGame seeds their pairs. */
export function relationsStep(input: GameState, s: GameState, ev: GameEvent[]): void {
  const ids = (x: GameState): string[] => [...x.roster.mercs, ...x.roster.thralls, ...(x.roster.pens ?? [])].map(u => u.id);
  const now = new Set(ids(s)), week = s.phase === 'plan' ? s.week : s.week + 1;
  for (const id of ids(input)) if (!now.has(id)) unitGone(s, id, week);
  for (const e of ev) {
    if (e.t === 'hire') { const m = s.roster.mercs.find(x => x.id === e.unit); if (m) newcomer(s, m, false); }
    else if (e.t === 'keep') { const c = s.roster.pens.find(x => x.id === e.unit); if (c) newcomer(s, c, true); }
    else if (e.t === 'winOver') seedPairs(s, e.unit);
  }
}

// ------------------------------------------------------------ the relationship blurb (point 448: one, everywhere)

/** The status word of `a` toward `b`: a couple's or a past one's (fiancé(e), husband or wife by a's gender), else the friendship rank's. */
export function statusWord(s: GameState, a: string, b: string): string {
  const p = pairOf(s, a, b);
  if (!p) return '';
  const u = relPool(s).find(x => x.id === a), woman = !!u && genderOf(u) === 'woman';
  if (p.romance === 'lovers') return 'lover';
  if (p.romance === 'engaged') return woman ? 'fiancée' : 'fiancé';
  if (p.romance === 'married') return u ? (woman ? 'wife' : 'husband') : 'spouse';
  if (p.romance === 'exLovers' || p.romance === 'exSpouses') return 'ex';
  return STATUS_WORD[String(p.status)] ?? '';
}
const GONE_WORD: Record<string, string> = { dismissed: 'dismissed', hunger: 'left', thirst: 'left', sold: 'sold' };
/** Where a person is, for a family blurb: '' in the company, its fate ("sold"), "in the pens", or "not in the company" (off-screen). */
export function kinWhere(s: GameState, id: string): string {
  if (s.roster.mercs.some(m => m.id === id)) return '';
  if (s.roster.thralls.some(m => m.id === id)) return 'a thrall';
  if ((s.roster.pens ?? []).some(m => m.id === id)) return 'in the pens';
  const g = [...s.roster.fallen].reverse().find(f => f.id === id);
  return g ? GONE_WORD[g.cause] ?? 'gone' : 'not in the company';
}
const nameOf = (s: GameState, id: string): string => (s.relations?.kin[id] && !s.relations.kin[id]!.unit ? kinName(s, id) : personName(s, id));

/**
 * Point 448: how `a` stands to `b`, in one short phrase made here only (the card, the quest and report calls): the family word "of" the name,
 * then the status ("father of Bera, good friend"); no family: the status ("rival of Tomas"); neither: a band of opinion and contact ("just met
 * Bera" in the company under 4 weeks, "on good terms with Bera" +5 to +19, "on bad terms with Bera" −19 to −5, else "distant colleague of
 * Bera"). A relative not in the company carries where it is ("son of Hela, not in the company"; "sister of Bera, sold").
 */
export function blurb(s: GameState, a: string, b: string): string {
  const name = nameOf(s, b), fam = kinWord(s, a, b), st = statusWord(s, a, b), where = fam ? kinWhere(s, b) : '';
  if (fam) return `${fam} of ${name}${where ? `, ${where}` : ''}${st ? `, ${st}` : ''}`;
  if (st) return `${st} of ${name}`;
  const x = relPool(s).find(m => m.id === a), y = relPool(s).find(m => m.id === b);
  if (!x || !y) return name;
  if (s.week - Math.max(x.joined, y.joined) < R_.justMet) return `just met ${name}`;
  const op = opinion(s, x, y);
  return op >= R_.terms - EPS ? `on good terms with ${name}` : op <= -R_.terms + EPS ? `on bad terms with ${name}` : `distant colleague of ${name}`;
}
/** The phrases a merc's ties give an AI call about a group (the squad, the report's speakers): only the pairs with family or a status. */
export function tiesAmong(s: GameState, id: string, group: readonly string[]): string[] {
  return group.filter(x => x !== id && (kinTie(s, id, x) || statusWord(s, id, x))).map(x => blurb(s, id, x));
}

// ------------------------------------------------------------ the card's Relations row (both UIs)

/** One chip row: the other's name, the blurb, the status, opinion and chemistry with its reason, the family word, the last interaction. */
/** `kin`: what the other is to this unit ("father"), the family badge's word (D-1103 point 1331); `family` the other way (the blurb's). */
export interface RelationRow { id: string; name: string; blurb: string; status: string; family: string | null; kin: string | null; opinion: number | null; chem: number | null; why: string; last: string | null; where: string }
export interface RelationsView { orientation: string; rows: RelationRow[]; distant: number }
/** A unit's Relations: every merc it has a tie, family or a felt opinion with (strongest first), then its family elsewhere (the pens, gone,
 *  off-screen); `distant` counts the colleagues left out (no tie, opinion within ±4). */
export function relationsView(s: GameState, id: string): RelationsView {
  const u = [...allUnits(s), ...(s.roster.pens ?? [])].find(x => x.id === id), rows: RelationRow[] = [];
  let distant = 0;
  const lastText = (i: Interaction | undefined): string | null => (i ? `${i.good ? 'good' : 'bad'} ${whereText(i)} (week ${i.week})` : null);
  if (u && !u.captive) { // D-1103 point 1426: a thrall's card lists its ties too, and a merc's its ties with thralls
    const mine: (RelationRow & { k: number })[] = [];
    for (const o of relPool(s)) {
      if (o.id === id) continue;
      const p = pairOf(s, id, o.id), c = chemParts(s, u, o), op = opinion(s, u, o), fam = kinWord(s, id, o.id), st = statusWord(s, id, o.id);
      if (!fam && !st && Math.abs(op) < R_.terms - EPS) { distant++; continue; }
      mine.push({ id: o.id, name: o.name, blurb: blurb(s, id, o.id), status: st, family: fam, kin: fam ? kinWord(s, o.id, id) : null, opinion: Math.round(op), chem: c.total, why: chemWhy(c), last: lastText(p?.last), where: '',
        k: (isCouple(p) ? 1000 : 0) + (fam ? 500 : 0) + Math.abs(op) });
    }
    rows.push(...mine.sort((x, y) => y.k - x.k).map(({ k: _k, ...r }) => r));
  }
  for (const k of familyOf(s, id)) {
    if (relPool(s).some(m => m.id === k) && u && !u.captive) continue; // a kin in the company is a row above
    const fam = kinWord(s, id, k);
    if (!fam) continue;
    rows.push({ id: k, name: nameOf(s, k), blurb: blurb(s, id, k), status: '', family: fam, kin: kinWord(s, k, id), opinion: null, chem: null, why: '', last: null, where: kinWhere(s, k) });
  }
  return { orientation: u ? orientationOf(u) : 'Straight', rows, distant };
}
