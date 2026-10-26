// The player's options on a merc's turn, with the previews the UIs show (ARCHITECTURE.md: the engine computes every number).

import { P } from '../params';
import type { Ability, Choice, ChoicePreview, Command, DamageType, Effect, LandPreview, Unit } from '../types';
import { BAD_STATES, BAD_TOKENS, active, ceil, hasTok, order, tokPot, type Ctx } from './core';
import { H } from './hooks';
import { coinsFor, finish, guardMult, headsChance, healReceived, offense } from './damage';
import { damageEstimate, findHeal, findShield, healEstimate, hitOutcomes, hitPower, numberCoins, numberOutcomes, peekBuffs, shieldEstimate } from './estimate';
import { foeHit, needsFlip } from './resolve';
import { coinBreakdown } from '../coins';
import { badKinds, defense, landPct, pinned } from './statuses';
import { atRank, attackReady, guardOf, setKey, supportOnly, targetSets, usable, type TargetSet } from './targeting';

const ELEMENTS: DamageType[] = ['Fire', 'Frost', 'Lightning', 'Chaos'];

export interface AbilityOption { ab: Ability; ts: TargetSet; ally: TargetSet | null; element?: DamageType; solo?: boolean; dir?: 1 | -1 }

/** the directions a "step either" card can move its mover (the user, or the target ally): each is its own choice (playtest step 1) */
function stepDirs(c: Ctx, u: Unit, ab: Ability, o: AbilityOption): (1 | -1)[] {
  const effs = [...ab.effects, ...(ab.rider?.effects ?? [])];
  const self = effs.some(e => e.k === 'step' && e.dir === 'either'), ally = effs.find(e => e.k === 'allyStep' && e.dir === 'either');
  const mover = self ? u : ally ? c.f.units[(o.ally ?? o.ts).main ?? (o.ally ?? o.ts).ids[0]!] : undefined;
  if (!mover || (ally && mover === u)) return [];
  const ids = order(c.f, mover.side), i = ids.indexOf(mover.id), out: (1 | -1)[] = [];
  if (i > 0 && !pinned(c.f.units[ids[i - 1]!]!)) out.push(1);
  if (i >= 0 && i < ids.length - 1 && !pinned(c.f.units[ids[i + 1]!]!)) out.push(-1);
  return out;
}
function withDirs(c: Ctx, u: Unit, opts: AbilityOption[]): AbilityOption[] {
  return opts.flatMap(o => { const ds = stepDirs(c, u, atRank(c, u, o.ab), o); return ds.length ? ds.map(dir => ({ ...o, dir })) : [o]; });
}

/** every (ability, target[, rider ally]) a merc can use now */
export function abilityOptions(c: Ctx, u: Unit): AbilityOption[] {
  const out: AbilityOption[] = [];
  for (const id of u.equipped) {
    const ab0 = u.abilities.find(a => a.id === id);
    if (!ab0 || !usable(c, u, ab0)) continue;
    const ab = atRank(c, u, ab0);
    const sets = targetSets(c, u, ab).filter(ts => ab.hit || !ts.ids.every(id => c.f.units[id]!.corpse)); // a corpse is only worth a hit
    if (ab.rider) {
      const allSets = targetSets(c, u, { target: ab.rider.target });
      const cleanseOnly = ab.rider.effects.every(e => e.k === 'cleanse'), dirty = allSets.filter(a => a.ids.some(id => badKinds(c.f.units[id]!).length));
      // a cleanse that costs the ally HP (Cauterize Wounds): alone it only hurts a clean ally, so it is offered on dirty allies only
      const pricedCleanse = !cleanseOnly && ab.rider.effects.some(e => e.k === 'cleanse') && ab.rider.effects.every(e => e.k === 'cleanse' || e.k === 'hurt');
      const allySets = cleanseOnly && !dirty.length ? allSets.slice(0, 1) : cleanseOnly ? dirty : allSets; // working: no cleanse picks on clean allies
      const atk = attackReady(c, u, ab) ? sets : [];
      if (atk.length) { for (const ts of atk) for (const a of allySets) out.push({ ab: ab0, ts, ally: a }); }
      else { const solo = supportOnly(ab0); for (const a of pricedCleanse ? dirty : allySets) out.push({ ab: solo, ts: a, ally: null, solo: true }); } // the support still works
    } else if (ab.hit?.type === 'anyElement') {
      for (const ts of sets) for (const element of ELEMENTS) out.push({ ab: ab0, ts, ally: null, element }); // the player picks the element each use
    } else for (const ts of sets) out.push({ ab: ab0, ts, ally: null });
  }
  return withDirs(c, u, out);
}

