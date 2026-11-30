// engine/roster/artisan: D-1181 (D-1103 points 716-718; docs/design/relics.md section 7): the Reliquary's Artisan crafts the week's relic.
// Any unit, one place. It works at its own best skill (the highest working level it holds), or at the one the Skill notice names, even a
// low one: its work and Effectiveness read as any Job at that skill (base/rules workJob). The relic leans to that skill (its Skill
// quality) and, D-1182 (D-1103 point 723), to one of the skill's subtypes (data SKILL_SUBTYPE_LEANS), at Likely: the subtype decides the
// Type. The Type notice (point 724) names one of the Types those subtypes cover and narrows the pick to that Type's subtypes; a Type
// the crafter's skill does not cover lapses. From the Reliquary's tier 2 a stock relic can be sacrificed as the material. D-1182
// (points 719, 721; they replace point 718's two Slight leans): the material carries over by chance (P.relic.carry): its value always,
// shrunk by 5% or 10% half the time; one of its qualities 25% (it takes the place of the new relic's quality of its kind, the crafter's
// own Skill quality never; its star whole or 1/2 star lower). Its Type no longer carries: every skill leans a subtype, which decides it.
//
// Randomness only from the rng passed in (s.rng at the call sites).

import { P } from '../params';
import { chance, pick, type RngState } from '../rng';
import { ALL_SKILLS, SKILL_SUBTYPE_LEANS, SUBTYPE_TYPE, isBattleSkill, type RelicType, type SkillName } from '../data';
import type { GameState, Lean, LeanResult, Merc, Quality, Relic, RelicCarried, RelicMade, RelicMaterial, Ticket } from '../types';
import { allUnits } from '../util';
import { RELIQUARY, jobsOf } from '../base';
import { effLevel, noticeLeans, noticeSkill, noticeType, typeNoticeOpen } from './index';
import { leanChipText } from './tickets';
import { valueText } from './relics';
import { starText } from '../text';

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

/** D-1182 (point 723): the subtypes a crafting skill leans to (data SKILL_SUBTYPE_LEANS). */
export const craftSubtypes = (k: SkillName): readonly string[] => SKILL_SUBTYPE_LEANS[k] ?? [];
/** The Types a crafting skill's subtypes cover, in the list's order (the Type notice's picks, point 724). */
export const craftTypes = (k: SkillName): RelicType[] => [...new Set(craftSubtypes(k).map(x => SUBTYPE_TYPE[x]!).filter(Boolean))];
/** The skill the Reliquary crafts at now: the Artisan's (artisanSkill), else the work skill the Skill notice names; null for none known. */
export function craftSkill(s: GameState): SkillName | null {
  const m = artisanOf(s), k = noticeSkill(s);
  return m ? artisanSkill(s, m) : k && (ALL_SKILLS as readonly string[]).includes(k) ? k as SkillName : null;
}
/**
 * D-1182 (D-1103 point 724, the designer: "(i.e., betwen literature or art)"): the Type notice on a crafting skill: the Type it names when
 * the skill's subtypes cover it (`named`), or the Type it names that the skill does not cover (`lapsed`: the skill's own leans apply).
 */
export function noticeOn(s: GameState, k: SkillName | null): { named: RelicType | null; lapsed: RelicType | null } {
  const t = noticeType(s);
  if (!t || !k) return { named: null, lapsed: null };
  return craftTypes(k).includes(t) ? { named: t, lapsed: null } : { named: null, lapsed: t };
}
/** The subtypes the crafted relic may lean to: the skill's, narrowed to the Type notice's Type when it names one of the skill's Types. */
export const craftOptions = (k: SkillName, named: RelicType | null): string[] => craftSubtypes(k).filter(x => !named || SUBTYPE_TYPE[x] === named);

