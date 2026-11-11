// The roster's state: mercs and thralls (one shape; D-0428: the shipped captive renamed), Unknowns (tickets), revealed Strangers waiting, relics and identified
// Materials (D-0427). Rules: docs/design/mercs.md; tickets: quests.md; Materials and the forge: forge.md.

import type { AbilityModName, Attr, BattleSkill, DamageType, QualityGroup, RelicTrait, RelicType, SkillName, TraitKind, WorkSkill } from '../data/content';
import type { RelicSlotRef, Want } from './base';

/** 1–5 in half steps (D-0298). */
export type Star = number;

/** A skill on a merc. Effective level = the trained level after its caps, × its attribute factor (D-0298, D-0325; D-0427 removed the worn kit's mods). */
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
 * (trained, × its attribute factor, D-0332). A fight trains the base skill at the fight's rate (quest/run.ts).
 */
export interface WeakAbilityState {
  base: WorkSkill;         // the non-battle skill it is based on and scales with (slot 1: the highest star, slot 2: the next)
  ability: string;         // AbilityDef id ('weak/quick-strike')
  name: string;            // the shown name (generic; the AI renames it from the base skill)
  deal?: string[];         // the three weak abilities dealt for this slot (the AI picks one)
}

/** A merc; a thrall is the same shape with thrall: true (D-0299: a merc that can't quest; D-0428 renamed the shipped captive). */
export interface Merc {
  id: string;
  name: string;
  thrall: boolean;
  captive?: boolean;       // D-0428: a captive, free stock in the pens (or a met captive Stranger waiting): no Job, Terror, wage, needs, level or XP; absent on mercs and thralls
  pitSkill?: SkillName;    // D-0428: a captive's Training Pit lesson, the one skill it learns (absent: none); the Pit's Trainer output becomes skill XP
  // D-0464 item 2: no stored star. A unit's star is its best skill star, a derived readout for display and flavor only (roster's unitStar)
  level: number;           // 1–20 (D-0291)
  xp: number;              // toward the next level; the bar holds one full bar and no more (D-0390)
  hp: number;              // between quests max (D-0305), less `wound`; max from level and CON (roster's maxHp)
  wound?: number;          // D-0451: HP short of max carried into the next week (every Medicine good was out of stock when the squad came home); absent: whole. Written only by roster's homeComing
  attrs: Record<Attr, number>; // D-0457: as rolled, in whole tenths, 50–150 (5.0–15.0, D-0298's curve smoothed); traits, injuries and the relic shift them when read (roster attrTenths)
  skills: Partial<Record<SkillName, SkillState>>; // battle skills included
  battle: BattleSkillState[]; // 0–2 (D-0293)
  weak: WeakAbilityState[];  // D-0331: 2 − battle.length weak abilities, so every merc has exactly two abilities
  traits: Trait[];         // race, gender, background, body, mark, personality, mood (injuries live in `injuries`)
  injuries: Injury[];      // at most 3; the 4th kills (D-0305)
  morale: number;          // last week's Morale (Terror for a thrall) score (D-0291, D-0299)
  needs: Record<string, number>; // last week's score per need (per dread for a thrall): the Needs screen
  unmet?: string[];        // D-0546: the basic needs last week left unmet (P.morale.unmetPenalty's keys; consumeNeeds sets it, setMorale reads it); mercs only
  moraleLevel: number;     // the highest level that score supports: caps every trained skill (D-0298)
  wants: Want[];           // its room's (cell's) relic wants (D-0299)
  roomAsk: RelicType[];    // D-0427: the Type(s) its room's (a thrall's cell's) relic slot takes, "A or B"; dealt when made (D-0431)
  equipAsk: RelicType[];   // D-0427: the Type(s) its equipped relic slot takes; [] for a thrall (no equipped slot)
  worn?: WornEffect | null; // D-0431: what its equipped relic adds, a derived read of Relic.slot kept by base's syncWorn after every step
  speech?: string;         // D-0358: optional phrasing habit; empty means ordinary speech
  speechExamples?: string[]; // D-0361: two distinct short remarks
  speechExample?: string;  // legacy saves/queued replies; retained until a new pair is generated
  persona?: string;        // D-0339: temperament and individual twist; optional for older saves
  backstory: string;       // D-0341: short life-so-far bio (older saves keep their original text)
  joined: number;          // week hired or kept
  ticket: string | null;   // the ticket it was revealed from (its text line)
  leans?: LeanResult[];    // D-0466: the ticket's leans as given, each with its strength roll and where a skill lean's star landed (the reveal shows them); absent or [] for a plain one
  dropLevel: number;       // the level of the Unknown it was revealed from (1 for starters): a thrall's sale floor (balance.md)
  hunger?: number;         // D-0426: Food-short weeks in a row (absent or 0: fed last week); a merc leaves at P.food.leaveAt; mercs only
  thirst?: number;         // D-0449: Drink-short weeks in a row, the same ladder as hunger
  deal?: MercDeal;         // D-0298, D-0304: what the reveal dealt; the AI picks from it, the engine's picks stand without
}

