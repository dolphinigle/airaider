// engine/base/rules.ts: reading the base's state: which nodes are active, tiers, building mods, efficiency and the shortfall,
// Prestige in use and free, costs against the stock, Job eligibility and worker output, the relic each unit holds (D-1179).
// Design: base.md ("Work points and output", "Jobs and worker slots"), relics.md, prestige.md ("Spending, shortfall and Disable").

import { P, workW } from '../params';
import { COMMON_SKILLS, JOBS, tierMaterials, type JobDef, type SkillName } from '../data';
import type { BuildingState, GameState, Merc, Relic } from '../types';
import { convertSkill, effLevel, hasTrait, maxHp, relicEffect, reliquaryE, teacherSkill } from '../roster';
import { allUnits } from '../util';
import { T5_NODE } from '../factions/keys';
import { tieWork } from '../relations';
import { uniqueBonus } from './bonus';
import { BEDS_NODE, PLACE_NODE, RELIQUARY, hasPlaceNode, baseSlots, copyTier, goodValue, hasEff, isHousing, isPrestigeBuilding, treeOf, type Cost } from './tree';

// ------------------------------------------------------------ the base's own goods (E-0039 round 2)

/**
 * Goods the base uses or builds with: last week's used goods and the build materials up to its next tier step (base.md
 * "Material rung"). Market goods wares and quest goods drops lean to these (quests.md Open details "Market quality",
 * "Goods drops"), so gold and quests can feed what the base is short of.
 */
export function ownGoods(s: GameState): Set<string> {
  const top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  return new Set([...Object.entries(s.base.flows).filter(([, f]) => f.used > 0).map(([g]) => g), ...Array.from({ length: Math.min(4, top + 1) }, (_, i) => tierMaterials(i + 1)).flat()]);
}

// ------------------------------------------------------------ Prestige: in use, free, efficiency (D-0292, D-0307, D-0308)

/** Prestige held by the in-use list's enabled entries (prestige.md). */
export const prestigeInUse = (s: GameState): number => s.base.prestige.entries.reduce((a, e) => a + (e.disabled || shielded(e) ? 0 : e.cost), 0); // point 1289: a Prestige building's entries hold none (an older save's too)
export const prestigeFree = (s: GameState): number => s.base.prestige.held - prestigeInUse(s);
/** D-1101 point 7 (the designer: "lack of prestige should not prevent options taht cost 0 presiget such as laborer place"): free Prestige
 *  covers a cost; a cost of 0 is always covered, even with Prestige held under the in-use list (free below 0). */
export const prestigeCovers = (cost: number, free: number): boolean => cost <= 1e-9 || cost <= free + 1e-9;

/** D-1103 point 1037: a Prestige building's entry (its research, upgrades, gold levels) costs nothing while the company is Prestige-short. */
const shielded = (e: GameState['base']['prestige']['entries'][number]): boolean => isPrestigeBuilding(e.building);
/** The Prestige the entries that can dim hold: in use, less the Prestige buildings' entries (they never dim, point 1037). */
export const prestigeDimmable = (s: GameState): number => s.base.prestige.entries.reduce((a, e) => a + (e.disabled || shielded(e) ? 0 : e.cost), 0);

/**
 * Each entry's efficiency from the shortfall (held below in use), newest first: D-0292 "6 short on a 30 entry leaves 80%";
 * a bigger shortfall takes it to 0% and carries the rest to the one before (D-0308). A disabled entry runs at 0% (D-0307).
 * D-1103 point 1037 (the designer: "when prestige is negative, do NOT disable prestige buildings. instead, make all prestige buildings
 * cost zero prestige"): while short, a Prestige building's entries cost 0 and run at full; the shortfall is the rest's over held.
 */
export function entryEffs(entries: GameState['base']['prestige']['entries'], held: number): number[] {
  let short = entries.reduce((a, e) => a + (e.disabled || shielded(e) ? 0 : e.cost), 0) - held;
  const out = entries.map(() => 1);
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]!;
    if (e.disabled) { out[i] = 0; continue; }
    if (shielded(e)) continue;
    if (short > 0) { out[i] = Math.max(0, 1 - short / e.cost); short -= e.cost; }
  }
  return out;
}

/**
 * Sets every entry's eff and every building's eff. D-0292: an entry's efficiency scales everything IT unlocked, so a building
 * runs at its research entry's efficiency (the research unlocked the building); an upgrade entry scales only its own node and
 * what hangs after it (nodeEffs, activeNodes), never its building's older unlocks (prestige.md Open details "Efficiency on a
 * building"; a dimmed Tier 3 once switched the whole Mess Hall off, and Food with it).
 */
