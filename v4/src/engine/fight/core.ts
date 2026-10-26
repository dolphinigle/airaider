// Fight basics: the context every fight function takes, lines and ranks, status tables, token helpers, events.
// A Ctx wraps a state step() already cloned, so these helpers mutate in place.

import { P, TOKEN_EMOJI, STATE_EMOJI, STACK_EMOJI } from '../params';
import { H } from './hooks';
import type { DamageType, FightState, GameEvent, GameState, Side, StackKind, StateKind, StatusKey, TokenInst, TokenKind, Unit, Stat } from '../types';

export interface Ctx { s: GameState; f: FightState; ev: GameEvent[]; holdEnd?: boolean } // holdEnd: an action is resolving; the fight ends after it

export const other = (s: Side): Side => (s === 'merc' ? 'foe' : 'merc');
export const unit = (c: Ctx, id: string): Unit => c.f.units[id]!;
export const emit = (c: Ctx, e: GameEvent): void => { c.ev.push(e); };
export const ceil = (x: number): number => (x <= 0 ? 0 : Math.ceil(x - 1e-9)); // D-0169: every number rounds up
export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));

// ------------------------------------------------------------ lines (front first; a size-2 unit fills two slots)

export function order(f: FightState, side: Side): string[] {
  const out: string[] = [];
  for (const id of f.lines[side]) if (out[out.length - 1] !== id) out.push(id);
  return out;
}
export function setOrder(f: FightState, side: Side, ids: string[]): void {
  f.lines[side] = ids.flatMap(id => Array<string>(f.units[id]!.size).fill(id));
}
export function ranksOf(f: FightState, u: Unit): number[] {
  const out: number[] = [];
  f.lines[u.side].forEach((id, i) => { if (id === u.id) out.push(i + 1); });
  return out;
}
export const rankOf = (f: FightState, u: Unit): number => ranksOf(f, u)[0] ?? 9;
export const onLine = (f: FightState, u: Unit): boolean => f.lines[u.side].includes(u.id);
export const occupies = (f: FightState, u: Unit, ranks?: number[]): boolean => !ranks || ranksOf(f, u).some(r => ranks.includes(r));
/** units on a side's line, front first (corpses included) */
export const lineUnits = (f: FightState, side: Side): Unit[] => order(f, side).map(id => f.units[id]!);
/** living, non-corpse units on a side's line */
export const alive = (f: FightState, side: Side): Unit[] => lineUnits(f, side).filter(u => !u.dead && !u.corpse);
export const active = (f: FightState, u: Unit): boolean => !u.dead && !u.corpse && onLine(f, u);

// ------------------------------------------------------------ status tables (statuses.md)

export const BAD_TOKENS = new Set<TokenKind>(['weak', 'cursed', 'vulnerable', 'stun', 'slow', 'physicalVuln', 'fireVuln', 'frostVuln', 'lightningVuln', 'chaosVuln', 'festering', 'grievous', 'grappled']);
/** ⏱ tokens: one copy goes at the holder's turn start (D-0170 → D-0194) */
export const TIMED_TOKENS = new Set<TokenKind>(['stun', 'haste', 'slow', 'physicalVuln', 'fireVuln', 'frostVuln', 'lightningVuln', 'chaosVuln', 'festering', 'grappled']);
export const OPPOSITE: Partial<Record<TokenKind, TokenKind>> = { strength: 'weak', weak: 'strength', blessed: 'cursed', cursed: 'blessed', block: 'vulnerable', vulnerable: 'block', haste: 'slow', slow: 'haste' };
export const BAD_STATES = new Set<StateKind>(['marked', 'dread']);
export const BAD_STACKS = new Set<StackKind>(['bleed', 'poison', 'burn', 'chilled', 'shocked']);
export const AILMENTS = new Set<StackKind>(['bleed', 'poison', 'burn']);
export const STACK_TYPE: Record<StackKind, DamageType | null> = { bleed: 'Physical', poison: 'Chaos', burn: 'Fire', chilled: 'Frost', shocked: 'Lightning', regen: null };
export const ELEMENT_STACK: Record<DamageType, StackKind> = { Physical: 'bleed', Fire: 'burn', Frost: 'chilled', Lightning: 'shocked', Chaos: 'poison' }; // D-0204 F22
export const VULN_OF: Record<DamageType, TokenKind> = { Physical: 'physicalVuln', Fire: 'fireVuln', Frost: 'frostVuln', Lightning: 'lightningVuln', Chaos: 'chaosVuln' };
export const isToken = (k: StatusKey): k is TokenKind => k in TOKEN_EMOJI;
export const isState = (k: StatusKey): k is StateKind => k in STATE_EMOJI;
export const isStack = (k: StatusKey): k is StackKind => k in STACK_EMOJI;
const VULN_NAME: Record<string, string> = { physicalVuln: 'Physical Vulnerability', fireVuln: 'Fire Vulnerability', frostVuln: 'Frost Vulnerability', lightningVuln: 'Lightning Vulnerability', chaosVuln: 'Chaos Vulnerability' };
/** a status key as event text reads it */
export const statusName = (k: string): string => VULN_NAME[k] ?? k;
/** every status by its player-facing name (details, mod words, both UIs) */
export const STATUS_WORD: Record<StatusKey, string> = {
  strength: 'Strength', weak: 'Weak', blessed: 'Blessed', cursed: 'Cursed', keen: 'Keen', block: 'Block', vulnerable: 'Vulnerable', dodge: 'Dodge',
  ward: 'Ward', stun: 'Stun', haste: 'Haste', slow: 'Slow', physicalVuln: 'Physical Vulnerability', fireVuln: 'Fire Vulnerability', frostVuln: 'Frost Vulnerability',
  lightningVuln: 'Lightning Vulnerability', chaosVuln: 'Chaos Vulnerability', festering: 'Festering', deathward: 'Deathward', grievous: 'Grievous', grappled: 'Grappled',
  empowered: 'Empowered', lingering: 'Lingering', echo: 'Echo', riposte: 'Riposte', taunt: 'Taunt', stealth: 'Stealth', leech: 'Leech',
  steeled: 'Steeled', frostguard: 'Frostguard', vengeful: 'Vengeful', guarded: 'Guarded', marked: 'Marked', dread: 'Dread', bleed: 'Bleed', poison: 'Poison',
  burn: 'Burn', chilled: 'Chilled', shocked: 'Shocked', regen: 'Regen',
};
export const statusEmoji = (k: StatusKey): string => (isToken(k) ? TOKEN_EMOJI[k] : isState(k) ? STATE_EMOJI[k] : STACK_EMOJI[k as StackKind]);