/**
 * D-0431 (forge.md Open, Claude's lean): an equipped relic's effect on its merc: a Skill quality raises that skill's working level,
 * an Attribute quality that attribute (P.slots, small and capped). Derived from the relic placed in the merc's equipped slot; never
 * edited by hand (Relic.slot stays the one record of where a relic sits).
 */
/** D-0431, D-0457: an equipped relic's effect, every value in whole tenths (a skill's level +0.4 is 4, an attribute's +0.5 is 5). */
export interface WornEffect { relic: string; skills: Partial<Record<SkillName, number>>; attrs: Partial<Record<Attr, number>> }

/** D-0298 steps 3–6, D-0299: the reveal's rolls and deals, kept so the AI's picks rebuild the skills without the game's rng. */
export interface MercDeal {
  wild: SkillName | null;  // the wild skill (outside the deal); null when the ticket's skill leans took every non-battle slot (D-0466)
  work: SkillName[]; workN: number;     // non-battle deal, and how many the merc takes from it
  battle: BattleSkill[]; battleN: number; // battle deal, and how many
  workStars: number[]; battleStars: number[]; // the free slots' rolled stars (the wild's first), handed to the picks; a lean's skill keeps its own (D-0466: outside the deal)
  styles: string[];        // the room's Style deal (the first is the engine's pick)
  picked: { work: SkillName[]; battle: BattleSkill[] }; // the picks standing now (the engine's, or the AI's once its reply lands)
}

/** D-0427: no relic Unknown (raw relics no longer drop; a relic is a forged Material). */
export type TicketKind = 'recruit' | 'captive' | 'material';
/** D-0426 item 4: what a rare find is (a relic only from a Prestige prize) and where it was found. */
export type FindKind = TicketKind | 'relic';
export type FindAt = 'drop' | 'reveal' | 'prize';

/** D-0466 item 2: how sure a lean is (P.tickets.strength: Guaranteed 100%, Probably 75%, Maybe 40%). */
export type Strength = 'guaranteed' | 'probably' | 'maybe';
/** D-0466 item 1: a lean's group: Skill (a unit's with a star; a Material's without), Trait (any non-skill: race, gender, body, a Material's Type), and a Material's found qualities (starred). */
export type LeanGroup = 'Skill' | 'Trait' | 'Element' | 'Style' | 'Attribute';
/** D-0466: one lean, shown as data (D-0467): (group, name, optional star, strength). `kind` names a Trait lean's kind. */
export interface Lean { group: LeanGroup; name: string; star?: Star; strength: Strength; kind?: 'race' | 'gender' | 'body' | 'Type' }
/** A unit's lean after its reveal (D-0466 item 3): `hit` its strength roll; `got` the star a skill lean's skill landed on (absent: not held). */
export interface LeanResult extends Lean { hit: boolean; got?: Star }

