// The quest side: the board, the plan (quest + squad), the run node by node, the War Room target and the Market.
// Rules: docs/design/quests.md; fights: combat.md.

import type { BattleMod, DamageType, SkillName } from '../data/content';
import type { EliteMod } from '../data/battleItems';
import type { Item } from './inventory';
import type { Ticket } from './roster';
import type { Foe } from './fight';
import type { HazardKind } from '../data/locations';
import type { DealFaction } from './factions';
import type { QuestThreat } from './events';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'nightmare'; // D-0804: nightmare, the War Room's standing quest

/**
 * One thing loot gave (D-1098, design/loot.md; engine/loot), on a quest's node or in an offer's pay or a box: an Unknown (a recruit, captive
 * or relic ticket), a goods bundle, a consumable or a lootbox. `value`: what it took from the budget (its value x its row's price
 * multiplier, D-1098 point 36); `tier`: its rarity tier, 0 Common .. 12 Mythic++ (the row's cell it was drawn from).
 */
export type Drop =
  | { kind: 'ticket'; ticket: Ticket; value: number; tier: number }
  | { kind: 'goods'; good: string; qty: number; value: number; tier: number }
  | { kind: 'item'; item: Item; value: number; tier: number }
  | { kind: 'box'; box: Lootbox; value: number; tier: number };

/**
 * D-1099: a lootbox, opened the moment it is won (never held). Its contents are a loot pull on its worth, pre-rolled when it is dealt
 * (D-0720's preload) and hidden until it opens; `gold` the remainder no row took; `best` the best content's rarity tier (the reveal).
 */
export interface Lootbox { star: number; worth: number; contents: Drop[]; gold: number; best: number; prestige?: { at: number; standing: string } } // prestige: a Prestige box rung's, the milestone its reveal opens with (D-1102 point 9)

/** D-1103 points 153-156 (R101): the reward check's prize: the quest's most valuable loot piece, taken out of its reward, or gold (30% of
 *  the budget, P.quest.prizeGold, when the reward has no piece). A pass banks it; a fail loses it. */
export type CheckPrize = { kind: 'drop'; drop: Drop } | { kind: 'gold'; amount: number };

/**
 * The line's nodes (D-0305). D-1103 points 153-154: a fight pays gold only (banked as it is won); a check is the reward check (its
 * `prize`) or a deterrent (prize null: a hazard; its fail costs each merc P.foes.fightShare of its max HP, or ends the quest when
 * `ends`); the treasure node after the last fight holds the rest of the reward (no roll: reaching it banks it).
 */
export type QuestNode =
  // gold banked when the fight is won (D-1103 point 154: gold only); E-0387: `line` its foes as dealt with the card (fight/foes.ts dealLine;
  // names from the card's, makeFoes), `elite` an elite leads it (easy's one fight; hard and nightmare every normal fight; medium's first at P.foes.mediumElite).
  // D-1114: `room` the room slug it plays in (the quest's LOCATION, Quest.place); `extra` the boon hazards' extra budget on it (point 210:
  // a Healing check after it, a Strengthen before it): its foes' HP × (1 + extra), makeFoes
  | { kind: 'fight'; foes: number; boss: boolean; gold: number; elite?: boolean; line?: Foe[]; room?: string; extra?: number }
  // D-1114: `place` the curio's name, `curio` its slug, `room` the room it stands in; a hazard (prize null) has its `hazard` kind and `h`,
  // the effect's fraction as applied (Injure, Healing: h × P.foes.fightShare of max HP; Strengthen, Weaken: the squad's damage × or ÷
  // (1 + h) in the next fight, converted next to the boss). `ends`: a Gate (its fail ends the quest). A hand-built node with no `hazard`
  // reads as a Gate when `ends`, else an Injure at h 1 (hazardOf)
  | { kind: 'check'; skill: SkillName; place: string; prize: CheckPrize | null; ends: boolean; room?: string; curio?: string; hazard?: HazardKind; h?: number }
  | { kind: 'treasure'; gold: number; drops: Drop[]; room?: string }; // room: the boss room (D-1114)

/**
 * D-1103 points 155, 248, 287-289 (D-1114): where a quest plays, dealt with the card by the engine (the AI only narrates): its location type
 * (weighted by the enemy type's leaning, data/locations.ts), its LOCATION (that pair's name), ONE weather for the whole quest (evenly over the
 * type's kinds, clear among them; a quest event's weather wins), and the hour it starts (0-23; the UI shifts the light gently room to room).
 */
