// engine/week: the weekly path state machine and End week. Design: docs/design/loop.md ("The weekly path", "How the week
// resolves"), ui-ai.md (screens). This module owns navigation (open / back / continue / End week) and calls each system's
// hooks in loop.md's week order; it holds no system rules of its own.
//
// Path (D-0320): board → base (End week) → run → reward → report → board.
//   phase 'plan'   screens board, base and every base screen; the quest module's confirm/skip moves board → base
//   End week       with a full plan: startRun → phase 'run'; else resolveWeek → phase 'report'
//   phase 'run'    go / go all (quest module; D-0730: no Retreat); when run.result is set, settle() banks it and resolves the week
//   phase 'reward' → continue → 'report' → continue → startNextWeek (step 8) → next week's board

import type { Choice, GameEvent, GameState, ReportDid, ReportSkillUp, ReportSkillXp, ReportXp, ScreenName, WeekCommand, WeekLog, WeekReport, WorkLine, PrestigeDetail, FlowLine } from '../types';
import { weekNotes } from './notes';
import { weekTopics } from './topics';
import { weekStory } from './story';
import { TRAINING, stallSelling, stallGoods, stallCost, recordFirstMade, overWork, holdOrder, relicMenuOpen, terrorOpen, consumeNeeds, taughtStudents, decayWeek, figText, rationDraw, isConsumed, syncWorn, lessonNote, lessonSummary, endFinishedLessons, liftDims, libraryOpen, needsShort, graceLine, nextRung, noFed, rationItems, recountPrestige, prestigeInUse, runHomeWork, setMorale, unstaffedNeeds, type FedShares } from '../base';
import { seedNextMorale } from '../base/training';
import { PENS, PIT, supported, convertWeek, homeComing, hungerStatus, hungerWeek, maxHp, metWeekEnd, newWeekRoster, payWages, pensOpen, pruneHidden, skillBar, unitStar, weeklyXp, xpBar } from '../roster';
import { BASIC_NEEDS, GOODS, JOBS, NEED_BUILDING, NEEDS, type LeaveNeed } from '../data';
import { needItems, startItems } from '../base/tree';
import { unmetShown } from './unmet';
export { unmetShown } from './unmet';
import type { SkillName } from '../data/content';
import { PRODUCERS, RATION_GOOD, rationUnlocked, madeAt, stockGroupOf, stockSummary, usedAt } from '../stock';
import { marketClosed, marketClosing, needFree } from '../events/read';
import { difficultyChoices, needsMult, setDifficulty } from '../difficulty';
import { calendarView, type CalendarView } from '../calendar';
import { bankRun, nextWeekQuest, planUpkeep, startRun } from '../quest';
import { reportRequest } from '../text';
import { openList } from '../events/list/fire';
import { openMust } from '../events/tiers';
import { drawEvents, eventTitles, eventsWeek, moodWeek, openThreats, rememberStart, threatStart } from '../events';
import { weekPlan } from './plan';
import { controlWarning } from '../base/manpower';
import { BROKER, OFFICE, awayIds, dealBoard, dealBroker, hallWeek, loanedOut, resolveContracts } from '../contracts';
import { allUnits, clone, err, findUnit, hash, idNum, squadLack, tally } from '../util';
import { seedRng } from '../rng';
import { adoptPrep, checkPrep, keepPrep, prepMark } from './prep';
import { P } from '../params';
import { combineWeek, inventoryOpen } from '../inventory';
import { factionWeek, factionsOpen, isFavourKey, relationWeek, standingWeek } from '../factions';
import { relationsWeek } from '../relations';
import { epithetWeek } from '../names/epithets';
import { nameCompany } from '../names/company';

/** The room screens with their rooms (the hold's SCREEN_OF): each links to its rooms' upgrade screens (D-1192, D-1103 point 950). */
const ROOM_SCREEN: Partial<Record<ScreenName, string[]>> = { dorm: ['Dormitory'], cells: [PENS], market: ['Market'], training: [TRAINING], contracts: [OFFICE, BROKER], broker: [BROKER], pens: [PIT], pit: [PIT] };

export { weekPlan } from './plan';
export { prepPending, reportPending, revealPending } from './prep';
export type { PlanFix, PlanKind, PlanRow, PlanWarnKind, PlanWarning, WeekPlan } from './plan';

export interface WeekPreview {
  wages: number;
  treatment: number;       // D-0662: the treatment fees the week's healing pays (quest pay not counted, so one short now may still pay)
  treatShort: string[];    // D-0662: the heals the week leaves unpaid, short of gold (their event lines)
  gold: { before: number; after: number; change: number };
  prestige: { before: number; held: number; change: number; inUse: number; sources: Record<string, number>; details: Record<string, PrestigeDetail[]>; dims: { label: string; eff: number }[] };
  goods: { good: string; before: number; made: number; used: number; decayed?: number; net: number; after: number }[]; // D-0790: decayed is in net
  decayGold?: number;      // D-0790: the inflation the week takes off the gold (in gold.after)
  fed: FedShares;          // D-0426, D-0449: each merc's projected share of its Food and of its Drink basket this week (1 fed; below P.food.fedShare short)
  unmet: Record<string, string[]>; // D-0546: each basic need this week leaves unmet, and the mercs (names) it leaves unmet
  grace: string | null;    // D-1103 point 612: the week's grace line as projected ("Prestige short: grace 2 of 3 weeks left ..."); null: not short
  shortages?: string[];    // D-1143: the goods the week's baskets run out of, each unit getting part of its share (the week's work counted first)
  notEnough?: string[];    // D-1103 point 1018: every good this week has not enough of: the needs' and toggles' shortages and the inputs a recipe tile skipped for
  lines?: FlowLine[];      // D-1103 point 2037: the week's goods lines in the order they run (weekNeed's walk)
}

/** D-1103 point 770 (the designer: "the "end week?" notice for short should take into acc if its generated no?"): the needs' goods
 *  short this week after its own work: needsShort's (the stock before the work: its have / need numbers) kept only where the week's
 *  preview still runs out (previewWeek's shortages, D-1143). */
export function shortAfterWork(s: GameState, expected: WeekPreview = previewWeek(s)): ReturnType<typeof needsShort> {
  const runs = new Set(expected.shortages ?? []);
  return needsShort(s).filter(x => runs.has(x.good));
}
/** D-0546: each basic need left unmet in a state's last consumption (Merc.unmet), with the mercs' names. */
export function unmetByNeed(st: GameState): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const m of st.roster.mercs) for (const need of m.unmet ?? []) if (unmetShown(st, need)) (out[need] ??= []).push(m.name);
  return out;
}
/** D-0546: the End week and Week plan line on the needs left unmet this week, or null: "unmet: Drink −2 Morale (Ann, Bo), Hygiene −1 (3 mercs)". */
export function unmetText(unmet: Record<string, string[]>): string | null {
  const xs = Object.entries(unmet).filter(([, ns]) => ns.length).map(([need, ns], i) => `${need} −${P.morale.unmetPenalty[need] ?? 0}${i ? '' : ' Morale'} (${ns.length > 2 ? `${ns.length} mercs` : ns.join(', ')})`);
  return xs.length ? `unmet: ${xs.join(', ')}` : null;
}

/** The projected copy previewWeek reads (and week/views.ts, which adds setMorale on it): `away` the squad when the plan is full;
 *  `ranEff` each building's efficiency as this week's work runs (after liftDims, before the recount resets it). */
export interface HomeProjection { projected: GameState; away: string[]; fed: FedShares; wages: number; treatment: number; treatShort: string[]; ranEff: Record<string, number>; decay: { goods: Record<string, number>; gold: number }; shortages: string[]; notEnough: string[] }
/** D-0350: resolve deterministic home work/upkeep on a copy (homeComing, liftDims, home work, the Prestige recount, consumption,
 *  wages); quest rewards and casualties remain unknown. The state passed in is never changed and no s.rng draw reaches it. */
