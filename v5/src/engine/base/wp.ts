// engine/base/wp.ts: the work-point model in one place (D-0492, docs/design/wp-model.md): every building's key number is
// WP = Base WP × Effectiveness, returned by buildingWp. runHomeWork stores it (base.output, base.wp), the Prestige sources and the
// Morale service points read it, buildingKey and both UIs show it, so the same figure appears everywhere.

import { T5_NODE } from '../factions/keys';
import { P, terrorScale, workW } from '../params';
import type { BuildingState, GameState, Merc, TilePlan, Wp, WpPart } from '../types';
import { allUnits } from '../util';
import { skillLevel } from '../roster';
import { needName, type SkillName } from '../data';
import { loanedOut } from '../contracts/read';
import { LESSON_BUILDINGS, awayNow, taughtStudents, teachingTrainers } from './training';
import { activeNodes, activeSlots, activeTier, buildingModParts, hasWorkerJob, jobsOf, nodeEffs, sumMods, workJob, workerMods, workerW } from './rules';
import { NEED_OF, TOGGLE_LIFT, goodValue, isDread, hasEff, isHousing, isPrestigeBuilding, isProduction, itemPoints, needItems, treeOf, type NodeDef } from './tree';
import { outputMult } from '../events/read';
import { biomeMult } from '../world/map';
import { autoOn, autoPaint, boostMods, planTiles, type PlanWorker } from './tiles';

const EPS = 1e-9;

/** Who is away or taught this week (loans included): the Jobs they hold idle (D-0320, D-0405). D-1103 point 1472: `taught` holds each
 *  running lesson's trainee and Trainer (their seats idle), `teach` each lesson building's teaching Trainers (its staff). */
export interface WpCtx { gone: Set<string>; taught: Set<string>; teach?: Record<string, string[]> }
/** `away`: the units leaving on the quest. A merc on a loan is away too, and a lesson's units' home Jobs idle. */
export function wpCtx(s: GameState, away: string[] = []): WpCtx {
  const all = [...away, ...loanedOut(s).filter(u => !away.includes(u))];
  return { gone: new Set(all), taught: taughtStudents(s, all), teach: teachingTrainers(s, all) };
}

/** The workers present in a building's worker Job and their power W × (1 + worker mods): the base the workers fill (D-0302). */
export interface Staff { present: Merc[]; powers: number[]; raw: number }
export function staffOf(s: GameState, b: BuildingState, ctx: WpCtx, act = activeNodes(s, b)): Staff {
  const jobs = jobsOf(b.name), wi = jobs.findIndex(j => j.kind === 'worker');
  // present workers in the worker Job (the first `activeSlots` hold the usable slots); D-1103 point 1472: a lesson building's are its
  // teaching Trainers, who keep their own seats (nobody sits in its Trainer Job)
  const lesson = (LESSON_BUILDINGS as readonly string[]).includes(b.name);
  const ids = lesson ? (ctx.teach ?? teachingTrainers(s, [...ctx.gone]))[b.name] ?? [] : wi < 0 ? [] : b.jobs[wi]!.workers.slice(0, activeSlots(act, wi, b.name));
  const present = wi < 0 ? [] : ids.map(id => allUnits(s).find(u => u.id === id)).filter((m): m is Merc => !!m && !ctx.gone.has(m.id) && (lesson || !ctx.taught.has(m.id)));
  const powers = present.map(m => { const j = workJob(s, b.name, jobs[wi]!, m); return workerW(m, j) * (1 + workerMods(m, j, b, s)); }); // a Trainer at its taught skill
  return { present, powers, raw: powers.reduce((a, x) => a + x, 0) };
}

/** The building's output toggles it owns and has switched on (need and dread items are served, not run: base.md). */
export const outputToggles = (s: GameState, b: BuildingState, act: Record<string, number>): NodeDef[] =>
  treeOf(b.name).filter(n => n.kind === 'toggle' && !n.item && act[n.id] && b.toggles[n.id]);

// ------------------------------------------------------------ a toggle's step (D-1023, D-1024)

