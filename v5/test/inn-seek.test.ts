// D-0669, D-0690, D-0939: the Inn's Wanted notice (its tier-1 upgrade): name any skill and every recruit's ticket leans to it, free
// (the odds at the Inn's full work); D-1068: the Kin notice (T2, no Prestige) ticks races and genders, a free lean at 80% on the Inn's
// recruits or every recruit Unknown; the Sharp (T3) and Exact (T4) notices let it be 95% and 99%.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workDoes } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { makeBuilding, nodeCost, treeOf } from '../src/engine/base';
import { ALL_SKILLS, GENDERS, RACES } from '../src/engine/data';
import { minStar } from '../src/engine/roster/tickets';
import { INN_SEEK_NODE, innSeek, innTicket, kinLeans, kinStrength, newMerc, newTicket } from '../src/engine/roster';
import { EXACT_NODE, KIN_NODE, SHARP_NODE } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';

/** A game with an Inn at work 5 (steps 4), the Wanted notice bought or not, on the Inn's screen. */
function inn(bought: boolean, seek?: string): GameState {
  const s = newGame({ seed: 41 });
  s.base.buildings.Inn = makeBuilding('Inn');
  s.base.output.Inn = 5;
  s.base.buildings.Inn.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // D-1103 point 1251: an Unknown comes for each Recruiter at work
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

describe('D-1175: the Inn card reads the rarity from this week\'s plan', () => {
  it('a Recruiter put on this week shows its rolls at once (last week\'s resolved work was empty; D-1103 point 1499)', () => {
    const s = inn(false);
    s.base.wp = { ...s.base.wp, Inn: { base: 0, eff: 1, wp: 0, work: 0, parts: [] } as never }; // last week: nobody there
    const m = s.roster.mercs[0]!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== m.id);
    s.base.buildings.Inn!.jobs[0]!.workers = [m.id];
    const line = workDoes(s, 'Inn')!.find(l => / rolls this week/.test(l))!;
    expect(line).toMatch(/^[1-9][\d.]* rolls this week, as planned/);
  });
});