export function projectHome(s: GameState): HomeProjection {
  const projected = { ...clone({ ...s, history: [] }), history: s.history };
  const q = s.quest.board.find(q => q.id === s.quest.plan.quest);
  const away = q && !squadLack(s, q.size) ? s.quest.plan.squad : [];
  projected.quest.run = null;
  const ev: GameEvent[] = [];
  homeComing(projected, [], ev);
  liftDims(projected, away);
  const ranEff: Record<string, number> = {};
  for (const b of Object.values(projected.base.buildings)) ranEff[b.name] = b.eff;
  const lines = runHomeWork(projected, away, ev, away.length ? planUpkeep(s) : undefined), treatment = lines.reduce((a, w) => a + (w.fee ?? 0), 0); // D-0662
  combineWeek(projected, ev); // D-0968: the Warehouse's combine, its gold paid (its own dice stream)
  convertWeek(projected, lines, ev); // D-1188: the Pit's conversions (a converted captive joins before the needs and wages)
  hallWeek(projected, ev); // FT-109: the Broker's Hall's queue (a captive sold as marked pays its gold)
  recountPrestige(projected, ev, true); // D-1103 point 612: the copy reads the grace pool as the week would (the real pool never moves)
  const fed = noFed();
  consumeNeeds(projected, ev, fed);
  delete projected.base.lastFlows; // D-1103 point 1232: the week's own flows are whole now
  moodWeek(projected); // D-1127: this week's mood events' moodlets (their headline is known), as resolveWeek's step 4d gives them
  const wages = payWages(projected, ev);
  const decay = decayWeek(projected); // D-0790: as the week resolves (step 7e); quest pay unknown, so the gold's is on the gold before the quest
  const treatShort = ev.flatMap(e => (e.t === 'injury' && e.short != null ? [e.text] : []));
  const shortages = ev.flatMap(e => (e.t === 'shortage' ? [e.good] : [])); // D-1143: the goods this week's needs actually run out of (after the week's work)
  // D-1103 point 1018 (the designer: "the goods indicator on the left should indicate the ones that are NOT ENOUGH this week"): the
  // shortages (a toggle's joined by '/'), every input a recipe tile skipped for (base.starved) and every good the week uses up (a recipe that ran part-way)
  const usedUp = Object.entries(projected.base.flows).flatMap(([g, f]) => (f.used > 1e-9 && (projected.stock[g] ?? 0) <= 1e-6 ? [g] : []));
  // D-1103 point 1478: a toggle's shortage ("a/b": it runs on the first of its goods in stock) flags its first good, the one the Market's
  // week need (weekNeed) buys: the flag and "Add all" agree
  const notEnough = [...new Set([...shortages.map(g => g.split('/')[0]!), ...Object.values(projected.base.starved ?? {}).flatMap(by => Object.values(by).flat()), ...usedUp])];
  return { projected, away, fed, wages, treatment, treatShort, ranEff, decay, shortages, notEnough };
}

/** D-0350: resolve deterministic home work/upkeep on a copy; quest rewards and casualties remain unknown. */
export function previewWeek(s: GameState): WeekPreview {
  const { projected, fed, wages, treatment, treatShort, decay, shortages, notEnough } = projectHome(s);
  return {
    fed, wages, treatment, treatShort, shortages, notEnough, lines: projected.base.flowLines ?? [], grace: graceLine(projected), unmet: unmetByNeed(projected), gold: { before: s.gold, after: projected.gold, change: projected.gold - s.gold },
    prestige: { before: s.base.prestige.held, held: projected.base.prestige.held, change: projected.base.prestige.held - s.base.prestige.held, inUse: prestigeInUse(projected), sources: projected.base.prestige.sources, details: projected.base.prestige.sourceDetails ?? {}, dims: projected.base.prestige.entries.filter(e => !e.disabled && e.eff < 1 - 1e-9).map(e => ({ label: e.label, eff: e.eff })) },
    // D-0790: a good's net carries its decay (`decayed`); a good that only decays is listed too
    goods: [...new Set([...Object.keys(projected.base.flows).filter(g => projected.base.flows[g]!.made > 1e-9 || projected.base.flows[g]!.used > 1e-9), ...Object.keys(decay.goods)])].sort((a, b) => a.localeCompare(b)).map(good => {
      const f = projected.base.flows[good] ?? { made: 0, used: 0 }, d = decay.goods[good] ?? 0;
      return { good, before: s.stock[good] ?? 0, made: f.made, used: f.used, decayed: d, net: f.made - f.used - d, after: projected.stock[good] ?? 0 };
    }),
    decayGold: decay.gold,
  };
}

/**
 * D-0664 (the designer: "need to be able to see formula for things"): a Prestige building's ◆ this week as its sum, each part with
 * how it is counted, in words both UIs print in the open. null for another building or one that holds none this week.
 */
export function prestigeFormula(s: GameState, name: string): { total: number; parts: { label: string; amount: number; how: string }[] } | null {
  const d = previewWeek(s).prestige.details[name], j = JOBS[name]?.[0];
  if (!d || !j) return null;
  const pr = P.prestige, work = (d.find(x => x.id === 'work')?.amount ?? 0) / pr.buildingPerW;
  const how: Record<string, string> = { // D-0665, D-0666: Prestige a point of work × the building's work, + its bonus
    work: `${pr.buildingPerW} a point of work × this building's work ${figText(work)}`,
    bonus: 'its unique bonus, never more than the rest',
  };
  const parts = d.filter(x => x.amount > 1e-9 || x.id !== 'bonus').map(x => ({ label: x.name, amount: x.amount, how: how[x.id] ?? '' }));
  return { total: d.reduce((a, x) => a + x.amount, 0), parts };
}

/** D-0353: the held snapshot and expected sources from the same simulation as Stock. */
export function prestigeBreakdown(s: GameState) {
  const expected = previewWeek(s).prestige, inUse = prestigeInUse(s);
  const names: Record<string, string> = { buildings: 'Buildings standing', relics: 'Placed relics' };
  const keys = [...new Set([...Object.keys(s.base.prestige.sources), ...Object.keys(expected.sources)])];
  return {
    held: s.base.prestige.held, inUse, free: s.base.prestige.held - inUse, expected: expected.held,
    sources: keys.map(key => {
      const now = s.base.prestige.sources[key] ?? 0;
      // Existing buildings can recover an old standing snapshot only when its total covers every building now present.
      const saved = s.base.prestige.sourceDetails?.[key]
        ?? (key === 'buildings' && Math.abs(now - expected.sources.buildings!) < 1e-9 ? expected.details.buildings : undefined);
      const future = expected.details[key] ?? [], missing = !saved && now > 0;
      const ids = [...new Set([...(saved ?? []).map(x => x.id), ...future.map(x => x.id)])];
      return {
        name: names[key] ?? key, now, expected: expected.sources[key] ?? 0,
        details: ids.map(id => {
          const current = saved?.find(x => x.id === id), next = future.find(x => x.id === id);
          return { id, name: (next ?? current)!.name, now: missing ? null : current?.amount ?? 0, expected: next?.amount ?? 0 };
        }).filter(x => x.now !== 0 || x.expected !== 0),
      };
    }),
  };
}

/** Screens that open from the base grid (D-0320). 'building' and 'merc' take an id. */
const BASE_SCREENS: ScreenName[] = ['weekplan', 'jobs', 'training', 'pit', 'contracts', 'broker', 'dorm', 'cells', 'pens', 'roster', 'unknowns', 'inventory', 'relics', 'needs', 'terror', 'stock', 'market', 'chronicle', 'factions', 'map', 'paper', 'conditions', 'calendar']; // D-1121: the chronicle; D-1122: the factions; D-1125: the world map; D-1126: the paper, the conditions, the calendar
const LABEL: Partial<Record<ScreenName, string>> = {
  weekplan: 'Week plan', jobs: 'Job board', training: 'Training Ground', pit: 'Training Pit (the thralls\' lessons, the captives\' conversions)', contracts: 'Contracts Office', broker: "Broker's Hall (its Handlers, the captives' training, the side quests)", dorm: 'Dormitory', cells: 'Prison', pens: 'Pens (Prison)', roster: 'Roster', unknowns: 'Unknowns', inventory: 'Inventory (consumables)', relics: 'Relics (give each unit its relic)', needs: 'Morale (the mercs\' needs)', terror: 'Terror (the thralls\' dreads)', stock: 'Stock', market: 'Market', chronicle: 'Chronicle (the company\'s story and the memorial)', factions: 'Factions (favour)', map: 'World map (this week\'s quests, the faction homes, the base\'s biome)',
  paper: "The week's paper (headlines, this week, coming up, abroad, the company)", conditions: 'Conditions (the buffs and debuffs in force)', calendar: 'Calendar (the year)',
};

/** The phase's main screen, where `back` returns. */
export const mainScreen = (s: GameState): ScreenName => s.screen.from ?? (s.phase === 'plan' ? 'base' : s.phase);

/** D-0601: the units a merc card switches through, in the roster's order: the mercs (m<n>), the thralls (th<n>) and, while the pens
 *  stand, the penned captives (cpo<captive id number>); each with the id the roster (the pens) lists it under. */
export function mercRing(s: GameState): { id: string; unit: string }[] {
  return [
    ...s.roster.mercs.map((m, i) => ({ id: `m${i + 1}`, unit: m.id })),
    ...s.roster.thralls.map((m, i) => ({ id: `th${i + 1}`, unit: m.id })),
    ...(pensOpen(s) ? s.roster.pens ?? [] : []).map(c => ({ id: `cpo${idNum(c.id)}`, unit: c.id })),
  ];
}

/** D-1103 point 1092: nobody goes on a quest this week: the board has quests and none is picked with a squad that can go (full, a merc in it: point 2200). The base's
 *  Quests door wears the warn badge, and the text UI's board line says so. */
