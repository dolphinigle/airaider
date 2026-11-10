// The quest side: the board, the plan (quest + squad), the run node by node, the War Room target and the Market.
// Rules: docs/design/quests.md; fights: combat.md.

import type { BattleMod, DamageType, Family, SkillName } from '../data/content';
import type { Star, Ticket } from './roster';

export type Difficulty = 'easy' | 'medium' | 'hard';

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
  star: Star;
  size: 1 | 2 | 3;         // squad size, set on the card (D-0293)
  family: Family;
  weak: DamageType | null;
  resist: DamageType | null;
  immune: boolean;         // the Resist is Immune (rare, hard quests; D-0310)
  mods: BattleMod[];       // the fights' battle mods (D-0295)
  nodes: QuestNode[];      // the line, in order; the last fight holds the boss (D-0305)
  budget: number;          // value budget (D-0305): drops + gold add up to it as generated
  title: string;
  hook: string;
  foeNames: string[];      // 2–3 foe names (AI or fallback, D-0310)
  bossName: string;
  targeted: boolean;       // carries the War Room's wanted drop (D-0305)
  deal?: QuestDeal;        // what the engine dealt for the quest card call (D-0310); the engine's own picks stand without the AI
  // D-0406: the week's event stamped on the card when the board is made (Quest Danger / Boon); absent = no change
  foeMult?: number;        // foes' HP and damage factor (Foul Weather 1.25, Blood Moon 1.4, Hero's Welcome 0.85)
  foeExtra?: number;       // extra foes in every fight (Blood Moon 1), at the same strength each
  goldMult?: number;       // the quest's gold factor (Favourable Omens 1.25)
}

/** D-0310: the quest card's deals (the AI picks from these) and its word atoms (variety, hashed from the id, never the rng). */
export interface QuestDeal {
  mods: BattleMod[];       // battle mods dealt (about 4); the card holds mods.length of them
  skills: SkillName[];     // check skills dealt (about 5); the checks take from them in order
  pairs: ([DamageType, DamageType] | null)[]; // Unknown only: Weak/Resist pairs dealt, null = none
  place: string;           // a place word
  atoms: string[];         // two keyword atoms
}

/** The AI's lines for a run (D-0309), shown beside the engine's lines as the run plays. {m}: the merc who tries a check. */
export interface RunText {
  start: string;
  nodes: { line: string; pass?: string; fail?: string }[];
  win: string; retreat: string; wipe: string;
}

/** D-0358: speaker IDs are mercs, or "actor" for the actual check performer. */
export interface SpeechLine { speaker: string; text: string }
export interface EncounterDialogue {
  before: SpeechLine[];
  win?: SpeechLine[];
  pass?: SpeechLine[];
  fail?: SpeechLine[];
}

/** The week's pick: the quest and its squad in order (front first). quest null = no quest (skip). */
export interface Plan { quest: string | null; squad: string[] }

export type RunResult = 'win' | 'retreat' | 'wipe' | 'failed';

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
  banked: { gold: number; goods: Record<string, number>; tickets: Ticket[] };
  fightsWon: number;
  injuries: Record<string, string[]>; // injuries taken this run, by merc
  deaths: string[];
  skillUse: Record<string, string[]>; // skills used per merc (skill XP, D-0298)
  log: string[];           // the run's lines (text UI log)
  result: RunResult | null;
  dialogue?: Record<string, EncounterDialogue>; // D-0358: selected nodes; optional for older saves
  text?: RunText;          // the run call's lines (D-0309); absent = the engine's lines alone
  paid?: number | null;    // gold paid home at banking, after the wipe cut, squad CHA and Temperate/Greedy (D-0298); the Reward screen
  checks?: CheckResult[];  // each check as it resolved, in node order (the Reward screen's summary); optional for older saves
  comments?: Record<string, RewardComment>; // the run call's Reward line per merc (designer 2026-11-09); absent: the hashed stock line (rewardComment)
}

/** A merc's short Reward-screen comment for each way a run ends (flavor only, D-0467): `win` a cleared quest, `loss` the rest. */
export interface RewardComment { win?: string; loss?: string }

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
  board: Quest[];          // exactly three: easy, medium, hard (D-0305)
  plan: Plan;
  run: Run | null;         // the quest in progress, or the last one until next week's board (Reward screen)
  target: WarRoomTarget;
  market: Ware[];          // the week's stall (~7 wares, D-0320)
  completed: number;       // quests won (the Guild Hall's bonus stat)
}

// ------------------------------------------------------------ commands (engine/quest)

export type QuestCommand =
  | { t: 'selectQuest'; quest: string }                         // board: pick a card (then the squad)
  | { t: 'squad'; unit: string; op: 'add' | 'remove' | 'up' }   // squad picker, in order
  | { t: 'fillSquad' }
  | { t: 'confirmPlan' }                                        // board → base grid with this quest and squad
  | { t: 'skipQuest' }                                          // D-0305: no quest; board → base grid
  | { t: 'go' } | { t: 'goAll' }                                // run: the next node / every node (ui-ai.md Open details)
  | { t: 'retreat'; at?: number }                              // D-0305: any time in a run, never asked; at = the second the next fight is cut at (D-0326)
  | { t: 'target'; kind: TargetKind; on: boolean } // War Room T2 (D-0305; D-0426 item 4: no Material)
  | { t: 'targetGood'; good: string | null }
  | { t: 'buyWare'; ware: string }                              // the small stock, or the full stall with a Trader at work (D-0300, D-0329)
  | { t: 'sell'; kind: 'relic' | 'thrall' | 'captive' | 'material' | 'ticket'; id: string }; // always works (D-0301, D-0320); captive: D-0428

export type QuestEvent =
  | { t: 'speech'; unit: string; line: string; index: number; moment: 'before' | 'after'; text: string }
  | { t: 'board'; text: string }
  | { t: 'depart'; quest: string; text: string }
  | { t: 'node'; index: number; kind: 'fight' | 'check'; text: string }
  | { t: 'check'; skill: string; unit: string; chance: number; passed: boolean; text: string }
  | { t: 'drop'; drop: Drop; text: string }
  | { t: 'questEnd'; result: RunResult; gold: number; text: string }
  | { t: 'market'; text: string };
