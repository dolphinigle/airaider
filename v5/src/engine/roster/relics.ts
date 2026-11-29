// engine/roster/relics: relics drop finished (D-1178; docs/design/relics.md). A relic Unknown reveals a relic at once: its star (rarity)
// and value come from its ticket, its Type from its Type lean (else random of the six), its subtype from the AI's pick (else dealt), its
// qualities from the ticket's roll (the one ticket formula). No Forge, no Craftsmanship, no traits. Numbers: P.relic.
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng.

import { P } from '../params';
import { int, pick, weighted, type RngState } from '../rng';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TYPES, type QualityGroup, type RelicType } from '../data';
import type { GameState, Lean, LeanResult, Quality, Relic, TicketKind } from '../types';
import { newId } from '../util';
import { relicName, relicRequest, relicSubtype, starText, ticketLine } from '../text';
import { dealRelicLeans, leanChance, rollCurve, rollLeans } from './tickets';
import { activeNodes, openSlots, relicIn, relicNodeReady, relicSlotsOpen, slotAsk, treeOf } from '../base';
import { BUILDING_NAMES_DATA, RELIC_NAME } from '../data/names';
import { pensOpen } from './captives';
import { outsideValue, thingPrice, valueStar } from './value';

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

/** D-0798, D-0799: where a relic goes, in plain words for both UIs: each kind of slot as it stands now (relicSlotState). */
export function relicSlotGuide(s: GameState): string[] {
  return (['room', 'building', 'cell'] as const).map(k => { const x = relicSlotState(s, k); return `${x.label}: ${x.open ? 'open now' : x.state}.`; });
}

/**
 * The Unknown kinds that can be dealt now (quest drops, a free Unknown): recruit and relic always (D-1178: a relic from week 1), a captive
 * only once the pens stand (D-0428: the Captive Yard).
 */
export const ticketKinds = (s: GameState): TicketKind[] => (['recruit', 'captive', 'relic'] as TicketKind[]).filter(k => k !== 'captive' || pensOpen(s));
/** A dealt kind's weight (P.quest.unknownKinds), 0 for a kind not dealt now. */
// D-1061: once the pens stand a captive is the recruit's alternative: recruits and captives share the recruit's weight (people do not double,
// the relics keep their share)
export const kindWeight = (s: GameState, k: TicketKind): number => {
  const ks = ticketKinds(s), w = P.quest.unknownKinds;
  if (!ks.includes(k)) return 0;
  if ((k === 'recruit' || k === 'captive') && ks.includes('captive')) return ((w.recruit ?? 0) * (w[k] ?? 0)) / Math.max(1e-9, (w.recruit ?? 0) + (w.captive ?? 0));
  return w[k] ?? 0;
};
/** One Unknown kind drawn by the weights of the kinds dealt now. */
export const drawKind = (s: GameState): TicketKind => weighted(s.rng, ticketKinds(s), k => kindWeight(s, k));

// ------------------------------------------------------------ the roll (relics.md section 1)

function pickSome<T>(r: RngState, xs: readonly T[], n: number): T[] {
  const pool = xs.slice(), out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  return out;
}

/**
 * The found qualities (D-0427, D-0466 items 3, 6): 1–2 from Element, Style and Attribute, one per group; each found-quality lean
 * that applied is one of them, its star on the one curve from 1★ with the stars below the lean removed (a floor); the rest roll
 * free on the one curve (D-0464).
 */
export function rollFound(r: RngState, leans: readonly LeanResult[] = []): Quality[] {
  const f = P.relic, hit = leans.filter(l => l.hit && l.star != null && l.group !== 'Skill' && l.group !== 'Trait');
  const n = Math.max(hit.length, weighted(r, f.foundCount.map((_, i) => i + 1), k => f.foundCount[k - 1]!));
  const out: Quality[] = hit.map(l => ({ group: l.group as QualityGroup, value: l.name, star: rollCurve(r, l.star!, 5, 1) }));
  const free = (FOUND_GROUPS as readonly QualityGroup[]).filter(g => !out.some(q => q.group === g));
  for (const group of pickSome(r, free, n - out.length)) out.push({ group, value: pick(r, QUALITY_VALUES[group]), star: rollCurve(r, 1, 5, 1) });
  return out;
}

/**
 * relics.md section 1 (D-1096 points 47, 54; D-1178): a relic ticket's roll at its reveal, the one ticket formula (a recruit's): every lean
 * rolls at its strength first, then the Type (its strongest Type lean that applied names it, else random of the six: Claude's reading of
 * "a ticket's Type lean names its Type"), the found qualities (a starred lean that applied a floor), then its one Skill quality (a Skill
 * lean that applied names it, else a random one; its star on the one curve from 1★). Its star is the ticket's (its rarity).
 */
