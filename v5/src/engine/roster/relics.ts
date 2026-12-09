// engine/roster/relics: relics roll mods (D-1236, D-1237; D-1103 points 985-994; docs/design/relics.md). A relic Unknown reveals a relic
// at once: its star and Value come from its ticket, its mods are rolled (how many by its star, which by its Value's mod types, how rare by
// its star), its Type is random of the six and its subtype the AI's pick (else dealt): both flavour. Two orbs work on relics: a reroll
// redraws every mod, an exalt fills an empty slot; the Reliquary hunts a skill mod with reroll orbs. Numbers: P.relic.
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng (an orb's use: its own dice).

import { P, terrorScale } from '../params';
import { float, pick, weighted, type RngState } from '../rng';
import { HALF_STARS, RELIC_MOD, RELIC_MODS, RELIC_TYPES, isWorkSkill, type Attr, type RelicModDef, type SkillName } from '../data';
import type { GameState, Merc, Relic, RelicMod, TicketKind, WornEffect } from '../types';
import { newId } from '../util';
import { relicName, relicRequest, relicSubtype, starText, ticketLine } from '../text';
import { RELIQUARY, activeNodes, activeTier, holderOf, jobsOf, relicHolders, relicOf, relicWorks, worksFrom } from '../base';
import { pensOpen } from './captives';
import { outsideValue, thingPrice, valueStar } from './value';
import { RARITY, boxIr, tierOdds } from '../loot/table';

/** D-1179 (D-1103 point 703): where relics go, in plain words for both UIs: the Relic menu once the Reliquary stands (thralls from its
 *  tier 2), else what opens it. */
export function relicMenuState(s: GameState): { open: boolean; thralls: boolean; state: string } {
  const b = s.base.buildings[RELIQUARY], t = P.slots.thrallTier;
  if (!b) return { open: false, thralls: false, state: `Build the ${RELIQUARY} to give relics. Until then they wait or sell.` };
  const thralls = b.tier >= t;
  return { open: true, thralls, state: thralls ? 'Every merc and thrall holds one relic.' : `Every merc holds one relic; thralls from the ${RELIQUARY}'s tier ${t}.` };
}

/** The Unknown kinds that can be dealt now: recruit and relic always (D-1178), a captive once the pens stand (D-0428). */
export const ticketKinds = (s: GameState): TicketKind[] => (['recruit', 'captive', 'relic'] as TicketKind[]).filter(k => k !== 'captive' || pensOpen(s));
/** A dealt kind's weight (P.quest.unknownKinds), 0 for a kind not dealt now. D-1061: once the pens stand recruits and captives share the recruit's weight. */
export const kindWeight = (s: GameState, k: TicketKind): number => {
  const ks = ticketKinds(s), w = P.quest.unknownKinds;
  if (!ks.includes(k)) return 0;
  if ((k === 'recruit' || k === 'captive') && ks.includes('captive')) return ((w.recruit ?? 0) * (w[k] ?? 0)) / Math.max(1e-9, (w.recruit ?? 0) + (w.captive ?? 0));
  return w[k] ?? 0;
};
/** One Unknown kind drawn by the weights of the kinds dealt now. */
export const drawKind = (s: GameState): TicketKind => weighted(s.rng, ticketKinds(s), k => kindWeight(s, k));

// ------------------------------------------------------------ the pool and the roll (D-1237, D-1103 point 994)

/** A half star, clamped to 1-5. */
const half = (x: number): number => Math.max(1, Math.min(5, Math.round(x * 2) / 2));
/** An entry's rarity tier: 2 x (star - 1) + its kind's shift (D-1237: Common at 1★, one tier a half star). */
export const entryTier = (def: Pick<RelicModDef, 'kind'>, star: number): number => 2 * (star - 1) + (P.relic.shift[def.kind] ?? 0);
/** D-1237: does the mod have an entry at this star (Damage and HP from 3★; never past Mythic++)? */
export const hasEntry = (def: RelicModDef, star: number): boolean => star >= (P.relic.minStar[def.kind] ?? 1) && entryTier(def, star) <= RARITY.length - 1;
/** D-1103 point 994: the Value star a mod kind opens at. */
export const modGate = (def: Pick<RelicModDef, 'kind'>): number => P.relic.valueGate[def.kind] ?? 1;
/** Can a relic of this value roll this mod (its Value opens the mod's type)? A value under the 1★ row counts as 1★. */
export const modOpen = (def: RelicModDef, value: number): boolean => Math.max(1, valueStar(value)) >= modGate(def);
/** A mod on a relic, its rarity tier. */
export const modTier = (m: RelicMod): number => { const d = RELIC_MOD[m.mod]; return d ? entryTier(d, m.star) : 0; };
/** D-1236: the relic's rarity: its rarest mod's tier (-1: no mod). */
export const relicTier = (r: Pick<Relic, 'mods'>): number => Math.max(-1, ...r.mods.map(modTier));

/**
 * D-1237, D-1103 point 994: one entry drawn for a relic of `star` and `value`, never a mod it holds: among the entries its Value's mod types
 * allow, at or under its star (P.relic.overCap of draws: over it, up to a star more), each weighted by its tier's odds in a lootbox of the
 * relic's star (loot tierOdds(boxCap, boxIr(star))). Null: nothing left to draw.
 */
export function drawMod(r: RngState, star: number, value: number, held: readonly string[] = [], minStar = 1, only?: (d: RelicModDef) => boolean): RelicMod | null {
  const odds = tierOdds(P.loot.boxCap, boxIr(star)), over = float(r) < P.relic.overCap;
  const pool = (hi: (x: number) => boolean): RelicMod[] => RELIC_MODS.filter(d => !held.includes(d.id) && modOpen(d, value) && (!only || only(d)))
    .flatMap(d => HALF_STARS.filter(x => x >= minStar && hasEntry(d, x) && hi(x)).map(x => ({ mod: d.id, star: x })));
  let c = over ? pool(x => x > star && x <= star + 1) : [];
  if (!c.length) c = pool(x => x <= star);
  if (!c.length) return null;
  return weighted(r, c, e => odds[modTier(e)] ?? 0);
}
/** D-1236: how many slots a relic's star fills, by P.relic.count (one / two / three, %). */
export function rollCount(r: RngState, star: number): number {
  const o = P.relic.count[half(star)] ?? [100], x = float(r) * o.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let i = 0; i < o.length; i++) { acc += o[i]!; if (x < acc) return i + 1; }
  return 1;
}
/** `n` mods drawn for a relic, never the same mod twice. */
export function rollMods(r: RngState, star: number, value: number, n: number): RelicMod[] {
  const out: RelicMod[] = [];
  for (let i = 0; i < n; i++) { const m = drawMod(r, star, value, out.map(x => x.mod)); if (!m) break; out.push(m); }
  return out;
}

