import type { Strength } from './roster';

// The base's state: buildings (tier, upgrade-tree nodes bought, Jobs and workers, toggles, production checklist,
// rooms/cells), research, Prestige entries, access, and last week's goods flows. Rules: docs/design/base.md, prestige.md.

/** Goods on hand by good name (the ledger's lowercase name is the id). Decimals; shown to one decimal (base.md). */
export type Stock = Record<string, number>;

/** One Job's slots on a building, aligned by index with JOBS[building] (data/index.ts). Workers are unit ids (mercs or thralls). */
export interface JobState {
  slots: number;           // bought so far; the first comes with Build (D-0303)
  workers: string[];       // standing: kept week to week; a worker away on the quest idles its slot (D-0320)
}

/** A Dormitory room or a Prison cell (D-0318). */
export interface RoomState {
  variant: number;         // which of the four room/cell images (D-0318); kept for life
  occupant: string | null; // merc (room) or thrall (cell) id; one per room (loop.md roster cap)
}
// D-1179: a relic is held by a unit (Relic.holder, types/roster.ts, the one source of truth); no building, room or cell has a relic slot.

/** The AI's theme of a building (D-0303): only these fields change; skill, slots and output never do. */
export interface BuildingTheme {
  text: string; title: string; flavor: string; traits: string[];
  deal?: { traits: string[] }; // D-0303: what the theme call picks from (hashed, never the rng)
}

/** D-1068: a Kin notice's ticks: the races and genders its leans name (several: each equally likely), its scope (`all`: every recruit
 *  Unknown for the Inn, every captive Unknown for the Captive Market; else its own) and its strength (absent: Likely, 80%). */
export interface KinNotice { races: string[]; genders: string[]; all?: boolean; strength?: Strength }

export interface BuildingState {
  name: string;            // the ledger name, also its id
  tier: 1 | 2 | 3 | 4;     // the effectiveness tier (D-0303); Build is tier 1
  nodes: Record<string, number>; // upgrade-tree nodes bought → copies (node ids: base agent's, from the card and research.json trees)
  jobs: JobState[];
  toggles: Record<string, boolean>; // owned toggles (by toggle name) → on/off; a need or dread good is a toggle too (D-0300)
  toggleLevels?: Record<string, number>; // D-1023: an output toggle's step as the player set it on its -/+ bar (a tier, 2-4; absent: its own tier); wp.ts toggleLevel reads it under the cap
  tiles: (string | null)[]; // D-0549: a production building's tiles in grid order, each painted with one tile key (D-0871: one recipe; tiles.ts tileKey: the good, or "oil/fish" where it has several recipes here) or empty (null); [] for every other building
  auto?: boolean;          // D-0549: the Auto switch (D-1103 point 1224: once its own Auto tiles is bought): the planner paints the tiles itself, lowest stock first until the make-until target (tiles.ts autoPaint)
  autoLv?: number;         // D-1103 point 1224: its own Auto tiles upgrades bought: 1 Auto tiles (the switch, the recipe checklist), 2 Auto tiles II (lower limits, priorities); absent: none
  targets?: Record<string, number>; // D-0324: make-until targets by good; a ticked good at or over its target is not made (absent: none)
  autoOff?: string[];      // D-1103 point 1224: the tile keys (recipes, tiles.ts tileKey) unchecked for the Auto planner here: autoPaint never paints them (Manual paint unaffected; absent: none)
  floors?: Record<string, number>; // D-1103 point 1224 (Auto tiles II): each good's lower limit: below it the good is painted first, the higher priority first (absent or 0: none)
  prio?: Record<string, number>;   // ... each good's priority among the goods below their lower limits, 1 (absent) to P.base.tile.autoPrioMax
  boosts?: Record<string, number>;  // D-0453, D-0549, D-1018: production gold levels bought here, by good → levels (endless; gold, and Prestige held past the first 55%); tiles.ts boostMods
  seek?: string;           // D-0669, D-0690, D-0939: the Inn and (D-1068) the Captive Market: the skill its Wanted notice names (every Unknown it brings leans to it); absent: off
  kin?: KinNotice;         // D-1068: the Inn and the Captive Market: what its Kin notice ticks (absent: nothing ticked)
  goldLevels?: number;     // D-0491, D-1018: building-wide gold levels bought here (a building that is neither production nor housing; gold and Prestige held, an entry each; absent: none); rules.ts buildingMods
  rooms: RoomState[];      // Dormitory rooms or Prison cells; [] for every other building
  theme: BuildingTheme | null;
  eff: number;             // 0..1: its research entry's efficiency, on all its output; upgrades scale their own nodes (rules nodeEffs, D-0292, prestige.md)
}

