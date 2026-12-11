// D-1189 (D-1103 point 773): each good on a need's tab has a who-draws-it mode: Everyone, Nobody (D-0450's floor keeps a merc's last
// good of a basic need on, said by name) or Custom (the per-unit ticks, and whether units joining later get it). A unit that joins
// takes its side's Nobody / Custom-no defaults (houseUnit, on hire and when a thrall is made).
import { describe, expect, it } from 'vitest';
import { accessView, choices, goodAccess, hasAccess, newGame, step } from '../src/engine';
import { houseUnit, makeBuilding, needItems, treeOf } from '../src/engine/base';
import { renderScreen } from '../src/cli/screen';
import type { Command, GameEvent, GameState, Merc } from '../src/engine/types';
import { applyRosterCommand } from '../src/engine/roster';

/** Seed 5 on the Food tab with a tier-2 Mess Hall serving Meat beside vegetables and fruit (rations.test's set-up). */
function food(): GameState {
  const s: GameState = { ...newGame({ seed: 5 }), screen: { name: 'needs', id: 'Food', from: 'base' } };
  const b = makeBuilding('Mess Hall'), t2 = treeOf('Mess Hall').find(n => n.kind === 'tier' && n.tier === 2)!;
  b.nodes[t2.id] = 1; b.nodes[needItems('Food').find(i => i.label === 'Meat')!.node!] = 1; b.tier = 2;
  b.nodes[needItems('Food').find(i => i.label === 'Fruit')!.node!] = 1; // D-1103 point 1361: Fruit is a T1 purchase
  b.jobs[0]!.workers = [s.roster.mercs[0]!.id];
  s.base.buildings['Mess Hall'] = b;
  return s;
}
const ok = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const mode = (good: string, m: 'everyone' | 'nobody' | 'custom'): Command => ({ t: 'accessMode', need: 'Food', good, mode: m });
/** food() with Food's second ration good, fruit (D-1103 point 1356), on Nobody: vegetables and meat are each merc's two Food goods. */
const noFruit = (): GameState => ok(food(), mode('fruit', 'nobody'));
/** A new merc joining: a copy of one with a fresh id, put on the roster and housed (as the hire does). */
function join(s: GameState): Merc {
  const m: Merc = { ...JSON.parse(JSON.stringify(s.roster.mercs[0]!)), id: `u${s.nextId++}`, name: 'Newcomer' };
  s.roster.mercs.push(m);
  houseUnit(s, m.id, false);
  return m;
}

