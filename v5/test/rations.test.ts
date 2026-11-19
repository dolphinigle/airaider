// D-0449 to D-0452: the five basic needs are always on. The starting stock (D-0452), the rations drawn with no building and no
// Morale before the building (D-0449, D-0451), the floor (D-0450), the Drink leave ladder and no forage grace (D-0449), and the
// Medicine shortage (D-0451). mercs.md "Food and Drink leave", base.md "Morale: the six needs", loop.md step 2.
import { traitMoraleOf } from '../src/engine/base/week';
import { unmetPenaltyOf } from '../src/engine/base/week';
import { describe, expect, it } from 'vitest';
import { P, RATION_GOOD, choices, estimateQuest, goodsView, hasAccess, medicineOut, moraleSources, needNotes, newGame, previewWeek, rationView, step, stockView, unmetMercs, weekPlan } from '../src/engine';
import { accessLock, applyBaseCommand, consumeNeeds, rationDraw, makeBuilding, needItems, noFed, setMorale, treeOf } from '../src/engine/base';
import { MEDICINE_GOODS } from '../src/engine/stock';
import { startHp } from '../src/engine/fight';
import { homeComing, maxHp, newWeekRoster } from '../src/engine/roster';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { BASIC_NEEDS } from '../src/engine/data';
import type { Command, GameEvent, GameState } from '../src/engine/types';

function by(s: GameState, id: string): GameState {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
}
/** Skip the quest, end the week, read the report, on to the next board (no events, so nothing is met free). */
const weekOn = (s: GameState): GameState => { s.events.active = []; let x = by(s, 'skip'); x = by(x, 'end'); return by(x, 'next'); };
const staffedMessHall = (s: GameState): void => {
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
  s.base.buildings['Mess Hall'].jobs[0]!.workers = [s.roster.mercs[0]!.id];
};

describe('D-0452: the starting stock', () => {
  it('a new game holds one tier-1 ration good per basic need (the ledger\'s): Food, Water, Herbs, linen and Wood; Entertainment none', () => {
    const s = newGame({ seed: 1 });
    expect(RATION_GOOD).toEqual({ Food: 'vegetables', Drink: 'water', Hygiene: 'wood', Clothing: 'linen', Medicine: 'herbs' });
    for (const need of BASIC_NEEDS) {
      expect(needItems(need).find(i => i.tier === 1)!.goods).toEqual([RATION_GOOD[need]]);
      expect(s.stock[RATION_GOOD[need]!]).toBe(P.start.stock[RATION_GOOD[need]!]);
      if (need !== 'Clothing') expect(s.stock[RATION_GOOD[need]!]).toBeGreaterThan(0); // D-1046: no linen at the start
    }
  });
  it.skip('a clock: with no producer the starters\' rations run Food and Water out first, in a few weeks', () => {
    const s = newGame({ seed: 1 }), draw = s.roster.mercs.length * rationDraw('water'); // D-0927: each ration item its own X
    const weeks = (g: string): number => (s.stock[g] ?? 0) / draw;
    expect(weeks('vegetables')).toBeGreaterThanOrEqual(2);
    expect(weeks('vegetables')).toBeLessThanOrEqual(6);
    expect(weeks('water')).toBeLessThanOrEqual(weeks('herbs'));
    expect(weeks('vegetables')).toBeLessThanOrEqual(weeks('linen'));
    // the text UI's and the GUI's ration view: every basic need's goods, stock and the change this week expects
    const view = rationView({ ...s, screen: { name: 'base' } });
    expect(view.map(r => r.need)).toEqual([...BASIC_NEEDS]);
    expect(view.find(r => r.need === 'Food')).toMatchObject({ goods: ['vegetables'], stock: s.stock.vegetables });
    const drink = view.find(r => r.need === 'Drink')!; // Drink: no trait changes the draw (Fat and Skinny eat more or less Food)
    expect(drink).toMatchObject({ goods: ['water'], stock: s.stock.water });
    const loss = draw + (s.stock.water! - draw) * P.base.decay.goods; // D-0790: the week's draw, then decay on what is left
    expect(drink.change).toBeCloseTo(-loss, 5);
    expect(drink.weeks).toBe(Math.floor(s.stock.water! / loss + 1e-9));
  });
});

