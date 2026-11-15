// D-0669, D-0690: the Inn's Wanted notice (its tier-1 upgrade): name a skill, every recruit comes with it, the odds read lower.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workDoes } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { makeBuilding, nodeCost, treeOf } from '../src/engine/base';
import { ALL_SKILLS, type SkillName } from '../src/engine/data';
import { minStar } from '../src/engine/roster/tickets';
import { INN_SEEK_NODE, innDealSteps, innSeek, innSteps, newMerc, rowMeanStar, starRow } from '../src/engine/roster';
import { nextWeekQuest } from '../src/engine/quest';

/** A game with an Inn at work 5 (steps 4), the Wanted notice bought or not, on the Inn's screen. */
function inn(bought: boolean, seek?: string): GameState {
  const s = newGame({ seed: 41 });
  s.base.buildings.Inn = makeBuilding('Inn', 3);
  s.base.output.Inn = 5;
  if (bought) s.base.buildings.Inn.nodes[INN_SEEK_NODE] = 1;
  if (seek) s.base.buildings.Inn.seek = seek;
  s.screen = { name: 'building', id: 'Inn' };
  return s;
}
const seekIds = (s: GameState): string[] => choices(s).filter(c => c.cmd.t === 'innSeek').map(c => c.id);

describe('the Inn\'s Wanted notice (D-0669, D-0690)', () => {
  it('is a tier-1 node of the Inn, priced as every first upgrade (Prestige, goods and gold of the tier-1 "other" row)', () => {
    const n = treeOf('Inn').find(x => x.id === INN_SEEK_NODE)!;
    expect(n).toBeTruthy();
    expect(n.tier).toBe(1);
    expect(n.parent).toBe('b');
    const c = nodeCost('Inn', n, 0);
    expect(c.prestige).toBe(P.prestige.otherNode[0]);
    expect(c.gold).toBe(P.base.cost.other![0]![1]);
  });

  it('its commands are listed only once it is bought: every skill, then Stop once one is named', () => {
    expect(seekIds(inn(false))).toEqual([]);
    const s = inn(true);
    expect(seekIds(s).length).toBe(ALL_SKILLS.length);
    expect(seekIds(s)).not.toContain('skx');
    const c = choices(s).find(x => x.cmd.t === 'innSeek' && (x.cmd as { skill: string }).skill === 'Doctor')!;
    const r = step(s, c.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.base.buildings.Inn!.seek).toBe('Doctor');
    expect(innSeek(r.state)).toBe('Doctor');
    expect(seekIds(r.state)).toContain('skx');
    expect(seekIds(r.state).length).toBe(ALL_SKILLS.length); // the named one drops out, Stop comes in
    const off = step(r.state, { t: 'innSeek', skill: null }).state;
    expect(off.base.buildings.Inn!.seek).toBeUndefined();
    expect(step(inn(false), { t: 'innSeek', skill: 'Doctor' }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('reads the odds P.quest.innSeekRows work lower while a skill is named, never below the first row', () => {
    expect(innDealSteps(inn(true))).toBe(innSteps(inn(true)));            // bought, nothing named: the open table
    expect(innDealSteps(inn(true, 'Doctor'))).toBe(innSteps(inn(true)) - P.quest.innSeekRows);
    expect(innDealSteps(inn(false, 'Doctor'))).toBe(innSteps(inn(false))); // a stale name without the node does nothing
    const low = inn(true, 'Doctor');
    low.base.output.Inn = 1.5;
    expect(innDealSteps(low)).toBe(0);
    expect(rowMeanStar(innDealSteps(inn(true, 'Doctor')))).toBeLessThan(rowMeanStar(innSteps(inn(true))));
    // both odds rows in the open, on the Inn's work lines
    const lines = workDoes(inn(true, 'Doctor'), 'Inn')!.join('\n');
    expect(lines).toContain('Looking for Doctor');
    expect(lines).toContain(`read ${P.quest.innSeekRows} work lower`);
    expect(workDoes(inn(true), 'Inn')!.join('\n')).toContain('Looking for a skill');
    expect(workDoes(inn(false), 'Inn')!.join('\n')).not.toContain('Looking for');
    expect(starRow(0)[0]).toBeGreaterThan(starRow(2)[0]!);
  });

  it('every recruit it brings holds the named skill at 1½★ or better (its minimum), the ticket carrying a Guaranteed lean', () => {
    for (const skill of ['Doctor', 'Alchemy', 'Magic', 'Melee', 'Cooking', 'Nature']) {
      for (let i = 0; i < 25; i++) {
        const s = inn(true, skill);
        s.rng = newGame({ seed: 500 + i }).rng;
        nextWeekQuest(s, []);
        const t = s.roster.tickets.at(-1)!;
        expect(t.from).toBe('inn');
        const lean = t.leans!.find(l => l.group === 'Skill' && l.name === skill)!;
        expect(lean.strength).toBe('guaranteed');
        const m = newMerc(s, { leans: t.leans ?? [] });
        expect(m.skills[skill as SkillName]?.star ?? 0).toBeGreaterThanOrEqual(minStar(skill as SkillName));
      }
    }
  });

  it('off (bought, nothing named) deals exactly the ticket the Inn dealt before', () => {
    const a = inn(true), b = inn(false);
    nextWeekQuest(a, []);
    nextWeekQuest(b, []);
    expect(a.roster.tickets.at(-1)).toEqual(b.roster.tickets.at(-1));
    expect(clone(a.rng)).toEqual(clone(b.rng));
  });
});
