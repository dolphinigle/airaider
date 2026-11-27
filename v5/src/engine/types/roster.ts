// The roster's state: mercs and thralls (one shape; D-0428: the shipped captive renamed), Unknowns (tickets), revealed Strangers waiting, relics and identified
// Materials (D-0427). Rules: docs/design/mercs.md; tickets: quests.md; Materials and the forge: forge.md.

import type { AbilityModName, Attr, BattleSkill, DamageType, InjuryKind, QualityGroup, RelicTrait, RelicType, SkillName, TraitKind, WorkSkill } from '../data/content';
import type { RelicSlotRef, Want } from './base';
import type { BarkOn, SkillXpWhy } from './core';
import type { GoneCard } from './chronicle';
import type { Moodlet, Orientation } from './relations';

/** 1–5 in half steps (D-0298). */
export type Star = number;

/** A skill on a merc. Effective level = the trained level after its caps, × its attribute factor (D-0298, D-0325; D-0427 removed the worn kit's mods). */
export interface SkillState {
  star: Star;              // 1★ for an unstarred common skill; a starred skill is 1½★+ (D-0298)
  level: number;           // trained level, whole; capped by Morale (Terror) and Obedience, past the star cap only slowly (D-0298, D-1094 point 33)
  xp: number;              // progress toward the next trained level (fractional skill growth)
}

/** skin: the AI's reskin (a background, D-0298; the fighting style's exact weapon or school, D-0584). skill: a style trait's class (D-0585). */
export interface Trait { kind: TraitKind; name: string; skin?: string; skill?: BattleSkill }

/**
 * D-1112: an injury: its kind and star (1★ to 5★ in half stars), −1 to its kind's attribute a star until healed (a Patient bed, one a week
 * for its fee, D-0671; or a healing potion of its star or more). `name` and `attr` follow the kind and star (roster's setInjuryStar).
 */
export interface Injury { kind: InjuryKind; star: number; name: string; attr: Attr; week: number }

/** D-0294, D-1109: one mod on a fighter's ability (Foe Archetypes 5b) or a passive (+1 to an attribute); an Element is { mod: 'to', type }. */
export interface AbilityMod { mod: AbilityModName | 'to'; type?: DamageType }

/**
 * D-0556 item 13, D-0561, R102: a merc's combat skill is its class, with three things on it: the ability (dealt three from the class's
 * merc pool, CLASS_ABILITIES; the AI picks and names it) and the mods (5b's and the passives; count by the skill's star). Its style is a trait
 * (D-0584: kind 'style', dealt three here, the AI picks one and names the exact weapon or school as its skin). A Magic merc's
 * damage type is dealt and kept for life.
 */
export interface BattleSkillState {
  skill: BattleSkill;      // the class
  ability: string;         // a FOE_ABILITIES id ('cleave'): one ability set for foes and mercs (R102)
  mods: AbilityMod[];
  name: string;            // the ability's shown name (the generic FOE_ABILITIES name; the AI renames it)
  type?: DamageType;       // D-0562: a Magic merc's element, the fight call's pick of the two dealt (the first until it lands; Chaos is shown as Dark)
  open?: boolean;          // D-0973: a consumable redid this attack: the AI's picks (ability, mods, name) stay open until its abilities reply lands
  deal?: { abilities: string[]; offer: AbilityMod[]; take: number; styles: string[]; elements?: DamageType[] }; // the dealt abilities, mod offer and count, styles (the first is the engine's pick), a Magic merc's two elements (the AI picks)
}

