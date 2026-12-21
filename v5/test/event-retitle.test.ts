// D-1103 point 1550 (events.md "The rulings"; the designer, point 1484: "just rmb AI will re-title and re-flavor the events as
// apporpriate"): next week's list event's AI title and line land on its post; with no reply the take's own words stand. Point 1889: its own
// call, with its headline's comment.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { promptFor } from '../src/ai';
import { listEventAsk } from '../src/engine/text/ai';
import { FACTION } from '../src/engine/data/factions';
import { LIST_BY_ID } from '../src/engine/events/list/when';
import { newsLine } from '../src/engine/events/list/fire';
import NEWS from '../src/engine/data/pools/event-news.json';
import type { EventReq, GameState, ReportReq } from '../src/engine/types';

function atReport(seed: number): { s: GameState; r: EventReq } {
  let s = newGame({ seed });
  for (let i = 0; i < 40000; i++) {
    s = step(s, autoPick(s, choices(s))!.cmd).state;
    const r = s.ai.requests.find((x): x is EventReq => x.kind === 'event');
    if (s.phase === 'report' && r) return { s, r };
  }
  throw new Error('no report with a list event');
}

describe('D-1103 point 1550: the list event re-titled, on its own call (point 1889)', () => {
  it('asks with the event\'s news (point 1564: never a take\'s picture line) and the cast; the reply lands on the post', () => {
    let { s, r } = atReport(3);
    const ev = r.event, post = () => [...(s.events.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === ev.id && x.week === ev.week)!;
    expect(post().title).toBe(ev.title);
    const user = promptFor(r).user;
    expect(user).toContain(`news for ${r.company ? `${r.company}, a mercenary company` : 'a mercenary company'}: ${ev.about}`);
    expect(user).not.toMatch(/picture|scene/);
    expect(LIST_BY_ID[ev.id]!.texts.map(x => x.l)).not.toContain(ev.line);
    expect(user).toMatch(/eventTitle: .*\neventLine: /);
    const out: Record<string, unknown> = { eventTitle: 'A Fresh Title', eventLine: 'Something new happened by the fire that night, and everyone there remembered it for a long while after.' };
    if (r.comment) out.comment = { text: 'Fine by me.', face: 'happy' };
    s = step(s, { t: 'aiText', id: r.id, out }).state;
    expect(post().title).toBe('A Fresh Title');
    expect(post().line).toMatch(/^Something new happened/);
    if (r.comment) expect(post().comment).toMatchObject({ unit: r.comment.unit, line: 'Fine by me.', face: 'happy' });
  });
  it('point 1889: the headline\'s comment is asked on the event\'s call, never on the report\'s', () => {
    const { s, r } = atReport(3), rep = s.ai.requests.find((x): x is ReportReq => x.kind === 'report');
    const post = [...(s.events.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === r.event.id && x.week === r.event.week)!;
    expect(!!r.comment).toBe(!!post.comment);
    if (r.comment) expect(promptFor(r).user).toMatch(/comment: what .* says about that news/);
    expect(rep?.speakers.some(x => x.paper?.id === r.event.id && x.paper.week === r.event.week) ?? false).toBe(false);
  });
  it('point 1575: a thrall or captive in the cast gets a line on what that means; a merc-only cast none', () => {
    const { r } = atReport(3), base = r.event;
    const ask = (cast: string) => promptFor({ ...r, event: { ...base, cast } }).user;
    expect(ask('Ana, a thrall woman')).toMatch(/A thrall is owned by the company.*Tell what they did as something they could do in that place\./);
    expect(ask('Bo, a captive man')).toMatch(/A captive is locked in the pens/);
    expect(ask('Cy, a man')).not.toMatch(/A thrall is owned|A captive is locked/);
  });
  it('a line with a number is refused: the take\'s words stand', () => {
    let { s, r } = atReport(3);
    const ev = r.event;
    s = step(s, { t: 'aiText', id: r.id, out: { eventTitle: 'Two Titles', eventLine: 'They found 3 coins by the well and kept them all for the long winter that came after.' } }).state;
    const p = [...(s.events.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === ev.id && x.week === ev.week)!;
    expect(p.title).toBe('Two Titles');
    expect(p.line).toBe(ev.line);
  });
  it('point 1553: a faction event gives the AI its faction\'s name and story', () => {
    const { s } = atReport(3);
    const ev = listEventAsk(s)!;
    expect(ev.about).not.toContain('The faction:');
    const p = [...(s.events.log ?? []), ...(s.prep?.posted ?? [])].find(x => x.id === ev.id && x.week === ev.week)!;
    p.faction = 'jarldom';
    const about = listEventAsk(s)!.about;
    expect(about).toContain(`The faction: the Northern Jarldom. ${FACTION.jarldom!.story}`);
  });
  it('point 1564: the news is one of the event\'s written lines, dealt and filled; an unwritten event gives its description', () => {
    const s = newGame({ seed: 5 }), m = s.roster.mercs[0]!, pool = NEWS as Record<string, string[]>;
    const fill = (x: string): string => x.replace(/\{A\}/g, m.name);
    const written = LIST_BY_ID['IT-062']!, line = newsLine(s, written, { A: m.id });
    expect(pool['IT-062']!.map(fill)).toContain(line);
    const two = LIST_BY_ID['PR-258']!, l2 = newsLine(s, two, { A: m.id, B: m.id, faction: 'jarldom', other: 'empire' });
    expect(l2).not.toMatch(/\{/);
    const realms = (x: string): string => x.replace(/\{[AB]\}/g, m.name).replace(/\{faction\}/g, 'the Northern Jarldom').replace(/\{other\}/g, 'the Eastern Empire')
      .replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, p0: string, c: string) => p0 + c.toUpperCase());
    expect(pool['PR-258']!.map(realms)).toContain(l2);
    // every list event has its news now (E-0527); one taken out of the pool falls back to its one-line description
    const bare = LIST_BY_ID['IT-062']!, kept = pool['IT-062']!;
    delete pool['IT-062'];
    try { expect(newsLine(s, bare, { A: m.id })).toBe(fill(bare.ai)); } finally { pool['IT-062'] = kept; }
    expect(Object.keys(pool)).toHaveLength(Object.keys(LIST_BY_ID).length);
  });
});
