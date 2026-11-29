// engine/roster/forge: Materials and the Forge (D-0427, D-0802, D-0803, D-1096; docs/design/relics.md, forge.md). A Material is the
// find: its star (rarity), value, qualities and traits come from its ticket's roll (relics.md section 1). The Forge gives the shape: put a
// Material on its one place, order the Type, give its one Forger place a worker, and the relic is made as the week resolves (forgeWeek).
// Craftsmanship = the Forger's level in the skill the Type reads, by the star cap; the Type pick cuts the value 10%; a 5% chance of one more
// rolled quality is forging's only randomness. A relic put back on the place is re-forged: its Craftsmanship rises to the Forger's
// (relics.md section 3). No gold, no need, no bell curve (relics.md section 8). Numbers: P.relic, P.forge.
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng.

import { P } from '../params';
import { chance, int, pick, weighted, type RngState } from '../rng';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TRAITS, RELIC_TYPES, TYPE_SKILLS, type QualityGroup, type RelicTrait, type RelicType, type WorkSkill } from '../data';
import type { Choice, ForgeDraft, GameEvent, GameState, Lean, LeanResult, Material, Merc, Quality, Relic, Ticket, TicketKind, WorkLine } from '../types';
import { allUnits, err, hash, idNum, newId, round1, tally } from '../util';
import { seedRng } from '../rng';
import { forgeRequest, materialLead, materialName, relicName, relicSubtype, starText, ticketLine } from '../text';
import { baseLevel } from './index';
import { STAR_NUM, ticketFlavor, dealMaterialLeans, leanChance, leanResultsText, rollCurve, rollLeans } from './tickets';
import { FORGE, isForgeUpgrade, activeNodes, activeSlots, buildCost, costText, fitLines, openSlots, relicIn, relicNodeReady, relicSlotsOpen, slotAsk, slotName, treeOf } from '../base';
import { wpCtx } from '../base/wp';
import { awayNow } from '../base/training';
import { BUILDING_NAMES_DATA, RELIC_NAME } from '../data/names';
import { pensOpen } from './captives';
import { craftOf, effStar, forgedValue, outsideValue, thingPrice, valueStar } from './value';

// ------------------------------------------------------------ the gate

/** D-0802 (designer: "SPIN OFF the forge building into its own thing"): relic forging is open while the Forge stands (was: the
 *  Smithy's Relic forge upgrade, D-0799). Materials drop only from then (D-0426's unlock gate). */
export const forgeOpen = (s: GameState): boolean => !!s.base.buildings[FORGE];

/** The kinds of relic slot, in the order the guide lists them. */
export type SlotKindName = 'room' | 'building' | 'cell';
const SLOT_KIND_LABEL: Record<SlotKindName, string> = { room: 'Dormitory room slots', building: 'Building slots', cell: 'Prison cell slots' };

/**
 * D-0798, D-0799: one kind of relic slot as it stands now, in plain words for both UIs: open, bought but dark, on offer now (and
 * where), or what opens it. `open` is rules' slotOpen for that kind (the truth these words follow).
 */
export function relicSlotState(s: GameState, kind: SlotKindName): { open: boolean; label: string; state: string } {
  const names = BUILDING_NAMES_DATA, label = SLOT_KIND_LABEL[kind];
  if (kind === 'building') {
    if (relicSlotsOpen(s)) return { open: true, label, state: 'open' };
    if (s.base.relicSlots) return { open: false, label, state: `the ${RELIC_NAME.name} research is bought but switched off (turn it on under Prestige in use)` };
    if (relicNodeReady(s)) return { open: false, label, state: `on offer now: the ${RELIC_NAME.name} research, on the Research screen` };
    return { open: false, label, state: `open with the ${RELIC_NAME.name} research, offered once any building reaches tier 2` };
  }
  const name = kind === 'room' ? 'Dormitory' : 'Prison', b = s.base.buildings[name];
  const n = treeOf(name).find(x => x.kind === 'relic'), t = n?.tier ?? 2, step = names[name]?.steps[t - 2]?.name;
  const item = names[name]?.items?.[n?.label ?? ''] ?? n?.label ?? 'relic', its = `the ${name}${name.endsWith('s') ? "'" : "'s"} ${item} upgrade`;
  if (b && (activeNodes(s, b)[n?.id ?? 'relic'] ?? 0) > 0) return { open: true, label, state: 'open' };
  if (b && n && (b.nodes[n.id] ?? 0) > 0) return { open: false, label, state: `${item} is bought but dark this week (short of Prestige)` };
  if (b && b.tier >= t) return { open: false, label, state: `on offer now: ${its}, on the ${name}'s Upgrades` };
  if (!b) return { open: false, label, state: `build the ${name}, then buy its ${item} upgrade (from its ${step ? `${step} step, ` : ''}tier ${t})` };
  return { open: false, label, state: `open with ${its} (from its ${step ? `${step} step, ` : ''}tier ${t})` };
}

/**
 * D-0798, D-0799: where a relic goes, in plain words for both UIs (the forge's notice and its reveal): each kind of slot as it
 * stands now (relicSlotState).
 */
export function relicSlotGuide(s: GameState): string[] {
  return (['room', 'building', 'cell'] as const).map(k => { const x = relicSlotState(s, k); return `${x.label}: ${x.open ? 'open now' : x.state}.`; });
}

