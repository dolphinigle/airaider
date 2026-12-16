// D-1103 point 1624 (the designer: "the tickets from events seems to be missing this? if so fix it"): an event's Unknown says it came from the
// event, and its unit's writer reads that event, never "met at the Inn" or "bought at the Market".
import { expect, it } from 'vitest';
import { newGame } from '../src/engine/index';
import { fireList } from '../src/engine/events/list/fire';
import { LIST_BY_ID, LIST_EVENTS } from '../src/engine/events/list/when';
import { postEvent } from '../src/engine/events/post';
import { dealNow } from '../src/engine/events/director';
import { EVENT_BY_ID } from '../src/engine/events/data';

const found = (s: ReturnType<typeof newGame>, id: string): string => {
  const r = s.ai.requests.find(x => x.kind === 'recruit' && x.ref === s.roster.hidden![id]!.id);
  return (r as { met?: string }).met ?? '';
};
it('a list event\'s recruit and captive carry the event they came with', () => {
  for (const id of ['GU-004', LIST_EVENTS.find(e => e.give.some(g => g.row === 20 && g.ticket === 'recruit') && e.cast === 'all')!.id]) {
    const s = newGame({ seed: 5 }), n = s.roster.tickets.length;
    const p = fireList(s, LIST_BY_ID[id]!, {}, []), t = s.roster.tickets[n]!;
    expect(t.from).toBe('event');
    expect(t.where).toBe(p.title);
    expect(found(s, t.id)).toContain(`this event: "${p.title}"`);
    expect(found(s, t.id)).not.toMatch(/met at the Inn|bought at the Market/);
  }
});
it('a milestone\'s and the director\'s Unknowns too', () => {
  const s = newGame({ seed: 5 }), d = EVENT_BY_ID['key.inn']!, n = s.roster.tickets.length;
  dealNow(s, d, [], { t: 'The First Guest', l: 'Two strangers shared a bench.' });
  const t = s.roster.tickets[n]!;
  expect([t.from, t.where, s.roster.hidden![t.id]!.origin!.story]).toEqual(['event', 'The First Guest', 'Two strangers shared a bench.']);
  expect(found(s, t.id)).toContain('Two strangers shared a bench');
});

it('D-1103 point 1629: a merc or thrall in an event is usually the one who comments on it', () => {
  let own = 0, n = 0;
  const s = newGame({ seed: 5 });
  for (let i = 1; i <= 600; i++) {
    const m = s.roster.mercs[i % 3]!, p = postEvent(s, { id: `ev-${i}`, poster: 'director', class: 'headline', star: 1, title: 'T', line: 'L.', good: true, start: true, people: [m.id] }, []);
    n++;
    if (p.comment!.unit === m.id) own++;
  }
  expect(own / n).toBeGreaterThan(0.75); // three in four, and a third of the rest
});
