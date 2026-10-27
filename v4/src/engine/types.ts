// The v4 type vocabulary: the contract the fight engine, the data port and both UIs build on.
// Design truth: docs/design/statuses.md, quests.md "Fights in brief", enemies.md, mercs.md, equipment.md.
// Ability/Effect schema: E-0012 sim/SCHEMA.md (Ability shared by mercs and foes), rewritten in the new status vocabulary of
// E-0017 migration.md (D-0204). Every value here is plain JSON (ARCHITECTURE.md rule 2): no classes, Maps or functions.

import type { RngState } from './rng';
import type { MercInfo } from './data/mercgen';

// ============================================================ basics

export type Side = 'merc' | 'foe';
export type Rank = 1 | 2 | 3 | 4;
export type Stat = 'STR' | 'DEX' | 'INT' | 'CHA' | 'CON' | 'LUK';
export type Stats = Record<Stat, number>;
export type DamageType = 'Physical' | 'Fire' | 'Frost' | 'Lightning' | 'Chaos';

/** Merc weapon-style keys (sprite lookup, ARCHITECTURE.md Sprites). */
export type WeaponStyle = 'twohanded' | 'polearm' | 'shield' | 'dualwield' | 'singleweapon' | 'unarmed' | 'shooting' | 'throwing' | 'mage';
/** Foe roles (enemies.md size classes, E-0012 ROLES). */
export type Role = 'Fodder' | 'Skirmisher' | 'Striker' | 'Caster' | 'Horror' | 'Marker' | 'Payoff' | 'Healer' | 'Summoner' | 'Bruiser' | 'Guard' | 'Brute';

// ============================================================ statuses (statuses.md, D-0177 → D-0197, D-0204, D-0207)

/**
 * Tokens change one event; copies add uses, never strength; cap 3 per tier (Stun 1); a token untouched for 3 of its holder's
 * turns expires; opposites cancel 1 for 1. Plus tier = `plus: true` (D-0184 → D-0187).
 */
export type TokenKind =
  | 'strength' | 'weak'                 // ±% damage dealt; spent on attacks; opposites
  | 'blessed' | 'cursed'                // ± heads chance; spent on any action that flips coins (D-0204 F44); a Cursed foe's attack misses
  | 'keen'                              // + crit chance (Keen+ = the attack crits); spent on attacks
  | 'block' | 'vulnerable'              // ±% direct damage taken; spent when attacked; opposites
  | 'dodge'                             // chance to dodge an attack; spent when attacked
  | 'ward'                              // stops the next bad token or stack that would land; spent when it stops one
  | 'stun'                              // ⏱ skips the turn; cap 1
  | 'haste' | 'slow'                    // ⏱ acts first / last; opposites
  | 'physicalVuln' | 'fireVuln' | 'frostVuln' | 'lightningVuln' | 'chaosVuln' // ⏱ −Defense of that type, can go below 0 (D-0204 F6: armor break)
  | 'festering'                         // ⏱ −DoT resistance, can go below 0
  | 'deathward'                         // prevents the entry injury for reaching Death's Door; cap 1, no expiry, not gainable on Death's Door
  | 'grievous'                          // −% healing received, spent per heal incl. Regen ticks; no opposite (D-0207)
  | 'grappled'                          // ⏱ can't be moved (Move resistance 100%), grapple payoffs
  | 'empowered'                         // +% power on the next action of any kind (D-0204 F10)
  | 'lingering'                         // next action: stacks +1 count, tokens +1 copy, states +1 turn (D-0204 F21)
  | 'echo';                             // next action fires twice; the repeat pays no costs (D-0204 F21)

/** States last N of the holder's turns and work every time their trigger comes up; no copies, re-giving keeps the longer duration (D-0186). */
export type StateKind =
  | 'riposte'     // strikes back at every attack for its potency (% damage)
  | 'taunt'       // foes must target it; giving it ends Stealth
  | 'stealth'     // foes can't single-target it unless no other choice; ends Taunt; ends when the holder deals damage (D-0204 F15)
  | 'leech'       // attacks heal 15% of damage dealt (D-0204 F17)
  | 'steeled'     // gains no stress (F18)
  | 'frostguard'  // each attacker gets ❄ Chilled at the potency flipped at cast (F19)
  | 'vengeful'    // each attack taken gives 1 Strength (F20)
  | 'guarded'     // `source` (the guard) takes every attack meant for it; one guard at a time
  | 'marked'      // mark payoffs deal more; a bad state (Debuff resistance, Ward)
  | 'dread';      // D-0281: a horror; each of the holder's turns a merc gains `potency` stress (default P.dreadStress), a foe (no stress) nothing (D-0284); a bad state

/** Stacks repeat: potency × count. Every application is its own instance, never merged (D-0195). */
export type StackKind =
  | 'bleed' | 'poison' | 'burn'  // ailments: Physical / Chaos / Fire damage each time the holder acts (D-0191 → D-0194)
  | 'chilled'                    // Frost: cuts each hit of the holder's damaging action by potency, count −1 (D-0194)
  | 'shocked'                    // Lightning: the next direct hit taken deals +potency, then every instance ends; no count (D-0195)
  | 'regen';                     // heals potency each time the holder acts, before the ailments tick (D-0192)

/** One name space for all three kinds (names never collide). */
export type StatusKey = TokenKind | StateKind | StackKind;

/** A token entry: one per (kind, tier) on a unit. */
export interface TokenInst {
  kind: TokenKind;
  plus: boolean;        // the + tier (Strength+, Block+ …)
  copies: number;       // 1..cap
  idle: number;         // holder turns since a copy was last added; expires at P.tokenExpiryTurns
  then?: Effect[];      // hangover: applied to the holder when the last copy goes (spent or expired) (D-0204 F16, Carousing)
}

export interface StateInst {
  kind: StateKind;
  turns: number;        // holder turns left; ticks at the end of each of the holder's turns
  potency?: number;     // riposte: share of a hit; frostguard: Chilled potency (flipped at cast); leech: share
  source?: string;      // unit id: the guard for 'guarded', the applier otherwise
  survive?: number;     // stealth: damaging actions it survives (Lasting Hide 1)
  guardShield?: number; // guarded: the shield the guard gains per attack it takes for the ward, flipped at cast (D-0255) (Guard Ally and Brace)
  then?: Effect[];      // hangover when it ends (Stress-Proof Drink → 1 Weak)
  coins?: number;       // riposte (merc): coins flipped when it strikes back
  fresh?: boolean;      // gained during the holder's own turn: skips that turn's end tick
}