/** D-1023: the highest step a building's switched-on goods may be raised to: the tier of its bought, lit supplies upgrade (TOGGLE_LIFT); 0 with none (each stays at its own tier). */
export const toggleCap = (act: Record<string, number>): number => (act[TOGGLE_LIFT(4)] ? 4 : act[TOGGLE_LIFT(3)] ? 3 : 0);
/** D-1023: a toggle's step, a tier: its own tier (the lowest), raised as the player set it on its -/+ bar, never past the cap. */
export const toggleLevel = (b: BuildingState, n: Pick<NodeDef, 'id' | 'tier'>, act: Record<string, number>): number =>
  Math.max(n.tier, Math.min(b.toggleLevels?.[n.id] ?? n.tier, toggleCap(act)));
/** D-1023: a step's NET Effectiveness (P.base.toggleNet by the step's tier, 2-4): what the split counts, and the share of the base work its goods are worth. */
export const toggleNet = (level: number): number => P.base.toggleNet[Math.max(0, Math.min(P.base.toggleNet.length - 1, level - 2))]!;
/** D-1024: the Effectiveness a step shows and adds: twice its net (P.base.toggleShown). */
export const toggleShown = (level: number): number => P.base.toggleShown * toggleNet(level);
/** D-1024, D-0800: the units of `good` one switched-on output toggle at step `level` draws a week: goods worth its net × the building's
 *  base work `work` (toggleWork; never × its Effectiveness or efficiency), at the good's value. The week, the projection and the auto-player read it. */
export const toggleUnits = (good: string, work: number, level: number): number => (toggleNet(level) * work) / goodValue(good);
/** D-1024: what a step's goods are worth, in words: "25% of its work before effectiveness" (the building's base WP; the screens never say "WP"). */
export const toggleCostText = (level: number): string => `${Math.round(toggleNet(level) * 100)}% of its work before effectiveness`;
/** D-1024: a step in words for both UIs: "+50% effectiveness, costs water worth 25% of its work before effectiveness". */
export const toggleText = (n: Pick<NodeDef, 'consumes'>, level: number): string =>
  `+${Math.round(toggleShown(level) * 100)}% effectiveness, costs ${(n.consumes ?? []).join(' or ') || 'goods'} worth ${toggleCostText(level)}`;

/** The toggles that would run if the week started now on `work` (no side effects; runHomeWork draws the stock one by one instead): their shown Effectiveness summed, each at its node's efficiency. */
function projectedRun(s: GameState, b: BuildingState, act: Record<string, number>, work: number): number {
  if (work <= 0) return 0;
  const ne = nodeEffs(s, b);
  return outputToggles(s, b, act)
    .filter(t => t.consumes!.some(g => (s.stock[g] ?? 0) + EPS >= toggleUnits(g, work, toggleLevel(b, t, act))))
    .reduce((a, t) => a + (ne[t.id] ?? 1) * toggleShown(toggleLevel(b, t, act)), 0);
}

/** The factor on a production building's goods (never on its work output): the week's Output event (D-0406) x the base's biome on
 *  the five gatherers (D-1125, world/map.ts biomeMult). The tile plan, the week's tiles and the Building card's tiles read it. */
export const goodsMult = (s: GameState, name: string): number => outputMult(s, name) * biomeMult(s, name);

/** D-0549: a production building's tile plan at Effectiveness E (with the week's Prestige efficiency, Output event, biome and boosts). */
function tilePlan(s: GameState, b: BuildingState, st: Staff, E: number): TilePlan {
  const workers = planWorkers(st, b.name), scale = b.eff * goodsMult(s, b.name), eff = E * scale, auto = autoOn(s, b);
  const boost = Object.fromEntries(Object.entries(boostMods(s, b)).map(([g, v]) => [g, v * scale]));
  const ap = auto ? autoPaint(s, b, { workers, eff, boost }) : null, plan = planTiles(s, b, { goods: ap ? ap.tiles : b.tiles, workers, eff, boost, auto }); // D-0549: Auto paints, then the same plan
  return ap && Object.keys(ap.wanted).length ? { ...plan, wanted: ap.wanted } : plan; // D-1103 point 1571: what Auto passed over for a short input
}

/**
 * D-0800 (E-0352 point 6), D-1024: the base work W a building's output toggles are charged on, so a toggle adds its shown share of the
 * work it is paid on and returns P.base.toggleShown for its input at any tile count: a production building's the work its tiles take
 * (its tile plan with no toggle running), any other building's the workers' work (a Prestige building's included). D-1103 point 1014: only
 * buildings with workers have toggles (the War Room's and the Contracts Office's are gone, with their own W; the Broker's Hall's Handlers have theirs again, point 1823).
 */