/**
 * D-0798 item 4, D-0802: a Material's next step, for both UIs (a held Material, a waiting Material Unknown, the notice): the Forge
 * when a Material is held and the Forge stands, the Unknowns while only a Material Unknown waits, the Forge's build (Base) or its
 * research while it does not stand. `cli` is the text UI's way there. Null when there is no Material and no Material Unknown.
 */
export interface ForgeStep { go: 'forge' | 'unknowns' | 'research' | 'base'; text: string; button: string; cli: string }
export function forgeStep(s: GameState): ForgeStep | null {
  const ro = s.roster, waiting = ro.tickets.some(t => t.kind === 'material');
  if (!ro.materials.length && !waiting) return null;
  if (!forgeOpen(s)) return s.base.research.includes(FORGE)
    ? { go: 'base', text: 'Materials become relics at the Forge: build it on the Base.', button: 'To the Base ▸', cli: 'from the base: build the Forge' }
    : { go: 'research', text: 'Materials become relics at the Forge: research it (Prestige tab), then build it.', button: 'Forge on Research ▸', cli: 'show research Forge' };
  if (ro.materials.length) return { go: 'forge', text: 'Materials become relics at the Forge: put one on it, order its Type and give it a Forger.', button: 'To the Forge ▸', cli: 'from the base: forge' };
  return { go: 'unknowns', text: 'A Material Unknown waits: identify it on the Unknowns screen, then put it on the Forge.', button: 'Identify it ▸', cli: 'from the base: unknowns' };
}

/** A ticket in plain words for a notice: its flavor and its star, no lean chips ("a dented crate (1★, Lv 6)"). */
const plainTicket = (t: Ticket): string => `${ticketFlavor(t)} (${STAR_NUM(t.star)})`;

/** D-0798, D-0802: the notice when the Forge is built: what it is, the Material that came with it, how a relic is made, where relics go. */
export function forgeNotice(s: GameState, got: readonly Ticket[]): Extract<GameEvent, { t: 'notice' }> {
  const title = 'The Forge is built', next = forgeStep(s);
  const lines = [
    'The Forge turns a Material into a relic. Any craft works here: the Forger works at the skill the ordered relic Type reads, and that skill sets the relic\'s Craftsmanship.',
    ...got.map(t => `A Material arrived with it: ${plainTicket(t)}. Identify it on the Unknowns screen first.`),
    'To forge: put a Material on the Forge, order its Type and give it a Forger. The relic is made as the week ends.',
    'More Materials are rare: loot from quests and requests, sometimes the Market. A relic can come back to the Forge later: a better Forger raises its Craftsmanship.',
    'Where a relic goes:', ...relicSlotGuide(s).map(l => `  ${l}`),
  ];
  const go = next?.go === 'research' || next?.go === 'base' ? null : next?.go ?? 'forge';
  const how = go === 'unknowns' ? '  (Identify it from the base: unknowns.)' : '  (Open it from the base: forge.)';
  return { t: 'notice', id: 'forge', title, lines, go, text: [`*** ${title.toUpperCase()} ***`, ...lines.map(l => `  ${l}`), how].join('\n') };
}

/**
 * The Unknown kinds that can be dealt now (quest drops, the Market, a free Unknown): recruit always, a captive only once the
 * pens stand (D-0428: the Captive Yard), a Material only once the forge stands (D-0426, D-0427: a base without a forge never
 * receives a Material). No relic kind (D-0427).
 */
export const ticketKinds = (s: GameState): TicketKind[] => (['recruit', 'captive', 'material'] as TicketKind[]).filter(k => (k !== 'material' || forgeOpen(s)) && (k !== 'captive' || pensOpen(s)));
/** A dealt kind's weight (P.quest.unknownKinds), 0 for a kind not dealt now. */
// D-1061: once the pens stand a captive is the recruit's alternative: recruits and captives share the recruit's weight (people do not double,
// the Materials keep their share)
export const kindWeight = (s: GameState, k: TicketKind): number => {
  const ks = ticketKinds(s), w = P.quest.unknownKinds;
  if (!ks.includes(k)) return 0;
  if ((k === 'recruit' || k === 'captive') && ks.includes('captive')) return ((w.recruit ?? 0) * (w[k] ?? 0)) / Math.max(1e-9, (w.recruit ?? 0) + (w.captive ?? 0));
  return w[k] ?? 0;
};
/** One Unknown kind drawn by the weights of the kinds dealt now. */
export const drawKind = (s: GameState): TicketKind => weighted(s.rng, ticketKinds(s), k => kindWeight(s, k));

// ------------------------------------------------------------ Materials (relics.md section 1, mercs.md "A Material is identified")

function pickSome<T>(r: RngState, xs: readonly T[], n: number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  return out;
}

/**
 * The found qualities (D-0427, D-0466 items 3, 6): 1–2 from Element, Style and Attribute, one per group; each found-quality lean
 * that applied is one of them, its star on the one curve from 1★ with the stars below the lean removed (a floor); the rest roll
 * free on the one curve (D-0464). No level cap (relics.md section 1: the Material's level goes).
 */
