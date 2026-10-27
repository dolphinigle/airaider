// Campaign mode (Step 2): the week (base.md The week, D-0163), the board (quests.md, D-0122), the quest run, the result, the shop phase
// (a placeholder until step 3). Choices and commands for every campaign screen; fights use the fight engine as in skirmish.

import { P } from '../params';
import type { Campaign, Choice, Command, GameEvent, GameState, Quest, Unit } from '../types';
import { fightStep } from '../fight';
import { newBoard, roman, squadSize, TITLES } from './board';
import { actsFront, starters } from './career';
import { recruitRequest } from '../text/ai';
import { afterQuestFight, depart, enterNode, goers, restOthers, retreatQuest } from './run';
import { actionChoices, baseStep, baseWeekEnd, busy, ensureBase, mercOpenChoices, restock, shopChoices, weekMercChoices } from '../base';

const C = P.camp;

export function newCampaign(state: GameState, ev: GameEvent[]): void {
  const camp: Campaign = {
    week: 1, gold: C.startGold, tier: 1, roster: [], nextMerc: C.starters + 1, nextQuest: 1, buildings: { 'Notice Board': 1, Barracks: 1 },
    tickets: [], board: [], reserve: null, phase: 'week', plan: null, run: null, last: null, history: [], deedWeek: 0, avoid: [], freeTicket: false,
  };
  camp.roster = starters(state.rng);
  for (const u of camp.roster) u.career!.line ??= `Ex-${u.career!.info.background.toLowerCase()}. One of the first to sign on.`; // fallback (no rng drawn)
  for (const u of camp.roster) recruitRequest(camp, u, { rng: state.rng, star: u.star ?? 1, facts: {}, found: null, fixed: true }); // starters: skills stay the engine's (the front-rank rule), the AI writes the rest
  ensureBase(camp);
  restock(state.rng, camp);
  camp.board = newBoard(state.rng, camp);
  state.campaign = camp;
  state.screen = 'campaign';
  ev.push({ t: 'info', text: `Week 1. The ${TITLES[1]} open for business: ${camp.roster.map(u => u.name).join(', ')}.` });
}

// ------------------------------------------------------------ who can go

/** able to quest: alive and under 100 stress (mercs.md: at 100 a merc refuses quests) */
export const able = (u: Unit): boolean => !u.dead && u.stress < P.stressMax;
/** free to go this week: able and not booked into the Infirmary or the Tavern (base.md: one action a week) */
const free = (camp: Campaign, u: Unit): boolean => able(u) && !busy(camp, u);
export const findQuest = (camp: Campaign, id: number): Quest | undefined => camp.board.find(q => q.id === id) ?? (camp.reserve?.id === id ? camp.reserve : undefined);
const num = (camp: Campaign, u: Unit): number => camp.roster.indexOf(u) + 1;

// ------------------------------------------------------------ choices

