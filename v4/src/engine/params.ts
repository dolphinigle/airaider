// Every tunable number of the v4 engine, one object (ARCHITECTURE.md rule 4). Each cites its decision, or `working` (Claude's call, NOTES.md).
// Started from E-0012 sim/params.mjs + enemies.mjs K, updated to docs/design/. Rules the design removed are gone:
// flip landing (D-0178), Resolve/Breakdown (D-0150), the Death's Door save roll (D-0165 → D-0173), merged stacking (D-0195), rest heal (D-0173).

import type { DamageType, Role, StackKind, StateKind, TokenKind } from './types';

export const P = {
  // --- coins and damage (D-0069, D-0081, D-0092)
  hit: 1.0,                   // one heads = 1 point (D-0255): a merc number flips round(power × coins) coins and deals hit × heads (D-0069)
  headsBase: 0.5,             // heads chance of a coin at LUK 10 (D-0081)
  lukPerPoint: 0.005,         // +0.5 points heads chance per LUK point above 10, − below (D-0081)
  headsClamp: [0.05, 0.95] as [number, number], // working: heads chance never leaves this range (Blessed, Cursed, Murky, Ominous, LUK)
  strIncPerPoint: 0.01,       // 1% increased damage per STR point above 10 (D-0081, designer)
  kitCoinBase: 13,            // kit coin cap = floor(kitCoinBase + kitCoinPerLevel × kit level) on battle flips; checks uncapped (D-0155, equipment.md)
  kitCoinPerLevel: 1.5,
  // --- crits (D-0092, D-0203 → D-0205)
  mercCrit: 0.05,             // a merc crit turns every coin of that hit, and of every other flip of that action, heads (D-0092, D-0255); 5% per hit, + Keen, + gear
  foeCrit: 0.05,              // a foe crit: ×foeCritMult, 5% per attack, never on a shown hit
  foeCritMult: 1.5,
  // --- rounding (D-0169)
  minHit: 1,                  // every damage number rounds up, so a hit above 0 deals at least 1
  // --- HP (D-0213: max HP = (base + perLevel × (level − 1)) × (1 + conPct × (CON − 10)); sizes working for the balance pass)
  mercHpBase: 30,             // D-0213: max HP at Lv 1, CON 10
  mercHpPerLevel: 3,          // D-0213: + per level above 1
  mercHpConPct: 0.1,          // D-0213: ± 10% per CON point from 10
  mercExpectedConPerLevel: 0.45, // D-0217 (working): expected CON of a generated merc = 10 + this × (level − 1), the measured average
  // --- turn order (D-0041, D-0163, D-0203 → D-0205)
  secondActionGap: 3,         // a two-action foe acts again at speed − this
  dualStrong: 0.8,            // D-0277: a two-attribute skill flips 80% of the stronger attribute + 20% of the weaker, rounded half up
  mercSpeedCoins: 0,          // working (mercs.md DEX row: speed coins = DEX placeholder, scale left to the balance pass): + coins on every merc's speed flip
  roundCap: 30,               // working: a fight stops here as a loss (E-0012 had 20; v4 boss fights run longer, findings)
  // --- landing (D-0178, D-0204 F1, D-0207)
  mercCardChance: 1.0,        // a merc card's bad token / bad state / forced move base chance, minus the target's resistance (D-0204 F1)
  foeCardChance: 0.6,         // a foe card's base chance (D-0204 F1; E-0012 K.chance)
  // --- resistances, all shares (statuses.md, D-0179 → D-0181, D-0207)
  resistStart: { debuff: 0.1, stun: 0.1, move: 0.1, dot: 0 }, // every unit at start; mercs Defense 0, foes by family (D-0177 → D-0186)
  bossStunResist: 0.5,        // bosses start at 50% Stun (statuses.md)
  stunStreakBonus: 0.5,       // working (statuses.md): +50% Stun resistance after each stun until the unit acts
  defenseCap: 0.9,            // Defense per type caps at 90%; a weakness is negative (D-0179 → D-0181)
  debuffResistCap: 0.75,      // Debuff and Stun resistance cap, before the post-stun bonus (E-0017 migration, D-0179)
  stunResistCap: 0.75,
  immovableMove: 1.0,         // Immovable and Grappled: 100% Move resistance (D-0207)
  // --- tokens (D-0182 to D-0187)
  tokenCap: 3,                // copies per tier (D-0184 → D-0187)
  stunCap: 1,                 // Stun caps at 1 copy
  tokenExpiryTurns: 3,        // a token not added to for 3 of its holder's turns expires; a new copy restarts the count
  plusTierMult: 1.5,          // working: a plus tier is 1.5× the base (statuses.md)
  // token potency, [base, plus] (statuses.md token list; values open, E-0017)
  token: {
    strength: [0.5, 0.75],    // +% damage dealt
    weak: [0.5, 0.75],        // −% damage dealt
    blessed: [0.2, 0.3],      // + points heads chance on one flipping action (D-0204 F44); D-0229: a bit under the 50% baseline, since it works on every flip (heals, shields, attacks)
    cursed: [0.2, 0.3],       // − points heads chance on its own flips; on a foe, + points on coins flipped against it (D-0230); D-0229
    keen: [0.5, 1.0],         // + crit chance (D-0226: a crit about doubles the hit, so +50% crit ≈ Strength's +50%); Keen+ = the attack crits
    block: [0.5, 0.75],       // −% direct damage taken
    vulnerable: [0.5, 0.75],  // +% direct damage taken
    dodge: [0.5, 0.75],       // chance to dodge the attack
    typeVuln: [0.5, 0.75],    // −Defense for that type (Fire Vulnerability etc.), can go below 0; plus 1.5× like every tier (D-0228)
    festering: [0.5, 0.75],   // −DoT resistance, can go below 0; plus 1.5× (D-0228)
    grievous: [0.5, 0.75],    // −% healing received (D-0207)
    empowered: [0.5, 0.75],   // +% power on the next action of any kind (D-0204 F10)
  } as Record<string, [number, number]>,
  // default copies / turns when a card names no number (D-0204 F2, E-0012 P.st)
  defaultCopies: {
    vulnerable: 2, weak: 2, slow: 2, cursed: 2, block: 2, haste: 2, grappled: 2,
    strength: 1, blessed: 1, keen: 1, dodge: 1, ward: 1, stun: 1, empowered: 1, lingering: 1, echo: 1,
    physicalVuln: 2, fireVuln: 2, frostVuln: 2, lightningVuln: 2, chaosVuln: 2, festering: 2, grievous: 2, deathward: 1,
  } as Record<TokenKind, number>,
  defaultTurns: {
    marked: 2, taunt: 2, guarded: 2, riposte: 1, stealth: 3, leech: 3, steeled: 3, frostguard: 3, vengeful: 1, dread: 2,
  } as Record<StateKind, number>,
  // --- states (statuses.md, D-0204)
  riposte1: 0.6,              // Riposte for 1 turn strikes back at 60% (D-0204 F12); merc: flips round(60% × its coins) (D-0255)
  riposte2: 0.4,              // Riposte for 2+ turns at 40% (D-0204 F12)
  foeRiposte: 0.5,            // foe Riposte = 50% of its hit unit (E-0012 K.riposte; E-0017 migration)
  leechShare: 0.15,           // Leech: attacks heal 15% of damage dealt (D-0204 F17)
  // --- stacks (D-0188 → D-0196, D-0204, E-0017 migration rule 2)
  dotShare: 0.25,             // Bleed/Poison/Burn/Chilled: merc potency = heads of its own flip of round(25% × coins) coins, at least 1 (D-0255); also merc Frostguard
  dotCount: 3,                // count 3
  shockedShare: 0.25,         // Shocked: merc coin share as dotShare (D-0255), no count
  regenShare: 0.15,           // Regen: merc coin share as dotShare (D-0255), count 3 (strong 0.25)
  strongStack: 1.6,           // "strong X" stack ×1.6 share, so ×1.6 coins (D-0204 F5, D-0255)
  lightStack: 0.6,            // "light X" ×0.6
  foeDotShare: 0.35,          // foe stacks: 35% of the foe's actual hit (foes don't flip; D-0204 F38, E-0012 K.dot)
  foeRegen: 0.1,              // foe Regen per tick = 10% of a standard foe HP (E-0012 K.regen)
  // --- caps (D-0115 → D-0178, D-0121 → D-0173)
  capHidden: 0.4,             // a foe hit on a merc is capped at 40% of the merc's max HP (hidden move)
  capShown: 0.5,              // 50% for a shown (telegraphed) move
  healCap: 0.25,              // a merc heal or shield gives at most 25% of the target's max HP (D-0115 working 15% → 25%: tuned when a between-fight heal existed; no slog at 25%, E-0021)
  areaHealCapMult: 0.5,       // area heals and shields: half the cap
  allyHealMult: 0.8,          // merc ally heals ×0.8, no cooldown (D-0121 → D-0173); Dark Heal keeps its stress price (D-0072)
  supportRider: 0.7,          // unused since D-0221 (support cards carry no attack); was: a support card also makes the merc's own best 0-cd weapon/magic attack at 0.7 power (D-0121 → D-0173)
  modDamageCap: 0.6,          // damage multipliers from foe mods and auras on one foe share a +60% cap (D-0116 → D-0206)
  // --- Death's Door (D-0165 → D-0173, D-0196, D-0203 → D-0205): no save roll
  ddDamageLess: 0.25,         // working: a merc on Death's Door deals 25% less
  injuryCap: 3,               // 1 injury on entry, 1 per hit (or ailment tick round) on it; with 3, the next is death
  // --- stress (D-0150, D-0163 working sizes)
  stressMax: 100,
  stressFoeSingle: 8,         // a foe stress attack on one merc
  stressFoeAll: 4,            // ... on all mercs
  stressAllyDowned: 8,        // each other merc when one enters Death's Door (balance pass: 15 → 8, the top working stress source)
  stressDowned: 6,            // entering Death's Door (balance pass: 10 → 6)
  stressCritTaken: 3,         // a crit taken (balance pass: 5 → 3)
  stressCheckFail: 5,         // a failed check (unless its fail outcome is stress)
  stressLongQuestEnd: 10,       // a won Marathon (the old Long, D-0249)
  stressRetreat: 20,          // retreat: +20 to every goer (quests.md, D-0160)
  stressOverflowHp: 0.01,     // at 100, each stress point of a stress hit takes 1% of max HP (D-0150)
  outOfControlFreeze: 0.25,   // at 100, an out-of-control merc freezes on 25% of its turns (D-0150 working)
  darkStress: { minimal: 1, low: 3, mid: 6, high: 10 }, // Dark's stress price words (D-0072)
  dreadStress: 4,             // D-0281: Dread, each of the holder's turns: a merc +4 stress; a foe (no stress) loses 4% of its max HP (at most of a standard foe's HP, D-0282), as stress past 100 does (D-0150)
  stressLittle: 5,            // "loses a little stress" (D-0062: in-fight relief rare and weak)
  // --- between fights and quests
  restHeal: 0,                // no HP back between fights (D-0173)
  // --- corpses (D-0171 → D-0174)
  corpseHpShare: 0.25,        // a fallen foe's corpse holds its rank with 25% of its max HP; a DoT kill leaves none
  // --- foes (D-0115 → D-0178, D-0116 → D-0206, D-0121 → D-0173; E-0012 K)
  foeHitShare: 0.22,          // D-0217: foe standard hit = 0.22 × the merc HP of the foe's level at that level's expected CON
  foeHpK: 2.6,                // foe standard HP = 2.6 × the merc's expected best hit
  foeHpSlope: 0.015,          // + 1.5% a level on top
  foeHealUnit: 0.25,          // foe heal/shield per 100% = 0.25 × standard foe HP (E-0012 K.heal)
  foeAreaTotal: 1.4,          // a foe area attack deals at most 1.4 standard hits in total over its reach (E-0012 round 2)
  speedPerLv: 0.29,           // foe speeds rise this per level (E-0012 K.speedPerLv, like merc DEX growth)
  bossHpPacks: 1.0,           // boss HP = 1 full 1★ pack (D-0117 working 1.5 → 1: a fresh squad won 78 / 63 / 43% at Lv 3 / 5 / 8, E-0021)
  bossDmg: 0.8,               // × on every boss action (E-0012 K.bossDmg, Q1 calibration)
  // the boss rule's numbers (D-0117 'crew', E-0012 K; working, moved here from foes.ts FOE_K for the balance pass)
  bossEscort: 0.5,            // boss fight escort budget (× squad budget / 4-merc budget), one for every boss (E-0012 K.escort 1.5; balance pass 1.5 → 0.75; E-0021 → 0.5)
  bossUlt: 1.65,              // the Big Shot: × the foe hit on every merc (E-0012 crew: K.ult 1.5 × 1.1)
  crewLoad: 4,                // load for a Big Shot; each living crew adds crewPerRound a round
  crewPerRound: 1,
  crewRecall: 3,              // a fresh crew joins every N rounds below crewMax
  crewMax: 2,
  roleHp: { Fodder: 0.5, Skirmisher: 0.6, Striker: 0.7, Caster: 0.7, Horror: 0.7, Marker: 0.7, Healer: 0.7, Summoner: 0.8, Payoff: 1.2, Bruiser: 1.7, Guard: 1.9, Brute: 3.5 } as Record<Role, number>,
  roleSpeed: { Skirmisher: 6, Marker: 5, Fodder: 5, Striker: 4, Caster: 4, Horror: 4, Healer: 4, Bruiser: 4, Payoff: 4, Summoner: 4, Guard: 3, Brute: 2 } as Record<Role, number>,
  stars: {
    1: { hp: 1, dmg: 1, mods: 0, threat: 1 },
    2: { hp: 1.1, dmg: 1.15, mods: 0, threat: 1.27 },
    3: { hp: 1.15, dmg: 1.15, mods: 1, threat: 1.55 },
    4: { hp: 1.25, dmg: 1.15, mods: 2, threat: 2.0 },
    5: { hp: 1.3, dmg: 1.15, mods: 3, threat: 2.4 },
  } as Record<1 | 2 | 3 | 4 | 5, { hp: number; dmg: number; mods: number; threat: number }>,
  modPlusShare: 1 / 3,        // about 1 dealt mod in 3 comes at its + tier (D-0206 working)
  familyStep: 0.25,           // a family weakness / resist is one 25% Defense step (D-0066 → D-0187)
  packBudget: 3.5,            // working: threat budget for 4 mercs; k mercs: × (k/4)^1.5 (E-0012 K.budget 4; balance pass 4 → 3.5: Medium attrition; below 3.5 Brutes vanish)
  hallBudget: 0.85,           // hallway fights: 3 bodies at 0.85 budget (D-0119 → D-0174)
  // --- foe AI (E-0012 policy)
  foeHealAt: 0.6,             // 'allyHurt' condition: an ally under this HP share
  // --- fight engine (src/engine/fight/)
  badFlipShare: 0.2,          // Steady / Masterwork re-flip a bad flip once: under 20% heads (E-0007 Mod catalog, equipment.md)
  // foe mods, [base, plus] (D-0116 → D-0206)
  mods: {
    Brutal: [0.25, 0.5], Enraged: [0.3, 0.6], Deadly: [0.15, 0.3], Murky: [0.1, 0.2], Hulking: [0.25, 0.5],
    Armored: [0.25, 0.5], Spellproof: [0.25, 0.5], Stubborn: [0.25, 0.5], Riposting: [0.25, 0.5], Shielded: [0.25, 0.5],
    Hasted: [2, 4], Commander: [0.15, 0.3], Ominous: [0.05, 0.1], Dreadful: [6, 12],
  } as Record<string, [number, number]>,
  enragedBelow: 0.5,          // Enraged: below half HP (D-0206)
  auraRanks: [1, 2, 3] as number[], // an aura needs its carrier in ranks 1-3 (D-0206)
  // injuries (quests.md, D-0131 → D-0173): the 12 traits, applied as effects
  injuries: ['Broken Arm', 'Cracked Ribs', 'Twisted Ankle', 'Concussion', 'Deep Gash', 'Torn Muscle', 'Sprained Wrist',
    'Ringing Ears', 'Black Eye', 'Fever', 'Bad Back', 'Shaken'] as string[],
  injury: {
    brokenArm: 0.25,          // 25% reduced weapon damage
    crackedRibs: 0.2,         // 20% reduced max HP
    twistedAnkle: 2,          // −2 speed coins
    statLoss: { 'Torn Muscle': ['STR', 3], 'Sprained Wrist': ['DEX', 3], 'Ringing Ears': ['INT', 3], 'Black Eye': ['LUK', 2] } as Record<string, [string, number]>,
    fever: 0.3,               // 30% increased stress taken
    badBack: 0.25,            // 25% reduced healing received
    shaken: 10,               // +10 stress at each fight start
    deepGashShare: 0.05,      // working: Deep Gash's fight-start Bleed potency = 5% of max HP, count dotCount
  },
  // --- step 4: AI text (design/ai.md). The engine itself never calls a model; these are the orchestrator's defaults (src/ai).
  ai: {
    model: 'gpt-6-luna',      // D-0124: every text call, reasoning effort low
    effort: 'low',            // D-0124: GPT-6 has no 'minimal'
    price: [0.1, 0.5],        // D-0124: USD per million input / output tokens (the call log's cost)
    recruitSkills: 'ai' as 'ai' | 'engine', // v4-scope owed item 1: the AI picks a recruit's skills from the deals (D-0114) or the engine does
    parallel: 4,              // working: calls in flight at once
  },
  // --- campaign: the board, quests, rewards, the week (design/quests.md, design/base.md; numbers from E-0013 C2 unless noted)
  camp: {
    startGold: 100,           // base.md Start (D-0133)
    starters: 3,              // 3 Lv 1 mercs rolled like recruits (D-0163, D-0167)
    starterStars: [[1, 30], [1.5, 22], [2, 18]] as [number, number][], // 1★–2★ (E-0016 dice.mjs odds)
    starterTop: 4,            // one guaranteed 4★ (D-0167)
    starterFront: 2,          // at least two able to act from rank 1 or 2 (D-0163)
    board: 3,                 // 3 quests a week + the reserve slot (D-0122)
    expiry: [1, 3] as [number, number], // weeks (D-0131 → D-0173)
    squadSmall: 3, squadBig: 4, squadBigTier: 2, // 3 from week 1, 4 on every quest from Prestige II (D-0236)
    mediumTier: 4, marathonTier: 7, // Medium quests from Prestige IV, Marathons from VII (D-0260)
    autoTierTo: 10,           // the deed tiers II–X come by themselves once the deed is met; past X gold buys them (D-0256)
    starOdds: [[70, 30, 0, 0, 0], [70, 30, 0, 0, 0], [50, 35, 15, 0, 0], [50, 35, 15, 0, 0], [35, 35, 22, 8, 0], [35, 35, 22, 8, 0],
      [25, 32, 25, 13, 5], [25, 32, 25, 13, 5], [20, 30, 27, 15, 8]] as number[][], // by tier I..IX+ (E-0013 c2-spec, D-0126)
    // D-0249 (working): fights per line by quest level, [fights before the boss, boss 0/1]: Short 2–3, Medium 3–5, Marathon 5–8 (boss included);
    // boards of squads of 4 deal one Short, one Medium, one Marathon (D-0245)
    lines: [
      { upTo: 3, Short: [2, 0], Medium: [3, 0], Marathon: [4, 1] },
      { upTo: 6, Short: [3, 0], Medium: [3, 1], Marathon: [5, 1] },
      { upTo: 9, Short: [2, 1], Medium: [4, 1], Marathon: [6, 1] },
      { upTo: 99, Short: [2, 1], Medium: [4, 1], Marathon: [7, 1] },
    ] as ({ upTo: number } & Record<'Short' | 'Medium' | 'Marathon', [number, number]>)[],
    hidden: { Short: 0, Medium: 1, Marathon: 2 } as Record<string, number>, // ??? nodes per line (D-0245)
    pUnit: 100, pSlope: 0.25, // P(L) = 100 × (1 + 0.25(L−1)) (D-0133)
    starF: [0.6, 0.8, 1, 1.25, 1.5], // value budget star factor (quests.md Rewards)
    fightF: 0.25, bossFights: 2, // V's length part: 0.25 a fight, a boss counts 2 (D-0245)
    riskF: { Short: 1, Medium: 1.25, Marathon: 1.5 } as Record<string, number>, // Medium and Marathon are riskier, so pay more (D-0245)
    drop: { Short: 0.2, Medium: 0.35, Marathon: 0.3 } as Record<string, number>, // a non-boss ticket's chance, + dropStar per star above 1 (E-0013 C2)
    dropStar: 0.05,
    recruitShare: 0.45,       // a dropped ticket is a recruit ticket, else a material ticket (E-0013 C2)
    ticketStar: { Short: 0, Medium: 0.5, Marathon: 1 } as Record<string, number>, // ticket floor = quest star − 1 + this, 1★–5★ (E-0013 C2)
    ticketCap: 0.75,          // tickets ≤ 75% of V: downgrade, then drop the extra ticket (E-0013 C2)
    recruitValue: 2.5, recruitStep: 1.686, // D-0276 working: R(s) = 2.5 × 1.686^(2(s−1)), steeper than materials' (1★ 2.5, 5★ ≈ 163; a 1★ ticket ≈ 15% of a week's income)
    starStep: 1.3, materialValue: 0.15, // M(s, L) = 0.15 P(L) × 1.3^(2(s−1)) (D-0133)
    recruitLevelStep: 0.1,    // D-0263: a recruit ticket's value × (1 + 0.1 (L − 1)); the star stays the main driver (Lv 10 ≈ one star)
    freeTicketStar: 1,        // after the first quest: a free generic 1★ recruit ticket (D-0176)
    deedEvery: 2,             // a deed quest at least every 2 weeks while the deed is unmet (D-0134)
    deedStarFrom: 7,          // deeds VII–X want a starred boss quest (base.md); working: ≥ 2★
    questStarBudget: 1.1,     // a quest star scales its packs' threat budget ×1.1 (quests.md); working: 1★ = the base budget
    checkBase: 6,             // heads needed T = 6 + ceil(L / 2) + (★ − 1) (D-0163 → D-0262)
    checkTrained: 8,          // having the check's skill: +8 coins on top of its level (D-0262)
    checkHurt: 0.2,           // a fail: the picked merc loses 20% of max HP (D-0203 → D-0205)
    checkStress: 15,          // ... or +15 stress
    passOdds: { gold: 1, buff: 1, debuff: 1, reveal: 1, ticket: 2 } as Record<string, number>, // working: equal odds (reveal only with a later ???); D-0276: a 1★ recruit ticket 2
    failOdds: { hurt: 1, stress: 1, harder: 1 } as Record<string, number>,
    wipePay: 0.2,             // a wipe pays 20% of the gold found (quests.md)
    chaGold: 0.01,            // 1% increased quest gold per CHA point from 10, summed over the squad (mercs.md working)
    rest: 8,                  // rest: −8 stress (base.md)
    // merc XP (mercs.md, D-0105, D-0163)
    xpQuest: 100,             // XP for a quest at the merc's level
    questsToLevel: [1, 2, 4, 6, 9, 13, 20, 40, 80, 160, 1000, 10000], // on-level quests from Lv n to n+1 (D-0105 → D-0267; 10→11 Claude's)
    levelCap: 12,
    xpAbove: [1.5, 2],        // ×1.5 one level above the merc, ×2 for two or more (D-0163)
    xpBelow: [1, 0.5, 0.2, 0, 0], // by levels below the merc: 0, 1, 2, 3, 4+ (D-0102 → D-0265: harsher)
    intXp: 0.03,              // 3% increased merc XP per INT point above 10 (D-0084 → D-0200; no skill XP, D-0244)
    beneath: [[3, 25, 0.5], [4, 50, 1]] as [number, number, number][], // levels above the quest → stress per node, increased stress taken (D-0105)
  },
  // --- base and economy (design/base.md Prices, D-0133; equipment.md, D-0155; numbers from E-0013 C2 / E-0014 B unless noted)
  base: {
    // building level k costs 0.4 P(company level) × 1.8^(k−1), never above the Prestige tier (D-0133); every building starts at Lv 1 (E-0013 C2)
    bldCost: 0.4, bldGrowth: 1.8,
    bldMax: { 'Notice Board': 1, Barracks: 5, 'Recruiting Hall': 1, Infirmary: 4, Tavern: 4, Merchant: 4, Forge: 5, Mine: 1, 'Training Hall': 1 } as Record<string, number>, // E-0013 C2 table
    beds: 6, bedsPer: 2,                // Barracks: 6 beds, +2 per level
    slots: 2, slotsPer: 1,              // Infirmary / Tavern: 2 a week, +1 per level
    treat: 0.1,                         // Infirmary: treat one injury, 0.10 P(merc level)
    calm: 0.25, calmStress: 50,         // Tavern: −50 stress, 0.25 P(merc level)
    sinkScale: 1.6,                     // D-0264: level ups are free; the 39% of spending they took moves onto every other price (×1/(1 − 0.39))
    // D-0274: the pull ladder: a pull starts at the ticket's star and at each star stops with this chance (%), else climbs ½★
    pullStop: { 1: 50, 1.5: 60, 2: 70, 2.5: 52, 3: 70, 3.5: 75, 4: 80, 4.5: 85, 5: 100 } as Record<number, number>,
    merchantK: 2, stock: 4, stockPer: 2, // Merchant: 2 × value; 4 items, +2 per level
    // D-0274: the Merchant's ticket stars by tier I..X (% for 1, 1½, 2, 2½, 3, 3½, 4★); never a 5★ ticket
    stockStarOdds: [[90, 8, 2, 0, 0, 0, 0], [82, 12, 5, 1, 0, 0, 0], [74, 15, 7, 3, 1, 0, 0], [66, 17, 9, 5, 2, 1, 0],
      [58, 19, 11, 6, 4, 1.5, 0.5], [50, 21, 13, 8, 5, 2, 1], [43, 22, 14, 10, 6, 3.5, 1.5], [36, 23, 16, 11, 8, 4, 2],
      [30, 23, 17, 13, 9, 5.5, 2.5], [25, 22, 18, 14, 11, 7, 3]] as number[][],
    stockLegendary45: 0.5, stockFloor1: 15, // D-0274: each Legendary tier past X moves 0.5% from 1★ to 4½★; 1★ never below 15%
    stockHone: 0.08,                    // working: the chance a week's stock has a hone (D-0156: rarely)
    honeValue: 0.5,                     // working: a hone's value 0.5 P(median roster level) (the Merchant sells it at 2×)
    stockMaterialLevelPerTier: 2, // D-0242 working: the Merchant sells material tickets up to Lv 2 per Prestige tier
    mineRate: 0, mineRatePer: 0, mineStar: 1, mineStarPer: 0, // D-0236: the Mine digs nothing; material tickets come from quests and the Merchant
    forge: 0.3, forgeStep: 1.3,         // forge 0.3 P(kit level) × 1.3^(★−1) (D-0155)
    gearMax: 3, gearMaxPer: 2,          // Forge: highest kit level 3, +2 per level (E-0013 C2)
    startKit: [1, 2] as [number, number], // starting kit level 1–2, 1★, no mods (equipment.md)
    locker: 4,                          // 4 kits a merc, 1 worn; forging past 4 scraps one (equipment.md)
    hone: 1.5,                          // hone use: 1.5 P(kit level) gold (E-0014 B sheet; the cost waits on the failure-rule ruling)
    honeOdds: { 1: 0.7, 2: 0.5, 3: 0.3, 4: 0.15, 5: 0.1 } as Record<number, number>, // success by kit star; a fail destroys the kit (D-0137)
    honeDrop: 0.11,                     // per won quest: 0.11 × clamp((tier−1)/4, 0.25, 1) (D-0155)
    starUpDrop: 0.02,                   // working: a star-up per won quest of ≥ 2★ (D-0152: rare); tier = the quest star (2–4), 4½ rarer
    starUpTop: 0.1,                     // working: a 5★ quest's star-up is the 4½★ tier this often
    traitCount: [[1, 45], [2, 40], [3, 15]] as [number, number][], // material traits 1–3, independent of star (D-0144)
    traitWeight: 10,                    // each material trait adds +10 split among its fitting mods; every fitting mod weight 1 (D-0139 → D-0197)
    // kit mod count by material star, [0, 1, 2, 3, 4 mods] % (D-0141)
    modCount: { 1: [60, 40, 0, 0, 0], 1.5: [30, 65, 5, 0, 0], 2: [0, 90, 10, 0, 0], 2.5: [0, 70, 28, 2, 0], 3: [0, 50, 45, 5, 0],
      3.5: [0, 25, 55, 20, 0], 4: [0, 0, 60, 40, 0], 4.5: [0, 0, 40, 55, 5], 5: [0, 0, 30, 60, 10] } as Record<number, number[]>,
    // Company Prestige: tier k costs 0.12 P(top merc level) × 1.4^(k−2) (D-0134); deeds base.md; gold-only Legendary tiers past X
    prestige: 0.12, prestigeGrowth: 1.4,
  },
} as const;

