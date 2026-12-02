// The designer, 2026-11-20: "you should be able to buy a room directly from dormitory, instead of in research", "same with job
// slots", and "there should be a warning if you try to hire above your manpower limit". The building's own screen lists the same
// `buy` choice Research issues for a place node (a room, a cell, a Job's place) with the engine's price, in both UIs; the hire's
// label carries manpowerWarn and the GUI asks before it sends (hireWarning). No new rule: the engine still blocks no hire (D-0839).
import { describe, expect, it } from 'vitest';
import { P, buildingTree, choices, newGame, placeBuys, step, treeNodes } from '../src/engine';
import { applyBaseCommand, houseUnit, isPlaceNode, manpowerWarn, nodeState, placeBuyName, treeOf } from '../src/engine/base';
import { newMerc } from '../src/engine/roster';
import { renderScreen, textChoices } from '../src/cli/screen';
import { hireWarning } from '../src/web/look';
import type { BaseCommand, Choice, GameEvent, GameState } from '../src/engine/types';

function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
/** Planning with the Library and a Farm built, plenty of gold, goods and Prestige. */
function rich(): GameState {
  const s = newGame({ seed: 2 });
  s.phase = 'plan';
  s.gold = 1e5;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'bricks', 'rope', 'linen']) s.stock[g] = 500; // D-1103 points 619, 622: hides for the Halls T2 step
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 500;
  run(s, { t: 'build', building: 'Farm' });
  run(s, { t: 'openSlot', col: 0, floor: 1 }); // D-1200: an open slot for another room
  return s;
}
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => ({ ...s, screen: { name, id, from: 'base' } });
const buyOf = (cs: Choice[], building: string, node: string): Choice | undefined => cs.find(c => c.cmd.t === 'buy' && c.cmd.building === building && c.cmd.node === node);

describe('place buys on the building itself', () => {
  // D-1103 point 930 (the designer: "it should be built from the build menu not upgrade / researhc menu"): the room is no place buy
  // any more; the Dormitory screen shows its price and points to the build menu, whose listed choice builds it
  it('the Dormitory grid shows the next room at the engine price and points to the build menu, which builds it', () => {
    const s = on(rich(), 'dorm'), room = treeOf('Dormitory').find(n => n.kind === 'room')!;
    expect(placeBuys(s, 'Dormitory').some(n => n.key === room.id)).toBe(false);
    expect(buyOf(textChoices(s), 'Dormitory', room.id)).toBeUndefined();
    const st = nodeState(s, s.base.buildings.Dormitory!, room), c = buyOf(choices(on(s, 'base')), 'Dormitory', room.id)!;
    expect(c.preview).toMatchObject({ gold: st.cost.gold, prestige: st.cost.prestige });
    const text = renderScreen(s, textChoices(s));
    expect(text).toContain(`Next: build another room at the Dormitory (+4 beds): `);
    expect(text).toContain(`🪙 ${st.cost.gold}`);
    expect(text).toContain(`do ${c.id})`);
    const rooms = s.base.buildings.Dormitory!.rooms.length, after = step(on(s, 'base'), c.cmd).state;
    expect(after.base.buildings.Dormitory!.rooms.length).toBe(rooms + P.base.housing.beds); // D-1200: a slot of beds
  });

  it('a building card lists its Job places (not its other upgrades) with the engine price; short of gold, the reason instead of an id', () => {
    const s = on(rich(), 'building', 'Farm');
    const ns = placeBuys(s, 'Farm');
    expect(ns.length).toBeGreaterThan(0);
    for (const n of ns) expect(isPlaceNode('Farm', n.key)).toBe(true);
    const ready = ns.find(n => n.state === 'ready')!;
    expect(ready).toBeDefined();
    const cs = textChoices(s), c = buyOf(cs, 'Farm', ready.key)!;
    expect(c.cmd).toEqual(buyOf(choices(on(s, 'research', 'Farm')), 'Farm', ready.key)!.cmd);
    expect(cs.filter(x => x.cmd.t === 'buy').every(x => x.cmd.t === 'buy' && isPlaceNode('Farm', x.cmd.node))).toBe(true); // tier steps and extras stay on Research
    const text = renderScreen(s, cs);
    expect(text).toContain(`Buy ${placeBuyName('Farm', ready.key)}: `);
    expect(text).toContain(`[${c.id}]`);
    // the same node as Research draws it
    expect(treeNodes(buildingTree(s, 'Farm')).find(n => n.key === ready.key)).toEqual(ready);
    const poor = on({ ...s, gold: 0 }, 'building', 'Farm');
    const short = placeBuys(poor, 'Farm').find(n => n.key === ready.key)!;
    expect(short.state).toBe('short');
    expect(buyOf(textChoices(poor), 'Farm', ready.key)).toBeUndefined();
    expect(renderScreen(poor, textChoices(poor))).toContain(`· not now: ${short.why.join('; ')}`);
  });
});

describe('the warning before a hire over the manpower limit', () => {
  function atLimit(): { s: GameState; id: string } {
    const s = on(rich(), 'unknowns'), d = s.base.buildings.Dormitory!;
    while (s.roster.mercs.length < 30 && !manpowerWarn(s, 'merc')) {
      while (d.rooms.length < s.roster.mercs.length + 2) d.rooms.push({ variant: 0, occupant: null });
      const m = newMerc(s); s.roster.mercs.push(m); houseUnit(s, m.id, false);
    }
    while (d.rooms.length < s.roster.mercs.length + 2) d.rooms.push({ variant: 0, occupant: null });
    const m = newMerc(s); s.roster.met.push(m);
    return { s, id: m.id };
  }
  it('within the limit: the label is plain and the GUI sends at once', () => {
    const s = on(rich(), 'unknowns'), m = newMerc(s);
    s.base.prestige.rungs = 20; // Prestige rungs paid raise the limit well past the roster
    s.base.buildings.Dormitory!.rooms.push({ variant: 3, occupant: null }); // D-1144: 3 rooms at build; the 4th merc's room is bought
    s.roster.met.push(m);
    expect(manpowerWarn(s, 'merc')).toBe('');
    const c = choices(s).find(x => x.cmd.t === 'hire' && x.cmd.unit === m.id)!;
    expect(c.label).not.toMatch(/Warning/);
    expect(hireWarning(s, c)).toBe('');
  });
  it('over it: the label carries the warning (text UI), the GUI confirm shows the same words, and the hire still goes through', () => {
    const { s, id } = atLimit(), warn = manpowerWarn(s, 'merc');
    expect(warn).toMatch(/manpower limit/);
    const c = choices(s).find(x => x.cmd.t === 'hire' && x.cmd.unit === id)!;
    expect(c.label).toContain(`Warning: ${warn}`);
    expect(renderScreen(s, textChoices(s))).toContain(`Warning: ${warn}`);
    expect(hireWarning(s, c)).toBe(warn);
    expect(hireWarning(s, choices(s).find(x => x.cmd.t === 'pass'))).toBe(''); // only a hire asks
    const r = step(s, c.cmd);
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    expect(r.state.roster.mercs.some(m => m.id === id)).toBe(true);
  });
});
