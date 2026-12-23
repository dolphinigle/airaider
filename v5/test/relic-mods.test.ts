// D-1236, D-1237, D-1103 point 994 (docs/design/relics.md): relics roll mods. The pool (72 mods, nine half-star entries each, Damage and HP
// from 3★), the roll (the count by star, 1★ never three; the Value's mod types; the star cap and its 1 in 100 a star over), the two orbs
// (a reroll keeps the count, an exalt fills an empty slot), the Reliquary's hunt, the ladder's orb rungs, and what the mods do.
import { describe, expect, it } from 'vitest';
import { newGame, P, step } from '../src/engine';
import { RELIQUARY, consumeNeeds, makeBuilding, workerWp } from '../src/engine/base';
import { hasEff } from '../src/engine/base/tree';
import { hasWorkerJob } from '../src/engine/base/rules';
import { drawMod, exaltRelic, hasEntry, maxHp, modFits, modGate, newRelic, orbBlock, relicEffect, rerollRelic, rollCount, rollMods, valueStar } from '../src/engine/roster';
import { fightMerc } from '../src/engine/fight';
import { ALL_SKILLS, HALF_STARS, JOBS, RELIC_MOD, RELIC_MODS, RELIC_MOD_BUILDINGS } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import type { GameEvent, GameState, Merc, Relic } from '../src/engine/types';

const relic = (x: Partial<Relic> = {}): Relic => ({ id: 'r900', name: 'Relic r900', type: 'Baubles', star: 3, value: P.relic.valueRows[4]!, mods: [], holder: null, text: '', ...x });
const kindOf = (mod: string): string => RELIC_MOD[mod]!.kind;
function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
function withReliquary(seed: number): GameState {
  const s = newGame({ seed });
  s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY);
  s.phase = 'plan';
  s.screen = { name: 'relics', from: 'base' };
  return s;
}