/**
 * The crafter's leans at Likely (P.relic.craftStrength): its skill's Skill quality (the Skill notice's wins over it), and one subtype of
 * its skill's (D-1182, point 723; one of `named`'s when the Type notice names one of the skill's Types, point 724), picked by `r`: a Type
 * lean on that subtype's Type carrying the subtype.
 */
export function craftLeans(r: RngState, k: SkillName, notices: readonly Lean[], named: RelicType | null = null): Lean[] {
  const strength = P.relic.craftStrength, out: Lean[] = [{ group: 'Skill', name: skillQuality(k), strength }];
  const opts = craftOptions(k, named);
  if (opts.length) { const x = pick(r, opts); out.push({ group: 'Trait', kind: 'Type', name: SUBTYPE_TYPE[x]!, subtype: x, strength: named ? P.relic.noticeStrength : strength }); }
  return out.filter(l => !notices.some(g => leanKind(g) === leanKind(l)));
}
/** D-1182: the subtype a relic's crafted lean fixed (a hit Type lean carrying the subtype the relic has), else undefined: the relic call
 *  is given it as its one kind (the AI may pick another subtype only when none is fixed). */
export const leanedSubtype = (x: Pick<Relic, 'leans' | 'subtype' | 'type'>): string | undefined =>
  (x.leans ?? []).find(l => l.kind === 'Type' && l.hit && l.subtype && l.subtype === x.subtype && l.name === x.type)?.subtype;
/** A subtype lean in words: "one of Melee Weapon / Journal / Curio". */
export const subtypesText = (xs: readonly string[]): string => (xs.length > 1 ? `one of ${xs.join(' / ')}` : xs[0] ?? 'none');

/** D-1181 (point 717): the material slot opens at the Reliquary's bought tier 2 (P.relic.materialTier). */
export const materialOpen = (s: GameState): boolean => (s.base.buildings[RELIQUARY]?.tier ?? 0) >= P.relic.materialTier;
/** The relic in the material slot: in the stock (a held one is taken off first), the slot open; else null. */
export function reliquaryMaterial(s: GameState): Relic | null {
  const id = materialOpen(s) ? s.base.buildings[RELIQUARY]?.material : undefined;
  return (id && s.roster.relics.find(r => r.id === id && !r.holder)) || null;
}

// ------------------------------------------------------------ the material's carry-over (D-1182; D-1103 points 719, 721)

/** The material as the ticket keeps it (the relic itself is consumed when the ticket is dealt): name, Type, value, qualities. */
export const materialOf = (x: Relic): RelicMaterial => ({ name: x.name, type: x.type, value: x.value, qualities: x.qualities.map(q => ({ ...q })) });

/** D-1182 (point 721: "50% chance the value shrinks by 5 or 10%"): the material's value as it carries, and the share it shrank by (0: whole). */
export function shrinkValue(r: RngState, value: number): { value: number; shrink: number } {
  const c = P.relic.carry, by = chance(r, c.shrink) ? pick(r, c.shrinkBy) : 0;
  return { value: Math.round(value * (1 - by)), shrink: by };
}

/** A relic's quality slots: its found qualities' most (P.relic.foundCount's length) and its one Skill quality. */
const qualitySlots = (): number => P.relic.foundCount.length + 1;
/** A rolled relic's lean results with each `got` read again from its qualities (a carried quality may have replaced one a lean landed). */
const regot = (ls: readonly LeanResult[], qs: readonly Quality[]): LeanResult[] => ls.map(l => {
  if (l.kind === 'Type' || l.got == null) return l;
  const q = qs.find(x => x.group === l.group && x.value === l.name), { got: _got, ...rest } = l;
  return q ? { ...rest, got: q.star } : rest;
});

