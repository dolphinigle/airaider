// Core types: GameState, the weekly path (phase + screen), Choice, Command and GameEvent unions, the week report and the
// per-week history the bench reads. Each system's own shapes live in its file (base.ts, roster.ts, quest.ts, fight.ts, text.ts).
// Everything is plain JSON (ARCHITECTURE.md rule 2): no classes, Maps, Sets, functions or undefined-only fields.

import type { RngState } from '../rng';
import type { BaseCommand, BaseEvent, BaseState, RungPaid, Stock } from './base';
import type { Merc, NamesState, RosterCommand, RosterEvent, RosterState, Ticket } from './roster';
import type { Lootbox, Quest, QuestCommand, QuestEvent, QuestState } from './quest';
import type { FightEvent } from './fight';
import type { AiState, EpithetNaming, TextCommand } from './text';
import type { EventsState, PostedEvent } from './events';
import type { BrokerState, ContractsCommand, ContractsEvent, ContractsState } from './contracts';
import type { InventoryCommand, InventoryEvent, InventoryState } from './inventory';
import type { FactionsState } from './factions';
import type { Memory } from './chronicle';
import type { RelationsState } from './relations';
import type { MapState } from './world';

// ------------------------------------------------------------ the weekly path (loop.md, ui-ai.md, D-0320)

/**
 * The D-0320 screens plus the Prestige sources menu (D-0353).
 * Weekly path: board → base (End week) → run → reward → report → board. The rest open from the base.
 */
export type ScreenName =
  | 'board' | 'base' | 'run' | 'reward' | 'report'
  | 'jobs' | 'building' | 'dorm' | 'cells' | 'roster' | 'merc' | 'unknowns' | 'needs' | 'terror' | 'stock' | 'market' | 'research' | 'prestige' | 'training' | 'contracts' | 'broker' | 'pit' | 'weekplan' | 'pens' | 'inventory' | 'relics' // D-1179: the Relic menu (id: the picked unit)
  | 'chronicle' | 'factions' | 'map' // D-1125: the world map (a picture; the text UI lists this week's places); D-1122: the factions' favour; D-1121: the company's chronicle and the memorial of everyone gone
  | 'paper' | 'conditions' | 'calendar'; // D-1126: the week's paper, the Conditions panel, the calendar view
/** `id`: the open building's name (building), the merc's or thrall's id (merc), the research tab or building tree (research). `pens` (D-0428): the captives in the Captive Yard. */
export interface Screen { name: ScreenName; id?: string; from?: ScreenName } // from: where `back` returns (board or base)

/**
 * Where the week stands. 'plan': before End week (the board and every base screen; the player does everything here).
 * 'run': the quest plays node by node. 'reward': the quest's result. 'report': the resolved week (Base report).
 * Home work and the rest of the week resolve when the run ends (or at End week with no quest), before 'reward'/'report' show.
 */
export type WeekPhase = 'plan' | 'run' | 'reward' | 'report';

// ------------------------------------------------------------ the state (the save)

/** Raised when a save of the build before can no longer be played: there is no migration, the old save is simply not loaded. 6: the T4 goods. */
export const SAVE_VERSION = 6;

