// engine/roster/forge: Materials and the relic forge (D-0427; docs/design/forge.md). A Material is the find (its found qualities
// and its ticket's Type and Skill leans never change, D-0466); the forge is the last, legible step: pick the Type first, optionally name
// the forged Skill quality and its stars, see the expected Craftsmanship, its spread and the gold cost, then commit. Picks always
// land and cost Craftsmanship; Craftsmanship is drawn from a bell curve around the shown value; the roster's best relevant skill
// is a threshold, not a slope (BT-010). Every number is P.forge (placeholders from the E-0103 mock for the balancer).
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng.

import { P } from '../params';
import { chance, float, int, pick, weighted, type RngState } from '../rng';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TRAITS, RELIC_TYPES, TYPE_SKILLS, type QualityGroup, type RelicTrait, type RelicType, type WorkSkill } from '../data';
import type { Choice, ForgeDraft, GameEvent, GameState, Lean, LeanResult, Material, Quality, Relic, Ticket, TicketKind } from '../types';
import { err, idNum, newId, round1, tally } from '../util';
import { forgeRequest, materialLead, materialName, relicName, starText, ticketLine } from '../text';
import { baseLevel, climbStar, levelStarCap } from './index';
import { STAR_NUM, STRENGTH_WORD, ticketFlavor, dealMaterialLeans, leanChance, leanResultsText, rollCurve, rollLeans } from './tickets';
import { FORGE_NODE, activeNodes, equipOpen, equipOpensAt, fitLines, openSlots, relicIn, relicNodeReady, relicSlotsOpen, slotAsk, slotName, treeOf } from '../base';
import { BUILDING_NAMES_DATA, RELIC_NAME } from '../data/names';
import { pensOpen } from './captives';

// ------------------------------------------------------------ the gate

/** D-0799 (designer: "the game should explicitly have an upgrade for smithy that allows it to forge relics"): the forge is open once
 *  the Smithy's tier-1 Relic forge upgrade is bought and running (was: once the Smithy is built, D-0427); it needs no worker. */
export const forgeOpen = (s: GameState): boolean => { const b = s.base.buildings.Smithy; return !!b && (activeNodes(s, b)[FORGE_NODE] ?? 0) > 0; };

/** The kinds of relic slot, in the order the guide lists them. */
export type SlotKindName = 'equip' | 'room' | 'building' | 'cell';
const SLOT_KIND_LABEL: Record<SlotKindName, string> = {
  equip: "Each merc's own relic slot", room: 'Dormitory room slots', building: 'Building slots', cell: 'Captive Quarters cell slots',
};

/**
 * D-0798, D-0799: one kind of relic slot as it stands now, in plain words for both UIs: open, bought but dark, on offer now (and
 * where), or what opens it. `open` is rules' slotOpen for that kind (the truth these words follow).
 */
export function relicSlotState(s: GameState, kind: SlotKindName): { open: boolean; label: string; state: string } {
  const names = BUILDING_NAMES_DATA, label = SLOT_KIND_LABEL[kind];
  if (kind === 'equip') return equipOpen(s)
    ? { open: true, label, state: 'open' }
    : { open: false, label, state: `opens with the Prestige prize at ${equipOpensAt()} Prestige held (the first relic prize)` };
  if (kind === 'building') {
    if (relicSlotsOpen(s)) return { open: true, label, state: 'open' };
    if (s.base.relicSlots) return { open: false, label, state: `the ${RELIC_NAME.name} research is bought but switched off (turn it on under Prestige in use)` };
    if (relicNodeReady(s)) return { open: false, label, state: `on offer now: the ${RELIC_NAME.name} research, on the Research screen` };
    return { open: false, label, state: `open with the ${RELIC_NAME.name} research, offered once any building reaches tier 2` };
  }
  const name = kind === 'room' ? 'Dormitory' : 'Captive Quarters', b = s.base.buildings[name];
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
  return (['equip', 'room', 'building', 'cell'] as const).map(k => { const x = relicSlotState(s, k); return `${x.label}: ${x.open ? 'open now' : x.state}.`; });
}

/**
 * D-0798 item 4: a Material's next step, for both UIs (a held Material, a waiting Material Unknown, the notice): the forge when a
 * Material is held and the forge is open, the Unknowns while only a Material Unknown waits, the Smithy's Relic Forge upgrade while
 * the forge is shut. `cli` is the text UI's way there. Null when there is no Material and no Material Unknown.
 */
