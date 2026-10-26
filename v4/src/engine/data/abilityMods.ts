// Ability modifiers (E-0007 brainstorm §Mod catalog + §Buff mods, restated by E-0017 migration.md "## Mods", D-0204).
// A mod is data: its family (limit), what it fits, whether it is rare, and how it rewrites the ability (hit / effects / coin / cost).
// The engine rolls how many mods an ability gets from its skill's star (E-0004 halfstar.mjs odds, mercs.md Stars) and an offer of count + 3
// fitting names (rares only on their flip); the AI picks which in its battle skill's call (D-0279); without AI the engine picks at random.
// "more power" = the hit's power and the card's heal / shield power, multiplied (D-0082). Skipped mods: SKIPPED_MODS (NOTES.md).

import type { Ability, DamageType, Effect, Rank, TokenKind } from '../types';
import { P } from '../params';
import { chance, float, shuffle, type RngState } from '../rng';
import { VS_MORE, ability, isDamaging, healsTarget } from './abilities';
import { ELEMENT_STACK, STATUS_WORD } from '../fight/core';

export interface ModDef {
  name: string;
  family: string;
  limit?: 1;                         // at most one mod of this family on an ability
  rare?: boolean;                    // offered only when it wins its own flip (P-free working: MOD_RARE_FLIP)
  /** what it changes on this card, in a player's words (D-0219); `b` is the card before this mod */
  text: (b: Ability) => string;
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
  Wild: "random target: the engine has it now (D-0281 pick 'random', priced on cards), no mod rule for it yet",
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

// ---------- mod words (D-0219): what the mod changes on this card, in a player's words, with its numbers. `b` is the card before the mod.
const pcw = (x: number) => `${Math.round(x * 100)}%`;
const what = (b: Ability) => (isDamaging(b) ? 'damage' : healsTarget(b) ? 'healing' : b.effects.some(e => e.k === 'shield') ? 'shielding' : 'power');
const moreW = (b: Ability, x: number) => `${pcw(x)} more ${what(b)}`;
const lessW = (b: Ability, x: number) => `${pcw(x)} less ${what(b)}`;
const halfW = (b: Ability) => `half ${what(b)}`;
const cdW = (b: Ability, d: number) => { const o = b.cost?.cd ?? 0, n = Math.max(0, o + d); return o ? `cooldown ${o} → ${n}` : `adds a ${n}-round cooldown`; };
const n2 = (n: number, name: string) => `${n} ${name}`;
/** who the card's ally part lands on: "you", "the ally", "each ally" */
const allyW = (b: Ability) => (b.target.side === 'self' ? 'you' : (b.target.area ?? 'one') !== 'one' ? 'each ally' : 'the ally');
const gainsW = (b: Ability) => (allyW(b) === 'you' ? 'you gain' : `${allyW(b)} gains`);
const elemName = (b: Ability) => { const t = b.hit?.type; return t && t in ELEMENT_STACK ? STATUS_WORD[ELEMENT_STACK[t as DamageType]] : 'its element\'s status'; };
const inflictedFx = (fx: Effect[]): Effect[] => fx.flatMap(e => (e.k === 'if' ? inflictedFx([...e.then, ...(e.else ?? [])]) : e.k === 'onKill' ? inflictedFx(e.then) : inflicted(e) ? [e] : []));
/** each status the card inflicts, how a mod changes it: "Bleed 50% stronger", "Weak → Weak+" (deduped, in card order) */
const statusChanges = (b: Ability, f: (e: Effect) => string): string => [...new Set(inflictedFx(b.effects).map(f).filter(Boolean))].join(', ');
/** a status mod in words: the status it adds whatever the card's element (designer 2026-10-25); its potency flips its own share of the coins (D-0255) */
const stackW = (stack: 'bleed' | 'poison' | 'burn' | 'chilled' | 'shocked', share: number) => {
  const of = `${pcw(share)} of the coins`;
  if (stack === 'chilled') return `also inflicts Chilled: the target's next ${P.dotCount} attacks deal less, by ${of}`;
  if (stack === 'shocked') return `also inflicts Shocked: the next direct hit the target takes deals more, by ${of}`;
  return `also inflicts ${STATUS_WORD[stack]}: ${of} each turn, ${P.dotCount} turns`;
};

// ---------- element (1, damage): converts the damage to that type, + 10% more (only the more if already that type)
for (const [name, type] of [['Fire', 'Fire'], ['Ice', 'Frost'], ['Lightning', 'Lightning'], ['Chaos', 'Chaos'], ['Physical', 'Physical']] as [string, DamageType][]) {
  mod({ name, family: 'element', limit: 1, text: b => (b.hit?.type === type ? `10% more damage (already ${type})` : `deals ${type} instead of ${b.hit?.type ?? 'its type'}; 10% more damage`),
    fits: a => isDamaging(a) && !typeless(a),
    apply: a => { a.hit = { ...a.hit!, type }; more(a, 0.1); } });
}
// ---------- status (damage): adds that stack (merc: 10% of the coins, D-0255)×3 whatever the card's element (a Bleeding mod on a Fire card still bleeds), always lands (migration F29)
for (const [name, stack] of [['Bleeding', 'bleed'], ['Poisoning', 'poison'], ['Burning', 'burn'], ['Chilling', 'chilled'], ['Shocking', 'shocked']] as const) {
  mod({ name, family: 'status', text: () => stackW(stack, 0.1), fits: isDamaging, apply: a => add(a, { k: 'stack', stack, share: 0.1 }) });
}
// D-0232: a mod is worth about +10 points (D-0221 budget); one that adds an effect pays its price back minus those 10, as less damage or
// healing (rounded to tens); Haste, Slow and Marked are free, and so is a foe knock-back (designer). [label, effect, words, the share of damage it pays]
// ---------- debuff (1, damage, single target): [mod name, effect, words, the share of damage it pays]
const debuffs: [string, (a: Ability) => Effect, (a: Ability) => string, number][] = [
  ['Weakening', () => ({ k: 'token', token: 'weak', copies: 1 }), () => '1 Weak', 0.3], ['Exposing', () => ({ k: 'token', token: 'vulnerable', copies: 1 }), () => '1 Vulnerable', 0.3],
  ['Cursing', () => ({ k: 'token', token: 'cursed', copies: 1 }), () => '1 Cursed', 0.3], ['Slowing', () => ({ k: 'token', token: 'slow', copies: 2 }), () => n2(2, 'Slow'), 0],
  ['Festering', () => ({ k: 'token', token: 'festering', copies: 1 }), () => '1 Festering', 0.2], ['Marking', () => ({ k: 'state', state: 'marked', turns: 1 }), () => 'Marked for 1 turn', 0],
  ['Sundering', a => ({ k: 'token', token: VULN[(typeless(a) ? 'Physical' : a.hit!.type) as DamageType], copies: 1 }),
    a => `1 ${STATUS_WORD[VULN[(typeless(a) ? 'Physical' : a.hit!.type) as DamageType]]}`, 0.2],
];
for (const [name, fx, says, pay] of debuffs) {
  mod({ name, family: 'debuff', limit: 1, text: b => `also inflicts ${says(b)}${pay ? `; ${lessW(b, pay)}` : ''}`, fits: a => isDamaging(a) && single(a),
    apply: a => { add(a, fx(a)); if (pay) more(a, -pay); } });
}
mod({ name: 'Knockback', family: 'debuff', limit: 1, rare: true, text: () => 'knocks the target back 1 rank', fits: a => isDamaging(a) && single(a),
  apply: a => { add(a, { k: 'push', n: 1 }); } });
mod({ name: 'Stunning', family: 'debuff', limit: 1, text: b => `stuns the target (it skips its next turn); ${b.cost?.cd ? lessW(b, 0.5) : `${lessW(b, 0.4)}; ${cdW(b, 1)}`}`, fits: a => isDamaging(a) && single(a),
  apply: a => { add(a, { k: 'token', token: 'stun', copies: 1 }); if (a.cost?.cd) more(a, -0.5); else { more(a, -0.4); cd(a, 1); } } });
// ---------- ally buff (1, heal or buff, single ally): a heal pays for the buff
for (const [name, fx, gain, pay] of [['Hastening', { k: 'token', token: 'haste', copies: 2 }, '2 Haste', 0], ['Empowering', { k: 'token', token: 'strength', copies: 1 }, '1 Strength', 0.5], ['Blessing', { k: 'token', token: 'blessed', copies: 1 }, '1 Blessed', 0.5]] as [string, Effect, string, number][]) {
  // a 60-point token pays 60 − 10 as less healing (D-0232), so it rides only on a heal; free Haste fits any ally buff (2026-10-26)
  mod({ name, family: 'allyBuff', limit: 1, text: b => `the ally also gains ${gain}${healsTarget(b) && pay ? `; ${lessW(b, pay)}` : ''}`, fits: a => onAlly(a) && single(a) && (healsTarget(a) || (!pay && isBuff(a))),
    apply: a => { add(a, fx); if (healsTarget(a) && pay) more(a, -pay); } });
}
// ---------- self buff (1)
mod({ name: 'Swift', family: 'selfBuff', limit: 1, text: () => 'you also gain 2 Haste', fits: a => isDamaging(a) || healsTarget(a) || isBuff(a), apply: a => add(a, selfTok('haste', 2)) });
// ---------- cure (1, heal or buff, single ally): 50% reduced healing
mod({ name: 'Purifying', family: 'cure', limit: 1, text: b => `also removes every bad status from the ally${healsTarget(b) ? `; ${lessW(b, 0.5)}` : ''}`, fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'cleanse', what: 'all' }); if (healsTarget(a)) more(a, -0.5); } });
// ---------- sustain
mod({ name: 'Shielding', family: 'sustain',
  text: b => (isDamaging(b) ? 'you also gain a shield worth 10% of the hit' : `${gainsW(b).replace(/ gains?$/, m => ' also' + m)} a shield worth 10% of the ${healsTarget(b) ? 'heal' : 'power'}`),
  fits: a => isDamaging(a) || healsTarget(a) || isBuff(a),
  apply: a => add(a, { k: 'shield', power: r3(0.1 * cardPower(a)), to: isDamaging(a) || a.target.side === 'self' ? 'self' : 'target' }) });