// dir: the LOCATION's id (D-1103 point 339). home: a raid on the base (D-1103 points 887-888), fought in the hold's own rooms (each node's
// room a building's name); the dealt LOCATION stays for its curios, weather and region only, never a map pin or a walk.
export interface QuestPlace { locationType: string; location: string; dir: string; weather: string; hour: number; home?: true }

/** One quest card (quests.md "The quest card"). */
export interface Quest {
  id: string;
  difficulty: Difficulty;
  level: number;
  size: 1 | 2 | 3;         // squad size, set on the card (D-0293)
  place: QuestPlace;       // D-1114: the location type, LOCATION, weather and starting hour (dealt with the card)
  foeType: string;         // E-0387 (D-1103 points 144-152): the enemy type (data/foes.ts ENEMY_TYPES); its Weak / Resist are the card's
  foeRoll?: number;        // R96: the quest's ±5% roll on its foes' budget (P.foes.questRoll)
  weak: DamageType | null;
  resist: DamageType | null;
  immune: boolean;         // D-0310's Immune; never dealt since D-1000 (always false); D-1185: Resist is a flat x0.5 (P.fight.typeResist)
  mods: BattleMod[];       // the fights' battle mods (D-0295)
  nodes: QuestNode[];      // the line, in order; the last fight holds the boss (D-0305)
  wp: number;              // D-1019: a merc's WP the card was dealt at (BASE WP at its level × (1 + the War Room's Effectiveness)): its budget and its items' upkeep read it
  budget: number;          // value budget (D-0305, D-1019): drops + gold add up to it as generated
  title: string;
  hook: string;
  foeNames: string[];      // 2–3 foe names (AI or fallback, D-0310)
  bossName: string;
  targeted: boolean;       // carries the War Room's wanted drop (D-0305)
  stands?: number;         // D-0804: a nightmare quest: the last week it stands on the board (dealt once, kept until a squad is sent on it or this week ends, D-0828)
  eased?: number;          // D-0750: threat levels taken off the world level for this board (no quest sent for that many weeks; never below Lv 1)
  deal?: QuestDeal;        // what the engine dealt for the quest card call (D-0310); the engine's own picks stand without the AI
  // D-0406: the week's event stamped on the card when the board is made (Quest Danger / Boon); absent = no change
  foeMult?: number;        // foes' HP and damage factor (D-1126: the quest conditions' shares added: Blood Moon 1.4, a regional danger 1.25)
  foeExtra?: number;       // extra foes in every fight, at the same strength each (D-1126: none deal one now; Blood Moon's was cut, D-1103 point 478)
  goldMult?: number;       // the quest's gold factor (D-1126: a regional boon 1.25)
  rewardMult?: number;     // D-1126 (point 478): the card's reward (its loot budget) factor: a danger raises it by its foes' share (Blood Moon 1.4, Dread Fog 1.3)
  conds?: string[];        // D-1126: the conditions stamped on the card, by name (the card's "why")
  elite?: EliteMod;        // D-0982: a nightmare quest's one elite mod (softened by its T4 item, never removed)
  faction?: DealFaction;   // D-1124: a faction quest's faction, envoy, weird mod and free favour (absent: "No faction")
  threat?: QuestThreat;    // D-1127: a threat card (a raid, a debtor's raid, the escape attempt): one try, a deadline, a consequence
}

/** D-0310: the quest card's deals (the AI picks from these) and its word atoms (variety, hashed from the id, never the rng). */
export interface QuestDeal {
  mods: BattleMod[];       // battle mods dealt (about 4); the card holds mods.length of them
  skills: SkillName[];     // the checks' skills as the engine picked them (D-1103 point 155: the engine picks, the card call narrates)
  pairs: ([DamageType, DamageType] | null)[]; // Unknown only: Weak/Resist pairs dealt, null = none
  place: string;           // a place word
  atoms: string[];         // two keyword atoms
}