export interface StackInst {
  kind: StackKind;
  potency: number;      // whole number, already cut by the holder's Defense (+ DoT resistance for ailments) at landing (D-0178, D-0169)
  count: number | null; // ticks left; null for Shocked (no count)
  source: string;       // applier unit id
}

export interface Resistances {
  defense: Record<DamageType, number>; // % cut per damage type, cap 90%, negative = weakness (direct hits and that type's stacks)
  dot: number;          // added to the type's Defense against Bleed, Burn, Poison
  debuff: number;       // cuts the chance of every bad token except Stun, and bad states
  stun: number;
  move: number;         // cuts forced moves (push, pull, Knocking) (D-0207)
}

// ============================================================ abilities (E-0012 SCHEMA.md "Ability (shared)", new vocabulary)

/**
 * Who an ability reaches. Ranks are 1 (front) .. 4.
 *  - side: 'foe' = the other side, 'ally' = own side (self included unless `other`), 'self' = the user only.
 *  - area: 'one' (pick one, default) | 'all' (everyone in `ranks`) | 'pair' (two adjacent units inside `ranks`) |
 *          'arc' (one + its neighbours at `splash`) | 'chain' (one, then the next units behind it at `chain` shares) |
 *          'bounce' (one, then the unit behind it, else the one in front, at `splash`: Ricochet Shot).
 *  - pick: auto-picked target: 'lowestHp' in reach | 'marked' (only ⊕ Marked foes, any rank) | 'lastAttacker' (the last foe that hit you, any rank) |
 *          'random' (a random foe in `ranks`, rolled when the card is used, D-0281).
 *  - adjacent: an ally next to you · other: not yourself · withBehind: you and the ally behind you.
 * Redirects (single picks): Stealth units are skipped unless all are; Taunt forces taunters; Guarded hits go to the guard.
 */
export interface Targeting {
  side: 'foe' | 'ally' | 'self';
  ranks?: Rank[];          // default all 1-4
  area?: 'one' | 'all' | 'pair' | 'arc' | 'chain' | 'bounce';
  pick?: 'lowestHp' | 'marked' | 'lastAttacker' | 'random';
  adjacent?: boolean;
  other?: boolean;
  withBehind?: boolean;
}

/**
 * The hit: one coin flip per hit, shared by every target of that hit (E-0012). Mercs: round(power × coins) coins, heads × P.hit (D-0255); foes: `dmg` flat.
 * Heals, shields and ailments in `effects` flip their own coins the same way (D-0255).
 */
export interface HitSpec {
  power: number;           // merc: the hit's coins as a share of the merc's coins (1.1 = 110%, D-0255); foes: kept for pricing
  dmg?: number;            // foe: fixed damage per target (level-scaled by the data port); overrides power
  type: DamageType | 'bloodline' | 'anyElement'; // 'bloodline' = the merc's Ancient Blood element; 'anyElement' = the type the main target defends worst against
  hits?: number;           // separate hits, each its own flip (Twin Strike 2 × 50%)
  splash?: number;         // arc / bounce: neighbours' share of power
  chain?: number[];        // chain shares, e.g. [1, 0.75, 0.5]
  mods?: HitMod[];         // conditional changes to this hit's number
}

/** Changes to a hit's number. Applied in the 'more' step of the damage order (D-0203 → D-0205) unless noted. */
export type HitMod =
  | { k: 'moreVs'; cond: Condition; more: number }                       // payoff: more damage if cond holds (Strike the Bleeding, Prey Strike vs ⊕ Marked)
  | { k: 'morePerBad'; more: number; consume?: boolean }                 // per bad status kind on the target (token kind / bad state / stack kind counts 1, D-0204 F14); consume = they end after
  | { k: 'execute'; upTo: number }                                       // up to +upTo more, smoothly by the target's HP lost
  | { k: 'desperate'; upTo: number }                                     // up to +upTo more power (damage or heal), by the user's HP lost
  | { k: 'payback'; upTo: number }                                       // up to +upTo more by damage taken since your last turn (share of max HP)
  | { k: 'perSelf'; status: StatusKey; more: number; end?: boolean }     // more per copy / turn of a status on YOU; end = it ends after (Unleash Ripostes: per Riposte turn, F13)
  | { k: 'whileStealth'; power: number; reachAny?: boolean }             // while you hold 🌑 Stealth: this power instead; reachAny = any rank (Ambush cards)
  | { k: 'crit'; add: number }                                           // + crit chance on this card
  | { k: 'increased'; inc: number; cond?: Condition };                   // gear / ability-mod style "X% increased damage [when cond]" (additive with STR)

/** A test on the user, the target or the fight. Used by HitMod, Effect 'if', and foe AI `when`. */
export type Condition =
  | { k: 'targetHas'; status: StatusKey | 'any' | 'bad' }  // 'any' = any token/state/stack; 'bad' = any bad one
  | { k: 'selfHas'; status: StatusKey | 'any' | 'bad' }
  | { k: 'targetHpBelow'; share: number }
  | { k: 'selfHpBelow'; share: number }
  | { k: 'selfHpFull' }
  | { k: 'targetShielded' }
  | { k: 'targetIsBoss' }
  | { k: 'round'; max: number }                          // round <= max (Opening Blow: max 1)
  | { k: 'fromRank'; ranks: Rank[] }
  | { k: 'allyHurt'; share: number }                     // foe AI: an ally under share HP
  | { k: 'not'; cond: Condition };

/**
 * Who an effect lands on:
 *  'target' = every target of the card (each rolls its own landing) · 'main' = the main (first-picked) target only ·
 *  'self' = the user · 'allies' = every living ally incl. the user · 'otherAllies' = every living ally but the user ·
 *  'mainNeighbours' = the units next to the main target (Spread Shock).
 */
export type EffectTo = 'target' | 'main' | 'self' | 'allies' | 'otherAllies' | 'mainNeighbours';

