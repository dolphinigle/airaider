// The roster's state: mercs and thralls (one shape; D-0428: the shipped captive renamed), Unknowns (tickets), revealed Strangers waiting and
// relics (D-1178: a relic drops finished). Rules: docs/design/mercs.md; tickets: quests.md; relics: relics.md.

import type { AbilityModName, Attr, BattleSkill, DamageType, InjuryKind, RelicType, SkillName, TraitKind, WorkSkill } from '../data/content';
import type { BarkOn, SkillXpWhy } from './core';
import type { GoneCard } from './chronicle';
import type { Moodlet, Orientation } from './relations';

/** 1–5 in half steps (D-0298). */
export type Star = number;

/** A skill on a merc. Effective level = the trained level after its caps, × its attribute factor (D-0298, D-0325; D-0427 removed the worn kit's mods). */
export interface SkillState {
  star: Star;              // 1★ for an unstarred common skill; a starred skill is 1½★+ (D-0298)
  level: number;           // trained level, whole; capped by Morale (Terror), past the star cap only slowly (D-0298, D-1094 point 33)
  xp: number;              // progress toward the next trained level (fractional skill growth)
}

/** D-1216, D-1103 point 1002: what a player edit may change (body: the Body type; background: which one; backgroundShown, styleShown: what that trait is shown as). */
export type EditField = 'name' | 'ability' | 'height' | 'archetype' | 'lore' | 'title' | 'body' | 'background' | 'backgroundShown' | 'styleShown' | 'bio' | 'disposition' | LookField | PoseKey | FlavorField; // bio: D-1103 point 1047; disposition: point 1141; ability: point 1148 (its shown name); PoseKey: point 1258; FlavorField: point 1259
/** D-1103 point 1259 (the designer: "also make everything flavor about merc and thralls editalbe. in particular speech samples"): the
 *  unit's flavor lines, stored as typed (no AI call): speechExamples (one sample a line), speech (its tone; quirk), persona, voice (the
 *  archetype whose voice set it speaks with), greeting and the barks (one line each; mercs only, D-0613: a thrall or captive has none). */
export type FlavorField = 'speechExamples' | 'speech' | 'persona' | 'voice' | 'greeting' | 'barkJob' | 'barkQuest' | 'barkGift';
/** D-1103 points 1044, 1083: every written-look line the splash is drawn from, the player's to rewrite (Merc.lookEdits): the concept
 *  line (the spec's name), body, face, expression, personality, details, clothes, gear, colours (names, comma-separated), the splash pose
 *  and the four face portraits. */
export type LookKey = 'name' | 'body' | 'animal' | 'tail' | 'face' | 'expression' | 'personality' | 'details' | 'clothes' | 'gear' | 'colours' | 'pose' | 'vignette' | 'neutral' | 'happy' | 'serious' | 'shocked'; // vignette: D-1103 point 1401, the splash's partial background
/** D-1103 point 1258 (the designer: "make pose generation work like splash: thers an "pose only" button and you can edit the poses"):
 *  every sprite-sheet pose line the sheet is drawn from (the spec's poses but the splash's), the player's to rewrite (Merc.lookEdits);
 *  the edit field is the key itself ('poseIdle'). */
