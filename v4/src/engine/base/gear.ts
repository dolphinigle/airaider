// Materials, kits, the Forge and the hone. design/equipment.md (D-0135 → D-0197, D-0137, D-0139 → D-0197, D-0141, D-0143, D-0144, D-0155).
// The engine rolls everything; the AI only names and flavors materials and kits (fallback names in src/engine/text).

import { P } from '../params';
import * as R from '../rng';
import type { RngState } from '../rng';
import type { Campaign, GameState, Kit, KitMod, Material, Ticket, Unit } from '../types';
import { ability } from '../data/abilities';
import { applyMods } from '../data/abilityMods';
import { KIT_MOD_LIST, KIT_MODS, MATERIAL_TRAITS, fitInfo, type KitModDef } from '../data/kitmods';
import { ownSkills, rebuild } from '../campaign/career';
import * as T from '../text';
import { forgePrice, gearMax } from './economy';

const B = P.base;

export const nextId = (camp: Campaign): number => { camp.nextId = (camp.nextId ?? 1) + 1; return camp.nextId - 1; };

/** material traits: count from the ticket (1–3, D-0144), the traits engine-picked from a deal of count + 2 (the AI's pick in step 4, D-0143) */
export function rollMaterial(r: RngState, camp: Campaign, t: Ticket, dealt?: string[]): Material {
  const count = Number(t.facts.traits ?? 1), star = t.star + Number(t.facts.bonus ?? 0), level = Number(t.facts.level ?? t.level ?? 1);
  const deal = R.shuffle(r, MATERIAL_TRAITS).slice(0, count + 2), traits = deal.slice(0, count);
  dealt?.push(...deal); // the AI's menu (step 4)
  return { id: nextId(camp), name: T.materialName(traits, Math.min(5, star)), level, star: Math.min(5, star), traits };
}
/** a material ticket's trait count, 1: 45% · 2: 40% · 3: 15%, independent of star (D-0144) */
export const rollTraitCount = (r: RngState): number => R.weighted(r, B.traitCount, x => x[1])[0];
/** a pull lands on the floor or a few half stars above (E-0013 C2: 60 / 25 / 10 / 5) */
export const rollPullStep = (r: RngState): number => R.weighted(r, B.pullSteps, x => x[1])[0];

/** D-0141: mod count by material star (half stars have their own rows) */
export function rollModCount(r: RngState, star: number): number {
  const row = B.modCount[Math.round(star * 2) / 2] ?? B.modCount[1]!;
  return R.weighted(r, row.map((_, i) => i), i => row[i]!);
}

/** every ability the merc has or will reveal (D-0104: all five per battle skill pre-rolled), for "mods that fit the merc" */
export function mercFit(u: Unit): ReturnType<typeof fitInfo> {
  const info = u.career?.info;
  const pre = (info?.battle ?? []).flatMap(k => (k.abilities ?? []).map(pa => applyMods(ability(pa.id), pa.mods)));
  return fitInfo([...u.abilities, ...pre], info?.bloodline ?? null);
}

/**
 * The engine rolls the mods among those that fit the merc, weighted by the material's traits: every fitting mod weight 1, each trait
 * adds +10 split among its fitting mods; one weighted draw per mod, no mod twice (D-0139 → D-0197).
 */
export function rollKitMods(r: RngState, u: Unit, traits: string[], n: number): KitMod[] {
  const skills = ownSkills(u), pool = kitModPool(u);
  const w = new Map<KitModDef, number>(pool.map(m => [m, 1]));
  for (const t of traits) { const own = pool.filter(m => m.trait === t); for (const m of own) w.set(m, w.get(m)! + B.traitWeight / own.length); }
  const out: KitMod[] = [];
  while (out.length < n && w.size) {
    const m = R.weighted(r, [...w.keys()], x => w.get(x)!);
    w.delete(m);
    out.push(m.skill ? { id: m.id, skill: R.pick(r, skills) } : { id: m.id });
  }
  return out;
}

/** the kit mods that fit the merc (D-0139 → D-0197): the pool the forge draws from */
export function kitModPool(u: Unit): KitModDef[] {
  const f = mercFit(u), skills = ownSkills(u);
  return KIT_MOD_LIST.filter(m => (!m.fits || m.fits(f)) && (!m.skill || skills.length));
}

