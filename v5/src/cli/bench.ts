// The balance bench (D-0321, D-0323; balance.md §2 "Progress metrics"): plays seeds offline with the auto-player and prints
// the progress metrics. `npm run -s cli -- bench --seeds 4 --weeks 120 [--set quest.marketMarkup=1.5,base.wpToGold=8]`.
// Reads the engine's history lines (one per week) plus what it sees between steps (gold in and out, the goal at End week).
//
// Speed (E-0199): `--quick` is seeds 1-3 x 60 weeks, the default for prototype balance passes (designer 2026-11-13: "its fine to
// make the balancer less robust for playtesting"); `--full` seeds 1-8 x 120, only on request (explicit --seeds, --from, --weeks win). `--jobs N` plays the seeds in N forked children (default min(3, cores - 1); `--jobs 1` serial);
// the report and the --dump file are the same at any N (only the timings differ). `--baseline <commit>` prints the same bench of
// another commit instead (bench-cache.ts): run once from `git archive <commit> v5`, then reused from experiments/.bench-cache/
// in the main checkout, keyed by that commit's v5 tree hash and the args, so an experiment's main baseline is free after its
// first run: `npm run -s cli -- bench --quick --baseline main --dump raw/base.json > raw/base.txt` (still inside the heavy lock).

import { RARITY, xpBar, BEDS_NODE, DECAY_NODE, FOOD_GOODS, P, RATION_GOOD, activeNodes, boostPct, boostTotals, decayLevels, tileTotals, choices, forgeOpen, hasAccess, isHalt, maxHp, medicineOut, needServing, newGame, HARD_NODE, NIGHTMARE_NODE, rungsPaid, servedItems, step, unitStar, wage, workW } from '../engine/index';
import type { Command, Difficulty, GameState, Merc, TallyKey, WeekLog } from '../engine/types';
import { BASIC_NEEDS, BUILDINGS, DREADS, JOBS, NEEDS } from '../engine/data';
import { NEED_OF, goodLevel, workerWp } from '../engine/base';
import { goodValue, isDread, isProduction, itemDrawShare, itemPoints, rationDraw, needItems } from '../engine/base/tree';
import { controlShare, defianceSum, freeCells, freeRooms, levelsLost, manpowerFits, manpowerLimit, manpowerUsed, moraleNeed, supported } from '../engine/index'; // D-0813: the manpower table
import { squadLevel } from '../engine/quest/board';
import { writeFileSync } from 'node:fs';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { HABITS, autoPick, boardOdds, goldReserve, goodsShortWp, setIgnoreOptional, setProfile, stallGoldPerWp, wantedGoal } from './policy';

/** balance.md §2 pass lines (E-0039 r4, ruling b): the gap line's weeks; the fighters' Morale-walled share that fails a seed. */
const GAP_WEEKS = 120, FIGHTER_WALL = 0.5;
const BIG: TallyKey[] = ['hire', 'keep', 'levelUp', 'build', 'upgrade', 'research'];
const SMALL: TallyKey[] = ['unknown', 'identify', 'place', 'forge', 'contract', 'starUp']; // D-0405: an accepted Supply or Relic deal and a resolved Merc loan are progress; D-0474: a skill raised ½★ (capped at 5★, not an endless buy)

/** `--set a.b=1,c.d=[1,2]`: overrides P by path (values as JSON, else strings). */
export function applySets(spec: string | undefined): string[] {
  if (!spec) return [];
  // split on commas outside brackets and braces, so nested values (`a=[[1,2],[3,4]]`, `b={"x":1,"y":2}`) stay whole
  const parts: string[] = [];
  let depth = 0, cur = '';
  for (const ch of spec) {
    if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; continue; }
    if (ch === '[' || ch === '{') depth++;
    if (ch === ']' || ch === '}') depth--;
    cur += ch;
  }
  parts.push(cur);
  return parts.filter(Boolean).map(kv => {
    const [path, raw] = kv.split('=') as [string, string];
    const keys = path.split('.');
    // E-0355: `HABITS.x=v` sets an auto-player habit (policy.ts) the same way, so habits are searched like numbers (and the playstyle switch)
    let o = (keys[0] === 'HABITS' ? (keys.shift(), HABITS) : P) as unknown as Record<string, unknown>;
    for (const k of keys.slice(0, -1)) { if (!(k in o)) throw new Error(`--set: no P.${path}`); o = o[k] as Record<string, unknown>; }
    const last = keys.at(-1)!;
    if (!(last in o)) throw new Error(`--set: no P.${path}`);
    let v: unknown;
    try { v = JSON.parse(raw); } catch { v = raw; }
    o[last] = v;
    return `${path}=${raw}`;
  });
}

/** What the bench sees in one week besides the history line. */
interface WeekSeen {
  log: WeekLog;
  goldIn: number;          // gold gained (quest pay, sales)
  goldSpent: number;       // gold spent at home (buildings, upgrades, forging, the Market), wages apart
  goal: { label: string; short: string[]; gap: number; wall: string | null; stall?: boolean; goldGap?: number; materials?: string[] } | null; // goldGap: the gold shortfall alone, in weeks of income (D-0512: wall depth)
  moraleWalled: number;    // mercs with full XP whose Morale is short of the next level
  xpShort: number;         // mercs whose Morale allows the next level, XP not full
  walledIds: string[];
  fightersWalled: number;  // share of the fighters (mercs with a battle skill) Morale-walled
  week: number;
  stockWp: number;         // stock worth in WP
  usedWp: number;          // goods used this week, in WP
  made: Record<string, number>; // units made, bought or dropped this week, by good (the goods gap's income)
  progress: boolean;
  big: number;
  checks: number[];        // each check taken this week: its odds (passed or not, below)
  passed: number;          // checks passed
  errors: number;
  gold: { quest: number; requests: number; other: number }; // gold in this week by avenue (BT-009): quest pay, Contracts Office deals, the rest (sales, events)
  size: number;            // BT-003: the board's squad size that week
  odds: Partial<Record<Difficulty, { win: number; downs: number }>>; // BT-003: the shown odds of each card for the squad a player would send, when the week began
  world: { med: number; band: number } | null; // D-0521 (E-0177): the board's medium level (the world level) and the board squad's fighting level, when the week began
  homeMorale: number; boughtMorale: number; // E-0363 (D-0916): the upper Morale goods (tier-2+ need and dread items) made at home and bought at the Market this week, in WP
  homeWp: number;          // goods the base made this week, in WP (home production: goods are not gold, the peg 1 WP = P.base.wpToGold shows its worth)
  forge: ForgeSeen[];      // D-0427, BT-010: each relic forged this week
  forged: number;          // relics forged so far (cumulative), the gold spent on forging so far, relics placed so far (tally place)
  forgeGold: number;
  placed: number;
  pens: PensSeen;          // D-0428, BT-011: the pens so far (cumulative): skill XP trained at the Pit, captives sold, sold to a Captive buyer, upgraded, gold
  man: ManSeen;            // D-0813, D-0815, D-0812 point 3: manpower used and the limit, the Thrall masters at work and the handled share
  rungs: number;           // D-0367: Prestige ladder rungs paid so far (BT-011: the ignoring player must still reach each, later)
  tileGold: number;        // D-0549: gold spent on tiles so far (cumulative); unusedWp, rawWp: the production buildings' work this week no tile took, and their workers' work
  gateUnused: number;      // D-0552: of the unused work, the part in buildings with a tile skipped for a skill gate or a gated tile idle (work below a gate)
  madeGoods: string[];     // D-0552: the goods home work made this week
  unusedWp: number;
  rawWp: number;
  boosts: number;          // D-0453, D-1018: production gold levels bought so far (cumulative) and the gold they cost (the gold sink)
  boostGold: number;
  starUps: number;         // D-0474 (BT-012): Skill Star-ups bought so far (cumulative) and the gold they cost
  starUpGold: number;
  atGate: number;          // D-0512: the share of mercs under the top level whose level is the one their Morale supports (no slack: Morale is the next level's gate)
  hands: number;           // D-0524 (E-0180): units standing in a Job slot (mercs and thralls)
  needHands: number;       // D-0524: of them, the ones in a need chain's Job: a Gatherers, Workshops or Morale building (goods made or served)
  moraleHands: number;     // D-0760 (E-0340): of them, the workers in a Morale building's worker Job
  hungry: number;          // D-0524: mercs short of Food or Drink this week (hunger or thirst above 0)
  unmet: Record<string, number>; // D-0546 (E-0194): mercs carrying each basic need's unmet penalty this week
  starters: number;        // D-0524: starting mercs still in the roster
  // E-0353 (D-0800 point 6, the late game's instruments):
  spend: Record<string, number>; // gold spent this week by category (spendCat; wages, healing fees and the gold's decay from the week's line)
  incomeAvg: number;       // gold in a week, mean over the last 8 weeks (gold held in weeks of income)
  tix: [number, number, number, number]; // Market Unknowns this week: plain seen, premium seen, plain bought, premium bought
  mkt: number;             // 0 no Market, 1 a Market, 2 a Trader worked it (its output) this week
  roles: Record<Role, [number, number, number, number]>; // each role's mercs summed: basket WP, item points, mercs, wages (basketOf; the week to come)
  top: [number, number] | null; // the top home worker: its work (workerWp, no toggles) and its wage
  decayGold: number;       // the week's decay: gold, goods in WP; the Guild Vaults' levels and factor
  decayWp: number;
  vaults: number;
  injuries: number;        // injuries taken this week (a heal short of its fee is none)
  // E-0368 (balance.md s5 "Reading the bench by the spine"): production hands (worker places in production buildings), their work and the
  // Effectiveness they stand in (summed over hands, building eff - 1), every worker's Effectiveness the same way, and the mean merc level
  spine: { ph: number; pw: number; pe: number; wh: number; we: number; lv: number; ps: number; ws: number }; // ps, ws: the Job skill's star summed (production hands, all workers; D-0937)
}
type Role = 'home' | 'quest' | 'idle';
const ROLES: Role[] = ['home', 'quest', 'idle'];
/** E-0353: a gold purchase's category, from the command that spent it (the stall's ware read before the buy). */
function spendCat(s: GameState, cmd: Command): string {
  switch (cmd.t) {
    case 'build': return 'builds';
    case 'buy': return cmd.node === DECAY_NODE ? 'vaults' : cmd.node === BEDS_NODE ? 'unlocks' : 'upgrades';
    case 'goldLevel': return 'goldLevels';
    case 'boost': return 'boosts';
    case 'buyTile': return 'tiles';
    case 'research': return 'research';
    case 'buyWare': { const w = s.quest.market.find(x => x.id === cmd.ware); return !w?.ticket ? 'mktGoods' : w.premium ? 'premiums' : 'tickets'; }
    case 'starUp': return 'starUps';
    default: return 'other';
  }
}
const SPEND = ['wages', 'builds', 'upgrades', 'unlocks', 'goldLevels', 'boosts', 'tiles', 'research', 'mktGoods', 'tickets', 'premiums', 'forge', 'vaults', 'heal', 'starUps', 'other', 'decay'];
/**
 * E-0353: a merc's basket as the engine sets it for the week to come (week.ts baskets and draws, without Fat / Skinny, Need Drain,
 * Need Met Free or a short good's share): WP of goods a week (each goods item's share x its tier's budget, D-0791) and item points.
 */
function basketOf(s: GameState, m: Merc): [number, number] {
  let wp = 0, pts = 0;
  for (const need of NEEDS) {
    const served = needServing(s, need);
    if (!served && !(BASIC_NEEDS as readonly string[]).includes(need)) continue;
    const items = served ? servedItems(s, need) : needItems(need).filter(i => i.tier === 1 && i.goods.length);
    const goods: [number, string, number][] = [];
    for (const i of items) {
      if (!i.goods.length) { if (served) pts += itemPoints(need, i.tier); continue; }
      const ok = served ? i.goods.filter(g => hasAccess(s, m.id, g)) : [i.goods[0]!];
      const g = ok.find(x => (s.stock[x] ?? 0) > 1e-9) ?? ok[0];
      const t = g && served ? goodLevel(s, need, g, i.tier) : i.tier; // D-0931: drawn and scored at its spending level
      if (served && g) pts += itemPoints(need, t, i.tier);
      if (g) goods.push([t, g, i.tier]);
    }
    for (const [t, g, own] of goods) wp += (served ? itemDrawShare(need, g, t, own) : rationDraw(g, need)) * goodValue(g); // each item its spending level's WP; a ration its own
  }
  return [wp, pts];
}
/** D-0524 (E-0180): the building categories whose Jobs are the need chains (the goods are made there, or served to the mercs). */
const NEED_CHAIN = new Set(['Gatherers', 'Workshops', 'Morale']);
/** D-0468, D-0474 (BT-012): units are grown, not replaced: the star-ups bought (each one's target star), the starting roster's ids. */
interface UnitsSeen { starUps: number; gold: number; to: number[]; firstWeek: number | null; starters: string[]; went: Record<string, number> } // went: each merc's last week on a quest
/** D-0428, BT-011: what the pens did so far in a seed (cumulative over its weeks). */
interface PensSeen { xp: number; sold: number; soldGold: number; buyer: number; buyerGold: number; upgraded: number; wonOver: number; toPens: number; bought: number; boughtGold: number } // D-0857: upgraded = broken into thralls by the Warden
/** D-0427, D-0802, BT-010 (no hoarding): one relic the Forge made as the bench saw it: its gold, the Forge's work that week against the Material's need, and how long the Material was held. */
interface ForgeSeen { gold: number; work: number; need: number; held: number; aimed: boolean }

