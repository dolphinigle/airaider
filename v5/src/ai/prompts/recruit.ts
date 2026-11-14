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

/** D-0618, D-0619, D-0622: the Persona samples, each with its traits and the archetypes it took (the traits match the pools): two unlike
 *  archetypes, the first as a describing word, or one with a word for another trait (E-0215 round 3: a lone archetype took a synonym in front). */
export const PERSONA_SAMPLES: [string, string, string][] = [
  ['Quiet, Honest', 'the stoic for Quiet, himbo for Honest', 'Stoic himbo'],
  ['Calm, Kind', 'deadpan snarker for Calm, sweetheart for Kind', 'Deadpan sweetheart'],
  ['Craven', 'smug and opportunist, both Craven', 'Smug opportunist'],
  ['Calm, Cynical', 'cynic for Cynical, kuudere for Calm', 'Cynical kuudere'],
  ['Gregarious, Deceitful', 'genki for Gregarious, femme fatale for Deceitful', 'Genki femme fatale'],
  ['Brave, Gregarious', 'blood knight for Brave, a word for Gregarious', 'Friendly blood knight'],
];

/** E-0215: the model copied the first of three card-line examples (5 of 16), so each call is dealt ONE card line and ONE greeting,
 *  hashed like the shape. D-0620, D-0622: plain lines only, each with its Persona and what it cares about: the gold-standard card
 *  lines (E-0215 gold-lines-v2.json) and the designer's own. */
export const CARD_SAMPLES: [string, string, string][] = [
  ['Shameless flirt', 'the leader noticing them', 'Hey cutie, checking up on me?'], ['Sleepy freeloader', 'lunch and naps', 'Mm... is it lunch yet?'],
  ['Stoic himbo', 'the horses', 'Fed the horses. Should I feed them again?'], ['Handsome shrinking violet', 'being useful', 'Oh! Um. Hi. Did you need me?'],
  ['Cheerful daddy', 'whether people are looked after', "Hey, kiddo. Where's it hurt?"], ['Sharp-eyed miser', 'not wasting money', "Who left the lamp on? That's oil."],
  ['Gyaru blood knight', 'a good fight', 'Ugh, so bored. Can we hit something?'], ['Cynical kuudere', 'being left alone', 'Fine. Same as yesterday.'],
  ['Honest dandere', 'animals', '...Your horse likes me.'],
];
/** D-0620, D-0621, D-0622: the designer-approved greetings (E-0215 gold-lines-v2.json's anchors) and the designer's Erik line, each with its
 *  Persona, speech (tone words and a habit) and what it cares about, so the model sees the remark come from the care and the opener from the habit */
export const GREET_SAMPLES: [string, string, string, string][] = [
  ['Laid-back cynic', 'easy, drawling, drops little words', 'plants', "Name's Erik. Hear ya looking for someone good with plants?"],
  ['Stoic himbo', 'slow, simple, starts with "uh"', 'keeping things simple', "Uh, hi. Torren. I'm good with a shield. That's about it."],
  ['Sleepy freeloader', 'sleepy, slow, trails off', 'lunch and naps', "Oh, hey... I'm Isra. I shoot a crossbow. Do you guys do lunch?"],
  ['Cynical kuudere', 'flat, short, never asks twice', 'being left alone', 'Tarn. I set traps. Is this going to take long?'],
  ['Sharp-eyed miser', 'quick, sharp, cuts herself off', 'a fair wage, paid now', "I'm Nolwen. I cook. What's the pay? No, tell me now."],
  ['Handsome shrinking violet', 'soft, nervous, stammers', 'being useful', "Oh! Um, hi. I'm Rolgar. I'm okay at digging. Is... is that useful?"],
  ['Cheerful daddy', 'loud, cheerful, calls everyone kiddo', 'whether people are looked after', "Hey there, kiddo! Name's Bodo. I patch people up. You sleeping okay? You look tired."],
  ['Gyaru blood knight', 'bubbly, slangy, stretches words', 'a good fight', "Heyyy, I'm Tora! I do holy magic. Like, the hitting kind. We fighting soon?"],
  ['Hinedere foodie', 'dry, superior, starts with "hm"', 'good food', "Hm. So you're the boss. I shoot, and I cook better than whoever feeds you now."],
];
/** D-0614, D-0622: each dealt stance (engine text/ai.ts STANCES) as their attitude, never a phrase to say (E-0215 round 3: the phrase was copied) */
export const STANCE_WORDS: Record<string, string> = {
  "heard you're hiring": 'they heard the company was hiring and came to ask', 'strictly business': 'it is a job: they want the terms settled',
  'sizing you up': 'they have not decided about this company yet and want to know one thing first', 'you need me': 'they think this company needs them more than they need it',
  'nowhere better to be': 'they are only here because there was nowhere else to go', 'trial run': 'they will try it for a while before deciding',
  eager: 'they really want in', 'owes you': 'the company got them out of trouble and they mean to pay that back',
};
const dealt = <T>(r: RecruitReq, k: string, xs: readonly T[]): T => xs[hash(`${r.ref}:${r.initial}:${r.atom}:${k}`) % xs.length]!;
/** the unit's personality traits, in deal order (each dealt archetype names the trait that dealt it) */
const personalityOf = (r: RecruitReq): string[] => [...new Set(r.archetypes.map(a => a.trait))];

