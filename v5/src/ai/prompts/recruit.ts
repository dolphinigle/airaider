// The reveal call for a recruit or a captive ticket's Stranger, a thrall once kept (D-0428; D-0298, D-0304, D-0309): one call when the player
// meets a Stranger (and for each starter at new game). D-1103 point 1628 (E-0543): the engine rolls every skill and offers a few backgrounds
// that suit the best ones; the model takes one, writes the exact trade, then one or two of the dealt archetypes and the Persona from them
// (D-0618, D-0619), then the hidden gist (the story in one line) and the bio told from it, built from who the unit is (trade, best skills,
// traits) around a loose dealt theme, with a quirk on three units in four; then a merc's voice. D-1186: the person's name is the engine's,
// handed over whole on the card's first line (D-1103 point 730). The fighting style and weapon are the fight call's (D-0561 item 8).
// Schema order: the background and trade, personality, the life (D-0341), then the greeting (D-0594: its first words to the leader;
// D-0620, D-0622: plain talk to a stranger, whether it gives its dealt first name, D-0614). E-0215 round 5: each dealt archetype
// carries an authored "Talks" cue. D-1103 points 1214, 1281, 1628: each also carries a greeting, a remark and a reply dealt from its written
// pools, and the fields take the shape of its voice's ones; one gold card line from another Persona stays.

