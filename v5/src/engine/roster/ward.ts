// engine/roster/ward: the Captive Yard's Warden and its Captive place (D-0857, D-0859; design/mercs.md "Captives and thralls").
// The Yard's tier-1 Interrogation Room (WARD_NODE, a named upgrade the player clicks, D-0799) opens the Warden place (the Yard's
// 'warden' Job, mercs only) and the Captive place beside it (s.roster.ward, as the Forge's Material place is s.roster.draft). The
// captive stays in the pens. Its order is break (to a thrall; the Warden works at Intimidation) or win over (to a merc; Negotiation).
// Its Resistance is P.captives.resistance by its unit star (the old Forge need table), x P.captives.winOverMult to win over. Each week the Warden
// works it at home: share = work / Resistance (at most 1), weeks = 1 + P.captives.slope x (1 - share), progress += 1 / weeks; it
// converts at 1, into a free cell (a thrall) or a free Dormitory room (a merc), else it waits locked. Under P.captives.minShare the
// place refuses it. D-0859: while a captive sits there with its order, both are locked (the Warden stays home; the captive is not
// sold); one unlock frees both and the progress goes to 0. Also D-0857 point 1: a thrall goes back to the pens, free.
//
// Choice ids (ARCHITECTURE.md "Choice ids"), on `pens` and the Yard's card: `bk<captive id number>` break, `wo<captive id number>`
// win over, `ulk` unlock; `pb<thrall id number>` sends a thrall back to the pens (on `pens` and the thrall's card).
// Hook contract as in index.ts: commands get the state step() cloned; nothing here draws from s.rng.

import { P } from '../params';
import { JOBS, type SkillName } from '../data';
import type { Choice, GameEvent, GameState, Merc, Ward, WardOrder, WorkLine } from '../types';
import { err, findUnit, hash, idNum, round1, tally } from '../util';
import { seedRng } from '../rng';
import { starText } from '../text';
import { ORDER_SKILL, WARD_NODE, activeNodes, activeSlots, awayNow, evictUnit, freeCells, freeRooms, houseUnit, lessonFor, dropLessons, manpowerWarn, workerWp } from '../base';
import { wpCtx } from '../base/wp';
import { loanedOut } from '../contracts/read';
import { dealAsk, effLevel, maxHp, topLevel, unitStar } from './index';
import { YARD, findCaptive, freePens } from './captives';

const EPS = 1e-9;
export const ORDERS: readonly WardOrder[] = ['break', 'win'];
/** The order in words: "break" / "win over"; the doing: "breaking" / "winning over"; what it makes. */
export const ORDER_WORD: Record<WardOrder, string> = { break: 'break', win: 'win over' };
export const ORDER_ING: Record<WardOrder, string> = { break: 'breaking', win: 'winning over' };
export const ORDER_INTO: Record<WardOrder, string> = { break: 'a thrall', win: 'a merc' };
export { ORDER_SKILL };

// ------------------------------------------------------------ reads

/** The Yard's Warden Job (its place in the Yard's Jobs). */
const wardenJob = (): number => JOBS[YARD]?.findIndex(j => j.kind === 'warden') ?? -1;
/** D-0857: the Interrogation Room is bought and running (Prestige not dark): the Warden and Captive places stand. */
export function wardOpen(s: GameState): boolean {
  const b = s.base.buildings[YARD];
  return !!b && (activeNodes(s, b)[WARD_NODE] ?? 0) > 0;
}
/** The merc in the Warden place (its usable place), at home this week or not. */
export function wardenOf(s: GameState): Merc | undefined {
  const b = s.base.buildings[YARD], k = wardenJob();
  if (!b || k < 0) return undefined;
  const id = b.jobs[k]?.workers.slice(0, activeSlots(activeNodes(s, b), k, YARD))[0];
  return id ? s.roster.mercs.find(m => m.id === id) : undefined;
}
/** D-0859: the pair at work, or null: a Warden in the place with the captive in the pens. A Warden gone (dead, left, dismissed) ends it. */
export function wardOf(s: GameState): Ward | null {
  const w = s.roster.ward;
  if (!w) return null;
  const b = s.base.buildings[YARD], k = wardenJob();
  return b && k >= 0 && b.jobs[k]?.workers.includes(w.warden) && s.roster.mercs.some(m => m.id === w.warden) && findCaptive(s, w.captive) ? w : null;
}
/** D-0859: is this unit (the Warden or its captive) locked into the Yard's pair? */
export function isLocked(s: GameState, id: string): boolean {
  const w = s.roster.ward;
  return !!w && (w.warden === id || w.captive === id) && !!wardOf(s);
}

