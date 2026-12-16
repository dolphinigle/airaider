// D-1103 point 1636: the AI gets an event's whole fact, no event hangs a faction it does not name, and a role only a free merc can play never goes to a thrall.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { newMerc } from '../src/engine/roster';
import { LIST_BY_ID, LIST_EVENTS, ListCtx, fitWhy, type ListEvent } from '../src/engine/events/list/when';
import { factLine, newsLine, plainWords } from '../src/engine/events/list/fire';

describe('event texts make sense', () => {
  it('a pair event binds no faction; its realms are its own people\'s', () => {
    const s = newGame({ seed: 4 }), [a, b] = s.roster.mercs;
    for (const id of ['PR-286', 'PR-059', 'PR-005']) {
      const e = LIST_BY_ID[id]!, open: ListEvent = { ...e, when: [], cast: { A: 'x', B: 'y' } };
      expect(fitWhy(s, open).binding?.faction, id).toBeUndefined();
      for (let w = 1; w < 12; w++) { s.week = w; expect(newsLine(s, e, { A: a!.id, B: b!.id }), id).not.toMatch(/\{|a far realm|\b(of|from) (Northern|Western|Eastern|Southern|Wolfkin|Catfolk)/); }
    }
  });
  it('the fact names the cast, says what the event brings and uses no game terms', () => {
    const s = newGame({ seed: 4 }), b = { A: s.roster.mercs[0]!.id, B: s.roster.mercs[1]!.id };
    expect(factLine(s, LIST_BY_ID['UK-093']!, b)).toMatch(new RegExp(`${s.roster.mercs[0]!.name}.*held captive`));
    expect(factLine(s, LIST_BY_ID['UK-113']!, b)).toContain('gained a relic');
    expect(LIST_EVENTS.map(e => plainWords(e.ai)).filter(x => /\b(Morale|Terror|XP|Inventory)\b/.test(x))).toEqual([]);
  });
  it('a free role is never a thrall', () => {
    const s = newGame({ seed: 4 }), t = newMerc(s, { captive: true });
    Object.assign(t, { captive: false, thrall: true });
    s.roster.thralls.push(t); s.roster.mercs = [];
    const e = LIST_BY_ID['UN-311']!, any = { ...e, when: e.when.filter(w => w.k === 'unit').map(w => ({ ...w, has: [] })) } as unknown as ListEvent;
    expect(e.free).toBe('A');
    expect(fitWhy(s, any, new ListCtx(s)).binding).toBeNull();
    expect(fitWhy(s, { ...any, free: undefined } as ListEvent, new ListCtx(s)).binding?.A).toBe(t.id);
  });
});
