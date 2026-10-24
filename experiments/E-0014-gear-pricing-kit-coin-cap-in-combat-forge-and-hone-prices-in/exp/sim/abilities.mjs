// E-0012 sim: EVERY E-0007 baseline ability (baseline.mjs, read-only import) converted to the sim schema (SCHEMA.md).
// How: the regular columns (star, from ranks, target, power/heal/shield, cost) are parsed from the baseline strings; plain status
// effects ("Burn", "strong Poison", "Taunting 2 rounds", "Weakened, Exposed and Slowed") are parsed too; every other effect has a
// hand-written entry in FX below, marked converted (default) or approximated (q: 'a', with a note).
//   node abilities.mjs check   → every ability: converted / approximated / unsupported, then a smoke fight per ability (must not throw)
//   node abilities.mjs show <skill>   → the converted abilities of one skill
import { SKILLS, all } from '../../../E-0007-ability-brainstorm-per-battle-skill/baseline.mjs';
import { P } from './params.mjs';
import { ST, isNeg } from './statuses.mjs';

export { WEAPON, MAGIC } from './skillsets.mjs';
// damage type by skill (Holy hits Physical; Dark is Chaos; Ancient Blood breathes its bloodline's element, Fire until a merc sets it)
const SKILL_TYPE = { Fire: 'Fire', Frost: 'Frost', Lightning: 'Lightning', Dark: 'Chaos', 'Ancient Blood': 'Fire' };
export const ELEMENTS = { Fire: 'Burn', Frost: 'Chilled', Lightning: 'Shocked', Chaos: 'Weakened' };   // baseline CALLS: the bloodline's status
export const skillAttrs = name => SKILLS.find(k => k.name === name).attr.split(' + ');

