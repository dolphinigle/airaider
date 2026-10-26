// Merc abilities: all 511 bases of the 31 battle skills (15 a skill, D-0279; 17 with the two plain-attack alternatives of D-0280) (E-0007 baseline.mjs, D-0200), converted to the types.ts schema.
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
}

const sk = (name: string, attrs: Stat[], kind: SkillKind, type: DamageType | 'bloodline' = 'Physical', o: Partial<SkillDef> = {}): SkillDef => ({ name, attrs, kind, type, ...o });
export const SKILLS: Record<string, SkillDef> = Object.fromEntries([
  sk('Two-handed', ['STR'], 'weapon'),
  sk('Polearm', ['STR'], 'weapon'),
  sk('Weapon and Shield', ['STR', 'CON'], 'weapon'),
  sk('Dual Wield', ['DEX', 'STR'], 'weapon'),
  sk('Single Weapon', ['STR', 'DEX'], 'weapon'),
  sk('Unarmed', ['STR', 'DEX'], 'weapon'),
  sk('Shooting', ['DEX'], 'weapon'),
  sk('Throwing', ['STR', 'DEX'], 'weapon'),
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
const step = (dir: 1 | -1 | 'either' | 'any', o: { first?: boolean } = {}): Effect => ({ k: 'step', dir, n: 1, ...o });
const push = (n: number): Effect => ({ k: 'push', n });
const pull = (n: number): Effect => ({ k: 'pull', n });
const stress = (n: number, to?: EffectTo): Effect => ({ k: 'stress', n, ...(to ? { to } : {}) });
const has = (status: StatusKey): Condition => ({ k: 'targetHas', status });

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
const markedPayoff = hitMod({ k: 'moreVs', cond: has('marked'), more: 0.5 }); // D-0204 F11 (working size: 50% more)

const FX: Record<string, FxFn> = {
  // Two-handed
  'Two-handed|Knockback Strike': add(push(1)),
  'Two-handed|Three-Foe Cleave': add(selfTok('slow', 1), selfTok('vulnerable', 1)),          // F7 Staggered → Slow + Vulnerable
  'Two-handed|Reckless Strike': add(selfTok('vulnerable', 1)),                                 // F7
  'Two-handed|Swing Through on Kill': add({ k: 'onKill', then: [], carry: true }),
  'Two-handed|Strike the Sundered': hitMod({ k: 'moreVs', cond: has('physicalVuln'), more: 0.5 }),
  'Two-handed|Strike and Step In': add(step(1)),
  'Two-handed|Grievous Strike': add(tok('grievous', 1)),                                        // the wound stops the next heal short
  // Polearm
  'Polearm|Advancing Lunge': add(step(1)),
  'Polearm|Retreating Jab': add(step(-1)),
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
  'Dual Wield|Strike the Bleeding': hitMod({ k: 'moreVs', cond: has('bleed'), more: 0.5 }),
  'Dual Wield|Spinning Slash and Step': add(step('either')),
  'Dual Wield|Burst Bleed': add({ k: 'burst', stack: 'bleed' }),
  'Dual Wield|Triple Strike': d => { d.hit = { ...d.hit!, power: 0.35, hits: 3 }; },
  'Dual Wield|Twin Strike and Haste': d => { d.hit = { ...d.hit!, power: 0.4, hits: 2 }; d.effects = [selfTok('haste', 2)]; },
  'Dual Wield|Precise Twin Strike': d => { d.hit = { ...d.hit!, power: 0.4, hits: 2, mods: [{ k: 'crit', add: 0.25 }] }; }, // each hit rolls its own crit
  'Dual Wield|Grievous Twin Cuts': d => { d.hit = { ...d.hit!, power: 0.35, hits: 2 }; d.effects = [tok('grievous', 1)]; },
  'Dual Wield|Exposing Twin Cuts': d => { d.hit = { ...d.hit!, power: 0.3, hits: 2 }; d.effects = [tok('vulnerable', 1)]; },
  'Dual Wield|Spread Bleed': add({ k: 'spread', stack: 'bleed' }),
  'Dual Wield|Twin Sweep': d => { d.hit = { ...d.hit!, power: 0.33, hits: 2 }; },                      // both blades across both foes
  // Single Weapon
  'Single Weapon|Advancing Lunge': add(step(1)),
  'Single Weapon|Shielding Strike': add(shieldFx(0.5, 'self')),
  'Single Weapon|Strike and Fall Back': add(step(-1)),
  'Single Weapon|Precise Thrust': hitMod({ k: 'crit', add: 0.3 }),
  'Single Weapon|Strike and Dodge': add(selfTok('dodge', 1)),
  'Single Weapon|Strike the Exposed': hitMod({ k: 'moreVs', cond: has('vulnerable'), more: 0.5 }),
  'Single Weapon|Lunge and Riposte': set(step(1), st('riposte', 1, { to: 'self', potency: P.riposte1 })),
  // Unarmed
  'Unarmed|Knockback Kick': add(push(1)),
  'Unarmed|Grapple Throw': set({ k: 'if', cond: has('grappled'), then: [{ k: 'end', what: ['grappled'] }, push(2)] }), // the Grapple ends first: a Grappled foe can't be moved
  'Unarmed|Strike the Grappled': hitMod({ k: 'moreVs', cond: has('grappled'), more: 0.8 }),
  'Unarmed|Grapple Slam': set({ k: 'if', cond: has('grappled'), then: [tok('stun', 1)] }),
  'Unarmed|Triple Punch': d => { d.hit = { ...d.hit!, power: 0.4, hits: 3 }; },
  'Unarmed|Precise Punch': hitMod({ k: 'crit', add: 0.3 }),
  'Unarmed|Punch and Dodge': add(selfTok('dodge', 1)),
  'Unarmed|Healing Bite': add({ k: 'leechHit', share: 0.2 }),
  // Shooting
  'Shooting|Close Shot': flavor,
  'Shooting|Weak-Point Shot': hitMod({ k: 'crit', add: 0.3 }),
  'Shooting|Ricochet Shot': d => { d.target = { side: 'foe', ranks: [3, 4], area: 'bounce' }; d.hit = { ...d.hit!, splash: r3(0.3 / 0.5) }; },
  'Shooting|Shoot the Marked': markedPayoff,
  'Shooting|Shot and Fall Back': add(step(-1)),
  'Shooting|Pulling Shot': add(pull(1)),
  'Shooting|Double Shot': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },
  // Throwing
  'Throwing|Throw and Fall Back': add(step(-1)),
  'Throwing|Throw and Step In': add(step(1)),
  'Throwing|Deep Throw and Step': add(step('either')),
  'Throwing|Leap and Throw': add(step('any', { first: true })),
  'Throwing|Throw at the Bleeding': hitMod({ k: 'moreVs', cond: has('bleed'), more: 0.5 }),
  'Throwing|Twin Throw': d => { d.hit = { ...d.hit!, power: 0.45, hits: 2 }; },
  'Throwing|Knockback Throw': add(push(1)),
  'Throwing|Bleeding Throw and Fall Back': set(stack('bleed'), step(-1)),
  // Fire
  'Fire|Strong Burn': set(stack('burn', { share: 1.0 })),                                       // F5
  'Fire|Strike the Burning': hitMod({ k: 'moreVs', cond: has('burn'), more: 0.5 }),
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
  // Lightning
  'Lightning|Self-Wounding Heavy Bolt': d => { d.effects = []; d.cost = { ...d.cost, hpShare: 0.1 }; },
  'Lightning|Arcing Bolt': set(stack('shocked', { to: 'main' })),
  'Lightning|Spread Shock': add({ k: 'spread', stack: 'shocked' }),
  'Lightning|Strike the Shocked': hitMod({ k: 'moreVs', cond: has('shocked'), more: 0.5 }),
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
  // Dark
  'Dark|Bolt the Marked': markedPayoff,                                                          // F11: Dark's Marked payoff
  'Dark|Consume Curses': hitMod({ k: 'morePerBad', more: 0.4, consume: true }),                 // F14
  'Dark|Life-Draining Bolt': add({ k: 'leechHit', share: 0.4 }),
  'Dark|Chaos-Vulnerability Bolt': set(tok('chaosVuln', 1)),
  // Defender
  'Defender|Guard Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 3)]; },
  'Defender|Shield and Guard Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 2), shieldFx(0.4, 'self')]; }, // the guard takes the hits, so the shield is the guard's
  'Defender|Guard Ally and Brace': d => { d.target = { side: 'ally', other: true }; d.effects = [st('guarded', 2), selfTok('block', 2)]; },
  'Defender|Taunt and Block All Allies': set(st('taunt', 2, { to: 'self' }), tok('block', 1)),             // you Taunt; every ally gains 1 Block
  'Defender|Shield Strike': add(shieldFx(0.3, 'self')),
  'Defender|Taunt and Deathward Self': set(st('taunt', 2), tok('deathward', 1)),                  // draw the hits and live through the killing one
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
  // Executioner
  'Executioner|Finishing Blow': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Reaching Execution': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Emboldening Kill': add({ k: 'onKill', then: [selfTok('strength', 1)] }),
  'Executioner|Hastening Kill': add({ k: 'onKill', then: [selfTok('haste', 2)] }),
  "Executioner|Cooldown-Cutting Kill": add({ k: 'onKill', then: [{ k: 'cooldowns', delta: -3 }] }),  // a kill resets your other cards
  'Executioner|Two-Foe Finishing Blow': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Execute Outright': add({ k: 'executeBelow', share: 0.2 }),
  'Executioner|Strike the Wounded': hitMod({ k: 'moreVs', cond: { k: 'targetHpBelow', share: 0.5 }, more: 0.8 }),
  'Executioner|Finish the Frailest Anywhere': hitMod({ k: 'execute', upTo: 1.5 }),
  'Executioner|Stunning Blow on the Wounded': set({ k: 'if', cond: { k: 'targetHpBelow', share: 0.5 }, then: [tok('stun', 1)] }),
  'Executioner|Grievous Strike': add(tok('grievous', 1)),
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
  'Survivor|Calm and Steady Self': set(stress(-7, 'self'), st('steeled', 3)),                  // F18 Steeled: gains no stress
  'Survivor|Heal and Deathward Self': add(tok('deathward', 1)),
  // Precision
  'Precision|Cure Blind and Bless': set({ k: 'cleanse', what: ['cursed'] }, tok('blessed', 2)),
  'Precision|Precise Strike': hitMod({ k: 'crit', add: 0.4 }),
  'Precision|Strong Bless Ally': set(tok('blessed', 2, { plus: true })),
  'Precision|Sharpen Two Allies': set(tok('keen', 1, { plus: true })),                         // Keen+ = the attack crits
  'Precision|Certain Crit': set(tok('keen', 2, { plus: true })),                               // Keen+: a sure crit (D-0226)
  'Precision|Precise Shot': hitMod({ k: 'crit', add: 0.4 }),
  // Warfare
  'Warfare|Move Ally': d => { d.target = { side: 'ally', other: true }; d.effects = [{ k: 'allyStep', dir: 'either' }, tok('strength', 2)]; d.noRider = true; }, // D-0215: steps either way + 2 Strength, no rider
  'Warfare|Shield and Move Back Ally': add({ k: 'allyStep', dir: -1 }),
  'Warfare|Swap and Embolden Allies': set({ k: 'swapPair' }, tok('strength', 1, { plus: true })),            // the pair swap places, each gains Strength+
  'Warfare|Swap and Shield Allies': add({ k: 'swapPair' }),
  'Warfare|Brace and Move Up Ally': set({ k: 'allyStep', dir: 1 }, tok('block', 2)),
  'Warfare|Push Back and Weaken Foe': set(push(1), tok('weak', 2)),
  'Warfare|Pull and Sunder Foe': set(pull(1), tok('physicalVuln', 2)),                          // F6: Sundered = Physical Vulnerability
  // Leadership
  'Leadership|Calm Ally': set(stress(-9)),
  'Leadership|Order Ally to Act Again': set({ k: 'extraTurn' }),
  'Leadership|Embolden and Calm All Allies': set(tok('strength', 1), stress(-3, 'otherAllies')),
  'Leadership|Steady All Allies': set(st('steeled', 3), stress(-2)),                            // F18 Steeled: gains no stress
  'Leadership|Steady and Brace Ally': set(st('steeled', 3), tok('block', 2)),
  'Leadership|Cure Weakness and Embolden Ally': set({ k: 'cleanse', what: ['weak'] }, tok('strength', 2)),
  'Leadership|Cut Cooldowns and Embolden Ally': set({ k: 'cooldowns', delta: -3 }, tok('strength', 2)),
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
  'Performance|Haste and Steady All Allies': set(tok('haste', 3), st('steeled', 3)),           // F18 Steeled: gains no stress
  // Animal Companion
  'Animal Companion|Pet Attack, Short Range': flavor,
  'Animal Companion|Pet Hunts the Marked': markedPayoff,                                       // F11: Animal Companion's Marked payoff
  'Animal Companion|Pet Pulling Attack': add(pull(1)),
  'Animal Companion|Pet Comforts Ally': set(stress(-10)),
  // Dirty Fighting
  'Dirty Fighting|Yank Forward': add(pull(1)),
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
  // Stealth
  'Stealth|Ambush Strike': hitMod({ k: 'whileStealth', power: 1.3 }),
  'Stealth|Ambush Shot': hitMod({ k: 'whileStealth', power: 1.0 }),
  'Stealth|Hide and Fall Back': set(st('stealth'), { k: 'step', dir: -1, n: 2 }),
  'Stealth|Hide and Step': set(st('stealth'), step('either')),
  'Stealth|Ambush and Stay Hidden': both(hitMod({ k: 'whileStealth', power: 1.2 }), set({ k: 'onKill', then: [], keepStealth: true })),
  'Stealth|Ambush Anywhere': hitMod({ k: 'whileStealth', power: 1.1, reachAny: true }),
  'Stealth|Bleeding Ambush': both(hitMod({ k: 'whileStealth', power: 1.0 }), set(stack('bleed'))), // the Bleed flips its own coins, not the Stealth hit's (D-0255; open: D-0259)
  'Stealth|Strike and Hide': set(st('stealth', 1, { to: 'self' })),                          // gained this turn: lasts through your next turn
  'Stealth|Ambush the Frailest': hitMod({ k: 'whileStealth', power: 1.2 }),
  'Stealth|Ambush Two Foes': hitMod({ k: 'whileStealth', power: 0.9 }),
  'Stealth|Hide and Sharpen': set(st('stealth', 2), tok('keen', 1)),
  'Stealth|Stunning Ambush': both(hitMod({ k: 'whileStealth', power: 0.9 }), set(tok('stun', 1))),
  'Stealth|Blinding Ambush': both(hitMod({ k: 'whileStealth', power: 0.8 }), set(tok('cursed', 1))),
  // Doctor
  'Doctor|Bandage Ally': set(regen(0.3), { k: 'cleanse', what: ['bleed'] }),
  'Doctor|Cure and Heal': add({ k: 'cleanse', what: 'all' }),
  'Doctor|Cure All Allies': set({ k: 'cleanse', what: 'all' }),
  'Doctor|Heal the Frailest': d => { d.target = { side: 'ally', pick: 'lowestHp' }; d.effects = d.effects.map(e => (e.k === 'heal' ? { ...e, triage: 1.0 } : e)); }, // picks the ally with the lowest HP share
  'Doctor|Heal and Deathward': add(tok('deathward', 1)),
  'Doctor|Calm Ally': set(stress(-8)),
  'Doctor|Cure and Calm Ally': set({ k: 'cleanse', what: 'all' }, stress(-3)),
  'Doctor|Ward All Allies': set(tok('ward', 3)),                                                // keeps the next bad statuses off the whole squad
  'Doctor|Ward and Regen Ally': set(tok('ward', 2), regen(0.3)),
  // Alchemy
  'Alchemy|Poison Flask': set(stack('poison', { share: 0.8 })),                                 // F5
  'Alchemy|Fire Bomb': d => { d.hit = { ...d.hit!, type: 'Fire' }; },
  'Alchemy|Regen and Haste Potion': set(regen(0.85), tok('haste', 3)),                          // D-0221 budget: Regen 85%, 3 Haste
  'Alchemy|Poison All Foes': set(stack('poison', { of: 'flip100', share: 0.4 })),               // a no-hit card flips at 100% for the potency
  'Alchemy|Burst Poison': add({ k: 'burst', stack: 'poison' }),
  'Alchemy|Cure and Heal Potion': add({ k: 'cleanse', what: 'all' }),
  'Alchemy|Festering Flask': set(tok('festering', 2)),                                         // makes the foe's DoTs bite harder: Alchemy's poisons
  // Concentration
  'Concentration|Empower Next Action': set(tok('empowered', 3)),                                // F10
  'Concentration|Slow Heavy Empower': set(tok('empowered', 2, { plus: true }), tok('slow', 1)), // F10
  'Concentration|Repeat Next Action': set(tok('echo', 2)),                                      // F21
  'Concentration|Quick Focus': set(tok('haste', 3), tok('empowered', 2)),
  'Concentration|Cleansing Focus': set({ k: 'cleanse', what: 'all' }, tok('empowered', 1)),
  'Concentration|Warded Focus': set(tok('ward', 1), tok('empowered', 2)),                        // nothing breaks your focus
  'Concentration|Cooldown-Cutting Focus': set({ k: 'cooldowns', delta: -2 }, tok('empowered', 2)),
  'Concentration|Haste and Repeat Action': set(tok('haste', 3), tok('echo', 1)),
  'Concentration|Lingering Focus': set(tok('lingering', 3), tok('empowered', 1)),
  'Concentration|Strong Lingering Focus': set(tok('empowered', 1, { plus: true }), tok('lingering', 3)),
  'Concentration|Calming Focus': set(stress(-5, 'self'), tok('empowered', 1)),
  'Concentration|Shielding Focus': add(tok('empowered', 1)),
  'Concentration|Keen Focus': set(tok('keen', 2), tok('empowered', 1)),
  'Concentration|Blessed Focus': set(tok('blessed', 2), tok('empowered', 1)),
  'Concentration|Repeat and Empower Next Action': set(tok('echo', 1), tok('empowered', 1, { plus: true })),
  // Carousing (F16: the hangover lands when the buff's last copy goes, or the state ends)
  'Carousing|Emboldening Drink': set(tok('strength', 3, { plus: true, then: [tok('slow', 1)] })),
  'Carousing|Bracing Painkiller': set(tok('block', 3, { plus: true, then: [tok('weak', 1)] })),
  'Carousing|Haste and Embolden Stimulant': set(tok('haste', 3, { then: [tok('weak', 2)] }), tok('strength', 3, { plus: true })),
  'Carousing|Triple-Buff Drink': set(tok('strength', 3), tok('haste', 3), tok('block', 3, { then: [tok('stun', 1)] })),
  'Carousing|Dodging Drink': set(tok('dodge', 3, { plus: true, then: [tok('slow', 1)] })),
  'Carousing|Emboldening Drink for All': set(tok('strength', 3, { then: [tok('slow', 1)] })),
  'Carousing|Calm and Steady Ally': set(stress(-11), st('steeled', 3)),                                // liquid courage
  'Carousing|Calming Drink': set(stress(-14, 'self'), st('steeled', 3)),                              // liquid courage, for yourself
  'Carousing|Healing Drink': set(healFx(1.75, 'self'), selfTok('weak', 1)),                          // a stiff tonic: it mends you, and your next swing is sloppy
  'Carousing|Blessing Drink': set(tok('blessed', 3, { plus: true, then: [tok('slow', 1)] })),       // liquid luck
  'Carousing|Taunting Drink': set(st('taunt', 3, { then: [tok('slow', 1)] })),                       // the hangover when the Taunt ends (its Block comes from the Taunt rule)
  // Beast Blood
  'Beast Blood|Pounce': add(step(1)),
  'Beast Blood|Regen Self': set(regen(0.5)),
  'Beast Blood|Strike the Marked Prey': hitMod({ k: 'moreVs', cond: has('marked'), more: 0.8 }),
  'Beast Blood|Pounce on the Marked Prey': d => { d.target = { side: 'foe', pick: 'marked' }; d.effects.push(step(1)); },
  'Beast Blood|Bite the Wounded': hitMod({ k: 'moreVs', cond: { k: 'targetHpBelow', share: 0.5 }, more: 0.8 }),
  'Beast Blood|Dragging Bite': add(pull(1)),
  'Beast Blood|Healing Bite': add({ k: 'leechHit', share: 0.3 }),
  'Beast Blood|Stunning Pounce': set(step(1), tok('stun', 1)),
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

/** Card rules: one per class of card, applied by formula (never by name). Taunt N turns comes with N Block (E-0012 `taunt`, migration.md constants). */
function tauntRule(d: Draft): void {
  const taunt = d.effects.find((e): e is StateFx => e.k === 'state' && e.state === 'taunt');
  if (taunt && !d.effects.some(e => e.k === 'token' && e.token === 'block')) d.effects.push(tok('block', taunt.turns, taunt.to ? { to: taunt.to } : {}));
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

export const ability = (id: string): Ability => {
  const a = ABILITIES[id];
  if (!a) throw new Error('no ability ' + id);
  return JSON.parse(JSON.stringify(a)) as Ability; // callers get their own copy
};
export const skillAbilities = (skill: string): Ability[] => (SKILL_ABILITIES[skill] ?? []).map(ability);

// ============================================================ card classes (shared by mercgen, foes, mods)

export const isDamaging = (a: Ability): boolean => !!a.hit && a.target.side === 'foe';
export const isLimited = (a: Ability): boolean => !!(a.cost?.cd || a.cost?.usesFight != null || a.cost?.usesQuest != null);
/** A default attack: any 0-cd damaging ability with unlimited uses (E-0007). */
export const isZeroCdAttack = (a: Ability): boolean => isDamaging(a) && !isLimited(a);
export const healsTarget = (a: Ability): boolean => a.effects.some(e => e.k === 'heal');
/** A support card: neither damages nor heals, targets an ally or self (E-0012 isSupport; D-0121 → D-0173 riders). */
export const isSupport = (a: Ability): boolean => !isDamaging(a) && !healsTarget(a) && (a.target.side === 'ally' || a.target.side === 'self');
export const ALL_RANKS = R4;
