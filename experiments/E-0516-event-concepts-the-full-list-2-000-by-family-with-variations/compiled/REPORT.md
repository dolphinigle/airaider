# E-0516 step 6: the compiled events

Made by `python3 compile.py` (compile.py: triggers and binding; compile_effects.py: effects). Output: `compiled/events.jsonl`
(per event: `id`, `when` (conditions, each with its `role`), `unparsed`, `give`, `ungiven`) and `compiled/triggers.json` (phrase -> condition).

## Coverage

- **Triggers**: 1169 of 1169 distinct phrases, **4378 of 4378 uses (100.0%)**. Before this pass: 840 of 1,169 phrases, 3,926 of 4,378 uses (89.7%).
- **Effects**: **2306 of 2308 (99.9%)**.
- Events fully compiled (every trigger and every effect): 2157 of 2159.
- Conditions by kind: unit 2046, season 583, building 378, biome 358, quest 243, pair 172, favour 94, stock 87, held 69, factions 62, toggle 52, kin 49, need 42, gold 39, prestige 38, calendar 35, group 10, companyLevel 9, milestone 5, region 3, life 3, morale 1.
- Conditions by role: None 2137, A 1654, B 352, AB 235.
- Gives by row: 1: 253, 2: 35, 3: 218, 4: 25, 5: 300, 6: 105, 7: 46, 8: 105, 9: 36, 10: 19, 11: 54, 12: 2, 14: 41, 15: 13, 16: 16, 17: 106, 18: 48, 19: 35, 20: 85, 22: 9, 23: 15, 24: 59, 31: 94, 32: 30, 33: 4, 34: 28, 36: 394, 37: 78, 38: 53.

## Left unparsed

### Trigger phrases

- none

### Effects

- 1 x row 1: about 25 Winterwear at Lv 9, to the stores (grows with the company) (not one of the game's goods (DEFAULT.notMade: winterwear, made only for winter scenarios))
- 1 x row 9: Salt’s use −50% for a week (a Hygiene good) (the Hygiene item is "Salt scrub" (it draws salt); the list names the good, not the item)

## Aliases (the list's word -> the game's name)

| List word | Game name | Why |
|---|---|---|
| Muscular | Bara | data/content.ts BODY_SHOWN shows Bara as "Muscular": the same body type, not a nearest guess |
| Beefy | Musclegut | BODY_SHOWN shows Musclegut as "Beefy" |
| Burly | Bear | BODY_SHOWN shows Bear as "Burly" |
| elves, orcs, catkin ... | elf, orc, catfolk ... | plurals and spellings of the nine races |

## Names added to names.json (names.mts, from the engine)

- `toggles`: each building's toggles (LEDGER buildings' `toggle` upgrades: production toggles and the need buildings' items).
- `needItems`: each need's and dread's items (LEDGER needs and dreads, by label), for row 9.
- `questDifficulties`: quest/board.ts DIFFS (easy, medium, hard, nightmare). The old `difficulties` key is the game's difficulty
  setting (hard, normal, easy), not a quest's: the old compiler resolved "Nightmare" to a name the game data did not list.
- `buildingCategory`: each building's category ("a production building" = Gatherers and Workshops).
- `moodlets`: the moodlets' labels (params.ts moodlets.kinds), so "holds the Homesick moodlet" resolves.

## Shapes added

Triggers (header of compile.py has each in full):
- unit atoms: `any` (alternatives of mixed kinds: "a dragonkin or Short unit"), `worksCategory`, `lesson` with `at` / `trainerUnit`,
  `firstKill`, `roomStyleMatch`, `skillCap` ('weapon' | 'any' | [skills]), `skill` {name, minStar}, `onlyRace`, `peopleOf`
  ('{faction}' | '{other}' | 'warFoe'), `level` {min}, `stars` {min, max}, `morale: 'cap'`, `terror: 'cap'`, `quest` ('down' | 'standout'),
  `distinct` ("another Wrathful merc")
- unit `count` {min} ("two Defiant thralls", "three or more newcomers", "three or more level-ups this week")
- `group` {units, same?}: two units together ("a merc and a thrall of one background", "a unit of each of those two peoples")
- `kin` {tie} (relations/kin.ts ties: sibling, parent, grandparent, cousin, uncle; offscreen) in place of the raw text
- `life` {is: wedding}; `toggle` {b, toggle}; `stock` {good | any, is: pile | low | out}; `building` `any` (either of two) and `exact` tier
- `prestige` `reached` (a standing reached this week; with `min`, that standing first reached)
- `held` `star` (a captive of 4★ or higher); `favour` `under` (below n), faction 'any' | 'both' | 'warSide'
- `companyLevel` {min}, `morale` {is: low}, `region` {is: danger}, `milestone` {is: firstThrall | firstYear | firstQuestWon | mercCount}

Effects: every row's fields are in compile_effects.py's header (rows 1-38 as event-design.md lists them).

## Claude's readings (flag for the designer)

- **"Lv N or higher"**: a unit's level, except on an event that gives a row-16 item (Raise / Add a skill ...): there it is the
  company's level (`companyLevel`), since event-design.md opens row 16 "from Lv 11 / 16". 9 of the 15 events with a level trigger read this way (the IT family); the other 6 read the unit's level.
- **Favour words with no number**: "friendly or better" and "high" -> favour 40 or more; "low" -> under 20; "below 0" -> under 0.
  40 is the favour ladder's first value step ("the first real gift", params.ts factions.decayCurve), 20 its decay floor.
- **"{B} of the people on the other side of that war"** -> `peopleOf: 'warFoe'`: the people at war with the faction the condition before names.
- **Binding**: a state with no subject ("works at the Mine", "Morale held at its cap", "Diligent (the same unit)") binds the role of the
  unit condition before it; when the cast is one unit alone, every unit condition binds it ("a Patient unit" + "a Trainer at the
  Training Ground" + "Lv 10 or higher": all {A}); a unit named again ("the captive is Violent") joins the role its cast text names.
  A company condition binds a role only when the role's text names it ("captives held" -> {B}: a captive; "a merc down" -> the merc who
  went down).
- **Row 24 favour**: the list gives sizes (small, medium, large, very large) and a star, no number: kept as written (`size`, `sign`, `star`);
  event-design.md says the row has no value method yet.
- **Row 38**: `step` +1 toward friendship or romance, -1 toward rivalry; "good terms", "bad terms" and "neutral" are the opinion bands
  relations/index.ts names, not statuses.
