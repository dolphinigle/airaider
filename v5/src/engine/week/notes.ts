// D-0600 (designer: "the end of week dialgoue should include also: "leveled up", "tried to level up but no morale", "got a lot of
// gold", "got a recurit ticket", etc (it should comment on more)"): the week's notable things, one list, built once with the report
// and stored on it (WeekReport.notes): who speaks of each, its rank and `why` in plain words. The stock lines and the AI's speakers
// (text/ai.ts reportRequest) both read it, so the reason beside the bubble is the same either way (quest/dialogue.ts reportTalk).
// D-0607: every merc whose level-up Morale holds speaks first, on top of the others. Dialogue only: no rule, no rng (hashed).
import { P } from '../params';
import type { GameEvent, GameState, Merc, NoteKind, ReportNote, Ticket, WeekReport } from '../types';
import { canLevelUp, hungerStatus, xpBar } from '../roster';
import { reportComment } from '../quest/dialogue';
import { starWord } from '../text';
import { findMerc, hash } from '../util';

/** How notable each kind is (higher first): a death or a leaving, a level-up, a held one, an injury, a Prestige rung, a find, a
 *  rich quest, a skill up, the quest's result, a newcomer, a building, a need gone short, a big Morale swing, then the plain weeks. */
const NOTE_RANK: Record<NoteKind, number> = {
  death: 100, left: 95, leveled: 90, held: 85, hurt: 80, rung: 75, ticket: 70, rich: 65, skill: 60, win: 55, loss: 55, newcomer: 50, built: 45,
  hungry: 40, sank: 36, cheered: 35, lesson: 20, loan: 18, patient: 16, idle: 12, work: 10,
};
/** the plain weeks' top rank: a third speaker only when its note ranks above it */
const PLAIN = NOTE_RANK.lesson;
const OUTCOME: Record<string, string> = { win: 'won', retreat: 'pulled back from', wipe: 'barely lived through', failed: 'failed' };
// E-0218 G (the designer: "dont mention "ticket" on dialogues etc."): a find in the player's words; the material as the Unknowns screen names it
const KIND_WORDS: Record<Ticket['kind'], string> = { recruit: 'potential recruit', captive: 'captive', material: 'unidentified material' };

/** a note before its speaker is chosen: one unit (its own week) or the units who may speak of it (the company's news), in hashed order */
interface Raw { kind: NoteKind; why: string; who: string[] }

/** The week's notes as resolveWeek has them (after the level-ups): `away` the squad, `evs` this week's resolution events. Sets
 *  r.heldMore: the held mercs past the P.ai.heldSpeakers who speak. */
