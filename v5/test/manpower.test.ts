// D-0813, D-0815, D-0843: three limits (mercs by the Dormitory's rooms, thralls by the Captive Quarters' cells, and the overall manpower
// limit: mercs + 0.5 a thrall against 8 + 0.4 a Prestige rung paid (D-0847)); D-0839, D-0840: the overall limit is a soft cap: nothing is
// blocked, and while over it every merc's Morale and thrall's Terror supports ceil(points over x overLevels) levels fewer;
// D-0809 point 3: rooms and cells past the top tier's cap at a steep price, no hard cap; D-0812 point 3, D-0814, D-0816: one
// Thrall master (a merc at work) handles 4 thralls, fewer cut Discipline in proportion.
import { describe, expect, it } from 'vitest';
import { choices, estimateQuest, newGame, P, step, moraleSources, weekPlan } from '../src/engine';
import { JOBS } from '../src/engine/data';
import {
  applyBaseCommand, canWork, workerWp, claimRungs, consumeNeeds, handledShare, handling, houseUnit, joinBlock, levelsLost, levelsLostAt, limitLines, makeBuilding, manpowerFits, manpowerLimit, manpowerUsed,
  manpowerView, manpowerWarn, nextRung, nodeCost, nodeState, overLine, overWarning, pastCapText, rungAt, runHomeWork, syncOver, treeOf,
} from '../src/engine/base';
import { YARD, canLevelUp, effLevel, newMerc, supportLevel, trainedLevel, workingLevel, xpBar, xpToNext } from '../src/engine/roster';
import { WARD_NODE } from '../src/engine/base';
import { resolveWeek } from '../src/engine/week';
import { header, renderScreen } from '../src/cli/screen';
import { pensLines } from '../src/engine/roster';
import { metLines } from '../src/cli/screens/roster';
import { idNum } from '../src/engine/util';
import type { Choice, GameEvent, GameState, Merc } from '../src/engine/types';

const QUARTERS = 'Captive Quarters', TC = 'Torture Chamber';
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
  m.level = 12; m.morale = P.morale.forLevel[12]!; m.moraleLevel = 12; m.xp = 0;
  for (const k of Object.values(m.skills)) if (k) k.level = 12;
  return m;
}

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
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 8);
    s.base.buildings[YARD] = makeBuilding(YARD, 9);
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
    expect(limitLines(s)).toEqual(['Mercs 4 of 5 rooms', 'Thralls 3 of 5 cells', `Manpower 5.5 of 8 (mercs 4, thralls 3 x 0.5); the next Prestige rung (◆${rungAt(0)}) raises it to 8.4`]);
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
  it.skip('D-0857: seating a captive to break over the limit is listed with its warning (both UIs) and converts; nothing blocks it', () => {
    let s = on(game(), 'pens');
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 8);
    const y = makeBuilding(YARD, 9); y.nodes[WARD_NODE] = 1; y.jobs[0]!.slots = 1; s.base.buildings[YARD] = y;
    mercs(s, 5);                                  // 8 mercs: at the limit
    const w = s.roster.mercs[0]!;
    w.skills.Intimidation = { star: 4, level: 12, xp: 0 }; w.level = 12; w.morale = 1e9; w.moraleLevel = 12;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== w.id);
    y.jobs[0]!.workers = [w.id];
    const c = newMerc(s, { captive: true }); s.roster.pens.push(c);
    const seat = (x: Choice): boolean => x.cmd.t === 'ward' && x.cmd.unit === c.id && x.cmd.order === 'break';
    expect(manpowerFits(s, 'thrall')).toBe(false);
    const warn = `Over the manpower limit with this thrall (8.5 of 8; a thrall takes 0.5): everyone's Morale and Terror will support 3 levels fewer. Back within: the Prestige rung at ◆${rungAt(1)} raises the limit to 8.8, or dismiss a merc (its card), sell a thrall (Market) or send a thrall back to the pens (Pens).`;
    expect(manpowerWarn(s, 'thrall')).toBe(warn);
    expect(pensLines(s)).toContain(`Manpower: to break: ${warn}`);
    expect(has(s, seat)!.label).toContain(warn);
    s = step(s, has(s, seat)!.cmd).state;
    const ev: GameEvent[] = [];
    resolveWeek(s, [], ev);
    syncOver(s);
    expect(s.roster.thralls).toHaveLength(1);
    expect(manpowerUsed(s)).toBe(8.5);
    expect(s.roster.thralls[0]!.over).toBe(3);
  });
});

