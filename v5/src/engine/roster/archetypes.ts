// D-0616, D-0617, D-0619: the Persona's archetype deal. The list and the trait pools are data (data/archetypes.json, exported by
// experiments/E-0215-…/scripts/export.py). Pure and hashed: no s.rng draw, so a replay deals the same and the golden never moves.

import { P } from '../params';
import data from '../data/archetypes.json';
import greetings from '../data/greetings.json';
import smallTalk from '../data/small-talk.json';
import thrallSpeech from '../data/pools/thrall-speech.json';
import { hash, hashPick } from '../util';
import type { BarkOn, Merc } from '../types';

export interface Archetype { name: string; what: string; gender: string; words?: Record<string, string>; clashes: string[]; talk?: string; temperament: string }
/** A dealt archetype: its name for this unit (the gendered word where it has one), its meaning, the trait whose pool dealt it and how it
 *  talks (E-0215 round 5: an authored cue, since the cheap model cannot invent an archetype's manner). */
export interface DealtArchetype { name: string; what: string; trait: string; talk: string }

export const ARCHETYPES: readonly Archetype[] = data.archetypes;
export const ARCHETYPE_POOLS: Readonly<Record<string, readonly string[]>> = data.byTrait;
const BY_NAME = new Map(ARCHETYPES.map(a => [a.name, a]));

/**
 * D-0619 the deal: P.ai.archetypeDeal archetypes spread evenly over the unit's personality traits (6 / 3+3 / 2+2+2), each pool
 * ordered by hash of `key` (`${seed}:${id}`). Skipped: a clash with any of its personality traits, one already dealt, a gendered
 * word of the other gender (a gender that is neither man nor woman gets the `any` ones, by their neutral name). A short hand is
 * topped up from the unit's pools in turn.
 */
export function dealArchetypes(key: string, personality: readonly string[], gender: string): DealtArchetype[] {
  const n = P.ai.archetypeDeal, traits = personality.filter(t => ARCHETYPE_POOLS[t]);
  if (!traits.length) return [];
  const g = gender === 'man' || gender === 'woman' ? gender : '';
  const fits = (a: Archetype): boolean => (a.gender === 'any' || a.gender === g) && !a.clashes.some(c => personality.includes(c));
  const order = traits.map(t => ARCHETYPE_POOLS[t]!.filter(x => fits(BY_NAME.get(x)!))
    .map(x => [x, hash(`${key}:arch:${t}:${x}`)] as const).sort((a, b) => a[1] - b[1]).map(x => x[0]));
  const taken = new Set<string>(), out: DealtArchetype[] = [], at = traits.map(() => 0);
  const next = (i: number): boolean => {
    const pool = order[i]!;
    while (at[i]! < pool.length) {
      const x = pool[at[i]!++]!;
      if (taken.has(x)) continue;
      const a = BY_NAME.get(x)!;
      taken.add(x); out.push({ name: (g && a.words?.[g]) || a.name, what: a.what, trait: traits[i]!, talk: a.talk ?? '' });
      return true;
    }
    return false;
  };
  traits.forEach((_, i) => { for (let k = 0; k < Math.floor(n / traits.length) + (i < n % traits.length ? 1 : 0); k++) next(i); });
  for (let moved = true; out.length < n && moved;) { moved = false; for (let i = 0; i < traits.length && out.length < n; i++) moved = next(i) || moved; }
  return out;
}

/** A unit's deal, keyed by the game's seed and its id. */
export const unitArchetypes = (seed: number, m: Pick<Merc, 'id' | 'traits'>): DealtArchetype[] =>
  dealArchetypes(`${seed}:${m.id}`, m.traits.filter(t => t.kind === 'personality').map(t => t.name), m.traits.find(t => t.kind === 'gender')?.name ?? '');

/** An archetype's own name from any name it goes by ("team mom" → "team mom/dad"); undefined when none matches. */
const nameMemo = new Map<string, string | undefined>(); // D-1103 point 1471: every face drawn asked it (the lag), the tables never change
export const archetypeName = (word: string): string | undefined => {
  if (nameMemo.has(word)) return nameMemo.get(word);
  const r = archetypeNameNow(word);
  nameMemo.set(word, r);
  return r;
};
const archetypeNameNow = (word: string): string | undefined => {
  const w = word.toLowerCase();
  return ARCHETYPES.find(a => a.name === w || Object.values(a.words ?? {}).includes(w))?.name
    ?? Object.entries(ARCHETYPE_SHOWN).find(([, v]) => v === w)?.[0]; // a plain name typed back (point 1142)
};
/**
 * D-1103 point 1142 (the designer: "pls rename the geeky ones like the "danderer", "bara" etc into ordinary names (eg "muscular", etc). when
 * you are giving to AI you can still use the "bara" etc, just the DISPLAY needs to be fixed"): an archetype's player-facing name, by its
 * stored word (Claude's picks, for the designer's review); the stored word and every prompt keep the precise term.
 */
