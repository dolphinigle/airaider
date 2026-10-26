// Merc abilities: the base cards of the 31 battle skills (the cards a kit needs, D-0279 → D-0280 → D-0281) (E-0007 baseline.mjs, D-0200), converted to the types.ts schema.
// Structure after E-0012 sim/abilities.mjs (column parsers + a hand-written FX table); every status goes through E-0017
// migration.md with its flag fixes as defaults (D-0204). Numbers are the E-0007 card numbers (no E-0012 reach/front tuning).
// Card rules applied here, once, so the engine must not apply them again:
//  - ally heals: heal × P.allyHealMult and no cooldown (D-0121 → D-0173; E-0012 healMeter 'size'), merc side only (BASE_ABILITIES = without it);
//  - Taunt N turns comes with N Block (E-0012 card rule `taunt`, restated by migration.md);
//  - "strong" stacks ×1.6, "light" ×0.6 (D-0204 F5); F5's low-power cards at their stated share.
// Support riders (D-0121 → D-0173) depend on the merc's own attack, so mercgen.ts sets them per merc.

import type { Ability, AbilityCost, Condition, DamageType, Effect, EffectTo, HitMod, Rank, Stat, StackKind, StateKind, StatusKey, Targeting, TokenKind } from '../types';
import { P } from '../params';
import { BASELINE } from './baseline';

// ============================================================ skills (mercs.md battle skill table)

export type SkillKind = 'weapon' | 'magic' | 'flex';
export interface SkillDef {
  name: string;
  attrs: Stat[];                    // coins = ceil(avg) + skill level (D-0074, D-0163)
  kind: SkillKind;                  // weapon: at most one per merc (D-0090); one starting skill is weapon or magic (D-0114)
  type: DamageType | 'bloodline';   // the skill's damage type: Holy is Physical, Dark Chaos, Ancient Blood the merc's bloodline
  blood?: string[];                 // exclusive: races it is offered to (D-0200)
  checkable?: boolean;              // a battle skill quest checks may use (D-0100 → D-0261: never a magic skill)
  ranged?: boolean;                 // a weapon that hits from afar wherever it is used from (a bow, a thrown blade): its hits read as ranged
}

const sk = (name: string, attrs: Stat[], kind: SkillKind, type: DamageType | 'bloodline' = 'Physical', o: Partial<SkillDef> = {}): SkillDef => ({ name, attrs, kind, type, ...o });
export const SKILLS: Record<string, SkillDef> = Object.fromEntries([
  sk('Two-handed', ['STR'], 'weapon'),
  sk('Polearm', ['STR'], 'weapon'),
  sk('Weapon and Shield', ['STR', 'CON'], 'weapon'),
  sk('Dual Wield', ['DEX', 'STR'], 'weapon'),
  sk('Single Weapon', ['STR', 'DEX'], 'weapon'),
  sk('Unarmed', ['STR', 'DEX'], 'weapon'),
  sk('Shooting', ['DEX'], 'weapon', 'Physical', { ranged: true }),
  sk('Throwing', ['STR', 'DEX'], 'weapon', 'Physical', { ranged: true }),
  sk('Fire', ['STR', 'INT'], 'magic', 'Fire'),
  sk('Frost', ['DEX', 'INT'], 'magic', 'Frost'),
  sk('Lightning', ['INT'], 'magic', 'Lightning'),
  sk('Holy', ['CHA'], 'magic', 'Physical'),
  sk('Dark', ['CHA', 'CON'], 'magic', 'Chaos'),
  sk('Defender', ['CON'], 'flex'),
  sk('Berserk', ['STR'], 'flex'),
  sk('Executioner', ['STR'], 'flex'),
  sk('Survivor', ['CON'], 'flex'),
  sk('Precision', ['DEX'], 'flex'),
  sk('Warfare', ['STR', 'INT'], 'flex', 'Physical', { checkable: true }),
  sk('Leadership', ['CHA'], 'flex', 'Physical', { checkable: true }),
  sk('Performance', ['DEX', 'CHA'], 'flex', 'Physical', { checkable: true }),
  sk('Animal Companion', ['CHA'], 'flex', 'Physical', { checkable: true }),
  sk('Dirty Fighting', ['STR', 'DEX'], 'flex'),
  sk('Retaliation', ['DEX', 'CON'], 'flex'),
  sk('Stealth', ['DEX'], 'flex', 'Physical', { checkable: true }),
  sk('Doctor', ['INT'], 'flex', 'Physical', { checkable: true }),
  sk('Alchemy', ['INT'], 'flex', 'Physical', { checkable: true }),
  sk('Concentration', ['INT'], 'flex'),
  sk('Carousing', ['CHA', 'CON'], 'flex', 'Physical', { checkable: true }),
  sk('Beast Blood', ['DEX', 'STR'], 'flex', 'Physical', { blood: ['wolfkin', 'catfolk'] }),
  sk('Ancient Blood', ['INT', 'CON'], 'flex', 'bloodline', { blood: ['dragonkin'] }),
].map(s => [s.name, s]));

/** Check skills (mercs.md, 11): no abilities, flipped in check nodes. */
export const CHECK_SKILLS: Record<string, Stat[]> = {
  Athletics: ['STR'], Survival: ['DEX', 'CON'], Perception: ['DEX'], Thievery: ['DEX'], Streetwise: ['CHA', 'INT'], Persuasion: ['CHA'],
  Intimidation: ['STR', 'CHA'], Lore: ['INT'], Smithing: ['INT', 'CON'], Engineering: ['INT'], Cooking: ['CON'],
};

// ============================================================ effect helpers

type TokenFx = Extract<Effect, { k: 'token' }>;
type StateFx = Extract<Effect, { k: 'state' }>;
type StackFx = Extract<Effect, { k: 'stack' }>;
const tok = (token: TokenKind, copies?: number, o: Partial<TokenFx> = {}): Effect => ({ k: 'token', token, copies: copies ?? P.defaultCopies[token], ...o });
const selfTok = (token: TokenKind, copies?: number, o: Partial<TokenFx> = {}): Effect => tok(token, copies, { to: 'self', ...o });
const st = (state: StateKind, turns?: number, o: Partial<StateFx> = {}): Effect => ({ k: 'state', state, turns: turns ?? P.defaultTurns[state], ...o });
const stack = (s: StackKind, o: Partial<StackFx> = {}): Effect => ({ k: 'stack', stack: s, ...o });
const regen = (share?: number, o: Partial<StackFx> = {}): Effect => stack('regen', { of: 'heal100', ...(share ? { share } : {}), ...o });
const shieldFx = (power: number, to?: EffectTo): Effect => ({ k: 'shield', power, ...(to ? { to } : {}) });
const healFx = (power: number, to?: EffectTo, o: Partial<Extract<Effect, { k: 'heal' }>> = {}): Effect => ({ k: 'heal', power, ...(to ? { to } : {}), ...o });
const step = (dir: 1 | -1 | 'either' | 'any', o: { first?: boolean; n?: number } = {}): Effect => ({ k: 'step', dir, n: 1, ...o }); // n: ranks (D-0281: 2+ priced ×1.33 / ×1.67)
const allyStep = (dir: 1 | -1 | 'either', n = 1): Effect => ({ k: 'allyStep', dir, ...(n > 1 ? { n } : {}) });
const push = (n: number): Effect => ({ k: 'push', n });
const pull = (n: number): Effect => ({ k: 'pull', n });
const stress = (n: number, to?: EffectTo): Effect => ({ k: 'stress', n, ...(to ? { to } : {}) });
const has = (status: StatusKey): Condition => ({ k: 'targetHas', status });
/** D-0281: "more damage against X" is always +80% (priced 20 points on a 100% hit) */
export const VS_MORE = 0.8;
/** a hit mod: +80% against a foe with this status, or on any condition */
const vs = (c: StatusKey | Condition) => hitMod({ k: 'moreVs', cond: typeof c === 'string' ? has(c) : c, more: VS_MORE });