/** D-0426 item 4: what a seed found: Unknowns gained by kind and source, the first Material's week, the pens' first week and the
 *  captive Unknowns gained after it, the rare-find moments (`find` events) by where and kind, the relics a Prestige prize paid. */
interface FindsSeen { tickets: Record<string, Record<string, number>>; firstMaterial: number | null; forgeWeek: number | null; hardWeek: number | null; nightmareWeek: number | null; pensWeek: number | null; captivesAfterPens: number; captivesBefore: number; events: Record<string, number>; leans: LeansSeen }
/** D-0466, D-0464 (X1 bench columns): Unknowns gained and their leans, each rolled lean's strength and whether it applied, and the best skill star of each merc at hire. */
interface LeansSeen { tickets: number; leans: number; rolls: Record<string, { n: number; hit: number }>; hired: number[] }
/**
 * D-0449 to D-0452: the rations seen on a seed: mercs gone over Food and over Drink (and how many of them in a winter week), the weeks
 * each ration good ended at zero, the weeks every Medicine good ended out and a merc ended carrying a wound (unhealed), the squad's
 * HP share at each quest's start (carried HP, D-0451), and the quests won, all and those that started with a wounded goer.
 */
interface RationsSeen { food: number; drink: number; winterLeft: number; out: Record<string, number>; medOut: number; unhealed: number; starts: number[]; quests: number; wins: number; woundedStarts: number; woundedWins: number }
interface SeedRun { unlocks: { beds: number | null; forge: number | null }; seed: number; weeks: WeekSeen[]; seconds: number; deaths: number; left: number; units: UnitsSeen; winterFood: number[]; stuck: string | null; errors: string[]; steps: number; final: GameState; finds: FindsSeen; rations: RationsSeen }

const wpOf = goodValue; // D-0800: goods in WP at the one value the engine prices them at
/** E-0363 (D-0916): the goods the Morale and dread tiers above tier 1 draw (the upper Morale goods: made at home or bought). */
const MORALE_GOODS = new Set([...NEEDS, ...DREADS].flatMap(n => needItems(n).filter(i => i.tier >= 2).flatMap(i => i.goods)));
const median = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)]! : 0; };
const r1 = (x: number): string => String(Math.round(x * 10) / 10);
const pct = (x: number): string => `${Math.round(x * 100)}%`;
const sgnPct = (x: number): string => `${x >= 0 ? '+' : ''}${pct(x)}`; // E-0368: a signed share (a dimmed building stands under +0%)

/** The goal's gap in weeks (balance.md §2): for each currency it lacks, shortfall ÷ average net income over the last 4 weeks; the largest. */
function goalGap(s: GameState, seen: WeekSeen[]): WeekSeen['goal'] {
  const g = wantedGoal(s);
  if (!g) return null;
  if (!g.short.length) return { label: g.label, short: [], gap: 0, wall: null };
  const last = seen.slice(-4), n = Math.max(1, last.length);
  const gaps: [string, number][] = [];
  let goldGap: number | undefined;
  const wages = s.roster.mercs.length ? last.reduce((a, w) => a + w.log.wages, 0) / n : 0;
  const inc = last.reduce((a, w) => a + w.goldIn, 0) / n - wages;
  if (g.short.includes('gold')) {
    const need = g.gold - (s.gold - goldReserve(s));
    goldGap = need <= 0 ? 0 : inc > 0 ? need / inc : Infinity;
    gaps.push(['gold', goldGap]);
  }
  if (g.short.includes('Prestige')) {
    const free = s.base.prestige.held - s.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
    const need = g.prestige - free + Math.floor(HABITS.prestigeMargin * s.base.prestige.held);
    const first = seen.at(-1 - last.length)?.log.prestigeHeld ?? last[0]?.log.prestigeHeld ?? 0;
    const inc = ((last.at(-1)?.log.prestigeHeld ?? 0) - first) / n;
    gaps.push(['Prestige', need <= 0 ? 0 : inc > 0 ? need / inc : Infinity]);
  }
  if (g.short.includes('goods')) {
    const have = g.materials.reduce((a, m) => a + (s.stock[m] ?? 0) * wpOf(m), 0), need = g.wp - have;
    // balance.md §2: income averaged over the last 4 weeks (lowest-stock-first makes a given good only some weeks)
    const made = last.reduce((a, w) => a + g.materials.reduce((b, m) => b + (w.made[m] ?? 0) * wpOf(m), 0), 0) / n;
    const madeGap = need <= 0 ? 0 : made > 0 ? need / made : Infinity;
    // E-0039 r5: goods the stall stocks are gold away: the goal's gold plus the shortfall at the stall's price, at the gold income
    const gpw = stallGoldPerWp(s, g.materials);
    const buy = gpw == null ? Infinity : Math.max(0, g.gold + goodsShortWp(s, g) * gpw - (s.gold - goldReserve(s)));
    const buyGap = gpw == null ? Infinity : buy <= 0 ? 0 : inc > 0 ? buy / inc : Infinity;
    if (buyGap < madeGap) gaps.push(['stall', buyGap]); else gaps.push(['goods', madeGap]);
  }
  gaps.sort((a, b) => b[1] - a[1]);
  // balance.md §2 (Claude's reading, E-0043 r8b; designer: "its up to u"): a goods shortfall the stall fills sooner is still a
  // goods wall (the goal waits on goods; gold is how the player answers it), flagged so the report can split it out
  const top = gaps[0];
  return { label: g.label, short: g.short, gap: top?.[1] ?? 0, wall: top ? (top[0] === 'stall' ? 'goods' : top[0]) : null, stall: top?.[0] === 'stall', goldGap, materials: g.materials };
}

/** Problems in a state: non-finite numbers anywhere (path), negative stock. */
export function sanity(s: GameState): string[] {
  const out: string[] = [];
  const walk = (x: unknown, path: string): void => {
    if (out.length > 5) return;
    if (typeof x === 'number') { if (!Number.isFinite(x)) out.push(`${path} = ${x}`); return; }
    if (Array.isArray(x)) { x.forEach((v, i) => walk(v, `${path}[${i}]`)); return; }
    if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, `${path}.${k}`);
  };
  walk({ ...s, history: s.history.slice(-1) }, 'state');
  for (const [g, n] of Object.entries(s.stock)) if (n < -1e-6) out.push(`negative stock ${g} ${n}`);
  return out;
}

