// engine/base/rules.ts: reading the base's state: which nodes are active, tiers, building mods, efficiency and the shortfall,
// Prestige in use and free, costs against the stock, Job eligibility and worker output, relic slots and their score.
// Design: base.md ("Work points and output", "Jobs and worker slots", "Relic slots"), prestige.md ("Spending, shortfall and Disable").

import { P, workW } from '../params';
import { COMMON_SKILLS, JOBS, type JobDef, type SkillName } from '../data';
import type { BuildingState, GameState, Merc, Relic, RelicSlotRef, Want } from '../types';
import { effLevel, hasTrait } from '../roster';
import { allUnits } from '../util';
import { baseSlots, copyTier, goodValue, isHousing, treeOf, RELIC_NODE, type Cost } from './tree';

// ------------------------------------------------------------ the base's own goods (E-0039 round 2)

/**
 * Goods the base uses or builds with: last week's used goods and the build materials up to its next tier step (base.md
 * "Material rung"). Market goods wares and quest goods drops lean to these (quests.md Open details "Market quality",
 * "Goods drops"), so gold and quests can feed what the base is short of.
 */
export function ownGoods(s: GameState): Set<string> {
  const top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  return new Set([...Object.entries(s.base.flows).filter(([, f]) => f.used > 0).map(([g]) => g), ...P.base.costMaterials.slice(0, top + 1).flat()]);
}

// ------------------------------------------------------------ Prestige: in use, free, efficiency (D-0292, D-0307, D-0308)

/** Prestige held by the in-use list's enabled entries (prestige.md). */
export const prestigeInUse = (s: GameState): number => s.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
export const prestigeFree = (s: GameState): number => s.base.prestige.held - prestigeInUse(s);

/**
 * Each entry's efficiency from the shortfall (held below in use), newest first: D-0292 "6 short on a 30 entry leaves 80%";
 * a bigger shortfall takes it to 0% and carries the rest to the one before (D-0308). A disabled entry runs at 0% (D-0307).
 */
export function entryEffs(entries: GameState['base']['prestige']['entries'], held: number): number[] {
  let short = entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0) - held;
  const out = entries.map(() => 1);
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]!;
    if (e.disabled) { out[i] = 0; continue; }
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
  const es = s.base.prestige.entries, effs = entryEffs(es, s.base.prestige.held);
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
export const activeSlots = (act: Record<string, number>, job: number, building: string): number => baseSlots(building, job) + (act[`slot${job}`] ?? 0);

// ------------------------------------------------------------ relic slots (D-0299, D-0300, mercs.md "Relic slots and the rating")

/** The one relic-slot upgrade, bought and enabled, opens every building's slot (base.md Open details). */
export const relicSlotsOpen = (s: GameState): boolean =>
  s.base.relicSlots && s.base.prestige.entries.some(e => e.node === RELIC_NODE && !e.disabled);
/** Is this slot open? Buildings: the global node (housing has its slots in its rooms); rooms/cells: the housing relic node. */
export function slotOpen(s: GameState, slot: RelicSlotRef): boolean {
  if (slot.kind === 'building') return !!s.base.buildings[slot.building] && !isHousing(slot.building) && relicSlotsOpen(s);
  const h = s.base.buildings[slot.kind === 'room' ? 'Dormitory' : 'Captive Quarters'];
  return !!h && slot.index < h.rooms.length && (activeNodes(s, h).relic ?? 0) > 0;
}
export const sameSlot = (a: RelicSlotRef, b: RelicSlotRef): boolean => JSON.stringify(a) === JSON.stringify(b);
/** The relic in a slot, if any (Relic.slot is the one source of truth, types/base.ts). */
export const relicIn = (s: GameState, slot: RelicSlotRef): Relic | undefined => s.roster.relics.find(r => r.slot && sameSlot(r.slot, slot));

