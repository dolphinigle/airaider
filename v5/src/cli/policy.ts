// The auto-player (ARCHITECTURE.md "Text UI"; D-0321 principle 9: a sensible, simple player who chooses). It reads only
// choices() and what the screens show (state and the engine's read helpers), and returns one listed choice. Pure: the same
// state gives the same pick, so the tests, `auto` and the bench share it.
//
// How it plays a week:
//   board   level-ups first, then the quest it can likely win that pays best (estimateQuest), with its strongest fit squad;
//           else no quest.
//   base    one task at a time, each found by peeking at a screen's choices (choices() with that screen open) and then
//           walking there: level-ups · Unknowns (reveal, hire, keep, replace junk, buy a room) · Jobs (a priority list of
//           slots, best skill first) · relics · forging · selling surplus · the goal list (research, build, upgrades) ·
//           the Market · War Room targeting · End week.
//   run     node by node; retreats when the next fight looks lost.
//   reward / report: reveals, then on.

import type { Choice, Command, GameState, Merc, ScreenName } from '../engine/types';
import {
  P, activeNodes, buildCost, buildable, canWork, choices, estimateQuest, freeCells, freeRooms, gearQuality, jobOf, libraryOpen, nextFight, nodeState,
  power, prestigeFree, relicIn, researchOpen, skillLevel, slotScore, slotWants, treeOf, wage, NEED_OF, RELIC_NODE,
} from '../engine/index';
import { BUILDINGS, GOODS, JOBS, isBattleSkill } from '../engine/data';
import { sameCmd } from '../engine/util';
import { needItems, openSlots, unlockedGoods } from '../engine/base';

// ------------------------------------------------------------ the policy's own knobs (a player's habits, not game rules)

/** The auto-player's habits. Not game tunables (those live in engine/params.ts): this is how one sensible player chooses. */
export const HABITS = {
  minWin: 0.6,            // takes a quest only if the estimate clears it at least this often
  injuryCost: 0.5,        // a merc downed costs this × the easy quest's budget in the quest's value
  maxInjuriesToGo: 1,     // a merc with more injuries than this stays home
  riskyWin: 0.9,          // ... with a badly hurt merc in the squad, only this sure and with nobody expected down
  retreatBelow: 0.25,     // retreats when the next fight's estimate falls below this
  wageReserveWeeks: 1,    // keeps this many weeks of wages in gold after a gold purchase
  pileWeeks: 15,          // gold above this many weeks of wages is spare (the Market, forging)
  prestigeMargin: 0.08,   // keeps this share of Prestige held free (a squad away dips it)
  minScore: 20,           // a purchase scored below this is never wanted
  replaceMargin: 2,       // a recruit replaces the weakest merc when it scores this much higher
  onlyWorkerBonus: 8,     // keep score added for each built building's Job only this merc can take
  keepRelics: 2,          // unplaced relics kept for later slots; the rest sell
  keepMaterials: 2,       // unforged materials kept; the rest sell
  enableScore: 66,        // re-enabling a disabled entry ranks with a new need research
  noHandsCut: 40,         // a building with a Job scores this much less while no hand is spare to work it
  wallPush: 45,           // score added to buys that make the goods the top goal lacks
  stockWeeks: 8,          // a good with this many weeks of use in stock needs no more workers
  saveWeeks: 6,           // saves for the top goal (skips cheaper buys of the currency it lacks) if it is this close
};

// ------------------------------------------------------------ small reads

type Target = { screen: ScreenName; id?: string };
interface Act { at: Target; cmd: Command }

const PEEKS = new WeakMap<GameState, Map<string, Choice[]>>();
/** The choices a screen would list now (choices() with that screen open), cached per state: several tasks look. */
function peek(s: GameState, at: Target): Choice[] {
  let m = PEEKS.get(s);
  if (!m) { m = new Map(); PEEKS.set(s, m); }
  const key = `${at.screen}:${at.id ?? ''}`;
  let cs = m.get(key);
  if (!cs) { cs = choices({ ...s, screen: { name: at.screen, ...(at.id ? { id: at.id } : {}), from: 'base' } }); m.set(key, cs); }
  return cs;
}
const find = (cs: Choice[], cmd: Command): Choice | undefined => cs.find(c => sameCmd(c.cmd, cmd));
const byId = (cs: Choice[], id: string): Choice | undefined => cs.find(c => c.id === id);
const weeklyWages = (s: GameState): number => s.roster.mercs.reduce((a, m) => a + wage(m), 0);
export const goldReserve = (s: GameState): number => Math.max(5, HABITS.wageReserveWeeks * weeklyWages(s));
const allUnits = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.captives];
const category = (b: string): string => BUILDINGS[b]?.category ?? '';

/** How much a merc is worth keeping: level, star, battle skills, its best work skill star; injuries count against it. */
export function mercScore(m: Merc): number {
  const work = Object.entries(m.skills).filter(([k]) => !isBattleSkill(k)).map(([, v]) => v!.star).sort((a, b) => b - a);
  return 1.5 * m.level + 3 * m.star + 1.5 * m.battle.length + (work[0] ?? 1) - 2 * m.injuries.length;
}