export function recruitPrompt(r: RecruitReq): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`, pers = list(personalityOf(r)), multi = personalityOf(r).length > 1;
  const [cardP, cardC, card] = dealt(r, 'card', CARD_SAMPLES), [greetP, greetS, greetC, greet] = dealt(r, 'greet', GREET_SAMPLES);
  const fighter = r.fights.length > 0 || r.battle.deal.length > 0;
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
    // D-0622, E-0215 round 3: two unlike archetypes, the first as a describing word, or one with a word only for another trait
    'archetypes: two of the six that are unlike each other, or one alone.',
    `persona: two or three words, four at most. With two, the first turned into a describing word, as "Stoic himbo". With one, ${multi ? `one plain word in front for another personality trait of theirs (${pers}) that it does not show, or the archetype alone` : 'the archetype alone'}.`,
    // E-0215 round 3: left to the model, every remark went to the pay or the stew and every opener was the same; the habit and the care carry the person
    'speech: how they talk: two plain tone words, then one verbal habit, as "sleepy, slow, trails off" or "loud, cheerful, calls everyone kiddo" or "flat, short, never asks twice".',
    ...(r.captive ? [] : ['cares: the one small everyday thing they care about most, fitting their persona, two to four words, as "naps", "a fair wage", "a good fight", "clean boots", "their own looks", "whether people have eaten" or "being left alone".']),
    r.captive
      ? `speechExamples: two plain everyday remarks in their tone, three to eight words each, no numbers, as "Fine. I will go." or "Oh, lovely, soup again!"${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`
      : `speechExamples: two lines of small talk with their habit, three to nine words each, about what they care about: first what they say when the leader looks in on them later (what they are doing right now, or a question back), as ${an(cardP.toLowerCase())} who cares about ${cardC} might say "${card}"; second an everyday remark.${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`,
    // D-0620, D-0622: the first words a real person says to a stranger; the stance and the name are dealt (D-0614). D-0613: a captive has no greeting
    ...(r.captive ? [] : [
      `greeting: the first thing they say out loud to the leader of the mercenary company, a stranger they have just met. Everyday talk in very short sentences, opening the way their habit does, or with nothing. Then ${r.named ? 'their first name, then ' : ''}one thing they do, in the plainest words: their old trade${fighter ? ', how they fight' : ''} or one skill above, as "I cook" or "I'm good with a shield"${r.named ? '' : ' (their name can wait)'}. Then one ordinary remark or question about what they care about, said with their habit. In their own words it shows that ${STANCE_WORDS[r.stance ?? ''] ?? ''}. Their persona shows in how they talk. Eight to eighteen words.`,
    ]),
    'bio: a short noun-phrase introduction beginning "A" or "An", rooted in their former trade and life so far.',
    'Bio and speech fit in a hundred forty characters. Examples from other characters:',
    ...PERSONA_SAMPLES.map(([t, took, p]) => `Persona (${t}; took ${took}): ${p}`),
    'Bio: A border guide who led caravans and smugglers through the marshes for a price.',
    ...(r.captive ? [] : [`Greeting (${greetP}; ${greetS}; cares about ${greetC}): ${greet}`]),
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, archetypes: arr(strEnum(r.archetypes.map(x => x.name)), 2, 1), persona: str, speech: str, ...(r.captive ? {} : { cares: str }), speechExamples: arr(str, P.ai.speechExamples), bio: str, ...(r.captive ? {} : { greeting: str }) });
  return { name: 'recruit', system: 'You write character cards for a fantasy mercenary game. People talk plainly, as real people do. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
