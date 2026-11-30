// engine/roster/artisan: D-1181 (D-1103 points 716-718; docs/design/relics.md section 7): the Reliquary's Artisan crafts the week's relic.
// Any unit, one place. It works at its own best skill (the highest working level it holds), or at the one the Skill notice names, even a
// low one: its work and Effectiveness read as any Job at that skill (base/rules workJob). The relic leans to that skill (its Skill
// quality) and to one of the skill's Types (data SKILL_TYPE_LEANS), at Likely. From the Reliquary's tier 2 a stock relic can be
// sacrificed as the material: the crafted relic takes its value, and it adds two Slight (20%) leans, its Type and its best-starred
// quality. Strength order: the notices, the crafter's skill, the material; a weaker lean of the same kind gives way.
//
// Randomness only from the rng passed in (s.rng at the call sites).

import { P } from '../params';
import { pick, type RngState } from '../rng';
import { ALL_SKILLS, SKILL_TYPE_LEANS, isBattleSkill, type RelicType, type SkillName } from '../data';
import type { GameState, Lean, Merc, Relic, RelicMade } from '../types';
import { allUnits } from '../util';
import { RELIQUARY, jobsOf } from '../base';
import { effLevel, noticeLeans, noticeSkill, noticeType } from './index';
import { leanChipText } from './tickets';
import { valueText } from './relics';

/** The kind two leans clash on: a Type lean, the Skill lean, or a found quality's group (one a kind on a relic ticket). */
export const leanKind = (l: Pick<Lean, 'group' | 'kind'>): string => (l.kind === 'Type' ? 'Type' : l.group);

/** The Skill quality a crafting skill leans the relic to: a work skill itself, a fighting class Combat, a magic class (Magic, Spirit) Magic. */
export const skillQuality = (k: SkillName): string => (isBattleSkill(k) ? (k === 'Magic' || k === 'Spirit' ? 'Magic' : 'Combat') : k);

/** The highest of `ks` the unit holds (Claude's reading of "the highest skill": the skill's own level, then the level it works at, then
 *  its star, then the list's order); none held: the first. */
function bestOf(m: Merc, ks: readonly SkillName[]): SkillName {
  const key = (k: SkillName): number[] => [m.skills[k]!.level, effLevel(m, k), m.skills[k]!.star];
  let best: SkillName | null = null;
  for (const k of ks) {
    if (!m.skills[k]) continue;
    if (!best) { best = k; continue; }
    const a = key(k), b = key(best), i = a.findIndex((x, j) => Math.abs(x - b[j]!) > 1e-9);
    if (i >= 0 && a[i]! > b[i]!) best = k;
  }
  return best ?? ks[0]!;
}

/**
 * D-1181 (point 716, the designer: "by default it should use the highest skill the assigned merc have, so it works for ALL skills ...
 * the upgrade fors kill selection allwos you to pick the skill"): the skill the Artisan crafts at: the one the Skill notice names (Combat
 * its best fighting class, Magic its best magic class), else its best skill of all it holds.
 */
export function artisanSkill(s: GameState, m: Merc): SkillName {
  const named = noticeSkill(s);
  if (named === 'Combat') return bestOf(m, ['Melee', 'Ranged']);
  if (named === 'Magic') return bestOf(m, ['Magic', 'Spirit']);
  if (named && (ALL_SKILLS as readonly string[]).includes(named)) return named as SkillName;
  return bestOf(m, ALL_SKILLS);
}

/** The unit in the Artisan's place this week (none on the quest's squad), or undefined. */
export function artisanOf(s: GameState): Merc | undefined {
  const b = s.base.buildings[RELIQUARY], k = jobsOf(RELIQUARY).findIndex(j => j.kind === 'worker');
  const id = k >= 0 ? b?.jobs[k]?.workers[0] : undefined;
  return id && !s.quest.plan.squad.includes(id) ? allUnits(s).find(u => u.id === id) : undefined;
}

/** The Types a crafting skill leans to (data SKILL_TYPE_LEANS; [] for none). */
export const craftTypes = (k: SkillName): readonly RelicType[] => SKILL_TYPE_LEANS[k] ?? [];

/**
 * The crafter's leans at Likely (P.relic.craftStrength): its skill's Skill quality, and one of its skill's Types (one picked by `r` when
 * it has two; none: no Type lean). A notice's lean of the same kind wins: the crafter's gives way.
 */
export function craftLeans(r: RngState, k: SkillName, notices: readonly Lean[]): Lean[] {
  const strength = P.relic.craftStrength, out: Lean[] = [{ group: 'Skill', name: skillQuality(k), strength }];
  const ts = craftTypes(k);
  if (ts.length) out.push({ group: 'Trait', kind: 'Type', name: ts.length > 1 ? pick(r, ts) : ts[0]!, strength });
  return out.filter(l => !notices.some(g => leanKind(g) === leanKind(l)));
}

/** D-1181 (point 717): the material slot opens at the Reliquary's bought tier 2 (P.relic.materialTier). */
export const materialOpen = (s: GameState): boolean => (s.base.buildings[RELIQUARY]?.tier ?? 0) >= P.relic.materialTier;
/** The relic in the material slot: in the stock (a held one is taken off first), the slot open; else null. */
export function reliquaryMaterial(s: GameState): Relic | null {
  const id = materialOpen(s) ? s.base.buildings[RELIQUARY]?.material : undefined;
  return (id && s.roster.relics.find(r => r.id === id && !r.holder)) || null;
}