/** Play one seed for `weeks` weeks with the auto-player. */
export function playSeed(seed: number, weeks: number): SeedRun {
  const t0 = performance.now();
  let s = newGame({ seed });
  const seen: WeekSeen[] = [], errors: string[] = [];
  let gained: Record<string, number> = {};
  let checks: number[] = [], passed = 0;
  let odds: WeekSeen['odds'] = {}, oddsWeek = 0, oddsSize = 1, world: WeekSeen['world'] = null;
  let goldIn = 0, goldSpent = 0, goal: WeekSeen['goal'] = null, stuck: string | null = null, guard = 0, steps = 0, weekErrors = 0, questGold = 0;
  let forges: ForgeSeen[] = [], forged = 0, forgeGold = 0, placed = 0;
  const pens: PensSeen = { xp: 0, sold: 0, soldGold: 0, buyer: 0, buyerGold: 0, upgraded: 0, wonOver: 0, toPens: 0, bought: 0, boughtGold: 0 };
  const winterFood: number[] = []; // D-0426
  const rations: RationsSeen = { food: 0, drink: 0, winterLeft: 0, out: Object.fromEntries(Object.values(RATION_GOOD).map(g => [g, 0])), medOut: 0, unhealed: 0, starts: [], quests: 0, wins: 0, woundedStarts: 0, woundedWins: 0 };
  let woundedGoer = false;
  const unlocks: SeedRun['unlocks'] = { beds: null, forge: null }; // E-0353: the week each unlock was first open (D-0799 beds; D-0802 the Forge built)
  let spend: Record<string, number> = {}, tix: WeekSeen['tix'] = [0, 0, 0, 0], injuries = 0, boughtMorale = 0;
  const waresSeen = new Set<string>();
  const units: UnitsSeen = { starUps: 0, gold: 0, to: [], firstWeek: null, starters: s.roster.mercs.map(m => m.id), went: {} }; // D-0468, D-0474 (BT-012)
  const matSeen = new Map<string, number>(); // a Material's id → the week it was first held (BT-010: how long Materials wait for the forge)
  const finds: FindsSeen = { tickets: {}, firstMaterial: null, forgeWeek: null, hardWeek: null, nightmareWeek: null, pensWeek: null, captivesAfterPens: 0, captivesBefore: 0, events: {}, leans: { tickets: 0, leans: 0, rolls: {}, hired: [] } }, ticketSeen = new Set<string>(), metSeen = new Set<string>();
  while (s.history.length < weeks) {
    if (oddsWeek !== s.week && s.phase === 'plan' && s.quest.board.length) {
      odds = boardOdds(s); oddsWeek = s.week; oddsSize = s.quest.board[0]?.size ?? 1;
      const med = s.quest.board.find(q => q.difficulty === 'medium');
      world = med ? { med: med.level, band: squadLevel(s, med.size) } : null;
    }
    const cs = choices(s), c = autoPick(s, cs);
    if (!c) { stuck = `no choice at week ${s.week} ${s.phase}/${s.screen.name}`; break; }
    if (++guard > P.week.maxStepsPerWeek) { stuck = `week ${s.week} did not end after ${guard} picks (${s.phase}/${s.screen.name})`; break; }
    if (c.id === 'end') goal = goalGap(s, seen);
    const before = s.gold, hist = s.history.length, stock0 = s.stock;
    const cat = spendCat(s, c.cmd), bw = c.cmd.t === 'buyWare' ? s.quest.market.find(x => x.id === (c.cmd as { ware: string }).ware) : undefined;
    const r = step(s, c.cmd, cs); // cs is choices(s): step's legality check reuses it
    steps++;
    // E-0353: the gold a non-resolving step spent, by what spent it; a ticket bought; injuries; the stall's Unknowns as they show
    if (r.state.history.length === s.history.length && r.state.gold < s.gold) spend[cat] = (spend[cat] ?? 0) + s.gold - r.state.gold;
    if (bw?.ticket && r.events.some(e => e.t === 'market')) tix[bw.premium ? 3 : 2]++;
    if (bw && !bw.ticket && bw.good && MORALE_GOODS.has(bw.good) && r.state.gold < s.gold) boughtMorale += ((r.state.stock[bw.good] ?? 0) - (s.stock[bw.good] ?? 0)) * wpOf(bw.good); // E-0363
    for (const e of r.events) if (e.t === 'injury' && !e.healed && e.short == null) injuries++;
    for (const w of r.state.quest.market) if (w.ticket && !waresSeen.has(w.id)) { waresSeen.add(w.id); tix[w.premium ? 1 : 0]++; }
    // BT-011: a captive ticket bought at the Market is the captive gold's cost (its Stranger's floor sale counts in sold)
    const cw = c.cmd.t === 'buyWare' ? s.quest.market.find(x => x.id === (c.cmd as { ware: string }).ware) : undefined;
    if (cw?.ticket?.kind === 'captive' && r.events.some(e => e.t === 'market')) { pens.bought++; pens.boughtGold += before - r.state.gold; }
    for (const e of r.events) if (e.t === 'forge') { // D-0802: the Forge makes its relic as the week resolves; its event carries the work and need
      forges.push({ gold: e.gold, work: e.work, need: e.need, held: s.week - (matSeen.get(e.material) ?? s.week), aimed: e.aimed });
      forged++; forgeGold += e.gold;
    }
    for (const g of r.state.roster.materials) if (!matSeen.has(g.id)) matSeen.set(g.id, r.state.week);
    // D-0426 item 4: every Unknown gained, by kind and source; the rare-find moments
    if (finds.pensWeek == null && r.state.base.buildings.Prison) finds.pensWeek = r.state.week;
    if (finds.forgeWeek == null && forgeOpen(r.state)) finds.forgeWeek = r.state.week; // D-0802: the Forge's week (built)
    const wr = r.state.base.buildings['War Room']?.nodes; // D-0804: the weeks the War Room's board upgrades were bought
    if (finds.hardWeek == null && (wr?.[HARD_NODE] ?? 0) > 0) finds.hardWeek = r.state.week;
    if (finds.nightmareWeek == null && (wr?.[NIGHTMARE_NODE] ?? 0) > 0) finds.nightmareWeek = r.state.week;
    for (const t of r.state.roster.tickets) {
      if (ticketSeen.has(t.id)) continue;
      ticketSeen.add(t.id);
      const by = (finds.tickets[t.kind] ??= {});
      by[t.from] = (by[t.from] ?? 0) + 1;
      if (t.kind === 'material' && finds.firstMaterial == null) finds.firstMaterial = r.state.week;
      if (t.kind === 'captive') { if (finds.pensWeek != null) finds.captivesAfterPens++; else finds.captivesBefore++; }
      finds.leans.tickets++; finds.leans.leans += t.leans?.length ?? 0;
    }
    // D-0466: each lean rolled at a reveal (a met Stranger's; a Material's starred ones), by strength
    const rolled = [...r.state.roster.met.filter(m => !metSeen.has(m.id)).flatMap(m => { metSeen.add(m.id); return m.leans ?? []; }),
      ...r.state.roster.materials.filter(g => !metSeen.has(g.id)).flatMap(g => { metSeen.add(g.id); return g.leans.filter(l => l.star != null && l.group !== 'Skill'); })];
    for (const l of rolled) { const x = (finds.leans.rolls[l.strength] ??= { n: 0, hit: 0 }); x.n++; if (l.hit) x.hit++; }
    for (const e of r.events) if (e.t === 'hire') { const m = r.state.roster.mercs.find(x => x.id === e.unit); if (m) finds.leans.hired.push(unitStar(m)); }
    for (const e of r.events) if (e.t === 'find') { const k = `${e.at} ${e.kind}`; finds.events[k] = (finds.events[k] ?? 0) + 1; }
    for (const e of r.events) if (e.t === 'check') { checks.push(e.chance); if (e.passed) passed++; }
    for (const e of r.events) if (e.t === 'starUp') { units.starUps++; units.gold += e.gold; units.to.push(e.to); units.firstWeek ??= s.week; } // D-0474
    // D-0428, BT-011: the pens' signals: Pit lesson XP (a captive's xp event), captive sales, Captive buyer deals
    for (const e of r.events) {
      if (e.t === 'skillXp' && e.why === 'pit' && r.state.roster.pens.some(c => c.id === e.unit)) pens.xp += e.gained;
      else if (e.t === 'sell' && e.kind === 'captive') { pens.sold++; pens.soldGold += e.gold; }
      else if (e.t === 'contract' && e.kind === 'captive') { pens.buyer++; pens.buyerGold += e.gold; }
    }
    for (const e of r.events) if (e.t === 'error') { weekErrors++; if (errors.length < 10) errors.push(`week ${s.week} [${c.id}]: ${e.text}`); }
    const after = r.state;
    // D-0451: the squad's HP share when its run starts (a carried wound starts it low)
    if (s.phase !== 'run' && after.phase === 'run' && after.quest.run) {
      const sq = after.quest.run.squad.map(id => after.roster.mercs.find(m => m.id === id)).filter((m): m is NonNullable<typeof m> => !!m);
      const max = sq.reduce((a, m) => a + maxHp(m), 0);
      rations.starts.push(max ? sq.reduce((a, m) => a + (after.quest.run!.hp[m.id] ?? m.hp), 0) / max : 1);
      woundedGoer = false;
      for (const m of sq) units.went[m.id] = after.week; // BT-012: who still quests
    }
    if (after.quest.run?.paid != null && s.quest.run?.paid == null) questGold += after.quest.run.paid; // the run's pay, banked this step
    if (after.history.length > hist) {
      // the week resolved inside this step: wages are in it; count the rest as income
      const log = after.history.at(-1)!;
      const d = after.gold - before + log.wages;
      if (d > 0) goldIn += d; else goldSpent -= d;
    } else if (after.gold > before) goldIn += after.gold - before;
    else if (after.gold < before) goldSpent += before - after.gold;
    // goods bought (the Market) count as goods income, like what is made (balance.md §2: the currency's income)
    if (after.history.length === hist) {
      for (const [g, n] of Object.entries(after.stock)) if (n > (stock0[g] ?? 0)) gained[g] = (gained[g] ?? 0) + n - (stock0[g] ?? 0);
    } else for (const [g, n] of Object.entries(after.quest.run?.banked.goods ?? {})) gained[g] = (gained[g] ?? 0) + n; // and quest drops
    s = after;
    if (s.history.length > hist) {
      for (const p of sanity(s)) if (errors.length < 10) errors.push(`week ${s.history.at(-1)!.week}: ${p}`);
      const log = s.history.at(-1)!, prev = seen.at(-1)?.log;
      // D-0426: the Food stock the week before each halt (winter) begins
      if (isHalt(s, log.week + 1) && !isHalt(s, log.week)) winterFood.push(Object.entries(s.stock).reduce((a, [g, n]) => a + (FOOD_GOODS.has(g) ? n : 0), 0));
      // D-0449 to D-0452: the week's ration signals
      for (const g of Object.values(RATION_GOOD)) if (!((s.stock[g] ?? 0) > 1e-9)) rations.out[g]!++;
      if (medicineOut(s)) rations.medOut++;
      if (isHalt(s, log.week)) rations.winterLeft += s.roster.fallen.filter(f => f.week === log.week && (f.cause === 'hunger' || f.cause === 'thirst')).length;
      if (log.quest) { rations.quests++; if (log.quest.outcome === 'win') rations.wins++; if (woundedGoer) { rations.woundedStarts++; if (log.quest.outcome === 'win') rations.woundedWins++; } }
      woundedGoer = false;
      const big = BIG.reduce((a, k) => a + (log.tally[k] ?? 0), 0);
      const small = SMALL.reduce((a, k) => a + (log.tally[k] ?? 0), 0) + (prev && log.prestigeHeld > prev.prestigeHeld ? 1 : 0) + log.moraleUp;
      const walled = s.roster.mercs.filter(m => m.level < P.roster.maxLevel && xpBar(m).blocked); // D-1094 point 33: the top skill's bar held by Morale
      const xpShort = s.roster.mercs.filter(m => m.level < P.roster.maxLevel && !xpBar(m).full && m.morale >= moraleNeed(m, m.level + 1));
      const stockWp = Object.entries(s.stock).reduce((a, [g, n]) => a + n * wpOf(g), 0);
      const usedWp = Object.entries(s.report?.used ?? {}).reduce((a, [g, n]) => a + n * wpOf(g), 0);
      const fighters = s.roster.mercs.filter(m => m.battle.length);
      const fightersWalled = fighters.length ? walled.filter(m => m.battle.length).length / fighters.length : 0;
      const requests = log.contracts?.gold ?? 0;
      const homeWp = Object.entries(s.base.flows).reduce((a, [g, f]) => a + f.made * wpOf(g), 0);
      const homeMorale = Object.entries(s.base.made).reduce((a, [, m]) => a + Object.entries(m).reduce((b, [g, n]) => b + (MORALE_GOODS.has(g) ? n * wpOf(g) : 0), 0), 0); // E-0363
      placed += log.tally.place ?? 0;
      pens.upgraded += log.tally.enthrall ?? 0;
      pens.wonOver += log.tally.winOver ?? 0; // D-0857
      pens.toPens += log.tally.toPens ?? 0;
      const gateable = s.roster.mercs.filter(m => m.level < P.roster.maxLevel);
      const atGate = gateable.filter(m => m.level >= supported(m)).length / Math.max(1, gateable.length);
      let hands = 0, needHands = 0, moraleHands = 0;
      for (const [b, st] of Object.entries(s.base.buildings)) {
        const n = st.jobs.reduce((a, j) => a + j.workers.length, 0);
        hands += n; if (NEED_CHAIN.has(BUILDINGS[b]?.category ?? '')) needHands += n;
        if (NEED_OF[b] && !isDread(NEED_OF[b]!)) moraleHands += st.jobs.reduce((a, j, k) => a + (JOBS[b]?.[k]?.kind === 'worker' ? j.workers.length : 0), 0); // D-0760 (E-0340): workers in a Morale building
      }
      const hungry = s.roster.mercs.filter(m => (m.hunger ?? 0) > 0 || (m.thirst ?? 0) > 0).length;
      const starters = units.starters.filter(id => s.roster.mercs.some(m => m.id === id)).length;
      const unmet: Record<string, number> = {};
      for (const m of s.roster.mercs) for (const n of m.unmet ?? []) unmet[n] = (unmet[n] ?? 0) + 1;
      const tp = Object.values(s.base.wp).map(w => w.tiles).filter(x => !!x);
      const gateUnused = tp.filter(x => x!.tiles.some(r => r.why === 'skill' || (r.state === 'idle' && r.gate))).reduce((a, x) => a + x!.unused, 0);
      // E-0353: unlock weeks, roles' baskets, the top home worker, decay, the Market's week
      const inf = s.base.buildings.Infirmary;
      if (unlocks.beds == null && inf && activeNodes(s, inf)[BEDS_NODE]) unlocks.beds = log.week;
      if (unlocks.forge == null && forgeOpen(s)) unlocks.forge = log.week;
      const workers = new Map<string, [string, number]>();
      for (const [b, st] of Object.entries(s.base.buildings)) st.jobs.forEach((j, k) => { if (JOBS[b]?.[k]?.kind === 'worker') for (const id of j.workers) workers.set(id, [b, k]); });
      const roles = Object.fromEntries(ROLES.map(k => [k, [0, 0, 0, 0]])) as WeekSeen['roles'];
      let top: WeekSeen['top'] = null;
      const spineSeen = { ph: 0, pw: 0, pe: 0, wh: 0, we: 0, ps: 0, ws: 0, lv: s.roster.mercs.length ? log.levelSum / s.roster.mercs.length : 0 };
      for (const [b, st] of Object.entries(s.base.buildings)) {
        const wk = s.base.wp[b], n = st.jobs.reduce((a, j, k) => a + (JOBS[b]?.[k]?.kind === 'worker' ? j.workers.length : 0), 0);
        if (!wk || !n) continue;
        const sk = JOBS[b]?.find(j => j.kind === 'worker')?.skill, stars = st.jobs.reduce((a, j, k) => a + (JOBS[b]?.[k]?.kind === 'worker' ? j.workers.reduce((c, id) => c + ((sk && [...s.roster.mercs, ...s.roster.thralls].find(u => u.id === id)?.skills[sk as never] as { star?: number } | undefined)?.star ?? 0), 0) : 0), 0);
        spineSeen.wh += n; spineSeen.we += n * (wk.eff - 1); spineSeen.ws += stars;
        if (isProduction(b)) { spineSeen.ph += n; spineSeen.pw += wk.work; spineSeen.pe += n * (wk.eff - 1); spineSeen.ps += stars; }
      }
      for (const m of s.roster.mercs) {
        const role: Role = units.went[m.id] === log.week ? 'quest' : workers.has(m.id) ? 'home' : 'idle', [bwp, bpts] = basketOf(s, m), row = roles[role];
        row[0] += bwp; row[1] += bpts; row[2]++; row[3] += wage(m);
        if (role === 'home') { const [b, k] = workers.get(m.id)!, x = workerWp(s, m, b, k); if (!top || x > top[0]) top = [x, wage(m)]; }
      }
      spend.wages = log.wages; if (log.treatment) spend.heal = log.treatment;
      const fg = forges.reduce((a, f) => a + f.gold, 0); if (fg) spend.forge = (spend.forge ?? 0) + fg; // D-0802: the Forge is paid as the week resolves
      const dec = s.report?.decay; if (dec?.gold) spend.decay = dec.gold;
      const decayWp = Object.entries(dec?.goods ?? {}).reduce((a, [g, n]) => a + n * wpOf(g), 0);
      const last8 = [...seen.slice(-7).map(x => x.goldIn), goldIn];
      seen.push({ spine: spineSeen, man: manSeen(s), spend, incomeAvg: last8.reduce((a, x) => a + x, 0) / last8.length, tix, mkt: !s.base.buildings.Market ? 0 : (s.base.output.Market ?? 0) > 0 ? 2 : 1, roles, top, decayGold: dec?.gold ?? 0, decayWp, vaults: decayLevels(s), injuries,
        gateUnused, madeGoods: Object.entries(s.base.flows).filter(([, f]) => f.made > 1e-6).map(([g]) => g), tileGold: tileTotals(s).gold, unusedWp: tp.reduce((a, x) => a + x!.unused, 0), rawWp: tp.reduce((a, x) => a + x!.raw, 0), hands, needHands, moraleHands, hungry, unmet, starters, atGate, pens: { ...pens }, rungs: rungsPaid(s), boosts: boostTotals(s).copies, boostGold: boostTotals(s).gold, starUps: units.starUps, starUpGold: units.gold, forge: forges, forged, forgeGold, placed, odds, world, size: oddsSize, gold: { quest: questGold, requests, other: Math.max(0, goldIn - questGold - requests) }, homeWp, homeMorale, boughtMorale, log, goldIn, goldSpent, goal, moraleWalled: walled.length, xpShort: xpShort.length, walledIds: walled.map(m => m.id), fightersWalled, week: log.week, stockWp, usedWp, made: Object.fromEntries([...new Set([...Object.keys(s.base.flows), ...Object.keys(gained)])].map(g => [g, (s.base.flows[g]?.made ?? 0) + (gained[g] ?? 0)])), progress: big + small > 0, big, errors: weekErrors, checks, passed });
      checks = []; passed = 0; odds = {}; world = null; forges = []; spend = {}; tix = [0, 0, 0, 0]; injuries = 0; boughtMorale = 0;
      goldIn = 0; goldSpent = 0; goal = null; guard = 0; weekErrors = 0; gained = {}; questGold = 0;
    }
  }
  const deaths = s.roster.fallen.filter(f => f.cause === 'injury').length;
  const left = s.roster.fallen.filter(f => f.cause === 'hunger' || f.cause === 'thirst').length; // D-0426, D-0449: mercs gone over Food or Drink (not deaths)
  rations.food = s.roster.fallen.filter(f => f.cause === 'hunger').length;
  rations.drink = s.roster.fallen.filter(f => f.cause === 'thirst').length;
  return { unlocks, seed, weeks: seen, seconds: (performance.now() - t0) / 1000, deaths, left, units, winterFood, stuck, errors, steps, final: s, finds, rations };
}