/** A merc; a thrall is the same shape with thrall: true (D-0299: a merc that can't quest; D-0428 renamed the shipped captive). */
export interface Merc {
  id: string;
  name: string;
  thrall: boolean;
  /** D-0911: a captive's or thrall's art key, fixed when the unit is made ("<race>-<gender>/thrall-<skill>"); it keeps that image for good,
   *  also when it converts to a merc (the designer: "captives that get CONVERTED to merc doesnt get heir image changes. images are generated once"). */
  art?: string;
  captive?: boolean;       // D-0428: a captive, free stock in the pens (or a met captive Stranger waiting): no Job, Terror, wage, needs, level or XP; absent on mercs and thralls
  // D-1096 points 21, 33, 48: a captive's (and a thrall's) Obedience, a captive-only skill trained at the Training Pit on Intimidation: a cap on
  // its other skills' levels, as Terror is a thrall's. Its star is the unit's star when made (Claude's: it trains as far as its best skill). Absent on a merc
  obedience?: SkillState;
  // D-0464 item 2: no stored star. A unit's star is its best skill star, a derived readout for display and flavor only (roster's unitStar)
  level: number;           // D-1094 point 33: its highest skill level (Obedience not counted), kept by roster's syncLevel; 1-21
  hp: number;              // between quests max (D-0305), less `wound`; max from level and CON (roster's maxHp)
  // wound (D-0451's HP carried with no medicine) removed, D-1047
  attrs: Record<Attr, number>; // D-0457: as rolled, in whole tenths, 50–150 (5.0–15.0, D-0298's curve smoothed); traits, injuries and the relic shift them when read (roster attrTenths)
  skills: Partial<Record<SkillName, SkillState>>; // battle skills included
  battle: BattleSkillState[]; // 0 or 1: the fighting combat skill (D-0556: it is the class; D-0585: a second combat skill lives in `skills` only and never fights)
  improvised?: BattleSkillState; // D-0631: a merc with no combat skill's attack, dealt as a fighter's from its best skill's class (roster improvisedAttack); absent on a fighter. It is no combat skill: `battle` stays empty
  traits: Trait[];         // race, gender, background, body, mark, personality, mood, a style per combat skill, the fighting one's first (D-0584, D-0585; injuries live in `injuries`)
  injuries: Injury[];      // at most 3 (D-0305); a down past them stacks on a held one (D-1112: no death)
  morale: number;          // last week's Morale (Terror for a thrall) score (D-0291, D-0299)
  needs: Record<string, number>; // last week's score per need (per dread for a thrall): the Needs screen
  unmet?: string[];        // D-0546: the basic needs last week left unmet (P.morale.unmetPenalty's keys; consumeNeeds sets it, setMorale reads it); mercs only
  moraleLevel: number;     // the highest level that score supports: caps every trained skill (D-0298)
  over?: number;           // D-0840: the levels the company's manpower overage takes off what that score supports (a derived read of the roster and the limit kept by base's syncOver after every step; absent within the limit; never on a captive)
  wants: Want[];           // its room's (cell's) relic wants (D-0299)
  roomAsk: RelicType[];    // D-0427: the one Type its room's (a thrall's cell's) relic slot takes (D-0589); dealt when made (D-0431)
  worn?: WornEffect | null; // D-1022: what its room's (a thrall's cell's) relic adds to its skills and attributes, a derived read of Relic.slot kept by base's syncWorn after every step
  speech?: string;         // D-0358: optional phrasing habit; empty means ordinary speech
  speechExamples?: string[]; // D-0361: two distinct short remarks
  barks?: Partial<Record<BarkOn, string[]>>; // D-0625, D-0626: two lines each for being given a job, sent on a quest, given a relic (the recruit call); absent or empty: the stock lines
  greeting?: string;       // D-0594: its first words to the leader on meeting (the recruit call); absent: the stock line (dialogue's greetingOf)
  speechExample?: string;  // legacy saves/queued replies; retained until a new pair is generated
  persona?: string;        // D-0339, D-0618: the archetypes and maybe one word ("Tsundere ice queen with a good heart"); optional for older saves
  archetypes?: string[];   // D-0619: the one or two dealt archetypes the Persona took (the AI's, else the first dealt)
  voice?: string;          // D-0785: the dealt archetype whose voice set they speak with (the recruit AI's pick); absent: the first of `archetypes`
  backstory: string;       // D-0341: short life-so-far bio (older saves keep their original text)
  joined: number;          // week hired or kept
  metWeek?: number;        // D-0605: a met Stranger's first week of waiting (the week it was met; the next one when met after the week resolved); absent on an old save: counts from now
  origin?: { from: Ticket['from']; week: number }; // D-1121: the Unknown it was met from (its source and week), the chronicle's joined and captured entries read it
  ticket: string | null;   // the ticket it was revealed from (its text line)
  leans?: LeanResult[];    // D-0466: the ticket's leans as given, each with its strength roll and where a skill lean's star landed (the reveal shows them); absent or [] for a plain one
  dropLevel: number;       // the level of the Unknown it was revealed from (1 for starters): a thrall's sale floor (balance.md)
  hunger?: number;         // D-0426: Food-short weeks in a row (absent or 0: fed last week); a merc leaves at P.food.leaveAt; mercs only
  thirst?: number;         // D-0449: Drink-short weeks in a row, the same ladder as hunger
  deal?: MercDeal;         // D-0298, D-0304: what the reveal dealt; the AI picks from it, the engine's picks stand without
  orientation?: Orientation; // D-1123 (point 436): rolled with the traits (hashed); absent reads Straight
  moodlets?: Moodlet[];    // D-1123 (point 434): its Morale moodlets (engine/relations/moodlets); mercs
  /** D-1103 points 538-540, 594-595 (D-1136): its own Quarters goods, `picks` a tier at T2-T4 from the tier's fixed pool, optional extras
   *  beside the fixed goods; dealt when the unit is made from a hashed stream (the AI-off path; the AI's pick from the bio is not built). */
  quarters?: Record<string, string[]>;
}

