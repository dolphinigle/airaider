// D-1103 point 318 (the designer: "for recipe unlocks in research needs to say its material"): a buy that opens making a good from
// a recipe says the recipe's materials, in both UIs: the research and Build of a production building name its starting goods' materials,
// a yield node its good's; a good gathered from nothing says nothing extra. The words are one helper's (base/tree.ts recipeText).
import { describe, expect, it } from 'vitest';
import { buildMenu, buildingTree, choices, newGame, treeNodes } from '../src/engine';
import { nodeRecipes, recipeText, recipeViews, treeOf } from '../src/engine/base/tree';
import { applyBaseCommand } from '../src/engine/base';
import { GOODS } from '../src/engine/data';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { roomyHold } from './unlock-helpers';

function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
/** Planning on the Base screen with the Library, the Farm and the Kitchen built, the Workshop open to research; plenty of gold, goods and Prestige. */
function base(): GameState {
  const s = roomyHold(newGame({ seed: 2 }));
  s.phase = 'plan';
  s.gold = 5000;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood', 'grain', 'fruit', 'salt']) s.stock[g] = 200;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 200;
  for (const b of ['Farm', 'Kitchen']) { run(s, { t: 'build', building: b }); }
  run(s, { t: 'buy', building: 'Kitchen', node: 't2' }); // opens the sugar yield (D-1136)
  return { ...s, screen: { name: 'base' } };
}

describe('recipe materials beside the buys that open them (D-1103 point 318)', () => {
  it('says a recipe in words, alternatives with "or", the good first when named; nothing for a good gathered from nothing', () => {
    expect(recipeText(recipeViews('Kitchen', ['gruel']))).toBe('from grain + water or vegetables + water'); // D-1136: the page's recipes (PLAN)
    expect(recipeText(recipeViews('Workshop', ['woodenware']), true)).toBe('woodenware from wood');
    expect(nodeRecipes('Smithy', 'build')).toEqual([{ good: 'iron', from: [['ore', 'wood'], ['ore', 'coal']] }]); // D-1136: the Smithy starts with iron (BLD)
    expect(recipeText(recipeViews('Workshop', ['rope']), true)).toBe('rope from flax');
    expect(recipeText(recipeViews('Pasture', ['milk']))).toBe('from vegetables or grain'); // gathered, but fed: it has inputs
    expect(recipeViews('Farm', ['vegetables'])).toEqual([]);
    expect(recipeText([])).toBe('');
    expect(nodeRecipes('Workshop', 'build')).toEqual([{ good: 'planks', from: [['wood']] }]); // starts with planks (point 752; was rope, point 330)
    expect(nodeRecipes('Farm', 'build')).toEqual([]);        // gathered from nothing
    expect(nodeRecipes('Bathhouse', 'build')).toEqual([]);   // not production: its goods are drawn, not made
    for (const name of ['Kitchen', 'Smithy', 'Tailor', 'Farm', 'Mine']) for (const n of treeOf(name).filter(x => x.kind === 'yield')) {
      const rs = nodeRecipes(name, n);
      expect(rs.length, `${name} ${n.id}`).toBe((GOODS[n.good!]?.sources.find(x => x.building === name)?.recipes.length ?? 0) > 0 ? 1 : 0);
    }
    expect(treeOf('Kitchen').filter(x => x.kind !== 'yield').every(n => nodeRecipes('Kitchen', n).length === 0)).toBe(true);
  });

  it('the Research view models carry them: a yield node, a production research and Build node, its map card', () => {
    const s = base();
    const kitchen = treeNodes(buildingTree(s, 'Kitchen'));
    const bread = kitchen.find(n => n.key === 'yield:bread')!;
    expect(bread.recipes).toEqual([{ good: 'bread', from: [['grain', 'eggs']] }]); // D-1136: an egg-enriched loaf (point 581)
    expect(bread.recipeLine).toBe('from grain + eggs');
    expect(kitchen.filter(n => n.branch === 'step').every(n => n.recipeLine === '')).toBe(true);
    const ws = treeNodes(buildingTree(s, 'Workshop'));
    expect(ws.find(n => n.key === 'build')!.recipeLine).toBe('planks from wood'); // D-1192: Build is one purchase (no research node)
    expect(treeNodes(buildingTree(s, 'Farm')).every(n => n.recipeLine === '' || n.key.startsWith('yield:'))).toBe(true);
    const card = buildMenu(s).flatMap(l => l.cards).find(c => c.building === 'Workshop')!;
    expect(card.recipeLine).toBe('planks from wood');
  });

  it('the text UI says them too: the listed build and buy choices, the tree lines', () => {
    const s = base(), k = { ...s, screen: { name: 'research' as const, id: 'Kitchen', from: 'base' as const } }, cs = choices(k);
    const bd = choices(s).find(c => c.cmd.t === 'build' && c.cmd.building === 'Workshop'); // D-1192: the build menu's one purchase
    expect(bd?.label).toContain('makes planks from wood');
    const buys = cs.filter(c => c.cmd.t === 'buy' && c.cmd.building === 'Kitchen' && c.cmd.node.startsWith('yield:'));
    expect(buys.length).toBeGreaterThan(0);
    for (const c of buys) {
      const n = treeOf('Kitchen').find(x => c.cmd.t === 'buy' && x.id === c.cmd.node)!;
      expect(c.label).toContain(`Yield: ${n.label} ${recipeText(nodeRecipes('Kitchen', n))}`);
    }
    const text = renderScreen(k, textChoices(k));
    expect(text).toMatch(/Bread: also cooks bread[^\n]* · from grain \+ eggs · /); // D-1136: the page's recipes
    expect(text).toMatch(/Sugar: also cooks sugar · (Needs Cooking \d+ · )?from vegetables · /); // D-1164: a T2 good shows its gate // (juice moved to the Brewery)
  });
});
