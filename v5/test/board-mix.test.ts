// D-1103 point 1244 (the designer: "make it so war room has an option for you to choose how many easy/med/hard quest you want to be dealt.
// specifically, the options are: three easy quests, two easy and two normal (with T2 upgrade), one easy two normal one hard (with T3
// upgrade), and the T4 version too"): the War Room's Quests dealt, any mix its upgrades opened, from next week's board.
// Point 1246: buying a supplies upgrade raises every good's bar to its new top.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine/index';
import { boardMix, lockedPlaces, makeBoard, mixText, weeklyDiffs } from '../src/engine/quest/board';
import { TOGGLE_LIFT, applyBaseCommand, toggleLevel, treeOf } from '../src/engine/base';
import { activeNodes } from '../src/engine/base/rules';
import type { GameEvent, GameState } from '../src/engine/types';
import { openHard, openMedium, openNightmare, roomyHold } from './unlock-helpers';

const atWarRoom = (s: GameState): GameState => { s.phase = 'plan'; s.screen = { name: 'building', id: 'War Room', from: 'base' }; return s; };
const pick = (s: GameState, id: string): GameState => { const c = choices(s).find(x => x.id === id); expect(c, id).toBeDefined(); return step(s, c!.cmd).state; };

describe('D-1103 point 1244: the War Room picks the quests dealt', () => {
  it('no choice before Medium quests; then each opened mix is a choice and the board follows it', () => {
    const s = atWarRoom(newGame({ seed: 3 }));
    expect(choices(s).some(c => c.cmd.t === 'boardMix')).toBe(false);
    openMedium(s);
    expect(boardMix(s)).toBe('medium');
    expect(choices(s).filter(c => c.cmd.t === 'boardMix').map(c => c.id)).toEqual(['bm1', 'bm2']); // easy and light medium: medium is the one dealt
    const e = pick(s, 'bm1');
    expect(e.quest.mix).toBe('easy');
    expect(weeklyDiffs(e)).toEqual(['easy', 'easy', 'easy', 'easy']); // War Room tier 2: four cards either way
    expect(lockedPlaces({ ...e, quest: { ...e.quest, board: makeBoard(e) } }).find(l => l.difficulty === 'medium')?.line).toMatch(/^Not dealt: the War Room deals 4 easy/);
    const l = pick(e, 'bm2'); // point 1839: the in-between mix
    expect(l.quest.mix).toBe('light-medium');
    expect(weeklyDiffs(l)).toEqual(['easy', 'easy', 'easy', 'medium']);
    const m = pick(l, 'bm3');
    expect(m.quest.mix).toBeUndefined(); // the top mix is stored as none
    expect(weeklyDiffs(m)).toEqual(['easy', 'easy', 'medium', 'medium']);
  });
  it('a lower mix holds after a new upgrade; none follows the new top', () => {
    const s = atWarRoom(openMedium(newGame({ seed: 5 })));
    const e = pick(s, 'bm1');
    openHard(e);
    expect(boardMix(e)).toBe('easy');
    const h = openHard(atWarRoom(openMedium(newGame({ seed: 5 }))));
    expect(boardMix(h)).toBe('hard');
    expect(choices(h).filter(c => c.cmd.t === 'boardMix').map(c => c.id)).toEqual(['bm1', 'bm2', 'bm3', 'bm4']);
    expect(weeklyDiffs(pick(h, 'bm3'))).toEqual(['easy', 'easy', 'medium', 'medium']);
    expect(weeklyDiffs(pick(h, 'bm4'))).toEqual(['easy', 'easy', 'medium', 'hard']); // point 1839
    expect(mixText(h, 'hard')).toBe('1 easy, 2 medium, 1 hard');
  });
  it('the nightmare comes with the nightmare mix only', () => {
    const n = atWarRoom(openNightmare(newGame({ seed: 4 })));
    expect(makeBoard(n).map(q => q.difficulty)).toEqual(['easy', 'medium', 'hard', 'hard', 'nightmare']);
    const h = pick(n, 'bm5');
    expect(makeBoard(h).map(q => q.difficulty)).toEqual(['easy', 'medium', 'medium', 'hard']);
    const l = pick(n, 'bm6'); // point 1839: the hard mix with the nightmare added
    expect(makeBoard(l).map(q => q.difficulty)).toEqual(['easy', 'medium', 'medium', 'hard', 'nightmare']);
    expect(mixText(n, 'light-nightmare')).toBe('1 easy, 2 medium, 1 hard + the nightmare');
    expect(mixText(n, 'nightmare')).toBe('1 easy, 1 medium, 2 hard + the nightmare');
  });
});