export type PoseKey = 'poseIdle' | 'poseSad' | 'poseLeisure' | 'poseRest' | 'poseSurprised' | 'poseTorn' | 'poseAngry' | 'poseTalk' | 'poseCelebrate' | 'poseWorkA' | 'poseWorkB' | 'poseOther' | 'poseWalk' | 'poseWindup' | 'poseAttack'; // v6's sprite lines: point 2455
export type LookEdits = Partial<Record<LookKey | PoseKey, string>>;
/** The edit command's field for a look line: 'lookBody', 'lookPose', 'lookHappy', ... */
export type LookField = `look${Capitalize<LookKey>}`;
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
  name: string;            // the ability's shown name (the generic FOE_ABILITIES name; the AI renames it; the player may too)
  named?: boolean;         // D-1103 point 1148: the player renamed it; the AI's later replies keep that name unless the ability itself changes
  type?: DamageType;       // D-0562: a Magic merc's element, the fight call's pick of the two dealt (the first until it lands; Chaos is shown as Dark)
  open?: boolean;          // D-0973: a consumable redid this attack: the AI's picks (ability, mods, name) stay open until its abilities reply lands
  deal?: { abilities: string[]; offer: AbilityMod[]; take: number; styles: string[]; elements?: DamageType[] }; // the dealt abilities, mod offer and count, styles (the first is the engine's pick), a Magic merc's two elements (the AI picks)
}

