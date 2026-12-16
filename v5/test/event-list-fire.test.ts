// D-1103 point 1540 (D-1261; event-design.md "The values", "Settled", "Repeats", "The event's cast picks the version"): the E-0516 list's
// weekly roll (events/list/fire.ts) behind P.events.list: a star by the shares, 60% good, a fitting event fired at the week's start with
// the take matching its cast, its {A}/{B} named, its picture key, no rumour.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { GOODS } from '../src/engine/data';
import { makeBuilding } from '../src/engine/base';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { LIST_EVENTS, type ListEvent } from '../src/engine/events/list';
import { listWeek, makesGift, onCaptives, dealList, fireList, openList, pickTake } from '../src/engine/events/list/fire';
import { DEAL_ROWS } from '../src/engine/events/list/give';
import { POSTS, drawEvents } from '../src/engine/events';
import { LIST_BY_ID, ROWS_NOT_BUILT } from '../src/engine/events/list';
import { buildingWp } from '../src/engine/base/wp';
import { useMult } from '../src/engine/events/read';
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

  it('fires at the week\'s start from Prestige tier 4 (D-1103 point 1631): one headline with its picture key, its cast named, no rumour', () => {
    let fired = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = company(seed, 11);
      s.events.tiersDone = P.events.fromTier;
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

  it('D-1103 point 1631: none before Prestige tier 4, however late the week', () => {
    for (let seed = 1; seed <= 8; seed++) {
      const s = company(seed, 30);
      s.events.tiersDone = P.events.fromTier - 1;
      listWeek(s, [], false);
      expect((s.events.log ?? []).filter(p => p.pic)).toEqual([]);
    }
  });

  it('D-1103 point 1631: the week after a long event has none; two weeks after it can', () => {
    let after = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = company(seed, 20);
      s.events.tiersDone = P.events.fromTier;
      const posts = (): number => (s.events.log ?? []).filter(p => p.pic).length;
      s.week = 21;
      s.events.conds = [{ id: 'x', week: 20, to: 22 }]; // last week's event runs three weeks
      listWeek(s, [], false);
      expect(posts()).toBe(0);
      s.week = 22;
      listWeek(s, [], false);
      after += posts();
    }
    expect(after).toBeGreaterThan(0);
  });

  it('the take matches the cast: a woman A gets a take whose A is a woman, a man a man\'s', () => {
    const s = company(4, 20), [a] = s.roster.mercs as [Merc];
    const e = LIST_EVENTS.find(x => x.takes.some(t => t.A === 'm') && x.takes.some(t => t.A === 'f') && x.cast !== 'all' && !x.cast.B) as ListEvent;
    const k = pickTake(s, e, { A: a.id });
    expect(e.takes[k]!.A).toBe(genderOf(a) === 'woman' ? 'f' : 'm');
  });

  it('D-1103 point 1586: an event with no cast draws two units of the company; their genders pick the take (men, women, man-woman, woman-man)', () => {
    const s = company(4, 20), e = LIST_EVENTS.find(x => x.cast === 'all' && x.takes.filter(t => t.only === 'mixed').length === 2) as ListEvent;
    const base = s.roster.mercs[0]!;
    const set = (men: boolean[]) => { // a company of exactly these genders (copies of one merc, new ids), no thralls
      s.roster.mercs = men.map((man, i) => { const m = JSON.parse(JSON.stringify(base)) as Merc; m.id = `gx${i}`; m.traits.find(x => x.kind === 'gender')!.name = man ? 'man' : 'woman'; return m; });
      s.roster.thralls = [];
    };
    const seen = (): Set<string> => { const out = new Set<string>(); for (let w = 1; w <= 200; w++) { s.week = w; out.add(`t${pickTake(s, e, {}) + 1}`); } return out; };
    set([true, true, true]);
    expect([...seen()]).toEqual(['t' + (e.takes.findIndex(t => t.only === 'm') + 1)]); // an all-men company: always the men's take
    set([false, false]);
    expect([...seen()]).toEqual(['t' + (e.takes.findIndex(t => t.only === 'f') + 1)]);
    set([true, false, true, false]);
    expect(seen().size).toBe(4); // a mixed company: all four, man-man, woman-woman, man-woman and woman-man
  });
  it('an event fired is not dealt again within its repeat weeks', () => {
    const s = company(9, 30);
    const d = dealList(s)!;
    fireList(s, d.e, d.b, []);
    expect(s.events.listPast?.some(p => p.id === d.e.id)).toBe(true);
    for (let w = 31; w < 31 + P.events.listRepeat.low; w++) { s.week = w; expect(dealList(s)?.e.id).not.toBe(d.e.id); }
  });
});

