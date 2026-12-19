// D-0308, D-0468 (readings D-0474): Skill Star-up. Any held skill of a merc or thrall rises ½★ a step to 5★, once the Library
// stands, for gold and the target tier's cost-rung goods, never Prestige, each step dearer; the skill keeps its level and XP.
// Both UIs: the CLI merc card's lines and the listed su<k> choices; the auto-player buys it as a gold sink.
// D-0632: switched off (P.starUp.on false) until the rare endgame item uses it; the mechanism's tests turn it on here and restore it.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { P, choices, newGame, prestigeInUse, starCap, starUpCost, starUpId, starUpLines, starUpRows, step, unitStar, unitWorth } from '../src/engine';
import { applyBaseCommand } from '../src/engine/base';
import { goodValue } from '../src/engine/base/tree';
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import { costMaterials, tierHalf, type SkillName } from '../src/engine/data';
import { renderScreen, textChoices } from '../src/cli/screen';
import { autoPick } from '../src/cli/policy';

/** A new game in planning on the first merc's card, the Library built, plenty of gold and goods. */
function card(seed = 1, library = true): GameState {
  const s = newGame({ seed });
  s.phase = 'plan';
  s.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e4;
  if (library) { const ev: GameEvent[] = []; applyBaseCommand(s, { t: 'build', building: 'Library' }, ev); expect(ev.filter(e => e.t === 'error')).toEqual([]); }
  s.screen = { name: 'merc', id: s.roster.mercs[0]!.id, from: 'roster' };
  return s;
}
const first = (s: GameState): Merc => s.roster.mercs[0]!;
const lowest = (m: Merc): SkillName => (Object.keys(m.skills) as SkillName[]).sort((a, b) => m.skills[a]!.star - m.skills[b]!.star)[0]!;

describe('D-0632: Skill Star-up switched off', () => {
  it('lists no choice, no row and no line, and the auto-player buys none', () => {
    expect(P.starUp.on).toBe(false);
    const s = card(), m = first(s);
    expect(choices(s).filter(c => c.cmd.t === 'starUp')).toEqual([]);
    expect(starUpRows(s, m)).toEqual([]);
    expect(starUpLines(s, m)).toEqual([]);
    expect(renderScreen(s, textChoices(s))).not.toMatch(/Star-up|Raise /);
    const k = m.battle[0]!.skill;
    m.skills[k]!.level = starCap(m.skills[k]!.star);
    let t = s;
    for (let i = 0; i < 400 && t.phase === 'plan'; i++) {
      const c = autoPick(t, choices(t));
      if (!c || c.id === 'end') break;
      const r = step(t, c.cmd);
      expect(r.events.some(e => e.t === 'starUp')).toBe(false);
      t = r.state;
    }
  });
});

