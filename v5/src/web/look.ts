// Display-only lookups for the GUI: emoji icons (v4's style, ui-ai.md "Icons"), image paths for the art that ships (public/img),
// and small formatting. No rule, number or game decision lives here (D-0201): anything a screen needs that the rules decide comes from the
// engine's state, choices() or its read helpers.

import type { Choice, Command, Foe, GameState, Merc } from '../engine/types';
import { BATTLE_GLYPH, FACTIONS, SKILL_GLYPH, TYPE_GLYPH, activeLessons, artKey, favourKey, goodGlyph, manpowerWarn } from '../engine/index';
import { STAND_IN } from '../engine/data';
import UNIT_ART from './unit-art.json';
import { installedLook, installedLookByBase, type ArtUnit } from '../unitart/shared';
export type { ArtUnit } from '../unitart/shared';
import FOE_ART_JSON from './foe-art.json';
import FOES_JSON from '../engine/data/foes.json';

/** X2: the skills' glyphs from the engine's one icon registry (data/icons.ts). */
export const SKILL_ICON: Record<string, string> = { ...SKILL_GLYPH, ...BATTLE_GLYPH };
export const TYPE_ICON: Record<string, string> = { Physical: '🗡️', Fire: '🔥', Frost: '❄️', Lightning: '⚡', Chaos: '🌀', Spirit: '💫' };
export const MOD_ICON: Record<string, string> = {
  Thorns: '🌵', Regenerating: '💚', Vampiric: '🦇', Ambush: '🕸️', Mirrored: '🪞', Ethereal: '👻', // R99: the T3 counter mods
  'Fire-touched': '🔥', 'Frost-touched': '❄️', 'Storm-touched': '⚡', 'Iron-skinned': '🛡️', 'Hex-skinned': '🔮', 'Radiant-skinned': '🌟',
};
/** D-1103 point 632 (one icon per good): a good's emoji is the engine's one registry's (goodGlyph), the text UI's and GoodIcon's fallback;
 *  the GUI draws the good's picture (GoodIcon) wherever it shows a good, this emoji only in plain-text tips. */
export const goodIcon = (g: string): string => goodGlyph(g) || '📦';
export const KIND_ICON: Record<string, string> = { recruit: '🧑', captive: '⛓️', relic: '🏺' };

/** A building's file slug: its name, lowercased, letters and digits only ("Hunter's Lodge" → hunterslodge). scripts/gen-building-sheets.mjs uses the same rule. */
export const buildingSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, '');
/** A building's tier panel (D-0317: one 2x2 sheet per building, split by scripts/gen-building-sheets.mjs). A building without
 * art yet fails to load, and BuildingArt shows the mock's patterned placeholder instead. */
/** A building drawn with another's art until its own is made (D-1136 stand-ins); none today: E-0471 drew the Tournament Grounds (point 1191 had it wear the Armory's). */
const IMG_FROM: Record<string, string> = {};
export const artName = (name: string): string => IMG_FROM[name] ?? name;
export const buildingImg = (name: string, tier: number): string => `img/buildings/${buildingSlug(IMG_FROM[name] ?? name)}-t${tier}.jpg`;

// ------------------------------------------------------------ unit art (D-0327: a fixed set, cut by scripts/cut-unit-sheets.py)

export type Pose = 'idle' | 'walk' | 'attack' | 'hurt' | 'celebrate' | 'work';
/** Stand-in for testing (the designer, 2026-11-13: "can you just use the sprites we have for all the characters so i can test? in
 * particular, i wanna see the animations working, the charcter working on the fields, etc."; D-0572): while only a few keys have the
 * D-0565 art, every merc and thrall wears one of them, by gender (men the first listed man's, women the first woman's). Turn off
 * (false) once the full set is cut. Looks only. */
export const ART_STANDIN = false;
const V2 = new Set<string>((UNIT_ART as { v2?: string[] }).v2 ?? []);
/** The E-0213 full set (D-0586 to D-0588; scripts/cut-unit-v3.py): each key's height and splash posture. Its frames are drawn to scale
 * (a 220 cm box on a 512 px canvas, the torso on x 320 of 640), so the GUI shows them at one scale (V3_K) and shifts them (frameClass). */
