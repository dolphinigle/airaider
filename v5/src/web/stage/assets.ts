// Where the stage's art lives (D-1114, D-1115): the LOCATION images (gitignored, /home/irvan/airaider-assets/locations, served at
// loc/ through the v5/public/loc link) and the unit sheets with their effects reads. Paths are relative, like the rest of the GUI's art.
import type { FoeVersion, Location } from '../../engine';
import type { Merc } from '../../engine/types';
import { attackOf } from '../../engine/index';
import { elementOf, type Element } from './fx';
import UNIT_ART from '../unit-art.json';
import FOE_ART from '../foe-art.json';
import FOE_ARCH from '../foe-arch.json';
import { foeSound, lookSound } from '../audio/labels';
import type { SheetRef } from './actor';
import { foeSheetSlug, shownCm, spriteBase, spriteUnit, type ArtUnit } from '../look';
import { installedLook } from '../../unitart/shared';
import { STAND_IN } from '../../engine/data';

export const roomSrc = (loc: Pick<Location, 'dir'>, slug: string, base = ''): string => `${base}loc/${loc.dir}/cut/room-${slug}.png`;
export const curioSrc = (loc: Pick<Location, 'dir'>, slug: string, state: 'closed' | 'open', base = ''): string => `${base}loc/${loc.dir}/cut/curio-${slug}-${state}.png`;
/** an image's particle read sits beside it (`<image>.particles.json`, tools/particles-read.mjs) */
export const particlesOf = (src: string): string => src.replace(/\.\w+$/, '.particles.json');

/** The material a foe type's hits and deaths show (the unit effects' material table, E-0399); every other type is flesh (D-1218's new types
 *  too, golems aside: clay, flesh and iron, stone is Claude's). By the type, not the sheet it borrows. */
export const FOE_MATERIAL: Record<string, string> = { skeletons: 'bone', constructs: 'stone', gargoyles: 'stone', plants: 'plant', slimes: 'slime', ghosts: 'spirit', golems: 'stone' };
const V3 = (UNIT_ART as { v3?: Record<string, { cm: number }> }).v3 ?? {};
const FOES = FOE_ART as Record<string, { type: string; cm: number }>;
export const foeSlugOf = (type: string): string => type.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** A merc's sheet by its art key ('northerner-man/weapon-and-shield'): frames `img/units/<key>-<pose>.webp`, read `<key>.fx.json`. */
export const mercSheet = (key: string, base = ''): SheetRef => ({ base: `${base}img/units/${key}`, kind: 'merc', cm: V3[key]?.cm ?? 180, material: 'flesh' });
/** A merc's own sheet (D-1215, D-1211): its regenerated set (at the scale its height read set) or its shared one (look.ts artBase), shown at
 * its own height (shownCm). */
export const mercSheetOf = (m0: ArtUnit): SheetRef | null => {
  const m = spriteUnit(m0)!, base = spriteBase(m); // D-1103 point 1242: a splash-only set fights in the shared sprites
  const shared = installedLook(m);
  const drawnCm = m.artSet?.drawnCm ?? (shared?.canvas === 'v3' ? shared.drawnCm ?? shared.cm : undefined);
  const sound = m.artSet ? m.artSet.sound : base ? lookSound(base) : undefined;
  return base ? { base, kind: 'merc', cm: shownCm(m0), material: 'flesh', ...(drawnCm !== undefined ? { drawnCm } : {}), ...(sound ? { sound } : {}) } : null;
};
/** The element a merc's or thrall's weapon glows with, its attack's conversion (an enchanted attack's 'to' mod); null without one. The fight
 * and every sprite outside it (SpriteFx: the base, the week report, the homecoming, the merc card) read it here (D-1103 point 1205). */
export const weaponGlowOf = (m: Pick<Merc, 'battle' | 'improvised'>): Element | null => {
  const t = attackOf(m)?.mods.find(x => x.mod === 'to')?.type;
  return t ? elementOf(t) : null;
};
/** A foe type's sheet (foe-art.json; E-0388's type sheets): `img/units/foes/type/<slug>-<pose>.webp` and `<slug>.fx.json`; a type with no
 *  sheet of its own shows its stand-in's (D-1218, look.ts foeSheetSlug). */
export const foeSheet = (typeOrSlug: string, base = ''): SheetRef => {
  const slug = foeSlugOf(typeOrSlug), sheet = foeSheetSlug(slug);
  return { base: `${base}img/units/foes/type/${sheet}`, kind: 'foe', cm: FOES[sheet]?.cm ?? 185, material: FOE_MATERIAL[slug] ?? 'flesh' };
};
export const hasFoeSheet = (typeOrSlug: string): boolean => foeSheetSlug(foeSlugOf(typeOrSlug)) in FOES;
/** An archetype sheet and optional boss splash. Fallbacks use the normal archetype or the type sheet. */
const ARCH = FOE_ARCH as Record<string, { type: string; cm: number; scale?: number; drawnCm?: number; splash?: boolean }>;
export const foeArchKey = (type: string, arch: string): string => `${foeSlugOf(type)}--${foeSlugOf(arch)}`;
const ARCH_TYPES = new Set(Object.values(ARCH).map(a => a.type));
/** D-1218: the type whose archetype sheets a type wears: its own once any are cut, else its stand-in's (data/foes STAND_IN). */
const archType = (type: string): string => (ARCH_TYPES.has(type) ? type : STAND_IN[type] ?? type);
export const foeArchSheet = (type: string, arch: string | undefined, base = '', version: FoeVersion = 'normal'): SheetRef => {
  const normal = arch ? foeArchKey(archType(type), arch) : '';
  const ranked = version === 'normal' ? normal : `${normal}--${version}`;
  const key = ARCH[ranked] ? ranked : normal, a = ARCH[key];
  if (!a) return foeSheet(type, base);
  const sound = foeSound(key);
  return { base: `${base}img/units/foes/arch/${key}`, kind: 'foe', cm: a.cm, material: FOE_MATERIAL[foeSlugOf(type)] ?? 'flesh', ...(a.drawnCm ? { drawnCm: a.drawnCm } : {}), ...(sound ? { sound } : {}) };
};

export const foeBossImage = (type: string, arch: string | undefined, base = ''): string => {
  const sheet = foeArchSheet(type, arch, base, 'boss');
  const key = arch ? `${foeArchKey(archType(type), arch)}--boss` : '';
  return `${sheet.base}-${ARCH[key]?.splash ? 'splash' : 'idle'}.webp`;
};
