// engine/world: the world map (D-1125; docs/design/world-map.artifact.html; D-1103 points 337-338, 451-464). One painted map for the
// scenario: every quest's LOCATION, the faction homes and the company's base are points on it. In play it does very little: distance
// never matters, and the one effect is the base's biome on two gatherers (map.ts biomeMult, read by base/wp.ts). The rest are reads:
// each quest's place (its biome and region, for the events system's regional conditions), this week's pins, the won quests' marks
// (from the chronicle, D-1121), and the views both UIs show (the web map; the text UI's `map` screen lists the same places).

import type { GameState, Quest } from '../types';
import { BIOMES, FACTION_HOMES, type Biome } from '../data/worldmap';
import { questLocation } from '../quest/board';
import { baseBiome, baseBiomeLine, biomeEffectText, placeOf, type MapPlace, type Region } from './map';

export * from './map';
export { BIOMES, FACTION_HOMES, GATHERERS, MAP_BIO, MAP_H, MAP_OWNER, MAP_W, homeAt, homeOf, type Biome, type BiomeDef, type FactionHome } from '../data/worldmap';

/** D-1125 (the page's "In v5", point 5 of the build): a quest's place on the map: its LOCATION's name, biome, compass region and pin cell. */
export const questPlace = (s: GameState, q: Pick<Quest, 'place' | 'foeType'>): MapPlace | null => placeOf(s, questLocation(q).dir);
/** A quest's biome (its LOCATION's), for regional conditions ("quests in the north: tundra, taiga"). */
export const questBiome = (q: Pick<Quest, 'place' | 'foeType'>): Biome => questLocation(q).biome as Biome;
/** A quest's compass region in this game. */
export const questRegion = (s: GameState, q: Pick<Quest, 'place' | 'foeType'>): Region | null => questPlace(s, q)?.region ?? null;

/** D-1125 (the page's "Coming home": "A won quest leaves a small mark on its pin"): the LOCATIONs the company has won a quest at, with
 *  how many times, read from the chronicle's quest_won entries (D-1121). */
export function wonPlaces(s: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of s.chronicle ?? []) if (m.kind === 'quest_won' && m.place) out[m.place] = (out[m.place] ?? 0) + 1;
  return out;
}

/** One pin of the map view. */
export interface MapPin extends MapPlace { quest?: { id: string; title: string; difficulty: string; foeType: string; planned: boolean }; won: number }
/** Both UIs' map: the base (its biome and effect), this week's quests as pins, the faction homes, and the places won before. */
export interface MapView {
  base: MapPlace & { line: string; effect: string };
  moved: { name: string; from: string } | null;
  quests: MapPin[];
  homes: (MapPlace & { faction: string; factionName: string; where: string; landmark: string; banner: [string, string] })[];
  won: MapPin[];
}
export function mapView(s: GameState): MapView {
  const won = wonPlaces(s), plan = s.quest.plan.quest;
  const b = placeOf(s, 'base')!, mv = s.map?.moved;
  const quests = s.quest.board.flatMap((q): MapPin[] => {
    const p = questPlace(s, q);
    return p ? [{ ...p, won: won[p.id] ?? 0, quest: { id: q.id, title: q.title, difficulty: q.difficulty, foeType: q.foeType, planned: q.id === plan && s.quest.plan.squad.length > 0 } }] : [];
  });
  const onBoard = new Set(quests.map(q => q.id));
  return {
    base: { ...b, line: baseBiomeLine(s), effect: biomeEffectText(baseBiome(s)) },
    moved: mv ? { name: placeOf(s, mv.loc)?.name ?? mv.loc, from: placeOf(s, mv.from)?.name ?? mv.from } : null,
    quests,
    homes: FACTION_HOMES.map(h => ({ ...placeOf(s, h.dir)!, faction: h.faction.id, factionName: h.faction.name, where: h.where, landmark: h.landmark, banner: h.faction.banner })),
    won: Object.entries(won).filter(([id]) => !onBoard.has(id)).flatMap(([id, n]) => { const p = placeOf(s, id); return p ? [{ ...p, won: n }] : []; }),
  };
}

const at = (p: MapPlace): string => `${p.region}, ${p.biomeName}`;
/** The text UI's `map` screen (text parity: the map is a picture only): the base, this week's quests with their region and biome, the faction homes. */
export function mapLines(s: GameState): string[] {
  const v = mapView(s);
  return [
    `World map (a picture in the GUI; distance never matters). ${v.base.line}, at the ${v.base.region} (cell ${v.base.cell % 30 + 1}, ${Math.floor(v.base.cell / 30) + 1}).`,
    ...(v.moved ? [`  The base took the only cell of ${v.moved.name}, which moved to a cell taken from ${v.moved.from}.`] : []),
    'This week\'s quests:',
    ...(v.quests.length ? v.quests.map(q => `  ${q.quest!.difficulty} · ${q.quest!.title} · ${q.name} (${at(q)})${q.quest!.planned ? ' · the plan: the squad goes here' : ''}${q.won ? ` · won here ${q.won}×` : ''}`) : ['  (none)']),
    'Faction homes (event quests only, never on the board):',
    ...v.homes.map(h => `  ${h.factionName}: ${h.name} (${at(h)}) · "${h.landmark}"`),
    ...(v.won.length ? ['Won before (marks on the map):', ...v.won.map(p => `  ${p.name} (${at(p)}) · won ${p.won}×`)] : []),
    `Biomes: ${Object.entries(BIOMES).filter(([, d]) => !d.water).map(([k, d]) => `${d.name} ${biomeEffectText(k as Biome)}`).join(' · ')}.`,
  ];
}