const V3 = ((UNIT_ART as { v3?: Record<string, { cm: number; posture?: string }> }).v3 ?? {});
const hasArt = (k: string): boolean => k in V3 || V2.has(k);
/** What the art lookups read of a unit: its art key's facts, and its own drawn set and height (D-1215, D-1211). */
const shownKey = (m: ArtUnit | undefined): string | null => {
  const k = m ? artKey(m) : null;
  if (!k || !ART_STANDIN || hasArt(k)) return k;
  const woman = k.split('/')[0]!.endsWith('-woman'), mine = (x: string): boolean => x.split('/')[0]!.endsWith(woman ? '-woman' : '-man');
  return Object.keys(V3).find(mine) ?? [...V2].find(mine) ?? k;
};
/** D-1215: where a unit's pictures live, without the pose: its own regenerated set ('img/gen/<run>/u'), else the shared sheet by the
 * engine's artKey (race, gender, top skill); null keeps the silhouette and initials. */
export const artBase = (m: ArtUnit | undefined): string | null => {
  if (m?.artSet) return m.artSet.base;
  const shared = installedLook(m);
  if (shared) return shared.base;
  const k = shownKey(m);
  return k ? `img/units/${k}` : null;
};
/** D-1103 point 1242: the unit its sprites are looked up on: a first draw is the splash and faces only (ArtSet.splashOnly), so until its
 *  own sprites are drawn the unit's frames, their scale and effects are the ones it showed without art of its own (the shared set). */
export const spriteUnit = <U extends ArtUnit>(m: U | undefined): U | undefined => {
  if (!m?.artSet?.splashOnly) return m;
  const { artSet: _own, ...rest } = m;
  return rest as U;
};
/** Where a unit's sprite frames live (artBase of its spriteUnit): its own drawn sheet, else the shared one. */
export const spriteBase = (m: ArtUnit | undefined): string | null => artBase(spriteUnit(m));
/** Whether a unit's art has the frames and four faces (its own set, or v2 / v3 shared art). */
const framed = (m: ArtUnit | undefined): boolean => { if (m?.artSet || installedLook(m)) return true; const k = shownKey(m); return !!k && hasArt(k); };
/** A merc's or thrall's picture for a pose: the splash and faces from artBase, a sprite frame from spriteBase; null keeps the silhouette and initials. */
export const mercImg = (m: ArtUnit | undefined, pose: Pose | 'face' | 'splash'): string | null => {
  const b = pose === 'splash' || pose.startsWith('face') ? artBase(m) : spriteBase(m);
  return b ? `${b}-${pose}.webp` : null;
};
/** D-1103 point 1599: a splash's onLoad: marks a full illustration (solid to the rim: the game's redraws and the bulk art since D-1273) with
 *  data-full, so the panels fill with it and the blended places fade its borders (styles.css); a cut-out, clear at its rim, shows as before. */
export const markFull = (e: { currentTarget: HTMLImageElement }): void => {
  const img = e.currentTarget, n = 8, c = document.createElement('canvas');
  c.width = c.height = n;
  let full = false;
  try {
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0, n, n);
    const a = g.getImageData(0, 0, n, n).data;
    full = Array.from({ length: n * n }, (_, i) => i).every(i => (i % n && i % n < n - 1 && i >= n && i < n * (n - 1)) || a[i * 4 + 3]! >= 250);
  } catch { /* no canvas: shown as a cut-out */ }
  img.toggleAttribute('data-full', full);
};
/** V3 frames stand at one scale: a 220 cm canvas shown as tall as an old 192 cm unit's sprite box × 417/501 (the old figure share), so a
 * merc's drawn height reads true next to the old art and the foes. */
export const V3_K = (417 * 220) / (192 * 501);
/** The class a frame image takes: 'v3' shifts a 640-wide v3 canvas so its torso (x 320) sits where the old canvases had it (x 170 of
 * 341); 'v3 wide' the same for the 1280-wide attack (styles.css). Empty for older art. */
export const frameClass = (src: string | null | undefined): string => {
  const m = src?.match(FRAME_FILE);
  return !m || (m[1] !== undefined && !(m[1] in V3) && installedLookByBase(`img/units/${m[1]}`)?.canvas !== 'v3') ? '' : m[2] === 'attack' ? 'v3 wide' : 'v3';
};
/** A shared sheet's frame (its key in group 1) or a regenerated set's (D-1215: 'img/gen/<run>/u-<frame>.webp', the v3 canvas; no group 1). */
const FRAME_FILE = /^img\/(?:units\/(.+)|gen\/[^/]+\/u)-(idle-b|idle|sad|talk|leisure|rest-b|rest|serious|hurt|celebrate|work-b|work|walk-b|walk|windup|attack)\.webp$/;
/** D-0565/D-0569 art (unit-art.json "v2", cut by scripts/cut-unit-v2.py) and the v3 set: the same file names as above, plus the second
 * frames, the wind-up, serious, leisure, rest and three more faces. The frames a pose plays, in order (D-0565 to D-0567): idle, walk, work and
 * rest loop their two frames; victory alternates with idle A; serious and leisure are held; the attack plays the wind-up, then holds
 * the blow; hurt is held (the stage already shows idle before it). */
