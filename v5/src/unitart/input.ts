// D-1209, D-1215 (docs/design/unit-art.md section 4): the merc facts the regenerate's writer prompt reads, taken from a Merc.
// Light on purpose: the web may import this one file of src/unitart (the pools and prompts stay with the server and the CLI).

import { COMMON_SKILLS, isBattleSkill, isWorkSkill, type WorkSkill } from '../engine/data/content';
import { bestSkill, dealBody } from '../engine/roster';
import type { Merc } from '../engine/types';

export type Fur = 'furry' | 'ears' | 'scales';
export interface ArtInput {
  id: string;
  name: string;
  race: string;            // the v5 race (catfolk, not the art table's catkin: artRace)
  gender: string;          // 'man' | 'woman'
  background: string;      // the background the recruit AI named (the trait's skin), else the trait's name
  weapon?: string;         // the fighting style trait's skin (the exact weapon or school); absent without a combat skill
  styles: string[];        // the style trait names, the fighting one first
  battle: string[];        // the combat classes held, the fighting one first
  traits: string[];        // personality, body (Tall, Short, ...), Body type and mark names (D-1212)
  personality: string[];   // the personality trait names (the spec's personality line)
  archetypes: string[];
  persona: string;
  bio: string;             // the backstory, never rewritten (D-1216)
  lore?: string;           // the player's own line (D-1216)
  workSkills: string[];    // the trade (job) first, then its other work skills by star
  body: string;            // the dealt art body (hunk, curvy, ...)
  heightCm: number;
  bulge: boolean;
  fur?: Fur;
  job: string;             // the work pose's trade
}

/** The art tables' race word (catfolk is "catkin" there). */
export const artRace = (race: string): string => (race === 'catfolk' ? 'catkin' : race);

export function artInput(m: Merc): ArtInput {
  const of = (kind: string) => m.traits.filter(t => t.kind === kind);
  const name = (kind: string) => of(kind)[0]?.name ?? '';
  const race = name('race'), gender = name('gender'), bg = of('background')[0], styles = of('style');
  // an older save without the art deal: dealt now on the same hashed stream (seed 0, so it is the same every time)
  const dealt = m.body && m.heightCm ? null : dealBody(0, m.id, race, gender);
  const job: WorkSkill = m.job ?? bestSkill(m);
  const held = Object.entries(m.skills).filter(([k, v]) => isWorkSkill(k) && k !== job && !((COMMON_SKILLS as readonly string[]).includes(k) && v!.star <= 1))
    .sort(([, a], [, b]) => b!.star - a!.star || b!.level - a!.level).map(([k]) => k);
  const fight = m.battle[0]?.skill;
  const battle = [...(fight ? [fight] : []), ...Object.keys(m.skills).filter(k => isBattleSkill(k) && k !== fight)];
  return {
    id: m.id, name: m.name, race, gender,
    background: bg?.skin ?? bg?.name ?? '',
    ...(fight && styles[0] ? { weapon: styles[0].skin ?? styles[0].name.toLowerCase() } : {}),
    styles: styles.map(t => t.name), battle,
    traits: [...of('personality'), ...of('body'), ...of('build'), ...of('mark')].map(t => t.name),
    personality: of('personality').map(t => t.name),
    archetypes: m.archetypes ?? [], persona: m.persona ?? '', bio: m.backstory,
    ...(m.lore ? { lore: m.lore } : {}),
    workSkills: [job, ...held],
    body: m.body ?? dealt?.body ?? '', heightCm: m.heightCm ?? dealt?.heightCm ?? 170,
    bulge: dealt ? !!dealt.bulge : !!m.bulge,
    ...((dealt ? dealt.fur : m.fur) ? { fur: (dealt ? dealt.fur : m.fur)! } : {}),
    job,
  };
}
