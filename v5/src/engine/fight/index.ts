// engine/fight: the autobattle, foes, battle mods, Power. Design: docs/design/combat.md; numbers: balance.md "Foes by quest level".
//
// Contract: the fight is a pure function of its input and the rng it is handed (combat.md "Simulation": fixed time step,
// the save's seeded RNG, cheap enough for thousands of bench fights). It never reads or writes GameState: the quest module
// builds the input (fightMerc, makeFoes), calls runFight, and applies HP, injuries and skill use from the result.
// Files: classes.ts (a fighter's rules: class row + move row, D-0561 item 1), sim.ts (runFight), matchup.ts (the quest
// trait chips, D-0561 item 9), this file (inputs, Power, estimates).

import { P, workW } from '../params';
import { seedRng, type RngState } from '../rng';
import { BATTLE_ITEM, CLASS_RULE, MOVES, typeLabel, type BattleSkill, type DamageType } from '../data';
import type { FightEstimate, FightInput, FightMerc, Foe, GameState, Merc, Quest, QuestEstimate, Sims } from '../types';
import { abilityLevel, attackOf, bestSkill, hasTrait, maxHp, styleOf, workingLevel } from '../roster';
import { startHpShare } from '../events/read';
import { rulesFor, rulesOf } from './classes';
import { dealLine, defaultFoeName } from './foes';
export { balancedMerc, dealLine, defaultFoeName, effectiveness, fightSlots, foeAbility, foeParts, foeRule, foeText, starF, FOE_RULES } from './foes';
export { last as edgeLast, state as edgeState } from './edge';
import { modValue } from './mods';
export { modChips, modStar, modValue, modText, starValue, type ModChip } from './mods';

import { runFight } from './sim';
export { runFight } from './sim';
export { rulesOf, rulesFor, classOf } from './classes';
export { matchups, traitWants, type Matchup } from './matchup';

const EPS = 1e-9;

/** A merc's attack type (D-0561 item 5): a conversion's, else Magic's rolled type, else Spirit's own (D-0633), else Physical (D-0631: an improvised attack's alike). */
export function attackType(m: Merc): DamageType {
  const b = attackOf(m);
  const conv = b?.mods.find(x => x.mod === 'to')?.type;
  return conv ?? (b?.skill === 'Spirit' ? 'Spirit' : b?.skill === 'Magic' ? b.type ?? 'Fire' : 'Physical');
}

/**
 * The fight's view of a merc at `hp` (D-0556, D-0561; E-0387 section 1, R91, R94): its one attack at its fighting skill's level (the class
 * skill; D-0631: an improvised attack's at its best skill's, everything it does × P.fight.improvised). Its damage a second = wpDps × base WP
 * at its ability level (the attribute factor in) × Tall/Short × its room relic's Effectiveness on its class (none without one); the hit =
 * moveShare × the move's cooldown × that damage a second, whole (R94). The ability mods, battle items and counters are the sim's to play, never multiplied in here. The cooldown after Quick, Heavy and
 * Tall; damage taken after the move's Tough and Guarded; no dodging (D-1103 point 108: the Short trait's dodge and the Evasive mod are inert).
 */
/**
 * D-0306 worth 100, point 52, audit fix (E-0387): every class's plain move deals R94's damage a second (point 49: "abilities roughly deal the
 * same DPS"; the class rows' %/s are written off); a move keeps only its parity inside its class (its %/s ÷ its class row's), and a move that
 * hits every foe (Magic's `all`) deals half to each (D-0306's × 2 for every foe, the Area Attack's 50% a foe). Spirit's help rides on top as
 * built (Claude's reading, flagged).
 */
