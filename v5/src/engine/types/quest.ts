// The quest side: the board, the plan (quest + squad), the run node by node, the War Room target and the Market.
// Rules: docs/design/quests.md; fights: combat.md.

import type { BattleMod, DamageType, Family, SkillName, StarredMod } from '../data/content';
import type { EliteMod } from '../data/battleItems';
import type { Item } from './inventory';
import type { Ticket } from './roster';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'nightmare'; // D-0804: nightmare, the War Room's standing quest

/** A drop on a node (D-0305): an Unknown or a goods bundle. `value` is in the one value unit (gold) for the budget. */
export type Drop =
  | { kind: 'ticket'; ticket: Ticket; value: number }
  | { kind: 'goods'; good: string; qty: number; value: number }; // value counted at the goods discount (quests.md)

/** D-0305: a check's outcome is only one of these; no effect reaches a later fight. amount: gold added or removed. */
export interface CheckOutcome { kind: 'grow' | 'shrink' | 'fail'; amount: number }

export type QuestNode =
  | { kind: 'fight'; foes: number; boss: boolean; gold: number; drop: Drop | null } // gold banked when the fight is won
  | { kind: 'check'; skill: SkillName; pass: CheckOutcome; fail: CheckOutcome; drop: Drop | null };

/** One quest card (quests.md "The quest card"). */
export interface Quest {
  id: string;
  difficulty: Difficulty;
  level: number;
  size: 1 | 2 | 3;         // squad size, set on the card (D-0293)
  family: Family;
  weak: DamageType | null;
  resist: DamageType | null;
  immune: boolean;         // D-0310's Immune; D-1000: folded into Resist's top stars, so never dealt now (always false)
  mods: BattleMod[];       // the fights' battle mods (D-0295)
  stars?: Partial<Record<StarredMod, number>>; // D-1000: each starred mod's star (every dealt mod's, so an AI swap keeps one) and the Resist's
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
  foeMult?: number;        // foes' HP and damage factor (Foul Weather 1.25, Blood Moon 1.4, Hero's Welcome 0.85)
  foeExtra?: number;       // extra foes in every fight (Blood Moon 1), at the same strength each
  goldMult?: number;       // the quest's gold factor (Favourable Omens 1.25)
  elite?: EliteMod;        // D-0982: a nightmare quest's one elite mod (softened by its T4 item, never removed)
  itemDrop?: Item;         // D-0996: a hard or nightmare quest's consumable, banked on a win (on top of the pay)
  pay?: QuestPay;          // the card's whole reward for a full win (its kind, gold, materials), set when the card is made (quest/pay.ts cardPay); absent: split when read
}

/**
 * A card's reward for a full win, before the squad's CHA and traits (the designer, 2026-11-20: the card says it all, e.g. "50 gold,
 * 3 wood"; some cards all gold, some gold and materials, most at least half gold): `kind`, dealt when the card is made; `gold`;
 * `materials`, its tier's build materials (good -> units). `of`: the card's fights' gold the reward stands for (before omens): a run
 * pays its banked gold's share of it (quest/pay.ts).
 */
export type RewardKind = 'gold' | 'materials';
export interface QuestPay { kind: RewardKind; of: number; gold: number; materials: Record<string, number> }

/** A run's reward as banked: `share` of the card's reward (its banked gold over the card's), × `cha` (the squad's CHA and traits). */
export interface RunPay { share: number; cha: number; gold: number; materials: Record<string, number> }

/** D-0310: the quest card's deals (the AI picks from these) and its word atoms (variety, hashed from the id, never the rng). */
export interface QuestDeal {
  mods: BattleMod[];       // battle mods dealt (about 4); the card holds mods.length of them
  skills: SkillName[];     // check skills dealt (about 5); the checks take from them in order
  pairs: ([DamageType, DamageType] | null)[]; // Unknown only: Weak/Resist pairs dealt, null = none
  place: string;           // a place word
  atoms: string[];         // two keyword atoms
  gate?: SkillName[];      // D-0721: the dealt skills the board's squad passes at least P.quest.gateMinChance; a quest-ending check takes one of these
}

/** D-0358: speaker IDs are mercs, or "actor" for the actual check performer (a `before` line only). */
export interface SpeechLine { speaker: string; text: string }
/** D-0358, D-0599: a node's bubbles: `before` from the plan-time call (it knows nothing of the outcome), `after` from the departure
 *  call written from the foreseen facts (absent: the stock lines for the facts as they played, quest/dialogue.ts stockAfter). */
export interface EncounterDialogue {
  before: SpeechLine[];
  after?: SpeechLine[];
}

/**
 * D-0599: what one node did, recorded as it played (Run.facts) and on the foreseeing copy (Run.foreseen): flavor's input only, no
 * rule reads it. Fights: the outcome; who went down (their injury, `dead` the 4th), who dealt the most damage (`top`, its share of
 * the squad's) and took the most (`tank`); the survivor left lowest (`close`, its HP share, under P.ai.closeCall); `flawless` when
 * nobody went down or ended under P.ai.flawless; `slow` when the clock started; `killer` who struck the boss down. Checks: who
 * tried, whether it passed, whether the fail ended the quest. `items` (designer 2026-11-20: "mercs can comment on the battle items
 * they bring too, esp. when they trigger"): the packed battle items that took effect there, by their carrier (a once-a-quest item
 * used up, an attack item's shot, a poison's damage, the Map on its carrier's check); absent when none did.
 */
