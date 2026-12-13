// engine/events/list: the E-0516 event list (docs/design/event-design.md; data/events-list.json, built by experiments/E-0516-*/build_engine.py).
// when.ts reads an event's conditions and binds its cast (fits); give.ts applies its effect rows (applyGive). Nothing here is wired into the
// director, the week or the UI yet.

export { LIST_EVENTS, LIST_BY_ID, ListCtx, fits, fitWhy, unsupportedOf, whenCoverage, type Atom, type Binding, type ListCond, type ListEvent, type ListGive, type Role } from './when';
export { ROWS_NOT_BUILT, applyGive, companyLevel, companyWeek, companyWeekAt, giveCoverage, growth, starShare } from './give';
