// D-0603 key events (the milestones; events.md "Key events"; D-1126, the Event list's milestones, D-1103 points 478-479: Market Day cut,
// The Embassy Opens added): once a game, the week after the milestone (the building first stands), on top of the week's draw; each a
// 3★ headline posted through postEvent.
import { describe, expect, it } from 'vitest';
import { P, bannerLines, choices, eventBanner, newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { EVENT_BY_ID, KEY_EVENTS } from '../src/engine/events';
import { favour } from '../src/engine/factions';
import { drawEvents } from '../src/engine/events/director';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState } from '../src/engine/types';
import { FIXED_EVENTS, keyTelling, winterTelling } from '../src/engine/events/fixed';
import { KEY_EVENTS as KEYS } from '../src/engine/events/data';

/** Resolve this week (nobody away) and start the next, as leaving the report does. */
function nextWeek(s: GameState, ev: GameEvent[] = []): GameState {
  resolveWeek(s, [], ev);
  s.phase = 'report';
  startNextWeek(s, ev);
  return s;
}
const keysIn = (s: GameState): string[] => s.events.active.map(a => a.id).filter(id => id.startsWith('key.'));
const text = (s: GameState): string => renderScreen(s, choices(s));
const ordinary = (s: GameState): string[] => s.events.active.map(a => a.id).filter(id => !id.startsWith('key.'));

describe('D-0603, D-1126: the milestones', () => {
  it('the table: each row has a milestone, is a 3★ headline and is never in the weekly draw', () => {
    expect(KEY_EVENTS.map(k => k.id)).toEqual(['key.inn', 'key.warehouse', 'key.embassy', 'key.prison']); // point 1218: the Prison's // D-0970: the Warehouse's; point 479: Market Day cut; point 478: the Embassy's
    for (const k of KEY_EVENTS) { expect(EVENT_BY_ID[k.id]).toBe(k); expect([k.star, k.class]).toEqual([3, 'headline']); }
  });

  it('the Inn: the week after it first stands two free recruit Strangers arrive, once; never again (rebuilt, later weeks)', () => {
    const s = newGame({ seed: 3 });
    s.week = 8;
    s.base.buildings.Inn = makeBuilding('Inn'); // built in week 8
    expect(keysIn(s)).toEqual([]);
    const t0 = s.roster.tickets.length, ev: GameEvent[] = [];
    nextWeek(s, ev);
    expect(s.week).toBe(9);
    expect(keysIn(s)).toEqual(['key.inn']);
    const fresh = s.roster.tickets.slice(t0).filter(t => t.kind === 'recruit');
    expect(fresh.length).toBeGreaterThanOrEqual(2); // the Inn's own Strangers may come too; two came free with the event
    expect(s.events.active.find(a => a.id === 'key.inn')!.note).toMatch(/^2 free recruits: .+; .+ \(see Unknowns\)\.$/);
    expect(s.events.keysDone).toContain('key.inn');
    expect(ev.some(e => e.t === 'event' && e.event === 'key.inn')).toBe(true);
    // the popup, the text UI, the paper and the report show it like a drawn event
    const told = keyTelling(s, 'key.inn')!; // D-1103 point 1621: this game's telling
    expect(eventBanner(s).find(b => b.id === 'key.inn')!).toMatchObject({ title: told.t, pic: `${told.id}-t1` });
    expect(eventBanner(s).find(b => b.id === 'key.inn')!.chips[0]!.text).toBe('+2 recruits');
    expect(bannerLines(s).some(l => l.startsWith(`[GOOD] ${told.t}:`))).toBe(true);
    expect(text(s)).toContain(told.t);
    expect(s.chronicle!.some(e => e.kind === 'event' && e.about?.ref === 'key.inn' && e.rarity === 4)).toBe(true); // its memory: 3★ is Rare (D-1121 starTier)
    resolveWeek(s, [], []);
    expect(s.report!.events).toContain('The Inn Opens'); // the report's chip names the event itself
    // never again: later weeks, or the Inn torn down and built again
    s.phase = 'report'; startNextWeek(s, []);
    expect(keysIn(s)).toEqual([]);
    delete s.base.buildings.Inn; nextWeek(s);
    s.base.buildings.Inn = makeBuilding('Inn'); nextWeek(s);
    for (let i = 0; i < 4; i++) { nextWeek(s); expect(keysIn(s)).toEqual([]); }
  });

  it('the Embassy: +10 favour with the faction of the race most of the mercs are (seed 6: two northerners and an orc: the Northern Jarldom)', () => {
    const s = newGame({ seed: 6 }); // D-1103 point 1628: was seed 8; point 1200: the main-skill tie moved the stream (was an orc); D-1237: the RNG stream moved (no wanted Type; was a westerner); D-1179: was seed 3's two easterners
    expect(s.roster.mercs.map(m => m.traits.find(t => t.kind === 'race')!.name).sort()).toEqual(['northerner', 'northerner', 'orc']);
    s.week = 12;
    s.base.buildings.Embassy = makeBuilding('Embassy');
    nextWeek(s);
    expect(keysIn(s)).toEqual(['key.embassy']);
    expect(favour(s, 'jarldom')).toBe(P.events.embassyFavour);
    expect(favour(s, 'woods')).toBe(0);
    expect(s.events.active.find(a => a.id === 'key.embassy')!.note).toBe('Northern Jarldom favour +10 (The Embassy Opens): 0 → 10.');
    nextWeek(s);
    expect(keysIn(s)).toEqual([]);
  });

  // D-1153 (D-1103 point 635): a milestone is the player's own doing, so it comes on top of the one random roll and before week 10 too
  // (was: week 3's scripted good event beside it, gone with the scripted weeks)
  it('D-1103 point 1540 (the E-0516 list, P.events.list): a milestone takes the week\'s slot, so no list event comes beside it', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const t = newGame({ seed });
      t.week = 11;
      t.base.buildings.Inn = makeBuilding('Inn');
      nextWeek(t);
      expect(keysIn(t)).toEqual(['key.inn']);
      expect((t.events.log ?? []).filter(p => p.week === t.week && p.poster === 'director')).toEqual([]);
    }
  });

  it('(the old director, P.events.list off) a milestone fires before week 10 with no random event; from week 10 it comes on top of at most one, never on its target', () => {
    const was = P.events.list;
    P.events.list = false;
    try { oldDirector(); } finally { P.events.list = was; }
  });
});
function oldDirector(): void {
  {
    const s = newGame({ seed: 2 });
    s.week = 2;
    s.base.buildings.Inn = makeBuilding('Inn');
    s.base.buildings.Warehouse = makeBuilding('Warehouse');
    nextWeek(s);
    expect(keysIn(s)).toEqual(['key.inn']); // D-1103 point 1604: one a week, the next waits its turn
    expect(ordinary(s)).toEqual([]);
    nextWeek(s);
    expect(keysIn(s)).toEqual(['key.warehouse']);
    let both = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const t = newGame({ seed });
      t.week = 11;
      t.base.buildings.Inn = makeBuilding('Inn');
      nextWeek(t);
      expect(keysIn(t)).toEqual(['key.inn']);
      expect(ordinary(t).length).toBeLessThanOrEqual(1);
      if (ordinary(t).length) { both++; expect(EVENT_BY_ID[ordinary(t)[0]!]!.target).not.toBe('free:recruit'); }
    }
    expect(both).toBeGreaterThan(10);
  }
}
describe('D-1103 point 1218: The Prison Opens', () => {
  it('the week after the Prison first stands, one 1★ captive Unknown arrives free, once', () => {
    const s = newGame({ seed: 3 });
    s.week = 8;
    s.base.buildings.Prison = makeBuilding('Prison');
    const t0 = s.roster.tickets.length;
    nextWeek(s);
    expect(keysIn(s)).toContain('key.prison');
    const got = s.roster.tickets.slice(t0).filter(t => t.kind === 'captive');
    expect(got.some(t => t.star === 1)).toBe(true);
    expect(s.events.active.find(a => a.id === 'key.prison')!.note).toMatch(/^Free captive Unknown: .+ \(see Unknowns\)\.$/);
    expect(eventBanner(s).find(b => b.id === 'key.prison')!.chips[0]!.text).toBe('+1 captive');
    for (let i = 0; i < 3; i++) { nextWeek(s); expect(keysIn(s)).not.toContain('key.prison'); }
  });
});