export const moveShare = (cls: BattleSkill, R: { pct: number; all?: boolean }): number => (R.pct / (P.fight.classes[cls]?.pct ?? R.pct)) * (R.all ? 0.5 : 1);
export function fightMerc(_s: GameState, m: Merc, hp: number): FightMerc {
  const F = P.fight, T = F.traits, M = F.mods, b = attackOf(m)!, improvised = !m.battle.length, R = rulesFor({ move: b.move, improvised });
  const has = (n: string): boolean => b.mods.some(x => x.mod === n);
  const tall = hasTrait(m, 'Tall'), short = hasTrait(m, 'Short');
  const skill = improvised ? bestSkill(m) : b.skill, level = abilityLevel(m, skill);
  const relic = m.worn?.fight?.[b.skill] ?? 0; // E-0387 section 1: the room relic's Effectiveness, if the merc has one today
  const dps = F.wpDps * workW(level) * (1 + (tall ? T.tallDamage : 0) + (short ? T.shortDamage : 0)) * (1 + relic);
  return {
    id: m.id, name: m.name, hp, maxHp: maxHp(m),
    cls: b.skill, move: b.move, moveName: b.name, ...(improvised ? { improvised } : {}), skill, level,
    hit: Math.max(1, Math.round(moveShare(b.skill, R) * R.cd * dps * (improvised ? F.improvised : 1))),
    cooldown: R.cd * (has('Quick') ? 1 - M.quick : 1) * (has('Heavy') ? 1 + M.heavyCd : 1) * (tall ? 1 + T.tallCooldown : 1),
    type: attackType(m), mods: b.mods,
    dodge: 0, // D-1103 point 108: no dodging
    damageTaken: (1 - (R.tough ?? 0)) * (has('Guarded') ? 1 - M.guarded : 1),
    crit: F.critChance + (hasTrait(m, 'Sharp-eyed') ? T.sharpCrit : 0),
  };
}

// ------------------------------------------------------------ battle items in the fight's input (D-0977, D-0983)

/** D-1003: the squad's Spirit blessings (item ids, each once), quest-wide: every packed blessing, its carrier down or not. */
export const blessingsOf = (items?: Record<string, string>): string[] => [...new Set(Object.values(items ?? {}).filter(i => BATTLE_ITEM[i]?.effect === 'blessing'))];
/** D-0983: a merc's max HP on a quest with its item (the Padded jack's +25%); D-1003: and the squad's Withering rite (+10%, the whole pack's). */
export const questMaxHp = (m: Merc, item?: string, pack?: Record<string, string>): number =>
  Math.round(maxHp(m) * (item && BATTLE_ITEM[item]?.effect === 'jack' ? 1 + P.items.jack : 1) * (blessingsOf(pack).includes('withering') ? 1 + P.items.blessHp : 1));
/** D-0983: the share of max HP a merc heals after a won fight: D-0324's, plus the Bandages'. */
export const healShare = (item?: string): number => P.fight.healAfterFight + (item && BATTLE_ITEM[item]?.effect === 'bandages' ? P.items.bandages : 0);
/** D-0990: does the squad's pack soften the quest's elite mod (its T4 item carried by anyone in the squad: the whole squad, all quest)? */
export const softens = (q: Pick<Quest, 'elite'>, items: Record<string, string> | undefined): boolean =>
  !!q.elite && Object.values(items ?? {}).some(i => BATTLE_ITEM[i]?.elite === q.elite);

/**
 * The fight line with each merc's battle item counted (D-0977: an item works for its carrier): its fightMerc at `hp`, the
 * Whetstone's damage and the Padded jack's max HP in, the item and whether its once-a-quest use is spent. D-1003: the squad's
 * blessings (`items` is the whole pack, so a downed carrier's blessing still counts) lift every merc: Withering rite's max HP,
 * Purifying incense's Melee and Ranged damage, Vigil charm's attack speed, Null ward's Magic and Spirit damage. The sim plays the
 * rest (draught, salts, attack items, poisons, the blessings' counters).
 */
export function fightLine(s: GameState, ms: Merc[], hp: Record<string, number>, items?: Record<string, string>, spent?: Record<string, boolean>): FightMerc[] {
  const I = P.items, bless = new Set(blessingsOf(items));
  return ms.map(m => {
    const item = items?.[m.id], def = item ? BATTLE_ITEM[item] : undefined, fm = fightMerc(s, m, hp[m.id] ?? 1);
    if (!def && !bless.size) return fm;
    const phys = fm.cls === 'Melee' || fm.cls === 'Ranged';
    const lift = (def?.effect === 'whetstone' ? I.whetstone : 0) + (bless.has('purifying') && phys ? I.blessPhysical : 0) + (bless.has('nullward') && !phys ? I.blessMagic : 0);
    return {
      ...fm, maxHp: questMaxHp(m, item, items), ...(item ? { item } : {}), hit: Math.max(1, Math.round(fm.hit * (1 + lift))),
      cooldown: fm.cooldown / (bless.has('vigil') ? 1 + I.blessSpeed : 1), ...(spent?.[m.id] ? { spent: true } : {}),
    };
  });
}

