# Brief: the enemy art table (E-0403)

You write character tables for airaider's enemy art. airaider is a medieval-fantasy mercenary-company game (medieval to musket: swords, crossbows, flintlocks, magic; nothing modern). A quest's fights draw foes of one **enemy type**; each foe has one of 16 **archetypes** (its combat role) and a **rank**, normal or boss. Every (type, archetype, rank) gets one sprite sheet, and every boss a splash painting drawn first. This is step 1 of 3: (1) the table (who each foe is), (2) poses, (3) images. **Write no poses and make no API or image calls.**

## Read first, in this order

1. `notes.md` (this folder): the merc table's rules and how each carries over to enemies, the palette rule, and the expression table (mercs vs enemy people vs monsters). **Every rule there applies.**
2. `quotas.json`: your types' faction members (main and minor), palette, cast colour and body leanings; the 16 archetypes.
3. `v5/src/engine/data/foes.json`: `archetypes` (each one's class, role, job and ability pool) and `types` (each type's look and leanings).
4. The Foe Archetypes page source `docs/design/foe-archetypes.artifact.html` (skim: how each archetype fights).
5. `concepts-sample.json` (this folder): the Enemy Concepts page's 96 drafted concepts for Greenskins, Inquisitors and Slimes, the designer-reviewed starting point (points 272-273). For those three types, start from them: keep the good ones, change what the rules below need.
6. `experiments/E-0401-*/specs.json` and its README: the vertical slice's 18 full specs (your row fields' model, and what drew well); the designer's rulings on them are D-1103 points 274-286 in `docs/decisions/D-1103-*.md` (read 272-287).
7. `experiments/E-0354-*/brief.md` (the human races: heritage, skin, look features, hair palettes, bulge) and `experiments/E-0208-*/brief.md` (the mercs' row rules), and `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`.

## What to produce

`table/<slug>.json` for each of your types: an array of 32 rows, one per archetype × rank (16 × normal, boss). Fields:

| field | what |
|---|---|
| `type`, `archetype`, `rank` | the type's name (quotas.json `name`), the archetype as in quotas.json, `normal` or `boss` |
| `name` | normal: short and descriptive ("Goblin longshot"); boss: a titled champion ("The Gate Warden", "Old One-Eye"), a stand-in the AI renames in the game |
| `member` | which faction member it is: one of the type's `members` names in quotas.json, exactly |
| `people` | `true` for a person drawn by the mercs' appeal rules (a humanoid with a face and a gender: orcs, goblins, vampires, merfolk, dragonkin, succubi, dryads, slime-bodied people, arachne, deep ones); `false` for a monster or creature |
| `race` | a person's people: for the human-role peoples one of the game's nine (`northerner`, `westerner`, `easterner`, `southerner`, `elf`, `orc`, `catkin`, `wolfkin`, `dragonkin`), else the faction's own (`goblin`, `ogre`, `vampire`, `merfolk`, `succubus`, `kobold` …); a monster's creature (`drake`, `mantis`, `ooze` …) |
| `gender` | people: `man` or `woman`; monsters: `none` |
| `heritage`, `skin` | the four human races only, as E-0354 (`heritage` one of nordic, slavic, european, roman, japanese, chinese, korean, desert, beach, tribal, indian, mediterranean) |
| `height_cm` | standing height (a long monster: its height as it stands in the picture); 90-460. A boss stands at least 15% above its normal and usually 20-40% (Concepts page) |
| `build` | people: one body word from the mercs' list for the gender (men hunk, bara, musclegut, bear, lean, mature, slender; women curvy, slender, voluptuous, athletic, thick); monsters: one build word of your own (hulking, sleek, serpentine, towering, lithe, armoured, spindly …) |
| `body` | one line: the body as the eye sees it (skin, scales, carapace, jelly, stone; muscle; size); a human row carries its skin colour here too |
| `face` | one line: people the face (human rows open with the heritage look, name the skin and two or three features, as E-0354 `look`); monsters the head (eyes, horns, maw, crest) |
| `expression` | the default face, a few words, by notes.md section 4: people hostile in their persona's own colour, never friendly; monsters their own menace; bosses a step grander |
| `archetype_family`, `twist` | the persona, from a short evil list (point 288: "persona for enemies are fewer i think, mostly evil / terryfing"): people one of brute, sadist, zealot, tyrant, schemer, cold killer, savage, fanatic, butcher, mocking duelist, hollow puppet, glutton for power; monsters one of apex predator, ancient sovereign, territorial brute, cunning stalker, hive mind, relentless sentinel, devourer, abomination; at most 8 rows of one family a type; `twist` this foe's own hook, one line, unique everywhere |
| `personality` | one line, how they act |
| `clothing_family`, `clothes` | people: one of the mercs' clothing families (military, revealing, skimpy, non-revealing body-hugging, armored, skintight, non-revealing plain, uniform plain, uniform body-hugging, costume, ragged) and the outfit in one concrete line; monsters: `clothing_family` "none" or "worn" and `clothes` what it wears, or "none" (a construct's plates are its body, not clothes) |
| `details` | one line: marks, jewellery, scars, war paint, trophies |
| `gear` | one line: the weapon, focus or companion, what is carried (never "over the shoulder"); it shows the archetype |
| `item` | the effects read's hint, as the Concepts page: the item kind and where a cast leaves from, e.g. "haft: the axe head", "blade ×2", "launcher (bow)", "thrown (bomb)", "focus (staff) · casts from the crystal", "natural (maw) · casts from the maw", "companion (wolf) + point" |
| `colors` | three `[name, "#rrggbb"]`: the scheme, with at least one faction swatch (notes.md section 3) |
| `look`, `tone` | monsters only: `look` one line opening "A …" naming the aim (point 276: "A terrifying …", "A majestic …", "A sleek, deadly …", "An attractive, heavily muscled …"), `tone` one of fearsome, cool, attractive, cute (cute rare: at most 2 a type, a spiteful enemy, never a person) |
| `signature` | bosses only: what no common has (an outsized weapon, a crown, armour no common wears, a creature trapped inside, a companion grown huge); never a mount or a ride (point 289) |
| `change` | for the three sample types: what you changed from the concept, or "kept"; elsewhere empty |