mod({ name: 'Vampiric', family: 'sustain', rare: true, text: () => 'you heal 10% of the damage dealt', fits: isDamaging, apply: a => add(a, { k: 'leechHit', share: 0.1 }) });
mod({ name: 'Sharing', family: 'sustain', rare: true, text: b => `you also heal, 30% as much as ${allyW(b)}`, fits: a => healsTarget(a) && a.target.side !== 'self',
  apply: a => add(a, { k: 'heal', power: r3(0.3 * cardPower(a)), to: 'self' }) });
mod({ name: 'Overheal Shield', family: 'sustain', rare: true, text: () => '30% of the healing past full HP becomes a shield', fits: healsTarget,
  apply: a => { a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, overflowShield: 0.3 } : e)); } });
mod({ name: 'Mending', family: 'sustain', text: b => `${allyW(b)} also heals a little (20% of the coins)`, fits: a => isBuff(a) && onAlly(a), apply: a => add(a, { k: 'heal', power: 0.2 }) });
// ---------- over time: part of the heal becomes a Regen instance (count 3), more in total
mod({ name: 'Regenerating', family: 'overTime',
  text: b => `${gainsW(b)} Regen: heals each turn for ${P.dotCount} turns${healsTarget(b) ? '; 20% less healing up front, more in total' : ''}`,
  fits: a => (healsTarget(a) || isBuff(a)) && a.target.side !== 'foe',
  apply: a => { if (healsTarget(a)) more(a, -0.2); add(a, { k: 'stack', stack: 'regen', of: 'heal100' }); } }); // D-0232: Regen ≈ 30 points