/** The fight's input for a quest's node (the run, the shown odds and the quick estimate build it alike). */
export function fightInput(q: Quest, mercs: FightMerc[], foes: Foe[], items?: Record<string, string>, soft?: boolean): FightInput {
  const bless = blessingsOf(items);
  return {
    level: q.level, mods: q.mods, weak: q.weak, resist: q.resist, ...(q.stars ? { stars: q.stars } : {}), ...(bless.length ? { bless } : {}),
    ...(q.elite ? { elite: q.elite, soft: soft ?? softens(q, items) } : {}), mercs, foes,
  };
}

/** D-0583: a merc's damage change at a place in the squad (the front or behind), as a signed share: Melee +0.1 at the front. */
export function placeBonus(m: Merc, front: boolean): number {
  const b = attackOf(m), f = b ? rulesOf(b.move).front ?? 0 : 0;
  return front ? f : -f;
}
/** D-0583: the place passive in plain words for the class rule line ('' for a class without one). */
export function placeRule(cls: BattleSkill): string {
  const f = P.fight.classes[cls]?.front ?? 0, a = Math.round(Math.abs(f) * 100);
  return !f ? '' : `${f > 0 ? '+' : '−'}${a}% damage at the front, ${f > 0 ? '−' : '+'}${a}% behind`;
}

/**
 * A merc's fighter card as both UIs show it (D-0556 item 13: class, move with its rule in plain words, mods, style, weapon, type).
 * D-0631: an improvised attack the same, with `improvised` its line ("improvised with Mining, −50% effectiveness"; '' for a fighter).
 */
export interface FighterView {
  cls: string; classRule: string; move: string; moveName: string; moveRule: string; mods: string[]; style: string; weapon: string;
  type: string; skill: string; level: number; hit: number; cooldown: number; dodge: number; damageTaken: number; crit: number; improvised: string;
}
/** D-0631: the IMPROVISED tag's line, "−50% effectiveness". */
export const improvisedText = (): string => `−${Math.round((1 - P.fight.improvised) * 100)}% effectiveness`;
export function fighterView(s: GameState, m: Merc): FighterView {
  const fm = fightMerc(s, m, maxHp(m)), st = m.battle.length ? styleOf(m) : undefined;
  return {
    cls: fm.cls, classRule: [CLASS_RULE[fm.cls], placeRule(fm.cls)].filter(Boolean).join('; '), move: fm.move, moveName: fm.moveName,
    moveRule: MOVES[fm.move]?.rule ?? '', mods: fm.mods.map(x => (x.mod === 'to' ? `to ${typeLabel(x.type)}` : x.mod)), style: st?.name ?? '', weapon: st?.skin ?? '',
    improvised: fm.improvised ? `improvised with ${fm.skill}, ${improvisedText()}` : '',
    type: typeLabel(fm.type), skill: fm.skill, level: fm.level, hit: fm.hit, cooldown: fm.cooldown, dodge: fm.dodge, damageTaken: fm.damageTaken, crit: fm.crit,
  };
}

/**
 * A merc's Power (D-0561 item 10, Claude's reading of D-0289): its attack at its plain-fight worth (P.fight.nominalPct: 200%/s)
 * × base damage (D-0631: an improvised attack's × P.fight.improvised, as its hit), each mod at +10% (D-0294), × its max HP
 * relative to a bare merc of its level (R91). One relative number: about 10 for a bare Lv 1 fighter, about 5 for a merc with no combat skill.
 */
export function power(s: GameState, m: Merc): number {
  const fm = fightMerc(s, m, maxHp(m)), R = rulesOf(fm.move);
  const baseDps = fm.hit / (moveShare(fm.cls, R) * R.cd); // E-0387: its damage a second (R94's, before its move's parity)
  const dps = (P.fight.nominalPct / 100) * baseDps * (1 + P.fight.modPower * fm.mods.length);
  return Math.round(dps * (fm.maxHp / (P.fight.wpHp * workW(workingLevel(m))))); // × its max HP relative to a bare merc of its level (R91)
}

