// engine/quest: the board, value budget, War Room targeting, the plan (quest + squad), the run with checks,
// rewards, the Inn's Strangers and the Market's screen. Design: docs/design/quests.md; fights: combat.md (engine/fight).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (board, run, market, the War Room's building card, selling on unknowns), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//   board.ts  the three quests, budget, drops, board quality and targeting
//   run.ts    the run node by node, checks, injuries, banking
//   pay.ts    a card's whole reward (its kind: all gold, or gold and build materials), set when the card is made

import { P } from '../params';
import type { Choice, GameEvent, GameState, QuestCommand, QuestState } from '../types';
import { err, findMerc, idNum, tally } from '../util';
import { power, restOfRun } from '../fight';
import { buyWare, captiveSale, lookFor, isLocked, effLevelText, innSeek, innTicket, ticketShown, maxHp, pensOpen, newTicket, prepareUnit, restockMarket, sellables, sellThing, wareOffer } from '../roster';
import { CAPTIVE_MARKET, awayCost, buildingOutput, resting } from '../base';
import { starText } from '../text';
import { eventMarket, merchantStall, quietRoad } from '../events/read';
import { isLoaned } from '../contracts/read';
import { TARGET_KINDS, dropGoods, makeBoard, questGold, targetingOpen } from './board';
import { advanceRun, checkChance, checker, goldMult } from './run';
import { payOf, payText } from './pay';
import { bark } from './dialogue';
import { applyPack, itemChoices, trimPack } from './items';
import type { Quest, QuestEstimate } from '../types';

export type { LockedPlace, SquadStep } from './board';
export { easedNext, hardOpen, mediumOpen, weeklyDiffs, cardSize, MEDIUM_NODE, lockedPlaces, longQuest, makeBoard, nightmareOpen, nextSquadStep, squad3Open, weeksLeft, HARD_NODE, NIGHTMARE_NODE, SQUAD3_NODE, questBudget, questWp, packWp, questGold, questValue, squadSize, targetingOpen, TARGET_KINDS, worldView } from './board';
export { advanceRun, bankRun, checkChance, checker, goldMult, startRun } from './run';
export { bankedPay, cardPay, fightsGold, payOf, payShare, payShort, payText, questTier, rewardKind, runGoods, scalePay, type PayPart } from './pay';
export { answers, arsenalE, arsenalOpen, canCarry, canPack, carryClass, packText, eliteLine, itemCost, itemOptions, itemSlots, packCost, packLines, planUpkeep, unlockedItems, type ItemOption, type ItemAnswers } from './items';

/** Read helper (board, squad picker): each check on a quest, the squad's merc who would take it and the odds (D-0305, D-0308). */
/** `level` is the goer's skill with its attribute counted ("1 (1.1 with INT 11)", D-0324, D-0325): the line both UIs show by the odds. */
export function checkPreview(s: GameState, quest: Quest, squad: string[], items = packOf(s, quest)): { skill: string; unit: string | null; name: string; level: string; chance: number; failsQuest: boolean }[] {
  const ms = squad.map(id => findMerc(s, id)!).filter(Boolean);
  return quest.nodes.flatMap(n => {
    if (n.kind !== 'check') return [];
    const m = checker(ms, n.skill);
    return [{ skill: n.skill, unit: m?.id ?? null, name: m?.name ?? '-', level: m ? effLevelText(m, n.skill) : '0', chance: m ? checkChance(m, n.skill, quest.level, items?.[m.id]) : 0, failsQuest: n.fail.kind === 'fail' }];
  });
}

/** D-0993: the pack a quest's odds read: the run's while it is on that quest, else the plan's while the plan is for it. */
export function packOf(s: GameState, quest: Quest): Record<string, string> | undefined {
  if (s.quest.run?.quest.id === quest.id) return s.quest.run.items;
  return s.quest.plan.quest === quest.id ? s.quest.plan.items : undefined;
}

/** Read helper (board odds, both UIs): the squad a quest's odds are shown for: the plan's when it is for this quest, else the
 *  squad Auto-pick (fillSquad) would send: mercs free to go (none on a Merc loan), Patients last, then by Power
 *  (E-0039 playtest r3/r4: the board's odds counted the bench). */
