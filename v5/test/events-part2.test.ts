// D-1127: events part 2 (docs/design/events.artifact.html "What events do" and its Event list's threats, factions, relationships, merc
// moments, the company and company mood; D-1103 points 481-494): the raid clock and the threat card's deadline, Raided's gold and
// moodlet, the debt collectors' odds and weird mod, the escape attempt (only with captives; the unit gone if left), the solo moments'
// clock and six-week rule, the mood events' moodlets, the year-of-service notice, the moment of the week (template with the AI off, the
// AI's line landing), the factions' standing notices and the company's notices. Fixed seeds, exact values.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, sellables, step } from '../src/engine';
import type { GameEvent, GameState, Merc, PostedEvent } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { EMBASSY, FACTIONS, favourKey, standingWeek } from '../src/engine/factions';
import { ESCAPE, EVENT_BY_ID, drawEvents, eventsWeek, fit, paperLines, openThreats, paperView, raidTake, raidedPoints, threatLine, threatStart } from '../src/engine/events';
import { makeBoard } from '../src/engine/quest';
import { worldLevel } from '../src/engine/quest/board';
import { moodletRows, opinion, postRelationshipNotice } from '../src/engine/relations';
import { genderOf, raceOf } from '../src/engine/relations/kin';
import { aiRequests } from '../src/engine/text';
import { renderScreen } from '../src/cli/screen';
// D-1103 point 1540: this file tests the old director's roll (rumours, the mood roll, its pacing); the E-0516 list (P.events.list) is off
// for it (each test file runs in its own module scope); the list's roll is test/event-list-fire.test.ts
P.events.list = false;
import { chronicleStep } from '../src/engine/chronicle';
import { clone } from '../src/engine/util';

const posts = (s: GameState, re: RegExp): PostedEvent[] => (s.events.log ?? []).filter(e => re.test(e.id));
const kinds = (m: Merc): string[] => (m.moodlets ?? []).map(x => x.kind);

/** A company with raids open (D-1153, D-1103 point 637: the Prestige held at the table's Lv 6, P.threats.raidFromHeld) at week `w`, its board made. */
function raidReady(seed: number, w: number): GameState {
  const s = newGame({ seed });
  s.week = w;
  s.base.prestige.held = P.threats.raidFromHeld;
  s.quest.board = makeBoard(s, null);
  return s;
}