// ============================================================ column parsers (E-0012 abilities.mjs)

const R4: Rank[] = [1, 2, 3, 4];
function ranks(s: string): Rank[] {
  const m = s.match(/^(\d)(?:–(\d))?$/);
  if (!m) throw new Error('ranks ' + s);
  const a = +m[1]!, b = +(m[2] ?? m[1]!), out: Rank[] = [];
  for (let i = a; i <= b; i++) out.push(i as Rank);
  return out;
}

function target(s: string): Targeting | null {
  let m: RegExpMatchArray | null;
  if (s === 'self') return { side: 'self' };
  if (s === 'any foe') return { side: 'foe' };
  if (s === 'all foes') return { side: 'foe', area: 'all' };
  if (s === 'any ally') return { side: 'ally' };
  if (s === 'another ally') return { side: 'ally', other: true };
  if (s === 'all allies') return { side: 'ally', area: 'all' };
  if (s === 'all other allies') return { side: 'ally', area: 'all', other: true };
  if (s === 'ally next to you') return { side: 'ally', adjacent: true };
  if (s === 'self and the ally behind you') return { side: 'ally', withBehind: true };
  if (s === 'two foes next to each other') return { side: 'foe', area: 'pair' };
  if (s === 'two allies next to each other') return { side: 'ally', area: 'pair' };
  if (s === 'a foe, and the foes next to it') return { side: 'foe', area: 'arc' };
  if (s === 'a foe, then the next 2 in a line') return { side: 'foe', area: 'chain' };
  if (s === 'the last foe that hit you, at any rank') return { side: 'foe', pick: 'lastAttacker' };
  if ((m = s.match(/^the foe with the lowest HP in foe (\S+)$/))) return { side: 'foe', ranks: ranks(m[1]!), pick: 'lowestHp' };
  if (s === 'a random foe') return { side: 'foe', pick: 'random' };                                                  // D-0281
  if ((m = s.match(/^a random foe in foe (\S+)$/))) return { side: 'foe', ranks: ranks(m[1]!), pick: 'random' };
  if ((m = s.match(/^ally at rank (\S+)$/))) return { side: 'ally', ranks: ranks(m[1]!) };
  if ((m = s.match(/^foe (\d) and (\d)$/))) return { side: 'foe', ranks: [+m[1]!, +m[2]!] as Rank[], area: 'all' };
  if ((m = s.match(/^foe (\d), (\d) and (\d)$/))) return { side: 'foe', ranks: [+m[1]!, +m[2]!, +m[3]!] as Rank[], area: 'all' };
  if ((m = s.match(/^foe (\d(?:–\d)?)$/))) return { side: 'foe', ranks: ranks(m[1]!) };
  return null;
}

