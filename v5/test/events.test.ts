// D-0406, D-1126: events and conditions (docs/design/events.artifact.html and its Event list tab; D-1103 points 467-497): the tables,
// the director drawing ahead with its pacing kept, the conditions (one list, stacking and refresh, the "why"), the forecast's rumours
// coming true, the regional conditions by biome group, the routed posters, the week's paper and the calendar with years.
import { forPick } from './board';
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { choices, eventBanner, makeFoes, newGame, P, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { goodValue, makeBuilding, runHomeWork, consumeNeeds, setMorale } from '../src/engine/base';
import {
  CONDITIONS, EVENTS, EVENT_BY_ID, aheadLine, calendarLines, conditionLines, conditions, dealNow, drawEvents, fit, marketClosing, outputMult, outputWhy, paperLines, paperView, pickEvent,
  REGIONS, postEvent, questRegion, questStamp, spawnCondition, startHpShare, yearView,
} from '../src/engine/events';
import { makeBoard } from '../src/engine/quest';
import { worldLevel } from '../src/engine/quest/board';
import { tierAt } from '../src/engine/base';
import { effTarget } from '../src/engine/contracts';
import { workW } from '../src/engine/params';
import { LOCATIONS } from '../src/engine/data/locations';
// D-1103 point 1540: this file tests the old director's roll (rumours, the mood roll, its pacing); the E-0516 list (P.events.list) is off
// for it (each test file runs in its own module scope); the list's roll is test/event-list-fire.test.ts
P.events.list = false;
import { dateShort, dateText } from '../src/engine/calendar';
import { postRelationshipNotice } from '../src/engine/relations';
import { postRelation } from '../src/engine/factions/relations';
import { seedRng } from '../src/engine/rng';
import { clone } from '../src/engine/util';
import { renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState, Merc, Quest, RelationEvent, WeekLog } from '../src/engine/types';
import { openHard } from './unlock-helpers';

const force = (s: GameState, ...ids: string[]): GameState => { s.events.active = ids.map(id => ({ id, week: s.week })); return s; };
const copy = (s: GameState): GameState => clone(s);

/** A mid-game base: the buildings an event can bend, every one staffed (output 2), an injured merc, one free room. */
function mid(seed = 1, week = 40): GameState {
  const s = newGame({ seed });
  s.week = week;
  ['Farm', 'Pasture', "Hunter's Lodge", 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Shrine', 'Mage Tower',
    'Bathhouse', 'Mess Hall', 'Tavern', 'Laundry', 'Infirmary', 'Inn', 'Market'].forEach((b, i) => { s.base.buildings[b] = makeBuilding(b); });
  for (const b of Object.keys(s.base.buildings)) s.base.output[b] = 2;
  s.roster.mercs[0]!.injuries.push({ kind: 'chest' as const, star: 1, name: 'Bruised', attr: 'CON' as const, week: 1 });
  s.events.keysDone = ['key.inn', 'key.warehouse', 'key.embassy']; // a mid-game base's milestones fired long ago
  return s;
}
/** The week starts from s.week + 1 to `to`, as the game makes them (the director draws ahead each start); each week's events that happened. */
function starts(s: GameState, to: number): Record<number, string[]> {
  const out: Record<number, string[]> = {};
  for (let w = s.week + 1; w <= to; w++) {
    s.history.push({ week: w - 1 } as WeekLog);
    s.week = w;
    drawEvents(s, []);
    out[w] = s.events.active.map(a => a.id);
  }
  return out;
}
const condOf = (id: string) => EVENT_BY_ID[id]!.condition!;

describe('D-1126: the tables (the Event list tab, as reviewed)', () => {
  it('the director pools: production 91 (13 built-able buildings x 7), needs 36 (point 946: 9 needs x drain, free, and their mild pair), quests 14, the Market and visitors 12; D-1127: the escape and company mood 9', () => {
    const out = EVENTS.filter(e => e.condition?.effect.kind === 'output');
    expect(out).toHaveLength(91); // the Event list's 12 x 7, and D-1070's Apothecary
    expect(EVENTS.filter(e => ['drain', 'free'].includes(e.condition?.effect.kind ?? ''))).toHaveLength(36);
    expect(EVENTS.filter(e => e.condition?.effect.kind === 'quest')).toHaveLength(14);
    expect(EVENTS.filter(e => e.target === 'market' || e.target.startsWith('free:'))).toHaveLength(12);
    expect(EVENTS.filter(e => e.mood)).toHaveLength(9); // D-1127 (point 494): company mood
    expect(EVENTS.filter(e => e.key === 'escape')).toHaveLength(1); // D-1127 (point 487): the escape attempt shares the bad pool
    expect(EVENTS).toHaveLength(163); // point 946: +18, the needs' mild pair
    expect(new Set(EVENTS.map(e => e.title)).size).toBe(163);
    for (const cut of ['Foul Weather', 'Favourable Omens', "Hero's Welcome", 'Travelling Merchant', 'Mercenary Caravan', 'Quiet Road', 'Found Cache', 'Washed-Out Road', 'Market Day'])
      expect(EVENTS.some(e => e.title === cut), cut).toBe(false);
  });
  it('stars, classes and forecasts: every bad event forecast (4½★ two weeks), no good one; the director\'s all headlines', () => {
    const star = (id: string): number => EVENT_BY_ID[id]!.star;
    expect(['out.mine.down.mild', 'out.mine.down.strong', 'out.mine.down.huge', 'out.mine.down.disaster', 'out.mine.up.mild', 'out.mine.up.strong', 'out.mine.up.huge'].map(star)).toEqual([1, 2, 3, 4.5, 1, 2, 3]);
    expect(EVENT_BY_ID['out.mine.down.strong']!.title).toBe('Shaft Collapse');
    expect(EVENT_BY_ID['out.mine.down.disaster']!.title).toBe('The Deep Collapse');
    expect(condOf('out.mine.down.disaster').weeks).toBe(4);
    for (const e of EVENTS) {
      expect(e.class, e.id).toBe('headline');
      expect(e.forecast, e.id).toBe(e.good || e.key === 'escape' ? 0 : e.key === 'outputDisaster' ? 2 : 1); // point 1302: the escape attempt has no forecast
    }
    expect(['danger.moon', 'danger.fog', 'region.north.bad', 'market.closed', 'free.recruit', 'free.recruit.rare', 'free.recruit.top', 'free.refugees'].map(star)).toEqual([2.5, 2, 1.5, 1, 2, 3, 4, 2]);
    // point 478: Blood Moon's extra foe is cut; every danger that strengthens foes raises the rewards by the same share
    expect(condOf('danger.moon').effect).toEqual({ kind: 'quest', foes: 0.4, rewards: 0.4 });
    expect(condOf('danger.fog').effect).toEqual({ kind: 'quest', startHp: 0.5, rewards: 1 }); // D-1129 (balance.md R117): half HP is x 2 the threat, so +100%
    expect(condOf('region.north.bad').effect).toEqual({ kind: 'quest', region: 'north', foes: 0.25, rewards: 0.25 });
    expect(condOf('region.north.good').effect).toEqual({ kind: 'quest', region: 'north', gold: 0.25 });
  });
});

describe('D-0406, D-1126: the director (drawn ahead, the pacing kept)', () => {
  // D-1153 (D-1103 point 635: "events should only start from like week 10"): D-0406's scripted weeks 3 and 5 are gone; the caused events
  // (the calendar's Winter Comes at week 9) still come
  it('no random event before week 10; the first may come at week 10, its rumour at week 9; the calendar still posts before it', () => {
    let at10 = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = newGame({ seed }), w = starts(s, 10);
      for (let wk = 2; wk <= 9; wk++) expect(w[wk], `seed ${seed} week ${wk}`).toEqual([]);
      expect(w[10]!.length).toBeLessThanOrEqual(1);
      if (w[10]!.length) at10++;
      for (const r of s.events.log!.filter(e => e.id === 'rumour')) expect(r.about!.week, `seed ${seed}`).toBeGreaterThanOrEqual(P.events.firstWeek);
      expect(s.events.log!.some(e => e.id === 'cal.winter' && e.week === 9), `seed ${seed}: Winter Comes`).toBe(true);
    }
    expect(at10).toBeGreaterThan(10); // about 80% of the seeds
  });
  playIt('played through the real flow: nothing random in weeks 1-9, the history lines carry the events from week 10', () => {
    let s = newGame({ seed: 4 }), guard = 0, checked = 0;
    while (s.week <= 16 && guard++ < 8000) {
      s = step(s, autoPick(s, choices(s))!.cmd).state;
      // the prepared week (D-0721) carries the start's posts into the real log: the week's headlines and its memories are there
      if (s.phase === 'plan' && s.events.active.length) { checked++; expect(eventBanner(s).map(b => b.id)).toEqual(expect.arrayContaining(s.events.active.map(a => a.id))); expect(s.chronicle!.filter(e => e.kind === 'event' && e.week === s.week && (EVENT_BY_ID[String(e.about?.ref)] || String(e.about?.ref).startsWith('key.'))).map(e => e.about?.ref)).toEqual(s.events.active.map(a => a.id)); } // the director's and the milestones' memories (D-1153: played to week 16, the calendar's and the threats' posts share their weeks)
    }
    expect(checked).toBeGreaterThan(0);
    const ev = (w: number): string[] => s.history.find(h => h.week === w)!.events!.filter(id => !id.startsWith('key.'));
    for (let w = 1; w <= 9; w++) expect(ev(w), `week ${w}`).toEqual([]);
    const later = [10, 11, 12, 13, 14, 15, 16].map(ev);
    for (const e of later) expect(e.length).toBeLessThanOrEqual(1);
    expect(later.filter(e => e.length).length).toBeGreaterThan(0);
  });
  it('every bad event is forecast by a rumour as far ahead as its forecast, and every forecast comes true (6 seeds x 120 weeks)', () => {
    let bad = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const s = mid(seed, 1), w = starts(s, 120), rumours = new Map<string, number>();
      // the log keeps P.events.keepWeeks: read the rumours as they are posted, week by week
      const t = mid(seed, 1);
      for (let wk = 2; wk <= 120; wk++) {
        t.history.push({ week: wk - 1 } as WeekLog); t.week = wk; drawEvents(t, []);
        for (const r of (t.events.log ?? []).filter(e => e.id === 'rumour' && e.paper === wk)) rumours.set(`${r.about!.week}:${r.about!.event}`, wk);
        for (const id of t.events.active.map(a => a.id)) {
          const d = EVENT_BY_ID[id]!;
          if (d.good || id.startsWith('key.')) continue;
          bad++;
          expect(rumours.get(`${wk}:${id}`), `seed ${seed} week ${wk} ${id}`).toBe(wk - d.forecast);
        }
      }
      for (const [k, at] of rumours) { const [wk, id] = k.split(':'); if (Number(wk) <= 120) expect(w[Number(wk)], `${k} rumoured at ${at}`).toContain(id); }
    }
    expect(bad).toBeGreaterThan(100);
  });
  // D-1153 (D-1103 point 635: "yes one random event a week AT MOST"): was two rolls a week and a third for company mood, with a forced good
  // event on the third quiet week
  it('at most one random event a week (company mood included), none before week 10; bad events keep P.events.spacing apart', () => {
    for (let seed = 1; seed <= 6; seed++) {
      const w = starts(mid(seed, 2), 200);
      let lastBad = 0;
      for (let wk = 3; wk <= 200; wk++) {
        // D-1127: company mood's events never count in the bad side's spacing
        const all = w[wk]!.map(id => EVENT_BY_ID[id]!), act = all.filter(e => !e.mood);
        expect(all.length, `seed ${seed} week ${wk}`).toBeLessThanOrEqual(1);
        if (wk < P.events.firstWeek) expect(all).toEqual([]);
        if (act.some(e => !e.good)) { expect(wk - lastBad).toBeGreaterThanOrEqual(P.events.spacing.badGapWeeks); lastBad = wk; }
      }
    }
  });
  it('the one roll deals no event on about P.events.noEventShare (0.2) of the weeks from week 10, and the sides in their weights (a statistical unit test of the roll)', () => {
    let weeks = 0, none = 0, bad = 0, good = 0, mood = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const w = starts(mid(seed, 9), 160);
      for (let wk = 10; wk <= 160; wk++) { weeks++; const e = w[wk]!.map(id => EVENT_BY_ID[id]!); if (!e.length) none++; else if (e[0]!.mood) mood++; else if (e[0]!.good) good++; else bad++; }
    }
    expect(none / weeks).toBeGreaterThan(0.17); expect(none / weeks).toBeLessThan(0.23);
    // the paper's closed form (balance.md R111): the bad side open on 1 / (1 + pb) of the weeks, pb = 0.8 x 0.3 / 0.95
    const { bad: sb, good: sg, mood: sm } = P.events.sides, e = 1 - P.events.noEventShare, pb = (e * sb) / (sb + sg + sm);
    expect(bad / weeks).toBeGreaterThan(pb / (1 + pb) - 0.03); expect(bad / weeks).toBeLessThan(pb / (1 + pb) + 0.03);
    const goodRate = (e * sg / (sb + sg + sm) + pb * (e * sg / (sg + sm))) / (1 + pb);
    expect(good / weeks).toBeGreaterThan(goodRate - 0.04); expect(good / weeks).toBeLessThan(goodRate + 0.04);
    expect(mood / weeks).toBeGreaterThan(0.13); expect(mood / weeks).toBeLessThan(0.23);
  });
  it('no calm (D-1131, D-1103 point 502): a hard week (a lost quest, an injury, debt) draws the same events as any week', () => {
    const ahead = (hard: boolean): string[] => {
      const out: string[] = [];
      for (let seed = 1; seed <= 120; seed++) {
        const s = mid(seed, 17);
        s.events.drawn = 19; // weeks to 19 drawn: the week-18 start draws week 20
        s.history = [{ week: 17 } as WeekLog];
        if (hard) { s.gold = -50; s.quest.run = { result: 'wipe', injuries: { [s.roster.mercs[0]!.id]: 1 } } as never; }
        s.week = 18; drawEvents(s, []);
        out.push(...(s.events.ahead ?? []).filter(p => p.week === 20).map(p => `${seed}:${p.id}`));
      }
      return out;
    };
    const hard = ahead(true);
    expect(hard).toEqual(ahead(false));
    expect(hard.filter(x => !EVENT_BY_ID[x.split(':')[1]!]!.good).length).toBeGreaterThan(10);
  });
  it('scarier is rarer and later: the type weights order the picks; -100% from week 20, the 4½★ catastrophe from 35 (D-1129, balance.md R110: 10 weeks a star)', () => {
    const count = (week: number, good: boolean): Record<string, number> => {
      const c: Record<string, number> = {}, s = mid(1, week);
      for (let i = 0; i < 2000; i++) { s.rng = seedRng(i + 1); const e = pickEvent(s, good, new Set()); if (e) c[e.key] = (c[e.key] ?? 0) + 1; }
      return c;
    };
    const late = count(40, false);
    const needs = (late.needDrain ?? 0) + (late.needDrainMild ?? 0); // point 946: the need drains split in a mild and a strong one
    expect(late.outputMild!).toBeGreaterThan(needs);
    expect(needs).toBeGreaterThan(late.regionBad!);
    expect(late.needDrainMild!).toBeGreaterThan(late.needDrain!);
    expect(late.regionBad!).toBeGreaterThan(late.bloodMoon!);
    expect(late.bloodMoon!).toBeGreaterThan(late.dreadFog!);
    expect(late.dreadFog!).toBeGreaterThan(late.outputDisaster!);
    expect(late.outputDisaster!).toBeGreaterThan(0);
    expect(count(19, false).outputHuge).toBeUndefined();
    expect(count(20, false).outputHuge).toBeGreaterThan(0);
    expect(count(34, false).outputDisaster).toBeUndefined();
    expect(count(9, true).outputStrong).toBeUndefined();
    expect(count(19, true).outputHuge).toBeUndefined();
    const g = count(40, true);
    expect(g.outputMild!).toBeGreaterThan(g.outputHuge!); // the good +100% is the occasional one
  });
  it('a bad event is drawn only as far ahead as its forecast reaches (a catastrophe never with one week to go)', () => {
    const s = mid(1, 40);
    for (let i = 0; i < 500; i++) { s.rng = seedRng(i + 1); expect(pickEvent(s, false, new Set(), 41, 1)?.key).not.toBe('outputDisaster'); expect(pickEvent(s, false, new Set(), 40, 0)).toBeNull(); }
  });
  it('fit: production events only on built buildings; thrall needs only with thralls; gifts need their room or a free cell (D-1178: a relic gift always fits); rarer tickets their Prestige tier', () => {
    const s = newGame({ seed: 1 }); // Dormitory, Work Yard, War Room; the Work Yard staffed
    s.base.output = { 'Work Yard': 3 };
    for (let i = 0; i < 400; i++) {
      s.rng = seedRng(i + 1);
      for (const good of [false, true]) {
        const e = pickEvent(s, good, new Set())!, k = e.condition?.effect;
        if (k?.kind === 'output') expect(k.building, e.id).toBe('Work Yard');
        expect(['drain', 'free', 'marketClosed'], e.id).not.toContain(k?.kind);
        expect(['free.captive', 'free.recruit.rare', 'free.recruit.top'], e.id).not.toContain(e.id);
      }
    }
    const m = mid(1, 40);
    expect(fit(m, EVENT_BY_ID['need.discipline.drain']!)).toBe(0); // no thralls held
    expect(fit(m, EVENT_BY_ID['market.closed']!, 40)).toBe(1);
    expect(fit(m, EVENT_BY_ID['market.closed']!, 45)).toBe(0); // a winter week: the Market is winter's answer for food
  });
  it("point 1287: a coming Market Closed is warned on the Market's own screens, never only in the paper", () => {
    const m = mid(1, 40);
    m.events = { ...m.events, active: [], past: [], ahead: [{ week: 41, id: 'market.closed', target: 'market', good: false }] };
    expect(marketClosing(m)).toBe(1);
    m.events.ahead = [{ week: 42, id: 'market.closed', target: 'market', good: false }];
    expect(marketClosing(m)).toBe(0); // its rumour is one week ahead: not out yet
    m.events.ahead = [];
    expect(marketClosing(m)).toBe(0);
  });
  playIt('determinism: the same seed and commands deal the same events; a saved state draws what the live one does', () => {
    const play = (): string[][] => {
      let s = newGame({ seed: 9 }), guard = 0;
      while (s.week <= 20 && guard++ < 9000) s = step(s, autoPick(s, choices(s))!.cmd).state; // D-1153 (point 635): to week 20, the random events start at week 10
      return s.history.map(h => h.events ?? []);
    };
    const a = play();
    expect(play()).toEqual(a);
    expect(a.flat().length).toBeGreaterThan(3);
    const s = mid(5, 29), saved = JSON.parse(JSON.stringify(s)) as GameState;
    expect(starts(saved, 40)).toEqual(starts(s, 40));
  });
});

