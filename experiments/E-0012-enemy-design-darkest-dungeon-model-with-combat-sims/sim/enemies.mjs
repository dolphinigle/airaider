// E-0012 enemy system v1 (design-v1.md) as data + builders. A foe = role template + kit (fixed or dealt from a skill pool) + family
// (resists + one twist) + level (H, F) + star (HP, damage, mod count) + mods. Bosses = a super frame + one mechanic module.
//   node enemies.mjs table            → measured M(L), mercHP(L) and foe H(L), F(L), speed per level
//   node enemies.mjs pack [lvl] [n]   → n rule-built packs;  node enemies.mjs boss <mech> [lvl] → a boss fight's foes
import { P as P0 } from './params.mjs';
import * as E from './engine.mjs';
import * as S from './statuses.mjs';
import { ABILITIES } from './abilities.mjs';
import { mercAt } from './mercs.mjs';

// ---------- constants (override with setK / lab k.<name>=value)
export const K = {
  hp: 2.6,            // foe standard HP H(L) = hp × M′(L)  (a weight-1 foe dies to ~2-3 merc hits). 2.6 on the true M′ = x123's calibrated 2.5 on its M′ (which counted mods twice) within ±2% at Lv 1-10
  dmg: 0.22,          // foe standard hit F(L) = dmg × (1 + dmgPerLv × (L − 1)) × mercHP(L). Q1 (exp/q1-calibration.md, decided by Claude): the DD-aligned math is the default:
                      //   the foe hit is a FLAT share of merc HP (DD: hits to down a hero flat by tier); 0.22 = calibrated with hpSlope 0.015, hpClass, bossDmg 0.8, P.healCap 0.15
  dmgPerLv: 0,        // Q1: no damage slope (was 0.025: the round-1/2 'current math' put the level slope on foe damage to chase merc sustain; Q1 arm A = dmg 0.25 dmgPerLv 0.045 bossDmg 0.7, no hpSlope/hpClass/healCap)
  heal: 0.25,         // foe heal / shield unit = heal × H(L) per 100% (Heal Ally 100% → a quarter of a standard foe)
  dot: 0.35,          // foe DoT per tick = dot × the foe's hit unit (before light/strong)
  riposte: 0.5,       // foe Riposte = riposte × its hit unit
  regen: 0.1,         // foe Regen per tick = regen × H(L)
  stress: { single: 8, all: 4 },   // flat at every level
  speedPerLv: 0.29,   // foe speed bands rise this per level (X1: = merc DEX heads growth, measured 5.0 → 7.6 over Lv 1-10)
  chance: 0.6,        // foe → merc status landing chance
  stunChance: 0.6,    // foe → merc Stun chance = K.chance (X3: one foe status chance; the stun-proof window, not the odds, prevents locks)
  // C4 caps now act in the ENGINE on the final damage vs the target's own max HP (P.capHit 0.4 / P.capShown 0.5); no base clamp here (round 2)
  areaTotal: 1.4,     // round 2: a foe area attack deals at most this many standard hits IN TOTAL over the targets it can reach (split evenly; arc/chain/bounce keep their shares)
  moreCap: 1.6,       // E8: all mod/aura damage multipliers on one foe share this cap
  budget: 4,          // pack threat budget for 4 mercs (a 1★ weight-1 foe ≈ 1); k mercs: budgetFor(k) = budget × (k/4)^1.5 (x67 Lanchester)
  stars: { 1: { hp: 1, dmg: 1, mods: 0 }, 2: { hp: 1.1, dmg: 1.15, mods: 0 }, 3: { hp: 1.15, dmg: 1.15, mods: 1 },   // round 2 (x4): stars get stranger, not bigger
    4: { hp: 1.25, dmg: 1.15, mods: 2 }, 5: { hp: 1.3, dmg: 1.15, mods: 3 } },
  modPrice: 1.18,     // expected threat × of one dealt mod (x4: measured 1.27 / 1.55 / 1.97 / 2.34 for 2★-5★ under this table) for budgeting before mods are dealt
  bossHp: 1.5,        // boss HP = bossHp × a full 1★ pack (4 × H(L)). Round 3 (R7, decided): longer bosses via HP (was 1.15), boss damage set apart by bossDmg.
                      //   Q1: DD's ~2 packs (and 1.75) fails T7 under the HP slope (boss fights > 12 rounds 8-25% at Lv 5-10); 1.5 kept
  bossDmg: 0.8,       // round 3 (R7): × on every boss action, hook moves and ults included (the boss unit only, not escorts). Q1: 0.8 = calibrated under the DD-aligned math
                      //   (seeds 2401-3000, n=600; was 0.75 under the damage slope)
  hpSlope: 0.015,     // Q1 default (DD-aligned): foe HP grows (1 + hpSlope × (L − 1)) faster than M′(L): the level slope sits on foe HP (D-0069 'foes scale by HP'; DD A→C fights
                      //   ~20% longer). 0.015 = fights +14% longer at Lv 10 (0.025 lengthened boss fights into slogs at Lv 8-10)
  hpClass: { Fodder: 0.5, Skirmisher: 0.6, Striker: 0.7, Caster: 0.7, Horror: 0.7, Marker: 0.7, Healer: 0.7, Summoner: 0.8, Payoff: 1.2, Bruiser: 1.7, Guard: 1.9, Brute: 3.5 },
                      // Q1 default: per-role HP weights by DD size class (replacing ROLES[].hp; a role's threat t scales with it): small foes die in ~1.1-1.6 merc attacks,
                      //   mid front 3.8-5, a Brute 8-9 (DD 1.5-2 / 3.5-4.5 / 6-10). null = ROLES[].hp (Q1 arm A)
  dealer: 'r3',       // round 3: kit dealer rules for dealt kits / bestiary designs ('r3' = deal to the slot, 2-3 abilities, one main attack sized to the role,
                      //   no heals on Bruisers, no self-heal Guard without a taunt; 'r2' = round 2's role-wide dealer)
  bossStunResist: 0.3, bossStunConvert: 0,   // boss: Stun resist; round 2: no stun→Slowed (x5); a landed stun interrupts the shown big move (engine)
  lastStand: 0,       // round 2: off (x5: never fired; boss HP ≥ a pack prevents lucky kills). >0 = can't drop below 1 HP before that round ends
  escort: 1.5,        // boss fight escort budget, the SAME for every mechanic (round 2): a mechanic's own adds (walls, crew) are paid from it
  doomEvery: 3,       // countdown boss: the ultimate every N rounds
  wallEvery: 4, wallHp: 0.6,   // protected core: a lost wall regrows every N rounds, at this share of a Guard's HP (a full-HP wall every 3 rounds read as a slog)
  ult: 1.5,           // countdown / crew ultimate: × F(L) on every merc (telegraphed)
  charge: 2.2,        // Charging mod: × the foe's 1★ hit unit, single target (telegraphed: capShown, no crit)
};
export const setK = (o = {}) => { for (const [k, v] of Object.entries(o)) K[k] = v; return K; };

// ---------- rng
export const rng = seed => { let s = seed | 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const wpick = (r, a, w) => { let x = r() * a.reduce((s, v) => s + w(v), 0); for (const v of a) if ((x -= w(v)) <= 0) return v; return a.at(-1); };
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r1 = x => Math.round(x * 10) / 10;

// ---------- the level math, MEASURED from real mercs (mercAt over many seeds per level)
// M(L) = M′ (round 2, x123): a merc's expected hit with its best equipped attack: coins × heads chance (LUK) × STR increase × power × hits.
//   power already carries the ability's pre-rolled mods (abilities.mjs withMods: 1.1^mods), so mods are NOT multiplied again (x123's script did: ~1.1^mods too high).
// M0(L) = the round-1 basis (coins only, power 1). mercHP(L): average max HP.
let TABLE = null;
export function levelTable(n = 300, P = P0) {
  if (TABLE) return TABLE; TABLE = [null];
  for (let L = 1; L <= 12; L++) {
    let m = 0, m0 = 0, hp = 0;
    for (let s = 1; s <= n; s++) {
      const d = mercAt(s * 7 + 1000, L, 0, { raw: true }), p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))), inc = p * P.hit * (1 + P.strIncPerPoint * (d.attrs.STR - 10));
      const atks = E.equip(d).filter(E.isAttack);
      m += inc * Math.max(0, ...atks.map(a => E.coinsFor(d, a) * (a.power || 0) * (a.hits || 1))); m0 += inc * Math.max(0, ...atks.map(a => E.coinsFor(d, a)));
      hp += P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10);
    }
    TABLE.push({ L, M: m / n, M0: m0 / n, mercHP: hp / n });
  }
  return TABLE;
}
const lv = L => levelTable()[Math.max(1, Math.min(12, Math.round(L)))];
export const M = L => lv(L).M, M0 = L => lv(L).M0, mercHP = L => lv(L).mercHP;
export const H = L => K.hp * M(L) * (1 + (K.hpSlope || 0) * (L - 1));   // foe standard HP (round 3 option hpSlope: the DD level slope on HP)
export const F = L => K.dmg * (1 + (K.dmgPerLv || 0) * (L - 1)) * mercHP(L);           // foe standard hit
export const speedAt = (L, base) => base + K.speedPerLv * (L - 1);

