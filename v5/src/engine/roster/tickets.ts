// engine/roster/tickets: one ticket system for Strangers, captives and Materials (D-0466; D-0464 for the stars; D-0467: the
// facts are data). A ticket is its leans: (group, name, optional star, strength). The engine deals them when the ticket is made
// (the board's, Inn's, Market's or drop's quality sets the budget: more and stronger leans as the game goes), shows them as chips
// beside the flavor text, and rolls them first at the reveal: each lean applies at its strength's chance, and a starred lean that
// applies is a floor on the one fixed curve (stars below it removed and the rest renormalized). A unit ticket's star is computed
// from its leans as a label only; a Material ticket's star is inherent. Every number is P.tickets (placeholders, the E-0127 mock).
//
// Pure helpers: randomness only from the rng passed in (s.rng at the call sites).

import { P } from '../params';
import { chance, pick, weighted, type RngState } from '../rng';
import {
  BATTLE_SKILLS, BODY_AXES, FOUND_GROUPS, GENDERS, QUALITY_VALUES, RACES, RELIC_SKILLS, RELIC_TYPES, SKILL_MIN_STAR, STRENGTH_GLYPH, TYPE_GLYPH, WORK_SKILLS, raceLabel, type Race,
  qualityGlyph, skillGlyph, traitGlyph, type IconShape, type SkillName,
} from '../data';
import type { Lean, LeanResult, Strength, Ticket, TicketKind } from '../types';
import { tenths } from '../util';

export const STRENGTHS: readonly Strength[] = ['guaranteed', 'nearSure', 'veryLikely', 'likely', 'probably', 'maybe'];
/** The strengths a ticket's budget deals, in the order of a budget row's `strength` weights (D-0946: Likely is given only). */
const DEALT: readonly Strength[] = ['guaranteed', 'probably', 'maybe'];
/** D-0466 item 2: the word a lean's chip shows. */
export const STRENGTH_WORD: Record<Strength, string> = { guaranteed: 'Guaranteed', nearSure: 'Near sure', veryLikely: 'Very likely', likely: 'Likely', probably: 'Probably', maybe: 'Maybe' };
/** D-0466 item 2: the chance a lean applies (P.tickets.strength). */
export const leanChance = (l: Pick<Lean, 'strength'>): number => P.tickets.strength[l.strength] ?? 0;

// ------------------------------------------------------------ the one curve (D-0464 item 1) and the floor (D-0466 item 3)

/**
 * D-0464 item 1, D-0466 item 3: the one fixed curve as [star, chance] pairs: `lo`..5★ in half steps, weight q^steps from `lo`
 * (q = P.tickets.curveQ, tilted by nothing). `floor`: every star below it removed and the rest renormalized (a Guaranteed 4★
 * lean: 4★ 64%, 4½★ 26%, 5★ 10%). `cap`: stars above it pile onto it (a Material's level cap, D-0299).
 */
export function starCurve(floor = 1.5, cap = 5, lo = 1.5): [number, number][] {
  const q = P.tickets.curveQ, out: [number, number][] = [];
  const top = Math.max(lo, Math.min(5, cap)), from = Math.min(Math.max(lo, floor), top);
  for (let x = lo, i = 0; x <= 5 + 1e-9; x += 0.5, i++) {
    if (x < from - 1e-9) continue;
    const w = Math.pow(q, i), at = Math.min(x, top), last = out.at(-1);
    if (last && last[0] === at) last[1] += w; else out.push([at, w]);
  }
  const total = out.reduce((a, x) => a + x[1], 0);
  return out.map(([x, w]) => [x, w / total]);
}

/** A star rolled on the curve (one s.rng draw): `floor` from a lean that applied, `cap` a Material's level cap, `lo` 1★ for a found quality. */
export function rollCurve(r: RngState, floor = 1.5, cap = 5, lo = 1.5): number {
  const c = starCurve(floor, cap, lo);
  return weighted(r, c, x => x[1])[0];
}