import { P } from '../../engine/params';
import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { hash } from '../../engine/util';
import { quartersKey } from '../../engine/text';
import { ARCHETYPES } from '../../engine/roster/archetypes';
import gold from './gold-samples.json';
import { an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

/** E-0215 round 5: the gold-standard lines (gold-lines-v2.json via scripts/gold_samples.py: the 30 and the designer's Erik line), each
 *  with its Persona and archetypes. Cheap models follow examples more than instructions, so each call is dealt one card line, by hash,
 *  from Personas sharing no archetype with the unit's six (so no line is the unit's own voice to copy). D-1103 point 1214: the gold
 *  greetings are no longer shown (each archetype's dealt pool line takes their place); `greets` stays for the E-0215 labs. */
export interface GoldSample { id: string; persona: string; archetypes: string[]; greeting: string; card: string | null }
export const GOLD_SAMPLES: readonly GoldSample[] = gold;
/** every name an archetype goes by (its own and its gendered words), keyed by any of them */
const FORMS = new Map(ARCHETYPES.flatMap(a => { const all = [a.name, ...Object.values(a.words ?? {})]; return all.map(n => [n, all] as const); }));
/** the dealt examples: `skip` an id whose lines stay out (the lab's own gold id) */
export function recruitSamples(r: RecruitReq, skip?: string): { greets: GoldSample[]; cards: GoldSample[] } {
  const mine = new Set(r.archetypes.flatMap(a => FORMS.get(a.name) ?? [a.name]));
  const ok = GOLD_SAMPLES.filter(g => g.id !== skip && !g.archetypes.some(a => mine.has(a)));
  const order = (k: string, xs: readonly GoldSample[]): GoldSample[] => [...xs].sort((x, y) => hash(`${r.ref}:${r.name}:${k}:${x.id}`) - hash(`${r.ref}:${r.name}:${k}:${y.id}`));
  return { greets: order('greet', ok).slice(0, 2), cards: order('card', ok.filter(g => g.card)).slice(0, 1) };
}

const REPLY_WHEN: Record<string, string> = { job: 'To a job', quest: 'To a quest', gift: 'To a gift' };

/** `skip`: a gold id whose own lines stay out of the deal (the lab, so a round is not an echo of the gold) */
export function recruitPrompt(r: RecruitReq, skip?: string): AiPrompt {
  const props: Record<string, Schema> = {}, { cards } = recruitSamples(r, skip), first = r.name.split(' ')[0]!;
  const [he, him, his] = r.gender === 'man' ? ['he', 'him', 'his'] : ['she', 'her', 'her'], He = he === 'he' ? 'He' : 'She';
  // D-1103 point 1399 (the designer: thralls' bios "feels like its merc bio instead of thrall"; "it should be the only AI call for voice"):
  // a held unit (a captive, a thrall) is carded as one, its bio saying how it was taken; the thrall call alone writes its voice
  const held = !!(r.captive || r.thrall), best = r.skills[0]!;
  // the designer (point 1628): "bios are written as if they are already joined the comapny, either as thrall or as merc"
  const now = held ? `${He} is held by the company now (${r.met || 'taken by the company'}); the story tells how ${he} was first captured.`
    : r.leader || r.met ? `${He} is a mercenary of the company now (${r.met || 'one of its first'}); say how ${he} joined only where it is part of the story.`
      : `${He} founded the company and leads it now.`;
  const lines = [
    `A ${held ? 'captive' : 'character'}'s card: ${r.name}, ${an(`${r.race} ${r.gender}`)}${held ? ', a prisoner of a mercenary company' : ''}.`, // D-1186: the dealt name, whole
    `Traits: ${list(r.traits) || 'none'}.`,
    ...(r.quirk ? [`Speech quirk: ${r.quirk}.`] : []),
    `Best at: ${r.skills.map(k => `${gloss(k.name)}: ${k.grade}`).join('; ')}.`,
    `background: the one of these that makes the best story with their skills and traits: ${list(r.offer.map(b => b.name))}.`,
    `trade: their exact former job within the background taken, one to three everyday words. Examples: ${r.offer.filter(b => b.like.length).map(b => `${b.name}: ${b.like.join(', ')}`).join('; ')}.`,
    // D-0618, D-0619: the dealt archetypes; E-0215 round 6 (the designer: prompts for cheap models are SIMPLE): the name and how it talks only
    held ? 'Archetypes that fit who they were:' : 'Archetypes that fit them, how each talks, and things someone of that kind says:',
    ...r.archetypes.map(x => `- ${x.name}: ${held ? x.what : x.talk || x.what}${x.greet ? `. Greeting: "${x.greet}"` : ''}${x.remark ? ` Remark: "${x.remark}"` : ''}${x.reply?.line ? ` ${REPLY_WHEN[x.reply.on]}: "${x.reply.line}"` : ''}`),
    'archetypes: two of the six that are unlike each other, or one alone.',
    'persona: two or three words from the archetypes you took, as "Stoic himbo" or "Smug opportunist"; with one archetype, its name alone.',
    // D-0785: the voice set they speak with (E-0293: one recorded set per archetype and gender)
    'voice: the one of the archetypes you took that leads how they talk.',
    ...(held ? [] : ['speech: how they talk, two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting".']),
    ...(r.leader && !r.captive ? [`The player leads the company. Everyone calls the leader ${r.leader}; this character may too, in some lines.`] : []), // D-1103 point 914
    ...(held ? [] : [`speechExamples: two lines of small talk, three to nine words each: what they say when the leader drops by; then an everyday remark in the manner of the Remark shown for the voice you took, about a different small thing.${r.quirk ? ' Exactly one of the two shows the speech quirk.' : ''}`]),
    // D-1103 point 1628 (E-0543): the story in one line, built from who they are around a loose theme, then told plainly
    `gist: one plain line of ten to twenty-two words that sums up ${first}'s story, as you would sum up a person to a friend: one particular thing that happened, easy to picture. Build it from who ${he} is: the trade, what ${he} is best at, and whichever parts of ${his} nature matter: ${list(r.nature) || 'none'}; loosely inspired by one or more of these, in your own words: ${r.theme}.`,
    `bio: that same story told in full, as a game wiki would write it: two to four short sentences, thirty to sixty words, everyday words, only facts, each following from the one before, and what it left ${him} like.${best.grade === 'extremely gifted' ? ` The story shows ${he} is extremely gifted at ${gloss(best.name)}.` : ''}${r.bioQuirk ? ` Somewhere in it, one ${r.bioQuirk.small ? 'small everyday ' : ''}quirk of ${his}, told once, plainly, in your own words: one of these if it suits ${him}, or another of the same size that suits ${him} better: ${r.bioQuirk.like.join('; ')}.` : ''} ${now} Anyone else goes by a role (a captain, a brother), never a name.`, // D-1186: the engine names every person
    // D-0620, D-0622: the first words a real person says to a stranger, the name dealt (D-0614). D-0613: a captive has no greeting
    ...(held ? [] : [
      // D-1103 point 1214 (E-0474): shaped like the voice's dealt greeting, so the opening varies; D-0641: the skill is their best, so the line matches the card
      `greeting: their first words to the leader, a stranger: the greeting shown for the voice you took, said again in new words by this person, with what they do, ${gloss(best.name)}, worked in${r.named ? ` and their first name, ${first}` : ''}. Very short everyday sentences, eight to eighteen words.`,
      // D-0625, D-0626: two short lines each for the three things the player does to them again and again; point 1628: in the voice's manner
      'lines: what they say when given a job, sent on a quest, or given a gift (an item): two of each, three to seven words, plain, not about any one job, quest or item, in the manner of the voice you took and in new words.',
    ]),
    // D-1145 (D-1103 points 538-540, 594-595, 613): its own Quarters goods ride this call, picks on each tier's fixed pool, after the bio (they follow from who the card is)
    ...(r.quarters ? [`quarters: what they would like to keep in their room, to suit who they are, even before they own it: ${r.quarters.n === 1 ? 'one good' : `${num(r.quarters.n)} different goods`} from each list.`, // the reader check: wants, not what a plain drifter owns
      ...Object.entries(r.quarters.pools).map(([t, pool]) => `- ${quartersKey(t)}: ${list(pool)}`),
      // D-1103 point 1041 (the designer: "give them flavor texts by ai. for example, say a merc wants iron tools for T3. can write as iron tools (carvers for hobby)")
      'quartersUse: under the same list names, for each good picked in quarters, why they want it or what they do with it, without naming the good: two to six plain words, as "for a woodcarving hobby" or "to remember a lost sister".'] : []),
    ...(held ? [] : cards.map(g => `A card line from another character (${g.persona}), to show the style only: ${g.card}`)),
  ];
  const archetypes = r.archetypes.map(x => x.name);
  Object.assign(props, { background: strEnum(r.offer.map(b => b.name)), trade: str, archetypes: arr(strEnum(archetypes), 2, 1), persona: str, voice: strEnum(archetypes), ...(held ? {} : { speech: str, speechExamples: arr(str, P.ai.speechExamples) }), gist: str, bio: str, ...(r.quarters ? { quarters: obj(Object.fromEntries(Object.entries(r.quarters.pools).map(([t, pool]) => [quartersKey(t), arr(strEnum(pool), r.quarters!.n)]))), quartersUse: obj(Object.fromEntries(Object.keys(r.quarters.pools).map(t => [quartersKey(t), arr(str, r.quarters!.n)]))) } : {}), ...(held ? {} : { greeting: str, lines: obj({ job: arr(str, 2), quest: arr(str, 2), gift: arr(str, 2) }) }) });
  return { name: 'recruit', system: 'You write character cards for a fantasy mercenary game. People talk plainly, as real people do. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
