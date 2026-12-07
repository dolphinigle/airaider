// D-0790: Song of Syx style decay: each week every good in stock and the gold held lose a share (perishable goods more), as the week
// resolves (step 7e); the Market's tier-4 research slows it 10% a level. In the report, the goods breakdown and the End week preview.
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { P, newGame, step } from '../src/engine';
import type { Command, GameState } from '../src/engine/types';
import { DECAY_NODE, decayFactor, decayWeek, goldDecay, goodDecay, makeBuilding } from '../src/engine/base';
import { GOODS } from '../src/engine/data';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };

describe('D-0790: weekly decay', () => {
  it('a durable good loses floor(goods × stock), a perishable one floor(perishable × stock) (D-1103 point 1171: whole units, a small stock none), the gold floor(gold × rate); a small purse and a debt lose nothing', () => {
    const s = newGame({ seed: 5 });
    expect(GOODS.wood!.perishable).toBeFalsy();
    expect(GOODS.vegetables!.perishable).toBe(true);
    expect(goodDecay(s, 'wood', 1000)).toBe(Math.floor(1000 * P.base.decay.goods));
    expect(goodDecay(s, 'vegetables', 100)).toBe(Math.floor(100 * P.base.decay.perishable));
    expect(goodDecay(s, 'vegetables', Math.ceil(1 / P.base.decay.perishable) - 1)).toBe(0); // under one unit's worth: none
    expect(goldDecay(s, 1000)).toBe(Math.floor(1000 * P.base.decay.gold));
    expect(goldDecay(s, Math.ceil(1 / P.base.decay.gold) - 1)).toBe(0); // a purse under 1 / rate loses nothing (floor)
    expect(goldDecay(s, -50)).toBe(0);
    s.stock = { wood: 500, vegetables: 80 }; s.gold = 450;
    const d = decayWeek(s);
    const dw = Math.floor(500 * P.base.decay.goods), dv = Math.floor(80 * P.base.decay.perishable), dg = Math.floor(450 * P.base.decay.gold); // D-0792's rates (E-0350)
    expect(d.goods.wood).toBe(dw);
    expect(d.goods.vegetables).toBe(dv);
    expect(d.gold).toBe(dg);
    expect(s.stock.wood).toBeCloseTo(500 - dw); expect(s.stock.vegetables).toBeCloseTo(80 - dv); expect(s.gold).toBe(450 - dg);
  });

  it('D-0968: the Warehouse\'s tier steps and Guild Vaults levels each add 10% to its effectiveness E, every rate x 1/E', () => {
    const s = newGame({ seed: 5 }), b = makeBuilding('Warehouse');
    expect(decayFactor(s)).toBe(1); // no Warehouse
    s.base.buildings.Warehouse = b;
    expect(decayFactor(s)).toBe(1); // a bare one
    for (const t of ['t2', 't3', 't4']) b.nodes[t] = 1;
    b.tier = 4;
    expect(decayFactor(s)).toBeCloseTo(1 / 1.3);
    b.nodes[DECAY_NODE] = 3;
    expect(decayFactor(s)).toBeCloseTo(1 / 1.6);
    expect(goodDecay(s, 'wood', 1000)).toBe(Math.floor(1000 * P.base.decay.goods / 1.6));
    b.nodes.t4 = 0; // the node sits under tier 4: without it, no level counts (and tier 3 is the top step)
    expect(decayFactor(s)).toBeCloseTo(1 / 1.2);
  });

  it('the report counts the week\'s decay inside its net and gold; the prepared week still matches its key', () => {
    let s = newGame({ seed: 5 });
    s.gold = 900;
    s = go(s, { t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' });
    expect(s.prep).toBeTruthy();
    s = go(s, { t: 'goAll' });
    expect(s.prep).toBeTruthy(); // the copy decayed as the real week did: the key held
    const r = s.report!;
    expect(r.decay!.gold).toBeGreaterThan(0);
    expect(r.gold!.after).toBe(s.gold);
    for (const [g, n] of Object.entries(r.decay!.goods)) if (!r.made[g] && !r.used[g]) expect(r.net![g] ?? 0).toBeCloseTo(-n); // a good only decaying: its net is the decay
    expect(Object.keys(r.decay!.goods).length).toBeGreaterThan(0);
  });
});