/** The hold (D-1193, D-1200, D-1206; base/hold.ts): where each building stands. Placement only: it changes no number (D-0317). */
export interface HoldState {
  slots: Record<string, string>;   // `${col},${floor}` -> building name; '' an open empty room; absent: earth (floor < 0) or air (floor > 0)
  stairs: Record<string, number>;  // `${floor}` -> x in columns (the flight's centre) of the stair from that floor up to the next
  decor: { n: number; floor: number; x: number }[]; // D-1195, D-1200: the decorations placed on a walkway (n: data/decor DECOR's number, from 1; x in columns)
  chest: number[];                 // D-1200: the decorations owned and not placed (Prestige prizes pay them, base/ladder.ts)
}

/** One Prestige-paid thing in the in-use list (prestige.md). Oldest first; Enable moves it to the end. */
export interface PrestigeEntry {
  id: string;
  kind: 'research' | 'upgrade' | 'level'; // 'level': a gold level: a building's (node 'level#<n>', holds none, point 1635) or a production good's past the first 55% (node '<good>#<n>', point 3033)
  building: string;        // the researched building, or the building whose tree the node is in ('' for a global node: Auto tiles)
  node: string | null;     // upgrade: the tree node id (and copy, e.g. 'slot#2')
  label: string;
  cost: number;            // Prestige it holds while enabled
  disabled: boolean;       // D-0307: dark, holds nothing, runs at 0%
  eff: number;             // 0..1, set from the shortfall each week (D-0292, D-0308)
  week: number;            // when bought / last enabled or disabled
}

export interface PrestigeDetail { id: string; name: string; amount: number }

export interface PrestigeState {
  held: number;            // the level the base holds, recomputed at End week (D-0292, D-0300); buys check free = held − in use
  homeHeld?: number;       // D-1076, D-1103 point 609: the held the staff would hold with everyone home (the recount's projection); the manpower limit reads it
  entries: PrestigeEntry[];
  sourceDetails: Record<string, PrestigeDetail[]>; // D-0354: itemized snapshot from the same recount
  sources: Record<string, number>; // last count by source ('relics', 'Library' …; D-0606: no 'upgrades'), for the bar's tooltip
  rungs: number;           // D-0367: ladder rungs paid so far (engine/base/ladder.ts)
  boxes: number;           // D-1099 point 4: the ladder's box rungs paid so far (P.prestige.ladder.boxes, in order)
  paidLog: { week: number; reward: string }[]; // each rung paid, by its place on the ladder: the week it paid and what (the Ladder view)
  grace?: PrestigeGrace;   // D-1103 point 612: the Prestige grace pool (base/week.ts graceWeek); absent: full, nothing read yet
}

/** D-1103 point 612: the Prestige grace pool. Read once a week, at the week's recount (base/week.ts graceWeek). */
export interface PrestigeGrace {
  left: number;            // grace weeks left (0..P.prestige.grace.weeks)
  week: number;            // the last week read (the pool is spent or refilled at most once a week)
  on: boolean;             // that week was short and spent a grace week: nothing dims, no manpower falls, until the next week's recount
}