/**
 * The foes of one fight node (E-0387, R100): its line as dealt with the card (fight/foes.ts dealLine, kept on the node), named: each non-boss
 * foe in line order takes the quest's next foe name (the card call's, else its type's singular + archetype), an elite's with "Elite", the
 * boss the card's boss name; a name twice in one fight is numbered. A node with no line (a hand-built test quest) deals one now on a rng seeded
 * from the quest and the node, so the estimate and the fight see the same line. D-0406: Quest Danger / Boon scale HP and hits (foeMult) and
 * add copies of the line's first plain foe (foeExtra). The counter mods sit outside the budget (R99): nothing here reads them.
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
  const k = q.foeMult ?? 1;
  return all.map(f => {
    const same = all.filter(x => x.name === f.name).length, nth = all.filter(x => x.name === f.name).indexOf(f) + 1;
    const hp = k === 1 ? f.hp : Math.max(1, Math.round(f.hp * k));
    return { ...f, name: same > 1 ? `${f.name} ${nth}` : f.name, hp, maxHp: hp, hit: k === 1 ? f.hit : Math.max(1, Math.round(f.hit * k)) };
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
 * A quick estimate of one fight (the auto-player's quick squad search; no rng drawn). Rebuilt for D-0556 from the class table
 * (D-0561 item 10): each merc's damage a second against these foes (reach: every foe, two foes, the cleave; Evasive's cut on
 * hits that are not sure; types, crits, mods, Rallying), less Regenerating's heal; the foes' damage a second, cut by the front
 * merc's Tough and dodge, the pushes, Spirit's heals and wards, grown by the clock, plus Thorns. ratio = time to wipe ÷ time to
 * kill (the Power ratio); a fight past the hard stop counts as lost. Calibrated by one measured table (P.fight.estimateCal).
 */
