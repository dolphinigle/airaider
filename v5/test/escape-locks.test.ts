// D-1103 point 1240: the Torture Chamber's Iron Locks (T3) spread the escapes out: the gap between them x 1.5 (36 -> 54 weeks)
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { ESCAPE_NODE, makeBuilding, treeOf } from '../src/engine/base';
import { escapeGapNow } from '../src/engine/events/director';

describe('D-1103 point 1240: Iron Locks', () => {
  it('is a T3 special of the Torture Chamber; bought, escapes come at most once in 54 weeks', () => {
    const n = treeOf('Torture Chamber').find(x => x.id === ESCAPE_NODE)!;
    expect(n).toMatchObject({ label: 'Iron Locks', kind: 'special', tier: 3, max: 1 });
    const s = newGame({ seed: 2 });
    expect(escapeGapNow(s)).toBe(P.threats.escapeGap);
    const b = (s.base.buildings['Torture Chamber'] = makeBuilding('Torture Chamber'));
    b.tier = 3; b.nodes.t2 = 1; b.nodes.t3 = 1; b.nodes[ESCAPE_NODE] = 1;
    expect(escapeGapNow(s)).toBe(54);
  });
});