/**
 * D-1236: a relic, made at the reveal of a relic Unknown (its star, value and line): its mods rolled, its Type random of the six, its
 * subtype dealt (the AI's relic call may name it and pick another) and loose in the stock.
 */
export function newRelic(s: GameState, star: number, value: number, text: string): Relic {
  const id = newId(s, 'r'), mods = rollMods(s.rng, star, value, rollCount(s.rng, star)), type = pick(s.rng, RELIC_TYPES);
  const subtype = relicSubtype(s, id, type);
  const relic: Relic = { id, name: relicName(s, id, type, subtype, mods.map(m => m.mod)), type, subtype, star, value: Math.round(value), mods, holder: null, text };
  s.roster.relics.push(relic);
  relicRequest(s, relic);
  return relic;
}

/** D-0426 item 4, D-1027: a Prestige prize relic, finished: a relic at `star`, its value an outside ticket's at `level`. */
export function prizeRelic(s: GameState, star: number, level: number): Relic {
  return newRelic(s, star, outsideValue(level), ticketLine(s, { id: `p${s.nextId}`, kind: 'relic', star, leans: [] }));
}

// ------------------------------------------------------------ what a relic does (D-1237)

/** D-1236: the Reliquary's Effectiveness, which multiplies every held relic's mods: 1 + a tier step's (the Warehouse's rule, D-0968); 1 without one. */
export function reliquaryE(s: GameState): number {
  const b = s.base.buildings[RELIQUARY];
  return b ? 1 + P.base.tierStepMod * (activeTier(activeNodes(s, b)) - 1) : 1;
}
/** The building a unit can work a building mod's Job at (it holds the Job's skill, a common one, or the Job takes anyone). */
const canWorkAt = (u: Merc, building: string): boolean => jobsOf(building).some(j => j.kind === 'worker' && (!j.skill || isWorkSkill(j.skill) && (!!u.skills[j.skill as keyof Merc['skills']] || j.skill === 'Nature' || j.skill === 'Athletics')));
/** D-1237: does a mod act on this unit ("(1) it does nothing" when not): a skill it holds, any attribute, a building whose Job it can work,
 *  Damage and HP on a merc, Morale and Thrifty always. */
