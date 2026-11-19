// engine/quest/run: a quest in progress, node by node (D-0305): fights through engine/fight, checks, drops on nodes,
// injuries and banking (D-0730: no Retreat; a quest sent plays to its end). Design: docs/design/quests.md "A run", "Injuries and healing", Open details.

import { P } from '../params';
import { chance } from '../rng';
import { isBattleSkill, type SkillName } from '../data';
import type { Drop, FightResult, GameEvent, GameState, Merc, NodeFacts, Quest, Run } from '../types';
import { clamp, clone, findMerc, tally } from '../util';
import { fightInput, fightLine, healShare, makeFoes, questMaxHp, runFight, softens, startHp } from '../fight';
import { BATTLE_ITEM } from '../data';
import { goodValue } from '../base/tree';
import { RATION_GOOD } from '../stock';
import { giveItem, itemLabel } from '../inventory';
import { answers, packAtDeparture, packCost } from './items';
import { attrFrom10, effLevel, hasTrait, injure, maxHp, prepareUnit, pushFind, rareTicket, ticketShown, ticketValue } from '../roster';
import { runAfterRequest, runRequest } from '../text';
import { ensureDialogue, speakAfter, speakIntro, speakNode } from './dialogue';
import { foreseeCopy } from './foresee';

/** The squad's living mercs, in order (a dead merc has left the roster, D-0305). */
export const living = (s: GameState, run: Run): Merc[] => run.squad.filter(id => !run.deaths.includes(id)).map(id => findMerc(s, id)).filter((m): m is Merc => !!m);

/** D-0298: squad CHA (+1% a point from 10, summed) and Temperate/Greedy adjust the quest's gold, on top of the budget. */
export function goldMult(mercs: Merc[]): number {
  const q = P.quest;
  const m = mercs.reduce((a, x) => a + q.chaGold * attrFrom10(x, 'CHA') + Object.entries(q.traitGold).reduce((t, [k, v]) => t + (hasTrait(x, k) ? v : 0), 0), 1);
  return Math.max(0, m);
}

/**
 * D-0324: a check ignores the skill's stars; the skill's attribute counts, through D-0325's level (roster `effLevel`).
 * quests.md Open details "Check odds" (Claude's reading, E-0039 r6): pass = checkAt + checkSlope × (level ÷ quest level − 1),
 * clamped 5–95%.
 */
export function checkChance(m: Merc, skill: SkillName, questLevel: number, item?: string): number {
  const q = P.quest, map = item && BATTLE_ITEM[item]?.effect === 'map' ? P.items.map : 0; // D-0982: the Map, +30% on a check its carrier takes
  return clamp(q.checkAt + q.checkSlope * (effLevel(m, skill) / Math.max(1, questLevel) - 1) + map, q.checkClamp[0]!, q.checkClamp[1]!);
}

/** D-0305, D-0308, D-0324: the engine sends the squad's merc with the highest D-0325 level (the best odds at any quest level), then squad order. */
export function checker(mercs: Merc[], skill: SkillName): Merc | undefined {
  return mercs.reduce<Merc | undefined>((best, m) => (!best || effLevel(m, skill) > effLevel(best, skill) + 1e-9 ? m : best), undefined);
}

export const dropText = (d: Drop): string => (d.kind === 'goods' ? `${d.qty} ${d.good}` : ticketShown(d.ticket)); // D-0466: its leans as data

/** End week with a full plan: the squad departs (D-0305). Sets s.quest.run; the week module sets the phase. Returns the foresee copy
 *  (D-0599), the run played to its end on it, which the week module carries on to prepare next week (D-0721). */