/**
 * D-1022 (was the equipped relic's, D-0431): the effect of a unit's room (cell) relic on it: a Skill quality raises that skill's
 * working level, an Attribute quality that attribute (P.slots, no cap). Derived from the relic placed in its room's or cell's slot;
 * never edited by hand (Relic.slot stays the one record of where a relic sits).
 */
/** D-0457: the effect, every value in whole tenths (a skill's level +0.4 is 4, an attribute's +0.5 is 5). */
/** A room relic's effect: work skills in tenths of a level, attributes in tenths; `fight` a Combat or Magic quality's Effectiveness on that class's fight damage (E-0387). */
export interface WornEffect { relic: string; skills: Partial<Record<SkillName, number>>; attrs: Partial<Record<Attr, number>>; fight?: Partial<Record<BattleSkill, number>> }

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

/** D-0466 item 2: how sure a lean is (P.tickets.strength: Guaranteed 100%, Near sure 99%, Very likely 95%, Likely 80%, Probably 75%,
 *  Maybe 40%). D-0946, D-1068: Likely, Very likely and Near sure are given only (the Kin notices' 80 / 95 / 99%), never dealt. */
export type Strength = 'guaranteed' | 'nearSure' | 'veryLikely' | 'likely' | 'probably' | 'maybe';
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
  from: 'inn' | 'quest' | 'market' | 'start' | 'prestige' | 'forge' | 'captiveMarket' | 'contract' | 'faction'; // captiveMarket: D-1068's candidate // forge: D-0797's Material, with the Forge's build (D-0802) // contract: a request's loot (D-1097 point 14)
  week: number;
  value?: number;          // D-1098 point 24: a Material ticket from loot carries the budget it took as its value (relics.md: its Value quality)
  faction?: string;        // D-1137: a faction reward's unit ticket (a lane's gift, a faction pull): its unit leans the faction's traits and backgrounds
}

/** A quality on a Material or a relic: "Group: Value" with stars (D-0299, D-0427). */
export interface Quality { group: QualityGroup; value: string; star: Star }

/**
 * D-0427, D-0466, D-1096 (relics.md section 1): a Material, an unfinished relic. Its star is its rarity (the ticket's, as a recruit's); its
 * value comes from the ticket (the loot budget it took); its qualities and traits come from the ticket's roll (the one ticket formula: the
 * leans first at their strengths, a starred lean a floor on the one curve, the rest free). 1-2 found qualities (Element, Style, Attribute)
 * and one Skill quality (a Skill lean that applied names it). Its Type leans stay on it as the Types it suits (the Forge's first order).
 * It has no level (D-1096 point 11).
 */
