// D-1103 points 887-888: a raid on the base (the bandits' raid and a debtor's collectors, D-1127) is fought at home, in the hold's own rooms
// (random rooms of the hold, hashed from the card), with no map pin, route or walk; the escape threat still plays at its LOCATION. The web
// stage shows the hold room's painted art for those nodes (web/hold/art.ts holdRoomSpec).
import { describe, expect, it } from 'vitest';
import { P, newGame, questRoute } from '../src/engine';
import type { GameState, Quest, QuestThreat } from '../src/engine/types';
import { threatStart } from '../src/engine/events';
import { makeBoard } from '../src/engine/quest';
import { atHome, makeThreatQuest, placeText, questLocation, roomName } from '../src/engine/quest/board';
import { FACTIONS } from '../src/engine/factions';
import { holdRoomSpec, holdRoomSpecs } from '../src/web/hold/art';
import { nodeRoom, questAssets } from '../src/web/quest/beats';
import { questScene } from '../src/web/present/scene';
import { renderScreen } from '../src/cli/screen';
import { openHard } from './unlock-helpers';

function ready(seed = 3, w = 12): GameState {
  const s = newGame({ seed });
  s.week = w;
  s.base.prestige.held = P.threats.raidFromHeld;
  s.quest.board = makeBoard(s, null);
  return s;
}
const built = (s: GameState): Set<string> => new Set(Object.values(s.base.hold.slots).filter(Boolean));
const threat = (s: GameState, t: QuestThreat): Quest => { const q = makeThreatQuest(s, t); s.quest.board.push(q); return q; };
const run = (s: GameState, q: Quest): GameState => ({ ...s, quest: { ...s.quest, run: { quest: q, squad: [], at: 0 } as never } });

describe('a raid on the base is fought in the hold (D-1103 points 887-888)', () => {
  it('the raid card: at home, its title and hook name the fort, every node in a built hold room, the treasure in the last fight\'s room', () => {
    const s = ready(); threatStart(s, []);
    const q = s.quest.board.find(x => x.threat?.kind === 'raid')!;
    expect(atHome(q)).toBe(true);
    expect([/ at the gates$/.test(q.title), / are coming to raid the fort\. /.test(q.hook)]).toEqual([true, true]); // D-1103 point 1594: the raiders' words
    expect(questRoute(s, q)).toBeNull(); // no map pin, no route
    expect(placeText(q)).toMatch(/^The hold \(at home\), /);
    const rooms = built(s);
    for (const n of q.nodes) expect(rooms.has(n.room ?? ''), `${n.kind} ${n.room}`).toBe(true);
    const last = q.nodes[q.nodes.map(n => n.kind).lastIndexOf('fight')]!, chest = q.nodes.find(n => n.kind === 'treasure')!;
    expect(chest.room).toBe(last.room);
    expect(roomName(q, last.room)).toBe(last.room); // the building's name
    // the foes stay the raid's own
    expect(q.foeType).toBe(q.threat!.raiders); // D-1103 point 1594: one of the five raider types
  });

  it('point 1513: with hard quests open the bandits\' raid is at most medium; the debt collectors\' card keeps the top difficulty', () => {
    const s = openHard(ready(7));
    expect(threat(s, { kind: 'raid', due: s.week + 3 }).difficulty).toBe('medium');
    expect(threat(s, { kind: 'debt', due: s.week + 3, faction: FACTIONS[0]!.id }).difficulty).toBe('hard');
    expect(threat(ready(7), { kind: 'raid', due: 15 }).difficulty).toBe('easy'); // nothing open: still easy
  });

  it('the debt collectors\' card is at home too, its rooms the hold\'s; a hold of one room repeats it', () => {
    const s = ready(5), f = FACTIONS[0]!;
    const q = threat(s, { kind: 'debt', due: s.week + 3, faction: f.id });
    expect(atHome(q)).toBe(true);
    expect(questRoute(s, q)).toBeNull();
    for (const n of q.nodes) expect(built(s).has(n.room ?? ''), `${n.kind} ${n.room}`).toBe(true);
    // a hold of one room: every node there
    const t = ready(5);
    t.base.hold.slots = { '0,0': 'War Room', '1,0': '', '2,0': '' };
    const r = threat(t, { kind: 'raid', due: t.week + 3 });
    expect(new Set(r.nodes.map(n => n.room))).toEqual(new Set(['War Room']));
  });

  it('the rooms are drawn from the card (the same card, the same rooms); the escape card is unchanged, at its LOCATION', () => {
    const a = ready(9), b = ready(9);
    const qa = threat(a, { kind: 'raid', due: a.week + 3 }), qb = threat(b, { kind: 'raid', due: b.week + 3 });
    expect(qa.nodes.map(n => n.room)).toEqual(qb.nodes.map(n => n.room));
    // the escape card keeps its LOCATION: a map pin, its rooms the LOCATION's
    const c = ready(9);
    const e = threat(c, { kind: 'escape', due: c.week + 2, unit: 'x', name: 'Someone' });
    expect(atHome(e)).toBe(false);
    expect(e.place.home).toBeUndefined();
    const loc = questLocation(e);
    for (const n of e.nodes) expect(loc.rooms.some(r => r.slug === n.room), `${n.kind} ${n.room}`).toBe(true);
    expect(questRoute(c, e)).not.toBeNull();
  });

  it('the text UI: the board card says the fort is attacked (no pin), the reward says it was fought at home', () => {
    const s = ready(); threatStart(s, []);
    s.phase = 'plan'; s.screen = { name: 'board' };
    const board = renderScreen(s, []);
    expect(board).toContain('map: At home: they attack the fort');
    const q = s.quest.board.find(x => x.threat?.kind === 'raid')!;
    const r = run(s, q);
    (r.quest.run as unknown as { result: string; banked: object; log: string[] }).result = 'win';
    Object.assign(r.quest.run!, { banked: { gold: 0, goods: {}, tickets: [] }, log: [] });
    r.phase = 'reward'; r.screen = { name: 'reward' };
    expect(renderScreen(r, [])).toContain('Fought at home, in the hold: no walk back');
  });
});

