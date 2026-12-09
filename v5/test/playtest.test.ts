// Bugs found by playing the text UI (E-0039 playtest rounds): one test per fix.
import { forCmd, forPick, toBoard } from './board';
import { goodValue, isPrestigeBuilding, itemDrawShare } from '../src/engine/base/tree';
import { describe, expect, it } from 'vitest';
import { hardGame, openBeds, roomyHold } from './unlock-helpers';
import { choices, dealtStar, injuryStarText, newGame, step } from '../src/engine';
import { newInjury } from '../src/engine/roster';
import { estimateFight } from '../src/engine/fight';
import { applyBaseCommand, costText, makeBuilding, seedShort, shortOf } from '../src/engine/base';
import type { Cost } from '../src/engine/base/tree';
import { dealName } from '../src/engine/names';
import { line } from '../src/engine/text/ai';
import type { FightInput, FightMerc, Foe, GameEvent, GameState } from '../src/engine/types';

import { P as PL } from '../src/engine/params';
// D-0760 (E-0340): these tests read rules from before a Morale building's worker place moved to tier 2 and its standing work
// (they put a worker in a tier-1 Mess Hall or Infirmary); D-0760's own rules are tested in need-places.test.ts
PL.base.placeTier = {}; PL.base.needStanding = 0; // each test file runs in its own module scope