export const ARCHETYPE_SHOWN: Readonly<Record<string, string>> = {
  'onee-san': 'big sister', 'yamato nadeshiko': 'graceful lady', dandere: 'quiet and shy', hajidere: 'bashful', genki: 'bubbly',
  deredere: 'openly affectionate', gyaru: 'party girl', himbo: 'sweet lunk', tsundere: 'prickly softie', 'ojou-sama': 'noble lady',
  himedere: 'little princess', kamidere: 'god complex', kuudere: 'cool and distant', hinedere: 'sneering cynic', yandere: 'obsessive lover',
  kanedere: 'gold digger', nemuidere: 'sleepyhead', yottadere: 'tipsy flirt', kekkondere: 'marriage-minded', shundere: 'melancholic',
  inudere: 'puppy-loyal', chuunibyou: 'delusions of grandeur', 'chuunibyou hero': 'self-styled hero', 'chuunibyou villain': 'self-styled dark lord',
  cloudcuckoolander: 'oddball', 'stepford smiler': 'forced smile', 'deadpan snarker': 'dry wit', 'blood knight': 'battle-hungry',
  'knight templar': 'righteous fanatic', 'affably evil': 'charming villain',
};
/** The archetype as the player reads it (point 1142): the plain name where the stored word is a fandom term. */
export const archetypeShown = (word: string): string => ARCHETYPE_SHOWN[word.toLowerCase()] ?? word;
export const hyphen = (n: string): string => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** D-0761, D-0785, D-0954: a unit's voice set (E-0365's ids: the archetype's name in hyphens, then the gender): its `voice` pick, else its
 *  first archetype; a thrall the set of that archetype's thrall temperament (`thrall-<temperament>--<gender>`, D-0861); null without
 *  either. Looks only: the GUI plays the set's clips. */
export function voiceSetOf(m: Pick<Merc, 'voice' | 'archetypes' | 'traits'> & { thrall?: boolean; disposition?: string; thrallVoice?: string }): string | null {
  const g = m.traits.find(t => t.kind === 'gender')?.name, a = archetypeName(m.voice ?? m.archetypes?.[0] ?? '');
  if (!a || (g !== 'man' && g !== 'woman')) return null;
  return m.thrall ? `thrall-${hyphen(m.thrallVoice ?? m.disposition ?? ARCHETYPES.find(x => x.name === a)!.temperament)}--${g}` : `${hyphen(a)}--${g}`; // D-1103 point 1141: its stored disposition
}

/** D-1103 point 1383 (the designer: "add Broken, Well trained obedience, Content in slavery, Longing, Brainwashed, and one that covers
 *  someone who willingly enthralls themself"; "broken change to Broken will to keep it separate from resigned. change well trained to
 *  perfectly trained thrall. add willing and blind loyalty"; "also add a Dangerous disposition" (then "change dangerous to violent"); "and gagged defiant and gagged obedient"): what captivity made of a thrall, from E-0467's captivity tropes. Only
 *  Brainwashed is an archetype's temperament (the brainwashed archetype, point 1386); the rest come only from the player's pick on the card. Each carries a short gloss the art prompt reads. */
export const CAPTIVITY_DISPOSITIONS: Readonly<Record<string, string>> = {
  'Broken will': 'hollow and quiet, dull eyes, no fight left in them',
  'Perfectly trained': 'drilled and precise, standing straight, proud of flawless service',
  'Content in slavery': 'at ease and well fed, happy with this life and not wanting to leave',
  Longing: 'quietly sad, gazing far off, missing home and freedom',
  Brainwashed: 'a fixed, too-bright calm smile, the eyes a little glazed, glad to serve without knowing why',
  Willing: 'chose the collar for themself, calm and glad to be told what to do',
  'Blind loyalty': 'utterly loyal to the leader, eager, eyes always on the leader', // the art gloss names the leader; a thrall's lines may say "master" (point 1383)
  Violent: 'volatile and violent, ready to lash out without warning, kept on a short chain', // the designer: "also add a Dangerous disposition", then "change dangerous to violent"
  // the designer: "and gagged defiant and gagged obedient (so their \"voices\" are just muffles)"; the art draws no gag (the designer:
  // "ignore the gagged arts"), so the gloss says only the temper
  'Gagged defiant': 'furious and defiant, glaring, kept silent against their will',
  'Gagged obedient': 'quiet and obedient, eyes lowered, kept silent and accepting it',
};
/** D-1103 point 1383: the dispositions whose voice is only muffled sounds, never words (the designer: "their \"voices\" are just muffles"). */
export const GAGGED: ReadonlySet<string> = new Set(['Gagged defiant', 'Gagged obedient']);
/** D-1103 points 1141, 1383: a thrall's disposition is one of these: the thrall table's temperaments (D-0861: 20, each archetype's) and
 *  the captivity dispositions. */
