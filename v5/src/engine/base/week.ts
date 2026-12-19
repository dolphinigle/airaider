// engine/base/week.ts: the base's week hooks, called by engine/week in loop.md's order: home work (step 3), Prestige held
// (3b), consumption (4), Morale and Terror (5). Design: base.md ("Work points and output", "Production", "Toggles",
// "Morale: the six needs", "Terror"), prestige.md ("Where Prestige comes from", "Spending, shortfall and Disable").

import { P, terrorTable } from '../params';
import { BASIC_NEEDS, BUILDINGS, DREADS, GOODS, LEAVE_NEEDS, NEED_BUILDING, NEEDS, needName, type LeaveNeed } from '../data';
import type { AccessMode, BuildingState, FlowLine, GoodAccess, GameEvent, GameState, Merc, PrestigeDetail, TilePlan, WorkLine, Wp } from '../types';
import { allUnits, findUnit, round1 } from '../util';
import { injuryFee, injuryLabel, supported, worstInjury } from '../roster';
import { drainMult, needFree, outputMult, useMult } from '../events/read';
import { needsMult } from '../difficulty'; // FT-036 (D-1103 point 971): the setting scales what a basket draws
import { loanedOut } from '../contracts/read';
import { haltsGood } from '../calendar';
import { RATION_GOOD, rationUnlocked } from '../stock';
import {
  activeNodes, activeSlots, applyEff, holderOf, jobsOf, prestigeDimmable, prestigeInUse, prestigeShare, relicHolders, relicOf, relicsInUse, relicWorks, nodeEffs, workJob,
} from './rules';
import { TRAINING, lessonLines } from './training';
import { PIT } from '../roster';
import { buildingWp, outputToggles, servicePoints, staffOf, staffTerror, toggleLevel, toggleShown, toggleUnits, toggleWork, wpCtx } from './wp';
import { unlockedGoods } from './tiles';
import { claimRungs, manpowerAt, rungsPaid, rungsReached } from './ladder';
import { uniqueBonus } from './bonus';
import { CONTROL_ROOMS, mpText, weekControlShare } from './manpower';
import { moodletMorale } from '../relations/moodlets';
import { GATE, LIFT_NODE, NEED_OF, OWN_NODE, PRISON, WORK_ORDER, goodValue, inputUnits, isDread, itemDrawShare, itemPoints, rationDraw, isPrestigeBuilding, isProduction, needItems, startItems, treeOf, unitWork, type NeedItem, type NodeDef } from './tree';
export { needItems, startItems };

const EPS = 1e-9;
const add = (m: Record<string, number>, k: string, n: number): void => { m[k] = (m[k] ?? 0) + n; };
/** Last week's flows; `drawn` is the part of `used` that recipes and toggles took (not the needs), for the shortage warning. */
const flow = (s: GameState, g: string, key: 'made' | 'used' | 'drawn', n: number): void => {
  const f = (s.base.flows[g] ??= { made: 0, used: 0 });
  if (key === 'drawn') { f.drawn = (f.drawn ?? 0) + n; f.used += n; } else f[key] += n;
};
/** D-1103 point 1232: what was asked of a good this week, a short good's cut undone (Auto tiles reads it, tiles.ts autoPaint). */
const want = (s: GameState, g: string, n: number): void => { const f = (s.base.flows[g] ??= { made: 0, used: 0 }); f.wanted = (f.wanted ?? 0) + n; };
/** D-0740: a line of the week's flows beside `flow` (amount + made, − used; 0 with `short`), merged with a line of the same words. */
const flowLine = (s: GameState, good: string, amount: number, who: string, how: string, short?: string): void => {
  const ls = (s.base.flowLines ??= []), x = ls.find(l => l.good === good && l.who === who && l.how === how && Math.sign(l.amount) === Math.sign(amount));
  if (x) { x.amount += amount; if (short) x.short = short; } else ls.push({ good, amount, who, how, ...(short ? { short } : {}) } satisfies FlowLine);
};
const plural = (n: number, w: string): string => `${n} ${w}${n === 1 || w.endsWith('s') ? '' : 's'}`;

export { unlockedGoods };
// ------------------------------------------------------------ step 3: home work

/**
 * Step 3: home work (D-0302, D-0320). Each built building, production first (never by grid position, D-0317):
 * output = Σ[W × (1 + worker mods)] × (1 + building mods) × efficiency; a no-Job building outputs E alone (D-0300).
 * Toggles run only if the stock covers their input (D-0308); production makes ticked goods lowest stock first (D-0300);
 * each Patient heals one injury a week for its fee (D-0671). Sets base.flows (made) and base.output. `away`: the squad (slots idle, D-0320).
 */
