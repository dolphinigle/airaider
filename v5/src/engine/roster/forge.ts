// engine/roster/forge: Materials and the Forge (D-0427, D-0802, D-0803; docs/design/forge.md). A Material is the find (its found
// qualities and its ticket's Type and Skill leans never change, D-0466); the Forge is the last, legible step, a building of its own:
// put a Material on its one Material place, order the Type first (optionally a named Skill quality and its stars), give its one
// Forger place a worker, and the relic is made as the week resolves (forgeWeek). Picks always land and cost Craftsmanship;
// Craftsmanship is drawn from a bell curve around the shown value; the Forge's work (any building's work-point formula) against the
// Material's need is a threshold, not a slope (BT-010). Every number is P.forge (placeholders for the balancer).
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng.

import { P } from '../params';
import { chance, float, int, pick, weighted, type RngState } from '../rng';
import { FOUND_GROUPS, JOBS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TRAITS, RELIC_TYPES, TYPE_SKILLS, type QualityGroup, type RelicTrait, type RelicType, type WorkSkill } from '../data';
import type { Choice, ForgeDraft, GameEvent, GameState, Lean, LeanResult, Material, Merc, Quality, Relic, Ticket, TicketKind, WorkLine } from '../types';
import { allUnits, err, hash, idNum, newId, round1, tally } from '../util';
import { seedRng } from '../rng';
import { forgeRequest, materialLead, materialName, relicName, starText, ticketLine } from '../text';
import { climbStar, effLevel, levelStarCap } from './index';
import { STAR_NUM, STRENGTH_WORD, ticketFlavor, dealMaterialLeans, leanChance, leanResultsText, rollCurve, rollLeans } from './tickets';
import { FORGE, activeNodes, activeSlots, activeTier, relicMod, buildCost, buildingWp, costText, figText, fitLines, forgeSkill, forgeType, isForgeUpgrade, openSlots, relicIn, relicNodeReady, relicSlotsOpen, slotAsk, slotName, treeOf, workerMods, workerW } from '../base';
import { wpCtx } from '../base/wp';
import { awayNow } from '../base/training';
import { BUILDING_NAMES_DATA, RELIC_NAME } from '../data/names';
import { pensOpen } from './captives';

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
const plainTicket = (t: Ticket): string => `${ticketFlavor(t)} (${STAR_NUM(t.star)}, Lv ${t.level})`;

