// Merc traits (mercs.md Traits, D-0145 → D-0149): background, body, marks, personality. Race is its stat shift only, gender flavor.
// A trait's star is its rarity (D-0148). Fight effects: `build` is applied once when the merc is made (max HP, Debuff resistance);
// `hooks` the engine reads through unitHooks (hooks.ts). Sizes are mercs.md's working numbers.

import type { Stat } from '../types';
import type { UnitHooks } from './hooks';

export type TraitKind = 'background' | 'body' | 'mark' | 'personality';
export interface TraitDef {
  name: string;
  kind: TraitKind;
  star: number;
  emoji: string;
  text: string;
  skills?: string[];                      // background: skills that count ×1.5 in the skill deal
  axis?: string;                          // body: the axis (one end at most)
  pair?: string;                          // personality: the pair (never both ends)
  build?: { maxHpInc?: number; debuff?: number };
  hooks?: UnitHooks;
}

const T: TraitDef[] = [];
const bg = (name: string, star: number, skills: string[]) => T.push({ name, kind: 'background', star, emoji: '📜', text: `background: ${skills.join(', ')}`, skills });
// Backgrounds (2★–4★; 5★ none yet)
bg('Soldier', 2, ['Polearm', 'Weapon and Shield', 'Defender', 'Warfare']);
bg('Farmer', 2, ['Polearm', 'Animal Companion', 'Athletics', 'Cooking']);
bg('Hunter', 2, ['Shooting', 'Animal Companion', 'Survival', 'Perception']);
bg('Thief', 2, ['Dual Wield', 'Stealth', 'Thievery', 'Streetwise']);
bg('Sailor', 2, ['Single Weapon', 'Carousing', 'Athletics']);
bg('Laborer', 2, ['Two-handed', 'Survivor', 'Athletics']);
bg('Thug', 2, ['Unarmed', 'Dirty Fighting', 'Intimidation']);
bg('Bandit', 2, ['Throwing', 'Dirty Fighting', 'Intimidation', 'Survival']);
bg('Merchant', 2, ['Persuasion', 'Streetwise']);
bg('Entertainer', 2, ['Performance', 'Throwing', 'Persuasion']);
bg('Cook', 2, ['Carousing', 'Cooking']);
bg('Mercenary', 3, ['Two-handed', 'Executioner', 'Carousing']);
bg('Monk', 3, ['Unarmed', 'Concentration', 'Survivor']);
bg('Priest', 3, ['Holy', 'Doctor', 'Lore']);
bg('Apprentice', 3, ['Fire', 'Frost', 'Lightning', 'Concentration']);
bg('Smith', 3, ['Two-handed', 'Smithing']);
bg('Doctor', 3, ['Doctor', 'Alchemy', 'Lore']);
bg('Scholar', 3, ['Concentration', 'Alchemy', 'Lore']);
bg('Engineer', 3, ['Shooting', 'Engineering']);
bg('Officer', 3, ['Warfare', 'Leadership', 'Single Weapon']);
bg('Knight', 4, ['Weapon and Shield', 'Defender', 'Leadership']);
bg('Noble', 4, ['Single Weapon', 'Leadership', 'Persuasion']);
bg('Assassin', 4, ['Stealth', 'Executioner', 'Alchemy']);
bg('Witch', 4, ['Dark', 'Alchemy']);
bg('Wizard', 4, ['Fire', 'Frost', 'Lightning', 'Concentration', 'Lore']);

// Body: four axes, at most one end each
const body = (name: string, star: number, axis: string, emoji: string, text: string, o: Partial<TraitDef>) => T.push({ name, kind: 'body', star, axis, emoji, text, ...o });
body('Strong', 3, 'damage', '💪', '10% increased damage', { hooks: { incDamage: 0.1 } });
body('Weak', 1, 'damage', '🦴', '10% reduced damage', { hooks: { incDamage: -0.1 } });
body('Tough', 3, 'hp', '🪨', '10% increased max HP', { build: { maxHpInc: 0.1 } });
body('Frail', 1, 'hp', '🍂', '10% reduced max HP', { build: { maxHpInc: -0.1 } });
body('Tall', 2, 'height', '🦒', '10% increased damage, −1 speed coin', { hooks: { incDamage: 0.1, speedCoins: -1 } });
body('Short', 2, 'height', '🐁', '+1 speed coin, 10% reduced damage', { hooks: { incDamage: -0.1, speedCoins: 1 } });
body('Fat', 2, 'build', '🍖', '15% increased healing received, −1 speed coin', { hooks: { incHealReceived: 0.15, speedCoins: -1 } });
body('Skinny', 2, 'build', '🥢', '+1 speed coin, 15% reduced healing received', { hooks: { incHealReceived: -0.15, speedCoins: 1 } });
/** The stat that leans each body end ×1.5 (mercs.md: top stat → body end). */
export const BODY_LEAN: Partial<Record<Stat, string>> = { STR: 'Strong', CON: 'Tough', DEX: 'Skinny' };

// Marks (40%, one at most)
T.push({ name: 'Sharp-eyed', kind: 'mark', star: 3, emoji: '🦅', text: '5% crit chance', hooks: { crit: 0.05 } });
T.push({ name: 'Scarred', kind: 'mark', star: 1, emoji: '🩹', text: 'no effect' });

