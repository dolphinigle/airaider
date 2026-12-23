// engine/week/views.ts: read helpers for the GUI's gauges, key numbers and costs (ui-language.md sections 5, 6 and 9: the designer's
// "hidden information"). Pure reads: no rule of their own, no s.rng draw, the state never changed. Each reads the same projected
// copy previewWeek builds (projectHome) with setMorale run on it, made once per state object (a WeakMap), so a render that calls
// them for every tile stays cheap. previewWeek itself is untouched: the auto-player and the bench keep calling it as before.
// D-0492 (docs/design/wp-model.md): when the work-point refactor lands, only buildingKey changes.

import type { BuildingState, FlowLine, GameEvent, GameState, Merc, ReportSkillXp, SkillXpWhy, TilePlan, TileRow, WpPart } from '../types';
import { P, rowPay, stepTarget } from '../params';
import { worldLevel } from '../quest/board';
import { stallFamilies } from '../base/stall';
import { setMoraleProjector } from '../base/training';
import { gatePrestige, goodLevel, holdOrder, boxRungs, boxesPaid, CAPTIVE_MARKET, NEED_OF, hasWorkerJob, warehouseE, activeNodes, activeTier, applyBaseCommand, hasAccess, servedItems, jobOf, activeSlots, buildingEff, buildingOutput, buildingWp, isHousing, isProduction, libraryOpen, limitAfter, rungAt, rungManpower, needServing, nextRung, prestigeFree, prestigeInUse, rungFor, rungReward, rungsPaid, relicMorale, RELIQUARY, graceLine, graceView, setMorale, unmetMorale, traitPointOf, taughtStudents, unlockedGoods, lessonsOf, lessonStatus, type Cost, type RungKind, type RungView } from '../base';
import { jobsOf, materialUnits, nodeEffs, placeTier, prestigeCovers, prestigeShare } from '../base/rules';
import { GATE, OWN_NODE, goodValue, inputUnits, isPrestigeBuilding, itemPoints, needItems, treeOf } from '../base/tree';
import { uniqueBonus } from '../base/bonus';
import { bestOfOdds, ticketRolls, moraleNeed, innLookFor, looksLines, reliquaryE, maxHp, minStar, skillLevel, starRow, wage, xpBar, type XpBar } from '../roster';
import { power } from '../fight';
import { loanedOut } from '../contracts/read';
import { askCap, brokerBonus, hallWork, openRequests, payRule, requestAskText } from '../contracts';
import { arsenalE, unlockedItems } from '../quest/items';
import { needFree } from '../events/read';
import { AUTO_NEXT, autoFloor, autoKeyOn, autoOn, autoPrio, boostMods, keysCheapFirst, lastGood, recipesAt, skipWords, tileGate, tileGood, tileLabel, tilePrice, tileRecipe, tileYield } from '../base/tiles';
import { BATTLE_ITEMS, BUILDINGS, DREADS, GOODS, NEEDS, NEED_BUILDING, NEED_GLYPH, RESOURCE_GLYPH, RUNG_GLYPH, TRAIT_KIND_GLYPH, goodGlyph, needName, traitGlyph, type SkillName } from '../data';
import { controlNow, controlView, setControlProjector, builtControl, manpowerLimit, manpowerUsed, nextManpower, mpText, type ManpowerNext } from '../base/manpower';
import { standingAt, standingOf, tierAt } from '../base/ladder';
import { allUnits, clone, moraleArrowText, round1 } from '../util';
import { starText } from '../text';
import { figText, goodsMult } from '../base/wp';
import { biomeWhy } from '../world/map';
import { previewWeek, projectHome, stockView, unmetByNeed, type HomeProjection, type WeekPreview } from './index';
import { moodletRows, type MoodletRow } from '../relations/moodlets';

const EPS = 1e-9;
const n1 = (x: number): string => String(round1(x) || 0); // one decimal at most, never "-0" (ui-language.md section 4)

// ------------------------------------------------------------ the projection (made once per state)

interface Projection extends HomeProjection {
  morale: Record<string, number>; // each merc's and thrall's Morale (Terror) after this week's setMorale on the copy
  gone: Set<string>;              // who is away from their Job slots this week: the full squad, the mercs on loan, taught students
}
const memo = new WeakMap<GameState, Projection>();

/**
 * previewWeek's projected copy (projectHome: homeComing, liftDims, home work, the Prestige recount, consumption, wages), then
 * setMorale on it: the week as it is planned now, with quest rewards and casualties unknown. Memoized per state object: a state is
 * read as immutable (step() always returns a new one).
 */
function projectWeek(s: GameState): Projection {
  const hit = memo.get(s);
  if (hit) return hit;
  const h = projectHome(s);
  setMorale(h.projected, []);
  const away = [...h.away, ...loanedOut(s).filter(u => !h.away.includes(u))]; // as runHomeWork reads it (D-0405)
  const gone = new Set([...away, ...taughtStudents(s, away)]);
  const p: Projection = { ...h, morale: Object.fromEntries(allUnits(h.projected).map(u => [u.id, u.morale])), gone };
  memo.set(s, p);
  return p;
}

/** The state after this week as planned now (the projection's copy; a read, never stepped further). */
export const projectedState = (s: GameState): GameState => projectWeek(s).projected;

/**
 * D-1103 point 1529 (the designer: "control and defiance should also show the next week values"): next week's Control and Defiance, read
 * on this week as planned (projectedState: the thralls' level-ups and new thralls in their Defiance; the Thrall masters' work as staffed,
 * nobody away); null off the plan phase. controlLine says it after today's: both UIs' Control lines.
 */
export interface ControlAhead { control: number; defiance: number; share: number }
// point 1532: the shown Control while planning is the projection's (the week's toggles on the week's stock), as the card and the week
setControlProjector(s => { const on = builtControl(s); if (!on.length) return 0; const wp = projectWeek(s).projected.base.wp; return on.reduce((a, n) => a + P.captives.controlPerWp * (wp[n]?.wp ?? 0), 0); });
export function controlAhead(s: GameState): ControlAhead | null {
  if (s.phase !== 'plan') return null;
  // next week: the projected state read the same way (its own week as it will run: its toggles, its masters, its thralls' Defiance)
  const p = projectedState(s), v = controlView(p);
  return { control: v.control, defiance: v.defiance, share: v.share };
}
export function controlLine(s: GameState): string {
  const v = controlView(s), a = controlAhead(s);
  if (!a || (!v.thralls && !a.defiance)) return v.text;
  return `${v.text}; next week Control ${figText(a.control)} / Defiance ${figText(a.defiance)}${a.defiance > 0 ? `: Terror at ${Math.round(a.share * 100)}%` : ''}`;
}

// ------------------------------------------------------------ an assign before it is pressed

export interface AssignEffect {
  leaves: string | null; // the building whose Job the unit leaves (null: no Job now, or another Job in the same building)
  held: number;          // next week's projected Prestige held as planned now (the top bar's ghost)
  after: number;         // the same with the assign made
  prestige: number;      // after - held
}
/**
 * What an assign does before it is pressed (ui-language.md: every action shows its projected effect at once): the Job the unit
 * leaves (an assign moves it, one Job each) and next week's projected Prestige held before and after, on the same projection
 * as the top bar. Reads a copy: the state is not changed. A refused assign (the unit cannot work it) shows no change.
 */
export function assignEffect(s: GameState, unit: string, building: string, job: number): AssignEffect {
  const from = jobOf(s, unit), held = projectWeek(s).projected.base.prestige.held;
  const c = { ...clone({ ...s, history: [] }), history: s.history };
  const ev: GameEvent[] = [];
  applyBaseCommand(c, { t: 'assign', unit, building, job }, ev);
  if (ev.some(e => e.t === 'error')) return { leaves: null, held, after: held, prestige: 0 }; // a refused assign moves nobody
  const after = projectWeek(c).projected.base.prestige.held;
  return { leaves: from && from.building !== building ? from.building : null, held, after, prestige: after - held };
}

// ------------------------------------------------------------ Morale and the level gate

/** Each merc's and thrall's Morale (a thrall's Terror) after this week as it is planned now (a unit that leaves this week included). */
export function previewMorale(s: GameState): Record<string, number> {
  return projectWeek(s).morale;
}
setMoraleProjector(previewMorale); // D-1103 point 1088: the lessons read next week's Morale through it (base/training)

export interface LevelGate {
  level: number;
  stat: 'Morale' | 'Terror';
  morale: number;            // now (as last set at End week)
  need: number | null;       // the Morale (Terror) the next level needs; null at the top level
  projected: number;         // after this week as planned (previewMorale)
  xp: XpBar;
  xpFull: boolean;
  ready: boolean;            // always false: D-1094 point 33, a unit levels up by itself as its top skill passes the rest (no click)
  blockedBy: 'xp' | 'morale' | null; // what stops it: the top skill's XP bar (not full), else Morale (Terror, Obedience) holds it; null at the top
  /** D-1189 (D-1103 point 774): the Morale (Terror) the next level (+1) and the one after (+2) need, as moraleNeed gives them (need null:
   *  past the table); levels past the top are left out. */
  ahead: { level: number; need: number | null }[];
}
/** A unit's level gate for the Morale gauge's next-level tick and the level-up button's missing piece (ui-language.md section 5). */
export function levelGate(s: GameState, m: Merc): LevelGate {
  const xp = xpBar(m), ready = false, top = m.level >= P.roster.topLevel;
  const need = top ? null : xp.needMorale;
  const blockedBy = top ? null : xp.frozen || xp.blocked ? 'morale' : 'xp';
  const ahead = [1, 2].map(k => m.level + k).filter(l => l <= P.roster.topLevel).map(l => ({ level: l, need: l === m.level + 1 ? need : (Number.isFinite(moraleNeed(m, l)) ? moraleNeed(m, l) : null) }));
  return { level: m.level, stat: m.thrall ? 'Terror' : 'Morale', morale: m.morale, need, projected: previewMorale(s)[m.id] ?? m.morale, xp, xpFull: xp.full, ready, blockedBy, ahead };
}

/**
 * The Reward screen's level-up line (the designer, 2026-11-10: "the reward screen should clearly say if someone is ready for level UP
 * or if someone ready for level up but not enough morale"): `ready` (the level-up is listed), `held` (the XP is there or stopped
 * above what Morale supports, but Morale is short: Morale now → after this week (D-0542) and the target) or null (the XP bar is still
 * filling, nothing to say). Both UIs print `line`.
 */
export interface LevelNote { state: 'ready' | 'held' | null; line: string; morale: number; need: number | null; projected: number; stat: 'Morale' | 'Terror' }
export function levelNote(s: GameState, m: Merc): LevelNote {
  const g = levelGate(s, m), r = (x: number): number => Math.round(x * 10) / 10;
  const base = { morale: g.morale, need: g.need, projected: g.projected, stat: g.stat };
  if (g.blockedBy === 'morale' && g.need != null) {
    return { ...base, state: 'held', line: `Level-up held: ${g.stat} ${moraleArrowText(g.morale, g.projected)} of ${r(g.need)} for Lv ${m.level + 1}` }; // D-0542: now → after this week
  }
  return { ...base, state: null, line: '' };
}

/** D-0593: what a level-up that already happened gave (the report's popup): the wage, max HP and Power the unit had at `from`
 * (a copy of it at that level) and has now. */
export interface LevelUpPreview { level: number; wage: [number, number]; hp: [number, number]; power: [number, number] }
export function levelGain(s: GameState, m: Merc, from: number): LevelUpPreview {
  const was: Merc = { ...m, level: from };
  return { level: m.level, wage: [wage(was), wage(m)], hp: [maxHp(was), maxHp(m)], power: [power(s, was), power(s, m)] };
}

/** A unit's Morale (a thrall's Terror) after this week as planned, in setMorale's parts: its need (dread) scores, and its own
 * modifiers, its traits (mercs, D-0298), its room (cell) relic and a penalty for each basic need left unmet (mercs, D-0546). */
