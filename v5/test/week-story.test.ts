// D-1103 point 1461 (the designer: "end of week should pick a random base worker and give it a tiny story with tiny effect (eg a random
// +1 or -1 morale) (eg x baked some delicious cookies this week)" / "(it should be ai written and written in the same prompt that have
// dialogues)"): one merc who worked a base Job gets the week's story and ±1 Morale next week; the report's AI call writes the story.
import { describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { resolveWeek } from '../src/engine/week';
import { applyAiText, checkReply } from '../src/engine/text/ai';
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

  it('rides on the report call: the prompt asks for it, a reply replaces the stock line', () => {
    const s = week(3), st = s.report!.story!, req = s.ai.requests.find(r => r.kind === 'report')!;
    expect(req.kind === 'report' && req.story?.unit).toBe(st.unit);
    const p = reportPrompt(req as never);
    expect(p.user).toContain('story: a tiny story');
    expect(p.user).toContain(st.up ? 'went well' : 'went a little wrong');
    expect(Object.keys((p.schema as { properties: object }).properties)).toContain('story');
    expect(p.user.split('\n').filter(l => l.startsWith('story:') || l.includes('worked at the')).join(' ')).not.toMatch(/\d/); // no counts for the AI
    const text = 'Ada burned the first loaf but saved the second, and the cook let her keep it.';
    expect(checkReply(req, { story: text }).ok.story).toBe(text);
    applyAiText(s, { t: 'aiText', id: req.id, out: { story: text } }, []);
    expect(s.report!.story).toMatchObject({ unit: st.unit, text, ai: true });
    expect(P.ai.storyChars).toBeGreaterThan(text.length);
  });
});