export interface ForgeStep { go: 'forge' | 'unknowns' | 'research'; text: string; button: string; cli: string }
export function forgeStep(s: GameState): ForgeStep | null {
  const ro = s.roster, waiting = ro.tickets.some(t => t.kind === 'material');
  if (!ro.materials.length && !waiting) return null;
  if (!forgeOpen(s)) return s.base.buildings.Smithy
    ? { go: 'research', text: "Materials become relics once the Smithy's Relic Forge upgrade is bought.", button: 'Relic Forge upgrade ▸', cli: 'show research Smithy' }
    : { go: 'research', text: 'Materials become relics once the Smithy is built and its Relic Forge upgrade bought.', button: 'Smithy on Research ▸', cli: 'show research Smithy' };
  if (ro.materials.length) return { go: 'forge', text: "Materials become relics at the Smithy's forge.", button: 'To the forge ▸', cli: 'from the base: forge' };
  return { go: 'unknowns', text: 'A Material Unknown waits: identify it on the Unknowns screen, then forge it.', button: 'Identify it ▸', cli: 'from the base: unknowns' };
}

/** A ticket in plain words for a notice: its flavor and its star, no lean chips ("a dented crate (1★, Lv 6)"). */
const plainTicket = (t: Ticket): string => `${ticketFlavor(t)} (${STAR_NUM(t.star)}, Lv ${t.level})`;

/** D-0798: the notice when the relic forge opens (the Relic forge upgrade bought): what it is, the Material that came with it, how to forge, where relics go. */
export function forgeNotice(s: GameState, got: readonly Ticket[]): Extract<GameEvent, { t: 'notice' }> {
  const title = 'The Relic Forge is open', next = forgeStep(s);
  const lines = [
    'The Smithy now forges relics: a Material becomes a relic, for gold, at once and with no worker.',
    ...got.map(t => `A Material arrived with it: ${plainTicket(t)}. Identify it on the Unknowns screen, then forge it.`),
    'To forge: open the forge at the Smithy, pick a Material, then its Type; a Skill quality is up to you.',
    'More Materials are rare: quests drop them now and then, and the Market sometimes has one.',
    'Where a relic goes:', ...relicSlotGuide(s).map(l => `  ${l}`),
  ];
  const go = next?.go === 'research' ? null : next?.go ?? 'forge';
  const how = go === 'unknowns' ? '  (Identify it from the base: unknowns.)' : '  (Open it from the base: forge.)';
  return { t: 'notice', id: 'forge', title, lines, go, text: [`*** ${title.toUpperCase()} ***`, ...lines.map(l => `  ${l}`), how].join('\n') };
}

/**
 * The Unknown kinds that can be dealt now (quest drops, the Market, a free Unknown): recruit always, a captive only once the
 * pens stand (D-0428: the Captives' Yard), a Material only once the forge stands (D-0426, D-0427: a base without a forge never
 * receives a Material). No relic kind (D-0427).
 */
export const ticketKinds = (s: GameState): TicketKind[] => (['recruit', 'captive', 'material'] as TicketKind[]).filter(k => (k !== 'material' || forgeOpen(s)) && (k !== 'captive' || pensOpen(s)));
/** A dealt kind's weight (P.quest.unknownKinds), 0 for a kind not dealt now. */
export const kindWeight = (s: GameState, k: TicketKind): number => (ticketKinds(s).includes(k) ? P.quest.unknownKinds[k] ?? 0 : 0);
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

// ------------------------------------------------------------ the forge's numbers (forge.md rules 2–7)

/** forge.md rule 2: who in the roster has the best relevant skill for a Type, at its BASE level (mercs.md: requirements read the base). */
export interface Forger { unit: string | null; name: string; skill: WorkSkill; level: number }
export function bestForger(s: GameState, type: RelicType): Forger {
  let best: Forger = { unit: null, name: 'nobody', skill: TYPE_SKILLS[type][0]!, level: 0 };
  for (const m of s.roster.mercs) for (const k of TYPE_SKILLS[type]) {
    const lv = baseLevel(m, k);
    if (lv > best.level) best = { unit: m.id, name: m.name, skill: k, level: lv };
  }
  return best;
}