export function startRun(s: GameState, ev: GameEvent[]): GameState {
  const quest = s.quest.board.find(x => x.id === s.quest.plan.quest)!;
  const squad = s.quest.plan.squad.filter(id => findMerc(s, id));
  // D-0993: the pack departs as planned while the stock still covers it; its upkeep is drawn as the week resolves (runHomeWork)
  const items = packAtDeparture(s, quest, ev), upkeep = packCost(s, quest, items);
  s.quest.run = {
    quest: clone(quest) as Quest, squad, at: 0, hp: Object.fromEntries(squad.map(id => [id, startHp(s, findMerc(s, id)!, items[id], items)])), // D-0406: Dread Fog starts the squad at half HP
    banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, deaths: [], skillUse: {}, log: [], result: null, paid: null, checks: [],
    ...(Object.keys(items).length ? { items, upkeep, spent: {}, soft: softens(quest, items), right: Object.entries(items).filter(([u, i]) => answers(s, quest, BATTLE_ITEM[i]!, u).counters.length).length } : {}),
  };
  if (Object.keys(items).length) s.quest.lastItems = { ...(s.quest.lastItems ?? {}), ...items }; // the artifact: each merc remembers its last item
  const text = `The squad sets out: ${quest.title}.${Object.keys(items).length ? ` Packed: ${Object.entries(items).map(([u, i]) => `${findMerc(s, u)?.name ?? u} ${BATTLE_ITEM[i]?.name ?? i}`).join(', ')}.` : ''}`;
  s.quest.run.log.push(text);
  ev.push({ t: 'depart', quest: quest.id, text });
  runRequest(s, s.quest.run); // ui-ai.md: the run call at departure (its before lines; precomputed at plan time)
  // D-0721 part 3: the squad carries the quest's Unknowns: each unit one's recruit is rolled now (hidden), its AI calls asked
  for (const n of s.quest.run.quest.nodes) if (n.drop?.kind === 'ticket') prepareUnit(s, n.drop.ticket);
  const f = foreseeCopy(s);
  s.quest.run.foreseen = f.foreseen; // D-0599: the whole run played on a copy; the real state is untouched
  runAfterRequest(s, s.quest.run);   // D-0599: the lines after each node and the way home, from the foreseen facts
  return f.copy;
}

/** Passing a node banks its drop (D-0305). */
function bankDrop(run: Run, d: Drop | null, ev: GameEvent[]): void {
  if (!d) return;
  if (d.kind === 'goods') run.banked.goods[d.good] = (run.banked.goods[d.good] ?? 0) + d.qty;
  else run.banked.tickets.push(d.ticket);
  const text = `Found: ${dropText(d)}.`;
  run.log.push(text);
  ev.push({ t: 'drop', drop: d, text });
}

/**
 * A check's "reward shrinks" (D-0305): the cut comes off the banked gold first, then the gold still on the line (later fights,
 * last first).
 */
function shrink(run: Run, amount: number): number {
  let left = amount;
  const cut = Math.min(run.banked.gold, left);
  run.banked.gold -= cut; left -= cut;
  for (let i = run.quest.nodes.length - 1; i >= run.at && left > 0; i--) {
    const n = run.quest.nodes[i]!;
    if (n.kind !== 'fight') continue;
    const c = Math.min(n.gold, left);
    n.gold -= c; left -= c;
  }
  return amount - left;
}

/**
 * A fight node: HP carries; 0 HP = out, 1 injury, back at 1 HP next fight; the 4th injury kills (D-0305; roster's injure).
 */