export interface GameState {
  v: typeof SAVE_VERSION;
  seed: number;
  rng: RngState;           // the one seeded RNG (rng.ts); AI replies never draw from it (ui-ai.md)
  week: number;            // 1-based; advances when a week resolves (loop.md step 8)
  phase: WeekPhase;
  screen: Screen;
  gold: number;            // may go below 0: wages are paid into debt (D-0298)
  goldEarned?: number;     // D-1103 point 1279: every gold the company has taken in over the game (util earnGold), the Port's bonus
  stock: Stock;            // goods on hand (decimals; no cap, no spoilage, D-0301)
  base: BaseState;         // buildings, research, Prestige, access (base.ts)
  roster: RosterState;     // mercs, thralls, Unknowns, relics (roster.ts)
  quest: QuestState;       // board, plan, run, War Room target, Market (quest.ts)
  ai: AiState;             // AI requests waiting (text.ts); empty until stage 6
  events: EventsState;     // D-0406: this week's events and the recent ones (the director, engine/events)
  contracts: ContractsState; // D-0405: the Contracts Office board (engine/contracts)
  broker?: BrokerState;    // D-1094 point 25: the Broker's Hall's requests and its slider (engine/contracts/broker); absent until it is built
  companyName: string;     // the company's name, the player's (engine/names/company)
  difficulty?: GameDifficulty; // FT-036 (D-1103 point 971): absent = Hard
  calendar: CalendarState; // D-0426: the year's seasons (engine/calendar.ts)
  report: WeekReport | null; // the last resolved week, shown on the Base report
  history: WeekLog[];      // one line per resolved week: the bench's progress metrics (D-0321)
  chronicle?: Memory[];    // D-1121: the company's one long list of what happened (engine/chronicle); entries are written once and never changed (shared by step, as history)
  relations?: RelationsState; // D-1123: relationships: the pairs, the family tree, this week's interactions, the notices for the next report (engine/relations)
  tally: Tally;            // this week's progress events (balance.md §2), counted by each module with util.tally(); reset each week
  raised?: { building: string; built: boolean }[]; // D-0600: this week's buildings built (or raised a tier), for the report's dialogue only; reset each week
  nextId: number;          // id counter for everything the game makes (mercs, tickets, relics, quests, wares)
  inv?: InventoryState;    // D-0970, D-0976: the consumables held (the Inventory, opened by the Warehouse) and the combinator (engine/inventory)
  prep?: PrepWeek;         // D-0720, D-0721: next week, prepared at the End week click and hidden until the report is left (week/prep.ts)
  opened?: Lootbox[];      // D-1099: the lootboxes opened this week, in order (both UIs' gacha reveal shows each once); reset each week
  factions?: FactionsState; // D-1122: the factions' lanes and blueprints (engine/factions); favour itself is a good in `stock`
  map?: MapState;          // D-1125: the base's cell on the world map (engine/world); set at a new game
  names?: NamesState;      // D-1186: every name dealt this game (none comes back) and the factions' envoys and leaders (engine/names)
}

/**
 * D-0720, D-0721: the next week as the foresee copy made it at the End week click (the run played out, the week resolved, the next
 * week's start dealt), kept hidden; leaving the report adopts it (week/prep.ts). Thrown away when the real week does not resolve
 * the way the copy's did (`key`).
 */
export interface PrepWeek {
  week: number;            // the week it is for
  key: string;             // the copy's resolved week (week/prep.ts prepKey); the real week must resolve to the same key
  nextId: number;          // the copy's id counter after the start: the real counter jumps to it, so the prepared ids stay unique
  events: EventsState;     // drawEvents' result (its log empty: `posted` holds the events the start posted)
  posted?: PostedEvent[];  // D-1126: the events the start posted (the paper's), added to the real state's log on adopting
  board: Quest[];          // the three quests (their AI calls are asked at the click)
  contracts: ContractsState;
  broker?: BrokerState;
  tickets: Ticket[];       // the Unknowns the start gave (the Inn's, an event's), in order
  hidden: Record<string, Merc>; // D-0721 part 3: their recruits, by ticket id
  names?: NamesState;      // D-1186: the copy's dealt names (its hidden recruits', its kin's): merged into the real state on adopting, so none comes back
  stock: Record<string, number>; // goods an event gave (added to the stock as it stands)
  tally: Tally;            // the new week's tally from the start
  ev: GameEvent[];         // the start's events, replayed on adopting
}

/** FT-036, D-1103 points 906 and 971: the game's difficulty setting. Hard (the default) draws 95% (point 975), Normal and Easy less; they scale only the
 *  goods the needs draw (Morale's and Terror's consumption, P.difficulty.needs). It can be lowered mid-game, never raised. */
export type GameDifficulty = 'hard' | 'normal' | 'easy';
export interface NewGameOpts { seed: number; difficulty?: GameDifficulty; company?: string } // company: its name; empty or absent: the seed's idea

