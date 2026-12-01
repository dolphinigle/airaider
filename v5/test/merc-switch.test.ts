// D-0601: the merc card lists the other units (the roster's ids) and ◀ ▶ through them; back still returns to where the card was
// first opened from.
import { forPick, toBoard } from './board';
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { mercRing } from '../src/engine/week';
import type { GameState } from '../src/engine/types';

function by(s: GameState, id: string): GameState {
  s = forPick(s, x => x.id === id);
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
}

describe('D-0601 merc card switcher', () => {
  it('lists the other mercs, steps with mnext and mprev, and back returns to the first screen', () => {
    let s = toBoard(newGame({ seed: 7 })); // the card opened from the quest board
    expect(s.roster.mercs.length).toBeGreaterThan(2);
    const start = s.screen.name;
    s = by(s, 'm1');
    const [a, b] = s.roster.mercs;
    expect(s.screen).toMatchObject({ name: 'merc', id: a!.id });
    const ids = choices(s).map(c => c.id);
    expect(ids).not.toContain('m1');                                  // not the card shown
    s.roster.mercs.slice(1).forEach((_, i) => expect(ids).toContain(`m${i + 2}`));
    expect(new Set(ids).size).toBe(ids.length);                       // no id twice
    s = by(s, 'mnext');
    expect(s.screen).toMatchObject({ name: 'merc', id: b!.id, from: start });
    s = by(s, 'mprev');
    expect(s.screen).toMatchObject({ name: 'merc', id: a!.id });
    s = by(s, 'mprev');                                               // wraps to the last
    expect(s.screen.id).toBe(s.roster.mercs.at(-1)!.id);
    s = by(s, 'back');
    expect(s.screen.name).toBe(start);
  });

  it('opened from the roster, merc to merc keeps the roster\'s way back', () => {
    let s = by(newGame({ seed: 7 }), 'roster');
    const from = s.screen.from;
    s = by(s, 'm2');
    s = by(s, 'm1');
    expect(s.screen.from).toBe(from);
    expect(mercRing(s).map(x => x.unit)).toEqual(s.roster.mercs.map(m => m.id));
  });
});
