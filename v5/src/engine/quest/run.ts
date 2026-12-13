// engine/quest/run: a quest in progress, node by node (D-0305): fights through engine/fight, checks, drops on nodes,
// injuries and banking (D-0730: no Retreat; a quest sent plays to its end). Design: docs/design/quests.md "A run", "Injuries and healing", Open details.

import { P } from '../params';
import { chance } from '../rng';
import { isBattleSkill, type SkillName } from '../data';
import type { Drop, FightResult, GameEvent, GameState, Merc, NodeFacts, Quest, Run, Ticket } from '../types';
import { clamp, clone, findUnit, tally, earnGold } from '../util';
import { buffed, fightInput, fightLine, healMostHurt, healShare, makeFoes, questMaxHp, runFight, softens, startHp } from '../fight';
import { atHome, checkStakeText, hazardOf, placeText, questDrops, roomName } from './board';
import { HAZARD_WORD } from '../data/checks';
import { BATTLE_ITEM } from '../data';
import { giveItem, itemLabel } from '../inventory';
import { boxText, dropLabel, noteBox } from '../loot';
import { answers, packAtDeparture, packCost } from './items';
import { attrFrom10, dealtStar, effLevel, hasTrait, injure, injuryStarText, maxHp, prepareUnit, pushFind, rareTicket, ticketShown, checkSkillXp } from '../roster';
import { runAfterRequest, runRequest } from '../text';
import { ensureDialogue, speakAfter, speakIntro, speakNode } from './dialogue';
import { payFavour } from '../factions';
import { foreseeCopy } from './foresee';
import { dealMoment, moments } from './moments';

/** The squad's mercs still on the roster, in order. */
export const living = (s: GameState, run: Run): Merc[] => run.squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m);

/** D-0298: squad CHA (+1% a point from 10, summed) and Temperate/Greedy adjust the quest's gold, on top of the budget. */
export function goldMult(mercs: Merc[]): number {
  const q = P.quest;
  const m = mercs.reduce((a, x) => a + q.chaGold * attrFrom10(x, 'CHA') + Object.entries(q.traitGold).reduce((t, [k, v]) => t + (hasTrait(x, k) ? v : 0), 0), 1);
  return Math.max(0, m);
}

/**
 * D-0324: a check ignores the skill's stars; the skill's attribute counts, through D-0325's level (roster `effLevel`).
 * quests.md Open details "Check odds" (Claude's reading, E-0039 r6): pass = checkAt + checkSlope × (level ÷ quest level − 1),
 * clamped 1–99% (D-1103 point 790; was 5–95%). The Map: its carrier's level × (1 + P.items.map) (E-0387 build spec section 7: +10%, the T1 / T2 rule).
 */
/** D-1103 point 1079: the item a check reads for merc `id`: a Map when any squad merc carries one (it helps the whole team), else its own. */
export const checkItem = (items: Record<string, string> | undefined, id: string): string | undefined =>
  (Object.values(items ?? {}).some(x => BATTLE_ITEM[x]?.effect === 'map') ? 'map' : items?.[id]);
export function checkChance(m: Merc, skill: SkillName, questLevel: number, item?: string): number {
  const q = P.quest, map = item && BATTLE_ITEM[item]?.effect === 'map' ? 1 + P.items.map : 1; // D-1103 point 1071: the map lifts the chance, not the level
  return clamp(map * clamp(q.checkAt + q.checkSlope * (effLevel(m, skill) / Math.max(1, questLevel) - 1), q.checkClamp[0]!, q.checkClamp[1]!), q.checkClamp[0]!, q.checkClamp[1]!);
}

/** D-0305, D-0308, D-0324: the engine sends the squad's merc with the highest D-0325 level (the best odds at any quest level), then squad order. */
export function checker(mercs: Merc[], skill: SkillName): Merc | undefined {
  return mercs.reduce<Merc | undefined>((best, m) => (!best || effLevel(m, skill) > effLevel(best, skill) + 1e-9 ? m : best), undefined);
}

export const dropText = (d: Drop): string => (d.kind === 'ticket' ? ticketShown(d.ticket) : dropLabel(d)); // D-0466: its leans as data

/** End week with a full plan: the squad departs (D-0305). Sets s.quest.run; the week module sets the phase. Returns the foresee copy
 *  (D-0599), the run played to its end on it, which the week module carries on to prepare next week (D-0721). */
