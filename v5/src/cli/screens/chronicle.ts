// Text views of D-1121's memories and chronicle (engine/chronicle): a unit's Memories block on its card, and the Chronicle screen
// (the whole list by season, Rare and up, then the memorial of everyone gone). The engine words every row; this file only lays them out.

import type { GameState } from '../../engine/types';
import { P, companyName, RARITY, chronicleView, memoryRows, starText, type MemoryRow } from '../../engine/index';
import type { Render } from './common';

const rowLine = (r: MemoryRow, when = true): string => `${when ? `${r.when.padEnd(7)} ` : ''}${r.text} (${r.word})`;

/** A merc's or thrall's Memories (the card's tab): its entries newest first (D-1103 point 941), Common ones folded by season. */
export function memoryLines(s: GameState, id: string): string[] {
  const rows = memoryRows(s, id);
  if (!rows.length) return ['  Memories: none yet'];
  const folded = rows.reduce((a, r) => a + r.n, 0);
  return [`  Memories (${folded}${folded > rows.length ? `; the Common ones folded by season` : ''}):`, ...rows.map(r => `    ${rowLine(r)}`)];
}

export const CHRONICLE_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  chronicle: s => {
    const v = chronicleView(s);
    return [
      `Chronicle: the story of ${companyName(s)}, ${RARITY[P.memories.chronicleFrom]} and up (${v.shown} of ${v.total} entries; a unit's card holds all of its own)`,
      ...(v.seasons.length ? v.seasons.flatMap(x => [`  ${x.when}`, ...x.rows.map(r => `    ${rowLine(r, false)}`)]) : ['  Nothing worth the chronicle yet.']),
      '',
      `Memorial (${v.memorial.length}):`,
      ...(v.memorial.length ? v.memorial.map(c => `  ${c.name} ${starText(c.star)}, ${c.race} ${c.was}: ${c.how}, ${c.when} (week ${c.week}; ${c.weeks} week${c.weeks === 1 ? '' : 's'} with the company)`) : ['  Nobody has gone.']),
    ];
  },
};
