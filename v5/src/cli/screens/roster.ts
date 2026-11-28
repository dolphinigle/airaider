// Text views of the roster module's screens: roster, merc card, unknowns (roster agent's file).

import type { GameState, Merc, RelicSlotRef } from '../../engine/types';
import { ALL_SKILLS, ATTRS, isBattleSkill, type SkillName } from '../../engine/data';
import { originText } from '../../engine/index';
import {
  P, greetingOf, mercCardLine, abilityLevel, attrTenths, attrText, signedTenths, tenths, captiveStatus, captivesHeld, findCaptive, effLevel, levelWhy, forgeLines, forgeOpen, freePens, controlView, defianceOf, joinBlock, manpowerWarn, materialSummary, pensFull, pensLines,
  relicSummary, sellables, skillAttr, starCap, starText, skillBar, trainedLevel, unitSummary, wage, xpBar, skillXpNeed, captivePrice, marketSale, captiveWants, brokerLines, leanResultsText, leansText, ticketValue, unitStar, STRENGTHS, STRENGTH_GLYPH, strengthText,
  quartersText, roomEffectText, fighterView, abilityLine, hungerStatus, moraleArrowText, moraleSources, type MoraleRow, rareTicket, relicIn, slotOpen, slotScore, slotWants, unfitText, whoText, starUpLines, metWeeksLeft,
  healFeeText, injuryFee, injuryLabel, injuryTenths, worstInjury, forgeStep, ticketFrom, relicSlotState, starRarity, xpBoostText,
} from '../../engine/index';
import { gateText, mercLine, r1, type Render } from './common';
import { lessonBlock } from './base';
import { memoryLines } from './chronicle';
import { relationLines } from './relations';

/** The Broker's Hall's requests as the pens see them (what each captive is wanted for). */
const brokerWants = (s: GameState): string[] => {
  const ws = (s.roster.pens ?? []).flatMap(c => captiveWants(s, c).map(w => `  ${c.name}: ${w}`));
  return ws.length ? ['', "Broker's Hall requests (sell on the requests screen: show contracts):", ...ws] : [];
};

/** D-0605: how long a met Stranger still waits. */
const metLeaveText = (s: GameState, m: Merc): string => { const n = metWeeksLeft(s, m); return n <= 0 ? '(leaves this week)' : `(leaves in ${n} wk)`; };

/** Met Strangers, and why one can't be hired or kept now (E-0039 playtest: the hire choice just vanished when the rooms were full). */
export function metLines(s: GameState): string[] {
  const ro = s.roster;
  if (!ro.met.length) return [];
  // D-0466, D-0467: the ticket's leans as given, each with its roll (the reveal output); who they are, as the GUI's met card draws it (X2 review)
  const out = ['Met, waiting:', ...ro.met.map((m, i) => `  ${i + 1}. ${m.name} ${starText(unitStar(m))} ${metLeaveText(s, m)}: ${unitSummary(m)}${greetingOf(s, m) ? `\n     “${greetingOf(s, m)}”` : ''}\n     Who they are: ${whoText(m)}\n     Leans: ${leanResultsText(m.leans)}\n     ${m.backstory}${m.persona ? `\n     ${m.persona}` : ''}`)];
  if (ro.met.some(m => !m.captive) && joinBlock(s, 'merc')) out.push(`  ${joinBlock(s, 'merc')}`); // a full Dormitory (D-0813)
  else if (ro.met.some(m => !m.captive) && manpowerWarn(s, 'merc')) out.push(`  ${manpowerWarn(s, 'merc')}`); // D-0840: before the hire, what going over costs
  if (ro.met.some(m => m.captive) && freePens(s) <= 0) out.push(`  ${pensFull(s)}`); // D-0428: a captive Stranger is kept into a pen
  return out;
}