export const abilityCmd = (u: Unit, o: AbilityOption): Command => {
  const cmd: Command = { t: 'ability', unit: u.id, ability: o.ab.id, target: setKey(o.ts) };
  if (o.ally && o.ab.rider?.target.side !== 'self') cmd.ally = setKey(o.ally);
  if (o.element) cmd.element = o.element;
  if (o.dir) cmd.dir = o.dir;
  return cmd;
};

export function mercChoices(c: Ctx, u: Unit): Choice[] {
  const out: Choice[] = [];
  let n = 0;
  for (const o of abilityOptions(c, u)) {
    const ab = atRank(c, u, o.ab);
    const names = ab.target.pick === 'random' ? 'a random foe' : o.ts.ids.map(id => (id === u.id ? 'self' : c.f.units[id]!.name + (c.f.units[id]!.corpse ? ' (corpse)' : ''))).join(', ');
    const allyNames = o.ally && o.ab.rider?.target.side !== 'self' ? ' + ' + o.ally.ids.map(id => (id === u.id ? 'self' : c.f.units[id]!.name)).join(', ') : '';
    const el = (o.element ? ` (${o.element})` : '') + (o.dir ? (o.dir > 0 ? ' (step fwd)' : ' (step back)') : '');
    // D-0281: a random card previews every foe it may roll, and says so
    const pool = ab.target.pick === 'random' ? targetSets(c, u, { ...ab, target: { ...ab.target, pick: undefined } }).filter(ts => ts.ids.every(id => !c.f.units[id]!.corpse)).map(ts => ts.main ?? ts.ids[0]!) : [];
    const pts = pool.length ? { main: pool[0]!, ids: pool, shares: pool.map(() => 1) } : o.ts;
    const pv = preview(c, u, o.element && ab.hit ? { ...ab, hit: { ...ab.hit, type: o.element } } : ab, pts, o.ally);
    if (pool.length) pv.note = (pv.note ? pv.note + ' · ' : '') + 'hits one of these foes at random';
    if (o.solo) pv.note = (pv.note ? pv.note + ' · ' : '') + 'support only: its attack has no foe from here';
    const hurt = (o.ab.rider?.effects ?? (o.solo ? o.ab.effects : [])).find(e => e.k === 'hurt'); // say the price to the ally
    if (hurt && hurt.k === 'hurt') pv.note = (pv.note ? pv.note + ' · ' : '') + `hurts the ally (${hurt.power != null ? `🪙${numberCoins(u, ab, hurt.power)} ` : ''}${hurt.type})`;
    out.push({ id: `a${++n}`, label: `${ab.name}${el} → ${ab.target.side === 'self' ? 'self' : names}${allyNames}`, group: ab.name, cmd: abilityCmd(u, o), preview: pv });
  }
  const ids = order(c.f, 'merc'), i = ids.indexOf(u.id);
  for (const j of [i - 1, i + 1]) {
    const w = ids[j] ? c.f.units[ids[j]!]! : undefined;
    if (w && active(c.f, w) && !pinned(w)) out.push({ id: `swap${j + 1}`, label: `Swap with ${w.name} (rank ${j + 1})`, group: 'move', cmd: { t: 'swap', unit: u.id, with: w.id } }); // D-0205
  }
  out.push({ id: 'pass', label: 'Pass', cmd: { t: 'pass', unit: u.id } });
  out.push({ id: 'retreat', label: 'Retreat (end the fight)', cmd: { t: 'retreat' } });
  return out;
}

/** the share of a no-hit card's first number with coins (D-0255), for the preview's coin count */
function firstShare(effs: Effect[]): number | undefined {
  for (const e of effs) {
    const q = e.k === 'stack' && e.flat == null ? e.share ?? (e.stack === 'shocked' ? P.shockedShare : e.stack === 'regen' ? P.regenShare : P.dotShare)
      : e.k === 'hurt' ? e.power : e.k === 'cashIn' ? e.heal ?? e.shield
      : e.k === 'state' && e.state === 'frostguard' ? e.potency ?? P.dotShare : e.k === 'state' ? e.guardShield
      : e.k === 'if' ? firstShare([...e.then, ...(e.else ?? [])]) : e.k === 'onKill' ? firstShare(e.then) : undefined;
    if (q != null) return q;
  }
  return undefined;
}

const viaGuardHit = (c: Ctx, u: Unit, ab: Ability, t: Unit): Unit => ((ab.target.area ?? 'one') === 'one' && t.side !== u.side ? guardOf(c, t, u) : t);

