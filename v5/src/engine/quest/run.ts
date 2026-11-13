// engine/quest/run: a quest in progress, node by node (D-0305): fights through engine/fight, checks, drops on nodes,
// Retreat, injuries and banking. Design: docs/design/quests.md "A run", "Injuries and healing", Open details.

import { P } from '../params';
import { chance } from '../rng';
import { isBattleSkill, type SkillName } from '../data';
import type { Drop, GameEvent, GameState, Merc, Quest, Run } from '../types';
import { clamp, clone, findMerc, tally } from '../util';
import { fightMerc, makeFoes, runFight, startHp } from '../fight';
import { attrFrom10, effLevel, hasTrait, injure, maxHp, pushFind, rareTicket, ticketShown } from '../roster';
import { aiLine, runRequest } from '../text';
import { ensureDialogue, speakNode } from './dialogue';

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
export function checkChance(m: Merc, skill: SkillName, questLevel: number): number {
  const q = P.quest;
  return clamp(q.checkAt + q.checkSlope * (effLevel(m, skill) / Math.max(1, questLevel) - 1), q.checkClamp[0]!, q.checkClamp[1]!);
}

/** D-0305, D-0308, D-0324: the engine sends the squad's merc with the highest D-0325 level (the best odds at any quest level), then squad order. */
export function checker(mercs: Merc[], skill: SkillName): Merc | undefined {
  return mercs.reduce<Merc | undefined>((best, m) => (!best || effLevel(m, skill) > effLevel(best, skill) + 1e-9 ? m : best), undefined);
}

export const dropText = (d: Drop): string => (d.kind === 'goods' ? `${d.qty} ${d.good}` : ticketShown(d.ticket)); // D-0466: its leans as data

/** End week with a full plan: the squad departs (D-0305). Sets s.quest.run; the week module sets the phase. */
export function startRun(s: GameState, ev: GameEvent[]): void {
  const quest = s.quest.board.find(x => x.id === s.quest.plan.quest)!;
  const squad = s.quest.plan.squad.filter(id => findMerc(s, id));
  s.quest.run = {
    quest: clone(quest) as Quest, squad, at: 0, hp: Object.fromEntries(squad.map(id => [id, startHp(s, findMerc(s, id)!)])), // D-0406: Dread Fog starts the squad at half HP
    banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, deaths: [], skillUse: {}, log: [], result: null, paid: null, checks: [],
  };
  const text = `The squad sets out: ${quest.title}.`;
  s.quest.run.log.push(text);
  ev.push({ t: 'depart', quest: quest.id, text });
  runRequest(s, s.quest.run); // ui-ai.md: the run call at departure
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
 * last first). E-0039 r4: line first made a check just before a Retreat free.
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
 * retreatAt (D-0326): a Retreat pressed mid-fight cuts it at that second; what was taken before stands, the fight is not cleared.
 */