describe('D-1127 threats: the raid clock and the card (points 481-487)', () => {
  it('raids open at the Prestige held of the table\'s Lv 6 (D-1153, point 637; was the third rung): a card the week the clock is met, then every 15-21 weeks (point 1257; was 10-14, point 515); the card stands 4 weeks, one try', () => {
    const s = raidReady(3, 12), ev: GameEvent[] = [];
    const before = newGame({ seed: 3 });
    before.week = 12; before.quest.board = makeBoard(before, null);
    before.base.prestige.held = P.threats.raidFromHeld - 1;
    threatStart(before, []); // below the held of Lv 6 and no debt: no clock, no card
    expect([before.events.raidNext, before.quest.board.some(q => q.threat)]).toEqual([undefined, false]);
    threatStart(s, ev);
    const q = s.quest.board.find(x => x.threat)!;
    expect(q.threat).toEqual({ kind: 'raid', due: 15, raiders: 'Bandits' }); // D-1103 point 1594: the raiders by hash
    expect([q.stands, q.difficulty, q.foeType, q.level, worldLevel(s)]).toEqual([15, 'easy', 'Bandits', q.level, q.level]);
    expect(s.events.raidNext).toBe(RAID_NEXT);
    // at the world level (D-1131, point 501), paid as the time's ordinary card ("about the same rewards"): its budget is the world level's
    const easy = s.quest.board.find(x => !x.threat && x.difficulty === 'easy')!;
    expect(q.budget).toBe(easy.budget);
    expect(posts(s, /^threat\.raid$/).map(e => [e.class, e.star, e.title, e.deals])).toEqual([['headline', 3, 'The Hayloft', [q.id]]]);
    expect(threatLine(s, q)).toBe(RAID_LINE);
    // on the paper's Coming up and the calendar: its deadline
    expect(paperView(s).coming.filter(c => c.title.startsWith('Deadline')).map(c => [c.week, c.bad])).toEqual([[15, true]]);
    // the card stands to its deadline: the next boards carry it, the week after its deadline drops it
    for (const w of [13, 14, 15]) { s.week = w; s.quest.board = makeBoard(s, null); expect(s.quest.board.some(x => x.id === q.id), `week ${w}`).toBe(true); }
    s.week = 16; s.quest.board = makeBoard(s, null);
    expect(s.quest.board.some(x => x.id === q.id)).toBe(false);
    // one try: a squad sent on it (won or lost) ends it
    const t = raidReady(3, 12); threatStart(t, []);
    const r = t.quest.board.find(x => x.threat)!;
    t.week = 13; t.quest.board = makeBoard(t, { quest: r } as never);
    expect(t.quest.board.some(x => x.id === r.id)).toBe(false);
  });

  it('left by its deadline: Raided takes 1.4x the pay in gold (D-1103 point 2109; was 2x by point 638, before that 2-3x) (D-1166: never into debt; short, Raided harder by the share unpaid, D-1103 point 2108) and gives every merc "Raided" (−10, fading over 8 weeks)', () => {
    const s = raidReady(3, 12); threatStart(s, []);
    const q = s.quest.board.find(x => x.threat)!;
    expect(raidTake(q)).toBe(RAIDED_TAKE);
    s.gold = 1000;
    s.week = 14; eventsWeek(s, [], []);
    expect([s.gold, posts(s, /^threat\.raided$/).length]).toEqual([1000, 0]); // not yet its deadline
    s.week = 15; expect(eventsWeek(s, [], [])[0]).toBe('The raiders came unopposed ("Bandits at the gates"): they reach the fort next week.');
    expect([s.gold, posts(s, /^threat\.raided$/).length]).toEqual([1000, 0]); // the designer 2026-12-17: the loss is next week's event's, not automatic
    s.week = 16; threatStart(s, []); openThreats(s);
    expect(s.gold).toBe(1000 - RAIDED_TAKE);
    const raided = posts(s, /^threat\.raided$/);
    expect(raided.map(e => [e.class, e.star, e.good, e.paper, e.gaves])).toEqual([['headline', 3, false, 16, [`−${RAIDED_TAKE} gold`, 'Everyone: Raided (−10 Morale points, 8 weeks)']]]);
    expect(`${raided[0]!.title}: ${raided[0]!.line} ${raided[0]!.gave}`).toBe(RAIDED_LINE);
    for (const m of s.roster.mercs) expect(m.moodlets?.find(x => x.kind === 'raided')).toEqual({ kind: 'raided', points: -10, week: 16, weeks: 8 }); // felt from its event's week
    // fading evenly: none the week it was left, −10 the event's week, −5 four weeks on, gone after eight
    const m = s.roster.mercs[0]!;
    expect([15, 16, 20, 23, 24].map(w => moodletRows(m, w).find(r => r.kind === 'raided')?.points ?? 0)).toEqual([0, -10, -5, -1.25, 0]);
    // D-1166: a poor company loses what it holds, never below 0 gold, and its event is the bare-chest one; point 2108: Raided from −10 at the
    // full take to −40 with nothing taken, by the share unpaid (20 of 29 taken: −10 − 30 × 9/29 = −19.3, so −19)
    const p = raidReady(3, 12); threatStart(p, []); p.gold = 20; p.week = 15; eventsWeek(p, [], []); p.week = 16; threatStart(p, []); openThreats(p); // 20 held, under the 1.4x take (29)
    expect(p.gold).toBe(0);
    expect(posts(p, /^threat\.raided$/).map(e => `${e.title}: ${e.gave}`)[0]).toBe(`The Bandits Found Little: Nobody met them ("Bandits at the gates"). They took all the company held, 20 gold of the ${RAIDED_TAKE} they came for. Everyone is Raided (−19 Morale points, the company was left bare, fading over 8 weeks).`);
    for (const m of p.roster.mercs) expect(m.moodlets?.find(x => x.kind === 'raided')?.points).toBe(-19);
    expect([raidedPoints(0, 42), raidedPoints(21, 42), raidedPoints(42, 42), raidedPoints(0, 0)]).toEqual([-40, -25, -10, -10]); // nothing, half, all; a take of 0 is paid
    const n = raidReady(3, 12); threatStart(n, []); n.gold = -50; n.week = 15; eventsWeek(n, [], []); n.week = 16; threatStart(n, []); openThreats(n);
    expect(n.gold).toBe(-50); // a chest already below 0 loses nothing more
  });
  it('sent on: lost, it lands at once; won, it pays as usual and nothing lands', () => {
    const lost = raidReady(3, 12); threatStart(lost, []);
    const q = lost.quest.board.find(x => x.threat)!, sq = [lost.roster.mercs[0]!.id];
    lost.gold = 500; lost.quest.run = { quest: q, squad: sq, result: 'wipe' } as never;
    expect(eventsWeek(lost, sq, [])[0]).toMatch(/^The raiders beat the squad sent against them \(.*\): they reach the fort next week/);
    const won = raidReady(3, 12); threatStart(won, []);
    const w = won.quest.board.find(x => x.threat)!;
    won.gold = 500; won.quest.run = { quest: w, squad: sq, result: 'win' } as never;
    expect([eventsWeek(won, sq, []).filter(l => /raiders/.test(l)), won.gold, posts(won, /^threat\.raided$/).length]).toEqual([[], 500, 0]);
  });
});

