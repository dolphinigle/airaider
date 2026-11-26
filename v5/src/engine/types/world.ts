// D-1125: the world map's per-game state (docs/design/world-map.artifact.html "The company's base"). The map itself ships with the
// scenario (data/worldmap.ts); a game only stores where its base settled and the one LOCATION that had to move for it.

/**
 * `base`: the base's cell (a land cell, taken from its territory). `moved`: when that territory had only this cell, its LOCATION
 * moved to cell `to`, taken from territory `from` (the nearest free cell of its biome in a territory with cells to spare that stays
 * in one piece); null when none moved.
 */
export interface MapState { base: number; moved: { loc: string; to: number; from: string } | null }