/** A merc; a thrall is the same shape with thrall: true (D-0299: a merc that can't quest; D-0428 renamed the shipped captive). */
export interface Merc {
  id: string;
  name: string;            // "Given Family", dealt by the engine (engine/names; E-0418, D-1186): never written by the AI
  strand?: string;         // D-1186: the people its name comes from (a human race's strand: nordic, slavic, castle, ...; a non-human race: the race); kin share it
  epithet?: Epithet;       // the single earned title in older companies
  epithets?: EarnedEpithet[];
  displayedEpithet?: string; // defaults to the first earned title
  firstSkillAt?: Record<number, string>; // first to reach each epithet threshold, even before the announcement
  thrall: boolean;
  /** D-0911: a captive's or thrall's art key, fixed when the unit is made ("<race>-<gender>/thrall-<skill>"); it keeps that image for good,
   *  also when it converts to a merc (the designer: "captives that get CONVERTED to merc doesnt get heir image changes. images are generated once"). */
  art?: string;
  main?: SkillName;        // D-1103 point 1019: the main skill, the one its art shows (its highest star once its picks land), fixed: its ability is built on it
  captive?: boolean;       // D-0428: a captive, free stock in the pens (or a met captive Stranger waiting): no Job, Terror, wage, needs, level or XP; absent on mercs and thralls
  // FT-109 (D-1103 points 1661-1684; captives.md "The rework"): a captive's Obedience, the Broker's Hall's work done on it in WP. Fully
  // trained at its price / 10 (roster/captives trainNeed): then it sells at its whole price or fills a side quest. Converting drops it
  // (a thrall back in the pens starts at 0). Absent on a merc or a thrall
  obedience?: number;
  // FT-109: what the Hall does with a captive: 'train' (train only; absent means this, every new captive), 'sell' (train, then sell at
  // the Captive Market once fully trained), 'hold' (do not train)
  mark?: 'train' | 'sell' | 'hold';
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
  needParts?: Record<string, { label: string; good: string | null; v: number }[]>; // D-1103 point 1264: last week's need score item by item (consumeNeeds; the card's mood list)
  unmet?: string[];        // D-0546: the basic needs last week left unmet (P.morale.unmetPenalty's keys; consumeNeeds sets it, setMorale reads it); mercs only
  moraleLevel: number;     // the highest level that score supports: caps every trained skill (D-0298)
  worn?: WornEffect | null; // D-1022, D-1179: what the relic it holds adds to its skills and attributes (x 0.5 off its Type), a derived read of Relic.holder kept by base's syncWorn after every step
  speech?: string;         // D-0358: optional phrasing habit; empty means ordinary speech
  speechExamples?: string[]; // D-0361: two distinct short remarks
  barks?: Partial<Record<BarkOn, string[]>>; // D-0625, D-0626: two lines each for being given a job, sent on a quest, given a relic (the recruit call); absent or empty: the stock lines
  greeting?: string;       // D-0594: its first words to the leader on meeting (the recruit call); absent: the stock line (dialogue's greetingOf)
  playerLines?: ('greeting' | BarkOn)[]; // D-1103 point 1388: the greeting and bark kinds the player wrote (point 1259's edits): an AI reply never overwrites them and a thrall's disposition change keeps them
  persona?: string;        // D-0339, D-0618: the archetypes and maybe one word ("Tsundere ice queen with a good heart"); absent until the recruit call lands
  archetypes?: string[];   // D-0619: the one or two dealt archetypes the Persona took (the AI's, else the first dealt)
  artArch?: string;        // D-1103 point 1202: the archetype its picture was picked by, fixed at the start (its first archetype when the Persona lands; an edit keeps it)
  /** D-1103 point 1141 (the designer: "thrall disposition (eg obedient, etc, see the thrall table) should be stored and given to ai for
   *  flavor text things", "(and editable as usual)"): a thrall's temperament, one of the thrall table's 20 (D-0861; roster's TEMPERAMENTS),
   *  stored when the captive is made a thrall (its first archetype's), the player's to change; absent: read from the archetype (dispositionOf) */
  disposition?: string;
  thrallVoice?: string;    // D-1103 point 1402: a thrall's voice set, by the disposition whose set it speaks with (the player's pick); absent: its disposition's
  voice?: string;          // D-0785: the dealt archetype whose voice set they speak with (the recruit AI's pick); absent: the first of `archetypes`
  backstory: string;       // D-0341: short life-so-far bio
  gist?: string;           // D-1103 point 1628 (the designer: "so its like a \"hidden bio\""): its story in one line, written with the bio, never shown; later calls read it
  joined: number;          // week hired or kept
  metWeek?: number;        // D-0605: a met Stranger's first week of waiting (the week it was met; the next one when met after the week resolved); met Strangers only
  origin?: { from: Ticket['from']; week: number; where?: string; faction?: string; story?: string }; // D-1121: the Unknown it was met from (its source and week), the chronicle's joined and captured entries read it
  ticket: string | null;   // the ticket it was revealed from (its text line)
  leans?: LeanResult[];    // D-0466: the ticket's leans as given, each with its strength roll and where a skill lean's star landed (the reveal shows them); absent or [] for a plain one
  dropLevel: number;       // the level of the Unknown it was revealed from (1 for starters): a thrall's sale floor (balance.md)
  hunger?: number;         // D-0426: Food-short weeks in a row (absent or 0: fed last week); a merc leaves at P.food.leaveAt; mercs only
  thirst?: number;         // D-0449: Drink-short weeks in a row, the same ladder as hunger
  offer?: string[];        // D-1103 point 1628: the backgrounds offered to its recruit call, the first the engine's own pick
  orientation?: Orientation; // D-1123 (point 436): rolled with the traits (hashed); absent reads Straight
  moodlets?: Moodlet[];    // D-1123 (point 434): its Morale moodlets (engine/relations/moodlets); mercs
  /** D-1103 points 538-540, 594-595 (D-1136): its own Quarters goods, `picks` a tier at T2-T4 from the tier's fixed pool, optional extras
   *  beside the fixed goods; dealt when the unit is made from a hashed stream (the AI-off path; the AI's pick from the bio is not built). */
  quarters?: Record<string, string[]>;
  quartersWhy?: Record<string, string>;
  lookEdits?: LookEdits; // D-1103 points 1044, 1083: the player's rewrite of the written look (or a Look only write), drawn by the next splash or sprites redraw; a kept redraw clears it // D-1103 point 1041: the recruit call's few words on each own Quarters good ("carvers for a woodcarving hobby"); flavor only
  // D-1211, D-1216 (design/unit-art.md section 2): the art deal at recruit (roster dealBody, hashed: no s.rng draw), stored
  body?: string;           // the art table's body word (hunk, bara, curvy, ...): also its Body type trait
  heightCm?: number;       // a height of the table's rows with that body; the player may edit it (clamped to the table's range)
  job?: WorkSkill;         // the work pose's trade: its best work skill once the recruit call's picks land, then fixed
  bulge?: boolean;         // men only, D-0838's shares; absent: none
  fur?: 'furry' | 'ears' | 'scales'; // kin men: wolfkin and catfolk furry or ears, dragonkin scales
  chat?: UnitChat;         // D-1103 point 1446: the player's talk with this unit (the avatar speaks), its context and memory size
  title?: string;          // D-1103 point 914: the avatar's title, what everyone calls it ("Captain"; the scenario's default, the player's to rewrite)
  lore?: string;           // D-1216: the player's own lore line (no AI call; it steers the next regenerate)
  look?: UnitLook;         // D-1211: the look the last kept regenerate wrote (absent: never regenerated)
  artSet?: ArtSet;         // D-1215: its own drawn art (absent: the shared sheet by artKey)
  artNew?: { look: UnitLook; art: ArtSet }; // a finished regenerate waiting for Keep new / Keep old
}