/** D-0857 point 3: the work a captive needs (its Resistance): P.captives.resistance by its unit star (a half star midway), x winOverMult to win over. */
export function resistance(c: Merc, order: WardOrder): number {
  const t = P.captives.resistance, x = Math.max(1, Math.min(t.length, unitStar(c))), lo = Math.floor(x), hi = Math.ceil(x);
  return round1((t[lo - 1]! + (t[hi - 1]! - t[lo - 1]!) * (x - lo)) * (order === 'win' ? P.captives.winOverMult : 1));
}
/** D-0857 point 4: the weeks a share of the Resistance takes (null: under minShare, refused). */
export function wardWeeks(share: number): number | null {
  if (share < P.captives.minShare - EPS) return null;
  return 1 + P.captives.slope * (1 - Math.min(1, share));
}
/** Whole weeks left from `progress` at `weeks` a conversion (the week it converts counted). */
export const wardWeeksLeft = (weeks: number, progress: number): number => Math.max(1, Math.ceil((1 - progress) * weeks - EPS));

export interface WardForecast {
  order: WardOrder; skill: SkillName; level: number; // the Warden's skill for the order and its working level
  work: number; need: number; share: number;         // the Warden's work this week, the Resistance, work / Resistance
  weeks: number | null;                              // a whole conversion at this pace (null: refused)
  left: number | null;                               // whole weeks left from the progress (null: refused)
  refused: string;                                   // '' or "too strong for this worker: needs work 3.3"
}
/** What `m` (default: the Warden in the place) would do on captive `c` with `order`, from `progress`, both UIs and the auto-player. */
export function wardForecast(s: GameState, c: Merc, order: WardOrder, m: Merc | undefined = wardenOf(s), progress = 0): WardForecast {
  const skill = ORDER_SKILL[order], need = resistance(c, order), k = wardenJob();
  const work = m && k >= 0 && s.base.buildings[YARD] ? round1(workerWp(s, m, YARD, k, skill)) : 0;
  const share = need > 0 ? work / need : 1, weeks = wardWeeks(share);
  return {
    order, skill, level: m && m.skills[skill] ? round1(effLevel(m, skill)) : 0, work, need, share, weeks, left: weeks == null ? null : wardWeeksLeft(weeks, progress),
    refused: weeks == null ? `too strong for this worker: needs work ${round1(need * P.captives.minShare)}` : '',
  };
}
const weeksWord = (n: number): string => `${n} week${n === 1 ? '' : 's'}`;
/** "about 4 weeks" (or why refused). */
export const forecastText = (f: WardForecast): string => (f.left == null ? f.refused : `about ${weeksWord(f.left)}`);

/** D-0859: the pair's progress in words: "2 of 4 weeks" (weeks worked, and the total at this week's pace); full: "done, waiting". */
export function wardProgress(s: GameState, w: Ward = s.roster.ward!): { done: number; total: number; text: string; full: boolean } {
  const c = findCaptive(s, w.captive), full = w.progress >= 1 - EPS;
  const f = c ? wardForecast(s, c, w.order, findUnit(s, w.warden), w.progress) : null;
  const left = full ? 0 : f?.left ?? 0, total = w.weeks + left;
  return { done: w.weeks, total, full, text: full ? `done after ${weeksWord(w.weeks)}, waiting for ${w.order === 'break' ? 'a free cell' : 'a free Dormitory room'}` : f?.left == null ? `${w.weeks} weeks in, stalled (${f?.refused ?? 'no captive'})` : `${w.weeks} of ${total} weeks` };
}
/** The housing a conversion needs, '' when there is one free: a cell (break) or a Dormitory room (win over). */
export function wardRoomShort(s: GameState, order: WardOrder): string {
  if (order === 'break') return !s.base.buildings['Prison'] ? 'no Prison (build it: its cells hold thralls)' : freeCells(s) <= 0 ? 'no free cell (buy one at the Prison, or send a thrall back to the pens)' : '';
  return freeRooms(s) <= 0 ? 'no free Dormitory room (buy one at the Dormitory)' : '';
}
/** Why the Warden cannot take a captive this week ('' when it can): it must stay home (D-0859). */
export function wardenBusy(s: GameState, m: Merc): string {
  if (s.quest.plan.squad.includes(m.id)) return `${m.name} is in the quest squad (take them off first: a locked Warden stays home)`;
  if (loanedOut(s).includes(m.id)) return `${m.name} is on a loan (cancel it first)`;
  if (lessonFor(s, m.id)) return `${m.name} is a student at the Training Ground (stop the lesson first)`;
  return '';
}

