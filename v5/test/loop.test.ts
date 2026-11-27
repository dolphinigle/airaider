// docs/design/loop.md "Build checklist" (L#): the items no other suite pins. Covered elsewhere: L1 engine.test "the weekly
// path"; L8 base.test B2/B3; L9 base.test B14, P20; L11 base.test B22/B25; L12, L13, L18, L22 roster.test M1–M4; L17 roster.test
// M21; L19, L20 engine.test "new game", base.test B21; L21 base.test B8/P2; L25 base.test P26/B32, roster.test, engine.test
// "every listed choice"; L26 the Stock screen (cli/screens/base.ts) and End week's SHORT line (playtest.test r5).
import { traitMoraleOf } from '../src/engine/base/week';
import { unmetPenaltyOf } from '../src/engine/base/week';
import { describe, expect, it } from 'vitest';
import { bedsInfirmary, forgeBuilding, hardGame, openBeds } from './unlock-helpers';
import { choices, newGame, P, step } from '../src/engine';
import { applyBaseCommand, makeBuilding } from '../src/engine/base';
import { firstType, forgeNote, injure, maxHp, newMaterial, restockMarket, wage } from '../src/engine/roster';
import type { Command, GameEvent, GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';

function by(s: GameState, id: string): GameState {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
}
const send = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const on = (s: GameState, name: 'base' | 'market' | 'unknowns' | 'research' | 'building' | 'merc' | 'forge', id?: string): GameState =>
  ({ ...s, screen: name === 'base' ? { name } : { name, ...(id ? { id } : {}), from: 'base' } });

/** A new game whose first two mercs work the Farm and the Work Yard. */
function staffed(seed = 7): GameState {
  const s = newGame({ seed }), [a, b] = s.roster.mercs;
  s.base.buildings.Farm = makeBuilding('Farm', 3); // the Farm needs Library research (D-0352), so a new game does not start with it
  s.base.buildings.Farm.jobs[0]!.workers = [a!.id];
  s.base.buildings['Work Yard']!.jobs[0]!.workers = [b!.id];
  return s;
}

describe('loop.md checklist: the week', () => {
  it('L2, L24: every week\'s board is easy, medium, then the hard and the nightmare the War Room has opened; the phase is always one of the path\'s, with no end', () => {
    let s = newGame({ seed: 3 }), guard = 0;
    while (s.week <= 20 && guard++ < 3000) {
      expect(['plan', 'run', 'reward', 'report']).toContain(s.phase);
      if (s.phase === 'plan' && s.screen.name === 'board') expect(s.quest.board.map(q => q.difficulty).join(' ')).toMatch(/^easy (easy|medium) (easy|medium|hard)( nightmare)?$/); // D-0804, D-0991: one easy card always, then the War Room's ladder
      const c = autoPick(s, choices(s));
      expect(c, `a choice on ${s.phase}/${s.screen.name} week ${s.week}`).toBeDefined();
      s = step(s, c!.cmd).state;
    }
    expect(s.week).toBe(21);
  });

  it('L3: a skipped quest sends nobody; every merc with a Job works it that week', () => {
    let s = staffed();
    s = by(s, 'skip');
    expect(s.quest.plan.squad).toEqual([]);
    s = by(s, 'end');
    const [a, b] = s.roster.mercs;
    expect(s.report!.quest).toBeNull();
    expect(s.report!.work.map(w => w.unit).sort()).toEqual([a!.id, b!.id].sort());
  });

  it('L4: the plan holds one quest; picking another replaces it', () => {
    let s = by(newGame({ seed: 7 }), 'q1');
    expect(s.quest.plan.quest).toBe(s.quest.board[0]!.id);
    s = by(s, 'q2');
    expect(s.quest.plan.quest).toBe(s.quest.board[1]!.id);
    expect(typeof s.quest.plan.quest).toBe('string'); // one id, never a list
  });

  it('L5: a merc on the quest keeps its Job, its slot makes nothing that week, and it works there next week unassigned-free', () => {
    let s = staffed();
    const a = s.roster.mercs[0]!;
    s = by(s, 'q1');
    s = send(s, { t: 'squad', unit: a.id, op: 'add' });
    for (const id of ['ok', 'end', 'goall', 'next']) s = by(s, id);
    expect(s.base.buildings.Farm!.jobs[0]!.workers).toEqual([a.id]);
    expect(s.report!.work.some(w => w.unit === a.id)).toBe(false);
    expect(s.base.output.Farm ?? 0).toBe(0);
    for (const id of ['next', 'skip', 'end']) s = by(s, id);
    expect(s.report!.work.find(w => w.unit === a.id)?.building).toBe('Farm');
    expect(s.base.output.Farm).toBeGreaterThan(0);
  });

  it('L6: a run lists go and go all only (D-0730: no Retreat); the quest plays to its end and pays what was banked', () => {
    let s = newGame({ seed: 7 });
    for (const id of ['q2', 'fill', 'ok', 'end']) s = by(s, id);
    expect(choices(s).filter(c => c.group !== 'open').map(c => c.id).sort()).toEqual(['go', 'goall']);
    s = by(s, 'goall');
    expect(s.phase).toBe('reward');
    expect(s.quest.run!.result).not.toBeNull();
    expect(s.quest.run!.paid).not.toBeNull();
  });

  it('L7: after the quest every merc\'s HP is full and injuries stay', () => {
    let s = hardGame(7); // D-0804: the hard quest on the board
    for (const id of ['q3', 'fill', 'ok', 'end']) s = by(s, id);
    const id = s.quest.run!.squad[0]!;
    injure(s, id, 1, []); // before the run: a wound that stays
    s = by(s, 'goall');
    const m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.injuries.length).toBeGreaterThanOrEqual(1);
    for (const u of s.roster.mercs) expect(u.hp).toBe(maxHp(u));
  });

  it('L10: Morale is set afresh each week from what was consumed, never carried', () => {
    let s = by(staffed(), 'skip');
    for (const m of s.roster.mercs) m.morale = 999;
    s = by(s, 'end');
    // no need is open at the start: Morale is the traits plus the Food penalty, whatever it was
    for (const m of s.roster.mercs) expect(m.morale).toBeCloseTo(traitMoraleOf(m) - (m.unmet ?? []).reduce((a, n) => a + unmetPenaltyOf(n, m.level), 0), 1); // Food, and Clothing with no linen (D-1046)
  });

  it('L14, L15: deep in debt with no need served for weeks, nobody leaves; wages are still paid each week', () => {
    let s = staffed();
    s.gold = -500;
    for (const g of ['vegetables', 'water']) s.stock[g] = 100; // the Food and Drink rations hold (only they make a merc leave, D-0449)
    const ids = s.roster.mercs.map(m => m.id).sort();
    for (let w = 0; w < 8; w++) {
      const g0 = s.gold, pay = s.roster.mercs.reduce((a, m) => a + wage(m), 0);
      for (const id of ['skip', 'end']) s = by(s, id);
      expect(s.gold).toBe(g0 - pay);
      s = by(s, 'next');
    }
    expect(s.roster.mercs.map(m => m.id).sort()).toEqual(ids);
    expect(s.roster.fallen ?? []).toEqual([]);
  });

  it('L16: below 0 gold no build, upgrade or Market buy is listed or accepted; Prestige research and selling still are', () => {
    const s0 = newGame({ seed: 5 }), ev: GameEvent[] = [];
    s0.screen = { name: 'base' };
    s0.gold = 1e6;
    for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture']) s0.stock[g] = 1e4;
    applyBaseCommand(s0, { t: 'build', building: 'Library' }, ev);
    s0.base.prestige.held = 1000;
    s0.base.buildings.Forge = forgeBuilding(9);
    s0.base.buildings.Forge.jobs[0]!.workers = [s0.roster.mercs[1]!.id];
    s0.base.buildings.Farm = makeBuilding('Farm', 8); // D-0352: the Farm needs research, so the opening has no Farm and the rich-buyer case builds it
    s0.base.buildings.Market = makeBuilding('Market', 10);
    s0.quest.market = restockMarket(s0);
    const mat = newMaterial(s0, 1, 10, 'x');
    s0.roster.materials.push(mat);
    s0.roster.draft = { material: mat.id, relic: null, type: firstType(mat) }; // D-0427: the forge screen's order
    s0.base.research.push('Garden');
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    const screens = (s: GameState): GameState[] => [on(s, 'base'), on(s, 'research'), on(s, 'building', 'Farm'), on(s, 'forge'), on(s, 'market'), on(s, 'unknowns')];
    const tags = (s: GameState): Set<string> => new Set(screens(s).flatMap(x => choices(x).map(c => c.cmd.t)));
    const rich = tags(s0);
    for (const t of ['build', 'buy', 'buyWare', 'research', 'sell']) expect(rich.has(t), `${t} listed when rich`).toBe(true);
    const debt = { ...s0, gold: -1 };
    const poor = tags(debt);
    for (const t of ['build', 'buy', 'buyWare']) expect(poor.has(t), `${t} listed in debt`).toBe(false);
    for (const t of ['research', 'sell']) expect(poor.has(t), `${t} listed in debt`).toBe(true);
    // and refused if sent anyway
    const sent = (sc: GameState, t: string): boolean => { const c = choices(screens(s0).find(x => x.screen.name === sc.screen.name && x.screen.id === sc.screen.id)!).find(x => x.cmd.t === t)!; return step(sc, c.cmd).events.some(e => e.t === 'error'); };
    expect(sent(on(debt, 'base'), 'build')).toBe(true);
    expect(sent(on(debt, 'building', 'Farm'), 'buy')).toBe(true);
    expect(forgeNote(debt)).toBeNull(); // relics.md section 2: forging costs no gold (Claude's), so a week in debt still makes the relic
    expect(sent(on(debt, 'market'), 'buyWare')).toBe(true);
  });

  it('L23: War Room targeting changes nothing on this week\'s board; next week\'s board reads it', () => {
    let s = newGame({ seed: 4 });
    s.base.buildings['War Room']!.tier = 2;
    s = by(s, 'skip');
    const board = JSON.stringify(s.quest.board);
    s = by(on(s, 'building', 'War Room'), 'tg1');
    expect(JSON.stringify(s.quest.board)).toBe(board);
    expect(s.quest.target.kinds.length).toBe(1);
    s = by(by(by(s, 'back'), 'end'), 'next');
    expect(JSON.stringify(s.quest.board)).not.toBe(board);
  });
});