/** Longest run of weeks where `f` holds. */
const longest = <T>(xs: T[], f: (x: T) => boolean): number => { let best = 0, cur = 0; for (const x of xs) { cur = f(x) ? cur + 1 : 0; best = Math.max(best, cur); } return best; };

/** balance.md §2: stock above 20 weeks of use while the auto-player builds or upgrades nothing with it that week (E-0043 r8b:
 *  the bench left out the clause, so goods held for the next build counted as a pile). */
const stockPiled = (x: WeekSeen): boolean => x.stockWp > 20 * Math.max(0.5, x.usedWp) && !(x.log.tally.build || x.log.tally.upgrade);

/** Per-seed checks against balance.md §2's pass lines. */
function seedLine(r: SeedRun): string {
  const w = r.weeks, n = w.length;
  const noProg = w.filter(x => !x.progress).length, stall = longest(w, x => !x.progress), drought = longest(w, x => x.big === 0);
  const gaps = w.filter(x => x.goal), near = gaps.filter(x => x.goal!.gap < 4).length;
  const early = gaps.filter(x => x.week <= GAP_WEEKS), nearEarly = early.filter(x => x.goal!.gap < 4).length;
  const fWalled = w.reduce((a, x) => a + x.fightersWalled, 0) / Math.max(1, n);
  const blocked = gaps.filter(x => x.goal!.wall);
  const wallShare = (k: string): string => pct(blocked.filter(x => x.goal!.wall === k).length / Math.max(1, blocked.length));
  const walledShare = w.reduce((a, x) => a + x.moraleWalled / Math.max(1, x.log.mercs), 0) / Math.max(1, n);
  // a merc Morale-walled the most weeks running
  const runs = new Map<string, number>(); let maxWall = 0;
  for (const x of w) { const ids = new Set(x.walledIds); for (const id of [...runs.keys()]) if (!ids.has(id)) runs.delete(id); for (const id of ids) { const v = (runs.get(id) ?? 0) + 1; runs.set(id, v); maxWall = Math.max(maxWall, v); } }
  const goldPile = longest(w, x => x.log.gold > 20 * Math.max(1, x.log.wages) && x.goldSpent === 0);
  const stockPile = longest(w, stockPiled);
  const big30: number[] = [];
  for (let i = 0; i < n; i += 30) big30.push(w.slice(i, i + 30).reduce((a, x) => a + x.big, 0));
  const goals = new Map<string, number>();
  for (const x of blocked) { const k = `${x.goal!.label} (${x.goal!.short.join('+')})`; goals.set(k, (goals.get(k) ?? 0) + 1); }
  const topGoals = [...goals].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}wk`).join(' · ');
  const last = w.at(-1)?.log;
  return [
    `seed ${r.seed}: ${n} wk in ${r1(r.seconds)}s · no-progress ${noProg} (${pct(noProg / Math.max(1, n))}), longest stall ${stall} · big drought ${drought}`,
    `  gap<4wk ${pct(nearEarly / Math.max(1, early.length))} in wk 1-${GAP_WEEKS} (${pct(near / Math.max(1, gaps.length))} all) · walls (of ${blocked.length} blocked wk) Prestige ${wallShare('Prestige')} gold ${wallShare('gold')} goods ${wallShare('goods')} (of it bought at the stall ${pct(blocked.filter(x => x.goal!.stall).length / Math.max(1, blocked.length))})`,
    `  waits on: ${topGoals || '-'}`,
    `  Morale-walled ${pct(walledShare)} of mercs (fighters ${pct(fWalled)}), longest ${maxWall} wk · piles: gold ${goldPile} wk, stock ${stockPile} wk · deaths ${r.deaths} · left over Food/Drink ${r.left} · Food stock at each winter's start ${r.winterFood.map(x => Math.round(x * 10) / 10).join(' / ') || '-'}`,
    `  rations (D-0449..D-0452): ${rationsLine(r.rations)}`,
    `  big events per 30 wk: ${big30.join(' ')} · end: ${last?.mercs} mercs, ${last?.thralls} thralls, top Lv ${last?.levelMax}, Prestige ${last?.prestigeHeld}/${last?.prestigeInUse}, gold ${last?.gold}`,
    `  gold in a week by avenue: ${avenueLine(w)}`,
    `  Prestige ladder (D-0367, BT-011): ${ladderLine(w)}`,
    ...(r.stuck ? [`  ! STUCK: ${r.stuck}`] : []),
    ...r.errors.map(e => `  ! ERROR ${e}`),
  ].join('\n');
}

/** D-0449 to D-0452: a seed's ration signals in one line. */
function rationsLine(x: RationsSeen): string {
  const hp = x.starts.length ? `${pct(median(x.starts))} median (lowest ${pct(Math.min(...x.starts))}, under 90% in ${x.starts.filter(v => v < 0.9).length} of ${x.starts.length})` : '-';
  return `left over Food ${x.food}, Drink ${x.drink} (in winter ${x.winterLeft}) · weeks out: ${Object.entries(x.out).map(([g, n]) => `${g} ${n}`).join(', ')} · no medicine ${x.medOut} wk · unhealed ${x.unhealed} wk · squad HP at quest start ${hp} · quests won ${x.wins}/${x.quests}, with a wounded goer ${x.woundedWins}/${x.woundedStarts}`;
}
/** D-0449 to D-0452: the rations over seeds: totals and medians. */
function rationsTable(runs: SeedRun[]): string {
  const sum = (f: (x: RationsSeen) => number): number => runs.reduce((a, r) => a + f(r.rations), 0);
  const med = (f: (x: RationsSeen) => number): string => r1(median(runs.map(r => f(r.rations))));
  const starts = runs.flatMap(r => r.rations.starts);
  return [
    `left over Food ${sum(x => x.food)}, over Drink ${sum(x => x.drink)} (in winter ${sum(x => x.winterLeft)}) over ${runs.length} seeds · deaths ${runs.reduce((a, r) => a + r.deaths, 0)}`,
    `weeks out (median a seed): ${Object.values(RATION_GOOD).map(g => `${g} ${med(x => x.out[g] ?? 0)}`).join(', ')} · no medicine ${med(x => x.medOut)} wk · unhealed ${med(x => x.unhealed)} wk`,
    `squad HP at quest start: ${starts.length ? `${pct(median(starts))} median, under 90% in ${pct(starts.filter(v => v < 0.9).length / starts.length)} of ${starts.length} runs` : '-'} · quests won ${pct(sum(x => x.wins) / Math.max(1, sum(x => x.quests)))} (${sum(x => x.wins)}/${sum(x => x.quests)}), with a wounded goer ${pct(sum(x => x.woundedWins) / Math.max(1, sum(x => x.woundedStarts)))} (${sum(x => x.woundedWins)}/${sum(x => x.woundedStarts)})`,
  ].join('\n');
}

/**
 * D-0453, D-1018 (BT-005, BT-008): the production gold levels as the gold sink, per seed: levels bought, the gold they cost against all
 * gold spent at home, the first level's week, and each good's level bonus at the end (good@building +pct), so the balancer sees the sink.
 */
function boostsTable(runs: SeedRun[]): string {
  return runs.map(r => {
    const t = boostTotals(r.final), spent = r.weeks.reduce((a, w) => a + w.goldSpent, 0), first = r.weeks.find(w => w.boosts > 0)?.week;
    const mult = Object.values(r.final.base.buildings).flatMap(b => Object.entries(b.boosts ?? {}).map(([g, n]) => `${g}@${b.name} +${Math.round(boostPct(n) * 100)}%`));
    return `seed ${r.seed}: ${t.copies} gold levels, ${t.gold} g (${pct(t.gold / Math.max(1, spent))} of gold spent at home) · first week ${first ?? '-'} · end factors ${mult.join(', ') || 'none'}`;
  }).join('\n');
}

/**
 * D-0468, D-0474 (BT-012: units are grown, not replaced), per seed: Skill Star-ups bought, their gold against all gold spent at home,
 * the first one's week and the target stars bought; the starting roster alive on the roster at the end (and how many of them went on
 * a quest in the last 10 weeks), dismissals and deaths per run.
 */
function unitsTable(runs: SeedRun[]): string {
  const lines = runs.map(r => {
    const u = r.units, spent = r.weeks.reduce((a, w) => a + w.goldSpent, 0), ids = new Set(r.final.roster.mercs.map(m => m.id)), last = r.weeks.at(-1)?.week ?? 0;
    const alive = u.starters.filter(id => ids.has(id)), recent = new Set(Object.keys(u.went).filter(id => u.went[id]! > last - 10));
    const to = [...new Set(u.to)].sort((a, b) => a - b).map(x => `${x}★ ${u.to.filter(y => y === x).length}`).join(', ');
    const dismissed = r.final.roster.fallen.filter(f => f.cause === 'dismissed').length;
    return `seed ${r.seed}: star-ups ${u.starUps}, ${u.gold} g (${pct(u.gold / Math.max(1, spent))} of gold spent at home) · first week ${u.firstWeek ?? '-'} · to ${to || '-'} · starting roster alive at the end ${alive.length}/${u.starters.length} (questing in the last 10 wk ${alive.filter(id => recent.has(id)).length}) · dismissals ${dismissed} · deaths ${r.deaths}`;
  });
  const sum = (f: (r: SeedRun) => number): number => runs.reduce((a, r) => a + f(r), 0);
  lines.push(`all seeds: star-ups ${sum(r => r.units.starUps)} (${sum(r => r.units.gold)} g) · starting roster alive ${sum(r => r.units.starters.filter(id => r.final.roster.mercs.some(m => m.id === id)).length)}/${sum(r => r.units.starters.length)} · dismissals ${r1(sum(r => r.final.roster.fallen.filter(f => f.cause === 'dismissed').length) / Math.max(1, runs.length))} a run · deaths ${r1(sum(r => r.deaths) / Math.max(1, runs.length))} a run`);
  return lines.join('\n');
}

/** D-0813, D-0815, D-0812 point 3: one week's manpower: used and the limit; full (no merc fits under it); D-0840: the levels the
 *  overage takes off (0 within the limit); blocked (E-0355: a met recruit waits while no merc fits: the limit no longer blocks a hire,
 *  D-0839, but the auto-player holds to it); rooms full (no free room though the limit would let one more merc in); the Thrall masters
 *  Control they gave last week, the thralls' Defiance and the share of their Terror held (D-1063). */
interface ManSeen { used: number; limit: number; full: boolean; lost: number; blocked: boolean; roomsFull: boolean; cellsFull: boolean; masters: number; thralls: number; share: number }
function manSeen(s: GameState): ManSeen {
  const masters = Math.round((s.base.control ?? 0) * 10) / 10, thralls = s.roster.thralls.length, full = !manpowerFits(s, 'merc');
  const blocked = full && s.roster.met.some(m => !m.captive), roomsFull = !full && freeRooms(s) <= 0;
  // E-0357 (D-0854): the cells full with a captive waiting in the pens while the limit would take one more thrall
  const cellsFull = !!s.base.buildings['Prison'] && manpowerFits(s, 'thrall') && freeCells(s) <= 0 && s.roster.pens.length > 0;
  return { used: manpowerUsed(s), limit: manpowerLimit(s), full, lost: levelsLost(s), blocked, roomsFull, cellsFull, masters, thralls, share: controlShare(s.base.control ?? 0, defianceSum(s)) };
}
/** The manpower table: each seed at weeks 20 / 60 / 120 / 240 (used / limit, masters / thralls, handled share), weeks at the limit,
 *  D-0840: weeks over it and the most points over. */