/** The wants of a slot: a building's own, a room's or cell's from its occupant (D-0299). */
export function slotWants(s: GameState, slot: RelicSlotRef): Want[] {
  if (slot.kind === 'building') return s.base.buildings[slot.building]?.relicWants ?? [];
  const h = s.base.buildings[slot.kind === 'room' ? 'Dormitory' : 'Captive Quarters'];
  const occ = h?.rooms[slot.index]?.occupant;
  return (occ && allUnits(s).find(u => u.id === occ)?.wants) || [];
}
/** mercs.md: score = Craftsmanship stars + every wanted quality's stars + the Type and subtype matches (P.roster.relicMatch each). */
export function slotScore(r: Relic, wants: Want[]): number {
  let score = r.craftsmanship;
  for (const w of wants) {
    if (w.group === 'Type' && w.value === r.type) score += P.roster.relicMatch;
    else if (w.group === 'Subtype' && w.value === r.subtype) score += P.roster.relicMatch;
    else score += r.qualities.filter(q => q.group === w.group && q.value === w.value).reduce((a, q) => a + q.star, 0);
  }
  return score;
}
/**
 * D-0292: an entry's efficiency scales everything it unlocked, so a relic works at its slot's node: the global Relic slots
 * node for a building's slot, the housing's relic node for a room or cell (prestige.md "Spending, shortfall and Disable"); 0 closed.
 */
export function slotEff(s: GameState, slot: RelicSlotRef): number {
  if (!slotOpen(s, slot)) return 0;
  const housing = slot.kind === 'room' ? 'Dormitory' : 'Captive Quarters';
  const e = s.base.prestige.entries.find(x => (slot.kind === 'building' ? x.node === RELIC_NODE : x.building === housing && x.node === 'relic'));
  return e ? e.eff : 1;
}
/** Relics sitting in open slots (they count for Prestige, mods and Morale). */
export const relicsInUse = (s: GameState): Relic[] => s.roster.relics.filter(r => r.slot && slotOpen(s, r.slot));

// ------------------------------------------------------------ building mods and worker output (D-0302, D-0303)

/** Building mods (they add up, D-0302): the tier-1 effectiveness node, each tier step, running toggles (`togglesRun`: their node efficiencies summed), the relic (capped). */
export function buildingMods(s: GameState, b: BuildingState, act: Record<string, number>, togglesRun: number): number {
  if (isHousing(b.name)) return 0; // D-0300: housing has no effectiveness upgrades
  const relic = relicIn(s, { kind: 'building', building: b.name });
  const rel = relic && relicSlotsOpen(s) ? Math.min(P.base.relicModCap, P.base.relicModPerPoint * slotScore(relic, b.relicWants)) * slotEff(s, relic.slot!) : 0;
  const ne = nodeEffs(s, b); // D-0292: each upgrade's mod at its own efficiency
  return (act.eff ? P.base.eff1Mod * (ne.eff ?? 1) : 0) + P.base.tierStepMod * (tierWeight(act, ne) - 1) + P.base.toggleMod * togglesRun + rel;
}

/**
 * D-0302: W = 1 + 0.35 × (skill − 1), at the Job's skill as D-0325 reads it (effective level × the attribute's 5% a point (D-0346),
 * after the Morale cap, gear decimals unrounded: roster `effLevel`), floor 1.
 */
export function workerW(m: Merc, j: JobDef): number {
  const k = jobSkillOf(m, j);
  return k ? workW(Math.max(1, effLevel(m, k))) : 0;
}
/** The skill a unit works a Job at: the Job's own, or for an "any craft skill" Job (D-0409's Artisan) the best it holds by effective level; null for none. */
export function jobSkillOf(m: Merc, j: JobDef): SkillName | null {
  if (j.skill || !j.anyOf) return j.skill;
  let best: SkillName | null = null, lv = -1;
  for (const k of j.anyOf) {
    if (!m.skills[k]) continue;
    const l = effLevel(m, k);
    if (l > lv) { best = k; lv = l; }
  }
  return best;
}
/** Worker mods (they add up, D-0302): Diligent/Lazy (D-0298), a wanted theme trait (base.md Open details). D-0325: the attribute is in W now. */
export function workerMods(m: Merc, _j: JobDef, b: BuildingState): number {
  let mod = (hasTrait(m, 'Diligent') ? P.base.diligentMod : 0) + (hasTrait(m, 'Lazy') ? P.base.lazyMod : 0);
  if (b.theme?.traits.some(t => hasTrait(m, t))) mod += P.base.wantedTraitMod;
  return mod;
}