describe('D-0840: over the limit, Morale (Terror) supports ceil(points over x overLevels) levels fewer', () => {
  it('the arithmetic: halves, quarters, float edges, floor Lv 1', () => {
    expect(P.prestige.manpower.overLevels).toBe(6); // E-0356
    expect(levelsLostAt(6, 6)).toBe(0);
    expect(levelsLostAt(6 - 1e-12, 6)).toBe(0);
    expect(levelsLostAt(6 + 1e-12, 6)).toBe(0);   // float noise is not "over"
    expect(levelsLostAt(6.5, 6)).toBe(3);         // one thrall over: 0.5 x 6
    expect(levelsLostAt(6.75, 6)).toBe(5);        // a 0.75 share (D-0816's old thrall): ceil(4.5)
    expect(levelsLostAt(6.25, 6)).toBe(2);        // ceil(1.5)
    expect(levelsLostAt(9, 8 + 0.4 * 2)).toBe(2);  // 8.8 in floats: 0.1999999999999993 x 6 = 1.1999999999999957: still 2 (ceil)
    expect(levelsLostAt(8 + 0.4 * 3, 9.2)).toBe(0); // 9.200000000000001 against 9.2: not over
    expect(levelsLostAt(7, 6)).toBe(6);           // one merc over
    expect(levelsLostAt(8, 6)).toBe(12);
    expect(levelsLostAt(0.1 + 0.2 + 6.7, 7)).toBe(0); // 7.000000000000001 against 7
    expect(levelsLostAt(10.5, 9.5)).toBe(6);
    const s = game(); mercs(s, 6); syncOver(s);  // 9 of 8
    const m = s.roster.mercs[0]!;
    m.level = 2; m.morale = P.morale.forLevel[2]!; m.moraleLevel = 2;
    expect(supportLevel(m)).toBe(1);              // floor Lv 1
  });
  it.skip('the skill cap, the working level, the XP bar and the level-up click read the lowered level; the penalty ends when a rung is paid or a merc dismissed', () => {
    const s = on(game(), 'unknowns');
    mercs(s, 5);
    const m = strong(s.roster.mercs[0]!), k = Object.keys(m.skills)[0] as keyof typeof m.skills;
    const eff0 = effLevel(m, k);
    expect(trainedLevel(m, k)).toBe(12);
    const n = newMerc(s); s.roster.met.push(n);
    const over = step(s, { t: 'hire', unit: n.id }).state, u = over.roster.mercs.find(x => x.id === m.id)!;
    expect(levelsLost(over)).toBe(6);
    expect(u.over).toBe(6);
    expect(supportLevel(u)).toBe(6);
    expect(workingLevel(u)).toBe(6);
    expect(trainedLevel(u, k)).toBe(6);
    expect(effLevel(u, k)).toBeLessThan(eff0);
    expect(xpBar(u).frozen).toBe(true);
    expect(xpBar(u).why).toBe(`XP stops: Morale ${P.morale.forLevel[12]} supports Lv 6 (6 fewer: over the manpower limit), below Lv 12`);
    // the click: full XP and Lv 7's Morale, but over the limit Lv 7 needs Lv 13's Morale
    const v = structuredClone(u); // the penalty rides on the copy (over 6)
    v.level = 6; v.xp = xpToNext(v); v.morale = P.morale.forLevel[7]!;
    expect(canLevelUp(v)).toBe(false);
    expect(xpBar(v).needMorale).toBe(P.morale.forLevel[13]);
    v.morale = P.morale.forLevel[13]!;
    expect(canLevelUp(v)).toBe(true);
    // a rung paid: the limit rises to 9.2, the penalty ends at once
    const paid = structuredClone(over); paid.base.prestige.rungs = 3;
    const back = step(paid, choices(paid).find(c => c.cmd.t === 'open')!.cmd).state; // any listed command: the next step reads the new limit
    expect(back.roster.mercs.every(x => x.over === undefined)).toBe(true);
    // a merc dismissed: back to 8 of 8
    const d = on(structuredClone(over), 'merc'); d.screen = { name: 'merc', id: n.id, from: 'base' };
    const dc = choices(d).find(c => c.cmd.t === 'dismiss')!;
    const left = step(d, dc.cmd).state;
    expect(manpowerUsed(left)).toBe(8);
    expect(levelsLost(left)).toBe(0);
    expect(supportLevel(left.roster.mercs.find(x => x.id === m.id)!)).toBe(12);
  });
  it('a hire over the limit in the Plan phase lowers the shown quest odds\' power and the home work at once', () => {
    const s = on(game(), 'unknowns');
    mercs(s, 5);
    for (const m of s.roster.mercs) strong(m);
    const w = s.roster.mercs.at(-1)!; w.skills.Athletics = { star: 2, level: 12, xp: 0 }; // the Work Yard's Laborer
    const q = s.quest.board[0]!, squad = s.roster.mercs.slice(0, q.size).map(m => m.id);
    const before = estimateQuest(s, q, squad), wp0 = workerWp(s, w, 'Work Yard', 0);
    const n = newMerc(s); s.roster.met.push(n);
    const over = step(s, has(s, c => c.cmd.t === 'hire' && c.cmd.unit === n.id)!.cmd).state;
    expect(over.phase).toBe('plan');
    const after = estimateQuest(over, over.quest.board[0]!, squad);
    expect(after.fights[0]!.power).toBeLessThan(before.fights[0]!.power);
    expect(after.win).toBeLessThanOrEqual(before.win);
    // the work: the same merc at a Job works less (Lv 6 work against Lv 12)
    expect(wp0).toBeGreaterThan(0);
    expect(workerWp(over, over.roster.mercs.find(x => x.id === w.id)!, 'Work Yard', 0)).toBeLessThan(wp0);
  });
  it.skip('a thrall\'s Terror supports fewer levels too; a captive in the pens is untouched', () => {
    const s = game();
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 8);
    s.base.buildings[YARD] = makeBuilding(YARD, 9);
    mercs(s, 5);
    const [t] = thralls(s, 1);                    // 8.5 of 8: 3 levels
    strong(t!);
    const c = newMerc(s, { captive: true }); s.roster.pens.push(c);
    syncOver(s);
    expect(t!.over).toBe(3);
    expect(supportLevel(t!)).toBe(9);
    expect(xpBar(t!).why).toMatch(/^XP stops: Terror .* supports Lv 9 \(3 fewer: over the manpower limit\), below Lv 12$/);
    expect(c.over).toBeUndefined();
  });
  it.skip('shown: the top bar (both UIs), the Morale list row (both UIs), End week\'s warning', () => {
    const s = on(game(), 'weekplan');
    mercs(s, 6); syncOver(s);                     // 9 of 8
    const v = manpowerView(s);
    expect(v.cost).toBe('everyone −6 levels');
    expect(v.text).toBe('Manpower 9 / 8: everyone −6 levels');
    expect(header(s)).toContain('👥 9 / 8 manpower: everyone −6 levels (OVER the limit; mercs 9, thralls 0 x 0.5)');
    const m = s.roster.mercs[0]!, ms = moraleSources(s, m);
    expect(overLine(s)).toBe('Over the manpower limit by 1: supports 6 levels fewer');
    expect(ms.over).toBe('Over the manpower limit by 1: supports 6 levels fewer');
    expect(ms.lost).toBe(6);
    expect(ms.support).toBe(supportLevel(m));
    const w = overWarning(s);
    expect(w).toBe(`Over the manpower limit (9 of 8): everyone's Morale supports 6 levels fewer while it lasts. Back within: the Prestige rung at ◆${rungAt(2)} raises the limit to 9.2, or dismiss a merc (its card).`);
    expect(weekPlan(s).warnings.find(x => x.kind === 'manpower')).toMatchObject({ text: w, n: 1, of: 6 });
    // the text UI: the merc's card carries the same row and the lowered "supports Lv"; the week plan the same warning
    const card = renderScreen({ ...s, screen: { name: 'merc', id: m.id, from: 'base' } }, []);
    expect(card).toContain('👥 Over the manpower limit by 1: supports 6 levels fewer (-6 Lv)');
    expect(card).toContain(`supports Lv ${supportLevel(m)}`);
    expect(renderScreen(s, choices(s))).toContain(w);
    // within the limit: none of it
    const ok = game(); mercs(ok, 3); syncOver(ok);
    expect(manpowerView(ok).cost).toBe('');
    expect(overWarning(ok)).toBe('');
    expect(moraleSources(ok, ok.roster.mercs[0]!).over).toBe('');
  });
});

