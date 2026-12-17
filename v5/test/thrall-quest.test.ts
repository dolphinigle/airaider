// D-1103 point 1124: thralls go on combat quests (and a hurt one heals in an Infirmary bed, 2026-12-17), with no damage penalty since point 1374 (was -25%, then -10%).
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { fightMerc } from '../src/engine/fight';
import { newMerc } from '../src/engine/roster';
import { clone } from '../src/engine/util';
import { BEDS_NODE, makeBuilding } from '../src/engine/base';
import { injuryFee } from '../src/engine/roster/injury';
import { runHomeWork } from '../src/engine/base/week';
import type { GameEvent, GameState } from '../src/engine/types';

describe('point 1124: thralls on quests', () => {
  it('a thrall is offered on the board and joins the squad; it deals the same damage as the same unit as a merc (point 1374)', () => {
    let s = newGame({ seed: 7 });
    const th = newMerc(s, { thrall: true });
    s.roster.thralls.push(th);
    s.phase = 'plan'; s.screen = { name: 'board' };
    const pick = choices(s).find(c => c.cmd.t === 'selectQuest');
    if (pick) s = step(s, pick.cmd).state;
    const add = choices(s).find(c => c.cmd.t === 'squad' && c.cmd.op === 'add' && c.cmd.unit === th.id);
    expect(add).toBeTruthy();
    expect(add!.id).toMatch(/^at\d+$/);
    s = step(s, add!.cmd).state;
    expect(s.quest.plan.squad).toContain(th.id);
    const asMerc = clone(th); (asMerc as { thrall?: boolean }).thrall = false;
    expect(fightMerc(s, th, 100).dps).toBeCloseTo(fightMerc(s, asMerc, 100).dps, 6);
  });
  it('D-1103 point 1373: a thrall in the squad gains the quest\'s XP, as a merc does', () => {
    let s = newGame({ seed: 7 });
    const th = newMerc(s, { thrall: true });
    s.roster.thralls.push(th);
    s.phase = 'plan'; s.screen = { name: 'board' };
    const pick = choices(s).find(c => c.cmd.t === 'selectQuest');
    if (pick) s = step(s, pick.cmd).state;
    s = step(s, choices(s).find(c => c.cmd.t === 'squad' && c.cmd.op === 'add' && c.cmd.unit === th.id)!.cmd).state;
    const w = s.week;
    for (let i = 0; i < 80 && s.week === w; i++) { const c = choices(s).find(x => /endWeek|confirmPlan|^go$|continue/.test(x.cmd.t)); if (!c) break; s = step(s, c.cmd).state; }
    expect(s.week).toBe(w + 1);
    expect(s.report?.xp?.[th.id]?.did).toBe('quest');
    expect(s.report!.xp![th.id]!.got).toBeGreaterThan(0);
  });
});

describe('the designer 2026-12-17 ("is infirmary bugged for thralls?"): a thrall Patient heals', () => {
  it('an injured thrall in an Infirmary bed heals its injury for the fee and leaves the bed, as a merc does', () => {
    let s = newGame({ seed: 3 });
    s.base.buildings.Library = makeBuilding('Library');
    s.gold = 5000; for (const g of ['wood', 'planks', 'stone', 'hides', 'clay', 'bricks', 'iron', 'furniture']) s.stock[g] = 500;
    s.base.buildings.Infirmary = makeBuilding('Infirmary');
    const on = (x: GameState): GameState => ({ ...x, screen: { name: 'building', id: 'Infirmary', from: 'base' } });
    s = step(on(s), choices(on(s)).find(c => c.cmd.t === 'buy' && c.cmd.node === BEDS_NODE)!.cmd).state;
    const th = newMerc(s, { thrall: true });
    th.injuries = [{ kind: 'chest' as const, star: 1, name: 'Fever', attr: 'CON' as const, week: 1 }];
    s.roster.thralls.push(th);
    s = step(on(s), choices(on(s)).find(c => c.cmd.t === 'assign' && c.cmd.unit === th.id && c.cmd.building === 'Infirmary')!.cmd).state;
    const k = s.base.buildings.Infirmary!.jobs.findIndex(j => j.workers.includes(th.id));
    expect(k).toBeGreaterThanOrEqual(0);
    const g0 = s.gold, ev: GameEvent[] = [];
    runHomeWork(s, [], ev);
    const after = s.roster.thralls.find(m => m.id === th.id)!;
    expect(after.injuries).toHaveLength(0);
    expect(s.gold).toBe(g0 - injuryFee(1));
    expect(ev.some(e => e.t === 'injury' && e.unit === th.id && e.healed)).toBe(true);
    expect(s.base.buildings.Infirmary!.jobs[k]!.workers).not.toContain(th.id);
  });
});