export function shownSquad(s: GameState, quest: Quest): string[] {
  const plan = s.quest.plan;
  if (plan.quest === quest.id && plan.squad.length) return plan.squad;
  return autoOrder(s, goers(s)).slice(0, quest.size).map(m => m.id);
}

/** Read helper (board odds): the chance the squad passes every check whose failure ends the quest. The fight odds
 *  leave these out, so a "100% to clear" quest with a 5% gate read as sure (E-0039 playtest r4). */
export function gateChance(s: GameState, quest: Quest, squad: string[]): number {
  return checkPreview(s, quest, squad).filter(c => c.failsQuest).reduce((p, c) => p * c.chance, 1);
}

/** Read helper (the run screen, both UIs): the odds of clearing the rest of the run from run.at on. `check` is the next node's
 *  check (its goer and odds) when the next node is one; `gate` the chance the squad (the living) passes every check after the
 *  next node whose failure ends the quest; `clear` the fights left (restOfRun's win) times `gate`, or `gate` alone with no fight
 *  left, null when nothing after the next node can end the quest. The fights' odds leave the gates out (E-0039 playtest r4).
 *  `rest` may be passed when the caller has it already (nextFight's), to skip a second play-out. */
export function restClear(s: GameState, rest: QuestEstimate | null = restOfRun(s)): { check: ReturnType<typeof checkPreview>[number] | null; gate: number; clear: number | null; rest: QuestEstimate | null } {
  const run = s.quest.run;
  if (!run || run.result) return { check: null, gate: 1, clear: null, rest: null };
  const preview = checkPreview(s, run.quest, run.squad.filter(id => !run.deaths.includes(id)));
  const at = run.quest.nodes.flatMap((n, i) => (n.kind === 'check' ? [i] : [])); // each preview entry's node index
  const check = run.quest.nodes[run.at]?.kind === 'check' ? preview[at.indexOf(run.at)] ?? null : null;
  const gate = preview.filter((c, k) => at[k]! > run.at && c.failsQuest).reduce((p, c) => p * c.chance, 1);
  return { check, gate, clear: rest ? rest.win * gate : gate < 1 ? gate : null, rest };
}

export function newQuestState(): QuestState {
  return { board: [], plan: { quest: null, squad: [] }, run: null, target: { kinds: [], good: null }, market: [], completed: 0 };
}

const mercNo = (s: GameState, id: string): number => s.roster.mercs.findIndex(m => m.id === id) + 1;
/** Mercs free to go (D-0299: thralls never quest; D-0308: a merc with no battle skill may go, for checks). */
const goers = (s: GameState) => s.roster.mercs.filter(m => !isLoaned(s, m.id) && !isLocked(s, m.id)); // a merc on a Merc loan (D-0405) is away already; D-0859: a locked Warden stays home
/** Auto-pick's order (fillSquad, shownSquad): Patients last (playtest round 6: Fill sent a merc one injury from death off its
 *  Infirmary bed), then the strongest by Power, then the fewest injuries. */
const autoOrder = (s: GameState, ms: GameState['roster']['mercs']) => {
  const rest = (id: string): number => (resting(s, id) ? 1 : 0);
  return [...ms].sort((a, b) => rest(a.id) - rest(b.id) || power(s, b) - power(s, a) || a.injuries.length - b.injuries.length);
};
const KIND_LABEL: Record<string, string> = { gold: 'gold', recruit: 'recruit Strangers', captive: 'captive Strangers', goods: 'goods' };