/** The amount part shared by heal / shield / hurt: mercs scale the action's flip, foes use a flat number. */
export interface Amount {
  power?: number;          // merc: its own flip of round(power × coins) coins, heads × P.hit (D-0255)
  flat?: number;           // foe: fixed number (data port scales by level)
  maxHpShare?: number;     // a share of the RECEIVER's max HP (Shielded mod: 25% of its own HP)
}

/**
 * Everything an ability does besides the hit. A discriminated union on `k`. Effects run in list order after the hit
 * (except `step` with first: true), each on its `to` (default 'target' for foe-side cards, 'self' for self cards).
 * Landing (D-0178, D-0207): stacks always land (Ward stops one); bad tokens, bad states and forced moves on the foe side roll
 * `chance` (default P.mercCardChance / P.foeCardChance) minus Debuff / Stun / Move resistance; buffs, own moves and swaps always land.
 */
export type Effect =
  // --- statuses
  | { k: 'token'; token: TokenKind; plus?: boolean; copies?: number; to?: EffectTo; chance?: number;
      copiesPerThirdHpLost?: boolean;   // Desperate Rage: + 1 copy per third of the user's HP lost (cap by tokenCap) (D-0204 F9)
      then?: Effect[] }                 // hangover on the receiver when its last copy goes (D-0204 F16)
  | { k: 'state'; state: StateKind; turns?: number; potency?: number; to?: EffectTo; chance?: number;
      survive?: number;                 // stealth: damaging actions it survives (Lasting Hide)
      guardShield?: number;             // guarded: shield per attack the guard takes for it; merc: its own flip of round(guardShield × coins) (D-0255)
      then?: Effect[] }
  | { k: 'stack'; stack: StackKind; to?: EffectTo;
      share?: number;                   // merc: potency = heads of its own flip of round(share × coins) coins, at least 1 (D-0255); foe: share × its hit; default P.dotShare / P.shockedShare
      of?: 'hit' | 'flip100' | 'heal100'; // foe potency basis; mercs ignore it (D-0255: every merc stack flips its own coins)
      flat?: number;                    // foe: fixed potency (35% of its hit, set by the data port)
      count?: number }                  // default P.dotCount; ignored for Shocked
  | { k: 'elementStack'; to?: EffectTo; share?: number } // the hit type's own status: Fire 🔥, Frost ❄, Lightning ⚡, Chaos ☠ (D-0204 F22; Ancient Blood breaths)
  // --- HP and shields
  | ({ k: 'heal'; to?: EffectTo;
      triage?: number;                  // up to +triage more by the target's HP lost
      desperate?: number;               // up to +desperate more by the user's HP lost (Desperate Heal)
      overflowShield?: number }         // share of healing past full HP that becomes shield (gear/mod Overheal Shield)
      & Amount)
  | ({ k: 'shield'; to?: EffectTo } & Amount)
  | ({ k: 'hurt'; type: DamageType; to?: EffectTo } & Amount) // direct damage to non-hit targets, e.g. Cauterize Wounds hurting the ally it cleanses
  | { k: 'leechHit'; share: number }    // the user heals share of the damage this action dealt (Vampiric-style mod; the Leech state is separate)
  // --- moves (D-0207: forced moves roll vs Move resistance; own moves and swaps always land)
  | { k: 'step'; dir: 1 | -1 | 'either' | 'any'; n?: number; first?: boolean } // the user moves: 1 = forward (toward rank 1), -1 = back; 'any' = the best rank 1-3; first = before the hit (Leap and Throw)
  | { k: 'push'; n: number; chance?: number }   // the main target moves back n ranks
  | { k: 'pull'; n: number; chance?: number }   // the main target moves forward n ranks
  | { k: 'allyStep'; dir: 1 | -1 | 'either'; n?: number; onForward?: Effect[]; onBack?: Effect[] } // the target ally steps n ranks (default 1, willing); effects on it by direction (Move Ally)
  | { k: 'swapPair' }                           // a 'pair' of allies swap places (Swap Allies)
  // --- removal and conversion
  | { k: 'cleanse'; what: 'all' | 'one' | StatusKey[]; to?: EffectTo } // removes bad statuses: all of them, one (one token kind / state / stack kind, F14), or the listed kinds (all tiers, all instances)
  | { k: 'end'; what: StatusKey[]; to?: EffectTo }  // ends these statuses, good or bad ("Heal Self, End Rage" ends your Strength; Grapple Slam ends Grappled)
  | { k: 'burst'; stack: StackKind; to?: EffectTo } // sum of potency × count of every instance of that stack, dealt (or healed) now; all end (Burst Bleed, Instant Regen)
  | { k: 'cashIn'; what: StatusKey | 'bad'; per: 'copy' | 'instance' | 'kind'; heal?: number; shield?: number; gainTo: 'target' | 'self'; to?: EffectTo }
      // removes the status from each `to` unit; per removed copy/instance/kind: heal / shield (× flip) to the target or to you, summed (Chill Into Shield, Heal All per Blessing, Cure and Heal Self)
  | { k: 'spread'; stack: StackKind }            // the main target's instances of the stack, as they stood before this hit, are copied onto its neighbours (Spread Shock)
  // --- conditionals and triggers
  | { k: 'if'; cond: Condition; then: Effect[]; else?: Effect[] } // e.g. Grapple Slam: if target has grappled → stun + end grappled
  | { k: 'onKill'; then: Effect[]; carry?: boolean; keepStealth?: boolean } // on a kill by this action: effects (on the user unless they say), carry the hit to the next foe in reach, keep Stealth
  | { k: 'executeBelow'; share: number }         // after the hit, a foe under share of max HP dies outright
  | { k: 'clearCorpses'; then?: Effect[] }       // D-0281 (Holy): every corpse this action's hit touched is cleared; if any was, `then` (on the user unless they say)
  // --- tempo
  | { k: 'cooldowns'; delta: number; to?: EffectTo } // the user's other cooldowns (to 'self') or the target's (to 'target') change by delta (Cut Cooldowns −2, Ally Repeats Next Action −1)
  | { k: 'extraTurn'; to?: EffectTo }            // the target ally acts again right after this turn (Order Ally to Act Again); to 'self' (or a self card): the user acts again (D-0281)
  // --- stress (D-0150)
  | { k: 'stress'; n: number; to?: EffectTo }    // + adds stress (foe stress attacks), − relieves (Calm Ally); scaled by P.stressFoeSingle/All in data
  // --- foe only
  | { k: 'summon'; role: Role; n: number }       // adds foes at the back if there is room (summoner)
  | { k: 'text'; line: string }                  // flavor-only effect line, no rule (E-0012 `fx: true` cards keep their text here)
  | DataEffect;

