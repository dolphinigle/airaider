// Rounds and turns: turn order, intents, turn start (expiry, stack ticks, ⏱ tokens, Stun), turn end, foe and out-of-control turns.

import { P } from '../params';
import * as R from '../rng';
import type { Ability, FoeAi, Intent, StackKind, Unit } from '../types';
import {
  AILMENTS, TIMED_TOKENS, active, uniqueName, alive, emit, getState, hasState, hasTok, occupies, onLine, order, rankOf, setOrder, stat, statusEmoji, toks, type Ctx,
} from './core';
import { addStress, applyDamage, checkEnd, cond, die, endFight, flip, headsChance, healUnit, injureOrKill } from './damage';
import { foeHit, perform, shiftUnit } from './resolve';
import { ageTokens, spendTok, tickStates } from './statuses';
import { H } from './hooks';
import { foeHp } from '../data/foes';
import { atRank, attackReady, isAttack, targetSets, usable, type TargetSet } from './targeting';

// ------------------------------------------------------------ rounds and turn order (D-0041, D-0163, D-0203 → D-0205)

export const actionsOf = (u: Unit): number => u.actions ?? (u.boss ? 2 : 1); // Relentless is baked into actions
/** flat role speed rising with level (enemies.md); Hasted is baked into Unit.speed */
export const foeSpeed = (u: Unit): number => u.speed ?? (P.roleSpeed[u.role ?? 'Striker'] ?? 4) + P.speedPerLv * (u.level - 1);

export function startRound(c: Ctx): void {
  const f = c.f;
  if (f.round >= P.roundCap) { endFight(c, 'loss', 'The fight drags on too long; the squad falls back.'); return; }
  f.round++;
  emit(c, { t: 'round', round: f.round, text: `── Round ${f.round} ──` });
  const entries: { id: string; g: number; s: number; merc: boolean; dex: number; r: number }[] = [];
  for (const side of ['merc', 'foe'] as const) for (const u of alive(f, side)) {
    let s: number;
    if (u.side === 'merc') {
      const h = H(u);
      const n = Math.max(0, stat(u, 'DEX') + P.mercSpeedCoins + (h.speedCoins ?? 0) + (f.round === 1 ? h.speedCoinsRound1 ?? 0 : 0) + (f.round >= 3 ? h.speedCoinsFromRound3 ?? 0 : 0) + (u.hp < u.maxHp / 2 ? h.speedCoinsBelowHalf ?? 0 : 0));
      s = flip(c, n, headsChance(c, u, 0), 0).heads; // speed coins = DEX, heads chance from LUK (D-0203)
    } else s = foeSpeed(u);
    const g = hasTok(u, 'haste') ? 0 : hasTok(u, 'slow') ? 2 : 1; // Haste first, Slow last, read when the order is rolled
    if (g === 1) delete u.speedTok; else u.speedTok = g === 0 ? 'haste' : 'slow';
    for (let k = 0; k < actionsOf(u); k++) entries.push({ id: u.id, g, s: s - k * P.secondActionGap, merc: u.side === 'merc', dex: stat(u, 'DEX'), r: R.float(c.s.rng) });
  }
  entries.sort((a, b) => a.g - b.g || b.s - a.s || Number(b.merc) - Number(a.merc) || b.dex - a.dex || a.r - b.r); // ties: merc, then DEX (D-0163)
  f.queue = entries.map(e => e.id);
  emit(c, { t: 'turnOrder', order: [...f.queue], text: 'Order: ' + entries.map(e => `${f.units[e.id]!.name} ${e.g === 0 ? '⏩' : e.g === 2 ? '⏪' : ''}${+e.s.toFixed(1)}`).join(', ') });
  planIntents(c);
  for (const u of alive(f, 'foe')) if (H(u).bossRule?.kind === 'crew') crewRule(c, u);
  for (const u of alive(f, 'foe')) for (const it of u.intents ?? []) {
    const ab = u.abilities.find(a => a.id === it.ability)!;
    emit(c, { t: 'info', text: `${u.name} intends ${ab.name} → ${ab.target.area === 'all' ? 'every merc' : c.f.units[it.target]!.name}${it.big ? ' (BIG)' : ''}.` });
  }
}

/**
 * The boss rule, a killable source in reach (D-0117, E-0012 'crew'): each living crew unit adds load at round start; a loaded gun
 * replaces the boss's first shown action with the big move (shown, so 50% cap and no crit; a landed stun cancels it); fewer crew than
 * the max: a fresh one joins at the front every few rounds if there is room.
 */
