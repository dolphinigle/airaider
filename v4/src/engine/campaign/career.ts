// A merc's career in campaign mode: starters, merc XP and level ups, skill XP, check coins.
// mercs.md Level and XP (D-0102, D-0105, D-0163), Level up (D-0018, D-0102, D-0104, D-0244: skill levels follow the merc's); base.md Start.

import { P } from '../params';
import * as R from '../rng';
import type { RngState } from '../rng';
import type { Ability, Career, Stat, Unit } from '../types';
import { ability } from '../data/abilities';
import { applyMods } from '../data/abilityMods';
import { CHECK_SKILLS, SKILLS } from '../data/abilities';
import { STYLE_EMOJI, baseMaxHp, equipFour, generateMerc, levelPlan, mercKit, NAMES, seedOf, skillLevelAt, type MercGenOpts } from '../data/mercgen';
import * as T from '../text';
import { H } from '../fight/hooks';
import { attrValue, stat } from '../fight/core';

const C = P.camp;

// ------------------------------------------------------------ starters (base.md Start, D-0163, D-0167)

/** an equipped damaging card usable from rank 1 or 2 */
export const actsFront = (u: Unit): boolean => u.abilities.some(a => u.equipped.includes(a.id) && !!a.hit && a.from.some(r => r <= 2));

