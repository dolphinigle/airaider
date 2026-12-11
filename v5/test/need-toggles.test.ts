// D-1103 point 1392: the Morale screen's need items list (on / partial / off, what each gives); point 1393: a merc's mood list a row a need.
import { expect, it } from 'vitest';
import { playDescribe } from './play';
import { choices, futureNeedItems, moraleSources, needToggles, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { renderScreen } from '../src/cli/screen';
import type { GameState } from '../src/engine/types';

let cache: GameState | undefined; // D-1103 point 1423: played only with PLAYTHROUGH=1
const game = (): GameState => (cache ??= (() => {
  let s: GameState = newGame({ seed: 7 });
  for (let k = 0; k < 20000 && s.week < 24; k++) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
  return s;
})());

playDescribe('D-1103 point 1392: need items list', () => {
  it('lists every item its building has, the fixed ones never off, the gives under the full share', () => {
    const rows = needToggles(game());
    expect(rows.length).toBeGreaterThan(3);
    for (const r of rows) {
      expect(['on', 'partial', 'off']).toContain(r.state);
      if (r.fixed) expect(r.state).not.toBe('off');
      expect(r.gives).toBeLessThanOrEqual(r.full + 0.05);
      if (r.state === 'on') expect(r.got).toBe(r.total);
      if (r.state === 'partial') expect(r.why).toBeTruthy();
    }
  });
  it('a toggle switched off on its building is off and gives nothing', () => {
    const s = structuredClone(game()) as GameState;
    const r = needToggles(s).find(x => !x.fixed);
    expect(r).toBeTruthy();
    const b = s.base.buildings[r!.building]!, node = Object.keys(b.nodes).find(id => id.endsWith(`:${r!.label}`))!;
    b.toggles[node] = false;
    const after = needToggles(s).find(x => x.need === r!.need && x.label === r!.label)!;
    expect(after.state).toBe('off');
    expect(after.gives).toBe(0);
  });
  it('the text UI lists the items on the needs screen', () => {
    const s = { ...game(), screen: { name: 'needs' as const } };
    expect(renderScreen(s, choices(s))).toMatch(/Items \(\d+ on, \d+ partial, \d+ off\):/);
  });
});

playDescribe('D-1103 point 1393: a merc mood list row a need', () => {
  it('one need row a need, from its goods', () => {
    for (const m of game().roster.mercs) {
      const needs = moraleSources(game(), m).rows.filter(r => r.kind === 'need').map(r => r.need ?? r.label);
      expect(new Set(needs).size).toBe(needs.length);
    }
    const r = moraleSources(game(), game().roster.mercs[0]!).rows.find(x => x.kind === 'need' && x.value > 0.05 && x.goods?.length);
    expect(r).toBeTruthy();
    expect(r!.tip.some(t => /\(from /.test(t))).toBe(true);
  });
});

playDescribe('D-1103 point 1405: future need items', () => {
  it('lists every item not had yet, never one the list has, each with its whole share and what opens it; both screens in the text UI', () => {
    for (const who of ['mercs', 'thralls'] as const) {
      const had = new Set(needToggles(game(), who).map(r => `${r.need}/${r.label}`)), fu = futureNeedItems(game(), who);
      for (const r of fu) {
        expect(had.has(`${r.need}/${r.label}`)).toBe(false);
        expect(r.full).toBeGreaterThan(0);
        expect(r.how).toMatch(/^(build|raise|buy) /);
      }
    }
    const fresh = newGame({ seed: 7 });
    expect(futureNeedItems(fresh).length).toBeGreaterThan(futureNeedItems(game()).length);
    expect(futureNeedItems(fresh, 'thralls').some(r => r.how.startsWith('build '))).toBe(true);
    for (const name of ['needs', 'terror'] as const) {
      const s = { ...game(), screen: { name } };
      expect(renderScreen(s, choices(s))).toMatch(/Future items \(\d+ not had yet; (Morale|Terror) a week/);
    }
  });
});