/** Choices on the board (pick, squad, skip), the run (go, go all; D-0730: no Retreat), the Market, Unknowns (sell) and the War Room card (target). */
export function questChoices(s: GameState): Choice[] {
  const out: Choice[] = [], q = s.quest, sc = s.screen.name;
  if (s.phase === 'plan' && sc === 'board') {
    const plan = q.plan, sel = q.board.find(x => x.id === plan.quest);
    if (sel && plan.squad.length === sel.size) {
      const mult = goldMult(plan.squad.map(id => findMerc(s, id)!).filter(Boolean));
      // D-0305: the injury past the cap kills; say so where the squad is sent (playtest round 6: the odds line never did)
      const brink = plan.squad.map(id => findMerc(s, id)).filter(m => m && m.injuries.length >= P.roster.maxInjuries).map(m => m!.name);
      // E-0043 r8b: and what the squad leaves unserved at home (their slots idle, D-0320), so Morale and Prestige move in steps
      // the player chose (E-0042: fighters holding need Jobs swung Morale 4–9 points a week)
      const away = awayCost(s, plan.squad);
      const notes = [
        ...(brink.length ? [`the next injury kills: ${brink.join(', ')}`] : []),
        ...away.needs.map(n => n.text),
        ...(away.prestige ? [`Prestige held −${away.prestige} next week`] : []),
      ];
      out.push({ id: 'ok', label: `Send ${plan.squad.map(id => findMerc(s, id)?.name).join(', ')} on ${sel.title}, then go to the base${notes.length ? ` (${notes.join('; ')})` : ''}`, cmd: { t: 'confirmPlan' }, preview: { goldMult: mult, gold: Math.round(questGold(sel) * mult), brink, away } });
    }
    if (sel && plan.squad.length < sel.size && goers(s).length >= sel.size) out.push({ id: 'fill', label: 'Fill the squad', group: 'squad', cmd: { t: 'fillSquad' } });
    q.board.forEach((x, i) => {
      if (x.id !== plan.quest && goers(s).length >= x.size) out.push({ id: `q${i + 1}`, label: `Pick ${x.difficulty}: ${x.title} (Lv ${x.level}, squad ${x.size}, reward ${payText(payOf(s, x))})`, group: 'quest', cmd: { t: 'selectQuest', quest: x.id }, preview: { budget: x.budget, gold: questGold(x), nodes: x.nodes.length } });
    });
    if (sel) {
      for (const m of goers(s)) {
        const n = mercNo(s, m.id), at = plan.squad.indexOf(m.id);
        if (at >= 0) {
          out.push({ id: `x${n}`, label: `Remove ${m.name}`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'remove' } });
          if (at > 0) out.push({ id: `u${n}`, label: `Move ${m.name} up to ${at}`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'up' } });
        } else if (plan.squad.length < sel.size) {
          out.push({ id: `a${n}`, label: `Add ${m.name} (Power ${power(s, m)}, HP ${m.hp}/${maxHp(m)}, injuries ${m.injuries.length}/${P.roster.maxInjuries})`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'add' }, preview: { power: power(s, m), injuries: m.injuries.length, hp: m.hp, maxHp: maxHp(m) } });
        }
      }
      out.push(...itemChoices(s, sel)); // D-0993: each squad merc's battle item, picked on the quest screen
    }
    out.push({ id: 'skip', label: 'No quest this week: everyone works', cmd: { t: 'skipQuest' } });
  }
  if (s.phase === 'run' && sc === 'run' && q.run && !q.run.result) {
    const run = q.run, n = run.quest.nodes[run.at]!;
    out.push({ id: 'go', label: `On to node ${run.at + 1}/${run.quest.nodes.length}: ${n.kind === 'check' ? `${n.skill} check` : n.boss ? 'boss fight' : 'fight'}`, cmd: { t: 'go' } });
    out.push({ id: 'goall', label: 'Play the rest of the quest', cmd: { t: 'goAll' } });
  }
  if (s.phase === 'plan' && sc === 'market') {
    q.market.forEach((w, i) => {
      const o = wareOffer(s, w); // D-0329: the small stock without a Trader, the full stall with one
      if (!o.why) out.push({ id: `w${i + 1}`, label: `Buy ${w.premium ? 'premium ' : ''}${w.ticket ? ticketShown(w.ticket) : `${o.qty} ${w.good}`} for ${o.price} gold`, group: 'buy', cmd: { t: 'buyWare', ware: w.id }, preview: { price: o.price, qty: o.qty } });
    });
  }
  if (s.phase === 'plan' && (sc === 'market' || sc === 'unknowns' || sc === 'pens')) {
    // D-0428: the pens screen sells its captives (the Market and Unknowns sell everything that sells)
    sellables(s).filter(x => sc !== 'pens' || (x.kind === 'captive' && s.roster.pens.some(c => c.id === x.id))).forEach(x => out.push({ id: `sell${idNum(x.id)}`, label: `Sell ${x.name} for ${x.price} gold`, group: 'sell', cmd: { t: 'sell', kind: x.kind, id: x.id }, preview: { price: x.price } }));
  }
  // D-1068: the Captive Market's candidate on its card: buy it (cmb, the buyWare command; no markup) or let it go (cmp)
  if (s.phase === 'plan' && sc === 'building' && s.screen.id === CAPTIVE_MARKET && q.captiveSale && !q.captiveSale.sold) {
    const w = q.captiveSale, o = wareOffer(s, w);
    if (!o.why) out.push({ id: 'cmb', label: `Buy ${ticketShown(w.ticket!)} for ${o.price} gold (what it sells for)`, group: 'buy', cmd: { t: 'buyWare', ware: w.id }, preview: { price: o.price, qty: 1 } });
    out.push({ id: 'cmp', label: `Let ${ticketShown(w.ticket!)} go`, group: 'buy', cmd: { t: 'passCaptive' } });
  }
  // D-0305: War Room T2 targeting on its building card: tick reward kinds; with goods ticked, name one wanted good
  if (s.phase === 'plan' && sc === 'building' && s.screen.id === 'War Room' && targetingOpen(s)) {
    const t = q.target;
    let n = 0;
    for (const k of TARGET_KINDS) {
      if (k === 'captive' && !pensOpen(s)) continue;   // D-0428: no captive drops before the pens stand
      const on = t.kinds.includes(k);
      out.push({ id: `tg${++n}`, label: `${on ? 'Untick' : 'Tick'} ${KIND_LABEL[k]} for next week's board (now ${on ? 'on' : 'off'})`, group: 'target', cmd: { t: 'target', kind: k, on: !on } });
    }
    if (t.kinds.includes('goods')) {
      if (t.good) out.push({ id: `tg${++n}`, label: `Clear the wanted good (now ${t.good})`, group: 'target', cmd: { t: 'targetGood', good: null } });
      for (const g of dropGoods(s)) if (g !== t.good) out.push({ id: `tg${++n}`, label: `Want ${g} next week`, group: 'target', cmd: { t: 'targetGood', good: g } });
    }
  }
  return out;
}

