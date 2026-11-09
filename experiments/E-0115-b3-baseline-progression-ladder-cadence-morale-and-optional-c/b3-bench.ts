// The balance bench (D-0321, D-0323; balance.md §2 "Progress metrics"): plays seeds offline with the auto-player and prints
// the progress metrics. `npm run -s cli -- bench --seeds 4 --weeks 120 [--set quest.goodsDiscount=0.4,base.wpToGold=8]`.
// Reads the engine's history lines (one per week) plus what it sees between steps (gold in and out, the goal at End week).

import { FOOD_GOODS, P, choices, forgePreview, idleUnits, isHalt, newGame, rung, rungsPaid, step, xpToNext } from '../../v5/src/engine/index';
import { writeFileSync } from 'node:fs';
import type { Difficulty, GameState, TallyKey, WeekLog } from '../../v5/src/engine/types';
import { GOODS } from '../../v5/src/engine/data';
import { HABITS, autoPick, boardOdds, goldReserve, goodsShortWp, setIgnoreOptional, setProfile, stallGoldPerWp, wantedGoal } from '../../v5/src/cli/policy';

/** balance.md §2 pass lines (E-0039 r4, ruling b): the gap line's weeks; the fighters' Morale-walled share that fails a seed. */
const GAP_WEEKS = 120, FIGHTER_WALL = 0.5;
const BIG: TallyKey[] = ['hire', 'keep', 'levelUp', 'build', 'upgrade', 'research'];
const SMALL: TallyKey[] = ['unknown', 'identify', 'place', 'forge', 'contract']; // D-0405: an accepted Supply or Relic deal and a resolved Merc loan are progress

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
    let o = P as unknown as Record<string, unknown>;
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
  goal: { label: string; short: string[]; gap: number; wall: string | null; stall?: boolean } | null;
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
  homeWp: number;          // goods the base made this week, in WP (home production: goods are not gold, the peg 1 WP = P.base.wpToGold shows its worth)
  forge: ForgeSeen[];      // D-0427, BT-010: each relic forged this week
  forged: number;          // relics forged so far (cumulative), the gold spent on forging so far, relics placed so far (tally place)
  forgeGold: number;
  placed: number;
  pens: PensSeen;          // D-0428, BT-011: the pens so far (cumulative): skill XP trained at the Pit, captives sold, sold to a Captive buyer, upgraded, gold
  rungs: number;           // D-0367: Prestige ladder rungs paid so far (BT-011: the ignoring player must still reach each, later)
}
/** D-0428, BT-011: what the pens did so far in a seed (cumulative over its weeks). */
interface PensSeen { xp: number; sold: number; soldGold: number; buyer: number; buyerGold: number; upgraded: number; bought: number; boughtGold: number }
/** D-0427, BT-010 (no hoarding): one forge as the bench saw it: its gold, the roster's best skill against the Material's threshold, and how long the Material was held. */
interface ForgeSeen { gold: number; level: number; threshold: number; held: number; aimed: boolean }

/** D-0426 item 4: what a seed found: Unknowns gained by kind and source, the first Material's week, the pens' first week and the
 *  captive Unknowns gained after it, the rare-find moments (`find` events) by where and kind, the relics a Prestige prize paid. */
interface FindsSeen { tickets: Record<string, Record<string, number>>; firstMaterial: number | null; smithyWeek: number | null; pensWeek: number | null; captivesAfterPens: number; captivesBefore: number; events: Record<string, number> }
interface SeedRun { diag: Diag; seed: number; weeks: WeekSeen[]; seconds: number; deaths: number; left: number; winterFood: number[]; stuck: string | null; errors: string[]; steps: number; final: GameState; finds: FindsSeen }

