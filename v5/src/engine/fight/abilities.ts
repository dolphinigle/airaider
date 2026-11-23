// engine/fight/abilities: the one ability and mod system for foes and mercs (R102, D-1103 points 165-166; D-1109). Each ability's rule
// (who its damage part hits, its effect, its speed, its scale), its two parts as shares for a user, its cooldown, and which ability mods
// may sit on it (Foe Archetypes 5b's "Dealt to"). Reads only the params and the data, so the roster's deal and the fight both use it.

import { P } from '../params';
import { FOE_ABILITIES, type FoeAbility } from '../data';

/** What an ability does beside its damage part: its effect, read with the ability's second part's %/s. */
export type FoeFx = 'knock' | 'weak' | 'mark' | 'block' | 'brace' | 'spikes' | 'selfheal' | 'heal' | 'ward' | 'rally' | 'inspire' | 'empower' | 'dot';
/**
 * reach: who its damage part hits (the front foe; the front and the next, the second part's %/s; the front two; every foe); fxAll: its
 * effect on every foe hit; speed: slow (× slowCd) or quick (× quickCd); scale: Berserk (its own HP lost) or Execute (the target's).
 * Written from the user's side (point 104): "foe" the other side, a merc's foes are the foes, a foe's the mercs.
 */
export interface FoeRule { reach: 'front' | 'cleave' | 'two' | 'all'; fx?: FoeFx; fxAll?: boolean; speed?: 'slow' | 'quick'; scale?: 'own' | 'target' }
export const FOE_RULES: Record<string, FoeRule> = {
  attack: { reach: 'front' }, heavy: { reach: 'front', speed: 'slow' }, quick: { reach: 'front', speed: 'quick' },
  cleave: { reach: 'cleave' }, slowcleave: { reach: 'cleave', speed: 'slow' }, double: { reach: 'two' },
  area: { reach: 'all' }, slowarea: { reach: 'all', speed: 'slow' },
  stun: { reach: 'front', fx: 'knock' }, areastun: { reach: 'all', fx: 'knock', fxAll: true },
  weaken: { reach: 'front', fx: 'weak' }, areaweak: { reach: 'all', fx: 'weak', fxAll: true }, mark: { reach: 'front', fx: 'mark' },
  guard: { reach: 'front', fx: 'block' }, wall: { reach: 'front', fx: 'block' }, brace: { reach: 'front', fx: 'brace' }, spikes: { reach: 'front', fx: 'spikes' },
  selfheal: { reach: 'front', fx: 'selfheal' }, heal: { reach: 'front', fx: 'heal' }, ward: { reach: 'front', fx: 'ward' }, rally: { reach: 'front', fx: 'rally' },
  inspire: { reach: 'front', fx: 'inspire' }, empower: { reach: 'front', fx: 'empower' },
  dot: { reach: 'front', fx: 'dot' }, puredot: { reach: 'front', fx: 'dot' }, slowpuredot: { reach: 'front', fx: 'dot', speed: 'slow' }, areadot: { reach: 'all', fx: 'dot', fxAll: true },
  execute: { reach: 'front', scale: 'target' }, berserk: { reach: 'front', scale: 'own' },
};
/** The user key a merc reads a per-user worth by (Rally's and Inspire's `byArch.Merc`, D-1103 point 166). */
export const MERC_USER = 'Merc';
/** An ability by id (absent or unknown: a plain Attack). */
export const abilityOf = (id: string | undefined): FoeAbility => FOE_ABILITIES[id ?? 'attack'] ?? FOE_ABILITIES.attack!;
export const ruleOf = (id: string | undefined): FoeRule => FOE_RULES[id ?? 'attack'] ?? FOE_RULES.attack!;
/**
 * An ability's two parts as shares for a user: [the damage part's (the user's own where the page prices it by user: an archetype, or
 * `Merc`), the second part's (an effect's size, or the next foe's share)].
 */
export function partsOf(id: string | undefined, user?: string): [number, number] {
  const a = abilityOf(id), p0 = (user ? a.byArch?.[user] : undefined) ?? a.parts[0]?.pct ?? Object.values(a.byArch ?? {})[0] ?? 100;
  return [p0 / 100, (a.parts[1]?.pct ?? 0) / 100];
}
/** The ability's cooldown: the normal one, × slowCd for Heavy and the Slow variants, × quickCd for Quick Attack (both sides). */
export const abilityCd = (id: string | undefined): number => {
  const sp = ruleOf(id).speed;
  return P.foes.cooldown * (sp === 'slow' ? P.foes.slowCd : sp === 'quick' ? P.foes.quickCd : 1);
};
/**
 * Foe Archetypes 5b "Dealt to": may ability mod `mod` sit on ability `id`? Quick and Heavy not on Quick Attack, Stunning on
 * single-target abilities only, Weakening not on Weaken or Area Weaken, Strengthening not on Empower or Inspire, Berserking not on
 * Berserk, Executioner not on Execute; every other mod on any.
 */
export function modFits(mod: string, id: string): boolean {
  switch (mod) {
    case 'Quick': case 'Heavy': return id !== 'quick';
    case 'Stunning': return ruleOf(id).reach === 'front';
    case 'Weakening': return id !== 'weaken' && id !== 'areaweak';
    case 'Strengthening': return id !== 'empower' && id !== 'inspire';
    case 'Berserking': return id !== 'berserk';
    case 'Executioner': return id !== 'execute';
    default: return true;
  }
}