describe('D-1153 (D-1103 point 637): raids only from the Prestige of Lv 6, or in debt', () => {
  const clocked = (s: GameState): boolean => { threatStart(s, []); return s.quest.board.some(q => q.threat?.kind === 'raid'); };
  const early = (seed: number): GameState => { const s = newGame({ seed }); s.week = 12; s.quest.board = makeBoard(s, null); return s; };
  it('a T1 company under the held of Lv 6 with no faction below 0 favour is never raided (20 seeds, weeks 2-40)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = early(seed);
      for (let w = 2; w <= 40; w++) { s.week = w; s.base.prestige.held = P.threats.raidFromHeld - 1; s.quest.board = makeBoard(s, null); expect(clocked(s), `seed ${seed} week ${w}`).toBe(false); }
      expect(s.events.raidNext).toBeUndefined();
    }
  });
  it('a faction below 0 favour opens the clock in T1 (a raid that week); paid back, the clock stops dealing until the held or a debt comes again', () => {
    const s = early(3);
    s.stock[favourKey('horde')] = -1;
    expect(clocked(s)).toBe(true);
    const next = s.events.raidNext!;
    s.stock[favourKey('horde')] = 0;
    s.week = next; s.quest.board = makeBoard(s, null);
    expect(clocked(s)).toBe(false);
    s.base.prestige.held = P.threats.raidFromHeld;
    expect(clocked(s)).toBe(true);
  });
  it('the threshold is the paper\'s: the Prestige the Core Balancing Table holds at Lv 6 (balance.md R114)', () => {
    expect(P.threats.raidFromHeld).toBe(83); // D-1103 point 1826: the Gate's 10 counted in (was 73)
    expect(P.threats.raidTake).toBe(1.4); // D-1103 point 2109: 30% less than point 638's 2
  });
});

describe('D-1127 threats: the debt collectors (points 481, 486-488)', () => {
  it('a faction at −10 raids at 1 in 15 a week (D-1129, R113: one raid in 18 weeks with its card standing 4), none while its card is up, half the time with its weird mod; it pays no favour', () => {
    let cards = 0, weird = 0, weeks = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const s = newGame({ seed });
      s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
      s.stock[favourKey('horde')] = -12; // in debt; the other factions at 0 (no debt: nothing)
      for (let w = 10; w < 100; w++) {
        s.week = w; s.quest.board = makeBoard(s, null);
        const up = s.quest.board.some(q => q.threat?.kind === 'debt');
        threatStart(s, []);
        weeks++;
        const got = s.quest.board.filter(q => q.threat?.kind === 'debt' && q.threat.due === w + P.threats.raidWeeks - 1);
        if (up) expect(got, `seed ${seed} week ${w}: a card already up`).toHaveLength(0);
        for (const q of got) {
          cards++;
          expect([q.threat!.faction, q.faction!.id, q.faction!.favour, q.foeType]).toEqual(['horde', 'horde', {}, 'Orc Horde']); // D-1219: the faction's own forces
          if (q.faction!.weird) weird++;
        }
      }
    }
    expect([weeks, cards, weird]).toEqual(DEBT_COUNTS); // about 1 in 18 of the weeks with no card up; about half with the weird mod
    const s = newGame({ seed: 2 });
    s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
    s.stock[favourKey('horde')] = -9.5; // a little debt is tolerated (point 488): no roll above −10
    let n = 0, raids = 0;
    for (let w = 10; w < 100; w++) { s.week = w; s.quest.board = makeBoard(s, null); threatStart(s, []); n += s.quest.board.filter(q => q.threat?.kind === 'debt').length; raids += s.quest.board.filter(q => q.threat?.kind === 'raid').length; }
    expect(n).toBe(0);
    expect(raids).toBeGreaterThan(0); // D-1153 (D-1103 point 637): favour below 0 opens the bandits' clock (was: no threat at all)
  });
});