describe('D-0474: Skill Star-up (the mechanism, turned on)', () => {
  let was = false;
  beforeAll(() => { was = P.starUp.on; P.starUp.on = true; });
  afterAll(() => { P.starUp.on = was; });

  it('costs gold and the target tier\'s cost-rung goods, never Prestige, each half star dearer', () => {
    let gold = 0, wp = 0;
    for (let to = 1.5; to <= 5; to += 0.5) {
      const c = starUpCost(to);
      expect(c.prestige).toBe(0);
      expect(c.gold).toBeGreaterThan(gold);
      expect(c.wp).toBeGreaterThan(wp);
      expect(c.materials).toEqual(costMaterials(P.starUp.building, tierHalf(Math.ceil(to - 1), true))); // D-1136: its building's line (data costMaterials; was P.base.costMaterials)
      gold = c.gold; wp = c.wp;
    }
    expect(starUpCost(1.5).gold).toBe(P.starUp.gold);
    expect(starUpCost(5).gold).toBeGreaterThan(20 * starUpCost(1.5).gold); // steep: the late steps are the costly ones
  });

  it('opens only with the Library: no choice before, the card says where it opens', () => {
    const s = card(1, false);
    expect(choices(s).filter(c => c.cmd.t === 'starUp')).toEqual([]);
    expect(starUpRows(s, first(s)).every(r => r.why === 'opens with the Library')).toBe(true);
    expect(starUpLines(s, first(s)).join('\n')).toMatch(/opens with the Library/);
  });

  it('raises one skill ½★, pays its gold and goods, keeps the level and XP, lifts the cap and worth; the unit star follows', () => {
    const s = card(), m = first(s), k = lowest(m), sk = m.skills[k]!, from = sk.star, level = sk.level, xp = sk.xp;
    const inUse = prestigeInUse(s), held = s.base.prestige.held, gold = s.gold, stock = { ...s.stock };
    const c = choices(s).find(x => x.id === starUpId(k))!;
    expect(c.label).toMatch(new RegExp(`^Raise ${k} to \\d½?★: \\d+ g|^Raise ${k} to \\d½?★: .* g`));
    const worth = unitWorth(m), cap = starCap(from);
    const r = step(s, c.cmd), m2 = first(r.state), sk2 = m2.skills[k]!;
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    expect(sk2.star).toBe(from + 0.5);
    expect(sk2.level).toBe(level);
    expect(sk2.xp).toBe(xp);
    const cost = starUpCost(from + 0.5);
    expect(r.state.gold).toBe(gold - cost.gold);
    // D-1136: each material pays an even share (D-1165: the Halls line's TX.5 row of the target's tier, at T1 clay + hides)
    for (const g of cost.materials) expect(r.state.stock[g]).toBeCloseTo(stock[g]! - cost.wp / cost.materials.length / goodValue(g), 6);
    expect(prestigeInUse(r.state)).toBe(inUse);
    expect(r.state.base.prestige.held).toBe(held);
    expect(starCap(sk2.star)).toBeGreaterThanOrEqual(cap);
    expect(unitWorth(m2)).toBeGreaterThanOrEqual(worth);
    expect(unitStar(m2)).toBe(Math.max(unitStar(m), sk2.star));
    expect(r.state.tally.starUp).toBe(1);
    expect(r.events.find(e => e.t === 'starUp')).toMatchObject({ unit: m.id, skill: k, from, to: from + 0.5, gold: cost.gold });
  });

  it('stops at 5★, refuses when short, and leaves captives out', () => {
    const s = card(), m = first(s), k = lowest(m);
    m.skills[k]!.star = 5;
    expect(starUpRows(s, m).some(r => r.skill === k)).toBe(false);
    expect(choices(s).some(c => c.id === starUpId(k))).toBe(false);
    s.gold = 0;
    expect(choices(s).filter(c => c.cmd.t === 'starUp')).toEqual([]);
    expect(starUpRows(s, m).every(r => r.short.includes('gold') && /short of gold/.test(r.why ?? ''))).toBe(true);
    const k2 = starUpRows(s, m)[0]!.skill;
    const r = step(s, { t: 'starUp', unit: m.id, skill: k2 });
    expect(r.state).toBe(s); // not listed: refused, nothing changes
    expect(starUpRows(s, { ...m, captive: true })).toEqual([]);
  });

  it('text parity: the CLI merc card prints every row and lists the buys', () => {
    const s = card(), m = first(s);
    const text = renderScreen(s, textChoices(s));
    for (const r of starUpRows(s, m)) expect(text).toContain(`Raise ${r.skill} to`);
    expect(textChoices(s).some(c => c.cmd.t === 'starUp')).toBe(true);
  });

  it('the auto-player buys a star-up for a used skill near its cap with spare gold', () => {
    const s = card(), m = first(s);
    const k = m.battle[0]!.skill, sk = m.skills[k]!;
    sk.level = starCap(sk.star); // at the cap: the star holds it back
    s.screen = { name: 'merc', id: m.id, from: 'roster' };
    let t = s, bought = false;
    for (let i = 0; i < 400 && !bought && t.phase === 'plan'; i++) {
      const c = autoPick(t, choices(t));
      if (!c || c.id === 'end') break;
      const r = step(t, c.cmd);
      bought = r.events.some(e => e.t === 'starUp');
      t = r.state;
    }
    expect(bought).toBe(true);
  });
});
