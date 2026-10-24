// Run-time passives the fight reads: foe mods (D-0206), family twists, merc traits, injuries (quests.md).
// The data port's unitHooks (src/engine/data/hooks.ts) is the real resolver; it is plugged in with setHooksResolver.
// Until then, defaultHooks covers the D-0206 run-time mods and the 12 injuries from params.ts.
// Build-time mod effects (Hulking HP, Armored / Spellproof Defense, Stubborn, Immovable, Hasted speed, Deadly crit, Relentless
// actions) are baked into the Unit by the pack builder and never applied here.

import { P } from '../params';
import type { UnitHooks } from '../data/hooks';
import type { Stat, Unit } from '../types';

export type { UnitHooks };

function modTier(u: Unit, name: string): 0 | 1 | 2 {
  for (const m of u.mods ?? []) { if (m === name) return 1; if (m === name + '+') return 2; }
  return 0;
}
const mv = (u: Unit, name: string): number => { const t = modTier(u, name); return t ? P.mods[name]![t - 1]! : 0; };

export function defaultHooks(u: Unit): UnitHooks {
  const h: UnitHooks = {};
  if (u.side === 'foe') {
    if (mv(u, 'Brutal')) h.moreDamage = mv(u, 'Brutal');
    if (mv(u, 'Enraged')) h.moreBelowHalf = mv(u, 'Enraged');
    if (mv(u, 'Murky')) h.headsAgainst = -mv(u, 'Murky');
    const hx = modTier(u, 'Hexing');
    if (hx) h.onHitTokens = [{ token: 'cursed', plus: hx === 2, copies: 1 }];
    if (modTier(u, 'Piercing')) h.piercing = true;
    if (modTier(u, 'Knocking')) h.knocking = true;
    if (mv(u, 'Riposting')) h.riposteShare = mv(u, 'Riposting');
    if (modTier(u, 'Unshakable')) h.unstunnable = true;
    if (mv(u, 'Commander') || mv(u, 'Ominous')) h.aura = { more: mv(u, 'Commander') || undefined, heads: mv(u, 'Ominous') ? -mv(u, 'Ominous') : undefined };
    if (mv(u, 'Dreadful')) h.onHitStress = mv(u, 'Dreadful');
    if (mv(u, 'Shielded')) h.startShieldShare = mv(u, 'Shielded');
    const st: NonNullable<UnitHooks['startTokens']> = [];
    const tier = (n: string): 0 | 1 | 2 => modTier(u, n);
    if (tier('Elusive')) st.push({ token: 'dodge', plus: tier('Elusive') === 2, copies: 1 });
    if (tier('Bracing')) st.push({ token: 'block', plus: tier('Bracing') === 2, copies: 1 });
    if (tier('Primed')) st.push({ token: 'strength', plus: tier('Primed') === 2, copies: 1 });
    if (tier('Sealed')) st.push({ token: 'ward', copies: tier('Sealed') });
    if (tier('Echoing')) st.push({ token: 'echo', copies: tier('Echoing') });
    if (st.length) h.startTokens = st;
  }
  const I = P.injury;
  for (const name of u.injuries) {
    const s = I.statLoss[name];
    if (s) h.statDelta = { ...h.statDelta, [s[0]]: (h.statDelta?.[s[0] as Stat] ?? 0) - s[1] };
    if (name === 'Broken Arm') h.incWeaponDamage = (h.incWeaponDamage ?? 0) - I.brokenArm;
    if (name === 'Cracked Ribs') h.maxHpInc = (h.maxHpInc ?? 0) - I.crackedRibs;
    if (name === 'Twisted Ankle') h.speedCoins = (h.speedCoins ?? 0) - I.twistedAnkle;
    if (name === 'Deep Gash') h.startStacks = [...(h.startStacks ?? []), { stack: 'bleed', potencyShare: I.deepGashShare, count: P.dotCount }];
    if (name === 'Fever') h.stressTakenInc = (h.stressTakenInc ?? 0) + I.fever;
    if (name === 'Bad Back') h.incHealReceived = (h.incHealReceived ?? 0) - I.badBack;
    if (name === 'Shaken') h.startStress = (h.startStress ?? 0) + I.shaken;
  }
  return h;
}

let resolver: (u: Unit) => UnitHooks = defaultHooks;
export const setHooksResolver = (fn: (u: Unit) => UnitHooks): void => { resolver = fn; };
export const H = (u: Unit): UnitHooks => resolver(u);
