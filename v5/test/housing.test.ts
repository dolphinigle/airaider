// Housing as hold slots of beds (D-1200, BT-023): a Dormitory (Prison) slot holds P.base.housing.beds beds (cells); the building
// comes with one slot; "Another room" takes the next open slot of the hold and costs `price` x room k's price (D-1103 point 930: rising
// room by room, P.base.cost.room), the bands every `band` slots the tier gate, each opened by a tier step; one tier step raises every
// slot (the tier belongs to the building). D-1103 point 930: another room is built from the build menu (the Base screen, bd<n>).
import { describe, expect, it } from 'vitest';
import { P, buildId, buildMenu, buildingTree, choices, newGame, step, treeNodes, type GameState } from '../src/engine';
import { OPEN_SLOT, applyBaseCommand, freeRooms, housingCap, housingFull, joinBlock, nodeCost, nodeState, slotOf, treeOf } from '../src/engine/base';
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
    expect(ev.find(e => e.t === 'upgraded')?.text).toContain('Another room (+4 beds)');
    expect(dorm(s).rooms).toHaveLength(2 * H.beds);
    expect(slotOf(s, 'Dormitory')).toEqual([{ col: 0, floor: 0 }, { col: 4, floor: 0 }]);
    expect(blocked(s)).toBe(OPEN_SLOT);
    expect(step({ ...s, screen: { name: 'base' } }, { t: 'buy', building: 'Dormitory', node: 'room' }).events.some(e => e.t === 'error')).toBe(true);
    run(s, { t: 'openSlot', col: 1, floor: 1 });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    expect(s.base.hold.slots['1,1']).toBe('Dormitory');
    expect(dorm(s).rooms).toHaveLength(3 * H.beds);
  });

  it('room k costs 4x its own rising price; slot 4 needs T2 (bands of 3 slots); the cap is beds x band x tier', () => {
    const R = P.base.cost.room!;
    expect(nodeCost('Dormitory', room, 1).gold).toBe(Math.round(H.price * R[1]![1]));
    expect(nodeCost('Dormitory', room, 1).wp).toBeCloseTo(H.price * R[1]![0]);
    expect(nodeCost('Dormitory', room, 1).materials).toEqual(nodeCost('Dormitory', room, 0).materials); // its tier's TX materials (both T1)
    // D-1103 point 929: the Dormitory's first room bought at a quarter; the Prison's first cell block at the full price
    expect(nodeCost('Dormitory', room, 0).gold).toBe(Math.round(H.firstDorm * H.price * R[0]![1]));
    expect(nodeCost('Prison', room, 0).gold).toBe(Math.round(H.price * R[0]![1]));
    // D-1103 point 930: each room dearer than the one before (no flat band), the Prison's cells the same from the second on
    for (let k = 1; k < R.length; k++) expect(nodeCost('Dormitory', room, k).gold).toBeGreaterThan(nodeCost('Dormitory', room, k - 1).gold);
    for (let k = 1; k < 12; k++) expect(nodeCost('Prison', room, k).gold).toBe(nodeCost('Dormitory', room, k).gold);
    expect(nodeCost('Dormitory', room, R.length).gold).toBe(nodeCost('Dormitory', room, R.length - 1).gold); // past the list, the last
    const s = rich();
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'openSlot', col: 0, floor: 1 }); run(s, { t: 'openSlot', col: 1, floor: 1 });
    expect(housingCap(s, 'Dormitory')).toBe(H.beds * H.band);
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' }); // slot 3, the T1 band full
    expect(dorm(s).rooms).toHaveLength(housingCap(s, 'Dormitory'));
    expect(blocked(s)).toBe('opens at T2');
    expect(housingFull(s, 'room')).toContain('the next room opens at Dormitory Tier 2');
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
    expect(joinBlock(s, 'merc')).toBe('No free Dormitory bed: build another room from the build menu; or dismiss a merc (its card) to hire.');
    s.base.hold.slots['3,0'] = 'Work Yard'; s.base.hold.slots['4,0'] = 'War Room'; // no open slot
    expect(joinBlock(s, 'merc')).toContain('open a slot in the hold, then build another room from the build menu');
  });

  // D-1103 point 930 (the designer: "it should be built from the build menu not upgrade / researhc menu")
  it('another room is a build-menu choice (the Dormitory\'s build id), not an upgrade-screen one', () => {
    let s = rich();
    run(s, { t: 'build', building: 'Library' });
    s = { ...s, screen: { name: 'base' } };
    const c = choices(s).find(x => x.cmd.t === 'buy' && x.cmd.building === 'Dormitory' && x.cmd.node === 'room')!;
    expect(c.id).toBe(buildId('Dormitory'));
    expect(c.group).toBe('build');
    expect(c.label).toMatch(/^Build another room at the Dormitory \(\+4 beds\) \(/);
    const card = buildMenu(s).flatMap(x => x.cards).find(x => x.building === 'Dormitory')!;
    expect(card).toMatchObject({ built: true, room: 'build another room at the Dormitory (+4 beds)', state: 'ready', choice: c.id });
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

  // D-1103 point 925 (the easy squad 1 until 5 manpower is filled): seed 1's auto-player earns at one merc longer and opens the second
  // Dormitory slot at week 64 (was before week 40)
  it('the auto-player fills the 4 beds, then buys a second Dormitory slot into an opened slot (seed 1, by week 80)', () => {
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
