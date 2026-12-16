// engine/events/list/when.ts: the E-0516 event list's conditions (docs/design/event-design.md "Every trigger"; the shapes in
// experiments/E-0516-*/compile.py's header). fits(s, e) says whether event `e` can fire now and binds its cast: A and B (unit ids) and the
// {faction} / {other} slots the list leaves for the engine. Every fact is read from the game's own state and helpers; nothing here
// changes the state or draws from s.rng (a pick among the fits is a hash of the seed, the week and the event).
//
// When it is read: the week's start (the director's draw), so "this week" facts of a past week (the quest's result, a level-up, a down,
// the rungs paid, a stock running low) are the last resolved week's, off s.report and s.history.
//
// Readings (Claude's, flagged in the build report): rich = gold at 20 or more weeks of wages and broke = gold under one week's wages
// (balance.md §2's "piles" line); a stock pile = 20 or more weeks of its use (of its making when unused); low = the report's runs-out-in-
// a-week-or-two rule; the company's Morale low = half or more of the mercs held back by Morale (xpBar blocked); a unit's Morale (Terror)
// "held at its cap" = its XP bar blocked by Morale (Terror); a skill "at its cap" = its trained level at its star's cap.

import EVENTS_JSON from '../../data/events-list.json';
import { P } from '../../params';
import type { GameState, Merc } from '../../types';
import { hash } from '../../util';
import { BUILDINGS, JOBS } from '../../data';
import { isHalt, seasonAt, yearWeek } from '../../calendar';
import { baseBiome } from '../../world/map';
import { isLoaned } from '../../contracts/read';
import { activeNodes, jobOf, lessonsOf, rungsPaid, standingAt, standingOf, treeOf } from '../../base';
import { archetypeName, attackOf, dispositionOf, hasTrait, starCap, trainedLevel, unitArchetypes, unitStar, wage, xpBar } from '../../roster';
import { familyOf, isCouple, kinTie, pairOf } from '../../relations';
import { raceOf } from '../../relations/kin';
import { moodletPoints } from '../../relations/moodlets';
import { FACTIONS, FACTION, FACTION_OF_RACE, factionsOpen, favour, originOf, relationsOf, shapeName } from '../../factions';
import { worldLevel } from '../../quest/board';
import { conditions } from '../read';
import type { SkillName } from '../../data/content';

// ------------------------------------------------------------ the list's shapes

export type Role = 'A' | 'B' | 'AB';
/** One unit atom (compile.py's header): every key it holds must hold (`any`: one of its atoms). */
export interface Atom {
  trait?: string[]; body?: string[]; bodyType?: string[]; mark?: string[]; mood?: string[]; race?: string[]; background?: string[];
  archetype?: string[]; temperament?: string[]; any?: Atom[]; works?: string[]; worksCategory?: string[]; job?: string; newcomer?: boolean;
  weeksIn?: number; idle?: boolean; loan?: 'away' | 'back'; lesson?: 'any' | 'trainee' | 'trainer' | 'conversion'; at?: string; trainerUnit?: 'thrall';
  levelledUp?: boolean; firstKill?: boolean; moodlet?: string; room?: string; roomStyleMatch?: boolean; squad?: boolean;
  skillCap?: 'weapon' | 'any' | string[]; skill?: { name: string[]; minStar: number }; onlyRace?: boolean; factionAt?: string[];
  peopleOf?: string; level?: { min: number }; stars?: { min?: number; max?: number }; morale?: 'cap'; terror?: 'cap'; held?: boolean;
  quest?: 'down' | 'standout'; distinct?: boolean;
}
/** One condition (compile.py's header); `role` the cast role it binds (null: a company condition). */
export interface ListCond {
  k: string; role: Role | null;
  unit?: 'merc' | 'thrall' | 'captive' | 'unit'; has?: Atom[]; count?: { min: number };
  units?: ListCond[]; same?: 'race' | 'background';
  rel?: string[]; tie?: string;
  is?: string | string[]; any?: string[]; b?: string; tier?: number; exact?: boolean; toggle?: string; need?: string; good?: string;
  min?: number | string; under?: number; reached?: boolean; diff?: string | string[]; what?: string; star?: { min?: number; max?: number };
  shape?: string; a?: string; faction?: string; n?: number;
}
/** One effect (a reward row: compile_effects.py's header; give.ts applies it). */
export interface ListGive {
  row: number; who: string; group?: Record<string, unknown>; b?: string;
  goods?: string[] | string; share?: number; qty9?: number[]; gold9?: number; xp9?: number; grows?: boolean;
  pct?: number; points?: number; weeks?: number; need?: string; mult?: number; item?: string; week?: 'this' | 'next'; foes?: number; rewards?: number;
  star?: number | string; count?: number; form?: string; skill?: string; band?: number; direct?: boolean; split?: boolean; each?: boolean;
  lesson?: string; ticket?: 'recruit' | 'relic' | 'captive'; kin?: string; faction?: string; also?: string; size?: string; sign?: number; favour?: number;
  morale?: number; terror?: number; step?: number; from?: string; to?: string;
}
/** One event of the list (build_engine.py's fields). */
export interface ListEvent {
  id: string; fam: string; star: number; good: boolean; key?: string; title: string;
  cast: { A?: string; B?: string } | 'all';
  when: ListCond[]; give: ListGive[];
  ai: string; texts: { t: string; l: string }[]; takes: { A: string | null; B: string | null; only: string }[]; tone: string;
  free?: 'A' | 'B' | 'AB'; // D-1103 point 1636: the roles only a free merc can play (walks to town, carries the purse, signs on): never a thrall
  told?: { t: string; l: string }; // D-1103 point 1624: set on the copy that fires: the title and the news the player reads
}
export const LIST_EVENTS: readonly ListEvent[] = EVENTS_JSON as unknown as ListEvent[];
export const LIST_BY_ID: Readonly<Record<string, ListEvent>> = Object.fromEntries(LIST_EVENTS.map(e => [e.id, e]));