interface Draft extends Ability { _amountTo: EffectTo }
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** The power column → hit / heal / shield / HP cost. Returns false if it needs an FX entry. */
function amount(s: string, d: Draft, type: DamageType | 'bloodline'): boolean {
  let m: RegExpMatchArray | null;
  if (!s) return true;
  if ((m = s.match(/^(\d+)%(?: each)?$/))) { d.hit = { power: +m[1]! / 100, type }; return true; }
  if ((m = s.match(/^(\d+)% (shield|heal)(?: each)?$/))) {
    d.effects.push(m[2] === 'shield' ? shieldFx(+m[1]! / 100, d._amountTo) : healFx(+m[1]! / 100, d._amountTo));
    return true;
  }
  if ((m = s.match(/^(\d+)% (Chaos|Fire|Frost|Lightning)$/))) { d.hit = { power: +m[1]! / 100, type: m[2] as DamageType }; return true; }
  if ((m = s.match(/^(\d+)%(?: each)?, the bloodline's element$/))) { d.hit = { power: +m[1]! / 100, type: 'bloodline' }; return true; }
  if ((m = s.match(/^(\d+)% \/ (\d+)% each$/))) { d.hit = { power: +m[1]! / 100, type, splash: r3(+m[2]! / +m[1]!) }; return true; }                              // arc
  if ((m = s.match(/^(\d+)% \/ (\d+)% \/ (\d+)%$/))) { d.hit = { power: +m[1]! / 100, type, chain: [1, r3(+m[2]! / +m[1]!), r3(+m[3]! / +m[1]!)] }; return true; } // chain
  if ((m = s.match(/^you take (\d+)% of your HP$/))) { d.cost = { ...d.cost, hpShare: +m[1]! / 100 }; return true; }
  return false;
}

function cost(s: string): AbilityCost | undefined {
  const o: AbilityCost = {};
  for (const part of s.split(', ')) {
    let m: RegExpMatchArray | null;
    if (part === '0 cd') continue;
    if ((m = part.match(/^cd (\d)$/))) o.cd = +m[1]!;
    else if ((m = part.match(/^(\d) uses? per quest$/))) o.usesQuest = +m[1]!;
    else if ((m = part.match(/^(\d) uses? per battle$/))) o.usesFight = +m[1]!;
    else if ((m = part.match(/^(minimal|low|mid|high) stress$/))) o.stress = P.darkStress[m[1] as keyof typeof P.darkStress]; // D-0072
    else if (part === 'only from Stealth' || part === 'only while Hidden') o.only = { k: 'selfHas', status: 'stealth' };        // D-0281
    else if (part === 'only while hurt') o.only = { k: 'not', cond: { k: 'selfHpFull' } };                                  // D-0281
    else throw new Error('cost ' + s);
  }
  return Object.keys(o).length ? o : undefined;
}

// ---------- plain statuses: old name → new vocabulary (migration.md rules 1-3, D-0204 F2/F5/F6/F8/F11/F12)
type Strength = 'strong' | 'light' | undefined;
const GOOD = new Set(['Haste', 'Emboldened', 'Braced', 'Keen', 'Blessed', 'Taunting', 'Riposte', 'Hidden', 'Raging', 'Regen']);
const PLAIN: Record<string, (s: Strength, n?: number) => Effect> = {
  Bleed: s => stack('bleed', stackShare(s)),
  Poison: s => stack('poison', stackShare(s)),
  Burn: s => stack('burn', stackShare(s)),
  Chilled: s => stack('chilled', stackShare(s)),
  Shocked: s => stack('shocked', s ? { share: P.shockedShare * (s === 'strong' ? P.strongStack : P.lightStack) } : {}),
  Regen: s => regen(s === 'strong' ? 0.25 : undefined),                 // migration rule 2: strong Regen ⌈25%⌉
  Stun: () => tok('stun', 1),
  Weakened: (s, n) => tok('weak', n, plusIf(s)),
  Exposed: (s, n) => tok('vulnerable', n, plusIf(s)),
  Sundered: (s, n) => tok('physicalVuln', n, plusIf(s)),                // F6: armor break = Physical Vulnerability
  Slowed: (s, n) => tok('slow', n),
  Blinded: (s, n) => tok('cursed', n, plusIf(s)),
  Haste: (s, n) => tok('haste', n),
  Emboldened: (s, n) => tok('strength', n, plusIf(s)),
  Raging: (s, n) => tok('strength', n ?? 1, { plus: true }),            // F8: Raging → Strength+
  Braced: (s, n) => tok('block', n, plusIf(s)),
  Keen: (s, n) => tok('keen', n),
  Blessed: (s, n) => tok('blessed', n),
  Grappled: (s, n) => tok('grappled', n),
  Mark: (s, n) => st('marked', n ?? (s === 'strong' ? P.defaultTurns.marked + 1 : undefined)), // F11: states have no tier, strong = +1 turn
  Taunting: (s, n) => st('taunt', n),
  Guarded: (s, n) => st('guarded', n),
  Riposte: (s, n) => { const t = n ?? P.defaultTurns.riposte; return st('riposte', t, { potency: t >= 2 ? P.riposte2 : P.riposte1 }); }, // F12
  Hidden: () => st('stealth'),                                           // F15
  Dread: (s, n) => st('dread', n),                                       // D-0281: a horror, stress each turn
};
function stackShare(s: Strength): Partial<StackFx> { return s ? { share: r3(P.dotShare * (s === 'strong' ? P.strongStack : P.lightStack)) } : {}; }
function plusIf(s: Strength): Partial<TokenFx> { return s === 'strong' ? { plus: true } : {}; }
const STATUS_RE = new RegExp(`^(light |strong )?(${Object.keys(PLAIN).join('|')})(?:,? (\\d) (?:rounds?|charges?|flips?|attacks?))?$`);

/** "Burn" · "strong Poison" · "Taunting 2 rounds" · "Riposte, 2 charges" · "Weakened, Exposed and Slowed". null = not plain. */
function plainStatuses(effect: string, onFoeCard: boolean): Effect[] | null {
  const out: Effect[] = [];
  for (const p of effect.split(/; | and |, (?!\d)/)) {
    const m = p.match(STATUS_RE);
    if (!m) return null;
    const name = m[2]!, s = m[1]?.trim() as Strength, n = m[3] ? +m[3] : undefined;
    const isStack = ['Bleed', 'Poison', 'Burn', 'Chilled', 'Shocked', 'Regen'].includes(name);
    const fx = PLAIN[name]!(s, isStack ? undefined : n);
    out.push(onFoeCard && GOOD.has(name) ? { ...fx, to: 'self' } as Effect : fx); // a buff on an attack is yours (Taunting Strike)
  }
  return out;
}

// ============================================================ hand-written effects (E-0012 FX, in migration.md's new vocabulary)
// Key 'Skill|Name'. Each mutates the draft after the columns are parsed; it may replace the effects the parser made.

type FxFn = (d: Draft) => void;
const add = (...fx: Effect[]): FxFn => d => { d.effects.push(...fx); };
const set = (...fx: Effect[]): FxFn => d => { d.effects = fx; };
const hitMod = (...mods: HitMod[]): FxFn => d => { d.hit = { ...d.hit!, mods: [...(d.hit!.mods ?? []), ...mods] }; };
const both = (...fns: FxFn[]): FxFn => d => { for (const f of fns) f(d); };
const flavor: FxFn = () => {};                      // the effect column is only flavor text ("weak but usable anywhere")
const markedPayoff = vs('marked'); // D-0204 F11 → D-0281: +80%

const FX: Record<string, FxFn> = {
  // Two-handed
  'Two-handed|Knockback Strike': add(push(1)),
  'Two-handed|Three-Foe Cleave': add(selfTok('slow', 1), selfTok('vulnerable', 1)),          // F7 Staggered → Slow + Vulnerable
  'Two-handed|Reckless Swing': add(selfTok('vulnerable', 1)),                                  // F7
  'Two-handed|Swing Through on Kill': add({ k: 'onKill', then: [], carry: true }),
  'Two-handed|Strike the Sundered': vs('physicalVuln'),
  'Two-handed|Grievous Swing': add(tok('grievous', 1)),                                         // the wound stops the next heal short
  'Two-handed|Far Knockback Smash': add(push(3)),                                               // D-0281 (1)
  // Polearm
  'Polearm|Advancing Thrust': add(step(1)),
  'Polearm|Retreating Jab': add(step(-1)),
  'Polearm|Advancing Three-Foe Sweep': add(step(1)),                                            // D-0281 (2)
  'Polearm|Charging Thrust': add(step(1, { n: 2 })),                                            // DD Shieldbreaker's Adder's Kiss: charge in from the back
  'Polearm|Pulling Strike': add(pull(1)),
  'Polearm|Pushing Strike': add(push(1)),
  'Polearm|Lunge In and Pull': add(step(1), pull(1)),
  'Polearm|Piercing Thrust': d => { d.target = { ...d.target, ranks: [1, 2] }; },              // the thrust starts at foe 1–2 and runs down the line
  'Polearm|Advancing Two-Foe Sweep': add(step(1)),
  'Polearm|Double Jab': d => { d.hit = { ...d.hit!, power: 0.5, hits: 2 }; },
  // Weapon and Shield
  'Weapon and Shield|Knockback Shield Bash': add(push(1)),
  'Weapon and Shield|Shield Bash and Step In': add(step(1)),
  // Dual Wield
  'Dual Wield|Twin Strike': d => { d.hit = { ...d.hit!, power: 0.5, hits: 2 }; },
  'Dual Wield|Heavy Slash and Fall Back': add(step(-1)),
  'Dual Wield|Heavy Slash and Step In': add(step(1)),
  'Dual Wield|Twin Bleeding Cuts': d => { d.hit = { ...d.hit!, power: 0.35, hits: 2 }; d.effects = [stack('bleed', { of: 'flip100', share: 0.15 })]; }, // sized by one flip: both hits' Bleed
  'Dual Wield|Strike the Bleeding': vs('bleed'),
  'Dual Wield|Spinning Slash and Step': add(step('either')),
  'Dual Wield|Burst Bleed': add({ k: 'burst', stack: 'bleed' }),
  'Dual Wield|Triple Strike': d => { d.hit = { ...d.hit!, power: 0.35, hits: 3 }; },
  'Dual Wield|Twin Strike and Haste': d => { d.hit = { ...d.hit!, power: 0.4, hits: 2 }; d.effects = [selfTok('haste', 2)]; },
  'Dual Wield|Precise Twin Strike': d => { d.hit = { ...d.hit!, power: 0.4, hits: 2, mods: [{ k: 'crit', add: 0.25 }] }; }, // each hit rolls its own crit
  'Dual Wield|Grievous Twin Cuts': d => { d.hit = { ...d.hit!, power: 0.35, hits: 2 }; d.effects = [tok('grievous', 1)]; },
  'Dual Wield|Exposing Twin Cuts': d => { d.hit = { ...d.hit!, power: 0.3, hits: 2 }; d.effects = [tok('vulnerable', 1)]; },
  'Dual Wield|Spread Bleed': add({ k: 'spread', stack: 'bleed' }),
  'Dual Wield|Twin Sweep': d => { d.hit = { ...d.hit!, power: 0.33, hits: 2 }; },                      // both blades across both foes
  'Dual Wield|Reaching Twin Strike': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },             // D-0281 (4)
  'Dual Wield|Deep Bleeding Cut': set(stack('bleed', { of: 'flip100', share: r3(P.dotShare * P.strongStack) })), // D-0281 (4): a strong Bleed sized by a full flip, not the light cut
  // Single Weapon
  'Single Weapon|Advancing Lunge': add(step(1)),
  'Single Weapon|Shielding Strike': add(shieldFx(0.5, 'self')),
  'Single Weapon|Strike and Fall Back': add(step(-1)),
  'Single Weapon|Precise Thrust': hitMod({ k: 'crit', add: 0.3 }),
  'Single Weapon|Strike and Dodge': add(selfTok('dodge', 1)),
  'Single Weapon|Strike the Exposed': vs('vulnerable'),
  'Single Weapon|Lunge and Riposte': set(step(1), st('riposte', 1, { to: 'self', potency: P.riposte1 })),
  'Single Weapon|Charging Lunge': add(step(1, { n: 2 })),                                       // D-0281 (5)
  'Single Weapon|Slash the Marked': markedPayoff,                                               // D-0281 (5)
  // Unarmed
  'Unarmed|Knockback Kick': add(push(1)),
  'Unarmed|Grapple Throw': set({ k: 'if', cond: has('grappled'), then: [{ k: 'end', what: ['grappled'] }, push(2)] }), // the Grapple ends first: a Grappled foe can't be moved
  'Unarmed|Strike the Grappled': vs('grappled'),
  'Unarmed|Grapple Slam': set({ k: 'if', cond: has('grappled'), then: [tok('stun', 1)] }),
  'Unarmed|Triple Punch': d => { d.hit = { ...d.hit!, power: 0.4, hits: 3 }; },
  'Unarmed|Precise Punch': hitMod({ k: 'crit', add: 0.3 }),
  'Unarmed|Punch and Dodge': add(selfTok('dodge', 1)),
  'Unarmed|Healing Punch': add({ k: 'leechHit', share: 0.2 }),
  'Unarmed|Final Punch': add(step(-1, { n: 3 })),                                               // D-0281 (6): the huge blow throws you out of position
  'Unarmed|Punch and Fall Back': add(step(-1)),                                                 // D-0281 (6)
  'Unarmed|Grab and Pull': add(pull(1)),                                                        // DD Bounty Hunter's Come Hither
  // Shooting
  'Shooting|Close Shot': flavor,
  'Shooting|Weak-Point Shot': hitMod({ k: 'crit', add: 0.3 }),
  'Shooting|Ricochet Shot': d => { d.target = { side: 'foe', ranks: [3, 4], area: 'bounce' }; d.hit = { ...d.hit!, splash: r3(0.3 / 0.5) }; },
  'Shooting|Shoot the Marked': markedPayoff,
  'Shooting|Shot and Fall Back': add(step(-1)),
  'Shooting|Pulling Shot': add(pull(1)),
  'Shooting|Double Shot': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },
  'Shooting|Volley at the Marked': markedPayoff,                                                // D-0281 (7)
  // Throwing
  'Throwing|Throw and Fall Back': add(step(-1)),
  'Throwing|Throw and Step In': add(step(1)),
  'Throwing|Deep Throw and Step': add(step('either')),
  'Throwing|Leap and Throw': add(step('any', { first: true })),
  'Throwing|Throw at the Bleeding': vs('bleed'),
  'Throwing|Twin Throw': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },
  'Throwing|Knockback Throw': add(push(1)),
  'Throwing|Bleeding Throw and Fall Back': set(stack('bleed'), step(-1)),
  'Throwing|Throw at the Marked': markedPayoff,                                                 // D-0281 (8); DD Grave Robber's Thrown Dagger
  'Throwing|Heavy Throw and Leap Back': add(step(-1, { n: 2 })),                                // D-0281 (8): out of position
  // Fire
  'Fire|Strong Burn': set(stack('burn', { share: 1.0 })),                                       // F5
  'Fire|Strike the Burning': vs('burn'),
  'Fire|Bolt the Burning': vs('burn'),                                                            // D-0281: a spammable payoff from the back
  'Fire|Detonate Burn': add({ k: 'burst', stack: 'burn' }),
  'Fire|Fire-Vulnerability Bolt': set(tok('fireVuln', 1)),
  'Fire|Make All Foes Fire-Vulnerable': set(tok('fireVuln', 2)),
  'Fire|Festering Fire Bolt': set(tok('festering', 1)),
  'Fire|Spread Burn': add({ k: 'spread', stack: 'burn' }),
  'Fire|Flame Lance': d => { d.target = { ...d.target, ranks: [1, 2] }; d.effects = [stack('burn', { to: 'main' })]; }, // the flame starts at foe 1–2, runs down the line, and sets the first foe alight
  // Frost
  'Frost|Strong Chill': set(stack('chilled', { share: 0.8 })),                                  // F5
  'Frost|Frost Strike and Shield': add(shieldFx(0.3, 'self')),
  'Frost|Chilling Ice Shield': add(st('frostguard', 3, { potency: P.dotShare })),               // F19: potency = Chilled share, flipped at cast
  'Frost|Chill Into Shield': set({ k: 'cashIn', what: 'chilled', per: 'instance', shield: 0.6, gainTo: 'self' }),
  'Frost|Ice Shard and Fall Back': add(step(-1)),
  'Frost|Frost-Vulnerability Bolt': set(tok('frostVuln', 1)),
  'Frost|Stun the Chilled': set({ k: 'if', cond: has('chilled'), then: [tok('stun', 1)] }),
  'Frost|Shatter the Chilled': vs('chilled'),                                                     // DD Bounty Hunter's Finish Him: Frost's own payoff
  // Lightning
  'Lightning|Self-Wounding Heavy Bolt': d => { d.effects = []; d.cost = { ...d.cost, hpShare: 0.1 }; },
  'Lightning|Arcing Bolt': set(stack('shocked', { to: 'main' })),
  'Lightning|Spread Shock': add({ k: 'spread', stack: 'shocked' }),
  'Lightning|Strike the Shocked': vs('shocked'),
  'Lightning|Lightning-Vulnerability Bolt': set(tok('lightningVuln', 1)),
  'Lightning|Knockback Bolt': add(push(1)),
  'Lightning|Jumping Bolt on Kill': add({ k: 'onKill', then: [], carry: true }),
  // Holy
  'Holy|Smite': flavor,
  'Holy|Warding Strike': add(selfTok('ward', 1)),
  'Holy|Bless Ally': set(tok('blessed', 3)),                                                    // F44; D-0227: plain Blessed on a 2★
  'Holy|Bless All Allies': set(tok('blessed', 2)),
  'Holy|Heal All per Blessing': set({ k: 'cashIn', what: 'blessed', per: 'copy', heal: 0.7, gainTo: 'target' }),
  'Holy|Regen Ally': set(regen(0.5)),
  'Holy|Ward All Allies': set(tok('ward', 3)),
  'Holy|Ward Two Allies': set(tok('ward', 3)),
  'Holy|Cleanse and Ward Ally': set({ k: 'cleanse', what: 'all' }, tok('ward', 2)),
  'Holy|Bless and Deathward Ally': set(tok('blessed', 2), tok('deathward', 1)),
  'Holy|Smite All and Clear Corpses': set({ k: 'clearCorpses' }),                                // D-0281: a feeble light that sweeps the fallen away
  'Holy|Clear Corpse to Heal All Allies': set({ k: 'clearCorpses', then: [healFx(0.4, 'allies')] }), // D-0281: last rites for a fallen foe mend the squad
  'Holy|Strong Bless Two Allies': set(tok('blessed', 1, { plus: true })),                         // D-0281: Holy's Blessed+ (3★, D-0227)
  'Holy|Cure Ailments and Heal Ally': add({ k: 'cleanse', what: ['bleed', 'poison', 'burn'] }),  // D-0281: only the damage stacks (statuses.md: ailments)
  // Dark
  'Dark|Bolt the Marked': markedPayoff,                                                          // F11: Dark's Marked payoff
  'Dark|Consume Curses': hitMod({ k: 'morePerBad', more: 0.4, consume: true }),                 // F14
  'Dark|Life-Draining Bolt': add({ k: 'leechHit', share: 0.4 }),
  'Dark|Chaos-Vulnerability Bolt': set(tok('chaosVuln', 1)),
  'Dark|Curse of Bad Luck': set(tok('cursed', 2, { plus: true })),                               // D-0281: Dark inflicts Cursed (its flips go badly)
  'Dark|Pulling Bolt': add(pull(2)),                                                              // DD Occultist's Daemon's Pull: drags a back-rank foe forward
  // Defender
  'Defender|Guard Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 3)]; },
  'Defender|Shield and Guard Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 2), shieldFx(0.4, 'self')]; }, // the guard takes the hits, so the shield is the guard's
  'Defender|Guard Ally and Brace': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 2), selfTok('block', 2)]; },
  'Defender|Taunt and Block All Allies': set(st('taunt', 3, { to: 'self' }), tok('block', 1)),             // you Taunt (D-0281: 3 rounds); every ally gains 1 Block
  'Defender|Shield Strike': add(shieldFx(0.3, 'self')),
  'Defender|Taunt and Deathward Self': set(st('taunt', 3), tok('deathward', 1)),                  // draw the hits and live through the killing one (D-0281: 3 rounds)
  // Berserk
  'Berserk|Reckless Rage': set(tok('strength', 3, { plus: true }), tok('vulnerable', 2)),       // F7, F8; 3 Strength+ paid with 2 Vulnerable
  'Berserk|Reckless Strike': add(selfTok('vulnerable', 1)),
  'Berserk|Self-Wounding Rage and Haste': set(tok('strength', 2, { plus: true }), tok('haste', 2)),     // F8
  'Berserk|Lifesteal and Embolden': set(st('leech', 3), tok('strength', 2)),                                // F17; states ≤3 turns (2026-10-25): Strength fills the budget
  'Berserk|Heal Self, End Rage': add({ k: 'end', what: ['strength'], to: 'self' }),
  'Berserk|Healing Kill': add({ k: 'onKill', then: [healFx(0.4, 'self')] }),
  'Berserk|Desperate Rage': set(tok('strength', 1, { plus: true, copiesPerThirdHpLost: true })),  // F8, F9: 1, up to 3 by HP lost (budget)
  'Berserk|Self-Wounding Three-Foe Whirl': d => { d.cost = { ...d.cost, hpShare: 0.2 }; d.effects = []; },
  'Berserk|Desperate Strike': hitMod({ k: 'desperate', upTo: 1.5 }),
  'Berserk|Self-Wounding Strike': d => { d.effects = []; d.cost = { ...d.cost, hpShare: 0.1 }; },
  'Berserk|Exhausting Heavy Strike': add(selfTok('stun', 1)),                                   // the huge swing leaves you spent
  'Berserk|Enraging Kill': add({ k: 'onKill', then: [selfTok('strength', 1, { plus: true })] }), // F8: Raging → Strength+
  'Berserk|Frenzied Blows': d => { d.hit = { ...d.hit!, power: 0.3, hits: 3 }; },
  'Berserk|Self-Wounding Rage and Act Again': set(tok('strength', 1, { plus: true }), { k: 'extraTurn', to: 'self' }),                          // D-0281: less Raging, a cooldown, and you act again
  // Executioner
  'Executioner|Finishing Blow': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Reaching Execution': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Emboldening Kill': add({ k: 'onKill', then: [selfTok('strength', 1)] }),
  'Executioner|Hastening Kill': add({ k: 'onKill', then: [selfTok('haste', 2)] }),
  'Executioner|Sharpening Kill': add({ k: 'onKill', then: [selfTok('keen', 1)] }),               // D-0281: replaces cooldown cutting
  'Executioner|Two-Foe Finishing Blow': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Execute Outright': add({ k: 'executeBelow', share: 0.2 }),
  'Executioner|Strike the Wounded': vs({ k: 'targetHpBelow', share: 0.5 }),
  'Executioner|Finish the Frailest Anywhere': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Stunning Blow on the Wounded': set({ k: 'if', cond: { k: 'targetHpBelow', share: 0.5 }, then: [tok('stun', 1)] }),
  'Executioner|Grievous Chop': add(tok('grievous', 1)),
  'Executioner|Hook and Pull Forward': add(pull(2)),                                              // D-0281 / DD Bounty Hunter's Come Hither: drags a back-rank foe into reach
  'Executioner|Strike the Stunned': vs('stun'),                                                   // DD Bounty Hunter's Finish Him
  'Executioner|Finishing Blow That Carries On': both(hitMod({ k: 'execute', upTo: 1.5 }), set({ k: 'onKill', then: [], carry: true })),
  // Survivor
  'Survivor|Regenerate': set(regen(0.55)),
  'Survivor|Heal and Calm Self': add(stress(-4, 'self')),
  'Survivor|Deathward and Brace': set(tok('deathward', 1), tok('block', 2)),                          // survive a killing blow once
  'Survivor|Desperate Heal': set(healFx(0.5, 'self', { desperate: 1.0 })),                      // 50%, up to 100% when nearly dead; no cooldown
  'Survivor|Cure and Heal Self': set({ k: 'cashIn', what: 'bad', per: 'kind', heal: 1.0, gainTo: 'self', to: 'self' }), // F14
  'Survivor|Ward and Regenerate': set(tok('ward', 2), regen(0.25)),
  'Survivor|Dodge Attacks': set(tok('dodge', 3)),
  'Survivor|Cure and Ward Self': set({ k: 'cleanse', what: 'all' }, tok('ward', 2)),            // shrug it all off, then keep the next 2 off
  'Survivor|Calm Self': set(stress(-10, 'self')),                                              // D-0281: "gain no stress" cut
  'Survivor|Heal and Deathward Self': add(tok('deathward', 1)),
  'Survivor|Dodge and Fall Back': set(tok('dodge', 3), step(-1)),                                 // DD Shieldbreaker's Serpent Sway: slip away from the front
  // Precision
  'Precision|Cure and Bless Self': set({ k: 'cleanse', what: ['bleed', 'poison', 'burn'] }, tok('blessed', 2)), // D-0281 (18): removes the ailments (statuses.md: Bleed, Poison, Burn), then Blessed
  'Precision|Precise Strike': hitMod({ k: 'crit', add: 0.4 }),
  'Precision|Strong Bless Ally': set(tok('blessed', 2, { plus: true })),
  'Precision|Sharpen Two Allies': set(tok('keen', 1, { plus: true })),                         // Keen+ = the attack crits
  'Precision|Certain Crit': set(tok('keen', 2, { plus: true })),                               // Keen+: a sure crit (D-0226)
  'Precision|Twin Darts': d => { d.hit = { ...d.hit!, power: 0.25, hits: 2 }; },
  // Warfare
  'Warfare|Move Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [{ k: 'allyStep', dir: 'either' }, tok('strength', 2)]; d.noRider = true; }, // D-0215: steps either way + 2 Strength, no rider
  'Warfare|Shield and Move Ally Far Back': add(allyStep(-1, 2)),                               // D-0281 (19): moves of 2 ranks
  'Warfare|Swap and Embolden Allies': set({ k: 'swapPair' }, tok('strength', 1, { plus: true })),            // the pair swap places, each gains Strength+
  'Warfare|Swap and Shield Allies': add({ k: 'swapPair' }),
  'Warfare|Brace and Move Ally Far Up': set(allyStep(1, 2), tok('block', 2)),                  // D-0281 (19)
  'Warfare|Push Far Back and Weaken Foe': set(push(2), tok('weak', 2)),                        // D-0281 (19)
  'Warfare|Pull Far Forward and Sunder Foe': set(pull(2), tok('physicalVuln', 2)),             // D-0281 (19); F6: Sundered = Physical Vulnerability
  'Warfare|Signal Ally to Act Again': set({ k: 'extraTurn' }),                                 // D-0281 (19): once a fight, Warfare's weaker take on Leadership's order
  'Warfare|Slow All Foes and Haste All Allies': set(tok('slow', 3), tok('haste', 3, { to: 'allies' })), // D-0281 (19) slow all foes; DD Man-at-Arms' Bellow and Bolster
  'Warfare|Stun and Knock Back Foe': set(tok('stun', 1), push(3)),                             // DD Man-at-Arms' Rampart: stun the front foe and drive it to the back
  // Leadership
  'Leadership|Calm Ally': set(stress(-9)),
  'Leadership|Order Ally to Act Again': set({ k: 'extraTurn' }),
  'Leadership|Embolden and Calm All Allies': set(tok('strength', 1), stress(-3, 'otherAllies')),
  'Leadership|Calm and Haste All Allies': set(stress(-2), tok('haste', 3)),                    // D-0281: "gain no stress" cut
  'Leadership|Cure Weakness and Embolden Ally': set({ k: 'cleanse', what: ['weak'] }, tok('strength', 2)),
  'Leadership|Brace All Allies and Make Them Vengeful': set(tok('block', 1), st('vengeful', 2)),   // F20 Vengeful: each attack taken gives 1 Strength
  // Performance
  'Performance|Calming Song': set(stress(-5)),
  'Performance|Regen Song': set(regen(0.55)),
  'Performance|Ally Repeats Next Action': set(tok('echo', 1), tok('haste', 2)),                                   // the ally's next action fires twice
  'Performance|Dodging Dance': set(tok('dodge', 3)),
  'Performance|Haste and Dodge Two Allies': set(tok('haste', 3), tok('dodge', 1)),
  'Performance|Dodge All Allies': set(tok('dodge', 2)),
  'Performance|Empower Ally': set(tok('empowered', 3)),                                        // F10
  'Performance|Pull and Expose Foe': set(pull(1), tok('vulnerable', 2)),                           // a distraction lures the foe out of line
  'Performance|Regen Two Allies': set(regen(0.3)),                                              // D-0281 (21): another card that gives Regen
  'Performance|Dance to the Front': set(step(1, { n: 3 }), tok('dodge', 3), tok('haste', 3)),   // DD Jester's Solo: dance to the front, hard to hit
  'Performance|Strike and Leap to the Back': add(step(-1, { n: 3 })),                           // DD Jester's Finale: the big flourish from the front, then back to the rear
  // Animal Companion
  'Animal Companion|Pet Attack, Short Range': flavor,
  'Animal Companion|Pet Hunts the Marked': markedPayoff,                                       // F11: Animal Companion's Marked payoff
  'Animal Companion|Pet Pulling Attack': add(pull(1)),
  'Animal Companion|Pet Comforts Ally': set(stress(-10)),
  'Animal Companion|Pet Empowers Ally': set(tok('empowered', 3)),                              // D-0281 (22): more pet buffs
  // Dirty Fighting
  'Dirty Fighting|Yank Far Forward': add(pull(2)),                                              // D-0281 (23) pull 2; DD Bounty Hunter's Come Hither
  'Dirty Fighting|Yank the Marked Forward': d => { d.target = { side: 'foe', pick: 'marked' }; d.effects = [pull(2)]; }, // D-0281 (23): hook the Marked foe out of the back line
  'Dirty Fighting|Poison the Marked': set({ k: 'if', cond: has('marked'), then: [stack('poison', { share: r3(P.dotShare * P.strongStack) })] }), // D-0281 (23): more cards that play on the Mark
  'Dirty Fighting|Stun the Marked': set({ k: 'if', cond: has('marked'), then: [tok('stun', 1)] }), // D-0281 (23); DD Bounty Hunter's Uppercut on the marked bounty
  'Dirty Fighting|Strike the Debuffed': hitMod({ k: 'morePerBad', more: 0.4 }),                 // F14
  'Dirty Fighting|Strike the Marked': markedPayoff,                                             // Dirty Fighting's Marked payoff
  'Dirty Fighting|Festering Cut': set(tok('festering', 2)),
  'Dirty Fighting|Yank Forward and Expose': set(pull(1), tok('vulnerable', 2)),
  'Dirty Fighting|Elbow and Knee': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },
  // Retaliation
  'Retaliation|Payback Strike': hitMod({ k: 'payback', upTo: 1.5 }),
  'Retaliation|Payback Sweep': hitMod({ k: 'payback', upTo: 1.5 }),
  'Retaliation|Unleash Ripostes': hitMod({ k: 'perSelf', status: 'riposte', more: 0.5, end: true }), // F13
  'Retaliation|Payback Shot': hitMod({ k: 'payback', upTo: 1.5 }),
  'Retaliation|Vengeful Strike': add(st('vengeful', 3, { to: 'self' })),                        // F20: each attack taken gives 1 Strength
  'Retaliation|Healing Strike Back': add({ k: 'leechHit', share: 0.5 }),
  'Retaliation|Guard Ally and Riposte': set(st('guarded', 3), st('riposte', 1, { to: 'self', potency: P.riposte1 })), // you take its hits and strike back
  // D-0281 (24): Taunt 3 rounds draws the hits the Riposte answers (its 1 Block from the Taunt rule); the Riposte at F12's strength for 2+ turns, as Brace and Riposte
  'Retaliation|Dodge and Riposte': set(tok('dodge', 2), st('riposte', 3, { potency: P.riposte2 })), // D-0281 (24): most Retaliation cards add Riposte
  'Retaliation|Light Strike and Strong Riposte': set(st('riposte', 3, { to: 'self', potency: 0.9 })), // D-0281 (24) little damage, strong Riposte; DD Man-at-Arms' Retribution
  // Stealth
  // D-0281 (25): the ambushes are usable only from Stealth (+90 budget), replacing "stronger while Hidden"
  'Stealth|Hide and Fall Back': set(st('stealth'), { k: 'step', dir: -1, n: 2 }),
  'Stealth|Hide and Step': set(st('stealth'), step('either')),
  'Stealth|Ambush and Stay Hidden': set({ k: 'onKill', then: [st('stealth', 3, { to: 'self' })] }), // a kill hides you again
  'Stealth|Strike and Hide': set(st('stealth', 1, { to: 'self' })),                          // gained this turn: lasts through your next turn
  'Stealth|Hide and Sharpen': set(st('stealth', 2), tok('keen', 1)),
  'Stealth|Lunge from Hiding': add(step(1, { n: 2 })),                                          // DD Grave Robber's Lunge: from the back, out of the shadows into the front
  // Doctor
  'Doctor|Bandage Ally': set(regen(0.3), { k: 'cleanse', what: ['bleed'] }),
  'Doctor|Cure and Heal': add({ k: 'cleanse', what: 'all' }),
  'Doctor|Stop Bleed and Poison on All Allies': set({ k: 'cleanse', what: ['bleed', 'poison'] }), // D-0281 (26): the all-allies cards are the weaker ones
  'Doctor|Heal the Frailest': d => { d.target = { side: 'ally', pick: 'lowestHp' }; d.effects = d.effects.map(e => (e.k === 'heal' ? { ...e, triage: 1.0 } : e)); }, // picks the ally with the lowest HP share
  'Doctor|Heal and Deathward': add(tok('deathward', 1)),
  'Doctor|Ward the Whole Squad': set(tok('ward', 2)),                                           // keeps the next bad statuses off the whole squad
  'Doctor|Ward and Regen Ally': set(tok('ward', 2), regen(0.3)),
  'Doctor|Poison Needle': set(stack('poison', { of: 'flip100' })),                              // D-0281 (26) a weak poison attack: the Poison is sized by a full flip; DD Plague Doctor's Noxious Blast
  'Doctor|Scalpel Incision': set(stack('bleed', { of: 'flip100' })),                            // DD Plague Doctor's Incision: a nick that bleeds
  'Doctor|Stimulant Shot for Ally': set(tok('haste', 3), tok('keen', 2)),                       // DD Plague Doctor's Emboldening Vapours: quick and sharp
  // Alchemy
  // D-0281 (27): the attacks hit for 10–20%; the damage is in the Poison and Burn, sized by a full flip (of: 'flip100'), not by the light hit
  'Alchemy|Poison Flask': set(stack('poison', { of: 'flip100', share: 0.6 })),
  'Alchemy|Fire Bomb': d => { d.hit = { ...d.hit!, type: 'Fire' }; d.effects = [stack('burn', { of: 'flip100', share: 0.35 })]; },
  'Alchemy|Regen and Haste Potion': set(regen(0.85), tok('haste', 3)),                          // D-0221 budget: Regen 85%, 3 Haste
  'Alchemy|Poison Gas on All Foes': set(stack('poison', { of: 'flip100', share: 0.45 })),       // a no-hit card flips at 100% for the potency
  'Alchemy|Stunning Flask': set(tok('stun', 1), stack('poison', { of: 'flip100', share: 0.3 })),  // D-0281: Stun on several foes is VERY rare, so the flask stuns one foe and poisons it
  'Alchemy|Burst Poison': add({ k: 'burst', stack: 'poison' }),
  'Alchemy|Cure and Heal Potion': add({ k: 'cleanse', what: 'all' }),
  'Alchemy|Festering Cloud on All Foes': set(tok('festering', 2)),                             // makes the foes' DoTs bite harder: Alchemy's poisons
  'Alchemy|Poison Gas on Foes 3 and 4': set(stack('poison', { of: 'flip100', share: 0.375 })),  // D-0281 (27) area Poison on the back; DD Plague Doctor's Plague Grenade
  'Alchemy|Fire Flask on Foes 1 and 2': d => { d.hit = { ...d.hit!, type: 'Fire' }; d.effects = [stack('burn', { of: 'flip100', share: 0.4 })]; }, // D-0281 (27) area Burn on the front
  // Concentration
  'Concentration|Empower Next Action': set(tok('empowered', 3)),                                // F10
  'Concentration|Slow Heavy Empower': set(tok('empowered', 2, { plus: true }), tok('slow', 1)), // F10
  'Concentration|Repeat Next Action': set(tok('echo', 2)),                                      // F21
  'Concentration|Quick Focus': set(tok('haste', 3), tok('empowered', 2)),
  'Concentration|Cleansing Focus': set({ k: 'cleanse', what: 'all' }, tok('empowered', 1)),
  'Concentration|Warded Focus': set(tok('ward', 1), tok('empowered', 2)),                        // nothing breaks your focus
  'Concentration|Bracing Focus': set(tok('block', 1), tok('empowered', 2)),                     // D-0281: replaces cooldown cutting
  'Concentration|Haste and Repeat Action': set(tok('haste', 3), tok('echo', 1)),
  'Concentration|Lingering Focus': set(tok('lingering', 3), tok('empowered', 1)),
  'Concentration|Strong Lingering Focus': set(tok('empowered', 1, { plus: true }), tok('lingering', 3)),
  'Concentration|Calming Focus': set(stress(-5, 'self'), tok('empowered', 1)),
  'Concentration|Shielding Focus': add(tok('empowered', 1)),
  'Concentration|Keen Focus': set(tok('keen', 2), tok('empowered', 1)),
  'Concentration|Blessed Focus': set(tok('blessed', 2), tok('empowered', 1)),
  'Concentration|Repeat and Empower Next Action': set(tok('echo', 1), tok('empowered', 1, { plus: true })),
  'Concentration|Healing Focus': add(tok('empowered', 1)),                                      // D-0281 (28): a weak self heal
  // Carousing (F16: the hangover lands when the buff's last copy goes, or the state ends)
  'Carousing|Emboldening Drink': set(tok('strength', 3, { plus: true, then: [tok('slow', 1)] })),
  'Carousing|Bracing Painkiller': set(tok('block', 3, { plus: true, then: [tok('weak', 1)] })),
  'Carousing|Haste and Embolden Stimulant': set(tok('haste', 3, { then: [tok('weak', 2)] }), tok('strength', 3, { plus: true })),
  'Carousing|Triple-Buff Drink': set(tok('strength', 3), tok('haste', 3), tok('block', 3, { then: [tok('stun', 1)] })),
  'Carousing|Dodging Drink': set(tok('dodge', 3, { plus: true, then: [tok('slow', 1)] })),
  'Carousing|Emboldening Drink for All': set(tok('strength', 3, { then: [tok('slow', 1)] })),
  'Carousing|Calm Ally with a Drink': set(stress(-13)),                                              // liquid courage (D-0281: "gain no stress" cut)
  'Carousing|Calming Drink': set(stress(-17, 'self')),                                                // liquid courage, for yourself
  'Carousing|Healing Drink': set(healFx(1.75, 'self'), selfTok('weak', 1)),                          // a stiff tonic: it mends you, and your next swing is sloppy
  'Carousing|Blessing Drink': set(tok('blessed', 3, { plus: true, then: [tok('slow', 1)] })),       // liquid luck
  'Carousing|Taunting Drink': set(st('taunt', 3), tok('block', 3, { plus: true, then: [tok('slow', 1)] })), // D-0281: Taunt 3 rounds and strong Block; the hangover when the Block runs out
  'Carousing|Poisoned Bottle': set(stack('poison', { of: 'flip100', share: 0.55 })),            // D-0281 (29): a strong Poison from a tiny hit, sized by a full flip
  'Carousing|Cure and Heal Drink': add({ k: 'cleanse', what: 'all' }),                          // DD Hellion's Adrenaline Rush: shake off what ails you
  // Beast Blood
  'Beast Blood|Pounce': add(step(1, { n: 2 })),                                                 // D-0281 (30): the leap lands you out of position, so it hits harder
  'Beast Blood|Regen Self': set(regen(0.5)),
  'Beast Blood|Strike the Marked Prey': vs('marked'),
  'Beast Blood|Pounce on the Marked Prey': d => { d.target = { side: 'foe', pick: 'marked' }; d.effects.push(step(1)); },
  'Beast Blood|Bite the Wounded': vs({ k: 'targetHpBelow', share: 0.5 }),
  'Beast Blood|Dragging Bite': add(pull(1)),
  'Beast Blood|Healing Bite': add({ k: 'leechHit', share: 0.3 }),
  'Beast Blood|Stunning Pounce': set(step(1), tok('stun', 1)),
  'Beast Blood|Rake the Marked Prey': vs('marked'),                                             // D-0281 (30): more damage with the Mark
  // Ancient Blood (the bloodline's status: the hit type's own stack, D-0204 F22)
  'Ancient Blood|Close Breath': set({ k: 'elementStack' }),
  'Ancient Blood|Three-Foe Breath': set({ k: 'elementStack' }),
  'Ancient Blood|Back-Rank Breath': set({ k: 'elementStack' }),
  'Ancient Blood|Embolden Self': set(tok('strength', 2)),
  'Ancient Blood|Self-Wounding Breath': d => { d.effects = [{ k: 'elementStack' }]; d.cost = { ...d.cost, hpShare: 0.15 }; },
  'Ancient Blood|Any-Element Breath': d => { d.hit = { power: 0.5, type: 'anyElement' }; d.effects = [{ k: 'elementStack' }]; },
  'Ancient Blood|Piercing Breath': d => { d.target = { ...d.target, ranks: [1, 2] }; d.effects = [{ k: 'elementStack' }]; }, // the breath starts at foe 1–2 and runs down the line
  'Ancient Blood|Strong Status Breath': set({ k: 'elementStack', share: 0.8 }),               // F5: strong, as Strong Chill
  'Ancient Blood|Cleanse and Mend Self': add({ k: 'cleanse', what: 'all' }),
};
/** FX entries that model the power column themselves. */
const OWN_POWER = new Set(['Survivor|Desperate Heal', 'Survivor|Cure and Heal Self', 'Ancient Blood|Any-Element Breath']);

