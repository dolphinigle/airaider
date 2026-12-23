// engine/events: events and conditions (D-0406, D-1126; docs/design/events.artifact.html). data.ts the tables, read.ts the conditions in
// force (the one list) and what the other systems read, director.ts the director and the week's start, post.ts postEvent (every
// system's one door), paper.ts the week's paper, the calendar view and the Conditions panel, banner.ts the headlines' popup.
// Base, quest and roster import `./read` directly (no cycle).

export { CALENDAR_EVENTS, ESCAPE, EVENTS, EVENT_BY_ID, KEY_EVENTS, POSTS, REGION, REGIONS, SOLO, WINTER, moodText, regionOfBiome } from './data';
export type { CondEffect, ConditionDef, EventDef, EventGive, EventKey, EventMood, KeyEventDef } from './data';
export { dealNow, drawEvents, fit, pickEvent, prestigeTier } from './director';
export { CONDITIONS, activeDefs, eventsOver, conditionLine, conditions, drainMult, effectText, leftText, marketClosed, marketClosing, winterShut, winterStall, needFree, outputMult, outputParts, outputWhy, questConds, questRegion, questSky, questStamp, rumoured, spawnCondition, startHpShare, type ConditionView } from './read';
export { postEvent, pruneLog, rememberStart, type PostInput } from './post';
export { aheadLine, aheadView, comingNextWeek, calendarLines, conditionAnswer, conditionLines, momentChange, nextThreat, paperLines, paperView, yearView, type AheadCell, type CalendarCell, type ComingKind, type MomentChange, type PaperComing, type PaperCondition, type PaperItem, type PaperView } from './paper';
export { bannerLines, eventBanner, eventTitles } from './banner';
export { eventsWeek, moodWeek, momentTemplate, soloFits, raidTake, raidedPoints, dueText, threatLine, threatStakes, threatStart, openThreats } from './threats';
export type { EventBanner, EventChip } from './banner';
