// engine/fight: the autobattle, foes, battle mods, Power. Design: docs/design/combat.md; numbers: balance.md "Foes by quest level".
//
// Contract: the fight is a pure function of its input and the rng it is handed (combat.md "Simulation": fixed time step,
// the save's seeded RNG, cheap enough for thousands of bench fights). It never reads or writes GameState: the quest module
// builds the input (fightMerc, makeFoes), calls runFight, and applies HP, injuries and skill use from the result.
// Files: abilities.ts (the 44 abilities as specs, D-0306's price table), sim.ts (runFight), this file (inputs, Power, estimates).

import { P, levelRow, levelValue } from '../params';
import type { RngState } from '../rng';
import { ABILITIES, SKILL_ABILITIES, type DamageType } from '../data';
import type { FightEstimate, FightInput, FightMerc, Foe, GameState, Merc, Quest, QuestEstimate } from '../types';
import { attr, hasTrait, maxHp, skillLevel } from '../roster';
import { SKILL_PASSIVE, specOf, worthOf } from './abilities';

export { runFight } from './sim';

const EPS = 1e-9;
export { SPECS, SKILL_PASSIVE, abilityWorth, specOf, worthOf } from './abilities';

/** A merc's combat numbers from attributes and traits (D-0298): STR +damage, DEX −cooldowns, Tall/Short, Sharp-eyed. */
function mercStats(m: Merc): { damageMult: number; cdMult: number; dodge: number; guard: number; crit: number } {
  const F = P.fight, T = F.traits, tall = hasTrait(m, 'Tall'), short = hasTrait(m, 'Short');
  let dodge = short ? T.shortDodge : 0, guard = 0; // combat.md Open details: merc base dodge 0%
  for (const b of m.battle) {
    const sp = SKILL_PASSIVE[b.skill], ap = specOf(b.ability).passive; // passives: on from the first second, fixed (D-0296)
    dodge += (sp?.dodge ?? 0) + (ap?.dodge ?? 0);
    guard += (sp?.guard ?? 0) + (ap?.guard ?? 0);
    for (const x of b.mods) { if (x.mod === 'Evasive') dodge += F.mods.evasive; if (x.mod === 'Guarded') guard += F.mods.guarded; } // D-0294
  }
  return {
    damageMult: 1 + F.attrDamage * (attr(m, 'STR') - 10) + (tall ? T.tallDamage : 0) + (short ? T.shortDamage : 0),
    cdMult: (1 - F.attrCooldown * (attr(m, 'DEX') - 10)) * (tall ? 1 + T.tallCooldown : 1),
    dodge, guard, crit: F.critChance + (hasTrait(m, 'Sharp-eyed') ? T.sharpCrit : 0),
  };
}

/**
 * The fight's view of a merc at `hp` (D-0293, D-0298, D-0304, D-0306): each locked ability with its effective level
 * (trained after the Morale cap + gear decimals), base damage from the level table × STR and traits (combat.md Open details
 * "Base damage"), its type after a conversion, its cooldown after DEX, Tall, Quick and Heavy, and its hit before mods.
 */
export function fightMerc(_s: GameState, m: Merc, hp: number): FightMerc {
  const st = mercStats(m), M = P.fight.mods;
  return {
    id: m.id, name: m.name, hp, maxHp: maxHp(m), damageMult: st.damageMult, dodge: st.dodge, damageTaken: Math.max(0, 1 - st.guard), crit: st.crit,
    abilities: m.battle.map(b => {
      const def = ABILITIES[b.ability], level = Math.max(1, skillLevel(m, b.skill));
      const baseDps = levelValue(level, 'mercDps') * st.damageMult; // D-0297: the ability's level scales damage directly
      const conv = b.mods.find(x => x.mod === 'to')?.type;
      const has = (n: string): boolean => b.mods.some(x => x.mod === n);
      const cd0 = def?.cooldown ?? 5;
      return {
        id: b.ability, name: b.name, skill: b.skill, level, baseDps,
        damageType: (conv ?? SKILL_ABILITIES[b.skill]?.damageType ?? 'Physical') as DamageType,
        cooldown: cd0 * st.cdMult * (has('Quick') ? 1 - M.quick : 1) * (has('Heavy') ? 1 + M.heavyCd : 1),
        hit: ((def?.pctPerSec ?? 100) / 100) * cd0 * baseDps, // D-0306: hit = %/s × cooldown, in units of base damage
        mods: b.mods,
      };
    }),
  };
}