/** D-0298: the star a skill must be held at; a starred skill is 1½★ or more. */
export const minStar = (skill: SkillName): number => Math.max(1.5, SKILL_MIN_STAR[skill] ?? 1.5);

// ------------------------------------------------------------ dealing a ticket's leans (D-0466 items 2, 4, 7)

type Budget = (typeof P.tickets.unitBudget)[number];
/** D-0466 item 7: a unit ticket's budget row from its quality star (1★: a plain ticket, none); one row a whole star from 1½★. */
const unitRow = (quality: number): Budget | null => (quality < 1.5 ? null : P.tickets.unitBudget[Math.min(P.tickets.unitBudget.length, Math.floor(quality)) - 1] ?? null);
/** D-0466 item 4: a Material ticket's budget row from its inherent star's whole part. */
const materialRow = (star: number): Budget => P.tickets.materialBudget[Math.max(1, Math.min(P.tickets.materialBudget.length, Math.floor(star))) - 1]!;

const rollStrength = (r: RngState, row: Budget): Strength => weighted(r, DEALT, k => row.strength[DEALT.indexOf(k)] ?? 0);
/** A lean's star in its row's range, weight P.tickets.leanStarDecay^steps from the range's low end. */
function leanStar(r: RngState, row: Budget): number {
  const [lo, hi] = row.star, stars: number[] = [];
  for (let x = lo; x <= hi + 1e-9; x += 0.5) stars.push(x);
  return weighted(r, stars, x => Math.pow(P.tickets.leanStarDecay, (x - lo) / 0.5));
}
/** The leans in the order the chips show them: starred skills first (highest star first), then found qualities, then the rest. */
const ORDER: Record<string, number> = { Skill: 0, Element: 1, Style: 1, Attribute: 1, Trait: 2 };
export const sortLeans = (ls: Lean[]): Lean[] =>
  ls.map((l, i) => ({ l, i })).sort((a, b) => (ORDER[a.l.group]! - ORDER[b.l.group]!) || (a.l.group === 'Skill' && b.l.group === 'Skill' ? (b.l.star ?? 0) - (a.l.star ?? 0) : 0)
    || (a.l.kind === 'Type' ? 0 : 1) - (b.l.kind === 'Type' ? 0 : 1) || a.i - b.i).map(x => x.l);

/** D-0818 item 4: a race by P.roster.raceWeight (one draw, as the even pick was): the roll, a race lean, a Captive buyer's race ask. */
export const pickRace = (r: RngState): Race => weighted(r, RACES, x => P.roster.raceWeight[x] ?? 0);

/** D-0466 items 1, 2: a Stranger's or captive's leans from its ticket's quality: Skill leans (with a star) and Trait leans (race, gender, body). */
export function dealUnitLeans(r: RngState, quality: number): Lean[] {
  const row = unitRow(quality);
  if (!row) return [];
  const t = P.tickets, n = weighted(r, row.count, x => x[1])[0], out: Lean[] = [], used = new Set<string>(), kinds = new Set<string>();
  for (let guard = 0; out.length < n && guard < 60; guard++) {
    const strength = rollStrength(r, row);
    if (chance(r, t.skillShare)) {
      const battle = chance(r, t.battleShare) && out.filter(l => l.group === 'Skill' && (BATTLE_SKILLS as readonly string[]).includes(l.name)).length < 2; // D-0585: two combat-skill leans at most
      const star = leanStar(r, row), pool = (battle ? BATTLE_SKILLS : WORK_SKILLS).filter(k => minStar(k) <= star && !used.has(k));
      if (!pool.length) continue;
      const name = pick(r, pool);
      used.add(name);
      out.push({ group: 'Skill', name, star, strength });
      continue;
    }
    const kind = weighted(r, ['race', 'gender', 'body'] as const, k => t.traitKinds[k] ?? 0);
    if (kind !== 'body' && kinds.has(kind)) continue;
    if (kind === 'body') {
      const axes = BODY_AXES.filter(a => a[0] !== 'Handsome' && !a.some(x => used.has(x))); // the Looks axis words by gender: never a lean
      if (!axes.length) continue;
      const name = pick(r, pick(r, axes));
      used.add(name);
      out.push({ group: 'Trait', kind, name, strength });
    } else {
      kinds.add(kind);
      out.push({ group: 'Trait', kind, name: kind === 'race' ? pickRace(r) : pick(r, GENDERS), strength });
    }
  }
  return sortLeans(out);
}