/** The cast an event fired with: its units and the faction slots it filled. */
export interface Binding { A?: string; B?: string; faction?: string; other?: string }

// ------------------------------------------------------------ what the game cannot read yet (static)

/** Why a condition cannot be read by the game today ('' when it can). */
function atomUnsupported(a: Atom): string {
  if (a.firstKill) return 'a first kill (the game keeps no kill record past the quest\'s run)';
  if (a.roomStyleMatch) return 'a room\'s Style matching its race (rooms hold no Style)';
  for (const x of a.any ?? []) { const w = atomUnsupported(x); if (w) return w; }
  return '';
}
const KNOWN = new Set(['unit', 'group', 'pair', 'kin', 'life', 'season', 'calendar', 'biome', 'building', 'toggle', 'gold', 'need', 'stock', 'prestige',
  'quest', 'held', 'factions', 'favour', 'companyLevel', 'morale', 'region', 'milestone']);
function condUnsupported(c: ListCond): string {
  if (!KNOWN.has(c.k)) return `condition kind ${c.k}`;
  if (c.k === 'unit') for (const a of c.has ?? []) { const w = atomUnsupported(a); if (w) return w; }
  if (c.k === 'group') for (const u of c.units ?? []) { const w = condUnsupported(u); if (w) return w; }
  return '';
}
/** The conditions of `e` the game cannot read yet, in words (empty: every one is read). */
export function unsupportedOf(e: ListEvent): string[] {
  return e.when.map(condUnsupported).filter(Boolean);
}

// ------------------------------------------------------------ the facts, read once per state

const EPS = 1e-9;
const lc = (x: string): string => x.toLowerCase();
const NEWCOMER_WEEKS = 4; // event-design.md: "a newcomer (under 4 weeks)" (P.relations.justMet's 4)
const PILE_WEEKS = 20;    // balance.md §2's piles: stock above 20 weeks of use, gold above 20 weeks of wages
const LOW_WEEKS = 2;      // week/topics.ts: a good "runs out in a week or two"

/** The facts the conditions read, made lazily per state (pass one to fits() for many events on one state). */
export class ListCtx {
  readonly s: GameState;
  private memo = new Map<string, unknown>();
  constructor(s: GameState) { this.s = s; }
  private m<T>(k: string, f: () => T): T { if (!this.memo.has(k)) this.memo.set(k, f()); return this.memo.get(k) as T; }
  get mercs(): Merc[] { return this.s.roster.mercs; }
  get thralls(): Merc[] { return this.s.roster.thralls; }
  get pens(): Merc[] { return this.s.roster.pens ?? []; }
  get all(): Merc[] { return this.m('all', () => [...this.mercs, ...this.thralls, ...this.pens]); }
  /** The last resolved week's quest (s.report and its history line): ran, won, its difficulty, the squad, the downs and the standout. */
  get quest(): { ran: boolean; won: boolean; diff: string; squad: Set<string>; downs: Set<string>; mvp: string | null } {
    return this.m('quest', () => {
      const r = this.s.report, squad = new Set<string>(), downs = new Set<string>();
      if (!r?.quest) return { ran: false, won: false, diff: '', squad, downs, mvp: null };
      for (const [id, x] of Object.entries(r.xp ?? {})) if (x.did === 'quest') squad.add(id);
      for (const u of [...this.mercs, ...this.thralls]) if (squad.has(u.id) && u.injuries.some(i => i.week === r.week)) downs.add(u.id);
      const diff = this.s.history.find(h => h.week === r.week)?.quest?.difficulty ?? '';
      const mvp = r.topics?.quest?.find(f => f.kind === 'mvp')?.unit ?? null;
      return { ran: true, won: r.quest.outcome === 'win', diff, squad, downs, mvp };
    });
  }
  /** The week's wages: the last report's, else what the mercs ask now. */
  get wages(): number { return this.m('wages', () => this.s.report?.wages || this.mercs.reduce((a, x) => a + wage(x), 0)); }
  get level(): number { return this.m('level', () => worldLevel(this.s)); }
  /** The running faction relations (D-1124's six shapes). */
  get running(): { a: string; b: string; shape: string }[] {
    return this.m('running', () => relationsOf(this.s).filter(e => e.starts <= this.s.week && this.s.week <= e.ends).map(e => ({ a: e.a, b: e.b, shape: shapeName(e) })));
  }
  /** Each unit's people's faction (its origin; D-1122). */
  origin(u: Merc): string | null { return this.m(`origin:${u.id}`, () => originOf(this.s, u)?.id ?? null); }
}