// ---- E-0107 diag (not in v5/src/cli/bench.ts): gold by sink and source, quest rewards, idle hands, unstaffed buildings, levels
interface QuestRec { week: number; diff: string; level: number; star: number; size: number; result: string; paid: number; budget: number; goodsWp: number; tickets: string[]; odds: number | null; downs: number | null; deaths: number; injuries: number }
interface Diag {
  spend: Record<string, number>; income: Record<string, number>; quests: QuestRec[];
  idle: { week: number; mercs: number; thralls: number; ids: string[] }[]; unstaffed: Record<string, { built: number; empty: number }>;
  levels: Record<number, { lv: number[]; mlv: number[]; morale: number[]; thralls: number; pens: number }>;
  hunger: { week: number; hungry: number; max: number }[]; gold: number[]; goals: { week: number; label: string; short: string[]; gap: number; gold: number; wages: number; spent: number }[];
  fallen: { week: number; cause: string }[]; relicsOwned: number[]; relicsPlaced: number[]; rungsAt: number[]; prestige: number[];
  // E-0115 (B3): one row a week; the week each building first stood; each forge
  weekly: { w: number; mercs: number; thralls: number; pens: number; mo: number; moMin: number; lv: number; mlv: number; walled: number; hungry: number; idle: number; pitXp: number; cells: number }[];
  built: Record<string, number>; forges: { week: number; level: number; threshold: number; held: number; star: number; craft: number | null }[];
}
const DIAG_MARKS = [5, 12, 20, 30, 45, 60, 90, 120, 150, 180, 210, 240];
function cmdKey(s: GameState, c: { t: string; [k: string]: unknown }): string {
  if (c.t === 'buy') return `upgrade:${String(c.node).replace(/[0-9]+$/, '')}`;
  if (c.t === 'buyWare') { const w = s.quest.market.find(x => x.id === c.ware); return w?.kind === 'goods' ? 'market goods' : `market ticket ${w?.ticket?.kind}${w?.premium ? ' premium' : ''}`; }
  if (c.t === 'sell') return `sell ${String(c.kind)}`;
  if (c.t === 'go' || c.t === 'goAll' || c.t === 'retreat') return 'quest pay';
  return c.t;
}
const wpOf = (g: string): number => (GOODS[g] ? P.base.goodValueWp[GOODS[g]!.tier - 1] ?? 1 : 1);
const median = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.floor((a.length - 1) / 2)]! : 0; };
const r1 = (x: number): string => String(Math.round(x * 10) / 10);
const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** The goal's gap in weeks (balance.md §2): for each currency it lacks, shortfall ÷ average net income over the last 4 weeks; the largest. */
function goalGap(s: GameState, seen: WeekSeen[]): WeekSeen['goal'] {
  const g = wantedGoal(s);
  if (!g) return null;
  if (!g.short.length) return { label: g.label, short: [], gap: 0, wall: null };
  const last = seen.slice(-4), n = Math.max(1, last.length);
  const gaps: [string, number][] = [];
  const wages = s.roster.mercs.length ? last.reduce((a, w) => a + w.log.wages, 0) / n : 0;
  const inc = last.reduce((a, w) => a + w.goldIn, 0) / n - wages;
  if (g.short.includes('gold')) {
    const need = g.gold - (s.gold - goldReserve(s));
    gaps.push(['gold', need <= 0 ? 0 : inc > 0 ? need / inc : Infinity]);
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
  return { label: g.label, short: g.short, gap: top?.[1] ?? 0, wall: top ? (top[0] === 'stall' ? 'goods' : top[0]) : null, stall: top?.[0] === 'stall' };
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
  let odds: WeekSeen['odds'] = {}, oddsWeek = 0, oddsSize = 1;
  let goldIn = 0, goldSpent = 0, goal: WeekSeen['goal'] = null, stuck: string | null = null, guard = 0, steps = 0, weekErrors = 0, questGold = 0;
  let forges: ForgeSeen[] = [], forged = 0, forgeGold = 0, placed = 0;
  const pens: PensSeen = { xp: 0, sold: 0, soldGold: 0, buyer: 0, buyerGold: 0, upgraded: 0, bought: 0, boughtGold: 0 };
  const winterFood: number[] = []; // D-0426
  const diag: Diag = { spend: {}, income: {}, quests: [], idle: [], unstaffed: {}, levels: {}, hunger: [], gold: [], goals: [], fallen: [], relicsOwned: [], relicsPlaced: [], rungsAt: [], prestige: [], weekly: [], built: {}, forges: [] };
  const add = (o: Record<string, number>, k: string, v: number): void => { o[k] = (o[k] ?? 0) + v; };
  const matSeen = new Map<string, number>(); // a Material's id → the week it was first held (BT-010: how long Materials wait for the forge)
  const finds: FindsSeen = { tickets: {}, firstMaterial: null, smithyWeek: null, pensWeek: null, captivesAfterPens: 0, captivesBefore: 0, events: {} }, ticketSeen = new Set<string>();
  while (s.history.length < weeks) {
    if (oddsWeek !== s.week && s.phase === 'plan' && s.quest.board.length) { odds = boardOdds(s); oddsWeek = s.week; oddsSize = s.quest.board[0]?.size ?? 1; }
    const cs = choices(s), c = autoPick(s, cs);
    if (!c) { stuck = `no choice at week ${s.week} ${s.phase}/${s.screen.name}`; break; }
    if (++guard > P.week.maxStepsPerWeek) { stuck = `week ${s.week} did not end after ${guard} picks (${s.phase}/${s.screen.name})`; break; }
    if (c.id === 'end') goal = goalGap(s, seen);
    if (c.cmd.t === 'endWeek') {
      const idle = idleUnits(s), th = new Set(s.roster.thralls.map(x => x.id));
      diag.idle.push({ week: s.week, mercs: idle.filter(i => !th.has(i)).length, thralls: idle.filter(i => th.has(i)).length, ids: idle });
      for (const b of Object.values(s.base.buildings)) {
        if (!b.jobs.length) continue;
        const u = (diag.unstaffed[b.name] ??= { built: 0, empty: 0 });
        u.built++; if (b.jobs.every(j => !j.workers.length)) u.empty++;
      }
    }
    const rungs0 = rungsPaid(s);
    const before = s.gold, hist = s.history.length, stock0 = s.stock;
    const fp = c.cmd.t === 'forge' ? forgePreview(s, c.cmd) : null; // BT-010: the forge's numbers as the player saw them
    const r = step(s, c.cmd);
    steps++;
    // BT-011: a captive ticket bought at the Market is the captive gold's cost (its Stranger's floor sale counts in sold)
    const cw = c.cmd.t === 'buyWare' ? s.quest.market.find(x => x.id === (c.cmd as { ware: string }).ware) : undefined;
    if (cw?.ticket?.kind === 'captive' && r.events.some(e => e.t === 'market')) { pens.bought++; pens.boughtGold += before - r.state.gold; }
    if (fp && r.events.some(e => e.t === 'forge')) {
      forges.push({ gold: before - r.state.gold, level: fp.forger.level, threshold: fp.threshold, held: s.week - (matSeen.get(fp.material.id) ?? s.week), aimed: fp.aimed });
      forged++; forgeGold += before - r.state.gold;
      const fe = r.events.find(e => e.t === 'forge') as unknown as { craftsmanship?: number } | undefined;
      diag.forges.push({ week: s.week, level: fp.forger.level, threshold: fp.threshold, held: s.week - (matSeen.get(fp.material.id) ?? s.week), star: fp.material.star, craft: fe?.craftsmanship ?? null });
    }
    for (const g of r.state.roster.materials) if (!matSeen.has(g.id)) matSeen.set(g.id, r.state.week);
    // D-0426 item 4: every Unknown gained, by kind and source; the rare-find moments
    if (finds.pensWeek == null && r.state.base.buildings["Captives' Yard"]) finds.pensWeek = r.state.week;
    if (finds.smithyWeek == null && r.state.base.buildings.Smithy) finds.smithyWeek = r.state.week;
    for (const t of r.state.roster.tickets) {
      if (ticketSeen.has(t.id)) continue;
      ticketSeen.add(t.id);
      const by = (finds.tickets[t.kind] ??= {});
      by[t.from] = (by[t.from] ?? 0) + 1;
      if (t.kind === 'material' && finds.firstMaterial == null) finds.firstMaterial = r.state.week;
      if (t.kind === 'captive') { if (finds.pensWeek != null) finds.captivesAfterPens++; else finds.captivesBefore++; }
    }
    for (const e of r.events) if (e.t === 'find') { const k = `${e.at} ${e.kind}`; finds.events[k] = (finds.events[k] ?? 0) + 1; }
    for (const e of r.events) if (e.t === 'check') { checks.push(e.chance); if (e.passed) passed++; }
    // D-0428, BT-011: the pens' signals: Pit lesson XP (a captive's xp event), captive sales, Captive buyer deals
    for (const e of r.events) {
      if (e.t === 'xp' && r.state.roster.pens.some(c => c.id === e.unit)) pens.xp += e.amount;
      else if (e.t === 'sell' && e.kind === 'captive') { pens.sold++; pens.soldGold += e.gold; }
      else if (e.t === 'contract' && e.kind === 'captive') { pens.buyer++; pens.buyerGold += e.gold; }
    }
    for (const e of r.events) if (e.t === 'error') { weekErrors++; if (errors.length < 10) errors.push(`week ${s.week} [${c.id}]: ${e.text}`); }
    const after = r.state;
    let qPaidNow = 0;
    if (after.quest.run?.paid != null && s.quest.run?.paid == null) {
      const run = after.quest.run!, q = run.quest;
      qPaidNow = run.paid!;
      const o = odds[q.difficulty];
      diag.quests.push({ week: s.week, diff: q.difficulty, level: q.level, star: q.star, size: run.squad.length, result: String(run.result), paid: run.paid!, budget: q.budget,
        goodsWp: Object.entries(run.banked.goods).reduce((a, [g, n]) => a + n * wpOf(g), 0), tickets: run.banked.tickets.map(t => `${t.kind} ${t.star}`),
        odds: o ? o.win : null, downs: o ? o.downs : null, deaths: run.deaths.length, injuries: Object.values(run.injuries).reduce((a, x) => a + x.length, 0) });
    }
    if (after.history.length > hist) {
      const log = after.history.at(-1)!, d = after.gold - before;
      add(diag.spend, 'wages', log.wages);
      let rg = 0; for (let k = rungs0; k < rungsPaid(after); k++) { const rr = rung(k); if (rr.kind === 'gold') rg += rr.amount; }
      if (qPaidNow) add(diag.income, 'quest pay', qPaidNow);
      if (rg) add(diag.income, 'ladder gold', rg);
      const rest = d + log.wages - qPaidNow - rg; // events, a Merc loan's pay, anything else that lands at the week's end
      if (rest > 0) add(diag.income, 'week other', rest); else if (rest < 0) add(diag.spend, 'week other', -rest);
    } else if (after.gold !== before) {
      const k = cmdKey(s, c.cmd as unknown as { t: string }), d = after.gold - before;
      if (d > 0) add(diag.income, k, d); else add(diag.spend, k, -d);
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
      const big = BIG.reduce((a, k) => a + (log.tally[k] ?? 0), 0);
      const small = SMALL.reduce((a, k) => a + (log.tally[k] ?? 0), 0) + (prev && log.prestigeHeld > prev.prestigeHeld ? 1 : 0) + log.moraleUp;
      const walled = s.roster.mercs.filter(m => m.level < P.roster.maxLevel && m.xp >= xpToNext(m) && m.morale < (P.morale.forLevel[m.level + 1] ?? Infinity));
      const xpShort = s.roster.mercs.filter(m => m.level < P.roster.maxLevel && m.xp < xpToNext(m) && m.morale >= (P.morale.forLevel[m.level + 1] ?? Infinity));
      const stockWp = Object.entries(s.stock).reduce((a, [g, n]) => a + n * wpOf(g), 0);
      const usedWp = Object.entries(s.report?.used ?? {}).reduce((a, [g, n]) => a + n * wpOf(g), 0);
      const fighters = s.roster.mercs.filter(m => m.battle.length);
      const fightersWalled = fighters.length ? walled.filter(m => m.battle.length).length / fighters.length : 0;
      const requests = log.contracts?.gold ?? 0;
      const homeWp = Object.entries(s.base.flows).reduce((a, [g, f]) => a + f.made * wpOf(g), 0);
      placed += log.tally.place ?? 0;
      pens.upgraded += log.tally.enthrall ?? 0;
      seen.push({ pens: { ...pens }, rungs: rungsPaid(s), forge: forges, forged, forgeGold, placed, odds, size: oddsSize, gold: { quest: questGold, requests, other: Math.max(0, goldIn - questGold - requests) }, homeWp, log, goldIn, goldSpent, goal, moraleWalled: walled.length, xpShort: xpShort.length, walledIds: walled.map(m => m.id), fightersWalled, week: log.week, stockWp, usedWp, made: Object.fromEntries([...new Set([...Object.keys(s.base.flows), ...Object.keys(gained)])].map(g => [g, (s.base.flows[g]?.made ?? 0) + (gained[g] ?? 0)])), progress: big + small > 0, big, errors: weekErrors, checks, passed });
      {
        const ms = s.roster.mercs;
        diag.hunger.push({ week: log.week, hungry: ms.filter(m => (m.hunger ?? 0) > 0).length, max: Math.max(0, ...ms.map(m => m.hunger ?? 0)) });
        diag.gold.push(log.gold); diag.prestige.push(log.prestigeHeld); diag.rungsAt.push(rungsPaid(s));
        diag.relicsOwned.push(s.roster.relics.length); diag.relicsPlaced.push(log.relicsPlaced);
        const x = seen.at(-1)!;
        diag.goals.push({ week: log.week, label: x.goal?.label ?? '-', short: x.goal?.short ?? [], gap: x.goal ? Math.min(99, x.goal.gap) : 0, gold: log.gold, wages: log.wages, spent: x.goldSpent });
        {
          const mo = ms.map(m => m.morale), wl = ms.filter(m => m.level < P.roster.maxLevel && m.xp >= xpToNext(m) && m.morale < (P.morale.forLevel[m.level + 1] ?? Infinity)).length;
          const avg = (xs: number[]): number => xs.length ? Math.round(100 * xs.reduce((a, b) => a + b, 0) / xs.length) / 100 : 0;
          const cq = s.base.buildings['Captive Quarters'];
          diag.weekly.push({ w: log.week, mercs: ms.length, thralls: s.roster.thralls.length, pens: s.roster.pens.length, mo: avg(mo), moMin: ms.length ? Math.min(...mo) : 0, lv: avg(ms.map(m => m.level)), mlv: avg(ms.map(m => m.moraleLevel)), walled: wl,
            hungry: ms.filter(m => (m.hunger ?? 0) > 0).length, idle: diag.idle.at(-1)?.mercs ?? 0, pitXp: pens.xp, cells: cq ? cq.rooms.length : 0 });
          for (const b of Object.keys(s.base.buildings)) diag.built[b] ??= log.week;
        }
        if (DIAG_MARKS.includes(log.week)) diag.levels[log.week] = { lv: ms.map(m => m.level), mlv: ms.map(m => m.moraleLevel), morale: ms.map(m => Math.round(m.morale * 10) / 10), thralls: s.roster.thralls.length, pens: s.roster.pens.length };
      }
      checks = []; passed = 0; odds = {}; forges = [];
      goldIn = 0; goldSpent = 0; goal = null; guard = 0; weekErrors = 0; gained = {}; questGold = 0;
    }
  }
  const deaths = s.roster.fallen.filter(f => f.cause === 'injury').length;
  const left = s.roster.fallen.filter(f => f.cause === 'hunger').length; // D-0426: mercs gone over Food (not deaths)
  diag.fallen = s.roster.fallen.map(f => ({ week: f.week, cause: f.cause }));
  return { diag, seed, weeks: seen, seconds: (performance.now() - t0) / 1000, deaths, left, winterFood, stuck, errors, steps, final: s, finds };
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
    `  Morale-walled ${pct(walledShare)} of mercs (fighters ${pct(fWalled)}), longest ${maxWall} wk · piles: gold ${goldPile} wk, stock ${stockPile} wk · deaths ${r.deaths} · left over Food ${r.left} · Food stock at each winter's start ${r.winterFood.map(x => Math.round(x * 10) / 10).join(' / ') || '-'}`,
    `  big events per 30 wk: ${big30.join(' ')} · end: ${last?.mercs} mercs, ${last?.thralls} thralls, top Lv ${last?.levelMax}, Prestige ${last?.prestigeHeld}/${last?.prestigeInUse}, gold ${last?.gold}`,
    `  gold in a week by avenue: ${avenueLine(w)}`,
    `  Prestige ladder (D-0367, BT-011): ${ladderLine(w)}`,
    ...(r.stuck ? [`  ! STUCK: ${r.stuck}`] : []),
    ...r.errors.map(e => `  ! ERROR ${e}`),
  ].join('\n');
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
    ['pens', w => w.log.pens ?? 0], ['cXP', w => w.pens.xp], ['cSold', w => w.pens.sold], ['cBuy', w => w.pens.buyer], ['cUp', w => w.pens.upgraded], ['cGold', w => w.pens.soldGold + w.pens.buyerGold - w.pens.boughtGold],
    ['rungs', w => w.rungs],
    ['gap', w => (w.goal ? Math.min(99, w.goal.gap) : 0)],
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
  for (const d of ['easy', 'medium', 'hard']) {
    const qs = runs.flatMap(r => r.weeks.map(w => w.log.quest).filter(q => q?.difficulty === d));
    const by = (o: string): number => qs.filter(q => q!.outcome === o).length;
    out.push(`${d.padEnd(6)} ${String(qs.length).padStart(4)} taken · win ${pct(by('win') / Math.max(1, qs.length))} · retreat ${by('retreat')} · wipe ${by('wipe')} · failed check ${by('failed')}`);
  }
  // BT-003: what the board offered, by difficulty (the shown odds for the squad a player would send), not only what was taken
  for (const [label, from, to] of [['wk 1-10', 0, 10], ['wk 11-25', 10, 25], ['wk 26-40', 25, 40], ['wk 41-80', 40, 80], ['wk 81+', 80, 400]] as [string, number, number][]) {
    const lines: string[] = [];
    for (const d of ['easy', 'medium', 'hard'] as Difficulty[]) {
      const os = runs.flatMap(r => r.weeks.slice(from, to).map(w => w.odds[d]).filter((o): o is { win: number; downs: number } => !!o)), n = Math.max(1, os.length);
      const share = (lo: number, hi: number): string => pct(os.filter(o => o.win >= lo && o.win < hi).length / n);
      lines.push(`${d} ${r1(os.reduce((a, o) => a + o.win, 0) / n * 100)}% mean (>=90% ${share(0.9, 2)}, 60-90 ${share(0.6, 0.9)}, 30-60 ${share(0.3, 0.6)}, <30 ${share(0, 0.3)}; downs ${r1(os.reduce((a, o) => a + o.downs, 0) / n)})`);
    }
    out.push(`board odds ${label}: ${lines.join(' · ')}`);
  }
  const all = runs.reduce((a, r) => a + r.weeks.length, 0), none = runs.reduce((a, r) => a + r.weeks.filter(w => !w.log.quest).length, 0);
  out.push(`no quest ${none} of ${all} weeks (${pct(none / Math.max(1, all))})`);
  const cs = runs.flatMap(r => r.weeks.flatMap(w => w.checks)), ok = runs.reduce((a, r) => a + r.weeks.reduce((b, w) => b + w.passed, 0), 0);
  const band = (lo: number, hi: number): string => pct(cs.filter(c => c >= lo && c < hi).length / Math.max(1, cs.length));
  out.push(`checks ${cs.length}: passed ${pct(ok / Math.max(1, cs.length))}, mean odds ${pct(cs.reduce((a, b) => a + b, 0) / Math.max(1, cs.length))} · odds <20% ${band(0, 0.2)}, 20-50% ${band(0.2, 0.5)}, 50%+ ${band(0.5, 2)}`);
  // D-0405: the Contracts Office, all seeds: weeks the office stood, offers taken by kind and the gold they paid
  const ct = runs.flatMap(r => r.weeks.map(w => w.log));
  const stood = ct.filter(l => l.contracts).length, sum = (k: 'supply' | 'loan' | 'relic' | 'captive' | 'gold'): number => ct.reduce((a, l) => a + (l.contracts?.[k] ?? 0), 0);
  const withOffice = runs.filter(r => r.final.base.buildings['Contracts Office']).length;
  out.push(`Contracts Office: built on ${withOffice} of ${runs.length} seeds · weeks with a deal ${stood} · supply ${sum('supply')}, loan ${sum('loan')}, relic ${sum('relic')}, captive ${sum('captive')} taken · ${sum('gold')} gold (${r1(sum('gold') / Math.max(1, ct.length))} a week over all weeks)`);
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
  const smithy = runs.filter(r => r.final.base.buildings.Smithy).length, first = runs.map(r => r.weeks.find(w => w.forge.length)?.week).filter((x): x is number => x != null);
  return [
    `Smithy built on ${smithy} of ${runs.length} seeds · first forge week (median) ${first.length ? median(first) : '-'} · relics forged ${fs.length} (${runs.map(r => r.weeks.at(-1)?.forged ?? 0).join(' ')} by seed), aimed at a Skill ${share(x => x.aimed)} · placed ${runs.reduce((a, r) => a + (r.weeks.at(-1)?.placed ?? 0), 0)} · Materials held at the end ${last.map(w => w?.log.materials ?? 0).join(' ')}`,
    `gold on forging ${gold} (${pct(gold / Math.max(1, spent))} of the gold spent at home), ${r1(gold / n)} a forge`,
    `BT-010 hoarding signals: a Material held before its forge ${held.length ? `median ${median(held)} wk, 90th ${held[Math.floor(0.9 * (held.length - 1))]} wk, max ${held.at(-1)}` : '-'} · best skill at the forge vs the threshold: met ${share(x => x.level >= x.threshold)} (over by 3+ ${share(x => x.level - x.threshold >= 3)}), short 1-2 ${share(x => x.threshold - x.level >= 1 && x.threshold - x.level <= 2)}, short 3+ ${share(x => x.threshold - x.level >= 3)}`,
  ].join('\n');
}

