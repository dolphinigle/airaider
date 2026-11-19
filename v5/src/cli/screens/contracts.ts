// Text views of the Contracts Office board and the Week plan (D-0405). Reads state and the engine's read helpers only; no rules here.

import type { GameState, Offer } from '../../engine/types';
import { JOBS } from '../../engine/data';
import {
  OFFICE, P, unitStar, baseLevel, captiveDear, captiveMatches, captiveNear, captivePrice, boardSize, closedReason, officeLines, workDoes, loanCandidates, loanCost, officePay, brokerGold, relicMatches, starText, supplyUnit, unknownValue, weekPlan, effLevelText, endWeekSummary, payText,
} from '../../engine/index';
import { r1, type Render } from './common';

const KIND = { supply: 'Supply', loan: 'Merc loan', relic: 'Relic buyer', captive: 'Captive buyer' } as const;

/** One offer as the board lists it: its place, kind, ask and pay, and what the player holds toward it. */
export function offerLines(s: GameState, o: Offer, n: number): string[] {
  const head = `  ${n}. ${KIND[o.kind]}`;
  const state = o.status === 'done' ? ` · DONE: ${o.result ?? ''}` : o.status === 'declined' ? ' · declined' : '';
  if (o.kind === 'supply') {
    const have = s.stock[o.good] ?? 0, per = Math.round(supplyUnit(o.good));
    return [`${head}: ${o.text} (about ${per} gold a unit; you have ${r1(have)}${o.status === 'open' ? have + 1e-9 >= o.qty ? ': ca' + n + ' delivers' : `: short ${r1(o.qty - have)}` : ''})${state}`];
  }
  if (o.kind === 'loan') {
    const who = s.roster.mercs.find(m => m.id === o.unit);
    const cands = o.status === 'open' ? loanCandidates(s, o).map(m => `${m.name} (${o.skill} ${baseLevel(m, o.skill as never)})`) : [];
    const taken = o.status === 'accepted' ? ` · ACCEPTED: ${who?.name ?? '?'} goes (cx${n} cancels)${loanCost(s, o.unit ?? '').length ? `; ${loanCost(s, o.unit ?? '').join('; ')}` : ''}` : '';
    return [`${head}: ${o.text}${taken}${state}`, ...(o.status === 'open' ? [`       ${cands.length ? `can go: ${cands.join(', ')}` : `nobody has ${o.skill} ${o.level} (BASE level)`}`] : [])];
  }
  if (o.kind === 'captive') { // D-0428: the captives that fill it, else the ones that could train toward it at the Pit
    const fill = o.status === 'open' ? captiveMatches(s, o).map(c => `${c.name} ${starText(unitStar(c))} (${o.skill} ${baseLevel(c, o.skill as never)}, floor ${captivePrice(c)})`) : [];
    const near = o.status === 'open' ? captiveNear(s, o).map(c => `${c.name} (${o.skill} ${baseLevel(c, o.skill as never)} of ${o.level})`) : [];
    const dear = o.status === 'open' ? captiveDear(s, o).map(c => `${c.name} (floor ${captivePrice(c)})`) : [];
    return [`${head}: ${o.text}${state}`, ...(o.status === 'open' ? [`       ${fill.length ? `fills it: ${fill.join(', ')}` : `no captive in the pens fills it${near.length ? `; train toward it at the Training Pit by week ${o.until}: ${near.join(', ')}` : ''}`}${dear.length ? `; worth more at the Market than ${o.price}: ${dear.join(', ')}` : ''}`] : [])];
  }
  const match = o.status === 'open' ? relicMatches(s, o).map(r => `${r.name} ${starText(r.star)} (floor ${unknownValue(r.star, r.level)})`) : [];
  return [`${head}: ${o.text}${state}`, ...(o.status === 'open' ? [`       ${match.length ? `you hold: ${match.join(', ')}` : `no ${o.type} relic of ${starText(o.star)} or better`}`] : [])];
}

const CONTRACTS: Render = s => {
  const b = s.base.buildings[OFFICE];
  if (!b) return [closedReason(s)];
  const c = s.contracts, broker = b.jobs[0]?.workers.map(id => s.roster.mercs.find(m => m.id === id)).filter(Boolean) ?? [], pay = officePay(s);
  const out = [
    `${OFFICE} T${b.tier}${b.eff < 1 ? ` eff ${Math.round(b.eff * 100)}%` : ''} · Broker ${broker.length ? broker.map(m => `${m!.name} (${JOBS[OFFICE]![0]!.skill} ${effLevelText(m!, 'Negotiation')})`).join(', ') : '(none: a Broker turns work into gold)'} · every offer pays +${pay.gold} gold over its worth (Effectiveness +${Math.round(pay.eff * 100)}%, on target at +${Math.round(pay.target * 100)}% for Threat Lv ${pay.level})${broker.length ? ` · Broker's work last week ${r1(s.base.output[OFFICE] ?? 0)} WP: ${brokerGold(s)} gold` : ''} · ${boardSize(s)} offers a week`,
    ...officeLines(s).map(l => `  ${l}`), // D-0644: what the office deals at its tier, and what the next tier step gives
    ...(workDoes(s, OFFICE) ?? []).map(l => `  ${l}`), // what the Broker's work buys, in the open (D-0664)
    `Supply, Relic and Captive buyer deals are delivered and paid when you accept; a Merc loan sends the merc away the whole week (their home Job idles) and pays the fee and skill XP at End week. Offers vanish at End week; a Captive buyer stands until its last week (${P.contracts.captiveWeeks} weeks), so a captive can train toward it at the Training Pit.`,
  ];
  if (c.closed) out.push(c.closed);
  c.offers.forEach((o, i) => out.push(...offerLines(s, o, i + 1)));
  if (c.taken.gold) out.push(`Taken this week: ${c.taken.supply} supply, ${c.taken.loan} loan, ${c.taken.relic} relic, ${c.taken.captive ?? 0} captive · ${c.taken.gold} gold`);
  return out;
};

