// D-0358: presentation-only selection, short fallbacks and actual-speaker delivery. Never draws gameplay RNG.
import { P } from '../params';
import type { EncounterDialogue, GameEvent, GameState, Merc, ReportAbout, ReportComment, ReportXp, RewardComment, Run, SpeechLine, WeekReport } from '../types';
import { findMerc, hash, hashPick, voiceExamples } from '../util';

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

/** A spoken line within `words` and `chars`; wrapping quotes are stripped as line() does. Reject bad fields, never rewrite the model. */
function utterance(value: unknown, words: number, chars: number): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim().replace(/^["'“”]+|["'“”]+$/g, '');
  if (!text || text.length > chars || text.split(/\s+/).length > words || /[\d\n\r{}<>*_`]/u.test(text)) return null;
  return text;
}
/** One short utterance; interjections/fragments are valid, and so are two short sentences (D-0548: the word cap bounds length). */
export const shortUtterance = (value: unknown): string | null => utterance(value, P.ai.dialogueWords, P.ai.dialogueChars);
/** D-0594: a met recruit's greeting, one or two short sentences, with its own caps. */
export const greetingUtterance = (value: unknown): string | null => utterance(value, P.ai.greetingWords, P.ai.greetingChars);

// ------------------------------------------------------------ D-0594, D-0598: a unit's words to the leader (stock lines)

/** The personality traits that say the most about a unit, most telling first: the stock greeting and card line follow the first it has. */
const TELLING = ['Lustful', 'Proud', 'Cruel', 'Greedy', 'Wrathful', 'Craven', 'Zealous', 'Cynical', 'Deceitful', 'Reckless', 'Lazy', 'Gregarious',
  'Quiet', 'Kind', 'Brave', 'Stubborn', 'Fickle', 'Humble', 'Honest', 'Chaste', 'Diligent', 'Patient', 'Calm', 'Temperate'] as const;
type Telling = typeof TELLING[number];
/** D-0594: a recruit's first words to the leader on meeting, by its most telling trait. */
const GREET: Record<Telling | 'plain', readonly string[]> = {
  Lustful: ['Well, hello. Nobody said the boss would be this good-looking.', 'So you give the orders? I think I will enjoy that.'],
  Proud: ["It's not like I need you or anything. But fine, I'll stay.", "You're lucky I said yes. Try to keep up."],
  Cruel: ['You lead this lot? Good. I hope the work is bloody.', "I don't do mercy. If that suits you, we'll get along."],
  Greedy: ["You're the one paying? Then I'm all yours, boss.", 'Coin first, questions later. Where do I sign?'],
  Wrathful: ["Point me at whoever needs a beating. I'm in.", "Don't waste my time and I won't break anything of yours."],
  Craven: ["You'll keep me at the back, right? Right?", "I'm no hero. But I'm very good at staying alive."],
  Zealous: ["The gods sent me to you. I'm sure of it.", 'I will fight for you, so long as the cause is just.'],
  Cynical: ['Another leader with big plans. Sure, why not.', "I've heard every promise there is. Just pay on time."],
  Deceitful: ["Trust me, you won't regret this. Probably.", 'Me? Honest as the day is long. Shall we?'],
  Reckless: ["When do we start? I'm bored already!", 'Danger, you say? Good. Count me in.'],
  Lazy: ["Do I get a bed? A soft one? Then I'm in.", "I'll join. Just don't wake me too early."],
  Gregarious: ["A whole company! Oh, I'm going to love it here.", "Hello, hello! I'm with you now. Where's everyone else?"],
  Quiet: ['...I will come.', "Thank you. I won't be any trouble."],
  Kind: ["Thank you for having me. I'll look after everyone.", "You seem decent. I'd be glad to help."],
  Brave: ["Wherever you send me, I'll go first.", "I don't run. Put me where it's hardest."],
  Stubborn: ['I do things my way. They get done.', "I've made up my mind. I'm staying."],
  Fickle: ["I'll join! For now, anyway.", "This feels right today. Let's see about tomorrow."],
  Humble: ["I'm not much, but I'll work hard for you.", "Thank you for taking me on. I'll try not to let you down."],
  Honest: ["I'll be straight with you: I need the work.", "I can't promise much, but I keep my word."],
  Chaste: ["I'm here to work, nothing more. Understood?", 'A proper company, I hope. I keep to myself.'],
  Diligent: ["Give me a task and it's as good as done.", "Where do I start? I don't like sitting idle."],
  Patient: ["No hurry. I'll learn how you do things.", "I can wait for the right moment. You'll see."],
  Calm: ["Easy. I'm here now. Tell me what you need.", 'No fuss from me. Just point the way.'],
  Temperate: ["A fair wage and a plain meal. That's all I ask.", "Nothing fancy. I'll do my share."],
  plain: ["So you're the leader. I'm ready when you are.", 'Glad to meet you. Where do I put my things?', "I heard you were hiring. Well, here I am."],
};
/** D-0594: a captive's greeting: defiant, pleading or sullen, as its traits lead. */
const DEFIANT: readonly string[] = ['Untie me and say that to my face.', "I won't beg. Don't expect me to.", 'Go on, then. Do your worst.'];
const PLEADING: readonly string[] = ["Please, I'll work, I swear. Just don't hurt me.", "I'll do anything you say. Anything.", 'Please. I have nowhere else to go.'];
const SULLEN: readonly string[] = ['So I belong to you now. Lucky me.', 'Whatever you want with me, get it over with.', "Fine. I'm yours. Happy?"];
const DEFIANT_T = ['Cruel', 'Wrathful', 'Proud', 'Stubborn', 'Brave', 'Reckless', 'Zealous'], PLEADING_T = ['Craven', 'Kind', 'Humble', 'Gregarious', 'Honest', 'Fickle'];
/** D-0598: the card's line, what the unit says to the leader who has come to look in on it, by its most telling trait. */
const CARD: Record<Telling | 'plain', readonly string[]> = {
  Lustful: ['Hey cutie, checking up on me?', "Back again? I don't mind."],
  Proud: ['Hmph. Took you long enough.', 'Come to admire my work?'],
  Cruel: ['Got someone for me to hurt?', "What is it, boss? I'm busy."],
  Greedy: ['Is that a pay rise I smell?', 'Boss! Got coin for me?'],
  Wrathful: ['What now? Make it quick.', "Who's bothering you? I'll handle it."],
  Craven: ['Is something wrong? Am I in trouble?', 'Oh! You scared me, boss.'],
  Zealous: ['The gods watch over us, leader.', 'Ready to serve the cause.'],
  Cynical: ['Let me guess. More work.', 'Checking we are all still alive?'],
  Deceitful: ["Me? I wasn't doing anything.", 'Boss! Just the person I wanted.'],
  Reckless: ["Tell me we're heading out!", 'Got something dangerous for me?'],
  Lazy: ['Is it time to eat yet?', 'Five more minutes, boss.'],
  Gregarious: ['Boss! Sit down, talk with me!', 'There you are! I missed you.'],
  Quiet: ['Oh. Hello, leader.', 'Did you need me?'],
  Kind: ['You look tired. Did you eat?', 'Good to see you, leader.'],
  Brave: ["Send me out. I'm ready.", "Whatever it is, I'll handle it."],
  Stubborn: ["I'm doing it my way, boss.", "Don't bother. My mind's made up."],
  Fickle: ["Oh, it's you! What's new?", "I've changed my mind again, boss."],
  Humble: ['Am I doing all right, leader?', 'Thank you for checking on me.'],
  Honest: ['All fine here, truly.', "I'll tell you straight: all's well."],
  Chaste: ['Knock first next time, please.', 'Everything is in order, leader.'],
  Diligent: ['Almost done here, boss.', 'Got another job for me?'],
  Patient: ["Take your time. I'm fine.", 'All in good time, leader.'],
  Calm: ['All quiet here, boss.', 'No trouble on my end.'],
  Temperate: ['Just enough is plenty, boss.', "All's well. I need nothing more."],
  plain: ['Boss. Need something?', 'Everything all right, leader?', 'Here and ready, boss.'],
};
const CAPTIVE_CARD: readonly string[] = ['Come to gloat?', 'What do you want now?', "I'm still here. Happy?", 'Leave me be.'];

const tellingOf = (m: Merc): Telling | 'plain' => TELLING.find(t => m.traits.some(x => x.kind === 'personality' && x.name === t)) ?? 'plain';
const held = (m: Merc): boolean => !!(m.captive || m.thrall);
/** D-0594: a unit's greeting: the recruit call's, else a stock line by its most telling trait (a captive's own lines), hashed from the
 *  seed and unit (no rng drawn). Flavor only (D-0467). */
export function greetingOf(s: Pick<GameState, 'seed'>, m: Merc): string {
  if (m.greeting) return m.greeting;
  const key = `${s.seed}:${m.id}:greeting`, has = (ts: string[]): boolean => m.traits.some(x => x.kind === 'personality' && ts.includes(x.name));
  if (held(m)) return hashPick(key, has(DEFIANT_T) ? DEFIANT : has(PLEADING_T) ? PLEADING : SULLEN);
  return hashPick(key, GREET[tellingOf(m)]);
}
/** D-0598: the card's line to the leader: the first speech example (the recruit call's), else a stock line by its most telling
 *  trait (a thrall's or captive's own), hashed from the seed and unit. An older merc shows its old first remark. */
export function mercCardLine(s: Pick<GameState, 'seed'>, m: Merc): string {
  const own = voiceExamples(m)[0];
  if (own) return own;
  const key = `${s.seed}:${m.id}:card`;
  return hashPick(key, held(m) ? CAPTIVE_CARD : CARD[tellingOf(m)]);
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