export function noQuestThisWeek(s: GameState): boolean {
  if (!s.quest.board.length) return false;
  const q = s.quest.board.find(x => x.id === s.quest.plan.quest);
  return !q || !!squadLack(s, q.size);
}

/** Navigation choices for the current screen (ids: end, next, back, the screen names (a building card: research too), b<n> buildings, m<n> mercs, th<n> thralls, cpo<captive id number> a captive's card on the pens; a merc card also mprev and mnext, D-0601). */
export function weekChoices(s: GameState): Choice[] {
  const out: Choice[] = [], sc = s.screen.name;
  if (s.phase === 'plan') {
    if (sc === 'market') { // D-1103 point 1520: the Stock up button, while the Market is about to close
      const o = stockUpOrder(s), gs = Object.entries(o), gold = gs.reduce((t, [g, n]) => t + stallCost(s, g, n), 0);
      if (gs.length) out.push({ id: 'wst', label: `Stock up before the Market closes (${P.calendar.stockUpWeeks} weeks of use): ${gs.map(([g, n]) => `${n} ${g}`).join(', ')} for ${gold} gold${gold > s.gold ? ' (more than the gold held: buys what it can, in order)' : ''}`, group: 'buy', cmd: { t: 'buyGoodsMany', goods: o } });
    }
    if (sc !== 'prestige') out.push({ id: 'prestige', label: 'Prestige sources', group: 'open', cmd: { t: 'open', screen: 'prestige' } });
    if (sc === 'base') {
      out.push(endChoice(s));
      out.push(...difficultyChoices(s)); // FT-036 (D-1103 point 971): lower the setting, never raise it
      out.push({ id: 'board', label: !noQuestThisWeek(s) ? 'The quest board (change the plan)' : s.quest.plan.quest ? 'The quest board (⚠ ' + squadLack(s, s.quest.board.find(x => x.id === s.quest.plan.quest)?.size ?? 0) + '; nobody goes out this week)' : 'The quest board (⚠ pick this week\'s quest: nobody goes out this week)', group: 'open', cmd: { t: 'open', screen: 'board' } });
      for (const name of BASE_SCREENS) if ((name !== 'cells' || s.base.buildings['Prison']) && (name !== 'training' || s.base.buildings['Training Ground']) && (name !== 'pit' || s.base.buildings['Training Pit']) && (name !== 'contracts' || s.base.buildings['Contracts Office']) && (name !== 'broker' || s.base.buildings[BROKER]) && (name !== 'pens' || pensOpen(s)) && (name !== 'inventory' || inventoryOpen(s)) && (name !== 'relics' || relicMenuOpen(s)) && (name !== 'factions' || factionsOpen(s)) && (name !== 'terror' || terrorOpen(s))) out.push({ id: name, label: LABEL[name]!, group: 'open', cmd: { t: 'open', screen: name } });
      holdOrder(s).map(n => s.base.buildings[n]!).forEach((b, i) => out.push({ id: `b${i + 1}`, label: `Open ${b.name}`, group: 'open', cmd: { t: 'open', screen: 'building', id: b.name } }));
    }
    if (sc === 'board' || sc === 'roster') s.roster.mercs.forEach((m, i) => out.push({ id: `m${i + 1}`, label: `Open ${m.name}`, group: 'open', cmd: { t: 'open', screen: 'merc', id: m.id } }));
    if (sc === 'roster') s.roster.thralls.forEach((m, i) => out.push({ id: `th${i + 1}`, label: `Open ${m.name}`, group: 'open', cmd: { t: 'open', screen: 'merc', id: m.id } }));
    // D-0601: the merc card switches to the other units (the roster's ids) and steps through them (mprev, mnext); `open` keeps its `from`
    if (sc === 'merc') {
      const ring = mercRing(s), n = ring.length, at = ring.findIndex(x => x.unit === s.screen.id), named = (u: string) => [...allUnits(s), ...(s.roster.pens ?? [])].find(m => m.id === u)?.name ?? u;
      const open = (id: string, unit: string, label: string): Choice => ({ id, label, group: 'open', cmd: { t: 'open', screen: 'merc', id: unit } });
      for (const x of ring) if (x.unit !== s.screen.id) out.push(open(x.id, x.unit, `Open ${named(x.unit)}`));
      if (n > (at >= 0 ? 1 : 0)) {
        const prev = ring[at >= 0 ? (at - 1 + n) % n : n - 1]!, next = ring[at >= 0 ? (at + 1) % n : 0]!;
        out.push(open('mprev', prev.unit, `◀ Previous: ${named(prev.unit)}`), open('mnext', next.unit, `Next ▶: ${named(next.unit)}`));
      }
    }
    // D-0428 (ui-ai.md Pens): each captive's card opens from the pens (its id number: the list shrinks as captives leave)
    if ((sc === 'pens' || sc === 'broker') && pensOpen(s)) (s.roster.pens ?? []).forEach(c => out.push({ id: `cpo${idNum(c.id)}`, label: `Open ${c.name}'s card`, group: 'open', cmd: { t: 'open', screen: 'merc', id: c.id } }));
    // D-0428 (ui-ai.md Pens), D-1063: the pens also open from the Prison's cells screen and card, and from a captive's card (its way back)
    if (pensOpen(s) && ((sc === 'building' && s.screen.id === 'Prison') || sc === 'cells' || sc === 'roster' || (sc === 'merc' && (s.roster.pens ?? []).some(c => c.id === s.screen.id)))) out.push({ id: 'pens', label: LABEL.pens!, group: 'open', cmd: { t: 'open', screen: 'pens' } });
    // the designer, 2026-12-17: the Training Pit's and the Broker's Hall's cards open their own screens
    if (sc === 'building' && s.screen.id === 'Training Pit' && s.base.buildings['Training Pit']) out.push({ id: 'pit', label: LABEL.pit!, group: 'open', cmd: { t: 'open', screen: 'pit' } });
    if (sc === 'building' && s.screen.id === BROKER && s.base.buildings[BROKER]) out.push({ id: 'broker', label: LABEL.broker!, group: 'open', cmd: { t: 'open', screen: 'broker' } });
    // D-1192: a building's card (and the Dormitory's and Prison's grids) links to its own upgrade screen, where its upgrades and gold levels are bought
    // D-1103 point 950: and every room screen the hold opens on a click (point 949) links to its rooms' upgrade screens
    const owns = sc === 'building' ? [s.screen.id ?? ''] : (ROOM_SCREEN[sc] ?? []);
    owns.filter(own => own && s.base.buildings[own]).forEach((own, i) => out.push({ id: i ? `research${i + 1}` : 'research', label: `${own}'s upgrades (buy its upgrades and gold levels)`, group: 'open', cmd: { t: 'open', screen: 'research', id: own } }));
    if (sc === 'board') out.push({ id: 'roster', label: 'Roster', group: 'open', cmd: { t: 'open', screen: 'roster' } });
    if (sc === 'board' || sc === 'roster') out.push({ id: 'chronicle', label: LABEL.chronicle!, group: 'open', cmd: { t: 'open', screen: 'chronicle' } }); // D-1121: also from the board and the Roster
    if (sc === 'board') out.push({ id: 'map', label: LABEL.map!, group: 'open', cmd: { t: 'open', screen: 'map' } }); // D-1125: the map shows the board's quests as pins
    if (sc === 'board' || sc === 'paper' || sc === 'conditions' || sc === 'calendar') for (const n of ['paper', 'conditions', 'calendar'] as const) if (n !== sc) out.push({ id: n, label: LABEL[n]!, group: 'open', cmd: { t: 'open', screen: n } }); // D-1126: from the board too, and from each other
    if (sc === 'board' && stallSelling(s)) out.push({ id: 'market', label: 'Market (buy the goods a battle item needs)', group: 'open', cmd: { t: 'open', screen: 'market' } }); // D-1103 point 1315
    if (sc === 'base' && s.base.buildings.Market) out.push({ id: 'market', label: 'Market (buy and sell goods)', group: 'open', cmd: { t: 'open', screen: 'market' } }); // D-1103 point 1440: the GUI's top bar shortcut
    if (sc === 'board') out.push({ id: 'weekplan', label: 'Week plan: who does what this week', group: 'open', cmd: { t: 'open', screen: 'weekplan' } });
    // the Week plan's fix links: one open choice per warning that says where it is fixed (D-0405 slice B)
    if (sc === 'weekplan') weekPlan(s).warnings.forEach((w, i) => { if (w.fix) out.push({ id: `wf${i + 1}`, label: `${w.fix.label}: ${w.text}`, group: 'fix', cmd: { t: 'open', screen: w.fix.screen, ...(w.fix.id ? { id: w.fix.id } : {}) } }); });
    if (sc !== 'base') out.push({ id: 'back', label: `Back to the ${mainScreen(s) === 'board' ? 'quest board' : 'base'}`, cmd: { t: 'back' } }); // D-1199: the board too (the hold is the main screen)
  }
  if (s.phase === 'reward' && sc === 'reward') out.push({ id: 'next', label: 'On to the base report', cmd: { t: 'continue' } });
  if (s.phase === 'report' && sc === 'report') out.push({ id: 'next', label: `On to week ${s.week + 1}`, cmd: { t: 'continue' } });
  return out;
}

