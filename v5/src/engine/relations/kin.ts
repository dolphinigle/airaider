// engine/relations/kin: D-1123, the one family tree (design/relationships.artifact.html "How kin are made"; D-1103 points 448, 449).
// People are joined by parent and child only; every tie between two people is read off the tree (their nearest shared ancestor), never
// stored, so it cannot contradict itself. Relatives outside the company are off-screen kin: a name and a gender. A unit that goes stays on
// the tree (its card keeps its fate). Kin are made at two moments only, a hire and a captive kept: a fixed 8% (hashed per unit, so no other
// system's dice move), a merc of the newcomer's race picked evenly as the anchor, a spot up to 3 steps from it by the page's weights, and the
// off-screen kin the spot needs made on the way. The newcomer joins through one branch only, so no tie that existed changes.

import { P } from '../params';
import type { GameState, KinPerson, Merc, RelationsState } from '../types';
import { allUnits, hash } from '../util';
import { chance, pick, seedRng, weighted, type RngState } from '../rng';
import { dealName, familyNameOf, givenOf, strandOfName } from '../names';

export const newRelations = (): RelationsState => ({ pairs: {}, kin: {}, kinNext: 1, brokeUp: {}, week: [], notices: [] });
/** The relations state, made on first write (an old state or a hand-built one has none). */
export const rel = (s: GameState): RelationsState => (s.relations ??= newRelations());

