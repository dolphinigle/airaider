// The reveal call for a recruit or a captive ticket's Stranger, a thrall once kept (D-0428; D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the fighting styles, the old trade and the person, then writes Persona and Bio (D-0339). D-0466, D-0467: the ticket's leans
// that applied are on the card as given facts (race, gender, traits, the skills they know and fight with); the model writes flavor around them.
// Schema order: picks, skins, name, personality, then life history (D-0341).

import { P } from '../../engine/params';
import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { hash } from '../../engine/util';
import { an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

/** D-0548 (Fable, persona-fable-3): the Persona's dealt shape, a pair of openers, or one opener for a one-sentence card ('' second).
 *  Cheap models vary only on dealt inputs; it is hashed from the request's own dealt atoms (no new field, no gameplay rng). */
export const SHAPES: [string, string][] = [
  ['Wants', 'Thinks'], ['Sure', 'Once'], ['Loves', 'Distrusts'], ['Misses', 'Wants'],
  ['Thinks', 'Proud of'], ['Hates', 'Treasures'], ['Needs', 'Never forgave'], ['Proud of', 'Fears'],
  ['Trusts', 'Lost'], ['Wants', ''], ['Sure', ''], ['Loves', ''],
];
export const personaShape = (r: RecruitReq): [string, string] => SHAPES[hash(`${r.ref}:${r.initial}:${r.atom}:persona`) % SHAPES.length]!;

export function recruitPrompt(r: RecruitReq): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`, [a, b] = personaShape(r);
  const shape = b ? `two short sentences, under twenty-five words, the first starting "${a}", the second "${b}"` : `one short sentence, under fifteen words, starting "${a}"`;
  const lines = [
    `A character's card: ${an(who)}, once ${an(r.background.toLowerCase())}.`,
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
    lines.push(`battle: the ${r.fights.length ? 'other ' : ''}${r.battle.n === 1 ? 'fighting style that fits' : `${num(r.battle.n)} fighting styles that fit`} them best, from: ${list(r.battle.deal.map(k => gloss(k)))}.`);
    props.battle = arr(strEnum(r.battle.deal), r.battle.n);
  } else if (r.battle.deal.length) lines.push(`They fight with ${list(r.battle.deal.map(k => gloss(k)))}.`);
  const styles = [...r.fights, ...r.battle.deal];
  if (styles.length) {
    const n = r.fights.length + (r.battle.n || r.battle.deal.length);
    const kinds = [...new Set(styles.map(k => (k.endsWith('Magic') ? 'their school of magic' : k === 'Animal Companion' ? 'their beast' : 'their weapon')))];
    const which = !r.battle.n ? 'above' : r.fights.length ? 'they fight with and you picked' : 'you picked';
    lines.push(`skins: for ${n === 1 ? 'the fighting style' : `each of the ${num(n)} fighting styles`} ${which}, the name their card shows beside it, one or two plain words: ${kinds.join(' or ')}.`);
    props.skins = arr(obj({ skill: strEnum(styles), skin: str }), n);
  }
  lines.push(
    `room: the style they prefer for their room, from: ${list(r.styles)}.`,
    `background: their exact former trade in one or two words, a specific kind of ${r.background.toLowerCase()}.`,
    `name: a given name that fits them, starting with ${r.initial}.`,
    `persona: ${shape}: who they are inside, not their habits. Kind traits give a kind inner life, harsh traits a harsh one that stays harsh, mixed traits a tug between them.`,
    'speech: how they talk, two or three plain tone words that fit their traits, as "blunt, few words" or "loud, boasting" or "formal, polite".',
    `speechExamples: ${num(P.ai.speechExamples)} plain everyday remarks in that tone, each three to eight words with no numbers, as "Fine. I will go." or "Oh, lovely, soup again!" or "After you, I insist."${r.quirk ? ' Exactly one of them shows the quirk; the other is plain.' : ''}`,
    'bio: a short noun-phrase introduction beginning "A" or "An", rooted in their former trade and life up to now.',
    'Bio and speech fit in a hundred forty characters. Examples from other characters:',
    'Persona (Kind, Diligent): Loves a full table and a job done right.',
    'Persona (Cruel, Greedy): Sure that the strong are owed whatever they can take. Once sold a partner for a horse and never looked back.',
    'Persona (Brave, Greedy): Wants the hardest fight and the biggest share. Thinks most people give up too early.',
    'Bio: A veteran mercenary who spent his career defending the town and training younger fighters.',
    'Bio: A border guide who led caravans and smugglers through the marshes for a price.',
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, persona: str, speech: str, speechExamples: arr(str, P.ai.speechExamples), bio: str });
  return { name: 'recruit', system: 'You write character cards for a gritty fantasy mercenary game. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