export interface Material {
  id: string;
  name: string;
  star: Star;              // its rarity on the one ladder (the ticket's star)
  value: number;           // its intrinsic value in gold (D-1096 points 2, 28): the ticket's; shown as the Value quality's stars
  qualities: Quality[];    // 1-2 found (Element, Style, Attribute, at most one a group) + one Skill quality
  traits: RelicTrait[];    // 0-2, rolled with the ticket (Claude's reading of D-1096 point 55)
  leans: LeanResult[];     // D-0466: its ticket's leans as given, with their rolls (a Type lean is not rolled: the Types it suits)
  text: string;            // the Unknown's line it was identified from (the reveal never contradicts it), or the AI's flavor line
}

/** D-0299, D-0427, D-1096: the one relic shape for all eight Types; no subtypes. A relic is always a forged Material. No level (D-1096 point 11). */
export interface Relic {
  id: string;
  name: string;
  type: RelicType;
  /** relics.md section 10 (D-1103 point 604, D-1136): its subtype, flavour only (RELIC_SUBTYPES[type]): the AI writing it picks one, else hashed. */
  subtype?: string;
  star: Star;              // the Material's rarity: its base price and the Prestige it gives placed
  value: number;           // its intrinsic value (the Material's after the picks' cut, D-1096 point 52): its price and its Value quality
  craftsmanship: Star;     // the Forger's skill by the star cap (relics.md section 2); re-forging raises it, never lowers it
  qualities: Quality[];    // the Material's (and maybe one more, forging's 5% roll); each works at min(its stars, the Craftsmanship)
  traits: RelicTrait[];    // 0-2, the Material's
  slot: RelicSlotRef | null; // where it sits: the ONE source of truth for relic placement (base's relicIn reads it)
  text: string;            // the Material's line (D-0304: the reveal never contradicts it), or the AI's flavor line
  forged?: { week: number; by?: string }; // D-0630: the week it was forged and the smith (the report's rare-relic note); absent for a prize
}

/**
 * D-0802, D-1096 (relics.md sections 2, 3): what is on the Forge's place and its order. A Material (`material`) is forged into `type`; a
 * relic (`relic`) is re-forged (its Craftsmanship raised to the Forger's). One of the two is set.
 */
export interface ForgeDraft { material: string | null; relic: string | null; type: RelicType }

/** D-0857: the Warden's order on the captive in the Captive Yard's Captive place: break it into a thrall (Intimidation) or win it over into a merc (Negotiation). */
export type WardOrder = 'break' | 'win';
/** D-0857, D-0859: the Yard's pair at work: the captive in the Captive place (it stays in the pens), its order, the Warden locked with it,
 *  its progress (0 to 1; it converts at 1) and the weeks worked so far. Both stay locked until it converts or the player unlocks (progress lost). */
export interface Ward { captive: string; order: WardOrder; warden: string; progress: number; weeks: number }

export interface RosterState {
  mercs: Merc[];
  thralls: Merc[];   // D-0428: the shipped captives, in Prison cells
  pens: Merc[];      // D-0428: the captives, free stock in the Captive Yard's pens (captive: true), up to the pen cap
  tickets: Ticket[];       // Unknowns not yet revealed
  hidden?: Record<string, Merc>; // D-0721 part 3: a unit ticket's recruit, rolled before the reveal (its AI calls asked then), by ticket id; never shown
  met: Merc[];             // revealed Strangers waiting for hire / keep / pass (a captive one, captive: true, also sells)
  relics: Relic[];         // every relic owned, placed or not (Stock screen)
  materials: Material[];   // identified, unforged Materials (forge or sell, D-0427)
  ward?: Ward | null;      // D-0857, D-0859: the Captive Yard's Warden and captive locked at work (absent or null: the Captive place is empty)
  draft?: ForgeDraft | null; // D-0802: the Material on the Forge's Material place and its order, editable until End week (absent or null: the place is empty)
  forged?: { relic: string; reforged?: boolean } | null; // D-0426 item 5: the relic the Forge made (or re-forged) last (the forge screen's reveal and its place choices); cleared when something new is put on the Forge
  forgeGift?: boolean;      // D-0797, D-0802: the Forge's first Material and notice came (once a game)
  // D-0720, D-0802: the relic the foresee copy forged at the End week click (its id) with its name and line as they stand: its AI call
  // is asked then, so the real week's relic takes the written text; a late answer writes text only
  forgeAhead?: { relic: string; name: string; text: string; subtype?: string } | null;
  fallen: GoneCard[];      // D-1121: every unit that went (merc, thrall, captive from the pens) keeps a card; D-0426: 'hunger', a merc who left over Food, D-0449: 'thirst', over Drink (not deaths)
}