describe('loop.md "The opening"', () => {
  it('starting gold covers the Library in week 1 plus about 4 weeks of wages (Open details "Starting gold and stock")', async () => {
    const { buildCost } = await import('../src/engine/base');
    const s = newGame({ seed: 1 }), c = buildCost('Library'), w = s.roster.mercs.reduce((a, m) => a + wage(m), 0);
    expect(s.gold - c.gold).toBeGreaterThanOrEqual(4 * w);
    expect(s.stock.wood! * 1).toBeGreaterThanOrEqual(c.wp); // wood is 1 WP a unit
  });
  it('the staffed Library\'s own Prestige covers the Mess Hall research after the first week (D-0363: a standing base holds none)', () => {
    let s = by(newGame({ seed: 1 }), 'skip');
    expect(s.base.prestige.held).toBe(0);
    s = by(s, 'research'); // closed before the Library
    expect(choices(s).some(c => c.cmd.t === 'research')).toBe(false);
    s = by(s, 'back');
    s = by(s, choices(s).find(c => c.cmd.t === 'build' && (c.cmd as { building: string }).building === 'Library')!.id);
    const scribe = s.roster.mercs.slice(1).find(m => m.skills.Lore)!; // the starters always include a Scribe who stays home (BT-001)
    expect(scribe).toBeDefined();
    s = step(s, { t: 'open', screen: 'building', id: 'Library' }).state;
    s = step(s, choices(s).find(c => c.cmd.t === 'assign' && c.cmd.unit === scribe.id)!.cmd).state;
    s = by(s, 'back');
    for (const id of ['end', 'next', 'skip', 'research']) s = by(s, id);
    expect(choices(s).some(c => c.cmd.t === 'research' && (c.cmd as { building: string }).building === 'Mess Hall')).toBe(true);
  });
});
