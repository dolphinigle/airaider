// D-1122: factions, part 1, the favour economy (docs/design/factions.artifact.html). Favour itself is a good in `s.stock` under its
// faction's favour key (factions/index.ts favourKey), so the Embassy's tiles make it as any workshop makes its goods; this state holds
// the two lanes' meters and what the lanes have given for good (the blueprints; a race's blueprint opens its Kin notice tick, point 1306).

/**
 * One lane reward in progress (D-1103 points 381-383): `step` the ladder step it was rolled at, `need` its meter's size (the value
 * lane: WP; the free lane: weeks), `fill` the meter. The free lane's reward is rolled at its start (`kind`, `star`); the value lane's
 * prize is drawn when it arrives (a loot pull worth `need` WP), hidden until then either way.
 */
export interface LaneReward { step: number; need: number; fill: number; kind: 'pull' | 'unit' | 'race' | 't5'; star?: number; unit?: 'recruit' | 'captive' } // unit: rolled when its meter fills (D-1103 point 1657)
/** A lane: the reward in progress and the rewards saved when favour fell below their step (point 382: resumed on a climb back). */
export interface LaneState { cur: LaneReward | null; saved: LaneReward[]; begun?: boolean } // begun: its first reward has started (it starts P.factions.headStart filled)
export interface FactionLanes { value: LaneState; free: LaneState }

export interface FactionsState {
  lanes: Record<string, FactionLanes>; // by faction id
  blueprints: string[];    // owned for good: 'race:<race>' (a race's search, point 385), 't5:<building>' (its T5 upgrade, point 368)
  relations?: RelationEvent[]; // D-1124: the relation events forecast or running (at most P.factionDeals.relation.max)
  firstQuest?: number;     // D-1103 point 1410: the week the Embassy's first faction quest was dealt (once a game)
  // D-1103 point 1657: a faction's first-time events (events/firsts.ts): the ids queued or done, the rewards that wait for theirs, and
  // the faction whose quest this week's board deals for sure (favour 10's event)
  firsts?: string[];
  held?: Record<string, LaneReward>;
  questFrom?: { id: string; week: number };
  standing?: Record<string, { best: number; band: 'ok' | 'out' | 'debt' }>; // D-1127: each faction's highest ladder step reached and its band (10 up, under 10, −10 down), for the standing notices
}

/**
 * D-1124 (D-1103 points 387-393, 488-489): a relation event between two factions, one of six shapes (a kind x a stance). Forecast when
 * rolled (`announced`), it runs from week `starts` to week `ends` (both in), then ends; a conflict names its `winner` then (flavour only).
 */
export type RelationKind = 'military' | 'trade' | 'intelligence';
export type RelationStance = 'conflict' | 'alliance';
export interface RelationEvent { id: string; a: string; b: string; kind: RelationKind; stance: RelationStance; announced: number; starts: number; ends: number; winner?: string }

/** D-1124 (D-1103 points 402-407): a faction quest's weird mod: the squad deals x0.6, a merc with the answer (a non-battle skill, or a race) hits x4 on top. */
export type WeirdMod = { kind: 'skill'; skill: string } | { kind: 'race'; race: string };

/**
 * D-1124: who brought a quest or a request (D-1103 points 397, 402): its faction (absent on the deal: "No faction"), the envoy's name (the
 * AI's, or a hashed fallback), the relation event that dealt it, a quest's weird mod, and the free favour a win pays by faction id
 * (stamped when dealt; a conflict's other side negative).
 */
export interface DealFaction { id: string; envoy: string; event?: string; weird?: WeirdMod; favour: Record<string, number> }

