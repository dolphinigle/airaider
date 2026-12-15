// D-1103 point 1583 (the designer: "for the rope change do make sure it doesnt break saves that we are removing herbs one"): a save from
// before the Climbing rope, its Arsenal's Bandages upgrade bought and Bandages packed in the plan and on a running quest, loads (fixSave,
// called by every load path) as the rope bought and packed, and plays its quest and the next week without an error.
import { describe, expect, it } from 'vitest';
import { forCmd } from './board';
import { P, choices, fixSave, newGame, step } from '../src/engine/index';
import type { Command, GameState } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest/board';
import { unlockedItems } from '../src/engine/quest/items';
import { autoPick } from '../src/cli/policy';
import { openMedium } from './unlock-helpers';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };

/** A save as the old build wrote it: Bandages bought at the Arsenal, packed on the running quest and in the plan, the run's eased record. */
function oldSave(): GameState {
  let s = openMedium(newGame({ seed: 5 }));
  const b = (s.base.buildings[P.items.building] ??= makeBuilding(P.items.building));
  b.tier = 1; b.nodes['special:Padded jack'] = 1;
  s.quest.board = makeBoard(s);
  const q = s.quest.board.find(x => x.difficulty === 'medium')!;
  q.size = 2;
  s = go(s, { t: 'selectQuest', quest: q.id });
  for (const m of s.roster.mercs.slice(0, 2)) s = go(s, { t: 'squad', unit: m.id, op: 'add' });
  s.stock.hides = 40;
  const [a, c] = s.quest.plan.squad as [string, string];
  s = go(s, { t: 'packItem', unit: a, item: 'jack' }, { t: 'confirmPlan' }, { t: 'endWeek' });
  const old = JSON.parse(JSON.stringify(s)) as GameState & { quest: { run: { eased?: Record<string, boolean> } } };
  const ar = old.base.buildings[P.items.building]!;
  ar.nodes['special:Bandages'] = 1;
  delete ar.nodes['special:Climbing rope'];
  old.quest.run!.items = { [a]: 'jack', [c]: 'bandages' };
  old.quest.run!.eased = { [c]: true };
  old.quest.plan.items = { [c]: 'bandages' };
  return old;
}

describe('D-1103 point 1583: an old save with the Bandages loads as the Climbing rope', () => {
  it('the bought upgrade, the packed items and the run carry the rope; a current save is untouched', () => {
    const s = fixSave(oldSave()), ar = s.base.buildings[P.items.building]!;
    expect(ar.nodes['special:Bandages']).toBeUndefined();
    expect(ar.nodes['special:Climbing rope']).toBe(1);
    expect(unlockedItems(s).map(d => d.id)).toContain('rope');
    expect(Object.values(s.quest.run!.items ?? {})).toContain('rope');
    expect(Object.values(s.quest.run!.items ?? {})).not.toContain('bandages');
    expect(s.quest.plan.items).toEqual({ [s.quest.plan.squad[1]!]: 'rope' });
    expect((s.quest.run as { eased?: unknown }).eased).toBeUndefined();
    const fresh = newGame({ seed: 5 }), copy = JSON.stringify(fresh);
    expect(JSON.stringify(fixSave(fresh))).toBe(copy);
  });
  it('plays the running quest to its end and the next week through, no error', () => {
    let s = fixSave(oldSave());
    const week = s.week;
    for (let i = 0; i < 3000 && s.week <= week + 1; i++) {
      const pick = autoPick(s, choices(s))!;
      const r = step(s, pick.cmd);
      expect(r.events.filter(e => e.t === 'error')).toEqual([]);
      s = r.state;
    }
    expect(s.week).toBeGreaterThan(week + 1);
    expect(s.quest.run).toBeFalsy();
  });
});