export function startRun(s: GameState, ev: GameEvent[]): GameState {
  const quest = s.quest.board.find(x => x.id === s.quest.plan.quest)!;
  const squad = s.quest.plan.squad.filter(id => findUnit(s, id));
  // D-0993: the pack departs as planned while the stock still covers it; its upkeep is drawn as the week resolves (runHomeWork)
  const items = packAtDeparture(s, quest, ev), upkeep = packCost(s, quest, items);
  s.quest.run = {
    quest: clone(quest) as Quest, squad, at: 0, hp: Object.fromEntries(squad.map(id => [id, startHp(s, findUnit(s, id)!, items[id])])), // D-0406: Dread Fog starts the squad at half HP
    banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, skillUse: {}, log: [], result: null, paid: null, checks: [],
    ...(Object.keys(items).length ? { items, upkeep, spent: {}, soft: softens(quest, items), right: Object.entries(items).filter(([u, i]) => answers(s, quest, BATTLE_ITEM[i]!, u).counters.length).length } : {}),
  };
  const text = `${atHome(quest) ? `The squad takes up arms: ${quest.title}, in the hold (at home)` : `The squad sets out: ${quest.title}, to ${placeText(quest)}`}.${Object.keys(items).length ? ` Packed: ${Object.entries(items).map(([u, i]) => `${findUnit(s, u)?.name ?? u} ${BATTLE_ITEM[i]?.name ?? i}`).join(', ')}.` : ''}`;
  s.quest.run.log.push(text);
  ev.push({ t: 'depart', quest: quest.id, text });
  runRequest(s, s.quest.run); // ui-ai.md: the run's before lines (D-1191: one call at departure with the after lines below)
  // D-0721 part 3: the squad carries the quest's Unknowns: each unit one's recruit is rolled now (hidden), its AI calls asked
  for (const d of questDrops(s.quest.run.quest)) for (const t of dropTickets(d)) prepareUnit(s, t);
  const f = foreseeCopy(s);
  s.quest.run.foreseen = f.foreseen; // D-0599: the whole run played on a copy; the real state is untouched
  runAfterRequest(s, s.quest.run);   // D-0599: the lines after each node and the way home, from the foreseen facts (D-1191: the same call)
  return f.copy;
}

/** The Unknowns a drop holds (a box's inside it): each is rolled at departure (D-0721 part 3). */
const dropTickets = (d: Drop | null): Ticket[] => (!d ? [] : d.kind === 'ticket' ? [d.ticket] : d.kind === 'box' ? d.box.contents.flatMap(dropTickets) : []);

/** One thing into the run's bank: goods, an Unknown, a consumable; a lootbox is opened on the spot (D-1099 point 8), its contents banked. */
function bankThing(s: GameState, run: Run, d: Drop, ev: GameEvent[]): void {
  if (d.kind === 'goods') run.banked.goods[d.good] = (run.banked.goods[d.good] ?? 0) + d.qty;
  else if (d.kind === 'ticket') run.banked.tickets.push(d.ticket);
  else if (d.kind === 'item') (run.banked.items ??= []).push(d.item);
  else {
    for (const x of d.box.contents) bankThing(s, run, x, ev);
    run.banked.gold += d.box.gold; // a box's rest in gold comes home with the quest's gold (Claude's)
    (run.banked.boxes ??= []).push(d.box);
    run.log.push(boxText(d.box));
    noteBox(s, d.box, ev);
  }
}
/** Passing a node banks its drop (D-0305). */
function bankDrop(s: GameState, run: Run, d: Drop | null, ev: GameEvent[]): void {
  if (!d) return;
  const text = `Found: ${dropText(d)}.`;
  run.log.push(text);
  ev.push({ t: 'drop', drop: d, text });
  bankThing(s, run, d, ev);
}

/**
 * A fight node: HP carries; 0 HP = out, one down (the quest's dealtStar, D-1112; roster's injure), back at 1 HP next fight; no death.
 */