// ---------- self-move (1): +10% more power
mod({ name: 'Advancing', family: 'selfMove', limit: 1, text: b => `you step forward 1 rank; ${moreW(b, 0.1)}`, fits: a => !a.from.every(r => r === 1),
  apply: a => { add(a, { k: 'step', dir: 1, n: 1 }); more(a, 0.1); } });
mod({ name: 'Retreating', family: 'selfMove', limit: 1, text: b => `you step back 1 rank; ${moreW(b, 0.1)}`, fits: a => !a.from.every(r => r === 4),
  apply: a => { add(a, { k: 'step', dir: -1, n: 1 }); more(a, 0.1); } });
// ---------- target move (1, heal or buff, single ally): +10% more power
mod({ name: 'Pull Forward', family: 'targetMove', limit: 1, text: b => `the ally steps forward 1 rank; ${moreW(b, 0.1)}`, fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'allyStep', dir: 1 }); more(a, 0.1); } });
mod({ name: 'Pull Back', family: 'targetMove', limit: 1, text: b => `the ally steps back 1 rank; ${moreW(b, 0.1)}`, fits: a => onAlly(a) && single(a) && (healsTarget(a) || isBuff(a)),
  apply: a => { add(a, { k: 'allyStep', dir: -1 }); more(a, 0.1); } });
