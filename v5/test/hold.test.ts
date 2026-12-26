// The hold (D-1193, D-1194, D-1199, D-1200, D-1206; engine/base/hold.ts): a side-on grid of slots, 5 columns, the ground and two
// floors up, three dug down. Opening a slot costs gold by its floors from the ground; a building goes only into an open slot (the
// first one it may stand on); moving and swapping rooms is free; a new floor gets its stair; where a room stands changes no number.
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { P, choices, newGame, previewWeek, step, type GameState } from '../src/engine';
import { applyBaseCommand, buildGate, canOpen, firstSlotFor, holdOrder, openPrice, slotOf } from '../src/engine/base';
import { placeWhy } from '../src/engine/base/hold';
import type { BaseCommand, GameEvent } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

/** A new game with gold, building goods and Prestige to spare, the Library built (on the ground floor's fourth slot). */
function rich(): GameState {
  const s = newGame({ seed: 7 });
  s.gold = 1e6; s.phase = 'plan';
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'water', 'herbs', 'linen']) s.stock[g] = 1e4;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  return s;
}
function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  return ev;
}
function refusal(s: GameState, cmd: BaseCommand): string {
  const r = step(s, cmd);
  return r.events.find(e => e.t === 'error')?.text ?? '';
}
const open = (s: GameState, col: number, floor: number): void => { run(s, { t: 'openSlot', col, floor }); };
const at = (s: GameState, col: number, floor: number): string | undefined => s.base.hold.slots[`${col},${floor}`];

