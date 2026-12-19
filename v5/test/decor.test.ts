// Decorations (D-1195, D-1200, D-1206): cosmetic pieces for the hold's walkways, no stats. Each Prestige prize rung (the cycle's
// 'prize' place) also pays the next decoration of data/decor.ts into the chest; the free outside command `decor` places one on a
// floor's walkway (the ground's runs on over the dirt walk), moves it, or puts it back.
import { describe, expect, it } from 'vitest';
import { P, newGame, previewWeek, step, type GameState } from '../src/engine';
import { claimRungs, isMainRung, isRecruitRung, rung, paidAt, rungFor, rungReward, walkSpan } from '../src/engine/base';
import { DECOR } from '../src/engine/data';
import type { Command, GameEvent } from '../src/engine/types';

const prizeRung = (n: number): number => { // the n-th prize rung (n from 1): a main rung, the first recruit's aside (D-1103 points 1358, 1365)
  let k = -1;
  for (let seen = 0; seen < n; ) { k++; if (k >= P.prestige.ladder.rungs.length) return -1; if (isMainRung(k) && !isRecruitRung(k)) seen++; }
  return paidAt(k); // D-1103 point 1604: where its prize is paid (a tier's first rung) // -1: the ladder has fewer prize rungs
};
const err = (s: GameState, cmd: Command): string => step(s, cmd).events.find(e => e.t === 'error')?.text ?? '';
function owning(...ns: number[]): GameState {
  const s = newGame({ seed: 7 });
  s.phase = 'plan'; s.base.hold.chest = [...ns];
  return s;
}
const run = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};

describe('decorations (D-1200)', () => {
  it('the catalogue holds the slice\'s twelve first, about 48 in all; the hold starts with none', () => {
    expect(DECOR.slice(0, 3)).toEqual(['Trophy cup', 'Dragon skull', 'Hero bust']);
    expect(DECOR).toHaveLength(48);
    expect(new Set(DECOR).size).toBe(DECOR.length);
    const s = newGame({ seed: 7 });
    expect(s.base.hold.decor).toEqual([]);
    expect(s.base.hold.chest).toEqual([]);
  });

  it('each prize rung also pays the next decoration, in catalogue order; no sub rung and not the first recruit\'s', () => {
    expect(rung(0).decor).toBeUndefined();
    expect(rung(1).decor).toBeUndefined();
    expect(rung(P.prestige.ladder.recruitRung).decor).toBeUndefined();
    expect(rung(prizeRung(1)).decor).toBe(1);
    expect(rung(prizeRung(3)).decor).toBe(3);
    expect(rungReward(rung(prizeRung(3)))).toContain('+ a decoration: Hero bust');
    const past = prizeRung(DECOR.length + 1); if (past >= 0) expect(rung(past).decor).toBeUndefined(); // past the catalogue: the prize alone (D-1103 point 1358: the ladder has fewer prize rungs than decorations)
    const s = newGame({ seed: 7 }), n = [1, 2, 3, 4, 5, 6].find(i => rungFor(s, prizeRung(i)).note)!, r = rungFor(s, prizeRung(n));
    expect(rungReward(r, true)).toBe(`${r.text} (${r.note}) + a decoration: ${DECOR[n - 1]}`); // after a gated prize's note
  });

  it('claiming a prize rung puts its decoration in the chest and says so', () => {
    const s = newGame({ seed: 7 }), k = prizeRung(1); s.events.tiersDone = 99; // D-1103 point 1604: a tier's first rung pays with its event; here at once
    s.base.prestige.rungs = k; s.base.prestige.held = rung(k).at; s.base.prestige.boxes = P.prestige.ladder.boxes.length;
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(s.base.hold.chest).toEqual([1]);
    const paid = ev.find(e => e.t === 'prestige' && e.rung)!;
    expect(paid.t === 'prestige' && paid.rung).toMatchObject({ decor: 1 });
    expect(paid.t === 'prestige' && paid.rung?.detail).toContain('Trophy cup waits in the chest');
  });

  it('places from the chest, moves, and puts away; free and outside the choices', () => {
    let s = owning(1, 2);
    const gold = s.gold;
    s = run(s, { t: 'decor', n: 1, at: { floor: 0, x: 2.5 } });
    expect(s.base.hold.decor).toEqual([{ n: 1, floor: 0, x: 2.5 }]);
    expect(s.base.hold.chest).toEqual([2]);
    s = run(s, { t: 'decor', n: 1, at: { floor: 0, x: 0.25 } });
    expect(s.base.hold.decor).toEqual([{ n: 1, floor: 0, x: 0.25 }]);
    s = run(s, { t: 'decor', n: 1, at: null });
    expect(s.base.hold.decor).toEqual([]);
    expect(s.base.hold.chest.sort()).toEqual([1, 2]);
    expect(s.gold).toBe(gold);
    expect(err(s, { t: 'decor', n: 1, at: null })).toBe('Trophy cup is already in the chest.');
    expect(err(s, { t: 'decor', n: 5, at: { floor: 0, x: 1 } })).toBe('You have no Weapon rack.');
  });

  it('keeps a decoration on its floor\'s walkway: the ground runs a column further each side (the dirt walk); a floor with no slot is refused', () => {
    let s = owning(1, 2);
    delete s.base.hold.slots['1,1']; // no floor +1 here (the War Room starts on it, D-1103 point 1826)
    expect(walkSpan(s, 0)).toEqual({ min: -1, max: P.hold.cols + 1 });
    s = run(s, { t: 'decor', n: 1, at: { floor: 0, x: 99 } });
    expect(s.base.hold.decor[0]!.x).toBe(P.hold.cols + 1);
    s = run(s, { t: 'decor', n: 1, at: { floor: 0, x: -9 } });
    expect(s.base.hold.decor[0]!.x).toBe(-1);
    expect(err(s, { t: 'decor', n: 2, at: { floor: 1, x: 1 } })).toBe('No walkway on floor +1.');
    s.gold = 1000;
    s = run({ ...s, screen: { name: 'base' } }, { t: 'openSlot', col: 1, floor: 1 });
    s = run(s, { t: 'openSlot', col: 2, floor: 1 });
    expect(walkSpan(s, 1)).toEqual({ min: 1, max: 3 });
    s = run(s, { t: 'decor', n: 2, at: { floor: 1, x: 0 } });
    expect(s.base.hold.decor.find(d => d.n === 2)).toEqual({ n: 2, floor: 1, x: 1 });
    s = run(s, { t: 'decor', n: 2, at: { floor: 1, x: 3.7 } });
    expect(s.base.hold.decor.find(d => d.n === 2)!.x).toBe(3);
  });

  it('changes no number: the week ahead is the same with decorations placed', () => {
    const a = owning(1, 2), b = run(owning(1, 2), { t: 'decor', n: 1, at: { floor: 0, x: 3 } });
    expect(previewWeek(b).goods).toEqual(previewWeek(a).goods);
    expect(previewWeek(b).gold).toEqual(previewWeek(a).gold);
  });
});
