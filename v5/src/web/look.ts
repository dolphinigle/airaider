// Display-only lookups for the GUI: emoji icons (v4's style, ui-ai.md "Icons"), image paths for the art that ships (docs/img → public/img),
// and small formatting. No rule, number or game decision lives here (D-0201): anything a screen needs that the rules decide comes from the
// engine's state, choices() or its read helpers.

import type { Choice, Command, GameState, Merc } from '../engine/types';

export const SKILL_ICON: Record<string, string> = {
  'Two-handed': '🪓', Polearm: '🔱', 'Weapon and Shield': '🛡️', 'Dual Wield': '⚔️', 'Single Weapon': '🗡️', Unarmed: '👊', Shooting: '🏹', Throwing: '🎯',
  'Fire Magic': '🔥', 'Frost Magic': '❄️', 'Lightning Magic': '⚡', 'Holy Magic': '✨', 'Dark Magic': '🌑', 'Animal Companion': '🐺',
  Nature: '🌿', Athletics: '🏃', Mining: '⛏️', Cooking: '🍳', Crafting: '🔨', Tailoring: '🧵', Survival: '🧭', Performance: '🎻', Negotiation: '🤝',
  Leadership: '📯', Intimidation: '😠', Lore: '📜', Smithing: '⚒️', Roguery: '🗝️', 'Animal Handling': '🐾', Doctor: '⚕️', Alchemy: '⚗️',
};
export const TYPE_ICON: Record<string, string> = { Physical: '🗡️', Fire: '🔥', Frost: '❄️', Lightning: '⚡', Chaos: '🌀' };
export const FAMILY_ICON: Record<string, string> = { Humanoid: '🧑', Beast: '🐗', Undead: '💀', Construct: '⚙️', Eldritch: '👁️', Unknown: '❓' };
export const MOD_ICON: Record<string, string> = { Swarm: '🐜', 'Single target': '🎯', Evasive: '💨', Thorns: '🌵', Regenerating: '💚', Boss: '👑' };
const GOOD_ICON: Record<string, string> = {
  vegetables: '🥕', grain: '🌾', flax: '🌱', fruit: '🍎', flowers: '🌸', milk: '🥛', wool: '🐑', honey: '🍯', meat: '🍖', hides: '🟫', herbs: '🌿', fish: '🐟',
  wood: '🪵', water: '💧', sand: '⏳', 'iron ore': '🪨', gems: '💎', coal: '⚫', stone: '🪨', planks: '🪵', rope: '🪢', parchment: '📜', salt: '🧂', clay: '🟤',
  pottery: '🏺', linen: '🧻', leather: '🟫', iron: '⛓️', steel: '🔩', jewelry: '💍', oil: '🫒', soap: '🧼', spirits: '🥃', potion: '🧪', medicines: '💊',
  meal: '🍲', feast: '🍗', bread: '🍞', cheese: '🧀', sweets: '🍬', bandages: '🩹', ink: '🖋️', games: '🎲', boots: '🥾', cloak: '🧥',
};
export const goodIcon = (g: string): string => GOOD_ICON[g] ?? '📦';
export const KIND_ICON: Record<string, string> = { recruit: '🧑', captive: '⛓️', relic: '🏺', material: '🪨' };

/** A building's file slug: its name, lowercased, letters and digits only ("Hunter's Lodge" → hunterslodge). scripts/gen-building-sheets.mjs uses the same rule. */
export const buildingSlug = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]/g, '');
/** A building's tier panel (D-0317: one 2x2 sheet per building, split by scripts/gen-building-sheets.mjs). A building without
 * art yet fails to load, and BuildingArt shows the mock's patterned placeholder instead. */
export const buildingImg = (name: string, tier: number): string => `img/buildings/${buildingSlug(name)}-t${tier}.jpg`;

/** Foe sheets that ship: per family a normal and a boss sheet (D-0310, D-0323; keys `Family` and `Family boss`); only the undead
 * normal sheet exists yet. A boss with no boss sheet wears its family's normal one; a family with none shows a silhouette. */
const FOE_ART: Record<string, string> = { Undead: 'undead' };
export type Pose = 'idle' | 'walk' | 'attack' | 'hurt' | 'celebrate' | 'work';
export const foeImg = (family: string, pose: Pose, boss = false): string | null => {
  const k = (boss ? FOE_ART[`${family} boss`] : undefined) ?? FOE_ART[family];
  if (!k) return null;
  return `img/${k}-${pose === 'attack' || pose === 'hurt' ? pose : 'idle'}.webp`;
};
/** A character's sheet once it has one (D-0316: Luna mode, on hire or keep; the save keeps only the key). Until then: initials. */
export const mercImg = (m: Pick<Merc, 'image'> | undefined, pose: Pose | 'face' | 'splash'): string | null => (m?.image ? `img/chars/${m.image}-${pose}.webp` : null);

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

export const allUnits = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.captives];
export const unitById = (s: GameState, id: string): Merc | undefined => [...s.roster.mercs, ...s.roster.captives, ...s.roster.met].find(m => m.id === id);
