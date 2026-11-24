# Notes: what the enemy table takes from the merc table (E-0403)

The designer (D-1103 point 287): "pls take clear notes from the merc table, including variation rules, palllette, etc, and for expressions do note the differences b/w mercs and monsters." Sources: E-0208 (the v3 table: `brief.md`, `audit-brief.md`, README lessons, `color-check.mjs`), E-0354 (the human races: `brief.md`, `critic-brief.md`, `quotas-v4.json`), E-0206 `pose-writer-rules.md`, memory "character-art-appeal", the Enemy Concepts page (D-1103 points 272-273) and the slice E-0401 (points 274-286).

## 1. How the merc table was made, and the enemy table's version

| Step | Mercs | Enemies |
|---|---|---|
| Counts first | `quotas-v3.json` / `quotas-v4.json`: body and clothing-family counts per race-gender table, ±1 | `quotas.json`: per type the faction members and their shares, the palette, the cast colour, the body leanings; the set-wide body spread checked against the mercs' |
| Rows | 45 a table (28 fight styles + 17 work skills) | 32 a type (16 archetypes × normal and boss) |
| Writers | one Opus agent per gender, six tables each | one Opus agent per group of related types (so near types are written apart by one hand) |
| Code check | `table-check.mjs`: keys, fields, counts, youth words, persona cap, twists unique, spread across races | `table-check.mjs`: the same rules for the enemy fields (below) |
| Colour check | `color-check.mjs`: three-colour schemes compared by mean RGB distance after best matching; under 35 within a table fails, under 30 across a gender's races | the same measure: under 35 within a type fails; plus each scheme carries a faction swatch (new) |
| Fresh critics | one per gender, comparing every pair inside each persona family and every same-key set; caught what code missed (one idea per key in every race, recoloured outfits, the same hook in new words) | per archetype group across all 22 types, comparing the 22 rows of each archetype and rank side by side, and each type's 32 rows |
| Page | Unit Art Roster (Mercs, Thralls tabs) | an Enemies tab on the same page |
| Then | poses (E-0206 rules), the context-free prompt reader, Batch | the same; a boss's splash first, then its sheet from the splash (point 244) |

The lesson both runs agree on: **the code check catches counts, rules and word-for-word repeats; a fresh reader comparing pairs catches the rest. Run both before trusting a table.**

## 2. Variation rules (mercs), and how each carries over