// ------------------------------------------------------------ token reads

/** the unit's entries of a kind, plus tier first */
export const toks = (u: Unit, k: TokenKind): TokenInst[] => u.tokens.filter(t => t.kind === k).sort((a, b) => Number(b.plus) - Number(a.plus));
export const hasTok = (u: Unit, k: TokenKind): boolean => u.tokens.some(t => t.kind === k);
export const tokCount = (u: Unit, k: TokenKind): number => u.tokens.filter(t => t.kind === k).reduce((s, t) => s + t.copies, 0);
export function tokSize(k: TokenKind, plus: boolean): number {
  const key = k.endsWith('Vuln') ? 'typeVuln' : k;
  const v = P.token[key];
  return v ? v[plus ? 1 : 0] : 0;
}
/** the size of the strongest tier held (the one a trigger would spend), 0 if none */
export function tokPot(u: Unit, k: TokenKind): number {
  const t = toks(u, k)[0];
  return t ? tokSize(k, t.plus) : 0;
}
export const plusHeld = (u: Unit, k: TokenKind): boolean => toks(u, k)[0]?.plus ?? false;

export const hasState = (u: Unit, k: StateKind): boolean => u.states.some(s => s.kind === k);
export const getState = (u: Unit, k: StateKind) => u.states.find(s => s.kind === k);
export const stackSum = (u: Unit, k: StackKind): number => u.stacks.filter(s => s.kind === k).reduce((a, s) => a + s.potency, 0);

// ------------------------------------------------------------ merc stats (injuries lower them, quests.md)

export const stat = (u: Unit, k: Stat): number => (u.stats?.[k] ?? 10) + (H(u).statDelta?.[k] ?? 0);
/** the attributes a skill flips, stronger first (a tie keeps the skill's order) */
export const attrsByValue = (u: Unit, attrs: readonly Stat[]): Stat[] => [...attrs].sort((a, b) => stat(u, b) - stat(u, a));
/** a skill's attribute part: one attribute as is; two: 80% of the stronger + 20% of the weaker, rounded half up (D-0163 → D-0277) */
export function attrValue(u: Unit, attrs: readonly Stat[]): number {
  const [hi, lo] = attrsByValue(u, attrs).map(a => stat(u, a));
  return lo == null ? hi ?? 0 : Math.floor(P.dualStrong * hi! + (1 - P.dualStrong) * lo + 0.5 + 1e-9);
}

export const nameOf = (c: Ctx, id: string): string => c.f.units[id]?.name ?? id;

/** same-named units on a side get letters (Bone Brawler A, B) so targets read apart (working) */
export function uniqueName(f: FightState, u: Unit): void {
  const base = u.name.replace(/ [A-Z]$/, '');
  const same = Object.values(f.units).filter(x => x !== u && x.side === u.side && x.name.replace(/ [A-Z]$/, '') === base);
  if (!same.length) return;
  for (const x of same) if (x.name === base) x.name = `${base} A`;
  const used = new Set(same.map(x => x.name));
  for (let i = 0; i < 26; i++) { const n = `${base} ${String.fromCharCode(65 + i)}`; if (!used.has(n)) { u.name = n; return; } }
}