function manpowerTable(runs: SeedRun[]): string {
  return runs.map(r => {
    if (!r.weeks.some(x => x.man)) return `seed ${r.seed}: no manpower figures (a run from before D-0813)`;
    const at = [20, 60, 120, 240].map(wk => r.weeks.find(x => x.week === wk)).filter((x): x is WeekSeen => !!x)
      .map(x => `wk${x.week} ${r1(x.man.used)}/${r1(x.man.limit)} (Control ${x.man.masters}/thralls ${x.man.thralls}, Terror held ${pct(x.man.share)})`);
    const full = r.weeks.filter(x => x.man.full).length, over = r.weeks.filter(x => x.man.used > x.man.limit + 1e-9);
    const most = over.reduce((a, x) => Math.max(a, x.man.used - x.man.limit), 0);
    const unh = r.weeks.filter(x => x.man.thralls > 0 && x.man.share < 1 - 1e-9).length;
    return `seed ${r.seed}: ${at.join(' · ')} · at or over the limit ${full} wk · over it ${over.length} wk (most ${r1(most)} over) · weeks with thralls under-held (Control short) ${unh}`;
  }).join('\n') + '\n' + manpowerBands(runs);
}
/** E-0355: by band, all seeds: the share of seed-weeks at the manpower limit, with a met recruit waiting at it, with the rooms (not the limit) full. */
function manpowerBands(runs: SeedRun[]): string {
  const bands: [number, number][] = [[1, 10], [11, 20], [21, 60], [61, 120], [121, 240]];
  return 'by band (share of seed-weeks): ' + bands.filter(([a]) => runs.some(r => r.weeks.length >= a)).map(([a, b]) => {
    const ws = runs.flatMap(r => r.weeks.filter(x => x.week >= a && x.week <= b)), n = Math.max(1, ws.length);
    return `wk ${a}-${b} at limit ${pct(ws.filter(x => x.man.full).length / n)}, recruit waiting ${pct(ws.filter(x => x.man.blocked).length / n)}, rooms full ${pct(ws.filter(x => x.man.roomsFull).length / n)}, cells full ${pct(ws.filter(x => x.man.cellsFull).length / n)}`;
  }).join(' · ');
}

/** BT-011: the rungs paid by the end and the week each was first paid (the ignoring player must reach each, later). */
function ladderLine(w: WeekSeen[]): string {
  const firsts: string[] = [];
  let k = 0;
  for (const x of w) while (x.rungs > k) { k++; firsts.push(`${k}@wk${x.week}`); }
  return `${w.at(-1)?.rungs ?? 0} rungs paid by week ${w.at(-1)?.week ?? 0}${firsts.length ? ` (first paid: ${firsts.join(' ')})` : ''}`;
}

/** Gold income a week by avenue over some weeks (BT-009): quest pay, Contracts Office deals, the rest, and the goods the base made (WP at the peg, not gold). */
function avenueLine(w: WeekSeen[]): string {
  const n = Math.max(1, w.length), sum = (f: (x: WeekSeen) => number): number => w.reduce((a, x) => a + f(x), 0) / n;
  const q = sum(x => x.gold.quest), r = sum(x => x.gold.requests), o = sum(x => x.gold.other), h = sum(x => x.homeWp) * P.base.wpToGold;
  const total = q + r + o, share = (x: number): string => pct(x / Math.max(1e-9, total));
  return `quest ${r1(q)} (${share(q)}) · requests ${r1(r)} (${share(r)}) · other ${r1(o)} (${share(o)}) = ${r1(total)} gold; home production ${r1(h)} gold-equivalent in goods`;
}
/** Gold by avenue in 30-week bands, mean over seeds. */
function avenueTable(runs: SeedRun[], weeks: number): string {
  const rows: string[] = ['weeks    quest requests    other   total   home(goods as gold)'];
  for (let a = 0; a < weeks; a += 30) {
    const ws = runs.flatMap(r => r.weeks.slice(a, a + 30)), n = Math.max(1, ws.length);
    const m = (f: (x: WeekSeen) => number): number => ws.reduce((x, y) => x + f(y), 0) / n;
    const v = [m(x => x.gold.quest), m(x => x.gold.requests), m(x => x.gold.other)];
    rows.push([`${a + 1}-${Math.min(weeks, a + 30)}`.padEnd(8), ...v.map(x => r1(x).padStart(8)), r1(v.reduce((x, y) => x + y, 0)).padStart(7), r1(m(x => x.homeWp) * P.base.wpToGold).padStart(10)].join(' '));
  }
  return rows.join('\n');
}

/** The median over seeds at each checkpoint week. */
function trackTable(runs: SeedRun[], weeks: number): string {
  const marks = [1, 5, 10, 20, 30, 45, 60, 90, 120, 150, 180, 210, 240].filter(x => x <= weeks);
  if (!marks.includes(weeks)) marks.push(weeks);
  const cols: [string, (w: WeekSeen) => number][] = [
    ['mercs', w => w.log.mercs], ['thrl', w => w.log.thralls], ['topLv', w => w.log.levelMax], ['meanLv', w => w.log.levelSum / Math.max(1, w.log.mercs)],
    ['star', w => w.log.starAvg], ['Morale', w => w.log.moraleAvg], ['MoLv', w => w.log.moraleLevelAvg], ['walled', w => w.moraleWalled], ['xpShort', w => w.xpShort],
    ['PrHeld', w => w.log.prestigeHeld], ['PrUse', w => w.log.prestigeInUse], ['gold', w => w.log.gold], ['goldIn', w => w.goldIn], ['wages', w => w.log.wages],
    ['stockWP', w => w.stockWp], ['usedWP', w => w.usedWp], ['bldg', w => w.log.buildings], ['upgr', w => w.log.upgrades], ['resch', w => w.log.research],
    ['relics', w => w.log.relicsPlaced], ['mats', w => w.log.materials ?? 0], ['forged', w => w.forged], ['placed', w => w.placed], ['forgeG', w => w.forgeGold],
    ['pens', w => w.log.pens ?? 0], ['cXP', w => w.pens.xp], ['cSold', w => w.pens.sold], ['cBuy', w => w.pens.buyer], ['cUp', w => w.pens.upgraded], ['cWin', w => w.pens.wonOver], ['cBack', w => w.pens.toPens], ['cGold', w => w.pens.soldGold + w.pens.buyerGold - w.pens.boughtGold],
    ['rungs', w => w.rungs], ['boosts', w => w.boosts], ['boostG', w => w.boostGold], ['stUp', w => w.starUps], ['stUpG', w => w.starUpGold],
    ['gap', w => (w.goal ? Math.min(99, w.goal.gap) : 0)],
    ['goldWk', w => w.log.gold / Math.max(1, w.incomeAvg)], // E-0353: gold held in weeks of income (gold in, mean of the last 8 weeks)
  ];
  const head = ['wk', ...cols.map(c => c[0])];
  const rows = marks.map(m => [String(m), ...cols.map(([, f]) => r1(median(runs.map(r => r.weeks[m - 1]).filter(Boolean).map(w => f(w!)))))]);
  const width = head.map((h, i) => Math.max(h.length, ...rows.map(r => r[i]!.length)));
  const line = (xs: string[]): string => xs.map((x, i) => x.padStart(width[i]!)).join(' ');
  return [line(head), ...rows.map(line)].join('\n');
}

/** Quest picks and outcomes by difficulty, all seeds. */
function questTable(runs: SeedRun[]): string {
  const out: string[] = [];
  for (const d of ['easy', 'medium', 'hard', 'nightmare']) {
    const qs = runs.flatMap(r => r.weeks.map(w => w.log.quest).filter(q => q?.difficulty === d));
    const by = (o: string): number => qs.filter(q => q!.outcome === o).length;
    out.push(`${d.padEnd(6)} ${String(qs.length).padStart(4)} taken · win ${pct(by('win') / Math.max(1, qs.length))} · pulled back ${by('retreat')} · wipe ${by('wipe')} · failed check ${by('failed')}`);
    // D-0993 (E-0370): the same quests split by the pack: none, some, and as many right items (answering the card) as the difficulty asks
    if (d !== 'easy') {
      const need = d === 'medium' ? 1 : d === 'hard' ? 2 : 3, won = (xs: typeof qs): string => `${xs.length} won ${pct(xs.filter(q => q!.outcome === 'win').length / Math.max(1, xs.length))}`;
      out.push(`       packed nothing ${won(qs.filter(q => !q!.items))} · packed some ${won(qs.filter(q => q!.items))} · ${need}+ right items ${won(qs.filter(q => (q!.right ?? 0) >= need))}`);
    }
  }
  // BT-003: what the board offered, by difficulty (the shown odds for the squad a player would send), not only what was taken
  for (const [label, from, to] of [['wk 1-10', 0, 10], ['wk 11-25', 10, 25], ['wk 26-40', 25, 40], ['wk 41-80', 40, 80], ['wk 81-120', 80, 120], ['wk 121+', 120, 400]] as [string, number, number][]) {
    const lines: string[] = [];
    for (const d of ['easy', 'medium', 'hard', 'nightmare'] as Difficulty[]) {
      const os = runs.flatMap(r => r.weeks.slice(from, to).map(w => w.odds[d]).filter((o): o is { win: number; downs: number } => !!o)), n = Math.max(1, os.length);
      const share = (lo: number, hi: number): string => pct(os.filter(o => o.win >= lo && o.win < hi).length / n);
      const em = os.filter(o => (o as { empty?: number }).empty != null), packed = os.filter(o => ((o as { items?: number }).items ?? 0) > 0);
      lines.push(`${d} ${r1(os.reduce((a, o) => a + o.win, 0) / n * 100)}% mean (>=90% ${share(0.9, 2)}, 60-90 ${share(0.6, 0.9)}, 30-60 ${share(0.3, 0.6)}, <30 ${share(0, 0.3)}; downs ${r1(os.reduce((a, o) => a + o.downs, 0) / n)}${em.length ? `; empty ${r1(em.reduce((a, o) => a + (o as { empty?: number }).empty!, 0) / em.length * 100)}%, packed on ${pct(packed.length / n)}` : ''})`);
    }
    out.push(`board odds ${label}: ${lines.join(' · ')}`);
  }
  // D-0804: the week each War Room board upgrade was bought, by seed ('-': never)
  out.push(`War Room upgrades bought: Hard quests week ${runs.map(r => r.finds.hardWeek ?? '-').join(' ')} · Nightmare quests week ${runs.map(r => r.finds.nightmareWeek ?? '-').join(' ')} (by seed)`);
  const all = runs.reduce((a, r) => a + r.weeks.length, 0), none = runs.reduce((a, r) => a + r.weeks.filter(w => !w.log.quest).length, 0);
  out.push(`no quest ${none} of ${all} weeks (${pct(none / Math.max(1, all))})`);
  const cs = runs.flatMap(r => r.weeks.flatMap(w => w.checks)), ok = runs.reduce((a, r) => a + r.weeks.reduce((b, w) => b + w.passed, 0), 0);
  const band = (lo: number, hi: number): string => pct(cs.filter(c => c >= lo && c < hi).length / Math.max(1, cs.length));
  out.push(`checks ${cs.length}: passed ${pct(ok / Math.max(1, cs.length))}, mean odds ${pct(cs.reduce((a, b) => a + b, 0) / Math.max(1, cs.length))} · odds <20% ${band(0, 0.2)}, 20-50% ${band(0.2, 0.5)}, 50%+ ${band(0.5, 2)}`);
  // D-0405: the Contracts Office, all seeds: weeks the office stood, offers taken by kind and the gold they paid
  const ct = runs.flatMap(r => r.weeks.map(w => w.log));
  const stood = ct.filter(l => l.contracts).length, sum = (k: 'supply' | 'loan' | 'relic' | 'gold'): number => ct.reduce((a, l) => a + (l.contracts?.[k] ?? 0), 0), hall = (k: 'captive' | 'gold'): number => ct.reduce((a, l) => a + (l.broker?.[k] ?? 0), 0);
  const withOffice = runs.filter(r => r.final.base.buildings['Contracts Office']).length;
  out.push(`Contracts Office: built on ${withOffice} of ${runs.length} seeds · weeks with a deal ${stood} · supply ${sum('supply')}, loan ${sum('loan')}, relic ${sum('relic')} taken · ${sum('gold')} gold (${r1(sum('gold') / Math.max(1, ct.length))} a week over all weeks) · Broker's Hall: ${hall('captive')} captives sold for ${hall('gold')} gold`);
  return out.join('\n');
}

