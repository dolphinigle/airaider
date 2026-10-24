// Ability modifiers (E-0007 brainstorm §Mod catalog + §Buff mods, restated by E-0017 migration.md "## Mods", D-0204).
// A mod is data: its family (limit), what it fits, whether it is rare, and how it rewrites the ability (hit / effects / coin / cost).
// The engine rolls how many mods an ability gets from its skill's star (E-0004 halfstar.mjs odds, mercs.md Stars); the AI would pick which
// from an offer of ~10 fitting commons plus each rare that wins its flip (brainstorm, designer); without AI the engine picks at random.
// "more power" = the hit's power and the card's heal / shield power, multiplied (D-0082). Skipped mods: SKIPPED_MODS (NOTES.md).

import type { Ability, DamageType, Effect, Rank, TokenKind } from '../types';
import { P } from '../params';
import { chance, float, shuffle, type RngState } from '../rng';
import { isDamaging, healsTarget } from './abilities';

export interface ModDef {
  name: string;
  family: string;
  limit?: 1;                         // at most one mod of this family on an ability
  rare?: boolean;                    // offered only when it wins its own flip (P-free working: MOD_RARE_FLIP)
  text: string;
  fits: (a: Ability) => boolean;
  apply: (a: Ability) => void;       // mutates the ability copy it is given
}

export const MOD_OFFER = 10;          // commons offered to the picker (brainstorm: "ai should offer like 10")
export const MOD_RARE_FLIP = 0.25;    // working: a fitting rare mod joins the offer on this chance
/** Per skill star: chance (%) of 0/1/2/3/4 mods on an ability; half stars average their neighbours (E-0004 halfstar.mjs WHOLE). */
export const MOD_COUNT_ODDS: Record<number, number[]> = {
  1: [88, 12, 0, 0, 0], 2: [75, 23, 2, 0, 0], 3: [60, 33, 6, 1, 0], 4: [45, 42, 11, 1.98, 0.02], 5: [30, 50, 16, 3.9, 0.1],
};
export function modCountOdds(star: number): number[] {
  const s = Math.min(5, Math.max(1, star));
  if (Number.isInteger(s)) return MOD_COUNT_ODDS[s]!;
  const lo = MOD_COUNT_ODDS[Math.floor(s)]!, hi = MOD_COUNT_ODDS[Math.ceil(s)]!;
  return lo.map((x, i) => (x + hi[i]!) / 2);
}

/** Mods from the catalog left out of the prototype (too complex for a first build, or no rule to hang them on yet). */
export const SKIPPED_MODS: Record<string, string> = {
  'Opening Blow': 'more damage the more HP the target has left: no HitMod for it yet',
  Fresh: 'more power the more HP you have left: no HitMod for it yet',
  Haunted: 'power scaled by your stress: stress is not a Condition yet',
  Serene: 'power scaled by your low stress: as Haunted',
  Comforting: 'healing scaled by the target\'s stress: as Haunted',
  Remedial: 'more healing on an ally with a bad status: heals have no conditional size yet',
  Wild: 'random target: needs targeting randomness in the engine',
  Unsteady: 'random step back or forward: as Wild',
  Unique: 'uses drop one step for massive power: no-doubling rule and use tiers unsettled',
  Splitting: 'damage condenses onto fewer foes: needs per-target redistribution',
  'Splitting (heal)': 'healing skips full-HP allies: as Splitting',
};