/** D-0798, D-0802: the notice when the Forge is built: what it is, the Material that came with it, how a relic is made, where relics go. */
export function forgeNotice(s: GameState, got: readonly Ticket[]): Extract<GameEvent, { t: 'notice' }> {
  const title = 'The Forge is built', next = forgeStep(s);
  const lines = [
    'The Forge turns a Material into a relic. Any craft works here: the Forger works at the skill the ordered relic Type reads.',
    ...got.map(t => `A Material arrived with it: ${plainTicket(t)}. Identify it on the Unknowns screen first.`),
    'To forge: put a Material on the Forge, order its Type and give it a Forger. The relic is made as the week ends.',
    'More Materials are rare: quest drops, sometimes the Market.',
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

// ------------------------------------------------------------ Materials (forge.md rule 1, mercs.md "A Material is identified")

function pickSome<T>(r: RngState, xs: readonly T[], n: number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  return out;
}

/**
 * The found qualities (D-0427, D-0466 items 3, 6): 1–2 from Element, Style and Attribute, one per group; each found-quality lean
 * that applied is one of them, its star on the one curve from 1★ with the stars below the lean removed (a floor); the rest roll
 * free on the one curve (D-0464). Every star is capped by the level (D-0299's table).
 */
export function rollFound(r: RngState, level: number, leans: readonly LeanResult[] = []): Quality[] {
  const f = P.forge, cap = levelStarCap(level), hit = leans.filter(l => l.hit && l.star != null && l.group !== 'Skill' && l.group !== 'Trait');
  const n = Math.max(hit.length, weighted(r, f.foundCount.map((_, i) => i + 1), k => f.foundCount[k - 1]!));
  const out: Quality[] = hit.map(l => ({ group: l.group as QualityGroup, value: l.name, star: rollCurve(r, l.star!, cap, 1) }));
  const free = (FOUND_GROUPS as readonly QualityGroup[]).filter(g => !out.some(q => q.group === g));
  for (const group of pickSome(r, free, n - out.length)) out.push({ group, value: pick(r, QUALITY_VALUES[group]), star: rollCurve(r, 1, cap, 1) });
  return out;
}

/**
 * D-0427, D-0466: a Material's rolls at its reveal: its found-quality leans' strengths first (a Type or Skill lean is not rolled:
 * it keeps its strength for the forge, item 5), then its inherent star's climb (the pull ladder, D-0304, item 8: the leans do
 * not change), then the found qualities. `climb` false: no ladder (a Prestige prize relic: its star is the rung's).
 */
export function rollMaterial(r: RngState, star: number, level: number, leans: readonly Lean[], climb = true): Pick<Material, 'star' | 'qualities' | 'leans'> {
  const rolled = leans.map(l => (l.star != null && l.group !== 'Skill' ? rollLeans(r, [l])[0]! : { ...l, hit: true }));
  const top = climb ? climbStar(r, star) : star, qualities = rollFound(r, level, rolled);
  const got = (l: LeanResult): LeanResult => { const q = qualities.find(x => x.group === l.group && x.value === l.name); return l.star != null && q ? { ...l, got: q.star } : l; };
  return { star: top, qualities, leans: rolled.map(got) };
}

/** D-0427: a Material, made at the reveal of a material Unknown (its inherent star, level, line and leans). Its fallback name is its lead found quality and a stuff noun. */
export function newMaterial(s: GameState, star: number, level: number, text: string, leans: readonly Lean[] = []): Material {
  const id = newId(s, 'g'), rolled = rollMaterial(s.rng, star, level, leans);
  return { id, name: materialName(s, id, materialLead(rolled.qualities)), level, ...rolled, text };
}

/** D-0466 item 5: a Material's Type leans and Skill leans (unstarred: they keep their strength for the forge). */
export const typeLeans = (g: Pick<Material, 'leans'>): LeanResult[] => (g.leans ?? []).filter(l => l.group === 'Trait' && l.kind === 'Type');
export const skillLeans = (g: Pick<Material, 'leans'>): LeanResult[] => (g.leans ?? []).filter(l => l.group === 'Skill');
/** The chance of the Material's lean on a Type (0: none). */
export const typeLean = (g: Pick<Material, 'leans'>, type: RelicType): number => Math.max(0, ...typeLeans(g).filter(l => l.name === type).map(leanChance));
/** The chance of the Material's lean on a Skill (0: none). */
export const skillLean = (g: Pick<Material, 'leans'>, skill: string): number => Math.max(0, ...skillLeans(g).filter(l => l.name === skill).map(leanChance));
/** D-0466 item 5: what forging a Material as a Type costs in Craftsmanship: P.forge.offType × (1 − its Type lean's chance). */
export const typeCost = (g: Pick<Material, 'leans'>, type: RelicType): number => P.forge.offType * (1 - typeLean(g, type));
/** A Type pick's words: "Guaranteed Type lean: free", "Probably Type lean: −0.1★", "no Type lean: −0.5★". */
export function typeCostText(g: Pick<Material, 'leans'>, type: RelicType): string {
  const l = typeLeans(g).filter(x => x.name === type).sort((a, b) => leanChance(b) - leanChance(a))[0], c = typeCost(g, type);
  return `${l ? `${STRENGTH_WORD[l.strength]} Type lean` : 'no Type lean'}: ${c > 0 ? `−${round1(c)}★` : 'free'}`;
}
/** The Material's first Type: its strongest Type lean, else the first Type. */
export const firstType = (g: Pick<Material, 'leans'>): RelicType =>
  (typeLeans(g).slice().sort((a, b) => leanChance(b) - leanChance(a))[0]?.name as RelicType | undefined) ?? RELIC_TYPES[0]!;

/** A quality as the screens write it: "Style: Tribal 4★". */
export const qualityText = (q: Quality): string => `${q.group}: ${q.value} ${starText(q.star)}`;
/** A Material in one line for the screens: its level, found qualities, and its leans with their strengths (D-0466, D-0467). */
export const materialSummary = (g: Material): string =>
  `L${g.level}, ${g.qualities.map(qualityText).join(', ')}; leans ${leanResultsText(g.leans, true)}`;

// ------------------------------------------------------------ the Forge's work and the Material's need (D-0802 point 4, D-0803; forge.md rules 2, 5)

/** forge.md rule 2: a unit and the skill it brings to the ordered Type, at its working level (the level its work reads). */
export interface Forger { unit: string | null; name: string; skill: WorkSkill; level: number }
const asForger = (s: GameState, m: Merc | undefined, type: RelicType | null): Forger => {
  if (!m) return { unit: null, name: 'nobody', skill: TYPE_SKILLS[type ?? RELIC_TYPES[0]!][0]!, level: 0 };
  const k = forgeSkill(s, m, type) as WorkSkill;
  return { unit: m.id, name: m.name, skill: k, level: m.skills[k] ? round1(effLevel(m, k)) : 0 };
};
/** The unit (merc or thrall) who would work the Forge best for a Type: the highest working level at the skills the Type reads (the auto-player's staffing, a Type tile's hint). */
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

/** The Forge's work this week as planned now, for an order of `type` (D-0802 point 4): `at` the Forger works it (home, not on the quest or a loan). */
export interface ForgeWork { forger: Forger; at: boolean; work: number; base: number; eff: number; away: boolean }
/**
 * The Forge's work as any building's (D-0803: the same work-point formula): the Forger's W at the skill `type` reads (forge.md rule
 * 2, the best of that Type's skills it holds; none held: the unskilled floor) × (1 + worker mods) × (1 + the building's mods: tier
 * steps, named upgrades, gold levels, its relic) × its efficiency. buildingWp computes it; the week's resolution reads the same figure.
 */
export function forgeWork(s: GameState, type: RelicType | null = forgeType(s)): ForgeWork {
  const b = s.base.buildings[FORGE], m = forgerOf(s), forger = asForger(s, m, type);
  if (!b) return { forger, at: false, work: 0, base: 0, eff: 0, away: false };
  const ctx = wpCtx(s, awayNow(s)), act = activeNodes(s, b), j = JOBS[FORGE]![0]!;
  const usable = !!m && b.jobs[0]!.workers.slice(0, activeSlots(act, 0, FORGE)).includes(m.id), away = !!m && (ctx.gone.has(m.id) || ctx.taught.has(m.id));
  const at = usable && !away, jw = { ...j, skill: forger.skill }, power = m && at ? workerW(m, jw) * (1 + workerMods(m, jw, b)) : 0;
  const w = buildingWp(s, FORGE, { ctx, act, staff: m && at ? { present: [m], powers: [power], raw: power } : { present: [], powers: [], raw: 0 } });
  return { forger, at, work: w.wp, base: w.base, eff: w.eff, away };
}

/** D-0802 point 4: the Forge's work a Material needs for the full result, by its base star (P.forge.need, a half star midway); over it gives nothing more (BT-010). */
export function forgeNeed(g: Pick<Material, 'star'>): number {
  const t = P.forge.need, x = Math.max(1, Math.min(t.length, g.star)), lo = Math.floor(x), hi = Math.ceil(x);
  return round1(t[lo - 1]! + (t[hi - 1]! - t[lo - 1]!) * (x - lo));
}
/** The top star a named Skill quality may take: whole stars up to the Material's star and its level's quality-star cap (D-0299). */
export const forgeStarCap = (g: Pick<Material, 'star' | 'level'>): number => Math.max(1, Math.min(5, Math.floor(g.star), Math.floor(levelStarCap(g.level))));
/** forge.md rule 7: gold = balance.md's forge cost from the Material's star and level, × P.forge.cost.aimed with a named Skill (D-0802 point 6: paid as the relic is made). */
export function forgeGold(g: Pick<Material, 'star' | 'level'>, aimed: boolean): number {
  const c = P.forge.cost;
  return Math.round(c.base * (1 + c.perLevel * (g.level - 1)) * Math.pow(c.perStar, g.star - 1) * (aimed ? c.aimed : 1));
}

export interface ForgePreview {
  material: Material; draft: ForgeDraft; aimed: boolean; cap: number;
  forger: Forger; at: boolean; work: number; need: number; short: number; mult: number; // short: the share of the need the work misses (0 met, 1 none)
  lines: { label: string; cost: number }[]; // the picks' Craftsmanship cost before the shortfall multiplier
  cost: number; expected: number; sd: number; low: number; high: number; gold: number;
  why: string | null;      // what stops the relic being made as this week ends (null: it will be made)
}

/** The order's picks as legal values: stars within the cap, 1 when unaimed; null when its Material is gone. */
export function normDraft(s: GameState, d: ForgeDraft | null | undefined): ForgeDraft | null {
  const g = d && s.roster.materials.find(x => x.id === d.material);
  if (!d || !g) return null;
  const skill = d.skill && RELIC_SKILLS.includes(d.skill) ? d.skill : null;
  return { material: g.id, type: RELIC_TYPES.includes(d.type) ? d.type : firstType(g), skill, stars: skill ? Math.max(1, Math.min(forgeStarCap(g), Math.round(d.stars))) : 1 };
}
/** A Material's first order: its strongest Type lean (D-0466 item 5), the Skill left to chance. */
export const firstDraft = (g: Material): ForgeDraft => ({ material: g.id, type: firstType(g), skill: null, stars: 1 });

/**
 * forge.md rules 4–5, 7, D-0802 point 4: what an order would make as the week ends (both UIs and the choices' previews read this).
 * The expected Craftsmanship = the Material's star − the picks' cost × (1 + P.forge.shortCost × the share of the Material's need
 * the Forge's work misses), floored at P.forge.floor; the spread (sd) widens with an aimed Skill and the share short. `work`: the
 * Forge's work to read (the week's resolution passes what ran; default: this week as planned now, for the order's Type).
 */
export function forgePreview(s: GameState, d: ForgeDraft, work?: number): ForgePreview | null {
  const draft = normDraft(s, d), g = draft && s.roster.materials.find(x => x.id === draft.material);
  if (!draft || !g) return null;
  const f = P.forge, aimed = draft.skill !== null, lines: ForgePreview['lines'] = [];
  const tc = typeCost(g, draft.type);
  if (tc > 0) lines.push({ label: `Type ${draft.type} (${typeCostText(g, draft.type)})`, cost: tc });
  if (draft.skill) {
    const leanP = skillLean(g, draft.skill), lean = leanP > 0, c = f.namedSkill - f.leanDiscount * leanP + f.perStar * (draft.stars - 1);
    if (c > 0) lines.push({ label: `Skill quality ${draft.skill} ${starText(draft.stars)}${lean ? ' (it leans this way: cheaper)' : ''}`, cost: c });
  }
  const fw = forgeWork(s, draft.type), w = work ?? fw.work, need = forgeNeed(g), short = need > 0 ? Math.max(0, Math.min(1, 1 - w / need)) : 0;
  const mult = 1 + f.shortCost * short, cost = lines.reduce((a, l) => a + l.cost, 0) * mult;
  const expected = Math.max(f.floor, g.star - cost), sd = f.spread.base + (aimed ? f.spread.aimed : 0) + f.spread.perShort * short;
  const gold = forgeGold(g, aimed);
  const why = !forgeOpen(s) ? 'the Forge is not built' : !fw.forger.unit ? 'no Forger on the Forge'
    : fw.away ? `${fw.forger.name} is away this week` : !fw.at ? `${fw.forger.name}'s place is dark` : s.gold < 0 ? 'in debt' : s.gold < gold ? `not enough gold (${gold} needed)` : null;
  return {
    material: g, draft, aimed, cap: forgeStarCap(g), forger: fw.forger, at: fw.at, work: round1(w), need, short, mult, lines, cost, expected, sd,
    low: Math.max(f.floor, expected - sd), high: Math.min(5, expected + sd), gold, why,
  };
}

/** The preview as one line: "expected 2.5★ (typically 2.1 to 2.9), 45 gold". */
export const previewText = (p: ForgePreview): string =>
  `expected ${round1(p.expected)}★ (typically ${round1(p.low)} to ${round1(p.high)}), ${p.gold} gold`;
/** The Forge's work against the Material's need, in words: "work 2.4 of the 2.7 it needs (a tenth short: each cost x1.03, a wider spread)". */
export const needText = (p: Pick<ForgePreview, 'work' | 'need' | 'short' | 'mult'>): string =>
  `work ${figText(p.work)} of the ${figText(p.need)} it needs${p.short > 0 ? ` (${Math.round(p.short * 100)}% short: each cost x${round2(p.mult)}, a wider spread)` : ' (met: more work adds nothing)'}`;
const round2 = (x: number): number => Math.round(x * 100) / 100;
/** The numbers a choice's preview carries (both UIs). */
const previewOf = (p: ForgePreview): Record<string, unknown> => ({
  expected: round1(p.expected), sd: round1(p.sd), low: round1(p.low), high: round1(p.high), gold: p.gold, cost: round1(p.cost),
  need: p.need, work: p.work, forger: p.forger.name, skill: p.forger.skill, level: p.forger.level, short: round2(p.short), why: p.why,
});

/** One Forge upgrade not working now that would raise its work: a tier step or named upgrade not bought (or bought but switched off), a gold level, its relic slot. */
export interface ForgeRaise { label: string; state: 'not bought' | 'switched off' | 'next level' | 'empty'; pct: number; work: number }
/** D-0802 item 8, D-0803: what would raise the Forge's work this week, each with the work it would put out (the Forger as planned now). */
export function forgeRaises(s: GameState): ForgeRaise[] {
  const b = s.base.buildings[FORGE];
  if (!b) return [];
  const fw = forgeWork(s), act = activeNodes(s, b), names = BUILDING_NAMES_DATA[FORGE], out: ForgeRaise[] = [];
  const at = (pct: number): number => round1(fw.work + fw.base * pct * b.eff);
  for (const n of treeOf(FORGE)) {
    if (act[n.id] || (n.kind !== 'tier' && !isForgeUpgrade(FORGE, n))) continue;
    const pct = n.kind === 'tier' ? P.forge.tierStepMod : P.forge.upgradeMod, step = n.kind === 'tier' ? names?.steps[n.tier - 2]?.name : undefined;
    const label = n.kind === 'tier' ? `Tier ${n.tier}${step ? ` (${step})` : ''}` : `${names?.items?.[n.label] ?? n.label} (tier ${n.tier})`;
    out.push({ label, state: b.nodes[n.id] ? 'switched off' : 'not bought', pct, work: at(pct) });
  }
  if (activeTier(act) >= P.base.goldBranch.fromTier) out.push({ label: 'A gold level', state: 'next level', pct: P.base.goldBranch.pct, work: at(P.base.goldBranch.pct) });
  if (relicSlotsOpen(s) && !relicIn(s, { kind: 'building', building: FORGE })) out.push({ label: "A relic in the Forge's relic slot", state: 'empty', pct: relicMod(FORGE_RELIC_SCORE), work: at(relicMod(FORGE_RELIC_SCORE)) });
  return out;
}
/** The slot score the Forge's empty relic slot is quoted at (a relic's worth has no cap, D-1022: the line names the score). */
const FORGE_RELIC_SCORE = 5;
/** A raise in words: "Master's Bench (tier 2), not bought: +25%, work 2.1". */
export const raiseLine = (r: ForgeRaise): string => `${r.label}, ${r.state}: +${Math.round(r.pct * 100)}%${r.state === 'empty' ? ` at a slot score of ${FORGE_RELIC_SCORE}` : ''}, work ${figText(r.work)}`;

/**
 * D-0426 item 5 (the E-0103 mock's "where it would fit"): the relic an order is expected to make, for the slot fits before End week:
 * its Type, the expected Craftsmanship, the found qualities and a named Skill quality. An unaimed Skill quality, a bonus one and
 * the traits are rolled as it is made, so they are left out.
 */
export function draftRelic(s: GameState, d: ForgeDraft): Relic | null {
  const p = forgePreview(s, d);
  if (!p) return null;
  const g = p.material, q = p.draft;
  return {
    id: '', name: `${g.name} as a ${q.type}`, type: q.type, star: g.star, level: g.level, craftsmanship: round1(p.expected),
    qualities: [...g.qualities.map(x => ({ ...x })), ...(q.skill ? [{ group: 'Skill' as const, value: q.skill, star: q.stars }] : [])], traits: [], slot: null, text: '',
  };
}
/** The made relic against the Craftsmanship shown before End week: lucky (half a star or more over), unlucky, or about as expected. */
export const luckText = (craftsmanship: number, expected: number): 'lucky' | 'unlucky' | 'about as expected' =>
  craftsmanship - expected >= 0.5 ? 'lucky' : craftsmanship - expected <= -0.5 ? 'unlucky' : 'about as expected';
/** D-0426 item 5: the relic the Forge made last (null once it is gone: sold), with the Craftsmanship shown before it. */
export function lastForged(s: GameState): { relic: Relic; expected: number; luck: string } | null {
  const f = s.roster.forged, r = f && s.roster.relics.find(x => x.id === f.relic);
  return f && r ? { relic: r, expected: f.expected, luck: luckText(r.craftsmanship, f.expected) } : null;
}

// ------------------------------------------------------------ the draw (forge.md rules 3, 4, 6)

/** A standard normal from s.rng (Box-Muller, two draws). */
function gauss(r: RngState): number {
  const u = 1 - float(r), v = float(r);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
const half = (x: number): number => Math.round(x * 2) / 2;

/** forge.md rule 6: 0–2 unaimed traits by P.forge.traitCount, each drawn by its weight without repeats. */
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
 * The draw the forge and a Prestige relic share (forge.md rules 3, 4, 6): Craftsmanship from the bell curve around `expected`
 * (sd), the Skill quality (the named one, else usually a Skill lean), maybe a bonus second one, 0–2 unaimed traits. The relic joins
 * the stock with its `forge` AI request (name and flavor line).
 */
function strike(s: GameState, g: Material, type: RelicType, skill: string | null, stars: number, expected: number, sd: number): Relic {
  const r = s.rng, f = P.forge;
  const craftsmanship = Math.max(f.floor, Math.min(5, half(expected + sd * gauss(r))));
  // D-0466 item 5: an unaimed Skill quality follows a Skill lean (picked by its strength's chance) P.forge.leanFollow of the time
  const sl = skillLeans(g), first = skill ?? (sl.length && chance(r, f.leanFollow) ? weighted(r, sl, leanChance).name : pick(r, RELIC_SKILLS));
  const qualities: Quality[] = [...g.qualities.map(q => ({ ...q })), { group: 'Skill', value: first, star: skill ? stars : 1 }];
  if (chance(r, f.bonusSkill)) { // forge.md rule 3: sometimes a bonus second Skill quality at 1★
    const other = sl.map(l => l.name).filter(x => x !== first);
    qualities.push({ group: 'Skill', value: other.length && chance(r, f.bonusLean) ? pick(r, other) : pick(r, RELIC_SKILLS.filter(x => x !== first)), star: 1 });
  }
  const traits = rollTraits(r);
  const id = newId(s, 'r'), lead = qualities.find(q => q.group === 'Style')?.value ?? qualities.find(q => q.group === 'Element')?.value ?? null;
  const relic: Relic = { id, name: relicName(s, id, type, lead), type, star: g.star, level: g.level, craftsmanship, qualities, traits, slot: null, text: g.text };
  s.roster.relics.push(relic);
  forgeRequest(s, relic, g.name);
  return relic;
}

/**
 * D-0802 point 3 (designer: "put a worker and a material on it to forge a relic at the end of the week"): the Forge's week, in the
 * week's resolution right after home work (loop.md step 3c). With a Material and its order on it and a Forger who worked it this
 * week (`work`: runHomeWork's lines), the relic is made: the gold paid (D-0802 point 6), the Material used up, the relic loose in
 * the stock, revealed on the report. Effectiveness is the Forge's work that week against the Material's need (forgePreview). One a
 * week at most. A Material and no Forger, a Forger and no Material, or too little gold: nothing is made and the report says why.
 * Its dice are its own stream (seeded by the seed and the week), so the foresee copy and the real week make the same relic and the
 * main stream draws nothing for it (preload.md). Returns the report's lines.
 */
export function forgeWeek(s: GameState, work: readonly WorkLine[], ev: GameEvent[]): string[] {
  const b = s.base.buildings[FORGE];
  if (!b) return [];
  const d = normDraft(s, s.roster.draft), line = work.find(w => w.building === FORGE && !w.note), who = line ? allUnits(s).find(u => u.id === line.unit) : undefined;
  if (!d && !line) return [];
  if (!d) return [`The Forge: ${who?.name ?? 'the Forger'} worked it, but no Material was on it: nothing was made.`];
  const g = s.roster.materials.find(x => x.id === d.material)!;
  if (!line) return [`The Forge: ${g.name} waits on it, but no Forger worked it this week: nothing was made.`];
  const p = forgePreview(s, d, line.wp)!;
  if (s.gold < p.gold) return [`The Forge: not enough gold to forge ${g.name} (${p.gold} needed, ${s.gold} held): nothing was made; the Material stays on it.`];
  const main = s.rng, ahead = s.roster.forgeAhead;
  s.roster.forgeAhead = null;
  const asked = !!ahead && s.ai.requests.some(r => r.id === `forge:${ahead.relic}`);
  s.rng = seedRng(hash(`${s.seed}:forge:${s.week}`));
  let relic: Relic;
  try { relic = strike(s, g, d.type, d.skill, d.stars, p.expected, p.sd); } finally { s.rng = main; }
  if (ahead?.relic === relic.id) { // D-0720: the copy's relic, written at the End week click; an answer already in stays in
    relic.name = ahead.name; relic.text = ahead.text;
    if (!asked) s.ai.requests = s.ai.requests.filter(r => r.id !== `forge:${relic.id}`);
  }
  s.gold -= p.gold;
  s.roster.materials = s.roster.materials.filter(x => x.id !== g.id);
  const forger = who!, used = `${forger.name}'s ${p.forger.skill} ${p.forger.level}`;
  relic.forged = { week: s.week, by: forger.id }; // D-0630: the report's rare-relic note
  s.roster.draft = null;
  s.roster.forged = { relic: relic.id, expected: round1(p.expected) }; // D-0426 item 5: the reveal and its place choices on the Forge's screen
  tally(s, 'forge');
  const { craftsmanship, qualities, traits } = relic, luck = luckText(craftsmanship, p.expected);
  const text = `The Forge made ${relic.name}, a ${d.type}, from ${g.name} (${p.gold} gold): Craftsmanship ${starText(craftsmanship)}, ${luck} (expected ${round1(p.expected)}★). `
    + `${qualities.map(qualityText).join(', ')}${qualities.length - g.qualities.length > 1 ? ' (a bonus second Skill quality!)' : ''}; `
    + `${traits.length ? `traits ${traits.join(', ')}` : 'no traits'}. ${used}, ${needText(p)}.`;
  ev.push({ t: 'forge', material: g.id, relic: relic.id, expected: round1(p.expected), craftsmanship, work: p.work, need: p.need, gold: p.gold, aimed: p.aimed, by: forger.id, text });
  return [text];
}

/**
 * D-0426 item 4 (prestige.md "The ladder"): a Prestige prize relic, finished: a Material at `star` and `level` (leans dealt as a
 * Material ticket's, D-0466; no ladder: the rung's star stands), struck as the forge strikes an unaimed order with no picks
 * (expected Craftsmanship its star, the base spread; no gold, no Forge, no need). Its Type is one an empty open slot
 * asks among its Type leans, else one an empty slot asks, else its strongest Type lean, so it can go into a slot at once (D-0426
 * item 5). Claude's reading.
 */
export function prizeRelic(s: GameState, star: number, level: number, prefer?: readonly RelicType[]): Relic {
  const id = newId(s, 'g'), leans = dealMaterialLeans(s.rng, star, levelStarCap(level)), rolled = rollMaterial(s.rng, star, level, leans, false);
  const g: Material = { id, name: materialName(s, id, materialLead(rolled.qualities)), level, ...rolled, text: ticketLine(s, { id, kind: 'material', star, leans }) };
  // `prefer`: the Types it must be dealt from when given (D-0799: the slots the prize opens), else the empty open slots' asks
  const asks = prefer?.length ? [...prefer] : openSlots(s).filter(x => !relicIn(s, x)).flatMap(x => slotAsk(s, x));
  const type = (typeLeans(g).map(l => l.name as RelicType).find(a => asks.includes(a))) ?? asks[0] ?? firstType(g);
  return strike(s, g, type, null, 1, g.star, P.forge.spread.base);
}

// ------------------------------------------------------------ the Forge's screen (ids fm fcl fty fsk fst, ARCHITECTURE.md)

/** The Forge's screen choices (its Forger place is the base module's assign / unassign): put a Material on (fm<id number>), take it off (fcl), its Type (fty<n>), the Skill quality (fsk0 random, fsk<n>) and stars (fst<n>). */
export function forgeChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'forge' || !forgeOpen(s)) return [];
  const out: Choice[] = [], d = normDraft(s, s.roster.draft);
  for (const g of s.roster.materials) {
    if (d?.material === g.id) continue;
    const p = forgePreview(s, firstDraft(g))!;
    out.push({ id: `fm${idNum(g.id)}`, label: `Put ${g.name} ${starText(g.star)} on the Forge${d ? ' (in place of the one there)' : ''} (${materialSummary(g)}; needs work ${figText(p.need)}): ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...firstDraft(g) }, preview: previewOf(p) });
  }
  if (!d) return out;
  const g = s.roster.materials.find(x => x.id === d.material)!;
  out.push({ id: 'fcl', label: `Take ${g.name} off the Forge (it stays in the stock)`, group: 'forge', cmd: { t: 'forgeClear' } });
  const draftChoice = (id: string, label: string, nd: ForgeDraft): void => {
    const p = forgePreview(s, nd)!;
    out.push({ id, label: `${label}: ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...p.draft }, preview: previewOf(p) });
  };
  RELIC_TYPES.forEach((type, i) => {
    if (type === d.type) return;
    const fw = forgeWork(s, type), n = askedBy(s, type);
    draftChoice(`fty${i + 1}`, `Order Type ${type} (${typeCostText(g, type)}), the Forger at ${fw.forger.skill} ${fw.forger.level}, work ${figText(fw.work)}${n.open ? `, ${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `, ${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : ', no open slot takes it'}`, { ...d, type });
  });
  if (d.skill) draftChoice('fsk0', 'Skill quality left to chance (usually a Skill lean, 1★)', { ...d, skill: null, stars: 1 });
  RELIC_SKILLS.forEach((k, i) => { if (k !== d.skill) draftChoice(`fsk${i + 1}`, `Skill quality ${k}${skillLean(g, k) ? ` (${STRENGTH_WORD[skillLeans(g).find(l => l.name === k)!.strength]} Skill lean: cheaper)` : ''} ${starText(d.skill ? d.stars : 1)}`, { ...d, skill: k, stars: d.skill ? d.stars : 1 }); });
  if (d.skill) for (let st = 1; st <= forgeStarCap(g); st++) if (st !== d.stars) draftChoice(`fst${st}`, `${d.skill} at ${starText(st)}`, { ...d, stars: st });
  return out;
}

/** D-0426 item 5: the open slots that take a Type: empty ones, and all of them (a relic there would be swapped out). */
export function askedBy(s: GameState, type: RelicType): { open: number; all: number } {
  const xs = openSlots(s).filter(x => slotAsk(s, x).includes(type));
  return { open: xs.filter(x => !relicIn(s, x)).length, all: xs.length };
}

/** D-0427, D-0802: the Forge's screen in words, for both UIs: the Forger, the Material on it and its order, what the Forge will put
 *  out this week against what the Material needs and what that does to the expected Craftsmanship, what would raise the work, the
 *  held Materials, and the relic it made last with where it goes. */
export function forgeLines(s: GameState): string[] {
  const ro = s.roster, out = ['The Forge: put a Material on it, order its Type (then optionally a Skill quality and its stars) and give it a Forger; the relic is made as the week ends. Any craft works here: the Forger works at the skill the Type reads.'];
  if (!forgeOpen(s)) return [...out, s.base.research.includes(FORGE) ? `Build the Forge from the base (${costText(buildCost(FORGE))}).` : `Research the Forge (Prestige tab: show research Forge), then build it (${costText(buildCost(FORGE))}).`];
  const last = lastForged(s);
  if (last) { // D-0426 item 5: the reveal, and where the new relic can go (its place choices are listed with the Forge's)
    const r = last.relic;
    out.push(
      `Made last: ${r.name}, a ${r.type}: Craftsmanship ${starText(r.craftsmanship)}, ${last.luck} (expected ${last.expected}★, Material ${starText(r.star)})`,
      `  ${r.qualities.map(qualityText).join(', ')}; ${r.traits.length ? `traits ${r.traits.map(traitText).join(', ')}` : 'no traits'}`,
      ...(r.slot ? [`  Placed in ${slotName(s, r.slot)}.`] : [`  Where it fits (place it with the rel choices below, or later from the Stock screen):`, ...fitLines(s, r, '    ')]),
      '  Relic slots:', ...relicSlotGuide(s).map(l => `    ${l}`), // D-0798 item 3: what is open and what opens the rest
    );
  }
  const d = normDraft(s, ro.draft), p = d && forgePreview(s, d), fw = forgeWork(s);
  const f = fw.forger;
  out.push(`Forger: ${f.unit ? `${f.name}, works at ${f.skill} ${f.level}${fw.away ? ' (AWAY this week: the Forge idles)' : ''}` : 'nobody (assign one below)'} · the Forge's work this week ${figText(fw.work)}`);
  if (!d || !p) {
    out.push('Material place: empty. Put a Material on it below (fm<n>).');
    if (f.unit && !fw.away) out.push(`  WARNING: ${f.name} works the Forge with no Material on it: nothing will be made this week.`);
  } else {
    const g = p.material;
    out.push(
      `Material place: ${g.name} ${starText(g.star)} (${materialSummary(g)})`,
      `  Order: Type ${d.type} (${typeCostText(g, d.type)}) · Skill quality ${d.skill ? `${d.skill} ${starText(d.stars)} (up to ${starText(forgeStarCap(g))})` : 'left to chance (usually a Skill lean, 1★)'} · editable until End week`,
      `  This Material needs work ${figText(p.need)}; the Forge puts out ${figText(p.work)}${p.short > 0 ? `: ${Math.round(p.short * 100)}% short, so each Craftsmanship cost is x${round2(p.mult)} and the spread is wider` : ': met, more work adds nothing'}.`,
      ...p.lines.map(l => `  ${l.label}: −${round1(l.cost * p.mult)}★`),
      ...(p.lines.length ? [] : ['  No picks: no Craftsmanship cost.']),
      `  Expected Craftsmanship ${round1(p.expected)}★, typically ${round1(p.low)} to ${round1(p.high)} (68% of results) · gold ${p.gold}, paid as it is made`,
      p.why ? `  WARNING: nothing will be made this week: ${p.why}.` : '  It will be made as this week ends.',
      `  Rolled as it is made, not aimable: 0 to 2 traits (${P.forge.traitCount.map((w, i) => `${i}: ${w}%`).join(', ')}) and a ${Math.round(P.forge.bonusSkill * 100)}% chance of a bonus second Skill quality at 1★.`,
      `  Where it would fit (expected; the traits and an unaimed Skill quality come as it is made):`,
      ...fitLines(s, draftRelic(s, d)!, '    '),
    );
  }
  const raises = forgeRaises(s);
  if (raises.length) out.push('What would raise the Forge\'s work (buy upgrades on the Research screen):', ...raises.map(r => `  ${raiseLine(r)}`));
  out.push(`Materials held (${ro.materials.length}):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)}, needs work ${figText(forgeNeed(g))} (${materialSummary(g)})${d?.material === g.id ? ' · on the Forge' : ''}`));
  const waiting = ro.tickets.filter(t => t.kind === 'material').length;
  if (waiting) out.push(`  ${waiting} Material Unknown${waiting === 1 ? '' : 's'} waiting: identify ${waiting === 1 ? 'it' : 'them'} on the Unknowns screen first (back, then unknowns).`);
  if (!ro.materials.length && !waiting) out.push('  none: Materials drop from quests now and then, and the Market sometimes has one.');
  return out;
}

