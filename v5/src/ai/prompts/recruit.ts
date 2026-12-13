// The reveal call for a recruit or a captive ticket's Stranger, a thrall once kept (D-0428; D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the old trade, then takes one or two of the dealt archetypes and writes the Persona from them (D-0618, D-0619), then Bio (D-0339). D-1186: the
// person's name is the engine's, handed over whole on the card's first line; the model never writes or completes it (D-1103 point 730). The fighting style and weapon are the fight call's (D-0561 item 8). D-0466, D-0467: the ticket's leans
// that applied are on the card as given facts (race (a human race's mask, D-0821), gender, traits, the skills they know and fight with); the model writes flavor around them.
// Schema order: picks, the trade, personality, then life history (D-0341), then the greeting (D-0594: its first words to the leader;
// D-0620, D-0622: plain talk to a stranger, whether it gives its dealt first name, D-0614). E-0215 round 5: each dealt archetype
// carries an authored "Talks" cue. D-1103 point 1214 (E-0474): each also carries a greeting dealt from its written pool, and the greeting
// takes the shape of its voice's one (the gold greetings and the "start with what they do" wording made 35 of 36 open "I'm X. I do Y");
// one gold card line from another Persona stays.
// D-0598: the first speech example is the card's line to the leader, the second an everyday remark.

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
  const order = (k: string, xs: readonly GoldSample[]): GoldSample[] => [...xs].sort((x, y) => hash(`${r.ref}:${r.name}:${r.atom}:${k}:${x.id}`) - hash(`${r.ref}:${r.name}:${r.atom}:${k}:${y.id}`));
  return { greets: order('greet', ok).slice(0, 2), cards: order('card', ok.filter(g => g.card)).slice(0, 1) };
}