export type Params = typeof P;

/** Status emoji (D-0123 style, statuses.md). UI may use these; engine text lines use them too. */
export const TOKEN_EMOJI: Record<TokenKind, string> = {
  strength: '💪', weak: '🥀', blessed: '🍀', cursed: '🕯', keen: '🗡', block: '🛡', vulnerable: '🎯', dodge: '💨', ward: '🔰',
  stun: '💫', haste: '⏩', slow: '⏪', physicalVuln: '⚔⬇', fireVuln: '🔥⬇', frostVuln: '❄⬇', lightningVuln: '⚡⬇', chaosVuln: '☠⬇',
  festering: '🩸⬇', deathward: '🪦', grievous: '💔', grappled: '✊', empowered: '💥', lingering: '🔁', echo: '🗣',
};
export const STATE_EMOJI: Record<StateKind, string> = {
  riposte: '↩', taunt: '🎭', stealth: '🌑', leech: '🩸↩', steeled: '🧱', frostguard: '❄🛡', vengeful: '😤', guarded: '🤝', marked: '⊕', dread: '😱',
};
export const STACK_EMOJI: Record<StackKind, string> = { bleed: '🩸', poison: '☠', burn: '🔥', chilled: '❄', shocked: '⚡', regen: '💚' };
export const DAMAGE_TYPES: readonly DamageType[] = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'];
