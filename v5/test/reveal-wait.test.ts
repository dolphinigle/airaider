// D-1103 point 1376 (the preload rule, D-0720; the designer: "is fine"): Meet waits for a hidden recruit's card and abilities calls.
// revealPending counts them; the GUI (App.tsx revealNow) waits on it, at most PREP_WAIT_MS.
import { describe, expect, it } from 'vitest';
import { newGame, revealPending } from '../src/engine/index';
import { prepareUnit } from '../src/engine/roster';
import type { Ticket } from '../src/engine/types';

describe('point 1376: a ticket waits for its card', () => {
  it('a hidden recruit\'s card call counts as pending for its ticket and for "all"; none once answered', () => {
    const s = newGame({ seed: 3 }), t: Ticket = { id: 'tx', kind: 'recruit', star: 4, level: 1, leans: [], text: 'Stranger (recruit)', from: 'inn', week: 1 };
    s.roster.tickets.push(t); prepareUnit(s, t);
    const id = s.roster.hidden!.tx!.id;
    expect(revealPending(s, 'tx')).toBe(1);
    expect(revealPending(s, 'all')).toBe(1);
    expect(revealPending(s, 'nope')).toBe(0);
    s.ai.requests = s.ai.requests.filter(r => r.ref !== id);
    expect(revealPending(s, 'tx')).toBe(0);
  });
});
