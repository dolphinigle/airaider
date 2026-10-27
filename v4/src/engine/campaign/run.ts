// The quest runner: departure, nodes in order (fights, checks, the ??? reveal), carry-over, retreat, wipe, the result.
// design/quests.md The quest line, Check results, Winning / retreating / losing (D-0057, D-0059, D-0126, D-0131 → D-0173, D-0160,
// D-0163, D-0165 → D-0173, D-0173, D-0203 → D-0205); mercs.md Level and XP, Stress.

import { P } from '../params';
import * as R from '../rng';
import type { Campaign, FightKind, GameEvent, GameState, Quest, QuestOutcome, QuestRun, Ticket, Unit } from '../types';
import { buildPack } from '../data/foes';
import { startFight } from '../fight';
import { newFightState } from '../fight/setup';
import { order, stat, type Ctx } from '../fight/core';
import { H } from '../fight/hooks';
import { addStress, mercHpLoss } from '../fight/damage';
import * as T from '../text';
import { reapplyFoeText, runRequest } from '../text/ai';
import { beneath, rebuild, skillsFollow, checkCoins, checkHeads, checkNeed, passChance, questXp } from './career';
import { genericTicket, lengthXp, retagDeeds } from './board';
import { applyWeekActions, questDrops } from '../base';
import { coinBreakdown, skillAttrText } from '../coins';

const C = P.camp;
const clone = <X>(x: X): X => JSON.parse(JSON.stringify(x)) as X;
const say = (run: QuestRun, ev: GameEvent[], text: string): void => { run.lines.push(text); ev.push({ t: 'info', text }); };
const byId = (camp: Campaign, id: string): Unit => camp.roster.find(u => u.id === id)!;
export const goers = (camp: Campaign, run: QuestRun): Unit[] => run.squad.map(id => byId(camp, id)).filter(u => !u.dead);
const fightKind = (k: string): FightKind | null => (k === 'fight' ? 'hallway' : k === 'room' ? 'room' : k === 'boss' ? 'boss' : null);

/** the squad's increased quest gold: CHA 1% a point from 10, summed, plus Greedy / Temperate (mercs.md, D-0163) */
export const squadGoldInc = (squad: Unit[]): number => squad.reduce((s, u) => s + C.chaGold * (stat(u, 'CHA') - 10) + (H(u).questGoldInc ?? 0), 0);
const paid = (run: QuestRun, gold: number): number => Math.max(0, Math.round(gold * (1 + run.goldInc)));

/** a fight node's pack, built at departure from the quest's family, level and stars (D-0120; a star ≈ ×1.1 budget, quests.md) */
function pack(s: GameState, camp: Campaign, q: Quest, kind: FightKind, star: number): QuestRun['packs'][number] {
  const p = buildPack(s.rng, { level: q.level, kind, family: q.family, mercs: q.size, avoid: camp.avoid, budgetMult: C.questStarBudget ** (star - 1) });
  camp.avoid = [...camp.avoid, p.sig].slice(-2);
  return { units: p.units, ...(p.templates ? { templates: p.templates } : {}), text: p.text, sig: p.sig, star };
}

/** leave with the planned squad: full HP (D-0163), uses per quest reset, Beneath me set (D-0105), every pack built */
export function depart(s: GameState, camp: Campaign, q: Quest, squad: string[], ev: GameEvent[]): void {
  for (const id of squad) {
    const u = byId(camp, id);
    u.hp = u.maxHp; u.deathsDoor = false; u.questUses = {}; u.shield = 0;
    const [, inc] = beneath(u.level, q.level);
    if (inc) u.questStressInc = inc; else delete u.questStressInc;
  }
  const run: QuestRun = {
    quest: q, squad: [...squad], formation: [...squad], at: 0, revealed: q.nodes.map(() => false), gold: 0, tickets: [], fightsWon: 0, checked: [], packs: {},
    goldInc: squadGoldInc(squad.map(id => byId(camp, id))), lines: [],
  };
  q.nodes.forEach((n, i) => { const k = fightKind(n.kind); if (k) run.packs[i] = pack(s, camp, q, k, q.star); });
  camp.run = run;
  camp.phase = 'quest';
  runRequest(camp, run); // step 4: the run's lines, ticket lines, foe names and flavors (D-0120, quests.md Text)
  say(run, ev, T.startLine(q.text.title, squad.length));
  const proud = squad.map(id => byId(camp, id)).filter(u => beneath(u.level, q.level)[0]);
  if (proud.length) say(run, ev, T.beneathLine(proud.map(u => u.name), q.level, beneath(Math.max(...proud.map(u => u.level)), q.level)[0]));
}

