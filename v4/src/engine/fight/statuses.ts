// Statuses (statuses.md): tokens, states, stacks; resistances; landing (D-0178, D-0207); Ward; removal.

import { P } from '../params';
import * as R from '../rng';
import type { DamageType, Effect, StackKind, StateKind, StatusKey, TokenKind, Unit } from '../types';
import {
  AILMENTS, BAD_STACKS, BAD_STATES, BAD_TOKENS, OPPOSITE, STACK_TYPE, VULN_OF, ceil, clamp, emit, hasTok, isStack, isState, isToken,
  statusEmoji, statusName, tokPot, toks, type Ctx,
} from './core';
import { H } from './hooks';

// ------------------------------------------------------------ resistances (D-0179 → D-0181, D-0207)

/** Defense for a damage type: cap 90%, minus that type's Vulnerability token, can go below 0 */
export const defense = (u: Unit, type: DamageType): number => Math.min(P.defenseCap, u.resist.defense[type] ?? 0) - tokPot(u, VULN_OF[type]);
export const dotRes = (u: Unit): number => u.resist.dot + (H(u).resistAdd?.dot ?? 0) - tokPot(u, 'festering');
export const debuffRes = (u: Unit): number => Math.min(P.debuffResistCap, u.resist.debuff + (H(u).resistAdd?.debuff ?? 0));
export const stunRes = (u: Unit): number => (H(u).unstunnable ? 1 : Math.min(P.stunResistCap, u.resist.stun + (H(u).resistAdd?.stun ?? 0)) + u.stunBonus);
/** a unit that can't be displaced at all: Grappled, or Immovable (100% Move resistance) (D-0207) */
export const pinned = (u: Unit): boolean => !u.corpse && (hasTok(u, 'grappled') || u.resist.move >= P.immovableMove);
export const moveRes = (u: Unit): number => (u.corpse ? 0 : pinned(u) ? P.immovableMove : u.resist.move);

export type LandKind = { token: TokenKind } | { state: StateKind } | { move: true };

/** shown land %: the card's chance minus the resistance (D-0178, D-0204 F1, D-0207) */
export function landPct(src: Unit, t: Unit, what: LandKind, chance?: number, plusLand = 0): number {
  if (t.corpse && !('move' in what)) return 0;
  const base = (chance ?? (src.side === 'merc' ? P.mercCardChance : P.foeCardChance)) + plusLand;
  const res = 'move' in what ? moveRes(t) : 'token' in what && what.token === 'stun' ? stunRes(t) : debuffRes(t);
  return clamp(base - res, 0, 1);
}

// ------------------------------------------------------------ tokens (D-0182 to D-0187)

const capOf = (k: TokenKind): number => (k === 'stun' ? P.stunCap : k === 'deathward' ? 1 : P.tokenCap);

/** remove one copy of a kind (plus tier first); fires its hangover when the last copy of that entry goes */
export function spendTok(c: Ctx, u: Unit, k: TokenKind, change: 'spent' | 'expired' | 'cancelled' | 'removed' = 'spent'): boolean {
  const t = toks(u, k)[0];
  if (!t) return false;
  t.copies--;
  if (t.copies <= 0) u.tokens.splice(u.tokens.indexOf(t), 1);
  emit(c, { t: 'status', unit: u.id, status: k, plus: t.plus, change, n: Math.max(0, t.copies), text: `${u.name}: ${statusEmoji(k)}${t.plus ? '+' : ''} ${statusName(k)} ${change}.` });
  if (t.copies <= 0 && t.then && change !== 'cancelled' && change !== 'removed') applySimple(c, u, t.then);
  return true;
}
export function dropTokens(c: Ctx, u: Unit, k: TokenKind, change: 'removed' | 'expired' = 'removed'): void {
  while (toks(u, k).length) { const t = toks(u, k)[0]!; t.copies = 1; spendTok(c, u, k, change); }
}

/** give copies of a token; opposites cancel 1 for 1 (plus first), caps per tier, a new copy restarts the expiry count */
export function addTok(c: Ctx, u: Unit, k: TokenKind, plus: boolean, copies: number, then?: Effect[]): number {
  if (u.dead || u.corpse) return 0;
  if (k === 'deathward' && u.deathsDoor) return 0;
  let added = 0;
  for (let i = 0; i < copies; i++) {
    const opp = OPPOSITE[k];
    if (opp && toks(u, opp).length) { spendTok(c, u, opp, 'cancelled'); continue; }
    let t = u.tokens.find(x => x.kind === k && x.plus === plus);
    if (!t) { t = { kind: k, plus, copies: 0, idle: 0 }; u.tokens.push(t); }
    t.idle = 0;
    if (then) t.then = then;
    if (t.copies < capOf(k)) { t.copies++; added++; }
  }
  if (added) emit(c, { t: 'status', unit: u.id, status: k, plus, change: 'gained', n: added, text: `${u.name} gains ${added} ${statusEmoji(k)}${plus ? '+' : ''} ${statusName(k)}.` });
  return added;
}