export function campaignChoices(state: GameState): Choice[] {
  const camp = state.campaign!, out: Choice[] = [];
  ensureBase(camp);
  const nAble = camp.roster.filter(u => free(camp, u)).length;
  switch (camp.phase) {
    case 'week': {
      const merc = weekMercChoices(state);
      if (merc) return merc;
      const quests = [...camp.board.map((q, i) => ({ q, key: String(q.slot ?? i + 1) })), ...(camp.reserve ? [{ q: camp.reserve, key: 'R' }] : [])];
      for (const { q, key } of quests) if (nAble >= q.size) out.push({ id: `q${key}`, label: `Take ${q.text.title} (preview, squad)`, group: 'quest', cmd: { t: 'plan', quest: q.id } });
      camp.board.forEach((q, i) => { // a quest that expires this week gains nothing from the reserve (D-0122)
        if (q.expires > camp.week) out.push({ id: `r${q.slot ?? i + 1}`, label: `Reserve ${q.text.title}${camp.reserve ? ` (replaces ${camp.reserve.text.title})` : ''}`, group: 'reserve', cmd: { t: 'reserve', quest: q.id } });
      });
      out.push(...actionChoices(camp, []), ...mercOpenChoices(camp));
      out.push({ id: 'skip', label: 'No quest this week (everyone rests)', cmd: { t: 'skipQuest' } });
      break;
    }
    case 'prep': {
      const plan = camp.plan!, q = findQuest(camp, plan.quest!)!;
      for (const u of camp.roster) {
        const n = num(camp, u), at = plan.squad.indexOf(u.id);
        if (at >= 0) {
          out.push({ id: `x${n}`, label: `Remove ${u.name}`, group: 'squad', cmd: { t: 'squad', merc: u.id, op: 'remove' } });
          if (at > 0) out.push({ id: `u${n}`, label: `Move ${u.name} up to rank ${at}`, group: 'squad', cmd: { t: 'squad', merc: u.id, op: 'up' } });
        } else if (free(camp, u) && plan.squad.length < q.size) out.push({ id: `a${n}`, label: `Add ${u.name} at rank ${plan.squad.length + 1}`, group: 'squad', cmd: { t: 'squad', merc: u.id, op: 'add' } });
      }
      if (plan.squad.length < q.size) out.push({ id: 'fill', label: 'Fill the open ranks', cmd: { t: 'squadFill' } });
      if (plan.squad.length === q.size) out.push({ id: 'go', label: `Depart for ${q.text.title}`, cmd: { t: 'depart' } });
      out.push(...actionChoices(camp, plan.squad));
      out.push({ id: 'back', label: 'Back to the board', cmd: { t: 'back' } });
      break;
    }
    case 'quest': {
      const run = camp.run!, n = run.quest.nodes[run.at]!;
      const shown = n.hidden && !run.revealed[run.at] ? '???' : n.kind === 'check' ? `${n.check!.skill.toUpperCase()} check` : n.kind.toUpperCase();
      out.push({ id: 'go', label: `On to node ${run.at + 1}/${run.quest.nodes.length}: ${shown}`, cmd: { t: 'node' } });
      const g = goers(camp, run);
      for (let i = 0; i + 1 < g.length; i++) out.push({ id: `s${i + 1}${i + 2}`, label: `Swap ranks ${i + 1}-${i + 2} (${g[i]!.name} ⇄ ${g[i + 1]!.name})`, group: 'order', cmd: { t: 'reorder', a: g[i]!.id, b: g[i + 1]!.id } });
      out.push({ id: 'retreat', label: 'Retreat (keep what was found, +20 stress)', cmd: { t: 'retreat' } });
      break;
    }
    case 'result':
      out.push({ id: 'ok', label: 'Back to the base (shop phase)', cmd: { t: 'continue' } });
      break;
    case 'shop':
      return shopChoices(state);
  }
  return out;
}

// ------------------------------------------------------------ commands