describe('D-1126: conditions (one list; stacking, refresh, nothing below zero; the "why")', () => {
  it('different conditions add up and show by name; the CLI building card and the Conditions panel say why', () => {
    const s = mid(1, 40);
    force(s, 'out.mine.down.strong', 'out.mine.up.mild');
    expect(outputMult(s, 'Mine')).toBeCloseTo(0.6);
    expect(outputMult(s, 'Farm')).toBe(1);
    expect(outputWhy(s, 'Mine')).toBe('Shallow Vein +10%, Shaft Collapse −50%'); // the list's order: buffs, then debuffs
    const card = copy(s); card.phase = 'plan'; card.screen = { name: 'building', id: 'Mine', from: 'base' };
    expect(renderScreen(card, choices(card))).toContain('CONDITIONS on its goods: Shallow Vein +10%, Shaft Collapse −50% (its goods 2 → 1.2 at last week\'s work)');
    expect(conditionLines(s)).toEqual([
      'CONDITIONS (the buffs and debuffs in force, Year 4, Summer, week 2)',
      'Buffs:', '  Shallow Vein: Mine goods +10% · from Shallow Vein · this week',
      'Debuffs:', '  Shaft Collapse: Mine goods −50% · from Shaft Collapse · this week',
    ]);
  });
  it('the same condition again refreshes it (one line, the newer weeks); nothing drops below zero', () => {
    const s = mid(1, 40);
    s.events.past = [{ week: 38, id: 'out.mine.down.disaster', target: 'building:Mine', good: false }];
    expect(conditions(s).map(c => [c.name, c.from, c.to])).toEqual([['The Deep Collapse', 38, 41]]);
    force(s, 'out.mine.down.disaster', 'out.mine.down.huge'); // the catastrophe again this week, and Flooded Shafts
    expect(conditions(s).map(c => [c.name, c.from, c.to])).toEqual([['The Deep Collapse', 40, 43], ['Flooded Shafts', 40, 40]]); // refreshed to weeks 40-43
    expect(outputMult(s, 'Mine')).toBe(0); // −100% and −100%: never below zero
    // another system's condition (spawnCondition): the same id and target again refreshes it
    spawnCondition(s, 'danger.fog', 2, { source: 'a test' });
    spawnCondition(s, 'danger.fog', 3, { source: 'a test' });
    expect(s.events.conds).toEqual([{ id: 'danger.fog', week: 40, to: 42, source: 'a test' }]);
    expect(startHpShare(s)).toBe(0.5);
  });
  it('winter is the calendar\'s condition (Winter Comes); a relation event is the factions\'; moodlets are not conditions', () => {
    const s = newGame({ seed: 2 });
    s.week = 10;
    expect(conditions(s).map(c => [c.name, c.from, c.to, c.source])).toEqual([['Winter', 9, 11, 'Winter Comes']]);
    s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'rel1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 6, starts: 10, ends: 18 }] };
    expect(conditions(s).map(c => c.name)).toEqual(['War', 'Winter']);
    expect(Object.keys(CONDITIONS)).not.toContain('Raided');
  });
  it('Need Drain draws x2 and Need Met Free uses no stock (the conditions read by the baskets)', () => {
    const feed = (event: string | null, vegetables = 100): number => {
      const s = newGame({ seed: 3 });
      s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
      s.base.buildings['Mess Hall']!.jobs[0]!.workers = [s.roster.mercs[0]!.id];
      s.stock.vegetables = vegetables; s.stock.mushrooms = vegetables;
      if (event) force(s, event);
      const ev: GameEvent[] = [];
      runHomeWork(s, [], ev);
      const food = (): number => (s.stock.vegetables ?? 0) + (s.stock.mushrooms ?? 0), before = food();
      consumeNeeds(s, ev); setMorale(s, ev);
      return before - food();
    };
    const base = feed(null);
    expect(base).toBeGreaterThan(0);
    expect(feed('need.food.drain')).toBeCloseTo(base * P.events.drainMult);
    expect(feed('need.drink.drain')).toBeCloseTo(base);
    expect(feed('need.food.free', 0)).toBe(0);
    // D-1103 point 946: the mild pair, half again as much and half as much
    expect(feed('need.food.drain.mild')).toBeCloseTo(base * 1.5);
    expect(feed('need.food.free.mild')).toBeCloseTo(base * 0.5);
  });
  it('output: ±10 / ±50 / ±100% of the goods; the work itself (labour) is exempt', () => {
    const yard = (event?: string): { made: number; out: number } => {
      const s = newGame({ seed: 3 });
      s.base.buildings['Work Yard']!.jobs[0]!.workers = [s.roster.mercs[1]!.id];
      if (event) force(s, event);
      const lines = runHomeWork(s, [], []);
      return { made: lines.reduce((a, l) => a + (l.made.wood ?? 0), 0), out: s.base.output['Work Yard']! };
    };
    const base = yard();
    expect(yard('out.work yard.down.mild').made).toBeCloseTo(base.made * 0.9);
    expect(yard('out.work yard.down.strong').made).toBeCloseTo(base.made * 0.5);
    expect(yard('out.work yard.down.huge').made).toBe(0);
    expect(yard('out.work yard.up.huge').made).toBeCloseTo(base.made * 2);
    expect(yard('out.work yard.down.strong').out).toBeCloseTo(base.out);
  });
});

