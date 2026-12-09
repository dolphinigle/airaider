// engine/roster/pull: the reveal as both UIs present it (X2; the E-0127 mock the designer approved: "you can 'pull' several tickets
// at once. it should go to the 'result' screen, similar to gacha 'pull' results so its exciting" and "the flip should ALSO indicate
// what the ticket was so unit know the pull is from which ticket"). The engine decides every reveal first (the step has already
// updated the state); these reads only describe it: one card per reveal event (its ticket, the leans promised with their hits and
// misses, what came out), the summary strip, the flip order, and a single ticket's careful steps. Pure reads; no rng.

import { P } from '../params';
import { ALL_SKILLS, BASE_GLYPH, isBattleSkill, raceLabel, skillGlyph, traitGlyph, type SkillName } from '../data';
import type { GameEvent, GameState, LeanResult, Merc, TicketKind } from '../types';
import { starText } from '../text';
import { isAnySkill, leanChance, leanChipText, leanIcon, leanResultText, minStar, starCurve, strengthText } from './tickets';
import { unitStar } from './index';
import { valueStar } from './value';
import { modText } from './relics';

type RevealEvent = Extract<GameEvent, { t: 'reveal' }>;

export interface PullSkill { name: SkillName; star: number; battle: boolean; lean: boolean; icon: string }
/** D-1237: a relic's rolled mod on its card: the mod's id, its star and its words ("+1.5 Melee"). */
export interface PullMod { mod: string; star: number; text: string }
export interface PullTrait { kind: string; name: string; lean: boolean; icon: string }
/** One result card (both UIs): the ticket it came from and what came out. */
export interface PullCard {
  no: number;               // the Unknown's place on the list as it stood ("Ticket #n")
  ticket: string; kind: TicketKind; level: number;
  star: number;             // the ticket's star: a unit's label computed from its leans (display only), a relic ticket's inherent star (real)
  promised: LeanResult[];   // the ticket's leans with what each did
  ref: string; name: string;
  got: number;              // a unit's star (its best skill star, display only) or the relic's star (its rarity)
  up: boolean;              // (no ladder since relics.md: always false)
  value: number | null;     // a relic's value (its Value quality, relics.md section 1); null for a unit
  type: string | null;      // D-1178: a relic's Type (and subtype after it); null for a unit
  skills: PullSkill[];      // a unit's starred skills, best first (the common 1★ skills left out)
  traits: PullTrait[];      // a unit's race, gender, body traits and marks
  mods: PullMod[];          // D-1237: a relic's mods
  result: string;           // the engine's line for the reveal
  found: boolean;           // the met Stranger or relic is still there to read (false: gone since; the card keeps the line)
}
/** One kind's side of the summary: its best star and the ticket it came from, its high stars counted at 3★+, 4★+, 5★. */
export interface PullBest { best: number; bestNo: number; high: [number, number, number] }
/** The summary strip: the units' side (best unit star, skills) and the relics' side (best star, mods' stars),
 * each null when the pull holds none of that kind, so a mixed pull labels each fact by its own kind (D-0467). */
export interface PullSummary { count: number; unit: PullBest | null; relic: PullBest | null; hit: number; miss: number; up: number; ups: number }

const findUnit = (s: GameState, id: string): Merc | undefined =>
  [...s.roster.met, ...s.roster.mercs, ...s.roster.pens, ...s.roster.thralls].find(m => m.id === id);

/** The cards for every reveal event of one step, in the order they were revealed (read live by `ref`, so a landed AI name shows). */
export function pullCards(s: GameState, events: readonly GameEvent[]): PullCard[] {
  return events.filter((e): e is RevealEvent => e.t === 'reveal').map(e => cardOf(s, e));
}

