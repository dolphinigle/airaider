// D-0797, D-0798, D-0799, D-0802: features open by a click: the Forge's build (with its guaranteed Material and its notice), the Infirmary's Patient beds. D-1022: the Prestige ladder's first relic prize opens no slot (the equipped slot is gone).
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { BEDS_NODE, activeNodes, treeOf, activeSlots, claimRungs, firstRelicRung, makeBuilding, openSlots, rung, rungAt } from '../src/engine/base';
import { forgeOpen, ticketKinds } from '../src/engine/roster';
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

describe('D-0802, D-0797, D-0798: the Forge is its own building', () => {
  it('the Smithy opens no forge and offers no forge upgrade; building the Forge does, with one Material Unknown and one notice, once', () => {
    const s = rich();
    s.base.buildings.Smithy = makeBuilding('Smithy', 5);
    expect(forgeOpen(s)).toBe(false);
    expect(treeOf('Smithy').some(n => /relic/i.test(n.label))).toBe(false); // D-0802: the Smithy's Relic forge upgrade is gone
    expect(ticketKinds(s)).not.toContain('material'); // no Material drops before the forge is open
    // D-0803: its research is its own root (no parent), in the Prestige tab beside the Relic slots research
    expect(RESEARCH_NODES.Forge).toMatchObject({ parents: [], section: 'Prestige' });
    s.base.research.push('Forge');
    const base = { ...s, screen: { name: 'base' as const } };
    expect(choices(base).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(false);
    const c = choices(base).find(x => x.cmd.t === 'build' && x.cmd.building === 'Forge')!;
    expect(c).toBeDefined();
    const rng0 = JSON.stringify(base.rng);
    const r = step(base, c.cmd);
    expect(forgeOpen(r.state)).toBe(true);
    expect(ticketKinds(r.state)).toContain('material');
    const mats = r.state.roster.tickets.filter(t => t.kind === 'material');
    expect(mats.length).toBe(P.roster.forgeMaterial);
    expect(mats.every(t => t.from === 'forge')).toBe(true);
    expect(r.state.roster.forgeGift).toBe(true);
    const notices = r.events.filter((e): e is Extract<GameEvent, { t: 'notice' }> => e.t === 'notice');
    expect(notices.length).toBe(1);
    const n = notices[0]!;
    expect(n.go).toBe('unknowns'); // its Material waits as an Unknown: the next step is to identify it
    expect(n.text).toContain('unknowns');
    expect(n.lines.join(' ')).toContain('A Material arrived with it');
    expect(n.lines.join(' ')).toContain('Any craft works here');
    expect(n.lines.join(' ')).not.toMatch(/Smithy/);
    expect(n.lines.join(' ')).not.toMatch(/own relic slot|Equipped/); // D-1022: no equipped slot
    expect(n.lines.join(' ')).toContain('Dormitory room slots');
    expect(n.lines.join(' ')).toContain('Keepsake Shelves');
    expect(eventLine(n)).toContain('THE FORGE IS BUILT'); // the text UI prints the block
    expect(r.events.some(e => e.t === 'info' && e.text.includes('A Material arrived'))).toBe(true); // the news line
    expect(choices({ ...r.state, screen: { name: 'base' } }).some(x => x.cmd.t === 'open' && x.cmd.screen === 'forge')).toBe(true);
    // once a game: a Forge built again gives nothing
    const again: GameState = JSON.parse(JSON.stringify(r.state));
    delete again.base.buildings.Forge;
    const r2 = step({ ...again, screen: { name: 'base' } }, { t: 'build', building: 'Forge' });
    expect(r2.events.some(e => e.t === 'notice')).toBe(false);
    expect(r2.state.roster.tickets.filter(t => t.kind === 'material').length).toBe(P.roster.forgeMaterial);
    const later = step(r.state, { t: 'open', screen: 'forge' });
    expect(later.events.some(e => e.t === 'notice')).toBe(false);
    expect(renderScreen(later.state, choices(later.state))).toContain('Material Unknown waiting');
    void rng0;
  });
  it('the Forge has no toggles: one named upgrade a tier beside its tier steps, each raising its work for good', () => {
    const t = treeOf('Forge');
    expect(t.some(n => n.kind === 'toggle')).toBe(false);
    expect(t.filter(n => n.kind === 'special' && n.id !== 'special:T5').map(n => n.tier)).toEqual([2, 3, 4]); // D-1122: every building's T5 upgrade aside
    expect(t.filter(n => n.kind === 'slot')).toEqual([]); // one Forger place, never more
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