export function rollFound(r: RngState, leans: readonly LeanResult[] = []): Quality[] {
  const f = P.forge, hit = leans.filter(l => l.hit && l.star != null && l.group !== 'Skill' && l.group !== 'Trait');
  const n = Math.max(hit.length, weighted(r, f.foundCount.map((_, i) => i + 1), k => f.foundCount[k - 1]!));
  const out: Quality[] = hit.map(l => ({ group: l.group as QualityGroup, value: l.name, star: rollCurve(r, l.star!, 5, 1) }));
  const free = (FOUND_GROUPS as readonly QualityGroup[]).filter(g => !out.some(q => q.group === g));
  for (const group of pickSome(r, free, n - out.length)) out.push({ group, value: pick(r, QUALITY_VALUES[group]), star: rollCurve(r, 1, 5, 1) });
  return out;
}

/** forge.md rule 6, now the Material's (Claude's reading of D-1096 point 55): 0–2 traits by P.forge.traitCount, each by its weight, no repeats. */
function rollTraits(r: RngState): RelicTrait[] {
  const f = P.forge, n = weighted(r, [0, 1, 2], k => f.traitCount[k]!), pool: RelicTrait[] = [...RELIC_TRAITS], out: RelicTrait[] = [];
  for (let i = 0; i < n && pool.length; i++) {
    const t = weighted(r, pool, x => f.traits[x]?.weight ?? 0);
    pool.splice(pool.indexOf(t), 1);
    out.push(t);
  }
  return out;
}

/**
 * relics.md section 1 (D-1096 points 47, 54, 55): a Material's roll at its reveal, the one ticket formula (a recruit's): every lean but a
 * Type lean rolls at its strength first (a Type lean names the Types it suits: the Forge's first order), then the found qualities (a
 * starred lean that applied a floor), then its one Skill quality (Claude's: the Skill quality the Forge used to add is now the Material's: a
 * Skill lean that applied names it, else a random one; its star on the one curve from 1★), then its traits. Its star is the ticket's (its
 * rarity; no climb, Claude's: a recruit's ticket has none).
 */
export function rollMaterial(r: RngState, star: number, leans: readonly Lean[]): Pick<Material, 'star' | 'qualities' | 'traits' | 'leans'> {
  const rolled = leans.map(l => (l.kind === 'Type' ? { ...l, hit: true } : rollLeans(r, [l])[0]!));
  const qualities = rollFound(r, rolled), skill = rolled.find(l => l.group === 'Skill' && l.hit)?.name ?? pick(r, RELIC_SKILLS);
  qualities.push({ group: 'Skill', value: skill, star: rollCurve(r, 1, 5, 1) });
  const traits = rollTraits(r);
  const got = (l: LeanResult): LeanResult => { const q = qualities.find(x => x.group === l.group && x.value === l.name); return l.kind !== 'Type' && q ? { ...l, got: q.star } : l; };
  return { star, qualities, traits, leans: rolled.map(got) };
}

/** D-0427: a Material, made at the reveal of a material Unknown (its star, value, line and leans). Its fallback name is its lead found quality and a stuff noun. */
export function newMaterial(s: GameState, star: number, value: number, text: string, leans: readonly Lean[] = []): Material {
  const id = newId(s, 'g'), rolled = rollMaterial(s.rng, star, leans);
  return { id, name: materialName(s, id, materialLead(rolled.qualities)), value: Math.round(value), ...rolled, text };
}

/** D-0466 item 5: a Material's Type leans (unrolled: the Types it suits). */
export const typeLeans = (g: Pick<Material, 'leans'>): LeanResult[] => (g.leans ?? []).filter(l => l.group === 'Trait' && l.kind === 'Type');
/** D-1172 (D-1103 point 684): the Type pick's cuts: none for a Type the Material leans to, else one. */
export const typePicks = (g: Pick<Material, 'leans'>, type: string): number => (typeLeans(g).some(l => l.name === type) ? 0 : 1);
export const skillLeans = (g: Pick<Material, 'leans'>): LeanResult[] => (g.leans ?? []).filter(l => l.group === 'Skill');
/** The Material's first Type: its strongest Type lean, else the first Type. */
export const firstType = (g: Pick<Material, 'leans'>): RelicType =>
  (typeLeans(g).slice().sort((a, b) => leanChance(b) - leanChance(a))[0]?.name as RelicType | undefined) ?? RELIC_TYPES[0]!;

/** A quality as the screens write it: "Style: Tribal 4★". */
export const qualityText = (q: Quality): string => `${q.group}: ${q.value} ${starText(q.star)}`;
/** relics.md section 4: a quality on a relic with its effective stars when Craftsmanship holds it down: "Skill: Doctoring 4★ (works at 2★)". */
export const effQualityText = (q: Quality, craftsmanship: number): string => `${qualityText(q)}${effStar(q, craftsmanship) < q.star ? ` (works at ${craftText(effStar(q, craftsmanship))})` : ''}`;
/** The Value quality in words: "Value 3★ (412 gold)". */
export const valueText = (x: { value: number }): string => `Value ${starText(valueStar(x.value))} (${Math.round(x.value)} gold)`;
/** A Material in one line for the screens: its Value, qualities, traits and the Types it suits (D-0466, D-0467). */
export const materialSummary = (g: Material): string =>
  `${valueText(g)}; ${g.qualities.map(qualityText).join(', ')}${g.traits.length ? `; traits ${g.traits.join(', ')}` : ''}; leans ${leanResultsText(g.leans, true)}`;

/** A Craftsmanship in words: its stars, or "0★" (a Forger with no skill at the Type's craft). */
export const craftText = (c: number): string => (c > 0 ? starText(c) : '0★');

