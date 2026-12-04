// D-1188 (D-1103 points 775, 776): a captive becomes a thrall or a merc in the Training Pit's Obedience lesson, ticked on the lesson;
// no upgrade opens it (the Captive Yard's Warden and its Interrogation Room went). A thrall: when the lesson week runs (1 week). A merc:
// the old Warden formula on the Trainer's work, weeks = 1 + 6.25 x (1 - work / Resistance) (D-0902), Resistance = the old table by star
// x 1.5, refused under a share of 0.2. Converting needs a free cell or room (it waits, End week warns); stopping the lesson loses the
// progress; a thrall goes back to the pens for free (D-0857 point 1).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { lessonsOf, makeBuilding } from '../src/engine/base';
import {
  OBEDIENCE, PIT, YARD, captiveConvertHint, captiveStatus, convertForecast, convertWeeks, findCaptive, newMerc, resistance, sellables, unitStar,
} from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import { HABITS, autoPick } from '../src/cli/policy';
import { clone, idNum } from '../src/engine/util';
import type { Choice, Command, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Prison';
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error(`no such choice among ${choices(s).map(x => x.id).join(' ')}`); return c; };
const play = (s: GameState, c: Choice | Command): GameState => { const r = step(s, 'cmd' in c ? c.cmd : c); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, ...(id ? { id } : {}), from: 'base' }; return x; };
const week = (s: GameState): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); c.phase = 'plan'; return { s: c, ev }; };

/** A base with the Prison (pens and cells) and the Training Pit (no Captive Yard, no upgrade), a Trainer (mercs[0]) at Intimidation `lv`
 *  in the Pit's Trainer place, and one captive of `star` in the pens. */
function pit(star = 2, lv = 6, seed = 5): { s: GameState; t: Merc; c: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' }; s.gold = 500;
  s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  t.skills.Intimidation = { star: 3, level: lv, xp: 0 };
  t.level = 10; t.morale = 1e9; t.moraleLevel = 10;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  const c = newMerc(s, { captive: true, leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star, strength: 'guaranteed' }] : [], dropLevel: 3 });
  for (const k of Object.values(c.skills)) if (k!.star > star) k!.star = star;
  s.roster.pens.push(c);
  return { s, t, c };
}
const tick = (s: GameState, c: Merc, to: 'thrall' | 'merc'): Choice => pick(s, x => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.convert === to);

describe('D-1188: the formula is the old Warden\'s', () => {
  it('share 1 (or more) takes 1 week; 0.2 takes 6 (D-0902); under 0.2 refused; Resistance the old table by star x 1.5', () => {
    expect(convertWeeks(1)).toBe(1);
    expect(convertWeeks(1.7)).toBe(1);
    expect(convertWeeks(0.2)).toBeCloseTo(6, 9);
    expect(convertWeeks(0.8)).toBeCloseTo(2.25, 9);
    expect(convertWeeks(0.19)).toBeNull();
    expect(P.captives).toMatchObject({ slope: 6.25, minShare: 0.2, winOverMult: 1.5 });
    const { c } = pit(5, 1);
    expect(unitStar(c)).toBe(5);
    expect(resistance(c)).toBeCloseTo(P.captives.resistance[4]! * 1.5, 1);
  });
  it('the Trainer\'s work is its Obedience lesson\'s (Intimidation, at the Pit); a too-strong captive is refused and the tick not listed', () => {
    const { s, t, c } = pit(5, 1);
    const f = convertForecast(s, c, t, 'merc');
    expect(f.left).toBeNull();
    expect(f.refused).toBe(`too strong for this Trainer: needs work ${Math.round(resistance(c) * 0.2 * 10) / 10}`);
    expect(choices(s).some(x => x.cmd.t === 'lesson' && x.cmd.convert === 'merc')).toBe(false);
    expect(convertForecast(s, c, t, 'thrall')).toMatchObject({ weeks: 1, refused: '' }); // a thrall needs no Resistance (1 week)
  });
});

describe('D-1188: plain for a new player (point 775), no upgrade (point 776)', () => {
  it('the Pens list both conversions on each captive, at the best Trainer\'s level, with the weeks; the card and the CLI say how', () => {
    const { s, t, c } = pit(2, 6);
    expect(s.base.buildings[YARD]).toBeUndefined();
    const th = tick(s, c, 'thrall'), wo = tick(s, c, 'merc');
    expect(th.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}k0l6th`);
    expect(wo.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}k0l6wo`);
    expect(th.label).toMatch(/makes .* a thrall when the lesson week runs \(1 week\)/);
    const f = convertForecast(s, c, t, 'merc');
    expect(wo.label).toContain(`about ${f.left} week`);
    expect(captiveConvertHint(s, c)).toMatch(/train Obedience at the Training Pit .* tick "make a thrall" \(1 week\) or "win over as a merc" \(about \d+ weeks?\)/);
    expect(captiveStatus(s, c)).toContain('tick "make a thrall"');
    const text = renderScreen(s, choices(s));
    expect(text).toContain('Make a captive a thrall or a merc here');
    expect(text).toContain(th.id);
    // with no Pit, the hint says to build it
    const bare = clone(s); delete bare.base.buildings[PIT];
    expect(captiveConvertHint(bare, c)).toMatch(/build the Training Pit/);
  });
});

