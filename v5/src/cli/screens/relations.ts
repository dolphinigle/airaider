// Text view of D-1123's relationships (engine/relations): a unit card's Relations block, the GUI panel's chips as text. The engine words
// every chip (the blurb, the opinion, the chemistry and its reason, the last interaction); this file only lays them out.

import type { GameState } from '../../engine/types';
import { relationsView } from '../../engine/index';

const sg = (n: number): string => (n > 0 ? `+${n}` : `${n}`);

/** A unit's Relations (the card's row of chips): one line a tie, family or felt opinion, then the count of distant colleagues. */
export function relationLines(s: GameState, id: string): string[] {
  const v = relationsView(s, id);
  if (!v.rows.length && !v.distant) return [`  Relations (${v.orientation}): none yet`];
  return [
    `  Relations (${v.orientation}):`,
    // D-1103 point 1331: family first, each row marked [family]
    ...[...v.rows.filter(r => r.family), ...v.rows.filter(r => !r.family)].map(r => `    ${r.family ? '[family] ' : ''}${r.blurb}${r.opinion != null ? ` · opinion ${sg(r.opinion)}` : ''}${r.chem != null ? ` · chemistry ${sg(r.chem)}${r.why ? ` (${r.why})` : ''}` : ''}${r.last ? ` · last: ${r.last}` : ''}`),
    ...(v.distant ? [`    ${v.distant} distant colleague${v.distant === 1 ? '' : 's'} (no tie, opinion near 0)`] : []),
  ];
}