/**
 * D-0466 items 4, 5: a Material's leans from its inherent star (the budget): Type leans (Trait, kind Type), found-quality leans
 * (Element, Style, Attribute, starred; one per group, the star clamped by the level's cap) and Skill leans (no star).
 */
export function dealMaterialLeans(r: RngState, star: number, cap: number): Lean[] {
  const row = materialRow(star), t = P.tickets, n = weighted(r, row.count, x => x[1])[0], out: Lean[] = [], used = new Set<string>();
  const count = (f: (l: Lean) => boolean): number => out.filter(f).length;
  for (let guard = 0; out.length < n && guard < 60; guard++) {
    const strength = rollStrength(r, row), g = weighted(r, ['Type', 'quality', 'Skill'] as const, k => t.materialGroups[k] ?? 0);
    if (g === 'Type' && count(l => l.kind === 'Type') < t.materialPerGroup) {
      const name = pick(r, RELIC_TYPES.filter(x => !used.has(x)));
      used.add(name);
      out.push({ group: 'Trait', kind: 'Type', name, strength });
    } else if (g === 'quality' && count(l => l.star != null) < t.materialPerGroup) {
      const left = FOUND_GROUPS.filter(x => !used.has(x));
      if (!left.length) continue;
      const group = pick(r, left);
      used.add(group);
      out.push({ group, name: pick(r, QUALITY_VALUES[group]), star: Math.min(cap, leanStar(r, row)), strength });
    } else if (g === 'Skill' && count(l => l.group === 'Skill') < t.materialPerGroup) {
      const name = pick(r, RELIC_SKILLS.filter(x => !used.has(x)));
      used.add(name);
      out.push({ group: 'Skill', name, strength });
    }
  }
  return sortLeans(out);
}

/**
 * A promised star (Claude's reading of D-0464 item 3, "the higher rarity tickets just guarantees that the unit have at least one
 * skill with at lest that star", with D-0466): a Guaranteed starred skill lean at `star` on a random skill that can hold it.
 * A unit ticket that is sold or paid as a star (a Prestige prize "a 3★ recruit", a premium Market ticket, D-0329) carries one,
 * so its computed star is at least that.
 */
export const promiseLean = (r: RngState, star: number): Lean =>
  ({ group: 'Skill', name: pick(r, [...BATTLE_SKILLS, ...WORK_SKILLS].filter(k => minStar(k) <= star)), star, strength: 'guaranteed' });

/** D-0466 item 1: roll each lean's strength (the reveal's first draws): a Guaranteed lean draws nothing. */
export const rollLeans = (r: RngState, leans: readonly Lean[]): LeanResult[] => leans.map(l => ({ ...l, hit: chance(r, leanChance(l)) }));

// ------------------------------------------------------------ the ticket's star and value (D-0466 item 4)

/**
 * D-0466 item 4: a unit ticket's star, a label only (D-0464 item 2): the best starred lean's 1 + (★ − 1) × its chance, plus
 * P.tickets.extraLean for each further Guaranteed or Probably lean, rounded down to a half star, 1★ to 5★. No leans: 1★.
 */