/** D-1215: a regenerated unit's art on disk (paths only, never bytes): `base` + '-idle.webp' etc. (e.g. 'img/gen/m12-lx3k/u'). */
export interface ArtSet {
  base: string; drawnCm: number; week: number; checks: { ok: boolean; flags: string[] }; costUsd: number;
  /** D-1103 point 1242: the look, splash and faces only (a first draw): the unit's sprites are still the shared ones (web/look.ts spriteBase)
   *  until 'Redraw poses and sprites' draws its own from this splash */
  splashOnly?: true;
  /** What these sprites sound like, the writer's words (D-1103 point 1990); absent: by the drawn weapon's shape. */
  sound?: UnitSound;
}
/** Words from the closed lists of src/unitart/sound.ts: what a unit's attack sounds like, what a blow meets, an enemy's cry. */
export interface UnitSound { weapon: string; body: string; voice?: string }
/** D-1209, D-1211: the look one regenerate wrote (src/unitart build() fills it). The pose and face lines live in `spec` (its poses, faces). */
export interface UnitLook {
  seed: number;            // the suggestion deal's seed
  look: { look: string; clothes: string; gear: string; colours: { name: string; hex: string; source: number | string }[] };
  carried?: string;        // the one carried noun every pose names (the spec's _kit)
  /** look, clothes, gear: the suggestion's number, 'own' or 'missing'; a pose slot or 'face-<mood>': the pose idea's name, or 'own' */
  sources: Record<string, number | string>;
  spec: Record<string, unknown>; // the E-0206 spec the prompts draw from (src/unitart ArtSpec)
}

/**
 * D-1237: what the relic a unit holds does to it, derived from its mods x the Reliquary's Effectiveness once it works (base syncWorn); never
 * edited by hand (Relic.holder stays the one record of who holds a relic). `skills` and `attrs` in whole tenths (D-0457: +0.5 is 5),
 * `work` a building's share on the unit's own work there (+0.06 a star), `damage` and `hp` shares, `morale` points (a thrall's Terror),
 * `thrifty` the share of its goods it no longer draws.
 */
export interface WornEffect { relic: string; skills: Partial<Record<SkillName, number>>; attrs: Partial<Record<Attr, number>>; work?: Record<string, number>; damage?: number; hp?: number; morale?: number; thrifty?: number }

/** D-1178: a relic Unknown reveals a finished relic (was D-0427's Material). */
export type TicketKind = 'recruit' | 'captive' | 'relic';
/** D-0426 item 4: what a rare find is and where it was found. */
export type FindKind = TicketKind;
export type FindAt = 'drop' | 'reveal' | 'prize';

/** D-0466 item 2: how sure a lean is (P.tickets.strength: Guaranteed 100%, Near sure 99%, Very likely 95%, Likely 80%, Probably 75%,
 *  Maybe 40%). D-0946, D-1068: Likely, Very likely and Near sure are given only (the Kin notices' 80 / 95 / 99%), never dealt. */
