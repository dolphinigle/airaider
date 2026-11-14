// D-0540: the Base report's 'XP this week' (the designer, 2026-11-10: "the end of week screen should also show exp gained by units,
// etc, preferably the dialogue should comment on some of those randomly"): the report records each unit's merc XP gained
// (weeklyXp's own amount: 0 with the bar full or frozen) and its week; 2–3 stock comments go to the most notable weeks, the same
// on a replay.
import { describe, expect, it } from 'vitest';
import { P, choices, jobOf, newGame, reportComments, reportTalk, skillCap, step, xpToNext } from '../src/engine';
import { JOBS } from '../src/engine/data';
import { renderScreen, textChoices } from '../src/cli/screen';
import { resolveWeek } from '../src/engine/week';
import { clone } from '../src/engine/util';
import { makeBuilding } from '../src/engine/base';
import type { GameState, ReportXp } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

/** The auto-player plays until the base of week `week`, End week not yet pressed. */
function planAt(week: number): GameState {
  let s = newGame({ seed: 2 }); // E-0207's squad-1 factor moved seed 7's opening: its week-3 fixture held no fresh bars
  for (let i = 0; i < 2000 && !(s.week === week && s.phase === 'plan' && s.screen.name === 'base'); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}

describe('report XP (D-0540)', () => {
  const s0 = planAt(3);
  const resolve = (s: GameState): GameState => { resolveWeek(s, [], []); return s; };

  it('records each unit\'s XP change, its bar and what it did', () => {
    const s = clone(s0);
    for (const m of [...s.roster.mercs, ...s.roster.thralls]) m.xp = 0; // an empty bar: the week's gain shows (the auto-played fixture may hold full bars)
    const before = new Map([...s.roster.mercs, ...s.roster.thralls].map(m => [m.id, m.xp]));
    resolve(s);
    const xp = s.report!.xp!;
    for (const m of [...s.roster.mercs, ...s.roster.thralls]) {
      const x = xp[m.id]!;
      if (!x.leveled) expect(x.got).toBe(m.xp - before.get(m.id)!); // D-0544: a level-up spends the bar after the gain
      expect([x.before, x.after]).toEqual([before.get(m.id)!, m.xp]);
      expect(x.need).toBe(xpToNext(m));
    }
    expect(Object.values(xp).some(x => x.got > 0)).toBe(true);
    for (const w of s.report!.work) expect(['work', 'lesson', 'patient']).toContain(xp[w.unit]!.did);
  });

  it('a full bar and a frozen bar gain 0', () => {
    const s = clone(s0), [a, b] = s.roster.mercs as [typeof s.roster.mercs[0], typeof s.roster.mercs[0]];
    a.xp = xpToNext(a) * P.roster.xpBank;            // the bar holds one full bar and takes no more (D-0390)
    b.level = 4; b.morale = 0; b.xp = 0;             // earned above what Morale supports: frozen
    resolve(s);
    expect(s.report!.xp![a.id]!.got).toBe(0);
    expect(s.report!.xp![b.id]!.got).toBe(0);
    expect(s.report!.xp![b.id]!.about).toBe('held');
  });

  it('comments are the same on a replay, 2 or 3 of them', () => {
    const r1 = resolve(clone(s0)).report!.comments!, r2 = resolve(clone(s0)).report!.comments!;
    expect(r1).toEqual(r2);
    expect(r1.length).toBeGreaterThanOrEqual(Math.min(2, s0.roster.mercs.length));
    expect(r1.length).toBeLessThanOrEqual(3);
    for (const c of r1) expect(c.line.length).toBeGreaterThan(0);
  });

  it('a unit that levelled or was injured is chosen over units with nothing notable', () => {
    const s = clone(s0), ids = s.roster.mercs.map(m => m.id);
    expect(ids.length).toBeGreaterThanOrEqual(4);
    const row = (about: ReportXp['about'], got = 10): ReportXp => ({ got, before: 0, after: got, need: 50, did: 'work', about });
    const xp: Record<string, ReportXp> = Object.fromEntries(ids.map(id => [id, row('work', 30)]));
    xp[ids[ids.length - 1]!] = row('leveled', 1);
    xp[ids[ids.length - 2]!] = row('hurt', 0);
    const picked = reportComments(s, s.week, xp).map(c => c.unit);
    expect(picked.slice(0, 2)).toEqual([ids[ids.length - 1], ids[ids.length - 2]]);
    expect(picked.length).toBe(2);                    // the third would be routine work: left out
  });

  it('a bar newly full this week levels at once and is about the level-up (D-0544)', () => {
    const s = clone(s0), m = s.roster.mercs.find(x => jobOf(s, x.id))!;
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50; // Food Morale counts (D-0495: unstaffed serves) so Morale is not under 0 whatever the fixture's play built
    m.level = 1; m.xp = xpToNext(m) - 1;            // Lv 2 needs no Morale (P.morale.forLevel[2] is 0)
    resolve(s);
    const x = s.report!.xp![m.id]!;
    expect(x.got).toBeGreaterThan(0);
    expect(x.about).toBe('leveled');
    expect(x.leveled).toEqual({ from: 1, to: 2 });
    expect(s.report!.comments!.map(c => c.unit)).toContain(m.id);
  });
});

// D-0543 (the designer, 2026-11-11: "the end of week should also show the skill level ups, if any")
describe('report skill level-ups (D-0543)', () => {
  const s0 = planAt(3);
  /** A merc at work in a Job that trains a skill (gainSkillXp at P.roster.skillXpWork a week), and that skill. */
  const worker = (s: GameState) => {
    for (const m of s.roster.mercs) {
      const j = jobOf(s, m.id), skill = j && JOBS[j.building]?.[j.job]?.skill;
      if (skill && m.skills[skill]) return { m, skill };
    }
    throw new Error('no merc works a skilled Job');
  };

  it('a skill one XP short levels up and is in the report, its comment and the text report', () => {
    const s = clone(s0), { m, skill } = worker(s), sk = m.skills[skill]!;
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50; // Morale not under 0: Lv 2 is supported (P.morale.forLevel[2] is 0)
    m.level = Math.max(m.level, 2); m.xp = 0; sk.level = 1; sk.star = Math.max(sk.star, 3); sk.xp = P.roster.skillXpToNext[1]! - 1;
    for (const o of s.roster.mercs) if (o.id !== m.id) o.xp = 0; // nobody else levels up at End week (D-0544): level-ups outrank skill-ups for the comments
    resolveWeek(s, [], []);
    expect(sk.level).toBe(2);
    expect(s.report!.skillUps).toContainEqual({ unit: m.id, skill, from: 1, to: 2 });
    expect(s.report!.xp![m.id]!.about).toBe('skill');
    expect(s.report!.comments!.map(c => c.unit)).toContain(m.id);
    s.phase = 'report'; s.screen = { name: 'report' };
    const text = renderScreen(s, textChoices(s));
    expect(text).toContain(`${m.name}: ${skill} 1 → 2`);
    expect(text).toContain(`Skill level-ups: ${s.report!.skillUps!.length}`);
  });

  it('a skill Morale holds does not level and is not in the report', () => {
    const s = clone(s0), { m, skill } = worker(s), sk = m.skills[skill]!;
    m.level = 6; m.xp = 0; sk.level = 3; sk.star = Math.max(sk.star, 5); sk.xp = P.roster.skillXpToNext[3]! - 1;
    resolveWeek(s, [], []);
    expect(skillCap(m)).toBeLessThanOrEqual(3);      // the fixture's Morale supports no more than Lv 3 (P.morale.forLevel[4] is 2.5)
    expect(sk.level).toBe(3);
    expect((s.report!.skillUps ?? []).some(u => u.unit === m.id && u.skill === skill)).toBe(false);
  });
});

describe('report comments, one report', () => {
  it('two units with the same kind of week never say the same line', () => {
    const s = newGame({ seed: 7 }), ids = s.roster.mercs.map(m => m.id);
    const xp: Record<string, ReportXp> = Object.fromEntries(ids.map(id => [id, { got: 0, before: 0, after: 0, need: 20, did: 'idle' as const, about: 'idle' as const }]));
    for (let week = 1; week <= 30; week++) {
      const lines = reportComments(s, week, xp).map(c => c.line);
      expect(new Set(lines).size).toBe(lines.length);
    }
  });
});

describe('the report\'s one dialogue section (D-0590)', () => {
  it('the stock comments each carry why they were said; the AI\'s lines replace them with the event their speaker was dealt', () => {
    const s = clone(planAt(3));
    resolveWeek(s, [], []);
    const r = s.report!, talk = reportTalk(r);
    expect(talk.map(t => [t.unit, t.line])).toEqual(r.comments!.map(c => [c.unit, c.line]));
    for (const t of talk) expect(t.why.length).toBeGreaterThan(0);
    s.phase = 'report'; s.screen = { name: 'report' };
    expect(renderScreen(s, textChoices(s))).toContain(`"${talk[0]!.line}" (${s.roster.mercs.find(m => m.id === talk[0]!.unit)!.name}: ${talk[0]!.why})`);
    r.bubbles = [{ unit: talk[0]!.unit, line: 'Bread again.', about: 'worked at the Farm' }, { unit: talk[1]!.unit, line: 'Fine by me.' }];
    expect(reportTalk(r).map(t => [t.line, t.why])).toEqual([['Bread again.', 'worked at the Farm'], ['Fine by me.', '']]);
  });
});