export function unitTicketStar(leans: readonly Lean[]): number {
  let best = 1, at = -1;
  leans.forEach((l, i) => { if (l.star != null) { const v = 1 + (l.star - 1) * leanChance(l); if (v > best) { best = v; at = i; } } });
  const extra = leans.filter((l, i) => i !== at && l.strength !== 'maybe').length * P.tickets.extraLean;
  return Math.max(1, Math.min(5, Math.floor((best + extra) * 2 + 1e-9) / 2));
}

/** balance.md: Unknown value R(★, L) = 20 × 1.6 a half star above 1★ × (1 + 0.15(L − 1)) gold. */
export function unknownValue(star: number, level: number): number {
  const v = P.quest.unknownValue;
  return Math.round(v.base * Math.pow(v.perHalfStar, (star - 1) * 2) * (1 + v.perLevel * (Math.max(1, level) - 1)));
}
/** A star's worth above a plain 1★ in R's steps (R(★)/R(1★) − 1): a lean's and a skill's worth (D-0466 item 4, D-0464 item 2). */
export const starWorth = (star: number): number => Math.pow(P.quest.unknownValue.perHalfStar, (star - 1) * 2) - 1;

/** A quality-star row's mean star (% for 1 / 1½ / 2 ...★): Σ (1 + ½k) × odds ÷ Σ odds (roster's rowMeanStar on one row). */
const meanOfRow = (row: readonly number[]): number => {
  const w = row.reduce((a, x) => a + x, 0);
  return w > 0 ? row.reduce((a, x, k) => a + (1 + 0.5 * k) * x, 0) / w : 1;
};
/**
 * The designer (2026-11-20: "DERIVE recruit price -- it should be calculated from inn WP"): the Inn work at which the Inn's table
 * (P.quest.innRows, one row a P.quest.innRowPerOutput of work above 1) has `star` as its expected (mean) star. Between two rows the
 * mean moves linearly (starRow blends the odds linearly); past the last row the last row's step repeats (as starRow repeats it,
 * D-0668). Below the first row's mean: work 1, the first row (starRow clamps the steps at 0, the Inn's lowest row).
 */
export function innWorkFor(star: number): number {
  const rows = P.quest.innRows, means = rows.map(meanOfRow), last = means.length - 1;
  let steps: number;
  if (star <= means[0]! || last < 1) steps = 0;
  else {
    const i = means.findIndex((m, k) => k < last && star <= means[k + 1]!);
    const k = i < 0 ? last - 1 : i, step = means[k + 1]! - means[k]!;
    steps = k + (step > 0 ? (star - means[k]!) / step : 0);
  }
  return 1 + steps * P.quest.innRowPerOutput;
}

/**
 * A ticket's value. A recruit's (the designer, 2026-11-20: its worth from the Inn's work) is the Inn work whose mean star is its
 * star (innWorkFor) × P.base.wpToGold; a captive's, the recruit's peer, the same × P.captives.sell.mult (D-0428). A Material's
 * (D-0466 item 4, Claude's reading): R(★, L) + R(1★, L) × Σ chance × worth (a starred lean R(★)/R(1★) − 1, an unstarred one
 * P.tickets.unstarredWorth). The budget, the Market price and a sale read it.
 */
export function ticketValue(t: Pick<Ticket, 'kind' | 'star' | 'level' | 'leans'>): number {
  if (t.kind !== 'material') return Math.round(innWorkFor(t.star) * P.base.wpToGold * (t.kind === 'captive' ? P.captives.sell.mult : 1));
  const extra = (t.leans ?? []).reduce((a, l) => a + leanChance(l) * (l.star != null ? starWorth(l.star) : P.tickets.unstarredWorth), 0);
  return Math.round(unknownValue(t.star, t.level) + unknownValue(1, t.level) * extra);
}
/** A plain ticket's value (no leans, a Material at 1★): the least a drop of that kind can cost. */
export const plainTicketValue = (kind: TicketKind, level: number): number => ticketValue({ kind, star: 1, level, leans: [] });