/** `skip`: a gold id whose own lines stay out of the deal (the lab, so a round is not an echo of the gold) */
export function recruitPrompt(r: RecruitReq, skip?: string): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`, { cards } = recruitSamples(r, skip);
  // D-1103 point 1399 (the designer: thralls' bios "feels like its merc bio instead of thrall"; "it should be the only AI call for voice"):
  // a held unit (a captive, a thrall) is carded as one, its bio ending at its capture; the thrall call alone writes its voice
  const held = !!(r.captive || r.thrall);
  const lines = [
    held ? `A captive's card: ${r.name}, ${an(who)}, once ${an(r.background.toLowerCase())}, now a prisoner of a mercenary company.${r.found ? ` How they came to the company: ${r.found}.` : ''}`
      : `A character's card: ${r.name}, ${an(who)}, once ${an(r.background.toLowerCase())}.${r.found ? ` How they were met: ${r.found}.` : ''}`, // D-1186: the dealt name, whole
    `Traits: ${list(r.traits) || 'none'}.`,
    ...(r.quirk ? [`Speech quirk: ${r.quirk}.`] : []),
    ...(r.known.length ? [`They already know ${list(r.known.map(k => gloss(k)))}.`] : []),
    ...(r.fights.length ? [`They fight with ${list(r.fights.map(k => gloss(k)))}.`] : []),
  ];
  if (r.work.n) {
    lines.push(`work: the ${r.work.n === 1 ? 'other skill that fits' : `${num(r.work.n)} other skills that fit`} them best, from: ${list(r.work.deal.map(k => gloss(k)))}.`);
    props.work = arr(strEnum(r.work.deal), r.work.n);
  } else if (r.work.deal.length) lines.push(`They also know ${list(r.work.deal.map(k => gloss(k)))}.`);
  if (r.battle.n) {
    lines.push(`battle: the ${r.battle.n === 1 ? 'way of fighting that fits' : `${num(r.battle.n)} ways of fighting that fit`} them best, from: ${list(r.battle.deal.map(k => gloss(k)))}.`);
    props.battle = arr(strEnum(r.battle.deal), r.battle.n);
  } else if (r.battle.deal.length) lines.push(`They fight with ${list(r.battle.deal.map(k => gloss(k)))}.`);
  lines.push(
    `background: their exact former trade in one or two words, a specific kind of ${r.background.toLowerCase()}.`,
    // D-0618, D-0619: the dealt archetypes; E-0215 round 6 (the designer: prompts for cheap models are SIMPLE): the name and how it talks only
    // D-1103 point 1214 (E-0474): a merc's archetypes each carry a first greeting dealt from that archetype's pool
    // point 1281 (E-0477): and an everyday remark from that archetype's pool (D-0624's eight fixed remarks seeded one motif into an eighth of the cards)
    held ? 'Archetypes that fit who they were:' : 'Archetypes that fit them, how each talks, and a first greeting and an everyday remark from someone of that kind:',
    ...r.archetypes.map(x => `- ${x.name}: ${held ? x.what : x.talk || x.what}${x.greet ? `. Greeting: "${x.greet}"` : ''}${x.remark ? ` Remark: "${x.remark}"` : ''}`),
    'archetypes: two of the six that are unlike each other, or one alone.',
    'persona: two or three words from the archetypes you took, as "Stoic himbo" or "Smug opportunist"; with one archetype, that word alone.',
    // D-0785: the voice set they speak with (E-0293: one recorded set per archetype and gender)
    'voice: the one of the archetypes you took that leads how they talk.',
    ...(held ? [] : ['speech: how they talk, two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting".']),
    ...(r.leader && !r.captive ? [`The player leads the company. Everyone calls the leader ${r.leader}; this character may too, in some lines.`] : []), // D-1103 point 914
    ...(held ? [] : [`speechExamples: two lines of small talk, three to nine words each: what they say when the leader drops by; then an everyday remark in the manner of the Remark shown for the voice you took, about a different small thing.${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`]),
    // D-0620, D-0622: the first words a real person says to a stranger, the name dealt (D-0614). D-0613: a captive has no greeting
    ...(held ? [] : [
      // D-1103 point 1214 (E-0474): shaped like the voice's dealt greeting, so the opening varies; D-0641: the skill is dealt (`does`), so the
      // line matches the card; D-0614, D-0622: the name only when dealt (about half)
      `greeting: their first words to the leader, a stranger: the greeting shown for the voice you took, said again in new words by this person, with what they do, ${r.does ? gloss(r.does) : 'one of their skills above'}, worked in${r.named ? ` and their first name, ${r.name.split(' ')[0]}` : ''}. Very short everyday sentences, eight to eighteen words.`,
      // D-0625, D-0626: two short lines each for the three things the player does to them again and again
      'lines: what they say when given a job, sent on a quest, or given an item: two of each, three to seven words, plain, not about any one job, quest or item, as "Fine. I\'ll get started."',
    ]),
    held ? 'bio: a noun-phrase introduction beginning "A" or "An", one or two sentences: their former trade and life, then how they came to be taken; it ends at the capture, saying nothing of how they feel now. Anyone else in it goes by a role (a captain, a brother), never a name.'
      : 'bio: a noun-phrase introduction beginning "A" or "An", rooted in their former trade and life so far; anyone else in it goes by a role (a mentor, a captain), never a name.', // D-1186: the engine names every person
    // D-1145 (D-1103 points 538-540, 594-595, 613): its own Quarters goods ride this call, picks on each tier's fixed pool, after the bio (they follow from who the card is)
    ...(r.quarters ? [`quarters: what they would like to keep in their room, to suit who they are, even before they own it: ${r.quarters.n === 1 ? 'one good' : `${num(r.quarters.n)} different goods`} from each list.`, // the reader check: wants, not what a plain drifter owns
      ...Object.entries(r.quarters.pools).map(([t, pool]) => `- ${quartersKey(t)}: ${list(pool)}`),
      // D-1103 point 1041 (the designer: "give them flavor texts by ai. for example, say a merc wants iron tools for T3. can write as iron tools (carvers for hobby)")
      'quartersUse: under the same list names, for each good picked in quarters, why they want it or what they do with it, without naming the good: two to six plain words, as "for a woodcarving hobby" or "to remember a lost sister".'] : []),
    // D-1103 point 1477 (the designer: "also double bio possible size pls"): the bio's room doubled, 140 to 280 characters
    ...(held ? ['The bio fits in two hundred eighty characters.', ...(r.bioLike ? [`Another captive's bio, for its shape only (write this one's own, in new words): ${r.bioLike}`] : [])]
      : ['The bio fits in two hundred eighty characters, the speech in a hundred forty. Examples from other characters:', 'Bio: A border guide who led caravans and smugglers through the marshes for a price.',
        ...cards.map(g => `Card line (${g.persona}): ${g.card}`)]),
  );
  Object.assign(props, { background: str, archetypes: arr(strEnum(r.archetypes.map(x => x.name)), 2, 1), persona: str, voice: strEnum(r.archetypes.map(x => x.name)), ...(held ? {} : { speech: str, speechExamples: arr(str, P.ai.speechExamples) }), bio: str, ...(r.quarters ? { quarters: obj(Object.fromEntries(Object.entries(r.quarters.pools).map(([t, pool]) => [quartersKey(t), arr(strEnum(pool), r.quarters!.n)]))), quartersUse: obj(Object.fromEntries(Object.keys(r.quarters.pools).map(t => [quartersKey(t), arr(str, r.quarters!.n)]))) } : {}), ...(held ? {} : { greeting: str, lines: obj({ job: arr(str, 2), quest: arr(str, 2), gift: arr(str, 2) }) }) });
  return { name: 'recruit', system: 'You write character cards for a fantasy mercenary game. People talk plainly, as real people do. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
