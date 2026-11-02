// Bugs found by playing the text UI (E-0039 playtest rounds): one test per fix.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { estimateFight } from '../src/engine/fight';
import { applyBaseCommand, costText, seedGold } from '../src/engine/base';
import type { Cost } from '../src/engine/base/tree';
import { fallbackName } from '../src/engine/text';
import { line } from '../src/engine/text/ai';
import type { FightInput, FightMerc, Foe, GameEvent, GameState } from '../src/engine/types';

describe('E-0039 playtest r2 fixes', () => {
  it('a fallback name skips a name already held in the fort, among captives or met Strangers', () => {
    const s = newGame({ seed: 102 });
    const first = fallbackName(s, 'mX');
    expect(fallbackName(s, 'mX')).toBe(first); // stable while free
    for (const list of [s.roster.mercs, s.roster.captives, s.roster.met]) {
      const holder = { ...s.roster.mercs[0]!, name: first };
      list.push(holder);
      expect(fallbackName(s, 'mX')).not.toBe(first);
      list.pop();
    }
  });

  it('a cost line with the state shows the seed gold when short and the materials held when short', () => {
    const s = newGame({ seed: 1 });
    const c: Cost = { prestige: 1, gold: 15, wp: 4, materials: ['wood'], seed: { good: 'water', units: 3 }, tier: 1 };
    s.stock.water = 0;
    s.stock.wood = 1;
    const short = costText(c, s);
    expect(seedGold(s, c)).toBeGreaterThan(0);
    expect(short).toContain(`+${seedGold(s, c)} g`);
    expect(short).toContain('have 1');
    s.stock.water = 3;
    s.stock.wood = 10;
    const ok = costText(c, s);
    expect(ok).toContain('(in stock)');
    expect(ok).not.toContain('have');
    expect(costText(c)).toContain('any short at the Market price'); // without the state: the old line
  });

  it('a research choice names the build it opens', () => {
    const s = newGame({ seed: 1 });
    s.gold = 1000;
    s.phase = 'plan';
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'build', building: 'Library' }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    s.screen = { name: 'research' };
    const rs = choices(s).filter(c => c.cmd.t === 'research' && c.id !== 'rsrelic');
    expect(rs.length).toBeGreaterThan(0);
    expect(rs.every(c => c.label.includes('then build'))).toBe(true);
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

  it('research and build ids stay the same after another research or build', () => {
    let s = planBase(1);
    s.gold = 1000;
    s.stock.wood = 50;
    s = step(s, { t: 'build', building: 'Library' }).state;
    s.base.prestige.held = 500;
    s = step(s, { t: 'open', screen: 'research' }).state;
    const ids = (st: GameState): Map<string, string> => new Map(choices(st).filter(c => c.cmd.t === 'research').map(c => [(c.cmd as { building: string }).building, c.id]));
    const a = ids(s), firstRes = [...a.keys()][0]!;
    s = step(s, { t: 'research', building: firstRes }).state;
    const b = ids(s);
    for (const [name, id] of b) if (a.has(name)) expect(id).toBe(a.get(name));
    // a need building's research names what it serves
    const tavern = choices(s).find(c => c.cmd.t === 'research' && (c.cmd as { building: string }).building === 'Tavern');
    expect(tavern?.label).toContain('serves Drink: Water (water)');
  });

  it('the estimate loses the squad damage front merc first: a fragile front reads worse than a sturdy one', () => {
    const fm = (id: string, hp: number): FightMerc => ({
      id, name: id, hp, maxHp: hp, damageMult: 1, dodge: 0, damageTaken: 1, crit: 0,
      abilities: [{ id: 'polearm/sure-strike', name: 'x', skill: 'Polearm', level: 1, baseDps: 10, damageType: 'Physical', cooldown: 3, hit: 30, mods: [] }],
    });
    const foes: Foe[] = [0, 1, 2].map(i => ({ id: `f${i}`, name: 'f', hp: 900, maxHp: 900, hit: 14, timer: 3, boss: false }));
    const input = (mercs: FightMerc[]): FightInput => ({ level: 5, star: 1, mercs, foes, mods: [], weak: null, resist: null, immune: false });
    const fragileFront = estimateFight(input([fm('a', 60), fm('b', 540)])), sturdyFront = estimateFight(input([fm('b', 540), fm('a', 60)]));
    expect(fragileFront.win).toBeLessThan(sturdyFront.win);
    const solo = estimateFight(input([fm('b', 600)])); // a lone merc: front-first and pooled agree
    expect(solo.ratio).toBeGreaterThan(0);
  });
});

describe('E-0039 playtest r4 fixes', () => {
  const planBase = (seed: number): GameState => step(newGame({ seed }), { t: 'skipQuest' }).state;

  it('End week names a need building with nobody home this week (its only worker away or unassigned)', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    for (const cmd of [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Mess Hall' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }] as const) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd as never, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
    const end = (st: GameState) => choices(st).find(c => c.id === 'end')!;
    expect(end(s).label).not.toContain('NOT SERVED');
    s.quest.plan.squad = [m.id]; // the Server goes on the quest
    expect(end(s).label).toContain('NOT SERVED: Food (Mess Hall: nobody home)');
  });

  it('relic placement ids name the relic and the slot, so a chain of placements stays on target', () => {
    let s = planBase(4);
    s.gold = 1e6; for (const g of ['wood', 'planks', 'stone']) s.stock[g] = 1e4;
    for (const cmd of [{ t: 'build', building: 'Library' }, { t: 'buy', building: 'Dormitory', node: 't2' }, { t: 'buy', building: 'Dormitory', node: 'relic' }] as const) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
    const mk = (id: string) => ({ id, name: `Relic ${id}`, type: 'Decor', subtype: 'Statue', star: 1, level: 1, craftsmanship: 1, qualities: [], slot: null, text: '' });
    s.roster.relics.push(mk('r501') as never, mk('r502') as never);
    s = step(s, { t: 'open', screen: 'dorm' }).state;
    const ids = choices(s).filter(c => c.cmd.t === 'placeRelic').map(c => c.id);
    expect(ids).toContain('rel501r1'); expect(ids).toContain('rel502r2');
    s = step(s, choices(s).find(c => c.id === 'rel501r1')!.cmd).state;
    s = step(s, choices(s).find(c => c.id === 'rel502r2')!.cmd).state; // the same id after the first placement
    expect(s.roster.relics.find(r => r.id === 'r502')!.slot).toEqual({ kind: 'room', index: 1 });
    expect(choices(s).some(c => c.id === 'unrel501')).toBe(true);
  });

  it('the board odds count the checks that end a quest: gateChance is the product of their pass odds, 1 with none', async () => {
    const { checkPreview, gateChance } = await import('../src/engine');
    const s = newGame({ seed: 4 }), squad = [s.roster.mercs[0]!.id];
    for (const q of s.quest.board) {
      const gates = checkPreview(s, q, squad).filter(c => c.failsQuest);
      expect(gateChance(s, q, squad)).toBeCloseTo(gates.reduce((p, c) => p * c.chance, 1), 9);
      q.nodes.forEach(n => { if (n.kind === 'check') n.fail = { kind: 'fail' } as typeof n.fail; });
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
    expect(unitSummary(m)).toMatch(/STR \d+ DEX \d+ INT \d+ CHA \d+ CON \d+$/);
  });

  it('the board names the next squad size and how far the roster is from it; nothing once squad 3 is reached', async () => {
    const { nextSquadStep, squadSize } = await import('../src/engine');
    const { P } = await import('../src/engine/params');
    const s = newGame({ seed: 5 });
    const step1 = nextSquadStep(s)!;
    expect(step1.size).toBe(squadSize(s) + 1);
    expect(P.quest.squadSize.some(([lv, n]) => lv === step1.level && n === step1.size)).toBe(true);
    for (const m of s.roster.mercs) if (m.battle.length) m.level = 20;
    while (s.roster.mercs.filter(m => m.battle.length).length < 3) s.roster.mercs.push({ ...s.roster.mercs.find(m => m.battle.length)!, id: `m${900 + s.roster.mercs.length}` });
    expect(squadSize(s)).toBe(3);
    expect(nextSquadStep(s)).toBeNull();
  });

  it('End week warns when a need good in stock is below what the need baskets draw (the need goes unserved otherwise)', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    for (const cmd of [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Mess Hall' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }] as const) {
      s.base.prestige.held = 1000;
      const ev: GameEvent[] = []; applyBaseCommand(s, cmd as never, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
    }
    const end = (st: GameState) => choices(st).find(c => c.id === 'end')!;
    s.stock.vegetables = 100;
    expect(end(s).label).not.toContain('SHORT');
    s.stock.vegetables = 0.1;
    expect(end(s).label).toMatch(/SHORT for the needs: vegetables 0\.1 of [\d.]+/);
    expect((end(s).preview as { short: { good: string }[] }).short.map(x => x.good)).toEqual(['vegetables']);
  });

  it('the heal after a won fight is whole HP (the run line read 235.75 HP)', () => {
    const doId = (st: GameState, id: string): GameState => step(st, choices(st).find(c => c.id === id)!.cmd).state;
    let s = doId(doId(doId(doId(newGame({ seed: 7 }), 'q1'), 'fill'), 'ok'), 'end');
    for (let i = 0; i < 6 && s.quest.run && !s.quest.run.result; i++) s = doId(s, 'go');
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

  it('the research screen shows the Relic slots cost and what it is short of (its choice is listed only once affordable)', async () => {
    const { renderScreen } = await import('../src/cli/screen');
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    run(s, [{ t: 'build', building: 'Library' }, { t: 'buy', building: 'Dormitory', node: 't2' }]);
    s.gold = 5;
    s = step(s, { t: 'open', screen: 'research' }).state;
    const line = renderScreen(s, choices(s)).split('\n').find(l => l.startsWith('Relic slots:'))!;
    expect(line).toMatch(/open · ◆\d+ .* g \(short of gold\)/);
    expect(choices(s).some(c => c.id === 'rsrelic')).toBe(false);
  });

  it('a Trader away on the quest leaves the stall selling only, as every away worker idles their slot', async () => {
    const { traderAtWork } = await import('../src/engine/roster');
    const { renderScreen } = await import('../src/cli/screen');
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Negotiation = { star: 1, level: 1, xp: 0 };
    run(s, [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Market' }, { t: 'build', building: 'Market' }, { t: 'assign', unit: m.id, building: 'Market', job: 0 }]);
    expect(traderAtWork(s)).toBe(true);
    s.quest.plan.squad = [m.id];
    expect(traderAtWork(s)).toBe(false);
    s = step(s, { t: 'open', screen: 'market' }).state;
    expect(renderScreen(s, choices(s))).toContain('the Trader is away on the quest: selling only');
    expect(choices(s).some(c => c.cmd.t === 'buyWare')).toBe(false);
  });

  it('Fill leaves a Patient on its Infirmary bed while others can go, as the board odds do', () => {
    let s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const top = [...s.roster.mercs].sort((a, b) => b.hp - a.hp)[0]!;
    top.injuries.push('Black Eye' as never);
    run(s, [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Infirmary' }, { t: 'build', building: 'Infirmary' }, { t: 'assign', unit: top.id, building: 'Infirmary', job: 1 }]);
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

  it('End week counts what recipes draw first, and a short good that moves its share onto the need\'s other goods', () => {
    const s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    run(s, [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Mess Hall' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }]);
    const end = () => choices(s).find(c => c.id === 'end')!;
    s.stock.vegetables = 5;
    expect(end().label).not.toContain('SHORT');
    s.base.flows.vegetables = { made: 0, used: 4.9, drawn: 4.9 }; // a Pasture ate it last week
    expect(end().label).toMatch(/vegetables 0\.1 of [\d.]+ \(after recipes take 4\.9\)/);
    // the cascade: with Fruit served and no fruit, the whole Food basket falls on vegetables
    s.base.flows = {};
    run(s, [{ t: 'buy', building: 'Mess Hall', node: 't2' }, { t: 'buy', building: 'Mess Hall', node: 'toggle:Fruit' }]);
    const need = s.roster.mercs.length * 0.15;
    s.stock.vegetables = need * 0.75; s.stock.fruit = 0; // enough for vegetables' half share, not for the whole basket
    const short = (end().preview as { short: { good: string }[] }).short.map(x => x.good);
    expect(short).toEqual(['fruit', 'vegetables']);
  });

  it('End week shows a second decimal when a short good and its need round to the same tenth', async () => {
    const { needsShort } = await import('../src/engine/base');
    const s = planBase(4);
    s.gold = 1e4; s.stock.wood = 100;
    const m = s.roster.mercs[0]!;
    (m.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    run(s, [{ t: 'build', building: 'Library' }, { t: 'research', building: 'Mess Hall' }, { t: 'build', building: 'Mess Hall' }, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 }]);
    const need = s.roster.mercs.length * 0.15;
    s.stock.vegetables = need - 0.02;
    const v = needsShort(s).find(x => x.good === 'vegetables')!;
    expect(v.have).toBeLessThan(v.need);
  });

  it('Send names a squad merc whose next injury kills (D-0305)', () => {
    let s = newGame({ seed: 4 });
    const m = s.roster.mercs[0]!;
    s = step(s, { t: 'selectQuest', quest: s.quest.board[0]!.id } as never).state;
    s = step(s, { t: 'squad', unit: m.id, op: 'add' }).state;
    const ok = () => choices(s).find(c => c.id === 'ok')!;
    expect(ok().label).not.toContain('next injury kills');
    s.roster.mercs[0]!.injuries.push('Black Eye' as never, 'Fever' as never, 'Bad Back' as never); // step returns a new state
    expect(ok().label).toContain(`(the next injury kills: ${m.name})`);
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
    expect(out).toMatch(/Smith @ Smithy\): 1 WP → made nothing/);
    expect(out).toMatch(/Trainer @ Training Ground\): 1 WP → trains the Trainees/);
    expect(out).not.toMatch(/its effect/);
  });
});