describe('the web stage shows the hold room for a raid at home', () => {
  it('each node resolves to its hold room\'s painted art (place and art tier), the open slot behind it, indoors', () => {
    const s = ready(); threatStart(s, []);
    const q = s.quest.board.find(x => x.threat?.kind === 'raid')!;
    s.base.buildings['War Room']!.tier = 2;
    const specs = holdRoomSpecs(s, q);
    for (const [i, n] of q.nodes.entries()) {
      const slug = nodeRoom(q, i), sp = specs[slug]!;
      expect(slug).toBe(n.room);
      expect(sp.src).toMatch(/^img\/hold\/rooms\/[a-z]+-(above|below)-t\d\.webp$/);
      expect([sp.fallback, sp.cover]).toEqual(['img/hold/open/open-above.webp', 'indoor']);
    }
    expect(questAssets(run(s, q)).hold).toEqual(specs);
    expect(questScene(q, s).rooms).toEqual(specs);
    // a room below ground: its below picture, stone underfoot; its particles' key the picture's
    s.base.hold.slots = { ...s.base.hold.slots, '2,-1': 'War Room' };
    for (const [k, v] of Object.entries(s.base.hold.slots)) if (v === 'War Room' && k !== '2,-1') s.base.hold.slots[k] = '';
    expect(holdRoomSpec(s, 'War Room')).toEqual({ src: 'img/hold/rooms/warroom-below-t2.webp', fallback: 'img/hold/open/open-below.webp', name: 'War Room', cover: 'indoor', particles: { url: 'img/hold/particles.json', key: 'rooms/warroom-below-t2' }, step: 'step-stone' });
    // a room with no building (a hold with none): the open slot
    expect(holdRoomSpec(s, '')).toMatchObject({ src: 'img/hold/open/open-above.webp', cover: 'indoor' });
  });
  it('a quest away has no hold rooms (its LOCATION\'s rooms as before)', () => {
    const s = ready(), q = s.quest.board.find(x => !x.threat)!;
    expect(holdRoomSpecs(s, q)).toEqual({});
    expect(questScene(q, s).rooms).toBeUndefined();
    expect(questLocation(q).rooms.some(r => r.slug === nodeRoom(q, 0))).toBe(true);
  });
});
