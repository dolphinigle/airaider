// Where the stage's art lives (D-1114, D-1115): the LOCATION images (gitignored, /home/irvan/airaider-assets/locations, served at
// loc/ through the v5/public/loc link) and the unit sheets with their effects reads. Paths are relative, like the rest of the GUI's art.
import type { Location } from '../../engine';
import UNIT_ART from '../unit-art.json';
import FOE_ART from '../foe-art.json';
import FOE_ARCH from '../foe-arch.json';
import type { SheetRef } from './actor';
import { artBase, shownCm, type ArtUnit } from '../look';

export const roomSrc = (loc: Pick<Location, 'dir'>, slug: string, base = ''): string => `${base}loc/${loc.dir}/cut/room-${slug}.png`;
export const curioSrc = (loc: Pick<Location, 'dir'>, slug: string, state: 'closed' | 'open', base = ''): string => `${base}loc/${loc.dir}/cut/curio-${slug}-${state}.png`;
/** an image's particle read sits beside it (`<image>.particles.json`, tools/particles-read.mjs) */
export const particlesOf = (src: string): string => src.replace(/\.\w+$/, '.particles.json');

/** The material a foe type's hits and deaths show (the unit effects' material table, E-0399); every other type is flesh. */
export const FOE_MATERIAL: Record<string, string> = { skeletons: 'bone', constructs: 'stone', gargoyles: 'stone', plants: 'plant', slimes: 'slime', ghosts: 'spirit' };
const V3 = (UNIT_ART as { v3?: Record<string, { cm: number }> }).v3 ?? {};
const FOES = FOE_ART as Record<string, { type: string; cm: number }>;
export const foeSlugOf = (type: string): string => type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A merc's sheet by its art key ('northerner-man/weapon-and-shield'): frames `img/units/<key>-<pose>.webp`, read `<key>.fx.json`. */
export const mercSheet = (key: string, base = ''): SheetRef => ({ base: `${base}img/units/${key}`, kind: 'merc', cm: V3[key]?.cm ?? 180, material: 'flesh' });
/** A merc's own sheet (D-1215, D-1211): its regenerated set (at the scale its height read set) or its shared one (look.ts artBase), shown at
 * its own height (shownCm). */
export const mercSheetOf = (m: ArtUnit): SheetRef | null => {
  const base = artBase(m);
  return base ? { base, kind: 'merc', cm: shownCm(m), material: 'flesh', ...(m.artSet ? { drawnCm: m.artSet.drawnCm } : {}) } : null;
};
/** A foe type's sheet (foe-art.json; E-0388's type sheets): `img/units/foes/type/<slug>-<pose>.webp` and `<slug>.fx.json`. */
export const foeSheet = (typeOrSlug: string, base = ''): SheetRef => {
  const slug = foeSlugOf(typeOrSlug);
  return { base: `${base}img/units/foes/type/${slug}`, kind: 'foe', cm: FOES[slug]?.cm ?? 185, material: FOE_MATERIAL[slug] ?? 'flesh' };
};
export const hasFoeSheet = (typeOrSlug: string): boolean => foeSlugOf(typeOrSlug) in FOES;
/** E-0403 (D-1103 point 307): a foe's own sheet by its type and archetype (`img/units/foes/arch/<type>--<archetype>-<pose>.webp`, its
 *  `.fx.json` beside it; foe-arch.json from the cut). A boss uses its archetype's normal sheet until boss art is drawn; a pair with no
 *  sheet yet falls back to the type's sheet. */
const ARCH = FOE_ARCH as Record<string, { type: string; cm: number; scale?: number }>;
export const foeArchKey = (type: string, arch: string): string => `${foeSlugOf(type)}--${foeSlugOf(arch)}`;
export const foeArchSheet = (type: string, arch: string | undefined, base = ''): SheetRef => {
  const key = arch ? foeArchKey(type, arch) : '', a = key ? ARCH[key] : undefined;
  if (!a) return foeSheet(type, base);
  return { base: `${base}img/units/foes/arch/${key}`, kind: 'foe', cm: a.cm, material: FOE_MATERIAL[foeSlugOf(type)] ?? 'flesh' };
};