/**
 * A Training Ground program (D-0405): one per student. The student holds `skill` and learns it up to `target` (a BASE level),
 * taught by `trainer` (a unit in a Trainer slot); the trainer teaches only up to its own BASE level in the skill. Progress is the
 * student's own skill XP; the program stays (paused, with a reason) when it cannot run and ends when stopped.
 */
/** D-1094 point 36a, D-1096 point 40 (captives.md section 3): one Trainer's lesson at the Training Ground (a merc trainee) or the Training Pit (a
 *  captive or a thrall): the skill it teaches (OBEDIENCE on Intimidation at the Pit) up to `target`, held to the Trainer's own level. A building
 *  has one trainee: every lesson of it names the same student; a second Trainer (the tier-3 "Trainer slot") adds its own lesson. */
/** D-1244 (D-1103 point 1056; D-1188 had it ride on the Obedience lesson): what a captive's conversion lesson at the Training Pit makes of it: a thrall (when the lesson week
 *  runs) or a merc (won over after 1 + slope x (1 - the Trainer's work / its Resistance) weeks). */
export type Convert = 'thrall' | 'merc';
/** A lesson; D-1244: a conversion lesson (`convert`; `skill` the Trainer works, `target` 0) with its progress (0 to 1; it converts at 1) and the weeks worked. */
export interface Lesson { building: string; student: string; trainer: string; skill: string; target: number; convert?: Convert; progress?: number; weeks?: number }

/** One line of a building's work-point sum, for the tooltips (D-0492, engine/base/wp.ts): a worker's work or a standing value (kind 'base'), a
 * building mod or the Prestige-short dimming (kind 'eff'). An 'eff' value is the amount a mod adds to the multiplier (+0.15); the dimming is
 * the factor itself (0.8). `source` says where it comes from, in game words. */
export interface WpPart { label: string; kind: 'base' | 'eff'; value: number; source: string }
/** A building's work points: wp = base × eff (D-0492); `work` is the workers' share of base (Σ W × (1 + worker mods)); `parts` lists base then eff.
 * D-0549: a production building's base is the workers' work its tiles use (`tiles.used`); `tiles` is the plan that used it. */
export interface Wp { base: number; eff: number; wp: number; work: number; parts: WpPart[]; tiles?: TilePlan; toggleWork?: number; each?: number[] } // each: D-1103 point 1251, each present worker's share of wp (runHomeWork), in staff order // toggleWork: the work its output toggles were charged on this week (runHomeWork, D-0800)

/** D-0549: one tile's week. `share`: the base WP spent on it (0 to 1); `units`: the good made; `workers`: whose work fills it (unit ids, grid order). */
export type TileState = 'empty' | 'worked' | 'part' | 'target' | 'idle' | 'skip';
export interface TileRow {
  good: string | null;
  key: string | null;      // D-0871: the tile's paint, its tile key (tiles.ts tileKey): the good, or "oil/fish" where the good has several recipes here
  state: TileState;        // worked: a full WP; part: the last tile part-worked (the work ran out, or an input: `needs`); target: stopped at its make-until target; idle: no hands left; skip: cannot work, its WP moves on (`why`)
  why?: 'winter' | 'target' | 'input' | 'locked' | 'skill'; // skip: a food tile in a halt week, the good at its target, inputs short (`needs`), the good not made here now, D-0552: no present worker meets its gate
  gate?: number;           // D-0552: the Job skill level its good needs here (absent: none)
  needs?: string[];        // skip 'input': the inputs short; part: the inputs that ran out on it
  share: number;
  units: number;
  recipe: string[];        // the inputs it draws, one unit each a unit made ([] for a gathered good)
  workers: string[];
}
/** D-0549: a production building's tile plan for a week (tiles.ts planTiles): the one plan the week, both UIs and the auto-player read. */
export interface TilePlan {
  tiles: TileRow[];
  raw: number;             // the workers' base WP (Σ W × (1 + worker mods))
  used: number;            // the base WP the tiles took: the building's Base WP
  unused: number;          // raw − used: work no tile could take (no tile, or every tile left skipped)
  idle: number;            // tiles left with no hands
  spare?: Record<string, number>; // D-0552: each worker's work left over (below every gate it could fill, or no tile)
  made: Record<string, number>;  // units made a good
  drawn: Record<string, number>; // inputs drawn
  auto: boolean;           // painted by the Auto planner this week
  /** D-1103 point 1571: on Auto, each good the planner wanted before the one it painted but passed over for a recipe input
   *  out of stock, with those inputs (tiles.ts autoPaint): the week's starved goods, as a painted tile skipped for inputs is */
  wanted?: Record<string, string[]>;
}

