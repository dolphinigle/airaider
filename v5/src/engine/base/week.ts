// engine/base/week.ts: the base's week hooks, called by engine/week in loop.md's order: home work (step 3), Prestige held
// (3b), consumption (4), Morale and Terror (5). Design: base.md ("Work points and output", "Production", "Toggles",
// "Morale: the six needs", "Terror"), prestige.md ("Where Prestige comes from", "Spending, shortfall and Disable").

import { P } from '../params';
import { BASIC_NEEDS, BUILDINGS, DREADS, GOODS, LEAVE_NEEDS, NEED_BUILDING, NEEDS, type LeaveNeed } from '../data';
import type { BuildingState, GameEvent, GameState, Merc, PrestigeDetail, WorkLine, Wp } from '../types';
import { allUnits, round1 } from '../util';
import { traitMorale, traitPrestige } from '../roster';
import { drainMult, needFree, outputMult, surgeonMult } from '../events/read';
import { loanedOut } from '../contracts/read';
import { haltsGood } from '../calendar';
import { RATION_GOOD } from '../stock';
import {
  activeNodes, activeSlots, applyEff, jobsOf, prestigeInUse, relicIn, relicsInUse, slotEff, slotOpen, slotScore,
  slotWants, nodeEffs, tierWeight,
} from './rules';
import { TRAINING, lessonLines } from './training';
import { buildingWp, outputToggles, servicePoints, staffOf, wpCtx } from './wp';
import { claimRungs } from './ladder';
import { NEED_OF, WORK_ORDER, boostFactor, goodValue, isDread, isPrestigeBuilding, isProduction, needItems, treeOf, unitWork, type NeedItem, type NodeDef } from './tree';
export { needItems };

const EPS = 1e-9;
const add = (m: Record<string, number>, k: string, n: number): void => { m[k] = (m[k] ?? 0) + n; };
/** Last week's flows; `drawn` is the part of `used` that recipes and toggles took (not the needs), for the shortage warning. */
const flow = (s: GameState, g: string, key: 'made' | 'used' | 'drawn', n: number): void => {
  const f = (s.base.flows[g] ??= { made: 0, used: 0 });
  if (key === 'drawn') { f.drawn = (f.drawn ?? 0) + n; f.used += n; } else f[key] += n;
};

/** The goods a production building may make now: its starting goods plus its active yield upgrades (D-0303). */
export function unlockedGoods(s: GameState, b: BuildingState, act = activeNodes(s, b)): string[] {
  const def = BUILDINGS[b.name]!;
  return [...def.base.goods, ...treeOf(b.name).filter(n => n.kind === 'yield' && act[n.id]).map(n => n.good!)];
}
// ------------------------------------------------------------ step 3: home work

/**
 * Step 3: home work (D-0302, D-0320). Each built building, production first (never by grid position, D-0317):
 * output = Σ[W × (1 + worker mods)] × (1 + building mods) × efficiency; a no-Job building outputs E alone (D-0300).
 * Toggles run only if the stock covers their input (D-0308); production makes ticked goods lowest stock first (D-0300);
 * the Infirmary's Doctor heals Patients (D-0305). Sets base.flows (made) and base.output. `away`: the squad (slots idle, D-0320).
 */