function playFight(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!, q = run.quest;
  if (node.kind !== 'fight') return;
  const alive = living(s, run);
  if (!alive.length) { run.result = 'wipe'; return; }
  const mercs = fightLine(s, alive, run.hp, run.items, run.spent), foes = makeFoes(q, idx, s.rng); // D-0977: each merc's item counted
  const res = runFight(fightInput(q, mercs, foes, run.items, !!run.soft), s.rng);
  ev.push(...res.events);
  const facts = fightFacts(idx, res, Object.fromEntries(mercs.map(m => [m.id, m.maxHp])), foes.find(f => f.boss)?.id);
  for (const m of res.mercs) {
    run.hp[m.id] = m.downed ? 1 : m.hp; // D-0305: back at 1 HP in the next fight
    if (m.spent) (run.spent ??= {})[m.id] = true; // a once-a-quest item used up
    if (!m.downed) continue;
    const name = findMerc(s, m.id)?.name ?? m.id, from = ev.length, died = injure(s, m.id, ev);
    const inj = ev.slice(from).find(e => e.t === 'injury');
    if (inj && inj.t === 'injury') { (run.injuries[m.id] ??= []).push(inj.injury); run.log.push(`${name} goes down: ${inj.injury}.`); }
    if (died) { run.deaths.push(m.id); run.log.push(`${name} dies of the 4th injury.`); }
    facts.down!.push({ unit: m.id, injury: inj?.t === 'injury' ? inj.injury : '', dead: died });
  }
  const fired = itemsFired(res, run.items);
  if (fired.length) facts.items = fired;
  (run.facts ??= []).push(facts);
  // D-0561 item 11: a fight trains the skill each merc fought with: its class skill, or a no-skill merc's best skill at the
  // fight's rate (marked "fight:" so a check of it keeps its own rate); each merc who fought it
  for (const m of alive) run.skillUse[m.id] = [...(run.skillUse[m.id] ?? []), ...(res.skillUse[m.id] ?? []).map(k => (isBattleSkill(k) ? k : `fight:${k}`))];
  if (res.won) {
    // D-0324: a fixed heal after each fight, every merc still in the squad (the downed back at 1 HP too); injuries stay (D-0305)
    // whole HP (E-0039 playtest r5: the run line read 235.75 HP); shown as a heal event (GUI) and a run log line (both UIs)
    const end = res.events.at(-1)?.at ?? 0, healed: string[] = [];
    for (const m of living(s, run)) {
      const it = run.items?.[m.id], mx = questMaxHp(m, it, run.items), was = run.hp[m.id] ?? 1, hp = Math.min(mx, was + Math.round(healShare(it) * mx)); // D-0983: the Bandages, the Padded jack
      run.hp[m.id] = hp;
      if (hp > was) { ev.push({ t: 'heal', at: end, unit: m.id, amount: hp - was, hp, text: `${m.name} patches up: +${hp - was} HP (${hp}/${mx}).` }); healed.push(`${m.name} +${hp - was} HP`); }
    }
    run.fightsWon++;
    run.banked.gold += node.gold; // quests.md Open details: the fight's share of the gold, banked as it is won
    run.log.push(`Fight ${idx + 1} won${node.boss ? ` (${q.bossName})` : ''}: +${node.gold} gold.${healed.length ? ` Patched up after it: ${healed.join(', ')}.` : ''}`);
    bankDrop(run, node.drop, ev);
  } else if (res.outcome === 'wipe') {
    run.result = 'wipe';
  } else {
    run.result = 'retreat'; // D-0561 item 6: the hard stop, a lost fight: the squad pulls back with what it banked
    run.log.push(`Fight ${idx + 1} runs past ${P.fight.hardStop}s: the squad pulls back.`);
  }
}

/**
 * D-0599: a fight's facts from its result (flavor only): HP shares at the fight's end, before the patch-up; `down` is filled by
 * playFight with each downed merc's injury. A merc's damage share is of the squad's whole damage.
 */
function fightFacts(index: number, res: FightResult, maxHp: Record<string, number>, boss: string | undefined): NodeFacts {
  const a = P.ai, f: NodeFacts = { index, kind: 'fight', outcome: res.outcome, down: [] };
  const share = (m: FightResult['mercs'][number]): number => (m.downed ? 0 : m.hp / Math.max(1, maxHp[m.id] ?? 1));
  const dealt = res.mercs.reduce((x, m) => x + m.dealt, 0), most = (k: 'dealt' | 'taken') => [...res.mercs].sort((x, y) => y[k] - x[k])[0];
  if (res.mercs.length > 1 && dealt > 0) {
    const top = most('dealt')!, tank = most('taken')!;
    f.top = { unit: top.id, share: Math.round((top.dealt / dealt) * 100) / 100 };
    if (tank.taken > 0 && tank.id !== top.id) f.tank = tank.id;
  }
  const up = res.mercs.filter(m => !m.downed), low = [...up].sort((x, y) => share(x) - share(y))[0];
  if (low && share(low) < a.closeCall) f.close = { unit: low.id, share: Math.round(share(low) * 100) / 100 };
  if (res.won && up.length === res.mercs.length && up.every(m => share(m) >= a.flawless)) f.flawless = true;
  if (res.events.some(e => e.t === 'clock')) f.slow = true;
  if (res.won && boss) {
    const blow = res.events.find(e => e.t === 'act' && e.side === 'merc' && e.hits.some(h => h.to === boss && h.down));
    if (blow?.t === 'act') f.killer = blow.unit;
  }
  return f;
}

/**
 * The packed battle items that took effect in a fight, by carrier (NodeFacts.items, flavor only; read off the result, no rng): a
 * once-a-quest item used up (Healing draught, Smelling salts), an attack item's shot (bombs, scrolls), a poison's damage on a foe.
 */