describe('D-0449, D-0451: rations with no building, no Morale before it', () => {
  it('with no need building each merc draws its tier-1 X of every basic ration good; nothing scores Morale; Food\'s zero penalty stays', () => {
    const s = newGame({ seed: 2 }), ev: GameEvent[] = [];
    const before = { ...s.stock }, n = s.roster.mercs.length, fed = noFed();
    s.base.flows = {};
    consumeNeeds(s, ev, fed);
    for (const need of BASIC_NEEDS) {
      const g = RATION_GOOD[need]!, eats = need === 'Food' ? s.roster.mercs.reduce((a, m) => a + 1 + m.traits.reduce((x, t) => x + (P.roster.traitFood[t.name] ?? 0), 0), 0) : n;
      expect(before[g]! - s.stock[g]!).toBeCloseTo((before[g] ?? 0) > 0 ? eats * rationDraw(g) : 0, 6); // D-0791, D-0927: a tier-1 good's X at its value
    }
    expect(s.roster.mercs.every(m => Object.keys(m.needs).length === 0)).toBe(true); // a ration gives no Morale (D-0449 item 3)
    expect(s.roster.mercs.every(m => fed.Food[m.id] === 1 && fed.Drink[m.id] === 1)).toBe(true); // but the mercs are fed and watered
    setMorale(s, ev);
    const m = s.roster.mercs[0]!, traits = traitMoraleOf(m);
    expect(m.morale).toBeCloseTo(traits - unmetPenaltyOf('Food', m.level) - unmetPenaltyOf('Clothing', m.level), 6); // D-0307 as it was: no Food Morale, the penalty; D-1046: no linen, Clothing unmet
    expect(m.unmet).toEqual(['Food', 'Clothing']); // D-0546: a ration drawn meets Drink and Hygiene (no penalty), not Food; Clothing has no linen (D-1046)
  });
  it('a need with none of its goods in stock draws nothing and leaves the merc short; no stock goes negative', () => {
    const s = newGame({ seed: 2 }), fed = noFed();
    s.stock.water = 0; s.stock.herbs = 0;
    consumeNeeds(s, [], fed);
    expect(s.stock.water).toBe(0);
    expect(s.stock.herbs).toBe(0);
    expect(s.roster.mercs.every(m => fed.Drink[m.id] === 0 && fed.Food[m.id] === 1)).toBe(true);
    expect(Object.values(s.stock).every(x => x >= 0)).toBe(true);
  });
  it.skip('D-0546: a basic need whose goods are all out is unmet: each takes its penalty (Medicine none); the Morale list, the Needs notes and End week say so', () => {
    const s = newGame({ seed: 2 }), ev: GameEvent[] = [];
    for (const g of ['water', 'wood', 'linen', 'herbs']) s.stock[g] = 0;
    s.base.flows = {};
    consumeNeeds(s, ev);
    setMorale(s, ev);
    const m = s.roster.mercs[0]!, traits = traitMoraleOf(m), u = P.morale.unmetPenalty;
    expect(m.unmet).toEqual(['Food', 'Drink', 'Hygiene', 'Clothing']);
    expect(m.morale).toBeCloseTo(traits - u.Food! - u.Drink! - u.Hygiene! - u.Clothing!, 6);
    // the screens read the projection of the week as planned (the same stock, all four out)
    const t = newGame({ seed: 2 });
    for (const g of ['water', 'wood', 'linen', 'herbs']) t.stock[g] = 0;
    const rows = moraleSources(t, t.roster.mercs[0]!).rows.filter(r => r.kind === 'penalty');
    expect(rows.map(r => r.value)).toEqual([-u.Hygiene!, -u.Clothing!, -u.Food!, -u.Drink!]);
    for (const r of rows) expect(r.label, 'a penalty row names its cause, never a bare "No Food"').toMatch(/not built|has no worker|dark|ran out|out$|off$|reached/);
    expect(needNotes(t, 'Drink', unmetMercs(t).Drink).some(x => x.startsWith('UNMET this week (none of its goods): −2 Morale each'))).toBe(true);
    expect(choices({ ...t, screen: { name: 'base' } }).find(c => c.id === 'end')!.label).toContain('unmet: Food −2 Morale');
    expect(weekPlan(t).warnings.find(w => w.kind === 'short')!.text).toMatch(/unmet: Food −2 Morale \(.*\), Drink −2 \(.*\), Hygiene −1 \(.*\), Clothing −1 \(.*\)/);
  });
  it('Morale counts once the core building stands, staffed or not (D-0495); a worker adds its service points', () => {
    const s = newGame({ seed: 3 });
    expect(s.roster.mercs.every(m => m.needs.Food == null)).toBe(true); // no building: a ration only
    consumeNeeds(s, []);
    expect(s.roster.mercs.every(m => m.needs.Food == null)).toBe(true);
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
    s.base.output = {};
    const veg = s.stock.vegetables!;
    consumeNeeds(s, []); // built and unstaffed: the goods give Morale
    const bare = s.roster.mercs[0]!.needs.Food ?? 0;
    expect(bare).toBeGreaterThan(0);
    expect(s.stock.vegetables!).toBeLessThan(veg);
    s.base.output = { 'Mess Hall': 4 }; // a worker adds service points
    consumeNeeds(s, []);
    expect(s.roster.mercs[0]!.needs.Food ?? 0).toBeGreaterThan(bare);
  });
  it('D-0903, D-0918: thralls draw the five basics as a ration (the Keep\'s vegetables, herbs and linen, the Discipline\'s wood and water), no Terror; captives in the pens draw nothing', () => {
    const s = newGame({ seed: 4 }), m = s.roster.mercs.pop()!;
    m.thrall = true; s.roster.thralls.push(m);
    for (const g of Object.values(RATION_GOOD)) s.stock[g] = 100;
    const before = { ...s.stock }, q = 1; // D-0927: each dread item its own X, whatever sits beside it (wood no longer halves for water)
    const thrall: Record<string, number> = { water: q, vegetables: q, herbs: q, linen: q, wood: q };
    consumeNeeds(s, []);
    for (const need of BASIC_NEEDS.filter(n => n !== 'Food')) {
      const g = RATION_GOOD[need]!;
      expect(before[g]! - s.stock[g]!, g).toBeCloseTo((s.roster.mercs.length + thrall[g]!) * rationDraw(g), 6);
    }
    expect(m.needs).toEqual({});
  });
});