export function estimateFight(input: FightInput): FightEstimate {
  const F = P.fight, M = F.mods, I = P.items;
  // D-1001, D-1003: the blessings switch their mods off quest-wide; a poison's mod reads as off (its carrier hits the front foe, where the damage lands)
  const off = new Set<string>([...(input.bless ?? []), ...input.mercs.filter(m => m.hp > 0 && m.item).map(m => m.item!)].map(i => BATTLE_ITEM[i]).filter(d => d && (d.effect === 'blessing' || d.effect === 'poison')).map(d => d!.mod!));
  const mods = new Set(input.mods.filter(m => !off.has(m)));
  const mercs = input.mercs.filter(m => m.hp > 0), foes = input.foes.filter(f => f.hp > 0), n = foes.length;
  // D-0982: the elite mod, roughly: Undying adds its rise to the foes' HP, Ironclad cuts the squad's damage, Frenzied and Herculean grow the foes' damage
  const el = input.elite ? I.elite[input.elite]![input.soft ? 1 : 0]! : 0;
  const rise = input.elite === 'Undying' ? 1 + el : 1, clad = input.elite === 'Ironclad' ? 1 - el : 1, fury = input.elite === 'Frenzied' || input.elite === 'Herculean' ? el : 1;
  const foeHp = foes.reduce((a, f) => a + f.hp, 0) * rise, squadHp = mercs.reduce((a, m) => a + m.hp, 0);
  const avgAlive = (n + 1) / 2, bossShare = foeHp ? foes.filter(f => f.boss).reduce((a, f) => a + f.hp, 0) / foeHp : 0;
  const ether = mods.has('Ethereal') ? 1 - modValue(input, 'Ethereal') : 1, resist = modValue(input, 'Resist');
  const typeMult = (t: DamageType | null): number => (!t ? 1 : (t === input.weak ? F.typeWeak : t === input.resist ? resist : 1) * (t === 'Physical' ? ether : 1));
  const all = mercs.map(m => ({ m, R: rulesFor(m), has: (x: string) => m.mods.some(y => y.mod === x) }));
  const foeRate = foes.reduce((a, f) => a + 1 / f.timer, 0) * (n ? (n + 1) / (2 * n) : 0);
  // Rallying Strike: each other non-Spirit merc gains rally × its cooldown of bar per Spirit attack
  const rallyOf = (m: FightMerc): number => m.cls === 'Spirit' ? 0 : all.reduce((a, x) => a + (x.m !== m && x.R.rally ? x.R.rally * m.cooldown / x.m.cooldown : 0), 0);
  // Evasive: one shield a foe per renewal, spent by the first hit on it that is not sure: the front foe's by every such hit,
  // the others' by the hits that reach past the front (Magic, the second shot, the cleave); D-1000: its cut and renewal by star
  const evCut = modValue(input, 'Evasive cut', 'Evasive'), evEvery = modValue(input, 'Evasive every', 'Evasive');
  const unsure = all.filter(x => !x.R.sure && !x.has('Accurate'));
  const frontHits = unsure.reduce((a, x) => a + evEvery / x.m.cooldown * (1 + rallyOf(x.m)), 0);
  const backHits = unsure.reduce((a, x) => a + (x.R.all || x.R.two || x.R.cleave ? evEvery / x.m.cooldown : 0), 0);
  const cutFront = mods.has('Evasive') && frontHits > 0 ? Math.min(1, 1 / frontHits) * evCut : 0;
  const cutBack = mods.has('Evasive') && backHits > 0 ? Math.min(1, 1 / backHits) * evCut : 0;
  const ambush = mods.has('Ambush') ? modValue(input, 'Ambush') : 0;
  const dpsAt = (seconds: number, who?: Set<FightMerc>, alive = avgAlive): number => all.reduce((sum, { m, R, has }) => {
    if (who && !who.has(m)) return sum;
    const lead = who ? mercs.find(x => who.has(x)) : mercs[0]; // D-0583: the front of those still standing
    const early = Math.min(1, M.chargeSeconds / Math.max(1, seconds));
    let mult = 1 + (has('Potent') ? M.potent : 0) + (m.mods.some(y => y.mod === 'to') ? M.convert : 0) + (has('Heavy') ? M.heavyDmg : 0)
      + (has('Charging') ? M.charging * early : 0) + (has('Slow Start') ? M.slowStart * (1 - 2 * early) : 0)
      + (has('Focused') && n === 1 ? M.focused : 0) + (has('Slayer') ? M.slayer * bossShare : 0);
    mult *= 1 + (m.crit + (has('Keen') ? M.keen : 0)) * (F.critMult - 1);
    if (R.rage) mult *= 1 + R.rage * 0.3; // Furious Strike: about 30% hurt on average while it fights
    const back = R.all ? alive - 1 : R.two ? Math.min(1, alive - 1) : R.cleave ? R.cleave * Math.min(1, alive - 1) : 0;
    const splash = has('Cleaving') ? M.cleaving * Math.max(0, alive - 1 - (R.all ? alive - 1 : R.two ? 1 : 0)) : 0;
    const sure = !!R.sure || has('Accurate');
    const counter = R.counter && m === mercs[0] ? R.counter * m.cooldown * foeRate : 0; // Counter Strike: a share of its hit each time it is hit in front
    const slow = 1 - (1 - F.ambushSpeed) * Math.min(1, ambush / Math.max(1, seconds)); // D-1001: Ambush's half speed at the start
    const rate = (m.hit / m.cooldown) * (1 + rallyOf(m)) * mult * typeMult(m.type) * slow * (1 + (R.front ? (m === lead ? R.front : -R.front) : 0));
    // D-0977: an attack item's shot (bombs and Explosion every foe, Arcana one), never dodged; D-1001: a poison's damage a second on the foe hit
    const it = m.item ? BATTLE_ITEM[m.item] : undefined, dps = m.hit / m.cooldown;
    const shot = !it ? 0 : it.effect === 'bomb' ? dps * I.bombPerFoe * alive * typeMult(it.type!) : it.effect === 'explosion' ? dps * I.explosionPerFoe * alive * typeMult(m.type) : it.effect === 'arcana' ? dps * I.arcana * typeMult(m.type) : 0;
    const pois = it?.effect === 'poison' ? m.hit * I.poisonDps * typeMult(it.type!) : 0;
    return sum + clad * (rate * ((1 + counter) * (sure ? 1 : 1 - cutFront) + back * (sure ? 1 : 1 - cutBack) + splash) + shot + pois);
  }, 0);
  // Regenerating: a hurt foe heals its share of max HP a second (D-1000: by star) unless it cannot heal (Withering Blast, Wounding); the
  // hurt ones are the front foe plus those the reach past the front keeps hurt
  const regenRate = modValue(input, 'Regenerating');
  const wound = Math.min(1, all.reduce((a, x) => a + (x.R.noHeal ? x.R.noHeal / x.m.cooldown : 0) + (x.has('Wounding') ? F.noHealSeconds / x.m.cooldown : 0), 0));
  const rawDps = all.reduce((a, x) => a + x.m.hit / x.m.cooldown, 0);
  const hurt = 1 + (rawDps > 0 ? all.reduce((a, x) => a + (x.m.hit / x.m.cooldown / rawDps) * (x.R.all ? avgAlive - 1 : x.R.two || x.R.cleave ? Math.min(1, avgAlive - 1) : 0), 0) : 0);
  // the foes: damage a second (falling as foes die), the front merc's dodge and damage taken (Tough, Guarded), the pushes
  const front = mercs[0], boss = foes.some(f => f.boss), clockAt = boss ? F.clockBoss : F.clockAt;
  const foeDps0 = fury * foes.reduce((a, f) => a + f.hit / f.timer, 0) * (n ? (n + 1) / (2 * n) : 0);
  const avgTaken = mercs.length ? mercs.reduce((a, m) => a + m.damageTaken * (1 - m.dodge), 0) / mercs.length : 1;
  const frontTaken = front ? front.damageTaken * (1 - front.dodge) : 1, taken = 0.6 * frontTaken + 0.4 * avgTaken;
  const pushed = n ? Math.min(0.5, all.reduce((a, x) => a + (x.R.push ? (x.R.push / x.m.cooldown) * (x.R.all ? 1 : 1 / n) : 0), 0)) : 0; // a push removes push ÷ timer of one foe's attack
  // D-1001: Vampiric foes heal their share of the damage they deal (a regeneration fed by their hits)
  const vamp = mods.has('Vampiric') ? modValue(input, 'Vampiric') * foeDps0 * (1 - pushed) * taken : 0;
  const regen = (mods.has('Regenerating') && n ? regenRate * (foeHp / n) * hurt * (1 - wound) : 0) + vamp;
  let net = dpsAt(F.estimateGuessSeconds) - regen, seconds = net > 0 ? foeHp / net : Infinity;
  if (Number.isFinite(seconds)) { net = dpsAt(seconds) - regen; seconds = net > 0 ? foeHp / net : Infinity; }
  // E-0039 r7: the last foe standing (in a boss fight, the boss) regenerates alone; damage on one foe that can't outpace it stalls
  const lastRegen = mods.has('Regenerating') && n ? regenRate * Math.max(...foes.map(f => f.maxHp)) * (1 - wound) : 0;
  if (lastRegen > 0 && dpsAt(F.estimateGuessSeconds, undefined, 1) <= lastRegen) seconds = Infinity;
  const cal = F.estimateCal, size = cal[`squad ${Math.min(3, input.mercs.length)}`];
  const calS = (size?.[0] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[0] ?? 1), 1);
  const calD = (size?.[1] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[1] ?? 1), 1);
  seconds *= calS;
  // Spirit's heals and wards give some back; the clock grows the hits past its start; Thorns on every Melee or Ranged hit, Mirrored
  // on every Magic or Spirit one (D-1001, by star); Venomous poisons the front merc; Volatile bursts each slain foe on the front
  const tLen = Number.isFinite(seconds) ? seconds : F.hardStop;
  const clockMult = tLen > clockAt ? 1 + F.clockRate * (tLen - clockAt) ** 2 / (2 * tLen) : 1;
  const help = all.reduce((a, x) => a + (x.m.hit / x.m.cooldown) * ((x.R.heal ?? 0) + (x.R.regrow ?? 0) * Math.max(1, mercs.filter(m => m.cls !== 'Spirit').length - 0.5) + (x.R.ward ?? 0)), 0);
  const avgFoeHit = n ? foes.reduce((a, f) => a + f.hit, 0) / n : 0;
  const reflect = (mod: 'Thorns' | 'Mirrored', phys: boolean): number => !mods.has(mod) ? 0 : all.filter(x => (x.m.cls === 'Melee' || x.m.cls === 'Ranged') === phys && !x.has('Warded')).reduce((a, x) => a + (1 + (x.R.cleave ? 1 : 0)) / x.m.cooldown * x.m.damageTaken, 0) * modValue(input, mod) * avgFoeHit;
  const thornDps = reflect('Thorns', true) + reflect('Mirrored', false);
  const venom = mods.has('Venomous') && front ? modValue(input, 'Venomous') * front.maxHp : 0;
  const burst = mods.has('Volatile') && front ? modValue(input, 'Volatile') * foes.reduce((a, f) => a + f.maxHp, 0) * front.damageTaken / tLen : 0;
  const foeHit = foeDps0 * (1 - pushed) * taken * clockMult;
  const foeDps = Math.max(foeHit * 0.2, foeHit - help + thornDps + venom + burst) * calD;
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
export function startHp(s: GameState, m: Merc, item?: string, pack?: Record<string, string>): number {
  const hp0 = m.hp || maxHp(m), share = startHpShare(s);
  const hp = share >= 1 ? hp0 : Math.max(1, Math.min(hp0, Math.round(maxHp(m) * share)));
  // D-0983: the Padded jack's +25% from the start; D-1003: the Withering rite's +10% too
  return Math.round(hp * questMaxHp(m, item, pack) / maxHp(m));
}