/**
 * A merc's Power (combat.md Open details "Power", Claude's reading of D-0289): its summed ability worth (%/s on D-0306's
 * table) × base damage × speed, each mod at +10% (D-0294), × its max HP relative to a bare merc of its level. 0 with no
 * battle skill. One relative number: about 20 for a bare Lv 1 merc with two abilities.
 */
export function power(s: GameState, m: Merc): number {
  if (!m.battle.length) return 0;
  const fm = fightMerc(s, m, maxHp(m)), st = mercStats(m);
  const dps = fm.abilities.reduce((a, ab) => a + (worthOf(ab.id) / 100) * ab.baseDps / st.cdMult * (1 + P.fight.modPower * ab.mods.length), 0);
  return Math.round(dps * (fm.maxHp / levelRow(m.level).mercHp));
}

/**
 * The foes of one fight node (D-0295, D-0297, D-0310, D-0315; balance.md "Foes by quest level"): the fight's totals are the
 * table row's foeHp and foeDps × squad size × 1.1^(★ − 1), shared by its foes, a boss taking two shares; each foe hits its
 * share of damage/s × its timer (3 s, boss 4 s). Count from the node (Swarm 5, Single target 1, else 2–4); the boss stands
 * in for one foe, so counts hold, at a place in the line set by its quest (combat.md Open details). Draws no rng: first timers are the fight's (sim.ts).
 */