describe('D-0450: the floor', () => {
  it('the last good of a basic need cannot be switched off: listed with its reason, refused by the engine; another good on frees it', () => {
    const s: GameState = { ...newGame({ seed: 5 }), screen: { name: 'needs', id: 'Food', from: 'base' } };
    const m = s.roster.mercs[0]!;
    // the ration good is on the tab before the Mess Hall (D-0451), greyed: no untick choice, the reason from accessLock
    expect(choices(s).some(c => c.cmd.t === 'access' && c.cmd.unit === m.id && c.cmd.good === 'vegetables')).toBe(false);
    expect(accessLock(s, m.id, 'vegetables')).toMatch(/vegetables is .*'s last Food good/);
    const r = step(s, { t: 'access', unit: m.id, good: 'vegetables', on: false });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
    expect(r.state.base.noAccess[m.id]).toBeUndefined();
    const ev: GameEvent[] = [], raw = JSON.parse(JSON.stringify(s)) as GameState; // the module itself refuses too, saying why
    applyBaseCommand(raw, { t: 'access', unit: m.id, good: 'vegetables', on: false }, ev);
    expect(ev.some(e => e.t === 'error' && /last Food good/.test(e.text))).toBe(true);
    // a Mess Hall at tier 2 serving Mushrooms too: vegetables may go, then Mushrooms is the last
    const b = makeBuilding('Mess Hall', 4), t2 = treeOf('Mess Hall').find(n => n.kind === 'tier' && n.tier === 2)!;
    const meat = needItems('Food').find(i => i.label === 'Mushrooms')!.node!;
    b.nodes[t2.id] = 1; b.nodes[meat] = 1; b.tier = 2;
    s.base.buildings['Mess Hall'] = b;
    expect(accessLock(s, m.id, 'vegetables')).toBeNull();
    const off = step(s, { t: 'access', unit: m.id, good: 'vegetables', on: false } as Command);
    expect(off.events.filter(e => e.t === 'error')).toEqual([]);
    expect(accessLock(off.state, m.id, 'mushrooms')).toMatch(/last Food good/);
  });
  it('the floor holds where the goods are drawn: the item with a merc\'s last ticked good switched off or gone, the ration good comes back on', () => {
    let s: GameState = { ...newGame({ seed: 5 }), screen: { name: 'needs', id: 'Food', from: 'base' } };
    staffedMessHall(s);
    const m = s.roster.mercs[1]!, b = s.base.buildings['Mess Hall']!, t2 = treeOf('Mess Hall').find(n => n.kind === 'tier' && n.tier === 2)!;
    const meat = needItems('Food').find(i => i.label === 'Mushrooms')!.node!;
    b.nodes[t2.id] = 1; b.nodes[meat] = 1; b.tier = 2;
    s.stock.vegetables = 50; s.stock.mushrooms = 50;
    s = step(s, { t: 'access', unit: m.id, good: 'vegetables', on: false }).state;
    expect(hasAccess(s, m.id, 'vegetables')).toBe(false);
    // the building's toggle switches Mushrooms off: the merc's untick of vegetables no longer holds (D-0450)
    const toggle = (x: GameState, on: boolean): GameState => { // the building's own command (its screen lists it)
      const y = JSON.parse(JSON.stringify(x)) as GameState, ev: GameEvent[] = [];
      applyBaseCommand(y, { t: 'toggle', building: 'Mess Hall', toggle: meat, on }, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
      return y;
    };
    const off = toggle(s, false);
    expect(hasAccess(off, m.id, 'vegetables')).toBe(true);
    expect(accessLock(off, m.id, 'vegetables')).toMatch(/last Food good/);
    expect(choices(off).some(c => c.cmd.t === 'access' && c.cmd.unit === m.id && c.cmd.good === 'vegetables')).toBe(false);
    for (const x of [off, (() => { const d = JSON.parse(JSON.stringify(s)) as GameState; d.base.buildings['Mess Hall']!.nodes[meat] = 0; return d; })()]) { // toggled off; the node gone (as dark or Disabled)
      x.base.output = { 'Mess Hall': 1 };
      const fed = noFed(), veg = x.stock.vegetables!;
      consumeNeeds(x, [], fed);
      expect(fed.Food[m.id]).toBe(1);
      expect(x.stock.vegetables!).toBeLessThan(veg);
      expect((x.roster.mercs.find(y => y.id === m.id)!.needs.Food ?? 0)).toBeGreaterThan(0);
    }
    // Mushrooms back on: the old untick holds again
    const back = toggle(off, true);
    expect(hasAccess(back, m.id, 'vegetables')).toBe(false);
  });
  it('after a building toggle, every listed access choice changes the good (D-0877: no good serves two needs)', () => {
    let s: GameState = { ...newGame({ seed: 5 }), screen: { name: 'needs', id: 'Drink', from: 'base' } };
    const m = s.roster.mercs[1]!;
    const b = makeBuilding('Tavern', 4), t2 = treeOf('Tavern').find(n => n.kind === 'tier' && n.tier === 2)!;
    b.nodes[t2.id] = 1; b.nodes[needItems('Drink').find(i => i.label === 'Milk')!.node!] = 1; b.tier = 2;
    s.base.buildings.Tavern = b;
    s = step(s, { t: 'access', unit: m.id, good: 'water', on: false }).state; // Milk on: water may go
    expect(hasAccess(s, m.id, 'water')).toBe(false);
    s.base.buildings.Tavern!.toggles['toggle:Milk'] = false; // the Tavern's Milk off: the Drink floor keeps water on
    expect(hasAccess(s, m.id, 'water')).toBe(true);
    expect(accessLock(s, m.id, 'water')).toMatch(/last Drink good/);
    for (const tab of BASIC_NEEDS) { // no listed choice is a no-op
      const x: GameState = { ...s, screen: { name: 'needs', id: tab, from: 'base' } };
      for (const c of choices(x)) if (c.cmd.t === 'access') {
        const y = step(x, c.cmd);
        expect(y.events.filter(e => e.t === 'error'), c.label).toEqual([]);
        expect(hasAccess(y.state, c.cmd.unit, c.cmd.good), c.label).toBe(c.cmd.on);
      }
    }
  });
  it('the Needs notes, the same words in both UIs: ration only before the building, the leave ladder, no medicine', () => {
    const s = newGame({ seed: 5 });
    expect(needNotes(s, 'Food')).toEqual([expect.stringMatching(/^RATION ONLY: each merc draws .* vegetables a week .*no Morale until the Mess Hall is built/), `${P.food.leaveAt} short weeks in a row and a merc leaves`]);
    expect(needNotes(s, 'Entertainment')[0]).toMatch(/no ration/);
    expect(needNotes(s, 'Medicine').some(x => /NO MEDICINE/.test(x))).toBe(false);
    for (const g of MEDICINE_GOODS) s.stock[g] = 0;
    expect(needNotes(s, 'Medicine')).toContain('NO MEDICINE: the wounded stay wounded');
    staffedMessHall(s);
    expect(needNotes(s, 'Food')).toEqual([`${P.food.leaveAt} short weeks in a row and a merc leaves`]);
  });
  it('Entertainment and the thralls\' dreads have no floor', () => {
    const s = newGame({ seed: 5 }), m = s.roster.mercs[0]!;
    expect(accessLock(s, m.id, 'games')).toBeNull();
    expect(accessLock(s, 'nobody', 'vegetables')).toBeNull();
  });
});

describe('D-0449: the Drink ladder, from week 1, no forage grace', () => {
  it('no water: Thirsty week 1, warned week 2 on End week and the Week plan, leaves on the 3rd short week (cause thirst)', () => {
    let s = newGame({ seed: 6 });
    s.stock.water = 0; s.stock.vegetables = 50; s.stock.herbs = 50;
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.thirst === 1 && m.hunger == null)).toBe(true);
    expect(s.history.at(-1)!.tally.leave).toBeUndefined();
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.thirst === 2)).toBe(true);
    s.events.active = [];
    const base = by(s, 'skip'), end = choices(base).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/LEAVING: .* goes if Drink is short this week \(2 short weeks in a row; this week looks short\)/);
    const warn = weekPlan(base).warnings.filter(w => /WILL LEAVE if Drink/.test(w.text));
    expect(warn).toHaveLength(s.roster.mercs.length);
    expect(warn[0]!.fix).toMatchObject({ screen: 'stock' }); // no Tavern: the Stock (buy or make water)
    expect(warn[0]).toMatchObject({ kind: 'leaving', need: 'Drink', n: P.food.leaveAt - 1, of: P.food.leaveAt }); // the card's '🥤 2/3'
    expect(warn[0]!.units).toHaveLength(1);
    const r = by(by(base, 'end'), 'next');
    expect(r.roster.mercs).toHaveLength(3 - P.food.leavePerWeek);
    expect(r.roster.fallen.at(-1)).toMatchObject({ cause: 'thirst' });
    expect(r.history.at(-1)!.tally.leave).toBe(P.food.leavePerWeek);
    expect(r.report!.lines.some(l => / LEFT: Drink was short 3 weeks in a row/.test(l))).toBe(true);
  });
  it('Food counts from week 1 with no Mess Hall (no forage grace): no vegetables, Hungry after the first week', () => {
    let s = newGame({ seed: 6 });
    s.stock.vegetables = 0;
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.hunger === 1 && m.thirst == null)).toBe(true);
  });
  it('a watered week resets the Drink count; each need keeps its own count', () => {
    let s = newGame({ seed: 6 });
    s.stock.water = 0;
    s = weekOn(s);
    s.stock.water = 50;
    s.stock.vegetables = 0;
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.thirst == null && m.hunger === 1)).toBe(true);
    expect(s.report!.lines.some(l => /watered again: the Drink count resets/.test(l))).toBe(true);
  });
});

