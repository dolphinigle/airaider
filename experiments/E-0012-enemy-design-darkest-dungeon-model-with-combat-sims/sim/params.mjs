// E-0012 sim: EVERY tunable number, one object. Placeholders until the balance pass; change here, never inline.
// A fight takes its own copy (newFight(..., { params })), so batteries can sweep any key: withParams({ landRule: 'chance' }).
export const P = {
  // --- coins and damage (D-0069, D-0081, D-0092)
  hit: 1.0,                 // standard hit per head: an ability at 100% power deals P.hit per head (a Lv 1 merc flips ~11 coins → ~5.5)
  headsBase: 0.5,           // heads chance of a coin at LUK 10
  lukPerPoint: 0.005,       // LUK: +0.5% heads chance per point above 10 (−0.5% below; D-0081: 55% at 20)
  headsClamp: [0.05, 0.95], // heads chance never leaves this range (Blessed/Blinded/LUK)
  strIncPerPoint: 0.01,     // STR: 1% increased damage per point above 10 (designer)
  mercCrit: 0.05,           // merc crit chance per flip: every coin turns heads (D-0092)
  foeCrit: 0.05,            // foe default crit chance per attack
  foeCritMult: 1.5,         // foe crit = 1.5× damage (D-0092)
  minHit: 1,                // a hit whose raw damage is above 0 deals at least this
  // --- HP
  mercHpBase: 30,           // merc max HP at CON 10 (mercs.md placeholder)
  mercHpPerCon: 3,          // ± max HP per CON point from 10
  // --- speed and rounds (D-0041)
  secondActionGap: 3,       // a foe with actions 2 acts again at speed − this
  roundCap: 20,             // fight stops here: result 'cap' (a loss)
  // --- status landing (D-0069: separate skill flip, threshold working 2)
  landRule: 'flip',         // merc→foe: 'chance' | 'flip' (= 'skillFlip', D-0069) | 'coscale' | 'attackHeads'. X2 (E-0012 exp/x123): 'chance' = statusBaseChance − resist (70% vs a normal foe from Lv 1)
  landHeads: 1,             // 'flip': skill-level coins, land on heads ≥ this (D-0069 working 2: skill Lv 1 can NEVER land; 1 = lands from Lv 1)
  resistAfterFlip: true,    // 'flip': after the flip, the foe's resist still rolls (resist = chance to shrug off)
  statusBaseChance: 0.9,    // 'chance' rule: land chance = this − foe resist (X2: 0.9 → 70% normal / 45% resistant / 15% strong)
  // 'coscale' (DD style, both sides scale): land = coBase + coPerSkill × skill level − (foe resist + coResistPerLvl × (foe level − 1) + coResistPerStar × (star − 1))
  //   defaults: an on-level 1★ foe (resist 0.2) is hit 70% when skill level = merc level, 65% one below; each level the merc is above the foe +5; each foe star −5
  coBase: 0.85, coPerSkill: 0.05, coResistPerLvl: 0.05, coResistPerStar: 0.05,
  foeLandRule: 'fixed',     // foe→merc: 'fixed' (chance) | 'mercSaves' (merc flips CON coins; honours the stun-proof window like 'fixed')
  foeStatusChance: 0.6,     // default foe→merc landing chance when a spec gives none (DD style)
  saveFrac: 0.6,            // mercSaves: saves on heads ≥ this share of CON coins (CON 10: need 6 → ~38% save)
  // --- status numbers (count n = rounds/hits/attacks/flips/actions/charges/turns as statuses.mjs says)
  st: {
    Bleed: { n: 3 }, Poison: { n: 3 }, Burn: { n: 3 },   // DoT pot: merc-applied = dotShare × expected hit; foe = fixed in data
    Shocked: { pot: 0.3, n: 1 },     // next hit takes 30% more
    Chilled: { pot: 2, less: 0.1, n: 2 }, // speed −2 and deals 10% less (Claude's pick)
    Stun: { n: 1 },                  // loses next turn
    Mark: { pot: 0.3, n: 2 },        // takes 30% more
    Sundered: { pot: 0.25, n: 2 },   // Physical defense −25 points
    Exposed: { pot: 0.2, n: 2 },     // takes 20% more
    Weakened: { pot: 0.25, n: 2 },   // deals 25% less
    Slowed: { pot: 3, n: 2 },        // speed −3
    Blinded: { pot: 0.15, n: 2 },    // merc: −15% heads chance per flip; foe: attacks deal foeBlind less
    Blessed: { pot: 0.15, n: 1 },    // merc: +15% heads chance per flip; foe: attacks deal foeBlind more
    Staggered: { pot: 0.2, n: 1 },   // acts last, takes 20% more
    Haste: { pot: 3, n: 2 },         // speed +3
    Emboldened: { pot: 0.25, n: 1 }, // next attack deals 25% more
    Riposte: { pot: 0.6, n: 1 },     // merc: flips stored coins × 60% power; foe: pot is fixed damage
    Regen: { n: 3 },                 // pot: merc = regenShare × expected heads; foe = fixed
    Braced: { pot: 0.25, n: 2 },     // takes 25% less
    Taunting: { n: 2 }, Guarded: { n: 2 }, Guarding: { n: 2 },
    Raging: { pot: 0.4, n: 2 },      // deals 40% more
    Keen: { pot: 0.25, n: 1 },       // +25% crit chance on the next attack (pot 1 = certain crit)
    Empowered: { pot: 0.6, n: 1 },   // next action 60% more power
    Grappled: { n: 2 },
    Hidden: { pot: 0, n: 3 },        // pot = attacks it survives (Lasting Hide 1)
    Leech: { pot: 0.15, n: 3 },      // heals 15% of damage dealt
    Steeled: { n: 3 },               // gains no stress
    StunResist: { n: 2 },            // set by stunResistRounds
    Frostguard: { n: 3 },            // foes that damage you are Chilled
    Vengeful: { n: 1 },              // until your next turn: each hit taken adds an Emboldened attack
    Lingering: { n: 1 }, Echo: { n: 1 },  // next action: statuses +1 count / fires twice
  },
  strength: { light: 0.6, strong: 1.6 }, // 'light X' / 'strong X' multiply potency
  dotShare: 0.25,           // merc DoT per round = 25% of the applying ability's expected 100% hit (round 3 readability rule x8 'dot': 3 rounds = 75%; was 0.15)
  regenShare: 0.15,         // merc Regen per round, same base
  dotIgnoresDefense: true,  // DoTs skip % defense (DD: bleed/blight ignore PROT)
  dotHitsShield: false,     // DoTs go straight to HP
  foeBlind: 0.25,           // Blinded foe deals 25% less; Blessed foe 25% more (foes don't flip)
  stunResist: 1.0,          // after a stun: +100% stun resist = stun-proof for stunResistRounds (X3: no lock by rule, not by odds)
  stunResistRounds: 2,      // ... for this many rounds (chain stuns can't lock)
  guardAoE: false,          // guard also takes area hits meant for the ward
  // --- C4 caps (round 2): on the FINAL foe→merc damage against the target's OWN max HP, after crit, mods, auras, Mark/moreVs/Exposed
  capHit: 0.4,              // an untelegraphed foe hit deals at most this share of the target merc's max HP (riposte, mod bursts and hook hits too)
  capShown: 0.5,            // a telegraphed hit (the foe's shown intent) at most this share; telegraphed hits never crit
  capOrder: 'r3',           // round 3 (R6, decided): 'r3' = offensive multipliers (crit, mods, auras, Mark/moreVs, Exposed, star) → cap vs the target's max HP →
                            //   the target's defensive reductions (defense %, Braced, Bulwark; shields absorb after) · 'final' = round 2 (cap on the final number)
  payoffShown: true,        // round 3 (R9): a payoff aimed at a Marked merc is always a shown move (planned at round start, capShown, no crit); an unshown payoff never picks a Marked merc
  corpses: false,           // round 3 option (DD): a killed foe leaves a corpse that holds its ranks for corpseRounds or until hit (1 HP, never acts, foes can't heal it)
  corpseRounds: 2,
  healCap: 0.15,            // Q1 default (DD-aligned math, exp/q1-calibration.md): a merc's ally heal heals at most this share of the target's max HP (area heals half that); 0 = off.
                            //   DD's main heal stays ~14-19% of max HP at every tier. Q1 also found that the same cap must cover SHIELD and SELF-heal cards
                            //   (q1-calibration.mjs capSustain, option sc=0.15) to keep Lv 8-10 boss fights out of slogs; the engine caps only ally heals (build item)
  // --- support rules (round 2 options; D-0041 'everyone acts once per round'). A support card = neither damages nor heals, targets ally/self
  support: 'rider',         // round 3 (R3, decided) 'rider' = each pure support card becomes the merc's OWN best 0-cd weapon-or-magic attack at riderPower, the support applied
                            //   on the same use (a merc with no weapon/magic attack keeps the pure card) · 'riderSkill' (round 2: its skill's basic attack) · 'none' | 'quick' |
                            //   'quickTank' (quick only for Taunting/Guarded/shield cards) | 'hybrid' (support card + hybridPower damage to a foe in reach)
  riderPower: 0.7,          // 'rider' / 'riderSkill': the converted card hits at this × the attack's power
  hybridPower: 0.5,         // 'hybrid': the support card also deals this power to a foe in its skill's basic reach
  // --- heal metering (round 2 option)
  healMeter: 'size',        // round 3 (R4, decided): 'size' (DD: ally heals lose their cd, heal × healSize) · 'none' (cards as written) · 'cooldown' (every ally heal without cd or uses gets cd 1)
  healSize: 0.8,            // 'size': ally heal amount multiplier (R4: ×0.8; Dark's stress price stays)
  // --- quest chain (round 2 option): N quests in a row with the same squad; stress and unhealed HP carry (D-0042: stress carries across quests)
  chain: 1,                 // quests per chain (lab chain=N)
  chainHeal: 0.5,           // between chained quests: this share of MISSING HP comes back (downed mercs rise at riseHp first)
  chainStress: 10,          // between chained quests: stress relieved per merc (a short rest; town relief is not modelled)
  // --- merc ability costs and small numbers (abilities.mjs reads these when it builds the abilities)
  darkStress: { minimal: 1, low: 3, mid: 6, high: 10 }, // Dark's stress price words (D-0072)
  stressLittle: 5,          // 'loses a little stress' (D-0062: in-fight stress relief is rare and weak)
  modMore: 0.1,             // each pre-rolled ability mod = 10% more power/heal/shield (CRUDE stand-in until mods are designed)
  // --- 0 HP
  deathsDoor: true,         // mercs at 0 HP stay in (DD); false = downed at once
  ddSurvive: 0.5,           // chance to survive each HP-damaging hit or tick at Death's Door
  ddStress: 10,             // stress on entering Death's Door
  // --- stress (D-0042, D-0079)
  stressCritTaken: 10,      // a merc takes a foe crit
  stressAllyDowned: 15,     // each other merc when one is downed
  resolveChance: 0.25,      // at 100: Resolved (placeholder roll; D-0079 open)
  resolvedMore: 0.2,        // Resolved deals 20% more
  breakdownRandom: 0.3,     // Breakdown: this share of turns acts at random
  breakdownAllyStress: 10,  // breaking down stresses each other merc
  // --- quest runner
  riseHp: 0.25,             // downed mercs rise after a won fight at this share of max HP, injured
  restHeal: 0.15,           // share of max HP healed between fights (X1: a short breather; lets T2 attrition 15-35%/fight and T3 boss odds hold together)
  ddClearsAfterFight: true, // a merc left at 0 HP leaves Death's Door at 1 HP after a won fight
  // --- foe AI
  foeHealAt: 0.6,           // 'allyHurt' condition: an ally under this HP share
  foeRule: 'random',        // default target rule when an ability names none
  // --- player proxies
  healAt: 0.4,              // heuristic heals allies under this HP share first
  readMech: true,           // round 2: the heuristic reads every shown intent (area, a boss's 2nd action), countdowns, and answers shown moves; false = round-1 reading (first single-target intent only)
  rolloutK: 8,              // rollouts per candidate action
  rolloutTopN: 5,           // candidates kept (best heuristic scores) before rollouts
  rolloutDepth: 20,         // rounds simulated ahead per rollout (20 = to the end), then the position is scored
  rolloutZ: 2.0,            // switch from the heuristic's pick only when the paired gain / its standard error beats this
};

export const withParams = (over = {}) => ({ ...P, ...over, st: { ...P.st, ...(over.st || {}) } });