function playFight(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!, q = run.quest;
  if (node.kind !== 'fight') return;
  const alive = living(s, run);
  if (!alive.length) { run.result = 'wipe'; return; }
  // D-0977: each merc's item counted; D-1114: a Strengthen's buff or a Weaken's debuff on the squad's damage for this whole fight, then gone
  const mercs = fightLine(s, alive, run.hp, run.items, run.spent, q.faction?.weird).map(f => buffed(f, run.buff ?? 1)), foes = makeFoes(q, idx, s.rng);
  delete run.buff;
  const res = runFight(fightInput(q, mercs, foes, run.items, !!run.soft), s.rng);
  ev.push(...res.events);
  const facts = fightFacts(idx, res, Object.fromEntries(mercs.map(m => [m.id, m.maxHp])), foes.find(f => f.boss)?.id);
  const moment = dealMoment(moments(res, foes.find(f => f.boss)?.id), `${s.seed}:${q.id}:${idx}:moment`); // D-1103 point 1155
  if (moment) facts.moment = moment;
  const eased: string[] = []; // D-1103 point 1407: the Bandages that lightened a down's injury this fight
  for (const m of res.mercs) {
    run.hp[m.id] = m.downed ? 1 : m.hp; // D-0305: back at 1 HP in the next fight
    if (m.spent) (run.spent ??= {})[m.id] = true; // a once-a-quest item used up
    if (!m.downed) continue;
    const name = findUnit(s, m.id)?.name ?? m.id, h = hurtOne(s, run, m.id, ev), inj = h.inj;
    if (inj) { (run.injuries[m.id] ??= []).push(inj); run.log.push(`${name} goes down: ${inj}${h.eased ? ' (the Bandages: half a star lighter)' : ''}.`); }
    else if (h.eased) run.log.push(`${name} goes down: only a scratch, the Bandages hold.`);
    if (h.eased) eased.push(m.id);
    facts.down!.push({ unit: m.id, injury: inj });
  }
  addTally(run, res);
  const fired = [...itemsFired(res, run.items), ...eased.map(u => ({ unit: u, item: run.items![u]! }))];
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
      const it = run.items?.[m.id], mx = questMaxHp(m, it), was = run.hp[m.id] ?? 1, hp = Math.min(mx, was + Math.round(healShare() * mx)); // R93: the Padded jack's max HP
      run.hp[m.id] = hp;
      if (hp > was) { ev.push({ t: 'heal', at: end, unit: m.id, amount: hp - was, hp, text: `${m.name} patches up: +${hp - was} HP (${hp}/${mx}).` }); healed.push(`${m.name} +${hp - was} HP`); }
    }
    run.fightsWon++;
    run.banked.gold += node.gold; // quests.md Open details: the fight's share of the gold, banked as it is won (D-1103 point 154: gold only)
    run.log.push(`Fight ${idx + 1} won${node.boss ? ` (${q.bossName})` : ''}${node.gold ? `: +${node.gold} gold` : ''}.${healed.length ? ` Patched up after it: ${healed.join(', ')}.` : ''}`);
  } else if (res.outcome === 'wipe') {
    run.result = 'wipe';
  } else {
    run.result = 'retreat'; // D-0561 item 6: the hard stop, a lost fight: the squad pulls back with what it banked
    run.log.push(`Fight ${idx + 1} runs past ${P.fight.hardStop}s: the squad pulls back.`);
  }
}

/** D-1117: a fight's numbers into the run's tally (display only): each merc's dealt, taken and HP given (its FightStat), and a kill for
 *  each foe its own action's hit or its DoT's tick struck down. */
