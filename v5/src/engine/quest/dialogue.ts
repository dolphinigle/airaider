// D-0358: presentation-only selection, short fallbacks and actual-speaker delivery. Never draws gameplay RNG.
import { P } from '../params';
import type { EncounterDialogue, GameEvent, GameState, Merc, NoteKind, RewardComment, Run, SpeechLine, WeekReport } from '../types';
import { findMerc, hash, hashPick, voiceExamples } from '../util';
import type { SkillName } from '../data';
import { bestSkill } from '../roster';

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
 * D-0540, D-0600: the Base report's stock lines (the designer, 2026-11-10: "preferably the dialogue should comment on some of those";
 * 2026-11-14: "it should comment on more"), keyed by the note a speaker speaks of; flavor only (D-0467): the facts are on its face.
 */
const REPORT_LINES: Record<NoteKind, readonly string[]> = {
  death: ['We lost a good one.', 'I keep looking for them.', 'Drink one for the fallen.', 'It should have been me.', 'Say their name tonight.'],
  left: ['One less bed to fill.', 'They just walked out.', 'Can you blame them?', 'Who is next, then?', 'Gone without a word.'],
  leveled: ['I feel sharper already.', 'Moved up at last.', 'I have learned a thing or two.', 'Ready for more.', 'Watch what I can do now.'],
  held: ['I have more in me. Not today.', 'My heart is not in it.', 'Give me a reason to try harder.', 'I know I can do better.', 'Cheer me up first.'],
  hurt: ['It only hurts when I breathe.', 'Stitch me up, please.', 'That one will leave a scar.', 'Not my best week.', 'Someone get me a bandage.'],
  rung: ['People speak our name now.', 'The company is moving up.', 'Folk tip their hats at us.', 'We are somebody now.', 'Word of us is spreading.'],
  ticket: ['Look what we brought back!', 'Found something worth keeping.', 'Open it, boss!', 'Not a bad haul.', 'Lucky find, that one.'],
  rich: ['Now that is a payday.', 'Heavy purse this week.', 'Drinks are on the quest.', 'We should do that again.', 'The coin was good this time.'],
  skill: ['Getting good at this.', 'My hands know the work now.', 'Practice pays off.', 'Did you see that?', 'One step better.'], // D-0543
  win: STOCK_WIN,
  loss: STOCK_LOSS,
  newcomer: ['Still finding my way around.', 'Nice place you have.', 'Where do I sleep again?', 'Everyone seems friendly enough.', 'So many new faces.'],
  built: ['Look at the new place!', 'Smells of fresh timber.', 'The base keeps growing.', 'Good work on the building.', 'More room for all of us.'],
  hungry: ['When do we eat?', 'My belly is empty.', 'We are short of the basics.', 'Water, anyone?', 'A little comfort would be nice.'],
  sank: ['I feel low today.', 'Everything feels heavy.', 'Leave me be today.', 'I miss better days.', 'Something has to change.'],
  cheered: ['Good week, all round.', 'I feel like singing.', 'Life is not so bad.', 'Spirits are high!', 'I could get used to this.'],
  lesson: ['I learned something today.', 'My teacher is hard on me.', 'Practice, practice.', 'It is starting to make sense.', 'Again tomorrow.'],
  loan: ['Strange work for strangers.', 'Their coin spends the same.', 'Glad to be back.', 'They worked me hard out there.', 'Good to see home.'],
  patient: ['The bed is soft at least.', 'I am healing.', 'Let me sleep.', 'Better every day.', 'The healer has cold hands.'],
  idle: ['Nothing to do again.', 'I counted the ceiling beams.', 'Give me a job.', 'A quiet week.', 'I am getting bored.'],
  work: ['Honest work.', 'My back aches.', 'Another week, another pile.', 'The work got done.', 'Good tools make good work.'],
};
const reportKey = (seed: number, week: number, unit: string): string => `${seed}:${week}:${unit}:report`;
/** D-0540: a unit's stock line for a note (hashed per seed, week and unit, so a reload shows the same); a line in `used` is passed
 *  over for the table's next, so two units in one report never say the same. */
export function reportComment(seed: number, week: number, unit: string, kind: NoteKind, used: ReadonlySet<string> = new Set()): string {
  const xs = REPORT_LINES[kind], at = hash(reportKey(seed, week, unit)) % xs.length;
  return xs.map((_, i) => xs[(at + i) % xs.length]!).find(l => !used.has(l)) ?? xs[at]!;
}

/** D-0590: a report line's speaker, its line, why it was said in a few words and what it speaks of (the face's mood; D-0607: 'held' is the warning). */
export interface ReportTalk { unit: string; line: string; why: string; about?: NoteKind }
/**
 * D-0590 (designer: "only one section of dialogues ... a small text on the right indicating why they said that, if any"), D-0600: the
 * report's one dialogue list, the week's notes (week/notes.ts) in order: each speaker's AI line when it has landed (D-0320), else its
 * stock line, with the same reason either way. Flavor only (D-0467).
 */
