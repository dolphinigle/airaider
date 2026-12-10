// D-0406, D-1126: the conditions as the player sees them on both UIs: Market Closed on the Market screens, and a need met free on
// the Needs screens and in the NOT SERVED warning. The GUI screens render to static markup (no DOM needed).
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
import { goodFamily, stallGoods } from '../src/engine/base';
import { BUILDINGS } from '../src/engine/data';

const force = (s: GameState, ...ids: string[]): GameState => { s.events.active = ids.map(id => ({ id, week: s.week })); return s; };
const gui = (C: typeof Market, s: GameState): string => {
  const cs = choices(s);
  return renderToStaticMarkup(createElement(C, { s, cs, send: () => {}, act: () => null, toast: () => {}, prefs: {} as never, setPrefs: () => {}, aiOn: false }));
};
const onScreen = (s: GameState, name: ScreenName): GameState => { const t = clone(s); t.screen = { name, from: 'base' }; return t; };

describe('D-1126: Market Closed on both UIs (D-1103 point 478: was Washed-Out Road; the Travelling Merchant is cut)', () => {
  const week = (closed: boolean): GameState => {
    const s = newGame({ seed: 4 });
    s.gold = 1000;
    s.base.buildings.Market = makeBuilding('Market');
    if (closed) force(s, 'market.closed');
    nextWeekQuest(s, []);
    return onScreen(s, 'market');
  };
  it('closed: no stall, no Buy choice; the GUI shows the Closed chip and the text UI says so', () => {
    const s = week(true);
    expect(stallGoods(s)).toEqual([]); // D-1138: the stall is read from the state; closed, it sells nothing
    expect(choices(s).some(c => c.cmd.t === 'buyGoods')).toBe(false);
    expect(gui(Market, s)).toContain('Market Closed');
    expect(renderScreen(s, choices(s))).toContain('MARKET CLOSED this week');
  });
  it("open: the stall's own wording (D-1122: no Trader; D-1138: goods only, any amount, its families) and its goods", () => {
    const t = week(false);
    expect(stallGoods(t).length).toBeGreaterThanOrEqual(3); // D-1103 point 1294: the basics (rations and wood)
    expect(gui(Market, t)).not.toContain('Needs the Trader');
    expect(renderScreen(t, choices(t))).toContain('Market stall: goods in any amount'); // D-1138
    // D-1103 point 1338 (the designer: "market classification should be based on production building instead of \"food and drink\""):
    // the stall lists by the building that makes each good, and only a building with a good on the list (a basic, or made once)
    const txt = renderScreen(t, choices(t)), fam = goodFamily('water')!;
    expect(BUILDINGS[fam]?.category).toMatch(/Gatherers|Workshops/);
    expect(txt).toContain(`  ${fam} T1: `);
    expect(txt).not.toContain('Food and Drink');
    expect(txt).not.toContain('LOCKED'); // week 1 makes no T2 good, so no locked tier is listed
    expect(renderScreen(t, choices(t))).not.toContain('not made yet'); // the designer: "dont bother telling which goods are not made yet"
    const buy = choices(t).find(c => c.cmd.t === 'buyGoods');
    expect(step(t, buy!.cmd).events.some(e => e.t === 'error')).toBe(false);
  });
});

describe('D-0406: a need met free on the Needs screens and the warnings', () => {
  const freeWeek = (): GameState => {
    const s = newGame({ seed: 5 });
    s.base.research.push('Mess Hall');
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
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
    expect(out).toContain('CONDITION: Feast Day (Food met free'); // D-1126: the condition by name (the why)
    expect(out).not.toMatch(/Food · Mess Hall: NOT SERVING/);
  });
  it('NOT SERVED never shows for want of a worker (D-0495), with or without the event that meets the need free', () => {
    const s = freeWeek();
    const endNote = (t: GameState): string => (choices(onScreen(t, 'base')).find(c => c.cmd.t === 'endWeek')?.label ?? '');
    expect(endNote(s)).not.toContain('NOT SERVED');
    expect(endNote(force(clone(s), 'need.food.free'))).not.toContain('NOT SERVED: Food');
  });
});

describe('D-1103 point 1339: a quest from a conflict is marked on both UIs', () => {
  it('the poster flag, the tab and the text board name the two sides; a plain faction quest has none', async () => {
    const { Board } = await import('../src/web/screens/Board');
    const { FACTIONS } = await import('../src/engine/data/factions');
    const s = onScreen(newGame({ seed: 4 }), 'board');
    const [a, b] = FACTIONS, q = s.quest.board[0]!;
    s.factions = { lanes: {}, blueprints: [], relations: [{ id: 'r', a: a!.id, b: b!.id, kind: 'military', stance: 'conflict', announced: 1, starts: 1, ends: 99 }] };
    q.faction = { id: a!.id, envoy: 'x', event: 'r', favour: { [a!.id]: 3, [b!.id]: -2 } };
    const html = gui(Board as unknown as typeof Market, s), txt = renderScreen(s, choices(s));
    expect(html).toContain('data-testid="conflict-mark"');
    expect(html).toContain(`vs ${b!.name}`);
    expect(txt).toContain(`CONFLICT (War): ${a!.name} against ${b!.name}`);
    q.faction = { id: a!.id, envoy: 'x', favour: { [a!.id]: 3 } };
    expect(gui(Board as unknown as typeof Market, s)).not.toContain('conflict-mark');
    expect(renderScreen(s, choices(s))).not.toContain('CONFLICT');
  });
});