/** what forging this material for this merc would make, before the rolls: for the GUI's anvil preview (one place for the rule) */
export interface ForgePreview {
  level: number; star: number; price: number; capped: boolean;  // capped: the material's level is above the Forge's highest kit level
  modOdds: number[];                                           // D-0141: % chance of 0, 1, 2 … mods by the material's star
  pool: KitModDef[];                                           // every mod that fits the merc
  favoured: KitModDef[];                                       // the fitting mods the material's traits weight up
}
export function forgePreview(state: Pick<GameState, 'campaign'>, materialId: number, mercId: string): ForgePreview | null {
  const camp = state.campaign, m = camp?.materials?.find(x => x.id === materialId), u = camp?.roster.find(x => x.id === mercId);
  if (!camp || !m || !u) return null;
  const level = Math.min(m.level, gearMax(camp)), pool = kitModPool(u);
  return {
    level, star: m.star, price: forgePrice(level, m.star), capped: m.level > level,
    modOdds: [...(B.modCount[Math.round(m.star * 2) / 2] ?? B.modCount[1]!)],
    pool, favoured: pool.filter(md => m.traits.includes(md.trait)),
  };
}

/** the kit a material makes for this merc: level from the material (≤ the Forge's highest gear level), star and mods rolled */
export function makeKit(r: RngState, camp: Campaign, u: Unit, m: Material): Kit {
  const n = rollModCount(r, m.star);
  return { id: `k${nextId(camp)}`, name: T.kitName(m.name), level: Math.min(m.level, gearMax(camp)), star: m.star, mods: rollKitMods(r, u, m.traits, n), traits: [...m.traits] };
}

/** wear a kit: the old one goes to the locker; over the locker size (4 incl. the worn one) the lowest-level spare is scrapped */
export function wearNew(u: Unit, k: Kit): string | null {
  const c = u.career!, spares = (c.locker ??= []);
  if (u.kit) spares.push(u.kit);
  u.kit = k;
  let scrapped: string | null = null;
  while (spares.length > B.locker - 1) {
    const low = spares.reduce((a, b) => (b.level < a.level ? b : a));
    spares.splice(spares.indexOf(low), 1);
    scrapped = low.name;
  }
  rebuild(u);
  return scrapped;
}

/** swap the worn kit with a spare (free between quests) */
export function wear(u: Unit, kitId: string): void {
  const spares = u.career!.locker ?? [], i = spares.findIndex(k => k.id === kitId);
  if (i < 0) return;
  const k = spares.splice(i, 1)[0]!;
  if (u.kit) spares.push(u.kit);
  u.kit = k;
  rebuild(u);
}

/** hone success by the kit's star: 1★ 70% … 5★ 10%; half stars between (D-0137) */
export function honeChance(star: number): number {
  const lo = Math.floor(star), hi = Math.ceil(star), o = B.honeOdds;
  return lo === hi ? o[lo]! : (o[lo]! + o[hi]!) / 2;
}
/** a hone: +1 kit level keeping star and mods, or the kit is destroyed; no pity (D-0137). Returns the line. */
export function hone(r: RngState, camp: Campaign, u: Unit, kitId: string): string {
  const worn = u.kit?.id === kitId, spares = u.career!.locker ?? [];
  const k = worn ? u.kit! : spares.find(x => x.id === kitId)!;
  if (R.chance(r, honeChance(k.star))) {
    k.level = Math.min(k.level + 1, gearMax(camp));
    if (worn) rebuild(u);
    return `⚒ The hone holds! ${u.name}'s ${k.name} is now Lv ${k.level}.`;
  }
  if (worn) { // the best spare goes on; with none, the merc fights with no kit (cap at kit level 0)
    const best = spares.length ? spares.reduce((a, b) => (b.level > a.level ? b : a)) : null;
    if (best) spares.splice(spares.indexOf(best), 1);
    if (best) u.kit = best; else delete u.kit;
    rebuild(u);
  } else spares.splice(spares.indexOf(k), 1);
  return `💥 The hone fails. ${u.name}'s ${k.name} shatters.`;
}

export const kitModsText = (k: Kit): string => (k.mods.length ? k.mods.map(m => (m.skill ? `+2 ${m.skill}` : KIT_MODS[m.id]?.text ?? m.id)).join(', ') : 'no mods');
