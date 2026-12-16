// D-1103 point 1628 (the designer, 2026-12-16: "roll skills first, THEN, roll backgrounds, leaned by the skills. with this, the lean should
// be WAY stronger"; "let engine pick the skills, ai can pick background instead. offer it a choice"; "it should still be possible to get off
// background, just make it like 10% now"): a unit's background follows its rolled skills. The engine offers a few, the first its own pick
// (the AI off); the recruit call takes one of them (text/ai.ts).

import { P } from '../params';
import { BACKGROUNDS, type SkillName } from '../data/content';
import type { Merc, RngState } from '../types';
import { chance, weighted } from '../rng';

/** Its starred skills (over 1★), the best first. */
export const starredSkills = (m: Pick<Merc, 'skills'>): SkillName[] => (Object.entries(m.skills) as [SkillName, { star: number }][]).filter(([, k]) => k.star > 1).sort((a, b) => b[1].star - a[1].star).map(([k]) => k);

/** The skills a unit's story is about (the designer: "deal the highest skill, the any skill thats within 1 star from it", three at most):
 *  its main skill, then its others by star; a 1★ skill everyone holds is no story. */
export function storySkills(m: Pick<Merc, 'skills' | 'main'>): SkillName[] {
  const held = starredSkills(m), main = m.main && m.skills[m.main] ? m.main : held[0];
  if (!main) return [];
  const top = m.skills[main]!.star;
  return [main, ...held.filter(k => k !== main && top - m.skills[k]!.star <= P.roster.storyStars)].slice(0, P.roster.storySkills);
}

/** The backgrounds offered for these skills (storySkills, the best first), the engine's own pick first: ones the best skill suits, one that
 *  suits another of them too likelier, then ones the next skills suit (`held`: all its starred skills, the best first); on P.roster.offBackground of units, ones that suit none of them.
 *  `fav`: a faction's favoured backgrounds (D-1137). */
export function offerBackgrounds(r: RngState, skills: readonly SkillName[], held: readonly SkillName[], fav?: readonly string[]): string[] {
  const p = P.roster, all = Object.keys(BACKGROUNDS), suits = (b: string): number => skills.filter(k => BACKGROUNDS[b]!.includes(k)).length;
  const draw = (from: string[], n: number): string[] => {
    const left = from.slice(), out: string[] = [];
    while (out.length < n && left.length) {
      const b = weighted(r, left, x => (suits(x) > 1 ? p.twoSkillBackground : 1) * (fav?.includes(x) ? P.factions.leanWeight : 1));
      left.splice(left.indexOf(b), 1); out.push(b);
    }
    return out;
  };
  if (!skills.length || chance(r, p.offBackground)) return draw(all.filter(b => !suits(b)), p.backgroundOffer);
  const out: string[] = [];
  for (const k of [...skills, ...held]) out.push(...draw(all.filter(b => BACKGROUNDS[b]!.includes(k) && !out.includes(b)), p.backgroundOffer - out.length));
  return out;
}
