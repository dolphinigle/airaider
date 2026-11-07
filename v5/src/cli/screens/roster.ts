// Text views of the roster module's screens: roster, merc card, unknowns (roster agent's file).

import type { GameState, Merc } from '../../engine/types';
import { ABILITIES, ATTRS, isBattleSkill, type SkillName } from '../../engine/data';
import {
  P, voiceExamples, abilityLevel, attr, effLevel, levelWhy, forgeOpen, forgePreview, forgeStarCap, forgeThreshold, freeCells, freeRooms, housingFull, materialSummary, normDraft, previewText,
  relicSummary, sellables, skillAttr, starCap, starText, skillBar, trainedLevel, unitSummary, wage, xpBar, xpToNext,
} from '../../engine/index';
import { mercLine, r1, type Render } from './common';

/** Met Strangers, and why one can't be hired or kept now (E-0039 playtest: the hire choice just vanished when the rooms were full). */
export function metLines(s: GameState): string[] {
  const ro = s.roster;
  if (!ro.met.length) return [];
  const out = ['Met, waiting:', ...ro.met.map((m, i) => `  ${i + 1}. ${m.name} ${starText(m.star)}: ${unitSummary(m)}\n     ${m.backstory}${m.persona ? `\n     ${m.persona}` : ''}`)];
  if (ro.met.some(m => !m.thrall) && freeRooms(s) <= 0) out.push(`  ${housingFull(s, 'room')}`);
  if (ro.met.some(m => m.thrall) && freeCells(s) <= 0) out.push(`  ${housingFull(s, 'cell')}`);
  return out;
}

const skillRow = (m: Merc, k: SkillName): string => {
  const v = m.skills[k]!, t = trainedLevel(m, k);
  const sb = skillBar(m, k);
  const capped = t < v.level ? ` (Morale cap ${t})` : '';
  // D-0325, D-0332, D-0334: every skill shows its attribute and the level it works at ("works at 6 with CON 12", INT's 1% on a non-battle skill); a battle skill's is the level its ability fights at (floored at 1)
  const a = skillAttr(k), eff = isBattleSkill(k) ? abilityLevel(m, k) : effLevel(m, k), at = ` ${a}${r1(eff) !== r1(t) ? ` (works at ${r1(eff)} with ${levelWhy(m, k)})` : ''}`;
  return `${k} ${starText(v.star)} L${v.level}${capped} /cap ${starCap(v.star)}${at} xp ${r1(v.xp)}/${P.roster.skillXpToNext[v.level] ?? '-'}${sb.frozen ? ' STOPPED' : sb.full ? ' HELD' : ''}`;
};

/** The merc card (ui-ai.md screen table): everything on the card as text. */
function mercCard(s: GameState, m: Merc): string[] {
  const held = Object.keys(m.skills) as SkillName[], work = held.filter(k => !isBattleSkill(k)); // D-0332: battle skills sit in the skills list too
  return [
    mercLine(s, m),
    `  ${m.thrall ? 'Thrall' : 'Merc'} ${starText(m.star)} · Lv ${m.level} · XP ${m.xp}/${xpToNext(m)} · next level needs ${m.thrall ? 'Terror' : 'Morale'} ${P.morale.forLevel[m.level + 1] ?? '-'} (has ${r1(m.morale)}) · wage ${wage(m)} · joined week ${m.joined}`,
    ...(xpBar(m).why ? [`  XP bar (D-0390, one level held): ${xpBar(m).why}`] : []),
    `  ${m.backstory}`,
    ...(m.persona ? [`  ${m.persona}`] : []),
    ...(m.speech ? [`  Voice: ${m.speech}`] : []),
    ...voiceExamples(m).map(text => `  “${text}”`),
    `  Attributes: ${ATTRS.map(a => `${a} ${attr(m, a)}${attr(m, a) !== m.attrs[a] ? ` (${m.attrs[a]})` : ''}`).join(' ')}`,
    `  Battle skills: ${held.filter(isBattleSkill).map(k => { const b = m.battle.find(x => x.skill === k); return `${skillRow(m, k)}${b ? ` → ${b.name}${b.mods.length ? ' {' + b.mods.map(x => (x.mod === 'to' ? `to ${x.type}` : x.mod)).join(', ') + '}' : ''}` : ''}`; }).join(' · ') || 'none'}`,
    ...(m.weak.length ? [`  Weak abilities (half power, D-0331): ${m.weak.map(w => `${w.name}${w.name !== ABILITIES[w.ability]?.name ? ` (${ABILITIES[w.ability]?.name ?? w.ability})` : ''} on ${w.base} ${starText(m.skills[w.base]?.star ?? 1)} Lv ${r1(abilityLevel(m, w.base))}`).join(' · ')}`] : []),
    `  Work skills: ${work.map(k => skillRow(m, k)).join(' · ')}`,
    `  Traits: ${m.traits.map(t => `${t.name} (${t.kind})`).join(', ')}`,
    `  Injuries: ${m.injuries.map(i => `${i.name} ${i.attr} ${P.roster.injuryAttr}`).join(', ') || 'none'} (${m.injuries.length}/${P.roster.maxInjuries})`,
    `  Room wants: ${m.wants.map(w => `${w.group}: ${w.value}`).join(', ')}`,
  ];
}