/**
 * D-0426 item 4 (rare gated drops; numbers untuned): per seed, the Unknowns gained by kind and source, Materials found (rare; only
 * once the Smithy stands) and the first one's week, the captive Unknowns gained after the pens stood (common) and before (must be
 * none), and the rare-find moments by where (drop, reveal, prize) and kind.
 */
function findsTable(runs: SeedRun[]): string {
  const src = (x: Record<string, number> | undefined): string => (x ? Object.entries(x).map(([k, v]) => `${k} ${v}`).join(', ') : '0');
  const n = (x: Record<string, number> | undefined): number => Object.values(x ?? {}).reduce((a, b) => a + b, 0);
  return runs.map(r => {
    const f = r.finds;
    return [
      `seed ${r.seed}: Unknowns gained: recruit ${n(f.tickets.recruit)} (${src(f.tickets.recruit)}) · captive ${n(f.tickets.captive)} (${src(f.tickets.captive)}) · material ${n(f.tickets.material)} (${src(f.tickets.material)})`,
      `  Materials found ${n(f.tickets.material)} (first week ${f.firstMaterial ?? '-'}; Smithy from week ${f.smithyWeek ?? '- (never built)'}) · relic prizes ${f.events['prize relic'] ?? 0} · captives after the pens (week ${f.pensWeek ?? '-'}) ${f.captivesAfterPens}, before ${f.captivesBefore} · rungs ${r.weeks.at(-1)?.rungs ?? 0} · gold at the end ${r.weeks.at(-1)?.log.gold ?? 0}`,
      `  rare-find moments: ${Object.entries(f.events).sort().map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`,
    ].join('\n');
  }).join('\n');
}

