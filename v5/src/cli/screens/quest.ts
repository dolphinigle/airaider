// Text views of the quest module's screens: board, run, reward, market (quest agent's file).

import type { Drop, GameState, Merc, Quest, QuestNode } from '../../engine/types';
import { typeLabel } from '../../engine/data';
import { P, checkPreview, skillGlyph, goldMult, nextSquadStep, payOf, payShare, payShort, payText, scalePay, type PayPart, rareDrops, starText, targetingOpen, ticketShown, traderAtWork, wareOffer, marketTicketText, placeTier, merchantStall, isHalt, projectDims, placeBonus, slotName, unplacePreview, rewardComment, levelNote, traitWants, worldView, lockedPlaces, weeksLeft, eliteLine, itemLabel, itemOptions, itemSlots, arsenalOpen, estimateQuest, shownSquad, packOf, packText, starRarity, BATTLE_ITEM, modChips, modStar, modText, rarityWord, QUEST_XP_RULE } from '../../engine/index';
import { mercLine, skillXpLines, unitName, type Render } from './common';
import { metLines } from './roster';
import { chipText } from './fight';

/** D-0583: a merc's place passive on its squad slot (Melee ` +10%` at the front and ` −10%` behind, Ranged the opposite, the rest nothing). */
const placeMark = (m: Merc, front: boolean): string => { const b = placeBonus(m, front); return b ? ` ${b > 0 ? '+' : '−'}${Math.round(Math.abs(b) * 100)}%` : ''; };

const dropText = (d: Drop): string => (d.kind === 'goods' ? `${d.qty} ${d.good}` : ticketShown(d.ticket)); // D-0466: its leans as data
const pct = (x: number): string => `${Math.round(x * 100)}%`;
/** D-1000: a mod's star as the text UI writes it: "★3 Rare" (the GUI colours the chip's stars by the same rarity, D-0996). */
const starWord = (star: number): string => `★${star} ${starRarity(star)}`;

/** A node: a fight's share of the card's reward when won, a check's gain or stake as its share (quest/pay.ts). */
function nodeText(s: GameState, q: Quest, n: QuestNode): string {
  const share = (amount: number): string => `${Math.round(payShare(payOf(s, q), amount) * 100)}%`;
  if (n.kind === 'fight') return `${n.boss ? 'BOSS' : 'Fight'} (${n.foes} foes, ${share(n.gold)} of the reward)`;
  const fail = n.fail.kind === 'fail' ? 'FAILS QUEST' : `−${share(n.fail.amount)}`;
  return `${n.skill} check (pass +${share(n.pass.amount)} / fail ${fail} of the reward)`;
}

/** A reward in words with what its goods are for (the engine's payText). */
export const rewardWords = (p: PayPart): string => payText(p);

/** D-0804, D-0828: a standing nightmare's clock in words: the weeks it has left and what replaces it (one try). */
export function standsText(s: GameState, q: Quest): string {
  const n = weeksLeft(s, q) ?? 0;
  return `${n <= 1 ? 'this is its last week' : `${n} weeks left`} (up to ${P.quest.nightmareWeeks}); one try: a new one the week after a squad is sent, won or lost`;
}