export function modFits(u: Merc, m: RelicMod): boolean {
  const d = RELIC_MOD[m.mod];
  if (!d) return false;
  switch (d.kind) {
    case 'skill': return !!u.skills[d.skill!];
    case 'building': return canWorkAt(u, d.building!);
    case 'damage': case 'hp': return !u.thrall;
    default: return true;
  }
}
/** D-1237: a relic's effect on a unit, every mod at its size x the Reliquary's Effectiveness `e` (a mod that does not fit adds nothing). */
export function relicEffect(r: Pick<Relic, 'id' | 'mods'>, u: Merc, e = 1): WornEffect {
  const out: WornEffect = { relic: r.id, skills: {}, attrs: {} }, z = P.relic.size;
  for (const m of r.mods) {
    const d = RELIC_MOD[m.mod];
    if (!d || !modFits(u, m)) continue;
    const x = m.star * e;
    switch (d.kind) {
      case 'skill': out.skills[d.skill!] = (out.skills[d.skill!] ?? 0) + Math.round(x * z.skillTenths); break;
      case 'attr': out.attrs[d.attr!] = (out.attrs[d.attr!] ?? 0) + Math.round(x * z.attrTenths); break;
      case 'building': (out.work ??= {})[d.building!] = (out.work?.[d.building!] ?? 0) + x * z.building; break;
      case 'damage': out.damage = (out.damage ?? 0) + x * z.damage; break;
      case 'hp': out.hp = (out.hp ?? 0) + x * z.hp; break;
      case 'morale': out.morale = (out.morale ?? 0) + x * (u.thrall ? P.morale.cellRelicPerPoint * terrorScale() : P.morale.roomRelicPerPoint) /* D-1103 point 1328 */; break;
      case 'thrifty': out.thrifty = Math.min(0.9, (out.thrifty ?? 0) + x * z.thrifty); break;
    }
  }
  return out;
}

const n1 = (x: number): string => String(Math.round(x * 10) / 10);
const pc = (x: number): string => `${Math.round(x * 100)}%`;
/** A mod in the fewest words, at the Reliquary's Effectiveness `e`: "+1.5 Melee", "+1 STR", "+18% Smithy", "+12% damage", "+5.3 Morale", "−18% goods". */
export function modText(m: RelicMod, e = 1): string {
  const d = RELIC_MOD[m.mod], x = m.star * e, z = P.relic.size;
  if (!d) return m.mod;
  switch (d.kind) {
    case 'skill': return `+${n1((x * z.skillTenths) / 10)} ${d.skill}`;
    case 'attr': return `+${n1((x * z.attrTenths) / 10)} ${d.attr}`;
    case 'building': return `+${pc(x * z.building)} ${d.building}`;
    case 'damage': return `+${pc(x * z.damage)} damage`;
    case 'hp': return `+${pc(x * z.hp)} HP`;
    case 'morale': return `+${n1(x * P.morale.roomRelicPerPoint)} Morale`;
    case 'thrifty': return `−${pc(x * z.thrifty)} goods`;
  }
}
/** D-1103 point 1102 (the designer: "when replacing another relic on merc, should instead show the net effect"): what swapping the unit's
 *  relic for `r` changes, effect by effect (the new relic's effect less the one it holds, both at the Reliquary's Effectiveness `e`),
 *  largest change first; zero changes left out. `text` is the one line: "Melee 6 + 1.5, Cooking 4.8 − 0.8, +12% damage" ("no change" when none). */
