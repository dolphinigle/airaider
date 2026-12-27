// engine/base/rules.ts: reading the base's state: which nodes are active, tiers, building mods, efficiency and the shortfall,
// Prestige in use and free, costs against the stock, Job eligibility and worker output, the relic each unit holds (D-1179).
// Design: base.md ("Work points and output", "Jobs and worker slots"), relics.md, prestige.md ("Spending, shortfall and Disable").

import { P, workW } from '../params';
import { COMMON_SKILLS, JOBS, tierMaterials, type JobDef, type SkillName } from '../data';
import type { BuildingState, GameState, Merc, Relic } from '../types';
import { convertSkill, effLevel, hasTrait, laidUp, maxHp, relicEffect, reliquaryE, teacherSkill } from '../roster';
import { allUnits } from '../util';
import { T5_NODE } from '../factions/keys';
import { tieWork } from '../relations';
import { uniqueBonus } from './bonus';
import { effParts } from '../events/read';
import { BEDS_NODE, PLACE_NODE, RELIQUARY, hasPlaceNode, baseSlots, copyTier, goodValue, hasEff, isHousing, isPrestigeBuilding, costsPrestige, goldLevelCost, hasGoldBranch, nodeCost, treeOf, type Cost } from './tree';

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
/** D-1103 point 1291 (the designer: "the negative prestige penalty doesnt really work well ... probably just the usual: morale/terror penalty" /
 *  "i think just do it like how terror is scaled off control vs defiance"): while the Prestige held is short of the Prestige in use, every
 *  merc's Morale and every thrall's Terror is scaled by held / in use (0 to 1), as Control / Defiance scales Terror (D-1063); a week on grace
 *  (point 612) is not short. Upgrades never dim. */
export const prestigeShare = (s: GameState): number => {
  const use = prestigeInUse(s), held = s.base.prestige.held;
  return s.base.prestige.grace?.on || held >= use - 1e-9 ? 1 : use > 1e-9 ? Math.max(0, held) / use : 1;
};
export const prestigeInUse = (s: GameState): number => s.base.prestige.entries.reduce((a, e) => a + (shielded(e) ? 0 : e.cost), 0); // point 1289: a Prestige building's entries hold none; point 1291: no Disable, every entry counts
export const prestigeFree = (s: GameState): number => s.base.prestige.held - prestigeInUse(s);
/** D-1101 point 7 (the designer: "lack of prestige should not prevent options taht cost 0 presiget such as laborer place"): free Prestige
 *  covers a cost; a cost of 0 is always covered, even with Prestige held under the in-use list (free below 0). */
export const prestigeCovers = (cost: number, free: number): boolean => cost <= 1e-9 || cost <= free + 1e-9;

/** D-1103 point 1635: an entry outside production (bought while it still cost some) holds no Prestige; point 2793: nor does any build. */
const shielded = (e: GameState['base']['prestige']['entries'][number]): boolean => e.kind === 'research' || !costsPrestige(e.building); // points 1635, 2793
/** D-1103 point 2891 (the designer: "can you fix the save so it just works retroactively?"): every upgrade already bought holds what it would
 *  hold bought today, whatever it cost then. Run as a save loads (mendSave), so a price change reaches a running game. */
export function repriceEntries(s: GameState): void {
  for (const e of s.base.prestige.entries) {
    if (e.kind !== 'upgrade' || !e.node || !costsPrestige(e.building)) continue; // the rest hold none (shielded)
    const [id, copy] = e.node.split('#'), n = treeOf(e.building).find(x => x.id === id);
    if (n) e.cost = nodeCost(e.building, n, copy ? Number(copy) - 1 : 0).prestige;
  }
}
/** D-1103 point 3143: an upgrade renamed since a save was made keeps what was bought (the node, its switch and step, its Prestige entry): building -> [old node, new node, its new name]. */
const NODE_RENAMED: Readonly<Record<string, [string, string, string]>> = { Shrine: ['toggle:Incense', 'toggle:Altar Fire', 'Altar Fire'] };
export function mendNodeNames(s: GameState): void {
  for (const [building, [old, now, label]] of Object.entries(NODE_RENAMED)) {
    const b = s.base.buildings[building];
    for (const r of [b?.nodes, b?.toggles, b?.toggleLevels] as (Record<string, number | boolean> | undefined)[]) if (r && old in r) { r[now] = r[old]!; delete r[old]; }
    for (const e of s.base.prestige.entries) if (e.building === building && e.node === old) { e.node = now; e.label = `${building}: ${label}`; }
  }
}
/** D-1103 points 3025, 3056: a save from before today's gold levels, mended once. A building without toggles loses its levels and a good its own
 *  (production's are its buildings' now), their gold whole back; the other levels get the old price less today's back. goldLevelsV 1: a
 *  save from the few hours a good's levels cost 10 gold ×1.5 (its buildings' levels stay as paid). */
export function mendGoldLevels(s: GameState): void {
  const v = s.base.goldLevelsV ?? 0;
  if (v >= 2) return;
  s.base.goldLevelsV = 2;
  const old = (k: number): number => Math.round(1085 * Math.pow(1.5, k)), goods = (k: number): number => (v ? Math.round(10 * Math.pow(1.5, k)) : old(k));
  for (const b of Object.values(s.base.buildings)) {
    const keep = hasGoldBranch(b.name);
    if (!v) for (let k = 0; k < (b.goldLevels ?? 0); k++) s.gold += old(k) - (keep ? goldLevelCost(b.name, k).gold : 0);
    if (!keep) delete b.goldLevels;
    for (const n of Object.values(b.boosts ?? {})) for (let k = 0; k < n; k++) s.gold += goods(k);
    if (b.boosts) s.base.prestige.entries = s.base.prestige.entries.filter(e => !(e.kind === 'level' && e.building === b.name));
    if (!keep) s.base.prestige.entries = s.base.prestige.entries.filter(e => !(e.kind === 'level' && e.building === b.name));
    delete b.boosts;
  }
}
/** What a shortfall is read against: the Prestige in use (point 1291: nothing dims, so every entry counts alike). */
export const prestigeDimmable = (s: GameState): number => prestigeInUse(s);