export function applyEff(s: GameState): void {
  // D-1103 point 612: a week on grace dims nothing (entries at full; a disabled one stays dark)
  const es = s.base.prestige.entries, effs = entryEffs(es, s.base.prestige.grace?.on ? Infinity : s.base.prestige.held);
  es.forEach((e, i) => { e.eff = effs[i]!; });
  for (const b of Object.values(s.base.buildings)) b.eff = es.find(e => e.kind === 'research' && e.building === b.name)?.eff ?? 1;
}

/** Is an upgrade entry dark: disabled (D-0307), or dimmed to 0% (D-0292: 0% is what Disable gives, so they act alike). */
const darkEntry = (e: GameState['base']['prestige']['entries'][number]): boolean => e.disabled || e.eff <= 1e-9;

/**
 * Each active node's efficiency (D-0292: an upgrade's efficiency scales what it unlocked, and a node unlocked after a dimmed one
 * runs no better than it): its own enabled, lit copies' mean entry efficiency, at most its parent's. Nodes with no entry run at 1.
 * The building's research efficiency (b.eff) applies on top, to everything.
 */
export function nodeEffs(s: GameState, b: BuildingState): Record<string, number> {
  const own: Record<string, number[]> = {};
  for (const e of s.base.prestige.entries) if (e.kind === 'upgrade' && e.building === b.name && e.node && !darkEntry(e)) (own[e.node.split('#')[0]!] ??= []).push(e.eff);
  const out: Record<string, number> = {};
  for (const n of treeOf(b.name)) {
    const xs = own[n.id], mine = xs?.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 1;
    out[n.id] = Math.min(mine, n.parent === 'b' ? 1 : (out[n.parent] ?? 1));
  }
  return out;
}
/** The tier steps a building runs, each weighted by its node's efficiency: activeTier when nothing is dimmed (Tier 1 counts 1). */
export function tierWeight(act: Record<string, number>, ne: Record<string, number>): number {
  let w = 1;
  for (let t = 2; t <= activeTier(act); t++) w += ne[`t${t}`] ?? 1;
  return w;
}
/** The Effectiveness steps a building runs: its tier-1 step (STEP1_NODE, once bought) and the steps to tier 2-4, each at its node's efficiency (4 at tier 4 with all lit). */
export const effSteps = (act: Record<string, number>, ne: Record<string, number>): number => tierWeight(act, ne) - 1;

/** Entries that would lose efficiency if held became `held` (the warning before a relic move or End week, D-0292, D-0308). */
export function dimsAt(s: GameState, held: number): { label: string; eff: number }[] {
  const es = s.base.prestige.entries, effs = entryEffs(es, held);
  return es.flatMap((e, i) => (effs[i]! < e.eff - 1e-9 ? [{ label: e.label, eff: Math.round(effs[i]! * 100) / 100 }] : []));
}

// ------------------------------------------------------------ the tree's active nodes (D-0307: Disable darkens the subtree)

/** Active copies of each node: bought, its entry enabled and lit (above 0%), and its parent active (a dark upgrade darkens everything after it, D-0307). */
export function activeNodes(s: GameState, b: BuildingState): Record<string, number> {
  const off: Record<string, number> = {};
  for (const e of s.base.prestige.entries) if (e.kind === 'upgrade' && e.building === b.name && darkEntry(e)) { const id = e.node!.split('#')[0]!; off[id] = (off[id] ?? 0) + 1; }
  const act: Record<string, number> = {};
  for (const n of treeOf(b.name)) {
    let on = (b.nodes[n.id] ?? 0) - (off[n.id] ?? 0);
    // a repeatable node's copies that opened at a tier now dark go dark with it (tier nodes come first in the tree)
    if (n.copyTiers && on > 0) { const t = activeTier(act); on = Math.min(on, Array.from({ length: on }, (_, k) => copyTier(n, k)).filter(x => x <= t).length); }
    if (on > 0 && (n.parent === 'b' || (act[n.parent] ?? 0) > 0)) act[n.id] = on;
  }
  return act;
}
/** The tier the building runs at: its owned tier steps, as far as the chain is enabled. */
export function activeTier(act: Record<string, number>): number {
  return act.t4 ? 4 : act.t3 ? 3 : act.t2 ? 2 : 1;
}
/** Job slots usable this week: Build's slots plus enabled purchased copies (D-0303, D-0349). */
/** D-0760: the tier a building stands at from its active nodes (a dark tier step counts as not reached). */
const tierOf = (act: Record<string, number>): number => 1 + ['t2', 't3', 't4'].filter(t => (act[t] ?? 0) > 0).length;
/** D-0760: the tier at which a building's worker places open (P.base.placeTier; 1 for every other building). */
export const placeTier = (building: string): number => P.base.placeTier[building] ?? 1;
/** A Job's usable places: its base place and the bought ones; D-1016 (amends D-0760): a Morale building's worker places none before its
 *  place upgrade runs (PLACE_NODE), D-0780: the Market's Trader none below its place tier;
 *  D-0799: the Patient beds none before the Patient beds upgrade runs. */