export function newMerc(rng: RngState, id: string, star: number, taken: Set<string>, facts: Partial<MercGenOpts> = {}): Unit {
  const seed = seedOf(rng); // D-0252: read from the dice state, drawing nothing
  const { unit, info } = generateMerc(rng, { ...facts, id, level: 1, star, offers: true });
  info.seed = seed;
  if (taken.has(unit.name)) { // names stay unique in the roster, so every line says who
    const free = (NAMES[info.people ?? info.race] ?? NAMES.western!).filter(n => !taken.has(n));
    unit.name = free.length ? R.pick(rng, free) : `${unit.name} ${id.slice(1)}`;
  }
  const checks: Record<string, number> = {};
  for (const k of info.checks) checks[k.name] = 1; // check skills start at Lv 1 like the battle skills (working)
  unit.career = { info, xp: 0, checks, quests: 0, locker: [], stats0: { ...unit.stats! } } satisfies Career;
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
/** `length`: the quest's length XP (board.ts lengthXp, D-0245: a Short counts 1) */
export const questXp = (u: Unit, questLevel: number, length = 1): number => Math.round(C.xpQuest * length * xpMult(questLevel, u.level) * Math.max(0, 1 + xpInc(u)));

/** Beneath me (D-0105): [stress per node, increased stress taken] for a merc this far above the quest */
export function beneath(mercLevel: number, questLevel: number): [number, number] {
  let r: [number, number] = [0, 0];
  for (const [up, st, inc] of C.beneath) if (mercLevel - questLevel >= up) r = [st, inc];
  return r;
}

// ------------------------------------------------------------ skill levels (D-0244: no skill XP; they follow the merc's level)

export const skillLevel = (u: Unit, name: string): number => u.skills?.[name]?.level ?? u.career?.checks[name] ?? 0;
export const ownSkills = (u: Unit): string[] => [...Object.keys(u.skills ?? {}), ...Object.keys(u.career?.checks ?? {})];

/** the merc level a skill is learned at: its lag behind the merc (D-0244); a pre-D-0244 save's third check skill is the Lv 5 one */
function skillFrom(u: Unit, name: string): 1 | 3 | 5 {
  const i = u.career?.info, b = i?.battle.find(k => k.name === name);
  if (b) return b.from;
  const ci = i?.checks.findIndex(k => k.name === name) ?? -1;
  return ci >= 2 ? 5 : (i?.checks[ci]?.from ?? 1);
}
/** what the next level up gives: each skill's new level and how many new cards it reveals (D-0244; the cards stay hidden until then, D-0104) */
export function nextLevelGain(u: Unit): { skills: { name: string; from: number; to: number }[]; cards: number } {
  const skills = ownSkills(u).map(name => ({ name, from: skillLevel(u, name), to: skillLevelAt(u.level + 1, skillFrom(u, name), true) }));
  const cards = (u.career?.info.battle ?? []).reduce((n, k) => {
    const a = skillLevel(u, k.name), b = skillLevelAt(u.level + 1, k.from, true);
    return n + (k.abilities ?? []).filter(pa => pa.at > a && pa.at <= b).length;
  }, 0);
  return { skills, cards };
}

/** sets every skill to the merc's level minus its lag (the Lv 3 battle skill 1, the Lv 5 check skill 2); the changes, as lines */
function syncSkills(u: Unit): string[] {
  const c = u.career!, lines: string[] = [];
  const set = (name: string, from: 1 | 3 | 5, battle: boolean): void => {
    const was = skillLevel(u, name), lv = skillLevelAt(u.level, from, true);
    if (lv === was) return;
    if (battle) u.skills![name] = { ...u.skills![name]!, level: lv }; else c.checks[name] = lv;
    lines.push(was ? `${name} ${was} → ${lv}.` : `${name} Lv ${lv}.`);
  };
  for (const k of c.info.battle) if (u.skills?.[k.name]) set(k.name, k.from, true);
  for (const k of c.info.checks) if (c.checks[k.name] != null) set(k.name, skillFrom(u, k.name), false);
  return lines;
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

/** what a level up's skill pick shows (D-0104: revealed at the pick): the skill's star and, for the Lv 3 battle skill, the two cards it comes with (D-0244) */
export function pickOffer(u: Unit, name: string): { name: string; star: number; first: Ability | null; cards: Ability[] } | null {
  const i = u.career?.info, k = u.level + 1 === 3 ? i?.lv3Rolled?.find(x => x.name === name) : i?.lv5Rolled?.find(x => x.name === name);
  if (!k) return null;
  const cards = (k.abilities ?? []).filter(a => a.at <= skillLevelAt(u.level + 1, k.from)).map(pa => applyMods(ability(pa.id), pa.mods));
  return { name, star: k.star, first: cards[0] ?? null, cards };
}

/** the merc's seed (D-0252); a merc from an older save takes one from its id and starting stats */
const mercSeed = (u: Unit): number => u.career!.info.seed ?? seedOf([...u.id].map(ch => ch.charCodeAt(0)).concat(Object.values(u.career!.stats0 ?? u.stats!)));
/** the next level up's two rolled coins and the two stats offered for the third (D-0252 → D-0253) */
export const levelOffer = (u: Unit): { coins: Stat[]; offer: Stat[] } => levelPlan(mercSeed(u), u.level + 1, u.career!.info.talents);
/** the auto-player's pick: the offered stat the main battle skill uses, else CON (HP), else the first offered */
export function bestLevelStat(u: Unit): Stat {
  const { offer } = levelOffer(u), main = u.career!.info.battle[0]?.name, attrs = main ? SKILLS[main]?.attrs ?? [] : [];
  return offer.find(s => attrs.includes(s)) ?? (offer.includes('CON') ? 'CON' : offer[0]!);
}

/** one level up, paid from banked XP: two rolled coins and the picked third (D-0252), the picked skill, every skill follows the merc's level (D-0244), kit rebuilt */
export function levelUp(u: Unit, pick?: string, stat?: Stat): string[] {
  const c = u.career!, lines: string[] = [];
  const plan = levelOffer(u), third = stat && plan.offer.includes(stat) ? stat : bestLevelStat(u);
  c.xp -= xpToNext(u.level);
  u.level++;
  const coins = [...plan.coins, third];
  for (const s of coins) u.stats![s]++;
  lines.push(`${u.name} reaches Lv ${u.level}! +1 ${coins.join(', +1 ')}.`);
  if (pick && u.level === 3) {
    const k = c.info.lv3Rolled?.find(x => x.name === pick);
    if (k) { c.info.battle.push({ ...k, from: 3 }); u.skills = { ...u.skills, [pick]: { level: 0, attrs: SKILLS[pick]!.attrs } }; lines.push(`${u.name} learns ${pick} in the company.`); }
  }
  if (pick && u.level === 5) {
    const k = c.info.lv5Rolled?.find(x => x.name === pick);
    if (k) { c.info.checks.push({ ...k, from: 5 }); c.checks[pick] = 0; lines.push(`${u.name} learns ${pick} in the company.`); }
  }
  lines.push(...skillsFollow(u));
  return lines;
}

/** skills follow the merc's level (D-0244), then the kit rebuilds (max HP, coins); the skill changes, new abilities and equip changes, as lines */
export function skillsFollow(u: Unit): string[] {
  const lines = syncSkills(u);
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

/** attribute (two: 80% of the stronger + 20% of the weaker, D-0277) + skill level and +8 if the merc has it (D-0262), Concussion −3; checks have no kit cap */
export function checkCoins(u: Unit, skill: string): number {
  return checkParts(u, skill).n;
}
/** the parts of checkCoins, for the coin breakdown (D-0218): attrs, their attribute part, skill level, the trained bonus (D-0262), kit +2, other hooks */
export function checkParts(u: Unit, skill: string): { n: number; attrs: Stat[]; attr: number; level: number; trained: number; kit: number; other: number } {
  const attrs: Stat[] = SKILLS[skill]?.attrs ?? CHECK_SKILLS[skill] ?? ['STR'];
  const attr = attrValue(u, attrs);
  const level = skillLevel(u, skill), kit = H(u).skillCoins?.[skill] ?? 0, other = H(u).checkCoins ?? 0;
  const trained = ownSkills(u).includes(skill) ? C.checkTrained : 0;
  return { n: Math.max(0, attr + level + trained + other + kit), attrs: [...attrs], attr, level, trained, kit, other };
}
export const checkHeads = (u: Unit): number => Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (stat(u, 'LUK') - 10) + (H(u).heads ?? 0)));
/** heads needed: T = 6 + ceil(L / 2) + (★ − 1) (D-0163 → D-0262) */
export const checkNeed = (level: number, star: number): number => C.checkBase + Math.ceil(level / 2) + (star - 1);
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
/** who in the roster has a check's skill, with their pass odds on a quest (the board's check line, GUI tooltip and text UI) */
export function checkWho(roster: Unit[], level: number, star: number, skill: string): string {
  const need = checkNeed(level, star), pct = (u: Unit): number => Math.round(passChance(checkCoins(u, skill), checkHeads(u), need) * 100);
  const alive = roster.filter(u => !u.dead), has = alive.filter(u => skillLevel(u, skill)).sort((a, b) => pct(b) - pct(a));
  if (has.length) return `Has ${skill}: ${has.map(u => `${u.name} (Lv ${skillLevel(u, skill)}, ${pct(u)}%)`).join(', ')}`;
  const best = [...alive].sort((a, b) => pct(b) - pct(a))[0];
  return `No one in the roster has ${skill}${best ? `; untrained, ${best.name} has the best odds (${pct(best)}%)` : ''}`;
}