// Personality (all 2★): ten opposite pairs
const pers = (pair: string, name: string, emoji: string, text: string, o: Partial<TraitDef> = {}) => T.push({ name, kind: 'personality', star: 2, pair, emoji, text, ...o });
pers('brave', 'Brave', '🦁', '10% increased damage, 15% reduced healing received', { hooks: { incDamage: 0.1, incHealReceived: -0.15 } });
pers('brave', 'Craven', '🐔', '15% increased healing received, 10% reduced damage', { hooks: { incDamage: -0.1, incHealReceived: 0.15 } });
pers('calm', 'Calm', '🧘', '20% increased damage at full HP, 10% reduced below half HP', { hooks: { incDamageFullHp: 0.2, incDamageBelowHalf: -0.1 } });
pers('calm', 'Wrathful', '😡', 'up to 30% increased damage the more HP lost, 10% reduced at full HP', { hooks: { incDamageByHpLost: 0.3, incDamageFullHp: -0.1 } });
pers('humble', 'Humble', '🙏', '15% increased healing and shields given, 15% reduced received', { hooks: { incHealGiven: 0.15, incShieldGiven: 0.15, incHealReceived: -0.15, incShieldReceived: -0.15 } });
pers('humble', 'Proud', '👑', '15% increased healing and shields received, 15% reduced given', { hooks: { incHealGiven: -0.15, incShieldGiven: -0.15, incHealReceived: 0.15, incShieldReceived: 0.15 } });
pers('patient', 'Patient', '⏳', '+1 speed coin from round 3 on, −3 speed coins in round 1', { hooks: { speedCoinsFromRound3: 1, speedCoinsRound1: -3 } });
pers('patient', 'Reckless', '💥', '+3 speed coins in round 1, −1 speed coin from round 3 on', { hooks: { speedCoinsFromRound3: -1, speedCoinsRound1: 3 } });
pers('gregarious', 'Gregarious', '🍻', '25% more stress removed at the Tavern, 25% less when resting', { hooks: { tavernMore: 0.25, restMore: -0.25 } });
pers('gregarious', 'Quiet', '🤫', '25% more stress removed when resting, 25% less at the Tavern', { hooks: { tavernMore: -0.25, restMore: 0.25 } });
pers('kind', 'Kind', '🤲', '15% increased healing and shields, 10% reduced damage', { hooks: { incHealGiven: 0.15, incShieldGiven: 0.15, incDamage: -0.1 } });
pers('kind', 'Cruel', '😈', '10% increased damage, 15% reduced healing and shields', { hooks: { incHealGiven: -0.15, incShieldGiven: -0.15, incDamage: 0.1 } });
pers('temperate', 'Temperate', '🍵', '10% less stress taken, 10% reduced quest gold', { hooks: { stressTakenMore: -0.1, questGoldInc: -0.1 } });
pers('temperate', 'Greedy', '💰', '10% increased quest gold, 10% more stress taken', { hooks: { stressTakenMore: 0.1, questGoldInc: 0.1 } });
pers('stubborn', 'Stubborn', '🐂', '+15% debuff resistance, −1 speed coin', { build: { debuff: 0.15 }, hooks: { speedCoins: -1 } });
pers('stubborn', 'Fickle', '🍃', '+1 speed coin, −15% debuff resistance', { build: { debuff: -0.15 }, hooks: { speedCoins: 1 } });
pers('chaste', 'Chaste', '🕊', '10% increased XP, 3% reduced crit chance', { hooks: { crit: -0.03, xpInc: 0.1 } });
pers('chaste', 'Lustful', '💋', '5% crit chance, 10% reduced XP', { hooks: { crit: 0.05, xpInc: -0.1 } });
pers('zealous', 'Zealous', '✝', 'a shield worth 10% of max HP at fight start, 3% reduced crit chance', { hooks: { startShieldShare: 0.1, crit: -0.03 } });
pers('zealous', 'Cynical', '🤨', '+1 Dodge at fight start, 10% reduced healing and shields received', { hooks: { startTokens: [{ token: 'dodge', copies: 1 }], incHealReceived: -0.1, incShieldReceived: -0.1 } });

export const TRAITS: Record<string, TraitDef> = Object.fromEntries(T.map(t => [t.name, t]));
export const traitsOf = (kind: TraitKind): TraitDef[] => T.filter(t => t.kind === kind);

/** Trait star odds (mercs.md working): 1★ 50%, 2★ 30%, 3★ 13%, 4★ 5%, 5★ 2%, renormalized over the stars a kind has. */
export const TRAIT_STAR_ODDS: Record<number, number> = { 1: 50, 2: 30, 3: 13, 4: 5, 5: 2 };
/** Working: the merc's star shifts trait odds toward rarer stars: weight × TRAIT_STAR_SHIFT^((merc star − 1) × (trait star − 1)). */
export const TRAIT_STAR_SHIFT = 1.15;
export const traitWeight = (traitStar: number, mercStar: number): number =>
  (TRAIT_STAR_ODDS[traitStar] ?? 1) * TRAIT_STAR_SHIFT ** ((mercStar - 1) * (traitStar - 1));
/** Per-trait weights for one roll among `list`: the star odds are per star, split evenly over that star's traits (mercs.md Traits). */
export const starWeights = (list: TraitDef[], mercStar: number): Map<TraitDef, number> =>
  new Map(list.map(t => [t, traitWeight(t.star, mercStar) / list.filter(x => x.star === t.star).length]));