describe('E-0039 playtest r2 fixes', () => {
  it('D-1186 (was E-0039 r2: two "Jory Northway" in 13 weeks): a dealt given name never comes back, the same key re-dealt included', () => {
    const s = newGame({ seed: 102 });
    const first = dealName(s, 'mX', 'westerner', 'man').given;
    expect(dealName(s, 'mX', 'westerner', 'man').given).not.toBe(first); // dealt once: never again, whoever asks
    expect(s.names!.given).toContain(first.toLowerCase());
  });

  it('a cost line with the state shows the seed short and the materials held when short', () => {
    const s = newGame({ seed: 1 });
    const c: Cost = { prestige: 1, gold: 15, wp: 4, materials: ['wood'], seed: { good: 'water', units: 3 }, tier: 1 };
    s.stock.water = 0;
    s.stock.wood = 1;
    const short = costText(c, s);
    // D-1103 point 617 ("upgrades dont autobuy"): a short seed is short in goods, never its gold at the Market price
    expect(seedShort(s, c)).toBe(3);
    expect(short).toContain('water 3 (the seed; short: 3 water)');
    expect(short).not.toContain(' g at the Market');
    expect(shortOf(s, c)).toContain('3 water (the seed)');
    expect(short).toContain('have 1');
    s.stock.water = 3;
    s.stock.wood = c.wp / goodValue('wood'); // D-1103 point 977: wood's units for the cost's WP (a unit is 0.379 WP now; was 10 at 1 WP)
    const ok = costText(c, s);
    expect(ok).toContain('water 3 (the seed, in stock)'); // D-0491: game words, the good first ("seed 3 water" read as weird)
    const r1 = (x: number): number => Math.round(x * 10) / 10;
    expect(ok).toContain(`wood ${r1(c.wp / goodValue('wood'))}`); // one material in its units, not "4 WP of wood" (D-1103 point 977: 10.6 units, was 4 at 1 WP)
    expect(ok).not.toContain('have');
    expect(costText(c)).toContain('water 3 (the seed)'); // without the state
    expect(costText({ ...c, materials: ['iron', 'clay'] })).toContain(`iron ${r1(c.wp / 2 / goodValue('iron'))} · clay ${r1(c.wp / 2 / goodValue('clay'))}`); // D-1136: several, each required: each its share in its units (D-1103 point 977: the units re-sized)
  });

  it('a build choice names its one price, its Prestige included (D-1192: no research step of its own)', () => {
    const s = newGame({ seed: 1 });
    s.gold = 1000;
    s.phase = 'plan';
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    s.base.prestige.held = 40; // D-0363: a standing base holds no Prestige
    s.screen = { name: 'base' };
    s.stock.wood = 50;
    const bd = choices(s).filter(c => c.cmd.t === 'build');
    expect(bd.length).toBeGreaterThan(0);
    expect(bd.every(c => c.cmd.t === 'build' && isPrestigeBuilding(c.cmd.building) || /^Build .+ \(◆\d+ · /.test(c.label))).toBe(true); // D-1103 point 1289: a Prestige building costs no ◆
  });
});

describe('E-0039 playtest r3 fixes', () => {
  const planBase = (seed: number): GameState => {
    let s = newGame({ seed });
    s = step(s, { t: 'skipQuest' }).state; // to the base
    return s;
  };

  it('assign and unassign ids name the unit and the building, so a chain of them stays on target', () => {
    let s = planBase(103);
    s.gold = 1000;
    s = step(s, { t: 'build', building: 'Library' }).state;
    s = step(s, { t: 'open', screen: 'jobs' }).state;
    const before = choices(s).filter(c => c.cmd.t === 'assign');
    expect(before.length).toBeGreaterThan(2);
    for (const c of before) expect(c.id).toMatch(/^asc?\d+b\d+(j\d+)?$/);
    const first = before[0]!, rest = before.filter(c => c.cmd.t === 'assign' && (c.cmd as { unit: string }).unit !== (first.cmd as { unit: string }).unit);
    s = step(s, first.cmd).state;
    const after = new Map(choices(s).map(c => [c.id, JSON.stringify(c.cmd)]));
    for (const c of rest) if (after.has(c.id)) expect(after.get(c.id)).toBe(JSON.stringify(c.cmd)); // same id, same command
    const un = choices(s).filter(c => c.cmd.t === 'unassign');
    expect(un.map(c => c.id)).toEqual(un.map(c => `un${s.roster.mercs.findIndex(m => m.id === (c.cmd as { unit: string }).unit) + 1}`));
  });

  it('build ids (and the upgrade screens\' doors) stay the same after another build (D-1192: one purchase, the Base screen\'s build menu)', () => {
    let s = roomyHold(planBase(1)); // D-1200: slots for every build (the hold's rules: hold.test.ts)
    s.gold = 1000;
    s.stock.wood = 50;
    s = step(s, { t: 'build', building: 'Library' }).state;
    s.base.prestige.held = 500;
    const ids = (st: GameState, t: 'build' | 'open'): Map<string, string> => new Map(choices(st).filter(c => c.cmd.t === t && (t === 'build' || (c.cmd.t === 'open' && c.cmd.screen === 'research'))).map(c => [(c.cmd as { building?: string; id?: string }).building ?? (c.cmd as { id: string }).id, c.id]));
    const a = ids(s, 'build'), doors = ids(s, 'open'), first = [...a.keys()][0]!;
    s = step(s, { t: 'build', building: first }).state;
    const b = ids(s, 'build');
    expect(b.has(first)).toBe(false);
    for (const [name, id] of b) if (a.has(name)) expect(id).toBe(a.get(name));
    expect(ids(s, 'open')).toEqual(doors); // every building's door, built or not
    // a need building's build names what it serves
    const tavern = choices(s).find(c => c.cmd.t === 'build' && (c.cmd as { building: string }).building === 'Tavern');
    expect(tavern?.label).toContain('serves Drink: Water (water)');
  });

  it('the estimate loses the squad damage front merc first: a fragile front reads worse than a sturdy one', () => {
    const fm = (id: string, hp: number): FightMerc => ({
      id, name: id, hp, maxHp: hp, cls: 'Ranged', ability: 'attack', moveName: 'x', skill: 'Ranged', level: 1, hit: 30, cooldown: 3, type: 'Physical', mods: [],
      crit: 0, dps: 10,
    });
    const foes: Foe[] = [0, 1, 2].map(i => ({ id: `f${i}`, name: 'f', hp: 200, maxHp: 200, hit: 14, timer: 3, boss: false })); // D-0556: a fight under the clock
    const input = (mercs: FightMerc[]): FightInput => ({ level: 5, mercs, foes, mods: [], weak: null, resist: null, immune: false });
    const fragileFront = estimateFight(input([fm('a', 60), fm('b', 540)])), sturdyFront = estimateFight(input([fm('b', 540), fm('a', 60)]));
    expect(fragileFront.win).toBeLessThan(sturdyFront.win);
    const solo = estimateFight(input([fm('b', 600)])); // a lone merc: front-first and pooled agree
    expect(solo.ratio).toBeGreaterThan(0);
  });
});

describe('E-0039 playtest r4 fixes', () => {
  const planBase = (seed: number): GameState => step(newGame({ seed }), { t: 'skipQuest' }).state;

  it('D-0495: a need building with nobody home this week still serves; End week names no unserved need', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    for (const cmd of [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }] as const) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd as never, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
    const end = (st: GameState) => choices(st).find(c => c.id === 'end')!;
    expect(end(s).label).not.toContain('NOT SERVED');
    s.quest.plan.squad = [m.id]; // the Server goes on the quest: the Mess Hall serves from its goods all the same
    expect(end(s).label).not.toContain('NOT SERVED');
  });

  it('D-1179: the Relic menu\'s give ids name the relic, so a chain of gives stays on target', () => {
    let s = planBase(4);
    s.base.buildings.Reliquary = makeBuilding('Reliquary');
    const [a, b] = s.roster.mercs;
    const mk = (id: string, type: string) => ({ id, name: `Relic ${id}`, type, star: 1, value: 0, mods: [], holder: null, text: '' });
    s.roster.relics.push(mk('r501', 'Baubles') as never, mk('r502', 'Artwork') as never);
    const pick = (st: GameState, id: string): GameState => step(st, choices(st).find(c => c.id === id)!.cmd).state;
    s = pick(s, 'relics'); // the base's Relics door
    s = pick(s, `rpu${a!.id.slice(1)}`);
    expect(choices(s).filter(c => c.cmd.t === 'giveRelic').map(c => c.id)).toEqual(expect.arrayContaining(['rgv501', 'rgv502']));
    s = pick(s, 'rgv501');
    s = pick(pick(s, 'rpux'), `rpu${b!.id.slice(1)}`);
    s = pick(s, 'rgv502'); // the same id after the first give
    expect(s.roster.relics.find(r => r.id === 'r502')!.holder).toBe(b!.id);
    expect(choices(pick(s, 'rpux')).some(c => c.id === 'rtk501')).toBe(true);
  });

  it('the board odds count the checks that end a quest: gateChance is the product of their pass odds, 1 with none', async () => {
    const { checkPreview, gateChance } = await import('../src/engine');
    const s = newGame({ seed: 4 }), squad = [s.roster.mercs[0]!.id];
    for (const q of s.quest.board) {
      const gates = checkPreview(s, q, squad).filter(c => c.failsQuest);
      expect(gateChance(s, q, squad)).toBeCloseTo(gates.reduce((p, c) => p * c.chance, 1), 9);
      q.nodes.forEach(n => { if (n.kind === 'check') n.ends = true; });
      const all = checkPreview(s, q, squad);
      if (all.length) expect(gateChance(s, q, squad)).toBeLessThan(1);
    }
  });

  it('Unknowns ids (reveal, hire, keep, pass, sell) follow the thing, not its place: a chain never slides onto the next item', async () => {
    const { newTicket } = await import('../src/engine/roster');
    let s = planBase(4);
    s = step(s, { t: 'open', screen: 'unknowns' }).state;
    for (const k of ['relic', 'relic', 'recruit', 'recruit'] as const) s.roster.tickets.push(newTicket(s, k, 1, 1, 'quest'));
    const before = new Map(choices(s).map(c => [c.id, JSON.stringify(c.cmd)]));
    s = step(s, { t: 'reveal', ticket: s.roster.tickets[0]!.id }).state; // the first goes: the rest keep their ids
    for (const c of choices(s)) if (before.has(c.id) && c.cmd.t === 'reveal') expect(JSON.stringify(c.cmd)).toBe(before.get(c.id));
    s = step(s, { t: 'reveal', ticket: 'all' }).state;
    s.roster.tickets.push(newTicket(s, 'relic', 1, 1, 'quest')); // D-1103 point 1165: the revealed relics sell in the Relic menu; a relic Unknown still sells here
    const sells = new Map(choices(s).filter(c => c.cmd.t === 'sell' || c.cmd.t === 'pass').map(c => [c.id, JSON.stringify(c.cmd)]));
    const firstSell = choices(s).find(c => c.cmd.t === 'sell')!, firstPass = choices(s).find(c => c.cmd.t === 'pass')!;
    s = step(s, firstSell.cmd).state;
    s = step(s, firstPass.cmd).state;
    for (const c of choices(s)) if (sells.has(c.id)) expect(JSON.stringify(c.cmd)).toBe(sells.get(c.id));
    expect(choices(s).some(c => c.id === firstSell.id || c.id === firstPass.id)).toBe(false);
  });
});

