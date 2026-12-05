// Shared text helpers for the per-system screen renderers. Reads state only; no rules here.

import { withEpithet } from '../../engine/names/epithets';
import type { GameState, Merc } from '../../engine/types';
import { FOE_ABILITIES, JOBS, SKILL_ATTR, isBattleSkill, type SkillName } from '../../engine/data';
import { P, skillSplit, abilityLine, fighterView, supported, attackOf, jobWho, bestSkill, improvisedSkill, improvisedText, hungerStatus, levelGate, maxHp, moraleArrowText, power, skillLevel, starText, unitStar, xpBar, starRarity, skillXpGroups, skillXpText } from '../../engine/index';

/** A renderer: the screen's lines (header and choices are added by screen.ts); `view` is a CLI render filter (`show research <view>`, D-0462 item 8), never engine state. */
export type Render = (s: GameState, view?: string[]) => string[];

export const r1 = (x: number): string => String(Math.round(x * 10) / 10);
export const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
/**
 * D-1020: the 'SKILL XP' block (quest-finished and end-week screens, as the GUI's): a line per unit that trained a skill or tried to,
 * each skill with its gain, its sources, a level-up and its bar; `only` those units, `did` what each did this week.
 */
export function skillXpLines(s: GameState, head: string, only?: readonly string[], did?: (id: string) => string): string[] {
  const groups = skillXpGroups(s, only);
  return [`  ✦ ${head}`, ...(groups.length ? groups.map(g => `    ${g.name}${did ? ` (${did(g.unit)})` : ''}: ${g.rows.map(skillXpText).join(' · ')}`) : ['    no skill trained'])];
}
/** D-1215, D-1216: how the text UI names a unit in a command (edit, regen, art): the roster's own choice ids (m1, th1), a captive's id. */
export function unitRef(s: GameState, m: Merc): string {
  const i = s.roster.mercs.findIndex(x => x.id === m.id), t = s.roster.thralls.findIndex(x => x.id === m.id);
  return i >= 0 ? `m${i + 1}` : t >= 0 ? `th${t + 1}` : m.id;
}
export const unitName = (s: GameState, id: string): string => [...s.roster.mercs, ...s.roster.thralls, ...s.roster.met].find(m => m.id === id)?.name ?? id;


/**
 * The Morale (Terror) the next two levels need, as the GUI's gauge with its ticks: "Morale 25.4 → 26 · Lv 12 needs 30 · Lv 13 needs 42"
 * (the designer, 2026-11-09; D-1103 point 774, D-1189: +1 and +2; levelGate; D-0542: now → after this week, one number when they match).
 */
export function gateText(s: GameState, m: Merc): string {
  const g = levelGate(s, m);
  const ahead = g.ahead.map(a => `Lv ${a.level} ${a.need != null ? `needs ${a.need}` : 'out of reach while over the manpower limit'}`);
  return `${g.stat} ${moraleArrowText(g.morale, g.projected)}${ahead.length ? ahead.map(x => ` · ${x}`).join('') : ' (top level)'}`;
}

/** A grouped merc summary with all skills in two columns (D-0337, D-0338). */
/** D-0390: the XP bar's state in a word: HELD (bar full, Morale/Terror short), STOPPED (earned above support). */
export function xpTag(m: Merc): string {
  const b = xpBar(m);
  return b.frozen ? ' STOPPED' : b.blocked ? ' FULL, HELD' : '';
}

export function mercLine(s: GameState, m: Merc, n?: number): string {
  // D-0556: the merc's one attack: its class and ability (R102: its own name, the generic one after it) (D-0631: an improvised one the same, on its best skill at −50%)
  const b = attackOf(m), sk = m.battle.length || !b ? b?.skill : improvisedSkill(m); // D-1103 point 1019: the main skill
  const bs = !b ? 'no attack' : `${b.skill} ${starText(m.skills[sk!]?.star ?? 1)} · ${b.name}${b.name !== FOE_ABILITIES[b.ability]?.name ? ` (${FOE_ABILITIES[b.ability]?.name})` : ''}${m.battle.length ? '' : ` · IMPROVISED with ${sk}, ${improvisedText()}`}`;
  const work = Object.entries(m.skills).sort((a, b) => Number(m.battle.some(x => x.skill === b[0])) - Number(m.battle.some(x => x.skill === a[0])) || b[1]!.star - a[1]!.star || b[1]!.level - a[1]!.level).map(([k, v]) => `${m.battle.some(b => b.skill === k) ? '[B] ' : isBattleSkill(k) ? '[no fight] ' : ''}${k} (${SKILL_ATTR[k as SkillName]}) ${starText(v!.star)} Lv ${v!.level}${m.captive ? '' : ((sp) => (sp.bonus || sp.base < v!.level ? ` = ${sp.text}` : ''))(skillSplit(m, k as SkillName))}`); // D-1103 point 1034: works at base + bonus
  const skillRows: string[] = [];
  for (let i = 0; i < work.length; i += 2) skillRows.push(`     ${work[i]!.padEnd(40)}${work[i + 1] ?? ''}`);
  const job = Object.values(s.base.buildings).flatMap(b => b.jobs.map((j, i) => ({ b, i, j }))).find(x => x.j.workers.includes(m.id));
  return `${n != null ? `#${n} ` : ''}${withEpithet(m)} ${starText(unitStar(m))} ${starRarity(unitStar(m))} Lv${m.level} XP ${Math.round(xpBar(m).xp)}/${xpBar(m).need ?? '-'}${xpTag(m)} · HP ${m.hp}/${maxHp(m)} · Power ${power(s, m)} · ${m.thrall ? 'Terror' : 'Morale'} ${moraleArrowText(m.morale, levelGate(s, m).projected)} (cap Lv${supported(m)})${m.injuries.length ? ` · inj ${m.injuries.length}/3` : ''}${hungerStatus(m).map(h => ` · ${h.need === 'Food' ? 'HUNGRY' : 'THIRSTY'}${h.leaving ? ', LEAVING' : ''} ${h.streak}/${P.food.leaveAt}`).join('')} · ${job ? `${JOBS[job.b.name]!.length > 1 ? `${JOBS[job.b.name]![job.i]!.name} @ ${job.b.name}` : job.b.name} (${jobWho(JOBS[job.b.name]![job.i]!).text})` : 'no Job'}\n     Battle: ${bs}${b && !m.thrall ? ` · ${abilityLine(fighterView(s, m).ab)}` : ''}\n     Skills ([B] = battle):\n${skillRows.join('\n')}`;
}