// ============================================================ build

function convert(skill: SkillDef, line: string): Ability {
  const [star, name, from, tgt, power, effect, cst] = line.split('|') as [string, string, string, string, string, string, string];
  const id = `${skill.name}|${name}`;
  const t = target(tgt);
  if (!t) throw new Error(`${id}: target "${tgt}"`);
  const d: Draft = { id, name, skill: skill.name, star: +star, from: ranks(from), target: t, effects: [], _amountTo: t.side === 'self' ? 'self' : 'target' };
  const c = cost(cst); if (c) d.cost = c;
  const powerOk = amount(power, d, skill.type);
  const fx = FX[id];
  if (!powerOk && !OWN_POWER.has(id)) throw new Error(`${id}: power "${power}"`);
  if (effect) {
    const plain = plainStatuses(effect, t.side === 'foe');
    if (plain) d.effects.push(...plain);
    else if (!fx) throw new Error(`${id}: effect "${effect}"`);
  }
  fx?.(d);
  tauntRule(d);
  const { _amountTo, ...ab } = d;
  void _amountTo;
  return ab;
}

/** One baseline row ("star|name|from|target|power|effect|cost|flags") as the ability it becomes, before the merc-only ally-heal rule (tests, card work). */
export const convertRow = (skill: string, line: string): Ability => convert(SKILLS[skill]!, line);