describe('D-0809 point 3: past the top tier the rooms and cells go on, at the steep price', () => {
  for (const name of ['Dormitory', QUARTERS] as const) {
    it(`${name}: no max; the copy past the cap costs the rising price x ${P.base.extraRoomGrowth}, the next x ${P.base.extraRoomGrowth ** 2}; it can be bought`, () => {
      const n = treeOf(name).find(x => x.kind === 'room')!, L = n.copyTiers!.length, step2 = 0; // one price a tier: no rise a copy
      expect(n.max).toBeNull();
      const rise = (k: number): number => 1 + step2 * k;
      const w = (k: number): number => nodeCost(name, n, k).wp;
      expect(w(L) / rise(L)).toBeCloseTo((w(L - 1) / rise(L - 1)) * P.base.extraRoomGrowth); // the first past the cap
      expect(w(L + 1) / rise(L + 1)).toBeCloseTo((w(L - 1) / rise(L - 1)) * P.base.extraRoomGrowth ** 2);
      // a top-tier building with every room of the ladder: the next is on sale (no "maxed"), and the screens say how much dearer
      const s = game();
      s.base.buildings.Library = makeBuilding('Library', 7);
      s.base.prestige.held = 1000; s.gold = 1e7;
      for (const g of ['wood', 'planks', 'stone', 'iron', 'clay']) s.stock[g] = 1e5;
      const b = s.base.buildings[name] ?? (s.base.buildings[name] = makeBuilding(name, 8));
      Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1, room: L }); b.tier = 4;
      const caps = name === 'Dormitory' ? P.base.dormRooms : P.base.cells;
      while (b.rooms.length < caps[4]!) b.rooms.push({ variant: 0, occupant: null });
      const st = nodeState(s, b, n);
      expect(st.blocked).toBeNull();
      expect(pastCapText(s, name)).toMatch(new RegExp(`past the top tier's ${caps[4]} .* this one x${P.base.extraRoomGrowth} the usual price`));
      const ev: GameEvent[] = [];
      applyBaseCommand(s, { t: 'buy', building: name, node: 'room' }, ev);
      expect(ev.filter(e => e.t === 'error')).toEqual([]);
      expect(b.rooms.length).toBe(caps[4]! + 1);
    });
  }
});