export type Act = Pose | 'serious' | 'leisure' | 'rest' | 'windup' | 'blow' | 'spar';
export type Mood = 'neutral' | 'happy' | 'serious' | 'shocked';
const PLAYS: Record<Act, { f: string[]; ms: number; loop: boolean }> = {
  idle: { f: ['idle', 'idle-b'], ms: 520, loop: true }, walk: { f: ['walk', 'walk-b'], ms: 210, loop: true },
  work: { f: ['work', 'work-b'], ms: 420, loop: true }, rest: { f: ['rest', 'rest-b'], ms: 750, loop: true },
  celebrate: { f: ['idle', 'celebrate'], ms: 420, loop: true }, attack: { f: ['windup', 'attack'], ms: 140, loop: false },
  hurt: { f: ['hurt'], ms: 0, loop: false }, serious: { f: ['serious'], ms: 0, loop: false }, leisure: { f: ['leisure'], ms: 0, loop: false },
  // D-0592: the quest stage's beat holds each attack frame itself on the play clock (the wind-up, then the blow), so each is one held frame
  windup: { f: ['windup'], ms: 0, loop: false }, blow: { f: ['attack'], ms: 0, loop: false },
  spar: { f: ['windup', 'attack'], ms: 480, loop: true }, // D-1103 point 1104: a lesson's Trainer and trainee in the hold, the attack looping
};
/** The one-picture pose an act shows where a unit has no frames for it (older art, foes, silhouettes): the held poses stand idle, the
 * beat's wind-up stands idle and its blow is the attack (D-0592). */
export const stillPose = (a: Act): Pose => (a === 'serious' || a === 'leisure' || a === 'rest' || a === 'windup' ? 'idle' : a === 'blow' || a === 'spar' ? 'attack' : a);
/** A unit's frames for an act, with the frame time and whether it loops; null without v2 or v3 art (the screen keeps mercImg's one pose). */
export const mercPlay = (m: ArtUnit | undefined, act: Act): { src: string[]; ms: number; loop: boolean } | null => {
  const b = spriteBase(m);
  if (!b || !framed(spriteUnit(m))) return null;
  const p = PLAYS[act];
  return { src: p.f.map(f => `${b}-${f}.webp`), ms: p.ms, loop: p.loop };
};
/** Whether a unit shows v3 art (the battle sprite then stands at V3_K): a regenerated set is drawn on the v3 canvas too. */
export const isV3 = (m0: ArtUnit | undefined): boolean => { const m = spriteUnit(m0); if (m?.artSet) return true; const shared = installedLook(m); const k = shownKey(m); return !!shared || (!!k && k in V3); };
/** A unit's face for a moment (D-0565: neutral the base card; happy a quest success or level-up; serious a boss or lost Morale;
 * shocked a failed check or botched job). Art without the four faces shows its one face. */
export const mercFace = (m: ArtUnit | undefined, mood: Mood = 'neutral'): string | null => {
  const b = artBase(m);
  return b ? `${b}-face${mood !== 'neutral' && framed(m) ? '-' + mood : ''}.webp` : null;
};
/** The old six family sheets (D-0310) stand in for an enemy type without its own sheet (today Spirits; D-1110): each type's nearest
 * family (E-0387 build spec section 2); the people types Humanoid. */
