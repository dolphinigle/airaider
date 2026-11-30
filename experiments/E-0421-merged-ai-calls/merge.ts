// E-0421: the merged prompts under test (FT-058, D-1103 points 781 and 783), built from the same requests as today's prompts, with the
// same field lines and voice rules; plus `split`, which cuts a merged answer back into each artifact's own answer so the engine's own
// checks (auditAi) judge both the same way. Experiment code only: nothing here is wired into the game.
//
//   run    the plan-time call (before lines) + the departure call (after lines, end lines) -> one call at departure
//   end    the week report's bubbles (with the paper's headline comments, D-1187) + the moment of the week -> one call
//   start  every quest card of the prepared board -> one call
//   recruit the recruit card + the merc's fight call (abilities) -> one call

import type { AbilitiesReq, AiRequest, MomentReq, QuestReq, RecruitReq, ReportReq, RunReq } from '../../v5/src/engine/types';
import type { AiPrompt } from '../../v5/src/ai/types';
import { promptFor } from '../../v5/src/ai/index';
import { BATTLE_MOD, BUBBLE, FACES, SYSTEM, TIES, an, foeWords, arr, gloss, list, modGloss, num, obj, str, strEnum, type Schema } from '../../v5/src/ai/prompts/common';
import { ODDS_WORDS } from '../../v5/src/engine/quest/dialogue';
import { isPassive } from '../../v5/src/engine/data';

type S = Record<string, unknown>;
const props = (sc: Schema): Record<string, Schema> => (sc as { properties: Record<string, Schema> }).properties;

// ------------------------------------------------------------ run: before + after in one call at departure

const ODDS_LINE = `They sound as sure as their odds: ${ODDS_WORDS.slice(0, -1).join(', ')} or ${ODDS_WORDS.at(-1)}.`;
const VOICE = 'speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits. face: the face they make saying it.';
/** a step with its before and after lines, from another quest (each pairs one of today's before-check and after examples) */
const CHECK_EX = [
  'n2 (room "Riverbank": Rope ferry (needs Survival) to get past it; a fail ends the quest. Odds: a toss-up. Then: Isolde tried it and pulled it off: the way is open): before: actor: Strong current. I might make it. after: Isolde: Made it. Barely.',
  'n2 (room "Guard post": Barred door (needs Roguery) to get past it; a fail hurts the whole squad. Odds: unlikely. Then: Umber tried it and failed: the whole squad got hurt, the quest goes on): before: actor: Nasty lock. Keep your heads down. after: Umber: Told you. Everyone all right?',
  'n2 (room "Chapel": Sealed reliquary (needs Lore) to win a purse of gold there; a fail loses it. Odds: very likely. Then: Lior tried it and pulled it off: they won a purse of gold): before: actor: Old script. I can read this. after: Lior: Old words, and gold behind them.',
];
/** "n1 (desc): facts" -> [key, facts] (desc may hold brackets) */
function cutFact(line: string): [string, string] {
  const key = line.slice(0, line.indexOf(' ')), open = line.indexOf('(');
  let depth = 0, i = open;
  for (; i < line.length; i++) { if (line[i] === '(') depth++; else if (line[i] === ')' && --depth === 0) break; }
  return [key, line.slice(i + 3)];
}

