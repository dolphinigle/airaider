// D-1179, D-1236 (docs/design/relics.md): the Reliquary, staffless as the Warehouse (D-0968): building it opens the Relic menu; its
// Effectiveness (1 + P.base.tierStepMod a tier step) multiplies every held relic's mods. Every merc holds at most one relic, every thrall
// from the Reliquary's tier 2; a relic given works from the next week. No building, room or cell holds a relic. D-1237: a picked relic
// offers its orbs and the hunt on the Relic menu (test/relic-mods.test.ts covers the roll, the orbs and the hunt).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { RELIQUARY, canHoldRelic, makeBuilding, relicMorale, relicOf, relicWorks, syncWorn, treeOf } from '../src/engine/base';
import { attrTenths, bestFit, newMerc, relicFor, relicPower, relicsFor, reliquaryE, skillLevel } from '../src/engine/roster';
import { BUILDINGS, JOBS, RESEARCH_NODES } from '../src/engine/data';
import type { GameEvent, GameState, Merc, Relic } from '../src/engine/types';
import { HABITS, autoPick } from '../src/cli/policy';
import { buildingModParts } from '../src/engine/base/rules';

function send(s: GameState, cmd: Parameters<typeof step>[1]): { s: GameState; ev: GameEvent[] } {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return { s: r.state, ev: r.events };
}
const relic = (id: string, x: Partial<Relic> = {}): Relic => ({ id, name: `Relic ${id}`, type: 'Baubles', star: 3, value: 100, mods: [], holder: null, text: '', ...x });
/** A game with the Reliquary standing at `tier`. */
function withReliquary(seed: number, tier: 1 | 2 | 3 | 4 = 1): GameState {
  const s = newGame({ seed });
  s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY);
  s.base.buildings[RELIQUARY]!.tier = tier;
  for (let t = 2; t <= tier; t++) s.base.buildings[RELIQUARY]!.nodes[`t${t}`] = 1;
  s.screen = { name: 'relics', from: 'base' };
  return s;
}

describe('D-1236: the staffless Reliquary', () => {
  it('no Job, no toggles, no notices; researched; building it opens the Relic menu', () => {
    expect(BUILDINGS[RELIQUARY]).toBeDefined();
    expect(JOBS[RELIQUARY]).toEqual([]);
    expect(treeOf(RELIQUARY).some(n => n.kind === 'toggle' || /notice/i.test(n.id))).toBe(false);
    expect(RESEARCH_NODES[RELIQUARY]).toBeDefined();
    const s0 = newGame({ seed: 2 });
    s0.phase = 'plan';
    expect(choices({ ...s0, screen: { name: 'base' } }).some(c => c.cmd.t === 'open' && c.cmd.screen === 'relics')).toBe(false);
    const s = withReliquary(2);
    s.phase = 'plan';
    expect(choices({ ...s, screen: { name: 'base' } }).some(c => c.cmd.t === 'open' && c.cmd.screen === 'relics')).toBe(true);
  });

  it('its Effectiveness is 1 + 0.1 a tier step, and multiplies a held relic\'s skill mod', () => {
    expect(P.base.tierStepMod).toBe(0.1);
    expect(reliquaryE(newGame({ seed: 1 }))).toBe(1);
    for (const tier of [1, 2, 3, 4] as const) expect(reliquaryE(withReliquary(1, tier))).toBeCloseTo(1 + 0.1 * (tier - 1));
    const lvAt = (tier: 1 | 2 | 3 | 4): number => {
      const s = withReliquary(9, tier), m = s.roster.mercs[0]!;
      m.skills.Cooking = { star: 2, level: 3, xp: 0 };
      const lv = skillLevel(m, 'Cooking');
      s.roster.relics.push(relic('r900', { mods: [{ mod: 'skill:Cooking', star: 4 }], holder: m.id, given: s.week - 1 }));
      syncWorn(s);
      return skillLevel(s.roster.mercs[0]!, 'Cooking') - lv;
    };
    const z = P.relic.size.skillTenths / 10;
    expect(lvAt(1)).toBeCloseTo(4 * z, 5);
    expect(lvAt(4)).toBeCloseTo(Math.round(4 * 1.3 * P.relic.size.skillTenths) / 10, 5);
    expect(lvAt(4)).toBeGreaterThan(lvAt(1));
  });
});

