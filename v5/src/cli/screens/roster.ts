// Text views of the roster module's screens: roster, merc card, unknowns (roster agent's file).

import { displayedEpithet, earnedEpithets } from '../../engine/names/epithets';
import type { GameState, Merc } from '../../engine/types';
import { ALL_SKILLS, ATTRS, bodyShown, isBattleSkill, traitKindLabel, type SkillName } from '../../engine/data';
import { TEMPERAMENTS, levelWords, archetypeName, archetypeShown, dispositionOf, mainSkill, originText, voiceExamples } from '../../engine/index';
import {
  P, greetingOf, mercCardLine, abilityLevel, attrTenths, attrText, signedTenths, tenths, captiveStatus, captivesHeld, findCaptive, effLevel, levelWhy, freePens, controlView, defianceOf, joinBlock, manpowerWarn, pensFull, pensLines,
  relicLine, sellables, skillAttr, starCap, starText, skillBar, trainedLevel, unitSummary, wage, xpBar, skillXpNeed, captivePrice, marketSale, captiveWants, brokerLines, leanResultsText, leansText, ticketValue, unitStar, STRENGTHS, STRENGTH_GLYPH, strengthText,
  quartersText, fighterView, abilityLine, hungerStatus, moraleArrowText, moraleSources, type MoraleRow, rareTicket, heldRelicLine, holderOf, relicMenuState, whoText, starUpLines, metWeeksLeft,
  healFeeText, injuryFee, injuryLabel, injuryTenths, worstInjury, ticketFrom, starRarity, xpBoostText, artKey, artTable,
} from '../../engine/index';
import { localSetBase } from '../shared-art';
import { setWrittenLook } from '../../../server/unitart';
import { LOOK_ROWS, POSE_ROWS, lookText, poseText } from '../../unitart/edits';
import { gateText, mercLine, r1, unitRef, type Render } from './common';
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
  const capped = t < v.level ? ` (${m.thrall ? 'Terror' : 'Morale'} cap ${t})` : '';
  // D-0325, D-0332, D-0334: every skill shows its attribute beside its name ("Animal Handling (CHA)", the GUI's coloured CHA) and the
  // level it works at ("works at 6 with CON 12", INT's 1% on a non-battle skill); a battle skill's is the level its ability fights at (floored at 1)
  const eff = isBattleSkill(k) && k === m.battle[0]?.skill ? abilityLevel(m, k) : effLevel(m, k), at = r1(eff) !== r1(t) ? ` (works at ${r1(eff)} with ${levelWhy(m, k)})` : '';
  return `${k} (${skillAttr(k)})${k === mainSkill(m) ? ' MAIN' : ''}${isBattleSkill(k) && k !== m.battle[0]?.skill ? ' (combat skill, does not fight)' : ''} ${starText(v.star)} L${v.level}${capped} /cap ${starCap(v.star)}${at} xp ${r1(v.xp)}/${sb.need ?? '-'}${sb.frozen ? ' STOPPED' : sb.full ? ' HELD' : ''}${xpBoostText(m, k) ? ` ${xpBoostText(m, k).split(' ')[1]}` : ''}`; // D-1158: " x2" while the skill sits 2+ levels under its level cap
};