// ------------------------------------------------------------ one unit's atoms

const traitIn = (m: Merc, names: readonly string[]): boolean => names.some(n => hasTrait(m, n));
const lessonsOfUnit = (s: GameState, id: string) => lessonsOf(s).filter(l => l.student === id || l.trainer === id);
const archetypesOf = (s: GameState, m: Merc): string[] => (m.archetypes?.length ? m.archetypes : unitArchetypes(s.seed, m).slice(0, 1).map(a => a.name)).map(x => archetypeName(x) ?? lc(x));
/** Its battle skill (the class it fights with), else its attack's. */
const weaponOf = (m: Merc): SkillName | undefined => attackOf(m)?.skill;
/** A skill at its star's cap (Claude's reading of "a skill at its cap"). */
const atCap = (m: Merc, k: string): boolean => { const sk = m.skills[k as SkillName]; return !!sk && trainedLevel(m, k as SkillName) >= starCap(sk.star); };

/** The factions a slot or an id names now. */
interface Slots { faction?: string; other?: string }
const slotId = (x: string | undefined, sl: Slots): string | undefined => (x === '{faction}' ? sl.faction : x === '{other}' ? sl.other : x);

function atom(c: ListCtx, m: Merc, a: Atom, sl: Slots, e: ListEvent): boolean {
  const s = c.s;
  if (a.any && !a.any.some(x => atom(c, m, x, sl, e))) return false;
  if (a.trait && !traitIn(m, a.trait)) return false;
  if (a.body && !traitIn(m, a.body)) return false;
  if (a.bodyType && !traitIn(m, a.bodyType)) return false;
  if (a.mark && !traitIn(m, a.mark)) return false;
  if (a.mood && !traitIn(m, a.mood)) return false;
  if (a.background && !traitIn(m, a.background)) return false;
  if (a.race && !a.race.includes(raceOf(m))) return false;
  if (a.archetype) { const own = archetypesOf(s, m); if (!a.archetype.some(x => own.includes(archetypeName(x) ?? lc(x)))) return false; }
  if (a.temperament && !a.temperament.includes(dispositionOf(m))) return false;
  if (a.works || a.worksCategory || a.job) {
    const j = jobOf(s, m.id);
    if (a.works && !(j && a.works.includes(j.building))) return false;
    if (a.worksCategory && !(j && a.worksCategory.includes(BUILDINGS[j.building]?.category ?? ''))) return false;
    if (a.job && !((j && JOBS[j.building]?.[j.job]?.name === a.job) || (a.job === 'Trainer' && lessonsOf(s).some(l => l.trainer === m.id)))) return false;
  }
  if (a.newcomer && !(s.week - m.joined < NEWCOMER_WEEKS)) return false;
  if (a.weeksIn != null && !(s.week - m.joined >= a.weeksIn)) return false;
  if (a.idle && (jobOf(s, m.id) || lessonsOfUnit(s, m.id).length || isLoaned(s, m.id) || m.captive)) return false;
  if (a.loan === 'away' && !isLoaned(s, m.id)) return false;
  if (a.loan === 'back' && !(s.contracts?.offers ?? []).some(o => o.kind === 'loan' && o.status === 'done' && o.unit === m.id)) return false;
  if (a.lesson || a.at || a.trainerUnit) {
    const ls = lessonsOfUnit(s, m.id).filter(l => {
      if (a.lesson === 'trainee' && (l.student !== m.id || l.convert)) return false;
      if (a.lesson === 'trainer' && l.trainer !== m.id) return false;
      if (a.lesson === 'conversion' && !l.convert) return false;
      if (a.at && l.building !== a.at) return false;
      if (a.trainerUnit === 'thrall' && !s.roster.thralls.some(t => t.id === l.trainer)) return false;
      return true;
    });
    if (!ls.length) return false;
  }
  if (a.levelledUp && !s.report?.xp?.[m.id]?.leveled) return false;
  if (a.moodlet) {
    const kinds = Object.entries(P.moodlets.kinds).filter(([, k]) => k.label === a.moodlet).map(([id]) => id);
    if (!(m.moodlets ?? []).some(md => kinds.includes(md.kind) && Math.abs(moodletPoints(md, s.week)) > EPS)) return false;
  }
  if (a.room && !(s.base.buildings[a.room]?.rooms ?? []).some(r => r.occupant === m.id)) return false;
  if (a.squad && !c.quest.squad.has(m.id)) return false;
  if (a.skillCap) {
    const ks = a.skillCap === 'weapon' ? [weaponOf(m)].filter((k): k is SkillName => !!k) : a.skillCap === 'any' ? Object.keys(m.skills) : a.skillCap;
    if (!ks.some(k => atCap(m, k))) return false;
  }
  if (a.skill && !a.skill.name.some(k => (m.skills[k as SkillName]?.star ?? 0) >= a.skill!.minStar - EPS)) return false;
  if (a.onlyRace && c.mercs.some(x => x.id !== m.id && raceOf(x) === raceOf(m))) return false;
  if (a.factionAt) { const f = c.origin(m); if (!f || !c.running.some(r => a.factionAt!.includes(r.shape) && (r.a === f || r.b === f))) return false; }
  if (a.peopleOf) {
    const ids = a.peopleOf === 'warFoe' ? warFoes(c, e, sl) : [slotId(a.peopleOf, sl)].filter((x): x is string => !!x);
    if (!ids.some(id => FACTION[id]?.race === raceOf(m))) return false;
  }
  if (a.level && !(m.level >= a.level.min)) return false;
  if (a.stars) { const st = unitStar(m); if ((a.stars.min != null && st < a.stars.min - EPS) || (a.stars.max != null && st > a.stars.max + EPS)) return false; }
  if ((a.morale === 'cap' || a.terror === 'cap') && (m.captive || !xpBar(m).blocked)) return false;
  if (a.held && !(m.captive || m.thrall)) return false;
  if (a.quest === 'down' && !c.quest.downs.has(m.id)) return false;
  if (a.quest === 'standout' && c.quest.mvp !== m.id) return false;
  if (a.firstKill || a.roomStyleMatch) return false; // unsupported (unsupportedOf): never fits
  return true;
}