export function toggleWork(s: GameState, name: string, o: Pick<WpOpts, 'ctx' | 'act' | 'staff'> = {}): number {
  const b = s.base.buildings[name];
  if (!b) return 0;
  const act = o.act ?? activeNodes(s, b);
  const st = o.staff ?? staffOf(s, b, o.ctx ?? wpCtx(s), act);
  // D-1103 point 1428 (the designer: "training pit leashses should not be used on 1 week stuffs like "make into a thrall"", "same for all
  // other its toggles"): a lesson building's toggles are not charged on a Trainer whose every lesson is a make-a-thrall one (it takes
  // its one week whatever the work)
  if (name === 'Training Pit' || name === 'Training Ground') {
    const ls = (m: Merc) => (s.base.lessons ?? []).filter(l => l.building === name && l.trainer === m.id);
    const oneWeek = (m: Merc): boolean => { const x = ls(m); return x.length > 0 && x.every(l => l.convert === 'thrall'); };
    return st.present.reduce((a, m, i) => a + (oneWeek(m) ? 0 : st.powers[i]!), 0);
  }
  if (!isProduction(name) || !hasWorkerJob(name) || st.raw <= 0) return st.raw;
  return tilePlan(s, b, st, 1 + sumMods(buildingModParts(s, b, act, 0))).used;
}

export interface WpOpts {
  ctx?: WpCtx;                      // who is away or taught (default: nobody)
  act?: Record<string, number>;     // the building's active nodes, if the caller has them
  staff?: Staff;                    // the building's workers, if the caller has them
  run?: number;                     // the running toggles' shown Effectiveness summed, if the caller ran them (runHomeWork); default: those the stock covers now
}

/**
 * A building's work points now (D-0492): { base, eff, wp, parts }, wp = base × eff.
 * Base: the workers' work Σ W × (1 + worker mods) (a production building has none without workers); a building without a Job
 * stands for 1 (D-0300: it outputs E alone); a Prestige building with nobody working has none (D-0666). Eff: (1 + building mods: gold levels, tier steps, running toggles, relic) × the building's
 * Prestige-short efficiency (D-0292). Pure: no state changes.
 */
export function buildingWp(s: GameState, name: string, o: WpOpts = {}): Wp {
  const b = s.base.buildings[name];
  if (!b) return { base: 0, eff: 0, wp: 0, work: 0, parts: [] };
  const act = o.act ?? activeNodes(s, b), jobs = jobsOf(name), hasJob = hasWorkerJob(name); // the Captive Yard has no worker
  const st = o.staff ?? staffOf(s, b, o.ctx ?? wpCtx(s), act);
  const tiled = isProduction(name) && hasJob;
  // D-0800: the toggles the stock covers on the work they are charged on (toggleWork); the plan with none running is that work
  const plan0 = tiled && st.raw > 0 && o.run == null && outputToggles(s, b, act).length ? tilePlan(s, b, st, 1 + sumMods(buildingModParts(s, b, act, 0))) : undefined;
  const run = o.run ?? projectedRun(s, b, act, plan0 ? plan0.used : st.raw);
  const mods = buildingModParts(s, b, act, run);
  const E = 1 + sumMods(mods);
  // D-0549: a production building's Base WP is the work its tiles take (the plan runs before the sum: min(the workers' work, the workable tiles))
  const plan: TilePlan | undefined = !tiled ? undefined : plan0 && run === 0 ? plan0 : tilePlan(s, b, st, E);
  // D-0760: a Morale building stands for P.base.needStanding with nobody in it (every tier); its workers add on top
  const standing = NEED_OF[name] && !isDread(NEED_OF[name]!) ? P.base.needStanding : 0;
  const base = plan ? plan.used : hasJob ? st.raw + standing : 1;
  const job = jobs.find(j => j.kind === 'worker');
  const parts: WpPart[] = [
    ...(hasJob ? st.present.map((m, i): WpPart => ({ label: m.name, kind: 'base', value: st.powers[i]!, source: `${job!.name} work` })) : [{ label: 'Standing', kind: 'base', value: 1, source: 'the building itself' } as WpPart]),
    ...(standing ? [{ label: 'Standing', kind: 'base', value: standing, source: 'the building itself, with nobody in it' } as WpPart] : []),
    ...(plan && plan.unused > 1e-6 ? [{ label: 'No tile', kind: 'base', value: -plan.unused, source: 'work no tile could take (buy a tile, or paint one)' } as WpPart] : []),
    ...mods.filter(p => p.value !== 0).map((p): WpPart => ({ ...p, kind: 'eff' })),
    ...(b.eff < 1 - EPS ? [{ label: 'Prestige short', kind: 'eff', value: b.eff, source: `dimmed to ${Math.round(b.eff * 100)}%` } as WpPart] : []),
  ];
  return { base, eff: E * b.eff, wp: base * E * b.eff, work: hasJob ? st.raw : 0, parts, ...(plan ? { tiles: plan } : {}) };
}

