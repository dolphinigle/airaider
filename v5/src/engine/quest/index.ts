// engine/quest: the board, value budget, War Room targeting, the plan (quest + squad), the run with checks,
// rewards, the Inn's Strangers and the Market's screen. Design: docs/design/quests.md; fights: combat.md (engine/fight).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (board, run, market, the War Room's building card, selling on unknowns), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//   board.ts  the three quests, budget, drops, board quality and targeting
//   run.ts    the run node by node, checks, injuries, banking

import { P } from '../params';
import type { Choice, GameEvent, GameState, Merc, QuestCommand, QuestState } from '../types';
import { allUnits, err, findUnit, idNum, squadLack, tally } from '../util';
import { power, restOfRun } from '../fight';
import { dealtStar, downText, laidUp, captiveMarketTickets, lookFor, effLevelText, innSeek, innTicket, ticketShown, maxHp, pensOpen, newTicket, prepareUnit, sellables, sellThing } from '../roster';
import { CAPTIVE_MARKET, awayCost, buildingOutput, buyGoods, buyWhy, resting, stallCost, stallGoods, stallUnit, workBlock, workFits } from '../base';
import { starText } from '../text';
import { isLoaned } from '../contracts/read';
import { MIXES, OFF_KINDS, TARGET_KINDS, topMix, boardMix, checkStakeText, doNotDropOpen, makeBoard, mixOpen, mixText, mediumOpen, questGold, rewardText, targetingOpen } from './board';
import { advanceRun, checkChance, checkItem, checker, goldMult, nodeWords } from './run';
import { bark, sendOffLine } from './dialogue';
import { applyPack, itemChoices, trimPack } from './items';
import type { Quest, QuestEstimate } from '../types';

export type { LockedPlace, SquadStep } from './board';
export { dropWords, questTier, rewardText } from './board';
export { hardOpen, mediumOpen, weeklyDiffs, MIXES, mixOf, topMix, type Mix, boardMix, mixCards, mixOpen, mixText, mixUpgrade, cardSize, MEDIUM_NODE, lockedPlaces, longQuest, makeBoard, nightmareOpen, nextSquadStep, latchSquad, weeksLeft, HARD_NODE, NIGHTMARE_NODE, SUPER_LEAN_NODE, STRONG_LEAN_NODE, DO_NOT_DROP_NODE, doNotDropOpen, leanMult, questBudget, questWp, packWp, questGold, questValue, rewardBudget, questDrops, lineGold, checkStakeText, hazardText, hazardOf, placeText, roomName, questLocation, atHome, questDir, HOME_LINE, HOME_BACK, weatherWord, bossShare, squadSize, worldSquad, targetingOpen, TARGET_KINDS, worldView } from './board';
export { advanceRun, bankRun, checkChance, checker, goldMult, nodeWords, startRun } from './run';
export { answers, arsenalE, arsenalOpen, canCarry, canPack, carryClass, packText, eliteLine, itemCost, itemMoment, itemOptions, itemSlots, itemTag, packCost, packLines, planUpkeep, unlockedItems, type ItemOption, type ItemAnswers } from './items';