/** The people on the other side of the war the event's War condition names (its `a`, a slot or an id; none named: both sides of every war). */
function warFoes(c: ListCtx, e: ListEvent, sl: Slots): string[] {
  const w = e.when.find(x => x.k === 'factions' && x.shape === 'War'), a = slotId(w?.a, sl);
  return c.running.filter(r => r.shape === 'War').flatMap(r => (a ? (r.a === a ? [r.b] : r.b === a ? [r.a] : []) : [r.a, r.b]));
}

const kindOk = (u: ListCond['unit'], m: Merc): boolean =>
  u === 'merc' ? !m.thrall && !m.captive : u === 'thrall' ? !!m.thrall : u === 'captive' ? !!m.captive : !m.captive;
const unitOk = (c: ListCtx, x: ListCond, m: Merc, sl: Slots, e: ListEvent): boolean => kindOk(x.unit, m) && (x.has ?? []).every(a => atom(c, m, a, sl, e));

// ------------------------------------------------------------ pairs

const STATUS_RANK: Record<string, number> = { Friend: 1, 'Good friend': 2, 'Best friend': 3, Rival: -1, Nemesis: -2 };
/** A pair's relation now: a friendship rank (exact), a romance step, or exes. */
function relOk(s: GameState, a: string, b: string, rels: readonly string[]): boolean {
  const p = pairOf(s, a, b);
  if (!p) return false;
  return rels.some(r => (r in STATUS_RANK ? !isCouple(p) && p.status === STATUS_RANK[r] : r === 'exes' ? p.romance === 'exLovers' || p.romance === 'exSpouses' : p.romance === r));
}
/** A wedding this week: the pair engaged with the wedding due now, or married on the week just resolved (its headline in the log). */
function weddingOk(s: GameState, a: string, b: string): boolean {
  const p = pairOf(s, a, b);
  if (p?.romance === 'engaged' && p.wedding === s.week) return true;
  return p?.romance === 'married' && (s.events?.log ?? []).some(x => x.id === 'rel.wedding' && x.week >= s.week - 1 && !!x.people?.includes(a) && !!x.people.includes(b));
}
const offscreenKin = (s: GameState, id: string): boolean => familyOf(s, id).some(k => s.relations?.kin[k] && !s.relations.kin[k]!.unit);

// ------------------------------------------------------------ company conditions

