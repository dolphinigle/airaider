// D-1103 point 1461 (the designer: "end of week should pick a random base worker and give it a tiny story with tiny effect (eg a random
// +1 or -1 morale) (eg x baked some delicious cookies this week)" / "(it should be ai written and written in the same prompt that have
// dialogues)"): one merc who worked a base Job gets the week's story and ±1 Morale next week. Point 1889: the stock line, no AI.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { resolveWeek } from '../src/engine/week';
import { moodletRows } from '../src/engine/relations/moodlets';
import { reportPrompt } from '../src/ai/prompts/report';
import type { GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';

const week = (seed: number): GameState => {
  const s = newGame({ seed });
  s.base.buildings['Work Yard']!.jobs[0]!.workers.push(...s.roster.mercs.slice(0, 2).map(m => m.id)); // two at a base Job; the third idles
  resolveWeek(s, [], []);
  return s;
};

describe('point 1461: the week\'s tiny story', () => {
  it('a merc who worked a base Job gets it, with its moodlet next week, and both signs come up', () => {
    const signs = new Set<boolean>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const s = week(seed), st = s.report!.story!;
      expect(st, `seed ${seed}`).toBeTruthy();
      expect(s.report!.xp![st.unit]!.did).toBe('work');
      expect(st.building).toBe(s.report!.xp![st.unit]!.at);
      expect(st.text).toContain(st.building);
      const m = s.roster.mercs.find(x => x.id === st.unit)!;
      expect(m.moodlets?.find(x => x.kind === (st.up ? 'storyUp' : 'storyDown'))?.week).toBe(s.report!.week + 1);
      expect(moodletRows(m, s.report!.week + 1).find(r => r.kind.startsWith('story'))?.morale).toBe(st.up ? 1 : -1);
      expect(moodletRows(m, s.report!.week + 2).some(r => r.kind.startsWith('story'))).toBe(false); // one week only
      if (seed === 1) { s.phase = 'report'; s.screen = { name: 'report' }; } if (seed === 1) expect(renderScreen(s, textChoices(s))).toContain(`📖 A story from the ${st.building}: ${st.text}`); // text UI parity
    signs.add(st.up);
    }
    expect([...signs].sort()).toEqual([false, true]);
  });

  it('point 1889 (the designer: "the tiny story i think just remove, just use stock info"): no AI writes it; the report call asks no story', () => {
    const s = week(3), st = s.report!.story!, req = s.ai.requests.find(r => r.kind === 'report');
    expect(st.text).toContain(st.building);
    if (req) expect(reportPrompt(req as never).user).not.toContain('story');
  });
});