// ---------- helpers
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const single = (a: Ability) => (a.target.area ?? 'one') === 'one' && !a.target.withBehind;
const onAlly = (a: Ability) => a.target.side === 'ally';
const isBuff = (a: Ability) => !isDamaging(a) && !healsTarget(a) && a.target.side !== 'foe' && a.effects.some(e => e.k === 'token' || e.k === 'state' || e.k === 'stack');
const statusCard = (a: Ability) => a.effects.some(e => e.k === 'token' || e.k === 'state' || e.k === 'stack' || e.k === 'elementStack');
const coinCard = (a: Ability) => !!a.hit || a.effects.some(e => e.k === 'heal' || e.k === 'shield' || e.k === 'stack');
const tokenOnly = (a: Ability) => !coinCard(a);
const typeless = (a: Ability) => a.hit?.type === 'bloodline' || a.hit?.type === 'anyElement';
function more(a: Ability, x: number): void {
  const m = 1 + x;
  if (a.hit) a.hit = { ...a.hit, power: r3(a.hit.power * m) };
  a.effects = a.effects.map(e => ((e.k === 'heal' || e.k === 'shield') && e.power ? { ...e, power: r3(e.power * m) } : e));
}
function cardPower(a: Ability): number {
  if (a.hit) return a.hit.power * (a.hit.hits ?? 1);
  const h = a.effects.find(e => e.k === 'heal' || e.k === 'shield') as { power?: number } | undefined;
  return h?.power ?? 1;
}
const add = (a: Ability, ...fx: Effect[]) => { a.effects = [...a.effects, ...fx]; };
const selfTok = (token: TokenKind, copies: number): Effect => ({ k: 'token', token, copies, to: 'self' });
const cd = (a: Ability, delta: number) => {
  const c = Math.max(0, (a.cost?.cd ?? 0) + delta), { cd: _old, ...rest } = a.cost ?? {};
  void _old;
  a.cost = c ? { ...rest, cd: c } : rest;
  if (!Object.keys(a.cost).length) delete a.cost;
};
const PLUSABLE = new Set<TokenKind>(['strength', 'weak', 'blessed', 'cursed', 'keen', 'block', 'vulnerable', 'dodge', 'physicalVuln', 'fireVuln', 'frostVuln', 'lightningVuln', 'chaosVuln', 'festering', 'grievous', 'empowered']);
const VULN: Record<DamageType, TokenKind> = { Physical: 'physicalVuln', Fire: 'fireVuln', Frost: 'frostVuln', Lightning: 'lightningVuln', Chaos: 'chaosVuln' };
/** a status the card puts on the foes it attacks (not on its user or allies): what Potent and Lingering strengthen (E-0007 Mod catalog) */
const inflicted = (e: Effect): boolean =>
  (e.k === 'token' || e.k === 'state' || e.k === 'stack' || e.k === 'elementStack') && (!e.to || e.to === 'target' || e.to === 'main' || e.to === 'mainNeighbours');
const inflictsDeep = (fx: Effect[]): boolean => fx.some(e => inflicted(e) || (e.k === 'if' && inflictsDeep([...e.then, ...(e.else ?? [])])) || (e.k === 'onKill' && inflictsDeep(e.then)));
/** E-0007: Potent / Lingering fit a damaging card that inflicts a status ("Lasting / Potent for buffs" rejected) */
const inflictsCard = (a: Ability) => isDamaging(a) && a.target.side === 'foe' && inflictsDeep(a.effects);
/** cooldown-priced mods don't fit limited-use abilities (E-0007, designer) */
const cdPriced = (a: Ability) => a.cost?.usesFight == null && a.cost?.usesQuest == null;
/** rewrite only the statuses the card inflicts; its self-drawbacks and ally buffs stay as they are */
const mapStatus = (fx: Effect[], f: (e: Effect) => Effect): Effect[] => fx.map(e => {
  if (e.k === 'if') return { ...e, then: mapStatus(e.then, f), ...(e.else ? { else: mapStatus(e.else, f) } : {}) };
  if (e.k === 'onKill') return { ...e, then: mapStatus(e.then, f) };
  return inflicted(e) ? f(e) : e;
});

const M: ModDef[] = [];
const mod = (d: ModDef) => { M.push(d); };