describe('D-1127 threats: the escape attempt (points 482, 487)', () => {
  it('drawn from the bad pool only while captives or thralls are held; its card names the unit; left by its deadline, the unit is gone', () => {
    const s = newGame({ seed: 4 }), d = EVENT_BY_ID[ESCAPE]!;
    expect([d.class, d.star, d.forecast, d.good]).toEqual(['headline', 3, 0, false]); // D-1103 point 1302: no forecast (its card carries the deadline)
    expect(fit(s, d)).toBe(0); // nobody held
    const c = { ...s.roster.mercs[2]!, id: 'c9', name: 'Varo Kett', captive: true } as Merc;
    s.roster.mercs = s.roster.mercs.slice(0, 2);
    s.roster.pens = [c];
    expect(fit(s, d)).toBe(1);
    s.week = 20; s.quest.board = makeBoard(s, null);
    s.events.active = [{ id: ESCAPE, week: 20 }];
    s.events.log = [{ id: ESCAPE, week: 20, paper: 20, poster: 'director', class: 'headline', star: 3, title: d.title, line: d.flavor, good: false, start: true }];
    threatStart(s, []);
    const q = s.quest.board.find(x => x.threat)!;
    expect(q.threat).toEqual({ kind: 'escape', due: 22, unit: 'c9', name: 'Varo Kett' });
    expect([q.title, q.difficulty, q.level]).toEqual(['Escape Attempt: Varo Kett', 'easy', worldLevel(s)]);
    expect(s.events.log!.find(e => e.id === ESCAPE)!.deals).toEqual([q.id]);
    expect(fit(s, d)).toBe(0); // one escape card at a time
    s.week = 22; const ev: GameEvent[] = [];
    const lines = eventsWeek(s, [], ev);
    expect(s.roster.pens).toHaveLength(0);
    expect(s.roster.fallen.at(-1)).toMatchObject({ id: 'c9', cause: 'escaped', was: 'captive' });
    expect(lines).toEqual(['Varo Kett got away: the escape was never answered. They are gone for good.']);
    expect(ev.filter(e => e.t === 'leave').map(e => (e as { text: string }).text)).toEqual(['Varo Kett escaped and is gone for good.']);
  });
});

describe('D-1103 point 1089: at most one escape in 36 weeks', () => {
  it('the escape cannot be drawn within P.threats.escapeGap weeks of the last one', () => {
    const s = newGame({ seed: 4 }), d = EVENT_BY_ID[ESCAPE]!;
    s.roster.pens = [{ ...s.roster.mercs[2]!, id: 'c9', captive: true } as Merc];
    expect(P.threats.escapeGap).toBe(36);
s.week = 50; s.events.escapeLast = 20;
    expect(fit(s, d)).toBe(0);        // 30 weeks since
    s.week = 56; expect(fit(s, d)).toBe(1); // 36 weeks since
  });
});

describe('D-1103 point 1080: an escaping captive is locked', () => {
  it('while its escape card is up: no choice names it, a command naming it is refused, and its lessons are dropped', () => {
    const s = newGame({ seed: 4 });
    const c = { ...s.roster.mercs[2]!, id: 'c9', name: 'Varo Kett', captive: true } as Merc;
    s.roster.mercs = s.roster.mercs.slice(0, 2);
    s.roster.pens = [c];
    s.phase = 'plan'; s.screen = { name: 'pens', from: 'base' };
    s.base.buildings['Training Pit'] = makeBuilding('Training Pit'); s.base.buildings['Captive Market'] = makeBuilding('Captive Market');
    const t = s.roster.mercs[0]!; t.skills.Intimidation = { star: 3, level: 5, xp: 0 };
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== t.id);
    s.base.buildings['Training Pit']!.jobs[0]!.workers = [t.id];
    const named = (x: GameState) => choices(x).filter(ch => JSON.stringify(ch.cmd).includes('"c9"'));
    expect(named(s).length).toBeGreaterThan(0); // before: it can be sold, trained, given to a request
    s.week = 20; s.quest.board = makeBoard(s, null);
    s.events.active = [{ id: ESCAPE, week: 20 }];
    s.events.log = [{ id: ESCAPE, week: 20, paper: 20, poster: 'director', class: 'headline', star: 3, title: EVENT_BY_ID[ESCAPE]!.title, line: '', good: false, start: true }];
    threatStart(s, []);
    expect(s.quest.board.some(q => q.threat?.unit === 'c9')).toBe(true);
    expect(named(s)).toEqual([]);
    const sale = sellables(s).find(x => x.id === 'c9');
    if (sale) expect(step(s, { t: 'sell', kind: sale.kind, id: 'c9' } as never).events.some(e => e.t === 'error')).toBe(true);
  });
});