// ---------- reach
mod({ name: 'Long reach', family: 'reach', text: b => (b.target.ranks ? `also reaches rank ${Math.max(...b.target.ranks) + 1}` : 'reaches 1 rank further'),
  fits: a => !!a.target.ranks && a.target.ranks.length < 4 && Math.max(...a.target.ranks) < 4 && !a.target.pick && a.target.area !== 'all',
  apply: a => { const r = a.target.ranks!; a.target = { ...a.target, ranks: [...r, (Math.max(...r) + 1) as Rank] }; } });
const footworkRank = (a: Ability): Rank => { const hi = Math.max(...a.from), lo = Math.min(...a.from); return (hi < 4 ? hi + 1 : lo - 1) as Rank; };
mod({ name: 'Versatile', family: 'reach', text: b => `also usable from rank ${footworkRank(b)}`, fits: a => a.from.length < 4,
  apply: a => { a.from = [...a.from, footworkRank(a)].sort() as Rank[]; } });
// ---------- scaling (smooth, never a threshold)
mod({ name: 'Executing', family: 'scaling', text: () => 'up to 30% more damage, the more HP the target has lost', fits: isDamaging,
  apply: a => { a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'execute', upTo: 0.3 }] }; } });
mod({ name: 'Triage', family: 'scaling', text: b => `up to 30% more healing, the more HP ${allyW(b) === 'you' ? 'you have' : `${allyW(b) === 'each ally' ? 'each ally' : 'the ally'} has`} lost`, fits: healsTarget,
  apply: a => { a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, triage: (e.triage ?? 0) + 0.3 } : e)); } });
mod({ name: 'Desperate', family: 'scaling', text: b => `up to 30% more ${what(b)}, the more HP you have lost`, fits: a => isDamaging(a) || healsTarget(a),
  apply: a => {
    if (a.hit) a.hit = { ...a.hit, mods: [...(a.hit.mods ?? []), { k: 'desperate', upTo: 0.3 }] };
    a.effects = a.effects.map(e => (e.k === 'heal' ? { ...e, desperate: (e.desperate ?? 0) + 0.3 } : e));
  } });
// ---------- condition (D-0283: Exploiting keeps a small bonus, the exception to D-0281's +80%: "any status" is on almost every foe)
mod({ name: 'Exploiting', family: 'condition', text: () => '15% more damage against a target with any status', fits: isDamaging,
  apply: a => { a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'moreVs', cond: { k: 'targetHas', status: 'any' }, more: 0.15 }] }; } });
// D-0281: "more damage against X" is +80%, priced 20 points; a mod pays 20 − 10 as 10% less damage (D-0232), as the Hunter mods
mod({ name: 'Shieldbreaker', family: 'condition', text: b => `80% more damage against a shielded target; ${lessW(b, 0.1)}`, fits: isDamaging,
  apply: a => { more(a, -0.1); a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'moreVs', cond: { k: 'targetShielded' }, more: VS_MORE }] }; } });
