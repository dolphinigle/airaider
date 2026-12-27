// D-0813, D-0815, D-0843: three limits (mercs by the Dormitory's rooms, thralls by the Prison's cells, and the overall manpower
// limit: mercs + 0.5 a thrall against 8 + 0.4 a Prestige rung paid (D-0847)); D-0839: the overall limit blocks no join; D-1103 point
// 1031 (amends D-0840): it caps the work instead, the units at work take at most the limit and the rest idle;
// D-0809 point 3: rooms and cells past the top tier's cap at a steep price, no hard cap. The Thrall masters' Control (D-1063,
// superseding D-0816's headcount) is tested in thrall-rework.test.ts.
import { describe, expect, it } from 'vitest';
import { choices, estimateQuest, newGame, P, step, moraleSources, weekPlan } from '../src/engine';
import { JOBS, LEDGER } from '../src/engine/data';
import {
  applyBaseCommand, canWork, workerWp, claimRungs, consumeNeeds, houseUnit, joinBlock, limitLines, makeBuilding, manpowerFits, manpowerLimit, manpowerUsed,
  manpowerView, manpowerWarn, nextRung, nodeCost, nodeState, overWarning, rungAt, rungManpower, runHomeWork, treeOf, workBlock, workFits, overWork, workingIds, workingManpower,
} from '../src/engine/base';
import { PIT, YARD, effLevel, newMerc, skillXpNeed, supportLevel, trainedLevel, workingLevel, xpBar } from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';
import { applyQuestCommand } from '../src/engine/quest';
import { header, renderScreen } from '../src/cli/screen';
import { pensLines } from '../src/engine/roster';
import { metLines } from '../src/cli/screens/roster';
import { autoPick } from '../src/cli/policy';
import { idNum } from '../src/engine/util';
import type { Choice, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Prison', TC = 'Torture Chamber';
function game(seed = 3): GameState {
  const s = newGame({ seed });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.gold = 1e5;
  return s;
}
/** n more mercs, each in a room (rooms added as needed), plus `spare` empty rooms. */
function mercs(s: GameState, n: number, spare = 1): Merc[] {
  const d = s.base.buildings.Dormitory!, out: Merc[] = [];
  while (d.rooms.length < s.roster.mercs.length + n + spare) d.rooms.push({ variant: 0, occupant: null });
  for (let i = 0; i < n; i++) { const m = newMerc(s); s.roster.mercs.push(m); houseUnit(s, m.id, false); out.push(m); }
  return out;
}
function thralls(s: GameState, n: number): Merc[] {
  const out: Merc[] = [];
  for (let i = 0; i < n; i++) { const t = newMerc(s, { thrall: true }); s.roster.thralls.push(t); houseUnit(s, t.id, true); out.push(t); }
  return out;
}
const on = (s: GameState, name: GameState['screen']['name']): GameState => { s.screen = { name, from: 'base' }; return s; };
const has = (s: GameState, pred: (c: Choice) => boolean): Choice | undefined => choices(s).find(pred);
/** A unit at Lv 12 whose Morale supports Lv 12 (P.morale.forLevel[12]), every skill at 12. */
function strong(m: Merc): Merc {
  m.level = 12; m.morale = P.morale.forLevel[12]!; m.moraleLevel = 12;
  for (const k of Object.values(m.skills)) if (k) k.level = 12;
  return m;
}

describe('D-1076: the limit follows the Prestige held, the prizes stay', () => {
  it('a rung paid raises the limit; held falling under it takes its manpower back (not its prize); climbing again restores it', () => {
    const s = game(), base = manpowerLimit(s);
    let k = 0, add = 0;
    while (add <= 0 && k < 40) { add = rungManpower(k); k++; } // the first rung that adds manpower
    const top = k - 1;
    s.base.prestige.held = rungAt(top);
    claimRungs(s, []);
    const paid = s.base.prestige.rungs!, up = manpowerLimit(s);
    expect(up).toBeGreaterThan(base);
    s.base.prestige.held = rungAt(top) - 1;
    expect(manpowerLimit(s)).toBeCloseTo(up - rungManpower(top));
    expect(s.base.prestige.rungs).toBe(paid); // the prizes stay paid
    claimRungs(s, []);
    expect(s.base.prestige.rungs).toBe(paid); // nothing is paid twice
    s.base.prestige.held = rungAt(top);
    expect(manpowerLimit(s)).toBeCloseTo(up);
  });
});

describe('D-0815: the overall manpower limit follows the Prestige ladder', () => {
  it.skip('8 at no rung, +0.4 a rung paid (D-0847); the ladder says it and a rung paid reports the new limit', () => {
    const s = game();
    expect(manpowerLimit(s)).toBe(8);
    s.base.prestige.rungs = 4;
    expect(manpowerLimit(s)).toBeCloseTo(9.6);
    const g = nextRung(s);
    expect(g).toMatchObject({ manpower: P.prestige.ladder.rungs[4]![1], limit: 10 });
    s.base.prestige.held = rungAt(4);
    const ev: GameEvent[] = [], lines = claimRungs(s, ev);
    expect(lines[0]).toMatch(/The manpower limit rises to 10\./);
    expect(manpowerLimit(s)).toBeCloseTo(10);
    s.base.prestige.held = 0; // held falls: the rungs stay paid, the limit never falls
    expect(manpowerLimit(s)).toBeCloseTo(10);
  });
  it.skip('D-0843: a thrall counts 0.5 (a master and four thralls take three), a captive in the pens counts nothing; the top bar figures in both UIs', () => {
    const s = game();
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
    s.base.buildings[YARD] = makeBuilding(YARD);
    s.base.buildings.Prison ??= makeBuilding('Prison'); // D-1063: the pens are the Prison's
    mercs(s, 1);                                  // 3 starters + 1
    thralls(s, 3);
    s.roster.pens.push(newMerc(s, { captive: true }), newMerc(s, { captive: true }));
    expect(P.base.thrallHousing).toBe(0.5);
    expect(1 + 4 * P.base.thrallHousing).toBe(3); // D-0843's anchor
    expect(manpowerUsed(s)).toBe(5.5);
    const v = manpowerView(s);
    expect(v.text).toBe('Manpower 5.5 / 8');
    expect(v.breakdown).toBe('mercs 4, thralls 3 x 0.5');
    expect(header(s)).toContain('Manpower 5.5 / 8 (mercs 4, thralls 3 x 0.5)');
    expect(header(s)).toContain('+0.4 manpower limit (to 8.4)');
    expect(limitLines(s)).toEqual(['Mercs 4 of 5 beds', 'Thralls 3 of 5 cells', `Manpower 5.5 of 8 (mercs 4, thralls 3 x 0.5); the next Prestige rung (◆${rungAt(0)}) raises it to 8.4`]);
  });
});

describe('D-0839: the overall limit blocks nothing; rooms and cells still do', () => {
  it.skip('a hire at the limit is listed, warns before the click what going over costs and the way back, and goes through', () => {
    const s = on(game(), 'unknowns');
    mercs(s, 5);                                  // 8 mercs: the limit, one free room
    const m = newMerc(s); s.roster.met.push(m);
    const hire = (c: Choice): boolean => c.cmd.t === 'hire' && c.cmd.unit === m.id;
    expect(joinBlock(s, 'merc')).toBe('');
    const warn = `Over the manpower limit with this hire (9 of 8; a merc takes 1): everyone's Morale will support 6 levels fewer. Back within: the Prestige rung at ◆${rungAt(2)} raises the limit to 9.2, or dismiss a merc (its card).`;
    expect(manpowerWarn(s, 'merc')).toBe(warn);
    expect(metLines(s)).toContain(`  ${warn}`);  // the text UI says the same before the click
    const c = has(s, hire)!;
    expect(c).toBeDefined();
    const r = step(s, c.cmd);
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    expect(r.state.roster.mercs).toHaveLength(9);
    expect(r.events.find(e => e.t === 'hire')!.text).toContain(warn);
    // a full Dormitory still blocks
    const full = on(game(), 'unknowns'); mercs(full, 3, 0);
    const n = newMerc(full); full.roster.met.push(n);
    expect(joinBlock(full, 'merc')).not.toBe('');
    expect(has(full, x => x.cmd.t === 'hire' && x.cmd.unit === n.id)).toBeUndefined();
  });
  it.skip('already over: the warning says it keeps the company over and the levels now', () => {
    const s = on(game(), 'unknowns');
    mercs(s, 6);                                  // 9 of 8
    expect(manpowerWarn(s, 'merc')).toMatch(/^Still over the manpower limit with this hire \(10 of 8; a merc takes 1\): everyone's Morale will support 12 levels fewer \(6 now\)\. Back within: the Prestige rung at ◆\d+ raises the limit to 10, or dismiss a merc \(its card\)\.$/);
  });
  it('D-1188: making a thrall over the limit is listed with its warning (the Pit\'s conversion lesson, both UIs) and converts; nothing blocks it', () => {
    let s = on(game(), 'pens');
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS);
    const y = makeBuilding(PIT); s.base.buildings[PIT] = y;
    mercs(s, 5);                                  // 8 mercs: at the limit
    const w = s.roster.mercs[0]!;
    w.skills.Intimidation = { star: 4, level: 12, xp: 0 }; w.level = 12; w.morale = 1e9; w.moraleLevel = 12;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== w.id);
    y.jobs[0]!.workers = [w.id];
    const c = newMerc(s, { captive: true }); s.roster.pens.push(c);
    const seat = (x: Choice): boolean => x.cmd.t === 'lesson' && x.cmd.student === c.id && x.cmd.convert === 'thrall';
    expect(manpowerFits(s, 'thrall')).toBe(false);
    const warn = manpowerWarn(s, 'thrall'), used = manpowerUsed(s); // the warning's own words (its numbers are the limit's tests above)
    expect(warn).toMatch(/over the manpower limit with this thrall .*send a thrall back to the pens \(Pens\)\.$/i);
    expect(has(s, seat)!.label).toContain(warn);
    expect(renderScreen(s, choices(s))).toContain(warn);
    s = step(s, has(s, seat)!.cmd).state;
    const ev: GameEvent[] = [];
    resolveWeek(s, [], ev);
    expect(s.roster.thralls).toHaveLength(1);
    expect(manpowerUsed(s)).toBe(used + 0.5);
  });
});