/**
 * D-1182 (D-1103 point 719: "it should have a CHANCE to transfer another aspect of the relic, e.g., one of its skill stars, etc, with
 * randomization"; point 721): at the reveal, one of the material's qualities may carry onto the rolled relic.
 * - **One quality** (P.relic.carry.quality): one of its qualities picked at random; its star whole or 1/2 star lower (even odds, never
 *   under 1 star). It takes the place of the new relic's quality of the same kind (group), not added on top. The crafter's own Skill
 *   quality (a Skill lean that hit: the crafter's or the Skill notice's) is never overwritten: a carried Skill quality then takes a free
 *   quality slot, or does not carry; a quality of a kind the relic lacks takes a free slot the same way. A Skill quality the relic
 *   already holds by name does not carry twice (Claude's reading).
 * Its Type does not carry (D-1103 point 724): the crafter's subtype lean decides the Type, and every skill leans one.
 * The rolls draw from `r` (s.rng); `carried` says which came over.
 */
export function carryOver<T extends { qualities: Quality[]; leans?: LeanResult[] }>(r: RngState, x: T, mat: RelicMaterial): T & { carried: RelicCarried } {
  const c = P.relic.carry, carried: RelicCarried = {};
  let qualities = x.qualities.map(q => ({ ...q }));
  const pool = mat.qualities ?? [];
  if (pool.length && chance(r, c.quality)) {
    const q0 = pick(r, pool), q: Quality = { ...q0, star: chance(r, c.wholeStar) ? q0.star : Math.max(1, q0.star - 0.5) };
    const guard = q.group === 'Skill' && (x.leans ?? []).some(l => l.group === 'Skill' && l.hit); // the crafter's own Skill quality
    const at = qualities.findIndex(v => v.group === q.group && !(guard && v.group === 'Skill'));
    const twice = qualities.some(v => v.group === q.group && v.value === q.value);
    if (at >= 0) { qualities[at] = q; carried.quality = q; }
    else if (!twice && qualities.length < qualitySlots()) { qualities = [...qualities, q]; carried.quality = q; }
  }
  return { ...x, qualities, ...(x.leans ? { leans: regot(x.leans, qualities) } : {}), carried };
}

const pct = (x: number): string => `${Math.round(x * 100)}%`;
/** A quality short, as the carry lines write it: "Frost 2★". */
export const carryQualityText = (q: Quality): string => `${q.value} ${starText(q.star)}`;
/**
 * D-1182: what may carry from the material, before the reveal, in words for both UIs: "may carry from the Frost Cloak: one of Frost ★★ /
 * Leadership ★ (25%) · value 300 (may shrink up to 10%)". `dealt`: the ticket's value as dealt (the shrink rolled
 * then); absent, the value is still to roll (the Reliquary's card).
 */
export function carryText(mat: RelicMaterial, dealt?: { value: number; shrink: number }): string {
  const c = P.relic.carry, qs = mat.qualities ?? [], max = Math.max(...c.shrinkBy), whole = mat.value ?? 0;
  const parts = [
    ...(qs.length ? [`${qs.length > 1 ? 'one of ' : ''}${qs.map(carryQualityText).join(' / ')} (${pct(c.quality)})`] : []),
    dealt ? (dealt.shrink ? `value ${dealt.value} (shrank ${pct(dealt.shrink)} from ${Math.round(whole)})` : `value ${dealt.value} (kept whole)`) : `value ${Math.round(whole)} (may shrink up to ${pct(max)})`,
  ];
  return `may carry from the ${mat.name}: ${parts.join(' · ')}`;
}
/** D-1182: a crafted relic Unknown's carry line (its value dealt), '' for one with no material. */
export const ticketCarryText = (t: Pick<Ticket, 'made' | 'value'>): string =>
  (t.made?.material ? carryText(t.made.material, { value: Math.round(t.value ?? 0), shrink: t.made.carried?.shrink ?? 0 }) : '');
/** D-1182: what did carry, after the reveal: "from the Frost Cloak: Frost ★½ · value shrank 5%" ('' when not crafted from a material). */
export function carriedText(made: RelicMade | undefined): string {
  const m = made?.material, c = made?.carried;
  if (!m) return '';
  const parts = [...(c?.quality ? [carryQualityText(c.quality)] : []), c?.shrink ? `value shrank ${pct(c.shrink)}` : 'value whole'];
  return `from the ${m.name}: ${parts.join(' · ')}`;
}

