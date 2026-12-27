// D-0540: the Base report's 'XP this week' (the designer, 2026-11-10: "the end of week screen should also show exp gained by units,
// etc, preferably the dialogue should comment on some of those randomly"): the report records each unit's merc XP gained
// (weeklyXp's own amount: 0 with the bar full or frozen) and its week; 2–3 stock comments go to the most notable weeks, the same
// on a replay.
import { describe, expect, it } from 'vitest';
import { P, TOPICS, choices, jobOf, newGame, reportSections, reportTalk, rungsPaid, weekTopics, skillCap, skillXpGroups, skillXpNeed, skillXpText, skillXpView, standingAt, step, supportLevel, weekNotes, xpBar } from '../src/engine';
import { noteCandidates } from '../src/engine/week/notes';
import { gainSkillXp, weeklyXp } from '../src/engine/roster';
import type { SkillName } from '../src/engine/data';
import { reportPrompt } from '../src/ai/prompts/report';
import { reportRequest } from '../src/engine/text';
import { seasonAt } from '../src/engine/calendar';
import { JOBS } from '../src/engine/data';
import { renderScreen, textChoices } from '../src/cli/screen';
import { resolveWeek } from '../src/engine/week';
import { clone } from '../src/engine/util';
import { makeBuilding } from '../src/engine/base';
import { sectionLines } from '../src/engine/week/topics';
import type { GameEvent, GameState, Merc, TopicFact, WeekReport } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

