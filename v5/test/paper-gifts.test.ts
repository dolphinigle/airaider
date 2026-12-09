// D-1103 point 1324 (the designer: "week paper should have column about faction upcoming gifts, once mebassy is unlocked"): the paper's
// Faction gifts column lists each running lane's next reward, soonest first, with the Embassy's own weeks count; none before the Embassy.
import { describe, expect, it } from 'vitest';
import type { GameState } from '../src/engine/types';
import { newGame, paperLines, paperView } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { EMBASSY, embassyView, factionWeek, favourKey } from '../src/engine/factions';

function withEmbassy(): GameState {
  const s = newGame({ seed: 5 });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.factions = { lanes: {}, blueprints: [] };
  return s;
}

describe("the week paper's Faction gifts column", () => {
  it('is absent before the Embassy is built', () => {
    const s = newGame({ seed: 5 });
    expect(paperView(s).gifts).toBeNull();
    expect(paperLines(s).join('\n')).not.toContain('FACTION GIFTS');
  });

  it("lists each running lane soonest first, its weeks the Embassy's own", () => {
    const s = withEmbassy();
    s.stock[favourKey('jarldom')] = 100; s.stock[favourKey('woods')] = 25;
    factionWeek(s, []); // the lanes start
    const g = paperView(s).gifts!;
    expect(g.map(x => `${x.faction}:${x.lane}`).sort()).toEqual(['jarldom:gift', 'jarldom:unit', 'woods:unit']);
    for (let i = 1; i < g.length; i++) expect(g[i]!.weeks).toBeGreaterThanOrEqual(g[i - 1]!.weeks);
    const row = embassyView(s, []).rows.find(r => r.def.id === 'jarldom')!, gift = g.find(x => x.faction === 'jarldom' && x.lane === 'gift')!;
    expect(row.gift.text).toBe(`In ~${gift.weeks} wk`);
    expect(paperLines(s).join('\n')).toContain('FACTION GIFTS (under way)');
  });

  it('says none are under way when no faction stands at a gift step', () => {
    const s = withEmbassy();
    expect(paperView(s).gifts).toEqual([]);
    expect(paperLines(s).join('\n')).toContain('None under way: raise favour at the Embassy.');
  });
});