## Rules

1. **Types are factions** (the designer, point 287: "the enemy type are FACTIONS, so it can have something like, e.g., in a dragon, a dragonkin servant. for slaver, can have a warrior thrall, etc."). Use the type's `members`, with no shares to fill (point 289: "instead of specifying % here, i think you should rather get inspired from what the archetype is combined with the type"): for each archetype and rank, pick the member that makes the best foe of that role in that faction (a Dragons Sniper may be a kobold with a long tube, its boss a wyvern spitting from the cliff). A `main` member carries the type; a `minor` one is about a tenth of it (3-5 rows); a `bossonly` one appears only on bosses (the Dragons' true dragons; their normal foes are drakes, wyverns and their kind, point 290); every member appears at least once; mains take most bosses. A boss may be a different member from its normal (point 273). Members fight side by side, so they share the faction's look (palette, materials, marks), not one outfit.
   - **No riders or mounts** anywhere (point 289: "NO HORSE RIDER etc pls it looked relaly werid before"): every foe stands on its own feet, legs, coils or wings.
   - **The human-role factions vary their peoples** (point 289): their people rows draw from the nine peoples at random with a light lean of your own (Soldiers no less dragonkin or catkin than human), so one type's 32 rows show several peoples.
   - **Mermen:** the humanoid merfolk and sharkfolk are hot anthros (points 289-290: mermaids for the women; mermen and sharkmen for the men), legged on land; beside them the krakens and sea beasts.
   - **Ensorcelled thralls: the theme is bondage** (points 290-291: "you can go a bit bondage-y with them. keep it sfw, but borderline is fine (eg leather mistress is fine as long as no genitals etc)"). The enchanters, their masters and mistresses, have enslaved men and women and dress some of them up to look hot. Start from the captive gear rules (D-0861, D-0913: harnesses of iron chain or rawhide, X, diagonal or over the shoulders; collars loose and low on the collarbones, never throat-fitted; shoulder-loop chains round each shoulder and through each armpit, the designer's favourite; wrist stocks; broken leash chains) and go a step further: leather allowed here (harnesses, straps, a leather mistress), cuffs, leashes held by the masters, blindfolds, bodices and corsets; borderline is fine, SFW (no genitals); no brands. The masters and mistresses carry the theme too (a whip, a leash, a leather mistress). The Slavers' warrior thralls may wear the captive kinds of gear, in iron, rope and hide (never "leather" there).
2. **The role reads the same at both ranks:** the normal and the boss of an archetype keep its weapon family and stance (a Heavyweight swings something big and slow at both ranks; a Sniper has the long launcher). The archetype shows in gear and look: Guardian a shield or a wall of a body; Heavyweight a huge slow weapon or a huge body; Rogue fast paired blades or claws; Balanced Fighter one plain weapon; Sniper a long launcher; Shooter a quick launcher; Thrower thrown things from the front; Alchemist bombs and flasks; Hexer, Area Damage, Single Target Wizard a focus; Frontline Mage a weapon or limb that will glow; Support Mage a drum, bell, staff or banner; Witch a curse focus; Paladin a shield and a weapon, holy or the faction's own; Animal Master a companion (at most tiger-sized on a normal; a boss's may be bigger or ridden).
3. **Each type its own take on each archetype.** The other writers write the other types: across the 22 types, the same archetype must not be one idea in new colours (no 22 crossbow Snipers; the code allows one archetype-and-rank's persona family in at most 4 types). Inside your own group, compare your types' same-archetype rows side by side before you finish.
4. **Enemies are made to feel good to defeat** (point 288: "enemies/monsters are not really meant to be atractive but meant to be feels good to defeat"): menacing, evil, terrifying, cool; drawn well and never ugly or goofy, but not designed for the player to want them. A monster may still be striking (a muscular dragon, point 286). Never goofy, cheesy or comic; a creature with no body plan still has a strong silhouette and its own menace (the slice's six-eyed serpent was rejected as ugly, point 278). Smiles are rare and evil (a cruel smile, a predatory grin; at most 3 a type). Adults only: goblins and kobolds are small, wiry grown-ups.
5. **People rows** use the mercs' body words, with the mercs' spread as an inspiration, not a quota (point 288): lean each type the way its people do (quotas.json `body`); no bulge field. The mercs' other rules hold: fur (men may be furry anthros; women never: a wolf-woman is wolf-eared), the human races' heritage, skin and face features, at most two ragged outfits a type, tongue-out at most one row, no modern words, no real religion. Mix men and women over a type's people.
6b. **No dogs or hounds** anywhere but the Beasts (point 288); an Animal Master's companion is something else (a great cat, a bird of prey, a boar, a giant lizard, a beast of the faction's own).
6. **No painted effects** (point 261): looks name no glow trails, flames in the air, magic bolts or auras; a burning blade is "a blade" whose `item` says it glows. Glowing eyes and a slime's inner light are body, and fine.
7. **Never the word "slave"** in a name, look, body, face, clothes, details or gear (point 245: the image model refuses it); say taker, thrall, captive, collared, chained.
8. **Colours** (notes.md section 3): a scheme may be shared within a faction by at most 3 units (two schemes under 35 apart, the mercs' measure, count as one; point 288); each scheme carries a faction swatch within 45; the other colours vary freely. The cast colour is the type's; a caster's `item` names where it casts from, not its colour.

## Check your work

From the repo root: `node experiments/E-0403-*/check.mjs <slug> ...` until your types print ok, then once with no arguments (the cross-type rules; other writers' tables may be appearing). Then read your tables against rules 1-8 and notes.md yourself, since the code can't judge appeal, faction fit or sameness: read every type's 32 rows, then each archetype's rows across your types side by side. Fix what you find.

## Report

Per type: the member counts, people vs monsters, men vs women, the top persona families, and anything unresolved. Short; the tables are the result. Touch only your own types' files.