// ============================================================ DATA PORT EFFECTS (the data port may append variants here only)
// Each new variant needs a case in applyEffects, src/engine/fight/resolve.ts (the fight engine owner adds it).
export type DataEffect = never;
// ============================================================ END DATA PORT EFFECTS

/** Costs and limits (E-0012: cd, usesQuest, usesBattle, stressCost, hpCost). */
export interface AbilityCost {
  cd?: number;             // rounds before reuse
  usesFight?: number;      // uses per fight
  usesQuest?: number;      // uses per quest (Carousing bottles)
  stress?: number;         // stress paid on use (Dark Magic, D-0072)
  hpShare?: number;        // share of max HP paid on use, never below 1 HP (Self-Wounding Rage 0.2)
  only?: Condition;        // D-0281: usable only while this holds for the user (only from Stealth: selfHas stealth; only while hurt: not selfHpFull)
}

/** Coin-level ability mods (E-0017 migration §Mods; equipment.md Masterwork). */
export interface CoinMods {
  heads?: number;          // + points heads chance (Lucky 0.05)
  gamble?: boolean;        // all heads or all tails (All-or-Nothing)
  reroll?: boolean;        // re-flip a bad flip once (Steady); on a token-only card see `land`
  land?: number;           // + land chance on its bad tokens / forced moves
  repeatChance?: number;   // chance the action fires again (Repeating / Echo mod)
}

export interface Ability {
  id: string;              // stable key within the unit, e.g. 'Two-handed|Heavy Strike'
  name: string;            // shown name (AI-written later; base name by default)
  skill: string;           // battle skill (coins = its attrs + skill level; 'Generic' = STR alone at level 0) or foe skill
  star?: number;
  emoji?: string;
  from: Rank[];            // ranks it is used from (a size-2 unit: any occupied rank counts)
  target: Targeting;
  hit?: HitSpec;           // absent = no damage (heal, buff, move card)
  base?: string;           // the card's plain base name when the merc names it its own way (the AI's ability names)
  effects: Effect[];
  cost?: AbilityCost;
  coin?: CoinMods;
  byRank?: Partial<Record<Rank, AbilityPatch>>; // fields overridden by the rank it is used from (Rank-Adapting Strike)
  /**
   * Support rider (D-0121 → D-0173): a support card played as the merc's own best 0-cd attack at P.supportRider power.
   * When set, `hit`/`target` are that attack's; `rider.target` + `rider.effects` are the support part, applied after the hit with the same flip.
   * `from` stays the support card's own ranks; `rider.atkFrom` is where the attack works. Where it doesn't (or reaches no foe), the card is
   * played as its support part alone.
   */
  rider?: { target: Targeting; effects: Effect[]; atkFrom?: Rank[]; skill?: string; atkName?: string }; // skill: the support card's own skill (labels; the flip uses `skill`); atkName: the attack it brings
  noRider?: boolean;       // D-0215: a support card that never takes the support rider (Move Ally); it is played as its support part only
  mods?: string[];         // ability mod names rolled at recruitment (data port resolves them into hit/effects/coin)
  ai?: FoeAi;              // foe only
}

export type AbilityPatch = Partial<Pick<Ability, 'hit' | 'effects' | 'target' | 'from' | 'cost'>>;

/** Foe AI hints (E-0012 policy: weighted pick among usable abilities that pass `when`, target by `rule`). */
export interface FoeAi {
  weight?: number;
  rule?: 'random' | 'front' | 'back' | 'lowestHp' | 'lowestPct' | 'highestThreat' | 'marked' | 'healer' | 'stressed';
  when?: Condition;
  big?: boolean;           // a big move: shown when planned, a landed stun interrupts it
  fallback?: boolean;      // used only when nothing else works
}

// ============================================================ units

export interface MercSkill { level: number; attrs: Stat[] } // two attrs: coins = ceil(avg) + level (D-0074, D-0163)

export interface Unit {
  id: string;
  side: Side;
  name: string;
  emoji: string;           // role / style icon (D-0123)
  style?: WeaponStyle;     // merc: sprite key
  role?: Role;             // foe
  family?: string;         // foe
  boss?: boolean;
  star?: number;           // foe star (D-0116 → D-0206); merc star for recruits later
  mods?: string[];         // foe mod names (with '+' for the plus tier: 'Brutal+')
  size: 1 | 2;
  level: number;
  stats?: Stats;           // merc
  skills?: Record<string, MercSkill>; // merc battle skills
  kitLevel?: number;       // merc: caps battle coins (equipment.md, D-0155)
  speed?: number;          // foe: flat speed (role + level); mercs flip DEX each round
  actions?: number;        // actions per round (bosses 2)
  crit?: number;           // foe crit chance (Deadly mod)
  maxHp: number;
  hp: number;
  shield: number;          // HP layer above HP (not a status); lasts the fight
  stress: number;          // merc 0-100 (D-0150)
  injuries: string[];      // merc injury trait names (quests.md); count capped at P.injuryCap
  resist: Resistances;
  stunBonus: number;       // consecutive-stun resistance gained, cleared when the unit acts (statuses.md working)
  tokens: TokenInst[];
  states: StateInst[];
  stacks: StackInst[];
  cooldowns: Record<string, number>; // ability id → rounds left
  uses: Record<string, number>;      // ability id → uses spent this fight
  questUses?: Record<string, number>; // ability id → uses spent this quest (usesQuest cards; reset when a quest starts)
  questStressInc?: number;  // merc: increased stress taken for this quest (Beneath me, D-0105)
  career?: Career;          // merc in campaign mode: XP, check skills, the recruit's rolled facts
  abilities: Ability[];    // all known (merc) or the kit (foe)
  equipped: string[];      // ability ids, up to 4 (merc); foes use every kit ability
  deathsDoor: boolean;     // merc at 0 HP, still acting (D-0165 → D-0173)
  dead: boolean;
  corpse: boolean;         // a fallen foe holding its rank at P.corpseHpShare HP (D-0171 → D-0174)
  lastAttacker?: string;   // for pick 'lastAttacker'
  damageSinceTurn?: number; // for payback
  intents?: Intent[];      // foe: planned, shown actions this round (a boss's two; a payoff on a Marked merc) (D-0117, D-0203)
  bloodline?: DamageType;  // merc: Ancient Blood element (HitSpec type 'bloodline')
  kit?: Kit;               // merc in campaign mode: the worn kit (equipment.md); kitLevel mirrors kit.level
  riposteRound?: number;   // foe Riposting mod: the round it last struck back (once a round, D-0206)
  load?: number;           // boss rule 'crew': the gun's load (D-0117)
  stunCancelled?: boolean; // foe: a landed stun already cancelled a shown big move, so its stunned turn costs no other shown action (D-0117)
  cdRound?: number;        // the round this unit's cooldowns last ticked (once a round, E-0012)
  speedTok?: 'haste' | 'slow'; // the speed token that set this round's turn order (spent at its next turn start)
  baseHp?: number;         // foe: the 1★ body's max HP at its level; mod effects are sized on it (enemies.md mod rules)
  baseHit?: number;        // foe: the 1★ body's role hit at its level (Riposting)
}