/** a token kind's expiry: not added to for P.tokenExpiryTurns of the holder's turns (counted at turn start) */
export function ageTokens(c: Ctx, u: Unit): void {
  for (const t of [...u.tokens]) {
    if (t.kind === 'deathward') continue; // no expiry
    t.idle++;
    if (t.idle > P.tokenExpiryTurns) {
      u.tokens.splice(u.tokens.indexOf(t), 1);
      emit(c, { t: 'status', unit: u.id, status: t.kind, plus: t.plus, change: 'expired', text: `${u.name}'s ${statusEmoji(t.kind)} ${t.kind} expires.` });
      if (t.then) applySimple(c, u, t.then);
    }
  }
}

// ------------------------------------------------------------ states (D-0186)

export function addState(c: Ctx, u: Unit, k: StateKind, turns: number, o: { potency?: number; source?: string; survive?: number; guardShield?: number; then?: Effect[]; coins?: number } = {}): void {
  if (u.dead || u.corpse || turns <= 0) return;
  if (k === 'taunt') endState(c, u, 'stealth');
  if (k === 'stealth') endState(c, u, 'taunt');
  if (k === 'guarded') {
    if (o.source === u.id) return;
    if (u.states.some(s => s.kind === 'guarded' && s.source !== o.source)) endState(c, u, 'guarded');
    for (const x of Object.values(c.f.units)) for (const s of [...x.states]) if (x !== u && s.kind === 'guarded' && s.source === o.source) endState(c, x, 'guarded');
  }
  const fresh = c.f.acting === u.id;
  const cur = u.states.find(s => s.kind === k);
  if (cur) {
    cur.turns = Math.max(cur.turns, turns);
    if (o.potency != null) cur.potency = Math.max(cur.potency ?? 0, o.potency);
    if (o.source) cur.source = o.source;
    if (o.coins) cur.coins = o.coins;
    if (fresh) cur.fresh = true;
  } else {
    u.states.push({ kind: k, turns, ...o, ...(fresh ? { fresh: true } : {}) });
  }
  emit(c, { t: 'status', unit: u.id, status: k, change: 'gained', n: turns, potency: o.potency, text: `${u.name} gains ${statusEmoji(k)} ${statusName(k)} (${turns} turn${turns > 1 ? 's' : ''}).` });
}
export function endState(c: Ctx, u: Unit, k: StateKind, change: 'removed' | 'expired' = 'removed'): void {
  for (const s of u.states.filter(x => x.kind === k)) {
    u.states.splice(u.states.indexOf(s), 1);
    emit(c, { t: 'status', unit: u.id, status: k, change, text: `${u.name}'s ${statusEmoji(k)} ${statusName(k)} ends.` });
    if (change === 'expired' && s.then) applySimple(c, u, s.then);
  }
}
/** end of the holder's turn: every state not gained this turn loses a turn */
export function tickStates(c: Ctx, u: Unit): void {
  for (const s of [...u.states]) {
    if (s.fresh) { delete s.fresh; continue; }
    s.turns--;
    if (s.turns <= 0) {
      u.states.splice(u.states.indexOf(s), 1);
      emit(c, { t: 'status', unit: u.id, status: s.kind, change: 'expired', text: `${u.name}'s ${statusEmoji(s.kind)} ${s.kind} ends.` });
      if (s.then) applySimple(c, u, s.then);
    }
  }
}

// ------------------------------------------------------------ stacks (D-0188 → D-0196)

/** potency after the holder's resistance: Defense for the type (+ DoT resistance for ailments), rounded up (D-0178, D-0169) */
export function cutPotency(t: Unit, k: StackKind, raw: number): number {
  const type = STACK_TYPE[k];
  if (!type) return ceil(raw);
  const res = defense(t, type) + (AILMENTS.has(k) ? dotRes(t) : 0);
  return ceil(raw * (1 - Math.min(P.defenseCap, res)));
}
/** a new instance (stacks never merge, D-0195); `potency` already cut */
export function pushStack(c: Ctx, t: Unit, k: StackKind, potency: number, count: number, source: string): void {
  if (t.dead || t.corpse || potency <= 0) return;
  t.stacks.push({ kind: k, potency, count: k === 'shocked' ? null : count, source });
  emit(c, { t: 'status', unit: t.id, status: k, change: 'gained', potency, n: k === 'shocked' ? undefined : count, text: `${t.name} gains ${statusEmoji(k)} ${potency}${k === 'shocked' ? '' : '×' + count} ${statusName(k)}.` });
}
export function dropStacks(c: Ctx, u: Unit, k: StackKind, change: 'removed' | 'spent' = 'removed'): void {
  if (!u.stacks.some(s => s.kind === k)) return;
  u.stacks = u.stacks.filter(s => s.kind !== k);
  emit(c, { t: 'status', unit: u.id, status: k, change, text: `${u.name}'s ${statusEmoji(k)} ${statusName(k)} ends.` });
}