// ---------- foe-only skills, in the merc ability format (power = share of the foe hit; stressK = × K.stress single/all)
const foe = (ranks, more = {}) => ({ side: 'foe', ...(ranks ? { ranks } : {}), ...more }), ALLY = { side: 'ally' }, SELF = { side: 'self' };
const fs = (skill, list) => Object.fromEntries(list.map(a => [a.name, { skill, star: 1, type: 'Physical', ...a }]));
export const FOE_SKILLS = {
  Horror: fs('Horror', [
    { name: 'Dread Whisper', from: [2, 3, 4], target: foe(), power: 0.2, stressK: 1 },
    { name: 'Wail', from: [3, 4], target: foe(null, { area: 'all' }), stressK: 1, cd: 2 },
    { name: 'Gaze of Doubt', from: [2, 3, 4], target: foe(), power: 0.4, statuses: [{ k: 'Blinded' }] },
    { name: 'Haunting Touch', from: [1, 2], target: foe([1, 2]), power: 0.6, stressK: 0.5 }]),
  Swarm: fs('Swarm', [
    { name: 'Nibble', from: [1, 2, 3, 4], target: foe([1, 2]), power: 0.8 },
    { name: 'Swarm Bite', from: [1, 2, 3], target: foe([1, 2, 3]), power: 0.6, statuses: [{ k: 'Bleed', str: 'light' }] },
    { name: 'Skitter Strike', from: [1, 2, 3], target: foe([1, 2]), power: 0.7, special: { move: 'either' } }]),
  Venom: fs('Venom', [
    { name: 'Venom Bite', from: [1, 2], target: foe([1, 2]), power: 0.6, statuses: [{ k: 'Poison' }] },
    { name: 'Spit Venom', from: [2, 3, 4], target: foe(), power: 0.5, statuses: [{ k: 'Poison' }] },
    { name: 'Numbing Sting', from: [1, 2, 3], target: foe([1, 2]), power: 0.5, statuses: [{ k: 'Slowed' }] },
    { name: 'Blight Cloud', from: [3, 4], target: foe(null, { area: 'all' }), power: 0.25, statuses: [{ k: 'Poison', str: 'light' }], cd: 2 }]),
  Undeath: fs('Undeath', [
    { name: 'Grave Slash', from: [1, 2], target: foe([1, 2]), power: 1.0 },
    { name: 'Rattling Sweep', from: [1, 2], target: foe([1, 2], { area: 'all' }), power: 0.55 },
    { name: 'Bone Bash', from: [1], target: foe([1]), power: 0.6, cd: 3, statuses: [{ k: 'Stun' }] },
    { name: 'Bone Shield', from: [1, 2], target: SELF, shield: 0.8, cd: 2 },
    { name: 'Guard the Fallen', from: [1, 2], target: { side: 'ally', other: true }, statuses: [{ k: 'Guarded', n: 2 }] },
    { name: 'Unholy Mend', from: [2, 3, 4], target: ALLY, heal: 1.0, cd: 1 },
    { name: 'Death Knell', from: [2, 3, 4], target: foe(), power: 0.6, stressK: 0.5 }]),
  Brute: fs('Brute', [
    { name: 'Slam', from: [1, 2], target: foe([1, 2]), power: 1.3 },
    { name: 'Sweep', from: [1, 2], target: foe([1, 2], { area: 'all' }), power: 0.6 },
    { name: 'Bellow', from: [1, 2], target: foe(null, { area: 'all' }), stressK: 1, statuses: [{ k: 'Slowed' }], cd: 3 },
    { name: 'Stomp', from: [1, 2], target: foe([1]), power: 0.7, cd: 3, statuses: [{ k: 'Stun' }] }]),
  Summoning: fs('Summoning', [
    { name: 'Call Fodder', from: [2, 3, 4], target: SELF, cd: 3, summonRole: 'Fodder' },
    { name: 'Hex Bolt', from: [2, 3, 4], target: foe(), power: 0.6, type: 'Chaos' }]),
  Hunt: fs('Hunt', [   // the Mark payoff (C7: setup + payoff is a visible pair)
    { name: 'Prey Strike', from: [1, 2, 3], target: foe([1, 2, 3]), power: 1.0, special: { moreVs: { k: 'Mark', more: 0.8 } } },
    { name: 'Prey Shot', from: [3, 4], target: foe(), power: 0.8, special: { moreVs: { k: 'Mark', more: 0.8 } } }]),
};
const skillAbs = sk => Object.values(FOE_SKILLS[sk] || ABILITIES[sk] || {});
const findAb = (sk, name) => (FOE_SKILLS[sk] || ABILITIES[sk])?.[name] || (() => { throw new Error(`no ability ${sk}|${name}`); })();

// ---------- E3 role grammar: ranks, HP weight, damage weight, speed (Lv 1), size, threat (1★), kit pools and fixed kits per kind
// round 3 (R12, decided): Lv 1 speeds Skirmisher 6 (HP 0.6, so "kill it first" exists: merc mean 5.1 + 1), Striker/Caster/Horror/Healer 4, Marker 5, Bruiser 4,
// Guard 3, Brute 2, Fodder 5 (Payoff, Summoner 4 unchanged); +K.speedPerLv a level. Skirmisher t 0.85 → 0.73 = × its HP change (threat ∝ HP); the speed
// changes are not re-priced (estimate: slower back-liners are a little cheaper than t says).
const k = (sk, ...names) => names.map(n => [sk, n]);
export const ROLES = {
  Bruiser: { ranks: [1, 2], hp: 1.2, dmg: 1.0, speed: 4, t: 1.1, pools: { human: ['Two-handed', 'Single Weapon'], monster: ['Undeath', 'Swarm'] },
    fixed: { human: k('Two-handed', 'Heavy Strike', 'Cleave', 'Armor-Breaking Strike'), monster: k('Undeath', 'Grave Slash', 'Rattling Sweep') } },
  Guard: { ranks: [1, 2], hp: 1.6, dmg: 0.6, speed: 3, t: 1.0, pools: { human: ['Weapon and Shield', 'Defender'], monster: ['Undeath'] },
    fixed: { human: [...k('Weapon and Shield', 'Strike', 'Stunning Shield Bash', 'Brace'), ...k('Defender', 'Guard Ally')], monster: k('Undeath', 'Grave Slash', 'Guard the Fallen', 'Bone Bash', 'Bone Shield') } },
  Skirmisher: { ranks: [1, 2, 3], hp: 0.6, dmg: 0.9, speed: 6, t: 0.73, pools: { human: ['Dual Wield', 'Throwing'], monster: ['Swarm', 'Venom'] },
    fixed: { human: [...k('Dual Wield', 'Bleeding Cut', 'Twin Strike'), ...k('Throwing', 'Throw')], monster: [...k('Swarm', 'Swarm Bite', 'Skitter Strike'), ...k('Venom', 'Venom Bite')] } },
  Striker: { ranks: [3, 4], hp: 0.8, dmg: 1.1, speed: 4, t: 1.0, pools: { human: ['Shooting'], monster: ['Venom', 'Shooting'] },
    fixed: { human: k('Shooting', 'Aimed Shot', 'Back-Rank Shot', 'Close Shot'), monster: [...k('Venom', 'Spit Venom'), ...k('Shooting', 'Aimed Shot')] } },
  Caster: { ranks: [3, 4], hp: 0.8, dmg: 0.7, speed: 4, t: 0.9, pools: { human: ['Dark', 'Frost'], monster: ['Horror', 'Venom'] },
    fixed: { human: [...k('Dark', 'Shadow Bolt', 'Curse of Weakness', 'Curse of Exposure'), ...k('Frost', 'Ice Shard')], monster: [...k('Horror', 'Gaze of Doubt'), ...k('Venom', 'Blight Cloud', 'Spit Venom')] } },
  Horror: { ranks: [2, 3, 4], hp: 0.8, dmg: 0.5, speed: 4, t: 0.9, horror: true, pools: { human: ['Horror'], monster: ['Horror'] },
    fixed: { human: k('Horror', 'Dread Whisper', 'Wail', 'Gaze of Doubt'), monster: k('Horror', 'Dread Whisper', 'Wail', 'Gaze of Doubt') } },
  Marker: { ranks: [2, 3], hp: 0.8, dmg: 0.6, speed: 5, t: 0.8, setup: 'Mark', pools: { human: ['Dirty Fighting', 'Throwing'], monster: ['Beast Blood'] },   // ranks 2-3: Dirty Fighting reaches from 1-3
    fixed: { human: [...k('Dirty Fighting', 'Mark Target', 'Blinding Dust'), ...k('Throwing', 'Throw')], monster: k('Beast Blood', 'Mark Prey', 'Pounce') } },
  Payoff: { ranks: [1, 2, 3], hp: 1.0, dmg: 0.9, speed: 4, t: 1.0, payoff: 'Mark', pools: { human: ['Hunt', 'Executioner'], monster: ['Hunt', 'Beast Blood'] },
    fixed: { human: [...k('Hunt', 'Prey Strike'), ...k('Executioner', 'Finishing Blow', 'Strike the Weakest')], monster: [...k('Hunt', 'Prey Strike'), ...k('Beast Blood', 'Strike the Marked Prey', 'Claw')] } },
  Healer: { ranks: [3, 4], hp: 0.8, dmg: 0.4, speed: 4, t: 0.9, healer: true, pools: { human: ['Holy', 'Doctor'], monster: ['Undeath'] },
    fixed: { human: k('Holy', 'Heal Ally', 'Smite', 'Bless Ally'), monster: k('Undeath', 'Unholy Mend', 'Death Knell') } },
  Summoner: { ranks: [3, 4], hp: 0.9, dmg: 0.4, speed: 4, t: 1.0, pools: { human: ['Summoning'], monster: ['Summoning'] },
    fixed: { human: k('Summoning', 'Call Fodder', 'Hex Bolt'), monster: k('Summoning', 'Call Fodder', 'Hex Bolt') } },
  Fodder: { ranks: [1, 2, 3, 4], hp: 0.5, dmg: 0.6, speed: 5, t: 0.5, pools: { human: ['Swarm'], monster: ['Swarm'] },
    fixed: { human: k('Swarm', 'Nibble'), monster: k('Swarm', 'Nibble') } },
  Brute: { ranks: [1, 2], size: 2, hp: 3.0, dmg: 1.4, speed: 2, t: 2.2, pools: { human: ['Brute'], monster: ['Brute'] },
    fixed: { human: k('Brute', 'Slam', 'Sweep', 'Bellow'), monster: k('Brute', 'Slam', 'Sweep', 'Bellow') } },
};

// ---------- E10 families: a resist profile + one small twist (placeholders: the sim tests the frame)
const onHitStress = n => ({ onHit: [({ f, u, other, api }) => { if (other.merc && !other.out) api.addStress(f, other, n); }] });
export const FAMILIES = {
  Bandits: { kind: 'human', roles: ['Bruiser', 'Guard', 'Skirmisher', 'Striker', 'Marker', 'Payoff', 'Healer'], def: { Physical: 0.1 }, twist: 'none (Mark/payoff pairs)' },
  Cult: { kind: 'human', roles: ['Bruiser', 'Caster', 'Horror', 'Healer', 'Marker', 'Payoff', 'Summoner', 'Fodder'], def: { Chaos: 0.2, Physical: -0.15 },
    twist: 'Whispers: its hits add 2 stress', hooks: onHitStress(2) },
  Undead: { kind: 'monster', roles: ['Bruiser', 'Guard', 'Striker', 'Horror', 'Healer', 'Summoner', 'Fodder', 'Brute'], def: { Fire: -0.25 }, resists: { Bleed: 0.75, Poison: 0.75 },
    twist: 'Unfeeling: Stun resist +25%', resistsAdd: { Stun: 0.25 } },
  Beasts: { kind: 'monster', roles: ['Bruiser', 'Skirmisher', 'Marker', 'Payoff', 'Brute', 'Fodder', 'Striker'], def: { Fire: -0.2 }, speed: 1,
    twist: 'Blood frenzy: 25% more damage vs Bleeding mercs', hooks: { dealMore: [({ other }) => (other && S.has(other, 'Bleed') ? 1.25 : 1)] } },
  Constructs: { kind: 'monster', roles: ['Guard', 'Bruiser', 'Brute', 'Striker', 'Caster'], def: { Physical: 0.3, Lightning: -0.25 }, resists: { Bleed: 0.5, Poison: 0.75 }, speed: -1,
    twist: 'Plodding: speed −1' },
};

