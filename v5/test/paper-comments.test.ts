// D-1187 (D-1103 points 764, 765): the paper's headline comments ride on the week report's AI call, asked ahead of the paper (at the End
// week click with nobody away, at the run's end with a squad), landing on the headline's comment; the template stands with the AI off.
// And the paper's view data for the gamified screen (chips, the conditions' staff and stock, the notices as items).
import { describe, expect, it } from 'vitest';
import { P, aiRequests, choices, newGame, paperLines, paperView, prepPending, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { makeBuilding } from '../src/engine/base';
import { drawEvents } from '../src/engine/events';
import { newsWords } from '../src/engine/text/ai';
import { promptFor } from '../src/ai/index';
import type { AiRequest, GameState } from '../src/engine/types';
// D-1103 point 1540: this file tests the old director's roll (rumours, the mood roll, its pacing); the E-0516 list (P.events.list) is off
// for it (each test file runs in its own module scope); the list's roll is test/event-list-fire.test.ts
P.events.list = false;

type ReportReq = Extract<AiRequest, { kind: 'report' }>;
const reportReq = (s: GameState): ReportReq | undefined => aiRequests(s).find((r): r is ReportReq => r.kind === 'report' && r.ref === String(s.week));

/** A game the auto-player has at week 8's report: the first seed whose next paper (week 9) has a headline, its comment asked now. */
let found: GameState | null = null;
function toWinterReport(): GameState {
  for (let seed = 77; !found && seed <= 116; seed++) { // D-1103 point 2874: from the first seed that has one (about 1 in 20 does; was 7)
    let s = newGame({ seed });
    for (let i = 0; i < 4000 && !(s.week === 8 && s.phase === 'report'); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    if (reportReq(s)?.speakers.some(x => x.paper)) found = s;
  }
  expect([found?.week, found?.phase]).toEqual([8, 'report']);
  return found!;
}

describe('D-1187: the paper\'s comments ride on the week report\'s call', () => {
  it('asked ahead: the report request carries the next paper\'s headline, its speaker and the news in words (no number)', () => {
    const s = toWinterReport(), r = reportReq(s)!;
    const paper = r.speakers.filter(x => x.paper);
    const w = paper[0]!, head = s.prep!.posted!.find(e => e.title === w.paper!.title)!;
    expect(w.about).toContain(`news "${head.title}": `); // the prepared week's start (not shown yet)
    expect(head.comment!.unit).toBe(w.unit);
    expect(r.week).toBe(s.week + 1); // it lives through the paper's week
    expect(r.fallback.paper).toContain(head.comment!.line);
    expect(prepPending(s)).toBeGreaterThan(0); // leaving the report waits for it (the paper shows complete)
    expect(promptFor(r).user).toContain(`, who ${w.about}.`);
    expect(promptFor(r).user.replace(/\bn\d+\b/g, '')).not.toMatch(/\d/);
  });

  it('the reply lands on the headline\'s comment (its line and face) and the paper shows it; the report\'s own bubbles skip it', () => {
    let s = toWinterReport();
    const r = reportReq(s)!, k = r.speakers.findIndex(x => x.paper), title = r.speakers[k]!.paper!.title;
    const out = Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, { text: i === k ? 'Snow already. Count the sacks.' : 'A long week, that one.', face: i === k ? 'serious' : 'neutral' }]));
    const waiting = prepPending(s);
    s = step(s, { t: 'aiText', id: r.id, out }).state;
    expect(s.report!.bubbles.map(b => b.line)).toEqual(r.speakers.filter(x => !x.paper).map(() => 'A long week, that one.'));
    expect(prepPending(s)).toBe(waiting - 1); // the prepared quests' calls may still be out
    s = step(s, autoPick(s, choices(s))!.cmd).state; // Next week: the prepared week adopted, its paper opens
    expect(s.week).toBe(9);
    const f = paperView(s).front.find(x => x.title === title)!;
    expect([f.comment!.line, f.comment!.face]).toEqual(['Snow already. Count the sacks.', 'serious']);
    expect(paperLines(s)).toContain(`    ${f.comment!.name}: "Snow already. Count the sacks."`); // the text UI prints the same line
  });

  it('with the AI off the template stands; the request lives through the paper\'s week, then goes', () => {
    let s = toWinterReport();
    const id = reportReq(s)!.id, head = reportReq(s)!.speakers.find(x => x.paper)!.paper!.title, line = s.prep!.posted!.find(e => e.title === head)!.comment!.line;
    s = step(s, autoPick(s, choices(s))!.cmd).state;
    expect(s.week).toBe(9);
    expect(paperView(s).front.find(x => x.title === head)!.comment!.line).toBe(line);
    expect(aiRequests(s).some(r => r.id === id)).toBe(true); // a late reply still lands while the paper is read
    for (let i = 0; i < 4000 && s.week === 9; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    expect(aiRequests(s).some(r => r.id === id)).toBe(false);
  });

  it('the news in words: brackets, counts and dated sentences dropped; engine signs left out', () => {
    expect(newsWords({ title: 'Raided', good: false, line: 'The raiders came unopposed and took 123 gold. Everyone is Raided (−10 Morale points, fading over 8 weeks).' }))
      .toBe('hears the bad news "Raided": The raiders came unopposed and took gold. Everyone is Raided');
    expect(newsWords({ title: 'Raiders Sighted', good: false, line: 'Bandits are gathering to raid the fort. Their camp is on the board ("Camp"), if left by Y4 Spring 2 (week 37) or lost: the raiders take 178 gold.' }))
      .toBe('hears the bad news "Raiders Sighted": Bandits are gathering to raid the fort');
    expect(newsWords({ title: 'Wandering Sellsword', good: true, line: 'A sellsword turns up at the gate.', gave: 'Free recruit: Stranger ★: a newcomer [no leans].' }))
      .toBe('hears the good news "Wandering Sellsword": A sellsword turns up at the gate');
  });
});