export const activeSlots = (act: Record<string, number>, job: number, building: string): number => {
  const kind = JOBS[building]?.[job]?.kind;
  if ((kind === 'worker' && (hasPlaceNode(building) ? !act[PLACE_NODE] : tierOf(act) < placeTier(building))) || (kind === 'patient' && !act[BEDS_NODE])) return 0;
  return baseSlots(building, job) + (act[`slot${job}`] ?? 0);
};

// ------------------------------------------------------------ the relic each unit holds (D-1179; relics.md)

/** D-1103 point 1082: the Terror screen (the thralls' breakdown and dreads) is listed once the company holds a thrall or the Prison stands. */
export const terrorOpen = (s: GameState): boolean => s.roster.thralls.length > 0 || !!s.base.buildings['Prison'];
/** D-1179 (D-1103 point 703): building the Reliquary opens the Relic menu; before it a relic waits in the stock or sells. */
export const relicMenuOpen = (s: GameState): boolean => !!s.base.buildings[RELIQUARY];
/** D-1179: thralls hold a relic from the Reliquary's tier P.slots.thrallTier (D-1103 point 1228: 1, its build, as mercs). */
export const thrallRelicsOpen = (s: GameState): boolean => (s.base.buildings[RELIQUARY]?.tier ?? 0) >= P.slots.thrallTier;
/** The units that can hold a relic now: every merc once the menu is open, every thrall from the Reliquary's tier 2 (never a captive). */
export const relicHolders = (s: GameState): Merc[] => [...(relicMenuOpen(s) ? s.roster.mercs : []), ...(thrallRelicsOpen(s) ? s.roster.thralls : [])];
/** Can this unit hold a relic now? */
export const canHoldRelic = (s: GameState, unit: string): boolean => relicHolders(s).some(u => u.id === unit);
/** The relic a unit holds, if any (Relic.holder is the one source of truth). */
export const relicOf = (s: GameState, unit: string): Relic | undefined => s.roster.relics.find(r => r.holder === unit);
/** The unit holding a relic, if any. */
export const holderOf = (s: GameState, r: Pick<Relic, 'holder'>): Merc | undefined => (r.holder ? allUnits(s).find(u => u.id === r.holder) : undefined);
/** D-1103 point 1033 (was point 701's next week): a relic given works at once, from the week it was given in. */
export const worksFrom = (r: Pick<Relic, 'given'>): number => r.given ?? 0;
/** Does a held relic work this week (its holder can hold it and the week it was given is past)? */
export const relicWorks = (s: GameState, r: Relic): boolean => !!r.holder && s.week >= worksFrom(r) && canHoldRelic(s, r.holder);
/** The relics that work now (they count for Prestige, the Museum and the unit's effect and Morale). */
export const relicsInUse = (s: GameState): Relic[] => s.roster.relics.filter(r => relicWorks(s, r));

/**
 * D-1022, D-1179, D-1237: keep each unit's `worn` (its relic's mods, roster relicEffect, x the Reliquary's Effectiveness) in step with
 * Relic.holder and the week: step() calls it after every command. A relic whose holder left (or can no longer hold one) goes back to
 * the stock (D-1179: "A unit that leaves drops its relic back into stock"). Its HP moves by the max HP's change (a Hardy or HP mod), so a
 * merc at max stays at max and none is left above it (D-0432).
 */