// ---------- element (1, damage): converts the damage to that type, + 10% more (only the more if already that type)
for (const [name, type] of [['Fiery', 'Fire'], ['Frosty', 'Frost'], ['Charged', 'Lightning'], ['Dark', 'Chaos'], ['Brutal', 'Physical']] as [string, DamageType][]) {
  mod({ name, family: 'element', limit: 1, text: `the damage becomes ${type}, 10% more`, fits: a => isDamaging(a) && !typeless(a),
    apply: a => { a.hit = { ...a.hit!, type }; more(a, 0.1); } });
}
// ---------- status (damage): adds that stack ⌈10%⌉×3, always lands (migration F29)
for (const [name, stack] of [['Bleeding', 'bleed'], ['Poisoning', 'poison'], ['Burning', 'burn'], ['Chilling', 'chilled'], ['Shocking', 'shocked']] as const) {
  mod({ name, family: 'status', text: `adds ${stack} at 10% of the hit`, fits: isDamaging, apply: a => add(a, { k: 'stack', stack, share: 0.1 }) });
}
// ---------- debuff (1, damage, single target): 50% reduced damage
const debuffs: [string, (a: Ability) => Effect][] = [
  ['Weak', () => ({ k: 'token', token: 'weak', copies: 2 })], ['Vulnerable', () => ({ k: 'token', token: 'vulnerable', copies: 2 })],
  ['Cursed', () => ({ k: 'token', token: 'cursed', copies: 2 })], ['Slow', () => ({ k: 'token', token: 'slow', copies: 2 })],
  ['Festering', () => ({ k: 'token', token: 'festering', copies: 2 })], ['Marked', () => ({ k: 'state', state: 'marked', turns: 2 })],
  ['Type Vulnerability', a => ({ k: 'token', token: VULN[(typeless(a) ? 'Physical' : a.hit!.type) as DamageType], copies: 2 })],
];
for (const [what, fx] of debuffs) {
  mod({ name: `Debuffing: ${what}`, family: 'debuff', limit: 1, text: `inflicts ${what}; 50% reduced damage`, fits: a => isDamaging(a) && single(a),
    apply: a => { add(a, fx(a)); more(a, -0.5); } });
}
mod({ name: 'Heavy', family: 'debuff', limit: 1, rare: true, text: 'knocks the target back 1 rank; 50% reduced damage', fits: a => isDamaging(a) && single(a),
  apply: a => { add(a, { k: 'push', n: 1 }); more(a, -0.5); } });
mod({ name: 'Stunning', family: 'debuff', limit: 1, text: 'Stun; 50% reduced damage; +1 cd on a 0-cd ability', fits: a => isDamaging(a) && single(a),
  apply: a => { add(a, { k: 'token', token: 'stun', copies: 1 }); more(a, -0.5); if (!a.cost?.cd) cd(a, 1); } });
// ---------- ally buff (1, heal or buff, single ally): reduced power 50% on heals (brainstorm, mirroring debuffs)
for (const [name, fx] of [['Hastening', { k: 'token', token: 'haste', copies: 2 }], ['Emboldening', { k: 'token', token: 'strength', copies: 1 }], ['Blessed', { k: 'token', token: 'blessed', copies: 1 }]] as [string, Effect][]) {
  mod({ name, family: 'allyBuff', limit: 1, text: `the target also gains ${name === 'Blessed' ? 'Blessed' : name.replace('ing', '')}`, fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
    apply: a => { add(a, fx); if (healsTarget(a)) more(a, -0.5); } });
}
// ---------- self buff (1)
mod({ name: 'Swift', family: 'selfBuff', limit: 1, text: 'you gain 2 Haste', fits: a => isDamaging(a) || healsTarget(a) || isBuff(a), apply: a => add(a, selfTok('haste', 2)) });
// ---------- cure (1, heal or buff, single ally): 50% reduced healing
mod({ name: 'Purifying', family: 'cure', limit: 1, text: 'removes every bad status from the target; 50% reduced healing', fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'cleanse', what: 'all' }); if (healsTarget(a)) more(a, -0.5); } });
// ---------- sustain
mod({ name: 'Guarding', family: 'sustain', text: 'a shield worth 10% of the damage or healing', fits: a => isDamaging(a) || healsTarget(a) || isBuff(a),
  apply: a => add(a, { k: 'shield', power: r3(0.1 * cardPower(a)), to: isDamaging(a) || a.target.side === 'self' ? 'self' : 'target' }) });
mod({ name: 'Vampiric', family: 'sustain', rare: true, text: 'you heal 10% of the damage dealt', fits: isDamaging, apply: a => add(a, { k: 'leechHit', share: 0.1 }) });
mod({ name: 'Empathic', family: 'sustain', rare: true, text: 'you also heal 30% of it', fits: a => healsTarget(a) && a.target.side !== 'self',
  apply: a => add(a, { k: 'heal', power: r3(0.3 * cardPower(a)), to: 'self' }) });
mod({ name: 'Overflow', family: 'sustain', rare: true, text: '30% of healing past full HP becomes a shield', fits: healsTarget,
  apply: a => { a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, overflowShield: 0.3 } : e)); } });
