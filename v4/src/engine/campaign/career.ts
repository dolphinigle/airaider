// A merc's career in campaign mode: starters, merc XP and level ups, skill XP, check coins.
// mercs.md Level and XP (D-0102, D-0105, D-0163), Level up (D-0018, D-0102, D-0104, D-0175); E-0010 skill XP working model; base.md Start.

import { P } from '../params';
import * as R from '../rng';
import type { RngState } from '../rng';
import type { Ability, Career, Stat, Unit } from '../types';
import { ability } from '../data/abilities';
import { applyMods } from '../data/abilityMods';
import { CHECK_SKILLS, SKILLS } from '../data/abilities';
import { STYLE_EMOJI, baseMaxHp, equipFour, generateMerc, levelUpStats, mercKit, NAMES, type MercGenOpts } from '../data/mercgen';
import * as T from '../text';
import { H } from '../fight/hooks';
import { stat } from '../fight/core';

const C = P.camp;

// ------------------------------------------------------------ starters (base.md Start, D-0163, D-0167)

/** an equipped damaging card usable from rank 1 or 2 */
export const actsFront = (u: Unit): boolean => u.abilities.some(a => u.equipped.includes(a.id) && !!a.hit && a.from.some(r => r <= 2));

export function newMerc(rng: RngState, id: string, star: number, taken: Set<string>, facts: Partial<MercGenOpts> = {}): Unit {
  const { unit, info } = generateMerc(rng, { ...facts, id, level: 1, star, offers: true });
  if (taken.has(unit.name)) { // names stay unique in the roster, so every line says who
    const free = (NAMES[info.people ?? info.race] ?? NAMES.western!).filter(n => !taken.has(n));
    unit.name = free.length ? R.pick(rng, free) : `${unit.name} ${id.slice(1)}`;
  }
  const checks: Record<string, number> = {};
  for (const k of info.checks) checks[k.name] = 1; // check skills start at Lv 1 like the battle skills (working)
  unit.career = { info, xp: 0, skillXp: {}, checks, quests: 0, locker: [], stats0: { ...unit.stats! } } satisfies Career;
  unit.kit = { id: `k${id}`, name: T.starterKitName(rng), level: R.int(rng, P.base.startKit[0], P.base.startKit[1]), star: 1, mods: [], traits: [] }; // equipment.md starting kit
  rebuild(unit);
  return unit;
}

/** 3 Lv 1 mercs rolled like recruits (1★–2★), one a guaranteed 4★, at least two able to act from rank 1 or 2 */
export function starters(rng: RngState): Unit[] {
  const top = R.int(rng, 0, C.starters - 1), taken = new Set<string>(), out: Unit[] = [];
  const starOf = (i: number): number => (i === top ? C.starterTop : R.weighted(rng, C.starterStars, x => x[1])[0]);
  for (let i = 0; i < C.starters; i++) { const u = newMerc(rng, `m${i + 1}`, starOf(i), taken); taken.add(u.name); out.push(u); }
  // re-roll a non-front 1★–2★ starter until two can act from the front (working: the 4★ is kept as rolled)
  for (let tries = 0; tries < 40 && out.filter(actsFront).length < C.starterFront; tries++) {
    const i = out.findIndex((u, j) => j !== top && !actsFront(u));
    if (i < 0) break;
    taken.delete(out[i]!.name);
    out[i] = newMerc(rng, out[i]!.id, starOf(i), taken);
    taken.add(out[i]!.name);
  }
  return out;
}

// ------------------------------------------------------------ merc XP (mercs.md, D-0105, D-0163)

export const xpToNext = (level: number): number => (level >= C.levelCap ? Infinity : C.questsToLevel[level - 1]! * C.xpQuest);
/** level ups the merc's banked XP already pays for */
export function levelsReady(u: Unit): number {
  let xp = u.career?.xp ?? 0, lv = u.level, n = 0;
  while (xp >= xpToNext(lv)) { xp -= xpToNext(lv); lv++; n++; }
  return n;
}
/** ×1.5 a quest one level above the merc, ×2 for two or more; below: full to 1 below, 50% / 20% / none */
export function xpMult(questLevel: number, mercLevel: number): number {
  const d = questLevel - mercLevel;
  if (d >= 2) return C.xpAbove[1]!;
  if (d === 1) return C.xpAbove[0]!;
  return C.xpBelow[Math.min(4, -d)]!;
}
/** the below-level penalty alone (Beneath me: skill XP follows it, D-0105) */
export const belowPenalty = (questLevel: number, mercLevel: number): number => C.xpBelow[Math.min(4, Math.max(0, mercLevel - questLevel))]!;
/** increased XP: INT 3% a point from 10 (D-0084 → D-0200), Chaste / Lustful */
export const xpInc = (u: Unit): number => C.intXp * (stat(u, 'INT') - 10) + (H(u).xpInc ?? 0);
export const questXp = (u: Unit, questLevel: number): number => Math.round(C.xpQuest * xpMult(questLevel, u.level) * Math.max(0, 1 + xpInc(u)));