// ---------- convert a merc-format ability into a foe ability (fixed numbers; same ranks semantics; statuses kept)
const NEED_POT = { Bleed: 'dot', Poison: 'dot', Burn: 'dot', Riposte: 'riposte', Regen: 'regen' };
const stuns = a => (a.statuses || []).some(s => s.k === 'Stun');
export const isDmg = a => !!a.power && a.target?.side === 'foe';
const fitsRanks = (a, ranks) => !a.from || a.from.some(r => ranks.includes(r));
const notGuarding = (f, u) => !S.has(u, 'Guarding'), notTaunting = (f, u) => !S.has(u, 'Taunting');
const allyDebuffed = (f, u) => E.line(f, u.side).some(x => S.negCount(x) > 0);
const roomFor = (f, u) => f.lines[u.side].reduce((s, id) => s + f.units[id].size, 0) < 4;
// round 2 (x67-verify §A): AREA is priced by total, at most K.areaTotal standard hits over everything it can reach; a STATUS's scalar (DoT, Regen) is
// priced from the carrying ability's per-target power after that split (a no-damage carrier counts as power 1), like a merc DoT follows its ability.
export const areaShares = a => { const t = a.target || {}, ar = t.area || 'one';
  return ar === 'all' ? Math.min(4, t.ranks?.length || 4) : ar === 'pair' ? 2 : ar === 'arc' ? 1 + 2 * (a.splash ?? 0.5) : ar === 'bounce' ? 1 + (a.splash ?? 0.6) : ar === 'chain' ? (a.chain || [1, 0.5]).reduce((x, y) => x + y, 0) : 1; };
export const areaFactor = a => { const n = areaShares(a), p = a.power || 1; return n > 1 ? Math.min(1, K.areaTotal / (p * n)) : 1; };
export function foeAbility(a, unit) { // unit: { hit (this foe's 100% damage), heal (its 100% heal/shield), L, family }
  const o = { name: a.name, skill: a.skill, star: a.star, from: a.from, target: a.target, type: a.type || 'Physical' };
  const af = a.target?.side === 'foe' ? areaFactor(a) : 1, pw = (a.power || 1) * af;   // per-target power after the area split
  if (a.power) o.dmg = r1(a.power * af * unit.hit);
  for (const f of ['hits', 'splash', 'chain', 'cd', 'usesBattle', 'hpCost']) if (a[f] != null) o[f] = a[f];
  if (a.usesQuest != null) o.usesBattle = Math.max(1, Math.ceil(a.usesQuest / 2));
  if (a.heal) o.heal = r1(a.heal * unit.heal); if (a.shield) o.shield = r1(a.shield * unit.heal);
  if (a.stressK) o.stress = Math.round((a.target?.area === 'all' ? K.stress.all : K.stress.single) * a.stressK); else if (a.stress) o.stress = a.stress;
  const conv = (s, hostile) => { const x = { ...s }; const need = NEED_POT[s.k];
    if (need === 'dot' && x.pot == null) x.pot = r1(K.dot * unit.hit * (hostile ? pw : 1)); if (need === 'riposte' && x.pot == null) x.pot = K.riposte * unit.hit; if (need === 'regen' && x.pot == null) x.pot = K.regen * unit.H;
    if (hostile && S.isNeg(s.k) && x.chance == null) x.chance = s.k === 'Stun' ? K.stunChance : K.chance; return x; };
  if (a.statuses) o.statuses = a.statuses.map(s => conv(s, a.target?.side === 'foe' && s.to !== 'self'));
  if (a.self) o.self = a.self.map(s => conv(s, false));
  if (a.special) { const sp = { ...a.special };
    for (const f of ['shieldSelf', 'healSelf', 'guardShield']) if (sp[f]) sp[f] = r1(sp[f] * unit.heal);
    if (sp.onKill?.heal) sp.onKill = { ...sp.onKill, heal: r1(sp.onKill.heal * unit.heal) };
    if (sp.cashIn) sp.cashIn = { ...sp.cashIn, ...(sp.cashIn.heal ? { heal: r1(sp.cashIn.heal * unit.heal) } : {}), ...(sp.cashIn.shield ? { shield: r1(sp.cashIn.shield * unit.heal) } : {}), ...(sp.cashIn.shieldSelf ? { shieldSelf: r1(sp.cashIn.shieldSelf * unit.heal) } : {}) };
    if (sp.hidden) sp.hidden = { reachAny: sp.hidden.reachAny };
    for (const f of ['hurtAlly', 'selfStressHeal', 'stressOthers']) delete sp[f];
    if (Object.keys(sp).length) o.special = sp; }
  if (a.summonRole) o.special = { ...(o.special || {}), summon: { def: unit.summon(a.summonRole), n: 1 } };
  // foe AI (E6: weighted picks, soft target rules)
  const sts = o.statuses || [], hostile = o.target?.side === 'foe';
  if (o.special?.summon) { o.weight = 3; o.when = roomFor; }
  else if (o.heal && o.target.side !== 'self') { o.weight = 4; o.rule = 'lowestPct'; o.when = 'allyHurt'; }
  else if (sts.some(s => s.k === 'Guarded')) { o.weight = 2; o.rule = 'lowestPct'; o.when = notGuarding; }
  else if (hostile && sts.some(s => s.k === 'Mark') && !o.dmg) { o.weight = 4; o.rule = 'highestThreat'; o.when = 'noMarked'; }
  else if (o.special?.moreVs && [].concat(o.special.moreVs).some(m => m.k === 'Mark') || o.target?.pick === 'marked') { o.weight = 3; o.rule = 'marked'; }
  else if (o.special?.cleanse && !hostile) { o.weight = 1.5; o.when = allyDebuffed; o.rule = 'lowestPct'; }
  else if (o.target?.side === 'self' && sts.some(s => s.k === 'Taunting')) { o.weight = 2; o.when = notTaunting; }
  else if (o.target?.side === 'self') { o.weight = 1.2; o.when = 'selfHurt'; }
  else if (o.target?.side === 'ally') o.weight = 1.2;
  else if (hostile && !o.dmg) { o.weight = 1.5; o.rule = 'highestThreat'; }
  else o.weight = o.target?.area === 'all' ? 2.5 : 3;
  return o;
}
// every foe: an any-rank weak fallback, used only when no other attack works from where it stands; it steps toward its ranks
const fallbackOnly = (f, u) => !u.abilities.some(a => a.name !== 'Flail' && E.isAttack(a) && E.usable(f, u, a) && E.targetSets(f, u, a).length);
const fallback = unit => ({ name: 'Flail', skill: 'Fallback', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(0.35 * unit.hit), type: 'Physical', special: { move: 'either' }, weight: 1, when: fallbackOnly });

// ---------- kits: 'fixed' (hand-picked per role and kind) or 'dealt' (from the role's skill pools, seeded, one main attack always)
// round 3 dealer (K.dealer 'r3', the r5 fixes): deal to the SLOT (o.slot = the ranks the foe stands in; every ability usable from there; Flail stays the
// fallback for ranks it gets shuffled into), 2-3 abilities, one main attack (0-cd, single target if any, never a stunner) sized to the role (power × hits = 1:
// one role hit; area mains keep the area rule), a setup role's setup / payoff role's payoff / healer's heal come with the role, no heals on Bruisers, no
// self-heal on a Guard without a taunt (an ally heal that can target itself counts), a Guard gets a guard-or-taunt card. 'r2' = round 2 (2-4 abilities usable somewhere in the role's ranks).
export const usableAt = (a, slot) => !a.from || a.from.some(q => slot.includes(q));
const healsAny = a => !!a.heal || !!a.special?.healSelf || (a.statuses || []).some(s => s.k === 'Regen');
const selfHeals = a => (a.heal && (a.target?.side === 'self' || (a.target?.side === 'ally' && !a.target.other))) || !!a.special?.healSelf || (a.target?.side === 'self' && (a.statuses || []).some(s => s.k === 'Regen'));
const taunts = a => [...(a.statuses || []), ...(a.self || [])].some(s => s.k === 'Taunting');
const zeroCd = a => !a.cd && a.usesBattle == null && a.usesQuest == null;
const isPayoffAb = (a, k) => [].concat(a.special?.moreVs || []).some(m => m.k === k);
export function sizeMain(a) { return (a.target?.area || 'one') === 'one' && a.power ? { ...a, power: +(1 / (a.hits || 1)).toFixed(3), sized: true } : a; }
export function kitFor(roleName, kind, mode, r, o = {}) {
  const role = ROLES[roleName], kd = role.pools[kind] ? kind : 'human';
  if (mode === 'fixed') { let kit = role.fixed[kd].map(([sk, n]) => findAb(sk, n)); if (o.noStun) kit = kit.filter(a => !stuns(a)); return kit; }
  if ((o.dealer || K.dealer) === 'r3') {
    const slot = o.slot || role.ranks, seen = new Set();
    const pool = role.pools[kd].flatMap(skillAbs).filter(a => { if (seen.has(a.name)) return false; seen.add(a.name);
      return usableAt(a, slot) && !(o.noStun && stuns(a)) && !a.target?.pick?.startsWith('last') && !(roleName === 'Bruiser' && healsAny(a)); });
    const wide = a => !o.prefer || o.prefer.every(q => usableAt(a, [q])), pref = xs => (xs.some(wide) ? xs.filter(wide) : xs);   // o.prefer: keep the design usable across these ranks when possible
    const dm = pool.filter(a => isDmg(a) && !stuns(a)), mains = pref(dm.filter(zeroCd)), single = pref(mains.filter(a => (a.target.area || 'one') === 'one'));
    const pay = role.payoff ? dm.find(a => isPayoffAb(a, role.payoff)) : null, main0 = pay || (single.length ? pick(r, single) : mains.length ? pick(r, mains) : dm.length ? pick(r, dm) : null);
    if (!main0) return [];
    const out = [sizeMain(main0)], has = a => out.some(x => x.name === a.name), n = 2 + (r() < 0.5 ? 1 : 0);
    if (role.setup) { const x = pool.find(a => (a.statuses || []).some(st => st.k === role.setup) && !has(a)); if (x) out.push(x); }
    if (role.healer) { const x = pool.find(a => a.heal && a.target?.side !== 'self' && !has(a)); if (x) out.push(x); }
    if (roleName === 'Guard') { const x = shuffle(r, pool).find(a => (a.statuses || []).some(st => st.k === 'Guarded') || taunts(a)); if (x && !has(x)) out.push(x); }   // the Guard's job comes with the role
    const okGuard = a => !(roleName === 'Guard' && selfHeals(a) && !out.some(taunts) && !taunts(a));
    const order = [...shuffle(r, pool.filter(wide)), ...shuffle(r, pool.filter(a => !wide(a)))];
    for (const a of order) { if (out.length >= n) break; if (!has(a) && okGuard(a) && r() < 1 / (a.star || 1) + 0.25) out.push(a); }
    for (const a of shuffle(r, pool)) { if (out.length >= 2) break; if (!has(a) && okGuard(a)) out.push(a); }
    return roleName === 'Guard' && !out.some(taunts) ? out.filter(a => !selfHeals(a)) : out;
  }
  const pool = role.pools[kd].flatMap(skillAbs).filter(a => fitsRanks(a, role.ranks) && !(o.noStun && stuns(a)) && !a.target?.pick?.startsWith('last'));
  const dm = pool.filter(isDmg), wide = dm.filter(a => role.ranks.every(x => a.from.includes(x)));
  const main = pick(r, wide.length ? wide : dm), n = 2 + Math.floor(r() * 3), out = [main];
  // a setup role's setup and a payoff role's payoff come with the role (C7)
  if (role.setup) { const s = pool.find(a => (a.statuses || []).some(x => x.k === role.setup) && !out.includes(a)); if (s) out.push(s); }
  if (role.payoff) { const s = pool.find(a => [].concat(a.special?.moreVs || []).some(m => m.k === role.payoff) && !out.includes(a)); if (s && !out.includes(s)) out.unshift(s); }
  if (role.healer) { const s = pool.find(a => a.heal && a.target?.side !== 'self' && !out.includes(a)); if (s) out.push(s); }
  for (const a of shuffle(r, pool)) { if (out.length >= n) break; if (!out.includes(a) && r() < 1 / (a.star || 1) + 0.25) out.push(a); }
  return out.slice(0, 4);
}