/** a small fight context over the goers, for check outcomes outside a fight (Death's Door, injuries, stress hooks) */
function squadCtx(s: GameState, camp: Campaign, run: QuestRun, ev: GameEvent[]): Ctx {
  return { s, f: newFightState(goers(camp, run), []), ev, holdEnd: true };
}

/** go to the next node: Beneath me stress, then the fight starts or the check resolves */
export function enterNode(s: GameState, camp: Campaign, ev: GameEvent[]): void {
  const run = camp.run!, q = run.quest, i = run.at, n = q.nodes[i]!;
  const c = squadCtx(s, camp, run, ev);
  for (const u of goers(camp, run)) { const [st] = beneath(u.level, q.level); if (st) addStress(c, u, st, false); } // D-0105, at every node
  if (!goers(camp, run).length) { finishQuest(s, camp, 'wipe', ev); return; } // the stress overflow killed the last goer (quests.md Wipe)
  if (n.hidden) say(run, ev, `❓ The hidden node is a ${n.kind === 'check' ? 'CHECK' : 'FIGHT'}!`);
  const k = fightKind(n.kind);
  if (k) {
    const p = run.packs[i]!;
    n.line = T.fightLine(s.rng, q.family, p.units.length, n.kind); // drawn either way, so AI text never shifts the rolls
    if (n.aiLine) n.line = `${n.aiLine}   ⚔ ${p.units.length} ${T.PLURAL[q.family] ?? q.family}`; // the engine prints the count
    say(run, ev, `${n.line}${p.star > q.star ? ' (+1★)' : ''}`);
    const boon = run.boon;
    delete run.boon;
    startFight(s, clone(goers(camp, run)), clone(p.units), ev, p.templates ? clone(p.templates) : undefined, boon);
    if (s.fight?.result) afterQuestFight(s, camp, ev); // a fight can end before any merc acts
    return;
  }
  if (n.kind === 'rest') { restNode(s, camp, ev); return; }
  resolveCheck(s, camp, c, ev);
}

/** the Marathon's healing point (D-0249): every living goer back to full HP; stress and injuries stay */
function restNode(s: GameState, camp: Campaign, ev: GameEvent[]): void {
  const run = camp.run!;
  say(run, ev, T.REST_LINE);
  for (const u of goers(camp, run)) {
    const gain = u.maxHp - u.hp;
    u.deathsDoor = false;
    if (gain <= 0) continue;
    u.hp = u.maxHp;
    ev.push({ t: 'heal', unit: u.id, amount: gain, text: `   ${u.name} heals ${gain} HP → ${u.hp}/${u.maxHp}.` });
    say(run, ev, `   ${u.name} heals ${gain} HP → ${u.hp}/${u.maxHp}.`);
  }
  nodeDone(s, camp, ev);
}