/** The auto-player plays until the base of week `week`, End week not yet pressed. */
function planAt(week: number): GameState {
  let s = newGame({ seed: 5 }); // D-1103 point 1828 (the Gate's opening): every worker of seed 6 stood under Lv 3's Morale in week 3; E-0376 (D-1022: a merc is dealt no equipped slot, so every seed's rolls moved): seed 1's worker stood under 0 Morale at week 3; E-0372: seed 4 had three mercs by week 3 after the mod stars' dice; E-0370: the quest rework's three-easy opening left seed 2 at three mercs by week 3 (seed 1 Morale-walled at Lv 1) (E-0207's squad-1 factor moved seed 7's before)
  for (let i = 0; i < 2000 && !(s.week === week && s.phase === 'plan' && s.screen.name === 'base'); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}

/** D-1103 points 1358, 1364: the rungs paid at a standing change (tier 4, D-1103 point 1603) */
const NEW = P.prestige.standings[3]![0];

describe('report XP (D-0540)', () => {
  const s0 = planAt(3);
  const resolve = (s: GameState): GameState => { resolveWeek(s, [], []); return s; };

  it('records each unit\'s skill XP this week, its top skill\'s bar and what it did (D-1094 point 33)', () => {
    const s = clone(s0), ev: GameEvent[] = [];
    resolveWeek(s, [], ev);
    const xp = s.report!.xp!;
    for (const m of [...s.roster.mercs, ...s.roster.thralls]) {
      const x = xp[m.id]!, bar = xpBar(m);
      expect(x.after).toBe(bar.xp);
      expect(x.need).toBe(bar.need);
      const got = ev.filter(e => e.t === 'skillXp' && e.unit === m.id).reduce((a, e) => a + (e as { gained: number }).gained, 0);
      expect(x.got).toBe(Math.round(got));
    }
    expect(Object.values(xp).some(x => x.got > 0)).toBe(true);
    for (const w of s.report!.work) expect(['work', 'lesson', 'patient']).toContain(xp[w.unit]!.did);
  });

  it('a frozen unit (every skill earned above what Morale supports) gains 0', () => {
    const s = clone(s0), b = s.roster.mercs[1]!;
    for (const k of Object.keys(b.skills)) b.skills[k as SkillName]!.level = 12; // E-0241: Lv 12 needs Morale 35, beyond any week-3 base
    b.level = 12; b.morale = 0;
    resolve(s);
    expect(s.report!.xp![b.id]!.got).toBe(0);
    expect(s.report!.notes!.some(n => n.unit === b.id && n.kind === 'held')).toBe(false); // frozen, not a full bar held (D-0607 speaks of the full one)
  });

  it('the notes are the same on a replay, every merc speaks, no line said twice, a merc at most twice and once a section (D-1180)', () => {
    const r1 = resolve(clone(s0)).report!.notes!, r2 = resolve(clone(s0)).report!.notes!;
    expect(r1).toEqual(r2);
    expect(r1.length).toBeLessThanOrEqual(P.ai.reportMax);
    expect(new Set(r1.map(n => n.unit)).size).toBeGreaterThanOrEqual(Math.min(s0.roster.mercs.length, (P.ai.reportSpeakers as number[])[0]!)); // pickNotes: two always, a third only above the plain weeks (the designer's undoing of D-1180's per-section pick); the fixture's third merc had a plain week (D-1103 point 1361's Fruit purchase moved the auto-player's week)
    for (const c of r1) { expect(c.line.length).toBeGreaterThan(0); expect(c.why).not.toMatch(/\d/); expect(c.topic).toBeDefined(); }
    expect(new Set(r1.map(n => n.line)).size).toBe(r1.length);
    expect(new Set(r1.map(n => `${n.topic}:${n.unit}`)).size).toBe(r1.length);
    for (const u of new Set(r1.map(n => n.unit))) expect(r1.filter(n => n.unit === u).length).toBeLessThanOrEqual(2);
  });

  it('a Job skill that passes the rest this week levels the unit at once and is about the level-up (D-1094 point 33)', () => {
    const s = clone(s0), m = s.roster.mercs.find(x => { const j = jobOf(s, x.id), k = j && JOBS[j.building]?.[j.job]?.skill; return !!k && !!x.skills[k]; })!;
    const j = jobOf(s, m.id)!, k = JOBS[j.building]![j.job]!.skill!;
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall'); s.stock.vegetables = 50; s.stock.fruit = 50; s.base.buildings.Tavern = makeBuilding('Tavern'); s.stock.water = 50; // Lv 2's Morale (P.morale.forLevel[2] 3, D-1103 points 1348-1350; was 0): the two Food goods and water (point 2874: two goods less the unmet Clothing are 2.85)
    for (const v of Object.values(m.skills)) { v!.level = 1; v!.xp = 0; }
    m.level = 1; m.skills[k]!.xp = skillXpNeed(1) - 0.01; m.moodlets = []; // D-1103 point 1461: a story's −1 from an earlier week would hold Lv 2's Morale back
    resolve(s);
    const x = s.report!.xp![m.id]!;
    expect(x.got).toBeGreaterThanOrEqual(0);
    expect(x.leveled?.from).toBe(1); // D-1158 (D-1103 point 644): a Lv 1 skill far under its cap takes its own level's week x its boost, so it may pass Lv 2 too
    expect(x.leveled!.to).toBeGreaterThanOrEqual(2);
    expect(s.report!.notes!.map(c => c.unit)).toContain(m.id);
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
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall'); s.stock.vegetables = 50; s.stock.fruit = 50; s.base.buildings.Tavern = makeBuilding('Tavern'); s.stock.water = 50; // Lv 2 is supported (P.morale.forLevel[2] is 3 since D-1103 points 1348-1350, was 0): the two Food goods' and water's Morale (point 2874)
    sk.level = 1; sk.star = Math.max(sk.star, 3); sk.xp = skillXpNeed(1) - 0.01; m.moodlets = []; // D-1103 point 1461: no earlier story's −1
    const other = (Object.keys(m.skills) as SkillName[]).find(x => x !== skill)!; m.skills[other]!.level = Math.max(4, m.skills[other]!.level); // its top skill stays above: no level-up, only the skill-up (D-1158: 4, as a boosted Lv 1 week can carry to Lv 3)
    m.level = Math.max(...Object.values(m.skills).map(v => v!.level));
    for (const o of s.roster.mercs) if (o.id !== m.id) for (const v of Object.values(o.skills)) v!.xp = 0; // nobody else levels up at End week: level-ups outrank skill-ups for the comments, and one skill-up comment is taken
    s.events.active = []; // no event this week: an event's comment outranks a skill-up (the fixture's week 3 moved with D-0804's dice)
    s.base.prestige.rungs = 99; // no Prestige rung paid this week: a rung's comment outranks it too (the fixture's week 3 paid one once T1 purchases held 2, D-1103 point 1310)
    resolveWeek(s, [], []);
    expect(sk.level).toBeGreaterThanOrEqual(2); // D-1158 (D-1103 point 644): the Lv 1 bar's week x its boost may carry past Lv 2
    expect(s.report!.skillUps).toContainEqual({ unit: m.id, skill, from: 1, to: sk.level });
    expect(s.report!.notes!.find(n => n.unit === m.id)?.kind).toBe('skill');
    s.phase = 'report'; s.screen = { name: 'report' };
    const text = renderScreen(s, textChoices(s));
    expect(text).toMatch(new RegExp(`${m.name} \\(worked: [^)]*\\): .*${skill} \\+[\\d.]+ (\\(\\+\\d+%\\) )?\\(work\\) ▲ Lv 1 → ${sk.level}`)); // D-1020: the Skill XP block marks it
    expect(text).toContain(`SKILL XP this week (▲ ${s.report!.skillUps!.length} skill level-up`);
  });

  it('a skill Morale holds does not level and is not in the report', () => {
    const s = clone(s0), { m, skill } = worker(s), sk = m.skills[skill]!;
    m.level = 12; sk.level = 9; sk.star = Math.max(sk.star, 5); sk.xp = skillXpNeed(9) - 1;
    resolveWeek(s, [], []);
    expect(skillCap(m)).toBeLessThanOrEqual(9);      // a week-3 base's Morale supports no more than Lv 9 (P.morale.forLevel[10] is 18; E-0241: was Lv 3 at 2.5, which a week-3 Tavern now reaches)
    expect(sk.level).toBe(9);
    expect((s.report!.skillUps ?? []).some(u => u.unit === m.id && u.skill === skill)).toBe(false);
  });
});

describe('the week\'s notes (D-0600, D-0607)', () => {
  /** week 3 resolved with every bar empty (no level-ups), then a won quest put back as `away`'s run: its finds, its gold */
  const questWeek = (gold: number, past: number) => {
    const s = clone(planAt(3));
    for (const m of s.roster.mercs) for (const v of Object.values(m.skills)) v!.xp = 0; // every bar empty: nobody held
    resolveWeek(s, [], []);
    for (const x of s.report!.morale) x.before = x.after; // no Morale swing, so no level lost to Morale (D-1101 point 4) in this fixture
    for (const x of Object.values(s.report!.xp ?? {})) delete x.leveled; // no level-up note in this fixture (D-1237: the RNG stream moved; a week's XP levelled one merc)
    s.report!.skillUps = []; // nor a skill-up's (D-1103 point 2874: the auto-player's week 3 moved with the Morale table)
    const squad = s.roster.mercs.slice(0, 2).map(m => m.id);
    const ticket = { id: 'tq', kind: 'recruit' as const, star: 3, level: 3, leans: [], text: 'Stranger (recruit) ★★★: a drifter', from: 'quest' as const, week: s.week };
    s.quest.run = { squad, result: 'win', quest: { title: 'Rats at the Ford', nodes: [] }, injuries: {}, banked: { gold, goods: {}, tickets: [ticket] }, paid: gold } as unknown as typeof s.quest.run;
    for (const h of s.history) h.quest = { difficulty: 'easy', level: 1, outcome: 'win', gold: past };
    return { s, squad };
  };

  it('a week with a ticket found and a rich quest picks those over routine work, spoken by the squad', () => {
    const { s, squad } = questWeek(300, 100), notes = weekNotes(s, s.report!, squad, []);
    expect(notes.slice(0, 2).map(n => n.kind)).toEqual(['ticket', 'rich']);
    expect(notes[0]!.why).toBe('found a talented potential recruit'); // E-0218 G, D-0630: a 3★ find is talented
    for (const n of notes.slice(0, 2)) expect(squad).toContain(n.unit);
    expect(notes.some(n => n.kind === 'work')).toBe(false);
    expect(weekNotes(s, s.report!, squad, [])).toEqual(notes); // the same on a replay
    const plain = questWeek(110, 100);
    expect(weekNotes(plain.s, plain.s.report!, plain.squad, []).some(n => n.kind === 'rich')).toBe(false); // a usual purse is no news
  });

  it('a hard or nightmare quest is spoken of by the squad, won or lost, in place of the plain result (D-1103 point 2857)', () => {
    for (const [difficulty, words] of [['hard', 'a hard job'], ['nightmare', 'a nightmare of a job, the hardest kind there is']] as const) for (const result of ['win', 'failed'] as const) {
      const { s, squad } = questWeek(110, 100);
      Object.assign(s.quest.run!, { result }); s.quest.run!.quest.difficulty = difficulty; s.quest.run!.banked.tickets = [];
      const n = weekNotes(s, s.report!, squad, []).find(x => x.kind === (result === 'win' ? 'hardWon' : 'hardLost'))!;
      expect(n).toMatchObject({ why: `${result === 'win' ? 'won' : 'failed'} ${words}: Rats at the Ford`, topic: 'quest' });
      expect(squad).toContain(n.unit);
    }
    const { s, squad } = questWeek(110, 100); s.quest.run!.quest.difficulty = 'medium';
    expect(noteCandidates(s, s.report!, squad, []).map(n => n.kind).filter(k => k === 'win' || k === 'hardWon')).toEqual(['win']);
  });

  it('a held merc always speaks, first, in the Level ups section (D-0607, D-1180)', () => {
    const { s, squad } = questWeek(300, 100), h = s.roster.mercs[s.roster.mercs.length - 1]!;
    const hk = (Object.keys(h.skills) as SkillName[])[0]!;
    for (const v of Object.values(h.skills)) v!.level = 1;
    h.morale = P.morale.forLevel[2]!; h.moraleLevel = 2; h.skills[hk]!.level = 2; h.skills[hk]!.xp = skillXpNeed(2); h.level = 2; // a full bar Morale holds: its Morale reaches Lv 2, Lv 3 needs more
    s.report!.notes = weekNotes(s, s.report!, squad, []);
    const notes = s.report!.notes;
    expect(notes[0]).toMatchObject({ unit: h.id, kind: 'held', why: 'wanted to level up but Morale is too low', topic: 'level' });
    expect(notes.slice(1).map(n => n.kind)).toEqual(expect.arrayContaining(['ticket', 'rich']));
    expect(reportTalk(s.report!)[0]!.about).toBe('held');
    s.report!.topics = weekTopics(s, s.report!, squad, []);
    const lv = reportSections(s.report!)[0]!;
    expect(lv).toMatchObject({ topic: 'level', warn: true });
    expect(lv.facts.map(f => f.text)).toContainEqual(expect.stringMatching(new RegExp(`^${h.name}: level-up held by Morale \\(Lv 3 needs `)));
    s.phase = 'report'; s.screen = { name: 'report' };
    expect(renderScreen(s, textChoices(s))).toContain(`    ! ${h.name}: “${notes[0]!.line}”`);
    expect(s.report!.heldMore).toEqual([]);
  });

  it('an injury healed this week is a comment by the healed merc (D-0642)', () => {
    const { s, squad } = questWeek(300, 100), m = s.roster.mercs.find(x => !x.injuries.some(i => i.week === s.week))!;
    const notes = weekNotes(s, s.report!, squad, [{ t: 'injury', unit: m.id, injury: 'Cracked rib', healed: true, text: '' }]);
    const n = notes.find(x => x.kind === 'healed');
    expect(n).toMatchObject({ unit: m.id, why: 'recovered from a cracked rib' });
    expect(n!.line.length).toBeGreaterThan(0);
  });
  it.skip('a big occasion is spoken of by up to five, held mercs on the red line among them (D-0629, D-0663)', () => {
    const { s } = questWeek(300, 100), ms = s.roster.mercs;
    if (ms.length < 4) throw new Error('fixture: four mercs wanted');
    const need = P.morale.forLevel[10]!;
    ms.forEach((h, i) => { h.level = 9; h.morale = need - 1 - i; }); // every merc held: one speaks of it, the rest are on the red line
    s.roster.fallen.push({ id: 'gone', name: 'Old Bram', week: s.week, cause: 'injury' } as never);
    const notes = weekNotes(s, s.report!, [], []); // nobody away: the whole company speaks of it
    const mourners = notes.filter(n => n.kind === 'death');
    expect(notes.filter(n => n.kind === 'held')).toHaveLength(1);
    expect(mourners.length).toBe(Math.min(P.ai.bigSpeakers, ms.length - 1, P.ai.reportMax - 1));
    expect(mourners.length).toBeGreaterThanOrEqual(3);
  });
  it.skip('at most one held merc speaks, the closest to their Morale need; the rest share one red line (D-0607, D-0640)', () => {
    const { s, squad } = questWeek(300, 100), hs = s.roster.mercs.slice(0, 4);
    if (hs.length < 4) throw new Error('fixture: four mercs wanted');
    const need = P.morale.forLevel[10]!;
    hs.forEach((h, i) => { h.level = 9; h.morale = need - 1 - i; }); // hs[0] is the closest, hs[3] the farthest
    s.report!.notes = weekNotes(s, s.report!, squad, []);
    const notes = s.report!.notes, held = notes.filter(n => n.kind === 'held');
    expect(held.map(n => n.unit)).toEqual([hs[0]!.id]);
    expect(notes.slice(0, 1)).toEqual(held);
    expect(s.report!.heldMore).toEqual([hs[1]!.id, hs[2]!.id, hs[3]!.id]);
    expect(notes.filter(n => n.kind === 'held' && s.report!.heldMore!.includes(n.unit))).toEqual([]); // D-0663: named on the red line, never a second held bubble (they may speak of other news)
    s.phase = 'report'; s.screen = { name: 'report' };
    expect(renderScreen(s, textChoices(s))).toContain(`! 3 more held by Morale: ${hs[1]!.name}, ${hs[2]!.name}, ${hs[3]!.name}`);
  });
});

describe('the report\'s talk in topic sections (D-0590, D-0600, D-1180)', () => {
  it('the stock lines each carry why they were said; an AI line replaces its speaker\'s stock line for that note only', () => {
    const s = clone(planAt(3));
    resolveWeek(s, [], []);
    const r = s.report!, talk = reportTalk(r);
    expect(talk.map(t => [t.unit, t.line, t.why])).toEqual(r.notes!.map(c => [c.unit, c.line, c.why]));
    for (const t of talk) expect(t.why.length).toBeGreaterThan(0);
    s.phase = 'report'; s.screen = { name: 'report' };
    const esc = (x: string): string => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expect(renderScreen(s, textChoices(s))).toMatch(new RegExp(`    (! )?${esc(`${s.roster.mercs.find(m => m.id === talk[0]!.unit)!.name}: “${talk[0]!.line}”`)}`)); // a held merc's line carries the warning mark (the fixture's week may hold one)
    r.bubbles = [{ unit: talk[0]!.unit, line: 'Bread again.', about: talk[0]!.why }];
    expect(reportTalk(r).map(t => [t.line, t.why])).toEqual([['Bread again.', talk[0]!.why], ...talk.slice(1).map(t => [t.line, t.why])]); // a missing AI line keeps the stock one
  });

  it('a merc who speaks in two sections gets the AI line asked for each note, never one line twice', () => {
    const r = { week: 1, bubbles: [{ unit: 'a', line: 'Up we go.', about: 'levelled up' }, { unit: 'a', line: 'Faster now.', about: 'got better at Melee' }],
      notes: [{ unit: 'a', kind: 'leveled', why: 'levelled up', rank: 90, line: 'stock 1', topic: 'level' }, { unit: 'a', kind: 'skill', why: 'got better at Melee', rank: 60, line: 'stock 2', topic: 'skill' }] } as unknown as WeekReport;
    expect(reportTalk(r).map(t => t.line)).toEqual(['Up we go.', 'Faster now.']);
  });

  it('the sections: each comment sits in its note\'s topic under that topic\'s facts, in screen order; a section with facts and no comment still shows, one with neither is left out', () => {
    const fact = (text: string): TopicFact => ({ icon: '•', text, kind: 'level' });
    const r = { week: 1, bubbles: [],
      notes: [
        { unit: 'a', kind: 'leveled', why: 'levelled up', rank: 90, line: 'L', topic: 'level' },
        { unit: 'b', kind: 'work', why: 'worked at the Farm', rank: 10, line: 'W', topic: 'base' },
        { unit: 'c', kind: 'rare', why: 'heard of a rare find at the Inn', rank: 88, line: 'R', topic: 'company' },
        { unit: 'd', kind: 'rare', why: 'found a rare one', rank: 88, line: 'Q' }, // no topic (an older note): TOPIC_OF its kind
      ],
      topics: { level: [{ icon: '⤒', text: 'Ann: Lv 1 → 2', unit: 'a' }], skill: [fact('Ann: Melee 1 → 2'), fact('Bo: Nature 2 → 3')], needs: [{ icon: '⚠', text: 'Out of bread.', tone: 'bad' }], prestige: [] },
    } as unknown as WeekReport;
    const xs = reportSections(r);
    expect(xs.map(x => [x.topic, x.facts.length, x.talk.map(t => t.line).join('')])).toEqual([
      ['level', 1, 'L'], ['skill', 2, ''], ['quest', 0, 'Q'], ['company', 0, 'R'], ['base', 0, 'W'], ['needs', 1, ''],
    ]);
    expect(xs.map(x => x.key)).toEqual([1, 2, null, null, null, 1]);
    expect(xs.map(x => x.title)).toEqual(['Level ups', 'Skill ups', 'The quest', 'The company', 'Around the base', 'Needs and stock']);
    expect(TOPICS.map(t => t.topic)).toEqual(['level', 'skill', 'prestige', 'quest', 'work', 'company', 'base', 'needs']); // D-1103 point 1525
  });

  it('the notes come out by section; as many as before the sections (D-1103 point 745): P.ai.reportMax at most, a unit once, a kind once (a big occasion\'s speakers aside)', () => {
    const s = clone(planAt(3));
    resolveWeek(s, [], []);
    while (s.roster.mercs.length < 16) s.roster.mercs.push({ ...clone(s.roster.mercs[0]!), id: `mx${s.roster.mercs.length}`, name: `Extra ${s.roster.mercs.length}` });
    for (const m of s.roster.mercs) m.joined = s.report!.week; // sixteen newcomers: The company has more mercs than room
    s.base.prestige.rungs = NEW;
    const notes = weekNotes(s, s.report!, [], [{ t: 'prestige', held: 0, inUse: 0, milestone: true, text: '' }]);
    const at = (n: (typeof notes)[number]): number => TOPICS.findIndex(t => t.topic === n.topic);
    expect(notes.map(at)).toEqual([...notes.map(at)].sort((a, b) => a - b));
    expect(notes.length).toBeLessThanOrEqual(P.ai.reportMax);
    expect(new Set(notes.map(n => n.unit)).size).toBe(notes.length);
    const big = notes.filter(n => n.kind === 'rung'), rest = notes.filter(n => n.kind !== 'rung' && n.kind !== 'held' && n.kind !== 'joined' && n.kind !== 'joinedThrall'); // point 1517: the newcomers' own lines are outside the others, as a held merc's
    expect(big.length).toBeGreaterThan(1); // the big occasion first, several voices
    expect(new Set(rest.map(n => n.kind)).size).toBe(rest.length);
    expect(rest.length).toBeLessThanOrEqual((P.ai.reportSpeakers as number[])[1]!);
  });

  it('the facts are written out: a level-up with its skill and HP, a skill-up, no Job, a rung with its standing and the next rung (text UI: heading, facts, "Name: line")', () => {
    const s = clone(planAt(3));
    resolveWeek(s, [], []);
    const r = s.report!, [a, b] = s.roster.mercs as [Merc, Merc];
    r.xp = { ...r.xp, [a.id]: { ...r.xp![a.id]!, leveled: { from: a.level - 1, to: a.level } }, [b.id]: { ...r.xp![b.id]!, did: 'idle' } };
    r.skillUps = [{ unit: a.id, skill: 'Melee', from: 2, to: 3 }];
    s.base.prestige.rungs = NEW; r.rungs = [{ at: 120, reward: 'a 2★ box', prize: false, kind: 'box', star: 2, limit: 7 }];
    const t = weekTopics(s, r, [], [{ t: 'prestige', held: 120, inUse: 0, milestone: true, text: '', rung: r.rungs[0]! }]);
    expect(t.level![0]!.text).toMatch(new RegExp(`^${a.name}: Lv ${a.level - 1} → ${a.level} \\(Melee 2 → 3\\)`));
    expect(t.skill).toEqual([{ icon: '⤒', unit: a.id, skill: 'Melee', tone: 'good', text: `${a.name}: Melee 2 → 3`, kind: 'skill', parts: [{ skill: 'Melee', from: 2, to: 3 }] }]);
    expect(t.work).toContainEqual({ icon: '💤', unit: b.id, tone: 'warn', text: `${b.name} has no Job this week.`, kind: 'idle', short: 'no Job' });
    // D-1184: each fact also as data for the web's gamified card: its kind, a short label and the chips
    expect(t.level![0]).toMatchObject({ kind: 'level', unit: a.id, short: `Lv ${a.level - 1} → ${a.level}` });
    expect(t.level![0]!.parts).toContainEqual({ skill: 'Melee', from: 2, to: 3 });
    expect(t.prestige![0]).toMatchObject({ kind: 'rung', short: '◆ 120' });
    expect(t.prestige![0]!.parts).toContainEqual({ icon: '👥', n: '7' });
    expect(t.prestige![1]).toMatchObject({ kind: 'next' });
    for (const f of Object.values(t).flat()) expect(f.kind, f.text).toBeTruthy();
    expect(t.prestige![0]!.text).toBe(`◆ 120 reached: Prestige tier 4, ${standingAt(NEW).name}: quests are now Lv 4; the manpower limit rises to 7; reward: a 2★ box`);
    expect(t.prestige![1]!.text).toMatch(/^Next: ◆ \d+, /);
    r.topics = t; s.phase = 'report'; s.screen = { name: 'report' };
    const text = renderScreen(s, textChoices(s));
    expect(text).toMatch(/ {2}(! )?⤒ LEVEL UPS( \(\d+\))?/); // a held merc marks the heading (the fixture's week may hold one); D-1200: the fixture's company (the auto-player's week 3) may level more than one
    expect(text).toContain('  ◆ PRESTIGE (1)');
    expect(text).toContain(`    💤 ${b.name} has no Job this week.`);
  });

  it('the AI\'s speakers and the stock lines name the same units and reasons', () => {
    const s = clone(planAt(3));
    s.ai.requests = [];
    resolveWeek(s, [], []);
    const req = s.ai.requests.find(x => x.kind === 'report');
    if (req?.kind !== 'report') throw new Error('no report request');
    expect(req.speakers.map(x => [x.unit, x.about])).toEqual(s.report!.notes!.map(n => [n.unit, n.why]));
  });
});

describe('D-0629, D-0630: more to talk about at the end of the week', () => {
  /** week 3 resolved, no quest, every bar empty: a plain week to add one thing to */
  const plainWeek = (): GameState => { const s = clone(planAt(3)); resolveWeek(s, [], []); if (s.events) s.events.active = []; return s; };
  /** E-0383: the auto-played week with no other news built in explicitly (no held merc: every bar empty; no good running out; no quest run, find or finished request). */
  const quietWeek = (): GameState => { const s = plainWeek(); s.raised = []; s.report!.morale = [];
    for (const m of s.roster.mercs) for (const v of Object.values(m.skills)) v!.xp = 0;
    s.report!.used = {}; s.report!.net = {}; s.quest.run = null as never;
    s.report!.xp = {}; s.report!.skillUps = []; // D-1104: the auto-played week can hold a level-up (seed 6's week 3 with the 75 starting gold)
    s.roster.tickets = s.roster.tickets.filter(t => t.week !== s.report!.week);
    if (s.contracts) s.contracts.offers = (s.contracts.offers ?? []).filter(o => o.status !== 'done');
    return s; };
  const kinds = (s: GameState, evs: Parameters<typeof weekNotes>[3] = []) => weekNotes(s, s.report!, [], evs);
  const one = (s: GameState, kind: string, evs: Parameters<typeof weekNotes>[3] = []) => kinds(s, evs).find(n => n.kind === kind);
  it('a shortage, a good about to run out, a finished request, the week\'s event and the season each make a note', () => {
    let s = plainWeek();
    expect(one(s, 'shortage', [{ t: 'shortage', good: 'flour/grain', text: '' }])?.why).toBe('saw the company run out of flour');
    s = plainWeek(); s.report!.used = { water: 3 }; s.report!.net = { water: -3 }; s.stock.water = 4;
    expect(one(s, 'runout')?.why).toBe('saw the water running low');
    s = plainWeek(); s.contracts = { ...(s.contracts ?? {}), offers: [{ id: 'o1', kind: 'supply', client: 'the miller', status: 'done', result: 'Delivered.' }] } as never;
    expect(one(s, 'request')?.why).toBe('saw the company finish a request for the miller');
    s = plainWeek(); s.events = { ...(s.events ?? {}), active: [{ id: 'free.recruit' }] } as never;
    expect(one(s, 'event')?.why).toMatch(/^lived through the week's event, Wandering Sellsword: a sellsword turns up/);
    s = quietWeek(); // E-0241: nothing built and no Morale swing this week, and (E-0383) no other news, so the season is the third voice
    const se = seasonAt(s, s.report!.week), want = se.week === 1 || se.week === se.weeks;
    expect(!!one(s, 'season')).toBe(want);
  });
  it('a rare find at the Inn, and a newcomer with how talented it is (D-1178: no forged-relic note)', () => {
    let s = quietWeek(); // the smith not taken by another note (E-0383: the auto-played week's held merc spoke first)
    s.roster.tickets.push({ id: 'ti', kind: 'captive', star: 4.5, level: 3, leans: [], text: 'Stranger (captive): x', from: 'inn', week: s.report!.week });
    expect(one(s, 'rare')?.why).toBe('heard of a captive worth a fortune at the Inn');
    s = quietWeek(); const m = s.roster.mercs[0]!; m.joined = s.report!.week; // its voice not taken by another note (E-0383)
    // D-1103 point 1493: another unit speaks of the newcomer, never the newcomer itself, and it always gets its line
    const n = one(s, 'newcomer');
    expect(n?.why).toMatch(new RegExp(`^saw ${m.name} join the company this week, (promising|talented|a rare talent)$`));
    expect(n?.unit).not.toBe(m.id);
    // D-1103 point 1517: and the newcomer speaks of itself (its own line, a merc's), both in the text report's NEW THIS WEEK block
    const own = one(s, 'joined');
    expect(own).toMatchObject({ unit: m.id, why: 'joined the company this week as a merc' });
    s.report!.notes = kinds(s, []);
    const lines = sectionLines(s, s.report!), at = lines.findIndex(l => l.startsWith('  ✨ NEW THIS WEEK:'));
    expect(at).toBeGreaterThanOrEqual(0);
    expect(lines[at]).toContain(`${m.name} (merc)`);
    expect(lines.slice(at + 1, at + 3).some(l => l.startsWith(`    ${m.name}: `))).toBe(true);
  });
  it('the standing: names lowest to highest by rungs paid, how high in words; a new standing is a big occasion several speak of (D-0782; D-1103 point 1184: a step inside one is not), a section\'s room at most (D-1180)', () => {
    expect(standingAt(0)).toMatchObject({ name: 'Unknown', index: 0, height: 'one of the lowest' });
    expect(standingAt(NEW).name).toBe('Mentioned'); // D-1103 point 1603: tier 4
    expect(standingAt(100)).toMatchObject({ name: 'Legends Tier 1', height: 'among the highest' });
    const s = plainWeek();
    while (s.roster.mercs.length < 7) s.roster.mercs.push({ ...clone(s.roster.mercs[0]!), id: `mx${s.roster.mercs.length}` });
    s.base.prestige.rungs = NEW;
    const rung = { t: 'prestige' as const, held: 0, inUse: 0, milestone: true as const, text: '' };
    s.report!.notes = kinds(s, [rung]);
    const big = s.report!.notes.filter(n => n.kind === 'rung');
    expect(big.length).toBe(Math.min(P.ai.bigSpeakers, P.ai.reportMax));
    expect(big[0]!.why).toBe(`saw the company rise to a new standing, ${standingAt(NEW).name}, ${standingAt(NEW).height}`);
    expect(s.report!.notes.length).toBeLessThanOrEqual(P.ai.reportMax);
    expect(new Set(big.map(n => n.unit)).size).toBe(big.length);
    s.ai.requests = []; reportRequest(s);
    const p = reportPrompt(s.ai.requests.find(r => r.kind === 'report') as never);
    expect(p.user).toContain('Speakers on the same subject are talking together');
    expect(p.user.replace(/\bn\d+:/g, '')).not.toMatch(/\d/); // no digit in the user text but the n<k> keys
    s.base.prestige.rungs = 7;
    const step = kinds(s, [rung]).filter(n => n.kind === 'rung'); // D-1103 point 1184: a step inside the same standing is not spoken of (was D-0782's big occasion)
    expect(step).toHaveLength(0);
    expect(rungsPaid(s)).toBe(7);
  });
});

// D-1020 (the designer: "the quest finished UI sand end week should VERY CLEARLY show which skills gain XP"): every skill XP gain is
// an event with its source; the report sums them per unit and skill; a gain that comes to nothing says why, in the player's words
describe('skill XP by source (D-1020)', () => {
  const s0 = planAt(3);
  const ofKind = <T extends GameEvent['t']>(ev: GameEvent[], t: T) => ev.filter((e): e is Extract<GameEvent, { t: T }> => e.t === t);

  it('a quest trains only the fight skill and the check skill, each named with its source', () => {
    const s = clone(s0), m = s.roster.mercs[0]!, fight = m.battle[0]!.skill as SkillName;
    const work = (Object.keys(m.skills) as SkillName[]).find(k => k !== fight)!;
    m.level = 10; m.morale = 99; s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
    for (const v of Object.values(m.skills)) { v!.level = 1; v!.xp = 0; }
    s.quest.run = { squad: [m.id], result: 'win', at: 3, quest: { difficulty: 'easy', level: 1, nodes: [{}, {}, {}] }, skillUse: { [m.id]: [fight, fight, work] } } as unknown as typeof s.quest.run;
    const ev: GameEvent[] = [];
    weeklyXp(s, [], true, ev);
    const mine = ofKind(ev, 'skillXp').filter(e => e.unit === m.id);
    expect(mine.map(e => [e.skill, e.why])).toEqual([[fight, 'fight'], [work, 'check']]); // D-1094 point 36c: the quest's XP split over the skills it used
    expect(mine.every(e => e.gained > 0)).toBe(true);
  });

  it('the report sums a unit\'s gains per skill, with the sources, and the CLI and the view say it', () => {
    const s = clone(s0);
    for (const m of s.roster.mercs) for (const v of Object.values(m.skills)) v!.xp = 0;
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall'); s.stock.vegetables = 50;
    resolveWeek(s, [], []);
    const rows = s.report!.skillXp!, worked = s.report!.work.filter(w => rows.some(r => r.unit === w.unit));
    expect(worked.length).toBeGreaterThan(0);
    for (const r of rows) expect(Object.keys(r.why).every(k => ['work', 'lesson'].includes(k))).toBe(true); // no quest: work and lessons only
    const g = skillXpGroups(s)[0]!, line = skillXpText(g.rows[0]!);
    expect(line).toMatch(/^\S.* (\+[\d.]+( \(\+\d+%\))?|no XP) \((work|lesson)\)/);
    // D-1103 point 751: a gain also says its share of the level's need, and the bar its fill, from the engine's need
    const v = g.rows[0]!;
    if (v.got && v.need) { expect(v.pct).toBe(Math.round((s.report!.skillXp!.find(r => r.unit === g.unit && r.skill === v.skill)!.gained / v.need) * 100)); expect(line).toContain(`(+${v.pct}%)`); expect(line).toContain(`/${v.need} (${v.fill}%)`); }
    expect(skillXpText(skillXpView({ unit: 'x', skill: 'Leadership', gained: 4.4, from: 2, level: 2, xp: 12, need: 40, why: { work: 1 } }))).toBe('Leadership +4.4 (+11%) (work), 12/40 (30%)');
    s.phase = 'report'; s.screen = { name: 'report' };
    const text = renderScreen(s, textChoices(s));
    expect(text).toContain('✦ SKILL XP this week');
    expect(text).toContain(`${g.name} (`);
  });

  it('a gain that comes to nothing says why: a frozen skill, a full bar Morale holds; never "at cap"', () => {
    const s = clone(s0), [a, b] = s.roster.mercs as [Merc, Merc], k = (Object.keys(a.skills) as SkillName[])[0]!, kb = (Object.keys(b.skills) as SkillName[])[0]!;
    a.level = 12; a.morale = 0; a.skills[k]!.level = 11; a.skills[k]!.xp = 0;   // above what Morale supports: no XP (D-0390)
    b.morale = P.morale.forLevel[2]!; b.skills[kb]!.level = 2; b.skills[kb]!.xp = skillXpNeed(2) * P.roster.xpBank; // at what Morale supports (Lv 2), the bar full
    const ev: GameEvent[] = [];
    gainSkillXp(a, k, 10, ev, 'work'); gainSkillXp(b, kb, 10, ev, 'fight');
    const [ea, eb] = ofKind(ev, 'skillXp');
    expect(ea).toMatchObject({ gained: 0, why: 'work' });
    expect(ea!.stop).toMatch(/^Morale supports Lv \d+$/);
    expect(eb).toMatchObject({ gained: 0, stop: 'bar full, Morale supports Lv 2' });
    const v = skillXpView({ unit: a.id, skill: k, gained: 0, from: 11, level: 11, xp: 0, need: 60, why: { work: 1 }, stop: ea!.stop });
    expect(skillXpText(v)).toMatch(new RegExp(`^${k} no XP \\(work\\) \\[Morale supports Lv \\d+\\]$`));
    for (const e of ofKind(ev, 'skillXp')) expect(e.text).not.toMatch(/at cap/);
  });

  it('past the star cap the gain is slowed, not stopped', () => {
    const s = clone(s0), m = s.roster.mercs[0]!, k = (Object.keys(m.skills) as SkillName[])[0]!, sk = m.skills[k]!;
    m.level = 20; m.morale = 99; s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
    sk.star = 1; sk.level = 13; sk.xp = 0; // 1★ cap 12 (D-1103 point 1596)
    const ev: GameEvent[] = [];
    gainSkillXp(m, k, 10, ev, 'work');
    const e = ofKind(ev, 'skillXp')[0]!;
    if (supportLevel(m) > 13) { expect(e.slowed).toBe(true); expect(e.gained).toBeGreaterThan(0); expect(e.gained).toBeLessThan(10); expect(e.stop).toBeUndefined(); }
  });
});