export function runMerged(before: RunReq, after: RunReq): AiPrompt {
  const a = after.after!, ids = after.party.map(m => m.id), solo = ids.length === 1;
  const bp = promptFor(before), bProps = props(bp.schema);
  // the before lines' steps, in today's words (the plan-time prompt's own n lines)
  const sit = new Map(bp.user.split('\n').filter(l => /^n\d+: /.test(l)).map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2).replace(/\.$/, '')]));
  const facts = new Map(a.facts.map(cutFact));
  const afterKeys = new Set(after.speaking.map(i => `n${i + 1}`)), keys = [...new Set([...sit.keys(), ...afterKeys])].sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)));
  const said = (who: readonly string[]): Schema => obj({ speaker: strEnum(who), text: str, face: strEnum(FACES) });
  const p: Record<string, Schema> = { intro: bProps.intro! };
  const steps = keys.map(k => {
    const node: Record<string, Schema> = {};
    if (sit.has(k)) node.before = props(bProps[k]!).before!;
    if (afterKeys.has(k)) node.after = arr(said(ids), solo ? 1 : 2, 1);
    p[k] = obj(node);
    const f = facts.get(k), desc = sit.get(k) ?? a.facts.find(x => x.startsWith(`${k} `))!.replace(/^n\d+ \((.*)\): .*$/, '$1');
    return `${k}: ${desc}.${f ? ` Then: ${f}` : ''}`;
  });
  p.reward = obj(Object.fromEntries(after.party.filter(m => a.alive.includes(m.id)).map(m => [m.id, obj({ end: str, face: strEnum(FACES) })])));
  const check = before.speaking.some(i => before.nodes[i]?.kind === 'check');
  const ties = after.party.some(m => m.ties?.length) ? ` ${TIES}` : '';
  const system = [
    `Write speech bubbles for mercenaries on a fantasy quest that has just played out. ${BUBBLE}`,
    `intro: ${solo ? 'one bubble' : 'one or two bubbles from different mercs'} as the squad sets out, about the quest itself: the place, the foes or the job.`,
    `Each step below says what lay ahead, then what happened there. before: one bubble as the squad reaches that step, about what lies just ahead, said by someone who does not know yet how it goes, so it gives no hint of what happens there.${check ? ` For a step that needs a skill, speaker actor is whoever attempts it, stepping up to the thing: what they see there and what they will do about it, a small bit of story. ${ODDS_LINE}` : ''}`,
    `after: ${solo ? 'one bubble' : 'one or two bubbles from different mercs,'} said right after that step, about what just happened there to the speaker or a squadmate.${solo ? '' : ' The second may answer or agree with the first, by first name.'} A merc who went down still talks, hurt; a merc who died says nothing after that. After a step that needs a skill, whoever tried it says how it went with that thing, given its odds.`,
    VOICE + ties,
    'In reward, give each merc alive at the end one end line: what they say on the way home, about the subject the Home talk lines give that merc.',
    ['Examples from another quest:', 'intro: Lior: Bandits again? Easy money.',
      solo ? 'n1 (room "Forest track": fight with bandits. Then: won; Lior dealt the most damage): before: Lior: Here they come. after: Lior: That went quick.'
        : "n1 (room \"Forest track\": fight with bandits. Then: won; Isolde went down (injury: cracked rib); Lior dealt the most damage): before: Lior: Bandits ahead. Swords out. after: Lior: Isolde! Stay down, I've got this. / Isolde: Just a rib. I'm fine.",
      ...(check ? [CHECK_EX[(before.id.length + before.title.length) % CHECK_EX.length]!] : []),
      'Home talk, Lior: Isolde taking the most hits. Lior: Thanks for standing in front, Isolde.'].join('\n'),
  ].join('\n\n');
  const head = promptFor(after).user.split('\n'), at = head.findIndex(l => /^n\d+ \(/.test(l) || l === a.end), mercsEnd = at < 0 ? head.length : at;
  const user = [...head.slice(0, mercsEnd), ...steps, a.end, ...after.party.filter(m => a.talk?.[m.id]).map(m => `Home talk, ${m.id}: ${a.talk![m.id]}.`)].join('\n');
  return { name: 'run_merged', system, user, schema: obj(p) };
}
export function runSplit(out: S): { before: S; after: S } {
  const before: S = { intro: out.intro }, after: S = { reward: out.reward };
  for (const [k, v] of Object.entries(out)) if (/^n\d+$/.test(k) && v && typeof v === 'object') {
    const n = v as S;
    if (n.before !== undefined) before[k] = { before: n.before };
    if (n.after !== undefined) after[k] = { after: n.after };
  }
  return { before, after };
}

// ------------------------------------------------------------ the week's end: the report's bubbles + the moment of the week