export type Strength = 'guaranteed' | 'nearSure' | 'veryLikely' | 'likely' | 'probably' | 'maybe';
/** D-0466 item 1: a lean's group: Skill (with a star) and Trait (any non-skill: race, gender, body). D-1237: a relic ticket has no leans. */
export type LeanGroup = 'Skill' | 'Trait';
/** D-0466: one lean, shown as data (D-0467): (group, name, optional star, strength). `kind` names a Trait lean's kind. */
export interface Lean { group: LeanGroup; name: string; star?: Star; strength: Strength; kind?: 'race' | 'gender' | 'body' }
/** A unit's lean after its reveal (D-0466 item 3): `hit` its strength roll; `got` the star a skill lean's skill landed on (absent: not held). */
export interface LeanResult extends Lean { hit: boolean; got?: Star }

/**
 * D-0466: an Unknown is its leans (shown as chips with strengths, D-0467). A unit ticket's star is computed from its leans, a
 * label only (D-0464 item 2); a relic ticket's star is inherent (the relic's rarity, D-1178). The player-facing text never says
 * "ticket"; `text` is flavor beside the leans.
 */
export interface Ticket {
  id: string;
  kind: TicketKind;
  star: Star;              // unit: computed from the leans (display only); relic: inherent, the relic's star
  level: number;
  leans: Lean[];           // D-0466: rolled first; the reveal keeps them (a floor for a starred lean that applies)
  text: string;            // the kind and star prefix and the flavor line (the AI's or the templates'); never a fact the leans lack (D-0467)
  from: 'inn' | 'quest' | 'market' | 'start' | 'prestige' | 'captiveMarket' | 'contract' | 'faction' | 'event'; // event: D-1103 point 1624 // captiveMarket: D-1068's candidate // contract: a request's loot (D-1097 point 14)
  week: number;
  value?: number;          // D-1098 point 24: a relic ticket from loot carries the budget it took as its value (relics.md: its Value quality)
  faction?: string;        // D-1137: a faction reward's unit ticket (a lane's gift, a faction pull): its unit leans the faction's traits and backgrounds
  where?: string;          // D-1103 point 1236: a quest's Unknown: the quest's place, so the recruit writer knows where the Stranger was found; an event's Unknown: the event's title (point 1624)
  story?: string;          // D-1103 point 1624: an event's Unknown: the event as the player read it, so the recruit writer's bio agrees with it
}

/** D-1237: one rolled mod on a relic: the mod (data RELIC_MOD's id) at its star (half stars). */
export interface RelicMod { mod: string; star: Star }

/**
 * D-1236, D-1237 (relics.md): a relic drops finished from its Unknown: its star (power: how many slots start filled, the cap on its mods'
 * stars and their rarity) and its Value (where it dropped: its price, and the mod types it can roll) come from the ticket; its mods are
 * rolled. Its rarity is its rarest mod's. Its Type and subtype are flavour (its picture; the AI writing it picks the subtype).
 */
export interface Relic {
  id: string;
  name: string;
  type: RelicType;
  /** D-1178 (D-1103 points 696-698): its subtype, flavour only (RELIC_SUBTYPES[type]): the AI writing it picks one, else hashed. */
  subtype?: string;
  star: Star;              // its star (the ticket's)
  value: number;           // its intrinsic value (the ticket's, whole): its price and its Value star (the mod types it opens)
  mods: RelicMod[];        // D-1237: filled slots (P.relic.slots at most), each at its own star; the rest are empty, open to an exalt orb
  holder: string | null;   // D-1179: the unit holding it (null: in the stock): the ONE source of truth for who holds a relic (base's relicOf reads it)
  given?: number;          // D-1179: the week it was given; it works at once (D-1103 point 1033, base's relicWorks)
  text: string;            // its ticket's line, or the AI's flavor line
  found?: { week: number }; // D-0630: the week it was found (the report's rare-relic note); absent for a prize
}