export function runHomeWork(s: GameState, away0: string[], ev: GameEvent[], upkeep?: Record<string, number>): WorkLine[] {
  const away = [...away0, ...loanedOut(s).filter(u => !away0.includes(u))]; // D-0405: the mercs on a Merc loan are away too (their Job slots idle)
  const ctx = wpCtx(s, away0), gone = ctx.gone, lines: WorkLine[] = []; // ctx.taught: a taught student's home Job idles this week (D-0405)
  s.base.lastFlows = s.base.flows; // point 1232: Auto plans from the last whole week's use, which this clears
  s.base.flows = {};
  s.base.flowLines = [];
  s.base.output = {};
  s.base.wp = {};
  s.base.made = {};
  s.base.starved = {};
  s.base.control = 0; // D-1063: the Control the Thrall masters give this week (setMorale's share)
  // D-0993: the battle items packed this week draw their upkeep first, from the stock the week's consumption draws on (Claude's
  // reading: the week the quest is sent); the pick was checked against the stock, so it is short only if the stock fell since
  for (const [g, n] of Object.entries(upkeep ?? {})) {
    const x = Math.min(n, s.stock[g] ?? 0);
    s.stock[g] = (s.stock[g] ?? 0) - x; flow(s, g, 'used', x); want(s, g, n);
    flowLine(s, g, -x, P.items.building, 'battle items for the quest');
  }
  for (const name of WORK_ORDER) {
    const b = s.base.buildings[name];
    if (!b) continue;
    const act = activeNodes(s, b), jobs = jobsOf(name);
    const st = staffOf(s, b, ctx, act), { present, powers, raw } = st, wi = jobs.findIndex(j => j.kind === 'worker');
    // toggles (D-1023, D-1024): each draws goods worth its step's net x the base work it is charged on, only when the stock covers it,
    // and adds the Effectiveness its step shows; D-0800: charged on the work they add to (toggleWork: a production building's work its
    // tiles take, another's its workers' work; D-1026: the War Room's squad's base WP, the Contracts Office's side income)
    let run = 0, charged = 0;
    const ne = nodeEffs(s, b);
    if (b.eff > 0 && outputToggles(s, b, act).length) charged = toggleWork(s, name, { ctx, act, staff: st });
    if (charged > 0) {
      for (const t of outputToggles(s, b, act)) {
        const level = toggleLevel(b, t, act);
        const good = t.consumes!.find(g => (s.stock[g] ?? 0) + EPS >= toggleUnits(g, charged, level));
        if (!good) {
          ev.push({ t: 'shortage', good: t.consumes!.join('/'), text: `${name}: ${t.label} did not run (not enough ${t.consumes!.join(' or ')}).` });
          for (const g of t.consumes!) flowLine(s, g, 0, name, `${t.label} switched on`, `${t.label} did not run: not enough ${t.consumes!.join(' or ')}`);
          continue;
        }
        const units = toggleUnits(good, charged, level);
        s.stock[good] = (s.stock[good] ?? 0) - units;
        flow(s, good, 'drawn', units);
        flowLine(s, good, -units, name, `${t.label} switched on`);
        run += (ne[t.id] ?? 1) * toggleShown(level); // D-0292: a toggle adds its mod at its node's efficiency
      }
    }
    const w = buildingWp(s, name, { ctx, act, staff: st, run }), out = w.wp; // D-0492: the one function for the building's work points
    if (CONTROL_ROOMS.includes(name)) s.base.control += P.captives.controlPerWp * out; // D-1063, D-1103 point 1786: every Control building's Thrall masters' work (home mercs only) at its Effectiveness
    s.base.wp[name] = { ...w, ...(charged ? { toggleWork: charged } : {}), each: present.map((_, i) => (raw > 0 ? (out * powers[i]!) / raw : 0)) }; // point 1251: each worker's own work (the Inn's and the Captive Market's tickets)
    s.base.output[name] = out;
    // D-0549: the tile plan buildingWp ran (D-0406's Output event is in its units, never in the work output) is the week's making
    const { made, starved } = isProduction(name) && w.tiles ? applyTiles(s, b, w.tiles) : { made: {}, starved: {} };
    if (Object.keys(made).length) s.base.made[name] = made; // D-0453: the boosts' payback reads last week's making per building
    if (Object.keys(starved).length) s.base.starved[name] = starved; // ... and the goods it skipped for short inputs, with those inputs
    present.forEach((m, i) => {
      const share = raw > 0 ? powers[i]! / raw : 0;
      const js = workJob(s, name, jobs[wi]!, m).skill; // D-1094 point 32: a Trainer's, the skill it teaches
      lines.push({ unit: m.id, building: name, job: jobs[wi]!.name, wp: out * share, made: Object.fromEntries(Object.entries(made).map(([g, n]) => [g, n * share])), ...(js && js !== jobs[wi]!.skill ? { skill: js } : {}) });
    });
    if (name === TRAINING || name === PIT) lines.push(...lessonLines(s, name, present, powers, out, away)); // D-1096 point 40: each lesson's trainee gets its Trainer's share of the output
    jobs.forEach((j, k) => {
      if (j.kind === 'worker') return;
      const units = b.jobs[k]!.workers.slice(0, activeSlots(act, k, b.name)).filter(id => !gone.has(id));
      // D-0671: each Patient heals one injury a week for its fee; the Doctor's work serves Medicine and has no part in it
      if (j.kind === 'patient') for (const id of units) lines.push(heal(s, b, id, ev));
    });
  }
  return lines;
}

/**
 * D-0549: make what the week's tile plan says (tiles.ts planTiles, run against this stock by buildingWp): each tile's units in, its
 * recipe's inputs out (inputUnits of each a unit made, data/balance.json); the boosts are in the plan's units. `starved`: each good a tile skipped for short
 * inputs, with the inputs short. On Auto, the planner's paint stays on the tiles.
 */
function applyTiles(s: GameState, b: BuildingState, plan: TilePlan): { made: Record<string, number>; starved: Record<string, string[]> } {
  const made: Record<string, number> = {}, starved: Record<string, string[]> = {};
  if (plan.auto) b.tiles = plan.tiles.map(r => r.key); // the Auto planner's paint stays on the tiles (Manual picks up from it)
  const tiles: Record<string, number> = {}, hands: Record<string, Set<string>> = {};
  // D-1103 point 1571: a good Auto passed over for an input out of stock is starved for it, as a painted tile skipped for inputs is
  for (const [g, needs] of Object.entries(plan.wanted ?? {})) {
    if (starved[g]) continue;
    starved[g] = needs;
    for (const x of needs) flowLine(s, x, 0, b.name, `used to make ${g}`, `${g} not made: not enough ${needs.join(' or ')}`);
  }
  for (const r of plan.tiles) {
    if (!r.good) continue;
    if (r.state === 'skip' && r.why === 'input' && !starved[r.good]) {
      starved[r.good] = r.needs ?? [];
      for (const x of r.needs ?? []) flowLine(s, x, 0, b.name, `used to make ${r.good}`, `${r.good} not made: not enough ${(r.needs ?? []).join(' or ')}`);
    }
    if (r.units <= EPS) continue;
    for (const x of r.recipe) { const used = r.units * inputUnits(r.good, r.recipe, x); s.stock[x] = (s.stock[x] ?? 0) - used; flow(s, x, 'drawn', used); flowLine(s, x, -used, b.name, `used to make ${r.good}`); }
    s.stock[r.good] = (s.stock[r.good] ?? 0) + r.units;
    flow(s, r.good, 'made', r.units);
    add(made, r.good, r.units);
    add(tiles, r.good, 1);
    for (const w of r.workers) (hands[r.good] ??= new Set()).add(w);
  }
  // D-0740: one line a good made here: "3 Farmers on 4 wheat tiles"
  const job = jobsOf(b.name).find(j => j.kind === 'worker')?.name;
  for (const [g, n] of Object.entries(made)) {
    const k = hands[g]?.size ?? 0;
    flowLine(s, g, n, b.name, `${k && job ? `${plural(k, job)} on ` : ''}${plural(tiles[g]!, `${g} tile`)}`);
  }
  for (const g of Object.keys(s.stock)) if (Math.abs(s.stock[g]!) < EPS) s.stock[g] = 0;
  return { made, starved };
}

/** D-1112: the next bed heal's fee, its worst injury's (injuryFee by its star; 0 with none); the one function the engine, both UIs and
 *  the auto-player read. */
export const healFee = (m: Merc): number => { const i = worstInjury(m); return i ? injuryFee(i.star) : 0; };
/** D-0662: the fee line both UIs show beside an injured merc ("treatment 39 gold", "treatment 39 gold: can't pay"); null with no injury. */
export const healFeeText = (s: GameState, m: Merc): string | null =>
  m.injuries.length ? `treatment ${healFee(m)} gold${s.gold < healFee(m) ? ": can't pay" : ''}` : null;

/**
 * D-0671 (the designer: "i think it should heal one injury per week as long as the injury fee is paid. like in darkest dungeon"): a
 * Patient heals its worst injury whole each week the company pays its fee (healFee; D-1112: the highest star first); no work is counted toward an injury and
 * no Doctor is needed (the Doctor serves the Medicine need, as a server does its need building). Short of the gold the injury stays, the merc keeps the bed,
 * and it heals the first week the fee is paid (D-0670). A merc with no injury left leaves the bed. The line carries the fee paid or the gold short.
 */
