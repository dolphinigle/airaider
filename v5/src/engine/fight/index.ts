// engine/fight: the autobattle, foes, battle mods, Power. Design: docs/design/combat.md; numbers: balance.md "Foes by quest level".
//
// Contract: the fight is a pure function of its input and the rng it is handed (combat.md "Simulation": fixed time step,
// the save's seeded RNG, cheap enough for thousands of bench fights). It never reads or writes GameState: the quest module
// builds the input (fightMerc, makeFoes), calls runFight, and applies HP, injuries and skill use from the result.
// Files: abilities.ts (the one ability and mod system for foes and mercs, R102), foes.ts (the foe generator), sim.ts (runFight),
// matchup.ts (the quest trait chips, D-0561 item 9), mods.ts (the counter mods in words), this file (inputs, Power, estimates).

import { findUnit } from '../util';
import { P, workW } from '../params';
import { seedRng, type RngState } from '../rng';
import { ABILITY_WORDS, BATTLE_ITEM, CLASS_RULE, PASSIVE_MODS, isPassive, SKINNED, TOUCHED, typeLabel, type BattleItemDef, type BattleMod, type BattleSkill, type DamageType, type SkillName } from '../data';
import type { FightEstimate, FightInput, FightMerc, Foe, GameState, Merc, Quest, QuestEstimate, Sims, WeirdMod } from '../types';
import { abilityLevel, attackOf, attackSkill, dealtStar, improvisedSkill, hasTrait, injuryFee, injuryStarText, maxHp, styleOf, workingLevel } from '../roster';
import { startHpShare } from '../events/read';
import { abilityCd, abilityOf, MERC_USER, partsOf, ruleOf } from './abilities';
import { balancedMerc, dealLine, defaultFoeName, effectiveness } from './foes';
export { balancedMerc, dealLine, defaultFoeName, effectiveness, fightSlots, foeAbility, foeParts, foeRule, foeText, starF, FOE_RULES } from './foes';
export { last as edgeLast, state as edgeState } from './edge';
export { modChips, modShort, modText, type ModChip } from './mods';

import { placeAt, runFight } from './sim';
import { tieDamage } from '../relations';
export { placeAt, runFight } from './sim';
export { abilityCd, abilityOf, MERC_USER, modFits, partsOf, ruleOf } from './abilities';
export { matchups, traitWants, type Matchup } from './matchup';
import { abilityView, type AbilityView } from './view';
export { abilityLine, abilityView, type AbilityView, type ModView } from './view';

const EPS = 1e-9;

/** A merc's attack type (D-0561 item 5): a conversion's, else Magic's rolled type, else Spirit's own (D-0633), else Physical (D-0631: an improvised attack's alike). */
export function attackType(m: Merc): DamageType {
  const b = attackOf(m);
  const conv = b?.mods.find(x => x.mod === 'to')?.type;
  return conv ?? (b?.skill === 'Spirit' ? 'Spirit' : b?.skill === 'Magic' ? b.type ?? 'Fire' : 'Physical');
}

/**
 * The fight's view of a merc at `hp` (D-0556, D-0561; E-0387 section 1, R91, R94; R102, D-1109): its one ability at its fighting skill's
 * level (the class skill; D-0631: an improvised attack's at its best skill's, everything it does × P.fight.improvised). Its damage a second
 * = wpDps × base WP at its ability level (the attribute factor in) × Tall/Short × its held relic's Effectiveness on its class (none without
 * one). As a foe's (fight/foes.ts dealLine): the hit = that damage a second × the ability's cooldown (× slowCd or quickCd) × Potent, Heavy
 * and Element, whole (R94), the 100% hit the sim takes each part's share of; the cooldown × Quick, Heavy and Tall; Keen in the crit. The
 * other ability mods, battle items and counters are the sim's to play. No dodging (D-1103 point 108).
 */
export function fightMerc(_s: GameState, m: Merc, hp: number): FightMerc {
  const F = P.fight, T = F.traits, AM = P.foes.abilityMods, b = attackOf(m)!, improvised = !m.battle.length;
  const has = (n: string): boolean => b.mods.some(x => x.mod === n);
  const tall = hasTrait(m, 'Tall'), short = hasTrait(m, 'Short');
  const skill = improvised ? improvisedSkill(m) : b.skill, // D-1103 point 1019: its main skill's
    level = abilityLevel(m, skill);
  const relic = m.worn?.damage ?? 0; // D-1237: its held relic's Damage mod, if it works today
  const dps = F.wpDps * workW(level) * (1 + (tall ? T.tallDamage : 0) + (short ? T.shortDamage : 0)) * (1 + relic) * (improvised ? F.improvised : 1)
    * (m.thrall ? F.thrallDamage : 1); // D-1103 point 1124: a thrall on a quest fights at the thrall penalty
  const cd = abilityCd(b.ability);
  return {
    id: m.id, name: m.name, hp, maxHp: maxHp(m),
    cls: b.skill, ability: b.ability, moveName: b.name, ...(improvised ? { improvised } : {}), skill, level, dps,
    hit: Math.max(1, Math.round(dps * cd * (has('Potent') ? AM.Potent!.hit! : 1) * (has('Heavy') ? AM.Heavy!.hit! : 1) * (has('to') ? AM.Element!.hit! : 1))),
    cooldown: cd * (has('Quick') ? AM.Quick!.cd! : 1) * (has('Heavy') ? AM.Heavy!.cd! : 1) * (tall ? 1 + T.tallCooldown : 1),
    type: attackType(m), mods: b.mods,
    crit: F.critChance + (hasTrait(m, 'Sharp-eyed') ? T.sharpCrit : 0) + (has('Keen') ? AM.Keen!.crit! : 0),
  };
}

// ------------------------------------------------------------ battle items in the fight's input (D-0977, D-0983)