describe('D-0451: the Medicine shortage', () => {
  /** A game with a squad on the run, its result set, the first goer at `hp`. */
  function afterRun(medicine: boolean, hp = 7): { s: GameState; id: string } {
    let s = newGame({ seed: 8 });
    staffedMessHall(s);
    s.events.active = [];
    s = by(s, 'q1'); s = by(s, 'fill'); s = by(s, 'ok'); s = by(s, 'end');
    expect(s.phase).toBe('run');
    const run = s.quest.run!, id = run.squad[0]!;
    run.hp[id] = hp; run.result = 'retreat';
    for (const g of MEDICINE_GOODS) s.stock[g] = 0;
    if (medicine) s.stock.herbs = 1;
    return { s, id };
  }
  it('any Medicine good in stock: the squad heals fully when it comes home (D-0305)', () => {
    const { s, id } = afterRun(true), ev: GameEvent[] = [];
    resolveWeek(s, s.quest.run!.squad, ev);
    const m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.hp).toBe(maxHp(m));
    expect(m.wound).toBeUndefined();
    expect(s.report!.lines.some(l => /No medicine/.test(l))).toBe(false);
  });
  it('every Medicine good out: the wounded keep their HP into next week; the report, the Week plan, start HP and the odds read it', () => {
    const { s, id } = afterRun(false), ev: GameEvent[] = [];
    expect(medicineOut(s)).toBe(true);
    resolveWeek(s, s.quest.run!.squad, ev);
    let m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.wound).toBe(maxHp(m) - 7);
    expect(m.hp).toBe(7);
    expect(s.report!.lines.some(l => /No medicine: the wounded stay wounded/.test(l))).toBe(true);
    startNextWeek(s, []);
    m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.hp).toBe(Math.max(1, maxHp(m) - m.wound!)); // carried over the week's turn
    expect(startHp(s, m)).toBe(m.hp); // the fight start HP and the shown odds (estimateQuest) start from it
    const whole = JSON.parse(JSON.stringify(s)) as GameState;
    for (const x of whole.roster.mercs) { delete x.wound; x.hp = maxHp(x); }
    const q = s.quest.board[0]!, squad = [id];
    expect(estimateQuest(s, q, squad).win).toBeLessThanOrEqual(estimateQuest(whole, q, squad).win);
    const plan = weekPlan({ ...s, phase: 'plan', screen: { name: 'base' } });
    expect(plan.warnings.some(w => /^No medicine: the wounded stay wounded/.test(w.text))).toBe(true);
    expect(plan.rows.find(r => r.unit === id)!.note).toMatch(/wounded: HP \d+\/\d+ \(no medicine\)/);
    const end = choices({ ...s, phase: 'plan', screen: { name: 'base' } }).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/No medicine: the wounded stay wounded/);
    // a week with Medicine in stock heals everyone fully, the wound gone
    s.stock.herbs = 1;
    homeComing(s, [], []);
    m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.wound).toBeUndefined();
    expect(m.hp).toBe(maxHp(m));
    newWeekRoster(s);
    expect(m.hp).toBe(maxHp(m));
  });
  it('a merc who stayed home is not wounded by the shortage; no wounded, no report line', () => {
    const s = newGame({ seed: 8 });
    for (const g of MEDICINE_GOODS) s.stock[g] = 0;
    expect(homeComing(s, [], [])).toEqual([]);
    expect(s.roster.mercs.every(m => m.hp === maxHp(m) && m.wound == null)).toBe(true);
    expect(weekPlan(s).warnings.some(w => /No medicine/.test(w.text))).toBe(true); // the plan still warns: the squad will not heal
  });
});