// ------------------------------------------------------------ words for the screens (both UIs read these; D-0467)

export const STAR_NUM = (n: number): string => `${Math.floor(n)}${n % 1 ? '½' : ''}★`;
/** A lean's name as a chip reads: "4★ Doctoring", "wolfkin", "Type Tool", "Style Tribal 2★". */
export function leanName(l: Lean): string {
  if (l.group === 'Skill') return l.star != null ? `${STAR_NUM(l.star)} ${l.name}` : `Skill ${l.name}`;
  if (l.group === 'Trait') return l.kind === 'Type' ? `Type ${l.name}` : l.kind === 'race' ? raceLabel(l.name) : l.name;
  return `${l.group} ${l.name}${l.star != null ? ` ${STAR_NUM(l.star)}` : ''}`;
}
/** A lean's name with a capital, as a tooltip names it: "Doctor", "Wolfkin", "Man", "Tool", "Tribal". */
export const leanLabel = (l: Pick<Lean, 'name' | 'kind'>): string => (l.kind === 'race' ? raceLabel(l.name) : l.name.charAt(0).toUpperCase() + l.name.slice(1));
/** X2 (E-0127, the one icon registry): a lean's glyph. */
export function leanIcon(l: Pick<Lean, 'group' | 'name' | 'kind'>): string {
  if (l.group === 'Skill') return skillGlyph(l.name);
  if (l.group === 'Trait') return l.kind === 'Type' ? TYPE_GLYPH[l.name] ?? '❔' : traitGlyph(l.kind ?? 'body', l.name);
  return qualityGlyph(l.group, l.name);
}
/** A lean's icon tile shape (the GUI's group border): skill, battle, trait, found quality, Material Type. */
export function leanShape(l: Pick<Lean, 'group' | 'name' | 'kind'>): IconShape {
  if (l.group === 'Skill') return (BATTLE_SKILLS as readonly string[]).includes(l.name) ? 'battle' : 'skill';
  if (l.group === 'Trait') return l.kind === 'Type' ? 'type' : 'trait';
  return 'quality';
}
/** A lean's group as a tooltip names it: "Skill", "Battle skill", "Race", "Gender", "Body trait", "Material Type", "Skill leaning (no star)", "Element". */
export function leanGroupLabel(l: Pick<Lean, 'group' | 'name' | 'kind' | 'star'>): string {
  if (l.group === 'Skill') return l.star == null ? 'Skill leaning (no star)' : (BATTLE_SKILLS as readonly string[]).includes(l.name) ? 'Battle skill' : 'Skill';
  if (l.group === 'Trait') return l.kind === 'Type' ? 'Material Type' : l.kind === 'race' ? 'Race' : l.kind === 'gender' ? 'Gender' : 'Body trait';
  return l.group;
}
/** A strength's words with its chance: "Probably (75%)" (the badge's tooltip, the key). */
export const strengthText = (k: Strength): string => `${STRENGTH_WORD[k]} (${Math.round((P.tickets.strength[k] ?? 0) * 100)}%)`;
/**
 * X2 (E-0127): a lean's tooltip lines, the facts its icon chip stands for: "Skill: Doctor, 4★ or better" / "Guaranteed (100%)",
 * and after the reveal "Hit: landed 4½★, above the floor" or "Missed" (", but the free rolls gave it anyway"). A Material's Type
 * or Skill lean is not rolled at the reveal: it says what it does at the forge.
 */
