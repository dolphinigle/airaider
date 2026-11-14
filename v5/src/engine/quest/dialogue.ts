// D-0358: presentation-only selection, short fallbacks and actual-speaker delivery. Never draws gameplay RNG.
import { P } from '../params';
import type { EncounterDialogue, GameEvent, GameState, ReportAbout, ReportComment, ReportXp, RewardComment, Run, SpeechLine, WeekReport } from '../types';
import { findMerc, hash, hashPick } from '../util';

export function dialogueNodes(seed: number, quest: string, count: number): number[] {
  if (!count) return [];
  const earlier = Array.from({ length: count - 1 }, (_, i) => i)
    .sort((a, b) => hash(`${seed}:${quest}:speech:${a}`) - hash(`${seed}:${quest}:speech:${b}`) || a - b);
  return [...earlier.slice(0, Math.max(0, Math.ceil(count * P.quest.dialogueFraction) - 1)), count - 1].sort((a, b) => a - b);
}

/** Old active saves gain fallbacks lazily; a save already holding AI text is never rebuilt. */
export function ensureDialogue(s: GameState, run: Run): void {
  if (run.dialogue) return;
  const first = run.squad[0] ?? '', second = run.squad[1];
  const bubble = (speaker: string, text: string): SpeechLine => ({ speaker, text });
  run.dialogue = {};
  for (const i of dialogueNodes(s.seed, run.quest.id, run.quest.nodes.length)) {
    const node = run.quest.nodes[i]!, key = `${s.seed}:${run.quest.id}:${i}:voice`;
    const d: EncounterDialogue = node.kind === 'fight' ? {
      before: [bubble(first, node.boss ? "That's the one we're here for." : hashPick(key, ['Stay close.', 'Here they come.', 'Watch the flank.']))],
      win: second ? [bubble(first, 'Is everyone still standing?'), bubble(second, "I'm here.")] : [bubble(first, 'I need a moment.')],
    } : {
      before: [bubble('actor', 'Let me try.')],
      pass: [bubble('actor', hashPick(key, ['That should do it.', 'There we go.', 'We can move on.']))],
      fail: [bubble('actor', node.fail.kind === 'fail' ? "That's as far as we go." : "That didn't work.")],
    };
    run.dialogue[i] = d;
  }
}

/** The Reward screen's stock lines (designer 2026-11-09: a short comment from each merc), hashed per run and merc. */
const STOCK_WIN = ['We earned this one.', 'Good work, all of you.', 'That went well.', 'I could use a drink.', 'Easy money.', 'Home, then.'];
const STOCK_LOSS = ['We live to try again.', 'Next time.', 'That could have gone better.', 'At least we got out.', 'I need a rest.', 'We were not ready.'];
export function stockComment(seed: number, quest: string, unit: string): Required<RewardComment> {
  const key = `${seed}:${quest}:${unit}:reward`;
  return { win: hashPick(`${key}:win`, STOCK_WIN), loss: hashPick(`${key}:loss`, STOCK_LOSS) };
}

/** A merc's Reward comment for how the run ended: the run call's line, else the stock line; none for a merc who died or a run still going.
 *  Flavor only (D-0467): it reads nothing back into play. */
export function rewardComment(s: GameState, run: Run, unit: string): string | null {
  if (!run.result || run.deaths.includes(unit) || !run.squad.includes(unit)) return null;
  const k = run.result === 'win' ? 'win' : 'loss';
  return run.comments?.[unit]?.[k] ?? stockComment(s.seed, run.quest.id, unit)[k];
}

/**
 * D-0540: the Base report's stock comments (the designer, 2026-11-10: "preferably the dialogue should comment on some of those"),
 * keyed by what the unit's week was about; flavor only (D-0467): the facts are the numbers on its face.
 */
const REPORT_LINES: Record<ReportAbout, readonly string[]> = {
  leveled: ['I feel sharper already.', 'Moved up at last.', 'I have learned a thing or two.', 'Ready for more.', 'Watch what I can do now.'],
  skill: ['Getting good at this.', 'My hands know the work now.', 'Practice pays off.', 'Did you see that?', 'One step better.'], // D-0543
  held: ['I have more in me. Not today.', 'My heart is not in it.', 'Give me a reason to try harder.', 'I know I can do better.', 'Cheer me up first.'],
  hurt: ['It only hurts when I breathe.', 'Stitch me up, please.', 'That one will leave a scar.', 'Not my best week.', 'Someone get me a bandage.'],
  hungry: ['When do we eat?', 'My belly is empty.', 'I could eat a horse.', 'Water, anyone?', 'A full plate would be nice.'],
  win: STOCK_WIN,
  loss: STOCK_LOSS,
  lesson: ['I learned something today.', 'My teacher is hard on me.', 'Practice, practice.', 'It is starting to make sense.', 'Again tomorrow.'],
  loan: ['Strange work for strangers.', 'Their coin spends the same.', 'Glad to be back.', 'They worked me hard out there.', 'Good to see home.'],
  patient: ['The bed is soft at least.', 'I am healing.', 'Let me sleep.', 'Better every day.', 'The healer has cold hands.'],
  idle: ['Nothing to do again.', 'I counted the ceiling beams.', 'Give me a job.', 'A quiet week.', 'I am getting bored.'],
  work: ['Honest work.', 'My back aches.', 'Another week, another pile.', 'The work got done.', 'Good tools make good work.'],
};
/** How notable each kind of week is: the report comments on the top units (ties: the bigger XP gain, then the hash). */
const REPORT_RANK: Record<ReportAbout, number> = { leveled: 10, skill: 9.5, hurt: 9, held: 8, hungry: 7, win: 6, loss: 6, lesson: 4, loan: 3, patient: 3, idle: 2, work: 1 };
const reportKey = (seed: number, week: number, unit: string): string => `${seed}:${week}:${unit}:report`;
/** D-0540: a unit's report line for what its week was about (hashed per seed, week and unit, so a reload shows the same); a line
 *  in `used` is passed over for the table's next, so two units in one report never say the same. */