/** D-0358: speaker IDs are mercs, or "actor" for the actual check performer (a `before` line only). */
export interface SpeechLine { speaker: string; text: string; face?: string } // face: D-1159, the AI's pick of the speaker's expression (stored; the stage shows sprites)
/** D-0358, D-0599: a node's bubbles: `before` from the run call's before lines (said as if it knows nothing of the outcome; D-1191: one call at departure), `after` from the departure
 *  call written from the foreseen facts (absent: the stock lines for the facts as they played, quest/dialogue.ts stockAfter). */
export interface EncounterDialogue {
  before: SpeechLine[];
  after?: SpeechLine[];
}

/**
 * D-0599: what one node did, recorded as it played (Run.facts) and on the foreseeing copy (Run.foreseen): flavor's input only, no
 * rule reads it. Fights: the outcome; who went down (their injury), who dealt the most damage (`top`, its share of
 * the squad's) and took the most (`tank`); the survivor left lowest (`close`, its HP share, under P.ai.closeCall); `flawless` when
 * nobody went down or ended under P.ai.flawless; `slow` when the clock started; `killer` who struck the boss down. Checks: who
 * tried, whether it passed, whether the fail ended the quest. `items` (designer 2026-11-20: "mercs can comment on the battle items
 * they bring too, esp. when they trigger"): the packed battle items that took effect there, by their carrier (a once-a-quest item
 * used up, an attack item's shot, a poison's damage, the Map on its carrier's check); absent when none did.
 */
export interface NodeFacts {
  index: number; kind: 'fight' | 'check';
  prize?: boolean;         // a check: the reward check (its prize won or lost), else a hazard
  outcome?: 'win' | 'wipe' | 'stall';
  down?: { unit: string; injury: string }[];
  top?: { unit: string; share: number }; tank?: string; close?: { unit: string; share: number };
  flawless?: boolean; slow?: boolean; quick?: boolean; killer?: string; // quick: D-1103 point 1176, a won fight over in moments
  skill?: string; actor?: string; passed?: boolean; ends?: boolean;
  hazard?: HazardKind; injury?: string; // D-1114: a hazard check's kind; a failed Wound's injury on the actor
  items?: { unit: string; item: string }[];
  moment?: Moment; // D-1103 point 1155: the fight's one notable moment the lines may speak of (quest/moments.ts)
}
/** D-1103 point 1155: a fight's notable moments. felled: one action struck down `n` foes; sweep: one action hit `n` foes; ward: `unit`'s
 *  ward took a blow meant for `to`; save: `unit` healed `to` about to fall; crit: a perfect blow struck a foe down (`boss` the boss);
 *  streak: `unit` struck down `n` foes in the fight; dot: a foe `unit` left burning (its `type`) died of it; last: `unit`, badly hurt,
 *  struck down the last foe; blow: one huge blow nearly felled `unit`, who kept fighting. `move` the merc's ability name; `size` the
 *  candidate's own size (dealing only). */
export type MomentKind = 'felled' | 'sweep' | 'ward' | 'save' | 'crit' | 'streak' | 'dot' | 'last' | 'blow' | 'brink' | 'foecrit';
export interface Moment { kind: MomentKind; unit: string; to?: string; n?: number; move?: string; boss?: boolean; type?: string; size?: number; fell?: boolean }
/** D-0599: the run foreseen at departure (the whole quest played on a copy): each node's facts and how it ends. */
export interface Foreseen {
  nodes: NodeFacts[];
  at: number;              // the run's `at` when it ended (the nodes played)
  result: RunResult;
  gold: 'full' | 'part' | 'none'; // the gold banked against the quest's whole purse
  finds: string[];         // what was found, in words: "a fine recruit", "Timber"
}

/** The week's pick: the quest and its squad in order (front first). quest null = no quest (skip). */
export interface Plan {
  quest: string | null; squad: string[];
  items?: Record<string, string>; // D-0993: the battle item each merc packs (merc id -> data/battleItems id); absent or none: an empty slot
}

export type RunResult = 'win' | 'retreat' | 'wipe' | 'failed'; // 'retreat': a fight ran past the hard stop and the squad pulled back (D-0561 item 6; D-0730: never the player's)

/**
 * One check as it resolved (the Reward screen's checks summary): the node's index, its skill, the merc who tried it, the odds,
 * the outcome, and whether that outcome ended the quest (a failed check whose fail is "the quest fails"). Display only.
 */