export const TEMPERAMENTS: readonly string[] = [...new Set([...ARCHETYPES.map(a => a.temperament), ...Object.keys(CAPTIVITY_DISPOSITIONS)])].sort();
/** D-1103 point 1383: the art prompt's gloss on a disposition whose name alone could mislead the image model. */
export const DISPOSITION_GLOSS: Readonly<Record<string, string>> = { Masochistic: 'glad of the hard work and proud of the collar', ...CAPTIVITY_DISPOSITIONS };
/** D-1103 point 1141: a thrall's (or captive's) disposition: its stored one, else its first archetype's temperament ('' with none). */
export const dispositionOf = (m: Pick<Merc, 'archetypes'> & { disposition?: string }): string =>
  m.disposition ?? BY_NAME.get(archetypeName(m.archetypes?.[0] ?? '') ?? '')?.temperament ?? '';

/**
 * D-1103 point 1214 (E-0474; the designer: "create like 100-200 lines PER ARCHETYPE then engine can randomly give some it to the ai as
 * inspiration"): first words to the leader, written once by a lab model, keyed by archetype (data/greetings.json). General lines: no name,
 * trade or skill, so any unit of that kind can take one; the call adds its own name and skill. One is dealt per archetype the recruit call
 * shows, by hash of `key` (`${seed}:${id}`): no s.rng draw.
 */
export const GREETINGS: Readonly<Record<string, readonly string[]>> = greetings;
export const dealtGreeting = (key: string, word: string): string => {
  const pool = GREETINGS[archetypeName(word) ?? word];
  return pool?.length ? hashPick(`${key}:greet:${word}`, pool) : '';
};

/**
 * D-1103 point 1281 (E-0477; the designer on "Mind the rope, it bites": "yup fix it." / "how bout 100 per archetype instead?"): everyday
 * remarks, about a hundred per archetype, written once by a lab model (data/small-talk.json). One is dealt beside each archetype the
 * recruit call shows, as the greeting is, so the card's second speech example takes its voice's remark as the shape; no one line is
 * dealt to an eighth of the company (D-0624's eight fixed remarks seeded "That grey mule bit me." into every bite line).
 */
export const SMALL_TALK: Readonly<Record<string, readonly string[]>> = smallTalk;
export const dealtRemark = (key: string, word: string): string => {
  const pool = SMALL_TALK[archetypeName(word) ?? word];
  return pool?.length ? hashPick(`${key}:remark:${word}`, pool) : '';
};

/**
 * D-1103 point 1388 (amends D-0613 for thralls; E-0496's pool, the designer's rulings in its brief): what a thrall says to the leader, keyed
 * "<disposition>/<moment>" (greeting, job, quest, thanks), written once by a lab model (data/pools/thrall-speech.json). The AI-off text and
 * the thrall call's examples. Dealt by hash, never s.rng. A Patient bed and a relic both say the thanks line (the merc's `gift`).
 */
export type ThrallMoment = 'greeting' | 'job' | 'quest' | 'thanks';
export const THRALL_SPEECH: Readonly<Record<string, readonly string[]>> = thrallSpeech;
export const thrallMoment = (on: BarkOn | 'greeting'): ThrallMoment => (on === 'gift' ? 'thanks' : on);
/** One line of the disposition's pool for `on`, by hash of `key` ('' when the key has none). */
export const dealtThrallLine = (key: string, disposition: string, on: BarkOn | 'greeting'): string => {
  const pool = THRALL_SPEECH[`${disposition}/${thrallMoment(on)}`];
  return pool?.length ? hashPick(key, pool) : '';
};
/** `n` different lines of the disposition's pool for `on`, by hash of `key`: the thrall call's examples. */
export const dealtThrallLines = (key: string, disposition: string, on: BarkOn | 'greeting', n: number): string[] => {
  const left = [...(THRALL_SPEECH[`${disposition}/${thrallMoment(on)}`] ?? [])], out: string[] = [];
  for (let i = 0; out.length < n && left.length; i++) out.push(left.splice(hash(`${key}:${on}:${i}`) % left.length, 1)[0]!);
  return out;
};
/** Point 1388 (Claude's): a disposition's words for the thrall call: the captivity gloss (point 1383) as feeling only, its looks and
 *  restraints left out (a zero-context reader took "the eyes a little glazed" as a cue for stage directions; the art decides restraints,
 *  E-0496's brief); the 20 thrall-table temperaments go by their name alone, Masochistic with its gloss. */
