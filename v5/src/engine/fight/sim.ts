// engine/fight/sim: the autobattle (combat.md "The fight, second by second", "Abilities", "Damage types", "Tokens and
// passives", "Ability mods", "Battle mods", "Foes", Open details). A pure function of its input and the rng it is handed:
// a fixed time step (P.fight.dt), so the same input and rng replay the same fight; cheap enough for a bench of thousands.

import { P } from '../params';
import { chance, float, int, type RngState } from '../rng';
import { ABILITIES } from '../data';
import type { FightAbility, FightEvent, FightInput, FightMerc, FightOutcome, FightResult, Foe } from '../types';
import { specOf, type AbilitySpec } from './abilities';

const EPS = 1e-6;

/** An ability's mods, read once per fight. */
interface ModFlags {
  bonus: number;           // static damage bonus: Potent, the conversion's +8%, Heavy's +65% (D-0294)
  keen: number; leech: number; cleave: number;
  focused: boolean; slayer: boolean; sure: boolean; warded: boolean; wounding: boolean; charging: boolean; slowStart: boolean;
}

// buff: 0 none, 1 Strength, 2 Strength+ (one a unit, the stronger stays); block: Block+ held (D-0333); haste: holds the low-HP haste passive, hasted: running it now
interface MercRt { m: FightMerc; hp: number; out: boolean; downed: boolean; buff: 0 | 1 | 2; block: boolean; haste: boolean; hasted: boolean; next: number; ready: number[]; specs: AbilitySpec[]; flags: ModFlags[]; fired: boolean[] }
interface FoeRt { f: Foe; hp: number; out: boolean; next: number; debuff: 0 | 1 | 2; noHealUntil: number; shield: boolean; healAcc: number }

function modFlags(a: FightAbility, spec: AbilitySpec): ModFlags {
  const M = P.fight.mods, has = (n: string): boolean => a.mods.some(x => x.mod === n);
  return {
    bonus: (has('Potent') ? M.potent : 0) + (has('to') ? M.convert : 0) + (has('Heavy') ? M.heavyDmg : 0),
    keen: has('Keen') ? M.keen : 0, leech: has('Leech') ? M.leech : 0, cleave: has('Cleaving') ? M.cleaving : 0,
    focused: has('Focused'), slayer: has('Slayer'), sure: !!spec.sure || has('Accurate'), warded: has('Warded'), wounding: has('Wounding'),
    charging: has('Charging'), slowStart: has('Slow Start'),
  };
}

const r1 = (x: number): number => Math.round(x * 10) / 10;
/** A shown amount: whole numbers, one decimal below 10 (early foes hit for under 1). */
const num = (x: number): string => (x < 10 ? String(r1(x)) : String(Math.round(x)));
const ts = (t: number): string => `${t.toFixed(1)}s`;

/**
 * Run one fight to its end: one side down (D-0315), the stall limit (a Retreat, combat.md Open details), or input.retreatAt
 * (a Retreat pressed mid-fight cuts it at that second, D-0326). No other input reaches it (checklist 1).
 */
