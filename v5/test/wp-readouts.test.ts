// The work-point readouts (D-0492, D-0503, D-0504, D-0505): every Research effect line says whether a node raises Base WP or
// Effectiveness, by how much and of what, derived from one place (wp.ts raisesOf); the card, the tile's tip, the assign preview and the
// buy preview all read buildingWp; the text UI prints the same figures as the GUI's view models.
import { describe, expect, it } from 'vitest';
import { LANE_BUILDINGS, assignAdd, buildingKey, buildingTree, choices, everyNode, newGame, previewBuy, buyPreviewText, treeNodes, workNote, workChange, type RNode } from '../src/engine';
import { applyBaseCommand, buildingWp, raisesOf, raisesText, treeOf } from '../src/engine/base';
import { P } from '../src/engine/params';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { roomyHold } from './unlock-helpers';

// D-0760 (E-0340): these tests read rules from before a Morale building's worker place moved to tier 2 and its standing work
// (they put a worker in a tier-1 Mess Hall or Infirmary); D-0760's own rules are tested in need-places.test.ts
P.base.placeTier = {}; P.base.needStanding = 0; // each test file runs in its own module scope


function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
/** Planning with the Library, a Garden, a Mess Hall and a Farm built; plenty of gold, goods and Prestige. */
function rich(): GameState {
  const s = roomyHold(newGame({ seed: 2 }));
  s.phase = 'plan';
  s.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e3; // D-1103 points 619, 622: hides for the Halls T2 step
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of ['Garden', 'Mess Hall', 'Farm']) { run(s, { t: 'build', building: b }); }
  s.stock.mushrooms = 30;
  return { ...s, screen: { name: 'research' } };
}
const nodes = (s: GameState): RNode[] => everyNode(s);
/** The state on a building's card (its assign choices are listed there). */
const onCard = (s: GameState, id: string): GameState => ({ ...s, screen: { name: 'building', id } });
/** Staff a building's worker Job with the first merc the card offers. */
function staff(s: GameState, b: string): void {
  // D-1179: prefer a unit with no Job yet (seed 2's starters moved, and the first one listed for the Library was the Mess Hall's)
  const busy = new Set(Object.values(s.base.buildings).flatMap(x => x.jobs.flatMap(j => j.workers)));
  const cs = choices(onCard(s, b)).filter(x => x.cmd.t === 'assign' && x.cmd.building === b);
  const c = cs.find(x => x.cmd.t === 'assign' && !busy.has(x.cmd.unit)) ?? cs[0];
  expect(c, `someone can work ${b}`).toBeDefined();
  run(s, c!.cmd as BaseCommand);
}

describe('Research effect lines say what a node raises, from data (D-0503)', () => {
  it('every node\'s line carries its raises text; "effectiveness" and "base" appear exactly when the node raises that part', () => {
    const s = rich();
    for (const n of nodes(s)) {
      const rs = n.effect.raises;
      expect(n.effect.lever === 'base' || n.effect.lever === 'eff' ? n.effect.lever : null, n.name).toBe(rs[0]?.part ?? null);
      if (rs.length) expect(n.line, `${n.building} ${n.key}`).toContain(raisesText(rs));
      expect(/effectiveness/.test(n.line), `${n.building} ${n.key}: ${n.line}`).toBe(rs.some(r => r.part === 'eff'));
      expect(/\bbase\b/.test(n.line), `${n.building} ${n.key}: ${n.line}`).toBe(rs.some(r => r.part === 'base'));
    }
  });
  it.skip('derives the part from the node kind in one place: raisesOf', () => {
    const t2 = (b: string) => raisesOf(b, treeOf(b).find(n => n.id === 't2')!);
    expect(t2('Farm')).toEqual([{ part: 'eff', of: 'output', amount: Math.round(P.base.tierStepMod * 100), unit: '%' }]);
    expect(t2('Mess Hall')[0]).toMatchObject({ part: 'eff', of: 'Food' });
    expect(t2('Library')).toEqual([expect.objectContaining({ part: 'eff', of: 'Prestige' })]); // D-0666: a Prestige step gives what every step gives
    expect(t2('Garden')).toEqual([expect.objectContaining({ part: 'eff', of: 'Prestige' })]);
    const meat = treeOf('Mess Hall').find(n => n.id === 'toggle:Mushrooms')!;
    expect(raisesOf('Mess Hall', meat)).toEqual([{ part: 'base', of: 'Food', amount: 2, unit: 'points' }]); // goods consumed feed the base
    expect(raisesOf('Farm', treeOf('Farm').find(n => n.kind === 'slot')!)).toEqual([]);
  });
  it.skip('shows it in the tree and in the text UI Research screen, line for line', () => {
    const s = rich();
    const mess = buildingTree(s, 'Mess Hall'), gar = buildingTree(s, 'Garden');
    expect(treeNodes(mess).find(n => n.key === 't2')!.line).toBe(`+${Math.round(P.base.tierStepMod * 100)}% Food effectiveness · opens 3 dishes, Second servings`);
    expect(treeNodes(mess).find(n => n.key === 'toggle:Mushrooms')!.line).toBe('+2 base Food a merc while mushrooms is in stock');
    const g2 = treeNodes(gar).find(n => n.key === 't2')!.line;
    expect(g2).toContain(`+${Math.round(P.base.tierStepMod * 100)}% Prestige effectiveness`);
    expect(g2).not.toMatch(/◆|base work/); // D-0666: no ◆ and no standing base a step
    expect(treeNodes(gar).find(n => n.key === 'toggle:Running Water')!.line).toBe('uses water worth 25% of its work before effectiveness: +50% Prestige effectiveness'); // D-1024: twice its net, and what its goods are worth
    for (const b of ['Mess Hall', 'Garden']) {
      const text = renderScreen(s, textChoices(s), [b]);
      for (const n of treeNodes(buildingTree(s, b)).filter(x => x.effect.raises.length && x.branch !== 'gold')) expect(text, `${b} ${n.key}`).toContain(n.line);
    }
  });
});

