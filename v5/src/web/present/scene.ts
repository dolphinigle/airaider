// What the board's posters, the briefing stage and the homecoming put on the stage (D-1117), as data from the engine's quest card (D-1114:
// Quest.place, the nodes' rooms and curios). Pure: no canvas, so the tests read it.
import type { GameState, Merc, Quest } from '../../engine/types';
import { artKey, atHome, baseBiome, locationOf, questLocation, seasonAt, type Location } from '../../engine/index';
import { foeArchSheet, hasFoeSheet, mercSheetOf, roomSrc, weaponGlowOf } from '../stage/assets';
import { ARCHETYPES } from '../../engine/data/foes';
import type { ActorSpec, RoomSpec } from '../stage/stage';
import { entranceTier, fallbackOf, holdImg, holdRoomSpecs, type EntranceData } from '../hold/art';
import { skyStops } from '../hold/Backdrop';

export interface Scene { location: Location; room: string; hour: number; weather: string; foes: ActorSpec[]; prize: string | null; rooms?: Record<string, RoomSpec> } // rooms: a raid at home's hold rooms (the stage's setPlace rooms)

/** The boss fight's node, else the last fight (easy's lone elite fight). */
const leadFight = (q: Quest): number => { const b = q.nodes.findIndex(n => n.kind === 'fight' && n.boss); return b >= 0 ? b : q.nodes.map(n => n.kind).lastIndexOf('fight'); };

/**
 * A quest's window (D-1103 points 182, 287-289; presentation.md "The board"): the room its LOCATION opens on (the first node's), at the hour
 * the quest starts in its one weather; the lead fight's line (at most three of the enemy type's sheet, the boss last with its aura, an
 * easy quest's elite first with the elite aura); the reward check's curio behind them as the prize (none when the card has no reward check).
 */
/** The poster's foes are not dealt yet: each slot shows one of the type's archetypes, picked by the quest's id (the same every time). */
const posterArch = (q: Quest, i: number): string => { let h = 0; for (const c of `${q.id}:${i}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ARCHETYPES[h % ARCHETYPES.length]!.name; };
export function questScene(q: Quest, s?: GameState): Scene {
  // D-1103 point 887: a raid fought at home opens on its first node's hold room (the state reads the hold: its place and art tier)
  const home = atHome(q), rooms = home && s ? holdRoomSpecs(s, q) : undefined;
  const location = questLocation(q), first = q.nodes[0]?.room, room = home ? first ?? '' : first && location.rooms.some(r => r.slug === first) ? first : location.rooms[0]!.slug;
  const lead = q.nodes[leadFight(q)], n = lead?.kind === 'fight' ? Math.max(1, Math.min(3, lead.foes)) : 1, boss = lead?.kind === 'fight' && lead.boss;
  const foes: ActorSpec[] = !hasFoeSheet(q.foeType) ? [] : Array.from({ length: n }, (_, i) => ({
    id: `foe${i}`, side: 'foe' as const, sheet: foeArchSheet(q.foeType, posterArch(q, i)), slot: i,
    ...(boss && i === n - 1 ? { boss: true } : !boss && i === 0 ? { status: { aura: 'elite' as const } } : {}),
  }));
  const pc = q.nodes.find(x => x.kind === 'check' && x.prize), prize = pc?.kind === 'check' && pc.curio && location.curios.some(c => c.slug === pc.curio) ? pc.curio : null;
  return { location, room, hour: q.place.hour, weather: q.place.weather, foes, prize, ...(rooms ? { rooms } : {}) };
}

/** Where the prize stands: behind the line, between the squad's side and the foes, smaller than at a check. */
export const PRIZE_AT = { x: 0.5, scale: 0.75 };

/** The yard the squad walks home into (Claude's pick, D-1117): the fort's training yard at dusk, clear. Since D-1103 point 889 only the
 *  fallback for a missing Entrance (homePlace). */
export const HOME = { location: locationOf('Stronghold', 'Soldiers')!, room: 'training-yard', hour: 18, weather: 'clear' };
export interface HomePlace { location: Location; room: string; hour: number; weather: string; rooms?: Record<string, RoomSpec> }

/**
 * D-1103 point 889: the squad comes home to the fort's Entrance (E-0434's backdrop, its tier the Prestige ladder's, entranceTier, D-1103 point 893; was the War Room's art tier, tier 1 with no War
 * Room), drawn over the season's sky and the hold's own panorama for its biome and the current season (the strip the hold view shows),
 * the panorama's bottom 20 px under the tier's wall line (entrance.json). Still HOME's hour and weather; outdoors, footsteps on the dirt
 * and gravel of tiers 1-2 and on stone above (Claude's). No wall line read (entrance.json missing): HOME's training yard as before; the
 * Entrance's picture missing: the yard's picture (the stage's own-room fallback).
 */
export function homePlace(s: GameState, e: EntranceData): HomePlace {
  const t = entranceTier(s), wall = e.wall_line?.[`t${t}`];
  if (typeof wall !== 'number') return HOME;
  const season = seasonAt(s, s.week).index + 1, pano = `pano/${baseBiome(s)}-s${season}`, fb = fallbackOf(pano);
  const spec: RoomSpec = {
    src: holdImg(`entrance/entrance-t${t}`), fallback: roomSrc(HOME.location, HOME.room), name: 'The Entrance', cover: 'outdoor', step: t <= 2 ? 'step-dirt' : 'step-stone',
    under: { sky: skyStops(season), src: holdImg(pano), ...(fb ? { fallback: fb } : {}), bottom: wall + (e.pano_bottom_below_wall_px ?? 20) },
  };
  return { ...HOME, room: 'entrance', rooms: { entrance: spec } };
}

/** A merc on the stage: its own sheet (mercSheetOf) and weapon glow, in squad slot `slot` (front 0); null without art. */
export function mercSpec(m: Merc, slot: number, extra: Partial<ActorSpec> = {}): ActorSpec | null {
  const sheet = mercSheetOf(m), glow = weaponGlowOf(m); // D-1103 point 1205: its weapon glows here as in the fight
  return sheet ? { id: m.id, side: 'squad', sheet, slot, ...(glow ? { status: { glow } } : {}), ...extra } : null;
}
/** A merc's battle cry by its art's gender (sounds.json cry-man / cry-woman). */
export const cryOf = (m: Merc): 'cry-man' | 'cry-woman' => (artKey(m)?.split('/')[0]?.endsWith('-woman') ? 'cry-woman' : 'cry-man');

/** A still's cache key: everything that changes the picture. */
export const sceneKey = (sc: Scene): string => [sc.location.dir, sc.rooms?.[sc.room]?.src ?? '', sc.room, sc.hour, sc.weather, sc.prize ?? '', ...sc.foes.map(f => `${f.sheet.base}${f.boss ? '!' : f.status?.aura ? '*' : ''}`)].join('|');