export function runFight(input: FightInput, rng: RngState, opts: { quiet?: boolean } = {}): FightResult {
  // quiet (E-0043 r8a): no hit, heal or token events, for the odds' sims; the fight itself plays the same
  const F = P.fight, dt = F.dt, events: FightEvent[] = [], quiet = !!opts.quiet;
  const mods = new Set(input.mods);
  const mercs: MercRt[] = input.mercs.map(m => {
    const specs = m.abilities.map(a => specOf(a.id));
    return {
      m, hp: Math.min(m.hp, m.maxHp), out: m.hp <= 0, downed: false, buff: 0, block: false, haste: specs.some(x => !!x.passive?.haste), hasted: false, next: 0,
      ready: m.abilities.map(a => a.cooldown), // combat.md Open details: abilities start on a full cooldown
      specs, flags: m.abilities.map((a, i) => modFlags(a, specs[i]!)), fired: m.abilities.map(() => false),
    };
  });
  // combat.md Open details "Form" (Claude's reading, E-0043 r8b): the foes' form this fight, a factor on every foe hit drawn
  // log-uniform with spread P.fight.formSpread, so a fight near the squad's strength is a real gamble rather than 4% or 96%
  // (the round-8a odds sat at the two ends: medium and hard a coin per quest, never in between)
  const form = Math.exp(F.formSpread * Math.sqrt(3) * (2 * float(rng) - 1));
  // D-0315: each foe's first timer starts at a random offset, so its first hit lands within one timer, then on its timer
  const foes: FoeRt[] = input.foes.map(f => ({ f: form === 1 ? f : { ...f, hit: f.hit * form }, hp: f.hp, out: f.hp <= 0, next: f.timer * (1 - float(rng)), debuff: 0, noHealUntil: 0, shield: mods.has('Evasive'), healAcc: 0 }));
  const lone = foes.length === 1; // combat.md Open details: Focused counts only in fights that started with one foe
  const up = (x: { out: boolean }): boolean => !x.out; // one predicate for every filter (the sim's hot path)
  const livingFoes = (): FoeRt[] => foes.filter(up);
  const livingMercs = (): MercRt[] => mercs.filter(up);

  const typeMult = (type: string): number =>
    type === input.weak ? F.typeWeak : type === input.resist ? (input.immune ? F.typeImmune : F.typeResist) : 1; // D-0295, D-0315

  /** Damage to a foe: type, then Evasive's cut on the next hit (a sure hit ignores it and leaves it up). Returns the damage. */
  function hurtFoe(t: number, u: MercRt, a: FightAbility, fo: FoeRt, raw: number, sure: boolean, crit: boolean, note = ''): number {
    let dmg = raw * typeMult(a.damageType), cut = false;
    if (fo.shield && !sure && note !== 'cleave') { dmg *= 1 - F.evasiveCut; fo.shield = false; cut = true; } // D-0295: the next hit −75%
    fo.hp -= dmg;
    const tm = typeMult(a.damageType);
    const tags = quiet ? [] : [tm !== 1 ? `${a.damageType} ×${tm}` : a.damageType !== 'Physical' ? a.damageType : '', crit ? 'crit' : '', cut ? `evasive −${Math.round(F.evasiveCut * 100)}%` : '', note].filter(Boolean);
    quiet || events.push({
      t: 'hit', at: r1(t), from: u.m.id, to: fo.f.id, ability: a.name, skill: a.skill, type: a.damageType, amount: r1(dmg), hp: Math.max(0, Math.round(fo.hp)), crit: crit || undefined,
      text: `${ts(t)} ${u.m.name} · ${a.name} → ${fo.f.name} ${num(dmg)}${tags.length ? ` (${tags.join(', ')})` : ''} [${Math.max(0, Math.round(fo.hp))}/${fo.f.maxHp}]`,
    });
    if (fo.hp <= EPS) { fo.out = true; fo.hp = 0; quiet || events.push({ t: 'down', at: r1(t), unit: fo.f.id, side: 'foe', text: `${ts(t)} ${fo.f.name} falls.` }); }
    return dmg;
  }

  /**
   * D-0333: Desperate Attack's passive: below half max HP every cooldown of its merc runs twice as fast. Called after each
   * change to the merc's HP: crossing the line rescales the time left on each running cooldown, so the ready times stay exact.
   */
  function haste(t: number, u: MercRt): void {
    if (!u.haste || u.out) return;
    const on = u.hp < F.hasteBelow * u.m.maxHp - EPS;
    if (on === u.hasted) return;
    u.hasted = on;
    const f = on ? 1 / F.hasteRate : F.hasteRate;
    for (let i = 0; i < u.ready.length; i++) if (u.ready[i]! > t) u.ready[i] = t + (u.ready[i]! - t) * f;
    quiet || events.push({ t: 'token', at: r1(t), unit: u.m.id, token: 'haste', text: on ? `${ts(t)} ${u.m.name} is desperate: cooldowns twice as fast.` : `${ts(t)} ${u.m.name} steadies: cooldowns back to normal.` });
  }

  function hurtMerc(t: number, u: MercRt, from: string, dmg: number, extra: Partial<Extract<FightEvent, { t: 'hit' }>>, label: string): void {
    u.hp -= dmg;
    quiet || events.push({ t: 'hit', at: r1(t), from, to: u.m.id, amount: r1(dmg), hp: Math.max(0, Math.round(u.hp)), ...extra, text: `${ts(t)} ${label} ${num(dmg)} [${Math.max(0, Math.round(u.hp))}/${u.m.maxHp}]` });
    if (u.hp <= EPS) { // D-0305: 0 HP is out of the fight (the quest adds the injury)
      u.hp = 0; u.out = true; u.downed = true;
      quiet || events.push({ t: 'down', at: r1(t), unit: u.m.id, side: 'merc', text: `${ts(t)} ${u.m.name} is down.` });
    }
    haste(t, u);
  }

  /** Thorns (D-0295, D-0315): each landed hit hurts its attacker, a flat share of the struck foe's hit; Warded takes none. */
  function thorns(t: number, u: MercRt, fl: ModFlags, fo: FoeRt): void {
    if (!mods.has('Thorns') || fl.warded || u.out) return;
    hurtMerc(t, u, fo.f.id, F.thornsShare * fo.f.hit * u.m.damageTaken, { thorns: true }, `${fo.f.name}'s thorns → ${u.m.name}`);
  }

  function giveToken(t: number, kind: 'weak' | 'weak+' | 'noHeal', fo: FoeRt): void {
    if (fo.out) return;
    if (kind === 'noHeal') { fo.noHealUntil = Math.max(fo.noHealUntil, t + F.noHealSeconds); quiet || events.push({ t: 'token', at: r1(t), unit: fo.f.id, token: 'noHeal', text: `${ts(t)} ${fo.f.name} can't heal for ${F.noHealSeconds}s.` }); return; }
    const lvl = kind === 'weak+' ? 2 : 1;
    if (lvl < fo.debuff) return; // combat.md Open details: one debuff a unit, the stronger stays
    fo.debuff = lvl as 1 | 2;
    quiet || events.push({ t: 'token', at: r1(t), unit: fo.f.id, token: kind, text: `${ts(t)} ${fo.f.name} is ${kind === 'weak+' ? 'Weak+' : 'Weak'}.` });
  }
  /** Strength (lvl 1) or Strength+ (lvl 2, D-0333): one a unit at a time, the stronger stays (as debuffs do). */
  function giveStrength(t: number, u: MercRt, lvl: 1 | 2 = 1): void {
    if (u.out || lvl < u.buff) return;
    u.buff = lvl;
    quiet || events.push({ t: 'token', at: r1(t), unit: u.m.id, token: lvl === 2 ? 'strength+' : 'strength', text: `${ts(t)} ${u.m.name} gains Strength${lvl === 2 ? '+' : ''}.` });
  }
  /** D-0333: Block+ on a merc: the next foe hit it takes deals 30% less. One at a time. */
  function giveBlock(t: number, u: MercRt): void {
    if (u.out) return;
    u.block = true;
    quiet || events.push({ t: 'token', at: r1(t), unit: u.m.id, token: 'block+', text: `${ts(t)} ${u.m.name} gains Block+.` });
  }

  // one use's hit foes and damage dealt (fire's scratch: no closure a use, the sim's hot path)
  const hitFoes: FoeRt[] = [];
  let dealt = 0;
  function strike(t: number, u: MercRt, a: FightAbility, fl: ModFlags, mult: number, fo: FoeRt, raw: number, crit: boolean): void {
    const boss = fl.slayer && fo.f.boss ? F.mods.slayer : 0;
    dealt += hurtFoe(t, u, a, fo, raw * (mult + boss), fl.sure, crit);
    hitFoes.push(fo);
  }

  /** One use of an ability (D-0293, D-0296, D-0306): one hit on its target(s), Random Hits several hits at random foes. */
  function fire(t: number, u: MercRt, i: number): void {
    const a = u.m.abilities[i]!, spec = u.specs[i]!, fl = u.flags[i]!, M = F.mods;
    const pct = ABILITIES[a.id]?.pctPerSec ?? 100;
    u.fired[i] = true;
    let mult = 1 + fl.bonus;
    if (fl.charging && t < M.chargeSeconds) mult += M.charging;
    if (fl.slowStart) mult += t < M.chargeSeconds ? -M.slowStart : M.slowStart;
    if (fl.focused && lone) mult += M.focused;
    // D-0296: Strength works on the holder's next hit, then is spent (Random Hits: the first hit); Strength+ the same at 30% (D-0333)
    const str = u.buff === 2 ? F.strengthPlus : u.buff === 1 ? F.strength : 0;
    u.buff = 0;
    const critP = u.m.crit + fl.keen;
    hitFoes.length = 0; dealt = 0;
    if (spec.shape === 'random') {
      const n = spec.hits ?? 1;
      for (let h = 0; h < n && !u.out; h++) {
        const live = livingFoes();
        if (!live.length) break;
        const fo = live[int(rng, 0, live.length - 1)]!, crit = chance(rng, critP), raw = (a.hit / n) * (h === 0 ? 1 + str : 1) * (crit ? F.critMult : 1);
        strike(t, u, a, fl, mult, fo, raw, crit);
        if (fl.cleave) for (const o of livingFoes()) if (o !== fo) dealt += hurtFoe(t, u, a, o, raw * mult * fl.cleave, fl.sure, false, 'cleave'); // D-0294: 10% of the hit
        thorns(t, u, fl, fo);
      }
    } else {
      const live = livingFoes();
      if (!live.length) return;
      const crit = chance(rng, critP), base = a.hit * (1 + str) * (crit ? F.critMult : 1);
      const main = spec.shape === 'back' ? live[live.length - 1]! : live[0]!;
      // the targets: every foe (all), the front two, the front plus a splash share on the rest, else the one in reach
      const many = spec.shape === 'all' || spec.shape === 'splash' ? live.length : spec.shape === 'two' ? Math.min(2, live.length) : 0;
      if (many) for (let k = 0; k < many; k++) strike(t, u, a, fl, mult, live[k]!, base * (spec.shape === 'splash' && k > 0 ? (spec.splash ?? 0) / pct : 1), crit);
      else strike(t, u, a, fl, mult, main, base, crit);
      if (fl.cleave) for (const o of livingFoes()) if (hitFoes.indexOf(o) < 0) dealt += hurtFoe(t, u, a, o, base * mult * fl.cleave, fl.sure, false, 'cleave'); // D-0294: 10% of the hit to every other foe
      thorns(t, u, fl, main); // one hit per use: one thorn
    }
    // tokens and no-heal, after the hit (D-0296)
    if (spec.token) {
      const { kind, who } = spec.token;
      if (kind === 'strength') {
        const mates = livingMercs(), others = mates.filter(x => x !== u);
        if (who === 'allies') for (const x of mates) giveStrength(t, x);
        else if (who === 'selfOrAlly') { if (mates.length) giveStrength(t, mates[int(rng, 0, mates.length - 1)]!); }
        else giveStrength(t, others.length ? others[int(rng, 0, others.length - 1)]! : u); // an ally: a random squad mate, self if alone
      } else for (const fo of who === 'foes' ? livingFoes() : hitFoes) giveToken(t, kind, fo);
    }
    for (const k of spec.self ?? []) if (k === 'strength+') giveStrength(t, u, 2); else giveBlock(t, u); // D-0333: on the merc itself
    if (fl.wounding) for (const fo of hitFoes) giveToken(t, 'noHeal', fo);
    if (fl.leech && dealt > 0 && !u.out) { // D-0294: heals 10% of the damage dealt
      const heal = Math.min(u.m.maxHp - u.hp, dealt * fl.leech);
      if (heal > 0) { u.hp += heal; quiet || events.push({ t: 'heal', at: r1(t), unit: u.m.id, amount: Math.round(heal), hp: Math.round(u.hp), text: `${ts(t)} ${u.m.name} leeches ${Math.round(heal)}.` }); haste(t, u); }
    }
  }

  /** D-0315: a foe's one timed attack on the front merc, untyped; dodge rolled; Weak cuts it; defensive passives cut it. */
  function attack(t: number, fo: FoeRt): void {
    let u: MercRt | undefined;
    for (const x of mercs) if (!x.out) { u = x; break; }
    if (!u) return;
    let dmg = fo.f.hit;
    if (fo.debuff) { dmg *= 1 - (fo.debuff === 2 ? F.weakPlus : F.weak); fo.debuff = 0; }
    if (chance(rng, u.m.dodge)) {
      quiet || events.push({ t: 'hit', at: r1(t), from: fo.f.id, to: u.m.id, amount: 0, hp: Math.round(u.hp), dodged: true, text: `${ts(t)} ${fo.f.name} → ${u.m.name}: dodged.` });
      return;
    }
    const block = u.block; // D-0333: Block+ cuts the next hit the merc takes (a dodged hit leaves it up), then is spent
    if (block) { dmg *= 1 - F.blockPlus; u.block = false; }
    hurtMerc(t, u, fo.f.id, dmg * u.m.damageTaken, {}, quiet ? '' : `${fo.f.name} → ${u.m.name}${block ? ` (block+ −${Math.round(F.blockPlus * 100)}%)` : ''}`);
  }

  for (const u of mercs) haste(0, u); // a merc that starts the fight below half HP starts it hasted (D-0333)
  let outcome: FightOutcome | null = null, t = 0;
  const ticks = Math.ceil(F.stallSeconds / dt), perSec = Math.round(1 / dt), renew = Math.round(F.evasiveEvery / dt);
  if (!livingFoes().length) outcome = 'win';
  else if (!livingMercs().length) outcome = 'wipe';
  // E-0043 r8a (speed only): with no foe regenerating, a tick where no merc can fire and no foe attacks changes nothing, so
  // the loop jumps to a tick or two before the next one that can (Evasive's renewal and a Retreat second included)
  const skip = !mods.has('Regenerating');
  const quietUntil = (k: number): number => {
    let x = Infinity;
    for (const u of mercs) if (!u.out) { let r = Infinity; for (const v of u.ready) if (v < r) r = v; x = Math.min(x, Math.max(u.next, r)); }
    for (const fo of foes) if (!fo.out) x = Math.min(x, fo.next);
    let next = Math.max(k + 1, Math.floor((x - EPS) / dt) - 1);
    if (mods.has('Evasive')) next = Math.min(next, (Math.floor(k / renew) + 1) * renew);
    if (input.retreatAt !== undefined) next = Math.min(next, Math.max(k + 1, Math.floor(input.retreatAt / dt) - 1));
    return Math.min(next, ticks + 1);
  };
  for (let k = 1; k <= ticks && !outcome; k++) {
    t = k * dt;
    if (input.retreatAt !== undefined && t >= input.retreatAt - EPS) { outcome = 'retreat'; break; }
    if (mods.has('Evasive') && k % renew === 0) for (const fo of foes) if (!fo.out) fo.shield = true; // renewed every 4 s
    if (mods.has('Regenerating')) for (const fo of foes) { // foes heal over time, none under no-heal (D-0294, D-0315)
      if (fo.out || fo.noHealUntil > t + EPS) continue;
      const heal = Math.min(fo.f.maxHp - fo.hp, F.regenPerSec * fo.f.maxHp * dt);
      fo.hp += heal; fo.healAcc += heal;
      if (k % perSec === 0 && fo.healAcc >= 0.5) {
        quiet || events.push({ t: 'heal', at: r1(t), unit: fo.f.id, amount: Math.round(fo.healAcc), hp: Math.round(fo.hp), text: `${ts(t)} ${fo.f.name} regenerates ${Math.round(fo.healAcc)}.` });
        fo.healAcc = 0;
      }
    }
    // mercs in squad order: each fires its readiest ability when its queue allows (D-0293; combat.md Open details "Global queue")
    for (const u of mercs) {
      if (u.out || t < u.next - EPS) continue;
      let pick = -1;
      for (let i = 0; i < u.ready.length; i++) if (u.ready[i]! <= t + EPS && (pick < 0 || u.ready[i]! < u.ready[pick]! - EPS)) pick = i;
      if (pick < 0) continue;
      fire(t, u, pick);
      u.ready[pick] = t + u.m.abilities[pick]!.cooldown / (u.hasted ? F.hasteRate : 1); // the cooldown restarts when it fires (twice as fast while hasted, D-0333)
      u.next = t + F.queueGap;
      if (!livingFoes().length) { outcome = 'win'; break; }
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    if (outcome) break;
    for (const fo of foes) {
      if (fo.out || t < fo.next - EPS) continue;
      attack(t, fo);
      fo.next += fo.f.timer; // no queue for foes (D-0315)
      if (!livingMercs().length) { outcome = 'wipe'; break; }
    }
    if (!outcome && skip) k = quietUntil(k) - 1;
  }
  if (!outcome) { outcome = 'stall'; t = ticks * dt; } // combat.md Open details: still running at the limit, it ends as a Retreat
  const endText = outcome === 'win' ? 'The squad wins' : outcome === 'wipe' ? 'The squad is down' : outcome === 'stall' ? 'The fight stalls; the squad pulls back' : 'The squad retreats';
  events.push({ t: 'fightEnd', at: r1(t), outcome, text: `${ts(t)} ${endText}.` });
  return {
    outcome, won: outcome === 'win', seconds: r1(t), events,
    mercs: mercs.map(u => ({ id: u.m.id, hp: u.downed ? 0 : Math.max(u.out ? 0 : 1, Math.round(u.hp)), downed: u.downed })),
    skillUse: Object.fromEntries(mercs.map(u => [u.m.id, [...new Set(u.m.abilities.filter((a, i) => u.fired[i] && !a.weak).map(a => a.skill))]])), // battle skills only; the run adds the weak bases (D-0331, quest/run.ts)
  };
}
