// The E-0516 event list's engine modules (engine/events/list): every event's conditions read on real states without throwing, a hand-built
// state fires chosen events with the right cast, and applyGive changes the state as a sample of rows says. Week 40 is a play-through
// (PLAYTHROUGH=1); the rest plays 12 weeks at most.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import type { GameState, Merc } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { seasonAt } from '../src/engine/calendar';
import { outputMult, questStamp } from '../src/engine/events/read';
import { LIST_BY_ID, LIST_EVENTS, ListCtx, applyGive, fitWhy, fits, giveCoverage, growth, whenCoverage, type ListEvent, type ListGive } from '../src/engine/events/list';
import { playIt } from './play';

const play = (weeks: number, seed = 9): GameState => {
  let s = newGame({ seed }), guard = 0;
  while (!(s.week >= weeks && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 50000) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
};
/** Every event read on a state: none throws, and fits never draws from s.rng. */
function readAll(s: GameState): number {
  const rng = JSON.stringify(s.rng), c = new ListCtx(s);
  let n = 0;
  for (const e of LIST_EVENTS) { const r = fitWhy(s, e, c); if (r.binding) n++; }
  expect(JSON.stringify(s.rng)).toBe(rng);
  return n;
}

const traitsSet = (m: Merc, kind: string, names: string[]): void => { m.traits = [...m.traits.filter(t => t.kind !== kind), ...names.map(name => ({ kind: kind as Merc['traits'][number]['kind'], name }))]; };
/** A hand-built company: three mercs (a Kind one, two rivals, two siblings), a Masochistic thrall, a Farm in spring, a war between the
 *  Northern Jarldom and the Western Kingdom with one westerner merc. */
function handBuilt(): GameState {
  const s = newGame({ seed: 5 });
  const [m1, m2, m3] = s.roster.mercs as [Merc, Merc, Merc];
  for (const m of [m1, m2, m3]) traitsSet(m, 'personality', ['Patient']);
  traitsSet(m1, 'personality', ['Kind']);
  for (const m of [m1, m2, m3]) traitsSet(m, 'race', ['elf']);
  traitsSet(m2, 'race', ['westerner']);
  const th: Merc = { ...JSON.parse(JSON.stringify(m3)), id: 'tx1', name: 'Tess Thrall', thrall: true, disposition: 'Masochistic', moodlets: [] };
  traitsSet(th, 'race', ['orc']);
  s.roster.thralls.push(th);
  s.base.buildings.Farm = makeBuilding('Farm');
  s.base.buildings.Prison = makeBuilding('Prison');
  let w = 2; while (seasonAt(s, w).name !== 'Spring') w++;
  s.week = w;
  const R = (s.relations ??= { pairs: {}, kin: {}, kinNext: 1, brokeUp: {}, week: [], notices: [] });
  const key = m1.id < m2.id ? `${m1.id}|${m2.id}` : `${m2.id}|${m1.id}`;
  R.pairs[key] = { a: m1.id < m2.id ? m1.id : m2.id, b: m1.id < m2.id ? m2.id : m1.id, ops: [], status: -1 };
  R.kin = { k1: { id: 'k1', parents: [], unit: false, name: 'Old Mother', gender: 'woman' }, [m1.id]: { id: m1.id, parents: ['k1'], unit: true }, [m3.id]: { id: m3.id, parents: ['k1'], unit: true } };
  s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'r1', a: 'jarldom', b: 'kingdom', kind: 'military', stance: 'conflict', announced: 1, starts: 1, ends: 999 }] };
  return s;
}