describe('D-1103 point 1246: a supplies upgrade raises the bars', () => {
  it('Fine supplies puts every good at step 3; a good switched on after starts at the top', () => {
    const s = roomyHold(newGame({ seed: 1 }));
    s.gold = 1e7; s.phase = 'plan'; s.base.prestige.held = 1e5;
    for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'fertilizer', 'acid', 'growth serum']) s.stock[g] = 1e4; /* the Farm's toggles pay their own good, D-1103 point 2163 */
    const run = (cmd: Parameters<typeof applyBaseCommand>[1]): void => { const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev); expect(ev.filter(x => x.t === 'error'), JSON.stringify(cmd)).toEqual([]); };
    run({ t: 'build', building: 'Library' }); run({ t: 'build', building: 'Farm' });
    const b = s.base.buildings.Farm!, w = treeOf('Farm').find(n => n.id === 'toggle:Fertilizing')!;
    for (const node of ['t2', 'toggle:Fertilizing', 't3']) run({ t: 'buy', building: 'Farm', node });
    expect(toggleLevel(b, w, activeNodes(s, b))).toBe(2);
    run({ t: 'buy', building: 'Farm', node: TOGGLE_LIFT(3) });
    expect(toggleLevel(b, w, activeNodes(s, b))).toBe(3);
    const later = treeOf('Farm').find(n => n.kind === 'toggle' && !n.item && n.tier <= 3 && n.id !== w.id && !b.nodes[n.id]);
    if (later) { if (later.tier > b.tier) run({ t: 'buy', building: 'Farm', node: `t${later.tier}` }); run({ t: 'buy', building: 'Farm', node: later.id }); expect(toggleLevel(b, later, activeNodes(s, b))).toBe(3); }
  });
});

// D-1103 point 1499 (was point 1251's one Unknown a worker): the Inn's and the Captive Market's workers are unlimited and their work sums
// into one Unknown a week, the best of as many rolls as that work over a Lv 1 merc's
describe('D-1103 point 1499: one Unknown a week, the best of the summed work\'s rolls', () => {
  it('two at work: one ticket, rolled as many times as their summed work', async () => {
    const { makeBuilding } = await import('../src/engine/base');
    const { ticketRolls } = await import('../src/engine/roster');
    const { nextWeekQuest } = await import('../src/engine/quest');
    for (const name of ['Inn', 'Captive Market']) expect(treeOf(name).filter(n => n.kind === 'slot').map(n => [n.tier, n.max]), name).toEqual([[1, 4]]); // D-1103 point 1834: up to the worker cap (5)
    const s = newGame({ seed: 12 });
    s.base.buildings.Inn = makeBuilding('Inn');
    const b = s.base.buildings.Inn!;
    b.jobs[0]!.slots = 2; b.jobs[0]!.workers = [s.roster.mercs[0]!.id, s.roster.mercs[1]!.id];
    s.base.output.Inn = 5;
    s.base.wp.Inn = { base: 4, eff: 1.25, wp: 5, work: 4, parts: [], each: [3, 2] };
    expect(ticketRolls(s, 'Inn')).toBeCloseTo(5); // the summed work, x the Effectiveness, over a Lv 1 merc's 1
    const n = s.roster.tickets.length;
    nextWeekQuest(s, []);
    expect(s.roster.tickets.slice(n).map(t => [t.kind, t.from])).toEqual([['recruit', 'inn']]);
  });
});