const skillRow = (m: Merc, k: SkillName): string => {
  const v = m.skills[k]!, t = trainedLevel(m, k);
  const sb = skillBar(m, k);
  const capped = t < v.level ? ` (${m.obedience && m.obedience.level <= t ? 'Obedience' : m.thrall ? 'Terror' : 'Morale'} cap ${t})` : '';
  // D-0325, D-0332, D-0334: every skill shows its attribute beside its name ("Animal Handling (CHA)", the GUI's coloured CHA) and the
  // level it works at ("works at 6 with CON 12", INT's 1% on a non-battle skill); a battle skill's is the level its ability fights at (floored at 1)
  const eff = isBattleSkill(k) && k === m.battle[0]?.skill ? abilityLevel(m, k) : effLevel(m, k), at = r1(eff) !== r1(t) ? ` (works at ${r1(eff)} with ${levelWhy(m, k)})` : '';
  return `${k} (${skillAttr(k)})${isBattleSkill(k) && k !== m.battle[0]?.skill ? ' (combat skill, does not fight)' : ''} ${starText(v.star)} L${v.level}${capped} /cap ${starCap(v.star)}${at} xp ${r1(v.xp)}/${sb.need ?? '-'}${sb.frozen ? ' STOPPED' : sb.full ? ' HELD' : ''}${xpBoostText(m, k) ? ` ${xpBoostText(m, k).split(' ')[1]}` : ''}`; // D-1158: " x2" while the skill sits 2+ levels under its level cap
};

/** D-0541: the GUI's Morale list (RimWorld's mood tab) as text: one row a source after this week, the total, the next level's need. */
function moraleLines(s: GameState, m: Merc): string[] {
  const ms = moraleSources(s, m), sg = (v: number): string => (Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : '-'}${r1(Math.abs(v))}`);
  const tips = (r: MoraleRow): string => r.tip.join(', ');
  return [
    `  ${ms.stat} after this week, where it comes from:`,
    ...ms.rows.map(r => `    ${r.icon} ${r.label} ${sg(r.value)}${tips(r) ? ` (${tips(r)})` : ''}`),
    ...(ms.over ? [`    👥 ${ms.over} (-${ms.lost} Lv)`] : []), // D-0840
    ...(m.thrall ? [`    Defiance ${r1(defianceOf(m))} (by its earned Lv ${m.level}; the thralls' Defiance against the Torture Chamber's Control: ${controlView(s).text})`] : []), // D-1063
    `    Total ${moraleArrowText(ms.now, ms.total)} · supports Lv ${ms.support}${ms.level >= P.roster.maxLevel ? ' (top level)' : ms.need == null ? ` · Lv ${ms.level + 1} out of reach while over the limit` : ` · Lv ${ms.level + 1} needs ${r1(ms.need)}${ms.short > 0 ? ` (${r1(ms.short)} short)` : ' ✓'}`}`,
  ];
}

/** D-0556 item 13: the fighter: class (its skill row) and rule, the ability (R102) with its rule in plain words, mods, style and weapon, the hit. */
function fighterLines(s: GameState, m: Merc): string[] {
  const f = fighterView(s, m), b = m.battle[0];
  return [
    b ? `  Class: ${skillRow(m, b.skill)} · ${f.classRule}` : `  Class: ${f.cls}, IMPROVISED (no combat skill): ${f.improvised} · ${f.classRule} · ${skillRow(m, f.skill as SkillName)}`,
    `  Ability: ${f.moveName}${f.moveName !== f.generic ? ` (${f.generic})` : ''}: ${f.moveRule}`,
    `    ${abilityLine(f.ab)}`, // D-1149: its hit, its single-target damage a second, its type, its mods in words
    ...(b ? [`  Style: ${f.style}${f.weapon ? ` (${f.weapon})` : ''}`] : []),
  ];
}

/** The merc card (ui-ai.md screen table): everything on the card as text. */
function mercCard(s: GameState, m: Merc): string[] {
  const held = Object.keys(m.skills) as SkillName[], work = held.filter(k => !isBattleSkill(k) || k !== m.battle[0]?.skill); // D-0332; D-0585: a second combat skill lists with the work skills
  return [
    mercLine(s, m),
    `  ${m.thrall ? 'Thrall' : 'Merc'} ${starText(unitStar(m))} (its best skill star, display only) · Lv ${m.level} (its top skill) · top skill XP ${r1(xpBar(m).xp)}/${xpBar(m).need ?? '-'}${xpBoostText(m) ? ` (${xpBoostText(m)}: Job and quest XP)` : ''} · ${gateText(s, m)} · wage ${wage(m)} · joined week ${m.joined}${m.obedience ? ` · Obedience ${m.obedience.level} (caps its skills)` : ''}${m.thrall ? ` · sells ${marketSale(m)}g (worth ${captivePrice(m)}g)` : ''}`,
    ...(xpBar(m).why ? [`  XP bar (one level held): ${xpBar(m).why}`] : []),
    ...moraleLines(s, m),
    ...hungerStatus(m).map(h => `  ${h.text}`),
    `  ${m.backstory}`,
    `  Origin: ${originText(s, m)} (flavour)`,
    ...(m.persona ? [`  ${m.persona}`] : []),
    ...(mercCardLine(s, m) ? [`  “${mercCardLine(s, m)}”`] : []),
    `  Attributes: ${ATTRS.map(a => `${a} ${attrText(m, a)}${attrTenths(m, a, false) !== m.attrs[a] ? `, rolled ${tenths(m.attrs[a])}` : ''}`).join(' · ')}`, // D-0457: one decimal, the relic's part apart
    ...fighterLines(s, m),
    `  Work skills: ${work.map(k => skillRow(m, k)).join(' · ')}`,
    ...starUpLines(s, m), // D-0308, D-0468, D-0474: every skill's next ½★ and its cost (the listed su<k> choices buy it)
    `  Traits: ${m.traits.map(t => `${t.name} (${t.kind}${t.skin ? `, shown as ${t.skin}` : ''})`).join(', ')}`,
    `  Injuries: ${m.injuries.map(i => `${injuryLabel(i)} ${i.attr} ${signedTenths(injuryTenths(i))} (${injuryFee(i.star)} gold)`).join(', ') || 'none'} (${m.injuries.length}/${P.roster.maxInjuries}; a down past them stacks on one)${m.injuries.length ? ` · a bed heals the worst first: ${injuryLabel(worstInjury(m)!)}, ${healFeeText(s, m)}` : ''}`,
    ...slotLines(s, m),
    ...relationLines(s, m.id), // D-1123: the card's Relations row
    ...memoryLines(s, m.id), // D-1121: the card's Memories
  ];
}

/** D-0428: a captive's card (opened from the pens): its summary (abilities, attributes), status, Bio and Persona, every skill at its BASE level, traits. */
function captiveCard(s: GameState, c: Merc): string[] {
  const row = (k: SkillName): string => { const v = c.skills[k]!; return `${k} (${skillAttr(k)}) ${starText(v.star)} L${v.level} /cap ${starCap(v.star)} xp ${r1(v.xp)}/${Number.isFinite(skillXpNeed(v.level)) ? skillXpNeed(v.level) : '-'}`; };
  return [
    `${c.name} ${starText(unitStar(c))}: ${unitSummary(c)}`,
    `  ${captiveStatus(s, c)}`,
    `  ${c.backstory}`,
    ...(c.persona ? [`  ${c.persona}`] : []),
    `  Obedience L${c.obedience?.level ?? 1} xp ${r1(c.obedience?.xp ?? 0)}/${skillXpNeed(c.obedience?.level ?? 1)} (caps every other skill; trained at the Training Pit by a Trainer on Intimidation)`,
    `  Skills (BASE levels): ${ALL_SKILLS.filter(k => c.skills[k]).map(row).join(' · ')}`,
    ...captiveWants(s, c).map(w => `  Broker's Hall: ${w}`),
    `  Traits: ${c.traits.map(t => `${t.name} (${t.kind}${t.skin ? `, shown as ${t.skin}` : ''})`).join(', ')}`,
    ...relationLines(s, c.id), // D-1123: a captive's family
  ];
}