describe('D-1126: the quest conditions (all quests, and a region\'s by biome group)', () => {
  const at = (biome: string): string => (LOCATIONS as (typeof LOCATIONS[number] & { biome?: string })[]).find(l => l.biome === biome)!.dir;
  const card = (biome: string) => ({ place: { dir: at(biome) } } as Pick<Quest, 'place'>);
  it('a regional danger hits only its region\'s quests: foes and rewards +25%; a boon gold +25%; Blood Moon every quest', () => {
    const s = force(newGame({ seed: 8 }), 'region.north.bad', 'region.dry.good');
    expect(questStamp(s, card('tundra'))).toEqual({ foeMult: 1.25, rewardMult: 1.25, conds: ['Blizzard'] });
    expect(questStamp(s, card('taiga'))).toEqual({ foeMult: 1.25, rewardMult: 1.25, conds: ['Blizzard'] });
    expect(questStamp(s, card('desert'))).toEqual({ goldMult: 1.25, conds: ['Caravan Season'] });
    expect(questStamp(s, card('forest'))).toEqual({});
    force(s, 'danger.moon', 'region.north.bad');
    expect(questStamp(s, card('tundra'))).toEqual({ foeMult: 1.65, rewardMult: 1.65, conds: ['Blood Moon', 'Blizzard'] });
    expect(questStamp(s, card('marsh'))).toEqual({ foeMult: 1.4, rewardMult: 1.4, conds: ['Blood Moon'] });
  });
  it('D-1103 point 1012: a regional danger or boon puts a card of the week in its region (every region, 40 seeds; was 40% of boards)', () => {
    for (const r of REGIONS) for (const kind of ['bad', 'good']) for (let seed = 1; seed <= 40; seed++) {
      const b = makeBoard(force(newGame({ seed }), `region.${r.id}.${kind}`));
      expect(b.some(q => questRegion(q) === r.id), `${r.id} ${kind} seed ${seed}`).toBe(true);
      expect(new Set(b.map(q => q.place.dir)).size).toBe(b.length); // still no two cards at one LOCATION (point 338)
    }
  });
  it('on the board: every card of the region carries it (foes +25%, a bigger reward), every other card none', () => {
    let seen = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = newGame({ seed }); openHard(s);
      const hit = makeBoard(force(s, 'region.woods.bad'));
      hit.forEach(q => {
        const biome = (LOCATIONS as (typeof LOCATIONS[number] & { biome?: string })[]).find(l => l.dir === q.place.dir)!.biome!;
        const inWoods = ['forest', 'jungle'].includes(biome);
        expect(q.foeMult, `seed ${seed} ${biome}`).toBe(inWoods ? 1.25 : undefined);
        if (inWoods) { seen++; const f = q.nodes.findIndex(n => n.kind === 'fight'); expect(makeFoes(q, f)[0]!.hp).toBeGreaterThan(makeFoes({ ...q, foeMult: undefined }, f)[0]!.hp); } // D-1136: the same card without its condition (the two boards' draws part after a bigger reward)
      });
    }
    expect(seen).toBeGreaterThan(3);
  });
  it('Dread Fog: the squad starts a quest at half HP', () => {
    let s = force(newGame({ seed: 8 }), 'danger.fog');
    expect(startHpShare(s)).toBe(0.5);
    for (const id of ['q1', 'fill', 'ok', 'end']) { s = forPick(s, c => c.id === id); s = step(s, choices(s).find(c => c.id === id)!.cmd).state; }
    for (const id of s.quest.run!.squad) expect(s.quest.run!.hp[id]).toBe(Math.round(s.roster.mercs.find(x => x.id === id)!.hp * 0.5));
  });
});

