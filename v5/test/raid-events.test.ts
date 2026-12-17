// D-1103 point 1594 (the designer: "raiders by the gate should be an event, with its own image. it should have LOTS of variations
// depending on which enemy raids your fort. only neutral enemies with no weakness can raid your fort. i want about 20-30 events for
// this, eg say theres 6 factions eligible, then 5 each"): a raid's raiders are a foe type with no Resist and no Weak; its headline is one
// of their five raid events, with its picture, a news line and what drew it; the raid events never come from the weekly list.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { RAIDERS, RAID_EVENTS, raidHeadline, raidersFor } from '../src/engine/events/raids';
import { LIST_BY_ID } from '../src/engine/events/list/when';
import { threatStart } from '../src/engine/events/threats';
import FOES from '../src/engine/data/foes.json';
import type { GameEvent } from '../src/engine/types';

describe('raid events (D-1103 point 1594)', () => {
  it('the raiders are exactly the foe types with no Resist and no Weak, Unknown aside (dealt a pair each quest)', () => {
    const plain = (FOES as { types: { name: string; resist: string | null; weak: string | null }[] }).types.filter(t => !t.resist && !t.weak).map(t => t.name).filter(n => n !== 'Unknown');
    expect([...RAIDERS]).toEqual(plain);
  });
  it('five raid events a raider type, 25 in all, each with four takes, four news lines and titles; none of them in the weekly list', () => {
    expect(RAID_EVENTS.length).toBe(25);
    for (const r of RAIDERS) expect(RAID_EVENTS.filter(e => e.raiders === r).length).toBe(5);
    for (const e of RAID_EVENTS) {
      expect([e.takes.length, e.news.length, e.texts.length]).toEqual([4, 4, 4]);
      expect(e.takes.map(t => t.only)).toEqual(['m', 'f', 'mixed', 'mixed']);
      expect(LIST_BY_ID[e.id]).toBeUndefined();
    }
  });
  it('the raiders are spread over the five types across weeks', () => {
    const s = newGame({ seed: 3 }), seen = new Set<string>();
    for (let w = 1; w <= 60; w++) { s.week = w; seen.add(raidersFor(s)); }
    expect(seen.size).toBe(5);
  });
  it('a raid card fights its raiders and its headline carries a raid event of theirs: picture, title, news line, the card, a Why line', () => {
    const s = newGame({ seed: 7 });
    s.base.prestige.held = 9999; // the raid clock runs (D-1153)
    const ev: GameEvent[] = [];
    threatStart(s, ev);
    const q = s.quest.board.find(x => x.threat?.kind === 'raid')!;
    expect(q).toBeTruthy();
    expect(RAIDERS).toContain(q.threat!.raiders);
    expect(q.foeType).toBe(q.threat!.raiders);
    const post = [...(s.events.log ?? []), ...(s.prep?.posted ?? [])].find(p => p.id === 'threat.raid')!;
    const h = raidHeadline(s, q.threat!.raiders!), e = RAID_EVENTS.find(x => x.id === h.id)!;
    expect(e.raiders).toBe(q.threat!.raiders);
    expect(post.pic).toBe(h.pic);
    expect(post.title).toBe(h.title);
    const k = +h.pic.slice(-1) - 1; // point 1598: the title, the line and the picture are one take's
    expect([h.title, h.news]).toEqual([e.texts[k]!.t, e.texts[k]!.l]);
    expect(post.line).toBe(h.news); // point 1639: the story alone
    expect(post.gave).toContain(`("${q.title}")`);
    expect(post.why).toMatch(/Prestige/);
  });
});