export function reportComment(seed: number, week: number, unit: string, about: ReportAbout, used: ReadonlySet<string> = new Set()): string {
  const xs = REPORT_LINES[about], at = hash(reportKey(seed, week, unit)) % xs.length;
  return xs.map((_, i) => xs[(at + i) % xs.length]!).find(l => !used.has(l)) ?? xs[at]!;
}
/** D-0540: the 2–3 mercs whose week was most notable, each with its line; a third only when its week is more than routine work. */
export function reportComments(s: GameState, week: number, xp: Record<string, ReportXp>): ReportComment[] {
  const ids = s.roster.mercs.map(m => m.id).filter(id => xp[id]);
  const tie = (id: string): number => hash(reportKey(s.seed, week, id));
  const top = ids.sort((a, b) => REPORT_RANK[xp[b]!.about] - REPORT_RANK[xp[a]!.about] || xp[b]!.got - xp[a]!.got || tie(a) - tie(b) || (a < b ? -1 : 1))
    .filter((id, i) => i < 2 || (i < 3 && REPORT_RANK[xp[id]!.about] > REPORT_RANK.work));
  const used = new Set<string>();
  return top.map(unit => { const line = reportComment(s.seed, week, unit, xp[unit]!.about, used); used.add(line); return { unit, about: xp[unit]!.about, line }; });
}

/** D-0590: a report line's speaker, its line, why it was said in a few words ('' when there is nothing to say) and what the week was about (the face's mood). */
export interface ReportTalk { unit: string; line: string; why: string; about?: ReportAbout }
const WHY: Record<ReportAbout, string> = {
  leveled: 'levelled up', skill: 'a skill went up', hurt: 'hurt this week', held: 'level-up held back', hungry: 'went hungry or thirsty',
  win: 'won the quest', loss: 'lost the quest', lesson: 'took a lesson', loan: 'out on loan', patient: 'in a sickbed', idle: 'no Job this week', work: 'worked',
};
/** D-0590: why a stock comment was said: its `about` in words with the week's detail (the levels, the skill, the building). */
function whyText(r: WeekReport, c: ReportComment): string {
  const x = r.xp?.[c.unit], up = (r.skillUps ?? []).find(u => u.unit === c.unit);
  if (c.about === 'leveled' && x?.leveled) return `levelled up: Lv ${x.leveled.from} → ${x.leveled.to}`;
  if (c.about === 'skill' && up) return `${up.skill} ${up.from} → ${up.to}`;
  if (c.about === 'work' && x?.at) return `worked at the ${x.at}`;
  if (c.about === 'lesson' && x?.at) return `took a ${x.at} lesson`;
  if (c.about === 'patient' && x?.at) return `resting in the ${x.at}`;
  return WHY[c.about];
}
/**
 * D-0590 (designer: "only one section of dialogues ... a small text on the right indicating why they said that, if any"): the
 * report's one dialogue list. The AI's bubbles when they have arrived (D-0320), each with the event its speaker was dealt; else the
 * stock comments (D-0540) with their `about` in words. Flavor only (D-0467).
 */
export function reportTalk(r: WeekReport): ReportTalk[] {
  if (r.bubbles.length) return r.bubbles.map(b => ({ unit: b.unit, line: b.line, why: b.about ?? '', about: r.xp?.[b.unit]?.about }));
  return (r.comments ?? []).map(c => ({ unit: c.unit, line: c.line, why: whyText(r, c), about: c.about }));
}

/** One short utterance; interjections/fragments are valid, and so are two short sentences (D-0548: the word cap bounds length).
 *  Wrapping quotes are stripped as line() does. Reject bad fields, never rewrite the model. */
export function shortUtterance(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim().replace(/^["'“”]+|["'“”]+$/g, '');
  if (!text || text.length > P.ai.dialogueChars || text.split(/\s+/).length > P.ai.dialogueWords || /[\d\n\r{}<>*_`]/u.test(text)) return null;
  return text;
}

export function speakNode(s: GameState, run: Run, index: number, moment: 'before' | 'win' | 'pass' | 'fail', ev: GameEvent[], actor = ''): void {
  ensureDialogue(s, run);
  const alive = run.squad.filter(id => !run.deaths.includes(id) && findMerc(s, id));
  if (!alive.length) return;
  const current = run.dialogue?.[index];
  if (!current) return;
  let lines = current[moment] ?? [];
  if (moment === 'win' && run.result) lines = [{ speaker: alive[0]!, text: run.result === 'wipe' ? 'Ouch!' : 'Get back!' }];
  const limit = moment === 'before' || alive.length === 1 ? 1 : P.ai.dialogueReplies;
  const used = new Set<string>();
  for (const line of lines.slice(0, limit)) {
    const wanted = line.speaker === 'actor' ? actor : line.speaker;
    // A dead speaker is replaced by a living companion, never a corpse. Text contains no fixed merc names.
    const unit = alive.includes(wanted) ? wanted : alive.find(id => !used.has(id)) ?? alive[0]!;
    if (used.has(unit)) continue;
    used.add(unit);
    const text = `${findMerc(s, unit)!.name}: “${line.text}”`;
    run.log.push(text);
    ev.push({ t: 'speech', unit, line: line.text, index, moment: moment === 'before' ? 'before' : 'after', text });
  }
}