// ---------- E8 mods: one thing each, tagged; price = threat multiplier (first guesses, X4 measures)
// make(ctx) → { stats(u), hooks }. ctx = { hit, H, L, mhp, star }: hit and H are the foe's 1★ BODY (role weight, no star): round 2, mod effects never scale with the star.
// price = threat × measured on squad HP lost (x4 + x4-verify, Lv 5). cut: never dealt (x4: Executioner asks for no decision, Splitting adds no HP); kept for experiments by name.
const pctHp = u => u.hp / u.maxHp;
const seizeIntent = (f, u, ab, pickT) => { const tss = E.targetSets(f, u, ab); if (!tss.length) return null; const t = pickT ? pickT(tss) : tss[Math.floor(E.rand(f) * tss.length)]; return { ab, main: t.main }; };
export const MODS = {
  Hasted: { tags: ['tempo'], price: 1.27, text: '+3 speed', make: () => ({ stats: u => { u.speed += 3; } }) },
  Brutal: { tags: ['dmg'], price: 1.29, text: 'deals 30% more', make: () => ({ hooks: { dealMore: [() => 1.3] } }) },
  Armored: { tags: ['def'], price: 1.14, text: '+25 Physical defense', make: () => ({ stats: u => { u.def.Physical = (u.def.Physical || 0) + 0.25; } }) },
  Warded: { tags: ['def'], price: 1.16, text: '+25 defense vs Fire, Frost, Lightning, Chaos', make: () => ({ stats: u => { for (const t of ['Fire', 'Frost', 'Lightning', 'Chaos']) u.def[t] = (u.def[t] || 0) + 0.25; } }) },
  Regenerating: { tags: ['heal'], price: 1.15, text: 'heals 10% of a standard foe\'s HP (level unit) each turn, halved under Bleed or Burn',   // round 3 (r4): level units, never the role's pool
    make: c => ({ hooks: { onTurnStart: [({ f, u, api }) => { const h = api.heal(f, u, Math.ceil(c.Hl * 0.1 * (S.has(u, 'Bleed') || S.has(u, 'Burn') ? 0.5 : 1))); if (h) api.log(f, `  ${u.name} regenerates +${h}`); }] } }) },
  Vampiric: { tags: ['heal'], price: 1.13, text: 'heals 50% of the damage it deals (at its 1★ hit size)', make: c => ({ hooks: { onHit: [({ f, u, amount, api }) => { if (!u.out) api.heal(f, u, amount * 0.5 / c.starDmg); }] } }) },
  Volatile: { tags: ['death'], price: 1.4, text: 'on death, a Fire burst of half a 1★ hit on its killer (or the front merc)',
    make: c => ({ hooks: { onDeath: [({ f, u, other, api }) => { const t = other?.merc && !other.out ? other : api.foes(f, u)[0]; if (!t) return; const d = Math.max(1, Math.round(0.5 * c.hit * (1 - Math.min(0.95, S.defOf(t, 'Fire')))));
      api.log(f, `      ${u.name} bursts!`); api.hit(f, u, t, d, { say: n => `      ${t.name} −${n} Fire (${E.hpStr(t)})` }); }] } }) },
  Splitting: { tags: ['def'], price: 1.03, cut: true, text: 'at half HP splits into two (room permitting)',
    make: () => ({ hooks: { onHitTaken: [({ f, u, api }) => { if (u.split || u.out || u.hp <= 1 || pctHp(u) > 0.5) return; const room = f.lines[u.side].reduce((s, id) => s + f.units[id].size, 0) + u.size <= 4; if (!room) return;
      u.split = 1; const half = Math.ceil(u.hp / 2); u.hp = half; const d = { ...u.d, name: u.d.name.replace(/ Splitting/, '') + ' (split)', hp: half, mods: (u.d.mods || []).filter(m => m.name !== 'Splitting') };
      api.log(f, `      ${u.name} SPLITS`); const x = api.summon(f, u.side, d); if (x) x.split = 1; }] } }) },
  Commander: { tags: ['aura'], price: 1.26, aura: true, text: 'other foes deal 15% more while it lives', make: () => ({ hooks: { auraMore: [() => 1.15] } }) },
  Mender: { tags: ['aura', 'heal'], price: 1.17, aura: true, text: 'each round heals the most hurt other foe 15% of its 1★ HP',
    make: () => ({ hooks: { onRoundStart: [({ f, u, api }) => { const a = api.allies(f, u).filter(x => x !== u && x.hp < x.maxHp).sort((x, y) => pctHp(x) - pctHp(y))[0]; if (a) { const h = api.heal(f, a, (a.maxHp / (K.stars[a.star || 1]?.hp || 1)) * 0.15); if (h) api.log(f, `  ${u.name} mends ${a.name} +${h}`); } }] } }) },
  Bulwark: { tags: ['def'], price: 1.25, text: 'takes 50% less from mercs in ranks 3-4', make: () => ({ hooks: { takenMore: [({ f, other }) => (other?.merc && E.rankOf(f, other) >= 3 ? 0.5 : 1)] } }) },
  Riposting: { tags: ['def'], price: 1.32, text: 'strikes back at the first hit each round (25% of a 1★ hit)',
    make: c => ({ hooks: { onRoundStart: [({ f, u }) => { if (!S.has(u, 'Riposte')) S.add(f, u, { k: 'Riposte', n: 1, pot: Math.max(1, r1(0.25 * c.hit)) }); }] } }) },
  Steadfast: { tags: ['control'], price: 1.0, text: 'Stun resist +30%; a landed Stun becomes Slowed half the time',
    make: () => ({ stats: u => { u.resists.Stun = (u.resists.Stun ?? u.resist ?? 0) + 0.3; }, hooks: { onTurnStart: [stunToSlow(0.5)] } }) },
  Dreadful: { tags: ['stress'], price: 1.0, text: 'its hits add 6 stress', make: () => ({ hooks: onHitStress(6) }) },
  Enraged: { tags: ['dmg'], price: 1.2, text: 'under 50% HP: deals 30% more, +2 speed',
    make: () => ({ hooks: { dealMore: [({ u }) => (pctHp(u) < 0.5 ? 1.3 : 1)], onHitTaken: [({ f, u, api }) => { if (!u.enr && !u.out && pctHp(u) < 0.5) { u.enr = 1; u.speed += 2; api.log(f, `      ${u.name} ENRAGES`); } }] } }) },
  Executioner: { tags: ['dmg'], price: 1.15, cut: true, text: 'deals 50% more to mercs under 50% HP', make: () => ({ hooks: { dealMore: [({ other }) => (other?.merc && pctHp(other) < 0.5 ? 1.5 : 1)] } }) },
  Charging: { tags: ['dmg'], price: 1.18, text: 'every 3rd round a shown Charged Blow (big single hit: capped at half a merc, never crits); a landed stun interrupts it',
    make: c => { const ab = { name: 'Charged Blow', skill: 'Mod', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: r1(K.charge * c.hit), type: 'Physical', when: () => false, big: true };
      return { hooks: { onRoundStart: [({ f, u, api }) => { u.chg = (u.chg || 0) + 1; u.countdown = { in: (3 - (u.chg % 3)) % 3, ab }; if (S.has(u, 'Stun')) return;
        if (u.chg % 3 === 2) api.log(f, `  ${u.name} begins to charge (Charged Blow next round)`);
        if (u.chg % 3 === 0 && !u.intent) { const it = seizeIntent(f, u, ab); if (it) { u.intent = it; api.log(f, `  ${u.name} CHARGES: Charged Blow → ${f.units[it.main].name}`); } } }] } }; } },
  Relentless: { tags: ['tempo'], price: 1.9, big: true, bossOnly: true, text: 'a second action each round', make: () => ({ stats: u => { u.actions = 2; } }) },
  Treasure: { tags: ['reward'], price: 1.0, reward: 2, text: 'double reward; flees after round 3', make: () => ({ hooks: { onRoundStart: [({ f, u, api }) => { if (f.round > 3) api.flee(f, u); }] } }) },
};
function stunToSlow(p) { return ({ f, u, api }) => { if (S.has(u, 'Stun') && api.rand(f) < p) { S.dropAll(f, u, 'Stun'); S.add(f, u, { k: 'Slowed', n: 1 }); api.log(f, `  ${u.name} shrugs off the stun (Slowed instead)`); } }; }
// E8 dealing, BLIND (never looks at the squad: x4-verify): ≤1 mod per tag among dmg/heal/aura/tempo (so ≤ 1 dmg mod); tempo + dmg only from 4★;
// Relentless only on bosses (round 2); cut mods never; auras need a carrier in ranks 1-3
// round 3 (r4): a big body (o.big: HP weight ≥ 2 or a size-2 boss) gets at most one sustain-or-defense mod (tags heal/def) and never Vampiric or Riposting
const SUSDEF = m => m.tags.some(t => t === 'heal' || t === 'def');
export function dealMods(n, r, o = {}) {
  const out = [], tags = new Set(), excl = ['dmg', 'heal', 'aura', 'tempo'];
  for (let i = 0; i < n; i++) {
    const c = Object.entries(MODS).filter(([nm, m]) => !out.includes(nm) && !m.cut && !(o.exclude || []).includes(nm) && !m.tags.some(t => excl.includes(t) && tags.has(t))
      && !(o.big && (nm === 'Vampiric' || nm === 'Riposting' || (SUSDEF(m) && out.some(x => SUSDEF(MODS[x])))))
      && !(m.bossOnly && !o.boss) && !(m.aura && o.rank > 3) && !((o.star || 1) <= 3 && ((m.tags.includes('tempo') && tags.has('dmg')) || (m.tags.includes('dmg') && tags.has('tempo')))));
    if (!c.length) break; const [nm, m] = wpick(r, c, ([x]) => (x === 'Treasure' ? 0.3 : 1)); out.push(nm); m.tags.forEach(t => tags.add(t));
  }
  return out;
}