// ------------------------------------------------------------ the Forger (forge.md rule 2; relics.md section 2)

/**
 * relics.md section 2: a unit and the skill it brings to the ordered Type, its level in that skill and the Craftsmanship that gives. The
 * level is the skill's own (its base level, Claude's: a relic's Craftsmanship lasts, so it reads the skill, not the week's Morale-held
 * working level); the best of the Type's skills it holds (forge.md rule 2's lists).
 */
export interface Forger { unit: string | null; name: string; skill: WorkSkill; level: number; craft: number }
const asForger = (_s: GameState, m: Merc | undefined, type: RelicType | null): Forger => {
  const ks = type ? TYPE_SKILLS[type] : [...new Set(RELIC_TYPES.flatMap(t => TYPE_SKILLS[t]))];
  if (!m) return { unit: null, name: 'nobody', skill: ks[0]! as WorkSkill, level: 0, craft: 0 };
  let k = ks[0]! as WorkSkill, level = 0;
  for (const x of ks) { const l = baseLevel(m, x); if (m.skills[x] && l > level) { k = x as WorkSkill; level = l; } }
  return { unit: m.id, name: m.name, skill: k, level, craft: level ? craftOf(level) : 0 };
};
/** The unit (merc or thrall) who would forge best for a Type: the highest working level at the skills the Type reads (the auto-player's staffing, a Type tile's hint). */
export function bestForger(s: GameState, type: RelicType, among: readonly Merc[] = allUnits(s)): Forger {
  let best = asForger(s, undefined, type);
  for (const m of among) { const f = asForger(s, m, type); if (f.level > best.level) best = f; }
  return best;
}
/** The unit on the Forge's one Forger place, at work this week or not. */
export function forgerOf(s: GameState): Merc | undefined {
  const id = s.base.buildings[FORGE]?.jobs[0]?.workers[0];
  return id ? allUnits(s).find(u => u.id === id) : undefined;
}
/** The Forger as planned this week for a Type: `at` it works the Forge (home, its place lit), `away` on the quest, a loan or a lesson. */
export function forgerNow(s: GameState, type: RelicType | null): { forger: Forger; at: boolean; away: boolean } {
  const b = s.base.buildings[FORGE], m = forgerOf(s), forger = asForger(s, m, type);
  if (!b || !m) return { forger, at: false, away: false };
  const ctx = wpCtx(s, awayNow(s)), usable = b.jobs[0]!.workers.slice(0, activeSlots(activeNodes(s, b), 0, FORGE)).includes(m.id);
  const away = ctx.gone.has(m.id) || ctx.taught.has(m.id);
  return { forger, at: usable && !away, away };
}

// ------------------------------------------------------------ the order and its preview (relics.md sections 2, 3)

export interface ForgePreview {
  draft: ForgeDraft; reforge: boolean;
  material: Material | null; relic: Relic | null; // what is on the place (a Material to forge, a relic to re-forge)
  forger: Forger; at: boolean;
  craft: number;          // the Craftsmanship it will have: the Forger's (a re-forge keeps the higher of the two)
  picks: number;          // the picks that cut the value (the Type: 1; a re-forge: 0)
  value: number;          // the value it will have
  why: string | null;     // what stops it being made as this week ends (null: it will be)
}

/** The order as legal values; null when what it names is gone. */
export function normDraft(s: GameState, d: ForgeDraft | null | undefined): ForgeDraft | null {
  if (!d) return null;
  if (d.relic) { const r = s.roster.relics.find(x => x.id === d.relic); return r ? { material: null, relic: r.id, type: r.type } : null; }
  const g = s.roster.materials.find(x => x.id === d.material);
  return g ? { material: g.id, relic: null, type: RELIC_TYPES.includes(d.type) ? d.type : firstType(g) } : null;
}
/** A Material's first order: its strongest Type lean (D-0466 item 5). */
export const firstDraft = (g: Material): ForgeDraft => ({ material: g.id, relic: null, type: firstType(g) });
/** A relic's re-forge order (relics.md section 3). */
export const reforgeDraft = (r: Relic): ForgeDraft => ({ material: null, relic: r.id, type: r.type });

/**
 * relics.md sections 2, 3: what an order would make as the week ends (both UIs and the choices' previews read this): the Craftsmanship
 * (the Forger's skill by the star cap), the value after the Type pick's cut, what stops it.
 */
/** D-1099 point 12: the share of the Forge's upgrades bought and running (0 with no Forge), what a forged relic's value gains. */
export function forgeUpgradeShare(s: GameState): number {
  const b = s.base.buildings[FORGE], ups = treeOf(FORGE).filter(n => isForgeUpgrade(FORGE, n));
  if (!b || !ups.length) return 0;
  const act = activeNodes(s, b);
  return ups.filter(n => act[n.id]).length / ups.length;
}

export function forgePreview(s: GameState, d: ForgeDraft): ForgePreview | null {
  const draft = normDraft(s, d);
  if (!draft) return null;
  const material = draft.material ? s.roster.materials.find(x => x.id === draft.material) ?? null : null;
  const relic = draft.relic ? s.roster.relics.find(x => x.id === draft.relic) ?? null : null, reforge = !!relic;
  const { forger, at, away } = forgerNow(s, draft.type), picks = reforge ? 0 : typePicks(material!, draft.type);
  const craft = reforge ? Math.max(relic!.craftsmanship, forger.craft) : forger.craft;
  const value = reforge ? relic!.value : forgedValue(material!.value, picks, forgeUpgradeShare(s));
  const why = !forgeOpen(s) ? 'the Forge is not built' : !forger.unit ? 'no Forger on the Forge'
    : away ? `${forger.name} is away this week` : !at ? `${forger.name}'s place is dark`
      : reforge && forger.craft <= relic!.craftsmanship ? `${forger.name}'s Craftsmanship (${craftText(forger.craft)}) is not above the relic's (${craftText(relic!.craftsmanship)})` : null;
  return { draft, reforge, material, relic, forger, at, craft, picks, value, why };
}

