// Fixes after the WP refactor review (D-0505, D-0499): the assign preview reads the same projection as the tile (a squad's slots idle,
// running toggles count on both sides), the Training Ground's trainer output is the one per-worker figure, the text card prints
// "No Job" only for a building without one, and a tip's base parts print like the card's.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildingKey, choices, newGame } from '../src/engine';
import { applyBaseCommand, buildingWp, treeOf, figText, trainerOutput, workerWp, TRAINING, makeBuilding } from '../src/engine/base';
import { P } from '../src/engine/params';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { roomyHold } from './unlock-helpers';

function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
function rich(): GameState {
  const s = roomyHold(newGame({ seed: 2 }));
  s.phase = 'plan';
  s.roster.mercs[0]!.skills.Lore ??= { star: 2, level: 1, xp: 0 }; // someone for the Library
  s.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e3; // D-1103 points 619, 622: hides for the Halls T2 step
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of ['Garden', 'Mess Hall', 'Farm']) { run(s, { t: 'build', building: b }); }
  s.stock.meat = 30;
  return { ...s, screen: { name: 'research' } };
}
const onCard = (s: GameState, id: string): GameState => ({ ...s, screen: { name: 'building', id } });
const assigns = (s: GameState, b: string) => choices(onCard(s, b)).filter(x => x.cmd.t === 'assign' && x.cmd.building === b);
type Pv = { wp: number; from: number; to: number };
/** Run `f` with some tunables of a params group set, then put them back. */
function withP<T extends object>(group: () => T, set: Partial<T>, f: () => void): void {
  const g = group(), old = { ...g };
  Object.assign(g, set);
  try { f(); } finally { Object.assign(g, old); }
}
/** A full squad of the given mercs on the first quest, so awayNow() sends them. */
function sendSquad(s: GameState, first: string): void {
  const q = s.quest.board[0]!;
  s.quest.plan.quest = q.id;
  s.quest.plan.squad = [first, ...s.roster.mercs.map(m => m.id).filter(id => id !== first)].slice(0, q.size);
}

describe('the assign preview reads the tile\'s projection (review fix 1, 4)', () => {
  it('a candidate on the squad adds nothing and "from" is the figure the tile shows', () => {
    const s = rich();
    const slot = treeOf('Farm').find(n => n.kind === 'slot')!;
    run(s, { t: 'buy', building: 'Farm', node: slot.id }); // a second Farm slot: one worker in, one place free
    const [w, c1] = assigns(s, 'Farm').map(c => (c.cmd as { unit: string }).unit);
    run(s, { t: 'assign', unit: w!, building: 'Farm', job: 0 });
    sendSquad(s, w!); // the Garden's worker goes on the quest: the tile shows that slot idle
    const tile = buildingKey(s, 'Farm').wp;
    const idleNow = buildingWp(s, 'Farm').wp;
    expect(idleNow).toBeGreaterThan(tile); // the plain figure counts the worker: only the tile's projection idles the slot
    const free = assigns(s, 'Farm');
    expect(free.length).toBeGreaterThan(0);
    for (const c of free) {
      const pv = c.preview as Pv;
      expect(pv.from, c.label).toBeCloseTo(tile, 1);
      expect(pv.to, c.label).toBeGreaterThan(pv.from);
    }
    // a second worker who is on the squad too adds nothing
    s.quest.plan.squad = [w!, c1!];
    s.quest.board[0]!.size = 2;
    const tile2 = buildingKey(s, 'Farm').wp;
    const away = assigns(s, 'Farm').find(c => (c.cmd as { unit: string }).unit === c1)!;
    expect((away.preview as Pv).from).toBeCloseTo(tile2, 1);
    expect((away.preview as Pv).to).toBeCloseTo(tile2, 1);
  });

  it('a running toggle the stock covers counts in "to" as it does in the real week', () => withP(() => P.base, { toggleNet: [0.5, 0.5, 0.5] }, () => {
    const s = rich();
    s.stock.fertilizer = 1e3; // D-1136: the Farm's T2 toggle is Fertilizing (DEFAULT)
    for (const node of ['t2', 'toggle:Fertilizing']) { const c = choices(onCard(s, 'Farm')).find(x => x.cmd.t === 'buy' && x.cmd.node === node); if (c) run(s, c.cmd as BaseCommand); }
    s.base.buildings.Farm!.toggles['toggle:Fertilizing'] = true;
    expect(buildingWp(s, 'Farm').parts.some(p => p.label === 'Switched-on goods')).toBe(false); // nobody works it yet: the toggle idles
    const c = assigns(s, 'Farm')[0]!, pv = c.preview as Pv;
    run(s, c.cmd as BaseCommand);
    const real = buildingWp(s, 'Farm');
    expect(real.parts.some(p => p.label === 'Switched-on goods' && p.value > 0)).toBe(true);
    expect(pv.to).toBeCloseTo(real.wp, 1);
    expect(pv.to).toBeCloseTo(real.wp, 1);
    s.base.buildings.Farm!.toggles['toggle:Fertilizing'] = false;
    expect(buildingWp(s, 'Farm').wp).toBeLessThan(real.wp - 0.05); // the toggle is a real share of the figure the preview carries
  }));
});

describe('the trainer output is workerWp (review fix 2)', () => {
  it('trainerOutput is the one per-worker figure, whatever the building\'s parts', () => {
    const s = rich();
    s.gold = 1e6;
    s.base.buildings[TRAINING] = makeBuilding(TRAINING);
    const m = s.roster.mercs[0]!; // D-1103 point 1472: any merc teaches from its own seat (no Trainer seat to assign)
    expect(m).toBeDefined();
    expect(trainerOutput(s, m, 'Leadership')).toBe(workerWp(s, m, TRAINING, 0, 'Leadership'));
    s.base.buildings[TRAINING]!.eff = 0.5;
    expect(trainerOutput(s, m, 'Cooking')).toBe(workerWp(s, m, TRAINING, 0, 'Cooking')); // D-1094 point 32: a Trainer works at the skill it teaches
  });
  it('training.ts does not rebuild the per-worker formula by hand', () => {
    const src = readFileSync(new URL('../src/engine/base/training.ts', import.meta.url), 'utf8');
    expect(src).not.toMatch(/buildingMods|workerMods|workerW\b/);
  });
});

describe('the text card (review fix 3)', () => {
  it('prints "No Job" only for a building without a Job', () => {
    const s = rich();
    const n = assigns(s, 'Garden').length;
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < 12 && assigns(s, 'Garden').length; i++) run(s, assigns(s, 'Garden')[0]!.cmd as BaseCommand);
    expect(assigns(s, 'Garden')).toHaveLength(0); // every Garden slot is taken: no add line
    const card = (b: string) => renderScreen(onCard(s, b), textChoices(onCard(s, b)), []);
    expect(card('Garden')).not.toContain('No Job');
    expect(card('Library')).not.toContain('No Job');
    const jobless = Object.values(s.base.buildings).find(b => !b.jobs.length);
    if (jobless) expect(card(jobless.name)).toContain('No Job');
  });
});

describe('a tip prints a base part like the card does (review fix 5)', () => {
  it('a worker\'s work reads the same in the tile tip as the card\'s figure', () => {
    const s = rich(), c = assigns(s, 'Library')[0];
    expect(c, 'someone can work the Library').toBeDefined();
    run(s, c!.cmd as BaseCommand);
    const k = buildingKey(s, 'Library'), part = k.parts.find(p => p.kind === 'base')!;
    expect(part).toBeDefined();
    expect(k.tip.join('\n')).toContain(`+${figText(part.value)} ${part.label}`);
  });
});
