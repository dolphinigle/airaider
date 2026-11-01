import { describe, expect, it } from 'vitest';
import { float, int, seedRng, shuffle } from '../src/engine/rng';
import { choices, newGame, step } from '../src/engine';

describe('rng', () => {
  it('replays the same stream from the same seed', () => {
    const a = seedRng(7), b = seedRng(7);
    expect(Array.from({ length: 5 }, () => float(a))).toEqual(Array.from({ length: 5 }, () => float(b)));
  });
  it('survives a JSON round-trip mid-stream', () => {
    const r = seedRng(42); int(r, 1, 6);
    const copy = JSON.parse(JSON.stringify(r));
    expect(int(copy, 1, 100)).toBe(int(r, 1, 100));
  });
  it('shuffle keeps the items', () => {
    expect(shuffle(seedRng(1), [1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });
});

describe('engine skeleton', () => {
  it('step never mutates its input', () => {
    const s = newGame({ seed: 3 }), before = JSON.stringify(s);
    const { events } = step(s, { t: 'nope' });
    expect(JSON.stringify(s)).toBe(before);
    expect(events[0]?.t).toBe('error');
    expect(choices(s)).toEqual([]);
  });
});