const traitOf = (m: Pick<Merc, 'traits'>, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';
export const raceOf = (m: Pick<Merc, 'traits'>): string => traitOf(m, 'race');
export const genderOf = (m: Pick<Merc, 'traits'>): string => traitOf(m, 'gender');

/** How one person stands to another on the tree (the first's word): parent, child, sibling, grandparent, grandchild, uncle (or aunt),
 *  nephew (or niece), cousin, or kin for anything further in the same family. */
export type KinTie = 'parent' | 'child' | 'sibling' | 'grandparent' | 'grandchild' | 'uncle' | 'nephew' | 'cousin' | 'kin';
/** The family words by the first person's gender (point 448's list), [man, woman]. */
export const KIN_WORD: Record<KinTie, [string, string]> = {
  parent: ['father', 'mother'], child: ['son', 'daughter'], sibling: ['brother', 'sister'], grandparent: ['grandfather', 'grandmother'],
  grandchild: ['grandson', 'granddaughter'], uncle: ['uncle', 'aunt'], nephew: ['nephew', 'niece'], cousin: ['cousin', 'cousin'], kin: ['kin', 'kin'],
};

/** Every ancestor of a person with its generations up (the person itself at 0). */
function ancestors(tree: Record<string, KinPerson>, id: string): Map<string, number> {
  const out = new Map<string, number>([[id, 0]]), todo = [id];
  while (todo.length) {
    const x = todo.shift()!, d = out.get(x)!;
    for (const p of tree[x]?.parents ?? []) if (!out.has(p)) { out.set(p, d + 1); todo.push(p); }
  }
  return out;
}
/** The people of a person's family: everyone joined to it by parent and child links, itself excluded. */
export function familyOf(s: GameState, id: string): string[] {
  const tree = s.relations?.kin ?? {};
  if (!tree[id]) return [];
  const kids = new Map<string, string[]>();
  for (const p of Object.values(tree)) for (const q of p.parents) kids.set(q, [...(kids.get(q) ?? []), p.id]);
  const seen = new Set([id]), todo = [id];
  while (todo.length) {
    const x = todo.shift()!;
    for (const y of [...(tree[x]?.parents ?? []), ...(kids.get(x) ?? [])]) if (!seen.has(y)) { seen.add(y); todo.push(y); }
  }
  seen.delete(id);
  return [...seen];
}

/** How `a` stands to `b` (a's word), or null when they are not family. Read off the nearest shared ancestor (generations up from each). */
export function kinTie(s: GameState, a: string, b: string): KinTie | null {
  const tree = s.relations?.kin ?? {};
  if (a === b || !tree[a] || !tree[b]) return null;
  const A = ancestors(tree, a), B = ancestors(tree, b);
  let best: [number, number] | null = null;
  for (const [c, dx] of A) { const dy = B.get(c); if (dy != null && (!best || dx + dy < best[0] + best[1])) best = [dx, dy]; }
  if (!best) return familyOf(s, a).includes(b) ? 'kin' : null; // joined by a child they share, no common ancestor: further kin
  const [dx, dy] = best, k = `${dx},${dy}`;
  return ({ '0,1': 'parent', '1,0': 'child', '1,1': 'sibling', '0,2': 'grandparent', '2,0': 'grandchild', '1,2': 'uncle', '2,1': 'nephew', '2,2': 'cousin' } as Record<string, KinTie>)[k] ?? 'kin';
}
/** A person's gender on the tree: a unit's own, else the node's. */
const kinGender = (s: GameState, id: string): string => {
  const u = [...allUnits(s), ...(s.roster.pens ?? []), ...s.roster.met].find(x => x.id === id);
  return u ? genderOf(u) : s.relations?.kin[id]?.gender ?? 'man';
};
/** `a`'s family word for `b` ("father", "sister"), or null. */
export function kinWord(s: GameState, a: string, b: string): string | null {
  const t = kinTie(s, a, b);
  return t ? KIN_WORD[t][kinGender(s, a) === 'woman' ? 1 : 0] : null;
}
/** The opinion a tie adds (point 448: parent or child +30, sibling +20, grandparent or grandchild +15, uncle, aunt, nephew, niece +10, cousin +10, further +5). */
export function kinOffset(t: KinTie | null): number {
  const f = P.relations.family;
  return !t ? 0 : t === 'parent' || t === 'child' ? f.parent : t === 'sibling' ? f.sibling : t === 'grandparent' || t === 'grandchild' ? f.grand
    : t === 'uncle' || t === 'nephew' ? f.uncle : t === 'cousin' ? f.cousin : f.further;
}
/** An off-screen person's name (a unit's is its own). */
export const kinName = (s: GameState, id: string): string => s.relations?.kin[id]?.name ?? id;

// ------------------------------------------------------------ joining the tree (a hire or a captive kept)

/** A unit's strand (D-1186: the people its name comes from; a unit made by hand has none: read off its name). */
const strandOf = (u: Merc): string => u.strand ?? strandOfName(u.name, raceOf(u));

/** A family's name and strand (D-1186: kin are one people, and share the name). */
interface Fam { name: string | null; strand: string }
/** A unit's node (made on first need: a unit joins the tree with no parents). */
function unitNode(R: RelationsState, u: Merc): KinPerson { return (R.kin[u.id] ??= { id: u.id, parents: [], unit: true, gender: genderOf(u) }); }
/** A new off-screen person of the family: D-1186, a dealt given name of the family's race, strand and the person's gender, with the family's name. */
function offScreen(s: GameState, R: RelationsState, r: RngState, race: string, family: Fam, parents: string[] = [], gender?: string): KinPerson {
  const id = `k${R.kinNext++}`, g = gender ?? pick(r, ['man', 'woman']);
  const d = dealName(s, `kin:${id}`, race, g, { family: family.name, strand: family.strand });
  const p: KinPerson = { id, parents, unit: false, gender: g, name: d.name, strand: d.strand };
  R.kin[id] = p;
  return p;
}
/** A person's parents, made when missing (both, a man and a woman) so a sibling or a cousin can share them. */
function parentsOf(s: GameState, R: RelationsState, r: RngState, x: KinPerson, race: string, family: Fam): string[] {
  if (!x.parents.length) x.parents = [offScreen(s, R, r, race, family, [], 'man').id, offScreen(s, R, r, race, family, [], 'woman').id];
  return x.parents;
}
/** One parent of a person, made when missing (one, any gender). */
function aParent(s: GameState, R: RelationsState, r: RngState, x: KinPerson, race: string, family: Fam): KinPerson {
  if (!x.parents.length) x.parents = [offScreen(s, R, r, race, family).id];
  return R.kin[x.parents[0]!]!;
}
/** Can `g` become one more parent of `x` (at most two, a man and a woman)? */
const parentFits = (s: GameState, x: KinPerson, g: string): boolean => x.parents.length < 2 && !x.parents.some(p => kinGender(s, p) === g);

/**
 * Points 448, 449: roll kin for a unit the company just took (a hire or a captive kept): 8% (hashed by the seed and the unit), an anchor
 * merc of its race picked evenly (never a thrall or a captive), a spot by P.relations.kinWeights, the off-screen kin it needs made on the
 * way; the newcomer takes the family's name. Returns the anchor, or null (no roll, no merc of the race, or the unit already on a tree).
 */
export function joinKin(s: GameState, u: Merc): string | null {
  if (s.relations?.kin[u.id]) return null;
  const r = seedRng(hash(`${s.seed}:kin:${u.id}`));
  if (!chance(r, P.relations.kinChance)) return null;
  // D-1186: kin are one people: the anchor is a merc of the newcomer's race and strand (a family's names come from one strand)
  const race = raceOf(u), strand = strandOf(u), pool = s.roster.mercs.filter(m => m.id !== u.id && raceOf(m) === race && strandOf(m) === strand);
  if (!pool.length) return null;
  const anchor = pick(r, pool), R = rel(s), a = unitNode(R, anchor), n = unitNode(R, u), g = genderOf(u), family: Fam = { name: familyNameOf(anchor.name), strand };
  const w = P.relations.kinWeights, spot = weighted(r, Object.keys(w), k => w[k]!);
  if (spot === 'sibling') n.parents = [...parentsOf(s, R, r, a, race, family)];
  else if (spot === 'parent' && parentFits(s, a, g)) a.parents.push(n.id);
  else if (spot === 'grandparent' && parentFits(s, aParent(s, R, r, a, race, family), g)) aParent(s, R, r, a, race, family).parents.push(n.id);
  else if (spot === 'grandchild') n.parents = [offScreen(s, R, r, race, family, [a.id]).id];
  else if (spot === 'uncle') n.parents = [...parentsOf(s, R, r, aParent(s, R, r, a, race, family), race, family)];
  else if (spot === 'nephew') n.parents = [offScreen(s, R, r, race, family, [...parentsOf(s, R, r, a, race, family)]).id];
  else if (spot === 'cousin') n.parents = [offScreen(s, R, r, race, family, [...parentsOf(s, R, r, aParent(s, R, r, a, race, family), race, family)]).id];
  else n.parents = [a.id]; // a child (also where a parent or grandparent spot is already full)
  if (family.name) u.name = `${givenOf(u.name)} ${family.name}`; // D-1186: the newcomer takes the family's name (given names never repeat, so the name is free)
  return anchor.id;
}