function cardOf(s: GameState, e: RevealEvent): PullCard {
  const base = { no: e.no, ticket: e.ticket, kind: e.kind, level: e.level, star: e.star, ref: e.ref, result: e.result, up: false, value: null, type: null, skills: [], traits: [], mods: [] };
  if (e.kind === 'relic') {
    const g = s.roster.relics.find(x => x.id === e.ref);
    if (!g) return { ...base, promised: e.leans.map(l => ({ ...l, hit: true })), name: e.result.split(' (')[0] ?? '', got: e.star, found: false };
    return {
      ...base, promised: [], name: g.name, got: g.star, value: g.value, type: `${g.type}${g.subtype ? ` (${g.subtype})` : ''}`, found: true,
      mods: g.mods.map(m => ({ mod: m.mod, star: m.star, text: modText(m) })),
    };
  }
  const m = findUnit(s, e.ref);
  if (!m) return { ...base, promised: e.leans.map(l => ({ ...l, hit: false })), name: '', got: 1, found: false };
  return { ...base, promised: m.leans ?? [], name: m.name, got: unitStar(m), ...unitIcons(m), found: true };
}

/** A unit's starred skills (best first, the common 1★ ones left out) and who they are (race, gender, body, marks), each marked when a lean gave it. */
export function unitIcons(m: Merc): { skills: PullSkill[]; traits: PullTrait[] } {
  const leaned = (k: string): boolean => (m.leans ?? []).some(l => l.hit && l.group === 'Skill' && (l.name === k || (isAnySkill(l) && l.on === k))); // D-1103 point 1325: the skill a one-skill lean raised
  const traitLean = (kind: string, name: string): boolean => (m.leans ?? []).some(l => l.hit && l.group === 'Trait' && l.kind === kind && l.name === name);
  const skills = ALL_SKILLS.filter(k => (m.skills[k]?.star ?? 0) > 1).map(k => ({ name: k, star: m.skills[k]!.star, battle: isBattleSkill(k), lean: leaned(k), icon: skillGlyph(k) }))
    .sort((a, b) => b.star - a.star || Number(b.battle) - Number(a.battle));
  const traits = m.traits.filter(t => ['race', 'gender', 'build', 'body', 'mark'].includes(t.kind)).map(t => ({ kind: t.kind, name: t.name, lean: traitLean(t.kind, t.name), icon: traitGlyph(t.kind, t.name) }));
  return { skills, traits };
}

/** Who a unit is in words (race, gender, body, marks; "(lean)" where a lean gave it): the pull card's line, the met card and the find card (X2 review, D-0473: the text UI says what the GUI's icons draw). */
export const traitsText = (traits: readonly PullTrait[]): string => traits.map(t => `${t.icon} ${t.kind === 'race' ? raceLabel(t.name) : t.kind === 'build' ? `Body type: ${t.name}` : t.name}${t.lean ? ' (lean)' : ''}`).join(' · ');
export const whoText = (m: Merc): string => traitsText(unitIcons(m).traits);
/** An Unknown's place on the list (1-based, 0 when gone): every ticket line's "#n", the pull card's "Ticket #n" (X2 review, E-0127). */
export const ticketNo = (s: GameState, id: string): number => s.roster.tickets.findIndex(t => t.id === id) + 1;

/** One side of the summary over its cards: the best `got` (the first on a tie) and the stars counted at 3★+, 4★+, 5★. */
function bestOf(cards: readonly PullCard[], stars: (c: PullCard) => number[]): PullBest | null {
  if (!cards.length) return null;
  let best = 0, bestNo = 0;
  const high: [number, number, number] = [0, 0, 0];
  for (const c of cards) {
    if (c.got > best) { best = c.got; bestNo = c.no; }
    for (const x of stars(c)) { if (x >= 3) high[0]++; if (x >= 4) high[1]++; if (x >= 5) high[2]++; }
  }
  return { best, bestNo, high };
}

/** The summary strip: the units' best star and skills, the relics' best star and their mods' stars (each kind
 * on its own side), leans hit and missed, ladder climbs. */
export function pullSummary(cards: readonly PullCard[]): PullSummary {
  const mats = cards.filter(c => c.kind === 'relic'), units = cards.filter(c => c.kind !== 'relic');
  let hit = 0, miss = 0;
  for (const c of cards) for (const l of c.promised) l.hit ? hit++ : miss++;
  return {
    count: cards.length,
    unit: bestOf(units, c => c.skills.map(k => k.star)),
    relic: bestOf(mats, c => [...c.mods.map(q => q.star), c.got]),
    hit, miss, up: mats.filter(c => c.up).length, ups: mats.length,
  };
}

