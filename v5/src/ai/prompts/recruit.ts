// The reveal call for a recruit or a captive (D-0298, D-0304, D-0309): one call when the player meets a Stranger (and for each
// starter at new game, its skills fixed). The model picks the skills from the engine's deals and the room's Style, then names
// the fighting styles, the old trade and the person, and writes a very short backstory (D-0309: "merc backstory just very short").
// Schema order: picks, skins, then the writing, so the name and backstory follow from the picks.

import type { RecruitReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

export function recruitPrompt(r: RecruitReq): AiPrompt {
  const props: Record<string, Schema> = {}, who = `${r.race} ${r.gender}`;
  const lines = [
    r.captive ? `A captive's card: ${an(who)} the company holds prisoner, once ${an(r.background.toLowerCase())}.` : `A new mercenary's card: ${an(who)}, once ${an(r.background.toLowerCase())}.`,
    `Traits: ${list(r.traits) || 'none'}.`,
    ...(r.found ? [`First seen as: ${r.found}.`] : []),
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
  lines.push(
    `room: the style they want for their ${r.captive ? 'cell' : 'bedroom'}, from: ${list(r.styles)}.`,
    `background: their exact old trade, one or two words, narrower than ${r.background} (as Quarryman for Laborer).`,
    `name: a given name that fits them, starting with ${r.initial}.`,
    `backstory: the line on their card, one short sentence under fourteen words told about ${r.gender === 'woman' ? 'her (she)' : r.gender === 'man' ? 'him (he)' : 'them (they)'}, concrete and a little wry: ${r.captive ? 'how the company caught them' : 'where they come from and why they signed on'}. It may mention ${r.atom}. Leave the traits unnamed.`,
  );
  Object.assign(props, { room: strEnum(r.styles), background: str, name: str, backstory: str });
  return { name: 'recruit', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