export interface CheckResult {
  node: number; skill: string; unit: string; chance: number; pass: boolean; ends: boolean;
  place?: string; prize?: string; hurt?: number; // place: the curio's name; prize: the reward check's prize in words; hurt: an Injure's fail, the share of max HP off each merc
  // D-1114: a hazard's kind and h as applied, and what it did in words ("the squad heals 84 HP", "−9% damage next fight"); `healed` a
  // Healing pass's HP given back (the squad's total), `buff` the squad's damage factor set for the next fight, `injury` a Wound's injury
  curio?: string; room?: string; hazard?: HazardKind; h?: number; effect?: string; healed?: number; buff?: number; injury?: string;
}

/** A quest in progress (and, once ended, the Reward screen's record). */
export interface Run {
  quest: Quest;
  squad: string[];         // ids in order; the front is the first living one (D-0296)
  at: number;              // next node index
  hp: Record<string, number>; // HP carries between fights (D-0293); a downed merc comes back at 1 (D-0305)
  banked: { gold: number; goods: Record<string, number>; tickets: Ticket[]; items?: Item[]; boxes?: Lootbox[] }; // items: a consumable won; boxes: the lootboxes opened on the way (their contents banked with the rest, D-1099)
  fightsWon: number;
  named?: boolean;     // D-1103 point 1187: the run call named its foes
  injuries: Record<string, string[]>; // injuries taken this run, by merc
  skillUse: Record<string, string[]>; // skills used per merc (skill XP, D-0298)
  log: string[];           // the run's lines (text UI log)
  result: RunResult | null;
  dialogue?: Record<string, EncounterDialogue>; // D-0358: selected nodes; optional for older saves
  facts?: NodeFacts[];     // D-0599: each node's facts as it played (flavor only)
  foreseen?: Foreseen;     // D-0599: the run as foreseen at departure (the second run call's input); absent on the foreseeing copy
  paid?: number | null;    // gold paid home at banking, after the wipe cut, squad CHA and Temperate/Greedy (D-0298); the Reward screen
  // the gold's steps at banking (the Reward screen's tip): paid = banked.gold × omens (Favourable Omens, D-0406) × cha (the squad's CHA
  // and traits, D-0298); the drops come home whole, as dealt
  payout?: { cha: number; omens: number };
  checks?: CheckResult[];  // each check as it resolved, in node order (the Reward screen's summary); optional for older saves
  intro?: SpeechLine[]; // D-1075: the squad's words on the quest as it sets out (the run call's; absent: the stock lines)
  comments?: Record<string, RewardComment>; // the departure call's Reward line per merc (designer 2026-11-09, D-0599); absent: the hashed stock line (rewardComment)
  items?: Record<string, string>; // D-0977, D-0993: the battle items packed at departure (merc id -> item id), their upkeep paid that week
  upkeep?: Record<string, number>; // the goods those items took (good -> units), drawn as the week resolves
  spent?: Record<string, boolean>; // a once-a-quest item (Healing draught, Smelling salts) used up, by merc
  eased?: Record<string, boolean>; // D-1103 point 1407: a merc whose Bandages made an injury half a star lighter (or kept a 1★ one off) this quest
  soft?: boolean;          // D-0990: the squad packed the elite mod's softener: it is softened for the whole squad all quest
  right?: number;          // how many packed items answer a trait of the card at departure (the bench's with/without right items)
  buff?: number;           // D-1114: the squad's damage factor for the next fight (a Strengthen passed × (1 + h), a Weaken failed ÷ (1 + h)); cleared by that fight
  favour?: string[];       // D-1124: a won faction quest's free favour as paid (the report's lines)
  tally?: Record<string, MercTally>; // D-1117: each merc's fights summed over the quest (the homecoming's part and the reward screen's recap; display only)
}

/** D-1117 (D-1103 points 182, 186): one merc's quest in numbers, summed over its fights (FightStat) with the foes it struck down. Display only. */
export interface MercTally { dealt: number; taken: number; healed: number; kills: number }

/** D-0599: a merc's Reward-screen comment (flavor only, D-0467): `end` for the ending foreseen. */
export interface RewardComment { end?: string; face?: string } // face: D-1159, the AI's pick with its end line (the homecoming card's face)

/** D-0305: War Room reward targeting (T2); a standing setting read when the week ends. D-1103 point 1024: relics too (was never, D-0426 item 4).
 *  D-1099 point 6: a ticked kind is a lean: it multiplies its loot row's weight by P.loot.leanMult (D-1099 point 17; the Super lean P.loot.superLeanMult) (the wanted good is gone). */