mod({ name: 'Mending', family: 'sustain', text: 'the target also heals 20%', fits: a => isBuff(a) && onAlly(a), apply: a => add(a, { k: 'heal', power: 0.2 }) });
// ---------- over time: part of the heal becomes a Regen instance (count 3), more in total
mod({ name: 'Regenerating', family: 'overTime', text: 'part of the heal comes later as Regen, more in total', fits: a => (healsTarget(a) || isBuff(a)) && a.target.side !== 'foe',
  apply: a => { if (healsTarget(a)) more(a, -0.3); add(a, { k: 'stack', stack: 'regen', of: 'heal100' }); } });
// ---------- self-move (1): +10% more power
mod({ name: 'Advancing', family: 'selfMove', limit: 1, text: 'you step forward 1 rank; 10% more power', fits: a => !a.from.every(r => r === 1),
  apply: a => { add(a, { k: 'step', dir: 1, n: 1 }); more(a, 0.1); } });
mod({ name: 'Retreating', family: 'selfMove', limit: 1, text: 'you step back 1 rank; 10% more power', fits: a => !a.from.every(r => r === 4),
  apply: a => { add(a, { k: 'step', dir: -1, n: 1 }); more(a, 0.1); } });
// ---------- target move (1, heal or buff, single ally): +10% more power
mod({ name: 'Rallying', family: 'targetMove', limit: 1, text: 'the ally steps forward 1 rank; 10% more power', fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'allyStep', dir: 1 }); more(a, 0.1); } });
mod({ name: 'Sheltering', family: 'targetMove', limit: 1, text: 'the ally steps back 1 rank; 10% more power', fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'allyStep', dir: -1 }); more(a, 0.1); } });
// ---------- reach
mod({ name: 'Reaching', family: 'reach', text: 'reaches 1 rank further', fits: a => !!a.target.ranks && a.target.ranks.length < 4 && Math.max(...a.target.ranks) < 4 && !a.target.pick && a.target.area !== 'all',
  apply: a => { const r = a.target.ranks!; a.target = { ...a.target, ranks: [...r, (Math.max(...r) + 1) as Rank] }; } });
mod({ name: 'Footwork', family: 'reach', text: 'usable from 1 more rank', fits: a => a.from.length < 4,
  apply: a => { const hi = Math.max(...a.from), lo = Math.min(...a.from); a.from = [...a.from, (hi < 4 ? hi + 1 : lo - 1) as Rank].sort() as Rank[]; } });
// ---------- scaling (smooth, never a threshold)
mod({ name: 'Executing', family: 'scaling', text: 'up to 30% more the more HP the target has lost', fits: isDamaging,
  apply: a => { a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'execute', upTo: 0.3 }] }; } });
mod({ name: 'Triage', family: 'scaling', text: 'up to 30% more healing the more HP the target has lost', fits: healsTarget,
  apply: a => { a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, triage: (e.triage ?? 0) + 0.3 } : e)); } });
mod({ name: 'Desperate', family: 'scaling', text: 'up to 30% more power the more HP you have lost', fits: a => isDamaging(a) || healsTarget(a),
  apply: a => {
    if (a.hit) a.hit = { ...a.hit, mods: [...(a.hit.mods ?? []), { k: 'desperate', upTo: 0.3 }] };
    a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, desperate: (e.desperate ?? 0) + 0.3 } : e));
  } });
// ---------- condition
mod({ name: 'Opportunist', family: 'condition', text: '15% more damage on a foe with any status', fits: isDamaging,
  apply: a => { a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'moreVs', cond: { k: 'targetHas', status: 'any' }, more: 0.15 }] }; } });
mod({ name: 'Crushing', family: 'condition', text: '20% more damage against a shielded foe', fits: isDamaging,
  apply: a => { a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'moreVs', cond: { k: 'targetShielded' }, more: 0.2 }] }; } });
// ---------- coins (coin mods also fit token-only cards: there they add land %)
mod({ name: 'Lucky', family: 'coins', text: '+5 points heads chance (token-only: +5% land)', fits: a => coinCard(a) || statusCard(a),
  apply: a => { a.coin = { ...a.coin, ...(tokenOnly(a) ? { land: (a.coin?.land ?? 0) + 0.05 } : { heads: (a.coin?.heads ?? 0) + 0.05 }) }; } });
mod({ name: 'Consistent', family: 'coins', text: 'rerolls a bad flip once (token-only: +10% land, F26)', fits: a => coinCard(a) || statusCard(a),
  apply: a => { a.coin = { ...a.coin, ...(tokenOnly(a) ? { land: (a.coin?.land ?? 0) + 0.1 } : { reroll: true }) }; } });
