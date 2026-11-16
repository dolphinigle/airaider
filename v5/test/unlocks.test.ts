// D-0797, D-0798, D-0799: features open by an upgrade the player clicks: the Smithy's Relic forge (with its guaranteed Material and
// its notice), the Infirmary's Patient beds, and the mercs' own relic slot with the Prestige ladder's first relic prize.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { BEDS_NODE, FORGE_NODE, activeNodes, activeSlots, claimRungs, equipOpen, firstRelicRung, makeBuilding, openSlots, rung, rungAt } from '../src/engine/base';
import { forgeOpen, ticketKinds } from '../src/engine/roster';
import { eventLine, renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState } from '../src/engine/types';

/** A game with the Library (upgrades need it) and plenty to pay with. */
function rich(seed = 3): GameState {
  const s = newGame({ seed });
  s.base.buildings.Library = makeBuilding('Library', 4);
  s.gold = 5000; s.stock.wood = 500; s.base.prestige.held = 500;
  return s;
}
const on = (s: GameState, id: string): GameState => ({ ...s, screen: { name: 'building', id, from: 'base' } });
const buyOf = (s: GameState, building: string, node: string) => choices(on(s, building)).find(c => c.cmd.t === 'buy' && c.cmd.building === building && c.cmd.node === node);

describe('D-0799 item 2, D-0797, D-0798: the Relic forge upgrade', () => {
  it('the Smithy built opens no forge; its tier-1 Relic forge upgrade does, with one Material Unknown and one notice', () => {
    const s = rich();
    s.base.buildings.Smithy = makeBuilding('Smithy', 5);
    expect(forgeOpen(s)).toBe(false);
    expect(ticketKinds(s)).not.toContain('material'); // no Material drops before the forge is open
    const c = buyOf(s, 'Smithy', FORGE_NODE);
    expect(c).toBeDefined();
    const rng0 = JSON.stringify(on(s, 'Smithy').rng);
    const r = step(on(s, 'Smithy'), c!.cmd);
    expect(forgeOpen(r.state)).toBe(true);
    expect(ticketKinds(r.state)).toContain('material');
    const mats = r.state.roster.tickets.filter(t => t.kind === 'material');
    expect(mats.length).toBe(P.roster.smithyMaterial);
    expect(mats.every(t => t.from === 'smithy')).toBe(true);
    expect(JSON.stringify(r.state.rng)).toBe(rng0); // its own stream: the main stream draws nothing for it (preload.md)
    const notices = r.events.filter((e): e is Extract<GameEvent, { t: 'notice' }> => e.t === 'notice');
    expect(notices.length).toBe(1);
    const n = notices[0]!;
    expect(n.go).toBe('unknowns'); // its Material waits as an Unknown: the next step is to identify it
    expect(n.text).toContain('unknowns');
    expect(n.lines.join(' ')).toContain('A Material arrived with it');
    expect(n.lines.join(' ')).toContain("Each merc's own relic slot: opens with the Prestige prize");
    expect(n.lines.join(' ')).toContain('Keepsake Shelves');
    expect(eventLine(n)).toContain('THE RELIC FORGE IS OPEN'); // the text UI prints the block
    expect(r.events.some(e => e.t === 'info' && e.text.includes('A Material arrived'))).toBe(true); // the news line
    // once a game: the upgrade is not offered again, and nothing after it says it again
    expect(buyOf(r.state, 'Smithy', FORGE_NODE)).toBeUndefined();
    const later = step(r.state, { t: 'open', screen: 'forge' });
    expect(later.events.some(e => e.t === 'notice')).toBe(false);
    expect(renderScreen(later.state, choices(later.state))).toContain('Material Unknown waiting');
  });
  it('the forge screen and the base door follow the upgrade', () => {
    const s = rich();
    s.base.buildings.Smithy = makeBuilding('Smithy', 5);
    const base = { ...s, screen: { name: 'base' as const } };
    expect(choices(base).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(false);
    s.base.buildings.Smithy.nodes[FORGE_NODE] = 1;
    expect(choices(base).some(c => c.cmd.t === 'open' && c.cmd.screen === 'forge')).toBe(true);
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
    m.injuries = [{ name: 'Fever', attr: 'CON', week: 1 }];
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

describe('D-0799 item 1: the mercs\' own relic slot opens with the first relic prize', () => {
  it('closed at the start; the rung that pays the first relic opens it, says so, and deals a Type a merc asks for', () => {
    const s = rich();
    const k = firstRelicRung();
    expect(k).toBeGreaterThan(0);
    expect(rung(k).kind).toBe('relic');
    expect(rung(k).text).toContain("opens every merc's own relic slot");
    expect(equipOpen(s)).toBe(false);
    expect(openSlots(s).some(x => x.kind === 'equip')).toBe(false);
    expect(renderScreen({ ...s, screen: { name: 'merc', id: s.roster.mercs[0]!.id, from: 'roster' } }, [])).toContain('not open yet: opens with the Prestige prize');
    s.base.prestige.rungs = k;
    s.base.prestige.held = rungAt(k);
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(equipOpen(s)).toBe(true);
    expect(openSlots(s).filter(x => x.kind === 'equip').length).toBe(s.roster.mercs.length);
    const relic = s.roster.relics.at(-1)!;
    expect(s.roster.mercs.flatMap(m => m.equipAsk)).toContain(relic.type);
  });
});