/**
 * D-0427, BT-010 (no hoarding; numbers untuned): what the forge did, all seeds: relics forged and placed, gold on forging, Materials
 * held, and the hoarding signals: how long a Material waited before its forge, and the roster's best skill at the forge against
 * the Material's threshold (met, short, or over-levelled: past the threshold more skill gives nothing, so a player who waits for
 * more skill gains nothing).
 */
function forgeTable(runs: SeedRun[]): string {
  const fs = runs.flatMap(r => r.weeks.flatMap(w => w.forge)), n = Math.max(1, fs.length), last = runs.map(r => r.weeks.at(-1));
  const share = (f: (x: ForgeSeen) => boolean): string => pct(fs.filter(f).length / n);
  const held = fs.map(x => x.held).sort((a, b) => a - b), gold = runs.reduce((a, r) => a + (r.weeks.at(-1)?.forgeGold ?? 0), 0);
  const spent = runs.reduce((a, r) => a + r.weeks.reduce((b, w) => b + w.goldSpent, 0), 0);
  const built = runs.filter(r => r.final.base.buildings.Forge).length, first = runs.map(r => r.weeks.find(w => w.forge.length)?.week).filter((x): x is number => x != null);
  return [
    `Forge built on ${built} of ${runs.length} seeds · first forge week (median) ${first.length ? median(first) : '-'} · relics forged ${fs.length} (${runs.map(r => r.weeks.at(-1)?.forged ?? 0).join(' ')} by seed), aimed at a Skill ${share(x => x.aimed)} · placed ${runs.reduce((a, r) => a + (r.weeks.at(-1)?.placed ?? 0), 0)} · Materials held at the end ${last.map(w => w?.log.materials ?? 0).join(' ')}`,
    `gold on forging ${gold} (${pct(gold / Math.max(1, spent))} of the gold spent at home), ${r1(gold / n)} a forge`,
    `BT-010 hoarding signals: a Material held before its forge ${held.length ? `median ${median(held)} wk, 90th ${held[Math.floor(0.9 * (held.length - 1))]} wk, max ${held.at(-1)}` : '-'} · the Forge's work vs the Material's need: met ${share(x => x.work >= x.need)} (over by half+ ${share(x => x.work >= 1.5 * x.need)}), short under a third ${share(x => x.work < x.need && x.work >= (2 / 3) * x.need)}, short a third+ ${share(x => x.work < (2 / 3) * x.need)}`,
    // E-0355: the two sides of that line (the P.forge.need table against what the Forge puts out when it forges)
    `the Forge's work at a forge: median ${fs.length ? r1(median(fs.map(x => x.work))) : '-'} (25th ${fs.length ? r1([...fs.map(x => x.work)].sort((a, b) => a - b)[Math.floor(0.25 * (fs.length - 1))]!) : '-'}, 75th ${fs.length ? r1([...fs.map(x => x.work)].sort((a, b) => a - b)[Math.floor(0.75 * (fs.length - 1))]!) : '-'}) · the Material's need: median ${fs.length ? r1(median(fs.map(x => x.need))) : '-'} · forges by week band ${[[1, 60], [61, 120], [121, 240]].map(([a, b]) => { const xs = runs.flatMap(r => r.weeks.filter(w => w.week >= a! && w.week <= b!).flatMap(w => w.forge)); return xs.length ? `wk ${a}-${b}: ${xs.length} (met ${pct(xs.filter(x => x.work >= x.need).length / xs.length)}, work ${r1(median(xs.map(x => x.work)))} vs need ${r1(median(xs.map(x => x.need)))})` : ''; }).filter(Boolean).join(' · ')}`,
  ].join('\n');
}

/**
 * D-0426 item 4 (rare gated drops; numbers untuned): per seed, the Unknowns gained by kind and source, Materials found (rare; only
 * once the Smithy stands) and the first one's week, the captive Unknowns gained after the pens stood (common) and before (must be
 * none), and the rare-find moments by where (drop, reveal, prize) and kind.
 */
/** D-0976: each seed's consumables won by rarity tier (Common .. Mythic++), how many were used and whether the Warehouse stands. */
function inventoryTable(runs: SeedRun[]): string {
  const row = (got: number[]): string => RARITY.map((w, i) => (got[i] ? `${w} ${got[i]}` : '')).filter(Boolean).join(', ') || 'none';
  const all = RARITY.map((_, i) => runs.reduce((a, r) => a + (r.final.inv?.got[i] ?? 0), 0));
  return [...runs.map(r => { const v = r.final.inv; return `seed ${r.seed}: won ${v?.got.reduce((a, b) => a + b, 0) ?? 0} (${row(v?.got ?? [])}) · used ${v?.used ?? 0} · held ${(v?.stacks ?? []).reduce((a, x) => a + x.n, 0)} · Warehouse ${r.final.base.buildings[P.inventory.building] ? 'built' : 'not built'}`; }), `all seeds: ${row(all)}`].join('\n');
}
function findsTable(runs: SeedRun[]): string {
  const src = (x: Record<string, number> | undefined): string => (x ? Object.entries(x).map(([k, v]) => `${k} ${v}`).join(', ') : '0');
  const n = (x: Record<string, number> | undefined): number => Object.values(x ?? {}).reduce((a, b) => a + b, 0);
  return runs.map(r => {
    const f = r.finds;
    return [
      `seed ${r.seed}: Unknowns gained: recruit ${n(f.tickets.recruit)} (${src(f.tickets.recruit)}) · captive ${n(f.tickets.captive)} (${src(f.tickets.captive)}) · material ${n(f.tickets.material)} (${src(f.tickets.material)})`,
      `  Materials found ${n(f.tickets.material)} (first week ${f.firstMaterial ?? '-'}; Forge from week ${f.forgeWeek ?? '- (never built)'}) · relic prizes ${f.events['prize relic'] ?? 0} · captives after the pens (week ${f.pensWeek ?? '-'}) ${f.captivesAfterPens}, before ${f.captivesBefore} · rungs ${r.weeks.at(-1)?.rungs ?? 0} · gold at the end ${r.weeks.at(-1)?.log.gold ?? 0}`,
      `  rare-find moments: ${Object.entries(f.events).sort().map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`,
      `  ${leansLine([f.leans])}`,
    ].join('\n');
  }).join('\n') + `\nall seeds: ${leansLine(runs.map(r => r.finds.leans))}`;
}
/** D-0466, D-0464 (X1): leans per Unknown, each strength's hit rate (rolled at the reveal), the peak skill star of the mercs hired. */
function leansLine(xs: LeansSeen[]): string {
  const t = xs.reduce((a, x) => a + x.tickets, 0), l = xs.reduce((a, x) => a + x.leans, 0), hired = xs.flatMap(x => x.hired);
  const rate = (k: string): string => { const n = xs.reduce((a, x) => a + (x.rolls[k]?.n ?? 0), 0), h = xs.reduce((a, x) => a + (x.rolls[k]?.hit ?? 0), 0); return `${k} ${h}/${n}${n ? ` (${pct(h / n)})` : ''}`; };
  return `leans: ${t} Unknowns, ${r1(l / Math.max(1, t))} leans each · hit rates ${['guaranteed', 'probably', 'maybe'].map(rate).join(', ')} · peak skill star at hire: ${hired.length} hired, median ${median(hired)}★, mean ${r1(hired.reduce((a, x) => a + x, 0) / Math.max(1, hired.length))}★, 3★+ ${pct(hired.filter(x => x >= 3).length / Math.max(1, hired.length))}, 4★+ ${pct(hired.filter(x => x >= 4).length / Math.max(1, hired.length))}`;
}

/**
 * D-0428, BT-011 (numbers untuned): what the pens did, all seeds: where the Captive Yard stood, captives held, the skill XP the
 * Pit taught them, captives sold at the Market floor, sold to a Captive buyer, upgraded to thralls, the captive tickets bought at
 * the Market, and the gold they brought net of those tickets.
 */
function pensTable(runs: SeedRun[]): string {
  const last = runs.map(r => r.weeks.at(-1)), sum = (f: (p: PensSeen) => number): number => last.reduce((a, w) => a + (w ? f(w.pens) : 0), 0);
  const weeks = runs.reduce((a, r) => a + r.weeks.length, 0), gold = sum(p => p.soldGold + p.buyerGold - p.boughtGold);
  const first = runs.map(r => r.weeks.find(w => (w.log.pens ?? 0) > 0)?.week).filter((x): x is number => x != null);
  return [
    `Prison (pens) built on ${runs.filter(r => r.final.base.buildings.Prison).length} of ${runs.length} seeds · first captive held (median week) ${first.length ? median(first) : '-'} · captives held at the end ${last.map(w => w?.log.pens ?? 0).join(' ')} · thralls at the end ${last.map(w => w?.log.thralls ?? 0).join(' ')}`,
    `trained at the Pit ${sum(p => p.xp)} skill XP (${last.map(w => w?.pens.xp ?? 0).join(' ')} by seed) · sold ${sum(p => p.sold)} (${sum(p => p.soldGold)} gold) · to a Captive buyer ${sum(p => p.buyer)} (${sum(p => p.buyerGold)} gold) · broken into thralls ${sum(p => p.upgraded)} · won over into mercs ${sum(p => p.wonOver)} · thralls back to the pens ${sum(p => p.toPens)} · captive tickets bought at the Market ${sum(p => p.bought)} (${sum(p => p.boughtGold)} gold) · gold from captives net of those ${gold} (${r1(gold / Math.max(1, weeks))} a week over all weeks)`,
  ].join('\n');
}

/**
 * D-0512 (the pressure metrics; balance.md §2 "In step"): the gold wall's depth and the gold wanted, per seed. A blocked week is a
 * week whose goal is short of gold; its depth is the gold shortfall alone in weeks of net income (the goal gap's gold part). Pass: the
 * wall deeper than WALL_DEEP weeks in at most WALL_DEEP_SHARE of those weeks; the goal short of gold in weeks 13-120 is reported (E-0353: no longer a line).
 */
const WALL_DEEP = 3, WALL_DEEP_SHARE = 0.2, IDLE_GOLD = 2000, GOLD_HELD_WEEKS = 4;
interface DepthSeen { blocked: number; deep: number; median: number; wanted: number; span: number }
function wallDepth(r: SeedRun): DepthSeen {
  const g = r.weeks.filter(x => x.goal?.short.includes('gold')).map(x => x.goal!.goldGap ?? 0);
  const span = r.weeks.filter(x => x.week >= 13 && x.week <= GAP_WEEKS);
  return { blocked: g.length, deep: g.filter(x => x > WALL_DEEP).length, median: median(g), wanted: span.filter(x => x.goal?.short.includes('gold')).length, span: span.length };
}
const depthPass = (d: DepthSeen): boolean => d.deep <= WALL_DEEP_SHARE * d.blocked;

/**
 * D-0512 (the pressure design §C): the pressure by 30-week band, all seeds pooled: the share of mercs at the Morale gate (target
 * 25-40% in every band from week 31), the quests taken (win %, hard share), and idle gold (a week ending over IDLE_GOLD gold with
 * the goal not short of gold) after week 120.
 */
function pressureTable(runs: SeedRun[], weeks: number): string {
  const rows: string[] = [];
  for (const r of runs) {
    const d = wallDepth(r);
    rows.push(`seed ${r.seed}: gold walls ${d.blocked} wk, median depth ${d.median === Infinity ? 'inf' : r1(d.median)} wk of income, deeper than ${WALL_DEEP} wk ${pct(d.deep / Math.max(1, d.blocked))} · goal short of gold ${pct(d.wanted / Math.max(1, d.span))} of wk 13-${GAP_WEEKS}`);
  }
  rows.push('weeks    at gate  quests  win%  hard%');
  for (let a = 0; a < weeks; a += 30) {
    const ws = runs.flatMap(r => r.weeks.slice(a, a + 30)), qs = ws.map(x => x.log.quest).filter(q => !!q);
    rows.push([`${a + 1}-${Math.min(weeks, a + 30)}`.padEnd(8), pct(ws.reduce((x, y) => x + y.atGate, 0) / Math.max(1, ws.length)).padStart(8), String(qs.length).padStart(7),
      pct(qs.filter(q => q!.outcome === 'win').length / Math.max(1, qs.length)).padStart(5), pct(qs.filter(q => q!.difficulty === 'hard').length / Math.max(1, qs.length)).padStart(6)].join(' '));
  }
  const late = runs.flatMap(r => r.weeks.filter(x => x.week > GAP_WEEKS));
  const idle = late.filter(x => x.log.gold > IDLE_GOLD && !x.goal?.short.includes('gold')).length;
  rows.push(`idle gold after week ${GAP_WEEKS} (over ${IDLE_GOLD} gold, goal not short of gold): ${late.length ? `${pct(idle / late.length)} (${idle} of ${late.length} seed-weeks)` : '- (no weeks after 120)'}`);
  return rows.join('\n');
}

