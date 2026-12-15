// D-1103 point 1573 (the designer: "for events, you need to also say the requirements, if any, of that. e.g., "smart merc in library"
// etc. its fun for player to know what tirggers it."): a list event's trigger phrases (data/pools/event-why.json, E-0516 why.py), the cast
// and realms filled (events/list/fire.ts whyLine), ride on its post and show under its line on the paper (both UIs).
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { LIST_BY_ID, LIST_EVENTS, ListCtx, fits } from '../src/engine/events/list/when';
import { fireList, whyLine } from '../src/engine/events/list/fire';
import { paperLines, paperView } from '../src/engine/events/paper';
import WHY from '../src/engine/data/pools/event-why.json';
import type { GameState } from '../src/engine/types';

const pool = WHY as Record<string, string[]>;

describe('D-1103 point 1573: an event says what made it fire', () => {
  it('every list event has one to three trigger phrases', () => {
    expect(Object.keys(pool).sort()).toEqual(Object.keys(LIST_BY_ID).sort());
    for (const xs of Object.values(pool)) { expect(xs.length).toBeGreaterThanOrEqual(1); expect(xs.length).toBeLessThanOrEqual(3); }
  });
  it('fills the cast and the realms in player words', () => {
    const s = newGame({ seed: 5 }), [a, b] = s.roster.mercs;
    const ab = { A: a!.id, B: b!.id, faction: 'jarldom', other: 'empire' };
    expect(whyLine(s, { id: 'PR-164' }, ab)).toBe(`kin: siblings · ${a!.name} is Clever`);
    expect(whyLine(s, { id: 'PR-065' }, ab)).toBe(`relation: Rivals · ${a!.name} works at the Work Yard`);
    expect(whyLine(s, { id: 'MT-173' }, ab)).toContain(`${a!.name}'s Smithing at its cap`);
    expect(whyLine(s, { id: 'FA-013' }, ab)).toMatch(/^Northern Jarldom at War with .+ · a merc of .+’s people$/);
    for (const id of Object.keys(pool)) expect(whyLine(s, { id }, ab)).not.toMatch(/[{}]/);
  });
  it('a fired list event carries it; the paper shows it under the line (the text paper\'s "Why:")', () => {
    const s: GameState = newGame({ seed: 3 }), ctx = new ListCtx(s);
    const hit = LIST_EVENTS.filter(e => !e.key).map(e => ({ e, b: fits(s, e, ctx) })).find(x => x.b && x.b.A)!;
    const post = fireList(s, hit.e, hit.b!, []);
    expect(post.why).toBe(whyLine(s, hit.e, hit.b!));
    expect(post.why).toBeTruthy();
    const v = paperView(s), item = [...v.front, ...v.news].find(x => x.id === post.id)!;
    expect(item.why).toBe(post.why);
    expect(paperLines(s)).toContain(`    Why: ${post.why}`);
  });
});