/** Card rules: one per class of card, applied by formula (never by name). Taunt comes with 1 Block (E-0012 `taunt` gave N Block for N turns;
 * D-0281: a card must afford Taunt 3 rounds with a small hit or a self shield, so the Block is 1 whatever the turns). */
function tauntRule(d: Draft): void {
  const taunt = d.effects.find((e): e is StateFx => e.k === 'state' && e.state === 'taunt');
  if (taunt && !d.effects.some(e => e.k === 'token' && e.token === 'block')) d.effects.push(tok('block', 1, taunt.to ? { to: taunt.to } : {}));
}
/** Merc side only: ally heals ×0.8 with no cooldown (D-0121 → D-0173). Foe kits use the card as written (E-0012 applied it to mercs only). */
function allyHealRule(a: Ability): Ability {
  if (a.target.side !== 'ally' || !a.effects.some(e => e.k === 'heal')) return a;
  const o: Ability = { ...a, effects: a.effects.map(e => (e.k === 'heal' && e.power ? { ...e, power: r3(e.power * P.allyHealMult) } : e)) };
  if (o.cost?.cd) { const { cd, ...rest } = o.cost; void cd; if (Object.keys(rest).length) o.cost = rest; else delete o.cost; }
  return o;
}

/** Every merc ability by id ('Skill|Name'), in baseline order, with the merc-side card rules. */
export const ABILITIES: Record<string, Ability> = {};
/** The same cards before the merc-only ally-heal rule: what foe kits draw on. */
export const BASE_ABILITIES: Record<string, Ability> = {};
/** Ability ids per skill, in baseline order. */
export const SKILL_ABILITIES: Record<string, string[]> = {};
for (const [skillName, lines] of Object.entries(BASELINE)) {
  const skill = SKILLS[skillName];
  if (!skill) throw new Error('unknown skill ' + skillName);
  SKILL_ABILITIES[skillName] = [];
  for (const line of lines) { const ab = convert(skill, line); BASE_ABILITIES[ab.id] = ab; ABILITIES[ab.id] = allyHealRule(ab); SKILL_ABILITIES[skillName].push(ab.id); }
}