export interface Intent { ability: string; target: string; shown: boolean; big?: boolean }

// ============================================================ fight and game state

export interface FightState {
  round: number;
  units: Record<string, Unit>;
  /** rank order, front first; a size-2 unit's id fills two consecutive slots. Corpses keep their slots. */
  lines: Record<Side, string[]>;
  queue: string[];         // unit ids still to act this round, in order
  acting: string | null;   // whose turn it is (a merc when waiting on the player)
  pendingStart?: boolean;  // the acting merc's turn is paused before its stacks tick (begin or retreat)
  result: null | 'win' | 'loss' | 'retreat';
  nextId: number;          // for summons
  templates?: Record<string, Unit>; // summon templates by role (set by the pack builder)
}

export type Mode = 'skirmish' | 'campaign';
export type Screen = 'fight' | 'fightEnd' | 'campaign';

export interface GameState {
  v: 1;
  seed: number;
  rng: RngState;
  mode: Mode;
  screen: Screen;
  level: number;
  fight: FightState | null;
  skirmish?: Skirmish;
  campaign?: Campaign;
}

export type FightKind = 'hallway' | 'room' | 'boss';

/** Skirmish mode (Step 1): one squad through fight after fight to test attrition; HP, stress, injuries and deaths carry (D-0173). */
export interface Skirmish {
  size: 3 | 4;
  family: string | null;   // null = a random family each fight
  kind: FightKind;         // the last fight's kind (the default for "next")
  squad: Unit[];           // the squad between fights, front first (dead mercs kept, marked dead)
  fights: number;          // fights started with this squad
  wins: number;
  losses: number;
  avoid: string[];         // the last two pack signatures (enemies.md: never the same group twice running)
  pack?: string;           // the pack builder's line for the current fight
}

export interface NewGameOpts { seed: number; mode?: Mode; level?: number; size?: 3 | 4; family?: string; kind?: FightKind }

// ============================================================ campaign (Step 2: the quest loop; design/quests.md, design/base.md)

/** a merc's career in campaign mode (mercs.md Level and XP; skill levels follow the merc's, D-0244) */
export interface Career {
  info: MercInfo;                    // the recruit's rolled facts: race, star, talents, skills with stars and pre-rolled abilities, offers (D-0104)
  xp: number;                        // merc XP toward the next level; overflows (D-0102)
  checks: Record<string, number>;    // check skill → level
  quests: number;                    // quests won
  locker?: Kit[];                    // spare kits, up to 3 (equipment.md: locker of 4, 1 worn)
  manualEquip?: boolean;             // the player changed the equip: level ups keep it and only fill empty slots
  stats0?: Stats;                    // the recruit's Lv 1 stats (a star-up resets the level, D-0156)
  line?: string;                     // the recruit's description (D-0149; fallback text, AI text from step 4)
  image?: string;                    // the recruit's stored image line (D-0149; AI only)
  skins?: Record<string, string>;    // core skill → the merc's exact skill name (D-0021: only the core counts; the exact name colors text)
  renamed?: boolean;                 // the player named this merc: a late AI answer keeps the name
}

/** one kit mod: a key into KIT_MODS (data/kitmods.ts); `skill` for "+2 to one skill the merc has" */
export interface KitMod { id: string; skill?: string }
/** a merc's bound kit (equipment.md, D-0135 → D-0197): level caps battle coins, star and mods from the material */
export interface Kit { id: string; name: string; level: number; star: number; mods: KitMod[]; traits: string[]; line?: string } // line: the AI's flavor line
/** a bought material, ready for the Forge (D-0143, D-0144) */
export interface Material { id: number; name: string; level: number; star: number; traits: string[] }
/** a pulled ticket waiting for its gold (hire / buy) until the end of the next week (D-0163) */
export interface Pending { id: number; kind: TicketKind; until: number; unit?: Unit; material?: Material; star: number }
/** a Merchant item (base.md Merchant): a ticket or a hone, at 2 × value */
export interface ShopItem { kind: 'ticket' | 'hone'; ticket?: Ticket; price: number }
export type BuildingKey = 'Notice Board' | 'Barracks' | 'Recruiting Hall' | 'Infirmary' | 'Tavern' | 'Merchant' | 'Forge' | 'Mine' | 'Training Hall';

export type TicketKind = 'recruit' | 'material';
/** a gacha ticket (D-0126): "at least star", facts rolled when the quest is made (D-0160) */
export interface Ticket {
  kind: TicketKind;
  star: number;                      // the floor, half steps
  level?: number;                    // its level (material; recruit too, D-0263: the recruit comes with the XP to reach it)
  value: number;                     // D-0133 value (gold)
  facts: Record<string, string | number>; // recruit: race, gender, background, weapon · material: level, star, traits
  line: string;                      // where and how the squad got it (fallback text; AI later)
  generic?: boolean;                 // no quest line (the free starter ticket, the Merchant's)
}

