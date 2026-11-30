// engine/names: D-1186, the engine deals every person's name (E-0418 names-spec.md; D-1103 points 729-763). The AI never writes one.
//
// - The four human races deal from real-name lists (data/names/human.json, from the E-0418 build): race and gender pick the lists, a
//   strand of the race is picked in proportion to its list's size (so a small strand never runs dry first) and kept for the given and the
//   family name (a strand never mixes inside one person).
// - The five non-human races' names are made at deal time (names/generate.ts; points 762-763: "endless variety better").
// - No given name comes back in a game (living, gone, met, captives, kin, envoys, leaders): s.names keeps every one dealt. A family name is
//   shared only by kin: a newcomer joining a family takes its name (relations/kin.ts), anyone else draws one nobody in the game was dealt.
// - Each faction has one envoy and one leader for the whole game, dealt at a new game from its race (names-spec.md section 1).
// - The deal is a seeded stream per person (the game's seed and the person's key), never s.rng, so no other system's dice move and a
//   save replays the same names. Data loading is per race: a race's list could later come from a generator made at game start.

import HUMAN_JSON from '../data/names/human.json';
import type { FactionPerson, GameState, NamesState } from '../types';
import { hash } from '../util';
import { float, seedRng, type RngState } from '../rng';
import { MADE_RACES, makeFamily, makeGiven, type GenKind } from './generate';

const HUMAN = HUMAN_JSON as unknown as Record<string, string[]>;
/** The game's human races by their lists' race word. */
export const HUMAN_RACE: Record<string, string> = { northerner: 'northern', westerner: 'western', easterner: 'eastern', southerner: 'southern' };
/** A human race's strands, from the lists (northern: nordic, slavic; ...). */
export const strandsOf = (race: string): string[] => {
  const r = HUMAN_RACE[race];
  return r ? [...new Set(Object.keys(HUMAN).filter(k => k.startsWith(r + '-')).map(k => k.split('-')[1]!))] : [];
};
const listOf = (race: string, strand: string, kind: GenKind | 'family'): string[] => HUMAN[`${HUMAN_RACE[race]}-${strand}-${kind}`] ?? [];
const kindOf = (gender: string): GenKind => (gender === 'woman' ? 'women' : 'men');

/** The game's names state (made on first need: an old or hand-built state has none). */
export const namesOf = (s: GameState): NamesState => (s.names ??= { given: [], family: [] });
/** Merge another copy's dealt names in (week/prep.ts: the prepared week's copy). */
export function mergeNames(s: GameState, other: NamesState): void {
  const n = namesOf(s);
  for (const k of ['given', 'family'] as const) { const have = new Set(n[k]); for (const x of other[k]) if (!have.has(x)) { n[k].push(x); have.add(x); } }
  for (const k of ['envoys', 'leaders'] as const) if (other[k]) n[k] = { ...other[k], ...(n[k] ?? {}) };
}

/** The given and family parts of a shown name (both one word: names-spec.md section 2). */
export const givenOf = (name: string): string => name.trim().split(/\s+/)[0] ?? name;
export const familyNameOf = (name: string): string | null => { const w = name.trim().split(/\s+/); return w.length > 1 ? w.at(-1)! : null; };

/** A free name from a list: random tries, then a scan from a random start; null when every name is used. */
function freeFrom(r: RngState, list: readonly string[], used: ReadonlySet<string>): string | null {
  if (!list.length) return null;
  for (let i = 0; i < 40; i++) { const n = list[Math.floor(float(r) * list.length)]!; if (!used.has(n.toLowerCase())) return n; }
  const at = Math.floor(float(r) * list.length);
  for (let i = 0; i < list.length; i++) { const n = list[(at + i) % list.length]!; if (!used.has(n.toLowerCase())) return n; }
  return null;
}
/** A human strand for a gender, by its list's size (names-spec.md section 3 step 1). */
function pickStrand(r: RngState, race: string, kind: GenKind): string {
  const ss = strandsOf(race), w = ss.map(x => listOf(race, x, kind).length), tot = w.reduce((a, b) => a + b, 0);
  let x = float(r) * tot;
  for (let i = 0; i < ss.length; i++) { x -= w[i]!; if (x < 0) return ss[i]!; }
  return ss.at(-1) ?? race;
}