/** D-0541: the GUI's Morale list (RimWorld's mood tab) as text: one row a source after this week, the total, the next level's need. */
function moraleLines(s: GameState, m: Merc): string[] {
  const ms = moraleSources(s, m), sg = (v: number): string => (Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : '-'}${r1(Math.abs(v))}`);
  const tips = (r: MoraleRow): string => r.tip.join(', ');
  return [
    `  ${ms.stat} after this week, where it comes from:`,
    ...ms.rows.map(r => `    ${r.icon} ${r.label} ${sg(r.value)}${tips(r) ? ` (${tips(r)})` : ''}`),
    ...(m.thrall ? [`    Defiance ${r1(defianceOf(m))} (by its earned Lv ${m.level}; the thralls' Defiance against the Torture Chamber's Control: ${controlView(s).text})`] : []), // D-1063
    `    Total ${moraleArrowText(ms.now, ms.total)} · supports ${levelWords(ms.support)}${ms.level >= P.roster.topLevel ? ' (top level)' : ms.need == null ? ` · Lv ${ms.level + 1} out of reach` : ` · Lv ${ms.level + 1} needs ${r1(ms.need)}${ms.short > 0 ? ` (${r1(ms.short)} short)` : ' ✓'}`}`,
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

const traitName = (m: Merc, kind: string, names?: readonly string[]): string | undefined => m.traits.find(t => t.kind === kind && (!names || names.includes(t.name)))?.name;
const FUR_WORD: Record<NonNullable<Merc['fur']>, string> = { furry: 'furry', ears: 'animal ears', scales: 'scales' };
const cap = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);

/** D-1211, D-1212: the Body type, the height (its Tall or Short, the race's range: an edit clamps to it), the trade the work pose shows, fur. */
function bodyLines(m: Merc): string[] {
  const t = artTable(traitName(m, 'race') ?? '', traitName(m, 'gender') ?? ''), size = traitName(m, 'body', ['Tall', 'Short']), build = traitName(m, 'build');
  const parts = [
    build && bodyShown(build), // D-1103 point 1142: the plain word
    m.heightCm != null ? `${m.heightCm} cm${size ? ` (${size})` : ''}${t ? `, their people stand ${t.minCm} to ${t.maxCm} cm` : ''}` : undefined,
    m.job ? `Trade: ${m.job} (the work pose)` : undefined,
    m.fur ? FUR_WORD[m.fur] : undefined,
  ].filter(Boolean);
  return parts.length ? [`  Body: ${parts.join(' · ')}`] : [];
}
/** D-1216: the archetype and the player's image generation instructions (D-1103 point 1039: was "lore"; under the bio, which is never rewritten). */
const whoLines = (m: Merc): string[] => [`  Archetype: ${(m.archetypes ?? []).map(a => cap(archetypeShown(a))).join(', ') || 'none'}`,
  ...(m.thrall || m.captive ? [`  Disposition: ${dispositionOf(m) || 'none'}`] : []), // D-1103 point 1141: the thrall table's temperament (edit <unit> disposition <one of the 27>, point 1383)
  ...(m.lore ? [`  Image generation instructions: ${m.lore}`] : [])];

/** D-1103 point 1259 (the designer: "also make everything flavor about merc and thralls editalbe. in particular speech samples"): the
 *  unit's voice, each line the player may rewrite (no AI): the speech samples, its way of speaking, and for a merc (D-0613: a thrall or
 *  captive has none) its voice set, greeting and the lines it says when given a job, sent on a quest or given a relic. */
function voiceLines(s: GameState, m: Merc): string[] {
  const q = (xs: string[]): string => xs.map(x => `“${x}”`).join(' · '), held = !!(m.thrall || m.captive), ref = unitRef(s, m);
  const voice = archetypeName(m.voice ?? m.archetypes?.[0] ?? ''), b = (on: 'job' | 'quest' | 'gift'): string => q(m.barks?.[on]?.filter(Boolean) ?? []) || 'the stock lines';
  return [
    `  Speech samples: ${q(voiceExamples(m)) || 'none (a stock line)'}`,
    `  Way of speaking: ${m.speech || 'plain'}`,
    ...(held || !voice ? [] : [`  Voice: ${cap(archetypeShown(voice))}`]),
    ...(m.thrall ? [`  Voice: ${m.thrallVoice ?? `${dispositionOf(m)} (its disposition's)`}`] : []), // D-1103 point 1402: any disposition's set
    ...(m.captive ? [] : [ // D-1103 point 1388: a thrall's greeting and lines show and edit as a merc's; a captive has none
      `  Greeting: ${m.greeting ? `“${m.greeting}”` : greetingOf(s, m) ? `“${greetingOf(s, m)}” (stock)` : 'stock'}`,
      `  Lines: given a job ${b('job')}; sent on a quest ${b('quest')}; given a relic ${b('gift')}`,
    ]),
    `  Change the voice: \`edit ${ref} speechExamples|speech|persona${m.captive ? '' : '|voice'}${m.captive ? '' : '|greeting|barkJob|barkQuest|barkGift'} <text>\` (no AI; the lists take lines split by " | "; empty: the stock ones)`,
  ];
}