/** D-0427, D-1022: the unit card's one relic slot, its room's (a thrall's cell's): the Type it takes, the wants, the relic in it and what it gives, what does not fit. */
function slotLines(s: GameState, m: Merc): string[] {
  const h = s.base.buildings[m.thrall ? 'Prison' : 'Dormitory'], i = h?.rooms.findIndex(r => r.occupant === m.id) ?? -1;
  const where = m.thrall ? 'Cell' : 'Room', out: string[] = [];
  const room: RelicSlotRef | null = i >= 0 ? { kind: m.thrall ? 'cell' : 'room', index: i } : null;
  const rr = room && relicIn(s, room);
  out.push(`  ${where} relic slot (${room ? `${where.toLowerCase()} ${i + 1}` : `no ${where.toLowerCase()}`}${room && !slotOpen(s, room) ? `, not open yet: ${relicSlotState(s, m.thrall ? 'cell' : 'room').state}` : ''}; raises ${m.thrall ? 'Terror' : 'Morale'}, and its Skill and Attribute qualities work on ${m.name}): takes ${m.roomAsk.join(' or ') || 'nothing'}; wants ${m.wants.map(w => `${w.group} ${w.value}`).join(', ') || '-'}: ${rr ? `${rr.name} ${starText(rr.star)} ${rr.type}, score ${r1(slotScore(rr, slotWants(s, room!)))} (${roomEffectText(rr, m)})` : 'empty'}`);
  if (room && slotOpen(s, room) && !rr && unfitText(s, room)) out.push(`    ${unfitText(s, room)}`);
  if (quartersText(s, m)) out.push(`  Quarters, its own room goods: ${quartersText(s, m)}`); // D-1136 (D-1103 points 538-540)
  return out;
}