- **Hot, not varied:** attractive, confident, a little provocative, SFW; popular types common, unpopular ones about one row. *Enemies differ (point 288): "enemies/monsters are not really meant to be atractive but meant to be feels good to defeat". Menacing, evil, cool, drawn well; a monster may be striking (a muscular dragon, point 286); never goofy or cheesy (point 276). Point 298: "too few attractive/cute": about 15% of monsters attractive and about 10% cute (spiteful), the rest fearsome and cool.*
- **Adults only:** mid-twenties or older; no petite, young, oversized-clothes cues; the youth words (petite, child, teen, novice, schoolgirl, pleated skirt, cute, giggle, pout, apprentice) fail the check. *Enemies: the same; goblins and kobolds are small, wiry, sharp-featured grown-ups. "Cute" is allowed only as a monster's tone (point 276), never on a person.*
- **Persona spread:** at most 6 rows of one archetype family a table; twists distinct within a table and never repeated word for word anywhere; one key's family in at most 2 of 6 races (E-0208), then 3 of 9 (E-0354). *Enemies differ (point 288: "persona for enemies are fewer i think, mostly evil / terryfing"): a short evil list (people: brute, sadist, zealot, tyrant, schemer, cold killer, savage, fanatic, butcher, mocking duelist, hollow puppet, glutton for power; monsters: apex predator, ancient sovereign, territorial brute, cunning stalker, hive mind, relentless sentinel, devourer, abomination); at most 8 of one family a type; the twist carries the individual, unique across all 704.*
- **Each race its own take on each key:** E-0208's first draft gave every new key one idea in every race (six identical military crossbowmen). *Enemies: each type its own take on each archetype: the 22 Snipers are not 22 crossbowmen; each faction's Sniper shoots its own way (a goblin's oversize bow, a construct's turret eye, a merman's harpoon gun).*
- **Outfits:** no two the same garments in the same cut recoloured; armour varies (full white, full black, chain, sleeveless); within a borrowed culture the garment varies; personas and clothes may combine (a bad-boy tsundere, revealing/military). *Enemies: the same, with the faction's look as the common thread (Soldiers share a uniform idea but not one outfit).*
- **Body types:** by the mercs' quotas (men hunk 35%, bara 31, musclegut 13, bear 8, lean 5, mature 4, slender 3; women curvy 37, slender 27, voluptuous 23, athletic 10, thick 2). *Enemies: people rows use these words, the mercs' spread an inspiration, not a quota (point 288); each type leans the way its people do (point 273: Greenskins' orcs and ogres heavy, goblins lean).*
- **Bulge (men):** none or large on a third of the heavy men. *Enemies: none (point 288: "bulge: dont bother").*
- **Companions:** *Enemies: no dogs or hounds in any faction but the Beasts (point 288).*
- **Fur:** catkin and wolfkin men furry anthros, dragonkin men scaled; women never furry (ears and tail, horns and tail). *Enemies: the same: werewolves and beast-men are men; a wolf-woman is wolf-eared.*
- **Sheet rules (D-0586):** companions at most tiger-sized; gear says what is carried, never "over the shoulder"; about one ragged outfit a table; tongue-out at most once. *Enemies: the same, except a boss may bring something no common has: a mount, an outsized weapon, a crown (Concepts page).*
- **Setting:** medieval to musket, nothing modern (no zippers, latex, denim, "safety orange"). No real religion's cue (D-0823). *Enemies: the same; and never the word "slave" in an image look (point 245; the model refuses it).*
- **Military:** 5% of the mercs, spread over several keys. *Enemies: no quota; Soldiers and Inquisitors wear it most.*

## 3. Palette

- **Mercs:** every row a three-colour scheme `[name, hex]`; only the combination counts (the designer: "the color SCHEMES should be varied", "its fine for some to be more common than others individually"); single hexes and hues may repeat; under 35 within a table and under 30 across races of a gender fails; check that no colour is unused (pastels, navy, lavender were scarce).
- **Enemies, the same measure, plus the faction:** each type has five swatches (the Concepts page's, drafted for the other 19), and every row's scheme carries at least one of them (within 45), so a pack reads as one faction; the other colours vary freely. A scheme may be shared within a faction by at most 3 units (two under 35 apart count as one; point 288: "its fine for duplicate pallettes between units in faction but max 3"). Across types there is no limit.
- **Cast colour, one per type** (point 272): the colour of its casters' beams, orbs and glows, never its Weakness's colour (a colour must never lie about a matchup). A boss splash's rim light uses it (E-0401).

## 4. Expressions: mercs and enemies

| | Mercs | Enemy people | Monsters |
|---|---|---|---|
| Whom the face is for | the player: a character to like, want and keep | the squad: the threat in front of them | the squad: the threat in front of them |
| Default (`expression`) | sells the persona: confident, smug, flirty, warm, stoic; smiles common; shy and blushing fine on an adult | a hostile look in the persona's own colour: a sneer, cold contempt, a zealot's glare, a hungry stare; never friendly; a smile rare and evil (a cruel smile, a predatory grin; point 288) | its own menace: terrifying, majestic, predatory, eerie, cold, savage; rarely cute but spiteful; never goofy or cheesy |
| Portraits | four moods (neutral, happy, angry, shocked) with the shocked face varied (cartoonish eyes, flustered, indignant) | none (point 275: no faces column) | none |
| In the poses | the pose names the face; a look the merc always keeps goes in every pose | where a box names no expression: a glare, a snarl when hurt, a roar in the battle cry, defiant when injured (E-0401 `ENEMY_FACE`) | the face follows the creature's own menace; a faceless creature (a slime, a construct) shows it in posture, glow and stance |
| Boss | — | a step grander: imperious, wrathful, triumphant | majestic, terrifying, triumphant |
| Gaze | the splash faces the viewer as a friend or a crush | a splash glares at the viewer: a villain meeting the heroes (E-0401 Mood line) | the same |
| Tongue-out | at most one pose, only where in character | at most one row a type | — |

## 5. What is new for enemies (no merc counterpart)

- **Factions:** a type is a faction of mixed members (point 287): the core creature on at least 40% of rows and half the bosses, at least three member kinds, people and monsters side by side (the Dragons' kobolds and dragonkin servants, the Slavers' warrior thralls).
- **Ranks** (points 272-273): normal and boss only; the role reads the same at both ranks (the weapon family and stance stay); the creature may change; a boss is a titled champion 20-40% taller with something no common has; boss titles are stand-ins the AI replaces.
- **Effects** (point 261): the sheet draws no effects; each row names the item the effects read will find and where a cast leaves from.
- **One version in v5; two in production** (FT-034): male and female for gendered concepts, two distinct ones for genderless, labelled for a settings toggle.
