// D-0406: weekly events (docs/design/events.md): the tables, the director's schedule, every event kind's effect, Need Met Free,
// the work-output exemption, determinism and the banner.
import { describe, expect, it } from 'vitest';
import { choices, eventBanner, bannerLines, makeFoes, newGame, P, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { makeBuilding, runHomeWork, consumeNeeds, setMorale } from '../src/engine/base';
import { EVENTS, EVENT_BY_ID, drawEvents, outputMult, pickEvent, startHpShare } from '../src/engine/events';
import { bankRun, makeBoard, nextWeekQuest, questGold } from '../src/engine/quest';
import { restockMarket } from '../src/engine/roster';
import { seedRng } from '../src/engine/rng';
import { clone } from '../src/engine/util';
import { renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import { openHard } from './unlock-helpers';
// D-1049 pays a quest's 1x part in goods and D-1054 part of its surplus in materials; these tests pin the gold pay, so they run with the
// whole pay in gold (quest.test's D-1049 test pins the split)


const force = (s: GameState, ...ids: string[]): GameState => { s.events.active = ids.map(id => ({ id, week: s.week })); return s; };
const copy = (s: GameState): GameState => clone(s);

/** A mid-game base: the buildings an event can bend, every one staffed (output 2), an injured merc, one free room. */
function mid(seed = 1, week = 40): GameState {
  const s = newGame({ seed });
  s.week = week;
  ['Farm', 'Pasture', "Hunter's Lodge", 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Shrine', 'Laboratory',
    'Bathhouse', 'Mess Hall', 'Tavern', 'Laundry', 'Infirmary', 'Inn', 'Market'].forEach((b, i) => { s.base.buildings[b] = makeBuilding(b, 10 + i); });
  for (const b of Object.keys(s.base.buildings)) s.base.output[b] = 2;
  s.roster.mercs[0]!.injuries.push({ kind: 'chest' as const, star: 1, name: 'Bruised', attr: 'CON' as const, week: 1 });
  s.events.keysDone = ['key.inn', 'key.market']; // D-0603: a mid-game base's key events fired long ago
  return s;
}
const draws = (s: GameState, week: number): string[] => { const c = copy(s); c.week = week; drawEvents(c, []); return c.events.active.map(a => a.id); };

describe('D-0406: the tables', () => {
  it('about 85 events from the 8 shapes, each with its own name', () => {
    expect(EVENTS).toHaveLength(76); // D-1070: the Apothecary's four; D-0574: 12 fewer (three buildings merged into the Laboratory); D-0672: the Visiting Surgeon gone
    expect(EVENTS.filter(e => e.effect.kind === 'output')).toHaveLength(52); // 13 buildings × down/up × mild/strong
    expect(EVENTS.filter(e => e.effect.kind === 'drain')).toHaveLength(6);
    expect(EVENTS.filter(e => e.effect.kind === 'free')).toHaveLength(6);
    expect(new Set(EVENTS.map(e => e.id)).size).toBe(76);
    expect(new Set(EVENTS.map(e => e.title)).size).toBe(76); // distinct names, never "slump"
    expect(EVENTS.some(e => /slump/i.test(e.title))).toBe(false);
    expect(EVENT_BY_ID['out.farm.up.strong']!.title).toBe('Bumper Harvest');
    expect(EVENT_BY_ID['need.hygiene.free']!.title).toBe('Bath Day');
  });
  it('every output event is on a real production building', () => {
    const s = mid();
    for (const e of EVENTS) if (e.effect.kind === 'output') expect(s.base.buildings[e.effect.building], e.id).toBeDefined();
  });
});

describe('D-0406: the director schedule', () => {
  it('weeks 1 and 2 nothing; week 3 one good event; week 4 nothing; week 5 one bad event (never a strong one)', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = newGame({ seed });
      expect(s.events.active).toEqual([]); // week 1
      expect(draws(s, 2)).toEqual([]);
      const w3 = draws(s, 3), w4 = draws(s, 4), w5 = draws(s, 5);
      expect(w3).toHaveLength(1);
      expect(EVENT_BY_ID[w3[0]!]!.good).toBe(true);
      expect(w4).toEqual([]);
      expect(w5).toHaveLength(1);
      expect(EVENT_BY_ID[w5[0]!]!.good).toBe(false);
      expect(EVENT_BY_ID[w5[0]!]!.key).not.toBe('outputStrong');
    }
  });
  it('played through the real flow: the history lines carry the events of weeks 3 and 5', () => {
    let s = newGame({ seed: 4 }), guard = 0;
    while (s.week <= 6 && guard++ < 3000) s = step(s, autoPick(s, choices(s))!.cmd).state;
    const ev = (w: number): string[] => s.history.find(h => h.week === w)!.events!.filter(id => !id.startsWith('key.')); // D-0603: a key event comes on top
    expect(ev(1)).toEqual([]); expect(ev(2)).toEqual([]); expect(ev(4)).toEqual([]);
    expect(ev(3)).toHaveLength(1); expect(EVENT_BY_ID[ev(3)[0]!]!.good).toBe(true);
    expect(ev(5)).toHaveLength(1); expect(EVENT_BY_ID[ev(5)[0]!]!.good).toBe(false);
    expect(s.history.find(h => h.week === 3)!.hard).toBeDefined();
  });
  it('from week 6 two rolls a week: bad events keep P.events.spacing apart, and no three weeks pass without an event', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const s = mid(seed, 2);
      let lastBad = 0, lastAny = 0;
      for (let w = 3; w <= 200; w++) {
        s.week = w;
        drawEvents(s, []);
        s.history.push({ week: w, hard: false } as GameState['history'][number]);
        const act = s.events.active.map(a => EVENT_BY_ID[a.id]!);
        if (w >= 6) expect(w - lastAny, `seed ${seed} week ${w}`).toBeLessThanOrEqual(P.events.spacing.maxQuietWeeks);
        if (act.some(e => !e.good)) { if (w > 5) expect(w - lastBad, `seed ${seed} week ${w}`).toBeGreaterThanOrEqual(P.events.spacing.badGapWeeks); lastBad = w; }
        if (act.length) lastAny = w;
        expect(new Set(act.map(e => e.target)).size).toBe(act.length); // one event a target a week
      }
    }
  });
  it('the bad slot is skipped the week after a hard week; the scripted week-5 event is not', () => {
    const bad = (hard: boolean): number => {
      let n = 0;
      for (let seed = 1; seed <= 120; seed++) {
        const s = mid(seed, 20);
        s.history = [{ week: 19, hard } as GameState['history'][number]];
        n += draws(s, 20).filter(id => !EVENT_BY_ID[id]!.good).length;
      }
      return n;
    };
    expect(bad(true)).toBe(0);
    expect(bad(false)).toBeGreaterThan(10);
    const s = mid(1, 4); s.history = [{ week: 4, hard: true } as GameState['history'][number]];
    expect(draws(s, 5)).toHaveLength(1);
  });
  it('a hard week is a lost quest, an injury, a death or debt (the history line)', () => {
    let s = newGame({ seed: 2 });
    s.gold = -5000; // deep enough that the week ends in debt whatever the quest pays
    for (let guard = 0; s.history.length < 1 && guard < 200; guard++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    expect(s.history[0]!.hard).toBe(true);
  });
  it('after two empty weeks the third forces a good event even if both rolls miss', () => {
    const keep = clone(P.events.perRollChance);
    try {
      P.events.perRollChance.bad = 0; P.events.perRollChance.good = 0;
      const s = mid(3, 7);
      s.events.past = [{ week: 5, id: 'x', target: 'x', good: false }];
      expect(draws(s, 7)).toEqual([]);
      const forced = draws(s, 8);
      expect(forced).toHaveLength(1);
      expect(EVENT_BY_ID[forced[0]!]!.good).toBe(true);
    } finally { Object.assign(P.events.perRollChance, keep); }
  });
  it('scarier is rarer and later: weights order the types; strong events from week 10, Blood Moon from 15, Dread Fog from 20', () => {
    const count = (week: number, good: boolean): Record<string, number> => {
      const c: Record<string, number> = {}, s = mid(1, week);
      for (let i = 0; i < 1500; i++) {
        s.rng = seedRng(i + 1);
        const e = pickEvent(s, good, new Set(), false);
        if (e) c[e.key] = (c[e.key] ?? 0) + 1;
      }
      return c;
    };
    const late = count(40, false);
    expect(late.outputMild!).toBeGreaterThan(late.outputStrong!);
    expect(late.needDrain!).toBeGreaterThan(late.foulWeather!);
    expect(late.foulWeather!).toBeGreaterThan(late.bloodMoon!);
    expect(late.bloodMoon!).toBeGreaterThan(late.dreadFog!);
    expect(late.dreadFog!).toBeGreaterThan(0);
    expect(count(9, false).outputStrong).toBeUndefined();
    expect(count(9, true).outputStrong).toBeUndefined();
    expect(count(14, false).bloodMoon).toBeUndefined();
    expect(count(19, false).dreadFog).toBeUndefined();
    expect(count(10, false).outputStrong).toBeGreaterThan(0);
    expect(count(15, false).bloodMoon).toBeGreaterThan(0);
    expect(count(20, false).dreadFog).toBeGreaterThan(0);
  });
  it('a cooldown and the target rule: no event on the same target within 4 weeks', () => {
    const s = mid(1, 20);
    s.events.past = EVENTS.filter(e => e.effect.kind === 'output' && e.effect.building === 'Farm').map(e => ({ week: 18, id: e.id, target: e.target, good: e.good }));
    for (let i = 0; i < 300; i++) { s.rng = seedRng(i + 1); expect(pickEvent(s, i % 2 === 0, new Set(), false)?.target).not.toBe('building:Farm'); }
    s.week = 24; // 4+ weeks on (D-0426: not 22, a winter week, when no output event lands on the Farm)
    const seen = new Set<string>();
    for (let i = 0; i < 600; i++) { s.rng = seedRng(i + 1); seen.add(pickEvent(s, true, new Set(), false)!.target); }
    expect(seen.has('building:Farm')).toBe(true);
  });
  it('fit: a bad event needs something to bend (a staffed building, a Market, an Inn, someone hurt, a free room)', () => {
    const s = newGame({ seed: 1 }); // Dormitory, Work Yard, War Room only; the Work Yard staffed
    s.base.output = { 'Work Yard': 3 };
    for (let i = 0; i < 400; i++) {
      s.rng = seedRng(i + 1);
      for (const good of [false, true]) {
        const e = pickEvent(s, good, new Set(), false)!;
        if (e.effect.kind === 'output') expect(e.effect.building, e.id).toBe('Work Yard');
        expect(['drain', 'free', 'washedRoad', 'quietRoad']).not.toContain(e.effect.kind);
      }
    }
  });
});