describe('E-0039 playtest r5 fixes', () => {
  const planBase = (seed: number): GameState => step(newGame({ seed }), { t: 'skipQuest' }).state;

  it('a Stranger summary shows the attributes (D-0325: they scale every skill), so keep / hire is an informed choice', async () => {
    const { unitSummary } = await import('../src/engine');
    const m = newGame({ seed: 5 }).roster.mercs[0]!;
    expect(unitSummary(m)).toMatch(/STR \d+\.\d DEX \d+\.\d INT \d+\.\d CHA \d+\.\d CON \d+\.\d$/); // D-0457: one decimal
  });

  it('the board names the easy squad\'s next step and how far the roster is from it; nothing past two (D-1105)', async () => {
    const { nextSquadStep, squadSize } = await import('../src/engine');
    const { P } = await import('../src/engine/params');
    const s = newGame({ seed: 5 });
    const step1 = nextSquadStep(s)!;
    expect(step1.size).toBe(squadSize(s) + 1);
    expect(step1.line).toBe(`once ${P.quest.squadManpower} manpower is filled (now 3; then for good)`); // point 925
    for (const m of s.roster.mercs) if (m.battle.length) m.level = 20;
    while (s.roster.mercs.length < P.quest.squadManpower) s.roster.mercs.push({ ...s.roster.mercs.find(m => m.battle.length)!, id: `m${900 + s.roster.mercs.length}` });
    // D-1105: the easy squad stops at two, however many fighters; the third seat is a medium+ card's, so no step is named
    expect(squadSize(s)).toBe(2);
    expect(nextSquadStep(s)).toBeNull();
  });

  it('D-1103 point 925: the easy squad is 1 until 5 manpower is filled (thralls at their share), then 2 for good, whatever the levels', async () => {
    const { choices, nextSquadStep, squadSize, step } = await import('../src/engine');
    const { P } = await import('../src/engine/params');
    let s = newGame({ seed: 5 });
    for (const m of s.roster.mercs) m.level = 10; // levels no longer open it
    expect(squadSize(s)).toBe(1);
    const extra = (n: number) => Array.from({ length: n }, (_, i) => ({ ...s.roster.mercs[0]!, id: `m${950 + i}`, name: `Extra ${i}` }));
    s.roster.mercs.push(...extra(1)); // 4 mercs and one thrall: 4.5, still short
    s.roster.thralls.push({ ...s.roster.mercs[1]!, id: 't1', thrall: true });
    expect(squadSize(s)).toBe(1);
    s.roster.thralls.push({ ...s.roster.mercs[1]!, id: 't2', thrall: true }); // 5 filled
    expect(squadSize(s)).toBe(2);
    expect(s.quest.pair).toBeUndefined(); // a state made by hand: the switch turns on at the next step
    s = step(s, choices(s).find(c => c.cmd.t === 'open')!.cmd).state;
    expect(s.quest.pair).toBe(true);
    s.roster.thralls = []; s.roster.mercs = s.roster.mercs.slice(0, 3); // manpower falls back to 3: the switch stays on
    expect(squadSize(s)).toBe(2);
    expect(nextSquadStep(s)).toBeNull();
    expect(P.quest.squadManpower).toBe(5);
  });

  it('D-1105: easy cards ask two, medium and harder always three (no War Room upgrade); a card of three is picked only with three mercs free', async () => {
    const { cardSize, choices, squadSize } = await import('../src/engine');
    const { makeBoard } = await import('../src/engine/quest/board');
    const { makeBuilding } = await import('../src/engine/base');
    const s = newGame({ seed: 5 });
    const fighter = s.roster.mercs.find(m => m.battle.length)!;
    s.roster.mercs = [fighter, { ...fighter, id: 'm901' }, { ...fighter, id: 'm902' }];
    for (const m of s.roster.mercs) m.level = 3;
    s.quest.pair = true; // point 925: the switch to two is on (5 manpower was filled once)
    expect(squadSize(s)).toBe(2);
    expect(cardSize('easy', s)).toBe(2);
    for (const d of ['medium', 'hard', 'nightmare'] as const) expect(cardSize(d, s)).toBe(3);
    s.base.buildings['War Room'] = makeBuilding('War Room');
    Object.assign(s.base.buildings['War Room'].nodes, { t2: 1, 'special:Medium quests': 1 }); // a tier-2 node runs under its tier step
    s.quest.board = makeBoard(s);
    s.phase = 'plan'; s.quest.plan = { quest: null, squad: [] };
    expect(s.quest.board.some(q => q.difficulty === 'medium')).toBe(true);
    for (const q of s.quest.board) expect(q.size).toBe(q.difficulty === 'easy' ? 2 : 3);
    s.screen = { name: 'board' };
    const picks = () => choices(s).filter(c => c.group === 'quest').map(c => c.label);
    expect(picks().filter(l => l.startsWith('Pick medium')).length).toBe(s.quest.board.filter(q => q.difficulty === 'medium').length);
    s.roster.mercs = s.roster.mercs.slice(0, 2); // two mercs: the medium cards cannot be picked
    expect(picks().filter(l => l.startsWith('Pick medium')).length).toBe(0);
    expect(picks().filter(l => l.startsWith('Pick easy')).length).toBe(s.quest.board.filter(q => q.difficulty === 'easy').length);
  });

  it('End week warns when a need good in stock is below what the need baskets draw (the need goes unserved otherwise)', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    for (const cmd of [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }] as const) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd as never, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
    const end = (st: GameState) => choices(st).find(c => c.id === 'end')!;
    s.stock.vegetables = 100; s.stock.linen = 100; s.stock.herbs = 100; // D-1046: the opening has no linen, no herbs
    expect(end(s).label).not.toContain('SHORT');
    s.stock.vegetables = 0.5 * s.roster.mercs.length * itemDrawShare('Food', 'vegetables', 1); // E-0368 (D-0927): half the mercs' draw
    expect(end(s).label).toMatch(/SHORT for the needs: vegetables [\d.]+ of [\d.]+/);
    expect((end(s).preview as { short: { good: string }[] }).short.map(x => x.good)).toEqual(['vegetables']);
  });

  it('the heal after a won fight is whole HP (the run line read 235.75 HP)', () => {
    const doId = (st: GameState, id: string): GameState => { st = forPick(st, c => c.id === id); return step(st, choices(st).find(c => c.id === id)!.cmd).state; };
    // BT-003 (E-0101): the founder alone meets stronger foes, so look for a seed whose first quest wins a fight
    let s = newGame({ seed: 1 });
    for (let seed = 1; seed <= 16; seed++) {
      s = doId(doId(doId(doId(newGame({ seed }), 'q1'), 'fill'), 'ok'), 'end');
      for (let i = 0; i < 6 && s.quest.run && !s.quest.run.result; i++) s = doId(s, 'go');
      if (s.quest.run!.fightsWon > 0) break;
    }
    expect(s.quest.run!.fightsWon).toBeGreaterThan(0);
    for (const hp of Object.values(s.quest.run!.hp)) expect(Number.isInteger(hp)).toBe(true);
  });
});