function crewRule(c: Ctx, u: Unit): void {
  const rule = H(u).bossRule!, f = c.f;
  const crew = alive(f, 'foe').filter(x => H(x).crew), loaders = crew.length; // E-0012: load first, then fresh crew join (they load from next round)
  // working (playtest step 1): with no free rank, a fresh crew replaces the backmost corpse, so corpses can't switch the rule off
  const corpse = f.lines.foe.length < 4 ? null : [...order(f, 'foe')].reverse().map(id => f.units[id]!).find(x => x.corpse && x.size === 1);
  if (f.round > 1 && f.round % rule.recallEvery === 0 && crew.length < rule.maxCrew && (f.lines.foe.length < 4 || corpse) && f.templates?.crew) {
    const id = `s${f.nextId++}`, x: Unit = { ...(JSON.parse(JSON.stringify(f.templates.crew)) as Unit), id };
    f.units[id] = x;
    uniqueName(f, x);
    if (corpse) {
      const ids = order(f, 'foe');
      ids[ids.indexOf(corpse.id)] = id;
      corpse.corpse = false; corpse.hp = 0;
      setOrder(f, 'foe', ids);
      emit(c, { t: 'corpse', unit: corpse.id, gone: true, text: `${corpse.name}'s corpse is dragged aside.` });
    } else f.lines.foe = [id, ...f.lines.foe];
    emit(c, { t: 'summon', unit: id, text: `${x.name} rushes in to crew the gun!` });
    crew.push(x);
  }
  u.load = (u.load ?? 0) + rule.perCrew * loaders;
  const ab = u.abilities.find(a => a.id === rule.ability);
  if (ab && u.load >= rule.loadAt) {
    u.load = 0;
    const sets = targetSets(c, u, atRank(c, u, ab));
    if (sets.length) {
      const ts = R.pick(c.s.rng, sets);
      u.intents = [{ ability: ab.id, target: ts.main ?? ts.ids[0]!, shown: true, big: true }, ...(u.intents ?? []).slice(1)];
      emit(c, { t: 'info', text: `${u.name}'s gun is LOADED: ${ab.name} this round! (stun it to stop the shot)` });
    }
  } else {
    const per = rule.perCrew * crew.length;
    emit(c, { t: 'info', text: `${u.name}'s gun: load ${u.load}/${rule.loadAt}${per ? `, fires in ${Math.ceil((rule.loadAt - u.load) / per)} round(s)` : ' (no crew loading)'}.` });
  }
}

/** bosses show both actions; a regular foe shows a payoff aimed at a Marked merc (D-0117, D-0203) */
function planIntents(c: Ctx): void {
  for (const u of alive(c.f, 'foe')) {
    u.intents = [];
    delete u.stunCancelled;
    if (u.boss) {
      const cd: Record<string, number> = {};
      for (let k = 0; k < actionsOf(u); k++) {
        const a = foeChoose(c, u, cd);
        if (!a) break;
        u.intents.push({ ability: a.ab.id, target: a.ts.main ?? a.ts.ids[0]!, shown: true, big: !!a.ab.ai?.big });
        if (a.ab.cost?.cd) cd[a.ab.id] = 1;
      }
    } else {
      for (const ab of u.abilities) {
        if (!isPayoff(ab) || !usable(c, u, ab)) continue;
        const sets = targetSets(c, u, atRank(c, u, ab)).filter(ts => hasState(c.f.units[ts.main ?? ts.ids[0]!]!, 'marked'));
        if (sets.length) { const ts = R.pick(c.s.rng, sets); u.intents.push({ ability: ab.id, target: ts.main ?? ts.ids[0]!, shown: true, big: !!ab.ai?.big }); break; }
      }
    }
  }
}

const isPayoff = (ab: Ability): boolean => ab.target.pick === 'marked' || !!ab.hit?.mods?.some(m => m.k === 'moreVs' && m.cond.k === 'targetHas' && m.cond.status === 'marked');

// ------------------------------------------------------------ turn start and end

/** a merc whose stacks are about to tick (Regen, ailments) pauses first, so retreat can come before them (quests.md: at the start of any merc's turn) */
export const ticksPending = (u: Unit): boolean => u.side === 'merc' && u.stress < P.stressMax && u.stacks.some(s => s.kind === 'regen' || AILMENTS.has(s.kind));