/** D-0859: the lock in words, for the Roster and the unit cards: "locked: breaking NAME, 2 of 4 weeks" ('' when not locked). */
export function lockText(s: GameState, id: string): string {
  const w = wardOf(s);
  if (!w || (w.warden !== id && w.captive !== id)) return '';
  const c = findCaptive(s, w.captive), m = findUnit(s, w.warden), p = wardProgress(s, w);
  return w.warden === id ? `locked: ${ORDER_ING[w.order]} ${c?.name ?? '?'}, ${p.text}` : `locked: ${m?.name ?? '?'} is ${ORDER_ING[w.order]} them, ${p.text}`;
}

// ------------------------------------------------------------ choices and commands

/** The pair's choices, on `pens` and the Yard's card: seat a captive with an order (bk / wo), unlock (ulk); a thrall back to the pens (pb, also on its card). */
export function wardChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen, out: Choice[] = [];
  const onYard = sc.name === 'pens' || (sc.name === 'building' && sc.id === YARD);
  if (onYard && wardOpen(s)) {
    const w = wardOf(s), m = wardenOf(s);
    if (w) {
      const c = findCaptive(s, w.captive)!, p = wardProgress(s, w);
      out.push({ id: 'ulk', group: 'ward', cmd: { t: 'unward' }, label: `Unlock ${m?.name ?? 'the Warden'} and ${c.name}: loses ${p.done} of ${p.total} weeks (the progress goes back to 0)`, preview: { done: p.done, total: p.total, progress: w.progress } });
    } else if (m && !wardenBusy(s, m)) {
      for (const c of s.roster.pens ?? []) for (const order of ORDERS) {
        const f = wardForecast(s, c, order, m);
        if (f.refused) continue;
        const over = manpowerWarn(s, order === 'break' ? 'thrall' : 'merc'), room = wardRoomShort(s, order);
        out.push({
          id: `${order === 'break' ? 'bk' : 'wo'}${idNum(c.id)}`, group: 'ward', cmd: { t: 'ward', unit: c.id, order },
          label: `${order === 'break' ? 'Break' : 'Win over'} ${c.name} ${starText(unitStar(c))} into ${ORDER_INTO[order]}: ${m.name} at ${f.skill} ${f.level}, work ${f.work} of ${f.need}, ${forecastText(f)} (locks both until it converts)${room ? `; now ${room}` : ''}${over ? `. ${over}` : ''}`,
          preview: { order, weeks: f.left, work: f.work, need: f.need, share: round1(f.share * 100) / 100, room, over },
        });
      }
    }
  }
  const thrallCard = sc.name === 'merc' && s.roster.thralls.find(t => t.id === sc.id);
  if ((sc.name === 'pens' || thrallCard) && freePens(s) > 0) {
    for (const t of thrallCard ? [thrallCard] : s.roster.thralls) out.push({
      id: `pb${idNum(t.id)}`, group: 'ward', cmd: { t: 'toPens', unit: t.id },
      label: `Send ${t.name} ${starText(unitStar(t))} back to the pens (free: keeps its skills and traits, keeps its Obedience; frees its cell and ${P.base.thrallHousing} manpower)`,
    });
  }
  return out;
}

