// The kit mod pool (equipment.md "The mod pool", D-0138 → D-0197, D-0139 → D-0197, D-0143, D-0144): material traits (concepts) and
// the mods each trait leans toward. Positive only; sizes are equipment.md's working numbers. Each mod is a set of run-time hooks
// (data/hooks.ts merges a merc's worn kit like a trait). A mod only rolls on a merc it fits (a Fire mod needs a Fire attack).
// Mods with no rule to hang them on yet are left out of the pool (listed in NOTES.md Step 3).

import type { Ability, DamageType } from '../types';
import type { UnitHooks } from './hooks';

export interface FitInfo { types: Set<DamageType>; heals: boolean; shields: boolean; cd: boolean; multi: boolean; damaging: boolean }
export interface KitModDef { id: string; trait: string; text: string; hooks: UnitHooks; fits?: (f: FitInfo) => boolean; skill?: boolean }

export const MATERIAL_TRAITS = ['Heavy', 'Lightweight', 'Arcane', 'Ornate', 'Sturdy', 'Lucky', 'Sharp', 'Fiery', 'Shocking', 'Frozen', 'Tainted',
  'Inflexible', 'Masterwork', 'Healing', 'Protective', 'Serene', 'Fluffy', 'Flexible', 'Translucent', 'Hardened', 'Warded'];
export const TRAIT_EMOJI: Record<string, string> = {
  Heavy: '🏋', Lightweight: '🪶', Arcane: '🔮', Ornate: '💎', Sturdy: '🪨', Lucky: '🍀', Sharp: '🔪', Fiery: '🔥', Shocking: '⚡', Frozen: '❄', Tainted: '☠',
  Inflexible: '🗿', Masterwork: '⚒', Healing: '💚', Protective: '🛡', Serene: '🧘', Fluffy: '🐑', Flexible: '🤸', Translucent: '👻', Hardened: '🧱', Warded: '🔰',
};

const M: KitModDef[] = [];
const mod = (trait: string, id: string, text: string, hooks: UnitHooks, o: Partial<KitModDef> = {}): void => { M.push({ id, trait, text, hooks, ...o }); };
const deals = (t: DamageType) => (f: FitInfo): boolean => f.types.has(t);
const dmg = (f: FitInfo): boolean => f.damaging;