/** What the Reliquary's next relic will carry, for both UIs' card: the Artisan, its skill, the subtypes it may lean to (narrowed by the
 *  Type notice; `lapsed` a named Type the skill does not cover), the material and the leans known now. */
export interface CraftPlan { artisan: Merc | undefined; skill: SkillName | null; subtypes: string[]; named: RelicType | null; lapsed: RelicType | null; material: Relic | null; leans: Lean[]; carry: RelicMaterial | null }
/**
 * The leans the next relic will carry as known now (the dealt ones come at End week): the Skill notice's and the crafter's Skill lean;
 * the subtype lean is one of `subtypes`, picked at End week; and what may carry from the material (D-1182), its rolls at End week and the
 * reveal.
 */
export function craftPlan(s: GameState): CraftPlan {
  const m = artisanOf(s), k = m ? artisanSkill(s, m) : null, notices = noticeLeans(s), material = reliquaryMaterial(s), on = noticeOn(s, k);
  const craft: Lean[] = k ? [{ group: 'Skill', name: skillQuality(k), strength: P.relic.craftStrength }] : [];
  return {
    artisan: m, skill: k, subtypes: k ? craftOptions(k, on.named) : [], ...on, material,
    leans: [...notices, ...craft.filter(l => !notices.some(g => leanKind(g) === leanKind(l)))], carry: material ? materialOf(material) : null,
  };
}
/** The subtype lean in words for both UIs: "◉ Likely one of Melee Weapon / Journal / Curio (its Type follows)"; '' with no crafter. */
export const subtypeLeanText = (p: Pick<CraftPlan, 'subtypes'>): string => (p.subtypes.length ? `◉ Likely ${subtypesText(p.subtypes)} (its Type follows)` : '');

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
  const shown = [...p.leans.map(leanChipText), ...(p.subtypes.length ? [subtypeLeanText(p)] : [])];
  if (p.lapsed) out.push(`Type notice: ${p.lapsed}: not this crafter's (${p.skill} leans ${subtypesText(p.subtypes)}); the skill's own leans apply.`);
  out.push(`Next relic leans: ${shown.length ? shown.join(' · ') : 'none yet (staff the Artisan)'}; more may be dealt at End week.`);
  if (!materialOpen(s)) out.push(`Material: the slot opens at the ${RELIQUARY}'s tier ${P.relic.materialTier} (sacrifice a stock relic: the crafted relic takes its value).`);
  else out.push(p.material
    ? `Material: ${p.material.name} ${p.material.star}★, ${valueText(p.material)}: the next relic ${carryText(p.carry!)}; it is gone at End week if the Artisan works.`
    : 'Material: empty, so the next relic is at the lowest Value (put a stock relic in the slot: its value carries, and maybe a quality or its Type).');
  return out;
}

/** "Made by Ilse Varn", plus " · Material: Frost Cloak" (both UIs' fact line on a crafted relic or its Unknown), and D-1182 what carried
 *  from it on a relic (" (carried from the Frost Cloak: Frost 1½★ · value whole)"); '' when not crafted. */
export const madeText = (x: { made?: RelicMade; qualities?: Quality[] }): string =>
  x.made ? `Made by ${x.made.name}${x.made.material ? ` · Material: ${x.made.material.name}${x.qualities ? ` (carried ${carriedText(x.made)})` : ''}` : ''}` : '';

/** The ticket's crafter facts (its `made`), set when the Artisan worked: who, the skill, the material (D-1182: kept whole) and the share
 *  its value shrank by. */
export const ticketMade = (m: Merc, k: SkillName, material: RelicMaterial | null, shrink = 0): RelicMade =>
  ({ by: m.id, name: m.name, skill: k, ...(material ? { material, carried: shrink ? { shrink } : {} } : {}) });
