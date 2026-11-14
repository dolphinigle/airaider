// engine/events: weekly events (D-0406, docs/design/events.md). data.ts the tables, read.ts what the other systems read,
// director.ts the weekly deal, banner.ts the start-of-week banner. Base, quest and roster import `./read` directly (no cycle).

export { EVENTS, EVENT_BY_ID, KEY_EVENTS } from './data';
export type { EventDef, EventEffect, EventKey, KeyEventDef } from './data';
export { drawEvents, fit, isHardWeek, pickEvent } from './director';
export { activeDefs, drainMult, eventMarket, merchantStall, needFree, outputMult, questStamp, quietRoad, startHpShare, surgeonMult } from './read';
export { bannerLines, eventBanner, eventTitles } from './banner';
export type { EventBanner, EventChip } from './banner';
