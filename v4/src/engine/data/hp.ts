// Merc max HP and the standard merc HP foes are sized from (D-0213).
import { P } from '../params';

/** D-0213: (30 + 3 × (level − 1)) × (1 + 10% per CON point from 10), before the merc's own increased / reduced max HP. Unrounded. */
export const mercHpRaw = (level: number, con = 10): number =>
  (P.mercHpBase + P.mercHpPerLevel * (Math.max(1, level) - 1)) * (1 + P.mercHpConPct * (con - 10));

/** the standard merc HP of a level (CON 10): what foe hits are sized from (D-0213) */
export const stdMercHp = (level: number): number => mercHpRaw(level, 10);

/** max HP = raw × each increased / reduced factor, rounded up (float dust ignored), min 1 */
export const roundMaxHp = (x: number): number => Math.max(1, Math.ceil(x - 1e-9));