/** returns true if the unit takes an action this turn; `announced`: the turn line was already emitted (a paused start) */
export function turnStart(c: Ctx, u: Unit, announced = false): boolean {
  const f = c.f;
  f.acting = u.id;
  if (!announced) emit(c, { t: 'turn', unit: u.id, text: `${u.emoji} ${u.name}'s turn.` });
  ageTokens(c, u);
  tickStacks(c, u);
  if (active(f, u) && !f.result) tickDread(c, u);
  if (!active(f, u) || f.result) { if (!f.result) f.acting = null; return false; }
  const stunned = hasTok(u, 'stun');
  for (const k of [...new Set(u.tokens.map(t => t.kind))]) { // ⏱ tokens go at the turn start
    if (!TIMED_TOKENS.has(k)) continue;
    if (k === 'haste' || k === 'slow') { if (u.speedTok !== k) continue; delete u.speedTok; } // working: a speed copy goes only once it has set a turn order
    spendTok(c, u, k);
  }
  if (stunned) {
    u.stunBonus += P.stunStreakBonus; // consecutive stuns get harder until the unit acts (statuses.md)
    emit(c, { t: 'lostTurn', unit: u.id, why: 'stun', text: `${u.name} is stunned and loses the turn.` });
    if (u.stunCancelled) delete u.stunCancelled; // the stun already cost the shown big move (D-0117): the other shown action stays
    else if (u.intents?.length) u.intents.shift();
    endTurn(c, u, false);
    return false;
  }
  return true;
}

/** stacks tick each time the holder acts, stunned turns included: Regen first, then every ailment as one sum (D-0191, D-0192, D-0196) */
export function tickStacks(c: Ctx, u: Unit): void {
  const onDoor = u.deathsDoor; // working: a tick group that starts on Death's Door and ends at 0 HP is one Death's Door hit (D-0196)
  const regen = u.stacks.filter(s => s.kind === 'regen');
  if (regen.length) {
    const tot = regen.reduce((a, s) => a + s.potency, 0);
    emit(c, { t: 'tick', unit: u.id, status: 'regen', amount: tot, text: `${u.name} 💚 Regen ${tot}.` });
    healUnit(c, null, u, tot);
    countDown(c, u, 'regen');
  }
  const ail = u.stacks.filter(s => AILMENTS.has(s.kind));
  if (!ail.length) return;
  let tot = 0;
  for (const k of ['bleed', 'poison', 'burn'] as const) {
    const n = ail.filter(s => s.kind === k).reduce((a, s) => a + s.potency, 0);
    if (n) { tot += n; emit(c, { t: 'tick', unit: u.id, status: k, amount: n, text: `${u.name} ${statusEmoji(k)} ${k} ${n}.` }); }
  }
  const top = ail.reduce((a, s) => (s.potency > a.potency ? s : a));
  // one hit for all ailments: on Death's Door one injury (D-0196); a DoT kill leaves no corpse (D-0171 → D-0174)
  applyDamage(c, null, u, tot, { type: top.kind === 'bleed' ? 'Physical' : top.kind === 'poison' ? 'Chaos' : 'Fire', direct: false, dot: true, label: '(ailments)', onDoor });
  if (!u.dead) for (const k of ['bleed', 'poison', 'burn'] as const) countDown(c, u, k);
}
/** D-0281 Dread, each of the holder's turns (stunned ones too): a merc gains its stress; a foe has no stress, so it loses that many % of its
 * max HP, as a merc's stress past 100 does (D-0150): not a hit, shields don't take it. The % is of a standard foe's HP at most (D-0282):
 * a boss's big HP pool doesn't make it hurt more than its price */