export function runHomeWork(s: GameState, away0: string[], ev: GameEvent[]): WorkLine[] {
  const away = [...away0, ...loanedOut(s).filter(u => !away0.includes(u))]; // D-0405: the mercs on a Merc loan are away too (their Job slots idle)
  const ctx = wpCtx(s, away0), gone = ctx.gone, lines: WorkLine[] = []; // ctx.taught: a taught student's home Job idles this week (D-0405)
  s.base.flows = {};
  s.base.output = {};
  s.base.wp = {};
  s.base.made = {};
  s.base.madeMore = {};
  s.base.madePlain = {};
  s.base.starved = {};
  for (const name of WORK_ORDER) {
    const b = s.base.buildings[name];
    if (!b) continue;
    const act = activeNodes(s, b), jobs = jobsOf(name);
    const st = staffOf(s, b, ctx, act), { present, powers, raw } = st, wi = jobs.findIndex(j => j.kind === 'worker');
    // toggles: input worth half the extra output they add (base.md Open details), only when staffed and the stock covers it
    let run = 0;
    const ne = nodeEffs(s, b);
    if (raw > 0 && b.eff > 0) {
      for (const t of outputToggles(s, b, act)) {
        const extraWp = raw * P.base.toggleMod * b.eff;
        const good = t.consumes!.find(g => (s.stock[g] ?? 0) + EPS >= (P.base.toggleInputShare * extraWp) / goodValue(g));
        if (!good) { ev.push({ t: 'shortage', good: t.consumes!.join('/'), text: `${name}: ${t.label} did not run (not enough ${t.consumes!.join(' or ')}).` }); continue; }
        const units = (P.base.toggleInputShare * extraWp) / goodValue(good);
        s.stock[good] = (s.stock[good] ?? 0) - units;
        flow(s, good, 'drawn', units);
        run += ne[t.id] ?? 1; // D-0292: a toggle adds its mod at its node's efficiency
      }
    }
    const w = buildingWp(s, name, { ctx, act, staff: st, run }), out = w.wp; // D-0492: the one function for the building's work points
    s.base.wp[name] = w;
    s.base.output[name] = out;
    // D-0406: an Output event scales the goods a production building makes, never its work output (work output is exempt)
    const { made, plain, more, starved } = isProduction(name) && out > 0 ? produce(s, b, act, out * outputMult(s, name)) : { made: {}, plain: {}, more: {}, starved: {} };
    if (Object.keys(made).length) s.base.made[name] = made; // D-0453: the boosts' payback reads last week's making per building
    if (Object.keys(plain).length) s.base.madePlain[name] = plain; // ... and the units its WP made before the boosts
    if (Object.keys(more).length) s.base.madeMore[name] = more; // ... capped where the target or inputs, not WP, bound it
    if (Object.keys(starved).length) s.base.starved[name] = starved; // ... and the goods it skipped for short inputs, with those inputs
    present.forEach((m, i) => {
      const share = raw > 0 ? powers[i]! / raw : 0;
      lines.push({ unit: m.id, building: name, job: jobs[wi]!.name, wp: out * share, made: Object.fromEntries(Object.entries(made).map(([g, n]) => [g, n * share])) });
    });
    if (name === TRAINING) lines.push(...lessonLines(s, present, powers, out, away)); // D-0405: each taught student gets the trainer's share of the output
    jobs.forEach((j, k) => {
      if (j.kind === 'worker') return;
      const units = b.jobs[k]!.workers.slice(0, activeSlots(act, k, b.name)).filter(id => !gone.has(id));
      const surgeon = surgeonMult(s); // D-0406: Visiting Surgeon, the Infirmary heals ×2 this week
      if (j.kind === 'patient') for (const id of units) lines.push(heal(s, b, id, (out * P.roster.healPerDoctorWp * surgeon) / units.length, w.eff * surgeon, ev));
      // mercs.md Open details: Trainee XP scales with the training building's output; each Trainee's line carries the full output
      if (j.kind === 'trainee') for (const id of units) lines.push({ unit: id, building: name, job: j.name, wp: out, made: {}, note: 'trainee' });
    });
  }
  return lines;
}

/**
 * D-0300, D-0302, D-0324: lowest stock first among the ticked, unlocked goods below their make-until target (a good with no
 * target always counts), again and again until the week's WP is spent; a unit costs its own work and consumes its recipe's
 * inputs; the last step is fractional and stops at the target; a good whose inputs are short is skipped; among recipes, the
 * first with inputs in stock is used (base.md Open details "Production picks"). D-0453: the WP are handed out exactly as an
 * unboosted building would (each good at its plain unit work), so every good's share stays; then each boosted good's units from
 * those WP (`plain`) grow by its boostFactor, capped at its target's room and at the units its recipe's inputs left in stock cover
 * (inputs per unit unchanged), so only that good's units at that building scale; the WP (E, events' outputMult) and the other
 * goods are untouched. `more`: for each good made, the most extra units the building could have made of it with more output (the
 * boosts' payback caps its gain there): 0 when its target or short inputs stopped it (or WP were left over), else its target's
 * room and the units its inputs in stock cover; absent: unbounded. `starved`: each good skipped for short inputs, with the inputs
 * short at that step in its recipe with the fewest short.
 */