/** D-0983, R93: a merc's max HP on a quest with its item (the Padded jack's +10%). */
export const questMaxHp = (m: Merc, item?: string): number => Math.round(maxHp(m) * (item && BATTLE_ITEM[item]?.effect === 'jack' ? 1 + P.items.jack : 1));
/**
 * D-0324, D-0983: the share of max HP a merc heals after a won fight: D-0324's, plus the Bandages' at a between-fight heal (`between`: a
 * fight follows; R93: +10% of max HP over the quest, P.items.bandages ÷ (fights − 1) at each; easy's one fight has no heal between).
 */
export const healShare = (item: string | undefined, fights: number, between: boolean): number =>
  P.fight.healAfterFight + (between && fights > 1 && item && BATTLE_ITEM[item]?.effect === 'bandages' ? P.items.bandages / (fights - 1) : 0);
/** D-0990, R99: does the squad's pack mitigate the quest's elite mod (its T4 item carried by anyone in the squad: the whole squad, all quest)? */
export const softens = (q: Pick<Quest, 'elite'>, items: Record<string, string> | undefined): boolean =>
  !!q.elite && Object.values(items ?? {}).some(i => BATTLE_ITEM[i]?.elite === q.elite);
/** R99: the pack's answer to a quest's counter mod (its T3 item, packed by anyone in the squad), or none. */
export const answerOf = (mod: BattleMod, items: Record<string, string> | undefined): BattleItemDef | undefined =>
  Object.values(items ?? {}).map(i => BATTLE_ITEM[i]).find(d => d?.mod === mod);

/**
 * The fight line with each merc's battle item counted (D-0977: an item works for its carrier): its fightMerc at `hp`, the Whetstone's
 * damage and the Padded jack's max HP in (R93: +10% each), the item and whether its once-a-quest use is spent. The sim plays the rest
 * (draught, salts, and the pack's counters: fightInput passes the whole pack, so a downed carrier's counter still counts).
 */
export function fightLine(s: GameState, ms: Merc[], hp: Record<string, number>, items?: Record<string, string>, spent?: Record<string, boolean>, weird?: WeirdMod): FightMerc[] {
  const squad = ms.map(x => x.id);
  return ms.map(m => {
    // D-1123 (point 442): a friend along +1% damage, a rival +3% (the Strengthen factor's way); D-1124: a faction quest's weird mod
    const item = items?.[m.id], def = item ? BATTLE_ITEM[item] : undefined, fm = buffed(weirdMerc(m, fightMerc(s, m, hp[m.id] ?? 1), weird), tieDamage(s, m.id, squad));
    if (!def) return fm;
    const w = def.effect === 'whetstone' ? 1 + P.items.whetstone : 1;
    return {
      ...fm, maxHp: questMaxHp(m, item), item, hit: Math.max(1, Math.round(fm.hit * w)), dps: fm.dps * w,
      ...(spent?.[m.id] ? { spent: true } : {}),
    };
  });
}

/**
 * D-1124 (D-1103 points 402-407): does a merc answer a weird mod? A skill mod: its ability is built on the skill (its battle ability's
 * skill, or the skill it improvises with); holding the skill alone is not enough (designer 2026-12-04, D-1103 point 963: "only merc whose
 * ability is BASED on athletics"; "the 4x damage is only for the athletic merc"). A race mod: it is of the race.
 */
export const answersWeird = (m: Merc, w: WeirdMod): boolean =>
  w.kind === 'skill' ? attackSkill(m) === w.skill : m.traits.some(t => t.kind === 'race' && t.name === w.race);
/**
 * D-1124 (D-1103 points 402-407, 962): a merc's fight entry on a faction quest with a weird mod: the squad deals x P.factionDeals.weirdSquad
 * (40% less); a merc that answers it (its ability is built on the skill, or it is of the race) hits x weirdAnswer on top (x2.4 net).
 * Its hit and damage a second scale as the Whetstone's do (R93).
 */
export function weirdMerc(m: Merc, f: FightMerc, w: WeirdMod | undefined): FightMerc {
  if (!w) return f;
  const D = P.factionDeals, k = D.weirdSquad * (answersWeird(m, w) ? D.weirdAnswer : 1);
  return { ...f, hit: Math.max(1, Math.round(f.hit * k)), dps: f.dps * k };
}

/** D-1114 (D-1103 points 210, 214): a merc's fight entry under the squad's damage factor for this fight (a Strengthen passed × (1 + h), a
 *  Weaken failed ÷ (1 + h)), its hit and damage a second as the Whetstone's are (R93: the fight rests on HP × damage). */
export const buffed = (f: FightMerc, b: number): FightMerc => (b === 1 ? f : { ...f, hit: Math.max(1, Math.round(f.hit * b)), dps: f.dps * b });

/** The fight's input for a quest's node (the run, the shown odds and the quick estimate build it alike). */
export function fightInput(q: Quest, mercs: FightMerc[], foes: Foe[], items?: Record<string, string>, soft?: boolean): FightInput {
  return {
    level: q.level, difficulty: q.difficulty, mods: q.mods, weak: q.weak, resist: q.resist, ...(items && Object.keys(items).length ? { pack: items } : {}),
    ...(q.elite ? { elite: q.elite, soft: soft ?? softens(q, items) } : {}), mercs, foes,
  };
}

/** D-0583: a merc's damage change at a place in the squad (the front or behind), as a signed share: Melee +0.1 at the front. */
export function placeBonus(m: Merc, pos: number): number {
  const b = attackOf(m);
  return b ? placeAt(b.skill, pos) : 0;
}
/** D-0583: the place passive in plain words for the class rule line ('' for a class without one): "+10% damage at position 3, −10% at the front". */
export function placeRule(cls: BattleSkill): string {
  const t = P.fight.place[cls] ?? [], pc = (x: number): string => `${x > 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`;
  const at = (i: number): string => (i === 0 ? 'at the front' : `at position ${i + 1}`);
  if (t.length === 3 && t[1] === t[2] && t[1]) return `${pc(t[0]!)} damage at the front, ${pc(t[1]!)} behind`;
  return t.map((x, i) => (x ? `${pc(x)} damage ${at(i)}` : '')).filter(Boolean).join(', ');
}

