// The roster's state: mercs and thralls (one shape; D-0428: the shipped captive renamed), Unknowns (tickets), revealed Strangers waiting, relics and identified
// materials. Rules: docs/design/mercs.md; tickets and gear: quests.md.

import type { AbilityModName, Attr, BattleSkill, DamageType, QualityGroup, RelicType, SkillName, TraitKind, WorkSkill } from '../data/content';
import type { RelicSlotRef, Want } from './base';

/** 1–5 in half steps (D-0298). */
export type Star = number;

/** A skill on a merc. Effective level = level + gear mods (decimal), read unrounded (D-0298, D-0304). */
export interface SkillState {
  star: Star;              // 1★ for an unstarred common skill; a starred skill is 1½★+ (D-0298)
  level: number;           // trained level, whole; ≤ merc level (hard), past the star cap only slowly (D-0291, D-0298)
  xp: number;              // progress toward the next trained level (fractional skill growth)
}

export interface Trait { kind: TraitKind; name: string; skin?: string } // skin: the AI's reskin (background, D-0298)

/** D-0305: an injury trait, −4 to one attribute until healed by the Infirmary's Patient Job. */
export interface Injury { name: string; attr: Attr; wp: number; week: number } // wp: healing work points put in so far

/** D-0294: one ability mod; a conversion is { mod: 'to', type }. */
export interface AbilityMod { mod: AbilityModName | 'to'; type?: DamageType }

/** D-0293: a battle skill gives one locked ability with its mods. */
export interface BattleSkillState {
  skill: BattleSkill;
  ability: string;         // AbilityDef id in abilities.json ('two-handed/heavy-strike')
  mods: AbilityMod[];
  name: string;            // the ability's shown name (plain generic; the AI renames, D-0293)
  skin: string | null;     // the skill as skinned for this merc (D-0293)
  deal?: { abilities: string[]; offer: AbilityMod[]; take: number }; // D-0293, D-0294: the three abilities dealt, the mod offer and how many to take
}

/**
 * D-0331: a weak ability, filling a merc's missing battle-skill ability (every merc has exactly two abilities). A generic one
 * of five (data WEAK_ABILITIES), half budget, Physical, no mods, based on a non-battle skill: it fights at that skill's level
 * (trained + gear decimals, × its attribute factor, D-0332). A fight trains the base skill at the fight's rate (quest/run.ts).
 */
export interface WeakAbilityState {
  base: WorkSkill;         // the non-battle skill it is based on and scales with (slot 1: the highest star, slot 2: the next)
  ability: string;         // AbilityDef id ('weak/quick-strike')
  name: string;            // the shown name (generic; the AI renames it from the base skill)
  deal?: string[];         // the three weak abilities dealt for this slot (the AI picks one)
}

/** A material (identified, unforged) or a forged kit (D-0304). Bonus per mod = star × P.gear.modPerStar. */
export interface Gear {
  id: string;
  name: string;
  star: Star;
  level: number;           // caps the mods' stars (relic cap table)
  mods: { skill: SkillName; star: Star }[];
  forged: boolean;         // forged = bound to `owner`, never sells (D-0304)
  owner: string | null;
  flavor: string;
}

/** A merc; a thrall is the same shape with thrall: true (D-0299: a merc that can't quest; D-0428 renamed the shipped captive). */
export interface Merc {
  id: string;
  name: string;
  thrall: boolean;
  star: Star;              // nudges probabilities, not a budget (D-0298)
  level: number;           // 1–20 (D-0291)
  xp: number;              // toward the next level; the bar holds one full bar and no more (D-0390)
  hp: number;              // between quests always max (D-0305); max from level and CON (roster's maxHp)
  attrs: Record<Attr, number>; // as rolled, 5–15 (D-0298); traits and injuries shift them when read
  skills: Partial<Record<SkillName, SkillState>>; // battle skills included
  battle: BattleSkillState[]; // 0–2 (D-0293)
  weak: WeakAbilityState[];  // D-0331: 2 − battle.length weak abilities, so every merc has exactly two abilities
  traits: Trait[];         // race, gender, background, body, mark, personality, mood (injuries live in `injuries`)
  injuries: Injury[];      // at most 3; the 4th kills (D-0305)
  gear: { worn: string | null; locker: Gear[] }; // one kit worn, a locker of 4 (D-0304)
  morale: number;          // last week's Morale (Terror for a thrall) score (D-0291, D-0299)
  needs: Record<string, number>; // last week's score per need (per dread for a thrall): the Needs screen
  moraleLevel: number;     // the highest level that score supports: caps every trained skill (D-0298)
  wants: Want[];           // its room's (cell's) relic wants (D-0299)
  speech?: string;         // D-0358: optional phrasing habit; empty means ordinary speech
  speechExamples?: string[]; // D-0361: two distinct short remarks
  speechExample?: string;  // legacy saves/queued replies; retained until a new pair is generated
  persona?: string;        // D-0339: temperament and individual twist; optional for older saves
  backstory: string;       // D-0341: short life-so-far bio (older saves keep their original text)
  joined: number;          // week hired or kept
  ticket: string | null;   // the ticket it was revealed from (its text line)
  dropLevel: number;       // the level of the Unknown it was revealed from (1 for starters): a thrall's sale floor (balance.md)
  deal?: MercDeal;         // D-0298, D-0304: what the reveal dealt; the AI picks from it, the engine's picks stand without
}