/** D-0426: the calendar. `startAt`: the week of the year that game week 1 falls on (stamped from P.calendar at a new game, so a save keeps its seasons). */
export interface CalendarState { startAt: number }

// ------------------------------------------------------------ commands, choices, events

/** Navigation and the week's flow (engine/week). */
export type WeekCommand =
  | { t: 'open'; screen: ScreenName; id?: string } // open a screen (base screens from the base; roster and merc also from the board)
  | { t: 'back' }                                  // back to the phase's main screen (board or base)
  | { t: 'endWeek' }                               // D-0320: the base grid's End week
  | { t: 'continue' }                              // reward → report → next week's board
  | { t: 'nameCompany'; name: string }             // the company's name, any time (free text, never listed)
  | { t: 'difficulty'; to: GameDifficulty };       // FT-036 (D-1103 point 971): lower the difficulty setting (never raise it)

/** Every player action, tagged by `t`. index.ts routes each tag to its module (ROUTE). */
export type Command = WeekCommand | BaseCommand | RosterCommand | QuestCommand | TextCommand | ContractsCommand | InventoryCommand;
export type CommandTag = Command['t'];

/** One legal action: a complete command plus what the player must see before picking it (D-0323). */
export interface Choice {
  id: string;              // short, unique in this state; each module keeps its own id prefixes (ARCHITECTURE.md "Choice ids")
  label: string;
  cmd: Command;
  group?: string;          // for grouping in a UI ("squad", "build", "jobs" …)
  preview?: Record<string, unknown>; // numbers the player sees first (cost, odds, Prestige after, dims …); computed by the engine
}

export interface CoreEvent { t: 'info' | 'error' | 'screen' | 'week' | 'event'; text: string; week?: number; event?: string; blueprint?: BlueprintGot; gift?: FactionGift }
/** D-1103 point 1528 (the designer: "it should be obvious when a faction gift comes. right now i dont even know when one comes"): a faction's gift this week, its pieces in words (the report's gift box). */
export interface FactionGift { faction: string; kind: 'pull' | 'unit' | 'race' | 't5'; items: string[] }
/** D-1103 point 1305: a blueprint a faction sent this week (once a playthrough each): the report's popup. `name` the race or the building. */
export interface BlueprintGot { kind: 'race' | 't5'; faction: string; name: string }
/** Emitted in the order things happen; every event has a ready `text` line (CLI, log); the GUI animates from the fields. */
/** D-0625, D-0626: what a merc is spoken to about: given a job, sent on a quest, given a relic (for itself or its room) */
export type BarkOn = 'job' | 'quest' | 'gift';
/** D-0625, D-0626: the merc's line at the moment of that action (flavor only: no rule reads it) */
export interface BarkEvent { t: 'bark'; unit: string; on: BarkOn; line: string; text: string }
export type GameEvent = BarkEvent | CoreEvent | BaseEvent | RosterEvent | QuestEvent | FightEvent | ContractsEvent | InventoryEvent;
export interface StepResult { state: GameState; events: GameEvent[] }

// ------------------------------------------------------------ the week report (Base report screen, D-0320)

/** What one worker made this week (the report's middle part). */
export interface WorkLine { unit: string; building: string; job: string; wp: number; made: Record<string, number>; note?: string; skill?: string; trainer?: string; target?: number; fee?: number; short?: number } // D-0662: a Patient's treatment fees paid, the gold short of one