/** D-0552: the present workers as the tile plan reads them: their work and their Job skill's level (skillLevel: trained after caps, plus relic). */
const planWorkers = (st: Staff, name: string): PlanWorker[] => {
  const sk = jobsOf(name).find(j => j.kind === 'worker')?.skill;
  return st.present.map((m, i) => ({ id: m.id, power: st.powers[i]!, ...(sk ? { skill: skillLevel(m, sk as SkillName) } : {}) }));
};

/** One worker's share of a Job's work points as runHomeWork would count it now, toggles not counted (the Job board's and Building card's preview).
 *  `skill`: read it at this skill instead (a Trainer's at the skill it teaches with). */
export function workerWp(s: GameState, m: Merc, building: string, job: number, skill?: SkillName): number {
  const b = s.base.buildings[building], j0 = jobsOf(building)[job];
  if (!b || !j0 || j0.kind !== 'worker') return 0;
  const jw = workJob(s, building, j0, m), j = skill ? { ...jw, skill } : jw, E = 1 + sumMods(buildingModParts(s, b, activeNodes(s, b), 0));
  return workerW(m, j) * (1 + workerMods(m, j, b, s)) * E * b.eff;
}

/** A Morale building's service points for each merc it serves (balance-numbers.md "Morale and Terror"): Morale IS WP, so its work points
 *  x P.morale.pointsPerWp, split over the mercs AND the thralls (D-1067, the designer: "make entertainer provide BOTH MORALE AND TERROR";
 *  "it also make their mathing consistent regarldess whether its a merc company or a tharll company"), by weight: a merc 1, a thrall
 *  P.morale.thrallWeight (D-1103 point 1269, the designer: "a merc counts as (1), a thrall counts as (3/4) ... a 100 wp entertainer effect on
 *  a merc is: 1 / (2 + 2 * 3/4), while effect on thrall is (3/4) / (2 + 2 * 3/4)"). A merc gets it as Morale in its need, a thrall its
 *  weight's share as Terror (staffTerror). D-1063: a thrall need's building gives none (no worker serves it). */
export function servicePoints(s: GameState, name: string): number {
  if (NEED_OF[name] && isDread(NEED_OF[name]!)) return 0;
  const out = s.base.output[name] ?? 0; // last stored buildingWp figure (runHomeWork)
  return hasWorkerJob(name) ? (out * P.morale.pointsPerWp) / Math.max(1, s.roster.mercs.length + P.morale.thrallWeight * s.roster.thralls.length) : out;
}
/** D-1067: the Terror a thrall gets from the Morale buildings' staff: each staffed merc need building's service, at a thrall's weight (point 1269),
 *  on Morale's scale (point 1328: x terrorScale, so a thrall's Terror from it reads as a merc's Morale from it). */
export function staffTerror(s: GameState): number {
  return P.morale.thrallWeight * terrorScale() * Object.keys(s.base.buildings).filter(n => NEED_OF[n] && !isDread(NEED_OF[n]!) && hasWorkerJob(n)).reduce((a, n) => a + servicePoints(s, n), 0);
}

// ------------------------------------------------------------ what an upgrade raises (D-0492 rule 5, D-0503)

/** One thing a node raises: Base WP or Effectiveness, by how much, of what. amount: a percentage as 15 (unit '%'), work points (unit 'work'), or Morale points a merc (unit 'points'). */
export interface Raise { part: 'base' | 'eff'; of: string; amount: number; unit: '%' | 'work' | 'points' }

