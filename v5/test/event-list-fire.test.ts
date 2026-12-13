// D-1103 point 1540 (D-1261; event-design.md "The values", "Settled", "Repeats", "The event's cast picks the version"): the E-0516 list's
// weekly roll (events/list/fire.ts) behind P.events.list: a star by the shares, 60% good, a fitting event fired at the week's start with
// the take matching its cast, its {A}/{B} named, its picture key, no rumour.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { LIST_EVENTS, type ListEvent } from '../src/engine/events/list';
import { dealList, fireList, pickTake } from '../src/engine/events/list/fire';
import { genderOf } from '../src/engine/relations/kin';
import type { GameState, Merc } from '../src/engine/types';

function company(seed: number, week: number): GameState {
  const s = newGame({ seed });
  s.week = week;
  for (const b of ['Farm', 'Kitchen', 'Tavern', 'Market', 'Infirmary']) s.base.buildings[b] ??= makeBuilding(b); // no Inn: its milestone would take the slot
  return s;
}

describe('D-1103 point 1540: the list\'s weekly roll', () => {
  it('is on, and the shares leave 4% of the weeks quiet', () => {
    expect(P.events.list).toBe(true);
    expect(P.events.listShares.reduce((a, b) => a + b, 0)).toBeCloseTo(0.96);
  });

  it('deals an event on most weeks, about 60% good, the stars by their shares', () => {
    const stars = [0, 0, 0, 0, 0, 0];
    let good = 0, n = 0;
    for (let w = 10; w < 210; w++) {
      const s = company(7, w), d = dealList(s);
      if (!d) { stars[0]!++; continue; }
      n++; stars[d.e.star]!++; if (d.e.good) good++;
      expect(d.e.key).toBeUndefined(); // the guaranteed ones are the milestones'
    }
    expect(n).toBeGreaterThan(170);
    expect(good / n).toBeGreaterThan(0.45);
    expect(good / n).toBeLessThan(0.75);
    expect(stars[1]!).toBeGreaterThan(stars[3]!);
    expect(stars[1]! + stars[2]!).toBeGreaterThan(110);
  });

  it('fires at the week\'s start from week 10: one headline with its picture key, its cast named, no rumour', () => {
    let fired = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = company(seed, 11);
      resolveWeek(s, [], []);
      s.phase = 'report';
      startNextWeek(s, []);
      const now = (s.events.log ?? []).filter(p => p.week === s.week && p.pic);
      expect(now.length).toBeLessThanOrEqual(1);
      expect((s.events.log ?? []).some(p => p.id === 'rumour')).toBe(false);
      expect(s.events.ahead ?? []).toEqual([]);
      for (const p of now) {
        fired++;
        expect(p.class).toBe('headline');
        expect(p.pic).toMatch(/^[A-Z]{2}-\d{3}-t[1-4]$/);
        expect(`${p.title} ${p.line}`).not.toMatch(/\{[AB]\}/);
        for (const id of p.people ?? []) expect(p.line.includes(s.roster.mercs.find(m => m.id === id)?.name ?? '') || !p.line.includes('{')).toBe(true);
      }
    }
    expect(fired).toBeGreaterThan(8);
  });

  it('none before week 10', () => {
    const s = company(3, 5);
    resolveWeek(s, [], []);
    s.phase = 'report';
    startNextWeek(s, []);
    expect((s.events.log ?? []).filter(p => p.pic)).toEqual([]);
  });

  it('the take matches the cast: a woman A gets a take whose A is a woman, a man a man\'s', () => {
    const s = company(4, 20), [a] = s.roster.mercs as [Merc];
    const e = LIST_EVENTS.find(x => x.takes.some(t => t.A === 'm') && x.takes.some(t => t.A === 'f') && x.cast !== 'all' && !x.cast.B) as ListEvent;
    const k = pickTake(s, e, { A: a.id });
    expect(e.takes[k]!.A).toBe(genderOf(a) === 'woman' ? 'f' : 'm');
  });

  it('an event fired is not dealt again within its repeat weeks', () => {
    const s = company(9, 30);
    const d = dealList(s)!;
    fireList(s, d.e, d.b, []);
    expect(s.events.listPast?.some(p => p.id === d.e.id)).toBe(true);
    for (let w = 31; w < 31 + P.events.listRepeat.low; w++) { s.week = w; expect(dealList(s)?.e.id).not.toBe(d.e.id); }
  });
});
