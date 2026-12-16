// D-1103 point 612 (the designer's): a Prestige-short week (in use over held, which scales Morale and Terror since point 1291; or held under a paid manpower rung, D-1076)
// spends one week of a grace pool, and that week nothing dims and no manpower falls. The pool holds 3 weeks, starts full, and gets one
// week back every 12 weeks. Read once a week at the week's recount; a preview reads it on its copy and never moves the real pool.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, prestigeBar, previewWeek } from '../src/engine';
import { graceView, manpowerAt, manpowerLimit, recountPrestige } from '../src/engine/base';
import { prestigeShare } from '../src/engine/base/rules';
import { resolveWeek } from '../src/engine/week';
import { header } from '../src/cli/screen';
import type { GameEvent, GameState } from '../src/engine/types';

function game(): GameState {
  const s = newGame({ seed: 3 });
  s.phase = 'plan'; s.screen = { name: 'base' };
  return s;
}
/** An entry holding far more Prestige than the base holds: in use over held, so it would dim. */
function overspend(s: GameState): void {
  s.base.prestige.entries.push({ id: 'test', kind: 'upgrade', building: 'Smithy', node: null, label: 'Test upgrade', cost: 500, disabled: false, eff: 1, week: s.week });
}
/** One week's recount, as resolveWeek's step 3b runs it, at week `w`. */
function week(s: GameState, w: number, ev: GameEvent[] = []): GameEvent[] {
  s.week = w;
  recountPrestige(s, ev, true);
  return ev;
}
const g = (s: GameState) => s.base.prestige.grace!;
const entry = (s: GameState) => s.base.prestige.entries.find(e => e.id === 'test')!;

describe('D-1103 point 612: the Prestige grace pool', () => {
  it('the designer\'s numbers; the pool starts full and both UIs show it', () => {
    expect(P.prestige.grace).toEqual({ weeks: 3, refillWeeks: 12 });
    const s = game();
    expect(g(s)).toMatchObject({ left: 3, on: false });
    expect(graceView(s).text).toBe('grace 3/3');
    expect(header(s)).toContain('grace 3/3');
    expect(prestigeBar(s).grace).toMatchObject({ left: 3, weeks: 3, text: 'grace 3/3', coming: null });
  });

  it('a week short of Prestige spends one week: nothing dims, and the report says so', () => {
    const s = game();
    overspend(s);
    const ev = week(s, 2);
    expect(g(s)).toMatchObject({ left: 2, on: true, week: 2 });
    expect(entry(s).eff).toBe(1);
    expect(ev.map(e => e.text)).toContain('Prestige short: grace 2 of 3 weeks left (no Morale or Terror lost, the manpower limit holds this week).');
    expect(header(s)).toContain('grace 2/3 (on grace this week)');
  });

  it('one spend a week, however often the recount runs', () => {
    const s = game();
    overspend(s);
    week(s, 2); week(s, 2);
    expect(g(s).left).toBe(2);
    recountPrestige(s, []); // the opening's recount (no week read) spends nothing either
    expect(g(s).left).toBe(2);
  });

  it('three short weeks empty it; the fourth scales Morale and Terror (D-1103 point 1291: nothing dims)', () => {
    const s = game();
    overspend(s);
    for (const w of [2, 3, 4]) { week(s, w); expect(prestigeShare(s)).toBe(1); }
    expect(g(s)).toMatchObject({ left: 0, on: true });
    const ev = week(s, 5);
    expect(g(s)).toMatchObject({ left: 0, on: false });
    expect(entry(s).eff).toBe(1);
    const share = prestigeShare(s);
    expect(share).toBeLessThan(1);
    expect(ev.map(e => e.text)).toContain(`Prestige short: no grace left (0 of 3; one week back every 12 weeks): Morale and Terror fall to ${Math.round(share * 100)}%.`);
  });

  it('held under a paid manpower rung: the limit holds on grace and falls once the pool is empty', () => {
    const s = game();
    const R = P.prestige.ladder.recruitRung; // D-1103 point 1365: the first +1 is the recruit's rung
    s.base.prestige.rungs = R + 1; // rungs 0..R paid; the starting base holds far under their Prestige
    expect(manpowerAt(R + 1)).toBeGreaterThan(manpowerAt(R));
    week(s, 2);
    expect(g(s)).toMatchObject({ left: 2, on: true });
    expect(manpowerLimit(s)).toBe(manpowerAt(R + 1));
    week(s, 3); week(s, 4);
    expect(manpowerLimit(s)).toBe(manpowerAt(R + 1));
    const ev = week(s, 5);
    expect(manpowerLimit(s)).toBe(manpowerAt(0));
    expect(ev.map(e => e.text)).toContain(`Prestige short: no grace left (0 of 3; one week back every 12 weeks): the manpower limit falls to ${manpowerAt(0)}.`);
  });

  it('a week that is not short spends nothing', () => {
    const s = game();
    week(s, 2); week(s, 3);
    expect(g(s)).toMatchObject({ left: 3, on: false });
  });

  it('one week back every 12 weeks, capped at 3', () => {
    const s = game();
    g(s).left = 0;
    week(s, 11); expect(g(s).left).toBe(0);
    week(s, 12); expect(g(s).left).toBe(1);
    week(s, 13); expect(g(s).left).toBe(1);
    week(s, 24); expect(g(s).left).toBe(2);
    week(s, 36); expect(g(s).left).toBe(3);
    week(s, 48); expect(g(s).left).toBe(3);
  });

  it('a refill week that is short gets its week back first, then spends it', () => {
    const s = game();
    g(s).left = 0;
    overspend(s);
    week(s, 12);
    expect(g(s)).toMatchObject({ left: 0, on: true });
    expect(entry(s).eff).toBe(1);
  });

  it('a preview shows the spend and never moves the pool; End week warns (text UI and GUI read the same line)', () => {
    const s = game();
    overspend(s);
    const line = 'Prestige short: grace 2 of 3 weeks left (no Morale or Terror lost, the manpower limit holds this week)';
    expect(previewWeek(s).grace).toBe(line);
    expect(prestigeBar(s).grace.coming).toBe(line);
    expect(choices(s).find(c => c.id === 'end')!.label).toContain(line);
    expect(g(s)).toMatchObject({ left: 3, on: false, week: 0 });
    expect(previewWeek(s).prestige.dims).toEqual([]); // on grace, the projection dims nothing
  });

  it('the week resolved spends it once and the report carries the line', () => {
    const s = game();
    overspend(s);
    const ev: GameEvent[] = [];
    resolveWeek(s, [], ev);
    expect(g(s)).toMatchObject({ left: 2, on: true, week: s.week });
    expect(s.report!.lines).toContain('Prestige short: grace 2 of 3 weeks left (no Morale or Terror lost, the manpower limit holds this week).');
    expect(entry(s).eff).toBe(1);
  });
});