describe('D-1127 merc moments (point 492)', () => {
  it('solo moments: about 1 in 3 weeks, a merc never again within 6 weeks, ±3 Morale moodlets', () => {
    const s = newGame({ seed: 6 });
    s.relations!.week = [];
    const got: [number, string, string][] = [];
    for (let w = 1; w <= 120; w++) {
      s.week = w; s.events.active = []; s.relations!.week = [];
      eventsWeek(s, [], []);
      for (const e of posts(s, /^solo\./).filter(x => x.week === w)) got.push([w, e.id, e.people![0]!]);
    }
    expect(got.length).toBe(SOLO_N); // about 120 / 3
    const last = new Map<string, number>();
    for (const [w, , who] of got) { if (last.has(who)) expect(w - last.get(who)!, `${who} week ${w}`).toBeGreaterThanOrEqual(P.moments.soloGapWeeks); last.set(who, w); }
    expect(got.slice(0, 4)).toEqual(SOLO_FIRST);
    expect(posts(s, /^solo\./)[0]!.class).toBe('news');
    for (const k of ['letter', 'badNews', 'homesick', 'newsHome']) expect(Math.abs(P.moodlets.kinds[k]!.points)).toBe(3);
  });

  it('the moment of the week: one interaction a week, a tied pair preferred, a 1★ notice and a memory; the template with the AI off, the AI\'s line landing on both', () => {
    const s = newGame({ seed: 5 });
    const [a, b, c] = s.roster.mercs.map(m => m.id) as [string, string, string];
    s.relations!.pairs[a < c ? `${a}|${c}` : `${c}|${a}`] = { a: a < c ? a : c, b: a < c ? c : a, ops: [], status: 1 }; // friends
    s.relations!.week = [{ week: 1, a, b, good: false, where: 'base' }, { week: 1, a, b: c, good: true, where: 'building', at: 'Farm' }];
    eventsWeek(s, [], []);
    const e = posts(s, /^moment$/)[0]!;
    expect([e.class, e.star, e.title, e.people, e.paper]).toEqual(['notice', 1, 'Moment of the week', [a, c], 2]);
    expect(e.line).toBe(MOMENT_LINE);
    const mem = s.chronicle!.find(x => x.kind === 'moment')!;
    expect([mem.line, mem.people.map(p => p.id)]).toEqual([MOMENT_LINE, [a, c]]);
    const req = aiRequests(s).find(r => r.kind === 'moment')!;
    expect(req).toMatchObject({ id: 'moment:1', ref: '1', week: 2, good: true, place: 'at the fort', fallback: { line: MOMENT_LINE } }); // D-1103 point 1297: the writer picks the place
    expect((req as { places?: string[] }).places).toEqual([...Object.keys(s.base.buildings), 'outdoors']);
    expect(e.room).toBe(s.base.buildings.Farm ? 'Farm' : 'outdoors'); // the template's place, with the AI off
    // the AI's line lands on the paper item and the memory; the next paper shows it
    const t = step(s, { t: 'aiText', id: 'moment:1', out: { where: 'outdoors', line: 'Hugh showed Ines how to plant beans in straight rows at the Farm.' } }).state;
    expect(t.events.log!.find(x => x.id === 'moment')!.room).toBe('outdoors');
    expect([t.events.log!.find(x => x.id === 'moment')!.line, t.chronicle!.find(x => x.kind === 'moment')!.line]).toEqual(['Hugh showed Ines how to plant beans in straight rows at the Farm.', 'Hugh showed Ines how to plant beans in straight rows at the Farm.']);
    t.week = 2;
    expect(paperLines(t).slice(paperLines(t).indexOf(paperLines(t).find(l => l.startsWith('MOMENT OF THE WEEK'))!), -2)).toEqual(MOMENT_PAPER);
  });
});

