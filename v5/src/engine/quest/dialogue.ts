// D-0358: presentation-only selection, short fallbacks and actual-speaker delivery. Never draws gameplay RNG.
import { P } from '../params';
import type { EncounterDialogue, GameEvent, GameState, RewardComment, Run, SpeechLine } from '../types';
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

/** One short utterance; interjections/fragments are valid. Reject bad fields, never rewrite the model. */
export function shortUtterance(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || text.length > P.ai.dialogueChars || text.split(/\s+/).length > P.ai.dialogueWords || /[\d\n\r{}<>*_`]/u.test(text)) return null;
  // Terminal ellipses/emphatic punctuation are fine; a second utterance is not.
  if (/[.!?…]+["'”’)]*\s*[^\s.!?…"'”’)]/u.test(text)) return null;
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