/** forge.md rule 5: the roster skill a Material needs for full value, from its star (over-leveling past it gives nothing, BT-010). */
export const forgeThreshold = (g: Pick<Material, 'star'>): number => { const t = P.forge.threshold; return Math.min(t.max, Math.round(t.perStar * g.star + t.plus)); };
/** The top star a named Skill quality may take: whole stars up to the Material's star and its level's quality-star cap (D-0299). */
export const forgeStarCap = (g: Pick<Material, 'star' | 'level'>): number => Math.max(1, Math.min(5, Math.floor(g.star), Math.floor(levelStarCap(g.level))));
/** forge.md rule 7: gold = balance.md's forge cost from the Material's star and level, × P.forge.cost.aimed with a named Skill. */
export function forgeGold(g: Pick<Material, 'star' | 'level'>, aimed: boolean): number {
  const c = P.forge.cost;
  return Math.round(c.base * (1 + c.perLevel * (g.level - 1)) * Math.pow(c.perStar, g.star - 1) * (aimed ? c.aimed : 1));
}

export interface ForgePreview {
  material: Material; draft: ForgeDraft; aimed: boolean; cap: number;
  forger: Forger; threshold: number; short: number; mult: number;
  lines: { label: string; cost: number }[]; // the picks' Craftsmanship cost before the shortfall multiplier
  cost: number; expected: number; sd: number; low: number; high: number; gold: number;
  why: string | null;      // what stops the forge now (null: it can be forged)
}

/** The draft's picks as legal values: stars within the cap, 1 when unaimed; null when its Material is gone. */
export function normDraft(s: GameState, d: ForgeDraft | null | undefined): ForgeDraft | null {
  const g = d && s.roster.materials.find(x => x.id === d.material);
  if (!d || !g) return null;
  const skill = d.skill && RELIC_SKILLS.includes(d.skill) ? d.skill : null;
  return { material: g.id, type: RELIC_TYPES.includes(d.type) ? d.type : firstType(g), skill, stars: skill ? Math.max(1, Math.min(forgeStarCap(g), Math.round(d.stars))) : 1 };
}
/** A Material's first draft: its strongest Type lean (D-0466 item 5), the Skill left to chance. */
export const firstDraft = (g: Material): ForgeDraft => ({ material: g.id, type: firstType(g), skill: null, stars: 1 });

/**
 * forge.md rules 4–5, 7: what a draft would forge, before committing (both UIs and the choices' previews read this). The
 * expected Craftsmanship = the Material's star − the picks' cost × (1 + P.forge.shortCost a level the roster's best skill is
 * short of the threshold), floored at P.forge.floor; the spread (sd) widens with an aimed Skill and each level short.
 */
export function forgePreview(s: GameState, d: ForgeDraft): ForgePreview | null {
  const draft = normDraft(s, d), g = draft && s.roster.materials.find(x => x.id === draft.material);
  if (!draft || !g) return null;
  const f = P.forge, aimed = draft.skill !== null, lines: ForgePreview['lines'] = [];
  const tc = typeCost(g, draft.type);
  if (tc > 0) lines.push({ label: `Type ${draft.type} (${typeCostText(g, draft.type)})`, cost: tc });
  if (draft.skill) {
    const leanP = skillLean(g, draft.skill), lean = leanP > 0, c = f.namedSkill - f.leanDiscount * leanP + f.perStar * (draft.stars - 1);
    if (c > 0) lines.push({ label: `Skill quality ${draft.skill} ${starText(draft.stars)}${lean ? ' (it leans this way: cheaper)' : ''}`, cost: c });
  }
  const forger = bestForger(s, draft.type), threshold = forgeThreshold(g), short = Math.max(0, threshold - forger.level);
  const mult = 1 + f.shortCost * short, cost = lines.reduce((a, l) => a + l.cost, 0) * mult;
  const expected = Math.max(f.floor, g.star - cost), sd = f.spread.base + (aimed ? f.spread.aimed : 0) + f.spread.perShort * short;
  const gold = forgeGold(g, aimed);
  const why = !forgeOpen(s) ? 'needs a Smithy' : s.gold < 0 ? 'in debt' : s.gold < gold ? 'not enough gold' : null; // loop.md checklist 16
  return {
    material: g, draft, aimed, cap: forgeStarCap(g), forger, threshold, short, mult, lines, cost, expected, sd,
    low: Math.max(f.floor, expected - sd), high: Math.min(5, expected + sd), gold, why,
  };
}