/** D-1189: a good's who-draws-it mode on the Needs screen. */
export type AccessMode = 'everyone' | 'nobody' | 'custom';
export interface GoodAccess { mode: AccessMode; recruits: boolean }

export interface BaseState {
  buildings: Record<string, BuildingState>; // built buildings by name
  firstMade?: Record<string, number>; // D-1103 point 1294: the week each good was first made by the company's buildings (the stall sells it from the next)
  newOnStall?: { good: string; unit: string }[]; // point 1294: the goods first made this week that sell from next week, a worker who made each
  tasted?: string[];       // D-1103 point 1183: the need goods the mercs ('m:<good>') and thralls ('t:<good>') have been served, ever
  tastes?: { good: string; unit: string; need: string }[]; // point 1183: the goods served the first time this week, a unit who got each
  servedNow?: Record<string, { good: string; need: string }[]>; // point 1183: this week's goods by unit (the rare remark on one)
  hold: HoldState;         // D-1193: the slots the buildings stand in
  lessons: Lesson[];       // the Training Ground's programs, one per student (D-0405)
  research: string[];      // buildings unlocked by research, start nodes included (D-0307); the Library is unlocked, unbuilt
  prestige: PrestigeState;
  noAccess: Record<string, string[]>; // unit id → goods switched off for it (default: every served good, base.md Open details)
  /** D-1189 (D-1103 points 773-774): each good's who-draws-it mode, keyed `mercs|good` or `thralls|good` (absent: everyone, new recruits
   *  get it). Everyone and Nobody set every unit's tick; Custom keeps the per-unit ticks, and `recruits` is what a unit joining later gets. */
  goodAccess?: Record<string, GoodAccess>;
  levels?: Record<string, number>; // D-0931: each need's (dread's) good's spending level, company-wide, keyed `need|good` (absent: the item's own tier)
  lastFlows?: Record<string, { made: number; used: number; drawn?: number; wanted?: number }>; // D-1103 point 1232: the last whole week's flows, kept when the week clears `flows` (Auto tiles reads them while it plans)
  flows: Record<string, { made: number; used: number; drawn?: number; wanted?: number }>; // last week's production and use per good (Stock screen, D-0308); drawn: recipes and toggles; wanted (D-1103 point 1232): what the needs and the battle items asked for, before a short good cut it
  /**
   * Last week's output per building (E × workforce × efficiency, base.md "Work points"; a no-Job building: E alone), set by
   * runHomeWork. Other systems read it through base's buildingOutput(): the Inn's Strangers and the War Room's board quality
   * (quest, at startNextWeek), the Market's ware quality, the Training buildings' Trainee XP (roster).
   */
  output: Record<string, number>;
  /** The same week's work points with their parts, per building: what buildingWp (engine/base/wp.ts) returned when runHomeWork stored `output`
   * (output[name] === wp[name].wp). The projection's copy feeds the tiles' and cards' tooltips; Prestige reads it as `wp`. */
  wp: Record<string, Wp>;
  /** D-0453: last week's goods made per building (building → good → units), set by runHomeWork: the boosts' payback reads it. */
  made: Record<string, Record<string, number>>;
  /** Per building, the ticked goods produce skipped last week for short inputs (below target, WP left when tried), each with the
   * inputs short then, set by runHomeWork: the Building card's '⚠ needs' badge reads it off the projection. */
  starved?: Record<string, Record<string, string[]>>;
  /** D-1103 point 3033: this save's gold levels are at the new prices (rules.ts mendGoldLevels; absent: a save from before). */
  goldLevelsV?: number;
  /** D-1063: the Control the Control buildings' Thrall masters gave this week (controlPerWp x their work points), set by runHomeWork; setMorale reads the thralls' share. */
  control?: number;
  /** D-0740: last week's goods flows line by line (who made or used a good, and how), written wherever `flows` is, so a good's
   * lines sum to its made (+) and used (−); a line with `short` is something that went without. */
  flowLines?: FlowLine[];
}
/** D-0740: one line of a good's week: +made / −used, the building (or the ration) that did it, how in a short plain phrase, and
 *  `short`: what went without for want of this good (amount 0 when nothing was drawn). */