export type NodeKind = 'fight' | 'check' | 'room' | 'boss' | 'rest'; // rest: the Marathon's healing point (D-0249)
export type CheckPass = 'gold' | 'buff' | 'debuff' | 'reveal' | 'ticket'; // ticket: a 1★ recruit ticket (D-0276)
export type CheckFail = 'hurt' | 'stress' | 'harder';
/** a check node: one named skill fitting the place; one outcome each way, rolled when the quest is made (D-0126, D-0203 → D-0205) */
export interface QuestCheck { skill: string; pass: CheckPass; fail: CheckFail; token?: TokenKind; ticket?: Ticket; line: string; passLine: string; failLine: string } // ticket: rolled with the quest (D-0160, D-0276)
export interface QuestNode {
  kind: NodeKind;                    // what it is (a ??? node's roll, D-0059)
  hidden: boolean;                   // shown as ??? until arrival (or a reveal)
  gold: number;                      // this node's share of the quest gold (D-0163)
  ticket?: number;                   // index into Quest.tickets: found here (a boss holds one)
  check?: QuestCheck;
  line: string;                      // the node's fallback line (fights: written at departure from the pack)
  aiLine?: string;                   // fight nodes: the run call's line (step 4); the engine appends the family and count tag
}
export type QuestLength = 'Short' | 'Medium' | 'Marathon'; // the Long became the Marathon (D-0249)
export interface Quest {
  id: number;
  level: number;
  star: number;
  size: 3 | 4;                       // exact squad size (D-0203 → D-0205)
  length: QuestLength;
  family: string;
  place: string;
  goal: string;                      // clear, rescue, retrieve, hunt, destroy, stop (D-0132)
  atoms: string[];                   // two quest-wide keyword atoms (D-0132)
  expires: number;                   // the last week it can be taken (1-3 weeks, D-0122)
  value: number;                     // the value budget V (quests.md Rewards)
  gold: number;                      // V minus the tickets' value
  tickets: Ticket[];
  nodes: QuestNode[];
  deed: boolean;                     // winning it fulfils the next tier's deed (D-0134); re-tagged when the next deed changes
  slot?: number;                     // its board number (1–3), kept when other quests leave the board
  text: { title: string; hook: string; emoji: string; image?: string }; // image: the stored image line (AI only, quests.md Text)
}
export interface QuestPack { units: Unit[]; templates?: Record<string, Unit>; text: string; sig: string; star: number }
export interface QuestRun {
  quest: Quest;
  squad: string[];                   // goer ids, formation order (rank 1 first)
  formation?: string[];              // the player's set order (embark, then between-node swaps): every fight ends back in it (designer 2026-10-27)
  at: number;                        // index of the next node
  revealed: boolean[];               // ??? nodes revealed early (a check's reveal)
  gold: number;                      // found so far
  tickets: Ticket[];                 // found so far
  fightsWon: number;
  checked: { merc: string; skill: string }[];
  packs: Record<number, QuestPack>;  // built at departure (D-0120); a check fail rebuilds the next one at +1★
  boon?: { side: Side; token: TokenKind }; // a check pass: a token at the next fight's start
  goldInc: number;                   // the squad's increased quest gold (CHA summed, Greedy / Temperate)
  lines: string[];                   // the run's lines so far
  text?: { start?: string; win?: string; retreat?: string; wipe?: string; // the run call's lines (step 4); fallback text when absent
    foes?: Record<string, { name?: string; picks: Record<string, string> }> }; // AI foe names and flavor picks by design, for a pack rebuilt later (+1★)
}
export type QuestOutcome = 'win' | 'retreat' | 'wipe';
export interface QuestResult {
  quest: Quest;
  outcome: QuestOutcome;
  gold: number;
  tickets: Ticket[];
  xp: Record<string, number>;        // merc id → merc XP gained
  squad: string[];                   // who went (merc ids, the formation at the end)
  dead: string[];
  lines: string[];
}
export type MercAction = 'quest' | 'rest' | 'infirmary' | 'tavern';
export type CampaignPhase = 'week' | 'prep' | 'quest' | 'result' | 'shop';
export interface Campaign {
  week: number;
  gold: number;
  tier: number;                      // Company Prestige tier, I = 1 (D-0134)
  roster: Unit[];                    // living and dead (dead kept, marked; shown as fallen)
  nextMerc: number;
  nextQuest: number;
  buildings: Record<string, number>; // building → level (step 3 fills the base)
  tickets: Ticket[];
  board: Quest[];                    // this week's fresh quests
  reserve: Quest | null;             // at most one (D-0122)
  phase: CampaignPhase;
  plan: { quest: number | null; squad: string[]; actions: Record<string, MercAction> } | null;
  run: QuestRun | null;
  last: QuestResult | null;
  history: { week: number; level: number; star: number; length: QuestLength; outcome: QuestOutcome }[]; // deed progress from the start (D-0160)
  deedWeek: number;                  // the last week the board showed a deed quest
  avoid: string[];                   // the last two pack signatures
  freeTicket: boolean;               // the post-first-quest ticket was given (D-0176)
  // --- step 3: the base and economy (base.md, equipment.md, mercs.md Currencies)
  actions?: Record<string, MercAction>; // this week's merc actions besides the quest (rest is the default)
  treat?: Record<string, string>;    // merc id → the injury the Infirmary treats this week
  open?: string | null;              // the open screen: a building, 'merc:<id>' or 'Prestige' (null = the base)
  stock?: ShopItem[];                // the Merchant's stock this week
  pending?: Pending[];               // pulled recruits and materials waiting for their gold
  materials?: Material[];            // bought materials, ready to forge
  hones?: number;                    // currency: Hone (D-0137, D-0152)
  starUps?: number[];                // currency: star-ups by tier (the max star each reaches, D-0152)
  mineAcc?: number;                  // the Mine's ticket progress (a ticket at 1)
  nextId?: number;                   // ids for pending, materials, kits
  endedFight?: FightState | null;    // the quest fight that just ended, its last frame (the GUI shows it until dismissed); cleared at the week's turn
  // --- step 4: AI text (ARCHITECTURE.md "AI text"): what the engine made that wants AI text, with the inputs it dealt
  ai?: AiRequest[];
}

