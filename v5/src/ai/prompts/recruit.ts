// The reveal call for a recruit or a captive (D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the fighting styles, the old trade and the person, then writes Persona and Bio (D-0339).
// Schema order: picks, skins, name, personality, then public role/reputation.

import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

export function recruitPrompt(r: RecruitReq): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`;
  const lines = [
    r.captive ? `A captive's card: ${an(who)} the company holds prisoner, once ${an(r.background.toLowerCase())}.` : `A new mercenary's card: ${an(who)}, once ${an(r.background.toLowerCase())}.`,
    `Traits: ${list(r.traits) || 'none'}.`,
    `They already know ${gloss(r.wild)}.`,
  ];
  if (r.work.n) {
    lines.push(`work: the ${r.work.n === 1 ? 'other skill that fits' : `${num(r.work.n)} other skills that fit`} them best, from: ${list(r.work.deal.map(k => gloss(k)))}.`);
    props.work = arr(strEnum(r.work.deal), r.work.n);
  } else if (r.work.deal.length) lines.push(`They also know ${list(r.work.deal.map(k => gloss(k)))}.`);
  if (r.battle.n) {
    lines.push(`battle: the ${r.battle.n === 1 ? 'fighting style that fits' : `${num(r.battle.n)} fighting styles that fit`} them best, from: ${list(r.battle.deal.map(k => gloss(k)))}.`);
    props.battle = arr(strEnum(r.battle.deal), r.battle.n);
  } else if (r.battle.deal.length) lines.push(`They fight with ${list(r.battle.deal.map(k => gloss(k)))}.`);
  if (r.battle.deal.length) {
    const n = r.battle.n || r.battle.deal.length;
    const kinds = [...new Set(r.battle.deal.map(k => (k.endsWith('Magic') ? 'their school of magic' : k === 'Animal Companion' ? 'their beast' : 'their weapon')))];
    lines.push(`skins: for ${n === 1 ? 'the fighting style' : `each of the ${num(n)} fighting styles`} ${r.battle.n ? 'you picked' : 'above'}, the name their card shows beside it, one or two plain words: ${kinds.join(' or ')}.`);
    props.skins = arr(obj({ skill: strEnum(r.battle.deal), skin: str }), n);
  }
  const pronoun = r.gender === 'woman' ? 'her' : r.gender === 'man' ? 'him' : 'them';
  lines.push(
    `room: the style they want for their ${r.captive ? 'cell' : 'bedroom'}, from: ${list(r.styles)}.`,
    `background: their exact former trade in one or two words, a specific kind of ${r.background.toLowerCase()}.`,
    `name: a given name that fits them, starting with ${r.initial}.`,
    `persona: a short sentence about ${pronoun}: a familiar character archetype with an individual twist, fitting the traits.`,
    `bio: a short profile of their role, standing or reputation in the world.`,
    'Each fits within a hundred forty characters. Style examples from other characters:',
    'Persona: A loud, affectionate show-off with a sharp mind nobody expects. Bio: A veteran mercenary famous throughout the town for his bravado and skill.',
    "Persona: A charming, selfish opportunist who treats every cause as somebody else's business. Bio: A seasoned border guide who charges dearly for safe passage.",
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, persona: str, bio: str });
  return { name: 'recruit', system: 'You write character cards for a gritty fantasy mercenary game. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.', user: lines.join('\n'), schema: obj(props) };
}