export interface MoraleParts {
  needs: Record<string, number>;          // each served need's score
  traits: { name: string; v: number }[];  // the traits that move Morale
  relic: number;                          // the room (cell) relic
  unmet: { need: string; v: number }[];   // D-0546: each basic need left unmet this week and its penalty (negative)
  control: number;                        // D-1063: a thrall's Terror lost to the Control shortfall (0 or negative; mercs 0)
  prestige: number;                       // D-1103 point 1291: the Morale (Terror) lost to the Prestige shortfall (0 or negative)
  moodlets: MoodletRow[];                 // D-1123: its Morale moodlets this week (mercs), each with its Morale
  own: number;                            // traits + relic + unmet + control + prestige + moodlets: the parts that are not needs
  total: number;                          // the projected Morale (Terror)
}
export function moraleParts(s: GameState, m: Merc): MoraleParts {
  const p = projectWeek(s), u = allUnits(p.projected).find(x => x.id === m.id);
  if (!u) return { needs: { ...m.needs }, traits: [], relic: 0, unmet: [], control: 0, prestige: 0, moodlets: [], own: 0, total: m.morale }; // leaves this week: no projection
  const traits = u.thrall ? [] : u.traits.flatMap(t => (P.morale.traitMorale[t.name] ? [{ name: t.name, v: traitPointOf(t.name, u.level) }] : [])); // D-1054
  const relic = relicMorale(p.projected, u), unmet = unmetMorale(u), total = p.morale[m.id] ?? u.morale;
  // D-1063: the thrall's Terror is its needs and relic x Control / Defiance: the cut is its own row (setMorale's rounding stays in it)
  // D-1103 point 1291: then the whole (when above 0) x the Prestige held / in use while short: its cut is its own row
  const ps = prestigeShare(p.projected), unscaled = ps < 1 - EPS && total > 0 ? total / Math.max(ps, 1e-9) : total, prestige = Math.round((total - unscaled) * 100) / 100;
  const moodlets = moodletRows(u, p.projected.week); // D-1123: setMorale's moodlet term, row by row (point 1536: a thrall's Terror too)
  const control = u.thrall ? Math.min(0, Math.round((unscaled - Object.values(u.needs).reduce((a, b) => a + b, 0) - relic - moodlets.reduce((a, x) => a + x.morale, 0)) * 100) / 100) : 0; // point 1536: its moodlets come after the share
  return { needs: { ...u.needs }, traits, relic, unmet, control, prestige, moodlets, own: traits.reduce((a, t) => a + t.v, 0) + relic + unmet.reduce((a, x) => a + x.v, 0) + control + prestige + moodlets.reduce((a, x) => a + x.morale, 0), total };
}

/** D-0546: each basic need this week as planned leaves unmet, with the mercs it leaves unmet (names; the projection's consumeNeeds). */
export const unmetMercs = (s: GameState): Record<string, string[]> => unmetByNeed(projectWeek(s).projected);

/** One line of a unit's Morale (Terror) breakdown, RimWorld's mood list (D-0541). */
export interface MoraleRow { kind: 'need' | 'trait' | 'relic' | 'penalty' | 'moodlet'; label: string; icon: string; value: number; tip: string[]; from?: string; need?: string; goods?: string[] } // goods: D-1103 point 1393, the goods a need's row drew (the web's pictures) // from: the good an item drew; need: a need row's need (D-1103 point 1264)
export interface MoraleSources {
  stat: 'Morale' | 'Terror';
  rows: MoraleRow[];        // the moodlets, relic and traits, then the needs, then the penalties; the biggest effect first in each (D-1103 point 1264)
  total: number;            // the projected Morale (Terror) after this week (moraleParts.total)
  now: number;              // as last set at End week
  level: number;            // the unit's level now
  need: number | null;      // the Morale (Terror) level + 1 needs; null at the top level
  short: number;            // need - total when short, else 0
  support: number;          // the level its Morale (Terror) supports now
}
/**
 * D-0541 (the designer, 2026-11-11: "for a merc need to see where the morale is coming from like in rimworld"): moraleParts as one
 * list of rows, after this week as planned: every need (a thrall: dread) with its score, the items it got in the tip, and a need at 0
 * with the reason it is (its building not built, dark, no worker, its goods out or off); then traits, the room (cell) relic, a
 * penalty row for each basic need left unmet (D-0546). The special rows first (moodlets, relic, traits), then the needs a row each, from its goods (D-1103 points 1264, 1393), then the penalties, the biggest effect (gain or loss) first in each. Display only: the numbers are moraleParts'.
 */