function itemsFired(res: FightResult, items: Record<string, string> | undefined): { unit: string; item: string }[] {
  if (!items) return [];
  return res.mercs.flatMap(m => {
    const id = items[m.id], d = id ? BATTLE_ITEM[id] : undefined;
    if (!id || !d) return [];
    const fired = !!m.spent || res.events.some(e => (e.t === 'act' && e.kind === 'item' && e.unit === m.id)
      || (d.effect === 'poison' && e.t === 'hurt' && e.side === 'foe' && e.cause.split(', ').includes(d.name)));
    return fired ? [{ unit: m.id, item: id }] : [];
  });
}

/** A check node (D-0305, D-0308): the best merc in its skill tries; the outcome is immediate only (grow, shrink or fail). */
function playCheck(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!;
  if (node.kind !== 'check') return;
  const m = checker(living(s, run), node.skill);
  if (!m) { run.result = 'wipe'; return; }
  const p = checkChance(m, node.skill, run.quest.level, run.items?.[m.id]), passed = chance(s.rng, p);
  (run.skillUse[m.id] ??= []).push(node.skill); // D-0298: the check's skill gains XP
  const out = passed ? node.pass : node.fail;
  let what: string;
  if (out.kind === 'grow') { run.banked.gold += out.amount; what = `reward +${out.amount} gold`; }
  else if (out.kind === 'shrink') what = `reward −${shrink(run, out.amount)} gold`;
  else { run.result = 'failed'; what = 'the quest fails'; }
  // the Reward screen's checks summary, from the values above (no rule reads it, no rng draw)
  (run.checks ??= []).push({ node: idx, skill: node.skill, unit: m.id, chance: p, pass: passed, ends: run.result === 'failed' });
  const map = run.items?.[m.id] && BATTLE_ITEM[run.items[m.id]!]?.effect === 'map' ? [{ unit: m.id, item: run.items[m.id]! }] : []; // the Map, on its carrier's check
  (run.facts ??= []).push({ index: idx, kind: 'check', skill: node.skill, actor: m.id, passed, ends: run.result === 'failed', ...(map.length ? { items: map } : {}) }); // D-0599
  const text = `${m.name} ${passed ? 'passes' : 'fails'} the ${node.skill} check (${Math.round(p * 100)}%): ${what}.`;
  run.log.push(text);
  ev.push({ t: 'check', skill: node.skill, unit: m.id, chance: p, passed, text });
  speakAfter(s, run, idx, ev);
  if (!run.result) bankDrop(run, node.drop, ev);
}

/**
 * Play the next node; the run resolves on its own (D-0305). Sets run.result when the line ends, the squad wipes or a check
 * fails it.
 */
export function advanceRun(s: GameState, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || run.result) return;
  const node = run.quest.nodes[run.at]!, idx = run.at;
  ev.push({ t: 'node', index: idx, kind: node.kind, text: `Node ${idx + 1}/${run.quest.nodes.length}: ${node.kind === 'check' ? `${node.skill} check` : node.boss ? `boss fight (${run.quest.bossName})` : `fight (${node.foes} foes)`}.` });
  ensureDialogue(s, run);
  const actor = node.kind === 'check' ? checker(living(s, run), node.skill)?.id ?? '' : '';
  if (idx === 0) speakIntro(s, run, ev); // D-1075: the squad's words on the quest as it sets out
  speakNode(s, run, idx, 'before', ev, actor);
  if (node.kind === 'fight') { playFight(s, run, idx, ev); speakAfter(s, run, idx, ev); }
  else playCheck(s, run, idx, ev);
  run.at++;
  if (!run.result && run.at >= run.quest.nodes.length) {
    run.result = 'win';
    // D-0996: a hard or nightmare quest's consumable comes home with a win
    if (run.quest.itemDrop) { (run.banked.items ??= []).push(run.quest.itemDrop); const text = `Found: ${itemLabel(run.quest.itemDrop)}.`; run.log.push(text); ev.push({ t: 'info', text }); }
  }
  // quests.md Open details (Claude's reading, E-0039 r4): a wipe keeps what was banked, gold and drops; the
  // injuries are the price (v4's 20% gold and lost drops made one bad fight cost the whole week)
  if ((run.result as Run['result']) === 'wipe') run.log.push('The squad is wiped out.');
  if (run.result) endLine(run, ev);
}

