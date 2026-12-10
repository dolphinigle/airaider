// D-1103 point 1124: thralls go on combat quests, at the thrall penalty (P.fight.thrallDamage, -10% damage since point 1368).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { fightMerc } from '../src/engine/fight';
import { newMerc } from '../src/engine/roster';
import { clone } from '../src/engine/util';

describe('point 1124: thralls on quests', () => {
  it('a thrall is offered on the board and joins the squad; its damage is x P.fight.thrallDamage of the same unit as a merc', () => {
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
    expect(P.fight.thrallDamage).toBe(0.9);
    expect(fightMerc(s, th, 100).dps).toBeCloseTo(fightMerc(s, asMerc, 100).dps * P.fight.thrallDamage, 6);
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