describe('the event list: conditions', () => {
  it('reads all 2,157 events; only two conditions are left unread', () => {
    const w = whenCoverage();
    expect(w.events).toBe(LIST_EVENTS.length);
    expect(w.supported).toBe(w.events - Object.values(w.unsupported).reduce((a, b) => a + b, 0));
    expect(w.supported).toBeGreaterThanOrEqual(2155);
  });
  it('evaluates every event without throwing on a new game, week 12 and a hand-built company', () => {
    expect(readAll(newGame({ seed: 9 }))).toBeGreaterThan(0);
    expect(readAll(play(12))).toBeGreaterThan(0);
    expect(readAll(handBuilt())).toBeGreaterThan(0);
  }, 60_000);
  playIt('evaluates every event without throwing on the auto-player at week 40', () => {
    expect(readAll(play(40))).toBeGreaterThan(0);
  }, 180_000);

  it('binds a Kind merc and a Masochistic thrall (MT-150)', () => {
    const s = handBuilt(), b = fits(s, LIST_BY_ID['MT-150']!);
    expect(b).toEqual({ A: s.roster.mercs[0]!.id, B: 'tx1' });
  });
  it('binds a rival pair (PR-069) and a pair of siblings (PR-162)', () => {
    const s = handBuilt(), [m1, m2, m3] = s.roster.mercs as [Merc, Merc, Merc];
    const r = fits(s, LIST_BY_ID['PR-069']!)!;
    expect(new Set([r.A, r.B])).toEqual(new Set([m1.id, m2.id]));
    const k = fits(s, LIST_BY_ID['PR-162']!)!;
    expect(new Set([k.A, k.B])).toEqual(new Set([m1.id, m3.id]));
  });
  it('fires a company event on its season and building (BU-001: spring, a Farm), not out of season', () => {
    const s = handBuilt();
    expect(fits(s, LIST_BY_ID['BU-001']!)).toEqual({});
    s.week++; while (seasonAt(s, s.week).name === 'Spring') s.week++;
    expect(fits(s, LIST_BY_ID['BU-001']!)).toBeNull();
  });
  it('fills the faction slots from a running war and binds the merc of the other side\'s people (FA-013)', () => {
    const s = handBuilt();
    expect(fits(s, LIST_BY_ID['FA-013']!)).toBeNull(); // D-1103 point 1579: a faction event waits for the Embassy
    s.base.buildings.Embassy = makeBuilding('Embassy');
    expect(fits(s, LIST_BY_ID['FA-013']!)).toEqual({ faction: 'jarldom', other: 'kingdom', A: s.roster.mercs[1]!.id });
  });
  it('picks among the fits by hash: the same week gives the same cast, and the pick moves with the week', () => {
    const s = handBuilt(), e: ListEvent = { ...LIST_BY_ID['MT-150']!, when: [{ k: 'unit', role: 'A', unit: 'merc', has: [] }] };
    const a = fits(s, e), picks = new Set<string>();
    expect(fits(s, e)).toEqual(a);
    for (let w = s.week; w < s.week + 40; w++) picks.add(fits({ ...s, week: w }, e)!.A!);
    expect(picks.size).toBeGreaterThan(1);
  });
});

/** A real event of the list carrying a row like `pick`, cut to that one row. */
function rowEvent(pick: (g: ListGive) => boolean): { e: ListEvent; g: ListGive } {
  const e = LIST_EVENTS.find(x => x.give.some(pick))!, g = e.give.find(pick)!;
  return { e: { ...e, give: [g] }, g };
}

