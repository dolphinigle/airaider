// Text views of the quest module's screens: board, run, reward, market (quest agent's file).

import type { Drop, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { typeLabel } from '../../engine/data';
import { P, winterShut, boardMix, mediumOpen, mixText, checkPreview, downCostText, skillGlyph, goldMult, nextSquadStep, questGold, rewardBudget, rewardText, rareDrops, starText, targetingOpen, ticketShown, stallFamilies, stallGoods, stallUnit, onStall, buyWhy, stockView, placeTier, marketClosed, marketClosing, isHalt, projectDims, placeBonus, holderOf, takeOffPreview, traitWants, homecoming, homeCardText, recapText, squadPower, targetPower, worldView, lockedPlaces, weeksLeft, eliteLine, questRoute, itemLabel, itemOptions, itemSlots, arsenalOpen, estimateQuest, shownSquad, packOf, packText, BATTLE_ITEM, modChips, rarityWord, QUEST_XP_RULE, dropLabel, boxText } from '../../engine/index';
import { mercLine, skillXpLines, unitName, type Render } from './common';
import { foeText, makeFoes, HAZARD_WORD, hazardText, placeText, roomName, atHome, HOME_LINE, HOME_BACK } from '../../engine/index';
import { threatLine } from '../../engine/events';
import { NO_FACTION, answersWeird, broughtBy, dealFactionName, factionsOpen, favourWords, questWar, relationsOf, shapeName, weirdNeeds, weirdText } from '../../engine/index';
import { metLines } from './roster';
import { chipText } from './fight';
import { fetchLines } from './contracts';

/** D-0583: a merc's place passive on its squad slot (Melee ` +10%` at the front and ` −10%` behind; Ranged ` −10%` at the front, ` +10%` at position 3, D-1103 point 1035; the rest nothing). */
const placeMark = (m: Merc, pos: number): string => { const b = placeBonus(m, pos); return b ? ` ${b > 0 ? '+' : '−'}${Math.round(Math.abs(b) * 100)}%` : ''; };

const dropText = (d: Drop): string => (d.kind === 'ticket' ? ticketShown(d.ticket) : dropLabel(d)); // D-0466: its leans as data; D-1098: the rest with its rarity
const pct = (x: number): string => `${Math.round(x * 100)}%`;

/** D-1103 points 153-154: a fight pays gold only; a check names its curio, skill and stake; the treasure holds the rest of the reward.
 *  D-1114: each node's room first ("Forest track: ..."), a hazard its kind and effect, a fight its boon's extra foe HP. */
function nodeText(q: Quest, n: QuestNode): string {
  const room = roomName(q, n.room), at = room ? `${room}: ` : '';
  if (n.kind === 'fight') return `${at}${n.boss ? 'BOSS' : n.elite ? 'Elite fight' : 'Fight'} (${n.foes} foes${n.gold ? `, ${n.gold}g` : ''}${n.extra ? `, +${pct(n.extra)} foe HP` : ''})`;
  if (n.kind === 'treasure') return `${at}TREASURE (${[`${n.gold}g`, ...n.drops.map(dropText)].join(', ')})`;
  return `${at}${n.place}, ${n.skill} check (${n.prize ? `PRIZE ${n.prize.kind === 'gold' ? `${n.prize.amount}g` : dropText(n.prize.drop)}, a fail loses it` : `hazard ${n.ends ? hazardText(n).toUpperCase() : hazardText(n)}`})`;
}

/** D-0804, D-0828: a standing nightmare's clock in words: the weeks it has left and what replaces it (one try). */
export function standsText(s: GameState, q: Quest): string {
  const n = weeksLeft(s, q) ?? 0;
  return `${n <= 1 ? 'this is its last week' : `${n} weeks left`} (up to ${P.quest.nightmareWeeks}); one try: a new one the week after a squad is sent, won or lost`;
}

/** D-1124: a card's faction lines: the envoy's foot, the free favour on a win, a weird mod and its answer; "No faction" once factions are open. */
function factionCard(s: GameState, q: Quest): string[] {
  const d = q.faction;
  if (!d) return factionsOpen(s) ? [`     ${NO_FACTION}`] : [];
  const war = q.threat ? null : questWar(s, d); // D-1103 point 1339: a conflict quest is marked, its two sides named
  return [
    ...(war ? [`     CONFLICT (${war.shape}): ${war.client.name} against ${war.foe.name}`] : []),
    q.threat ? `     FACTION ${dealFactionName(d)}, collecting its debt: no favour either way` // D-1127: a debtor's raid carries its faction for the weird mod only
      : `     ${broughtBy(d)}. FACTION ${dealFactionName(d)} · free favour on a win: ${favourWords(d)}${d.event ? ` (${shapeName(relationsOf(s).find(e => e.id === d.event) ?? { kind: 'military', stance: 'conflict' })})` : ''}`,
    ...(d.weird ? [`     WEIRD MOD (${weirdNeeds(d.weird)}): ${weirdText(d.weird)}${s.quest.plan.quest === q.id && s.quest.plan.squad.length ? ` · your answers: ${s.quest.plan.squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m && answersWeird(m, d.weird!)).map(m => m.name).join(', ') || 'none'}` : ''}`] : []),
  ];
}

