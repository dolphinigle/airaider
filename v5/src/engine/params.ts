// Every tunable (ARCHITECTURE.md rule 4, D-0321 principle 12): one object, grouped by system, each entry citing its decision
// or `sketch` (a placeholder for the balancer). Starting values are docs/design/balance.md's (E-0038's paper walk); where
// balance.md is silent, the design page's sketch stands (cited). Never inline a tunable in code; content tables are data/*.json.
// The bench may override entries by path (`--set base.wpToGold=8`), so keep every value a plain number, array or object.
// Several system agents edit this file: change only your own section, and re-read before each edit.

export const P = {
  // ------------------------------------------------------------ the opening (loop.md "The opening", D-0309; balance.md "Starting state")
  start: {
    gold: 200, // the designer's (D-1103 point 1277: "current starting rss feels fine"; point 929's 150 + 50 for the rooms to excavate)
    // D-0452: one tier-1 ration good per basic need (data RATION_GOOD), a clock that runs down on purpose. Placeholders for the balancer
    // (BT-005, BT-006): a ration is P.morale.basketQ (0.15) a merc a week, so the 3 starters draw 0.45 of each a week: vegetables and
    // water about 4 weeks (they run out first: mercs leave over them), herbs and linen about 7; wood is the 6 WP build wood
    // (balance.md: the Library costs 2) plus about 7 weeks of the Hygiene ration (the Work Yard keeps gathering it)
    // D-0478 (E-0143, E-0144): wood 9 to 16: the 9 paid the Library, the Farm and the water yield, and the Mess Hall and the second Prestige
    // building then waited on one Laborer splitting wood and water (wood at 0 from week 2 to 11 on poor seeds); 16 also pays those two
    // D-0480 (E-0151, B5): wood 16 to 22 and herbs 3 to 4.5: on seeds 1-40 x 12 wood still hit 0 in weeks 1-8 on 16 of 40 (the Hunter's
    // Lodge, the Market and every tier-1 build wait on 2 WP of it) and Medicine was out 73 weeks (39 unhealed); with both 19 (9) and
    // wood-walled 5 of 40, first rung unchanged (weeks 2-4 on 33 of 40, never week 1)
    // E-0368 (D-0927, D-0932): the tier-1 X fell 0.15 -> 0.019 (a point's cost rises with the tier, so the tier-1 point is the cheapest);
    // vegetables, water and linen 1.8 / 1.8 / 3 -> 0.25 / 0.25 / 0.5 keep D-0452's clock (about 4 weeks of the starters' Food and Drink
    // rations); wood (the builds) and herbs (the wounded) stay
    // D-1136 PLACEHOLDER (the paper pass re-derives the opening): every T1 cost now pays half its WP in clay (Yard, Halls) or stone (Works),
    // which no starting building makes; each starts at half of wood's row so the first purchases can be paid
    stock: { vegetables: 35, water: 25, wood: 30, herbs: 0, linen: 0, clay: 10 } as Record<string, number>, // the designer's (D-1103 point 1277: "i think current starting rss feels fine. just need to round them to a good number"; was 34 / 24 / 32 / 8, D-1103 point 977's units of point 623's quick fix)
    starters: 3,             // D-0298: 3 starter mercs
    // D-0464 item 6, D-0466: the player's character (first in the roster) rolls with a Guaranteed 4★ combat skill lean (was a 4★ unit);
    // the other starters are plain recruits (no leans). D-0561 item 3: the lean's class is Melee, Ranged or Magic, never Spirit (D-0556 item 12)
    founderLean: { star: 4, strength: 'guaranteed' as const },
    founderClasses: ['Melee', 'Ranged', 'Magic'] as readonly string[],
    avatarTitle: 'Captain', // D-1103 point 914: the default scenario's title for the avatar (the player may rewrite it on the card)
    // D-1103 points 904, 907, 911: the founder carries the AVATAR trait (roster isAvatar): +2 Morale (P.morale.traitMorale.Avatar), no wage,
    // never dismissed, never leaves over Food or Drink. Stand-in until the creation screen (Roll or Build) replaces the founder's lean
    starterSkills: ['Cooking', 'Leadership'], // loop.md Open details (Claude, D-0309): the starters cover the opening Jobs (Mess Hall Server, Inn Recruiter). D-1103 point 1378 (BT-027; the designer: "that \"starting merc include lore skill\" and \"first building library\" should only be for tutorial. the general sneario dont have that"): no forced Lore (was D-0363/BT-001's Library Scribe); the first Prestige building is whichever fits the starters
    buildings: ['Gate', 'Dormitory', 'Work Yard', 'War Room'], // D-0349: built at tier 1; the Gate D-1103 point 1826
  },

  // ------------------------------------------------------------ the Training Ground: trainer slots and student places (D-0405, D-0385, D-0386; design/training.md)
  // D-1094 points 30, 32 (1), 36a; D-1096 points 22, 40 to 44 (captives.md sections 1, 3): ONE lesson rule for the Training Ground (a merc)
  // and the Training Pit (a captive or a thrall): a Trainer and one trainee, a second Trainer place at the tier-3 upgrade ("Trainer slot")
  training: {
    xpPerWp: 10,             // D-1094 point 30 (captives.md section 1): r, skill XP a point of a Trainer's output (a unit choice: at 10 gold a WP, 1 skill XP = 1 gold); was 7 (balance-numbers.md "misc"), the Pit's the same
    // D-1096 points 42, 43: a lesson's weeks w(L) = low + lowPerLevel x (L - 1) below Lv `at`, then high + highPerLevel x (L - at): 1 to 3 weeks
    // below Lv 11 (D-1103 point 2734), 3 to 4 from Lv 11. The skill XP
    // table: XP to reach skill level L = w(L) x xpPerWp x (WP(L) - WP(1)), WP the key table's Merc WP (P.roster.mercWp): Lv 6 57, 11 240, 16 604, 20 1,279
    lessonWeeks: { low: 1, lowPerLevel: 0.2, at: 11, high: 3, highPerLevel: 0.1 }, // point 2734: one line from 1 at Lv 1 to 3 at Lv 11 (was 0.05, a jump from 1.45 to 3 that made Lv 10 -> 11 143 XP between 19 and 52)
    previewWeeks: 99,        // sketch: the program preview counts weeks up to this, then shows "99+"
  },

  // ------------------------------------------------------------ the Contracts Office board (D-0405, D-0409, design/requests.md; every number a placeholder for the balancer, BT-009)
  contracts: {
    // D-0644 (designer: "contract office should initially offer requests for basic things only cheaply, like wood etc, and onlhy offer 1
    // contract per week. as u upgrade the office it can offer more quests per week and offer more valuable requests."): what the office
    // offers at the tier it runs at (index 0 = T1, as built): requests a week, the top tier of a good a Supply asks, the kinds it deals
    // (the Fourth and Fifth offer upgrades are gone: the tier steps carry the count). D-1019: a Supply's bundle is sized from surplusWp.
    byTier: [
      { offers: 1, goodTier: 1, kinds: ['supply'] }, // D-1103 point 1120: offers standing on the board (was 1 / 2 / 3 / 5 a week); point 1164: 1 at every tier, the tier-2 Second Offer upgrade +1
      { offers: 1, goodTier: 2, kinds: ['supply', 'loan'] }, // D-1094 point 32 (7): the Captive buyer goes (captive requests are the Broker's Hall's)
      { offers: 1, goodTier: 3, kinds: ['supply', 'loan'] }, // D-1096 point 8: the Relic buyer goes (the relic request is the Broker's Hall's)
      { offers: 1, goodTier: 4, kinds: ['supply', 'loan'] },
    ] as { offers: number; goodTier: number; kinds: string[] }[],
    weeks: 5,                // D-1103 point 1120 (the designer: "contract office requests should each last 5 weeks same as broker hall"): an offer stands this many weeks
    reroll: 10,              // D-1103 point 1120 ("and same has reroll too"): a reroll's gold; the Broker's Hall's side quests too (FT-109)
    kindWeights: { supply: 1, loan: 1 } as Record<string, number>, // D-0405: each offer one of the kinds its tier allows (byTier), drawn at random; D-0436: each kind's share of the board's places, so a Captive buyer (standing captiveWeeks) is drawn at its weight / captiveWeeks
    // D-1019 (balance-numbers.md, the office table; the peg: side incomes a week = 1/2 the weekly quest's expected surplus, split over the
    // offers): every offer pays what it takes (the goods' value, the loaned merc's week, the item's floor) plus its surplus S. S an offer in
    // WP by the board's threat level, Lv 1 to 21 (the last repeats above), for an office at its level's tier and target Effectiveness:
    surplusWp: [0.3, 0.5, 1.4, 1.7, 2.1, 2.6, 3.1, 3.7, 4.3, 5.1, 5.9, 8.7, 9.9, 11.3, 13, 15, 28.4, 33.4, 39, 45.1, 51.4] as number[], // balance-numbers.md "office": S an offer by the board's level: SIDE_PEG x the weekly quest's whole surplus over its 1x part / the tier's offers (D-1058)
    // D-1019: the office's Effectiveness scales S: x (1 + its Effectiveness) / (1 + the level's target). The target is the key table's
    // Effectiveness row, [level, target], linear between (balance-numbers.md "Root targets": 0 / 0 / 10 / 50 / 120 / 250% at Lv 1 / 2 / 6 / 11 / 16 / 21)
    stepTarget: [[1, 0], [2, 0.02], [3, 0.04], [4, 0.06], [5, 0.08], [6, 0.1], [7, 0.12], [8, 0.14], [9, 0.16], [10, 0.18], [11, 0.2], [12, 0.2232], [13, 0.2496], [14, 0.2744], [15, 0.2928], [16, 0.3], [17, 0.3], [18, 0.3], [19, 0.3], [20, 0.3], [21, 0.3]] as [number, number][], // balance-numbers.md "key-table": the tier steps row (D-1103 point 1014: a worker-less building's Effectiveness); was [[1, 0], [6, 0.1], [11, 0.2], [16, 0.3], [21, 0.3]]
    effTarget: [[1, 0], [2, 0.0152], [3, 0.0256], [4, 0.0384], [5, 0.0608], [6, 0.1], [7, 0.1568], [8, 0.2264], [9, 0.3076], [10, 0.3992], [11, 0.5], [12, 0.6028], [13, 0.7084], [14, 0.8276], [15, 0.9712], [16, 1.15], [17, 1.3752], [18, 1.6396], [19, 1.9264], [20, 2.2188], [21, 2.5]] as [number, number][], // balance-numbers.md "key-table": the Effectiveness row; was [[1, 0], [2, 0], [6, 0.1], [11, 0.5], [16, 1.2], [21, 2.5]]
    // Supply (D-0405, D-1025 point 3): pays supplyMult x the good's value, under every tier's Market price; its bundle is worth S / (supplyMult - 1) WP, so its surplus is S
    supplyMult: [1.25, 1.5, 2, 2.5] as number[], // balance-numbers.md "office": a Supply pays halfway between a good's value and its stall price, (1 + the goods markup) / 2 by the good's tier (D-1085); was [1.5]
    // Merc loan (D-0405, D-1019): a merc with the named BASE skill >= level, away the whole week; fee = the merc's week (W(level) x (1 + the level's target Effectiveness)) + S, at the peg
    loanOver: 0.35,          // sketch: the chance an ask is one level above the dealt merc's BASE level (possibly unfillable)
  },

  // ------------------------------------------------------------ the Broker's Hall (FT-109, D-1103 points 1659-1686; captives.md "The rework")
  // Its Handlers' work (Intimidation, mercs, unlimited places, summed) trains the captives' Obedience in a queue (the cheapest first); a
  // fully trained captive sells at its whole price or fills a side quest, dealt under the Contracts Office's rules
  broker: {
    places: 1,               // point 1669 (the designer: "just make them only have one at start, then later an ugprade allows two requests"): side quests on the board; the tier-2 Second Request a second
    mult: 1.1,               // point 1684 (the designer: "a SLIGHT multipler plus bonus. e.g., 1.1x ultiplier, or 1.2x for harder ones"): a side quest pays the captive's price x this + S
    harderMult: 1.2,         // point 1684: a harder side quest (it asks a trait too, Claude's reading) pays the price x this + S
    harderShare: 1 / 3,      // Claude's: the share of side quests dealt harder
    fromPens: 0.6,           // Claude's: the share of side quests built from a captive in the pens (its skill at its star, a harder one's trait from it)
    // Claude's (point 1672: "requests difficulty/reward should scale the same as contract office, from prestige tiers"): the highest star a
    // side quest asks at the board's tier T1-T4 (T1's only for a Hall built early; it opens at T2); a free ask draws a star from 1.5★ to it
    askStar: [1.5, 2, 2.5, 3] as number[],
    minStar: 1.5,            // Claude's: the lowest star asked (a 1★ ask is any captive holding the skill)
  },

  // ------------------------------------------------------------ relics: value and qualities (D-1096, D-1178; design/relics.md)
  relic: {
    // relics.md section 1 (D-1096 points 45, 51; D-1099 point 9): the value at each Value star's row, 1★ to 5★: the easy quest's whole reward
    // at Lv 1, 6, 11, 16 (the key table's tier rows) and, at 5★, a whole nightmare quest's gold (its gold half) at Lv 21. A relic's Value
    // star is the highest whose row its value reaches (1★ at least). Written by tools/balance-apply.mjs from the paper's quest() (writes.mjs)
    valueRows: [22, 166, 387, 786, 8792] as number[], // D-1096 point 51, D-1099 points 9 and 26, E-0383 (R75, Claude's reading): a Value star's row: the easy quest's whole reward at Lv 1 / 6 / 11 / 16, and 5★ a full nightmare reward at Lv 21, its whole budget (the paper's quest()); was [22, 166, 387, 804, 8792]
    // D-1237 (D-1103 points 986-994; relics.md): the rolled mods. A relic has three slots; its star rolls how many start filled (D-1236's
    // odds, one / two / three in %, by half star); the entries are drawn as a lootbox's contents at the relic's star (loot tierOdds(boxCap,
    // boxIr(star)), D-1103 point 994: "value locks MOD TYPES only, not mod rarity"); the relic's star caps its entries' stars, `overCap` of
    // draws a star over; never the same mod twice
    slots: 3,
    count: { 1: [85, 15, 0], 1.5: [72, 25, 3], 2: [60, 33, 7], 2.5: [47, 42, 11], 3: [35, 50, 15], 3.5: [27, 50, 23], 4: [20, 50, 30], 4.5: [15, 45, 40], 5: [10, 40, 50] } as Record<number, number[]>,
    overCap: 0.01,
    // an entry's rarity tier: 2 x (star - 1) + its kind's shift (D-1237: Common at 1★, a tier a half star; Damage and HP a word higher, Thrifty two)
    shift: { damage: 2, hp: 2, thrifty: 4 } as Record<string, number>,
    minStar: { damage: 3, hp: 3 } as Record<string, number>, // D-1237: "make these mods rare and only starting from 3*"
    // D-1103 points 994-996 (the designer: "ok i think gates should be: 1* skills. 2* buildings. 3* attributes. 4* the rest including
    // morale"): the Value star a mod kind opens at
    valueGate: { skill: 1, building: 2, attr: 3, morale: 4, damage: 4, hp: 4, thrifty: 4 } as Record<string, number>,
    // a mod kind's draw weight (1 where absent): 42 buildings together draw as often as D-1237's 16 did, so skill mods stay as common as R72's paper reads them
    kindWeight: { building: 16 / 42 } as Record<string, number>,
    // D-1237's sizes a star (the designer's): skill +0.5 level, attribute +0.5 point (in tenths), a building +6% on the unit's own work
    // there, Damage and HP +4%; D-1238: Thrifty -6% of the unit's goods drawn (the building mod's size, Claude's); Morale reads
    // P.morale.roomRelicPerPoint (a thrall's Terror cellRelicPerPoint). Every size x the Reliquary's Effectiveness (D-1236)
    size: { skillTenths: 5, attrTenths: 5, building: 0.06, damage: 0.04, hp: 0.04, thrifty: 0.06 },
    // D-1237: the orbs work from 2★ on relics up to their star; a reroll redraws every mod (keeps the count), an exalt fills an empty slot
    orbFrom: 2,
    huntMax: 500,            // D-1237 (Claude's): the Reliquary's hunt stops after this many reroll orbs without the mod (never spends more than held)
  },

  // ------------------------------------------------------------ captives in the pens, thralls and mercs made in the Training Pit (D-0428, D-0857, D-1188; design/mercs.md "Captives", training.md; every number a placeholder for the balancer, BT-011)
  captives: {
    pens: 4,                 // D-0428 sketch (D-0404 item 2): 4 pens for each Prison in the hold (D-1063: the pens moved there from the Yard; D-1103 point 1238: no tier term)
    // FT-109 (D-1103 points 1664, 1672, 1680; captives.md "The rework" item 1): a captive's price by its star alone, 1★ to 5★ by half stars
    // (the designer's, D-1103 point 1830, so one Handler with the Hall's toggles on trains the Captive Market's weekly captive in about a week
    // at Lv 21; was 5 / 10 / 20 / 50 / 100 / 400 / 1000 / 4000 / 10000); the Broker's Hall's work it needs is the price / 10 in WP
    price: [5, 15, 50, 120, 300, 750, 2000, 5000, 15000] as number[],
    marketCut: 0.5,          // D-1096 point 10: the Market buys a relic at this of its price (a captive sells whole since FT-109)
    // D-1063: Control = controlPerWp x the WP of the Thrall masters at work in the Torture Chamber (at its Effectiveness), against the
    // thralls' summed Defiance; short, every thrall's Terror x Control / Defiance. 4: D-1060's peg (the masters' WP x 4 covers that
    // much Defiance; with the Chamber at the row's sources, toggles on, a master handles 4 (1 + E + tog) / (1 + E) thralls of its level,
    // D-1065); replaces thrallsPerMaster (D-0816's headcount)
    controlPerWp: 4,
    // D-1063: a thrall's Defiance by its EARNED level (index L; 0 unused): the key table's Merc WP, base x (1 + the row's Effectiveness).
    // Placeholder (base 1 + 0.5 (L - 1), E linear on 1:0 2:0 6:0.1 11:0.5 16:1.2 21:2.5); the balance pass writes it (tools/balance-apply.mjs)
    defiance: [0, 1, 1.52, 2.05, 2.6, 3.18, 3.85, 4.63, 5.52, 6.54, 7.7, 9, 10.42, 11.96, 13.71, 15.77, 18.27, 21.38, 25.08, 29.26, 33.8, 38.5], // balance-numbers.md "morale": a thrall's Defiance by its earned level = the key table's Merc WP, base x (1 + the row's Effectiveness) (D-1063; index 0 unused)
    // D-1188, D-1244 (D-1103 points 775, 776, 1056; was the Captive Yard's Warden, D-0857): a captive's conversion lesson at the Training Pit makes it a thrall
    // (that lesson week) or wins it over into a merc over the weeks below; no gold fee, no upgrade. Winning over needs its Resistance: this
    // table by the captive's unit star (a half star midway; the old Forge need table, kept when the Forge went, D-1178) x winOverMult
    resistance: [2, 3.3, 5.5, 9.2, 15.2], // balance-numbers.md "misc": 1★ a skill-3 worker in a bare building, 5★ a skill-15 one with every step and upgrade, at base WP 1 + INCREMENT x (skill - 1) (the old Forge need table)
    winOverMult: 1.5,        // D-0857 point 3: winning over needs this x the Resistance (loyalty is harder to win than obedience)
    slope: 6.25,             // D-0902 (was 11.25, D-0857 point 4): weeks = 1 + slope x (1 - share), share = the Trainer's Leadership work (D-1244, D-1103 point 1060) / Resistance x winOverMult, at most 1 (100%: 1 week; 20%: 6)
    minShare: 0.2,           // D-0857 point 4: under this share winning over is refused ("too strong for this Trainer: needs work N")
  },

  // ------------------------------------------------------------ weekly events (D-0406, design/events.md; D-1126, docs/design/events.artifact.html and its
  // Event list tab, D-1103 points 467-497; every number a placeholder for the final paper balance pass unless it names its point)
  events: {
    // D-1153 (D-1103 point 635, the designer: "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time or
    // something?) -- also events should only start from like week 10."): ONE random roll a week, from week firstWeek (10); a week deals no
    // random event with noEventShare (0.2); otherwise one event, its side picked by `sides` among the sides with an event to deal (the bad
    // side out within its spacing). The sides' weights are D-0406's two rolls' chances (bad 0.3, good 0.45) and D-1127's mood roll's (0.2),
    // kept in their ratio. The events the player's own doing causes (milestones, the calendar, threats, factions, relationships, moments)
    // are not this roll's and come on top. Replaces D-0406's scripted weeks 3 and 5, the two rolls, their "none" weight, the forced good
    // after three quiet weeks and D-1127's third (mood) roll.
    // D-1103 point 1540 (D-1261, event-design.md "The values", "Settled", "Repeats"): the E-0516 list's weekly roll (events/list/fire.ts)
    // replaces the director's draw: a star by listShares (the designer: "share of event: 50 25 12 6 3"; the rest, 4%, a quiet week: "an event
    // on 96% of weeks"), listGood of them good (Claude's pick, "Settled": 60%), no event again within listRepeat weeks (1-2★ low, 3-5★ high)
    list: true,
    listShares: [0.5, 0.25, 0.12, 0.06, 0.03],
    listGood: 0.6,
    listRepeat: { low: 20, high: 50 },
    fromTier: 4, // D-1103 point 1631 (the designer: "events should only trigger starting prestige 4/5" / "(the random ones i mean)"): the E-0516 list's roll starts once this Prestige tier has been reached
    firstWeek: 10, // the old director's (P.events.list off): the designer's target (D-1103 point 635, D-1153): "events should only start from like week 10"
    noEventShare: 0.2, // the designer's target (D-1103 point 635, D-1153): "sometimes can be no events too (liek 20% of the time or something?)"
    sides: { bad: 0.3, good: 0.45, mood: 0.2 }, // D-0406's bad and good roll chances and D-1127's mood chance, now one pick's weights
    spacing: { badGapWeeks: 2 }, // D-0406: at least 2 weeks between bad events (company mood's never counted, D-1127);
    // D-1131 (D-1103 point 502): D-0406's calm after a hard week is removed, the bad side is open every week its spacing allows
    cooldownWeeks: 8,        // D-0406: an event dealt within this many weeks has its weight cut ...
    cooldownCut: 0.1,        //   ... to this factor
    targetRepeatWeeks: 4,    // D-0406: no event on the same target (a building, a need, the quest, the Market ...) within this many weeks
    castSpeaks: 0.75,        // D-1103 point 1629 (Claude's number): how often a merc or thrall in an event is the one who comments on it
    keepWeeks: 12,           // sketch: how many weeks of past events the state keeps (the director's and the posted ones)
    // D-1126 (point 468: the forecast): the director draws this many weeks ahead, the longest forecast (the 4½★ catastrophes' 2), so every
    // rumour can be posted as far ahead as its event's forecast and always comes true
    leadWeeks: 2,
    forecast: { bad: 1, disaster: 2 }, // D-1103 point 478: a bad event's rumour 1 week ahead, a 4½★ catastrophe's 2
    paperWeeks: 6,           // D-1103 point 468: the paper's "Coming up" covers the next 6 weeks
    // D-0406 weights per type (scarier is rarer): the roll picks a type by these, then a target by fit. D-1126 (point 478): Foul Weather's
    // 3 goes to the regional dangers and the Quest Boon's 3 to the regional boons; the free Unknown's 1.5 joins the free recruit's 2 as the
    // three free tickets' 3.5 (recruit, relic, captive, picked by fit); the Merchant's and Caravan's Market-good 4 is cut with them,
    // Refugees taking the Caravan's half (2). D-1129 (balance.md R110, the "events" block): the new shapes on D-0406's own star scheme, a
    // type's weight x 3/8 a star (1★ 8 -> 2★ 3) from its family's plain row: -100% (3★) and +100% (3★) 8 x (3/8)² = 1.125, the 4½★
    // catastrophe 8 x (3/8)^3.5 = 0.258, the rarer tickets 3.5 x 3/8 (3★) and 3.5 x (3/8)² (4★); was the good +100% one step under (0.42)
    // and the catastrophe one step past the -100% (0.42), D-1126's placeholders
    weights: {
      // D-1153 (balance.md R112; point 487, the escape "1 every 24 weeks, can be less" from the director's pool): on the one roll a week the
      // bad side deals on an open week at pb = 0.8 x 0.3 / 0.95 and its 2-week spacing shuts the next week, so bad events come at pb / (1 + pb)
      // and the escape at that x w / (W0 + w) (W0 the other bad types, Market Closed out of its halt weeks): 1 in 24 at w = 7 (D-1129's
      // 6.26 was the two rolls' with their none weight; D-1127's 4.85 left the spacing out). Its own 4-week target rule makes it rarer ("can
      // be less"). moodBad and moodGood: the mood side's one type each (its own side, so their weight is never weighed against another)
      // D-1103 point 946: the need events split, the total kept: the mild pair (×1.5, ×0.5) 4, the strong (×2, free) 2 (Claude's numbers)
      bad: { outputMild: 8, needDrain: 2, needDrainMild: 4, marketBad: 4, outputStrong: 3, regionBad: 3, bloodMoon: 1.5, dreadFog: 1, outputHuge: 1.125, outputDisaster: 0.258, escape: 7, moodBad: 1 },
      good: { outputMild: 8, needFree: 2, needFreeMild: 4, outputStrong: 3, regionBoon: 3, freeGoods: 3, freeTicket: 3.5, refugees: 2, freeTicketRare: 1.313, freeTicketTop: 0.492, outputHuge: 1.125, moodGood: 1 },
    } as Record<'bad' | 'good', Record<string, number>>, // D-0406's weights; D-1129: the new shapes and the escape derived (above)
    // D-0406: heavier events come later (default: from the first deal). D-1129 (R110): a gate 10 weeks a star from the two gates with a star
    // (the 2★ strong output at week 10, the 2½★ Blood Moon at 15): -100% and +100% (3★) from week 20, the 4½★ catastrophe from 35 (was 15,
    // 20, 15: D-1126's placeholders); Refugees (2★, new in D-1126) from week 10 (E-0410). Dread Fog's 20 and the free tickets' none are D-0406's
    // own (Dread Fog's 2★ star, D-1126's, sits off the line; the free recruit had no gate)
    minWeek: { bad: { outputStrong: 10, bloodMoon: 15, dreadFog: 20, outputHuge: 20, outputDisaster: 35 }, good: { outputStrong: 10, outputHuge: 20, refugees: 10 } } as Record<'bad' | 'good', Record<string, number>>,
    scariness: { outputMild: 0, needDrain: 0, needDrainMild: 0, marketBad: 0, regionBad: 0, outputStrong: 1, bloodMoon: 2, dreadFog: 2, outputHuge: 2, outputDisaster: 3 } as Record<string, number>, // sketch: a bad type's scariness tier
    scarinessWeightCurve: [1, 1, 1, 1], // sketch: a bad type's weight factor by scariness tier (the balancer's "how scary" knob)
    // magnitudes (D-0406 families; D-1103 point 478)
    mild: 0.1,               // Output down/up, mild: ±10% of the building's goods
    strong: 0.5,             // Output down/up, strong: ±50%
    huge: 1,                 // D-1103 point 478: −100% and +100% (3★); the 4½★ catastrophe −100% ...
    disasterWeeks: 4,        //   ... for 4 weeks (point 478)
    overStar: 4,             // D-1103 point 1527 (the designer: "when a crazy even tis over, there should be a news about it plus merc commenting. eg most 4* and 5* events"): an event of this star or more whose condition ran more than a week is news the week it ends, with a comment
    drainMult: 2,            // Need Drain: the need's baskets draw ×2
    drainMild: 1.5,          // D-1103 point 946: the mild Need Drain, ×1.5 (the designer: "50% more")
    saveMild: 0.5,           // D-1103 point 946: the mild saving, ×0.5 (the designer: "instead of free drink, 50% less drink")
    // Blood Moon: foes +40%, rewards +40% (point 478: its extra foe cut; a danger that strengthens foes raises the rewards by the same share).
    // D-1129 (balance.md R117): a condition's "foes +x" is the fight's budget +x, its foes' HP (R95), the hits unchanged (fight/index.ts makeFoes),
    // so the rewards +x keep the pay a budget (R96); HP and hits both made it x (1 + x)² the threat (R101) for x (1 + x) the pay
    bloodMoon: 0.4,
    dreadFogHp: 0.5,         // Dread Fog: the squad starts a quest at this share of its HP ...
    dreadFogRewards: 1, // balance-numbers.md "events": R117, rewards +(1 / dreadFogHp - 1): half HP is x 2 the threat (R101: HP x damage), so x 2 the pay a budget keeps the share (D-1129); was 0.3
    regionFoes: 0.25,        // D-1126 (the Event list): a regional danger, foes +25%, rewards +25% on its region's quests (Foul Weather's 25%)
    regionGold: 0.25,        // D-1126 (the Event list): a regional boon, gold +25% on its region's quests (Favourable Omens' 25%)
    // D-1103 point 478: the Windfall Cart's goods are worth "about one or two mercs' WP a week", rolled; D-1131 (point 505): a merc's WP as the
    // Core Balancing Table reads it, base WP x (1 + the row's Effectiveness, P.contracts.effTarget) at the board's world level (was base WP at
    // the raw Prestige rungs' level, a third to a half of it)
    windfallMercs: [1, 2],
    refugees: [2, 3],        // D-1126 (the Event list): Refugees bring 2 or 3 free recruits, at the easy quests' star odds ("low-star")
    // D-1103 point 478: the rarer free tickets: their star at the odds of this many difficulties above the board's hardest open one (the
    // plain ticket's, D-1101 point 3), from this Prestige tier (P.quest.tierStart of the world level from the rungs: "mid" and "high" Prestige)
    ticketSteps: { rare: 1, top: 2 }, // D-1126: Claude's placeholder, no formula
    ticketTier: { rare: 2, top: 3 },  // D-1126: Claude's placeholder, no formula
    embassyFavour: 10,       // D-1103 point 478: The Embassy Opens gives +10 favour with the faction of the race most of the mercs are
    reviewLines: 5,          // D-1126 (point 469): "Year N in review", the year's rarest memories on the new year's front page, this many (display only, Claude's)
    // D-1127 (point 494): company mood, minor headlines "about one every 4-6 weeks, good and bad evenly"; D-1153: its 1 in 5 is the one
    // roll's mood side (sides.mood), good or bad at even odds, then an event by fit
    mood: { goodShare: 0.5 },
  },

  // ------------------------------------------------------------ D-1127: threats (D-1103 points 481-487; the Events page "Threats")
  threats: {
    // D-1153 (D-1103 point 637, the designer: "raids should only happen from T2 OR if you have negative favor. early raids too
    // devasataing", then "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs"): the bandits' clock
    // runs only while the Prestige held reaches this, or while any faction's favour is below 0 (was point 487's third Prestige rung, about
    // week 10). The Core Balancing Table holds 73 at Lv 6
    raidFromHeld: 83, // balance-numbers.md "events": R114, the Prestige held on the table at Lv 6, the T1 peak (D-1103 point 637, D-1153); was 73
    raidEvery: [15, 21],     // D-1103 point 1257 (the designer: "raiders at the gate is a little too often. pls increase time btween it by 50%"): 1.5x point 515's 10-14 (was point 487's 6-8): then a raid every 15-21 weeks (rolled), on the bandits' own clock
    raidWeeks: 4,            // point 486: a raid's card is due in about 4 weeks (it stands this many weeks, its first one counted)
    // point 501 (D-1131): a raid (and a debtor's) sits at the world level, at the board's top open difficulty (the nightmare aside), the bandits' raid at most medium (point 1513); point
    // 486's level above the world is dropped
    // left or lost, the raiders take this many times the raid's pay in gold, never units or buildings (was point 486's 2-3x, rolled); point
    // 515: all of it, into debt when the gold held is short (D-1127's "never into debt" dropped); D-1166 reverses it: never into debt, Raided at raidedShort instead
    raidTake: 1.4, // the designer's target: D-1103 point 638, D-1153 ("losing a raid should be 2x its pay"); point 2109 ("raids should take about 30% less gold"): 0.7 x 2
    // D-1166 (the designer: "failed raid should NOT put the company at debt -- if company has less gold that it would have taken, it just
    // increase the raided debuff from -10 morale to -20"): a company short of the take loses what it holds and is Raided at these points
    // D-1103 point 2108 (the designer: "the amount of morale lost from receiving an attack without enough gold to be higher by 100%, but it
    // is decreased proportional to the amount of gold they took from you"): −40 when nothing is taken, less the larger the share of the
    // take they got, down to the ordinary Raided (−10) at the full take (raidedPoints)
    raidedShort: -40,
    // point 487 ("on average maybe one raid every 18 weeks"): a faction at or below -10 rolls this chance a week, none while its own card
    // stands; left to its deadline the card blocks raidWeeks - 1 weeks, so the mean gap is 1 / p + 3 = 18 at p = 1 / 15 (D-1129, balance.md
    // R113; was 1 / 18, a debtor every 21 weeks)
    debtChance: 1 / 15,
    escapeWeeks: 3,          // point 487: the escape attempt's card is due in 2-3 weeks (Claude's pick 3)
    escapeGap: 36,           // D-1103 point 1089 (the designer: "prisoner escape attempt should be rarer, at most once per 36 weeks"): no escape drawn within this many weeks of the last
    escapeChance: 1 / 24,    // point 487 ("1 every 24 weeks, can be less"): with the gap over, the chance a week on the threats' own clock (threats.ts weekThreat; D-1103 point 1790)
    // D-1103 points 1240, 1790 (the designer: "each building should have a similar upgrade, each extending the gap between escapes by 12 weeks. so at
    // max upgrades ites +36 weeks"): one T3 special in each Control building; each running adds addWeeks to escapeGap (36 -> 72 with all three)
    escapeLocks: { tier: 3, addWeeks: 12, at: { 'Torture Chamber': 'Iron Locks', 'Pillory Hall': 'Leg Irons', Watchtower: 'Night Patrols' } as Record<string, string> },
    // with the old director (P.events.list off) the escape's weight is P.events.weights.bad.escape (its pool, point 487)
  },
  // D-1127 (point 492): merc moments. A pair moment is D-1123's interaction (relations); one a week is the paper's moment of the week.
  // Solo moments: "1 in 3 a week, a merc not again within 6 weeks, ±3 Morale" (the moodlets in P.moodlets.kinds)
  moments: {
    soloChance: 1 / 3,
    soloGapWeeks: 6,
    homesickWeeks: 12,       // the Event list: Homesick, "the only one of their race, 12 weeks or more in the company"
  },

  // ------------------------------------------------------------ the week (loop.md)
  week: {
    maxStepsPerWeek: 5000,   // sketch: auto-player guard against a stuck week
  },

  // ------------------------------------------------------------ base: work points, goods, building mods, costs (base.md; balance.md §3)
  base: {
    wpToGold: 10,            // balance.md "Peg": 1 WP = 10 gold (D-0302, D-0321)
    wpBase: 1,               // balance.md / D-0302: W = wpBase + wpPerLevel × (skill − 1)
    wpPerLevel: 0.5, // balance-numbers.md "key-table": base WP = 1 + INCREMENT x (skill - 1), the key table's increment (D-1051); was 1
    // D-0760 (the designer: "most morale buildings should start unlocking theri worker slot when you reach tier 2 on them"; the tiers the
    // balancer's, D-0771): the tier at which a building's worker place opens (below it, no place; every other building: tier 1). The Morale
    // buildings; D-0780 (the designer: "market trader slot should be unlocked later"): the Market's Trader, below it the no-Trader stall.
    // The Infirmary's Patient beds are not worker places: they open with its tier-1 Patient beds upgrade (D-0799). The Torture Chamber keeps its tier-1 Thrall master place.
    // D-1066 (the designer: "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..."; T5 not made yet, so T4): the tier whose one
    // price an unlimited Job's slot copy k (0-based) costs; every further copy the last
    slotCopyTiers: [1, 1, 1, 2, 2, 3, 3, 4, 4] as number[],
    placeTier: { 'Mess Hall': 2, Tavern: 2, Bathhouse: 2, Laundry: 2, Infirmary: 2, 'Common Room': 2, Dormitory: 2 } as Record<string, number>, // D-1122: the Market's Trader is gone (D-1103 point 356); D-1136: the Dormitory's Maid (point 542) opens as every Morale building's staff place
    // D-0790 (the designer: "add song of syx style of resource "decay", including gold (inflation decay), with perishable decaying more ...
    // it should be very small so its not noticable early game but becomes more noticable at end game"): a week's share of the stock lost
    // (perishable: GoodDef.perishable, the food and drink) and of the gold held (rounded down; a debt does not decay). First values, the balancer's
    decay: { gold: 0.023, goods: 0.00575, perishable: 0.0345 }, // D-0968 point 5: x1.15 to compensate for the Warehouse (a bare one holds them; tier 2 brings back 2% / 0.5% / 3%). D-0850 was D-0850 (the designer: "actually make it to 3% perishable, 2% gold, 0.5% non perishable."; a trial); E-0350 (D-0792): 1% / 1% / 3% -> 0.75% / 0.25% / 1%: at the first values goods decay took 30% of the goods made in wk 1-30 and hard's shown odds fell 34.5% against 53.7% with no decay (the Morale goods it ate)
    // D-0790 ("a repeatble -10% decay up to max 80% or something (but its endgame!!!!)"): one repeatable node at the Market's tier 4, each
    // level slows all decay by `perLevel` (rates × (1 − perLevel × levels)); level k (from 0) costs the tier-4 other node's goods and gold ×
    // growth^k and its Prestige + k
    // D-0968 point 6: Guild Vaults moves to the Warehouse; each level adds perLevel to the Warehouse's effectiveness E (every rate x 1/E)
    decaySlow: { building: 'Warehouse', label: 'Guild Vaults', perLevel: 0.1, levels: 8, growth: 1.5 },
    needStanding: 0, // balance-numbers.md "morale": Morale IS the WP spent on it, so an empty Morale building gives none; was 1
    // building mods (D-0302; balance.md "Work output"): they add up, then multiply the workers' sum. D-0639, D-0643: the toggles carry the bulk
    // balance-numbers.md "The target split over the sources": a tier step +10% each, T1 to T4 (the T1 step is a building's Fittings
    // upgrade, tree.ts STEP1_NODE; 10 / 20 / 30 / 40% by tier). Was 0.05 on T2-T4 (D-0643). (D-1178: the Forge, which kept its own, is gone)
    tierStepMod: 0.1,
    // D-1103 point 1834 (the designer: "change it so each building has a worker cap of 5. -- this is because with more than 5 it doesnt fit well
    // (in the aniation)"): an unlimited worker Job stops at this many places. The Control buildings keep theirs: a thrall company needs
    // about 11 Thrall masters at Lv 21, and past three posts they are drawn behind a thrall (point 1448)
    workerCap: 5,
    // D-1023, D-1024: a running toggle's NET Effectiveness by its step's tier T2 / T3 / T4 (its own tier the lowest step, each step up
    // +10%; one step a tier, raised with the -/+ bar once the building's supplies upgrade of that tier is bought, tree.ts TOGGLE_LIFT).
    // It SHOWS and adds toggleShown x its net (+50 / 70 / 90%) and draws goods worth its net x the building's base WP a week
    // (wp.ts toggleUnits), so it pays 2x its input (D-0302). Was toggleMod 0.25 and toggleInputShare 0.5 on WP x efficiency
    toggleNet: [0.25, 0.35, 0.45], // balance-numbers.md "effectiveness": a toggle's net by its step's tier (D-1023, D-1024); was [0.25, 0.375, 0.5]
    toggleShown: 2,
    // D-1103 point 1014: the War Room and the Contracts Office have no toggles (only buildings with workers do; the Broker's Hall's are point 1823's), so no W
    // of their own (was officeW, brokerW, the War Room's squad's base WP); their pay reads rowPay (params rowPay)
    // D-1022, balance-numbers.md "Every source of Effectiveness" (the designer: "it should scale not linearly with the stars", "15% cap
    // for relic is kidan low."): a building relic adds relicModByStar by its slot score (D-1046), no cap. Placeholders for the
    // balancer, who sizes both to the building relic's share of the split (2.3 / 15 / 38% at Lv 11 / 16 / 21): here 5 points give 38%
    // worker mods (D-0298, D-0302, D-0320): they add up
    diligentMod: 0.1,        // D-0298: Diligent +10% home output
    lazyMod: -0.1,           // D-0298: Lazy −10% home output
    wantedTraitMod: 0.1,     // base.md Open details / balance.md: a wanted trait +10%
    // D-0930 (E-0368): a good's value rises this share a processing step in its longest chain (goodValue = frame x (1 + p)^depth); the
    // designer: "they are theoretically "harder" to produce so worth a bit more but still balanced"; each step of work then adds
    // 1.1 WP of value a WP, never less than 1 (D-0915)
    durableRate: 1,          // E-0353 (D-0806): 0.25 -> 1: a durable draws its tier's budget like any item, so switching one on never lowers the basket (at 0.25 seven durables cut it 0.022 to 0.052 WP)
    durableGoods: ['woodenware', 'pottery', 'glassware', 'iron tools', 'steel tools'], // balance.md / base.md Open details
    // build and upgrade costs (balance.md "Build and upgrade costs"): [WP of materials, gold]; D-1165: `half` by the node's half-tier T1, T1.5 … T4.5
    // (base/tree.ts nodeHalf), `slot` (a capped worker slot) by its tier, `slotCopy` an unlimited Job's ladder, `tierStep` the step's peak row
    // E-0039 r2: from T2 up, about 0.6–0.75 × the goods (goods walled 50–80% of blocked weeks while gold piled to 7k–27k;
    // more gold as well made gold the wall in 50–85%)
    // E-0039 r7: tier-2 wood 4 / 4 / 2 / 1.5 → 3 / 3 / 1.5 / 1 (playtest 5: wood the wall all game, one laborer making most of
    // it; the bench bought 20–25 wood a decade at the stall in weeks 21–40); moving it to gold instead made gold the wall in 53–84%
    cost: {
      half: [[0.8, 15], [1.1, 21], [3, 59], [4.3, 86], [7.8, 155], [10.2, 203], [28.1, 422], [39.9, 599]], // T4's and T4.5's gold x 0.75: a quarter is left for the gold levels (D-1103 point 3034; were 562, 799); balance-numbers.md "prices": D-1165 (D-1103 point 662): one price a half-tier T1 to T4.5, the key table's at the half's middle week (point 669: a half lasts as long as its purchases take; rows 4 / 5.72 / 7.37 / 9.87 / 12.16 / 14.66 / 17.35 / 19.67, lerp between), goods included ([WP of materials, gold], split as a tier's price)
      tierStep: [[1.1, 23], [5.1, 102], [12.3, 246]], // balance-numbers.md "prices": D-1103 point 620: a tier step at its tier's peak row's price (Lv 6 / 11 / 16), between the tier prices (index 0: the T1 -> T2 step); was [[1.1, 23], [5.2, 103], [16.5, 329]]
      // D-1066: an unlimited Job's slot copy k (see base.slotCopyTiers): the key table's price at Lv 2 / 3 / 6 / 7 / 11 / 12 / 16 / 17 / 21
      slotCopy: [[0.1, 3], [0.6, 12], [1.1, 23], [2.8, 56], [5.1, 102], [7.6, 153], [12.3, 246], [26.5, 398], [47.5, 713]] as [number, number][], // T4's gold x 0.75 (D-1103 point 3034); balance-numbers.md "prices": D-1066 ("T1 early, T1 mid, T1 late, ..."): the key table's price at Lv 1 / 3 / 6 / 7 / 11 / 12 / 16 / 17 / 21 ([WP of materials, gold], split as a tier's price)
      // D-1103 point 930 ("dorm prices go progressively up instead of on ladders"): room k of the Dormitory or Prison (base.housing), D-1066's way
      room: [[0.3, 7], [0.9, 19], [3.3, 65], [4.4, 88], [7.6, 153], [9.3, 186], [26.5, 531], [36.2, 723], [47.5, 951]] as [number, number][], // balance-numbers.md "manpower": D-1103 point 930 ("dorm prices go progressively up instead of on ladders", D-1066's way): room k (a hold slot of base.housing.beds) at the key table's price at the level the manpower row first passes its beds, Lv 2 / 5 / 8 / 10 / 12 / 14 / 17 / 19 / 21, the last for every further room ([WP of materials, gold], split as a tier's price; x base.housing.price)
      slot: [[0.6, 12], [3.7, 75], [9.3, 186], [36.2, 542]], // T4's gold x 0.75 (D-1103 point 3034); balance-numbers.md "prices": one price a tier, the key table's at the tier's middle row (a worker slot keeps its own ladder, D-1066, D-1165); was [[0.6, 12], [3.8, 76], [12.5, 249], [74.7, 1494]]
    } as Record<string, [number, number][]>,
    // D-1136 (FT-048): the build materials moved to the page (production-chains DEFAULT.materialLines, data costMaterials): by line and half-tier (D-1165), every one required
    // D-0491, D-0549, D-1018: the gold level, the one endless sink: +pct a level, gold compounding. A production building has one per good it
    // makes (+pct to that good's tiles; the code's "boost", tiles.ts boostMods); every other building with toggles one for the building, gold
    // alone (D-1103 points 1635, 3025). A good's levels past freePct also hold Prestige (tree.ts boostPrestige; point 3033)
    goldBranch: {
      fromTier: 4, // balance-numbers.md "effectiveness": gold levels open in T4 only
      pct: 0.1, // balance-numbers.md "effectiveness": a gold level (D-1023); was +5%, D-0549): a good's tiles (production) or the building's mods (rules.ts buildingMods)
      freePct: 0.55, // balance-numbers.md "effectiveness": the gold levels' share of the Lv 21 row: up to it a production level holds no Prestige (D-1103 point 3033)
      baseGold: 10, // balance-numbers.md "effectiveness": a production good's first gold level: what T4's gold pays for the row's levels on every good (D-1103 point 3034); was 1085
      buildingGold: 74, // balance-numbers.md "effectiveness": a whole building's first gold level: a good's x the goods a production building makes (D-1103 point 3034); was 1085
      growth: 1.5, // balance-numbers.md "effectiveness": each next gold level
      prestigeCap: 5,        // a Prestige building's levels are capped at this many a named step it stands at (Build counts as the first; the 2026-11-09 brief's settled lean)
    },
    // D-0549: every gatherer and workshop has tiles the workers' Base WP fills (tiles.ts); placeholders for the balancer
    tile: {
      start: 2,              // tiles a production building has when built (designer 2026-11-13, D-0555: "should start with only 2 unlocked i think, three is weird")
      // D-1066 (the designer: "for tile i suggest non exponential / derived price, just a base plus linear increase, basically formality
      // price. othewrise it RESTRICTS playstyle that wants to hyper focus on a certain gods"; "but shouldn't be too cheap either"): a
      // building's bought tile k (0-based) costs goldBase + goldStep x k gold
      goldBase: 10, goldStep: 1,
      // was gold: [25, 25, 78, 78, 592, 592, 592, 3561, 3561], // balance-numbers.md "misc": one table by the bought tile's index k: the intended tile price of the tier of the level where a producer first works tile k (the tiles a level asks cost T1's share of a level's purchases at each tier's middle); past the table its last entry (D-1062); was [25, 25, 58, 58, 436, 436, 436, 2742, 2742]
      // D-0552 (the designer: "add minimum skill requirement for some goods"), redone by D-1164 (the designer: "just redo the level
      // requirements from scratch"): the Job skill level a good's tiles need, by the good's tier (T1-T4): none at T1 (so a fresh worker
      // levels on it); D-1167 (D-1103 point 671): the designer's numbers, T2 3, T3 6, T4 10 (were D-1164's tier-before peaks 6, 11, 16);
      // under the star cap every star reaches T4 since D-1103 point 1596 (2 a star + 10: 1★ 12; was 4 a star + 1: T3 from 1.5★, T4 from 2.5★) (tunables SKILL_GATE)
      gateByTier: [1, 3, 6, 10],
      // D-1103 point 1224 (the designer: "ok autotile should be a building's own upgrades, each costing 100 unlocked at T2. another autotile is
      // unlocked at T4"): each production building's own Auto tiles (at its tier 2: the Manual/Auto switch and the recipe checklist) and
      // Auto tiles II (at its tier 4: each good's lower limit and priority), gold only; II (the designer: "autotiles 2 should be priced at
      // like 1000?") 1000. Was one global Research node at 120 gold (D-0549; balance-numbers.md "prices": one T2 purchase)
      autoGold: [100, 1000] as number[],
      autoTier: [2, 4] as number[],
      autoPrioMax: 3, // D-1103 point 1224 (Claude's pick): a good's Auto priority runs 1 (the default) to 3
    },
    thrallHousing: 0.5,      // D-0810, D-0813, D-0843 (was 0.75, D-0816): a thrall takes this much of the overall manpower limit (a merc 1), so a Thrall master and his four thralls take three; captives in the pens take none
    targetStepWp: 40,        // D-0324 (Claude's reading): the listed "make until" choice raises a target by 40 WP of the good (40 wood, 10 iron)
    // balance.md: a building's Build node tier is its intro tier: the tier of its starting good by default (need, Prestige and
    // quest buildings 1); these are the stated exceptions.
    buildTier: {
      // D-1103 points 526, 547, 548 (D-1136): every production building opens at T1 (the Mage Tower too, D-1103 point 1132), as its card's `opens` says (tree.ts buildTier); the Smithy and the Shrine were 3 (D-1009)
      // D-1103 point 311: the Warehouse is tier 1 (was 2, D-0968), so the items a quest brings home can be used from the start
      // D-0574: the Icehouse, Pyre and Ritual Site merged into the Laboratory (the Mage Tower since D-1103 point 1133)
      // D-1170 (D-1103 point 678, the designer: "captive buildings all of them should be dropped down to T1." / "except training pit"): the
      // Prison, Torture Chamber, Captive Yard, Thrall Mess, Discipline Yard and Captive Market open at T1 (were 2; D-1068's Captive Market at
      // the tier-2 price); the Training Pit stays 2; the Broker's Hall keeps its card's T2 (D-1160; T1 by D-1103 point 772, T2 again 2026-12-17)
      Embassy: 2, // D-1122 (D-1103 point 364): a T2 building, priced as the other T2 buildings
      'Training Ground': 2, // D-0409: builds with goods and gold only (the research holds the Prestige); D-1103 point 772: the Training Pit at T1 (was 2); D-1103 point 1435 (the designer: "wait why is colosseum a T2 building?", "yup go"): the Colosseum at T1, as every other Prestige building (was 2, from the first build, no ruling)
      // D-0644: the Contracts Office builds at tier 1 (was 2: 3 wood + 120 g; now 2 wood + 25 g): it opens small and its tier steps carry the cost
      // E-0043 r8b: the Market builds at tier 1 (was 2: 3 WP + 120 g), the early bridge from gold to goods (E-0042: tier-1 wood
      // walled weeks 5–13 while 472 g sat idle until the Market came in week 13)
    } as Record<string, number>,
    // D-1200 (D-1103 point 830, BT-023): housing is hold slots of beds: a Dormitory (Prison) slot holds `beds` beds (cells); the
    // building comes with one slot; another slot costs `price` x a room's price (the designer: "roughly the same as the current
    // \"build new room\" multiplied by 4"); D-1103 point 930: a room's price rises room by room (cost.room, was the band's one price);
    // the bands every `band` slots (12 beds, "ceiling" it) are the tier gate, each band opened by the next tier step: T1 holds 12 beds,
    // T4 48. Claude's numbers (4 beds, a band of 3 slots); was dormRooms and cells [3, 10, 20, 30, 40] (D-1161: rooms at build, then the
    // bands of ten). `gold`: D-1103 point 933, the designer's prices of the slots bought, in order, the last for every further one ("ok make
    // it like: 12, 100, 200, 400, 800, 1600, 10k, 20k each after"; were cost.room x price 4, the first Dormitory one x 0.25 (point 929), and
    // past the top tier's 48 beds x2 a slot (D-0809 point 3, gone)); a slot's materials keep cost.room's share of its price. Point 937, the
    // designer: "second dormitory upgrade should be discounted by 50%. so 50 gold and 2.5 wood": the second slot bought 50 (was 100)
    // D-1103 point 1535 (the designer: "pls drastically reduce new dormitory/prison prices -- they should NOT scale. we have manpower now, so
    // manpower should be the main gate for people, not rooms. reason: otherwise it benefits the companies that are balanced between thralsl
    // and mercs" / "just make them like dig cost, scale linearly"): the k-th slot bought costs step x k gold, as a hold slot's dig (hold.first);
    // was gold [12, 50, 200, 400, 800, 1600, 10000, 20000]
    // D-1103 point 1538 (the designer, 2026-12-10, point 1348: "i think we can drop the increase consumption toggle/upgrades since they are roughly
    // equal alr"; 2026-12-14: "why does tavern still have \"second servings\" i thought we disabled that?" / "all still have second servings? i
    // thought we disabled that since all needs are now equal?"): no Second / Fine / Lavish servings on any need building; every good is
    // served at its own tier (base/week levelCap 1)
    servings: false,
    housing: { beds: 4, band: 3, step: 10 },
  },

  // ------------------------------------------------------------ the hold (D-1200, D-1206; base/hold.ts)
  // 5 columns, the ground and 10 floors up, 10 dug down (D-1103 points 1059, 1439, 2840; D-1206 had ~30 buildings on six floors); a slot costs
  // `first` x its floors from the ground, mirrored up and down
  hold: {
    cols: 5, low: -10, high: 10, // D-1103 point 2840 (the designer: "make it 10 up 10 down"); was -8 / 8, point 1439 (the designer: "add three more upper floors and three more basement, still not enough space for all buildings"); was -5 / 5 (point 1059), -3 / 3 (point 951)
    first: 10,               // D-1103 point 1059 (the designer: "it should be 10 20 30 40 50 etc. toherwise thrall builds are at disadvatnage"): a slot costs this x its floors from the ground, up or down (was point 928's doubling)
  },

  // ------------------------------------------------------------ Morale and Terror (base.md, D-0291, D-0300; balance.md "Mercs", "Baskets")
  morale: {
    // D-0927 (supersedes D-0830, the split basket and basketQ 0.15): each item a unit gets draws its tier's X WP a week, whatever else is on
    // D-0789 (designer: "it cant be the same consumption as say boots consumption since boots is way harder to create"), D-0791 (E-0350):
    // an item draws its tier's WP budget of its good: its basket share x itemWp[tier] / goodValue(good) units (the value toggles divide by),
    // so a cheap good is drawn in bulk and a dear one sparingly for the same points (Washing 0.15 -> 0.375 water, Boots 0.15 -> 0.075 alone).
    // The budget is today's mean value of each tier's consumed item goods (1.08 / 2.48 / 5.35 / 13.95): total demand within 4% at wk 20 / 60 / 120
    // E-0353 (D-0806, D-0800 point 4): 1 / 2.5 / 5.5 / 14 -> 1 / 1.5 / 3.5 / 7 inside the split basket, so a Morale point's weekly cost rises
    // from tier 2 to tier 4 (0.031 / 0.024 / 0.039 WP a point with every item to the tier on -> 0.014 / 0.017 / 0.020) and the full tier-4
    // basket (5.68 -> 3.46 WP a merc-week) is what a top home worker makes net of wage at week 211-240 (6.1 WP, 26 g)
    // D-0927, D-0928 (E-0368 paper-x.ts): itemWp is X, the WP a week ONE item draws (units = X / goodValue), whatever else is on; was a
    // share of the split basket (basketQ 0.15 x 1 / 1.5 / 3.5 / 7 over the items on). D-0929, D-0931: a good raised to tier T draws X[T]
    // and gives tier T's points. D-0936: a Morale point's price is fixed, X[T] = c x T (the climb lives in forLevel below). E-0368 x3:
    // at c 0.018 Morale was too cheap to bind (mean Morale 87 at week 120 against 14 for the mean merc's Lv 11; Morale-walled 8%, at the
    // gate 17-22%, both under their windows) -> c 0.025: every need to tier 1 / 2 / 3 / 4 is 0.13 / 0.93 / 2.13 / 3.83 WP a merc-week
    // D-0546 (designer 2026-11-11: "it should give negative morale when unfulfilled"): the Morale a merc loses for each basic need its
    // week leaves unmet: Food when it gives no Food Morale (D-0307, D-0456 item 2: the ration alone included, as before), the others
    // when the merc got none of their goods (a ration drawn counts as met, D-0451). Medicine is not listed (no penalty).
    unmetPenalty: { Food: 1.9, Drink: 1.9, Hygiene: 0.95, Clothing: 0.95 } as Record<string, number>, // balance-numbers.md "misc": UNMET_ITEMS of a tier-1 item's Morale (D-0546); was { Food: 2.01, Drink: 2.01, Hygiene: 1.01, Clothing: 1.01 }
    cellRelicPerPoint: 1.15, // balance-numbers.md "misc": 5% of Lv 16's Terror for its 3★ anchor relic, the Morale mod a star on a thrall, as Terror (D-1238); was 1.18
    roomRelicPerPoint: 1.4, // balance-numbers.md "misc": 5% of Lv 16's Morale for its 3★ anchor relic, the Morale mod a star (D-1238: reuses the held relic's Morale rule, D-1179); was 1.48
    // balance.md: Morale needed to reach level L (index L). Every need through T1/2/3/4 ≈ Lv 9/14/18/20 (D-0300). Terror uses it too.
    // E-0039 r3: Lv 10–13 smoothed (12/18/25/34 → 8/14/21/31): the first tier-2 items now lift a level, where 5 → 12 was a
    // cliff the top fighter sat at for weeks (playtest 2); the anchors (Lv 9 / 14 / 18 / 20, D-0300) stay
    // BT-002 (E-0101): Lv 2 stays an early success (Food served: 0), Lv 3 / 4 / 5-8 now take a deliberate improvement (was 1 / 1 / 1.5 / 2 / 3 / 4: the first Mess Hall alone, about 1.4, carried a merc to Lv 4);
    // one more need's tier-1 item adds about 1.4, so a second need building answers Lv 4, three T1 needs Lv 7, all six T1 needs the Lv 9 anchor;
    // E-0102 (BT-002): Lv 10-13 steps 11 / 18 / 26 / 36 -> 12 / 21 / 30 / 41 and Lv 15-17 58 / 71 / 84 -> 60 / 73 / 87 (the Morale-walled share sat at 8-9% of mercs with the Farm fix, the line is 10-40%; anchors Lv 9, 14, 18 stay)
    // Lv 10-13 / 15-17 most of the way back toward E-0039 r3's 12 / 18 / 25 / 34 (8 / 14 / 21 / 31 left the Morale-walled share at 7-9% of mercs, the line is 10-40%); the anchors (Lv 9, 14, 18, 20) stay
    // D-0526 (E-0183, Fable's lever): Lv 10-13 12 / 21 / 30 / 41 -> 18 / 27 / 35 / 42 (the Morale gate sat at 15-20% in weeks 31-90, aim 25-40; Morale supported ~3 levels over the mean level); anchors Lv 9 and 14 stay
    // D-0936 (E-0368): the requirement climbs instead of the price: from Lv 7 each level needs about 1.36x the last (Lv 9 7.6, Lv 14 35,
    // Lv 18 119, Lv 20 220; the Lv 19 -> 20 step, 58, is 100x the Lv 4 -> 5 one); every need through tier 1 / 2 / 3 / 4 with its service
    // supports about Lv 9 / 14 / 17 / 19 (D-0300's anchors, the top a level lower), and Lv 20 needs goods raised on their bars (D-0931).
    // Lv 3-6 keep BT-002's 1.5 / 2.5 / 3 / 3.5. Was 4 / 4.5 / 5 at Lv 7-9, 18 / 27 / 35 / 42 / 44 at Lv 10-14, 60 / 73 / 87 / 95 / 125 / 165
    // E-0368 x3: the 1.36x-a-level curve left Lv 10-15 too cheap (Morale 31 / 87 at weeks 60 / 120 for a mean Lv 8 / 11): the middle
    // rises toward main's and past it, the top keeps 220 (the Lv 19 -> 20 step, 60, is 120x the Lv 4 -> 5 one and 9x the Lv 9 -> 10 one)
    // E-0368 x5: at the gate 21-24% and Morale-walled 9% (windows 25-40%, 10-40%): Lv 10-17 up about 15%
    forLevel: [0, 0, 3, 6, 9, 12, 15, 19, 25, 31, 38, 45, 52, 59, 66, 74, 84, 96, 111, 130, 150, 172], // balance-numbers.md "morale": the Morale to reach L = the greatest convex minorant of 10 x what a merc on the row below gets on the walkthrough less one everyday moodlet's Morale at its level (at most 2: the leeway, D-1103 point 504; D-1132) (Lv 1 at 0), floored, its steps never shrinking (D-1057)
    traitMorale: { Diligent: -1, Lazy: 1, Depressive: -2, Pessimist: -1, Optimist: 1, Sanguine: 2, Avatar: 2 } as Record<string, number>, // balance-numbers.md "misc": the traits' old Morale points (D-0298); a point is morale.traitShare of the Morale to reach the merc's next level (D-1054)
    pointsPerWp: 10, // balance-numbers.md "morale": Morale and Terror ARE WP, shown x10: an item's points = 10 x the WP it draws, staff give 10 a WP split over the units served
    levelWp: [0.19, 0.19, 0.19, 0.19], // balance-numbers.md "morale": an item's draw a merc-week, one size at every tier: a merc's Lv 21 Morale goods over every need item (D-1103 point 1348: "Completeness is the goal but ONLy for t21. The 0.3 should be derived from that"); the completeness elsewhere is what the table's goods buy; was [0.201, 0.201, 0.201, 0.201]
    dreadLevelWp: [0.246, 0.246, 0.246, 0.246], // balance-numbers.md "morale": a dread item's draw a thrall-week, every tier a thrall's dread goods at Lv 21 over every dread option (D-1103 point 1348, pegged to the mercs' one size); T = the thrall share z (0.79, D-1103 point 1269) x a merc's Morale goods and wage (D-1064); was [0.256, 0.256, 0.256, 0.256]
    thrallWeight: 0.79, // balance-numbers.md "morale": the thrall share z, derived from company parity (D-1103 point 1269): the lowest of a thrall company's parity with a merc company at Lv 11 / 16 / 21 (0.841 / 0.809 / 0.796), rounded down to the hundredth (point 1337); a thrall's weight in the Morale staff's service, a merc's 1; was 0.78
    traitShare: 0.05, // balance-numbers.md "misc": TRAIT_SHARE, an old point's share of the next level's Morale: D-0298's points on a level step of about 10 (D-1054); was 0.1
    terrorForLevel: [0, 0, 3, 6, 9, 12, 16, 20, 24, 28, 32, 37, 42, 48, 54, 61, 69, 78, 90, 105, 122, 139], // balance-numbers.md "morale": Terror to reach L = the greatest convex minorant of 10 x what a thrall gets on the row below, its dread goods and its share of the Morale staff's service (T; no master's service, D-1063; the staff serve thralls, D-1067), floored, its steps never shrinking (D-1062)
  },

  // ------------------------------------------------------------ D-0426 item 1, D-0449: Food and Drink are requirements (mercs.md "Food and Drink leave", loop.md rule 14; every number a placeholder for the balancer)
  food: {
    fedShare: 0.2, // balance-numbers.md "misc": fed = 1 / the basic needs (data BASIC_NEEDS, five) of the Food (Drink) item (one basic need of the Lv 1 row's five); was 0.53
    leaveAt: 3,              // D-0426, D-0449: 1st short week a Hungry (Thirsty) thought, the week before this one a warning ("will leave next week"), this many short weeks in a row of either need the merc leaves
    leavePerWeek: 1,         // D-0426 (Claude's reading): at most this many leave in one week: the longest streak first, ties the lowest level (the rest stay warned)
    lowWeeks: 3,             // D-1103 point 970 (the designer: "end of week screen should also highlgith goods running out in 3 weeks"; was 2); D-0451, D-0452 (T2 reading, the resource panel): a ration or stock group that this week's change empties in this many weeks or fewer shows as running out (red in the GUI, LOW in the text UI)
  },

  // ------------------------------------------------------------ D-0426 item 2: the calendar (base.md "Calendar"; every number a placeholder for the balancer)
  difficulty: {
    // FT-036, D-1103 point 906 (the designer: "difficulty: just have three, four is too much. each step should lower Morale cost only i think.
    // so for exmaple, Hard (default) is 100%, Normal is 75%, Easy is 50%?" / "morale and terror consumption* basically difficultya ffect needs
    // only" / "difficulty can be LOWERED but not INCREASED"); point 971 built it: the goods a need basket draws × this, the points unchanged
    // point 975 (the designer: "for difficulties: easy is 50%, normal is 75, hard is 95%"): Hard draws 95%; the paper stays at 100%
    needs: { hard: 0.95, normal: 0.75, easy: 0.5 } as Record<string, number>,
    order: ['hard', 'normal', 'easy'] as string[], // hardest first: a setting can move only right
    // D-1103 point 1212 (the designer: "for easy difficulty add +2 starting manpower. for normal add +1. for hard we stay at +0 as now"): added
    // to the manpower limit (prestige.manpower.base) at every rung, so it holds all game; the paper's limit is Hard's
    manpower: { hard: 0, normal: 1, easy: 2 } as Record<string, number>,
  },
  calendar: {
    yearWeeks: 12,           // D-0426 (Claude's proposal): a 12-week year
    startAt: 2,              // D-0426: game week 1 is the year's week 2, so the first winter is weeks 9 to 11 ("around weeks 9 to 11"); stamped into s.calendar at a new game
    seasons: [               // D-0426: four seasons in year order; a `halt` season stops food gathering
      { name: 'Spring', weeks: 3, halt: false }, { name: 'Summer', weeks: 3, halt: false },
      { name: 'Autumn', weeks: 3, halt: false }, { name: 'Winter', weeks: 3, halt: true },
    ],
    haltBuildings: ['Farm'], // D-0426; D-1103 point 1097 ("winter should only block farm food"): in a halt week the Farm makes none of its food goods (stock.ts's Food group); its other goods (flax), the Pasture, the Hunter's Lodge and the Kitchen's cooking from stock go on
    forecastWeeks: 4,        // D-0426 ("forecast from about week 5"): the top bar names the coming halt this many weeks ahead
    winterFoodMult: 2,       // D-0426: the Market's food goods cost this many times their price in a halt week (moot since point 1497: the Market shuts in a halt week)
    marketShut: true,        // D-1103 point 1497 (the designer: "it should close on winters", then "no i think you should implement closing market on winters"): the Market sells nothing in a halt (winter) week
    stockUpWeeks: 4,         // D-1103 point 1520 (the designer: "the week before winter and market close, also add a button to buy enough for winter at market", "restock for 4 weeks i think"): the Stock up button buys this many weeks of what the shut weeks use
    marketShutWarn: 3,       // ... and says it shuts this many weeks ahead (Claude's: a season's length, so the autumn is the stocking season)
    // D-1103 point 1497 (the designer: "add a T4 upgrade for market that makes it open on winter but everything is 2x more expensive"):
    // the Market's T4 special; bought, the stall sells in a halt week at mult x every price (no extra food x2 on top)
    winterStall: { label: 'Winter Stall', tier: 4, mult: 2 },
  },

  // ------------------------------------------------------------ Prestige and research (prestige.md, D-0292, D-0307; balance.md "Prestige")
  prestige: {
    perBuilding: 0,          // D-0363 (BT-001): the blanket per-building Prestige is removed (was 3, balance.md; E-0039 r1: was 2)
    // D-0606 (designer: "the blanket prestige rule should be removed"): no Prestige for an upgrade owned (was perUpgrade 1, balance.md)
    // perRelicStar removed (D-1103 point 1260, the designer: "yes remove it wtf."): a held relic gives no Prestige
    // D-0665, D-0666 (E-0260): a Prestige building's ◆ = buildingPerW × its work (the workers' work × its Effectiveness) + its unique
    // bonus; no division by the Job's places, no flat part a tier (was buildingPerTier 14.5, D-0606), nothing unstaffed (was standingBase 0.1, D-0500)
    // D-1103 point 1826 (the designer: "a worker-less prestige building: each upgrade gives a fixed amount of prestige, nothing else. So that
    // initially you dont start with negative prestige"; ): the Gate's Prestige in all at tiers 1-4 (D-1103 point 2738, the designer: "too OP. should be reduce to 10 20 30 40"; was 10 / 20 / 70 / 230); the ladder
    // and the purchases' holds count it in (tools/balance GATE_PRESTIGE)
    gate: [10, 20, 30, 40],
    buildingPerW: 10, // balance-numbers.md "prestige": Prestige IS WP, shown x10; was 31 (E-0260). The one rate the Prestige side reads
    buildingMaxW: 53.4, // balance-numbers.md "prestige": a staffed Prestige building's work at Lv 21 with every source (the unique bonus's scale); was 55
    // D-0367, D-0426 item 4 (prestige.md "The ladder"): the ladder, the opening's visible goal, an OUTSIDE BONUS (balance.md section 0: "just
    // scale it so the player keeps getting rewarded every few weeks"): a rung about every 3 weeks, its prizes outside the quest budget and
    // the progress pool. Rung 0 pays a `firstStar` recruit Unknown (D-0366, the bait), the rest cycle `cycle`: small rungs a consumable
    // each, every `prize` place one of the big prizes in `prizes` order. No gold or goods rungs.
    ladder: {
      // The rungs, one row each from rung 0: [the Prestige held it needs, the manpower it adds to the limit] (D-0815). The balancer fills it
      // (balance-numbers.md: a rung's step = the Prestige held gained in about 3 weeks; its manpower = the manpower row's growth / the rungs
      // paid). Past the last row the last row's step and manpower repeat. Starting values: the old formula (33 + 10 k + 0.7 k^2, + 16 from
      // rung 1) at the new unit (x 10 / 31, prestige.buildingPerW), 0.4 manpower a rung (D-0847). D-1103 points 1052, 1053: at most +1 a rung, a
      // rung's units spread evenly over the rungs since the last one (the first rungs' run on to the next): derive.mjs spaceManpower
      rungs: [
        [22, 0], [25, 0], [28, 1], [31, 0], [34, 1], [38, 0], [42, 0], [46, 1], [50, 0], [54, 0],
        [59, 1], [64, 0], [70, 0], [76, 1], [82, 0], [88, 0], [94, 1], [101, 0], [108, 0], [115, 1],
        [123, 0], [131, 0], [139, 1], [148, 0], [157, 0], [166, 1], [177, 0], [189, 0], [201, 1], [213, 0],
        [225, 0], [237, 1], [251, 0], [266, 0], [281, 1], [297, 0], [314, 0], [331, 1], [350, 0], [369, 0],
        [389, 1], [412, 0], [435, 0], [458, 1], [485, 0], [512, 0], [539, 1], [568, 0], [597, 0], [626, 1],
        [658, 0], [690, 0], [722, 1], [756, 0], [792, 0], [828, 1], [867, 0], [907, 0], [947, 1], [991, 0],
        [1036, 0], [1082, 1], [1131, 0], [1180, 0], [1230, 1], [1286, 0], [1343, 0], [1400, 1], [1462, 0], [1524, 0],
        [1587, 1], [1659, 0], [1732, 0], [1805, 1], [1886, 0], [1968, 0], [2050, 1], [2140, 0], [2231, 0], [2322, 1],
        [2422, 0], [2523, 0], [2624, 1], [2733, 0], [2843, 0], [2954, 1], [3074, 0], [3195, 0], [3316, 1], [3446, 0],
        [3577, 0], [3708, 1], [3847, 0], [3987, 0], [4128, 1], [4277, 0], [4427, 0], [4577, 1], [4735, 0], [4895, 0],
        [5055, 1], [5383, 0], [5711, 0], [6040, 1], [6369, 0],
      ] as [number, number][],
      recruitRung: 2, // balance-numbers.md "prestige": D-1103 point 1362: the first recruit's own rung (the firstStar recruit Unknown), paid in week 3-4
      firstStar: 5,            // D-1103 point 1537 (the designer: "change the first recruit ticket you get from 4* to 5* from the prestige tier rewrad"); was 4, point 327 (the designer: "the FIRST recruit ticket reward should be a 4*, after that it can decrease again. this is to make player get the early dopamine"); was 3 (D-0366)
      // D-0426 item 4: the n-th prize rung pays prizes[n % 3]. D-1027, D-1178: the first relic prize is a finished relic, the later ones a
      // relic Unknown at the prize's star. A captive pays a recruit while no pens stand (D-0428)
      prizes: ['relic', 'captive', 'recruit'] as ('relic' | 'captive' | 'recruit')[],
      tierGiftSwaps: [[15, 16], [18, 19]] as [number, number][], // D-1103 point 2874 (Claude's): the prestige tiers whose gifts trade places (a 4★ captive and a 4★ relic each), as the tiers' events are written for a captive at 15 and 18, a relic at 16 and 19
      recruitTickets: 2,     // D-1028 ("first two tickets should be both recruits"): the first this many unit tickets the ladder pays are recruits, rung 0's counted (so the first captive prize is a recruit)
      // D-1099 point 4 ("add a few new prestige tiers to smooth out the tiers rewarding loot boxes of various rarties and values ... not too
      // big to break the game at that point"): box rungs, each between ladder rung `after` and the next (its Prestige midway, the main
      // ladder's places unmoved), paying a lootbox of `star` worth `worth` gold, opened at once. PLACEHOLDER worths and places: derived by
      // agent 4 (paper), each pegged to the economy where the paper reaches that rung
      boxes: [{ after: 0, at: 11, star: 1, worth: 9 }, { after: 14, at: 83, star: 2, worth: 68 }, { after: 41, at: 417, star: 3, worth: 307 }, { after: 71, at: 1680, star: 4, worth: 738 }, { after: 103, at: 5292, star: 5, worth: 2853 }] as { after: number; at?: number; star: number; worth: number }[], // balance-numbers.md "loot": D-1099 point 4: a box of each star at the key table's star row (Lv 1 / 6 / 11 / 16 / 21), after the last rung the paper pays by that level's reach, worth a week of progress at that level (D-1099 point 23: the row's progress x WP_TO_GOLD)
      // D-1099 point 25 (the designer: "the ladder keeps only its first two recruit prizes"): every later recruit prize is a lootbox, [rung, star,
      // worth gold]: a week of progress at the level the paper reaches that rung, its star by that level's tier row (D-1099 point 23). Written by the paper
      prizeBoxes: [[10, 1, 56], [19, 2, 68], [28, 2, 197], [37, 2, 263], [46, 3, 307], [55, 3, 500], [64, 3, 638], [73, 4, 738], [82, 4, 1864], [91, 4, 2169], [100, 5, 2853]] as [number, number, number][], // balance-numbers.md "loot": D-1099 points 23, 25: each recruit prize past the first two unit tickets (D-1028) is a box: [rung, star by the landing level's tier row, a week of progress at that level x WP_TO_GOLD]
      // D-1103 point 333 (the designer: "too many healing potions: instead just give more skill XP of various kinds. id suggest ditribution
      // is like 18 healing potions (2 copies of each star), 50 gold, 100 skill XP or something like that"): every consumable rung's reward,
      // [rung, reward]: 'item:kind[:form][:star]' (the loot table's spelling; a specific Skill XP item's skill drawn from the rung's own
      // stream) or 'gold:N'. Written by E-0406 rewards.mts from the proposal (docs/design/prestige-ladder.artifact.html): the raises at the
      // star caps' cusps (best skill at the cusp, Raise any skill a level after; D-1103 point 3's 2★ only as Raise any skill), 12 rare
      // copies at or after their own level, 18 potions (two of each star from the level the weekly quest first deals it), the rest Skill
      // XP, Skill XP, gold (the XP forms in turn, each its star nearest the rung's value; gold the value: 0.876% of the company's week x
      // WP_TO_GOLD, at least 20). Past the table a consumable rung pays the last gold rung's gold.
      // D-1237 (the designer: "make prestige gives out free reroll/exalts at certain leadders, replacing some of the current not exciting
      // rewards"; Claude's pick, taken with "feels good"): every gold rung became an orb, every fifth an exalt, each at the star of the
      // ladder's last "raise your best skill" rung before it (2★ before rung 30)
      // D-1103 point 1149 (the designer: "prestige ladder should give more lootboes instead of gneric rewards", then "All Skill XP"): every Skill XP
      // rung is a lootbox, 'box:<star>:<worth gold>', worth the Skill XP item it replaced, its star by the level the paper reaches the rung
      // (E-0406 xpboxes.mts, derive.mjs lo.rungStar)
      // D-1103 point 1152 (the designer: "maybe just reduce nubmer of lootboxes in the prestige tier. restore some into the "skill XP for ANY skill".
      // but remove all the specific skill xp thing (eg leadnerhsip skill xp) from aldder"): the 43 boxes that had been any-skill Skill XP are it
      // again (worth 216 each, the same value); the 88 from named-skill and random-skill Skill XP stay boxes, so no named skill's XP is left
      // D-1103 point 1278 (2026-12-09): re-placed on the 155-rung ladder (116 consumable rungs) by the same rules and levels, E-0406 rescale.mts: 16 any-skill Skill XP, 33 boxes, 20 reroll and 4 exalt orbs (2★ before rung 26)
      rewards: [
        [0, 'item:heal:1'], [1, 'box:1:37'], [3, 'item:heal:1'], [5, 'box:1:49'], [6, 'item:heal:1.5'], [8, 'item:reroll:2'],
        [9, 'item:skillXp:generic:1'], [11, 'box:1:37'], [12, 'item:heal:1.5'], [14, 'item:reroll:2'], [15, 'box:2:49'], [17, 'item:skillXp:generic:1'],
        [18, 'item:reroll:2'], [20, 'item:heal:2'], [21, 'item:heal:2'], [22, 'item:raise:generic:2'], [23, 'item:heal:2.5'], [24, 'box:2:37'],
        [26, 'box:2:49'], [27, 'item:reroll:2'], [29, 'item:heal:2.5'], [30, 'item:skillXp:generic:1'], [31, 'item:raise:best:2.5'], [32, 'box:2:37'],
        [33, 'item:exalt:2.5'], [35, 'box:2:49'], [36, 'item:heal:3'], [37, 'item:raise:generic:2.5'], [38, 'item:skillXp:generic:1'], [39, 'item:reroll:2.5'],
        [41, 'item:heal:3'], [42, 'box:3:37'], [43, 'item:raise:best:3'], [44, 'box:3:49'], [45, 'item:reroll:3'], [46, 'item:attrTrade'],
        [47, 'item:heal:3.5'], [48, 'item:skillXp:generic:1'], [49, 'item:raise:generic:3'], [50, 'box:3:37'], [51, 'item:reroll:3'], [52, 'item:rerollAttack'],
        [53, 'box:3:49'], [54, 'item:skillXp:generic:1'], [55, 'item:raise:best:3.5'], [56, 'item:reroll:3.5'], [57, 'box:3:37'], [58, 'item:raise:generic:3.5'],
        [59, 'box:3:49'], [60, 'item:heal:3.5'], [61, 'item:attrTrade'], [62, 'item:exalt:3.5'], [63, 'item:skillXp:generic:1'], [64, 'item:raise:best:4'],
        [65, 'box:3:37'], [66, 'item:reroll:4'], [67, 'item:rerollAttack'], [68, 'box:3:49'], [69, 'item:skillXp:generic:1'], [70, 'item:raise:generic:4'],
        [71, 'item:reroll:4'], [72, 'box:4:37'], [73, 'item:annul'], [74, 'box:4:49'], [75, 'item:heal:4'], [76, 'item:raise:best:4.5'],
        [77, 'item:heal:4'], [78, 'item:heal:4.5'], [79, 'item:addSkill:craft:1'], [80, 'item:reroll:4.5'], [81, 'item:skillXp:generic:1'], [82, 'item:raise:generic:4.5'],
        [83, 'box:4:37'], [84, 'item:reroll:4.5'], [85, 'item:addSkill:martial:1'], [86, 'box:4:49'], [87, 'item:skillXp:generic:1'], [88, 'item:raise:best:5'],
        [88, 'item:addSkill:craft:3'], [89, 'item:heal:4.5'], [90, 'item:exalt:5'], [91, 'item:attrTrade'], [92, 'box:4:37'], [93, 'box:4:49'],
        [94, 'item:raise:generic:5'], [94, 'item:addSkill:martial:3'], [95, 'item:reroll:5'], [96, 'item:skillXp:generic:1'], [97, 'item:rerollAttack'], [97, 'item:annul'],
        [98, 'box:4:37'], [99, 'box:4:49'], [101, 'item:heal:5'], [102, 'item:heal:5'], [104, 'item:reroll:5'], // D-1103 point 2874: one more rung before manpower 39 (rung 99, Claude's box), the last ones moved with theirs
      ] as [number, string][],
      prizeStar: 3, prizeStarStep: 0.5, prizeStarMax: 4, // D-0426 ("HIGH STAR TICKETS are rare and exciting"): a prize's star (a unit ticket's promised Guaranteed skill lean, D-0472 item 8; a relic's or a relic ticket's); +½★ each full round of the prizes, up to 4★
    },
    // D-1103 point 1603 (the designer: "make hte game have 25-30 prestige tiers then, each tier correspond to new enemy level", "prestige
    // should be the difficulty cotrol"): the Prestige tiers, [rungs paid at least, name]: tier N makes the quests Lv N (quest/board.ts
    // worldLevel), each starting on the first rung whose landing level on the paper rounds to N (tier 3 on the first recruit's rung, so it
    // does not share tier 2's). The names are the scenario's ("prestige tier names are scenario dependant"). Was 14 standings (D-0629)
    standings: [[0, 'Unknown'], [1, 'Obscure'], [3, 'Noticed'], [5, 'Mentioned'], [9, 'Familiar'], [14, 'Recognized'], [18, 'Well-Known'], [24, 'Reputable'], [29, 'Respected'], [34, 'Popular'], [40, 'Admired'], [46, 'Prominent'], [52, 'Renowned'], [58, 'Famous'], [64, 'Celebrated'], [70, 'Acclaimed'], [76, 'Illustrious'], [82, 'World-Famous'], [88, 'Fabled'], [94, 'Legendary'], [100, 'Legends Tier 1']] as [number, string][], // balance-numbers.md "prestige": D-1103 point 1603: tier N's first rung
    lockedTiers: ['Legends Tier 2', 'Legends Tier 3', 'Legends Tier 4', 'Legends Tier 5', 'Legends Tier 6', 'Legends Tier 7', 'Legends Tier 8', 'Legends Tier 9', 'Legends Tier 10'], // the late game's, shown locked: "tiers 21-30 are for the (not yet designed) late game"
    // D-1103 point 1189 (the designer: "i think you can increase their shares from 20% to 30%. pls add half of this into the core balancing
    // table and make note of it"): a Prestige building's unique bonus is Effectiveness, bonusEff x its share (0 to 1, against the most at
    // the end of the game: base/bonus.ts); the Guild Hall's and the Colosseum's shares split the roster, so each scales to bonusPairEff
    // (summed, at most that). The paper counts half of bonusEff on every Prestige worker (derive.mjs keyRow).
    bonusEff: 0.3,
    bonusPairEff: 0.6,
    bonusGold: 202500, // balance-numbers.md "prestige": the Port's X, the gold the table's company takes in by Lv 21 (each level's quest gold and side incomes x its weeks; D-1103 point 1279); was 369500
    bonusLevel: 25,          // D-1103 point 1189: the Tournament Grounds's average level at its whole bonus, past the reachable (20 the soft cap, 22 reasonable)
    // D-0813, D-0815: the overall manpower limit (mercs + base.thrallHousing x thralls) = base + the manpower of every ladder rung paid
    // (ladder.rungs; never falls). `base` is the limit before any rung, the balancer's with the rungs (the key table's Lv 1 manpower is 3;
    // 8 is D-0847's, E-0355: rooms pace the opening, the limit the mid-game).
    // D-0839: a soft cap, no join blocked; D-1103 point 1031: over it only the limit's worth of units works (a seat, the squad, a loan), the rest idle
    manpower: { base: 5 },
    // the designer's, D-1103 point 612: "not having enough prestige causing manpower issues have a grace period. the grace period is 3
    // weeks, and 1 week of grace period is refilled every 12 weeks to prevent abuse." and "actually its for prestige overall, not just
    // pretigse -> manpower". A week the company is Prestige-short (in use over held, or held under a paid manpower rung) spends one
    // week of the pool and nothing dims, no manpower falls. The pool starts full (Claude's reading) and holds at most `weeks`; it gets
    // one week back at the recount of every week number that is a multiple of `refillWeeks` (12, 24, ...), before that week's spend.
    grace: { weeks: 3, refillWeeks: 12 },
    roomPrestige: 0,        // E-0357 (D-0854: "the MANPOWER should be the main gate not this"): a room or cell holds this much Prestige (was 1 + copies past the start: rooms waited on Prestige, the rungs' own currency, and stood full while the limit had space 50-70% of weeks 1-20)
    purchase: [3, 10, 26, 49], // balance-numbers.md "time": the Prestige any Prestige-holding purchase of a tier holds (never a Job slot, D-1103 point 2533; never a build, point 2793); was [3, 9, 22, 45]
  },

  // ------------------------------------------------------------ mercs, thralls, relics (mercs.md, D-0298, D-0299, D-0304; balance.md "Mercs")
  roster: {
    maxLevel: 21, // balance-numbers.md "key-table": the T4 peak row is a level a merc reaches (D-1031); was 20. The key table's last row, no longer the top (point 1319)
    // D-1103 point 1319 (the designer: "lv 21 being maximum is bad. 20 is the \"soft\" cap. so from 20 onwards, the xp requirement should
    // multiply", "say to go from 19 to 20 is 100 xp. then 20 to 21 is 300 xp, then 900, then 2700", "3x", "so its just something absurd,
    // possible, but unlikely"): from softCap on, a level's XP is the 19 -> 20 bar x pastSoftXp, x pastSoftXp again each level more.
    // topLevel: the code's ceiling only (no skill reaches it: its bar would be 3^79 times the 19 -> 20 one).
    softCap: 20, pastSoftXp: 3, topLevel: 99,
    metWeeks: 3,             // D-0605: a met Stranger waits this many weeks (the week it is met and two more), then leaves at the week's end
    // D-1094 point 33 (captives.md section 2): a unit's level is its highest skill level (Obedience not counted); character XP is gone.
    // The key table's Merc WP by level (index L; base x (1 + the row's Effectiveness)), the skill XP table's WP(L) (P.training.lessonWeeks).
    // Written by the paper as captives.defiance is (the same row); PLACEHOLDER copy of it until agent 4 (paper) writes it
    // D-1099 points 13 to 15 (the designer: "just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the
    // rarity", "lets aim for 300% at 21"): the Inn's and the Captive Market's ticket IR = this x the staff's base WP x the whole
    // Effectiveness (D-1101 point 6: 1 at 100%). Written by tools/balance-apply.mjs: 3 / (the Lv 21 row's base WP x its whole Effectiveness, toggles on)
    // D-1103 point 1499 (the designer: "inn and captive market needs a rework: quality instead of quantity -- each shoud only give at most one
    // ticket per week ... make it work like any other ubildings: WP is directly proportional to output ... level 1 leadership should output a
    // random 1* ticket on average ... the ticket obtained should be as if you roll 12 tickets and pick the rarest one"; then "4* at start should be
    // 0.5%, 4.5% at 0.02, 5* at 0.005"; then "ok incrase it slightly so that at 2 x lv 10 it should be 9% for 4*": 4 stars 0.613%): one roll's star odds, %, by star [star, %]; the ticket is the best of N rolls, N = the staff's WP x
    // the building's Effectiveness / a Lv 1 merc's WP (mercWp[1]). Claude's: 1 to 3.5 stars the loot table's base odds read as stars (the old
    // one roll at no increased rarity), 1 star the rest. Replaces ticketIrPerWp's increased rarity (D-1099 points 13 to 15) for the two buildings
    ticketOne: [[1, 61.118], [1.5, 15.309], [2, 11.507], [2.5, 6.05], [3, 3.95], [3.5, 1.428], [4, 0.613], [4.5, 0.02], [5, 0.005]] as [number, number][],
    ticketIrPerWp: 0.117, // balance-numbers.md "loot": D-1099 points 13 to 15, D-1100 point 12: k = INN_IR_TOP (+450% at Lv 21: D-1099 point 15's +300% x 1.5, D-1103 point 1131) / (the Lv 21 row's base WP x the building's whole Effectiveness, 1 + EFF, 1 at 100%, D-1101 point 6; no toggles, D-1103 point 1069); was 0.156 at 6); // balance-numbers.md "loot": D-1099 points 13 to 15, D-1100 point 12: k = INN_IR_TOP (the designer's +300% at Lv 21) / (the Lv 21 row's base WP x the building's whole Effectiveness, 1 at 100%; D-1101 point 6; no toggles, D-1103 point 1069); was 0.056 (with toggles)
    mercWp: [0, 1, 1.52, 2.05, 2.6, 3.18, 3.85, 4.63, 5.52, 6.54, 7.7, 9, 10.42, 11.96, 13.71, 15.77, 18.27, 21.38, 25.08, 29.26, 33.8, 38.5] as number[], // balance-numbers.md "key-table": the key table's Merc WP by level, base x (1 + the row's Effectiveness) (D-1094 point 30; index 0 unused)
    // D-1094 point 30 (captives.md section 2, "Organic skill XP"): the key table's weeks at each level (index L; balance-numbers.md "time",
    // the paper's D.weeks): a week of a Job gives its skill the bar at the merc's level / this, so a working merc reaches each level when it
    // did; a quest's skills share P.quest.mult[d] / P.quest.mult.easy of it (today's per-difficulty amounts as a share of the bar); a loan
    // one week. Was skillXpToNext / skillXpWork (10). PLACEHOLDER copy until agent 4 (paper) writes it from D.weeks
    levelWeeks: [0, 1, 2, 4, 15.64, 15.64, 15.64, 14.14, 14.14, 14.14, 14.14, 14.14, 21.18, 21.18, 21.18, 21.18, 21.18, 24.49, 24.49, 24.49, 48.98] as number[], // balance-numbers.md "time": the key table's weeks at each level: a week of a Job gives the bar at the merc's level / this (D-1094 point 30)
    xpBank: 1,               // D-0390: every skill's XP bar holds this many levels' worth (the full bar for the next level) and takes no more; none at all while the earned level is above what Morale/Terror supports
    wagePerW: 0.29, // balance-numbers.md "misc": wages about 10% of progress at the T2 middle level; was 0.3
    wagePerLevel: 0, // balance-numbers.md "misc": the wage follows base work alone; was 0.06
    traitWage: { Temperate: -0.2, Greedy: 0.2 } as Record<string, number>, // D-0298
// D-1103 point 1597 (the designer, with point 1596's higher caps: "with this change do make the skill xp penatly for over level harshers. 1
    // level above is 0.1x, two levels is 0.03, three levels is 0.01, four and above is 0.003", then "four is 0.003, five and above is 0.001"):
    // the XP cut on the 1st, 2nd ... level past the star cap, the last for every level more; was point 1442's 0.3 x 2/3 a level, never under 0.01
    pastCapXp: [0.1, 0.03, 0.01, 0.003, 0.001] as number[],
    // D-1158 (D-1103 point 644, the designer: "there is the "expected week on that level" right? that should ONly be true if the morale cap is
    // like only 1 away" / "skill elve cap (the minimum b/w morale cap and soft cap)" / "we want low lever skills to level up fast"): Job and
    // quest XP goes at `x` once the skill's level cap (min of Morale's and its star's soft cap) is `from` or more levels above its level, else x1.
    // Point 2479 (the designer: "just make it x4 whenever its 2 or above, doesnt matter how much"); was x2 two under, x3 from three (point 1013)
    xpHeadroom: { from: 2, x: 4 },
    // D-1103 point 1596 (the designer: "pls change so level cap is slightly higher: ..., 3.5* is 17, 4* is 18, 4.5* is 19"; "i think it should just be
    // linear, so 1* is around 10?"; on Claude's 2 x star + 10: "yea 12, 13, 14, ... is good. having it too low didnt feel good"): 2 levels a
    // star plus 10 (1★ 12 ... 4½★ 19; 5★ none); was D-0298's 4 a star plus 1, floor 5 (1★ 5 ... 4½★ 19)
    starCap: { perStar: 2, plus: 10, floor: 5 },
    // D-0457: every attribute (rolled, race and trait shifts, injuries, the relic's) is stored in whole tenths (a 10 is 100); formulas
    // read (tenths - 100) / 10 transiently (roster attrFrom10). attrOdds: D-0298's (v4's) bell curve over the whole values, in tenths
    attrOdds: [[50, 0.1], [60, 1], [70, 5], [80, 14], [90, 19], [100, 21.8], [110, 19], [120, 14], [130, 5], [140, 1], [150, 0.1]] as [number, number][],
    attrSpread: [-5, 4] as [number, number], // D-0457: a drawn whole value spreads evenly over its tenths (10 → 9.5 to 10.4)
    attrRange: [50, 150] as [number, number], // D-0457: clamped to 5.0 to 15.0 (D-0298's 5 to 15)
    attrEffect: 0.01,        // D-0298 sketch: 1% a point from 10 (CHA gold; the battle attributes in fight)
    skillAttr: 0.05,         // D-0346 (D-0325, D-0332): a skill's level × (1 + 0.05 × (its attribute − 10)), everywhere
    intSkill: 0.01,          // D-0334 (was D-0298's INT ±1% merc XP): every non-battle skill works at × (1 + 0.01 × (INT − 10)), on top of skillAttr
    battleCount: [50, 35, 15], // D-0585: 0 / 1 / 2 combat skills (only the higher star fights; was 50 / 50 for 0 / 1, D-0561 item 3)
    classWeight: { Melee: 1, Ranged: 1, Magic: 1, Spirit: 1 } as Record<string, number>, // D-0561 item 3: the class is rolled evenly 
    starredCount: [[2, 5], [3, 55], [4, 37], [5, 2.7], [6, 0.29], [7, 0.01]] as [number, number][], // D-0345: 3.3831 slots on average; D-0585: each combat skill takes one
    // D-1103 point 1628: the background follows the skills (roster/backgrounds.ts). Claude's: twoSkillBackground
    backgroundOffer: 4,      // backgrounds offered to the recruit call
    offBackground: 0.1,      // the designer: "it should still be possible to get off background, just make it like 10% now"
    twoSkillBackground: 4,   // a background that suits two of its top skills is this much likelier
    storySkills: 3, storyStars: 1, // the designer: "deal the highest skill, the any skill thats within 1 star from it", three at most
    bodyCount: [70, 27, 3],  // D-0298 sketch: 0 / 1 / 2 body traits
    markChance: 0.4,         // D-0298
    personalityCount: [25, 50, 25], // D-0298 sketch: 1 / 2 / 3
    moodChance: 0.3,         // sketch: chance of one mood trait
    injuryAttrTenths: -20,   // D-1103 point 1414 (the designer: "-1 attribute per HALF star. so at 5* ihnjury its -10"): −2 to its attribute a star, −1 a half star (D-1112's −1 a star); D-0457: in tenths
    maxInjuries: 3,          // D-0305, D-1112: a merc carries up to 3; a down past them lands on a held one (no death)
    // D-1112 (the designer: "the healing price goes up not linearly (but derived from the core wp table)"): an injury's fee (its value,
    // what a Patient bed charges, a healing potion's value) by its star, 1★ to 5★ in half stars: the weekly quest's injury cap at
    // Lv 3 / 5 / 7 / 10 / 12 / 14 / 17 / 19 / 21 (its tier's difficulty), floored, 1★ the designer's 20 gold (the early game sacrificed)
    injuryFee: [20, 38, 74, 145, 280, 543, 1051, 2035, 3939] as number[], // balance-numbers.md "misc": geometric from T.INJURY_FIRST to the weekly quest's injury cap (injuryCapShare x (1 - 1/mult) x its reward) at T.MAX_LEVEL (D-1112, D-1113); was [20, 38, 73, 140, 267, 512, 981, 1876, 3591]
    // D-1112: a down deals one fixed star: the highest whose fee is at most this x (1 - 1/mult) of the quest's whole reward (easy 29%, medium
    // 33%, hard 37%, nightmare 40%: two thirds of a won quest's profit share)
    injuryCapShare: 0.6666666666666666, // balance-numbers.md "misc": INJURY_CAP_SHARE (D-1112)
    ladderStop: [[1, 0.5], [1.5, 0.6], [2, 0.7], [2.5, 0.52], [3, 0.7], [3.5, 0.75], [4, 0.8], [4.5, 0.85], [5, 1]] as [number, number][], // D-0304 / balance.md (v4): stop chance per step; D-0466 item 8: unused since relics.md (no ladder)
    levelStarCap: [[5, 1], [7, 1.5], [9, 2], [11, 2.5], [13, 3], [15, 3.5], [17, 4], [19, 4.5], [999, 5]] as [number, number][], // D-0299/D-0304: level ≤ n → max quality star
    veryLooksChance: 0.25,   // sketch: a Looks body trait is the Very step (±2 CHA) this often
    moveDeal: 3,             // D-0556 item 13a, D-1109: the engine deals three abilities from the class's merc pool (CLASS_ABILITIES); one is picked
    styleDeal: 3,            // D-0556 item 13c, D-0561 item 5: three fight styles dealt (a Magic merc: its type's own and two that fit)
    // D-0826 (the designer: "they should make humans more common in general, i think all of them are equally common"): how often each
    // race is dealt (the roll, a ticket's race lean, a Captive buyer's race ask); every race alike, so humans are 4 in 9
    raceWeight: { northerner: 1, westerner: 1, easterner: 1, southerner: 1, wolfkin: 1, catfolk: 1, elf: 1, dragonkin: 1, orc: 1 } as Record<string, number>,
    // D-1138 (FT-049): the stall sells goods only, in any amount (base/stall.ts): the standing quantity, the week's wares, the plain Unknown's
    // chance and the Unknown markup are gone (marketStandingQty, marketGoodsQty, marketItemQty, marketNeedFrom, marketTicket, marketOwnGoods,
    // start.marketWares, quest.marketMarkup)
  },

  // ------------------------------------------------------------ Skill Star-up (D-0308, D-0468; readings D-0474; roster/starup.ts; mercs.md "Skill Star-up")
  // Any held skill of a merc or thrall rises ½★ a step, up to 5★, paid in gold and goods, never Prestige, each step dearer (D-0464's
  // open hole: "gold and goods, not Prestige, each step dearer"). Every number a placeholder for the balancer (BT-012).
  starUp: {
    on: false,               // D-0632 (designer): raising a star for gold and goods is wrong; off: no choice, no row or line in either UI, the auto-player never buys. The code stays for the very rare endgame item (FT-010)
    building: 'Library',     // D-0474 (Claude's reading): the Library unlocks it (learning; on every player's path, built in week 1 or 2), not the semi-optional Training Pit (BT-011)
    gold: 80,                // D-0474: the gold of the first step (to 1½★)
    goldGrowth: 1.6,         // D-0474: each half star above it costs this many times the last (×2.56 a whole star: 80, 128, 205, … 2147 g to 5★)
    wp: 4,                   // D-0474: WP of goods of the first step, paid in the Library's line's materials of the target's tier (data costMaterials, D-1136)
    wpGrowth: 1.6,           // D-0474: the same rise for the goods (4 WP of wood to 1½★ … 107 WP of iron or clay to 5★)
  },

  // ------------------------------------------------------------ a unit's one relic (D-1179; D-1022: the effect on the unit)
  slots: {
    // D-1179 (Claude's pick, D-1103 point 706) had thralls hold relics from the Reliquary's tier 2; D-1103 point 1228 (the designer: "thats a
    // dumb thing. just make level 1 reliquary capable of that"): from its build, as mercs
    thrallTier: 1,
  },


  // ------------------------------------------------------------ tickets: one system for Strangers, captives and relics (D-0466, D-0464, D-0467; roster/tickets.ts; D-1237: a relic ticket has no leans)
  // Every number a placeholder for the balancer (D-0321); the budgets, groups and star ranges are the E-0127 mock's (the designer played
  // it: "ok its good. go and implement").
  tickets: {
    curveQ: 0.4,             // D-0464 item 1: the one fixed curve: a star from 1½★ (a found quality: 1★) to 5★ in half steps, weight q^steps, tilted by nothing
    // D-0466 item 2: a lean's strength, the chance it applies (shown by word on the chip)
    // D-0946: Likely, given only; D-1068 (the designer: "the lean value is 80% ... either 80 or 95 ... 80, 95, or 99"): the Kin notices' three strengths
    strength: { guaranteed: 1, nearSure: 0.99, veryLikely: 0.95, likely: 0.8, probably: 0.75, maybe: 0.4 } as Record<'guaranteed' | 'nearSure' | 'veryLikely' | 'likely' | 'probably' | 'maybe', number>,
    // D-0466 items 2, 7 (E-0127 mock tiers): a unit ticket's lean budget by its quality (the board's, Inn's, Market's or drop's star roll:
    // tier = its whole star, a quality of 1 is a plain ticket with no leans): lean count [n, weight], strength weights, lean star range [lo, hi]
    unitBudget: [
      { count: [[0, 70], [1, 30]], strength: [1, 3, 6], star: [1.5, 2.5] },
      { count: [[0, 25], [1, 55], [2, 20]], strength: [2, 4, 4], star: [2, 3] },
      { count: [[1, 45], [2, 40], [3, 15]], strength: [3, 4, 3], star: [2.5, 3.5] },
      { count: [[1, 20], [2, 50], [3, 30]], strength: [4, 4, 2], star: [3, 4.5] },
      { count: [[2, 45], [3, 40], [4, 15]], strength: [5, 3, 2], star: [3.5, 5] },
    ] as { count: [number, number][]; strength: [number, number, number]; star: [number, number] }[],
    leanStarDecay: 0.6,      // E-0127 mock: a lean's star in its tier's range, weight 0.6^steps from the range's low end
    skillShare: 0.62,        // E-0127 mock: a unit lean is a Skill lean this often, else a Trait lean
    battleShare: 0.35,       // E-0127 mock: a Skill lean is a battle skill this often (D-0585: at most two combat-skill leans: a merc holds 0, 1 or 2)
    traitKinds: { race: 4, gender: 3, body: 3 } as Record<'race' | 'gender' | 'body', number>, // E-0127 mock: a Trait lean's kind (a body lean never on the Looks axis: Claude's reading)
    extraLean: 0.5,          // D-0466 item 4: a unit ticket's computed star: the best starred lean's 1 + (★ − 1) × its chance, + ½★ per further Guaranteed or Probably lean, cap 5★
    // D-0466 item 4 (Claude's reading): a ticket's value = R(base★, L) + R(1★, L) × Σ chance × worth; a starred lean's worth is R(★)/R(1★) − 1,
    // an unstarred lean's this (the E-0127 mock's trait lean was half its base). base★: a relic ticket's inherent star, a unit's 1★
    unstarredWorth: 0.5,
    // D-0464 item 2 (Claude's reading): a unit's sale value from its skills' stars, R(1★, L) × (1 + skillWorth × Σ (R(★)/R(1★) − 1)) over its
    // starred skills (replacing R(its star)); 0.11 puts a free-rolled unit near the old plain unit's mean value (E-0129)
    skillWorth: 0.11,
  },

  // ------------------------------------------------------------ rare finds and their reveal (D-0426 item 4: "RELICS and MATERIALS should be RARE drops and hence exciting", "HIGH STAR TICKETS are rare and exciting"; roster/finds.ts)
  finds: {
    ticketStar: 2,           // Claude's reading: an Unknown whose star is this or more is a rare find when it comes home (D-0466: a unit ticket's star computed from its leans); a relic ticket too (D-0808, D-1178: no longer rare by kind)
    // Claude's reading: a recruit, captive or relic revealed at this star or more is a rare reveal, and every relic a Prestige rung pays. D-0464 item 2: the star read is the unit's best skill star now, about a star above the old unit star (at 3 a fifth
    // of plain reveals would be rare: a free unit holds a 3★+ skill about 20% of the time, a 4★+ about 3%), so 3 -> 4
    revealStar: 4,
  },

  // ------------------------------------------------------------ relationships and the Morale moodlets (D-1123; design/relationships.artifact.html, D-1103 points 431-450, 491-492)
  // Morale moodlets (point 434: "a PROPER system ... to cover temporary effects"; other systems use it too). A moodlet has points and a
  // length in weeks (0: "while" its writer keeps it) and fades evenly week by week; point 444: Morale = points × pointShare × the Morale its
  // level needs (P.morale.forLevel), rounded, at least 1; each kind counted once (a new one of a kind replaces the old).
  moodlets: {
    pointShare: 0.01,        // point 444: "1 point is 0.01 * 50 = 0.5, rounded to 1"
    // the page's table (points 443, 445, 447; Dumped is Claude's, between Broke it off and Divorced). love: points = opinion × perOpinion (point 445: ÷ 10)
    kinds: {
      friend: { label: 'With a friend', points: 2, weeks: 1 },
      // D-1103 point 516 (the designer: "rival should cost fixed moral at 1 i think"): Beside a rival is a fixed −1 Morale at every level, not its
      // points × the level's Morale (`morale` in place of the points' Morale, moodlets.ts moodletMoraleOf; its points still fade it)
      rival: { label: 'Beside a rival', points: -2, weeks: 1, morale: -1 },
      love: { label: 'My love', points: 0, weeks: 0, perOpinion: 0.1 },
      fellInLove: { label: 'Fell in love', points: 10, weeks: 6 },
      married: { label: 'Got married', points: 20, weeks: 24 },
      wedding: { label: 'At the wedding', points: 3, weeks: 4 },
      dumped: { label: 'Dumped', points: -15, weeks: 12 },
      divorced: { label: 'Divorced', points: -20, weeks: 24 },
      brokeOff: { label: 'Broke it off', points: -5, weeks: 6 },
      friendGone: { label: 'A friend is gone', points: -5, weeks: 12 },
      heartbroken: { label: 'Heartbroken', points: -15, weeks: 12 },
      familyGone: { label: 'Family is gone', points: -10, weeks: 12 },
      kinChains: { label: 'Kin in chains', points: -5, weeks: 0 },
      riddance: { label: 'Good riddance', points: 3, weeks: 6 },
      // D-1127, the Events page's Event list: threats (point 486: "Raided" −10, Claude's 8 weeks), merc moments (point 492: ±3 for 3 weeks;
      // Worried "while" its faction's conflict runs) and company mood (point 494: everyone ±3 for 1 week, a race +5 or a gender −5 for 2)
      raided: { label: 'Raided', points: -10, weeks: 8 },
      letter: { label: 'Letter from Home', points: 3, weeks: 3 },
      badNews: { label: 'Bad News', points: -3, weeks: 3 },
      homesick: { label: 'Homesick', points: -3, weeks: 3 },
      newsHome: { label: 'News from Home', points: 3, weeks: 3 },
      worried: { label: 'Worried', points: -3, weeks: 0 },
      lights: { label: 'Lights in the Sky', points: 3, weeks: 1 },
      song: { label: 'A Good Song', points: 3, weeks: 1 },
      warm: { label: 'Warm Spell', points: 3, weeks: 1 },
      blossom: { label: 'Blossom Week', points: 3, weeks: 1 },
      holyDay: { label: 'Holy Day', points: 5, weeks: 2 },
      grey: { label: 'Grey Week', points: -3, weeks: 1 },
      howling: { label: 'Howling Nights', points: -3, weeks: 1 },
      dreams: { label: 'Bad Dreams', points: -3, weeks: 1 },
      hum: { label: 'Dread Hum', points: -5, weeks: 2 },
      // D-1103 point 1461: the week's tiny story (week/index.ts weekStory): a fixed ±1 Morale for the next week
      storyUp: { label: 'A good week at work', points: 1, weeks: 1, morale: 1 },
      storyDown: { label: 'A bad week at work', points: -1, weeks: 1, morale: -1 },
    } as Record<string, { label: string; points: number; weeks: number; perOpinion?: number; morale?: number }>,
  },
  // The chain chemistry → opinion → status (point 435). Every number is the page's (points 440-449); Claude's ones are marked.
  relations: {
    // point 441, 442: chemistry −10..+10: +3 a shared personality trait, −3 a pair of opposite ends, +1 same background, +1 same race,
    // kin +1, lovers and spouses +1 (Claude's), exes −2; plus the pair's spark, two dice (2d6 − 7, −5..+5) rolled once per pair
    chem: { shared: 3, opposite: -3, background: 1, race: 1, kin: 1, couple: 1, exes: -2, cap: 10, dice: 6 },
    goodBase: 0.6, goodPerChem: 0.03, // point 440: P(good) = 60% + 3% × chemistry
    size: 6,                 // point 441: every interaction leaves ±6 opinion
    fadeWeeks: 24,           // point 439: an opinion moodlet fades evenly to 0 over 24 weeks
    buildingChance: 1 / 3,   // point 441: sharing a building is one interaction every 3 weeks
    startByTies: [1, 0.75, 0.5, 0.25, 0.1], // point 441: a merc starts a pairing a week with this chance by its ties (0, 1, 2, 3, 4+)
    weightOpinion: 20,       // point 441: a partner weighs 2^(|chem| ÷ 2) × (1 + |opinion| ÷ 20)
    busyTies: 3, busyMult: 0.25, // point 441: ×¼ for an untied pair when either has 3+ ties
    // point 435's statuses (Claude's thresholds, accepted): rank 1 Friend, 2 Good friend, 3 Best friend; −1 Rival, −2 Nemesis
    status: { '1': 20, '2': 40, '3': 70, '-1': -20, '-2': -60 } as Record<string, number>,
    hold: 10,                // a status is lost 10 under the threshold that gave it
    // opinion's fixed part (points 437, 442, 448): family by the tree's tie, romance, looks when attracted, Kind / Cruel with everyone
    family: { parent: 30, sibling: 20, grand: 15, uncle: 10, cousin: 10, further: 5 },
    romanceOpinion: { lovers: 35, engaged: 30, married: 30, exLovers: -15, exSpouses: -15 } as Record<string, number>,
    looks: { Handsome: 10, Beautiful: 10, 'Very Handsome': 20, 'Very Beautiful': 20, Ugly: -10, 'Very Ugly': -20 } as Record<string, number>,
    manner: { Kind: 5, Cruel: -5 } as Record<string, number>,
    // point 448 (Claude's): from Good friend, both single, each good interaction 10%; a mismatch ×0.1 (point 442), Asexual ×0.1, Lustful ×2, Chaste ×¼
    romance: { fromRank: 2, chance: 0.1, mismatch: 0.1, asexual: 0.1, traits: { Lustful: 2, Chaste: 0.25 } as Record<string, number> },
    engage: { line: 60, weeks: 8, chance: 0.1, wedding: 4 }, // point 448: 10% a week after 8 weeks in a row above +60; the wedding 4 weeks later
    // point 448: under the line (Lovers and Engaged +20, Married 0) 10% a week × the traits, married ×½; none in the first 12 weeks; 24-week cooldown
    breakup: {
      lovers: 20, married: 0, chance: 0.1, marriedMult: 0.5, grace: 12, cooldown: 24,
      traits: { Fickle: 1.5, Wrathful: 1.5, Lustful: 1.5, Deceitful: 1.5, Patient: 2 / 3, Calm: 2 / 3, Honest: 2 / 3, Chaste: 2 / 3 } as Record<string, number>,
      rearm: 10,             // D-1123: Claude's placeholder, no formula: "A couple in trouble" posts again only after the couple climbed this far back over its line
    },
    orientation: { Straight: 90, Bisexual: 5, Gay: 4, Asexual: 1 } as Record<string, number>, // point 437: the real-life rates
    // points 448, 449: kin at a fixed 8% a hire or a captive; the spot's weights (parent or child 2 and the uncle-or-nephew 2 split evenly: Claude's)
    kinChance: 0.08,
    kinWeights: { sibling: 5, cousin: 4, parent: 1, child: 1, uncle: 1, nephew: 1, grandparent: 0.5, grandchild: 0.5 } as Record<string, number>,
    // point 442: slight effects, for those two only; D-1123 (Claude's reading): each kind counted once, as the moodlets are
    effects: { friendDamage: 0.01, rivalDamage: 0.03, friendEff: 0.01, rivalEff: 0.03 },
    justMet: 4,              // the blurb (point 448): "just met" in the company under 4 weeks
    terms: 5,                // the blurb: "on good terms" +5 to +19, "on bad terms" −19 to −5; nearer 0 "distant colleague"
    // the Events page's Relationships rows (point 491): each notice's star; Wedding is the one headline
    stars: { friend: 2, goodFriend: 2.5, bestFriend: 3, rival: 2, nemesis: 3, drifted: 1, hatchet: 2, love: 3, engaged: 3, wedding: 5, trouble: 1, brokeUp: 3, divorced: 4, madeUp: 3, kinFound: 2, kinChains: 3 } as Record<string, number>,
  },

  // ------------------------------------------------------------ memories and the chronicle (D-1121; design/memories.artifact.html, D-1103 points 336-338, 464-466)
  // Every number is a tier of the rarity table (loot/table RARITY: 0 Common, 2 Uncommon, 4 Rare, 6 Epic, 8 Legendary, 10 Mythic, 12 Mythic++).
  // Display only: nothing in the game reads a memory's rarity (point 336: never Morale).
  // Rare personal epithets (design/mercs.md): flavor only, one company-wide announcement per week.
  epithets: {
    minWeeks: 8,             // none in a unit's first eight weeks with the company
    levels: [20],            // the first trained skill to reach each level; D-1103 point 1450 (the designer: "epithet: should gain an epithet after reaching level 20 not 10 instead", "reaching skill level 20*"): was [10, 20]
    stars: 5,                // once for each distinct skill
    serviceYears: 20,        // D-1103 point 2005 (the designer: "change the years epithet to 20 years"): was 10
    titleChars: 36,
  },
  memories: {
    // the kinds table (point 466's page): quest_won, quest_lost "easy Common to nightmare Epic" (Claude's reading: a word a step)
    questTier: { easy: 0, medium: 2, hard: 4, nightmare: 6 } as Record<string, number>,
    bossUp: 1,               // the kinds table: boss_beaten is "the quest's, one tier up"
    // the kinds table: first is "Mythic tiers" (Claude's spread: the first win of all and of medium Mythic, hard Mythic+, nightmare Mythic++)
    firstTier: { won: 10, medium: 10, hard: 11, nightmare: 12 } as Record<string, number>,
    // the kinds table: tie "by weight: friends Uncommon to married Legendary" (the Relationships system writes ties with remember())
    tieTier: { friends: 2, married: 8 } as Record<string, number>,
    chronicleFrom: 4,        // the page's "In v5": the chronicle shows Rare and up (a boss memory is written when it reaches this, D-1121)
    foldWord: 0,             // the page's "In v5": a merc's Common entries fold by season (the Common word: Common and Common+)
  },

  // ------------------------------------------------------------ quests, board, tickets, Market (quests.md, D-0305; balance.md "Quests")
  quest: {
    // D-1019 (balance-numbers.md "Quest reward budgets"; balance.md section 3 step 3 "Quest reward balancing"): a quest's reward budget (WP) =
    // (mercs × a merc's WP + the difficulty's balanced pack's items ÷ the Arsenal's E) × the difficulty's multiplier, × base.wpToGold; a merc's
    // WP = BASE WP at the quest's level (base.wpBase + wpPerLevel × (L − 1)) × (1 + the War Room's Effectiveness). The shown rewards fill it.
    wpPerLevel: 0.5, // balance-numbers.md "key-table": the key table's increment; was 1.0
    mult: { easy: 2.15, medium: 2.45, hard: 2.75, nightmare: 3.05 } as Record<string, number>, // balance-numbers.md "quests": the difficulty's multiplier; was { easy: 1.75, medium: 2, hard: 2.25, nightmare: 2.5 }
    pack: { easy: [], medium: [1, 1, 1], hard: [1, 1, 3], nightmare: [1, 3, 4] } as Record<string, number[]>, // balance-numbers.md "quests": the balanced pack's item tiers
    itemWp: [1 / 3, 1 / 3, 1.3, 4.2] as number[], // balance-numbers.md "items": a battle item's goods in a merc's WP by tier, before the Arsenal's discount
    dialogueFraction: 0.5, // D-0358: half rounded up, always final; hashed presentation selection
    // D-0604 (designer: "harder quests should have LESS combat nodes"): fights 3 / 2 / 2, checks 1 / 2 / 1, the boss in the last fight (was
    // 2 / 3 / 4 fights and 1 / 2 / 2 checks, the quests.md sketch, D-0305); every quest keeps two fights so the retreat between them stays
    // D-0644 (designer: "quests are still too long. make the medium ones two fights instead of three. reserve three for long / hard
    // quest"): easy 2 fights + 1 check (was 3 + 1), medium 2 + 2 (as it was), hard 3 + 1 (was 2 + 1): three fights only on hard
    // D-1102 point 7 (the designer: "for easy quests, just make it a skill check and boss battles. in general, lets make easy = 1 fight, medium
    // and hard = 2 fights, nightmare = 3 fights."): easy 1 fight (the boss) + 1 check before it, medium 2 + 2, hard 2 + 1, nightmare 3 + 1;
    // each quest's enemyBudget (the whole quest's foe, D-0604) unchanged, split over its fights
    // E-0387 (R88, R101): the line's length moved: the fights a quest are P.foes.fights, its checks P.quest.checkCount (was length: { fights, checks })
    // D-1103 point 1603: the quests' level is the Prestige tier (P.prestige.standings); worldByRung and the clamp to the squad's level are gone
    // R88 (D-1103 point 51, the designer: "drop level offset"; E-0387 build spec section 9): every card at the world level (the squad's); the
    // difficulty lives in the foe generator and the pack (R93). Was levelOffset { easy −1, medium 0, hard +1, nightmare +1 } (D-0520, D-0804)
    // E-0387 (R100): the enemy budget, the boss share, the squad-size threat and the foe count are gone: the foe generator (P.foes) derives every fight
    nightmareWeeks: 4,       // D-0804 (designer: "only gets rerolled once you do it or after 4 weeks"): the weeks a nightmare quest stands on the board
    // balance.md: the rest are Unknowns; D-1178: a relic Unknown from week 1 (roster's ticketKinds); D-0428: a captive only once the pens stand
    unknownKinds: { recruit: 38.9, captive: 7.51, relic: 53.59 } as Record<string, number>, // balance-numbers.md "loot": the Unknown kinds' weights = each kind's share of the tickets loot deals a game (E-0382 step 4); was { recruit: 39.32, captive: 7.59, relic: 53.09 }
    // balance.md: Unknown value R(★, L) = 20 × 1.6 a half star above 1★ × (1 + 0.15(L − 1)) gold
    // R99 (Enemy Mods section 1, point 134): the T3 counter mods a quest carries, on every foe: hard and nightmare one (the nightmare's T4 is
    // Quest.elite), easy and medium none ("easy and medium are plain"); picked from a deal of modDeal (D-0310). Was 1 / 1 / 2 / 2 starred mods
    modsPerQuest: { easy: 0, medium: 0, hard: 1, nightmare: 1 } as Record<string, number>,
    // D-0324: checks ignore the skill's stars; the skill's attribute counts through the D-0325 level (roster.skillAttr).
    // quests.md Open details "Check odds" (Claude's reading, E-0039 r6): pass = checkAt + checkSlope × (that level ÷ quest
    // level − 1), 5–95%: at the quest level 70%, with a good attribute (12–13) 83–90%; half the level 38%; no skill 5%
    // (r6 bench at 60% + 60%: mean odds 39%, a quarter under 20%, once medium and hard moved to the squad's level + 1)
    // D-1103 point 329 (the designer: "skill check should be easier if a merc got the apporpriate skill at the correponding level."; picked 85%):
    // at the quest level 85%, half the level 40%, no skill 5% (slope 0.9 keeps the ease for the right merc); was 0.7 + 0.65
    checkAt: 0.85,
    checkSlope: 0.9,
    // D-1103 point 790 (the designer: "for hazard checks, remove the minimum 5% and upper 5% chances, just make it able to go to 100% or 0%"): was 5-95%;
    // then "make the other chance 1-99% instead": 1-99%: no skill 1% (0.85 - 0.9 < 0), and 99% from about 1.16 x the quest level
    // D-1103 point 1321 (the designer: "make it so the lower chance of skill checks is 1% while uper is 100%", "losing on a 99% forced lose is not good", "or make it 99.9%"):
    // 1-100%: a check at the top band always passes (100%, not 99.9%: shown rounded, a 99.9% loss would read as a lost 100%)
    checkClamp: [0.01, 1],
    // D-1103 points 153-158 (balance.md R101; Quest Play "Skill checks"): the checks a quest, rolled when the card is dealt and shown on it
    // (point 158): easy 1, medium 1-2, hard 2-3, nightmare 2-3. The first is the reward check, the rest deterrents (point 154). Replaces
    // length's checks and the old check gold (a pass +10% of the budget, a fail −5%: checkReward, checkStake, gone)
    checkCount: { easy: [1, 1], medium: [1, 2], hard: [2, 3], nightmare: [2, 3] } as Record<string, [number, number]>,
    prizeGold: 0.3,          // D-1103 point 154 (R101): a reward with no loot piece puts 30% of the quest's budget in gold on its reward check
    prizeCap: 0.4,           // D-1103 point 212 (R101): the reward check's prize is worth at most 40% of the budget; a dearer piece stays in the treasure
    // D-1103 points 212, 216-217 (R101, D-1114): a hazard check's kind is dealt first: a Gate (its fail ends the quest, binary) on hard and
    // nightmare at checkFailChance of the hazards, a Wound (a fail injures the merc who tried) at woundShare, the rest evenly over Healing,
    // Injure, Strengthen and Weaken. Their fraction h of a normal fight's budget (point 217, accepted): hazardH by difficulty, rolled ±hazardRoll
    // (easy has no hazard check: its one check is the reward check). A fail costs h × P.foes.fightShare of each merc's max HP (Injure; a
    // Healing's missed heal), or the squad's damage ÷ (1 + h) for the next fight (Weaken; a Strengthen's missed buff), converted next to the boss
    checkFailChance: 0.15,   // the Gate's share of hazard checks on hard and nightmare (point 217: "the 15% is how often a hazard check is dealt as a Gate")
    woundShare: 0.15,        // the Wound's share of hazard checks (point 216)
    hazardH: { easy: 0, medium: 0.5, hard: 0.75, nightmare: 1 } as Record<string, number>, // point 216-217: h 0.5 / 0.75 / 1.0
    hazardRoll: 0.1,         // h rolled evenly within ± this (point 216)
    chaGold: 0.01,           // D-0298: +1% quest gold per CHA point from 10, summed over the squad
    traitGold: { Temperate: -0.05, Greedy: 0.05 } as Record<string, number>, // D-0298
    modDeal: 4,              // D-0310: the T3 counter mod is picked (by the card call) from an even deal of about 4
    // quests.md Open details "Check skills" (E-0039 r5, Claude's reading), D-1103 point 155 (R101: the engine picks the prize, then the node,
    // then the skill by this lean): a check takes a skill the board's own squad (the strongest of the card's size) answers, at random among
    // them, else one someone on the roster answers (bring a specialist), else any of the node's (playtest 4: ~3 in 4 checks asked a skill
    // nobody in a 2–3 fighter squad held, 5–15% losses); a "fails quest" gate only on a check that squad passes this often
    checkSquadMin: 0.25,     //   D-1103 point 1064 (the designer: "lower that to 20% or 25%, pls compute what thje correct number is"): a skill the squad (or the roster) "answers" is one it passes at least this often; 25% is a skill at exactly a third of the quest level (pass = checkAt + checkSlope x (r - 1), r = 1 + (0.25 - 0.85) / 0.9 = 1/3), so held side skills come up; was 0.5 (E-0039 r7: at 0.3 half the checks read 20–50%)
    gateMinChance: 0.5,      //   a check is a gate (fail ends the quest) only if the board's squad passes it at least this often
                             //   (r7: was 0.3; gates at 48% ended 3 hards in playtest 5, the only hard losses once squad 3 came)
    unknownPairDeal: 3,      // combat.md: an Unknown family deals about 3 Weak/Resist pairs or none
    factionFoeWeight: 0.1,   // D-1219 (Claude's, flagged): off its faction's conflict quests and debt raids, a faction enemy type draws a tenth of an ordinary type's weight
    // balance.md: Inn quality-star rows (v4; the lean budget, D-0472 item 1), % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★; row = 1 + the Inn's output above 1 (innRowPerOutput)
innRows: [
      // D-0668 (the designer, 2026-11-15: "i think 1star should be gone by wp 4, 1.5 by wp 8", a tiny chance of 3★ and up even at one work, rows past 7,
      // and past the last row the last step repeats, roster starRow): the
      // common band slides up with work, 3★ and up stay rare; % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★, work 1 to 10; between rows the odds blend (D-0667)
      [54.86, 33, 10, 2, 0.1, 0.03, 0.01], [36.57, 41, 17, 5, 0.3, 0.1, 0.03], [18, 43, 27, 10.6, 1, 0.3, 0.1], [0, 42, 36, 18.8, 2, 1, 0.2],
      [0, 31.5, 40, 22.5, 4, 1.5, 0.5], [0, 21, 42, 29, 5, 2, 1], [0, 10.5, 42, 36.5, 6, 3.5, 1.5], [0, 0, 41, 45.5, 7.5, 4, 2], [0, 0, 35, 49, 9, 4.5, 2.5], [0, 0, 29, 52.5, 10.5, 5, 3],
    ] as number[][],
    innRecruits: 1,          // balance.md: 1 recruit Stranger per staffed week
    innRowPerOutput: 1, // the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8": one row a point of work (D-1057); was 1.43
    // D-0939 (D-0946): the Inn's Wanted notice puts a lean of this strength on every Inn recruit's ticket, no price (the odds at the Inn's
    // full work, the skill rolled from its lowest star up as any skill lean); D-1068: the Captive Market's the same on its captives. The race
    // and gender leans are the Kin notices' (roster's KIN_STRENGTHS: 80 / 95 / 99%, P.tickets.strength)
    innSeekStrength: 'probably' as 'guaranteed' | 'likely' | 'probably' | 'maybe',
    goodsMarkup: [2, 3, 4, 5] as number[], // D-1025, D-1085, D-1103 point 1497 (the designer: "i think market should just be standardized: 2x 3x 4x 5x. and it should close on winters."); was [1.5, 2, 3, 4]
    // D-1103 point 1294: the goods the Market sells from the start, before the company makes them (the designer: "only water and vegetables
    // (because they cause mercs to leave if unfulfilled), and wood (partly because building materila)"; "which ones unlcok from start will be
    // depending on the scenario btw": a scenario sets its own); point 1357: hides ("hides should be a buyable good from start too since its
    // needed for certain early upgrades"), and stone ("yes stone should also be added")
    stallBasics: ['water', 'vegetables', 'wood', 'hides', 'stone'] as string[],
    tierStart: [1, 7, 12, 17], // balance-numbers.md "quests": the level each tier starts at (TIER_START): a quest's materials are its level's tier's (D-1054)
    // D-1097 points 13, 14: half a card's value is gold, the other half a loot pull (P.loot; engine/loot): the drop slots, their kinds and the
    // discount (D-1088) are gone
    squadManpower: 5, // balance-numbers.md "key-table": the easy squad is 2 for good once the company's manpower in use reaches this (SQUAD_MANPOWER, D-1103 point 925; medium and harder ask 3, D-1105)
  },

  // ------------------------------------------------------------ the fight (combat.md, D-0293–D-0297, D-0306, D-0315; balance.md "Foes")
  fight: {
    dt: 0.1,                 // combat.md Open details sketch: fixed time step (s)
    // D-0561 item 6: the clock: from clockAt s (clockBoss in a boss fight) every foe hit grows clockRate a second past it; the
    // 180 s stall Retreat is gone; a hard stop at hardStop s is a safety and counts as a lost fight
    // E-0207: clockAt 30 → 35 (auto-played games, seeds 1-2 x 60: no-Spirit squads' normal fights reached 30 s in 7%, 35 s in 2%; the line is under 5%)
    // the coordinator's ruling (E-0207 solo table): 35 → 45 s and the boss 45 → 60 s: the clock only ends healing stalls, and solo
    // class-against-trait fights won 97%+ still reached 35 s
    // D-0575 (fights at two thirds of their length): 45 / 60 s → 30 / 40 s and 6% → 9% a second (the stall past it ends in two thirds
    // of the time too); the hard stop is a safety, kept
    clockAt: 30, clockBoss: 40, clockRate: 0.09, hardStop: 240,
    // R88 / R95 ("a winnable quest is won for sure", no in-fight luck budgeted; D-1103 point 82: "80% of that quests have 100% chance, the
    // other 20% has 0% chance"; E-0387 build spec section 9): 0, every fight at its derived strength (crits stay). Was 0.3 (E-0043 r8b, the
    // sd of the log of a fight's foe-hit factor, log-uniform, to spread the odds); tests that set it keep doing so
    formSpread: 0,
    // D-0575: the opening keeps its share of the shorter fight: a merc's first attack comes after its cooldown × this (was one
    // full cooldown: a Magic merc's first cast at 5 s of a 13.6 s fight), a foe's within its timer × this (was within one timer)
    opening: 2 / 3,
    critChance: 0.05,        // combat.md sketch
    critMult: 2,
    // R99, Enemy Mods section 4 (each set to the danger budget, T3 as if the squad needed +50% Effectiveness, on the reference fight):
    //   regen: Regenerating, each foe heals by itself this × the squad's mean merc damage a second, every second (the designer: "each one
    //     independently, from the merc's DPS"; 100%, the reference fight's: three mercs on the front foe take 3, it heals 1)
    //   vampDiv: Vampiric, the damage the foes deal heals the most hurt foe (1 + E) ÷ this of it (E the balanced squad's combat Effectiveness, R93)
    //   reflect: Thorns (a Melee or Ranged hit) and Mirrored (a Magic or Spirit hit) hurt the attacker this × that foe's hit (priced on two
    //     mercs of three, from the designer's Ethereal)
    //   ethereal: the foes take this × Melee and Ranged damage (the designer: "halve it")
    //   touched: Fire-, Frost-, Storm-touched: the foes' damage is that element, × this (the designer's example, point 76)
    //   skin: Iron-, Hex-, Radiant-skinned: each foe takes this × all damage until a bomb of its element hits it (the danger budget, × 1.5)
    //   Ambush: the squad at half speed (ambushSpeed) for the first P.foes.length.normal s of each fight, .boss in the boss fight (R90's 10 / 20 s)
    counter: { regen: 1, vampDiv: 3, reflect: 0.75, ethereal: 0.5, touched: 1.5, skin: 2 / 3 },
    ambushSpeed: 0.5,        // D-1001: "mercs 1/2 slower for the first x seconds"
    typeWeak: 2,             // D-1000: Weakness is a flat x2 (was 1.5)
    typeResist: 0.5,         // D-1185 (D-1103 point 746: "just make resistance = halve damage"): Resist is a flat x0.5, no star (was x0.7 to x0.01 by its star, D-1000); no Immune
    // E-0387: the foe table's scales, the foe timers and the boss's shares are gone (fight/foes.ts derives every foe)
    attrHp: 0.01,            // D-0298 sketch: CON 1% HP a point from 10 (D-0556 item 5: STR's fight-wide damage and DEX's cooldown bonus are cut)
    // D-0583 (designer): the place passive by class and position among the living mercs (1 the front, the one the foes hit; a merc alone
    // is at the front): the hit × (1 + this). Melee +10% at the front, nothing at position 2, −10% at position 3 (D-1103 point 1042); Ranged
    // −10% at the front, nothing at position 2, +10% at position 3 (D-1103 point 1035: "ranged merc damage bonus should only be in position 3, not 2 and 3"). D-1109: the class rows'
    // other numbers (cd, pct, tough, all; the moves' rows) are gone with the 18 moves: a merc fights with an ability (R102, P.foes.abilityMods)
    place: { Melee: [0.1, 0, -0.1], Ranged: [-0.1, 0, 0.1] } as Record<string, number[]>,
    nominalPct: 200,         // D-0556 item 9, D-0561 item 10: Power counts an attack at 200%/s (an improvised one at half: its hit is)
    // D-0631 (designer: "half effectiveness (eg half dmage, half healing, etc)"): a merc with no combat skill fights with an ability
    // dealt from a class's own pool, everything it does × this: its damage a second (so its hits, heals, blocks and DoTs) and, in the sim,
    // its effects' sizes (knock back, Weak, Mark, Brace, Rally, Strength; D-1109)
    improvised: 0.5,
    // D-0297: the hand-tuned table per level (balance.md "Foes by quest level"; generated from g(L) = 1.2^(L−1) × lead(L),
    // lead = 1 + 0.02(L − 3) past Lv 3, then tuned by hand). Index L − 1.
    //   foeHp, foeDps: a fight's foe HP and damage a second per squad member (× 1.1^(★ − 1)), shared by its foes
    //   mercHp: a bare merc's HP at that merc level (CON 10); mercDps: base damage a second per 100%/s at that ability level
    table: [
      { lead: 1, foeHp: 500, foeDps: 0.6, mercHp: 100, mercDps: 10 }, // L1
      { lead: 1, foeHp: 600, foeDps: 0.72, mercHp: 120, mercDps: 12 }, // L2
      { lead: 1, foeHp: 720, foeDps: 0.86, mercHp: 144, mercDps: 14.4 }, // L3
      { lead: 1.02, foeHp: 881, foeDps: 1.06, mercHp: 173, mercDps: 17.28 }, // L4
      { lead: 1.04, foeHp: 1078, foeDps: 1.29, mercHp: 207, mercDps: 20.74 }, // L5
      { lead: 1.06, foeHp: 1319, foeDps: 1.58, mercHp: 249, mercDps: 24.88 }, // L6
      { lead: 1.08, foeHp: 1612, foeDps: 1.93, mercHp: 299, mercDps: 29.86 }, // L7
      { lead: 1.1, foeHp: 1971, foeDps: 2.36, mercHp: 358, mercDps: 35.83 }, // L8
      { lead: 1.12, foeHp: 2408, foeDps: 2.89, mercHp: 430, mercDps: 43 }, // L9
      { lead: 1.14, foeHp: 2941, foeDps: 3.53, mercHp: 516, mercDps: 51.6 }, // L10
      { lead: 1.16, foeHp: 3591, foeDps: 4.31, mercHp: 619, mercDps: 61.92 }, // L11
      { lead: 1.18, foeHp: 4384, foeDps: 5.26, mercHp: 743, mercDps: 74.3 }, // L12
      { lead: 1.2, foeHp: 5350, foeDps: 6.42, mercHp: 892, mercDps: 89.16 }, // L13
      { lead: 1.22, foeHp: 6527, foeDps: 7.83, mercHp: 1070, mercDps: 106.99 }, // L14
      { lead: 1.24, foeHp: 7960, foeDps: 9.55, mercHp: 1284, mercDps: 128.39 }, // L15
      { lead: 1.26, foeHp: 9706, foeDps: 11.65, mercHp: 1541, mercDps: 154.07 }, // L16
      { lead: 1.28, foeHp: 11833, foeDps: 14.2, mercHp: 1849, mercDps: 184.88 }, // L17
      { lead: 1.3, foeHp: 14421, foeDps: 17.31, mercHp: 2219, mercDps: 221.86 }, // L18
      { lead: 1.32, foeHp: 17571, foeDps: 21.09, mercHp: 2662, mercDps: 266.23 }, // L19
      { lead: 1.34, foeHp: 21405, foeDps: 25.69, mercHp: 3195, mercDps: 319.48 }, // L20
      { lead: 1.36, foeHp: 26070, foeDps: 31.28, mercHp: 3834, mercDps: 383.38 }, // L21 (hard quests at Lv 20 run to 22)
      { lead: 1.38, foeHp: 31744, foeDps: 38.09, mercHp: 4601, mercDps: 460.05 }, // L22
      { lead: 1.4, foeHp: 38644, foeDps: 46.37, mercHp: 5521, mercDps: 552.06 }, // L23
      { lead: 1.42, foeHp: 47036, foeDps: 56.44, mercHp: 6625, mercDps: 662.47 }, // L24
      { lead: 1.44, foeHp: 57238, foeDps: 68.69, mercHp: 7950, mercDps: 794.97 }, // L25
    ],
    // combat.md sketch (D-0294, D-0308): ability mod count odds by the battle skill's star (0..5 mods)
    modOdds: {
      1: [50, 50], 1.5: [20, 65, 15], 2: [0, 60, 35, 5], 2.5: [0, 25, 55, 20], 3: [0, 0, 55, 40, 5], 3.5: [0, 0, 20, 60, 20],
      4: [0, 0, 0, 60, 39, 1], 4.5: [0, 0, 0, 20, 77, 3], 5: [0, 0, 0, 0, 90, 10],
    } as Record<number, number[]>,
    traits: { tallDamage: 0.05, tallCooldown: 0.05, shortDodge: 0.05, shortDamage: -0.05, sharpCrit: 0.05 }, // D-0298; shortDodge is inert: no dodging (D-1103 point 108, E-0387 section 1)
    modPower: 0.1,           // D-0294: a mod is worth about +10% damage (Power counts each at this; combat.md Open details "Power")
    estimateBands: [0.9, 0.65, 0.35], // sketch: the estimate's word by win chance: safe, favoured, close, else outmatched
    estimateGuessSeconds: 14, // D-0561 item 7: a normal fight lasts about 20 s (the estimate's first guess for time-limited mods); D-0575: 14 s
    estimateFrontFirst: 0.5, // sketch (E-0039 playtest r3): the share of the estimate that loses the squad's damage front merc first (the sim's targeting) rather than pooling HP; 0.5 tracks the sim for two-merc squads
    // estimateFight's win chance = 1 / (1 + (ratio ÷ mid)^−k), ratio = time to wipe ÷ time to kill. E-0039 r4: fit by calib.ts
    // to 22,000 sim fights (real squads, first fights and HP-carried later ones; was 3.5 / 1.4 from 600)
    estimateSteep: 3, estimateMid: 1.5,
    // E-0043 r8a: the shown odds (board, run screen, auto-player) play the real fight out this many times with HP carried
    // (fight/index.ts playOut; local seeds, never s.rng), stopping at the first count (or half the runs) when every run so far won or every
    // one lost; the analytic estimate below under-read a fight's HP cost 1.3–2.3× (E-0042) and its bins sat up to 20 points off
    oddsRuns: 64, oddsFirstRuns: 24,
    healAfterFight: 0.15,    // D-0324: after each fight in a run, each merc in the squad heals 15% of max HP (designer's sketch); injuries stay
    estimateCarry: 1.1,      // E-0039 r4 (measured, calib.ts): estimateQuest carries this × each fight's HP loss to the next (a bad fight leaves less than the mean; 1 read medium quests 0.65 against the sim's 0.59). r6: 1.3 → 1.1 with D-0324's heal (hard +1 est 0.67 / sim 0.68, medium 0.89 / 0.86)
    // E-0207 (D-0561 item 10, recalibrated once for the rebuilt estimate; balance.ts --fit, sim ÷ estimate over mixed-class fights):
    // [fight length, foe damage a second] by the squad's size (the mercs who start the fight), then × each battle mod the quest has
    // D-0575: refit once after the pace (balance.ts --fit, the opening and foe hits 2.8; at 2.9 it reads within 0.99 to 1.01)
    // D-0582: refit at foe hits 3.0 with D-0583's place passive in the estimate (it read 0.98 to 1.05; now 0.99 to 1)
    estimateCal: {
      'squad 1': [1.15, 1.17], 'squad 2': [1.09, 1.15], 'squad 3': [1.1, 1.41],
      Thorns: [1, 0.91], Regenerating: [1.07, 0.98], // E-0387 Build 3: Swarm, Single target and Evasive gone with their mods
    } as Record<string, [number, number]>,
    // E-0387 build spec section 1 (R91, R94): a merc in a fight: max HP = wpHp × base WP at its working level (× CON, attrHp); damage a
    // second = wpDps × base WP at its ability level (× Tall/Short, × its room relic's Effectiveness). Replace the level table's mercHp / mercDps.
    wpHp: 50,                // R91 (D-1103 points 86-88): merc HP = 10 × its damage a second before Effectiveness = 50 × base WP
    wpDps: 5,                // R94 (D-1103 point 82): "put multiplier as 5 then for wp -> dps"
  },

  // ------------------------------------------------------------ the foe generator (R88-R100 with the derived length, D-1103 points 132-162; E-0387 build spec sections 2-5)
  // The foes of every fight are dealt with the quest card (R100 step 1) and derived on paper from the balanced merc of its difficulty and
  // level (R93-R94): no foe table, no enemy budget, no squad-size or mod threat (the counter mods sit outside the budget, R99).
  foes: {
    versionBonus: 0.5,       // R100 step 2 (Claude's, D-1103 point 142): a foe's weight × (1 + this a rarity step): normal 1, elite 1.5, boss 2
    roll: [0.9, 1.1] as [number, number],   // R100 step 2 (D-1103 point 139): each foe's weight × uniform(roll)
    count: [1, 3] as [number, number],      // R100 step 1: foes a fight, random, every difficulty (point 136's 2-4, then the designer's 1-3 for clutter, D-1103 point 310); no mod moves it (point 132)
    fightShare: 0.15,        // R100 step 4 (Claude's 15%): a normal fight deals this share of the squad's max HP (nobody falls)
    // R100 step 5 / R95 ("a later simulation may add a slight multiplier"), E-0387 power bands: × 1 ÷ 1.18 puts the balanced squad at one
    // injury (R95 "a balanced fight may cost one"); Claude's reading, flagged. On the last fight's foe damage only (easy's one fight too)
    edgeMargin: 0.85,
    length: { normal: 10, easy: 12, boss: 20 } as Record<string, number>, // R90 (D-1103 point 57: 10 s, a boss 20 s); point 138: easy's elite-led fight 12 s
    cooldown: 2,             // Claude's, open (Foe Archetypes: waits for the combat rework): section 4's reference c, the shortest R94's whole numbers allow; a foe ability's normal cooldown
    slowCd: 2, quickCd: 0.5, // Foe Archetypes sections 1, 5: Heavy Attack and the Slow variants twice the cooldown (and so twice the hit), Quick Attack half
    mediumElite: 0.5,        // R100 step 1 (point 136: "sometimes on medium"; Claude's, point 143): a medium quest has an elite (in its first normal fight) this often
    fights: { easy: [1, 1], medium: [2, 2], hard: [2, 3], nightmare: [3, 3] } as Record<string, [number, number]>, // R88 (D-1103 point 49): hard 2 or 3 at random
    leeway: [0.8, 1] as [number, number],   // R95 (D-1103 point 82): easy's budget × uniform(leeway)
    questRoll: [0.95, 1.05] as [number, number], // R96 (point 83): the quest's ±5% roll on its foes and its reward (quest/board.ts fillRewards, D-1103 point 628)
    // R93: the balanced merc's combat Effectiveness E(d, L) = (1 + relic) × (1 + modWorth × mods) × pack − 1, relic and mods linear between
    // the jump levels (principle 12), clamped at the ends: the held relic 0 / 0 / 5 / 15 / 30% (D-1237, D-1238: R72's share, BT-025; was the
    // room half 2.5 / 10 / 22.5), the ability mods 0.5 / 0.95 / 1.95 / 3.41 / 4.1
    eLevels: [1, 6, 11, 16, 21] as number[],
    relic: [0, 0, 0.05, 0.15, 0.3] as number[],
    mods: [0.5, 0.95, 1.95, 3.41, 4.1] as number[],
    modWorth: 0.1,           // D-0294, point 106: an ability mod is worth +10% (also a foe's ability mod on its damage weight, point 135)
    // R93: the balanced pack by difficulty, from the item worths (D-1103 point 321: T1-T2 +15%, T3 +25%, T4 +35%; the designer: the foes grow
    // with the items): medium (1.15 x 3) / 3, hard (1.15 + 1.15 + 1) / 3 x 1.25, nightmare (1.15 + 1 + 1) / 3 x 1.25 x 1.35; was 1.1 / 1.28 / 1.612
    pack: { easy: 1, medium: 1.15, hard: 1.375, nightmare: 1.771875 } as Record<string, number>,
    rankWant: { S: 3, w: 1, '-': 0 } as Record<string, number>, // Foe Archetypes section 1 step 2: strong 3, weak 1
    modStar: { normal: 1, elite: 2, boss: 3 } as Record<string, number>, // point 141: a foe's ability-mod count from P.fight.modOdds at this star by version
    // Enemy Mods section 2 (R98): starred mods by difficulty: how many the quest deals and their stars (half steps, rolled per mod)
    starred: { easy: { n: 1, stars: [1, 1] }, medium: { n: 1, stars: [1, 1.5] }, hard: { n: 2, stars: [2.5, 3.5] }, nightmare: { n: 2, stars: [3.5, 4.5] } } as Record<string, { n: number; stars: [number, number] }>,
    starCurve: [1.2, 1.8] as [number, number], // R98: f(★) = 1.2 + 1.8 × ((★ − 1) ÷ 4)², the relic curve
    poisonStar: 1.1,         // R98: starred Poisonous adds a DoT of 1.1 × (f − 1) of the hit (whiff included)
    dotSeconds: 3,           // Foe Archetypes section 4 (point 100): a DoT runs over the next 3 s
    // Foe Archetypes 5b (points 106, 110; R102: one table for foes and mercs, D-1109), each mod worth about +10%: Potent +10% hit, Keen +10%
    // crit (× critMult), Quick cooldown × 0.917, Heavy cooldown × 1.5 and hit × 1.68 (these three folded into the hit and cooldown by the builders,
    // dealLine and fightMerc), Guarded a Block of 11% of its HPS × its cooldown on its own next hit taken, Leeching heals itself 10.5% of its HPS
    // × its cooldown each use, Poisonous a DoT of 11% of each hit over dotSeconds, Stunning knocks the target's bar back 10% of its own cooldown,
    // Weakening the target Weak 15% for ¾ of its cooldown, Strengthening another ally Strength 15% for ¾ of its cooldown, Berserking and
    // Executioner × (1 + 0.22 × the share of HP lost: its own, the target's), Slow Start +2% a use up to +20%, Lumbering +15% falling 2% a use
    // to +5%, Element its damage an element at +10% (a merc's 'to X'; folded into the hit). The sim plays the rest for both sides
    abilityMods: {
      Potent: { hit: 1.1 }, Keen: { crit: 0.1 }, Quick: { cd: 0.917 }, Heavy: { cd: 1.5, hit: 1.68 },
      Guarded: { block: 0.11 }, Leeching: { heal: 0.105 }, Poisonous: { dot: 0.11 },
      Stunning: { knock: 0.1 }, Weakening: { weak: 0.15, time: 0.75 }, Strengthening: { str: 0.15, time: 0.75 },
      Berserking: { scale: 0.22 }, Executioner: { scale: 0.22 }, 'Slow Start': { step: 0.02, max: 0.2 }, Lumbering: { start: 0.15, step: -0.02, min: 0.05 },
      Element: { hit: 1.1 },
    } as Record<string, { hit?: number; crit?: number; cd?: number; block?: number; heal?: number; dot?: number; knock?: number; weak?: number; str?: number; time?: number; scale?: number; step?: number; max?: number; start?: number; min?: number }>,
    // E-0387 (balanced on paper; D-1109 leaves it): the ability mods the foe generator deals, today's seven. The full pool could be dealt to
    // foes now that the sim plays every mod on both sides; not done until the paper prices it (flagged in D-1109)
    dealtMods: ['Potent', 'Keen', 'Quick', 'Heavy', 'Guarded', 'Leeching', 'Poisonous'] as string[],
  },

  // ------------------------------------------------------------ loot: a budget becomes things (docs/design/loot.md; D-1097, D-1098, D-1099; engine/loot)
  loot: {
    // D-1098 points 14, 15 (the designer: "yup that sounds good", "mythic++ should be 0.0005% chance"): the base odds a tier, %, Common to
    // Mythic++; by word 60.0 / 26.8 / 10.1 / 2.69 / 0.333 / 0.0164%, fitted so the difficulties' IR below are exactly the thresholds (point 13)
    base: [38.099, 22.698, 15.3, 11.5, 6.046, 3.948, 1.427, 0.572, 0.303, 0.03, 0.0095, 0.0064, 0.0005] as number[], // D-1100 (the designer: "lower the base odds a bit so that E and E+ are 2%", "and R and R+ are 10% (both combined btw)"): Rare 10%, Epic 2% by word, each word's tier split kept, Common taking the rest (Claude's); was [37.6, 22.4, 15.3, 11.5, 6.11, 3.99, 1.92, 0.77, 0.303, 0.030, 0.0095, 0.0064, 0.0005]
    // D-1100 (replaces D-1098 points 3 and 13 for the difficulties): each difficulty's odds by word, in %: Common, Uncommon, Rare, Epic,
    // Legendary, Mythic (a word's "+" tiers split it as the base odds do, Claude's; its highest word with odds is its cap). The designer,
    // verbatim: "easy: 90% common 10% uncommon. medium: rare should be around 10%. epic around 1%. hhard epic is around 5%. nightmare epic is
    // around 10%. legendary rate iis good." (and "change easy so it can no longer drop rate, and just max at uncommon"). Claude's: a word
    // the designer did not name keeps its old ratio to the other unnamed words and they share the rest (medium Common = Uncommon; hard
    // Common = Uncommon = Rare; nightmare Common = Uncommon = Rare); Legendary keeps its old 1.0% (hard) and 3.0% (nightmare), Mythic 0.1%.
    // Requests read their difficulty's (a Supply easy's); lootboxes and the Inn keep the base odds and an increased rarity (boxIr, ticketIrPerWp)
    odds: { easy: [90, 10, 0, 0, 0, 0], medium: [44.5, 44.5, 10, 1, 0, 0], hard: [30, 30, 30, 9, 1, 0], nightmare: [25, 25, 25, 20, 4.9, 0.1] } as Record<string, number[]>, // D-1103 point 1114: the designer's, medium's Common and Uncommon back to 44.5 so it adds to 100 and Rare is 10% (point 1276: "up to u"; point 1114 had 39.5 each, adding to 90) (was medium 44.5 / 44.5 / 10 / 1, hard 31.3 / 31.3 / 31.4 / 5 / 1, nightmare 29 / 29 / 28.9 / 10 / 3 / 0.1)
    // D-1100 point 28, the designer: "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so
    // everything should feel the same" / "make it: 50%, 40%, 25%, 10% i think.": each draw is Gold (the budget left in gold, the pull ends)
    // with its source difficulty's chance (a Supply easy's, a Broker request its difficulty's, a box's contents its source's); else a rarity
    // from `odds`. The loot rows hold no gold
    goldChance: { easy: 0.5, medium: 0.4, hard: 0.25, nightmare: 0.1 } as Record<string, number>,
    variance: 0.1,           // D-1092, D-1098 point 32: each draw multiplies the budget left by 1 ± this (uniform, Claude's)
    draws: 2,                // D-1098 point 30, D-1100 (the designer: "make it two at most instead of three"): the second draw that is not gold ends the pull, the rest in gold
    // D-1098 points 8, 21 (D-1099 point 2): a lootbox's contents' IR by its star: (1 + IR) grows by the same factor a half star, x1 at 1★
    // to x(1 + boxTopIr) at 5★ (51^(1/8) = 1.635 a half star); the contents are capped at Mythic (tier 12), never a box inside (gold drawn, D-1099 point 20)
    boxTopIr: 50, boxCap: 12,
    // D-1094 point 32 (captives.md): a recruit or captive ticket's value = base + perStar x (star - 1) gold, rounded
    ticketValue: { base: 10, perStar: 22.5 },
    // D-1103 point 1504 (the designer: "pls change so the recruits start at 2* instead for loot. we want it to be valuable instead of
    // worthless compared to inn"; "i think easy should give up to 3*. medium to 4*"; "medium average at 21 should be 3.5 hard 3.9.
    // nightmare 4.3."; "i think token value is best"; "the key thing about them should be RARITY not value. 5* for example is a hIgh
    // rarity low value item"): a recruit or captive ticket a pull deals costs a flat token from the budget, and its star is rolled as the
    // Inn's (the best of n one-roll draws, P.roster.ticketOne) with n = `workers` x a Lv-L merc's WP / a Lv 1 merc's (L the source's
    // level), plus `up`, within the floor and the difficulty's cap. The workers are Claude's, solved on paper so the Lv 21 means are the
    // designer's (medium 3.5, hard 3.9, nightmare 4.3; nightmare a half star up so its low levels stay sane); easy 1 worker (no target).
    unitTicket: { token: 10, floor: 2, rolls: { easy: { workers: 1, cap: 3, up: 0 }, medium: { workers: 1.54, cap: 4, up: 0 }, hard: { workers: 5.59, cap: 5, up: 0 }, nightmare: { workers: 3.82, cap: 5, up: 0.5 } } as Record<string, { workers: number; cap: number; up: number }> },
    skillXpScale: { specific: 3.353, random: 4.4745, generic: 2.4448 } as Record<string, number>, // D-1100 point 29: a Skill XP item's value (and XP) = the easy reward at its level x its form's scale; the scale makes each form's 4★ worth the lowest nightmare loot part at Lv 17, nightmare's first level (budget x (1 - COIN_SHARE.nightmare) x (1 - variance)), so every nightmare draw fits a 4★, never above the old x5 ("reduce": Random keeps x5) (R66; the paper's skillXpScale); was { specific: 3.3949, random: 4.4095, generic: 2.4567 }
    // D-1100 point 25, the designer: "i suggest lowering the 1* random/specific skill xp item to be half that.": a 1★ Random or Specific
    // Skill XP item's value (and its XP, which is its value) x this (45 gold, was 90)
    skillXpOneStar: 0.5,
    // D-1099 point 6 (the designer: "war room should instead add weight to the chosen row"): the weight a War Room lean adds to its row.
    // D-1099 point 17 (the designer): a War Room lean multiplies its row's weight; the tier-4 Super lean upgrade makes it superLeanMult (the Broker's Hall's lean
    // the same leanMult). D-1103 point 1070 (the designer: "make quest reward leans stronger. right now its 2x right? make it 4x."): 4, was 3
    // D-1103 point 1138 (the designer: "pls change the quest leans, i think right now its 4x 8x 16x. change it to 4x 6x 8x"): Reward targeting
    // (T2) 4x, the T3 Strong lean 6x (new), the T4 Super lean 8x
    leanMult: 4, strongLeanMult: 6, superLeanMult: 8, // D-1103 point 1078 (the designer: "super lean should be 8x then 16x"): 8, was 5
    // D-1103 point 1138 (the designer: "so the do not drop allows you to pick AT MOST ONE goods, and it will have reduced chance to drop by 80%.
    // gold cannot be chosen."): the War Room's T3 Do not drop: the one kind picked weighs this x its row's weight (was out of every draw, point 1116)
    offMult: 0.2,
    // D-1099 point 16 (the designer: easy 70%, medium 60%, hard 50%, nightmare 40% coin): a quest card's gold part, the share of its budget paid
    // in gold before its loot pull (the rest), by the card's tier, so the gold part and the pull's gold land on the share. Written by tools/balance-apply.mjs
    questGold: { easy: 0.7, medium: 0.6, hard: 0.5, nightmare: 0.4 } as Record<string, number>, // D-1100 (D-1099 point 16), the designer's: a reward pays this share of its budget in gold and gives the rest to the loot engine (easy 70%, medium 60%, hard 50%, nightmare 40%; a request easy's); the pull's own gold comes on top
    // D-1098 point 37, D-1099 points 9 and 11: the ticket rows' weights, fitted on paper to the counts a game the key table needs (recruits:
    // the manpower rows less the ladder's; captives: half of that, the designer's "captive tickets per game to be half of mercs for now";
    // relics: the relic slots the Effectiveness split fills). Written by tools/balance-apply.mjs; a row's own `weight` stands where absent
    ticketWeights: { recruit: 7.56, captive: 1.46, relic: 52.6, box: 1.33 } as Record<string, number>, // balance-numbers.md "loot": D-1098 point 37, D-1099 points 9 and 11: each ticket row's weight fitted so loot deals the tickets a game the rows need: recruits = (the Lv 21 manpower less the starters) x RECRUIT_FACTOR (2.5, D-1169) less the ladder's recruits; captives = half (the manpower the rows add less the ladder's recruits); relics (D-1179) = RELICS_PER_MERC (1.5, D-1103 point 1073) relics a merc on the manpower row at each anchor's star from T1, less the ladder's relic Unknowns, each tier (the Reliquary's outside, as the Inn's: D-1103 point 710); the box row's so no difficulty deals a box in more than 10% of its quests at any level (R61, D-1100 point 14); was { recruit: 2.26, captive: 0.436, relic: 11.2, box: 1.24 }
    // D-1097 points 8, 15: the easy quest's whole reward (gold) at each level, Lv 1 to 21: an item's value is this at its level. Written by
    // tools/balance-apply.mjs from the paper's quest('easy', L) (2 mercs to Lv 11, 3 from Lv 12, at the threat a level below, x 1.75 x 10 gold a WP)
    easyReward: [22, 33, 88, 112, 137, 166, 199, 237, 281, 331, 387, 448, 514, 589, 678, 786, 919, 1078, 1258, 1453, 1655] as number[], // D-1097 points 8, 15: the easy quest's whole reward (gold) at each level, Lv 1 to 21: an item's value is this at its level (the paper's quest('easy', L))
    // D-1097 (currency.md "Values"): each item's level by its star, by kind and form; a half star's level the rounded mean of its neighbours'
    // (D-1098 point 25, Claude's). Raises 2½★ to 5★ on the star cap's levels (point 25); Skill XP's form spread 2 levels either way (point 10)
    itemLevel: {
      'skillXp:specific': { 1: 1, 2: 6, 3: 11, 4: 16, 5: 21 },
      'skillXp:random': { 1: 1, 2: 4, 3: 9, 4: 14, 5: 19 },
      'skillXp:generic': { 1: 3, 2: 8, 3: 13, 4: 18, 5: 21 },
      'raise:specific': { 2.5: 11, 3: 13, 3.5: 15, 4: 17, 4.5: 19, 5: 21 },
      'raise:volatile': { 2.5: 11, 3: 13, 3.5: 15, 4: 17, 4.5: 19, 5: 21 },
      'raise:generic': { 2: 11, 2.5: 13, 3: 15, 3.5: 17, 4: 19, 4.5: 21, 5: 21 }, // D-1103 point 3: the 2★ only for the ladder's fixed raise (loot deals 2½★ up), its level the specific 2★'s cap level (9) + 2 as the others
      'raise:best': { 2.5: 11, 3: 13, 3.5: 15, 4: 17, 4.5: 19, 5: 21 }, // D-1120 (FT-035): the best-skill raise is worth a specific raise of its star
      'addSkill:craft': { 1: 16, 2: 17, 3: 18, 4: 20, 5: 21 },
      'addSkill:martial': { 1: 16, 2: 17, 3: 18, 4: 20, 5: 21 },
      'addSkill:volatile': { 1: 16, 2: 17, 3: 18, 4: 20, 5: 21 },
      // D-1097 point 20: the items whose power does not scale: one fixed star, its level on the tier rows (1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21)
      attrTrade: { 3: 11 }, rerollAttack: { 3: 11 }, annul: { 4: 16 },
      // D-1237: the orbs' power does not scale either: their star's level on the tier rows, a half star the rounded mean (as above)
      reroll: { 2: 6, 2.5: 9, 3: 11, 3.5: 14, 4: 16, 4.5: 19, 5: 21 }, exalt: { 2: 6, 2.5: 9, 3: 11, 3.5: 14, 4: 16, 4.5: 19, 5: 21 },
    } as Record<string, Record<number, number>>,
    // D-1098 points 27 to 38, D-1099 point 7: THE loot table, one row a loot type. `cells`: what the row gives at each rarity tier (0 Common ..
    // 12 Mythic++), its options equally likely (point 29): 'gold'; 'goods:T' (whole units of one good of tier T, point 16); 'recruit:★',
    // 'captive:★', 'relic:★', 'box:★' (a ticket's or box's star: recruit and box half a tier above it, captive and relic a tier,
    // points 22 to 24); 'item:kind:form:★' (D-0972's rarities, a half star the "+" tier between); 'item:skillXp:form' (its star the highest
    // that fits the budget, D-1097 points 28, 33). `price`: the budget a gold of its value costs (point 36). `weight`: its weight among the
    // rows at a tier (points 31, 38). `unlock` (D-1099 point 7): 'always'; 'goods' (tier T once the source's level is in tier T - 1, D-1100 point 21);
    // 'prison' (the pens stand). D-1178: the relic row is open from week 1. Gold, goods, relic tickets and boxes take all the budget left (point 32).
    rows: [
      { row: 'goods', price: 0.8, weight: 1, unlock: 'goods', cells: { 0: ['goods:1'], 1: ['goods:2'], 2: ['goods:3'], 3: ['goods:4'] } },
      { row: 'recruit', price: 1, weight: 0.5, unlock: 'always', cells: { 1: ['recruit:1'], 2: ['recruit:1.5'], 3: ['recruit:2'], 4: ['recruit:2.5'], 5: ['recruit:3'], 6: ['recruit:3.5'], 7: ['recruit:4'], 8: ['recruit:4.5'], 9: ['recruit:5'] } },
      { row: 'captive', price: 1, weight: 0.3, unlock: 'prison', cells: { 1: ['captive:1'], 2: ['captive:1.5'], 3: ['captive:2'], 4: ['captive:2.5'], 5: ['captive:3'], 6: ['captive:3.5'], 7: ['captive:4'], 8: ['captive:4.5'], 9: ['captive:5'] } }, // D-1103 point 1115: half a tier above its star, as a recruit (was a whole tier)
      // D-1237 (the designer: "5* relic remains at legendary. but 4* can drop to rare+"; the rest Claude's fill, a tier holding two stars
      // splits evenly): 1★ and 1½★ Uncommon, 2★ and 2½★ Uncommon+, 3★ and 3½★ Rare, 4★ Rare+, 4½★ Epic and Epic+, 5★ Legendary and above
      { row: 'relic', price: 1, weight: 0.2, unlock: 'always', cells: { 2: ['relic:1', 'relic:1.5'], 3: ['relic:2', 'relic:2.5'], 4: ['relic:3', 'relic:3.5'], 5: ['relic:4'], 6: ['relic:4.5'], 7: ['relic:4.5'], 8: ['relic:5'], 9: ['relic:5'], 10: ['relic:5'], 11: ['relic:5'], 12: ['relic:5'] } },
      // D-1103 point 2454 (the designer: "any skill XP book should be more commonly dropping"; "we want to keep relic share intact"; "my ideal
      // distribution is something like: reroll orb 5-10, healing potion 5-10, any skill xp 10, raise main skill 30, annul/attribute/reroll
      // attack 30, raise ANY skill 60, exalt orb 60, add a craft skill 100"): every item its own row, its weight fitted so 1 in N nightmare
      // quests at Lv 20 gives it, the relic, recruit and captive rows untouched. Point 2459 ("lower the relic fraciton then to make space. i think
      // 25% 30% 35% is fine"): refitted to the full list, the same weights before and after the Reliquary. The orbs no longer weigh the relic row's (D-1237's reading).
      // D-1237: the orbs, from 2★, once the Reliquary stands: a reroll at the relic ticket's rarity of its star ("5* reroll is roughly
      // equivalent to a 5* relic rarity"), an exalt four tiers (two words) above its star's own (2★ Epic to 5★ Mythic++)
      { row: 'reroll', price: 1, weight: 31, unlock: 'reliquary', cells: { 3: ['item:reroll:2', 'item:reroll:2.5'], 4: ['item:reroll:3', 'item:reroll:3.5'], 5: ['item:reroll:4'], 6: ['item:reroll:4.5'], 7: ['item:reroll:4.5'], 8: ['item:reroll:5'], 9: ['item:reroll:5'], 10: ['item:reroll:5'], 11: ['item:reroll:5'], 12: ['item:reroll:5'] } },
      { row: 'exalt', price: 1, weight: 9, unlock: 'reliquary', cells: { 6: ['item:exalt:2'], 7: ['item:exalt:2.5'], 8: ['item:exalt:3'], 9: ['item:exalt:3.5'], 10: ['item:exalt:4'], 11: ['item:exalt:4.5'], 12: ['item:exalt:5'] } },
      // D-1122 (D-1103 points 397, 399, 427): the specific Skill XP and the specific raise left this table: only a faction deals them
      // (P.factions.lootRows, at the cells they held here). The any-skill Skill XP from Uncommon+ (was Rare, Rare+)
      { row: 'skillXp', price: 1, weight: 1, unlock: 'always', cells: { 2: ['item:skillXp:random'], 3: ['item:skillXp:random'] } },
      { row: 'anyXp', price: 1, weight: 44, unlock: 'always', cells: { 3: ['item:skillXp:generic'], 4: ['item:skillXp:generic'], 5: ['item:skillXp:generic'] } },
      // D-1120 (FT-035): the best-skill raise ('raise:best') sits a tier (half a rarity word) below the specific raise of its star
      { row: 'raise', price: 1, weight: 10, unlock: 'always', cells: { 4: ['item:raise:best:2.5'], 5: ['item:raise:best:3'], 6: ['item:raise:best:3.5'], 7: ['item:raise:best:4'], 8: ['item:raise:best:4.5'], 9: ['item:raise:best:5'] } },
      { row: 'raiseAny', price: 1, weight: 21, unlock: 'always', cells: { 7: ['item:raise:generic:2.5'], 8: ['item:raise:generic:3'], 9: ['item:raise:generic:3.5'], 10: ['item:raise:generic:4'], 11: ['item:raise:generic:4.5'], 12: ['item:raise:generic:5'] } },
      { row: 'raiseVolatile', price: 1, weight: 7, unlock: 'always', cells: { 5: ['item:raise:volatile:2.5'], 6: ['item:raise:volatile:3'], 7: ['item:raise:volatile:3.5'], 8: ['item:raise:volatile:4'], 9: ['item:raise:volatile:4.5'], 10: ['item:raise:volatile:5'] } },
      { row: 'addCraft', price: 1, weight: 3, unlock: 'always', cells: { 4: ['item:addSkill:craft:1'], 5: ['item:addSkill:craft:1.5'], 6: ['item:addSkill:craft:2'], 7: ['item:addSkill:craft:2.5'], 8: ['item:addSkill:craft:3'], 9: ['item:addSkill:craft:3.5'], 10: ['item:addSkill:craft:4'], 11: ['item:addSkill:craft:4.5'], 12: ['item:addSkill:craft:5'] } },
      { row: 'addMartial', price: 1, weight: 3, unlock: 'always', cells: { 4: ['item:addSkill:martial:1'], 5: ['item:addSkill:martial:1.5'], 6: ['item:addSkill:martial:2'], 7: ['item:addSkill:martial:2.5'], 8: ['item:addSkill:martial:3'], 9: ['item:addSkill:martial:3.5'], 10: ['item:addSkill:martial:4'], 11: ['item:addSkill:martial:4.5'], 12: ['item:addSkill:martial:5'] } },
      { row: 'addVolatile', price: 1, weight: 5, unlock: 'always', cells: { 8: ['item:addSkill:volatile:2'], 9: ['item:addSkill:volatile:2.5'], 10: ['item:addSkill:volatile:3'], 11: ['item:addSkill:volatile:3.5'], 12: ['item:addSkill:volatile:4'] } },
      // D-1103 point 413 (was D-1112's star-by-rarity cells): a healing potion works like Skill XP: drawn once, its star the highest whose
      // value (the star's injury fee) fits the budget left. Point 2454 ("healing potion is too rare?"): Uncommon+ to Rare+ (was Rare alone)
      { row: 'heal', price: 1, weight: 55, unlock: 'always', cells: { 3: ['item:heal'], 4: ['item:heal'], 5: ['item:heal'] } },
      { row: 'attrTrade', price: 1, weight: 25, unlock: 'always', cells: { 6: ['item:attrTrade'], 7: ['item:attrTrade'] } },
      { row: 'rerollAttack', price: 1, weight: 25, unlock: 'always', cells: { 6: ['item:rerollAttack'], 7: ['item:rerollAttack'] } },
      { row: 'annul', price: 1, weight: 25, unlock: 'always', cells: { 6: ['item:annul'], 7: ['item:annul'] } },
      { row: 'box', price: 0.9, weight: 1, unlock: 'always', cells: { 1: ['box:1'], 2: ['box:1.5'], 3: ['box:2'], 4: ['box:2.5'], 5: ['box:3'], 6: ['box:3.5'], 7: ['box:4'], 8: ['box:4.5'], 9: ['box:5'] } },
    ] as { row: string; price: number; weight: number; unlock: 'always' | 'goods' | 'prison' | 'reliquary'; cells: Record<number, string[]> }[],
  },

  // ------------------------------------------------------------ factions, part 1: the favour economy (D-1122; docs/design/factions.artifact.html "The math")
  factions: {
    building: 'Embassy',     // D-1103 points 351, 355, 364: the T2 Negotiation production building whose tiles make favour; building it opens factions (D-0799)
    favourWp: 0.5,           // D-1103 point 377: a favour point is a good worth 0.5 WP (5 gold at P.base.wpToGold); the Embassy makes 1 / favourWp = 2 a WP, no penalty (point 379)
    debtWp: 0.25,            // D-1103 point 369: a point below 0 is worth half (shown only: debt has no recovery of its own, point 380)
    workerShare: 0.5,        // D-1103 point 352: the Embassy takes at most half the factions in workers (9 factions: 4)
    // D-1103 point 375 (the ladder) and the page's table (total decay in favour a week, points 370-382); point 425: from 10, 1 a week,
    // never below 10; below 0 none (debt, point 380). Point 377 (a fixed amount of the reached step) gave way to point 1239 (decayCurve below)
    ladder: [10, 20, 40, 80, 160, 320, 640, 1000] as number[],
    // D-1103 point 1239 (the designer: "pls propose how to make the decay rate smooth insted of laddering at certain checkpoints"; "your
    // proposal is ok but for 1000 should be 100"; "we want decay rate at 40 to be maintained, so just make the curve smooth to that then ramp
    // up", "because 40 is the first "non-gift" gift, the first tier of real gifts"): the decay a week is one curve of favour, straight lines
    // between these (favour, decay) points, held past the last; the gift lane fills by what that decay is worth less the unit lane's share
    // (factions/index.ts giftRate), so the gift and the decay match at every favour. 40, 160 and 640 are the formula's (balance-numbers.md
    // "factions": (one Embassy worker's WP at the value step's row + the free step's share) / favourWp, whole favour); 20 (none; point 1248, was 10) and 1000 the designer's
    decayCurve: [[20, 1], [40, 1], [40, 19], [160, 38], [640, 81], [1000, 100]] as [number, number][], // balance-numbers.md "factions": D-1103 point 1239: the decay a week is one curve of favour, straight lines between these (favour, decay) points; at each value step (one Embassy worker's WP at its row, the row's Merc WP (its toggles in) + 0.1 of one at its free step's row) / favourWp, whole favour; from 20 to 40 the free lane's upkeep alone (0.1 of a worker at its first row / favourWp, whole), the value step at 40 its own point; none at 20 or lower and 100 at 1000, the designer's (D-1103 points 366, 370, 379, 382, 500, 1231, 1239, 1248, 1252; D-1132)
    floor: 20,               // D-1103 point 375: decay never takes favour below the floor; point 1248 (the designer: "for favour, 20 should be the new threshold for decays, no decay at 20 or lower"): 20, was 10
    questsAt: 10,            // D-1103 point 375: at 10 the faction's quests open (part 2 reads it)
    // D-1103 points 375, 381-382, 427: the value lane (40 / 160 / 640, T2 / T3 / T4): its meter fills by the step's WP a week toward one
    // loot pull worth `weeks` of it (72 / 150 / 308 WP), at the difficulty's odds and gold chance; Lv the tier's jump row (the pull's goods and Unknowns).
    // D-1132 (balance.md R106; D-1103 point 500): wp = one Embassy worker's WP at the row, the row's Merc WP (the Embassy has a toggle a tier
    // like every production building, so it runs the full row); D-1128's toggle-less 7.5 / 12.75 / 23.65 undone
    value: [
      { step: 40, wp: 9, difficulty: 'medium', level: 11 },
      { step: 160, wp: 18.27, difficulty: 'hard', level: 16 },
      { step: 640, wp: 38.5, difficulty: 'nightmare', level: 21 },
    ] as { step: number; wp: number; difficulty: string; level: number }[],
    valueWeeks: 8,           // D-1103 point 382: a value reward is 8 weeks of its step's WP
    // D-1103 points 383, 429-430: the free lane (20 / 80 / 320 / 1000) counts weeks: a unit of the faction's race, or a blueprint. Lv as
    // the value lane's rows. D-1103 points 1572, 1574, 1576, 1577: the unit's star is the Inn's: the best of n one-roll draws (point 1499's
    // table, P.roster.ticketOne), floor 2★, n DERIVED as the Inn's (work / a Lv 1 merc's WP) from the step's favour in WP x freeBonus
    // (factions/index.ts freeRolls; the designer: "i think you should compute based on the WP what is the "based on x", ie derive it. for
    // example, the 20 favor one is after 10 WP i think? so its 10 wp worth of best of x?"; "multiply it slightly by 1.2x for extra bonus to
    // give an extra oomph for this"): 20 / 80 / 320 / 1000 favour = 10 / 40 / 160 / 500 WP, x 1.2 = the best of 12 / 48 / 192 / 600.
    // Was a fixed 2½ / 3 / 3½ / 4★ (points 428-430); a unit takes 12 weeks, the old mix's mean (the designer: "Keep 12 weeks")
    free: [
      { step: 20, level: 6, share: 0.385 },
      { step: 80, level: 11, share: 0.9 },
      { step: 320, level: 16, share: 1.87 },
      { step: 1000, level: 21, share: 3.85 },
    ] as { step: number; level: number; share: number }[], // share: D-1103 point 1239, the unit lane's part of the decay in WP a week (0.1 of an Embassy worker at its row, balance-numbers.md "factions"); the gift lane fills by the rest
    freeWeeks: { unit: 12, blueprint: 12 },
    freeBonus: 1.2,          // D-1103 point 1577 (the designer: "multiply it slightly by 1.2x for extra bonus"): a free unit's rolls = its step's favour in WP x this
    headStart: 0.5,          // D-1103 point 1299 (the designer: "to motivate players for embassy, all the tracks should at start of game start at 50% filled"): each lane's first reward starts this full
    // D-1103 points 428-429: recruit : captive 2 : 1 (the designer's "captives half of the recruits"), its loot lean 5 (Recruit lean 5 : 1,
    // Captive lean 2 : 5); with no pens always a recruit
    unitWeights: { recruit: 2, captive: 1 },
    leanWeight: 5,           // D-1103 point 2454: a leaned loot row weighs this x its own weight, never less than 5 (it was a flat 5, under the relic row's 52.6 and the recruit row's 7.56, so a lean lowered them); point 429: everything a faction leans weighs 5 (its loot lean, its own raise and Skill XP rows, its goods)
    blueprintChance: 0.9,    // D-1103 point 399 (the page: 90% of the lane's draw while not owned): the race search and the T5 blueprints
    t5Mod: 0.1,              // D-1103 point 368: every building's T5 upgrade, +10% Effectiveness flat, behind its blueprint
    // D-1122: Claude's placeholder, no formula (point 425 "merc having origin faction"): a merc's origin is its race's faction, or the
    // factionless this share of the time (a flavour line on the merc's card)
    factionless: 0.2,
    // D-1103 points 397, 399, 427: the two rows only a faction deals, the specific Raise a skill and the specific Skill XP of its skills, each
    // weighing leanWeight. Point 399: both half a rarity tier lower than their old general-table cells (the loot catalogue: the raise
    // 2½★ Rare .. 5★ Legendary+; the Skill XP Uncommon at every star)
    lootRows: [
      { row: 'itsRaise', price: 1, weight: 13, unlock: 'always', cells: { 4: ['item:raise:specific:2.5'], 5: ['item:raise:specific:3'], 6: ['item:raise:specific:3.5'], 7: ['item:raise:specific:4'], 8: ['item:raise:specific:4.5'], 9: ['item:raise:specific:5'] } },
      { row: 'itsXp', price: 1, weight: 20, unlock: 'always', cells: { 2: ['item:skillXp:specific'] } },
    ] as { row: string; price: number; weight: number; unlock: 'always' | 'goods' | 'prison' | 'reliquary'; cells: Record<number, string[]> }[],
  },

  // ------------------------------------------------------------ factions, part 2: faction quests and requests, weird mods, relation events (D-1124;
  // docs/design/factions.artifact.html "Faction quests", "How a faction deal is rolled", "Weird mods", "Relation events: six shapes")
  factionDeals: {
    // D-1103 points 402, 407: each quest card and each Contracts Office offer first rolls faction-or-not. At the cap about one faction deal
    // a week outside relation events (point 407), quests to requests 2 : 1 (point 402), over the page's 4 cards and 3 offers: 1 x 2/3 / 4 =
    // 0.17 a card, 1 x 1/3 / 3 = 0.11 an offer. Below the cap x (the weights of the factions past 10) / cap (four at 10, or one at the top)
    perWeek: 1,
    questShare: 2 / 3,
    cards: 4,
    cardOdds: 1 / 4,         // D-1103 point 1556 (the designer: "faction quest is target 1/4" / "1/4 chance for each"): a quest card's faction odds at the cap, on any board (was perWeek x questShare / cards, 1/6)
    offers: 3,
    cap: 4,
    // D-1103 point 405 (Claude's reading of "each jump in maintenance": the value steps): weight 1 from favour 10, +1 at each of these, 4 at the top
    weightSteps: [40, 160, 640] as number[],
    lean: 5,                 // D-1103 point 429: every roll a faction deal makes (a check's skill, a loan's skill, a Supply's good, the weird mod's answer) weighs its favoured rows x5
    // D-1103 points 402-404, 407: a share of faction quests (weirdChance; half until point 1588) carry a weird mod, on any difficulty, on top of every other mod: the squad deals
    // x0.6 (40% less) and a merc with its answer X hits x4 on top (x2.4 net); X one of the 17 non-battle skills or a race (26 versions)
    // D-1103 point 1588 (the designer: "the "need skill X" quests should be a rarer, i think now is like 50% chance right? make it 30%, and
    // increase the reward by 20%."): 30% of faction quests (was half); its reward x weirdPay (the quest's gold and loot, rewardBudget)
    weirdChance: 0.3,
    weirdPay: 1.2,
    weirdCheckLean: 0.75,    // D-1103 point 1122 (the designer: "quests with the specific skill mod (eg need animal handling) will lean its skill checks twoards that skill (eg 75% chance)"): each check of a quest whose weird mod needs a skill asks that skill with this chance
    weirdSquad: 0.6,
    weirdAnswer: 4,          // a race mod's answer (its own people)
    weirdAnswerSkill: 5,     // D-1103 point 1521 (the designer: "incrase the bonus from having a "correct" skill in skill mod quest (eg doctor in a doctor mod skill) to 5x from 4x. this does not apply to the race mods"): a skill mod's answer x5 (x3 net); was 4
    // D-1103 point 402: free favour on a win, outside the budget, as a share of the deal's value: a quest 10% of its budget (30% with a
    // weird mod, 20% on average), a request 10% of its surplus S
    bonus: { quest: 0.1, weird: 0.3, request: 0.1 },
    // D-1103 point 489: during a relation event the bonus is scaled (Claude's reading: the weird-mod split scales with it): a conflict side's
    // deal x1.5 to its faction (15% / 45%, 30% on average) and x-1 to the other side (-10% / -30%); an alliance's x0.5 to each ally (5% / 15%)
    stance: { conflict: { side: 1.5, other: -1 }, alliance: { side: 0.5, other: 0.5 } } as Record<string, { side: number; other: number }>,
    // D-1103 points 387-393, 488: relation events between two factions: a 1-in-24 chance a week while fewer than 2 run (forecast ones count),
    // forecast 3 weeks ahead, 8-12 weeks long (rolled); while one runs it adds 0.5 faction deals a week from its two sides (those past 10)
    relation: { chance: 1 / 24, max: 2, forecast: 3, weeks: [8, 12] as [number, number], deals: 0.5 },
    debtLine: -10,           // D-1103 points 488, 490: a faction at or below -10 is "in debt" (the events system's Debt Collectors read it)
  },

  // ------------------------------------------------------------ the world map (D-1125; docs/design/world-map.artifact.html, D-1103 points 451-464)
  worldMap: {
    bonus: 0.1,              // D-1103 point 451 ("forest can add +10% to hunting grounds but -10% to mines"): the base's biome's gatherer, x1.1 on its goods
    penalty: 0.1,            // point 451: and its other gatherer, x0.9 on its goods (data/worldmap.ts BIOMES; Plains none)
    baseEdge: 3,             // the page's "In v5" ("at least a few cells from the map's edge"): the random base's cell is at least this many cells in (the World Map Grid mock's randomBase)
    landRadius: 3.5,         // D-1125: Claude's placeholder, no formula (presentation only): the web map tints the land within this many cells of a home in its faction's colour, the nearest home's
  },

  // ------------------------------------------------------------ the Inventory: consumables and the Warehouse (D-0968, D-0970 to D-0976; docs/design/currency.md)
  inventory: {
    building: 'Warehouse',   // D-0968: its building; built, it opens the Inventory
    tierStep: 0.1,           // D-0968 point 4: each tier step adds this to the Warehouse's effectiveness E (1.3 at tier 4)
    giftTier: 2,             // D-0970 (the artifact): the Warehouse's key event gives one Uncommon consumable
    craftMax: 3,             // the artifact (approved): Add a skill's craft form only for a unit with fewer than this many specific skills (the common skills not counted)
    volatileUp: 0.5,         // D-0973: the volatile raise's chance of +1/2 star (else -1/2 star, never below the skill's minimum)
    attrLean: 2,             // the artifact (D-0966): the attribute trade's lean: the raised attribute weighted (16 - value)^attrLean, the lowered (value - 4)^attrLean, so it usually evens the unit out
    sellShare: 0.5,          // D-1103 point 315 (the designer: "add the ability to sell warehouse items for ... 50%" of its price): a consumable sells for this x its gold value
  },

  // ------------------------------------------------------------ battle items and the Arsenal (D-0977 to D-0993; the Quest Rework artifact)
  // Every number a starting value for the balancer (D-0993 item 6). Effects in fight/sim.ts and quest/run.ts; the list in data/battleItems.ts.
  items: {
    building: 'Arsenal',     // D-0978: the staffless building that unlocks them
    tierStep: 0.1, // balance-numbers.md "effectiveness": the Arsenal's E = 1 + a tier step each (STEPS, the derivation's ARSENAL_E; D-1055)
    // D-1019, D-1035: an item's upkeep is its tier's share of a merc's WP on the quest (P.quest.itemWp) in its good's value, x 1/E; a two-good item splits it half and half
    easySlots: true,         // D-1001: easy quests may carry items (nothing forbids it; they are easy, so the player rarely bothers)
    // R93 (E-0387, derived: the fight rests on HP × damage, so +10% of either is +10%, read at medium, the pack's difficulty, 2 fights):
    // D-1103 point 321 (the designer: "battle items should be slightly stronger in power. instead of 10/20/30 make it 15/25/35."): T1-T2 +15%, T3 +25%, T4 +35%
    rope: 0.25,              // D-1103 point 1583 (the designer: "a FLAT +25% skill check bonus, not stackable with itself but stackable with map. (so with both map and this it gives +50% plus double what the original skill check is)"): every squad check's chance + this while a squad merc carries a Climbing rope, before the Map's x (1 + map); replaces the Bandages' half star (point 1407)
    whetstone: 0.15,         //   +15% damage all quest (was 10%, 25% before)
    jack: 0.15,              //   +15% max HP all quest (was 10%, 25% before)
    map: 1,                  // D-1103 point 1079 (the designer: "map should be +100% chance for ALL mercs in the team, not just the holder"): every squad check's chance × (1 + this) while a squad merc carries a Map (one a quest, point 1072), at most the clamp's top; was +50% on its carrier's checks (point 1071), +15% on the level (point 321)
    draughtBelow: 0.5, draughtHeal: 0.3, // R93: once a quest, below 50% HP, heals this share of max HP; D-1103 point 1074 (the designer: "healing draught should heal 30% instead"): 30% (was 15%, point 321; 10% before)
    saltsHp: 0.1,            // R93: once a quest, at 0 HP it stands up at 10% HP and takes no injury; D-1103 point 1249 (the designer: "smelling salt should heal 10% instead of 15%"): 10%, was 15% (10% before point 321)
    // R99 (Enemy Mods sections 3-5): the counters, squad-wide, all quest, carrier down or not, only on a quest with their mod.
    //   t3Gain: a T3 counter disables its mod and the squad deals this much more to the foes with it (point 122: "t3 20%")
    //   ward: a ward scroll: the squad takes this × its touched element (point 126: 1.5 × 5/9 = 1 ÷ 1.2, worth +20%; no t3Gain)
    //   bomb: its first throw opens each fight and breaks every foe's skin; then a throw every bombEvery s hits every foe for bombShare ×
    //     the squad's damage a second × bombEvery (a whole number), × bombSkin on a broken skin of its element (5% × 2 all-target × 2 = 20%; no t3Gain)
    //   t4Gain: a T4 counter mitigates its mod and the squad deals this much more to the foes with it (R99: 1.3 ÷ 1.69 = 1 ÷ 1.3, worth +30%)
    // point 321: T3 worth +25% (t3Gain; the ward 1.5 x 8/15 = 1 / 1.25; the bomb 6.25% x 2 all-target x 2), T4 +35% (the mod cut to x1.35, +82%: 1.35 / 1.8225 = 1 / 1.35)
    t3Gain: 0.25, ward: 8 / 15, bombShare: 0.0625, bombEvery: 2, bombSkin: 2, t4Gain: 0.8225,
    // D-0982, Enemy Mods section 5 (point 129): the elite mods, [left on, mitigated]: Undying rises at this share of max HP; Ironclad takes
    // this share of every hit (½, mitigated 1 ÷ 1.3; was 60% less, 30% softened); Frenzied attacks this many times as fast; Herculean hits
    // this many times as hard (today's softeners' 30%)
    elite: { Undying: [1, 0.35], Ironclad: [0.5, 1 / 1.35], Frenzied: [2, 1.35], Herculean: [2, 1.35] } as Record<string, [number, number]>, // point 321: mitigated to x1.35 (was 1.3)
  },

  // ------------------------------------------------------------ AI (stage 6)
  ai: {
    speechExamples: 2,       // D-0361: personal voice samples per character
    chatMemory: 1500,        // D-1103 point 1446: a talk's memory size by default, in tokens: its last lines up to this go with each reply's call (about four characters a token)
    chatMemoryRange: [200, 8000] as [number, number], // the memory sizes the player may set
    chatKeep: 400,           // a talk's lines kept on the unit (the save), the oldest dropped first
    chatChars: 400,          // the longest line the avatar may say
    bioChars: 480,           // D-1103 point 1628: an AI-written bio's cap (thirty to sixty words asked); was 280 (point 1477)
    gistChars: 220,          // point 1628: its hidden one-line summary
    tradeChars: 30,          // point 1628: the exact former trade
    bioQuirk: [0.5, 0.25] as [number, number], // the designer: "25% chance of quirks, 25% of no quirk, 50% of small quirk": small, bigger
    chatReplyChars: 1200,    // D-1103 point 1475: the reply's cap (the AI picks its shape: a line, a paragraph, a deed, narration)
    dialogueWords: 10,       // D-0358, D-0548: short utterances; the prompts ask three to eight words, ten keeps a near miss
    dialogueChars: 60,       // D-0548
    quirkChance: 0.1,        // D-0548 (designer: "RARELY they should add speech quirks (engine triggered only)"): a recruit's chance of a dealt quirk
    quirkEvery: 3,           // D-0548: a quirk merc's report bubble carries the quirk on one week in this many, its run call on one quest in this many (hashed)
    greetingWords: 22,       // D-0594: a met recruit's greeting, one or two short sentences (the prompt asks under twenty words; two words of slack)
    greetingChars: 140,      // D-0594
    personaChars: 60,        // D-0619: a Persona's length cap (the archetypes and maybe one word, two to five words)
    archetypeDeal: 6,        // D-0617, D-0619: archetypes dealt to the recruit call, spread evenly over the unit's personality traits
    dialogueReplies: 2,
    model: 'gpt-6-luna',     // D-0124: every Luna text call, reasoning effort low
    effort: 'low',           // D-0124
    price: [0.1, 0.5],       // D-0124: USD per million input / output tokens (the call log's cost)
    grokPrice: [1.25, 2.5],  // D-1103 point 1546: grok-4.3's list price per million in / out (xAI's models list, 2026-12-14); the log uses xAI's own cost when given
    grokEffort: 'none',      // point 1546: the talk's Grok reasons not at all (low cost 4x as much a reply, 2026-12-14)
    parallel: 4,             // v4 (D-0322): calls in flight at once from settle; the claude queues cap Sonnet 2, Haiku 3, 4 processes
    timeoutMs: 60000,        // v4 (D-0322): a call that takes longer falls back
    styleDeal: 3,            // sketch: a room's Style deal (D-0299: its race's Style about half the time) and a theme's Style deal (D-0303)
    traitDeal: 5,            // sketch: a theme's wanted-trait deal (D-0303: it picks 0–2)
    enjoyShare: 0.12,        // D-1103 point 1183: the share of weeks a merc remarks on a need good it used (by hash)
    quickFight: 6,           // D-1103 point 1176 (the designer: "merc battle can also comment if fight were long / short"): a won fight over by this many seconds is a quick one
    closeCall: 0.3,          // D-0599: a survivor left under this HP share is a close call the dialogue speaks of (sketch)
    flawless: 0.7,           // D-0599: a won fight with nobody down and nobody under this HP share is flawless (sketch)
    // D-1103 point 1155 (Claude's, presentation only): a fight's moments (quest/moments.ts): a ward counts once it took this share of its
    // ward's max HP in the fight, a heal saves when its target was under `low` and it gave `heal` of their max HP, a foe's blow of `blow`
    // of a merc's max HP is huge, `streak` foes struck down by one merc in a fight; `low` also marks the last foe felled while badly hurt
    moments: { ward: 0.05, heal: 0.1, low: 0.3, blow: 0.4, streak: 3, brink: 0.05 }, // point 1162: brink, a win with a merc standing under this HP share
    heldSpeakers: 1,         // D-0607, D-0640 (designer, 2026-11-15: "max one comment per week"; was 2): at most this many held mercs speak (the closest to their Morale need); the rest share one red line (WeekReport.heldMore)
    richQuest: 1.5,          // D-0600: a quest paying this many times the mean of the last richWeeks quests' gold is a rich quest the dialogue speaks of
    richWeeks: 4,            // D-0600
    moraleSwing: 1,          // D-0600: a Morale change this big in a week is something to talk about
    bigSpeakers: 5,          // D-0629, D-0782: on a big occasion (a death, a Prestige rung paid: a step or a new standing) up to this many mercs speak of it
    reportSpeakers: [2, 3],  // D-0320: the report's speech bubbles, two or three speakers (min, max); D-0607: the held mercs speak on top; D-1103 point 745: back
    eventTitleChars: 40,     // D-1103 point 1550: a list event's AI title, two to five words
    eventLineChars: 300,     // D-1103 point 1550: a list event's AI line, one or two sentences
    reportMax: 6,            // D-0629: the most bubbles a report holds (held mercs included), a big week's cap; D-1103 point 745: back from D-1180's 12
    newcomerSpeakers: 3,     // D-1103 point 1517: at most this many newcomers speak of themselves a week (each its own line in the New this week box)
    rareStar: 4,             // D-0630: a find, a newcomer or a found relic at this star or more is rare, something to talk about
    oddsBands: [0.85, 0.6, 0.4, 0.15], // D-1156 (D-1103 point 640): a check's pass chance at or over each floor reads as dialogue's ODDS_WORDS, in order; under the last, the last word
  },
};

