// E-0463: every Embassy tile (one a faction it lobbies, keyed by the faction's favour) and its empty plot has its picture on disk.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FACTIONS, favourKey, newGame, tileView } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { tileImg } from '../src/web/look';

describe('E-0463: the Embassy tile pictures', () => {
  it('each faction\'s favour key and empty map to a file that exists', () => {
    for (const k of [...FACTIONS.map(f => favourKey(f)), 'empty']) {
      const p = tileImg('Embassy', k);
      expect(p, k).toBeTruthy();
      expect(existsSync(join(__dirname, '..', 'public', p!)), p!).toBe(true);
    }
  });
  it('the Embassy\'s goods are those favour keys', () => {
    const st = newGame({ seed: 1 });
    st.base.buildings.Embassy = makeBuilding('Embassy');
    const g = tileView(st, 'Embassy')!.picks.map(p => p.key);
    expect(g.length).toBeGreaterThan(0);
    for (const x of g) expect(tileImg('Embassy', x), x).toBeTruthy();
  });
});