describe('D-0406: determinism', () => {
  it('the same seed and commands deal the same events; a saved state deals what the live one does', () => {
    const play = (): string[][] => {
      let s = newGame({ seed: 9 }), guard = 0;
      while (s.week <= 14 && guard++ < 6000) s = step(s, autoPick(s, choices(s))!.cmd).state;
      return s.history.map(h => h.events ?? []);
    };
    const a = play();
    expect(play()).toEqual(a);
    expect(a.flat().length).toBeGreaterThan(3);
    const s = mid(5, 29), saved = JSON.parse(JSON.stringify(s)) as GameState;
    expect(draws(saved, 30)).toEqual(draws(s, 30));
    expect(JSON.parse(JSON.stringify(force(copy(s), 'danger.fog')))).toEqual(force(copy(s), 'danger.fog')); // plain JSON
  });
});

describe('D-0406: Output down and up', () => {
  const yard = (event?: string): { made: number; out: number; s: GameState } => {
    const s = newGame({ seed: 3 });
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [s.roster.mercs[1]!.id];
    if (event) force(s, event);
    const ev: GameEvent[] = [];
    const lines = runHomeWork(s, [], ev);
    return { made: lines.reduce((a, l) => a + (l.made.wood ?? 0), 0), out: s.base.output['Work Yard']!, s };
  };
  it('mild ±10% and strong ±50% of the building\'s goods, and nothing else', () => {
    const base = yard();
    expect(base.made).toBeGreaterThan(0);
    expect(yard('out.work yard.down.mild').made).toBeCloseTo(base.made * 0.9);
    expect(yard('out.work yard.down.strong').made).toBeCloseTo(base.made * 0.5);
    expect(yard('out.work yard.up.mild').made).toBeCloseTo(base.made * 1.1);
    expect(yard('out.work yard.up.strong').made).toBeCloseTo(base.made * 1.5);
  });
  it('every output event scales its own building and no other', () => {
    const s = mid();
    for (const e of EVENTS) {
      if (e.effect.kind !== 'output') continue;
      force(s, e.id);
      const f = 1 + e.effect.dir * (e.effect.tier === 'mild' ? P.events.mild : P.events.strong);
      expect(outputMult(s, e.effect.building), e.id).toBeCloseTo(f);
      expect(outputMult(s, e.effect.building === 'Farm' ? 'Mine' : 'Farm'), e.id).toBe(1);
    }
  });
  it('work output is exempt: the building\'s work output (its labour) does not change, only the goods it makes', () => {
    const base = yard(), hit = yard('out.work yard.down.strong');
    expect(hit.out).toBeCloseTo(base.out);
    expect(hit.made).toBeLessThan(base.made);
  });
  it('the Prestige buildings\' goods follow the same rule (the Shrine and the Laboratory are workshops)', () => {
    const s = mid();
    force(s, 'out.shrine.up.strong');
    expect(outputMult(s, 'Shrine')).toBeCloseTo(1.5);
  });
});