/**
 * The analytic quest estimate (no sim; the auto-player's quick squad search only, E-0043 r8a): each fight node in turn with
 * HP carried, the expected loss taken front first; a merc that would reach 0 comes back at 1 HP (D-0305); each heals
 * D-0324's share after the fight. win = the product of the fights' win chances. It under-reads HP loss (E-0042), so
 * nothing shows it: the shown odds are estimateQuest's.
 */
export function quickQuest(s: GameState, q: Quest, squad: string[]): QuestEstimate {
  const ms = squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  if (!ms.length) return { win: 0, fights: [], downs: 0, hurt: 0, dies: 0, note: 'no squad' };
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
  return { win: w, fights, downs, hurt: Math.min(1, downs), dies: 0, note: `${Math.round(w * 100)}% to clear ${fights.length} fights${downs ? `, about ${downs} ${downs === 1 ? 'injury' : 'injuries'} on the way` : ''}` };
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
 * played out P.fight.oddsRuns times with HP carried, the downed back at 1 HP with an injury (the 4th kills: that merc leaves
 * the line), D-0324's heal after each won fight, a lost or stalled fight ending the run. Checks are left out (the board shows
 * the gate odds beside these). The rng is local, seeded from the quest and node, never s.rng; the same seeds for every squad,
 * so squads compare on the same luck. Memoized on everything it reads, so a UI may call it every render.
 */