describe('the hold (D-1200)', () => {
  it('starts with the Gate in the ground floor\'s middle (D-1103 point 1826), the start buildings left to right, the last upstairs with its stair clear of the arch, and two ground lots open', () => {
    const s = newGame({ seed: 7 });
    expect(s.base.hold.slots).toEqual({ '0,0': 'Dormitory', '1,0': 'Work Yard', '2,0': 'Gate', '3,0': '', '4,0': '', '1,1': 'War Room' });
    expect(s.base.hold.stairs).toEqual({ 0: 1.5 });
    expect(holdOrder(s)).toEqual(['War Room', 'Dormitory', 'Work Yard', 'Gate']);
  });

  it('opens above on any open slot (a building, an empty room, a ground lot: D-1103 point 1001), floor -1 anywhere, deeper under or beside a dug slot; never out of bounds', () => {
    const s = rich();
    expect(canOpen(s, { col: 0, floor: 1 })).toBe(true); // on the Dormitory
    expect(canOpen(s, { col: 4, floor: 1 })).toBe(true); // D-1103 point 1001: an open ground lot holds a room above it
    expect(canOpen(s, { col: 0, floor: 2 })).toBe(false); // nothing on floor +1 yet
    open(s, 0, 1);
    expect(canOpen(s, { col: 0, floor: 2 })).toBe(true); // an open frame holds a frame above it
    expect(canOpen(s, { col: 4, floor: -1 })).toBe(true);
    expect(canOpen(s, { col: 2, floor: -2 })).toBe(false);
    open(s, 2, -1);
    expect(canOpen(s, { col: 2, floor: -2 })).toBe(true); // under a dug slot
    open(s, 2, -2);
    expect(canOpen(s, { col: 3, floor: -2 })).toBe(true); // beside one
    expect(canOpen(s, { col: 4, floor: -2 })).toBe(false);
    expect(canOpen(s, { col: 2, floor: -1 })).toBe(false); // already open
    expect(canOpen(s, { col: 5, floor: -1 })).toBe(false);
    expect(canOpen(s, { col: -1, floor: -1 })).toBe(false);
    expect(canOpen(s, { col: 0, floor: P.hold.high + 1 })).toBe(false);
    open(s, 2, -3);
    expect(canOpen(s, { col: 2, floor: P.hold.low - 1 })).toBe(false);
  });

  it('prices 10 / 20 / 30 / 40 / 50 g by floors from the ground (point 1059), a listed choice that is refused short of gold', () => {
    expect([1, -1, 2, -2, -3, 4, -5, 5].map(floor => openPrice({ col: 0, floor }))).toEqual([10, 10, 20, 20, 30, 40, 50, 50]);
    expect([P.hold.low, P.hold.high]).toEqual([-10, 10]); // D-1103 point 2840: ten floors down and ten up (point 1439: eight)
    const s = rich();
    s.screen = { name: 'base' };
    const c = choices(s).find(x => x.id === 'ho3_m1')!;
    expect(c.cmd).toEqual({ t: 'openSlot', col: 2, floor: -1 });
    const gold = s.gold, r = step(s, c.cmd);
    expect(r.state.base.hold.slots['2,-1']).toBe('');
    expect(r.state.gold).toBe(gold - 10);
    s.gold = 9;
    expect(choices(s).some(x => x.cmd.t === 'openSlot')).toBe(false);
    expect(refusal(s, { t: 'openSlot', col: 2, floor: -1 })).toMatch(/Illegal/); // not listed
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'openSlot', col: 2, floor: -1 }, ev);
    expect(ev.find(e => e.t === 'error')?.text).toBe('Opening a room needs 10 g.');
  });

  it('builds into the first open slot it may stand on, and is refused with no open slot', () => {
    const s = rich();
    expect(at(s, 3, 0)).toBe('Library');
    run(s, { t: 'build', building: 'Mess Hall' });
    expect(at(s, 4, 0)).toBe('Mess Hall');
    expect(buildGate(s, 'Farm')).toBe('needs an open ground-floor slot');
    expect(buildGate(s, 'Tavern')).toBe('needs an open slot');
    expect(buildGate(s, 'Mine')).toBe('needs an open dug slot');
    open(s, 1, -1);
    open(s, 0, 1);
    expect(firstSlotFor(s, 'Tavern')).toEqual({ col: 0, floor: 1 }); // floor +1 before floor -1
    run(s, { t: 'build', building: 'Mine' });
    expect(slotOf(s, 'Mine')).toEqual([{ col: 1, floor: -1 }]);
    expect(buildGate(s, 'Farm')).toBe('needs an open ground-floor slot'); // floor +1 is open, the ground is not
  });

  it('refuses a Farm off the ground and a Mine on or above it, by move too; the Torture Chamber goes on floor +1', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Farm' });
    open(s, 0, 1); open(s, 1, -1);
    expect(refusal(s, { t: 'move', from: '4,0', to: '0,1' })).toBe('Farm: goes on the ground floor only.');
    run(s, { t: 'build', building: 'Mine' });
    expect(at(s, 1, -1)).toBe('Mine');
    expect(refusal(s, { t: 'move', from: '1,-1', to: '0,1' })).toBe('Mine: goes below ground only.');
    expect(placeWhy('Port', { col: 0, floor: 1 })).toBe('goes on the ground floor or below only'); // D-1103 point 1268: "its only on ground floor OR undergournd, cannot be built upstairs."
    expect(placeWhy('Port', { col: 0, floor: 0 })).toBe('');
    expect(placeWhy('Port', { col: 0, floor: -2 })).toBe('');
    expect(refusal(s, { t: 'move', from: '1,-1', to: '4,0' })).toBe('Mine: goes below ground only.'); // a swap puts it on the ground
    expect(refusal(s, { t: 'move', from: '0,0', to: '1,-1' })).toBe('Mine: goes below ground only.'); // the Dormitory's swap brings the Mine up
    run(s, { t: 'build', building: 'Prison' });
    expect(at(s, 0, 1)).toBe('Prison');
    open(s, 2, 1);
    run(s, { t: 'build', building: 'Training Pit' }); // D-1103 point 1225: the Torture Chamber follows the Training Pit
    open(s, 3, 1);
    run(s, { t: 'build', building: 'Torture Chamber' });
    expect(slotOf(s, 'Torture Chamber')[0]!.floor).toBe(1);
  });

  it('moves a room into an open slot (the old one stays open) and swaps two rooms, free; refuses earth, air and its own slot', () => {
    let s = rich();
    open(s, 0, 1);
    const gold = s.gold;
    let r = step(s, { t: 'move', from: '3,0', to: '0,1' });
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    s = r.state;
    expect(at(s, 0, 1)).toBe('Library');
    expect(at(s, 3, 0)).toBe('');
    expect(s.gold).toBe(gold);
    r = step(s, { t: 'move', from: '0,0', to: '1,0' });
    expect(at(r.state, 0, 0)).toBe('Work Yard');
    expect(at(r.state, 1, 0)).toBe('Dormitory');
    expect(refusal(s, { t: 'move', from: '0,0', to: '3,1' })).toMatch(/not open/);
    expect(refusal(s, { t: 'move', from: '3,0', to: '4,0' })).toMatch(/No building/);
    expect(refusal(s, { t: 'move', from: '0,0', to: '0,0' })).toMatch(/already/);
    s.base.hold.slots['3,0'] = 'Dormitory'; // a second Dormitory slot (housing, WP2): a move onto its own other slot is refused
    expect(refusal(s, { t: 'move', from: '0,0', to: '3,0' })).toMatch(/already stands there/);
  });

  it('gives a new floor its stair at the new slot, kept where both floors are; a stair slide clamps', () => {
    const s = rich();
    expect(s.base.hold.stairs).toEqual({ 0: 1.5 }); // up to the War Room, at column 2's centre
    open(s, 4, -1);
    expect(s.base.hold.stairs['-1']).toBe(4.5); // from floor -1 up to the ground
    open(s, 2, 1); // not a new floor: the stair stays
    expect(s.base.hold.stairs['0']).toBe(1.5);
    run(s, { t: 'stair', floor: 0, x: 0 });
    expect(s.base.hold.stairs['0']).toBe(1.5); // floor +1 spans columns 2-3
    run(s, { t: 'stair', floor: 0, x: 9 });
    expect(s.base.hold.stairs['0']).toBe(2.5);
    expect(refusal(s, { t: 'stair', floor: 1, x: 1 })).toMatch(/No stair/);
  });

  it('keeps holdOrder stable: top floor first, left to right, by each building\'s first slot', () => {
    let s = rich();
    open(s, 0, 1); open(s, 1, -1);
    run(s, { t: 'build', building: 'Mess Hall' });
    run(s, { t: 'build', building: 'Tavern' });
    run(s, { t: 'build', building: 'Mine' });
    expect(holdOrder(s)).toEqual(['Tavern', 'War Room', 'Dormitory', 'Work Yard', 'Gate', 'Library', 'Mess Hall', 'Mine']);
    expect(holdOrder(s)).toEqual(holdOrder(s));
    s = step(s, { t: 'move', from: '4,0', to: '0,0' }).state;
    expect(holdOrder(s)).toEqual(['Tavern', 'War Room', 'Mess Hall', 'Work Yard', 'Gate', 'Library', 'Dormitory', 'Mine']); // the Mess Hall and the Dormitory swapped
  });

  it('changes no number: the week ahead and the rng are the same wherever the rooms stand', () => {
    const s0 = rich();
    let s = s0;
    s = step(s, { t: 'move', from: '0,0', to: '3,0' }).state; // Dormitory and Library swap
    s = step(s, { t: 'move', from: '1,0', to: '4,0' }).state; // the Work Yard to the open lot
    expect(s.rng).toEqual(s0.rng);
    const p0 = previewWeek(s0), p1 = previewWeek(s);
    expect(p1.goods).toEqual(p0.goods);
    expect(p1.gold).toEqual(p0.gold);
  });

  playIt('the auto-player opens slots and builds into them (6 weeks)', () => {
    let s = newGame({ seed: 7 });
    const end = s.week + 6;
    for (let guard = 0; s.week < end || s.phase !== 'plan' || s.screen.name !== 'board'; guard++) {
      if (guard > 20000) throw new Error(`stuck at week ${s.week}`);
      s = step(s, autoPick(s, choices(s))!.cmd).state;
    }
    const built = Object.keys(s.base.buildings).length - P.start.buildings.length;
    const opened = Object.keys(s.base.hold.slots).length - P.hold.cols;
    expect(built).toBeGreaterThanOrEqual(3);
    expect(opened).toBeGreaterThanOrEqual(1);
    expect([...new Set(Object.values(s.base.hold.slots).filter(Boolean))].sort()).toEqual(Object.keys(s.base.buildings).sort()); // every building stands in the hold (a Dormitory room takes a slot of its own)
  });
});