describe('D-0451, D-0452: the stock view (the resource panel, the Stock screens, the text header)', () => {
  it('every good in stock with this week\'s forecast, the weeks it lasts, low when it runs out within P.food.lowWeeks; the groups sum their goods', () => {
    const s = newGame({ seed: 1 });
    const left = 1.5 * s.roster.mercs.length * rationDraw('water'); // E-0368: a week and a half of the starters' Drink ration (D-0927's X)
    s.stock.water = left;
    const e = previewWeek(s), v = stockView(s, e);
    for (const g of Object.keys(s.stock).filter(g => s.stock[g]! > 0.05)) expect(v.goods.some(x => x.good === g), g).toBe(true);
    const water = v.goods.find(x => x.good === 'water')!;
    expect(water.net).toBeCloseTo(e.goods.find(x => x.good === 'water')!.net, 9);
    expect(water.weeks).toBe(Math.floor(left / -water.net + 1e-9));
    expect(water.low).toBe(true);
    expect(water.madeAt).toContain('Work Yard');
    expect(v.goods.find(x => x.good === 'wood')!.low).toBe(false);
    for (const g of v.groups) expect(g.change).toBeCloseTo(g.goods.reduce((a, x) => a + x.net, 0), 9);
    expect(rationView(s, e).find(r => r.need === 'Drink')!.low).toBe(true);
    // outside planning (null): the stock alone, no change
    expect(stockView(s, null).goods.every(x => x.net === 0)).toBe(true);
  });
  it.skip('D-0484: the Goods are the stock beyond the rations: a header counts its own goods alone, a group of ration goods alone is left out', () => {
    const s = newGame({ seed: 7 }); // the opening holds the five ration goods only: no Goods group
    expect(goodsView(s)).toEqual([]);
    s.stock.fruit = 3; // Food beside the vegetables ration: the header is the fruit's, the vegetables named, never counted
    const e = previewWeek(s), food = goodsView(s, e).find(g => g.name === 'Food')!;
    expect(food).toMatchObject({ total: 3, low: false, rations: ['vegetables'] });
    expect(food.change).toBeCloseTo(-3 * P.base.decay.perishable, 9); // D-0790: the fruit only decays
    expect(food.weeks).toBe(Math.floor(1 / P.base.decay.perishable + 1e-9));
    expect(food.goods.map(x => x.good)).toEqual(['fruit']);
    expect(goodsView(s, e).flatMap(g => g.goods).some(x => rationView(s, e).some(r => r.goods.includes(x.good)))).toBe(false);
    // the vegetables running low do not mark the Food header; the fruit running low does, with its own weeks left
    const veg = rationView(s, { ...e, goods: e.goods.map(x => (x.good === 'vegetables' ? { ...x, net: -5 } : x)) }).find(r => r.need === 'Food')!;
    expect(veg.low).toBe(true);
    expect(goodsView(s, { ...e, goods: e.goods.map(x => (x.good === 'vegetables' ? { ...x, used: 5, net: -5 } : x)) })[0]!.low).toBe(false);
    const short = goodsView(s, { ...e, goods: [...e.goods, { good: 'fruit', before: 3, made: 0, used: 2, net: -2, after: 1 }] })[0]!;
    expect(short).toMatchObject({ name: 'Food', total: 3, change: -2, weeks: 1, low: true });
  });
  it('the Medicine row shows the drawn goods (the herbs clock); OUT and the healing note follow medicineOut', () => {
    const s = newGame({ seed: 1 });
    for (const g of MEDICINE_GOODS) delete s.stock[g];
    s.stock.herbs = 3; s.stock.planks = 20; // planks are a Medicine good (Splints) but never the herbs ration
    let row = rationView(s, null).find(r => r.need === 'Medicine')!;
    expect(row).toMatchObject({ goods: ['herbs'], stock: 3, out: false, note: null });
    delete s.stock.herbs; // herbs out, planks in stock: the herbs show 0 and low, the wounded still heal (D-0451)
    expect(medicineOut(s)).toBe(false);
    row = rationView(s, null).find(r => r.need === 'Medicine')!;
    expect(row).toMatchObject({ goods: ['herbs'], stock: 0, low: true, out: false });
    expect(row.note).toContain('planks');
    delete s.stock.planks;
    expect(medicineOut(s)).toBe(true);
    expect(rationView(s, null).find(r => r.need === 'Medicine')).toMatchObject({ stock: 0, low: true, out: true, note: null });
  });
});

describe('determinism', () => {
  it('the same seed and commands play the same weeks, rations and ladders included', () => {
    const play = (): string => { let s = newGame({ seed: 9 }); s.stock.water = 0.5; for (let i = 0; i < 5; i++) s = weekOn(s); return JSON.stringify(s); };
    expect(play()).toBe(play());
  });
});