/** The preview as one line: "Craftsmanship 2★, Value 3★ (412 gold)". */
export const previewText = (p: ForgePreview): string =>
  `Craftsmanship ${craftText(p.craft)}${p.reforge ? ` (was ${craftText(p.relic!.craftsmanship)})` : ''}, ${valueText({ value: p.value })}${p.reforge ? '' : p.picks ? ` after the Type pick's ${Math.round(P.relic.pickCut * 100)}% cut` : ' (its Type lean: no cut)'}`;
/** The numbers a choice's preview carries (both UIs). */
const previewOf = (p: ForgePreview): Record<string, unknown> => ({
  craft: p.craft, value: p.value, valueStar: valueStar(p.value), forger: p.forger.name, skill: p.forger.skill, level: p.forger.level, reforge: p.reforge, why: p.why,
});

/**
 * D-0426 item 5 (the E-0103 mock's "where it would fit"): the relic an order makes, for the slot fits before End week: its Type, the
 * Forger's Craftsmanship, the Material's qualities, traits and value after the cut. Forging's 5% extra quality comes as it is made.
 */
export function draftRelic(s: GameState, d: ForgeDraft): Relic | null {
  const p = forgePreview(s, d);
  if (!p) return null;
  if (p.relic) return { ...p.relic, craftsmanship: p.craft };
  const g = p.material!;
  return {
    id: '', name: `${g.name} as a ${p.draft.type}`, type: p.draft.type, star: g.star, value: p.value, craftsmanship: p.craft,
    qualities: g.qualities.map(x => ({ ...x })), traits: [...g.traits], slot: null, text: '',
  };
}
/** D-0426 item 5: the relic the Forge made (or re-forged) last (null once it is gone: sold). */
export function lastForged(s: GameState): { relic: Relic; reforged: boolean } | null {
  const f = s.roster.forged, r = f && s.roster.relics.find(x => x.id === f.relic);
  return f && r ? { relic: r, reforged: !!f.reforged } : null;
}

// ------------------------------------------------------------ the strike (relics.md section 2)

/**
 * relics.md section 2: a Material struck into a relic of `type` at Craftsmanship `craft`: the value after `picks` cuts, the Material's
 * qualities and traits, and forging's only randomness: P.relic.extraQuality of one more rolled quality (D-1096 point 55; Claude's: a group
 * it lacks, else one more Skill, its star on the one curve from 1★). The relic joins the stock with its `forge` AI request.
 */
function strike(s: GameState, g: Material, type: RelicType, craft: number, picks: number): { relic: Relic; extra: boolean } {
  const r = s.rng, qualities: Quality[] = g.qualities.map(q => ({ ...q })), extra = chance(r, P.relic.extraQuality);
  if (extra) {
    const lack = (['Element', 'Style', 'Attribute', 'Skill'] as const).filter(k => !qualities.some(q => q.group === k)), group = lack.length ? pick(r, lack) : 'Skill';
    const pool = QUALITY_VALUES[group].filter(v => !qualities.some(q => q.group === group && q.value === v));
    qualities.push({ group, value: pick(r, pool.length ? pool : QUALITY_VALUES[group]), star: rollCurve(r, 1, 5, 1) });
  }
  const id = newId(s, 'r'), lead = qualities.find(q => q.group === 'Style')?.value ?? qualities.find(q => q.group === 'Element')?.value ?? null;
  const subtype = relicSubtype(s, id, type); // relics.md section 10: the AI's forge call may pick another (text/ai.ts applyFind)
  const relic: Relic = { id, name: relicName(s, id, type, lead, subtype), type, subtype, star: g.star, value: forgedValue(g.value, picks, forgeUpgradeShare(s)), craftsmanship: craft, qualities, traits: [...g.traits], slot: null, text: g.text };
  s.roster.relics.push(relic);
  forgeRequest(s, relic, g.name);
  return { relic, extra };
}

/**
 * D-0802 point 3, relics.md sections 2, 3: the Forge's week, in the week's resolution right after home work (loop.md step 3c). With a
 * Material (or a relic) and its order on the place and a Forger who worked it this week (`work`: runHomeWork's lines), the relic is made
 * (the Material used up, the relic loose in the stock) or re-forged (its Craftsmanship raised to the Forger's), revealed on the report.
 * One a week. Its dice are its own stream (the seed and the week), so the foresee copy and the real week make the same relic and the main
 * stream draws nothing for it (preload.md). Returns the report's lines.
 */