describe('D-1237: the pool', () => {
  it('one mod a skill (21), an attribute (5), a building with Effectiveness and a worker Job (42), and Damage, HP, Morale, Thrifty: 72', () => {
    expect(ALL_SKILLS).toHaveLength(21);
    expect(RELIC_MODS).toHaveLength(21 + 5 + 42 + 4);
    const n = (k: string): number => RELIC_MODS.filter(d => d.kind === k).length;
    expect([n('skill'), n('attr'), n('building'), n('damage'), n('hp'), n('morale'), n('thrifty')]).toEqual([21, 5, 42, 1, 1, 1, 1]);
    expect(new Set(RELIC_MODS.map(d => d.id)).size).toBe(RELIC_MODS.length);
  });
  it('a building mod names every building with Effectiveness and a worker Job, and no other', () => {
    expect([...RELIC_MOD_BUILDINGS].sort()).toEqual(Object.keys(JOBS).filter(n => hasEff(n) && hasWorkerJob(n)).sort());
  });
  it('the building mods together draw as often as 16 mods would: skill mods stay the most common', () => {
    const r = seedRng(16), n = 5000, at = P.relic.valueRows[modGate({ kind: 'building' }) - 1]!;
    let b = 0;
    for (let i = 0; i < n; i++) if (kindOf(drawMod(r, 3, at)!.mod) === 'building') b++; // the Value opens skills (21) and buildings
    expect(b / n).toBeCloseTo(16 / 37, 1);
  });
  it('every mod has nine half-star entries, Damage and HP five (3★ to 5★)', () => {
    expect([...HALF_STARS]).toEqual([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
    for (const d of RELIC_MODS) {
      const at = HALF_STARS.filter(x => hasEntry(d, x));
      if (d.kind === 'damage' || d.kind === 'hp') expect(at).toEqual([3, 3.5, 4, 4.5, 5]);
      else expect(at, d.id).toHaveLength(9);
    }
  });
});

describe('D-1236, D-1103 point 994: the roll', () => {
  it('a relic\'s Value opens mod types: under the row of a kind\'s gate star it never rolls that kind (P.relic.valueGate)', () => {
    const r = seedRng(994), kinds = [...new Set(RELIC_MODS.map(d => d.kind))];
    for (const k of kinds) {
      const g = modGate({ kind: k });
      if (g <= 1) continue;
      const under = P.relic.valueRows[g - 1]! - 1;
      expect(valueStar(under)).toBeLessThan(g);
      for (let i = 0; i < 3000; i++) for (const m of rollMods(r, 1 + (i % 9) * 0.5, under, 3)) expect(kindOf(m.mod), `${m.mod} at value ${under}`).not.toBe(k);
    }
    // at the gate's row the kind is open: 5★ relics of the top row roll an attribute mod
    let attr = 0;
    for (let i = 0; i < 2000; i++) attr += rollMods(r, 5, P.relic.valueRows[modGate({ kind: 'attr' }) - 1]!, 3).filter(m => kindOf(m.mod) === 'attr').length;
    expect(attr).toBeGreaterThan(0);
  });
  it('a 1★ relic never rolls three mods; a 5★ one does; no mod twice', () => {
    const r = seedRng(1);
    const counts = Array.from({ length: 5000 }, () => rollCount(r, 1));
    expect(Math.max(...counts)).toBeLessThanOrEqual(2);
    expect(Array.from({ length: 2000 }, () => rollCount(r, 5)).some(n => n === 3)).toBe(true);
    const s = newGame({ seed: 2 });
    for (let i = 0; i < 300; i++) {
      const x = newRelic(s, 1, P.relic.valueRows[4]!, 'x');
      expect(x.mods.length).toBeLessThanOrEqual(2);
      expect(new Set(x.mods.map(m => m.mod)).size).toBe(x.mods.length);
    }
  });
  it('an entry never exceeds the relic\'s star by more than a star; about 1 in 100 draws goes over', () => {
    const r = seedRng(7);
    let over = 0, n = 0;
    for (const star of HALF_STARS) for (let i = 0; i < 2000; i++) {
      const m = drawMod(r, star, P.relic.valueRows[4]!)!;
      expect(m.star).toBeLessThanOrEqual(star + 1);
      if (star < 5) { n++; if (m.star > star) over++; }
    }
    expect(over / n).toBeGreaterThan(P.relic.overCap / 3);
    expect(over / n).toBeLessThan(P.relic.overCap * 3);
  });
});

describe('D-1237: the orbs', () => {
  it('a reroll keeps the count; an exalt fills up to the slots and is refused past them', () => {
    const r = seedRng(11), x = relic({ star: 4 });
    for (const k of [1, 2, 3]) {
      x.mods = rollMods(r, x.star, x.value, k);
      for (let i = 0; i < 50; i++) { rerollRelic(r, x); expect(x.mods).toHaveLength(k); }
    }
    x.mods = rollMods(r, x.star, x.value, 1);
    exaltRelic(r, x); exaltRelic(r, x);
    expect(x.mods).toHaveLength(P.relic.slots);
    expect(orbBlock('exalt', 4, x)).toBe('no empty slot');
    expect(orbBlock('reroll', 4, x)).toBeNull();
    expect(orbBlock('reroll', 3.5, x)).toMatch(/relic over/); // an orb works on relics up to its star
    expect(orbBlock('reroll', 1.5, relic({ star: 1, mods: x.mods }))).toMatch(/from/); // orbs from 2★
  });
  it('the exalt orb used on the Relic menu: two fill a one-mod relic, the third is refused', () => {
    let s = withReliquary(3);
    s.roster.relics.push(relic({ mods: [{ mod: 'morale', star: 2 }] }));
    s.screen = { name: 'relics', id: 'r900', from: 'base' }; // the picked relic lists its orb uses
    s.inv!.stacks.push({ kind: 'exalt', star: 3, n: 3 });
    const key = 'exalt||3|';
    s = send(s, { t: 'useItem', key, relic: 'r900' }).s;
    s = send(s, { t: 'useItem', key, relic: 'r900' }).s;
    expect(s.roster.relics[0]!.mods).toHaveLength(3);
    const r = step(s, { t: 'useItem', key, relic: 'r900' });
    expect(r.events.some(e => e.t === 'error')).toBe(true); // no longer offered: orbBlock's "no empty slot"
    expect(r.state.inv!.stacks.find(k => k.kind === 'exalt')!.n).toBe(1);
  });
});

describe('D-1237: the Reliquary\'s hunt', () => {
  it('spends reroll orbs on the relic until the skill mod lands at the star asked or more', () => {
    const s = withReliquary(5);
    s.roster.relics.push(relic({ mods: [{ mod: 'morale', star: 1 }, { mod: 'hp', star: 3 }] }));
    s.inv!.stacks.push({ kind: 'reroll', star: 3, n: 400 });
    const r = send(s, { t: 'hunt', relic: 'r900', mod: 'skill:Smithing', star: 2 });
    const e = r.ev.find(x => x.t === 'hunted')!;
    expect(e).toMatchObject({ t: 'hunted', hit: true });
    const x = r.s.roster.relics[0]!;
    expect(x.mods.some(m => m.mod === 'skill:Smithing' && m.star >= 2)).toBe(true);
    expect(x.mods).toHaveLength(2); // every reroll keeps the count
    expect(r.s.inv!.stacks.find(k => k.kind === 'reroll')?.n ?? 0).toBe(400 - (e.t === 'hunted' ? e.spent : 0));
  });
  it('stops when no reroll orb that reaches the relic is left', () => {
    const s = withReliquary(6);
    s.roster.relics.push(relic({ mods: [{ mod: 'morale', star: 1 }] }));
    s.inv!.stacks.push({ kind: 'reroll', star: 3, n: 3 }, { kind: 'reroll', star: 2, n: 4 }); // the 2★ orbs cannot work on a 3★ relic
    const r = send(s, { t: 'hunt', relic: 'r900', mod: 'skill:Smithing', star: 4 }); // a star over the relic's: 1 draw in 100 at best
    expect(r.ev.find(x => x.t === 'hunted')).toMatchObject({ hit: false, spent: 3 });
    expect(r.s.inv!.stacks.map(k => [k.star, k.n])).toEqual([[2, 4]]);
    expect(step(r.s, { t: 'hunt', relic: 'r900', mod: 'skill:Smithing', star: 4 }).events.find(x => x.t === 'hunted')).toMatchObject({ spent: 0, hit: false });
  });
});

describe('D-1237: the Prestige ladder\'s orbs', () => {
  it('the ladder table holds 14 reroll and 3 exalt rungs, each from 2★', () => { // D-1103 point 1365: on the 104-rung ladder; point 1356: on the 154-rung ladder (point 1334's 151 rungs: 19) (point 1278's 155 rungs: 20; was 52 and 13)
    const rs = P.prestige.ladder.rewards.map(x => x[1]);
    expect(rs.filter(x => x.startsWith('item:reroll:'))).toHaveLength(14);
    expect(rs.filter(x => x.startsWith('item:exalt:'))).toHaveLength(3);
    for (const x of rs.filter(y => /item:(reroll|exalt):/.test(y))) expect(Number(x.split(':')[2])).toBeGreaterThanOrEqual(P.relic.orbFrom);
  });
});

describe('D-1237: what the mods do', () => {
  /** A merc holding a working relic of these mods (worn set as syncWorn sets it, at the Reliquary's Effectiveness 1). */
  const holding = (m: Merc, mods: Relic['mods']): void => { m.worn = relicEffect(relic({ mods }), m); };
  it('a building mod raises its holder\'s worker output at that building, and nowhere else', () => {
    const s = newGame({ seed: 4 }), m = s.roster.mercs[0]!;
    m.skills.Smithing ??= { star: 1, level: 1, xp: 0 };
    m.skills.Cooking ??= { star: 1, level: 1, xp: 0 };
    s.base.buildings.Smithy = makeBuilding('Smithy'); s.base.buildings.Kitchen = makeBuilding('Kitchen');
    const job = (b: string): number => JOBS[b]!.findIndex(j => j.kind === 'worker');
    const smithy0 = workerWp(s, m, 'Smithy', job('Smithy')), kitchen0 = workerWp(s, m, 'Kitchen', job('Kitchen'));
    holding(m, [{ mod: 'building:Smithy', star: 3 }]);
    expect(m.worn!.work).toEqual({ Smithy: 3 * P.relic.size.building });
    expect(workerWp(s, m, 'Smithy', job('Smithy'))).toBeGreaterThan(smithy0);
    expect(workerWp(s, m, 'Kitchen', job('Kitchen'))).toBeCloseTo(kitchen0, 9);
  });
  it('every building mod raises its holder\'s work at its building; a mercs-only or thralls-only Job\'s does nothing on the other', () => {
    const s = newGame({ seed: 4 }), base = s.roster.mercs[0]!;
    for (const b of RELIC_MOD_BUILDINGS) {
      const k = JOBS[b]!.findIndex(j => j.kind === 'worker'), j = JOBS[b]![k]!, u: Merc = { ...structuredClone(base), thrall: j.who === 'thrall' };
      if (j.skill) u.skills[j.skill as keyof Merc['skills']] ??= { star: 1, level: 1, xp: 0 };
      s.base.buildings[b] ??= makeBuilding(b);
      u.worn = null;
      const w0 = workerWp(s, u, b, k), mod = { mod: `building:${b}`, star: 5 };
      holding(u, [mod]);
      expect(workerWp(s, u, b, k), b).toBeGreaterThan(w0);
      expect(modFits({ ...u, thrall: !u.thrall }, mod), b).toBe(j.who === 'any');
    }
  });
  it('Thrifty lowers the goods its holder draws', () => {
    const s = newGame({ seed: 4 });
    const used = (thrifty: boolean): number => {
      const x = structuredClone(s);
      if (thrifty) for (const m of x.roster.mercs) holding(m, [{ mod: 'thrifty', star: 5 }]);
      return Object.values(consumeNeeds(x, [])).reduce((a, b) => a + b, 0);
    };
    const plain = used(false);
    expect(plain).toBeGreaterThan(0);
    expect(used(true)).toBeLessThan(plain); // x (1 - 5 x P.relic.size.thrifty) of each basket's draw, the stock allowing
  });
  it('Damage raises the fight\'s dps; HP raises max HP', () => {
    const s = newGame({ seed: 4 }), m = s.roster.mercs.find(x => x.battle.length)!;
    const dps0 = fightMerc(s, m, maxHp(m)).dps, hp0 = maxHp(m);
    holding(m, [{ mod: 'damage', star: 4 }, { mod: 'hp', star: 5 }]);
    expect(fightMerc(s, m, maxHp(m)).dps).toBeCloseTo(dps0 * (1 + 4 * P.relic.size.damage), 6);
    expect(maxHp(m)).toBeGreaterThan(hp0);
  });
});