// ------------------------------------------------------------ commands (engine/roster)

export type RosterCommand =
  | { t: 'dismiss'; unit: string }                  // for good; frees its room (D-0291); mercs and thralls
  | { t: 'reveal'; ticket: string }                 // Meet / Identify, instant (D-0304); ticket 'all' reveals every Unknown at once
  | { t: 'hire'; unit: string }                     // a met recruit → a free Dormitory room (D-0300)
  | { t: 'keep'; unit: string }                     // D-0428: a met Stranger from a captive ticket → a free pen, as a captive
  | { t: 'ward'; unit: string; order: WardOrder }   // D-0857, D-0859: seat a captive from the pens in the Yard's Captive place with an order, beside the Warden (locks the pair)
  | { t: 'unward' }                                 // D-0859: unlock the pair: both are free, the captive's progress goes to 0
  | { t: 'toPens'; unit: string }                   // D-0857 point 1: a thrall back to the pens, free and at once (a free pen)
  | { t: 'pass'; unit: string }                     // let a met Stranger go
  | ({ t: 'forgeDraft' } & ForgeDraft)              // D-0427, D-0802: put a Material on the Forge or change its order (Type first, then the Skill quality and its stars)
  | { t: 'forgeClear' }                             // D-0802: take the Material off the Forge (it stays held)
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
  // D-0798: a first-time unlock's notice (the relic forge opening): a title, the lines the player needs (written, never a hover) and
  // the screen its button goes to; `text` the whole block for the text UI. The web UI shows it as the reward popup once.
  | { t: 'notice'; id: string; title: string; lines: string[]; go: 'forge' | 'unknowns' | null; text: string }
  | { t: 'hire' | 'keep' | 'pass' | 'dismiss' | 'death' | 'leave' | 'enthrall' | 'winOver' | 'toPens'; unit: string; text: string } // D-0426: 'leave', a merc gone over Food; D-0857: 'enthrall' a captive broken into a thrall, 'winOver' won over into a merc, 'toPens' a thrall sent back
  | { t: 'injury'; unit: string; injury: string; healed?: boolean; fee?: number; short?: number; text: string } // D-0662: a heal's treatment fee; `short`: ready to heal, the fee unpaid (healed false)
  | { t: 'wage'; amount: number; gold: number; text: string }
  // D-0802, D-1096: the Forge made a relic (or re-forged one) as the week resolved: its Craftsmanship (the Forger's), its value, `by` the Forger
  | { t: 'forge'; material: string | null; relic: string; craftsmanship: number; value: number; reforged: boolean; extra: boolean; by: string; text: string }
  | { t: 'skillUp'; unit: string; skill: string; level: number; text: string }
  // D-1020: every skill XP gain, and every gain that came to nothing: `gained` the XP the bar took (after the soft star-cap cut),
  // the skill's level and bar after (`need` null at the top level), `why` the source, `slowed` past the star cap (a soft cut),
  // `stop` the D-0390 stop in the player's words ("waits for Brenna's Lv 7", "Morale supports Lv 5"); the report sums them
  | { t: 'skillXp'; unit: string; skill: string; gained: number; level: number; xp: number; need: number | null; why?: SkillXpWhy; slowed?: boolean; stop?: string; text: string }
  | { t: 'starUp'; unit: string; skill: SkillName; from: Star; to: Star; gold: number; text: string } // D-0474: a Skill Star-up bought (its gold, for the bench)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive' | 'material' | 'ticket'; id: string; gold: number; text: string };