describe('D-1126: postEvent, the one door (routed posters)', () => {
  it('a relationship notice goes to the next paper\'s In the company; a lane gift is news; a relation event\'s forecast a headline, Abroad', () => {
    const s = newGame({ seed: 7 }), [a, b] = s.roster.mercs as [Merc, Merc];
    postRelationshipNotice(s, 'friend', [a.id, b.id], 'a good time at the base');
    const rel: RelationEvent = { id: 'rel1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 1, starts: 5, ends: 13 };
    postRelation(s, rel, 'forecast', []);
    postEvent(s, { id: 'faction.gift.pull', poster: 'factions', class: 'news', star: 1, title: 'A gift from Elven Woods', line: 'Elven Woods sends a gift (favour 40): 90 wood (Common) + 8 gold.' });
    expect(s.events.log!.map(e => [e.poster, e.class, e.star, e.paper])).toEqual([['relations', 'notice', 2, 2], ['factions', 'headline', 3, 2], ['factions', 'news', 1, 2]]);
    s.week = 2;
    const p = paperView(s);
    expect(p.company).toEqual([`★★ ${a.name} and ${b.name} became friends (a good time at the base).`]);
    expect(p.front.map(f => f.title)).toEqual(['War between Elven Woods and Orc Horde']);
    expect(p.abroad[0]).toBe('Elven Woods and Orc Horde are heading for a war; it starts in week 5 and lasts to week 13. Both sides will bring combat quests.');
    expect(p.news.map(n => n.title)).toEqual(['A gift from Elven Woods']);
    expect(s.chronicle!.filter(e => e.kind === 'event').map(e => e.about?.name)).toEqual(['War between Elven Woods and Orc Horde', 'A gift from Elven Woods']); // the notice's memory is its tie
  });
});

describe('D-1126: the week\'s paper and the calendar', () => {
  /** Seed 7 at week 8: Shaft Collapse drawn for week 9 (rumoured at week 8), Blizzard for week 10, a war forecast; the Mine staffed. */
  const paperWeek = (): GameState => {
    const s = newGame({ seed: 7 });
    s.base.buildings.Mine = makeBuilding('Mine');
    s.base.buildings.Mine.jobs[0]!.workers = [s.roster.mercs[1]!.id];
    s.base.output.Mine = 2;
    s.stock.coal = 12;
    s.week = 7;
    s.events.drawn = 10;
    s.events.ahead = [{ week: 9, id: 'out.mine.down.strong', target: 'building:Mine', good: false }, { week: 10, id: 'region.north.bad', target: 'region:north', good: false }, { week: 10, id: 'free.goods', target: 'free:goods', good: true }];
    s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'rel5', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: 5, starts: 9, ends: 18 }] };
    s.week = 8; drawEvents(s, []);
    s.week = 9; drawEvents(s, []);
    return s;
  };
  it('the paper\'s sections at a seed (week 9: the headline with a merc\'s comment, this week with its answer, coming up, abroad)', () => {
    const s = paperWeek(), lines = paperLines(s), m = s.roster.mercs[1]!.name;
    expect(lines).toEqual([
      "THE WEEK'S PAPER · Year 1, Winter, week 1 (week 9)",
      aheadLine(s), // D-1147: the strip of the coming 12 weeks (its own test: events-part2's threat card)
      '',
      'FRONT PAGE',
      '  [BAD] Shaft Collapse ★★: The Mine is in real trouble this week: half of what it would make is gone.',
      `    ${m}: "The Mine will be slow this week. We can buy what we're short of."`,
      '  [BAD] Winter Comes ★★: The first snow falls. The fields, the pastures and the woods give no food until spring.',
      `    ${paperView(s).front[1]!.comment!.name}: "Winter's here. I hope we stored enough food."`,
      '',
      'THIS WEEK (the conditions in force)',
      '  + War: +0.5 of the two factions\' work a week (combat quests) (10 weeks left; from War between Elven Woods and Orc Horde)',
      '      Their quests and requests come more often (see the board, the Contracts Office and Factions).',
      '  - Shaft Collapse: Mine goods −50% (this week; from Shaft Collapse)',
      `      Your Mine is staffed by ${m}; stock 0 stone.`, // D-1136: the Mine's T1 good is stone; D-1139: the opening holds none (its lowest point: no Works building before the stall)
      '  - Winter: Farm: food goods −100%; the Market\'s food ×2 (3 weeks left; from Winter Comes)',
      paperView(s).thisWeek[2]!.answer.replace(/^/, '      '),
      '',
      'COMING UP (the next 6 weeks)',
      '  Y1 Winter 2 (next week): Blizzard: quests in the north (tundra, taiga): foes +25%, rewards +25%, 1 week',
      "  Y2 Spring 1 (in 3 weeks): Spring Returns: Winter's condition ends",
      '  Y2 Spring 1 (in 3 weeks): The New Year: Year 2 begins; Year 1 in review',
      '',
      'ABROAD',
      '  Running: War: Elven Woods and Orc Horde, weeks 9-18, 10 left. Both sides bring combat quests; a side\'s quest pays its faction 15% of a quest\'s budget (45% with a weird mod) as free favour and costs the other side 10% of a quest\'s budget (30% with a weird mod).',
      '',
      'IN THE COMPANY',
      '  Nothing new.',
    ]);
    expect(eventBanner(s).map(b => [b.tag, b.title, b.chips.map(c => c.text).join(' ')])).toEqual([['BAD', 'Shaft Collapse', 'Mine −50% 1 wk'], ['BAD', 'Winter Comes', "Farm food −100% Market food ×2 3 wk"]]); // D-1187: the winter chips name the gatherers and the Market's price
    expect(s.events.log!.find(e => e.id === 'rumour' && e.paper === 8)!.line).toBe('Word is, next week: Shaft Collapse (Mine goods −50%, 1 week).');
  });
  it('the calendar date strings: Year 1, Spring, week 2 at the start; 12-week years, four seasons of 3', () => {
    const s = newGame({ seed: 1 });
    expect([1, 2, 3, 8, 9, 11, 12, 35, 36].map(w => dateShort(s, w))).toEqual(['Y1 Spring 2', 'Y1 Spring 3', 'Y1 Summer 1', 'Y1 Autumn 3', 'Y1 Winter 1', 'Y1 Winter 3', 'Y2 Spring 1', 'Y3 Winter 3', 'Y4 Spring 1']);
    expect(dateText(s, 1)).toBe('Year 1, Spring, week 2');
    expect(dateText(s, 23)).toBe('Year 2, Winter, week 3');
  });
  it('the calendar view: 12 lines for the year, past weeks with their headline from the chronicle, the announced ahead, long spans', () => {
    const s = paperWeek(), lines = calendarLines(s);
    expect(lines).toHaveLength(13);
    expect(lines[0]).toBe('CALENDAR · Year 1 (Year 1, Winter, week 1, week 9) · next threat: Blizzard next week');
    expect(lines[1]).toBe('  Y1 Spring 1    (before the game)');
    expect(lines[10]).toBe('> Y1 Winter 1    week  9           headline: Shaft Collapse · War (weeks 9-18) · Winter (weeks 9-11)');
    expect(lines[11]).toBe('  Y1 Winter 2    week 10           coming: Blizzard: quests in the north (tundra, taiga): foes +25%, rewards +25%, 1 week · War (weeks 9-18) · Winter (weeks 9-11)');
    s.week = 11; s.chronicle!.push({ week: 9, kind: 'event', people: [], about: { ref: 'out.mine.down.strong', name: 'Shaft Collapse', star: 2 }, rarity: 2 });
    expect(yearView(s).cells.find(c => c.week === 9)!.headline).toBe('Shaft Collapse');
  });
  it('the New Year: the year\'s first paper leads with "Year N in review" (the year\'s rarest memories)', () => {
    const s = paperWeek();
    s.week = 10; drawEvents(s, []); s.week = 11; drawEvents(s, []); s.week = 12; drawEvents(s, []);
    const p = paperView(s);
    expect(p.date).toBe('Year 2, Spring, week 1');
    expect(p.review!.year).toBe(1);
    expect(p.review!.lines[0]).toMatch(/joined the company: a [\d½]+★/);
    expect(paperLines(s).slice(0, 5)).toEqual(["THE WEEK'S PAPER · Year 2, Spring, week 1 (week 12)", aheadLine(s), '', 'YEAR 1 IN REVIEW', `  ${p.review!.lines[0]}`]);
    expect(p.news.map(n => n.title)).toEqual(['Spring Returns']);
  });
});

