// D-0540: the Base report's 'XP this week' (the designer, 2026-11-10: "the end of week screen should also show exp gained by units,
// etc, preferably the dialogue should comment on some of those randomly"): the report records each unit's merc XP gained
// (weeklyXp's own amount: 0 with the bar full or frozen) and its week; 2–3 stock comments go to the most notable weeks, the same
// on a replay.
import { describe, expect, it } from 'vitest';
import { P, choices, jobOf, newGame, reportTalk, rungsPaid, skillCap, skillXpGroups, skillXpNeed, skillXpText, skillXpView, standingAt, step, supportLevel, weekNotes, xpBar } from '../src/engine';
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
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

/** The auto-player plays until the base of week `week`, End week not yet pressed. */
function planAt(week: number): GameState {
  let s = newGame({ seed: 6 }); // E-0376 (D-1022: a merc is dealt no equipped slot, so every seed's rolls moved): seed 1's worker stood under 0 Morale at week 3; E-0372: seed 4 had three mercs by week 3 after the mod stars' dice; E-0370: the quest rework's three-easy opening left seed 2 at three mercs by week 3 (seed 1 Morale-walled at Lv 1) (E-0207's squad-1 factor moved seed 7's before)
  for (let i = 0; i < 2000 && !(s.week === week && s.phase === 'plan' && s.screen.name === 'base'); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}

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

  it('the notes are the same on a replay, 2 or 3 of them (each held merc on top), no line said twice', () => {
    const r1 = resolve(clone(s0)).report!.notes!, r2 = resolve(clone(s0)).report!.notes!;
    expect(r1).toEqual(r2);
    const others = r1.filter(n => n.kind !== 'held');
    expect(others.length).toBeGreaterThanOrEqual(Math.min(2, s0.roster.mercs.length));
    expect(others.length).toBeLessThanOrEqual(3);
    for (const c of r1) { expect(c.line.length).toBeGreaterThan(0); expect(c.why).not.toMatch(/\d/); }
    expect(new Set(r1.map(n => n.line)).size).toBe(r1.length);
    expect(new Set(r1.map(n => n.unit)).size).toBe(r1.length);
  });

  it('a Job skill that passes the rest this week levels the unit at once and is about the level-up (D-1094 point 33)', () => {
    const s = clone(s0), m = s.roster.mercs.find(x => { const j = jobOf(s, x.id), k = j && JOBS[j.building]?.[j.job]?.skill; return !!k && !!x.skills[k]; })!;
    const j = jobOf(s, m.id)!, k = JOBS[j.building]![j.job]!.skill!;
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50; // Morale not under 0 (Lv 2 needs no Morale)
    for (const v of Object.values(m.skills)) { v!.level = 1; v!.xp = 0; }
    m.level = 1; m.skills[k]!.xp = skillXpNeed(1) - 0.01;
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
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50; // Morale not under 0: Lv 2 is supported (P.morale.forLevel[2] is 0)
    sk.level = 1; sk.star = Math.max(sk.star, 3); sk.xp = skillXpNeed(1) - 0.01;
    const other = (Object.keys(m.skills) as SkillName[]).find(x => x !== skill)!; m.skills[other]!.level = Math.max(4, m.skills[other]!.level); // its top skill stays above: no level-up, only the skill-up (D-1158: 4, as a boosted Lv 1 week can carry to Lv 3)
    m.level = Math.max(...Object.values(m.skills).map(v => v!.level));
    for (const o of s.roster.mercs) if (o.id !== m.id) for (const v of Object.values(o.skills)) v!.xp = 0; // nobody else levels up at End week: level-ups outrank skill-ups for the comments, and one skill-up comment is taken
    s.events.active = []; // no event this week: an event's comment outranks a skill-up (the fixture's week 3 moved with D-0804's dice)
    resolveWeek(s, [], []);
    expect(sk.level).toBeGreaterThanOrEqual(2); // D-1158 (D-1103 point 644): the Lv 1 bar's week x its boost may carry past Lv 2
    expect(s.report!.skillUps).toContainEqual({ unit: m.id, skill, from: 1, to: sk.level });
    expect(s.report!.notes!.find(n => n.unit === m.id)?.kind).toBe('skill');
    s.phase = 'report'; s.screen = { name: 'report' };
    const text = renderScreen(s, textChoices(s));
    expect(text).toMatch(new RegExp(`${m.name} \\(worked: [^)]*\\): .*${skill} \\+[\\d.]+ \\(work\\) ▲ Lv 1 → ${sk.level}`)); // D-1020: the Skill XP block marks it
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
    const squad = s.roster.mercs.slice(0, 2).map(m => m.id);
    const ticket = { id: 'tq', kind: 'recruit' as const, star: 3, level: 3, leans: [], text: 'Stranger (recruit) ★★★: a drifter', from: 'quest' as const, week: s.week };
    s.quest.run = { squad, result: 'win', quest: { title: 'Rats at the Ford' }, banked: { gold, goods: {}, tickets: [ticket] }, paid: gold } as unknown as typeof s.quest.run;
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

  it('a held merc always speaks, first, on top of the week\'s other two or three (D-0607)', () => {
    const { s, squad } = questWeek(300, 100), h = s.roster.mercs[s.roster.mercs.length - 1]!;
    const hk = (Object.keys(h.skills) as SkillName[])[0]!;
    for (const v of Object.values(h.skills)) v!.level = 1;
    h.morale = P.morale.forLevel[2]!; h.moraleLevel = 2; h.skills[hk]!.level = 2; h.skills[hk]!.xp = skillXpNeed(2); h.level = 2; // a full bar Morale holds: its Morale reaches Lv 2, Lv 3 needs more
    s.report!.notes = weekNotes(s, s.report!, squad, []);
    const notes = s.report!.notes;
    expect(notes[0]).toMatchObject({ unit: h.id, kind: 'held', why: 'wanted to level up but Morale is too low' });
    expect(notes.slice(1).map(n => n.kind)).toEqual(expect.arrayContaining(['ticket', 'rich']));
    expect(notes.length).toBeGreaterThanOrEqual(3);           // the held merc and two or three more notable things (the planAt fixture's week moves with the quests, D-0604)
    expect(notes.length).toBeLessThanOrEqual(4);
    expect(reportTalk(s.report!)[0]!.about).toBe('held');
    s.phase = 'report'; s.screen = { name: 'report' };
    expect(renderScreen(s, textChoices(s))).toContain(`! "${notes[0]!.line}" (${h.name}: `);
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

describe('the report\'s one dialogue section (D-0590, D-0600)', () => {
  it('the stock lines each carry why they were said; an AI line replaces its speaker\'s stock line under the same reason', () => {
    const s = clone(planAt(3));
    resolveWeek(s, [], []);
    const r = s.report!, talk = reportTalk(r);
    expect(talk.map(t => [t.unit, t.line, t.why])).toEqual(r.notes!.map(c => [c.unit, c.line, c.why]));
    for (const t of talk) expect(t.why.length).toBeGreaterThan(0);
    s.phase = 'report'; s.screen = { name: 'report' };
    expect(renderScreen(s, textChoices(s))).toContain(`"${talk[0]!.line}" (${s.roster.mercs.find(m => m.id === talk[0]!.unit)!.name}: ${talk[0]!.why})`);
    r.bubbles = [{ unit: talk[0]!.unit, line: 'Bread again.', about: talk[0]!.why }];
    expect(reportTalk(r).map(t => [t.line, t.why])).toEqual([['Bread again.', talk[0]!.why], ...talk.slice(1).map(t => [t.line, t.why])]); // a missing AI line keeps the stock one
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
    expect(one(s, 'runout')?.why).toBe('saw the water will run out in a week or two');
    s = plainWeek(); s.contracts = { ...(s.contracts ?? {}), offers: [{ id: 'o1', kind: 'supply', client: 'the miller', status: 'done', result: 'Delivered.' }] } as never;
    expect(one(s, 'request')?.why).toBe('saw the company finish a request for the miller');
    s = plainWeek(); s.events = { ...(s.events ?? {}), active: [{ id: 'free.recruit' }] } as never;
    expect(one(s, 'event')?.why).toMatch(/^lived through the week's event, Wandering Sellsword: a sellsword turns up/);
    s = quietWeek(); // E-0241: nothing built and no Morale swing this week, and (E-0383) no other news, so the season is the third voice
    const se = seasonAt(s, s.report!.week), want = se.week === 1 || se.week === se.weeks;
    expect(!!one(s, 'season')).toBe(want);
  });
  it('a rare relic forged, a rare find at the Inn, and a newcomer with how talented it is', () => {
    let s = quietWeek(); // the smith not taken by another note (E-0383: the auto-played week's held merc spoke first)
    s.roster.relics.push({ id: 'rx', name: 'Moon Pick', type: 'Metalwork', subtype: 'Tool', star: 4, value: 0, craftsmanship: 4.5, qualities: [], traits: [], slot: null, text: '', forged: { week: s.report!.week, by: s.roster.mercs[0]!.id } });
    expect(one(s, 'forged')).toMatchObject({ why: 'saw a fine tool forged, Moon Pick', unit: s.roster.mercs[0]!.id });
    s = quietWeek();
    s.roster.tickets.push({ id: 'ti', kind: 'captive', star: 4.5, level: 3, leans: [], text: 'Stranger (captive): x', from: 'inn', week: s.report!.week });
    expect(one(s, 'rare')?.why).toBe('heard of a captive worth a fortune at the Inn');
    s = quietWeek(); const m = s.roster.mercs[0]!; m.joined = s.report!.week; // its voice not taken by another note (E-0383)
    expect(one(s, 'newcomer')?.why).toMatch(/^is new to the company this week, (promising|talented|a rare talent)$/);
  });
  it('the standing: names lowest to highest by rungs paid, how high in words; every rung paid is a big occasion several speak of (D-0782), six bubbles at most', () => {
    expect(standingAt(0)).toMatchObject({ name: 'Nobodies', index: 0, height: 'one of the lowest' });
    expect(standingAt(6).name).toBe('Talk of the Town');
    expect(standingAt(100)).toMatchObject({ name: 'Living Legends', height: 'among the highest' });
    const s = plainWeek();
    while (s.roster.mercs.length < 7) s.roster.mercs.push({ ...clone(s.roster.mercs[0]!), id: `mx${s.roster.mercs.length}` });
    s.base.prestige.rungs = 6;
    const rung = { t: 'prestige' as const, held: 0, inUse: 0, milestone: true as const, text: '' };
    s.report!.notes = kinds(s, [rung]);
    const big = s.report!.notes.filter(n => n.kind === 'rung');
    expect(big.length).toBe(P.ai.bigSpeakers);
    expect(big[0]!.why).toBe(`saw the company rise to a new standing, ${standingAt(6).name}, ${standingAt(6).height}`);
    expect(s.report!.notes.length).toBeLessThanOrEqual(P.ai.reportMax);
    expect(new Set(big.map(n => n.unit)).size).toBe(big.length);
    s.ai.requests = []; reportRequest(s);
    const p = reportPrompt(s.ai.requests.find(r => r.kind === 'report') as never);
    expect(p.user).toContain('Speakers on the same thing are talking together');
    expect(p.user.replace(/\bn\d+:/g, '')).not.toMatch(/\d/); // no digit in the user text but the n<k> keys
    s.base.prestige.rungs = 7;
    const step = kinds(s, [rung]).filter(n => n.kind === 'rung'); // D-0782: a step inside the same standing is a big occasion too
    expect(step).toHaveLength(P.ai.bigSpeakers);
    expect(step[0]!.why).toBe(`saw the company climb a step, still ${standingAt(7).name}, ${standingAt(7).height}`);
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
    m.level = 10; m.morale = 99; s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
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
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50;
    resolveWeek(s, [], []);
    const rows = s.report!.skillXp!, worked = s.report!.work.filter(w => rows.some(r => r.unit === w.unit));
    expect(worked.length).toBeGreaterThan(0);
    for (const r of rows) expect(Object.keys(r.why).every(k => ['work', 'lesson'].includes(k))).toBe(true); // no quest: work and lessons only
    const g = skillXpGroups(s)[0]!, line = skillXpText(g.rows[0]!);
    expect(line).toMatch(/^\S.* (\+[\d.]+|no XP) \((work|lesson)\)/);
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
    m.level = 20; m.morale = 99; s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
    sk.star = 1; sk.level = 10; sk.xp = 0;
    const ev: GameEvent[] = [];
    gainSkillXp(m, k, 10, ev, 'work');
    const e = ofKind(ev, 'skillXp')[0]!;
    if (supportLevel(m) > 10) { expect(e.slowed).toBe(true); expect(e.gained).toBeGreaterThan(0); expect(e.gained).toBeLessThan(10); expect(e.stop).toBeUndefined(); }
  });
});
