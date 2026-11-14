// D-0544 (the designer, 2026-11-11: "level up should be automatic"): at End week, after the week's wages, every merc and thrall
// whose XP bar is full and whose Morale (Terror) meets the next level's need levels up through the click's own levelUp; the report
// records it (xp[id].leveled) and both UIs show it.
import { describe, expect, it } from 'vitest';
import { P, choices, maxHp, newGame, step, wage, xpToNext } from '../src/engine';
import { autoLevelUps } from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';
import { makeBuilding } from '../src/engine/base';
import { clone } from '../src/engine/util';
import { renderScreen } from '../src/cli/screen';
import type { GameState } from '../src/engine/types';

/** A fresh game with a Mess Hall serving vegetables, so the week's Morale is not under 0 (D-0495: unstaffed serves). */
function fed(): GameState {
  const s = newGame({ seed: 7 });
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50;
  return s;
}

describe('automatic level-ups (D-0544)', () => {
  it('a full bar with enough Morale levels on End week and the report says so; one held by Morale does not', () => {
    const s = fed(), [a, b] = s.roster.mercs as [GameState['roster']['mercs'][0], GameState['roster']['mercs'][0]];
    a.xp = xpToNext(a);                               // Lv 2 needs Morale 0
    b.level = 9; b.xp = xpToNext(b);                  // Lv 10 needs Morale 18: far short in week 1
    const wages0 = s.roster.mercs.reduce((n, m) => n + wage(m), 0);
    resolveWeek(s, [], []);
    expect(a.level).toBe(2);
    expect(a.xp).toBe(0);
    expect(s.report!.xp![a.id]).toMatchObject({ leveled: { from: 1, to: 2 }, need: xpToNext(a) });
    expect(b.level).toBe(9);
    expect(s.report!.xp![b.id]!.leveled).toBeUndefined();
    expect(s.report!.notes!.find(n => n.unit === b.id)?.kind).toBe('held'); // D-0607: a held merc always speaks
    expect(s.report!.wages).toBe(wages0);             // this week's wages at the old level; the new wage starts next week
    expect(s.report!.notes!.map(n => n.unit)).toContain(a.id); // a level-up ranks top (D-0600)
    expect(s.tally.levelUp).toBe(1);
  });

  it('Morale exactly at the need levels; one short does not (the click\'s gate)', () => {
    const s = fed(), m = s.roster.mercs[0]!;
    m.level = 4; m.xp = xpToNext(m); m.morale = P.morale.forLevel[5]! - 0.1;
    expect(autoLevelUps(s, [])).toEqual({});
    m.morale = P.morale.forLevel[5]!;
    expect(autoLevelUps(s, [])).toEqual({ [m.id]: { from: 4, to: 5 } });
  });

  it('does what the click does: the same level, XP, HP, wage and events', () => {
    const s = fed(), m = s.roster.mercs[0]!;
    m.level = 4; m.xp = xpToNext(m); m.morale = 1e3; m.moraleLevel = 20;
    const click = step({ ...clone(s), screen: { name: 'roster', from: 'base' } }, { t: 'levelUp', unit: m.id });
    const auto = clone(s), ev: Parameters<typeof autoLevelUps>[1] = [];
    autoLevelUps(auto, ev);
    const c = click.state.roster.mercs[0]!, u = auto.roster.mercs[0]!;
    expect(u).toEqual(c);
    expect([u.level, wage(u), maxHp(u)]).toEqual([5, wage(c), maxHp(c)]);
    expect(ev.map(e => e.t)).toEqual(click.events.map(e => e.t));
  });

  it('a second level in the same week only if the existing rule allows it (the bar holds one level, D-0390)', () => {
    const s = fed(), m = s.roster.mercs[0]!;
    m.level = 1; m.xp = 1e6; m.morale = 1e3;          // more XP than the bar can hold (never from play): the loop follows canLevelUp
    const up = autoLevelUps(s, [])[m.id]!;
    expect(up.from).toBe(1);
    expect(up.to).toBeGreaterThan(2);
    expect(m.xp).toBeLessThan(xpToNext(m));
  });

  it('nothing is ready to click after End week, and the text report prints one line per level-up', () => {
    const s = fed(), a = s.roster.mercs[0]!;
    a.xp = xpToNext(a);
    s.phase = 'plan'; s.screen = { name: 'base' };
    const r = step(s, { t: 'endWeek' }).state;
    expect(r.phase).toBe('report');
    expect(r.report!.xp![a.id]!.leveled).toEqual({ from: 1, to: 2 });
    expect(choices({ ...r, phase: 'plan', screen: { name: 'roster', from: 'base' } }).some(c => c.cmd.t === 'levelUp')).toBe(false);
    const text = renderScreen(r, choices(r));
    expect(text).toContain(`${a.name}: level 1 → 2`);
    expect(text).toContain('⤒ 1 levelled up');
  });
});