// ---------- build one foe def
// o: { family, star, mods: [names] | undefined (dealt by star), kits: 'fixed'|'dealt', kit: [merc-format abilities] (a fixed design's kit: bestiary, skin re-price),
//      r (rng), noStun, rank (for aura rules), slot (ranks it stands in: the dealer deals to it), label (name stem), name }
// round 3: Fodder never carries stars or mods (dealer fix); a big body (HP weight ≥ 2) is dealt mods under the big-body rule; def.kitSrc keeps the
// merc-format kit (skin menus re-price from it), def.slot the ranks it was dealt for.
export const roleHp = rn => K.hpClass?.[rn] ?? ROLES[rn].hp;
export const roleT = rn => ROLES[rn].t * roleHp(rn) / ROLES[rn].hp;
export function buildFoe(L, roleName, o = {}) {
  const r = o.r || rng(o.seed || 1), role = ROLES[roleName], fam = FAMILIES[o.family || 'Bandits'], fod = roleName === 'Fodder' && !o.allowFodder;
  const star = fod ? 1 : o.star || 1, st = K.stars[star], hpW = roleHp(roleName);
  const unit = { L, H: H(L), hit: F(L) * role.dmg * st.dmg, heal: K.heal * H(L) * st.dmg, family: o.family,
    summon: rn => buildFoe(L, rn, { family: o.family, star: 1, kits: 'fixed', r, summoned: true }) };
  let src = o.kit ? [...o.kit] : kitFor(roleName, fam.kind, o.kits || 'fixed', r, { noStun: o.noStun, slot: o.slot });
  if (o.kit && o.noStun) { const ns = src.filter(a => !stuns(a)); if (ns.some(isDmg)) src = ns; }
  const kit = src.map(a => foeAbility(a, unit)), modNames = fod ? [] : o.mods ?? dealMods(st.mods, r, { star, rank: o.rank ?? role.ranks[0], big: hpW >= 2 });
  const ctx = { hit: F(L) * role.dmg, H: H(L) * hpW, Hl: H(L), L, mhp: mercHP(L), star, starDmg: st.dmg }, mods = modNames.map(nm => ({ name: nm, ...MODS[nm].make(ctx) }));   // the 1★ body; Hl = the level unit
  const famMod = fam.hooks ? [{ name: 'family', hooks: fam.hooks }] : [];
  const def = { name: o.name || `${star}★ ${[...modNames, o.label || roleName].join(' ')}`, role: roleName, family: o.family || 'Bandits', star, level: L, modNames, size: role.size || 1,
    hp: Math.max(1, Math.round(H(L) * hpW * st.hp)), speed: r1(speedAt(L, role.speed) + (fam.speed || 0)), def: { ...(fam.def || {}) }, resist: 0.2,
    resists: { ...(fam.resists || {}), ...Object.fromEntries(Object.entries(fam.resistsAdd || {}).map(([k2, v]) => [k2, (fam.resists?.[k2] ?? 0.2) + v])) },
    mods: [...famMod, ...mods, { name: 'caps', stats: u => { for (const t in u.def) u.def[t] = Math.min(0.6, u.def[t]); for (const t in u.resists) u.resists[t] = Math.min(0.8, u.resists[t]); } }],
    moreCap: K.moreCap, abilities: [...kit, fallback(unit)], summoned: !!o.summoned, tags: [fam.kind, roleName], kitSrc: src, slot: o.slot || null, label: o.label || roleName,
    threat: roleT(roleName) * st.hp * st.dmg * modNames.reduce((p, m) => p * MODS[m].price, 1) };
  def.reward = def.threat * modNames.reduce((p, m) => p * (MODS[m].reward || 1), 1);   // C10, round 2: reward follows measured threat (Treasure ×2 on top)
  return def;
}
// threat is multiplicative (x4): role t × star HP × star damage × Π mod prices (K.modPrice each before the mods are dealt); Fodder is always 1★
export const threatOf = (roleName, star = 1) => { const s = roleName === 'Fodder' ? 1 : star; return roleT(roleName) * K.stars[s].hp * K.stars[s].dmg * K.modPrice ** K.stars[s].mods; };
export const budgetFor = (mercs = 4) => K.budget * (mercs / 4) ** 1.5;   // x67: Lanchester; 2 mercs → 1.4, 1 → 0.5

// ---------- E5 packs from a threat budget (round 3: entries, bodies, guests, bestiary, mash, memory, a builder line)
// opts: { family, packs: 'rules'|'random', stars: 1 | '1-3' | 'mix', kits, budget, mercs, bodies: 'free'|2|3|4, guest: family, roster: 'generated'|'bestiary',
//         rosterN, rosterSeed, avoid: [signatures] (memory) }
const starOf = (r, s, L) => { if (typeof s === 'number') return s; if (/^\d$/.test(s)) return +s; if (/^\d-\d$/.test(s)) { const [a, b] = s.split('-').map(Number); return a + Math.floor(r() * (b - a + 1)); }
  const x = r(), hi = Math.min(0.6, 0.05 * L); return x < 0.55 - hi / 2 ? 1 : x < 0.85 - hi / 3 ? 2 : x < 0.97 - hi / 6 ? 3 : x < 0.995 ? 4 : 5; };   // 'mix': higher stars more often at higher levels
const PAIR = { Marker: 'Payoff', Payoff: 'Marker' };
// an ENTRY is one buyable unit type: a role of the family ('generated') or a fixed bestiary design ('bestiary'); its price is its role's threat (the frame prices it)
const entryOf = (role, family, o = {}) => ({ key: o.key || role, role, family, ranks: o.ranks || ROLES[role].ranks, size: ROLES[role].size || 1, design: o.design || null, guest: !!o.guest });
export function entriesFor(famName, opts = {}, rules = true) {
  const list = (fn, guest) => (opts.roster === 'bestiary' ? bestiary(fn, opts).map(d => entryOf(d.role, fn, { key: d.name, ranks: d.ranks, design: d, guest }))
    : (rules ? FAMILIES[fn].roles : Object.keys(ROLES)).map(rn => entryOf(rn, fn, { guest })));
  const own = list(famName, false); if (!opts.guest || !rules) return own;
  return [...own, ...list(opts.guest, true).filter(e => !PAIR[e.role])];   // a guest family lends single units (never half of a Marker/Payoff pair)
}
const meanRank = e => e.ranks.reduce((a, b) => a + b, 0) / e.ranks.length;
function placeOk(xs) { let at = 1; for (const x of xs) { const span = Array.from({ length: x.e.size }, (_, i) => at + i); if (!span.some(q => x.e.ranks.includes(q))) return false; at += x.e.size; } return at <= 5; }
// round 3: a legal line order for these units, or null: mean-rank order first (round 2), else any permutation (≤ 4 units)
function placement(xs, r) { const s0 = [...xs].sort((a, b) => meanRank(a.e) - meanRank(b.e) || (r ? r() - 0.5 : 0)); if (placeOk(s0)) return s0;
  const go = (a, rest) => { if (!rest.length) return placeOk(a) ? a : null; for (let i = 0; i < rest.length; i++) { const x = go([...a, rest[i]], rest.filter((_, j) => j !== i)); if (x) return x; } return null; };
  return go([], s0); }