function addTally(run: Run, res: FightResult): void {
  const t = (run.tally ??= {});
  for (const m of res.mercs) { const x = (t[m.id] ??= { dealt: 0, taken: 0, healed: 0, kills: 0 }); x.dealt += m.dealt; x.taken += m.taken; x.healed += m.healed; }
  for (const e of res.events) {
    if (e.t === 'act' && e.side === 'merc' && t[e.unit]) t[e.unit]!.kills += e.hits.filter(h => h.down && h.to !== e.unit).length;
    if (e.t === 'hurt' && e.downBy && t[e.downBy]) t[e.downBy]!.kills++; // its DoT's last tick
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
  else if (res.won && Math.max(0, ...res.events.map(e => e.at ?? 0)) <= a.quickFight) f.quick = true; // D-1103 point 1176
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
/**
 * D-1103 point 1407 (the designer: "lighter injury is a good idea. reduce injury severity by half a star"): an injury on a quest (a down, a
 * Wound check's fail) at the quest's star (dealtStar), half a star lighter on a merc carrying Bandages (P.items.bandages); a 1★ one is kept
 * off (a scratch, no injury). `eased`: the Bandages worked.
 */
export function hurtOne(s: GameState, run: Run, id: string, ev: GameEvent[]): { inj: string; eased: boolean } {
  const star = dealtStar(run.quest), item = run.items?.[id], eased = !!item && BATTLE_ITEM[item]?.effect === 'bandages';
  if (!eased) return { inj: injure(s, id, star, ev), eased };
  (run.eased ??= {})[id] = true;
  const lighter = star - P.items.bandages;
  if (lighter >= 1) { const n0 = ev.length, inj = injure(s, id, lighter, ev), e = ev.slice(n0).find(x => x.t === 'injury'); if (e?.t === 'injury') e.cause = item; return { inj, eased }; }
  ev.push({ t: 'injury', unit: id, injury: '', cause: item, text: `${findUnit(s, id)?.name ?? id} is only scratched: the Bandages keep a ${injuryStarText(star)} injury off.` });
  return { inj: '', eased };
}

function itemsFired(res: FightResult, items: Record<string, string> | undefined): { unit: string; item: string }[] {
  if (!items) return [];
  return res.mercs.flatMap(m => {
    const id = items[m.id], d = id ? BATTLE_ITEM[id] : undefined;
    if (!id || !d) return [];
    const fired = !!m.spent || res.events.some(e => e.t === 'act' && e.kind === 'item' && e.unit === m.id);
    return fired ? [{ unit: m.id, item: id }] : [];
  });
}

/**
 * A check node (D-0305, D-0308): the best merc in its skill tries. D-1103 points 153-154 (R101): the reward check's pass banks its prize,
 * a fail loses it. D-1103 points 210-217, 220 (D-1114): a hazard by its kind, at its h (hazardOf): Gate, a fail ends the quest; Wound, a
 * fail gives the merc who tried a plain injury; Injure, a fail costs each living merc h × P.foes.fightShare of its max HP (never below 1
 * HP: Claude's); Healing, a pass heals the squad h × fightShare of its total max HP, the most hurt first; Strengthen, a pass sets the squad's
 * damage × (1 + h) for the next fight; Weaken, a fail ÷ (1 + h) (Run.buff). Nothing else changes on a pass or a fail.
 */
function playCheck(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!, q = run.quest;
  if (node.kind !== 'check') return;
  const alive = living(s, run), m = checker(alive, node.skill);
  if (!m) { run.result = 'wipe'; return; }
  const p = checkChance(m, node.skill, q.level, checkItem(run.items, m.id)), passed = chance(s.rng, p);
  const xp = checkSkillXp(m, run, node.skill); // D-1103 point 1516: shown on the check (display only)
  (run.skillUse[m.id] ??= []).push(node.skill); // D-0298: the check's skill gains XP
  const prize = node.prize ? (node.prize.kind === 'gold' ? `${node.prize.amount} gold` : dropText(node.prize.drop)) : undefined;
  const hz = node.prize ? null : hazardOf(node), pc = (x: number): number => Math.round(x * 100);
  const mxs = Object.fromEntries(alive.map(x => [x.id, questMaxHp(x, run.items?.[x.id])]));
  let what: string, hurt: number | undefined, healed: number | undefined, buff: number | undefined, injury: string | undefined;
  if (node.prize) what = passed ? `the prize is theirs: ${prize}` : `the prize is lost: ${prize}`;
  else if (hz!.kind === 'gate') { if (passed) what = 'the way is open'; else { run.result = 'failed'; what = 'the quest fails'; } }
  else if (hz!.kind === 'wound') {
    if (passed) what = 'nobody is hurt';
    else {
      const h = hurtOne(s, run, m.id, ev);
      injury = h.inj;
      if (injury) (run.injuries[m.id] ??= []).push(injury);
      what = injury ? `${m.name} is injured: ${injury}${h.eased ? ' (the Bandages: half a star lighter)' : ''}` : h.eased ? `${m.name} is only scratched: the Bandages hold` : `${m.name} is injured: hurt`;
    }
  } else if (hz!.kind === 'injure') {
    if (passed) what = 'nobody is hurt';
    else {
      const lost: string[] = [];
      for (const x of alive) {
        const mx = mxs[x.id]!, was = run.hp[x.id] ?? 1, hp = Math.max(1, was - Math.round(hz!.h * P.foes.fightShare * mx));
        run.hp[x.id] = hp;
        lost.push(`${x.name} −${was - hp} HP (${hp}/${mx})`);
      }
      hurt = hz!.h * P.foes.fightShare;
      what = `the squad is hurt: ${lost.join(', ')}`;
    }
  } else if (hz!.kind === 'healing') {
    if (!passed) what = 'no healing here';
    else {
      const was = { ...run.hp };
      healed = healMostHurt(run.hp, mxs, hz!.h * P.foes.fightShare * Object.values(mxs).reduce((a, x) => a + x, 0));
      const got = alive.filter(x => (run.hp[x.id] ?? 0) > (was[x.id] ?? 0)).map(x => `${x.name} +${run.hp[x.id]! - (was[x.id] ?? 0)} HP (${run.hp[x.id]}/${mxs[x.id]})`);
      what = got.length ? `the squad heals: ${got.join(', ')}` : 'the squad heals (nobody was hurt)';
    }
  } else if (hz!.kind === 'strengthen') {
    if (passed) { buff = (run.buff ?? 1) * (1 + hz!.h); run.buff = buff; what = `the squad deals +${pc(hz!.h)}% damage in the next fight`; }
    else what = 'no edge for the next fight';
  } else if (passed) what = 'the squad gets through unharmed';
  else { buff = (run.buff ?? 1) / (1 + hz!.h); run.buff = buff; what = `the squad deals −${pc(1 - 1 / (1 + hz!.h))}% damage in the next fight`; }
  // the Reward screen's checks summary, from the values above (no rule reads it, no rng draw)
  const room = roomName(q, node.room);
  (run.checks ??= []).push({
    node: idx, skill: node.skill, unit: m.id, chance: p, pass: passed, ends: run.result === 'failed', place: node.place, ...(prize ? { prize } : {}), ...(hurt ? { hurt } : {}),
    ...(node.curio ? { curio: node.curio } : {}), ...(node.room ? { room: node.room } : {}),
    ...(hz ? { hazard: hz.kind, ...(hz.kind !== 'gate' && hz.kind !== 'wound' ? { h: hz.h } : {}), effect: what } : {}),
    ...(healed != null ? { healed } : {}), ...(buff != null ? { buff } : {}), ...(injury ? { injury } : {}),
  });
  const map = run.items?.[m.id] && BATTLE_ITEM[run.items[m.id]!]?.effect === 'map' ? [{ unit: m.id, item: run.items[m.id]! }] : []; // the Map, on its carrier's check
  (run.facts ??= []).push({ index: idx, kind: 'check', ...(node.prize ? { prize: true } : {}), ...(hz ? { hazard: hz.kind } : {}), ...(injury ? { injury } : {}), skill: node.skill, actor: m.id, passed, ends: run.result === 'failed', ...(map.length ? { items: map } : {}) }); // D-0599
  const text = `${room ? `${room}, ` : ''}${node.place}${hz ? ` (${HAZARD_WORD[hz.kind]})` : ''}: ${m.name} ${passed ? 'passes' : 'fails'} the ${node.skill} check (${Math.round(p * 100)}%): ${what}.`;
  run.log.push(text);
  ev.push({ t: 'check', skill: node.skill, unit: m.id, chance: p, passed, text, ...(map.length ? { item: map[0]!.item } : {}), ...(xp > 0 ? { xp } : {}) });
  speakAfter(s, run, idx, ev);
  if (node.prize && passed) { if (node.prize.kind === 'gold') run.banked.gold += node.prize.amount; else bankDrop(s, run, node.prize.drop, ev); }
}

/** D-1103 point 153 (R101): the treasure node after the last fight: no roll; reaching it banks the rest of the reward, its gold and its pieces. */
function playTreasure(s: GameState, run: Run, idx: number, ev: GameEvent[]): void {
  const node = run.quest.nodes[idx]!;
  if (node.kind !== 'treasure') return;
  run.banked.gold += node.gold;
  const text = `Treasure: ${[`${node.gold} gold`, ...node.drops.map(dropText)].join(', ')}.`;
  run.log.push(text);
  ev.push({ t: 'info', text });
  for (const d of node.drops) bankDrop(s, run, d, ev);
}

/** The node in words, both UIs' run line and the node event: "Strongbox: Roguery check", "boss fight (Gravemaw)", "treasure". */
export const nodeWords = (q: Quest, i: number): string => {
  const n = q.nodes[i]!, room = roomName(q, n.room); // D-1114: the room it plays in first (D-1103 point 179: one line a beat)
  return `${room ? `${room}: ` : ''}${n.kind === 'check' ? `${n.place}, ${n.skill} check (${checkStakeText(n)})` : n.kind === 'treasure' ? 'treasure' : n.boss ? `boss fight (${q.bossName})` : `fight (${n.foes} foes)`}`;
};

/**
 * Play the next node; the run resolves on its own (D-0305). Sets run.result when the line ends, the squad wipes or a check
 * fails it.
 */
export function advanceRun(s: GameState, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || run.result) return;
  const node = run.quest.nodes[run.at]!, idx = run.at;
  ev.push({ t: 'node', index: idx, kind: node.kind, text: `Node ${idx + 1}/${run.quest.nodes.length}: ${nodeWords(run.quest, idx)}.` });
  ensureDialogue(s, run);
  const actor = node.kind === 'check' ? checker(living(s, run), node.skill)?.id ?? '' : '';
  if (idx === 0) speakIntro(s, run, ev); // D-1075: the squad's words on the quest as it sets out
  speakNode(s, run, idx, 'before', ev, actor);
  if (node.kind === 'fight') { playFight(s, run, idx, ev); speakAfter(s, run, idx, ev); }
  else if (node.kind === 'treasure') playTreasure(s, run, idx, ev);
  else playCheck(s, run, idx, ev);
  run.at++;
  if (!run.result && run.at >= run.quest.nodes.length) {
    run.result = 'win';
  }
  // quests.md Open details (Claude's reading, E-0039 r4): a wipe keeps what was banked, gold and drops; the
  // injuries are the price (v4's 20% gold and lost drops made one bad fight cost the whole week)
  if ((run.result as Run['result']) === 'wipe') run.log.push('The squad is wiped out.');
  if (run.result) endLine(run, ev);
}

function endLine(run: Run, ev: GameEvent[]): void {
  const text = `Quest over: ${run.result}, ${run.banked.gold} gold banked, ${Object.keys(run.banked.goods).length + run.banked.tickets.length + (run.banked.items?.length ?? 0)} drops.`;
  run.log.push(text);
  ev.push({ t: 'questEnd', result: run.result!, gold: run.banked.gold, text });
}

/**
 * Step 1: bank the ended run: the gold banked × Favourable Omens (D-0406) × the squad's CHA and trait factor (D-0298); the drops as
 * dealt and banked node by node (the card's material slots and Unknowns, whole, the designer 2026-11-20) to stock and the roster.
 */
export function bankRun(s: GameState, ev: GameEvent[]): void {
  const run = s.quest.run;
  if (!run || !run.result || run.paid != null) return;
  const cha = goldMult(living(s, run)), omens = run.quest.goldMult ?? 1, paid = Math.round(run.banked.gold * cha * omens);
  run.paid = paid;
  run.payout = { cha, omens };
  earnGold(s, paid);
  for (const [g, n] of Object.entries(run.banked.goods)) s.stock[g] = (s.stock[g] ?? 0) + n;
  s.roster.tickets.push(...run.banked.tickets);
  for (const t of run.banked.tickets) prepareUnit(s, t); // D-0721: rolled at departure already; nothing new
  for (const it of run.banked.items ?? []) giveItem(s, it); // the quest's consumables (D-1098: loot)
  tally(s, 'unknown', run.banked.tickets.length);
  if (run.result === 'win') s.quest.completed++;
  // D-1124 (D-1103 point 402, Claude's "on a win only"): a faction quest's free favour, outside its budget; a lost quest pays none and costs none
  if (run.result === 'win' && run.quest.faction) for (const text of (run.favour = payFavour(s, run.quest.faction, run.quest.title))) ev.push({ t: 'info', text });
  ev.push({ t: 'info', text: `Quest rewards banked: ${paid} gold${Object.entries(run.banked.goods).map(([g, n]) => `, ${n} ${g}`).join('')}${run.banked.tickets.length ? `, ${run.banked.tickets.length} Unknowns` : ''}${(run.banked.items ?? []).map(i => `, ${itemLabel(i)}`).join('')}.` });
  // D-0426 item 4: a rare Unknown come home (a material one, a high-star recruit or captive) gets its moment (the Reward screen shows it too)
  for (const t of run.banked.tickets) if (rareTicket(t)) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
}