describe('D-0406: Need Drain and Need Met Free', () => {
  /** A Mess Hall served by mercs[0] with vegetables in stock: one week of home work and consumption. */
  const feed = (event: string | null, vegetables = 100, toggles: boolean | null = null): { used: number; food: number; s: GameState; ms: Merc[] } => {
    const s = newGame({ seed: 3 });
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 5);
    s.base.buildings['Mess Hall']!.jobs[0]!.workers = [s.roster.mercs[0]!.id];
    s.stock.vegetables = vegetables;
    s.stock.mushrooms = vegetables;
    if (toggles === false) for (const k of Object.keys(s.base.buildings['Mess Hall']!.toggles)) s.base.buildings['Mess Hall']!.toggles[k] = false;
    if (event) force(s, event);
    const ev: GameEvent[] = [];
    runHomeWork(s, [], ev);
    const food = (): number => (s.stock.vegetables ?? 0) + (s.stock.mushrooms ?? 0); // the Food goods only: the other rations draw too (D-0451)
    const before = food();
    consumeNeeds(s, ev); setMorale(s, ev);
    const after = food();
    return { used: before - after, food: s.roster.mercs[1]!.needs.Food ?? 0, s, ms: s.roster.mercs };
  };
  it('Need Drain: the need\'s baskets draw ×2 (and only that need\'s)', () => {
    const base = feed(null), drain = feed('need.food.drain');
    expect(base.used).toBeGreaterThan(0);
    expect(drain.used).toBeCloseTo(base.used * P.events.drainMult);
    expect(feed('need.drink.drain').used).toBeCloseTo(base.used); // another need: no change
  });
  it('Need Drain: a short good is shared out, so a drained week with a thin stock lowers the need\'s score', () => {
    const thin = feed(null, 0.02), drained = feed('need.food.drain', 0.02); // E-0368: thin against the X a merc draws (D-0927)
    expect(drained.food).toBeLessThan(thin.food);
  });
  it('Need Met Free: uses no stock, even at zero stock, and scores like a fully stocked week', () => {
    const full = feed(null, 100), free = feed('need.food.free', 0), freeFull = feed('need.food.free', 100);
    expect(free.used).toBe(0);
    expect(freeFull.used).toBe(0);
    expect(free.s.stock.vegetables ?? 0).toBe(0);
    expect(free.food).toBeGreaterThan(0);
    expect(free.food).toBeCloseTo(full.food);
  });
  it('Need Met Free switches every owned item ON for the week: a toggle the player left off still counts', () => {
    const s0 = newGame({ seed: 3 });
    s0.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 5);
    const mh0 = s0.base.buildings['Mess Hall']!;
    mh0.nodes['t2'] = 1; mh0.nodes['toggle:Mushrooms'] = 1; mh0.tier = 2; mh0.toggles['toggle:Mushrooms'] = false; // owned, but left off
    mh0.jobs[0]!.workers = [s0.roster.mercs[0]!.id];
    s0.stock.vegetables = 100; s0.stock.mushrooms = 100;
    const score = (event?: string): { food: number; mushrooms: number } => {
      const s = copy(s0);
      if (event) force(s, event);
      const ev: GameEvent[] = [];
      runHomeWork(s, [], ev); const meat0 = s.stock.mushrooms!; consumeNeeds(s, ev); setMorale(s, ev);
      return { food: s.roster.mercs[1]!.needs.Food ?? 0, mushrooms: meat0 - s.stock.mushrooms! };
    };
    const off = score(), free = score('need.food.free');
    expect(off.mushrooms).toBe(0);
    expect(free.mushrooms).toBe(0); // no stock used, even by the switched-on item
    expect(free.food).toBeGreaterThan(off.food); // the Mushrooms item counts
  });
  it('Need Met Free expires with the week: the next deal replaces it and the player\'s own toggles are back', () => {
    const s = mid(2, 12);
    force(s, 'need.food.free');
    s.week = 13;
    drawEvents(s, []);
    expect(s.events.active.some(a => a.id === 'need.food.free' && a.week !== 13)).toBe(false); // gone unless the new deal drew it again
    expect(feed(null).used).toBeGreaterThan(0); // a plain week draws again
    // and through the weekly path: the free week's event is not in force once the next week begins
    let g = newGame({ seed: 6 }), guard = 0;
    while (g.week < 8 && guard++ < 4000) g = step(g, autoPick(g, choices(g))!.cmd).state;
    const w = g.week;
    expect(g.events.active.every(a => a.week === w)).toBe(true);
  });
  it('a need whose building is not built never gets the free or drain event', () => {
    const s = newGame({ seed: 1 });
    for (let i = 0; i < 200; i++) {
      s.rng = seedRng(i + 1);
      for (const good of [false, true]) { const e = pickEvent(s, good, new Set(), false)!; expect(['drain', 'free']).not.toContain(e.effect.kind); }
    }
  });
});

