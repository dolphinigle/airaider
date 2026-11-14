// The reveal call for a recruit or a captive ticket's Stranger, a thrall once kept (D-0428; D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the old trade and the person, then takes one or two of the dealt archetypes and writes the Persona from them (D-0618, D-0619), then Bio (D-0339). The fighting style and weapon are the fight call's (D-0561 item 8). D-0466, D-0467: the ticket's leans
// that applied are on the card as given facts (race, gender, traits, the skills they know and fight with); the model writes flavor around them.
// Schema order: picks, name, personality, then life history (D-0341), then the greeting (D-0594: its first words to the leader;
// D-0620, D-0622: plain talk to a stranger, its stance and whether it gives the name dealt by the engine, D-0614).
// D-0598: the first speech example is the card's line to the leader, the second an everyday remark.

import { P } from '../../engine/params';
import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { hash } from '../../engine/util';
import { an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

/** D-0618, D-0619, D-0622: the Persona samples (the designer's list), each with its traits and the archetypes it took (the traits match the pools). */
export const PERSONA_SAMPLES: [string, string, string][] = [
  ['Reckless, Diligent', 'klutz for Reckless', 'Diligent klutz'], // klutz sits in the Reckless and Diligent pools, not Chaste's
  ['Quiet, Kind', 'the stoic for Quiet, sweetheart for Kind', 'Stoic sweetheart'],
  ['Greedy, Cynical', 'miser for Greedy', 'Cynical miser'],
  ['Gregarious, Deceitful', 'genki for Gregarious, femme fatale for Deceitful', 'Genki femme fatale'],
  ['Brave, Gregarious', 'blood knight for Brave', 'Friendly blood knight'],
  ['Patient, Cruel', 'schemer for Patient', 'Cruel schemer'],
];

/** E-0215: the model copied the first of three card-line examples (5 of 16), so each call is dealt ONE card line and ONE greeting,
 *  hashed like the shape. D-0620, D-0622: plain lines only, each with its Persona: the gold-standard card lines (E-0215 gold-lines-v2.json)
 *  and the designer's own. */
export const CARD_SAMPLES: [string, string][] = [
  ['Shameless flirt', 'Hey cutie, checking up on me?'], ['Sleepy freeloader', 'Mm... is it lunch yet?'], ['Stoic himbo', 'Fed the horses. Should I feed them again?'],
  ['Handsome shrinking violet', 'Oh! Um. Hi. Did you need me?'], ['Cheerful daddy', "Hey, kiddo. Where's it hurt?"], ['Sharp-eyed miser', "Who left the lamp on? That's oil."],
  ['Gyaru blood knight', 'Ugh, so bored. Can we hit something?'], ['Cynical kuudere', 'Fine. Same as yesterday.'], ['Honest dandere', '...Your horse likes me.'],
];
/** D-0620, D-0621, D-0622: the designer-approved greetings (E-0215 gold-lines-v2.json's anchors) with their Personas, and the designer's Erik line */
export const GREET_SAMPLES: [string, string][] = [
  ['Laid-back cynic', "Name's Erik. Hear ya looking for someone good with plants?"],
  ['Stoic himbo', "Uh, hi. Torren. I'm good with a shield. That's about it."],
  ['Sleepy freeloader', "Oh, hey... I'm Isra. I shoot a crossbow. Do you guys do lunch?"],
  ['Cynical kuudere', 'Tarn. I set traps. Is this going to take long?'],
  ['Sharp-eyed miser', "I'm Nolwen. I cook. What's the pay? No, tell me now."],
  ['Handsome shrinking violet', "Oh! Um, hi. I'm Rolgar. I'm okay at digging. Is... is that useful?"],
  ['Cheerful daddy', "Hey there, kiddo! Name's Bodo. I patch people up. You sleeping okay? You look tired."],
  ['Gyaru blood knight', "Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?"],
  ['Hinedere foodie', "Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now."],
];
/** D-0614, D-0622: each dealt stance (engine text/ai.ts STANCES) in plain words, said about them (round 3: a gloss in speakable words was copied) */
export const STANCE_WORDS: Record<string, string> = {
  "heard you're hiring": 'they came because word got round that the company needs people', 'strictly business': 'they care about the pay and the terms',
  'sizing you up': 'they are not sure about the leader yet', 'you need me': 'they think the company needs them more than they need it',
  'nowhere better to be': 'they have nothing better going on', 'trial run': 'they will stay a while and see how it goes',
  eager: 'they really want to join', 'owes you': 'the company just got them out of trouble, and they feel they owe the leader',
};
const dealt = <T>(r: RecruitReq, k: string, xs: readonly T[]): T => xs[hash(`${r.ref}:${r.initial}:${r.atom}:${k}`) % xs.length]!;
/** E-0215 rounds 3, 3b: left to the model, one opener took most greetings ("Hey" 17 of 30, then "Hm" 23) and one topic most remarks
 *  (food 14, then the pay 12), so each call is dealt an opener and a topic, hashed like the samples (variety from dealt inputs) */
export const OPENERS = ['uh', 'um', 'oh', 'hm', 'hey', 'hi', 'hello', 'well'];
export const TOPICS = ['the leader', 'the work', 'a fight', 'the camp', 'food', 'sleep', 'the pay', 'the other mercs'];
/** the unit's personality traits, in deal order (each dealt archetype names the trait that dealt it) */
const personalityOf = (r: RecruitReq): string[] => [...new Set(r.archetypes.map(a => a.trait))];

export function recruitPrompt(r: RecruitReq): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`, pers = list(personalityOf(r)), multi = personalityOf(r).length > 1;
  const [cardT, card] = dealt(r, 'card', CARD_SAMPLES), [greetT, greet] = dealt(r, 'greet', GREET_SAMPLES);
  const lines = [
    `A character's card: ${an(who)}, once ${an(r.background.toLowerCase())}.${r.found ? ` How they were met: ${r.found}.` : ''}`,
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
    `room: their room's style, from: ${list(r.styles)}.`,
    `background: their exact former trade in one or two words, a specific kind of ${r.background.toLowerCase()}.`,
    `name: a given name that fits them, starting with ${r.initial}.`,
    // D-0618, D-0619: the dealt archetypes, each with its meaning and the trait it shows; take one or mix two, a word only for a trait they leave out
    'Archetypes that fit them, each with the trait it shows:',
    ...r.archetypes.map(x => `- ${x.name} (${x.trait}): ${x.what}`),
    'archetypes: the one that fits them best, or two that pull different ways, as cheerful and seductive.',
    // D-0622: one archetype takes one plain word for a trait it leaves out; two stand alone
    `persona: two to four words. With two archetypes, the two together. With one, one plain word in front for ${multi ? `one of their personality traits (${pers})` : 'one of their traits'} that it does not show.`,
    'speech: how they talk, two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting".',
    // D-0620, D-0622: the first words a real person says to a stranger; the stance and the name are dealt (D-0614). D-0613: a captive has no greeting
    ...(r.captive ? [] : [
      // E-0215 round 3: the stance gloss was copied, so the remark carries it, said about them
      `greeting: the first thing they say out loud to the leader of the mercenary company, a stranger they have just met. Everyday talk in very short sentences, the way this person talks: they may start with "${dealt(r, 'open', OPENERS)}", or go straight in. Then ${r.named ? 'their first name, then what they do' : 'what they do (their name can wait)'}, in plain words from their skills above, as "I cook" or "I'm good with a shield", then one ordinary remark or question about ${dealt(r, 'topic', TOPICS)} or something else small and right there, coloured by how they feel about joining: ${STANCE_WORDS[r.stance ?? ''] ?? ''}. Their persona shows in how they talk. Eight to eighteen words.`,
    ]),
    r.captive
      ? `speechExamples: two plain everyday remarks in their tone, three to eight words each, no numbers, as "Fine. I will go." or "Oh, lovely, soup again!"${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`
      : `speechExamples: two lines of small talk in their tone, three to nine words each: first what they say when the leader looks in on them later, about what they are doing right now or a question back, as ${an(cardT.toLowerCase())} might say "${card}"; second a plain everyday remark, as "Oh, lovely, soup again!"${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`,
    'bio: a short noun-phrase introduction beginning "A" or "An", rooted in their former trade and life so far.',
    'Bio and speech fit in a hundred forty characters. Examples from other characters:',
    ...PERSONA_SAMPLES.map(([t, took, p]) => `Persona (${t}; took ${took}): ${p}`),
    'Bio: A border guide who led caravans and smugglers through the marshes for a price.',
    ...(r.captive ? [] : [`Greeting (${greetT}): ${greet}`]),
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, archetypes: arr(strEnum(r.archetypes.map(x => x.name)), 2, 1), persona: str, speech: str, speechExamples: arr(str, P.ai.speechExamples), bio: str, ...(r.captive ? {} : { greeting: str }) });
  return { name: 'recruit', system: 'You write character cards for a fantasy mercenary game. People talk plainly, as real people do. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
