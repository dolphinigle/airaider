// engine/roster/relics: relics drop finished (D-1178; docs/design/relics.md). A relic Unknown reveals a relic at once: its star (rarity)
// and value come from its ticket, its Type from its Type lean (else random of the six), its subtype from the AI's pick (else dealt), its
// qualities from the ticket's roll (the one ticket formula). No Forge, no Craftsmanship, no traits. Numbers: P.relic.
//
// Hook contract as in index.ts: commands get the state step() cloned; randomness only from s.rng.

import { P } from '../params';
import { int, pick, weighted, type RngState } from '../rng';
import { FOUND_GROUPS, QUALITY_VALUES, RELIC_SKILLS, RELIC_TYPES, isBattleSkill, type QualityGroup, type RelicType } from '../data';
import type { GameState, Lean, LeanResult, Merc, Quality, Relic, RelicMade, TicketKind } from '../types';
import { newId } from '../util';
import { relicName, relicRequest, relicSubtype, starText, ticketLine } from '../text';
import { dealRelicLeans, leanChance, rollCurve, rollLeans } from './tickets';
import { RELIQUARY, holderOf, relicHolders, relicOf, relicWorks, thrallRelicsOpen, worksFrom } from '../base';
import { pensOpen } from './captives';
import { outsideValue, thingPrice, valueBonus, valueStar } from './value';
import { roomEffectText, typeFit } from './index';
import { carryOver, madeText } from './artisan';

/**
 * D-1179 (D-1103 point 703): where relics go, in plain words for both UIs: the Relic menu once the Reliquary stands (thralls from its
 * tier 2), else what opens it.
 */