/**
 * Each entry's efficiency: 1. D-1103 point 1291 (the designer: "the negative prestige penalty doesnt really work well. i think instead of
 * making the upgrades inactive (probably way too complicated), we have to think of anohter better way" / "probably just the usual:
 * morale/terror penalty"): the dimming of D-0292, D-0308 and point 1037 is gone, and Disable with it; a shortfall scales Morale and
 * Terror instead (prestigeShare). The efficiency plumbing stays, every entry at 1.
 */
export function entryEffs(entries: GameState['base']['prestige']['entries'], _held: number): number[] {
  return entries.map(() => 1); // D-1103 point 1291: nothing dims any more; a shortfall scales Morale and Terror (prestigeShare)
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
  for (const e of es) if (e.kind === 'research') e.cost = 0; // D-1103 point 2793: a build bought while it still cost Prestige gives it back
  es.forEach((e, i) => { e.eff = effs[i]!; });
  for (const b of Object.values(s.base.buildings)) b.eff = es.find(e => e.kind === 'research' && e.building === b.name)?.eff ?? 1;
}

/** Is an upgrade entry dark: disabled (D-0307), or dimmed to 0% (D-0292: 0% is what Disable gives, so they act alike). */
const darkEntry = (_e: GameState['base']['prestige']['entries'][number]): boolean => false; // point 1291: no entry goes dark (no dimming, no Disable)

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
    // D-1103 point 1541: an event's Effectiveness ±points this week (the E-0516 list's row 4)
    ...effParts(s, b.name).map(p => ({ label: p.name, value: p.pts / 100, source: 'an event, this week' })),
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
  if (!rightKind(m, j)) return false;
  if (j.kind === 'patient') return m.injuries.length > 0; // D-1103 point 1124: a thrall hurt on a quest takes a bed too (was mercs only)
  if (laidUp(m)) return false; // D-1103 point 1422: three injuries, a Patient bed only
  if (j.kind === 'trainee') return true;
  return suitsJob(m, j);
}
/** Is the unit the kind the Job takes (merc-only, thrall-only)? */
const rightKind = (m: Merc, j: JobDef): boolean => j.who === 'any' || (j.who === 'thrall') === !!m.thrall;
/** Is a worker Job this unit's to take, whatever its week (hurt or not): its kind and its skill? D-0298: a common skill, anyone; D-0866: the Gladiator's Melee, any thrall (none: the unskilled floor). */
export const suitsJob = (m: Merc, j: JobDef): boolean =>
  rightKind(m, j) && (!j.skill || !!j.anyHand || (COMMON_SKILLS as readonly string[]).includes(j.skill) || !!m.skills[j.skill]);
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
/** What a cost's goods are read from: its WP, its materials and their parts of it (none given: even). */
export type GoodsCost = Pick<Cost, 'wp' | 'materials' | 'shares'>;
/** D-1136 (FT-048: no "a or b"): the WP material `i` of a cost pays: its part (Cost.shares; none: an even split). */
const materialShare = (c: GoodsCost, i: number): number => c.wp * (c.shares?.[i] ?? 1 / c.materials.length);
/** The WP of a cost the stock covers: each good's share or what it holds, the lower, summed (so it is met only when every material holds its share). */
export const coveredWp = (s: Pick<GameState, 'stock'>, c: GoodsCost): number =>
  c.materials.reduce((a, g, i) => a + Math.min(materialShare(c, i), (s.stock[g] ?? 0) * goodValue(g)), 0);
/** D-1136: the units of each material a cost takes (its WP share over the good's value). */
export const materialUnits = (c: GoodsCost): { good: string; units: number }[] =>
  c.materials.map((g, i) => ({ good: g, units: materialShare(c, i) / goodValue(g) }));

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** What a cost is short of: Prestige, gold, goods (materials); [] if affordable. */
export function shortOf(s: GameState, c: Cost): string[] {
  const out: string[] = [];
  if (!prestigeCovers(c.prestige, prestigeFree(s))) out.push('Prestige');
  if (c.gold > s.gold) out.push('gold');
  if (c.wp > coveredWp(s, c) + 1e-9) out.push(c.materials.join(' + '));
  return out;
}
/** Pay gold and goods (never refunded, D-0307, D-0308): D-1136, each material its share of the WP. The Prestige is held by the entry. */
export function pay(s: GameState, c: Cost): void {
  s.gold -= c.gold; // D-1103 point 617: never a missing good's price (shortOf refuses a cost short of its seed)
  for (const { good: g, units } of materialUnits(c)) s.stock[g] = (s.stock[g] ?? 0) - Math.min(s.stock[g] ?? 0, units);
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
  if (c.wp && c.materials.length) for (const { good: g, units: need } of materialUnits(c)) {
    const have = s ? s.stock[g] ?? 0 : Infinity;
    parts.push(`${g} ${r1(need)}${have < need - 1e-9 ? ` (have ${r1(have)})` : ''}`);
  } else if (c.wp) parts.push(`work worth ${r1(c.wp)}`);
  if (c.gold) parts.push(`${c.gold} g`);
  return parts.join(' · ') || 'free';
}