export function makeFoes(q: Quest, node: number, _rng?: RngState): Foe[] {
  const n = q.nodes[node], F = P.fight;
  const count = n?.kind === 'fight' ? n.foes : 2, boss = n?.kind === 'fight' && n.boss;
  // D-0310 even threat (Claude's reading, E-0039 r7): each battle mod scales the foes' HP and damage by P.fight.modThreat, so
  // no mod sets a quest's odds more than its level does (playtest 5: hard read 0–28% with Single target, 95–100% with Swarm)
  // E-0039 r7: and by difficulty, a part level's step between whole quest levels (P.quest.difficultyThreat)
  const threat = q.mods.reduce((a, m) => a * (P.fight.modThreat[m] ?? 1), P.quest.difficultyThreat[q.difficulty] ?? 1);
  const row = levelRow(q.level), g = q.size * Math.pow(P.quest.starFoeFactor, q.star - 1) * threat;
  const shares = count + (boss ? F.bossShares - 1 : 0);
  const names = q.foeNames.length ? q.foeNames : ['Foe'];
  const plain = Array.from({ length: count - (boss ? 1 : 0) }, (_, i) => names[i % names.length]!);
  // D-0295 ("boss doesnt necessarily sit at the back it depends on the boss"): the boss's place in the line comes from its
  // quest, a stable hash of the quest id (combat.md Open details), so the estimate and the fight see the same line
  const bossAt = boss ? [...q.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % count : -1;
  return Array.from({ length: count }, (_, i) => {
    const isBoss = i === bossAt, share = (isBoss ? F.bossShares : 1) / shares, j = bossAt >= 0 && i > bossAt ? i - 1 : i;
    const hp = Math.round(row.foeHp * g * share), timer = isBoss ? F.bossTimer : F.foeTimer;
    const base = plain[j] ?? '', same = plain.filter(x => x === base).length; // a name used twice is numbered: Ghoul 1, Ghoul 2
    const name = isBoss ? q.bossName || 'Boss' : same > 1 ? `${base} ${plain.slice(0, j + 1).filter(x => x === base).length}` : base;
    return { id: `f${node}-${i}`, name, hp, maxHp: hp, hit: Math.round(row.foeDps * g * share * timer * 10) / 10, timer, boss: isBoss };
  });
}

// ------------------------------------------------------------ estimates (no rng drawn)

/**
 * A quick estimate of one fight (the squad picker, the quest card, the auto-player). Each ability's expected damage a
 * second against these foes (area by the foes alive on average, Evasive's cut, types, crits, mods), less Regenerating's
 * heal; the foes' damage a second after dodge, Weak tokens, guards and Thorns. ratio = time to wipe ÷ time to kill
 * (the Power ratio); a fight past the stall limit counts as lost.
 */
export function estimateFight(input: FightInput): FightEstimate {
  const F = P.fight, M = F.mods, mods = new Set(input.mods);
  const mercs = input.mercs.filter(m => m.hp > 0), foes = input.foes.filter(f => f.hp > 0), n = foes.length;
  const foeHp = foes.reduce((a, f) => a + f.hp, 0), squadHp = mercs.reduce((a, m) => a + m.hp, 0);
  const avgAlive = (n + 1) / 2, bossShare = foeHp ? foes.filter(f => f.boss).reduce((a, f) => a + f.hp, 0) / foeHp : 0;
  const typeMult = (t: string): number => (t === input.weak ? F.typeWeak : t === input.resist ? (input.immune ? F.typeImmune : F.typeResist) : 1);
  const all = mercs.flatMap(m => m.abilities.map(a => ({ m, a, spec: specOf(a.id), has: (x: string) => a.mods.some(y => y.mod === x) })));
  // Evasive: one shield a foe per renewal, spent by the first non-sure hit on it; the front foe takes most hits, so the
  // share of hits cut ≈ 1 ÷ the squad's non-sure hits a window
  const unsure = all.filter(x => !x.spec.sure && !x.has('Accurate'));
  const hitsPerWindow = unsure.reduce((a, x) => a + (F.evasiveEvery / x.a.cooldown) * (x.spec.hits ?? 1), 0);
  const cutShare = mods.has('Evasive') && hitsPerWindow > 0 ? Math.min(1, 1 / hitsPerWindow) * F.evasiveCut : 0;
  const dpsAt = (seconds: number, who?: Set<FightMerc>, alive = avgAlive): number => all.reduce((sum, { m, a, spec, has }) => {
    if (who && !who.has(m)) return sum;
    const pct = ABILITIES[a.id]?.pctPerSec ?? 100;
    const reach = spec.shape === 'all' ? alive : spec.shape === 'two' ? Math.min(2, alive) : spec.shape === 'splash' ? 1 + ((spec.splash ?? 0) / pct) * (alive - 1) : 1;
    const early = Math.min(1, M.chargeSeconds / Math.max(1, seconds));
    let mult = 1 + (has('Potent') ? M.potent : 0) + (has('to') ? M.convert : 0) + (has('Heavy') ? M.heavyDmg : 0)
      + (has('Charging') ? M.charging * early : 0) + (has('Slow Start') ? M.slowStart * (1 - 2 * early) : 0)
      + (has('Focused') && n === 1 ? M.focused : 0) + (has('Slayer') ? M.slayer * bossShare : 0) + (has('Cleaving') ? M.cleaving * (avgAlive - 1) : 0);
    mult *= 1 + (m.crit + (has('Keen') ? M.keen : 0)) * (F.critMult - 1);
    const sure = !!spec.sure || has('Accurate');
    return sum + (a.hit / a.cooldown) * reach * mult * typeMult(a.damageType) * (sure ? 1 : 1 - cutShare);
  }, 0);
  // Regenerating: a hurt foe heals 3%/s of its max HP unless wounded; foes at full HP gain nothing. The foes hurt at once
  // are the front one plus those the area, back-line and random hits reach (E-0039 r4: one foe's worth read Regenerating +
  // Swarm 1.6× short of the sim's HP loss)
  const wound = Math.min(1, all.reduce((a, x) => a + ((x.spec.token?.kind === 'noHeal' || x.has('Wounding')) ? F.noHealSeconds / x.a.cooldown : 0), 0));
  const rawDps = all.reduce((a, x) => a + x.a.hit / x.a.cooldown, 0);
  const hurt = 1 + (rawDps > 0 ? all.reduce((a, x) => {
    const sh = x.spec.shape, extra = sh === 'all' || sh === 'splash' || sh === 'random' ? avgAlive - 1 : sh === 'two' || sh === 'back' ? Math.min(1, avgAlive - 1) : 0;
    return a + (x.a.hit / x.a.cooldown / rawDps) * extra;
  }, 0) : 0);
  const regen = mods.has('Regenerating') && n ? F.regenPerSec * (foeHp / n) * hurt * (1 - wound) : 0;
  let net = dpsAt(F.estimateGuessSeconds) - regen, seconds = net > 0 ? foeHp / net : Infinity;
  if (Number.isFinite(seconds)) { net = dpsAt(seconds) - regen; seconds = net > 0 ? foeHp / net : Infinity; }
  // E-0039 r7: the last foe standing (in a boss fight, the boss) regenerates alone at 3% of its max HP a second; damage on one
  // foe that can't outpace it stalls the fight (playtest 5: Immune Physical + Regenerating read 93% safe and stalled)
  const lastRegen = mods.has('Regenerating') && n ? F.regenPerSec * Math.max(...foes.map(f => f.maxHp)) * (1 - wound) : 0;
  if (lastRegen > 0 && dpsAt(F.estimateGuessSeconds, undefined, 1) <= lastRegen) seconds = Infinity;
  // E-0039 r4: the measured table (P.fight.estimateCal, sim ÷ estimate over real squads): the fight's length and the foes'
  // damage a second, by battle mod, the sim's start (abilities on a full cooldown), overkill and queue folded in
  const cal = P.fight.estimateCal, size = cal[`squad ${Math.min(3, input.mercs.length)}`];
  const calS = (size?.[0] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[0] ?? 1), 1);
  const calD = (size?.[1] ?? 1) * input.mods.reduce((a, m) => a * (cal[m]?.[1] ?? 1), 1);
  seconds *= calS;
  // the foes: damage a second (falls as foes die: about (n+1)/2n on average), cut by Weak tokens, dodge and guards; Thorns
  const foeDps0 = foes.reduce((a, f) => a + f.hit / f.timer, 0) * (n ? (n + 1) / (2 * n) : 0);
  const foeRate = foes.reduce((a, f) => a + 1 / f.timer, 0);
  const weakCut = Math.min(F.weakPlus, all.reduce((a, x) => {
    const k = x.spec.token?.kind, many = x.spec.token?.who === 'foes' || x.spec.shape === 'all' ? avgAlive : 1;
    return a + (k === 'weak' ? F.weak : k === 'weak+' ? F.weakPlus : 0) * many / x.a.cooldown;
  }, 0) / Math.max(EPS, foeRate));
  const front = mercs[0], avgDodge = front ? mercs.reduce((a, m) => a + m.dodge, 0) / mercs.length : 0, avgTaken = mercs.length ? mercs.reduce((a, m) => a + m.damageTaken, 0) / mercs.length : 1;
  const avgFoeHit = n ? foes.reduce((a, f) => a + f.hit, 0) / n : 0;
  const thornDps = mods.has('Thorns') ? all.filter(x => !x.has('Warded')).reduce((a, x) => a + (x.spec.hits ?? 1) / x.a.cooldown, 0) * F.thornsShare * avgFoeHit * avgTaken : 0;
  const foeDps = (foeDps0 * (1 - weakCut) * (1 - avgDodge) * avgTaken + thornDps) * calD;
  // The foes hit the front merc first (the sim's targeting), so the squad loses its damage one merc at a time: power sums
  // each merc's HP × the net damage of those still standing while it holds the front (E-0039 playtest r3: pooling the HP
  // read a two-merc fight that downs the front merc as 97% safe; a lone merc is unchanged).
  const t = Number.isFinite(seconds) ? seconds : F.stallSeconds, dpsAll = dpsAt(t);
  net /= calS; // the squad's net damage a second as the sim delivers it
  const frontFirst = mercs.reduce((a, m, i) => {
    const left = new Set(mercs.slice(i)), share = dpsAll > 0 ? dpsAt(t, left) / dpsAll : 0;
    return a + m.hp * Math.max(0, net * share - (share < 1 ? regen * (1 - share) : 0));
  }, 0);
  const pooled = (net > 0 ? net : 0) * squadHp;
  const power = F.estimateFrontFirst * frontFirst + (1 - F.estimateFrontFirst) * pooled, foePower = foeDps * foeHp;
  const ratio = !mercs.length ? 0 : !n ? Infinity : foePower > 0 ? power / foePower : Infinity;
  const stalled = !(seconds <= F.stallSeconds);
  const win = !mercs.length ? 0 : !n ? 1 : stalled ? 0 : 1 / (1 + Math.pow(Math.max(EPS, ratio / F.estimateMid), -F.estimateSteep));
  const hpLost = Math.min(squadHp, foeDps * (Number.isFinite(seconds) ? seconds : F.stallSeconds));
  const B = F.estimateBands, note = stalled ? 'stalls' : win >= B[0]! ? 'safe' : win >= B[1]! ? 'favoured' : win >= B[2]! ? 'close' : 'outmatched';
  return { power: Math.round(power), foePower: Math.round(foePower), ratio: Math.round(ratio * 100) / 100, win: Math.round(win * 100) / 100, seconds: Math.round(seconds * 10) / 10, hpLost: Math.round(hpLost), note };
}
/**
 * A quest's estimate for `squad` (merc ids in order): each fight node in turn with HP carried, the expected loss taken
 * front first; a merc that would reach 0 comes back at 1 HP (D-0305); each heals D-0324's share after the fight. win = the
 * product of the fights' win chances.
 */
