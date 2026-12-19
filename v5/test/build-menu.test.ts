// D-1192 (FT-056; D-1103 points 778, 796): the build menu's one purchase pays both the Prestige its research held and the building's
// goods and gold, at once; it is refused, saying what is missing, when either part is short; there is no research step of its own.
// Each building's upgrades sit on its own screen (built or not: an unbuilt one shows its board with Build first), opened from the
// build menu; the text UI lists the same choices with the same ids. (Replaces research-costs.test.ts: the designer, 2026-11-20,
// "for the buildings in research it should tell the building costs": the one price now shows on the card and on Build.)
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildBuy, buildMenu, buildingTree, choices, costView, newGame, prestigeInUse, step, treeNodes } from '../src/engine';
import { applyBaseCommand, buildCost, buildId, buildPrice, researchCost, researchId } from '../src/engine/base';
import type { GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { chipsText } from '../src/cli/screens/research';
import { Research } from '../src/web/screens/Research';
import { roomyHold } from './unlock-helpers';

/** Planning on the Base screen with the Library built, gold and building goods to spare, and Prestige held. */
function libraryOnly(held = 200): GameState {
  const s = roomyHold(newGame({ seed: 2 }));
  s.phase = 'plan';
  s.gold = 5000;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 200;
  const ev: GameEvent[] = [];
  applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  s.base.prestige.held = held;
  return { ...s, screen: { name: 'base' } };
}
const B = 'Farm'; // a root of the research tree: open once the Library stands, never researched at the start
const refusal = (s: GameState): string => { const ev: GameEvent[] = []; applyBaseCommand(structuredClone(s), { t: 'build', building: B }, ev); return ev.filter(e => e.t === 'error').map(e => e.text).join(' '); };

describe('one purchase: the Prestige and the build together (D-1192)', () => {
  it('pays both at once: its research is held by its entry, its goods and gold are paid, and it stands', () => {
    const s = libraryOnly(), price = buildPrice(s, B), bc = buildCost(B);
    expect(price).toMatchObject({ prestige: researchCost(s, B), gold: bc.gold, wp: bc.wp, materials: bc.materials }); // no new number: the two prices
    expect(price.prestige).toBeGreaterThan(0);
    const c = choices(s).find(x => x.id === buildId(B))!;
    expect(c.cmd).toEqual({ t: 'build', building: B });
    expect(c.label).toContain(`◆${price.prestige}`);
    const r = step(s, c.cmd), t = r.state;
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(t.base.buildings[B]).toBeDefined();
    expect(t.base.research).toContain(B);
    expect(t.gold).toBe(s.gold - bc.gold);
    expect(prestigeInUse(t)).toBe(prestigeInUse(s) + price.prestige);
    expect(t.base.prestige.entries.at(-1)).toMatchObject({ kind: 'research', building: B, cost: price.prestige, disabled: false });
    expect(buildPrice(t, 'Library').prestige).toBe(0); // the start's researched buildings pay their build only
  });

  it('is refused, saying what is missing, when its Prestige is short', () => {
    const s0 = libraryOnly(), s = { ...s0, base: { ...s0.base, prestige: { ...s0.base.prestige, held: prestigeInUse(s0) + buildPrice(s0, B).prestige - 1 } } };
    expect(choices(s).some(x => x.cmd.t === 'build' && x.cmd.building === B)).toBe(false);
    expect(step(s, { t: 'build', building: B }).events.some(e => e.t === 'error')).toBe(true);
    expect(refusal(s)).toMatch(/short of Prestige/);
    const v = buildBuy(s, B);
    expect(v.state).toBe('short');
    expect(v.why).toContain('Need 1 more ◆ free');
    expect(v.chips.find(x => x.kind === 'prestige')!.short).toBe(true);
  });

  it('is refused, saying what is missing, when its gold or its goods are short', () => {
    const poor = libraryOnly(); poor.gold = buildCost(B).gold - 1;
    expect(choices(poor).some(x => x.cmd.t === 'build' && x.cmd.building === B)).toBe(false);
    expect(refusal(poor)).toMatch(/short of gold/);
    expect(buildBuy(poor, B).why).toContain('Need 1 more gold');
    const bare = libraryOnly();
    for (const g of buildCost(B).materials) bare.stock[g] = 0;
    expect(choices(bare).some(x => x.cmd.t === 'build' && x.cmd.building === B)).toBe(false);
    expect(refusal(bare)).toMatch(/short of/);
    expect(buildBuy(bare, B).why.some(w => /^Need [\d.]+ more /.test(w))).toBe(true);
    expect(buildBuy(bare, B).chips.find(x => x.kind === 'goods')!.short).toBe(true);
  });

  it('has no research step of its own: the research command is refused for a building, and a building waits on its parent standing', () => {
    const s = libraryOnly();
    expect(choices(s).some(x => x.cmd.t === 'research')).toBe(false);
    expect(step(s, { t: 'research', building: B }).events.some(e => e.t === 'error')).toBe(true);
    expect(buildBuy(s, 'Kitchen')).toMatchObject({ state: 'locked', gate: 'after the Farm', choice: null }); // the Kitchen's research parent
    const t = step(s, { t: 'build', building: B }).state;
    expect(buildBuy(t, 'Kitchen').state).toBe('ready');
  });
});

describe('each building\'s own screen, from the build menu (D-1192)', () => {
  it('the build menu lists every building with its one price and its own screen\'s door; an unbuilt one\'s screen offers Build first', () => {
    const s = libraryOnly(), card = buildMenu(s).flatMap(l => l.cards).find(c => c.building === B)!;
    expect(card).toMatchObject({ state: 'ready', choice: buildId(B), door: researchId(B), built: false });
    expect(card.chips).toEqual(costView(s, buildPrice(s, B)));
    const t = step(s, choices(s).find(x => x.id === card.door)!.cmd).state;
    expect(t.screen).toMatchObject({ name: 'research', id: B });
    expect(choices(t).find(x => x.id === buildId(B))?.cmd).toEqual({ t: 'build', building: B });
    const build = treeNodes(buildingTree(t, B)).find(n => n.branch === 'build')!;
    expect(build).toMatchObject({ state: 'ready', choice: buildId(B), cost: buildPrice(t, B) });
    expect(treeNodes(buildingTree(t, B)).filter(n => n.branch !== 'build' && n.key !== 'build').every(n => n.state !== 'ready')).toBe(true); // the rest after Build
  });

  it('a built building\'s screen lists its buys and gold levels (no Prestige switch, point 1291); its card links back to it', () => {
    let s = libraryOnly();
    s = step(s, { t: 'build', building: B }).state;
    s = step(s, choices(s).find(x => x.id === researchId(B))!.cmd).state;
    const cs = choices(s), nodes = treeNodes(buildingTree(s, B));
    expect(cs.some(c => c.cmd.t === 'buy' && c.cmd.building === B)).toBe(true);
    expect(cs.every(c => (c.cmd.t !== 'buy' && c.cmd.t !== 'boost' && c.cmd.t !== 'goldLevel') || (c.cmd as { building: string }).building === B)).toBe(true); // its own buys only
    for (const n of nodes.filter(x => x.state === 'ready')) expect(cs.find(c => c.id === n.choice)?.cmd).toEqual(n.cmd);
    expect(cs.some(c => c.cmd.t === 'disable')).toBe(false); // D-1103 point 1291: no Disable
    const card = step(s, cs.find(c => c.id === 'card')!.cmd).state;
    expect(choices(card).find(c => c.id === 'research')?.cmd).toEqual({ t: 'open', screen: 'research', id: B });
  });

  it('the GUI board and its side panel show Build with its one price, without hover', () => {
    const s = libraryOnly(), t = step(s, choices(s).find(x => x.id === researchId(B))!.cmd).state, cs = choices(t);
    const html = renderToStaticMarkup(createElement(Research, { s: t, cs, send: () => {}, act: () => null, toast: () => {}, prefs: {} as never, setPrefs: () => {}, aiOn: false }));
    expect(html).toContain(`data-building="${B}"`);
    expect(html).toMatch(/data-node="build"[^>]*data-state="ready"/);
    expect(html).toMatch(/class="btn go rs-buy"[^>]*>Build <span class="k-cost">/); // the side panel's button: the verb and the price
    expect((html.match(/class="k-chip sm t-plain"/g) ?? []).length).toBeGreaterThan(0);
  });

  it('the text UI: the Base screen prints the build menu with the build and door ids; the building\'s own screen prints Build with its one price', () => {
    const s = libraryOnly(), base = renderScreen(s, textChoices(s));
    const line = base.split('\n').find(l => l.includes(` ${B} `) && l.includes(`[${buildId(B)}]`))!;
    expect(line).toContain(chipsText(costView(s, buildPrice(s, B))));
    expect(line).toContain(`[${researchId(B)}]`);
    expect(textChoices(s).some(c => c.id === buildId(B))).toBe(true);
    expect(textChoices(s).some(c => c.id === researchId(B))).toBe(true);
    const t = step(s, textChoices(s).find(c => c.id === researchId(B))!.cmd).state, own = renderScreen(t, textChoices(t));
    expect(own).toMatch(new RegExp(`\\[\\^\\] 🌾? ?Build ${B}: .*◆\\d+.*\\[${buildId(B)}\\]`));
    expect(own).toContain(`Choices on plan/research:${B}`);
  });
});