export interface WeekReport {
  week: number;                          // the week this reports on
  quest: { quest: string; title: string; outcome: string } | null;
  bubbles: { unit: string; line: string; about?: string; face?: string }[]; // face: D-0627, the AI's pick of the speaker's expression // 2–3 speech bubbles; empty with the AI off (D-0320); about: the event the speaker was dealt, in words (D-0590)
  work: WorkLine[];
  made: Record<string, number>;          // goods made, all buildings
  used: Record<string, number>;          // goods consumed (needs, dreads, toggles, recipes)
  net: Record<string, number>;           // each good's stock change over the week's resolution: the quest's goods, made, used, decayed
  decay?: { goods: Record<string, number>; gold: number }; // D-0790: what the week's decay took (in `net` and in the gold before / after already)
  morale: { unit: string; before: number; after: number; level: number }[]; // Morale/Terror and the level it supports
  wages: number;
  treatment: number;                     // D-0662: the treatment fees paid this week
  gold: { before: number; after: number }; // gold as the week resolves and after it
  prestige: { held: number; inUse: number };
  lines: string[];                       // anything else worth a line (level-ups ready, deaths, Inn recruits …)
  events: string[];                      // D-0406: the titles of this week's events
  xp: Record<string, ReportXp>;          // D-0540: each merc's and thrall's week, by unit id
  notes?: ReportNote[];                  // D-0600, D-1180: the week's speakers, each in its topic section (week/notes.ts; flavor only, D-0467)
  topics?: Partial<Record<ReportTopic, TopicFact[]>>; // D-1180: what happened this week, by topic, written out (week/topics.ts): each section's facts, shown above its comments
  heldMore?: string[];                   // D-0607: the held mercs past the two who speak (unit ids): one compact red line under the dialogue
  skillUps?: ReportSkillUp[];            // D-0543: each skill a merc or thrall raised this week (from the week's skillUp events)
  skillXp?: ReportSkillXp[];             // D-1020: each skill a merc or thrall trained this week, or tried to (from the week's skillXp events)
  combined?: { relic: string } | null;   // D-0968: the relic the Warehouse combined this week (the foresee copy's AI name, week/index.ts prepareWeek)
  rungs?: RungPaid[];                    // D-0593: the Prestige rungs paid this week, in order (the popup; the line stays in lines)
  blueprints?: BlueprintGot[];           // D-1103 point 1305: the blueprints the factions sent this week (a popup each; the line stays in lines)
  gifts?: FactionGift[];                 // D-1103 point 1528: every faction gift this week (the report's gift box at the top)
  epithet?: EpithetNaming;  // this week’s award, named on the report call
  story?: WeekStory;                     // D-1103 point 1461: the week's tiny story of one base worker (week/index.ts weekStory; ±1 Morale next week)
  company?: string[];                    // D-1123: "In the company": the relationship notices posted since the last report (engine/relations)
}
/** D-0543: a skill that went up this week, from level `from` to `to`. */
export interface ReportSkillUp { unit: string; skill: string; from: number; to: number }
/** D-1020: where a skill's XP came from. */
export type SkillXpWhy = 'fight' | 'check' | 'work' | 'lesson' | 'loan' | 'item' | 'pit';
/**
 * D-1020: one skill's XP this week for one unit, summed from the week's skillXp events: the XP the bar took, the sources (how many
 * fights, checks, work weeks, lessons), the level before and after (a level-up when they differ, skillUps included) and the bar after;
 * `slowed` some of it came past the soft star cap; `stop` the D-0390 stop that kept some or all of it ("waits for Brenna's Lv 7").
 */
export interface ReportSkillXp {
  unit: string; skill: string; gained: number; from: number; level: number; xp: number; need: number | null;
  why: Partial<Record<SkillXpWhy, number>>; slowed?: boolean; stop?: string;
}

/** D-0540: what a unit did this week, the key of its report comment. */
export type ReportDid = 'quest' | 'work' | 'lesson' | 'patient' | 'loan' | 'idle';
/** D-1103 point 1461 (the designer: "end of week should pick a random base worker and give it a tiny story with tiny effect (eg a random
 *  +1 or -1 morale) (eg x baked some delicious cookies this week)" / "(it should be ai written and written in the same prompt that have
 *  dialogues)"): the merc, where it worked, whether it went well (+1 Morale next week) or not (−1), and the story: a stock line until
 *  the report's AI call writes it (`ai`). */
