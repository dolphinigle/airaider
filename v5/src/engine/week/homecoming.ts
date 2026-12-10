// D-1117 (D-1103 points 182, 186; presentation-plan.md "The build" item 3, the homecoming): the squad home from a quest, one card per merc
// (their part in words, the badges, the merc XP this week, a level-up, their line) and the quest's full stats once (the recap). Read only,
// from the run's record (Run.tally, checks, injuries, facts), the week's report (xp) and the Reward comment; both UIs print it.

import type { GameState, MercTally, Run } from '../types';
import { allUnits, findUnit } from '../util';
import { rewardComment, rewardFace } from '../quest/dialogue';
import { levelNote } from './views';

export type HomeBadgeKind = 'mvp' | 'hurt' | 'anchor' | 'medic';
export interface HomeBadge { kind: HomeBadgeKind; icon: string; text: string }
export interface HomeCard {
  unit: string; name: string; present: boolean;        // present: still on the roster (a merc who left shows its name only)
  part: string;                                         // what it did, one or two short phrases ("Struck the boss down · 46% of the damage")
  slew: string | null;                                  // the boss it struck down (its name), else null (the GUI's chip; the text UI says it in part)
  badges: HomeBadge[];
  xp: { got: number; before: number; after: number; need: number | null } | null; // the merc XP this week (the report's)
  leveled: { from: number; to: number } | null;
  held: string | null;                                  // a level-up held by Morale (levelNote's line)
  line: string | null;                                  // its Reward comment
  face: string | null;                                  // D-1159: the AI's face for that line (null: the screen's rule)
  stats: MercTally & { checks: number; passed: number };
}

const ZERO: MercTally = { dealt: 0, taken: 0, healed: 0, kills: 0 };
const pctOf = (x: number, of: number): number => (of > 0 ? Math.round((x / of) * 100) : 0);

/** The homecoming's cards, in squad order. The MVP is the most damage dealt plus HP given (kills break a tie), with two or more mercs. */
export function homecoming(s: GameState, run: Run = s.quest.run!): HomeCard[] {
  const units = allUnits(s), name = (id: string): string => units.find(m => m.id === id)?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id;
  const tally = (id: string): MercTally => run.tally?.[id] ?? ZERO;
  const sq = run.squad, many = sq.length > 1, sum = (k: keyof MercTally): number => sq.reduce((a, id) => a + tally(id)[k], 0);
  const score = (id: string): number => tally(id).dealt + tally(id).healed;
  const top = (k: (id: string) => number): string | null => { const best = [...sq].sort((a, b) => k(b) - k(a) || tally(b).kills - tally(a).kills)[0]; return best && k(best) > 0 ? best : null; };
  const mvp = many ? top(score) : null, anchor = many ? top(id => tally(id).taken) : null, medic = many ? top(id => tally(id).healed) : null;
  const bossFight = run.quest.nodes.findIndex(n => n.kind === 'fight' && n.boss), killer = run.facts?.find(f => f.index === bossFight)?.killer;
  const dealt = sum('dealt'), taken = sum('taken');
  return sq.map(id => {
    const t = tally(id), m = findUnit(s, id) /* D-1103 point 1373: a thrall's card too */, checks = (run.checks ?? []).filter(c => c.unit === id), inj = run.injuries[id] ?? [];
    const parts: string[] = [];
    if (killer === id) parts.push(`struck ${run.quest.bossName || 'the boss'} down`);
    if (many && pctOf(t.dealt, dealt) >= 40) parts.push(`${pctOf(t.dealt, dealt)}% of the damage`);
    if (t.kills) parts.push(`${t.kills} kill${t.kills === 1 ? '' : 's'}`);
    if (t.healed >= 1 && (!many || pctOf(t.healed, taken) >= 10)) parts.push(`gave back ${Math.round(t.healed)} HP`);
    if (many && pctOf(t.taken, taken) >= 50) parts.push(`took ${pctOf(t.taken, taken)}% of the hits`);
    for (const c of checks) parts.push(`${c.pass ? 'passed' : 'failed'} the ${c.skill} check${c.place ? ` at the ${c.place}` : ''}`);
    if (!parts.length) parts.push(t.dealt >= 1 ? `dealt ${Math.round(t.dealt)} damage` : 'came along');
    const part = parts.slice(0, 2).join(' · ');
    const badges: HomeBadge[] = [];
    if (id === mvp) badges.push({ kind: 'mvp', icon: '👑', text: 'MVP' });
    if (inj.length) badges.push({ kind: 'hurt', icon: '🩹', text: inj.join(', ') });
    if (id === anchor && id !== mvp && pctOf(t.taken, taken) >= 40) badges.push({ kind: 'anchor', icon: '🛡', text: 'The anchor' });
    if (id === medic && id !== mvp && pctOf(t.healed, taken) >= 15) badges.push({ kind: 'medic', icon: '✚', text: 'Kept them standing' });
    const x = s.report?.xp?.[id], note = m ? levelNote(s, m) : null;
    return {
      unit: id, name: name(id), present: !!m, part: part.charAt(0).toUpperCase() + part.slice(1), slew: killer === id ? run.quest.bossName || 'the boss' : null, badges,
      xp: x ? { got: x.got, before: x.before, after: x.after, need: x.need } : null, leveled: x?.leveled ?? null,
      held: note?.state === 'held' ? note.line : null, line: rewardComment(s, run, id), face: rewardFace(s, run, id),
      stats: { dealt: Math.round(t.dealt), taken: Math.round(t.taken), healed: Math.round(t.healed), kills: t.kills, checks: checks.length, passed: checks.filter(c => c.pass).length },
    };
  });
}

/** A card in one text line (the text UI's homecoming). */
export function homeCardText(c: HomeCard): string {
  const xp = c.xp ? ` · XP +${Math.round(c.xp.got)}${c.xp.need != null ? ` (${Math.round(c.xp.after)}/${c.xp.need})` : ''}` : '';
  return `HOME ${c.name}${c.badges.map(b => ` · ${b.icon} ${b.text}`).join('')} · ${c.part}${xp}${c.leveled ? ` · LEVEL UP Lv ${c.leveled.from} → ${c.leveled.to}` : ''}${c.held ? ` · ${c.held.toUpperCase()}` : ''}${c.line ? ` · “${c.line}”` : ''}`;
}
/** The recap's row in words: dealt, kills, taken, HP given, checks (the reward screen's full stats, point 186). */
export function recapText(c: HomeCard): string {
  const k = c.stats;
  return `${c.name}: dealt ${k.dealt} · kills ${k.kills} · taken ${k.taken} · HP given ${k.healed}${k.checks ? ` · checks ${k.passed}/${k.checks}` : ''}`;
}