/**
 * D-0428, BT-011 (numbers untuned): what the pens did, all seeds: where the Captives' Yard stood, captives held, the skill XP the
 * Pit taught them, captives sold at the Market floor, sold to a Captive buyer, upgraded to thralls, the captive tickets bought at
 * the Market, and the gold they brought net of those tickets.
 */
function pensTable(runs: SeedRun[]): string {
  const last = runs.map(r => r.weeks.at(-1)), sum = (f: (p: PensSeen) => number): number => last.reduce((a, w) => a + (w ? f(w.pens) : 0), 0);
  const weeks = runs.reduce((a, r) => a + r.weeks.length, 0), gold = sum(p => p.soldGold + p.buyerGold - p.boughtGold);
  const first = runs.map(r => r.weeks.find(w => (w.log.pens ?? 0) > 0)?.week).filter((x): x is number => x != null);
  return [
    `Captives' Yard built on ${runs.filter(r => r.final.base.buildings["Captives' Yard"]).length} of ${runs.length} seeds · first captive held (median week) ${first.length ? median(first) : '-'} · captives held at the end ${last.map(w => w?.log.pens ?? 0).join(' ')} · thralls at the end ${last.map(w => w?.log.thralls ?? 0).join(' ')}`,
    `trained at the Pit ${sum(p => p.xp)} skill XP (${last.map(w => w?.pens.xp ?? 0).join(' ')} by seed) · sold ${sum(p => p.sold)} (${sum(p => p.soldGold)} gold) · to a Captive buyer ${sum(p => p.buyer)} (${sum(p => p.buyerGold)} gold) · upgraded ${sum(p => p.upgraded)} · captive tickets bought at the Market ${sum(p => p.bought)} (${sum(p => p.boughtGold)} gold) · gold from captives net of those ${gold} (${r1(gold / Math.max(1, weeks))} a week over all weeks)`,
  ].join('\n');
}

