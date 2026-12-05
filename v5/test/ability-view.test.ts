// D-1149 (D-1103 point 626): an ability's shown numbers are the fight's own. Two game mercs on two abilities each: the shown hit is the
// sim's logged hit on the front foe, the shown interval the gap between its logged uses, the DoT the sim's, the single-target damage a
// second (hit + DoT) ÷ interval, and an effect's shown size the sim's logged one; the text UI's line carries them and the mods' words.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { abilityLine, abilityView, fighterView, fightMerc, runFight } from '../src/engine/fight';
import { maxHp, newMerc, rollBattleSkill } from '../src/engine/roster';
import { FOE_ABILITIES, type BattleSkill } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import type { AbilityMod, FightEvent, FightInput, FightMerc, Foe, GameState, Merc } from '../src/engine/types';

const PLACE = { ...P.fight.place };
beforeAll(() => { P.fight.place.Melee = [0]; P.fight.place.Ranged = [0]; }); // the card leaves the place bonus out (it moves with the line)
afterAll(() => { Object.assign(P.fight.place, PLACE); });

function gameMerc(s: GameState, cls: BattleSkill, ability: string, level: number, mods: AbilityMod[]): Merc {
  const m = newMerc(s, { battle: 0 });
  m.level = level;
  m.attrs = { STR: 120, DEX: 90, INT: 110, CHA: 100, CON: 100 };
  m.traits = [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
  m.skills = { [cls]: { star: 3, level, xp: 0 } };
  m.battle = [{ ...rollBattleSkill(seedRng(level), cls, 3), ability, name: FOE_ABILITIES[ability]!.name, mods }];
  delete m.improvised;
  m.moraleLevel = level;
  m.hp = maxHp(m);
  return m;
}
const foe = (id: string): Foe => ({ id, name: id, hp: 1e6, maxHp: 1e6, hit: 0.01, timer: 3, boss: false });
type Act = Extract<FightEvent, { t: 'act' }>;
const fight = (f: FightMerc, foes: Foe[]): FightEvent[] => {
  const input: FightInput = { level: 1, mercs: [{ ...f, crit: 0 }], foes, mods: [], weak: null, resist: null };
  return runFight(input, seedRng(3)).events;
};
const actsOf = (ev: FightEvent[], id: string): Act[] => ev.filter((e): e is Act => e.t === 'act' && e.unit === id);

describe('D-1149: the shown numbers are the fight\'s own', () => {
  const s = newGame({ seed: 11 });
  const cases: { label: string; m: Merc }[] = [
    { label: 'Cleave, Potent + Quick (a cooldown off the tick grid)', m: gameMerc(s, 'Melee', 'cleave', 4, [{ mod: 'Potent' }, { mod: 'Quick' }]) },
    { label: 'DoT, Poisonous + Heavy', m: gameMerc(s, 'Ranged', 'dot', 9, [{ mod: 'Poisonous' }, { mod: 'Heavy' }]) },
    { label: 'Guard, Keen + to Fire', m: gameMerc(s, 'Melee', 'guard', 6, [{ mod: 'Keen' }, { mod: 'to', type: 'Fire' }]) },
    { label: 'Area Attack, Strong', m: gameMerc(s, 'Magic', 'area', 12, [{ mod: 'Strong' }]) },
  ];
  for (const { label, m } of cases) it(label, () => {
    const f = fightMerc(s, m, maxHp(m)), v = abilityView(f);
    expect(fighterView(s, m).ab).toEqual(v); // both UIs read fighterView
    const ev = fight(f, [foe('x'), foe('y')]), acts = actsOf(ev, m.id);
    expect(acts.length).toBeGreaterThan(4);
    // its hit on the front foe, as the sim logs it (one decimal)
    for (const a of acts.slice(0, 4)) expect(a.hits.find(h => h.to === 'x')!.amount).toBeCloseTo(v.per, 1);
    // the seconds between uses: the cooldown on the tick grid
    for (let i = 1; i < 4; i++) expect(acts[i]!.at - acts[i - 1]!.at).toBeCloseTo(v.every, 6);
    // the DoT on the front foe: what its first hit leaves there (its ticks before the second hit lands, the rest after)
    const ticks = ev.filter((e): e is Extract<FightEvent, { t: 'hurt' }> => e.t === 'hurt' && e.unit === 'x' && e.cause === 'DoT');
    if (v.dot > 0) expect(ticks.filter(t => t.at <= acts[0]!.at + P.foes.dotSeconds + 1e-6 && t.at < acts[1]!.at).reduce((a, t) => a + t.amount, 0)).toBeGreaterThan(0);
    else expect(ticks).toHaveLength(0);
    // over the fight: the front foe takes (hit + DoT) a use, so the shown damage a second is the fight's
    const taken = acts.length * v.per + ticks.reduce((a, t) => a + t.amount, 0);
    const unpaid = v.dot; // at most the last use's DoT is left unpaid at the end (ticks once a second over dotSeconds)
    expect(taken).toBeGreaterThan(acts.length * (v.per + v.dot) - unpaid - 1);
    expect(taken).toBeLessThanOrEqual(acts.length * (v.per + v.dot) + 1);
    expect(v.dps).toBeCloseTo((v.per + v.dot) / v.every, 9);
    // the text UI's line: the hit, the damage a second, the type, every mod by name with its words
    const line = abilityLine(v);
    expect(line).toContain(v.hitText); expect(line).toContain(`${v.dpsText} (single target)`); expect(line).toContain(v.typeText);
    for (const x of v.mods) { expect(x.text, x.name).toBeTruthy(); expect(line).toContain(`${x.name} (${x.text})`); }
  });

  it('an effect\'s shown size is the sim\'s: Guard\'s block, logged as its help', () => {
    const m = cases[2]!.m, f = fightMerc(s, m, maxHp(m)), v = abilityView(f);
    const help = actsOf(fight(f, [foe('x')]), m.id)[0]!.help.find(h => h.kind === 'ward')!;
    expect(v.gives).toBe(`blocks ${help.amount < 10 ? help.amount : Math.round(help.amount)} of the next hit it takes`);
    expect(v.type).toBe('Fire'); expect(v.typeText).toBe('Fire');
  });

  it('a sample line reads as the designer asked', () => {
    const v = abilityView(fightMerc(s, cases[0]!.m, maxHp(cases[0]!.m)));
    expect(abilityLine(v)).toMatch(/^[\d.]+ every 1\.9s \([\d.]+ to the next foe\), [\d.]+ a second \(single target\) · Physical · mods: Potent \(hits 10% harder, already in its hit\), Quick \(attacks 8% faster, already in its timer\)$/);
  });
});