export function syncWorn(s: GameState): void {
  const can = new Set(relicHolders(s).map(u => u.id));
  for (const r of s.roster.relics) if (r.holder && !can.has(r.holder)) { r.holder = null; delete r.given; }
  const by = new Map<string, Relic>();
  for (const r of relicsInUse(s)) by.set(r.holder!, r);
  for (const m of [...s.roster.mercs, ...s.roster.thralls, ...s.roster.met]) {
    const r = by.get(m.id), before = maxHp(m);
    if (r) m.worn = relicEffect(r, m, reliquaryE(s)); // D-1237: its mods x the Reliquary's Effectiveness
    else if (m.worn) delete m.worn;
    // D-0432: HP follows a CON change by the max's change (D-0305: max between quests stays max), never above the max nor below 1
    const d = maxHp(m) - before;
    if (d && m.hp) m.hp = Math.max(1, Math.min(maxHp(m), m.hp + d));
  }
}

// ------------------------------------------------------------ building mods and worker output (D-0302, D-0303)

/** Building mods (they add up, D-0302): the gold levels (D-0491, D-1018: each at its Prestige entry's efficiency), each tier step (small, D-0643), running toggles (`togglesRun`: their shown Effectiveness summed, each at its node's efficiency; the bulk). D-1179: no building relic. */
export function buildingMods(s: GameState, b: BuildingState, act: Record<string, number>, togglesRun: number): number {
  return sumMods(buildingModParts(s, b, act, togglesRun));
}
/** D-1018: a building's gold levels, each counted at its entry's efficiency (held like every Prestige cost, D-0292: a shortfall
 *  dims the newest first; a disabled level adds nothing). */
const levelEffs = (s: GameState, b: BuildingState): number =>
  s.base.prestige.entries.reduce((a, e) => a + (e.kind === 'level' && e.building === b.name && !e.disabled ? e.eff : 0), 0);
/** The building mods one by one, in the order they add (gold levels, tier steps, running toggles): wp.ts lists them as the building's Effectiveness parts.
 *  `togglesRun`: the running toggles' shown Effectiveness summed (wp.ts toggleShown at each one's step, D-1023, D-1024), each at its node's efficiency. */
export function buildingModParts(s: GameState, b: BuildingState, act: Record<string, number>, togglesRun: number): { label: string; value: number; source: string }[] {
  if (!hasEff(b.name)) return []; // D-0300: housing has no effectiveness upgrades (D-1136: the Dormitory has, as Quarters' building)
  const ne = nodeEffs(s, b); // D-0292: each upgrade's mod at its own efficiency
  return [
    { label: 'Gold levels', value: P.base.goldBranch.pct * levelEffs(s, b), source: `${b.goldLevels ?? 0} gold level${b.goldLevels === 1 ? '' : 's'}` },
    { label: 'Tier steps', value: P.base.tierStepMod * effSteps(act, ne), source: `tier ${activeTier(act)}` },
    { label: 'Switched-on goods', value: togglesRun, source: 'goods consumed for more output' },
    // D-1122 (D-1103 point 368): the T5 upgrade, bought behind its blueprint, +10% flat at its node's efficiency
    ...(act[T5_NODE] ? [{ label: 'T5 upgrade', value: P.factions.t5Mod * (ne[T5_NODE] ?? 1), source: 'its blueprint' }] : []),
    ...uniqueParts(s, b.name), // D-1103 point 1189: a Prestige building's unique bonus
  ];
}
/** D-1103 point 1189: a Prestige building's unique bonus as an Effectiveness part (base/bonus.ts), what it reads in words. */
function uniqueParts(s: GameState, name: string): { label: string; value: number; source: string }[] {
  const u = isPrestigeBuilding(name) ? uniqueBonus(s, name) : null;
  return u ? [{ label: 'Unique bonus', value: u.eff, source: `${u.words}: ${u.now}` }] : [];
}
/** The mods' sum, left to right (the order the parts list them). */
export const sumMods = (parts: { value: number }[]): number => parts.reduce((a, p) => a + p.value, 0);

/** The Job as this worker works it: the Job itself, but a Trainer at the Training Ground or the Training Pit the skill its lesson teaches with (D-1094 point 32:
 *  "each Trainer works at the skill it teaches"; Obedience on Intimidation; D-1244: a conversion on Intimidation to make a thrall, on its best
 *  work skill to win one over, so its Job XP goes there); a Trainer with no lesson its Job's skill. */