export function weekNotes(s: GameState, r: WeekReport, away: string[], evs: GameEvent[]): ReportNote[] {
  const key = (x: string): number => hash(`${s.seed}:${r.week}:${x}:note`);
  const order = (ids: string[]): string[] => [...ids].sort((a, b) => key(a) - key(b) || (a < b ? -1 : 1));
  const mercs = s.roster.mercs, all = order(mercs.map(m => m.id));
  const run = away.length ? s.quest.run : null;
  const squad = run ? order(run.squad.filter(id => !run.deaths.includes(id) && findMerc(s, id))) : [];
  const there = squad.length ? squad : all; // the quest's news: a squad member who was there, else a hashed merc
  const raw: Raw[] = [];
  const own = (m: Merc, kind: NoteKind, why: string): void => { raw.push({ kind, why, who: [m.id] }); };

  for (const f of s.roster.fallen.filter(x => x.week === s.week && x.cause !== 'dismissed')) {
    raw.push(f.cause === 'injury' ? { kind: 'death', why: `lost ${f.name} on the job`, who: there } : { kind: 'left', why: `saw ${f.name} leave the company`, who: all });
  }
  for (const m of mercs) {
    const x = r.xp?.[m.id], bar = xpBar(m), up = (r.skillUps ?? []).find(u => u.unit === m.id), hurt = m.injuries.find(i => i.week === s.week);
    if (x?.leveled) own(m, 'leveled', 'levelled up');
    if (bar.full && !canLevelUp(m) && m.level < P.roster.maxLevel) own(m, 'held', 'wanted to level up but Morale is too low');
    if (hurt) own(m, 'hurt', `came home hurt, a ${hurt.name.toLowerCase()}`);
    if (up) own(m, 'skill', `got better at ${up.skill}`);
    if (m.joined === s.week) own(m, 'newcomer', 'is new to the company this week');
    const short = hungerStatus(m)[0]?.need ?? m.unmet?.[0];
    if (short) own(m, 'hungry', `went without ${short.toLowerCase()}`);
    const mo = r.morale.find(y => y.unit === m.id);
    if (mo && mo.after - mo.before >= P.ai.moraleSwing) own(m, 'cheered', 'is in better spirits');
    if (mo && mo.before - mo.after >= P.ai.moraleSwing) own(m, 'sank', 'is in low spirits');
    if (x && x.did !== 'quest') {
      const at = x.at ?? '';
      own(m, x.did, x.did === 'lesson' ? `took a ${at} lesson` : x.did === 'patient' ? `rested in the ${at || 'sickbed'}` : x.did === 'loan' ? 'was out on loan'
        : x.did === 'idle' ? 'had no Job this week' : `worked at the ${at}`);
    }
  }
  if (run?.result) {
    raw.push({ kind: run.result === 'win' ? 'win' : 'loss', why: `${OUTCOME[run.result] ?? 'came back from'} the job: ${run.quest.title}`, who: squad });
    const best = [...run.banked.tickets].sort((a, b) => b.star - a.star)[0];
    if (best) raw.push({ kind: 'ticket', why: `found ${best.star >= 2 ? `a ${starWord(best.star)} ` : 'a '}${KIND_WORDS[best.kind]}`, who: there });
    const gold = run.paid ?? run.banked.gold;
    const past = s.history.slice(-P.ai.richWeeks).flatMap(h => (h.quest?.gold ? [h.quest.gold] : []));
    if (gold > 0 && past.length >= 2 && gold >= P.ai.richQuest * (past.reduce((a, b) => a + b, 0) / past.length)) raw.push({ kind: 'rich', why: 'brought home a rich purse', who: there });
  }
  if (evs.some(e => e.t === 'prestige' && e.milestone)) raw.push({ kind: 'rung', why: 'saw the company reach a new Prestige rung', who: all });
  for (const b of s.raised ?? []) raw.push({ kind: 'built', why: `saw the ${b.building} ${b.built ? 'built' : 'raised'}`, who: all });
  const { notes, heldMore } = pickNotes(s, r.week, raw);
  r.heldMore = heldMore;
  return notes;
}

/**
 * The speakers: the held mercs first (D-0607; at most P.ai.heldSpeakers, the closest to their next level's Morale need, the rest
 * returned as heldMore), then the most notable notes, two always and a third only above the plain weeks; a unit speaks once and a
 * kind is spoken of once (never two on the same thing). Ties by hash. Each gets its stock line.
 */
function pickNotes(s: GameState, week: number, raw: Raw[]): { notes: ReportNote[]; heldMore: string[] } {
  const tie = (n: Raw): number => hash(`${s.seed}:${week}:${n.kind}:${n.who[0] ?? ''}:${n.why}`);
  const sorted = [...raw].sort((a, b) => NOTE_RANK[b.kind] - NOTE_RANK[a.kind] || tie(a) - tie(b));
  const used = new Set<string>(), kinds = new Set<NoteKind>(), lines = new Set<string>(), out: ReportNote[] = [];
  const take = (n: Raw, unit: string): void => {
    const line = reportComment(s.seed, week, unit, n.kind, lines);
    used.add(unit); lines.add(line); kinds.add(n.kind);
    out.push({ unit, kind: n.kind, why: n.why, rank: NOTE_RANK[n.kind], line });
  };
  const gap = (id: string): number => { const m = findMerc(s, id); return m ? (P.morale.forLevel[m.level + 1] ?? Infinity) - m.morale : Infinity; };
  const held = sorted.filter(n => n.kind === 'held').sort((a, b) => gap(a.who[0]!) - gap(b.who[0]!) || tie(a) - tie(b));
  for (const n of held.slice(0, P.ai.heldSpeakers)) take(n, n.who[0]!);
  const heldMore = held.slice(P.ai.heldSpeakers).map(n => n.who[0]!);
  for (const id of heldMore) used.add(id); // named on the red line: not again as a speaker
  const [min, max] = P.ai.reportSpeakers as [number, number];
  let others = 0;
  for (const n of sorted) {
    if (others >= max || (others >= min && NOTE_RANK[n.kind] <= PLAIN)) break;
    if (n.kind === 'held' || kinds.has(n.kind)) continue;
    const unit = n.who.find(id => !used.has(id));
    if (!unit) continue;
    take(n, unit);
    others++;
  }
  return { notes: out, heldMore };
}