export function swapNet(u: Merc, r: Pick<Relic, 'id' | 'mods'>, cur: Pick<Relic, 'id' | 'mods'> | undefined, e = 1): { parts: { label: string; d: number; text: string }[]; text: string } {
  const a = relicEffect(r, u, e), b: WornEffect = cur ? relicEffect(cur, u, e) : { relic: '', skills: {}, attrs: {} };
  const parts: { label: string; d: number; text: string; w: number }[] = [];
  const sg = (x: number): string => (x > 0 ? '+' : '−');
  const add = (label: string, d: number, show: (x: number) => string, w: number): void => { if (!/^0%?$/.test(show(Math.abs(d)))) parts.push({ label, d, text: `${sg(d)}${show(Math.abs(d))} ${label}`, w: Math.abs(d) * w }); };
  // D-1103 point 1102 (the designer: "it should also show what the merc skill is, e.g., tailoring, shoudl say 10 + 1.7 instead of just
  // 1.7"): a skill reads its level now (trained, with the relic it holds) and the change: "Tailoring 10 + 1.7"
  for (const k of new Set([...Object.keys(a.skills), ...Object.keys(b.skills)]) as Set<SkillName>) {
    const d = ((a.skills[k] ?? 0) - (b.skills[k] ?? 0)) / 10, now = (u.skills[k]?.level ?? 0) + (u.worn?.skills[k] ?? 0) / 10;
    if (n1(Math.abs(d)) !== '0') parts.push({ label: k, d, text: `${k} ${n1(now)} ${d > 0 ? '+' : '−'} ${n1(Math.abs(d))}`, w: Math.abs(d) });
  }
  for (const k of new Set([...Object.keys(a.attrs), ...Object.keys(b.attrs)]) as Set<Attr>) add(k, ((a.attrs[k] ?? 0) - (b.attrs[k] ?? 0)) / 10, n1, 1);
  for (const k of new Set([...Object.keys(a.work ?? {}), ...Object.keys(b.work ?? {})])) add(k, (a.work?.[k] ?? 0) - (b.work?.[k] ?? 0), pc, 10);
  add('damage', (a.damage ?? 0) - (b.damage ?? 0), pc, 10);
  add('HP', (a.hp ?? 0) - (b.hp ?? 0), pc, 10);
  add('Morale', (a.morale ?? 0) - (b.morale ?? 0), n1, 0.2);
  const t = (a.thrifty ?? 0) - (b.thrifty ?? 0);
  if (pc(Math.abs(t)) !== '0%') parts.push({ label: 'goods', d: t, text: `${pc(Math.abs(t))} ${t > 0 ? 'fewer' : 'more'} goods`, w: Math.abs(t) * 10 }); // thrifty: fewer goods used is the gain
  parts.sort((x, y) => y.w - x.w);
  const out = parts.map(({ label, d, text }) => ({ label, d, text }));
  return { parts: out, text: out.length ? out.map(x => x.text).join(', ') : 'no change' };
}
/** A relic's mods in one line (the text UI), empty slots as "·": "+1.5 Melee, +18% Smithy, ·". */
export const modsLine = (r: Pick<Relic, 'mods'>, e = 1): string => [...r.mods.map(m => `${modText(m, e)} ${starText(m.star)}`), ...Array(Math.max(0, P.relic.slots - r.mods.length)).fill('·')].join(', ');
/** The rarity word of a tier ('' under 0). */
export const tierWord = (t: number): string => (t < 0 ? '' : RARITY[Math.min(RARITY.length - 1, t)]!);

/** A relic in one line for the screens: its star, Value and mods. */
export const relicLine = (r: Relic, e = 1): string => `${starText(r.star)} · Value ${starText(Math.max(1, valueStar(r.value)))} · ${modsLine(r, e)}`;
/** D-1096: the Value star in words: "Value 3★ (412 gold)". */
export const valueText = (x: { value: number }): string => `Value ${starText(Math.max(1, valueStar(x.value)))} (${Math.round(x.value)} gold)`;
/** relics.md (D-1096 points 10, 29): what the Market pays for a relic: its price (star line + value) x P.captives.marketCut. */
export const marketPrice = (x: { star: number; value: number }): number => Math.round(thingPrice(x) * P.captives.marketCut);

// ------------------------------------------------------------ the Relic menu (D-1179; D-1237)

/** What a relic gives a unit, for the Relic menu and both UIs: which mods fit (`lands`), the sort key (`power`: the stars that fit, Claude's)
 *  and the effect line at the Reliquary's Effectiveness. */
export interface RelicFor { relic: Relic; power: number; effect: string; holder: Merc | undefined; works: number | null; lands: boolean[] }
/** The sort key: the stars of the mods that fit the unit (a building mod's only where it can work). */
export const relicPower = (u: Merc, r: Pick<Relic, 'mods'>): number => r.mods.reduce((a, m) => a + (modFits(u, m) ? m.star : 0), 0);
export function relicFor(s: GameState, u: Merc, r: Relic): RelicFor {
  const e = reliquaryE(s), lands = r.mods.map(m => modFits(u, m));
  const works = r.holder && !relicWorks(s, r) && holderOf(s, r) ? worksFrom(r) : null;
  return { relic: r, power: relicPower(u, r), effect: r.mods.filter((_, i) => lands[i]).map(m => modText(m, e)).join(', '), holder: holderOf(s, r), works, lands };
}
/** D-1179 (D-1103 point 703): picking a unit sorts every relic it does not hold by what it would give it, the stock's first at a tie. */
export function relicsFor(s: GameState, u: Merc): RelicFor[] {
  return s.roster.relics.filter(r => r.holder !== u.id).map(r => relicFor(s, u, r)).sort((a, b) => b.power - a.power || (a.holder ? 1 : 0) - (b.holder ? 1 : 0));
}
/** D-1103 point 1009 (the Relic menu's ✨ Best fit, the RimWorld and SWGOH-optimizer way): the moves that raise the company's relic power,
 *  greedy: again and again the loose relic and the unit (not in `skip`, not moved yet) with the largest gain in relicPower over what it
 *  holds, at least half a star; the relic it gives up goes back to the loose ones, so chains form. Pure: reads s, changes nothing. */