/** The flip order: every card in its place, the best last (the build-up), ties to the first. */
export function pullOrder(cards: readonly PullCard[]): number[] {
  if (!cards.length) return [];
  let best = 0;
  cards.forEach((c, i) => { if (c.got > cards[best]!.got) best = i; });
  return [...cards.keys()].filter(i => i !== best).concat([best]);
}

/** The card's rarity glow (the GUI's border): by what came out. */
export const pullRarity = (star: number): 1 | 2 | 3 | 4 => (star >= 4.5 ? 4 : star >= 3.5 ? 3 : star >= 2.5 ? 2 : 1);

const KIND_NAME: Record<TicketKind, string> = { recruit: 'Stranger', captive: 'Captive', relic: 'Relic' };
export const pullKindName = (k: TicketKind): string => KIND_NAME[k];
/** The ticket's star in words: a unit's label, a relic ticket's real star. */
export const ticketStarText = (c: Pick<PullCard, 'kind' | 'star'>): string =>
  c.kind === 'relic' ? `star ${starText(c.star)} (its rarity)` : `star ${starText(c.star)} (a label from its leans)`;

/** A card in words (the CLI's result screen): the ticket, what it promised with ✓ and ✗, what came out. */
export function cardLines(c: PullCard): string[] {
  const mark = (l: LeanResult): string => (l.hit ? '✓ ' : '✗ ');
  const out = [`Unknown #${c.no} · ${KIND_NAME[c.kind]} · Lv ${c.level} · ${ticketStarText(c)}`,
    `  promised: ${c.promised.length ? c.promised.map(l => mark(l) + leanResultText(l)).join(' · ') : 'no leans (everything rolled free)'}`];
  if (!c.found) return [...out, `  got: ${c.result}`];
  if (c.kind === 'relic') {
    out.push(`  got: ${BASE_GLYPH} ${c.name} ${starText(c.got)}${c.type ? ` · ${c.type}` : ''}${c.value != null ? ` · Value ${starText(valueStar(c.value))} (${c.value} gold)` : ''}`,
      `       ${c.mods.map(q => `${q.text} ${starText(q.star)}`).join(' · ') || 'no mod'}`);
  } else {
    out.push(`  got: ${c.name} ${starText(c.got)} (its best skill star, display only)`,
      `       ${c.skills.map(k => `${k.icon} ${k.name} ${starText(k.star)}${k.lean ? ' (lean)' : ''}`).join(' · ')}`,
      `       ${traitsText(c.traits)}`);
  }
  return out;
}

/** The summary strip in words: each kind's side with its own label and ticket. */
export function summaryLine(sm: PullSummary): string {
  const side = (b: PullBest, label: string, what: string): string =>
    `best ${label} ${starText(b.best)} (Unknown #${b.bestNo}) · ${what} at 3★+ ${b.high[0]}, 4★+ ${b.high[1]}, 5★ ${b.high[2]}`;
  const sides = [sm.unit && side(sm.unit, 'unit star', 'skills'), sm.relic && side(sm.relic, 'relic star', 'relic mods')].filter(Boolean);
  return `Pull x${sm.count}: ${sides.join(' · ')} · leans hit ${sm.hit}, missed ${sm.miss}${sm.ups ? ` · climbed above the base star ${sm.up} of ${sm.ups}` : ''}`;
}

/** The whole result screen in words, the best card last as the GUI flips it (the CLI prints it after a multi-reveal). */
export function pullText(cards: readonly PullCard[]): string[] {
  return ['=== PULL RESULT ===', ...pullOrder(cards).flatMap(i => cardLines(cards[i]!)), summaryLine(pullSummary(cards))];
}

// ------------------------------------------------------------ a single ticket's careful reveal (the mock's step by step)

/** One step of the careful reveal: `text` for the CLI; the GUI draws the fields. */
export type RevealStep =
  | { k: 'start'; text: string }
  | { k: 'lean'; lean: LeanResult; chance: number; text: string }
  | { k: 'floor'; lean: LeanResult; floor: number; dist: [number, number][]; got: number; p: number; text: string }
  | { k: 'free'; skills: PullSkill[]; mods: PullMod[]; text: string }
  | { k: 'who'; traits: PullTrait[]; text: string }
  | { k: 'ladder'; star: number; stop: number; climbed: boolean; text: string }
  | { k: 'card'; text: string };