describe('D-1179: the Relic menu and the one relic a unit holds', () => {
  it('before the Reliquary nobody holds a relic; built (tier 1), every merc and every thrall can hold one (D-1103 point 1228; was thralls from tier 2)', () => {
    const s0 = newGame({ seed: 2 });
    expect(canHoldRelic(s0, s0.roster.mercs[0]!.id)).toBe(false);
    const s = withReliquary(2, 1), t = newMerc(s, { thrall: true });
    s.roster.thralls.push(t);
    s.roster.relics.push(relic('r900'));
    expect(canHoldRelic(s, s.roster.mercs[0]!.id)).toBe(true);
    expect(canHoldRelic(s, t.id)).toBe(true);
    s.screen = { name: 'relics', id: t.id, from: 'base' };
    expect(send(s, { t: 'giveRelic', relic: 'r900', unit: t.id }).s.roster.relics[0]!.holder).toBe(t.id);
  });

  it('a relic given works at once (its mods, Morale; D-1103 point 1033); taking it off stops it at once', () => {
    let s = withReliquary(9);
    const m = s.roster.mercs[0]!;
    m.skills.Cooking = { star: 2, level: 3, xp: 0 };
    s.roster.relics.push(relic('r910', { star: 2, mods: [{ mod: 'skill:Cooking', star: 2 }, { mod: 'attr:DEX', star: 2 }, { mod: 'morale', star: 2 }] }));
    const lv = skillLevel(m, 'Cooking'), dex = attrTenths(m, 'DEX');
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    const give = choices(s).find(c => c.cmd.t === 'giveRelic' && c.cmd.relic === 'r910')!;
    expect(give.label).not.toMatch(/works from week/);
    s = send(s, give.cmd).s;
    const r = s.roster.relics[0]!;
    expect([r.holder, r.given]).toEqual([m.id, s.week]);
    expect(relicFor(s, m, r).works).toBeNull();
    const n = s.roster.mercs[0]!;
    expect(relicWorks(s, r)).toBe(true);
    expect(n.worn?.relic).toBe('r910');
    expect(skillLevel(n, 'Cooking')).toBeCloseTo(lv + (2 * P.relic.size.skillTenths) / 10);
    expect(attrTenths(n, 'DEX')).toBe(dex + 2 * P.relic.size.attrTenths);
    expect(relicMorale(s, n)).toBeCloseTo(2 * P.morale.roomRelicPerPoint);
    s.screen = { name: 'relics', from: 'base' };
    s = send(s, { t: 'takeRelic', relic: 'r910' }).s;
    expect(s.roster.relics[0]!.holder).toBeNull();
    expect(s.roster.mercs[0]!.worn).toBeUndefined();
    expect(skillLevel(s.roster.mercs[0]!, 'Cooking')).toBeCloseTo(lv);
  });

  it('a mod that does not fit its unit does nothing (a skill it lacks)', () => {
    const s = withReliquary(9), m = s.roster.mercs[0]!;
    delete m.skills.Alchemy;
    const r = relic('r915', { mods: [{ mod: 'skill:Alchemy', star: 3 }] });
    expect(relicPower(m, r)).toBe(0);
    expect(relicFor(s, m, r).lands).toEqual([false]);
  });

  it('picking a unit sorts the stock by what each relic gives it; a give over its own swaps it back to the stock', () => {
    let s = withReliquary(3);
    const m = s.roster.mercs[0]!, mod = { mod: 'morale' };
    s.roster.relics.push(relic('r930', { mods: [{ ...mod, star: 1 }] }), relic('r931', { mods: [{ ...mod, star: 4 }] }), relic('r932', { mods: [{ ...mod, star: 2 }] }));
    expect(relicsFor(s, m).map(f => f.relic.id)).toEqual(['r931', 'r932', 'r930']);
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    expect(choices(s).filter(c => c.cmd.t === 'giveRelic').map(c => (c.cmd as { relic: string }).relic)).toEqual(['r931', 'r932', 'r930']);
    s = send(s, { t: 'giveRelic', relic: 'r930', unit: m.id }).s;
    s = send(s, { t: 'giveRelic', relic: 'r931', unit: m.id }).s;
    expect(relicOf(s, m.id)?.id).toBe('r931');
    expect(s.roster.relics.find(r => r.id === 'r930')!.holder).toBeNull();
  });

  it('D-1103 point 1009: Best fit gives each loose relic where it gains most (the gain over what the unit holds), skips pinned units; listed as rbf', () => {
    let s = withReliquary(3);
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc], mod = (star: number) => ({ mod: 'morale', star });
    s.roster.relics.push(relic('r940', { mods: [mod(4)] }), relic('r941', { mods: [mod(2)], holder: a.id, given: 1 }), relic('r943', { mods: [mod(1)] }));
    // r940 (4): b, holding nothing, gains 4 (a only 2); then r943 (1): c gains 1 (a would lose 1)
    expect(bestFit(s).map(m => [m.relic.id, m.unit.id, m.gain])).toEqual([['r940', b.id, 4], ['r943', c.id, 1]]);
    expect(bestFit(s, [b.id]).map(m => [m.relic.id, m.unit.id])).toEqual([['r940', c.id]]); // b pinned: c takes r940; r943 would cost a
    const rbf = choices(s).find(x => x.id === 'rbf')!;
    expect(rbf.label).toMatch(/Best fit: 2 moves/);
    s = send(s, rbf.cmd).s;
    expect([relicOf(s, a.id)?.id, relicOf(s, b.id)?.id, relicOf(s, c.id)?.id]).toEqual(['r941', 'r940', 'r943']);
    expect(bestFit(s)).toEqual([]);
    expect(choices(s).some(x => x.id === 'rbf')).toBe(false);
    // pinned: the GUI sends skip
    let t = withReliquary(3);
    t.roster.relics.push(relic('r942', { mods: [mod(3)] }));
    t = send(t, { t: 'bestFit', skip: [t.roster.mercs[0]!.id] }).s;
    expect(relicOf(t, t.roster.mercs[0]!.id)).toBeUndefined();
  });

  it('D-1103 point 1009: giveRelic is taken from any screen while planning (the GUI\'s Who gains), refused outside it', () => {
    const s = withReliquary(3), m = s.roster.mercs[1]!;
    s.roster.relics.push(relic('r950', { mods: [{ mod: 'morale', star: 2 }] }));
    s.screen = { name: 'base' };
    const r = step(s, { t: 'giveRelic', relic: 'r950', unit: m.id });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(relicOf(r.state, m.id)?.id).toBe('r950');
    const q = { ...s, phase: 'run' as const };
    expect(step(q, { t: 'giveRelic', relic: 'r950', unit: m.id }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('a picked relic offers each orb stack that works on it and a hunt for its holder\'s skills (text-UI parity)', () => {
    const s = withReliquary(3);
    s.phase = 'plan';
    const m = s.roster.mercs[0]!;
    s.roster.relics.push(relic('r970', { star: 3, value: P.relic.valueRows[4]!, mods: [{ mod: 'morale', star: 2 }], holder: m.id, given: 0 }));
    (s.inv ??= { stacks: [], uses: 0, got: [] }).stacks.push({ kind: 'reroll', star: 3, n: 5 }, { kind: 'reroll', star: 2, n: 5 }, { kind: 'exalt', star: 3, n: 1 });
    s.screen = { name: 'relics', id: 'r970', from: 'base' };
    const cs = choices(s);
    const orbs = cs.filter(c => c.cmd.t === 'useItem');
    expect(orbs).toHaveLength(2); // the 2★ reroll orb cannot work on a 3★ relic
    expect(orbs.every(c => c.cmd.t === 'useItem' && c.cmd.relic === 'r970')).toBe(true);
    const hunts = cs.filter(c => c.cmd.t === 'hunt');
    expect(hunts.length).toBe(Object.keys(m.skills).length);
    expect(hunts[0]!.label).toMatch(/^Hunt .+ ≥★★★ \(5 reroll orbs held\)$/);
    const ex = orbs.find(c => c.cmd.t === 'useItem' && c.cmd.key.startsWith('exalt'))!;
    expect(send(s, ex.cmd).s.roster.relics.find(r => r.id === 'r970')!.mods).toHaveLength(2);
  });

  it('a unit that leaves drops its relic back into the stock', () => {
    let s = withReliquary(5);
    const m = s.roster.mercs[2]!;
    s.roster.relics.push(relic('r940'));
    s.screen = { name: 'relics', id: m.id, from: 'base' };
    s = send(s, { t: 'giveRelic', relic: 'r940', unit: m.id }).s;
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    s = send(s, { t: 'dismiss', unit: m.id }).s;
    expect(s.roster.relics.find(r => r.id === 'r940')!.holder).toBeNull();
  });
});

describe('D-1179: no building, room or cell holds a relic', () => {
  it('no Relic slots research, no housing relic node, no relic on a building\'s Effectiveness, no slot fields', () => {
    expect(treeOf('Dormitory').some(n => n.id === 'relic' || /relic/i.test(n.label))).toBe(false);
    expect(treeOf('Prison').some(n => n.id === 'relic' || /relic/i.test(n.label))).toBe(false);
    const s = newGame({ seed: 1 });
    s.base.buildings['Work Yard']!.tier = 2;
    s.screen = { name: 'research', from: 'base' };
    expect(choices(s).some(c => /Relic slots/.test(c.label))).toBe(false);
    const b = s.base.buildings['Work Yard']!;
    expect(Object.keys(b)).not.toContain('relicWants');
    expect(Object.keys(s.base)).not.toContain('relicSlots');
    expect(buildingModParts(s, b, {}, 0).map(x => x.label)).not.toContain('Relic');
    expect(Object.keys(s.roster.mercs[0]!)).not.toContain('relicType');
  });
});

describe('D-1179: the auto-player and the Relic menu', () => {
  const play = (s: GameState, until: (x: GameState) => boolean): GameState => {
    s = step(s, { t: 'skipQuest' }).state; // to the base
    for (let i = 0; i < 400 && s.phase === 'plan' && !until(s); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
    return s;
  };
  it('gives a unit with no relic its best one', () => {
    let s = withReliquary(7);
    const m = s.roster.mercs[0]!;
    for (const u of s.roster.mercs.slice(1)) s.roster.relics.push(relic(`r9${u.id.slice(1)}`, { holder: u.id, given: 0, mods: [{ mod: 'morale', star: 5 }] }));
    s.roster.relics.push(relic('r950', { mods: [{ mod: 'morale', star: 1 }] }), relic('r951', { mods: [{ mod: 'morale', star: 3 }] }));
    s.screen = { name: 'board' };
    s = play(s, x => !!relicOf(x, m.id));
    expect(relicOf(s, m.id)?.id).toBe('r951');
  });
  it('never swaps for a small gain (a swap costs the unit its relic for a week)', () => {
    let s = withReliquary(7);
    const m = s.roster.mercs[0]!;
    for (const u of s.roster.mercs) s.roster.relics.push(relic(`r8${u.id.slice(1)}`, { holder: u.id, given: 0, mods: [{ mod: 'morale', star: 3 }] }));
    s.roster.relics.push(relic('r960', { mods: [{ mod: 'morale', star: 4 }] }));
    expect(relicPower(m, s.roster.relics.at(-1)!) - relicPower(m, relicOf(s, m.id)!)).toBeLessThan(HABITS.swapGain);
    s.screen = { name: 'board' };
    s = play(s, () => false);
    expect(s.roster.relics.find(r => r.id === 'r960')!.holder).toBeNull();
    expect(relicOf(s, m.id)?.id).toBe(`r8${m.id.slice(1)}`);
  });
});

describe('D-1103 point 1327: a held relic comes off while planning', () => {
  it('is refused outside the planning phase, with no change', () => {
    const s = newGame({ seed: 2 });
    s.roster.relics.push({ id: 'r777', name: 'Test Charm', star: 1, holder: s.roster.mercs[0]!.id, mods: [], type: 'Charm', value: 10 } as never);
    s.phase = 'report' as never;
    const r = step(s, { t: 'takeRelic', relic: 'r777' });
    expect(r.state.roster.relics.find(x => x.id === 'r777')!.holder).toBe(s.roster.mercs[0]!.id);
  });
});