describe('D-1103 point 1031: over the limit, only the limit\'s worth works; the rest idle', () => {
  /** Over the limit by `over` mercs, everyone housed; the first `seated` mercs at the Work Yard's Laborer seats (as many as it has). */
  function overGame(over = 1): GameState {
    const s = game();
    const limit = manpowerLimit(s);
    mercs(s, limit - manpowerUsed(s) + over);
    return s;
  }
  const WY = 'Work Yard', workers = (s: GameState) => s.base.buildings[WY]!.jobs[0]!;
  /** Seat units at work straight in the state (any worker Job): fill the work up to the limit. */
  function fillWork(s: GameState): void {
    const limit = manpowerLimit(s), seats = Object.values(s.base.buildings).flatMap(b => b.jobs.map((j, k) => ({ b, j, k }))).filter(x => JOBS[x.b.name]?.[x.k]?.kind === 'worker');
    let i = 0;
    for (const m of s.roster.mercs) {
      if (workingManpower(s) + 1 > limit + 1e-9) break;
      const x = seats.find(y => canWork(m, JOBS[y.b.name]![y.k]!)) ?? seats[i++ % seats.length]!;
      x.j.workers.push(m.id);
    }
  }
  it('Morale supports its own level over the limit: no level is lost', () => {
    const s = overGame(3), m = strong(s.roster.mercs[0]!);
    expect(supportLevel(m)).toBe(12);
    expect(workingLevel(m)).toBe(12);
    expect(xpBar(m).frozen).toBe(false);
    expect(moraleSources(s, m).support).toBe(12);
  });
  it('D-1103 point 1121: a seat or a squad place past the limit is taken freely; End week waits with the reason until enough idle; a Patient bed is not work', () => {
    const s = overGame(2);
    fillWork(s);
    const limit = manpowerLimit(s), idle = s.roster.mercs.find(m => !workingIds(s).has(m.id))!;
    expect(workingManpower(s)).toBe(limit);
    expect(overWork(s)).toBe('');
    // the seat: taken, no refusal
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'assign', building: WY, job: 0, unit: idle.id }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(false);
    expect(workingIds(s).has(idle.id)).toBe(true);
    expect(overWork(s)).toMatch(/^Manpower: [\d.]+ at work of [\d.]+, so 1 must idle first/);
    // End week waits: its label says why, and the command is refused
    s.phase = 'plan'; s.screen = { name: 'base' };
    const end = choices(s).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/^End week waits: Manpower/);
    const r = step(s, end.cmd);
    expect(r.events.find(e => e.t === 'error')?.text).toMatch(/^Can't end the week: Manpower/);
    expect(r.state.week).toBe(s.week);
    // one off work: End week goes
    const back = structuredClone(s);
    for (const b of Object.values(back.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== idle.id);
    expect(overWork(back)).toBe('');
    // a Patient bed is not work
    const pat = Object.entries(JOBS).find(([, js]) => js.some(j => j.kind === 'patient'));
    if (pat) {
      const t = structuredClone(back);
      t.base.buildings[pat[0]] ??= makeBuilding(pat[0]);
      t.base.buildings[pat[0]]!.jobs[pat[1].findIndex(j => j.kind === 'patient')]!.workers.push(idle.id);
      expect(workingIds(t).has(idle.id)).toBe(false);
    }
  });
  it('D-1103 point 1398: a thrall in a Training Pit seat is not work: past the limit End week goes', () => {
    const s = overGame(2);
    fillWork(s);
    const limit = manpowerLimit(s), th = s.roster.thralls[0] ?? (() => { const m = mercs(s, 1)[0]!; s.roster.mercs = s.roster.mercs.filter(x => x.id !== m.id); m.thrall = true; s.roster.thralls.push(m); return m; })();
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== th.id);
    s.base.buildings['Training Pit'] ??= makeBuilding('Training Pit');
    const pit = s.base.buildings['Training Pit']!, k = JOBS['Training Pit']!.findIndex(j => j.kind === 'worker');
    expect(k).toBeGreaterThanOrEqual(0);
    pit.jobs[k]!.workers.push(th.id);
    expect(workingIds(s).has(th.id)).toBe(false);
    expect(workingManpower(s)).toBeLessThanOrEqual(limit);
    expect(overWork(s)).toBe('');
  });
  /** Two more at work than the limit, as when a rung is lost at the week's turn. */
  function overWorked(): { s: GameState; extra: Merc[] } {
    const s = overGame(0);
    fillWork(s);
    const extra = mercs(s, 2);
    workers(s).workers.push(...extra.map(m => m.id));
    expect(overWork(s)).not.toBe('');
    return { s, extra };
  }
  it('the limit falling under the work takes nobody off a Job, the week\'s turn included; only End week waits', () => {
    const { s } = overWorked();
    const seats = () => Object.fromEntries(Object.entries(s.base.buildings).map(([n, b]) => [n, b.jobs.map(j => [...j.workers])]));
    const before = seats();
    resolveWeek(s, [], []);
    expect(seats()).toEqual(before);
    s.phase = 'plan'; s.screen = { name: 'base' };
    expect(choices(s).find(c => c.id === 'end')!.label).toMatch(/^End week waits: Manpower/);
  });
  it('the auto-player over the limit idles the newest joiners itself, so its End week goes', () => {
    let { s, extra } = overWorked();
    s.phase = 'plan'; s.screen = { name: 'base' };
    const off: string[] = [];
    for (let i = 0; i < 60 && overWork(s); i++) {
      const c = autoPick(s, choices(s))!;
      if (c.cmd.t === 'unassign') off.push(c.cmd.unit);
      s = step(s, c.cmd).state;
    }
    expect(overWork(s)).toBe('');
    expect(off).toEqual(extra.map(m => m.id).reverse());
  });
  it('shown: the top bar (both UIs), End week\'s warning, the hire warning', () => {
    const s = on(overGame(1), 'weekplan'), used = manpowerUsed(s), limit = manpowerLimit(s);
    const v = manpowerView(s);
    expect(v.cost).toBe('1 must idle');
    expect(v.text).toBe(`Manpower ${used} / ${limit}: 1 must idle`);
    expect(header(s)).toContain(`👥 ${used} / ${limit} manpower: 1 must idle (OVER the limit;`);
    const w = overWarning(s);
    expect(w).toMatch(new RegExp(`^Over the manpower limit \\(${used} of ${limit}\\): only ${limit} can work, 1 must idle\\. Back within: (the next Prestige rung \\(◆\\d+\\)|the Prestige rung at ◆\\d+) raises the limit to [\\d.]+, or dismiss a merc \\(its card\\)\\.$`)); // D-1103 point 1365: the first +1 is on the recruit's rung, a few rungs up
    expect(weekPlan(s).warnings.find(x => x.kind === 'manpower')).toMatchObject({ text: w, n: 1, of: limit });
    expect(renderScreen(s, choices(s))).toContain(w);
    expect(manpowerWarn(s, 'merc')).toMatch(new RegExp(`^Still over the manpower limit with this hire \\(${used + 1} of ${limit}; a merc takes 1\\): only ${limit} manpower can work, 2 must idle\\. Back within: `));
    // within the limit: none of it
    const ok = overGame(0);
    expect(manpowerView(ok).cost).toBe('');
    expect(overWarning(ok)).toBe('');
  });
});