function preview(c: Ctx, u: Unit, ab: Ability, ts: TargetSet, ally: TargetSet | null): ChoicePreview {
  const p: ChoicePreview = { targets: [...new Set([...ts.ids, ...(ally?.ids ?? [])])] };
  const b = peekBuffs(u, ab);
  const main = c.f.units[ts.main ?? ts.ids[0]!]!;
  const coins = coinsFor(u, ab);
  const effs0 = ab.effects.concat(ab.rider?.effects ?? []), he0 = findHeal(effs0), se0 = findShield(effs0);
  // D-0255: the coins the card's main number flips (the hit, else its heal, shield, or first other number), a share of the merc's coins
  const mainQ = ab.hit ? hitPower(u, ab.hit) : he0?.power ?? se0?.power ?? firstShare(effs0);
  if (u.side !== 'merc' || ab.hit || needsFlip(effs0)) { // resolve.ts: a merc's card flips only for a hit or a number with coins; one that flips nothing shows no coins
    p.coins = u.side === 'merc' && mainQ != null ? numberCoins(u, ab, mainQ) : coins;
    const cb = coinBreakdown(u, ab); // D-0218: the attribute and skill behind the coins
    if (cb) p.coinsText = `${cb.kitCap != null && cb.raw > cb.kitCap ? `${cb.parts}, kit cap ${cb.kitCap}` : cb.parts}${mainQ != null && p.coins !== coins ? ` = ${coins}, × ${Math.round(mainQ * 100)}% = ${p.coins}` : ''}`;
    p.headsPct = headsChance(c, u, b.bless, ab, main);
  }
  if (ab.hit) {
    const hit = ab.hit;
    const type: DamageType = hit.type === 'bloodline' ? (u.bloodline ?? 'Fire') : hit.type === 'anyElement'
      ? ELEMENTS.reduce((a, x) => (defense(main, x) < defense(main, a) ? x : a)) : hit.type;
    const sp = hit.mods?.find(m => m.k === 'whileStealth');
    const power = sp && sp.k === 'whileStealth' && u.states.some(s => s.kind === 'stealth') ? sp.power : hit.power;
    p.dmgBy = {};
    p.estBy = {};
    const single = (ab.target.area ?? 'one') === 'one';
    const outs = hitOutcomes(c, u, ab, b, main), piercing = !!H(u).piercing, dodgers: string[] = [];
    ts.ids.forEach((id, i) => {
      const t0 = c.f.units[id]!, t = single && t0.side !== u.side ? guardOf(c, t0, u) : t0; // a guard takes single-target hits
      if (t !== t0) p.note = `${t.name} guards ${t0.name}`;
      const share = ts.shares[i] ?? 1;
      const { pre: _pre, ...est } = damageEstimate(c, u, { ...ab, hit: { ...hit, power } }, t, outs, b, { share, type }); void _pre;
      p.estBy![t.id] = est;
      if (!t.corpse && t.side !== u.side && !piercing && hasTok(t, 'dodge')) dodgers.push(`${t.name} may dodge (${Math.round(tokPot(t, 'dodge') * 100)}%)`);
      const at = (h: number): number => {
        const base = (u.side === 'merc' ? h * P.hit : foeHit(u, hit)) * share * (1 + b.emp); // D-0255: each heads 1 damage
        const pre = offense(c, u, ab, hit, t, base, b, false);
        return finish(u, t, type, pre, { shown: false, gmult: guardMult(t, !!H(u).piercing), shock: t.stacks.some(s => s.kind === 'shocked') }).dmg;
      };
      p.dmgBy![t.id] = [at(0), at(numberCoins(u, ab, power))];
    });
    p.dmg = p.dmgBy[main.id] ?? Object.values(p.dmgBy)[0];
    p.est = p.estBy[main.id] ?? p.estBy[viaGuardHit(c, u, ab, main).id] ?? Object.values(p.estBy)[0];
    if (dodgers.length) p.note = [p.note, ...dodgers].filter(Boolean).join(' · ');
  }
  const recvOf = (to: string | undefined, inRider: boolean): Unit => (to === 'self' ? u : inRider && ally ? c.f.units[ally.ids[0]!]! : ab.target.side === 'self' ? u : main);
  const he = he0, se = se0;
  if (he) { const inR = !!ab.rider?.effects.includes(he); p.healEst = healEstimate(u, ab, he, recvOf(he.to, inR), numberOutcomes(c, u, ab, b, he.power, main), b, true, inR ? { target: ab.rider!.target } : ab); }
  if (se) { const inR = !!ab.rider?.effects.includes(se); p.shieldEst = shieldEstimate(u, ab, se, recvOf(se.to, inR), numberOutcomes(c, u, ab, b, se.power, main), b, inR ? { target: ab.rider!.target } : ab); }
  const heal = ab.effects.concat(ab.rider?.effects ?? []).find((e): e is Extract<Effect, { k: 'heal' }> => e.k === 'heal');
  if (heal && (heal.power != null || heal.flat != null || heal.maxHpShare != null)) {
    const recv = heal.to === 'self' ? u : ally ? c.f.units[ally.ids[0]!]! : ab.target.side === 'self' ? u : main;
    const area = ab.target.area === 'all' || ab.target.area === 'pair' || heal.to === 'allies' || heal.to === 'otherAllies';
    const capV = P.healCap * recv.maxHp * (area ? P.areaHealCapMult : 1);
    // the same steps as resolve.ts 'heal': amount → triage / desperate → healing given → cap → Grievous and healing received
    const at = (h: number): number => {
      let a = ((heal.power != null ? (u.side === 'merc' ? h * P.hit : heal.power * P.foeHealUnit * u.maxHp) : 0) + (heal.flat ?? 0)) * (1 + b.emp) + (heal.maxHpShare ?? 0) * recv.maxHp; // D-0255: h = its own heads
      if (heal.triage) a *= 1 + heal.triage * (1 - recv.hp / recv.maxHp);
      if (heal.desperate) a *= 1 + heal.desperate * (1 - u.hp / u.maxHp);
      a *= Math.max(0, 1 + (H(u).incHealGiven ?? 0));
      return a > 0 ? Math.min(healReceived(recv, Math.min(a, capV)), recv.maxHp - recv.hp) : 0; // what it can actually restore
    };
    p.heal = [at(0), at(heal.power != null ? numberCoins(u, ab, heal.power) : 0)];
  }
  const sh = ab.effects.concat(ab.rider?.effects ?? []).find((e): e is Extract<Effect, { k: 'shield' }> => e.k === 'shield');
  if (sh && (sh.power != null || sh.flat != null || sh.maxHpShare != null)) { // resolve.ts 'shield': amount → shields given → cap → received
    const recv = sh.to === 'self' ? u : ally ? c.f.units[ally.ids[0]!]! : ab.target.side === 'self' ? u : main;
    const area = ab.target.area === 'all' || ab.target.area === 'pair' || sh.to === 'allies' || sh.to === 'otherAllies';
    const capV = u.side === 'merc' ? P.healCap * recv.maxHp * (area ? P.areaHealCapMult : 1) : Infinity;
    const at = (h: number): number => {
      let a = (sh.power != null ? (u.side === 'merc' ? h * P.hit : sh.power * P.foeHealUnit * u.maxHp) : 0) + (sh.flat ?? 0); // D-0255: h = its own heads
      a = a * (1 + b.emp) + (sh.maxHpShare ?? 0) * recv.maxHp;
      a = Math.min(a * Math.max(0, 1 + (H(u).incShieldGiven ?? 0)), capV);
      return a > 0 ? ceil(a * Math.max(0, 1 + (H(recv).incShieldReceived ?? 0))) : 0;
    };
    p.shield = [at(0), at(sh.power != null ? numberCoins(u, ab, sh.power) : 0)];
  }
  const land: LandPreview[] = [];
  const plusLand = ab.coin?.land ?? 0;
  // a guard takes a single-target hit and what it carries (resolve.ts strike → targetsFor), so the roll is against the guard
  const viaGuard = (t: Unit): Unit => (ab.hit && (ab.target.area ?? 'one') === 'one' && t.side !== u.side ? guardOf(c, t, u) : t);
  const lmain = viaGuard(main);
  const scan = (effs: Effect[], all: Unit[]): void => {
    for (const e of effs) {
      const targets = 'to' in e && e.to === 'main' ? [lmain] : all;
      if (e.k === 'token' && BAD_TOKENS.has(e.token)) for (const t of targets) if (t.side !== u.side) land.push({ unit: t.id, what: e.token, pct: e.token === 'stun' && H(t).unstunnable ? 0 : landPct(u, t, { token: e.token }, e.chance, plusLand) });
      if (e.k === 'state' && BAD_STATES.has(e.state)) for (const t of targets) if (t.side !== u.side) land.push({ unit: t.id, what: e.state, pct: landPct(u, t, { state: e.state }, e.chance, plusLand) });
      if ((e.k === 'push' || e.k === 'pull') && lmain.side !== u.side) land.push({ unit: lmain.id, what: e.k, pct: landPct(u, lmain, { move: true }, e.chance, plusLand) });
      if (e.k === 'if') { scan(e.then, targets); scan(e.else ?? [], targets); }
    }
  };
  const tgt = [...new Set(ts.ids.map(id => viaGuard(c.f.units[id]!)))];
  scan(ab.effects.filter(e => !('to' in e) || !e.to || e.to === 'target' || e.to === 'main'), tgt);
  if (land.length) p.land = land;
  if (ab.coin?.gamble) p.note = 'All-or-Nothing: all heads or all tails';
  if (ab.rider) p.note = p.note ? p.note + ' · rider' : 'rider';
  return p;
}