export const packSig = (fam, xs) => fam + ':' + xs.map(x => `${x.e.family === fam ? '' : x.e.family + '/'}${x.e.key}${x.star > 1 ? '*' + x.star : ''}`).sort().join(',');
// compose: pick entries + stars (level-free). 'free' (round 2): buy until the budget is spent. bodies N: exactly N units; picks lean toward budget/N per body
// (heavy roles and size-2 units first), then stars close the gap (one star step at a time, lowest star first, never on Fodder) while the total stays
// ≤ budget + slack; the best of up to 300 tries within [0.9 × budget, budget + slack] wins. Stats are never rescaled beyond the role and star tables.
// Rules (round 2, kept): ≤ 1 healer, ≤ 1 horror, a Marker and a Payoff only as a pair, Fodder alone only when nothing else fits, ≥ 2 roles when the budget
// can buy two, every unit inside its ranks; round 3: ≤ 1 guest unit; a unit is added only if the line stays placeable (any order); 'free' packs spend
// ≥ opts.minFill (0.8) of the budget or re-roll (the fullest try wins); packs whose signature is in opts.avoid are re-rolled (memory).
export function composePack(entries, budget, r, o = {}) {
  const rules = o.rules !== false, slack = 0.09 * budget, N = o.bodies && o.bodies !== 'free' ? +o.bodies : 0, fam = entries[0]?.family;
  const cheapest = Math.min(...entries.filter(e => e.role !== 'Fodder').map(e => threatOf(e.role)));
  const pairOK = rules && entries.some(e => e.role === 'Marker') && entries.some(e => e.role === 'Payoff'), pairT = threatOf('Marker') + threatOf('Payoff');
  let best = null, bestErr = N ? Infinity : -Infinity;
  for (let tries = 0; tries < (N ? 300 : 60); tries++) {
    const xs = []; let left = budget, size = 0;
    const has = rn => xs.some(x => x.e.role === rn), cnt = p => xs.filter(x => p(x.e)).length;
    const can = (e, budgetCheck = true) => { if (size + e.size > 4 || (budgetCheck && threatOf(e.role) > left + slack)) return false; if (N && xs.length + (PAIR[e.role] && !has(PAIR[e.role]) ? 2 : 1) > N) return false;
      if (!rules) return true; const R = ROLES[e.role];
      if (R.healer && cnt(x => ROLES[x.role].healer)) return false; if (R.horror && cnt(x => ROLES[x.role].horror)) return false; if (e.guest && cnt(x => x.guest)) return false;
      if (e.role === 'Fodder' && !xs.length && cheapest <= left + slack) return false;
      if (PAIR[e.role] && !has(PAIR[e.role]) && (!pairOK || size + 2 > 4 || pairT > left + slack)) return false;
      return !!placement([...xs, { e }, ...(PAIR[e.role] && !has(PAIR[e.role]) ? [{ e: entries.find(x => x.role === PAIR[e.role]) }] : [])]); };   // round 3: only units that keep a legal line
    const starFor = e => { if (e.role === 'Fodder') return 1; let st = starOf(r, o.stars ?? 1, o.L ?? 1); while (st > 1 && threatOf(e.role, st) > left + slack) st--; return st; };
    const add = e => { const star = starFor(e); xs.push({ e, star }); left -= threatOf(e.role, star); size += e.size;
      if (rules && PAIR[e.role] && !has(PAIR[e.role])) { const p = pick(r, entries.filter(x => x.role === PAIR[e.role])); const st2 = starFor(p); xs.push({ e: p, star: st2 }); left -= threatOf(p.role, st2); size += p.size; } };
    const pw = e => (rules && PAIR[e.role] && !has(PAIR[e.role]) ? 0.5 : 1);   // round 3: a Marker/Payoff pair is ONE pick (either half brings the other), so each half weighs ½
    if (!N) { for (let g = 0; g < 12 && size < 4; g++) { const c = entries.filter(e => can(e)); if (!c.length) break; add(wpick(r, c, pw)); if (left <= 0.075 * budget) break; } }
    else {
      const per = budget / N;
      for (let g = 0; g < 12 && xs.length < N; g++) { const c = entries.filter(e => can(e)); if (!c.length) break; add(wpick(r, c, e => pw(e) / (0.25 + Math.abs(threatOf(e.role) - per)))); }
      if (xs.length !== N) continue;
      for (let g = 0; g < 40; g++) {   // stars close the gap
        const tot = xs.reduce((t, x) => t + threatOf(x.e.role, x.star), 0); if (tot >= 0.97 * budget) break;
        const up = xs.filter(x => x.e.role !== 'Fodder' && x.star < 5 && tot - threatOf(x.e.role, x.star) + threatOf(x.e.role, x.star + 1) <= budget + slack); if (!up.length) break;
        const lo = Math.min(...up.map(x => x.star)); pick(r, up.filter(x => x.star === lo)).star++;
      }
    }
    if (!xs.length) break;
    if (rules && new Set(xs.map(x => x.e.role)).size < 2 && budget >= 2 && N !== 1) continue;
    const line = rules ? placement(xs, r) : [...xs].sort((a, b) => meanRank(a.e) - meanRank(b.e) || (r() - 0.5)); if (!line) continue; xs.splice(0, xs.length, ...line);
    if (o.avoid?.includes(packSig(fam, xs))) continue;
    const tot = xs.reduce((t, x) => t + threatOf(x.e.role, x.star), 0);
    if (!N) { if (tot >= (o.minFill ?? 0.8) * budget || !rules) return xs; if (!best || tot > bestErr) { best = xs; bestErr = tot; } continue; }   // round 3: a pack spends ≥ 80% of its budget (BB-style window), else the fullest try
    const err = tot > budget + slack ? 3 * (tot - budget) : Math.max(0, 0.9 * budget - tot);
    if (err < bestErr) { best = xs; bestErr = err; } if (err === 0) return xs;
  }
  return best;
}
// build the defs at level L: ≤ 1 stunner per pack (later units built without Stun); the dealer deals each unit to the ranks it stands in; mods dealt blind
export function instantiate(L, xs, r, opts = {}) {
  const rules = (opts.packs || 'rules') !== 'random'; let stunner = 0, at = 1; const defs = [];
  for (const x of xs) { const e = x.e, slot = Array.from({ length: e.size }, (_, i) => at + i);
    const d = buildFoe(L, e.role, { family: e.family, star: x.star, mods: x.mods, kits: opts.kits, r, noStun: rules && stunner >= 1, rank: at, slot, kit: e.design?.kit, label: e.design?.name });
    d.guest = e.guest; d.entry = e.key; if (d.abilities.some(stuns)) stunner++; at += d.size; defs.push(d); }
  return defs;
}
// one text line per fight: what the builder chose and why (principle B.5.10: playtests see why a fight was hard)
export function packLine(p) {
  const st = p.foes.filter(d => d.abilities.some(stuns)).length;
  return `${p.family}${p.guest ? ' + guest ' + p.guest : ''} · ${p.source}${p.kind ? ' ' + p.kind : ''} · budget ${p.budget.toFixed(2)}${p.mult && p.mult !== 1 ? ` (×${p.mult})` : ''} · ${p.foes.length} bodies / ${p.ranks} ranks · threat ${p.threat.toFixed(2)} (${Math.round(100 * p.threat / p.budget)}%)` +
    ` · ${p.foes.map(d => `${d.label}${d.star > 1 ? ' ' + d.star + '★' : ''}${d.modNames?.length ? ' [' + d.modNames.join('+') + ']' : ''}${d.guest ? ' (guest)' : ''}`).join(', ')}${st ? ` · stunner ${st}` : ''}${p.mashId ? ' · group ' + p.mashId : ''}`;
}
function finish(L, famName, xs, r, opts, extra = {}) {
  const foes = instantiate(L, xs, r, opts), p = { family: famName, guest: opts.guest || null, foes, threat: foes.reduce((t, d) => t + d.threat, 0), budget: extra.budget, mult: extra.mult,
    bodies: foes.length, ranks: foes.reduce((t, d) => t + d.size, 0), source: extra.source || (opts.roster === 'bestiary' ? 'bestiary' : 'generated'), kind: extra.kind, mashId: extra.mashId, sig: packSig(famName, xs) };
  p.line = packLine(p); return p;
}
export function buildPack(L, budget, r = rng(1), opts = {}) {
  budget ??= budgetFor(opts.mercs ?? 4);
  const famName = opts.family || pick(r, Object.keys(FAMILIES)), rules = (opts.packs || 'rules') !== 'random', entries = entriesFor(famName, opts, rules);
  const xs = composePack(entries, budget, r, { ...opts, rules, L });
  if (xs) return finish(L, famName, xs, r, opts, { budget, mult: opts.mult });
  // nothing fits the budget (a tiny solo budget): the family's cheapest entry that may stand alone (not half of a Marker/Payoff pair, not a guest), 1★
  const solo = entries.filter(e => !(rules && PAIR[e.role]) && !e.guest), e = (solo.length ? solo : entries).reduce((a, b) => (threatOf(b.role) < threatOf(a.role) ? b : a));
  return finish(L, famName, [{ e, star: 1 }], r, opts, { budget, mult: opts.mult });
}

// ---------- round 3: the BESTIARY (DD's fixed monster list): per family, N fixed designs (role + home slot + slot-legal kit dealt once by the r3 dealer +
// fixed name), built once from (family, rosterSeed) and reused by every quest. A design's ranks = its role's ranks where every kit ability works (the dealer
// prefers cards usable across the role's ranks). The roster covers the line: some design can stand in rank 1 and some in rank 4.
// Its price is its role's threat; stars and mods still vary per encounter (mods dealt blind). N ≥ the family's distinct roles gives one design per role
// (Marker and Payoff together); extra designs are second variants of non-pair roles.
const BEST = new Map(), FAM_NOUN = { Bandits: 'Bandit', Cult: 'Cultist', Undead: 'Bone', Beasts: 'Feral', Constructs: 'Iron' };
const ROLE_NOUN = { Bruiser: 'Brawler', Guard: 'Warden', Skirmisher: 'Cutter', Striker: 'Shooter', Caster: 'Hexer', Horror: 'Wailer', Marker: 'Spotter', Payoff: 'Hunter', Healer: 'Mender', Summoner: 'Caller', Fodder: 'Rabble', Brute: 'Hulk' };
const hashStr = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h | 0; };
export function bestiary(famName, o = {}) {
  const fam = FAMILIES[famName], N = o.rosterN ?? Math.min(6, fam.roles.length), seed = o.rosterSeed ?? 1, key = `${famName}|${N}|${seed}|${K.dealer}|${K.hpClass ? 1 : 0}`;
  if (BEST.has(key)) return BEST.get(key);
  const r = rng(hashStr(famName) ^ Math.imul(seed, 7919)), roles = [];
  for (const rn of shuffle(r, fam.roles)) { if (roles.length >= N) break; if (roles.includes(rn)) continue; if (PAIR[rn]) { if (!fam.roles.includes(PAIR[rn]) || roles.length + 2 > N) continue; roles.push(rn, PAIR[rn]); } else roles.push(rn); }
  while (roles.length < N) roles.push(pick(r, fam.roles.filter(x => !PAIR[x])));
  const seen = {}, design = (rn, home0) => { const R = ROLES[rn], sz = R.size || 1, home = home0 ?? pick(r, sz > 1 ? [R.ranks[0]] : R.ranks), slot = Array.from({ length: sz }, (_, i) => home + i);
    const kit = kitFor(rn, fam.kind, 'dealt', r, { slot, dealer: 'r3', prefer: R.ranks });
    const ranks = sz > 1 ? R.ranks : R.ranks.filter(q => kit.every(a => usableAt(a, [q])));
    seen[rn] = (seen[rn] || 0) + 1;
    return { name: `${FAM_NOUN[famName] || famName} ${ROLE_NOUN[rn] || rn}${seen[rn] > 1 ? ' ' + 'I'.repeat(seen[rn]) : ''}`, role: rn, family: famName, home, ranks: ranks.length ? ranks : [home], kit }; };
  const out = roles.map(rn => design(rn));
  // the roster covers the line: some design stands in rank 1 and some in rank 4 (if the family has a role for it); else the last single-role design that
  // isn't the only one covering the other end is replaced by a design of such a role, dealt at that rank
  for (const q of [1, 4]) { if (out.some(d => d.ranks.includes(q))) continue;
    const c = fam.roles.filter(rn => ROLES[rn].ranks.includes(q) && !PAIR[rn]), other = q === 1 ? 4 : 1;
    const i = out.findLastIndex(d => !PAIR[d.role] && !(d.ranks.includes(other) && out.filter(x => x.ranks.includes(other)).length === 1));
    if (c.length) { const rn = pick(r, c), nd = design(rn, (ROLES[rn].size || 1) > 1 ? undefined : q); if (i >= 0 && out.length >= N) out[i] = nd; else out.push(nd); } }
  BEST.set(key, out); return out;
}
export const designSheet = d => `${d.name} (${d.role}, ranks ${d.ranks.join('')}): ` + d.kit.map(a => `${a.name}${a.sized ? '*' : ''} [${a.skill}] from ${a.from?.join('') || '-'}`).join(' · ');