describe('E-0042 playtest round 6 fixes', () => {
  const planBase = (seed: number): GameState => step(newGame({ seed }), { t: 'skipQuest' }).state;
  const run = (s: GameState, cmds: object[]): void => {
    for (const cmd of cmds) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd as never, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
  };

  // D-1122 (D-1103 point 356): the Trader is gone, so nobody away can close the stall (was: a Trader away left the small stock, D-0329);
  // D-1138: every open good sells, one w<n> a good, whoever is away
  it('with the Market built every good on the stall sells, whoever is away (D-1122: no Trader)', async () => {
    const { stallSelling, stallGoods } = await import('../src/engine/base');
    const { renderScreen } = await import('../src/cli/screen');
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    run(s, [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Market' }]);
    expect(stallSelling(s)).toBe(true);
    s.quest.plan.squad = [s.roster.mercs[0]!.id];
    s = step(s, { t: 'open', screen: 'market' }).state;
    expect(renderScreen(s, choices(s))).toContain('Market stall: goods in any amount');
    const ids = new Set(choices(s).flatMap(c => (c.cmd.t === 'buyGoods' ? [c.cmd.good] : [])));
    expect(stallGoods(s).every(g => ids.has(g))).toBe(true);
  });

  it('Fill leaves a Patient on its Infirmary bed while others can go, as the board odds do', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const top = [...s.roster.mercs].sort((a, b) => b.hp - a.hp)[0]!;
    top.injuries.push('Black Eye' as never);
    s.base.research.push('Mess Hall', 'Tavern', 'Bathhouse'); // D-1103 point 1029: the Infirmary stands behind the three mandatory needs
    run(s, [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Infirmary' }]);
    openBeds(s.base.buildings.Infirmary!); // D-0799: the beds are an upgrade
    run(s, [{ t: 'assign', unit: top.id, building: 'Infirmary', job: 1 }]);
    s.phase = 'plan'; s.screen = { name: 'board' }; s.quest.plan = { quest: null, squad: [] };
    for (const q of s.quest.board) q.size = 1;
    s = step(s, { t: 'selectQuest', quest: s.quest.board[0]!.id } as never).state;
    s = step(s, { t: 'fillSquad' }).state;
    expect(s.quest.plan.squad).toHaveLength(1);
    expect(s.quest.plan.squad).not.toContain(top.id);
    for (const q of s.quest.board) q.size = s.roster.mercs.length as 1 | 2 | 3; // nobody else left: the Patient fills the last place
    s.quest.plan.squad = [];
    s = step(s, { t: 'fillSquad' }).state;
    expect(s.quest.plan.squad[s.quest.plan.squad.length - 1]).toBe(top.id);
  });

  it('End week counts what recipes draw first; a short good keeps its share (E-0043 r8b: no cascade onto the need\'s other goods)', () => {
    const s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100; s.stock.linen = 100; s.stock.herbs = 100; // D-1046: the opening has no linen, no herbs
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    run(s, [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }]);
    const end = () => choices(s).find(c => c.id === 'end')!;
    s.stock.vegetables = 5;
    expect(end().label).not.toContain('SHORT');
    const draw = s.roster.mercs.length * itemDrawShare('Food', 'vegetables', 1), ate = 5 - draw / 2; // E-0368 (D-0927): half the draw left
    s.stock.vegetables = draw * 0.2; void ate; // D-1103 point 770: SHORT is what the week runs out of after its own work (a hand-set flow no longer counts)
    expect(end().label).toMatch(/vegetables [\d.]+ of [\d.]+/);
    // no cascade: with Meat served and meat short, vegetables still draw only their own X (D-0927: each item its own; meat out moves nothing)
    s.base.flows = {};
    s.stock.planks = 100; s.stock.furniture = 100; s.stock.hides = 1 / goodValue('hides'); // 1 WP of hides (D-1103 point 977: a unit is 0.379 WP now); D-1103 points 619, 622: the Mess Hall's T2 step pays wood + hides (the Halls line); planks and furniture for the toggle
    run(s, [{ t: 'buy', building: 'Mess Hall', node: 't2' }, { t: 'buy', building: 'Mess Hall', node: 'toggle:Meat' }]); // D-1136: meat, a Food T2 good (was fruit)
    s.stock.hides = 0; // the step's hides only: no Quarters served here
    const need = s.roster.mercs.length * itemDrawShare('Food', 'vegetables', 1);
    s.stock.vegetables = need * 1.05; s.stock.meat = 0.001; // enough for vegetables' own draw, not for meat's
    const short = (): string[] => (end().preview as { short: { good: string }[] }).short.map(x => x.good);
    expect(short()).toEqual(['meat']);
    s.stock.meat = 0; // D-0531: meat out leaves the basket; the vegetables' draw does not grow
    expect(short()).toEqual([]);
  });

  it.skip('End week shows a second decimal when a short good and its need round to the same tenth', async () => {
    const { needsShort } = await import('../src/engine/base');
    const s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    run(s, [{ t: 'build', building: 'Library' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }]);
    const need = s.roster.mercs.length * itemDrawShare('Food', 'vegetables', 1); // E-0368 (D-0927)
    s.stock.vegetables = need - 0.002;
    const v = needsShort(s).find(x => x.good === 'vegetables')!;
    expect(v.have).toBeLessThan(v.need);
  });

  it('D-1112: the Add choice says what a down would cost the merc: a new injury at the dealt star, or a held one stacked', () => {
    let s = toBoard(newGame({ seed: 4 }));
    const m = s.roster.mercs[0]!, q = s.quest.board[0]!;
    s = step(s, { t: 'selectQuest', quest: q.id } as never).state;
    const add = () => choices(s).find(c => c.cmd.t === 'squad' && (c.cmd as { unit?: string }).unit === m.id && (c.cmd as { op?: string }).op === 'add')!;
    expect(add().label).toContain(`a down: ${injuryStarText(dealtStar(q))} new`);
    s.roster.mercs[0]!.injuries.push(newInjury('arm', 1, 1));
    expect(add().label).toMatch(/Pulled Muscle 1★ → \d½?★ \(1 in 5\)/);
  });
});

describe('E-0042 playtest round 7 fixes', () => {
  it('a string field answered as a one-item list literal lands as its item (Sonnet wrote boss "[\\"Iron Fool\\"][0]")', () => {
    expect(line('["Iron Fool"][0]', 28)).toBe('Iron Fool');
    expect(line('[ "Cog Hag" ]', 28)).toBe('Cog Hag');
    expect(line('Iron Fool', 28)).toBe('Iron Fool');
    expect(line('["a", "b"]', 28)).toBeNull(); // a real list stays markup
  });

  it('the report says a gatherer or workshop worker made nothing, never "its effect" (a T1 Smithy\'s Smith)', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    const s = newGame({ seed: 107 }), m = s.roster.mercs[0]!;
    s.phase = 'report'; s.screen = { name: 'report' };
    s.report = { week: 1, quest: null, bubbles: [], made: {}, used: {}, morale: [], wages: 0, prestige: { held: 0, inUse: 0 }, lines: [],
      work: [{ unit: m.id, building: 'Smithy', job: 'Smith', wp: 1, made: {} }, { unit: m.id, building: 'Training Ground', job: 'Trainer', wp: 1, made: {} }] };
    const out = renderScreen(s, []);
    expect(out).toMatch(/\(Smithy\): 1 WP → made nothing/); // a single-Job building names no Job (2026-11-09)
    expect(out).toMatch(/\(Training Ground\): 1 WP → teaches its students/);
    expect(out).not.toMatch(/its effect/);
  });
});

describe('E-0043 playtest round 8 fixes', () => {
  it('the Needs screen states the shortage rule the engine plays: a short good is shared out, never "served to nobody"', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    const { makeBuilding, SHORTAGE_RULE } = await import('../src/engine/base');
    const s = newGame({ seed: 108 });
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
    s.base.output['Mess Hall'] = 1; // staffed: serving Food
    s.stock.vegetables = 0.01; // far short of the mercs' draws
    s.screen = { name: 'needs' };
    const out = renderScreen(s, []);
    expect(out).toMatch(/Warning: short this week: vegetables/);
    expect(out).toContain(SHORTAGE_RULE);
    expect(SHORTAGE_RULE).toMatch(/shared out/);
    expect(out).not.toMatch(/served to nobody/);
  });
});