/** The preview as one line: "expected 2.5★ (typically 2.1 to 2.9), 45 gold". */
export const previewText = (p: ForgePreview): string =>
  `expected ${round1(p.expected)}★ (typically ${round1(p.low)} to ${round1(p.high)}), ${p.gold} gold`;
/** The numbers a choice's preview carries (both UIs). */
const previewOf = (p: ForgePreview): Record<string, unknown> => ({
  expected: round1(p.expected), sd: round1(p.sd), low: round1(p.low), high: round1(p.high), gold: p.gold, cost: round1(p.cost),
  threshold: p.threshold, forger: p.forger.name, skill: p.forger.skill, level: p.forger.level, short: p.short, why: p.why,
});

/**
 * D-0426 item 5 (the E-0103 mock's "where it would fit"): the relic a draft is expected to make, for the slot fits before committing:
 * its Type, the expected Craftsmanship, the found qualities and a named Skill quality. An unaimed Skill quality, a bonus one and
 * the traits are rolled on commit, so they are left out.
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
/** The forged relic against the Craftsmanship shown before the forge: lucky (half a star or more over), unlucky, or about as expected. */
export const luckText = (craftsmanship: number, expected: number): 'lucky' | 'unlucky' | 'about as expected' =>
  craftsmanship - expected >= 0.5 ? 'lucky' : craftsmanship - expected <= -0.5 ? 'unlucky' : 'about as expected';
/** D-0426 item 5: the relic the forge just made (null once it is gone: sold), with the Craftsmanship shown before it. */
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

/** The forge: always a relic, never destroys anything; the Material becomes the relic (D-0427). */
function forge(s: GameState, p: ForgePreview, ev: GameEvent[]): void {
  const g = p.material, d = p.draft;
  s.gold -= p.gold;
  const relic = strike(s, g, d.type, d.skill, d.stars, p.expected, p.sd), { craftsmanship, qualities, traits } = relic;
  s.roster.materials = s.roster.materials.filter(x => x.id !== g.id);
  relic.forged = { week: s.week, ...(p.forger.unit ? { by: p.forger.unit } : {}) }; // D-0630: the report's rare-relic note
  s.roster.draft = null;
  s.roster.forged = { relic: relic.id, expected: round1(p.expected) }; // D-0426 item 5: the reveal and its place choices on the forge screen
  tally(s, 'forge');
  const luck = luckText(craftsmanship, p.expected);
  const used = p.forger.unit ? `${p.forger.name}'s ${p.forger.skill} ${p.forger.level}` : `nobody's ${p.forger.skill}`;
  ev.push({
    t: 'forge', material: g.id, relic: relic.id, expected: round1(p.expected), craftsmanship,
    text: `Forged ${g.name} into ${relic.name}, a ${d.type} (${p.gold} gold): Craftsmanship ${starText(craftsmanship)}, ${luck} (expected ${round1(p.expected)}★). `
      + `${qualities.map(qualityText).join(', ')}${qualities.length - g.qualities.length > 1 ? ' (a bonus second Skill quality!)' : ''}; `
      + `${traits.length ? `traits ${traits.join(', ')}` : 'no traits'}. Skill used: ${used}.`,
  });
}