const ART_FAMILY: Record<string, string> = {
  Skeletons: 'Undead', Ghosts: 'Undead', Vampires: 'Undead',
  Beasts: 'Beast', Insects: 'Beast', Dragons: 'Beast', Slimes: 'Beast', Plants: 'Beast',
  Constructs: 'Construct', Gargoyles: 'Construct', Eldritch: 'Eldritch', Spirits: 'Eldritch', Demons: 'Eldritch', Unknown: 'Unknown',
  Zombies: 'Undead', Golems: 'Construct', Devils: 'Eldritch', // D-1218's new types (Claude's); Celestials, Slavers and the faction types Humanoid
};
const artFamily = (type: string | undefined): string => (type ? ART_FAMILY[type] ?? 'Humanoid' : 'Unknown');
const FAMILY_ICON: Record<string, string> = { Humanoid: '🧑', Beast: '🐗', Undead: '💀', Construct: '⚙️', Eldritch: '👁️', Unknown: '❓' };
/** An enemy type's icon on the quest poster: its family's. */
export const foeIcon = (type: string | undefined): string => FAMILY_ICON[artFamily(type)]!;
/** An enemy type's family sheet (D-0310, D-0323): a boss wears the family's -boss sheet; no splash, celebrate or work cells, so those show
 * idle. 'face' is the 256px head crop of the idle cell (scripts/cut-foe-faces.py), for the quest posters. The fallback for an enemy type
 * without its own sheet (foeTypeImg). */
export const foeImg = (type: string | undefined, pose: Pose | 'face', boss = false): string =>
  `img/units/foes/${artFamily(type).toLowerCase()}${boss ? '-boss' : ''}-${pose === 'celebrate' || pose === 'work' ? 'idle' : pose}.webp`;

// ------------------------------------------------------------ enemy-type sheets (D-1103 points 168-169, E-0388; scripts/cut-foe-sheets.py)