/** Beneath me (D-0105): [stress per node, increased stress taken] for a merc this far above the quest */
export function beneath(mercLevel: number, questLevel: number): [number, number] {
  let r: [number, number] = [0, 0];
  for (const [up, st, inc] of C.beneath) if (mercLevel - questLevel >= up) r = [st, inc];
  return r;
}

// ------------------------------------------------------------ skill XP (E-0010 working model, D-0175)

export const skillStarMult = (st: number): number => 0.625 + st / 8; // 1★ 0.75× · 3★ 1× · 5★ 1.25× (E-0010)
export const skillLevel = (u: Unit, name: string): number => u.skills?.[name]?.level ?? u.career?.checks[name] ?? 0;
function skillStar(u: Unit, name: string): number {
  const i = u.career?.info;
  return i?.battle.find(k => k.name === name)?.star ?? i?.checks.find(k => k.name === name)?.star ?? 1;
}
export const ownSkills = (u: Unit): string[] => [...Object.keys(u.skills ?? {}), ...Object.keys(u.career?.checks ?? {})];

/**
 * Bank skill XP: base points per skill × star × increased XP × catch-up × the below-level penalty. The catch-up (2×) counts against the
 * level the merc's XP has earned, so a quest that pays a level up also lifts its skills to it (both battle skills reach Lv 2 at the first, D-0175).
 */
export function bankSkillXp(u: Unit, base: Record<string, number>, questLevel: number): Record<string, number> {
  const c = u.career!, earned = u.level + levelsReady(u), got: Record<string, number> = {};
  for (const [name, pts] of Object.entries(base)) {
    if (!pts || !ownSkills(u).includes(name)) continue;
    const catchUp = skillLevel(u, name) < earned ? C.skillCatchUp : 1;
    const n = Math.round(pts * skillStarMult(skillStar(u, name)) * Math.max(0, 1 + xpInc(u)) * catchUp * belowPenalty(questLevel, u.level));
    if (n > 0) { c.skillXp[name] = (c.skillXp[name] ?? 0) + n; got[name] = n; }
  }
  return got;
}

// ------------------------------------------------------------ level up (D-0018, D-0102, D-0104, D-0175)

/** the skill pick a level up needs: the Lv 3 battle skill or the Lv 5 check skill (1 of 3, D-0104), [] when none */
export function levelUpPicks(u: Unit): string[] {
  const i = u.career?.info, next = u.level + 1;
  if (!i) return [];
  if (next === 3) { const o = (i.lv3Rolled ?? []).map(k => k.name); return o.some(n => u.skills?.[n]) ? [] : o; } // picked once (a star-up's reset keeps it)
  if (next === 5) { const o = (i.lv5Rolled ?? []).map(k => k.name); return o.some(n => u.career!.checks[n] != null) ? [] : o; }
  return [];
}

/** what a level up's skill pick shows (D-0104: revealed at the pick): the skill's star and, for the Lv 3 battle skill, its Lv 1 card */
export function pickOffer(u: Unit, name: string): { name: string; star: number; first: Ability | null } | null {
  const i = u.career?.info, k = u.level + 1 === 3 ? i?.lv3Rolled?.find(x => x.name === name) : i?.lv5Rolled?.find(x => x.name === name);
  if (!k) return null;
  const pa = (k.abilities ?? []).find(a => a.at <= 1);
  return { name, star: k.star, first: pa ? applyMods(ability(pa.id), pa.mods) : null };
}

/** one level up, paid from banked XP: three stat coins, the picked skill, banked skill XP lands (capped at merc level), kit rebuilt */
export function levelUp(rng: RngState, u: Unit, pick?: string): string[] {
  const c = u.career!, lines: string[] = [];
  c.xp -= xpToNext(u.level);
  u.level++;
  const coins = levelUpStats(rng, u.stats!, c.info.talents);
  lines.push(`${u.name} reaches Lv ${u.level}! +1 ${coins.join(', +1 ')}.`);
  if (pick && u.level === 3) {
    const k = c.info.lv3Rolled?.find(x => x.name === pick);
    if (k) { c.info.battle.push({ ...k, from: 3 }); u.skills = { ...u.skills, [pick]: { level: 1, attrs: SKILLS[pick]!.attrs } }; lines.push(`${u.name} learns ${pick}.`); }
  }
  if (pick && u.level === 5) {
    const k = c.info.lv5Rolled?.find(x => x.name === pick);
    if (k) { c.info.checks.push(k); c.checks[pick] = 1; lines.push(`${u.name} learns ${pick}.`); }
  }
  lines.push(...landSkillXp(u, true)); // a level up always rebuilds (max HP, coins)
  return lines;
}

/** banked skill XP turns into skill levels, capped at the merc's level (D-0237: at quest end too, not only at a level up);
 *  then the newly revealed abilities and the equip changes, as lines */
