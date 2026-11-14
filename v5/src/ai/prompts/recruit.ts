// The reveal call for a recruit or a captive ticket's Stranger, a thrall once kept (D-0428; D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the old trade and the person, then takes one or two of the dealt archetypes and writes the Persona from them (D-0618, D-0619), then Bio (D-0339). The fighting style and weapon are the fight call's (D-0561 item 8). D-0466, D-0467: the ticket's leans
// that applied are on the card as given facts (race, gender, traits, the skills they know and fight with); the model writes flavor around them.
// Schema order: picks, name, personality, then life history (D-0341), then the greeting (D-0594: its first words to the leader).
// D-0598: the first speech example is the card's line to the leader, the second an everyday remark.

import { P } from '../../engine/params';
import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { hash } from '../../engine/util';
import { an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

/** D-0618, D-0619: the Persona samples, each with its traits and the archetypes it took (the designer's three phrases; the traits match the pools). */
export const PERSONA_SAMPLES: [string, string, string][] = [
  ['Proud, Kind', 'tsundere and ice queen, both Proud', 'Tsundere ice queen with a good heart'],
  ['Gregarious, Deceitful', 'genki for Gregarious, femme fatale for Deceitful', 'Genki femme fatale'],
  ['Reckless, Diligent', 'klutz, Reckless', 'Diligent klutz'], // klutz sits in the Reckless and Diligent pools, not Chaste's
];

/** E-0215: the model copied the first of three card-line examples (5 of 16), so each call is dealt ONE card line and ONE greeting,
 *  hashed like the shape, from personalities far apart (the designer's two lines kept). */
export const CARD_SAMPLES: [string, string][] = [
  ['Lustful', 'Hey cutie, checking up on me?'], ['Greedy', 'Boss! Got work for me?'], ['Cynical', 'Let me guess. More work?'],
  ['Craven', 'Is something wrong? Did I mess up?'], ['Kind', 'You look worn out. Sit a while.'], ['Proud', 'Hmph. Took you long enough.'],
  ['Lazy', 'Shh. I was napping.'], ['Wrathful', 'What? Who needs hitting?'],
];
// D-0610: the greeting is a gacha-style self-introduction: the first name, then what the unit is good at (the designer's Erik line kept)
export const GREET_SAMPLES: [string, string][] = [
  ['Cynical, Calm; good at Nature', "Name's Erik. Hear ya looking for someone good with plants?"],
  ['Proud, Brave; fights with Melee', "I am Aldric. Nobody stands against me up close."],
  ['Quiet, Kind; good at Doctor', "Um, I'm Lina. I can tend your wounds, if you'll have me."],
  ['Greedy, Gregarious; good at Negotiation', "Call me Dario! I'll haggle any merchant down. For a cut."],
  ['Lazy, Temperate; good at Cooking', "Bram. I cook. Just don't ask me to run anywhere."],
  ['Zealous, Honest; fights with Spirit', 'I am Odile. The gods heal through my hands, and they smite.'],
  ['Gregarious, Reckless; good at Mining', "Hi, I'm Pell! Got rock to break? I love a good dig!"],
  ['Lustful, Fickle; fights with Ranged', "Name's Vex, cutie. I never miss from range."],
  ['Proud, Kind; good at Tailoring', "I'm Mira. It's not like I want to mend your clothes or anything!"],
];
const dealt = (r: RecruitReq, k: string, xs: [string, string][]): [string, string] => xs[hash(`${r.ref}:${r.initial}:${r.atom}:${k}`) % xs.length]!;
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
    'archetypes: the one that fits them best, or two to mix.',
    // E-0215 round 1: a one-trait unit's archetypes all show its trait, so its line has no tail (told one, it added a mood or body word)
    multi
      ? `persona: the archetype you took, or the two mixed, in two to five words. If one of their personality traits (${pers}) is not the trait of what you took, add it as one plain word in front, or as a short "with a ..." phrase at the end.`
      : 'persona: the archetype you took, or the two mixed, in one to five words.',
    'speech: how they talk, two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting".',
    // D-0610: the greeting introduces them, gacha-style: the name, then what they are good at (a skill they picked or were given).
    // D-0613: a captive has no greeting and no line to the leader: two plain remarks (the voice sample), as before D-0598
    ...(r.captive ? [] : [`greeting: their first words to the leader of the mercenary company, like a character's first line in a gacha game: their first name, then what they are good at, as an offer: a way of fighting they have, else a skill they have (given or picked above), in plain words; one or two short sentences, eight to sixteen words, no numbers. Their traits colour how they say it.`]),
    r.captive
      ? `speechExamples: two plain everyday remarks in their tone, three to eight words each, no numbers, as "Fine. I will go." or "Oh, lovely, soup again!"${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`
      : `speechExamples: two lines in their tone, three to eight words each, no numbers: first to that leader looking in on them later, as a ${cardT} one might say "${card}"; second a plain everyday remark, as "Oh, lovely, soup again!"${r.quirk ? ' Exactly one of the two shows the quirk.' : ''}`,
    'bio: a short noun-phrase introduction beginning "A" or "An", rooted in their former trade and life so far.',
    'Bio and speech fit in a hundred forty characters. Examples from other characters:',
    ...PERSONA_SAMPLES.map(([t, took, p]) => `Persona (${t}; took ${took}): ${p}`),
    'Bio: A border guide who led caravans and smugglers through the marshes for a price.',
    ...(r.captive ? [] : [`Greeting (${greetT}): ${greet}`]),
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, archetypes: arr(strEnum(r.archetypes.map(x => x.name)), 2, 1), persona: str, speech: str, speechExamples: arr(str, P.ai.speechExamples), bio: str, ...(r.captive ? {} : { greeting: str }) });
  return { name: 'recruit', system: 'You write character cards for a gritty fantasy mercenary game. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