/**
 * D-0466: an Unknown is its leans (shown as chips with strengths, D-0467). A unit ticket's star is computed from its leans, a
 * label only (D-0464 item 2); a Material ticket's star is inherent (it becomes Craftsmanship) and the reveal climbs it (the pull
 * ladder, D-0304; units have none). The player-facing text never says "ticket"; `text` is flavor beside the leans.
 */
export interface Ticket {
  id: string;
  kind: TicketKind;
  star: Star;              // unit: computed from the leans (display only); Material: inherent, the reveal's ladder climbs it
  level: number;
  leans: Lean[];           // D-0466: rolled first; the reveal keeps them (a floor for a starred lean that applies)
  text: string;            // the kind and star prefix and the flavor line (the AI's or the templates'); never a fact the leans lack (D-0467)
  from: 'inn' | 'quest' | 'market' | 'start' | 'prestige';
  week: number;
}

/** A quality on a Material or a relic: "Group: Value" with stars (D-0299, D-0427). */
export interface Quality { group: QualityGroup; value: string; star: Star }

/**
 * D-0427 (forge.md rule 1), D-0466: a Material, an unfinished relic. Its base star becomes Craftsmanship at the forge; 1–2 found
 * qualities (Element, Style, Attribute; never Skill). Its ticket's leans stay on it: Type leans (a Type's Craftsmanship cost by
 * strength, D-0466 item 5) and Skill leans (no star: cheaper to aim at by strength; an unaimed forge usually follows one), and the
 * found-quality leans as given (a floor where it applied). The found qualities never change.
 */
export interface Material {
  id: string;
  name: string;
  star: Star;              // the base star (the reveal's climbed star)
  level: number;           // the Unknown's level: caps quality stars (D-0299's table)
  qualities: Quality[];    // found: 1–2, at most one per group, no Skill (a found-quality lean that applied among them, at its floor or above)
  leans: LeanResult[];     // D-0466: its ticket's leans: Type and Skill leans keep their strength for the forge (hit true, never rolled); a found-quality lean's hit is its roll
  text: string;            // the Unknown's line it was identified from (the reveal never contradicts it), or the AI's flavor line
}

/** D-0299, D-0427: the one relic shape for all eight Types; no subtypes. A relic is always a forged Material (D-0427). */
export interface Relic {
  id: string;
  name: string;
  type: RelicType;
  star: Star;              // the Material's base star: its floor price and the Prestige it gives placed (balance.md)
  level: number;           // static: the Material's level; only caps quality stars
  craftsmanship: Star;     // drawn at the forge (forge.md rule 4)
  qualities: Quality[];    // 2–4: the Material's found ones, then the forged Skill one or two (forge.md rule 9)
  traits: RelicTrait[];    // 0–2, unaimed, binary (forge.md rule 6)
  slot: RelicSlotRef | null; // where it sits: the ONE source of truth for relic placement (base's relicIn reads it)
  text: string;            // the Material's line (D-0304: the reveal never contradicts it), or the AI's flavor line
}

/** The forge screen's picks so far (forge.md rules 2–4): what `fgo` would forge. `skill` null: unaimed (random, usually a Skill lean). */
export interface ForgeDraft { material: string; type: RelicType; skill: string | null; stars: number }

export interface RosterState {
  mercs: Merc[];
  thralls: Merc[];   // D-0428: the shipped captives, in Captive Quarters cells
  pens: Merc[];      // D-0428: the captives, free stock in the Captives' Yard's pens (captive: true), up to the pen cap
  tickets: Ticket[];       // Unknowns not yet revealed
  met: Merc[];             // revealed Strangers waiting for hire / keep / pass (a captive one, captive: true, also sells)
  relics: Relic[];         // every relic owned, placed or not (Stock screen)
  materials: Material[];   // identified, unforged Materials (forge or sell, D-0427)
  draft?: ForgeDraft | null; // the forge screen's picks (absent or null: none yet)
  forged?: { relic: string; expected: number } | null; // D-0426 item 5: the relic the forge made last and the Craftsmanship shown before it (the forge screen's reveal and its place choices); cleared by the next draft
  fallen: { id: string; name: string; week: number; cause: 'injury' | 'dismissed' | 'hunger' | 'thirst' }[]; // D-0426: 'hunger', a merc who left over Food, D-0449: 'thirst', over Drink (not deaths)
}

