// Housing as hold slots of beds (D-1200, BT-023): a Dormitory (Prison) slot holds P.base.housing.beds beds (cells); the building
// comes with one slot; "Another room" takes the next open slot of the hold and costs `price` x room k's price (D-1103 point 930: rising
// room by room, P.base.cost.room), the bands every `band` slots the tier gate, each opened by a tier step; one tier step raises every
// slot (the tier belongs to the building). D-1103 point 930: another room is built from the build menu (the Base screen, bd<n>).
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { P, buildId, buildMenu, buildingTree, choices, newGame, step, treeNodes, type GameState } from '../src/engine';
import { OPEN_SLOT, applyBaseCommand, demolishWhy, freeRooms, housingCap, housingFull, joinBlock, nodeCost, nodeState, slotOf, treeOf } from '../src/engine/base';
import { newTicket } from '../src/engine/roster';
import type { BaseCommand, GameEvent } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

const H = P.base.housing, room = treeOf('Dormitory').find(n => n.kind === 'room')!;
function rich(): GameState {
  const s = newGame({ seed: 7 });
  s.gold = 1e6; s.phase = 'plan'; s.base.prestige.held = 1000;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'water', 'herbs', 'linen']) s.stock[g] = 1e4;
  return s;
}
function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  return ev;
}
const dorm = (s: GameState) => s.base.buildings.Dormitory!;
const blocked = (s: GameState): string | null => nodeState(s, dorm(s), room).blocked;

