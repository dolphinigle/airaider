// D-0358: presentation-only selection, short fallbacks and actual-speaker delivery. Never draws gameplay RNG.
import { P } from '../params';
import type { BarkOn, EncounterDialogue, GameEvent, GameState, Merc, NodeFacts, NoteKind, Run, SpeechLine, WeekReport } from '../types';
import { findUnit, hash, hashPick, voiceExamples } from '../util';
import { BATTLE_ITEM, type SkillName } from '../data';
import { answers } from './items';
import { attackSkill, avatarTitle, dealtThrallLine, dispositionOf, improvisedSkill, isAvatar } from '../roster';
import { dealtReply } from '../text/story';
import { injuryWords, prizeWords } from './foresee';
import { momentWords } from './moments';
import { checkChance, checkItem, checker } from './run';
import { factionTie, questWar } from '../factions/relations';
import { answersWeird, estimateQuest } from '../fight';
import { raceLabel } from '../data/content';

const bareName = (name: string): string => name.replace(/^The /, '');

/** The nodes that may speak: the line before its treasure node (D-1103 point 153: the treasure has no roll and no bubble). */
export const speakingLength = (q: { nodes: readonly { kind: string }[] }): number => q.nodes.filter(n => n.kind !== 'treasure').length;
export function dialogueNodes(seed: number, quest: string, count: number): number[] {
  if (!count) return [];
  const earlier = Array.from({ length: count - 1 }, (_, i) => i)
    .sort((a, b) => hash(`${seed}:${quest}:speech:${a}`) - hash(`${seed}:${quest}:speech:${b}`) || a - b);
  return [...earlier.slice(0, Math.max(0, Math.ceil(count * P.quest.dialogueFraction) - 1)), count - 1].sort((a, b) => a - b);
}

/** D-1103 point 312: every check speaks, before (the merc stepping up) and after (how it went), beside the hashed half of the rest. */
export function speakingNodes(seed: number, q: { id: string; nodes: readonly { kind: string }[] }): number[] {
  const n = speakingLength(q), checks = q.nodes.slice(0, n).flatMap((x, i) => (x.kind === 'check' ? [i] : []));
  return [...new Set([...dialogueNodes(seed, q.id, n), ...checks])].sort((a, b) => a - b);
}
/** D-1156 (D-1103 point 640): a check's pass chance as a word band, P.ai.oddsBands' floors in order; the run call and the stock lines read it. */
export const ODDS_WORDS = ['very likely', 'likely', 'a toss-up', 'unlikely', 'a long shot'] as const;
export type OddsWord = typeof ODDS_WORDS[number];
export const oddsWord = (p: number): OddsWord => { const i = P.ai.oddsBands.findIndex(f => p >= f - 1e-9); return ODDS_WORDS[i < 0 ? ODDS_WORDS.length - 1 : i]!; };
/** The check's band for the merc who will face it: the squad's best at the skill (run's checker) at the engine's own odds, its packed item counted. */
export function checkOdds(s: GameState, run: Pick<Run, 'squad' | 'quest' | 'items'>, skill: SkillName): OddsWord {
  const m = checker(run.squad.map(id => findUnit(s, id)).filter((x): x is Merc => !!x), skill);
  return oddsWord(m ? checkChance(m, skill, run.quest.level, checkItem(run.items, m.id)) : 0);
}
/** A check's stock before line when the AI is off, by its band (D-1156): the merc names what they set to (point 312: the check gets a
 *  bit of story), as sure or as worried as the odds. */
export const CHECK_BEFORE: Record<OddsWord, readonly string[]> = {
  'very likely': ['Leave {c} to me.', 'I can deal with {c}.', '{c}? Easy. Stand back.', "I've seen worse than {c}.", 'Watch this. {c} is nothing.', "Give me a second. I've got {c}."],
  likely: ['Let me have a look at {c}.', "Cover me. I'll see to {c}.", 'Give me a moment with {c}.', 'I think I can handle {c}.', '{c}. Should be fine.', "Hold on. I'll try {c}."],
  'a toss-up': ['I might manage {c}.', '{c} looks tricky. I can try.', 'Could go either way with {c}.', '{c}. Hmm. Maybe.', 'Not sure about {c}. Here goes.', "I'll give {c} a go."],
  unlikely: ["I don't like the look of {c}.", "I'll try {c}. Don't count on it.", '{c} looks hard. Wish me luck.', '{c}? This could go wrong.', 'Step back. {c} might go badly.', "Not my thing, {c}. I'll try."],
  'a long shot': ["I don't think I can handle {c}.", "{c}? This won't go well.", "Pray for me. I'm trying {c}.", 'Why is it always me? {c}, then.', "I've no idea how {c} works.", 'This is hopeless. Trying {c} anyway.'],
};

/** The before lines' fallbacks (D-0358, D-0599: the run call writes these; the lines after a node are stockAfter's or the
 *  departure call's). Built lazily; a run already holding AI text is never rebuilt. */
export function ensureDialogue(s: GameState, run: Run): void {
  if (run.dialogue) return;
  const first = run.squad[0] ?? '';
  run.dialogue = {};
  for (const i of speakingNodes(s.seed, run.quest)) {
    const node = run.quest.nodes[i]!, key = `${s.seed}:${run.quest.id}:${i}:voice`;
    const d: EncounterDialogue = node.kind === 'fight'
      ? { before: [{ speaker: first, text: node.boss ? "That's the one we're here for." : hashPick(key, ['Stay close.', 'Here they come.', 'Watch the flank.']) }] }
      : { before: [{ speaker: 'actor', text: node.kind === 'check' ? checkBefore(key, node.place, checkOdds(s, run, node.skill)) : checkBefore(key, '', 'likely') }] };
    run.dialogue[i] = d;
  }
}