export function relicMenuState(s: GameState): { open: boolean; thralls: boolean; state: string } {
  const b = s.base.buildings[RELIQUARY], t = P.slots.thrallTier;
  if (!b) return { open: false, thralls: false, state: `Build the ${RELIQUARY} to open the Relic menu: there every merc is given one relic (thralls from its tier ${t}). Until then relics wait in the stock or sell at the Market.` };
  const thralls = thrallRelicsOpen(s);
  return { open: true, thralls, state: `The Relic menu is open: every merc holds one relic${thralls ? ', and every thrall' : `; thralls from the ${RELIQUARY}'s tier ${t}`}.` };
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
export function rollRelic(r: RngState, star: number, leans: readonly Lean[]): Pick<Relic, 'star' | 'type' | 'subtype' | 'qualities' | 'leans'> {
  const rolled = rollLeans(r, leans);
  const lean = rolled.filter(l => l.kind === 'Type' && l.hit).sort((a, b) => leanChance(b) - leanChance(a))[0], leaned = lean?.name as RelicType | undefined;
  const type = leaned && RELIC_TYPES.includes(leaned) ? leaned : pick(r, RELIC_TYPES);
  const subtype = leaned === type ? lean?.subtype : undefined; // D-1182 (point 723): a crafted relic's subtype lean names its subtype
  const qualities = rollFound(r, rolled), skill = rolled.find(l => l.group === 'Skill' && l.hit)?.name ?? pick(r, RELIC_SKILLS);
  qualities.push({ group: 'Skill', value: skill, star: rollCurve(r, 1, 5, 1) });
  const got = (l: LeanResult): LeanResult => { const q = qualities.find(x => x.group === l.group && x.value === l.name); return l.kind !== 'Type' && q ? { ...l, got: q.star } : l; };
  return { star, type, ...(subtype ? { subtype } : {}), qualities, leans: rolled.map(got) };
}

/**
 * D-1178: a relic, made at the reveal of a relic Unknown (its star, value, line and leans): rolled, named (its Style, else Element, and its
 * dealt subtype; the AI's relic call may name it and pick another subtype) and loose in the stock. `prefer`: the Types a prize must be
 * dealt from (D-1179: the Types the units without a relic want): its own Type when it is one of them, else the first.
 */
export function newRelic(s: GameState, star: number, value: number, text: string, leans: readonly Lean[] = [], prefer: readonly RelicType[] = [], made?: RelicMade): Relic {
  const id = newId(s, 'r'), base = rollRelic(s.rng, star, leans);
  // D-1182 (D-1103 points 719, 721): a crafted relic's material may carry a quality over (s.rng, after the roll)
  const { carried, ...rolled } = made?.material ? carryOver(s.rng, base, made.material) : { ...base, carried: undefined };
  const type = prefer.length && !prefer.includes(rolled.type) ? prefer[0]! : rolled.type;
  const lead = rolled.qualities.find(q => q.group === 'Style')?.value ?? rolled.qualities.find(q => q.group === 'Element')?.value ?? null;
  // D-1178: the AI's relic call may pick another (text/ai.ts applyRelic); D-1182 (point 723): a crafted relic's leaned subtype is fixed
  const subtype = (type === rolled.type ? rolled.subtype : undefined) ?? relicSubtype(s, id, type);
  // D-1181 `made`: a Reliquary relic's crafter and material (its text then '': the AI's relic call writes its lore, none with the AI off);
  // D-1182: what carried from the material, stored
  const mine = made ? { ...made, ...(carried ? { carried: { ...made.carried, ...carried } } : {}) } : undefined;
  const relic: Relic = { id, name: relicName(s, id, type, lead, subtype), ...rolled, type, subtype, value: Math.round(value), holder: null, text, ...(mine ? { made: mine } : {}) };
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
 * its value an outside ticket's at `level`, Claude's). D-1179: its Type is one a merc holding no relic wants (else any merc's), so it can
 * be given at once (D-0426 item 5); `prefer` when given.
 */
export function prizeRelic(s: GameState, star: number, level: number, prefer?: readonly RelicType[]): Relic {
  const leans = dealRelicLeans(s.rng, star), free = s.roster.mercs.filter(m => !relicOf(s, m.id));
  const asks = prefer?.length ? [...prefer] : (free.length ? free : s.roster.mercs).map(m => m.relicType);
  return newRelic(s, star, outsideValue(level), ticketLine(s, { id: `p${s.nextId}`, kind: 'relic', star, leans }), leans, asks);
}

/** A relic in one line for the screens: its Type and subtype, Value and qualities. */
export const relicLine = (r: Relic): string =>
  `${r.type}${r.subtype ? ` (${r.subtype})` : ''}, ${valueText(r)}; ${r.qualities.map(qualityText).join(', ')}`;

/**
 * relics.md section 5 (D-1096 points 10, 29): what the Market pays for a relic: its price (star line + value) x P.captives.marketCut.
 * D-1103 point 735: a relic of no Value (the Reliquary's, D-1179 "MINIMAL VALUE", "not a reliable way to farm gold") finds no buyer: 0,
 * so it never sells (its star line alone sold a 2★ for 17 gold, near an easy quest's whole reward at Lv 1).
 */
export const marketPrice = (x: { star: number; value: number }): number => x.value <= 0 ? 0 : Math.round(thingPrice(x) * P.captives.marketCut);

// ------------------------------------------------------------ the Relic menu (D-1179; relics.md section 4)

/**
 * D-1179: what a relic gives a unit, for the Relic menu and both UIs: its Type fit (1, or half off the Type it wants), the effect line
 * (its skill, attribute and fight qualities at the unit's level, then its Morale or Terror, all x the fit), and one key number, its
 * power: the stars that land on the unit (a Skill quality on a skill or class it holds, an Attribute quality, and the relic's own star
 * for Morale), x Value's small bonus and the fit (Claude's: the sort key the menu and the auto-player rank by).
 */
export interface RelicFor { relic: Relic; fit: number; wrong: boolean; power: number; effect: string; morale: number; holder: Merc | undefined; works: number | null; lands: boolean[] }
const isMagicClass = (k: string): boolean => k === 'Magic' || k === 'Spirit';
/** Does a Skill quality land on the unit (a work skill it holds, or Combat / Magic with a battle skill of that umbrella)? */
const qualityLands = (u: Merc, v: string): boolean => {
  if (v === 'Combat') return Object.keys(u.skills).some(k => isBattleSkill(k) && !isMagicClass(k));
  if (v === 'Magic') return Object.keys(u.skills).some(k => isBattleSkill(k) && isMagicClass(k));
  return !!u.skills[v as keyof Merc['skills']];
};
/** The Morale (a thrall's Terror) a relic would add to a unit (base week's relicMorale, before the next-week rule). */
export const relicMoraleFor = (u: Merc, r: Relic): number => r.star * (u.thrall ? P.morale.cellRelicPerPoint : P.morale.roomRelicPerPoint) * valueBonus(r) * typeFit(u, r);
/** The key number: the stars that land on the unit x Value's bonus x the Type fit, to one decimal. */
export function relicPower(u: Merc, r: Relic): number {
  const stars = r.qualities.reduce((a, q) => a + (q.group === 'Attribute' || (q.group === 'Skill' && qualityLands(u, q.value)) ? q.star : 0), 0) + r.star;
  return Math.round(stars * valueBonus(r) * typeFit(u, r) * 10) / 10;
}
export function relicFor(s: GameState, u: Merc, r: Relic): RelicFor {
  const fit = typeFit(u, r), morale = relicMoraleFor(u, r), fx = roomEffectText(r, u);
  const effect = [fx === 'no Skill or Attribute quality' ? '' : fx, `+${Math.round(morale * 10) / 10} ${u.thrall ? 'Terror' : 'Morale'}`].filter(Boolean).join(', ');
  const works = r.holder && !relicWorks(s, r) && holderOf(s, r) ? worksFrom(r) : null;
  // which qualities count on this unit (an Attribute always; a Skill on a skill or class it holds), for the menu's highlights
  const lands = r.qualities.map(q => q.group === 'Attribute' || (q.group === 'Skill' && qualityLands(u, q.value)));
  return { relic: r, fit, wrong: fit < 1, power: relicPower(u, r), effect, morale, holder: holderOf(s, r), works, lands };
}
/** D-1179 (D-1103 point 703): "Picking a unit sorts the stock by the effect each relic would give it": every relic it does not hold, the
 *  best power first (the stock's before another's held one at a tie). */
export function relicsFor(s: GameState, u: Merc): RelicFor[] {
  return s.roster.relics.filter(r => r.holder !== u.id).map(r => relicFor(s, u, r)).sort((a, b) => b.power - a.power || (a.holder ? 1 : 0) - (b.holder ? 1 : 0));
}
/** D-1179 (point 704): the wrong-Type line, plain ("Wrong Type: half effect"), '' for a relic of the Type the unit wants. */
export const wrongTypeText = (f: Pick<RelicFor, 'wrong'>): string => (f.wrong ? `Wrong Type: half effect` : '');
/** D-1179 (point 701): "works from week N" for a relic given this week ('' once it works). */
export const worksText = (f: Pick<RelicFor, 'works'>): string => (f.works ? `works from week ${f.works}` : '');
/** One line a relic on a unit, both UIs' text: "Iron Gibbet 3★ Metalwork (Restraints): +0.8 Doctor, +4.7 Morale · power 7.5 · Wrong Type: half effect · works from week 12". */
export const relicForLine = (f: RelicFor): string =>
  [`${f.relic.name} ${starText(f.relic.star)} ${f.relic.type}${f.relic.subtype ? ` (${f.relic.subtype})` : ''}: ${f.effect}`, `power ${f.power}`, wrongTypeText(f), worksText(f), madeText(f.relic)].filter(Boolean).join(' · '); // D-1181: "Made by" as data
/** The unit's relic, read only, for the building, room and cell screens and the unit card: its line, or that it holds none (and why). */
export function heldRelicLine(s: GameState, u: Merc): string {
  const r = relicOf(s, u.id);
  if (r) return relicForLine(relicFor(s, u, r));
  if (!relicHolders(s).some(x => x.id === u.id)) return u.thrall && s.base.buildings[RELIQUARY] ? `No relic: thralls hold one from the ${RELIQUARY}'s tier ${P.slots.thrallTier}.` : `No relic: build the ${RELIQUARY} to give relics.`;
  return `No relic: give one on the Relic menu (wants ${u.relicType}).`;
}
