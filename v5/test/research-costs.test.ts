// The designer, 2026-11-20 ("for the buildings in research it should tell the building costs, so u know before buying the
// upgrades"): an unbuilt building's research shows its build cost beside the research price, and every upgrade node shows its
// price until owned (locked ones too), on the GUI's tree, map and Ready card and in the text UI.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildingTree, choices, costView, newGame, researchMap, treeNodes } from '../src/engine';
import { applyBaseCommand, buildCost } from '../src/engine/base';
import type { GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { chipsText } from '../src/cli/screens/research';
import { Research } from '../src/web/screens/Research';
import { setView } from '../src/web/researchView';

/** Planning with the Library built and Prestige to spare: most buildings open to research, none of them built. */
function libraryOnly(): GameState {
  const s = newGame({ seed: 2 });
  s.phase = 'plan';
  s.gold = 5000;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture']) s.stock[g] = 200;
  const ev: GameEvent[] = [];
  applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  s.base.prestige.held = 200;
  return { ...s, screen: { name: 'research' } };
}
const openCard = (s: GameState) => researchMap(s).flatMap(l => l.cards).find(c => c.state === 'open' && buildCost(c.building).wp > 0)!;

describe('build costs on Research before buying', () => {
  it('the Research node and the map card carry the build cost; every unowned node with a price shows its chips', () => {
    const s = libraryOnly(), c = openCard(s), t = buildingTree(s, c.building), want = costView(s, buildCost(c.building));
    const research = treeNodes(t).find(n => n.branch === 'research')!;
    expect(research.then).toEqual(want);
    expect(c.build).toEqual(want);
    expect(treeNodes(t).find(n => n.branch === 'build')!.chips).toEqual(want);
    for (const n of treeNodes(t)) if (n.state !== 'owned' && n.cost && n.cost.gold + n.cost.prestige + n.cost.wp > 0) expect(n.chips.length, `${c.building} ${n.key}`).toBeGreaterThan(0);
    expect(treeNodes(t).filter(n => n.state === 'locked' && n.chips.length).length).toBeGreaterThan(1); // the upgrades behind Build show their price
  });

  it('the GUI tree and map print them without hover; the text UI tree and map print them too', () => {
    const s = libraryOnly(), c = openCard(s), cs = choices(s), gold = String(buildCost(c.building).gold);
    const gui = (): string => renderToStaticMarkup(createElement(Research, { s, cs, send: () => {}, act: () => null, toast: () => {}, prefs: {} as never, setPrefs: () => {}, aiOn: false }));
    setView({ building: c.building, map: false, pick: null, goal: null });
    const tree = gui();
    expect(tree).toMatch(new RegExp(`data-testid="rs-then">then build <span class="k-cost">[\\s\\S]*?>${gold}<`));
    const locked = treeNodes(buildingTree(s, c.building)).filter(n => n.state === 'locked' && n.chips.length).length;
    expect((tree.match(/class="rs-chips"/g) ?? []).length).toBeGreaterThanOrEqual(locked);
    setView({ map: true });
    expect(gui()).toMatch(new RegExp(`data-card="${c.building}"[\\s\\S]*?then build <span class="k-cost">`));
    setView({ map: false, building: null });

    const text = renderScreen(s, textChoices(s), [c.building]), then = `then build ${chipsText(c.build!)}`;
    expect(text).toContain(then);
    expect(text.split('\n').find(l => l.includes(`Build ${c.building}:`))).toContain(chipsText(c.build!)); // the locked Build node
    expect(renderScreen(s, textChoices(s), ['map'])).toContain(then);
  });
});