export function tickDread(c: Ctx, u: Unit): void {
  const d = getState(u, 'dread');
  if (!d) return;
  const n = d.potency ?? P.dreadStress;
  if (u.side === 'merc') { emit(c, { t: 'info', text: `${u.name} ${statusEmoji('dread')} is filled with dread.` }); addStress(c, u, n); return; }
  const loss = Math.min(u.hp, Math.max(1, Math.ceil(n * P.stressOverflowHp * Math.min(u.maxHp, foeHp(u.level)) - 1e-9)));
  emit(c, { t: 'damage', unit: u.id, amount: loss, type: 'Chaos', crit: false, absorbed: 0, shocked: 0, dot: true, text: `${u.name} ${statusEmoji('dread')} quails in dread: −${loss} HP → ${u.hp - loss}/${u.maxHp} HP.` });
  u.hp -= loss;
  u.damageSinceTurn = (u.damageSinceTurn ?? 0) + loss;
  if (u.hp <= 0) die(c, u, null, false);
}
function countDown(c: Ctx, u: Unit, k: StackKind): void {
  const had = u.stacks.some(s => s.kind === k);
  for (const s of u.stacks) if (s.kind === k && s.count != null) s.count--;
  u.stacks = u.stacks.filter(s => s.kind !== k || s.count == null || s.count > 0);
  if (had && !u.stacks.some(s => s.kind === k)) emit(c, { t: 'status', unit: u.id, status: k, change: 'expired', text: `${u.name}'s ${statusEmoji(k)} ${k} wears off.` });
}

export function endTurn(c: Ctx, u: Unit, acted: boolean): void {
  const f = c.f;
  if (!u.dead) tickStates(c, u);
  if (!f.queue.includes(u.id) && u.cdRound !== f.round) { // once a round, after its last turn; an extra turn after it ticks nothing
    u.cdRound = f.round;
    for (const k of Object.keys(u.cooldowns)) if (u.cooldowns[k]! > 0) u.cooldowns[k]!--;
  }
  if (acted) u.stunBonus = 0;
  u.damageSinceTurn = 0;
  if (f.acting === u.id) f.acting = null;
  checkEnd(c);
}

// ------------------------------------------------------------ the loop

/** run turns until a merc must decide or the fight ends */
export function advance(c: Ctx): void {
  const f = c.f;
  for (let guard = 0; guard < 2000; guard++) {
    if (f.result || f.acting) return;
    if (!f.queue.length) { startRound(c); continue; }
    const u = f.units[f.queue.shift()!];
    if (!u || !active(f, u)) continue;
    if (!turnStart(c, u)) continue;
    if (afterStart(c, u)) return;
  }
}

/** true when the player decides now */
function afterStart(c: Ctx, u: Unit): boolean {
  if (u.side === 'merc') {
    if (u.stress < P.stressMax) return true; // the player decides
    outOfControl(c, u);
  } else foeTurn(c, u);
  return false;
}

/** the player began a paused merc turn: its stacks tick, then it acts (or not) */
export function beginTurn(c: Ctx): void {
  const f = c.f, u = f.units[f.acting!]!;
  delete f.pendingStart;
  if (turnStart(c, u, true) && afterStart(c, u)) return;
  advance(c);
}

/** at 100 stress the merc makes its own 0-cooldown attack on a foe the engine picks, or freezes (D-0150) */
function outOfControl(c: Ctx, u: Unit): void {
  if (R.chance(c.s.rng, P.outOfControlFreeze)) {
    emit(c, { t: 'lostTurn', unit: u.id, why: 'frozen', text: `${u.name} is out of control and freezes.` });
    endTurn(c, u, false);
    return;
  }
  const opts: { ab: Ability; sets: TargetSet[] }[] = [];
  for (const id of u.equipped) {
    const ab0 = u.abilities.find(a => a.id === id);
    if (!ab0 || ab0.cost?.cd || !usable(c, u, ab0) || !attackReady(c, u, ab0)) continue;
    const ab = atRank(c, u, ab0);
    if (!isAttack(ab)) continue;
    const sets = targetSets(c, u, ab);
    if (sets.length) opts.push({ ab: ab0, sets });
  }
  if (!opts.length) { emit(c, { t: 'info', text: `${u.name} is out of control and lashes at nothing.` }); endTurn(c, u, true); return; }
  const best = opts.reduce((a, b) => ((b.ab.hit?.power ?? 0) > (a.ab.hit?.power ?? 0) ? b : a));
  emit(c, { t: 'info', text: `${u.name} is out of control!` });
  perform(c, u, best.ab, R.pick(c.s.rng, best.sets));
  if (!u.dead) endTurn(c, u, true); else if (c.f.acting === u.id) c.f.acting = null;
}

// ------------------------------------------------------------ foe AI (E-0012 policy foeChoose, D-0203)

function whenOk(c: Ctx, u: Unit, ai?: FoeAi): boolean {
  return !ai?.when || cond(c, u, null, ai.when);
}

