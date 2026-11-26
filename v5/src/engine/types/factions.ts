// D-1122: factions, part 1, the favour economy (docs/design/factions.artifact.html). Favour itself is a good in `s.stock` under its
// faction's favour key (factions/index.ts favourKey), so the Embassy's tiles make it as any workshop makes its goods; this state holds
// the two lanes' meters and what the lanes have given for good (the blueprints, the race searches bought).

/**
 * One lane reward in progress (D-1103 points 381-383): `step` the ladder step it was rolled at, `need` its meter's size (the value
 * lane: WP; the free lane: weeks), `fill` the meter. The free lane's reward is rolled at its start (`kind`, `star`); the value lane's
 * prize is drawn when it arrives (a loot pull worth `need` WP), hidden until then either way.
 */
export interface LaneReward { step: number; need: number; fill: number; kind: 'pull' | 'unit' | 'race' | 't5'; star?: number }
/** A lane: the reward in progress and the rewards saved when favour fell below their step (point 382: resumed on a climb back). */
export interface LaneState { cur: LaneReward | null; saved: LaneReward[] }
export interface FactionLanes { value: LaneState; free: LaneState }

export interface FactionsState {
  lanes: Record<string, FactionLanes>; // by faction id
  blueprints: string[];    // owned for good: 'race:<race>' (a race's search, point 385), 't5:<building>' (its T5 upgrade, point 368)
  searches: string[];      // the races whose free search upgrade was clicked (the Kin notice may tick them)
}

/** D-1122: the free race search upgrade (point 385), clicked once its blueprint is owned. */
export type FactionsCommand = { t: 'raceSearch'; race: string };