describe('D-0406: Free Stuff', () => {
  it.skip('Wandering Sellsword: a free recruit Stranger is in the pool only with a free room', () => {
    const s = mid(1, 20);
    const kinds = (x: GameState): Set<string> => { const k = new Set<string>(); for (let i = 0; i < 400; i++) { const t = copy(x); t.rng = seedRng(i + 1); k.add(pickEvent(t, true, new Set(), false)!.effect.kind); } return k; };
    expect(kinds(s).has('freeRecruit')).toBe(true);
    s.roster.mercs = [...s.roster.mercs, ...Array.from({ length: 4 }, (_, k) => ({ ...s.roster.mercs[0]!, id: `x${k}` }))]; // a full dormitory
    expect(kinds(s).has('freeRecruit')).toBe(false);
  });
  it.skip('the one-shot gifts arrive when dealt: a recruit ticket, a goods bundle, an Unknown, the Caravan\'s extra recruit', () => {
    const deal = (id: string): { s: GameState; note?: string } => {
      const s = mid(1, 20);
      // narrow the pool to the one event by cooling every other good event down to nothing
      const old = EVENTS.filter(e => e.good && e.id !== id).map(e => ({ week: 19, id: e.id, target: e.target, good: true }));
      s.events.past = old;
      const keep = clone(P.events);
      try {
        P.events.targetRepeatWeeks = 4;
        P.events.firstGoodWeek = 20;
        drawEvents(s, []);
      } finally { Object.assign(P.events, keep); }
      return { s, note: s.events.active[0]?.note };
    };
    for (const id of ['free.recruit', 'free.goods', 'free.unknown', 'inn.caravan']) {
      const { s, note } = deal(id);
      expect(s.events.active.map(a => a.id), id).toEqual([id]);
      expect(note, id).toBeTruthy();
      if (id === 'free.goods') expect(Object.values(s.stock).reduce((a, b) => a + b, 0)).toBeGreaterThan(Object.values(mid(1, 20).stock).reduce((a, b) => a + b, 0));
      else expect(s.roster.tickets.length, id).toBe(1);
      if (id !== 'free.goods') expect(s.tally.unknown).toBe(1);
    }
    expect(deal('free.recruit').s.roster.tickets[0]!.kind).toBe('recruit');
  });
});