describe('D-1155 the moment of the week says what it changed (D-1103 point 639)', () => {
  /** A week-1 moment between the first two mercs (`ops` their opinion moodlets, the moment's own last), read on the week-2 paper. */
  function moment(good: boolean, ops: [number, number][], tip?: string) {
    const s = newGame({ seed: 5 });
    const [x, y] = s.roster.mercs.map(m => m.id) as [string, string], [a, b] = x < y ? [x, y] : [y, x];
    s.relations!.pairs[`${a}|${b}`] = { a, b, ops, status: 0 };
    s.relations!.week = [{ week: 1, a, b, good, where: 'building', at: 'Farm' }];
    if (tip) postRelationshipNotice(s, tip, [a, b]);
    eventsWeek(s, [], []);
    s.week = 2;
    const ma = s.roster.mercs.find(m => m.id === a)!, mb = s.roster.mercs.find(m => m.id === b)!;
    return { s, v: paperView(s).moment!, op: Math.round(opinion(s, ma, mb)) };
  }
  it('the shown change is the interaction\'s recorded opinion moodlet, the opinion now the unit card\'s; a tie it tipped is named', () => {
    const up = moment(true, [[1, P.relations.size]], 'friend');
    expect(up.v.change).toMatchObject({ points: P.relations.size, now: up.op, tie: { text: 'became friends', good: true } });
    expect(up.v.change!.text).toBe(`Opinion of each other: ▲ +6 (now ${up.op > 0 ? '+' : ''}${up.op}); they became friends.`);
    expect(paperLines(up.s)).toContain(`  ${up.v.change!.text}`);
    const down = moment(false, [[1, -P.relations.size]], 'rival');
    expect(down.v.change).toMatchObject({ points: -P.relations.size, now: down.op, tie: { text: 'became rivals', good: false } });
    expect(down.v.change!.text).toMatch(/^Opinion of each other: ▼ -6 \(now -?\d+\); they became rivals\.$/);
    // no tie tipped: the change alone; a pair held at +100 by older moodlets: no change
    expect(moment(true, [[1, P.relations.size]]).v.change!.tie).toBe(null);
    const top = moment(true, Array.from({ length: 30 }, () => [1, P.relations.size] as [number, number]));
    expect([top.v.change!.points, top.v.change!.now, top.v.change!.text]).toEqual([0, 100, 'Opinion of each other: no change (now +100).']);
    // the interaction's moodlet gone (or the record): no line
    expect(moment(true, []).v.change).toBe(null);
  });
});

describe('D-1127 relationships (point 491)', () => {
  it('the wedding is forecast by the engagement: on the paper\'s Coming up and the calendar', () => {
    const s = newGame({ seed: 5 });
    const [a, b] = s.roster.mercs.map(m => m.id) as [string, string];
    s.relations!.pairs[`${a}|${b}`] = { a, b, ops: [], status: 2, romance: 'engaged', wedding: 5 };
    expect(paperView(s).coming.filter(c => c.title.startsWith('The wedding')).map(c => [c.week, c.bad])).toEqual([[5, false]]);
  });
});

describe('D-1127 company mood (point 494)', () => {
  it('the mood events give their moodlets as the week resolves: everyone ±3 for a week, a race +5 or a gender −5 for two', () => {
    const s = newGame({ seed: 8 });
    s.relations!.week = [];
    s.week = 30;
    s.events.active = [{ id: 'mood.grey', week: 30 }, { id: 'mood.holy', week: 30, who: raceOf(s.roster.mercs[0]!) }, { id: 'mood.hum', week: 30, who: genderOf(s.roster.mercs[1]!) }];
    eventsWeek(s, [], []);
    for (const m of s.roster.mercs) {
      expect(m.moodlets?.find(x => x.kind === 'grey')).toEqual({ kind: 'grey', points: -3, week: 30, weeks: 1 });
      expect(kinds(m).includes('holyDay')).toBe(raceOf(m) === raceOf(s.roster.mercs[0]!));
      expect(kinds(m).includes('hum')).toBe(genderOf(m) === genderOf(s.roster.mercs[1]!));
    }
    expect(P.moodlets.kinds.holyDay).toMatchObject({ points: 5, weeks: 2 });
    expect(P.moodlets.kinds.hum).toMatchObject({ points: -5, weeks: 2 });
  });
  it('the director\'s mood roll: about one every 5 weeks, good and bad evenly, the bad rumoured a week ahead, seasons kept', () => {
    let good = 0, bad = 0, weeks = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const s = newGame({ seed });
      for (let w = 2; w <= 150; w++) {
        s.history.push({ week: w - 1 } as never);
        s.week = w; drawEvents(s, []); weeks++;
        for (const a of s.events.active) {
          const d = EVENT_BY_ID[a.id]!;
          if (!d.mood) continue;
          if (d.good) good++; else { bad++; expect(posts(s, /^rumour$/).some(r => r.about?.event === d.id && r.about.week === w && r.week === w - 1), `${seed} ${w} ${d.id}`).toBe(true); }
          if (d.mood.season === 'spring') expect(paperView(s).date).toContain('Spring');
          if (d.mood.season === 'notWinter') expect(paperView(s).date).not.toContain('Winter');
        }
      }
    }
    expect([weeks, good, bad]).toEqual(MOOD_COUNTS);
  });
});