function heal(s: GameState, b: BuildingState, id: string, ev: GameEvent[]): WorkLine {
  const m = findUnit(s, id); // the designer 2026-12-17 ("is infirmary bugged for thralls?"): a thrall Patient too (point 1124), was the mercs alone: it lay in its bed unhealed
  const line: WorkLine = { unit: id, building: b.name, job: 'Patient', wp: 0, made: {}, note: 'patient' };
  const inj = m && worstInjury(m);
  if (m && inj) {
    const fee = healFee(m), label = injuryLabel(inj);
    if (s.gold < fee) {
      line.short = fee - s.gold;
      ev.push({ t: 'injury', unit: m.id, injury: label, healed: false, fee, short: fee - s.gold, text: `${m.name}'s ${label} is ready to heal: ${fee - s.gold} gold short (treatment ${fee} gold).` });
    } else {
      s.gold -= fee;
      line.fee = fee;
      m.injuries = m.injuries.filter(i => i !== inj);
      ev.push({ t: 'injury', unit: m.id, injury: label, healed: true, fee, text: `${m.name}'s ${label} is healed: treatment ${fee} gold.` });
    }
  }
  if (m && !m.injuries.length) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== id);
  return line;
}

// ------------------------------------------------------------ step 3b: Prestige held

/**
 * Next week's work points of each Prestige building if the Jobs stand as they are now and `away` goes on the quest (prestige.md
 * Open details "When Prestige is counted": the projection reads this week's staffing, so moving a worker shows before End
 * week). buildingWp as runHomeWork stores it, without its side effects: a toggle counts if the stock covers it now.
 */
export function projectedPrestigeWp(s: GameState, away: string[]): Record<string, Wp> {
  const ctx = wpCtx(s, away), out: Record<string, Wp> = {};
  for (const b of Object.values(s.base.buildings)) if (isPrestigeBuilding(b.name)) out[b.name] = buildingWp(s, b.name, { ctx });
  return out;
}

/** Prestige held from the base as it stands and what ran this week (balance.md "Prestige"); no state change. `wps`: the
 * Prestige buildings' work points to count (this week's by default, as runHomeWork stored them; projectedPrestigeWp for next week). */
/** D-1103 point 1826: the Prestige the Gate gives at a tier, in all. */
export const gatePrestige = (tier: number): number => P.prestige.gate[Math.min(P.prestige.gate.length, Math.max(1, tier)) - 1]!;
export function prestigeContributions(s: GameState, wps: Record<string, Wp> = s.base.wp): { sources: Record<string, number>; details: Record<string, PrestigeDetail[]> } {
  const pr = P.prestige, bs = Object.values(s.base.buildings);
  const src: Record<string, number> = {
    ...(pr.perBuilding ? { buildings: bs.length * pr.perBuilding } : {}), // D-0363: no blanket Prestige for a standing building (perBuilding 0); a tuning run may set it back
    // D-0606: no source for the upgrades owned (the blanket Prestige an upgrade is removed)
    // D-1103 point 1260 (the designer: "yes remove it wtf."): no Prestige for a held relic (was its star, P25; off the balance paper)
  };
  const details: Record<string, PrestigeDetail[]> = {
    ...(pr.perBuilding ? { buildings: bs.map(b => ({ id: b.name, name: b.name, amount: pr.perBuilding })) } : {}),
  };
  for (const b of bs) {
    if (!isPrestigeBuilding(b.name)) continue;
    if (b.name === GATE) { // D-1103 point 1826: its tier's fixed Prestige, staffed by nobody
      src[GATE] = gatePrestige(b.tier);
      details[GATE] = [{ id: 'gate', name: 'The Gate itself', amount: src[GATE]! }];
      continue;
    }
    const w = wps[b.name], out = w?.wp ?? 0;
    if (out <= 0) continue; // nobody working (D-0666: no Prestige unstaffed), dimmed to 0%, or not run yet
    const work = pr.buildingPerW * out; // D-0665, D-0666: each point of work counts the same, whatever the places; no flat part a tier
    // D-1103 point 1189: the unique bonus is Effectiveness (in the work already); its part of the work shown apart
    const u = uniqueBonus(s, b.name), E = b.eff > 0 && w!.eff > 0 ? w!.eff / b.eff : 1, bonus = u ? work * u.eff / E : 0;
    src[b.name] = work;
    details[b.name] = [
      { id: 'work', name: `${jobsOf(b.name)[0]!.name} work`, amount: work - bonus },
      ...(u ? [{ id: 'bonus', name: `Unique bonus: +${Math.round(u.eff * 1000) / 10}% Effectiveness from ${u.words} (${u.now})`, amount: bonus }] : []),
    ];
  }
  return { sources: src, details };
}

export function prestigeSources(s: GameState, wps: Record<string, Wp> = s.base.wp): Record<string, number> {
  return prestigeContributions(s, wps).sources;
}

/**
 * Step 3b (prestige.md Open details "When Prestige is counted"): held is recomputed from what ran this week, never accumulated
 * (D-0292); then each entry's efficiency from the shortfall, newest first, and each building's.
 */
export function recountPrestige(s: GameState, ev: GameEvent[], week = false): void {
  const { sources: src, details } = prestigeContributions(s);
  s.base.prestige.sourceDetails = details;
  s.base.prestige.sources = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, round1(v)]));
  const before = s.base.prestige.held;
  s.base.prestige.held = Math.floor(Object.values(src).reduce((a, b) => a + b, 0) + EPS);
  // D-1076, D-1103 point 609: the capacity with everyone home, which the manpower limit follows (a quest week does not cut it)
  s.base.prestige.homeHeld = Math.max(s.base.prestige.held, Math.floor(Object.values(prestigeSources(s, projectedPrestigeWp(s, []))).reduce((a, b) => a + b, 0) + EPS));
  claimRungs(s, ev); // D-0367: the Prestige ladder pays every rung held now reaches
  if (week) graceWeek(s); // D-1103 point 612: the week's one read of the grace pool, before the dims
  applyEff(s);
  const inUse = prestigeInUse(s), on = !!s.base.prestige.grace?.on;
  const share = Math.round(prestigeShare(s) * 100); // point 1291: a shortfall's cost, named on the report
  if (ev.length || before !== s.base.prestige.held) ev.push({ t: 'prestige', held: s.base.prestige.held, inUse, text: `Prestige held ${s.base.prestige.held} (in use ${inUse}${inUse > s.base.prestige.held ? `, ${inUse - s.base.prestige.held} short: ${on ? 'on grace, no Morale or Terror lost' : `Morale and Terror at ${share}%`}` : ''}).` });
  const g = week ? graceLine(s) : null;
  if (g) ev.push({ t: 'prestige', held: s.base.prestige.held, inUse, grace: s.base.prestige.grace?.left ?? 0, text: `${g}.` });
}

// ------------------------------------------------------------ D-1103 point 612: the Prestige grace pool

/** Is the company Prestige-short now (D-1103 point 612)? `dims`: Prestige in use over held (the newest entries would dim); `falls`:
 *  the manpower limit the held would leave (held under a paid manpower rung, D-1076), null when it holds. Grace aside. */
