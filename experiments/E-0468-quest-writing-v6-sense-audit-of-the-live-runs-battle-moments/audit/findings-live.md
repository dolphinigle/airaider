# E-0468: sense audit of the live quest text (gpt-6-luna, the designer's own games)

**Read:** all 250 run calls in `raw/runs-250.txt`. I read B1-B106 and B203-B250 line by line. B107-B202 are mostly solo test runs of the same six quests, so I skimmed them in a compact view. Scripts then counted every class over all 250 calls. 94 of the 250 calls have two or more mercs; these are the designer's real play. All 423 board cards in `raw/boards-120.txt` were read; they come from 187 distinct inputs.

**Rates:** "calls" means run calls that show the class at least once. Where the solo repeats would skew a rate, the multi-merc rate is given too.

**Bar:** a line counts only if a player would stop at it. Plain or dull lines were not counted, since plain talk is the house style.

## Ranked classes

| # | Class | How often a player meets it | Where it comes from | Fix (at the class) |
|---|---|---|---|---|
| 1 | **The skill check's action makes no sense for its thing** ("I can talk this purse loose", "Kobolds want leather. I'll try talking", "I'll take the shot" at a prisoner being freed) | **105/250 calls (42%)**; 45/94 multi-merc (48%). When an object is dealt Negotiation, Leadership or Intimidation: 35 of 39 checks (90%) give an absurd line | **(a) dealt data.** The engine deals one of the curio's `skills` with no action attached. In `locations.json`, 530 of 3,673 object curios list a skill that needs a person, 273 objects list Animal Handling, and 226 person curios list Melee, Ranged or Magic | Deal the **action**, not the skill label: each curio × skill pair carries a short verb phrase in the data, and the step line shows it. Delete pairs that have no sensible action. Stopgap: drop person-only skills from object curios |
| 2 | **The prize does not come from the thing** (milk from an abandoned tool cart, water from a salt bag, hats from a herb-choked urn, iron from a berry tally cup) | 83 of 115 goods prizes (72%) = **83/250 calls (33%)**; 17 of 21 goods prizes in multi-merc play | **(a) dealt data.** The prize kind picks any curio that `holds: goods`, and the good itself is dealt apart from the curio | Each goods curio lists the goods it can hold, and the engine deals the good from that list (or picks the curio by the good) |
| 3 | **Hook scenery atoms make nonsense clauses that the mercs repeat** ("Escort the courier through the sewers while bandits gather by the scarecrow!", "burn their nest beneath the ice!") | Cards: 90/423 hooks use an atom; **about 31 (7%) are nonsense**. Runs: **39/250 calls (16%)** have a merc echo it ("Farmstead first; thorn leader, then goats.") | **(a)+(b).** Atoms come from a global pool, unrelated to the place. The hook is under 14 words and must already name the foes, place and job, so the atom becomes a made-up stake or a "beneath X" clause | Deal scenery from the **location's own data** (one of its rooms or curios), not a global pool. Better still, keep it off the hook (title or drop line only) |
| 4 | **Mercs recite stats on the way home** ("I dealt the most damage. Good.", "Blidger did the most damage. Well done, buddy.", and Pemezo saying "You did most of the damage, Pemezo.") | 22 verbatim stat bubbles in 22 calls (9%). Of the 39 calls whose Home talk is "X dealing the most damage / taking the most hits", **18 (46%)** recite it. When the topic is the speaker's own stat, **14 of 17** go wrong (brag, talk about themselves in the third person, or credit the wrong merc) | **(a) dealt data.** `endTalk` gives the model the stat phrase itself as the topic, in the third person even when it is about the speaker. The after-fight facts are mostly fine: only 4 verbatim stat bubbles in about 94 calls with such facts | Deal the topic as a **battle moment** (what the fight log shows: "cut down two at once", "the ward took the blow meant for Pemezo"; this is the designer's point 1154). Give the top/tank topics only to a squadmate, never to the merc they are about |
| 5 | **The engine rank "Elite" is spoken** ("Elite shambler ahead.", "Wolves and an elite bear ahead.") | **24/250 calls (10%)**; 223 calls had "Elite" in a fight line | **(a)** `fight/index.ts` names elites `Elite ${name}`, and the step line passes the name as it is | Pass the rank as a look word in the foe's description, or leave it out; never as a capitalised name tag |
| 6 | **Foe gender comes from the name, never from the art** ("Veiled Widow ahead. Let's crack her.", "Iron Smith's ahead. I'll break him.", "That cutthroat hit hard. Still, he's down.") | 11/250 calls give a foe a pronoun, and all 11 follow the dealt name. 6 of 38 run bosses carry a female boss word | **(a)** Every foe art row (E-0432 / E-0403 tables) has a gender, but no prompt gets it. The boss name is type + a boss word hashed from a list that mixes Widow, Hag, Matron, Queen and Sow with King, Baron, Bishop and Knight, so it can disagree with the boss art. Neutral roles default to "he" | One gender source: the art row. Deal the boss word from a list filtered to that gender (neutral words for monsters), and put "(a woman)" / "(a man)" on the fight line. Add the merc's gender to the merc line too (it is missing; see the gender section) |
| 7 | **Boss names clash with the foe type** (Eldritch "Dread Knight", "Baron Gloam", "Baron Veyr"; Insects "Silk Knight"; Spirits "Reed Smith"; "Unknown King") | About 9 of 38 run bosses (24% of boss fights); "Veyr" appears in 4 boss names across types | **(a)** `BOSS_WORDS` are human titles, dealt for every type | Boss-word lists per family (people / beasts / undead / monsters / machines), gender-filtered as in class 6 |
| 8 | **The fort raid and the escape quest have a random place and an engine date** ("Fight them off in the hold by Y4 Winter 2", with Place "the painted caves" and fort rooms) | 8/250 calls (3%) | **(a)** The `threats.ts` hook template plus an unrelated location | A fort raid takes the fort as its place and rooms. Dates stay out of the hook, since the UI shows them |
| 9 | **Engine grammar leaks into topics and prizes** ("Blidger getting past the on top of the crates on the way", "getting past" a jar that was looted, "a haul of Wolfkin Tribes favour", "a recruit, a recruit") | About 12/250 calls (5%) show it in a line ("Pemezo talked past that tallybox", "I'll climb and recruit them" said of crates) | **(a)** `placeOf` and the "getting past / failing at" template are used for prize checks too. A curio name is a position, not a thing. Favour is worded as goods | The topic verb follows the stake (won X at the Y / lost X at the Y / got past the Y). Lint curio names to be nouns. Name favour as favour |
| 10 | **Voice samples copied, or fort greetings used on the quest** ("Captain, got a fight for me?" verbatim, "Good to see you, traveler.", "Good evening.") | 10/250 calls (4%), mostly the intro | **(b)** The "Says things like" samples are home and fort lines, and they are not marked as said elsewhere | Deal quest-context samples to the run call, or mark them "(at the fort)" |
| 11 | **Coined place words in curio names are read as names** ("Skinbeat unpaid loader" gives "Welcome aboard, little Skinbeat!"; "Tithewick unhorsed drover" gives "Tithewick's unhorsed. I'll talk him round.") | About 17 calls carry a coined prefix (Whiteward, Voidmold, Secondglass, Hitchhorn...); 2 visible misreads | **(a)** The location-concept generator's names | Data lint: curio names in plain words; the coined word belongs to the place |

