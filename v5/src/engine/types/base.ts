import type { RelicType } from '../data/content';

// The base's state: buildings (tier, upgrade-tree nodes bought, Jobs and workers, toggles, production checklist, relic slot,
// rooms/cells), research, Prestige entries, access, and last week's goods flows. Rules: docs/design/base.md, prestige.md.

/** Goods on hand by good name (the ledger's lowercase name is the id). Decimals; shown to one decimal (base.md). */
export type Stock = Record<string, number>;

/** One Job's slots on a building, aligned by index with JOBS[building] (data/index.ts). Workers are unit ids (mercs or thralls). */
export interface JobState {
  slots: number;           // bought so far; the first comes with Build (D-0303)
  workers: string[];       // standing: kept week to week; a worker away on the quest idles its slot (D-0320)
}

/** A Dormitory room or a Captive Quarters cell (D-0318). */
export interface RoomState {
  variant: number;         // which of the four room/cell images (D-0318); kept for life
  occupant: string | null; // merc (room) or thrall (cell) id; one per room (loop.md roster cap)
}
// Relic placement has ONE source of truth: Relic.slot (types/roster.ts). A room's, cell's or building's relic is found with
// base's relicIn(s, slot). Room and cell slots open with the room-relic / cell-relic upgrade (D-0300); a room's wants follow
// its occupant (Merc.wants).

/** The AI's theme of a building (D-0303): only these fields change; skill, slots and output never do. */
export interface BuildingTheme {
  text: string; title: string; flavor: string; traits: string[]; style: string | null;
  deal?: { traits: string[]; styles: string[] }; // D-0303: what the theme call picks from (hashed, never the rng)
}

/** A slot want, shared by building, room and cell slots (mercs.md "What a slot wants"). */
export interface Want { group: 'Skill' | 'Element' | 'Style' | 'Attribute'; value: string } // D-0427: no Subtype; Attribute is a quality group; Type is a gate (the slot's ask), not a want

export interface BuildingState {
  name: string;            // the ledger name, also its id
  tier: 1 | 2 | 3 | 4;     // the effectiveness tier (D-0303); Build is tier 1
  nodes: Record<string, number>; // upgrade-tree nodes bought → copies (node ids: base agent's, from the card and research.json trees)
  jobs: JobState[];
  toggles: Record<string, boolean>; // owned toggles (by toggle name) → on/off; a need or dread good is a toggle too (D-0300)
  ticks: string[];         // production checklist: the goods it may make (D-0300); lowest stock first (makeBuilding ticks the base goods)
  targets?: Record<string, number>; // D-0324: make-until targets by good; a ticked good at or over its target is not made (absent: none)
  boosts?: Record<string, number>;  // D-0453: output boosts bought here, by good → copies (endless, gold only; absent: none); tree.ts boostFactor
  goldLevels?: number;     // D-0491: gold-branch levels bought here (a building that is neither production nor housing; gold only; absent: none); rules.ts buildingMods
  relicWants: Want[];      // its one relic slot's wants: Job skill, the Job skill's attribute, theme Style, one random (D-0299, D-0303, D-0431); the relic: Relic.slot
  relicAsk: RelicType[];   // D-0427: the Type(s) its slot takes ("A or B"), dealt when built (D-0431); [] for housing (its slots are its rooms')
  rooms: RoomState[];      // Dormitory rooms or Captive Quarters cells; [] for every other building
  theme: BuildingTheme | null;
  eff: number;             // 0..1: its research entry's efficiency, on all its output; upgrades scale their own nodes (rules nodeEffs, D-0292, prestige.md)
  pos: number;             // base grid plot, show only (D-0317): the place command moves it; it changes no number
}

/** One Prestige-paid thing in the in-use list (prestige.md). Oldest first; Enable moves it to the end. */
export interface PrestigeEntry {
  id: string;
  kind: 'research' | 'upgrade';
  building: string;        // the researched building, or the building whose tree the node is in ('' for the global relic-slot node)
  node: string | null;     // upgrade: the tree node id (and copy, e.g. 'slot#2')
  label: string;
  cost: number;            // Prestige it holds while enabled
  disabled: boolean;       // D-0307: dark, holds nothing, runs at 0%
  eff: number;             // 0..1, set from the shortfall each week (D-0292, D-0308)
  week: number;            // when bought / last enabled
}

export interface PrestigeDetail { id: string; name: string; amount: number }

export interface PrestigeState {
  held: number;            // the level the base holds, recomputed at End week (D-0292, D-0300); buys check free = held − in use
  entries: PrestigeEntry[];
  sourceDetails?: Record<string, PrestigeDetail[]>; // D-0354: itemized snapshot from the same recount; optional on old saves
  sources: Record<string, number>; // last count by source ('buildings', 'upgrades', 'relics', 'Library' …), for the bar's tooltip
  rungs?: number;          // D-0367: ladder rungs paid so far (engine/base/ladder.ts); absent on an older save, counted from held then
}

/**
 * A Training Ground program (D-0405): one per student. The student holds `skill` and learns it up to `target` (a BASE level),
 * taught by `trainer` (a unit in a Trainer slot); the trainer teaches only up to its own BASE level in the skill. Progress is the
 * student's own skill XP; the program stays (paused, with a reason) when it cannot run and ends when stopped.
 */