describe('housing slots (D-1200)', () => {
  it('starts with one Dormitory slot of 4 beds; a new Prison is one slot of 4 cells', () => {
    const s = rich();
    expect(H.beds).toBe(4);
    expect(dorm(s).rooms).toHaveLength(H.beds);
    expect(slotOf(s, 'Dormitory')).toEqual([{ col: 0, floor: 0 }]);
    expect(freeRooms(s)).toBe(H.beds - s.roster.mercs.length);
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'build', building: 'Prison' });
    expect(s.base.buildings.Prison!.rooms).toHaveLength(H.beds);
    expect(slotOf(s, 'Prison')).toHaveLength(1);
  });

  it('another room takes the next open slot and adds 4 beds; with no open slot it waits for one', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Library' }); // takes 3,0
    expect(blocked(s)).toBeNull();
    const ev = run(s, { t: 'buy', building: 'Dormitory', node: 'room' }); // takes 4,0
    expect(ev.find(e => e.t === 'upgraded')?.text).toContain('Another Dormitory (+4 beds)');
    expect(dorm(s).rooms).toHaveLength(2 * H.beds);
    expect(slotOf(s, 'Dormitory')).toEqual([{ col: 0, floor: 0 }, { col: 4, floor: 0 }]);
    expect(blocked(s)).toBe(OPEN_SLOT);
    expect(step({ ...s, screen: { name: 'base' } }, { t: 'buy', building: 'Dormitory', node: 'room' }).events.some(e => e.t === 'error')).toBe(true);
    run(s, { t: 'openSlot', col: 2, floor: 1 });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    expect(s.base.hold.slots['2,1']).toBe('Dormitory');
    expect(dorm(s).rooms).toHaveLength(3 * H.beds);
  });

  it('room k costs the designer\'s gold k (point 933); slot 4 needs T2 (bands of 3 slots); the cap is beds x band x tier', () => {
    const R = P.base.cost.room!;
    // D-1103 point 933 (the designer: "12, 100, 200, 400, 800, 1600, 10k, 20k each after"; point 937: the second at half, 50): the Dormitory and the Prison alike
    // D-1103 point 1535 (the designer: "just make them like dig cost, scale linearly"; "so its a \"token\" cost"): step x k, the k-th slot bought
    for (const name of ['Dormitory', 'Prison']) expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 11].map(k => nodeCost(name, room, k).gold)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90, 120]);
    expect(nodeCost('Dormitory', room, 1).wp).toBeCloseTo(20 * R[1]![0] / R[1]![1]); // the materials keep cost.room's share of the price
    expect(nodeCost('Dormitory', room, 1).materials).toEqual(nodeCost('Dormitory', room, 0).materials); // its tier's TX materials (both T1)
    const s = rich();
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'openSlot', col: 0, floor: 1 }); run(s, { t: 'openSlot', col: 2, floor: 1 }); // column 2 holds the War Room (D-1103 point 1828)
    expect(housingCap(s, 'Dormitory')).toBe(H.beds * H.band);
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' }); // slot 3, the T1 band full
    expect(dorm(s).rooms).toHaveLength(housingCap(s, 'Dormitory'));
    expect(blocked(s)).toBe('opens at T2');
    expect(housingFull(s, 'room')).toContain('another Dormitory opens at Dormitory Tier 2');
    run(s, { t: 'buy', building: 'Dormitory', node: 't2' });
    expect(housingCap(s, 'Dormitory')).toBe(2 * H.beds * H.band);
    expect(blocked(s)).toBeNull();
  });

  it('a hire is refused when every bed is taken, and the refusal says how to get beds', () => {
    let s = rich();
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'recruit', 1, 1, 'inn'));
    s = { ...s, screen: { name: 'unknowns', from: 'base' } };
    s = step(s, choices(s).find(c => c.id === 'rvall')!.cmd).state;
    expect(freeRooms(s)).toBe(1); // 3 starters in 4 beds
    s = step(s, choices(s).find(c => c.cmd.t === 'hire')!.cmd).state;
    expect(freeRooms(s)).toBe(0);
    expect(choices(s).some(c => c.cmd.t === 'hire')).toBe(false);
    expect(joinBlock(s, 'merc')).toBe('No free Dormitory bed: build another Dormitory from the build menu; or dismiss a merc (its card) to hire.');
    s.base.hold.slots['3,0'] = 'Work Yard'; s.base.hold.slots['4,0'] = 'War Room'; // no open slot
    expect(joinBlock(s, 'merc')).toContain('open a slot in the hold, then build another Dormitory from the build menu');
  });

  // D-1103 point 930 (the designer: "it should be built from the build menu not upgrade / researhc menu")
  it('another room is a build-menu choice (the Dormitory\'s build id), not an upgrade-screen one', () => {
    let s = rich();
    run(s, { t: 'build', building: 'Library' });
    s = { ...s, screen: { name: 'base' } };
    const c = choices(s).find(x => x.cmd.t === 'buy' && x.cmd.building === 'Dormitory' && x.cmd.node === 'room')!;
    expect(c.id).toBe(buildId('Dormitory'));
    expect(c.group).toBe('build');
    expect(c.label).toMatch(/^Build another Dormitory \(\+4 beds\) \(/);
    const card = buildMenu(s).flatMap(x => x.cards).find(x => x.building === 'Dormitory')!;
    expect(card).toMatchObject({ built: true, room: 'build another Dormitory (+4 beds)', state: 'ready', choice: c.id });
    const up = { ...s, screen: { name: 'research' as const, id: 'Dormitory', from: 'base' as const } };
    expect(choices(up).some(x => x.cmd.t === 'buy' && x.cmd.node === 'room')).toBe(false);
    expect(treeNodes(buildingTree(up, 'Dormitory')).some(n => n.key === 'room')).toBe(false);
    s = step(s, c.cmd).state;
    expect(dorm(s).rooms).toHaveLength(2 * H.beds);
  });

  it('one tier step raises every slot of the building: the tier belongs to the building, not the slot', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    expect(slotOf(s, 'Dormitory')).toHaveLength(2);
    run(s, { t: 'buy', building: 'Dormitory', node: 't2' });
    expect(Object.keys(s.base.buildings).filter(n => n === 'Dormitory')).toHaveLength(1);
    expect(dorm(s).tier).toBe(2); // one BuildingState for both slots
  });

  // D-1103 point 2841 (the designer: "make prison and dormitory demolishable if they are not occupied to avoid softlock")
  it('a Dormitory room is demolished once 4 beds are free: the slot opens, the next room costs the same again, the sleepers move over', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Library' });
    expect(demolishWhy(s, '3,0')).toMatch(/^Only a Dormitory or a Prison/);
    expect(demolishWhy(s, '0,0')).toBe('The last Dormitory stays');
    const price = nodeCost('Dormitory', room, 0).gold;
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' }); // 4,0: 3 mercs in 8 beds
    dorm(s).rooms[7]!.occupant = dorm(s).rooms[0]!.occupant; dorm(s).rooms[0]!.occupant = null; // one sleeps in the second room
    const gold = s.gold, slept = dorm(s).rooms.flatMap(r => r.occupant ?? []).sort();
    run(s, { t: 'demolish', at: '0,0' }); // either room of the two
    expect(slotOf(s, 'Dormitory')).toEqual([{ col: 4, floor: 0 }]);
    expect(s.base.hold.slots['0,0']).toBe('');
    expect(dorm(s).rooms).toHaveLength(H.beds);
    expect(dorm(s).rooms.flatMap(r => r.occupant ?? []).sort()).toEqual(slept);
    expect(s.gold).toBe(gold); // nothing comes back
    expect(nodeCost('Dormitory', room, dorm(s).nodes.room ?? 0).gold).toBe(price);
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    dorm(s).rooms.filter(r => !r.occupant).slice(0, 2).forEach((r, i) => { r.occupant = `x${i}`; }); // 5 of 8 taken
    expect(demolishWhy(s, '4,0')).toBe('Needs 4 free beds, 3 free now');
    expect(step(s, { t: 'demolish', at: '4,0' }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('an empty Prison is demolished whole and can be built again; one with a thrall, or with captives in its pens, stays', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'build', building: 'Prison' });
    run(s, { t: 'buy', building: 'Prison', node: 't2' });
    const jail = s.base.buildings.Prison!, at = Object.entries(s.base.hold.slots).find(([, v]) => v === 'Prison')![0];
    jail.rooms[0]!.occupant = 'x';
    expect(demolishWhy(s, at)).toBe('Needs 4 free cells, 3 free now');
    jail.rooms[0]!.occupant = null;
    s.roster.pens = [{ id: 'c' } as never];
    expect(demolishWhy(s, at)).toBe('Its pens are needed: 1 captive held, room for 0 left without it');
    s.roster.pens = [];
    run(s, { t: 'demolish', at });
    expect(s.base.buildings.Prison).toBeUndefined();
    expect(s.base.hold.slots[at]).toBe('');
    const next = step({ ...s, screen: { name: 'base' } }, choices({ ...s, screen: { name: 'base' } }).find(c => c.id === buildId('Prison'))!.cmd).state;
    expect(next.base.buildings.Prison).toMatchObject({ tier: 1 });
    expect(next.base.buildings.Prison!.rooms).toHaveLength(H.beds);
  });

  // D-1103 point 925 (the easy squad 1 until 5 manpower is filled): seed 1's auto-player earns at one merc longer and opens the second
  // Dormitory slot at week 64 (was before week 40)
  playIt('the auto-player fills the 4 beds, then buys a second Dormitory slot into an opened slot (seed 1, by week 80)', () => {
    let s = newGame({ seed: 1 });
    const end = s.week + 80, before = Object.keys(s.base.hold.slots).length;
    let full = false, grew = false;
    for (let guard = 0; (s.week < end && !grew) || s.phase !== 'plan' || s.screen.name !== 'board'; guard++) {
      if (guard > 200000) throw new Error(`stuck at week ${s.week}`);
      s = step(s, autoPick(s, choices(s))!.cmd).state;
      if (s.roster.mercs.length >= H.beds && slotOf(s, 'Dormitory').length === 1) full = true;
      if (full && slotOf(s, 'Dormitory').length >= 2) grew = true;
    }
    expect(full).toBe(true);
    expect(grew).toBe(true);
    expect(dorm(s).rooms).toHaveLength(slotOf(s, 'Dormitory').length * H.beds);
    expect(Object.keys(s.base.hold.slots).length).toBeGreaterThan(before); // the hold grew to hold it
  }, 300000);
});