/** Apply a WeekCommand (already checked against choices()). */
export function applyWeekCommand(s: GameState, cmd: WeekCommand, ev: GameEvent[]): void {
  switch (cmd.t) {
    case 'open': {
      const from = mainScreen(s);
      s.screen = cmd.screen === 'board' || cmd.screen === 'base' ? { name: cmd.screen } : { name: cmd.screen, ...(cmd.id ? { id: cmd.id } : {}), from: s.screen.name === 'board' || s.screen.name === 'base' ? s.screen.name : from };
      return;
    }
    case 'back': s.screen = { name: mainScreen(s) }; return;
    case 'endWeek': endWeek(s, ev); return;
    case 'nameCompany': nameCompany(s, cmd.name, ev); return;
    case 'difficulty': if (s.phase === 'plan') setDifficulty(s, cmd.to, ev); return; // FT-036 (D-1103 point 971)
    case 'continue':
      if (s.phase === 'reward') { s.phase = 'report'; s.screen = { name: 'report' }; }
      else if (s.phase === 'report') startNextWeek(s, ev);
      return;
    default: err(ev, `week: unknown command`);
  }
}

/** D-0320: End week. A full plan departs (phase 'run'); otherwise the week resolves with nobody away (D-0305: skip). D-0721: either
 *  way the next week is prepared now, on a copy (prepareWeek). */
export function endWeek(s: GameState, ev: GameEvent[]): void {
  const over = overWork(s); // D-1103 point 1121: End week waits while more work than the manpower limit
  if (over) { ev.push({ t: 'error', text: `Can't end the week: ${over}.` }); return; }
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const lack = q ? squadLack(s, q.size) : null;
  if (q && !lack) {
    const copy = startRun(s, ev); // the foresee copy, the run played to its end (D-0599)
    prepareWeek(s, copy, s.quest.run!.squad);
    s.phase = 'run';
    s.screen = { name: 'run' };
    return;
  }
  if (q) ev.push({ t: 'info', text: `${q.title}: ${lack}; no quest this week.` });
  s.quest.run = null;
  resolveWeek(s, [], ev);
  prepareWeek(s, { ...clone({ ...s, history: [] }), history: s.history.slice() }, []);
  checkPrep(s); // the copy is this very week: it stands, its ids reserved
  reportRequest(s); // D-1187: asked again with the prepared week's headlines, whose comments ride on the report's call
  s.phase = 'report';
  s.screen = { name: 'report' };
}

/**
 * D-0720, D-0721: prepare next week on `c`, a copy of the real state at the End week click (with a squad away, foresee's copy, the
 * run played to its end): the week resolves on it (as settle would), then next week's start is dealt (events, board, Inn ticket,
 * Market, contracts) and kept hidden in s.prep, its AI calls asked now. The copy is dropped; s.rng draws nothing for it.
 */
function prepareWeek(s: GameState, c: GameState, away: string[]): void {
  syncWorn(c); // as step() runs it before settle (and, with nobody away, after End week)
  if (away.length) {
    c.quest.run!.foreseen = s.quest.run!.foreseen;
    resolveWeek(c, away, []);
    const cb = c.report?.combined, cr = cb && c.roster.relics.find(x => x.id === cb.relic); // D-0968: the combinator's relic, named the same way
    if (cr) {
      (s.inv ??= { stacks: [], uses: 0, got: [] }).combineAhead = { relic: cr.id, name: cr.name, text: cr.text, ...(cr.subtype ? { subtype: cr.subtype } : {}) };
      s.ai.requests.push(...c.ai.requests.filter(q => q.id === `relic:${cr.id}` && !s.ai.requests.some(x => x.id === q.id)));
    }
  }
  const mark = prepMark(c), ev: GameEvent[] = [];
  syncWorn(c);
  turnWeek(c);
  dealWeek(c, ev);
  keepPrep(s, c, mark, ev);
}

/** After any command: a run that just ended resolves the week, banking it first (phase 'run' → 'reward'). D-0721: the prepared
 *  week stands only if the week resolved as the copy's did (the key: a safety net, D-0730). */
export function settle(s: GameState, ev: GameEvent[]): void {
  if (s.phase === 'run' && s.quest.run?.result) {
    resolveWeek(s, s.quest.run.squad, ev);
    checkPrep(s);
    reportRequest(s); // D-1187: the prepared week checked: its headlines' comments ride on the report's call
    s.phase = 'reward';
    s.screen = { name: 'reward' };
  }
}

/**
 * loop.md "How the week resolves", steps 1–7. `away`: the squad's ids (their Job slots idled this week); with a squad away,
 * step 1 banks the ended run. Writes s.report and one s.history line; the week advances on leaving the report (startNextWeek).
 */
