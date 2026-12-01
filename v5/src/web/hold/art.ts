// The hold's pictures (plan section 2): every file sits under img/hold/ by one naming (rooms/<slug>-<above|below>-t<n>, chibi/<slug>-t<n>,
// parts/..., pano/<biome>-s<season>, decor/decor-<n>, all WebP), with code fallbacks so the screen works before the full set lands: a
// room or chibi icon falls back to the old square building picture, a biome's panorama to the plains', anything else is hidden.
// anchors.json (the stairs' reads) and particles.json (the rooms' and panoramas' particle sources) load once.

import { useEffect, useState } from 'react';
import type { BuildingState } from '../../engine/types';
import { T5_NODE } from '../../engine/index';
import { buildingSlug } from '../look';
import type { ParticleSource } from '../stage/particle-system';
import type { Anchor } from './geom';

/** The art tier (1-6) of an engine tier (1-4): one more once the building's T5 upgrade is bought (D-1122). The only place this maps. */
export const artTier = (b: Pick<BuildingState, 'tier' | 'nodes'>): number => b.tier + ((b.nodes[T5_NODE] ?? 0) > 0 ? 1 : 0);
/** A key under img/hold (no extension) to its file. */
export const holdImg = (key: string): string => `img/hold/${key}.webp`;
export const roomKey = (name: string, below: boolean, tier: number): string => `rooms/${buildingSlug(name)}-${below ? 'below' : 'above'}-t${tier}`;
export const chibiKey = (name: string, tier: number): string => `chibi/${buildingSlug(name)}-t${tier}`;

/** The file to show when a key's own is missing (none: hide it). */
export function fallbackOf(key: string): string | undefined {
  const room = /^(?:rooms\/(.+)-(?:above|below)|chibi\/(.+))-t(\d)$/.exec(key);
  if (room) return `img/buildings/${room[1] ?? room[2]}-t${Math.min(4, Number(room[3]))}.jpg`;
  const pano = /^pano\/(.+)-s(\d)$/.exec(key);
  return pano && pano[1] !== 'plains' ? holdImg(`pano/plains-s${pano[2]}`) : undefined;
}

/** A decoration's height in the scene (the slice's sizes where it drew one; the rest one size until the designer sets them). */
const DECOR_H: Record<number, number> = { 1: 58, 3: 118, 4: 150, 5: 112, 8: 112, 9: 92, 10: 128, 12: 150 };
export const decorH = (n: number): number => DECOR_H[n] ?? 112;

export interface HoldData { anchors: Record<string, Anchor>; particles: Record<string, ParticleSource[]> }
const EMPTY: HoldData = { anchors: {}, particles: {} };
let loading: Promise<HoldData> | null = null;
const json = async (f: string): Promise<Record<string, never>> => { try { const r = await fetch(holdImg(f).replace(/\.webp$/, '.json')); return r.ok ? await r.json() : {}; } catch { return {}; } };
/** anchors.json and particles.json, fetched once for the session (missing files: empty). */
export function useHoldData(): HoldData {
  const [d, setD] = useState<HoldData>(EMPTY);
  useEffect(() => {
    let live = true;
    loading ??= Promise.all([json('anchors'), json('particles')]).then(([anchors, particles]) => ({ anchors, particles }));
    void loading.then(x => { if (live) setD(x); });
    return () => { live = false; };
  }, []);
  return d;
}