/**
 * D-1181 (point 718: "i want the sacrificed relic to also have a (minor) impact on the result leans/quality"): the material's two leans at
 * Slight (20%), marked as the material's: its Type, and its best-starred quality (a found one with its star as the floor; its Skill
 * quality unstarred, as a relic ticket's Skill lean). Each gives way to any lean of its kind in `taken` (the stronger ones); the quality is
 * the best-starred one whose kind is still free (Claude's reading: so the material always tries to count).
 */
export function materialLeans(x: Relic, taken: readonly Lean[]): Lean[] {
  const strength = P.relic.materialStrength, free = (l: Pick<Lean, 'group' | 'kind'>): boolean => !taken.some(g => leanKind(g) === leanKind(l));
  const out: Lean[] = [];
  const type: Lean = { group: 'Trait', kind: 'Type', name: x.type, strength, from: 'material' };
  if (free(type)) out.push(type);
  const q = [...x.qualities].sort((a, b) => b.star - a.star).find(v => free({ group: v.group }));
  if (q) out.push({ group: q.group, name: q.value, ...(q.group === 'Skill' ? {} : { star: q.star }), strength, from: 'material' });
  return out;
}

/** What the Reliquary's next relic will carry, for both UIs' card: the Artisan, its skill, its Types, the material and the leans. */
export interface CraftPlan { artisan: Merc | undefined; skill: SkillName | null; types: readonly RelicType[]; typeFrom: 'notice' | 'skill' | 'none'; material: Relic | null; leans: Lean[] }
/**
 * The leans the next relic will carry as known now (the dealt ones come at End week): the notices', the crafter's (both its Types when it
 * has two: one is picked at End week) and the material's that do not give way.
 */
export function craftPlan(s: GameState): CraftPlan {
  const m = artisanOf(s), k = m ? artisanSkill(s, m) : null, notices = noticeLeans(s), material = reliquaryMaterial(s);
  const ts = k ? craftTypes(k) : [], strength = P.relic.craftStrength;
  const all: Lean[] = k ? [{ group: 'Skill', name: skillQuality(k), strength }, ...ts.map((t): Lean => ({ group: 'Trait', kind: 'Type', name: t, strength }))] : [];
  const craft = all.filter(l => !notices.some(g => leanKind(g) === leanKind(l)));
  const strong = [...notices, ...craft], leans = [...strong, ...(material ? materialLeans(material, strong) : [])];
  return { artisan: m, skill: k, types: ts, typeFrom: noticeType(s) ? 'notice' : ts.length ? 'skill' : 'none', material, leans };
}

/** Why the Artisan crafts at its skill, in words: "its best skill" or "the Skill notice's". */
export const craftWhy = (s: GameState): string => (noticeSkill(s) ? `the Skill notice's ${noticeSkill(s)}` : 'its best skill');

/**
 * D-1181: the Reliquary's craft in lines for both UIs (the text UI prints them; the web card shows the same facts as chips): who crafts at
 * which skill and level, the leans the next relic will carry (a two-Type skill's pair as "one of"), and the material slot.
 */
export function craftLines(s: GameState): string[] {
  const p = craftPlan(s), out: string[] = [];
  out.push(p.artisan && p.skill
    ? `Artisan: ${p.artisan.name} crafts at ${p.skill} Lv ${Math.round(effLevel(p.artisan, p.skill) * 10) / 10} (${craftWhy(s)}); the relic is "Made by ${p.artisan.name}".`
    : 'Artisan: nobody this week (any merc or thrall can take the place; it crafts at its best skill).');
  const crafterTypes = p.typeFrom === 'skill' ? p.leans.filter(l => l.kind === 'Type' && !l.from) : []; // no Type notice: the Type leans not the material's are the skill's
  const shown = p.leans.filter(l => !crafterTypes.includes(l)).map(leanChipText);
  if (crafterTypes.length > 1) shown.push(`${crafterTypes.map(leanChipText).join(' or ')} (one, at random)`);
  else if (crafterTypes.length) shown.push(leanChipText(crafterTypes[0]!));
  out.push(`Next relic leans: ${shown.length ? shown.join(' · ') : 'none yet (staff the Artisan)'}; more may be dealt at End week.`);
  if (!materialOpen(s)) out.push(`Material: the slot opens at the ${RELIQUARY}'s tier ${P.relic.materialTier} (sacrifice a stock relic: the crafted relic takes its value).`);
  else out.push(p.material
    ? `Material: ${p.material.name} ${p.material.star}★, ${valueText(p.material)}: the next relic takes its value; it is gone at End week if the Artisan works.`
    : 'Material: empty, so the next relic is at the lowest Value (put a stock relic in the slot to give its value).');
  return out;
}

/** "Made by Ilse Varn", plus " · Material: Frost Cloak" (both UIs' fact line on a crafted relic or its Unknown); '' when not crafted. */
export const madeText = (x: { made?: RelicMade }): string =>
  x.made ? `Made by ${x.made.name}${x.made.material ? ` · Material: ${x.made.material.name}` : ''}` : '';

/** The ticket's crafter facts (its `made`), set when the Artisan worked: who, the skill and the material. */
export const ticketMade = (m: Merc, k: SkillName, material: Relic | null): RelicMade =>
  ({ by: m.id, name: m.name, skill: k, ...(material ? { material: { name: material.name, type: material.type } } : {}) });