export function resolveWeek(s: GameState, away: string[], ev: GameEvent[]): void {
  const ev0 = ev.length, gold0 = s.gold, stock0 = { ...s.stock }, morale0 = new Map([...s.roster.mercs, ...s.roster.thralls].map(m => [m.id, m.morale]));
  seedNextMorale(s);                              // 0. D-1103 point 1088: the lessons read next week's Morale cap, projected from the plan before anything changes
  if (away.length && s.quest.run?.result) bankRun(s, ev); // 1. the quest's rewards banked (D-0305)
  const homeLines = homeComing(s, away, ev);      // 2. HP full, injuries stay (D-0305; D-1047: no Medicine draw)
  const loaned = loanedOut(s); // D-1103 point 1438: taken before resolveContracts closes the loans, so the report knows who went
  const gone = [...away, ...loaned.filter(u => !away.includes(u))]; // the squad and the mercs on loan (D-0405): their Job slots idle
  liftDims(s, gone);                              // 3a. a restaffed shortfall lifts its dims (prestige.md Open details)
  const work: WorkLine[] = runHomeWork(s, away, ev, away.length ? s.quest.run?.upkeep : undefined); // 3. home work; D-0993: the pack's upkeep drawn first (D-0302, D-0320; runHomeWork adds the loans itself)
  recordFirstMade(s, work);                       // 3'. D-1103 point 1294: a good made the first time sells at the Market from next week
  const ev3c = ev.length, combineLines = combineWeek(s, ev); // 3c'. D-0968: the Warehouse's combinator (its own dice stream)
  const combined = ev.slice(ev3c).find((e): e is Extract<GameEvent, { t: 'combined' }> => e.t === 'combined');
  const lessons0 = [...(s.base.lessons ?? [])];
  const wardLines = convertWeek(s, work, ev);     // 3d. D-1244: a captive's conversion lesson; at full progress it becomes a thrall or a merc in a free cell or room
  const hallLines = hallWeek(s, ev);              // 3d'. FT-109: the Broker's Hall's work trains the captives' Obedience; the trained go to their side quest or sell as marked
  recountPrestige(s, ev, true);                   // 3b. Prestige held from what ran (prestige.md Open details); D-1103 point 612: the week's one grace read
  const fed = noFed();
  const used = consumeNeeds(s, ev, fed);          // 4. need and dread baskets; the five basic rations always (D-0300, D-0302, D-0451)
  delete s.base.lastFlows;                       // D-1103 point 1232: the week's own flows are whole now (Auto read the last week's while it planned)
  const hungerLines = hungerWeek(s, fed, ev);     // 4b. D-0426, D-0449: Food- and Drink-short streaks; a merc short P.food.leaveAt weeks in a row leaves
  const companyLines = relationsWeek(s, away, gone); // 4c. D-1123: the week's interactions, statuses, couples and moodlets (its own dice stream)
  const threatLines = eventsWeek(s, away, ev);    // 4d. D-1127: the threats due land, the mood events' moodlets, a solo moment, the moment of the week
  setMorale(s, ev);                               // 5. Morale and Terror from consumption (D-0291, D-0300); D-1123: the moodlets one more term
  const wages = payWages(s, ev);                  // 6. wages, even into debt (D-0298)
  const xp0 = new Map(allUnits(s).map(m => [m.id, xpBar(m).xp])), lv0 = new Map(allUnits(s).map(m => [m.id, m.level])), ev7 = ev.length;
  weeklyXp(s, work, away.length > 0, ev);         // 7. skill XP from work, lessons (both training buildings) and the quest (D-1094: the level follows the top skill)
  const doneLines = endFinishedLessons(s, lessons0); // 7a. D-1103 point 1110: a finished lesson ends; its Trainer and trainee go idle
  const contractLines = resolveContracts(s, ev);  // 7b. Merc loans pay their fee and skill XP (D-0405); the Supply and Relic deals made this week are listed
  const got = new Map<string, number>();
  for (const e of ev.slice(ev7)) if (e.t === 'skillXp') got.set(e.unit, (got.get(e.unit) ?? 0) + e.gained);
  const leveled: Record<string, { from: number; to: number }> = {}; // D-1094 point 33: a unit levels up as its top skill passes the rest
  for (const m of allUnits(s)) { const from = lv0.get(m.id) ?? m.level; if (m.level > from) { leveled[m.id] = { from, to: m.level }; tally(s, 'levelUp', m.level - from); } }
  const metLines = metWeekEnd(s, ev);             // 7d. D-0605: a met Stranger whose wait is up leaves
  const decay = decayWeek(s);                     // 7e. D-0790: the stock and the gold held decay, on what the week left
  const factionLines = factionWeek(s, ev);        // 7f. D-1122: favour decays by its ladder step; the factions' lanes fill and their rewards arrive
  const relationLines = relationWeek(s, ev);      // 7g. D-1124: relation events end, start and are forecast (their own dice; D-1153: only once the Embassy stands)
  standingWeek(s, ev);                            // 7h. D-1127: a faction's new standing, out of favour, in debt, debt settled (events)
  const award = epithetWeek(s);
  if (award) companyLines.push(award.line); // one company-wide announcement per week

  const made: Record<string, number> = {};
  for (const w of work) for (const [g, n] of Object.entries(w.made)) made[g] = (made[g] ?? 0) + n;
  const run = away.length ? s.quest.run : null;
  const net: Record<string, number> = {}; // the designer (2026-11-09): the report's overall plus and minus of each good
  for (const g of new Set([...Object.keys(stock0), ...Object.keys(s.stock)])) { const d = (s.stock[g] ?? 0) - (stock0[g] ?? 0); if (Math.abs(d) > 1e-9 && !isFavourKey(g)) net[g] = d; } // D-1122: favour is not a goods line
  const skillUps = reportSkillUps(s, ev.slice(ev0)); // D-0543: the skills raised this week (work, lessons, quest use, loans)
  const skillXp = reportSkillXp(s, ev.slice(ev0), skillUps); // D-1020: every skill trained this week, its source and its bar
  const blueprints = ev.slice(ev0).flatMap(e => (e.t === 'info' && e.blueprint ? [e.blueprint] : []));
  const gifts = ev.slice(ev0).flatMap(e => (e.t === 'info' && e.gift ? [e.gift] : [])); // D-1103 point 1528
  const report: WeekReport = {
    week: s.week,
    quest: run ? { quest: run.quest.id, title: run.quest.title, outcome: run.result ?? '' } : null,
    bubbles: [], work, made, used, net, decay,
    morale: [...s.roster.mercs, ...s.roster.thralls].map(m => ({ unit: m.id, before: morale0.get(m.id) ?? 0, after: m.morale, level: supported(m) })),
    wages, treatment: work.reduce((a, w) => a + (w.fee ?? 0), 0), gold: { before: gold0, after: s.gold }, prestige: { held: s.base.prestige.held, inUse: prestigeInUse(s) },
    events: eventTitles(s),                         // D-0406: this week's events, named on the report
    xp: reportXp(s, away, loaned, work, xp0, got, leveled, skillUps), // D-0540: each unit's XP this week and what it did; D-0544: its level-ups; D-0543: its skill-ups
    skillUps,
    skillXp,
    rungs: ev.slice(ev0).flatMap(e => (e.t === 'prestige' && e.rung ? [e.rung] : [])), // D-0593: the rungs paid this week, for the popup
    ...(blueprints.length ? { blueprints } : {}), ...(gifts.length ? { gifts } : {}), // D-1103 point 1305: the blueprints sent this week, a popup each
    ...(award ? { epithet: award.naming } : {}),
    ...(companyLines.length ? { company: companyLines } : {}), // D-1123: "In the company": the relationship notices since the last report; D-1186: an epithet's one line
    combined: combined ? { relic: combined.relic } : null, // D-0968: the combined relic, for the foresee copy's AI name
    lines: [`Gold ${gold0} → ${s.gold}.`, ...combineLines, ...wardLines, ...hallLines, ...doneLines, ...homeLines, ...ev.slice(ev0).flatMap(e => (e.t === 'injury' && e.fee != null ? [e.text] : [])), ...hungerLines, ...threatLines, ...metLines, ...ev.filter(e => e.t === 'prestige' && e.milestone).map(e => (e as { text: string }).text), ...ev.slice(ev0).flatMap(e => (e.t === 'prestige' && e.grace != null ? [e.text] : [])), ...contractLines, ...(run?.favour ?? []), ...factionLines, ...relationLines, ...lessonSummary(s, work, gone)],
  };
  report.notes = weekNotes(s, report, away, ev.slice(ev0)); // D-0600, D-0607: the week's speakers, one list for the stock lines and the AI (flavor, D-0467)
  const story = weekStory(s, report); if (story) report.story = story; // D-1103 point 1461: one base worker's tiny story, ±1 Morale next week
  report.topics = weekTopics(s, report, away, ev.slice(ev0)); // D-1180: what happened, by topic, written out (each section's facts above its comments)
  s.report = report;
  reportRequest(s);                               // D-0320: the report's speech bubbles, one AI call (none with the AI off)
  s.history.push(weekLog(s, report));
}

/**
 * D-0540: each merc's and thrall's week for the report: the merc XP weeklyXp added (`got`: 0 with the bar full or frozen; `before`
 * the XP before step 7), the bar after the week's level-ups and the next level's need, the level-ups (D-0544: `leveled`, from → to),
 * and what it did (its work line, the quest, a loan, or idle). What the dialogue speaks of is week/notes.ts (D-0600).
 */
function reportXp(s: GameState, away: string[], loans: string[], work: WorkLine[], xp0: Map<string, number>, got: Map<string, number>, leveled: Record<string, { from: number; to: number }>, ups: ReportSkillUp[]): Record<string, ReportXp> {
  const run = away.length ? s.quest.run : null, out: Record<string, ReportXp> = {};
  for (const m of allUnits(s)) {
    const bar = xpBar(m), before = xp0.get(m.id) ?? bar.xp, w = work.find(x => x.unit === m.id), lv = leveled[m.id];
    const did: ReportDid = away.includes(m.id) ? 'quest' : loans.includes(m.id) ? 'loan' : !w ? 'idle' : w.note === 'lesson' || w.note === 'convert' ? 'lesson' : w.note === 'patient' ? 'patient' : 'work';
    const at = did === 'lesson' ? w?.skill : did === 'work' || did === 'patient' ? w?.building : did === 'quest' ? run?.quest.title : undefined;
    out[m.id] = { got: Math.round(got.get(m.id) ?? 0), before, after: bar.xp, need: bar.need, did, ...(at ? { at } : {}), ...(lv ? { leveled: lv } : {}) };
  }
  return out;
}

/** D-0543: the week's skillUp events (gainSkillXp, which never raises a skill Morale holds, D-0390) per merc and thrall and skill,
 *  from the level before the first to the last. */
function reportSkillUps(s: GameState, evs: GameEvent[]): ReportSkillUp[] {
  const ids = new Set(allUnits(s).map(m => m.id)), out: ReportSkillUp[] = [];
  for (const e of evs) {
    if (e.t !== 'skillUp' || !ids.has(e.unit)) continue;
    const o = out.find(x => x.unit === e.unit && x.skill === e.skill);
    if (o) o.to = Math.max(o.to, e.level); else out.push({ unit: e.unit, skill: e.skill, from: e.level - 1, to: e.level });
  }
  return out;
}

/**
 * D-1020: the week's skillXp events summed per unit and skill (mercs and thralls; a captive's Pit lessons are the report's Pit
 * lines): the XP the bar took, how many of each source, the level before (from the week's skill level-ups) and after, the bar after,
 * and the last stop. A skill that levelled with no XP this week (support caught up, D-0390) gets its row too.
 */
function reportSkillXp(s: GameState, evs: GameEvent[], ups: ReportSkillUp[]): ReportSkillXp[] {
  const ids = new Set(allUnits(s).map(m => m.id)), out: ReportSkillXp[] = [];
  const row = (unit: string, skill: string): ReportSkillXp => {
    let o = out.find(x => x.unit === unit && x.skill === skill);
    if (!o) out.push(o = { unit, skill, gained: 0, from: 0, level: 0, xp: 0, need: null, why: {} });
    return o;
  };
  for (const e of evs) {
    if (e.t !== 'skillXp' || !ids.has(e.unit)) continue;
    const o = row(e.unit, e.skill);
    o.gained += e.gained;
    o.level = e.level; o.from = o.from || e.level; o.xp = e.xp; o.need = e.need;
    if (e.why) o.why[e.why] = (o.why[e.why] ?? 0) + 1;
    if (e.slowed) o.slowed = true;
    if (e.stop) o.stop = e.stop; else delete o.stop;
  }
  for (const u of ups) if (findUnit(s, u.unit)?.skills[u.skill as SkillName]) row(u.unit, u.skill).from = u.from;
  // the bar as the week left it (a level-up at the week's end, D-0544, moves a held bar on): a stop that no longer holds is dropped
  for (const o of out) {
    const m = findUnit(s, o.unit), sk = m?.skills[o.skill as SkillName];
    if (!m || !sk) continue;
    const bar = skillBar(m, o.skill as SkillName);
    Object.assign(o, { level: sk.level, xp: bar.xp, need: bar.need });
    if (o.stop && !bar.full && !bar.frozen && sk.level < P.roster.topLevel) delete o.stop;
  }
  return out;
}