/** Apply a QuestCommand (already checked against choices()). */
export function applyQuestCommand(s: GameState, cmd: QuestCommand, ev: GameEvent[]): void {
  const q = s.quest, plan = q.plan;
  switch (cmd.t) {
    case 'selectQuest': {
      const size = q.board.find(x => x.id === cmd.quest)?.size ?? 0;
      q.plan = { quest: cmd.quest, squad: plan.squad.slice(0, size), ...(plan.items ? { items: plan.items } : {}) }; // the squad picked so far carries over, cut to the new size
      trimPack(s); // D-0993: its items with it (none on an easy quest)
      return;
    }
    case 'squad': {
      const at = plan.squad.indexOf(cmd.unit);
      if (cmd.op === 'add' && at < 0) { plan.squad.push(cmd.unit); bark(s, findMerc(s, cmd.unit), 'quest', ev); } // D-0625; its item slot starts empty (the designer 2026-11-20)
      if (cmd.op === 'remove' && at >= 0) { plan.squad.splice(at, 1); trimPack(s); }
      if (cmd.op === 'up' && at > 0) [plan.squad[at - 1], plan.squad[at]] = [plan.squad[at]!, plan.squad[at - 1]!];
      return;
    }
    case 'fillSquad': {
      const size = q.board.find(x => x.id === plan.quest)?.size ?? 0;
      const free = autoOrder(s, goers(s).filter(m => !plan.squad.includes(m.id))); // as the board's odds pick (shownSquad)
      while (plan.squad.length < size && free.length) plan.squad.push(free.shift()!.id); // item slots start empty
      return;
    }
    case 'packItem': applyPack(s, cmd.unit, cmd.item, ev); return;
    case 'confirmPlan': s.screen = { name: 'base' }; return;
    case 'skipQuest': q.plan = { quest: null, squad: [] }; s.screen = { name: 'base' }; return; // D-0305: nobody away (no pack)
    case 'go': advanceRun(s, ev); return;
    case 'goAll': while (q.run && !q.run.result) advanceRun(s, ev); return;
    case 'target': {
      const ks = q.target.kinds.filter(k => k !== cmd.kind);
      q.target = { kinds: cmd.on ? [...ks, cmd.kind] : ks, good: cmd.kind === 'goods' && !cmd.on ? null : q.target.good };
      ev.push({ t: 'info', text: `War Room: ${KIND_LABEL[cmd.kind]} ${cmd.on ? 'ticked' : 'unticked'} for next week's board.` });
      return;
    }
    case 'targetGood': q.target.good = cmd.good; ev.push({ t: 'info', text: cmd.good ? `War Room: next week's board carries ${cmd.good}.` : 'War Room: no wanted good.' }); return;
    case 'passCaptive': if (q.captiveSale) { ev.push({ t: 'info', text: `The ${CAPTIVE_MARKET}: ${ticketShown(q.captiveSale.ticket!)} is let go.` }); delete q.captiveSale; } return; // D-1068
    case 'buyWare': if (!buyWare(s, cmd.ware, ev)) err(ev, 'Cannot buy that ware.'); return;
    case 'sell': if (!sellThing(s, cmd.kind, cmd.id, ev)) err(ev, 'That does not sell.'); return;
    default: err(ev, `quest: unknown command`);
  }
}