// ---------- round 3: the MASH (DD's hand-authored encounter table, built once per family from its bestiary and then FIXED): K groups, half 'hall'
// (3 bodies at 0.75 × the 4-merc budget) and half 'room' (budget fill at 1.0 ×), each with a weight 1-3 and fixed stars and mods. Encounters are drawn by
// weight from the pool that matches the fight (pacing multiplier < 0.9 → hall, else room), never one of the last `memory` groups. Numbers still come from
// the engine at the quest's level; the table holds only designs, stars and mods.
const MASH = new Map();
export function mashTable(famName, o = {}) {
  const Kn = o.mashK ?? 12, seed = o.mashSeed ?? 1, key = `${famName}|${Kn}|${seed}|${o.rosterN ?? '-'}|${o.rosterSeed ?? 1}|${o.mercs ?? 4}|${o.stars ?? 1}|${K.hpClass ? 1 : 0}`;
  if (MASH.has(key)) return MASH.get(key);
  const r = rng(hashStr(famName) * 31 + seed), B = budgetFor(o.mercs ?? 4), entries = entriesFor(famName, { ...o, roster: 'bestiary', guest: null }), t = { hall: [], room: [] };
  for (const kind of ['hall', 'room']) { const sigs = new Set();
    for (let i = 0, g = 0; t[kind].length < Math.ceil(Kn / 2) && g < 200; g++) {
      const xs = composePack(entries, kind === 'hall' ? 0.75 * B : B, r, { rules: true, bodies: kind === 'hall' ? 3 : 'free', stars: o.stars ?? 1, L: 5 }); if (!xs) continue;
      const sig = packSig(famName, xs); if (sigs.has(sig)) continue; sigs.add(sig);
      for (const x of xs) if (x.star > 1) x.mods = dealMods(K.stars[x.star].mods, r, { star: x.star, rank: x.e.ranks[0], big: roleHp(x.e.role) >= 2 });
      t[kind].push({ id: `${famName.slice(0, 2)}-${kind[0]}${++i}`, kind, weight: 1 + Math.floor(r() * 3), xs, threat: xs.reduce((s2, x) => s2 + threatOf(x.e.role, x.star) * (x.mods || []).reduce((p, m) => p * MODS[m].price / K.modPrice, 1), 0) });
    } }
  MASH.set(key, t); return t;
}
export function drawMash(L, famName, kind, r, opts = {}) {
  const t = mashTable(famName, opts), pool0 = t[kind], pool = pool0.filter(g => !(opts.avoid || []).includes(g.id)), g = wpick(r, pool.length ? pool : pool0, x => x.weight);
  const p = finish(L, famName, g.xs, r, { ...opts, guest: null }, { budget: budgetFor(opts.mercs ?? 4) * (kind === 'hall' ? 0.75 : 1), source: 'mash', kind, mashId: g.id });
  p.sig = g.id; return p;
}