mod({ name: 'Gamble', family: 'coins', text: 'all heads or all tails; 10% more power (F27)', fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { a.coin = { ...a.coin, gamble: true }; more(a, 0.1); } });
// ---------- double-edged
mod({ name: 'Reckless', family: 'doubleEdged', text: '15% more power; 1 Vulnerable on you (F28)', fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.15); add(a, selfTok('vulnerable', 1)); } });
mod({ name: 'Ponderous', family: 'doubleEdged', rare: true, text: '20% more power; 1 Slow on you', fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.2); add(a, selfTok('slow', 1)); } });
mod({ name: 'Fraught', family: 'doubleEdged', rare: true, text: '20% more power; you gain 5 stress', fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.2); add(a, { k: 'stress', n: P.stressLittle, to: 'self' }); } });
mod({ name: 'Blood Price', family: 'doubleEdged', rare: true, text: 'costs 10% of your HP; 20% more damage', fits: isDamaging,
  apply: a => { more(a, 0.2); a.cost = { ...a.cost, hpShare: r3((a.cost?.hpShare ?? 0) + 0.1) }; } });
mod({ name: 'Transfusion', family: 'doubleEdged', rare: true, text: 'costs 10% of your HP; 20% more healing', fits: a => healsTarget(a) && a.target.side !== 'self',
  apply: a => { more(a, 0.2); a.cost = { ...a.cost, hpShare: r3((a.cost?.hpShare ?? 0) + 0.1) }; } });
// ---------- other
mod({ name: 'Double Strike', family: 'other', text: '15% chance to fire again (Echo on non-attacks)', fits: () => true,
  apply: a => { a.coin = { ...a.coin, repeatChance: 0.15 }; } });
mod({ name: 'Soothing', family: 'other', rare: true, text: 'you lose 5 stress', fits: () => true, apply: a => add(a, { k: 'stress', n: -P.stressLittle, to: 'self' }) });
mod({ name: 'Calming', family: 'other', rare: true, text: 'the target loses 5 stress', fits: a => onAlly(a) && (healsTarget(a) || isBuff(a)), apply: a => add(a, { k: 'stress', n: -P.stressLittle }) });
// ---------- conditional
mod({ name: 'Quick', family: 'conditional', text: '−1 cooldown', fits: a => (a.cost?.cd ?? 0) >= 1, apply: a => cd(a, -1) });
mod({ name: 'Measured', family: 'conditional', text: '30% more power; +1 cooldown', fits: a => (a.cost?.cd ?? 0) >= 1 && cdPriced(a) && (isDamaging(a) || healsTarget(a)),
  apply: a => { more(a, 0.3); cd(a, 1); } });
mod({ name: 'Composed', family: 'conditional', text: 'softens its self-drawback (drops the Vulnerable)',
  fits: a => a.effects.filter(e => e.k === 'token' && e.to === 'self' && (e.token === 'slow' || e.token === 'vulnerable')).length >= 2,
  apply: a => { a.effects = a.effects.filter(e => !(e.k === 'token' && e.to === 'self' && e.token === 'vulnerable')); } });
mod({ name: 'Potent', family: 'conditional', text: 'the statuses it inflicts are stronger: stacks ×1.5, tokens + tier (else +1 copy), states +1 turn', fits: inflictsCard,
  apply: a => {
    a.effects = mapStatus(a.effects, e => {
      if (e.k === 'stack') return { ...e, share: r3((e.share ?? (e.stack === 'regen' ? P.regenShare : e.stack === 'shocked' ? P.shockedShare : P.dotShare)) * 1.5) };
      if (e.k === 'elementStack') return { ...e, share: r3((e.share ?? P.dotShare) * 1.5) };
      if (e.k === 'token') return PLUSABLE.has(e.token) && !e.plus ? { ...e, plus: true } : { ...e, copies: (e.copies ?? 1) + 1 };
      if (e.k === 'state') return e.potency != null ? { ...e, potency: r3(e.potency * 1.5) } : { ...e, turns: (e.turns ?? 2) + 1 };
      return e;
    });
  } });
