// E-0450: planned looks and verified installed assets have independent registries.
import type { Merc } from '../engine/types';
import { artKey, fightingArt, mainSkill } from '../engine/roster';
import { archetypeName, dispositionOf } from '../engine/roster/archetypes';
import { hash } from '../engine/util';
import installed from '../../../v6/tools/merc-looks/installed.json';
import styleMapping from '../../../v6/tools/merc-looks/style-mapping.json';
import evenLooks from './data/even-looks.json';
import thrallMapping from '../../../v6/tools/thrall-looks/mapping.json';

export type ArtUnit = Pick<Merc, 'skills' | 'traits'> &
  Partial<Pick<Merc, 'artSet' | 'heightCm' | 'main' | 'art' | 'battle' | 'thrall' | 'captive' | 'archetypes' | 'artArch' | 'disposition'>>;

export interface InstalledLook {
  base: string;
  cm: number;
  drawnCm?: number;
  source: string;
  canvas: 'stock' | 'v3';
}

const INSTALLED: Record<string, InstalledLook> = installed as Record<string, InstalledLook>;
declare const __AIRAIDER_MERC_LOOKS__: string[] | undefined;
const available = typeof __AIRAIDER_MERC_LOOKS__ === 'undefined' ? undefined : new Set(__AIRAIDER_MERC_LOOKS__);
const BASES = new Map(Object.values(INSTALLED).map(look => [look.base, look]));
const slug = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// D-1250: six IDs per style (a null is the style's stock art). Which archetype takes which picture is not in these files: it is
// scripts/even-looks.mjs's table (even-looks.json), the same assignment evened so each picture covers about 1/N of its group. One digit
// per archetype of `archetypes` (a dash where the group does not use it), indexing the picture ids of the group; a work group stores
// its own ids as numbers (`${group}-${n}`), a style group's ids are the style table's. D-1103 point 1204's archetypes without a look of
// their own are rows of the table too, so none needs an alias here.
type StyleRow = [(string | null)[], string, string];
type StyleMap = { archetypes: string[]; tables: Record<string, Record<string, Record<string, StyleRow>>> };
const STYLE_MAP = styleMapping as unknown as StyleMap;
const EVEN = evenLooks as unknown as { archetypes: string[]; work: Record<string, [number[], string]>; style: Record<string, string> };
const EVEN_INDEX = new Map(EVEN.archetypes.map((name, i) => [name, i]));
const WORK_IDS = new Map<string, string[]>();
const BEAST_STYLES = ['Natural weapons', 'Beast form'];
const THRALL_MAP: {
  aliases: Record<string, string>;
  groups: Record<string, { dispositions: Record<string, string> }>;
} = thrallMapping;

interface Selection {
  id?: string | null;
  /** The group's pictures (a null is its stock art), with the group's name and the archetype: set when a missing picture can be replaced. */
  ids?: (string | null)[];
  group?: string;
  named?: string;
  work?: boolean;
}

function sharedSelection(m: ArtUnit): Selection | undefined {
  if (m.artSet) return undefined;
  if (m.thrall || m.captive) {
    const key = artKey({ ...m, art: undefined });
    // Captives normally pin their original stock key. A different explicit art identity stays pinned.
    if (!key || (m.art && m.art !== key)) return undefined;
    const disposition = dispositionOf(m);
    return { id: THRALL_MAP.groups[key]?.dispositions[THRALL_MAP.aliases[disposition] ?? disposition] };
  }
  if (m.art) return undefined;
  const key = artKey(m), skill = mainSkill(m), named = archetypeName(m.artArch ?? m.archetypes?.[0] ?? '');
  if (!key || !skill || !named) return undefined;
  const table = key.split('/')[0]!;
  const archetype = EVEN_INDEX.get(named);
  const fight = fightingArt(m, skill);
  if (!fight) {
    const group = `${table}/${slug(skill)}`, plan = EVEN.work[group], digit = plan && archetype !== undefined ? plan[1][archetype] : undefined;
    if (!plan || digit === undefined || digit === '-') return { id: undefined };
    let ids = WORK_IDS.get(group);
    if (!ids) WORK_IDS.set(group, ids = plan[0].map(n => `${group}-${n}`));
    return { id: ids[Number(digit)], ids, group, named, work: true };
  }
  const { style } = fight;
  if (!style) return undefined;
  const styles = STYLE_MAP.tables[table]?.[slug(fight.skill)];
  const styleKey = styles?.[style] ? style : BEAST_STYLES.includes(style) ? BEAST_STYLES.find(s => styles?.[s]) : undefined;
  const matching = styleKey && styles?.[styleKey];
  if (!matching) return undefined;
  const ids = matching[0], group = `${table}/${slug(fight.skill)}/${styleKey}`, digit = archetype === undefined ? undefined : EVEN.style[group]?.[archetype];
  const index = digit === undefined || digit === '-' ? hash(named) % ids.length : Number(digit);
  return { id: ids[index], ids, group, named };
}

/** The assigned concept, whether or not its assets are installed. */
export function sharedLookId(m: ArtUnit): string | undefined {
  return sharedSelection(m)?.id ?? undefined;
}

const hashes = new Map<string, number>();
const hashed = (key: string): number => { let h = hashes.get(key); if (h === undefined) hashes.set(key, h = hash(key)); return h; };

export function installedLook(m: ArtUnit | undefined, hasFiles = (_base: string) => true): InstalledLook | undefined {
  const selection = m && sharedSelection(m);
  if (!selection) return undefined;
  const get = (id: string | null | undefined) => {
    const look = id ? INSTALLED[id] : undefined;
    return look?.canvas === 'v3' && ((available && !available.has(look.base)) || !hasFiles(look.base)) ? undefined : look;
  };
  // A null slot means this style's stock art.
  const { id, ids, group, named, work } = selection;
  if (id === null) return undefined;
  const planned = get(id);
  if (planned || !ids) return planned;
  // Its picture is not drawn yet: spread over the group's pictures that are (rendezvous hashing, so one new picture moves few archetypes).
  // A worker's group counts its default stock art as one of them (the stock look itself, where the group lists it); undefined shows stock.
  let best: InstalledLook | undefined, top = -1, stock = false;
  const consider = (key: string, look: InstalledLook | undefined) => {
    const h = hashed(`${named}:${group}:${key}`);
    if (h > top) { top = h; best = look; }
  };
  for (const x of ids) {
    const look = x === null ? undefined : get(x);
    if (x !== null && !look) continue;
    if (look?.canvas === 'stock' && look.base === `img/units/${group}`) stock = true;
    consider(x ?? 'stock', look);
  }
  if (work && !stock) consider('stock', undefined);
  return best;
}

export function installedLookByBase(base: string): InstalledLook | undefined {
  return BASES.get(base);
}