describe('D-1127 the company and the factions\' standing (points 488, 490, 493)', () => {
  it('a year with the company: a 2★ notice per merc per year of service', () => {
    const s = newGame({ seed: 2 });
    s.week = 1 + P.calendar.yearWeeks;
    drawEvents(s, []);
    expect(posts(s, /^co\.year$/).map(e => [e.class, e.star, e.title, e.start])).toEqual(s.roster.mercs.map(m => ['notice', 2, `${m.name}: a year with the company.`, true]));
    s.week += 1; drawEvents(s, []);
    expect(posts(s, /^co\.year$/).filter(e => e.week === s.week)).toHaveLength(0);
  });
  it('the standing notices: a new highest step, out of favour under 10, in debt at −10, debt settled above it; a regained step is silent', () => {
    const s = newGame({ seed: 3 });
    s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
    const k = favourKey('woods'), at = (fav: number): string[] => { s.stock[k] = fav; const n = (s.events.log ?? []).length; standingWeek(s, []); return (s.events.log ?? []).slice(n).map(e => `${e.class} ${e.star} ${e.title}`); };
    expect(at(0)).toEqual([]);
    expect(at(22)).toEqual(['notice 1 New standing with Elven Woods']);
    expect(at(12)).toEqual([]);           // a step lost: silent
    expect(at(25)).toEqual([]);           // and regained: silent
    expect(at(8)).toEqual(['notice 1 Out of favour with Elven Woods']);
    expect(at(-10)).toEqual(['headline 3 In debt to Elven Woods']);
    expect(at(-4)).toEqual(['news 2 Debt settled with Elven Woods']);
    expect(at(45)).toEqual(['notice 1 New standing with Elven Woods']);
    expect((s.events.log ?? []).find(e => e.id === 'faction.standing')!.line).toBe(STANDING_LINE);
    expect(FACTIONS.filter(f => f.id !== 'woods').every(f => !(s.events.log ?? []).some(e => e.faction === f.id))).toBe(true);
  });
  it('the company\'s notices: a hire, a skill\'s new star and an escape post notices (the unit\'s or the skill\'s star) for the next paper', () => {
    const s = newGame({ seed: 7 }), input = clone(s), m = s.roster.mercs[0]!, sk = Object.keys(m.skills)[0] as keyof typeof m.skills;
    m.skills[sk]!.star += 0.5;
    chronicleStep(input, s, [{ t: 'hire', unit: s.roster.mercs[1]!.id, text: '' }]);
    expect(posts(s, /^co\./).map(e => `${e.id} ${e.class} ${e.star} p${e.paper}: ${e.title}`)).toEqual(COMPANY_NOTICES);
    expect(paperView({ ...s, week: 2 }).company).toEqual(COMPANY_PAPER);
  });
});

describe('D-1127 text-playable: the threat card on the board and the paper', () => {
  it('the board shows the threat line; the paper its headline and deadline', () => {
    const s = raidReady(3, 12); threatStart(s, []);
    s.phase = 'plan'; s.screen = { name: 'board' };
    const board = renderScreen(s, []);
    expect(board).toContain(RAID_LINE);
    // D-1147 (point 618): the paper opens with the coming 12 weeks, this week's headline on it and the deadline on its due week
    expect(paperLines(s)[1]).toBe("NEXT 12 WEEKS: W12 (Spring) now: The Hayloft ★★★ · W13 · W14 · W15 (Summer) Deadline: Bandits at the gates ★★★ · W16 · W17 · W18 (Autumn) · W19 · W20 · W21 (Winter) Winter Comes ★★ · W22 · W23");
    expect(paperLines(s).slice(2).filter(l => /The Hayloft|Deadline/.test(l))).toEqual(RAID_PAPER);
  });
});