/** Built buildings' Jobs nobody on the roster can take that this Stranger could (a recruit who fills a gap). */
function gapsFilled(s: GameState, m: Merc): number {
  let n = 0;
  for (const b of Object.keys(s.base.buildings)) for (const j of JOBS[b] ?? []) if (j.kind === 'worker' && j.skill && canWork(m, j) && !allUnits(s).some(u => canWork(u, j))) n++;
  return n;
}

/** mercScore, plus a large bonus for each built building's Job only this unit can take (the base's only Cook stays). */
export function keepScore(s: GameState, m: Merc): number {
  let only = 0;
  for (const b of Object.keys(s.base.buildings)) for (const j of JOBS[b] ?? []) {
    if (j.kind !== 'worker' || !j.skill || !canWork(m, j)) continue;
    if (!allUnits(s).some(u => u.id !== m.id && canWork(u, j))) only++;
  }
  return mercScore(m) + HABITS.onlyWorkerBonus * only;
}

// ------------------------------------------------------------ the entry point

/** One pick from the listed choices (undefined only if nothing is listed). */
export function autoPick(s: GameState, cs: Choice[]): Choice | undefined {
  if (s.phase === 'run') return runPick(s, cs);
  if (s.phase === 'reward') return rewardPick(s, cs) ?? byId(cs, 'next') ?? cs[0];
  if (s.phase === 'report') return byId(cs, 'next') ?? cs[0];
  if (s.screen.name === 'board') return boardPick(s, cs) ?? cs[0];
  const act = baseAct(s);
  if (!act) return byId(cs, 'end') ?? byId(cs, 'back') ?? cs[0];
  return walk(s, cs, act) ?? byId(cs, 'end') ?? byId(cs, 'back') ?? cs[0];
}

/** Click the act's choice if its screen is open, else the step toward it (base → roster → merc card; anything else → back). */
function walk(s: GameState, cs: Choice[], act: Act): Choice | undefined {
  const here = s.screen, at = act.at;
  if (here.name === at.screen && (here.id ?? '') === (at.id ?? '')) return find(cs, act.cmd);
  if (at.screen === 'merc' && here.name === 'roster') return cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === at.id);
  if (here.name === 'base') {
    const want = at.screen === 'merc' ? 'roster' : at.screen;
    return cs.find(c => c.cmd.t === 'open' && c.cmd.screen === want && (want !== 'building' || c.cmd.id === at.id));
  }
  return byId(cs, 'back');
}

/** The first base task that has something to do (each act is checked against the peeked screen, so it is always listed there). */
function baseAct(s: GameState): Act | null {
  return levelAct(s) ?? prestigeAct(s) ?? unknownsAct(s) ?? jobsAct(s) ?? relicAct(s) ?? forgeAct(s) ?? sellAct(s) ?? buyAct(s) ?? marketAct(s) ?? targetAct(s);
}
/** An act if `cmd` is listed on that screen. */
const listed = (s: GameState, at: Target, cmd: Command | undefined): Act | null => (cmd && find(peek(s, at), cmd) ? { at, cmd } : null);

// ------------------------------------------------------------ the quest board

/** The strongest squad of `size` for a quest: fighters by Power (lightly injured ones last), the fullest HP in front. */
export function pickSquad(s: GameState, size: number, risky = false): string[] {
  const cap = risky ? P.roster.maxInjuries - 1 : HABITS.maxInjuriesToGo; // a merc one injury from death never goes
  const ok = s.roster.mercs.filter(m => m.injuries.length <= cap);
  const fighters = ok.filter(m => m.battle.length).sort((a, b) => power(s, b) - power(s, a));
  const rest = ok.filter(m => !m.battle.length).sort((a, b) => a.injuries.length - b.injuries.length || b.level - a.level);
  return [...fighters, ...rest].slice(0, size).sort((a, b) => b.hp - a.hp).map(m => m.id);
}

/**
 * The quest worth taking: the best expected value (win × budget, less downs) among those it likely wins; null = no quest.
 * A squad with a badly hurt merc (more injuries than HABITS.maxInjuriesToGo) is tried only where nobody should go down.
 */
export function chooseQuest(s: GameState): { quest: string; squad: string[]; win: number } | null {
  const easy = s.quest.board.find(q => q.difficulty === 'easy')?.budget ?? 0;
  let best: { quest: string; squad: string[]; win: number; value: number } | null = null;
  for (const q of s.quest.board) {
    for (const risky of [false, true]) {
      const squad = pickSquad(s, q.size, risky);
      if (squad.length < q.size) continue;
      const e = estimateQuest(s, q, squad);
      if (e.win < (risky ? HABITS.riskyWin : HABITS.minWin) || (risky && e.downs > 0)) continue;
      const value = e.win * q.budget - e.downs * HABITS.injuryCost * easy;
      if (!best || value > best.value) best = { quest: q.id, squad, win: e.win, value };
      break; // the safer squad, when it qualifies
    }
  }
  return best;
}

function boardPick(s: GameState, cs: Choice[]): Choice | undefined {
  const lv = cs.find(c => c.cmd.t === 'levelUp');
  if (lv) return lv;
  const plan = s.quest.plan;
  if (byId(cs, 'ok')) return byId(cs, 'ok');
  if (plan.quest) {
    const q = s.quest.board.find(x => x.id === plan.quest)!, pick = chooseQuest(s);
    const want = (pick?.quest === q.id ? pick.squad : pickSquad(s, q.size)).filter(id => !plan.squad.includes(id));
    for (const id of want) { const c = find(cs, { t: 'squad', unit: id, op: 'add' }); if (c) return c; }
    return byId(cs, 'fill') ?? byId(cs, 'skip');
  }
  const pick = chooseQuest(s);
  return (pick && find(cs, { t: 'selectQuest', quest: pick.quest })) || byId(cs, 'skip');
}

