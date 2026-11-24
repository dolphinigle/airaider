// engine/events/read.ts: what the week's events do to the other systems, as plain reads of the state. Base, quest and roster
// call these in their own hooks (output multipliers in runHomeWork, baskets in consumeNeeds, foes and gold on the board, the
// Market and the Inn at the week's restock); no state is changed here, and nothing here imports another system (no cycles).

import { P } from '../params';
import type { GameState, Quest, Ware } from '../types';
import { EVENT_BY_ID, type EventDef, type EventEffect } from './data';

/** This week's events in force (empty on an old save without the field). */
export function activeDefs(s: GameState): EventDef[] {
  return (s.events?.active ?? []).map(a => EVENT_BY_ID[a.id]).filter((d): d is EventDef => !!d);
}
const effects = (s: GameState): EventEffect[] => activeDefs(s).map(d => d.effect);
const has = (s: GameState, kind: EventEffect['kind']): boolean => effects(s).some(e => e.kind === kind);

/** D-0406 Output down/up: the factor on a production building's goods this week (1 = none). Work output is exempt: only goods production reads it, never the building's work output (labour). */
export function outputMult(s: GameState, building: string): number {
  return effects(s).reduce((m, e) => (e.kind === 'output' && e.building === building ? m * Math.max(0, 1 + e.dir * P.events[e.tier]) : m), 1);
}
/** D-0406 Need Drain: the factor on a need's baskets this week. */
export function drainMult(s: GameState, need: string): number {
  return effects(s).some(e => e.kind === 'drain' && e.need === need) ? P.events.drainMult : 1;
}
/** D-0406 Need Met Free: this need is met free this week (every item ON, no stock drawn). */
export const needFree = (s: GameState, need: string): boolean => effects(s).some(e => e.kind === 'free' && e.need === need);

/** D-0406 Quest Danger / Boon: what to stamp on a quest card when the board is made. */
export function questStamp(s: GameState): Pick<Quest, 'foeMult' | 'foeExtra' | 'goldMult'> {
  const out: Pick<Quest, 'foeMult' | 'foeExtra' | 'goldMult'> = {};
  const E = P.events;
  for (const e of effects(s)) {
    if (e.kind === 'foulWeather') out.foeMult = (out.foeMult ?? 1) * (1 + E.foulWeather);
    if (e.kind === 'bloodMoon') { out.foeMult = (out.foeMult ?? 1) * (1 + E.bloodMoon); out.foeExtra = (out.foeExtra ?? 0) + E.bloodMoonExtraFoes; }
    if (e.kind === 'hero') out.foeMult = (out.foeMult ?? 1) * (1 + E.heroFoes);
    if (e.kind === 'omens') out.goldMult = (out.goldMult ?? 1) * (1 + E.omensGold);
  }
  return out;
}
/** D-1103 point 248 (D-1114, Claude's mapping): a quest event's weather, which wins over the place's dealt weather: Foul Weather a storm,
 *  Dread Fog fog, Blood Moon a clear night (the moon shows: the quest starts at 22:00). Empty with none. */
export function questSky(s: GameState): Partial<Pick<Quest['place'], 'weather' | 'hour'>> {
  const out: Partial<Pick<Quest['place'], 'weather' | 'hour'>> = {};
  if (has(s, 'bloodMoon')) Object.assign(out, { weather: 'clear', hour: 22 });
  if (has(s, 'dreadFog')) out.weather = 'fog';
  if (has(s, 'foulWeather')) out.weather = 'storm';
  return out;
}
/** D-0406 Dread Fog: the share of its HP a squad starts a quest with. */
export const startHpShare = (s: GameState): number => (has(s, 'dreadFog') ? P.events.dreadFogHp : 1);
/** D-0406 Quiet Road: the Inn's Strangers do not come this week. */
export const quietRoad = (s: GameState): boolean => has(s, 'quietRoad');
/** D-0406 Travelling Merchant: a stall stands this week whether or not the Market does, and it sells without a Trader. */
export const merchantStall = (s: GameState): boolean => has(s, 'merchant');

/** D-0406: the week's stall after the Market events. Washed-Out Road keeps every other ware (the first stays) and drops the premium tickets; the Merchant opens every ware to buy at full size with no Trader. */
export function eventMarket(s: GameState, wares: Ware[]): Ware[] {
  let out = wares;
  if (has(s, 'washedRoad')) {
    const keep = Math.max(0, Math.min(1, P.events.washedRoadKeep)), step = keep > 0 ? 1 / keep : Infinity;
    out = out.filter(w => !w.premium).filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step) || i === 0);
  }
  if (has(s, 'merchant')) out = out.map(w => ({ ...w, needsTrader: false, small: null }));
  return out;
}
