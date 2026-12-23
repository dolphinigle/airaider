// Text views of the Contracts Office board and the Week plan (D-0405). Reads state and the engine's read helpers only; no rules here.

import type { GameState, Offer } from '../../engine/types';
import {
  OFFICE, BROKER, brokerLines, queueLines, baseLevel, boardSize, closedReason, officeLines, workDoes, loanCandidates, loanCost, officePay, supplyUnit, weekPlan, effLevelText, endWeekSummary, missingTiles,
  captivePrice, relicOfferMatches, saleMatches, thingPrice, sideShown,
} from '../../engine/index';
import { NO_FACTION, broughtBy, dealFactionName, factionsOpen, favourWords } from '../../engine/index';
import { r1, type Render } from './common';
import { jobsLine, placeBuyLines } from './base';

const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');

const KIND = { supply: 'Supply', loan: 'Merc loan', captive: 'Captive sale', relic: 'Relic request' } as const;

/** One offer as the board lists it: its place, kind, ask and pay, and what the player holds toward it. */
export function offerLines(s: GameState, o: Offer, n: number): string[] {
  return [...offerBody(s, o, n), ...(o.faction ? [`       FACTION ${dealFactionName(o.faction)} · ${broughtBy(o.faction)} · free favour when done: ${favourWords(o.faction)}${o.faction.event ? ' (relation event)' : ''}`] : factionsOpen(s) ? [`       ${NO_FACTION}`] : [])]; // D-1124
}
function offerBody(s: GameState, o: Offer, n: number): string[] {
  const head = `  ${n}. ${o.dealt === s.week && o.status === 'open' ? 'NEW ' : ''}${KIND[o.kind]}`; // D-1103 point 1179
  const state = o.status === 'done' ? ` · DONE: ${o.result ?? ''}` : o.status === 'declined' ? ' · declined' : '';
  if (o.kind === 'supply') {
    const have = s.stock[o.good] ?? 0, per = Math.round(supplyUnit(o.good));
    return [`${head}: ${o.text} (about ${per} gold a unit; you have ${r1(have)}${o.status === 'open' ? have + 1e-9 >= o.qty ? ': ca' + n + ' delivers' : `: short ${r1(o.qty - have)}` : ''})${state}`];
  }
  if (o.kind === 'captive') { // D-1137: a faction's captive sale (an intelligence event's)
    const fits = o.status === 'open' ? saleMatches(s, o) : [];
    return [`${head}: ${o.text}${state}`, ...(o.status === 'open' ? [`       ${fits.length ? `fills it: ${fits.map(c => `${c.name} (worth ${captivePrice(c)} gold)`).join(', ')} (cc${n}u<captive> sells)` : `no captive in the pens holds ${o.skill} ${o.level} and the trait`}`] : [])];
  }
  if (o.kind === 'relic') { // D-1137: a faction's relic request (a trade event's)
    const fits = o.status === 'open' ? relicOfferMatches(s, o) : [];
    return [`${head}: ${o.text}${state}`, ...(o.status === 'open' ? [`       ${fits.length ? `fills it: ${fits.map(x => `${x.name} (worth ${thingPrice(x)} gold${x.holder ? ', held' : ''})`).join(', ')} (cr${n}r<relic> sells)` : `no ${o.relicType} relic held`}`] : [])];
  }
  {
    const who = s.roster.mercs.find(m => m.id === o.unit);
    const cands = o.status === 'open' ? loanCandidates(s, o).map(m => `${m.name} (${o.skill} ${baseLevel(m, o.skill as never)})`) : [];
    const taken = o.status === 'accepted' ? ` · ACCEPTED: ${who?.name ?? '?'} goes (cx${n} cancels)${loanCost(s, o.unit ?? '').length ? `; ${loanCost(s, o.unit ?? '').join('; ')}` : ''}` : '';
    return [`${head}: ${o.text}${taken}${state}`, ...(o.status === 'open' ? [`       ${cands.length ? `can go: ${cands.join(', ')}` : `nobody has ${o.skill} ${o.level} (BASE level)`}`] : [])];
  }
}

/** D-1103 point 1139: the quest board's fetch quests (the GUI's tickets under the posters): the Contracts Office's offers but the Merc loans
 *  (open, or done this week), then the Broker's Hall's open requests; the same choice ids as the requests screen. */
export function fetchLines(s: GameState): string[] {
  const offers = s.base.buildings[OFFICE] ? s.contracts.offers.map((o, i) => ({ o, n: i + 1 })).filter(x => sideShown(x.o)) : [];
  const hall = s.base.buildings[BROKER] ? brokerLines(s).slice(1) : [];
  if (!offers.length && !hall.length) return [];
  return [
    'SIDE QUESTS (filled from home, no squad; a Merc loan sends one merc away the week):', // D-1103 point 1166
    ...(offers.length ? [`  ${OFFICE} (ca<n> delivers a Supply, cl<n>m<merc> loans a merc, cx<n> cancels a loan, cc<n>u<captive> / cr<n>r<relic> sells, cd<n> rerolls):`, ...offers.flatMap(x => offerLines(s, x.o, x.n))] : []),
    ...(hall.length ? [`  ${BROKER} (hf<n>u<captive> hands a trained captive over, ha<n>u<captive> trains one first for it, hs<n> stops that, hr<n> rerolls):`, ...hall] : []),
  ];
}