/** The word a building's work and percentages are "of": its need ("Food"), "Prestige", else "output". */
// the designer (2026-11-20, on "+10% Food effectiveness"): a merc need building's Effectiveness raises its staff's service, never its goods
// items' Morale, so its raises say so ("+10% effectiveness to the staff's Food service")
export const ofWord = (name: string): string => (NEED_OF[name] ? (!isDread(NEED_OF[name]!) && hasWorkerJob(name) ? `the staff's ${needName(NEED_OF[name]!)} service` : needName(NEED_OF[name]!)) : null) ?? (isPrestigeBuilding(name) ? 'Prestige' : 'output');

/** The raise of a need item at a tier: Base. */
export const itemRaise = (need: string, tier: number): Raise => ({ part: 'base', of: needName(need), amount: itemPoints(need, tier), unit: 'points' });
/** An Effectiveness raise of a percentage (a gold level, a toggle, a tier step). */
export const effRaise = (of: string, pct: number): Raise => ({ part: 'eff', of, amount: pct, unit: '%' });

/**
 * What a tree node raises, in ONE place (the Research effect lines and the text UI read it; nothing is hand-labelled):
 * - tier step (the tier-1 step too): Effectiveness +tierStepMod (every building but housing);
 * - output toggle (consumes goods): the Effectiveness its own tier's step shows (D-1024); need or dread item: Base +item points (the goods consumed feed Base);
 * - the supplies upgrade (D-1023): the Effectiveness one more step adds to a switched-on good;
 * - slot, room, relic, yield, other specials: nothing (a place, an unlock).
 */
export function raisesOf(name: string, n: NodeDef): Raise[] {
  const of = ofWord(name);
  if (n.kind === 'tier') {
    if (!hasEff(name)) return []; // D-1136: the Dormitory's steps add Effectiveness (Quarters)
    return [effRaise(of, Math.round(P.base.tierStepMod * 100))];
  }
  // D-1023: a supplies upgrade lets each switched-on good rise a step: what one step adds to what it shows
  if (n.id === TOGGLE_LIFT(n.tier)) return [effRaise(of, Math.round((toggleShown(n.tier) - toggleShown(n.tier - 1)) * 100))];
  if (n.id === T5_NODE) return [effRaise(of, Math.round(P.factions.t5Mod * 100))]; // D-1122 (D-1103 point 368): the T5 upgrade, +10% flat
  if (n.kind === 'toggle' || n.kind === 'special') {
    if (n.item) { const it = needItems(n.item).find(i => i.node === n.id); return [itemRaise(n.item, it?.tier ?? n.tier)]; }
    return n.kind === 'toggle' ? [effRaise(of, Math.round(toggleShown(n.tier) * 100))] : [];
  }
  return [];
}

/** A figure for the work readouts: two decimals under 1, one above. */
export const figText = (x: number): string => String(Math.abs(x) < 1 && x !== 0 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10);
const numText = figText;
/** "+25% Food effectiveness", "+2 base Food": a raise in game words (never "WP"). */
export const raiseText = (r: Raise): string => (r.part === 'eff' ? (r.of.startsWith("the staff's") ? `+${numText(r.amount)}% effectiveness to ${r.of}` : `+${numText(r.amount)}% ${r.of} effectiveness`) : `+${numText(r.amount)} base ${r.of}`);
/** The raises as one phrase joined with " · " ('' for none). */
export const raisesText = (rs: readonly Raise[]): string => rs.map(raiseText).join(' · ');

/**
 * D-0549: a production building's tile plan inputs this week as planned now (the squad and the loans away, as the assign previews
 * read it: training's awayNow), against the stock now: the workers, the units a WP (Effectiveness × efficiency × the Output event)
 * and the plan buildingWp runs. The auto-player and the Auto previews read it; the week runs the same plan at the building's turn.
 */
export function weekTiles(s: GameState, name: string, ctx: WpCtx = wpCtx(s, awayNow(s))): { workers: PlanWorker[]; eff: number; boost: Record<string, number>; plan: TilePlan | undefined } {
  const b = s.base.buildings[name];
  if (!b || !isProduction(name)) return { workers: [], eff: 0, boost: {}, plan: undefined };
  const st = staffOf(s, b, ctx), w = buildingWp(s, name, { ctx, staff: st }), scale = b.eff * goodsMult(s, name);
  return { workers: planWorkers(st, name), eff: w.eff * goodsMult(s, name), boost: Object.fromEntries(Object.entries(boostMods(s, b)).map(([g, v]) => [g, v * scale])), plan: w.tiles };
}