/** D-0802: the End week warning on the Forge (both UIs: the End week label, the Week plan), or null when it will make a relic or stands idle with nothing on it and nobody in it. */
export function forgeNote(s: GameState): string | null {
  if (!forgeOpen(s)) return null;
  const d = normDraft(s, s.roster.draft), fw = forgeWork(s);
  if (!d) return fw.forger.unit && !fw.away ? `The Forge: ${fw.forger.name} works it with no Material on it: nothing will be made` : null;
  const p = forgePreview(s, d)!;
  return p.why ? `The Forge: ${p.material.name} waits on it, but ${p.why}: nothing will be made` : null;
}

/** The forge commands (already checked against choices()). */
export function applyForgeCommand(s: GameState, cmd: ({ t: 'forgeDraft' } & ForgeDraft) | { t: 'forgeClear' }, ev: GameEvent[]): void {
  if (!forgeOpen(s)) return err(ev, 'The Forge is not built.');
  if (cmd.t === 'forgeClear') { s.roster.draft = null; return; }
  const { t: _t, ...draft } = cmd, d = normDraft(s, draft);
  if (!d) return err(ev, 'No such Material.');
  if (s.roster.draft?.material !== d.material) s.roster.forged = null; // a new Material on the Forge: the last reveal goes
  s.roster.draft = d;
}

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