// ---------- column parsers
const ranks = s => { const m = s.match(/^(\d)(?:–(\d))?$/); if (!m) throw new Error('ranks ' + s); const a = +m[1], b = +(m[2] || m[1]), r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
function target(s) {
  let m;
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
  if ((m = s.match(/^the foe with the lowest HP in foe (\S+)$/))) return { side: 'foe', ranks: ranks(m[1]), pick: 'lowestHp' };
  if ((m = s.match(/^ally at rank (\S+)$/))) return { side: 'ally', ranks: ranks(m[1]) };
  if ((m = s.match(/^foe (\d) and (\d)$/))) return { side: 'foe', ranks: [+m[1], +m[2]], area: 'all' };
  if ((m = s.match(/^foe (\d), (\d) and (\d)$/))) return { side: 'foe', ranks: [+m[1], +m[2], +m[3]], area: 'all' };
  if ((m = s.match(/^foe (\d(?:–\d)?)$/))) return { side: 'foe', ranks: ranks(m[1]) };
  return null;
}
function amount(s, o) { // the power column → power / heal / shield / hpCost / type
  let m;
  if (!s) return true;
  if ((m = s.match(/^(\d+)%(?: each)?$/))) { o.power = +m[1] / 100; return true; }
  if ((m = s.match(/^(\d+)% (shield|heal)(?: each)?$/))) { o[m[2]] = +m[1] / 100; return true; }
  if ((m = s.match(/^(\d+)% (Chaos|Fire|Frost|Lightning)$/))) { o.power = +m[1] / 100; o.type = m[2]; return true; }
  if ((m = s.match(/^(\d+)%(?: each)?, the bloodline's element$/))) { o.power = +m[1] / 100; o.bloodline = true; return true; }
  if ((m = s.match(/^(\d+)% \/ (\d+)% each$/))) { o.power = +m[1] / 100; o.splash = +m[2] / +m[1]; return true; }                      // arc
  if ((m = s.match(/^(\d+)% \/ (\d+)% \/ (\d+)%$/))) { o.power = +m[1] / 100; o.chain = [1, +m[2] / +m[1], +m[3] / +m[1]]; return true; } // chain
  if ((m = s.match(/^you take (\d+)% of your HP$/))) { o.hpCost = +m[1] / 100; return true; }
  return false;
}
function cost(s, o) {
  for (const part of s.split(', ')) {
    let m;
    if (part === '0 cd') continue;
    if ((m = part.match(/^cd (\d)$/))) o.cd = +m[1];
    else if ((m = part.match(/^(\d) uses? per quest$/))) o.usesQuest = +m[1];
    else if ((m = part.match(/^(\d) uses? per battle$/))) o.usesBattle = +m[1];
    else if ((m = part.match(/^(minimal|low|mid|high) stress$/))) o.stressCost = P.darkStress[m[1]];
    else throw new Error('cost ' + s);
  }
}
// plain status effects: "Burn" · "strong Poison" · "Taunting 2 rounds" · "Riposte, 2 charges" · "Weakened, Exposed and Slowed" · "Regen; removes Bleed" (no)
const STATUS_NAMES = Object.keys(ST).join('|');
const STATUS_RE = new RegExp(`^(light |strong )?(${STATUS_NAMES})(?:,? (\\d) (?:rounds?|charges?|flips?|attacks?))?$`);
function plainStatuses(effect) {
  if (!effect) return [];
  const parts = effect.split(/; | and |, (?!\d)/), out = [];
  for (const p of parts) { const m = p.match(STATUS_RE); if (!m) return null; const s = { k: m[2] }; if (m[1]) s.str = m[1].trim(); if (m[3]) s.n = +m[3]; out.push(s); }
  return out;
}

// ---------- hand-written effects. Key 'Skill|Name'. Fields merge over the parsed ones; q: 'a' = approximated (note says how).
// A function value gets the parsed ability and returns the fields. `fx: true` = the effect column is only flavor text.
const L = P.stressLittle, SELF = { side: 'self' };
const FX = {
  // Two-handed
  'Two-handed|Knockback Strike': { special: { push: 1 } },
  'Two-handed|Three-Foe Cleave': { self: [{ k: 'Staggered', n: 1 }] },
  'Two-handed|Reckless Strike': { self: [{ k: 'Exposed', n: 1 }] },
  'Two-handed|Swing Through on Kill': { special: { onKill: { carry: true } } },
  // Polearm
  'Polearm|Advancing Lunge': { special: { move: 1 } },
  'Polearm|Retreating Jab': { special: { move: -1 } },
  'Polearm|Pulling Strike': { special: { pull: 1 } },
  'Polearm|Pushing Strike': { special: { push: 1 } },
  'Polearm|Advancing Back-Rank Thrust': { special: { move: 1 } },
  'Polearm|Advancing Hook Lunge': { special: { move: 1, pull: 1 } },
  // Weapon and Shield
  'Weapon and Shield|Taunt and Shield': { shield: 0.4, statuses: [{ k: 'Taunting', n: 2 }] },
  'Weapon and Shield|Knockback Shield Bash': { special: { push: 1 } },
  // Dual Wield
  'Dual Wield|Twin Strike': { power: 0.5, hits: 2 },
  'Dual Wield|Heavy Slash and Fall Back': { special: { move: -1 } },
  'Dual Wield|Heavy Slash and Step In': { special: { move: 1 } },
  'Dual Wield|Strike the Bleeding': { special: { moreVs: { k: 'Bleed', more: 0.5 } } },
  'Dual Wield|Spinning Slash and Step': { special: { move: 'either' } },
  'Dual Wield|Burst Bleed': { special: { burst: 'Bleed' } },
  // Single Weapon
  'Single Weapon|Rank-Adapting Strike': { special: { byRank: { 1: { special: { shieldSelf: 0.4 } }, 2: { power: 1.0 }, 3: { special: { move: 1 } } } } },
  'Single Weapon|Advancing Lunge': { special: { move: 1 } },
  'Single Weapon|Strike and Shield': { special: { shieldSelf: 0.5 } },
  'Single Weapon|Strike and Fall Back': { special: { move: -1 } },
  'Single Weapon|Riposte Stance': { shield: 0.3, statuses: [{ k: 'Riposte', n: 2 }] },
  // Unarmed
  'Unarmed|Knockback Kick': { special: { push: 1 } },
  'Unarmed|Far Knockback Throw': { special: { push: 2 } },
  'Unarmed|Strike the Grappled': { special: { moreVs: { k: 'Grappled', more: 0.8 } } },
  'Unarmed|Grapple Slam': { special: { onStatus: { k: 'Grappled', statuses: [{ k: 'Stun' }], end: true } } },
  // Shooting
  'Shooting|Close Shot': { fx: true },
  'Shooting|Ricochet Shot': { target: { side: 'foe', ranks: [3, 4], area: 'bounce' }, splash: 0.6 / 0.9 },
  // Throwing
  'Throwing|Throw and Fall Back': { special: { move: -1 } },
  'Throwing|Throw and Step In': { special: { move: 1 } },
  'Throwing|Deep Throw and Step': { special: { move: 'either' } },
  'Throwing|Leap and Throw': { special: { move: 'any', moveFirst: true }, q: 'a', note: 'moves 1 rank toward the better rank, not to any rank 1–3' },
  // Fire
  'Fire|Cauterize Wounds': { pw: true, type: 'Fire', special: { hurtAlly: 0.2, cleanse: ['Bleed', 'Poison', 'Burn'] } },
  'Fire|Detonate Burn': { special: { burst: 'Burn' } },
  // Frost
  'Frost|Frost Strike and Shield': { special: { shieldSelf: 0.4 } },
  'Frost|Chilling Ice Shield': { statuses: [{ k: 'Frostguard', n: 3 }], q: 'a', note: 'Frostguard lasts 3 rounds (baseline gives no length)' },
  'Frost|Chill Into Shield': { special: { cashIn: { k: 'Chilled', shieldSelf: 0.2 } } },
  // Lightning
  'Lightning|Arcing Bolt': { statuses: [{ k: 'Shocked', to: 'main' }] },
  'Lightning|Spread Shock': { special: { spread: 'Shocked' }, q: 'a', note: 'copies the foe\'s Shocked (as it was before this hit spent it) onto its neighbours, no landing roll' },
  // Holy
  'Holy|Smite': { fx: true },
  'Holy|Shield Strike': { special: { shieldSelf: 0.4 }, q: 'a', note: 'baseline gives no shield size: 40%' },
  'Holy|Bless Ally': { statuses: [{ k: 'Blessed', n: 1 }] },
  'Holy|Cleanse Ally': { special: { cleanse: 'all' } },
  'Holy|Cleanse All Allies': { special: { cleanse: 'one' } },
  'Holy|Bless All Allies': { statuses: [{ k: 'Blessed', n: 1 }] },
  'Holy|Cash In Blessings': { special: { cashIn: { k: 'Blessed', count: 'n', heal: 0.25 } } },
  // Dark
  'Dark|Consume Curses': { special: { morePerDebuff: 0.4, consume: true } },
  // Defender
  'Defender|Guard Ally': { target: { side: 'ally', other: true }, statuses: [{ k: 'Guarded', n: 2 }] },
  'Defender|Shield and Guard Ally': { target: { side: 'ally', other: true }, statuses: [{ k: 'Guarded', n: 2 }] },
  'Defender|Shield Self and Taunt': { statuses: [{ k: 'Taunting', n: 1 }] },
  'Defender|Brace and Taunt': { statuses: [{ k: 'Taunting', n: 2 }, { k: 'Braced' }] },
  'Defender|Hardening Guard': { target: { side: 'ally', other: true }, statuses: [{ k: 'Guarded', n: 2 }], special: { guardShield: 0.2 } },
  // Berserk
  'Berserk|Battle Trance': { statuses: [{ k: 'Raging', n: 1 }, { k: 'Exposed', n: 1 }] },
  'Berserk|Reckless Strike': { self: [{ k: 'Exposed', n: 1 }] },
  'Berserk|Blood Rage and Haste': { statuses: [{ k: 'Raging' }, { k: 'Haste' }] },
  'Berserk|Bloodthirst': { statuses: [{ k: 'Leech', n: 3 }] },
  'Berserk|Catch Breath': { special: { endSelf: ['Raging'] } },
  'Berserk|Bloody Three-Foe Whirl': { hpCost: 0.2 },
  'Berserk|Feeding Strike': { special: { onKill: { heal: 0.4 } } },
  'Berserk|Wounded Fury': { statuses: [{ k: 'Raging', potLost: [0.2, 0.8] }], q: 'a', note: 'Raging 20% more at full HP rising to 80% at 0 HP (baseline gives no curve)' },
  // Executioner
  'Executioner|Finishing Blow': { special: { execute: 1.5 } },
  'Executioner|Reaching Execution': { special: { execute: 1.5 } },
  'Executioner|Emboldening Kill': { special: { onKill: { self: [{ k: 'Emboldened' }] } } },
  'Executioner|Hastening Kill': { special: { onKill: { self: [{ k: 'Haste' }] } } },
  'Executioner|Steep Finishing Blow': { special: { execute: 3.0 } },
  'Executioner|Two-Foe Finishing Blow': { special: { execute: 1.5 } },
  'Executioner|Execute Outright': { special: { executeBelow: 0.2 } },
  // Survivor
  'Survivor|Cleanse Self': { special: { cleanse: 'all' } },
  'Survivor|Steel Yourself': { stressHeal: L },
  'Survivor|Regenerate and Brace': { statuses: [{ k: 'Regen' }, { k: 'Braced' }] },
  'Survivor|Desperate Heal': { pw: true, heal: 0.4, special: { desperate: 2.0 } },
  'Survivor|Shrug Off and Heal': { pw: true, special: { cashIn: { k: 'debuff', heal: 0.3 } } },
  // Precision
  'Precision|Sharpen': { statuses: [{ k: 'Keen' }] },
  'Precision|Clear Sight': { statuses: [{ k: 'Blessed', n: 1 }], special: { cleanse: ['Blinded'] } },
  'Precision|Lucky Flips and Sharpen': { statuses: [{ k: 'Blessed', n: 3 }, { k: 'Keen' }] },
  'Precision|Certain Crit': { statuses: [{ k: 'Keen', pot: 1 }] },
  // Warfare
  'Warfare|Move Ally': { target: { side: 'ally', other: true }, special: { allyMove: 'either', onForward: [{ k: 'Emboldened' }], onBack: [{ k: 'Braced' }] } },
  'Warfare|Swap Allies': { statuses: [{ k: 'Haste' }], special: { swap: true } },
  'Warfare|Order Fall Back': { special: { allyMove: -1 } },
  'Warfare|Order Flank': { target: { side: 'ally', other: true }, statuses: [{ k: 'Emboldened' }, { k: 'Haste' }], special: { allyMove: 'either' } },
  // Leadership
  'Leadership|Embolden All Allies': { statuses: [{ k: 'Emboldened', n: 1 }] },
  'Leadership|Calm Ally': { stressHeal: L },
  'Leadership|Order Ally to Act Again': { special: { extraTurn: true } },
  'Leadership|Embolden and Calm All Allies': { statuses: [{ k: 'Emboldened' }], stressHeal: L, special: { stressOthers: true } },
  // Performance
  'Performance|Calming Song': { stressHeal: L },
  'Performance|Encore': { special: { allyCooldowns: -1 } },
  'Performance|Ally Acts Again': { special: { extraTurn: true } },
  // Animal Companion
  'Animal Companion|Pet Attack, Short Range': { fx: true },
  'Animal Companion|Pet Pulling Attack': { special: { pull: 1 } },
  'Animal Companion|Pet Comforts Ally': { stressHeal: L },
  // Dirty Fighting
  'Dirty Fighting|Yank Forward': { special: { pull: 1 } },
  'Dirty Fighting|Strike the Debuffed': { special: { morePerDebuff: 0.4 } },
  // Retaliation
  'Retaliation|Payback Strike': { special: { payback: 1.5 } },
  'Retaliation|Grow Angry When Hit': { statuses: [{ k: 'Vengeful', n: 1 }] },
  'Retaliation|Taunt and Riposte': { statuses: [{ k: 'Taunting', n: 1 }, { k: 'Riposte', n: 1 }] },
  'Retaliation|Brace and Riposte': { statuses: [{ k: 'Braced' }, { k: 'Riposte', n: 1 }] },
  'Retaliation|Unleash Ripostes': { special: { perSelf: { k: 'Riposte', more: 0.5, end: true } } },
  // Stealth
  'Stealth|Ambush Strike': { special: { hidden: { power: 1.6 } } },
  'Stealth|Ambush Shot': { special: { hidden: { power: 1.5 } } },
  'Stealth|Hide and Fall Back': { statuses: [{ k: 'Hidden' }], special: { move: -1 } },
  'Stealth|Hide and Step': { statuses: [{ k: 'Hidden' }], special: { move: 'either' } },
  'Stealth|Lasting Hide': { statuses: [{ k: 'Hidden', pot: 1 }] },
  'Stealth|Ambush and Stay Hidden': { special: { hidden: { power: 1.4 }, onKill: { stayHidden: true } } },
  'Stealth|Ambush Anywhere': { special: { hidden: { power: 1.4, reachAny: true } } },
  // Doctor
  'Doctor|Bandage Ally': { statuses: [{ k: 'Regen' }], special: { cleanse: ['Bleed'] } },
  'Doctor|Cure Damage Statuses': { special: { cleanse: ['Poison', 'Bleed', 'Burn'] } },
  'Doctor|Cure Debuffs': { special: { cleanse: ['Stun', 'Slowed', 'Blinded', 'Weakened'] } },
  'Doctor|Triage Heal': { special: { triage: 1.0 } },
  'Doctor|Instant Regen': { special: { burst: 'Regen' } },
  // Alchemy
  'Alchemy|Fire Bomb': { type: 'Fire' },
  'Alchemy|Burst Poison': { special: { burst: 'Poison' } },
  // Concentration
  'Concentration|Empower Next Action': { statuses: [{ k: 'Empowered' }] },
  'Concentration|Cut Cooldowns': { special: { cooldowns: -2 } },
  'Concentration|Slow Heavy Empower': { statuses: [{ k: 'Empowered', pot: 1.0 }, { k: 'Slowed', pot: 100, n: 1 }], q: 'a', note: '"act last next round" = Slowed by 100 for 1 round (no extra damage taken, unlike Staggered)' },
  'Concentration|Lengthen Next Statuses': { statuses: [{ k: 'Lingering' }] },
  'Concentration|Repeat Next Action': { statuses: [{ k: 'Echo' }] },
  // Carousing
  'Carousing|Stress-Proof Drink': { statuses: [{ k: 'Steeled', n: 3, then: [{ k: 'Weakened', n: 1 }] }] },
  'Carousing|Emboldening Drink': { statuses: [{ k: 'Emboldened', n: 3, then: [{ k: 'Slowed', n: 1 }] }] },
  'Carousing|Bracing Painkiller': { statuses: [{ k: 'Braced', n: 3, then: [{ k: 'Weakened', n: 1 }] }] },
  'Carousing|Haste Stimulant': { statuses: [{ k: 'Haste', then: [{ k: 'Weakened', n: 2 }] }, { k: 'Emboldened' }] },
  'Carousing|All-Out Bender': { statuses: [{ k: 'Emboldened', n: 3 }, { k: 'Haste', n: 3 }, { k: 'Braced', n: 3, then: [{ k: 'Stun', n: 1 }] }], q: 'a', note: 'Emboldened for 3 attacks (it counts attacks, not rounds); the lost turn is a self-Stun when Braced runs out' },
  // Beast Blood
  'Beast Blood|Pounce': { special: { move: 1 } },
  'Beast Blood|Strike the Marked Prey': { special: { moreVs: { k: 'Mark', more: 0.8 } } },
  'Beast Blood|Pounce on the Marked Prey': { target: { side: 'foe', pick: 'marked' }, special: { move: 1 } },
  // Ancient Blood (the bloodline's status: set by withElement)
  'Ancient Blood|Short Breath': { statuses: [{ k: 'Burn' }] },
  'Ancient Blood|Wide Breath': { statuses: [{ k: 'Burn' }] },
  'Ancient Blood|Long Breath': { statuses: [{ k: 'Burn' }] },
  'Ancient Blood|Shed Skin': { special: { cleanse: 'all' }, self: [{ k: 'Exposed', n: 1 }] },
  'Ancient Blood|Emboldening Roar': { statuses: [{ k: 'Emboldened', n: 2 }], q: 'a', note: '"2 rounds" read as 2 attacks (Emboldened counts attacks)' },
  'Ancient Blood|Blood-Fed Breath': { statuses: [{ k: 'Burn' }], hpCost: 0.15 },
  'Ancient Blood|Any-Element Breath': { pw: true, power: 0.6, type: 'Fire', special: { anyElement: true }, q: 'a', note: 'picks the element the main target defends worst against' },
};

// ---------- build
const key = (skill, name) => skill + '|' + name;
function convert(skill, a) {
  const o = { name: a.name, skill, star: a.star, from: ranks(a.from), target: target(a.target), type: SKILL_TYPE[skill] || 'Physical' };
  const fx = FX[key(skill, a.name)] || null, { q, note, fx: flavor, pw, ...rest } = fx || {};
  const amountOk = amount(a.power, o); cost(a.cost, o);
  const plain = plainStatuses(a.effect); if (plain && plain.length) o.statuses = o.target?.side === 'foe' ? plain.map(x => (isNeg(x.k) ? x : { ...x, to: 'self' })) : plain; // a buff on an attack is yours (Taunting Strike)
  Object.assign(o, rest); if (rest.special) o.special = { ...rest.special };
  if (o.bloodline) o.statuses ||= [{ k: 'Burn' }];
  const issues = [];
  if (!o.target) issues.push('target "' + a.target + '"');
  if (!amountOk && !pw) issues.push('power "' + a.power + '"');          // pw: the FX entry models the power column itself
  if (a.effect && plain === null && !fx) issues.push('effect "' + a.effect + '"');
  return { ab: o, q: issues.length ? 'unsupported' : q === 'a' ? 'approximated' : 'converted', note: [note, ...issues].filter(Boolean).join('; ') };
}
// Ancient Blood: set the bloodline element on a breath ability (type + its status)
export function withElement(ab, el = 'Fire') {
  if (ab.skill !== 'Ancient Blood' || ab.special?.anyElement || !ab.power) return ab;
  return { ...ab, type: el, statuses: (ab.statuses || []).map(s => (Object.values(ELEMENTS).includes(s.k) ? { ...s, k: ELEMENTS[el] } : s)) };
}

export const REPORT = [];   // { skill, name, q, note }
export const ABILITIES = {}; // ABILITIES[skill][name] = ability: the round-3 card set (readability rules applied, setCards)
export const ABILITIES_RAW = {}; // the E-0007 numbers as converted (round 3: levelTable's foe basis M′ reads these, R1's calibrated basis)
for (const k of all()) {
  ABILITIES_RAW[k.name] = {};
  for (const a of k.abilities) { const c = convert(k.name, a); ABILITIES_RAW[k.name][a.name] = c.ab; REPORT.push({ skill: k.name, name: a.name, star: a.star, q: c.q, note: c.note, raw: a }); }
}
// ---------- round 3: the readability card rules (x8/r2, decided 2026-10-23), one rule per class of card, applied by formula, never by name.
// Ported from exp/x8-overrides.mjs (reachSoft, front, taunt, exposed; the 'dot' rule is P.dotShare 0.25 in params.mjs). Human foes draw on these
// cards too (their kits come from merc skills), exactly as in round 2, where the rules mutated ABILITIES for both sides.
const noCost = ab => !ab.cd && ab.usesBattle == null && ab.usesQuest == null, isAtk0 = ab => !!ab.power && ab.target?.side === 'foe', r2 = x => Math.round(x * 100) / 100;
const shareOf = ab => { const t = ab.target; return t.area === 'arc' ? 1 + 2 * (ab.splash ?? 0.5) : t.area === 'chain' ? (ab.chain || [1, 0.5]).reduce((a, b) => a + b, 0) : t.area === 'pair' ? 2 : t.area === 'all' ? (t.ranks?.length || 4) : t.area === 'bounce' ? 1 + (ab.splash ?? 0.6) : 1; };
export const CARD_RULES = {
  // reach budget: a 0-cd any-rank single hit from the back ≤ 100%; a 0-cd area card ≤ 140% in total
  reachSoft: ab => { if (!isAtk0(ab) || !noCost(ab)) return; const t = ab.target, anyRank = !t.pick && (!t.ranks || t.ranks.length === 4), back = !ab.from.includes(1);
    let p = ab.power; if (anyRank && back && (!t.area || t.area === 'one')) p = Math.min(p, 1.0); const sh = shareOf(ab); if (sh > 1) p = Math.min(p, 1.4 / sh); if (p < ab.power) ab.power = r2(p); },
  // the front premium: a 0-cd card used from rank 1 that reaches only foe ranks 1-2 deals 20% more
  front: ab => { if (isAtk0(ab) && noCost(ab) && ab.from.includes(1) && ab.target.ranks && !ab.target.ranks.some(r => r > 2)) ab.power = r2(ab.power * 1.2); },
  // Taunting always comes with Braced 30% for as long
  taunt: ab => { const s = ab.statuses?.find(x => x.k === 'Taunting'); if (!s || ab.statuses.some(x => x.k === 'Braced')) return; ab.statuses = [...ab.statuses, { k: 'Braced', n: s.n ?? P.st.Taunting.n, pot: 0.3, ...(s.to ? { to: s.to } : {}) }]; },
  // one 'takes more' status: Mark becomes a tag (no effect alone) + Exposed at Mark's old size
  exposed: ab => { const m = ab.statuses?.find(s => s.k === 'Mark'); if (!m) return; const pot = (m.pot ?? P.st.Mark.pot) * (m.str ? P.strength[m.str] : 1);
    ab.statuses = [...ab.statuses.map(s => (s.k === 'Mark' ? { ...s, pot: 0, str: undefined } : s)), { k: 'Exposed', n: m.n ?? P.st.Mark.n, pot: r2(pot), ...(m.to ? { to: m.to } : {}) }]; },
};
export const CARD_ORDER = ['reachSoft', 'front', 'taunt', 'exposed'];
export let CARDS = null;
// setCards('readable' (round-3 default) | 'raw' (E-0007 numbers) | [rule names]): rebuilds ABILITIES in place from fresh conversions. Call before building mercs/foes.
export function setCards(mode = 'readable') {
  const rules = mode === 'raw' ? [] : mode === 'readable' ? CARD_ORDER : [].concat(mode);
  for (const k of all()) { ABILITIES[k.name] = {}; for (const a of k.abilities) { const ab = convert(k.name, a).ab; for (const r of rules) CARD_RULES[r](ab); ABILITIES[k.name][a.name] = ab; } }
  CARDS = mode; return rules;
}
setCards('readable');
// D-0050 generic fallback attacks (STR alone, skill level 0): for a merc with no 0-cd attack
export const GENERIC = {
  Smash: { name: 'Smash', skill: 'Generic', star: 1, from: [1, 2], target: { side: 'foe', ranks: [1, 2] }, power: 1.0, type: 'Physical' },
  Kick: { name: 'Kick', skill: 'Generic', star: 1, from: [1, 2, 3], target: { side: 'foe', ranks: [1] }, power: 0.9, type: 'Physical' },
};
export const ability = (skill, name, raw = false) => (skill === 'Generic' ? GENERIC[name] : (raw ? ABILITIES_RAW : ABILITIES)[skill]?.[name]);
// a merc's copy of an ability with its pre-rolled mod count: each mod = P.modMore more power/heal/shield (crude stand-in)
export function withMods(ab, mods = 0, params = P) {
  if (!mods) return ab; const m = (1 + params.modMore) ** mods, o = { ...ab, mods };
  for (const f of ['power', 'heal', 'shield']) if (o[f]) o[f] = +(o[f] * m).toFixed(3);
  return o;
}
export const isDamaging = ab => !!ab.power && ab.target?.side === 'foe';

// ---------- CLI
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, arg] = process.argv.slice(2);
  if (cmd === 'show') { for (const [n, a] of Object.entries(ABILITIES[arg] || {})) console.log(n.padEnd(30), JSON.stringify(a)); }
  else {
    const E = await import('./engine.mjs'), cnt = { converted: 0, approximated: 0, unsupported: 0 };
    for (const r of REPORT) { cnt[r.q]++; if (r.q !== 'converted' || cmd === 'all') console.log(`${r.q.padEnd(12)} ${r.skill} | ${r.name}${r.note ? '  — ' + r.note : ''}`); }
    console.log(`\n${REPORT.length} baseline abilities: ${cnt.converted} converted, ${cnt.approximated} approximated, ${cnt.unsupported} unsupported (+ ${Object.keys(GENERIC).length} generic)`);
    // smoke: every ability fires in a fight (a test merc that holds it, forced to use it whenever legal), never throws
    const { FOES } = await import('./foes-placeholder.mjs'); let fired = 0, fails = [];
    const list = [...REPORT.map(r => [r.skill, r.name]), ['Generic', 'Smash'], ['Generic', 'Kick']];
    for (const [sk, nm] of list) {
      const ab = withElement(ability(sk, nm), 'Frost'), attrs = { STR: 13, DEX: 13, INT: 13, CHA: 13, CON: 13, LUK: 10 };
      const skills = sk === 'Generic' ? {} : { [sk]: { lvl: 5, attrs: skillAttrs(sk) } };
      const filler = { ...GENERIC.Smash, from: [1, 2, 3, 4], target: { side: 'foe' } };
      const me = { name: 'Tester', lvl: 5, attrs, skills, abilities: [ab, filler], equip: [ab.name, 'Smash'] };
      const buddy = r => ({ name: 'Buddy' + r, lvl: 5, attrs, skills: {}, abilities: [filler], equip: ['Smash'] });
      let used = 0;
      try {
        for (const pos of [0, 1, 2, 3]) for (const seed of [1, 2]) {
          const mercs = [buddy(1), buddy(2), buddy(3)]; mercs.splice(pos, 0, me);
          const f = E.newFight({ mercs, foes: [FOES.shieldbearer, FOES.cutthroat, FOES.hexer, FOES.arbalest], seed: seed * 31 + pos, log: false });
          // primed so conditional effects have something to work with: the tester is hurt and carries statuses; the front foe carries debuffs
          const t = f.units[f.lines.m[pos]]; t.hp = Math.ceil(t.maxHp * 0.5); for (const k of ['Riposte', 'Blessed', 'Regen', 'Weakened', 'Bleed']) t.st.push({ k, n: 2, pot: k === 'Regen' || k === 'Bleed' ? 2 : 0.2 });
          const ff = f.units[f.lines.f[0]]; for (const k of ['Bleed', 'Burn', 'Poison', 'Chilled', 'Grappled', 'Mark', 'Shocked']) ff.st.push({ k, n: 2, pot: ['Bleed', 'Burn', 'Poison'].includes(k) ? 2 : 0.3, src: t.id, less: 0.1 });
          E.runFight(f, (g, u) => { const acts = E.legalActions(g, u), mine = acts.filter(a => a.kind === 'ab' && a.ab.name === ab.name); if (u.name === 'Tester' && mine.length) { used++; return mine[0]; } return acts.find(a => a.kind === 'ab') || acts.find(a => a.kind === 'move') || acts.at(-1); });
        }
      } catch (e) { fails.push(`${sk} | ${nm}: ${e.stack.split('\n').slice(0, 2).join(' ')}`); continue; }
      if (used) fired++; else fails.push(`${sk} | ${nm}: never usable in 8 smoke fights`);
    }
    console.log(`smoke: ${fired}/${list.length} abilities fired without throwing`); fails.forEach(x => console.log('  FAIL ' + x));
    if (E.warnings.size) console.log('engine warnings:', [...E.warnings].join('; '));
  }
}