// ---------- hunter (1, damage; D-0281): +80% damage against a foe with that ailment, one at a time. +80% on a condition is 20 points,
// so it pays 20 − 10 as 10% less damage (D-0232 mod rule)
for (const [name, stack] of [['Bleed Hunter', 'bleed'], ['Poison Hunter', 'poison'], ['Burn Hunter', 'burn'], ['Chill Hunter', 'chilled'], ['Shock Hunter', 'shocked']] as const) {
  const vsIt = (a: Ability) => !!a.hit?.mods?.some(m => m.k === 'moreVs' && m.cond.k === 'targetHas' && m.cond.status === stack);
  mod({ name, family: 'hunter', limit: 1, text: b => `80% more damage against a foe with ${STATUS_WORD[stack]}; ${lessW(b, 0.1)}`, fits: a => isDamaging(a) && !vsIt(a),
    apply: a => { more(a, -0.1); a.hit = { ...a.hit!, mods: [...(a.hit!.mods ?? []), { k: 'moreVs', cond: { k: 'targetHas', status: stack }, more: VS_MORE }] }; } });
}
// ---------- coins (coin mods also fit token-only cards: there they add land %)
mod({ name: 'Lucky', family: 'coins', text: b => (tokenOnly(b) ? '+5% chance for its statuses to land' : '+5% heads chance on each coin'), fits: a => coinCard(a) || statusCard(a),
  apply: a => { a.coin = { ...a.coin, ...(tokenOnly(a) ? { land: (a.coin?.land ?? 0) + 0.05 } : { heads: (a.coin?.heads ?? 0) + 0.05 }) }; } });
mod({ name: 'Steady', family: 'coins', text: b => (tokenOnly(b) ? '+10% chance for its statuses to land' : `re-flips once when under ${pcw(P.badFlipShare)} of the coins land heads`),
  fits: a => coinCard(a) || statusCard(a),
  apply: a => { a.coin = { ...a.coin, ...(tokenOnly(a) ? { land: (a.coin?.land ?? 0) + 0.1 } : { reroll: true }) }; } });
mod({ name: 'All-or-Nothing', family: 'coins', text: b => `its coins land all heads or all tails; ${moreW(b, 0.1)}`, fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { a.coin = { ...a.coin, gamble: true }; more(a, 0.1); } });
// ---------- double-edged (D-0232: the self-cost's price plus the mod's 10, as more damage or healing)
mod({ name: 'Reckless', family: 'doubleEdged', text: b => `${moreW(b, 0.3)}; you get 1 Vulnerable`, fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.3); add(a, selfTok('vulnerable', 1)); } });
mod({ name: 'Lumbering', family: 'doubleEdged', rare: true, text: b => `${moreW(b, 0.2)}; you get 1 Slow`, fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.2); add(a, selfTok('slow', 1)); } });
mod({ name: 'Harrowing', family: 'doubleEdged', rare: true, text: b => `${moreW(b, 0.3)}; you gain ${P.stressLittle} stress`, fits: a => isDamaging(a) || healsTarget(a),
  apply: a => { more(a, 0.3); add(a, { k: 'stress', n: P.stressLittle, to: 'self' }); } });
mod({ name: 'Blood magic', family: 'doubleEdged', rare: true, text: () => '30% more damage; costs 10% of your max HP', fits: isDamaging,
  apply: a => { more(a, 0.3); a.cost = { ...a.cost, hpShare: r3((a.cost?.hpShare ?? 0) + 0.1) }; } });
mod({ name: 'Transfusion', family: 'doubleEdged', rare: true, text: () => '30% more healing; costs 10% of your max HP', fits: a => healsTarget(a) && a.target.side !== 'self',
  apply: a => { more(a, 0.3); a.cost = { ...a.cost, hpShare: r3((a.cost?.hpShare ?? 0) + 0.1) }; } });
// ---------- other
mod({ name: 'Repeating', family: 'other', text: () => '15% chance to happen twice', fits: () => true,
  apply: a => { a.coin = { ...a.coin, repeatChance: 0.15 }; } });