describe('D-1131 (D-1103 point 505): the Windfall Cart pays one or two mercs\' WP as the Core Balancing Table reads it', () => {
  it('base WP x (1 + the row\'s Effectiveness) at the board\'s world level, x 1-2 rolled (was base WP at the raw rungs\' level)', () => {
    const cart = (lv: number): [number, number, string] => {
      const s = newGame({ seed: 1 });
      for (const m of s.roster.mercs) { m.level = lv; m.moraleLevel = lv; for (const k of Object.values(m.skills)) if (k) k.level = lv; }
      s.base.prestige.rungs = P.prestige.standings[lv - 1]![0]; s.base.prestige.held = s.base.prestige.homeHeld = tierAt(lv)!; // D-1103 point 1603: the level is the Prestige tier
      s.quest.pair = true; // D-1103 point 925: a company this far on has filled 5 manpower once (its easy squad is 2)
      s.rng = seedRng(7);
      // D-1136: the cart's good is one of the base's own goods (ownGoods: every line's build materials since FT-048), read off its note
      const note = dealNow(s, EVENT_BY_ID['free.goods']!, [])!, L = worldLevel(s), merc = workW(L) * (1 + effTarget(L));
      const [, qty, good] = /^(\d+) (.+) added to the stock\.$/.exec(note)!;
      const share = (Number(qty) * goodValue(good!)) / merc;
      expect(share, `Lv ${lv}`).toBeGreaterThanOrEqual(1 - 0.5 / merc); expect(share, `Lv ${lv}`).toBeLessThanOrEqual(2 + 0.5 / merc);
      return [L, Math.round(merc * 100) / 100, note];
    };
    expect(cart(9).slice(0, 2)).toEqual([9, 6.54]); // D-1103 points 1348-1355 (the paper re-derived, applied): was 6.7
    expect(cart(14).slice(0, 2)).toEqual([14, 13.71]); // D-1103 points 1348-1355: was 14.4; D-1179 (the paper re-derived: P.quest.worldPerRung 0.076 → 0.08, the Effectiveness row): was 15 / 16.48
  });
});
