# Unit art: mercs, thralls and enemies

Merc, thrall and enemy art. Start with [art §2 and the OpenAI guide](art.md#before-changing-or-testing-a-style) (pt 1801). How every table is written, concept first: [tables.md](tables.md).

The one page for merc, thrall and enemy art (enemies since pt 2276: "they should SHARE the guide since most are the same"): the concept table, the splash, the four faces, the sprite sheet, how the table is written, variety (the core rule), how the set is made and how to add entries. The rules shared by every picture are in [art.md](art.md); the in-game redraw (buttons, stored look, edits) is in [unit-redraw.md](unit-redraw.md). Older pages, tool notes and records point here (D-1103 point 1689).

Sources in brackets: D-records, D-1103 points ("pt"), experiments (E-). *Claude's* marks a reading or number the designer has not ruled on.

**Status (2026-12-22): the concept table is final** (pts 1949, 1951; on 2026-12-29 the bodies were set to the locked shares and 20 mature women added, pt 3619; nine heavy men added, pt 3802): 5,482 looks, 18 crocodiles (pts 2367, 2371) one merc from play (pt 2862), three blood knights (pt 3414), the werewolf and the 24 Beast form thralls (pt 3145) and the 663 combat thralls by fighting style (pt 3142) added since: 6,212 with the 20 mature women, ten more since (pt 3949), the 36 drawn as Broken will out (pt 4044): 6,186 now, mercs and thralls, in E-0564 `tables/<race>-<gender>/rows/*.json`, those 663 in [E-0707](../../experiments/E-0707-combat-thralls-by-fighting-style-two-looks-each/README.md) under the same paths; every look is readable at claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM, tab "Final table". It grows as the designer playtests: add a look by section 12. The mix in section 9 is approved (pt 1748), armour raised since (pt 1928).

- **The splashes are written, mercs and thralls, all 18 tables** (5,482 looks; pts 1953 to 2050; section 6). The wolfkin men (E-0614, E-0619) and the elf women (E-0620) are approved; the others are approved too (pt 2060), except the dragonkin men, whose new heads wait for a look (E-0625). Then the sprite sheet.
- **After it:** the faces, the sprite sheet, then the in-game art rules derived from the table (pt 1753). `work` is written again after the camp building concept art (pt 1847).
- **Kept as they are:** the two fully painted looks promoted from playthroughs, `wolfkin-man/two-handed-heavy-8` and `catkin-man/frost-magic-7`; the other fourteen promoted looks leave the table (pt 1692). Until a new look is drawn and installed, the old art stays in the game.
- To add entries, section 12.

> **The order of work (pts 1749, 1751, 1752, 1753). Read this before building anything here.**
> 1. **The table first.** The AI designs the people: it gets the empty slots, the approved distribution (section 9) and the archetype pool, and chooses every archetype, body, outfit and colour itself, the person first. Code rolls nothing; it counts afterwards. No engine code is involved.
> 2. **The in-game art creation second, derived from the finished table.** The designer: "we are doing the TABLE first, and THEN, we can DERIVE the in-game art creation rules from the table." What makes the table's people good becomes the rules the game's look writer follows ([unit-redraw.md](unit-redraw.md)).
>
> Never the other way round: no in-game method (`v5/src/unitart/`, the engine's deals and suggestions) is used to make the table. This went wrong twice (E-0563, the first E-0564 pilot).

## Who follows what (pt 2276)

**Mercs, thralls and enemies share this guide.** A rule here holds for all three, even where it says "merc", unless this table or [section 13](#13-enemies-what-differs) says otherwise. A shared rule is written once, in its own section; section 13 holds only what is different for enemies.

| Section | Mercs and thralls | Enemies |
|---|---|---|
| 1, one look | splash with four faces; sheet of 14 pictures | splash alone, the whole square; sheet of 7 |
| 2, the table | 18 tables by race and gender, chosen to a distribution | one table a faction, no quotas; fewer columns. **Shared:** the table before any picture, the AI chooses and code only counts, one writer plans many side by side, draft lines before full rows |
| 3, who is drawn | nine races | **Shared:** race looks, dragonkin heads and tails, bodies in words, appeal, adults only. Different: monsters; no bulge |
| 4, clothes, kit | families with shares; a work trade | **Shared:** the clothing vocabulary, covers that hold, kit rules. Different: clothes follow the faction; no work |
| 5, thralls | thralls | only the restraint pieces, for the thralls of slavers and enchanters |
| 6, the splash | a slice of who they are, at work or at rest too | **Shared:** the whole method. Different: the pose always shows a foe |
| 7, the faces | four faces | none |
| 8, the sheet | 14 pictures | **Shared:** finish, ideas first and sentences second, lean words, torn clothes, wind-up and attack, no drawn effects, the Godot animation. Different: which pictures |
| 9, variety | targets and shares | **Shared:** no two alike. Different: no shares; making sense comes first |
| 10 to 12, making, restrictions, adding | all | **Shared** |

## 1. What one look is

One look = one concept row, drawn as two images and cut into game files:

| Image | Size and layout | Finish |
|---|---|---|
| **Splash and faces** | 1024 x 1024 square. Left 768 x 1024 (3:4): the splash, an opaque painted scene to every edge and corner. One thin cyan (#00FFFF) line top to bottom at three quarters. Right 256 px: four square close-up faces filling their squares, thin cyan lines between them, on native transparency (pt 1787) | illustration ([art.md](art.md#2-the-finishes)) |
| **Sprite sheet** | 1280 x 1008, opaque, drawn on the template with the splash image as reference (the character only, none of its scenery). Three equal rows: 5 narrow cells, 5 narrow, 3 narrow + 1 double-width attack cell. Separators only, edge to edge | Shaded Mini with the ink line |

(D-0565, D-1210, D-1213, D-1214, D-1245, D-1273, pts 857, 862, 1599, 1600, 1692; E-0547.)

- The geometry is written into every Codex prompt; the returned size, the separator's real position and the panel after cutting are checked in code before anything else (E-0547).
- The splash is drawn first, the sheet from it (pt 244). Splash first for a recruit, the sheet when hired applies in the live game only (pt 793).
- **Cut:** the sheet is keyed (`magenta_key.py`), cells cut by the lines as drawn, faces by their cyan dividers with the native alpha preserved, the opaque splash by the panel edge; faces fill their square to the chest (pt 940); a frame is never clipped: the largest common scale that fits wins (pt 1377).
- **Height:** never asked in words (figures fill their box regardless, E-0041, E-0211). A cheap vision read finds the idle frame's head top (hair counted, horns and ears not) and feet; one scale per sheet to the row's `heightCm` (pts 856, 866, D-1214).

## 2. The table

### Groups and counts (pt 1692: "keep today count")

| Units | Group key | Looks per group | Groups | Looks |
|---|---|---|---|---|
| Mercs, work | race x gender x work skill (17) | 5; Intimidation 5 more per race, split men and women (D-1265) | 306 | 1,590 |
| Mercs, combat | race x gender x fighting style (28) | 4 (pt 1758; was 6, D-1250); looks added from play come on top: wolfkin men two-handed heavy has 5 (pt 1951), elf men throwing has 5 (pt 2862), dragonkin men have 18 crocodiles, one more in each of 18 groups (pts 2367, 2371), and the catkin, dragonkin and westerner men have a fifth blood look each, the blood knights (pt 3414; `ADDED` in `unit_table.py`) | 504 | 2,041 |
| Work thralls | race x gender x top skill (17) | 5 (D-1253) | 306 | 1,539 |
| Combat thralls | race x gender x fighting style (28) | 2 (pt 3142); 41 of the first 362 stay as a third or later look | 504 | 1,008 + 44 |

- Nine races x two genders (section 3). The 28 styles (D-0576, D-0580): Melee: two-handed heavy, two-handed graceful, polearm, weapon and shield, dual wield, single weapon, unarmed, natural weapons (wolfkin, catfolk, dragonkin) or beast form (humans, elves, orcs), unorthodox. Ranged: bow, crossbow, throwing, firearm, unorthodox. Magic: fire, frost, lightning, dark, elemental, blood, unorthodox. Spirit: fae, holy, nature, faith, draconic, animal companion, unorthodox.
- A race and gender table holds about 200 merc looks and 140 thrall looks, 6,527 looks over the 18 tables (pts 1758, 1951, 3142, 3619, 3949, 4044, 4047, 4299, 4583, 4617). **The looks of one group are different people first of all by archetype: no archetype family twice in a group** (pt 1758: "the key thing for the options is the ARCHETYPES should be different": of the looks for wolfkin men with a greatsword, one is a stoic warrior, one a himbo, and so on). Plus the two kept promoted looks (status above). A look added later only takes some archetypes or dispositions over from its group (pt 1692).
- A picture the designer picks in play and calls "add" becomes one more look in its group, its art and spec kept exactly, its concept written as a row (pts 1369, 1625).
- A merc's art keys on its main skill: its top skill at recruit, fixed (pt 1019); a fighter on its own fighting style (pt 1204). A thrall's on its top skill, combat counted, combat by class (pt 1518); **from pt 3142 a combat thrall's on its fighting style, 2 looks each.** The 362 written for four classes fill 321 places (which look has which style: E-0707 `styles.json`), E-0707 wrote 663 and E-0705 the 24 of Beast form. The new ones wait for the designer's word, then art concepts, splashes and sprites.

### Picking a look in a group

**The table is made: [look-likes/likes.jsonl](look-likes/likes.jsonl)** (B42, pt 3980, [E-0762](../../experiments/E-0762-which-picture-each-archetype-and-disposition-gets-the-table-/README.md)), one line a group, 1,620 groups: for each picture, the archetypes or dispositions that get it. **Never edited by hand: `tools/look-likes/likes.py` makes it** ([how](../../tools/look-likes/README.md)).

- **Mercs: by first archetype.** Every picture of a group gets an equal share of the archetypes that race and gender can have, within one (pt 1623), each archetype the picture that suits it as well as the shares allow. The archetypes: the 165 of [archetypes-data.json](archetypes-data.json), never a copy.
- **Thralls: by disposition,** all 34 in every group (D-1253, pt 3813). A disposition comes as often as its archetypes do, so the shares count that (*Claude's:* each picture is seen about equally often, a quarter more or less). A disposition that is never held by chains, or never free of them, gets such a picture only when nothing else fits.
- **How well they suit** is Opus's grade from 0 to 4, from the look's row: nature, face, clothes. Kept in `look-likes/grades.jsonl`. *Claude's:* when a faction or a request asks for a background, take among the group's looks with that background ([E-0710 `backgrounds/map.json`](../../experiments/E-0710-the-cast-mended-varied-work-pictures-fewer-bells-the-missing/backgrounds/map.json)) the one with the best grade.
- **Somebody who has a picture keeps it** (D-0911, pt 3802). A new look only changes who gets it from then on.

### One row (pt 1086: "mercs and thralls have the same features"; the fields of the E-0208, E-0354 and E-0359 tables)

| Column | What | From |
|---|---|---|
| `id`, `kind` | `<race>-<gender>/<group>-<slot>`, merc or thrall | |
| `race`, `gender`, `skill` or `style` | the group | |
| `name` | a short descriptive name: the race or heritage word, then who they are ("Wolfkin greatsword vanguard", "Nordic Dane-axe reaver"); the image prompt draws "an attractive <name>". Thralls: "<word> <who they were> thrall" ("Roman quarry-hauler thrall") | E-0208, E-0354, E-0359 |
| `archetypeFamily`, `twist` | the family; one simple, warm sentence that gives the picture of the person: main trait, race, what they do or fight with, their manner. The designer's example: "A cheerful wolfkin who fights with a greatsword as big as himself with a smile." Plain and generic: no invented incident, quirky habit, odd detail or number, pet name, joke or clever contrast (pt 1761: "the descriptions are cheesy") | pt 1761 |
| `personality`, `expression` | three to five plain traits ("calm, patient, protective"); their default face in a few words | E-0208 |
| `body`, `heightCm`, `bulge`, `furry`, `hair` | the dealt body; the height in the race's range; bulge none or large; fur, scales, ears or horns; a furry man's head hair, or none | section 3 |
| `face` | the face in words: skin, fur or scale colours, markings, hair, eyes, two or three features; a human face opens with its heritage | E-0354 `look`, pt 1008 |
| `bodyText` | the bare body in a few words: the build, the skin, fur or scales, a Northern man's body hair | E-0354 `body_note`, pt 1008 |
| `mark` | the bold scar or mark, if any, as "<kind>: a few words"; it also stands in `face` or `bodyText` | pt 1772 |
| `clothingFamily`, `clothingSubtype`, `clothes` | the dealt family; the subtype from section 4's vocabulary; the outfit in one line, concrete (garments, fit, what shows) | E-0208 |
| `palette` | three `[name, "#rrggbb"]`, the scheme | E-0208 |
| `kit`, `variant` | the weapon or tool in one line, a companion or spirit with it; what is carried, not how. The variant in a few words | E-0208 `gear`, pt 1718 |
| `work` | the work skill and its job in its building. **To be redone after the camp and building concept art (pt 1847):** the work of the game's own building for that skill (a doctor makes medicines in the doctor building), with its props | E-0208, D-0586, pt 1847 |
| `transform` | Beast form looks only: the beast form, one line | E-0208 |
| `heritage`, `skin`, `dress`, `bodyHair` | human races: the people, the skin, the dress culture; Northern men's body hair | E-0354 |
| thralls: `disposition`, `before`, `clothesKind`, `ragsCut`, `restraint`, `jobPiece`, `keepsake` | the old life; rags with a cut, or worn-out clothes with a merc's `clothingFamily` and `clothingSubtype` (`clothes` is the outfit either way); the restraints as worn; a keepsake only on some (section 5) | E-0359, pts 1745, 1746 |
| later: `poses{14}`, `faces{4}`, `splash` | written after the table ("Later stages" below) | E-0213 |

<a id="how-the-table-is-written-pts-1717-1719-ruled-after-the-e-0562-pilot"></a>

### How the table is written (E-0564; pts 1741, 1743)

**This page is the writers' brief:** the writer's system prompt quotes sections 2 to 7 and 9 of this page word for word, so a rule written here reaches the writer; a rule anywhere else does not.

**The goal** (pt 1741): "art quality is the highest thing we want. we want players to LIKE the characters". **The character comes first:** this table says who each look is (archetype, body, outfit, colours) and nothing else. It holds no pose, place, setting, hour, weather or moment (pt 1741: "yes character comes first"; the E-0208 brief: "Do not write poses and do not generate images"). Those come in later stages, chosen to fit the character.

**The method is the first table's** (E-0208 concepts, E-0354 human races, E-0359 thralls; the designer's standard, E-0555; the designer: "pls pls pls just mimic how that table was created", E-0564). It differs in one way: **four or five looks share each job** (pts 1692, 1758, D-1253, D-1265), so variety has to hold inside a group as well as across the table.

**Making the table and drawing a unit in the game are two separate jobs** (pt 1752: "you are MIXING the table creation AND the in-game art creation"). This section makes the table, offline: the AI designs the people. In the game a unit already exists, so the engine passes its facts and suggestions to the look writer (`v5/src/unitart/deal.ts`, [unit-redraw.md](unit-redraw.md)). Nothing of that engine deal belongs here; the in-game rules are derived from the finished table, later (pt 1753).

1. **The steps** (pt 1749): **the AI writer makes the table**, as the first table was made: it gets a race and gender table's slots (every job, with its looks), the distribution of section 9 as counts and the archetype pool, and it chooses each look's archetype, body, clothing and colours itself. Code does not choose them; it only says the counts before and compares them after. The distribution is a guide: close, not exact (pt 1757). Then one writer call writes out each group; code checks every row; the colour check and a recolour pass; the audit reader per gender compares pairs and fixes them; heights. A pilot of about ten units with pictures goes to the designer before the whole table (pt 1748), and one or two groups of the real run are read at random before any bulk run (pt 1742). Then the archetype and disposition mapping, then the later stages. The old builders (E-0473, E-0544, E-0520-0526, E-0563) are not rerun.
2. **One writer call writes one whole group**, all its four or five looks together, so they are planned against each other: it first sketches each look in a few words (who, body, outfit, colours), reads the sketches against each other, then writes. It also gets the looks already written in the same race and gender table and the same job's looks in the other tables of that gender, each as name, family, twist, clothing subtype, outfit line and colours, so it repeats neither a person nor an outfit (E-0208 rule 7: "the same goes for its look"). Opus at medium (pt 1707).
3. **The table first, to the distribution** (pt 1749; E-0208, where the writers filled 45 rows to the body and clothing counts with the archetypes as a pool). One call drafts a whole race and gender table, one short line per look (who the person is, family, body, clothing family, colours), then the groups are written out from it (the two passes are *Claude's*, since a table now holds about 305 looks, not 45). Person first, then what that person would wear and carry for the job. **Where this page says "dealt", it means chosen in this draft.** What the draft holds to:
   - **Counts per table:** the original quotas (E-0354 `quotas-v4.json`, the E-0208 counts with the human races added; **bodies since the lock: [body-shares.md](body-shares.md), its target shares and "The lean of each race"**) scaled from 45 to the table's looks by largest remainder, as E-0359 scaled 45 to 21: body, clothing family, bulge, fur.
   - **Archetype family** (mercs): one per look, from the weighted pool of section 9: E-0048's ideal families, the 16 game archetypes made since (pt 1743) and lusty women. Popular families come often, the rest about once a table (pt 1741). The writer also gets the family's E-0048 twists as ideas (`ideal-archetypes.csv`); a newer archetype's meaning is its `what` in `archetypes.json` (*Claude's*). Each human race's leaning families (section 3) are weighted up (E-0354; how much is *Claude's*; the gender's shares hold).
   - **Archetype family and disposition** (thralls): the family from the merc table's own mix for that race and gender, its temperament as the disposition; looks move off the largest dispositions until every disposition leads some (E-0359), the captivity dispositions at the designer's shares (pt 1745).
   - **Body:** from the mix, leaning by style (section 3), spread inside a group (section 9).
   - **Clothing family** (mercs, and thralls in worn-out clothes, pt 1746): from the mix; at most two looks of a group in one family, in different subtypes. **Dress culture** (human races): about half in their own culture's dress (E-0354).
   - **Heritage and skin, body hair, fur and hair, bulge, thrall clothes, restraints:** by sections 3 and 5 and the targets of section 9.
   - **Nothing about the picture:** no place, hour, weather, moment or pose (pt 1741).
4. **The group writer keeps the draft.** It may swap two looks of its group when one fits a job better, and says why, so the counts hold (E-0359). It may blend a second family or clothing idea into the chosen one (section 4).
5. **What the writer writes for each look:** `name`, `twist`, `personality`, `expression`; `face` and `bodyText`; `heightCm` in the race's range; `clothes` and `clothingSubtype`; `palette`; `kit` and `variant`; `work`; `transform` on Beast form; thralls also `before`, `restraint`, `jobPiece` and, on some, `keepsake`. Nothing about a pose, a place or the picture.
6. **Four or five ways of the same job:** the looks of a group differ in person (always another archetype family, pt 1758), body, silhouette, outfit (family or subtype), palette, and weapon or tool variant within the style (two-handed heavy: greatsword, maul, great axe, warhammer, flail...). Read side by side, they are four or five different people, never one idea recoloured. **Each race its own take on a job:** a different garment, weapon or focus, spirit form; four Firearm looks are not four musketeers in four hats (E-0208 rule 7, E-0354; the first draft gave each new key one idea everywhere: six identical military crossbowmen).
7. **The picture comes first** (pt 1718: "make sure the rules like 'the style shows' isnt lowering image quality"): the style and the trade show in the kit and the outfit, always, so the later pose is free. A fighter may later be drawn in a quiet beat, a cook may fight.
8. **Hot, not varied** (E-0208 rule 4; E-0041: "the goal is to make the characters hot, not diverse/varied"): attractive, confident, a little provocative, safe for work. The weighted deal makes popular families common. Personas run the whole moral range: bad boys, cynics, villains welcome.
   - **Families are a pool, not quotas** (E-0048, E-0208 rule 7): a family that does not fit a medieval mercenary world is adapted, never forced in: an idol becomes a famous tavern singer; no otaku, gamers or salarymen; the brat is written as the smug tease, a grown woman (E-0208 critics).
   - **Blends** (E-0208 audit): a look may mix two archetypes (a bad-boy tsundere); the dealt family counts for the caps, the twist names the blend.
   - **Lusty** (E-0208: "yea add a lusty one", "one of the women should be a lusty sadist. its staple in gacha", "her face should be like blushing or the like all the way"): a lusty woman's `expression` is always flushed; about one lusty woman in six is a lusty sadist. About half the lecher men are openly thirsty (E-0208: three of seven).
   - **Adults only, never childlike** (pts 1700, 1731: "pout, giggling etc are fine though? again the only issue we have with is loli/shota stuffs"): every character is a grown adult with an adult face; nothing reads as a child: no loli or shota, no child, kid, teen or schoolgirl words, no childlike body or face. Young adults are fine, and so are novice, apprentice, cute, giggle, pout, shy and blushing; **never petite** (the designer: "young adult again is fine. like novice, apprentice, cute, giggle, pout is fine. PETITE is not fine.").
   - **Everything reads as a fantasy RPG** (pt 1736: "rmg we are aiming for rpgey"): a medieval-to-musket world, swords, crossbows, flintlocks, magic; nothing modern or futuristic in the outfit or kit, no modern words (zippers, latex, denim, tank tops, lab coats; E-0208 critics). Bodysuits and leggings are fine but few (pt 1740: "just make them few"); skintight is mostly laced hide, wrapped cloth, a corset, fitted breeches; no catsuits, gunmetal or sleek finishes.
   - **Words that draw** (E-0206, E-0213, E-0354): name gear so it cannot be read as something else ("stiletto dagger", not "stiletto", which drew a shoe; "a wooden brace drill", not "hand drill"). Ask for no writing anywhere: a label that "reads" a word, a chalked number, a glowing name draws it; write tally strokes, ink pictures, a blank label, a plain brand mark. Tall headgear and back ornaments (hussar wings, a tall kokoshnik or crown, a banner on the back) at most a hand above the head: taller ones cross the sprite cell's top line.
9. **Colours as schemes** (E-0208 `color-check.mjs`): each look's three colours are judged as one scheme (mean RGB distance after the best matching of the three). Within a race and gender table no two schemes under 35, and none under 30 to the same job in another race of the gender; single colours may repeat; scarce colours and pastels come in, every colour family is used. Thrall schemes are not distance-checked (E-0359; section 5).
10. **Checks:** code checks every row (fields, counts, the deal kept, words, colours, bodies, heights, restraint weights) until it prints ok, as the E-0208, E-0354 and E-0359 writers ran their checks; then the audit reader and the cross-table reader (section 9). The code check alone missed most sameness in the first table (one idea per key, recoloured outfits, the same hook in new words; E-0208).
11. **Order** (E-0564): Stage 1 the distribution, then the designer (approved, pt 1748); Stage 2 a pilot of about ten units, written and then taken through the later stages to a picture each (pt 1748), then the designer; Stage 3 every table in one run (pt 1728: "why dont you just build everything?"), since variety is checked across all races and genders: all 18 tables are drafted first and their counts checked, then the writer goes job by job across them, and the first wave is checked by code before the rest goes on; then the checks, the recolour pass and heights, then the designer.

### Who runs each step (pt 1720)

Every Claude call runs through the local `claude` CLI on the subscription login (E-0553 `llm.py`, `--model opus --effort ...`), every picture on the Codex subscription, so the table costs no paid API money; the paid image API only where Codex cannot do the job ([art.md section 7](art.md#7-how-art-is-made-and-checked)).

| Step | Who |
|---|---|
| Build the builder and the section 9 checker | the coding session (Claude Code, Opus) |
| Draft each race and gender table to the distribution (pt 1749) | Opus at medium (pt 1707); code gives the counts and checks them |
| Write the looks, one call per group | Opus at medium (pt 1707) |
| Variety counts against the targets (section 9); the colour check | code |
| The recolour pass | Opus at medium (pt 1707; E-0208 `recolor.py`) |
| The audit reader and the cross-table reader | Opus at low (pt 1707) |
| The distributions, the pilot of about ten units with pictures (pt 1748) | the designer reads |
| The archetype and disposition mapping (code filters by gender and temperament first) | Opus at low (pt 1720) |
| Splash and faces, 20 to 25 mercs planned side by side a call (section 6; E-0613 `splash.py`) | Opus at low (pt 1760) |
| Later, after all splashes: the sheet poses (14 frames), E-0213's writer brief and the pose rules | Opus at low (pt 1760; was medium, pt 1720) |
| The columns for the effects: what each picture of the sheet holds, strikes, sheds and needs (section 8, "The effects of a sprite") | Opus at medium (pts 3925, 3927), never Haiku: it is reading |
| Later: the zero-context read of every rendered prompt | Opus at low (pt 1720) |
| Drawing: splash, then the sheet with the splash as reference | the Codex subscription, `codex exec -m gpt-6.2-sol` driving its image tool (the image model behind it is not ours to pick; pt 1689) |
| Picture checks (size, separator, crop, face alpha, sprite key) | code |
| The vision read (sheet height, effect anchors, the offset of the work and attack pairs, egregious mistakes) | Haiku when Claude runs it, Luna when the designer runs Codex; never Opus, Sonnet or the session itself (pts 807, 1691) |
| Re-rolls on the final set | Claude proposes, the designer picks |

### One table, start to finish (the runbook; pts 1749, 1757, 1769, 1771, 1774)

Every command is E-0564 `unit_table.py COMMAND TABLE` (`TABLE` = `elf-woman`). Men and women use the same steps; the women's rules are in section 3, "Women: the rules of their tables".

1. **Read what the writer will get:** `prompts TABLE` writes the full merc and thrall draft prompts and one write-out prompt to a file. Read them in full for a new kind of table: wrong pronouns, examples of the other gender, words that do not fit the race.
2. **`draft`:** the whole table as one line a look, mercs then thralls, with one fix on the code's report. The writer sees the drafted tables of the same gender and this race's other gender.
3. **`review`:** the side by side read of the draft, by archetype, job and garment (people who are the same again, worn-out roles, one garment in other colours). A repeat costs one line here and a whole row later. It writes `tune.json` and makes those lines new. For the 16 tables Opus does this read, with the lists the session learned on the wolfkin men and elf women; **the session reads the notes and the lines of every table too, and the whole draft and two or three written jobs of each new kind of table** (the first human one, the first kin women; pt 1742).
4. **`finish`:** the write-out, the side by side read of the outfits (`mend.json`, new ones for repeats), `recolour` for schemes under 35, `check`. Every step skips what is done, so a stopped run is started again the same way.
5. **The session reads `check`** and the table; what still repeats goes to `redo` (another person), `mend` (another outfit) or a plain fix.
   **Whole-table counts too** (pt 1841): the draft's fix pass checks only per-job rules, so a table can drift (the Southern women came out 13 off the body guide and with other cultures' dress on 18 mercs, not about 90). Where `check` is off the guide by more than about 2, `rebalance TABLE merc|thrall`: the writer picks the fewest looks to change in body, clothing family or dress, and writes them again as the same people.
6. **`chain.sh man|woman RACE..`** does 2 to 4 for one gender's tables in turn, so each draft sees the ones before it; men and women run side by side.
7. A few samples with pictures (`lean`, then draw) for a new kind of table, shown on the one artifact page. Record, commit, push. After the ninth table of a gender: the repeat read over that gender (pt 1769).
8. **The repeat read, once a gender** (pts 1769, 1841): `gender_read.py GEN` (Opus low, by job and by archetype); `gender_fix.py GEN` writes each table's `redo-notes.json` and `mend.json` (the approved benchmark and drawn looks never change: their partner does; old notes and `redo-*.txt` move aside, or `redo` would reuse them); `fix_gender.sh GEN` runs `redo` and `mend`, three tables at a time. Then one second read, fixing only pairs that touch a look the first round made new, and stop: the low reader names a different sample each run. Code then counts one job's archetype in more than 3 races (`gender_read.py GEN count`; one of them is redone) and colours: `recolour` (35 in a table) and `xrecolour` (30 against the same job in other races, from `gender_fix.py GEN --colours`) in turn until both are clean.
9. **The final checks, after the last change to any outfit** (pt 1949):
   - `final_check.py`: every countable rule over all tables at once.
   - `final_read.py TABLE` (Opus low, every row in full) finds rows that contradict themselves; `final_fix.py TABLE` (Opus medium) mends only the wrong words. Then a second read. The first found 116, the second 19.
   - **Whoever changes `clothes` later also rereads `bodyText`, `mark`, `kit`, `keepsake`, `restraint`, `transform` and `clothingSubtype`.** That was the main fault: "bare midriff" left on a woman now in full plate, a pouch on a belt that was gone.
   - A share raised after the table is done (armour, pt 1928): `armour.py` changes only the gap, the same people in new outfits; `armour_read.py` reads all armour of a gender side by side for repeats and for armour that hangs open.

### Later stages (after the character table)

- **Splash and faces first,** by section 6, "How a splash is written".
- **Sheet poses after that:** the sheet's 14 frames, written for each finished look with the E-0213 pose survey (`experiments/E-0213-*/research/pose-chart.md`: 57 splash ideas, tagged by build and weapon) and E-0206 `pose-writer-rules.md` in full (pts 1720, 1741).
- **Places:** chosen by the writer to fit the character and its moment, from [places.md](places.md) (pt 1741: "like say i have a concept for a smith. then i expect the background to be relevant"; D-1254: a smith mid-work at an anvil, a rack of swords behind), with only light variety checks; the hour and weather fit the place.
- **Pictures:** the splash, then the sheet drawn from it (sections 6 to 8, 10).

## 3. Who is drawn

### Races (D-0818, D-0820, D-0824, D-0833, D-0834; [human-races.md](human-races.md))

| Race | Look |
|---|---|
| Northern human | cold climate: Nordic and Viking, Slavic or Russian; the men hairy (the only race with body hair) |
| Western human | the castle cultures (medieval European), Roman and Greek, fair-skinned; Gothic or Victorian dress |
| Eastern human | Japanese, Chinese or Korean dress and looks |
| Southern human | desert, tribal, olive-skinned Mediterranean, Indian-style (**no new Polynesian, island or beach looks since pt 4295; those already made stay**); skin often tanned, olive or brown, never black |
| Elf, orc | as the race |
| Wolfkin, catfolk men | furry anthros: animal head, fur all over (pt 1509); at most 4% ears-only, human-skinned with ears, tail and human hair (E-0208 rule 6: two in 45) |
| Dragonkin men | fully scaled anthro dragons, the skin never shows (`SCALES` line) |
| Wolfkin, catfolk, dragonkin women | human-skinned: catkin and wolfkin women with ears and a tail, dragonkin women with horns and a tail; no furry women |

- **Mature kin men:** never a mature catkin or wolfkin man (E-0208 rule 6); mature dragonkin men very, very few, 3 merc looks and 1 thrall look in all (pt 1743: "remove the ban on mature dragonkin men, just make them very vewry fwe").
- **Furry wording:** "<build> furry build", a named lighter muzzle and chest colour; never "fully furred"; "furry chest" or "scaled chest" where a chest shows (E-0206, E-0354). The `Use:` line adds "kemono" for furry units only.

### The human races in words (E-0354)

Race leans, never rules (the designer: "RACES should mainly affect leanings only, not making the culture them only. same with eprsoanlity, lean only not making them exclusive"). **The race sets the face, skin and hair:**
- `face` opens with the heritage ("a Nordic face", "a Korean face", "a Mediterranean face") and names the skin and two or three concrete features beyond hair (a high-bridged nose, deep-set eyes, single-lidded eyes, a broad soft nose, high wide cheekbones, freckles); in this anime style a face reads as a people only when the words name its look.
- `bodyText` says the skin again on the bare body ("broad sun-browned chest", "light olive arms and back"), so a face hidden by a helmet still reads as its race (the designer: "the looks / body / somewhere for human also should indicate their skin color / race").
- `name` opens with the heritage word: Nordic, Slavic, European, Roman, Japanese, Chinese, Korean, Desert, Tribal, Indian-style, Mediterranean (Island only on those made before pt 4295); never "Western" (it draws a cowboy) or "Latin".
- Body hair on Northern men only; the other human races get no body-hair words at all, neither hairy nor smooth: the drawer decides. No cue of a real religion: no prayer beads, no veil of a faith, no named gods or symbols (D-0823).

| Race | Heritage | Look | Own dress | Personality leans |
|---|---|---|---|---|
| Northern | nordic, slavic, half each; includes the "Russian lady" of gacha rosters (tall, cool, voluptuous, a fur hat or greatcoat) | a cold hair palette: platinum, ice-blond, ash, strawberry, copper or flame red; fair to ruddy skin, freckles often; pale blue, grey or green eyes; broad high cheekbones; about half the men bearded. Height: men mostly 180-190 cm, women 168-180 | furs, mail and lamellar, Viking and Slavic garments, kaftans, hussar-style officers, the greatcoat | men: stoic warrior, wild barbarian, gentle giant, boisterous bruiser, daddy, drunkard; women: ice queen or kuudere, onee-san (the Russian lady), hot-blooded shieldmaiden, tough survivor |
| Western | european two thirds (medieval European; Gothic and Victorian looks count here), roman one third (Greco-Roman, fair skin); no Latin look | fair skin, never olive (olive Mediterranean looks are Southern); a warm hair palette: chestnut, honey-brown, auburn, dark gold or black, never platinum or ice-blond; blue, grey, green or hazel eyes; European features; the face says European even under borrowed dress | knightly plate, musketeers, togas and gladiator straps, Gothic and Victorian fashion, maids, courtly doublets and gowns | men: knight in shining armour, gentleman, aloof prince, bishop cynic, casanova, schemer; women: ojou-sama, femme fatale, gothic mysterious, strict disciplinarian, tsundere, knight |
| Eastern | japanese, chinese, korean, a third each | fair to light tan skin; black and dark hair common, gacha colours fine. Height: men 168-185 cm, women 155-172 | kimono (worn off the shoulder), hakama with a bare chest, festival loincloth, samurai armour, qipao, hanfu, wuxia robes, hanbok, ninja garb, shrine maidens | men: samurai stoic, cool guy, sly rogue, zen master, aloof prince, lecher; women: yamato nadeshiko, kuudere, genki, femme fatale (qipao), smug tease, mysterious |
| Southern | new ones: desert, tribal, Indian-style, mediterranean, a quarter each *(the shares Claude's)*; never Polynesian, island or beach (pt 4295: "looks underwhelming"). The finished cast, made in fifths with beach or island, stays | skin brown about 40%, tanned 29%, olive 20% (the Mediterranean looks), fair 11%; never black (the designer: "southerner should NOT have black people but just brown skin") | dancer silks, Mediterranean coastal linen and sandals, tribal loincloths, wraps and body paint, open desert robes and sashes, light armour, Indian-style saris, cholis and jewellery | men: golden himbo, genki, laid-back, showman, proud tribal warrior, merchant-prince schemer; women: genki, sunny tanned flirt, femme fatale dancer, proud huntress, onee-san, laid-back |

- **Northern body hair** (`bodyHair`, men only): standard (thick chest and body hair; bara, musclegut, bear, mature or hunk men), light (a dusting or a trail) or none, a quarter, a quarter, half. `bodyText` names it when standard or light ("pale freckled chest under red-gold hair"); none names no body hair. Beards are separate and fine on every race.
- **Keep the Northern and Western palettes apart:** in the first samples the Slavic and the Western woman differed only by hair colour, and a critic caught Northern hair drifting warm and Western men with brown eyes (E-0354).
- **Dress cultures** (`dress`), one per race: northern, western, eastern, southern (above); elven (elegant, leaf and silver, flowing), orcish (heavy war-gear, iron, trophies), catfolk (silks, sashes, bells, patterned), wolfkin (furs, bone, beads, war paint), dragonkin (old-empire bronze, scale motifs, ritual gold). `dress` names the one culture the outfit comes from (the nearest, for a plain outfit). A human race wears its own dress on about half its looks (the designer: "maybe 50-60%") and the others spread over the other eight. Cross-dress is a character choice (a traveller, an exile, a fashion), not a costume swap; the person under it keeps their heritage looks. Within a borrowed culture vary the garment: four looks in Eastern dress are not four kimonos (qipao, hanbok, hakama, samurai armour).

### What varies inside a race that is not human (*Claude's*, pt 1779)

Three hundred people of one race must be told apart at a glance, so each table spreads its race's own features as a human table spreads heritage and skin:

| Race | Spread over the table |
|---|---|
| Elf men | skin as the elf women's (below), hair long and short, stubble or a short beard on a few; hard, weathered and broad men beside the elegant ones |
| Orcs | skin in many greens (sage, moss, olive, jade, dark pine), with grey-green, slate and clay-brown ones; tusks small to large, some ringed or capped; men with topknots, manes, beards, shaved heads; women strong, handsome adult faces with small neat tusks and plenty of hair |
| Catfolk men | the kind of cat, in the agreed mix (pt 2092; a guide, never a quota), of 100 men: orange tiger 20, lion 20 (always a mane), white tiger 13, black panther 11, other tigers (black, golden, blue-grey) 10, snow leopard 10, house cat 8, leopard or jaguar 5, lynx, puma or cheetah 3. **The cat fits the man** ("warriors probably want the cooler ones"): fighters and the big, proud or dangerous get tigers, lions, panthers and snow leopards; house cats go to the homely, soft, comic or sly, mostly workers. The prompt names the cat ("a furry anthro tiger"), not "cat" (E-0629) |
| Wolfkin men | the animal and its colour, in the agreed mix (pt 2097; a guide, never a quota), of 100 men: **64 wolves** (grey or silver 23, black 13, brown 12, white 9, red 4, gold or sand 3), **27 dogs**, **9 foxes**; two jackals in the whole table, one black, one sandy, lean with tall ears. **The dogs are the cooler breeds** (pt 2091: "like huskies, german shepherd. not dachhund"), **no Rottweiler ("rottweiler is terrile, remove") and at most two golden retrievers in the whole table** (pt 2111), of 100 dogs: German shepherd 28, husky or malamute 27, Samoyed 15, Doberman 14, golden retriever 2, Saint Bernard and other big dogs 6, the rest spread over the others or given to the wolves; no Akita, no Shiba, no small cute breeds. The prompt names the animal or breed, not only "wolf" |
| Catfolk and wolfkin women | human skin of every shade; ears and tail in a cat's or wolf's colours and patterns, matching the hair or not; eyes with slit pupils or wolf amber; a small fang here and there |
| Dragonkin men | scale colours in the agreed mix (pt 2097; a guide, never a quota), of 100 men: red 22, black 18, blue or teal 15, white 10, gold or bronze 10, green 10, grey or silver 6, purple or pink 4, orange or copper 3, brown 2; matt, glossy or metallic, a lighter belly; **each man his own head** (pt 2060, E-0625) **and his own tail**, below. **The kind of head, of 100 men: horned dragon 92, crocodile 6, T-rex 2** (pts 2367, 2371: 18 crocodiles of 323) |
| Dragonkin women | human skin of every shade, **clear on most** (pt 2097); horns on every one, in many shapes; **each woman her own tail**, in the horn's or hair's colour; skin and tails below |

**Dragonkin heads** (pt 2060: "way too many have water dragon ears", "the dragon features should vary more"; E-0625). Planned for the whole table side by side; the shares are *Claude's* guide, the wishes the designer's.
- **Dragon horns, never weird and never a goat's** ("in general dont make them have weird horns"; "way too many have that goat like horns", "thats not very dragon-ey"). One matched pair in one clean line: smooth, tapering to a sharp point, raked back from the brow or the back of the skull. They differ by length, weight, angle, straight or sabre-curved, finish (polished, matt, scaled base, faceted, scarred), colour and tips; a few have one tip snapped. Bull horns on about one in ten (the iron buyer's), a dozen antlers, half a dozen rams in the whole table. No ridges, rings or curls, which draw as a goat's; nothing forward or sideways, hooked, forked or crossing; no second pair, crown or halo; never the shape of a thing. The prompt says "dragon horns" (`write.py`).
- **Sides of the head:** smooth, with no ears, on about four in five, and the prompt says so ("smooth head with no ears"): left unsaid, the image model gives every dragon fin ears. Fins or frills on at most one in twenty.
- **The rest:** crown bare on about half (else spines, a sail, bony plates, hair on 20%), a jaw feature on under half, a scale pattern on over a third. One or two strong features a man, always handsome.
- **Snouts vary, but never a beak and never a man's face** ("beak is bacd"; the fossil digger "looks like human face without the snout"). The best is the iron buyer's: massive and square like a crocodile's; lizard heads are welcome too; short, long, straight and slim ones are fine ("vary the snout to some extent"). No "hooked" or "hawk-like" in the text, and every prompt says "a full, heavy muzzle juts out well in front of his eyes" (`write.py`).
- **Crocodiles** (pt 2367: "pure crocodiles", "crocodiles should be cooler. for example, a mercenary, a hunter", "add corocilde to the dragon race mix too so others pick it up"): a true crocodile, not a dragon with a crocodile's snout. A long, broad, heavy snout, bony ridges over the brows and down the neck, no horns, no ears, no hair, the closed-mouth line of the T-rex below, and a heavy ridged crocodile tail. **They are cool and dangerous**: sellswords, hunters, pit champions, never a cook or a comic one. Mostly bara: 17 of the 18, one hunk; in event pictures musclegut is fine too, now and then (pt 2512: "musclegut is fine too", "but mostly bara"). No ring piercings (pt 2371). The look says "true crocodile head", and the prompt then introduces him as "a fully scaled anthro crocodile, a crocodile man" (`write.py`). In the table: every row whose face says "true crocodile head".
- **T-rex is the only dinosaur** ("only the trex one looks good. stick with just trex"): 6 men in the table; no other kind, "no weird headed ones". No teeth show when his mouth is closed: the look says "firm scaly lips that cover his teeth when his mouth is closed", never "big teeth".
- **The bar** (the designer): the broadsword knight ("extremely hot"; charcoal horns, one snapped, a scarred eye, short jaw spines, a blunt square snout, crackled scales) and the river-freezing frost officer (flat blade-like horns rimmed in frost, a long hooked snout). Clear, simple shapes with weight; horns a matched pair, or one broken, never two different pairs ("weird horns").
- **Wings** ("you can let some of them have wings too", "same for the dragon girls"): about 1 in 6, men and women, in the table's `wings` field: kind, colour, spread or folded.

**Dragonkin tails and skin** (approved by the designer, pt 2097: "distribution looks good. approve"; pts 2085 to 2096). "their tails are all samey": every prompt had said "a thick dragon tail" or "a thick scaled tail", and the table's own tail never reached the picture. **So every prompt names that person's own tail.** Shares per 100, a guide, never a quota; the tail fits the person (crocodile ridges for a brute, a tuft for an eastern dragon).

| Tail | Men | Women |
|---|---|---|
| spikes, plates or a crest along the top | 30 | 45 (spikes 19, plates 15, crest 11) |
| blade, horn or hook tip | 14 | 0 |
| flame, crystal, ice or glowing tip | 12 | 11 |
| a fin along the top, or a fan of fins at the tip | 10 | 2 (only women of water) |
| eastern: long, with a fur tuft or mane | 10 | 11 |
| smooth | 10 | 31 (smooth scales) |
| ridged like a crocodile | 8 | 0 |
| spade or arrow tip | 6 | 0 |
| **Thickness** (follows four games, pt 2096): slim / medium / thick | 13 / 71 / 16 | all heavy, thick at the base |

- **Never** a club or spiked ball tip ("its going to be really weird on anthros") and never a short fat tail (pt 2087). **A woman's tail reads as a dragon's, never a devil's** (pt 2116: "most of the tails look like devil tails not dragon tails"): every phrase says "dragon tail", heavy or thick at the base, and covered in scales ("a thick plum dragon tail covered in scales, its heavy tip burning with pink flame"); no slim tail, no spade, arrow, hook or blade tip on her. The first round's slim tails (E-0631) were drawn as a devil's.
- **Women's skin:** "many has scales on their skins/necks, those should not be too many", "or make it much less noticable" (pt 2083). Of 100 women: 70 clear skin with no scales, 25 a faint touch in one place (the temples or the hands) close to her skin colour, 5 one clear patch on a shoulder or forearm. None on the neck or chest.
- **What stays:** the approved heads and horns of the men; the women's horns, colours, clothes and concepts ("the concepts look fine").

**Where the kin mixes come from:** the 2025 fan votes of Tokyo Afterschool Summoners and Live A Hero for the men's animals and colours, and the tails of 45 dragons in those two, Arknights and Fate/Grand Order, set beside our shares on the page https://claude.ai/artifact/FkMTd8JsjgrLfrN4nzA98Z; the exact numbers in E-0553 `kinds/proposal.json`. **The wolfkin and catkin women stay as they are** ("the women are fine").

### Women: the rules of their tables (pt 1774)

Everything else on this page holds for the women as for the men. These lines say what differs (*Claude's* unless a source stands beside them).

- **Grown women, every one** (pts 1700, 1731). The archetype names come from anime, the people do not: each is a working adult of a medieval-to-musket world, with an adult face, figure and life behind her. The names that could read young, written as grown women:

| Archetype | Who she is here |
|---|---|
| genki | a bright, loud, tireless woman: a courier, a drummer, a drill partner who never stops |
| brat | the smug tease: a grown woman who is spoiled, sharp-tongued and sure she will win (E-0208) |
| dojikko / anxious klutz | a capable grown woman, good at her trade, who trips, drops things and worries |
| otaku / NEET | a shut-in expert: a scholar, collector or tinkerer who would rather stay in her workshop |
| idol / diva | a famous tavern singer, dancer or stage star (E-0208) |
| chuunibyou | a theatrical mercenary who announces her grand dark destiny and means it |
| delinquent | a tough, rowdy woman with her own code: a street boss, a convict at hard labour, a runaway from the levy, an outlaw (not every one a gang boss) |
| tomboy | an easy-going, sporty woman, one of the lads |
| gyaru | a fashionable, chatty beauty who loves jewels and gossip |
| dandere | a quiet, shy woman who warms up slowly |
| onee-san | the warm, teasing, capable woman everyone leans on |
| yamato nadeshiko, sweetheart | a gentle, devoted woman with a steel core |

- **Never school, never family roles of the young:** no student, class, school uniform or junior, no doll-like or tiny look.
- **The same moral range as the men** (section 3, Appeal): villains, cynics, sellswords and monsters of war are women too. At least half of the fighters look dangerous first.
- **Bodies in words, all of them adult:** slender "tall and willowy, long legs, a narrow waist, light muscle"; curvy "an hourglass figure, a full bust, a clear waist, round hips"; voluptuous "a very full bust, wide hips, soft strong thighs"; the other five women's bodies (toned, muscular, thick, plump, mature) and every painter's line: [body-types.md](body-types.md). A body with no share still comes once or twice a table (pt 1342), so the rare ones too.
- **Hair is the first thing that tells two women apart,** since most have human skin: spread length, cut, texture and colour over the table (a blunt bob, a crop, long waves, curls, twin braids, a crown braid, a high tail, a side shave, a loose bun, straight to the waist), and the eye colour and one or two face features with it. This is a guide for the writer, not a quota (pt 1778). **Bald women are very rare** (pt 1776: "bald women should be very arre"): at most one in a table bald or cropped to the scalp, and mohawks and shaved sides on about 2 in 100; a tough woman shows it in a rough crop, a tail or tight braids.
- **Elf ears** (pt 2023: "the elf ears are way too long on some lol"): "pointed ears", never a word for their length, said once in a prompt. Hair that falls loose over them covers them, but the tips always peek out ("it should still hint a little outside"). The splash writer gives each elf an `ears` line for this (E-0620 `write.py`).
- **Elf women:** pointed ears always in `face`; tall, fine-boned, ageless adult faces with high cheekbones. Skin fair on about half, golden, tanned or sun-bronzed on about a third, brown or dusky (deep brown, ash-grey, violet-grey) on about one in seven. Hair in natural and fantasy colours alike. Elegant is the lean (leaf, silver, flowing cloth), never the rule: an elf miner, butcher or pit fighter dresses for that life.
- **Lusty women** by the mix, always flushed (E-0208; section 2, "Hot, not varied"): bold flirts, frank and merry, and about one in six a lusty sadist. It shows in the face, the words and the cut of the clothes, safe for work.
- **Clothes:** section 4's women's subtypes. **Spread the main garment, not the colour:** a laced bodice with leggings, or a chest band with shorts, is one outfit however it is coloured. Skintight is also a sheath dress, a mermaid gown, a leotard with stockings, a tight coat-dress or cassock, one-piece work hides, body wraps; skimpy a halter, a cropped tabard, a bib top, a two-piece; at most four or five looks of a table share one idea. Maid's dresses: at most three a table. Bust and crotch are covered by structured garments; slits to mid-thigh; bodysuits and leggings few. **Some of the skimpy looks are plain bikinis** (string, halter, hide, fur, studded leather, jewelled satin) with a bare midriff and legs and no shorts or skirt beneath, **and some leotards go bare-legged** with a low neckline, open back or cut sides, in place of stockings and a high neck: about one or two of each per table (2026-12-23, E-0626 `bolder.py`). `clothes` names cut and cloth, never her bust or hips.
- **Scars and tattoos: one of each kind in a whole table** (pt 1774: "for weomen, be much lighter with the scars/tattoos, just 1 each is fine"): one damaged eye, one big face scar, one big body scar, one tattooed woman, one broken or gold fang or half ear. Nobody else has a scar, a nick or a tattoo. Earrings are fine.
- **No man's twin:** the writer sees the finished men's tables, job by job. A woman may share an archetype with a man of her job, never his idea, weapon or tool variant, outfit and manner together.

### Hair on furry men (E-0213 `research/furry-hair.md`; the designer: "consider giving some furry men hair like in live a hero")

- **Shares:** wolfkin about 65% with head hair, catkin 50% (every lion a mane), dragonkin 20% (section 9). It goes in `face`.
- **A hairstyle in its own colour**, cut and styled, growing out of the crown fur ("a mane-like head of hair growing out of his crown fur"), never pasted on like a wig. The ears stay clear (the hair falls between and behind them), the muzzle uncovered, bangs over one eye at most.
- **The kinds:** a swept or spiked head tuft, a mane, a shaggy mop, a mohawk crest, long hair tied back (a low tail, a topknot), bangs over one eye, braids with beads or rings, slicked back, a short crop; dragonkin an eastern mane from the crown and between the horns, long hair between the horns tied back, or a crest of soft hair along the head spines.
- **Fit it to the persona and build:** bara elders, leaders and kings a mane or long hair tied back; hot-blooded and sunny a spiked head tuft; rogues and broody types bangs over one eye; shamans and spirit casters braids; delinquents and brawlers a mohawk or slicked back; sergeants and guards a short crop; the laid-back a shaggy mop.
- **Colour:** a darker or lighter shade of the fur, or one accent from the palette, kept off the outfit's main colour.
- **A look without hair says so:** "short sleek fur over his crown, no head hair"; "no head hair: smooth scales over his crown between swept-back horns". Tigers, leopards and panthers look strong bare-headed.
- **The splash line (`look`) of a furry man says only: fur and pattern, muzzle and chest colour, hair or mane, eyes, and one bold mark** (a scar, an earring), about 20 words. Nothing on the shape of the face: no cheek ruffs, no "broad" or "strong" muzzle, no nose, cheeks, jaw or brows. The words alone drew long cheek fur and faces "too wide", "weird and not handsome"; "just odnt mention those?" (the designer, 2026-12-23, E-0629). A short "handsome feature" put back on some ("noble, square jaw", "lean, roguish jaw") was tried and removed: "makes their faces weird" (pt 2106). **Cheek fur on one furry man in ten** (30 of each table, on rugged, shaggy or soft men; short on the catkin; pt 2105: "better for variety"); a wolfkin man's muzzle and nose may stay in the line ("mzuzle nose is fine"); dragonkin men stay as written ("tahts a bit specific"); Southerners: no "broad soft nose" (one in six men carried it).

### Bodies (D-1211, D-1212, pts 1342, 1343, 1395)

- Men: hunk, bara, musclegut, bear, lean, mature, slender, chubby. Women: curvy, slender, voluptuous, thick, plump, toned, muscular, mature. What each one is: [body-types.md](body-types.md); how many: [body-shares.md](body-shares.md).
- The mix per race and gender is in [body-shares.md](body-shares.md), "The lean of each race" (slender leans to elves and humans); the shares of the whole are in section 9. Every body type of the gender appears at least rarely (pt 1342). Chubby is rare: "a big soft belly, full cheeks, little visible muscle" (pt 1343).
- **Bara means sculpted abs, never a belly**; a belly is musclegut's (slight and firm), bear's (a wide, solid middle) and chubby's (modest and soft) (pt 1395; toned down 29 December 2026, words in [body-types.md](body-types.md)).
- **The body leans by style** (E-0208 rule 8): two-handed heavy leans bara or hunk; two-handed graceful leans hunk, lean or slender.
- **Heights** per look in cm, set attractively from the build and persona, inside the race and gender range: human men 165-190, women 155-180 (the human leans above); elf 165-195 / 160-185; orc 170-200 / 165-190; catkin 165-195 / 155-180; wolfkin 170-198 / 155-180; dragonkin 170-200 / 165-185 (E-0208). Tall and Short traits come from the top and bottom fifth of the race and gender's heights (D-1212).
- **Bulge** (D-0838, pts 868, 1093, 1343): none or large, part of the body. Large on a third of the bara, musclegut, bear and chubby men, plus hunks on about 2 looks in 45; never lean, mature or slender. The writer writes no bulge words in `clothes` (no "subtle bulge", no "full at the front", E-0354): the picture's prompt adds one fixed phrase after the lower garment, "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape", in the splash only, never the sheet. A large man's lower garment shows the front: fitted trousers, breeches, a loincloth, breechclout or fundoshi, with nothing over the front (no tabard, apron, sash end, front flap, long tunic, knee coat, robe, hakama, kimono or skirt; the designer: "japanese loose style clothing sometimes dont support it"); a belt "with nothing hanging from it". Fitted wool or cotton carries it; tight shiny leather, silk and very baggy cloth lose it; the designer's favourite was the orc smith's low-slung work trousers on a rope belt (E-0354, E-0206). A missing bulge alone never earns a redraw (D-0905).
- **Claude writes and draws the bulge itself** (the designer, 1 January 2027, pt 4240; ends the hand-over to another session of 29 December): suggestive and hot, never explicit. No session drops the line from a prompt without telling the designer. When the image model refuses a picture as sexual, the prompt is not reworded to get past it: that man is drawn without the line and another takes his place (E-0769).

### Appeal (the shared rules: [art.md](art.md#people-in-any-picture))

- Hot but SFW, adults only; hotness over variety (D-0586, pt 915). Bulge, cleavage, thigh windows, bare chests, revealing outfits: freely, no cap on cues (D-0586). SFW fails only when genitals show (D-0907).
- Personalities span the whole moral range: "bad boys are popular too", "even pure evil characters are nice" (memory).
- Shy and blushing are fine on an adult (E-0208: "faint blushes -- whats wrong with that?", "same with shy women, whats wrong with that?").
- Tongue out in `expression` only where it is absolutely the character, and in at most one pose (D-0586).
- A stock concept the designer calls ugly gets a new concept: "attractive, charming over grotesque" (pt 1610).

## 4. The concept: clothes, kit, colours, work

### Clothing families (E-0048 `ideal-clothing.csv`, E-0208 brief rule 9 and audit)

The mix "kinda" follows E-0048's ideal (pt 1741), as the original quotas set it; the shares are in section 9. Each family with its subtypes, the vocabulary for `clothingSubtype`, adapted to the setting:

| Family | What it is | Subtypes |
|---|---|---|
| revealing | the body shows through an opening in a real outfit | men: open chest (a coat, robe, shirt or armour open over a bare chest), belly window, sleeveless, toga drape, cutouts, mesh panels; women: a dress, robe, qipao or kimono with a cleavage window, slits, a bare back or side cutouts; a covered top with a short skirt or shorts; a uniform cut revealing; a midriff top over full-length bottoms; an open-front top; a sheer gown over an opaque layer |
| skimpy | little cloth at all | men: a harness over a bare torso, a loincloth, a fundoshi with a short happi, wrestling trunks, bare-chested with a skirt or trousers; women: a crop top with a short skirt or shorts, a two-piece, a bra top under an open jacket or coat, a strap or chain harness |
| skintight | cloth fitted to every line | mostly laced hide, wrapped cloth, a corset, fitted breeches, a high-cut leotard with stockings, tight leathers; a bodysuit now and then (pt 1740), under an open coat, with armour plates or a cape |
| non-revealing, body-hugging | covered, but the build shows | armour moulded to the pecs, tight leggings, a shirt straining over the arms or belly, tight trousers, a fitted gown |
| non-revealing, plain | covered and loose | long coats and greatcoats, robes and hooded robes, kimono and hakama, gowns, Gothic dresses with a cape or cloak, winter furs |
| armoured, heavy (pt 1928) | metal armour is the outfit | full plate (a white-and-gold paladin and a black knight are different looks), mail with a surcoat or tabard, scale, brigandine, lamellar and samurai armour, half-plate; sleeveless or one-shouldered armour, a closed breastplate over bare skin; women also armour over clothes or over skimpy wear. Breastplates are the easy default: keep them a minority (E-0564 had 39% of the armour as breastplates) |
| armoured, light (pt 1928) | leather or padded armour is the outfit | studded leather, a boiled-leather cuirass, ranger leathers with a hood, a padded gambeson or arming jack; sleeveless is fine. All armour, light and heavy, covers chest and belly and is shut (pt 1934); a coat open over a bare chest is revealing. Barbarian hide, fur and bone is not armour: it goes in revealing or skimpy. So does bikini armour on women: a few exist, and that is enough (pt 1951: "no bikini armour as long as it exists its fine") |
| military | officer coats, regimental jackets, sashes, epaulettes, peaked caps, gauntlets (E-0208 rule 9) | fitted (Live A Hero's Sadayoshi: a buttoned uniform, a cap, huge gauntlets) or open over the chest; cavalry, infantry, naval |
| uniform, plain or body-hugging | a job's uniform; body-hugging when cut tight over muscle | a cook's or baker's coat, a maid's dress, a butler's tailcoat, a steward's coat, a healer's dress, a fitted officer jacket |
| costume | a role worn as a costume | pirate, phantom thief, stage magician, ringmaster, witch, fortune-teller |

- **A subtype may borrow another family's theme:** a revealing outfit with subtype military (an officer's coat open over a bare chest), skimpy with harness, armoured with paladin; and an outfit may mix two ideas (military with a harness, plate with a loincloth). `clothingSubtype` names the variant or the mix; `clothingFamily` stays the counted family (E-0208, E-0208 audit). Only looks in the military family count toward its 5%, and they spread over several jobs (E-0208: the first draft put them all on Crossbow and Firearm).
- **Spread the subtypes on purpose** inside a family (the designer: "armor can vary, like full armor white, full armor black, chain armor, sleeveless armor"). A strongly different colour identity with different trim is a different look; a recolour of the same garment and cut is not (E-0208 audit).
- **E-0048's modern and sci-fi variants are left out** (tech and mech armour, plugsuits, latex, streetwear and hoodies, sportswear, school uniforms; pts 1731, 1736).
- **Covers that hold:** bust and crotch are covered by structural garments (a laced bodice or corset, a vest over a shirt, a breastplate; shorts or leggings under an open skirt); adjectives do not hold on clingy cloth. Keep skirt slits to mid-thigh (E-0041, E-0206).
- **Ragged** is a clothing choice: about one look in 45 wears a deliberately ragged, torn or scorched outfit, subtype "ragged" (D-0586: "its a 'clothing choice' ... add a little like 1 per combination"). Torn clothes are fine on any look (pt 1691).

### Kit

- **The style shows in gear and look** (E-0208 rule 8):
  - Two-handed heavy: a huge heavy weapon (greatsword, maul, great axe). Two-handed graceful: a long elegant two-hander (nodachi, zweihander, glaive), worn with finesse.
  - Natural weapons (wolfkin, catkin, dragonkin only): their own claws, fangs, horns and tail, or an innate ability such as dragon breath (D-0586).
  - Beast form (humans, elves, orcs only): the merc changes mid-fight, "like abomination in darkest dungeon (but cooler / sexier)": a cool, sexy change, never grotesque. `transform` gives the beast form in one line (what it is, its build, fur or hide, claws, horns, eyes); **two groups (pt 3140): entire body, or partial** (big parts change at once, never one arm). **An entire-body one becomes a real animal, a feral anthro or an anthro, varied across the table (pt 3145: "some turn into pure animals like this, some turn into anthros", "a feral anthro, which is like midway between anthro and full animal");** a real animal wears one thing of the merc's (a necklace, a cloak over its back), a feral anthro (*Claude's words:* hunched, an animal's head and hide, running on all fours and rearing up) the rags of it, an anthro stands upright in the outfit stretched to fit, handsome and muscular (E-0206; pt 3145: "we want a 'hot' anthro"). In the sprites the wind-up is the merc TRANSFORMING and the attack the finished beast; everything else is the merc, **without one beast part, also when the splash shows them mid-change or as the beast** (pt 3145: "ensure theya re human and transformed"): the sheet is drawn from the whole splash with its four human portraits. Then vary it over the mercs and thralls: most are the beast in one or two more pictures where it makes sense (asleep as a bear, frightening a prisoner as a jackal-man, shocked into the change), a few in none ("do vary the sprites, eg some gets tnarsformed in their damaged art too, some in work, some in lesiure, some in rest, etc, try to amke sense tho"). `kit` holds only what they carry in their own form ("bare fists", a weapon). **Some thralls (about a third, never all) break their chains as they change, in the wind-up** (pt 3145: "mid transform breaking off their chains", "basically like Abomination from darkest dungeon"), "dont make every thrall get it. just some"); those wear a real chain. **Mid-transformation is the classic berserker pose** (pt 3145: "theyre not HALF transformed, theyre int he MIDDLE of fulling trransfomring", "the roar while trasnformign thing"): roaring, body swelling, "clotehes tearing etc is the key", a thrall's restraints snapping, the face stretching into the beast's; most feral splashes show it, some show the finished feral beast instead ("some of the feral ones should actually be drawn already fully feral"). **A feral beast is scary** ("feral should be scary btw"); an anthro is handsome.
  - Firearm: flintlock pistols, a musket, a hand cannon. Elemental: several elements at once. Blood: blood magic. Fae: pacts with the fair folk, glamour. Nature (Spirit): druid or shaman spirits. Draconic: a dragon spirit or pact, open to any race. Faith: devotion, prayer, relics; apart from Holy (radiant light, paladin or cleric). Dark is never Blood, Holy never Faith (E-0208 critics).
  - Unorthodox: a strange weapon or school for its class: an anchor on a chain, a war scythe or a frying pan (Melee); a boomerang, bolas or a blowpipe (Ranged); ink, card, music or mirror magic (Magic); a spirit puppet or ancestor bones (Spirit).
  - Animal companion: a creature at the unit's side, never a weapon in hand (pt 939).
  - Work looks wear and carry their trade.
- **Blood magic without self-harm** (E-0206: moderation blocked two blood mages three times): glowing crimson light or needles rising off an open palm, the knife held away from the body, no cuts, wounds or bandages.
- **What is carried, not how** (E-0208 rule 11, E-0213): `kit` names the weapon, tool, companion or spirit, never a pose: no "on his shoulder", "across her shoulders" (a long weapon on the shoulder draws level and the sprite cell cuts it off). No after-images, illusions, ghost copies or life-size puppets (they draw second people); poles and banners no taller than the shoulder.
- **Companions** are at most tiger-sized (dogs, wolves, big cats, lynxes, eagles, hawks, a small wyvern on the arm); a bigger one (a bear, a stag, a horse, a dragon rising behind) becomes a smaller animal or spirit form, and the twist, personality and name follow it (E-0208 rule 11, D-0586).
- **Weapon variant** (`variant`): the style's real kit, a different variant on each look of a group (section 9).

### Work: the trade's real job (D-0586, E-0213 `work-redo/brief.md`)

- **No target beside a shooter** (pt 3430): a work picture is hardly wider than the person, so whatever is shot, thrown or blasted never has its target in the picture. The person handles the weapon, trains, cares for it or does a trick with it; a shot goes up or out of the picture. Somebody who turns into a real animal at work is described as the animal, not as a person "as a hound". What hangs, hangs from a small stand seen whole.
- **Every look has a work trade:** a worker's own skill; **a fighter's is the building that takes most of their kind (pt 2183): Magic the Mage Tower (Mage), Spirit the Shrine (Priest), Melee the Pillory Hall (Punisher), Ranged the Watchtower (Overseer)**, done in their own way. Combat thralls by the same rule (*Claude's reading, to be confirmed*): Mage Tower, Shrine, and, as the Pillory Hall and Watchtower take mercs only, the Colosseum (Gladiator) for Melee and the Tournament Grounds (Marksman) for Ranged. The table's `work` lines of the 2,017 combat mercs and 360 combat thralls still hold the older trades.
- **The job is the trade's real job in its building**, never exercise, weapon drills, reading for oneself, upkeep of one's own weapon or a hobby (the designer: "atheltcis is related to work yard stuffs. so can just make him chop wood etc"):
  - Alchemy: oils, soap, salves, potions. Animal handling: milking, shearing, feeding, grooming livestock; keeping a strange beast at the zoo. Artistry: performance only (music, song, dance, juggling, tricks). Athletics: Work Yard labour (chopping, sawing, hauling water, stacking logs). Cooking: the kitchen and the mess hall. Crafting: woodenware, rope, planks. Doctor: the infirmary and the bathhouse. Intimidation: the thrall master and the Training Pit's trainer. Leadership: steward, recruiter, drill trainer. Lore: scribe, curator, barkeep. Mining: coal, stone, ore, gems. Nature: farm and garden. Negotiation: trader and broker. Roguery: the Salon's courtier, court charm, never crime. Smithing: the forge and the armoury. Survival: herbs, hunting, hides, fish. Tailoring: loom, needle and laundry.

### Palette

Three named colours with hex, a scheme of their own (section 2 rule 9), spread across the table (pt 956); a thrall's dull tones are on its clothes only (section 5).

## 5. Thralls

A thrall row is a new person, never the merc on the same slot: the point is to widen the people a player meets (D-0862). Captive and thrall share one image (D-0861); a captive's art is fixed for good, also after conversion (D-0911). Every rule of sections 2 to 4 about the person holds for thralls (E-0359: "it should just follow the rules in that table"): race looks and heritage, the skin in words, body hair, the bulge, adults only, hot not varied, heights and name words. The merc rules for dress culture, colour distance, the military spread and the ragged staple do not; a thrall's similarity rules are looser (D-0870).

### The person (E-0359)

- **Dealt:** the archetype family from the merc table's own mix of that race and gender, and its temperament as the disposition; the shares per disposition, the captivity ones among them (pts 1383, 1745), are in section 9.
- **`name`:** "<heritage or race word> <who they were> thrall" ("Orc pit-fighter thrall", "Mediterranean pearl-diver thrall"); never "Western" or "Latin".
- **`before`:** their old job in 4 to 10 plain words ("A coal miner who led a strike", pt 1761), tied to the top skill: a Melee thrall was a pit fighter, a deserter or a duellist; a cook ran a roadside inn; a lore thrall kept a temple archive. The picture shows it only through the clothes, the job piece and a keepsake.
- **`personality`:** a few words, the disposition as this person lives it. **`expression`:** the disposition's splash face, made this person's own. Defiant faces are angry: a glare, a mocking sneer as "happy", a snarl (D-0865). Masochistic is glad of the hard work, never aroused; its persona word is "hardy toiler" (D-0861).
- **`face`:** as a merc's (section 3), an adult face. **`bodyText`** on every human look.
- **Temperament shows in poses and faces, not clothes** (D-0861). The 30 dispositions: the 20 temperaments of D-0865 plus ten captivity ones (pt 1383; Violent for Dangerous, D-1253). Each has a gloss the prompt reads. **v6 has 31 (pts 3813, 3817, 4044):** Broken will and the two gagged ones are out with everybody drawn as Broken will; Protector, Snitch, Oathbound, Repentant and Seasoned are new, Captured noble is Still in charge, Willing is out; gloss, faces and restraint shares of the new ones: [archetypes-data.json](archetypes-data.json). No look is drawn for them: the table gives each one existing looks (section 2, "Picking a look in a group").
- **Appeal:** as attractive as any merc; "never sexual, but sexy/hot situation is fine": bare-chested at heavy work, sweat, torn clothes, a chain taut across a straining chest, cuffs on flexed arms; women the same (pt 1683). The appeal is the merc appeal plus the reversal: the strong, proud or dangerous person brought low, never fetish gear (E-0359).
- **Spread** (E-0359, loosened, D-0870): within a table, names, `before` lines, keepsakes and job pieces are distinct, and the looks read as different people at a glance: hair, face, build, clothes, colours. No colour distance check and no cross-race family rule.

### Clothes (pts 1745, 1746; D-0861)

**Since 30 December 2026 (point 3866): thralls can wear the clothes of their former lives, and poor or worn clothes are no longer a rule** ("thralls can now wear clothes from their formerl lives"). It holds for everything drawn from now on, event pictures included; the half and half below is how the looks already drawn were dealt.

The designer, verbatim: "i think having it be ALL rags is kinda boring. it can be their job uniform too just like rugged/used/worn", then "just make rags:worn out 50:50. for the worn out pick it from the merc clothing table". Each look is one of the two, half and half (`clothesKind`):
- **Rags:** RimWorld or Kenshi prisoner rags (a sleeveless tunic, a torn shirt, a bare chest, sackcloth, a loincloth, shorts, long trousers...), not locked to race, touched by the old life and the job: a smith's scorched apron strip, a sailor's rolled trouser legs, a scribe's ink-stained sleeves, a cook's apron (the designer: "foor cooks can be rags with aprons"). "Sexy is good too for some" (D-0861). Only rags have a dealt cut (`ragsCut`, shares from the race's clothing mix, E-0359):
  - `bare`: the most skin: a man a loincloth or short trousers, his chest bare; a woman a short wrap top and a short skirt or shorts, midriff and legs bare (bare chests are men's, pt 1081);
  - `open`: a sleeveless or open shirt or vest showing the chest, or a low neckline with cleavage;
  - `fitted`: wrapped and belted snug to the body;
  - `covered`: a full smock, tunic or dress.
- **Worn-out clothes:** the outfit of a free person, gone rugged, used and battered. Its `clothingFamily` is dealt from the merc clothing shares and its `clothingSubtype` comes from section 4's table, as a merc's; then it is worn down: scuffed, patched, battered. Leather in it is written "hide", since restraints sit on it (*Claude's*, from D-0861). It suits who they were before: a gladiator in the armour of his old arena (the designer: "for the gladiators can be their armor from their previous job but rugged").

For both:
- Worn, patched, frayed and torn are all fine (pt 1691). A large-bulge man wears a fitted lower garment with nothing over the front (rough trousers, breeches, a loincloth; no apron, smock, kilt or long tunic over the front) and no bulge words (section 3). Restraints never go in `clothes`; they have their own column.
- **Colours** (pts 1081, 1519): rags are undyed or dull-dyed (linen, sackcloth, ash grey, dirt brown, faded rust, bone, dull blue, faded indigo, washed red...), varied a little between looks; worn-out clothes keep their old colours, faded and dirtied (pt 1746). Skin, fur, scales, hair and eyes keep their natural vivid colours, never "dull" or "faded" scales. `palette` is the clothes' two tones and the keepsake's colour where there is one.
- **A keepsake is optional** (pt 1745: "pls loosen the keepsake rule. make it OPTIONAL. having a forced keepsake always is weird"; relaxes D-0861's one keepsake): only some looks keep one small thing from the old life in its old colour, named (a faded indigo headband, a red thread bracelet, a brass button on a cord).
- **A job piece**, light touch (D-0861): the one thing they carry for their work as a thrall, in one hand or one arm (a ladle, a pick, a sack of grain, a ledger and quill); nothing on the shoulder unless it is the trade's load (a sack or a stone block). A combat thrall carries its weapon (pt 1518). No companions or animals (E-0359), except the grown animal of an Animal companion thrall.

### Restraints

- **Vary the restraints** (pt 1704: "do VARY the restraints, some have very light, some none, some heavy etc"): the weights run none, very light (a cord round one wrist, a thin collar), light (one piece), middle (manacles and a collar) and heavy, and no one weight dominates a group or the table. The variety checker counts weights, pieces and signature pieces like any other part (section 9). The writer picks the weight to fit the disposition (D-0863, D-0864, pt 1383): a tame thrall leans light, a defiant one heavy; code counts the weights against the table below. Heavy about 16% of rows, more on men (D-0913); about a fifth wear no restraint. The shares and pieces: the restraint variety table below.
- **`restraint`:** one sentence that wears exactly the dealt pieces and collar, or the word `none` (E-0359).
- **Materials:** iron, rope, hide, sometimes wood (D-0861). Write "rawhide" or "rough hide tied with cord", never "leather" near restraints; iron is rough and dark, never shiny (E-0359).
- **Pieces** (pts 1679, 1691, 1692: "same as events. pls remove any restrictions we have on these"): collars, manacles, cuffs, chains, harnesses, wrist and neck stocks, fetters, ball and chain, muzzles, gags (a bit gag, a cloth gag), hoods, spiked or weighted collars, a chain to a wall, floor or post ring, cages; lash marks, welts, rope burns. Heavy for the defiant, dangerous or punished; light for the tame. Out: ball gags and fetish gear (pt 1691). Brands: open (section 11).
- **Pillories, in words that draw right** (pt 2060; E-0625: wrists 4 of 4 right, neck 2 of 3 with these words). "A stock holding neck and wrists" draws a pillory on posts, or a bar held like a handle. Say how the body sits in it. Neck and wrists: "a heavy wooden plank that he carries on his shoulders: one flat, level board with his neck through a round hole in its middle, like a very wide collar, his left wrist through a round hole at its left end and his right wrist through a round hole at its right end, so both fists show beside his face". Wrists only: "both his forearms pushed through two round holes, side by side, in one short thick wooden plank that sits across his wrists like a pair of heavy handcuffs, his open hands sticking out beyond it, holding nothing". **The hands hold nothing;** the tool hangs at the belt or lies near. Haiku reviews every pillory picture after drawing.
- **Vary the collar's style** (pt 1747; E-0359): a broad flat band, a thin hammered ring, a riveted band, a hinged iron collar, a rawhide cord collar. A collar dealt a plain front says "its front smooth and plain all the way round" (the model adds a ring otherwise); a hanging or broken chain is said so. Light carries no chain.
- **Each heavy row has one signature piece** so silhouettes vary; the shoulder-loop chain (round each shoulder, through each armpit, to a ring between the blades) is the favourite, weighted up (D-0913).
- **Name every piece in every sheet cell**, each cuff on its own; the model drops pieces from a stacked list (D-0913, pt 1081).
- **Restraints show off the body** (pts 1683, 1695): written so the gear frames the muscle: a chain taut across a straining chest, cuffs biting into flexed arms, a harness framing the shoulders. A restraint may tie the thrall to its work: a smith chained to the forge (pt 1695); what it is fixed to is drawn at the picture stage, where the place fits the thrall (pts 1691, 1741).

### The restraint variety table (pts 1718, 1719; checked at every level, section 9)

Each thrall look gets a weight, pieces, a collar or none and, when heavy, a signature piece, to these shares (pt 1749: the writer chooses, code counts); the writer words them onto the body. The shares come from E-0359's deal and the designer's picks after it (D-0913, t7), accepted with the pilot (pt 1719).

| Weight | Share of a table | What it is |
|---|---|---|
| none | 20% | no restraint |
| very light | 18% | one small token, no iron chain: a cord round one wrist, a thin hide collar, a rope belt with a tag |
| light | 22% | one piece, no chain: a collar, a pair of cuffs, ankle irons |
| middle | 24% | chained or roped wrists (or ankles), a collar half the time, maybe a chain hanging from it |
| heavy | 16% (men about 20%, women about 12%, D-0913) | one signature piece plus one or two more, a collar most of the time; a visible body restraint on every heavy look (E-0359) |

| Signature piece (heavy) | Share of heavy | Notes |
|---|---|---|
| Shoulder loops: a chain round each shoulder and through each armpit, crossing at a ring between the blades | 20% | the favourite (D-0913) |
| Collar chained to the wrists | 12% | |
| Collar-high: the wrists chained up close to the collar | 10% | (t7) |
| Cross-chain: one chain over a shoulder, under the other arm | 10% | best on bare chests (t7) |
| Harness, in three cuts | 10% | heavy men; women at most two looks a table (pt 1081) |
| Torso chain wound round, pinning the arms | 8% | never a single loop at the waist: it draws as a belt (E-0359) |
| Wrist stock, or neck-and-wrist stock | 10% | |
| Wrist bar | 5% | |
| Heavy iron bracers joined by a chain | 5% | |
| Rope wrap round a bare chest, muscle swelling between the coils | 5% | men only, bare-chested (t7) |
| Chained to the work or the place: the forge, a post ring, a wall ring, a cart | 5% | splash only; the sheet keeps the worn pieces (pt 1695) |

- **Extra pieces:** fetters on at most 40% of heavy looks, a ball and chain at most 10%; spiked or weighted collars, muzzles and hoods rare, a hood never over the face. The yoke is out (it does not draw, E-0359).
- **Collars:** iron 65%, hide 35%; chain none, hanging or broken (broken for the struggling dispositions); a front ring on about 15%, never on Charmer, Obsessive or Devoted in open or bare clothes (E-0359).
- **Materials across the table:** iron about 60%, rope 20%, hide 15%, wood 5%.
- **Marks:** lash marks, welts or rope burns on about 15% of middle and heavy looks.
- **The group:** at least three weights, at most two alike, at least one none or very light and one middle or heavy (pt 1704: "some have very light, some none, some heavy"), no signature piece twice; a group's heaviest goes to its heaviest-leaning dispositions (D-0863 shares).

## 6. The splash (picture stage)

**The character writer writes none of this section.** The splash is designed after the character table (section 2, "Later stages"): first the pose, then the place, both chosen to fit the finished character; then the picture. The table itself holds no pose: how a splash is posed never changes a table row (the designer, 2026-12-18: "doesnt matter for the table huh since the table is just concpet?").

### How a splash is written (agreed for mercs, pts 1953 to 1975; E-0613)

**Enemies** follow the same method without the faces: points 2, 5 to 8 and 10 as they stand; in place of the mix of point 3 and the work of point 4, the pose shows a foe (section 13).

The designer on the second round: "yup a lot better". Where an older line below differs, this wins. Working code and the writer's brief word for word: [E-0613 `splash.py`](../../experiments/E-0613-splash-and-faces-demo-ten-mercs-from-the-final-table/splash.py).

1. **Two phases** (pt 1958): the splash and its four faces first, in one square picture (pt 1954: "square with faces ofc"); the sprite sheet is designed after all of them are finished.
2. **One writer plans many characters side by side,** then writes the lines (Opus low). The model is the first table's splash design (pt 1953), E-0213: start from the person (twist, personality, habit, build, kit), ask what this one would be doing that nobody else would, and make each picture different from its neighbours. Its [pose chart](../../experiments/E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass/research/pose-chart.md) shows the range, never a menu. **The writer chooses freely** who gets which kind and which pose (pt 1983: "choosing freely is good, if you force i was mad"); code deals nothing and only counts.
3. **The mix: about 50% big movement, 40% attitude, 10% quiet** (pt 1966; a guide, from the census of all 1,088 units of Live A Hero, NIKKE and Fate/Grand Order, [E-0611](../../experiments/E-0611-pose-census-of-every-unit-in-live-a-hero-nikke-and-fate-gran/README.md)). About one in four sits, kneels, crouches or lies.
   - **Big movement:** could not be held for a minute, in a fight or at a trade: a leap into a swing, a smith mid-blow with sparks flying, a cook slamming a cleaver through salt meat.
   - **Attitude:** a held pose with character: a flex, leaning on the planted sword with a smirk, holding out a ladle with a wink.
   - **Quiet:** at rest, or absorbed in something small: dozing beside the pot, a bear asleep across the lap.
4. **A worker in big movement is doing the trade itself** (pt 1971): hands, tool and the thing being made in one action; never leaping, cheering or posing with the goods. The big movements are shared between fighters and workers: left alone, the writer gave four of five to fighters and made the one worker leap for joy.
5. **Most face the viewer, at work and in a fight too** (pt 1973): the body does the action, the face turns to us. About nine in ten; a rare one looks away because of who they are (a blushing one). It has to be said: "his face turned to the viewer, eyes on the viewer". Unsaid, a person at work looks at the work.
6. **The pose is one sentence, 12 to 22 words:** what they are doing with their own kit, the expression, where they look. One instant, one action. No feet, grips, fingers or eyebrows: "short prompts draw better" (pt 1958). "Dynamic action shot:" opens a big movement only; attitude and quiet have no opening.
7. **A plain place** (pt 1762; people of the kin behind him come out with animal heads on human bodies, so he is alone unless the moment needs others: pt 2371), 6 to 14 words: the hour, the weather if outdoors, a common place where this person would be doing this, in old materials (stone, timber, plaster, iron). No two alike among neighbours.
8. **Lean words** (pts 1764, 1767): outfit about 20, kit under 10, colours of fur or skin, hair and eyes under 25, each face 2 to 5 in this person's own way. The body type is said in full, never trimmed, except that plain covering clothes (non-revealing plain, plain uniform, military) name no abs and say the body is covered, and the outfit keeps its length ("falling to the ankles") and its closing (pt 1988). The whole prompt is 340 to 400 words with its fixed blocks.
9. **Fixed blocks:** Clean Cel B ([art.md](art.md#2-the-finishes)); the faces as four isolated cutout portraits, turned 15 degrees, thin cyan lines between, and the background as the very last line of the prompt, both halves of it: the scene fills its panel to every edge, the faces stand on flat magenta that is keyed out (section 7, pt 1997, E-0619).
10. **Checks:** lookalikes by reading the pose texts across the table, never the pictures. One Opus low reader over the whole table, rewrite only those it names, then read again until it names none (E-0614: 19, then 3, then 1 of 201; batches written at the same time cannot see each other). Men of one temperament may share a kind of face, and a few similar places are fine. **When every race is written, one more read across the nine races of a gender, job by job** (E-0621: 198 twins of 4,872, which no read inside a table could see). **No vision read on the first pass**, except pillories (pt 2060), perhaps one near release for errors such as three arms (pt 1954): Haiku finds a third arm only when told to trace every hand and sleeve to a shoulder at high effort, any of three reads counting (E-0625 `see.py arms`); asked "any extra limb?" it missed one three times in three. Clothed men drawn slimmer than written are left alone (pt 1954).
11. **Thralls: a slice of THRALL LIFE** (pt 2010: "making them show a slice of life in THRALL LIFE is the way", "instead of what they were before becoming a thrall"). The merc method and its freedom, with another subject: one moment of their life now, that only a thrall has. Labour, serving, the arena, the hold (pens, barracks, cell, wall ring, stocks), and the hours of their own (the meal bowl, dice, mending rags, straw, a barred window, a small secret). **The old life never makes the scene:** it stays in the clothes, the skill and the manner, and the writer is not given `before`. **Swagger, pride, charm and smiles stay**: each is fully themselves in the moment. The restraints take part (drag, swing, pull taut) and may be fixed to a ring, a post, a cart or the bench (pt 1691); someone in little or none shows it by the moment and the place. Wrists locked together work close to each other. The disposition is one part of the person, never something the picture must prove (pt 2003). Never flirting with the keeper, never a pose offered up. Code for any table, mercs and thralls: [E-0620 `write.py`](../../experiments/E-0620-splash-and-faces-for-the-wolfkin-women-mercs-and-thralls/write.py) (`sample.py`, `demo.sh` beside it).
12. **Women** (E-0620, *Claude's*): the same briefs. The look line names the hair's colour, length and cut; every garment that covers her is named, and a skirt or coat still covers her in a leap; every one a grown woman. A lusty merc stays flushed in all four faces; a thrall who serves guests is dressed and busy, her charm is wit.
- **A portrait line names only what that face itself does** (pt 2060): eyes, brows, mouth, blush, the tilt of the head. No one else acting on it ("face licked" drew a tongue with no dog), no prop, no saying ("tongue in cheek" drew a lump). E-0625 read all 5,482 and rewrote 1,627 of 21,928 lines.
13. **Faces are read too:** each set of four starts from the twist and the humour and uses the whole face; the text read names sets that repeat, and those are written again (E-0619, E-0620).

### Earlier splash rules that still hold

- **Finish:** the illustration block word for word ([art.md](art.md#2-the-finishes)); the light comes from the place and reflects from its materials onto the figure (pt 1676). Keep the sprite-specific “Ink and paint” instruction off illustrations (pt 1146). Use Clean Cel B (pt 1793).
- **The prompt is lean** (pt 1764: "the lean prompt one has the best splash art quality"; about 280 words now, from 740): the outfit in about 20 words, the kit in under 10, the subject (fur or skin, eyes, hair, build) in about 30, the pose in one plain sentence ("He swings the greatsword sideways with both hands, smiling brightly at the viewer."), a plain place, each face in two to five words. **The body type is never trimmed** (pt 1767: "right now it looks the same as the hunk one"): it is named with its own musculature: bara "a towering bara build: massive pecs, sculpted abs, very broad shoulders, thick arms and thighs"; musclegut "big muscles with a big round belly, heavy shoulders"; hunk, slender and the others likewise (section 3). The table keeps the full description; the prompt takes only what makes the person recognisable. No feet, grip or brow by brow directions: the model composes. The fixed layout, style and background lines stay (E-0564 `tables/wolfkin-man/pics/prompts-lean`).
- **Full painted scene, opaque, to every edge and corner** (D-1273, pt 1599); the whole figure, hair or horns to soles, its gear and a readable face inside the painting.
- **A fight** shows one readable instant of attack with the actual weapon or casting style (pt 1687): a thrust, a low sweep, a parry, an aimed shot or a cast, the whole body clear and the result visible (E-0558's leaping Wolfkin is the bar for readability, not a pose to copy). **Work** shows the trade's own motion (pouring, kneading, hauling, sharpening), not always the top of a swing, and the face shows how they feel about it (pt 1400).
- **Vary which movement it is** (pt 1768: "just make them VARIED actually"): name one big movement and what flies with it; no two looks of a group make the same movement.
- **Write the person, not a pose kit:** start from the character's twist and personality; each splash tells a different story even with the scenery hidden ([splash method](../../v6/tools/merc-looks/splashes.md), E-0555). The pose survey (E-0213 `research/pose-chart.md`) gives ideas by build and weapon (pt 1741); choose the moment and viewpoint for each; no camera quotas.
- **Pose shapes** (`splash.shape`, tagged by the writer so code can count them; pt 1718): overhead, side swing, thrust or lunge, leap, draw or aim, cast or channel, throw or toss, brace or block, haul, carry or drag, power stance, turn, lean, sit, kneel or crouch, recline or lie, walk or stride. No shape twice in a group, none over 12% of a table, overhead swings and raises at most 8% (the first pilot drew six overhead swings in sixteen looks, E-0562).
- **The place fits the character** (pt 1741: "like say i have a concept for a smith. then i expect the background to be relevant"): the writer picks it from [places.md](places.md), the one place list shared with event pictures, as inspiration, never a limit (pts 1693, 1703), from the character and its moment: a smith mid-work at an anvil, a rack of swords behind (D-1254); a gladiator in the arena, or at rest in his cell (pt 1649). Places vary lightly (pt 1741). Necessary props stay.
- **The place is a whole painted room or landscape** with its own materials, never "a small vignette" or a fade (D-1273), drawn in old materials (stone, timber, plaster, iron, brass, candles and oil lamps); a place word that reads modern (tiled walls, a steel table, pipes, gears, one huge lamp) is left out or said the old way (pt 1736). The hour and weather fit the place and leave it visible (places.md step 4).
- **`splash.setting` is short: at most 30 words** (pt 1736: "i think just the settings in general are over written", "it LOWERS the quality"): the hour, the weather and a plain place ("At dusk, in rain, in a war camp in the woods."; pt 1762: a plain place for every picture, [places.md](places.md) step 2), then at most the one or two props the moment needs. No story in it (no foe's action, no second person, no history), no light clause: the light comes from the place on its own (pt 1676). The place's look on places.md is for choosing it, not for the prompt (pt 1762). `splash.pose` is the person's moment, with no scenery in it (D-1256).
- **Only what a picture shows** (E-0562 pilot): no sounds, purposes ("glaring for a tarnish") or history; one instant, not two ("raised and swinging down"), and nothing that comes after it (sparks before the blow lands). Two hands: count what each hand does. Everything the pose or setting names is in the outfit or kit.
- **A large-bulge man's splash keeps the front in view** (legs apart, nothing held across the hips; E-0206). **Beast form:** entire body: the unit in front, its beast behind it, or its beast in a mirror it looks at (D-0586, pt 3140); **every feral anthro is posed mid-transformation, one figure (pt 3145)**; partial: one figure, always with its changed parts showing (pt 3145).
- **Blood:** a fighter's weapon may carry blood; never a beaten face, on mercs or thralls (pt 1674).
- **Readable at card size:** the attack's result visible; one beat, not several competing (E-0558).

### Approved splash examples

For people to look at; the image worker gets the words alone (pts 1650, 1676, 1687).

- [Thralls](https://chatgpt.com/space/page_1435d787dc18819184c07af4b48b7ad5) and [mercs](https://chatgpt.com/space/page_b64147d1d3048191b2c72e3127d605df) in the illustration finish: a forge, a greenhouse, snow, rain (E-0557).
- [Mid-attack mercs](https://chatgpt.com/space/page_cebdc089193c8191b3908716506c6a6b), the approved combat direction: the leaping Wolfkin (E-0558). The [archer and shield retries](https://chatgpt.com/space/page_17ac7dca96288191b1d7b99fa50495d4) lost to the originals; use the original `arrow` and `shield` rows of E-0558 `prepare.mts`.

## 7. The faces (picture stage)

The four face lines are written with the poses, after the character table, from the character's `expression`.

- Four, in order: **neutral**; **happy**, a confident grin; **angry**, in this person's own way; on a calm person simply serious, a hard stare and a set jaw (pt 2050, v6 only); **shocked**, flustered, comic allowed (D-0565, pt 646). Each in this character's own way (a small smirk for a stoic's happy face); a lusty woman's flush stays in all four. The shocked faces vary across the set: about a third cartoonish (white-circle eyes, a squiggle mouth, a sweat drop), the rest flustered, indignant or frozen stiff (E-0206, E-0213).
- **Portrait angle** (pt 1806, E-0589). Keep the same turn across the four expressions, with eyes toward the viewer. Use the following line in the portrait layout for both mercs and thralls. The full-body splash and sprite poses keep their own directions. Keep tails, feet and hands below the chest out of frame.

  > In all four portraits, keep the head level and turned 15° toward the left edge of the image, both eyes visible.

- **Each portrait is a close-up of the head and shoulders, an isolated cutout tightly framed in its square, with a thin cyan line between one square and the next** (pts 1766, 1767: "cyan one better"; replaces D-1213's gaps). Never "FILLING the entire square": the model then paints the square (pt 1988, E-0614: 2 of 20 painted, none of 8 with the cutout wording). Place the turn instruction immediately after “Close-ups of the head and shoulders.” Filled squares without lines run together (1 of 5 split; with lines 5 of 5, E-0564). The face cutter has to cut at these lines (the game's own redraw does, `cut.py`, point 1781; the offline set's cutter not yet).
- **Faces on magenta, keyed** (pts 1997, 2003, E-0619; replaces the offline splash's native transparency, pts 1787, 1988). The four faces are "isolated cutout portraits ... each tightly framed in its square" on one flat magenta; the painted scene stays opaque to every edge. The last line of the prompt, word for word: "Background: The painted scene fills the whole left panel right up to the top, bottom and left edges of the image and to the cyan line, with no margin or frame. In the right column, one flat solid magenta (#FF00FF) fills everything around each head and shoulders, with a clean dark outline round each portrait and no magenta light on the character." Then E-0619 `facekey.py` clears it with the sprite sheet's own key and leaves the scene alone; it turns see-through breath and steam back into soft white. Check with `alpha.py` and `frame.py`. Why: native transparency left a half-clear haze behind the faces on 2 of 10 (E-0619). The game's live redraw still asks for native transparency ([unit-redraw.md](unit-redraw.md)); it changes when it is next worked on.
- Thralls: the disposition's face quartet (dispositions.mjs); Defiant faces angry (D-0865).

## 8. The sprite sheet

**To draw the rest of the table, or add a new character: follow [E-0646 HOWTO.md](../../experiments/E-0646-v6-sprite-concepts-and-art-lines-for-the-whole-unit-table/HOWTO.md)** (the commands, the checks, the rules a line must keep; the designer, 2026-12-24: "add clear instrucitons how to write for the rest later"). The writer of the lines gives the sounds in the same answer ([sound.md](sound.md) "Made while the game runs").

- **Finish** follows [Shaded Mini G and the shared Idle B instruction](art.md#prompt-lines) (pts 1797, 1802, 1923, E-0586, E-0608). Keep the sheet opaque on flat magenta with a bold near-black outline around every figure. Keep magenta off the character and put the Background line last (D-1245).
- **No drawn effects:** attacks are the pose and the weapon alone; the game adds effects (`NO_FX`; D-1245).
- **A faction's envoy has the merc's fourteen pictures** (D-1103 points 3668, 3682); only work A and work B differ: the envoy giving us the job, the way that faction brings its message ([concept-art.md](concept-art.md), the envoys; lines in E-0725 `sheets.json`, drawn with `sheets.py` and `drawsheets.sh`).
- **Only magenta is taken out of a figure** (point 3695): cyan goes only where it is one of the layout's long straight lines, for pale blue eyes are cyan too. **Dark plum cloth is safe only with one more step:** the shared key (`magenta_key.py`) takes it for shaded magenta and leaves specks; E-0725 `cutsheets.py` puts back every pixel that is plainly not the background and lies 3 or more from it. The mercs' and thralls' cutter does it too (E-0737 `cutter.py`; the whole procedure: [live-pictures.md](live-pictures.md)). After any cut, E-0725 `holes.py` counts what is missing inside the figures.
- **Two pictures of one movement are laid on each other by the picture, never by the middle of what touches the ground** (D-1103 point 3690: an envoy "teleported"): a tail or a standing weapon shifts that middle. E-0725 `align.py` matches the lower half of work A and work B and gives where B stands; `cutsheets.py` there also takes a weapon or a fist whole when it reaches over its cell's line.
- **An enemy's sheet has seven pictures** (section 13); everything else in this section about finish, words, torn clothes, the blow and the animation holds for it.
- **14 frames, for v6 (points 2043, 2045, 2054, 2055):** idle, **sad**, leisure, rest, **talk** | **angry**, **surprised**, **celebrate**, work A, work B | walk A (near leg in front), walk B (far leg in front; point 2123), wind-up, attack (the wide cell). What changed from D-0565's fourteen:

  | v5 | v6 | What it shows |
  |---|---|---|
  | rest A, rest B | **rest** (one frame) | sits or lies propped; also the ill, the wounded, the worn out and the low |
  | (none) | **talk** | mid-sentence, one open hand held out, mouth open, in this person's own way; switching with idle A makes them speak |
  | serious | **angry** | anger that reads at a glance, in their own way |
  | hurt | **surprised** | **one pose for a blow landing in a fight and a sudden shock in a story** (the designer: "the surprised should be drawn that it also works as "taking damage / recoil""). In battle it is the frame for being hit. Torn clothes. How it is posed: the four feelings, below |
  | victory | **celebrate** | joy of any kind, not only a won fight |
  | idle B | **sad** (point 2054) | low spirits (the four feelings, below). Godot makes the one idle picture breathe |

- **The idle breathes in Godot, from one picture** (point 2054; the designer on the demo: "the breathing one is amazing. ok godot can do it then"; E-0623, `godot/breath.gdshader`). Chest and shoulders rise, the head rides along, hair, cloth and tail follow late, feet and a planted weapon stay still. It needs, for each sprite, the body points that Haiku already reads for every sheet (`.fx.json`), plus the loose parts, the planted weapon line and the held thing; **these three are asked for in the same Haiku read, never a second pass** (point 2055; the designer: "if it can ride on that haiku check its perfectly fine"; not tried yet, first about twenty sprites). It is for every unit, and probably for the other held frames too (sad, rest, leisure, talk, angry; "probably going to use that for all the other sprites too"): try those by eye first.
- **How big it breathes** (point 2058; the designer, of five versions: "'bigger' is generaly the best"): 1.7 times the first demo's movement, at its speed. On a figure about 430 pixels tall: shoulders and head rise 12 px (a very heavy one 14.5), the chest widens 5 to 6 px a side (very heavy 8.5), the upper body drifts 2.6 px each way, the head turns 0.85 degrees (very heavy 0.7), hair, cape and tail swing 4 to 7.5 px. A breath takes 3.2 seconds (slim), 3.6 (robes, polearm) or 4.2 (very heavy).
- **Sad has idle B's cell** (points 2054, 2055; the designer: "then we can replace idle-B with sad"; "i kinda want to add Sad too if possible"; "no fourth row"). **The wind-up stays:** the blade trails sweep the weapon from its wind-up pose to its attack pose (`sweepBand` in v5's `stage/actor.ts`).
- **v5's shared sets stay as they are** (the designer: "the sprite is for v6 only"): rest A and B, serious, hurt and victory. **v5's in-game redraw draws this section's sheet since 2026-12-25** (pt 2455, [unit-redraw.md](unit-redraw.md)), so a unit liked in play can be added here (section 12). The faces do not change in either (neutral, happy, serious, shocked).
- **The v6 pose rules are not designed yet (point 2118):** they start from the [concept art](concept-art.md) (the work sprites, the rooms, the quests, the screens), not from v5. The demo E-0628 used v5's rules. The list below is v5's, kept for v5 and as material.
- **Two phases (pt 2179; the designer: "the first one is giving each merc concepts for their leisure, sleep, etc. only concepts. for example leisure can be knitting, etc. the second pass is transforming them into prompts"):**
  1. **Concepts, in the table** (eleven new columns, pt 2199: the eight feelings and quiet poses, work, walk, blow; the walk says only what they carry and in which hand; brief: E-0644 `concept.md`). Each row gets a few words for each pose: what this person does ("knits a tiny sock"; "asleep against the halberd"). No body, hands or drawing words. Written side by side for many rows, so the variety check is on this text, before anything is drawn.
  2. **Prompts.** A later pass turns the row's concepts into the sheet's sentences and one finished prompt a character (brief: E-0644 `art-lean.md`). **Lean** (pt 2199, "pls do checks that the prompts arent overspeccing"): 8 to 16 words, most about 12: what they do, with what, the mood; a part of the body only when the idea is about it, for the painter works out the limbs and the face itself. Say each rule of the fixed text once.
  - **The whole table is written so (pt 2206; E-0646 `table/<race-gender>.json`, prompts by its `table.py text()`):** the pilot's concepts are "excellent". **Number the fourteen pictures** ("1. Idle.", "pictures 1 to 5, one in each cell"): without numbers an idle that is an action (raises the hammer) came with a plain standing figure too, six pictures in the first row. **Props are seen whole:** whatever is with a person is narrower than they are (a boulder instead of a cliff, a cub instead of a bear), with magenta on both sides. E-0646 `page/count.py` counts the figures of a drawn sheet; a wrong one is drawn again.
  - **Work A and B are one movement (pt 2211; E-0646 `work.md`):** same spot, stance, tool and thing in both, like an animator's two key frames (hammer up, hammer down); never two steps of a job (grinds a knife, then slices an onion).
  - **A second person at work, a dark silhouette, only where the job is done to or with one (pt 2211):** punisher, doctor, intimidation, negotiation, roguery, gladiator; leadership when they plainly command or teach. In both pictures. Everybody else works alone.
  - **Wind-up and attack are one movement too (pt 2273), for mercs, thralls and enemies:** Godot bends the first picture into the second, so they are an animator's two key frames: same spot, the weapon in the same hand or hands (or the same part of a beast's body), coiled away to the left, then landing at full reach to the right. The wording to use: E-0653 `art.md`, "blow", the mercs' line (E-0646 `art.md`) made stricter.
  - **Beast men (wolfkin, catkin, dragonkin): fur or scales go on under torn clothes (pt 2211);** the prompt says so, or the painter puts human skin there (5 of 12 sheets, then 0 of 12).
  - **The sheet's rows (layout 2, pt 2211):** idle, sad, leisure, rest, surprised | angry, talk, celebrate, work A, work B | walk A, walk B, wind-up, attack; cells 216 212 230 310 288 | 216 212 244 292 292 | 240 240 300 482.
  - **Variety** (E-0646): about 890 dealt ideas a pose from the gacha and sticker readings, 8 a batch, with "a line taken as it stands is a repeat"; then readers compare each pose over a whole table and the repeats are written again, twice.
- **All fourteen poses approved on real sheets** (pt 2178: "overall the poses are great"; E-0640 `rules.md`, `poses.py`; every pose from a dealt pool of E-0639). Two things a sheet must get right: **walk B visibly takes the other step** (never by a forced shade on the far leg: "you forcing shade is bad", pt 2184; no raised knee). The walk line is **short** (pt 2190): the forward leg in capitals, the opposite arm forward, what they hold; no manner of walking. **The body twists with the step**, said by what we see: "RIGHT LEG FORWARD. Body turned a little toward us, we see some of her chest", then "LEFT LEG FORWARD. Body turned a little away from us, we see some of her back"; a hand that carries stays still ("all reliably turn now"; E-0640 rounds 14 and 15, `walksee.py`; played in Godot: "i think they look fine"); and **the weapon stays in the same hand from the wind-up to the attack** (the prompt names the hand; the near hand is the one closest to us). **Blows vary** ("we want variety"): the liked example is the dragonkin halberdier, back turned to us in the wind-up, then the whole body thrust forward ("excellent"); one way among many, never the recipe.
- **v6 poses, ruled so far (pt 2121):** when and how often each is used: [Sprite poses in use](https://claude.ai/artifact/ST4ZaTs8amMcD5pjJ78Lhz).
  - **Surprised** reads both as being hit and as being startled in an event; torn clothes; the sexier pose on purpose, as most gachas do with the damaged art.
  - **Rest, leisure and talk** (E-0637 `rules.md`, `poses.py`; pt 2138: "the rest are fine"), written like idle and work, one full sentence each. **Rest:** worn out, sitting, slumped, propped or dozing on their feet, curled up for one in eight at most (pt 3238: it was 46%), never flat, as they would really rest on a quest and in their own room; only what they carry on the road (blanket, cloak, pack; "resting on weapon is fine and cool") or would find on the way (pt 2141: "be creative ... sleep on a stump"), **never a thing of their workplace** (no anvil). **Leisure:** their own pleasure, the thing in the picture, sitting or on their feet. **Talk:** mid-sentence in their own way, on their feet, one person only, no silhouette, so that two mercs can talk to each other.
  - **The sheet, learned in E-0637:** a resting body is wider than a standing one, so rest gets the widest cell of its row (about 340 of 1280, leisure 238, talk 270), said in words and in the layout picture; an Effects line names the comic marks (sleep letters, speech lines, motion lines, sparkles, steam) or the painter adds them; the looks line says how a garment is worn ("open to the waist"). **Work** may show a second person as a silhouette where the job needs one (Intimidation); most jobs do not.
  - **The four feelings: sad, angry, surprised, celebrate** (approved, pt 2158: "yes so so so much better"; the brief is E-0638 `rules.md` and `poses.py`, one full sentence of 12 to 20 words each):
    - **The whole body acts the feeling, pushed as far as it goes** (a back bent like a bow, a leap, a crouch, a ball on the ground, a stomp): the black shape alone tells it. These small figures are loved for how they act; a first version with everyone on their feet and a sad face was "kinda boring".
    - **The full range over a batch:** high and low, loud and quiet, funny, touching, proud, frightening. A cool warrior keeps their cool, a clown may land on the seat of their trousers. Nobody has another's idea.
    - **What is theirs plays along:** weapon, shield, cloak, book, hat, hair, ears, tail, horns, chains; hugged, hidden behind, hung on, sat upon, bitten, dropped.
    - **An idea pool, dealt** (E-0639 `pool/*.json`, 60 for each feeling, from the damage art of 1,464 Fire Emblem Heroes, 1,482 chat stickers of three games and E-0213's victory poses): each batch of characters gets 30 of each at random, to take, twist, join or ignore.
    - **Surprised is a gacha's damaged art:** clothes torn in two or three big pieces that show from far away, the body still a joy to look at. Fire Emblem's heroes fight on in tatters (30%), are knocked back (28%), guard (13%), clutch the wound (10%), lean on the weapon (7%); mix them, never twelve knock-backs.
    - **The feeling without its reason,** so one picture fits many stories; the cell is taller than wide, so a long weapon stands upright or is away, and whoever is on the ground sits, kneels or curls up.
    - The painter's prompt names no fixed body for surprised ("struck by a blow and shocked, clothes torn"); the writer's sentence says it all. **A rule meant for one risk ("sad stands", "the weapon stays in hand") makes every character alike: write guidance, not one recipe.**
  - **Idle** (pt 2129: "dont force the writer, guidelines are fine"): pose, face and eyes come from this person and their splash; standing, turned right, with what they carry. The writer's brief is E-0635 `rules.md` and `poses.py`, **lean** (pt 2131): and of middle length (pt 2132: "a middle ground between short an dlong"): one full sentence of 12 to 20 words for each picture, with the whole body, the mood and one touch of their own, every word something the eye can see; no steering of hands, feet or brows; **work A starts the action, work B is the action finished** (pt 2133); about 20 words of recognisable looks, the rest from the splash.
  - **Work, where** (pt 3238; E-0646 `work2.md`): fighters, shooters, spirit people and mages are half at their building, half practising their own weapon or magic; everybody else about three in four at their own workplace, one in four at another honest job. A building is described widely, so that no single prop (a pillory, a gong) comes back.
  - **Work** (pt 2129): the row's `work` at one station that says the job at a glance, up to as wide as the person; A and B the two ends of one movement, feet and station in place; the weapon absent or put away, unless it is the tool; a flat dark silhouette wherever the job is done to or with another person ("the silhouettes are great"), **always a grown adult, of the merc's own gender** (pt 2132; a fixed line of the prompt). **A fighter works at their skill's building** (pt 2183, section 4), not at another trade. Nothing behind the worker (pt 2131: "no backdrop is better").
  - **Wind-up and attack** also play in the Watchtower, the Pillory Hall, the Colosseum (Gladiator) and the Training Ground. **Sad** is for events first, and a lost quest. Which pose a curio plays is its writer's choice.
- **THE TARGET FOR ANIMATIONS, v6 (pt 2123; the designer: "ok pls record this is the target for animations").** The live samples are the target: [Smoother sprite motion](https://claude.ai/artifact/2ymNSqnuLSgExL8jz3QCSd), the version with the orange frame in each row; the maths is E-0634 `page/engine.js` and `page/acts.js`, to be carried to Godot. No extra cells.
  - **Pictures bend, in general** ("picture bends in general are all good"): a drawing bends toward the next one, the pictures swap at the fastest moment, the new one settles; hair, tail and cloth follow late. Things that stand on the ground (pot, anvil, boulder) stay still.
  - **Walk: two opposite steps.** Walk A has the near leg in front, walk B the far leg (v6 no longer draws a passing frame). Godot brings the legs almost together, swaps there, and opens them; the body rises and dips, a little dust. One step takes 0.44 seconds. **The drawing alone is not reliable:** inside a full sheet the model often keeps the same leg in front (2 of 6 sheets clearly right, E-0634 round 2), even with the mannequin guide (near leg red and lit, far leg dark blue; `walktest.py`). **Since pt 2190 the body's turn shows the change of legs, and the light below is not needed.** Before that, Godot guaranteed the change with light (approved, pt 2125: "walk is fine"): code measures which leg is lit in each drawing and the far leg is darkened, so the dark leg changes place at every step (`legShade` in `engine.js`).
  - **Work:** hold, strike in about 0.1 seconds, a short stop on the hit, a slow lift; sparks, dust, a small shake. Slow work (stirring, wringing) eases between its two ends.
  - **Wind-up and attack:** a long wind-up, the blow in 0.08 seconds, both fighters frozen for 0.1, a small overshoot, the foe knocked back; a blade crescent along the weapon's path. Bows and spells need their own release: not made yet.
  - **The points** (head, hands, feet, tool ends, loose parts, things that stand) come from Haiku in the one effect scan each sheet already gets, never a second pass (E-0634 `scan.py`, about a cent a unit for eight frames); the feet of the walk from the pixels. The points are typically 11 to 32 pixels off on a figure of 430, so a big movement bends less and swaps sooner. **Read for all 1,189 drawn merc and thrall sheets** ([E-0658](../../experiments/E-0658-the-one-functional-read-of-the-v6-merc-and-thrall-sheets-hei/README.md): `points.json`, 19 px median, 6% of the points on the wrong part, the front shoulder worst): take the scale from talk and the walk when the idle sits or is drawn at another size. Splashes and enemy sheets are not read.
  - **The walk runs in Godot itself** (E-0640 `godot/main.gd`, twelve units, no leg shade: the body's turn shows the change of legs). Not tried yet: work and blows in Godot, wings, four-legged foes.
- **v5 pose rules:** [E-0206 pose-writer-rules.md](../../experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md), read in full before writing or judging a pose. The core:
  - every pose fits its one narrow cell, weapon and companion included; only the attack spans two cells, reaching right (D-0569);
  - long weapons upright, planted or slung; level only in the attack (D-0569);
  - rest, work, leisure compact; no lying flat ("sleeping with one arm above one leg folded is doable", D-0568);
  - side-on facing right; feet named in every pose; raised hands at head height or below in narrow cells; carried items touch the body (E-0206);
  - solo: no second person, ghost or "the foe" (write "to the right"; E-0206);
  - **what leaves the character in the attack is not drawn** (arrows, bolts, thrown things, spells): the game sends it; what else the drawing leaves out, and the columns the writer fills in: [sprite-columns.md](sprite-columns.md) (point 3787);
  - rest, angry and leisure are held, never alternated, and differ per unit, not everyone arms crossed (D-0566, D-0567);
  - work A and B: the same work and tool at the two ends of its motion, clearly moved (E-0213);
  - one small object at most in leisure and rest cells; the game places furniture. Work cells get the building's props: the in-game generator since D-1276 (the designer 2026-12-20, a hotfix: mid-job in the trade's building, its props at full size, e.g. an anvil or a water trough for smithing, a sand heap, a chopping stump or a large crate for athletics; each prop named in A and B, on the ground or held, inside the cell); the E-0564 table's `work` lines, "sitting on a table working", after the concept art (pt 1847);
  - the same clothes in every frame, except surprised, which adds damage (pt 2045): men's tops burst open bare-chested, women's rips stay off bust and hips; it is "sexy but SFW" (memory, D-0565);
  - Work and walk pairs differ in silhouette (D-1266; in v5 the rest pair too). In v5, Idle B shows a breath with the head angle and gaze of Idle A (pt 1805); v6 has none (pt 2054).
- **Walk (v5):** stock step and passing, or a written walk line (pt 1371). v6: two opposite steps, above.
- **Combat thralls** do gladiator drills in their work cells in v5 (pt 1518); in v6 their skill's building (pt 2183).

### The effects of a sprite: how it is done (point 3927)

Nothing of an effect is painted. The game adds trails, shots, sparks, smoke, glow, swaying cloth and sound, so it must know **what** is in each picture and **where** it is. **The texts say what, one look at the drawing says where.** What each effect is and how it looks: [particles.md](particles.md).

**A new merc, thrall, enemy or envoy, or one drawn again: one command does all of it** (a minute or two a person), from the folder of [E-0738](../../experiments/E-0738-the-sprite-question-second-version-left-and-right-waist-hidd/README.md), once the sheet is drawn:

```
bash add.sh race-gender--job-7 ..                 mercs and thralls
SET=enemy bash add.sh id ..                       enemies (SET=envoy: envoys)
AGAIN=1 bash add.sh id ..                         the same person drawn or written again: the old answers are put aside first
```

| | Step | Who | What comes out |
|---|---|---|---|
| 1 | **The columns:** from the sheet's lines, what is held and which end works, what is struck, how they attack, what flies, what would drip, burn, fall or shine, who else is there. Rules: [sprite-columns.md](sprite-columns.md) | **Opus, medium** (`opus.py`, 12 people a call). It is reading, never Haiku's work (points 3925, 3927) | new columns of the unit table |
| 2 | **Cutting out,** all pictures at one scale | code | the cut pictures |
| 3 | **Two questions on each row of the sheet, sent together, with the columns told:** (a) body, hands, held things and their ends, height, where a blow lands; (b) what moves, and where it starts | Haiku | places in pixels |
| 4 | **A close-up of every weapon:** the outline of its blade, head or point. The glow lies down its middle, never on the handle | Haiku outlines, code places | glow circles |
| 5 | **What sways** (hair, a cape, a tail): a strict rule, at most two things; each is cut out, bent as in the game, and looked at once more. What looks wrong stays still | Haiku | loose pieces |
| 6 | **The picture pairs** (work A and B, wind-up and attack) are laid on each other so that nobody jumps | code, from the part Haiku says stays in place | the shifts |
| 7 | **Sound:** read from the texts too, by Opus, in a run of its own ([E-0758](../../experiments/E-0758-the-sound-system-of-v6-every-kind-of-sound-the-content-needs/README.md)); which pictures have one and how loud: [sound.md](sound.md), points 3928 to 3933. The poser gives it for a unit drawn in play | Opus | a sound for the attack and the work, ambience for leisure |

- **The drawing wins** where it differs from the columns; what it leaves out and the columns know, code fills in.
- **Enemies and envoys** go through the same questions; their marks also get a second look, and a wrong one is asked once more.
- **When the lines of a sheet change,** run step 1 again even if the picture stays. A person without columns stops the run on purpose: Haiku never fills them in.
- **Many at once:** `opus.py` without names, then E-0737 `go.sh`, `again.py bulk`, E-0744 `bulk_units.py` and `bulk_sway.py`; every one goes on after a stop.
- **Then:** `final.py build` makes the data, E-0744 `unitgame.py cast ID ..` writes it in the one form of [particles.md](particles.md) section 8, and folder 1 packs both beside each other (the cut sheet as WebP: E-0737 README "Next").
- **A unit drawn during the game** takes the same steps, with the pose writer filling the columns in its own answer: [live-pictures.md](live-pictures.md).

## 9. Variety: the core rule

**Variety is the core rule of the table** (pt 1718: "you are missing a core rule: VARIETY. the checks should also check that the distribution (eg body type, archetype etc) are following target / good"). Variety means no two looks alike; it does not mean every type equally often. **Hot, not varied:** popular bodies, outfits and archetypes are common on purpose, the rest still exist (E-0208 rule 4, E-0048, pt 1741), and the caps keep any one of them from taking over (pt 1693: "no particular "archetype" should be predominant").

Every dealt or written part has a **target** and a **check**, at four levels: the **group** (four or five looks of one job), the **race and gender table** (about 200 merc looks, 105 thrall looks), the **gender** (all nine races) and the **whole table**. Code checks the counts; Opus readers check what code cannot see (the same person or outfit in other words). The rules for every art set are in [art.md](art.md#4-variety-rules-for-every-art-set). Targets scale with the table: a "per 45" count from the first table is a share now. These are the character table's targets; the picture stage's (moment, pose shape, place) are in section 6.

### The mix (approved, pt 1748: "looks fine. save and record into the unit table document"; pts 1741, 1743-1746)

Shares in % of a gender's looks, to one decimal. **Source:** E-0564 `distribution.py`, which writes `distribution-proposal.json`; the writers' counts come from that file, so a change is made there and here together. The base is E-0048's ideal mix of popular families, with the 16 game archetypes made after the first table (pt 1743), lusty women (E-0208) and the designer's adjustments (pt 1744).

| Part | Men | Women |
|---|---|---|
| **Merc archetype families** | stoic warrior 7.0; gentle giant 6.0; bishop cynic 5.3; showman, earnest rookie, bad boy 3.5; innocent sweetheart 3.2; strict perfectionist, wild barbarian, loyal retainer, berserker, scary softie, haunted veteran 2.9; daddy 2.7; heartless sellsword 2.6; nice guy, genki, jaded cynic, smiling schemer 2.3; genius scientist 2.2; cool guy, craftsman, sly rogue, ancient sage, aloof prince, masked mystery, golden himbo, ruthless pragmatist, reluctant hero 1.8; hot-blooded hero, lazy slacker, lecher, gentleman, foodie, hero otaku, zealot, divine entity 1.2; born leader 1.0; rival 0.8; joker, old hand 0.7; tsundere, narcissist, kuudere, sadistic villain 0.6; free spirit, ambitious, hero worshipper, aesthete, blind loyalist, penitent 0.4; brainwashed 0.2 | genki, kuudere, onee-san 5.8; stoic warrior 4.5; idol / diva 4.1; ojou-sama, sweetheart, airhead 3.6; delinquent, chuunibyou 3.2; dandere, trickster, otaku / NEET, brat, haunted veteran, free spirit, ruthless pragmatist 2.7; tsundere, earnest hard worker, schemer 2.3; lusty 2.2; femme fatale, mysterious, strict disciplinarian, tough survivor, lazy / laid-back, dojikko / anxious klutz, tomboy 1.8; holy saint, hot-blooded 1.4; rival 1.2; berserker, scary softie 1.0; gentle giant, gruff grump, yandere, sadist, gyaru 0.9; born leader 0.8; joker 0.7; ambitious, hero worshipper, aesthete 0.6; reluctant hero, blind loyalist 0.5; old hand, penitent 0.4; brainwashed 0.3 |
| **Bodies** | **The locked table: [body-shares.md](body-shares.md); read [body-types.md](body-types.md) first.** hunk 34.7; bara 31.3; musclegut, bear, lean 7.7 each; slender 4.8 (elves and humans); mature 4.3; chubby 2 | curvy 36.9; slender 27.1; voluptuous 22.8; toned 8.9; muscular 1; thick 1.3; plump 1; mature 1.1 |
| **Clothing families** (mercs, and thralls in worn-out clothes) | armoured about 20, two thirds heavy and one third light (pt 1928), each race keeping its lean (every table raised by one factor, so the Western men about 27%, the Southern 10%); the rest in proportion: revealing 20.4; skimpy 15.9; body-hugging 13.6; plain 10.5; skintight 9.1; military 5.0; uniform plain 2.8; uniform body-hugging 2.0; costume 0.9 | armoured about 10, two thirds heavy and one third light, each race keeping its lean (pt 1928); the rest in proportion: revealing 24.4; skintight 20.6; skimpy 15.1; uniform plain 8.8; body-hugging 7.0; uniform body-hugging 6.5; military 5.5; plain 1.9; costume 0.2 |
| **Thrall dispositions** | Enduring 8.8; Resigned 8.2; Earnest worker 6.9; Docile 6.5; Menacing 6.2; Devoted 6.1; Defiant 6.0; Dramatic 4.3; Captured noble 4.0; Cheerful survivor 3.9; Schemer 3.8; Cold 3.5; Unruffled, Serene, Perfectly trained, Content in slavery, Blind loyalty, Violent 2.5; Shy, Obsessive, Charmer, Fearful, Resentful, Masochistic 1.8; Longing, Brainwashed, Willing 1.5 | Cheerful survivor 11.1; Defiant 7.6; Cold 7.4; Enduring 6.7; Unruffled 6.6; Charmer 5.8; Dramatic 5.6; Schemer 4.9; Shy 4.7; Devoted 4.1; Earnest worker 3.6; Captured noble 3.1; Menacing 2.5; Docile, Obsessive, Resigned, Serene, Fearful, Resentful, Masochistic, Perfectly trained, Content in slavery, Blind loyalty, Violent 1.8; Longing, Brainwashed, Willing 1.5 |
| **Thrall clothes** | rags 50, worn-out clothes 50; the rags half by cut: covered 33.6; fitted 26.9; open 22.2; bare 17.3 | rags 50, worn-out clothes 50; the rags half by cut: fitted 35.1; open 25.2; covered 24.2; bare 15.6 |

- **A weighted pool:** the writer chooses from it (pt 1749), code counts; popular families come often, the rest about once a table. The writer picks the twist and may blend families.
- **Caps and spread:** no family over 13% of a table (6 of 45, E-0208 rule 7); one job's family in at most 3 of the 9 races of a gender (E-0354; mercs only). The plain sentences may sound alike (pt 1761); the people differ by job, body, face, outfit and colours.
- **Bodies** here are the two genders' totals; each race has its own mix ([body-shares.md](body-shares.md), "The lean of each race"), and a body with no share still appears rarely (pt 1342), chubby men among them (pt 1343).
- **Mature dragonkin men:** 3 merc looks and 1 thrall look in all; no mature catkin or wolfkin men (pt 1743).
- **Thrall dispositions:** the 20 temperaments and seven captivity ones (Perfectly trained, Content in slavery, Blind loyalty, Violent, Longing, Brainwashed, Willing; pt 1745). Broken will, Gagged defiant and Gagged obedient are out of the game (pt 4044): nobody is written or drawn as one.

### The targets

**All of these shares are a guide** (pt 1757: "the distribution is a guide, should be close ish to that but not necessarily exact"): land near them, and let the right person for a slot win over an exact count. The ± bands below show a reader what drifted; a count outside one is looked at, never forced.

| Part | Target | Group | Race-gender table | Gender / all |
|---|---|---|---|---|
| **Archetype family** (mercs) | the weighted mix above | **every look a different family** (pt 1758); **a thrall's family also differs from every merc look of the same skill** (pt 1769: "its part of variety"), so a work skill's 5 mercs and 5 thralls are ten different families, and a combat thrall differs from the thralls of its class | no family over 13% (6 of 45, E-0208 rule 7) | one job's family in at most 3 of the 9 races (E-0208 rule 7, E-0354); the gender's mix near its shares |
| **Disposition** (thralls) | the mix above; every disposition leads some looks (E-0359) | no disposition twice (*Claude's*), no family twice (pt 1758) | no family over 13% | all 30 mapped in every group (D-1253) |
| **Body** | the race's lean in [body-shares.md](body-shares.md) (every body at least rarely, pt 1342) | at most 2 alike, 3 where the race's share needs it (*Claude's*) | each body within ±2% of its share; mature kin men as above | |
| **Clothing family** | the quotas-v4 mix, weighted to revealing, skimpy, skintight; military about 5% (E-0208) | at most 2 alike, in different subtypes (*Claude's*) | each within ±2%; subtypes spread inside each family (section 4) | |
| **Thrall clothes** | half rags, half worn-out clothes (pt 1746); rags cut bare, open, fitted or covered from the race's clothing mix (E-0359), worn-out clothes by the merc clothing mix, with armour on about 10% of all men thralls and 5% of women, battered (pt 1928) | two or three of each; cuts and families spread (*Claude's*) | half and half; each cut and family within ±5% | |
| **Dress culture** (human races) | own culture 50 to 60%, the rest spread over the other eight (E-0354) | | own 50-60%, each other 2-11% | |
| **Heritage, skin** (human races) | Northern nordic/slavic 50/50; Western european 2/3, roman 1/3; Eastern japanese, chinese, korean thirds; Southern desert, beach, tribal, indian, mediterranean fifths (new ones since pt 4295: quarters, no beach), skin brown 40%, tanned 29%, olive 20%, fair 11%, never black (E-0354) | | each within ±4% | |
| **Body hair** (Northern men) | standard 25%, light 25%, none 50%; about half bearded (E-0354) | | ±4% | |
| **Fur and hair** (kin men) | furry men with hair: wolfkin about 65%, catkin 50%, dragonkin 20%; ears-only men at most 4% (E-0213, E-0354) | | ±5% | |
| **Bald, mohawk, shaved** (women; pts 1776, 1778) | the one hair rule: cropped to the scalp or bald at most 1, mohawks and shaved sides about 2 in 100 | | per table | |
| **Bulge** (men) | large on a third of bara, musclegut, bear and chubby, plus hunks on about 2 looks in 45 (D-0838) | | ±3% | |
| **Bold marks** (pt 1772: "someone with a closed half eye is classic right?") | seen at a glance, at most one a person; per table of 305 (pt 1773, "3-6 each"): a damaged eye (scarred shut, half-closed, clouded, patched) 6; a big face scar (claws, a slash, a burn) 5; a big scar on the bare body 4; tattoos or tribal markings 4; a broken or gold fang or half an ear gone **1**. **Nicked and pierced ears together about 50**, not more. **Women much lighter: one of each kind in a whole table** (pt 1774), no thin scars or nicked ears besides, earrings free (*Claude's*). Mostly veterans, berserkers, bad boys, barbarians, sellswords and scary softies, with a few surprises. Healed and striking, never a fresh wound. A thin scar across the nose or brow is a small detail, not a mark, and rare. **No missing hands or legs** (pt 1773) | no kind twice | near the guide | |
| **Height** | inside the race range; spread so Tall and Short come from the top and bottom fifths (D-1212) | | no 2 cm band over 15% | |
| **Weapon or tool** | the style's or trade's real kit, a different variant per look (two-handed heavy: greatsword, maul, great axe, warhammer, flail, cleaver...) | no two alike | no variant over 30% of a style's looks | no variant over 30% across a gender |
| **Palette** (mercs) | three named colours as a scheme (E-0208 `color-check.mjs`) | no two schemes near (under 35) | none under 35 | none under 30 to the same job in another race of the gender (over 1,800 schemes a gender, all 30 apart does not fit; pt 1779, *Claude's*); every colour family used |
| **Person** | names, keepsakes, job pieces unique (E-0208, E-0359); the plain sentence need not be (pt 1761) | | unique | the audit reader: no "same guy again" in a gender: the same archetype, job and look |
| **Outfit** | no two outfits draw as the same garment and cut recoloured (E-0208 audit) | | the audit reader | the audit reader across a gender |
| **Appeal staples** | lusty women by the mix, always flushed, about one in six a lusty sadist; about half the lechers openly thirsty; a ragged outfit about one per 45 (E-0208, D-0586) | | ±1 per 45 | |
| **Work trade** (fighters) | from the persona; no trade over about 11% of a table's fighters (3 of 28, E-0208) | | | |
| **Restraints** (thralls) | the restraint variety table (section 5) | at least 3 weights, at most 2 alike, one none or very light and one middle or heavy, no signature piece twice | each weight within ±4% of its share; signature pieces within their shares | |

### Who checks

**When (pt 1769):** code counts every table as it is drafted. The AI repeat reads below run once for men and once for women, after all nine tables of that gender are written ("once for men, once for women? instead of per race?"). Until then each new table's writer sees the gender's finished tables, so it avoids who already exists.

- **Code** (`check-table` in the builder): every target above that is a count, at every level, and the rules of sections 3 to 5 that words can show (fields, child words and petite, modern words, heritage words, "hide" near restraints, bulge garments and bulge words in `clothes`, shoulder carries, no mature catkin or wolfkin men, heights, the deal kept).
- **The audit reader** (Opus at low, pt 1707; the E-0208 `audit-brief.md`), one gender at a time, in chunks by family and by job:
  - **Persona:** every pair inside each archetype family across the nine races: would a player who met both say "that's the same guy again"? That covers the same hook, motive, quirk or joke in other words. Every member of a family is a clearly different take: another motive, flaw, way of showing the trait or tie to the company. In the first table it changed 254 looks the code check had passed (five apologisers, five nappers, six pit-fighters, four debt collectors).
  - **Clothing:** every pair of the same job first, then within each family and subtype: the same main garments in the same cut, recoloured (three white double-breasted chef's coats buttoned tight; two smith's aprons over a bare chest). Shared garment types are fine across different looks; the silhouette, the main garment and its cut, and the accents must differ.
  - It fixes the lesser look of a pair in place (a new twist, a new outfit, or both), keeping its dealt fields, and logs what changed and why.
- **The cross-table reader** (Opus at low): the same job across the race and gender tables and men against women: one idea per job in every race, man and woman twins (E-0208 critics, E-0354), the same signature kit or companion.
- **Faces** (picture stage): reused facial identities across looks are told apart, keeping complexion, fur and scale colours (E-0487).
- Thralls never repeat the mercs (D-0862; the family rule of pt 1769 prevents most of it in the draft).
- **The last reader** (Opus at low, `final_read.py`): every row in full, for fields that contradict each other (section 2, runbook step 9).
- **The session reads each table side by side before showing it** (pt 1771, *Claude's*): code cannot see that two rags of one cut are the same garment (two long smocks, two tunics strapped with cloth bands), or that two men share an old job (two hunters of runaways, four river boatmen) or a role (three kind gods). Repeats go to `unit_table.py redo` (another person) or `mend` (another outfit). **The wolfkin men table is the benchmark** for the other 17.

## 10. Making the set

- **Who runs each step:** [section 2](#who-runs-each-step-pt-1720).
- **Codex subscription:** one fresh `codex exec` call per image, the prompt file passed word for word (E-0553 `draw.sh` pattern; pt 1689). Splash first, then the sheet with the splash as reference.
- **Checks** (pts 1692, 1701): code first (size, separator position, panel crop, opacity to the edges, keyed share, edge touches). A vision read only when a function needs it: the sheet's height and particle-effect anchors. The same read finds how far the second picture of a pair (work; wind-up and attack) must be moved so the unit does not jump (FT-171, pt 3686). Egregious mistakes piggyback on that one read (an extra arm, a missing hand, broken anatomy, real clipping, a visible genital; D-1251, D-1266). No read for quality alone, so no splash or face read. Haiku when Claude runs it, Luna when the designer runs Codex (pt 1691).
- **No re-rolls on a placeholder run**; on the final set Claude proposes re-rolls and the designer picks (memory).
- **Refusals** are held, never reworded around the filter (D-1259); "slave", stacked sultry cues, and a gag plus chains together have drawn refusals (pts 245, 314, 1599).
- **Install** only passing art; keep native sources, prompts and receipts; archive originals (D-1269).
- **A finished unit picture is never edited, unless it is to mend one specific mistake** (pt 4632: a picture given back to the painter with "change only this" came out bad, its scales weird). A unit that needs a new picture is drawn from scratch, from its own prompt, like every other unit, without the old picture attached.
- The in-game redraw uses the same instructions ([unit-redraw.md](unit-redraw.md); pt 867); a look the player writes carries no bulge line (pt 1093).

## 11. Restrictions under review

The designer is revisiting every restriction (pt 1692: "we want to revisit ALL restrictions since it seems like a lot is outdated"). Lifted so far: chains in the splash, gags, the heavier event restraints, torn clothes outside the hurt pose (pts 1691, 1692). Still standing, for the designer's look:

| Restriction | From |
|---|---|
| Bulge: none or large only; heavy men and two hunks per table; splash only; table looks only | D-0838, pt 1093 |
| Tongue out in at most one pose | D-0586 |
| No furry women | pt 1509 |
| Southern skin never black | D-0824 |
| No religious cue | D-0823 |
| "Hide", never "leather", near restraints | D-0861 |
| Brands out ("too fetishy"); the event list allows them | D-0913, pt 1679 |
| Ball gags and fetish gear out | pt 1691 |
| Harness on women at most two rows a table; whip scars rarer on women; harness on heavy men only | D-0913, pt 1081 |
| Heavy restraints about 16%; weights by disposition shares | D-0863, D-0913 |
| A front ring on a collar about 15%, never on Charmer, Obsessive or Devoted in revealing clothes (Claude's) | D-0865 |
| Bare chest in thrall rags: men only | pt 1081 |
| Wooden ankle block and rope round the body dropped (read as bondage) | pt 1081 |
| Never a beaten face, on mercs too (30 rows have a split lip or bruise) | pt 1674 |
| Surprised (v5: hurt): women's rips stay off bust and hips | memory |
| A ragged outfit about one row a table | D-0586 |
| Companion at most tiger-sized | D-0586 |
| Body hair on Northern men only | E-0206 |
| One or two ears-only kin men a race; no mature furry men (both against pt 1509 and pt 1342) | E-0354 |
| Masochistic never aroused | D-0861 |

## 12. Adding entries (pt 1719)

**The set is done: ADD ONLY (pt 3802).** The designer: "from now since theyre done its going to be ADD ONLY, no longer replace". No finished merc or thrall is drawn over, swapped or taken out. A better or mended picture comes in as a new look with the next free number in its group, with its own rows, splash and sprites; taking one out is only on the designer's word. A picture with a real fault does not stay in the game: it goes out once the mended one is in (pt 3805).

The designer, verbatim: "in particular add instruction if someone wants to add new entries". Every addition keeps the table varied: it is dealt and checked like the rest, never written in by hand around the deal.

**Always:**
1. A designer's ruling first gets a point (`node tools/rec.mjs point`) with the words verbatim.
2. The change goes to its one home on this page (or in the game's list, for archetypes, dispositions, races, styles and skills; or in [places.md](places.md) for places). This page is the writers' brief, so the writer sees it at once.
3. Code that holds a list or a share (the E-0564 builder's deal and its checker) changes in the same commit, so the code and this page agree.
4. Deal and write only what is new; the group's existing looks go to the writer as siblings and count in the group's variety.
5. Once the sheet is drawn, `bash add.sh` for the effects (section 8, "The effects of a sprite"); without it the game has no trail, shot, spark or swaying hair for them.
6. **`python3 -B tools/look-likes/likes.py update`:** without it no archetype or disposition ever gets the new look.

### "Add this character": the steps for somebody the designer likes (pt 3980)

The designer says the name; everything else is ours to do. The new look joins its group as one more option; nobody is replaced (pt 3802).

| | Step | Where |
|---|---|---|
| 1 | **Find them** in the designer's saved game: race, gender, merc or thrall, and their group: the main skill, or the fighting style of a fighter. A thrall goes by top skill, a combat thrall by fighting style | v5: the unit's folder `v5/public/img/gen/<unit>-<id>/` in folder 1 holds the splash, the sheet and `look.json` (E-0665, "Next") |
| 2 | **Keep their pictures as they are,** splash, faces and sheet: nothing is drawn again. Only a part that does not exist yet is drawn, from their own splash. *A sheet made before v6's 14 poses is drawn anew* | sections 6 to 8 |
| 3 | **The id:** the next free number in the group, never one used before: `elf-man/throwing-5` | E-0564 `tables/<race-gender>/rows/<group>.json`; thralls split by style: E-0707 `tables/` |
| 4 | **The row, written to match the picture,** every field its neighbours have; the archetype (a thrall: the disposition too) is the one they have in the save. Then the group's count in `ADDED`, E-0564 `unit_table.py` | the same file |
| 5 | **The background,** one of the 38 | E-0710 `backgrounds/map.json`, by [backgrounds.md](backgrounds.md) |
| 6 | **The effects and the sounds** | `bash add.sh`, section 8 |
| 7 | **Who gets the picture:** `python3 -B tools/look-likes/likes.py update`. It finds the new look by itself, grades that group anew (one call, under a minute), shares its archetypes out again, prints who gets the new picture, and checks the whole table | [tools/look-likes](../../tools/look-likes/README.md) |
| 8 | **Show the designer** the picture beside its group and who will get it; then the point, the counts on this page, and the commit | |

**Taking a look out** (only on the designer's word, or a real fault): take out its row and its `ADDED` count, then step 7; its share goes back to the others. **Changing a row's text:** step 7 too; it sees the change.
6. Run the section 9 checks on every group touched and on the whole race and gender table, then the readers; a small sample for the designer before drawing (pt 1676).

| To add | What to do |
|---|---|
| **More looks in a group** (a popular job, as D-1265 did for Intimidation) | Raise the group's count in section 2's table. Deal the new looks only, avoiding the group's used archetype families, bodies, clothing families and variants; one writer call writes them seeing the group. Then `likes.py update`, so the archetypes or dispositions spread over the larger group. |
| **A person the designer likes in play** (pt 1951: "as i playtest the game more will be added") | A new row on top of the group's count, the same concept as the unit in the save (old life, weapon, habit, taste in clothes), with an archetype and a scheme the group does not have. Example: `wolfkin-man/two-handed-heavy-5`, the greatsword smith, from Brec Heathflank. A picture the designer likes in play is taken as it is, not drawn again, and the row is written to match it (pt 2145: Brec's own splash and faces; pt 2862: Faelan Dawnpetal, `elf-man/throwing-5`, the first whose sprite sheet came along too). Add it to `ADDED` in `unit_table.py`, so `check` accepts the count. **All the steps: "Add this character" above.** |
| **A picture picked in play** ("add", pts 1369, 1625) | Kept exactly, art and spec. Its concept is written as a row in its group from its spec, with its dealt-style fields (family, body, clothing family, variant, restraints) filled from what it shows, so later deals in that group avoid them. |
| **An archetype or a disposition** | Add it in the game: `archetypes.json` (name, what, gender, clashes, talk, temperament) or the engine's captivity dispositions (gloss, face quartet in `v6/tools/thrall-looks/dispositions.mjs`, restraint shares in `v5/src/unitart/deal.ts`). In v6: archetypes.md and archetypes-data.json. Then `likes.py update --go`: it grades only the new name, in every group, and gives it a look everywhere (about 400 short calls). It joins the weighted mix (section 9) with a share the next time a group is written. No look is redrawn for it. An archetype also needs its background stories ([archetypes.md](archetypes.md), "A new archetype"); a new look needs none. |
| **A fighting style, work skill or thrall class** | A new group in every race and gender (counts in section 2). Write how the style shows (its real kit and its variants, section 4 and section 9's weapon row) and its moment leaning (section 6). Pilot one group, then deal and write the rest like any other. |
| **A race** | Its look in section 3 (race table, fur or skin wording), its body mix and heights, its heritage, skin and dress targets in section 9 and its dress culture; the furry hair share if furry. Pilot one group per gender first. |
| **A body type, clothing family, pose shape, restraint piece or signature piece** | Add it to its list on this page with a share; the other shares in that list scale down to make room. Say what it is in words a picture can show. A piece that draws badly (the yoke, E-0359) is struck from the list, with the reason. |
| **A place** | [places.md](places.md) "Adding a place" (a concept: name, line, signs); the deal picks it up. |
| **A rule** | A point, then the rule in its one home here. If code can count it, add it to section 9's targets and to the checker; if only a reader can see it, add it to the readers' brief in section 9 "Who checks". |
| **A restriction lifted or added** | Section 11's table, with the point. |

## 13. Enemies: what differs

Everything above holds for enemies except as the table "Who follows what" and this section say. v6 only; v5's sheets and scripts are in [enemy-art.md](enemy-art.md).

**Status (2026-12-24):** the guide is agreed and the pilot of 20 approved ("they look fine", pt 2273; [E-0653](../../experiments/E-0653-enemy-pilot-twenty-enemies-through-the-four-tables-drawn/README.md), page https://claude.ai/artifact/WMjX3VJcUUASykoSrh7cBu). **The concept table is written** (pt 2289): 35 factions of 96 in [E-0654](../../experiments/E-0654-the-enemy-concept-table-35-factions-96-enemies-each-one-writ/README.md) `table/`, 98 drawn (20 of them the splash only) and accepted by the designer (pts 2314, 2331; https://claude.ai/artifact/NFVMaoMWfQ9SuTRMByR2hh). Samples are drawn to be kept (pt 2296): `drawn/` there lists them, the pictures are in `/mnt/work/airaider-enemies-v6/`. **Table 2, the splashes, is written for all** (pt 2326, E-0654 `splash/`) and accepted (pt 2331). **Tables 3 and 4 for all are next, on their word (pt 2331);** bulk drawing still waits for it.

**Who each faction is:** [enemy-types.md](enemy-types.md) (locked, pt 2703). The Fae, the 36th faction, in Unknown's place (pts 2697, 2704), are written the same way (E-0654 `fae.py`) and accepted, nine splashes drawn (pt 2735).

**The set.** 36 factions × 16 archetypes × 3 ranks (normal, elite, boss), every combination, with two versions each for elites and bosses and **four for normals** (pt 2900: a player meets the normals most): men, women or creatures as the faction has them, no quota (pts 1693, 2900). That is 128 a faction, 4,608 in all. Versions c and d are the rank and file first: who the faction would really send to fight, with a real weapon, never a townsman with the tool of a trade (*Claude's*, pt 2903). **A pose never needs more hands than the enemy has** (pt 2905: a bow takes both), and a two-handed weapon stays where both arms are seen, never up behind the head or back (pt 2940).

### Who an enemy is

- **It has to make sense (pts 2261, 2276).** Who is in the faction, what they wear, how they fight and how they feel to look at all follow from the faction and the archetype. No quotas and nothing forced. Variety matters less than for mercs, but is good to have: no two the same.
- **People, and monsters shaped like people, are hot** and follow the mercs' bodies (section 9's mix as a loose guide), skimpy wherever it makes sense (pts 2256, 2262). **Monsters** are cool, scary, eerie or cute, built to show how they fight. Every enemy looks dangerous.
- **Skin of no human colour, or eyes without whites, only on somebody who is plainly not human at a glance,** such as a tiny pixie or a troll (pts 2725, 2727): on a beautiful person of human size it falls into the uncanny valley. **Small folk are told by their place:** it names an everyday thing bigger than they are, right beside them; a line about their size alone was drawn as a full-sized woman, twice.
- **Ranks.** A normal enemy is one of many and still worth looking at. **An elite is somebody else entirely,** never the normal one with more armour (D-1257). A boss is a ruler, a champion or a great beast, of any archetype; true dragons are always bosses (pt 290).
- **What stands from before:** a faction named after a people holds only that people (pt 882). No dogs outside the Beasts (pt 288) and nobody rides (pt 289). Smiles are rare, and evil (pts 288, 289). *Claude's (pt 2289):* small folk (goblins, imps, kobolds) are plainly grown and never the seductive ones; nobody lacks a limb; blood magic shows no wound. No bulge (pt 288). Foes come in all sizes (pt 1925). The Ensorcelled thralls are bondage-themed, safe for work (pt 291).
- **What it is shows at a glance** (pt 2293): the look and the prompt both say the kind of being. The dead never have a warm skin or a merely handsome face: a ghost is see-through, glows faintly and trails off into mist; a zombie is a monster and never a sick person (pt 2296): a skull-like or half-bare face, bare bone that changes the outline, green, slate or bog-black flesh, a lurching body, no word of beauty or build. A ghost may still be beautiful. The built ones (automaton, golem, statue, empty armour) show what they are made of: seams, joints, stone. On the sprite sheet a ghost is painted solid in pale spirit colours, a tail of mist in place of legs, and the game makes it see-through (*Claude's*).
- **Made, grown and otherworldly foes have a body of their own material** (pt 2309), never a person dressed up as one: gargoyles and golems of stone, clay, metal or stitched flesh; plants of wood, vine and petal, more than half of them with no human shape at all (pt 2313); eldritch horrors in the vein of Darkest Dungeon (pt 2313): something known (a knight, a crew, a lighthouse keeper) taken and remade, one still sees what it was; dread without wounds, never silly; spirits mostly spirits; beasts animals. Their prompt line has no beauty and no build (`enemy.py` `MADE`, `foe`).
- **Skeletons, Zombies, Golems and Constructs** have one or two living masters in a faction (a necromancer, an artificer), the rest are what the name says (pt 2261).
- **Insects, beasts, skeletons, slavers' captives** (pt 2395). Insects are giant insects; the only people among them are the spider women. Beasts are animals. A skeleton is bare bones and has no gender: "it", no hair, beard, gown or shaped armour; hair on a skull is what looked weird. The slavers' captives show that the slavers are evil: heavy restraint is the first thing one sees on each, cruel and never flirtatious, safe for work; half the faction are captives, half slavers (pt 2398). **A faction named after a kind of creature is that kind of creature; people among them are a handful.**
- **Crocodile men** (pt 2376): some of the dragonkin men are true crocodiles (section 3), **always bara**, men only, about 6 in 100 as in section 3 (7 of 96 among the enemies); no horns, no dragon's head. The look starts "true crocodile head", and the prompt then says crocodile by itself.
- **Colours:** a faction shares only a rough guide, such as one of three colour schemes, and variety is fun (pt 2256).

### Archetypes: twenty, five a class (pt 2262)

| Class | Archetypes |
|---|---|
| Melee | **Guardian**: tank, holds the front; **Heavyweight**: slow, big hits; **Rogue**: fast hits, dies fast; **Balanced Fighter**: the plain fighter; **Berserker**: hits hard, low defence, barely dressed |
| Ranged | **Sniper**: slow, big shots from the back; **Shooter**: steady, fast shots; **Thrower**: throws from the front, sturdier; **Alchemist**: bombs, poison, brews; **Artillerist**: one big weapon that hits everyone |
| Magic | **Hexer**: weakens and slows the squad; **Area Damage Wizard**: hits everyone; **Single Target Wizard**: one big bolt; **Frontline Mage**: elemental blade in front; **Summoner**: fights through what it calls up |
| Spirit | **Support Mage**: buffs, shields, small heals; **Witch / Shaman**: marks, burns, curses; **Paladin**: tank who heals and lifts the line; **Animal Master**: fights through its animal; **Monk**: bare-handed, fast, heals itself |

**Each faction keeps 16:** the concept writer leaves out one of each class, the one that makes least sense there (pt 2265). v5 keeps its own sixteen. What each does in a fight and how often a kind brings it: [enemy-types.md](enemy-types.md).

**Drawing the ones that are left** waits for the final phase, on the designer's word (pt 2402): the steps are in E-0654 [HOWTO.md](../../experiments/E-0654-the-enemy-concept-table-35-factions-96-enemies-each-one-writ/HOWTO.md).

### The factions (members: pts 287 to 292; feel and clothes: E-0652 `mix.py`, pt 2261)

| Faction | Members | Feel | Clothes |
|---|---|---|---|
| Catfolk Bazaar | bazaar knives, poisoners and charm-sellers, fences and spies (few) | Sly, rich and dangerous. | Silks, sashes, open vests and gold jewellery. The guards wear light mail. |
| Dragon Throne | vault wardens, fire priests, forge-masters (few), appraisers (few) | Proud and majestic. | Gilded scale armour and court silks that leave the scales showing. |
| Eastern Empire | palace guard, court sorcerers, alchemists and physicians, shadow agents (few), fist adepts (few) | Cool and disciplined. | Lamellar armour for the ranks, robes and silk dresses for the court. |
| Elven Woods | wardens, druids and sages, emissaries (few) | Beautiful and cold. | Leaf-green leather, bare arms and thighs, light engraved armour. |
| Northern Jarldom | huscarls, shieldmaidens, sea-raiders, rune-callers, beast-wardens (few) | Fierce and rowdy. | Furs, mail and leather, bare chests on the berserkers. |
| Orc Horde | warband raiders, cage-takers, blood-shamans and war-drummers (few) | Brutal, huge and sure of winning. | Loincloths, straps, war paint and rough iron plates. |
| Southern Isles | ship crews, the Prince's guard, tide callers, reef hunters (few), firepot makers (few) | Bold and carefree, quick to draw a blade. | Sarongs, open shirts, sashes and bare feet. Little metal. |
| Western Kingdom | knights of the court, men-at-arms, court mages, courtiers (few), royal huntsmen (few) | Noble, cool and arrogant. | Plate and mail with tabards. Doublets and gowns for the nobles. |
| Wolfkin Tribes | hunters, pack warriors, bone witches, hawk-masters (few), outcast raiders (few) | Wild and close as a pack. | Furs, hide and bone. Little armour, a lot of fur showing. |
| Bandits | outlaws, hedge knights (few), hedge wizards (few), outcasts (few) | Rough, cocky bad boys and girls. | Stolen, mismatched clothes: open coats, patched leather, the odd breastplate. |
| Ensorcelled thralls | spellbound thralls (most, all of them people) and about a dozen sorcerers who hold them (pt 2309) | Seductive and eerie. The spell shows at a glance (pt 2313): unfocused, rolled or spinning eyes, a slack mouth, now and then drool, limbs hanging or pulled by threads of light, glowing runes, veins or smoke. | Harnesses, collars, cuffs and very little else. Leather and corsets on the sorcerers. |
| Greenskins | orcs, goblins, ogres (few) | Savage and mischievous. The small goblins can be cute. | Scrap armour, hide and rags. |
| Inquisitors | inquisitors, knights, priests (few), penitents (few), flagellants (few) | Stern, righteous and frightening. | Blessed plate, long coats and fitted white uniforms. Torn robes on the penitents. |
| Slavers | takers, warrior thralls | Cruel and smug. | Leather coats, straps and boots. Heavy irons, yokes, muzzles and harness over battered gladiator gear on the warrior thralls. |
| Cultists | cultists, summoned things (few), anointed champions (few) | Eerie and fanatical. | Hooded robes, open or slit, masks and painted skin. Armour only on the champions. |
| Soldiers | soldiers, knights, siege engines (few) | Cool, hard and professional. | Uniform armour nearly everywhere, heaviest on the knights. |
| Tribesmen | tribal warriors, shamans (few), war beasts (few) | Wild, proud and scary behind the masks. | Loincloths, feathers, beads, body paint and wooden masks. |
| Vampires | vampire nobles, thralls, werewolves (few), giant bats (few) | Elegant, seductive and cold. | Fine old court clothes, open shirts and low gowns. Thin collared wear on their thralls. |
| Demons | demon brutes, winged demons, noble demons, succubi and incubi, imps and fiends, warlocks (few); more than half are monsters (pt 2326) | Cool and scary: huge muscular brutes with the heads and skulls of beasts, seductive succubi and incubi, cute spiteful imps. | Bare skin, horns and straps. Black armour on the nobles, almost nothing on the succubi and incubi. |
| Devils | pit devils (most), the bound (mortals whose contract burns on their skin), archdevils (about one in five, bosses only), imps (pt 2326) | Charming and sinister. Pit devils are plainly scary. | Tailored suits, gowns and dark ornate plate. |
| Eldritch | the changed (known things taken and remade), deep ones, horrors, cultists and mad prophets (few) | Eerie and wrong. The horrors are the scariest things in the game. | Wet wrappings, shell and old sea finery on the deep ones. Ragged robes on the prophets. |
| Celestials | angels, heavenly beasts, thrones (few), the anointed (few) | Beautiful, distant and merciless. | White drapes, gold plate and bare shoulders. |
| Ghosts | the restless dead, mediums and the possessed (few) | Eerie and sad, some beautiful. | What they died in: uniforms, gowns, old mail. |
| Mermen | humanoid merfolk and sharkfolk, krakens and sea beasts | Beautiful merfolk, scary sharkfolk and sea beasts. | Shells, pearls, nets and coral armour over bare scales. |
| Dragons | drakes and wyverns, kobolds, dragonkin, dragons (bosses only) | Cool and majestic. Kobolds can be cute. | Scale and bronze on the dragonkin, scavenged bits on the kobolds. |
| Gargoyles | gargoyles, living statues | Cool and still, then suddenly scary. | Carved stone drapery and carved stone armour. |
| Plants | walking plants, dryads and alraune, druids (few) | Beautiful dryads and scary, hungry plants. | Petals, leaves, vines and bark. Simple woven robes on the druids. |
| Fae (pts 2697, 2704) | fae lords, ladies and knights, pixies, satyrs (some), redcaps (some), trolls (few), the lured away (few) | Beautiful, playful and cruel. The small ones are spiteful and funny. | Bright court clothes as for a masked ball, cut short and open, with masks, ribbons and jewels. Light, shining armour on the knights. *Claude's:* they cannot bear iron, so silver, bronze, glass, horn, thorn and bone. |
| Spirits | nature spirits, ancestor spirits, shamans and druids (few) | Beautiful and strange, the small ones cute. | Old ceremonial dress of their people, thin and drifting. |
| Slimes | slimes and oozes (most), slime-ridden hosts, slime-bodied people (few: about one in eight, pt 2326) | Often cute, sometimes eerie. Slime people are playful. | Their own slime shaped like clothes, or things they have swallowed. |
| Insects | giant insects and spiders; spider women (about one in six) | Sleek and scary. The spider women are seductive. | Shell and spun silk. |
| Beasts | wild beasts, beastmasters (3 of 96), beast-men (2 of 96) | Cool and powerful, a few cute until they bite. | None on the animals. Hides and furs on the beastmasters. |
| Constructs | clockwork machines (most), animated armours and golems, artificers (few) | Cool and cold, a little eerie. Obvious machines at a glance, some of them muscular clockwork men (pt 2326). | None: the plates are the body. Work leathers and brass on the artificers. |
| Golems | clay golems, flesh golems, iron golems, rune-binders (few), homunculi (few) | Huge, cool and unstoppable. | None: clay, iron or stitched skin. Rune-marked aprons on the rune-binders. |
| Skeletons | skeletons (no gender), necromancers (few), bone constructs (few) | Scary and cool, like old champions. | The rusted armour or rags they were buried in. Grave robes on the necromancers. |
| Zombies | the shambling dead, plague bloats, ghouls, corpse-callers (few) | Scary and grim, never comic. | The torn clothes of who they were: farmer, guard, bride. Robes on the corpse-callers. |

What each member looks like, and the faction's colours: `enemy-concepts-data.json` (`members`, `palette`). Ideas seen in other games, 726 of them by faction: E-0652 `ideas/spark-*.json`, to wake up the writer's own, never to be taken.

### The four tables, one row an enemy (pts 2265, 2268)

1. **Concept** (Opus medium): who in one plain sentence; faction member; man, woman or monster; body; look; one expression; clothes; weapon; three colours. No personality and no "one thing you recognise them by": both were forced. **One writer plans a whole faction side by side** (pt 2276): it picks the four archetypes to leave out, drafts one line an enemy, reads the lines against each other for sense and repeats, then fills them in. A second reader checks each faction, and one reading across the factions, archetype by archetype, finds the same enemy under two flags (one in ten, E-0654). The table also says each one's people (Western human, elf, goblin; *Claude's*, pt 2289).
2. **Splash** (Opus low): pose and place, by section 6. **The pose shows a combat enemy at once** (pts 2255, 2256): attacking, looming, or standing there daring you; never at work or at rest. Healers and helpers are foes too and look it. The weapon is out, the threat comes at the viewer, the archetype can be read, and the place is where you would run into them. The enemy is alone in the picture. Nobody rides: the animal is beside its master. **One writer plans a whole faction** (a line an enemy first, then the rows), a reader names repeats and what cannot be, one reading goes role by role over all factions, and code finds the older rules broken (riders, smiles, wounds): E-0654 `splash-brief.md`, `splashes.py` (pt 2326).
3. **Sprite ideas** (Opus low): six, 3 to 8 words each: idle, hurt, debuffed, battle cry, blow, defeated. The brief is E-0654 `sprite-brief.md`. **The blow is one movement that runs straight through** (one verb, one weapon), because the wind-up and the attack are two pictures of it and must connect (pt 2340). An idea needs no scenery and never shows the one it hits.
4. **Sprite sentences** (Opus low): seven, 8 to 16 words each, the blow split into wind-up and attack; plus who, what is torn or broken when hurt, and the weapon hand.

The writers' briefs word for word, the prompts and the layout: E-0654 `concept.md`, `fields.md`, `reader.md`; E-0653 `splash.md`, `sprite.md`, `art.md`, `enemy.py`.

### The pictures

- **Every enemy gets a splash first, then its sheet from it** (pt 2273), though only bosses show theirs in play (D-1231). The splash is one square, opaque to every edge, no faces, Clean Cel B.
- **The sheet:** 1280 × 1008, two rows of 501 with thin cyan lines, seven numbered cells (pt 2257): idle 315, hurt 315, debuffed 316, battle cry 316 | wind-up 330, attack 560, defeated 378.
  - **Hurt** is the mercs' "surprised": torn clothes, the daring one. A monster cracks, sheds or breaks instead.
  - **Debuffed** serves every debuff: it shows the state, not the cause. **Battle cry** need not be a roar.
  - **A caster's wind-up and attack are its spell;** a summoner's its call.
  - **Defeated varies with what it is made of:** fallen, slumped, a heap, or only remains (an empty coat over ash), as in Darkest Dungeon.
- **A monster keeps its own anatomy:** the proportions line is swapped as [art.md](art.md#prompt-lines) says.
- **Not tried yet:** enemy sheets moving in Godot, above all monsters, four-legged foes and spells.
- **Older approved pictures:** E-0578 (pt 1796) and E-0587 (pt 1802), six enemies, v5's ten-picture sheets.