export function endMerged(report: ReportReq, moment: MomentReq | undefined): AiPrompt {
  const rp = promptFor(report);
  if (!moment) return rp;
  const mp = promptFor(moment), mLines = mp.user.split('\n');
  const user = [
    rp.user,
    '',
    'Then the moment of the week, for the company paper: its own piece, apart from the remarks above, about the two mercs below and that place only.',
    ...mLines.slice(0, mLines.indexOf('')),
    ...mLines.slice(mLines.indexOf('') + 1).map(l => l.replace(/^line: /, 'moment: ')),
  ].join('\n');
  return { name: 'week_end', system: rp.system, user, schema: obj({ ...props(rp.schema), moment: str }) };
}
export function endSplit(out: S): { report: S; moment: S } {
  const { moment, ...report } = out;
  return { report, moment: { line: moment } };
}

// ------------------------------------------------------------ the week's start: every quest card in one call

const CRIER = ['Bandits infest a deep cave rumoured full of riches!', "Hunt the wolf that drags off the miller's goats!"];
const KIND: Record<string, string> = { recruit: 'recruit', captive: 'captive', relic: 'relic (an old thing)' };
function finds(r: QuestReq): string {
  return r.drops.map(d => {
    const is = d.is ?? [], gender = is.find(w => w === 'man' || w === 'woman'), adj = is.filter(w => w !== gender);
    return `${an(`${d.star === 'plain' ? 'common' : d.star} ${[...adj, KIND[d.kind] ?? d.kind].join(' ')}`)}${gender ? ` (a ${gender})` : ''}${d.leans?.length ? ` known for ${d.leans.map(k => gloss(k)).join(' and ')}` : ''}`;
  }).join('; ');
}

export function startMerged(qs: QuestReq[]): AiPrompt {
  const anyBoss = qs.some(q => q.boss !== false), anyDrops = qs.some(q => q.drops.length), anyMods = qs.some(q => q.mods.n), anyPair = qs.some(q => q.pairs), anyFac = qs.some(q => q.faction);
  const p: Record<string, Schema> = {};
  const cards = qs.map((r, i) => {
    const k = `q${i + 1}`, f = r.faction, cp: Record<string, Schema> = {};
    const bits = [...(f ? [`This card comes from ${f.name}, led by ${f.leader}: ${f.story.split('. ')[0]!.replace(/\.?$/, '.')} ${f.form} Its hook is the words of ${f.who}, the ${f.envoy}, giving this job, under thirty words, in place of a crier's shout; any leader named is ${f.leader}, anyone else goes by a role. Voice: ${f.voice} The voice in another job: "${f.line}"`] : []), `Foes: ${foeWords(r.foeType)}.`, `Place: ${r.place}.`, `Job: ${r.goal}.`, `Foe names: ${num(r.foes)}.`];
    if (r.boss !== false) bits.push(`Boss word: ${r.bossWord}.`);
    bits.push(`May mention ${r.atoms.join(' or ')}, as things found there.`);
    if (r.mods.n) { bits.push(`Twists to pick ${num(r.mods.n)} from: ${list(r.mods.deal.map(m => gloss(m, BATTLE_MOD)))}.`); cp.mods = arr(strEnum(r.mods.deal), r.mods.n); }
    if (r.pairs) { bits.push(`Pairs: ${list(r.pairs.map(x => `"${x}"`))}.`); cp.pair = strEnum(r.pairs); }
    cp.foes = arr(str, r.foes);
    if (r.boss !== false) cp.boss = str;
    cp.title = str; cp.hook = str;
    if (r.drops.length) { bits.push(`Finds, in this order: ${finds(r)}.`); cp.drops = arr(str, r.drops.length); }
    p[k] = obj(cp);
    return `${k}: ${bits.join(' ')}`;
  });
  const user = [
    `${num(qs.length)[0]!.toUpperCase()}${num(qs.length).slice(1)} quest cards on the company's board, each below with its own foes, place and job. Write each card under its own key; each card stands alone.`,
    '',
    ...(anyMods ? ['mods: the fight twists that fit the card best, as many as it says, from its list.'] : []),
    ...(anyPair ? ["pair: what the card's strange foes are weak to and resist, from its pairs."] : []),
    'foes: as many different foe names as the card says, singular, one to three words each, as "Bone Hound".',
    ...(anyBoss ? ["boss: on a card with a boss word, the boss's name, one to three words, built on that word."] : []),
    "title: the card's headline, two to four words naming the foes, the place or the prize.",
    `hook: the card's text, a town crier's shout in one breath, under fourteen words, ending in "!": the foes, the place and the job.${anyFac ? ' A card from a faction has its own hook rule.' : ''} As: "${CRIER[0]}" or "${CRIER[1]}"`,
    ...(anyDrops ? ['drops: on a card with finds, a line for each find in its order, each under ten words, shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade.'] : []),
    '',
    ...cards,
  ].join('\n');
  return { name: 'week_start', system: SYSTEM, user, schema: obj(p) };
}
export const startSplit = (out: S, n: number): S[] => Array.from({ length: n }, (_, i) => (out[`q${i + 1}`] ?? {}) as S);

