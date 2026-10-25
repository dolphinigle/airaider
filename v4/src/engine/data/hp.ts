// Merc max HP (D-0213) and the expected merc HP foes are sized from (D-0217).
import { P } from '../params';

/** D-0213: (30 + 3 × (level − 1)) × (1 + 10% per CON point from 10), before the merc's own increased / reduced max HP. Unrounded. */
export const mercHpRaw = (level: number, con = 10): number =>
  (P.mercHpBase + P.mercHpPerLevel * (Math.max(1, level) - 1)) * (1 + P.mercHpConPct * (con - 10));

/** the standard merc HP of a level at CON 10 (D-0213) */
export const stdMercHp = (level: number): number => mercHpRaw(level, 10);

/** D-0217: the expected CON of a generated merc at a level, 10 + 0.45 × (level − 1) (working) */
export const expectedCon = (level: number): number => 10 + P.mercExpectedConPerLevel * (Math.max(1, level) - 1);

/** D-0217: the merc HP of a level at that level's expected CON: what foe hits are sized from, and the estimates' stand-in target */
export const expectedMercHp = (level: number): number => mercHpRaw(level, expectedCon(level));

/** max HP = raw × each increased / reduced factor, rounded up (float dust ignored), min 1 */
export const roundMaxHp = (x: number): number => Math.max(1, Math.ceil(x - 1e-9));
