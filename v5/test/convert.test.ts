// D-1244 (D-1103 point 1056; was D-1188's ticks on the Obedience lesson): a captive becomes a thrall or a merc in a Training Pit lesson
// of its own; no upgrade opens it. Make a thrall: a Trainer holding Intimidation (any level, even 1) works on it that week (its Job XP goes
// there) and the captive becomes a thrall at End week (1 week) into a free cell. Win over: the old Warden formula on the Trainer's Leadership work
// (D-1103 point 1060; was its best work skill), weeks = 1 + 6.25 x (1 - work / Resistance) (D-0902), Resistance = the old table by star x 1.5, refused under a
// share of 0.2. Converting needs a free cell or room (it waits, End week warns); stopping the lesson loses the progress; the new unit
// drops its Obedience; a thrall goes back to the pens for free (D-0857 point 1).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { lessonsOf, makeBuilding } from '../src/engine/base';
import {
  PIT, YARD, captiveConvertHint, captiveStatus, convertForecast, convertSkill, convertTrainer, convertTrainers, convertWeeks, findCaptive, newMerc, resistance, sellables, unitStar,
} from '../src/engine/roster';
import { captiveSkillsText, heldXp, skillsXp, worthLevel, worthLevelText } from '../src/engine';
import { resolveWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import { HABITS, autoPick } from '../src/cli/policy';
import { clone, idNum } from '../src/engine/util';
import { WORK_SKILLS } from '../src/engine/data';
import type { Choice, Command, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Prison';
const pick = (s: GameState, pred: (c: Choice) => boolean): Choice => { const c = choices(s).find(pred); if (!c) throw new Error(`no such choice among ${choices(s).map(x => x.id).join(' ')}`); return c; };
const play = (s: GameState, c: Choice | Command): GameState => { const r = step(s, 'cmd' in c ? c.cmd : c); expect(r.events.filter(e => e.t === 'error')).toEqual([]); return r.state; };
const on = (s: GameState, name: GameState['screen']['name'], id?: string): GameState => { const x = clone(s); x.phase = 'plan'; x.screen = { name, ...(id ? { id } : {}), from: 'base' }; return x; };
const week = (s: GameState): { s: GameState; ev: GameEvent[] } => { const c = clone(s), ev: GameEvent[] = []; resolveWeek(c, [], ev); c.phase = 'plan'; return { s: c, ev }; };

/** A base with the Prison (pens and cells) and the Training Pit (no Captive Yard, no upgrade), a Trainer (mercs[0]) at Intimidation `lv`
 *  (0: none) in the Pit's Trainer place, and one captive of `star` in the pens. */
function pit(star = 2, lv = 6, seed = 5): { s: GameState; t: Merc; c: Merc } {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' }; s.gold = 500;
  s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
  s.base.buildings[PIT] = makeBuilding(PIT);
  const t = s.roster.mercs[0]!;
  if (lv > 0) t.skills.Intimidation = { star: 3, level: lv, xp: 0 }; else delete t.skills.Intimidation;
  t.skills.Leadership = { star: 3, level: Math.max(lv, 1), xp: 0 }; // point 1060: win over works Leadership
  t.level = 10; t.morale = 1e9; t.moraleLevel = 10;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
  s.base.buildings[PIT]!.jobs[0]!.workers = [t.id];
  const c = newMerc(s, { captive: true, leans: star > 1 ? [{ group: 'Skill', name: 'Smithing', star, strength: 'guaranteed' }] : [], dropLevel: 3 });
  for (const k of Object.values(c.skills)) if (k!.star > star) k!.star = star;
  s.roster.pens.push(c);
  return { s, t, c };
}
const convertOf = (s: GameState, c: Merc, to: 'thrall' | 'merc'): Choice => pick(s, x => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.convert === to);

describe('D-1244: the formula is the old Warden\'s, on the Trainer\'s Leadership (point 1060)', () => {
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
  it('winning over works the Trainer\'s Leadership (point 1060), never its best work skill: the weeks from that work', () => {
    const { s, t, c } = pit(2, 1);
    t.skills.Cooking = { star: 4, level: 15, xp: 0 }; // a far better work skill: not used
    t.skills.Leadership = { star: 4, level: 12, xp: 0 };
    expect(convertSkill(t, 'merc')).toBe('Leadership');
    const f = convertForecast(s, c, t, 'merc');
    expect(f.skill).toBe('Leadership');
    expect(f.left).toBe(Math.ceil(convertWeeks(f.work / resistance(c))! - 1e-9));
    // no Leadership: no win over
    const none = clone(t); delete none.skills.Leadership;
    expect(convertSkill(none, 'merc')).toBeNull();
    expect(convertForecast(s, c, none, 'merc').refused).toMatch(/holds no Leadership/);
    // a weaker Leadership means more weeks
    const weak = clone(t); weak.skills.Leadership = { star: 4, level: 2, xp: 0 };
    const g = convertForecast(s, c, weak, 'merc');
    expect(g.work).toBeLessThan(f.work);
    expect(g.weeks ?? 99).toBeGreaterThan(f.weeks!);
  });
  it('a too-strong captive is refused and its win-over not listed; making a thrall needs no Resistance (1 week)', () => {
    const { s, t, c } = pit(5, 1);
    for (const k of Object.values(t.skills)) k!.level = 1;
    const f = convertForecast(s, c, t, 'merc');
    expect(f.left).toBeNull();
    expect(f.refused).toBe(`too strong for this Trainer: needs work ${Math.round(resistance(c) * 0.2 * 10) / 10}`);
    expect(choices(s).some(x => x.cmd.t === 'lesson' && x.cmd.convert === 'merc')).toBe(false);
    expect(convertForecast(s, c, t, 'thrall')).toMatchObject({ weeks: 1, refused: '', skill: 'Intimidation' });
  });
});

describe('D-1244: make a thrall needs an Intimidation Trainer, at any level', () => {
  it('Intimidation 1 is enough; without Intimidation it is refused with the reason, and winning over stays open', () => {
    const one = pit(2, 1);
    expect(convertOf(one.s, one.c, 'thrall').id).toBe(`pp${idNum(one.c.id)}t${idNum(one.t.id)}th`);
    const none = pit(2, 0);
    expect(convertForecast(none.s, none.c, none.t, 'thrall').refused).toMatch(/holds no Intimidation \(making a thrall needs it, at any level\)/);
    expect(choices(none.s).some(x => x.cmd.t === 'lesson' && x.cmd.convert === 'thrall' && x.cmd.trainer === none.t.id)).toBe(false); // point 1472: another merc may make one
    expect(choices(none.s).some(x => x.cmd.t === 'lesson' && x.cmd.convert === 'merc')).toBe(true);
    const r = step(none.s, { t: 'lesson', building: PIT, student: none.c.id, trainer: none.t.id, skill: 'Intimidation', target: 0, convert: 'thrall' });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
  });

  it('one week: a thrall in a cell, keeping skills and traits, dropping Obedience and its Pit lessons; the Trainer gains Intimidation XP that week', () => {
    let { s, t, c } = pit(2, 1);
    const before = clone(c), xp0 = t.skills.Intimidation!.xp + t.skills.Intimidation!.level * 1e6;
    s = play(s, convertOf(s, c, 'thrall'));
    expect(lessonsOf(s, PIT)).toEqual([{ building: PIT, student: c.id, trainer: t.id, skill: 'Intimidation', target: 0, convert: 'thrall', progress: 0, weeks: 0 }]);
    const r = week(s);
    s = r.s;
    const th = s.roster.thralls.find(x => x.id === c.id)!;
    expect(th).toMatchObject({ name: before.name, thrall: true, traits: before.traits, skills: before.skills });
    expect(th.captive).toBeUndefined();
    expect(th.obedience).toBeUndefined(); // D-1244: "when captive is turned into a thrall, obedience stop mattering"
    expect(s.base.buildings[QUARTERS]!.rooms.some(x => x.occupant === th.id)).toBe(true);
    expect(lessonsOf(s, PIT)).toEqual([]);
    expect(s.tally.enthrall).toBe(1);
    expect(r.ev.find(e => e.t === 'enthrall')).toMatchObject({ unit: c.id, by: t.id });
    const tr = s.roster.mercs.find(x => x.id === t.id)!;
    expect(tr.skills.Intimidation!.xp + tr.skills.Intimidation!.level * 1e6).toBeGreaterThan(xp0); // its Job XP went to Intimidation
    expect(r.ev.some(e => e.t === 'skillXp' && e.unit === t.id && e.skill === 'Intimidation' && e.gained > 0)).toBe(true);
  });

  it('no free cell: the captive waits in its lesson at full progress, End week warns; a cell frees and it converts', () => {
    let { s, c } = pit(1, 6);
    const q = s.base.buildings[QUARTERS]!;
    for (const r of q.rooms) { const x = newMerc(s, { thrall: true }); r.occupant = x.id; s.roster.thralls.push(x); }
    s = play(s, convertOf(s, c, 'thrall'));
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

describe('D-1244: plain for a new player (D-1188 point 775), no upgrade (point 776)', () => {
  it('the Pens list both conversions on each captive with the weeks; the card and the CLI say how', () => {
    const { s, t, c } = pit(2, 6);
    expect(s.base.buildings[YARD]).toBeUndefined();
    const th = convertOf(s, c, 'thrall'), wo = convertOf(s, c, 'merc');
    expect(th.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}th`);
    expect(wo.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}wo`);
    expect(th.label).toMatch(/makes .* a thrall when the lesson week runs \(1 week; .* works Intimidation\)/);
    const f = convertForecast(s, c, t, 'merc');
    expect(wo.label).toContain(`about ${f.left} week`);
    expect(captiveConvertHint(s, c)).toMatch(/make it a thrall in 1 week \(.*Intimidation 6\), or win it over as a merc \(.* on \w+, about \d+ weeks?\)/);
    expect(captiveStatus(s, c)).toContain('make it a thrall in 1 week');
    const text = renderScreen(s, choices(s));
    expect(text).toContain('Make a captive a thrall or a merc here, a lesson of its own');
    expect(text).toContain(th.id);
    const bare = clone(s); delete bare.base.buildings[PIT];
    expect(captiveConvertHint(bare, c)).toMatch(/build the Training Pit/);
  });

  it('the conversion is the captive\'s one Pit lesson: it replaces the captive\'s other lessons, and a skill lesson ends it', () => {
    let { s, t, c } = pit(2, 6);
    s = play(s, pick(s, x => x.id === `pn${idNum(c.id)}`));
    s = play(s, pick(s, x => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.skill === 'Obedience' && !x.cmd.convert));
    expect(lessonsOf(s, PIT)).toMatchObject([{ skill: 'Obedience' }]);
    s = play(s, convertOf(s, c, 'merc'));
    expect(lessonsOf(s, PIT)).toMatchObject([{ convert: 'merc', trainer: t.id }]);
    s = play(s, pick(s, x => x.id === `pn${idNum(c.id)}`));
    const ob = pick(s, x => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.skill === 'Obedience' && !x.cmd.convert);
    expect(ob.label).toMatch(/ends .* being won over into a merc \(its progress is lost\)/);
    s = play(s, ob);
    expect(lessonsOf(s, PIT).some(l => l.convert)).toBe(false);
  });
});

describe('D-1244: win over as a merc', () => {
  it('the old formula\'s weeks from Leadership; a merc in a room, Obedience and Pit lessons dropped', () => {
    let { s, t, c } = pit(1, 1);
    t.skills.Leadership = { star: 4, level: 12, xp: 0 }; // high enough that the lesson's XP gives no level mid-way (the forecast is at today's pace)
    s.base.buildings.Dormitory!.rooms.push({ variant: 0, occupant: null }); // a free room for the new merc
    const ch = convertOf(s, c, 'merc');
    expect(ch.id).toBe(`pp${idNum(c.id)}t${idNum(t.id)}wo`);
    const f = convertForecast(s, c, t, 'merc');
    s = play(s, ch);
    expect(lessonsOf(s, PIT)[0]).toMatchObject({ skill: f.skill, convert: 'merc' });
    let weeks = 0;
    while (findCaptive(s, c.id) && weeks < 12) { s = week(s).s; weeks++; }
    expect(weeks).toBe(f.left);
    const m = s.roster.mercs.find(x => x.id === c.id)!;
    expect(m).toMatchObject({ thrall: false });
    expect(m.captive).toBeUndefined();
    expect(m.obedience).toBeUndefined();
    expect(s.base.buildings.Dormitory!.rooms.some(r => r.occupant === m.id)).toBe(true);
    expect(lessonsOf(s).some(l => l.student === m.id)).toBe(false);
    expect(s.tally.winOver).toBe(1);
  });

  it('stopping the lesson loses the progress; set again with the same Trainer it starts from 0', () => {
    let { s, t, c } = pit(2, 1);
    for (const k of Object.values(t.skills)) k!.level = Math.min(k!.level, 2); // a slow win-over (several weeks)
    expect(convertForecast(s, c, t, 'merc').left).toBeGreaterThan(1);
    s = play(s, convertOf(s, c, 'merc'));
    s = week(s).s;
    expect(findCaptive(s, c.id)).toBeDefined();
    const l = lessonsOf(s, PIT)[0]!;
    expect(l.weeks).toBe(1);
    expect(l.progress).toBeGreaterThan(0);
    s = play(s, pick(s, x => x.id === `px${idNum(l.trainer)}`));
    expect(lessonsOf(s, PIT)).toEqual([]);
    s = play(s, convertOf(s, c, 'merc'));
    expect(lessonsOf(s, PIT)[0]).toMatchObject({ progress: 0, weeks: 0 });
  });

  it('point 1514: another Trainer swapped in keeps the progress; the picker lists every Trainer who could, best first', () => {
    let { s, t, c } = pit(2, 1);
    for (const k of Object.values(t.skills)) k!.level = Math.min(k!.level, 2); // a slow win-over (several weeks)
    const u = s.roster.mercs[1]!;
    u.skills.Leadership = { star: 3, level: 2, xp: 0 }; u.skills.Intimidation = { star: 3, level: 2, xp: 0 };
    expect(convertTrainers(s, 'merc', c.id).map(m => m.id)).toEqual(expect.arrayContaining([t.id, u.id]));
    expect(convertTrainers(s, 'merc', c.id)[0]!.id).toBe(convertTrainer(s, 'merc', c.id)!.id);
    s = play(s, convertOf(s, c, 'merc'));
    s = week(s).s;
    const was = lessonsOf(s, PIT)[0]!;
    expect(was.progress).toBeGreaterThan(0);
    const other = was.trainer === t.id ? u : t;
    s = play(s, pick(s, x => x.id === `pn${idNum(c.id)}`)); // its lesson menu: every Trainer who could, as the Train popup's picker
    const ids = choices(s).map(x => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    s = play(s, pick(s, x => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.convert === 'merc' && x.cmd.trainer === other.id));
    expect(lessonsOf(s, PIT)).toEqual([{ ...was, trainer: other.id, skill: 'Leadership' }]);
  });

  it('a captive in a conversion still sells (its lesson goes with it)', () => {
    let { s, c } = pit(2, 6);
    s.base.buildings['Captive Market'] = makeBuilding('Captive Market');
    s = play(s, convertOf(s, c, 'thrall'));
    expect(sellables(s).some(x => x.id === c.id)).toBe(true);
  });
});

describe('D-0857 point 1: a thrall back to the pens', () => {
  it('free and at once with a free pen: a captive again at Obedience 1, keeps skills, traits and its level; its cell and relic freed', () => {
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

describe('D-1244: the auto-player', () => {
  it('starts a conversion lesson on the Pit\'s Intimidation Trainer and keeps that Trainer home through the week', () => {
    const { s, t, c } = pit(2, 8);
    s.screen = { name: 'base' };
    s.quest.board = []; // D-1199: this week's quest settled (none), as the base screen stood before the hold opened the week
    t.improvised = t.battle[0]; t.battle = []; // a home hand, not a fighter the quest needs (as every battle-less unit, it keeps an improvised attack: the board's power estimate reads it)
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
    expect(started).toMatchObject({ t: 'lesson', building: PIT, student: c.id, target: 0 });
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

describe('D-1103 point 1061: a captive\'s worth counts each skill at most at its Obedience', () => {
  it('a skill above Obedience counts at the Obedience level (no bar past it), shown "3 -2"; at or under it, as is; a thrall is uncapped', () => {
    const { c } = pit(2, 1);
    for (const k of Object.keys(c.skills)) delete (c.skills as any)[k];
    c.obedience = { star: 1, level: 3, xp: 0 };
    c.skills.Smithing = { star: 3, level: 5, xp: 7 };
    c.skills.Cooking = { star: 2, level: 2, xp: 4 };
    expect(worthLevel(c, 'Smithing')).toEqual({ level: 3, cut: 2 });
    expect(worthLevelText(c, 'Smithing')).toBe('3 -2');
    expect(worthLevelText(c, 'Cooking')).toBe('2');
    expect(skillsXp(c)).toBe(heldXp({ level: 3, xp: 0 }) + heldXp(c.skills.Cooking) + heldXp(c.obedience));
    expect(captiveSkillsText(c)).toMatch(/Smithing \S+ 3 -2/);
    const th = { ...c, captive: undefined, thrall: true, obedience: undefined } as any;
    expect(worthLevel(th, 'Smithing')).toEqual({ level: 5, cut: 0 });
    expect(skillsXp(th)).toBe(heldXp(c.skills.Smithing) + heldXp(c.skills.Cooking));
  });
});

describe('D-1103 point 1428: the Pit\'s toggles are not charged on a one-week make-a-thrall lesson', () => {
  it('make a thrall: no toggle work charged (no rope drawn); winning over: charged', async () => {
    const { toggleWork } = await import('../src/engine/base/wp');
    let { s, c } = pit(2, 6);
    expect(toggleWork(s, PIT)).toBe(0); // D-1103 point 1472: nobody teaching, nobody at work (no Trainer seat)
    const thr = play(s, convertOf(s, c, 'thrall'));
    expect(toggleWork(thr, PIT)).toBe(0);
    const win = play(s, convertOf(s, c, 'merc'));
    expect(toggleWork(win, PIT)).toBeGreaterThan(0);
  });
});