export function graceShort(s: GameState): { dims: boolean; falls: number | null } {
  const p = s.base.prestige, reach = manpowerAt(rungsReached(s), s);
  return { dims: prestigeDimmable(s) > p.held + EPS, falls: reach < manpowerAt(rungsPaid(s), s) - EPS ? reach : null };
}

/**
 * D-1103 point 612 (the designer's rule): the week's one read of the grace pool, called by the week's recount only (resolveWeek, and
 * projectHome on its copy, so a preview shows the spend and the real pool never moves). Once a week (`grace.week`): on a week number
 * that is a multiple of P.prestige.grace.refillWeeks the pool gets a week back (capped); then a short week (graceShort) spends one,
 * and until the next week's recount nothing dims (applyEff) and no manpower falls (rungsHeld). An empty pool: the week works as before.
 */
function graceWeek(s: GameState): void {
  const G = P.prestige.grace, g = (s.base.prestige.grace ??= { left: G.weeks, week: 0, on: false });
  if (g.week === s.week) return;
  g.week = s.week;
  if (s.week % G.refillWeeks === 0) g.left = Math.min(G.weeks, g.left + 1);
  const sh = graceShort(s);
  g.on = (sh.dims || sh.falls != null) && g.left > 0;
  if (g.on) g.left--;
}

/** The pool for both UIs' Prestige readouts: "grace 3/3". */
export function graceView(s: GameState): { left: number; weeks: number; on: boolean; text: string } {
  const G = P.prestige.grace, g = s.base.prestige.grace, left = g?.left ?? G.weeks;
  return { left, weeks: G.weeks, on: !!g?.on, text: `grace ${left}/${G.weeks}` };
}

/** A week's grace line once its recount read the pool (the report; the End week preview on projectHome's copy); null when not short.
 *  "Prestige short: grace 2 of 3 weeks left (nothing dims, the manpower limit holds this week)". */
export function graceLine(s: GameState): string | null {
  const G = P.prestige.grace, v = graceView(s);
  if (v.on) return `Prestige short: grace ${v.left} of ${G.weeks} weeks left (no Morale or Terror lost, the manpower limit holds this week)`;
  const sh = graceShort(s);
  if (!sh.dims && sh.falls == null) return null;
  const what = [sh.dims ? `Morale and Terror fall to ${Math.round(prestigeShare(s) * 100)}%` : '', sh.falls != null ? `the manpower limit falls to ${mpText(sh.falls)}` : ''].filter(Boolean).join(' and ');
  return `Prestige short: no grace left (0 of ${G.weeks}; one week back every ${G.refillWeeks} weeks): ${what}`;
}

/**
 * Before home work (prestige.md Open details "When Prestige is counted", Claude's reading, E-0039 r5): a shortfall dims the
 * week it is counted; if this week's staffing (the projection End week showed) holds more, the dims lift before the work, so
 * a worker back home restores the base at once (playtest 4: one week away dimmed two weeks). Held itself is still the recount's.
 */
export function liftDims(s: GameState, away: string[]): void {
  const held = s.base.prestige.held;
  if (prestigeDimmable(s) <= held) return; // point 1037: only the entries that can dim
  const proj = Math.floor(Object.values(prestigeSources(s, projectedPrestigeWp(s, away))).reduce((a, b) => a + b, 0) + EPS);
  if (proj <= held) return;
  s.base.prestige.held = proj;
  applyEff(s);
  s.base.prestige.held = held;
}

// ------------------------------------------------------------ step 4: consumption (needs and dreads)

/**
 * Is a need's (dread's) core building serving this week? Built and lit (D-0495, the designer's D-0490 and D-0492: a Morale building
 * keeps its base value unstaffed; it stands for its need as soon as it is built, the goods consumed give the Morale, and a worker
 * only adds its service points, `servicePerWp` × its output; before D-0495 a Job staffed by someone home was also required, D-0300).
 */
export function needServing(s: GameState, need: string): boolean {
  const name = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!;
  const b = s.base.buildings[name];
  return !!b && b.eff > 0; // D-1063: the thralls' three need buildings have no worker Job either: built and lit, they serve
}
/** The items a need's building serves now: tier-1 with Build, later ones bought, active and switched on (base.md). `allOn`: D-0406's Need Met Free, every owned item counts whatever its toggle says. */
export function servedItems(s: GameState, need: string, allOn = false): ReturnType<typeof needItems> {
  const name = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!;
  const b = s.base.buildings[name];
  if (!b) return [];
  const act = activeNodes(s, b);
  return needItems(need).filter(i => !i.node || (act[i.node] && (allOn || b.toggles[i.node] !== false)));
}
/** D-0929, D-0931: the highest tier a need's goods may be raised to (its bought, lit portions node), 1 with none. */
export function levelCap(s: GameState, need: string): number {
  const b = s.base.buildings[NEED_BUILDING[need as keyof typeof NEED_BUILDING]];
  if (!b) return 1;
  const act = activeNodes(s, b);
  for (let t = 4; t >= 2; t--) if (act[LIFT_NODE(t)]) return t;
  return 1;
}
/** D-0931: a good's spending level in a need: its item's own tier, raised as the player set it (Needs screen), never past the cap. */
export function goodLevel(s: GameState, need: string, good: string, own: number, cap?: number): number {
  const set = s.base.levels?.[`${need}|${good}`];
  if (set == null || set <= own) return own; // the usual case: no read of the building
  return Math.max(own, Math.min(set, cap ?? levelCap(s, need)));
}
/** The good a unit draws for an item: the first of its goods it has access to and that the stock holds, else the first it has
 *  access to (an empty one: in a Food or Drink basket shareOut takes it out while the need has a good in stock, D-0531, else
 *  it stays and counts for nothing this week); null if it has access to none. */
const itemGood = (s: GameState, u: Merc, goods: string[]): string | null => {
  const ok = goods.filter(g => hasAccess(s, u.id, g));
  return ok.find(g => (s.stock[g] ?? 0) > EPS) ?? ok[0] ?? null;
};

const isBasic = (need: string): boolean => (BASIC_NEEDS as readonly string[]).includes(need);
/** D-0450: a good a ration consumes: not a durable (Woodenware, Pottery, Glassware and tools are drawn at P.base.durableRate and never count toward fed). */
export const isConsumed = (good: string): boolean => !P.base.durableGoods.includes(good);
/**
 * D-0450, D-0451 (Claude's reading): the items whose goods a need's access tab lists: its core building's served items once it
 * is built. Before that, Food, Drink and Hygiene list their tier-1 rations.
 */
export function rationItems(s: GameState, need: string): NeedItem[] {
  if (s.base.buildings[NEED_BUILDING[need as keyof typeof NEED_BUILDING]]) return servedItems(s, need);
  return isBasic(need) && rationUnlocked(s, need) ? startItems(need) : [];
}
/**
 * D-0450: why a merc's good cannot be switched off (null: it can): it is the last consumed good the merc has ticked among one of
 * the five basic needs' tab goods (rationItems), or that need's ration good with every other tab good unticked. "Ticked" reads the
 * raw untick list, as hasAccess's floor does, so the two agree: a good another need's floor keeps on does not free this one, and
 * every untick listed changes what the merc draws (a good the floor keeps on is always locked). Entertainment may be fully off;
 * thralls' dreads have no floor.
 */