/** The stock facts: a good's use, making and net change on the last report. */
function stockIs(c: ListCtx, good: string, is: string): boolean {
  const s = c.s, r = s.report, have = s.stock[good] ?? 0, used = r?.used?.[good] ?? 0, net = r?.net?.[good] ?? 0;
  if (is === 'out') return have <= EPS && (used > EPS || !!r?.topics?.needs?.some(f => f.kind === 'out' && f.good === good));
  if (is === 'low') return have > EPS && net < -EPS && have / -net <= LOW_WEEKS + EPS;
  const flow = used > EPS ? used : r?.made?.[good] ?? 0; // pile
  return flow > EPS && have >= PILE_WEEKS * flow - EPS;
}
const stockGoods = (c: ListCtx): string[] => Object.keys(c.s.stock);
/** How long a Prestige tier counts as new to the list's events (Claude's). */
const NEW_TIER_WEEKS = 4;
const hasDiff = (x: ListCond, d: string): boolean => !x.diff || (Array.isArray(x.diff) ? x.diff.includes(d) : x.diff === d);

function company(c: ListCtx, x: ListCond, sl: Slots, e: ListEvent): boolean {
  const s = c.s, isArr = (v: ListCond['is']): string[] => (Array.isArray(v) ? v : v ? [v] : []);
  switch (x.k) {
    case 'unit': return c.all.filter(m => unitOk(c, x, m, sl, e)).length >= (x.count?.min ?? 1);
    case 'group': {
      const [u0, u1] = x.units ?? [];
      if (!u0 || !u1) return false;
      const xs = c.all.filter(m => unitOk(c, u0, m, sl, e)), ys = c.all.filter(m => unitOk(c, u1, m, sl, e));
      return xs.some(a => ys.some(b => b.id !== a.id && sameOk(x, a, b)));
    }
    case 'pair': return Object.values(s.relations?.pairs ?? {}).some(p => relOk(s, p.a, p.b, x.rel ?? []));
    case 'kin': {
      if (x.tie === 'offscreen') return [...c.mercs, ...c.thralls].some(m => offscreenKin(s, m.id));
      const us = [...c.mercs, ...c.thralls];
      return us.some(a => us.some(b => a.id !== b.id && kinTie(s, a.id, b.id) === x.tie));
    }
    case 'life': return Object.values(s.relations?.pairs ?? {}).some(p => weddingOk(s, p.a, p.b));
    case 'season': return isArr(x.is).map(lc).includes(lc(seasonAt(s, s.week).name));
    case 'calendar': {
      const is = isArr(x.is)[0];
      if (is === 'newYear') return s.week > 1 && yearWeek(s, s.week) === 1;
      if (is === 'holyDay') return (s.events?.active ?? []).some(a => a.id === 'mood.holy');
      if (is === 'firstWinter') { if (!isHalt(s) || isHalt(s, s.week - 1)) return false; for (let w = 1; w < s.week; w++) if (isHalt(s, w)) return false; return true; }
      return false;
    }
    case 'biome': return (x.any ?? []).includes(baseBiome(s));
    case 'building': {
      const names = x.any ?? (x.b ? [x.b] : []);
      return names.some(n => { const b = s.base.buildings[n]; return !!b && (x.tier == null || (x.exact ? b.tier === x.tier : b.tier >= x.tier)); });
    }
    case 'toggle': {
      const b = x.b ? s.base.buildings[x.b] : undefined, n = b ? treeOf(b.name).find(t => t.kind === 'toggle' && t.label === x.toggle) : undefined;
      if (!b || !n || !activeNodes(s, b)[n.id]) return false;
      return n.item ? b.toggles[n.id] !== false : !!b.toggles[n.id];
    }
    case 'gold': return isArr(x.is)[0] === 'rich' ? c.wages > 0 && s.gold >= PILE_WEEKS * c.wages : s.gold < c.wages;
    case 'need': {
      const need = x.need ?? '', ms = c.mercs;
      if (!ms.length) return false;
      const short = (m: Merc): boolean => (m.unmet ?? []).includes(need) || (m.needs[need] ?? 0) <= EPS;
      return isArr(x.is)[0] === 'short' ? ms.some(short) : ms.every(m => !short(m));
    }
    case 'stock': { const is = isArr(x.is)[0] ?? ''; return x.good === 'any' ? stockGoods(c).some(g => stockIs(c, g, is)) : stockIs(c, x.good ?? '', is); }
    case 'prestige': {
      const now = standingOf(s), min = typeof x.min === 'number' ? x.min - 1 : -1; // D-1103 point 1603: a tier's number
      if (!x.reached) return now.index >= min;
      // D-1103 point 1604: a tier's own event takes its week's slot, so "reached" reads the tier events of the last weeks
      return (s.events?.log ?? []).some(p => { const n = /^tier\.(\d+)$/.exec(p.id); return !!n && s.week - p.week <= NEW_TIER_WEEKS && (min < 0 || Number(n[1]) - 1 === min); });
    }
    case 'quest': {
      const q = c.quest, is = isArr(x.is)[0];
      if (!q.ran || !hasDiff(x, q.diff)) return false;
      return is === 'won' ? q.won : is === 'lost' ? !q.won : is === 'down' ? q.downs.size > 0 : is === 'noDown' ? q.downs.size === 0 : is === 'standout' ? !!q.mvp : true;
    }
    case 'held': return heldCount(c, x.what ?? '', x.star) >= (typeof x.min === 'number' ? x.min : 1);
    case 'factions': {
      const a = slotId(x.a, sl), b = slotId(x.b, sl);
      return c.running.some(r => r.shape === x.shape && (!a || r.a === a || r.b === a) && (!b || r.a === b || r.b === b) && (!a || !b || a !== b));
    }
    case 'favour': {
      const ok = (id: string | undefined): boolean => !!id && (typeof x.min === 'number' ? favour(s, id) >= x.min - EPS : true) && (x.under != null ? favour(s, id) < x.under - EPS : true);
      if (x.faction === 'any') return FACTIONS.some(f => ok(f.id));
      if (x.faction === 'both') return ok(sl.faction) && ok(sl.other);
      if (x.faction === 'warSide') return c.running.some(r => r.shape === 'War' && (ok(r.a) || ok(r.b)));
      return ok(slotId(x.faction, sl));
    }
    case 'companyLevel': return c.level >= (typeof x.min === 'number' ? x.min : 0);
    case 'morale': { const ms = c.mercs; return ms.length > 0 && ms.filter(m => xpBar(m).blocked).length * 2 >= ms.length; }
    case 'region': return conditions(s).some(v => v.effect.kind === 'quest' && !!v.effect.region && !v.good);
    case 'milestone': return milestone(c, x);
    default: return false;
  }
}
const sameOk = (x: ListCond, a: Merc, b: Merc): boolean =>
  !x.same || (x.same === 'race' ? raceOf(a) === raceOf(b) : (a.traits.find(t => t.kind === 'background')?.name ?? '?a') === (b.traits.find(t => t.kind === 'background')?.name ?? '?b'));