mod({ name: 'Lingering', family: 'conditional', rare: true, text: 'the statuses it inflicts +1 count / copy / turn; +2 cooldown', fits: a => inflictsCard(a) && cdPriced(a),
  apply: a => {
    a.effects = mapStatus(a.effects, e => {
      if (e.k === 'stack' && e.stack !== 'shocked') return { ...e, count: (e.count ?? P.dotCount) + 1 };
      if (e.k === 'token') return { ...e, copies: (e.copies ?? 1) + 1 };
      if (e.k === 'state') return { ...e, turns: (e.turns ?? 2) + 1 };
      return e;
    });
    cd(a, 2);
  } });
mod({ name: 'Well-stocked', family: 'conditional', rare: true, text: '+1 use', fits: a => a.cost?.usesFight != null || a.cost?.usesQuest != null,
  apply: a => { a.cost = { ...a.cost, ...(a.cost!.usesQuest != null ? { usesQuest: a.cost!.usesQuest + 1 } : {}), ...(a.cost!.usesFight != null ? { usesFight: a.cost!.usesFight + 1 } : {}) }; } });
// ---------- Bless mods (brainstorm §Buff mods)
const blesses = (a: Ability) => a.effects.some(e => e.k === 'token' && e.token === 'blessed' && e.to !== 'self');
mod({ name: 'Lasting', family: 'bless', rare: true, text: '+1 Blessed copy; +2 cooldown', fits: a => blesses(a) && cdPriced(a),
  apply: a => { a.effects = a.effects.map(e => (e.k === 'token' && e.token === 'blessed' ? { ...e, copies: Math.min(P.tokenCap, (e.copies ?? 1) + 1) } : e)); cd(a, 2); } });
mod({ name: 'Self-blessing', family: 'bless', rare: true, text: 'you gain the same Blessed copies; +2 cooldown', fits: a => blesses(a) && cdPriced(a) && a.target.side !== 'self',
  apply: a => { const b = a.effects.find(e => e.k === 'token' && e.token === 'blessed') as Extract<Effect, { k: 'token' }>; add(a, { ...b, to: 'self' }); cd(a, 2); } });

/** Every ability mod by name. */
export const ABILITY_MODS: Record<string, ModDef> = Object.fromEntries(M.map(m => [m.name, m]));

export const modsFitting = (a: Ability): ModDef[] => M.filter(m => m.fits(a));

/**
 * The engine's stand-in for the AI pick: an offer of ~10 fitting commons + rares that win their flip, then `n` picked at random within family limits.
 * `zeroCd`: the card must stay 0-cooldown (a weapon or magic skill's first ability, D-0104), so cooldown-adding mods don't fit it.
 */
export function rollMods(rng: RngState, a: Ability, n: number, o: { zeroCd?: boolean } = {}): string[] {
  if (n <= 0) return [];
  const fit = modsFitting(a).filter(m => !o.zeroCd || !applyMods(a, [m.name]).cost?.cd);
  const offer = [...shuffle(rng, fit.filter(m => !m.rare)).slice(0, MOD_OFFER), ...fit.filter(m => m.rare && chance(rng, MOD_RARE_FLIP))];
  const out: ModDef[] = [];
  for (const m of shuffle(rng, offer)) {
    if (out.length >= n) break;
    if (m.limit && out.some(x => x.family === m.family)) continue;
    // later mods must still fit the card as rewritten so far
    const probe = applyMods(a, out.map(x => x.name));
    if (!m.fits(probe)) continue;
    if (o.zeroCd && applyMods(probe, [m.name]).cost?.cd) continue;
    out.push(m);
  }
  return out.map(m => m.name);
}

/** How many mods an ability of a skill at this star gets (E-0004 odds). */
export function rollModCount(rng: RngState, skillStar: number): number {
  const odds = modCountOdds(skillStar), total = odds.reduce((s, x) => s + x, 0);
  let x = float(rng) * total;
  for (let i = 0; i < odds.length; i++) { x -= odds[i]!; if (x < 0) return i; }
  return 0;
}

/** A copy of the ability with these mods applied, in order, and their names in `mods`. */
export function applyMods(base: Ability, names: string[]): Ability {
  const a = JSON.parse(JSON.stringify(base)) as Ability;
  for (const n of names) {
    const m = ABILITY_MODS[n];
    if (!m) throw new Error('no ability mod ' + n);
    m.apply(a);
  }
  if (names.length) a.mods = [...(base.mods ?? []), ...names];
  return a;
}
