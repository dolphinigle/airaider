// The hold's life (WP6; D-1200, D-1205): the pure parts of web/hold/life.ts. Who stands where, the walk across floors through the
// stair's x, the week's lounge pick, the break pick.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { jobsOf, makeBuilding } from '../src/engine/base';
import { along, lifeOf, loungeOf, pathTo, pickBreak, postX, type Body, type Flight } from '../src/web/hold/life';

const walk = (f: number): number => 1000 - 270 * f - 32; // a walking line per floor (floor 0 at 968, +1 at 698, -1 at 1238)
const flights: Record<number, Flight> = { 0: { bot: [600, walk(0)], top: [900, walk(1)] }, [-1]: { bot: [1300, walk(-1)], top: [1600, walk(0)] } };

describe('WP6: walking between rooms', () => {
  it('pathTo crosses each floor through that floor\'s stair: along the walking line to its foot, up to its head, on to the room', () => {
    const p = pathTo(walk, flights, { floor: -1, x: 200 }, { floor: 1, x: 2000 })!;
    expect(p.pts).toEqual([[200, walk(-1)], [1300, walk(-1)], [1600, walk(0)], [600, walk(0)], [900, walk(1)], [2000, walk(1)]]);
    expect(p.stair).toEqual([null, -1, null, 0, null]);
    expect(along(p, 1100 + 10).stair).toBe(-1);                         // on the lower flight
    expect(along(p, 1100 + 10).floor).toBe(0);
    expect(along(p, p.len + 1).done).toBe(true);
    // down the same way, the head first
    const d = pathTo(walk, flights, { floor: 1, x: 2000 }, { floor: 0, x: 100 })!;
    expect(d.pts).toEqual([[2000, walk(1)], [900, walk(1)], [600, walk(0)], [100, walk(0)]]);
    expect(along(d, 10).dir).toBe(-1);
    // the same floor: straight along; a floor with no stair: no walk
    expect(pathTo(walk, flights, { floor: 0, x: 0 }, { floor: 0, x: 480 })!.pts).toHaveLength(2);
    expect(pathTo(walk, {}, { floor: 0, x: 0 }, { floor: 1, x: 0 })).toBeNull();
  });

  it('posts spread over .22-.78 of the room, one in the middle', () => {
    expect(postX(0, 1)).toBe(0.5);
    expect([0, 1, 2].map(i => postX(i, 3))).toEqual([0.22, 0.5, 0.78]);
  });
});

describe('WP6: who stands where', () => {
  it('the lounge pick is stable within a week and changes across weeks', () => {
    const rooms = ['Bathhouse', 'Dormitory', 'Mess Hall', 'Tavern'];
    for (const id of ['u1', 'u2', 'u3']) expect(loungeOf(rooms, 5, id)).toBe(loungeOf(rooms, 5, id));
    const weeks = Array.from({ length: 12 }, (_, w) => loungeOf(rooms, w + 1, 'u1'));
    expect(new Set(weeks).size).toBeGreaterThan(1);
    expect(loungeOf([], 3, 'u1')).toBeUndefined();
  });

  it('workers stand in their building; the idle lounge in a Morale room (the Dormitory: the rest pose); the squad in the War Room', () => {
    const s = newGame({ seed: 7 });
    const [a, b, c] = s.roster.mercs;
    for (const bd of Object.values(s.base.buildings)) for (const j of bd.jobs) j.workers = [];
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [a!.id];
    s.quest.plan = { quest: s.quest.board[0]!.id, squad: [b!.id] };
    const at = new Map(lifeOf(s).map(x => [x.id, x]));
    expect(at.get(a!.id)).toMatchObject({ room: 'Work Yard', pose: 'work', away: false });
    expect(at.get(b!.id)).toMatchObject({ room: 'War Room', pose: 'idle', away: true });
    expect(at.get(c!.id)).toMatchObject({ room: 'Dormitory', pose: 'rest' }); // the only Morale room at the start
    // a second Morale room: the idle merc's lounge is one of the two, the same all week, in the leisure pose outside the Dormitory
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall'); s.base.hold.slots['3,0'] = 'Mess Hall';
    const two = lifeOf(s).find(x => x.id === c!.id)!;
    expect(['Dormitory', 'Mess Hall']).toContain(two.room);
    expect(two.pose).toBe(two.room === 'Dormitory' ? 'rest' : 'leisure');
    expect(lifeOf(s).find(x => x.id === c!.id)).toEqual(two);
  });

  it('D-1103 point 1160: a patient in the Infirmary rests in its bed (the rest pose), never the work pose', () => {
    const s = newGame({ seed: 7 }), [a] = s.roster.mercs;
    for (const bd of Object.values(s.base.buildings)) for (const j of bd.jobs) j.workers = [];
    const inf = makeBuilding('Infirmary'), k = jobsOf('Infirmary').findIndex(j => j.kind === 'patient');
    expect(k).toBeGreaterThanOrEqual(0);
    inf.jobs[k]!.workers = [a!.id];
    s.base.buildings.Infirmary = inf; s.base.hold.slots['3,0'] = 'Infirmary';
    const at = lifeOf(s).find(x => x.id === a!.id);
    expect(at).toMatchObject({ room: 'Infirmary', pose: 'rest' });
  });
});

describe('WP6: breaks', () => {
  const body = (id: string, room: string, o: Partial<Body> = {}): Body => ({ id, room, cell: { col: 0, floor: 0 }, pose: 'work', i: 0, n: 1, away: false, ...o });
  it('the break picker takes a worker at its post (never one away or walking) to a Morale or Prestige room other than its own', () => {
    const bodies = [body('a', 'Work Yard'), body('b', 'Kitchen', { away: true }), body('c', 'Smithy'), body('d', 'Dormitory', { pose: 'rest' })];
    const rooms = ['Work Yard', 'Kitchen', 'Smithy', 'Dormitory', 'Library', 'War Room'];
    for (let k = 0; k < 20; k++) {
      const r = (k + 0.5) / 20, p = pickBreak(bodies, new Set(['c']), rooms, () => r)!;
      expect(p.id).toBe('a');
      expect(['Dormitory', 'Library']).toContain(p.to);
    }
    expect(pickBreak(bodies, new Set(['a', 'c']), rooms, () => 0.3)).toBeNull();          // nobody free
    expect(pickBreak([body('a', 'Library')], new Set(), ['Library', 'War Room'], () => 0.3)).toBeNull(); // nowhere to go
  });
});