export function moraleSources(s: GameState, m: Merc): MoraleSources {
  const parts = moraleParts(s, m), p = projectWeek(s), ps = allUnits(p.projected).some(x => x.id === m.id) ? p.projected : s;
  const terror = !!m.thrall, rows: MoraleRow[] = [], whys: Record<string, string> = {};
  const pu = allUnits(ps).find(x => x.id === m.id);
  const left = (g: string): number => (ps.stock[g] ?? 0) + (ps.base.flows[g]?.used ?? 0); // the stock the baskets drew from
  for (const need of terror ? DREADS : NEEDS) {
    const v = parts.needs[need] ?? 0, bname = NEED_BUILDING[need], b = ps.base.buildings[bname];
    const free = !terror && needFree(ps, need) && !!b && b.eff > 0;
    const items = servedItems(ps, need, free), counted: string[] = [], out: string[] = [];
    for (const i of items) {
      if (!i.goods.length) { counted.push(i.label); continue; }
      const ok = i.goods.filter(g => hasAccess(ps, m.id, g));
      const g = ok.find(x => left(x) > EPS);
      if (g) counted.push(`${goodGlyph(g)} ${i.label}${i.goods.length > 1 ? ` (${g})` : ''}`);
      else if (ok.length) { const w = ok.join('/'); out.push(`${w[0]!.toUpperCase()}${w.slice(1)} out`); }
    }
    let why: string | null = null;
    if (!b) why = `${bname} not built`;
    else if (b.eff <= 0) why = `${bname} dark (Prestige short)`;
    else if (!free && !needServing(ps, need)) why = `${bname} has no worker`;
    else if (v <= EPS) why = out[0] ?? (items.some(i => i.goods.length) ? `${terror ? 'their' : `${m.name}'s`} goods are off` : 'nothing reached them');
    if (why) whys[need] = why;
    const tip = why ? [why] : [...(free ? ['met free this week'] : []), ...counted, ...out];
    // D-1103 point 1264 (the designer: "merc morale / terror in rimwrold style shown, e.g., +10 warm bath (from <wood icon>) etc as
    // flavors"): a need that gave something is one row an item ("Hot bath", from 🪵 wood; "Linen", from 🧻 alone when the names match) and one
    // for the staff, scaled to add up to it
    // D-1103 point 1393 (the designer: "the merc screen should combine the food together, etc. for example, food: from <icon> <icon>
    // <icon>"): one row a need, from each good that gave something; each item's part (and the staff's) in the tip
    const its = v > EPS ? pu?.needParts?.[need] ?? [] : [], sum = its.reduce((a, x) => a + x.v, 0);
    if (its.length && sum > EPS) {
      const goods = [...new Set(its.flatMap(x => (x.good ? [x.good] : [])))], staff = its.some(x => !x.good);
      rows.push({ kind: 'need', need, label: needName(need), icon: NEED_GLYPH[need] ?? '•', value: v, goods,
        from: goods.length ? `${goods.map(goodGlyph).join(' ')}${staff ? ' and staff' : ''}` : staff ? 'staff' : undefined,
        tip: [...its.map(x => `${x.label} +${n1(x.v * v / sum)}${x.good ? ` (from ${x.good})` : ' (the staff\'s service)'}`), ...(free ? ['met free this week'] : []), ...out] });
      continue;
    }
    rows.push({ kind: 'need', need, label: needName(need), icon: NEED_GLYPH[need] ?? '•', value: v, tip });
  }
  // D-1067: the Morale buildings' staff serve the thralls too
  if (terror && (parts.needs.Service ?? 0) > EPS) rows.push({ kind: 'need', label: 'Staff service', icon: '🎭', value: parts.needs.Service!, tip: ['the Morale buildings\' staff serve the thralls as well as the mercs'] });
  for (const t of parts.traits) rows.push({ kind: 'trait', label: t.name, icon: traitGlyph(m.traits.find(x => x.name === t.name)?.kind ?? 'personality', t.name), value: t.v, tip: [`trait: ${t.v > 0 ? '+' : ''}${n1(t.v)} ${terror ? 'Terror' : 'Morale'}`] });
  // D-1123: each Morale moodlet (its points this week, faded, and the weeks it has left)
  for (const x of parts.moodlets) rows.push({ kind: 'moodlet', label: x.label, icon: x.morale > 0 ? '☺' : '☹', value: x.morale, tip: [`moodlet: ${P.moodlets.kinds[x.kind]?.morale != null ? `a fixed ${x.morale > 0 ? '+' : ''}${x.morale} Morale at every level` : `${x.points > 0 ? '+' : ''}${n1(x.points)} points (1% of the level's Morale each)`}${x.left == null ? ', while it lasts' : `, ${x.left} week${x.left === 1 ? '' : 's'} left, fading`}`] });
  if (Math.abs(parts.relic) >= 0.005) rows.push({ kind: 'relic', label: 'Relic', icon: RUNG_GLYPH.relic!, value: parts.relic, tip: ['the Morale mod of the relic it holds'] });
  // D-1063: the Control shortfall cuts every thrall's Terror to Control / Defiance
  if (terror && parts.control <= -0.005) rows.push({ kind: 'penalty', label: controlView(s).text, icon: '🔗', value: parts.control, tip: ['Control short: more Thrall masters (or their buildings\' Effectiveness) bring it back'] });
  if (parts.prestige <= -0.005) rows.push({ kind: 'penalty', label: 'Prestige short', icon: '◆', value: parts.prestige, tip: [`Prestige held is short of the Prestige in use: ${terror ? 'Terror' : 'Morale'} at held / in use`, 'more Prestige (Prestige buildings, rungs) brings it back'] }); // D-1103 point 1291
  // The designer, 2026-11-15: "change \"no food\" to \"no mess hall\" or osmething, its misleading": the penalty row names its cause
  // ("Mess Hall has no worker", "Tavern not built"), or that the need's goods ran out, never a bare "No Food"
  for (const x of parts.unmet) rows.push({ kind: 'penalty', label: whys[x.need] ?? `${x.need} goods ran out`, icon: NEED_GLYPH[x.need] ?? '•', value: x.v, tip: x.need === 'Food' ? ['no Food Morale this week', ...(whys.Food ? [whys.Food] : [])] : [`got none of its ${x.need} goods this week: all out`] });
  // D-1103 point 1264 (the designer: "make sure the non standard ones (eg events, relationship, relics, etc) are at the top, and the
  // standard ones (like needs) are below"): the moodlets, the relic and the traits first, then the needs item by item, then the penalties;
  // within each, "like in rimworld sorted by how severe": the biggest effect first, gain or loss (stable: needs keep their order among equals)
  const GROUP: Record<MoraleRow['kind'], number> = { moodlet: 0, relic: 1, trait: 2, need: 3, penalty: 4 };
  rows.sort((a, b) => GROUP[a.kind] - GROUP[b.kind] || Math.abs(b.value) - Math.abs(a.value));
  const g = levelGate(s, m);
  return { stat: g.stat, rows, total: parts.total, now: m.morale, level: m.level, need: g.need, short: g.need != null ? Math.max(0, round1(g.need - parts.total)) : 0, support: g.xp.support };
}

/** One source of the base's mean Morale (Terror): its mean over the units, and the units that get least from it. */
export interface MoraleBreakdownRow { kind: 'need' | 'traits' | 'relic' | 'penalty' | 'moodlet' | 'other'; label: string; icon: string; value: number; low: string[] }
export interface MoraleBreakdown {
  stat: 'Morale' | 'Terror';
  n: number;               // the units averaged
  now: number;             // the mean as last set at End week (the top bar's number: one decimal)
  after: number;           // the mean of moraleParts' totals: after this week as planned
  rows: MoraleBreakdownRow[]; // highest first, adding up to `after` (an 'Other' row last holds what moraleParts cannot split)
}
/**
 * D-0591 (the designer, 2026-11-14: "i still cant see morale breakdown like how i can see prestige brakdown"): the mean of every
 * merc's (thrall's) moraleParts as one row a source: each need (dread), Traits, the room (cell) relics, each unmet-need penalty
 * (averaged over all the units, so the rows add up). `low` names up to three units that get least from the source (a penalty:
 * the units that carry it). Always the week as planned, as moraleSources and the Needs dials are: the Needs screen is a planning
 * screen (listed in the plan phase only). Display only: the numbers are moraleParts'.
 */
export function moraleBreakdown(s: GameState, who: 'mercs' | 'thralls' = 'mercs'): MoraleBreakdown {
  const terror = who === 'thralls', units = terror ? s.roster.thralls : s.roster.mercs, n = units.length, stat = terror ? 'Terror' : 'Morale';
  if (!n) return { stat, n: 0, now: 0, after: 0, rows: [] };
  const ps = units.map(m => ({ m, p: moraleParts(s, m) }));
  const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / n;
  // the units below the best on this source, least first (all equal: nobody stands out)
  const least = (v: (p: MoraleParts) => number): string[] => {
    const xs = ps.map(x => ({ name: x.m.name, v: v(x.p) })), top = Math.max(...xs.map(x => x.v));
    return xs.filter(x => x.v < top - 0.005).sort((a, b) => a.v - b.v).slice(0, 3).map(x => x.name);
  };
  const rows: MoraleBreakdownRow[] = [];
  for (const need of terror ? DREADS : NEEDS) {
    const v = (p: MoraleParts): number => p.needs[need] ?? 0;
    rows.push({ kind: 'need', label: needName(need), icon: NEED_GLYPH[need] ?? '•', value: mean(ps.map(x => v(x.p))), low: least(v) });
  }
  const traits = (p: MoraleParts): number => p.traits.reduce((a, t) => a + t.v, 0);
  rows.push({ kind: 'traits', label: 'Traits', icon: TRAIT_KIND_GLYPH.personality!, value: mean(ps.map(x => traits(x.p))), low: least(traits) });
  rows.push({ kind: 'relic', label: 'Relics', icon: RUNG_GLYPH.relic!, value: mean(ps.map(x => x.p.relic)), low: least(p => p.relic) });
  if (terror) rows.push({ kind: 'penalty', label: controlView(s).text, icon: '🔗', value: mean(ps.map(x => x.p.control)), low: [] }); // D-1063
  if (ps.some(x => x.p.prestige <= -0.005)) rows.push({ kind: 'penalty', label: 'Prestige short', icon: '◆', value: mean(ps.map(x => x.p.prestige)), low: [] }); // D-1103 point 1291
  const mood = (p: MoraleParts): number => p.moodlets.reduce((a, x) => a + x.morale, 0); // D-1123
  if (!terror || ps.some(x => Math.abs(mood(x.p)) > 0.005)) rows.push({ kind: 'moodlet', label: 'Moodlets', icon: '☺', value: mean(ps.map(x => mood(x.p))), low: least(mood) }); // point 1536: the thralls' when they hold one
  const unmet = [...new Set(ps.flatMap(x => x.p.unmet.map(u => u.need)))];
  for (const need of unmet) {
    const v = (p: MoraleParts): number => p.unmet.find(u => u.need === need)?.v ?? 0;
    rows.push({ kind: 'penalty', label: `No ${need}`, icon: NEED_GLYPH[need] ?? '•', value: mean(ps.map(x => v(x.p))), low: ps.filter(x => v(x.p) < 0).slice(0, 3).map(x => x.m.name) });
  }
  const shown = rows.filter(r => r.kind === 'need' || Math.abs(r.value) >= 0.005).sort((a, b) => b.value - a.value); // stable: needs keep their order
  const after = mean(ps.map(x => x.p.total)), rest = after - shown.reduce((a, r) => a + r.value, 0);
  // a unit leaving this week keeps its own Morale (moraleParts' first branch), and setMorale rounds: the remainder, when it shows
  if (Math.abs(rest) >= 0.05) shown.push({ kind: 'other', label: 'Other', icon: '±', value: rest, low: [] });
  return { stat, n, now: round1(mean(units.map(m => m.morale))), after, rows: shown };
}

/** D-1103 point 1392: one bought need (dread) toggle: on, off, or partial (on, but not every unit gets its whole share), with its Morale. */
export interface NeedToggleRow {
  need: string; building: string; label: string; goods: string[]; tier: number;
  fixed: boolean;  // comes with the building (no toggle): never off
  state: 'on' | 'partial' | 'off';
  gives: number;   // the Morale (Terror) it adds this week as planned, the mean over the mercs (thralls): the breakdown's scale
  full: number;    // what it gives one unit that gets its whole share (its tier and spending level, at the building's and node's efficiency)
  got: number;     // the units that get their whole share
  some: number;    // the units that get part of it
  total: number;   // the units it serves
  why: string | null; // partial or off: why, in game words
}
/**
 * D-1103 point 1392 (the designer: "the morale screen should have a list of activated needs toggles (ie which ones are activated,
 * disabled, or partial)", "and how much each gives"): every need's (a thrall's dread's) items its building has (the bought toggles and the
 * tier-1 items that come with it, never off), after this week as planned
 * (the projection's item-by-item scores, consumeNeeds' needParts). Off: switched off on its building. Partial: on, but some units get
 * only part of it (a short good shared out) or none (their access off, its goods out, the building dark or unstaffed). Display only.
 */
export function needToggles(s: GameState, who: 'mercs' | 'thralls' = 'mercs'): NeedToggleRow[] {
  const p = projectWeek(s).projected, units = who === 'thralls' ? p.roster.thralls : p.roster.mercs, n = units.length, out: NeedToggleRow[] = [];
  for (const need of who === 'thralls' ? DREADS : NEEDS) {
    const bname = NEED_BUILDING[need], b = s.base.buildings[bname];
    if (!b) continue;
    const act = activeNodes(s, b), ne = nodeEffs(s, b), serving = (needFree(s, need) && b.eff > 0) || needServing(s, need);
    for (const i of needItems(need)) {
      if (i.node && !act[i.node]) continue; // not bought yet
      const lvl = i.goods.length ? Math.max(...i.goods.map(g => goodLevel(s, need, g, i.tier))) : i.tier;
      const vs = units.map(u => (u.needParts?.[need] ?? []).filter(x => x.label === i.label).reduce((a, x) => a + x.v, 0));
      const full = Math.max(itemPoints(need, lvl, i.tier) * (i.node ? ne[i.node] ?? 1 : 1) * b.eff, ...vs);
      const row = { need, building: bname, label: i.label, goods: i.goods, tier: i.tier, fixed: !i.node, full: round1(full) };
      if (i.node && b.toggles[i.node] === false) { out.push({ ...row, state: 'off', gives: 0, got: 0, some: 0, total: n, why: `switched off at the ${bname}` }); continue; }
      const got = vs.filter(v => v >= full - 0.01).length, some = vs.filter(v => v > EPS && v < full - 0.01).length, gives = n ? vs.reduce((a, v) => a + v, 0) / n : 0;
      const none = n - got - some, out0 = i.goods.length > 0 && i.goods.every(g => (p.stock[g] ?? 0) + (p.base.flows[g]?.used ?? 0) <= EPS);
      const why = got === n ? null : b.eff <= 0 ? `the ${bname} is dark (Prestige short)` : !serving ? `the ${bname} has no worker` : out0 ? `no ${i.goods.join(' or ')} in stock`
        : [some ? `${some} get part (the stock is short)` : null, none ? `${none} get none (access off or out)` : null].filter(Boolean).join(', ');
      out.push({ ...row, state: got === n ? 'on' : 'partial', gives, got, some, total: n, why });
    }
  }
  return out;
}

/** D-1103 point 1405: a need (dread) item the company does not have yet, its building unbuilt or its toggle not bought. */
export interface FutureNeedRow {
  need: string; building: string; label: string; goods: string[]; tier: number;
  full: number;   // what it gives one unit that gets its whole share: its own tier's points, the building at full efficiency
  how: string;    // what opens it, in game words
}
/**
 * D-1103 point 1405 (the designer: "the morale screen should have a way to preview future needs item for each. same with terror"): every
 * need's (a thrall's dread's) item not had yet, by need then tier: what it gives one unit whole (itemPoints at its own tier, the building
 * at full efficiency) and what opens it (build the building, raise it to the item's tier, buy the item). Display only.
 */
export function futureNeedItems(s: GameState, who: 'mercs' | 'thralls' = 'mercs'): FutureNeedRow[] {
  const out: FutureNeedRow[] = [];
  for (const need of who === 'thralls' ? DREADS : NEEDS) {
    const bname = NEED_BUILDING[need], b = s.base.buildings[bname], act = b ? activeNodes(s, b) : null;
    for (const i of needItems(need)) {
      if (b && (!i.node || act![i.node])) continue; // had: it came with the building, or it is bought
      const how = !b ? `build the ${bname}${i.tier > 1 ? `, raise it to tier ${i.tier}` : ''}${i.node ? `, buy ${i.label}` : ''}`
        : activeTier(act!) < i.tier ? `raise the ${bname} to tier ${i.tier}, buy ${i.label}` : `buy ${i.label} at the ${bname}`;
      out.push({ need, building: bname, label: i.label, goods: i.goods, tier: i.tier, full: round1(itemPoints(need, i.tier, i.tier)), how });
    }
  }
  return out;
}

export interface NeedScore {
  now: number;     // the mean score as last set at End week, over the mercs (a dread: the thralls)
  projected: number; // the same mean after this week as planned (moraleParts' scores; a unit that leaves this week keeps its own)
}
/** A need's (dread's) mean score now and after this week as planned: the Needs screen's dial (ui-language.md section 10.3). */
export function needScore(s: GameState, need: string): NeedScore {
  const units = (DREADS as readonly string[]).includes(need) ? s.roster.thralls : s.roster.mercs;
  const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  return { now: mean(units.map(m => m.needs[need] ?? 0)), projected: mean(units.map(m => moraleParts(s, m).needs[need] ?? 0)) };
}

export interface LevelSummary {
  ready: string[];                                                          // can level up now (the top bar's "▲N can level")
  blocked: { id: string; need: number; morale: number; projected: number }[]; // XP bar full, Morale (Terror) short of the next level
}
/** The mercs and thralls that can level now, and those whose full XP bar waits on Morale (Terror), each with the Morale it needs. */
export function levelSummary(s: GameState): LevelSummary {
  const ready: string[] = [], blocked: LevelSummary['blocked'] = [];
  for (const m of allUnits(s)) {
    const g = levelGate(s, m);
    if (g.ready) ready.push(m.id);
    else if (g.xpFull && g.need != null) blocked.push({ id: m.id, need: g.need, morale: g.morale, projected: g.projected });
  }
  return { ready, blocked };
}

// ------------------------------------------------------------ a building's one key number (ui-language.md section 6)

export type BuildingKind = 'goods' | 'prestige' | 'need' | 'service' | 'housing' | 'none';
export interface BuildingKey {
  name: string;
  kind: BuildingKind;         // 'none': not built
  icon: string;               // the key number's icon: the main good's, ◆, the need's, ⚒️ (work), 🛏️/⛓️ (rooms, cells)
  good?: string;              // a goods building: the good the icon stands for (the GUI draws its picture, D-1103 point 632)
  value: number;              // this week's projection in its unit: the top good's units (goods[0]), Prestige, work (need, service), rooms filled (housing)
  last: number;               // last week in the same unit
  wp: number;                 // this week's projected work (the building's output): buildingWp's wp
  base: number;               // ... its Base WP (what the workers' work and the building itself fill) and Effectiveness, wp = base × eff (D-0492)
  effMult: number;
  parts: WpPart[];            // ... and the lines that make them up, base first, for the tooltip
  workText: string;           // "work 2.8: base 2.4 x effectiveness 1.15" (housing: ''), the same words in the tile's tip, the card and the text UI
  cap?: number;               // housing: its beds (cells); slots is the Maid's places (D-1136)
  staffless: boolean;         // D-1103 point 1050: no worker Job: no work to show (the Warehouse, Arsenal and Reliquary show their Effectiveness, value, as ×E)
  goodsWhy?: string;          // D-1125: a gatherer the base's biome touches: "×1.10 goods: the base's biome, Forest (Hunter's Lodge +10%)" (the tip, the card, the text card)
  lastWp: number;             // last week's (buildingOutput)
  goods: { good: string; icon: string; units: number; last: number }[]; // a goods building's goods this week, most first (ticked goods it makes none of: 0)
  need: string | null;        // a need building's need (dread)
  serves: boolean | null;     // a need building: does it serve its need this week (staffed and running, or met free); else null
  workers: string[];          // the worker Job's workers
  slots: number;              // the worker Job's usable slots (housing: its rooms or cells)
  away: string[];             // workers away from the slots this week (the full squad, on loan, taught)
  idle: boolean;              // has a Job and nobody working this week
  short: string | null;       // the need it fails to serve this week, or null
  blocked: { good: string; icon: string; needs: string[]; icons: string[] }[]; // a goods building: each ticked good it skipped for short inputs this week, and those inputs
  eff?: number;               // the efficiency this week's work runs at, only when below 1
  tip: string[];              // the name, then last week, the workers, the efficiency
}

/** A building's work as one line: the figure, then its Base and its Effectiveness (D-0492: WP = Base WP x Effectiveness). */
export const workText = (w: { base: number; eff: number; wp: number }): string => `work ${figText(w.wp)}: base ${figText(w.base)} × effectiveness ${(Math.round(w.eff * 100) / 100).toFixed(2)}`;

/**
 * The card's one line on what feeds a building's work (D-0492, wp-model.md; D-0504): a Prestige building with nobody working holds no
 * Prestige (D-0666) and says a worker is needed (`add`: what the best free worker would add, from the card's assign choices); a Morale
 * building's goods feed its base and a worker adds to it; a thrall need's building serves with nobody in it (D-1063). null for the rest.
 */
export function workNote(k: BuildingKey, add: number | null = null): string | null {
  if (k.kind === 'prestige') return k.idle ? `Nobody works here, so it holds no Prestige: it needs a worker${add != null && add > 0 ? ` (+${figText(add)} work)` : ''}.` : null;
  if (k.kind === 'need') return (DREADS as readonly string[]).includes(k.need ?? '') ? `Serves with nobody in it; the goods fed to the thralls are their ${needName(k.need!)} Terror.` : `The goods the mercs use feed its base; a worker adds to it${add != null && add > 0 ? ` (+${figText(add)})` : ''}.`;
  return null;
}
/** What the best free worker would add to a building's work: the largest `wp` among its assign choices (the engine lists them best first), null with none. */
export function assignAdd(cs: readonly { cmd: { t: string; building?: string }; preview?: unknown }[], building: string): number | null {
  const ws = cs.filter(c => c.cmd.t === 'assign' && c.cmd.building === building).map(c => (c.preview as { wp?: number } | undefined)?.wp ?? 0);
  return ws.length ? Math.max(...ws) : null;
}

/** One work-point part as a tooltip line: "+1.2 Mira (Scribe work)", "+25% Switched-on goods (goods consumed for more output)", "×0.80 Prestige short (dimmed to 80%)". */
const partLine = (p: WpPart): string =>
  p.kind === 'base' ? `${p.value < 0 ? '−' + figText(-p.value) : '+' + figText(p.value)} ${p.label} (${p.source})` : p.label === 'Prestige short' ? `×${p.value.toFixed(2)} ${p.label} (${p.source})` : `+${Math.round(p.value * 100)}% ${p.label} (${p.source})`;

// ------------------------------------------------------------ production tiles (D-0549): the card's grid and its crop summary

/** One tile as both UIs show it: the plan's row (tiles.ts planTiles, from this week's projection), its caption bar and tip, and a text status. */
export interface TileCell extends TileRow { index: number; caption: string; tip: string[]; status: string }
/** One good's line in the production summary (the GUI's crop cards): tiles painted, this week's units, stock against target, inputs. */
export interface TileGood {
  good: string; icon: string; tiles: number; units: number; perTile: number; stock: number; target: number | null; inputs: { good: string; icon: string; have: number }[];
  ratio: string | null;      // the designer, 2026-11-15 ("should say the ratio"): what a unit eats, "1 flax → 1 linen" (alternatives joined by "or"); null: made from nothing
  gate: number;              // D-0552: the Job skill level its tiles need (1: none)
  gateText: string | null;   // "Cooking 3" (null: no gate)
  met: boolean;              // a present worker meets the gate
  picks: TilePick[];         // D-0871: its recipe tiles (one for a good with one way here); perTile above is the cheapest's
  floor: number;             // D-1103 point 1224 (Auto tiles II): its lower limit (0: none)
  prio: number;              // ... its priority among the goods below their lower limits (1 to autoPrioMax)
}
/** D-0871: one recipe tile a building may paint (the picker's row): its key, its name ("oil ← fish"), a full tile's units at its own work (D-0894), what a unit eats. */
export interface TilePick {
  key: string; good: string; label: string; icon: string; perTile: number; tiles: number;
  ratio: string | null;      // "1 fish → 1 oil"; null: made from nothing
  inputs: { good: string; icon: string; have: number }[];
  on: boolean;               // D-1103 point 1224: checked for this building's Auto planner (b.autoOff)
  gate: number; gateText: string | null; met: boolean;
}
export interface TileView {
  name: string;
  cells: TileCell[];
  goods: TileGood[];         // every good it may make now, in the building's order
  picks: TilePick[];         // D-0871: every recipe tile it may paint now (the goods' picks in order): the picker
  raw: number; used: number; unused: number; idle: number;
  price: number;             // the next tile's gold
  next: string | null;       // the paint a bought tile starts as, named (tileLabel); on Auto, AUTO_NEXT (D-1143: the planner repaints it this week)
  away: string[];            // its workers away this week (the GUI's ghost on idle tiles)
  skill: string | null;      // D-0552: its Job's skill ("Cooking"), the one its gates read
  best: number;              // ... the best present worker's level in it (0: nobody)
  spare: string;             // "0.6 (Bram: below Cooking 3)": the work left unused and whose ('' when none)
  warns: string[];
}
const pctText = (x: number): string => `${Math.round(x * 100)}%`;
/** The tiles' caption, tip and text status in game words (one place, both UIs). */
function tileCell(r: TileRow, i: number, b: BuildingState, skill: string | null, best: number): TileCell {
  const gt = r.gate && skill ? `${skill} ${r.gate}` : '';
  const lab = r.key ? tileLabel(r.key) : null, n = lab ? `${lab.charAt(0).toUpperCase()}${lab.slice(1)} tile` : 'Empty tile', tgt = r.good ? b.targets?.[r.good] : undefined;
  const needs = (r.needs ?? []).join(' and '), icons = (r.needs ?? []).map(goodGlyph).join('');
  const made = r.units > EPS ? ` · +${figText(r.units)} ${r.good}` : '';
  const [caption, tip, status]: [string, string, string] =
    r.state === 'empty' ? ['Empty', 'Tap to paint it', '(empty)']
      : r.state === 'worked' ? ['', `Worked: a full share of work${made}`, `100% +${figText(r.units)}`]
        : r.state === 'part' ? r.needs?.length ? [`⚠ Out of ${icons}`, `Ran out of ${needs} at ${pctText(r.share)}${made}`, `${pctText(r.share)} +${figText(r.units)} (out of ${needs})`]
          : ['', `The workers' work ran out here: ${pctText(r.share)}${made}`, `${pctText(r.share)} +${figText(r.units)}`]
          : r.state === 'target' ? ['✓ At target', `Reached its target ${tgt ?? ''} at ${pctText(r.share)}; the rest of the work moves on${made}`, `${pctText(r.share)} +${figText(r.units)} (reached target ${tgt ?? ''})`]
            : r.state === 'idle' ? ['No hands', 'No hands: add a worker, or paint this tile earlier in the grid', 'idle: no hands']
              : r.why === 'winter' ? ['❄ Winter', 'Winter: food crops rest; the work moves on', 'skipped: winter']
                : r.why === 'input' ? [`⚠ Needs ${icons}`, `Needs ${needs}: the work moves on`, `skipped: needs ${needs}`]
                  : r.why === 'target' ? ['✓ At target', `At its target ${tgt ?? ''}: the work moves on`, `skipped: at target ${tgt ?? ''}`]
                    : r.why === 'skill' ? [`Needs ${gt}`, `Needs ${gt}: nobody here has it (best here ${best}); the work moves on`, `skip: needs ${gt} (best here ${best})`]
                    : ['🔒 Not made', 'Not made here now (its upgrade is dark): paint it another good', 'skipped: not made now'];
  return { ...r, index: i, caption, tip: [n, tip, ...(gt && r.why !== 'skill' ? [`needs ${gt}`] : [])], status: `${gt ? `[${gt}] ` : ''}${status}` };
}
/**
 * D-0549: a production building's tiles this week as planned now (the projection's plan, so the buildings before it in the work order
 * have made and drawn), the production summary and the next tile's price: the Building card's grid, its crop cards and the text card.
 */
export function tileView(s: GameState, name: string): TileView | null {
  const b = s.base.buildings[name];
  if (!b || !isProduction(name)) return null;
  const p = projectWeek(s), w = p.projected.base.wp[name] ?? buildingWp(p.projected, name), plan = w.tiles;
  if (!plan) return null;
  const jobs = jobsOf(name), wi = jobs.findIndex(j => j.kind === 'worker'), skill = jobs[wi]?.skill ?? null;
  const present = wi < 0 ? [] : b.jobs[wi]!.workers.slice(0, activeSlots(activeNodes(s, b), wi, name)).filter(id => !p.gone.has(id)).map(id => allUnits(s).find(u => u.id === id)).filter((m): m is Merc => !!m);
  const lv = (m: Merc): number => (skill ? Math.round(skillLevel(m, skill as SkillName) * 10) / 10 : 0), best = Math.max(0, ...present.map(lv));
  const eff = w.eff * goodsMult(s, name), mods = boostMods(s, b), cells = plan.tiles.map((r, i) => tileCell(r, i, b, skill, best));
  const inputsOf = (xs: string[]): TilePick['inputs'] => [...new Set(xs)].map(x => ({ good: x, icon: goodGlyph(x), have: s.stock[x] ?? 0 }));
  const goods = unlockedGoods(s, b).map((g): TileGood => {
    const gate = tileGate(name, g), gateText = gate > 1 && skill ? `${skill} ${gate}` : null, met = gate <= 1 || best + 1e-9 >= gate;
    const picks = keysCheapFirst(name, g).map((key): TilePick => {
      const rc = tileRecipe(name, key) ?? [];
      return { key, good: g, label: tileLabel(key), icon: goodGlyph(g), perTile: tileYield(g, eff, (mods[g] ?? 0) * b.eff * goodsMult(s, name), rc), tiles: plan.tiles.filter(x => x.key === key).length,
        ratio: rc.length ? `${rc.map(x => `${figText(inputUnits(g, rc, x))} ${x}`).join(' + ')} → 1 ${g}` : null, inputs: inputsOf(rc), gate, gateText, met, on: autoKeyOn(b, key) }; // E-0363: each input at its share
    });
    return {
      gate, gateText, met, picks, floor: autoFloor(b, g), prio: autoPrio(b, g),
      good: g, icon: goodGlyph(g), tiles: plan.tiles.filter(x => x.good === g).length, units: plan.made[g] ?? 0, perTile: picks[0]!.perTile,
      stock: s.stock[g] ?? 0, target: b.targets?.[g] ?? null, inputs: inputsOf(recipesAt(name, g).flat()),
      ratio: recipesAt(name, g).length ? `${recipesAt(name, g).map(r => r.map(x => `${figText(inputUnits(g, r, x))} ${x}`).join(' + ')).join(' or ')} → 1 ${g}` : null,
    };
  });
  const away = wi < 0 ? [] : b.jobs[wi]!.workers.slice(0, activeSlots(activeNodes(s, b), wi, name)).filter(id => p.gone.has(id));
  // D-0552: the work left unused and whose: a worker below the lowest gate of the tiles left unworked, else no tile for it
  const open = plan.tiles.filter(x => x.good && (x.state === 'idle' || x.why === 'skill') && x.gate).map(x => x.gate!);
  const whose = Object.entries(plan.spare ?? {}).filter(([, v]) => v > 0.05).map(([id, v]) => {
    const m = present.find(u => u.id === id), g = open.filter(x => !m || lv(m) + 1e-9 < x).sort((x, y) => x - y)[0];
    return `${m?.name ?? id}${g && skill ? `: below ${skill} ${g}` : ': no tile'} ${figText(v)}`;
  });
  const spare = plan.unused > 0.05 ? `${figText(plan.unused)}${whose.length ? ` (${whose.join('; ')})` : ''}` : '';
  const warns = [
    ...(plan.unused > 0.05 ? [`${figText(plan.unused)} unused`] : []),
    ...(plan.idle ? [`${plan.idle} tile${plan.idle > 1 ? 's' : ''} idle: ${away.length ? `${away.map(id => allUnits(s).find(u => u.id === id)?.name ?? id).join(', ')} away` : 'no hands'}`] : []),
    ...(!plan.idle && plan.unused > 0.05 && !whose.some(x => x.includes('below')) ? ['no tile left to work: buy one, or repaint'] : []),
    ...(whose.some(x => x.includes('below')) ? [`below a gate: ${whose.filter(x => x.includes('below')).join('; ')}`] : []),
    ...(plan.tiles.some(r => r.why === 'winter') ? ['Winter: food crops rest'] : []),
  ];
  return { name, cells, goods, picks: goods.flatMap(g => g.picks), raw: plan.raw, used: plan.used, unused: plan.unused, idle: plan.idle, price: tilePrice(b), next: autoOn(s, b) ? AUTO_NEXT : lastGood(b) ? tileLabel(lastGood(b)!) : null, away, skill, best, spare, warns };
}

/** A production building's tile plan for this week as planned now. */
const weekPlanOf = (s: GameState, name: string): TilePlan | undefined => { const p = projectWeek(s); return (p.projected.base.wp[name] ?? buildingWp(p.projected, name)).tiles; };

/** D-1154: a production building whose work runs past its tiles this week (its projected tile plan's `unused`, as tileView reads it). */
export interface TileWaste {
  name: string;
  work: number; tiles: number; unused: number; // the workers' WP, its tiles, the WP no tile takes (round1)
  price: number;                               // the next tile's gold
  need: number;                                // D-1103 point 1153: the tiles it would take to use all the work (each tile takes one WP): the grid's ghost tiles
  skips: string[];                             // why tiles let work pass (skipWords): none when it simply has too few tiles
  short: string;                               // "0.6 WP unused: buy a tile" (a list's mark)
  text: string;                                // "2.6 WP of work, 2 tiles: 0.6 WP unused, buy a tile 12 g" (a tip, the card's line)
}
/** D-1154 (D-1103 point 636: "a clear indicator if a workplace needs more tile slots"): the work a production building's tiles leave unused this week, or null. Show only. */
export function tileWaste(s: GameState, name: string): TileWaste | null {
  const b = s.base.buildings[name];
  if (!b || !isProduction(name)) return null;
  const plan = weekPlanOf(s, name);
  if (!plan || plan.unused < 0.1 - 1e-9) return null; // a tenth of a tile or more: less is not worth a tile's gold to say (show only)
  const skips = skipWords(plan), work = round1(plan.raw), unused = round1(plan.unused), price = tilePrice(b), tiles = plan.tiles.length;
  const fix = skips.length ? `tiles skip (${skips.join(', ')}): buy a tile ${price} g or repaint` : `buy a tile ${price} g`;
  const need = Math.max(1, Math.ceil(plan.unused - 1e-6)); // point 1153: a tile takes one WP of work a week
  return { name, work, tiles, unused, price, need, skips, short: `${unused} WP unused: ${skips.length ? `tiles skip (${skips.join(', ')})` : 'buy a tile'}`, text: `${work} WP of work, ${tiles} tile${tiles === 1 ? '' : 's'}: ${unused} WP unused, ${fix}` };
}
/** D-1154: every production building wasting work this week, in base order (the week plan's warning, the End week preview). */
export const tileWastes = (s: GameState): TileWaste[] =>
  holdOrder(s).flatMap(name => { const w = tileWaste(s, name); return w ? [w] : []; });

/** Every missing tile at once (the End week popup's "Buy all tiles"): each building's count, the total and its gold, and how far the gold held goes. */
export interface MissingTiles { tiles: Record<string, number>; n: number; gold: number; canN: number; canGold: number }
/** D-1103 point 2165 (the designer: "in the "end week?" screen add a "buy all tiles" for all the missing tiles"): the tiles that would take this
 *  week's wasted work, a bought tile starting as buyTiles paints it. A building whose new tiles would only skip as its others do (a target
 *  reached, inputs short) is left out: it wants repainting. Null: no tile would help. */
export function missingTiles(s: GameState): MissingTiles | null {
  const wastes = tileWastes(s);
  if (!wastes.length) return null;
  const buildings = { ...s.base.buildings };
  for (const w of wastes) { const b = buildings[w.name]!, g = lastGood(b); buildings[w.name] = { ...b, tiles: [...b.tiles, ...Array.from({ length: w.need }, () => g)] }; }
  const t: GameState = { ...s, base: { ...s.base, buildings } }, out: MissingTiles = { tiles: {}, n: 0, gold: 0, canN: 0, canGold: 0 };
  for (const w of wastes) {
    const worked = (weekPlanOf(t, w.name)?.tiles ?? []).reduce((a, x, i) => (x.units > EPS ? i + 1 : a), 0), n = Math.max(0, worked - w.tiles);
    if (!n) continue;
    out.tiles[w.name] = n; out.n += n;
    let b = s.base.buildings[w.name]!, open = true;
    for (let k = 0; k < n; k++) {
      const g = tilePrice(b);
      out.gold += g; b = { ...b, tiles: [...b.tiles, null] };
      if (open && out.canGold + g <= s.gold) { out.canGold += g; out.canN++; } else open = false;
    }
  }
  return out.n ? out : null;
}

/** A building's key number for its tile and card: this week's projected output in its own unit, with last week's in the tip. */
export function buildingKey(s: GameState, name: string): BuildingKey {
  const b = s.base.buildings[name];
  if (!b) return { name, kind: 'none', icon: '', staffless: false, value: 0, last: 0, wp: 0, base: 0, effMult: 0, parts: [], workText: '', lastWp: 0, goods: [], need: null, serves: null, workers: [], slots: 0, away: [], idle: false, short: null, blocked: [], tip: [name] };
  const p = projectWeek(s), pb = p.projected.base;
  const need = NEED_OF[name] ?? null;
  const kind: BuildingKind = isHousing(name) ? 'housing' : isProduction(name) ? 'goods' : isPrestigeBuilding(name) ? 'prestige' : need ? 'need' : 'service';
  const jobs = jobsOf(name), wi = jobs.findIndex(j => j.kind === 'worker');
  const slots = wi >= 0 ? activeSlots(activeNodes(s, b), wi, name) : isHousing(name) ? b.rooms.length : 0; // D-1136: the Dormitory's Maid place
  const workers = wi < 0 ? [] : [...b.jobs[wi]!.workers];
  const inSlots = workers.slice(0, slots), away = inSlots.filter(id => p.gone.has(id)), working = inSlots.length - away.length;
  const w = pb.wp[name] ?? buildingWp(p.projected, name), wp = w.wp, lastWp = buildingOutput(s, name), ran = p.ranEff[name] ?? b.eff;
  let icon: string = RESOURCE_GLYPH.work, good: string | undefined, value = wp, last = lastWp, goods: BuildingKey['goods'] = [], serves: boolean | null = null;
  if (kind === 'goods') {
    const made = pb.made[name] ?? {}, before = s.base.made[name] ?? {}, unlocked = new Set(unlockedGoods(s, b));
    const names = [...new Set([...Object.keys(made), ...Object.keys(before), ...b.tiles.filter((k): k is string => !!k).map(tileGood).filter(g => unlocked.has(g))])];
    goods = names.map(g => ({ good: g, icon: goodGlyph(g), units: made[g] ?? 0, last: before[g] ?? 0 })).sort((x, y) => y.units - x.units || y.last - x.last);
    value = goods[0]?.units ?? 0; // the top good's units under its own icon; every good's are in goods[] (the tile's chip row)
    last = goods[0]?.last ?? 0;
    const k0 = b.tiles.find(k => k);
    good = goods[0]?.good ?? (k0 ? tileGood(k0) : BUILDINGS[name]?.base.goods[0]);
    icon = goodGlyph(good ?? '');
  } else if (kind === 'prestige') {
    icon = RESOURCE_GLYPH.prestige;
    value = pb.prestige.sources[name] ?? 0;
    last = s.base.prestige.sources[name] ?? 0;
  } else if (kind === 'need') {
    icon = NEED_GLYPH[need!] ?? RESOURCE_GLYPH.work;
    const nb = p.projected.base.buildings[name];
    serves = needServing(p.projected, need!) || (needFree(s, need!) && !!nb && nb.eff > 0); // D-0406: met free serves with nobody home
  } else if (kind === 'housing') {
    icon = name === 'Dormitory' ? RESOURCE_GLYPH.room : RESOURCE_GLYPH.cell;
    value = last = b.rooms.filter(r => r.occupant).length;
  }
  if (name === P.inventory.building) { icon = '📦'; value = last = Math.round(warehouseE(s) * 100) / 100; } // D-0968: its key number is its effectiveness on decay (no work)
  if (name === P.items.building) { icon = '🛡️'; value = last = Math.round(arsenalE(s) * 100) / 100; } // D-0978: its key number is its effectiveness on the items' goods (no work)
  if (name === RELIQUARY) { icon = '🏺'; value = last = Math.round(reliquaryE(s) * 100) / 100; } // D-1236: staffless; its key number is its Effectiveness on held relics' mods
  const idle = jobs.length > 0 && working === 0;
  const short = serves === false ? need : null;
  const blocked = kind === 'goods' ? blockedGoods(p.projected, name) : [];
  const unit = kind === 'goods' ? '' : kind === 'prestige' ? ' Prestige' : kind === 'housing' ? '' : ' work';
  const why = kind === 'goods' ? biomeWhy(s, name) : null;
  const tip = [
    name,
    kind === 'housing' ? `${value} of ${b.rooms.length} ${name === 'Dormitory' ? 'beds' : 'cells'} filled`
      : kind === 'goods' && goods.length > 1 ? `this week ${goods.map(g => `${g.icon} ${n1(g.units)}`).join(' · ')}` : `this week ${icon} ${n1(value)}${unit}`,
    ...(kind === 'housing' ? [] : [kind === 'goods' && goods.length > 1 ? `last week ${goods.map(g => `${g.icon} ${n1(g.last)}`).join(' · ')}` : `last week ${icon} ${n1(last)}${unit}`]),
    ...(kind === 'prestige' ? [`part of ${RESOURCE_GLYPH.prestige} held`] : []),
    ...(kind === 'housing' || name === GATE ? [] : [workText(w), ...w.parts.slice(0, 6).map(partLine)]),
    ...(why ? [why] : []), // D-1125: the base's biome on this gatherer's goods
    ...(jobs.length ? [`${working} of ${slots} working${away.length ? ` · ${away.length} away` : ''}`] : []),
    ...(ran < 1 - EPS ? [`efficiency ${Math.round(ran * 100)}%`] : []),
    ...(short ? [`${short} not served this week`] : []),
  ];
  return { name, kind, icon, staffless: wi < 0 && !isHousing(name), ...(isHousing(name) ? { cap: b.rooms.length } : {}), ...(good ? { good } : {}), value, last, wp, base: w.base, effMult: w.eff, parts: w.parts, ...(why ? { goodsWhy: why } : {}), workText: kind === 'housing' || (wi < 0 && !isHousing(name)) ? '' : workText(w), /* D-1103 point 1050: no work words where nobody works */ lastWp, goods, need, serves, workers, slots, away, idle, short, blocked, ...(ran < 1 - EPS ? { eff: ran } : {}), tip };
}

/**
 * The goods a production building stopped making for want of an input this week: produce's skip, read off the projection
 * (base.starved): a tile's good skipped with an input of every recipe short (D-0549, tiles.ts planTiles).
 * Its inputs: those short at that step in its recipe with the fewest short.
 */
function blockedGoods(projected: GameState, name: string): BuildingKey['blocked'] {
  return Object.entries(projected.base.starved?.[name] ?? {}).filter(([, needs]) => needs.length > 0)
    .map(([good, needs]) => ({ good, icon: goodGlyph(good), needs, icons: needs.map(goodGlyph) }));
}

// ------------------------------------------------------------ Prestige on its bar to the next rung (ui-language.md section 6)

export interface PrestigeRung { index: number; at: number; kind: RungKind; icon: string; reward: string; prize: boolean; paid: boolean; manpower: number; limit: number; standing?: string; tier?: number } // standing: D-1103 point 1452, the new standing paying it brings // manpower: what it adds to the limit; limit: the manpower limit once paid (D-0815)
export interface PrestigeBar {
  tier: { n: number; name: string; next: string | null }; // D-1103 point 1622: the Prestige tier now (the quests' and their foes' level), its name, and the next one in words
  open: boolean;              // libraryOpen: Prestige is shown at all
  held: number; inUse: number; free: number;
  projected: number;          // held after this week as planned (previewWeek's prestige.held)
  dims: { label: string; eff: number }[]; // the in-use entries the projection dims, with their efficiency
  rungs: PrestigeRung[];      // the last paid rung, the next, and the next two that bring a new standing (D-1103 point 1452; was two past the next)
  next: ReturnType<typeof nextRung>;
  grace: ReturnType<typeof graceView> & { coming: string | null }; // D-1103 point 612: the pool now ("grace 3/3") and the projected week's grace line (null: not short)
}
/** Prestige held, in use, free, the projection and the ladder's rungs around the next one (the top bar's track, the Prestige screen). */
export function prestigeBar(s: GameState): PrestigeBar {
  const pp = projectWeek(s).projected.base.prestige, paid = rungsPaid(s), inUse = prestigeInUse(s), rungs: PrestigeRung[] = [];
  // D-1103 point 1452 (the designer: "the prestige preview for future rewards in the prestige screen should display the ones that grant new
  // prestige tiers instead"): past the next rung, the rungs ahead shown are the next two that raise the company's standing
  const rises: number[] = [];
  for (let k = paid + 1; rises.length < 2 && k < paid + 400; k++) if (standingAt(k + 1).index > standingAt(k).index) rises.push(k);
  for (const k of [...new Set([Math.max(0, paid - 1), paid, ...rises])]) {
    const r = rungFor(s, k), up = standingAt(k + 1).index > standingAt(k).index;
    rungs.push({ index: k, at: r.at, kind: r.kind, icon: RUNG_GLYPH[r.kind] ?? RESOURCE_GLYPH.prestige, reward: rungReward(r, true), prize: r.prize, paid: k < paid, manpower: rungManpower(k), limit: limitAfter(k, s), ...(up ? { standing: standingAt(k + 1).name, tier: standingAt(k + 1).index + 1 } : {}) });
  }
  const now = standingOf(s), n = now.index + 1, up = tierAt(n + 1);
  return {
    tier: { n, name: now.name, next: up == null ? null : `Tier ${n + 1}, ${P.prestige.standings[n]![1]}, at ◆${up}` },
    open: libraryOpen(s), held: s.base.prestige.held, inUse, free: s.base.prestige.held - inUse, projected: pp.held,
    dims: pp.entries.filter(e => !e.disabled && e.eff < 1 - EPS).map(e => ({ label: e.label, eff: e.eff })), rungs, next: nextRung(s),
    grace: { ...graceView(s), coming: graceLine(projectWeek(s).projected) },
  };
}

// ------------------------------------------------------------ the Ladder view: every rung paid, Prestige held, the rungs ahead

/** One rung on the Ladder view. `standing`: the company's standing paying it brings, when it changes there (the section header). */
export interface LadderRow {
  index: number; at: number; kind: RungKind; icon: string; reward: string; prize: boolean;
  state: 'paid' | 'next' | 'ahead';
  week: number | null;     // a paid rung: the week it paid (null: not paid yet)
  left: number;            // Prestige held still needs to reach it (0 once paid)
  manpower: number; limit: number; // what it adds to the manpower limit, and the limit once it is paid (D-0815)
  standing: string | null; tier: number | null; // tier: D-1103 point 1603, the Prestige tier that standing is (its quests' level)
}
export interface LadderView {
  held: number; paid: number; standing: string;
  tier: number; nextTier: { tier: number; name: string; at: number; left: number } | null; tierText: string; // D-1103 point 1603: the tier now (the quests' level), the next one (null on the last open one), both in words
  locked: { from: number; to: number; first: string; last: string } | null; // the late game's tiers, shown locked
  used: number; limit: number;   // manpower used and the limit now
  manpower: ManpowerNext | null; // the next rung that adds manpower; null when none is left
  manpowerLater: { at: number; limit: number }[]; // D-1101 point 1: the manpower rungs after it (up to MANPOWER_AHEAD − 1): where, and the limit then
  rows: LadderRow[];             // every rung paid, oldest first, then the next and the ones ahead (at least to the next manpower rung)
  boxes: { at: number; text: string; paid: boolean }[]; // D-1099 point 4: the box rungs between them, paid or not
  summary: string;               // "Prestige held ◆24 · next rung ◆26 (2 to go) · next manpower: +2 at ◆98 (limit → 9)"
}
/** The rungs past the next one the Ladder view shows (more when the next rung that adds manpower is further). */
export const LADDER_AHEAD = 12;
/** D-1101 point 1: the manpower steps the Ladder names ahead: the next and the ones after it. */
export const MANPOWER_AHEAD = 3;
/** Both UIs' Ladder view (the Prestige screen's ladder, `show ladder`): the ladder's own data, read; no rule of its own. */
export function ladderView(s: GameState, ahead = LADDER_AHEAD): LadderView {
  const held = s.base.prestige.held, paid = rungsPaid(s), log = s.base.prestige.paidLog, mp = nextManpower(s);
  const last = Math.max(paid + ahead, mp ? mp.index : 0);
  const rows: LadderRow[] = [];
  for (let k = 0; k <= last; k++) {
    const r = rungFor(s, k), done = k < paid, before = standingAt(k), after = standingAt(k + 1);
    rows.push({
      index: k, at: r.at, kind: r.kind, icon: RUNG_GLYPH[r.kind] ?? RESOURCE_GLYPH.prestige, prize: r.prize,
      reward: `${done ? log[k]?.reward ?? rungReward(r) : rungReward(r, k === paid)}${after.index !== before.index ? ', brought by the tier\'s event' : ''}`, // point 1630; a gated prize's note with the next rung only (as nextRung)
      state: done ? 'paid' : k === paid ? 'next' : 'ahead', week: done ? log[k]?.week ?? null : null,
      left: done ? 0 : Math.max(0, r.at - held), manpower: rungManpower(k), limit: limitAfter(k, s),
      standing: after.index !== before.index ? after.name : null, tier: after.index !== before.index ? after.index + 1 : null,
    });
  }
  const next = rows[paid]!;
  const manpowerLater: { at: number; limit: number }[] = []; // D-1101 point 1 (the designer: "the limit is 12??? i dont see any further limit increase")
  for (let k = (mp?.index ?? Infinity) + 1, end = Math.max(paid, P.prestige.ladder.rungs.length) + 1; k < end && manpowerLater.length < MANPOWER_AHEAD - 1; k++)
    if (rungManpower(k) > 1e-9) manpowerLater.push({ at: rungAt(k), limit: limitAfter(k, s) });
  const later = manpowerLater.map(x => `${mpText(x.limit)} at ◆${x.at}`).join(', ');
  const summary = `Prestige held ◆${n1(held)} · next rung ◆${next.at} (${n1(next.left)} to go) · ${mp ? `next manpower: +${mpText(mp.adds)} at ◆${mp.at} (limit → ${mpText(mp.limit)})${later ? `, then ${later}` : ''}` : 'no more manpower on the ladder'}`;
  const boxes = boxRungs().map(b => ({ at: b.at, text: b.text, paid: b.index < boxesPaid(s) }));
  // D-1103 point 1603: the tier held now is the quests' level
  const now = standingOf(s), tier = now.index + 1, T = P.prestige.standings, L = P.prestige.lockedTiers, up = tierAt(tier + 1), best = standingAt(paid).index + 1;
  const nextTier = up == null ? null : { tier: tier + 1, name: T[tier]![1], at: up, left: Math.max(0, up - held) };
  const tierText = `Tier ${tier}, ${now.name}: quests are Lv ${tier}${best > tier ? ` (Prestige fell from tier ${best})` : ''}${nextTier ? ` · tier ${nextTier.tier}, ${nextTier.name}, at ◆${nextTier.at} (${n1(nextTier.left)} to go): quests Lv ${nextTier.tier}` : ''}`;
  const locked = L.length ? { from: T.length + 1, to: T.length + L.length, first: L[0]!, last: L[L.length - 1]! } : null;
  return { held, paid, standing: now.name, tier, nextTier, tierText, locked, used: manpowerUsed(s), limit: manpowerLimit(s), manpower: mp, manpowerLater, rows, boxes, summary };
}

// ------------------------------------------------------------ a cost as chips (ui-language.md section 3 "Cost")

/** One chip of a cost: the kit's Cost part (v5/src/web/kit/chips.tsx) takes these. `need` and `have` in the item's own unit. */
/** goods: the goods the icons stand for (D-1103 point 632: the GUI draws each one's picture, GoodIcon; icons stay the text UI's emoji). */
export interface CostItem { kind: 'gold' | 'prestige' | 'goods'; icons: string[]; goods?: string[]; need: number; have: number; short: boolean; tip: string[] }
const haveLine = (have: number, need: number, word = 'have'): string => `${word} ${n1(have)}${need > have + EPS ? ` · short ${n1(need - have)}` : ''}`;

/**
 * A cost as chips: Prestige (against free), gold, the materials (D-1136: each good in its units, its even share of the WP at the value
 * pay() draws it at), the seed good (its units against the stock; D-1103 point 617: short when the stock lacks it, never bought by the
 * purchase). Short as shortOf reads it.
 */
export function costView(s: GameState, c: Cost): CostItem[] {
  const out: CostItem[] = [];
  if (c.prestige) {
    const free = prestigeFree(s);
    out.push({ kind: 'prestige', icons: [RESOURCE_GLYPH.prestige], need: c.prestige, have: free, short: !prestigeCovers(c.prestige, free), tip: ['Prestige', haveLine(free, c.prestige, 'free')] });
  }
  if (c.gold > 0) out.push({ kind: 'gold', icons: [RESOURCE_GLYPH.gold], need: c.gold, have: s.gold, short: c.gold > s.gold, tip: ['Gold', haveLine(s.gold, c.gold)] });
  // D-1136 (FT-048): every material is required, each its even share of the WP: one chip a good, in its units
  if (c.wp > EPS && c.materials.length) for (const { good: g, units: need } of materialUnits(c)) {
    const have = s.stock[g] ?? 0;
    out.push({ kind: 'goods', icons: [goodGlyph(g)], goods: [g], need, have, short: need > have + EPS, tip: [g, haveLine(have, need)] });
  }
  return out;
}

// ------------------------------------------------------------ the Training Pit

/** The Training Pit's skill XP a week for each captive in a lesson (D-0428: the Trainers' work at home this week × P.captives.xpPerWp). */
export const pitXp = (s: GameState): number => { const l = lessonsOf(s, 'Training Pit').map(x => lessonStatus(s, x, undefined, false)).filter(x => x.teaching); return Math.round(l.reduce((a, x) => a + x.xpWeek, 0)); };

/** a star as the odds lines write it: "1½★" */
const starNum = (v: number): string => `${Math.floor(v)}${v % 1 ? '½' : ''}★`;

/** D-1103 point 1314 (the designer: "building menu on prestige buildings should tell what the special bonuses are"): a Prestige building's
 *  special (unique) bonus as the card shows it: the Effectiveness it adds now, its most, its share of the way (0 to 1), what it grows
 *  with and where that stands. Null for any other building. */
export function specialBonus(s: GameState, name: string): { eff: number; max: number; share: number; grows: string; now: string } | null {
  const u = isPrestigeBuilding(name) ? uniqueBonus(s, name) : null;
  if (!u) return null;
  const max = name === 'Guild Hall' || name === 'Colosseum' ? P.prestige.bonusPairEff : P.prestige.bonusEff;
  return { eff: u.eff, max, share: Math.min(1, u.eff / max), grows: u.words, now: u.now };
}
const pct1 = (x: number): string => `${Math.round(x * 1000) / 10}%`;

/**
 * The designer, 2026-11-15 ("inn should explain what WP does"; D-0664: a number's rule is shown in the open): what a service
 * building's work buys, in plain lines both UIs print. The Inn and the Market turn work into the quality star of what turns up
 * (P.quest.innRows: one row a point of work above 1), never into more of it; the Infirmary says how its beds heal (D-0671). null for a building whose work is its own number.
 */
export function workDoes(s: GameState, name: string): string[] | null {
  // the designer (2026-11-20): what a merc need building's Effectiveness does (it was read as raising the goods items)
  const staffNote = (need: string): string => `Effectiveness raises the staff's ${needName(need)} service, shared by every merc and thrall. The goods it serves give their own Morale, whatever the Effectiveness.`;
  if (name === 'Infirmary') return ['A bed heals one injury a week for its fee. The Doctor serves Medicine.', staffNote('Medicine')]; // D-0671
  { const need = NEED_OF[name]; if (need && !(DREADS as readonly string[]).includes(need) && hasWorkerJob(name)) return [staffNote(need)]; }
  // The designer, 2026-11-15: "buildings like market, training grounds, contract office should explain what WP does" (D-0664)
  const pc0 = (x: number): string => `${Math.round(x * 100)}%`;
  if (name === 'Training Ground' || name === 'Training Pit') return [ // D-1094 points 30, 32, 36a; D-1096 points 22, 40 (captives.md section 3)
    `One trainee at a time${name === 'Training Pit' ? ' (a captive or a thrall)' : ' (a merc)'}; a second Trainer place opens at tier 3. A Trainer works at the skill it teaches${name === 'Training Pit' ? ' (a captive\'s Obedience on Intimidation)' : ''}, and its work becomes ${P.training.xpPerWp} skill XP a week for every point, up to its own level in that skill.`,
    ...(name === 'Training Pit' ? [`Every captive request asks Obedience at its level (a thrall has none). It also makes a captive a thrall (a Trainer with any Intimidation, 1 week) or wins it over as a merc (any Trainer, more weeks). This week's lessons: ${pitXp(s)} skill XP.`] : ['More work teaches faster; two Trainers on one trainee add their XP.']),
  ];
  if (name === GATE) { // D-1103 point 1826: fixed, staffed by nobody
    const t = s.base.buildings[GATE]?.tier ?? 1, next = t < P.prestige.gate.length ? gatePrestige(t + 1) - gatePrestige(t) : 0;
    return [`It gives ${gatePrestige(t)} Prestige by itself, with nobody at work.${next ? ` The next step gives ${next} more.` : ''}`];
  }
  if (isPrestigeBuilding(name)) { const b = specialBonus(s, name); if (b) return [ // D-1103 point 1181; point 1314: "special bonus", the designer's word
    `Special bonus: +${pct1(b.eff)} Effectiveness (more Prestige from its work), growing with ${b.grows}: ${b.now} (+${pct1(b.max)} at the most).`] ; }
  if (name === 'Contracts Office') {
    return [ // D-1019, D-1035; D-1096 point 38: no Job
      "The office's Effectiveness raises what every offer pays over its worth; the Second Offer upgrade (tier 2) adds a second side quest.", // D-1103 point 1164
      `${payRule(s)}.`,
    ];
  }
  if (name === "Broker's Hall") return [ // D-1094 point 25
    `Its Handlers train the captives' Obedience, one at a time, the cheapest first: a captive worth X gold needs X / ${P.base.wpToGold} WP. Now ${round1(hallWork(s))} WP a week (its Effectiveness +${pc0(buildingEff(s, name))} raises it; the goods on its switches raise that). Fully trained, a captive sells at its whole price at the Captive Market.`, // FT-109
    `Side quests ask for a fully trained captive with a skill at a least star (up to ${starText(askCap(s))} now), a harder one a trait too; they pay its price x${P.broker.mult} (x${P.broker.harderMult} harder) + ${brokerBonus(s)} gold.`,
  ];
  if (name === 'War Room') {
    return [ // D-1019
      "The War Room's Effectiveness raises what every quest pays, never how many are offered.",
      // D-1103 point 1014: rowPay: the level's Effectiveness, x the War Room's own over the tier steps the level expects
      (() => { const L = worldLevel(s), e = buildingEff(s, name), t = stepTarget(L);
        return `A quest pays for its squad's work at the quest's level, and for the items a fitting pack takes, scaled by the War Room against the tier steps that level expects. Now at Threat Lv ${L}: its +${pc0(e)} against +${pc0(t)}, ×${(rowPay(L, e) / rowPay(L, t)).toFixed(2)} on next week's quests.`; })(),
    ];
  }
  if (name === RELIQUARY) return [ // D-1236, D-1237: staffless, as the Warehouse
    `No job. Built, it opens the Relic menu and the orbs. Its Effectiveness multiplies every held relic's mods: now ×${Math.round(reliquaryE(s) * 100) / 100} (+${Math.round(P.base.tierStepMod * 100)}% a tier step).`,
    `The hunt: pick a relic and a skill mod; it spends reroll orbs on that relic until the mod lands at the relic's star or more.`,
  ];
  if (name === 'Inn' || name === CAPTIVE_MARKET) { // D-1103 point 1499: one ticket a staffed week, the best of N rolls, N = the staff's work x the Effectiveness over a Lv 1 merc's
    const n = ticketRolls(projectedState(s), name) /* D-1175: this week's plan */, star = (k: number): string => `${Math.floor(k)}${k % 1 ? '½' : ''}★`;
    const pcx = (x: number): string => `${x >= 0.01 ? Math.round(x * 1000) / 10 : Math.round(x * 10000) / 100}%`;
    const job = name === 'Inn' ? 'Recruiter' : 'Trafficker';
    return [
      name === 'Inn' ? `One recruit Unknown a staffed week, free. Its star is the best of as many rolls as the ${job}s' work times the Inn's Effectiveness (a Lv 1 ${job}: one roll): more and better ${job}s, a rarer Unknown.`
        : `One captive Unknown a staffed week (once the pens stand), free: the best of as many rolls as the ${job}s' work times its Effectiveness. Built, a fully trained captive sells here at its whole price.`,
      ...(n > 0 ? [`${Math.round(n * 10) / 10} rolls this week, as planned (Effectiveness +${pc0(buildingEff(projectedState(s), name))}): ${bestOfOdds(n).filter(([, p]) => p >= 0.0001).map(([st, p]) => `${star(st)} ${pcx(p)}`).join(', ')}.`]
        : [`No ${job} at work this week: no Unknown.`]),
      ...looksLines(s, name),
      // FT-109 item 9: the Captive Market's screen shows the Broker's Hall's open side quests, so its Wanted notice can match them
      ...(name === CAPTIVE_MARKET ? openRequests(s).map(({ r, n }) => `Broker's Hall side quest ${n}: ${r.client} wants ${requestAskText(r)} (through week ${r.until}).`) : []),
    ];
  }
  if (name !== 'Market') return null;
  // D-1138 (FT-049): the stall sells goods only, in any amount; building the Market opens T1 Food and Drink and T1 Materials, each other
  // family's tier its own upgrade
  const fams = stallFamilies(s), open = fams.filter(f => f.open), shut = fams.filter(f => !f.open);
  return [
    `Goods only, in any amount, at ${P.quest.goodsMarkup.map(x => `${x}x`).join(' / ')} their value by tier (${P.calendar.marketShut ? `closed in winter; its T4 ${P.calendar.winterStall.label} sells then at x${P.calendar.winterStall.mult}` : `food x${P.calendar.winterFoodMult} in winter`}). Each upgrade opens a family's goods of its tier.`,
    `Open: ${open.map(f => `${f.family} T${f.tier}`).join(', ') || 'nothing (build the Market)'}.`,
    ...(shut.length ? [`Locked: ${shut.map(f => `${f.family} T${f.tier}`).join(', ')} (each opens with its own stall upgrade on the Market's research).`] : []),
  ];
}


// ------------------------------------------------------------ the goods breakdown (D-0740)

export interface GoodsCard {
  good: string; glyph: string; stock: number; after: number; net: number;
  made: FlowLine[]; used: FlowLine[]; short: FlowLine[]; // largest first; `short`: what went without for want of this good
  weeks: number | null; low: boolean; netText: string;   // "= +0.8 a week", "= −1.6 a week: lasts 2 weeks", "= −3 a week: runs out this week"
}
export interface GoodsBreakdown { running: GoodsCard[]; moving: GoodsCard[]; idle: GoodsCard[] }
/** A flow figure with its sign ("+2.4", "−1.6"); a small one keeps two decimals, never "+0". */
export const flowFig = (x: number): string => `${x < 0 ? '−' : '+'}${Math.abs(x) >= 0.095 ? n1(Math.abs(x)) : Math.abs(x).toFixed(2)}`;
/**
 * D-0740 (the designer: "need a screen that explains what goods are consumed each week and by what and by how much"): each good's
 * week as its lines, from the projection's flowLines (base/week.ts writes one wherever it adds to `flows`, so they sum to stockView's
 * made and used): who made it, who used it, how much, the net and how long the stock lasts. Groups: `running` (out, low within
 * P.food.lowWeeks, or short for something this week), soonest first; `moving` (any other flow), stockView's order; `idle` (stock,
 * nothing made or used). Quest drops, the Market and contracts are not in the week's projection and are not lines.
 */
export function goodsBreakdown(s: GameState, expected: WeekPreview = previewWeek(s)): GoodsBreakdown {
  const ls = projectedState(s).base.flowLines ?? [], { goods } = stockView(s, expected);
  const by = new Map<string, FlowLine[]>();
  for (const l of ls) by.set(l.good, [...(by.get(l.good) ?? []), l]);
  const seen = new Set(goods.map(g => g.good));
  const rows = [...goods.map(g => ({ good: g.good, stock: g.stock, after: g.after, net: g.net, weeks: g.weeks, low: g.low })),
    ...[...by.keys()].filter(g => !seen.has(g)).map(g => ({ good: g, stock: s.stock[g] ?? 0, after: s.stock[g] ?? 0, net: 0, weeks: null, low: true }))];
  const big = (a: FlowLine, b: FlowLine): number => Math.abs(b.amount) - Math.abs(a.amount);
  const cards = rows.map((g): GoodsCard => {
    const xs = by.get(g.good) ?? [];
    const lasts = g.weeks == null ? '' : g.weeks < 1 || g.after < 0.05 ? ': runs out this week' : `: lasts ${g.weeks} week${g.weeks === 1 ? '' : 's'}`;
    return {
      ...g, glyph: goodGlyph(g.good),
      made: xs.filter(l => l.amount > EPS).sort(big), used: xs.filter(l => l.amount < -EPS).sort(big), short: xs.filter(l => l.short),
      netText: Math.abs(g.net) < 0.005 ? '= no change' : `= ${flowFig(g.net)} a week${lasts}`,
    };
  });
  const flows = (c: GoodsCard): boolean => c.made.length + c.used.length + c.short.length > 0;
  const running = cards.filter(c => flows(c) && (c.low || c.short.length)).sort((a, b) => (a.weeks ?? 99) - (b.weeks ?? 99) || a.good.localeCompare(b.good));
  return { running, moving: cards.filter(c => flows(c) && !running.includes(c)), idle: cards.filter(c => !flows(c)) };
}
/** D-1103 point 1113 (the designer: "it hsould very critically show the goods plus/minus produced there"): a building's goods this
 *  week, from the projection's flowLines with this building as `who`: each good it makes (+) and uses (−), its stock now, and the reason
 *  when a draw came up short; largest first. Empty for a building with no flows. */
export interface BuildingFlow { good: string; made: number; used: number; net: number; stock: number; short: string | null }
export function buildingFlows(s: GameState, name: string): BuildingFlow[] {
  const by = new Map<string, BuildingFlow>();
  for (const l of projectedState(s).base.flowLines ?? []) {
    if (l.who !== name) continue;
    const x = by.get(l.good) ?? { good: l.good, made: 0, used: 0, net: 0, stock: s.stock[l.good] ?? 0, short: null };
    if (l.amount > 0) x.made += l.amount; else x.used -= l.amount;
    x.net = x.made - x.used;
    if (l.short) x.short = l.short;
    by.set(l.good, x);
  }
  return [...by.values()].filter(x => x.made > EPS || x.used > EPS || x.short).sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || a.good.localeCompare(b.good));
}
/** The same as one line (the text UI's building card): "This week here: +10.5 vegetables, −1.2 water (short: ...)". */
export const buildingFlowsText = (fs: BuildingFlow[]): string => (fs.length ? `This week here: ${fs.map(x => `${x.made > EPS ? flowFig(x.made) : ''}${x.made > EPS && x.used > EPS ? '/' : ''}${x.used > EPS ? flowFig(-x.used) : ''}${!x.made && !x.used ? '0' : ''} ${x.good}${x.short ? ` (short: ${x.short})` : ''}`).join(', ')}` : '');

/** D-1103 point 1419: a good's detail (the designer: "goods should be clickable into a goods detail screen where you can see where its
 *  produced and used"): what makes it (each building that does, built or not, and what each recipe takes), what uses it (the recipes that
 *  take it, the need and dread items that draw it, the battle items made of it), and its week (goodsBreakdown's card). Display only. */
export interface GoodInfo {
  good: string; tier: number; value: number; stock: number; raw: boolean;
  makers: { building: string; built: boolean; gathered: boolean; inputs: string[][] }[];
  users: { kind: 'recipe' | 'need' | 'item' | 'toggle'; label: string; building?: string; makes?: string; need?: string; had: boolean }[];
  week: GoodsCard | null;
}
export function goodInfo(s: GameState, good: string): GoodInfo {
  const d = GOODS[good], built = (b: string): boolean => !!s.base.buildings[b];
  const makers = (d?.sources ?? []).map(x => ({ building: x.building, built: built(x.building), gathered: x.gathered, inputs: x.recipes.filter(r => r.length) }));
  const users: GoodInfo['users'] = [];
  for (const [g, gd] of Object.entries(GOODS)) for (const src of gd.sources) if (src.recipes.some(r => r.includes(good))) users.push({ kind: 'recipe', label: g, building: src.building, makes: g, had: built(src.building) });
  for (const need of [...NEEDS, ...DREADS] as string[]) for (const i of needItems(need)) if (i.goods.includes(good)) {
    const b = NEED_BUILDING[need as keyof typeof NEED_BUILDING], bb = s.base.buildings[b];
    users.push({ kind: 'need', label: i.label, need, building: b, had: !!bb && (!i.node || !!activeNodes(s, bb)[i.node]) });
  }
  for (const it of BATTLE_ITEMS) if (it.goods.includes(good)) users.push({ kind: 'item', label: it.name, building: 'Arsenal', had: unlockedItems(s).some(x => x.id === it.id) });
  // D-1103 point 1430 (the designer: "the "used by" doesnt have toggles? on goods?"): each building's output toggle that draws it (bought: had)
  for (const bname of Object.keys(BUILDINGS)) for (const n of treeOf(bname)) if (n.kind === 'toggle' && !n.item && n.consumes?.includes(good)) {
    const bb = s.base.buildings[bname];
    users.push({ kind: 'toggle', label: n.label, building: bname, had: !!bb && !!activeNodes(s, bb)[n.id] });
  }
  const b = goodsBreakdown(s), week = [...b.running, ...b.moving, ...b.idle].find(c => c.good === good) ?? null;
  return { good, tier: d?.tier ?? 1, value: goodValue(good), stock: s.stock[good] ?? 0, raw: !!d?.raw, makers, users, week };
}

/** D-1103 point 1419: a good's detail as text (the text UI's `good <name>`, parity with the GUI's good card). */
export function goodInfoText(i: GoodInfo): string[] {
  const shut = (had: boolean): string => (had ? '' : ' (not had yet)');
  return [
    `${i.good}: tier ${i.tier}${i.raw ? ', raw' : ''}, worth ${n1(i.value)} WP, ${n1(i.stock)} in stock`,
    'Made at:', ...(i.makers.length ? i.makers.map(m => `  ${m.building}${m.built ? '' : ' (not built)'}: ${m.gathered || !m.inputs.length ? 'gathered' : `from ${m.inputs.map(r => r.join(' + ')).join(' or ')}`}`) : ['  not made (quests, the Market, contracts)']),
    'Used by:', ...(i.users.length ? i.users.map(u => `  ${u.kind === 'recipe' ? `to make ${u.makes} at the ${u.building}${shut(u.had)}` : u.kind === 'toggle' ? `toggle: ${u.label} at the ${u.building}${shut(u.had)}` : u.kind === 'need' ? `${needName(u.need!)}: ${u.label} at the ${u.building}${shut(u.had)}` : `battle item: ${u.label}${u.had ? '' : ' (locked)'}`}`) : ['  nothing']),
    ...(i.week && i.week.made.length + i.week.used.length + i.week.short.length ? ['This week:', `  ${goodsCardText(i.week)}`] : []),
  ];
}

/** D-0740: a good's card as one text block (the text UI): "wheat 14.9: +2.4 Farm (3 Farmers on 4 wheat tiles) −1.2 Mess Hall (Food for 9 mercs) = +1.2 a week". */
export function goodsCardText(c: GoodsCard): string {
  const line = (l: FlowLine): string => `${flowFig(l.amount)} ${l.who} (${l.how})`;
  const parts = [...c.made, ...c.used].map(line);
  return `${c.good} ${n1(c.stock)}: ${parts.join(' ') || (c.short.length ? 'none to draw' : 'nothing made or used')} ${c.netText}${c.short.length ? ` · SHORT: ${c.short.map(l => `${l.short} (${l.who})`).join('; ')}` : ''}`;
}

// ------------------------------------------------------------ D-1020: the skills each unit trained (quest-finished and end-week screens)

/** D-1020: a skill XP source's icon and words (one, many). */
export const XP_WHY: Record<SkillXpWhy, { icon: string; one: string; many: string }> = {
  fight: { icon: '⚔', one: 'fight', many: 'fights' }, check: { icon: '🎲', one: 'check', many: 'checks' }, work: { icon: '🔨', one: 'work', many: 'work' },
  lesson: { icon: '🎓', one: 'lesson', many: 'lessons' }, loan: { icon: '🤝', one: 'loan', many: 'loans' }, item: { icon: '🧪', one: 'item', many: 'items' }, pit: { icon: '🎯', one: 'Pit lesson', many: 'Pit lessons' },
};
/** D-1020: one skill's week as the screens say it: the gain ('+10' or 'no XP'), the sources ('2 fights, check'), the level-up, the bar, the note. */
export interface SkillXpView {
  skill: string; gain: string; got: boolean; why: { k: SkillXpWhy; icon: string; text: string }[]; whyText: string;
  up: { from: number; to: number } | null; xp: number; need: number | null; note: string | null; warn: boolean;
  /** D-1103 point 751 ("in addition to things like '+4.4' leadership exp, also tell us the percentage"): the gain as a share of the
   *  XP the skill's level needs (`pct`, whole percent) and the bar's fill (`fill`); null at the top level (no need). */
  pct: number | null; fill: number | null;
}
/** D-1103 point 751: `n` as a whole percent of the XP a level needs (the engine's need), null when there is none. */
export const xpPct = (n: number, need: number | null | undefined): number | null => (need ? Math.round((n / need) * 100) : null);
export interface SkillXpGroup { unit: string; name: string; rows: SkillXpView[] }
export function skillXpView(r: ReportSkillXp): SkillXpView {
  const got = r.gained >= 0.05, up = r.level > r.from ? { from: r.from, to: r.level } : null;
  const why = (Object.keys(r.why) as SkillXpWhy[]).map(k => { const n = r.why[k]!, w = XP_WHY[k]; return { k, icon: w.icon, text: n > 1 ? `${n} ${w.many}` : w.one }; });
  const note = [r.stop, r.slowed && got ? 'slowed past its ★ cap' : null].filter(Boolean).join('; ') || null; // the gain already says 'no XP'
  return {
    skill: r.skill, gain: got ? `+${round1(r.gained)}` : up ? '' : 'no XP', got, why, whyText: why.map(w => w.text).join(', ') || (up ? 'XP it had banked' : ''),
    up, xp: r.xp, need: r.need, note, warn: !!r.stop, pct: got ? xpPct(r.gained, r.need) : null, fill: xpPct(Math.min(r.xp, r.need ?? r.xp), r.need),
  };
}
/** D-1020: the report's skill XP grouped by unit (mercs, then thralls, in roster order), `only` those units (the quest's squad). */
export function skillXpGroups(s: GameState, only?: readonly string[]): SkillXpGroup[] {
  const rows = s.report?.skillXp ?? [];
  return [...s.roster.mercs, ...s.roster.thralls].filter(m => !only || only.includes(m.id)).flatMap(m => {
    const mine = rows.filter(x => x.unit === m.id);
    return mine.length ? [{ unit: m.id, name: m.name, rows: mine.map(skillXpView) }] : [];
  });
}
/** D-1020: one skill's week in a line: 'Two-Handed +10 (2 fights) ▲ Lv 4 → 5, 12/60'; 'Athletics no XP (fight) [Morale supports Lv 5]'. */
export function skillXpText(v: SkillXpView): string {
  const bar = v.need == null ? '' : `, ${Math.round(v.xp)}/${v.need}${v.fill != null ? ` (${v.fill}%)` : ''}`;
  return `${v.skill}${v.gain ? ` ${v.gain}${v.pct != null ? ` (+${v.pct}%)` : ''}` : ''}${v.whyText ? ` (${v.whyText})` : ''}${v.up ? ` ▲ Lv ${v.up.from} → ${v.up.to}` : ''}${v.got || v.up ? bar : ''}${v.note ? ` [${v.note}]` : ''}`;
}
/** D-1020: the rule in one line, for the quest-finished screen. */
export const QUEST_XP_RULE = 'A quest trains only what it used: each fight, the skill each fighter attacks with; each check, its skill for the one who took it.';

// ------------------------------------------------------------ Quarters: a merc's own goods (D-1103 points 538-540, 594-595; D-1136)

/** One of a merc's own Quarters goods: its tier, whether the Dormitory serves that tier's goods now (its fixed item bought and lit),
 *  whether the stock holds it (an extra is drawn only then) and whether the merc has it ticked. Both UIs' merc cards read it. */
export interface QuartersPick { tier: number; good: string; icon: string; open: boolean; held: boolean; on: boolean; why?: string } // why: D-1103 point 1041's flavor
export function quartersPicks(s: GameState, m: Merc): QuartersPick[] {
  if (m.thrall || m.captive) return [];
  const d = s.base.buildings.Dormitory, act = d ? activeNodes(s, d) : {};
  const node = (t: number): string | null => needItems('Quarters').find(i => i.tier === t && i.node)?.node ?? null;
  return [2, 3, 4].flatMap(t => (m.quarters?.[t] ?? []).map(good => ({
    tier: t, good, icon: goodGlyph(good), open: !!node(t) && (act[node(t)!] ?? 0) > 0 && (act[OWN_NODE(t)] ?? 0) > 0, /* D-1103 point 959 */ held: (s.stock[good] ?? 0) > 1e-9, on: hasAccess(s, m.id, good), ...(m.quartersWhy?.[good] ? { why: m.quartersWhy[good] } : {}),
  })));
}
/** The picks in words, both UIs: "T2 rugs, candles · T3 velvet (in stock), cage · T4 ...", with what serves them. */
export function quartersText(s: GameState, m: Merc): string {
  const ps = quartersPicks(s, m);
  if (!ps.length) return '';
  const tier = (t: number): string => `T${t} ${ps.filter(p => p.tier === t).map(p => `${p.good}${p.why ? ` (${p.why})` : ''}${!p.on ? ' (off)' : p.open && p.held ? ' (served)' : p.held ? ' (in stock)' : ''}`).join(', ')}`;
  return `${[2, 3, 4].map(tier).join(' · ')} (extras beside the Dormitory's own goods: each served once the Dormitory has its tier's goods and its own comforts, while the stock holds it)`;
}