export function estimateQuest(s: GameState, q: Quest, squad: string[]): QuestEstimate {
  const ms = squad.map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  if (!ms.length) return { win: 0, fights: [], downs: 0, note: 'no squad' };
  const hp: Record<string, number> = Object.fromEntries(ms.map(m => [m.id, m.hp || maxHp(m)]));
  const fights: FightEstimate[] = [];
  let win = 1, downs = 0;
  q.nodes.forEach((n, i) => {
    if (n.kind !== 'fight') return;
    const e = estimateFight({
      level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune,
      mercs: ms.map(m => fightMerc(s, m, hp[m.id]!)), foes: makeFoes(q, i),
    });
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
  return { win: w, fights, downs, note: `${Math.round(w * 100)}% to clear ${fights.length} fights${downs ? `, about ${downs} ${downs === 1 ? 'injury' : 'injuries'} on the way` : ''}` };
}

/** The run's next fight, for the run screen: its foes and an estimate with the squad's current HP (null if the next node is no fight). */
export function nextFight(s: GameState): { node: number; foes: Foe[]; estimate: FightEstimate } | null {
  const run = s.quest.run, q = run?.quest, n = q?.nodes[run!.at];
  if (!run || !q || run.result || n?.kind !== 'fight') return null;
  const ms = run.squad.filter(id => !run.deaths.includes(id)).map(id => s.roster.mercs.find(m => m.id === id)).filter((m): m is Merc => !!m);
  const foes = makeFoes(q, run.at);
  const estimate = estimateFight({ level: q.level, star: q.star, mods: q.mods, weak: q.weak, resist: q.resist, immune: q.immune, mercs: ms.map(m => fightMerc(s, m, run.hp[m.id] ?? 1)), foes });
  return { node: run.at, foes, estimate };
}