export function reportTalk(r: WeekReport): ReportTalk[] {
  return (r.notes ?? []).map(n => ({ unit: n.unit, line: r.bubbles.find(b => b.unit === n.unit)?.line ?? n.line, why: n.why, about: n.kind }));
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
/** D-0610 (designer: "like the one liners from gacha games ... "Name's Erik. Hear ya looking for someone good with plants?""): the stock
 *  greeting is the unit's name in its voice, then a hook for what it is best at. The name openers, by voice ({n} the first name). */
const OPENER = {
  brash: ["Name's {n}.", '{n}. Remember it.'], warm: ["Hi! I'm {n}.", 'Call me {n}!'], timid: ["Um, I'm {n}.", "I'm {n}, if that's all right."],
  dry: ['{n}. That\'s me.', 'I am {n}.'],
} as const;
const VOICE: Partial<Record<Telling, keyof typeof OPENER>> = {
  Proud: 'brash', Cruel: 'brash', Wrathful: 'brash', Reckless: 'brash', Stubborn: 'brash', Brave: 'brash', Zealous: 'brash',
  Lustful: 'warm', Gregarious: 'warm', Kind: 'warm', Fickle: 'warm', Deceitful: 'warm', Greedy: 'warm',
  Craven: 'timid', Quiet: 'timid', Humble: 'timid', Chaste: 'timid',
};
/** D-0610: what a unit offers, by its best skill (a fighter's combat skill first), in plain words. */
const HOOK: Record<SkillName, readonly string[]> = {
  Melee: ['Need someone up front? I hit hard.', 'Point me at the enemy. I like it up close.'],
  Ranged: ['Need a sharp eye? I hit what I aim at.', 'I shoot from far off, and I rarely miss.'],
  Magic: ['I throw spells. Stand back when I do.', 'Need a spell in a fight? I have plenty.'],
  Spirit: ['The spirits answer me. I heal and I smite.', 'I call on old powers to mend and to strike.'],
  Nature: ['Hear you need someone good with plants?', 'I can grow just about anything.'],
  Athletics: ['Need something climbed or someone chased? That is me.', 'I run fast and climb faster.'],
  Mining: ['Got rock that needs breaking? I dig.', 'Give me a pick and a wall of stone.'],
  Cooking: ['Hungry? I cook a fine stew.', 'I keep bellies full. That is my trade.'],
  Crafting: ['Anything broken? I can fix it.', 'I make and mend. Hand me the tools.'],
  Tailoring: ['Torn cloaks? I sew a fine seam.', 'I can stitch you something worth wearing.'],
  Survival: ['Lost in the wild? I know the way.', 'I track, I hunt, I live off the land.'],
  Artistry: ['Need a song or a show? I am your act.', 'I paint, I sing, I put on a show.'],
  Negotiation: ['Want a better price? Let me do the talking.', 'I can talk any merchant down.'],
  Leadership: ['Need someone to keep the others in line? I lead.', 'People follow me. I make them better.'],
  Intimidation: ['Need someone scared? One look from me does it.', 'People do what I say. They have to.'],
  Lore: ['Old runes and riddles? I read them all.', 'I know old books and older secrets.'],
  Smithing: ['Need steel worked? Give me a forge.', 'I make blades that hold an edge.'],
  Roguery: ['Locked doors? Not for long.', 'Locks, traps, pockets. I open them all.'],
  'Animal Handling': ['Beasts listen to me. Even the mean ones.', 'I can calm any animal you have.'],
  Doctor: ['Hurt? I patch people up.', 'I tend wounds and sickness. You will need me.'],
  Alchemy: ['Potions and poisons? I brew both.', 'I mix brews that heal, and some that do not.'],
};
/** D-0610: a captive says the same with a captive's attitude after it: defiant, pleading or sullen, as its traits lead. */
const DEFIANT: readonly string[] = ['Untie me and I will.', 'Not that I will do it for you.', 'Cut these ropes and see.'];
const PLEADING: readonly string[] = ["Please, I'll be useful.", "Just don't hurt me.", 'I can be useful, I swear.'];
const SULLEN: readonly string[] = ['Not that you asked.', 'For whatever good it does me.', 'Happy now?'];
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
/** D-0594, D-0610: a unit's greeting: the recruit call's, else its stock self-introduction: its first name in its voice (by its most
 *  telling trait), then a hook for its best skill (a fighter's combat skill first); a captive adds a captive's attitude. Hashed from
 *  the seed and unit (no rng drawn). Flavor only (D-0467): the skill is the unit's own. */
export function greetingOf(s: Pick<GameState, 'seed'>, m: Merc): string {
  if (m.greeting) return m.greeting;
  const key = `${s.seed}:${m.id}:greeting`, first = m.name.split(' ')[0] ?? m.name, t = tellingOf(m);
  const skill: SkillName = m.battle[0]?.skill ?? bestSkill(m);
  const open = held(m) ? '{n}.' : hashPick(`${key}:open`, OPENER[t === 'plain' ? 'dry' : VOICE[t] ?? 'dry']);
  const has = (ts: string[]): boolean => m.traits.some(x => x.kind === 'personality' && ts.includes(x.name));
  const tail = held(m) ? ` ${hashPick(`${key}:tail`, has(DEFIANT_T) ? DEFIANT : has(PLEADING_T) ? PLEADING : SULLEN)}` : '';
  return `${open.replace('{n}', first)} ${hashPick(`${key}:hook`, HOOK[skill])}${tail}`;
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