describe('E-0043 playtest round 9 fixes', () => {
  it('the report says a Student learns a skill, never the Trainer\'s "teaches its students" (D-0405)', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    const s = newGame({ seed: 109 }), [a, b] = s.roster.mercs;
    s.phase = 'report'; s.screen = { name: 'report' };
    s.report = { week: 1, quest: null, bubbles: [], made: {}, used: {}, morale: [], wages: 0, prestige: { held: 0, inUse: 0 }, lines: [],
      work: [{ unit: a!.id, building: 'Training Ground', job: 'Trainer', wp: 1, made: {} }, { unit: b!.id, building: 'Training Ground', job: 'Student', wp: 1, made: {}, note: 'lesson', skill: 'Cooking' }] };
    const out = renderScreen(s, []);
    expect(out).toMatch(/Trainer @ Training Ground\): 1 WP → teaches its students/);
    expect(out).toMatch(/Student @ Training Ground\): 1 WP → learns Cooking/);
    expect(out.match(/teaches its students/g)).toHaveLength(1);
  });

  it('D-0495: sending the Mess Hall\'s only worker leaves no need unserved (the building serves unstaffed)', async () => {
    const { awayCost } = await import('../src/engine/base');
    const s = newGame({ seed: 109 }), cook = s.roster.mercs[0]!;
    const ev: GameEvent[] = [];
    s.gold = 1e4; s.stock.wood = 100;
    applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
    s.base.prestige.held = 100;
    applyBaseCommand(s, { t: 'build', building: 'Mess Hall' }, ev);
    (cook.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    applyBaseCommand(s, { t: 'assign', unit: cook.id, building: 'Mess Hall', job: 0 }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    for (const m of s.roster.mercs) m.needs = {}; // Food went unserved last week too
    expect(awayCost(s, [cook.id]).needs).toEqual([]);
  });

  it.skip('a full Dormitory or Prison names the next step: buy one, or the tier that opens the next (never "buy a cell" with none to buy)', async () => {
    const { housingFull, makeBuilding } = await import('../src/engine/base');
    const s = newGame({ seed: 109 });
    expect(housingFull(s, 'cell')).toMatch(/build the Prison/);
    expect(housingFull(s, 'room')).toMatch(/buy a room at the Dormitory/);
    const cq = makeBuilding('Prison');
    s.base.buildings['Prison'] = cq;
    // D-0851 (cells as the rooms, E-0357: 5 at build, 10 at tier 1): a cell to buy, then with cells 6-10 bought the tier that opens the next
    expect(housingFull(s, 'cell')).toMatch(/buy a cell at the Prison/);
    cq.nodes.room = 5;
    expect(housingFull(s, 'cell')).toMatch(/the next cell opens at Prison Tier 2/);
    s.base.buildings.Dormitory!.nodes.room = 5; // rooms 6–10 bought at tier 1 (E-0357: 5 / 10 / 15 / 20 / 25)
    expect(housingFull(s, 'room')).toMatch(/the next room opens at Dormitory Tier 2/);
  });

  it('a Stranger just met with no room has a link to the Dormitory, a link and no buy (D-0595); none while a room is free', async () => {
    const { newMerc } = await import('../src/engine/roster');
    let s = newGame({ seed: 109 });
    s.phase = 'plan'; s.screen = { name: 'unknowns', from: 'base' };
    s.roster.met.push(newMerc(s));
    const free = s.base.buildings.Dormitory!.rooms.length - s.roster.mercs.length;
    if (free > 0) {
      expect(choices(s).some(c => c.id === 'toroom')).toBe(false);
      s.base.buildings.Dormitory!.rooms.length = s.roster.mercs.length; // the Dormitory is full
    }
    const link = choices(s).find(c => c.id === 'toroom')!;
    expect(link.cmd).toEqual({ t: 'open', screen: 'dorm' });
    expect(choices(s).some(c => c.cmd.t === 'hire')).toBe(false);
    const gold = s.gold;
    s = step(s, link.cmd).state;
    expect(s.screen.name).toBe('dorm');
    expect(s.gold).toBe(gold);
    expect(s.roster.met.length).toBe(1); // it keeps waiting on Unknowns
  });

  it('the run screen shows the rest of the quest\'s odds before a check too (the boss behind it read only after the check)', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    const { restOfRun } = await import('../src/engine/fight');
    // D-1102 point 7: an easy quest is a check and its boss, so the run is a medium's: a fight, then its checks before the boss
    let s: GameState = hardGame(109);
    const go = (c: Parameters<typeof step>[1]): void => { const r = step(forCmd(s, c), c); expect(r.events.filter(e => e.t === 'error')).toEqual([]); s = r.state; };
    const q = s.quest.board.find(x => x.difficulty === 'medium' && x.nodes[0]?.kind === 'fight' && x.nodes[1]?.kind === 'check')!;
    expect(q).toBeDefined();
    go({ t: 'selectQuest', quest: q.id });
    go({ t: 'fillSquad' });
    go({ t: 'confirmPlan' });
    go({ t: 'endWeek' });
    go(choices(s).find(c => c.id === 'go')!.cmd);
    expect(s.quest.run?.quest.nodes[s.quest.run.at]?.kind).toBe('check');
    const rest = restOfRun(s);
    expect(rest).not.toBeNull();
    const out = renderScreen(s, choices(s));
    expect(out).toMatch(/Next check/);
    expect(out).toContain(`the rest of the quest: ${rest!.note}`);
  });
});