function questCard(s: GameState, q: Quest, i: number, picked: boolean): string[] {
  // D-1000: Weak a flat x2; the Resist and every starred mod with its star and rarity word (the GUI's chip colour)
  const rs = q.resist ? modStar(q, 'Resist') : 0;
  const type = q.weak || q.resist ? ` · ${q.weak ? `weak ${typeLabel(q.weak)} (x${P.fight.typeWeak})` : ''}${q.weak && q.resist ? ', ' : ''}${q.resist ? `resists ${typeLabel(q.resist)} ${starWord(rs)} (${modText('Resist', rs)})` : ''}` : ' · no weak/resist';
  const out = [
    `${picked ? '▶' : ' '}Q${i + 1} ${q.difficulty.toUpperCase()} · ${q.title} · Lv ${q.level} · squad ${q.size} · ${q.family}${type}${q.targeted ? ' · TARGETED' : ''}`,
    ...(q.stands != null ? [`     STAYS on the board: ${standsText(s, q)}`] : []), // D-0804
    `     ${q.hook} Foes: ${q.foeNames.join(', ')}; boss ${q.bossName}.`,
    `     mods: ${modChips(q).map(c => `${c.mod}${c.star ? ` ${starWord(c.star)}` : ''} (${c.text})`).join(' · ') || 'none'} · budget ${q.budget}`,
    `     REWARD on a win: ${rewardWords(payOf(s, q))}; each fight won banks its share; the squad's CHA scales it all`,
    ...(traitWants(q).length ? [`     wants: ${traitWants(q).map(w => `${w.trait} ${w.wants}`).join(' · ')}`] : []), // D-0556 item 7
    `     line: ${q.nodes.map((n, k) => `${k + 1}.${nodeText(s, q, n)}${n.drop ? ` [${dropText(n.drop)}]` : ''}`).join(' → ')}`,
    ...(eliteLine(q) ? [`     ELITE ${eliteLine(q)!.mod}: ${eliteLine(q)!.text}; ${eliteLine(q)!.softener} (${eliteLine(q)!.who}) softens it for the whole squad`] : []), // D-0982
    ...(q.itemDrop ? [`     on a win: a consumable, ${itemLabel(q.itemDrop)}`] : []), // D-0996
    `     items: ${itemSlots(q) ? `one battle item a merc${arsenalOpen(s) ? '' : ' (build the Arsenal to unlock them)'}${q.difficulty === 'easy' ? '; easy: rarely worth it' : ''}` : 'none'}`, // D-0991, D-1001
  ];
  if (picked) {
    const pv = checkPreview(s, q, s.quest.plan.squad);
    if (pv.length && s.quest.plan.squad.length) out.push(`     checks: ${pv.map(c => `${c.skill}: ${c.name} at ${c.level} → ${pct(c.chance)}${c.failsQuest ? ' (fail ends it)' : ''}`).join(' · ')}`);
  }
  return out;
}

/**
 * D-0993 (the artifact section 3): each squad merc's battle item and its options, with the odds each would read (the ring counts the
 * pack) and why one cannot be picked (greyed in the GUI). Pick with it<n>k<k>, clear with it<n>x.
 */