export function accessLock(s: GameState, unit: string, good: string): string | null {
  const m = s.roster.mercs.find(x => x.id === unit);
  if (!m || !hasAccess(s, unit, good)) return null;
  const off = s.base.noAccess[unit] ?? [];
  for (const need of BASIC_NEEDS) {
    if (!rationUnlocked(s, need)) continue;
    const goods = rationGoods(s, need);
    if ((goods.includes(good) || RATION_GOOD[need] === good) && !goods.some(g => g !== good && !off.includes(g))) return `${good} is ${m.name}'s last ${need} good: a basic need stays on`;
  }
  return null;
}
/** A basic need's consumed tab goods (rationItems less the durables). */
const rationGoods = (s: GameState, need: string): string[] => [...new Set(rationItems(s, need).flatMap(i => i.goods))].filter(isConsumed);
/**
 * Does a unit have a good on? (its access tick, D-0300) D-0450's floor, held where the goods are drawn and shown, not only at the
 * checkbox: a merc whose ticked goods of a basic need all left the tab (a building toggle, a Disable, a node gone dark) keeps
 * that need's ration good on (RATION_GOOD, the tier-1 good, always served), whatever its old untick says.
 */
export function hasAccess(s: GameState, unit: string, good: string): boolean {
  const off = s.base.noAccess[unit] ?? [];
  if (!off.includes(good)) return true;
  if (!s.roster.mercs.some(m => m.id === unit)) return false;
  return BASIC_NEEDS.some(need => RATION_GOOD[need] === good && rationUnlocked(s, need) && !rationGoods(s, need).some(g => !off.includes(g)));
}

/** D-1189: a good's who-draws-it key: the mercs' and the thralls' ticks are separate (the same good can be in both sides' tabs). */
const accessKey = (thrall: boolean, good: string): string => `${thrall ? 'thralls' : 'mercs'}|${good}`;
/** D-1189 (D-1103 point 773): a good's mode for one side: Everyone (every unit draws it, new recruits too), Nobody (no unit, D-0450's
 *  floor aside; new recruits none) or Custom (the per-unit ticks; `recruits`: what a unit joining later gets). Absent: Everyone. */
export function goodAccess(s: GameState, thrall: boolean, good: string): GoodAccess {
  return s.base.goodAccess?.[accessKey(thrall, good)] ?? { mode: 'everyone', recruits: true };
}
export function setGoodAccess(s: GameState, thrall: boolean, good: string, a: GoodAccess): void {
  const all = (s.base.goodAccess ??= {}), k = accessKey(thrall, good);
  if (a.mode === 'everyone') delete all[k]; else all[k] = a;
  if (!Object.keys(all).length) delete s.base.goodAccess;
}
/** D-1189: what a need's tab shows for a good: its mode, the new-recruit default, how many of the side draw it and, under Nobody,
 *  the units D-0450's floor keeps on (their last good of a basic need) with the reason in words. */
export interface AccessView { mode: AccessMode; recruits: boolean; on: number; total: number; kept: { unit: string; name: string; why: string }[] }
export function accessView(s: GameState, need: string, good: string): AccessView {
  const thrall = isDread(need), units = thrall ? s.roster.thralls : s.roster.mercs, a = goodAccess(s, thrall, good);
  const on = units.filter(m => hasAccess(s, m.id, good));
  const kept = a.mode === 'nobody' ? on.map(m => ({ unit: m.id, name: m.name, why: accessLock(s, m.id, good) ?? `${m.name} keeps ${good}: a basic need stays on` })) : [];
  return { mode: a.mode, recruits: a.recruits, on: on.length, total: units.length, kept };
}
/** D-1189: Nobody holds as far as the floor lets it: after a tick elsewhere frees a unit the floor kept on (another good of that basic
 *  need switched on), the Nobody good goes off for it too. Run after each access command, for the side's units. */
export function holdNobody(s: GameState, thrall: boolean): void {
  const prefix = accessKey(thrall, ''), units = thrall ? s.roster.thralls : s.roster.mercs;
  for (const [k, a] of Object.entries(s.base.goodAccess ?? {})) {
    if (!k.startsWith(prefix) || a.mode !== 'nobody') continue;
    const good = k.slice(prefix.length);
    for (const m of units) {
      const off = s.base.noAccess[m.id] ?? [];
      if (!off.includes(good) && !accessLock(s, m.id, good)) s.base.noAccess[m.id] = [...off, good];
    }
  }
}
/** D-1189: a unit that joins (hire, a thrall made, a conversion) gets each good its side has set to Nobody, or to Custom with new
 *  recruits off, switched off, one at a time within D-0450's floor (a basic need's last good stays on). */
export function joinAccess(s: GameState, unit: string, thrall: boolean): void {
  const prefix = accessKey(thrall, '');
  for (const [k, a] of Object.entries(s.base.goodAccess ?? {})) {
    if (!k.startsWith(prefix) || a.recruits) continue;
    const good = k.slice(prefix.length), off = s.base.noAccess[unit] ?? [];
    if (off.includes(good) || accessLock(s, unit, good)) continue;
    s.base.noAccess[unit] = [...off, good];
  }
}

// ration: a basic need drawn with no Morale (its building not serving: D-0451); eff: the item's node efficiency (D-0292)
interface Basket { unit: Merc; need: string; items: { tier: number; own: number; good: string | null; cover: number; eff: number; label: string; use?: number }[]; mult: number; free?: boolean; ration?: boolean } // item use: point 1541, an event's factor on its draw

/**
 * Each unit's baskets this week (D-0927: every item draws its own tier's X; was the split basket, D-0302); every item's cover starts whole (consumeNeeds shares a short
 * good out). A merc's unlocked basic need whose building is not serving still draws its ration, the tier-1 good whatever the
 * access ticks (the floor keeps it on, D-0450), and gives no Morale; Entertainment only through its building. D-0903: a thrall
 * draws its three needs' tier-1 goods (D-1064: Food's vegetables and water, Discipline's wood and flax, Wellbeing's herbs and rags after the Captive Yard)
 * the same way: through the building's tier-1 items when it serves, else as a ration with no Terror. An unmet thrall
 * need only lowers Terror: thralls never leave (D-1064 point 5; hunger.ts counts mercs only).
 */
