// D-1103 point 758: when an unmet need is shown (a leaf module: week/index, topics and notes all read it).
import { NEED_BUILDING } from '../data';
import type { GameState } from '../types';

/**
 * D-1103 point 758 (the designer: "unmet needs should NOT be shown for the initial weeks for rss like linen thats starts as unmet";
 * "only once the laundry is built then it can bshown"): an unmet need is an alert (the End week and Week plan lines, the week report's
 * card, a merc's comment) only once its building stands (NEED_BUILDING: Clothing the Laundry). Its Morale cost is unchanged and stays in
 * the Morale breakdown.
 */
export const unmetShown = (s: GameState, need: string): boolean => { const b = NEED_BUILDING[need as keyof typeof NEED_BUILDING]; return !b || !!s.base.buildings[b]; };