/**
 * D-0426 item 4 (prestige.md "The ladder"): a Prestige prize relic, finished: a Material at `star` and `level` (leans dealt as a
 * Material ticket's, D-0466; no ladder: the rung's star stands), struck as the forge strikes an unaimed draft with no picks
 * (expected Craftsmanship its star, the base spread; no gold, no Smithy, no skill threshold). Its Type is one an empty open slot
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

// ------------------------------------------------------------ the forge screen (ids fm fty fsk fst fgo, ARCHITECTURE.md)

/** The forge screen's choices: pick a Material (fm<id number>), its Type (fty<n>), the Skill quality (fsk0 random, fsk<n>) and stars (fst<n>), forge (fgo). */
export function forgeChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan' || s.screen.name !== 'forge' || !forgeOpen(s)) return [];
  const out: Choice[] = [], d = normDraft(s, s.roster.draft);
  for (const g of s.roster.materials) {
    if (d?.material === g.id) continue;
    const p = forgePreview(s, firstDraft(g))!;
    out.push({ id: `fm${idNum(g.id)}`, label: `Forge ${g.name} ${starText(g.star)} (${materialSummary(g)}): ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...firstDraft(g) }, preview: previewOf(p) });
  }
  if (!d) return out;
  const g = s.roster.materials.find(x => x.id === d.material)!;
  const draftChoice = (id: string, label: string, nd: ForgeDraft): void => {
    const p = forgePreview(s, nd)!;
    out.push({ id, label: `${label}: ${previewText(p)}`, group: 'forge', cmd: { t: 'forgeDraft', ...p.draft }, preview: previewOf(p) });
  };
  RELIC_TYPES.forEach((type, i) => {
    if (type === d.type) return;
    const b = bestForger(s, type), n = askedBy(s, type);
    draftChoice(`fty${i + 1}`, `Type ${type} (${typeCostText(g, type)}), best ${b.name} ${b.skill} ${b.level}${n.open ? `, ${n.open} empty slot${n.open > 1 ? 's' : ''} take it` : n.all ? `, ${n.all} taken slot${n.all > 1 ? 's' : ''} take it` : ', no open slot takes it'}`, { ...d, type });
  });
  if (d.skill) draftChoice('fsk0', 'Skill quality left to chance (usually a Skill lean, 1★)', { ...d, skill: null, stars: 1 });
  RELIC_SKILLS.forEach((k, i) => { if (k !== d.skill) draftChoice(`fsk${i + 1}`, `Skill quality ${k}${skillLean(g, k) ? ` (${STRENGTH_WORD[skillLeans(g).find(l => l.name === k)!.strength]} Skill lean: cheaper)` : ''} ${starText(d.skill ? d.stars : 1)}`, { ...d, skill: k, stars: d.skill ? d.stars : 1 }); });
  if (d.skill) for (let st = 1; st <= forgeStarCap(g); st++) if (st !== d.stars) draftChoice(`fst${st}`, `${d.skill} at ${starText(st)}`, { ...d, stars: st });
  const p = forgePreview(s, d)!;
  if (!p.why) out.push({ id: 'fgo', label: `Forge it: ${g.name} as a ${d.type}, ${d.skill ? `${d.skill} ${starText(d.stars)}` : 'Skill quality left to chance'}: ${previewText(p)}`, group: 'forge', cmd: { t: 'forge', ...d }, preview: previewOf(p) });
  return out;
}

/** D-0426 item 5: the open slots that take a Type: empty ones, and all of them (a relic there would be swapped out). */
export function askedBy(s: GameState, type: RelicType): { open: number; all: number } {
  const xs = openSlots(s).filter(x => slotAsk(s, x).includes(type));
  return { open: xs.filter(x => !relicIn(s, x)).length, all: xs.length };
}

/** D-0427 (forge.md): the forge screen's text, for both UIs: the Materials, the picks so far, who lends the skill, the costs, and why it cannot forge. */
export function forgeLines(s: GameState): string[] {
  const ro = s.roster, out = ['The forge: pick a Material, its Type first, then optionally the Skill quality and its stars. Picks always land and cost Craftsmanship; the result is drawn around the expected value.'];
  if (!forgeOpen(s)) return [...out, s.base.buildings.Smithy ? "Buy the Smithy's Relic Forge upgrade to forge (show research Smithy)." : "Build the Smithy, then buy its Relic Forge upgrade to forge (show research Smithy)."];
  out.push(`Materials (${ro.materials.length}):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)} (${materialSummary(g)})`));
  const waiting = ro.tickets.filter(t => t.kind === 'material').length;
  if (waiting) out.push(`  ${waiting} Material Unknown${waiting === 1 ? '' : 's'} waiting: identify ${waiting === 1 ? 'it' : 'them'} on the Unknowns screen first (back, then unknowns).`);
  if (!ro.materials.length && !waiting) out.push('  none: Materials drop from quests now and then, and the Market sometimes has one.');
  const last = lastForged(s);
  if (last) { // D-0426 item 5: the reveal, and where the new relic can go (its place choices are listed with the forge's)
    const r = last.relic;
    out.push(
      `Just forged: ${r.name}, a ${r.type}: Craftsmanship ${starText(r.craftsmanship)}, ${last.luck} (shown ${last.expected}★, Material ${starText(r.star)})`,
      `  ${r.qualities.map(qualityText).join(', ')}; ${r.traits.length ? `traits ${r.traits.map(traitText).join(', ')}` : 'no traits'}`,
      ...(r.slot ? [`  Placed in ${slotName(s, r.slot)}.`] : [`  Where it fits (place it with the rel choices below, or later from the Stock screen):`, ...fitLines(s, r, '    ')]),
      '  Relic slots:', ...relicSlotGuide(s).map(l => `    ${l}`), // D-0798 item 3: what is open and what opens the rest
    );
  }
  const d = normDraft(s, ro.draft), p = d && forgePreview(s, d);
  if (!d || !p) return [...out, 'Pick a Material below (fm<n>).'];
  const g = p.material;
  out.push(
    `Forging ${g.name} ${starText(g.star)}: Type ${d.type} (${typeCostText(g, d.type)}) · Skill quality ${d.skill ? `${d.skill} ${starText(d.stars)} (up to ${starText(forgeStarCap(g))})` : 'left to chance (usually a Skill lean, 1★)'}`,
    `  Skill used: ${p.forger.unit ? `${p.forger.name}, ${p.forger.skill} ${p.forger.level}` : `nobody holds ${p.forger.skill}`} · threshold ${forgeThreshold(g)} for a ${starText(g.star)} Material${p.short ? `: ${p.short} short, so each cost is x${round1(p.mult)} and the spread is wider` : ': met, more skill adds nothing'}`,
    ...p.lines.map(l => `  ${l.label}: −${round1(l.cost * p.mult)}★`),
    ...(p.lines.length ? [] : ['  No picks: no Craftsmanship cost.']),
    `  Expected Craftsmanship ${round1(p.expected)}★, typically ${round1(p.low)} to ${round1(p.high)} (68% of results) · gold ${p.gold}${p.why ? ` · cannot forge: ${p.why}` : ''}`,
    `  Rolled on commit, not aimable: 0 to 2 traits (${P.forge.traitCount.map((w, i) => `${i}: ${w}%`).join(', ')}) and a ${Math.round(P.forge.bonusSkill * 100)}% chance of a bonus second Skill quality at 1★.`,
    `  ${previewText(p)}`,
    `  Where it would fit (expected; the traits and an unaimed Skill quality come on commit):`,
    ...fitLines(s, draftRelic(s, d)!, '    '),
  );
  return out;
}

/** The forge commands (already checked against choices()). */
export function applyForgeCommand(s: GameState, cmd: { t: 'forgeDraft' | 'forge' } & ForgeDraft, ev: GameEvent[]): void {
  const { t: _t, ...draft } = cmd, d = normDraft(s, draft);
  if (!d || !forgeOpen(s)) return err(ev, 'Cannot forge that now.');
  if (cmd.t === 'forgeDraft') { s.roster.draft = d; s.roster.forged = null; return; }
  const p = forgePreview(s, d)!;
  if (p.why) return err(ev, `Cannot forge: ${p.why}.`);
  forge(s, p, ev);
}

// ------------------------------------------------------------ relic traits' effects (forge.md rule 6; P.forge.traits)

const traitSum = (r: Pick<Relic, 'traits'>, key: 'slot' | 'prestige' | 'morale'): number => (r.traits ?? []).reduce((a, t) => a + (P.forge.traits[t]?.[key] ?? 0), 0);
/** Slot-score points from a relic's traits (Sturdy, Storied, Warding). */
export const traitSlot = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'slot');
/** Prestige a placed relic's traits add (Gleaming). */
export const traitPrestige = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'prestige');
/** Morale a room relic's traits add to its merc (Blessed). */
export const traitMorale = (r: Pick<Relic, 'traits'>): number => traitSum(r, 'morale');
/** The sale price factor from a relic's traits (Heirloom). */
export const traitSell = (r: Pick<Relic, 'traits'>): number => (r.traits ?? []).reduce((a, t) => a * (P.forge.traits[t]?.sell ?? 1), 1);
/** A relic's traits with their effects, for the screens: "Sturdy (+0.5 slot score)". */
export function traitText(t: RelicTrait): string {
  const e = P.forge.traits[t] ?? { weight: 0 }, parts = [
    e.slot ? `+${e.slot} slot score` : '', e.prestige ? `+${e.prestige} Prestige while placed` : '', e.morale ? `+${e.morale} Morale in a room` : '', e.sell ? `sells for x${e.sell}` : '',
  ].filter(Boolean);
  return `${t} (${parts.join(', ')})`;
}