describe('the Inn\'s Wanted notice (D-0669, D-0690, D-0939)', () => {
  it('is a tier-1 node of the Inn, priced as every first upgrade; the Kin notice a T1 node (D-1171), the Sharp and Exact notices T3 / T4, all with no Prestige (D-1068)', () => {
    const n = treeOf('Inn').find(x => x.id === INN_SEEK_NODE)!;
    expect(n.tier).toBe(1);
    expect(n.parent).toBe('b');
    const c = nodeCost('Inn', n, 0);
    expect(c.prestige).toBe(0); // D-1103 point 1267: the Inn holds no Prestige (getting people)
    expect(c.gold).toBe(P.base.cost.half![1]![1]); // D-1165: the Inn is no gold building, so its notices are TX.5 (T1.5)
    ([[KIN_NODE, 1], [SHARP_NODE, 3], [EXACT_NODE, 4]] as const).forEach(([id, t]) => {
      const x = treeOf('Inn').find(y => y.id === id)!;
      expect(x.tier).toBe(t);
      const c = nodeCost('Inn', x, 0);
      expect(c.prestige).toBe(0);
      expect(c.gold).toBe(P.base.cost.half![2 * t - 1]![1]); // its tier's TX.5 goods and gold (D-1165: T1.5 / T3.5 / T4.5)
    });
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
    // D-1103 point 1325: the Wanted skill takes the place of the Unknown's guaranteed skill (one at random) at its star, else it is added from
    // its lowest star (this test asserted "added on top" until the loot refit of point 1463 dealt this seed a guaranteed skill)
    const sure = b.leans.filter(l => l.group === 'Skill' && l.strength === 'guaranteed' && l.name !== 'Doctor');
    if (sure.length === 1) {
      expect(a.leans.length).toBe(b.leans.length);
      expect(a.leans).toContainEqual({ group: 'Skill', name: 'Doctor', star: Math.max(sure[0]!.star ?? 0, minStar('Doctor')), strength: P.quest.innSeekStrength });
      expect(a.leans.filter(l => l.name !== 'Doctor')).toEqual(b.leans.filter(l => l !== sure[0] && l.name !== 'Doctor'));
    } else {
      expect(sure.length).toBe(0);
      expect(a.leans.filter(l => l.name !== 'Doctor')).toEqual(b.leans.filter(l => l.name !== 'Doctor'));
      expect(a.leans).toContainEqual({ group: 'Skill', name: 'Doctor', star: minStar('Doctor'), strength: P.quest.innSeekStrength });
    }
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

describe('D-1068: the Kin notice', () => {
  const kin = (sharp = 0): GameState => {
    const s = inn(false);
    s.base.buildings.Inn!.nodes.t2 = 1; // a tier-2 node runs under its tier step
    s.base.buildings.Inn!.nodes[KIN_NODE] = 1;
    s.factions = { lanes: {}, blueprints: RACES.map(r => `race:${r}`) }; // D-1122 (D-1103 point 385): every race's search bought (its blueprint from its faction)
    if (sharp >= 1) { s.base.buildings.Inn!.nodes.t3 = 1; s.base.buildings.Inn!.nodes[SHARP_NODE] = 1; }
    if (sharp >= 2) { s.base.buildings.Inn!.nodes.t4 = 1; s.base.buildings.Inn!.nodes[EXACT_NODE] = 1; }
    return s;
  };
  const play = (s: GameState, id: string): GameState => {
    const c = choices(s).find(x => x.id === id)!;
    const r = step(s, c.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    return r.state;
  };

  it('ticks and unticks any races and genders, only with its upgrade; scope and strength choices as the nodes allow', () => {
    expect(ids(inn(true), 'kinTick')).toEqual([]);
    expect(step(inn(true), { t: 'kinTick', building: 'Inn', axis: 'race', value: 'wolfkin', on: true }).events.some(e => e.t === 'error')).toBe(true);
    const s = kin();
    expect(ids(s, 'kinTick').length).toBe(RACES.length + GENDERS.length);
    expect(ids(s, 'kinScope')).toEqual(['ksa']);
    expect(ids(s, 'kinStrength')).toEqual([]); // Likely only: nothing to pick
    expect(step(s, { t: 'kinTick', building: 'Inn', axis: 'race', value: 'goblin', on: true }).events.some(e => e.t === 'error')).toBe(true);
    let r = play(s, `rc${RACES.indexOf('wolfkin') + 1}`);
    r = play(r, `rc${RACES.indexOf('elf') + 1}`);
    r = play(r, `gd${GENDERS.indexOf('woman') + 1}`);
    expect(r.base.buildings.Inn!.kin).toMatchObject({ races: ['wolfkin', 'elf'], genders: ['woman'] });
    expect(workDoes(r, 'Inn')!.join('\n')).toContain('Kin notice: looking for Wolfkin or Elf, women');
    r = play(r, `rc${RACES.indexOf('elf') + 1}`); // untick
    expect(r.base.buildings.Inn!.kin!.races).toEqual(['wolfkin']);
    expect(ids(kin(1), 'kinStrength')).toEqual(['kst2']);
    expect(ids(kin(2), 'kinStrength')).toEqual(['kst2', 'kst3']);
    const x = kin(2);
    x.base.buildings.Inn!.kin = { races: ['wolfkin'], genders: [] };
    expect(kinStrength(play(x, 'kst3'), 'Inn')).toBe('nearSure');
    expect(step(kin(1), { t: 'kinStrength', building: 'Inn', strength: 'nearSure' }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('leans at 80% / 95% / 99%; several ticked races each as likely; nothing ticked, no lean and no draw', () => {
    const s = kin(2);
    expect(kinLeans(s, 'recruit', 'inn')).toEqual([]);
    s.base.buildings.Inn!.kin = { races: ['wolfkin'], genders: ['woman'] };
    expect(kinLeans(s, 'recruit', 'inn')).toEqual([
      { group: 'Trait', kind: 'race', name: 'wolfkin', strength: 'likely' },
      { group: 'Trait', kind: 'gender', name: 'woman', strength: 'likely' },
    ]);
    expect(P.tickets.strength.likely).toBe(0.8);
    s.base.buildings.Inn!.kin.strength = 'veryLikely';
    expect(P.tickets.strength[kinStrength(s, 'Inn')]).toBe(0.95);
    s.base.buildings.Inn!.kin.strength = 'nearSure';
    expect(P.tickets.strength[kinStrength(s, 'Inn')]).toBe(0.99);
    s.base.buildings.Inn!.kin = { races: ['wolfkin', 'elf', 'dwarf'], genders: [] };
    const seen: Record<string, number> = {};
    for (let i = 0; i < 600; i++) { const l = kinLeans(s, 'recruit', 'inn')[0]!; seen[l.name] = (seen[l.name] ?? 0) + 1; }
    expect(Object.keys(seen).sort()).toEqual(['dwarf', 'elf', 'wolfkin']);
    for (const n of Object.values(seen)) expect(Math.abs(n / 600 - 1 / 3)).toBeLessThan(0.07);
  });

  it('scope: the Inn\'s recruits only, or every recruit Unknown (a quest drop, a Market ware); never a captive or a Material', () => {
    const s = kin();
    s.base.buildings.Inn!.kin = { races: ['wolfkin'], genders: [] };
    const race = (t: { leans: { kind?: string; name: string }[] }) => t.leans.find(l => l.kind === 'race' && l.name === 'wolfkin');
    expect(race(innTicket(s))).toBeTruthy();
    expect(race(newTicket(s, 'recruit', 1, 1, 'quest'))).toBeUndefined();
    s.base.buildings.Inn!.kin.all = true;
    expect(race(newTicket(s, 'recruit', 1, 1, 'quest'))).toBeTruthy();
    expect(race(newTicket(s, 'recruit', 1, 1, 'market'))).toBeTruthy();
    expect(race(newTicket(s, 'captive', 1, 1, 'quest'))).toBeUndefined();
    expect(play({ ...s, screen: { name: 'building', id: 'Inn' } }, 'kso').base.buildings.Inn!.kin!.all).toBeUndefined();
  });

  it('steers most recruits, a lean not a guarantee', () => {
    let wolf = 0, women = 0;
    const n = 160;
    const s = kin();
    s.base.buildings.Inn!.kin = { races: ['wolfkin'], genders: ['woman'] };
    for (let i = 0; i < n; i++) {
      const m = newMerc(s, { leans: innTicket(s).leans });
      if (m.traits.some(t => t.kind === 'race' && t.name === 'wolfkin')) wolf++;
      if (m.traits.some(t => t.kind === 'gender' && t.name === 'woman')) women++;
    }
    expect(wolf / n).toBeGreaterThan(0.6);
    expect(women / n).toBeGreaterThan(0.7);
    expect(wolf).toBeLessThan(n);
  });

  it('costs nothing: the leans dealt with it are the ones dealt without (bar a dealt race lean, which gives way)', () => {
    const a = kin(), b = inn(false);
    a.base.buildings.Inn!.kin = { races: ['elf'], genders: [] };
    const ta = recruit(a, 31).t, tb = recruit(b, 31).t;
    expect(ta.leans.filter(l => l.kind !== 'race')).toEqual(tb.leans.filter(l => l.kind !== 'race'));
  });
});
