// D-1209, D-1215 (docs/design/unit-redraw.md section 4): the merc facts the regenerate's writer prompt reads, taken from a Merc.
// Light on purpose: the web may import this one file of src/unitart (the pools and prompts stay with the server and the CLI).

import { COMMON_SKILLS, isBattleSkill, isWorkSkill, type WorkSkill } from '../engine/data/content';
import { artKey, bestSkill, dealBody, dispositionOf, mainSkill } from '../engine/roster';
import { installedLook, type ArtUnit } from './shared';
import type { LookEdits, Merc } from '../engine/types';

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
  edits?: LookEdits;       // D-1103 points 1044, 1083: the player's rewrite of the written look, every line the splash reads (a splash or sprites redraw draws it)
  workSkills: string[];    // the trade (job) first, then its other work skills by star
  body: string;            // the dealt art body (hunk, curvy, ...)
  heightCm: number;
  fur?: Fur;
  job: string;             // the work pose's trade
  main?: string;           // D-1103 point 1019: the main skill, the one the art shows (the look, gear and splash build on it)
  disposition?: string;    // D-1103 point 1141: a thrall's stored disposition (its temperament; the restraints' weight and the poses' temperament read it)
  thrall?: true;           // D-1103 point 1055: a thrall: drawn in D-0861's thrall look (rags, a keepsake, a job piece, restraints), with its work tool
}

/** D-1103 point 923: the shared set a merc with no art of its own shows (img/units/<race>-<gender>/<key>, as the GUI's artBase names it),
 *  which the 'sprites' redraw poses; null for a unit with its own art, an uninstalled thrall/captive set, or no art key. */
export function setBaseOf(m: ArtUnit, available = (_base: string): boolean => true): string | null {
  if (m.artSet) return null;
  const shared = installedLook(m, available);
  if (shared) return shared.base;
  if (m.thrall || m.captive) return null;
  const k = artKey(m);
  return k ? `img/units/${k}` : null;
}
/** Whether a merc can take the 'sprites' redraw: its own kept look to pose, or the shared set's (point 923). */
export const canPose = (m: Merc): boolean => (!!m.artSet && !!m.look?.spec) || !!setBaseOf(m);

/** The art tables' race word (catfolk is "catkin" there). */
export const artRace = (race: string): string => (race === 'catfolk' ? 'catkin' : race);

/** D-1103 point 1518: a thrall's trade for its art: its main skill (point 1019, the art's; a tie at the top star was settled when it was
 *  made, point 1200), a combat skill counted like any other. Was its top skill by star, level, then name, so a tie always went to the
 *  alphabetically first (Animal Handling over Magic) whatever its main skill (the designer's hotfix, 2026-12-21). */
export function thrallTrade(m: Pick<Merc, 'skills' | 'main'>): string {
  return mainSkill(m) ?? bestSkill(m);
}

export function artInput(m: Merc): ArtInput {
  const of = (kind: string) => m.traits.filter(t => t.kind === kind);
  const name = (kind: string) => of(kind)[0]?.name ?? '';
  const race = name('race'), gender = name('gender'), bg = of('background')[0], styles = of('style');
  // an older save without the art deal: dealt now on the same hashed stream (seed 0, so it is the same every time)
  const dealt = m.body && m.heightCm ? null : dealBody(0, m.id, race, gender);
  // D-1103 point 1518 (the designer: "for thralls ... if they have a combat/magic skill, its ignored, and the 2nd highest skill is used
  // ... pls undo that. now that ranged and melee has buildings, we want them used too", "in particular for image gneerations"): a thrall's
  // (or captive's) trade is its top skill, a combat one too (the Colosseum's Gladiator, the Tournament Grounds' Marksman, the Mage Tower's
  // Mage, the Shrine's Priest); a merc's stays its best work skill (its fight poses show its combat)
  // the designer 2026-12-21 (a hotfix: "it usually ignore combat skills ... magic as main but it keeps drawing animal handling"): both read
  // the main skill (point 1019), as the shared sets do (artKey); a merc whose main skill is a combat one keeps its best work skill for the work pose
  const main = mainSkill(m) ?? undefined;
  const job: string = m.thrall || m.captive ? thrallTrade(m) : main && isWorkSkill(main) ? main : m.job ?? bestSkill(m);
  const held = Object.entries(m.skills).filter(([k, v]) => isWorkSkill(k) && k !== job && !((COMMON_SKILLS as readonly string[]).includes(k) && v!.star <= 1))
    .sort(([, a], [, b]) => b!.star - a!.star || b!.level - a!.level).map(([k]) => k);
  const fight = m.battle[0]?.skill;
  const battle = [...(fight ? [fight] : []), ...Object.keys(m.skills).filter(k => isBattleSkill(k) && k !== fight)];
  return {
    id: m.id, name: m.name, race, gender,
    background: bg?.skin ?? bg?.name ?? '',
    ...(fight && styles[0] && (!m.thrall || isBattleSkill(job)) ? { weapon: styles[0].skin ?? styles[0].name.toLowerCase() } : {}), // a thrall carries its work tool (point 1055); point 1518: a combat thrall its weapon
    styles: styles.map(t => t.name), battle,
    traits: [...of('personality'), ...of('body'), ...of('build'), ...of('mark')].map(t => t.name),
    personality: of('personality').map(t => t.name),
    archetypes: m.archetypes ?? [], persona: m.persona ?? '', bio: m.backstory,
    ...(m.lore ? { lore: m.lore } : {}),
    ...(m.thrall ? { thrall: true as const, ...(dispositionOf(m) ? { disposition: dispositionOf(m) } : {}) } : {}),
    ...(m.lookEdits ? { edits: { ...m.lookEdits } } : {}),
    workSkills: [job, ...held],
    body: m.body ?? dealt?.body ?? '', heightCm: m.heightCm ?? dealt?.heightCm ?? 170,
    ...((dealt ? dealt.fur : m.fur) ? { fur: (dealt ? dealt.fur : m.fur)! } : {}),
    job, ...(main ? { main } : {}),
  };
}
