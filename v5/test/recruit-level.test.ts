// The designer (2026-11-20): "all recruits always start at level 1", "training ground should be the main way to level up new mercs",
// the Level lesson ("raise the trainee level to the average of the trainee and trainer, minimum 1 level ... use effective level"),
// and "DERIVE recruit price -- it should be calculated from inn WP".
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { TRAINING, canLevelLesson, lessonLine, lessonStatus, makeBuilding } from '../src/engine/base';
import {
  LEVEL_LESSON, innTicket, innWorkFor, levelLessonTo, newTicket, plainTicketValue, restockMarket, rowMeanStar, ticketUnit, ticketValue, workingLevel,
} from '../src/engine/roster';
import { makeBoard } from '../src/engine/quest/board';
import { dealNow } from '../src/engine/events/director';
import { EVENTS } from '../src/engine/events/data';
import { resolveWeek } from '../src/engine/week';
import type { Choice, GameState, Merc, Ticket } from '../src/engine/types';

const levelled = (seed: number): GameState => {
  const s = newGame({ seed });
  for (const m of s.roster.mercs) m.level = 9; // a late roster: the old drops, wares and prizes were made at its level
  return s;
};

describe('every recruit starts at Lv 1', () => {
  it('a recruit Unknown is Lv 1 from every source; a captive and a Material keep their level', () => {
    const s = levelled(3);
    for (const from of ['quest', 'market', 'prestige', 'inn', 'forge', 'captiveMarket'] as const) {
      expect(newTicket(s, 'recruit', 2, 9, from).level).toBe(1);
      expect(newTicket(s, 'captive', 2, 9, from).level).toBe(9);
      expect(newTicket(s, 'material', 2, 9, from).level).toBe(9);
    }
    expect(innTicket(s).level).toBe(1);
  });

  it('the Market, quest drops and events bring Lv 1 recruits', () => {
    const s = levelled(4);
    s.base.output.Market = 1;
    const got: Ticket[] = [];
    for (let i = 0; i < 300; i++) for (const w of restockMarket(s)) if (w.ticket) got.push(w.ticket);
    for (let i = 0; i < 40; i++) for (const q of makeBoard(s)) for (const n of q.nodes) if (n.drop?.kind === 'ticket') got.push(n.drop.ticket);
    const free = EVENTS.find(e => e.effect.kind === 'freeUnknown')!, rec = EVENTS.find(e => e.effect.kind === 'freeRecruit')!;
    for (let i = 0; i < 40; i++) { dealNow(s, free, []); dealNow(s, rec, []); }
    got.push(...s.roster.tickets);
    const recruits = got.filter(t => t.kind === 'recruit');
    expect(recruits.length).toBeGreaterThan(20);
    expect(recruits.every(t => t.level === 1)).toBe(true);
  });

  it('the recruit a ticket reveals joins at Lv 1, its skills at their starting level, its drop level 1', () => {
    const s = levelled(5);
    const t = { ...newTicket(s, 'recruit', 2, 9, 'quest'), level: 9 }; // even a ticket that says Lv 9 (an old one)
    const m = ticketUnit(s, t);
    expect(m.level).toBe(1);
    expect(m.xp).toBe(0);
    expect(m.dropLevel).toBe(1);
    expect(Object.values(m.skills).every(k => k!.level === 1)).toBe(true);
  });
});