/**
 * A merc's fighter card as both UIs show it (D-0556 item 13: class, ability with its rule in plain words, mods, style, weapon, type; R102:
 * `ability` its id, `generic` its generic name, `moveName` its own, `hit` its front hit: the 100% hit × its damage part's share).
 * D-0631: an improvised attack the same, with `improvised` its line ("improvised with Mining, −50% effectiveness"; '' for a fighter).
 */
export interface FighterView {
  cls: string; classRule: string; ability: string; generic: string; moveName: string; moveRule: string; mods: string[]; style: string; weapon: string;
  type: string; skill: string; level: number; hit: number; cooldown: number; crit: number; improvised: string;
  /** D-1149 (D-1103 point 626): its ability in numbers: the hit, the seconds between uses, its single-target damage a second, its type, its mods' words. */
  ab: AbilityView;
}
/** D-0631: the IMPROVISED tag's line, "−50% effectiveness". */
export const improvisedText = (): string => `−${Math.round((1 - P.fight.improvised) * 100)}% effectiveness`;
export function fighterView(s: GameState, m: Merc): FighterView {
  const fm = fightMerc(s, m, maxHp(m)), st = m.battle.length ? styleOf(m) : undefined;
  return {
    cls: fm.cls, classRule: [CLASS_RULE[fm.cls], placeRule(fm.cls)].filter(Boolean).join('; '), ability: fm.ability, generic: abilityOf(fm.ability).name, moveName: fm.moveName,
    moveRule: ABILITY_WORDS[fm.ability] ?? '', mods: fm.mods.map(x => (x.mod === 'to' ? `to ${typeLabel(x.type)}` : isPassive(x.mod) ? `${x.mod} (+1 ${PASSIVE_MODS[x.mod]})` : x.mod)), style: st?.name ?? '', weapon: st?.skin ?? '',
    improvised: fm.improvised ? `improvised with ${fm.skill}, ${improvisedText()}` : '',
    type: typeLabel(fm.type), skill: fm.skill, level: fm.level, hit: Math.round(fm.hit * partsOf(fm.ability, MERC_USER)[0]), cooldown: fm.cooldown, crit: fm.crit,
    ab: abilityView(fm),
  };
}

/**
 * A merc's Power (D-0561 item 10, Claude's reading of D-0289): its damage a second (R94's; every ability is worth 100, R102) at its
 * plain-fight worth (P.fight.nominalPct: 200%/s; D-0631: an improvised attack's × P.fight.improvised), each mod at +10% (D-0294), × its max
 * HP relative to a bare merc of its level (R91). One relative number: about 10 for a bare Lv 1 fighter, about 5 for a merc with no combat skill.
 */
export function power(s: GameState, m: Merc): number {
  const fm = fightMerc(s, m, maxHp(m));
  const dps = (P.fight.nominalPct / 100) * fm.dps * (1 + P.fight.modPower * fm.mods.length);
  return Math.round(dps * (fm.maxHp / (P.fight.wpHp * workW(workingLevel(m))))); // × its max HP relative to a bare merc of its level (R91)
}

/**
 * D-1103 point 24, D-1117: a quest's target Power: the Power of the squad the card is dealt for, its size × R93's balanced merc read the
 * way power() reads a merc (its damage a second at the plain-fight worth, its HP a bare merc's, so × 1). The balanced pack (P.foes.pack)
 * is left out, as Power leaves a merc's packed item out. Display only (the board's briefing, both UIs).
 */
export function targetPower(q: Pick<Quest, 'difficulty' | 'level' | 'size'>): number {
  const pack = P.foes.pack[q.difficulty] ?? 1, y = balancedMerc(q.difficulty, q.level).Y / pack;
  return Math.round(q.size * (P.fight.nominalPct / 100) * y);
}
/** The Power a squad sends: its mercs' Power summed (the briefing's meter). */
export const squadPower = (s: GameState, ids: readonly string[]): number => ids.reduce((a, id) => { const m = findUnit(s, id); return a + (m ? power(s, m) : 0); }, 0);

/**
 * The foes of one fight node (E-0387, R100): its line as dealt with the card (fight/foes.ts dealLine, kept on the node), named: each non-boss
 * foe in line order takes the quest's next foe name (the card call's, else its type's singular + archetype), an elite's with "Elite", the
 * boss the card's boss name; a name twice in one fight is numbered. A node with no line (a hand-built test quest) deals one now on a rng seeded
 * from the quest and the node, so the estimate and the fight see the same line. D-0406: a quest condition scales the foes (foeMult: their
 * HP, the fight's budget, D-1129) and adds copies of the line's first plain foe (foeExtra). The counter mods sit outside the budget (R99): nothing here reads them.
 */
