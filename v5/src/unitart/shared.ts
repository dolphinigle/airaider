// E-0450: planned looks and verified installed assets have independent registries.
import type { Merc } from '../engine/types';
import { artKey, mainSkill } from '../engine/roster';
import { archetypeName } from '../engine/roster/archetypes';
import { isBattleSkill } from '../engine/data';
import { hash } from '../engine/util';
import LOOK_STYLES from './data/look-styles.json';
import mapping from '../../../v6/tools/merc-looks/mapping.json';
import installed from '../../../v6/tools/merc-looks/installed.json';
import styleMapping from '../../../v6/tools/merc-looks/style-mapping.json';

export type ArtUnit = Pick<Merc, 'skills' | 'traits'> &
  Partial<Pick<Merc, 'artSet' | 'heightCm' | 'art' | 'battle' | 'thrall' | 'captive' | 'archetypes' | 'artArch'>>;

export interface InstalledLook {
  base: string;
  cm: number;
  drawnCm?: number;
  source: string;
  canvas: 'stock' | 'v3';
}

const MAP: Record<string, Record<string, Record<string, string>>> = mapping;
const INSTALLED: Record<string, InstalledLook> = installed as Record<string, InstalledLook>;
declare const __AIRAIDER_MERC_LOOKS__: string[] | undefined;
const available = typeof __AIRAIDER_MERC_LOOKS__ === 'undefined' ? undefined : new Set(__AIRAIDER_MERC_LOOKS__);
const BASES = new Map(Object.values(INSTALLED).map(look => [look.base, look]));
const slug = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** D-1103 point 1204: each battle look's fighting style (scripts/merc-look-styles.mjs from E-0450's look table). */
const STYLE_OF: Record<string, string> = LOOK_STYLES;
/**
 * D-1103 point 1204: archetypes added after E-0450's table was drawn take the looks of the nearest archetype in it (several archetypes
 * share a look, D-1235).
 */
const LOOK_AS: Record<string, string> = {
  berserker: 'wild barbarian', 'born leader': 'proud warrior', rival: 'hot-blooded', penitent: 'silent protector', 'haunted veteran': 'tough survivor',
  'blind loyalist': 'loyal retainer', 'reluctant hero': 'jaded', ambitious: 'schemer', 'hero worshipper': 'earnest rookie', joker: 'genki',
  'old hand': 'consummate professional', 'ruthless pragmatist': 'mercenary professional', 'free spirit': 'thrill-seeker', aesthete: 'snob',
};

/**
 * E-0473 (D-1103 point 1206): three looks per race and gender and fighting style. Per style: its three look IDs (null is the
 * per-style stock set) and one digit per archetype (the sorted `archetypes` list) naming which of the three it wears.
 */
const STYLE_MAP = styleMapping as unknown as { archetypes: string[]; tables: Record<string, Record<string, Record<string, [(string | null)[], string]>>> };
const STYLE_INDEX = new Map(STYLE_MAP.archetypes.map((name, i) => [name, i]));
const BEAST_STYLES = ['Natural weapons', 'Beast form'];

/**
 * A unit's shared look: its race and gender, main skill and the archetype its picture was picked by (D-1235; point 1202: fixed at the
 * start). A fighter's look is one drawn for its own fighting style (D-1103 point 1204, the designer: "for the four combat skills, we want
 * the images to be unique depending on their combat style"): its archetype's look when that one is drawn for the style, else one of the
 * bucket's looks for the style, hashed on the archetype; a style with no look in the bucket keeps the per-style shared set (undefined).
 */
export function sharedLookId(m: ArtUnit): string | undefined {
  if (m.artSet || m.art || m.thrall || m.captive) return undefined;
  const key = artKey(m), skill = mainSkill(m), named = archetypeName(m.artArch ?? m.archetypes?.[0] ?? '');
  if (!key || !skill || !named) return undefined;
  const bucket = MAP[key.split('/')[0]!]?.[slug(skill)], primary = LOOK_AS[named] ?? named;
  if (!bucket) return undefined;
  const id = bucket[primary];
  if (!isBattleSkill(skill)) return id;
  const style = m.traits.find(t => t.kind === 'style' && (!t.skill || t.skill === skill))?.name;
  if (!style) return id;
  // E-0473 (point 1206): the style's own three looks, one per temperament cluster; the archetype picks one. Natural weapons and
  // Beast form share one row per race (D-0580), so a merc holding the other race group's style reads its race's row.
  const styles = STYLE_MAP.tables[key.split('/')[0]!]?.[slug(skill)];
  const row = styles?.[style] ?? (BEAST_STYLES.includes(style) ? styles?.[BEAST_STYLES.find(x => styles?.[x])!] : undefined);
  const digit = row?.[1][STYLE_INDEX.get(named) ?? STYLE_INDEX.get(primary) ?? -1];
  if (row && digit && digit !== '-') return row[0][Number(digit)] ?? undefined;
  if (id && STYLE_OF[id] === style) return id;
  const fits = [...new Set(Object.values(bucket))].filter(x => STYLE_OF[x] === style).sort();
  return fits.length ? fits[hash(`${primary}:${style}`) % fits.length] : undefined;
}

export function installedLook(m: ArtUnit | undefined): InstalledLook | undefined {
  const id = m && sharedLookId(m);
  const look = id ? INSTALLED[id] : undefined;
  return look?.canvas === 'v3' && available && !available.has(look.base) ? undefined : look;
}

export function installedLookByBase(base: string): InstalledLook | undefined {
  return BASES.get(base);
}