mod({ name: 'Soothing', family: 'other', rare: true, text: () => `you lose ${P.stressLittle} stress`, fits: () => true, apply: a => add(a, { k: 'stress', n: -P.stressLittle, to: 'self' }) });
mod({ name: 'Calming', family: 'other', rare: true, text: b => `${allyW(b)} ${allyW(b) === 'you' ? 'lose' : 'loses'} ${P.stressLittle} stress`, fits: a => onAlly(a) && (healsTarget(a) || isBuff(a)), apply: a => add(a, { k: 'stress', n: -P.stressLittle }) });
// ---------- conditional
mod({ name: 'Quick', family: 'conditional', text: b => cdW(b, -1), fits: a => (a.cost?.cd ?? 0) >= 1, apply: a => cd(a, -1) });
mod({ name: 'Patient', family: 'conditional', text: b => `${moreW(b, 0.2)}; ${cdW(b, 1)}`, fits: a => (a.cost?.cd ?? 0) >= 1 && cdPriced(a) && (isDamaging(a) || healsTarget(a)),
  apply: a => { more(a, 0.2); cd(a, 1); } }); // D-0232: a round of cooldown (+10) plus the mod's 10
mod({ name: 'Safe', family: 'conditional', text: () => 'drops the Vulnerable it puts on you',
  fits: a => a.effects.filter(e => e.k === 'token' && e.to === 'self' && (e.token === 'slow' || e.token === 'vulnerable')).length >= 2,
  apply: a => { a.effects = a.effects.filter(e => !(e.k === 'token' && e.to === 'self' && e.token === 'vulnerable')); } });
mod({ name: 'Potent', family: 'conditional',
  text: b => `stronger statuses: ${statusChanges(b, e => {
    if (e.k === 'stack') return `${STATUS_WORD[e.stack]} 50% stronger`;
    if (e.k === 'elementStack') return `${elemName(b)} 50% stronger`;
    if (e.k === 'token') return PLUSABLE.has(e.token) && !e.plus ? `${STATUS_WORD[e.token]} → ${STATUS_WORD[e.token]}+` : `+1 ${STATUS_WORD[e.token]}`;
    if (e.k === 'state') return e.potency != null ? `${STATUS_WORD[e.state]} 50% stronger` : `${STATUS_WORD[e.state]} +1 turn`;
    return '';
  })}`,
  fits: inflictsCard,
  apply: a => {
    a.effects = mapStatus(a.effects, e => {
      if (e.k === 'stack') return { ...e, share: r3((e.share ?? (e.stack === 'regen' ? P.regenShare : e.stack === 'shocked' ? P.shockedShare : P.dotShare)) * 1.5) };
      if (e.k === 'elementStack') return { ...e, share: r3((e.share ?? P.dotShare) * 1.5) };
      if (e.k === 'token') return PLUSABLE.has(e.token) && !e.plus ? { ...e, plus: true } : { ...e, copies: (e.copies ?? 1) + 1 };
      if (e.k === 'state') return e.potency != null ? { ...e, potency: r3(e.potency * 1.5) } : { ...e, turns: (e.turns ?? 2) + 1 };
      return e;
    });
  } });
mod({ name: 'Lingering', family: 'conditional', rare: true,
  text: b => [statusChanges(b, e => {
    if (e.k === 'stack' && e.stack !== 'shocked') return `${STATUS_WORD[e.stack]} lasts 1 more turn`;
    if (e.k === 'token') return `+1 ${STATUS_WORD[e.token]}`;
    if (e.k === 'state') return `${STATUS_WORD[e.state]} +1 turn`;
    return '';
  }), cdW(b, 2)].filter(Boolean).join('; '),
  fits: a => inflictsCard(a) && cdPriced(a),
  apply: a => {
    a.effects = mapStatus(a.effects, e => {
      if (e.k === 'stack' && e.stack !== 'shocked') return { ...e, count: (e.count ?? P.dotCount) + 1 };
      if (e.k === 'token') return { ...e, copies: (e.copies ?? 1) + 1 };
      if (e.k === 'state') return { ...e, turns: (e.turns ?? 2) + 1 };
      return e;
    });
    cd(a, 2);
  } });