/** D-1211, D-1215: the look the last kept redraw wrote, the art shown (the shared set or its own), the checks, new art waiting, the commands. */
function artLines(s: GameState, m: Merc): string[] {
  const l = m.look?.look, a = m.artSet, ref = unitRef(s, m), out: string[] = [];
  // D-1103 points 1044, 1083: the written look its art was drawn from (its own kept spec, else the shared art's), every line the splash
  // reads, the player's edits over it
  const own = a && m.look?.spec ? lookText(m.look.spec) : null, set = !a && !m.thrall && !m.captive ? localSetBase(m) : null;
  const drawn = own?.body ? own : set ? setWrittenLook(set) : null;
  for (const r of LOOK_ROWS) {
    const text = m.lookEdits?.[r.key] ?? drawn?.[r.key];
    if (text) out.push(`  ${r.label}: ${text}${m.lookEdits?.[r.key] != null ? ' (edited: the next splash redraw draws it)' : ''}`);
  }
  // D-1103 point 1258: the sprite pose lines the sheet is drawn from, the player's edits over them (`regen <unit> sheet` draws them)
  const posed = own?.body ? poseText(m.look!.spec) : drawn ?? {};
  for (const r of POSE_ROWS) {
    const text = m.lookEdits?.[r.key] ?? posed[r.key];
    if (text) out.push(`  Pose ${r.label}: ${text}${m.lookEdits?.[r.key] != null ? ' (edited: the next sprites redraw draws it)' : ''}`);
  }
  if (l) out.push(`  Look: ${l.look}; wears ${l.clothes}; carries ${l.gear}; colours ${l.colours.map(c => c.name).join(', ')}`);
  if (a) out.push(`  Art: own art ${a.base} (drawn at ${a.drawnCm} cm, shown at ${m.heightCm ?? a.drawnCm} cm; drawn in week ${a.week})${a.splashOnly ? ` · splash and faces only: its own sprites are not drawn yet, it shows the shared ones until \`regen ${ref} sprites\`` : ''}`); // D-1103 point 1242
  else { const k = localSetBase(m)?.replace('img/units/', '') ?? artKey(m); out.push(`  Art: ${k ? `shared set ${k}` : 'none (initials)'}`); }
  if (a?.checks.flags.length) out.push(`  Checks: ${a.checks.flags.join('; ')}`);
  if (m.artNew) out.push(`  New art waiting: ${m.artNew.art.base}${m.artNew.art.checks.flags.length ? ` (checks: ${m.artNew.art.checks.flags.join('; ')})` : ''}. Keep it with \`art ${ref} new\`, or \`art ${ref} old\``);
  const redraw = a && m.look?.spec
    ? ` · Redraw: \`regen ${ref} look\` (look and splash, about 1 minute, about $0.02), \`regen ${ref} lookonly\` (a new look into the lines above, no picture, about $0.002), \`regen ${ref} sprites\` (poses and sprites, about 2 minutes, about $0.04), \`regen ${ref} splash\` (the splash from the written look, edits included, about 1 minute, about $0.02), \`regen ${ref} poseonly\` (new poses into the pose lines above, no picture, about $0.002) or \`regen ${ref} sheet\` (the sprites from the pose lines, edits included, about 2 minutes, about $0.04)`
    : ` · Redraw: \`regen ${ref} look\` ${localSetBase(m) ? '(look and splash, the shared sprites stay, about 1 minute, about $0.02)' : '(look and splash, about 1 minute, about $0.02; then \`regen ' + ref + ' sprites\` draws its sprites)'}${localSetBase(m) ? `, \`regen ${ref} lookonly\` (a new look into the lines above, no picture, about $0.002), \`regen ${ref} sprites\` (poses and sprites on the shared look, about 2 minutes, about $0.04), \`regen ${ref} splash\` (the splash from the written look, edits included, about 1 minute, about $0.02), \`regen ${ref} poseonly\` (new poses into the pose lines above, no picture, about $0.002) or \`regen ${ref} sheet\` (the sprites from the pose lines, edits included, about 2 minutes, about $0.04)` : ''}`; // points 923, 927, 1044, 1258
  out.push(`  Change: \`edit ${ref} name|height|archetype|bio|lore|${m.thrall || m.captive ? 'disposition|' : ''}${LOOK_ROWS.map(r => r.field).join('|')}|${POSE_ROWS.map(r => r.field).join('|')} <text>\` (no AI; lore: the image generation instructions;${m.thrall || m.captive ? ` disposition: one of ${TEMPERAMENTS.join(', ')};` : ''} look*: the written look's lines above, pose*: the pose lines above, empty to undo; lookColours: names, comma-separated)${m.captive ? '' : redraw}`);
  return out;
}