/** The enemy types with their own sheet (foe-art.json: slug -> type and the figure's height). One sheet a type; a boss wears it bigger. */
const FOE_ART = FOE_ART_JSON as Record<string, { type: string; cm: number }>;
export const foeSlug = (type: string | undefined): string => (type ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const STAND_IN_SLUG: Record<string, string> = Object.fromEntries(Object.entries(STAND_IN).map(([t, x]) => [foeSlug(t), foeSlug(x)]));
/** D-1218: the type sheet a type (or its slug) shows: its own, else its stand-in's (data/foes STAND_IN) until its own is cut. */
export const foeSheetSlug = (type: string | undefined): string => { const k = foeSlug(type); return k in FOE_ART ? k : STAND_IN_SLUG[k] ?? k; };
export const hasFoeArt = (type: string | undefined): boolean => foeSheetSlug(type) in FOE_ART;
/** Abilities that work by an effect, not a big hit (heal, ward, rally, weaken, mark, the area spells): their user plays the cast pair. */
const CAST_ABILITIES = new Set(['heal', 'selfheal', 'ward', 'rally', 'inspire', 'empower', 'weaken', 'areaweak', 'mark', 'area', 'slowarea', 'areastun', 'areadot', 'puredot', 'slowpuredot']);
const ARCH_CLS = new Map((FOES_JSON as { archetypes: { name: string; cls: string }[] }).archetypes.map(a => [a.name, a.cls]));
/** Whether a foe plays the cast wind-up and cast for its action: a Magic or Spirit archetype, or an effect ability (E-0388). */
export const foeCasts = (f: Pick<Foe, 'arch' | 'ability'>): boolean =>
  (!!f.arch && ['Magic', 'Spirit'].includes(ARCH_CLS.get(f.arch) ?? '')) || (!!f.ability && CAST_ABILITIES.has(f.ability));
/** A type sheet's frame for an act (the sheet: idle, idle-b, windup, attack, hurt, corpse, cast-windup, cast). Idle loops its breath;
 * a foe without a walk frame enters in idle while the ground scrolls; the beat's wind-up and blow are the attack pair, or the cast pair
 * for a caster; a downed foe lies as its corpse; a held pose stands idle. */
export const foePlay = (type: string | undefined, act: Act, cast = false, down = false): { src: string[]; ms: number; loop: boolean } | null => {
  const k = foeSheetSlug(type);
  if (!(k in FOE_ART)) return null;
  const f = (...n: string[]): string[] => n.map(x => `img/units/foes/type/${k}-${x}.webp`);
  if (down) return { src: f('corpse'), ms: 0, loop: false };
  if (act === 'windup') return { src: f(cast ? 'cast-windup' : 'windup'), ms: 0, loop: false };
  if (act === 'blow') return { src: f(cast ? 'cast' : 'attack'), ms: 0, loop: false };
  if (act === 'attack') return { src: f(cast ? 'cast-windup' : 'windup', cast ? 'cast' : 'attack'), ms: 140, loop: false };
  if (act === 'hurt') return { src: f('hurt'), ms: 0, loop: false };
  return { src: f('idle', 'idle-b'), ms: 520, loop: true };
};
/** Every frame of a type's sheet (preloading, and the stage keeps them all mounted). */
export const foeFrames = (type: string | undefined): string[] => {
  const k = foeSheetSlug(type);
  return k in FOE_ART ? ['idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'cast-windup', 'cast'].map(x => `img/units/foes/type/${k}-${x}.webp`) : [];
};
/** A type's still picture (the quest card, the bars' headroom): its own sheet, else the family's (foeImg). */
export const foeTypeImg = (type: string | undefined, pose: 'idle' | 'face', boss = false): string =>
  hasFoeArt(type) ? `img/units/foes/type/${foeSheetSlug(type)}-${pose}.webp` : foeImg(type, pose, boss);

/** Heights in cm, top of head (E-0041 prompt.mjs HEIGHTS): the GUI scales sprites and splashes by them. Looks only. */
const HEIGHTS: Record<string, [number, number]> = {
  human: [178, 166], elf: [186, 176], wolfkin: [192, 178], catkin: [168, 156], dragonkin: [205, 188], orc: [200, 184],
};
export const BATTLE_CM = 192; // the stage's sprite height (--sh) is a unit this tall
/** The height a unit's sprites are drawn at: its own set's (D-1215), else the shared v3 sheet's, else its race's usual height. */
export const sheetCm = (m0: ArtUnit | undefined): number => {
  const m = spriteUnit(m0);
  if (m?.artSet) return m.artSet.drawnCm;
  const shared = installedLook(m);
  if (shared) return shared.drawnCm ?? shared.cm;
  const k = shownKey(m);
  if (k && V3[k]) return V3[k]!.cm;
  const [race, gender] = (m && artKey(m)?.split('/')[0]?.split('-')) ?? [];
  return HEIGHTS[race ?? '']?.[gender === 'woman' ? 1 : 0] ?? BATTLE_CM;
};
/** The height a unit is shown at: its own (D-1211; an edit rescales at once, no redraw), else the height its art is drawn at. */
export const shownCm = (m: ArtUnit | undefined): number => m?.heightCm ?? installedLook(spriteUnit(m))?.cm ?? sheetCm(m);
/** A skill's transparent icon (public/img/skills, E-0212; spaces as hyphens); the SkillIcon component falls back to the emoji. */
export const skillImg = (skill: string): string => `img/skills/${skill.toLowerCase().replace(/ /g, '-')}.png`;
/** A relic Type's transparent icon (public/img/relics, E-0214, D-0589); no Type or an unknown one: the plain relic. TypeIcon falls back to the emoji. */
/** relics.md section 10 (D-1136): the nine Types' pictures. Furniture, Literature and Artwork keep E-0214's; the other six are E-0416's. */
const TYPE_IMG: Record<string, string> = { Furniture: 'furniture', Clothing: 'wearable', Metalwork: 'metalwork', Baubles: 'baubles', Literature: 'literature', Artwork: 'decor' }; // D-1178: the six Types
export const typeImg = (type?: string): string => `img/relics/${type && TYPE_IMG[type] ? TYPE_IMG[type] : 'relic'}.png`;
/** D-1103 point 727: the 34 subtypes drawn (public/img/relics/sub, E-0417), by file name: the subtype lowercase, spaces as hyphens. */
const SUB_IMG = new Set(['melee-weapon', 'ranged-weapon', 'firearm', 'armour', 'restraints', 'tool', 'tableware', 'contraption',
  'cape', 'hat', 'boots', 'gloves', 'clothes', 'accessory', 'chair', 'table', 'storage', 'bed', 'lighting',
  'valuables', 'curio', 'ingredient', 'potion', 'material', 'scroll', 'map', 'book', 'journal', 'recipes',
  'painting', 'statue', 'tapestry', 'instruments', 'trophy']);
const subSlug = (subtype: string): string => subtype.toLowerCase().replace(/ /g, '-');
/** A relic's picture by its subtype (E-0417); a subtype with no file (or none) falls back to its Type's (typeImg). */
export const subtypeImg = (subtype?: string, type?: string): string =>
  subtype && SUB_IMG.has(subSlug(subtype)) ? `img/relics/sub/${subSlug(subtype)}.png` : typeImg(type);
/** D-0556: a combat class's glyph (data/icons.ts) and its picture (its skill icon, E-0212). */
export const classIcon = (cls: string): string => BATTLE_GLYPH[cls] ?? '⚔';
export const CLASS_IMG: Record<string, string> = Object.fromEntries(['Melee', 'Ranged', 'Magic', 'Spirit'].map(c => [c, skillImg(c)]));
/** Classes whose attack flies to its target (the GUI draws a bolt from attacker to target); Melee strikes in place. Looks only. */
export const RANGED_CLASSES = new Set(['Ranged', 'Magic', 'Spirit']);
/** The bolt's colour: its damage type (a conversion mod included); the Spirit type its own gold. */
export const boltTone = (cls: string, type: string | null): string => (!type || cls === 'Spirit' || type === 'Spirit' ? 'holy' : type.toLowerCase()); // the Spirit type's bolt: the holy gold

export const PROPS: Record<string, string> = { chest: 'img/prop-chest.webp', open: 'img/prop-chest-open.webp', trap: 'img/prop-trap.webp', stone: 'img/prop-stone.webp' };
/** Which prop stands in for a check (ui-ai.md Open details "Check props": one prop sheet later; the mock's three now). Looks only. */
export const checkProp = (skill: string): 'chest' | 'trap' | 'stone' =>
  ['Roguery', 'Crafting', 'Smithing', 'Negotiation'].includes(skill) ? 'chest' : ['Athletics', 'Survival', 'Nature', 'Mining', 'Animal Handling'].includes(skill) ? 'trap' : 'stone';

export const initials = (name: string): string => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('') || '?';
export const r1 = (x: number): string => String(Math.round(x * 10) / 10);
export const pct = (x: number): string => `${Math.round(x * 100)}%`;
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const tokenLabel = (t: string): string => t === 'noHeal' ? 'no heal' : t; // fight tokens as words (sim.ts token kinds)

// ------------------------------------------------------------ choices: the GUI's only way to act (D-0201)

/** The listed choice whose command matches: the GUI never builds a command the engine did not offer. */
export function findChoice(cs: Choice[], t: Command['t'], match: (cmd: Record<string, unknown>) => boolean = () => true): Choice | undefined {
  return cs.find(c => c.cmd.t === t && match(c.cmd as unknown as Record<string, unknown>));
}
export const byId = (cs: Choice[], id: string): Choice | undefined => cs.find(c => c.id === id);
/** A squad's unit by id: a merc or a thrall (D-1103 point 1124: thralls quest too; point 1247: every quest screen finds them). */
export const squadUnit = (s: GameState, id: string | undefined): Merc | undefined => (id ? s.roster.mercs.find(m => m.id === id) ?? s.roster.thralls.find(m => m.id === id) : undefined);
/** The designer, 2026-11-20 ("there should be a warning if you try to hire above your manpower limit"): the words a Hire press asks
 *  about first (the engine's manpowerWarn), '' when the hire fits or `c` is not a listed hire. D-0839: the hire is never blocked. */
export const hireWarning = (s: GameState, c: Choice | undefined): string => (c?.cmd.t === 'hire' ? manpowerWarn(s, 'merc') : '');

export const allUnits = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.thralls];
export const unitById = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.thralls, ...s.roster.met].find(m => m.id === id);