export const ROSTER_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  roster: s => [
    ...s.roster.mercs.map((m, i) => mercLine(s, m, i + 1)),
    ...(s.roster.thralls.length ? ["Thralls:", `  ${controlView(s).text}`, ...s.roster.thralls.map((m, i) => mercLine(s, m, i + 1))] : []), // D-1063
    ...(captivesHeld(s) ? [captivesHeld(s)] : []), // D-0438: the captives held, as the GUI's Roster
    ...(s.roster.fallen.length ? [`Gone: ${s.roster.fallen.map(f => `${f.name} (${f.cause === 'hunger' ? 'left: Food short' : f.cause === 'thirst' ? 'left: Drink short' : f.cause}, week ${f.week})`).join(', ')}`] : []),
  ],
  merc: s => {
    const m = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === s.screen.id), c = m ? undefined : findCaptive(s, s.screen.id ?? '');
    return m ? mercCard(s, m) : c ? captiveCard(s, c) : ['(gone)']; // D-0428: a captive's card opens from the pens
  },
  unknowns: s => {
    const ro = s.roster, out: string[] = [];
    // D-0466, D-0467: each Unknown's leans as data beside its flavor line; a unit ticket's star is computed from them, a Material's is inherent
    out.push(`Unknowns (${ro.tickets.length}):`, ...ro.tickets.map((t, i) => `  ${i + 1}. ${t.text} (${starRarity(t.star)}) · Lv ${t.level} · from ${ticketFrom(t)}${rareTicket(t) ? ' · RARE FIND' : ''} · ${ticketValue(t)}g\n     leans: ${leansText(t.leans)}${t.kind === 'material' ? ` · base star ${starText(t.star)} (the reveal can climb it)` : ''}`)); // D-0426 item 4
    if (ro.tickets.length) out.push(`  (how sure a lean is: ${STRENGTHS.map(k => `${STRENGTH_GLYPH[k]} ${strengthText(k)}`).join(' · ')}; a starred lean that applies is a floor: its star rolls from it up)`); // X2: the GUI's Icon key, in words
    const step = ro.tickets.some(t => t.kind === 'material') ? forgeStep(s) : null; // D-0798 item 4: the Material's next step
    if (step) out.push(`  ${step.go === 'unknowns' ? 'A Material Unknown waits: identify it (its rv choice below), then forge it at the Smithy (from the base: forge).' : `${step.text} (${step.cli})`}`);
    out.push(...metLines(s));
    if (ro.materials.length) out.push(`Materials (${forgeOpen(s) ? 'forge them into relics at the Forge (base: forge)' : 'forge them into relics once the Forge is built (research it on the Prestige tab)'}, or sell at the Market):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)} (${materialSummary(g)})`));
    if (ro.relics.length) out.push('Relics:', ...ro.relics.map(x => `  ${x.name} ${starText(x.star)} (${relicSummary(x)})${x.slot ? ' · placed' : ''}`));
    const sell = sellables(s);
    if (sell.length) out.push(`Sells for: ${sell.map(x => `${x.name} ${x.price}g`).join(' · ')}`);
    return out;
  },
  forge: forgeLines, // D-0427 (forge.md): the engine words the forge screen; the GUI's Forge screen prints the same lines
  pens: s => [...pensLines(s), ...(s.base.buildings['Training Pit'] ? ['', ...lessonBlock(s, 'Training Pit')] : []), ...brokerWants(s)],   // D-0428: the engine words the pens screen; D-1096 point 40: the Pit's lessons; the Broker's Hall's wants
};