describe('D-1188: make a thrall', () => {
  it('one lesson week: a thrall in a cell, keeping skills, Obedience and traits, its lesson kept (the tick cleared); the event names the Trainer', () => {
    let { s, t, c } = pit(2, 6);
    const before = clone(c);
    s = play(s, tick(s, c, 'thrall'));
    expect(lessonsOf(s, PIT)).toEqual([{ building: PIT, student: c.id, trainer: t.id, skill: OBEDIENCE, target: 6, convert: 'thrall', progress: 0, weeks: 0 }]);
    const r = week(s);
    s = r.s;
    const th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(th).toMatchObject({ name: before.name, thrall: true, traits: before.traits });
    expect(th.captive).toBeUndefined();
    expect(th.obedience!.level).toBeGreaterThanOrEqual(before.obedience!.level); // the week's lesson XP lands on the thrall
    expect(s.base.buildings[QUARTERS]!.rooms.some(x => x.occupant === th.id)).toBe(true);
    expect(lessonsOf(s, PIT)).toMatchObject([{ student: c.id, skill: OBEDIENCE }]);
    expect(lessonsOf(s, PIT)[0]!.convert).toBeUndefined();
    expect(s.tally.enthrall).toBe(1);
    expect(r.ev.find(e => e.t === 'enthrall')).toMatchObject({ unit: c.id, by: t.id });
  });

  it('no free cell: the captive waits in its lesson at full progress, End week warns; a cell frees and it converts', () => {
    let { s, c } = pit(1, 6);
    const q = s.base.buildings[QUARTERS]!;
    for (const r of q.rooms) { const x = newMerc(s, { thrall: true }); r.occupant = x.id; s.roster.thralls.push(x); }
    s = play(s, tick(s, c, 'thrall'));
    expect(renderScreen(on(s, 'weekplan'), choices(on(s, 'weekplan')))).toMatch(/becomes a thrall this week in the Training Pit: no free cell/);
    const r = week(s);
    s = r.s;
    expect(findCaptive(s, c.id)).toBeDefined();
    expect(lessonsOf(s, PIT)[0]).toMatchObject({ convert: 'thrall', progress: 1 });
    expect(r.ev.some(e => e.t === 'info' && /waits in the lesson: no free cell/.test(e.text))).toBe(true);
    const freed = s.roster.thralls.pop()!; q.rooms.find(x => x.occupant === freed.id)!.occupant = null;
    s = week(s).s;
    expect(s.roster.thralls.some(x => x.id === c.id)).toBe(true);
  });
});