/** D-0281 renamed or cut cards (ids are 'Skill|Name'): an old id → the card that took its place in the same skill, so old saves' prerolled ids,
 * deals and AI requests still resolve (as MOD_RENAMED for mods). Every stored ability id is read through `abilityId` (`ability` does it). */
export const ABILITY_RENAMED: Record<string, string> = Object.fromEntries(Object.entries({
  'Two-handed': { 'Reckless Strike': 'Reckless Swing', 'Weakening Strike': 'Weakening Swing', 'Strike and Step In': 'Heavy Strike', 'Grievous Strike': 'Grievous Swing' },
  Polearm: { 'Advancing Lunge': 'Advancing Thrust' },
  'Weapon and Shield': { 'Shield Self': 'Raise Shield', 'Shield Ally': 'Shield Over Ally', 'Shield All Allies': 'Shield Over All Allies', 'Taunting Strike': 'Strike and Taunt' },
  'Single Weapon': { 'Strike and Riposte': 'Slash and Riposte', 'Strike and Sharpen': 'Slash and Sharpen' },
  Unarmed: { 'Healing Bite': 'Healing Punch' },
  Holy: { 'Smite All Foes': 'Smite All and Clear Corpses' },
  Dark: { 'Marking and Exposing Curse': 'Marking Curse', 'Blinding Curse': 'Curse of Bad Luck', 'Weaken All Foes': 'Weakening Curse on All Foes', 'Poison All Foes': 'Poison Curse on All Foes' },
  Defender: { 'Brace Ally': 'Brace Another Ally' },
  Executioner: { 'Cooldown-Cutting Kill': 'Sharpening Kill', 'Grievous Strike': 'Grievous Chop' },
  Survivor: { Brace: 'Brace for Hits', 'Shield Self': 'Shield Self While Hurt', 'Calm and Steady Self': 'Calm Self' },
  Precision: { 'Cure Blind and Bless': 'Cure and Bless Self', 'Bless All Allies': 'Bless Two Allies', 'Strike and Sharpen': 'Dart and Sharpen', 'Precise Shot': 'Pinpoint Dart', 'Clean Strike': 'Precise Strike' },
  Warfare: { 'Shield and Move Back Ally': 'Shield and Move Ally Far Back', 'Weaken All Foes': 'Weaken Every Foe', 'Brace and Move Up Ally': 'Brace and Move Ally Far Up',
    'Push Back and Weaken Foe': 'Push Far Back and Weaken Foe', 'Pull and Sunder Foe': 'Pull Far Forward and Sunder Foe' },
  Leadership: { 'Brace Ally': 'Order Ally to Brace', 'Steady All Allies': 'Brace All Allies', 'Steady and Brace Ally': 'Haste and Brace Ally', 'Cut Cooldowns and Embolden Ally': 'Hurry and Embolden Ally' },
  Performance: { 'Haste and Steady All Allies': 'Haste and Embolden All Allies' },
  'Animal Companion': { 'Pet Slowing Attack, Long Range': 'Pet Slowing Attack', 'Pet Shields You': 'Pet Shields Ally', 'Pet Three-Foe Attack': 'Pet Two-Foe Attack', 'Pet Attack, Long Range': 'Pet Attack, Any Foe' },
  'Dirty Fighting': { 'Yank Forward': 'Yank Far Forward' },
  Retaliation: { 'Strike Back at Attacker': 'Strike Back and Riposte', 'Shoot Back at Attacker': 'Shoot Back and Riposte' },
  Stealth: { 'Ambush Shot': 'Thrown Knife' },
  Doctor: { 'Heal Ally': 'Patch Up Ally', 'Heal All Allies': 'Patch Up All Allies', 'Heal Two Allies': 'Heal a Front Ally', 'Cure All Allies': 'Stop Bleed and Poison on All Allies',
    'Calm Ally': 'Patch Up Ally', 'Cure and Calm Ally': 'Cure and Heal', 'Brace Ally': 'Ward and Regen Ally', 'Ward All Allies': 'Ward the Whole Squad' },
  Alchemy: { 'Poison All Foes': 'Poison Gas on All Foes', 'Festering Flask': 'Festering Cloud on All Foes' },
  Concentration: { 'Cooldown-Cutting Focus': 'Bracing Focus' },
  Carousing: { 'Calm and Steady Ally': 'Calm Ally with a Drink' },
} as Record<string, Record<string, string>>).flatMap(([skill, m]) => Object.entries(m).map(([o, n]) => [`${skill}|${o}`, `${skill}|${n}`])));
/** a stored ability id as it is called now (an old save's id maps to the card that took its place) */
export const abilityId = (id: string): string => (ABILITIES[id] ? id : ABILITY_RENAMED[id] ?? id);