export function makeFoes(q: Quest, node: number, _rng?: RngState): Foe[] {
  const n = q.nodes[node];
  if (n?.kind !== 'fight') return [];
  const line = n.line ?? seededLine(q, node);
  const before = q.nodes.slice(0, node).reduce((a, x, i) => a + (x.kind === 'fight' ? (x.line ?? seededLine(q, i)).filter(f => !f.boss).length : 0), 0);
  let j = before;
  const named = line.map(f => {
    const own = f.boss ? q.bossName || 'Boss' : q.foeNames[j++] ?? defaultFoeName(q.foeType ?? 'Unknown', f.arch);
    return { ...f, name: f.boss ? own : f.ver === 'elite' ? `Elite ${own}` : own };
  });
  const extra = q.foeExtra ?? 0, plain = named.find(f => f.ver !== 'boss' && f.ver !== 'elite') ?? named[0];
  const all = [...named, ...Array.from({ length: plain ? extra : 0 }, (_, i) => ({ ...plain!, id: `f${node}-x${i}` }))];
  // D-1114 (E-0398 page section 2): a boon hazard's extra budget on this fight is its foes' HP × (1 + extra): the same damage a second, so
  // the fight lasts and deals (1 + extra) × as much (R100 step 4)
  // D-1129 (balance.md R117): a quest condition's foes +x (foeMult) is the same: the fight's budget +x, its foes' HP (R95's budget), the hits
  // unchanged, so its rewards +x keep the pay a budget (R96); it scaled the hits too (x (1 + x)² the threat, R101, for x (1 + x) the pay)
  const kh = (q.foeMult ?? 1) * (1 + (n.extra ?? 0));
  return all.map(f => {
    const same = all.filter(x => x.name === f.name).length, nth = all.filter(x => x.name === f.name).indexOf(f) + 1;
    const hp = kh === 1 ? f.hp : Math.max(1, Math.round(f.hp * kh));
    return { ...f, name: same > 1 ? `${f.name} ${nth}` : f.name, hp, maxHp: hp };
  });
}
/** A hand-built fight node's line, dealt on a rng seeded from the quest id and node (never s.rng). */
function seededLine(q: Quest, node: number): Foe[] {
  const n = q.nodes[node] as Extract<Quest['nodes'][number], { kind: 'fight' }>, L = P.foes.length;
  const fights = q.nodes.filter(x => x.kind === 'fight').length, isLast = q.nodes.slice(node + 1).every(x => x.kind !== 'fight');
  const lead = n.boss ? 'boss' as const : n.elite || q.difficulty === 'easy' || q.difficulty === 'hard' || q.difficulty === 'nightmare' ? 'elite' as const : null;
  const T = n.boss ? L.boss! : q.difficulty === 'easy' ? L.easy! : L.normal!;
  const rng = seedRng([...`${q.id}:${node}`].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 23));
  return dealLine(rng, q, node, { lead, T, last: isLast }, fights);
}

// ------------------------------------------------------------ estimates (no rng drawn)

/**
 * A quick estimate of one fight (the auto-player's quick squad search; no rng drawn). Rebuilt for D-0556 (D-0561 item 10) and read from
 * the abilities (R102, D-1109), roughly: each merc's damage a second against these foes (its ability's parts on its reach, its DoT, its
 * Spikes in front; crits, Berserk and Execute averaged, the dynamic mods at their average; Rally and Strength from its allies), less
 * Regenerating's and Vampiric's heals; the foes' damage a second, cut by the knock backs and Weak, the squad's heals and blocks, grown by
 * the clock, plus Thorns. R99: the counter mods at their fixed numbers and the pack's answers (the gains, the ward scroll, the bomb),
 * roughly. ratio = time to wipe ÷ time to kill (the Power ratio); a fight past the hard stop counts as lost. Calibrated by one measured
 * table (P.fight.estimateCal).
 */