describe('D-1188: win over as a merc', () => {
  it('Obedience held where the Trainer cannot raise it: the lesson runs for the conversion alone; the old formula\'s weeks; a merc in a room, Obedience and Pit lessons dropped', () => {
    let { s, t, c } = pit(1, 1);
    s.base.buildings.Dormitory!.rooms.push({ variant: 0, occupant: null }); // a free room for the new merc
    c.obedience = { star: c.obedience!.star, level: 1, xp: 0 }; // Intimidation 1: its work holds whatever the Morale (a stable forecast)
    const ch = tick(s, c, 'merc');
    expect(ch.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}k0l1wo`); // held at Lv 1 (the Trainer's level)
    expect(ch.label).toContain('(held at Lv 1)');
    const f = convertForecast(s, c, t, 'merc');
    s = play(s, ch);
    let weeks = 0;
    while (findCaptive(s, c.id) && weeks < 12) { s = week(s).s; weeks++; }
    expect(weeks).toBe(f.left);
    const m = s.roster.mercs.find(x => x.id === c.id)!;
    expect(m).toMatchObject({ thrall: false });
    expect(m.captive).toBeUndefined();
    expect(m.obedience).toBeUndefined();
    expect('relicType' in m).toBe(false); // D-1237: no wanted Type
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === m.id)).toBe(true);
    expect(lessonsOf(s).some(l => l.student === m.id)).toBe(false);
    expect(s.tally.winOver).toBe(1);
  });

  it('stopping the lesson loses the progress; re-set with the same tick keeps it (a retarget too)', () => {
    let { s, t, c } = pit(2, 6);
    s = play(s, tick(s, c, 'merc'));
    s = week(s).s;
    const l = lessonsOf(s, PIT)[0]!;
    if (findCaptive(s, c.id)) {
      expect(l.weeks).toBe(1);
      expect(l.progress).toBeGreaterThan(0);
      // a retarget keeps the tick and the progress
      const re = choices(s).find(x => x.id.startsWith(`pt${idNum(t.id)}l`));
      if (re) { const x = play(s, re); expect(lessonsOf(x, PIT)[0]).toMatchObject({ convert: 'merc', weeks: 1 }); }
      s = play(s, pick(s, x => x.id === `px${idNum(t.id)}`));
      expect(lessonsOf(s, PIT)).toEqual([]);
      s = play(s, tick(s, c, 'merc'));
      expect(lessonsOf(s, PIT)[0]).toMatchObject({ progress: 0, weeks: 0 });
    }
  });
});

describe('D-1188: the ticks on a running Obedience lesson (pc)', () => {
  it('a plain Obedience lesson offers both ticks; ticking sets the conversion, untick (pc<n>no) clears it', () => {
    let { s, t, c } = pit(2, 6);
    s = play(s, pick(s, x => x.id === `pn${idNum(c.id)}`));
    s = play(s, pick(s, x => x.id === `pp${idNum(c.id)}t${idNum(t.id)}k0l6`));
    const n = idNum(t.id);
    expect(choices(s).map(x => x.id)).toEqual(expect.arrayContaining([`pc${n}th`, `pc${n}wo`]));
    s = play(s, pick(s, x => x.id === `pc${n}th`));
    expect(lessonsOf(s, PIT)[0]).toMatchObject({ convert: 'thrall', target: 6 });
    expect(renderScreen(s, choices(s))).toMatch(/and makes it a thrall: becomes a thrall when this lesson week runs/);
    s = play(s, pick(s, x => x.id === `pc${n}no`));
    expect(lessonsOf(s, PIT)[0]!.convert).toBeUndefined();
  });

  it('a captive in a conversion still sells (its lesson goes with it)', () => {
    let { s, c } = pit(2, 6);
    s.base.buildings['Captive Market'] = makeBuilding('Captive Market');
    s = play(s, tick(s, c, 'thrall'));
    expect(sellables(s).some(x => x.id === c.id)).toBe(true);
  });
});

describe('D-0857 point 1: a thrall back to the pens', () => {
  it('free and at once with a free pen: a captive again, keeps skills, traits and its level; its cell and relic freed', () => {
    let { s } = pit(2, 6);
    const t = newMerc(s, { thrall: true });
    t.level = Math.max(...Object.values(t.skills).map(k => k!.level));
    s.roster.thralls.push(t);
    const q = s.base.buildings[QUARTERS]!;
    q.rooms[0]!.occupant = t.id;
    s.roster.relics.push({ id: 'r1', name: 'Old Chain', type: 'Metalwork', star: 2, value: 0, mods: [], holder: t.id, given: 0, text: '' });
    const skills = clone(t.skills), traits = clone(t.traits);
    const card = on(s, 'merc', t.id), b = pick(card, x => x.cmd.t === 'toPens');
    expect(b.id).toBe(`pb${idNum(t.id)}`);
    s = play(s, b);
    const c = findCaptive(s, t.id)!;
    expect(c).toMatchObject({ captive: true, thrall: false, level: t.level, skills, traits });
    expect(c.obedience).toMatchObject({ level: 1 });
    expect(s.roster.thralls.some(x => x.id === t.id)).toBe(false);
    expect(s.base.buildings[QUARTERS]!.rooms[0]!.occupant).toBeNull();
    expect(s.roster.relics.find(r => r.id === 'r1')!.holder).toBeNull();
  });
});

describe('D-1188: the auto-player', () => {
  it('starts a conversion on the Pit\'s Intimidation Trainer and keeps that Trainer home through the week', () => {
    const { s, t, c } = pit(2, 8);
    s.screen = { name: 'base' };
    s.quest.board = []; // D-1199: this week's quest settled (none), as the base screen stood before the hold opened the week
    t.battle = []; // a home hand, not a fighter the quest needs
    s.base.buildings['Torture Chamber'] = makeBuilding('Torture Chamber');
    s.base.buildings['Torture Chamber']!.jobs[0]!.slots = 1; // a Thrall master place (Control before the first thrall)
    const t2 = s.roster.mercs[1]!; // a second Intimidation hand: the masters come first (E-0357), the other trains
    t2.skills.Intimidation = { star: 3, level: 6, xp: 0 }; t2.morale = 1e9; t2.moraleLevel = 10;
    let x = s, started: Command | null = null;
    for (let i = 0; i < 200 && !started; i++) {
      const ch = autoPick(x, choices(x));
      if (!ch || ch.cmd.t === 'endWeek') break;
      x = play(x, ch);
      if (ch.cmd.t === 'lesson' && ch.cmd.convert) started = ch.cmd;
    }
    expect(started).toMatchObject({ t: 'lesson', building: PIT, student: c.id, skill: OBEDIENCE });
    expect(HABITS.convertWeeks).toBeGreaterThan(0);
    const l = lessonsOf(x, PIT).find(y => y.convert)!;
    for (let i = 0; i < 200; i++) {
      const ch = autoPick(x, choices(x));
      if (!ch || ch.cmd.t === 'endWeek') break;
      x = play(x, ch);
    }
    expect(lessonsOf(x, PIT).find(y => y.convert)?.trainer).toBe(l.trainer);
    expect(x.quest.plan.squad).not.toContain(l.trainer);
  });
});
