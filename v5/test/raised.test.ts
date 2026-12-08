// FT-057 (D-1190): the "just built" bookkeeping behind the Base grid's construction animation (web/raised.ts): a build or a tier
// from any screen waits per building until its tile takes it once; a new game forgets them.
import { beforeEach, describe, expect, it } from 'vitest';
import { clearRaised, noteRaised, slotFx, takeRaised } from '../src/web/raised';
import { newGame, treeOf } from '../src/engine';
import { applyBaseCommand } from '../src/engine/base';
import type { GameEvent } from '../src/engine/types';

const base = (b: Record<string, number>) => ({ base: { buildings: Object.fromEntries(Object.entries(b).map(([k, tier]) => [k, { tier }])) } });

describe('raised (FT-057)', () => {
  beforeEach(() => clearRaised());

  it('flags a new building as built and a higher tier as a tier, once each', () => {
    noteRaised(base({ Farm: 1, Mine: 1 }), base({ Farm: 2, Mine: 1, Inn: 1 }));
    expect(takeRaised('Inn')).toEqual({ kind: 'built', tier: 1 });
    expect(takeRaised('Farm')).toEqual({ kind: 'tier', tier: 2 });
    expect(takeRaised('Mine')).toBeUndefined();
    expect(takeRaised('Farm')).toBeUndefined(); // played once
  });

  it('flags a slot just opened as dug below ground and framed above, once (D-1103 point 1280)', () => {
    const held = (slots: Record<string, string>) => ({ base: { buildings: {}, hold: { slots } } });
    noteRaised(held({ '0,0': 'Farm' }), held({ '0,0': 'Farm', '1,-1': '', '2,1': '' }));
    expect(takeRaised(slotFx('1,-1'))).toEqual({ kind: 'dug', tier: 1 });
    expect(takeRaised(slotFx('2,1'))).toEqual({ kind: 'framed', tier: 1 });
    expect(takeRaised(slotFx('0,0'))).toBeUndefined();
    expect(takeRaised(slotFx('1,-1'))).toBeUndefined();
  });

  it('keeps a build that was raised before the grid showed it a build; nothing without a before; clear forgets', () => {
    noteRaised(base({}), base({ Inn: 1 }));
    noteRaised(base({ Inn: 1 }), base({ Inn: 2 }));
    expect(takeRaised('Inn')).toEqual({ kind: 'built', tier: 2 });
    noteRaised(null, base({ Inn: 1 }));
    expect(takeRaised('Inn')).toBeUndefined();
    noteRaised(base({}), base({ Inn: 1 }));
    clearRaised();
    expect(takeRaised('Inn')).toBeUndefined();
  });

  it('flags the engine build command and a tier step bought in Research', () => {
    const s = newGame({ seed: 1 });
    s.phase = 'plan'; s.gold = 1e7; s.base.prestige.held = 1000;
    for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel']) s.stock[g] = 1e4;
    const after = structuredClone(s), ev: GameEvent[] = [];
    applyBaseCommand(after, { t: 'build', building: 'Library' }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    noteRaised(s, after);
    expect(takeRaised('Library')).toEqual({ kind: 'built', tier: 1 });
    const tier = treeOf('Library').find(n => n.kind === 'tier')!, again = structuredClone(after);
    applyBaseCommand(again, { t: 'buy', building: 'Library', node: tier.id }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    noteRaised(after, again);
    expect(takeRaised('Library')).toEqual({ kind: 'tier', tier: tier.tier });
  });
});
