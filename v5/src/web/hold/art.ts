// The hold's pictures (plan section 2): every file sits under img/hold/ by one naming (rooms/<slug>-<above|below>-t<n>, chibi/<slug>-t<n>,
// parts/..., pano/<biome>-s<season>, decor/decor-<n>, all WebP), with code fallbacks so the screen works before the full set lands: a
// room or chibi icon falls back to the old square building picture, a biome's panorama to the plains', anything else is hidden.
// anchors.json (the stairs' reads), particles.json (the rooms' and panoramas' particle sources) and the Entrance's two reads (E-0434:
// entrance/entrance.json, the backdrop's wall line per tier; entrance/gatehouse.json, the gatehouse's sizes) load once.

import { useEffect, useState } from 'react';
import type { BuildingState, GameState, Quest } from '../../engine/types';
import { P, T5_NODE, atHome, rungsPaid, slotOf } from '../../engine/index';
import type { RoomSpec } from '../stage/stage';
import { artName, buildingSlug } from '../look';
import type { ParticleSource } from '../stage/particle-system';
import type { Anchor } from './geom';

/** The art tier (1-6) of an engine tier (1-4): one more once the building's T5 upgrade is bought (D-1122). The only place this maps. */
export const artTier = (b: Pick<BuildingState, 'tier' | 'nodes'>): number => b.tier + ((b.nodes[T5_NODE] ?? 0) > 0 ? 1 : 0);
/** D-1103 point 895: the Entrance's art tier (the homecoming backdrop and the gatehouse): 1, plus one at each of P.hold.entranceRungs paid. */
export const entranceTier = (s: GameState): number => 1 + P.hold.entranceRungs.filter(k => rungsPaid(s) > k).length;
/** A key under img/hold (no extension) to its file. */
export const holdImg = (key: string): string => `img/hold/${key}.webp`;
export const roomKey = (name: string, below: boolean, tier: number): string => `rooms/${buildingSlug(artName(name))}-${below ? 'below' : 'above'}-t${tier}`;
export const chibiKey = (name: string, tier: number): string => `chibi/${buildingSlug(artName(name))}-t${tier}`;

/** The file to show when a key's own is missing (none: hide it). */
export function fallbackOf(key: string): string | undefined {
  const room = /^(?:rooms\/(.+)-(?:above|below)|chibi\/(.+))-t(\d)$/.exec(key);
  if (room) return `img/buildings/${room[1] ?? room[2]}-t${Math.min(4, Number(room[3]))}.jpg`;
  const pano = /^pano\/(.+)-s(\d)$/.exec(key);
  return pano && pano[1] !== 'plains' ? holdImg(`pano/plains-s${pano[2]}`) : undefined;
}

/**
 * D-1103 point 887: a hold room as the battle stage's room (a raid fought at home; the node's room is the building's name). Its painted room
 * at its first slot's place (above or below ground) and art tier; when that file is missing, the open slot's picture of that place (the
 * stage is 16:9, so never the square building picture the hold falls back to). Indoors, its particles from particles.json, footsteps on wood
 * above ground and on stone below (Claude's). A name with no slot or no building ('' too: a hold with no rooms) shows the open slot.
 */
export function holdRoomSpec(s: GameState, name: string): RoomSpec {
  const b = name ? s.base.buildings[name] : undefined, cell = name ? slotOf(s, name)[0] : undefined, below = (cell?.floor ?? 0) < 0;
  const open = holdImg(`open/open-${below ? 'below' : 'above'}`), step = below ? 'step-stone' as const : 'step-wood' as const;
  if (!b || !cell) return { src: open, name: name || 'The hold', cover: 'indoor', step };
  const key = roomKey(name, below, artTier(b));
  return { src: holdImg(key), fallback: open, name, cover: 'indoor', particles: { url: holdImg('particles').replace(/\.webp$/, '.json'), key }, step };
}
/** Every room a quest fought at home plays in, by its nodes' room (a node without one: ''); none for a quest away. */
export function holdRoomSpecs(s: GameState, q: Quest): Record<string, RoomSpec> {
  return atHome(q) ? Object.fromEntries([...new Set(q.nodes.map(n => n.room ?? ''))].map(r => [r, holdRoomSpec(s, r)])) : {};
}

/** A decoration's height in the scene (the slice's sizes where it drew one; the rest one size until the designer sets them). */
const DECOR_H: Record<number, number> = { 1: 58, 3: 118, 4: 150, 5: 112, 8: 112, 9: 92, 10: 128, 12: 150 };
export const decorH = (n: number): number => DECOR_H[n] ?? 112;

/** entrance/entrance.json (E-0434): the backdrop's wall line per tier ("t1": y px of its 1520 x 855) and how far under it the panorama's
 *  bottom goes. */
export interface EntranceData { wall_line?: Record<string, number>; pano_bottom_below_wall_px?: number }
/** gates: entrance/gatehouse.json's sizes ("t1": [w, h]). */
export interface HoldData { anchors: Record<string, Anchor>; particles: Record<string, ParticleSource[]>; entrance: EntranceData; gates: Record<string, [number, number]> }
const EMPTY: HoldData = { anchors: {}, particles: {}, entrance: {}, gates: {} };
let loading: Promise<HoldData> | null = null;
const json = async (f: string): Promise<Record<string, never>> => { try { const r = await fetch(holdImg(f).replace(/\.webp$/, '.json')); return r.ok ? await r.json() : {}; } catch { return {}; } };
/** The hold's reads, fetched once for the session (missing files: empty). */
export function holdData(): Promise<HoldData> {
  return (loading ??= Promise.all([json('anchors'), json('particles'), json('entrance/entrance'), json('entrance/gatehouse')])
    .then(([anchors, particles, entrance, gate]) => ({ anchors, particles, entrance, gates: (gate as { sizes?: HoldData['gates'] }).sizes ?? {} })));
}
export function useHoldData(): HoldData {
  const [d, setD] = useState<HoldData>(EMPTY);
  useEffect(() => {
    let live = true;
    void holdData().then(x => { if (live) setD(x); });
    return () => { live = false; };
  }, []);
  return d;
}