export interface NodeFacts {
  index: number; kind: 'fight' | 'check';
  outcome?: 'win' | 'wipe' | 'stall';
  down?: { unit: string; injury: string; dead: boolean }[];
  top?: { unit: string; share: number }; tank?: string; close?: { unit: string; share: number };
  flawless?: boolean; slow?: boolean; killer?: string;
  skill?: string; actor?: string; passed?: boolean; ends?: boolean;
  items?: { unit: string; item: string }[];
}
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
export interface CheckResult { node: number; skill: string; unit: string; chance: number; pass: boolean; ends: boolean }

/** A quest in progress (and, once ended, the Reward screen's record). */
export interface Run {
  quest: Quest;
  squad: string[];         // ids in order; the front is the first living one (D-0296)
  at: number;              // next node index
  hp: Record<string, number>; // HP carries between fights (D-0293); a downed merc comes back at 1 (D-0305)
  banked: { gold: number; goods: Record<string, number>; tickets: Ticket[]; items?: Item[] }; // items: D-0996, a consumable won
  fightsWon: number;
  injuries: Record<string, string[]>; // injuries taken this run, by merc
  deaths: string[];
  skillUse: Record<string, string[]>; // skills used per merc (skill XP, D-0298)
  log: string[];           // the run's lines (text UI log)
  result: RunResult | null;
  dialogue?: Record<string, EncounterDialogue>; // D-0358: selected nodes; optional for older saves
  facts?: NodeFacts[];     // D-0599: each node's facts as it played (flavor only)
  foreseen?: Foreseen;     // D-0599: the run as foreseen at departure (the second run call's input); absent on the foreseeing copy
  paid?: number | null;    // gold paid home at banking: the banked share of the card's gold × the squad's CHA and traits (D-0298); the Reward screen
  payout?: RunPay;         // the card's reward as paid at banking (its gold is `paid`), the drops apart (`banked`)
  checks?: CheckResult[];  // each check as it resolved, in node order (the Reward screen's summary); optional for older saves
  intro?: SpeechLine[]; // D-1075: the squad's words on the quest as it sets out (the plan-time call's; absent: the stock lines)
  comments?: Record<string, RewardComment>; // the departure call's Reward line per merc (designer 2026-11-09, D-0599); absent: the hashed stock line (rewardComment)
  items?: Record<string, string>; // D-0977, D-0993: the battle items packed at departure (merc id -> item id), their upkeep paid that week
  upkeep?: Record<string, number>; // the goods those items took (good -> units), drawn as the week resolves
  spent?: Record<string, boolean>; // a once-a-quest item (Healing draught, Smelling salts) used up, by merc
  soft?: boolean;          // D-0990: the squad packed the elite mod's softener: it is softened for the whole squad all quest
  right?: number;          // how many packed items answer a trait of the card at departure (the bench's with/without right items)
}

/** D-0599: a merc's Reward-screen comment (flavor only, D-0467): `end` for the ending foreseen. */
export interface RewardComment { end?: string }

/** D-0305: War Room reward targeting (T2); a standing setting read when the week ends. D-0426 item 4: never a Material (a rare find). */
export type TargetKind = 'gold' | 'recruit' | 'captive' | 'goods';
export interface WarRoomTarget { kinds: TargetKind[]; good: string | null }

/**
 * A Market ware (D-0300, D-0305): an Unknown or a goods bundle at a markup. D-0329: `needsTrader` wares sell only with a
 * Trader at work (the full stall, premium tickets among them); a standing good's `small` is its bundle without one.
 */
export interface Ware {
  id: string; kind: 'ticket' | 'goods'; ticket: Ticket | null; good: string | null; qty: number; price: number; sold: boolean;
  needsTrader: boolean; premium: boolean; small: { qty: number; price: number } | null;
}

export interface QuestState {
  board: Quest[];          // easy and medium, the hard with the War Room's Hard quests upgrade, then a standing nightmare (D-0804)
  plan: Plan;
  run: Run | null;         // the quest in progress, or the last one until next week's board (Reward screen)
  target: WarRoomTarget;
  captiveSale?: Ware;      // D-1068: the Captive Market's candidate this week (a captive Unknown at its sale value, no markup); absent: none
  market: Ware[];          // the week's stall (~7 wares, D-0320)
  completed: number;       // quests won (the Guild Hall's bonus stat)
  skipped?: number;        // D-0750: weeks in a row ended with no quest sent (absent: 0); next week's board eases one threat level a week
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
  | { t: 'target'; kind: TargetKind; on: boolean } // War Room T2 (D-0305; D-0426 item 4: no Material)
  | { t: 'targetGood'; good: string | null }
  | { t: 'passCaptive' }                                       // D-1068: let the Captive Market's candidate go
  | { t: 'buyWare'; ware: string }                              // the small stock, or the full stall with a Trader at work (D-0300, D-0329)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive' | 'material' | 'ticket'; id: string }; // always works (D-0301, D-0320); captive: D-0428

export type QuestEvent =
  | { t: 'speech'; unit: string; line: string; index: number; moment: 'intro' | 'before' | 'after'; text: string } // intro: D-1075, as the squad sets out
  | { t: 'board'; text: string }
  | { t: 'depart'; quest: string; text: string }
  | { t: 'node'; index: number; kind: 'fight' | 'check'; text: string }
  | { t: 'check'; skill: string; unit: string; chance: number; passed: boolean; text: string }
  | { t: 'drop'; drop: Drop; text: string }
  | { t: 'questEnd'; result: RunResult; gold: number; text: string }
  | { t: 'market'; text: string };