function packView(s: GameState, q: Quest): string[] {
  const plan = s.quest.plan, squad = plan.squad.length === q.size ? plan.squad : shownSquad(s, q), items = packOf(s, q) ?? {};
  const out = [`Pack (one battle item a merc; its goods come out of this week's stock): ${Object.keys(items).length ? `odds packed ${pct(estimateQuest(s, q, squad, undefined, items).win)}, nothing packed ${pct(estimateQuest(s, q, squad).win)}` : `nothing packed: ${pct(estimateQuest(s, q, squad).win)}`}`];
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

/** D-1002: the run's rewards gained so far, one loud line (the card's reward banked so far, before the squad's CHA: its gold and goods;
 *  then the drops: goods, each Unknown with its star, each consumable with its rarity). */
export function tallyLine(s: GameState, run: NonNullable<GameState['quest']['run']>): string {
  const b = run.banked, card = payOf(s, run.quest), got = card.of > 0 ? scalePay(card, payShare(card, b.gold)) : { gold: b.gold, goods: {}, materials: {} };
  const parts = [`${got.gold} gold`, ...payShort(got).split(', ').slice(1), ...Object.entries(b.goods).map(([g, n]) => `${n} ${g}`), ...b.tickets.map(t => `Unknown ${ticketShown(t)}`), ...(b.items ?? []).map(x => `${itemLabel(x)} (${rarityWord(x)})`)];
  return `== GAINED SO FAR: ${parts.join(' + ')} ==`;
}

/** The run's next node when it is a check: who takes it and the odds (E-0039 playtest r3: the run showed fight odds only). */
function nextCheck(s: GameState): string[] {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  if (!run || run.result || n?.kind !== 'check') return [];
  const before = run.quest.nodes.slice(0, run.at).filter(x => x.kind === 'check').length;
  const c = checkPreview(s, run.quest, run.squad.filter(id => !run.deaths.includes(id)))[before];
  return c ? [`Next check (node ${run.at + 1}): ${c.skill} by ${c.name} (${c.skill} ${c.level}) ${pct(c.chance)} ${nodeText(s, run.quest, n).replace(/^.*?\(/, '(')}`] : [];
}

/** The Reward screen's checks summary (the designer, NOW.md: "the reward for quest should have summary of failed/success checks too"). */
function checksLine(s: GameState): string[] {
  const cs = s.quest.run?.checks ?? [];
  return cs.length ? [`Checks: ${cs.map(c => `${skillGlyph(c.skill)} ${c.skill} ${unitName(s, c.unit)} ${pct(c.chance)} ${c.pass ? 'passed' : 'failed'}`).join(' · ')}`] : [];
}

export const QUEST_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  board: s => {
    const plan = s.quest.plan, sel = s.quest.board.find(q => q.id === plan.quest);
    const wv = worldView(s); // D-0521: the board's world level, the line the GUI's shield chip shows
    const out = [...(wv ? [`🛡 ${wv.line} (the land's threat grows with your Prestige; quests are set to it)`] : []), ...s.quest.board.flatMap((q, i) => questCard(s, q, i, q.id === plan.quest))];
    for (const l of lockedPlaces(s)) out.push(`  ${l.next ? 'NEXT WEEK' : 'LOCKED'} ${l.title}: ${l.line}`); // D-0804: the places the War Room's upgrades open
    const ms = plan.squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean);
    out.push(sel ? `Plan: ${sel.title} · squad ${ms.map((m, i) => `${m.name}${placeMark(m, i === 0)}`).join(', ') || '(empty)'} (${ms.length}/${sel.size}${ms.length > 1 ? ', the first holds the front and takes the hits' : ''}) · reward ×${goldMult(ms).toFixed(2)} (CHA, traits): ${rewardWords(scalePay(payOf(s, sel), goldMult(ms)))}` : 'Plan: none yet (pick a quest or skip)');
    if (sel && itemSlots(sel) && ms.length) out.push(...packView(s, sel)); // D-0993: the pack, merc by merc, with each item's odds
    const step = nextSquadStep(s);
    if (step) out.push(`Next squad size: ${step.size} ${step.line}`); // D-0940: squad 3 by the War Room's upgrade
    if (targetingOpen(s)) out.push(`War Room target (next week): ${s.quest.target.kinds.join(', ') || 'none'}${s.quest.target.good ? ` · wanted ${s.quest.target.good}` : ''}`);
    out.push('Squad picker:', ...s.roster.mercs.map((m, i) => `${mercLine(s, m, i + 1)}${sel && chipText(s, m, sel) ? `\n     on ${sel.title}: ${chipText(s, m, sel)}` : ''}`)); // D-0561 item 9: the matchup chips
    return out;
  },
  run: s => {
    const run = s.quest.run;
    if (!run) return ['(no run)'];
    const line = run.quest.nodes.map((n, i) => `${i === run.at ? '▶' : i < run.at ? '✓' : ' '}${n.kind === 'fight' ? (n.boss ? 'BOSS' : 'F') : `C:${n.skill}`}${n.drop ? '*' : ''}`).join(' ');
    return [
      tallyLine(s, run), // D-1002: the rewards gained so far, first and loud, after every step
      `${run.quest.title} · ${run.quest.difficulty} Lv ${run.quest.level} · ${line}`,
      `Mods: ${modChips(run.quest).map(c => `${c.mod}${c.star ? ` ${starWord(c.star)}` : ''}`).join(' · ') || 'none'}`,
      `Squad: ${run.squad.map(id => `${unitName(s, id)} ${run.deaths.includes(id) ? 'DEAD' : `${run.hp[id]} HP`}${run.injuries[id]?.length ? ` (+${run.injuries[id]!.length} inj)` : ''}`).join(' · ')}`,
      ...(run.items ? [`Packed: ${Object.entries(run.items).map(([u, i]) => `${unitName(s, u)} ${BATTLE_ITEM[i]?.name}${run.spent?.[u] ? ' (used)' : ''}`).join(' · ')}${run.quest.elite ? ` · ${run.quest.elite} ${run.soft ? 'softened' : 'in full'}` : ''} · upkeep ${packText(run.upkeep ?? {})}`] : run.quest.elite ? [`Elite: ${run.quest.elite} in full (no softener packed)`] : []),
      ...run.log.slice(-8).map(l => '  ' + l),
      ...nextCheck(s),
    ];
  },
  reward: s => {
    const run = s.quest.run;
    if (!run) return ['(no quest)'];
    const goods = Object.entries(run.banked.goods).map(([g, n]) => `${n} ${g}`).join(', '), po = run.payout, card = payOf(s, run.quest);
    const how = po ? ` (the card's reward, ${payText(card)}${Math.abs(po.share - 1) > 1e-6 ? `, × ${pct(po.share)} banked` : ''}, × ${po.cha.toFixed(2)} the squad's CHA and traits)` : '';
    return [
      `${run.quest.title}: ${run.result?.toUpperCase()} · paid ${po ? rewardWords(po) : `${run.paid ?? run.banked.gold} gold`}${how}`,
      `  found on the road: ${goods || 'no goods'} · ${run.banked.tickets.length} Unknowns${(run.banked.items ?? []).map(x => ` · ${itemLabel(x)}`).join('')}`,
      ...checksLine(s),
      ...(s.report ? skillXpLines(s, `SKILL XP: ${QUEST_XP_RULE}`, run.squad.filter(id => !run.deaths.includes(id))) : []), // D-1020
      ...run.banked.tickets.map(t => `  Unknown: ${ticketShown(t)}`),
      ...rareDrops(run.banked.tickets).map(x => `  *** ${x.headline.toUpperCase()} *** ${ticketShown(x.ticket)} (Lv ${x.ticket.level})`), // D-0426 item 4: the rare find's moment
      ...run.squad.map(id => `  ${unitName(s, id)}${run.deaths.includes(id) ? ' DIED' : ''}${run.injuries[id]?.length ? ` · injured: ${run.injuries[id]!.join(', ')}` : ''}${(() => { const m = s.roster.mercs.find(x => x.id === id), n = m && !run.deaths.includes(id) ? levelNote(s, m) : null; return n?.state ? ` · ${n.state === 'ready' ? 'LEVEL UP READY' : n.line.toUpperCase()}` : ''; })()}${rewardComment(s, run, id) ? ` · “${rewardComment(s, run, id)}”` : ''}`),
      ...run.log.map(l => '  · ' + l),
      ...metLines(s),
    ];
  },
  market: s => {
    const m = s.quest.market, b = s.base.buildings.Market;
    const trader = traderAtWork(s), closed = !!b && b.tier < placeTier('Market'), away = !trader && !closed && (b?.jobs[0]?.workers.length ?? 0) > 0;
    // D-0329, D-0795: without a Trader the small stock of goods sells; the Trader opens the full goods stall; an Unknown that shows sells to anyone
    const out = [merchantStall(s) ? `Travelling Merchant's stall (event: every ware sells with no Trader${b ? '' : ', no Market built'}); goods ${P.quest.goodsMarkup.join('/')}× value by tier, Unknowns ${P.quest.marketMarkup}×, premium ${P.quest.premiumMarkup}×` : b ? `Market stall (${trader ? 'Trader at work: the full stall' : `${away ? 'the Trader is away on the quest' : closed ? `no Trader place until Tier ${placeTier('Market')}` : 'no Trader'}: the small stock of goods`}); goods ${P.quest.goodsMarkup.join('/')}× value by tier, Unknowns ${P.quest.marketMarkup}×, premium ${P.quest.premiumMarkup}×` : 'No Market built: selling only.'];
    if (b || merchantStall(s)) out.push(marketTicketText(s));
    if (isHalt(s)) out.push(`Winter: food costs ×${P.calendar.winterFoodMult} this week (no food is gathered).`);
    out.push(...m.map((w, i) => {
      const o = wareOffer(s, w), more = !trader && w.small ? ` (${w.qty} with the Trader, ${w.price} gold)` : '';
      return `  ${i + 1}. ${w.premium ? 'PREMIUM ' : ''}${w.ticket ? `${ticketShown(w.ticket)} · Lv ${w.ticket.level}` : `${o.qty} ${w.good}`} · ${o.price} gold${more}${o.why ? ` · ${o.why.toUpperCase()}` : ''}`;
    }));
    // D-0292: a placed relic's sale takes it out of its slot; its projected effect is shown before the sale, as the GUI's confirm does
    const held = projectDims(s, 0).held;
    for (const r of s.roster.relics.filter(x => x.slot)) {
      const p = unplacePreview(s, r.id), dims = p.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ');
      out.push(`  Selling ${r.name} takes it out of ${slotName(s, r.slot!)}: Prestige held next week ${held} → ${p.held}${dims ? ` · next week dims: ${dims}` : ''}`);
    }
    // X2 (D-0473 item 6), as the GUI's Market box: the Unknowns that wait (rvall / rv opens the pull) and the met Strangers, who wait on Unknowns
    const tickets = s.roster.tickets.length, met = s.roster.met.length;
    if (tickets || met) out.push([tickets ? `${tickets} Unknown${tickets === 1 ? '' : 's'} waiting (bought here, brought home, from the Inn)` : '', met ? `${met} Stranger${met === 1 ? '' : 's'} met, waiting on Unknowns (back, then unknowns): hire, keep in a pen, or let go` : ''].filter(Boolean).join(' · '));
    // X2 review (E-0127): each waiting Unknown with its place number, the pull cards' "Ticket #n"
    out.push(...s.roster.tickets.map((t, i) => `    #${i + 1} ${ticketShown(t)} · Lv ${t.level}`));
    return out;
  },
};