function questCard(s: GameState, q: Quest, i: number, picked: boolean): string[] {
  // D-1000: Weak a flat x2; D-1185: Resist a flat x0.5, no star
  const type = q.weak || q.resist ? ` · ${q.weak ? `weak ${typeLabel(q.weak)} (x${P.fight.typeWeak})` : ''}${q.weak && q.resist ? ', ' : ''}${q.resist ? `resists ${typeLabel(q.resist)} (x${P.fight.typeResist})` : ''}` : ' · no weak/resist';
  const out = [
    `${picked ? '▶' : ' '}Q${i + 1} ${q.difficulty.toUpperCase()} · ${q.title} · Lv ${q.level} · squad ${q.size} · target Power ${targetPower(q)} · ${q.foeType}${type}${q.targeted ? ' · TARGETED' : ''}`,
    ...(q.threat ? [`     ${threatLine(s, q)}`] : q.stands != null ? [`     STAYS on the board: ${standsText(s, q)}`] : []), // D-0804; D-1127: a threat card's deadline and stakes
    `     ${q.hook}`,
    ...factionCard(s, q), // D-1124: who brought it, its weird mod and the free favour it pays
    // E-0387: each fight's foes as dealt: name, version and archetype, ability, mods, HP and hit
    ...q.nodes.flatMap((n, k) => (n.kind === 'fight' ? [`     node ${k + 1} foes: ${makeFoes(q, k).map(foeText).join(' | ')}`] : [])),
    `     mods: ${modChips(q).map(c => `${c.mod} (${c.text})`).join(' · ') || 'none'} · budget ${rewardBudget(q)}`, // R99: the counter mods, on every foe, no stars; the budget as paid, with the quest's roll (D-1103 point 628)
    `     REWARD on a win: ${rewardText(q)} (the reward check's prize if passed; the fights' gold as won, the rest at the treasure after the last fight; gold × the squad's CHA)`,
    ...(q.conds?.length ? [`     CONDITIONS: ${q.conds.join(', ')}: ${[q.foeMult ? `foes ×${q.foeMult}` : '', q.rewardMult ? `rewards ×${q.rewardMult}` : '', q.goldMult ? `gold ×${q.goldMult}` : ''].filter(Boolean).join(', ') || 'see the paper'}`] : []), // D-1126: the card's "why"
    `     INJURY: ${downCostText(q)} (a held kind stacks to the lowest star worth both; a bed heals it for that fee)`, // D-1112
    ...(traitWants(q).length ? [`     wants: ${traitWants(q).map(w => `${w.trait} ${w.wants}`).join(' · ')}`] : []), // D-0556 item 7
    `     place: ${placeText(q)}`, // D-1114: the LOCATION, its type, the one weather and the hour it starts
    ...(questRoute(s, q) ? [`     map: pin ${i + 1} · ${questRoute(s, q)!.line}`] : atHome(q) ? [`     map: ${HOME_LINE}`] : []), // D-1146: the board's map pin, the way from the base in words; D-1103 point 887: a raid at home has none
    `     line: ${q.nodes.map((n, k) => `${k + 1}.${nodeText(q, n)}`).join(' → ')}`,
    ...(eliteLine(q) ? [`     ELITE ${eliteLine(q)!.mod}: ${eliteLine(q)!.text}; ${eliteLine(q)!.softener} (${eliteLine(q)!.who}) answers it for the whole squad: ${eliteLine(q)!.answered}`] : []), // D-0982, R99
    `     items: ${itemSlots(q) ? `one battle item a merc${arsenalOpen(s) ? '' : ' (build the Arsenal to unlock them)'}${q.difficulty === 'easy' ? '; easy: rarely worth it' : ''}` : 'none'}`, // D-0991, D-1001
  ];
  if (picked) {
    const pv = checkPreview(s, q, s.quest.plan.squad);
    if (pv.length && s.quest.plan.squad.length) out.push(`     checks: ${pv.map(c => `${c.place} (${c.skill}): ${c.name} at ${c.level} → ${pct(c.chance)}, ${c.stake}`).join(' · ')}`);
  }
  return out;
}

