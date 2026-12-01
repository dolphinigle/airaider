// A building's upgrade screen's view state (docs/design/research-screen.md; D-1192): per viewer, never game state. Only the picked
// node lives here (so it outlives a re-render); the building on view is the engine's screen id.

import { useSyncExternalStore } from 'react';
import { choices } from '../engine/index';
import type { Choice, Command, StepResult } from '../engine/types';

export interface ResearchView {
  pick: string | null;     // the picked node: '<building>/<node key>'
}
let view: ResearchView = { pick: null };
const subs = new Set<() => void>();

export const getView = (): ResearchView => view;
export function setView(patch: Partial<ResearchView> | ((v: ResearchView) => Partial<ResearchView>)): void {
  view = { ...view, ...(typeof patch === 'function' ? patch(view) : patch) };
  subs.forEach(f => f());
}
export function useResearchView(): ResearchView {
  return useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, getView, getView);
}

/**
 * D-1192: walk to one building's own upgrade screen through listed choices only (from a screen that does not list its door, as the
 * Needs screen or a lesson screen): the open choice that names it (the Base screen's build menu door, a card's Upgrades), else back
 * until it is listed, at most four hops.
 */
export function walkToResearch(cs: Choice[], act: (cmd: Command) => StepResult | null, building: string): void {
  let now = cs;
  for (let hop = 0; hop < 4; hop++) {
    const rs = now.find(c => c.cmd.t === 'open' && c.cmd.screen === 'research' && c.cmd.id === building);
    if (rs) { setView({ pick: null }); act(rs.cmd); return; }
    const back = now.find(c => c.cmd.t === 'back'), r = back ? act(back.cmd) : null;
    if (!r) return;
    now = choices(r.state);
  }
}