/**
 * Step 8: next week's board (reading the War Room target as it stands), the Inn's recruit Strangers, the Market's restock
 * (D-0303, D-0305, D-0320). Resets the plan; the last run's record goes with the old board.
 */
export function nextWeekQuest(s: GameState, ev: GameEvent[]): void {
  const last = s.quest.run; // D-0804, D-0828: the run that just ended (a nightmare sent on, won or lost, is replaced)
  s.quest.run = null;
  s.quest.plan = { quest: null, squad: [] };
  s.quest.board = makeBoard(s, last); // quests.md Open details: unpicked quests vanish; the board rerolls every week (an unsent standing nightmare stays)
  ev.push({ t: 'board', text: `Week ${s.week}: ${s.quest.board.length} quests on the board.` });
  // D-0300: a staffed Inn (output last week) yields recruit Strangers; output raises their quality star (roster's rows; the lean budget), not their count
  if (buildingOutput(s, 'Inn') > 0 && !quietRoad(s)) { // D-0406: Quiet Road, nobody comes
    for (let i = 0; i < P.quest.innRecruits; i++) {
      const t = innTicket(s), seek = innSeek(s); // D-0939: the notices' leans on every recruit, free
      s.roster.tickets.push(t);
      prepareUnit(s, t); // D-0721 part 3: the recruit rolled now (at the End week click when the week is prepared), its AI calls asked
      tally(s, 'unknown');
      ev.push({ t: 'info', text: `The Inn${seek ? ` (looking for ${seek})` : ''}: ${ticketShown(t)}.` });
    }
  }
  // D-1068: a staffed Captive Market (output last week) puts one captive Stranger up for sale at its sale value; last week's goes
  delete s.quest.captiveSale;
  const sale = captiveSale(s);
  if (sale) {
    s.quest.captiveSale = sale;
    const seek = lookFor(s, CAPTIVE_MARKET);
    ev.push({ t: 'info', text: `The ${CAPTIVE_MARKET}${seek ? ` (looking for ${seek})` : ''}: ${ticketShown(sale.ticket!)} for sale, ${sale.price} gold.` });
  }
  // D-0320: the Market restocks weekly once built (quests.md Open details: no stall before the Market stands)
  // D-0406: Washed-Out Road halves the stall; the Travelling Merchant sets one up even with no Market, open to all
  s.quest.market = s.base.buildings.Market || merchantStall(s) ? eventMarket(s, restockMarket(s)) : [];
  if (s.quest.market.length) ev.push({ t: 'market', text: `The Market restocks: ${s.quest.market.length} wares.` });
}