function produce(s: GameState, b: BuildingState, act: Record<string, number>, wp: number): { made: Record<string, number>; plain: Record<string, number>; more: Record<string, number>; starved: Record<string, string[]> } {
  const unlocked = new Set(unlockedGoods(s, b, act)), targets = b.targets ?? {};
  // D-0426: in a halt week (winter) a halt building gathers none of its food goods; its WP go to its other ticked goods
  const goods = b.ticks.filter(g => unlocked.has(g) && !haltsGood(s, b.name, g)), made: Record<string, number> = {}, skip = new Set<string>();
  const room = (g: string): number => (targets[g] == null ? Infinity : targets[g]! - (s.stock[g] ?? 0));
  const used: Record<string, { recipe: string[]; units: number }[]> = {}; // each good's units by the recipe that made them
  const starved: Record<string, string[]> = {};
  for (let guard = 0; wp > EPS && guard < 10000; guard++) {
    const g = goods.filter(x => !skip.has(x) && room(x) > EPS).sort((x, y) => (s.stock[x] ?? 0) - (s.stock[y] ?? 0))[0];
    if (!g) break;
    const work = unitWork(g), step = Math.min(1, wp / work, room(g));
    const recipes = GOODS[g]?.sources.find(x => x.building === b.name)?.recipes ?? [];
    const recipe = recipes.length ? recipes.find(r => r.every(x => (s.stock[x] ?? 0) + EPS >= step)) : [];
    if (!recipe) {
      skip.add(g);
      starved[g] = recipes.map(r => r.filter(x => (s.stock[x] ?? 0) + EPS < step)).sort((x, y) => x.length - y.length)[0] ?? [];
      continue;
    }
    for (const x of recipe) { s.stock[x] = (s.stock[x] ?? 0) - step; flow(s, x, 'drawn', step); }
    s.stock[g] = (s.stock[g] ?? 0) + step;
    flow(s, g, 'made', step);
    add(made, g, step);
    const u = (used[g] ??= []), at = u.find(x => x.recipe.join() === recipe.join());
    if (at) at.units += step; else u.push({ recipe, units: step });
    wp -= step * work;
  }
  const plain = { ...made }; // D-0453: the units the WP made alone; each boost adds to its own good from here
  for (const g of Object.keys(plain)) {
    const f = boostFactor(b.boosts?.[g] ?? 0);
    for (const { recipe, units } of f > 1 ? used[g]! : []) {
      const extra = Math.max(0, Math.min(units * (f - 1), room(g), ...recipe.map(x => s.stock[x] ?? 0)));
      if (extra <= EPS) continue;
      for (const x of recipe) { s.stock[x] = (s.stock[x] ?? 0) - extra; flow(s, x, 'drawn', extra); }
      s.stock[g] = (s.stock[g] ?? 0) + extra;
      flow(s, g, 'made', extra);
      add(made, g, extra);
    }
  }
  const more: Record<string, number> = {};
  for (const g of Object.keys(made)) {
    if (wp > EPS || skip.has(g) || room(g) <= EPS) { more[g] = 0; continue; } // not bound by WP: a boost makes no more
    const recipes = GOODS[g]?.sources.find(x => x.building === b.name)?.recipes ?? [];
    const cap = Math.min(room(g), recipes.length ? Math.max(...recipes.map(r => Math.min(...r.map(x => s.stock[x] ?? 0)))) : Infinity);
    if (cap < Infinity) more[g] = Math.max(0, cap);
  }
  return { made, plain, more, starved };
}

/**
 * D-0305: healing fills a Patient's oldest injury in WP (2 + its level each, balance.md); a healed merc leaves the Job.
 * quests.md Open details (Claude's reading, E-0039 r4): a Patient heals P.roster.healPatientShare of an injury a week with no
 * Doctor, × the Infirmary's mods (tiers, effectiveness, toggles: `mult`); the Doctor adds output × P.roster.healPerDoctorWp
 * (`wp`, shared by the Patients). At 1.7–2.8 WP a week against 9–12 WP an injury, one fight benched a fighter 5 weeks.
 */
function heal(s: GameState, b: BuildingState, id: string, wp: number, mult: number, ev: GameEvent[]): WorkLine {
  const m = s.roster.mercs.find(u => u.id === id);
  const need0 = m ? P.roster.healWpBase + P.roster.healWpPerLevel * m.level : 0;
  const line: WorkLine = { unit: id, building: b.name, job: 'Patient', wp: wp + P.roster.healPatientShare * need0 * mult, made: {}, note: 'patient' };
  if (!m) return line;
  let left = line.wp;
  while (left > EPS && m.injuries.length) {
    const inj = m.injuries[0]!, need = P.roster.healWpBase + P.roster.healWpPerLevel * m.level - inj.wp;
    if (left + EPS >= need) {
      m.injuries.shift();
      left -= need;
      ev.push({ t: 'injury', unit: m.id, injury: inj.name, healed: true, text: `${m.name}'s ${inj.name} is healed.` });
    } else { inj.wp += left; left = 0; }
  }
  if (!m.injuries.length) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== id);
  return line;
}

