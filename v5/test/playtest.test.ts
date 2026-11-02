// Bugs found by playing the text UI (E-0039 playtest rounds): one test per fix.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { estimateFight } from '../src/engine/fight';
import { applyBaseCommand, costText, seedGold } from '../src/engine/base';
import type { Cost } from '../src/engine/base/tree';
import { fallbackName } from '../src/engine/text';
import type { FightInput, FightMerc, Foe, GameEvent, GameState } from '../src/engine/types';

describe('E-0039 playtest r2 fixes', () => {
  it('a fallback name skips a name already held in the fort, among captives or met Strangers', () => {
    const s = newGame({ seed: 102 });
    const first = fallbackName(s, 'mX');
    expect(fallbackName(s, 'mX')).toBe(first); // stable while free
    for (const list of [s.roster.mercs, s.roster.captives, s.roster.met]) {
      const holder = { ...s.roster.mercs[0]!, name: first };
      list.push(holder);
      expect(fallbackName(s, 'mX')).not.toBe(first);
      list.pop();
    }
  });

  it('a cost line with the state shows the seed gold when short and the materials held when short', () => {
    const s = newGame({ seed: 1 });
    const c: Cost = { prestige: 1, gold: 15, wp: 4, materials: ['wood'], seed: { good: 'water', units: 3 }, tier: 1 };
    s.stock.water = 0;
    s.stock.wood = 1;
    const short = costText(c, s);
    expect(seedGold(s, c)).toBeGreaterThan(0);
    expect(short).toContain(`+${seedGold(s, c)} g`);
    expect(short).toContain('have 1');
    s.stock.water = 3;
    s.stock.wood = 10;
    const ok = costText(c, s);
    expect(ok).toContain('(in stock)');
    expect(ok).not.toContain('have');
    expect(costText(c)).toContain('any short at the Market price'); // without the state: the old line
  });

  it('a research choice names the build it opens', () => {
    const s = newGame({ seed: 1 });
    s.gold = 1000;
    s.phase = 'plan';
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    s.screen = { name: 'research' };
    const rs = choices(s).filter(c => c.cmd.t === 'research' && c.id !== 'rsrelic');
    expect(rs.length).toBeGreaterThan(0);
    expect(rs.every(c => c.label.includes('then build'))).toBe(true);
  });
});

describe('E-0039 playtest r3 fixes', () => {
  const planBase = (seed: number): GameState => {
    let s = newGame({ seed });
    s = step(s, { t: 'skipQuest' }).state; // to the base
    return s;
  };

  it('assign and unassign ids name the unit and the building, so a chain of them stays on target', () => {
    let s = planBase(103);
    s.gold = 1000;
    s = step(s, { t: 'build', building: 'Library' }).state;
    s = step(s, { t: 'open', screen: 'jobs' }).state;
    const before = choices(s).filter(c => c.cmd.t === 'assign');
    expect(before.length).toBeGreaterThan(2);
    for (const c of before) expect(c.id).toMatch(/^asc?\d+b\d+(j\d+)?$/);
    const first = before[0]!, rest = before.filter(c => c.cmd.t === 'assign' && (c.cmd as { unit: string }).unit !== (first.cmd as { unit: string }).unit);
    s = step(s, first.cmd).state;
    const after = new Map(choices(s).map(c => [c.id, JSON.stringify(c.cmd)]));
    for (const c of rest) if (after.has(c.id)) expect(after.get(c.id)).toBe(JSON.stringify(c.cmd)); // same id, same command
    const un = choices(s).filter(c => c.cmd.t === 'unassign');
    expect(un.map(c => c.id)).toEqual(un.map(c => `un${s.roster.mercs.findIndex(m => m.id === (c.cmd as { unit: string }).unit) + 1}`));
  });

  it('research and build ids stay the same after another research or build', () => {
    let s = planBase(1);
    s.gold = 1000;
    s.stock.wood = 50;
    s = step(s, { t: 'build', building: 'Library' }).state;
    s.base.prestige.held = 500;
    s = step(s, { t: 'open', screen: 'research' }).state;
    const ids = (st: GameState): Map<string, string> => new Map(choices(st).filter(c => c.cmd.t === 'research').map(c => [(c.cmd as { building: string }).building, c.id]));
    const a = ids(s), firstRes = [...a.keys()][0]!;
    s = step(s, { t: 'research', building: firstRes }).state;
    const b = ids(s);
    for (const [name, id] of b) if (a.has(name)) expect(id).toBe(a.get(name));
    // a need building's research names what it serves
    const tavern = choices(s).find(c => c.cmd.t === 'research' && (c.cmd as { building: string }).building === 'Tavern');
    expect(tavern?.label).toContain('serves Drink: Water (water)');
  });

  it('the estimate loses the squad damage front merc first: a fragile front reads worse than a sturdy one', () => {
    const fm = (id: string, hp: number): FightMerc => ({
      id, name: id, hp, maxHp: hp, damageMult: 1, dodge: 0, damageTaken: 1, crit: 0,
      abilities: [{ id: 'polearm/sure-strike', name: 'x', skill: 'Polearm', level: 1, baseDps: 10, damageType: 'Physical', cooldown: 3, hit: 30, mods: [] }],
    });
    const foes: Foe[] = [0, 1, 2].map(i => ({ id: `f${i}`, name: 'f', hp: 900, maxHp: 900, hit: 14, timer: 3, boss: false }));
    const input = (mercs: FightMerc[]): FightInput => ({ level: 5, star: 1, mercs, foes, mods: [], weak: null, resist: null, immune: false });
    const fragileFront = estimateFight(input([fm('a', 60), fm('b', 540)])), sturdyFront = estimateFight(input([fm('b', 540), fm('a', 60)]));
    expect(fragileFront.win).toBeLessThan(sturdyFront.win);
    const solo = estimateFight(input([fm('b', 600)])); // a lone merc: front-first and pooled agree
    expect(solo.ratio).toBeGreaterThan(0);
  });
});