export function estimateFight(input: FightInput): FightEstimate {
  const F = P.fight, I = P.items, C = F.counter, AM = P.foes.abilityMods;
  // R99: the pack's answers, squad-wide: a T3 counter switches its mod off and lifts the squad's damage, a ward cuts its element, a bomb breaks its skin
  const packed = [...new Set(Object.values(input.pack ?? {}))].map(i => BATTLE_ITEM[i]).filter((d): d is BattleItemDef => !!d);
  const mods = new Set<BattleMod>();
  let gain = input.elite && input.soft ? 1 + I.t4Gain : 1, warded = false, bomb: BattleItemDef | undefined;
  for (const mod of input.mods) {
    const d = packed.find(x => x.mod === mod);
    if (d?.effect === 'counter') { gain *= 1 + I.t3Gain; continue; }
    mods.add(mod);
    if (d?.effect === 'ward') warded = true;
    if (d?.effect === 'bomb') bomb = d;
  }
  const mercs = input.mercs.filter(m => m.hp > 0), foes = input.foes.filter(f => f.hp > 0), n = foes.length;
  // D-0982: the elite mod, roughly: Undying adds its rise to the foes' HP, Ironclad cuts the squad's damage, Frenzied and Herculean grow the foes' damage
  const el = input.elite ? I.elite[input.elite]![input.soft ? 1 : 0]! : 0;
  const rise = input.elite === 'Undying' ? 1 + el : 1, clad = (input.elite === 'Ironclad' ? el : 1) * gain, fury = input.elite === 'Frenzied' || input.elite === 'Herculean' ? el : 1;
  const foeHp = foes.reduce((a, f) => a + f.hp, 0) * rise, squadHp = mercs.reduce((a, m) => a + m.hp, 0);
  const avgAlive = (n + 1) / 2;
  const skinType = [...mods].map(m => SKINNED[m]).find(Boolean), skin = skinType && !bomb ? C.skin : 1;
  const touched = [...mods].some(m => TOUCHED[m]) ? C.touched * (warded ? I.ward : 1) : 1;
  const resist = F.typeResist;
  const typeMult = (t: DamageType | null): number => (!t ? 1 : t === input.weak ? F.typeWeak : t === input.resist ? resist : 1);
  const all = mercs.map(m => {
    const R = ruleOf(m.ability), [p0, p1] = partsOf(m.ability, MERC_USER), has = (x: string): boolean => m.mods.some(y => y.mod === x);
    return { m, R, p0, p1, has, k: m.improvised ? F.improvised : 1, scale: abilityOf(m.ability).scale ?? 0 };
  });
  type One = (typeof all)[number];
  const helps = (x: One): boolean => x.m.cls !== 'Spirit'; // D-0556 item 11b
  // Rally: each other non-Spirit merc gains p1 of the user's cooldown of bar a use, so acts (1 + p1) as often; Strength (Inspire on every
  // other, Empower and Strengthening on the front-most other) for about its whole time
  const rallyOf = (x: One): number => !helps(x) ? 0 : all.reduce((a, y) => a + (y !== x && y.R.fx === 'rally' ? y.p1 * y.k : 0), 0);
  const strOf = (x: One): number => !helps(x) ? 0 : all.reduce((a, y) => {
    if (y === x) return a;
    const first = all.find(z => z !== y && helps(z)) === x;
    return a + (y.R.fx === 'inspire' ? y.p1 * y.k : 0) + (y.R.fx === 'empower' && first ? y.p1 * y.k : 0) + (y.has('Strengthening') && first ? AM.Strengthening!.str! * AM.Strengthening!.time! * y.k : 0);
  }, 0);
  const boss = foes.some(f => f.boss), ambush = mods.has('Ambush') ? (boss ? P.foes.length.boss! : P.foes.length.normal!) : 0; // R99: the fight's length
  const squadDps = mercs.reduce((a, m) => a + m.dps, 0), hps = mercs.length ? squadDps / mercs.length : 0;
  /** a dynamic mod's mean over `uses` uses (Slow Start, Lumbering) */
  const ramp = (x: One, seconds: number): number => {
    const uses = Math.max(1, seconds / Math.max(0.1, x.m.cooldown)), SS = AM['Slow Start']!, L = AM.Lumbering!;
    let k = 1;
    if (x.has('Slow Start')) k *= 1 + Math.min(SS.max!, SS.step! * (uses + 1) / 2);
    if (x.has('Lumbering')) k *= 1 + Math.max(L.min!, L.start! + L.step! * (uses - 1) / 2);
    return k;
  };
  const dpsAt = (seconds: number, who?: Set<FightMerc>, alive = avgAlive): number => all.reduce((sum, x) => {
    const { m, R, p0, p1, has } = x;
    if (who && !who.has(m)) return sum;
    const pos = (who ? mercs.filter(y => who.has(y)) : mercs).indexOf(m); // D-0583: its place among those still standing
    let mult = (1 + m.crit * (F.critMult - 1)) * ramp(x, seconds) * (R.scale ? 1 + x.scale / 2 : 1);
    if (has('Berserking')) mult *= 1 + AM.Berserking!.scale! / 2;
    if (has('Executioner')) mult *= 1 + AM.Executioner!.scale! / 2;
    const reach = p0 * (R.reach === 'all' ? alive : R.reach === 'two' ? Math.min(2, alive) : 1) + (R.reach === 'cleave' ? p1 * Math.min(1, alive - 1) : 0);
    const dot = (R.fx === 'dot' ? p1 : 0) + (has('Poisonous') ? AM.Poisonous!.dot! * reach : 0);
    const spikes = R.fx === 'spikes' && pos === 0 ? p1 : 0; // struck about once a cooldown in front
    const slow = 1 - (1 - F.ambushSpeed) * Math.min(1, ambush / Math.max(1, seconds)); // D-1001: Ambush's half speed at the start
    const ether = mods.has('Ethereal') && (m.cls === 'Melee' || m.cls === 'Ranged') ? C.ethereal : 1;
    const pl = placeAt(m.cls, pos);
    const rate = (m.hit / m.cooldown) * (1 + rallyOf(x)) * (1 + strOf(x)) * mult * typeMult(m.type) * slow * ether * skin * (1 + pl);
    return sum + clad * rate * (reach + dot + spikes);
  }, 0) + (bomb ? clad * I.bombShare * squadDps * I.bombSkin * typeMult(bomb.type!) * alive : 0); // R99: the bomb on every foe, its broken skin × 2
  // R99: Regenerating: a hurt foe heals regen × the squad's mean merc damage a second; the hurt ones are the front foe plus those the reach
  // past the front keeps hurt
  const regenRate = C.regen * hps;
  const rawDps = all.reduce((a, x) => a + x.m.hit / x.m.cooldown, 0);
  const hurt = 1 + (rawDps > 0 ? all.reduce((a, x) => a + (x.m.hit / x.m.cooldown / rawDps) * (x.R.reach === 'all' ? avgAlive - 1 : x.R.reach === 'two' || x.R.reach === 'cleave' ? Math.min(1, avgAlive - 1) : 0), 0) : 0);
  // the foes: damage a second (falling as foes die), less the time their bars are knocked back and their Weak
  const front = mercs[0], clockAt = boss ? F.clockBoss : F.clockAt;
  const foeDps0 = fury * touched * foes.reduce((a, f) => a + f.hit / f.timer, 0) * (n ? (n + 1) / (2 * n) : 0);
  const on = (x: One, many: boolean): number => (many ? 1 : n ? 1 / n : 0); // a debuff on every foe, or on the front one of n
  const pushed = Math.min(0.5, all.reduce((a, x) => a + (x.R.fx === 'knock' ? x.p1 * x.k * on(x, !!x.R.fxAll) : 0) + (x.has('Stunning') ? AM.Stunning!.knock! * x.k * on(x, false) : 0), 0));
  const weakened = Math.min(0.5, all.reduce((a, x) => a + (x.R.fx === 'weak' ? x.p1 * x.k * on(x, !!x.R.fxAll) : 0) + (x.has('Weakening') ? AM.Weakening!.weak! * AM.Weakening!.time! * x.k * on(x, false) : 0), 0));
  // R99: Vampiric foes heal (1 + E) ÷ vampDiv of the damage they deal (a regeneration fed by their hits)
  const vampK = (1 + (input.difficulty ? effectiveness(input.difficulty as Quest['difficulty'], input.level) : 0)) / C.vampDiv;
  const vamp = mods.has('Vampiric') ? vampK * foeDps0 * (1 - pushed) * (1 - weakened) : 0;
  const regen = (mods.has('Regenerating') && n ? regenRate * hurt : 0) + vamp;
  let net = dpsAt(F.estimateGuessSeconds) - regen, seconds = net > 0 ? foeHp / net : Infinity;
  if (Number.isFinite(seconds)) { net = dpsAt(seconds) - regen; seconds = net > 0 ? foeHp / net : Infinity; }
  // E-0039 r7: the last foe standing (in a boss fight, the boss) regenerates alone; damage on one foe that can't outpace it stalls
  const lastRegen = mods.has('Regenerating') && n ? regenRate : 0;
  if (lastRegen > 0 && dpsAt(F.estimateGuessSeconds, undefined, 1) <= lastRegen) seconds = Infinity;
  const cal = F.estimateCal, size = cal[`squad ${Math.min(3, input.mercs.length)}`];
  const calS = (size?.[0] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[0] ?? 1), 1);
  const calD = (size?.[1] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[1] ?? 1), 1);
  seconds *= calS;
  // the squad's heals and blocks give some back (X% of the user's HPS a second, Foe Archetypes section 4); the clock grows the hits past
  // its start; Thorns on every Melee or Ranged hit on a foe, Mirrored on every Magic or Spirit one (R99: reflect × the foe's hit)
  const tLen = Number.isFinite(seconds) ? seconds : F.hardStop;
  const clockMult = tLen > clockAt ? 1 + F.clockRate * (tLen - clockAt) ** 2 / (2 * tLen) : 1;
  const help = all.reduce((a, x) => a + x.m.dps * ((x.R.fx === 'heal' || x.R.fx === 'selfheal' || x.R.fx === 'ward' || x.R.fx === 'block' ? x.p1 : 0)
    + (x.has('Guarded') ? AM.Guarded!.block! : 0) + (x.has('Leeching') ? AM.Leeching!.heal! : 0)), 0);
  const avgFoeHit = n ? foes.reduce((a, f) => a + f.hit, 0) / n : 0;
  const struckBy = (x: One): number => (x.R.reach === 'all' ? avgAlive : x.R.reach === 'two' || x.R.reach === 'cleave' ? Math.min(2, avgAlive) : 1);
  const reflect = (mod: 'Thorns' | 'Mirrored', phys: boolean): number => !mods.has(mod) ? 0 : all.filter(x => (x.m.cls === 'Melee' || x.m.cls === 'Ranged') === phys).reduce((a, x) => a + struckBy(x) / x.m.cooldown, 0) * C.reflect * avgFoeHit;
  const thornDps = reflect('Thorns', true) + reflect('Mirrored', false);
  const braced = front ? all.filter(x => x.m === front && x.R.fx === 'brace').reduce((a, x) => a + x.p1 * x.k, 0) : 0; // the front merc's Brace, off about one hit a cooldown
  const foeHit = foeDps0 * (1 - pushed) * (1 - weakened) * (1 - Math.min(0.5, braced * (n ? 1 / n : 0))) * clockMult;
  const foeDps = Math.max(foeHit * 0.2, foeHit - help + thornDps) * calD;
  // The foes hit the front merc first (the sim's targeting), so the squad loses its damage one merc at a time: power sums
  // each merc's HP × the net damage of those still standing while it holds the front (E-0039 playtest r3)
  const t = tLen, dpsAll = dpsAt(t);
  net /= calS; // the squad's net damage a second as the sim delivers it
  const frontFirst = mercs.reduce((a, m, i) => {
    const left = new Set(mercs.slice(i)), share = dpsAll > 0 ? dpsAt(t, left) / dpsAll : 0;
    return a + m.hp * Math.max(0, net * share - (share < 1 ? regen * (1 - share) : 0));
  }, 0);
  const pooled = (net > 0 ? net : 0) * squadHp;
  const power = F.estimateFrontFirst * frontFirst + (1 - F.estimateFrontFirst) * pooled, foePower = foeDps * foeHp;
  const ratio = !mercs.length ? 0 : !n ? Infinity : foePower > 0 ? power / foePower : Infinity;
  const stalled = !(seconds <= F.hardStop);
  const win = !mercs.length ? 0 : !n ? 1 : stalled ? 0 : 1 / (1 + Math.pow(Math.max(EPS, ratio / F.estimateMid), -F.estimateSteep));
  const hpLost = Math.min(squadHp, foeDps * tLen);
  const B = F.estimateBands, note = stalled ? 'stalls' : win >= B[0]! ? 'safe' : win >= B[1]! ? 'favoured' : win >= B[2]! ? 'close' : 'outmatched';
  return { power: Math.round(power), foePower: Math.round(foePower), ratio: Math.round(ratio * 100) / 100, win: Math.round(win * 100) / 100, seconds: Math.round(seconds * 10) / 10, hpLost: Math.round(hpLost), note };
}
/** The HP a merc starts a quest with: its HP now, less D-0406's Dread Fog (a share of its max HP, never below 1). */
export function startHp(s: GameState, m: Merc, item?: string): number {
  const hp0 = m.hp || maxHp(m), share = startHpShare(s);
  const hp = share >= 1 ? hp0 : Math.max(1, Math.min(hp0, Math.round(maxHp(m) * share)));
  // D-0983: the Padded jack's +10% from the start (R93)
  return Math.round(hp * questMaxHp(m, item) / maxHp(m));
}