/** E-0012: a weighted pick among usable kit abilities that pass `when` (fallbacks only if nothing else), target by its rule */
export function foeChoose(c: Ctx, u: Unit, extraCd: Record<string, number> = {}): { ab: Ability; ts: TargetSet } | null {
  const opts: { ab: Ability; sets: TargetSet[]; w: number; fb: boolean }[] = [];
  const ruleAb = H(u).bossRule?.ability;
  for (const ab0 of u.abilities) {
    if (ab0.id === ruleAb || extraCd[ab0.id] || !usable(c, u, ab0) || !whenOk(c, u, ab0.ai)) continue;
    const ab = atRank(c, u, ab0);
    let sets = targetSets(c, u, ab);
    if (isPayoff(ab0) && !u.boss) sets = sets.filter(ts => !hasState(c.f.units[ts.main ?? ts.ids[0]!]!, 'marked')); // a payoff on a Marked merc is shown at round start
    if (ab.target.side === 'foe') sets = sets.filter(ts => ts.ids.some(id => !c.f.units[id]!.corpse)); // corpses are on the foes' own side only
    if (sets.length) opts.push({ ab: ab0, sets, w: ab0.ai?.weight ?? 1, fb: !!ab0.ai?.fallback });
  }
  const main = opts.filter(o => !o.fb && o.w > 0);
  const pool = main.length ? main : opts.filter(o => o.w > 0);
  if (!pool.length) return null;
  const o = R.weighted(c.s.rng, pool, x => x.w);
  return { ab: o.ab, ts: pickByRule(c, u, o.ab, o.sets) };
}

function pickByRule(c: Ctx, u: Unit, ab: Ability, sets: TargetSet[]): TargetSet {
  const M = (ts: TargetSet): Unit => c.f.units[ts.main ?? ts.ids[0]!]!;
  const by = (fn: (x: Unit) => number, lo = true): TargetSet => {
    const v = sets.map(ts => fn(M(ts))), best = lo ? Math.min(...v) : Math.max(...v);
    return R.pick(c.s.rng, sets.filter((_, i) => v[i] === best));
  };
  switch (ab.ai?.rule) {
    case 'front': return by(x => rankOf(c.f, x));
    case 'back': return by(x => rankOf(c.f, x), false);
    case 'lowestHp': return by(x => x.hp + x.shield);
    case 'lowestPct': return by(x => x.hp / x.maxHp);
    case 'highestThreat': return by(x => x.abilities.reduce((m, a) => Math.max(m, a.hit?.power ?? 0), 0), false);
    case 'stressed': return by(x => x.stress, false);
    case 'marked': { const m = sets.filter(ts => hasState(M(ts), 'marked')); return R.pick(c.s.rng, m.length ? m : sets); }
    case 'healer': { const m = sets.filter(ts => M(ts).abilities.some(a => a.effects.some(e => e.k === 'heal'))); return R.pick(c.s.rng, m.length ? m : sets); }
    default: return R.pick(c.s.rng, sets);
  }
}

function foeTurn(c: Ctx, u: Unit): void {
  const it: Intent | undefined = u.intents?.shift();
  if (it) {
    const ab0 = u.abilities.find(a => a.id === it.ability);
    if (ab0 && usable(c, u, ab0)) {
      const sets = targetSets(c, u, atRank(c, u, ab0));
      const ts = sets.find(s => (s.main ?? s.ids[0]) === it.target) ?? (sets.length ? pickByRule(c, u, ab0, sets) : undefined);
      if (ts) { perform(c, u, ab0, ts, { shown: true }); finishFoe(c, u); return; }
    }
  }
  const a = foeChoose(c, u);
  if (a) { perform(c, u, a.ab, a.ts, { shown: false }); finishFoe(c, u); return; }
  // nothing reaches: step toward the ranks its kit wants (E-0012), else wait
  const r = rankOf(c.f, u), ids = order(c.f, u.side), i = ids.indexOf(u.id);
  const fwd = u.abilities.some(ab => Math.min(...ab.from) < r);
  const moved = fwd && i > 0 ? shiftUnit(c, u, 1, false) : !fwd && i < ids.length - 1 ? shiftUnit(c, u, -1, false) : 0;
  if (!moved) emit(c, { t: 'info', text: `${u.name} waits.` });
  finishFoe(c, u);
}
function finishFoe(c: Ctx, u: Unit): void {
  if (!u.dead) endTurn(c, u, true);
  else if (c.f.acting === u.id) { c.f.acting = null; checkEnd(c); }
}

export { addStress, injureOrKill, foeHit, occupies, onLine, toks };