function baskets(s: GameState, serving: (s: GameState, need: string) => boolean = needServing): Basket[] {
  const out: Basket[] = [];
  for (const u of allUnits(s)) {
    for (const need of u.thrall ? DREADS : NEEDS) {
      if (!rationUnlocked(s, need)) continue;
      const nb = s.base.buildings[NEED_BUILDING[need]];
      // D-0406 Need Met Free: the built need is met this week with every owned item ON and nothing drawn from the stock
      const free = needFree(s, need) && !!nb && nb.eff > 0; // D-1126 (point 478): the thralls' three needs have their met-free events too (their keys are their own)
      const served = free || serving(s, need);
      if (!served && !u.thrall && !isBasic(need)) continue; // D-0903: a thrall's dreads draw their tier-1 basics as a ration too
      const items: Basket['items'] = [];
      if (served) {
        const ne = nodeEffs(s, nb!);
        for (const i of servedItems(s, need, free)) {
          const eff = i.node ? (ne[i.node] ?? 1) : 1;
          if (!i.goods.length) { items.push({ tier: i.tier, own: i.tier, good: null, cover: 1, eff, label: i.label }); continue; } // a room or service (Common Room, Den)
          const g = free ? i.goods[0]! : itemGood(s, u, i.goods);
          // D-1136 (D-1103 points 531, 540): Quarters starts at zero stock with no penalty and its goods are extras: a good the stock lacks is
          // left out of the basket (no shortage named, nothing scored), as the merc's own picks are
          if (g && need === 'Quarters' && !free && !((s.stock[g] ?? 0) > EPS)) continue;
          if (g) items.push({ tier: goodLevel(s, need, g, i.tier), own: i.tier, good: g, cover: 1, eff, label: i.label }); // D-0931: drawn and scored at its spending level
        }
        // D-1103 points 538-540 (D-1136): a merc's own Quarters goods, beside the fixed ones: a tier's picks once that tier's fixed item is
        // bought and lit (its toggle aside), each an item of its tier; optional extras, drawn only while the stock holds the good
        if (need === 'Quarters' && !u.thrall) for (const i of needItems(need).filter((x, k, all) => x.tier >= 2 && x.node && all.findIndex(y => y.tier === x.tier && y.node) === k /* point 982: two fixed items a tier, the first opens the picks */ && (activeNodes(s, nb!)[x.node] ?? 0) > 0 && (activeNodes(s, nb!)[OWN_NODE(x.tier)] ?? 0) > 0)) // point 959: and its own comforts bought
          for (const g of u.quarters?.[i.tier] ?? []) if (hasAccess(s, u.id, g) && (free || (s.stock[g] ?? 0) > EPS))
            items.push({ tier: goodLevel(s, need, g, i.tier), own: i.tier, good: g, cover: 1, eff: ne[i.node!] ?? 1, label: g[0]!.toUpperCase() + g.slice(1) });
      } else for (const i of startItems(need).filter(x => x.goods.length)) items.push({ tier: 1, own: 1, good: i.goods[0]!, cover: 1, eff: 1, label: i.label });
      for (const i of items) { const k = useMult(s, need, i.label, i.good); if (k !== 1) i.use = k; } // D-1103 point 1541: an event on one item's use (list row 9)
      out.push({ unit: u, need, items, mult: drainMult(s, need) * needsMult(s), ...(free ? { free } : {}), ...(served ? {} : { ration: true }) }); // D-0406: Need Drain draws ×2
    }
  }
  return out;
}
/** Units of each good a basket asks for: D-0927, each goods item the unit gets draws its own tier's X WP a week over the good's value
 *  (itemDrawShare, D-0791), whatever else is on, times the basket's multiplier (Need Drain); a thrall's dread items alike. */
/** D-1103 point 1433: the share of its draws a basket takes this week: a thrall's dread basket at the Control share, every other whole. */
const drawShare = (b: Basket, held: number): number => (b.unit.thrall && !b.ration ? held : 1);
function draws(b: Basket): Record<string, number> {
  if (b.free) return {}; // D-0406: met free, nothing drawn
  const out: Record<string, number> = {};
  const thrift = 1 - (b.unit.worn?.thrifty ?? 0); // D-1237: a Thrifty mod, fewer of its own goods drawn (the same items, the same Morale)
  for (const i of b.items) if (i.good) add(out, i.good, thrift * b.mult * (i.use ?? 1) * (b.ration ? rationDraw(i.good, b.need) : itemDrawShare(b.need, i.good, i.tier, i.own))); // D-1045: a ration draws the tier-1 item it stands in for, at the unit's level; an item its spending level's WP
  return out;
}

/** The shortage rule in words for both UIs (shareOut below; E-0043 playtest r8: the screens still said "served to nobody"). */
export const SHORTAGE_RULE = 'a short good is shared out: each unit ticked for it gets the part the stock covers (untick it for some so the rest get their whole share); a Food or Drink good with none in stock is skipped, and the merc is fed by the need\'s other goods';

/**
 * base.md Open details "Shortage" (Claude's reading, E-0043 r8b): a good the stock can't cover for everyone is shared out:
 * each unit draws the part the stock covers, and its item counts for that part. A short item keeps its share of the basket, so a
 * short good never moves its share onto the need's other goods (E-0042: meat short pushed the whole Food basket onto 1.3
 * vegetables, both went to nobody, and Morale fell 11.7 → 4.1). D-0531: in a Food or Drink basket (the leave needs, whose share is
 * the fed measure) an item whose good has none in stock is not eaten: it leaves the basket for the week while a consumed good of the
 * basket is in stock, so the merc's fed share is read on the goods it can eat (it scores nothing, as before; since D-0927 each item
 * draws its own X, so nothing moves onto the other goods); a basket whose consumed goods are all out keeps them (the need is out).
 * The Morale-only needs keep the out item where it is. Returns each good's covered part (1 = enough) and the demand.
 * D-1103 point 1478: a basket's demand is what it will draw: a thrall's dread basket at the week's Control share (`held`, point 1433), so a
 * good the thralls take none of (Control at 0%) is never "not enough", and the Market's week need (weekNeed) agrees with the flag.
 */
function shareOut(s: GameState, bs: Basket[], have: (g: string) => number, held = 1): { cover: Record<string, number>; demand: Record<string, number> } {
  const out = (g: string | null): boolean => !!g && have(g) <= EPS;
  for (const b of bs) {
    if (b.free || !(LEAVE_NEEDS as readonly string[]).includes(b.need) || !b.items.some(i => i.good && isConsumed(i.good) && !out(i.good))) continue;
    b.items = b.items.filter(i => !out(i.good));
  }
  const demand: Record<string, number> = {};
  for (const b of bs) { const k = drawShare(b, held); for (const [g, n] of Object.entries(draws(b))) add(demand, g, n * k); }
  const cover: Record<string, number> = {};
  // point 1478: a good drawn at no share (Control at 0%) covers whole while any is in stock, none when out (its item scores nothing)
  for (const [g, n] of Object.entries(demand)) cover[g] = n > EPS ? Math.min(1, Math.max(0, have(g)) / n) : have(g) > EPS ? 1 : 0;
  for (const b of bs) if (!b.free) for (const i of b.items) if (i.good) i.cover = cover[i.good] ?? 1;
  return { cover, demand };
}

/** Read helper (End week): goods whose stock now is below what this week's need baskets draw, so the player sees a need
 *  about to be shared out thin before the week runs (E-0039 playtest r5: upgrades took the wood and Hygiene went unwarned).
 *  As consumeNeeds: recipes draw first (last week's draw); `need` is the whole draw, `have` what is left for it. */