/** a check node: the engine picks the goer with the best chance; T heads of attribute + skill coins (D-0126, D-0163) */
function resolveCheck(s: GameState, camp: Campaign, c: Ctx, ev: GameEvent[]): void {
  const run = camp.run!, q = run.quest, i = run.at, n = q.nodes[i]!, ck = n.check!;
  const need = checkNeed(q.level, q.star);
  const opts = goers(camp, run).map(u => { const coins = checkCoins(u, ck.skill), p = checkHeads(u); return { u, coins, p, pct: passChance(coins, p, need) }; });
  const best = opts.reduce((a, b) => (b.pct > a.pct ? b : a));
  const heads = R.flipCoins(s.rng, best.coins, best.p), pass = heads >= need, u = best.u;
  const attr = skillAttrText(ck.skill), cb = coinBreakdown(u, ck.skill)!; // D-0218: the check's attribute and the goer's coin sum
  say(run, ev, `${ck.line}   ${T.SKILL_EMOJI[ck.skill] ?? '🎲'} ${ck.skill.toUpperCase()}${attr ? ` (${attr})` : ''}`);
  const flipText = `   ${u.name} flips ${'●'.repeat(heads)}${'○'.repeat(best.coins - heads)} ${heads}/${best.coins}, needs ${need} (${Math.round(best.pct * 100)}%) · ${cb.parts}`;
  ev.push({ t: 'check', unit: u.id, merc: u.id, skill: ck.skill, attr, coins: best.coins, coinsText: cb.text, heads, need, pct: best.pct, pass, text: flipText.trim() });
  say(run, ev, flipText);
  run.checked.push({ merc: u.id, skill: ck.skill });
  if (pass) {
    let gold = 0;
    if (ck.pass === 'gold') { gold = paid(run, n.gold); run.gold += gold; }
    else if (ck.pass === 'buff') run.boon = { side: 'merc', token: ck.token! };
    else if (ck.pass === 'debuff') run.boon = { side: 'foe', token: ck.token! };
    else if (ck.pass === 'ticket') run.tickets.push(ck.ticket!); // D-0276: found like a node's ticket, so a retreat keeps it and a wipe loses it
    else { const j = q.nodes.findIndex((x, k) => k > i && x.hidden && !run.revealed[k]); if (j >= 0) run.revealed[j] = true; }
    let tag = T.passTag(ck.pass, gold, ck.token, ck.ticket);
    if (ck.pass === 'reveal') { const j = run.revealed.findIndex((r, k) => r && k > i); if (j >= 0) tag += `: a ${q.nodes[j]!.kind === 'check' ? 'CHECK' : 'FIGHT'}`; }
    say(run, ev, `   ✔ ${T.withMerc(ck.passLine, u.name)}   ${tag}`);
    if (ck.pass === 'ticket') say(run, ev, `   ${ck.ticket!.line}`);
  } else {
    say(run, ev, `   ✘ ${T.withMerc(ck.failLine, u.name)}   ${T.failTag(ck.fail, u.name, C.checkHurt, C.checkStress)}`);
    if (ck.fail === 'hurt') {
      const loss = Math.ceil(C.checkHurt * u.maxHp);
      ev.push({ t: 'damage', unit: u.id, amount: loss, type: 'Physical', crit: false, absorbed: 0, shocked: 0, text: `${u.name} loses ${loss} HP → ${Math.max(0, u.hp - loss)}/${u.maxHp}.` });
      mercHpLoss(c, u, loss, null);
    } else if (ck.fail === 'stress') addStress(c, u, C.checkStress);
    else { // the next fight's pack gets +1★, rebuilt now (it was built at departure, unseen)
      const j = q.nodes.findIndex((x, k) => k > i && fightKind(x.kind));
      if (j >= 0) { run.packs[j] = pack(s, camp, q, fightKind(q.nodes[j]!.kind)!, run.packs[j]!.star + 1); reapplyFoeText(run, j); } // step 4: AI names and picks hold
    }
    if (ck.fail !== 'stress') addStress(c, u, P.stressCheckFail); // a failed check +5, unless its outcome is already stress (D-0150)
  }
  nodeDone(s, camp, ev);
}

/** the node's gold share and ticket are found; then the next node, or the quest is won */
function nodeDone(s: GameState, camp: Campaign, ev: GameEvent[]): void {
  const run = camp.run!, q = run.quest, n = q.nodes[run.at]!;
  const g = paid(run, n.gold);
  run.gold += g;
  if (g) say(run, ev, `   💰 +${g} (${run.gold} found)`);
  if (n.ticket != null) { const t = q.tickets[n.ticket]!; run.tickets.push(t); say(run, ev, `   ${t.line}`); }
  run.at++;
  if (!goers(camp, run).length) finishQuest(s, camp, 'wipe', ev);
  else if (run.at >= q.nodes.length) finishQuest(s, camp, 'win', ev);
}

/** a quest fight ended: the goers carry HP, stress, injuries, Death's Door and deaths (D-0173); the squad goes back to the player's formation (designer 2026-10-27) */
export function afterQuestFight(s: GameState, camp: Campaign, ev: GameEvent[]): void {
  const run = camp.run!, f = s.fight!;
  const units = Object.values(f.units).filter(u => u.side === 'merc');
  const line = order(f, 'merc');
  for (const u of units) {
    const i = camp.roster.findIndex(x => x.id === u.id);
    if (i < 0) continue;
    const was = camp.roster[i]!, n: Unit = { ...clone(u), tokens: [], states: [], stacks: [], shield: 0, intents: [] };
    // an AI answer applied mid-fight changed the roster merc's career (D-0279: its abilities): that career stays, the cards follow it
    if (was.career && JSON.stringify(was.career) !== JSON.stringify(u.career)) { n.career = was.career; rebuild(n); }
    camp.roster[i] = n;
  }
  run.squad = run.formation ? [...run.formation] : [...line.filter(id => run.squad.includes(id)), ...run.squad.filter(id => !line.includes(id))]; // an older save without one: as the fight ended
  const result = f.result;
  camp.endedFight = f; // its last frame stays viewable (the GUI's after-fight screen)
  s.fight = null;
  s.screen = 'campaign';
  if (result === 'win') { run.fightsWon++; nodeDone(s, camp, ev); return; }
  if (result === 'retreat') { finishQuest(s, camp, 'retreat', ev); return; }
  // a loss: the whole squad dead is a wipe; the round cap leaves them standing (working: the squad falls back, as a retreat)
  finishQuest(s, camp, goers(camp, run).length ? 'retreat' : 'wipe', ev);
}