/** Read helper (board, squad picker): each check on a quest, the squad's merc who would take it and the odds (D-0305, D-0308). */
/** `level` is the goer's skill with its attribute counted ("1 (1.1 with INT 11)", D-0324, D-0325): the line both UIs show by the odds. */
/** D-1103 points 153-154: `place` the node's name, `stake` what rides on it in words (the prize, or the hazard's fail), `prize` the reward check. */
export function checkPreview(s: GameState, quest: Quest, squad: string[], items = packOf(s, quest)): { skill: string; unit: string | null; name: string; level: string; chance: number; failsQuest: boolean; place: string; stake: string; prize: boolean }[] {
  const ms = squad.map(id => findUnit(s, id)!).filter(Boolean);
  return quest.nodes.flatMap(n => {
    if (n.kind !== 'check') return [];
    const m = checker(ms, n.skill);
    return [{ skill: n.skill, unit: m?.id ?? null, name: m?.name ?? '-', level: m ? effLevelText(m, n.skill) : '0', chance: m ? checkChance(m, n.skill, quest.level, checkItem(items, m.id)) : 0, failsQuest: n.ends, place: n.place, stake: checkStakeText(n), prize: !!n.prize }];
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
  return autoSquad(s, [], quest.size);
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
  const preview = checkPreview(s, run.quest, run.squad);
  const at = run.quest.nodes.flatMap((n, i) => (n.kind === 'check' ? [i] : [])); // each preview entry's node index
  const check = run.quest.nodes[run.at]?.kind === 'check' ? preview[at.indexOf(run.at)] ?? null : null;
  const gate = preview.filter((c, k) => at[k]! > run.at && c.failsQuest).reduce((p, c) => p * c.chance, 1);
  return { check, gate, clear: rest ? rest.win * gate : gate < 1 ? gate : null, rest };
}

export function newQuestState(): QuestState {
  return { board: [], plan: { quest: null, squad: [] }, run: null, target: { kinds: [] }, completed: 0 };
}

/** A squad unit's number in choice ids: a merc's place in the roster; a thrall's 't' and its place among the thralls (D-1103 point 1124). */
const mercNo = (s: GameState, id: string): string => { const i = s.roster.mercs.findIndex(m => m.id === id); return i >= 0 ? String(i + 1) : `t${s.roster.thralls.findIndex(m => m.id === id) + 1}`; };
/** Units free to go (D-1103 point 1124: thralls too, at full damage since point 1374; was D-0299's thralls never quest; D-0308: one with no battle skill may go, for checks). */
const goers = (s: GameState) => allUnits(s).filter(m => !isLoaned(s, m.id) && !laidUp(m)); // a merc on a Merc loan (D-0405) is away already; D-1103 point 1422: a laid-up one stays home
/** Auto-pick's order (fillSquad, shownSquad): Patients last (playtest round 6: Fill sent a hurt merc off its Infirmary bed), then the strongest by Power, then the fewest injuries. */
const autoOrder = (s: GameState, ms: GameState['roster']['mercs']) => {
  const rest = (id: string): number => (resting(s, id) ? 1 : 0);
  return [...ms].sort((a, b) => rest(a.id) - rest(b.id) || power(s, b) - power(s, a) || a.injuries.length - b.injuries.length);
};
/** Auto-pick: fills `squad` in place to `size` in autoOrder; the last place waits for a merc while none is in (point 2200). `fits`: who may join now. */
function autoSquad(s: GameState, squad: string[], size: number, fits: (m: Merc) => boolean = () => true): string[] {
  const free = autoOrder(s, goers(s).filter(m => !squad.includes(m.id)));
  while (squad.length < size && free.length) {
    const needMerc = squad.length === size - 1 && squad.every(id => findUnit(s, id)?.thrall), i = needMerc ? free.findIndex(m => !m.thrall) : 0;
    if (i < 0) break;
    const m = free.splice(i, 1)[0]!;
    if (fits(m)) squad.push(m.id);
  }
  return squad;
}
const KIND_LABEL: Record<string, string> = { gold: 'gold', recruit: 'recruit Strangers', captive: 'captive Strangers', relic: 'relics', goods: 'goods' };

/** Choices on the board (pick, squad, skip), the run (go, go all; D-0730: no Retreat), the Market, Unknowns (sell) and the War Room card (target). */
export function questChoices(s: GameState): Choice[] {
  const out: Choice[] = [], q = s.quest, sc = s.screen.name;
  if (s.phase === 'plan' && sc === 'board') {
    const plan = q.plan, sel = q.board.find(x => x.id === plan.quest);
    if (sel && !squadLack(s, sel.size)) {
      const mult = goldMult(plan.squad.map(id => findUnit(s, id)!).filter(Boolean));
      // E-0043 r8b: and what the squad leaves unserved at home (their slots idle, D-0320), so Morale and Prestige move in steps
      // the player chose (E-0042: fighters holding need Jobs swung Morale 4–9 points a week)
      const away = awayCost(s, plan.squad);
      const notes = [
        ...away.needs.map(n => n.text),
        ...(away.prestige ? [`Prestige held −${away.prestige} next week`] : []),
      ];
      out.push({ id: 'ok', label: `Send ${plan.squad.map(id => findUnit(s, id)?.name).join(', ')} on ${sel.title}, then go to the base${notes.length ? ` (${notes.join('; ')})` : ''}`, cmd: { t: 'confirmPlan' }, preview: { goldMult: mult, gold: Math.round(questGold(sel) * mult), away } });
    }
    if (sel && plan.squad.length < sel.size && goers(s).length >= sel.size && goers(s).some(m => !m.thrall)) out.push({ id: 'fill', label: 'Fill the squad', group: 'squad', cmd: { t: 'fillSquad' } });
    if (sel && plan.squad.length) out.push({ id: 'clear', label: 'Clear the squad', group: 'squad', cmd: { t: 'clearSquad' } }); // D-1103 point 1609
    q.board.forEach((x, i) => {
      if (x.id !== plan.quest && goers(s).length >= x.size) out.push({ id: `q${i + 1}`, label: `Pick ${x.difficulty}: ${x.title} (Lv ${x.level}, squad ${x.size}, reward ${rewardText(x)})`, group: 'quest', cmd: { t: 'selectQuest', quest: x.id }, preview: { budget: x.budget, gold: questGold(x), nodes: x.nodes.length } });
    });
    if (sel) {
      for (const m of goers(s)) {
        const n = mercNo(s, m.id), at = plan.squad.indexOf(m.id);
        if (at >= 0) {
          out.push({ id: `x${n}`, label: `Remove ${m.name}`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'remove' } });
          if (at > 0) out.push({ id: `u${n}`, label: `Move ${m.name} up to slot ${at}`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'up' } });
        } else if (plan.squad.length < sel.size && workFits(s, m)) { // D-1103 point 1031: only the manpower limit's worth works
          out.push({ id: `a${n}`, label: `Add ${m.name} (Power ${power(s, m)}, HP ${m.hp}/${maxHp(m)}, injuries ${m.injuries.length}/${P.roster.maxInjuries}; a down: ${downText(m, dealtStar(sel))})`, group: 'squad', cmd: { t: 'squad', unit: m.id, op: 'add' }, preview: { power: power(s, m), injuries: m.injuries.length, hp: m.hp, maxHp: maxHp(m) } });
        }
      }
      out.push(...itemChoices(s, sel)); // D-0993: each squad merc's battle item, picked on the quest screen
    }
    out.push({ id: 'skip', label: 'No quest this week: everyone works', cmd: { t: 'skipQuest' } });
  }
  if (s.phase === 'run' && sc === 'run' && q.run && !q.run.result) {
    const run = q.run, n = run.quest.nodes[run.at]!;
    out.push({ id: 'go', label: `On to node ${run.at + 1}/${run.quest.nodes.length}: ${n.kind === 'check' ? `${n.place}, ${n.skill} check` : n.kind === 'treasure' ? 'the treasure' : n.boss ? 'boss fight' : 'fight'}`, cmd: { t: 'go' } });
    out.push({ id: 'goall', label: 'Play the rest of the quest', cmd: { t: 'goAll' } });
  }
  if (s.phase === 'plan' && sc === 'market') {
    // D-1138: one unit of each good on the stall (w<n>, its place among the open goods); any amount is the buyGoods command outside the choices
    stallGoods(s).forEach((g, i) => {
      if (!buyWhy(s, g, 1)) out.push({ id: `w${i + 1}`, label: `Buy 1 ${g} for ${stallCost(s, g, 1)} gold (${Math.round(stallUnit(s, g) * 100) / 100} a unit; any amount: buy ${g} <n>)`, group: 'buy', cmd: { t: 'buyGoods', good: g, qty: 1 }, preview: { price: stallCost(s, g, 1), qty: 1, good: g, unit: stallUnit(s, g) } });
    });
  }
  if (s.phase === 'plan' && (sc === 'pens' || sc === 'broker')) { // the Broker's Hall's page too (the captives' main menu, 2026-12-17)
    // D-0428: the pens screen sells its captives; D-1103 point 1684: no Unknown and no Stranger sells
    // D-1103 point 1165 (the designer: "remove relic sleling menu from market. relic selling is done via relic menu"): no relic here (the Relic menu's rsl<n>)
    // D-1103 point 1234 (the designer: "also remove the selling thrall/captive from market menu"); point 1282 ("remove selling unknowns from market"): the Market sells nothing
    sellables(s).filter(x => x.kind === 'captive').forEach(x => out.push({ id: `sell${idNum(x.id)}`, label: `Sell ${x.name} for ${x.price} gold`, group: 'sell', cmd: { t: 'sell', kind: x.kind, id: x.id }, preview: { price: x.price } }));
  }
  // D-1068: the Captive Market's candidate on its card: buy it (cmb; no markup) or let it go (cmp)
  // D-0305: War Room T2 targeting on its building card: tick reward kinds; D-1099 point 6: each ticked kind leans its loot row (x P.loot.leanMult, D-1099 point 17)
  // D-1103 point 1244: the quests dealt (War Room's card), any mix its upgrades opened; picked from next week's board (bm<n>, MIXES' order)
  if (s.phase === 'plan' && sc === 'building' && s.screen.id === 'War Room' && mediumOpen(s)) {
    const now = boardMix(s);
    MIXES.forEach(({ id }, i) => { if (id !== now && mixOpen(s, id)) out.push({ id: `bm${i + 1}`, group: 'boardMix', cmd: { t: 'boardMix', mix: id }, label: `Deal ${mixText(s, id)} from next week's board (now ${mixText(s, now)})` }); });
  }
  if (s.phase === 'plan' && sc === 'building' && s.screen.id === 'War Room' && targetingOpen(s)) {
    const t = q.target;
    let n = 0;
    for (const k of TARGET_KINDS) {
      const on = t.kinds.includes(k), later = k === 'captive' && !pensOpen(s); // D-1103 point 1024: listed before the pens (D-0428: none drop until they stand)
      out.push({ id: `tg${++n}`, label: `${on ? 'Untick' : 'Tick'} ${KIND_LABEL[k]} for next week's board: more of them in the loot${later ? ' once the pens stand' : ''} (now ${on ? 'on' : 'off'})`, group: 'target', cmd: { t: 'target', kind: k, on: !on } });
    }
    // D-1103 point 1138 (point 1116's skip, moved to the T3 Do not drop): at most one kind, never gold, drops at a fifth of its chance; picking another moves the one
    if (doNotDropOpen(s)) for (const k of OFF_KINDS) {
      const off = t.off === k, pct = Math.round((1 - P.loot.offMult) * 100);
      out.push({ id: `tx${TARGET_KINDS.indexOf(k) + 1}`, group: 'targetOff', cmd: { t: 'targetOff', kind: off ? null : k },
        label: off ? `Let ${KIND_LABEL[k]} drop as usual again (now ${pct}% less likely)` : `Do not drop ${KIND_LABEL[k]}: ${pct}% less likely in next week's rewards${t.off ? ` (in place of ${KIND_LABEL[t.off]}; one at a time)` : ''}` });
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
      if (cmd.op === 'add' && at < 0) { const m = findUnit(s, cmd.unit); if (m && laidUp(m)) return err(ev, `${m.name} is laid up (${P.roster.maxInjuries} injuries): the Infirmary first`); if (m && !workFits(s, m)) return err(ev, workBlock(s, m)); plan.squad.push(cmd.unit); bark(s, m, 'quest', ev); } // point 1031 // D-0625; its item slot starts empty (the designer 2026-11-20)
      if (cmd.op === 'remove' && at >= 0) { plan.squad.splice(at, 1); trimPack(s); }
      if (cmd.op === 'up' && at > 0) [plan.squad[at - 1], plan.squad[at]] = [plan.squad[at]!, plan.squad[at - 1]!];
      return;
    }
    case 'fillSquad': {
      const size = q.board.find(x => x.id === plan.quest)?.size ?? 0;
      autoSquad(s, plan.squad, size, m => workFits(s, m)); // as the board's odds pick (shownSquad); item slots start empty; point 1031: within the manpower limit
      return;
    }
    case 'clearSquad': plan.squad = []; trimPack(s); return; // point 1609: their battle items go back, as with Remove
    case 'packItem': applyPack(s, cmd.unit, cmd.item, ev); return;
    case 'confirmPlan': { // D-1117: the send-off (point 182): the front merc's shout and SENT, in words for the text UI
      s.screen = { name: 'base' };
      const sel = q.board.find(x => x.id === plan.quest), sh = sel ? sendOffLine(s, sel.id, plan.squad) : null;
      if (sel && sh) ev.push({ t: 'sendOff', quest: sel.id, unit: sh.unit, line: sh.line, text: `SENT: ${sel.title}. ${findUnit(s, sh.unit)!.name}: “${sh.line}” The squad gives its battle cry and marches out (it departs at End week).` });
      return;
    }
    case 'skipQuest': q.plan = { quest: null, squad: [] }; s.screen = { name: 'base' }; return; // D-0305: nobody away (no pack)
    case 'go': advanceRun(s, ev); return;
    case 'goAll': while (q.run && !q.run.result) advanceRun(s, ev); return;
    case 'boardMix': { // D-1103 point 1244: the top mix is stored as none, so a later upgrade's mix follows on its own
      if (!MIXES.some(m => m.id === cmd.mix) || !mixOpen(s, cmd.mix)) { ev.push({ t: 'error', text: 'That mix of quests is not open.' }); return; }
      if (cmd.mix === topMix(s)) delete q.mix; else q.mix = cmd.mix;
      ev.push({ t: 'info', text: `War Room: ${mixText(s, cmd.mix)} quests from next week's board.` });
      return;
    }
    case 'targetOff': { // D-1103 points 1116, 1138: one kind damped (Do not drop); a damped kind is no longer leaned
      q.target = { kinds: cmd.kind ? q.target.kinds.filter(k => k !== cmd.kind) : q.target.kinds, ...(cmd.kind ? { off: cmd.kind } : {}) };
      ev.push({ t: 'info', text: cmd.kind ? `War Room: ${KIND_LABEL[cmd.kind]} ${Math.round((1 - P.loot.offMult) * 100)}% less likely in next week's rewards.` : 'War Room: Do not drop cleared.' });
      return;
    }
    case 'target': {
      const ks = q.target.kinds.filter(k => k !== cmd.kind);
      const off = cmd.on && q.target.off === cmd.kind ? null : q.target.off; // point 1116: a kind ticked is no longer damped
      q.target = { kinds: cmd.on ? [...ks, cmd.kind] : ks, ...(off ? { off } : {}) };
      ev.push({ t: 'info', text: `War Room: ${KIND_LABEL[cmd.kind]} ${cmd.on ? 'ticked' : 'unticked'} for next week's board.` });
      return;
    }
    case 'buyGoodsMany': { // D-1103 point 1520: the Stock up order, in its order, each as many units as the gold still buys
      let got = 0;
      for (const [g, n] of Object.entries(cmd.goods)) {
        const unit = stallUnit(s, g), q = Math.min(Math.floor(n), unit > 0 ? Math.floor(s.gold / unit + 1e-9) : 0);
        if (q >= 1 && !buyWhy(s, g, q) && buyGoods(s, g, q, ev)) got++;
      }
      if (!got) err(ev, 'Nothing bought: the Market is closed, or there is not enough gold.');
      return;
    }
    case 'buyGoods': { const why = buyWhy(s, cmd.good, cmd.qty); if (why || !buyGoods(s, cmd.good, cmd.qty, ev)) err(ev, `Cannot buy ${cmd.qty} ${cmd.good}: ${why ?? 'no'}.`); return; } // D-1138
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
  // D-1095: a staffed Inn (output last week) gives a recruit ticket; its Effectiveness raises the ticket's rarity (D-1099 point 5), never the count
  // D-1103 point 1251: one for each Recruiter at work (the T3 second place), each at the rarity its own work raises
  // D-1103 point 1499: at most one a week, the best of the Inn's rolls (its staff's work x its Effectiveness)
  if (buildingOutput(s, 'Inn') > 0) {
    {
      const t = innTicket(s), seek = innSeek(s); // D-0939: the notices' leans on every recruit, free
      s.roster.tickets.push(t);
      prepareUnit(s, t); // D-0721 part 3: the recruit rolled now (at the End week click when the week is prepared), its AI calls asked
      tally(s, 'unknown');
      ev.push({ t: 'info', text: `The Inn${seek ? ` (looking for ${seek})` : ''}: ${ticketShown(t)}.` });
    }
  }
  // D-1095: a staffed Captive Market (output last week) gives a captive ticket, free, as the Inn does (its Effectiveness the ticket's rarity)
  for (const ct of captiveMarketTickets(s)) { // point 1251: one a Trafficker at work
    s.roster.tickets.push(ct);
    prepareUnit(s, ct);
    tally(s, 'unknown');
    const seek = lookFor(s, CAPTIVE_MARKET);
    ev.push({ t: 'info', text: `The ${CAPTIVE_MARKET}${seek ? ` (looking for ${seek})` : ''}: ${ticketShown(ct)}.` });
  }
}
