// The quest's checks as ruled (D-1103 points 153-158, 206-217, 220-221; balance.md R101). A check node is a curio of the quest's
// LOCATION (data/locations.ts): the reward check's prize kind picks a curio that holds it, a hazard's kind a curio that holds it, and the
// check lean picks the skill from that curio's own skills (point 217). The old placeholder tables (library, heal, shrine) are gone (point 215).

import type { Drop } from '../types';
import type { HazardKind, PrizeHold } from './locations';

export type { HazardKind, PrizeHold } from './locations';

/** A loot piece's prize kind (point 215: gold, a loot box, a recruit, captive or Material ticket, goods, a valuable item). */
export function prizeKind(d: Drop): PrizeHold {
  switch (d.kind) {
    case 'box': return 'lootbox';
    case 'goods': return 'goods';
    case 'ticket': return d.ticket.kind === 'captive' ? 'captive' : d.ticket.kind === 'material' ? 'material' : 'recruit';
    case 'item': return 'item';
  }
}

/** A hazard's family (E-0398 page section 2): a boon (Healing, Strengthen: its fight gets h more budget, a pass gives it back), a bane
 *  (Injure, Weaken: a fail costs h of a normal fight) or a special off the budget (Gate, Wound; point 212). */
export const HAZARD_FAMILY: Record<HazardKind, 'boon' | 'bane' | 'special'> = { healing: 'boon', strengthen: 'boon', injure: 'bane', weaken: 'bane', gate: 'special', wound: 'special' };
/** The hazard kinds in words, both UIs and the AI's lines. */
export const HAZARD_WORD: Record<HazardKind, string> = { healing: 'Healing', injure: 'Injure', strengthen: 'Strengthen', weaken: 'Weaken', gate: 'Gate', wound: 'Wound' };