/**
 * The analytic quest estimate (no sim; the auto-player's quick squad search only, E-0043 r8a): each fight node in turn with
 * HP carried, the expected loss taken front first; a merc that would reach 0 comes back at 1 HP (D-0305); each heals
 * D-0324's share after the fight. win = the product of the fights' win chances. It under-reads HP loss (E-0042), so
 * nothing shows it: the shown odds are estimateQuest's.
 */
export function quickQuest(s: GameState, q: Quest, squad: string[]): QuestEstimate {
  const ms = squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
  if (!ms.length) return { win: 0, fights: [], downs: 0, hurt: 0, note: 'no squad' };
  const hp: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, startHp(s, m)]));
  const fights: FightEstimate[] = [];
  let win = 1, downs = 0;
  q.nodes.forEach((n, i) => {
    if (n.kind !== 'fight') return;
    const e = estimateFight(fightInput(q, ms.map(m => fightMerc(s, m, hp[m.id]!)), makeFoes(q, i)));
    fights.push(e);
    win *= e.win;
    let loss = e.hpLost * P.fight.estimateCarry; // E-0039 r4: a bad fight leaves less than the mean for the next
    for (const m of ms) { // the front takes the hits first
      if (loss <= 0) break;
      const take = Math.min(loss, hp[m.id]!);
      loss -= take; hp[m.id]! -= take;
      if (hp[m.id]! <= 0) { hp[m.id] = 1; downs++; }
    }
    for (const m of ms) hp[m.id] = Math.min(maxHp(m), hp[m.id]! + P.fight.healAfterFight * maxHp(m)); // D-0324: the heal after each fight
  });
  const w = Math.round(win * 100) / 100;
  return { win: w, fights, downs, hurt: Math.min(1, downs), note: `${Math.round(w * 100)}% to clear ${fights.length} fights${downs ? `, about ${downs} ${downs === 1 ? 'injury' : 'injuries'} on the way` : ''}` };
}

