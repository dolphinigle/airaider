// D-1103 point 1443 (the designer: "new buildings built is a \"high priority\" comment on end of week"): a building built this week
// always gets a speaker at the week's end, outside the 2-3 other speakers, even in a week full of bigger news.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { resolveWeek } from '../src/engine/week';
import type { GameState } from '../src/engine/types';

describe('a new building is always commented on', () => {
  it('speaks of it among a level-up and other news', () => {
    for (const seed of [1, 2, 3, 5, 7]) {
      const s = newGame({ seed });
      s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 4;
      s.raised = [{ building: 'Library', built: true }];
      // bigger news first: a merc who left, a captive who escaped, an injury (each ranked above the old 'built', 78)
      const gone = (cause: 'hunger' | 'escaped') => ({ id: `x${cause}`, name: cause === 'hunger' ? 'Odo' : 'Pell', week: s.week, cause, was: cause === 'hunger' ? 'merc' : 'captive', race: 'Human', art: null, star: 2 }) as GameState['roster']['fallen'][number];
      s.roster.fallen.push(gone('hunger'), gone('escaped'));
      s.roster.mercs[1]!.injuries.push({ kind: s.roster.mercs[1]!.injuries[0]?.kind ?? ('cut' as never), star: 1, name: 'Cut', attr: 'str' as never, week: s.week });
      resolveWeek(s, [], []);
      const n = s.report?.notes?.find(x => x.kind === 'built');
      expect(n?.why, `seed ${seed}`).toBe('saw the Library built');
      expect(n?.topic).toBe('base');
    }
  });
});