const WEEKPLAN: Render = s => {
  const p = weekPlan(s), q = s.quest.board.find(x => x.id === s.quest.plan.quest);
  const out = [
    `${p.calendar}${p.forecast ? ` · ${p.forecast}` : ''}`,
    `Week ${s.week} plan · quest: ${q ? `${q.title} (squad ${s.quest.plan.squad.length}/${q.size})` : 'none'} · ${p.counts.quest} on the quest, ${p.counts.loan} on loan, ${p.counts.teach} teaching, ${p.counts.study} studying, ${p.counts.work} working, ${p.counts.rest} resting, ${p.counts.idle} idle`,
  ];
  for (const r of p.rows) out.push(`  ${r.name}${r.thrall ? ' (thrall)' : ''}: ${r.what}${r.note ? ` [${r.note}]` : ''}`);
  if (p.warnings.length) {
    out.push('Warnings:');
    p.warnings.forEach((w, i) => out.push(`  ! ${w.text}${w.fix ? ` -> wf${i + 1}: ${w.fix.label}` : ''}`));
  } else out.push('No warnings: everyone has something to do and every need is covered.');
  return out;
};

/** D-0628: what `do end` prints before the week ends (the GUI popup's content): each lane with its units' names, the warnings, the
 *  expected gold, every good that changes (short ones first, marked SHORT, then the biggest change), and how to confirm. */
export function endWeekText(s: GameState): string[] {
  const w = endWeekSummary(s), g = w.gold, sg = (n: number): string => `${n > 0.05 ? '+' : n < -0.05 ? '-' : ''}${r1(Math.abs(n))}`;
  return [
    `End week ${s.week}? Jobs this week:`,
    ...w.lanes.map(l => `  ${l.name}${l.kind === 'idle' ? ' (!)' : ''} ${l.rows.length}: ${l.groups.map(g => `${g.label ? `${g.label}: ` : ''}${g.rows.map(r => r.name).join(', ')}`).join(' · ')}`),
    ...(w.quest ? [`  Quest: ${w.quest.title} (${w.quest.difficulty}, level ${w.quest.level}; ${w.quest.fights} fight${w.quest.fights === 1 ? '' : 's'}${w.quest.checks ? `, ${w.quest.checks} check${w.quest.checks === 1 ? '' : 's'}` : ''})${w.quest.full ? '' : ` · SQUAD ${w.quest.squad.length}/${w.quest.size}: it will NOT run`} · pays ${payText(w.quest.pay)} (the squad's CHA scales it)${w.quest.dropWords.length ? ` · finds: ${w.quest.dropWords.join('; ')}` : ''} · win ${Math.round(w.quest.win * 100)}%${w.quest.hurt >= 0.05 ? `, someone hurt ${Math.round(w.quest.hurt * 100)}%` : ''}${w.quest.dies >= 0.01 ? `, a death ${Math.round(w.quest.dies * 100)}%` : ''}`] : ['  Quest: none this week']),
    ...(w.easeTo != null ? [`  No quest this week: next week's quests ease by one level (to Lv ${w.easeTo})`] : []), // D-0750
    ...(w.warnings.length ? [`  Warnings: ${w.warnings.map(x => x.text).join(' · ')}`] : []),
    `Expected (quest pay and casualties not counted): Gold ${r1(g.before)} -> ${r1(g.after)} (${sg(g.change)}: income ${sg(g.income)}, wages -${r1(g.wages)}${g.treatment ? `, treatment -${r1(g.treatment)}` : ''})`,
    ...g.treatShort.map(x => `  ! ${x}`),
    `Prestige held ${r1(w.prestige.before)} -> ${r1(w.prestige.after)} (${sg(w.prestige.change) || '0'})${w.prestige.dims.length ? `; dims ${w.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : ''}`,
    ...(w.goods.length ? w.goods.map(x => `  ${x.good}: made ${r1(x.made)} · used ${r1(x.used)} · net ${sg(x.net)} · after ${r1(x.after)}${x.short ? ' · SHORT' : ''}`) : ['  No goods change this week.']),
    'Confirm: do end yes (or the end number then yes) · anything else keeps planning.',
  ];
}

export const CONTRACT_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = { contracts: CONTRACTS, weekplan: WEEKPLAN };