export interface RosterState {
  mercs: Merc[];
  thralls: Merc[];   // D-0428: the shipped captives, in Prison cells
  pens: Merc[];      // D-0428: the captives, free stock in the Captive Yard's pens (captive: true), up to the pen cap
  tickets: Ticket[];       // Unknowns not yet revealed
  hidden?: Record<string, Merc>; // D-0721 part 3: a unit ticket's recruit, rolled before the reveal (its AI calls asked then), by ticket id; never shown
  met: Merc[];             // revealed Strangers waiting for hire / keep / pass (none sells: D-1103 point 1684)
  relics: Relic[];         // every relic owned, held or in the stock
  fallen: GoneCard[];      // D-1121: every unit that went (merc, thrall, captive from the pens) keeps a card; D-0426: 'hunger', a merc who left over Food, D-0449: 'thirst', over Drink (not deaths)
}

// ------------------------------------------------------------ commands (engine/roster)

/** D-1103 point 1446: one line of a talk: the avatar's (`you`) or the unit's, with the face the AI picked for it. */
export interface ChatLine { by: 'you' | 'unit'; text: string; face?: string; week: number }
/** D-1103 point 1446: a unit's talk with the avatar: its lines (the last P.ai.chatKeep kept), the player's context, the memory size in tokens. */
export interface UnitChat { lines: ChatLine[]; context?: string; memory?: number; rev?: number } // rev: point 1545, bumped by each edit or delete (a reply's request id carries it)

export type RosterCommand =
  | { t: 'dismiss'; unit: string }                  // for good; frees its room (D-0291); mercs and thralls
  | { t: 'letGo'; unit: string }                    // a captive in the pens set free, for good, no gold (D-1103 point 1710)
  | { t: 'reveal'; ticket: string }                 // Meet / Identify, instant (D-0304); ticket 'all' reveals every Unknown at once
  | { t: 'hire'; unit: string }                     // a met recruit → a free Dormitory room (D-0300)
  | { t: 'keep'; unit: string }                     // D-0428: a met Stranger from a captive ticket → a free pen, as a captive
  | { t: 'toPens'; unit: string }                   // D-0857 point 1: a thrall back to the pens, free and at once (a free pen)
  | { t: 'pass'; unit: string }                     // let a met Stranger go
  | { t: 'starUp'; unit: string; skill: SkillName } // D-0308, D-0468, D-0474: raise one held skill of a merc or thrall ½★ for gold and goods (the Library first)
  // D-1216: the player's edits, stored as typed, no AI call (free text: outside choices, like theme); any unit on the roster or in the pens
  | { t: 'edit'; merc: string; field: EditField; value: string }
  | { t: 'epithet'; merc: string; milestone: string } // D-1103 point 1284: display this earned title (the player never renames one)
  | { t: 'artDrawn'; merc: string; look: UnitLook; art: ArtSet } // D-1215: a regenerate's result (the server's, async like aiText): waits as artNew
  | { t: 'artKeep'; merc: string; keep: 'new' | 'old' }           // the player's pick while artNew waits (Claude's proposal, unit-art.md section 3)
  | { t: 'lookWritten'; merc: string; edits: LookEdits }           // D-1103 point 1083: a Look only write's whole look, as the unit's look edits (no image; the art stays)
  // D-1103 point 1446: the talk with a unit (free text, outside choices like edit): the avatar says a line (the AI answers), the talk's
  // context and memory size are set, or the talk is cleared
  | { t: 'chat'; unit: string; text: string; act?: boolean } // act: D-1103 point 1456, the avatar does it (stored between asterisks)
  | { t: 'chatSet'; unit: string; context?: string; memory?: number }
  | { t: 'chatClear'; unit: string }
  | { t: 'chatEdit'; unit: string; at: number; text: string } // D-1103 point 1545: a talk's line rewritten (either side's)
  | { t: 'chatDelete'; unit: string; at: number };            // D-1103 point 1545: a talk's line taken out