const SPEECH_GLOSS: Readonly<Record<string, string>> = {
  'Broken will': 'hollow and quiet, no fight left in them', 'Perfectly trained': 'drilled and precise, proud of flawless service',
  'Content in slavery': 'at ease and well fed, happy with this life and not wanting to leave', Longing: 'quietly sad, missing home and freedom',
  Brainwashed: 'calm and glad to serve without knowing why', Willing: 'chose this life for themself, calm and glad to be told what to do',
  'Blind loyalty': 'utterly loyal to the leader, eager to please', Violent: 'volatile and violent, ready to lash out without warning',
  Masochistic: 'glad of the hard work and proud to serve',
};
export const thrallSpeechGloss = (d: string): string => SPEECH_GLOSS[d] ?? '';
/** Point 1388: the two dispositions whose manner the designer ruled, as one plain sentence for the thrall call (the pool's lines show it too).
 *  Brainwashed: "brainwashed should have smaller sentences, like unnaturally, kinda like mind controlled dialogues. eg.., Go...ing."
 *  Broken will: "broken will is incorrect. they should be like few words, words are hard. E.g., Y-yes... \"W-work...\"" */
export const THRALL_MANNER: Readonly<Record<string, string>> = {
  Brainwashed: 'Every line is very short and flat, like mind-controlled speech, with unnatural pauses that break a word or a phrase.',
  'Broken will': 'Speaking is hard for them: every line is one to three faint words, the first sound stuttered, trailing off.',
  // D-1103 point 1389 (the designer: "dont make exception for gagged thralls"): the gagged ones are asked too, told to write only muffles
  'Gagged defiant': 'They are gagged: every line is only muffled sounds through the gag, angry and protesting (like "Mmph!" or "Mm-mm!"), never a word.',
  'Gagged obedient': 'They are gagged: every line is only muffled sounds through the gag, soft and agreeable (like "Mm-hm." or "Mmh."), never a word.',
};

/** D-1103 point 1399 (the designer: thrall speech "is a whiplash compared to their disposition"; the thrall call is "the only AI call for
 *  voice"): a thrall's tone words with the AI off and until its call's reply lands, by disposition (Claude's words, the label shape of the
 *  card's "blunt, few words"). */
export const THRALL_TONE: Readonly<Record<string, string>> = {
  'Blind loyalty': 'eager, adoring', Brainwashed: 'flat, broken pauses', 'Broken will': 'faint, stammering, few words',
  'Captured noble': 'haughty, offended', Charmer: 'teasing, warm', 'Cheerful survivor': 'bright, chatty', Cold: 'curt, flat',
  'Content in slavery': 'easy, contented', Defiant: 'sullen, sharp', Devoted: 'warm, devoted', Docile: 'meek, eager to please',
  Dramatic: 'grand, theatrical', 'Earnest worker': 'earnest, dutiful', Enduring: 'steady, uncomplaining', Fearful: 'nervous, quick',
  'Gagged defiant': 'muffled, angry', 'Gagged obedient': 'muffled, soft', Longing: 'quiet, wistful', Masochistic: 'keen, hungry for work',
  Menacing: 'soft, unsettling', Obsessive: 'intent, clingy', 'Perfectly trained': 'crisp, formal', Resentful: 'bitter, short',
  Resigned: 'dry, tired', Schemer: 'smooth, probing', Serene: 'calm, gentle', Shy: 'timid, halting', Unruffled: 'relaxed, easygoing',
  Violent: 'harsh, threatening', Willing: 'calm, glad',
};
/** Point 1399: a thrall's speech examples with the AI off and until its call lands: a greeting and a job line of its disposition's pool. */
export const thrallVoiceLines = (key: string, disposition: string): string[] =>
  [dealtThrallLine(`${key}:voice:greeting`, disposition, 'greeting'), dealtThrallLine(`${key}:voice:job`, disposition, 'job')].filter(Boolean);

/** D-0619: the Persona with the AI off: the first dealt archetype's name, capitalised ('' with no deal). */
export const fallbackPersona = (deal: readonly DealtArchetype[]): string => (deal[0] ? deal[0].name[0]!.toUpperCase() + deal[0].name.slice(1) : '');
