import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { P, choices, newGame, prestigeBreakdown, previewWeek, step, type GameState } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { JOBS } from '../src/engine/data';

function fixture(buildings = ['Work Yard', 'Workshop', 'Library']): GameState {
  const s = newGame({ seed: 179772 });
  s.screen = { name: 'base' };
  s.stock = { wood: 10, vegetables: 10 };
  s.base.prestige.rungs = 6; s.base.prestige.boxes = 1; // D-1103 point 1365's ladder: through rung 5 (◆28, a lootbox whose goods are no home result); E-0383: the first rungs and box rung paid already (the Library's week would reach them, and a rung's reward is not a home result)
  buildings.forEach((name, i) => {
    const b = s.base.buildings[name] ??= makeBuilding(name), m = s.roster.mercs[i]!;
    const skill = JOBS[name]![0]!.skill;
    m.skills[skill as keyof typeof m.skills] = { star: 3, level: 3, xp: 0 };
    m.moraleLevel = 20;
    m.attrs = { STR: 100, DEX: 100, CON: 100, INT: 100, CHA: 100 };
    m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender');
    b.jobs[0]!.workers = [m.id];
  });
  return s;
}

// D-0363 removed the blanket Prestige for a standing building (P.prestige.perBuilding is 0); these tests are about the itemized view,
// which still lists the source when a tuning run sets it back, so they switch it on
const blanket = P.prestige.perBuilding;
beforeEach(() => { P.prestige.perBuilding = 3; });
afterEach(() => { P.prestige.perBuilding = blanket; });