/** A captive becomes a thrall (break) or a merc (win over), D-0857 point 8, D-1094 point 32 (8): keeps identity, stars, skills (BASE levels and XP) and traits; its
 *  level stays its top skill (D-1094 point 33). D-1096 point 33: a thrall keeps Obedience as a cap beside Terror; a merc drops it. */
function convert(s: GameState, c: Merc, order: WardOrder, warden: Merc | undefined, ev: GameEvent[]): string {
  const ro = s.roster, thrall = order === 'break', over = manpowerWarn(s, thrall ? 'thrall' : 'merc');
  ro.pens = ro.pens.filter(x => x.id !== c.id);
  delete c.captive;
  if (!thrall) delete c.obedience;
  dropLessons(s, c.id);
  Object.assign(c, { thrall, level: topLevel(c), morale: 0, needs: {}, moraleLevel: 1, joined: s.week });
  if (!thrall) c.roomAsk = dealAsk(seedRng(hash(`${s.seed}:winOver:${c.id}`)), 'room'); // a merc's room slot (a captive was made with a cell's ask); hashed, no s.rng draw
  c.hp = maxHp(c);
  (thrall ? ro.thralls : ro.mercs).push(c);
  const outRelic = houseUnit(s, c.id, thrall);
  ro.ward = null;
  tally(s, thrall ? 'enthrall' : 'winOver');
  const text = `${warden?.name ?? 'The Warden'} ${thrall ? 'broke' : 'won over'} ${c.name}: ${thrall ? `a thrall in a cell (Lv ${c.level}, under Terror)` : `a merc in a Dormitory room (Lv ${c.level}, wage from next week)`}; the Captive place is free.${outRelic ? ` ${outRelic} does not fit the ${thrall ? "cell's" : "room's"} slot and goes back to the stock.` : ''}${over ? ` ${over}` : ''}`;
  ev.push({ t: thrall ? 'enthrall' : 'winOver', unit: c.id, text });
  return text;
}

/**
 * D-0857 point 4 (End week, beside the Forge's step): with the pair locked and the Warden home this week (`away`: the squad; loans and
 * students idle it too), progress += 1 / weeks at this week's work; at 1 the captive converts into a free cell or room, else it waits.
 * A pair whose Warden is gone is ended here (the progress is lost). Pushes the Warden's work line (its XP, the report). Report lines.
 */
export function wardWeek(s: GameState, away: string[], work: WorkLine[], ev: GameEvent[]): string[] {
  const raw = s.roster.ward;
  if (!raw) return [];
  const w = wardOf(s);
  if (!w) {
    s.roster.ward = null;
    const c = findCaptive(s, raw.captive);
    return [`${YARD}: the Warden is gone, so the work on ${c?.name ?? 'the captive'} stops; its progress is lost.`];
  }
  const c = findCaptive(s, w.captive)!, m = findUnit(s, w.warden)!;
  const lines: string[] = [];
  if (w.progress < 1 - EPS) {
    const ctx = wpCtx(s, away), f = wardForecast(s, c, w.order, m, w.progress);
    if (ctx.gone.has(m.id) || ctx.taught.has(m.id)) return [`${YARD}: ${m.name} was away, so ${c.name} made no progress.`];
    if (f.weeks == null) return [`${YARD}: ${c.name} is ${f.refused} (${m.name}'s work ${f.work}); no progress this week.`];
    w.progress = Math.min(1, w.progress + 1 / f.weeks);
    w.weeks++;
    work.push({ unit: m.id, building: YARD, job: JOBS[YARD]![wardenJob()]!.name, wp: f.work, made: {}, skill: f.skill });
    if (w.progress < 1 - EPS) return [`${YARD}: ${m.name} is ${ORDER_ING[w.order]} ${c.name} (${f.skill}, work ${f.work} of ${f.need}): ${wardProgress(s, w).text}.`];
  }
  const short = wardRoomShort(s, w.order);
  if (short) {
    const text = `${YARD}: ${c.name} is ${w.order === 'break' ? 'broken' : 'won over'} but waits in the Captive place: ${short}. ${m.name} and ${c.name} stay locked.`;
    ev.push({ t: 'info', text });
    lines.push(text);
    return lines;
  }
  lines.push(convert(s, c, w.order, m, ev));
  return lines;
}