export function leanTip(l: Lean | LeanResult, material = false): string[] {
  const out = [`${leanGroupLabel(l)}: ${leanLabel(l)}${l.star != null ? `, ${STAR_NUM(l.star)} or better` : ''}`, strengthText(l.strength)];
  if (!('hit' in l)) return out;
  if (material && l.star == null) out.push(l.kind === 'Type' ? 'For the forge: this Type costs less by its strength' : 'For the forge: naming this Skill is cheaper by its strength');
  else if (l.hit) out.push(`Hit${l.got != null ? `: landed ${STAR_NUM(l.got)}${l.star != null && l.got > l.star ? ', above the floor' : ', on the floor'}` : ''}`);
  else out.push(`Missed${l.got != null && l.star != null && l.got >= l.star ? ', but the free rolls gave it anyway' : ''}`);
  return out;
}
/** A lean as a chip in words (the AI-free words; the tests and the forge's lines read it): "Guaranteed 4★ Doctoring". */
export const leanText = (l: Lean): string => `${STRENGTH_WORD[l.strength]} ${leanName(l)}`;
/** X2 text-UI parity: a lean as the CLI prints it, the strength glyph, its words and the icon glyph: "● Guaranteed 4★ Doctor 🩺". */
export const leanChipText = (l: Lean): string => `${STRENGTH_GLYPH[l.strength]} ${leanText(l)} ${leanIcon(l)}`;
/** A ticket's leans in one line: "● Guaranteed 4★ Doctor 🩺 · ◕ Probably 3★ Two-handed 🪓"; a plain one says so. */
export const leansText = (ls: readonly Lean[] | undefined): string => (ls?.length ? ls.map(leanChipText).join(' · ') : 'no leans (everything rolls free)');
/** A lean after the reveal: "● Guaranteed 4★ Doctor 🩺: yes, 4½★", "◔ Maybe man ♂️: no"; a Material's Type and Skill leans keep their strength for the forge. */
export function leanResultText(l: LeanResult, material = false): string {
  if (material && l.star == null) return `${leanChipText(l)} (for the forge)`;
  if (!l.hit) return `${leanChipText(l)}: no${l.got != null && l.star != null && l.got >= l.star ? ` (rolled ${STAR_NUM(l.got)} anyway)` : ''}`;
  return `${leanChipText(l)}: yes${l.got != null ? `, ${STAR_NUM(l.got)}${l.star != null && l.got > l.star ? ' (above the floor)' : ''}` : ''}`;
}
/** The leans as given with their results, in one line (the reveal output, a unit card and a Material). */
export const leanResultsText = (ls: readonly LeanResult[] | undefined, material = false): string =>
  ls?.length ? ls.map(l => leanResultText(l, material)).join(' · ') : 'no leans';
/** A ticket for every list: its line and its leans as data ("Stranger (recruit) ★★: a drifter [● Guaranteed 2★ Doctor 🩺]"). */
/** Where an Unknown came from, in words for both UIs ("from the Forge"). */
export const TICKET_FROM: Record<Ticket['from'], string> = { inn: 'the Inn', quest: 'a quest', market: 'the Market', start: 'the start', prestige: 'a Prestige prize', forge: 'the Forge', captiveMarket: 'the Captive Market', contract: 'a request' };
export const ticketFrom = (t: Pick<Ticket, 'from'>): string => TICKET_FROM[t.from] ?? t.from;
export const ticketShown = (t: Pick<Ticket, 'text' | 'leans'>): string => `${t.text} [${leansText(t.leans)}]`;
/**
 * X2 (D-0467): a ticket's flavor line alone, the words after its kind and star prefix ("Stranger 2★: "), shown in italics under
 * the chips. The template line names only Guaranteed leans and the AI's line writes around the given leans, so it never carries a fact the chips lack.
 */
export const ticketFlavor = (t: Pick<Ticket, 'text'>): string => { const i = t.text.indexOf(': '); return i >= 0 ? t.text.slice(i + 2) : t.text; };
/** A floor's odds in words, for an odds line: "4★ 64%, 4½★ 26%, 5★ 10%". */
export const curveText = (floor: number, cap = 5, lo = 1.5): string => starCurve(floor, cap, lo).map(([x, p]) => `${STAR_NUM(x)} ${tenths(Math.round(p * 1000))}%`).join(', ');