// ------------------------------------------------------------ the recruit card + its fight call

const WEAPON: Record<string, string> = {
  Melee: 'the weapon they fight with (or fists, claws), two to four words, as "notched war axe"',
  Ranged: 'the missile weapon they fight with, two to four words, as "worn yew bow"',
  Magic: 'the focus or weapon they fight with, two to four words, as "rune-cut staff"',
  Spirit: 'what they call on or carry, two to four words, as "old oak charm"',
};
const NAMING = 'moveName: a fantasy-skill name for the move, two or three words saying what it does, as this merc would name it: a humble merc plainly, a proud one grandly, a cruel one menacingly.';

export function recruitMerged(rec: RecruitReq, ab: AbilitiesReq): AiPrompt {
  const rp = promptFor(rec), styled = ab.styles.length > 0, fp: Record<string, Schema> = {};
  const fight = [
    `fight: how ${rec.name.split(' ')[0]} fights. They fight as ${ab.skill}: ${ab.rule}.${ab.uses ? ` Untrained in fighting, they use their ${gloss(ab.uses)} skill.` : ''}`,
    ...(!styled ? [] : [ab.elements.length ? `- style: the flavour of their magic, from: ${list(ab.styles)}.` : `- style: how they fight, from: ${list(ab.styles)}.`]),
    ...(ab.elements.length ? [`- element: what their magic deals, from: ${list(ab.elements)}.`] : []),
    ...(!styled ? [] : [`- weapon: ${WEAPON[ab.skill] ?? 'the weapon they fight with, two to four words'}, fitting the style.`]),
    '- move: the move that fits them best:',
    ...ab.deal.map(d => `  - ${d.name}: ${d.text}`),
  ];
  Object.assign(fp, { ...(styled ? { style: strEnum(ab.styles) } : {}), ...(ab.elements.length ? { element: strEnum(ab.elements) } : {}), ...(styled ? { weapon: str } : {}), move: strEnum(ab.deal.map(d => d.name)) });
  if (ab.take) {
    const once = [ab.offer.filter(o => o.startsWith('to ')).length > 1 ? '"to"' : '', ab.take > 1 && ab.offer.filter(isPassive).length > 1 ? `of ${ab.offer.filter(isPassive).join(', ')}` : ''].filter(Boolean);
    fight.push(`- mods: ${ab.take === 1 ? 'the touch that shapes' : `${num(ab.take)} different touches that shape`} the move, from: ${list(ab.offer.map(modGloss))}.${once.map(x => ` At most one ${x}.`).join('')}`);
    fp.mods = arr(strEnum(ab.offer), ab.take);
  }
  fight.push(`- ${NAMING}`);
  fp.moveName = str;
  // the fight block goes last, after the card's closing examples (the zero-context reader took those examples for the fight's when they followed it)
  const user = [rp.user, '', ...fight].join('\n');
  return { name: 'recruit_merged', system: rp.system, user, schema: obj({ ...props(rp.schema), fight: obj(fp) }) };
}
export function recruitSplit(out: S): { recruit: S; abilities: S } {
  const { fight, ...recruit } = out, { moveName, ...ab } = (fight ?? {}) as S;
  return { recruit, abilities: { ...ab, name: moveName } };
}

export const kindOf = (r: AiRequest): string => (r.kind === 'run' && r.after ? 'run-after' : r.kind);