/** D-0298 steps 3–6, D-0299: the reveal's rolls and deals, kept so the AI's picks rebuild the skills without the game's rng. */
export interface MercDeal {
  wild: SkillName;         // the wild skill (outside the deal)
  work: SkillName[]; workN: number;     // non-battle deal, and how many the merc takes from it
  battle: BattleSkill[]; battleN: number; // battle deal, and how many
  workStars: number[]; battleStars: number[]; // the rolled stars (the wild's first), handed to the picks
  styles: string[];        // the room's Style deal (the first is the engine's pick)
  picked: { work: SkillName[]; battle: BattleSkill[] }; // the picks standing now (the engine's, or the AI's once its reply lands)
}

export type TicketKind = 'recruit' | 'captive' | 'relic' | 'material';

/** D-0304: an Unknown. The star is a floor; the reveal climbs from it. The player-facing text never says "ticket". */
export interface Ticket {
  id: string;
  kind: TicketKind;
  star: Star;
  level: number;
  text: string;            // the line the reveal never contradicts (D-0304)
  from: 'inn' | 'quest' | 'market' | 'start' | 'prestige';
  week: number;
}

/** D-0299: the one relic shape for all seven Types. */
export interface Relic {
  id: string;
  name: string;
  type: RelicType;
  subtype: string | null;
  star: Star;
  level: number;           // static: the quest level it dropped from; only caps quality stars
  craftsmanship: Star;
  qualities: { group: QualityGroup; value: string; star: Star }[]; // 1–3, at most one per group
  slot: RelicSlotRef | null; // where it sits: the ONE source of truth for relic placement (base's relicIn reads it)
  text: string;            // the Unknown's line it was identified from (D-0304: the reveal never contradicts it)
  deal?: { subtypes: (string | null)[]; qualities: string[][] }; // D-0299: the subtype deal and each quality's value deal (index 0: the wild one, not dealt)
}

export interface RosterState {
  mercs: Merc[];
  thralls: Merc[];   // D-0428: the shipped captives, in Captive Quarters cells
  tickets: Ticket[];       // Unknowns not yet revealed
  met: Merc[];             // revealed Strangers waiting for hire / keep / pass (or sale, a thrall-to-be)
  relics: Relic[];         // every relic owned, placed or not (Stock screen)
  materials: Gear[];       // identified, unforged materials (forge or sell)
  fallen: { id: string; name: string; week: number; cause: 'injury' | 'dismissed' }[];
}

// ------------------------------------------------------------ commands (engine/roster)

export type RosterCommand =
  | { t: 'levelUp'; unit: string }                  // the click, gated by Morale / Terror (D-0298, D-0299)
  | { t: 'dismiss'; unit: string }                  // for good; frees its room (D-0291); mercs and thralls
  | { t: 'reveal'; ticket: string }                 // Meet / Identify, instant (D-0304); ticket 'all' reveals every Unknown at once
  | { t: 'hire'; unit: string }                     // a met recruit → a free Dormitory room (D-0300)
  | { t: 'keep'; unit: string }                     // a met Stranger from a captive ticket → a free cell, as a thrall (D-0300)
  | { t: 'pass'; unit: string }                     // let a met Stranger go
  | { t: 'forge'; material: string; unit: string }  // Smithy, gold, no worker (D-0300, D-0304)
  | { t: 'wear'; unit: string; gear: string }       // swap kits from the locker between quests (D-0304)
  | { t: 'scrap'; unit: string; gear: string };     // drop a spare kit (full locker, quests.md Open details)

export type RosterEvent =
  | { t: 'levelUp'; unit: string; level: number; text: string }
  | { t: 'xp'; unit: string; amount: number; skill?: string; text: string }
  | { t: 'reveal'; ticket: string; kind: TicketKind; result: string; text: string }
  | { t: 'hire' | 'keep' | 'pass' | 'dismiss' | 'death'; unit: string; text: string }
  | { t: 'injury'; unit: string; injury: string; healed?: boolean; text: string }
  | { t: 'wage'; amount: number; gold: number; text: string }
  | { t: 'forge'; unit: string; gear: string; outcome: string; text: string }
  | { t: 'skillUp'; unit: string; skill: string; level: number; text: string }
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'material' | 'ticket'; id: string; gold: number; text: string };