export const ability = (id0: string): Ability => {
  const id = abilityId(id0), a = ABILITIES[id];
  if (!a) throw new Error('no ability ' + id);
  return JSON.parse(JSON.stringify(a)) as Ability; // callers get their own copy
};
/** the catalog's own card, not a copy: for reading only (hot paths like the merc roll, where a copy per lookup was most of the cost) */
export const abilityRef = (id0: string): Readonly<Ability> => {
  const id = abilityId(id0), a = ABILITIES[id];
  if (!a) throw new Error('no ability ' + id);
  return a;
};
export const skillAbilities = (skill: string): Ability[] => (SKILL_ABILITIES[skill] ?? []).map(ability);

// ============================================================ card classes (shared by mercgen, foes, mods)

export const isDamaging = (a: Ability): boolean => !!a.hit && a.target.side === 'foe';
export const isLimited = (a: Ability): boolean => !!(a.cost?.cd || a.cost?.usesFight != null || a.cost?.usesQuest != null || a.cost?.only); // D-0281: a card usable only from Stealth (or while hurt) is no default attack
/** A default attack: any 0-cd damaging ability with unlimited uses (E-0007). */
export const isZeroCdAttack = (a: Ability): boolean => isDamaging(a) && !isLimited(a);
export const healsTarget = (a: Ability): boolean => a.effects.some(e => e.k === 'heal');
/** A support card: neither damages nor heals, targets an ally or self (E-0012 isSupport; D-0121 → D-0173 riders). */
export const isSupport = (a: Ability): boolean => !isDamaging(a) && !healsTarget(a) && (a.target.side === 'ally' || a.target.side === 'self');
export const ALL_RANKS = R4;