// ---------- E9 bosses: a super frame (size 2, 2 actions at regular hit size, both shown as intents, HP = bossHp × a full pack, Stun resist) + one mechanic.
// Round 2 (x5 + x5-verify): no last stand, no stun→Slowed (K options, 0 by default); a landed stun interrupts the shown big move (engine); every action and
// any countdown number is shown (u.intent / u.intent2 / u.countdown); one escort budget K.escort for every mechanic; a held merc is out of reach and takes no damage.
export const MECHS = ['countdown', 'summoner', 'core', 'phase', 'crew', 'breaker', 'hostage', 'mirror', 'super', 'regular'];
const BOSS_NAME = { countdown: 'Doom Herald', summoner: 'Grave Caller', core: 'Walled Tyrant', phase: 'Shifting Brute', crew: 'Siege Master', breaker: 'Line Breaker', hostage: 'Taker', super: 'Warlord' };
const toFront = (f, u) => { const L = f.lines[u.side]; L.splice(L.indexOf(u.id), 1); L.unshift(u.id); };
export function buildBoss(L, mech = 'super', o = {}) {
  const r = o.r || rng(o.seed || 1), famName = o.family || 'Bandits', fam = FAMILIES[famName], sq = budgetFor(o.mercs ?? 4) / K.budget, esc = K.escort * sq;   // HP and escorts follow the squad-size budget
  if (mech === 'regular') { const b = buildFoe(L, 'Brute', { family: famName, star: 5, r, kits: 'fixed', mods: dealMods(3, r, { star: 5, rank: 1, boss: true, big: true }) }); b.boss = 'regular'; b.intents = true;
    b.abilities = b.abilities.map(a => (a.dmg ? { ...a, dmg: r1(a.dmg * K.bossDmg) } : a));   // R7: the boss damage knob
    b.hp = Math.max(1, Math.round(b.hp * sq)); return { foes: [b, ...escort(L, esc, r, famName, o, 2)], boss: b }; }
  const back = mech === 'core' || mech === 'crew', hit = F(L) * K.bossDmg, heal = K.heal * H(L), unit = { L, H: H(L), hit, heal, summon: rn => buildFoe(L, rn, { family: famName, star: 1, kits: 'fixed', r, summoned: true }) };   // R7: every boss action (kit, extras, ults, riposte) is sized from hit
  const baseRole = back ? (fam.kind === 'human' ? 'Striker' : 'Caster') : fam.kind === 'human' ? 'Bruiser' : 'Brute';
  let kit = ROLES[baseRole].fixed[fam.kind].map(([sk, n]) => findAb(sk, n)).filter(a => !stuns(a));
  let mirrorSkill = null;
  if (mech === 'mirror') { mirrorSkill = pick(r, ['Two-handed', 'Dual Wield', 'Single Weapon', 'Weapon and Shield', 'Unarmed']); kit = skillAbs(mirrorSkill).filter(a => fitsRanks(a, [1, 2]) && !(stuns(a) && a !== skillAbs(mirrorSkill).find(stuns))).slice(0, 6); }
  const abilities = kit.map(a => foeAbility(a, unit)), hooks = K.bossStunConvert ? { onTurnStart: [stunToSlow(K.bossStunConvert)] } : {};
  const add = (h, fn) => (hooks[h] ||= []).push(fn);
  if (K.lastStand) add('takenMore', ({ f, u, amount }) => (f.round <= K.lastStand && amount >= u.hp ? Math.max(0, u.hp - 1) / amount : 1));
  const ult = (name, mult) => ({ name, skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', area: 'all' }, dmg: r1(mult * hit), type: 'Physical', when: () => false, big: true });   // a mechanic ult: telegraphed, outside the area-total rule
  let extra = [];
  if (mech === 'countdown') { const U = ult('Doom', K.ult);
    add('onRoundStart', ({ f, u, api }) => { u.doom = (u.doom ?? K.doomEvery) - 1; u.countdown = { in: Math.max(0, u.doom), ab: U }; if (u.doom > 0) { api.log(f, `  ${u.name}: Doom in ${u.doom}`); return; }
      u.intent = { ab: U, main: null }; u.doom = K.doomEvery; api.log(f, `  ${u.name} READIES DOOM (hits every merc this round)`); }); }   // every doomEvery rounds (round 1 fix: was every doomEvery + 1)
  if (mech === 'summoner') { extra.push({ name: 'Raise Minions', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'self' }, cd: 1, weight: 3, when: roomFor, special: { summon: { def: unit.summon('Fodder'), n: 1 } } });
    add('onDeath', ({ f, u, api }) => { for (const x of api.allies(f, u)) if (x.d.summoned) { api.log(f, `      ${x.name} crumbles with its master`); api.hit(f, null, x, x.hp + x.shield); } }); }
  if (mech === 'core') { add('onRoundStart', ({ f, u, api }) => { const g = api.allies(f, u).find(x => x.d.role === 'Guard'); if (g && !S.has(u, 'Guarded')) api.addStatus(f, g, u, { k: 'Guarded', n: 1 });
      u.wall = (u.wall || 0) + 1; if (u.wall % K.wallEvery === 0 && api.allies(f, u).filter(x => x.d.role === 'Guard').length < 2) { const g = buildFoe(L, 'Guard', { family: famName, kits: 'fixed', r: rng(f.round * 97 + u.id), summoned: true, noStun: true }); g.hp = Math.round(g.hp * K.wallHp); const x = api.summon(f, u.side, g); if (x) { toFront(f, x); api.log(f, `  ${u.name} raises a new wall: ${x.name}`); } } }); }
  if (mech === 'phase') { add('onHitTaken', ({ f, u, api }) => { const p = pctHp(u), ph = p < 0.33 ? 3 : p < 0.66 ? 2 : 1; if (u.out || ph <= (u.phase || 1)) return; u.phase = ph;
      for (const s of [...u.st]) if (S.isNeg(s.k)) S.drop(f, u, s, false); S.add(f, u, { k: 'Raging', n: 99, pot: ph === 2 ? 0.2 : 0.35 });
      if (ph === 2) u.abilities = [...u.abilities, { name: 'Frenzied Sweep', skill: 'Boss', from: [1, 2], target: { side: 'foe', ranks: [1, 2, 3], area: 'all' }, dmg: r1(0.6 * hit), type: 'Physical', weight: 3 }];
      api.log(f, `      ${u.name} enters PHASE ${ph} (cleansed, Raging)`); }); }
  if (mech === 'crew') { const U = ult('Big Shot', K.ult * 1.1);
    add('onRoundStart', ({ f, u, api }) => { const crew = api.allies(f, u).filter(x => x.d.crew).length; u.load = (u.load || 0) + crew;
      if (u.load >= 4) { u.load = 0; u.intent = { ab: U, main: null }; u.countdown = { in: 0, ab: U }; api.log(f, `  ${u.name} FIRES THE BIG SHOT this round (crew loaded it)`); }
      else { u.countdown = { in: crew ? Math.ceil((4 - u.load) / crew) : 9, ab: U }; api.log(f, `  ${u.name}: Big Shot loaded ${u.load}/4 (${crew} crew)`); }
      u.call = (u.call || 0) + 1; if (u.call % 3 === 0 && crew < 2) { const d = buildFoe(L, 'Fodder', { family: famName, kits: 'fixed', r: rng(f.round * 31 + u.id), summoned: true, name: 'Crew' }); d.crew = true; const x = api.summon(f, u.side, d); if (x) { toFront(f, x); api.log(f, `  ${u.name} calls fresh crew`); } } }); }
  if (mech === 'breaker') extra.push(
    { name: 'Upheaval', skill: 'Boss', from: [1, 2], target: { side: 'foe', ranks: [3, 4] }, dmg: r1(0.6 * hit), type: 'Physical', weight: 2, special: { pull: 2 } },
    { name: 'Shove', skill: 'Boss', from: [1, 2], target: { side: 'foe', ranks: [1] }, dmg: r1(0.8 * hit), type: 'Physical', weight: 2, special: { push: 2 } });
  if (mech === 'hostage') { extra.push({ name: 'Seize', skill: 'Boss', from: [1, 2], target: { side: 'foe' }, dmg: r1(0.5 * hit), type: 'Physical', cd: 4, weight: 4, rule: 'highestThreat', when: (f, u) => u.hostage == null && f.round >= 2 && E.line(f, 'm').length > 1 });
    const free = (f, u, api, why) => { const m = f.units[u.hostage]; u.hostage = null; if (m) { m.held = false; if (!m.out) api.log(f, `      ${m.name} breaks free (${why})`); } };
    add('onHit', ({ f, u, other, ab, api }) => { if (ab?.name === 'Seize' && other.merc && !other.out && u.hostage == null) { other.held = true; u.hostage = other.id; u.hostDmg = 0; u.hostRounds = 0; api.log(f, `      ${u.name} SEIZES ${other.name}: free them by dealing ${Math.round(0.2 * u.maxHp)} damage to it`); } });
    add('onHitTaken', ({ f, u, amount, api }) => { if (u.hostage == null) return; u.hostDmg += amount; if (u.hostDmg >= 0.2 * u.maxHp) free(f, u, api, 'the boss reels'); });
    add('onRoundStart', ({ f, u, api }) => { if (u.hostage == null) return; const m = f.units[u.hostage]; if (!m || m.out) { u.hostage = null; return; } if (++u.hostRounds > 3) return free(f, u, api, 'released');
      api.log(f, `  ${m.name} is held in the boss's grip (out of the fight, takes nothing)`); });   // round 2: removal is not punishment (no crush damage)
    add('onDeath', ({ f, u, api }) => { if (u.hostage != null) free(f, u, api, 'the boss falls'); }); }
  const def = { name: mech === 'mirror' ? `Mirror of ${mirrorSkill}` : BOSS_NAME[mech], role: 'Boss', boss: mech, family: famName, star: o.star || 1, level: L, size: 2, actions: 2, intents: true,
    hp: Math.round(K.bossHp * 4 * H(L) * sq), speed: r1(speedAt(L, 4) + (fam.speed || 0)), def: { ...(fam.def || {}) }, resist: 0.3, resists: { ...(fam.resists || {}), Stun: K.bossStunResist },
    mods: [...(fam.hooks ? [{ name: 'family', hooks: fam.hooks }] : []), { name: 'boss', hooks }], moreCap: K.moreCap, abilities: [...abilities.map(a => ({ ...a })), ...extra, fallback(unit)], tags: ['boss'], reward: 6, threat: 0 };
  for (const ab of def.abilities) if (ab.from && back) ab.from = ab.from.includes(3) || ab.from.includes(4) ? ab.from : [1, 2, 3, 4];
  let foes = [def];
  if (mech === 'core') foes = [...payFrom([buildFoe(L, 'Guard', { family: famName, kits: 'fixed', r, noStun: true }), buildFoe(L, 'Guard', { family: famName, kits: 'fixed', r, noStun: true })], esc), def];
  else if (mech === 'crew') { const c = () => { const d = buildFoe(L, 'Fodder', { family: famName, kits: 'fixed', r, name: 'Crew' }); d.crew = true; return d; }; foes = [...payFrom([c(), c()], esc), def]; }
  else foes = [def, ...escort(L, esc, r, famName, o, 2)];
  return { foes, boss: def };
}
// a mechanic's own adds are paid from the escort budget: their HP scales so their summed threat equals it (threat ∝ HP)
function payFrom(defs, budget) { const k = budget / defs.reduce((s, d) => s + d.threat, 0); for (const d of defs) { d.hp = Math.max(1, Math.round(d.hp * k)); d.threat *= k; d.reward *= k; } return defs; }
function escort(L, budget, r, famName, o, room) {   // back-rank escorts behind a size-2 front boss
  const fam = FAMILIES[famName], back = fam.roles.filter(x => ROLES[x].ranks.some(q => q >= 3) && !ROLES[x].size && x !== 'Marker' && x !== 'Payoff'), out = []; let left = budget, size = 0;
  while (size < room) { const c = back.filter(x => threatOf(x) <= left + 0.35 && !(ROLES[x].healer && out.some(d => ROLES[d.role].healer)) && !(ROLES[x].horror && out.some(d => ROLES[d.role].horror)));
    if (!c.length) break; const rn = pick(r, c); out.push(buildFoe(L, rn, { family: famName, star: 1, kits: o.kits, r, rank: 3 + size, noStun: true })); left -= threatOf(rn); size++; }
  return out;
}

// ---------- a quest: n fights + a boss
// round 3 options: pacing [m1, m2, …] budget multipliers per regular fight (default 1) · bodies 'free'|N|[N1, N2, …] per fight · families 1|2 (2 = the
// native family + one guest family from GUESTS, at most one guest unit per pack; the boss stays native) · roster 'generated'|'bestiary' · mash true (fights
// drawn from the family's fixed mash table: multiplier < 0.9 → a hall group, else a room group) · memory k (never the same pack signature / mash group as
// either of the last k fights). With none of these the quest is round 2's (and the same rng draws).
export const GUESTS = { Bandits: ['Cult', 'Beasts'], Cult: ['Undead', 'Bandits'], Undead: ['Cult', 'Constructs'], Beasts: ['Bandits', 'Undead'], Constructs: ['Undead', 'Cult'] };
export function buildQuest(L, nFights = 3, opts = {}) {
  const r = rng(opts.seed ?? 1), family = opts.family || pick(r, Object.keys(FAMILIES)), fights = [], recent = [];
  const guest = (opts.families ?? 1) >= 2 ? pick(r, GUESTS[family]) : null, base = opts.budget ?? budgetFor(opts.mercs ?? 4);
  for (let i = 0; i < nFights; i++) {
    const mult = opts.pacing?.[i] ?? 1, bodies = Array.isArray(opts.bodies) ? opts.bodies[i] ?? 'free' : opts.bodies, avoid = opts.memory ? recent.slice(-opts.memory) : undefined;
    const p = opts.mash ? drawMash(L, family, mult < 0.9 ? 'hall' : 'room', r, { ...opts, family, avoid }) : buildPack(L, base * mult, r, { ...opts, family, guest, bodies, mult, avoid });
    fights.push(p); recent.push(p.sig);
  }
  const mech = opts.boss === 'random' ? pick(r, MECHS) : opts.boss;
  const boss = mech && mech !== 'none' ? buildBoss(L, mech, { ...opts, family, r }) : null;
  return { family, guest, fights, boss, all: [...fights.map(p => p.foes), ...(boss ? [boss.foes] : [])] };
}

// ---------- round 3 option: DD-aligned math (research/dd-encounters-and-math.md A.4-A.5). Off by default; lab math=dd applies it.
// The level slope moves from foe damage onto foe HP (hpSlope, dmgPerLv 0); heals are capped vs the target's max HP (P.healCap 0.2 single / 0.1 area) so
// heals can't outgrow HP; HP weights by size class so small foes die in ~1.4-1.6 merc attacks, mid front in ~4, a Brute in ~8 (DD 1.5-2 / 3.5-4.5 / 6-10);
// a boss of 2 packs. Uncalibrated: an experiment calibrates K.hp / K.dmg / bossDmg on it.
export const DD_MATH = { k: { hpSlope: 0.025, dmgPerLv: 0, bossHp: 2.0, hpClass: { Fodder: 0.5, Skirmisher: 0.6, Striker: 0.7, Caster: 0.7, Horror: 0.7, Marker: 0.7, Healer: 0.7, Summoner: 0.8, Payoff: 1.2, Bruiser: 1.7, Guard: 1.9, Brute: 3.5 } }, p: { healCap: 0.2 } };

// ---------- text
export const foeSheet = d => `${d.name} [${d.family}${d.boss ? ' boss: ' + d.boss : ''}] HP ${d.hp} spd ${d.speed}${d.size > 1 ? ' size 2' : ''}${d.actions > 1 ? ' ×2 actions' : ''} threat ${d.threat?.toFixed?.(2) ?? '-'}` +
  `${Object.keys(d.def || {}).length ? ' def ' + Object.entries(d.def).map(([k2, v]) => `${k2} ${Math.round(v * 100)}`).join(' ') : ''}\n` +
  d.abilities.map(a => `      ${a.name} (${a.skill}) from ${a.from?.join('') || '-'} → ${a.target?.side}${a.target?.ranks ? ' ' + a.target.ranks.join('') : ''}${a.target?.area ? ' ' + a.target.area : ''}` +
    `${a.dmg ? ' dmg ' + a.dmg : ''}${a.hits > 1 ? '×' + a.hits : ''}${a.heal ? ' heal ' + a.heal : ''}${a.shield ? ' shield ' + a.shield : ''}${a.stress ? ' stress ' + a.stress : ''}` +
    `${(a.statuses || []).length ? ' [' + a.statuses.map(s => s.k + (s.chance != null ? ' ' + Math.round(s.chance * 100) + '%' : '') + (s.pot != null && s.pot >= 1 ? ' ' + r1(s.pot) : '')).join(', ') + ']' : ''}${a.cd ? ' cd ' + a.cd : ''}`).join('\n') +
  (d.modNames?.length ? '\n      mods: ' + d.modNames.map(m => `${m} (${MODS[m].text})`).join('; ') : '');

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'table' || !cmd) { console.log(' L     M(L)  mercHP   H(L)   F(L)  F/mercHP  bossHP  speed(4)'); for (const t of levelTable().slice(1)) console.log(`${String(t.L).padStart(2)}  ${t.M.toFixed(2).padStart(7)}  ${t.mercHP.toFixed(1).padStart(6)}  ${H(t.L).toFixed(1).padStart(5)}  ${F(t.L).toFixed(2).padStart(5)}  ${(F(t.L) / t.mercHP).toFixed(2).padStart(8)}  ${Math.round(K.bossHp * 4 * H(t.L)).toString().padStart(6)}  ${speedAt(t.L, 4).toFixed(2).padStart(8)}`); }
  if (cmd === 'pack') { const r = rng(7); for (let i = 0; i < (+b || 4); i++) { const p = buildPack(+a || 1, undefined, r, { stars: 'mix' }); console.log(`\n== ${p.family} pack, threat ${p.threat.toFixed(2)}`); p.foes.forEach(d => console.log('  ' + foeSheet(d))); } }
  if (cmd === 'boss') { const q = buildBoss(+b || 1, a || 'countdown', { family: process.argv[5] || 'Bandits' }); q.foes.forEach(d => console.log('  ' + foeSheet(d))); }
}