export function rollRelic(r: RngState, star: number, leans: readonly Lean[]): Pick<Relic, 'star' | 'type' | 'qualities' | 'leans'> {
  const rolled = rollLeans(r, leans);
  const leaned = rolled.filter(l => l.kind === 'Type' && l.hit).sort((a, b) => leanChance(b) - leanChance(a))[0]?.name as RelicType | undefined;
  const type = leaned && RELIC_TYPES.includes(leaned) ? leaned : pick(r, RELIC_TYPES);
  const qualities = rollFound(r, rolled), skill = rolled.find(l => l.group === 'Skill' && l.hit)?.name ?? pick(r, RELIC_SKILLS);
  qualities.push({ group: 'Skill', value: skill, star: rollCurve(r, 1, 5, 1) });
  const got = (l: LeanResult): LeanResult => { const q = qualities.find(x => x.group === l.group && x.value === l.name); return l.kind !== 'Type' && q ? { ...l, got: q.star } : l; };
  return { star, type, qualities, leans: rolled.map(got) };
}

/**
 * D-1178: a relic, made at the reveal of a relic Unknown (its star, value, line and leans): rolled, named (its Style, else Element, and its
 * dealt subtype; the AI's relic call may name it and pick another subtype) and loose in the stock. `prefer`: the Types a prize must be
 * dealt from (D-0799: the slots the prize opens): its own Type when it is one of them, else the first.
 */
export function newRelic(s: GameState, star: number, value: number, text: string, leans: readonly Lean[] = [], prefer: readonly RelicType[] = []): Relic {
  const id = newId(s, 'r'), rolled = rollRelic(s.rng, star, leans);
  const type = prefer.length && !prefer.includes(rolled.type) ? prefer[0]! : rolled.type;
  const lead = rolled.qualities.find(q => q.group === 'Style')?.value ?? rolled.qualities.find(q => q.group === 'Element')?.value ?? null;
  const subtype = relicSubtype(s, id, type); // D-1178: the AI's relic call may pick another (text/ai.ts applyRelic)
  const relic: Relic = { id, name: relicName(s, id, type, lead, subtype), ...rolled, type, subtype, value: Math.round(value), slot: null, text };
  s.roster.relics.push(relic);
  relicRequest(s, relic);
  return relic;
}

/** A relic ticket's Type leans (the Types it leans to). */
export const typeLeans = (x: Pick<Relic, 'leans'>): LeanResult[] => (x.leans ?? []).filter(l => l.group === 'Trait' && l.kind === 'Type');

/** A quality as the screens write it: "Style: Tribal 4★". */
export const qualityText = (q: Quality): string => `${q.group}: ${q.value} ${starText(q.star)}`;
/** The Value quality in words: "Value 3★ (412 gold)". */
export const valueText = (x: { value: number }): string => `Value ${starText(valueStar(x.value))} (${Math.round(x.value)} gold)`;

/**
 * D-0426 item 4, D-1027 (prestige.md "The ladder"): the first relic prize, finished: a relic at `star` (leans dealt as a relic ticket's,
 * its value an outside ticket's at `level`, Claude's). Its Type is one an empty open slot asks, so it can go into a slot at once (D-0426
 * item 5): `prefer` when given (D-0799: the slots the prize opens), else the empty open slots' asks.
 */
export function prizeRelic(s: GameState, star: number, level: number, prefer?: readonly RelicType[]): Relic {
  const leans = dealRelicLeans(s.rng, star), asks = prefer?.length ? [...prefer] : openSlots(s).filter(x => !relicIn(s, x)).flatMap(x => slotAsk(s, x));
  return newRelic(s, star, outsideValue(level), ticketLine(s, { id: `p${s.nextId}`, kind: 'relic', star, leans }), leans, asks);
}

/** D-0426 item 5: the open slots that take a Type: empty ones, and all of them (a relic there would be swapped out). */
export function askedBy(s: GameState, type: RelicType): { open: number; all: number } {
  const xs = openSlots(s).filter(x => slotAsk(s, x).includes(type));
  return { open: xs.filter(x => !relicIn(s, x)).length, all: xs.length };
}

/** A relic in one line for the screens: its Type and subtype, Value and qualities. */
export const relicLine = (r: Relic): string =>
  `${r.type}${r.subtype ? ` (${r.subtype})` : ''}, ${valueText(r)}; ${r.qualities.map(qualityText).join(', ')}`;

/** relics.md section 5 (D-1096 points 10, 29): what the Market pays for a relic: its price (star line + value) x P.captives.marketCut. */
export const marketPrice = (x: { star: number; value: number }): number => Math.round(thingPrice(x) * P.captives.marketCut);