// ============================================================ AI text requests (step 4, D-0208; design/ai.md)
// The engine records a request when it makes something that wants AI text and uses its fallback text meanwhile. An orchestrator
// outside the engine (src/ai) reads the requests, calls the model and sends back { t: 'aiText', id, out }; the engine checks `out`
// against the request (picks must come from the dealt menus) and stores what passes. No request ever holds a number for the model.

/** a foe design's ability slot with its equal-price flavor menu (D-0120); the first option is the slot's current flavor */
export interface AiFoeSlot { ability: string; name: string; menu: string[] }
/** one foe design in a quest's packs (every unit of that design shares its name and picks) */
export interface AiFoe {
  key: string; role: string; slots: AiFoeSlot[];
  family: string;                  // its own family (a pack may borrow a guest from another, enemies.md)
  at: number[];                    // the node indexes of the fights it is in; empty for a foe only called up mid-fight (a summon)
}
export interface AiRunNode { kind: NodeKind; fight?: string; skill?: string; pass?: CheckPass; fail?: CheckFail } // fight: "3 Undead" (family and count, quests.md Text); a check's outcomes
/** D-0279: a dealt base as the AI sees it: id 'Skill|Base', its plain name, plainAbility's line, how many mods it takes and the mod names offered */
export interface AiDealt { id: string; base: string; line: string; take: number; offer: string[] }
export interface AiRunTicket { node: number; kind: TicketKind; facts: string; pass?: boolean } // pass: a check pays it, shown right after the pass line (D-0276) // facts as words: "orc woman, ex-thief, Dual Wield"
export type AiRequest =
  | { id: string; kind: 'quest'; quest: number; family: string; place: string; goal: string; atoms: string[] }
  | { id: string; kind: 'run'; quest: number; title: string; hook: string; family: string; place: string; goal: string; atoms: string[];
      nodes: AiRunNode[]; tickets: AiRunTicket[]; foes: AiFoe[] }
  | { id: string; kind: 'abilities'; merc: string; name: string; who: string; // D-0279: one call per battle skill: the AI picks 6 of its dealt bases, their mods, and names them
      skill: string; core: string;     // the merc's word for the skill (its skin; the core name without one) and the core skill
      deal: AiDealt[];
      known?: { id: string; at: number; mods: string[]; name?: string }[]; // the abilities already learned (kept; the prompt lists them first)
      taken?: string[];                // names the merc's other skills already use
      home?: Rank[] }                  // a weapon or magic skill's first ability reaches one of these ranks (the engine's first card's), the front if it did
  | { id: string; kind: 'recruit'; merc: string; race: string; people: string | null; gender: string; background: string; traits: string[];
      found: string | null;            // the ticket line it was pulled from (D-0149)
      keepsake: string;                // a dealt keepsake word for the image line (variety from dealt inputs)
      initial: string;                 // a dealt opening for the name, a letter or a consonant and vowel (same reason)
      atom: string;                    // a dealt keyword atom for the description's deed (same reason: cheap models give one trait one deed)
      habit?: string;                  // a dealt word for the description's habit today (designer: more dealt words, more varied recruits)
      syllables?: number;              // a dealt name length, 1 to 3 syllables (same reason: one name per people and opening otherwise)
      weapon: string | null;           // the ticket's weapon skill: a starting skill (D-0160)
      fixed: boolean;                  // skills are the engine's (starters): the AI writes only name, description, image and skins
      deal: { battle: string[]; check: string[] }; // D-0114: the dealt skills
      picks: AiSkillPicks;             // the engine's picks (the 'engine' switch and the fallback)
      regen: { rng: RngState; star: number; facts: Record<string, string> } } // to rebuild the recruit on the AI's picks
  | { id: string; kind: 'material'; material: number; found: string | null; count: number; deal: string[]; // D-0143 / D-0144
      stuff: string }                  // a dealt base stuff word (iron, hide, bone…): variety from dealt inputs
  | { id: string; kind: 'kit'; merc: string; kit: string; material: string; traits: string[]; mods: string[]; who: string;
      weapon: string };                // the merc's own name for its weapon or magic skill (its skin), else the core skill; '' = bare hands
export type AiKind = AiRequest['kind'];
/** D-0114: the 2 starting battle skills and the Lv 3 offer, the 2 starting check skills and the Lv 5 offer */
export interface AiSkillPicks { battle: string[]; lv3: string[]; checks: string[]; lv5: string[] }

// ============================================================ commands, choices, events (ARCHITECTURE.md "The engine API")