describe('D-0406: Quest Danger and Quest Boon', () => {
  const board = (event?: string, hard = false): GameState => { const s = newGame({ seed: 8 }); if (hard) openHard(s); if (event) force(s, event); s.quest.board = makeBoard(s); return s; };
  const hp = (q: GameState['quest']['board'][number]): number => makeFoes(q, q.nodes.findIndex(n => n.kind === 'fight')).reduce((a, f) => a + f.hp, 0);
  it('Foul Weather: foes +25% on every card, the odds read it', () => {
    const base = board(), foul = board('danger.foul');
    base.quest.board.forEach((q, i) => {
      const f = foul.quest.board[i]!;
      expect(f.foeMult).toBeCloseTo(1.25);
      expect(hp(f) / hp(q)).toBeCloseTo(1.25, 1);
      const a = makeFoes(q, q.nodes.findIndex(n => n.kind === 'fight')), b = makeFoes(f, q.nodes.findIndex(n => n.kind === 'fight'));
      expect(b[0]!.hit / a[0]!.hit).toBeCloseTo(1.25, 0); // a hit rounds to a tenth: at Lv 1 the ratio reads 1.33
    });
  });
  it('Blood Moon: foes +40% and one extra foe a fight, each as strong as before', () => {
    // D-1102 point 7: an easy quest's one fight is its boss, so the plain fight is read on the medium and hard cards (the Hard quests upgrade on)
    const base = board(undefined, true), moon = board('danger.moon', true);
    let read = 0;
    base.quest.board.forEach((q, i) => {
      const m = moon.quest.board[i]!, at = q.nodes.findIndex(n => n.kind === 'fight' && !n.boss);
      if (at < 0) return;
      read++;
      const a = makeFoes(q, at), b = makeFoes(m, at), sum = (xs: typeof a) => xs.reduce((t, f) => t + f.hp, 0);
      expect(b).toHaveLength(a.length + 1);
      const plain = (xs: typeof a) => xs.filter(f => !f.boss);
      expect(sum(b) / (1.4 * (sum(a) + (a.find(f => f.ver !== 'boss' && f.ver !== 'elite') ?? a[0]!).hp))).toBeCloseTo(1, 1); // E-0387: the extra foe a copy of the line's first plain foe (fight/index.ts makeFoes: the first foe when all are elite)
      expect(plain(b)[0]!.hp / plain(a)[0]!.hp).toBeCloseTo(1.4, 1); // per foe: the +40%
    });
    expect(read).toBe(4); // the easy (E-0387: its one fight elite-led, no boss), medium, medium and hard cards
  });
  it('Dread Fog: the squad starts a quest at half HP (the odds read it)', () => {
    let s = force(newGame({ seed: 8 }), 'danger.fog');
    expect(startHpShare(s)).toBe(0.5);
    s = step(s, choices(s).find(c => c.id === 'q1')!.cmd).state;
    s = step(s, choices(s).find(c => c.id === 'fill')!.cmd).state;
    s = step(s, choices(s).find(c => c.id === 'ok')!.cmd).state;
    s = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
    const run = s.quest.run!;
    for (const id of run.squad) {
      const m = s.roster.mercs.find(x => x.id === id)!;
      expect(run.hp[id]).toBe(Math.round(m.hp * 0.5));
    }
    expect(startHpShare(force(newGame({ seed: 8 }), 'danger.foul'))).toBe(1);
  });
  it('Favourable Omens: quest gold +25% on the card and in the pay; Hero\'s Welcome: foes −15%', () => {
    const base = board(), omens = board('boon.omens'), hero = board('boon.hero');
    base.quest.board.forEach((q, i) => {
      expect(questGold(omens.quest.board[i]!)).toBe(Math.round(questGold(q) * 1.25));
      expect(omens.quest.board[i]!.foeMult).toBeUndefined();
      expect(hp(hero.quest.board[i]!) / hp(q)).toBeCloseTo(0.85, 1);
    });
    expect(omens.quest.board[0]!.goldMult).toBeCloseTo(1.25);
    // banked: a won run pays 1.25 × its gold (the squad's own factor on top)
    const pay = (s: GameState): number => {
      const g0 = s.gold;
      s.quest.run = { quest: s.quest.board[0]!, squad: [], at: 0, hp: {}, banked: { gold: 100, goods: {}, tickets: [] }, fightsWon: 1, injuries: {}, skillUse: {}, log: [], result: 'win', paid: null };
      bankRun(s, []);
      return s.gold - g0;
    };
    expect(pay(base)).toBe(100);
    expect(pay(omens)).toBe(125);
  });
  it('the danger is stamped on the board only, so the next week\'s board is clean', () => {
    let s = force(newGame({ seed: 8 }), 'danger.moon');
    expect(makeBoard(s).every(q => q.foeExtra === 1)).toBe(true);
    s.events.active = [];
    expect(makeBoard(s).every(q => q.foeExtra === undefined && q.foeMult === undefined)).toBe(true);
    void s;
  });
});