function playOut(s: GameState, q: Quest, ms: Merc[], hp0: Record<string, number>, from: number, runs: number, items?: Record<string, string>, spent0?: Record<string, boolean>): QuestEstimate {
  const nodes = q.nodes.map((n, i) => (i >= from && n.kind === 'fight' ? i : -1)).filter(i => i >= 0);
  // D-0977: each merc's line entry with its item counted (D-1003: the blessings read the whole pack); `spent` its once-a-quest item used already
  const line0 = fightLine(s, ms, Object.fromEntries(ms.map(m => [m.id, 1])), items, spent0), base = Object.fromEntries(line0.map(f => [f.id, f]));
  const soft = softens(q, items), bless = blessingsOf(items);
  const key = JSON.stringify([q.id, q.level, q.size, q.difficulty, q.mods, q.stars, q.weak, q.resist, q.elite, soft, bless, q.nodes, q.bossName, q.foeMult, q.foeExtra, from, runs, ms.map(m => [base[m.id], hp0[m.id], m.injuries.length]),
    q.foeType, q.foeNames, P.fight, P.foes, P.items, P.roster.maxInjuries]);
  const hit = ODDS.get(key);
  if (hit) return hit;
  const F = P.fight, foes = nodes.map(i => makeFoes(q, i));
  const per = nodes.map(() => ({ reached: 0, won: 0, stalls: 0, seconds: 0, lost: 0, quick: null as FightEstimate | null }));
  const seed0 = [...`${q.id}:${from}`].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 17);
  let done = 0, wins = 0, downs = 0, hurt = 0, dies = 0;
  for (let k = 0; k < runs && ms.length && nodes.length; k++) {
    if (k === Math.min(F.oddsFirstRuns, Math.ceil(runs / 2)) && (wins === 0 || wins === k)) break; // every run so far won, or every one lost: settled
    const rng = seedRng((seed0 + Math.imul(k + 1, 0x9e3779b9)) >>> 0);
    const hp = { ...hp0 }, inj: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, m.injuries.length])), spent: Record<string, boolean> = { ...spent0 };
    let line = ms, cleared = true, d = 0, died = false;
    for (let j = 0; j < nodes.length && cleared; j++) {
      const pj = per[j]!;
      pj.reached++;
      // the living line (D-1003: a fallen carrier's blessing stays, fightLine reads the whole pack)
      const lineNow = line.length === ms.length ? line.map(m => base[m.id]!) : fightLine(s, line, hp, items, spent);
      const input = fightInput(q, lineNow.map(f => ({ ...f, hp: hp[f.id]!, ...(spent[f.id] ? { spent: true } : {}) })), foes[j]!, items, soft);
      pj.quick ??= estimateFight(input);
      const r = runFight(input, rng, { quiet: true });
      pj.seconds += r.seconds;
      for (const x of r.mercs) {
        pj.lost += hp[x.id]! - (x.downed ? 0 : x.hp);
        hp[x.id] = x.downed ? 1 : x.hp; // D-0305: back at 1 HP in the next fight
        if (x.spent) spent[x.id] = true;
        if (!x.downed) continue;
        d++;
        if (++inj[x.id]! > P.roster.maxInjuries) { line = line.filter(m => m.id !== x.id); died = true; } // D-0305: the 4th injury kills
      }
      if (!r.won) { cleared = false; if (r.outcome === 'stall') pj.stalls++; break; }
      pj.won++;
      for (const m of line) { const mx = questMaxHp(m, items?.[m.id], items); hp[m.id] = Math.min(mx, hp[m.id]! + Math.round(healShare(items?.[m.id]) * mx)); } // D-0324; D-0983: the Bandages, the Padded jack
    }
    done++; wins += cleared ? 1 : 0; downs += d; hurt += d ? 1 : 0; dies += died ? 1 : 0;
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
  const mean = downs / n, hurtP = hurt / n, diesP = dies / n;
  // E-0042: runs shown at 84–96% wiped with 4–5 injuries; the odds say what a run costs once someone may go down
  const cost = hurtP >= 0.05 ? `; someone goes down in ${pct(hurtP)} of runs (about ${Math.round(mean * 10) / 10} ${mean >= 0.95 && mean < 1.05 ? 'injury' : 'injuries'} a run)` : '';
  const death = diesP >= 0.01 ? `; a merc dies in ${pct(diesP)} of runs` : '';
  const sims: Sims = { won: wins, of: done };
  const out: QuestEstimate = { win: ms.length ? win : 0, fights, downs: Math.round(mean * 100) / 100, hurt: Math.round(hurtP * 100) / 100, dies: Math.round(diesP * 100) / 100,
    note: !ms.length ? 'no squad' : `${oddsText({ win, sims })} to clear ${fights.length} ${fights.length === 1 ? 'fight' : 'fights'}${cost}${death}`, sims };
  if (ODDS.size > 500) ODDS.clear();
  ODDS.set(key, out);
  return out;
}

/**
 * A quest's shown odds for `squad` (merc ids in order) at their HP now: the board, the squad picker and the auto-player
 * (playOut from the first node). `runs` defaults to P.fight.oddsRuns.
 */
export function estimateQuest(s: GameState, q: Quest, squad: string[], runs = P.fight.oddsRuns, items?: Record<string, string>): QuestEstimate {
  const ms = squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  return playOut(s, q, ms, Object.fromEntries(ms.map(m => [m.id, startHp(s, m, items?.[m.id], items)])), 0, runs, items);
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
  const ms = run.squad.filter(id => !run.deaths.includes(id)).map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  return playOut(s, q, ms, Object.fromEntries(ms.map(m => [m.id, run.hp[m.id] ?? 1])), run.at, P.fight.oddsRuns, run.items, run.spent);
}
