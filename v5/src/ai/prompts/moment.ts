// The moment of the week (D-1127, D-1103 point 492): one call a week. The engine picked one interaction between two mercs (good or bad,
// where); the model writes the one line the paper prints, from the two mercs' own data (persona, traits, sample lines, how each stands to
// the other) and the place. No featured trait (point 492: "just give the ai writer the merc data").

import type { MomentReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str, strEnum } from './common';

/** a merc as one plain line: name, persona and traits, how they stand to the other, their own sample lines; empty parts left out */
function who(m: MomentReq['pair'][number]): string {
  // D-1103 point 1429 (the designer: "when thralls are in moments make sure the ai nknow theyre thralls/mercs"): each one's place first
  const role = m.thrall ? `a thrall, ${m.thrall}` : 'a mercenary';
  const about = [role, m.persona, m.traits.join(', ')].filter(Boolean).join('; '), says = m.examples.map(x => `"${x}"`).join(' ');
  return `${m.name}: ${about}.${m.leader ? ` ${m.name.split(' ')[0]} leads the company; the others call ${m.name.split(' ')[0]} ${m.leader}.` : ''}${m.epithet ? ` The company calls them ${m.name.split(' ')[0]} ${m.epithet}.` : ''}${m.gist ? ` Their past: ${m.gist.replace(/[.\s]+$/, '')}.` : ''}${m.tie ? ` To the other: ${m.tie}.` : ''}${says ? ` Says things like: ${says}` : ''}`;
}

const first = (name: string): string => name.split(' ')[0]!;
/** D-1103 point 1429: who the two are: two mercenaries; a master and a thrall (a merc and a thrall: a master and their thrall); or two
 *  thralls (slaves the company holds and works). */
const opening = (r: MomentReq): string => {
  const n = r.pair.filter(m => m.thrall).length;
  // the designer: "in particular thrall/merc intreaction is a master/thrall interaction"
  if (n === 1) { const m = r.pair.find(x => !x.thrall)!, t = r.pair.find(x => x.thrall)!; return `${first(m.name)}, a mercenary of the company, and ${first(t.name)}, ${first(m.name)}'s thrall (a slave),`; } // the designer: "its fine to say the thrall is the merc's thrall"
  return n === 0 ? 'Two mercenaries of the same company' : 'Two thralls (slaves the company holds and works)';
};

export function momentPrompt(r: MomentReq): AiPrompt {
  const user = [
    `${opening(r)} had a ${r.good ? 'good' : 'bad'} moment together ${r.place} this week.`,
    ...r.pair.map(who),
    // the master stands right after who they are (the zero-context reader: an afterthought behind the line's spec read as one)
    ...(r.pair.filter(m => m.thrall).length === 1 ? [`${first(r.pair.find(m => !m.thrall)!.name)} is ${first(r.pair.find(m => m.thrall)!.name)}'s master: what happened was between a master and their thrall.`] : []),
    '',
    // the zero-context reader check (D-1127): the first names given (a name like "Xiu Li" is unclear), the example's use said plainly
    ...(r.places ? [`where: where at the fort it happened, one of: ${r.places.join(', ')}.`] : []), // D-1103 point 1297: a building's room or outdoors
    `line: one plain sentence, ten to twenty words, telling one particular thing that happened between them there, in the past tense, naming them ${r.pair.map(m => m.name.split(' ')[0]).join(' and ')}. It fits who they are, around this loose theme, in your own words: ${r.theme}.`, // D-1103 point 1628: a dealt theme in place of one fixed example (28% of moments thanked someone)
  ].join('\n');
  return { name: 'moment', system: SYSTEM, user, schema: obj({ ...(r.places ? { where: strEnum(r.places) } : {}), line: str }) };
}