export function landSkillXp(u: Unit, always = false): string[] {
  const c = u.career!, lines: string[] = [];
  let up = false;
  for (const name of ownSkills(u)) {
    const battle = !!u.skills?.[name];
    let lv = skillLevel(u, name), xp = c.skillXp[name] ?? 0;
    const was = lv;
    while (lv < Math.min(u.level, C.skillCap) && xp >= C.skillToNext[lv - 1]!) { xp -= C.skillToNext[lv - 1]!; lv++; }
    c.skillXp[name] = xp;
    if (lv === was) continue;
    up = true;
    if (battle) u.skills![name] = { ...u.skills![name]!, level: lv }; else c.checks[name] = lv;
    lines.push(`${name} ${was} → ${lv}.`);
  }
  if (!up && !always) return lines;
  const had = new Set(u.abilities.map(a => a.id)), wasEq = [...u.equipped], names = new Map(u.abilities.map(a => [a.id, a.name]));
  rebuild(u);
  const fresh = u.abilities.filter(a => !had.has(a.id));
  if (fresh.length) lines.push(`New: ${fresh.map(a => a.name).join(', ')}.`);
  const nameOf = (id: string): string => u.abilities.find(a => a.id === id)?.name ?? names.get(id) ?? id;
  const inn = u.equipped.filter(id => !wasEq.includes(id)), out = wasEq.filter(id => !u.equipped.includes(id));
  if (inn.length || out.length) lines.push(`Equipped: ${[...inn.map(id => `+${nameOf(id)}`), ...out.map(id => `−${nameOf(id)}`)].join(', ')} (change it on the merc screen).`);
  return lines;
}

/**
 * abilities, equip, style and max HP from the merc's current levels and worn kit (kit level caps battle coins, equipment.md).
 * The equip: the auto rule, unless the player changed it; then the kept picks stay and newly revealed abilities fill empty slots.
 */
export function rebuild(u: Unit): void {
  const c = u.career!;
  u.kitLevel = u.kit ? u.kit.level : 0; // no kit (a failed hone with no spare): the bare cap floor(13)
  const kit = mercKit(c.info.battle, c.info.bloodline, u.skills ?? {}, u.stats!, u.kitLevel);
  const kept = c.manualEquip ? u.equipped.filter(id => kit.abilities.some(a => a.id === id)) : [];
  const known = new Set(u.abilities.map(a => a.id)); // a manual equip only takes newly revealed abilities into empty slots
  const fill = equipFour(kit.abilities).filter(id => !kept.includes(id) && !known.has(id));
  u.abilities = kit.abilities; u.equipped = c.manualEquip ? [...kept, ...fill].slice(0, 4) : kit.equipped;
  u.style = kit.style; u.emoji = STYLE_EMOJI[kit.style];
  const h = H(u), stats = { ...u.stats!, CON: u.stats!.CON + (h.statDelta?.CON ?? 0) }; // a kit's +1 CON counts for max HP
  const was = u.maxHp, max = baseMaxHp(stats, c.info.traits, u.level, h.maxHpInc ?? 0); // D-0213: level and CON; Cracked Ribs stays
  u.maxHp = max;
  u.hp = Math.max(u.hp > 0 ? 1 : 0, Math.min(max, u.hp + (max - was))); // a gain (level up) adds the difference; a loss never downs
}

// ------------------------------------------------------------ checks (D-0069, D-0126, D-0163)

/** attribute (avg of two, rounded half up) + skill level if the merc has it, Concussion −3; checks have no kit cap */
export function checkCoins(u: Unit, skill: string): number {
  return checkParts(u, skill).n;
}
/** the parts of checkCoins, for the coin breakdown (D-0218): attrs, their rounded average, skill level, kit +2, other hooks */
export function checkParts(u: Unit, skill: string): { n: number; attrs: Stat[]; attr: number; level: number; kit: number; other: number } {
  const attrs: Stat[] = SKILLS[skill]?.attrs ?? CHECK_SKILLS[skill] ?? ['STR'];
  const attr = Math.floor(attrs.reduce((s, a) => s + stat(u, a), 0) / attrs.length + 0.5);
  const level = skillLevel(u, skill), kit = H(u).skillCoins?.[skill] ?? 0, other = H(u).checkCoins ?? 0;
  return { n: Math.max(0, attr + level + other + kit), attrs: [...attrs], attr, level, kit, other };
}
export const checkHeads = (u: Unit): number => Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (stat(u, 'LUK') - 10) + (H(u).heads ?? 0)));
/** heads needed: T = ceil((9 + L) / 2) + (★ − 1) (D-0163) */
export const checkNeed = (level: number, star: number): number => Math.ceil((C.checkBase + level) / 2) + (star - 1);
/** P(at least t heads in n coins at p) */
export function passChance(n: number, p: number, t: number): number {
  if (t <= 0) return 1;
  if (t > n) return 0;
  let sum = 0, term = (1 - p) ** n; // k = 0
  for (let k = 0; k <= n; k++) {
    if (k >= t) sum += term;
    term = term * ((n - k) / (k + 1)) * (p / (1 - p));
  }
  return Math.min(1, sum);
}