export function bench(seeds: number, weeks: number, sets: string | undefined, from = 1, profile?: string, ignore = false): void {
  const applied = applySets(sets);
  if (profile) setProfile(profile); // BT-009: the auto-player's avenue habits (policy knobs, never an engine change)
  setIgnoreOptional(ignore); // BT-011 (D-0428 item 9): the player who ignores the pens and the forge
  console.log(`bench: ${seeds} seeds (${from}–${from + seeds - 1}) × ${weeks} weeks · profile ${profile ?? 'spread'} (${Object.entries(HABITS.avenue).map(([k, v]) => `${k} ${v}`).join(', ')})${ignore ? ' · IGNORE: no pens, no forge (BT-011)' : ''}${applied.length ? ` · --set ${applied.join(', ')}` : ''}`);
  const runs: SeedRun[] = [];
  for (let seed = from; seed < from + seeds; seed++) runs.push(playSeed(seed, weeks));
  for (const r of runs) console.log(seedLine(r));
  console.log('\nMedians over seeds (gap: weeks to the auto-player\'s next wanted purchase):');
  console.log(trackTable(runs, weeks));
  console.log('\nQuests:');
  console.log(questTable(runs));
  console.log('\nThe forge (D-0427, BT-010):');
  console.log(forgeTable(runs));
  console.log('\nThe pens (D-0428, BT-011):');
  console.log(pensTable(runs));
  console.log('\nFinds (D-0426 item 4: rare gated drops, the Prestige prizes):');
  console.log(findsTable(runs));
  console.log('\nGold in a week by avenue (mean over seeds; home production is goods made, valued at the WP peg):');
  console.log(avenueTable(runs, weeks));
  const totalWeeks = runs.reduce((a, r) => a + r.weeks.length, 0), secs = runs.reduce((a, r) => a + r.seconds, 0);
  const n = runs.length * weeks;
  const all = runs.flatMap(r => r.weeks);
  // balance.md §2 (E-0039 r4, ruling b): the gap line covers weeks 1–GAP_WEEKS (after that principle 5, growth slows, rules);
  // the fighters' line: quest XP must not outrun Morale so far that fighters sit walled most of the game (on every seed)
  const early = all.filter(x => x.goal && x.week <= GAP_WEEKS);
  const fighterShare = (r: SeedRun): number => r.weeks.reduce((a, x) => a + x.fightersWalled, 0) / Math.max(1, r.weeks.length);
  console.log(`\nPass lines (balance.md §2): no 3 no-progress weeks in a row: ${runs.every(r => longest(r.weeks, x => !x.progress) < 3) ? 'yes' : 'NO'} · under 1 in 10 without progress: ${all.filter(x => !x.progress).length / Math.max(1, n) < 0.1 ? 'yes' : 'NO'} · no big drought over 8: ${runs.every(r => longest(r.weeks, x => x.big === 0) <= 8) ? 'yes' : 'NO'} · gap<4 in 80% of wk 1-${GAP_WEEKS}: ${early.filter(x => x.goal!.gap < 4).length / Math.max(1, early.length) >= 0.8 ? 'yes' : 'NO'} · fighters walled under half the game: ${runs.every(r => fighterShare(r) < FIGHTER_WALL) ? 'yes' : 'NO'}`);
  // the rest of §2's lines (E-0043 r8b: printed, so the exit bench reports every one): no currency the wall in over 60% of a
  // seed's blocked weeks (stall goods count as goods); the Morale-walled share of mercs averages 10–40%; no gold or stock pile
  // over 10 weeks; growth to the end (big events in the last 30 weeks on every seed)
  const wallTop = (r: SeedRun): number => { const b = r.weeks.filter(x => x.goal?.wall); return Math.max(...['Prestige', 'gold', 'goods'].map(k => b.filter(x => x.goal!.wall === k).length / Math.max(1, b.length))); };
  const walledMean = all.reduce((a, x) => a + x.moraleWalled / Math.max(1, x.log.mercs), 0) / Math.max(1, all.length);
  const pile = (r: SeedRun): number => Math.max(longest(r.weeks, x => x.log.gold > 20 * Math.max(1, x.log.wages) && x.goldSpent === 0), longest(r.weeks, stockPiled));
  console.log(`  · no currency the wall over 60%: ${runs.every(r => wallTop(r) <= 0.6) ? 'yes' : 'NO'} (top share by seed ${runs.map(r => pct(wallTop(r))).join(' ')}) · Morale-walled 10–40%: ${walledMean >= 0.1 && walledMean <= 0.4 ? 'yes' : 'NO'} (${pct(walledMean)}) · no pile over 10 wk: ${runs.every(r => pile(r) <= 10) ? 'yes' : 'NO'} (${runs.map(pile).join(' ')}) · growth to the end: ${runs.every(r => r.weeks.slice(-30).some(x => x.big > 0)) ? 'yes' : 'NO'}`);
  console.log(`speed: ${r1((secs / Math.max(1, totalWeeks)) * 100)} s per 100 weeks (${runs.reduce((a, r) => a + r.steps, 0)} steps)`);
  if (process.env.DIAG_OUT) writeFileSync(process.env.DIAG_OUT, JSON.stringify(runs.map(r => ({ seed: r.seed, deaths: r.deaths, left: r.left, winterFood: r.winterFood, weeks: r.weeks.length, diag: r.diag, finds: r.finds,
    pens: r.weeks.at(-1)?.pens, forged: r.weeks.at(-1)?.forged, forgeGold: r.weeks.at(-1)?.forgeGold, firstForge: r.weeks.find(w => w.forge.length)?.week ?? null }))));
}

// E-0107: `npx tsx diag-bench.ts --seeds N --weeks W [--from S] [--profile p] [--ignore] [--set ...]` (DIAG_OUT=file.json)
{
  const a = process.argv.slice(2), f: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) if (a[i]!.startsWith('--')) { const k = a[i]!.slice(2), v = a[i + 1]; if (v == null || v.startsWith('--')) f[k] = 'true'; else { f[k] = v; i++; } }
  for (const kv of (f.habits ?? '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); if (!(k! in HABITS)) throw new Error(`--habits: no HABITS.${k}`); (HABITS as unknown as Record<string, unknown>)[k!] = JSON.parse(v!); console.log(`habit ${k}=${v}`); }
  bench(Number(f.seeds ?? 4), Number(f.weeks ?? 120), f.set, Number(f.from ?? 1), f.profile, f.ignore === 'true');
}
