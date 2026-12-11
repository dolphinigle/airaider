// ui-ai.md's Build checklist items that no system test covers: the top bar (4), the Job board's menus (7).
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { choices, effLevel, newGame, step, topBar } from '../src/engine/index';
import type { Command, GameState } from '../src/engine/types';
import { JOBS } from '../src/engine/data';
import { header, renderScreen } from '../src/cli/screen';
import { autoPick } from '../src/cli/policy';

const play = (seed: number, weeks: number): GameState => {
  let s = newGame({ seed });
  for (let i = 0; i < 4000 && s.week <= weeks; i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
  return s;
};

describe('ui-ai.md checklist 4: the top bar', () => {
  it('one engine read gives Week, Gold, Prestige, Morale, Terror and Level cap; the text header prints all six on every screen', () => {
    const s = play(3, 6), b = topBar(s);
    expect(b.week).toBe(s.week);
    expect(b.gold).toBe(s.gold);
    expect(b.levelCap).toBe(Math.min(...s.roster.mercs.map(m => m.moraleLevel)));
    expect(b.terror).toEqual(s.roster.thralls.length ? expect.any(Number) : null);
    for (const name of ['base', 'jobs', 'roster', 'needs', 'stock'] as const) {
      const h = header({ ...s, screen: { name } });
      for (const k of ['Week', 'Gold', 'Prestige', 'Morale', 'can level', 'Level cap']) expect(h, `${name}: ${k}`).toContain(k);
      if (s.roster.thralls.length) expect(h).toContain('Terror'); // Terror only with thralls (ui-language.md section 6)
      else expect(h).not.toContain('Terror');
    }
  });
});

describe('ui-ai.md checklist 7: the Job board', () => {
  it('each Job\'s assign menu is sorted by the level the unit works at (D-0325: attribute counted), with no stars', () => {
    // the first early week whose Job board has a free slot to fill (a seed's roster may fill every slot some weeks)
    const jobsAt = (weeks: number): GameState => {
      let x = play(5, weeks);
      if (x.screen.name !== 'base') x = step(x, choices(x).find(c => c.id === 'skip' || c.id === 'base')!.cmd).state;
      return step(x, choices(x).find(c => c.id === 'jobs')!.cmd).state;
    };
    let s = [4, 3, 5, 2].map(jobsAt).find(x => choices(x).some(c => c.cmd.t === 'assign'));
    if (!s) { s = jobsAt(4); for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = []; } // every slot filled: free them all
    const assign = choices(s).filter(c => c.cmd.t === 'assign');
    expect(assign.length).toBeGreaterThan(0);
    const groups = new Map<string, number[]>();
    for (const c of assign) {
      if (c.cmd.t !== 'assign') continue;
      const { unit, building, job } = c.cmd, m = s.roster.mercs.find(x => x.id === unit) ?? s.roster.thralls.find(x => x.id === unit)!;
      const sk = JOBS[building]![job]!.skill;
      expect(c.label).not.toMatch(/★/);
      if (sk) groups.set(`${building}:${job}`, [...(groups.get(`${building}:${job}`) ?? []), effLevel(m, sk)]);
    }
    for (const lv of groups.values()) expect(lv).toEqual([...lv].sort((a, b) => b - a));
  });
});

describe('the report\'s Result line', () => {
  playIt('counts the week\'s own gold change: a buy made while planning is not charged to the week', () => {
    let s = play(7, 10); // D-0582, D-0583 moved seed 7's play: its week-9 research screen listed no buy, its week-11 one does
    for (let i = 0; i < 4000 && !(s.phase === 'plan' && s.screen.name === 'base'); i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
    s.gold += 2000; // D-0574, D-0575 moved seed 7's week-8 gold: the fixture holds enough for a buy, as the test needs
    s.base.prestige.held += 50; for (const g of ['wood', 'clay', 'planks', 'stone']) s.stock[g] = (s.stock[g] ?? 0) + 50; // ... and the Prestige and goods (D-0644 moved seed 7's play again)
    const g0 = s.gold, week = s.week;
    const at = Object.keys(s.base.buildings).find(b => choices({ ...s, screen: { name: 'research', id: b, from: 'base' } }).some(c => c.cmd.t === 'buy' && Number((c.preview as { gold?: number } | undefined)?.gold) > 0))!; // D-1192: a building's own screen with a gold buy
    s = step(s, { t: 'open', screen: 'research', id: at }).state;
    const buy = choices(s).find(c => c.cmd.t === 'buy' && Number((c.preview as { gold?: number } | undefined)?.gold) > 0);
    expect(buy, 'a gold buy to make while planning').toBeTruthy();
    s = step(s, buy!.cmd).state;
    expect(s.gold).toBeLessThan(g0);
    s = step(s, { t: 'endWeek' }).state;
    for (let i = 0; i < 4000 && !(s.screen.name === 'report' && s.report?.week === week); i++) s = step(s, autoPick(s, choices(s))!.cmd as Command).state;
    const r = s.report!, text = renderScreen(s, []);
    const m = r.lines[0]?.match(/^Gold (\d+) → (\d+)\.$/);
    expect(m, 'the report\'s Gold line').toBeTruthy();
    const d = Number(m![2]) - Number(m![1]);
    expect(text).toContain(`Result: gold ${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)} ·`);
  });
});
