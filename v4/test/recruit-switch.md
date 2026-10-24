# Recruit skills: AI-picked vs engine-picked (v4-scope owed item 1)

2026-10-25, step 4. 12 recruits per switch value, same seeds (200–211), so each pair has the same race, gender, background, traits, stats, ticket weapon and the same skill deals (8 battle, 8 check). Only who picks the skills differs. Both use one gpt-6-luna call per recruit for name, description, image line and skill skins.

- `ai`: the model picks 2 starting battle skills + the Lv 3 offer, and 2 starting check skills + the Lv 5 offer, from the deals (D-0114). The engine checks the picks (from the deal, one weapon or magic, one weapon at most, the ticket's weapon kept, offers legal) and rebuilds the recruit from its pull's rng state, so only the skills (and the abilities they unlock) change.
- `engine`: the engine picks the way mercgen always did (random within the deal, background-weighted deal). The model writes around them.

Run it again: `npm run -s cli -- recruits --ai --n 12 --seed 200 --recruit-skills ai|engine`.

## Side by side (starting skills; skins in front, core skill in brackets)

| # | Who (ticket weapon) | AI picks | Engine picks |
|---|---|---|---|
| 1 | human sailor, Craven, Reckless (Unarmed) | Fists, Sea legs (Survivor) · Climbing (Athletics), Seamanship (Survival) | Bare Knuckles, Stormcalling (Lightning) · Ironwork (Smithing), Deck Strength (Athletics) |
| 2 | catfolk mercenary, Craven, Chaste (Unarmed) | Knucklework, Guarding (Defender) · Thievery, Survival | Fists, Prayer (Holy) · Athletics, Thievery |
| 3 | elf doctor, Gregarious, Greedy, Fat (Two-handed) | Mine cleaver, Steady hands (Concentration) · Field medicine (Lore), Perception | Greatsword, Tavern songs (Carousing) · Intimidation, Thievery |
| 4 | human priest, Craven, Kind (Unarmed) | Fists, Prayer (Holy) · Scripture (Lore), Cooking | Bare hands, Battle drill (Warfare) · Cooking, Persuasion |
| 5 | dragonkin bandit, Greedy, Brave (Unarmed) | Wrapped fists, Payback (Retaliation) · Thievery, Intimidation | Fistwork, Headsman (Executioner) · Thievery, Cooking |
| 6 | elf officer, Reckless, Sharp-eyed (Weapon and Shield) | Swordwork, Orders (Leadership) · Perception, Marshcraft (Survival) | Sword and board, Stormcraft (Lightning) · Lore, Athletics |
| 7 | dragonkin engineer, Proud, Tall (Dual Wield) | Twin Blades, Icework (Frost) · Smithing, Perception | Twin blades, Ice craft (Frost) · Perception, Intimidation |
| 8 | elf officer, Lustful, Humble (Throwing) | Harbor Knives, Quiet Command (Leadership) · Perception, Persuasion | Throwing knives, Command (Leadership) · Lore, Engineering |
| 9 | human soldier, Cynical, Greedy (Throwing) | Knives, Drill (Warfare) · Athletics, Intimidation | Knife toss, Firecraft (Fire) · Athletics, Lore |
| 10 | dragonkin witch, Craven, Greedy (Two-handed) | Big blade, Cold craft (Frost) · Perception, Persuasion | Iron blade, Saint's fire (Holy) · Smithing, Survival |
| 11 | elf wizard, Proud, Greedy (Polearm) | Long spear, Stormcraft (Lightning) · Persuasion, Streetwise | Long spear, Firecraft (Fire) · Streetwise, Persuasion |
| 12 | dragonkin knight, Lustful, Scarred (Shooting) | Crossbow, Oathfire (Holy) · Survival, Intimidation | Crossbow, Wine (Carousing) · Survival, Lore |

## Coherence (skills vs background, race, description)

- **AI picks read as one person.** Background skills taken at the start: 9 of 18 available in the deals with `ai`, 3 of 18 with `engine`. A priest starts with Holy and Lore, an officer with Leadership, a soldier with Warfare, a doctor with Lore and Perception, a sailor with Athletics and Survival. With `engine` the same people start as a priest with Warfare, a doctor with Carousing, Intimidation and Thievery, a knight with Carousing, a mercenary with Holy.
- **The writer papers over engine picks.** With `engine` the model makes random skills fit through skins and the description ("Tavern songs" for a doctor's Carousing, "Wine" for a knight's, "Prayer" for a sell-sword's Holy). It reads fine line by line, but the sheet reads as a dice roll, not a person; with `ai` the description, skins and skills point the same way.
- **The AI follows the background more than race or traits.** Traits nudge it a little (Greedy → Persuasion / Streetwise / Thievery checks; Brave bandit → Retaliation); race hardly at all (dragonkin don't lean to Ancient Blood unless dealt and fitting).
- **Rule-keeping:** 12 / 12 AI picks passed the engine's D-0114 checks (the schema's enums hold the model to the deal; the engine checks the rest).

## Variety

- **Starting second battle skill.** `ai`: Survivor, Defender, Concentration, Holy, Retaliation, Leadership ×2, Frost ×2, Warfare, Lightning, Holy. `engine`: Lightning ×2, Holy ×2, Carousing ×2, Fire ×2, Warfare, Executioner, Frost, Leadership. About the same spread; the AI leans to support and flex skills (Leadership, Defender, Concentration), the engine to magic (it picks at random, and a deal holds at least 3 weapon or magic skills).
- **Check skills:** the AI repeats Perception (5 / 12) and Intimidation; the engine spreads wider (it doesn't care). The Lv 5 offers are a wider spread in both.
- **The risk with `ai`:** the same background gives the same build (both officers took Leadership). Across a long campaign the roster may feel samey by background; the deal's randomness still varies it, since the AI can only pick what was dealt.

## Readability

- Equal. Names, descriptions and images come from the same call either way. Skins ("Knucklework", "Field medicine", "Oathfire") are short and readable; casing is normalized by the engine.
- Descriptions follow the clipped three-fragment shape in most cases ("Roadside priest. Fled the burning chapel. Still tends the hurt."). The engine refuses a description that just lists two or more of the recruit's traits (seen 2 times in 24 before the prompt asked traits to show in deeds), and keeps the fallback line.

## Verdict (Claude's read, for the designer)

`ai` gives clearly more coherent recruits at the same cost (one call either way, about $0.0003 a recruit) and keeps every D-0114 rule. `engine` is the safe baseline and slightly more varied in check skills. Default left at `ai` (P.ai.recruitSkills); the designer's call.