export type RosterEvent =
  | { t: 'levelUp'; unit: string; level: number; text: string }
  | { t: 'xp'; unit: string; amount: number; skill?: string; text: string }
  // X2: `no` the Unknown's place on the Unknowns list as it stood (the result card's "Ticket #n"), `star` its star (a unit's label from
  // its leans, a relic ticket's inherent star), `level`, `leans` as dealt, `ref` the met Stranger's or the relic's id (pull.ts reads them)
  | { t: 'reveal'; ticket: string; kind: TicketKind; result: string; text: string; no: number; star: Star; level: number; leans: Lean[]; ref: string }
  // D-0426 item 4 (roster/finds.ts): a rare find's reveal moment, pushed beside the event that made it: a rare Unknown come home
  // from a quest or given by an event (`drop`, ref the ticket), a rare reveal (`reveal`, ref the met Stranger or the relic), a Prestige prize (`prize`,
  // ref the ticket or the relic). `headline` is the engine's short line ("A 4★ relic!"); the UIs read the thing by `ref` for its
  // name and AI flavor line as they stand now; `detail` what it was when found (the line to show once it is gone)
  | { t: 'find'; at: FindAt; kind: FindKind; star: number; ref: string; headline: string; detail: string; text: string }
  | { t: 'hire' | 'keep' | 'pass' | 'dismiss' | 'death' | 'leave' | 'toPens'; unit: string; text: string } // D-0426: 'leave', a merc gone over Food; D-0857: 'toPens' a thrall sent back
  | { t: 'enthrall' | 'winOver'; unit: string; text: string; by?: string } // D-1188, D-1244: a captive made a thrall or won over into a merc in its Training Pit conversion; `by` its Trainer
  | { t: 'injury'; unit: string; injury: string; healed?: boolean; fee?: number; short?: number; cause?: string; text: string } // D-1103 point 1407: `cause` the Bandages that lightened it; injury '' with a cause: kept off (a scratch) // D-0662: a heal's treatment fee; `short`: ready to heal, the fee unpaid (healed false)
  | { t: 'wage'; amount: number; gold: number; text: string }
  | { t: 'skillUp'; unit: string; skill: string; level: number; text: string }
  // D-1020: every skill XP gain, and every gain that came to nothing: `gained` the XP the bar took (after the soft star-cap cut),
  // the skill's level and bar after (`need` null at the top level), `why` the source, `slowed` past the star cap (a soft cut),
  // `stop` the D-0390 stop in the player's words ("waits for Brenna's Lv 7", "Morale supports Lv 5"); the report sums them
  | { t: 'skillXp'; unit: string; skill: string; gained: number; level: number; xp: number; need: number | null; why?: SkillXpWhy; slowed?: boolean; stop?: string; text: string }
  | { t: 'starUp'; unit: string; skill: SkillName; from: Star; to: Star; gold: number; text: string } // D-0474: a Skill Star-up bought (its gold, for the bench)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive'; id: string; gold: number; text: string };

/** D-1186 (E-0418 names-spec.md section 5): a unit's epithet ("the Unbroken"), flavor only: its words, why it was earned (the card's line
 *  under it), the week, and its rarity tier (the chronicle's). */
export interface Epithet { word: string; why: string; week: number; rarity: number }
/** D-1103 point 1284: `pooled` while its word is the offline pool's (data/pools/epithets.json), until the report call names it once. */
export interface EarnedEpithet extends Epithet { id: string; pooled?: boolean }

/** D-1186: the names dealt in this game (engine/names): every given name and family name, lower-case, so none comes back; and the one
 *  envoy and the one leader of each faction, the same person all game. */
export interface NamesState {
  given: string[];
  family: string[];
  envoys?: Record<string, FactionPerson>;
  leaders?: Record<string, FactionPerson>;
}
export interface FactionPerson { name: string; gender: string; strand: string }
