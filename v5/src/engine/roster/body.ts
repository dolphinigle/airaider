// D-1211, D-1212, D-1216 (docs/design/unit-art.md section 2): the art deal at recruit (body, height, bulge, fur), the Tall and Short
// that follow the height, and the player's edits (name, height, archetype, lore: stored as typed, never an AI call). The tables are
// E-0354's art tables, as data (data/art-deal.json, built by tools/unit-art-data.mjs).

import ART from '../data/art-deal.json';
import { SIZE_TRAITS, type Race } from '../data/content';
import { chance, pick, seedRng, weighted } from '../rng';
import type { ArtSet, GameEvent, Merc, Trait, UnitLook } from '../types';
import { err, hash, info } from '../util';
import { ARCHETYPES, archetypeName } from './archetypes';

interface ArtTable { body: Record<string, number>; heights: [number, string][]; shortCm: number; tallCm: number; minCm: number; maxCm: number; furry: number; hunks: number }
const TABLES = ART as unknown as Record<string, ArtTable>;

/** D-0327: the art tables' race words (catfolk is "catkin" there). */
export const ART_RACE: Record<Race, string> = { northerner: 'northerner', westerner: 'westerner', easterner: 'easterner', southerner: 'southerner', elf: 'elf', wolfkin: 'wolfkin', catfolk: 'catkin', dragonkin: 'dragonkin', orc: 'orc' };
/** The race and gender's art table (undefined for a race or gender with none). */
export const artTable = (race: string, gender: string): ArtTable | undefined => TABLES[`${ART_RACE[race as Race]}-${gender}`];

/** D-1216 (D-0838): the bodies that may carry a bulge, besides two hunks a table. */
const BULGE_BODIES = ['bara', 'musclegut', 'bear'];
export interface BodyDeal { body: string; heightCm: number; bulge?: boolean; fur?: Merc['fur'] }

/**
 * D-1211, D-1216: a unit's body, height, bulge and fur, on its own hashed stream (no s.rng draw). Body: weighted by the table's quota;
 * height: one of the rows with that body (any row if none has it); bulge (men): a third of the bara, musclegut and bear men, and
 * 2 / the hunk count of the hunks; fur: wolfkin and catfolk men furry by the table's share, else ears; dragonkin men scales.
 */
export function dealBody(seed: number, id: string, race: string, gender: string): BodyDeal | null {
  const t = artTable(race, gender);
  if (!t) return null;
  const r = seedRng(hash(`${seed}:${id}:body`));
  const body = weighted(r, Object.keys(t.body), b => t.body[b]!);
  const rows = t.heights.filter(h => h[1] === body);
  const heightCm = pick(r, rows.length ? rows : t.heights)[0];
  const out: BodyDeal = { body, heightCm };
  if (gender !== 'man') return out;
  const p = BULGE_BODIES.includes(body) ? 1 / 3 : body === 'hunk' && t.hunks ? Math.min(1, 2 / t.hunks) : 0;
  if (chance(r, p)) out.bulge = true;
  if (race === 'dragonkin') out.fur = 'scales';
  else if (race === 'wolfkin' || race === 'catfolk') out.fur = chance(r, t.furry) ? 'furry' : 'ears';
  return out;
}

/** D-1212: Tall in the top fifth of the race and gender's table heights, Short in the bottom fifth; null between (or with no table). */
export function sizeTrait(race: string, gender: string, cm: number): 'Tall' | 'Short' | null {
  const t = artTable(race, gender);
  return !t ? null : cm >= t.tallCm ? 'Tall' : cm <= t.shortCm ? 'Short' : null;
}