/** D-0521 (E-0177): `--dump file.json` writes each seed's weeks in short (the board's odds, the world level, the quest taken, its pay, rungs) and the weeks of its deaths, for an experiment's own summary script.
 *  D-0524 (E-0180): and the tuning targets' inputs: at the Morale gate (at), fighters Morale-walled (fw), Job hands and need-chain hands (h, nh),
 *  hungry mercs (hu), wages (wg), gold at the week's end (gold), the goal (gl: 0 none, 1 met, 2 short not of gold, 3 short of gold), starters alive (st), mercs (m).
 *  D-0546 (E-0194): the mercs carrying each unmet-need penalty (un), and the weeks of the Food and Drink leaves (left).
 *  D-0549: gold spent at home (sp), tile and boost gold so far (tg, bg), the production work no tile took and the workers' (uw, rw), the gold wall's depth (gg).
 *  D-0662: treatment fees paid (tr). */
function dumpRuns(runs: SeedRun[], file: string): void {
  writeFileSync(file, JSON.stringify(runs.map(r => ({
    seed: r.seed, unlocks: r.unlocks, star: r.final.roster.mercs.map(m => unitStar(m)), // D-0632: each merc's best skill star at the end (star growth on or off)
    deaths: r.final.roster.fallen.filter(f => f.cause === 'injury').map(f => f.week), left: r.final.roster.fallen.filter(f => f.cause === 'hunger' || f.cause === 'thirst').map(f => f.week),
    weeks: r.weeks.map(w => ({ w: w.week, o: Object.fromEntries(Object.entries(w.odds).map(([d, x]) => [d, x!.win])), q: w.log.quest?.difficulty ?? null, out: w.log.quest?.outcome ?? null, g: w.gold.quest, r: w.rungs, med: w.world?.med ?? null, band: w.world?.band ?? null,
      at: Math.round(w.atGate * 1000) / 1000, fw: Math.round(w.fightersWalled * 1000) / 1000, h: w.hands, nh: w.needHands, mh: w.moraleHands, mo: Math.round(w.log.moraleAvg * 100) / 100, hu: w.hungry, wg: w.log.wages, tr: w.log.treatment ?? 0, gold: w.log.gold,
      gl: !w.goal ? 0 : !w.goal.short.length ? 1 : w.goal.short.includes('gold') ? 3 : 2, st: w.starters, m: w.log.mercs, un: w.unmet,
      sp: w.goldSpent, tg: w.tileGold, bg: w.boostGold, uw: Math.round(w.unusedWp * 100) / 100, rw: Math.round(w.rawWp * 100) / 100, gg: w.goal?.goldGap ?? null,
      sc: w.spend, tx: w.tix, mk2: w.mkt, dg: w.decayGold, dw: Math.round(w.decayWp * 100) / 100, hw: Math.round(w.homeWp * 100) / 100, hm: Math.round(w.homeMorale * 100) / 100, bm: Math.round(w.boughtMorale * 100) / 100, /* E-0357, E-0363 */ va: w.vaults, inj: w.injuries, sr: w.spine, /* E-0368 */
      gu: Math.round(w.gateUnused * 100) / 100, mk: w.madeGoods, mp: [w.man.used, w.man.limit, +w.man.full, +w.man.blocked, w.man.thralls, w.man.masters], /* E-0355 */ gs: w.goal?.short.includes('goods') ? { l: w.goal.label, m: w.goal.materials ?? [] } : null })),
  }))));
}

/** E-0364's spine by merc level (balance.md section 5, Lv 1 to 20), read at a fractional level by straight lines. */
const SPINE = [1.10, 1.49, 1.49, 1.87, 2.25, 2.64, 2.64, 3.03, 3.41, 4.31, 4.75, 4.75, 4.75, 4.75, 5.32, 5.32, 5.81, 5.81, 6.23, 6.23];
function spineAt(lv: number): number { const l = Math.min(20, Math.max(1, lv)), i = Math.floor(l) - 1, f = l - Math.floor(l); return SPINE[i]! + (i < 19 ? f * (SPINE[i + 1]! - SPINE[i]!) : 0); }

/**
 * E-0353 (D-0800 points 4 to 6), D-0927 (each item its own X): the Morale cost curve from the data and P alone: one merc with every item
 * to tier T on (its WP of goods a week, points, the step WP a point from the tier below), each durable's marginal when switched on
 * last in its tier's full basket, and the upkeep by level (the cheapest items first within the tier gates, as a player would add them).
 */
export function moraleCurve(): { tot: number[]; pts: number[]; step: number[]; upkeep: number[]; durables: [string, number][]; negative: string[] } {
  type It = { need: string; tier: number; label: string; dur: boolean; good: boolean };
  const all: It[] = NEEDS.flatMap(n => needItems(n).map(i => ({ need: n, tier: i.tier, label: i.label, good: !!i.goods.length, dur: !!i.goods[0] && P.base.durableGoods.includes(i.goods[0]) })));
  const B = P.morale.levelWp, pp = B.map(x => x * P.morale.pointsPerWp); // each item at its own tier's level (no good raised)
  const needWp = (its: It[]): number => its.filter(i => i.good).reduce((a, i) => a + B[i.tier - 1]! * (i.dur ? P.base.durableRate : 1), 0);
  const wpOn = (on: It[]): number => NEEDS.reduce((a, n) => a + needWp(on.filter(i => i.need === n)), 0);
  const ptsOn = (on: It[]): number => on.reduce((a, i) => a + pp[i.tier - 1]!, 0);
  const tot = [1, 2, 3, 4].map(T => wpOn(all.filter(i => i.tier <= T))), pts = [1, 2, 3, 4].map(T => ptsOn(all.filter(i => i.tier <= T)));
  const step = tot.map((x, k) => (k ? (x - tot[k - 1]!) / (pts[k]! - pts[k - 1]!) : x / pts[0]!));
  let on = all.filter(i => i.tier === 1);
  const order: { p: number; wp: number }[] = [], negative: string[] = [];
  for (const T of [2, 3, 4]) {
    const rest = all.filter(i => i.tier === T);
    while (rest.length) {
      const cur = wpOn(on);
      rest.sort((a, b) => wpOn([...on, a]) - wpOn([...on, b]));
      const it = rest.shift()!;
      on = [...on, it];
      if (wpOn(on) < cur - 1e-9) negative.push(`${it.need}/${it.label}`);
      order.push({ p: ptsOn(on), wp: wpOn(on) });
    }
  }
  const upkeep = P.morale.forLevel.map(need => (need <= pts[0]! ? tot[0]! : order.find(o => o.p >= need)?.wp ?? NaN));
  const durables = all.filter(i => i.dur).map((i): [string, number] => { const base = all.filter(x => x.tier <= i.tier && x !== i); return [`${i.need}/${i.label} T${i.tier}`, wpOn([...base, i]) - wpOn(base)]; });
  return { tot, pts, step, upkeep, durables, negative };
}

/**
 * E-0353: the economy by 30-week band, mean over seed-weeks: gold held and in weeks of income, gold spent a week by category, the
 * production work no tile took, baskets by role, the top home worker against the full tier-4 basket, decay and what a Guild Vaults
 * level saves, the Market's Unknowns, deaths and injuries; per seed the D-0799 unlock weeks, relics and Vault levels.
 */
function econTable(runs: SeedRun[], weeks: number): string {
  const out: string[] = [], bands: [number, number][] = [];
  for (let a = 0; a < weeks; a += 30) bands.push([a, Math.min(weeks, a + 30)]);
  const lab = ([a, b]: [number, number]): string => `${a + 1}-${b}`.padEnd(8);
  const ws = ([a, b]: [number, number]): WeekSeen[] => runs.flatMap(r => r.weeks.slice(a, b));
  const endOf = ([, b]: [number, number], f: (w: WeekSeen) => number): number => median(runs.map(r => r.weeks[b - 1]).filter((w): w is WeekSeen => !!w).map(f));
  out.push('gold held at the band end (median), in weeks of income; gold in a week (mean); decay a week: gold, goods WP; Guild Vaults levels (median) and what one more level saves a week (gold + goods at the peg)');
  for (const bd of bands) {
    const x = ws(bd), n = Math.max(1, x.length), m = (f: (w: WeekSeen) => number): number => x.reduce((a, w) => a + f(w), 0) / n;
    const dg = m(w => w.decayGold), dw = m(w => w.decayWp), save = x.reduce((a, w) => { const f = Math.max(0.05, 1 - P.base.decaySlow.perLevel * w.vaults); return a + (P.base.decaySlow.perLevel / f) * (w.decayGold + w.decayWp * P.base.wpToGold); }, 0) / n;
    out.push(`${lab(bd)} gold ${Math.round(endOf(bd, w => w.log.gold))} (${r1(endOf(bd, w => w.log.gold / Math.max(1, w.incomeAvg)))} wk) · in ${Math.round(m(w => w.goldIn))} · decay ${r1(dg)} g + ${r1(dw)} WP · Vaults ${endOf(bd, w => w.vaults)} (a level saves ${r1(save)} g a week)`);
  }
  out.push(`gold spent a week by category (mean over seed-weeks): ${SPEND.filter(k => k !== 'decay').join(' ')}`);
  for (const bd of bands) {
    const x = ws(bd), n = Math.max(1, x.length), tot = SPEND.filter(k => k !== 'decay').reduce((a, k) => a + x.reduce((b, w) => b + (w.spend[k] ?? 0), 0), 0) / n;
    out.push(`${lab(bd)} ${SPEND.filter(k => k !== 'decay').map(k => `${k} ${Math.round(x.reduce((a, w) => a + (w.spend[k] ?? 0), 0) / n)}`).join(' · ')} = ${Math.round(tot)}`);
  }
  const c = moraleCurve(), t4 = c.tot[3]!;
  out.push(`Morale cost curve (one merc, every item to tier T on; levelWp ${P.morale.levelWp.join('/')}, durableRate ${P.base.durableRate}): WP a week ${c.tot.map(x => x.toFixed(2)).join(' / ')} for ${c.pts.join(' / ')} points; step WP a point ${c.step.map(x => x.toFixed(4)).join(' / ')} (rising T2<T3<T4: ${c.step[1]! < c.step[2]! && c.step[2]! < c.step[3]! ? 'yes' : 'NO'})`);
  const up = c.upkeep.map((x, L) => [L, x] as [number, number]).filter(([L, x]) => L >= 2 && Number.isFinite(x));
  out.push(`  upkeep by level (goods WP a week, the cheapest items first): ${up.filter(([L]) => L >= 9).map(([L, x]) => `Lv${L} ${x.toFixed(2)}`).join(' ')} · monotone ${up.every(([, x], k) => !k || x >= up[k - 1]![1] - 1e-9) ? 'yes' : 'NO'} · items that lower the basket: ${c.negative.join(', ') || 'none'}`);
  out.push(`  durables switched on last in their tier: ${c.durables.map(([k, d]) => `${k} ${d >= 0 ? '+' : ''}${d.toFixed(3)}`).join(', ')}`);
  out.push(`  bare Lv 20 worker: W ${workW(20).toFixed(2)} WP, wage ${Math.round(P.roster.wagePerW * workW(20) * (1 + P.roster.wagePerLevel * 19))} g; the full tier-4 basket ${t4.toFixed(2)} WP`);
  out.push('baskets by role (mean a merc-week: goods WP, item points, wage gold; share of mercs) · the top home worker (median: work WP, wage g; net of the full T4 basket) · production work no tile took (of it below a skill gate)');
  for (const bd of bands) {
    const x = ws(bd), sum = (k: Role, i: number): number => x.reduce((a, w) => a + w.roles[k][i]!, 0), mercs = ROLES.reduce((a, k) => a + sum(k, 2), 0);
    const tops = x.map(w => w.top).filter((t): t is [number, number] => !!t), tw = median(tops.map(t => t[0])), tg = median(tops.map(t => t[1]));
    const raw = x.reduce((a, w) => a + w.rawWp, 0), un = x.reduce((a, w) => a + w.unusedWp, 0), gu = x.reduce((a, w) => a + w.gateUnused, 0);
    out.push(`${lab(bd)} ${ROLES.map(k => { const nn = Math.max(1, sum(k, 2)); return `${k} ${r1(sum(k, 0) / nn)} WP ${Math.round(sum(k, 1) / nn)} pts ${Math.round(sum(k, 3) / nn)} g (${pct(sum(k, 2) / Math.max(1, mercs))})`; }).join(' · ')} · top worker ${r1(tw)} WP ${Math.round(tg)} g (net of T4 basket ${r1(tw - tg / P.base.wpToGold - t4)}) · unused ${pct(un / Math.max(1e-9, raw))} (gate ${pct(gu / Math.max(1e-9, raw))})`);
  }
  // E-0368: the guide's two spine reads (balance.md s5): a production hand's work against the spine at the mean merc level, and the
  // Effectiveness production hands and all workers stand in (the spine holds +10 / +25 / +40 / +50% by level band)
  out.push('spine reads: mean merc level, the spine there (WP), a production hand\'s work (WP; of the spine) · Effectiveness production hands / all workers stand in · their Job skill\'s star (D-0937)');
  for (const bd of bands) {
    const x = ws(bd), t = (k: keyof WeekSeen['spine']): number => x.reduce((a, w) => a + (w.spine?.[k] ?? 0), 0), lv = t('lv') / Math.max(1, x.length), sp = spineAt(lv), pw = t('pw') / Math.max(1, t('ph'));
    out.push(`${lab(bd)} Lv ${r1(lv)} · spine ${r1(sp)} · production hand ${r1(pw)} WP (${pct(pw / sp)}) · Effectiveness ${sgnPct(t('pe') / Math.max(1, t('ph')))} / ${sgnPct(t('we') / Math.max(1, t('wh')))} · Job skill star ${r1(t('ps') / Math.max(1, t('ph')))} / ${r1(t('ws') / Math.max(1, t('wh')))}`);
  }
  out.push('the Market: Unknowns seen and bought (plain, premium) over all seed-weeks; weeks with a Market, with a Trader at work · deaths and injuries per 100 weeks · Morale-walled share');
  for (const bd of bands) {
    const x = ws(bd), n = Math.max(1, x.length), t = [0, 1, 2, 3].map(i => x.reduce((a, w) => a + w.tix[i]!, 0));
    const deaths = runs.reduce((a, r) => a + r.final.roster.fallen.filter(f => f.cause === 'injury' && f.week > bd[0] && f.week <= bd[1]).length, 0);
    out.push(`${lab(bd)} plain ${t[2]}/${t[0]}, premium ${t[3]}/${t[1]} bought/seen · Market ${x.filter(w => w.mkt > 0).length} wk, Trader ${x.filter(w => w.mkt === 2).length} wk · deaths ${r1((100 * deaths) / n)} injuries ${r1((100 * x.reduce((a, w) => a + w.injuries, 0)) / n)} · walled ${pct(x.reduce((a, w) => a + w.moraleWalled / Math.max(1, w.log.mercs), 0) / n)}`);
  }
  for (const r of runs) {
    const fs = r.weeks.flatMap(w => w.forge), last = r.weeks.at(-1);
    out.push(`seed ${r.seed}: unlocks Patient beds wk ${r.unlocks.beds ?? '-'}, Forge open wk ${r.unlocks.forge ?? '-'} · relics forged ${fs.length} (aimed at a Skill ${fs.filter(f => f.aimed).length}), placed now ${last?.log.relicsPlaced ?? 0} · Vault levels ${last?.vaults ?? 0} (gold ${Math.round(r.weeks.reduce((a, w) => a + (w.spend.vaults ?? 0), 0))})`);
  }
  return out.join('\n');
}