// ------------------------------------------------------------ commands (engine/roster)

export type RosterCommand =
  | { t: 'levelUp'; unit: string }                  // the click, gated by Morale / Terror (D-0298, D-0299)
  | { t: 'dismiss'; unit: string }                  // for good; frees its room (D-0291); mercs and thralls
  | { t: 'reveal'; ticket: string }                 // Meet / Identify, instant (D-0304); ticket 'all' reveals every Unknown at once
  | { t: 'hire'; unit: string }                     // a met recruit → a free Dormitory room (D-0300)
  | { t: 'keep'; unit: string }                     // D-0428: a met Stranger from a captive ticket → a free pen, as a captive
  | { t: 'pitLesson'; unit: string; skill: SkillName | null } // D-0428: a captive's Training Pit lesson (a skill it holds), or null to stop it
  | { t: 'enthrall'; unit: string }                 // D-0428: a captive → a thrall in a free cell, for the gold fee (one-way)
  | { t: 'pass'; unit: string }                     // let a met Stranger go
  | ({ t: 'forgeDraft' } & ForgeDraft)              // D-0427: set the forge screen's picks (Type first, then the Skill quality and its stars)
  | ({ t: 'forge' } & ForgeDraft)                   // D-0427: forge the Material into a relic with those picks (Smithy built, gold, no worker)
  | { t: 'starUp'; unit: string; skill: SkillName }; // D-0308, D-0468, D-0474: raise one held skill of a merc or thrall ½★ for gold and goods (the Library first)

export type RosterEvent =
  | { t: 'levelUp'; unit: string; level: number; text: string }
  | { t: 'xp'; unit: string; amount: number; skill?: string; text: string }
  // X2: `no` the Unknown's place on the Unknowns list as it stood (the result card's "Ticket #n"), `star` its star (a unit's label from
  // its leans, a Material's inherent base star), `level`, `leans` as dealt, `ref` the met Stranger's or the Material's id (pull.ts reads them)
  | { t: 'reveal'; ticket: string; kind: TicketKind; result: string; text: string; no: number; star: Star; level: number; leans: Lean[]; ref: string }
  // D-0426 item 4 (roster/finds.ts): a rare find's reveal moment, pushed beside the event that made it: a rare Unknown come home
  // from a quest or given by an event (`drop`, ref the ticket), a rare reveal (`reveal`, ref the met Stranger or the Material), a Prestige prize (`prize`,
  // ref the ticket or the relic). `headline` is the engine's short line ("A 4★ Material!"); the UIs read the thing by `ref` for its
  // name and AI flavor line as they stand now; `detail` what it was when found (the line to show once it is gone)
  | { t: 'find'; at: FindAt; kind: FindKind; star: number; ref: string; headline: string; detail: string; text: string }
  | { t: 'hire' | 'keep' | 'pass' | 'dismiss' | 'death' | 'leave' | 'enthrall'; unit: string; text: string } // D-0426: 'leave', a merc gone over Food
  | { t: 'injury'; unit: string; injury: string; healed?: boolean; text: string }
  | { t: 'wage'; amount: number; gold: number; text: string }
  | { t: 'forge'; material: string; relic: string; expected: number; craftsmanship: number; text: string }
  | { t: 'skillUp'; unit: string; skill: string; level: number; text: string }
  | { t: 'starUp'; unit: string; skill: SkillName; from: Star; to: Star; gold: number; text: string } // D-0474: a Skill Star-up bought (its gold, for the bench)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive' | 'material' | 'ticket'; id: string; gold: number; text: string };
