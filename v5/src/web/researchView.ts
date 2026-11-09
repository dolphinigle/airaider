// The Research screen's view state (D-0462 item 6): per viewer, never game state. It lives in the web UI (this module, so it
// outlives the screen) and is mirrored to localStorage 'airaider.v5.research'; every read and write is in try/catch, and the
// screen works the same without storage. First visit: every group closed.

import { useSyncExternalStore } from 'react';

export type SinkSort = 'payback' | 'cost' | 'building';
export interface ResearchView {
  groups: string[];        // the open groups
  buildings: string[];     // the open buildings
  inUse: boolean;          // the "Prestige in use" row is open
  sort: SinkSort;          // the dock's sort (Payback by default)
  affordable: boolean;     // the dock's "Affordable only"
  hideBought: boolean;     // off by default
  dockClosed: boolean;     // the Gold sinks dock is collapsed
}
const KEY = 'airaider.v5.research';
const FIRST: ResearchView = { groups: [], buildings: [], inUse: false, sort: 'payback', affordable: false, hideBought: false, dockClosed: false };

function read(): ResearchView {
  try {
    const raw = localStorage.getItem(KEY), v = raw ? (JSON.parse(raw) as Partial<ResearchView>) : {};
    return {
      ...FIRST, ...v,
      groups: Array.isArray(v.groups) ? v.groups : [], buildings: Array.isArray(v.buildings) ? v.buildings : [],
      sort: v.sort === 'cost' || v.sort === 'building' ? v.sort : 'payback',
    };
  } catch { return { ...FIRST }; }
}
let view: ResearchView = read();
const subs = new Set<() => void>();

export const getView = (): ResearchView => view;
export function setView(patch: Partial<ResearchView> | ((v: ResearchView) => Partial<ResearchView>)): void {
  view = { ...view, ...(typeof patch === 'function' ? patch(view) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(view)); } catch { /* storage off: the view still works this session */ }
  subs.forEach(f => f());
}
export function useResearchView(): ResearchView {
  return useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, getView, getView);
}
const toggle = (list: string[], x: string, on?: boolean): string[] => ((on ?? !list.includes(x)) ? [...new Set([...list, x])] : list.filter(y => y !== x));
export const toggleGroup = (g: string, on?: boolean): void => setView(v => ({ groups: toggle(v.groups, g, on) }));
export const toggleBuilding = (b: string, on?: boolean): void => setView(v => ({ buildings: toggle(v.buildings, b, on) }));

/**
 * D-0462 item 7: "Upgrades on Research" from a building card: Research opens with the building's group and the building open, and
 * scrolls it into view once (the screen reads `focus` when it mounts and clears it once scrolled).
 */
let focus: { building: string; boost?: string } | null = null;
export function focusResearch(group: string, building: string, boost?: string): void {
  setView(v => ({ groups: toggle(v.groups, group, true), buildings: toggle(v.buildings, building, true) }));
  focus = { building, ...(boost ? { boost } : {}) };
}
/** The pending focus, or null (left in place until `clearFocus`, so a remount in development still finds it). */
export const peekFocus = (): { building: string; boost?: string } | null => focus;
export const clearFocus = (): void => { focus = null; };