/** D-0857 point 1: a thrall back to the pens, free and at once: its skills, traits and Obedience kept; its cell, Job, lessons and cell relic (to the stock) freed. */
function toPens(s: GameState, t: Merc, ev: GameEvent[]): void {
  const ro = s.roster, q = s.base.buildings['Prison'], cell = q?.rooms.findIndex(r => r.occupant === t.id) ?? -1;
  evictUnit(s, t.id);
  const relic = cell >= 0 ? ro.relics.find(r => r.slot?.kind === 'cell' && r.slot.index === cell) : undefined;
  if (relic) relic.slot = null;
  ro.thralls = ro.thralls.filter(x => x.id !== t.id);
  Object.assign(t, { thrall: false, captive: true, morale: 0, needs: {}, moraleLevel: 1, joined: s.week });
  t.obedience ??= { star: unitStar(t), level: 1, xp: 0 };
  delete t.over;
  t.hp = maxHp(t);
  ro.pens.push(t);
  tally(s, 'toPens');
  ev.push({ t: 'toPens', unit: t.id, text: `${t.name} goes back to the pens (${ro.pens.length}/${ro.pens.length + freePens(s)}): a captive again, its skills and traits kept.${relic ? ` ${relic.name} leaves the cell for the stock.` : ''}` });
}

/** Apply a ward command (already checked against choices()). */
export function applyWardCommand(s: GameState, cmd: { t: 'ward'; unit: string; order: WardOrder } | { t: 'unward' } | { t: 'toPens'; unit: string }, ev: GameEvent[]): void {
  if (cmd.t === 'toPens') {
    const t = s.roster.thralls.find(x => x.id === cmd.unit);
    if (!t) return err(ev, 'No such thrall.');
    if (freePens(s) <= 0) return err(ev, 'No free pen.');
    return toPens(s, t, ev);
  }
  if (cmd.t === 'unward') {
    const w = wardOf(s);
    if (!w) return err(ev, 'Nothing is locked in the Captive place.');
    const c = findCaptive(s, w.captive), m = findUnit(s, w.warden), p = wardProgress(s, w);
    s.roster.ward = null;
    ev.push({ t: 'info', text: `Unlocked ${m?.name ?? 'the Warden'} and ${c?.name ?? 'the captive'}: ${p.done} week${p.done === 1 ? '' : 's'} of ${ORDER_ING[w.order]} lost; both are free.` });
    return;
  }
  if (!wardOpen(s)) return err(ev, 'The Interrogation Room is not bought.');
  if (wardOf(s)) return err(ev, 'The Captive place is taken: unlock it first.');
  const m = wardenOf(s), c = findCaptive(s, cmd.unit);
  if (!m) return err(ev, 'No Warden in the place.');
  if (!c) return err(ev, 'No such captive in the pens.');
  const busy = wardenBusy(s, m);
  if (busy) return err(ev, busy);
  const f = wardForecast(s, c, cmd.order, m);
  if (f.refused) return err(ev, `${c.name} is ${f.refused}.`);
  s.roster.ward = { captive: c.id, order: cmd.order, warden: m.id, progress: 0, weeks: 0 };
  ev.push({ t: 'info', text: `${m.name} starts ${ORDER_ING[cmd.order]} ${c.name} (${f.skill}, work ${f.work} of ${f.need}): ${forecastText(f)}. Both are locked until it converts.` });
}

// ------------------------------------------------------------ the screens' words

