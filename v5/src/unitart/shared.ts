// E-0450: planned looks and verified installed assets have independent registries.
import type { Merc } from '../engine/types';
import { artKey, mainSkill } from '../engine/roster';
import { archetypeName } from '../engine/roster/archetypes';
import mapping from '../../../v6/tools/merc-looks/mapping.json';
import installed from '../../../v6/tools/merc-looks/installed.json';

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

export function sharedLookId(m: ArtUnit): string | undefined {
  if (m.artSet || m.art || m.thrall || m.captive) return undefined;
  const key = artKey(m), skill = mainSkill(m), primary = archetypeName(m.artArch ?? m.archetypes?.[0] ?? ''); // D-1103 point 1202: the picture's archetype, fixed at the start
  if (!key || !skill || !primary) return undefined;
  return MAP[key.split('/')[0]!]?.[slug(skill)]?.[primary];
}

export function installedLook(m: ArtUnit | undefined): InstalledLook | undefined {
  const id = m && sharedLookId(m);
  const look = id ? INSTALLED[id] : undefined;
  return look?.canvas === 'v3' && available && !available.has(look.base) ? undefined : look;
}

export function installedLookByBase(base: string): InstalledLook | undefined {
  return BASES.get(base);
}
