import { describe, expect, it } from 'vitest';
import { choices, clone, newGame, step } from '../src/engine/index';
import { chance, float, int, pick, seedRng, shuffle, weighted } from '../src/engine/rng';

describe('rng', () => {
  it('is deterministic per seed', () => {
    const a = seedRng(42), b = seedRng(42), c = seedRng(43);
    const xs = Array.from({ length: 20 }, () => float(a));
    const ys = Array.from({ length: 20 }, () => float(b));
    expect(xs).toEqual(ys);
    expect(Array.from({ length: 20 }, () => float(c))).not.toEqual(xs);
  });
  it('helpers stay in range', () => {
    const r = seedRng(1);
    for (let i = 0; i < 500; i++) {
      const f = float(r); expect(f).toBeGreaterThanOrEqual(0); expect(f).toBeLessThan(1);
      const n = int(r, 2, 5); expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(5);
    }
    expect(['a', 'b']).toContain(pick(r, ['a', 'b']));
    expect(shuffle(r, [1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
    expect(weighted(r, ['x', 'y'], x => (x === 'x' ? 1 : 0))).toBe('x');
    expect(chance(r, 1)).toBe(true);
    expect(chance(r, 0)).toBe(false);
  });
  it('state survives JSON and continues identically', () => {
    const r = seedRng(9); float(r);
    const copy = JSON.parse(JSON.stringify(r));
    expect(float(copy)).toBe(float(r));
  });
});

describe('engine skeleton', () => {
  it('step does not mutate its input', () => {
    const s = newGame({ seed: 7 });
    const before = JSON.stringify(s);
    const c = choices(s)[0]!;
    const r = step(s, c.cmd);
    expect(JSON.stringify(s)).toBe(before);
    expect(r.state).not.toBe(s);
  });
  it('state round-trips through JSON', () => {
    let s = newGame({ seed: 3 });
    for (let i = 0; i < 5; i++) { const cs = choices(s); s = step(s, (cs.find(c => c.cmd.t === 'pass') ?? cs[0]!).cmd).state; } // any legal path round-trips
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    expect(clone(s)).toEqual(s);
  });
  it('same state + same command = same result', () => {
    const s = newGame({ seed: 11 });
    const cmd = choices(s)[0]!.cmd;
    expect(step(s, cmd)).toEqual(step(s, cmd));
  });
  it('rejects an illegal command with an error event and the same state', () => {
    const s = newGame({ seed: 5 });
    const r = step(s, { t: 'pass', unit: 'nobody' });
    expect(r.state).toBe(s);
    expect(r.events[0]?.t).toBe('error');
  });
  it('retreat ends the fight', () => {
    const s = newGame({ seed: 5 });
    const r = step(s, { t: 'retreat' });
    expect(r.state.fight?.result).toBe('retreat');
    expect(r.events.some(e => e.t === 'fightEnd')).toBe(true);
  });
});