describe('expected weekly home results (D-0350)', () => {
  it('D-0353: sources match the held snapshot and next resolution without changing the save', () => {
    const s = fixture(), before = JSON.stringify(s), p = prestigeBreakdown(s);
    expect(p.held).toBe(9);
    expect(p.sources.find(x => x.name === 'Buildings standing')!.now).toBe(9);
    expect(p.sources.find(x => x.name === 'Library')!.now).toBe(0);
    expect(p.sources.find(x => x.name === 'Library')!.expected).toBeGreaterThan(0);
    const actual = step(s, { t: 'endWeek' }).state;
    expect(p.expected).toBe(actual.base.prestige.held);
    expect(p.free).toBe(p.held - p.inUse);
    expect(JSON.stringify(s)).toBe(before);
  });
  it('D-0353: Prestige opens from the board and base with a working Back choice', () => {
    for (const name of ['board', 'base'] as const) {
      const s = newGame({ seed: 1 }); s.screen = { name };
      const open = choices(s).find(c => c.id === 'prestige')!;
      const menu = step(s, open.cmd).state;
      expect(menu.screen.name).toBe('prestige');
      expect(choices(menu).some(c => c.id === 'prestige')).toBe(false);
      expect(step(menu, choices(menu).find(c => c.id === 'back')!.cmd).state.screen.name).toBe(name);
    }
  });
  it('D-0354: names every building and keeps newly built ones out of the held snapshot', () => {
    const s = fixture(), p = prestigeBreakdown(s);
    const standing = p.sources.find(x => x.name === 'Buildings standing')!;
    expect(standing.details.find(x => x.name === 'Dormitory')).toMatchObject({ now: 3, expected: 3 });
    expect(standing.details.find(x => x.name === 'Library')).toMatchObject({ now: 0, expected: 3 });
    const r1 = (n: number) => Math.round(n * 10) / 10;
    for (const source of p.sources) {
      expect(r1(source.details.reduce((n, d) => n + (d.now ?? 0), 0))).toBe(source.now);
      expect(r1(source.details.reduce((n, d) => n + d.expected, 0))).toBe(source.expected);
    }
    expect(p.sources.find(x => x.name === 'Library')!.details.some(d => d.name === 'Librarian work')).toBe(true);
  });
  it('D-0354: old saves recover complete building snapshots but leave ambiguous current detail unavailable', () => {
    const s = newGame({ seed: 1 });
    delete s.base.prestige.sourceDetails;
    expect(prestigeBreakdown(s).sources.find(x => x.name === 'Buildings standing')!.details.every(d => d.now === 3)).toBe(true);
    s.base.buildings.Library = makeBuilding('Library');
    const before = JSON.stringify(s);
    const old = prestigeBreakdown(s).sources.find(x => x.name === 'Buildings standing')!;
    expect(old.now).toBe(9);
    expect(old.details.every(d => d.now === null)).toBe(true);
    expect(old.details.find(d => d.name === 'Library')!.expected).toBe(3);
    expect(JSON.stringify(s)).toBe(before);
    s.screen = { name: 'base' };
    const updated = step(s, { t: 'endWeek' }).state;
    expect(prestigeBreakdown(updated).sources.find(x => x.name === 'Buildings standing')!.details.every(d => d.now === 3)).toBe(true);
  });
  it('matches actual resolution, including wood produced and consumed by recipes, and preserves the save', () => {
    const s = fixture(), before = JSON.stringify(s), e = previewWeek(s);
    expect(JSON.stringify(s)).toBe(before);
    expect(previewWeek(s)).toEqual(e);
    const wood = e.goods.find(g => g.good === 'wood')!;
    expect(wood.made).toBeGreaterThan(0);
    expect(wood.used).toBeGreaterThan(0);
    const actual = step(s, { t: 'endWeek' }).state;
    expect(e.gold.after).toBe(actual.gold);
    expect(e.wages).toBe(actual.report!.wages);
    expect(e.prestige.held).toBe(actual.base.prestige.held);
    for (const g of e.goods) {
      expect(g.after).toBeCloseTo(actual.stock[g.good] ?? 0);
      expect(g.made).toBeCloseTo(actual.report!.made[g.good] ?? 0);
      expect(g.used).toBeCloseTo(actual.report!.used[g.good] ?? 0);
      expect(g.net).toBeCloseTo(g.after - g.before);
    }
  });
  it.skip('counts need consumption, toggles and fractional goods in the same order as resolution', () => {
    const s = fixture(['Work Yard', 'Library', 'Mess Hall']);
    const library = s.base.buildings.Library!;
    library.nodes = { t2: 1, 'toggle:Lamplight': 1 };
    library.toggles['toggle:Lamplight'] = true;
    s.stock.oil = 10;
    const e = previewWeek(s), actual = step(s, { t: 'endWeek' }).state;
    expect(e.goods.find(g => g.good === 'vegetables')!.used).toBeGreaterThan(0);
    expect(e.goods.find(g => g.good === 'oil')!.used).toBeGreaterThan(0);
    for (const g of e.goods) expect(g.after).toBeCloseTo(actual.stock[g.good] ?? 0);
    expect(e.prestige.held).toBe(actual.base.prestige.held);
  });
  it('updates when workers leave on a quest, and when production reaches its target', () => {
    const s = fixture(), m = s.roster.mercs[0]!, q = s.quest.board[0]!;
    const normal = previewWeek(s).goods.find(g => g.good === 'wood')!.made;
    s.quest.plan = { ...s.quest.plan, quest: q.id, squad: [m.id] };
    expect(q.size).toBe(1);
    expect(previewWeek(s).goods.find(g => g.good === 'wood')!.made).toBe(0);
    s.quest.plan.squad = [];
    s.base.buildings['Work Yard']!.targets = { wood: s.stock.wood! + 0.25 };
    expect(previewWeek(s).goods.find(g => g.good === 'wood')!.made).toBeCloseTo(0.25);
    expect(normal).toBeGreaterThan(0.25);
  });
  it('reports a held Prestige change rather than accumulating another payout, and is included in End week', () => {
    const s = fixture();
    s.base.prestige.held = 100;
    const e = previewWeek(s);
    expect(e.prestige.change).toBe(e.prestige.held - 100);
    expect(e.prestige.change).toBeLessThan(0);
    expect(choices(s).find(c => c.id === 'end')!.preview!.expected).toEqual(e);
  });
});