export interface Dealt { name: string; given: string; family: string; strand: string }
/** What a deal may be handed: a family name to take (kin), a strand to keep (kin, so a family is one people). */
export interface DealOpts { family?: string | null; strand?: string }

/**
 * Deal one person's name (names-spec.md section 3): `key` is the person's own (a unit's id, "kin:<id>", "envoy:<faction>"), so the same
 * person in a copy of the state gets the same name. Records the given and the family name as dealt. A race the lists do not know deals
 * as Western humans (a hand-built test unit).
 */
export function dealName(s: GameState, key: string, race: string, gender: string, opts: DealOpts = {}): Dealt {
  const n = namesOf(s), r = seedRng(hash(`${s.seed}:name:${key}`)), kind = kindOf(gender);
  const used = new Set(n.given), usedFam = new Set(n.family);
  let given: string, family: string, strand: string;
  if (MADE_RACES.includes(race)) {
    strand = race;
    given = makeGiven(r, race, kind, used);
    family = opts.family ?? makeFamily(r, race, usedFam);
  } else {
    const hr = HUMAN_RACE[race] ? race : 'westerner';
    strand = opts.strand && strandsOf(hr).includes(opts.strand) ? opts.strand : pickStrand(r, hr, kind);
    // the strand's list first; dry (a very long game), the race's other strands; all dry, a given name may come back (the spec's rule)
    const order = [strand, ...strandsOf(hr).filter(x => x !== strand)];
    let g: string | null = null;
    for (const st of order) { g = freeFrom(r, listOf(hr, st, kind), used); if (g) break; }
    given = g ?? listOf(hr, strand, kind)[Math.floor(float(r) * listOf(hr, strand, kind).length)] ?? 'Ash';
    family = opts.family ?? freeFrom(r, listOf(hr, strand, 'family'), usedFam) ?? listOf(hr, strand, 'family')[0] ?? 'Vale';
  }
  if (!used.has(given.toLowerCase())) n.given.push(given.toLowerCase());
  if (!usedFam.has(family.toLowerCase())) n.family.push(family.toLowerCase());
  return { name: `${given} ${family}`, given, family, strand };
}

/** The strand a name belongs to (a unit made before strands were kept, or by hand): the human list holding its given name, else its race. */
export function strandOfName(name: string, race: string): string {
  const g = givenOf(name);
  for (const st of strandsOf(race)) if (listOf(race, st, 'men').includes(g) || listOf(race, st, 'women').includes(g)) return st;
  return race;
}

// ------------------------------------------------------------ the factions' envoy and leader (names-spec.md section 1)

/** A faction's envoy or leader: dealt once a game and kept (dealt now when missing: a hand-built state). */
export function factionPerson(s: GameState, f: { id: string; race: string }, role: 'envoy' | 'leader'): FactionPerson {
  const n = namesOf(s), k = role === 'envoy' ? 'envoys' : 'leaders', have = n[k]?.[f.id];
  if (have) return have;
  const gender = hash(`${s.seed}:${role}:${f.id}:gender`) % 2 ? 'woman' : 'man';
  const d = dealName(s, `${role}:${f.id}`, f.race, gender), p: FactionPerson = { name: d.name, gender, strand: d.strand };
  (n[k] ??= {})[f.id] = p;
  return p;
}
/** Read only (a screen): the faction's person if dealt, else null (the screens show the title alone). */
export const factionPersonSeen = (s: GameState, id: string, role: 'envoy' | 'leader'): FactionPerson | null =>
  s.names?.[role === 'envoy' ? 'envoys' : 'leaders']?.[id] ?? null;
/** Every faction's envoy and leader, dealt at a new game. */
export function dealFactionPeople(s: GameState, factions: readonly { id: string; race: string }[]): void {
  for (const f of factions) { factionPerson(s, f, 'leader'); factionPerson(s, f, 'envoy'); }
}