/** The merc card (ui-ai.md screen table): everything on the card as text. */
function mercCard(s: GameState, m: Merc): string[] {
  const held = Object.keys(m.skills) as SkillName[], work = held.filter(k => !isBattleSkill(k) || k !== m.battle[0]?.skill); // D-0332; D-0585: a second combat skill lists with the work skills
  return [
    mercLine(s, m),
    ...earnedEpithets(m).map((t, i) => `  Epithet ${i + 1}${displayedEpithet(m)?.id === t.id ? ' [displayed]' : ''}: ${t.word || 'Unnamed'} · ${t.why}`),
    ...(earnedEpithets(m).length ? ['  epithet <unit> <number> to display, or add a new name to rename.'] : []),
    `  ${m.thrall ? 'Thrall' : 'Merc'} ${starText(unitStar(m))} (its best skill star, display only) · Lv ${m.level} (its top skill) · top skill XP ${r1(xpBar(m).xp)}/${xpBar(m).need ?? '-'}${xpBoostText(m) ? ` (${xpBoostText(m)}: Job and quest XP)` : ''} · ${gateText(s, m)} · wage ${wage(m)} · joined week ${m.joined}${m.obedience ? ` · Obedience ${m.obedience.level} (caps its skills)` : ''}${m.thrall ? ` · sells ${marketSale(m)}g (worth ${captivePrice(m)}g)` : ''}`,
    ...(xpBar(m).why ? [`  XP bar (one level held): ${xpBar(m).why}`] : []),
    ...bodyLines(m),
    ...moraleLines(s, m),
    ...hungerStatus(m).map(h => `  ${h.text}`),
    `  ${m.backstory}`,
    ...whoLines(m),
    ...voiceLines(s, m),
    `  Origin: ${originText(s, m)} (flavour)`,
    ...(m.persona ? [`  ${m.persona}`] : []),
    ...(mercCardLine(s, m) ? [`  “${mercCardLine(s, m)}”`] : []),
    `  Attributes: ${ATTRS.map(a => `${a} ${attrText(m, a)}${attrTenths(m, a, false) !== m.attrs[a] ? `, rolled ${tenths(m.attrs[a])}` : ''}`).join(' · ')}`, // D-0457: one decimal, the relic's part apart
    ...fighterLines(s, m),
    `  Work skills: ${work.map(k => skillRow(m, k)).join(' · ')}`,
    ...starUpLines(s, m), // D-0308, D-0468, D-0474: every skill's next ½★ and its cost (the listed su<k> choices buy it)
    `  Traits: ${m.traits.map(t => t.kind === 'avatar' ? `Avatar 👑 (you: no wage, never leaves; called ${m.title || 'nothing yet'}, edit it with: edit <unit> title <text>)` : `${t.name} (${traitKindLabel(t.kind).toLowerCase()}${t.skin ? `, shown as ${t.skin}` : ''})`).join(', ')}`,
    `  Injuries: ${m.injuries.map(i => `${injuryLabel(i)} ${i.attr} ${signedTenths(injuryTenths(i))} (${injuryFee(i.star)} gold)`).join(', ') || 'none'} (${m.injuries.length}/${P.roster.maxInjuries}; a down past them stacks on one)${m.injuries.length ? ` · a bed heals the worst first: ${injuryLabel(worstInjury(m)!)}, ${healFeeText(s, m)}` : ''}`,
    ...artLines(s, m),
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
    ...bodyLines(c),
    `  ${c.backstory}`,
    ...whoLines(c),
    ...(c.persona ? [`  ${c.persona}`] : []),
    ...voiceLines(s, c),
    `  Obedience L${c.obedience?.level ?? 1} xp ${r1(c.obedience?.xp ?? 0)}/${skillXpNeed(c.obedience?.level ?? 1)} (every captive request asks it at the request's level; trained at the Training Pit by a Trainer on Intimidation)`,
    `  Skills (BASE levels): ${ALL_SKILLS.filter(k => c.skills[k]).map(row).join(' · ')}`,
    ...captiveWants(s, c).map(w => `  Broker's Hall: ${w}`),
    `  Traits: ${c.traits.map(t => `${t.name} (${traitKindLabel(t.kind).toLowerCase()}${t.skin ? `, shown as ${t.skin}` : ''})`).join(', ')}`,
    ...artLines(s, c),
    ...relationLines(s, c.id), // D-1123: a captive's family
  ];
}