mod('Heavy', 'str1', '+1 STR', { statDelta: { STR: 1 } });
mod('Heavy', 'dmg10', '10% increased damage', { incDamage: 0.1 }, { fits: dmg });
mod('Lightweight', 'dex1', '+1 DEX', { statDelta: { DEX: 1 } });
mod('Lightweight', 'speed1', '+1 speed coin', { speedCoins: 1 });
mod('Arcane', 'int1', '+1 INT', { statDelta: { INT: 1 } });
mod('Arcane', 'xp10', '10% increased XP', { xpInc: 0.1 });
mod('Ornate', 'cha1', '+1 CHA', { statDelta: { CHA: 1 } });
mod('Ornate', 'gold10', '10% increased quest gold', { questGoldInc: 0.1 });
mod('Sturdy', 'con1', '+1 CON', { statDelta: { CON: 1 } });
mod('Sturdy', 'hp10', '10% increased max HP', { maxHpInc: 0.1 });
mod('Lucky', 'luk1', '+1 LUK', { statDelta: { LUK: 1 } });
mod('Lucky', 'heads1', '+1% heads chance', { heads: 0.01 });
for (const [trait, t] of [['Sharp', 'Physical'], ['Fiery', 'Fire'], ['Shocking', 'Lightning'], ['Frozen', 'Frost'], ['Tainted', 'Chaos']] as [string, DamageType][]) {
  mod(trait, `type${t}`, `15% increased ${t} damage`, { incDamageType: { [t]: 0.15 } }, { fits: deals(t) });
}
mod('Inflexible', 'all5', '5% increased damage, healing and shields', { incDamage: 0.05, incHealGiven: 0.05, incShieldGiven: 0.05 });
mod('Inflexible', 'zero15', '15% increased damage with 0-cooldown abilities', { incZeroCd: 0.15 }, { fits: dmg });
mod('Inflexible', 'cd15', '15% increased damage with cooldown abilities', { incCd: 0.15 }, { fits: f => f.cd });
mod('Inflexible', 'multi15', '15% increased damage with abilities that hit more than one foe', { incMulti: 0.15 }, { fits: f => f.multi });
mod('Inflexible', 'debuffed15', '15% increased damage against debuffed foes', { incVs: [{ cond: { k: 'targetHas', status: 'bad' }, inc: 0.15 }] }, { fits: dmg });
mod('Inflexible', 'boss15', '15% increased damage against bosses', { incVs: [{ cond: { k: 'targetIsBoss' }, inc: 0.15 }] }, { fits: dmg });
mod('Inflexible', 'shielded15', '15% increased damage against shielded foes', { incVs: [{ cond: { k: 'targetShielded' }, inc: 0.15 }] }, { fits: dmg });
mod('Inflexible', 'full20', '20% increased damage at full HP', { incDamageFullHp: 0.2 }, { fits: dmg });
mod('Inflexible', 'lost30', 'up to 30% increased damage, the more HP you have lost', { incDamageByHpLost: 0.3 }, { fits: dmg });
mod('Inflexible', 'round25', '25% increased damage in round 1', { incVs: [{ cond: { k: 'round', max: 1 }, inc: 0.25 }] }, { fits: dmg });
mod('Masterwork', 'crit5', '5% crit chance', { crit: 0.05 }, { fits: dmg });
mod('Masterwork', 'critLow5', '+5% crit chance below 50% HP', { critBelowHalf: 0.05 }, { fits: dmg });
mod('Masterwork', 'skill2', '+2 to one skill', {}, { skill: true });
mod('Masterwork', 'cap2', '+2 max coins (raises the kit cap)', { kitCap: 2 });
mod('Healing', 'heal15', '15% increased healing', { incHealGiven: 0.15 }, { fits: f => f.heals });
mod('Healing', 'hs10', '10% increased healing and shields', { incHealGiven: 0.1, incShieldGiven: 0.1 }, { fits: f => f.heals || f.shields });
mod('Healing', 'recv15', '15% increased healing and shields received', { incHealReceived: 0.15, incShieldReceived: 0.15 });
mod('Protective', 'shield15', '15% increased shields', { incShieldGiven: 0.15 }, { fits: f => f.shields });
mod('Protective', 'startShield', 'a 10% max HP shield at fight start', { startShieldShare: 0.1 });
mod('Serene', 'stress15', '15% less stress taken', { stressTakenMore: -0.15 });
mod('Fluffy', 'rest20', '20% more stress removed at the Tavern and when resting', { restMore: 0.2, tavernMore: 0.2 });
mod('Flexible', 'speedR1', '+3 speed coins in round 1', { speedCoinsRound1: 3 });
mod('Flexible', 'speedLow', '+1 speed coin below 50% HP', { speedCoinsBelowHalf: 1 });
mod('Flexible', 'cdSkip', '10% chance an ability skips its cooldown', { cdSkip: 0.1 }, { fits: f => f.cd });
mod('Flexible', 'goodTok', 'one random good token at fight start', { startRandomGood: 1 });
mod('Translucent', 'dodge1', '+1 Dodge at fight start', { startTokens: [{ token: 'dodge', copies: 1 }] });
mod('Hardened', 'less5', '5% less damage taken', { lessDamageTaken: 0.05 });
mod('Warded', 'debuff10', '+10% Debuff resistance', { resistAdd: { debuff: 0.1 } });
mod('Warded', 'dot20', '+20% DoT resistance', { resistAdd: { dot: 0.2 } });
mod('Warded', 'stun20', '+20% Stun resistance', { resistAdd: { stun: 0.2 } });

export const KIT_MODS: Record<string, KitModDef> = Object.fromEntries(M.map(m => [m.id, m]));
export const KIT_MOD_LIST: readonly KitModDef[] = M;

/** what a merc can use: damage types, heals, shields, cooldown and multi-target attacks over every ability it has or will reveal */
export function fitInfo(abs: Ability[], bloodline: DamageType | null): FitInfo {
  const f: FitInfo = { types: new Set(), heals: false, shields: false, cd: false, multi: false, damaging: false };
  for (const a of abs) {
    const fx = [...a.effects, ...(a.rider?.effects ?? [])];
    if (fx.some(e => e.k === 'heal')) f.heals = true;
    if (fx.some(e => e.k === 'shield')) f.shields = true;
    if (a.hit && a.target.side === 'foe') {
      f.damaging = true;
      if (a.hit.type === 'anyElement') for (const t of ['Fire', 'Frost', 'Lightning'] as DamageType[]) f.types.add(t);
      else { const t = a.hit.type === 'bloodline' ? bloodline : a.hit.type; if (t) f.types.add(t); }
      if (a.cost?.cd) f.cd = true;
      if (a.target.area && a.target.area !== 'one') f.multi = true;
    }
  }
  return f;
}

/** a mod's text on a kit ("+2 Shooting" for the skill mod) */
export const kitModText = (m: { id: string; skill?: string }): string => (m.skill ? `+2 ${m.skill}` : KIT_MODS[m.id]?.text ?? m.id);
