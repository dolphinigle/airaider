// D-1120 (FT-035, D-1103 points 320, 432): the attack-skill raise, a fifth form of the Raise item: +½★ to the skill the unit's attack is
// based on (D-1103 point 1019: its main skill, "Raise main skill"), up to its star; dimmed when that skill is at or above its star; a tier under the specific raise of its
// star; worth a specific raise of its star.
import { describe, expect, it } from 'vitest';
import { choices, itemValue, newGame, P, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { drawItem, giveItem, inventoryView, itemKey, itemName, itemTargets, itemText, itemTier, rarityWord, withSkill } from '../src/engine/inventory';
import { itemEntries, itemLevel } from '../src/engine/loot/table';
import { seedRng } from '../src/engine/rng';
import type { GameState, Item, Merc } from '../src/engine/types';

const best = (star: number): Item => ({ kind: 'raise', form: 'best', star });
/** A planning game with the Warehouse built; the first merc's skills set to `stars` (its other skills gone). */
function game(stars: Record<string, number>): { s: GameState; m: Merc } {
  const s = newGame({ seed: 1 });
  s.base.buildings[P.inventory.building] = makeBuilding(P.inventory.building);
  s.screen = { name: 'base' };
  const m = s.roster.mercs[0]!;
  m.skills = Object.fromEntries(Object.entries(stars).map(([k, star]) => [k, { star, level: 5, xp: 7 }])) as Merc['skills'];
  delete m.main; // D-1103 point 1019: the main skill is the top of these (a test sets its own)
  return { s, m };
}
const open = (s: GameState, it: Item): GameState => { giveItem(s, it); return { ...s, screen: { name: 'inventory', id: itemKey(it), from: 'base' } }; };
const mine = (s: GameState, m: Merc, it: Item) => itemTargets(s, itemKey(it)).filter(t => t.target.unit === m.id);

describe('D-1120, D-1103 points 432, 1019: Raise main skill', () => {
  it('names and text', () => {
    expect(itemName(best(3))).toBe('Raise main skill 3★');
    expect(itemText(best(3))).toBe('+½★ to the unit\'s main skill, up to 3★; level and XP kept');
  });
  it('no combat skill: targets the improvised attack\'s skill (the best work skill), never a weaker one', () => {
    const { s, m } = game({ Cooking: 3, Mining: 2, Nature: 1 }); m.battle = [];
    const t = open(s, best(4)), ts = mine(t, m, best(4));
    expect(ts.map(x => [x.target.skill, x.ok])).toEqual([['Cooking', true]]);
    expect(ts[0]!.odds).toBe('Cooking 3★ → 3½★');
  });
  it('targets its main skill, even under a higher skill', () => {
    const { s, m } = game({ Melee: 2, Cooking: 3 }); m.main = 'Melee'; m.battle = [{ ...(m.battle[0] ?? {}), skill: 'Melee' } as Merc['battle'][number]];
    const ts = mine(open(s, best(4)), m, best(4));
    expect(ts.map(x => [x.target.skill, x.ok])).toEqual([['Melee', true]]);
  });
  it('the cap: dimmed when the attack skill is at or above its star, with the reason', () => {
    const { s, m } = game({ Cooking: 4, Mining: 2 }); m.battle = [];
    const t = open(s, best(4)), ts = mine(t, m, best(4));
    expect(ts).toHaveLength(1);
    expect(ts[0]!.ok).toBe(false);
    expect(ts[0]!.why).toBe('main skill Cooking already 4★');
    // a weaker skill is never a target, even below the cap
    expect(ts.some(x => x.target.skill === 'Mining')).toBe(false);
    const u = step(t, { t: 'useItem', key: itemKey(best(4)), unit: m.id, skill: 'Mining' });
    expect(u.events.some(e => e.t === 'error')).toBe(true);
  });
  it('a use, by its listed choice: +½★, up to its star; level and XP kept', () => {
    const { s, m } = game({ Cooking: 3.5, Mining: 2 }); m.battle = [];
    const t = open(s, best(4));
    const c = choices(t).find(x => x.cmd.t === 'useItem' && 'unit' in x.cmd && x.cmd.unit === m.id);
    expect(c?.label).toContain('Use Raise main skill 4★ on');
    const r = step(t, c!.cmd), after = r.state.roster.mercs[0]!.skills.Cooking!;
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    expect(after).toEqual({ star: 4, level: 5, xp: 7 });
    expect(r.state.inv!.stacks.length).toBe(0);
  });
  it('works on thralls, not on captives (the generic raise\'s units)', () => {
    const { s } = game({ Cooking: 3 }), th = s.roster.mercs.pop()!, cap = structuredClone(th);
    th.thrall = true; s.roster.thralls.push(th);
    cap.id = `${cap.id}-c`; cap.captive = true; (s.roster.pens ??= []).push(cap);
    const t = open(s, best(5)), ids = new Set(itemTargets(t, itemKey(best(5))).map(x => x.target.unit));
    expect(ids.has(th.id)).toBe(true);
    expect(ids.has(cap.id)).toBe(false);
  });
  it('rarity: a tier under the specific raise of its star (2½★ Rare .. 5★ Legendary+)', () => {
    // D-1103 point 399 later lowered the specific raise half a tier, to these same tiers; D-1120's tiers are kept (open for the designer)
    for (const x of [2.5, 3, 3.5, 4, 4.5, 5]) expect(itemTier(best(x))).toBe(itemTier({ kind: 'raise', form: 'specific', star: x, skill: 'Cooking' }));
    expect(rarityWord(best(2.5))).toBe('Rare');
    expect(rarityWord(best(5))).toBe('Legendary+');
  });
  it('the loot table\'s raise row deals it at tiers 4 to 9, the row\'s weight unchanged', () => {
    const e = itemEntries(), at = (t: number) => e[t]!.filter(x => x.kind === 'raise' && x.form === 'best').map(x => x.star);
    expect([3, 4, 5, 6, 7, 8, 9, 10].map(at)).toEqual([[], [2.5], [3], [3.5], [4], [4.5], [5], []]);
    expect(P.loot.rows.find(r => r.row === 'raise')!.weight).toBe(1);
    // a draw of it carries no skill (it finds the skill on use)
    expect(withSkill(seedRng(3), best(3))).toEqual(best(3));
    const r = seedRng(11);
    let seen = 0;
    for (let i = 0; i < 4000; i++) { const it = drawItem(r, 4, 4); if (it.kind === 'raise') { expect(it).toEqual(best(2.5)); seen++; } }
    expect(seen).toBeGreaterThan(0);
  });
  it('level and value: a specific raise\'s of its star', () => {
    for (const x of [2.5, 3, 3.5, 4, 4.5, 5]) {
      const sp: Item = { kind: 'raise', form: 'specific', star: x, skill: 'Cooking' };
      expect(itemLevel(best(x))).toBe(itemLevel(sp));
      expect(itemValue(best(x))).toBe(itemValue(sp));
    }
    expect(itemLevel(best(2.5))).toBe(11);
    expect(itemLevel(best(5))).toBe(21);
  });
  it('the Inventory row (both UIs): its name, rarity and valid targets', () => {
    const { s } = game({ Cooking: 3 }), t = open(s, best(4)), row = inventoryView(t).find(x => x.key === itemKey(best(4)))!;
    expect(row.name).toBe('Raise main skill 4★');
    expect(row.word).toBe('Epic+');
    expect(row.targets).toBeGreaterThan(0);
  });
});