export interface WeekStory { unit: string; building: string; up: boolean; text: string } // D-1103 point 1889: the stock line only
/** D-0600: what a report note is about, most notable first (week/notes.ts NOTE_RANK): its stock lines' key and the face's mood. */
export type NoteKind = 'death' | 'left' | 'leveled' | 'held' | 'hurt' | 'rung' | 'ticket' | 'rich' | 'skill' | 'win' | 'loss' | 'newcomer' | 'built' | 'hungry' | 'sank' | 'cheered' | 'demoted'
  | 'lesson' | 'loan' | 'patient' | 'idle' | 'work'
  | 'shortage' | 'runout' | 'request' | 'event' | 'season' | 'rare' // D-0629, D-0630
  | 'taste' | 'enjoy' // D-1103 point 1183: a need good served the first time; now and then, a good a merc uses
  | 'healed' // D-0642: an injury healed this week
  | 'hardWon' | 'hardLost' // D-1103 point 2857: a hard or nightmare quest, won or lost
  | 'trained' // D-1103 point 1533: a lesson's level reached or the lesson done
  | 'taught' // D-1103 point 1543: a Trainer's lesson or conversion this week, and how its trainee did
  | 'eventOver' // D-1103 point 1527: a big event over this week
  | 'joined' | 'joinedThrall' // D-1103 point 1517: a newcomer's own line the week it joined (a merc's, a thrall's)
  | 'stall' // D-1103 point 1294: a good made the first time, on the Market's stall from next week
  | 'escaped' // D-1103 point 1394: a captive or thrall got away for good this week
  | 'raised' | 'tie'; // D-1103 point 768: a building raised a tier (a new one is 'built'); a relationship notice
/** D-0600: one of the week's notable things and who speaks of it: `why` in plain words, no numbers (the reason beside the bubble and the
 *  AI's `about`), its rank (higher first) and the stock line said with the AI off or until its reply lands. */
export interface ReportNote { unit: string; kind: NoteKind; why: string; rank: number; line: string; topic?: ReportTopic } // topic: D-1180, the section it sits in (absent: TOPIC_OF its kind)
/** D-1180 (D-1103 point 714): the report's topic sections, in screen order (week/topics.ts TOPICS). */
export type ReportTopic = 'level' | 'skill' | 'prestige' | 'quest' | 'work' | 'needs' | 'company' | 'base';
/** D-1180: one thing that happened this week, written out to read on its own (both UIs print `text`); `unit` the merc it is about
 *  (the web's small face), `skill` its skill's icon; tone: good news, bad news (the loud red), or a warning. */
/** D-1180: one fact of a report section, a whole sentence (`text`, the text UI's line). D-1184: the same fact as data for the web's
 *  gamified card (no sentence to read): its `kind`, the units, good or building it is about, a short key label, the parts as chips
 *  (an icon or a good's or skill's picture, a word, a number or `from → to`), and `more`, a longer line the card shows small. */
export interface TopicFact {
  icon: string; text: string; tone?: 'good' | 'bad' | 'warn'; unit?: string; skill?: string;
  kind: FactKind; units?: string[]; good?: string; building?: string; short?: string; parts?: FactPart[]; more?: string;
}
/** D-1184: what a report fact is about (the web draws each kind its own way; the text UI prints `text`). */
export type FactKind = 'level' | 'held' | 'demoted' | 'skill' | 'rung' | 'box' | 'next' | 'quest' | 'found' | 'mvp' | 'hurt' | 'idle' | 'nothing' | 'patient'
  | 'healed' | 'out' | 'unmet' | 'hunger' | 'runout' | 'swing' | 'joined' | 'left' | 'loan' | 'request' | 'bought' | 'notice' | 'built' | 'event' | 'season' | 'stall' | 'eventOver'; // D-1103 point 1294: goods new at the Market next week