export interface Lesson { student: string; trainer: string; skill: string; target: number }

/** One line of a building's work-point sum, for the tooltips (D-0492, engine/base/wp.ts): a worker's work or a standing value (kind 'base'), a
 * building mod or the Prestige-short dimming (kind 'eff'). An 'eff' value is the amount a mod adds to the multiplier (+0.15); the dimming is
 * the factor itself (0.8). `source` says where it comes from, in game words. */
export interface WpPart { label: string; kind: 'base' | 'eff'; value: number; source: string }
/** A building's work points: wp = base × eff (D-0492); `work` is the workers' share of base (Σ W × (1 + worker mods)); `parts` lists base then eff. */
export interface Wp { base: number; eff: number; wp: number; work: number; parts: WpPart[] }

export interface BaseState {
  buildings: Record<string, BuildingState>; // built buildings by name
  lessons: Lesson[];       // the Training Ground's programs, one per student (D-0405)
  research: string[];      // buildings unlocked by research, start nodes included (D-0307); the Library is unlocked, unbuilt
  relicSlots: boolean;     // the one relic-slot upgrade (base.md Open details): opens every building's slot
  prestige: PrestigeState;
  noAccess: Record<string, string[]>; // unit id → goods switched off for it (default: every served good, base.md Open details)
  flows: Record<string, { made: number; used: number; drawn?: number }>; // last week's production and use per good (Stock screen, D-0308); drawn: recipes and toggles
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
  /** D-0453: the same units before the boosts (what last week's WP made alone, as an unboosted building splits them), set by
   * runHomeWork: boostView rebases a boost's gain on it, so a copy bought since last week counts (absent in an older save: made over the factor now). */
  madePlain: Record<string, Record<string, number>>;
  /** D-0453: per building and good made last week, the most extra units more output could have made (0: its make-until target or
   * short inputs, not WP, stopped it; absent: unbounded), set by runHomeWork: boostView caps a boost's gain there. */
  madeMore: Record<string, Record<string, number>>;
  /** Per building, the ticked goods produce skipped last week for short inputs (below target, WP left when tried), each with the
   * inputs short then, set by runHomeWork: the Building card's '⚠ needs' badge reads it off the projection (absent in an older save). */
  starved?: Record<string, Record<string, string[]>>;
}

// ------------------------------------------------------------ commands (engine/base)

export type BaseCommand =
  | { t: 'build'; building: string }                          // goods + gold, no Prestige; research first (D-0301, D-0307)
  | { t: 'buy'; building: string; node: string }               // an upgrade-tree node: Prestige + goods + gold (D-0307; D-0455: an unlimited Job's slot no Prestige)
  | { t: 'boost'; building: string; good: string }             // D-0453: one more copy of a good's output boost at a building: gold only
  | { t: 'goldLevel'; building: string }                      // D-0491: one more level of a building's gold branch (not production, not housing): gold only
  | { t: 'research'; building: string }                       // Prestige only; unlocks Build (D-0307)
  | { t: 'disable'; entry: string } | { t: 'enable'; entry: string } // D-0307
  | { t: 'toggle'; building: string; toggle: string; on: boolean } // D-0300
  | { t: 'tick'; building: string; good: string; on: boolean }     // production checklist (D-0300)
  | { t: 'makeUntil'; building: string; good: string; n: number | null } // D-0324: make until n in stock (null clears); any n: outside choices
  | { t: 'place'; building: string; plot: number }               // D-0317, the designer 2026-11-09: a building to a base plot (swaps with the one there); any plot: outside choices
  | { t: 'assign'; unit: string; building: string; job: number }   // Job board (D-0320); job = index into JOBS[building]
  | { t: 'unassign'; unit: string }
  | { t: 'lesson'; student: string; trainer: string; skill: string; target: number } // D-0405: set (or replace) a student's program
  | { t: 'endLesson'; student: string }                           // D-0405: stop it
  | { t: 'access'; unit: string; good: string; on: boolean }       // Needs: a checkbox per merc per good (D-0300)
  | { t: 'placeRelic'; relic: string; slot: RelicSlotRef }         // D-0427: only a relic of a Type the slot asks for fits
  | { t: 'unplaceRelic'; relic: string }
  | { t: 'theme'; building: string; text: string };                // free text, AI only; outside choices() (ui-ai.md Open details)

/** Where a relic sits. Housing has its slots in its rooms (D-0300); a merc's equipped relic slot is the merc's own (D-0427, D-0431). */
export type RelicSlotRef = { kind: 'building'; building: string } | { kind: 'room'; index: number } | { kind: 'cell'; index: number } | { kind: 'equip'; unit: string };

export type BaseEvent =
  | { t: 'built' | 'upgraded' | 'researched' | 'disabled' | 'enabled'; building: string; node?: string; text: string }
  | { t: 'produced'; building: string; good: string; amount: number; text: string }
  | { t: 'consumed'; good: string; amount: number; text: string }
  | { t: 'shortage'; good: string; text: string }
  | { t: 'prestige'; held: number; inUse: number; text: string; milestone?: true } // milestone: a ladder rung was paid (D-0367)
  | { t: 'morale'; unit: string; morale: number; level: number; text: string };