// ------------------------------------------------------------ step 3b: Prestige held

/** A Prestige building's unique-bonus stat (prestige.md table; the Salon and Zoo have none in v5, D-0300). */
function bonusStat(s: GameState, name: string): number | null {
  const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  // prestige.md (D-0427, D-0428, Claude's reading): the Colosseum reads the Craftsmanship of the relics in the thralls' cells, an
  // empty cell 0; the Armory that of the mercs' equipped relics, an empty equipped slot 0 (D-0431)
  const cellCraft = (m: Merc): number => {
    const i = s.base.buildings['Captive Quarters']?.rooms.findIndex(r => r.occupant === m.id) ?? -1;
    const r = i >= 0 && slotOpen(s, { kind: 'cell', index: i }) ? relicIn(s, { kind: 'cell', index: i }) : undefined;
    return r?.craftsmanship ?? 0;
  };
  switch (name) {
    case 'Library': return prestigeInUse(s); // prestige.md Open details: "Prestige spent" is Prestige in use
    case 'Colosseum': return avg(s.roster.thralls.map(cellCraft));
    case 'Armory': return avg(s.roster.mercs.map(m => relicIn(s, { kind: 'equip', unit: m.id })?.craftsmanship ?? 0));
    case 'Museum': { // average quality of relics in use; an empty open slot counts 0; the equipped slots are the Armory's (D-0431)
      const slots = openSlotCount(s);
      return slots ? relicsInUse(s).filter(r => r.slot!.kind !== 'equip').reduce((a, r) => a + r.star, 0) / slots : 0;
    }
    case 'Garden': return Object.entries(s.base.flows).reduce((a, [g, f]) => a + f.made * goodValue(g), 0);
    case 'Guild Hall': { // quests completed, this week's included (its history line is written after the recount)
      const now = s.quest.run?.result === 'win' && !s.history.some(h => h.week === s.week) ? 1 : 0;
      return s.history.filter(h => h.quest?.outcome === 'win').length + now;
    }
    default: return null;
  }
}
function openSlotCount(s: GameState): number {
  let n = 0;
  for (const b of Object.values(s.base.buildings)) {
    if (slotOpen(s, { kind: 'building', building: b.name })) n++;
    b.rooms.forEach((_, i) => { if (slotOpen(s, { kind: b.name === 'Dormitory' ? 'room' : 'cell', index: i })) n++; });
  }
  return n;
}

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
export function prestigeContributions(s: GameState, wps: Record<string, Wp> = s.base.wp): { sources: Record<string, number>; details: Record<string, PrestigeDetail[]> } {
  const pr = P.prestige, bs = Object.values(s.base.buildings);
  const upgradeEntries = s.base.prestige.entries.filter(e => e.kind === 'upgrade' && !e.disabled); // D-0292, D-0308: each upgrade owned
  const src: Record<string, number> = {
    ...(pr.perBuilding ? { buildings: bs.length * pr.perBuilding } : {}), // D-0363: no blanket Prestige for a standing building (perBuilding 0); a tuning run may set it back
    upgrades: upgradeEntries.length * pr.perUpgrade,
    relics: relicsInUse(s).reduce((a, r) => a + (r.star * pr.perRelicStar + traitPrestige(r)) * slotEff(s, r.slot!), 0), // balance.md: a placed relic gives its star (× its slot node's efficiency, D-0292); Gleaming +1 (D-0427)
  };
  const details: Record<string, PrestigeDetail[]> = {
    ...(pr.perBuilding ? { buildings: bs.map(b => ({ id: b.name, name: b.name, amount: pr.perBuilding })) } : {}),
    upgrades: upgradeEntries.map(e => ({ id: e.id, name: e.label, amount: pr.perUpgrade })),
    relics: relicsInUse(s).map(r => {
      const slot = r.slot!;
      const where = slot.kind === 'building' ? slot.building : slot.kind === 'equip' ? `equipped by ${allUnits(s).find(u => u.id === slot.unit)?.name ?? 'a merc'}` : `${slot.kind === 'room' ? 'Dormitory room' : 'Captive Quarters cell'} ${slot.index + 1}`;
      return { id: r.id, name: `${r.name} · ${where}`, amount: (r.star * pr.perRelicStar + traitPrestige(r)) * slotEff(s, slot) };
    }),
  };
  for (const b of bs) {
    if (!isPrestigeBuilding(b.name)) continue;
    const w = wps[b.name], out = w?.wp ?? 0;
    if (out <= 0) continue; // dimmed to 0%, or not run yet
    const max = jobsOf(b.name)[0]?.max ?? 1;
    // D-0500: unstaffed it holds only the share of its standing base (a work-point share); the tier part is a worker's (D-0300)
    const tier = w!.work > 0 ? pr.buildingPerTier * tierWeight(activeNodes(s, b), nodeEffs(s, b)) * b.eff : 0, work = (pr.buildingPerW * out) / max;
    const main = tier + work; // each tier step at its node's efficiency (D-0292)
    const x = bonusStat(s, b.name), k = pr.bonusK[b.name];
    // D-0300: soft-capped near 20% of the building's max, never its biggest source (capped at the building's own Prestige)
    const bonus = x != null && k ? Math.min(main, pr.bonusShare * pr.buildingMax * (x / (x + k)) * b.eff) : 0;
    src[b.name] = main + bonus;
    details[b.name] = [
      { id: 'tier', name: 'Building tier and effectiveness', amount: tier },
      { id: 'work', name: `${jobsOf(b.name)[0]!.name} work`, amount: work },
      { id: 'bonus', name: 'Unique bonus', amount: bonus },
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
export function recountPrestige(s: GameState, ev: GameEvent[]): void {
  const { sources: src, details } = prestigeContributions(s);
  s.base.prestige.sourceDetails = details;
  s.base.prestige.sources = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, round1(v)]));
  const before = s.base.prestige.held;
  s.base.prestige.held = Math.floor(Object.values(src).reduce((a, b) => a + b, 0) + EPS);
  claimRungs(s, ev); // D-0367: the Prestige ladder pays every rung held now reaches
  applyEff(s);
  const inUse = prestigeInUse(s);
  // name what dims, so a Morale or output drop has its cause on the report (E-0039 playtest r4)
  const dim = s.base.prestige.entries.filter(e => e.eff < 1 - EPS).map(e => `${e.label} ${Math.round(e.eff * 100)}%`).join(', ');
  if (ev.length || before !== s.base.prestige.held) ev.push({ t: 'prestige', held: s.base.prestige.held, inUse, text: `Prestige held ${s.base.prestige.held} (in use ${inUse}${inUse > s.base.prestige.held ? `, ${inUse - s.base.prestige.held} short: dims ${dim}` : ''}).` });
}