export type TargetKind = 'gold' | 'recruit' | 'captive' | 'relic' | 'goods';
/** D-1103 point 1116 (the designer: "at T2 war room, also unlock for quests the abilityt o disable rewards. can only disable one. the
 *  "probability" is spread over the rest."): `off`, one kind the board's quests never pay (its loot row out of every draw, Gold: no Gold draw). */
export interface WarRoomTarget { kinds: TargetKind[]; off?: TargetKind | null }

/**
 * A Market ware (D-0300, D-0305): an Unknown or a goods bundle at a markup. D-0329: `needsTrader` wares sell only with a
 * Trader at work (the full stall, premium tickets among them); a standing good's `small` is its bundle without one.
 */
export interface QuestState {
  board: Quest[];          // easy and medium, the hard with the War Room's Hard quests upgrade, then a standing nightmare (D-0804)
  plan: Plan;
  run: Run | null;         // the quest in progress, or the last one until next week's board (Reward screen)
  target: WarRoomTarget;
  mix?: Difficulty;        // D-1103 point 1244: the War Room's quests dealt, picked on its card (absent: the top mix its upgrades open; board.ts boardMix)
  completed: number;       // quests won (the Guild Hall's bonus stat)
  skipped?: number;        // D-0750: weeks in a row ended with no quest sent (absent: 0); next week's board eases one threat level a week
  pair?: boolean;          // D-1103 point 925: the easy squad's one-off switch to 2 (on once the manpower in use reaches P.quest.squadManpower)
}

// ------------------------------------------------------------ commands (engine/quest)

export type QuestCommand =
  | { t: 'selectQuest'; quest: string }                         // board: pick a card (then the squad)
  | { t: 'squad'; unit: string; op: 'add' | 'remove' | 'up' }   // squad picker, in order
  | { t: 'packItem'; unit: string; item: string | null }        // D-0993: a squad merc's battle item (null: the empty slot)
  | { t: 'fillSquad' }
  | { t: 'confirmPlan' }                                        // board → base grid with this quest and squad
  | { t: 'skipQuest' }                                          // D-0305: no quest; board → base grid
  | { t: 'go' } | { t: 'goAll' }                                // run: the next node / every node (ui-ai.md Open details)
  | { t: 'target'; kind: TargetKind; on: boolean } // War Room T2 (D-0305; D-0426 item 4: no relic; D-1099 point 6: a lean on its row)
  | { t: 'boardMix'; mix: Difficulty }            // D-1103 point 1244: the War Room's quests dealt from next week (a mix its upgrades opened)
  | { t: 'targetOff'; kind: TargetKind | null }     // D-1103 point 1116: War Room T2, the one kind the board's quests skip (null: none)
  | { t: 'buyGoodsMany'; goods: Record<string, number> }        // D-1103 point 1520: the Stock up button's order, each good bought as far as the gold goes
  | { t: 'buyGoods'; good: string; qty: number }               // D-1138: any amount of a good on the stall (outside the choices: any qty)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive' | 'ticket'; id: string }; // always works (D-0301, D-0320); captive: D-0428

export type QuestEvent =
  | { t: 'speech'; unit: string; line: string; index: number; moment: 'intro' | 'before' | 'after'; text: string } // intro: D-1075, as the squad sets out
  | { t: 'board'; text: string }
  | { t: 'depart'; quest: string; text: string }
  | { t: 'sendOff'; quest: string; unit: string; line: string; text: string } // D-1117 (point 182): the squad is sent from the board: the front merc's shout, SENT

  | { t: 'node'; index: number; kind: 'fight' | 'check' | 'treasure'; text: string }
  | { t: 'check'; skill: string; unit: string; chance: number; passed: boolean; text: string; item?: string; xp?: number } // D-1119: item, the Map on its carrier's check (display only); point 1516: xp, the skill XP it adds now (display only)
  | { t: 'drop'; drop: Drop; text: string }
  | { t: 'box'; box: Lootbox; text: string }   // D-1099: a lootbox opened (both UIs' reveal)
  | { t: 'questEnd'; result: RunResult; gold: number; text: string }
  | { t: 'market'; text: string };