/** How many of a held thing the company has: captives (of a star), thralls, consumables of a kind, unopened relic Unknowns. */
const inStar = (m: Merc, star?: { min?: number; max?: number }): boolean => { const st = unitStar(m); return (star?.min == null || st >= star.min - EPS) && (star?.max == null || st <= star.max + EPS); };
function heldCount(c: ListCtx, what: string, star?: { min?: number; max?: number }): number {
  const s = c.s;
  const items = (kind: string): number => (s.inv?.stacks ?? []).filter(x => x.kind === kind).reduce((a, x) => a + x.n, 0);
  switch (what) {
    case 'captive': return c.pens.filter(m => inStar(m, star)).length;
    case 'thrall': return c.thralls.filter(m => inStar(m, star)).length;
    case 'Healing potion': return items('heal');
    case 'Skill XP item': return items('skillXp');
    case 'Raise a skill': return items('raise');
    case 'unopened relic Unknown': return s.roster.tickets.filter(t => t.kind === 'relic').length;
    default: return 0;
  }
}
/** A first in the company's history, on the week just resolved. */
function milestone(c: ListCtx, x: ListCond): boolean {
  const s = c.s, h = s.history, last = h.at(-1), is = Array.isArray(x.is) ? x.is[0] : x.is;
  if (!last) return false;
  if (is === 'firstThrall') return (last.thralls ?? 0) > 0 && h.slice(0, -1).every(l => (l.thralls ?? 0) === 0);
  if (is === 'firstYear') return s.week === P.calendar.yearWeeks + 1;
  if (is === 'mercCount') return last.mercs >= (x.n ?? Infinity) && (h.at(-2)?.mercs ?? 0) < (x.n ?? Infinity);
  if (is === 'firstQuestWon') {
    const won = (l: typeof last): boolean => l.quest?.outcome === 'win' && hasDiff(x, l.quest.difficulty);
    return won(last) && !h.slice(0, -1).some(won);
  }
  return false;
}

// ------------------------------------------------------------ binding

/** The units a cast role draws from when no condition names its kind: a thrall or a captive where its cast words say so, else a merc. */
function castPool(c: ListCtx, words: string | undefined, bound: boolean): Merc[] {
  const w = lc(words ?? '');
  if (/captive/.test(w)) return c.pens;
  if (/thrall/.test(w)) return c.thralls;
  return bound ? [...c.mercs, ...c.thralls] : c.mercs; // bound by a pair, kin or quest condition: any unit of the company (D-1103 point 1426's one pool)
}

type UnitTest = (m: Merc) => boolean;
type PairTest = (a: Merc, b: Merc) => boolean;
interface Plan { roles: ('A' | 'B')[]; tests: Record<'A' | 'B', UnitTest[]>; kinds: Record<'A' | 'B', boolean>; bound: Record<'A' | 'B', boolean>; pair: PairTest[]; company: (() => boolean)[] }