// ------------------------------------------------------------ production tiles (D-0549, D-0560; E-0196, E-0197, E-0205, E-0379, E-0415)

/** Every tiled building's pictures (its goods, plus 'empty' and, a building that halts its food in winter, 'winter'). */
const TILE_ART: Record<string, string[]> = {
  Farm: ['vegetables', 'flax', 'grain', 'fruit', 'flowers', 'smokeleaf', 'mandrake', 'empty', 'winter'], // the T4 goods' tiles (mandrake to fine armaments): E-0541
  Pasture: ['milk', 'meat', 'wool', 'honey', 'fertilizer', 'beasts', 'eggs', 'bones', 'silk', 'empty', 'winter'],
  "Hunter's Lodge": ['herbs', 'hides', 'fish', 'mushrooms', 'beasts', 'empty', 'winter'],
  'Work Yard': ['wood', 'water', 'sand', 'clay', 'bricks', 'hardwood', 'empty'],
  Mine: ['coal', 'stone', 'ore', 'gems', 'salt', 'empty'],
  Workshop: ['woodenware', 'rope', 'planks', 'games', 'parchment', 'practice weapons', 'clay', 'salt', 'furniture', 'cushions', 'luxury furniture', 'empty'],
  Tailor: ['linen', 'leather', 'basic clothes', 'boots', 'bandages', 'cloak', 'buckles', 'fine clothes', 'fine boots', 'gloves', 'rags', 'hats', 'rugs', 'winterwear', 'velvet', 'empty'],
  Smithy: ['iron', 'steel', 'iron tools', 'steel tools', 'glassware', 'cages', 'jewelry', 'armaments', 'fine armaments', 'armour', 'machinery', 'chains', 'empty'], // chains and elixir: E-0597,
  'Alchemy Lab': ['oil', 'soap', 'salve', 'moonshine', 'potion', 'dye', 'ink', 'medicines', 'liqueur', 'fragrance', 'lye', 'lotions', 'acid', 'growth serum', 'elixir', 'empty'],
  Apothecary: ['bandages', 'salve', 'potion', 'medicines', 'tea', 'pipeweed', 'sweet resin', 'opium', 'lotions', 'empty'], // D-1070: its pictures are the ones drawn where these goods were made (TILE_FROM)
  Kitchen: ['gruel', 'juice', 'bread', 'cheese', 'meal', 'tea', 'beer', 'wine', 'feast', 'sweets', 'roast', 'soup', 'sugar', 'jerky', 'preserved food', 'empty'],
  Shrine: ['honey', 'charms', 'spirit essence', 'candles', 'incense', 'holy water', 'empty'],
  'Mage Tower': ['mana', 'runestones', 'magic scrolls', 'lightning essence', 'frost essence', 'fire essence', 'dark essence', 'empty'], // D-0574; D-1103 point 583: strong fertilizer removed; point 1133: the Laboratory renamed; mana and runestones drawn in E-0466
};
/** A tile's top view of the plot (or station), spaces as hyphens; null for a picture not drawn (the GUI draws the good's icon on its ground). */
/** D-1070: a building drawn with another's pictures, by good (the Apothecary's goods were made in the Tailor, the Alchemy Lab and the Kitchen). */
/** D-1136: the new workshops (Brewery, Scriptorium, Atelier) are drawn with the pictures of the goods they took over, until their own art. */
const TILE_FROM: Record<string, Record<string, string>> = {
  Apothecary: { bandages: 'Tailor', salve: 'Alchemy Lab', potion: 'Alchemy Lab', medicines: 'Alchemy Lab', tea: 'Kitchen', lotions: 'Alchemy Lab', empty: 'Alchemy Lab' }, // lotions: point 977's move kept its picture
  "Hunter's Lodge": { beasts: 'Pasture' }, Shrine: { honey: 'Pasture' }, // E-0415: a good that moved keeps the picture drawn where it was made
  Brewery: { juice: 'Kitchen', beer: 'Kitchen', wine: 'Kitchen', moonshine: 'Alchemy Lab', liqueur: 'Alchemy Lab', empty: 'Kitchen' },
  Scriptorium: { parchment: 'Workshop', ink: 'Alchemy Lab', empty: 'Workshop' },
  Atelier: { games: 'Workshop', pottery: 'Workshop', rugs: 'Tailor', jewelry: 'Smithy', empty: 'Workshop' }, // D-1103 point 1134: pottery from the Workshop
  Workshop: { glassware: 'Smithy' }, 'Alchemy Lab': { bombs: 'Workshop' }, // D-1103 point 1132: glassware and bombs left the Laboratory, drawn where they were first made
};
// E-0415: the goods the new workshops brought are drawn on their own files
TILE_ART.Brewery = [...Object.keys(TILE_FROM.Brewery!), 'grog', 'mead', 'mulled wine'];
TILE_ART.Scriptorium = [...Object.keys(TILE_FROM.Scriptorium!), 'books', 'tomes']; // tomes: E-0466
TILE_ART.Atelier = [...Object.keys(TILE_FROM.Atelier!), 'art', 'figurines', 'fine art']; // D-1103 point 1128: instruments removed
TILE_ART.Workshop!.push('glassware'); TILE_ART['Alchemy Lab']!.push('bombs');
/** D-1136 (D-1103 points 544, 560, 574): a renamed good keeps its old picture file until it is redrawn. */
const OLD_FILE: Record<string, string> = { ore: 'iron ore', moonshine: 'spirits', buckles: 'belts and clasps' };
/** E-0463 (the designer, 2026-12-06: "pls add images for the embassy tiles"): an Embassy tile's key is the favour of the faction it lobbies;
 *  its picture is the envoy's table in that faction's colours, `embassy-<faction id>.jpg`. */
