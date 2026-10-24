// Engine helpers the GUI reads (GUI polish): the Forge preview and the ended quest fight kept for the after screen.
import { describe, expect, it } from 'vitest';
import { choices, forgePreview, newGame, step } from '../src/engine/index';
import { P } from '../src/engine/params';
import { kitModPool } from '../src/engine/base';
import type { Command, GameState } from '../src/engine/types';

const doCmd = (s: GameState, cmd: Command): GameState => {
  const r = step(s, cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};

describe('forgePreview (one place for the anvil rule)', () => {
  it('level capped by the Forge, price, D-0141 odds, and only fitting mods; the forged kit keeps to it', () => {
    let s = newGame({ seed: 7, mode: 'campaign' });
    const k = s.campaign!, u = k.roster[0]!;
    k.phase = 'shop'; k.gold = 2000;
    k.materials = [{ id: 900, name: 'Test Iron', level: 9, star: 2, traits: ['Fiery', 'Sharp'] }];
    const fp = forgePreview(s, 900, u.id)!;
    expect(fp.capped).toBe(true);
    expect(fp.level).toBe(P.base.gearMax);
    expect(fp.modOdds).toEqual(P.base.modCount[2]);
    expect(fp.pool).toEqual(kitModPool(u));
    expect(fp.favoured.every(m => ['Fiery', 'Sharp'].includes(m.trait) && fp.pool.includes(m))).toBe(true);
    expect(forgePreview(s, 901, u.id)).toBeNull();
    const c = choices(s).find(x => x.cmd.t === 'forge' && x.cmd.material === 900 && x.cmd.merc === u.id);
    if (!c) s = doCmd(s, { t: 'open', place: 'Forge' });
    const c2 = choices(s).find(x => x.cmd.t === 'forge' && x.cmd.material === 900 && x.cmd.merc === u.id)!;
    expect(c2.label).toContain(`${fp.price} gold`);
    const gold = s.campaign!.gold;
    s = doCmd(s, c2.cmd);
    const kit = s.campaign!.roster.find(x => x.id === u.id)!.kit!;
    expect(kit.level).toBe(fp.level);
    expect(gold - s.campaign!.gold).toBe(fp.price);
    expect(kit.mods.every(m => fp.pool.some(p => p.id === m.id))).toBe(true);
  });
});

describe('Campaign.endedFight (the finished quest fight stays viewable)', () => {
  it('keeps the fight as it ended when the campaign closes it', () => {
    let s = newGame({ seed: 7, mode: 'campaign' });
    s = doCmd(s, choices(s).find(c => c.cmd.t === 'plan')!.cmd);
    for (let i = 0; i < 6 && s.campaign!.phase === 'prep'; i++) {
      const cs = choices(s);
      s = doCmd(s, (cs.find(c => c.cmd.t === 'depart') ?? cs.find(c => c.cmd.t === 'squadFill')!).cmd);
    }
    let guard = 0;
    while (!s.fight && guard++ < 10) s = doCmd(s, choices(s).find(c => c.cmd.t === 'node')!.cmd);
    expect(s.fight).toBeTruthy();
    let ended: GameState | null = null;
    while (s.fight && guard++ < 3000) {
      const cs = choices(s);
      const r = step(s, (cs.find(c => c.cmd.t === 'ability') ?? cs.find(c => c.cmd.t === 'begin') ?? cs[0]!).cmd);
      if (r.events.some(e => e.t === 'fightEnd')) ended = r.state;
      s = r.state;
    }
    expect(ended).toBeTruthy();
    const kept = ended!.campaign!.endedFight!;
    expect(ended!.fight).toBeNull();
    expect(kept.result).toBeTruthy();
    expect(Object.values(kept.units).some(u => u.side === 'merc')).toBe(true);
    expect(JSON.parse(JSON.stringify(ended))).toEqual(ended); // still plain JSON (the save)
  });
});
