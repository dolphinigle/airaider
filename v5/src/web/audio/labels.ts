// What each room, curio and unit sounds like (E-0616's system, D-1103 points 1986, 1990): words from closed lists that an AI gave once
// (E-0617 label.mjs writes places.json and units.json; never hand-edit them). Code only maps a word to its sounds. A unit redrawn in play
// brings its own words with its sprites (ArtSet.sound). A missing word falls back to the drawn weapon's shape or the kind's material.
import type { UnitSound } from '../../engine/types';
import PLACES_JSON from './places.json';
import UNITS_JSON from './units.json';

export const GROUNDS = ['dirt', 'grass', 'gravel', 'sand', 'stone', 'wood', 'metal', 'cloth', 'mud', 'water', 'snow'] as const;
export type Ground = (typeof GROUNDS)[number];
const PLACES = PLACES_JSON as unknown as Record<string, { rooms: Record<string, Ground>; curios: Record<string, [thing: string, acts: Record<string, string>]> }>;
const UNITS = UNITS_JSON as unknown as { foes: Record<string, [string, string, string]>; mercs: Record<string, [string, string]> };

export const groundOf = (dir: string, room: string): Ground | undefined => PLACES[dir]?.rooms[room];
/** What a curio is (wood, metal, man...) and the action a skill does to it (pick, pry, read...). */
export const curioSound = (dir: string, curio: string, skill: string): { thing?: string; act?: string } => {
  const c = PLACES[dir]?.curios[curio];
  return c ? { thing: c[0], ...(c[1][skill] ? { act: c[1][skill] } : {}) } : {};
};
/** An enemy's by its sheet's key ('bandits--alchemist--boss'), a shared merc or thrall sheet's by its base. */
export const foeSound = (key: string): UnitSound | undefined => { const u = UNITS.foes[key]; return u && { weapon: u[0], body: u[1], voice: u[2] }; };
export const lookSound = (base: string): UnitSound | undefined => { const u = UNITS.mercs[base.replace(/^.*img\/units\//, '')]; return u && { weapon: u[0], body: u[1] }; };

const SHAPE: Record<string, string> = { blade: 'blade', haft: 'blunt', point: 'spear', flexible: 'whip', launcher: 'bow', thrown: 'throw', shield: 'slam', unarmed: 'fists', natural: 'claws', companion: 'bite', focus: 'blunt' };
const FAR = new Set(['bow', 'crossbow', 'gun', 'throw', 'flask', 'net']);
/** The weapon a blow sounds like: the unit's word, unless this attack is plainly another (a bowman's kick, a mage's staff blow). */
export const weaponOf = (s: UnitSound | undefined, shape: string, contact: boolean): string => {
  const w = s?.weapon;
  if (!w || w === 'spell' || (contact ? FAR.has(w) : !FAR.has(w) && w !== 'song' && w !== 'machine')) return SHAPE[shape] ?? 'fists';
  return w;
};
/** What a hit unit is made of; without a word, its kind's material. */
export const bodyOf = (s: UnitSound | undefined, material: string): string => s?.body ?? material;
/** Bigger is lower: a unit's pitch by its height. */
export const lowBy = (cm: number): number => Math.max(0.72, Math.min(1.25, (180 / Math.max(1, cm)) ** 0.6));