function playFight(s: GameState, run: Run, idx: number, ev: GameEvent[], retreatAt?: number): void {
  const node = run.quest.nodes[idx]!, q = run.quest;
  if (node.kind !== 'fight') return;
  const alive = living(s, run);
  if (!alive.length) { run.result = 'wipe'; return; }
  const res = runFight({
    level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune,
    mercs: alive.map(m => fightMerc(s, m, run.hp[m.id] ?? 1)), foes: makeFoes(q, idx, s.rng), retreatAt,
  }, s.rng);
  ev.push(...res.events);
  for (const m of res.mercs) {
    run.hp[m.id] = m.downed ? 1 : m.hp; // D-0305: back at 1 HP in the next fight
    if (!m.downed) continue;
    const name = findMerc(s, m.id)?.name ?? m.id, from = ev.length, died = injure(s, m.id, ev);
    const inj = ev.slice(from).find(e => e.t === 'injury');
    if (inj && inj.t === 'injury') { (run.injuries[m.id] ??= []).push(inj.injury); run.log.push(`${name} goes down: ${inj.injury}.`); }
    if (died) { run.deaths.push(m.id); run.log.push(`${name} dies of the 4th injury.`); }
  }
  // D-0561 item 11: a fight trains the skill each merc fought with: its class skill, or a no-skill merc's best skill at the
  // fight's rate (marked "fight:" so a check of it keeps its own rate); each merc who fought it
  for (const m of alive) run.skillUse[m.id] = [...(run.skillUse[m.id] ?? []), ...(res.skillUse[m.id] ?? []).map(k => (isBattleSkill(k) ? k : `fight:${k}`))];
  if (res.won) {
    // D-0324: a fixed heal after each fight, every merc still in the squad (the downed back at 1 HP too); injuries stay (D-0305)
    // whole HP (E-0039 playtest r5: the run line read 235.75 HP); shown as a heal event (GUI) and a run log line (both UIs)
    const end = res.events.at(-1)?.at ?? 0, healed: string[] = [];
    for (const m of living(s, run)) {
      const was = run.hp[m.id] ?? 1, hp = Math.min(maxHp(m), was + Math.round(P.fight.healAfterFight * maxHp(m)));
      run.hp[m.id] = hp;
      if (hp > was) { ev.push({ t: 'heal', at: end, unit: m.id, amount: hp - was, hp, text: `${m.name} patches up: +${hp - was} HP (${hp}/${maxHp(m)}).` }); healed.push(`${m.name} +${hp - was} HP`); }
    }
    run.fightsWon++;
    run.banked.gold += node.gold; // quests.md Open details: the fight's share of the gold, banked as it is won
    run.log.push(`Fight ${idx + 1} won${node.boss ? ` (${q.bossName})` : ''}: +${node.gold} gold.${healed.length ? ` Patched up after it: ${healed.join(', ')}.` : ''}`);
    bankDrop(run, node.drop, ev);
  } else if (res.outcome === 'wipe') {
    run.result = 'wipe';
  } else if (res.outcome === 'retreat') {
    run.result = 'retreat'; // D-0326: the cut fight counts as not cleared
    run.log.push(`Fight ${idx + 1} cut at ${res.seconds}s: the squad retreats.`);
  } else {
    run.result = 'retreat'; // D-0561 item 6: the hard stop, a lost fight: the squad pulls back (Retreat's payout)
    run.log.push(`Fight ${idx + 1} runs past ${P.fight.hardStop}s: the squad pulls back.`);
  }
}

/** A check node (D-0305, D-0308): the best merc in its skill tries; the outcome is immediate only (grow, shrink or fail). */
function playCheck(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!;
  if (node.kind !== 'check') return;
  const m = checker(living(s, run), node.skill);
  if (!m) { run.result = 'wipe'; return; }
  const p = checkChance(m, node.skill, run.quest.level), passed = chance(s.rng, p);
  (run.skillUse[m.id] ??= []).push(node.skill); // D-0298: the check's skill gains XP
  const out = passed ? node.pass : node.fail;
  let what: string;
  if (out.kind === 'grow') { run.banked.gold += out.amount; what = `reward +${out.amount} gold`; }
  else if (out.kind === 'shrink') what = `reward −${shrink(run, out.amount)} gold`;
  else { run.result = 'failed'; what = 'the quest fails'; }
  // the Reward screen's checks summary, from the values above (no rule reads it, no rng draw)
  (run.checks ??= []).push({ node: idx, skill: node.skill, unit: m.id, chance: p, pass: passed, ends: run.result === 'failed' });
  const text = `${m.name} ${passed ? 'passes' : 'fails'} the ${node.skill} check (${Math.round(p * 100)}%): ${what}.`;
  aiLine(run, ev, passed ? 'pass' : 'fail', idx, m.name); // D-0309: the AI's line for what the merc did, before the engine's numbers
  run.log.push(text);
  ev.push({ t: 'check', skill: node.skill, unit: m.id, chance: p, passed, text });
  speakNode(s, run, idx, passed ? 'pass' : 'fail', ev, m.id);
  if (!run.result) bankDrop(run, node.drop, ev);
}