// ------------------------------------------------------------ hostile landing (D-0178, D-0207) and Ward

/** a bad token / bad state from the other side: rolls the shown %, then Ward stops it. Returns true if it lands. */
export function rollLand(c: Ctx, src: Unit, t: Unit, what: LandKind, label: StatusKey | 'move', chance?: number, plusLand = 0): boolean {
  const pct = landPct(src, t, what, chance, plusLand);
  if (!R.chance(c.s.rng, pct)) {
    if (label !== 'move') emit(c, { t: 'status', unit: t.id, status: label, change: 'resisted', text: `${t.name} resists ${statusEmoji(label)} ${statusName(label)} (it had ${Math.round(pct * 100)}% to land).` });
    else emit(c, { t: 'info', text: `${t.name} stands firm (the move had ${Math.round(pct * 100)}% to land).` });
    return false;
  }
  if (label !== 'move' && wardStops(c, t, label)) return false;
  return true;
}
/** Ward stops the next bad token or stack that would land (statuses.md) */
export function wardStops(c: Ctx, t: Unit, label: StatusKey): boolean {
  if (!hasTok(t, 'ward')) return false;
  spendTok(c, t, 'ward');
  emit(c, { t: 'status', unit: t.id, status: label, change: 'warded', text: `${t.name}'s 🔰 Ward stops ${statusEmoji(label)} ${statusName(label)}.` });
  return true;
}

// ------------------------------------------------------------ reads and removal

export const isBad = (k: StatusKey): boolean => (isToken(k) ? BAD_TOKENS.has(k) : isState(k) ? BAD_STATES.has(k) : BAD_STACKS.has(k as StackKind));
/** the bad status kinds on a unit (a token kind / bad state / stack kind counts 1, D-0204 F14) */
export function badKinds(u: Unit): StatusKey[] {
  const s = new Set<StatusKey>();
  for (const t of u.tokens) if (BAD_TOKENS.has(t.kind)) s.add(t.kind);
  for (const t of u.states) if (BAD_STATES.has(t.kind)) s.add(t.kind);
  for (const t of u.stacks) if (BAD_STACKS.has(t.kind)) s.add(t.kind);
  return [...s];
}
export function hasStatus(u: Unit, k: StatusKey | 'any' | 'bad'): boolean {
  if (k === 'any') return u.tokens.length + u.states.length + u.stacks.length > 0;
  if (k === 'bad') return badKinds(u).length > 0;
  if (isToken(k)) return hasTok(u, k);
  if (isState(k)) return u.states.some(s => s.kind === k);
  return u.stacks.some(s => s.kind === k);
}
/** copies (token), turns (state) or instances (stack) */
export function statusAmount(u: Unit, k: StatusKey): number {
  if (isToken(k)) return u.tokens.filter(t => t.kind === k).reduce((a, t) => a + t.copies, 0);
  if (isState(k)) return u.states.find(s => s.kind === k)?.turns ?? 0;
  return u.stacks.filter(s => s.kind === k).length;
}
export function removeStatus(c: Ctx, u: Unit, k: StatusKey): void {
  if (isToken(k)) dropTokens(c, u, k);
  else if (isState(k)) endState(c, u, k);
  else if (isStack(k)) dropStacks(c, u, k);
}
export function clearAll(u: Unit): void {
  u.tokens = []; u.states = []; u.stacks = []; u.shield = 0; u.stunBonus = 0; u.intents = [];
}

/** hangovers: only status effects on the holder itself (D-0204 F16) */
function applySimple(c: Ctx, u: Unit, effs: Effect[]): void {
  for (const e of effs) {
    if (e.k === 'token') addTok(c, u, e.token, !!e.plus, e.copies ?? P.defaultCopies[e.token] ?? 1);
    else if (e.k === 'state') addState(c, u, e.state, e.turns ?? P.defaultTurns[e.state] ?? 1, { potency: e.potency });
    else if (e.k === 'stress') stressHook?.(c, u, e.n);
  }
}
/** set by fight/damage.ts to avoid an import cycle */
export let stressHook: ((c: Ctx, u: Unit, n: number) => void) | null = null;
export const setStressHook = (fn: (c: Ctx, u: Unit, n: number) => void): void => { stressHook = fn; };