describe('D-1189: Everyone / Nobody / Custom per good', () => {
  it('starts on Everyone; Nobody switches every merc off, Everyone back on; each is a listed choice', () => {
    let s = food();
    expect(goodAccess(s, false, 'vegetables')).toEqual({ mode: 'everyone', recruits: true });
    const ids = choices(s).filter(c => c.cmd.t === 'accessMode' && c.cmd.good === 'vegetables').map(c => c.id);
    expect(ids.some(i => i.startsWith('an'))).toBe(true);
    expect(ids.some(i => i.startsWith('ac'))).toBe(true);
    expect(ids.some(i => i.startsWith('ae'))).toBe(false); // already Everyone
    s = ok(s, mode('vegetables', 'nobody'));
    expect(s.roster.mercs.every(m => !hasAccess(s, m.id, 'vegetables'))).toBe(true);
    expect(accessView(s, 'Food', 'vegetables')).toMatchObject({ mode: 'nobody', recruits: false, on: 0, kept: [] });
    s = ok(s, mode('vegetables', 'everyone'));
    expect(s.roster.mercs.every(m => hasAccess(s, m.id, 'vegetables'))).toBe(true);
    expect(s.base.goodAccess).toBeUndefined(); // Everyone is the default: nothing stored
  });
  it('Nobody respects the floor: a merc\'s last Food good stays on, named in the view and the event', () => {
    let s = noFruit();
    s = ok(s, mode('vegetables', 'nobody'));
    const r = step(s, mode('meat', 'nobody'));
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    s = r.state;
    const v = accessView(s, 'Food', 'meat');
    expect(v.mode).toBe('nobody');
    expect(v.on).toBe(s.roster.mercs.length); // every merc's last Food good
    expect(v.kept.map(k => k.unit)).toEqual(s.roster.mercs.map(m => m.id));
    expect(v.kept[0]!.why).toMatch(/last Food good/);
    expect(r.events.some(e => /Kept on/.test(e.text ?? ''))).toBe(true);
    expect(renderScreen(s, choices(s))).toMatch(/meat: NOBODY .*kept on by the basic-need floor/);
  });
  it('Custom keeps the per-unit ticks and lists the new-recruit switch; from Everyone recruits start yes, from Nobody no', () => {
    let s = food();
    s = ok(s, mode('vegetables', 'custom'));
    expect(goodAccess(s, false, 'vegetables')).toEqual({ mode: 'custom', recruits: true });
    const ar = choices(s).find(c => c.cmd.t === 'accessRecruits' && c.cmd.good === 'vegetables')!;
    expect(ar.id).toMatch(/^ar\d+$/);
    s = ok(s, ar.cmd);
    expect(goodAccess(s, false, 'vegetables').recruits).toBe(false);
    let n = ok(food(), mode('meat', 'nobody'));
    n = ok(n, mode('meat', 'custom'));
    expect(goodAccess(n, false, 'meat')).toEqual({ mode: 'custom', recruits: false });
    expect(renderScreen(n, choices(n))).toMatch(/meat: CUSTOM \(0\/\d+ draw it\) · new recruits go without/);
  });
  it('a single tick turns Everyone or Nobody into Custom, new recruits as the mode had them', () => {
    let s = noFruit();
    const m = s.roster.mercs[1]!;
    s = ok(s, { t: 'access', unit: m.id, good: 'meat', on: false });
    expect(goodAccess(s, false, 'meat')).toEqual({ mode: 'custom', recruits: true });
    s = ok(s, mode('vegetables', 'nobody'));
    expect(accessView(s, 'Food', 'vegetables').kept.map(k => k.unit)).toEqual([m.id]); // its meat is off: vegetables is its last
    s = ok(s, mode('meat', 'everyone')); // its meat back on frees it: Nobody holds, its vegetables go off too
    expect(hasAccess(s, m.id, 'vegetables')).toBe(false);
    expect(accessView(s, 'Food', 'vegetables')).toMatchObject({ mode: 'nobody', on: 0, kept: [] });
    s = ok(s, { t: 'access', unit: m.id, good: 'vegetables', on: true });
    expect(goodAccess(s, false, 'vegetables')).toEqual({ mode: 'custom', recruits: false });
  });
  it('a unit that joins takes the defaults: Nobody and Custom-no switch it off, Everyone and Custom-yes leave it on', () => {
    let s = noFruit();
    s = ok(s, mode('vegetables', 'nobody'));
    s = ok(s, mode('meat', 'custom'));
    let a = join(s);
    expect(hasAccess(s, a.id, 'vegetables')).toBe(false);
    expect(hasAccess(s, a.id, 'meat')).toBe(true);
    s = ok(s, choices(s).find(c => c.cmd.t === 'accessRecruits' && c.cmd.good === 'meat')!.cmd); // new recruits: no
    a = join(s);
    // both off would leave Food bare: the floor keeps the later one on (vegetables went first, so meat is its last Food good)
    expect(hasAccess(s, a.id, 'vegetables')).toBe(false);
    expect(hasAccess(s, a.id, 'meat')).toBe(true);
    s = ok(s, mode('vegetables', 'everyone'));
    a = join(s);
    expect(hasAccess(s, a.id, 'vegetables')).toBe(true);
    expect(hasAccess(s, a.id, 'meat')).toBe(false);
  });
  it('the hire takes the defaults too (houseUnit)', () => {
    let s = food();
    s = ok(s, mode('vegetables', 'nobody'));
    const m: Merc = { ...JSON.parse(JSON.stringify(s.roster.mercs[0]!)), id: 'u9999', name: 'Hired', captive: false };
    s.roster.met = [m];
    s.base.buildings.Dormitory!.rooms.push({ variant: 0, occupant: null });
    const ev: GameEvent[] = [];
    applyRosterCommand(s, { t: 'hire', unit: m.id }, ev);
    expect(ev.some(e => e.t === 'hire')).toBe(true);
    expect(hasAccess(s, m.id, 'vegetables')).toBe(false);
    expect(hasAccess(s, m.id, 'meat')).toBe(true);
  });
});