/** "the jammed winch" from a curio's name ("Jammed winch"); with no name, "this". */
export const checkBefore = (key: string, place: string, odds: OddsWord): string => { const c = place ? `the ${place.charAt(0).toLowerCase()}${place.slice(1)}` : 'this'; const t = hashPick(key, CHECK_BEFORE[odds]).replace('{c}', c); return t.replace(/(^|[.?!] )([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase()); }; // point 1161: a sentence's start, mid-line too

/** D-0599: a merc as the squad calls it: the first name, the full name when a squadmate shares it */
export function callName(s: GameState, squad: readonly string[], id: string): string {
  const name = findUnit(s, id)?.name ?? id, f = name.split(' ')[0]!;
  return squad.some(x => x !== id && (findUnit(s, x)?.name ?? '').split(' ')[0] === f) ? name : f;
}
/** a once-a-quest battle item (Healing draught, Smelling salts) a node's facts say was used up there */
const usedUp = (f: NodeFacts): { unit: string; item: string }[] => (f.items ?? []).filter(x => BATTLE_ITEM[x.item]?.effect === 'draught' || BATTLE_ITEM[x.item]?.effect === 'salts');
/** D-0599: a node speaks after it when it is one of the run's speaking nodes (D-0358), a merc went down there, a check failed or a
 *  once-a-quest item was used up (designer 2026-11-20: items commented on "esp. when they trigger"). */
export const speaksAfter = (s: GameState, run: Run, f: NodeFacts): boolean =>
  speakingNodes(s.seed, run.quest).includes(f.index) || !!f.down?.length || f.kind === 'check' || !!usedUp(f).length; // point 312: every check
/** two facts records alike (the real node played as foreseen) */
const same = (a: NodeFacts | undefined, b: NodeFacts | undefined): boolean => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);

/**
 * D-0599: the stock lines after a node, keyed by what happened there, hashed (no rng). `by`: who says it: 'self' the merc the fact
 * is about, 'mate' a living squadmate (to them, {n} their first name), 'any' a living merc. Flavor only (D-0467).
 */
export const AFTER: Record<string, { by: 'self' | 'mate' | 'any'; lines: readonly string[] }> = {
  down: { by: 'mate', lines: ['{n}! Stay with me!', 'Get up, {n}!', "Easy, {n}. I've got you.", "{n}'s down! Cover them!", 'Breathe, {n}. Just breathe.'] },
  hurt: { by: 'self', lines: ['That one went deep.', "Ow. That'll scar.", "I'm hurt. I can still walk.", 'That really hurts.', 'Somebody hold this shut.'] },
  // FT-074: no pronoun for a foe (the boss may be a man, a woman or a beast; foeLook)
  killer: { by: 'self', lines: ["Got the big one! It's over.", "That's the one we came for.", 'Their leader is down.', 'Done. That was the last of them.', 'Is that one finished? Good.'] },
  close: { by: 'self', lines: ['That was too close.', 'I nearly died there.', 'That nearly had me.', 'I need a minute.', 'My hands are shaking.'] },
  top: { by: 'mate', lines: ['{n}, save some for us!', '{n}, you took most of them!', '{n} did half the work there.', 'Nice work, {n}.', 'Where did you learn that, {n}?'] },
  flawless: { by: 'any', lines: ['Not a scratch on us.', 'Nobody hurt? Good.', 'That was easy.', 'Was that all of them?', 'Barely broke a sweat.'] },
  quick: { by: 'any', lines: ['That was quick.', 'Over before it started.', 'Is that all of them?', 'Barely broke a sweat.', 'Quick work. Good.'] }, // D-1103 point 1176
  slow: { by: 'any', lines: ['That took forever.', 'My arms are dead.', 'They just kept coming.', 'Finally. That dragged on.', "Long fight. I'm spent."] },
  win: { by: 'any', lines: ['Still standing. Good.', "That's that.", 'On we go.', 'Not bad at all.', 'Keep moving.'] },
  cut: { by: 'any', lines: ['Get back!', 'Fall back, now!', 'Out! Everyone out!', 'Pull back!', 'Run!'] },
  // D-1156 (the designer: "it feels a bit samey"): a check's lines by its odds, eight each: a pass as expected or a long shot made, a fail
  // at long odds or a sure thing missed
  pass: { by: 'self', lines: ['That should do it.', 'There we go.', 'Easy enough.', 'Done. Move on.', 'Told you I could.', 'Nothing to it.', "Right. That's done.", 'Good. Next.'] },
  passLucky: { by: 'self', lines: ["I can't believe that worked.", 'Did that just work?', 'Ha! Lucky me.', "Don't ask me how.", 'Well, would you look at that.', 'I got it? I got it!', "Pure luck. I'll take it.", 'Never doing that again.'] },
  fail: { by: 'self', lines: ["That didn't work.", 'Well, that went badly.', 'Sorry. I messed that up.', "Don't look at me like that.", 'Blast it all.', 'I knew it. Too hard.', 'Worth a try, I guess.', 'Not my kind of work.'] },
  failShock: { by: 'self', lines: ['How did I miss that?', 'That should have worked.', "I don't get it. That was easy.", 'Ugh. Stupid mistake.', 'Nobody saw that, right?', 'My hands slipped. Sorry.', 'I had it. I really did.', 'Not like me at all.'] },
  ends: { by: 'self', lines: ["That's as far as we go.", 'No way through. We turn back.', "I'm sorry. That's the end of it.", "It's no use. We're done.", 'That ends it, then.', "We can't get past. Turn around.", 'Back the way we came, then.', "That's it. We go home."] },
  // D-1103 point 1155: the fight's moment (quest/moments.ts); a ward or a save is answered by the merc it saved, to its giver ({n})
  felled: { by: 'self', lines: ['All at once! Did you see that?', 'One swing, and down they went.', 'That worked better than I hoped.', 'Who wants to be next?', 'Ha! Down together.'] },
  sweep: { by: 'self', lines: ['Caught a few of them at once.', 'Nice of them to bunch up.', 'That one hit them all.', 'Keep them close together for me.', 'One swing, plenty of bruises.'] },
  ward: { by: 'mate', lines: ['Thanks for the cover, {n}.', '{n}, that blow was meant for me. Thanks.', 'I owe you one, {n}.', 'Good timing, {n}.', 'I felt that ward, {n}. Thank you.'] },
  save: { by: 'mate', lines: ['{n}, you pulled me back.', 'Thanks, {n}. I was nearly gone.', "I'd be dead without you, {n}.", 'Good hands, {n}. Thank you.', 'That came just in time, {n}.'] },
  crit: { by: 'self', lines: ['Right where it hurts.', 'One clean hit. Done.', 'One blow. That was all it took.', 'Did you see that hit?', 'Perfect. Just perfect.'] },
  streak: { by: 'mate', lines: ['{n}, leave some for us!', '{n} took down half of them.', 'How many was that, {n}?', 'Remind me never to cross you, {n}.', '{n} was everywhere.'] },
  dot: { by: 'self', lines: ['Finally. That one gave up.', 'That one took a while to drop.', 'Knew that would work in the end.', 'Slow, but it worked.', 'Down at last.'] },
  last: { by: 'self', lines: ['Last one. I can rest now.', 'Got the last of them. Barely.', 'That was the last one, right?', "I'm done. So are they.", 'Finished it. Help me up.'] },
  critHit: { by: 'self', lines: ['Right where it hurts.', 'Did you see that hit?', 'Perfect. Just perfect.', 'Found the gap in their guard.', 'That one landed clean.'] }, // point 1162: a crit that did not fell
  foecrit: { by: 'self', lines: ['Ow! That one found the gap.', 'Lucky hit. It won\'t happen twice.', 'Where did that come from?', 'That went right through me.', 'Ugh. Right in the ribs.'] },
  brink: { by: 'self', lines: ["I'm still standing. Just.", "I nearly didn't make that one.", 'One more hit and I was done.', 'Never let me fight like that again.', 'Someone help me up. Please.'] },
  blow: { by: 'self', lines: ['That hit nearly put me down.', 'I felt that one in my teeth.', 'What a hit. Still standing.', "I'm fine. Mostly.", 'That one rattled me.'] },
  // designer 2026-11-20: a packed battle item took effect, said by its carrier
  item: { by: 'self', lines: ['Good thing I packed this.', 'Knew that would come in handy.', 'Glad I brought that along.', 'That kit paid for itself.', 'Told you it was worth packing.'] },
};
/** D-1156: a check's after table by how it went against its odds: a pass at unlikely or worse is lucky, a fail at likely or better a shock */
export function checkLine(s: GameState, run: Pick<Run, 'squad' | 'quest' | 'items'>, f: NodeFacts): 'pass' | 'passLucky' | 'fail' | 'failShock' | 'ends' {
  if (f.ends) return 'ends';
  const at = ODDS_WORDS.indexOf(checkOdds(s, run, f.skill as SkillName));
  return f.passed ? (at >= 3 ? 'passLucky' : 'pass') : at <= 1 ? 'failShock' : 'fail';
}
/** One or two stock bubbles for a node's facts (a fact's merc gone, or no squadmate to say it, passes it to the next). A death or a
 *  down comes first; a once-a-quest item used up after the boss's killer, an item that just fired (a bomb, a poison) after the top hitter. */
export function stockAfter(s: GameState, run: Run, f: NodeFacts): SpeechLine[] {
  const alive = run.squad.filter(id => findUnit(s, id)), key = `${s.seed}:${run.quest.id}:${f.index}`;
  const name = (id: string): string => callName(s, run.squad, id);
  // [the fact's table, the merc it is about, who must say it (a ward's or a save's: the merc it saved)]
  const mo = f.moment, table = mo?.kind === 'crit' && !mo.fell ? 'critHit' : mo?.kind, moment: [string, string, string?][] = mo ? [mo.to ? [table!, mo.unit, mo.to] : [table!, mo.unit]] : [];
  const facts: [string, string, string?][] = f.kind === 'check' ? [[checkLine(s, run, f), f.actor ?? '']]
    : f.outcome === 'wipe' || f.outcome === 'stall' ? (f.down ?? []).map(d => ['hurt', d.unit] as [string, string]).concat([['cut', '']])
    : [
      ...(f.down ?? []).flatMap((d): [string, string][] => [['down', d.unit], ['hurt', d.unit]]),
      ...(f.killer ? [['killer', f.killer] as [string, string]] : []), ...moment, ...usedUp(f).map(x => ['item', x.unit] as [string, string]),
      ...(f.close && !(mo?.kind === 'brink' && mo.unit === f.close.unit) ? [['close', f.close.unit] as [string, string]] : []), // point 1162: the brink says it
      ...(f.top && (f.top.share >= 0.5 || !f.down?.length) ? [['top', f.top.unit] as [string, string]] : []),
      ...(f.items ?? []).filter(x => !usedUp(f).includes(x)).map(x => ['item', x.unit] as [string, string]),
      ...(f.flawless ? [['flawless', ''] as [string, string]] : []), ...(f.slow ? [['slow', ''] as [string, string]] : []), ...(f.quick ? [['quick', ''] as [string, string]] : []), ['win', ''],
    ];
  const out: SpeechLine[] = [], max = alive.length === 1 ? 1 : P.ai.dialogueReplies, said = new Set<string>();
  for (const [kind, about, must] of facts) {
    if (out.length >= max) break;
    const t = AFTER[kind]!, k = `${key}:${kind}:${about}`;
    const mates = alive.filter(id => id !== about && !out.some(o => o.speaker === id));
    const speaker = must ? (alive.includes(must) && alive.includes(about) && !out.some(o => o.speaker === must) ? must : '')
      : t.by === 'self' ? (alive.includes(about) && !out.some(o => o.speaker === about) ? about : '')
      : t.by === 'mate' ? (alive.includes(about) ? mates[hash(k) % Math.max(1, mates.length)] ?? '' : '')
      : alive.filter(id => !out.some(o => o.speaker === id))[hash(k) % Math.max(1, alive.length - out.length)] ?? '';
    if (!speaker || said.has(kind) || (kind === 'win' && out.length)) continue; // the plain win only when nothing else was said
    said.add(kind);
    out.push({ speaker, text: hashPick(k, t.lines).replace('{n}', name(about)) });
    if (kind === 'win' || kind === 'flawless' || kind === 'slow' || kind === 'quick' || kind === 'cut') break; // the plain closers stand alone
  }
  return out;
}

/**
 * D-1072 (designer: "make the "quets reward" comment varies much more, like the "end of week" comment. it should comment on the quest
 * randomly, for example: reward, who dealt the most damage, the boss, the reward (all), the reward (partial), injury, took a lot of
 * damage, battle items bougth and useful, battle items bought and not useful, etc etc."): each merc alive at the end talks about one
 * thing the run really did, dealt per merc (hashed), no two mercs the same topic and at most one on the purse. The departure call
 * writes the line to that topic; the stock line is the topic's. Flavor only (D-0467).
 */
export type EndTopic = 'bossEasy' | 'bossHard' | 'bossLost' | 'top' | 'tank' | 'hurt' | 'close' | 'full' | 'part' | 'none' | 'find' | 'itemGood' | 'itemIdle' | 'itemHurt'
  | 'checkPass' | 'checkFail' | 'win' | 'costly' | 'fail' | 'retreat' | 'moment';
export interface EndTalk { topic: EndTopic; about: string; words: string } // about: the merc the fact is about ('' none); words: the topic for the AI
/** a topic's stock lines: `self` said by the merc it is about, `mate` by another ({n} their first name) */
const END_LINES: Record<EndTopic, { self?: readonly string[]; mate?: readonly string[] }> = {
  // D-1075 (designer: "comment when the boss was felled easily, when felled with difficulty, when failed")
  bossEasy: { self: ['That boss was all talk.', 'Their leader went down fast.', 'Easier than I thought.', 'One clean blow and done.', 'Was that really their boss?'],
    mate: ['{n} made that boss look easy.', '{n} dropped their leader fast.', 'Their boss never stood a chance.', 'That was quick work, {n}.', 'Drinks for {n} tonight.'] },
  bossHard: { self: ['That boss nearly had me.', 'Their leader fought hard.', 'I finished it, just barely.', "I'll feel that fight for a week.", 'Hardest blow I ever landed.'],
    mate: ['{n} finished the boss. Barely.', 'That boss almost won.', 'Good thing {n} landed that last blow.', 'I thought we had lost that one.', '{n}, you look worse than the boss.'] },
  bossLost: { self: ['Their boss was too strong.', "We weren't ready for their leader.", 'That boss beat us fair.', 'Next time, their leader falls.', 'I hate losing to that one.'] },
  top: { self: ['I did most of the fighting.', 'My arm is tired from all that.', 'I kept them busy.', 'I lost count of them.', 'Good day for my blade.'],
    mate: ['{n} carried that fight.', '{n} did half the work.', "I barely got a swing in. {n}'s fault.", 'Where did {n} learn to fight like that?', 'Stay near {n} next time.'] },
  tank: { self: ['They all came for me.', "I'll feel every hit tomorrow.", 'I soaked up the worst of it.', 'Somebody had to stand in front.', 'My shield arm is numb.'],
    mate: ['{n} took the hits for us.', 'Thank {n} for standing in front.', '{n} held the line.', 'Buy {n} a drink. They earned it.', '{n} took a beating for us.'] },
  hurt: { self: ['This wound is going to scar.', 'I need the healer first thing.', "Walk slower. I'm hurt.", 'It hurts to breathe.', "I'll live. Probably."],
    mate: ['Lean on me, {n}.', 'Get {n} to the healer.', '{n} needs rest, not a lecture.', 'Easy, {n}. Almost home.', "Hang on, {n}. We're close."] },
  close: { self: ['I nearly died back there.', 'My hands are still shaking.', 'Too close. Far too close.', "I thought that was the end of me.", 'I owe someone my life.'],
    mate: ['We nearly lost {n}.', '{n} was this close to the grave.', "Don't scare me like that, {n}.", '{n}, you look half dead.', 'Keep {n} out of the front for a while.'] },
  full: { self: ['Heavy purse this time.', 'Every coin they promised.', "Now that's a payday.", 'Good haul. I am buying.', 'The client paid in full.'] },
  part: { self: ['Only part of the pay.', 'Lighter purse than promised.', 'Could have earned more.', 'Half a payday is still a payday.', 'We left coin on the table.'] },
  none: { self: ['Not a coin to show for it.', 'All that for nothing.', 'No pay this time.', 'Empty purse, sore feet.', "We'll earn it next time."] },
  find: { self: ['Wait till they see what we found.', 'Good find out there.', 'We are bringing something back.', 'Worth the trip for that alone.', 'Lucky find, that one.'] },
  itemGood: { self: ['Glad I packed that.', 'That kit saved our necks.', 'Best thing I brought.', 'Packing that was the right call.', 'It worked just as promised.'] },
  // the designer 2026-12-21: a merc who packed the Smelling salts or the Padded jack and got hurt anyway
  itemHurt: { self: ['So much for my kit.', 'I packed for this and still got hurt.', "My kit didn't keep me standing.", 'Got hurt anyway. Some help that was.', 'Next time I pack something sturdier.'] },
  itemIdle: { self: ['Carried that thing for nothing.', 'Never even needed my kit.', 'Wasted a pack slot there.', 'Next time I pack lighter.', 'Should have brought something else.'] },
  checkPass: { self: ['That trick on the way paid off.', 'Told you I could manage it.', 'Easy work on the road.', 'You can thank me later.', 'Not bad, if I say so.'],
    mate: ['Nice work back there, {n}.', '{n} got us through that.', 'Good thing {n} came along.', '{n} knew just what to do.', 'Clever, {n}. Very clever.'] },
  checkFail: { self: ['I messed up on the way.', 'Sorry about that slip.', "Don't remind me about the road.", 'I should have done better.', 'That one is on me.'],
    mate: ["Don't worry about it, {n}.", "{n}, we'll practise that.", 'We all slip sometimes, {n}.', 'Shake it off, {n}.', '{n} will get it next time.'] },
  win: { self: ['We earned this one.', 'Good work, all of you.', 'That went well.', 'Home, then.', 'Not bad for a day.'] },
  costly: { self: ['We won. It cost us.', 'That cost us too much.', 'We won, but it hurt.', 'I just want to go home.', 'Not the clean win I wanted.'] },
  fail: { self: ["We weren't ready.", 'That could have gone better.', 'Next time.', 'We messed that one up.', 'Back to training, then.'] },
  retreat: { self: ['At least we got out.', 'That was the right call.', 'We had to get out of there.', 'Not today, then.', "I'm just glad we're alive."] },
  // D-1103 point 1155: a fight's moment, by the merc who did it or to them
  moment: { self: ['Did you see that back there?', "I'll be telling that one for weeks.", 'Not bad, if I say so.', 'That one felt good.', 'Still shaking from that fight.'],
    mate: ['{n} was something else out there.', 'Did you all see {n} back there?', "I won't forget what {n} did.", 'Tell the others about {n}.', '{n} turned that fight.'] },
};
const PURSE = new Set<EndTopic>(['full', 'part', 'none']);

/** D-1072: what each merc alive at the end talks about on the Reward screen (from the run as foreseen, which is the real run, D-0730). */
export function endTalk(s: GameState, run: Run): Record<string, EndTalk> {
  const f = run.foreseen, nodes = f?.nodes ?? run.facts ?? [], result = f?.result ?? run.result ?? 'win';
  const downs = nodes.flatMap(n => n.down ?? []);
  const alive = run.squad.filter(id => findUnit(s, id));
  const name = (id: string): string => callName(s, run.squad, id);
  const most = (xs: string[]): string => { const c: Record<string, number> = {}; for (const x of xs) c[x] = (c[x] ?? 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; };
  const fights = nodes.filter(n => n.kind === 'fight'), bossFight = fights.find(n => { const q = run.quest.nodes[n.index]; return q?.kind === 'fight' && q.boss; });
  const killer = bossFight?.killer ?? '', bossHard = !!bossFight && (!!bossFight.down?.length || !!bossFight.close || !!bossFight.slow);
  // E-0468's blind judge: a topic from a fight the call never shows credited the wrong merc ("you hit hard early") or a blow nobody saw;
  // the most fighting, the blows and the moments are the shown fights' (those that speak after)
  const shown = fights.filter(n => speaksAfter(s, run, n));
  const top = most(shown.flatMap(n => (n.top ? [n.top.unit] : []))), tank = most(shown.flatMap(n => (n.tank ? [n.tank] : [])));
  const close = fights.flatMap(n => (n.close ? [n.close.unit] : []))[0] ?? '';
  const hurt = [...new Set(downs.map(d => d.unit))];
  const injury = (u: string): string => downs.filter(d => d.unit === u).map(d => injuryWords(d.injury)).find(Boolean) ?? 'a wound'; // no star: the model never sees a number
  const placeOf = (n: NodeFacts): string => { const q = run.quest.nodes[n.index], p = q?.kind === 'check' ? q.place : ''; return p ? p.charAt(0).toLowerCase() + p.slice(1) : `${n.skill ?? 'hard'} work`.toLowerCase(); }; // in-world words, never "check" (the designer: immersion)
  const checks = nodes.filter(n => n.kind === 'check' && n.actor), gold = f?.gold ?? (run.banked.gold > 0 ? 'part' : 'none'), finds = f?.finds ?? [];
  const item = (u: string): { name: string; good: boolean; guard: boolean } | null => {
    const id = run.items?.[u], d = id ? BATTLE_ITEM[id] : undefined;
    if (!d) return null;
    const a = answers(s, run.quest, d, u);
    // D-1103 point 1038 (the designer: "merc keep saying padded jack does nothing"): an always-on item pays off by being worn through a
    // fight (the Whetstone's damage, the Padded jack's HP), the Climbing rope by any check the squad took (point 1583); it is never "spent"
    const worn = (d.effect === 'whetstone' || d.effect === 'jack') ? fights.length > 0 : d.effect === 'rope' ? checks.length > 0 : false;
    return { name: d.name, guard: d.effect === 'salts' || d.effect === 'jack', good: worn || !!run.spent?.[u] || nodes.some(n => n.items?.some(x => x.unit === u)) || a.counters.length + a.helps.length > 0 };
  };
  const end: EndTopic = result === 'win' ? (hurt.length ? 'costly' : 'win') : result === 'retreat' ? 'retreat' : 'fail';
  const how: Record<string, string> = { win: 'how the quest went', costly: 'winning at a cost', fail: 'how the quest went wrong', retreat: 'pulling back alive' };
  // every topic the run offers: [topic, about, words for the model]
  const all: [EndTopic, string, string][] = [
    ...(killer ? [[bossHard ? 'bossHard' : 'bossEasy', killer, `${name(killer)} felling the boss, ${run.quest.bossName}, ${bossHard ? 'after a hard fight' : 'easily'}`] as [EndTopic, string, string]] : []),
    ...(bossFight && bossFight.outcome !== 'win' ? [['bossLost', '', `losing to the boss, ${run.quest.bossName}`] as [EndTopic, string, string]] : []),
    ...(top ? [['top', top, `${name(top)} doing most of the fighting`] as [EndTopic, string, string]] : []),
    ...(tank && tank !== top ? [['tank', tank, `${name(tank)} standing in front, taking the blows`] as [EndTopic, string, string]] : []),
    ...hurt.map((u): [EndTopic, string, string] => ['hurt', u, `${name(u)}'s injury (${injury(u)})`]),
    ...(close && !hurt.includes(close) ? [['close', close, `${name(close)} nearly dying`] as [EndTopic, string, string]] : []),
    [gold, '', gold === 'full' ? 'bringing home the full purse' : gold === 'part' ? 'bringing home only part of the purse' : 'coming home with no gold'],
    ...(finds.length ? [['find', '', `what they found: ${finds.join(', ')}`] as [EndTopic, string, string]] : []),
    // E-0468 audit class 9: the verb follows what rode on it (a prize won or lost there; a hazard got past or not)
    ...checks.map((n): [EndTopic, string, string] => { const q = run.quest.nodes[n.index], prize = q?.kind === 'check' && q.prize ? prizeWords(q.prize) : '';
      return [n.passed ? 'checkPass' : 'checkFail', n.actor!, prize ? `${name(n.actor!)} ${n.passed ? 'winning' : 'losing'} ${prize} at the ${placeOf(n)}` : `${name(n.actor!)} ${n.passed ? 'getting past' : 'failing at'} the ${placeOf(n)} on the way`]; }),
    // D-1103 point 1155: each fight's moment, but a huge blow taken (that one is the hurt merc's own, as close and hurt are)
    ...shown.flatMap((n): [EndTopic, string, string][] => (n.moment && n.moment.kind !== 'blow' && n.moment.kind !== 'foecrit' ? [['moment', n.moment.unit, `how ${momentWords(n.moment, name, run.quest.bossName)}`]] : [])),
    // D-1103 point 2036 (the designer: "why does merc say weird things like 'back in the fort, i want my chair' when returning?"): no
    // "what they want back at the fort" topic; every end line is about the run (a raid is fought in the fort: there is no coming back)
    [end, '', how[end]!],
  ];
  const out: Record<string, EndTalk> = {}, taken = new Set<string>();
  for (const id of alive) {
    const mine = item(id);
    // the designer 2026-12-21: the salts or the jack packed against harm, and the merc got hurt anyway (an injury on the run)
    const kit: EndTopic | null = !mine ? null : mine.guard && hurt.includes(id) ? 'itemHurt' : mine.good ? 'itemGood' : 'itemIdle';
    const kitWords = kit === 'itemHurt' ? 'not keeping them from getting hurt' : kit === 'itemGood' ? 'paying off' : 'not being needed';
    const opts = [...all, ...(mine && kit ? [[kit, id, `the ${mine.name} they packed ${kitWords}`] as [EndTopic, string, string]] : [])]
      // E-0468 audit class 4: a stat topic (the most damage, the most hits) or a fight's moment is a squadmate's to say, never its merc's own (14 of 17 went wrong)
      .filter(([t, about]) => !taken.has(`${t}:${about}`) && !(PURSE.has(t) && [...taken].some(k => PURSE.has(k.split(':')[0] as EndTopic))) && !((t === 'top' || t === 'tank' || t === 'moment') && about === id)
        && (about === id ? !!END_LINES[t].self : about ? !!END_LINES[t].mate : true));
    const [topic, about, words] = opts[hash(`${s.seed}:${run.quest.id}:${id}:endtopic`) % opts.length] ?? [end, '', how[end]!]; // none left: the run's outcome again
    taken.add(`${topic}:${about}`);
    out[id] = { topic, about, words };
  }
  return out;
}
/** the topic's stock line for a merc (a line in `used` passes to the table's next, so a squad never says the same twice) */
function stockEnd(s: GameState, run: Run, unit: string, t: EndTalk, used: Set<string>): string {
  const set = END_LINES[t.topic], xs = (t.about && t.about !== unit ? set.mate : set.self) ?? set.self ?? set.mate!;
  const at = hash(`${s.seed}:${run.quest.id}:${unit}:reward`) % xs.length, n = t.about ? callName(s, run.squad, t.about) : '';
  return xs.map((_, i) => xs[(at + i) % xs.length]!.replace('{n}', n)).find(l => !used.has(l)) ?? xs[at]!.replace('{n}', n);
}
/** the run ended as foreseen: the same result after the same nodes, the last node as foreseen */
export const asForeseen = (run: Run): boolean => !!run.foreseen && run.result === run.foreseen.result && run.at === run.foreseen.at && same(run.facts?.at(-1), run.foreseen.nodes.at(-1));

/** A merc's Reward comment: the departure call's end line when the run ended as foreseen, else the stock line for its topic (D-1072);
 *  none for a merc who died or a run still going. Flavor only (D-0467). */
export function rewardComment(s: GameState, run: Run, unit: string): string | null {
  if (!run.result || !run.squad.includes(unit)) return null;
  const c = run.comments?.[unit], fore = asForeseen(run);
  if (fore && c?.end) return c.end;
  const talk = endTalk(s, run), used = new Set<string>();
  for (const id of run.squad.filter(x => talk[x])) { const l = stockEnd(s, run, id, talk[id]!, used); if (id === unit) return l; used.add(l); }
  return null;
}

/** D-1159: the face the AI gave a merc's Reward comment, while that line is the one shown (rewardComment); null: the screen's rule picks it. */
export function rewardFace(s: GameState, run: Run, unit: string): string | null {
  const c = run.comments?.[unit];
  return c?.end && c.face && rewardComment(s, run, unit) === c.end ? c.face : null;
}

/**
 * D-0540, D-0600: the Base report's stock lines (the designer, 2026-11-10: "preferably the dialogue should comment on some of those";
 * 2026-11-14: "it should comment on more"), keyed by the note a speaker speaks of; flavor only (D-0467): the facts are on its face.
 */
const REPORT_LINES: Record<NoteKind, readonly string[]> = {
  death: ['We lost a good one.', 'I keep looking for them.', "I can't believe they're gone.", 'I miss them already.', "I don't want to talk about it."],
  left: ["They didn't even say goodbye.", 'They just walked out.', 'Can you blame them?', "Well, they're gone.", 'Gone without a word.'],
  leveled: ['I feel sharper already.', 'Moved up at last.', "I've learned a thing or two.", 'Ready for more.', 'Watch what I can do now.'],
  held: ["I just don't feel like it.", "My heart's not in it.", 'Give me a reason to try harder.', 'I know I can do better.', 'Cheer me up first.'],
  hurt: ['My ribs are killing me.', 'Stitch me up, please.', "That'll leave a scar.", 'Not my best week.', 'Someone get me a bandage.'],
  healed: ["I'm back on my feet.", 'It stopped hurting at last.', 'Finally out of that bed.', 'I can work again.', 'All healed up. Thanks.'],
  rung: ['People in town know us now.', 'The company is moving up.', 'Folk tip their hats at us.', "We're somebody now.", 'Word of us is spreading.'],
  ticket: ['Look what we brought back!', 'Found something worth keeping.', 'Come see what we found!', 'Not a bad haul.', 'Lucky find, that one.'],
  rich: ["Now that's a payday.", 'Heavy purse this week.', "Good haul. I'm buying.", 'We should do that again.', 'The coin was good this time.'],
  skill: ['Getting good at this.', "I'm getting faster at this.", "I'm finally getting it.", 'Did you see that?', 'I did better this week.'], // D-0543
  win: ['We earned this one.', 'Good work, all of you.', 'That went well.', 'I could use a drink.', 'Easy money.', 'Home, then.'],
  loss: ['We messed that one up.', 'Next time.', 'That could have gone better.', 'At least we got out.', 'I need a rest.', "We weren't ready."],
  // D-1103 point 2857: a hard or nightmare quest, won or lost (true of an easy win and of a raid at home too)
  hardWon: ["That was no easy job.", 'They said it would be hard. We won anyway.', 'Give us more like that.', 'Who else would take a job like that?', 'Easy jobs are boring anyway.', 'Can the next one be easy, please?',
    "I'll be talking about this one for a while.", 'We won that. Us!', 'See? We can do the hard ones.', "I'd do it again. Not tomorrow, though."],
  hardLost: ['That one was too hard for us.', 'Can we take an easier one next time?', 'I knew that job was trouble.', 'Who picked that job?', "We're not ready for jobs like that.", 'That was a bad idea.',
    'Why do we take jobs like that?', 'We need to train more before the next hard one.', 'Nobody can say we did not try.', "I'm staying in bed tomorrow."],
  // D-1103 point 1517 (the designer: "a merc/thrall should comment the week they joined"): the newcomer's own first words, a merc's and a thrall's
  joined: ['Glad to be here.', 'So this is the company.', 'Where do I put my things?', 'I will pull my weight.', 'New faces. Good.', 'Point me at the work.'],
  joinedThrall: ['So this is where I am now.', 'I will do as I am told.', 'Not where I thought I would end up.', 'Fine. I am here.', 'Where do they want me?', 'I will keep my head down.'],
  newcomer: ['A new face at supper.', 'Someone show the new one around.', 'Welcome aboard.', 'One more for the bunks.', 'Let us see what they can do.'], // D-1103 point 1493: the company speaks of its newcomer
  built: ['Look at the new place!', 'Smells of fresh timber.', 'The base keeps growing.', 'Good work on the building.', 'More room for all of us.'],
  raised: ['The place looks better already.', 'Good work on the building.', 'The base keeps growing.', 'That was worth the coin.', 'Bigger and better.'], // D-1103 point 768
  tie: ['Funny how people change.', 'Did you hear about us?', 'Things are different between us now.', 'I did not see that coming.', 'Some news of my own this week.'], // D-1103 point 769
  hungry: ['When do we eat?', "I'm starving.", "We're running low on everything.", 'Water, anyone?', 'A little comfort would be nice.'],
  demoted: ['I used to be better than this.', "I've lost my edge.", 'I can feel myself slipping.', 'This place is wearing me down.', 'I need a better week than this.'],
  sank: ['I feel low today.', 'Everything feels heavy.', 'Leave me be today.', "I don't feel like talking.", 'Something has to change.'],
  cheered: ['Good week, all round.', 'I feel like singing.', "Life's not so bad.", 'Spirits are high!', 'I could get used to this.'],
  trained: ['All that practice paid off.', 'I finally got it.', 'Learned it the hard way, but I learned it.', 'My teacher says I can stop now.', 'Better than I was last week.', 'That lesson was worth it.'], // D-1103 point 1533
  taught: ["They're getting there.", 'Slow, but they listen.', 'Teaching is harder than doing it.', 'Not bad for a beginner.', 'From the top again tomorrow.', 'One more week and they have it.'], // D-1103 point 1543: a Trainer's week
  lesson: ['I learned something today.', 'My teacher is hard on me.', 'Practice, practice.', "It's starting to make sense.", 'Again tomorrow.'],
  loan: ['Weird, working for strangers.', 'They paid all right.', 'Glad to be back.', 'They worked me hard out there.', 'Good to see home.', // D-1103 point 1438
    'Their food was worse than ours.', 'Nobody there knew my name.', 'I hope the coin was worth it.', 'Rented out like a mule.', 'Their foreman never stopped shouting.', 'A week of somebody else\'s chores.', 'Learned a trick or two over there.'],
  patient: ['The bed is soft at least.', "I'm healing.", 'Let me sleep.', 'Better every day.', 'The healer has cold hands.'],
  idle: ['Nothing to do again.', 'I counted the ceiling beams.', 'Give me a job.', 'A quiet week.', "I'm getting bored."],
  work: ['Honest work.', 'My back aches.', 'So much to do this week.', 'The work got done.', 'My hands are sore.'],
  // D-0629, D-0630: plain lines for the new things to talk about (D-0621)
  shortage: ["We're out of it. Now what?", 'Who used the last of it?', 'Nothing left in the store.', "We can't work like this.", 'Somebody needs to buy more.'],
  runout: ["We're running low.", "That won't last much longer.", 'Better buy more soon.', 'The store looks thin.', 'We should stock up.'],
  request: ['Job done for the client.', 'They paid on time, at least.', "That's the order filled.", "Good. That one's off the list.", 'Another customer happy.'],
  eventOver: ['Back to normal, then.', 'Well, that is over.', 'That was quite a stretch.', 'Things can settle down now.', 'Feels strange now it is done.', 'Back to the usual, I suppose.'], // D-1103 point 1527
  event: ['What a week that was.', 'Did you hear what happened?', 'Strange week, this one.', 'Well, that was something.', 'Everyone was talking about it.'],
  season: ["The season's turning.", "Weather's changing again.", 'New season already?', 'Time goes fast here.', 'Feels different out there.'],
  escaped: ['They got away.', 'Somebody left a door open.', 'Gone, just like that.', 'We should have watched closer.', 'No sign of them anywhere.', 'One less mouth to feed, I suppose.'], // D-1103 point 1394
  stall: ['First batch done. Not bad.', 'Made something new this week.', 'Never made one of those before.', 'Took a few tries, but it works.', 'Now we know how to make it.'], // D-1103 point 1294; point 1432: no Market in the line
  taste: ['Something new this week. Nice.', "Now that's a change.", 'Where did this come from?', 'I could get used to this.', 'Finally, something different.'], // D-1103 point 1183
  enjoy: ['Little things make the week.', 'That was nice.', 'I needed that.', 'Small comforts.', 'Good stuff, this.'],
  rare: ['Did you see the new one?', 'That one looks special.', 'We got lucky there.', "Now that's a find.", "I've got a good feeling about that one."],
};
const reportKey = (seed: number, week: number, unit: string): string => `${seed}:${week}:${unit}:report`;
/** D-0540: a unit's stock line for a note (hashed per seed, week and unit, so a reload shows the same); a line in `used` is passed
 *  over for the table's next, so two units in one report never say the same. */
export function reportComment(seed: number, week: number, unit: string, kind: NoteKind, used: ReadonlySet<string> = new Set()): string {
  const xs = REPORT_LINES[kind], at = hash(reportKey(seed, week, unit)) % xs.length;
  return xs.map((_, i) => xs[(at + i) % xs.length]!).find(l => !used.has(l)) ?? xs[at]!;
}

/** D-0590: a report line's speaker, its line, why it was said in a few words and what it speaks of (the face's mood; D-0607: 'held' is the warning). */
export interface ReportTalk { unit: string; line: string; why: string; about?: NoteKind; face?: string } // face: D-0627, the AI's pick with its line
/**
 * D-0590, D-0600: the report's comments, the week's notes (week/notes.ts) in order: each speaker's AI line when it has landed (D-0320),
 * else its stock line, with the same reason either way. D-1180: the screen shows them in their topic sections (week/topics.ts
 * reportSections), under the facts, so the reason is the section itself. Flavor only (D-0467).
 */
export function reportTalk(r: WeekReport): ReportTalk[] {
  // D-1180: a merc may speak in two sections, so its AI line is the one asked for this note (its unit and its reason)
  return (r.notes ?? []).map(n => { const b = r.bubbles.find(x => x.unit === n.unit && (x.about == null || x.about === n.why)); return { unit: n.unit, line: b?.line ?? n.line, why: n.why, about: n.kind, ...(b?.face ? { face: b.face } : {}) }; });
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
  brash: ["Name's {n}.", "Yeah, I'm {n}."], warm: ["Hi! I'm {n}.", 'Call me {n}!'], timid: ["Um, I'm {n}.", "I'm {n}, if that's all right."],
  dry: ['{n}. That\'s me.', "I'm {n}."],
} as const;
const VOICE: Partial<Record<Telling, keyof typeof OPENER>> = {
  Proud: 'brash', Cruel: 'brash', Wrathful: 'brash', Reckless: 'brash', Stubborn: 'brash', Brave: 'brash', Zealous: 'brash',
  Lustful: 'warm', Gregarious: 'warm', Kind: 'warm', Fickle: 'warm', Deceitful: 'warm', Greedy: 'warm',
  Craven: 'timid', Quiet: 'timid', Humble: 'timid', Chaste: 'timid',
};
/** D-0610: what a unit offers, by its best skill (a fighter's combat skill first), in plain words. */
const HOOK: Record<SkillName, readonly string[]> = {
  Melee: ['Need someone up front? I hit hard.', "I fight up close. I'm pretty good at it."],
  Ranged: ["I'm a good shot.", 'I stay at the back and shoot.'],
  Magic: ['I know some battle magic.', 'Need a spell in a fight? I have plenty.'],
  Spirit: ['I can heal people, a little.', "Spirits help me in a fight. It's hard to explain."],
  Nature: ['Hear you need someone good with plants?', 'I can grow just about anything.'],
  Athletics: ["I'm fast, and I can climb.", "I'm good at climbing things."],
  Mining: ['Got rock that needs breaking? I dig.', "I'm good with a pick."],
  Cooking: ['Hungry? I cook a fine stew.', 'I can cook for a crowd.'],
  Crafting: ['Anything broken? I can fix it.', "I'm handy. I can fix most things."],
  Tailoring: ['I sew. Clothes, tents, whatever.', 'I can stitch you something worth wearing.'],
  Survival: ['Lost in the wild? I know the way.', 'I can find food out in the wild.'],
  Artistry: ['I sing a bit. People seem to like it.', 'I paint. And I play a little music.'],
  Negotiation: ['Want a better price? Let me do the talking.', 'I can talk any merchant down.'],
  Leadership: ["I'm good at keeping people organized.", 'People tend to listen to me.'],
  Intimidation: ['People get nervous around me.', "I'm good at scaring people off."],
  Lore: ['I can read old writing.', 'I know a lot about old ruins.'],
  Smithing: ['I can work a forge.', 'I make blades that hold an edge.'],
  Roguery: ["I'm good with locks.", 'I can get past most locks and traps.'],
  'Animal Handling': ["I'm good with animals.", 'I can calm any animal you have.'],
  Doctor: ['Hurt? I patch people up.', 'I can stitch wounds and treat fevers.'],
  Alchemy: ['I make potions.', 'I can make medicine, and poisons.'],
};
/** D-0598: the card's line, what the unit says to the leader who has come to look in on it, by its most telling trait. */
const CARD: Record<Telling | 'plain', readonly string[]> = {
  Lustful: ['Hey cutie, checking up on me?', "Back again? I don't mind."],
  Proud: ['Hmph. Took you long enough.', 'Come to admire my work?'],
  Cruel: ['Make it quick, boss.', "What is it, boss? I'm busy."],
  Greedy: ['Is it payday yet?', 'Boss! Got coin for me?'],
  Wrathful: ['What now? Make it quick.', "Who's bothering you? I'll handle it."],
  Craven: ['Is something wrong? Am I in trouble?', 'Oh! You scared me, boss.'],
  Zealous: ['I was just praying, leader.', 'Ready when you are, leader.'],
  Cynical: ['Let me guess. More work.', "Checking we're all still alive?"],
  Deceitful: ["Me? I wasn't doing anything.", 'Boss! Just the person I wanted.'],
  Reckless: ["Tell me we're heading out!", 'Got something dangerous for me?'],
  Lazy: ['Is it time to eat yet?', 'Five more minutes, boss.'],
  Gregarious: ['Boss! Sit down, talk with me!', 'There you are! I missed you.'],
  Quiet: ['Oh. Hello, leader.', 'Did you need me?'],
  Kind: ['You look tired. Did you eat?', 'Good to see you, leader.'],
  Brave: ["Send me out. I'm ready.", "Whatever it is, I'll handle it."],
  Stubborn: ["I'm doing it my way, boss.", "Don't bother. My mind's made up."],
  Fickle: ["Oh, it's you! What's new?", 'Hey! Wait, what was I doing?'],
  Humble: ['Am I doing all right, leader?', 'Thank you for checking on me.'],
  Honest: ['All fine here, truly.', "Honestly? I'm a bit tired."],
  Chaste: ['Knock first next time, please.', "Everything's in order, leader."],
  Diligent: ['Almost done here, boss.', 'Got another job for me?'],
  Patient: ["Take your time. I'm fine.", "No hurry. I'll be here."],
  Calm: ['All quiet here, boss.', 'No trouble on my end.'],
  Temperate: ["I'm fine. Don't need anything.", 'All good here, boss.'],
  plain: ['Boss. Need something?', 'Everything all right, leader?', 'Here and ready, boss.'],
};

const tellingOf = (m: Merc): Telling | 'plain' => TELLING.find(t => m.traits.some(x => x.kind === 'personality' && x.name === t)) ?? 'plain';
/** D-0613 (designer: "just dont have dialogues for captives"): a captive, in a pen or a thrall, has no greeting and no card line.
 *  D-1103 point 1388 amends it for thralls: a thrall speaks (its own lines, else its disposition's pool); a captive stays silent. */
const held = (m: Merc): boolean => !!(m.captive || m.thrall);
/** D-0594, D-0610: a unit's greeting: the recruit call's, else its stock self-introduction: its first name in its voice (by its most
 *  telling trait), then a hook for its best skill (a fighter's combat skill first). '' for a captive (D-0613). Hashed from the seed
 *  and unit (no rng drawn). Flavor only (D-0467): the skill is the unit's own. */
export function greetingOf(s: Pick<GameState, 'seed'>, m: Merc): string {
  if (m.thrall && !m.captive) return m.greeting || dealtThrallLine(`${s.seed}:${m.id}:greeting`, dispositionOf(m), 'greeting'); // point 1388
  if (held(m)) return '';
  if (m.greeting) return m.greeting;
  const key = `${s.seed}:${m.id}:greeting`, first = m.name.split(' ')[0] ?? m.name, t = tellingOf(m);
  const skill: SkillName = attackSkill(m); // D-1103 point 1019
  const open = hashPick(`${key}:open`, OPENER[t === 'plain' ? 'dry' : VOICE[t] ?? 'dry']);
  return `${open.replace('{n}', first)} ${hashPick(`${key}:hook`, HOOK[skill])}`;
}
/** D-0598: the card's line to the leader: the first speech example (the recruit call's), else a stock line by its most telling
 *  trait, hashed from the seed and unit. '' for a captive (D-0613). An older merc shows its old first remark. */
export function mercCardLine(s: Pick<GameState, 'seed' | 'roster'>, m: Merc): string {
  if (m.thrall && !m.captive) return greetingOf(s, m); // point 1388 (Claude's): a thrall's card says its greeting, as it has no met card
  if (held(m) || isAvatar(m)) return ''; // D-1103 point 914: the avatar's own card has no line (it would talk to itself)
  const t = avatarTitle(s); // D-1103 point 914: the stock lines' "boss" is the avatar's title
  return voiceExamples(m)[0] ?? hashPick(`${s.seed}:${m.id}:card`, CARD[tellingOf(m)]).replace(/\bboss\b/g, t || 'boss').replace(/\bBoss\b/g, t || 'Boss');
}

/** D-0625, D-0626: the stock lines a merc says when given a job, sent on a quest or given a relic, by its voice (the greeting's grouping
 *  of its most telling trait); the recruit call's own two stand once they land. Plain talk (D-0620, D-0621). */
const BARK: Record<keyof typeof OPENER, Record<BarkOn, readonly string[]>> = {
  brash: { job: ['Fine. I\'ll get started.', 'Yeah, yeah. On it.', 'This again? Fine.'], quest: ['About time. Let\'s go.', 'Finally. I was getting bored.', 'Good. I need a fight.'], gift: ['For me? Huh. Not bad.', 'About time I got something.', 'I\'ll take it.'] },
  warm: { job: ['On it!', 'Sure, I can do that.', 'Happy to help.'], quest: ['Okay! Let\'s go!', 'I\'m coming. Wait for me!', 'This\'ll be fun.'], gift: ['Oh, this is nice!', 'For me? Thank you!', 'You didn\'t have to.'] },
  timid: { job: ['Okay. I\'ll try my best.', 'Um, sure. I can do that.', 'I\'ll get started, then.'], quest: ['Okay. I\'m ready, I think.', 'Me? Okay. I\'ll come.', 'I\'ll try not to slow you down.'], gift: ['For me? ...Thanks.', 'Oh. This is nice.', 'Are you sure? Thank you.'] },
  dry: { job: ['On it.', 'Fine. I\'ll get to it.', 'Right. Where do I start?'], quest: ['Okay. I\'m ready.', 'Let\'s get it done.', 'Right. Let\'s go.'], gift: ['Thanks. That\'s useful.', 'Huh. Thanks.', 'I\'ll put it to use.'] },
};
/** D-0625, D-0626: a merc's line for `on`: one of the recruit call's two, else the stock lines, by hash of the unit and week (no rng);
 *  '' for a captive (D-0613). Point 1388: a thrall's from its own call's two, else its disposition's pool (a relic and a bed: thanks). */
export function barkOf(s: Pick<GameState, 'week'>, m: Merc, on: BarkOn): string {
  if (m.captive) return '';
  const own = m.barks?.[on]?.filter(Boolean), t = tellingOf(m), key = `${m.id}:${s.week}:${on}`;
  if (m.thrall && !own?.length) return dealtThrallLine(key, dispositionOf(m), on);
  if (!own?.length) { const x = dealtReply(key, m.voice ?? m.archetypes?.[0] ?? '', on); if (x) return x; } // D-1103 point 1628: the AI off, its personality's written lines
  return hashPick(key, own?.length ? own : BARK[t === 'plain' ? 'dry' : VOICE[t] ?? 'dry'][on]);
}
/** D-0625, D-0626: the merc says it as the player acts (the Jobs screen, the squad picker, a relic placed); the text UI prints the line.
 *  D-1103 point 1385 (the designer: "thrall voices should play same way as merc"): a thrall barks too, its voice clip and (point 1388) its
 *  line; a disposition whose pool has none says the clip alone (`line` and `text` empty); a captive never does. */
export function bark(s: GameState, m: Merc | undefined, on: BarkOn, ev: GameEvent[]): void {
  const line = m ? barkOf(s, m, on) : '';
  if (m && line) ev.push({ t: 'bark', unit: m.id, on, line, text: `${m.name}: “${line}”` });
  else if (m?.thrall) ev.push({ t: 'bark', unit: m.id, on, line: '', text: '' });
}

/** Say a node's bubbles in order; a dead speaker is replaced by a living squadmate, never a corpse; a merc speaks once a moment. */
function say(s: GameState, run: Run, index: number, moment: 'intro' | 'before' | 'after', lines: SpeechLine[], ev: GameEvent[], actor = ''): void {
  const alive = run.squad.filter(id => findUnit(s, id));
  if (!alive.length) return;
  const limit = moment === 'before' || alive.length === 1 ? 1 : P.ai.dialogueReplies, used = new Set<string>();
  for (const line of lines.slice(0, limit)) {
    const wanted = line.speaker === 'actor' ? actor : line.speaker;
    const unit = alive.includes(wanted) ? wanted : alive.find(id => !used.has(id)) ?? alive[0]!;
    if (used.has(unit)) continue;
    used.add(unit);
    const text = `${findUnit(s, unit)!.name}: “${line.text}”`;
    run.log.push(text);
    ev.push({ t: 'speech', unit, line: line.text, index, moment, text });
  }
}

/**
 * D-1075 (designer: "the mid-quest dilaogue should have an intro dialogue, eg the mercs commenting on the quest"): one or two bubbles
 * as the squad sets out, about the quest itself; the run call's, else these stock lines (hashed per run, no rng). Flavor only.
 */
const INTRO_OPEN = ['Right, off to {place}.', 'So this is the job.', "I've heard bad things about {place}.", "Let's get this done.", 'Keep your eyes open out there.', 'Easy job, they said.'];
const INTRO_REPLY = ["Stay close and we'll be fine.", "Let's get paid.", 'Lead the way.', "I'm ready when you are.", 'Quiet now. Move.', 'Could be worse.'];
/** designer 2026-11-20: the reply by a merc who packed a battle item, half the time (hashed) */
const INTRO_ITEM = ['Brought something, just in case.', 'I packed a little extra.', 'Came prepared this time.', 'Got my kit. Ready.'];
/** D-1103 point 1311 (the designer: "faction quests can also trigger specific comments from the mercs"): the opener of a merc tied to
 *  the quest's client, {client} its name, {people} the merc's own faction */
const INTRO_OWN = ['The {client} sent this one. My own people.', "This one's for my people. Let's do it right.", "I know the {client}. They'll pay what they promised.", "My people asked for us. I won't let them down."];
const INTRO_RIVAL = ['Working for the {client}? My people are fighting them.', "{client} coin. I don't like it.", "The {client}. Fine. But I won't pretend I'm happy.", "If the {people} hear I took this job, I'm in trouble."];
/** D-1103 point 1330: the opener on a quest that takes a side in a conflict ({client} the side, {foe} the other, {war} the conflict's name) */
const INTRO_WAR = ["So we're taking the {client}'s side against the {foe}.", "The {client} and the {foe} are at each other's throats, and we're in the middle.",
  "The {foe} won't thank us for this one.", "Picking sides in someone else's {war}. Fine, if it pays.", "The {client} pay, the {foe} lose. That's the job.",
  "Careful. Word gets back to the {foe} fast."];
/** D-1103 point 1329 (the designer: "add another possible start of battle comment: if injury rate is >90% and >50% and >20%"): the
 *  squad's injury odds as the board shows them (estimateQuest's `hurt`: someone goes down in that share of runs), in three bands */
export const RISK_AT = [0.2, 0.5, 0.9] as const;
export function riskTier(s: GameState, run: Pick<Run, 'squad' | 'quest' | 'items'>): { tier: 0 | 1 | 2 | 3; hurt: number } {
  const hurt = run.squad.length ? estimateQuest(s, run.quest, [...run.squad], P.fight.oddsRuns, run.items).hurt : 0;
  return { tier: RISK_AT.filter(x => hurt > x).length as 0 | 1 | 2 | 3, hurt };
}
/** the opener on a risky job, by band (over 20%, 50%, 90%) */
const INTRO_RISK: readonly (readonly string[])[] = [[],
  ['Could get rough out there.', 'Stay sharp. Somebody might get hurt.', "This isn't an easy one. Careful.", "Let's not get careless on this one."],
  ['Odds are one of us gets hurt.', 'Watch yourselves. This could go badly.', "I'd bet on a few bruises at least.", 'Keep the bandages close.'],
  ["We're not all walking out of this one unhurt.", 'Get the bandages ready. We will need them.', "Somebody's going down on this job. Count on it.", 'This one is going to hurt. Brace yourselves.'],
];
/** D-1103 point 1531 (the designer: "non combat mercs should comment when sent on quests. should comment specially when they are on a special
 *  quest where they get buff from their skill (eg mining mod quest for mining mercs). similarly normal mercs should comment when they go on
 *  those weird quests"; "i mean another comment possibility"): three more openers a squad merc may say. {skill} a skill, {people} a people. */
// the designer, 2026-12-14: "for those should say its a weird quest" (the board's Weird mod)
const INTRO_FITS = ["A weird quest, and it wants {skill}. That's my trade.", 'Weird job. {skill} work, so leave this one to me.', 'Finally, a weird quest that wants what I do best.', 'Weird one, this. It wants {skill}, and I know {skill}.'];
const INTRO_FITS_RACE = ['A weird quest. They asked for {people} mercs. Good thing I came.', 'Weird job: {people} mercs wanted. That means me.', 'A weird one. They want {people} mercs, and here I am.'];
const INTRO_MISFIT = ["Weird quest. They want {skill}, and that's not how I fight.", "A weird one. It wants {skill}. I'll do what I can.", 'Weird job, and not my kind. But here I am.', "A weird quest wanting {skill}? I'll have to manage without it."];
const INTRO_MISFIT_RACE = ["Weird quest. They wanted {people} mercs. I'm not one, but I'm here.", "A weird one: {people} mercs wanted. I'm not, but I'll pull my weight.", 'Weird job. They asked for {people} mercs and got me instead.'];
const INTRO_NOFIGHT = ["I'm no fighter. Stay in front of me.", "I'll fight with what I know. {skill} will have to do.", 'Me, on a quest? All right. Keep close.', "I usually just do {skill}. Let's hope that's enough."];
/** the squad's special openers: a merc that answers the quest's weird mod, one that does not, a merc with no combat skill */
export function specialIntros(s: GameState, run: Run, key: string): SpeechLine[] {
  const w = run.quest.faction?.weird, out: SpeechLine[] = [];
  for (const id of run.squad) {
    const m = findUnit(s, id);
    if (!m) continue;
    const fill = (l: string, skill: string): string => l.replace(/\{skill\}/g, skill).replace(/\{people\}/g, w?.kind === 'race' ? raceLabel(w.race) : '');
    if (w && answersWeird(m, w)) out.push({ speaker: id, text: fill(hashPick(`${key}:${id}:fits`, w.kind === 'skill' ? INTRO_FITS : INTRO_FITS_RACE), w.kind === 'skill' ? w.skill : '') });
    else if (w) out.push({ speaker: id, text: fill(hashPick(`${key}:${id}:misfit`, w.kind === 'skill' ? INTRO_MISFIT : INTRO_MISFIT_RACE), w.kind === 'skill' ? w.skill : '') });
    if (!m.battle.length && !(w && answersWeird(m, w))) out.push({ speaker: id, text: fill(hashPick(`${key}:${id}:nofight`, INTRO_NOFIGHT), improvisedSkill(m)) });
  }
  return out;
}
export function stockIntro(s: GameState, run: Run): SpeechLine[] {
  const place = run.quest.deal?.place ?? '', key = `${s.seed}:${run.quest.id}:intro`, sq = run.squad;
  const open = INTRO_OPEN.filter(l => place || !l.includes('{place}'));
  const tied = sq.map(id => { const m = findUnit(s, id); return m ? { id, tie: factionTie(s, m, run.quest.faction?.id) } : null; }).find(x => x?.tie);
  // point 1330: a quest taking a side in a conflict opens on it (after a faction tie); point 1329: else on a risky job, half the time
  // (hashed), the opener is about the odds of getting hurt
  const war = tied?.tie ? null : questWar(s, run.quest.faction);
  // point 1531: else, on half the runs that have one (hashed), a squad merc's special opener (fits the weird mod, does not, or is no fighter)
  const specials = !tied?.tie && !war ? specialIntros(s, run, key) : [], special = specials.length && hash(`${key}:special`) % 2 === 0 ? specials[hash(`${key}:which`) % specials.length]! : null;
  const risk = !tied?.tie && !war && !special && hash(`${key}:risk`) % 2 === 0 ? riskTier(s, run).tier : 0;
  const first = sq[hash(key) % sq.length] ?? '';
  const out: SpeechLine[] = tied?.tie
    ? [{ speaker: tied.id, text: hashPick(`${key}:tie`, tied.tie.kind === 'own' ? INTRO_OWN : INTRO_RIVAL).replace('{client}', bareName(tied.tie.client.name)).replace('{people}', bareName(tied.tie.people.name)) }]
    : war ? [{ speaker: first, text: hashPick(`${key}:war`, INTRO_WAR).replace('{client}', bareName(war.client.name)).replace('{foe}', bareName(war.foe.name)).replace('{war}', war.shape.toLowerCase()) }]
    : special ? [special]
    : [{ speaker: first, text: risk ? hashPick(`${key}:riskline`, INTRO_RISK[risk]!) : hashPick(`${key}:open`, open).replace('{place}', place) }];
  if (sq.length > 1) {
    const who = sq.filter(id => id !== out[0]!.speaker)[hash(`${key}:who`) % (sq.length - 1)]!, kit = !!run.items?.[who] && hash(`${key}:kit`) % 2 === 0;
    out.push({ speaker: who, text: hashPick(`${key}:reply`, kit ? INTRO_ITEM : INTRO_REPLY) });
  }
  return out;
}
/** D-1117 (D-1103 point 182): the send-off's shout as the squad is sent from the board: the front merc's, a stock line hashed per quest
 *  and squad (no rng). Flavor only; both UIs show it (the board's send-off, the text UI's sendOff event). */
const SHOUTS = ['Move out!', 'Packs on. We move!', "Let's go!", 'On me!', 'Forward, all of you!', "Let's earn our pay!", 'Time to work!', 'Stay together. March!'];
export function sendOffLine(s: GameState, questId: string, squad: readonly string[]): { unit: string; line: string } | null {
  const front = squad.find(id => findUnit(s, id));
  return front ? { unit: front, line: hashPick(`${s.seed}:${s.week}:${questId}:${squad.join(',')}:shout`, SHOUTS) } : null;
}

/** D-1075: the intro bubbles, said once as the first node starts. */
export function speakIntro(s: GameState, run: Run, ev: GameEvent[]): void {
  say(s, run, 0, 'intro', run.intro?.length ? run.intro : stockIntro(s, run), ev);
}

/** A speaking node's before line (D-0358): the run call's, else the stock one. */
export function speakNode(s: GameState, run: Run, index: number, moment: 'before', ev: GameEvent[], actor = ''): void {
  ensureDialogue(s, run);
  const d = run.dialogue?.[index];
  if (d) say(s, run, index, moment, d.before, ev, actor);
}

/** D-0599: the lines after a node: the departure call's when the node played as foreseen and they landed, else the stock lines for
 *  the facts as they played. */
export function speakAfter(s: GameState, run: Run, index: number, ev: GameEvent[]): void {
  const f = run.facts?.find(x => x.index === index);
  if (!f || !speaksAfter(s, run, f)) return;
  const ai = same(f, run.foreseen?.nodes.find(x => x.index === index)) ? run.dialogue?.[index]?.after : undefined;
  say(s, run, index, 'after', ai?.length ? ai : stockAfter(s, run, f), ev);
}