export function forgeWeek(s: GameState, work: readonly WorkLine[], ev: GameEvent[]): string[] {
  const b = s.base.buildings[FORGE];
  if (!b) return [];
  const d = normDraft(s, s.roster.draft), line = work.find(w => w.building === FORGE && !w.note), who = line ? allUnits(s).find(u => u.id === line.unit) : undefined;
  if (!d && !line) return [];
  if (!d) return [`The Forge: ${who?.name ?? 'the Forger'} worked it, but nothing was on it: nothing was made.`];
  const p = forgePreview(s, d)!, what = p.relic?.name ?? p.material!.name;
  if (!line) return [`The Forge: ${what} waits on it, but no Forger worked it this week: nothing was made.`];
  const forger = who!, used = `${forger.name}'s ${p.forger.skill} ${p.forger.level}`;
  if (p.reforge) {
    const r = p.relic!;
    if (p.forger.craft <= r.craftsmanship) return [`The Forge: ${used} cannot raise ${r.name}'s Craftsmanship ${craftText(r.craftsmanship)}: nothing changed; it stays on the Forge.`];
    const was = r.craftsmanship;
    r.craftsmanship = p.forger.craft;
    s.roster.draft = null;
    s.roster.forged = { relic: r.id, reforged: true };
    tally(s, 'forge');
    const text = `The Forge re-forged ${r.name}, a ${r.type}: Craftsmanship ${craftText(was)} → ${craftText(r.craftsmanship)} (${used}).`;
    ev.push({ t: 'forge', material: null, relic: r.id, craftsmanship: r.craftsmanship, value: r.value, reforged: true, extra: false, by: forger.id, text });
    return [text];
  }
  const g = p.material!, main = s.rng, ahead = s.roster.forgeAhead;
  s.roster.forgeAhead = null;
  const asked = !!ahead && s.ai.requests.some(r => r.id === `forge:${ahead.relic}`);
  s.rng = seedRng(hash(`${s.seed}:forge:${s.week}`));
  let made: { relic: Relic; extra: boolean };
  try { made = strike(s, g, d.type, p.forger.craft, p.picks); } finally { s.rng = main; }
  const relic = made.relic;
  if (ahead?.relic === relic.id) { // D-0720: the copy's relic, written at the End week click; an answer already in stays in
    relic.name = ahead.name; relic.text = ahead.text; if (ahead.subtype) relic.subtype = ahead.subtype;
    if (!asked) s.ai.requests = s.ai.requests.filter(r => r.id !== `forge:${relic.id}`);
  }
  s.roster.materials = s.roster.materials.filter(x => x.id !== g.id);
  relic.forged = { week: s.week, by: forger.id }; // D-0630: the report's rare-relic note
  s.roster.draft = null;
  s.roster.forged = { relic: relic.id }; // D-0426 item 5: the reveal and its place choices on the Forge's screen
  tally(s, 'forge');
  const text = `The Forge made ${relic.name}, a ${d.type}, from ${g.name}: Craftsmanship ${craftText(relic.craftsmanship)} (${used}), ${valueText(relic)}. `
    + `${relic.qualities.map(q => effQualityText(q, relic.craftsmanship)).join(', ')}${made.extra ? ' (one more quality from the forging!)' : ''}; `
    + `${relic.traits.length ? `traits ${relic.traits.join(', ')}` : 'no traits'}.`;
  ev.push({ t: 'forge', material: g.id, relic: relic.id, craftsmanship: relic.craftsmanship, value: relic.value, reforged: false, extra: made.extra, by: forger.id, text });
  return [text];
}

/**
 * D-0426 item 4, D-1027 (prestige.md "The ladder"): the first relic prize, finished: a Material at `star` (leans dealt as a Material
 * ticket's, its value an outside ticket's at `level`, Claude's), struck with no Forger: its Craftsmanship is the rung's star (Claude's, as the
 * old prize's), one pick (its Type). Its Type is one an empty open slot asks among its Type leans, else one an empty slot asks, else its
 * strongest Type lean, so it can go into a slot at once (D-0426 item 5).
 */
export function prizeRelic(s: GameState, star: number, level: number, prefer?: readonly RelicType[]): Relic {
  const id = newId(s, 'g'), leans = dealMaterialLeans(s.rng, star, 5), rolled = rollMaterial(s.rng, star, leans);
  const g: Material = { id, name: materialName(s, id, materialLead(rolled.qualities)), value: outsideValue(level), ...rolled, text: ticketLine(s, { id, kind: 'material', star, leans }) };
  // `prefer`: the Types it must be dealt from when given (D-0799: the slots the prize opens), else the empty open slots' asks
  const asks = prefer?.length ? [...prefer] : openSlots(s).filter(x => !relicIn(s, x)).flatMap(x => slotAsk(s, x));
  const type = (typeLeans(g).map(l => l.name as RelicType).find(a => asks.includes(a))) ?? asks[0] ?? firstType(g);
  return strike(s, g, type, Math.min(5, Math.floor(star * 2) / 2), 1).relic;
}

// ------------------------------------------------------------ the Forge's screen (ids fm fr fcl fty, ARCHITECTURE.md)