describe('D-0406: Market and Inn events', () => {
  const withMarket = (): GameState => { const s = mid(1, 20); s.base.output.Market = 3; s.base.output.Inn = 3; return s; };
  it('Washed-Out Road: the stall halves, no premium tickets', () => {
    const s = withMarket(), base = copy(s), road = force(copy(s), 'market.washed'), odds = P.roster.marketTicket.premium;
    try { P.roster.marketTicket.premium = 1; nextWeekQuest(base, []); nextWeekQuest(road, []); } finally { P.roster.marketTicket.premium = odds; } // D-0795: a premium by chance; here every tier's
    expect(base.quest.market.some(w => w.premium)).toBe(true);
    expect(road.quest.market.some(w => w.premium)).toBe(false);
    expect(road.quest.market.length).toBeLessThan(base.quest.market.length * 0.55);
    expect(road.quest.market.length).toBeGreaterThan(base.quest.market.length * 0.3);
  });
  it('Travelling Merchant: a stall with no Market built, every ware buyable with no Trader', () => {
    const s = newGame({ seed: 4 });
    const none = copy(s); nextWeekQuest(none, []);
    expect(none.quest.market).toEqual([]);
    const m = force(copy(s), 'market.merchant'); nextWeekQuest(m, []);
    expect(m.quest.market.length).toBeGreaterThan(5);
    expect(m.quest.market.every(w => !w.needsTrader && !w.small)).toBe(true);
    expect(m.quest.market.some(w => w.premium)).toBe(false); // D-0795: no Trader worked it, so no premium
  });
  it('Quiet Road: the staffed Inn brings no Stranger; without it one comes', () => {
    const s = withMarket();
    const base = copy(s), quiet = force(copy(s), 'inn.quiet');
    const t0 = base.roster.tickets.length;
    nextWeekQuest(base, []); nextWeekQuest(quiet, []);
    expect(base.roster.tickets.length - t0).toBe(P.quest.innRecruits);
    expect(quiet.roster.tickets.length).toBe(t0);
  });
  it('the Market events need a Market; Quiet Road needs a staffed Inn', () => {
    const s = newGame({ seed: 1 });
    for (let i = 0; i < 300; i++) { s.rng = seedRng(i + 1); for (const good of [false, true]) expect(['washedRoad', 'quietRoad']).not.toContain(pickEvent(s, good, new Set(), false)!.effect.kind); }
    // restockMarket is unchanged by an event on its own (the hook filters it in nextWeekQuest)
    expect(restockMarket(mid(1, 20)).length).toBeGreaterThan(0);
  });
});