describe('D-1187: the paper\'s view data (the gamified screen)', () => {
  /** events.test.ts's fixture: seed 7 at week 9, Shaft Collapse (the Mine staffed by the second merc) and Winter Comes. */
  const paperWeek = (): GameState => {
    const s = newGame({ seed: 7 });
    s.base.buildings.Mine = makeBuilding('Mine');
    s.base.buildings.Mine.jobs[0]!.workers = [s.roster.mercs[1]!.id];
    s.base.output.Mine = 2;
    s.week = 7;
    s.events.drawn = 10;
    s.events.ahead = [{ week: 9, id: 'out.mine.down.strong', target: 'building:Mine', good: false }, { week: 10, id: 'region.north.bad', target: 'region:north', good: false }];
    s.week = 8; drawEvents(s, []);
    s.week = 9; drawEvents(s, []);
    return s;
  };
  it('headlines carry their chips; a condition its effect chips, its staff and stock as data; a coming event its chips', () => {
    const s = paperWeek(), v = paperView(s);
    expect(v.front.map(f => [f.title, f.chips.map(c => c.text).join(' ')])).toEqual([['Shaft Collapse', 'Mine −50% 1 wk']]);
    expect(v.news.find(f => f.id === 'cal.winter')!.chips.map(c => c.text).join(' ')).toBe('Farm food −100% Market food ×2 3 wk'); // D-1187: the winter chips name the gatherers and the Market's price
    const shaft = v.thisWeek.find(c => c.name === 'Shaft Collapse')!;
    expect(shaft.chips.map(c => c.text)).toEqual(['Mine −50%', '1 wk']);
    expect(shaft.staff).toEqual([s.roster.mercs[1]!.id]);
    expect(shaft.stock).toEqual([{ good: 'stone', n: 0 }]);
    expect(v.thisWeek.find(c => c.name === 'Winter')!.chips.map(c => c.text)).toEqual(["Farm food −100%", 'Market food ×2', '3 wk']);
    expect(v.coming.find(c => c.title === 'Blizzard')!.chips!.map(c => c.text)).toEqual(['Quests in the north', 'Foes +25%', 'Rewards +25%', '1 wk']);
    expect(v.notices).toEqual([]);
    expect(v.company).toEqual([]);
  });
});