describe('D-0809 point 3: past the top tier the rooms and cells go on, at the last price (D-1103 point 933)', () => {
  for (const name of ['Dormitory', QUARTERS] as const) {
    it(`${name}: no max; the copy past the cap goes on at the linear price (D-1103 point 1535); it can be bought`, () => {
      const n = treeOf(name).find(x => x.kind === 'room')!, L = n.copyTiers!.length, step = P.base.housing.step;
      expect(n.max).toBeNull();
      expect([nodeCost(name, n, L).gold, nodeCost(name, n, L + 1).gold]).toEqual([step * (L + 1), step * (L + 2)]);
      // a top-tier building with every room of the ladder: the next is on sale (no "maxed")
      const s = game();
      s.base.buildings.Library = makeBuilding('Library');
      s.base.prestige.held = 1000; s.gold = 1e7;
      for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e5;
      const b = s.base.buildings[name] ?? (s.base.buildings[name] = makeBuilding(name));
      Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1, room: L }); b.tier = 4;
      const top = P.base.housing.beds * P.base.housing.band * 4; // D-1200: T4's band
      while (b.rooms.length < top) b.rooms.push({ variant: 0, occupant: null });
      const st = nodeState(s, b, n);
      expect(st.blocked).toBeNull();
      const ev: GameEvent[] = [];
      applyBaseCommand(s, { t: 'buy', building: name, node: 'room' }, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
      expect(b.rooms.length).toBe(top + P.base.housing.beds);
    });
  }
});