// ------------------------------------------------------------ the shown odds: the real fight, played out (E-0043 round 8a)

const pct = (x: number): string => `${Math.round(x * 100)}%`;
/**
 * BT-003: the odds as a player should read them. The win chance is the share of simulated runs (with a half-run's shrink, so it is
 * never a flat 0% or 100%): 24 wins of 24 shows as 98%, which read as "every quest is 98%". A streak that settles the odds is shown as
 * the sims it came from ("24 of 24 sims won"); anything else as the percentage with its sample ("71%, 46 of 64 sims").
 */
export function oddsText(e: { win: number; sims?: Sims }): string {
  const s = e.sims;
  if (!s || !s.of) return pct(e.win);
  return s.won === s.of || s.won === 0 ? `${s.won} of ${s.of} sims won` : `${pct(e.win)} (${s.won} of ${s.of} sims)`;
}
const ODDS = new Map<string, QuestEstimate>();

/**
 * The odds of a run from fight node `from` on (combat.md Open details "Estimate", E-0043 r8a): the real fight (runFight)
 * played out P.fight.oddsRuns times with HP carried, the downed back at 1 HP with an injury (no death, D-1112), D-0324's heal after each won fight, a lost or stalled fight ending the run. Checks are read as passed (the board shows
 * the gate odds beside these; D-1114: so a Strengthen's buff and a Healing's heal act, the pass being the balanced quest). The rng is local, seeded from the quest and node, never s.rng; the same seeds for every squad,
 * so squads compare on the same luck. Memoized on everything it reads, so a UI may call it every render.
 */
/**
 * D-1114: a Healing pass's heal (E-0398 page section 2): `pool` HP given to the squad, the most hurt first (the lowest share of max HP
 * filled to full, then the next). Changes `hp` in place; returns the HP given.
 */
export function healMostHurt(hp: Record<string, number>, max: Record<string, number>, pool: number): number {
  let left = Math.round(pool);
  for (const id of Object.keys(max).sort((a, b) => (hp[a] ?? 0) / Math.max(1, max[a]!) - (hp[b] ?? 0) / Math.max(1, max[b]!))) {
    const take = Math.max(0, Math.min(left, max[id]! - (hp[id] ?? 0)));
    hp[id] = (hp[id] ?? 0) + take; left -= take;
  }
  return Math.round(pool) - left;
}
/** D-1114: the hazards between node a and node b (both exclusive) as the shown odds read them: every check passed (a pass is the balanced
 *  quest, E-0398 page section 2), so only a Strengthen's buff and a Healing's heal act. A hand-built node: a Gate when it ends, else Injure. */
const passed = (q: Quest, a: number, b: number): { buff: number; heal: number } => q.nodes.slice(a + 1, b).reduce((o, n) => {
  if (n.kind !== 'check' || n.prize) return o;
  const kind = n.hazard ?? (n.ends ? 'gate' : 'injure'), h = n.h ?? 1;
  return { buff: o.buff * (kind === 'strengthen' ? 1 + h : 1), heal: o.heal + (kind === 'healing' ? h * P.foes.fightShare : 0) };
}, { buff: 1, heal: 0 });