// ------------------------------------------------------------ the golden values (fixed seeds)
const RAID_NEXT = 28; // week 12 + int(15, 21) on the threats' stream (D-1103 point 1257; was 23 at point 515's int(10, 14))
const RAID_LINE = 'THREAT RAID: due in 3 weeks, one try; if left by Y2 Summer 1 (week 15) or lost: the raiders take 29 gold (1.4x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks; up to −40 if the company holds less than that, the less it holds the more)';
// D-1153 (D-1103 point 638): 2x the card's pay, 17 (its budget 18 x the quest's own roll 0.958, D-1103 point 628); was 40, 17 x 2.33 rolled in 2-3x
const RAIDED_TAKE = 29; // D-1103 point 2109: 1.4x the pay of 21 (2x was 42; D-1169's x1.22 multipliers raised it from 34)
const RAIDED_LINE = 'The Bandits Came: Bandits came over the wall at night, broke open the strongroom and rode off with a fat share of our gold. Nobody met them ("Bandits at the gates"). They took 29 gold. Everyone is Raided (−10 Morale points, fading over 8 weeks).';
const DEBT_COUNTS = [360, 24, 7]; // D-1103 point 1588: 7 with the weird mod at 30% (was 10 at half). 24 cards in 360 weeks (26 before point 1257's raid clock moved the shared stream's rolls) (1 in 15 of the weeks with none up: D-1129, R113; was 24 at 1 in 18), 10 with the weird mod (11 before D-1103 points 972/977 re-derived the goods' values, which moved the board's rolls; 13 before D-1185's board drew no Resist star)
const SOLO_N = 37;
const SOLO_FIRST: [number, string, string][] = [[2, 'solo.comrade', 'm3'], [3, 'solo.comrade', 'm1'], [7, 'solo.comrade', 'm2'], [8, 'solo.comrade', 'm3']];
const MOMENT_LINE = 'Bion and Nijika worked well together at the Farm.'; // D-1212: the RNG stream moved (two fewer body axes): the third starter (was Nymphidia); D-1186: the engine's names (was Hugh and Isabel); D-1179 before it
const MOMENT_PAPER: string[] = ['MOMENT OF THE WEEK (Bion Albucius and Nijika Fueki, outdoors at the fort)', '  Hugh showed Ines how to plant beans in straight rows at the Farm.', ''];
const MOOD_COUNTS = [596, 51, 50]; // 101 in the 564 weeks from week 10: 0.18 a week, the one roll's mood side (D-1153, D-1103 point 635: one random roll a week from week 10; was 64 / 50 on D-1127's own mood roll from week 6)
const STANDING_LINE = 'Elven Woods favour reached 20: their free lane: a 2–3½★ unit of their people every 12 weeks, or a blueprint.';
const RAID_PAPER: string[] = [
  // D-1103 point 887: a raid is fought at home, in the hold (was "Raiders' camp at the mill town", a LOCATION on the map); D-1103 point 1594: its headline is one of its raiders' raid events (was "Raiders Sighted: Bandits are coming to raid the fort, to be fought in the hold.")
  `  [BAD] The Hayloft ★★★: Bandit women set the hayloft at Miller's Rise alight for sport and raced each other out through the flames. The glow could be seen for miles. Their attack is on the board ("Bandits at the gates"), if left by Y2 Summer 1 (week 15) or lost: the raiders take 29 gold (1.4x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks; up to −40 if the company holds less than that, the less it holds the more).`,
  `  Y2 Summer 1 (in 3 weeks): Deadline: Bandits at the gates: if left or lost: the raiders take 29 gold (1.4x its pay) and everyone is "Raided" (−10 Morale points, fading over 8 weeks; up to −40 if the company holds less than that, the less it holds the more)`,
];
const COMPANY_NOTICES: string[] = [
  "co.skill_star notice 1.5 p2: Garlak Flintshank's Nature reached 1½★.",
  'co.joined notice 3 p2: Tibbi Pongee joined the company: a 3★ recruit.', // D-1237: the RNG stream moved (newMerc deals no wanted Type; was 2½★); D-1179 before it (was Xiu Li, 2★)
];
const COMPANY_PAPER: string[] = ["★½ Garlak Flintshank's Nature reached 1½★.", '★★★ Tibbi Pongee joined the company: a 3★ recruit.']; // D-1237: was 2½★; D-1179: was Xiu Li, 2★
