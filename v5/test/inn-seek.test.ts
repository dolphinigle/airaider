// D-0669, D-0690, D-0939: the Inn's Wanted notice (its tier-1 upgrade): name any skill and every recruit's ticket leans to it, free
// (the odds at the Inn's full work); the tier-2 Race and Gender notices add a free race and gender lean.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workDoes } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { makeBuilding, nodeCost, treeOf } from '../src/engine/base';
import { ALL_SKILLS, GENDERS, RACES } from '../src/engine/data';
import { minStar } from '../src/engine/roster/tickets';
import { INN_GENDER_NODE, INN_RACE_NODE, INN_SEEK_NODE, innLeans, innRace, innSeek, innTicket, newMerc } from '../src/engine/roster';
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
const ids = (s: GameState, t: string): string[] => choices(s).filter(c => c.cmd.t === t).map(c => c.id);
/** The Inn's next recruit ticket and the recruit rolled with it (D-0721), on a fresh rng. */
function recruit(s: GameState, seed: number) {
  s.rng = newGame({ seed }).rng;
  nextWeekQuest(s, []);
  const t = s.roster.tickets.at(-1)!;
  return { t, m: s.roster.hidden![t.id]! };
}

describe('the Inn\'s Wanted notice (D-0669, D-0690, D-0939)', () => {
  it('is a tier-1 node of the Inn, priced as every first upgrade; the Race and Gender notices tier-2 nodes', () => {
    const n = treeOf('Inn').find(x => x.id === INN_SEEK_NODE)!;
    expect(n.tier).toBe(1);
    expect(n.parent).toBe('b');
    const c = nodeCost('Inn', n, 0);
    expect(c.prestige).toBe(P.prestige.otherNode[0]);
    expect(c.gold).toBe(P.base.cost.other![0]![1]);
    for (const id of [INN_RACE_NODE, INN_GENDER_NODE]) {
      const x = treeOf('Inn').find(y => y.id === id)!;
      expect(x.tier).toBe(2);
      expect(nodeCost('Inn', x, 0).prestige).toBe(P.prestige.otherNode[1]);
    }
  });

  it('its commands are listed only once it is bought: every skill (3★-minimum ones too), then Stop once one is named', () => {
    expect(ids(inn(false), 'innSeek')).toEqual([]);
    const s = inn(true);
    expect(ids(s, 'innSeek').length).toBe(ALL_SKILLS.length);
    expect(ids(s, 'innSeek')).not.toContain('skx');
    const r0 = step(s, { t: 'innSeek', skill: 'Alchemy' }); // D-0939 item 2: a 3★-minimum skill can be named
    expect(r0.events.filter(e => e.t === 'error')).toEqual([]);
    expect(innSeek(r0.state)).toBe('Alchemy');
    const r = step(s, { t: 'innSeek', skill: 'Doctor' });
    expect(r.state.base.buildings.Inn!.seek).toBe('Doctor');
    expect(ids(r.state, 'innSeek')).toContain('skx');
    expect(ids(r.state, 'innSeek').length).toBe(ALL_SKILLS.length); // the named one drops out, Stop comes in
    expect(step(r.state, { t: 'innSeek', skill: null }).state.base.buildings.Inn!.seek).toBeUndefined();
    expect(step(inn(false), { t: 'innSeek', skill: 'Doctor' }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'innSeek', skill: 'Juggling' }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('no price: the odds line and the ticket\'s quality are the same with a skill named; the lines say what it looks for', () => {
    const lines = workDoes(inn(true, 'Doctor'), 'Inn')!;
    expect(lines[1]).toBe(workDoes(inn(true), 'Inn')![1]); // the odds row at the Inn's full work
    expect(lines.join('\n')).toContain('looking for Doctor');
    expect(workDoes(inn(true), 'Inn')!.join('\n')).toContain('not looking for a skill');
    expect(workDoes(inn(false), 'Inn')!.join('\n')).not.toContain('Wanted notice');
    // the same rng: the named skill's lean added on top of the very leans dealt without it (a dealt lean on the skill gives way)
    const a = recruit(inn(true, 'Doctor'), 77).t, b = recruit(inn(true), 77).t;
    expect(a.leans.filter(l => l.name !== 'Doctor')).toEqual(b.leans.filter(l => l.name !== 'Doctor'));
    expect(a.leans).toContainEqual({ group: 'Skill', name: 'Doctor', star: minStar('Doctor'), strength: P.quest.innSeekStrength });
  });

  it('D-0939 item 1: the named skill is a lean, not a guarantee: it misses sometimes and rolls its star from its lowest star up', () => {
    let has = 0, miss = 0, above = 0;
    const n = 120;
    const s = inn(true, 'Cooking'); // one rng stream (fresh games' rngs on nearby seeds draw alike)
    for (let i = 0; i < n; i++) {
      const m = newMerc(s, { leans: innTicket(s).leans });
      const k = m.skills.Cooking;
      if (k && k.star > 1) { has++; if (k.star > minStar('Cooking')) above++; expect(k.star).toBeGreaterThanOrEqual(minStar('Cooking')); } else miss++;
    }
    expect(miss).toBeGreaterThan(0);
    expect(has / n).toBeGreaterThan(0.6); // Probably (75%), plus the times the deal brings it anyway
    expect(above).toBeGreaterThan(0);     // the curve raises it (no exact lowest star)
  });

  it('off (bought, nothing named) deals exactly the ticket the Inn dealt before', () => {
    const a = inn(true), b = inn(false);
    nextWeekQuest(a, []);
    nextWeekQuest(b, []);
    expect(a.roster.tickets.at(-1)).toEqual(b.roster.tickets.at(-1));
    expect(clone(a.rng)).toEqual(clone(b.rng));
  });
});

describe('D-0939 item 3: the Race and Gender notices', () => {
  const both = (): GameState => {
    const s = inn(false);
    s.base.buildings.Inn!.nodes.t2 = 1; // a tier-2 node runs under its tier step
    s.base.buildings.Inn!.nodes[INN_RACE_NODE] = 1;
    s.base.buildings.Inn!.nodes[INN_GENDER_NODE] = 1;
    return s;
  };

  it('are listed only with their upgrade, each naming a real race or gender, independently of the skill notice', () => {
    expect(ids(inn(true), 'innRace')).toEqual([]);
    expect(ids(inn(true), 'innGender')).toEqual([]);
    expect(step(inn(true), { t: 'innRace', race: 'wolfkin' }).events.some(e => e.t === 'error')).toBe(true);
    const s = both();
    expect(ids(s, 'innSeek')).toEqual([]); // the skill notice not bought
    expect(ids(s, 'innRace').length).toBe(RACES.length);
    expect(ids(s, 'innGender').length).toBe(GENDERS.length);
    expect(step(s, { t: 'innRace', race: 'goblin' }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'innGender', gender: 'robot' }).events.some(e => e.t === 'error')).toBe(true);
    let r = step(s, { t: 'innRace', race: 'wolfkin' }).state;
    r = step(r, { t: 'innGender', gender: 'woman' }).state;
    expect(innRace(r)).toBe('wolfkin');
    expect(ids(r, 'innRace')).toContain('rcx');
    expect(ids(r, 'innGender')).toContain('gdx');
    expect(innLeans(r)).toEqual([
      { group: 'Trait', kind: 'race', name: 'wolfkin', strength: P.quest.innRaceStrength },
      { group: 'Trait', kind: 'gender', name: 'woman', strength: P.quest.innGenderStrength },
    ]);
    expect(workDoes(r, 'Inn')!.join('\n')).toContain('looking for Wolfkin');
    expect(workDoes(r, 'Inn')!.join('\n')).toContain('looking for women');
    const off = step(step(r, { t: 'innRace', race: null }).state, { t: 'innGender', gender: null }).state;
    expect(innLeans(off)).toEqual([]);
  });

  it('a named race or gender applies only while its upgrade runs, and steers most recruits', () => {
    const stale = inn(true);
    stale.base.buildings.Inn!.seekRace = 'wolfkin';
    expect(innLeans(stale)).toEqual([]); // named on a save without the upgrade: nothing
    let wolf = 0, women = 0;
    const n = 160;
    const s = both();
    s.base.buildings.Inn!.seekRace = 'wolfkin';
    s.base.buildings.Inn!.seekGender = 'woman';
    for (let i = 0; i < n; i++) {
      const m = newMerc(s, { leans: innTicket(s).leans });
      if (m.traits.some(t => t.kind === 'race' && t.name === 'wolfkin')) wolf++;
      if (m.traits.some(t => t.kind === 'gender' && t.name === 'woman')) women++;
    }
    expect(wolf / n).toBeGreaterThan(0.6);
    expect(women / n).toBeGreaterThan(0.7);
    expect(wolf).toBeLessThan(n); // a lean, not a guarantee
  });

  it('cost nothing: the leans dealt with them are the ones dealt without (bar a dealt race or gender lean, which gives way)', () => {
    const a = both(), b = inn(false);
    a.base.buildings.Inn!.seekRace = 'elf';
    const ta = recruit(a, 31).t, tb = recruit(b, 31).t;
    expect(ta.leans.filter(l => l.kind !== 'race')).toEqual(tb.leans.filter(l => l.kind !== 'race'));
  });
});