TILE_ART.Embassy = [...FACTIONS.map(f => favourKey(f)), 'empty'];
for (const f of FACTIONS) OLD_FILE[favourKey(f)] = f.id;
/** D-1103 point 1261: the faction whose favour a good is (an Embassy tile's good), for its colour scheme; none for any other good. */
const FAVOUR_OF = new Map(FACTIONS.map(f => [favourKey(f), f]));
export const factionOfGood = (good: string) => FAVOUR_OF.get(good);
/** E-0441 (the designer, 2026-12-04: "for tiles that have multiple recipes, pls make each recipe image different"): every recipe key of a good
 *  with several recipes in its building (tiles.ts tileKey, "milk/grain") has its own picture, `<building>-<good>--<inputs>.jpg`. */
const RECIPE_ART: Record<string, string[]> = {
  Pasture: ['milk/vegetables', 'milk/grain', 'meat/vegetables', 'meat/grain', 'wool/vegetables', 'wool/grain', 'bones/vegetables', 'bones/grain'],
  Tailor: ['basic clothes/linen', 'basic clothes/wool', 'hats/grain', 'hats/wool', 'cloak/wool+oil', 'cloak/velvet'],
  Smithy: ['iron/ore+wood', 'iron/ore+coal'],
  'Alchemy Lab': ['oil/fish', 'oil/flax', 'dye/flowers+lye', 'dye/mushrooms+lye', 'acid/flowers+moonshine', 'acid/mushrooms+moonshine'],
  Atelier: ['figurines/stone+dye', 'figurines/bones+dye'],
  Kitchen: ['gruel/grain+water', 'gruel/vegetables+water', 'soup/fish+water', 'soup/mushrooms+water', 'meal/vegetables+eggs+fish', 'meal/vegetables+mushrooms+fish',
    'meal/vegetables+eggs+mushrooms', 'meal/eggs+fish+mushrooms', 'preserved food/fish+salt+pottery', 'preserved food/vegetables+salt+pottery',
    'feast/meal+soup+jerky', 'feast/meal+soup+preserved food'],
  Brewery: ['moonshine/grog+coal', 'moonshine/mead+coal'],
  Scriptorium: ['parchment/hides', 'parchment/flax'],
};
/** A recipe key's file name: "meal/vegetables+eggs+fish" → "meal--vegetables-eggs-fish" (E-0441 cut.py writes the same). */
export const recipeFile = (key: string): string => key.replace('/', '--').replace(/[+ ]/g, '-');
/** A tile's top view by its tile key: a recipe key's own picture (E-0441), else its good's; null where none is drawn. */
export const tileImg = (building: string, key: string): string | null => {
  if (key.includes('/')) return RECIPE_ART[building]?.includes(key) ? `img/tiles/${buildingSlug(building)}-${recipeFile(key)}.jpg` : tileImg(building, key.slice(0, key.indexOf('/')));
  return TILE_ART[building]?.includes(key) ? `img/tiles/${buildingSlug(TILE_FROM[building]?.[key] ?? building)}-${(OLD_FILE[key] ?? key).replace(/ /g, '-')}.jpg` : null;
};

// ------------------------------------------------------------ goods icons (D-0551 designer note: one transparent icon a good, a ground added where needed)

/** A good's transparent icon (public/img/goods, spaces as hyphens); the GoodIcon component falls back to the emoji when it is missing. */
export const goodImg = (good: string): string => `img/goods/${(OLD_FILE[good] ?? good).replace(/ /g, '-')}.png`;
/** A good's ground colour where its icon needs a backing (a tile's chip, a tile with no top view): a light hue from its name. Looks only. */
export function goodBg(good: string): string {
  const f = factionOfGood(good);
  if (f) return f.colors.light; // D-1103 point 1261: a faction's favour (the Embassy's tiles) on its own ground
  let h = 0;
  for (const ch of good) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 42% 84%)`;
}

/** D-1103 point 1472 (the designer: "mercs/captives/thralls going on training ground / training pit should follow how they go on quests,
 *  ie greyed out in their original workplaces"): each unit in a lesson that runs this week (trainee or Trainer), with its building: its
 *  seat greys with a 🎯 badge, as a squad merc's does. */
export const trainingAt = (s: GameState): Map<string, string> =>
  new Map(activeLessons(s).flatMap(({ lesson: l }) => [[l.student, l.building], [l.trainer, l.building]] as [string, string][]));