/**
 * Play the next node; the run resolves on its own (D-0305). Sets run.result when the line ends, the squad wipes or a check
 * fails it. retreatAt (D-0326): a fight node is cut at that second if it still runs then.
 */
export function advanceRun(s: GameState, ev: GameEvent[], retreatAt?: number): void {
  const run = s.quest.run;
  if (!run || run.result) return;
  const node = run.quest.nodes[run.at]!, idx = run.at;
  ev.push({ t: 'node', index: idx, kind: node.kind, text: `Node ${idx + 1}/${run.quest.nodes.length}: ${node.kind === 'check' ? `${node.skill} check` : node.boss ? `boss fight (${run.quest.bossName})` : `fight (${node.foes} foes)`}.` });
  ensureDialogue(s, run);
  aiLine(run, ev, 'line', idx);
  const actor = node.kind === 'check' ? checker(living(s, run), node.skill)?.id ?? '' : '';
  speakNode(s, run, idx, 'before', ev, actor);
  if (node.kind === 'fight') { playFight(s, run, idx, ev, retreatAt); speakNode(s, run, idx, 'win', ev); }
  else playCheck(s, run, idx, ev);
  run.at++;
  if (!run.result && run.at >= run.quest.nodes.length) run.result = 'win';
  // quests.md Open details (Claude's reading, E-0039 r4): a wipe keeps what was banked, gold and drops, like a Retreat; the
  // injuries are the price (v4's 20% gold and lost drops made one bad fight cost the whole week)
  if ((run.result as Run['result']) === 'wipe') run.log.push('The squad is wiped out.');
  if (run.result) endLine(run, ev);
}

function endLine(run: Run, ev: GameEvent[]): void {
  aiLine(run, ev, run.result === 'win' ? 'win' : run.result === 'wipe' ? 'wipe' : 'retreat');
  const text = `Quest over: ${run.result}, ${run.banked.gold} gold banked, ${Object.keys(run.banked.goods).length + run.banked.tickets.length} drops.`;
  run.log.push(text);
  ev.push({ t: 'questEnd', result: run.result!, gold: run.banked.gold, text });
}

/**
 * D-0305: Retreat, any time, never asked: keeps the drops found and the gold banked for the fights cleared. D-0326: with
 * `at`, a Retreat pressed while the next fight plays: that fight plays up to the second and the squad leaves there (a fight
 * over before it stands as fought, and the squad leaves after it; a boss won before it clears the quest).
 */
export function retreatRun(s: GameState, ev: GameEvent[], at?: number): void {
  const run = s.quest.run;
  if (!run || run.result) return;
  if (at !== undefined && run.quest.nodes[run.at]?.kind === 'fight') {
    advanceRun(s, ev, at);
    if (run.result) return;
  }
  run.result = 'retreat';
  run.log.push('The squad retreats.');
  endLine(run, ev);
}

/** Step 1: bank the ended run: gold × the squad's CHA and trait factor (D-0298), goods to stock, Unknowns to the roster. */
export function bankRun(s: GameState, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || !run.result || run.paid != null) return;
  const paid = Math.round(run.banked.gold * goldMult(living(s, run)) * (run.quest.goldMult ?? 1)); // D-0406: Favourable Omens
  run.paid = paid;
  s.gold += paid;
  for (const [g, n] of Object.entries(run.banked.goods)) s.stock[g] = (s.stock[g] ?? 0) + n;
  s.roster.tickets.push(...run.banked.tickets);
  tally(s, 'unknown', run.banked.tickets.length);
  if (run.result === 'win') s.quest.completed++;
  ev.push({ t: 'info', text: `Quest rewards banked: ${paid} gold${Object.entries(run.banked.goods).map(([g, n]) => `, ${n} ${g}`).join('')}${run.banked.tickets.length ? `, ${run.banked.tickets.length} Unknowns` : ''}.` });
  // D-0426 item 4: a rare Unknown come home (a material one, a high-star recruit or captive) gets its moment (the Reward screen shows it too)
  for (const t of run.banked.tickets) if (rareTicket(t)) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
}
