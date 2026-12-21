// D-1103 points 1240, 1790: each Control building's T3 upgrade (Iron Locks, Leg Irons, Night Patrols) adds 12 weeks between escapes (36 -> 72 with all
// three); the escapes come on the threats' own clock, at most once a gap
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import type { GameState, Merc } from '../src/engine/types';
import { CONTROL_ROOMS, ESCAPE_NODE, makeBuilding, treeOf } from '../src/engine/base';
import { escapeGapNow, threatStart, weekThreat } from '../src/engine/events/threats';
import { BUILDING_NAMES_DATA } from '../src/engine/data/names';

const lock = (s: GameState, name: string): void => {
  const b = (s.base.buildings[name] = makeBuilding(name));
  b.tier = 3; b.nodes.t2 = 1; b.nodes.t3 = 1; b.nodes[ESCAPE_NODE] = 1;
};
/** A company that holds one thrall, past the random events' start, with no raid or debt about. */
const holding = (seed: number): GameState => {
  const s = newGame({ seed });
  s.events.tiersDone = P.events.fromTier;
  s.roster.thralls = [{ ...s.roster.mercs[2]!, id: 't9', name: 'Varo Kett', thrall: true } as Merc];
  s.roster.mercs = s.roster.mercs.slice(0, 2);
  return s;
};
/** The weeks an escape was dealt over `to` weeks, through the week's real threat step (the unit caught each time, the log trimmed as in play). */
const escapes = (s: GameState, to: number): number[] => {
  const out: number[] = [], unit = s.roster.thralls[0]!;
  for (let w = 10; w <= to; w++) {
    s.week = w; s.quest.board = []; s.events.active = []; s.roster.thralls = [unit];
    s.events.log = (s.events.log ?? []).filter(e => w - e.paper < P.events.keepWeeks);
    threatStart(s, []);
    if (s.quest.board.some(q => q.threat?.kind === 'escape')) out.push(w);
  }
  return out;
};

describe('D-1103 point 1790: each Control building keeps escapes 12 weeks further apart', () => {
  it('one T3 upgrade in each, under its own name, with its line', () => {
    expect(Object.keys(P.threats.escapeLocks.at).sort()).toEqual([...CONTROL_ROOMS].sort());
    for (const [b, label] of Object.entries(P.threats.escapeLocks.at)) {
      expect(treeOf(b).find(x => x.id === ESCAPE_NODE)).toMatchObject({ label, kind: 'special', tier: 3, max: 1 });
      expect(BUILDING_NAMES_DATA[b]!.specials![label]).toContain('12 more weeks');
    }
  });
  it('36 weeks with none, 48, 60 and 72 with one, two and three', () => {
    const s = newGame({ seed: 2 }), got = [escapeGapNow(s)];
    for (const b of CONTROL_ROOMS) { lock(s, b); got.push(escapeGapNow(s)); }
    expect(got).toEqual([36, 48, 60, 72]);
  });
  it('escapes come, never closer than the gap, with none and with all three', () => {
    for (const all of [false, true]) {
      let n = 0;
      for (let seed = 1; seed <= 4; seed++) {
        const s = holding(seed);
        if (all) for (const b of CONTROL_ROOMS) lock(s, b);
        const at = escapes(s, 400), gap = all ? 72 : 36;
        n += at.length;
        for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!, `seed ${seed}`).toBeGreaterThanOrEqual(gap);
      }
      expect(n).toBeGreaterThan(4);
    }
  });
  it('an escape takes the week\'s event, is told once with its card, and none comes with nobody held or before the random events start', () => {
    const s = holding(1), w = escapes(s, 400)[0]!, t = holding(1);
    t.week = w; t.quest.board = [];
    expect(weekThreat(t)).toEqual({ kind: 'escape' });
    threatStart(t, []);
    const posts = t.events.log!.filter(e => e.id === 'threat.escape');
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ paper: w, start: true, deals: [t.quest.board[0]!.id] });
    expect(posts[0]!.gave).toContain('Varo Kett broke out');
    const none = holding(1); none.roster.thralls = []; none.week = w;
    expect(weekThreat(none)).toBeNull();
    const early = holding(1); early.events.tiersDone = P.events.fromTier - 1; early.week = w;
    expect(weekThreat(early)).toBeNull();
  });
});