function playOut(s: GameState, q: Quest, ms: Merc[], hp0: Record<string, number>, from: number, runs: number, items?: Record<string, string>, spent0?: Record<string, boolean>, buff0 = 1): QuestEstimate {
  const nodes = q.nodes.map((n, i) => (i >= from && n.kind === 'fight' ? i : -1)).filter(i => i >= 0);
  // D-1114: each fight's squad damage factor and the heal share after it, every check passed (the run's own buff on the first, buff0)
  const pass = nodes.map((i, j) => ({ buff: (j === 0 ? buff0 : 1) * passed(q, j === 0 ? from - 1 : nodes[j - 1]!, i).buff, heal: passed(q, i, nodes[j + 1] ?? q.nodes.length).heal }));
  // D-0977: each merc's line entry with its item counted (R99: fightInput passes the whole pack); `spent` its once-a-quest item used already
  const line0 = fightLine(s, ms, Object.fromEntries(ms.map(m => [m.id, 1])), items, spent0, q.faction?.weird), base = Object.fromEntries(line0.map(f => [f.id, f]));
  const soft = softens(q, items), fightsN = q.nodes.filter(n => n.kind === 'fight').length;
  const key = JSON.stringify([q.id, q.level, q.size, q.difficulty, q.mods, q.weak, q.resist, q.elite, soft, items ?? null, q.nodes, q.bossName, q.foeMult, q.foeExtra, from, runs, ms.map(m => [base[m.id], hp0[m.id]]),
    q.foeType, q.foeNames, P.fight, P.foes, P.items, P.roster.injuryFee, P.roster.injuryCapShare, q.budget, buff0]);
  const hit = ODDS.get(key);
  if (hit) return hit;
  const F = P.fight, foes = nodes.map(i => makeFoes(q, i));
  const per = nodes.map(() => ({ reached: 0, won: 0, stalls: 0, seconds: 0, lost: 0, quick: null as FightEstimate | null }));
  const seed0 = [...`${q.id}:${from}`].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 17);
  let done = 0, wins = 0, downs = 0, hurt = 0;
  for (let k = 0; k < runs && ms.length && nodes.length; k++) {
    if (k === Math.min(F.oddsFirstRuns, Math.ceil(runs / 2)) && (wins === 0 || wins === k)) break; // every run so far won, or every one lost: settled
    const rng = seedRng((seed0 + Math.imul(k + 1, 0x9e3779b9)) >>> 0);
    const hp = { ...hp0 }, spent: Record<string, boolean> = { ...spent0 }, line = ms;
    let cleared = true, d = 0;
    for (let j = 0; j < nodes.length && cleared; j++) {
      const pj = per[j]!;
      pj.reached++;
      // the living line (R99: a fallen carrier's counter stays, fightInput passes the whole pack)
      const lineNow = line.length === ms.length ? line.map(m => base[m.id]!) : fightLine(s, line, hp, items, spent, q.faction?.weird), b = pass[j]!.buff;
      const input = fightInput(q, lineNow.map(f => ({ ...buffed(f, b), hp: hp[f.id]!, ...(spent[f.id] ? { spent: true } : {}) })), foes[j]!, items, soft);
      pj.quick ??= estimateFight(input);
      const r = runFight(input, rng, { quiet: true });
      pj.seconds += r.seconds;
      for (const x of r.mercs) {
        pj.lost += hp[x.id]! - (x.downed ? 0 : x.hp);
        hp[x.id] = x.downed ? 1 : x.hp; // D-0305: back at 1 HP in the next fight
        if (x.spent) spent[x.id] = true;
        if (x.downed) d++;
      }
      if (!r.won) { cleared = false; if (r.outcome === 'stall') pj.stalls++; break; }
      pj.won++;
      for (const m of line) { const mx = questMaxHp(m, items?.[m.id]); hp[m.id] = Math.min(mx, hp[m.id]! + Math.round(healShare(items?.[m.id], fightsN, j < nodes.length - 1) * mx)); } // D-0324; D-0983: the Bandages, the Padded jack
      if (pass[j]!.heal > 0) { const mx = Object.fromEntries(line.map(m => [m.id, questMaxHp(m, items?.[m.id])])); healMostHurt(hp, mx, pass[j]!.heal * Object.values(mx).reduce((a, x) => a + x, 0)); } // D-1114: a Healing passed
    }
    done++; wins += cleared ? 1 : 0; downs += d; hurt += d ? 1 : 0;
  }
  // a run count's last half-run: never a flat 0% or 100% from a finite sample
  const share = (x: number, n: number): number => (n ? (x + 0.5) / (n + 1) : 0);
  const B = F.estimateBands;
  const fights: FightEstimate[] = per.map(p => {
    const win = share(p.won, p.reached), q0 = p.quick;
    const note = !p.reached ? 'not reached' : p.stalls * 2 > p.reached ? 'stalls' : win >= B[0]! ? 'safe' : win >= B[1]! ? 'favoured' : win >= B[2]! ? 'close' : 'outmatched';
    return { power: q0?.power ?? 0, foePower: q0?.foePower ?? 0, ratio: q0?.ratio ?? 0, win: Math.round(win * 100) / 100, seconds: p.reached ? Math.round((p.seconds / p.reached) * 10) / 10 : 0, hpLost: p.reached ? Math.round(p.lost / p.reached) : 0, note, sims: { won: p.won, of: p.reached } };
  });
  const win = Math.round(share(wins, done) * 100) / 100, n = Math.max(1, done);
  const mean = downs / n, hurtP = hurt / n, star = dealtStar(q);
  // E-0042: runs shown at 84–96% wiped with 4–5 injuries; the odds say what a run costs once someone may go down
  const cost = hurtP >= 0.05 ? `; someone goes down in ${pct(hurtP)} of runs (about ${Math.round(mean * 10) / 10} ${mean >= 0.95 && mean < 1.05 ? 'injury' : 'injuries'} a run; a down: ${injuryStarText(star)}, ${injuryFee(star)} gold)` : '';
  const sims: Sims = { won: wins, of: done };
  const out: QuestEstimate = { win: ms.length ? win : 0, fights, downs: Math.round(mean * 100) / 100, hurt: Math.round(hurtP * 100) / 100,
    note: !ms.length ? 'no squad' : `${oddsText({ win, sims })} to clear ${fights.length} ${fights.length === 1 ? 'fight' : 'fights'}${cost}`, sims };
  if (ODDS.size > 500) ODDS.clear();
  ODDS.set(key, out);
  return out;
}

/**
 * A quest's shown odds for `squad` (merc ids in order) at their HP now: the board, the squad picker and the auto-player
 * (playOut from the first node). `runs` defaults to P.fight.oddsRuns.
 */
export function estimateQuest(s: GameState, q: Quest, squad: string[], runs = P.fight.oddsRuns, items?: Record<string, string>): QuestEstimate {
  const ms = squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
  return playOut(s, q, ms, Object.fromEntries(ms.map(m => [m.id, startHp(s, m, items?.[m.id])])), 0, runs, items);
}

/**
 * The run's next fight, for the run screen and the auto-player: its foes, its odds with the squad's HP now (estimate), and
 * the odds of clearing every fight left from here (rest). null if the next node is no fight.
 */
export function nextFight(s: GameState): { node: number; foes: Foe[]; estimate: FightEstimate; rest: QuestEstimate } | null {
  const run = s.quest.run, n = run?.quest.nodes[run.at];
  const rest = n?.kind === 'fight' ? restOfRun(s) : null;
  return rest ? { node: run!.at, foes: makeFoes(run!.quest, run!.at), estimate: rest.fights[0]!, rest } : null;
}

/**
 * The odds of clearing every fight left in the run from the HP now, whatever the next node is (E-0043 playtest r9: before a
 * check the run screen showed only the check, so the boss behind it read only after the check was taken). Null once no fight
 * is left or the run has ended.
 */
export function restOfRun(s: GameState): QuestEstimate | null {
  const run = s.quest.run, q = run?.quest;
  if (!run || !q || run.result || !q.nodes.some((n, i) => i >= run.at && n.kind === 'fight')) return null;
  const ms = run.squad.map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
  return playOut(s, q, ms, Object.fromEntries(ms.map(m => [m.id, run.hp[m.id] ?? 1])), run.at, P.fight.oddsRuns, run.items, run.spent, run.buff ?? 1);
}