Other things seen once or twice, not classes on their own:
- Home talk contradicting the steps shown: 2 of 39 stat topics. `endTalk` counts fights the prompt does not show, so "Pemezo dealing the most damage" stood beside an n3 that says Blidger did. This goes away with fix 4.
- "Salt, please. I'm hurt." after "got back up with the Smelling salts".
- "We lost the gold, then the fight." when part of the purse came home.

---

## 1. The skill check's action makes no sense for its thing

**Mechanism.** `board.ts dealChecks` picks a curio holding the prize kind, then `lean.skill(c.skills)`, so the skill is any of the curio's 1-4 listed skills. Nothing in the data says what that skill *does* to the thing. The prompt shows `Vigil board purse (needs Negotiation)`, and the model must invent an action. With no person present, it talks to the object, or makes up a counterpart ("they", "the flagman", "kobolds"), or makes the object an opponent ("That gourd's a miser", "Bag won that round"), or names the game skill as the method. The check examples in `run.ts` (`CHECK_EX`) are all sensible pairs, so the prompt teaches nothing wrong here: the fault is the data.

Across 124 distinct curio × skill × stake combos in the 250 calls, I judged about 48 (39%) to have no sensible literal action.

| Input line (step) | Model output |
|---|---|
| `Shieldloom coin abacus (needs Negotiation) to win a purse of gold` | actor: "I can talk this purse loose." / "Purse secured. No fuss needed." *(the designer's "talk the purse down")* |
| `Tool pin fare flag (needs Negotiation) to win a purse of gold` | actor: "That fare flag's pinned tight. I'll talk." / m27: "Gold secured. The flagman's reasonable." |
| `Painted coin gourd (needs Negotiation)` | actor: "Painted coin gourd. I'll try bargaining, though." / m317: "No purse. That gourd's a miser." |
| `Payroll cart (needs Negotiation)` (B13, B50) | "Payroll cart ahead. I'll talk them down." / "They paid up. Purse is ours." |
| `Kobold pack frame (needs Negotiation) to win a haul of leather` | "Kobolds want leather. I'll try talking." / "No deal. The leather's gone." |
| `Glove-stall fee board (needs Negotiation)` | "Fee board? I'll charm it." / reward: "I negotiated that fee board beautifully." |
| `Reflected wool purse (needs Negotiation)` | "A wool purse? I can talk them round." / "Gold won! Their minds bend beautifully." |
| `On top of the crates (needs Leadership) to win a recruit` (B215, B249) | "Crates ahead. I'll rally them up." / "Crates ahead. I'll climb and recruit them." |
| `Troll-skull totem (needs Intimidation)` | "Troll skull's watching. I'll break its nerve." / "Damn skull. Relic's gone." |
| `Prisoner at the stake (needs Ranged) to win a recruit` | "Prisoner's tied there. I'll take the shot." |
| `Dragonkin polishing gold (needs Ranged) to win a captive` | "Kobolds guarding gold. I'll pick them off." / "Got through. There's a captive here." |
| `Egg-money jar (needs Animal Handling)` (31 solo calls) | "I'll soothe the hens by that jar." / "Easy enough; I'll calm the hens first." (invented hens); otherwise a vague "I'll handle it gently." |
| `Rotting offering table (needs Cooking) to get past it` | "That offering table looks salvageable." |
| `Judge's bench with a bribe jar (needs Lore)` | "A bribe jar. Lore's a long shot." *(the skill name spoken as the method; also "Nature should open it", "Tailoring's no sure thing", "Spirit may help")* |

**Fix (dealt data, one rule for every skill).** Replace `skills: [..]` in each curio with `skills: { Negotiation: "haggle the toll down with the flag-keeper", ... }`: a 3-8 word action phrase per pair, written once by a batch and reviewed. The step line then reads `Tool pin fare flag: haggle the toll down with the flag-keeper (Negotiation)`. A pair with no sensible action gets no phrase and is no longer dealt.

This also removes the skill name as method, the invented counterparts and the "X won that round" personification, because the model is handed what the merc does. As a stopgap before the batch, drop person-only skills (Negotiation, Leadership, Intimidation) from `form: object` curios, Animal Handling from objects with no animal, and combat skills from the person a check frees.

## 2. The prize does not come from the thing

**Mechanism.** The prize is drawn first (`prizeKind`). A curio with `holds: ['goods']` is chosen, and the good (milk, iron, hats) is the prize's own, with nothing linking it to the curio. Nearly every after-line names the prize, so the player reads it.

| Input | Output |
|---|---|
| `Abandoned tool cart (needs Physical labor) to win a haul of milk` (36 calls) | "Milk secured. Cart behaved for once." / "No milk. Cart won this round." |
| `Strong salt bag (needs Mining) to win a haul of water` (24 calls) | "That salt bag's a brute. I'll try." / reward: "That salt bag still owes us water." |
| `Herb-choked urn (needs Nature) to win a haul of hats` | "Herbs everywhere. I'll see what helps." / "No hats. That went nowhere." |
| `Red berry tally cup (needs Nature) to win a haul of iron` | "Berry tally cup. I'll read its marks." / "No iron haul. Cup beat me." |
| `Barrow of gear blanks (needs Physical labor) to win a haul of honey` | "Lost the honey. That's on me." |
| `Handcart of tents (needs Crafting) to win a haul of sand` | "No sand today. Sorry, friends." |
| `Reflected wool purse (needs Negotiation) to win a haul of Wolfkin Tribes favour` | "Got the Wolfkin favour. Cleanly." |

**Fix (dealt data).** Each goods curio lists what it holds (`goods: ["grain", "fruit"]`), and the engine deals the good from that list. Or it deals the good first and picks a curio whose list has it. Favour and other non-goods prizes keep their own words (class 9).

## 3. Hook scenery atoms make nonsense clauses that the mercs repeat

**Mechanism.** The board line says `Its text may mention scarecrow or wheel, as scenery.` The two atoms are dealt from a global list with no tie to the place. The hook rule asks for "the foes, the place and the job" in under 14 words, so an atom only fits as a made-up stake ("before the goats stray!") or a location clause ("beneath the ice!"). The run prompt then passes the hook verbatim (`Quest: title. hook`), and mercs treat it as a fact.

| Card input | Hook |
|---|---|
| sewers, atoms `scarecrow or wheel` | "Escort the courier through the sewers while bandits gather by the scarecrow!" *(the designer's "scarecrow in a sewer")* |
| silent woods, `ice or maps` | "burn their nest beneath the ice!" (3 times), "burn their nest before maps freeze!" |
| possessed town, `eels or pigs` | "Find the heir in the possessed town, where demons drive pigs through streets!" |
| white heaven, `beehives or reeds` | "Hunt the gargoyle chief in the white heaven, past beehives and reeds!" |
| empty mine, `goats or statues` | "Find what went missing in the empty mine, where goats shun the statues!" |
| Writwick houses, `beehives or chains` | "Find what's missing in Writwick houses as chain imps swarm the beehives!" |
| thorn castle, `ferry or masks` | "Burn the thornblooms' nest in Thorn Castle as masks drift by ferry!" |

Echoes in the runs, with the hook that caused them:
- "Hunt the thorn leader at the farmstead before it takes the goats!" gives "Farmstead first; thorn leader, then goats." (4 calls).
- "past beehives and reeds!" gives "Beehives and reeds first? Lovely."
- "find what went missing among the bones!" gives "Find those missing bones."
- "before their cradle drums wake!" gives "Empty mine, nameless things, cradle drums."

**Fix (dealt data).** Deal the scenery from the quest's own location: one of its rooms or curios ("Pen yard", "Kobold coin barrel"), so it is really there. Keep it out of the hook (title or drop line only), so the crier's shout stays foes + place + job. If atoms stay in the hook, the prompt has to say they are things seen there, not a stake, but changing the dealt words is preferred.

## 4. Mercs recite stats on the way home

**Mechanism.** `endTalk` gives the model `"<Name> dealing the most damage"` / `"<Name> taking the most hits"` as the merc's Home talk. That is the stat itself, so the line restates it. When the topic is the speaker's own (`about === id`, allowed because `top` and `tank` have `self` stock lines), it is still worded in the third person. The model then either brags with the stat, addresses itself by name, or dodges onto another merc.

The stock lines for the same topics are already natural ("{n} carried that fight", "I soaked up the worst of it"). The model just gets a worse brief than the stock table.

| Home talk (input) | Speaker's reward line |
|---|---|
| m27 Pemezo: `Pemezo dealing the most damage` | m27: "You did most of the damage, Pemezo." *(talks to himself)*; B59: "You did most of the hurting, Pemezo." |
| m1 Blidger: `Blidger dealing the most damage` | "I dealt the most damage. Good." / "Did most of the damage. Fair enough." / "I dealt most of the damage. Good work." |
| m27: `Pemezo taking the most hits` | "I took the most hits. Worth it." |
| m1 Blidger: `Blidger dealing the most damage` (B217, B250) | "Dorn, that urn had your number." / "Pemezo, you carried that fight well." *(credits the wrong merc)* |
| m225: `Blidger dealing the most damage` | "Blidger dealt the most damage. Proud of you." |
| m317: `Blidger dealing the most damage` | "Captain dealt the most damage. Fine work." |

After-fight facts ("won; Blidger dealt the most damage") are mostly turned into speech: "You hit hardest, Pemezo.", "Captain, you carved them up!". Only 4 verbatim stat bubbles came from them: "Captain, you dealt the most damage." (B240), "Kaso, you did most of the damage.", "Knight's down. I did most damage.", "Captain, you dealt most of it.".

A related speaker slip: the leader saying "Captain" to someone else ("Captain, you caught every thorn meant for us." said by the Captain, B216).

**Fix (dealt data).**
- (1) Deal the Home talk topic, and the after-fight fact line, as a **concrete battle moment** read off the fight log, not a total. "Blidger cut down two shamblers in one swing", "Pemezo's ward took the hit meant for Korrin", "Korrin was on his knees when the boss fell". This is the feed the designer asked for in point 1154, and it replaces "dealt the most damage" as the default fact.
- (2) Offer the top and tank topics only to a squadmate (the `mate` side), never to the merc they are about.
- (3) If a self topic stays, word it for the speaker ("your own ..."), not by name.
- (4) Count only the fights the prompt shows. This removes the 2 contradictions where `most()` counted a hidden fight.

## 5. The engine rank "Elite" is spoken

`fight/index.ts:208` names elites `Elite ${own}`, and `stepWords` prints them: `fight with Elite Salt Shambler, Plague Walker`.

| Input | Output |
|---|---|
| `fight with Elite Salt Shambler, Plague Walker` | "Elite shambler ahead. Close ranks." |
| `fight with Elite Fort Shielders` | "Elite shielders ahead. We break through." |
| `fight with Wolf, Elite Bear` | "Wolves and an elite bear ahead." |
| `fight with Elite Gargoyle, ...` | "Elite gargoyle, idol, statue ahead." |

**Fix (dealt data).** The run prompt gets the plain name and, for an elite, a look word in its description ("a hulking Orc Bruiser"), or nothing. The UI keeps its own rank badge.

## 6. Foe gender (the specific check asked for)

- **What the text does.** 11 of 250 calls give a foe a pronoun, and every one follows the dealt name:
  - Female from the boss word: "Pemezo, you finished her." (Possessed Matron), "Blidger, you felled her." (Queen Slate), "Veiled Widow ahead. Let's crack her."
  - Male for neutral roles: "Iron Smith's ahead. I'll break him.", "The Bishop's ahead. I'll gut him.", "Butcher Veyr awaits. Let's crack him.", "That cutthroat hit hard. Still, he's down.", "Spearman's down. Kept him close.", "He's down." (Elite Bloodbound Noble), "Chief ahead, and a sneak beside him."
  - On the cards, a plant boss is gendered: "Hunt the Thorn Matron at the farmstead before she takes the goats!"
- **Where it conflicts.** Nothing in the run or board input carries a foe's gender. The art does: every foe row in the enemy tables (e.g. E-0432 `table/*.json`) has `"gender": "man" | "woman"` and its own name, and bosses get their own sheet and splash. The boss's *name* is `type + bossWord`, hashed from `BOSS_WORDS` (`text/atoms.ts`: Widow, Hag, Matron, Queen, Sow / King, Baron, Bishop, Knight, Captain...) with no look at the boss art. Normal foes get model-made names ("Bandit Cutthroat") that the model then calls "he". So any female art row met by a neutral name, and any boss word whose gender differs from its art, is misgendered by design. The logs cannot show the art, so the exact share cannot be read here, but the mechanism is certain.
- **Mercs.** The run prompt's merc line has no gender either; the model guessed from names ("Glad he's walking", "Kaso botched that vat, didn't he?"). All mercs in these games were men (per the log's other prompts), so no error showed, but a woman with an ambiguous name would be misgendered the same way.
- **Fix (dealt data, one source).**
  - The foe's art row is the gender source.
  - The engine deals the boss word from a gender-filtered (and family-filtered, class 7) list.
  - The fight line carries the gender for person foes ("Bandit Widow (a woman)").
  - The board call gets the same, so card names agree.
  - `mercLine` gets "a man" / "a woman" after the name.

## 7. Boss names clash with the foe type

In the runs:
- Eldritch ("tentacled things... watching eyes"): "Dread Knight", "Baron Gloam", "Baron Veyr", "Baron of the Beyond".
- Others: Inquisitors "Iron Sow", Spirits "Reed Smith", Celestials "Grove King", Slavers "Ash Prophet", Unknown "Unknown King" (the engine's type word).

On the cards: Insects "Silk Knight", Demons "Saint Below", Zombies "Chapel Knight". The model also reuses "Veyr" in four boss names across types (Bishop Veyr, Baron Veyr, Butcher Veyr, Queen Veyra).

**Cause (a):** one list of human titles for every type. **Fix:** boss-word lists per type family, with the gender filter from class 6. The repeated "Veyr" goes away once the word carries the identity (no proper name needed), or the board can be dealt a name atom.

## 8. The fort raid and the escape quest

| Input | Output |
|---|---|
| `Quest: Raiders at the gates. Bandits are coming to raid the fort. Fight them off in the hold by Y5 Winter 2.` / `Place: the painted caves`, rooms Work Yard, Dormitory, Workshop | intro: "Bandits are coming. We hold here." / "Painted caves, cutthroats. Let's give them scars." |
| `...by Y4 Winter 2.` / `Place: the silver weir mills`, rooms Market, Workshop, Mess Hall | "Fog over the silver weir mills." / "Bandits are coming. We hold here." |
| `Escape Attempt: Astyochos Articuleius ... Catch them by Y6 Summer 1` | "Torn muscle. Still, we caught Astyochos." (not in the facts) |

**Cause (a):** the `events/threats.ts` hook template plus a dealt location. **Fix:** the raid's place is the fort with its own rooms. No dates in hook text.

## 9. Engine grammar leaks into topics and prizes

- `Home talk, m29: Blidger getting past the on top of the crates on the way.` gives "Blidger rallied us atop those crates!". The curio is named as a position.
- 29 of 59 check topics say "getting past" for a **prize** check. This gave "Pemezo talked past that tallybox." and "Pemezo got past that price board cleanly." (the model mostly rewrites it correctly).
- `to win a haul of Wolfkin Tribes favour`.
- `brought home ... a recruit, a recruit`.

**Fix:** the topic verb follows the stake ("winning the purse at the X", "losing the ink at the X", "getting past the X"). Lint curio names to be nouns. Name a favour prize as favour, and merge repeated finds.

## 10. Voice samples copied, or fort greetings on the quest

| Sample in the merc line | Output |
|---|---|
| "Captain, got a fight for me?" | intro, verbatim, in B237 and B240 |
| "Good to see you, buddy." | "Good to see you, traveler. Stay close." |
| "Good to see you. Need anything?" | intro "Good to see you. Goblins at the warren." / "Good evening. Let's clear this pass." |
| "What are you staring at?" | "What are you staring at? Move." |

**Cause (b):** the samples are home and fort lines and are not marked as said elsewhere, so on a quest they read as greetings to nobody. **Fix:** deal quest-context samples for the run call, or tag them "(at the fort)".

## 11. Coined place words in curio names

- `Skinbeat unpaid loader (needs Leadership)` gives "Skinbeat won't yield easy." / "Welcome aboard, little Skinbeat!".
- `Tithewick unhorsed drover` gives "Tithewick's unhorsed. I'll talk him round.".
- Others the model cannot picture and just repeats: "Hitchhorn blue cargo hose", "Casket seal impression tills", "Proof woven till", "Three same crates", "Whiteward mold net yoke", "Voidmold black feather lash".
- Room names from the same generator ("Turn the pawnshop", "Plain loan", "Second cashier") were rarely echoed.

**Fix (data lint):** curio names in plain words a player can picture; the coined word stays on the place.

---

## What is fine (not counted)

- **Odds bands as speech.** "Long shot, but I'll try.", "Slim chance, still trying." are natural. Only skill-name-as-method lines are faults, and they are covered by fix 1.
- **After-fight lines.** They mostly react to the facts in plain words ("Captain, lean on me. You're hurt.", "Split lip, buddy? We'll mend it.").
- **Board hooks without an atom, and foe names.** These are clean; type-fitting names are the norm ("Orc Bruiser", "Choir Caller").
- **Before lines.** They keep the outcome unsaid.

## Order of fixes by payoff

1. Curio action phrases (fix 1), with the person-skill stopgap now.
2. Goods per curio (fix 2).
3. Battle moments in place of stat facts and topics, with no self stat topics (fix 4; it is also the designer's point 1154).
4. Scenery from the location (fix 3).
5. Drop "Elite" from names (fix 5).
6. One gender source from the art row, with family-filtered boss words (fixes 6 and 7).
7. Raid place, topic verbs, sample tagging, name lint (fixes 8-11).

All but fix 10 change what the engine deals, not the prompt's rules.