export const workJob = (s: GameState, building: string, j: JobDef, m: Merc): JobDef => {
  if ((building === 'Training Ground' || building === 'Training Pit') && j.kind === 'worker') {
    const l = (s.base.lessons ?? []).find(x => x.building === building && x.trainer === m.id);
    if (l) return { ...j, skill: l.convert ? convertSkill(m, l.convert) ?? j.skill : teacherSkill(l.skill) };
  }
  return j;
};
/** Does the building have a worker Job (its output's)? The Captive Yard has none: it serves Wellbeing with nobody in it (D-1188: its Warden went). */
export const hasWorkerJob = (name: string): boolean => (JOBS[name] ?? []).some(j => j.kind === 'worker');

/**
 * D-0302: W = 1 + 0.35 × (skill − 1), at the Job's skill as D-0325 reads it (effective level × the attribute's 5% a point (D-0346),
 * after the Morale cap, unrounded: roster `effLevel`), floor 1.
 */
export function workerW(m: Merc, j: JobDef): number {
  return j.skill ? workW(Math.max(1, effLevel(m, j.skill))) : 0;
}
/** Worker mods (they add up, D-0302): Diligent/Lazy (D-0298), a wanted theme trait (base.md Open details). D-0325: the attribute is in W now. */
export function workerMods(m: Merc, _j: JobDef, b: BuildingState, s?: GameState): number {
  let mod = (hasTrait(m, 'Diligent') ? P.base.diligentMod : 0) + (hasTrait(m, 'Lazy') ? P.base.lazyMod : 0);
  if (b.theme?.traits.some(t => hasTrait(m, t))) mod += P.base.wantedTraitMod;
  mod += m.worn?.work?.[b.name] ?? 0; // D-1237: a building mod, +6% a star on the unit's own work there
  return mod + tieWork(s, m.id, b); // D-1123 (point 442): a friend at work there +1%, a rival +3%, for those two only
}

/**
 * D-0298, D-0299, D-0305: can this unit take this Job? merc-only / thrall-only, a specific or battle skill held (a common
 * skill: anyone), the Patient Job takes injured mercs, a Trainee Job its kind.
 */
export function canWork(m: Merc, j: JobDef): boolean {
  if (m.captive) return false; // D-0428: a captive in the pens holds no Job (never idles a merc or fills a labor slot, E-0028)
  if (j.who === 'merc' && m.thrall) return false;
  if (j.who === 'thrall' && !m.thrall) return false;
  if (j.kind === 'patient') return m.injuries.length > 0; // D-1103 point 1124: a thrall hurt on a quest takes a bed too (was mercs only)
  if (j.kind === 'trainee') return true;
  return !j.skill || !!j.anyHand || (COMMON_SKILLS as readonly string[]).includes(j.skill) || !!m.skills[j.skill]; // D-0298: a common skill, anyone; D-0866: the Gladiator's Melee, any thrall (none: the unskilled floor)
}
export const jobsOf = (name: string): JobDef[] => JOBS[name] ?? [];

/** D-0842, D-0844: who can take a Job, read from JobDef.who: the words (the text UI, the tips, a refused unit's reason) and the kinds whose icon (WHO_GLYPH) the GUI shows. */
export interface JobWho { text: 'mercs or thralls' | 'mercs only' | 'thralls only'; kinds: ('merc' | 'thrall')[] }
export function jobWho(j: JobDef): JobWho {
  const kinds: JobWho['kinds'] = j.who === 'any' ? ['merc', 'thrall'] : [j.who];
  return { text: j.who === 'any' ? 'mercs or thralls' : j.who === 'merc' ? 'mercs only' : 'thralls only', kinds };
}
/** The units a Job refuses for what they are (a thrall from a mercs-only Job, a merc from a thralls-only one); the reason is jobWho's text. */
export const whoRefused = (s: GameState, j: JobDef): Merc[] => (j.who === 'any' ? [] : allUnits(s).filter(m => (j.who === 'merc') === !!m.thrall));
/** Where a unit is picked for a Job, the units it refuses with the reason (D-0842): "Can't take it: Ulla, Bors (mercs only)", four names then
 *  "and n more"; '' when it refuses nobody. Both UIs print it under the Job's picks. */
export function whoRefusedText(s: GameState, j: JobDef): string {
  const r = whoRefused(s, j);
  return r.length ? `Can't take it: ${r.slice(0, 4).map(m => m.name).join(', ')}${r.length > 4 ? ` and ${r.length - 4} more` : ''} (${jobWho(j).text})` : '';
}

// ------------------------------------------------------------ costs against the stock