describe('D-0406: the banner (text UI and GUI read the same lines)', () => {
  it('every event makes a banner: title, flavour, plain-number effect lines; no advice lines (D-0597)', () => {
    const s = mid(2, 40);
    s.quest.market = [];
    for (const e of EVENTS) {
      force(s, e.id);
      s.events.active[0]!.note = e.id.startsWith('free') || e.id === 'inn.caravan' ? 'a note' : undefined;
      const [b] = eventBanner(s);
      expect(b, e.id).toBeDefined();
      expect(b!.title).toBe(e.title);
      expect(b!.tag).toBe(e.good ? 'GOOD' : 'BAD');
      expect(b!.flavor.length).toBeGreaterThan(10);
      expect(b!.effects.length, e.id).toBeGreaterThan(0);
      expect('answer' in b!, e.id).toBe(false); // D-0597: no advice lines
    }
  });
  it('every event gives icon chips (a signed number each), toned by the event, with no decision id and no WP; the text lines are unchanged', () => {
    const s = mid(2, 40);
    for (const e of EVENTS) {
      force(s, e.id);
      const [b] = eventBanner(s);
      expect(b!.chips.length, e.id).toBeGreaterThan(0);
      for (const c of b!.chips) {
        expect(c.icon.length, e.id).toBeGreaterThan(0);
        expect(c.text.length, e.id).toBeGreaterThan(0);
        expect(c.text, e.id).not.toMatch(/D-\d{4}|\bWP\b/);
        expect(c.icon, e.id).not.toMatch(/D-\d{4}|\bWP\b/);
        expect(c.tone, e.id).toBe(e.good ? 'good' : 'bad');
      }
      expect(bannerLines(s).join('\n')).not.toMatch(/📅/); // the CLI keeps its words
    }
    const chips = (id: string, note?: string): string[] => { force(s, id); if (note) s.events.active[0]!.note = note; return eventBanner(s)[0]!.chips.map(c => `${c.icon} ${c.text}`); };
    expect(chips('danger.foul')).toEqual(['⚔️ Foes +25%', '📅 1 wk']);
    expect(chips('out.farm.up.mild')[0]).toMatch(/^\S+ Farm \+10%$/);
    expect(chips('out.farm.down.strong')[0]).toMatch(/ Farm −50%$/);
    expect(chips('need.drink.drain')[0]).toBe('🍺 ×2 use');
    expect(chips('boon.omens')[0]).toBe('🪙 Quest gold +25%');
    expect(chips('boon.hero')[0]).toBe('⚔️ Foes −15%');
    expect(chips('free.goods', '12 wood added to the stock.')).toEqual(['🪵 +12 wood']);
  });
  it('the numbers in the lines are the params', () => {
    const s = mid(2, 40);
    const line = (id: string): string => bannerLines(force(s, id)).join('\n');
    expect(line('out.farm.down.strong')).toMatch(/Farm goods output −50% this week/);
    expect(line('out.farm.up.mild')).toMatch(/Farm goods output \+10% this week/);
    expect(line('need.drink.drain')).toMatch(/Drink: every unit draws ×2/);
    expect(line('danger.moon')).toMatch(/\+40% stronger and 1 extra foe/);
    expect(line('boon.omens')).toMatch(/gold \+25%/);
    expect(line('danger.fog')).toMatch(/50% of its HP/);
    expect(line('out.farm.down.mild')).not.toMatch(/Answer:|Use it:/); // D-0597: no advice lines
  });
  it('the text UI shows the banner on the board and the base, the events on the report; none when none is in force', () => {
    const text = (g: GameState): string => renderScreen(g, choices(g));
    // the first seed whose auto-played week 3 holds exactly one event, a good one (the dice move with every balance pass: E-0376)
    let s = newGame({ seed: 1 });
    for (let seed = 1; seed <= 40; seed++) {
      let x = newGame({ seed }), guard = 0;
      if (seed === 1) expect(text(x)).not.toMatch(/\[GOOD\]|\[BAD\]/);
      while (x.week < 3 && guard++ < 3000) x = step(x, autoPick(x, choices(x))!.cmd).state;
      if (x.events.active.length === 1 && /\[GOOD\] /.test(text(x))) { s = x; break; }
    }
    expect(s.events.active).toHaveLength(1);
    expect(text(s)).toMatch(/\[GOOD\] /); // week 3 board
    s = step(s, choices(s).find(c => c.id === 'skip')!.cmd).state;
    expect(s.screen.name).toBe('base');
    expect(text(s)).toMatch(/\[GOOD\] /);
    s = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
    expect(text(s)).toContain('Events this week: ');
  });
});
