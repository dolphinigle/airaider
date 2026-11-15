// D-0669, D-0690, D-0712: the Inn's Wanted notice (its tier-1 upgrade): name a skill, every recruit comes with it at its lowest star,
// the odds read lower; a skill that starts at 3★ or more cannot be named.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workDoes } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { makeBuilding, nodeCost, treeOf } from '../src/engine/base';
import { ALL_SKILLS, type SkillName } from '../src/engine/data';
import { minStar } from '../src/engine/roster/tickets';
import { INN_SEEK_NODE, innDealSteps, innSeek, innSeekable, innSteps, rowMeanStar, starRow } from '../src/engine/roster';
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

  it('its commands are listed only once it is bought: every skill it can name, then Stop once one is named', () => {
    expect(seekIds(inn(false))).toEqual([]);
    const s = inn(true), named = ALL_SKILLS.filter(innSeekable);
    expect(named.length).toBe(ALL_SKILLS.length - 1); // D-0712: Alchemy (3★ minimum) is the one left out
    expect(innSeekable('Alchemy')).toBe(false);
    expect(seekIds(s).length).toBe(named.length);
    expect(choices(s).some(x => x.cmd.t === 'innSeek' && (x.cmd as { skill: string }).skill === 'Alchemy')).toBe(false);
    expect(step(s, { t: 'innSeek', skill: 'Alchemy' }).events.some(e => e.t === 'error')).toBe(true);
    expect(innSeek(inn(true, 'Alchemy'))).toBeNull(); // a save that named it: the notice looks for nothing
    expect(seekIds(s)).not.toContain('skx');
    const c = choices(s).find(x => x.cmd.t === 'innSeek' && (x.cmd as { skill: string }).skill === 'Doctor')!;
    const r = step(s, c.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.base.buildings.Inn!.seek).toBe('Doctor');
    expect(innSeek(r.state)).toBe('Doctor');
    expect(seekIds(r.state)).toContain('skx');
    expect(seekIds(r.state).length).toBe(named.length); // the named one drops out, Stop comes in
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
    expect(lines).toContain('every recruit comes with it at its lowest star (2★)'); // D-0712, in the open
    expect(workDoes(inn(true), 'Inn')!.join('\n')).toContain('the named skill comes at its lowest star');
    expect(workDoes(inn(true), 'Inn')!.join('\n')).toContain('Looking for a skill');
    expect(workDoes(inn(false), 'Inn')!.join('\n')).not.toContain('Looking for');
    expect(starRow(0)[0]).toBeGreaterThan(starRow(2)[0]!);
  });

  it('D-0712: every recruit it brings holds the named skill at EXACTLY its minimum star, fixed when the ticket is made (its recruit rolled then)', () => {
    let other = 0;
    for (const skill of ['Doctor', 'Magic', 'Melee', 'Cooking', 'Nature', 'Lore']) {
      for (let i = 0; i < 25; i++) {
        const s = inn(true, skill);
        s.rng = newGame({ seed: 500 + i }).rng;
        nextWeekQuest(s, []);
        const t = s.roster.tickets.at(-1)!;
        expect(t.from).toBe('inn');
        const leans = t.leans.filter(l => l.group === 'Skill' && l.name === skill);
        expect(leans).toEqual([{ group: 'Skill', name: skill, star: minStar(skill as SkillName), strength: 'guaranteed', exact: true }]); // a dealt lean on it gave way
        const m = s.roster.hidden![t.id]!; // D-0721: the recruit, rolled with the ticket
        expect(m.skills[skill as SkillName]?.star).toBe(minStar(skill as SkillName));
        other += Object.entries(m.skills).filter(([k, x]) => k !== skill && (x?.star ?? 1) > 1.5).length;
      }
    }
    expect(other).toBeGreaterThan(0); // the other skills still roll on the curve
  });

  it('off (bought, nothing named) deals exactly the ticket the Inn dealt before', () => {
    const a = inn(true), b = inn(false);
    nextWeekQuest(a, []);
    nextWeekQuest(b, []);
    expect(a.roster.tickets.at(-1)).toEqual(b.roster.tickets.at(-1));
    expect(clone(a.rng)).toEqual(clone(b.rng));
  });
});