const pc = (p: number): string => `${Math.round(p * 1000) / 10}%`;

/**
 * The careful reveal's steps, from the card: each lean's strength (applied or not), where each applied starred lean landed on
 * its floor's curve (the odds and the chance of the star it got), the free rolls, who they are (a relic: its mods), then the card. The engine has already rolled everything: the steps only retell it.
 */
export function revealSteps(c: PullCard): RevealStep[] {
  const out: RevealStep[] = [{ k: 'start', text: `Unknown #${c.no} · ${KIND_NAME[c.kind]} · ${ticketStarText(c)}: ${c.promised.length ? `${c.promised.length} lean${c.promised.length === 1 ? '' : 's'}; first, each lean rolls its strength.` : 'no leans: everything rolls free.'}` }];
  const relic = c.kind === 'relic';
  for (const l of c.promised) {
    out.push({ k: 'lean', lean: l, chance: leanChance(l), text: `${leanChipText(l)}: ${strengthText(l.strength)} → ${l.hit ? 'it applies' : 'missed'}` });
  }
  for (const l of c.promised) {
    if (!l.hit || l.star == null || l.got == null) continue;
    if (isAnySkill(l)) { // D-1103 point 1325: no curve: the skill picked at random is raised to the star (never lowered)
      out.push({ k: 'floor', lean: l, floor: l.got, dist: [[l.got, 1]], got: l.got, p: 1, text: `${leanIcon(l)} one skill at random: ${l.on ?? 'a skill'} ${l.got > l.star ? `already ${starText(l.got)}, above the promise` : `raised to ${starText(l.got)}`}` });
      continue;
    }
    const floor = relic ? l.star : Math.max(l.star, minStar(l.name as SkillName));
    const dist = relic ? starCurve(floor, 5, 1) : starCurve(floor);
    const p = dist.find(([x]) => x === l.got)?.[1] ?? 0;
    out.push({ k: 'floor', lean: l, floor, dist, got: l.got, p, text: `${leanIcon(l)} ${l.name}: floor ${starText(floor)}, rolls from ${dist.map(([x, q]) => `${starText(x)} ${pc(q)}`).join(', ')} → lands ${starText(l.got)} (${pc(p)})${l.got > floor ? ', above the floor!' : ''}` });
  }
  if (relic) {
    out.push({ k: 'free', skills: [], mods: c.mods, text: `Mods: ${c.mods.map(q => `${q.text} ${starText(q.star)}`).join(' · ') || 'none'}${c.type ? ` · ${c.type}` : ''}${c.value != null ? ` · Value ${starText(valueStar(c.value))} (${c.value} gold)` : ''}` });
  } else {
    const free = c.skills.filter(k => !k.lean);
    out.push({ k: 'free', skills: free, mods: [], text: `Free rolls: ${free.length ? free.map(k => `${k.icon} ${k.name} ${starText(k.star)}`).join(' · ') : 'none (the leans took every slot)'}` });
    out.push({ k: 'who', traits: c.traits, text: `Who they are: ${traitsText(c.traits)}` });
  }
  out.push({ k: 'card', text: cardLines(c).join('\n') });
  return out;
}

/** A single reveal in words (the CLI): its careful steps. */
export const revealText = (c: PullCard): string[] => ['=== REVEAL ===', ...revealSteps(c).map(x => x.text)];
/**
 * Where the Strangers just met wait (both UIs, after any pull with a unit card; X2 review: the Market shows no met Strangers):
 * on Unknowns, and on the Reward too when the pull was made there. Null when no card is a unit.
 */
export const pullMetNote = (cards: readonly PullCard[], screen: string): string | null =>
  cards.some(c => c.kind !== 'relic') ? `The Strangers you met wait on Unknowns${screen === 'reward' ? ' and here on the Reward' : ''}: hire, keep in a pen, or let go.` : null;
/** The result for one step's reveals in words: a careful reveal for one, the result screen for several, then where the met Strangers wait; none: nothing. */
export function pullOrRevealText(cards: readonly PullCard[], screen = ''): string[] {
  if (!cards.length) return [];
  const note = pullMetNote(cards, screen);
  return [...(cards.length > 1 ? pullText(cards) : revealText(cards[0]!)), ...(note ? [note] : [])];
}
