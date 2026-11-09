// The Research screen's view state (docs/design/research-screen.md "Navigation"): per viewer, never game state. The building on
// view, the map, the "I want more" goal and the picked node live in this module (so they outlive the screen); the building and the
// goal are mirrored to localStorage 'airaider.v5.research' as a convenience. Every read and write is in try/catch, and the screen
// works the same without storage.

import { useSyncExternalStore } from 'react';
import { choices, type Goal } from '../engine/index';
import type { Choice, Command, StepResult } from '../engine/types';

export interface ResearchView {
  building: string | null; // the building on view (null: the engine's default, defaultBuilding)
  map: boolean;            // the research map instead of a building's tree
  goal: Goal | null;       // the "I want more" chip that is on
  pick: string | null;     // the picked node: '<building>/<node key>' (not stored)
  upkeep: boolean;         // the Prestige upkeep drawer is open (not stored)
}
const KEY = 'airaider.v5.research';
const FIRST: ResearchView = { building: null, map: false, goal: null, pick: null, upkeep: false };
const GOAL_NAMES: Goal[] = ['Morale', 'Prestige', 'Goods', 'Recruits', 'Quests'];

function read(): ResearchView {
  try {
    const raw = localStorage.getItem(KEY), v = raw ? (JSON.parse(raw) as Partial<ResearchView>) : {};
    return { ...FIRST, building: typeof v.building === 'string' ? v.building : null, goal: GOAL_NAMES.includes(v.goal as Goal) ? (v.goal as Goal) : null };
  } catch { return { ...FIRST }; }
}
let view: ResearchView = read();
const subs = new Set<() => void>();

export const getView = (): ResearchView => view;
export function setView(patch: Partial<ResearchView> | ((v: ResearchView) => Partial<ResearchView>)): void {
  view = { ...view, ...(typeof patch === 'function' ? patch(view) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify({ building: view.building, goal: view.goal })); } catch { /* storage off: the view still works this session */ }
  subs.forEach(f => f());
}
export function useResearchView(): ResearchView {
  return useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, getView, getView);
}

/**
 * Research opened on one building (a building card's Upgrades button, the Dormitory's room tile, the Base tile's ▲N badge): its
 * tree on view, the map closed, nothing picked. `_group` is the old outline's group (kept so the callers need no change).
 */
export function focusResearch(_group: string, building: string, _boost?: string): void {
  setView({ building, map: false, pick: null });
}
/** Research opened with an "I want more" goal on (a merc's Morale bar: Morale). */
export const focusResearchGoal = (goal: Goal): void => setView({ goal, map: false, building: null, pick: null });

/**
 * Research is a listed door of the base screen and of a building card: from a screen that does not list it (the Needs screen, a
 * merc card), walk there through listed choices only (back until it is listed, at most four hops), as the Needs screen walks to a
 * merc card. Call focusResearch or focusResearchGoal first.
 */
export function walkToResearch(cs: Choice[], act: (cmd: Command) => StepResult | null): void {
  let now = cs;
  for (let hop = 0; hop < 4; hop++) {
    const rs = now.find(c => c.id === 'research' && c.cmd.t === 'open');
    if (rs) { act(rs.cmd); return; }
    const back = now.find(c => c.cmd.t === 'back'), r = back ? act(back.cmd) : null;
    if (!r) return;
    now = choices(r.state);
  }
}