export function needsShort(s: GameState): { good: string; have: number; need: number; recipes?: number }[] {
  // this week's serving, as needServing: a need building that is up serves with or without a worker (D-0495; E-0351: the warning
  // had still asked for one and understated the draw; D-1063: the thralls' need buildings have no Job)
  const have = (g: string): number => Math.max(0, (s.stock[g] ?? 0) - (s.base.flows[g]?.drawn ?? 0));
  const { cover, demand } = shareOut(s, baskets(s), have, s.roster.thralls.length ? weekControlShare(s) : 1); // point 1478: at the thralls' draw share
  const r1 = (x: number): number => Math.round(x * 10) / 10, r2 = (x: number): number => Math.round(x * 100) / 100;
  return Object.keys(cover).filter(g => cover[g]! < 1 - EPS && demand[g]! > EPS).map(good => {
    const h = have(good), need = demand[good]!, d = r1(h) === r1(need) ? r2 : r1; // "0.9 of 0.9" read as enough (playtest round 6): a second decimal tells them apart
    return { good, have: d(h), need: d(need), ...(s.base.flows[good]?.drawn ? { recipes: r1(s.base.flows[good]!.drawn!) } : {}) };
  });
}

/** D-0426, D-0449: each merc's share of its Food and of its Drink basket consumed this week (consumeNeeds fills it; 1 fed). */
export type FedShares = Record<LeaveNeed, Record<string, number>>;
export const noFed = (): FedShares => ({ Food: {}, Drink: {} });

/**
 * Step 4 (D-0300, D-0302, D-0451): every unit's need (thrall: dread) baskets draw from the one stock: a merc's five basic needs
 * always (as a ration with no Morale while the building is not serving), Entertainment and the dreads only through their
 * staffed core building. A short good is shared out (shareOut). Records each unit's per-need score in unit.needs for the needs
 * served (a ration scores nothing, D-0449 item 3); fills `fed` (D-0426, D-0449); returns every good used this week (recipes,
 * toggles, baskets).
 */
export function consumeNeeds(s: GameState, ev: GameEvent[], fed?: FedShares): Record<string, number> {
  const held = s.roster.thralls.length ? weekControlShare(s) : 1; // D-1103 point 1433: the thralls' draws are at this share (baskets)
  const bs = baskets(s), { cover, demand } = shareOut(s, bs, g => s.stock[g] ?? 0, held); // point 1478: shared out on what each basket draws
  for (const [g, c] of Object.entries(cover)) if (c < 1 - EPS && (demand[g] ?? 0) > EPS) ev.push({ t: 'shortage', good: g, text: `Not enough ${g} for everyone: each gets ${Math.round(c * 100)}% of their share this week.` });
  for (const u of allUnits(s)) { u.needs = {}; u.needParts = {}; if (!u.thrall) u.unmet = Object.keys(P.morale.unmetPenalty); } // a need with no basket is unmet
  if (fed) for (const need of LEAVE_NEEDS) { fed[need] = {}; for (const m of s.roster.mercs) fed[need][m.id] = 0; }
  const lines = new Map<string, { good: string; amount: number; who: string; need: string; units: number; thrall: boolean; cover: number; wear: boolean }>();
  for (const b of bs) {
    for (const [g, n] of Object.entries(draws(b))) {
      // D-1103 point 1433 (the designer: "if thrall terror is reduced because not enough control vs defiance ... their needs should also be
      // reduced proporitonally ... the 25 should be "refunded""): a thrall's dread goods leave the stock at the week's Control share (its
      // Terror is that share of its scores, setMorale); a ration (its upkeep, no Terror) whole; point 1478: the share-out reads the same share
      const k = drawShare(b, held);
      const x = n * (cover[g] ?? 1) * k; s.stock[g] = Math.max(0, (s.stock[g] ?? 0) - x); flow(s, g, 'used', x); want(s, g, n * k);
      // D-0740: the need's line: its building, or the ration drawn while that building is not serving
      const who = b.ration ? 'Ration' : NEED_BUILDING[b.need as keyof typeof NEED_BUILDING], key = `${g}|${who}|${b.need}|${b.unit.thrall ? 't' : 'm'}`;
      const l = lines.get(key) ?? { good: g, amount: 0, who, need: b.need, units: 0, thrall: !!b.unit.thrall, cover: cover[g] ?? 1, wear: !isConsumed(g) };
      l.amount -= x; l.units += 1; lines.set(key, l);
    }
    if (!b.ration) b.unit.needs[b.need] = needScore(s, b);
    if (fed && !b.unit.thrall && (LEAVE_NEEDS as readonly string[]).includes(b.need)) fed[b.need as LeaveNeed][b.unit.id] = fedShare(b);
    if (!b.unit.thrall && isMet(b)) b.unit.unmet = b.unit.unmet!.filter(n => n !== b.need);
  }
  // D-1103 point 1183 (the designer: "merc should comment when they first start getting a new type of need goods, same as thrall for terrors.
  // and should rarely comment on a random need goods they are using"): the goods served the first time (a merc's need goods and a thrall's
  // dread goods apart), and this week's by unit; the first count records without news (a new game's goods are not "new")
  { const first = s.base.tasted === undefined, seen = new Set(s.base.tasted ?? []), now: Record<string, { good: string; need: string }[]> = {};
    s.base.tastes = [];
    for (const b of bs) for (const [g, n] of Object.entries(draws(b))) {
      if (n * (cover[g] ?? 1) <= EPS) continue;
      (now[b.unit.id] ??= []).push({ good: g, need: b.need });
      const k = `${b.unit.thrall ? 't' : 'm'}:${g}`;
      if (!seen.has(k)) { seen.add(k); if (!first) s.base.tastes.push({ good: g, unit: b.unit.id, need: b.need }); }
    }
    s.base.tasted = [...seen].sort(); s.base.servedNow = now; }
  // D-1067: the Morale buildings' staff serve the thralls too: their share as Terror, under its own key (setMorale sums the needs)
  { const svc = Math.round(staffTerror(s) * 100) / 100; if (svc > EPS) for (const t of s.roster.thralls) t.needs.Service = svc; }
  for (const l of lines.values()) {
    const bname = NEED_BUILDING[l.need as keyof typeof NEED_BUILDING], who = plural(l.units, l.thrall ? 'thrall' : 'merc');
    const how = `${needName(l.need)} for ${who}${l.wear ? ' (wears out slowly)' : ''}${l.who === 'Ration' ? (s.base.buildings[bname] ? `: the ${bname} is not serving` : `: no ${bname}`) : ''}${l.thrall && held < 1 - EPS ? ` (at ${Math.round(held * 100)}%: Control short)` : ''}`; // D-1103 point 1433
    flowLine(s, l.good, l.amount, l.who, how, l.cover < 1 - EPS ? `${needName(l.need)} for ${who}: each got ${Math.round(l.cover * 100)}% of their share` : undefined);
  }
  const used: Record<string, number> = {};
  for (const [g, f] of Object.entries(s.base.flows)) if (f.used > 0) used[g] = f.used;
  return used;
}