export interface FlowLine { good: string; amount: number; who: string; how: string; short?: string }

// ------------------------------------------------------------ commands (engine/base)

export type BaseCommand =
  | { t: 'build'; building: string }                          // goods + gold, no Prestige; research first (D-0301, D-0307)
  | { t: 'buy'; building: string; node: string }               // an upgrade-tree node: Prestige + goods + gold (D-0307; a Job slot no Prestige)
  | { t: 'buyAndUpgrade'; building: string; node?: string }   // D-1157: the goods a build (no node) or a node lacks, bought at the stall, then the purchase
  | { t: 'boost'; building: string; good: string }             // D-0453, D-1018: one more gold level for a good at a production building: gold, and Prestige held past the first 55% (point 3033)
  | { t: 'goldLevel'; building: string }                      // D-0491, D-1018: one more gold level at a building (not production; one with toggles): gold alone (points 1635, 3025)
  | { t: 'research'; building: string }                       // Prestige only; unlocks Build (D-0307)
  | { t: 'disable'; entry: string } | { t: 'enable'; entry: string } // D-0307
  | { t: 'toggle'; building: string; toggle: string; on: boolean } // D-0300
  | { t: 'toggleLevel'; building: string; toggle: string; level: number } // D-1023: an output toggle's step (a tier), between its own tier and the building's supplies cap
  | { t: 'level'; need: string; good: string; level: number } // D-0931: a good's spending level on the Needs screen (its tier's X and Morale)
  | { t: 'innSeek'; skill: string | null; building?: string } // D-0669, D-0690: the Inn's Wanted notice names a skill (null: off), once bought; D-1068: the Captive Market's (`building`)
  | { t: 'kinTick'; building: string; axis: 'race' | 'gender'; value: string; on: boolean } // D-1068: the Kin notice ticks or unticks a race or a gender
  | { t: 'kinScope'; building: string; all: boolean }         // D-1068: its leans on its own Unknowns only, or on every recruit (Inn) / captive (Captive Market) Unknown
  | { t: 'kinStrength'; building: string; strength: Strength } // D-1068: 80% (Likely), with the Sharp notice 95%, with the Exact notice 99%
  | { t: 'paint'; building: string; tile: number; good: string | null } // D-0549: paint a tile (0-based) with a tile key (D-0871: the good, or "oil/fish" for one of its recipes), or empty it (null); free in the plan phase, outside choices (any tile, any key: checked by base)
  | { t: 'buyTiles'; tiles: Record<string, number> }            // D-1103 point 2165: tiles at several buildings at once (End week's missing ones), as far as the gold goes (outside the choices)
  | { t: 'buyTile'; building: string }                          // D-0549: one more tile, gold only, copying the last tile's good
  | { t: 'tileMode'; building: string; auto: boolean }           // D-0549: a building's Manual/Auto switch, once the Auto tiles research is bought
  | { t: 'autoTiles'; building: string; level: number }        // D-1103 point 1224: buy the building's own Auto tiles (level 1, at its tier 2) or Auto tiles II (level 2, at its tier 4), gold only
  | { t: 'autoKey'; building: string; key: string; on: boolean } // D-1103 point 1224 (Auto tiles): check or uncheck one recipe tile for the Auto planner
  | { t: 'autoFloor'; building: string; good: string; n: number } // ... (Auto tiles II): a good's lower limit (0: none); any n: outside choices
  | { t: 'autoPrio'; building: string; good: string; n: number }  // ... (Auto tiles II): a good's priority, 1 to P.base.tile.autoPrioMax
  | { t: 'makeUntil'; building: string; good: string; n: number | null } // D-0324: make until n in stock (null clears); any n: outside choices
  | { t: 'openSlot'; col: number; floor: number }                // D-1200: dig (below ground) or frame (above) a slot, gold by its floor; a listed choice
  | { t: 'move'; from: string; to: string }                      // D-1200: a building's slot to another open slot or a building's (they swap); free, outside choices
  | { t: 'demolish'; at: string }                               // D-1103 point 2841: take down the Dormitory or Prison room on this slot (its beds free); outside choices
  | { t: 'stair'; floor: number; x: number }                     // D-1195: slide the stair from `floor` up along its floor (flavour only); outside choices
  | { t: 'decor'; n: number; at: { floor: number; x: number } | null } // D-1195, D-1200: place a decoration from the chest, move it, or put it away (null); outside choices
  | { t: 'assign'; unit: string; building: string; job: number }   // Job board (D-0320); job = index into JOBS[building]
  | { t: 'unassign'; unit: string }
  | { t: 'lesson'; building: string; student: string; trainer: string; skill: string; target: number; convert?: Convert } // D-1244: `convert` a captive's conversion lesson at the Pit (skill: the Trainer's, target 0); D-1096 point 40: set (or replace) a Trainer's lesson to the building's one trainee
  | { t: 'endLesson'; building: string; trainer: string }         // stop a Trainer's lesson
  | { t: 'access'; unit: string; good: string; on: boolean }       // Needs: a checkbox per merc per good (D-0300)
  | { t: 'accessMode'; need: string; good: string; mode: AccessMode } // D-1189: a good's Everyone / Nobody / Custom on a need's tab
  | { t: 'accessRecruits'; need: string; good: string; on: boolean } // D-1189: under Custom, whether units joining later get the good
  | { t: 'bestFit'; skip?: string[] }                              // D-1103 point 1009: the Relic menu's Best fit moves at once (skip: pinned units)
  | { t: 'giveRelic'; relic: string; unit: string }               // D-1179: the Relic menu: give a unit a relic (its own back to the stock; a relic another holds moves); it works at once (D-1103 point 1033)
  | { t: 'takeRelic'; relic: string }                              // D-1179: take a held relic off, back to the stock (it stops at once)
  | { t: 'theme'; building: string; text: string };                // free text, AI only; outside choices() (ui-ai.md Open details)

/** D-0593: a Prestige rung paid this week, for the report's popup (display only): its level, what it paid in words, a big prize or not,
 * its kind and star, the good (goods), the relic's Type (relic) and where to find it now in words. */
export interface RungPaid { at: number; reward: string; prize: boolean; kind: string; star: number; good?: string; type?: string; detail?: string; limit?: number; decor?: number; later?: true } // later: D-1103 point 1604, its reward comes with the new tier's event // limit: the manpower limit after it (D-0815); decor: the decoration a prize also paid (D-1200)

export type BaseEvent =
  | { t: 'built' | 'upgraded' | 'researched' | 'disabled' | 'enabled'; building: string; node?: string; text: string }
  | { t: 'produced'; building: string; good: string; amount: number; text: string }
  | { t: 'consumed'; good: string; amount: number; text: string }
  | { t: 'shortage'; good: string; text: string }
  | { t: 'prestige'; held: number; inUse: number; text: string; milestone?: true; rung?: RungPaid; grace?: number } // milestone: a ladder rung was paid (D-0367); rung: what it paid, for display (D-0593); grace: D-1103 point 612, a short week's grace line, the weeks left
  | { t: 'morale'; unit: string; morale: number; level: number; text: string };