/**
 * Before home work (prestige.md Open details "When Prestige is counted", Claude's reading, E-0039 r5): a shortfall dims the
 * week it is counted; if this week's staffing (the projection End week showed) holds more, the dims lift before the work, so
 * a worker back home restores the base at once (playtest 4: one week away dimmed two weeks). Held itself is still the recount's.
 */
export function liftDims(s: GameState, away: string[]): void {
  const held = s.base.prestige.held;
  if (prestigeInUse(s) <= held) return;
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
  if (!b || b.eff <= 0) return false;
  // a dread's building (Terror, the thralls' side) keeps the D-0300 gate: staffed (the ruling is about the Morale buildings; the Captives' Yard has no Job)
  return !(DREADS as readonly string[]).includes(need) || jobsOf(name).length === 0 || (s.base.output[name] ?? 0) > 0;
}
/** The items a need's building serves now: tier-1 with Build, later ones bought, active and switched on (base.md). `allOn`: D-0406's Need Met Free, every owned item counts whatever its toggle says. */
export function servedItems(s: GameState, need: string, allOn = false): ReturnType<typeof needItems> {
  const name = Object.keys(NEED_OF).find(b => NEED_OF[b] === need)!;
  const b = s.base.buildings[name];
  if (!b) return [];
  const act = activeNodes(s, b);
  return needItems(need).filter(i => !i.node || (act[i.node] && (allOn || b.toggles[i.node] !== false)));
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
 * is built; before that, a basic need's tier-1 item (data RATION_GOOD: vegetables, water, wood, linen, herbs), which its
 * ration draws with no building; Entertainment none.
 */
export function rationItems(s: GameState, need: string): NeedItem[] {
  if (s.base.buildings[NEED_BUILDING[need as keyof typeof NEED_BUILDING]]) return servedItems(s, need);
  return isBasic(need) ? needItems(need).filter(i => i.tier === 1) : [];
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
    const goods = rationGoods(s, need);
    if ((goods.includes(good) || RATION_GOOD[need] === good) && !goods.some(g => g !== good && !off.includes(g))) return `${good} is ${m.name}'s last ${need} good: a basic need stays on (D-0450)`;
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
  return BASIC_NEEDS.some(need => RATION_GOOD[need] === good && !rationGoods(s, need).some(g => !off.includes(g)));
}

// ration: a basic need drawn with no Morale (its building not serving: D-0451); eff: the item's node efficiency (D-0292)
interface Basket { unit: Merc; need: string; items: { tier: number; good: string | null; cover: number; eff: number }[]; q: number; free?: boolean; ration?: boolean }

/**
 * Each unit's baskets this week (base.md "Split baskets", D-0302); every item's cover starts whole (consumeNeeds shares a short
 * good out). D-0451: a merc's basic need whose building is not serving still draws its ration, the tier-1 good whatever the
 * access ticks (the floor keeps it on, D-0450), and gives no Morale; Entertainment and the dreads only through their building.
 */
function baskets(s: GameState, serving: (s: GameState, need: string) => boolean = needServing): Basket[] {
  const out: Basket[] = [];
  for (const u of allUnits(s)) {
    for (const need of u.thrall ? DREADS : NEEDS) {
      const nb = s.base.buildings[NEED_BUILDING[need]];
      // D-0406 Need Met Free: the built need is met this week with every owned item ON and nothing drawn from the stock
      const free = !u.thrall && needFree(s, need) && !!nb && nb.eff > 0;
      const served = free || serving(s, need);
      if (!served && (u.thrall || !isBasic(need))) continue;
      const items: Basket['items'] = [];
      if (served) {
        const ne = nodeEffs(s, nb!);
        for (const i of servedItems(s, need, free)) {
          const eff = i.node ? (ne[i.node] ?? 1) : 1;
          if (!i.goods.length) { items.push({ tier: i.tier, good: null, cover: 1, eff }); continue; } // a room or service (Common Room, Den)
          const g = free ? i.goods[0]! : itemGood(s, u, i.goods);
          if (g) items.push({ tier: i.tier, good: g, cover: 1, eff });
        }
      } else for (const i of needItems(need).filter(x => x.tier === 1 && x.goods.length)) items.push({ tier: 1, good: i.goods[0]!, cover: 1, eff: 1 });
      // D-0298: Fat eats +25% food, Skinny −25% (the Food basket only)
      const eats = need === 'Food' ? 1 + u.traits.reduce((a, t) => a + (P.roster.traitFood[t.name] ?? 0), 0) : 1;
      out.push({ unit: u, need, items, q: P.morale.basketQ * (u.thrall ? P.morale.dreadFactor : 1) * eats * drainMult(s, need), ...(free ? { free } : {}), ...(served ? {} : { ration: true }) }); // D-0406: Need Drain draws ×2
    }
  }
  return out;
}
/** Units of each good a basket asks for: Q split evenly across the goods items the unit gets; durables at 1/4 (balance.md). */
function draws(b: Basket): Record<string, number> {
  if (b.free) return {}; // D-0406: met free, nothing drawn
  const goods = b.items.filter(i => i.good), out: Record<string, number> = {};
  for (const i of goods) add(out, i.good!, (b.q / goods.length) * (P.base.durableGoods.includes(i.good!) ? P.base.durableRate : 1));
  return out;
}

/** The shortage rule in words for both UIs (shareOut below; E-0043 playtest r8: the screens still said "served to nobody"). */
export const SHORTAGE_RULE = 'a short good is shared out: each unit ticked for it gets the part the stock covers (untick it for some so the rest get their whole share); a Food or Drink good with none in stock is not eaten, and the need\'s other goods take its share';

/**
 * base.md Open details "Shortage" (Claude's reading, E-0043 r8b): a good the stock can't cover for everyone is shared out:
 * each unit draws the part the stock covers, and its item counts for that part. A short item keeps its share of the basket, so a
 * short good never moves its share onto the need's other goods (E-0042: meat short pushed the whole Food basket onto 1.3
 * vegetables, both went to nobody, and Morale fell 11.7 → 4.1). D-0531: in a Food or Drink basket (the leave needs, whose share is
 * the fed measure) an item whose good has none in stock is not eaten: it leaves the basket for the week while a consumed good of the
 * basket is in stock, so its share goes to the need's other goods (it scores nothing, as before); a basket whose consumed goods are
 * all out keeps them (the need is out). The Morale-only needs keep the out item's share where it is: their score is per item, so a
 * moved share would only draw the stocked goods down faster (E-0192 round 1: late Morale −25%). Returns each good's covered part
 * (1 = enough) and the demand.
 */
function shareOut(s: GameState, bs: Basket[], have: (g: string) => number): { cover: Record<string, number>; demand: Record<string, number> } {
  const out = (g: string | null): boolean => !!g && have(g) <= EPS;
  for (const b of bs) {
    if (b.free || !(LEAVE_NEEDS as readonly string[]).includes(b.need) || !b.items.some(i => i.good && isConsumed(i.good) && !out(i.good))) continue;
    b.items = b.items.filter(i => !out(i.good));
  }
  const demand: Record<string, number> = {};
  for (const b of bs) for (const [g, n] of Object.entries(draws(b))) add(demand, g, n);
  const cover: Record<string, number> = {};
  for (const [g, n] of Object.entries(demand)) cover[g] = n > EPS ? Math.min(1, Math.max(0, have(g)) / n) : 1;
  for (const b of bs) if (!b.free) for (const i of b.items) if (i.good) i.cover = cover[i.good] ?? 1;
  return { cover, demand };
}

/** Read helper (End week): goods whose stock now is below what this week's need baskets draw, so the player sees a need
 *  about to be shared out thin before the week runs (E-0039 playtest r5: upgrades took the wood and Hygiene went unwarned).
 *  As consumeNeeds: recipes draw first (last week's draw); `need` is the whole draw, `have` what is left for it. */
export function needsShort(s: GameState): { good: string; have: number; need: number; recipes?: number }[] {
  // this week's serving: the need building is up and staffed by someone home (last week's output is not known yet)
  const away = new Set(s.phase === 'plan' ? s.quest.plan.squad : []);
  const staffed = (st: GameState, need: string): boolean => {
    const b = st.base.buildings[Object.keys(NEED_OF).find(x => NEED_OF[x] === need)!];
    return !!b && b.eff > 0 && (!b.jobs.length || b.jobs.some(j => j.workers.some(w => !away.has(w))));
  };
  const have = (g: string): number => Math.max(0, (s.stock[g] ?? 0) - (s.base.flows[g]?.drawn ?? 0));
  const { cover, demand } = shareOut(s, baskets(s, staffed), have);
  const r1 = (x: number): number => Math.round(x * 10) / 10, r2 = (x: number): number => Math.round(x * 100) / 100;
  return Object.keys(cover).filter(g => cover[g]! < 1 - EPS).map(good => {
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
  const bs = baskets(s), { cover } = shareOut(s, bs, g => s.stock[g] ?? 0);
  for (const [g, c] of Object.entries(cover)) if (c < 1 - EPS) ev.push({ t: 'shortage', good: g, text: `Not enough ${g} for everyone: each gets ${Math.round(c * 100)}% of their share this week.` });
  for (const u of allUnits(s)) { u.needs = {}; if (!u.thrall) u.unmet = Object.keys(P.morale.unmetPenalty); } // a need with no basket is unmet
  if (fed) for (const need of LEAVE_NEEDS) { fed[need] = {}; for (const m of s.roster.mercs) fed[need][m.id] = 0; }
  for (const b of bs) {
    for (const [g, n] of Object.entries(draws(b))) { const x = n * (cover[g] ?? 1); s.stock[g] = Math.max(0, (s.stock[g] ?? 0) - x); flow(s, g, 'used', x); }
    if (!b.ration) b.unit.needs[b.need] = needScore(s, b);
    if (fed && !b.unit.thrall && (LEAVE_NEEDS as readonly string[]).includes(b.need)) fed[b.need as LeaveNeed][b.unit.id] = fedShare(b);
    if (!b.unit.thrall && isMet(b)) b.unit.unmet = b.unit.unmet!.filter(n => n !== b.need);
  }
  const used: Record<string, number> = {};
  for (const [g, f] of Object.entries(s.base.flows)) if (f.used > 0) used[g] = f.used;
  return used;
}

/**
 * D-0546: did a merc's basket meet its need this week? Food: it gives Food Morale (D-0307, D-0456 item 2: the ration alone does not,
 * as before); any other need: it gives Morale or the merc got some of its goods (a ration drawn counts, D-0451; met free counts).
 */
function isMet(b: Basket): boolean {
  if ((b.unit.needs[b.need] ?? 0) > EPS) return true;
  return b.need !== 'Food' && (!!b.free || b.items.some(i => i.good && i.cover > EPS));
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
 * A unit's score in one need (base.md Open details "Item points", "Morale building output"): each item it gets gives its tier
 * (a dread: × P.morale.dreadFactor), scaled by the building's efficiency; plus service points (output ÷ 4; the Captives'
 * Yard adds its effectiveness E). Served only if it gets an item, or the need has none yet (Discipline at tier 1: service).
 */
function needScore(s: GameState, b: Basket): number {
  const name = Object.keys(NEED_OF).find(x => NEED_OF[x] === b.need)!, bld = s.base.buildings[name]!;
  if (!b.items.some(i => i.cover > EPS) && servedItems(s, b.need).length) return 0; // nothing reached the unit: not served
  const f = isDread(b.need) ? P.morale.dreadFactor : 1;
  const points = b.items.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * f * i.cover * i.eff, 0) * bld.eff; // a short good counts for its part (shareOut); an item at its node's efficiency (D-0292)
  return Math.round((points + servicePoints(s, name)) * 100) / 100;
}

// ------------------------------------------------------------ step 5: Morale and Terror

/** The highest level a Morale (Terror) score supports (P.morale.forLevel, D-0298); at least 1. */
export function moraleLevelFor(morale: number): number {
  let lv = 1;
  for (let L = 2; L < P.morale.forLevel.length; L++) if (morale + EPS >= P.morale.forLevel[L]!) lv = L; else break;
  return lv;
}

/** A room's (cell's) relic adds slot score ÷ 3 to its occupant (balance.md; mercs.md "What the score does"). */
export function roomRelicMorale(s: GameState, u: Merc): number {
  const h = s.base.buildings[u.thrall ? 'Captive Quarters' : 'Dormitory'];
  const i = h?.rooms.findIndex(r => r.occupant === u.id) ?? -1;
  if (i < 0) return 0;
  const slot = { kind: u.thrall ? 'cell' : 'room', index: i } as const;
  const r = slotOpen(s, slot) ? relicIn(s, slot) : undefined;
  // D-0292: × its node's efficiency; D-0427: Blessed adds its Morale in a merc's room
  return r ? (slotScore(r, slotWants(s, slot)) * P.morale.roomRelicPerPoint + (slot.kind === 'room' ? traitMorale(r) : 0)) * slotEff(s, slot) : 0;
}

/**
 * Step 5 (D-0291, D-0299, D-0300): Morale (a thrall's Terror) = the sum of its need (dread) scores + its room relic; mercs add
 * their traits (D-0298) and lose P.morale.unmetPenalty for each basic need this week left unmet (D-0546, consumeNeeds' `unmet`:
 * Food at zero Food Morale, a ration eaten before the Mess Hall serves included, D-0307, D-0456 item 2; Drink, Hygiene, Clothing
 * when the merc got none of their goods). moraleLevel = the highest level that score supports (it caps every trained skill, D-0298).
 */
export const unmetMorale = (m: Merc): { need: string; v: number }[] =>
  m.thrall ? [] : (m.unmet ?? []).map(need => ({ need, v: -(P.morale.unmetPenalty[need] ?? 0) }));
export function setMorale(s: GameState, ev: GameEvent[]): void {
  for (const m of allUnits(s)) {
    let v = Object.values(m.needs).reduce((a, b) => a + b, 0) + roomRelicMorale(s, m);
    if (!m.thrall) {
      v += m.traits.reduce((a, t) => a + (P.morale.traitMorale[t.name] ?? 0), 0);
      v += unmetMorale(m).reduce((a, x) => a + x.v, 0);
    }
    m.morale = Math.round(v * 100) / 100;
    const before = m.moraleLevel;
    m.moraleLevel = moraleLevelFor(m.morale);
    ev.push({ t: 'morale', unit: m.id, morale: m.morale, level: m.moraleLevel, text: `${m.name}: ${m.thrall ? 'Terror' : 'Morale'} ${round1(m.morale)} (supports Lv ${m.moraleLevel}${m.moraleLevel !== before ? `, was ${before}` : ''}).` });
  }
}