/**
 * D-0546: did a merc's basket meet its need this week? It gives Morale or the merc got some of its goods (a ration drawn counts, D-0451;
 * met free counts). D-1103 point 497: Food follows the same rule (unmet only when the merc got none of its goods), one rule for all.
 */
function isMet(b: Basket): boolean {
  if ((b.unit.needs[b.need] ?? 0) > EPS) return true;
  return !!b.free || b.items.some(i => i.good && i.cover > EPS);
}

/**
 * D-0426, D-0449 (mercs.md "Food and Drink leave"): the share of its Food (Drink) basket's consumed goods a merc got this week, 0
 * to 1. Each item counts equally (a short item keeps its share; an out one has left the basket, D-0531); a durable (Woodenware, Pottery,
 * Glassware) is not eaten and not counted; a basket met free (D-0406 Feast Day) is whole; a basket with no consumed item is 0.
 */
function fedShare(b: Basket): number {
  if (b.free) return 1;
  const food = b.items.filter(i => i.good && isConsumed(i.good));
  return food.length ? food.reduce((a, i) => a + i.cover, 0) / food.length : 0;
}

/**
 * A unit's score in one need (base.md Open details "Item points", "Morale building output"): each item it gets gives its points,
 * scaled by the building's efficiency; plus a merc need's service points (its staff's work). D-1063: a thrall's need has no service
 * (no worker serves it): its goods alone. Served only if it gets an item, or the need has none yet.
 */
function needScore(s: GameState, b: Basket): number {
  const name = Object.keys(NEED_OF).find(x => NEED_OF[x] === b.need)!, bld = s.base.buildings[name]!;
  if (!b.items.some(i => i.cover > EPS) && servedItems(s, b.need).length) return 0; // nothing reached the unit: not served
  const points = b.items.reduce((a, i) => a + itemPoints(b.need, i.tier, i.own) * i.cover * i.eff, 0) * bld.eff; // a short good counts for its part (shareOut); an item at its node's efficiency (D-0292)
  const service = isDread(b.need) ? 0 : servicePoints(s, name);
  // D-1103 point 1264: each item's part (and the staff's) for the card's mood list, RimWorld's "+3 Hot bath (wood)"; display only
  (b.unit.needParts ??= {})[b.need] = [
    ...b.items.map(i => ({ label: i.label, good: i.good, v: itemPoints(b.need, i.tier, i.own) * i.cover * i.eff * bld.eff })).filter(x => x.v > EPS),
    ...(service > EPS ? [{ label: `${name} staff`, good: null, v: service }] : []),
  ];
  return Math.round((points + service) * 100) / 100;
}

// ------------------------------------------------------------ step 5: Morale and Terror

/** The highest level a Morale (Terror) score supports (P.morale.forLevel, D-0298); at least 1. */
export function moraleLevelFor(morale: number, table: number[] = P.morale.forLevel): number {
  let lv = 1;
  for (let L = 2; L < table.length; L++) if (morale + EPS >= table[L]!) lv = L; else break;
  return lv === table.length - 1 ? P.roster.topLevel : lv; // D-1103 point 1319: the last row supports every level past it
}

/** D-1237: the Morale (a thrall's Terror) the relic a unit holds adds, its Morale mod (worn: x the Reliquary's Effectiveness), once it works. */
export function relicMorale(_s: GameState, u: Merc): number {
  return u.worn?.morale ?? 0;
}

/**
 * Step 5 (D-0291, D-0299, D-0300): Morale (a thrall's Terror) = the sum of its need (dread) scores + its relic (D-1179); mercs add
 * their traits (D-0298) and lose P.morale.unmetPenalty for each basic need this week left unmet (D-0546, consumeNeeds' `unmet`:
 * Food at zero Food Morale, a ration eaten before the Mess Hall serves included, D-0307, D-0456 item 2; Drink, Hygiene, Clothing
 * when the merc got none of their goods), and add their Morale moodlets (D-1123). moraleLevel = the highest level that score supports (it caps every trained skill, D-0298).
 */
export const unmetMorale = (m: Merc): { need: string; v: number }[] =>
  m.thrall ? [] : (m.unmet ?? []).map(need => ({ need, v: -unmetPenaltyOf(need, m.level) }));
/** D-1054: one trait's Morale for a merc at `level`: its old points (D-0298, P.morale.traitMorale) x P.morale.traitShare of the Morale to
 *  reach its next level (the last level's own at the cap), so a gloomy merc lags a level's item and never stops for good. */
export const traitPointOf = (name: string, level: number): number => {
  const f = P.morale.forLevel, need = f[Math.min(level + 1, f.length - 1)] ?? 0;
  return Math.round((P.morale.traitMorale[name] ?? 0) * P.morale.traitShare * need * 100) / 100;
};
/** A merc's traits' Morale (D-0298, D-1054). */
export const traitMoraleOf = (m: { traits: { name: string }[]; level: number }): number => m.traits.reduce((a, t) => a + traitPointOf(t.name, m.level), 0);
/** An unmet basic need's Morale (D-0546: P.morale.unmetPenalty); `level` unused (one fixed size, D-1045). */
export const unmetPenaltyOf = (need: string, _level?: number): number => P.morale.unmetPenalty[need] ?? 0;
export function setMorale(s: GameState, ev: GameEvent[]): void {
  const held = weekControlShare(s); // D-1063: the thralls' Terror at Control / their summed Defiance (at most 1)
  const pr = prestigeShare(s); // D-1103 point 1291: Morale and Terror at the Prestige held / in use while short
  for (const m of allUnits(s)) {
    let v = Object.values(m.needs).reduce((a, b) => a + b, 0) + relicMorale(s, m);
    if (!m.thrall) {
      v += traitMoraleOf(m);
      v += unmetMorale(m).reduce((a, x) => a + x.v, 0);
      v += moodletMorale(m, s.week); // D-1123 (point 444): the Morale moodlets, one more term
    } else { v *= held; v += moodletMorale(m, s.week); } // D-1103 point 1536: a thrall's moodlets (an event's Terror) on top, after the Control share
    if (v > 0) v *= pr;
    m.morale = Math.round(v * 100) / 100;
    const before = m.moraleLevel;
    m.moraleLevel = moraleLevelFor(m.morale, m.thrall ? terrorTable() : P.morale.forLevel); // D-1060: Terror's own table (point 1328: on Morale's scale)
    const lv = supported(m), was = supported(m, before);
    ev.push({ t: 'morale', unit: m.id, morale: m.morale, level: lv, text: `${m.name}: ${m.thrall ? 'Terror' : 'Morale'} ${round1(m.morale)}${m.thrall && held < 1 - EPS ? ` (at ${Math.round(held * 100)}%: Control short of the thralls' Defiance)` : ''}${pr < 1 - EPS ? ` (at ${Math.round(pr * 100)}%: Prestige short of what is in use)` : ''} (supports Lv ${lv}${lv !== was ? `, was ${was}` : ''}).` });
  }
}

