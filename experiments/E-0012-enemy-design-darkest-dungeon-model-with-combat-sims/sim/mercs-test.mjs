// Hand-made TEST mercs with a few hand-converted E-0007 baseline abilities (the full conversion comes from another agent, per SCHEMA.md).
// testSquad(lvl): main attributes 11 + 0.9/level, CON 10 + 0.5/level, skill level = merc level (E-0010: skills track the merc's level).
const F = (ranks, more) => ({ side: 'foe', ranks, ...more }), A = more => ({ side: 'ally', ...more }), SELF = { side: 'self' };
export const AB = {
  // Two-handed (STR)
  heavyStrike: { name: 'Heavy Strike', skill: 'Two-handed', star: 1, from: [1, 2], target: F([1]), power: 1.1 },
  cleave: { name: 'Cleave', skill: 'Two-handed', star: 1, from: [1, 2], target: F([1, 2], { area: 'all' }), power: 0.6 },
  stunningBlow: { name: 'Stunning Blow', skill: 'Two-handed', star: 2, from: [1, 2], target: F([1]), power: 0.7, statuses: [{ k: 'Stun' }], cd: 2 },
  armorBreak: { name: 'Armor-Breaking Strike', skill: 'Two-handed', star: 2, from: [1, 2], target: F([1, 2]), power: 0.8, statuses: [{ k: 'Sundered' }] },
  // Weapon and Shield (STR + CON)
  strike: { name: 'Strike', skill: 'Weapon and Shield', star: 1, from: [1, 2], target: F([1, 2]), power: 0.9 },
  tauntShield: { name: 'Taunt and Shield', skill: 'Weapon and Shield', star: 1, from: [1, 2], target: SELF, shield: 0.4, self: [{ k: 'Taunting', n: 2 }] },
  shieldAlly: { name: 'Shield Ally', skill: 'Weapon and Shield', star: 2, from: [1, 2], target: A({ adjacent: true }), shield: 0.8 },
  shieldBash: { name: 'Stunning Shield Bash', skill: 'Weapon and Shield', star: 2, from: [1], target: F([1]), power: 0.5, statuses: [{ k: 'Stun' }], cd: 2 },
  // Shooting (DEX)
  aimedShot: { name: 'Aimed Shot', skill: 'Shooting', star: 1, from: [3, 4], target: F([2, 3, 4]), power: 1.0 },
  backShot: { name: 'Back-Rank Shot', skill: 'Shooting', star: 1, from: [3, 4], target: F([3, 4]), power: 1.3 },
  closeShot: { name: 'Close Shot', skill: 'Shooting', star: 1, from: [2, 3, 4], target: F([1, 2]), power: 0.6 },
  bleedShot: { name: 'Bleeding Shot', skill: 'Shooting', star: 2, from: [3, 4], target: F([2, 3, 4]), power: 0.7, statuses: [{ k: 'Bleed' }] },
  // Holy (CHA)
  smite: { name: 'Smite', skill: 'Holy', star: 1, from: [1, 2, 3, 4], target: F(), power: 0.6 },
  healAlly: { name: 'Heal Ally', skill: 'Holy', star: 1, from: [1, 2, 3, 4], target: A(), heal: 1.0, cd: 1 },
  healAll: { name: 'Heal All Allies', skill: 'Holy', star: 3, from: [3, 4], target: A({ area: 'all' }), heal: 0.35, cd: 2 },
  blessAlly: { name: 'Bless Ally', skill: 'Holy', star: 2, from: [3, 4], target: A(), statuses: [{ k: 'Blessed', n: 1 }] },
  // squad B: Polearm (STR), Dual Wield (DEX + STR), Lightning (INT), Doctor (INT)
  thrust: { name: 'Thrust', skill: 'Polearm', star: 1, from: [2, 3], target: F([1, 2, 3]), power: 1.0 },
  lunge: { name: 'Advancing Lunge', skill: 'Polearm', star: 1, from: [3], target: F([2, 3, 4]), power: 1.3, special: { move: 1 } },
  jab: { name: 'Retreating Jab', skill: 'Polearm', star: 1, from: [2], target: F([1, 2]), power: 0.7, special: { move: -1 } },
  pull: { name: 'Pulling Strike', skill: 'Polearm', star: 2, from: [2, 3], target: F([2, 3, 4]), power: 0.6, special: { pull: 1 } },
  twin: { name: 'Twin Strike', skill: 'Dual Wield', star: 1, from: [1, 2], target: F([1, 2]), power: 0.5, hits: 2 },
  bleedCut: { name: 'Bleeding Cut', skill: 'Dual Wield', star: 2, from: [1, 2], target: F([1, 2]), power: 0.9, statuses: [{ k: 'Bleed' }] },
  strikeBleeding: { name: 'Strike the Bleeding', skill: 'Dual Wield', star: 3, from: [1, 2], target: F([1, 2]), power: 0.8, special: { moreVs: { k: 'Bleed', more: 0.5 } } },
  burstBleed: { name: 'Burst Bleed', skill: 'Dual Wield', star: 4, from: [1, 2], target: F([1, 2]), power: 0.3, special: { burst: 'Bleed' } },
  spark: { name: 'Shocking Spark', skill: 'Lightning', star: 1, from: [3, 4], target: F(), power: 1.0, type: 'Lightning', statuses: [{ k: 'Shocked', str: 'light' }] },
  arc: { name: 'Arcing Bolt', skill: 'Lightning', star: 1, from: [3, 4], target: F(undefined, { area: 'arc' }), power: 0.8, splash: 0.5, type: 'Lightning', statuses: [{ k: 'Shocked', to: 'main' }] },
  chain: { name: 'Chain Lightning', skill: 'Lightning', star: 2, from: [3, 4], target: F(undefined, { area: 'chain' }), power: 1.0, chain: [0.8, 0.6, 0.4], type: 'Lightning' },
  bolt: { name: 'Lightning Bolt', skill: 'Lightning', star: 2, from: [3, 4], target: F(), power: 1.6, type: 'Lightning', statuses: [{ k: 'Shocked' }], cd: 1 },
  docHeal: { name: 'Heal Ally', skill: 'Doctor', star: 1, from: [2, 3, 4], target: A(), heal: 0.9, cd: 1 },
  bandage: { name: 'Bandage Ally', skill: 'Doctor', star: 1, from: [2, 3, 4], target: A(), statuses: [{ k: 'Regen' }], special: { cleanse: ['Bleed'] } },
  cureDots: { name: 'Cure Damage Statuses', skill: 'Doctor', star: 1, from: [2, 3, 4], target: A(), special: { cleanse: ['Poison', 'Bleed', 'Burn'] } },
  bigKit: { name: 'Big Heal Kit', skill: 'Doctor', star: 2, from: [2, 3, 4], target: A(), heal: 1.6, usesQuest: 2 },
  kick: { name: 'Kick', skill: 'Generic', star: 1, from: [1, 2], target: F([1]), power: 0.8 },
  // squad C (specials smoke test): Defender + Single Weapon, Executioner + Berserk, Stealth + Retaliation, Leadership + Warfare + Dark
  rankStrike: { name: 'Rank-Adapting Strike', skill: 'Single Weapon', star: 1, from: [1, 2, 3], target: F([1, 2]), power: 0.8, special: { byRank: { 1: { special: { shieldSelf: 0.4 } }, 2: { power: 1.0 }, 3: { special: { move: 1 } } } } },
  guardAlly: { name: 'Guard Ally', skill: 'Defender', star: 1, from: [1, 2], target: A({ other: true }), statuses: [{ k: 'Guarded', n: 2 }] },
  taunt: { name: 'Taunt', skill: 'Defender', star: 1, from: [1, 2], target: SELF, self: [{ k: 'Taunting', n: 2 }] },
  shieldGuard: { name: 'Shield and Guard Ally', skill: 'Defender', star: 2, from: [1, 2], target: A({ other: true }), shield: 0.4, statuses: [{ k: 'Guarded', n: 2 }], cd: 1 },
  finishing: { name: 'Finishing Blow', skill: 'Executioner', star: 1, from: [1, 2], target: F([1, 2]), power: 0.5, special: { execute: 1.5 } },
  executeOut: { name: 'Execute Outright', skill: 'Executioner', star: 4, from: [1, 2], target: F([1, 2]), power: 0.4, special: { executeBelow: 0.2 } },
  bloodRage: { name: 'Blood Rage', skill: 'Berserk', star: 1, from: [1, 2, 3, 4], target: SELF, hpCost: 0.2, self: [{ k: 'Raging', n: 3 }] },
  feeding: { name: 'Feeding Strike', skill: 'Berserk', star: 2, from: [1, 2], target: F([1, 2]), power: 1.0, special: { onKill: { heal: 0.4 } } },
  hide: { name: 'Hide', skill: 'Stealth', star: 1, from: [1, 2, 3, 4], target: SELF, self: [{ k: 'Hidden' }] },
  ambush: { name: 'Ambush Anywhere', skill: 'Stealth', star: 4, from: [1, 2, 3, 4], target: F([1, 2]), power: 0.7, special: { hidden: { power: 1.4, reachAny: true } } },
  riposteStance: { name: 'Riposte Stance', skill: 'Retaliation', star: 1, from: [1, 2, 3], target: SELF, self: [{ k: 'Riposte', n: 2 }] },
  strikeBack: { name: 'Strike Back at Attacker', skill: 'Retaliation', star: 3, from: [1, 2, 3], target: F(undefined, { pick: 'lastAttacker' }), power: 1.2 },
  actAgain: { name: 'Order Ally to Act Again', skill: 'Leadership', star: 5, from: [1, 2, 3, 4], target: A({ other: true }), special: { extraTurn: true }, usesBattle: 1 },
  swapAllies: { name: 'Swap Allies', skill: 'Warfare', star: 1, from: [1, 2, 3], target: A({ area: 'pair' }), statuses: [{ k: 'Haste' }], special: { swap: true } },
  curseWeak: { name: 'Curse of Weakness', skill: 'Dark', star: 1, from: [2, 3, 4], target: F(), statuses: [{ k: 'Weakened', str: 'strong' }], stressCost: 3 },
  shadowBolt: { name: 'Shadow Bolt', skill: 'Dark', star: 1, from: [2, 3, 4], target: F([1, 2, 3]), power: 0.9, type: 'Chaos', stressCost: 1 },
};
const merc = (name, lvl, main, skills, abilities, extra = {}) => {
  const g = Math.floor(0.9 * (lvl - 1)), attrs = { STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10 + Math.floor(0.5 * (lvl - 1)), LUK: 10 };
  for (const a of main) attrs[a] = 11 + g;
  const sk = {}; for (const [k, at] of Object.entries(skills)) sk[k] = { lvl, attrs: at };
  return { name, lvl, attrs: { ...attrs, ...extra }, skills: sk, abilities };
};
export function testSquad(lvl = 3) { // rank order: tank, front damage, shooter, healer
  return [
    merc('Hilde', lvl, ['STR', 'CON'], { 'Weapon and Shield': ['STR', 'CON'] }, [AB.strike, AB.tauntShield, AB.shieldAlly, AB.shieldBash]),
    merc('Bram', lvl, ['STR'], { 'Two-handed': ['STR'] }, [AB.heavyStrike, AB.cleave, AB.stunningBlow, AB.armorBreak]),
    merc('Wren', lvl, ['DEX'], { Shooting: ['DEX'] }, [AB.aimedShot, AB.backShot, AB.closeShot, AB.bleedShot]),
    merc('Sister Ana', lvl, ['CHA'], { Holy: ['CHA'] }, [AB.smite, AB.healAlly, AB.healAll, AB.blessAlly]),
  ];
}
export function testSquadB(lvl = 3) { // dual wielder, polearm pair partner, lightning, doctor
  return [
    merc('Kessa', lvl, ['DEX', 'STR'], { 'Dual Wield': ['DEX', 'STR'] }, [AB.twin, AB.bleedCut, AB.strikeBleeding, AB.burstBleed]),
    merc('Orrin', lvl, ['STR'], { Polearm: ['STR'] }, [AB.thrust, AB.jab, AB.lunge, AB.pull]),
    merc('Vael', lvl, ['INT'], { Lightning: ['INT'] }, [AB.spark, AB.arc, AB.chain, AB.bolt]),
    merc('Doc Mira', lvl, ['INT'], { Doctor: ['INT'], Generic: ['STR'] }, [AB.docHeal, AB.bandage, AB.cureDots, AB.bigKit]),
  ];
}
export function testSquadC(lvl = 3) { // bodyguard, executioner-berserker, stalker-duelist, dark commander
  return [
    merc('Tor', lvl, ['CON', 'STR'], { Defender: ['CON'], 'Single Weapon': ['STR', 'DEX'] }, [AB.rankStrike, AB.guardAlly, AB.taunt, AB.shieldGuard]),
    merc('Grim', lvl, ['STR'], { Executioner: ['STR'], Berserk: ['STR'] }, [AB.finishing, AB.feeding, AB.executeOut, AB.bloodRage]),
    merc('Sly', lvl, ['DEX'], { Stealth: ['DEX'], Retaliation: ['DEX', 'CON'] }, [AB.ambush, AB.hide, AB.riposteStance, AB.strikeBack]),
    merc('Mags', lvl, ['CHA'], { Leadership: ['CHA'], Warfare: ['STR', 'INT'], Dark: ['CHA', 'CON'] }, [AB.shadowBolt, AB.curseWeak, AB.actAgain, AB.swapAllies]),
  ];
}
export const SQUADS = { A: testSquad, B: testSquadB, C: testSquadC };