/** retreat between nodes (quests.md: always succeeds) */
export function retreatQuest(s: GameState, camp: Campaign, ev: GameEvent[]): void { finishQuest(s, camp, 'retreat', ev); }

/** the quest ends: pay, stress, XP, the free ticket, the week's other actions; then the result screen */
function finishQuest(s: GameState, camp: Campaign, outcome: QuestOutcome, ev: GameEvent[]): void {
  const run = camp.run!, q = run.quest, alive = goers(camp, run), c = squadCtx(s, camp, run, ev);
  const lines: string[] = [];
  const log = (t: string): void => { lines.push(t); ev.push({ t: 'info', text: t }); };
  const ai = run.text?.[outcome];
  log(ai ? `${outcome === 'win' ? '🏁 QUEST COMPLETE.' : outcome === 'retreat' ? '🏳' : '☠'} ${ai}` : T.endLine(outcome, q.place, q.goal));
  let gold = run.gold, tickets: Ticket[] = run.tickets;
  if (outcome === 'retreat') for (const u of alive) { // +20 stress to every goer, no new injuries (working: capped at 100, no HP loss)
    const was = u.stress;
    u.stress = Math.min(P.stressMax, u.stress + P.stressRetreat);
    if (u.stress > was) ev.push({ t: 'stress', unit: u.id, amount: u.stress - was, total: u.stress, text: `${u.name} +${u.stress - was} stress from the retreat (${u.stress}).` });
  }
  if (outcome === 'wipe') { gold = Math.round(run.gold * C.wipePay); tickets = []; } // working: tickets found are lost with the squad
  if (outcome === 'win' && q.length === 'Marathon') for (const u of alive) addStress(c, u, P.stressLongQuestEnd);
  camp.gold += gold;
  camp.tickets.push(...tickets);
  log(`💰 +${gold} gold${tickets.length ? ` · 🎟 ${tickets.length} ticket${tickets.length > 1 ? 's' : ''}` : ''} (bank ${camp.gold})`);
  // XP: merc XP only from a won quest (retreat gives none, D-0160); skills have none (D-0244)
  const xp: Record<string, number> = {};
  for (const u of alive) {
    if (outcome === 'win') { xp[u.id] = questXp(u, q.level, lengthXp(q.length, q.level)); u.career!.xp += xp[u.id]!; u.career!.quests++; }
    log(`${u.name}: ${xp[u.id] ? `+${xp[u.id]} XP` : 'no XP'}`);
    const ups = u.dead ? [] : skillsFollow(u); // only a save from before D-0244 has skills out of step with the merc's level
    if (ups.length) log(`${u.name}: ${ups.join(' ')}`);
  }
  for (const u of camp.roster) { delete u.questStressInc; if (!u.dead) { u.hp = u.maxHp; u.deathsDoor = false; u.shield = 0; } } // D-0234: HP heals on the way home; injuries and stress stay
  const dead = run.squad.filter(id => byId(camp, id).dead);
  if (dead.length) log(`✝ Lost: ${dead.map(id => byId(camp, id).name).join(', ')}.`);
  camp.history.push({ week: camp.week, level: q.level, star: q.star, length: q.length, outcome });
  retagDeeds(camp); // a met deed untags the reserve
  const got = [...tickets];
  if (!camp.freeTicket) { // base.md Start / D-0176: after the first quest, a free generic 1★ recruit ticket
    camp.freeTicket = true;
    const t = genericTicket(C.freeTicketStar);
    camp.tickets.push(t);
    got.push(t);
    log(t.line);
  }
  questDrops(s.rng, camp, q, outcome, log);
  restOthers(s, camp, ev, run.squad);
  camp.last = { quest: q, outcome, gold, tickets: got, xp, squad: [...run.squad], dead, lines: [...run.lines, ...lines] };
  camp.run = null;
  camp.plan = null;
  camp.phase = 'result';
}

/** every merc who didn't go takes its week action: rest, the Infirmary or the Tavern (base.md; step 3: base/index.ts) */
export function restOthers(s: GameState, camp: Campaign, ev: GameEvent[], went: string[]): void { applyWeekActions(s, camp, ev, went); }