export const ROSTER_SCREENS: Partial<Record<GameState['screen']['name'], Render>> = {
  roster: s => [
    ...s.roster.mercs.map((m, i) => mercLine(s, m, i + 1)),
    ...(s.roster.thralls.length ? ['Thralls:', ...s.roster.thralls.map((m, i) => mercLine(s, m, i + 1))] : []),
    ...(s.roster.fallen.length ? [`Gone: ${s.roster.fallen.map(f => `${f.name} (${f.cause}, week ${f.week})`).join(', ')}`] : []),
  ],
  merc: s => {
    const m = [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === s.screen.id);
    return m ? mercCard(s, m) : ['(gone)'];
  },
  unknowns: s => {
    const ro = s.roster, out: string[] = [];
    out.push(`Unknowns (${ro.tickets.length}):`, ...ro.tickets.map((t, i) => `  ${i + 1}. ${t.text} · Lv ${t.level} · from ${t.from}`));
    out.push(...metLines(s));
    if (ro.materials.length) out.push(`Materials (${forgeOpen(s) ? 'forge them at the Smithy (base: forge)' : 'forge them once a Smithy stands'}, or sell at the Market):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)} (${materialSummary(g)})`));
    if (ro.relics.length) out.push('Relics:', ...ro.relics.map(x => `  ${x.name} ${starText(x.star)} (${relicSummary(x)})${x.slot ? ' · placed' : ''}`));
    const sell = sellables(s);
    if (sell.length) out.push(`Sells for: ${sell.map(x => `${x.name} ${x.price}g`).join(' · ')}`);
    return out;
  },
  forge: forgeScreen,
};

/** D-0427 (forge.md): the Smithy's forge: the Materials, the picks so far, who in the roster lends the skill, and what it would make. */
function forgeScreen(s: GameState): string[] {
  const ro = s.roster, out = ['The forge (D-0427): pick a Material, its Type first, then optionally the Skill quality and its stars. Picks always land and cost Craftsmanship; the result is drawn around the expected value.'];
  if (!forgeOpen(s)) return [...out, 'Build the Smithy to forge.'];
  out.push(`Materials (${ro.materials.length}):`, ...ro.materials.map(g => `  ${g.name} ${starText(g.star)} (${materialSummary(g)})`));
  if (!ro.materials.length) out.push('  none: Materials drop from quests and sell at the Market.');
  const d = normDraft(s, ro.draft), p = d && forgePreview(s, d);
  if (!d || !p) return [...out, 'Pick a Material below (fm<n>).'];
  const g = p.material;
  out.push(
    `Forging ${g.name} ${starText(g.star)}: Type ${d.type}${g.affinities.includes(d.type) ? ' (an affinity)' : ' (off affinity)'} · Skill quality ${d.skill ? `${d.skill} ${starText(d.stars)} (up to ${starText(forgeStarCap(g))})` : 'left to chance (usually a leaning, 1★)'}`,
    `  Skill used: ${p.forger.unit ? `${p.forger.name}, ${p.forger.skill} ${p.forger.level}` : `nobody holds ${p.forger.skill}`} · threshold ${forgeThreshold(g)} for a ${starText(g.star)} Material${p.short ? `: ${p.short} short, so each cost is x${r1(p.mult)} and the spread is wider` : ': met, more skill adds nothing'}`,
    ...p.lines.map(l => `  ${l.label}: −${r1(l.cost * p.mult)}★`),
    ...(p.lines.length ? [] : ['  No picks: no Craftsmanship cost.']),
    `  Expected Craftsmanship ${r1(p.expected)}★, typically ${r1(p.low)} to ${r1(p.high)} (68% of results) · gold ${p.gold}${p.why ? ` · cannot forge: ${p.why}` : ''}`,
    `  Rolled on commit, not aimable: 0 to 2 traits (${P.forge.traitCount.map((w, i) => `${i}: ${w}%`).join(', ')}) and a ${Math.round(P.forge.bonusSkill * 100)}% chance of a bonus second Skill quality at 1★.`,
    `  ${previewText(p)}`,
  );
  return out;
}