/** WP worth of a cost's materials in stock (every listed good counted). */
export const materialWp = (s: GameState, mats: string[]): number => mats.reduce((a, g) => a + (s.stock[g] ?? 0) * goodValue(g), 0);
/** D-1136 (FT-048: no "a or b"): each listed material pays an even share of a cost's WP; the WP the stock covers is each good's
 *  share or what it holds, the lower, summed (so a cost is met only when every material holds its share). */
export const materialShare = (mats: readonly string[], wp: number): number => (mats.length ? wp / mats.length : 0);
export const coveredWp = (s: Pick<GameState, 'stock'>, mats: readonly string[], wp: number): number =>
  mats.reduce((a, g) => a + Math.min(materialShare(mats, wp), (s.stock[g] ?? 0) * goodValue(g)), 0);
/** D-1136: the units of each material a cost takes (its WP share over the good's value). */
export const materialUnits = (mats: readonly string[], wp: number): { good: string; units: number }[] =>
  mats.map(g => ({ good: g, units: materialShare(mats, wp) / goodValue(g) }));

/**
 * The units of a cost's seed the stock lacks (balance.md "Seed": 3 units of the good; base.md: it comes from a quest drop or the
 * Market's stall). D-1103 point 617 ("game should not autobuy missing resoures when upgrading"; "(1) upgrades dont autobuy,
 * correct."): a missing seed is a goods shortfall like a material's: the player gets it first, never paid in gold by the purchase.
 */
export function seedShort(s: Pick<GameState, 'stock'>, c: { seed?: Cost['seed'] }): number {
  const missing = c.seed ? c.seed.units - (s.stock[c.seed.good] ?? 0) : 0;
  return missing > 1e-9 ? missing : 0;
}
const r1 = (x: number): number => Math.round(x * 10) / 10;
/** What a cost is short of: Prestige, gold, goods (materials), the seed ("3 grain (the seed)", D-1103 point 617); [] if affordable. */
export function shortOf(s: GameState, c: Cost): string[] {
  const out: string[] = [];
  if (!prestigeCovers(c.prestige, prestigeFree(s))) out.push('Prestige');
  if (c.gold > s.gold) out.push('gold');
  if (c.wp > coveredWp(s, c.materials, c.wp) + 1e-9) out.push(c.materials.join(' + '));
  const ss = seedShort(s, c);
  if (ss) out.push(`${r1(ss)} ${c.seed!.good} (the seed)`);
  return out;
}
/** Pay gold and goods (never refunded, D-0307, D-0308): D-1136, each material its even share of the WP. The Prestige is held by the entry. */
export function pay(s: GameState, c: Cost): void {
  s.gold -= c.gold; // D-1103 point 617: never a missing good's price (shortOf refuses a cost short of its seed)
  for (const { good: g, units } of materialUnits(c.materials, c.wp)) s.stock[g] = (s.stock[g] ?? 0) - Math.min(s.stock[g] ?? 0, units);
  if (c.seed) s.stock[c.seed.good] = Math.max(0, (s.stock[c.seed.good] ?? 0) - c.seed.units);
  for (const g of Object.keys(s.stock)) if (Math.abs(s.stock[g]!) < 1e-9) s.stock[g] = 0;
}
/**
 * A cost as one line in game words (D-0491, ui-language.md section 4): "◆3 · wood 2 · 25 g · water 3 (seed, in stock)". One
 * material shows its units (the work cost at the good's value, as pay() draws it); several show their work worth ("iron/clay worth
 * 42.8"). With the state, it adds what is held when short, the seed's too (D-1103 point 617: a short seed is short, never bought).
 */
export function costText(c: Cost, s?: GameState): string {
  const parts: string[] = [];
  if (c.prestige) parts.push(`◆${c.prestige}`);
  // D-1136: every material its own units (both required)
  if (c.wp && c.materials.length) for (const { good: g, units: need } of materialUnits(c.materials, c.wp)) {
    const have = s ? s.stock[g] ?? 0 : Infinity;
    parts.push(`${g} ${r1(need)}${have < need - 1e-9 ? ` (have ${r1(have)})` : ''}`);
  } else if (c.wp) parts.push(`work worth ${r1(c.wp)}`);
  if (c.gold) parts.push(`${c.gold} g`);
  if (c.seed) {
    const ss = s ? seedShort(s, c) : 0;
    parts.push(`${c.seed.good} ${c.seed.units} (the seed${!s ? '' : ss ? `; short: ${r1(ss)} ${c.seed.good}` : ', in stock'})`);
  }
  return parts.join(' · ') || 'free';
}