export type Params = typeof P;


/** D-0302 / balance.md: worker output W at a skill level (decimal levels read unrounded, D-0298). */
export const workW = (skill: number): number => P.base.wpBase + P.base.wpPerLevel * (skill - 1);
/** A key-table row read at a level (linear between its rows). */
export function rowAt(rows: readonly [number, number][], level: number): number {
  for (let i = 0; i < rows.length - 1; i++) { const [a, x] = rows[i]!, [b, y] = rows[i + 1]!; if (level <= b) return level <= a ? x : x + ((y - x) * (level - a)) / (b - a); }
  return rows[rows.length - 1]![1];
}
/** D-1019: the key table's target Effectiveness at a level (P.contracts.effTarget; 0.5 = +50%). */
export const effTarget = (level: number): number => rowAt(P.contracts.effTarget, level);
/** D-1103 point 1014: the tier steps a building has by a level's row (P.contracts.stepTarget): the whole Effectiveness the War Room and the
 *  Contracts Office should have there, with no workers and no toggles. */
export const stepTarget = (level: number): number => rowAt(P.contracts.stepTarget, level);
/** D-1103 point 1014 (the designer: "remove them and rebalance them as if the toggles do not exist"): what a worker-less building's pay is
 *  multiplied by: the row's Effectiveness target (the paper's pay), x its own Effectiveness over the tier steps the row expects (the Contracts
 *  Office's rule, R53), so a building upgraded on schedule pays the paper's and one behind a little less. `eff` its Effectiveness (0.3 = +30%). */
