// Step 1 smoke: auto-played skirmish fights on the real data, plus every merc and foe ability resolved once.
import { describe, expect, it } from 'vitest';
import { FAMILIES, FIGHT_KINDS, P, choices, newGame, step } from '../src/engine/index';
import type { FightKind, GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';
import { mercAbilityIds, runFoeAbilities, runMercAbility } from './harness';

/** every number in the state is finite; every unit at or under max HP */
function sane(s: GameState): string | null {
  const walk = (x: unknown, path: string): string | null => {
    if (typeof x === 'number') return Number.isFinite(x) ? null : `${path} = ${x}`;
    if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { const r = walk(v, `${path}.${k}`); if (r) return r; }
    return null;
  };
  const bad = walk(s, 'state');
  if (bad) return bad;
  for (const u of Object.values(s.fight?.units ?? {})) if (u.hp > u.maxHp || u.hp < 0) return `${u.name} HP ${u.hp}/${u.maxHp}`;
  return null;
}

describe('skirmish carry (D-0173)', () => {
  it('HP, stress, injuries and deaths carry into the next fight; retreat adds 20 stress', () => {
    let s = newGame({ seed: 42, level: 2, kind: 'room' });
    const f0 = s.fight!;
    const ids = Object.values(f0.units).filter(u => u.side === 'merc').map(u => u.id);
    f0.units[ids[0]!]!.hp = 5; f0.units[ids[1]!]!.injuries = ['Fever']; f0.units[ids[2]!]!.stress = 30;
    s = step(s, { t: 'retreat' }).state;
    expect(s.skirmish!.squad.find(u => u.id === ids[2])!.stress).toBe(50);
    s = step(s, choices(s).find(c => c.id === 'hallway')!.cmd).state;
    const u = (id: string) => s.fight!.units[id]!;
    expect(u(ids[0]!).hp).toBeLessThanOrEqual(5);
    expect(u(ids[1]!).injuries).toContain('Fever');
    expect(s.skirmish!.kind).toBe('hallway');
    expect(s.skirmish!.fights).toBe(2);
    s.skirmish!.squad[0]!.dead = true;
    s.fight!.result = 'win'; s.screen = 'fightEnd';
    s = step(s, choices(s).find(c => c.id === 'next')!.cmd).state;
    expect(s.fight!.units[s.skirmish!.squad[0]!.id]).toBeUndefined();
    s.fight!.result = 'win'; s.screen = 'fightEnd';
    s = step(s, choices(s).find(c => c.id === 'new')!.cmd).state;
    expect(Object.values(s.fight!.units).filter(x => x.side === 'merc')).toHaveLength(4);
    expect(s.skirmish!.fights).toBe(1);
  });
});

describe('skirmish smoke (Step 1)', () => {
  it('150 auto fights across families, kinds and levels 1/4/8 end cleanly within the round cap', () => {
    const results: Record<string, number> = { win: 0, loss: 0, retreat: 0 };
    let fights = 0;
    for (let g = 0; g < 50; g++) {
      const level = [1, 4, 8][g % 3]!, family = FAMILIES[g % FAMILIES.length]!;
      let s = newGame({ seed: 500 + g, level, family, kind: FIGHT_KINDS[g % 3] as FightKind, size: g % 7 === 0 ? 3 : 4 });
      for (let k = 0; k < 3; k++) {
        if (k > 0) { // the same squad carries on into another kind (attrition), a fresh one if it fell
          const want = FIGHT_KINDS[(g + k) % 3]!;
          const c = choices(s).find(x => x.cmd.t === 'newFight' && x.cmd.kind === want && !x.cmd.fresh) ?? choices(s).find(x => x.cmd.t === 'newFight' && x.cmd.kind === want)!;
          s = step(s, c.cmd).state;
        }
        let n = 0;
        while (!s.fight!.result) {
          const c = autoPick(choices(s));
          expect(c, `no choice, game ${g} fight ${k}`).toBeDefined();
          const r = step(s, c!.cmd);
          expect(r.events.find(e => e.t === 'error')).toBeUndefined();
          s = r.state;
          const why = sane(s);
          expect(why, `game ${g} fight ${k}`).toBeNull();
          expect(++n).toBeLessThan(1500);
        }
        expect(s.fight!.round).toBeLessThanOrEqual(P.roundCap);
        results[s.fight!.result]!++;
        fights++;
      }
    }
    expect(fights).toBe(150);
    expect(results.win).toBeGreaterThan(0);
  }, 120_000);

  it('every merc ability resolves once in a fixture fight', () => {
    const ids = mercAbilityIds();
    expect(ids.length).toBeGreaterThanOrEqual(260);
    const res = ids.map((id, i) => runMercAbility(id, i));
    expect(res.filter(r => !r.ok).map(r => `${r.id}: ${r.error}`)).toEqual([]);
    expect(res.filter(r => !r.used).map(r => r.id)).toEqual([]);
  }, 60_000);

  it('every foe roster ability resolves once', () => {
    const res = runFoeAbilities();
    expect(res.filter(r => !r.ok).map(r => `${r.id}: ${r.error}`)).toEqual([]);
    expect(res.filter(r => !r.used).map(r => r.id)).toEqual([]);
  }, 60_000);
});