export function campaignStep(state: GameState, cmd: Command, ev: GameEvent[]): void {
  const camp = state.campaign!;
  if (state.screen === 'fight') { // a quest fight
    fightStep(state, cmd, ev);
    if (state.fight?.result) afterQuestFight(state, camp, ev);
    return;
  }
  if (baseStep(state, cmd, ev)) return; // the base: week actions, buildings, gear, Prestige
  switch (cmd.t) {
    case 'plan': {
      const q = findQuest(camp, cmd.quest)!;
      camp.plan = { quest: q.id, squad: [], actions: {} };
      camp.phase = 'prep';
      ev.push({ t: 'info', text: `Preparing ${q.text.title}: pick ${q.size} mercs; squad order is the formation.` });
      return;
    }
    case 'reserve': {
      const i = camp.board.findIndex(q => q.id === cmd.quest), q = camp.board[i]!;
      if (camp.reserve) { // back on the board in the freed slot, unreserved: still takeable this week, expires at week end (D-0122)
        camp.board[i] = { ...camp.reserve, ...(q.slot != null ? { slot: q.slot } : {}) };
        ev.push({ t: 'info', text: `${camp.reserve.text.title} is no longer reserved; it expires at week end.` });
      } else camp.board.splice(i, 1);
      camp.reserve = q;
      ev.push({ t: 'info', text: `${q.text.title} is reserved until week ${q.expires}.` });
      return;
    }
    case 'skipQuest':
      restOthers(state, camp, ev, []);
      camp.last = null;
      camp.phase = 'shop';
      ev.push({ t: 'info', text: 'No quest this week. Everyone rests.' });
      return;
    case 'squad': {
      const sq = camp.plan!.squad, i = sq.indexOf(cmd.merc);
      if (cmd.op === 'add') sq.push(cmd.merc);
      else if (cmd.op === 'remove') sq.splice(i, 1);
      else if (cmd.op === 'up' && i > 0) [sq[i - 1], sq[i]] = [sq[i]!, sq[i - 1]!];
      else if (cmd.op === 'down' && i >= 0 && i < sq.length - 1) [sq[i + 1], sq[i]] = [sq[i]!, sq[i + 1]!];
      return;
    }
    case 'squadFill': fill(camp); return;
    case 'back': camp.plan = null; camp.phase = 'week'; return;
    case 'depart': {
      const q = findQuest(camp, camp.plan!.quest!)!;
      camp.board = camp.board.filter(x => x.id !== q.id);
      if (camp.reserve?.id === q.id) camp.reserve = null;
      depart(state, camp, q, camp.plan!.squad, ev);
      return;
    }
    case 'node': enterNode(state, camp, ev); return;
    case 'reorder': {
      const sq = camp.run!.squad, a = sq.indexOf(cmd.a), b = sq.indexOf(cmd.b);
      [sq[a], sq[b]] = [sq[b]!, sq[a]!];
      camp.run!.formation = [...sq]; // the new set order: fights end back in it
      ev.push({ t: 'info', text: `${camp.roster.find(u => u.id === cmd.a)!.name} and ${camp.roster.find(u => u.id === cmd.b)!.name} swap places.` });
      return;
    }
    case 'retreat': retreatQuest(state, camp, ev); return;
    case 'continue':
      if (camp.phase === 'result') { camp.phase = 'shop'; return; }
      nextWeek(state, camp, ev);
      return;
    default:
      return;
  }
}

/** fill the open ranks with able mercs: the fewest injuries and lowest stress first, then ordered front to back by their kits */
function fill(camp: Campaign): void {
  const plan = camp.plan!, q = findQuest(camp, plan.quest!)!;
  const pool = camp.roster.filter(u => free(camp, u) && !plan.squad.includes(u.id))
    .sort((a, b) => a.injuries.length - b.injuries.length || a.stress - b.stress || b.level - a.level);
  for (const u of pool) if (plan.squad.length < q.size) plan.squad.push(u.id);
  const meanRank = (u: Unit): number => { const fr = u.abilities.filter(a => u.equipped.includes(a.id)).flatMap(a => a.from); return fr.reduce((s, r) => s + r, 0) / Math.max(1, fr.length); };
  const by = (id: string): Unit => camp.roster.find(u => u.id === id)!;
  plan.squad.sort((a, b) => Number(actsFront(by(b))) - Number(actsFront(by(a))) || meanRank(by(a)) - meanRank(by(b)));
}

/** next week: unreserved quests expire, the reserve when its expiry is due, a new board (D-0122) */
function nextWeek(state: GameState, camp: Campaign, ev: GameEvent[]): void {
  camp.week++;
  camp.last = null;
  camp.endedFight = null;
  for (const u of camp.roster) if (!u.dead) { u.hp = u.maxHp; u.deathsDoor = false; } // working: wounds close overnight; every quest starts at full HP anyway (D-0163), so the roster shows it
  if (camp.board.length) ev.push({ t: 'info', text: `Expired: ${camp.board.map(q => q.text.title).join(', ')}.` });
  if (camp.reserve && camp.reserve.expires < camp.week) { ev.push({ t: 'info', text: `The reserved ${camp.reserve.text.title} expires.` }); camp.reserve = null; }
  baseWeekEnd(state, camp, ev);
  camp.board = newBoard(state.rng, camp);
  camp.phase = 'week';
  ev.push({ t: 'info', text: `Week ${camp.week}. Company Prestige ${roman(camp.tier)}, ${camp.gold} gold. Squads of ${squadSize(camp.tier)}.` });
}