describe('the Level lesson', () => {
  const pair = (student: number, trainer: number): [Merc, Merc] => {
    const s = newGame({ seed: 7 }), [a, b] = s.roster.mercs as [Merc, Merc];
    a.level = student; b.level = trainer;
    for (const m of [a, b]) { m.morale = 1e9; m.moraleLevel = 30; delete m.over; }
    return [a, b];
  };
  it('the level is the mean of the two working levels rounded down; a trainer one level up or lower gives no lesson (the designer, 2026-11-20)', () => {
    expect(levelLessonTo(...pair(1, 10))).toBe(5);   // 5.5 -> 5
    expect(levelLessonTo(...pair(8, 10))).toBe(9);   // two levels up: one level
    expect(levelLessonTo(...pair(9, 10))).toBe(9);   // 9.5 -> 9: no lesson
    const [a, b] = pair(9, 10), [c, d] = pair(8, 10);
    expect(canLevelLesson(a, b)).toBe(false);
    expect(canLevelLesson(c, d)).toBe(true);
    expect(canLevelLesson(...pair(10, 2))).toBe(false); // a lower trainer
  });
  it('reads the working level (Morale and the manpower overage), not the level', () => {
    const [a, b] = pair(1, 10);
    b.moraleLevel = 4; // the trainer works at Lv 4
    expect(workingLevel(b)).toBe(4);
    expect(levelLessonTo(a, b)).toBe(2); // (1 + 4) / 2 = 2.5 -> 2
    b.moraleLevel = 30; b.over = 2; // the overage takes 2 off what Morale supports: supported 28, still above Lv 10
    expect(levelLessonTo(a, b)).toBe(5);
    b.moraleLevel = 8; // supports 8, less the overage's 2: works at Lv 6
    expect(levelLessonTo(a, b)).toBe(3); // (1 + 6) / 2 = 3.5 -> 3
  });

  /** A Training Ground, mercs[0] its trainer at Lv 10, mercs[1] a new recruit at Lv 1 with a home Job. */
  function ground(): { s: GameState; trainer: Merc; student: Merc } {
    const s = newGame({ seed: 5 });
    s.phase = 'plan'; s.screen = { name: 'base' };
    s.base.buildings[TRAINING] = makeBuilding(TRAINING, 9);
    const [trainer, student] = s.roster.mercs as [Merc, Merc];
    trainer.level = 10; student.level = 1;
    for (const m of [trainer, student]) { m.morale = 1e9; m.moraleLevel = 30; m.xp = 0; }
    s.base.buildings[TRAINING]!.jobs[0]!.workers = [trainer.id];
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [student.id];
    return { s, trainer, student };
  }
  const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error('no such choice'); return c; };
  const play = (s: GameState, c: Choice): GameState => { const r = step(s, c.cmd); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };

  it('is a listed lesson showing this week\'s level; a week jumps the student with an empty bar, idles its home Job; it runs until stopped', () => {
    const { s, trainer, student } = ground();
    let x = play(s, pick(s, c => c.id === 'training'));
    x = play(x, pick(x, c => c.cmd.t === 'open' && c.cmd.id === student.id));
    const opt = pick(x, c => c.cmd.t === 'lesson' && c.cmd.skill === LEVEL_LESSON);
    expect(opt.label).toContain('Lv 1 → 5');
    x = play(x, opt);
    const l = x.base.lessons[0]!;
    expect(l).toMatchObject({ student: student.id, trainer: trainer.id, skill: LEVEL_LESSON });
    expect(lessonStatus(x, l)).toMatchObject({ teaching: true, level: 1, goal: 5 });
    expect(lessonLine(x, l)).toContain('Lv 1 → 5 this week');
    const w1 = JSON.parse(JSON.stringify(x)) as GameState; w1.roster.mercs[1]!.xp = 5;
    resolveWeek(w1, [], []);
    const m1 = w1.roster.mercs.find(m => m.id === student.id)!;
    expect(m1.level).toBe(5);
    expect(m1.xp).toBe(0);
    expect(w1.report!.work.some(w => w.building === 'Work Yard' && w.unit === student.id)).toBe(false); // the home Job idles
    expect(w1.report!.work.filter(w => w.unit === trainer.id).every(w => w.building === TRAINING)).toBe(true);
    expect(w1.base.lessons).toHaveLength(1); // still set: next week's jump reads the working levels the week left
    const t1 = w1.roster.mercs.find(m => m.id === trainer.id)!;
    expect(lessonStatus(w1, w1.base.lessons[0]!).goal).toBe(Math.floor((workingLevel(m1) + workingLevel(t1)) / 2));
    const stop = choices(w1).find(c => c.cmd.t === 'endLesson' && c.cmd.student === student.id);
    expect(stop).toBeTruthy();
  });
});

describe('a recruit\'s worth from the Inn\'s work', () => {
  it('innWorkFor is the inverse of the Inn table\'s mean star (between rows) and repeats the last step past the table', () => {
    const rows = P.quest.innRows, per = P.quest.innRowPerOutput;
    for (let steps = 0; steps <= rows.length - 1; steps += 0.25) {
      const star = rowMeanStar(steps);
      if (steps > 0) expect(innWorkFor(star)).toBeCloseTo(1 + steps * per, 6);
    }
    const mean = (k: number): number => rowMeanStar(k), last = rows.length - 1, step = mean(last) - mean(last - 1);
    expect(innWorkFor(mean(last) + 3 * step)).toBeCloseTo(1 + (last + 3) * per, 6);
    expect(innWorkFor(1)).toBe(1); // below the first row's mean: the first row's work (starRow clamps there)
  });
  it('a recruit\'s worth is innWorkFor(star) × wpToGold, whatever its level; a captive\'s the same × the captive mult', () => {
    for (const star of [1, 1.5, 2, 2.5, 3, 4]) {
      for (const level of [1, 7]) {
        expect(ticketValue({ kind: 'recruit', star, level, leans: [] })).toBe(Math.round(innWorkFor(star) * P.base.wpToGold));
        expect(ticketValue({ kind: 'captive', star, level, leans: [] })).toBe(Math.round(innWorkFor(star) * P.base.wpToGold * P.captives.sell.mult));
      }
    }
    expect(plainTicketValue('recruit', 9)).toBe(Math.round(innWorkFor(1) * P.base.wpToGold));
  });
});