/**
 * D-0298, D-0299, D-0305: can this unit take this Job? merc-only / captive-only, a specific or battle skill held (a common
 * skill: anyone), the Patient Job takes injured mercs, a Trainee Job its kind.
 */
export function canWork(m: Merc, j: JobDef): boolean {
  if (j.who === 'merc' && m.captive) return false;
  if (j.who === 'captive' && !m.captive) return false;
  if (j.kind === 'patient') return !m.captive && m.injuries.length > 0;
  if (j.kind === 'trainee') return true;
  if (j.anyOf) return j.anyOf.some(k => !!m.skills[k]); // D-0409: the Artisan takes any unit that holds a craft skill
  return !j.skill || (COMMON_SKILLS as readonly string[]).includes(j.skill) || !!m.skills[j.skill]; // D-0298: a common skill, anyone
}
export const jobsOf = (name: string): JobDef[] => JOBS[name] ?? [];

// ------------------------------------------------------------ costs against the stock

/** WP worth of a cost's materials in stock (base.md Open details "Material rung": tier N−1 materials, either listed good). */
export const materialWp = (s: GameState, mats: string[]): number => mats.reduce((a, g) => a + (s.stock[g] ?? 0) * goodValue(g), 0);

/**
 * Gold for the part of a seed the stock lacks, at the Market price (balance.md "Seed": 3 units of the good, Market price if
 * not in stock; base.md: the seed comes from a quest drop or the Market).
 */
export function seedGold(s: GameState, c: Cost): number {
  if (!c.seed) return 0;
  const missing = Math.max(0, c.seed.units - (s.stock[c.seed.good] ?? 0));
  return missing > 1e-9 ? Math.ceil(missing * P.quest.marketMarkup * goodValue(c.seed.good) * P.base.wpToGold) : 0;
}
/** What a cost is short of: Prestige, gold (the seed's Market price included), goods (materials); [] if affordable. */
export function shortOf(s: GameState, c: Cost): string[] {
  const out: string[] = [];
  if (c.prestige > prestigeFree(s) + 1e-9) out.push('Prestige');
  if (c.gold + seedGold(s, c) > s.gold) out.push('gold');
  if (c.wp > materialWp(s, c.materials) + 1e-9) out.push(c.materials.join('/'));
  return out;
}
/** Pay gold and goods (never refunded, D-0307, D-0308): materials drawn in their listed order. The Prestige is held by the entry. */
export function pay(s: GameState, c: Cost): void {
  s.gold -= c.gold + seedGold(s, c); // the seed's missing part at the Market price
  let left = c.wp;
  for (const g of c.materials) {
    if (left <= 1e-9) break;
    const v = goodValue(g), take = Math.min(s.stock[g] ?? 0, left / v);
    s.stock[g] = (s.stock[g] ?? 0) - take;
    left -= take * v;
  }
  if (c.seed) s.stock[c.seed.good] = Math.max(0, (s.stock[c.seed.good] ?? 0) - c.seed.units);
  for (const g of Object.keys(s.stock)) if (Math.abs(s.stock[g]!) < 1e-9) s.stock[g] = 0;
}
/**
 * A cost as one line: "◆3 · 2 WP wood · 25 g · seed 3 flax". With the state, it adds the WP of those materials in stock when
 * short, and the seed's gold at the Market price (E-0039 playtest r2: a 15 g yield upgrade took 75 g, its 60 g seed shown nowhere).
 */
export function costText(c: Cost, s?: GameState): string {
  const parts: string[] = [], r1 = (x: number): number => Math.round(x * 10) / 10;
  if (c.prestige) parts.push(`◆${c.prestige}`);
  const have = s ? materialWp(s, c.materials) : Infinity;
  if (c.wp) parts.push(`${r1(c.wp)} WP of ${c.materials.join('/')}${have < c.wp - 1e-9 ? ` (have ${r1(have)})` : ''}`);
  if (c.gold) parts.push(`${c.gold} g`);
  if (c.seed) {
    const sg = s ? seedGold(s, c) : 0;
    parts.push(`seed ${c.seed.units} ${c.seed.good} ${!s ? '(any short at the Market price)' : sg ? `(short: +${sg} g at the Market price)` : '(in stock)'}`);
  }
  return parts.join(' · ') || 'free';
}