/** The Forge's screen choices (its Forger place is the base module's assign / unassign): put a Material on (fm<id number>), a relic to re-forge (fr<id number>), take it off (fcl), its Type (fty<n>). */
export function forgeChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'forge' || !forgeOpen(s)) return [];
  const out: Choice[] = [], d = normDraft(s, s.roster.draft), instead = d ? ' (in place of the one there)' : '';
  for (const g of s.roster.materials) {
    if (d?.material === g.id) continue;
    const p = forgePreview(s, firstDraft(g))!;
    out.push({ id: `fm${idNum(g.id)}`, label: `Put ${g.name} ${starText(g.star)} on the Forge${instead} (${materialSummary(g)}): ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...firstDraft(g) }, preview: previewOf(p) });
  }
  for (const r of s.roster.relics) {
    if (d?.relic === r.id) continue;
    const p = forgePreview(s, reforgeDraft(r))!;
    if (p.forger.unit && p.forger.craft <= r.craftsmanship) continue; // the Forger as planned cannot raise it
    out.push({ id: `fr${idNum(r.id)}`, label: `Put ${r.name} (${r.type}, Craftsmanship ${craftText(r.craftsmanship)}) on the Forge to re-forge it${instead}: ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...reforgeDraft(r) }, preview: previewOf(p) });
  }
  if (!d) return out;
  const on = d.relic ? s.roster.relics.find(x => x.id === d.relic)!.name : s.roster.materials.find(x => x.id === d.material)!.name;
  out.push({ id: 'fcl', label: `Take ${on} off the Forge${d.relic ? '' : ' (it stays in the stock)'}`, group: 'forge', cmd: { t: 'forgeClear' } });
  if (d.relic) return out;
  RELIC_TYPES.forEach((type, i) => {
    if (type === d.type) return;
    const nd = { ...d, type }, p = forgePreview(s, nd)!, n = askedBy(s, type);
    out.push({ id: `fty${i + 1}`, group: 'forge', cmd: { t: 'forgeDraft', ...nd }, preview: previewOf(p),
      label: `Order Type ${type}, the Forger at ${p.forger.skill} ${p.forger.level}: ${previewText(p)}${n.open ? `, ${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `, ${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : ', no open slot takes it'}` });
  });
  return out;
}

/** D-0426 item 5: the open slots that take a Type: empty ones, and all of them (a relic there would be swapped out). */
export function askedBy(s: GameState, type: RelicType): { open: number; all: number } {
  const xs = openSlots(s).filter(x => slotAsk(s, x).includes(type));
  return { open: xs.filter(x => !relicIn(s, x)).length, all: xs.length };
}

/** A relic in one line for the screens: its Type, Craftsmanship, Value, qualities at their effective stars, traits. */
export const relicLine = (r: Relic): string =>
  `${r.type}, Craftsmanship ${craftText(r.craftsmanship)}, ${valueText(r)}; ${r.qualities.map(q => effQualityText(q, r.craftsmanship)).join(', ')}; ${r.traits.length ? `traits ${r.traits.map(traitText).join(', ')}` : 'no traits'}`;

/** D-0427, D-0802, D-1096: the Forge's screen in words, for both UIs: the Forger, what is on the place and its order, the relic it makes,
 *  the held Materials, and the relic it made last with where it goes. */
export function forgeLines(s: GameState): string[] {
  const ro = s.roster, out = [`The Forge: put a Material on it, order its Type and give it a Forger; the relic is made as the week ends. The Forger's skill in the Type's craft sets the Craftsmanship (Lv 5 1★, Lv 9 2★, Lv 13 3★, Lv 17 4★, Lv 21 5★): a quality works at most at the Craftsmanship. The Type pick cuts the value ${Math.round(P.relic.pickCut * 100)}%, but a Type the Material leans to is free. A relic put back on it is re-forged: its Craftsmanship rises to the Forger's.`];
  if (!forgeOpen(s)) return [...out, s.base.research.includes(FORGE) ? `Build the Forge from the base (${costText(buildCost(FORGE))}).` : `Research the Forge (Prestige tab: show research Forge), then build it (${costText(buildCost(FORGE))}).`];
  const last = lastForged(s);
  if (last) { // D-0426 item 5: the reveal, and where the new relic can go (its place choices are listed with the Forge's)
    const r = last.relic;
    out.push(
      `${last.reforged ? 'Re-forged' : 'Made'} last: ${r.name}: ${relicLine(r)}`,
      ...(r.slot ? [`  Placed in ${slotName(s, r.slot)}.`] : [`  Where it fits (place it with the rel choices below, or later from the Stock screen):`, ...fitLines(s, r, '    ')]),
      '  Relic slots:', ...relicSlotGuide(s).map(l => `    ${l}`), // D-0798 item 3: what is open and what opens the rest
    );
  }
  const d = normDraft(s, ro.draft), p = d && forgePreview(s, d), fw = forgerNow(s, d?.type ?? null), f = fw.forger;
  out.push(`Forger: ${f.unit ? `${f.name}, works at ${f.skill} ${f.level}: Craftsmanship ${craftText(f.craft)}${fw.away ? ' (AWAY this week: the Forge idles)' : ''}` : 'nobody (assign one below)'}`);
  if (!d || !p) {
    out.push('Forge place: empty. Put a Material (fm<n>) or a relic to re-forge (fr<n>) on it below.');
    if (f.unit && !fw.away) out.push(`  WARNING: ${f.name} works the Forge with nothing on it: nothing will be made this week.`);
  } else if (p.reforge) {
    const r = p.relic!;
    out.push(`Forge place: ${r.name} to re-forge (${relicLine(r)})`, `  It will have Craftsmanship ${craftText(p.craft)} (was ${craftText(r.craftsmanship)}); nothing else changes.`,
      p.why ? `  WARNING: nothing will change this week: ${p.why}.` : '  It will be re-forged as this week ends.');
  } else {
    const g = p.material!;
    out.push(
      `Forge place: ${g.name} ${starText(g.star)} (${materialSummary(g)})`,
      `  Order: Type ${d.type} · editable until End week`,
      `  The relic: Craftsmanship ${craftText(p.craft)} (${f.unit ? `${f.name}'s ${f.skill} ${f.level}` : 'no Forger'}), ${valueText({ value: p.value })} (${p.picks ? `the Material's ${Math.round(g.value)} less the Type pick's ${Math.round(P.relic.pickCut * 100)}%` : `the Material's ${Math.round(g.value)}: it leans to ${d.type}, no cut`})`,
      `  Its qualities at Craftsmanship ${craftText(p.craft)}: ${g.qualities.map(q => effQualityText(q, p.craft)).join(', ')}${g.traits.length ? `; traits ${g.traits.map(traitText).join(', ')}` : ''}`,
      `  Rolled as it is made: a ${Math.round(P.relic.extraQuality * 100)}% chance of one more quality.`,
      p.why ? `  WARNING: nothing will be made this week: ${p.why}.` : '  It will be made as this week ends.',
      `  Where it would fit:`, ...fitLines(s, draftRelic(s, d)!, '    '),
    );
  }
  out.push(`Materials held (${ro.materials.length}):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)} (${materialSummary(g)})${d?.material === g.id ? ' · on the Forge' : ''}`));
  const waiting = ro.tickets.filter(t => t.kind === 'material').length;
  if (waiting) out.push(`  ${waiting} Material Unknown${waiting === 1 ? '' : 's'} waiting: identify ${waiting === 1 ? 'it' : 'them'} on the Unknowns screen first (back, then unknowns).`);
  if (!ro.materials.length && !waiting) out.push('  none: Materials come as loot from quests and requests, and the Market sometimes has one.');
  return out;
}