/** Sort the event's conditions into each role's tests, the pair's and the company's, for one slot assignment. */
function plan(c: ListCtx, e: ListEvent, sl: Slots): Plan {
  const s = c.s, p: Plan = { roles: [], tests: { A: [], B: [] }, kinds: { A: false, B: false }, bound: { A: false, B: false }, pair: [], company: [] };
  const cast = e.cast === 'all' ? {} : e.cast;
  const on = (r: 'A' | 'B', t: UnitTest, kind = false): void => { p.tests[r].push(t); p.bound[r] = true; if (kind) p.kinds[r] = true; };
  const roles = (x: ListCond): ('A' | 'B')[] => (x.role === 'AB' ? ['A', 'B'] : x.role === 'A' || x.role === 'B' ? [x.role] : []);
  for (const x of e.when) {
    const rs = roles(x);
    switch (x.k) {
      case 'unit':
        if (!rs.length) p.company.push(() => company(c, x, sl, e));
        for (const r of rs) on(r, m => unitOk(c, x, m, sl, e), true);
        break;
      case 'group':
        if (x.role !== 'AB') { p.company.push(() => company(c, x, sl, e)); break; }
        on('A', m => unitOk(c, x.units![0]!, m, sl, e), true);
        on('B', m => unitOk(c, x.units![1]!, m, sl, e), true);
        p.pair.push((a, b) => sameOk(x, a, b));
        break;
      case 'pair':
        if (x.role === 'AB') { p.bound.A = p.bound.B = true; p.pair.push((a, b) => relOk(s, a.id, b.id, x.rel ?? [])); }
        else if (rs.length) for (const r of rs) on(r, m => [...c.mercs, ...c.thralls].some(o => o.id !== m.id && relOk(s, m.id, o.id, x.rel ?? [])));
        else p.company.push(() => company(c, x, sl, e));
        break;
      case 'kin':
        if (x.role === 'AB') { p.bound.A = p.bound.B = true; p.pair.push((a, b) => kinTie(s, a.id, b.id) === x.tie); }
        else if (rs.length) for (const r of rs) on(r, m => (x.tie === 'offscreen' ? offscreenKin(s, m.id) : [...c.mercs, ...c.thralls].some(o => kinTie(s, m.id, o.id) === x.tie)));
        else p.company.push(() => company(c, x, sl, e));
        break;
      case 'life':
        if (x.role === 'AB') { p.bound.A = p.bound.B = true; p.pair.push((a, b) => weddingOk(s, a.id, b.id)); }
        else p.company.push(() => company(c, x, sl, e));
        break;
      case 'quest':
        p.company.push(() => { const q = c.quest; return q.ran && hasDiff(x, q.diff); });
        if (rs.length) for (const r of rs) on(r, m => (x.is === 'standout' ? c.quest.mvp === m.id : x.is === 'down' ? c.quest.downs.has(m.id) : c.quest.squad.has(m.id)));
        else p.company.push(() => company(c, x, sl, e));
        break;
      case 'held':
        p.company.push(() => company(c, x, sl, e));
        for (const r of rs) on(r, m => (x.what === 'thrall' ? !!m.thrall : !!m.captive) && inStar(m, x.star), true);
        break;
      default:
        p.company.push(() => company(c, x, sl, e));
    }
  }
  for (const r of ['A', 'B'] as const) if (cast[r] != null || p.bound[r]) p.roles.push(r);
  return p;
}

/** The units that can take a role: its pool (by its conditions' kinds, else its cast words), every test passed. */
function candidates(c: ListCtx, e: ListEvent, p: Plan, r: 'A' | 'B'): Merc[] {
  const words = e.cast === 'all' ? undefined : e.cast[r];
  const pool = p.kinds[r] ? c.all : castPool(c, words, p.bound[r]);
  return pool.filter(m => p.tests[r].every(t => t(m)));
}

/** Every cast for one slot assignment (A and B distinct), in roster order; `first` stops at the first. */
function casts(c: ListCtx, e: ListEvent, sl: Slots, first: boolean): Binding[] {
  const p = plan(c, e, sl);
  if (!p.company.every(t => t())) return [];
  const base: Binding = { ...(sl.faction ? { faction: sl.faction } : {}), ...(sl.other ? { other: sl.other } : {}) };
  const hasA = p.roles.includes('A'), hasB = p.roles.includes('B');
  const able = (r: 'A' | 'B'): Merc[] => candidates(c, e, p, r).filter(m => !(m.thrall && e.free?.includes(r))); // point 1636
  const As = hasA ? able('A') : [undefined], Bs = hasB ? able('B') : [undefined];
  const out: Binding[] = [];
  for (const a of As) for (const b of Bs) {
    if (a && b && a.id === b.id) continue;
    if (a && b && !p.pair.every(t => t(a, b))) continue;
    out.push({ ...base, ...(a ? { A: a.id } : {}), ...(b ? { B: b.id } : {}) });
    if (first) return out;
  }
  return out;
}

