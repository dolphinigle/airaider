// engine/week/summary.ts: the End week confirmation's content (D-0628): the Week plan's lanes and warnings (weekPlan) with the week's
// expected gold and goods (previewWeek, stockView). A pure read that composes those views: no rule, no number of its own, the state
// never changed. Both UIs render it (the GUI's End week popup, the text UI's `do end` summary).

import type { Drop, GameState } from '../types';
import { estimateQuest } from '../fight';
import { dropWords, gateChance, questDrops, questGold } from '../quest';
import { ticketShown } from '../roster/tickets';
import { downCostText } from '../roster/injury';
import { previewWeek, stockView, type GoodLine } from './index';
import { weekPlan, type PlanKind, type PlanRow, type PlanWarning } from './plan';
import { squadLack } from '../util';
import { comingNextWeek, type PaperComing } from '../events/paper';

/** The Week plan's lanes in its order: the activity, its icon and its one word. */
export const PLAN_LANES: { kind: PlanKind; icon: string; name: string }[] = [
  { kind: 'quest', icon: '⚔️', name: 'Quest' }, { kind: 'work', icon: '🔨', name: 'Working' }, { kind: 'teach', icon: '🎓', name: 'Teaching' },
  { kind: 'study', icon: '📖', name: 'Studying' }, { kind: 'rest', icon: '🛏️', name: 'Resting' }, { kind: 'loan', icon: '🤝', name: 'On loan' },
  { kind: 'idle', icon: '💤', name: 'Idle' },
];

/** D-0637: a lane's units by where they are: the quest (its title), a building (work, rest, a dark slot); `label` null when the lane's name says it all */
export interface EndWeekGroup { label: string | null; building?: string; rows: PlanRow[] }
export interface EndWeekLane { kind: PlanKind; icon: string; name: string; rows: PlanRow[]; groups: EndWeekGroup[] }
/** A good this week changes: stockView's line (`low` here: falling and emptied within P.food.lowWeeks at this week's change), `short` when
 *  the week's baskets run out of it after the week's work (previewWeek's shortages: each unit gets part of its share). D-1143: the start
 *  of week stock check ("unless this week's work makes it") no longer tags it, so a good whose work covers the needs reads by its net. */
export interface EndWeekGood extends GoodLine { short: boolean }
export interface EndWeekSummary {
  lanes: EndWeekLane[];          // the lanes with someone in them, in PLAN_LANES order
  idle: number;                  // units in the Idle lane
  warnings: PlanWarning[];       // the Week plan's warnings, as listed there
  calendar: string;              // the Week plan's season line (a forecast warning's tip)
  /** previewWeek's gold: before, after and change (wages and treatment paid); `income` is the change with those put back (quest pay not counted);
   *  D-0662: `treatment` the fees the week's heals pay, `treatShort` the heals left unpaid (their lines) */
  gold: { before: number; after: number; change: number; wages: number; income: number; treatment: number; treatShort: string[] };
  /** The designer, 2026-11-15 ("quest should get its own thing too eg what the rewards are"): this week's quest, or null when none is
   *  planned: its pay, the finds on its path (as data and in words), the squad's estimated odds and risks. `full`: the squad can go (full, a merc in it);
   *  `lack`: why not, in words (then no quest runs). */
  quest: { title: string; difficulty: string; level: number; size: number; squad: string[]; full: boolean; lack: string | null; gold: number; fights: number; checks: number;
    win: number; gate: number; hurt: number; down: string; drops: Drop[]; dropWords: string[] } | null;
  /** D-0637: Prestige held before and after this week's work (previewWeek's), with the sources that dim */
  prestige: { before: number; after: number; change: number; dims: { label: string; eff: number }[] };
  goods: EndWeekGood[];          // short ones first, then low ones, then the biggest weekly change first
  next: PaperComing[];           // D-1103 point 1209 (the designer: "end week screen should show what event is predicted next week, if any"): next week's announced items
}

export function endWeekSummary(s: GameState): EndWeekSummary {
  const plan = weekPlan(s), e = previewWeek(s);
  const questTitle = s.quest.board.find(q => q.id === s.quest.plan.quest)?.title ?? null;
  const groupsOf = (kind: PlanKind, rows: PlanRow[]): EndWeekGroup[] => {
    if (kind === 'quest') return [{ label: questTitle, rows }];
    const out: EndWeekGroup[] = [];
    for (const r of rows) {
      const label = r.building ?? null, g = out.find(x => x.label === label);
      if (g) g.rows.push(r); else out.push({ label, ...(r.building ? { building: r.building } : {}), rows: [r] });
    }
    return out;
  };
  const lanes = PLAN_LANES.map(l => { const rows = plan.rows.filter(r => r.kind === l.kind); return { ...l, rows, groups: groupsOf(l.kind, rows) }; }).filter(l => l.rows.length);
  const shortGoods = new Set([...plan.warnings.flatMap(w => (w.kind === 'short' ? (w.goods ?? []).map(g => g.good) : [])), ...(e.shortages ?? [])]);
  const ranOut = new Set(e.shortages ?? []), rank = (g: EndWeekGood): number => (g.short ? 2 : g.low ? 1 : 0);
  const goods = stockView(s, e).goods
    .filter(g => (Math.abs(g.net) > 0.05 && (g.made > 0.005 || g.used > 0.005)) || shortGoods.has(g.good) || (g.low && g.used > 0)) // D-0790: a good that only decays stays off the list
    .map(g => ({ ...g, short: ranOut.has(g.good), low: !ranOut.has(g.good) && g.low && g.net < -0.05 })) // a good whose net is up is never LOW here
    .sort((a, b) => rank(b) - rank(a) || Math.abs(b.net) - Math.abs(a.net) || a.good.localeCompare(b.good));
  const q = s.quest.board.find(x => x.id === s.quest.plan.quest), sq = s.quest.plan.squad;
  const est = q ? estimateQuest(s, q, sq) : null, drops = q ? questDrops(q) : [];
  const quest = q && est ? {
    title: q.title, difficulty: q.difficulty, level: q.level, size: q.size, squad: [...sq], full: !squadLack(s, q.size), lack: squadLack(s, q.size), gold: questGold(q),
    fights: q.nodes.filter(n => n.kind === 'fight').length, checks: q.nodes.filter(n => n.kind === 'check').length,
    win: est.win, gate: gateChance(s, q, sq), hurt: est.hurt, down: downCostText(q), drops,
    dropWords: drops.map(dropWords),
  } : null;
  return {
    quest,
    lanes, idle: plan.counts.idle, warnings: plan.warnings, calendar: plan.calendar, goods, next: comingNextWeek(s),
    gold: { before: e.gold.before, after: e.gold.after, change: e.gold.change, wages: e.wages, income: e.gold.change + e.wages + e.treatment, treatment: e.treatment, treatShort: e.treatShort },
    prestige: { before: e.prestige.before, after: e.prestige.held, change: e.prestige.change, dims: e.prestige.dims },
  };
}

