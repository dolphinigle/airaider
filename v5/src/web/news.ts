// The sound the week's report opens with, when someone joined or was lost while the week ran (D-1103 point 1980): one, the gravest first.
// Read from the chronicle's entries of the reported week; the report's popups come first (screens/Report.tsx).
import type { GameState } from '../engine/types';

export function newsSound(s: GameState): 'farewell' | 'win-over' | 'thrall' | null {
  const es = (s.chronicle ?? []).filter(e => e.week === s.report?.week), ref = (e: (typeof es)[number]): string | undefined => e.about?.ref;
  if (es.some(e => e.kind === 'escaped' || (e.kind === 'left' && (ref(e) === 'hunger' || ref(e) === 'thirst')))) return 'farewell'; // nobody sent them away
  if (es.some(e => e.kind === 'joined' && ref(e) === 'pens')) return 'win-over';
  return es.some(e => e.kind === 'enthralled') ? 'thrall' : null;
}