describe('the event list: effects', () => {
  it('has a door for every row (D-1103 point 1541: rows 4 and 9 built)', () => {
    const g = giveCoverage();
    expect(g.notBuilt).toEqual({});
    expect(g.applied).toBe(g.rows);
  });
  it('gold: the Lv 9 amount grown by the company', () => {
    const s = handBuilt(), { e, g } = rowEvent(x => x.row === 2 && (x.gold9 ?? 0) > 0), before = s.gold;
    const lines = applyGive(s, e, {}, []);
    expect(s.gold - before).toBe(Math.round(g.gold9! * growth(s)));
    expect(lines[0]).toContain('gold');
  });
  it('a building\'s output: a condition the base reads (Farm)', () => {
    const s = handBuilt(), { e, g } = rowEvent(x => x.row === 3 && x.b === 'Farm' && (x.weeks ?? 1) === 1);
    expect(outputMult(s, 'Farm')).toBe(1);
    applyGive(s, e, {}, []);
    expect(outputMult(s, 'Farm')).toBeCloseTo(1 + g.pct!, 6);
    expect(outputMult(s, 'Farm', s.week + 1)).toBe(1);
  });
  it('the weekly quest\'s gold: a quest condition the board stamps', () => {
    const s = handBuilt(), { e, g } = rowEvent(x => x.row === 10 && x.week === 'this');
    applyGive(s, e, {}, []);
    expect(questStamp(s, { place: s.quest.board[0]?.place ?? ({} as never) }).goldMult).toBeCloseTo(1 + g.pct!, 6);
  });
  it('Morale: a moodlet of the event on its unit', () => {
    const s = handBuilt(), m = s.roster.mercs[0]!, { e, g } = rowEvent(x => x.row === 36 && x.who === 'A');
    applyGive(s, e, { A: m.id }, []);
    expect(m.moodlets?.find(x => x.kind === e.title)).toEqual({ kind: e.title, points: g.morale, week: s.week, weeks: g.weeks ?? 1 });
  });
  it('a ticket: a free Unknown of its kind and star', () => {
    const s = handBuilt(), { e, g } = rowEvent(x => x.row === 20 && x.ticket === 'relic'), n = s.roster.tickets.length;
    applyGive(s, e, {}, []);
    expect(s.roster.tickets.length).toBe(n + (g.count ?? 1));
    expect(s.roster.tickets.at(-1)!.kind).toBe('relic');
  });
  it('skill XP straight to a unit, grown by the company', () => {
    const s = handBuilt(), m = s.roster.mercs[0]!, { e, g } = rowEvent(x => x.row === 17 && x.who === 'A' && !!x.skill && !x.skill.includes('Of') && x.skill !== 'battle' && x.skill !== 'lesson');
    const k = g.skill as keyof Merc['skills'];
    m.skills[k] = { star: 3, level: 1, xp: 0 };
    const ev: never[] = [];
    applyGive(s, e, { A: m.id }, ev);
    const sk = m.skills[k]!;
    expect(sk.level > 1 || sk.xp > 0).toBe(true);
  });
  it('a relation step: rivals made friends by an opinion moodlet and a status', () => {
    const s = handBuilt(), [m1, m2] = s.roster.mercs as [Merc, Merc], { e } = rowEvent(x => x.row === 38 && x.to === 'Friend' && !x.from);
    applyGive(s, e, { A: m1.id, B: m2.id }, []);
    const p = Object.values(s.relations!.pairs).find(x => [x.a, x.b].includes(m1.id) && [x.a, x.b].includes(m2.id))!;
    expect(p.status).toBe(1);
  });
  it('a theft takes no more than the stores hold', () => {
    const s = handBuilt(), { e } = rowEvent(x => x.row === 31 && Array.isArray(x.goods) && x.goods.length === 1);
    const good = (e.give[0]!.goods as string[])[0]!;
    s.stock[good] = 1;
    applyGive(s, e, {}, []);
    expect(s.stock[good]).toBeGreaterThanOrEqual(0);
  });
  it('applies every event\'s rows without throwing (its own cast where it fits, else a merc and the thrall), one line a row', () => {
    const s = handBuilt(), ev: never[] = [], fallback = { A: s.roster.mercs[0]!.id, B: 'tx1', faction: 'jarldom', other: 'kingdom' };
    for (const e of LIST_EVENTS) {
      const lines = applyGive(s, e, fits(s, e) ?? fallback, ev);
      expect(lines.length).toBe(e.give.length);
    }
    expect(Number.isFinite(s.gold) && s.gold >= 0).toBe(true);
    expect(Object.values(s.stock).every(n => n >= 0)).toBe(true);
  }, 60_000);
  it('a row that finds nothing to act on says so and changes nothing (row 4 on a building not built)', () => {
    const s = handBuilt(), { e, g } = rowEvent(x => x.row === 4);
    delete s.base.buildings[g.b!];
    const before = JSON.stringify(s);
    expect(applyGive(s, e, {}, []).find(l => l.includes(g.b!))).toContain('not applied');
    expect(JSON.stringify(s)).toBe(before);
  });
});

// D-1103 point 1557 (the designer: "things like "fine clothes -100%" etc shouldnt appear until the corresponding goods is actually being used")
describe('D-1103 point 1557: an event on one named thing fits only while it is in play', () => {
  it('a good-use event needs the good used last week; a building\'s event needs the building', async () => {
    const { landsOn } = await import('../src/engine/events/list/when');
    const s = newGame({ seed: 5 });
    const use = LIST_EVENTS.find(e => e.give.some(g => g.row === 9))!, item = use.give.find(g => g.row === 9)!.item!;
    s.report = { ...(s.report ?? {}), used: {} } as GameState['report'];
    expect(landsOn(s, use)).toBe(false);
    s.report!.used![item] = 2;
    expect(landsOn(s, use)).toBe(true);
    const eff = LIST_EVENTS.find(e => e.give.some(g => g.row === 4 && g.b && !s.base.buildings[g.b]))!;
    expect(landsOn(s, eff)).toBe(false);
  });
});