const usesW = (b: Ability) => { const q = b.cost?.usesQuest, f = b.cost?.usesFight; return q != null ? `uses a quest ${q} → ${q + 1}` : f != null ? `uses a fight ${f} → ${f + 1}` : '+1 use'; };
mod({ name: 'Well-stocked', family: 'conditional', rare: true, text: usesW, fits: a => a.cost?.usesFight != null || a.cost?.usesQuest != null,
  apply: a => { a.cost = { ...a.cost, ...(a.cost!.usesQuest != null ? { usesQuest: a.cost!.usesQuest + 1 } : {}), ...(a.cost!.usesFight != null ? { usesFight: a.cost!.usesFight + 1 } : {}) }; } });
// ---------- Bless mods (brainstorm §Buff mods)
const blesses = (a: Ability) => a.effects.some(e => e.k === 'token' && e.token === 'blessed' && e.to !== 'self');
const blessCopies = (a: Ability) => (a.effects.find(e => e.k === 'token' && e.token === 'blessed') as Extract<Effect, { k: 'token' }> | undefined)?.copies ?? 1;
mod({ name: 'Lasting', family: 'bless', rare: true, text: b => `Blessed ${blessCopies(b)} → ${Math.min(P.tokenCap, blessCopies(b) + 1)} copies; ${cdW(b, 2)}`, fits: a => blesses(a) && cdPriced(a),
  apply: a => { a.effects = a.effects.map(e => (e.k === 'token' && e.token === 'blessed' ? { ...e, copies: Math.min(P.tokenCap, (e.copies ?? 1) + 1) } : e)); cd(a, 2); } });
mod({ name: 'Self-buffing', family: 'bless', rare: true, text: b => `you also gain ${blessCopies(b)} Blessed; ${cdW(b, 2)}`, fits: a => blesses(a) && cdPriced(a) && a.target.side !== 'self',
  apply: a => { const b = a.effects.find(e => e.k === 'token' && e.token === 'blessed') as Extract<Effect, { k: 'token' }>; add(a, { ...b, to: 'self' }); cd(a, 2); } });

/** Every ability mod by name. */
export const ABILITY_MODS: Record<string, ModDef> = Object.fromEntries(M.map(m => [m.name, m]));

/** Old mod name → its name now (D-0279: names a player and the AI can guess), so old saves' Ability.mods / PrerolledAbility.mods still resolve. */
export const MOD_RENAMED: Record<string, string> = {
  Fiery: 'Fire', Frosty: 'Ice', Charged: 'Lightning', Dark: 'Chaos', Brutal: 'Physical',
  'Debuffing: Weak': 'Weakening', 'Debuffing: Vulnerable': 'Exposing', 'Debuffing: Cursed': 'Cursing', 'Debuffing: Slow': 'Slowing',
  'Debuffing: Festering': 'Festering', 'Debuffing: Marked': 'Marking', 'Debuffing: Type Vulnerability': 'Sundering',
  Heavy: 'Knockback', Blessed: 'Blessing', Emboldening: 'Empowering', Guarding: 'Shielding', Empathic: 'Sharing', Overflow: 'Overheal Shield',
  Rallying: 'Pull Forward', Sheltering: 'Pull Back', Reaching: 'Long reach', Footwork: 'Versatile', Opportunist: 'Exploiting', Crushing: 'Shieldbreaker',
  Consistent: 'Steady', Gamble: 'All-or-Nothing', Ponderous: 'Lumbering', Fraught: 'Harrowing', 'Blood Price': 'Blood magic', 'Double Strike': 'Repeating',
  Measured: 'Patient', Composed: 'Safe', 'Self-blessing': 'Self-buffing',
};
/** D-0284 cut mods (names as called now): an old save's ability drops them and keeps its other mods; never offered again (Terrifying: Dread is a foe mechanic) */
export const MOD_CUT: ReadonlySet<string> = new Set(['Terrifying']);
/** a stored mod name as it is called now (an old save's name maps to the new one) */
export const modId = (name: string): string => MOD_RENAMED[name] ?? name;
/** the mod a stored name means, old names included; every lookup of a stored mod name goes through here */
export const modDef = (name: string): ModDef | undefined => ABILITY_MODS[modId(name)];
/** a stored mod name still in the game (not cut, D-0284); stored names are filtered through this before they apply, show or are offered */
export const liveMod = (name: string): boolean => !MOD_CUT.has(modId(name));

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