/** The Body type trait's name: the body word, capitalised ("Hunk"). */
export const bodyTypeName = (body: string): string => body.charAt(0).toUpperCase() + body.slice(1);
const traitOf = (m: Pick<Merc, 'traits'>, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

/** D-1211, D-1212: deal the unit's body (when its table exists) and set its Body type and Tall or Short traits. */
export function applyBodyDeal(seed: number, m: Merc): void {
  const d = dealBody(seed, m.id, traitOf(m, 'race'), traitOf(m, 'gender'));
  if (!d) return;
  m.body = d.body; m.heightCm = d.heightCm;
  if (d.bulge) m.bulge = true;
  if (d.fur) m.fur = d.fur;
  m.traits.push({ kind: 'build', name: bodyTypeName(d.body) });
  setSize(m);
}
/** Tall or Short from the stored height: the old one off, the new one (if any) on. */
function setSize(m: Merc): void {
  m.traits = m.traits.filter(t => !(t.kind === 'body' && (SIZE_TRAITS as readonly string[]).includes(t.name)));
  const sz = m.heightCm != null ? sizeTrait(traitOf(m, 'race'), traitOf(m, 'gender'), m.heightCm) : null;
  if (sz) m.traits.push({ kind: 'body', name: sz } satisfies Trait);
}

export const NAME_MAX = 24;
export const LORE_MAX = 300;
/** D-1216: a player edit, stored as typed (no AI call; the persona and the bio are never rewritten). */
export function applyEdit(m: Merc, field: 'name' | 'height' | 'archetype' | 'lore' | 'title', value: string, ev: GameEvent[]): void {
  const v = value.trim();
  switch (field) {
    case 'title': // D-1103 point 914: the avatar's alone
      if (!m.traits.some(t => t.kind === 'avatar')) return err(ev, 'Only your avatar has a title.');
      if (!v || v.length > NAME_MAX) return err(ev, `A title is 1 to ${NAME_MAX} letters.`);
      m.title = v;
      return info(ev, `${m.name} is now called ${v}.`);
    case 'name':
      if (!v || v.length > NAME_MAX) return err(ev, `A name is 1 to ${NAME_MAX} letters.`);
      m.name = v;
      return info(ev, `Renamed to ${v}.`);
    case 'height': {
      const t = artTable(traitOf(m, 'race'), traitOf(m, 'gender')), n = parseInt(v, 10);
      if (!t || !Number.isFinite(n)) return err(ev, 'Height is a number of cm.');
      m.heightCm = Math.min(t.maxCm, Math.max(t.minCm, n));
      setSize(m);
      return info(ev, `${m.name} is ${m.heightCm} cm tall.`);
    }
    case 'archetype': {
      const words = v.split(',').map(x => x.trim()).filter(Boolean), g = traitOf(m, 'gender');
      const names = words.map(archetypeName);
      if (!words.length || words.length > 2) return err(ev, 'Give one or two archetypes, comma-separated.');
      const bad = words.filter((_, i) => !names[i]);
      if (bad.length) return err(ev, `No such archetype: ${bad.join(', ')}.`);
      // the name this unit goes by (the gendered word where the archetype has one), as the recruit deal names it
      m.archetypes = [...new Set(names.map(n => { const a = ARCHETYPES.find(x => x.name === n)!; return ((g === 'man' || g === 'woman') && a.words?.[g]) || a.name; }))];
      return info(ev, `${m.name}'s archetype: ${m.archetypes.join(', ')}.`);
    }
    case 'lore':
      if (v) m.lore = v.slice(0, LORE_MAX); else delete m.lore;
      return info(ev, v ? `${m.name}'s lore saved.` : `${m.name}'s lore cleared.`);
    default: return err(ev, 'No such field.');
  }
}

/** D-1215: a finished regenerate waits beside the old art; the player keeps one (Claude's proposal, unit-art.md section 3). */
export function applyArtDrawn(m: Merc | undefined, look: UnitLook, art: ArtSet, ev: GameEvent[]): void {
  if (!m) return info(ev, 'The unit is gone; its new art is not kept.');
  m.artNew = { look, art };
  info(ev, `${m.name}'s new art is ready: keep the new or the old.`);
}
export function applyArtKeep(m: Merc | undefined, keep: 'new' | 'old', ev: GameEvent[]): void {
  if (!m?.artNew) return err(ev, 'No new art waits.');
  if (keep === 'new') { m.look = m.artNew.look; m.artSet = m.artNew.art; }
  delete m.artNew;
  info(ev, keep === 'new' ? `${m.name} keeps the new art.` : `${m.name} keeps the old art.`);
}