describe('D-0812 point 3, D-0816: one Thrall master handles 4 thralls', () => {
  it('the handled share at 0, 1 and 2 masters against 3, 5 and 12 thralls', () => {
    expect(P.captives.thrallsPerMaster).toBe(4);
    const want: Record<string, number[]> = { 3: [0, 1, 1], 5: [0, 0.8, 1], 12: [0, 1 / 3, 2 / 3] };
    for (const [t, row] of Object.entries(want)) row.forEach((v, masters) => expect(handledShare(masters, Number(t))).toBeCloseTo(v));
    expect(handledShare(0, 0)).toBe(1);
  });
  it('a thrall cannot be a Thrall master (canWork, the assign command)', () => {
    const s = game();
    s.base.buildings[TC] = makeBuilding(TC, 8);
    const [t] = thralls(s, 1);
    expect(canWork(t!, JOBS[TC]![0]!)).toBe(false);
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'assign', unit: t!.id, building: TC, job: 0 }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    expect(s.base.buildings[TC]!.jobs[0]!.workers).toEqual([]);
  });
  it('D-0845: the Recruiter, the Trader, the Broker, the Steward and both Trainers take mercs only; a thrall cannot, a merc can', () => {
    const named: [string, string][] = [['Inn', 'Recruiter'], ['Market', 'Trader'], ['Contracts Office', 'Broker'], ['Guild Hall', 'Steward'], ['Training Ground', 'Trainer'], ['Training Pit', 'Trainer']];
    const s = game();
    const [t] = thralls(s, 1), m = s.roster.mercs[0]!;
    for (const [b, name] of named) {
      const j = JOBS[b]!.find(x => x.name === name)!;
      expect(j.who, `${b}/${name}`).toBe('merc');
      if (j.skill) { t!.skills[j.skill] = { star: 3, level: 5, xp: 0 }; m.skills[j.skill] = { star: 3, level: 5, xp: 0 }; }
      expect(canWork(t!, j), `${b}/${name}`).toBe(false);
      expect(canWork(m, j), `${b}/${name}`).toBe(true);
    }
    // the rest stay as they were: the Pit's Trainee thralls only, a plain worker Job open to both
    expect(JOBS['Training Pit']!.find(x => x.name === 'Trainee')!.who).toBe('thrall');
    expect(JOBS['Work Yard']![0]!.who).toBe('any');
  });
  it('the masters at work cut every thrall\'s Discipline in proportion; the screens and End week say it', () => {
    const play = (per: number): { d: number; s: GameState } => {
      const before = P.captives.thrallsPerMaster;
      try {
        P.captives.thrallsPerMaster = per;
        const s = game();
        s.base.buildings[TC] = makeBuilding(TC, 8);
        const m = s.roster.mercs[0]!;
        m.skills.Intimidation = { star: 3, level: 4, xp: 0 };
        s.base.buildings[TC]!.jobs[0]!.workers = [m.id];
        const ts = thralls(s, 12), ev: GameEvent[] = [];
        runHomeWork(s, [], ev);
        expect(s.base.masters).toBe(1);
        consumeNeeds(s, ev);
        return { d: ts[0]!.needs.Discipline ?? 0, s };
      } finally { P.captives.thrallsPerMaster = before; }
    };
    const full = play(100), cut = play(4);
    expect(full.d).toBeGreaterThan(0);
    expect(cut.d).toBeCloseTo(Math.round(full.d / 3 * 100) / 100, 2);
    const s = on(cut.s, 'weekplan');
    expect(handling(s).text).toBe('1 Thrall master handles 4 of 12 thralls: Discipline at 33%');
    expect(choices(s).some(c => /8 thralls unhandled: 1 Thrall master handles 4 of 12 thralls: Discipline at 33%\. Put 2 more mercs on the Torture Chamber/.test(c.label))).toBe(true);
    // a master away on the quest does not count
    s.quest.plan.squad = [s.roster.mercs[0]!.id];
    expect(handling(s).masters).toBe(0);
  });
});