/**
 * D-0993 (the artifact section 3): each squad merc's battle item and its options, with the odds each would read (the ring counts the
 * pack) and why one cannot be picked (greyed in the GUI). Pick with it<n>k<k>, clear with it<n>x.
 */
function packView(s: GameState, q: Quest): string[] {
  const plan = s.quest.plan, squad = plan.squad.length === q.size ? plan.squad : shownSquad(s, q), items = packOf(s, q) ?? {};
  const e0 = estimateQuest(s, q, squad), ep = Object.keys(items).length ? estimateQuest(s, q, squad, undefined, items) : null;
  const odds = (e: { win: number; hurt: number }): string => `${pct(e.win)} win, injury ${pct(e.hurt)}`; // the injury chance in the open (designer 2026-11-30)
  const out = [`Pack (one battle item a merc; its goods come out of this week's stock): ${ep ? `packed ${odds(ep)}; nothing packed ${odds(e0)}` : `nothing packed: ${odds(e0)}`}`];
  for (const id of plan.squad) {
    const name = s.roster.mercs.find(m => m.id === id)?.name ?? id, opts = itemOptions(s, id), cur = items[id];
    if (!opts.length) { out.push(`  ${name}: ${arsenalOpen(s) ? 'no item it can carry is unlocked' : 'no items (build the Arsenal)'}`); continue; }
    out.push(`  ${name}: ${cur ? `${BATTLE_ITEM[cur]?.name} packed` : 'no item (pick one below)'}`);
    for (const o of opts) {
      const odds = o.ok ? ` → ${pct(estimateQuest(s, q, squad, undefined, { ...items, [id]: o.id }).win)}` : '';
      // D-1001: each item tagged with what it counters (switches off) and what it helps against on this card
      const tags = `${o.counters.length ? ` · COUNTERS ${o.counters.join(', ')}` : ''}${o.helps.length ? ` · helps ${o.helps.join(', ')}` : ''}`;
      out.push(`     ${o.picked ? '*' : '-'} ${o.name} (${o.who === 'any' ? 'anyone' : o.who}) ${o.costText}${odds}${tags}${o.why ? ` · CAN'T: ${o.why}` : ''} · ${o.text}`);
    }
  }
  return out;
}

/** D-1002: the run's rewards gained so far, one loud line (gold, goods, each Unknown with its star, each consumable with its rarity). */
export function tallyLine(run: NonNullable<GameState['quest']['run']>): string {
  const b = run.banked, parts = [`${b.gold} gold`, ...Object.entries(b.goods).map(([g, n]) => `${n} ${g}`), ...b.tickets.map(t => `Unknown ${ticketShown(t)}`), ...(b.items ?? []).map(x => `${itemLabel(x)} (${rarityWord(x)})`)];
  return `== GAINED SO FAR: ${parts.join(' + ')} ==`;
}

/** The run's next node when it is a check: who takes it and the odds (E-0039 playtest r3: the run showed fight odds only). */
function nextCheck(s: GameState): string[] {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  if (!run || run.result || n?.kind !== 'check') return [];
  const before = run.quest.nodes.slice(0, run.at).filter(x => x.kind === 'check').length;
  const c = checkPreview(s, run.quest, run.squad)[before];
  return c ? [`Next check (node ${run.at + 1}): ${c.place}, ${c.skill} by ${c.name} (${c.skill} ${c.level}) ${pct(c.chance)}; ${c.stake}`] : [];
}

/** The Reward screen's checks summary (the designer, NOW.md: "the reward for quest should have summary of failed/success checks too"). */
function checksLine(s: GameState): string[] {
  const cs = s.quest.run?.checks ?? [];
  // D-1114: a hazard's kind and what it did ("Weaken: the squad deals −33% damage in the next fight")
  return cs.length ? [`Checks: ${cs.map(c => `${c.place ? `${c.place}: ` : ''}${skillGlyph(c.skill)} ${c.skill} ${unitName(s, c.unit)} ${pct(c.chance)} ${c.pass ? 'passed' : 'failed'}${c.prize ? ` (prize ${c.prize} ${c.pass ? 'won' : 'lost'})` : c.hazard ? ` (${HAZARD_WORD[c.hazard]}: ${c.effect ?? ''})` : c.ends ? ' (the quest ended)' : c.hurt ? ` (each merc −${pct(c.hurt)} HP)` : ''}`).join(' · ')}`] : [];
}

export const QUEST_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  board: s => {
    const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
    const wv = worldView(s); // D-0521: the board's world level, the line the GUI's shield chip shows
    const out = [...(wv ? [`🛡 ${wv.line} (the land's threat grows with your Prestige; quests are set to it)`] : []), ...s.quest.board.flatMap((q, i) => questCard(s, q, i, q.id === plan.quest))];
    for (const l of lockedPlaces(s)) out.push(`  ${l.next ? 'NEXT WEEK' : 'LOCKED'} ${l.title}: ${l.line}`); // D-0804: the places the War Room's upgrades open
    out.push(...fetchLines(s)); // D-1103 point 1139: the fetch quests (the Contracts Office's and the Broker's Hall's asks), as on the GUI's board
    const ms = plan.squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean);
    out.push(sel ? `Plan: ${sel.title} · squad ${ms.map((m, i) => `#${s.roster.mercs.indexOf(m) + 1} ${m.name}${placeMark(m, i)}`).join(', ') || '(empty)'} (${ms.length}/${sel.size}${ms.length > 1 ? ', the first holds the front and takes the hits' : ''}${ms.length ? '; #n is the picker\'s number: a<n> adds, x<n> removes, u<n> moves up' : ''}) · gold ×${goldMult(ms).toFixed(2)} (CHA, traits): ${Math.round(questGold(sel) * goldMult(ms))} gold on a win · Power sent ${squadPower(s, plan.squad)} of target ${targetPower(sel)}` : 'Plan: none yet (pick a quest or skip)');
    if (sel && itemSlots(sel) && ms.length) out.push(...packView(s, sel)); // D-0993: the pack, merc by merc, with each item's odds
    const step = nextSquadStep(s);
    if (step) out.push(`Next squad size: ${step.size} ${step.line}`); // the easy squad's step (D-1105: medium and harder cards always take 3)
    if (mediumOpen(s)) out.push(`War Room deals (next week): ${mixText(s, boardMix(s))} (pick on its card: bm<n>)`); // D-1103 point 1244
    if (targetingOpen(s)) out.push(`War Room target (next week): ${s.quest.target.kinds.join(', ') || 'none'}`);
    out.push('Squad picker:', ...s.roster.mercs.map((m, i) => `${mercLine(s, m, i + 1)}${sel && chipText(s, m, sel) ? `\n     on ${sel.title}: ${chipText(s, m, sel)}` : ''}`)); // D-0561 item 9: the matchup chips
    return out;
  },
  run: s => {
    const run = s.quest.run;
    if (!run) return ['(no run)'];
    const line = run.quest.nodes.map((n, i) => `${i === run.at ? '▶' : i < run.at ? '✓' : ' '}${n.kind === 'fight' ? (n.boss ? 'BOSS' : 'F') : n.kind === 'treasure' ? 'TREASURE' : `C:${n.skill}${n.prize ? '*' : ''}`}`).join(' ');
    return [
      ...(run.fightsWon > 0 && !run.quest.nodes.slice(run.at).some(n => n.kind === 'fight') && !run.result ? ['♫ Victory fanfare'] : []),
      tallyLine(run), // D-1002: the rewards gained so far, first and loud, after every step
      `${run.quest.title} · ${run.quest.difficulty} Lv ${run.quest.level} · ${line}`,
      // D-1114: the place, and the room the next node plays in; a Strengthen's or Weaken's damage factor waiting for the next fight
      `Place: ${placeText(run.quest)}${!run.result && roomName(run.quest, run.quest.nodes[run.at]?.room) ? ` · next room: ${roomName(run.quest, run.quest.nodes[run.at]?.room)}` : ''}${run.buff && run.buff !== 1 ? ` · next fight: squad damage ×${run.buff.toFixed(2)}` : ''}`,
      `Mods: ${modChips(run.quest).map(c => `${c.mod}${(run.items && Object.values(run.items).some(i => BATTLE_ITEM[i]?.mod === c.mod)) ? ' (answered)' : ''}`).join(' · ') || 'none'}`,
      `Squad: ${run.squad.map(id => `${unitName(s, id)} ${run.hp[id]} HP${run.injuries[id]?.length ? ` (+${run.injuries[id]!.length} inj)` : ''}`).join(' · ')}`,
      ...(run.items ? [`Packed: ${Object.entries(run.items).map(([u, i]) => `${unitName(s, u)} ${BATTLE_ITEM[i]?.name}${run.spent?.[u] ? ' (used)' : ''}`).join(' · ')}${run.quest.elite ? ` · ${run.quest.elite} ${run.soft ? 'mitigated' : 'in full'}` : ''} · upkeep ${packText(run.upkeep ?? {})}`] : run.quest.elite ? [`Elite: ${run.quest.elite} in full (its T4 item not packed)`] : []),
      ...run.log.slice(-8).map(l => '  ' + l),
      ...nextCheck(s),
    ];
  },
  reward: s => {
    const run = s.quest.run;
    if (!run) return ['(no quest)'];
    const goods = Object.entries(run.banked.goods).map(([g, n]) => `${n} ${g}`).join(', ');
    return [
      `${run.quest.title}: ${run.result?.toUpperCase()} · ${run.paid ?? run.banked.gold} gold paid (${run.banked.gold} banked${run.payout && run.payout.omens !== 1 ? ` × ${run.payout.omens} omens` : ''}${run.payout ? ` × ${run.payout.cha.toFixed(2)} CHA and traits` : ''}) · ${goods || 'no goods'} · ${run.banked.tickets.length} Unknowns${(run.banked.items ?? []).map(x => ` · ${itemLabel(x)}`).join('')}`,
      ...(run.result === 'win' ? ['♫ Victory fanfare'] : []),
      ...(run.favour ?? []).map(l => `Favour: ${l}`), // D-1174: a won faction quest's free favour, as paid
      ...(questRoute(s, run.quest) ? [`Back from ${questRoute(s, run.quest)!.line}`] : atHome(run.quest) ? [HOME_BACK] : []), // D-1146: the walk home, in words (D-1103 point 887: none from a raid at home)
      ...checksLine(s),
      ...(s.report ? skillXpLines(s, `SKILL XP: ${QUEST_XP_RULE}`, run.squad) : []), // D-1020
      ...(run.banked.boxes ?? []).map(b => `  ${boxText(b)}`), // D-1099: each lootbox opened on the way, its stars and contents
      ...run.banked.tickets.map(t => `  Unknown: ${ticketShown(t)}`),
      ...rareDrops(run.banked.tickets).map(x => `  *** ${x.headline.toUpperCase()} *** ${ticketShown(x.ticket)} (Lv ${x.ticket.level})`), // D-0426 item 4: the rare find's moment
      // D-1117 (points 182, 186): the homecoming, one card per merc (part, badges, XP, level-up, line), then the quest's full stats once
      ...homecoming(s, run).map(c => `  ${homeCardText(c)}`),
      `RECAP: ${homecoming(s, run).map(recapText).join(' | ')}`,
      ...run.log.map(l => '  · ' + l),
      ...metLines(s),
    ];
  },
  market: s => {
    const b = s.base.buildings.Market;
    // D-1138 (FT-049): the stall sells goods only, in any amount; its families (one a production building, D-1103 point 1338) open with the Market and its upgrades
    const soon = marketClosing(s), out = [b && marketClosed(s) ? `MARKET CLOSED this week (${winterShut(s) ? 'winter: the Market\'s T4 Winter Stall would keep it open at double prices' : 'condition Market Closed'}): no goods to buy.` : b ? `Market stall: goods in any amount at ${P.quest.goodsMarkup.join('/')}x value by tier · w<n> buys one · buy <good> <n> buys any amount${soon ? ` · WARNING: the Market closes ${soon === 1 ? 'next week' : `in ${soon} weeks`} (rumour): stock up now` : ''}` : 'No Market built.'];
    if (isHalt(s)) out.push(`Winter: food costs x${P.calendar.winterFoodMult} this week (no food is gathered).`);
    // D-1103 point 978 (the GUI's Running short): the goods this week uses that run out within P.food.lowWeeks, first, with a week's use
    const short = stockView(s).goods.filter(g => g.low && g.net < -1e-9);
    if (short.length) out.push(`RUNNING SHORT (out within ${P.food.lowWeeks} weeks): ${short.map(g => { const wk = Math.max(1, Math.ceil(-g.net)), onSale = onStall(s, g.good); const cover = Math.max(0, Math.ceil(g.used - g.stock - 1e-9)), n = cover || wk; // D-1103 point 1065: OUT / SHORTAGE apart; buy to cover the shortage
      return `${g.good} have ${Math.round(g.stock * 10) / 10}, use ${Math.round(-g.net * 10) / 10}/wk, ${g.stock <= 1e-9 ? 'OUT' : g.notEnough ? 'SHORTAGE' : `${g.weeks} wk left`}${b && onSale ? ` (buy ${g.good} ${n} = ${cover ? 'covers this week' : 'a week'}, ${Math.round(n * stallUnit(s, g.good))}g)` : b && !marketClosed(s) ? ` (not sold: ${buyWhy(s, g.good, 1)})` : ''}`; }).join(' · ')}`);
    if (b) {
      const open = stallGoods(s);
      for (const f of stallFamilies(s)) {
        if (!f.goods.length) continue; // D-1103 point 1338: a family a production building; one whose goods none is listed yet is left out
        if (!f.open) { out.push(`  LOCKED ${f.family} T${f.tier}: ${[...f.goods, ...f.later].join(', ')} · opens with ${f.label}, then each good the week after your buildings first make it`); continue; }
        if (f.goods.length) out.push(`  ${f.family} T${f.tier}: ${f.goods.map(g => `w${open.indexOf(g) + 1} ${g} ${Math.round(stallUnit(s, g) * 100) / 100}g (have ${Math.round((s.stock[g] ?? 0) * 10) / 10})`).join(' · ')}`);
      }
    }
    // D-0292, D-1179: a held relic's sale takes it off its unit; its projected effect is shown before the sale, as the GUI's confirm does
    const held = projectDims(s, 0).held;
    for (const r of s.roster.relics.filter(x => x.holder)) {
      const p = takeOffPreview(s, r.id), dims = p.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ');
      out.push(`  Selling ${r.name} takes it off ${holderOf(s, r)?.name ?? '?'}: Prestige held next week ${held} → ${p.held}${dims ? ` · next week dims: ${dims}` : ''}`);
    }
    // X2 (D-0473 item 6), as the GUI's Market box: the Unknowns that wait (rvall / rv opens the pull) and the met Strangers, who wait on Unknowns
    const tickets = s.roster.tickets.length, met = s.roster.met.length;
    if (tickets || met) out.push([tickets ? `${tickets} Unknown${tickets === 1 ? '' : 's'} waiting (bought here, brought home, from the Inn)` : '', met ? `${met} Stranger${met === 1 ? '' : 's'} met, waiting on Unknowns (back, then unknowns): hire, keep in a pen, or let go` : ''].filter(Boolean).join(' · '));
    // X2 review (E-0127): each waiting Unknown with its place number, the pull cards' "Ticket #n"
    out.push(...s.roster.tickets.map((t, i) => `    #${i + 1} ${ticketShown(t)} · Lv ${t.level}`));
    return out;
  },
};
