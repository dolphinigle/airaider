// D-0813, D-0815, D-0816: three limits (mercs by the Dormitory's rooms, thralls by the Captive Quarters' cells, and the overall manpower
// limit: mercs + 0.75 a thrall within 6 + 0.5 a Prestige rung paid); D-0809 point 3: rooms and cells past the top tier's cap at a steep
// price, no hard cap; D-0812 point 3, D-0814, D-0816: one Thrall master (a merc at work) handles 4 thralls, fewer cut Discipline in proportion.
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { JOBS } from '../src/engine/data';
import {
  applyBaseCommand, canWork, claimRungs, consumeNeeds, handledShare, handling, houseUnit, joinBlock, limitLines, makeBuilding, manpowerFits, manpowerLimit, manpowerUsed,
  manpowerView, nextRung, nodeCost, nodeState, pastCapText, rungAt, runHomeWork, treeOf,
} from '../src/engine/base';
import { YARD, newMerc, upgradeBlock } from '../src/engine/roster';
import { header } from '../src/cli/screen';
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

describe('D-0815: the overall manpower limit follows the Prestige ladder', () => {
  it('6 at no rung, +0.5 a rung paid; the ladder says it and a rung paid reports the new limit', () => {
    const s = game();
    expect(manpowerLimit(s)).toBe(6);
    s.base.prestige.rungs = 4;
    expect(manpowerLimit(s)).toBe(8);
    const g = nextRung(s);
    expect(g).toMatchObject({ manpower: P.prestige.manpower.perRung, limit: 8.5 });
    s.base.prestige.held = rungAt(4);
    const ev: GameEvent[] = [], lines = claimRungs(s, ev);
    expect(lines[0]).toMatch(/The manpower limit rises to 8\.5\./);
    expect(manpowerLimit(s)).toBe(8.5);
    s.base.prestige.held = 0; // held falls: the rungs stay paid, the limit never falls
    expect(manpowerLimit(s)).toBe(8.5);
  });
  it('a thrall counts 0.75, a captive in the pens counts nothing; the top bar figures in both UIs', () => {
    const s = game();
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 8);
    s.base.buildings[YARD] = makeBuilding(YARD, 9);
    mercs(s, 1);                                  // 3 starters + 1
    thralls(s, 2);
    s.roster.pens.push(newMerc(s, { captive: true }), newMerc(s, { captive: true }));
    expect(P.base.thrallHousing).toBe(0.75);
    expect(manpowerUsed(s)).toBe(5.5);
    const v = manpowerView(s);
    expect(v.text).toBe('Manpower 5.5 / 6');
    expect(v.breakdown).toBe('mercs 4, thralls 2 x 0.75');
    expect(header(s)).toContain('Manpower 5.5 / 6 (mercs 4, thralls 2 x 0.75)');
    expect(header(s)).toContain('+0.5 manpower limit (to 6.5)');
    expect(limitLines(s)).toEqual(['Mercs 4 of 5 rooms', 'Thralls 2 of 2 cells', 'Manpower 5.5 of 6 (mercs 4, thralls 2 x 0.75); the next Prestige rung (◆33) raises it to 6.5']);
  });
});

describe('D-0813: the limit blocks a hire and an upgrade to a thrall, never a room', () => {
  it('a hire at the limit is not listed, says why and names the rung that raises it; the command is refused; after the rungs it goes through', () => {
    const s = on(game(), 'unknowns');
    mercs(s, 3);                                  // 6 mercs: the limit, one free room
    const m = newMerc(s); s.roster.met.push(m);
    const hire = (c: Choice): boolean => c.cmd.t === 'hire' && c.cmd.unit === m.id;
    expect(has(s, hire)).toBeUndefined();
    expect(joinBlock(s, 'merc')).toBe(`Manpower full (6 of 6; a merc takes 1): the Prestige rung at ◆${rungAt(1)} raises the limit to 7; or dismiss a merc (its card).`);
    const r = step(s, { t: 'hire', unit: m.id });
    expect(r.events.some(e => e.t === 'error')).toBe(true); // step() refuses a command not listed
    expect(r.state.roster.mercs).toHaveLength(6);
    // a room is still bought: the Dormitory sells rooms whatever the limit
    expect(nodeState(s, s.base.buildings.Dormitory!, treeOf('Dormitory').find(n => n.kind === 'room')!).blocked ?? '').not.toMatch(/[Mm]anpower/);
    s.base.prestige.rungs = 2;                    // limit 7
    expect(joinBlock(s, 'merc')).toBe('');
    const c = has(s, hire)!;
    expect(c.id).toBe(`hire${idNum(m.id)}`);
    expect(step(s, c.cmd).state.roster.mercs).toHaveLength(7);
  });
  it('an upgrade to a thrall over the limit is not listed and says why; allowed after a rung', () => {
    const s = on(game(), 'pens');
    s.base.buildings[QUARTERS] = makeBuilding(QUARTERS, 8);
    s.base.buildings[YARD] = makeBuilding(YARD, 9);
    mercs(s, 2);                                  // 5 mercs
    thralls(s, 1);                                // 5.75; one cell free
    const c = newMerc(s, { captive: true }); s.roster.pens.push(c);
    const up = (x: Choice): boolean => x.cmd.t === 'enthrall' && x.cmd.unit === c.id;
    expect(manpowerFits(s, 'thrall')).toBe(false); // 5.75 + 0.75 > 6
    expect(has(s, up)).toBeUndefined();
    expect(upgradeBlock(s)).toMatch(/^Upgrade to a thrall: Manpower full \(5\.75 of 6; a thrall takes 0\.75\): the next Prestige rung \(◆33\) raises the limit to 6\.5; or sell a thrall \(Market\)\.$/);
    expect(step(s, { t: 'enthrall', unit: c.id }).events.some(e => e.t === 'error')).toBe(true);
    s.base.prestige.rungs = 1;                    // 6.5
    const ok = has(s, up)!;
    const after = step(s, ok.cmd).state;
    expect(after.roster.thralls).toHaveLength(2);
    expect(manpowerUsed(after)).toBe(6.5);
  });
});

describe('D-0809 point 3: past the top tier the rooms and cells go on, at the steep price', () => {
  for (const name of ['Dormitory', QUARTERS] as const) {
    it(`${name}: no max; the copy past the cap costs the rising price x ${P.base.extraRoomGrowth}, the next x ${P.base.extraRoomGrowth ** 2}; it can be bought`, () => {
      const n = treeOf(name).find(x => x.kind === 'room')!, L = n.copyTiers!.length, step2 = P.base.roomCopyStep;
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