/**
 * Step 8, on leaving the Base report: the week advances; the week's events are dealt (D-0406); next week's board (War Room target as
 * set), the Inn's Strangers, the Market's restock (D-0303, D-0305, D-0320). D-0721: the week prepared at the End week click is adopted
 * when it still stands; else it is dealt now, as before.
 */
export function startNextWeek(s: GameState, ev: GameEvent[]): void {
  const p = s.prep;
  delete s.prep;
  turnWeek(s);
  if (p?.week === s.week) adoptPrep(s, p, ev); else dealWeek(s, ev);
  openThreats(s);                                 // a raid's gold and Raided, an escapee off its Job: on the real state, the prepared copy's are dropped
  openList(s, ev);                                // D-1103 point 1549: the week's list event's rows the prepared copy would drop, on the real state
  openMust(s, ev);                                // D-1103 point 1604: the must-happen event's gift, on the real state
  rememberStart(s);                               // D-1126: the memories of the events the week's start posted (once, on the real state)
  s.phase = 'plan';
  s.screen = { name: 'base' };                    // D-1199: the week opens on the hold
  ev.push({ t: 'week', week: s.week, text: `Week ${s.week} begins.` });
}

/** Step 8's fixed part: the week number, the tally, the HP between quests (no dice). */
function turnWeek(s: GameState): void {
  s.week++;
  s.tally = {};
  delete s.raised;                                // D-0600: the report's dialogue read last week's
  delete s.opened;                                // D-1099: last week's lootbox reveals
  newWeekRoster(s);
  pruneHidden(s);                                 // D-0721: a hidden recruit whose ticket is gone goes with the week
}

/**
 * Step 8's dealt part. D-0721: from the week's own stream (seeded by the seed and the week), so the main stream never draws for it:
 * a prepared week and one made at the report draw alike, and the adopted week's dice are never drawn again by the week's play.
 */
function dealWeek(s: GameState, ev: GameEvent[]): void {
  const main = s.rng;
  s.rng = seedRng(hash(`${s.seed}:week:${s.week}`));
  drawEvents(s, ev);                              // D-0406: this week's events, before the board, Inn and Market are made
  nextWeekQuest(s, ev);
  threatStart(s, ev);                             // D-1127: the week's threat cards (a raid, a debtor's, an escape), extra cards on the board (their own dice stream)
  dealBoard(s, ev);                               // D-0405, D-0508: the Contracts Office board, dealt every week the office stands lit
  dealBroker(s, ev);                              // D-1094 point 25: the Broker's Hall's requests (the standing ones kept)
  s.rng = main;
}

/**
 * The End week choice with what the player sees first (prestige.md Open details "When Prestige is counted"; loop.md Open
 * details "Unassigned mercs"): idle units, and next week's projected Prestige held with the entries it would dim. The
 * projection counts the Prestige buildings from the Jobs as they stand, less this week's squad (their slots idle): base's
 * shared home-work preview.
 */