// ------------------------------------------------------------ the run and the reward

function runPick(s: GameState, cs: Choice[]): Choice | undefined {
  const f = nextFight(s);
  if (f && f.estimate.win < HABITS.retreatBelow && byId(cs, 'retreat')) return byId(cs, 'retreat');
  return byId(cs, 'go') ?? cs[0];
}

/** On the Reward screen: reveal, then hire or keep into free rooms; anything else waits for the Unknowns screen. */
function rewardPick(s: GameState, cs: Choice[]): Choice | undefined {
  const rv = cs.find(c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all');
  if (rv) return rv;
  for (const m of s.roster.met) {
    const c = find(cs, { t: m.captive ? 'keep' : 'hire', unit: m.id });
    if (c) return c;
  }
  return undefined;
}

// ------------------------------------------------------------ base tasks

/** Entries the base can't run without: Prestige buildings (they hold the rest up) and the Mess Hall (Food has a penalty). */
const essential = (s: GameState, e: { building: string }): boolean =>
  category(e.building) === 'Prestige' || e.building === 'Mess Hall' || (e.building === 'Infirmary' && s.roster.mercs.some(m => m.injuries.length));

/**
 * Held below in use (a Prestige dip): Disable the newest non-essential entry, so the shortfall never reaches the Prestige
 * buildings that would earn it back (D-0307: Disable frees Prestige at once; Enable later, no gold).
 */
function prestigeAct(s: GameState): Act | null {
  const es = s.base.prestige.entries, inUse = es.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
  if (s.base.prestige.held >= inUse) return null;
  const e = [...es].reverse().find(x => !x.disabled && !essential(s, x));
  return e ? listed(s, { screen: 'research' }, { t: 'disable', entry: e.id }) : null;
}

function levelAct(s: GameState): Act | null {
  const c = peek(s, { screen: 'roster' }).find(x => x.cmd.t === 'levelUp');
  return c ? { at: { screen: 'roster' }, cmd: c.cmd } : null;
}

/** Reveal every Unknown; hire recruits into free rooms (buying a room, or replacing the weakest merc, for a better one); keep captives into free cells, else sell them. */
function unknownsAct(s: GameState): Act | null {
  const at: Target = { screen: 'unknowns' }, ro = s.roster;
  if (!ro.tickets.length && !ro.met.length) return null;
  const cs = peek(s, at);
  const rv = cs.find(c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all');
  if (rv) return { at, cmd: rv.cmd };
  for (const m of ro.met) {
    if (m.captive) {
      const c = find(cs, { t: 'keep', unit: m.id }) ?? cs.find(x => x.cmd.t === 'sell' && x.cmd.id === m.id) ?? find(cs, { t: 'pass', unit: m.id });
      if (c) return { at, cmd: c.cmd };
      continue;
    }
    const hire = find(cs, { t: 'hire', unit: m.id });
    if (hire) return { at, cmd: hire.cmd };
    const room = roomAct(s);
    const weakest = [...ro.mercs].filter(x => !s.quest.plan.squad.includes(x.id)).sort((a, b) => keepScore(s, a) - keepScore(s, b))[0];
    const better = weakest && mercScore(m) + HABITS.onlyWorkerBonus * gapsFilled(s, m) > keepScore(s, weakest) + HABITS.replaceMargin;
    if (room && (better || ro.mercs.length < 6)) return room;
    if (better) { const a = listed(s, { screen: 'merc', id: weakest.id }, { t: 'dismiss', unit: weakest.id }); if (a) return a; }
    const pass = find(cs, { t: 'pass', unit: m.id });
    if (pass) return { at, cmd: pass.cmd };
  }
  return null;
}

/** The Dormitory's next room, if it can be bought now (gold reserve kept). */
function roomAct(s: GameState): Act | null {
  const at: Target = { screen: 'building', id: 'Dormitory' };
  const c = peek(s, at).find(x => x.cmd.t === 'buy' && x.cmd.node === 'room');
  if (!c || s.gold - Number(c.preview?.gold ?? 0) < goldReserve(s)) return null;
  return { at, cmd: c.cmd };
}

// ------------------------------------------------------------ Jobs: a priority list of slots, best skill first

interface Slot { building: string; job: number; prio: number }

/** Goods the base uses each week: what the need buildings serve now, plus last week's recipe and toggle inputs. */
function usedGoods(s: GameState): Set<string> {
  const out = new Set<string>();
  for (const [g, f] of Object.entries(s.base.flows)) if (f.used > 0) out.add(g);
  for (const [b, need] of Object.entries(NEED_OF)) if (s.base.buildings[b]) for (const i of needItems(need)) if (i.tier === 1) i.goods.forEach(g => out.add(g));
  return out;
}

/** Priority of a need building's first worker (Food first: it alone has a penalty at zero, D-0307). */
const needPrio = (need: string, injured: boolean, captives: number): number =>
  need === 'Food' ? 96 : need === 'Medicine' ? (injured ? 93 : 60) : need === 'Discipline' || need === 'Keep' ? (captives ? 70 : 0) : 89;

interface JobCtx { used: Set<string>; injured: boolean; makers: Set<string>; feeds: Map<string, number>; prestigeWall: boolean }

/** How much a Job slot matters this week (the k-th copy of a Job counts less). */
function slotPrio(s: GameState, b: string, k: number, copy: number, x: JobCtx): number {
  const j = JOBS[b]![k]!, cat = category(b), wages = weeklyWages(s);
  if (j.kind === 'trainee') return 12;
  if (j.kind === 'patient') return 0; // patients are placed apart
  if (x.makers.has(b)) return copy ? 70 : 90; // the top goal waits on its goods
  const need = NEED_OF[b];
  if (need) return copy ? 30 : needPrio(need, x.injured, s.roster.captives.length);
  if (cat === 'Prestige') {
    if (copy) return 40;
    // its Prestige holds up what was bought with it (losing it dims the newest buys); else it is a nice-to-have
    const src = s.base.prestige.sources[b] ?? 0, inUse = s.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
    return inUse > s.base.prestige.held - src || src === 0 && x.prestigeWall ? 94 : 60;
  }
  if (cat === 'Gatherers' || cat === 'Workshops') {
    const bs = s.base.buildings[b]!, goods = unlockedGoods(s, bs).filter(g => bs.ticks.includes(g));
    const low = (g: string): boolean => (s.stock[g] ?? 0) < HABITS.stockWeeks * Math.max(0.5, s.base.flows[g]?.used ?? 0);
    const feed = Math.max(0, ...goods.filter(low).map(g => x.feeds.get(g) ?? 0)); // a need good running low: just below its server
    if (feed && !copy) return feed - 0.5;
    if (b === 'Work Yard' && !copy) return 75; // wood for every early build
    if (goods.some(g => x.used.has(g) && low(g))) return copy ? 55 : 80;
    return copy ? 10 : 35;
  }
  if (b === 'Inn') return 88; // recruits are the main gacha (D-0291)
  if (b === 'Market') return s.gold > HABITS.pileWeeks * wages ? 55 : 15;
  if (b === 'Training Ground' || b === 'Training Pit') return 20;
  return 20;
}

interface Staffing { want: Map<string, string>; spare: number }
const STAFF = new WeakMap<GameState, Staffing>();

/**
 * The wanted Jobs: unit → "building#job", slots by priority, best skill first; injured mercs rest as Patients when a Doctor
 * is placed. `spare`: units left over or in low-priority slots (the manpower the base can still give a new building).
 */
export function desiredJobs(s: GameState): Staffing {
  const hit = STAFF.get(s);
  if (hit) return hit;
  const res = staffing(s, candidates(s)[0]);
  STAFF.set(s, res);
  return res;
}
const BASELINE = new WeakMap<GameState, Staffing>();
/**
 * Staffing before any goal push. The goal list reads it (spare hands, which buildings get a worker), so the goal never
 * depends on the Jobs as they stand now: otherwise each assignment could change the goal and the goal the assignment.
 */
const baseline = (s: GameState): Staffing => { let r = BASELINE.get(s); if (!r) { r = staffing(s, undefined); BASELINE.set(s, r); } return r; };
const spareHands = (s: GameState): number => baseline(s).spare;
const staffedBuildings = (s: GameState): Set<string> => new Set([...baseline(s).want.values()].map(k => k.split('#')[0]!));

function staffing(s: GameState, top: Candidate | undefined): Staffing {
  const units = allUnits(s), away = new Set(s.quest.plan.squad);
  const feeds = new Map<string, number>();
  for (const [b, need] of Object.entries(NEED_OF)) {
    if (!s.base.buildings[b]) continue;
    const p = needPrio(need, false, s.roster.captives.length);
    for (const i of needItems(need)) if (i.tier <= s.base.buildings[b]!.tier) i.goods.forEach(g => feeds.set(g, Math.max(feeds.get(g) ?? 0, p)));
  }
  const x: JobCtx = { used: usedGoods(s), injured: s.roster.mercs.some(m => m.injuries.length), makers: wallMakers(top), feeds, prestigeWall: !!top?.short.includes('Prestige') };
  const slots: Slot[] = [];
  for (const b of Object.values(s.base.buildings)) {
    const act = activeNodes(s, b); // dimmed slot copies don't count (prestige.md: a disabled upgrade goes dark)
    b.jobs.forEach((_, k) => { for (let c = 0; c < 1 + (act[`slot${k}`] ?? 0); c++) slots.push({ building: b.name, job: k, prio: slotPrio(s, b.name, k, c, x) }); });
  }
  slots.sort((a, b) => b.prio - a.prio);
  const place = (patients: Merc[]): { out: Map<string, string>; prio: Map<string, number> } => {
    const out = new Map<string, string>(), prio = new Map<string, number>();
    const pk = JOBS.Infirmary?.findIndex(j => j.kind === 'patient') ?? -1;
    for (const m of patients) out.set(m.id, `Infirmary#${pk}`);
    for (const sl of slots) {
      if (sl.prio <= 0) continue;
      const j = JOBS[sl.building]![sl.job]!, key = `${sl.building}#${sl.job}`;
      const free = units.filter(u => !out.has(u.id) && canWork(u, j));
      if (!free.length) continue;
      // never read the Jobs as they stand: the wanted Jobs must not change as the player moves units toward them
      const lvl = (u: Merc): number => (j.skill ? skillLevel(u, j.skill as never) : 0);
      // the squad's slots idle this week (D-0320), so goers take the least-needed slots; captives take shared Jobs first, freeing mercs
      free.sort((a, b) => Number(away.has(a.id)) - Number(away.has(b.id)) || lvl(b) - lvl(a) || (a.captive ? -1 : 1) - (b.captive ? -1 : 1));
      out.set(free[0]!.id, key);
      prio.set(free[0]!.id, sl.prio);
    }
    return { out, prio };
  };
  // patients: 2+ injuries, or a fighter with one, not going this week, up to the Patient slots
  const inf = s.base.buildings.Infirmary, pk = JOBS.Infirmary?.findIndex(j => j.kind === 'patient') ?? -1;
  const doc = JOBS.Infirmary?.find(j => j.kind === 'worker');
  const bestDoc = doc ? [...units].filter(u => canWork(u, doc)).sort((a, b) => (doc.skill ? skillLevel(b, doc.skill as never) - skillLevel(a, doc.skill as never) : 0))[0] : undefined;
  const sick = inf ? s.roster.mercs.filter(m => m !== bestDoc && !away.has(m.id) && (m.injuries.length >= 2 || (m.injuries.length && m.battle.length)))
    .sort((a, b) => b.injuries.length - a.injuries.length).slice(0, inf.jobs[pk]?.slots ?? 0) : [];
  let r = place(sick);
  if (sick.length && ![...r.out.values()].includes(`Infirmary#${JOBS.Infirmary!.findIndex(j => j.kind === 'worker')}`)) r = place([]); // no Doctor: nobody rests
  const spare = units.filter(u => !r.out.has(u.id) || (r.prio.get(u.id) ?? 100) < 50).length;
  return { want: r.out, spare };
}
const jobKey = (s: GameState, unit: string): string | null => { const j = jobOf(s, unit); return j ? `${j.building}#${j.job}` : null; };

/** The next assign or unassign that moves the base toward desiredJobs. */
function jobsAct(s: GameState): Act | null {
  const want = desiredJobs(s).want;
  for (const [unit, key] of want) {
    if (jobKey(s, unit) === key) continue;
    const [building, k] = key.split('#') as [string, string], job = Number(k), b = s.base.buildings[building]!;
    const at: Target = { screen: 'building', id: building };
    const a = listed(s, at, { t: 'assign', unit, building, job });
    if (a) return a;
    const squatter = b.jobs[job]!.workers.find(w => want.get(w) !== key); // the slot is full: free it first
    if (squatter) { const u = listed(s, at, { t: 'unassign', unit: squatter }); if (u) return u; }
  }
  return null;
}

// ------------------------------------------------------------ relics, gear, selling

/** Place the best loose relic in the open empty slot it scores best in (rooms and cells too). */
function relicAct(s: GameState): Act | null {
  const loose = s.roster.relics.filter(r => !r.slot).sort((a, b) => b.star - a.star);
  if (!loose.length) return null;
  const empty = openSlots(s).filter(x => !relicIn(s, x));
  if (!empty.length) return null;
  const screens: Target[] = [
    ...new Set(empty.map(x => (x.kind === 'building' ? `building:${x.building}` : x.kind === 'room' ? 'dorm:' : 'cells:'))),
  ].map(k => { const [screen, id] = k.split(':') as [ScreenName, string]; return id ? { screen, id } : { screen }; });
  let best: { act: Act; score: number } | null = null;
  for (const at of screens) {
    for (const c of peek(s, at)) {
      if (c.cmd.t !== 'placeRelic') continue;
      const cmd = c.cmd;
      if (relicIn(s, cmd.slot)) continue; // empty slots only: no rotating
      const r = loose.find(x => x.id === cmd.relic);
      if (!r) continue;
      const score = r.star * 10 + slotScore(r, slotWants(s, cmd.slot));
      if (!best || score > best.score) best = { act: { at, cmd }, score };
    }
  }
  return best?.act ?? null;
}

/** Forge the best material onto the strongest fighter with locker room, when spare gold covers it; wear the better kit. */
function forgeAct(s: GameState): Act | null {
  const fighters = s.roster.mercs.filter(m => m.battle.length).sort((a, b) => power(s, b) - power(s, a));
  for (const m of fighters) { // wear the best kit in the locker
    const best = [...m.gear.locker].sort((a, b) => gearQuality(b) - gearQuality(a))[0];
    const worn = m.gear.locker.find(g => g.id === m.gear.worn);
    if (best && best.id !== m.gear.worn && (!worn || gearQuality(best) > gearQuality(worn))) { const a = listed(s, { screen: 'merc', id: m.id }, { t: 'wear', unit: m.id, gear: best.id }); if (a) return a; }
  }
  if (!s.roster.materials.length || !s.base.buildings.Smithy) return null;
  const mat = [...s.roster.materials].sort((a, b) => b.star - a.star)[0]!;
  for (const m of fighters.slice(0, 3)) {
    const at: Target = { screen: 'merc', id: m.id }, c = peek(s, at).find(x => x.cmd.t === 'forge' && x.cmd.material === mat.id);
    if (c && s.gold - Number(c.preview?.cost ?? 0) >= goldReserve(s) * 2) return { at, cmd: c.cmd };
  }
  return null;
}

/** Sell what has no use: in debt, anything (Unknowns, materials, loose relics, then captives); else relics and materials past the keep counts. */
function sellAct(s: GameState): Act | null {
  const at: Target = { screen: 'market' }, cs = peek(s, at).filter(c => c.cmd.t === 'sell');
  if (!cs.length) return null;
  const ro = s.roster;
  const kindOf = (c: Choice): string => (c.cmd.t === 'sell' ? c.cmd.kind : '');
  if (s.gold < 0) {
    const order = ['ticket', 'material', 'relic', 'captive'];
    const placed = new Set(ro.relics.filter(r => r.slot).map(r => r.id));
    const c = [...cs].filter(x => !(x.cmd.t === 'sell' && placed.has(x.cmd.id))).sort((a, b) => order.indexOf(kindOf(a)) - order.indexOf(kindOf(b)))[0];
    if (c) return { at, cmd: c.cmd };
  }
  const loose = ro.relics.filter(r => !r.slot).sort((a, b) => a.star - b.star);
  if (loose.length > HABITS.keepRelics) { const c = cs.find(x => x.cmd.t === 'sell' && x.cmd.id === loose[0]!.id); if (c) return { at, cmd: c.cmd }; }
  const mats = [...ro.materials].sort((a, b) => a.star - b.star);
  if (mats.length > HABITS.keepMaterials) { const c = cs.find(x => x.cmd.t === 'sell' && x.cmd.id === mats[0]!.id); if (c) return { at, cmd: c.cmd }; }
  return null;
}

// ------------------------------------------------------------ the goal list: research, build, upgrades

export interface Candidate { kind: 'research' | 'build' | 'node' | 'enable'; building: string; node?: string; label: string; score: number; serves?: boolean; prestige: number; gold: number; wp: number; materials: string[]; short: string[] }

/** Goods the next need tier wants (the items of built need buildings), and the building materials of the next cost rung. */
function wantedGoods(s: GameState): Set<string> {
  const out = new Set<string>();
  const top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  for (const [b, need] of Object.entries(NEED_OF)) {
    const bs = s.base.buildings[b];
    if (!bs) continue;
    for (const i of needItems(need)) if (i.tier <= bs.tier + 1) i.goods.forEach(g => out.add(g));
  }
  for (const g of P.base.costMaterials[Math.min(3, top)] ?? []) out.add(g);
  return out;
}
/** Can the base make (or does it hold) this good? */
const makes = (s: GameState, g: string): boolean => (s.stock[g] ?? 0) > 0.5 || Object.values(s.base.buildings).some(b => unlockedGoods(s, b).includes(g));
/** Does research of `b` lead to a wanted good (it makes one, or it is a building whose goods some wanted good comes from)? */
const makesWanted = (b: string, wanted: Set<string>): boolean => [...wanted].some(g => GOODS[g]?.sources.some(x => x.building === b));

function researchScore(s: GameState, id: string, wanted: Set<string>, unbuilt: number): number {
  const sec = Object.values(BUILDINGS).find(b => b.name === id)?.category ?? '';
  const injured = s.roster.mercs.some(m => m.injuries.length);
  const prestigeBuilt = Object.keys(s.base.buildings).filter(b => category(b) === 'Prestige').length;
  let v = 10;
  if (id === 'Mess Hall') v = 100;
  else if (id === 'Infirmary') v = s.roster.mercs.some(m => m.injuries.length >= 2) ? 98 : injured ? 85 : 55; // healing before fighters run out
  else if (NEED_OF[id] === 'Keep' || NEED_OF[id] === 'Discipline') v = s.base.buildings['Captive Quarters'] ? 55 : 0;
  else if (sec === 'Morale' && NEED_OF[id]) v = 70;
  else if (sec === 'Prestige') v = prestigeBuilt <= 1 ? 85 : 55;
  else if (id === 'Captive Quarters') v = Object.entries(NEED_OF).some(([b, n]) => !['Keep', 'Discipline'].includes(n) && (s.base.buildings[b]?.tier ?? 0) >= 2) ? 50 : 0;
  else if (id === 'Market') v = s.week > 6 ? 45 : 15;
  else if (sec === 'Gatherers' || sec === 'Workshops') v = makesWanted(id, wanted) ? 50 : 12;
  else if (id === 'Training Ground') v = 25;
  return v - 45 * unbuilt; // finish what it started first
}

function nodeScore(s: GameState, b: string, kind: string, n: { good?: string; item?: string; consumes?: string[] }, wanted: Set<string>, idle: number): number {
  const cat = category(b), need = NEED_OF[b], bs = s.base.buildings[b]!, staffed = !bs.jobs.length || staffedBuildings(s).has(b);
  switch (kind) {
    case 'room': return b === 'Dormitory' ? (freeRooms(s) <= 0 ? 75 : 0) : freeCells(s) <= 0 ? 45 : 0; // more hands: the walk's main wall
    case 'slot': return idle > 0 && staffed ? (need || cat === 'Prestige' ? 60 : 45) : 0;
    case 'tier': return b === 'Dormitory' ? (freeRooms(s) <= 0 ? 55 : 30) : need ? 50 : cat === 'Prestige' ? (staffed ? 55 : 20) : staffed ? 35 : 15;
    case 'eff': return staffed ? 28 : 0;
    case 'relic': return s.roster.relics.some(r => !r.slot) ? 45 : 22;
    case 'yield': return n.good && wanted.has(n.good) ? 48 : 15;
    case 'toggle': {
      if (n.item) return (n.consumes ?? []).some(g => makes(s, g)) ? 62 : 22;
      return (n.consumes ?? []).some(g => (s.stock[g] ?? 0) > 2) && staffed ? 22 : 0;
    }
    default: return 15;
  }
}

/** Every purchase the base could make now or later, scored; `short` lists what it lacks (empty = affordable). */
const CANDS = new WeakMap<GameState, Candidate[]>();
/** Every purchase, scored, with a push toward what the top goal lacks (cached per state: several tasks ask). */
export function candidates(s: GameState): Candidate[] {
  const hit = CANDS.get(s);
  if (hit) return hit;
  const raw = rawCandidates(s), top0 = raw.find(c => c.score >= HABITS.minScore), wall = top0?.short ?? [];
  const makers = wallMakers(top0);
  for (const c of raw) {
    const cat = category(c.building);
    if (wall.includes('Prestige') && (cat === 'Prestige' || c.building === RELIC_NODE) && c.kind !== 'enable') c.score += c.kind === 'node' ? 20 : 30;
    if (wall.includes('goods') && makers.has(c.building) && (c.kind !== 'node' || /^(slot|eff|yield)/.test(c.node ?? ''))) { c.score += HABITS.wallPush; c.serves = true; }
    if (wall.includes('goods') && c.building === 'Market' && c.kind !== 'node') { c.score += 20; c.serves = true; }
  }
  const out = raw.filter(c => c.score >= HABITS.minScore).sort((a, b) => b.score - a.score || a.gold - b.gold);
  CANDS.set(s, out);
  return out;
}
/** The buildings that make what a goal lacks in goods (its cost materials or its seed). */
function wallMakers(c: Candidate | undefined): Set<string> {
  const out = new Set<string>();
  if (!c?.short.includes('goods')) return out;
  for (const g of c.materials) for (const src of GOODS[g]?.sources ?? []) out.add(src.building);
  return out;
}

function rawCandidates(s: GameState): Candidate[] {
  const out: Candidate[] = [], wanted = wantedGoods(s);
  const free = prestigeFree(s), reserve = goldReserve(s);
  // keep free what a dip could take: a share of held, plus what Prestige buildings worked by this week's squad hold (their slots idle)
  // (read from the wanted Jobs, never the Jobs as they stand, so the goal holds still while units move)
  const goersAt = new Set(s.quest.plan.squad.map(id => baseline(s).want.get(id)?.split('#')[0]).filter((b): b is string => !!b && category(b) === 'Prestige'));
  const margin = Math.floor(HABITS.prestigeMargin * s.base.prestige.held + [...goersAt].reduce((a, b) => a + (s.base.prestige.sources[b] ?? 0), 0));
  const unbuilt = buildable(s).length;
  const spare = spareHands(s), idle = spare;
  // manpower (the walk's main wall): a new building with a Job needs a hand to run it
  const hurt = s.roster.mercs.some(m => m.injuries.length >= 2);
  const hands = (b: string): number => ((JOBS[b] ?? []).some(j => j.kind === 'worker') && b !== 'Mess Hall' && !(b === 'Infirmary' && hurt) && spare <= 0 ? -HABITS.noHandsCut : 0);
  const lack = (c: { prestige: number; gold: number; wp: number; materials: string[]; seed?: { good: string; units: number } | null }): string[] => {
    const sh: string[] = [];
    if (c.prestige && c.prestige > free - margin) sh.push('Prestige');
    if (c.gold && c.gold > s.gold - reserve) sh.push('gold');
    if (c.wp > c.materials.reduce((a, g) => a + (s.stock[g] ?? 0) * goodValueOf(g), 0) + 1e-9) sh.push('goods');
    if (c.seed && (s.stock[c.seed.good] ?? 0) < c.seed.units) sh.push('goods');
    return sh;
  };
  if (libraryOpen(s)) {
    for (const r of researchOpen(s)) {
      if (!r.ready) continue;
      const score = researchScore(s, r.id, wanted, unbuilt) + hands(r.id);
      out.push({ kind: 'research', building: r.id, label: `research ${r.id}`, score, prestige: r.cost, gold: 0, wp: 0, materials: [], short: lack({ prestige: r.cost, gold: 0, wp: 0, materials: [] }) });
    }
  }
  for (const name of buildable(s)) {
    const c = buildCost(name), prod = category(name) === 'Gatherers' || category(name) === 'Workshops';
    out.push({ kind: 'build', building: name, label: `build ${name}`, score: (prod && !makesWanted(name, wanted) ? 40 : 92) + hands(name), prestige: 0, gold: c.gold, wp: c.wp, materials: c.materials, short: lack(c) });
  }
  for (const b of Object.values(s.base.buildings)) {
    const act = activeNodes(s, b);
    for (const n of treeOf(b.name)) {
      const st = nodeState(s, b, n, act);
      if (st.blocked && !st.blocked.startsWith('short of')) continue;
      const score = nodeScore(s, b.name, n.kind, n, wanted, idle);
      out.push({ kind: 'node', building: b.name, node: n.id, label: `${b.name}: ${n.label}`, score, prestige: st.cost.prestige, gold: st.cost.gold, wp: st.cost.wp, materials: st.cost.materials, short: lack(st.cost) });
    }
  }
  // re-enable what a dip made it Disable (no gold: D-0307), before buying more
  for (const e of s.base.prestige.entries) {
    if (!e.disabled) continue;
    // a need building or the Infirmary comes back first; no margin: it was running before the dip
    const first = !!NEED_OF[e.building] || essential(s, e);
    out.push({ kind: 'enable', building: e.id, label: `enable ${e.label}`, score: first ? 99 : HABITS.enableScore, prestige: e.cost, gold: 0, wp: 0, materials: [], short: e.cost > free ? ['Prestige'] : [] });
  }
  // the relic-slot node lives on the Research screen
  const rn = peek(s, { screen: 'research' }).find(c => c.cmd.t === 'research' && c.cmd.building === RELIC_NODE);
  if (rn) {
    const pv = rn.preview as { prestige: number; gold: number; wp: number; materials: string[] };
    out.push({ kind: 'research', building: RELIC_NODE, label: RELIC_NODE, score: nodeScore(s, 'Library', 'relic', {}, wanted, idle), prestige: pv.prestige, gold: pv.gold, wp: pv.wp, materials: pv.materials, short: lack(pv) });
  }
  return out.sort((a, b) => b.score - a.score || a.gold - b.gold);
}
const goodValueOf = (g: string): number => (GOODS[g] ? P.base.goodValueWp[GOODS[g]!.tier - 1] ?? 1 : 1);

/** The goal: the top-scored purchase, affordable or not (the bench's "next wanted purchase"). */
export function wantedGoal(s: GameState): Candidate | null {
  return candidates(s)[0] ?? null;
}

/** The act for a candidate on its screen. */
function candidateAct(c: Candidate): Act {
  if (c.kind === 'research') return { at: { screen: 'research' }, cmd: { t: 'research', building: c.building } };
  if (c.kind === 'enable') return { at: { screen: 'research' }, cmd: { t: 'enable', entry: c.building } };
  if (c.kind === 'build') return { at: { screen: 'base' }, cmd: { t: 'build', building: c.building } };
  return { at: { screen: 'building', id: c.building }, cmd: { t: 'buy', building: c.building, node: c.node! } };
}

/** The best affordable purchase; a close top goal holds back what it lacks (the player saves for it). */
function buyAct(s: GameState): Act | null {
  const cs = candidates(s);
  const reserved = new Set<string>();
  const top = cs[0];
  if (top && top.short.length && !top.short.includes('goods')) {
    // save only for a goal a few weeks off at the recent pace (gold: net change + wages; Prestige: held's rise)
    const h = s.history.slice(-4), weeks = Math.max(1, h.length), before = s.history.at(-1 - h.length);
    const goldIn = h.length ? (h.at(-1)!.gold - (before?.gold ?? P.start.gold)) / weeks + weeklyWages(s) : 0;
    const presIn = h.length ? (h.at(-1)!.prestigeHeld - (before?.prestigeHeld ?? 0)) / weeks : 0;
    const gaps = [
      top.short.includes('gold') ? (top.gold - s.gold) / Math.max(1e-9, goldIn) : 0,
      top.short.includes('Prestige') ? (top.prestige - prestigeFree(s)) / Math.max(1e-9, presIn) : 0,
    ];
    if (Math.max(...gaps) <= HABITS.saveWeeks) top.short.forEach(x => reserved.add(x));
  }
  for (const c of cs) {
    if (c.short.length) continue;
    // saving for the goal holds back other buys of what it lacks, except buys that make its goods
    if (c !== top && !c.serves && ((reserved.has('gold') && c.gold > 0) || (reserved.has('Prestige') && c.prestige > 0))) continue;
    const act = candidateAct(c);
    if (find(peek(s, act.at), act.cmd)) return act;
  }
  return null;
}

// ------------------------------------------------------------ the Market and the War Room

/** With a Trader at work and spare gold: Unknowns (recruits while rooms are free), and any need good the base is out of. */
function marketAct(s: GameState): Act | null {
  const at: Target = { screen: 'market' }, cs = peek(s, at).filter(c => c.cmd.t === 'buyWare');
  if (!cs.length) return null;
  const spare = s.gold - HABITS.pileWeeks * weeklyWages(s), used = usedGoods(s);
  for (const c of cs) {
    if (c.cmd.t !== 'buyWare') continue;
    const id = c.cmd.ware, w = s.quest.market.find(x => x.id === id)!;
    if (w.good && used.has(w.good) && (s.stock[w.good] ?? 0) < 1 && s.gold - w.price >= goldReserve(s) * 2) return { at, cmd: c.cmd };
    if (w.ticket && w.price <= spare && (w.ticket.kind !== 'recruit' || freeRooms(s) > 0)) return { at, cmd: c.cmd };
  }
  return null;
}

/** Once War Room targeting opens: tick recruits (the main gacha, D-0291). */
function targetAct(s: GameState): Act | null {
  if (s.quest.target.kinds.includes('recruit')) return null;
  return listed(s, { screen: 'building', id: 'War Room' }, { t: 'target', kind: 'recruit', on: true });
}