describe('D-1103 point 1541: the list\'s rows 4 and 9', () => {
  it('every row is built now', () => { expect(ROWS_NOT_BUILT).toEqual({}); });

  it('row 4: a building\'s Effectiveness ±points for its weeks, in its Effectiveness parts', () => {
    const e = LIST_EVENTS.find(x => x.give.some(g => g.row === 4 && g.b === 'Tavern' && (g.points ?? 0) > 0))!, g = e.give.find(x => x.row === 4)!;
    const s = company(2, 20), before = buildingWp(s, 'Tavern').eff;
    const p = fireList(s, e, {}, []);
    expect(buildingWp(s, 'Tavern').eff).toBeCloseTo(before + g.points! / 100);
    expect(p.gave).toContain('Tavern Effectiveness +');
    s.week += g.weeks ?? 1;
    expect(buildingWp(s, 'Tavern').eff).toBeCloseTo(before);
  });

  it('row 9: one item\'s draw in its need ×(1 + pct) for its weeks, the other items untouched', () => {
    const e = LIST_BY_ID['NE-014']!, g = e.give.find(x => x.row === 9)!; // Fruit lasts twice as long
    const s = company(2, 20);
    fireList(s, e, {}, []);
    expect(useMult(s, g.need!, g.item!, null)).toBeCloseTo(1 + g.pct!);
    expect(useMult(s, g.need!, 'Meal', null)).toBe(1);
    s.week += g.weeks ?? 1;
    expect(useMult(s, g.need!, g.item!, null)).toBe(1);
  });
});

describe('D-1103 point 1547: a thrall\'s Obedience event gives Terror', () => {
  it('a Terror moodlet sized by the star (3★: 10 points, 2 weeks); a negative event takes it away', () => {
    const s = company(2, 20), [a, b] = s.roster.mercs as [Merc, Merc];
    b.thrall = true; b.disposition = 'Fearful';
    const p = fireList(s, LIST_BY_ID['MT-171']!, { A: a.id, B: b.id }, []);
    openList(s, []); // point 1549: a unit's rows land when the week opens
    expect(b.moodlets?.at(-1)).toMatchObject({ points: 10, weeks: 2 });
    expect(p.gave).toMatch(/Terror \+10 points, 2 weeks/);
    const c = company(2, 20), [a2, b2] = c.roster.mercs as [Merc, Merc];
    b2.thrall = true; b2.disposition = 'Fearful';
    fireList(c, LIST_BY_ID['MT-191']!, { A: a2.id, B: b2.id }, []);
    openList(c, []);
    expect(b2.moodlets?.at(-1)).toMatchObject({ points: -10, weeks: 2 });
  });
});

