// D-1103 point 1570 (the designer: "theres a slight lag when assigning battle item, probably because you have to simulate the results
// for 64 trials. can you do it async instead"): a quest's odds (the engine's estimateQuest, P.fight.oddsRuns test fights) worked out after
// the render, one estimate a task, so a click (an item packed, a merc seated) answers at once; until the new odds are in, the last ones
// show. The first time a card shows (nothing to show yet) it is worked out at once, as before, unless `lazy` (then null until done).

import { useEffect, useReducer, useRef } from 'react';
import type { GameState, Quest } from '../engine/types';
import { estimateQuest } from '../engine/index';

type Est = ReturnType<typeof estimateQuest>;
const cache = new WeakMap<GameState, Map<string, Est>>();
const queue: (() => void)[] = [];
let busy = false;
function pump(): void {
  if (busy || !queue.length) return;
  busy = true;
  setTimeout(() => { const job = queue.shift(); try { job?.(); } finally { busy = false; pump(); } }, 0);
}
function store(s: GameState, key: string, e: Est): Est {
  let m = cache.get(s);
  if (!m) cache.set(s, (m = new Map()));
  m.set(key, e);
  return e;
}
const keyOf = (q: Quest, squad: string[], items?: Record<string, string>): string => `${q.id}|${squad.join(',')}|${items ? JSON.stringify(items) : ''}`;

export function useEstimate(s: GameState, q: Quest, squad: string[], items?: Record<string, string>, lazy = false): Est | null {
  const key = keyOf(q, squad, items), [, done] = useReducer((x: number) => x + 1, 0), last = useRef<{ key: string; e: Est } | null>(null);
  let hit = cache.get(s)?.get(key) ?? null;
  if (!hit && !last.current && !lazy) hit = store(s, key, estimateQuest(s, q, squad, undefined, items)); // the first showing: at once
  useEffect(() => {
    if (cache.get(s)?.has(key)) return;
    let live = true;
    queue.push(() => { if (!live) return; if (!cache.get(s)?.has(key)) store(s, key, estimateQuest(s, q, squad, undefined, items)); done(); });
    pump();
    return () => { live = false; };
  }, [s, key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (hit) last.current = { key, e: hit };
  return hit ?? last.current?.e ?? null;
}
