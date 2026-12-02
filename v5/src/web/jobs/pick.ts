// The jobs module's view state (D-1198; D-1103 point 917): whether a jobs view is open (the Jobs screen, or the hold on its Jobs
// layer), so the right panel turns into the jobs panel, and the building picked on it (its room page). View state only, one per page.

import { useSyncExternalStore } from 'react';

type Pick = { on: number; building: string | null };
let snap: Pick = { on: 0, building: null };
const subs = new Set<() => void>();
const set = (p: Pick): void => { snap = p; for (const f of subs) f(); };
const sub = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** A jobs view mounts: the panel follows it; unmounting clears the pick. Returns the unmount. */
export function openJobsView(): () => void {
  set({ on: snap.on + 1, building: snap.building });
  return () => set({ on: Math.max(0, snap.on - 1), building: null });
}
export const pickBuilding = (name: string | null): void => set({ ...snap, building: snap.building === name ? null : name });
export const clearPick = (): void => { if (snap.building) set({ ...snap, building: null }); };
export const useJobsPick = (): Pick => useSyncExternalStore(sub, () => snap);
