// D-0799: features open by a click: the Infirmary's Patient beds (D-1178: the Forge is gone). D-1022: the Prestige ladder's first relic prize opens no slot (the equipped slot is gone).
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { BEDS_NODE, activeNodes, treeOf, activeSlots, claimRungs, firstRelicRung, makeBuilding, openSlots, rung, rungAt } from '../src/engine/base';
import { ticketKinds } from '../src/engine/roster';
import { eventLine, renderScreen } from '../src/cli/screen';
import { RESEARCH_NODES } from '../src/engine/data';
import type { GameEvent, GameState } from '../src/engine/types';

/** A game with the Library (upgrades need it) and plenty to pay with. */
function rich(seed = 3): GameState {
  const s = newGame({ seed });
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.gold = 5000; for (const g of ['wood', 'planks', 'stone', 'hides', 'clay', 'bricks', 'iron', 'furniture']) s.stock[g] = 500; s.base.prestige.held = 500; // D-1136: every line's T1-T2 materials; hides: the Halls T2 step (D-1103 points 619, 622)
  return s;
}
const on = (s: GameState, id: string): GameState => ({ ...s, screen: { name: 'building', id, from: 'base' } });
const buyOf = (s: GameState, building: string, node: string) => choices(on(s, building)).find(c => c.cmd.t === 'buy' && c.cmd.building === building && c.cmd.node === node);

describe('D-1178: the Forge is gone', () => {
  it('no Forge in the research or the ledger; relic Unknowns drop from the start; no forge screen', () => {
    const s = rich();
    expect(RESEARCH_NODES.Forge).toBeUndefined();
    expect(treeOf('Smithy').some(n => /relic/i.test(n.label))).toBe(false);
    expect(ticketKinds(s)).toContain('relic');
    expect(choices({ ...s, screen: { name: 'base' } }).some(c => c.cmd.t === 'open' && (c.cmd.screen as string) === 'forge')).toBe(false);
  });
});

describe('D-0799 item 3: the Infirmary heals only with its Patient beds upgrade', () => {
  it('no bed when built; the upgrade opens the first, the second bed waits on it', () => {
    const s = rich();
    s.base.buildings.Infirmary = makeBuilding('Infirmary', 6);
    const inf = s.base.buildings.Infirmary, k = 1;
    expect(inf.jobs[k]!.slots).toBe(0);
    expect(activeSlots(activeNodes(s, inf), k, 'Infirmary')).toBe(0);
    const m = s.roster.mercs[0]!;
    m.injuries = [{ kind: 'chest' as const, star: 1, name: 'Fever', attr: 'CON' as const, week: 1 }];
    expect(choices(on(s, 'Infirmary')).some(c => c.cmd.t === 'assign' && c.cmd.building === 'Infirmary' && c.cmd.job === k)).toBe(false);
    expect(buyOf(s, 'Infirmary', 'slot1')).toBeUndefined(); // the second bed: after the first
    const r = step(on(s, 'Infirmary'), buyOf(s, 'Infirmary', BEDS_NODE)!.cmd);
    const b = r.state.base.buildings.Infirmary!;
    expect(b.jobs[k]!.slots).toBe(1);
    expect(activeSlots(activeNodes(r.state, b), k, 'Infirmary')).toBe(1);
    expect(choices(on(r.state, 'Infirmary')).some(c => c.cmd.t === 'assign' && c.cmd.building === 'Infirmary' && c.cmd.job === k)).toBe(true);
    expect(buyOf(r.state, 'Infirmary', 'slot1')).toBeDefined();
  });
});

describe('D-1022 point 5: the first relic prize opens no slot', () => {
  it('a unit has no slot of its own, before or after the prize; the prize is a relic in a Type some room asks for', () => {
    const s = rich();
    const k = firstRelicRung();
    expect(k).toBeGreaterThan(0);
    expect(rung(k).kind).toBe('relic');
    expect(rung(k).text).not.toContain('slot');
    expect(openSlots(s).every(x => x.kind === 'building' || x.kind === 'room' || x.kind === 'cell')).toBe(true);
    expect(renderScreen({ ...s, screen: { name: 'merc', id: s.roster.mercs[0]!.id, from: 'roster' } }, [])).not.toContain('Equipped relic');
    const before = openSlots(s).length;
    s.base.prestige.rungs = k;
    s.base.prestige.held = rungAt(k);
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(openSlots(s).length).toBe(before);
    const relic = s.roster.relics.at(-1)!;
    expect(s.roster.mercs.flatMap(m => m.roomAsk)).toContain(relic.type);
  });
});