export type Command =
  | { t: 'ability'; unit: string; ability: string; target: string; ally?: string; element?: DamageType; dir?: 1 | -1 } // dir = the player's pick for a "step either" card; target = the main target's unit id (for 'pair' the first of the pair; self cards: the user); ally = the support rider's own target when it picks one (D-0121 → D-0173); element = the player's pick for an any-element hit
  | { t: 'swap'; unit: string; with: string }   // swap ranks with an adjacent ally as the turn (D-0205)
  | { t: 'pass'; unit: string }
  | { t: 'retreat' }                            // at the start of any merc's turn (D-0165 → D-0173); between quest nodes
  | { t: 'begin' }                              // begin a merc turn paused before its stacks tick
  | { t: 'newFight'; kind?: FightKind; fresh?: boolean } // fight end screen: another fight of a kind (default the last), with the same squad or a fresh one
  // --- campaign
  | { t: 'plan'; quest: number }                  // week: open a quest's preview and squad pick
  | { t: 'reserve'; quest: number }               // week: reserve a fresh quest (replaces the reserve, D-0122)
  | { t: 'skipQuest' }                            // week: take no quest; every merc rests
  | { t: 'squad'; merc: string; op: 'add' | 'remove' | 'up' | 'down' } // prep: the squad and its order (= formation)
  | { t: 'squadFill' }                            // prep: fill the open slots with the fittest able mercs
  | { t: 'setAction'; merc: string; action: MercAction; injury?: string } // week / prep: a non-goer's week action (Infirmary: which injury)
  | { t: 'depart' } | { t: 'back' }
  | { t: 'node' }                                 // quest: go to the next node
  | { t: 'reorder'; a: string; b: string }        // quest, between nodes: swap two goers, free (working)
  | { t: 'levelUp'; merc: string; pick?: string; stat?: Stat } // a merc's Level up at the Training Hall; pick = the Lv 3 / Lv 5 skill; stat = the picked third coin (D-0252)
  | { t: 'continue' }                             // result → shop phase → next week
  // --- step 3: the base (base.md, equipment.md)
  | { t: 'open'; place: string | null }           // open a screen: a building, 'merc:<id>', 'Prestige'; null = back to the base
  | { t: 'upgrade'; building: BuildingKey }       // buy the building's next level (≤ the Prestige tier)
  | { t: 'pull'; ticket: number }                 // spend a ticket (index into Campaign.tickets): recruit at the Recruiting Hall, material at the Mine (D-0216)
  | { t: 'accept'; pending: number }              // hire the pulled recruit / buy the pulled material
  | { t: 'dismiss'; pending: number }             // let it go
  | { t: 'rename'; merc: string; name: string }  // the player renames a merc (free text, so never a listed choice; not mid-fight)
  | { t: 'dismissMerc'; merc: string }            // a merc leaves the company for good, with its kits; no refund (designer 2026-10-25, working)
  | { t: 'buy'; item: number }                    // a Merchant item (index into Campaign.stock)
  | { t: 'forge'; material: number; merc: string } // forge a bought material into a new kit for a merc (worn at once)
  | { t: 'hone'; merc: string; kit: string }      // hone a kit: +1 level or destroyed (D-0137)
  | { t: 'wear'; merc: string; kit: string }      // swap the worn kit with a spare (free between quests)
  | { t: 'equip'; merc: string; ability: string } // toggle an ability in the four equipped slots
  | { t: 'starUp'; merc: string; tier: number }   // use a star-up: +1★ up to the tier, the level resets (D-0152, D-0156)
  | { t: 'prestige' }                             // buy the next Company Prestige tier (D-0134)
  // --- step 4: AI text, sent by the orchestrator (src/ai), never a choice; out = the model's validated JSON, null = keep the fallback
  | { t: 'aiText'; id: string; out: Record<string, unknown> | null };

export interface LandPreview { unit: string; what: string; pct: number }
/** a number's spread (D-0212): the lowest and highest it can roll and its average (expected value), all hits summed */
export interface Estimate { min: number; max: number; avg: number }
export interface ChoicePreview {
  targets?: string[];      // every unit the action hits
  coins?: number;          // coins flipped
  coinsText?: string;      // merc: where the coins come from, "CHA 11 + Holy 2" (D-0218)
  headsPct?: number;       // heads chance per coin
  dmg?: [number, number];  // damage range per hit on the main target
  dmgBy?: Record<string, [number, number]>; // damage range per hit on every target
  heal?: [number, number];
  shield?: [number, number]; // shield range on its receiver (merc cap applied)
  est?: Estimate;          // D-0212: the whole action's damage on the main target (all hits), with the average
  estBy?: Record<string, Estimate>; // the same on every target
  healEst?: Estimate;      // heal on its receiver (capped, cut to missing HP), with the average
  shieldEst?: Estimate;    // shield on its receiver, with the average
  land?: LandPreview[];    // land % for tokens, bad states and forced moves (D-0178, D-0207)
  note?: string;
}

export interface Choice {
  id: string;              // short, stable within this state: a1, a2, swap1, pass, retreat
  label: string;
  cmd: Command;
  group?: string;          // e.g. the ability name, to group its target choices
  preview?: ChoicePreview;
}

export type StatusChange = 'gained' | 'spent' | 'expired' | 'resisted' | 'cancelled' | 'removed' | 'warded';

/** Every event carries a ready-made `text` line (fallback, no AI). UIs animate from the structured fields. */
export type GameEvent =
  | { t: 'round'; round: number; text: string }
  | { t: 'turnOrder'; order: string[]; text: string }
  | { t: 'turn'; unit: string; text: string }
  | { t: 'lostTurn'; unit: string; why: 'stun' | 'frozen'; text: string }
  | { t: 'use'; unit: string; ability: string; targets: string[]; shown?: boolean; text: string }
  | { t: 'flip'; unit: string; coins: number; heads: number; crit: boolean; for?: string; text: string } // for: an extra flip's number (D-0255: 'Bleed', 'heal'); none = the hit
  | { t: 'miss'; unit: string; target: string; why: 'dodge' | 'cursed'; text: string }
  | { t: 'damage'; unit: string; source?: string; amount: number; type: DamageType; crit: boolean; absorbed: number; shocked: number; dot?: boolean; text: string }
  | { t: 'heal'; unit: string; source?: string; amount: number; text: string }
  | { t: 'shield'; unit: string; source?: string; amount: number; text: string }
  | { t: 'status'; unit: string; status: StatusKey; plus?: boolean; change: StatusChange; n?: number; potency?: number; text: string }
  | { t: 'tick'; unit: string; status: StackKind; amount: number; text: string }
  | { t: 'move'; unit: string; from: number; to: number; forced: boolean; text: string }
  | { t: 'swap'; a: string; b: string; text: string }
  | { t: 'deathsDoor'; unit: string; text: string }
  | { t: 'injury'; unit: string; injury: string; count: number; text: string }
  | { t: 'death'; unit: string; text: string }
  | { t: 'corpse'; unit: string; gone: boolean; text: string }
  | { t: 'stress'; unit: string; amount: number; total: number; text: string }
  | { t: 'check'; unit: string; merc: string; skill: string; attr: string; coins: number; coinsText: string; heads: number; need: number; pct: number; pass: boolean; text: string } // a check node's flip (pct 0–1; attr "CHA", coinsText "CHA 11 + Holy 2 = 13 coins", D-0218); the same line also goes out as info
  | { t: 'summon'; unit: string; text: string }
  | { t: 'fightEnd'; result: 'win' | 'loss' | 'retreat'; text: string }
  | { t: 'info'; text: string }
  | { t: 'error'; text: string };

export interface StepResult { state: GameState; events: GameEvent[] }