/** D-1179: the unit card's relic, read only: the relic it holds with what it gives (the Relic menu gives it). */
function slotLines(s: GameState, m: Merc): string[] {
  const out = [`  Relic${relicMenuState(s).open ? ' (show relics gives one)' : ''}: ${heldRelicLine(s, m)}`];
  if (quartersText(s, m)) out.push(`  Quarters, its own room goods: ${quartersText(s, m)}`); // D-1136 (D-1103 points 538-540)
  return out;
}

export const ROSTER_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  roster: s => [
    ...s.roster.mercs.map((m, i) => mercLine(s, m, i + 1)),
    ...(s.roster.thralls.length ? ["Thralls:", `  ${controlView(s).text}`, ...s.roster.thralls.map((m, i) => mercLine(s, m, i + 1))] : []), // D-1063
    ...(captivesHeld(s) ? [captivesHeld(s)] : []), // D-0438: the captives held, as the GUI's Roster
    // D-1103 point 771: the Roster's Captives tab: each captive in the pens and each one waiting on the Unknowns screen
    ...((s.roster.pens ?? []).length || s.roster.met.some(m => m.captive) ? ['Captives:', ...(s.roster.pens ?? []).map(c => `  ${c.name} ${starText(unitStar(c))} · Lv ${c.level} · in the pens`), ...s.roster.met.filter(m => m.captive).map(c => `  ${c.name} ${starText(unitStar(c))} · Lv ${c.level} · waiting on the Unknowns screen (keep or sell it there)`)] : []),
    ...(s.roster.fallen.length ? [`Gone: ${s.roster.fallen.map(f => `${f.name} (${f.cause === 'hunger' ? 'left: Food short' : f.cause === 'thirst' ? 'left: Drink short' : f.cause}, week ${f.week})`).join(', ')}`] : []),
  ],
  merc: s => {
    const m = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === s.screen.id), c = m ? undefined : findCaptive(s, s.screen.id ?? '');
    return m ? mercCard(s, m) : c ? captiveCard(s, c) : ['(gone)']; // D-0428: a captive's card opens from the pens
  },
  unknowns: s => {
    const ro = s.roster, out: string[] = [];
    // D-0466, D-0467: each Unknown's leans as data beside its flavor line; a unit ticket's star is computed from them, a relic ticket's is inherent
    out.push(`Unknowns (${ro.tickets.length}):`, ...ro.tickets.map((t, i) => `  ${i + 1}. ${t.text} (${starRarity(t.star)}) · Lv ${t.level} · from ${ticketFrom(t)}${rareTicket(t) ? ' · RARE FIND' : ''} · ${ticketValue(t)}g\n     leans: ${leansText(t.leans)}`)); // D-0426 item 4
    if (ro.tickets.length) out.push(`  (how sure a lean is: ${STRENGTHS.map(k => `${STRENGTH_GLYPH[k]} ${strengthText(k)}`).join(' · ')}; a starred lean that applies is a floor: its star rolls from it up)`); // X2: the GUI's Icon key, in words
    out.push(...metLines(s));
    if (ro.relics.length) out.push('Relics:', ...ro.relics.map(x => `  ${x.name} ${relicLine(x)}${x.holder ? ` · held by ${holderOf(s, x)?.name ?? '?'}` : ''}`));
    const sell = sellables(s);
    if (sell.length) out.push(`Sells for: ${sell.map(x => `${x.name} ${x.price}g`).join(' · ')}`);
    return out;
  },
  pens: s => [...pensLines(s), ...(s.base.buildings['Training Pit'] ? ['', ...lessonBlock(s, 'Training Pit')] : []), ...brokerWants(s)],   // D-0428: the engine words the pens screen; D-1096 point 40: the Pit's lessons; the Broker's Hall's wants
};

