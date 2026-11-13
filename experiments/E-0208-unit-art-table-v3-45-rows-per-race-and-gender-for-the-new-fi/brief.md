# Brief: the v3 unit-art table (E-0208)

You write the character table for airaider's unit art. airaider is a turn-based medieval-fantasy mercenary-company game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; no modern or sci-fi things). Every merc shows a fixed image picked by race, gender and top skill. For a combat skill, its fight style picks the image. This table is step 1 of 3: (1) the table (who each character is: body, persona, clothes, colors), (2) poses, (3) images. **Do not write poses and do not generate images.**

## What to produce

One JSON file per table, `experiments/E-0208-.../table/<race>-<gender>.json`: an array of 45 rows, one per key in `quotas-v3.json` `keys` that applies to the table's race (28 fight styles + 17 work skills; a key with `races` applies only to those races). Row fields:

| field | what |
|---|---|
| `key`, `skill`, `class` | copied from `quotas-v3.json` keys |
| `from` | the old E-0041 skill this row reuses (`keys[].old`), or null for a new row |
| `action` | `keep` (old row kept as is: same character), `edit` (old character kept, something changed), `new` |
| `name` | short descriptive name, e.g. "Wolfkin greatsword vanguard" |
| `body` | one of the table's body quota keys |
| `archetype_family`, `twist` | the persona: a family from E-0048 `ideal-archetypes.csv` (or one already used in E-0041) and this character's own twist, one line |
| `personality` | one line, how they act |
| `expression` | their default face, a few words |
| `clothing_family` | one of the table's clothing quota keys (`military` is new) |
| `clothing_subtype` | the outfit's theme within the family. It may borrow another family's theme: a `revealing` outfit with subtype `military` (an officer's coat open over a bare chest), `skimpy` with subtype `harness`, `armored` with subtype `paladin`. Use the variants in E-0048 `ideal-clothing.csv` as the vocabulary, adapted to the setting |
| `clothing` | the outfit in one line, concrete (garments, fit, what shows) |
| `colors` | three `[name, "#rrggbb"]`, the character's scheme |
| `furry` | `furry` / `ears` (catkin and wolfkin men), `scales` (dragonkin men), `ears` (catkin and wolfkin women), `horns` (dragonkin women), `none` (human, elf, orc) |
| `gear` | the weapon or tool, one line; for a fight style it shows the style. A companion or summoned spirit goes here too |
| `work` | the work skill shown in the merc's work pose (one of the 17 Work keys): its own key on a work-skill row; on a fight-style row, the trade this character would plausibly do in camp, from their persona (D-0586) |
| `transform` | Beast form row only: the beast form the merc changes into, one line (what it is, its build, fur or hide, claws, horns, eyes); empty on every other row (D-0586) |
| `height_cm` | standing height in cm, inside the race-gender range (designer: human m 165-190 / f 155-180, elf 165-195 / 160-185, orc 170-200 / 165-190, catkin 165-195 / 155-180, wolfkin 170-198 / 155-180, dragonkin 170-200 / 165-185), set attractively from the build and persona (`set-heights.py`); the sprite template stands the stand-in at this height |
| `change` | for keep: empty; for edit or new: what changed or why, one line |

## Start from the previous version (read these first)

- `experiments/E-0041-.../README.md`: the whole history of the set. Read it all: the designer's rulings and the lessons (fur, no petite, hotness over variety, bad boys welcome, archetypes as a pool, setting fit, the table redo).
- `experiments/E-0041-.../table/redo-v2.json` (`tables.<race>-<gender>.rows`): the last table, 32 rows each. `experiments/E-0041-.../specs/<race>-<gender>.json`: each old row's full spec (persona, personality, expression, colors, clothes, gear, details).
- `experiments/E-0048-.../README.md` and `samples/ideal-archetypes.csv` (families, their per-race weight, and their twists), `samples/ideal-clothing.csv` (clothing variants), `samples/ideal-mix.csv` (shares).
- The art rules: `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`, and the "art rules" part of `experiments/E-0206-.../pose-writer-rules.md`.
- The style lists: `docs/decisions/D-0576-*.md`, `docs/decisions/D-0578-*.md`, `docs/design/combat.md` (Styles).

## Rules

1. **Old rows are a starting point, not protected.** Every image is redrawn, so an old character may change freely (the designer: "you dont have to keep the old characters, all the images will be redone btw"). Keep one when it is good and fits; change it for the counts, for the spread across races (rule 7) or to make it better, and mark it `edit` with the reason. The old Two-handed row becomes Two-handed heavy, Shooting becomes Bow, Performance becomes Artistry, and Berserk seeds Natural weapons or Beast form.
2. **13 new rows per table** (Two-handed graceful, Crossbow, Firearm, Elemental, Blood, Fae, Nature (the Spirit style), Faith, Draconic, and Unorthodox for each of the four classes); with the 32 old rows (Berserk's included) that makes 45. Fill the counts with them.
3. **Counts:** `quotas-v3.json` `tables.<race>-<gender>` gives body and clothing-family counts. Hit each within ±1, with 45 rows in total.
4. **Hot, not varied** (the designer): attractive, confident, a little provocative, safe for work. Popular types are common; unpopular ones exist at about one row. Personas run the whole moral range: bad boys, cynics, villains welcome.
5. **Adults only.** Every character is a grown adult (mid-twenties or older): no petite, young, shy-child or oversized-clothes cues.
6. **Fur:** catkin and wolfkin men are furry anthros, with at most 2 ears-only men per race. Dragonkin men are scaled anthro dragons. Women are never furry: catkin and wolfkin women have ears and a tail, dragonkin women horns and a tail. No mature (older) catkin, wolfkin or dragonkin men.
7. **Personas:** at most 6 rows of one archetype family per table. Within a table, the twists are distinct. Across the races of your gender, no twist repeats word for word, and **one key's archetype family appears in at most 2 of the 6 races** (the designer liked the catch on "almost all of x are y"); the same goes for its look, so the six Negotiation rows aren't six smiling schemers in fine coats. Each race gets its own take on a key: a different garment, weapon or focus, spirit form (the first draft gave each new key one idea everywhere: six identical military crossbowmen, six scale-cuirassed Draconic rows), and the military quota is spread over several keys (last time every Cooking row was a jolly gourmand and every Alchemy row a mad bomber; vary them). Families are a pool, not quotas. Adapt or drop a family that doesn't fit a medieval mercenary world (no idols, otaku, salarymen; adapt them, e.g. an idol becomes a famous tavern singer).
8. **The style shows in gear and look.**
   - Two-handed heavy: a huge heavy weapon (greatsword, maul, great axe), leaning bara or hunk.
   - Two-handed graceful: a long elegant two-hander (nodachi, zweihander, glaive), worn with finesse, leaning hunk, lean or slender.
   - **Natural weapons and Beast form are two styles, dealt by race (D-0580).** Each table has one of them.
     - Natural weapons (key `natural-weapons`): wolfkin, catkin and dragonkin tables only. They fight with their own claws, fangs, horns and tail, or an innate ability such as dragon breath (D-0586).
     - Beast form (key `beast-form`): human, elf and orc tables only. The merc transforms mid-fight, which the designer described as "like abomination in darkest dungeon (but cooler / sexier)": a cool, sexy change, never grotesque. The beast form goes in `transform`; `gear` holds only what they carry in their own form ("bare fists", a weapon). The splash shows both at once, the merc in front and the beast form mirroring them behind (D-0586).
   - Unorthodox: a strange weapon or school for its class, e.g. an anchor on a chain, a war scythe or a frying pan (Melee); a boomerang, bolas or a blowpipe (Ranged); ink, card, music or mirror magic (Magic); a spirit puppet or ancestor bones (Spirit).
   - Fae: pacts with the fair folk, glamour.
   - Nature (Spirit): druid or shaman spirits.
   - Faith: devotion, prayer, relics. It is distinct from Holy (radiant light, paladin or cleric).
   - Draconic: a dragon spirit or pact, open to any race.
   - Elemental: several elements at once.
   - Blood: blood magic.
   - Firearm: flintlock pistols, a musket, a hand cannon.
   - Work rows wear and carry their trade.
9. **Military (new clothing family):** officer coats, regimental jackets, sashes, epaulettes, peaked caps, gauntlets. It can be worn fitted (Live A Hero's Sadayoshi: a buttoned uniform, a cap, huge gauntlets) or open over the chest. The old Leadership officer coats are natural military rows. Military is also allowed as a subtype of another family (e.g. revealing/military). Only rows in the `military` family count toward its quota.
10. **Colors:** each row a distinct three-color scheme within its table; reuse the old scheme on kept rows.
11. **The sheet decides what is in the picture (D-0586).** Every sprite pose fits one narrow cell, "weapon/animals included" (the designer), so:
    - A companion or summoned spirit is at most tiger-sized: dogs, wolves, big cats, lynxes, eagles, hawks, a small wyvern on the arm. A bigger one (a bear, a stag, a boar, a horse, a towering spirit, a dragon rising behind) becomes a smaller animal or a smaller spirit form, and the twist, personality and name follow it.
    - `gear` says what is carried, not how: no "on/over his shoulder", "rested across her shoulders" (a long weapon on the shoulder draws level and gets cut off by the cell). The pose writer places it.
    - Ragged clothing is a clothing choice (the designer: "torn ragged scorched is fine though? ... its a 'clothing choice' ... add a little like 1 per combination"): about one row per table (1, at most 2) wears a deliberately ragged, torn or scorched outfit, with `clothing_subtype` "ragged". Every other row's `clothing` is whole and well kept (rough-cut, fringed, patched, weathered or work-stained is fine), since tears are otherwise the hurt pose's.
    - Tongue-out in `expression` only where it is absolutely in character (the designer: "limit tongue out to at most one pose").
    - A bulge, cleavage or a thigh window is fine.

## Check your work

Run `node experiments/E-0208-.../table-check.mjs <race>-<gender> ...` from the repo root until it prints ok for your tables. Run it once with no arguments at the end too: the twist check runs across every table in the folder. Then read your tables against rules 4–10 yourself, since the code can't judge those: the setting fit, the persona spread, the style shown. Fix what you find.

## Report

Per table: rows kept, edited and new; the counts against quota; the top archetype families. List anything you could not resolve, and any old row you changed for a reason other than counts. Keep the report short; the tables are the result.