/** One seed to play for some weeks (`--quick` plays seed 1 at two lengths). */
interface Task { seed: number; weeks: number }
/** `--jobs N`: the tasks in N forked children (bench-worker.ts), handed out one at a time as each child frees up, the longest
 *  first; the runs come back in task order, so the report and the dump are the same as one process playing them in a row. */
async function playParallel(tasks: Task[], jobs: number, init: { sets?: string; profile?: string; ignore: boolean }): Promise<SeedRun[]> {
  const out: SeedRun[] = new Array(tasks.length), worker = fileURLToPath(new URL('./bench-worker.ts', import.meta.url));
  const order = tasks.map((_, i) => i).sort((x, y) => tasks[y]!.weeks - tasks[x]!.weeks || x - y);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, tasks.length) }, () => new Promise<void>((done, fail) => {
    const c = fork(worker, [], { serialization: 'advanced', execArgv: process.execArgv });
    const give = (): void => { if (next < order.length) { const i = order[next++]!; c.send({ t: 'seed', i, ...tasks[i]! }); } else c.disconnect(); };
    c.on('message', (m: { i: number; run: SeedRun }) => { out[m.i] = m.run; give(); });
    c.on('exit', code => (code ? fail(new Error(`bench worker exited ${code}`)) : done()));
    c.send({ t: 'init', ...init });
    give();
  })));
  return out;
}

/** The `--quick` shape (designer 2026-11-13: "maybe 1-2x 60 and 1x 120"): seeds 1-2 x 60 weeks, then seed 1 x 120, two reports. */
export const QUICK: { from: number; seeds: number; weeks: number }[] = [{ from: 1, seeds: 2, weeks: 60 }, { from: 1, seeds: 1, weeks: 120 }];

export async function bench(seeds: number, weeks: number, sets: string | undefined, from = 1, profile?: string, ignore = false, dump?: string, jobs = 1, quick = false): Promise<void> {
  const t0 = performance.now();
  const applied = applySets(sets);
  if (profile) setProfile(profile); // BT-009: the auto-player's avenue habits (policy knobs, never an engine change)
  setIgnoreOptional(ignore); // BT-011 (D-0428 item 9): the player who ignores the pens and the forge
  const parts = quick ? QUICK : [{ from, seeds, weeks }];
  const tasks: Task[] = parts.flatMap(p => Array.from({ length: p.seeds }, (_, i) => ({ seed: p.from + i, weeks: p.weeks })));
  const runs: SeedRun[] = jobs > 1 && tasks.length > 1 ? await playParallel(tasks, jobs, { sets, profile, ignore }) : tasks.map(x => playSeed(x.seed, x.weeks));
  if (dump) dumpRuns(runs, dump); // --quick: the 60-week runs, then the 120-week one
  let at = 0;
  for (const [k, p] of parts.entries()) {
    if (k) console.log('');
    console.log(`bench: ${p.seeds} seeds (${p.from}–${p.from + p.seeds - 1}) × ${p.weeks} weeks · profile ${profile ?? 'spread'} (${Object.entries(HABITS.avenue).map(([k, v]) => `${k} ${v}`).join(', ')})${ignore ? ' · IGNORE: no pens, no forge (BT-011)' : ''}${applied.length ? ` · --set ${applied.join(', ')}` : ''}`);
    report(runs.slice(at, (at += p.seeds)), p.weeks);
  }
  console.log(`wall ${r1((performance.now() - t0) / 1000)} s, --jobs ${jobs}`);
}

/** The printed report on some seeds' runs of `weeks` weeks. */
function report(runs: SeedRun[], weeks: number): void {
  for (const r of runs) console.log(seedLine(r));
  console.log('\nMedians over seeds (gap: weeks to the auto-player\'s next wanted purchase):');
  console.log(trackTable(runs, weeks));
  console.log('\nQuests:');
  console.log(questTable(runs));
  console.log('\nPressure (D-0512: gold wall depth by seed; the Morale gate and quests by 30-week band; idle gold late):');
  console.log(pressureTable(runs, weeks));
  console.log('\nRations (D-0449 to D-0452):');
  console.log(rationsTable(runs));
  console.log('\nProduction gold levels (D-0453, D-1018: the gold sink, BT-005, BT-008):');
  console.log(boostsTable(runs));
  console.log('\nUnits are grown, not replaced (D-0468, BT-012; Skill Star-up, D-0474):');
  console.log(unitsTable(runs));
  console.log('\nThe forge (D-0427, BT-010):');
  console.log(forgeTable(runs));
  console.log('\nManpower (D-0813, D-0815; Thrall masters D-0812 point 3):');
  console.log(manpowerTable(runs));
  console.log('\nThe pens (D-0428, BT-011):');
  console.log(pensTable(runs));
  console.log('\nFinds (D-0426 item 4: rare gated drops, the Prestige prizes):');
  console.log(findsTable(runs));
  console.log('\nThe Inventory (D-0976, D-0994: consumables paid by the ladder and the key event, by rarity; used):');
  console.log(inventoryTable(runs));
  console.log('\nGold in a week by avenue (mean over seeds; home production is goods made, valued at the WP peg):');
  console.log(avenueTable(runs, weeks));
  console.log('\nThe economy by band (E-0353, D-0800 points 4 to 6):');
  console.log(econTable(runs, weeks));
  const totalWeeks = runs.reduce((a, r) => a + r.weeks.length, 0), secs = runs.reduce((a, r) => a + r.seconds, 0);
  const n = runs.length * weeks;
  const all = runs.flatMap(r => r.weeks);
  // balance.md §2 (E-0039 r4, ruling b): the gap line covers weeks 1–GAP_WEEKS (after that principle 5, growth slows, rules);
  // the fighters' line: quest XP must not outrun Morale so far that fighters sit walled most of the game (on every seed)
  const early = all.filter(x => x.goal && x.week <= GAP_WEEKS);
  const fighterShare = (r: SeedRun): number => r.weeks.reduce((a, x) => a + x.fightersWalled, 0) / Math.max(1, r.weeks.length);
  console.log(`\nPass lines (balance.md §2): no 3 no-progress weeks in a row: ${runs.every(r => longest(r.weeks, x => !x.progress) < 3) ? 'yes' : 'NO'} · under 1 in 10 without progress: ${all.filter(x => !x.progress).length / Math.max(1, n) < 0.1 ? 'yes' : 'NO'} · no big drought over 8: ${runs.every(r => longest(r.weeks, x => x.big === 0) <= 8) ? 'yes' : 'NO'} · gap<4 in 80% of wk 1-${GAP_WEEKS}: ${early.filter(x => x.goal!.gap < 4).length / Math.max(1, early.length) >= 0.8 ? 'yes' : 'NO'} · fighters walled under half the game: ${runs.every(r => fighterShare(r) < FIGHTER_WALL) ? 'yes' : 'NO'}`);
  // the rest of §2's lines (E-0043 r8b: printed, so the exit bench reports every one): the gold wall's depth and the gold wanted on
  // every seed (D-0512, replacing the 60% currency line); the Morale-walled share of mercs averages 10–40%; no gold or stock pile
  // over 10 weeks; growth to the end (big events in the last 30 weeks on every seed)
  const depths = runs.map(wallDepth);
  // E-0353 (D-0806): gold is wanted when it does not pile: the gold held at each 30-week band's end from week 31, in weeks of gold in
  // (the median over seeds), at most GOLD_HELD_WEEKS; replaces "the goal short of gold in over 60% of weeks", which counted only the
  // top goal's currency (a goods-walled goal's stall goods are gold too) and failed on every bench since D-0512 with gold spent
  const heldBands: number[] = [];
  for (let b = 60; b <= weeks; b += 30) heldBands.push(median(runs.map(r => r.weeks[b - 1]).filter((w): w is WeekSeen => !!w).map(w => w.log.gold / Math.max(1, w.incomeAvg))));
  const walledMean = all.reduce((a, x) => a + x.moraleWalled / Math.max(1, x.log.mercs), 0) / Math.max(1, all.length);
  const pile = (r: SeedRun): number => Math.max(longest(r.weeks, x => x.log.gold > 20 * Math.max(1, x.log.wages) && x.goldSpent === 0), longest(r.weeks, stockPiled));
  console.log(`  · gold wall deeper than ${WALL_DEEP} wk in at most ${pct(WALL_DEEP_SHARE)} of gold-walled weeks: ${depths.every(depthPass) ? 'yes' : 'NO'} (${depths.map(d => pct(d.deep / Math.max(1, d.blocked))).join(' ')}) · gold held at most ${GOLD_HELD_WEEKS} wk of income at each 30-wk band's end from wk 31 (median over seeds): ${heldBands.every(x => x <= GOLD_HELD_WEEKS) ? 'yes' : 'NO'} (${heldBands.map(r1).join(' ')}) · goal short of gold (reported, E-0353: retired as a line) ${depths.map(d => pct(d.wanted / Math.max(1, d.span))).join(' ')} · Morale-walled 10–40%: ${walledMean >= 0.1 && walledMean <= 0.4 ? 'yes' : 'NO'} (${pct(walledMean)}) · no pile over 10 wk: ${runs.every(r => pile(r) <= 10) ? 'yes' : 'NO'} (${runs.map(pile).join(' ')}) · growth to the end: ${runs.every(r => r.weeks.slice(-30).some(x => x.big > 0)) ? 'yes' : 'NO'}`);
  console.log(`speed: ${r1((secs / Math.max(1, totalWeeks)) * 100)} s per 100 weeks (${runs.reduce((a, r) => a + r.steps, 0)} steps)`);
}