function endLine(run: Run, ev: GameEvent[]): void {
  const text = `Quest over: ${run.result}, ${run.banked.gold} gold banked, ${Object.keys(run.banked.goods).length + run.banked.tickets.length} drops.`;
  run.log.push(text);
  ev.push({ t: 'questEnd', result: run.result!, gold: run.banked.gold, text });
}

/** Step 1: bank the ended run: gold × the squad's CHA and trait factor (D-0298), goods to stock, Unknowns to the roster. */
export function bankRun(s: GameState, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || !run.result || run.paid != null) return;
  const pay = Math.round(run.banked.gold * goldMult(living(s, run)) * (run.quest.goldMult ?? 1)); // D-0406: Favourable Omens
  // D-1049: the quest pays its 1x part in goods (P.quest.goodsShare of the pay, by difficulty): the goods the company ate last week, by
  // value (else its tier-1 basics), so the squad's week feeds the company's consumption; the rest is gold
  // D-1054: of the surplus over 1x, P.quest.materialShare (by the tier of the quest's level) in that tier's build materials, which pay the
  // purchases' goods part (the price includes material cost); the rest gold
  // D-1055: the split applies to the whole pay, the drops banked at their budget value (goods at the D-0305 discount, Unknowns at their
  // worth) with the gold: the 1x part and the materials are taken from the gold, the drops stay as they are
  const dropValue = Object.entries(run.banked.goods).reduce((a, [g, n]) => a + n * goodValue(g) * P.base.wpToGold * P.quest.goodsDiscount, 0) + run.banked.tickets.reduce((a, t) => a + ticketValue(t), 0);
  const total = pay + dropValue, tier = P.quest.tierStart.filter(l => run.quest.level >= l).length || 1;
  const goodsGold = Math.min(pay, Math.round(total * (P.quest.goodsShare?.[run.quest.difficulty] ?? 0)));
  // D-1056: the materials are a share of the gold left after the 1x part (the spendable surplus), never the rest of the pay
  const matGold = Math.min(pay - goodsGold, Math.round((pay - goodsGold) * (P.quest.materialShare[tier - 1] ?? 0))), paid = pay - goodsGold - matGold;
  if (matGold > 0) { const ms = P.base.costMaterials[tier - 1] ?? []; for (const g of ms) { const n = Math.round((matGold / P.base.wpToGold / ms.length / goodValue(g)) * 100) / 100; if (n > 0) run.banked.goods[g] = (run.banked.goods[g] ?? 0) + n; } }
  run.paid = paid;
  s.gold += paid;
  if (goodsGold > 0) {
    const ate = Object.entries(s.base.flows ?? {}).filter(([, f]) => (f.used ?? 0) > 0).map(([g, f]) => [g, f.used * goodValue(g)] as [string, number]);
    const pool = ate.length ? ate : Object.values(RATION_GOOD).map(g => [g, 1] as [string, number]), tot = pool.reduce((a, [, v]) => a + v, 0);
    for (const [g, v] of pool) { const n = Math.round(((goodsGold / P.base.wpToGold) * (v / tot) / goodValue(g)) * 100) / 100; if (n > 0) run.banked.goods[g] = (run.banked.goods[g] ?? 0) + n; }
  }
  for (const [g, n] of Object.entries(run.banked.goods)) s.stock[g] = (s.stock[g] ?? 0) + n;
  s.roster.tickets.push(...run.banked.tickets);
  for (const t of run.banked.tickets) prepareUnit(s, t); // D-0721: rolled at departure already; nothing new
  for (const it of run.banked.items ?? []) giveItem(s, it); // D-0996: the quest's consumable
  tally(s, 'unknown', run.banked.tickets.length);
  if (run.result === 'win') s.quest.completed++;
  ev.push({ t: 'info', text: `Quest rewards banked: ${paid} gold${Object.entries(run.banked.goods).map(([g, n]) => `, ${n} ${g}`).join('')}${run.banked.tickets.length ? `, ${run.banked.tickets.length} Unknowns` : ''}${(run.banked.items ?? []).map(i => `, ${itemLabel(i)}`).join('')}.` });
  // D-0426 item 4: a rare Unknown come home (a material one, a high-star recruit or captive) gets its moment (the Reward screen shows it too)
  for (const t of run.banked.tickets) if (rareTicket(t)) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
}