describe('the building card and the tile read buildingWp (D-0504)', () => {
  it('buildingKey carries buildingWp\'s figure and one words line, the same in the tile\'s tip', () => {
    const s = rich();
    const k = buildingKey(s, 'Garden'), w = buildingWp(s, 'Garden');
    expect(k.base).toBeCloseTo(w.base);
    expect(k.effMult).toBeCloseTo(w.eff);
    expect(k.workText).toMatch(/^work [\d.]+: base [\d.]+ × effectiveness \d\.\d\d$/);
    expect(k.tip).toContain(k.workText);
    expect(buildingKey(s, 'Dormitory').workText).toBe('');
  });
  it('an unstaffed Prestige building shows 0 and says it needs a worker; a Morale building says goods feed its base and a worker adds', () => {
    const s = rich();
    const g = buildingKey(s, 'Garden');
    expect(g.idle).toBe(true);
    expect(g.value).toBe(0);
    const cs = choices(onCard(s, 'Garden')), add = assignAdd(cs, 'Garden');
    expect(add).not.toBeNull();
    expect(workNote(g, add)).toMatch(/^Nobody works here, so it holds no Prestige: it needs a worker \(\+[\d.]+ work\)\.$/);
    const m = buildingKey(s, 'Mess Hall');
    expect(workNote(m, assignAdd(choices(onCard(s, 'Mess Hall')), 'Mess Hall'))).toMatch(/goods .*feed its base; a worker adds to it/);
    expect(workNote(buildingKey(s, 'Farm'))).toBeNull();
    const lib = buildingKey(s, 'Library');
    expect(workNote(lib)).toBe(lib.idle ? 'Nobody works here, so it holds no Prestige: it needs a worker.' : null);
  });
  it('the GUI card and the text card print the same work line and note', () => {
    const s = onCard(rich(), 'Garden');
    const text = renderScreen(s, textChoices(s), []);
    const k = buildingKey(s, 'Garden');
    expect(text).toContain(k.workText);
    expect(text).toContain(workNote(k, assignAdd(choices(s), 'Garden'))!);
    const ms = onCard(rich(), 'Mess Hall');
    expect(renderScreen(ms, textChoices(ms), [])).toContain(workNote(buildingKey(ms, 'Mess Hall'), assignAdd(choices(ms), 'Mess Hall'))!);
  });
});

describe('before and after moves the work (D-0505)', () => {
  it('an assign choice previews the building\'s work after, and it matches the real assign within a rounding', () => {
    const s = rich();
    const c = choices(onCard(s, 'Garden')).find(x => x.cmd.t === 'assign' && x.cmd.building === 'Garden')!;
    const pv = c.preview as { wp: number; from: number; to: number };
    expect(pv.from).toBeCloseTo(buildingWp(s, 'Garden').wp, 1);
    expect(pv.to).toBeGreaterThan(pv.from);
    run(s, c.cmd as BaseCommand);
    expect(buildingWp(s, 'Garden').wp).toBeCloseTo(pv.to, 0);
  });
  it('a tier step\'s buy preview carries the work before and after, and says which half moved', () => {
    const s = rich();
    staff(s, 'Mess Hall'); // a production-like building has no work without a worker, so its step has nothing to multiply
    // D-1179: seed 2's starters moved; only the Server holds Lore, so a second merc is handed it for the Library (the Server stays put)
    const cook = s.base.buildings['Mess Hall']!.jobs[0]!.workers[0];
    s.roster.mercs.find(m => m.id !== cook)!.skills.Lore ??= { star: 1, level: 1, xp: 0 };
    staff(s, 'Library');   // ... and a Prestige building none either (D-0666); its step raises Effectiveness only, every building alike
    const find = (b: string, key: string) => treeNodes(buildingTree(s, b)).find(n => n.key === key)!;
    const m = previewBuy(s, find('Mess Hall', 't2'));
    expect(m.ok).toBe(true);
    expect(m.work.before).not.toBeNull();
    expect(m.work.after!.eff).toBeGreaterThan(m.work.before!.eff);
    expect(workChange(m)).toMatch(/^work [\d.]+ → [\d.]+ \(effectiveness ×1\.\d\d → ×1\.\d\d\)$/);
    expect(buyPreviewText(m)).toContain(workChange(m));
    const lib = previewBuy(s, find('Library', 't2'));
    expect(lib.work.after!.base).toBeCloseTo(lib.work.before!.base);
    expect(workChange(lib)).not.toMatch(/base/);
  });
  it('the text upgrade screen\'s look prints the same after line', () => {
    const s = rich();
    const n = treeNodes(buildingTree(s, 'Mess Hall')).find(x => x.key === 't2')!;
    const own = { ...s, screen: { name: 'research' as const, id: 'Mess Hall', from: 'base' as const } }; // D-1192: the Mess Hall's own screen
    const text = renderScreen(own, textChoices(own), ['look', n.choice ?? 't2']);
    expect(text).toContain(buyPreviewText(previewBuy(s, n)));
  });
});