/** D-1184: one chip of a fact: a picture (an icon, a good's or a skill's), a word, a number, or a change `from → to`. */
export interface FactPart { icon?: string; good?: string; skill?: string; text?: string; n?: number | string; from?: number | string; to?: number | string; tone?: 'good' | 'bad' | 'warn' }
/** D-0540: a unit's merc XP this week (weeklyXp's `got`: 0 with the bar full or frozen), its bar before and after and the next level's need. */
export interface ReportXp {
  got: number; before: number; after: number; need: number | null; did: ReportDid; at?: string;
  leveled?: { from: number; to: number }; // D-0544: the levels gained at the week's end (automatic level-ups)
}

// ------------------------------------------------------------ history (the bench reads this; D-0321 progress metrics)

/**
 * balance.md §2 "Events, logged per week by the engine". Each module counts its own with util.tally(s, key):
 * big:   hire, keep (roster) · levelUp (roster, mercs and thralls) · build, upgrade, research (base)
 * small: unknown (any Unknown gained: quest, Inn, Market) · identify (a relic Unknown revealed) · place (a relic given to a unit from the stock, base)
 *        · enthrall (roster: a captive broken into a thrall, D-0857) · winOver (a captive won over into a merc, D-0857) · toPens (a thrall sent back to the pens, D-0857)
 *        · starUp (roster: a skill raised ½★, D-0474)
 * other: boost (base: an output boost copy, D-0453; not counted as progress by the bench: an endless buy) · dismiss, death, leave (roster: a merc left over Food or Drink, D-0426, D-0449), sell, buy (quest), contract (an accepted Supply offer, a resolved Merc loan: contracts)
 * Prestige held up and Morale up are read from the history lines, not tallied.
 */
export type TallyKey = 'item' | 'use' | 'combine' | 'hire' | 'keep' | 'levelUp' | 'build' | 'upgrade' | 'research' | 'unknown' | 'identify' | 'place' | 'enthrall' | 'winOver' | 'toPens' | 'dismiss' | 'death' | 'leave' | 'sell' | 'buy' | 'contract' | 'boost' | 'starUp';
export type Tally = Partial<Record<TallyKey, number>>;

export interface WeekLog {
  week: number;
  gold: number;
  prestigeHeld: number;
  prestigeInUse: number;
  research: number;        // research nodes owned
  buildings: number;       // buildings standing
  upgrades: number;        // upgrade-tree copies owned (rooms included)
  mercs: number;
  thralls: number;          // D-0428 (was captives)
  pens?: number;            // D-0428: captives held in the pens after the week (absent on a line from before the pens)
  levelSum: number;        // sum of merc levels
  levelMax: number;
  skillSum: number;        // sum of trained skill levels, mercs and thralls
  xpBlocked: number;       // mercs whose XP Morale/Terror holds back (D-0390): a full bar whose click it blocks, or a level above what it supports (no XP accrues)
  moraleAvg: number;
  moraleLevelAvg: number;  // average level the mercs' Morale supports
  moraleMax: number;       // highest merc Morale
  moraleUp: number;        // units whose Morale (Terror) rose this week: balance.md §2's small event "any merc's Morale above last week's"
  starAvg: number;         // mean merc star, the readout (best skill star, D-0464 item 2): the roster's quality over time
  relicsPlaced: number;    // D-1179: relics held by units
  goodsMade: number;       // total units made this week
  goodsUsed: number;       // total units used this week (piles: stock above 20 weeks of use)
  stockUnits: number;      // total units in stock after the week
  wages: number;           // gold paid this week (piles: gold above 20 weeks of wages)
  treatment?: number;      // D-0662: treatment fees paid this week
  quest: { difficulty: string; level: number; outcome: string; gold?: number; items?: number; right?: number; elite?: string } | null; // gold: what the quest paid home (D-0600: a rich quest beats the last few); items, right: the pack and how many of it answered the card (D-0993); elite: a nightmare's mod
  tally: Tally;            // the week's progress events (balance.md §2)
  events: string[];        // D-0406: the ids of this week's events
  contracts?: { supply: number; loan: number; gold: number }; // D-0405: the Contracts Office's takings this week (absent: none, or an old line)
  broker?: { captive: number; gold: number }; // D-1094 point 25: the Broker's Hall's sales this week (absent: none); D-1178: captives only
}