describe('D-1103 point 1621: the fixed events are told several ways', () => {
  it('each opening has four tellings, games differ, one game keeps its own; the Embassy names its faction, the Warehouse explains the Inventory', () => {
    for (const k of KEYS) {
      expect(FIXED_EVENTS[k.id]).toHaveLength(4);
      const seen = new Set(Array.from({ length: 40 }, (_, i) => keyTelling(newGame({ seed: i + 1 }), k.id)!.id));
      expect(seen.size).toBe(4);
      const s = newGame({ seed: 3 });
      s.week = 8;
      s.base.buildings[k.milestone.built] = makeBuilding(k.milestone.built);
      nextWeek(s);
      const e = s.events.log!.find(p => p.id === k.id)!;
      expect(e.title).toBe(keyTelling(s, k.id)!.t);
      expect(e.line).not.toContain('{');
      if (k.id === 'key.warehouse') expect(e.line).toContain('The Inventory holds your consumables now');
      if (k.id === 'key.embassy') expect(e.line).toContain(/^(.+) favour/.exec(e.gave!)![1]!);
    }
  });
  it('winter is a news item with its own picture; none comes again until all eight were shown', () => {
    const s = newGame({ seed: 5 }), ids: string[] = [];
    for (let y = 0; y < 8; y++) { s.week = 9 + y * P.calendar.yearWeeks; ids.push(winterTelling(s).id); }
    expect(new Set(ids).size).toBe(8);
    s.week = 9; drawEvents(s, []);
    expect(s.events.log!.find(e => e.id === 'cal.winter')).toMatchObject({ class: 'news', title: winterTelling(s).t, pic: `${winterTelling(s).id}-t1` });
  });
});