describe('D-1103 point 1549: on a prepared week the unit rows land on the real state', () => {
  it('the copy deals and posts; its gold, unit and item rows wait for the week to open, then apply to the real state once', () => {
    let tried = 0;
    for (let seed = 1; seed <= 60 && tried < 3; seed++) {
      const real = company(seed, 14); real.events.tiersDone = P.events.fromTier;
      const copy = structuredClone(real) as GameState;
      drawEvents(copy, []); // the prepared copy's week start
      const due = copy.events.listDue, e = due && LIST_BY_ID[due.id];
      if (!e || !e.give.some(g => !DEAL_ROWS.has(g.row) && (g.row === 2 || g.row === 36 || g.row === 37))) continue;
      tried++;
      const units0 = JSON.stringify(copy.roster), gold0 = copy.gold;
      real.events = copy.events; // adoptPrep takes the copy's events state and its posts
      openList(real, []);
      expect(JSON.stringify(copy.roster) === units0 && copy.gold === gold0).toBe(true); // the copy itself never changed for them
      expect(JSON.stringify(real.roster) !== units0 || real.gold !== gold0).toBe(true);
      expect(real.events.listDue).toBeUndefined();
      const g1 = real.gold, r1 = JSON.stringify(real.roster);
      openList(real, []); // once
      expect(real.gold).toBe(g1); expect(JSON.stringify(real.roster)).toBe(r1);
    }
    expect(tried).toBeGreaterThan(0);
  });
});

describe('D-1103 point 1551: no moment of the week with the list on', () => {
  it('a played stretch posts no moment of the week; the relations still step', () => {
    const s = company(4, 12);
    const before = JSON.stringify(s.relations ?? {});
    for (let i = 0; i < 6; i++) { resolveWeek(s, [], []); s.phase = 'report'; startNextWeek(s, []); }
    expect((s.events.log ?? []).filter(p => p.id === POSTS.moment.id)).toEqual([]);
    expect(JSON.stringify(s.relations ?? {})).not.toBe(before);
  });
});

// D-1103 point 1558 (the designer: "event effect should be images, e.g., +129 [herbs] etc")
describe('D-1103 point 1558: a list event\'s effects as chips with pictures', () => {
  it('a good its picture and the amount, gold its coin, any other row its words', async () => {
    const { gaveChips } = await import('../src/engine/events/banner');
    const chips = gaveChips({ id: 'x', week: 1, title: 'x', line: 'x', star: 1, good: true, gaves: ['+129 herbs, −3 wood (the stores)', '+50 gold', 'lost: a Healing potion'] } as never);
    expect(chips.map(c => [c.good ?? c.icon, c.text, c.tone])).toEqual([['herbs', '+129', 'good'], ['wood', '−3', 'bad'], [chips[2]!.icon, '+50', 'good'], ['⚠️', 'Lost: a Healing potion', 'bad']]);
  });
});

it('D-1103 point 1632: no event casts a captive or is about the ones held; one may still bring a new captive', () => {
  const left = LIST_EVENTS.filter(e => !onCaptives(e)), gone = LIST_EVENTS.filter(onCaptives);
  expect(gone.length).toBe(39);
  expect(JSON.stringify(left.map(e => e.when))).not.toContain('"captive"');
  expect(left.some(e => e.give.some(g => g.ticket === 'captive'))).toBe(true);
});

it('D-1103 point 1633: an event that gives a good by name waits for a building that makes it; every good named exists', () => {
  const named = LIST_EVENTS.filter(e => e.give.some(g => g.row === 1 && Array.isArray(g.goods) && (g.qty9?.[0] ?? 1) > 0));
  expect(named.length).toBeGreaterThan(150);
  for (const e of named) for (const g of e.give) if (g.row === 1 && Array.isArray(g.goods)) for (const x of g.goods) expect(GOODS[x]?.sources.length, `${e.id} ${x}`).toBeGreaterThan(0);
  const s = newGame({ seed: 3 }), e = named.find(x => x.give.some(g => Array.isArray(g.goods) && g.goods.length === 1 && g.goods[0] === 'magic scrolls'))!;
  const at = GOODS['magic scrolls']!.sources[0]!.building;
  expect(makesGift(s, e)).toBe(false);
  s.base.buildings[at] = makeBuilding(at);
  expect(makesGift(s, e)).toBe(true);
  for (let seed = 1; seed <= 40; seed++) { const c = company(seed, 30), d = dealList(c); if (d) expect(makesGift(c, d.e), d.e.id).toBe(true); }
});