describe('Thrall masters and the mercs-only Jobs', () => {
  it('a thrall cannot be a Thrall master (canWork, the assign command)', () => {
    const s = game();
    s.base.buildings[TC] = makeBuilding(TC);
    const [t] = thralls(s, 1);
    expect(canWork(t!, JOBS[TC]![0]!)).toBe(false);
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'assign', unit: t!.id, building: TC, job: 0 }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    expect(s.base.buildings[TC]!.jobs[0]!.workers).toEqual([]);
  });
  it('D-0845: the Trafficker takes mercs only; a thrall cannot, a merc can (D-1103 points 1095, 1644, 1646, 2874: both Trainers, the Envoy, the Recruiter, the Steward and the Gladiator take either)', () => {
    const named: [string, string][] = [['Captive Market', 'Trafficker']]; // D-1122: the Market's Trader is gone
    const s = game();
    const [t] = thralls(s, 1), m = s.roster.mercs[0]!;
    for (const [b, name] of named) {
      const j = JOBS[b]!.find(x => x.name === name)!;
      expect(j.who, `${b}/${name}`).toBe('merc');
      if (j.skill) { t!.skills[j.skill] = { star: 3, level: 5, xp: 0 }; m.skills[j.skill] = { star: 3, level: 5, xp: 0 }; }
      expect(canWork(t!, j), `${b}/${name}`).toBe(false);
      expect(canWork(m, j), `${b}/${name}`).toBe(true);
    }
    // a plain worker Job open to both; D-1103 point 1095: so are both Trainer seats
    expect(JOBS['Work Yard']![0]!.who).toBe('any');
    for (const b of ['Training Ground', 'Training Pit']) expect(JOBS[b]!.find(x => x.name === 'Trainer')!.who, b).toBe('any');
    expect([JOBS.Inn![0]!.who, JOBS.Embassy![0]!.who, JOBS['Guild Hall']![0]!.who, JOBS.Colosseum![0]!.who]).toEqual(['any', 'any', 'any', 'any']);
    // point 2874: a company of one kind can staff every Prestige building (the paper's ten staff at Lv 21)
    for (const b of LEDGER.buildings.filter(x => x.category === 'Prestige')) for (const j of JOBS[b.name] ?? []) expect(j.who, b.name).toBe('any');
  });
});
