// The recruit call (mercs.md D-0114, D-0149, D-0021): one call at a pull. The model names the recruit, writes the clipped description
// and the stored image line, and names each skill the merc's own way (the exact name over the core skill). The switch (v4-scope owed
// item 1): with 'ai' it also picks the skills from the engine's deals (2 starting + the Lv 3 offer, 2 starting check + the Lv 5 offer);
// with 'engine' (and for starters) the engine's picks are given and the model only writes. Schema order: picks, skins, then the
// writing, so the image's weapon and the description's deed follow from the picks.

import type { AiRequest } from '../../engine/types';
import { SKILLS } from '../../engine/data/abilities';
import type { AiPrompt, RecruitSkills } from '../types';
import { PEOPLE, SKILL_GLOSS, SYSTEM, arr, obj, str, strEnum, type Schema } from './common';

type Req = Extract<AiRequest, { kind: 'recruit' }>;
const tag = (s: string): string => {
  const k = SKILLS[s];
  if (k?.kind === 'weapon') return `${s} (weapon)`;
  if (k?.kind === 'magic') return `${s} (magic)`;
  return SKILL_GLOSS[s] ? `${s} (${SKILL_GLOSS[s]})` : s;
};

export function recruitPrompt(r: Req, mode: RecruitSkills): AiPrompt {
  const pick = mode === 'ai' && !r.fixed;
  const pp = r.people ? PEOPLE[r.people] : undefined;
  const lines = [
    `A recruit's hire card. Who: ${pp ? `${pp[0]} ${r.gender} (${pp[1]})` : `${r.race} ${r.gender}`}, ex-${r.background.toLowerCase()}. Traits: ${r.traits.join(', ') || 'none'}.`,
    ...(r.found ? [`Found: ${r.found}`] : []),
  ];
  const skins = pick ? [...r.deal.battle, ...r.deal.check] : [...r.picks.battle, ...r.picks.lv3, ...r.picks.checks, ...r.picks.lv5];
  const props: Record<string, Schema> = {};
  const n = pick ? 10 : skins.length;
  if (pick) {
    const blood = r.deal.battle.some(b => SKILLS[b]?.blood);
    lines.push(
      `Battle skills dealt: ${r.deal.battle.map(tag).join(', ')}.`,
      `Check skills dealt: ${r.deal.check.join(', ')}.`,
      '',
      `skills: pick what fits who they are. battle: the 2 battle skills they start with, at least one weapon or magic${r.weapon ? `, and ${r.weapon} is one` : ''}. lv3: 3 other battle skills they may learn later. Across battle and lv3, at most one weapon${blood ? ' and one bloodline' : ''}. checks: the 2 check skills they start with. lv5: 3 other check skills for later.`,
    );
    props.skills = obj({ battle: arr(strEnum(r.deal.battle), 2), lv3: arr(strEnum(r.deal.battle), 3), checks: arr(strEnum(r.deal.check), 2), lv5: arr(strEnum(r.deal.check), 3) });
  } else {
    lines.push(`Skills: starts with ${[...r.picks.battle.map(tag), ...r.picks.checks].join(', ')}; may learn ${[...r.picks.lv3.map(tag), ...r.picks.lv5].join(', ')} later.`, '');
  }
  lines.push(
    `skins: for each of the ${n} skills ${pick ? 'you picked' : 'above'}, the name this merc's sheet shows beside it, 1 or 2 plain words: their weapon, their school of magic, or their word for the knack.`,
    `name: a given name that fits them, ${r.syllables ? `${r.syllables} syllable${r.syllables > 1 ? 's' : ''}, ` : ''}starting with ${r.initial}.`,
    `description: the hire card's text, clipped, concrete, a little wry: three fragments of 2 to 6 words, each ending in a period: their old job as a bare noun phrase, one deed${r.atom ? ` with the word "${r.atom}" in it` : ""} that shows a trait, a habit today${r.habit ? ` with the word "${r.habit}" in it` : ''} that shows another; the traits stay unnamed.`,
    `image: a portrait prompt for an image model, one plain sentence under 40 words: race, gender, build, the clothes of their old trade, the weapon or focus of their skills, hair, the ${r.keepsake} they carry, wear and tear.`,
  );
  props.skins = arr(obj({ skill: strEnum(skins), skin: str }), n);
  Object.assign(props, { name: str, description: str, image: str });
  return { name: 'recruit', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
