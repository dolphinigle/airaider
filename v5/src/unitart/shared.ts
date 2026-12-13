// E-0450: planned looks and verified installed assets have independent registries.
import type { Merc } from '../engine/types';
import { artKey, fightingArt, mainSkill } from '../engine/roster';
import { archetypeName, dispositionOf } from '../engine/roster/archetypes';
import { hash } from '../engine/util';
import mapping from '../../../v6/tools/merc-looks/mapping.json';
import intimidationMapping from '../../../v6/tools/merc-looks/intimidation-mapping.json';
import installed from '../../../v6/tools/merc-looks/installed.json';
import styleMapping from '../../../v6/tools/merc-looks/style-mapping.json';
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

const MAP: Record<string, Record<string, Record<string, string>>> = mapping;
const INTIMIDATION: Record<string, Record<string, { id: string; previous: string }>> = intimidationMapping;
const INSTALLED: Record<string, InstalledLook> = installed as Record<string, InstalledLook>;
declare const __AIRAIDER_MERC_LOOKS__: string[] | undefined;
const available = typeof __AIRAIDER_MERC_LOOKS__ === 'undefined' ? undefined : new Set(__AIRAIDER_MERC_LOOKS__);
const BASES = new Map(Object.values(INSTALLED).map(look => [look.base, look]));
const slug = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * D-1103 point 1204: archetypes added after E-0450's table was drawn take the looks of the nearest archetype in it (several archetypes
 * share a look, D-1235).
 */
const LOOK_AS: Record<string, string> = {
  berserker: 'wild barbarian', 'born leader': 'proud warrior', rival: 'hot-blooded', penitent: 'silent protector', 'haunted veteran': 'tough survivor',
  'blind loyalist': 'loyal retainer', 'reluctant hero': 'jaded', ambitious: 'schemer', 'hero worshipper': 'earnest rookie', joker: 'genki',
  'old hand': 'consummate professional', 'ruthless pragmatist': 'mercenary professional', 'free spirit': 'thrill-seeker', aesthete: 'snob',
  brainwashed: 'stepford smiler', // D-1103 point 1386: the same too-bright fixed smile
};

// D-1250: six IDs per style, one assignment digit per eligible archetype and the original E-0473 digit for fallback.
type StyleRow = [(string | null)[], string, string];
type StyleMap = { archetypes: string[]; tables: Record<string, Record<string, Record<string, StyleRow>>> };
const STYLE_MAP = styleMapping as unknown as StyleMap;
const STYLE_INDEX = new Map(STYLE_MAP.archetypes.map((name, i) => [name, i]));
const BEAST_STYLES = ['Natural weapons', 'Beast form'];
const THRALL_MAP: {
  aliases: Record<string, string>;
  groups: Record<string, { dispositions: Record<string, string> }>;
} = thrallMapping;

function sharedSelection(m: ArtUnit) {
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
  const primary = LOOK_AS[named] ?? named;
  const fight = fightingArt(m, skill);
  if (!fight) {
    const id = MAP[table]?.[slug(skill)]?.[primary];
    const expansion = skill === 'Intimidation' ? INTIMIDATION[table]?.[primary] : undefined;
    if (expansion && expansion.previous === id) return { id: expansion.id, old: id };
    return { id };
  }
  const { style } = fight;
  if (!style) return undefined;
  const styles = STYLE_MAP.tables[table]?.[slug(fight.skill)];
  const matching = styles?.[style] ?? (BEAST_STYLES.includes(style) ? styles?.['Natural weapons'] ?? styles?.['Beast form'] : undefined);
  if (!matching) return undefined;
  const [ids, assignments, original] = matching;
  const archetype = STYLE_INDEX.get(named) ?? STYLE_INDEX.get(primary) ?? -1;
  const index = assignments[archetype] === undefined || assignments[archetype] === '-'
    ? hash(named) % ids.length : Number(assignments[archetype]);
  const earlier = original[archetype];
  return { id: ids[index], old: earlier && earlier !== '-' ? ids[Number(earlier)] : undefined, ids, index };
}

/** The assigned concept, whether or not its assets are installed. */
export function sharedLookId(m: ArtUnit): string | undefined {
  return sharedSelection(m)?.id ?? undefined;
}

export function installedLook(m: ArtUnit | undefined, hasFiles = (_base: string) => true): InstalledLook | undefined {
  const selection = m && sharedSelection(m);
  if (!selection) return undefined;
  const get = (id: string | null | undefined) => {
    const look = id ? INSTALLED[id] : undefined;
    return look?.canvas === 'v3' && ((available && !available.has(look.base)) || !hasFiles(look.base)) ? undefined : look;
  };
  // A null slot means this style's stock art. New assignments fall back to their previous art.
  const { id, old, ids, index = 0 } = selection;
  if (id === null) return undefined;
  const planned = get(id);
  if (planned || old === null) return planned;
  const previous = get(old);
  if (previous || !ids) return previous;
  // Choose a stable alternate from the same race, gender, class and style.
  for (let offset = 1; offset < ids.length; offset++) {
    const candidate = get(ids[(index + offset) % ids.length]);
    if (candidate) return candidate;
  }
  return undefined;
}

export function installedLookByBase(base: string): InstalledLook | undefined {
  return BASES.get(base);
}