export const rowPay = (level: number, eff: number): number => (1 + effTarget(level)) * (1 + eff) / (1 + stepTarget(level));

/** The fight/HP table row for a whole level (clamped to the table; a decimal level rounds down to its row). */
export const levelRow = (level: number) => P.fight.table[Math.min(P.fight.table.length, Math.max(1, Math.floor(level))) - 1]!;

/** One column of the level table at a decimal level, linear between rows, so decimal levels count (combat.md checklist 10). */
export function levelValue(level: number, key: 'foeHp' | 'foeDps' | 'mercHp' | 'mercDps'): number {
  const t = P.fight.table, x = Math.min(t.length, Math.max(1, level)), i = Math.floor(x), f = x - i;
  const a = t[i - 1]![key], b = (t[i] ?? t[i - 1]!)[key];
  return a + (b - a) * f;
}

/**
 * D-1103 point 1328 (the designer: "i think you want to SCALE terror so it matched morale. just add a multiplier of 1/(the ratio). it
 * should auto adjust depending on the ratio. this is so player has easier way to track without needing to mental math"): every Terror
 * figure (dread goods, the Morale staff's service, a held relic, the level table) is shown on Morale's scale, x 1 / the thrall share
 * (P.morale.thrallWeight, derived by point 1269), so a thrall's Terror for a level reads about as a merc's Morale for it. The paper's
 * terrorForLevel and dreadLevelWp stay in raw units; the scale is read live, so a re-derived share moves it.
 */
export const terrorScale = (): number => 1 / P.morale.thrallWeight;
/** Terror to reach each level on Morale's scale (P.morale.terrorForLevel x terrorScale), to two decimals. */
export const terrorTable = (): number[] => P.morale.terrorForLevel.map(x => Math.round(x * terrorScale() * 100) / 100);
