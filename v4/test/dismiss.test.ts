// Dismiss a merc (designer 2026-10-25): between quests, from the merc screen, never the last living merc.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine/index';
import type { Command, GameState } from '../src/engine/types';
import { beds, livingCount } from '../src/engine/base';

const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};
const fireFor = (s: GameState, id: string) => choices(s).find(c => c.cmd.t === 'dismissMerc' && c.cmd.merc === id);

describe('dismiss a merc', () => {
  it('removes the merc and its kit for good, frees the bed, logs it, no refund', () => {
    let s = newGame({ seed: 4, mode: 'campaign' });
    const k0 = s.campaign!, u = k0.roster[0]!, gold = k0.gold, n = livingCount(k0);
    s = doCmd(s, { t: 'open', place: `merc:${u.id}` });
    const c = fireFor(s, u.id)!;
    expect(c.label).toMatch(/Dismiss .* for good/);
    const r = step(s, c.cmd);
    const k = r.state.campaign!;
    expect(k.roster.some(x => x.id === u.id)).toBe(false);
    expect(livingCount(k)).toBe(n - 1);
    expect(k.gold).toBe(gold);
    expect(k.open).toBeNull();
    expect(r.events.some(e => e.t === 'info' && e.text.includes(`${u.name} leaves the company`))).toBe(true);
    expect(livingCount(k)).toBeLessThan(beds(k));
  });

  it('is offered in the shop phase too, refunds a booked Tavern week, and stays in the Barracks', () => {
    let s = newGame({ seed: 5, mode: 'campaign' });
    const u = s.campaign!.roster[1]!;
    u.stress = 40; s.campaign!.gold = 500;
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'setAction' && c.cmd.merc === u.id && c.cmd.action === 'tavern')!.cmd);
    const paid = s.campaign!.gold;
    s = doCmd(s, { t: 'open', place: `merc:${u.id}` });
    s = doCmd(s, fireFor(s, u.id)!.cmd);
    expect(s.campaign!.gold).toBeGreaterThan(paid);
    expect(s.campaign!.actions![u.id]).toBeUndefined();
    s.campaign!.phase = 'shop';
    const v = s.campaign!.roster[0]!;
    s = doCmd(s, { t: 'open', place: `merc:${v.id}` });
    s = doCmd(s, fireFor(s, v.id)!.cmd);
    expect(s.campaign!.open).toBe('Barracks');
  });

  it('is not offered during a quest or for a planned goer', () => {
    let s = newGame({ seed: 6, mode: 'campaign' });
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'plan')!.cmd);
    s = doCmd(s, { t: 'squadFill' });
    const goer = s.campaign!.plan!.squad[0]!;
    expect(choices(s).some(c => c.cmd.t === 'dismissMerc')).toBe(false);
    expect(step(s, { t: 'dismissMerc', merc: goer }).events[0]!.t).toBe('error');
    s = doCmd(s, { t: 'depart' });
    expect(s.campaign!.phase).toBe('quest');
    expect(choices(s).some(c => c.cmd.t === 'dismissMerc')).toBe(false);
    expect(step(s, { t: 'dismissMerc', merc: goer }).events[0]!.t).toBe('error');
  });

  it('is not offered for the last living merc', () => {
    let s = newGame({ seed: 7, mode: 'campaign' });
    const k = s.campaign!, last = k.roster[0]!;
    for (const x of k.roster.slice(1)) x.dead = true;
    s = doCmd(s, { t: 'open', place: `merc:${last.id}` });
    expect(fireFor(s, last.id)).toBeUndefined();
    expect(step(s, { t: 'dismissMerc', merc: last.id }).events[0]!.t).toBe('error');
  });
});