function endChoice(s: GameState): Choice {
  const expected = previewWeek(s);
  // D-1103 point 770: short only what the week runs out of after its own work (expected.shortages, D-1143), not the stock before it
  const p = libraryOpen(s) ? expected.prestige : null, idle = idleUnits(s).length, unserved = unstaffedNeeds(s), short = shortAfterWork(s, expected);
  const lessons = lessonNote(s);
  const hunger = hungerPreview(s, expected), cal = calendarView(s), unmet = unmetText(expected.unmet);
  // D-1103 point 945, the designer: "end week should have a warning if you forgot to do quests": no quest picked while the board has one
  const noQuest = !s.quest.plan.quest && s.quest.board.length > 0;
  const notes = [
    ...(noQuest ? [`NO QUEST picked this week (the board has ${s.quest.board.length})`] : []),
    ...hunger.filter(h => h.leaving).map(h => `LEAVING: ${h.name} goes if ${h.need} is short this week (${h.streak} short weeks in a row${h.shortNow ? '; this week looks short' : `; this week looks ${h.need === 'Food' ? 'fed' : 'watered'}`})`),
    ...(['Food', 'Drink'] as const).flatMap(n => (hunger.some(h => h.need === n && !h.leaving) ? [`${n === 'Food' ? 'Hungry' : 'Thirsty'}: ${hunger.filter(h => h.need === n && !h.leaving).map(h => h.name).join(', ')}`] : [])),
    ...(controlWarning(s) ? [controlWarning(s).replace(/\.$/, '')] : []), // D-1063: the thralls' Defiance over Control
    ...(cal.forecast ? [cal.forecast] : []),
    ...(idle ? [`${idle} with no Job`] : []),
    ...(lessons ? [lessons] : []),
    ...(unserved.length ? [`NOT SERVED: ${unserved.map(u => `${u.need} (${u.building}: nobody home)`).join(', ')}`] : []),
    ...(short.length || unmet ? [[short.length ? `SHORT for the needs: ${short.map(x => `${x.good} ${x.have} of ${x.need}${x.recipes ? ` (after recipes take ${x.recipes})` : ''}`).join(', ')} (after this week's work)` : null, unmet].filter(Boolean).join('; ')] : []),
    ...(expected.grace ? [expected.grace] : []), // D-1103 point 612: the coming week spends grace (or has none left)
    ...(p ? [`Prestige next week about ${p.held} (in use ${prestigeInUse(s)})${p.dims.length ? `; dims ${p.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : ''}`] : []),
  ];
  const over = overWork(s); // D-1103 point 1121
  return { id: 'end', label: over ? `End week waits: ${over}` : `End week${notes.length ? ` (${notes.join('; ')})` : ''}`, cmd: { t: 'endWeek' }, preview: { idle, unserved, short, quest: s.quest.plan.quest, prestige: p, expected, hunger, forecast: cal.forecast, ...(over ? { over } : {}) } };
}

export interface HungerLine { unit: string; name: string; need: LeaveNeed; streak: number; leaving: boolean; shortNow: boolean; text: string }
/**
 * D-0426, D-0449: the hungry and thirsty mercs before End week (End week's label and preview, the Week plan): one line per merc
 * and short need, its streak, whether one more short week makes it leave, and whether this week's projection (previewWeek's
 * consumption; quest drops unknown) is short of that need.
 */
export function hungerPreview(s: GameState, expected: WeekPreview = previewWeek(s)): HungerLine[] {
  return s.roster.mercs.flatMap(m => hungerStatus(m).map(h => ({
    unit: m.id, name: m.name, need: h.need, streak: h.streak, leaving: h.leaving,
    shortNow: (expected.fed[h.need][m.id] ?? 0) + 1e-9 < P.food.fedShare, text: h.text,
  })));
}

/**
 * D-0449..D-0451: a need's ration notes for the Needs screen, the same words in both UIs: a basic need whose building is not built
 * or not serving this week (not built, or dark) draws its ration with no Morale; Entertainment has no ration; Food and Drink
 * short weeks make a merc leave; the Medicine shortage; D-0546: the mercs this week leaves the need unmet for (`unmet`, names: views'
 * unmetMercs) and their penalty. Empty for a need with nothing to say.
 */
export function needNotes(s: GameState, need: string, unmet: string[] = []): string[] {
  const bname = NEED_BUILDING[need as keyof typeof NEED_BUILDING], b = s.base.buildings[bname];
  const serves = !!b && b.eff > 0; // D-0495: built and lit; staffed or not
  const out: string[] = [], g = RATION_GOOD[need];
  if (!rationUnlocked(s, need)) out.push(`Weekly rations start when the ${bname} is built.`);
  else if (g && !serves) {
    const have = s.stock[g] ?? 0;
    out.push(`RATION ONLY: each merc draws ${Math.round(rationDraw(g) * needsMult(s) * 1000) / 1000} ${g} a week (stock ${Math.round(have * 10) / 10}${have > 1e-9 ? '' : ': OUT, nothing drawn'}), no Morale until the ${bname} is built`);
  } else if (need === 'Entertainment' && !serves) out.push('no ration (Entertainment only through the Common Room; may be fully off)');
  if (need === 'Food' || need === 'Drink') out.push(`${P.food.leaveAt} short weeks in a row and a merc leaves`);
  if (unmet.length) out.push(`UNMET this week (${need === 'Food' ? 'no Food Morale' : 'none of its goods'}): −${P.morale.unmetPenalty[need] ?? 0} Morale each for ${unmet.length > 3 ? `${unmet.length} mercs` : unmet.join(', ')}`);
  return out;
}

export interface RationView { need: string; goods: string[]; stock: number; change: number; weeks: number | null; low: boolean; notEnough: boolean; out: boolean; note: string | null }
/**
 * D-0451, D-0452: the five basic rations (D-1103 point 759: and Entertainment and Quarters), the text UI's and the GUI's resource view: each basic need's consumed tab goods
 * (base's rationItems: its ration good before the building, the served goods after), their stock now, the expected change this
 * week (previewWeek: made less used; quest rewards unknown; `expected` null: none) and, while falling, about how many weeks the stock lasts.
 * The stock, change, weeks and `low` are the drawn goods' alone (the herbs clock, D-0452 item 2). `out`: the need is out (its
 * goods' stock is 0; Medicine: medicineOut, every Medicine good out, so the wounded stay wounded, D-0451). `note`: Medicine's
 * drawn goods are out while another Medicine good in stock still heals (the goods named), else null.
 */
export function rationView(s: GameState, expected: WeekPreview | null = previewWeek(s)): RationView[] {
  const net = new Map((expected?.goods ?? []).map(g => [g.good, g.net])); // null: the stock alone (outside planning)
  const ne = new Set(expected?.notEnough ?? []); // D-1103 point 1018: a ration not enough this week (any of its goods)
  // D-1103 point 759 (the designer: "some needs good are not shown at the top left goods banner? for xample Hides and Smokeleaf?"): every
  // need has its row, Entertainment and Quarters too: its served goods once its building stands, else its tier-1 goods
  // (shown once its building stands or it is in stock or moving; red only once served, as point 758's unmet needs)
  return NEEDS.flatMap(need => {
    const basic = (BASIC_NEEDS as readonly string[]).includes(need), served = (basic && rationUnlocked(s, need)) || !!s.base.buildings[NEED_BUILDING[need]];
    const items = served ? rationItems(s, need) : startItems(need);
    const goods = [...new Set(items.flatMap(i => i.goods))].filter(g => isConsumed(g) || !basic);
    const stock = goods.reduce((a, g) => a + (s.stock[g] ?? 0), 0), change = goods.reduce((a, g) => a + (net.get(g) ?? 0), 0);
    if (!basic && !served && stock <= 1e-9 && Math.abs(change) <= 1e-9) return [];
    const weeks = lastsWeeks(stock, change), out = served && stock <= 1e-9;
    return [{ need, goods, stock, change, weeks, low: served && isLow(stock, weeks), notEnough: goods.some(g => ne.has(g)), out, note: null }];
  });
}
/** Whole weeks a stock lasts at a falling weekly change (null: not falling). */
const lastsWeeks = (stock: number, change: number): number | null => (change < -1e-9 ? Math.floor(stock / -change + 1e-9) : null);
/** D-0451, D-0452: out, or emptied within P.food.lowWeeks at this week's change (the GUI's red, the text UI's LOW). */
const isLow = (stock: number, weeks: number | null): boolean => stock <= 1e-9 || (weeks != null && weeks <= P.food.lowWeeks);

export interface GoodLine { good: string; tier: number; stock: number; made: number; used: number; net: number; after: number; weeks: number | null; low: boolean; notEnough: boolean; madeAt: string; usedAt: string }
export interface StockGroupView { name: string; total: number; change: number; weeks: number | null; low: boolean; goods: GoodLine[] }
/**
 * D-0348, D-0451, D-0452: the stock as both UIs show it: every good in stock or in this week's forecast (previewWeek: made, used, net,
 * after; quest rewards unknown; `expected` null: the stock alone), lowest tier first, where it is made and how many weeks it lasts,
 * and the top bar's groups (stockSummary's) with their totals and expected change. The GUI's resource panel, the Stock screens and
 * the text UI's header read it; `rationView` is its five-ration part.
 */
/**
 * D-1103 point 1049 (the designer: "the buy +1 wk thing in market is really hlepful, but its very inaccurate?"): what a week costs each
 * good, net, with enough of it in stock: the week's demand less what it makes, its decay added (the Market's "+1 wk"). The projection's own
 * `used` stops at the stock held, so a short good read as its use only what was left (2 held, 10 wanted: "+1 wk" bought 2); here the
 * goods the week runs short of (notEnough) are topped up on one more projected copy and their `used` read there. Other goods: the preview's.
 */
/**
 * D-1103 point 1520 (the designer: "the week before winter and market close, also add a button to buy enough for winter at market",
 * "restock for 4 weeks i think"): while the Market is about to close (marketClosing), the stall goods to buy for P.calendar.stockUpWeeks
 * weeks of what the company would use in the first shut week (its own gathering halted then too), less what it holds now. Empty otherwise.
 */
export function stockUpOrder(s: GameState, weeks = P.calendar.stockUpWeeks): Record<string, number> {
  const k = marketClosing(s), out: Record<string, number> = {};
  if (marketClosed(s) || k <= 0) return out;
  const c = { ...clone({ ...s, history: [] }), week: s.week + k }, need = weekNeed(c, previewWeek(c), false);
  for (const g of stallGoods(s)) { const want = Math.ceil((need[g] ?? 0) * weeks - (s.stock[g] ?? 0) - 1e-9); if (want > 0) out[g] = want; }
  return out;
}

/** `atDraw` (D-1103 point 1581, the Market's Cover and Running short): a short good's need is at least what its draws lack at the time (a
 *  one-time top-up); off for a weekly rate (stockUpOrder's weeks of use). */
export function weekNeed(s: GameState, expected: WeekPreview = previewWeek(s), atDraw = true): Record<string, number> {
  const short = expected.notEnough ?? [], by = new Map(expected.goods.map(x => [x.good, x])), out: Record<string, number> = {};
  for (const x of expected.goods) out[x.good] = Math.max(0, -x.net);
  if (!short.length) return out;
  const c = clone({ ...s, history: [] });
  for (const g of short) c.stock[g] = (c.stock[g] ?? 0) + 1e4;
  const proj = projectHome(c).projected, flows = proj.base.flows;
  for (const g of short) {
    // D-1103 point 1581 (the designer: boots "clearly noted as out in the end of week screen" but missing from the Market's Running
    // short): a good drawn before the week makes it (the Work Yard, a gatherer, draws boots before the Tailor makes them) is short at the
    // draw though the week's net is up; walking the week's lines in order from the stock held, its lowest point is what the draws lack
    // point 2037 (the designer: "sometimes i only need 20 to avoid the shorttage but it wants 200?"): the 10,000 lent stops the good's own
    // makers (a tile's limit, Auto's target), so the lent week's lines lack them; walk the real week's lines in their order, its making as
    // made and each draw at what it wants (the lent week's draw by the same building), a draw only the lent week has first
    const want = new Map<string, number>(), seen = new Set<string>(), walk: number[] = [];
    // point 1626: never the Decay line, a share of the 10,000 lent above (a fresh game read 50 units of need from it, more as decay grows)
    for (const l of proj.base.flowLines ?? []) if (l.good === g && l.who !== 'Decay' && l.amount < 0) want.set(l.who, (want.get(l.who) ?? 0) + l.amount);
    for (const l of expected.lines ?? []) {
      if (l.good !== g || l.who === 'Decay') continue;
      if (l.amount >= 0) { walk.push(l.amount); continue; }
      if (!seen.has(l.who)) { seen.add(l.who); walk.push(Math.min(l.amount, want.get(l.who) ?? l.amount)); }
    }
    for (const [who, a] of want) if (!seen.has(who)) walk.unshift(a);
    let run = s.stock[g] ?? 0, low = run;
    for (const a of walk) { run += a; low = Math.min(low, run); }
    const x = by.get(g);
    out[g] = Math.max(out[g] ?? 0, (flows[g]?.used ?? 0) - (x?.made ?? 0) + (x?.decayed ?? 0), atDraw ? (s.stock[g] ?? 0) + Math.max(0, -low) : 0);
  }
  return out;
}

export function stockView(s: GameState, expected: WeekPreview | null = previewWeek(s)): { goods: GoodLine[]; groups: StockGroupView[] } {
  const f = new Map((expected?.goods ?? []).map(g => [g.good, g])), ne = new Set(expected?.notEnough ?? []); // D-1103 point 1018
  const goods = [...new Set([...Object.keys(s.stock), ...f.keys(), ...ne])].filter(g => !isFavourKey(g) && ((s.stock[g] ?? 0) > 0.05 || f.has(g) || ne.has(g))) // D-1122: favour shows on Factions
    .sort((a, b) => (GOODS[a]?.tier ?? 9) - (GOODS[b]?.tier ?? 9) || a.localeCompare(b))
    .map((good): GoodLine => {
      const x = f.get(good), stock = s.stock[good] ?? 0, net = x?.net ?? 0, weeks = lastsWeeks(stock, net);
      return { good, tier: GOODS[good]?.tier ?? 0, stock, made: x?.made ?? 0, used: x?.used ?? 0, net, after: x?.after ?? stock, weeks, low: (x?.used ?? 0) > 0 && isLow(stock, weeks), notEnough: ne.has(good), madeAt: madeAt(good), usedAt: usedAt(s, good) };
    });
  const groups = stockSummary(s).map((g): StockGroupView => {
    const change = g.goods.reduce((a, x) => a + (f.get(x.name)?.net ?? 0), 0), weeks = lastsWeeks(g.total, change);
    return { name: g.name, total: g.total, change, weeks, low: weeks != null && weeks <= P.food.lowWeeks, goods: goods.filter(x => stockGroupOf(x.good) === g.name) };
  });
  return { goods, groups };
}

export interface GoodsGroupView { name: string; total: number; change: number; weeks: number | null; low: boolean; notEnough: boolean; goods: GoodLine[]; rations: string[] }
/**
 * D-0484 (D-0483): the Goods, the stock beyond the five rations (the GUI's left bar under the Rations, the text UI's Goods header line):
 * stockView's groups less the goods a ration row holds (rationView's, shown once, there), a good no group holds under Other. Each
 * group's total, change and `low` are its own goods' alone: total and change summed, `weeks` the soonest of its goods', `low` while
 * any of them is. `rations`: the group's goods that sit in the Rations (named, never counted). A group whose goods are all rations
 * is left out.
 */
export function goodsView(s: GameState, expected: WeekPreview | null = previewWeek(s), byMaker = false): GoodsGroupView[] {
  const inRations = new Set(rationView(s, expected).flatMap(r => r.goods)), { goods, groups } = stockView(s, expected);
  // D-1103 point 1105 (the designer: "instead of having the needs at top then group by production donw, just make everything grouped by
  // the production buidling"): the GUI's left bar asks byMaker: every good, the rations' too, under the building that makes it (its
  // first source), in the ledger's building order; a good no building makes under Other
  if (byMaker) {
    const maker = (g: string): string => GOODS[g]?.sources[0]?.building ?? 'Other';
    const names = [...new Set([...PRODUCERS, ...goods.map(x => maker(x.good)), 'Other'])];
    return names.flatMap((name): GoodsGroupView[] => {
      const rows = goods.filter(x => maker(x.good) === name), ws = rows.flatMap(x => (x.weeks == null ? [] : [x.weeks]));
      return rows.length ? [{ name, total: rows.reduce((a, x) => a + x.stock, 0), change: rows.reduce((a, x) => a + x.net, 0), weeks: ws.length ? Math.min(...ws) : null,
        low: rows.some(x => x.low), notEnough: rows.some(x => x.notEnough), goods: rows, rations: rows.filter(x => inRations.has(x.good)).map(x => x.good) }] : [];
    });
  }
  const grouped = new Set(groups.flatMap(g => g.goods.map(x => x.good))), loose = goods.filter(x => !grouped.has(x.good));
  const all = groups.map(g => ({ name: g.name, goods: g.name === 'Other' ? [...g.goods, ...loose] : g.goods }));
  if (loose.length && !groups.some(g => g.name === 'Other')) all.push({ name: 'Other', goods: loose });
  return all.flatMap(({ name, goods: xs }): GoodsGroupView[] => {
    const rows = xs.filter(x => !inRations.has(x.good)), ws = rows.flatMap(x => (x.weeks == null ? [] : [x.weeks]));
    return rows.length ? [{
      name, total: rows.reduce((a, x) => a + x.stock, 0), change: rows.reduce((a, x) => a + x.net, 0), weeks: ws.length ? Math.min(...ws) : null,
      low: rows.some(x => x.low), notEnough: rows.some(x => x.notEnough), goods: rows, rations: xs.filter(x => inRations.has(x.good)).map(x => x.good),
    }] : [];
  });
}

/**
 * D-0320's top bar, the same in both UIs: Week, Gold, Prestige (null until the Library opens it), Morale (the mercs' mean),
 * Terror (the thralls' mean; null with no thrall), Level cap (the lowest level the mercs' Morale supports; levelCapOf: the mercs
 * at it, empty when every merc is); D-0426: the calendar
 * (season, week of the year, the halt now or forecast within P.calendar.forecastWeeks).
 */
export function topBar(s: GameState): { week: number; gold: number; prestige: { held: number; inUse: number } | null; goal: ReturnType<typeof nextRung>; morale: number; terror: number | null; levelCap: number; levelCapOf: string[]; calendar: CalendarView } {
  const ms = s.roster.mercs, cs = s.roster.thralls, mean = (xs: number[]): number => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 10) / 10;
  return {
    week: s.week, gold: s.gold, prestige: libraryOpen(s) ? { held: s.base.prestige.held, inUse: prestigeInUse(s) } : null,
    goal: nextRung(s), // D-0367: the visible Prestige goal, from week one; D-0426 item 4: what it pays, and the next big prize (`next`) when it is a small rung
    morale: ms.length ? mean(ms.map(m => m.morale)) : 0, terror: cs.length ? mean(cs.map(m => m.morale)) : null,
    levelCap: ms.length ? Math.min(...ms.map(m => supported(m))) : 0,
    // D-1143: who holds that lowest cap (all of them: every merc's), so a new hire's Lv 1 does not read as the company's cap
    levelCapOf: (() => { const low = Math.min(...ms.map(m => supported(m))), xs = ms.filter(m => supported(m) === low); return xs.length === ms.length ? [] : xs.map(m => m.name); })(),
    calendar: calendarView(s), // D-0426: season, week of the year and the winter forecast
  };
}

/** Units with no Job and not away: flagged before End week (loop.md Open details). */
export function idleUnits(s: GameState): string[] {
  const working = new Set(Object.values(s.base.buildings).flatMap(b => b.jobs.flatMap(j => j.workers)));
  const gone = awayIds(s), away = new Set(gone); // the squad and the mercs on loan (D-0405)
  const taught = taughtStudents(s, gone); // D-1176: a trainee's week is its lesson (D-0405), not idle
  return [...s.roster.mercs, ...s.roster.thralls].filter(m => !working.has(m.id) && !away.has(m.id) && !taught.has(m.id)).map(m => m.id);
}

/** One history line: the bench's progress metrics (D-0321). */
export function weekLog(s: GameState, r: WeekReport): WeekLog {
  const ms = s.roster.mercs, all = [...ms, ...s.roster.thralls];
  const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const run = r.quest ? s.quest.run : null;
  return {
    week: s.week, gold: s.gold, prestigeHeld: s.base.prestige.held, prestigeInUse: prestigeInUse(s),
    research: s.base.research.length, buildings: Object.keys(s.base.buildings).length,
    upgrades: Object.values(s.base.buildings).reduce((a, b) => a + Object.values(b.nodes).reduce((x, y) => x + y, 0), 0),
    mercs: ms.length, thralls: s.roster.thralls.length, pens: s.roster.pens?.length ?? 0, // D-0428
    levelSum: ms.reduce((a, m) => a + m.level, 0), levelMax: ms.reduce((a, m) => Math.max(a, m.level), 0),
    skillSum: all.reduce((a, m) => a + Object.values(m.skills).reduce((x, k) => x + (k?.level ?? 0), 0), 0),
    xpBlocked: ms.filter(m => xpBar(m).blocked).length,
    moraleAvg: avg(ms.map(m => m.morale)), moraleLevelAvg: avg(ms.map(m => supported(m))), moraleMax: ms.length ? Math.max(...ms.map(m => m.morale)) : 0,
    moraleUp: r.morale.filter(m => m.after > m.before + 1e-9).length, starAvg: avg(ms.map(unitStar)), // D-0464 item 2: the readout (best skill star)
    relicsPlaced: s.roster.relics.filter(x => x.holder).length, // D-1179: relics held by units
    goodsMade: Object.values(r.made).reduce((a, b) => a + b, 0), goodsUsed: Object.values(r.used).reduce((a, b) => a + b, 0),
    stockUnits: Object.values(s.stock).reduce((a, b) => a + b, 0), wages: r.wages, treatment: r.treatment ?? 0,
    quest: run ? { difficulty: run.quest.difficulty, level: run.quest.level, outcome: run.result ?? '', gold: run.paid ?? run.banked.gold, ...(run.items ? { items: Object.keys(run.items).length, right: run.right ?? 0 } : {}), ...(run.quest.elite ? { elite: run.quest.elite } : {}) } : null, // D-0600: gold, the rich quest's yardstick
    tally: { ...s.tally },
    events: (s.events?.active ?? []).map(a => a.id),
    ...(s.contracts && s.contracts.taken.gold + s.contracts.taken.supply + s.contracts.taken.loan > 0 ? { contracts: { ...s.contracts.taken } } : {}),
    ...(s.broker && s.broker.taken.captive > 0 ? { broker: { captive: s.broker.taken.captive, gold: s.broker.taken.gold } } : {}), // D-1094 point 25: the Broker's Hall's sales
  };
}