/** D-0279: mod names offered beyond an ability's count, for the AI to pick from */
export const MOD_OFFER_EXTRA = 3;
/** D-0279: the offer for an ability that takes `n` mods: n + 3 fitting names, each fitting rare that wins its flip first, then commons; fewer if fewer fit */
export function modOffer(rng: RngState, a: Ability, n: number): string[] {
  if (n <= 0) return [];
  const fit = modsFitting(a), rares = fit.filter(m => m.rare && chance(rng, MOD_RARE_FLIP));
  return shuffle(rng, [...rares, ...shuffle(rng, fit.filter(m => !m.rare))].slice(0, n + MOD_OFFER_EXTRA)).map(m => m.name);
}
/**
 * D-0279: up to `n` mods for the card from its offer: the wanted ones first, in order, then random others from the offer; within family limits,
 * each fitting the card as rewritten so far; `zeroCd` keeps it 0-cooldown (a weapon or magic skill's first ability, D-0104). Names as called now.
 */
export function fitMods(rng: RngState, a: Ability, offer: string[], n: number, want: string[] = [], o: { zeroCd?: boolean } = {}): string[] {
  const out: ModDef[] = [];
  const ok = (m: ModDef | undefined): m is ModDef => {
    if (!m || out.length >= n || out.includes(m) || (m.limit && out.some(x => x.family === m.family))) return false;
    const probe = applyMods(a, out.map(x => x.name));
    return m.fits(probe) && !(o.zeroCd && applyMods(probe, [m.name]).cost?.cd);
  };
  const ids = offer.filter(liveMod).map(modId);
  for (const w of want) { const m = ids.includes(modId(w)) ? ABILITY_MODS[modId(w)] : undefined; if (ok(m)) out.push(m); }
  for (const id of shuffle(rng, ids)) { const m = ABILITY_MODS[id]; if (ok(m)) out.push(m); }
  return out.map(m => m.name);
}

/** How many mods an ability of a skill at this star gets (E-0004 odds). */
export function rollModCount(rng: RngState, skillStar: number): number {
  const odds = modCountOdds(skillStar), total = odds.reduce((s, x) => s + x, 0);
  let x = float(rng) * total;
  for (let i = 0; i < odds.length; i++) { x -= odds[i]!; if (x < 0) return i; }
  return 0;
}

/** A copy of the ability with these mods applied, in order, and their names (as called now) in `mods`; cut mods are dropped (D-0284). */
export function applyMods(base: Ability, names: string[]): Ability {
  const a = JSON.parse(JSON.stringify(base)) as Ability;
  const ids = names.filter(liveMod).map(modId);
  for (const n of ids) {
    const m = ABILITY_MODS[n];
    if (!m) throw new Error('no ability mod ' + n);
    m.apply(a);
  }
  if (ids.length) a.mods = [...(base.mods ?? []), ...ids];
  return a;
}

/** id: the stored mod name (Ability.mods); name: as players read it ("Weakening"); text: what it changes on this card */
export interface ModDetail { id: string; name: string; text: string }
/** a stored mod's name as players read it: its name now, and a qualified "X: Y" name loses its colon, which the "name: what it does" lines use ("X (Y)") */
export const modLabel = (id: string): string => modId(id).replace(/^(.+?): (.+)$/, '$1 ($2)');
/**
 * Each mod on the ability by name, with what it changes on this card in plain words (D-0219: shown wherever the ability shows).
 * The words read the card as it was before each mod (replayed from its catalog base), so "deals Frost instead of Physical" names the old type.
 */
export function modDetails(ab: Ability): ModDetail[] {
  const names = (ab.mods ?? []).filter(liveMod);
  if (!names.length) return [];
  let b: Ability | null;
  try { b = ability(ab.id); } catch { b = null; }
  return names.map(name => {
    const m = modDef(name);
    if (!m) return { id: name, name: modLabel(name), text: '' };
    const text = m.text(b ?? ab);
    if (b) { const next = JSON.parse(JSON.stringify(b)) as Ability; m.apply(next); b = next; }
    return { id: name, name: modLabel(name), text };
  });
}