/** D-0802: the End week warning on the Forge (both UIs: the End week label, the Week plan), or null when it will make a relic or stands idle with nothing on it and nobody in it. */
export function forgeNote(s: GameState): string | null {
  if (!forgeOpen(s)) return null;
  const d = normDraft(s, s.roster.draft), fw = forgerNow(s, d?.type ?? null);
  if (!d) return fw.forger.unit && !fw.away ? `The Forge: ${fw.forger.name} works it with nothing on it: nothing will be made` : null;
  const p = forgePreview(s, d)!;
  return p.why ? `The Forge: ${p.relic?.name ?? p.material!.name} waits on it, but ${p.why}: nothing will be made` : null;
}

/** The forge commands (already checked against choices()). */
export function applyForgeCommand(s: GameState, cmd: ({ t: 'forgeDraft' } & ForgeDraft) | { t: 'forgeClear' }, ev: GameEvent[]): void {
  if (!forgeOpen(s)) return err(ev, 'The Forge is not built.');
  if (cmd.t === 'forgeClear') { s.roster.draft = null; return; }
  const { t: _t, ...draft } = cmd, d = normDraft(s, draft);
  if (!d) return err(ev, 'No such Material or relic.');
  const cur = s.roster.draft;
  if (cur?.material !== d.material || cur?.relic !== d.relic) s.roster.forged = null; // something new on the Forge: the last reveal goes
  s.roster.draft = d;
}

/** relics.md section 5 (D-1096 points 10, 29): what the Market pays for a relic or a Material: its price (star line + value) x the trait factor x P.captives.marketCut. */
export const marketPrice = (x: { star: number; value: number; traits?: readonly RelicTrait[] }): number => Math.round(thingPrice(x) * traitSell({ traits: [...(x.traits ?? [])] }) * P.captives.marketCut);

// ------------------------------------------------------------ relic traits' effects (forge.md rule 6; P.forge.traits)

const traitSum = (r: Pick<Relic, 'traits'>, key: 'slot' | 'prestige' | 'morale'): number => (r.traits ?? []).reduce((a, t) => a + (P.forge.traits[t]?.[key] ?? 0), 0);
/** Slot-score points from a relic's traits (Sturdy, Storied, Warding). */
export const traitSlot = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'slot');
/** Prestige a placed relic's traits add (Gleaming). */
export const traitPrestige = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'prestige');
/** Morale a room relic's traits add to its merc (Blessed). */
export const traitMorale = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'morale');
/** D-1063: Terror a cell relic's traits add to its thrall: each trait's `terror`, else its `morale` (the cell relic mirrors the room relic). */
export const traitTerror = (r: Pick<Relic, 'traits'>): number => (r.traits ?? []).reduce((a, t) => a + (P.forge.traits[t]?.terror ?? P.forge.traits[t]?.morale ?? 0), 0);
/** The sale price factor from a relic's traits (Heirloom). */
export const traitSell = (r: Pick<Relic, 'traits'>): number => (r.traits ?? []).reduce((a, t) => a * (P.forge.traits[t]?.sell ?? 1), 1);
/** A relic's traits with their effects, for the screens: "Sturdy (+0.5 slot score)". */
export function traitText(t: RelicTrait): string {
  const e = P.forge.traits[t] ?? { weight: 0 }, parts = [
    e.slot ? `+${e.slot} slot score` : '', e.prestige ? `+${e.prestige} Prestige while placed` : '', e.morale ? `+${e.morale} Morale in a room` : '', e.sell ? `sells for x${e.sell}` : '',
  ].filter(Boolean);
  return `${t} (${parts.join(', ')})`;
}