/** D-0857, D-0859: the Warden pair on the Yard's card and the Pens screen, both UIs (the GUI draws the same reads). */
export function wardLines(s: GameState): string[] {
  if (!s.base.buildings[YARD]) return [];
  if (!wardOpen(s)) return [`Interrogation Room: not bought (a tier-1 upgrade of the ${YARD}, on Research): it opens the Warden place (mercs only) and the Captive place (captives only), to break a captive into a thrall or win it over into a merc.`];
  const m = wardenOf(s), w = wardOf(s), out: string[] = [];
  out.push(`Warden (mercs only): ${m ? `${m.name} · Intimidation ${round1(effLevel(m, 'Intimidation'))} (break) · Negotiation ${round1(effLevel(m, 'Negotiation'))} (win over)${w ? ` · ${lockText(s, m.id)}` : wardenBusy(s, m) ? ` · ${wardenBusy(s, m)}` : ''}` : 'nobody (assign a merc on the Job board or this card)'}`);
  if (w) {
    const c = findCaptive(s, w.captive)!, f = wardForecast(s, c, w.order, m, w.progress), p = wardProgress(s, w);
    out.push(`Captive (captives only): ${c.name} ${starText(unitStar(c))}, ${ORDER_ING[w.order]} into ${ORDER_INTO[w.order]} · ${p.text} (${Math.round(w.progress * 100)}%) · work ${f.work} of Resistance ${f.need} (${Math.round(Math.min(1, f.share) * 100)}%)`);
    out.push(`LOCKED: ${m?.name ?? 'the Warden'} stays home and ${c.name} is not sold until it converts. Unlock [ulk]: loses ${p.done} of ${p.total} weeks.`);
    const short = wardRoomShort(s, w.order);
    if (short) out.push(`When it converts: ${short}; until then it waits in the place.`);
  } else {
    out.push(`Captive (captives only): empty. Seat a captive from the pens with an order: break (Intimidation) into a thrall, or win over (Negotiation, x${P.captives.winOverMult} the work) into a merc. Weeks = 1 + ${P.captives.slope} x (1 - work / Resistance); under ${Math.round(P.captives.minShare * 100)}% it is refused.`);
    if (m && wardenBusy(s, m)) out.push(`Not now: ${wardenBusy(s, m)}.`);
    // D-0839, D-0840: before the slot is filled, what the convert would cost against the manpower limit (nothing is blocked)
    if (m && s.roster.pens.length) for (const o of ORDERS) { const over = manpowerWarn(s, o === 'break' ? 'thrall' : 'merc'); if (over) out.push(`Manpower: to ${ORDER_WORD[o]}: ${over}`); }
    if (m) for (const c of s.roster.pens ?? []) out.push(`  ${c.name} ${starText(unitStar(c))}: ${ORDERS.map(o => { const f = wardForecast(s, c, o, m); return `${ORDER_WORD[o]} ${forecastText(f)}${f.refused || wardenBusy(s, m) ? '' : ` [${o === 'break' ? 'bk' : 'wo'}${idNum(c.id)}]`}`; }).join(' · ')}`);
  }
  return out;
}

/** The Pens list's note on one captive: its place in the pair and progress, or '' (both UIs). */
export function captiveWardNote(s: GameState, c: Merc): string {
  const w = wardOf(s);
  return w && w.captive === c.id ? `In the Captive place: ${ORDER_ING[w.order]} into ${ORDER_INTO[w.order]}, ${wardProgress(s, w).text} (locked)` : '';
}
/** D-0857 point 7: the End week warning when the captive is done (or will be this week) and no cell or room is free; '' otherwise. */
export function wardWarning(s: GameState): string {
  const w = wardOf(s);
  if (!w) return '';
  const c = findCaptive(s, w.captive)!, short = wardRoomShort(s, w.order);
  if (!short) return '';
  const ending = w.progress >= 1 - EPS || wardForecast(s, c, w.order, wardenOf(s), w.progress).left === 1;
  return ending ? `${c.name} ${w.progress >= 1 - EPS ? 'waits' : 'converts this week'} in the Captive place: ${short}` : '';
}
/** Why a captive cannot be seated with this order now ('' when the choice is listed), both UIs' button reason. */
export function wardWhy(s: GameState, c: Merc, order: WardOrder): string {
  if (!wardOpen(s)) return `buy the ${YARD}'s Interrogation Room first`;
  const w = wardOf(s), m = wardenOf(s);
  if (w) return w.captive === c.id ? `${ORDER_ING[w.order]} now (locked)` : 'the Captive place is taken (locked)';
  if (!m) return 'no Warden: assign a merc to the Warden place';
  return wardenBusy(s, m) || wardForecast(s, c, order, m).refused;
}
/** Whether the Warden is home this week, for the screens (awayNow: a full squad, loans). */
export const wardenAway = (s: GameState): boolean => { const m = wardenOf(s); return !!m && awayNow(s).includes(m.id); };
