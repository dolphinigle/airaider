// D-0406: the event effects as the player sees them on both UIs (the engine tests alone let the GUI Market hide the Merchant's
// stall unnoticed): the Travelling Merchant's stall with no Market built, its wording with a Market and no Trader, and a need
// met free on the Needs screens and in the NOT SERVED warning. The GUI screens render to static markup (no DOM needed).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';
import { clone } from '../src/engine/util';
import { renderScreen } from '../src/cli/screen';
import { Market } from '../src/web/screens/Market';
import { Needs } from '../src/web/screens/Needs';
import type { GameState, ScreenName } from '../src/engine/types';

const force = (s: GameState, ...ids: string[]): GameState => { s.events.active = ids.map(id => ({ id, week: s.week })); return s; };
const gui = (C: typeof Market, s: GameState): string => {
  const cs = choices(s);
  return renderToStaticMarkup(createElement(C, { s, cs, send: () => {}, act: () => null, toast: () => {}, prefs: {} as never, setPrefs: () => {}, aiOn: false }));
};
const onScreen = (s: GameState, name: ScreenName): GameState => { const t = clone(s); t.screen = { name, from: 'base' }; return t; };

describe('D-0406: the Travelling Merchant on both UIs', () => {
  const merchantWeek = (market: boolean, trader: boolean): GameState => {
    const s = newGame({ seed: 4 });
    s.gold = 1000; // the wares affordable whatever the opening's gold (D-1045 moved it)
    if (market) s.base.buildings.Market = makeBuilding('Market', 3);
    if (market && !trader) s.base.buildings.Market!.jobs[0]!.workers = [];
    force(s, 'market.merchant'); nextWeekQuest(s, []);
    return onScreen(s, 'market');
  };
  it('no Market built: the GUI shows the stall and a Buy button per ware', () => {
    const s = merchantWeek(false, false);
    expect(s.base.buildings.Market).toBeUndefined();
    expect(s.quest.market.length).toBeGreaterThan(5);
    const html = gui(Market, s);
    expect(html).toContain('Travelling Merchant');
    expect(html).toContain('every ware sells this week, no Trader needed'); // the head chip's tip (D-0493: the stall's sentence is a tip)
    expect((html.match(/Buy [^"]* for \d+ gold/g) ?? []).length).toBeGreaterThanOrEqual(1);
    expect(html).not.toContain('small stock only');
  });
  it('no Market built: the text UI lists the wares and names the Merchant', () => {
    const s = merchantWeek(false, false), out = renderScreen(s, choices(s));
    expect(out).toContain("Travelling Merchant's stall");
    expect(out).toContain('1. ');
    expect(out).not.toContain('small stock only');
  });
  it('a Market with no Trader: neither UI says "small stock only" that week', () => {
    const s = merchantWeek(true, false);
    const html = gui(Market, s), out = renderScreen(s, choices(s));
    expect(html).not.toContain('small stock only');
    expect(html).not.toContain('Without a Trader only the small stock sells');
    expect(out).not.toContain('small stock only');
    expect(out).toContain("Travelling Merchant's stall");
  });
  it('without the event the old wording stays', () => {
    const s = newGame({ seed: 4 });
    s.base.buildings.Market = makeBuilding('Market', 3); s.base.buildings.Market.jobs[0]!.workers = [];
    nextWeekQuest(s, []);
    const t = onScreen(s, 'market');
    expect(gui(Market, t)).toContain('Needs the Trader'); // D-0493: the Trader's wares under one 🔒 banner
    expect(renderScreen(t, choices(t))).toContain('Strangers turn up rarely without a Trader, often with one'); // D-0795
  });
  it('a ware can be bought with no Market built (the Buy choice exists)', () => {
    const s = merchantWeek(false, false), buy = choices(s).find(c => c.cmd.t === 'buyWare');
    expect(buy).toBeTruthy();
    const r = step(s, buy!.cmd);
    expect(r.events.some(e => e.t === 'error')).toBe(false);
  });
});

describe('D-0406: a need met free on the Needs screens and the warnings', () => {
  const freeWeek = (): GameState => {
    const s = newGame({ seed: 5 });
    s.base.research.push('Mess Hall');
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
    s.base.buildings['Mess Hall'].jobs.forEach(j => { j.workers = []; });
    s.base.output['Mess Hall'] = 0;
    return s;
  };
  it('GUI Needs says the need is met free, and shows the drain', () => {
    const s = freeWeek();
    expect(gui(Needs, onScreen(s, 'needs'))).not.toContain('met free');
    const f = force(clone(s), 'need.food.free'), d = force(clone(s), 'need.food.drain');
    const html = gui(Needs, onScreen(f, 'needs'));
    expect(html).toContain('met free by the week&#x27;s event');
    expect(html).not.toContain('no worker home');
    expect(gui(Needs, onScreen(d, 'needs'))).toContain('this week&#x27;s event: draws ×2');
  });
  it('text Needs says met free and not NOT SERVING', () => {
    const f = force(freeWeek(), 'need.food.free'), out = renderScreen(onScreen(f, 'needs'), choices(f));
    expect(out).toContain('met free by the event');
    expect(out).not.toMatch(/Food · Mess Hall: NOT SERVING/);
  });
  it('NOT SERVED never shows for want of a worker (D-0495), with or without the event that meets the need free', () => {
    const s = freeWeek();
    const endNote = (t: GameState): string => (choices(onScreen(t, 'base')).find(c => c.cmd.t === 'endWeek')?.label ?? '');
    expect(endNote(s)).not.toContain('NOT SERVED');
    expect(endNote(force(clone(s), 'need.food.free'))).not.toContain('NOT SERVED: Food');
  });
});