/** The slots an event uses ({faction}, {other}) anywhere in its conditions or effects. */
const slotsUsed = (e: ListEvent): { faction: boolean; other: boolean } => {
  const j = JSON.stringify([e.when, e.give]);
  const two = j.includes('"faction":"both"'); // point 1636: "who":"both" is the event's two units, never two factions (it hung a random faction on 169 events)
  return { faction: j.includes('{faction}') || two, other: j.includes('{other}') || two };
};
const pickBy = <T>(key: string, xs: readonly T[]): T | undefined => (xs.length ? xs[hash(key) % xs.length] : undefined);

/** Why `e` fits or not now: its binding (null: it cannot fire) and the conditions the game cannot read yet (then it never fits). */
export function fitWhy(s: GameState, e: ListEvent, c: ListCtx = new ListCtx(s)): { binding: Binding | null; unsupported: string[] } {
  const unsupported = unsupportedOf(e);
  if (unsupported.length) return { binding: null, unsupported };
  if (!landsOn(s, e)) return { binding: null, unsupported };
  if (factionEvent(e) && !factionsOpen(s)) return { binding: null, unsupported }; // D-1103 point 1579
  const used = slotsUsed(e), fs = FACTIONS.map(f => f.id), key = `${s.seed}:${s.week}:${e.id}`;
  const slotSets: Slots[] = [];
  for (const f of used.faction ? fs : [undefined]) for (const o of used.other ? fs.filter(x => x !== f) : [undefined]) slotSets.push({ ...(f ? { faction: f } : {}), ...(o ? { other: o } : {}) });
  // the slots first (those with a cast), by hash; then the cast among that assignment's, by hash
  const ok = slotSets.filter(sl => casts(c, e, sl, true).length > 0), sl = pickBy(`${key}:slots`, ok);
  if (!sl) return { binding: null, unsupported };
  return { binding: pickBy(key, casts(c, e, sl, false)) ?? null, unsupported };
}

/** D-1103 point 1579 (the designer: "i think you need to gate faction events behind embassy built"): an event about the factions (the
 *  Factions family; a faction's favour or the factions' relations read; a unit's people's faction at war; a faction slot; a favour change
 *  given) fits only once the Embassy stands. */
const FACTION_EVENT = new Map<string, boolean>();
export function factionEvent(e: ListEvent): boolean {
  let x = FACTION_EVENT.get(e.id);
  if (x == null) {
    const j = JSON.stringify(e.when);
    x = e.fam === 'Factions' || e.when.some(c => c.k === 'favour' || c.k === 'factions') || /"factionAt"|"peopleOf":"warFoe"/.test(j) || /\{faction\}|\{other\}/.test(JSON.stringify([e.when, e.give])) || e.give.some(g => g.row === 24);
    FACTION_EVENT.set(e.id, x);
  }
  return x;
}

/**
 * D-1103 point 1557 (the designer: "things like "fine clothes -100%" etc shouldnt appear until the corresponding goods is actually being
 * used"): an event whose effect acts on one named thing fits only while that thing is in play: a good's use (row 9) only when the company
 * used that good last week (the report's `used`), a named building's Effectiveness or goods (rows 4, 3) only while it stands.
 */
export function landsOn(s: GameState, e: ListEvent): boolean {
  return e.give.every(g =>
    g.row === 9 ? !!g.item && (s.report?.used?.[g.item] ?? 0) > EPS
    : (g.row === 4 || g.row === 3) && g.b && g.b !== 'workplaceOfA' ? !!s.base.buildings[g.b]
    : true);
}

/** Whether event `e` can fire now, with its cast bound ({ A?, B? } unit ids and the faction slots it filled), or null. Picks among the
 *  fits by a hash of `${s.seed}:${s.week}:${e.id}`; never s.rng. A condition the game cannot read yet makes it never fit (unsupportedOf). */
export function fits(s: GameState, e: ListEvent, c: ListCtx = new ListCtx(s)): Binding | null {
  return fitWhy(s, e, c).binding;
}

/** The list's coverage: events whose every condition is read, and each unread condition with its count. */
export function whenCoverage(events: readonly ListEvent[] = LIST_EVENTS): { events: number; supported: number; unsupported: Record<string, number> } {
  const un: Record<string, number> = {};
  let ok = 0;
  for (const e of events) { const u = unsupportedOf(e); if (!u.length) ok++; for (const w of u) un[w] = (un[w] ?? 0) + 1; }
  return { events: events.length, supported: ok, unsupported: un };
}
/** FACTION_OF_RACE for give.ts (a unit's people's faction when it has no origin). */
export const peopleFaction = (c: ListCtx, m: Merc): string | undefined => c.origin(m) ?? FACTION_OF_RACE[raceOf(m) as keyof typeof FACTION_OF_RACE]?.id;
