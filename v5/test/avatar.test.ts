// D-1103 points 911, 914: the avatar (the founder) and its title. The trait's rules (no wage, never leaves, never dismissed, +2 Morale)
// are tested in food.test.ts; here the title: the scenario's default, the player's edit, the card's greeting and the AI requests.
import { describe, expect, it } from 'vitest';
import { P, aiRequests, newGame } from '../src/engine/index';
import { applyEdit, avatarTitle, isAvatar, newMerc } from '../src/engine/roster';
import { mercCardLine } from '../src/engine/quest/dialogue';
import { recruitRequest } from '../src/engine/text';
import { momentRequest } from '../src/engine/text/ai';
import { promptFor } from '../src/ai/index';
import type { GameEvent } from '../src/engine/types';

describe('D-1103 point 914: the avatar has a title', () => {
  it('the founder starts with the default scenario title; only the avatar takes a title edit', () => {
    const s = newGame({ seed: 4 }), av = s.roster.mercs[0]!, other = s.roster.mercs[1]!, ev: GameEvent[] = [];
    expect(isAvatar(av)).toBe(true);
    expect(av.title).toBe(P.start.avatarTitle);
    expect(avatarTitle(s)).toBe('Captain');
    applyEdit(av, 'title', '  Old Wolf ', ev);
    expect(av.title).toBe('Old Wolf');
    applyEdit(other, 'title', 'Boss', ev);
    expect(other.title).toBeUndefined();
    expect(ev.at(-1)).toMatchObject({ t: 'error' });
  });
  it("the card's stock greeting calls the leader by the title; the avatar's own card has none", () => {
    const s = newGame({ seed: 4 }), av = s.roster.mercs[0]!;
    expect(mercCardLine(s, av)).toBe('');
    for (const m of s.roster.mercs.slice(1)) {
      m.speechExamples = undefined; m.traits = m.traits.filter(t => t.kind !== 'personality'); m.traits.push({ kind: 'personality', name: 'Cruel' }); // Cruel's stock lines say "boss"
      expect(mercCardLine(s, m)).toMatch(/Captain/);
      expect(mercCardLine(s, m)).not.toMatch(/\bboss\b/i);
    }
  });
  it("the recruit call and the moment call tell the model the leader's title", () => {
    const s = newGame({ seed: 4 }), av = s.roster.mercs[0]!, other = s.roster.mercs[1]!;
    s.ai.requests = [];
    const r = newMerc(s, {});
    recruitRequest(s, r, false);
    const rec = aiRequests(s).find(x => x.kind === 'recruit')!;
    expect(rec).toMatchObject({ leader: 'Captain' });
    expect(promptFor(rec).user).toMatch(/Everyone calls the leader Captain/);
    momentRequest(s, { a: av.id, b: other.id, good: true, where: 'base' } as never, 'fallback');
    const mo = aiRequests(s).find(x => x.kind === 'moment')!;
    expect(promptFor(mo).user).toMatch(new RegExp(`${av.name}.*${av.name.split(' ')[0]} leads the company; the others call ${av.name.split(' ')[0]} Captain`));
  });
});