export interface FitMove { relic: Relic; unit: Merc; gain: number; from: Relic | null }
export function bestFit(s: GameState, skip: readonly string[] = []): FitMove[] {
  const units = relicHolders(s).filter(u => !skip.includes(u.id)), hold = new Map<string, Relic | null>(units.map(u => [u.id, relicOf(s, u.id) ?? null]));
  const loose = new Set(s.roster.relics.filter(r => !r.holder)), moved = new Set<string>(), out: FitMove[] = [];
  for (;;) {
    let best: FitMove | null = null;
    for (const r of loose) for (const u of units) {
      if (moved.has(u.id)) continue;
      const cur = hold.get(u.id) ?? null, gain = relicPower(u, r) - (cur ? relicPower(u, cur) : 0);
      if (gain >= 0.5 && (!best || gain > best.gain || (gain === best.gain && r.star > best.relic.star))) best = { relic: r, unit: u, gain, from: cur };
    }
    if (!best) return out;
    out.push(best); moved.add(best.unit.id); loose.delete(best.relic); hold.set(best.unit.id, best.relic);
    if (best.from) loose.add(best.from);
  }
}

/** D-1179 (point 701): "works from week N" for a relic given this week ('' once it works). */
export const worksText = (f: Pick<RelicFor, 'works'>): string => (f.works ? `works from week ${f.works}` : '');
/** One line a relic on a unit, both UIs' text: "Iron Gibbet 3★: +1.5 Melee, +18% Smithy · works from week 12". */
export const relicForLine = (f: RelicFor): string => [`${f.relic.name} ${starText(f.relic.star)}: ${f.effect || 'nothing fits'}`, worksText(f)].filter(Boolean).join(' · ');
/** The unit's relic, read only, for the building, room and cell screens and the unit card. */
export function heldRelicLine(s: GameState, u: Merc): string {
  const r = relicOf(s, u.id);
  if (r) return relicForLine(relicFor(s, u, r));
  if (!relicHolders(s).some(x => x.id === u.id)) return u.thrall && s.base.buildings[RELIQUARY] ? `No relic: thralls from the ${RELIQUARY}'s tier ${P.slots.thrallTier}.` : `No relic: build the ${RELIQUARY}.`;
  return 'No relic.';
}

// ------------------------------------------------------------ the orbs and the hunt (D-1237)

/** Why an orb of `star` cannot work on a relic now, or null: from 2★, on relics up to its star; an exalt needs an empty slot, a reroll a mod. */
export function orbBlock(kind: 'reroll' | 'exalt', star: number, r: Pick<Relic, 'star' | 'mods'>): string | null {
  if (star < P.relic.orbFrom) return `from ${starText(P.relic.orbFrom)}`;
  if (r.star > star + 1e-9) return `relic over ${starText(star)}`;
  if (kind === 'exalt' && r.mods.length >= P.relic.slots) return 'no empty slot';
  if (kind === 'reroll' && !r.mods.length) return 'no mod';
  return null;
}
/** D-1237: a reroll orb redraws every mod of a relic, keeping how many it holds. */
export function rerollRelic(r: RngState, x: Relic): void {
  x.mods = rollMods(r, x.star, x.value, x.mods.length);
}
/** D-1237: an exalt orb fills one empty slot with a drawn mod (none it holds). */
export function exaltRelic(r: RngState, x: Relic): RelicMod | null {
  const m = drawMod(r, x.star, x.value, x.mods.map(y => y.mod));
  if (m) x.mods.push(m);
  return m;
}
/** D-1237 (Claude's reading of the hunt): can the hunted mod land on this relic at all (its Value opens skill mods, an entry at the star or above under its star cap)? */
export const huntPossible = (x: Pick<Relic, 'star' | 'value'>, mod: string, minStar: number): boolean => {
  const d = RELIC_MOD[mod];
  return !!d && d.kind === 'skill' && modOpen(d, x.value) && HALF_STARS.some(st => st >= minStar && st <= x.star + 1 && hasEntry(d, st));
};
/** Does the relic hold the hunted mod at `minStar` or more? */
export const huntHit = (x: Pick<Relic, 'mods'>, mod: string, minStar: number): boolean => x.mods.some(m => m.mod === mod && m.star >= minStar);