/** The Contracts Office's screen: its offers. The Broker's Hall has its own (BROKER_SCREEN; the designer, 2026-12-17). */
const CONTRACTS: Render = s => {
  const b = s.base.buildings[OFFICE], out: string[] = [];
  if (b) {
    const c = s.contracts, pay = officePay(s);
    out.push(
      `${OFFICE} T${b.tier}${b.eff < 1 ? ` eff ${Math.round(b.eff * 100)}%` : ''} · every offer pays +${pay.gold} gold over its worth (Effectiveness +${Math.round(pay.eff * 100)}%, on target at +${Math.round(pay.target * 100)}% for Threat Lv ${pay.level}) · ${boardSize(s)} offers a week`,
      ...officeLines(s).map(l => `  ${l}`), // D-0644: what the office deals at its tier, and what the next tier step gives
      ...(workDoes(s, OFFICE) ?? []).map(l => `  ${l}`), // what its Effectiveness buys, in the open (D-0664)
      'Supply deals are delivered and paid when you accept; a Merc loan sends the merc away the whole week (their home Job idles) and pays the fee and skill XP at End week. Offers vanish at End week.',
    );
    if (c.closed) out.push(c.closed);
    c.offers.forEach((o, i) => out.push(...offerLines(s, o, i + 1)));
    if (c.taken.gold) out.push(`Taken this week: ${c.taken.supply} supply, ${c.taken.loan} loan${c.taken.captive ? `, ${c.taken.captive} captive` : ''}${c.taken.relic ? `, ${c.taken.relic} relic` : ''} · ${c.taken.gold} gold`);
  } else out.push(closedReason(s));
  return out;
};

/** The Broker's Hall's own screen (FT-109), the captives' main menu (the designer, 2026-12-17): its Handlers and their place buys, the queue with the weeks and the marks, the side quests. */
const BROKER_SCREEN: Render = s => {
  const b = s.base.buildings[BROKER];
  if (!b) return [`Build the ${BROKER} first.`];
  return [
    `${BROKER} T${b.tier}${b.eff < 1 ? ` eff ${Math.round(b.eff * 100)}%` : ''} · Handler ${jobsLine(s, b)}`,
    ...placeBuyLines(s, BROKER),
    '', ...queueLines(s), '  bm<captive>t / s / h marks it train only / train, then sell / do not train · bf<captive> trains it first (again: back to its place) · sell<captive> sells a fully trained one',
    '', ...brokerLines(s), '  hf<n>u<captive> hands a fully trained captive to side quest n · ha<n>u<captive> trains it first and hands it over once trained · hs<n> stops that · hr<n> rerolls',
  ];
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
 *  expected gold, every good that changes (short ones first, marked SHORT when the week runs out of it, then LOW ones, then the biggest change), and how to confirm. */
export function endWeekText(s: GameState): string[] {
  const w = endWeekSummary(s), miss = missingTiles(s), g = w.gold, sg = (n: number): string => `${n > 0.05 ? '+' : n < -0.05 ? '-' : ''}${r1(Math.abs(n))}`;
  return [
    `End week ${s.week}? Jobs this week:`,
    ...w.lanes.map(l => `  ${l.name}${l.kind === 'idle' ? ' (!)' : ''} ${l.rows.length}: ${l.groups.map(g => `${g.label ? `${g.label}: ` : ''}${g.rows.map(r => r.name).join(', ')}`).join(' · ')}`),
    ...(w.quest ? [`  Quest: ${w.quest.title} (${w.quest.difficulty}, level ${w.quest.level}; ${w.quest.fights} fight${w.quest.fights === 1 ? '' : 's'}${w.quest.checks ? `, ${w.quest.checks} check${w.quest.checks === 1 ? '' : 's'}` : ''})${w.quest.full ? '' : ` · SQUAD ${w.quest.squad.length}/${w.quest.size}: ${w.quest.lack}, it will NOT run`} · reward ${r1(w.quest.gold)} gold${w.quest.dropWords.map(x => ` + ${x}`).join('')} · win ${Math.round(w.quest.win * 100)}%${w.quest.hurt >= 0.05 ? `, someone hurt ${Math.round(w.quest.hurt * 100)}%` : ''}; ${w.quest.down}`] : ['  Quest: none this week']),
    ...(w.warnings.length ? [`  Warnings: ${w.warnings.map(x => x.text).join(' · ')}`] : []),
    ...(miss ? [`  Missing tiles: ${Object.entries(miss.tiles).map(([b, n]) => `${b} ${n}`).join(', ')}, ${miss.gold} g in all${miss.canN < miss.n ? ` (the gold buys ${miss.canN})` : ''} -> cli tile buyall`] : []), // D-1103 point 2165
    ...(w.next.length ? [`  Next week: ${w.next.map(x => `${x.title}${x.star ? ` ${STAR(x.star)}` : ''} (${x.text})`).join(' · ')}`] : []), // D-1103 point 1209: what is announced for next week
    `Expected (quest pay and casualties not counted): Gold ${r1(g.before)} -> ${r1(g.after)} (${sg(g.change)}: income ${sg(g.income)}, wages -${r1(g.wages)}${g.treatment ? `, treatment -${r1(g.treatment)}` : ''})`,
    ...g.treatShort.map(x => `  ! ${x}`),
    `Prestige held ${r1(w.prestige.before)} -> ${r1(w.prestige.after)} (${sg(w.prestige.change) || '0'})${w.prestige.dims.length ? `; dims ${w.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : ''}`,
    ...(w.goods.length ? w.goods.map(x => `  ${x.good}: made ${r1(x.made)} · used ${r1(x.used)} · net ${sg(x.net)} · after ${r1(x.after)}${x.short ? ' · SHORT (runs out this week: each gets part of its share)' : x.low ? ` · LOW (${x.stock <= 1e-9 ? 'none in stock' : `lasts ${x.weeks} wk`})` : ''}`) : ['  No goods change this week.']),
    'Confirm: do end yes (or the end number then yes) · anything else keeps planning.',
  ];
}

export const CONTRACT_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = { contracts: CONTRACTS, broker: BROKER_SCREEN, weekplan: WEEKPLAN };
