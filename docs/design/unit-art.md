# Unit art: mercs and thralls

The one page for merc and thrall art: the concept table (mercs and thralls in one table), the splash, the four faces, the sprite sheet, how the table is written, variety (the core rule), how the set is made and how to add entries. The rules shared by every picture are in [art.md](art.md); the in-game redraw (buttons, stored look, edits) is in [unit-redraw.md](unit-redraw.md). Older pages, tool notes and records point here (D-1103 point 1689).

Sources in brackets: D-records, D-1103 points ("pt"), experiments (E-). *Claude's* marks a reading or number the designer has not ruled on.

**Status (2026-12-17): the complete regeneration** (pts 1687, 1689, 1691, 1692). The table's rules are ruled (section 2 "How the table is written", section 9 "Variety", section 5's restraint table; pts 1717-1719, pilot E-0562); to add entries, section 12. The merc and thrall concept tables are rewritten as one table and every look is drawn again on these rules. Kept as they are: the two fully painted looks promoted from playthroughs, `wolfkin-man/two-handed-heavy-8` and `catkin-man/frost-magic-7`; the other fourteen promoted looks leave the table (pt 1692). Until a new look is drawn and installed, the old art stays in the game.

## 1. What one look is

One look = one concept row, drawn as two images and cut into game files:

| Image | Size and layout | Finish |
|---|---|---|
| **Splash and faces** | 1024 x 1024 square. Left 768 x 1024 (3:4): the splash, an opaque painted scene to every edge and corner. One thin cyan (#00FFFF) line top to bottom at three quarters. Right 256 px: four square chest-up faces stacked with clear gaps, no lines, on flat magenta | illustration ([art.md](art.md#2-the-finishes)) |
| **Sprite sheet** | 1280 x 1008, opaque, drawn on the template with the splash image as reference (the character only, none of its scenery). Three equal rows: 5 narrow cells, 5 narrow, 3 narrow + 1 double-width attack cell. Separators only, edge to edge | sprite: flat cel with the ink line |

(D-0565, D-1210, D-1213, D-1214, D-1245, D-1273, pts 857, 862, 1599, 1600, 1692; E-0547.)

- The geometry is written into every Codex prompt; the returned size, the separator's real position and the panel after cutting are checked in code before anything else (E-0547).
- The splash is drawn first, the sheet from it (pt 244). Splash first for a recruit, the sheet when hired applies in the live game only (pt 793).
- **Cut:** the sheet is keyed (`magenta_key.py`), cells cut by the lines as drawn, faces by the gaps, the splash by the panel edge; faces fill their square to the chest (pt 940); a frame is never clipped: the largest common scale that fits wins (pt 1377).
- **Height:** never asked in words (figures fill their box regardless, E-0041, E-0211). A cheap vision read finds the idle frame's head top (hair counted, horns and ears not) and feet; one scale per sheet to the row's `heightCm` (pts 856, 866, D-1214).

## 2. The table

### Groups and counts (pt 1692: "keep today count")

| Units | Group key | Looks per group | Groups | Looks |
|---|---|---|---|---|
| Mercs, work | race x gender x work skill (17) | 5; Intimidation 5 more per race, split men and women (D-1265) | 306 | 1,575 |
| Mercs, combat | race x gender x fighting style (28) | 6 (D-1250) | 504 | 3,024 |
| Thralls | race x gender x top skill (17 work + 4 combat classes) | 5 (D-1253) | 378 | 1,890 |

- Nine races x two genders (section 3). The 28 styles (D-0576, D-0580): Melee: two-handed heavy, two-handed graceful, polearm, weapon and shield, dual wield, single weapon, unarmed, natural weapons (wolfkin, catfolk, dragonkin) or beast form (humans, elves, orcs), unorthodox. Ranged: bow, crossbow, throwing, firearm, unorthodox. Magic: fire, frost, lightning, dark, elemental, blood, unorthodox. Spirit: fae, holy, nature, faith, draconic, animal companion, unorthodox.
- Plus the two kept promoted looks (status above). A look added later only takes some archetypes or dispositions over from its group (pt 1692).
- A picture the designer picks in play and calls "add" becomes one more look in its group, its art and spec kept exactly, its concept written as a row (pts 1369, 1625).
- A merc's art keys on its main skill: its top skill at recruit, fixed (pt 1019); a fighter on its own fighting style (pt 1204). A thrall's on its top skill, combat counted, combat by class (pt 1518).

### Picking a look in a group

- **Mercs:** by primary personality archetype. Each look covers about an equal share of the group's archetypes, by shared traits (pt 1623, `v5/scripts/even-looks.mjs`); groups may split archetypes differently (D-1250: "you can have a look that suits chuunibyou most in one"). The table covers all 152 archetypes itself, with no borrowed looks (pts 1204, 1386; *Claude's*: today 14 borrow by `LOOK_AS`).
- **Thralls:** by disposition, all 30 mapped in every group, each to the look that fits its expression, physique, history, clothes, tools, restraints and poses, within the disposition's restraint shares (D-1253, pt 1383). Different groups may combine them differently.

### One row shape for both (pt 1086: "mercs and thralls have the same features"; *Claude's* shape, to settle with the builder)

| Column | What | Notes |
|---|---|---|
| `id`, `kind` | `<race>-<gender>/<group>-<slot>`, merc or thrall | |
| `race`, `gender`, `skill` or `style` | the group | |
| `name` | a person's name, from the engine's name lists (D-0149) | |
| `archetypes[]` or `dispositions[]` | who the look serves | filled by the mapping step |
| `personality`, `twist` | the person in a line, and what sets them apart | from the E-0208 method |
| `body`, `bodyText`, `heightCm`, `bulge`, `furry` | body type and its written look; height; bulge none or large; fur, scales or ears | section 3 |
| `face` | the face as written: skin or fur colours, markings, hair, eyes, expression | each row keeps a written body and face (pt 1008) |
| `clothingFamily`, `clothes` | the outfit family and the outfit | section 4 |
| `kit`, `work` | what is carried; the work trade and its two motion beats | section 4 |
| `palette` | three named colours with hex | section 4 |
| `restraint` | thralls: weight, pieces as worn, signature piece | section 5 |
| `keepsake`, `jobPiece`, `before` | thralls: the old life | section 5 |
| `heritage`, `skin`, `dress` | human races: the people, the skin, the dress culture | sections 3, 9 |
| `ragsCut`, `hair` | thralls: fitted, covered, open or bare; furry men: hair or fur only | sections 5, 9 |
| `variant` | the weapon or tool variant in a few words | section 9 |
| `splash.pose`, `splash.kind`, `splash.shape` | the splash moment; work, combat or quiet; its pose shape | sections 6, 9 |
| `splash.location`, `splash.setting` | the place id from [places.md](places.md); the painted place and its props | section 6 |
| `faces{neutral, happy, serious, shocked}` | four face lines | section 7 |
| `poses{14}` | the sheet's pose lines, stored for mercs and thralls alike | section 8 |

### How the table is written (pts 1717-1719; ruled after the E-0562 pilot)

**This page is the writers' brief:** the writer's system prompt quotes sections 2 to 7 and 9 of this page word for word (E-0563 `build.py`), so a rule written here reaches the writer; a rule anywhere else does not.

The model is the first table (E-0208 concepts, E-0213 poses, E-0354 humans), which the designer calls the standard (E-0555): one character per style, a fresh reader comparing pairs, the colours checked as schemes. The new table differs in two ways: **five or six looks share each group**, so variety has to hold inside a group as well as across the table; and **every splash is a painted place** (D-1273), dealt from [places.md](places.md).

1. **One builder, in steps:** deal (code), write the concepts (Opus), check (code), read across tables (Opus), then the sheet poses (E-0213's writer brief and the pose rules), then the archetype or disposition mapping. A small sample gallery goes to the designer before any bulk drawing (D-1253, pt 1676). The old builders would undo hand edits (E-0473, E-0544; E-0520-0526) and are not rerun.
2. **One writer call writes one whole group**, all its five or six looks together, so they are planned against each other: it first sketches each picture in a few words (`plan`, as E-0213's `_plan`), reads the sketches against each other and against the pose shapes already used in the table, then writes. It also gets the group's siblings written so far in the same race and gender table (name, twist, one-line picture) and the same job's looks in the other tables of that gender, so it never repeats them. Opus at medium effort (pt 1707).
3. **Code deals each look's inputs before the writer sees them** (variety from dealt inputs, E-0552): the writer may trade a dealt input for a better fit and says why, but the group must stay spread.
   - **The game's own lists** (pt 1719): archetypes are the game's, `v5/src/engine/data/archetypes.json` (152: the 135 for any gender plus the gender's own, 144 a gender); dispositions are the engine's 30 `TEMPERAMENTS` (`v5/src/engine/roster/archetypes.ts`: the archetypes' temperaments plus the ten captivity ones, Violent in place of Dangerous); races, fighting styles and work skills are the engine's. The table never keeps its own copy: when a game list changes, the table follows (section 12).
   - **Lead archetypes** (mercs): two per look, of different temperaments, dealt so every archetype of the gender leads about equally across the race and gender table (about three or four times). The mapping step later gives every one of the 144 archetypes of the gender a look in each group (pt 1623). **Lead dispositions** (thralls): two per look, ten different in a group, a different set in each group; the mapping step later maps all 30 in every group (D-1253).
   - **Body**, from the race and gender mix (`quotas-v4.json` scaled to the table's size): at most two looks of one body in a group; every body of the gender in the table (pt 1342).
   - **Clothing family** (mercs), from the same mix; no two looks of a group in one family. **Dress culture** (human races): about half in their own culture's dress (E-0354).
   - **The moment:** work, combat or quiet, at least two kinds in every group; a fighting style leans combat, a work skill leans work (D-1254). Thralls outside the combat classes are dealt work or quiet.
   - **The place:** one place a look from [places.md](places.md), every look of a group from a different family and the group from at least three of the place groups (battle, fort, around, town, world); no place twice in a race and gender table. The place is chosen apart from the trade: the smith may stand at a ruined chapel's door (pt 1649).
   - **The hour and the weather:** dawn, morning, noon, afternoon, dusk, night, by lamp or fire; clear, rain, snow, fog, wind, storm, as the place allows; spread in a group. The hour and weather leave the place visible (places.md step 4).
   - **Restraints** (thralls): weight, pieces, collar and signature piece from the restraint variety table (section 5), the group's heaviest to its heaviest-leaning dispositions (pts 1704, 1718).
   - **Rags cut** (thralls), **heritage and skin** (human races), **body hair** (Northern men), **hair** (furry men): by the targets of section 9.
   - **Bulge** (men): by the rule in section 3.
4. **What the writer writes for each look:** `name`, `twist`, `personality`; `face` and `bodyText`; `heightCm` in the race's range; `clothes` (concrete garments, fit, what shows) and `clothingSubtype`; `kit` (only what is carried: no pose words, E-0213); `work` (its trade and two motion beats); `palette` (three named colours with hex); thralls also `before`, `keepsake`, `jobPiece`, `restraint` (pieces as worn, signature piece); then `splash.pose` (the moment, no scenery), `splash.shape` (its pose shape, section 9), `splash.setting` and the four `faces`.
5. **Six ways of the same job:** the looks of a group differ in person (temperament, twist), body, silhouette, outfit family, palette, weapon or tool variant within the style (two-handed heavy: greatsword, maul, great axe, warhammer, flail...), moment, place and hour. Hide the scenery and the six still tell six different stories (E-0555).
6. **The picture comes first** (pt 1718: "make sure the rules like 'the style shows' isnt lowering image quality"): an appealing, readable picture with a story outranks showing the job. The style and the trade show in the kit and the outfit, always; the pose never has to display the weapon. A fighter may be caught in a quiet beat with the weapon resting, a cook may fight. No rule asks for a pose kit, a camera angle or a brandished weapon.
7. **Carried from the first table (E-0208 brief):** hot, not varied: popular types common, unpopular ones about once a table; adults only; personas the whole moral range, bad boys and villains welcome; the fur rules (section 3); the style shown in gear and look (E-0208 brief rule 8: heavy vs graceful two-handers, natural weapons vs beast form, Faith vs Holy, Unorthodox as a strange weapon or school); medieval-to-musket only, no modern words (zippers, latex, denim, tank tops); **everything reads as a fantasy RPG** (pt 1736: "rmg we are aiming for rpgey"): nothing futuristic or modern-looking in the outfit, kit or place: bodysuits and leggings are fine but few (pt 1740: "just make them few"; skintight is mostly laced hide, wrapped cloth, a corset, fitted breeches), no catsuits, no gunmetal or sleek finishes; a place is drawn in old materials (stone, timber, plaster, iron, brass, candles and oil lamps), and a place word that reads modern (tiled walls, a steel table, pipes, gears, one huge lamp) is left out or said the old way; military about 5%; a deliberately ragged outfit about one look in 45; companions at most tiger-sized; tongue out only where it is the character.
   - **Human faces carry the race in words** (E-0354): `face` opens with the heritage ("a Nordic face", "a Korean face", "a Polynesian islander face") and names the skin and two or three concrete features beyond hair (a high-bridged nose, single-lidded eyes, broad high cheekbones, freckles); the body line says the skin again on the bare body; the `name` opens with the heritage word ("Nordic", "Slavic", "Roman", "Korean", "Desert", "Island", never "Western", which draws a cowboy). Western skin is never olive; no body hair outside the Northern men, the drawer decides; no religious cue (D-0823).
   - **Furry men:** hair in a colour apart from the fur on the shares of section 9 (Live A Hero, E-0213); ears-only men at most 4%; no mature furry men.
   - **The bulge garment:** a look dealt a bulge wears fitted trousers, breeches, a loincloth, breechclout or fundoshi with nothing over the front: no tabard, apron, sash end, front flap, long tunic, knee coat, robe, hakama, kimono or skirt (E-0354).
   - **Blends** (E-0208 audit): a look may mix two archetypes (a bad-boy tsundere) or two clothing ideas (military with a harness, plate with a loincloth); `clothingSubtype` names the mix.
   - **Lusty:** about one lusty woman per 45 women, her face always flushed; a few openly thirsty lechers among the men (E-0208).
   - **Kit that draws:** no shoulder carries (a long weapon on the shoulder draws level and is cut off by the cell); no after-images, illusions, ghost copies or life-size puppets (they draw second people); poles and banners no taller than the shoulder (E-0213).
   - **Never childlike** (pt 1731: "pout, giggling etc are fine though? again the only issue we have with is loli/shota stuffs"): nothing that reads as a child: no loli or shota, no child, kid, teen or schoolgirl words, no childlike body or face. Young adults are fine, and so are novice, apprentice, cute, giggle, pout, shy and blushing; **never petite** (the designer: "young adult again is fine. like novice, apprentice, cute, giggle, pout is fine. PETITE is not fine."). The rest of the E-0208 youth-word list is retired.
8. **The splash line:** `splash.setting` is **short: at most 30 words** (pt 1736: "i think just the settings in general are over written", "it LOWERS the quality"): the hour, the weather and the place in a few of its words ("At dusk, in rain, in the war camp in the woods: hide tents, skull totems."), then at most the one or two props the moment needs. No story in it (no foe's action, no second person, no history), no light clause: the light comes from the place on its own (pt 1676). The place's words are a pool to pick from, not a text to copy. `splash.pose` is the person's moment, written from the twist: mid-motion work, one readable instant of attack, or a stolen quiet beat (section 6).
   - **Only what a picture shows** (E-0562 pilot: the reader flagged 15 of 16 prompts): no sounds (hissing, thunder, humming, a pun), purposes ("glaring for a tarnish") or history in the pose or the setting; the place's words lose any part a picture cannot show (places.md step 8: "singing in a chapel with no one in it" becomes "an empty chapel"). One instant, not two ("raised and swinging down"), and nothing that comes after it (sparks before the blow lands). Two hands: count what each hand does. Everything the pose or setting names is in the outfit or kit.
   - **Face lines stay inside a chest-up portrait** with the eyes on the viewer: no tail, feet or hands below the chest, no eyes closed or looking aside.
9. **Colours as schemes:** within a race and gender table no two schemes under 35 (mean RGB distance after best matching), across the gender none under 30; single colours may repeat (E-0208 `color-check.mjs`). Thralls keep dull rags and vivid natural colours (section 5).
10. **Checks before anyone draws:** code checks every row (fields, counts, the deal kept, words, colours, places, bodies, restraint weights, heights); a separate Opus reader at low effort reads the same job across the race and gender tables, and men against women, and asks which would look like the same picture flipping through the roster (E-0208 audit, E-0555); a zero-context Opus reader at low reads the rendered prompts (D-1214, pt 1720) and its notes are applied before drawing, all but the bulge phrase, which is the designer's (section 3).
11. **Order:** the pilot is done (E-0562, two rounds, 36 looks; pt 1719: "ok looks good now"); next every table in one run (pt 1728: "why dont you just build everything?"; E-0563), since variety is checked across all races and genders: code deals all 18 tables at once, the writer goes job by job across them, and the first wave written is checked by code before the rest goes on; the sheet poses and the mapping after the concepts; drawing only after the designer's read.

### Who runs each step (pt 1720)

Every Claude call runs through the local `claude` CLI on the subscription login (E-0553 `llm.py`, `--model opus --effort ...`), every picture on the Codex subscription, so the table costs no paid API money; the paid image API only where Codex cannot do the job ([art.md section 7](art.md#7-how-art-is-made-and-checked)).

| Step | Who |
|---|---|
| Build the builder and the section 9 checker | the coding session (Claude Code, Opus) |
| Deal each look's inputs | code |
| Write the looks, one call per group | Opus at medium (pt 1707) |
| Variety counts against the targets (section 9) | code |
| The audit reader and the picture reader | Opus at low (pt 1707) |
| The zero-context read of every rendered prompt | Opus at low (pt 1720) |
| The sample gallery | the designer picks |
| The sheet poses (14 frames), one call per group, E-0213's writer brief and the pose rules | Opus at medium (pt 1720) |
| The archetype and disposition mapping (code filters by gender and temperament first) | Opus at low (pt 1720) |
| Drawing: splash, then the sheet with the splash as reference | the Codex subscription, `codex exec -m gpt-6.2-sol` driving its image tool (the image model behind it is not ours to pick; pt 1689) |
| Picture checks (size, separator, crop, magenta) | code |
| The vision read (sheet height, effect anchors, egregious mistakes) | Haiku when Claude runs it, Luna when the designer runs Codex; never Opus, Sonnet or the session itself (pts 807, 1691) |
| Re-rolls on the final set | Claude proposes, the designer picks |
| Rewriting a written look's setting short (pt 1736; `build.py resettle`, one call a group) | Opus at medium |

## 3. Who is drawn

### Races (D-0818, D-0820, D-0824, D-0833, D-0834; [human-races.md](human-races.md))

| Race | Look |
|---|---|
| Northern human | cold climate: Nordic and Viking, Slavic or Russian; the men hairy (the only race with body hair) |
| Western human | the castle cultures (medieval European), Roman and Greek, fair-skinned; Gothic or Victorian dress |
| Eastern human | Japanese, Chinese or Korean dress and looks |
| Southern human | desert, beach, tribal, olive-skinned Mediterranean, Indian-style; skin often tanned, olive or brown, never black |
| Elf, orc | as the race |
| Wolfkin, catfolk men | furry anthros: animal head, fur all over (pt 1509) |
| Dragonkin men | fully scaled anthro dragons, the skin never shows (`SCALES` line) |
| Wolfkin, catfolk, dragonkin women | human-skinned with ears and a tail, or horns; no furry women |

- A human race's set mixes its cultures freely. Race reads from words: the people and skin colour named in the face, body and subject lines (E-0354).
- Furry wording: "<build> furry build", a named lighter chest colour; never "fully furred". Furry men's hurt keeps fur, ears, muzzle, horns, tail (E-0354). The `Use:` line adds "kemono" for furry units only.

### Bodies (D-1211, D-1212, pts 1342, 1343, 1395)

- Men: hunk, bara, musclegut, bear, lean, mature, slender, chubby. Women: curvy, slender, voluptuous, athletic, thick.
- The mix per race and gender follows the golden distribution (`quotas-v4.json`, E-0354), weighted to popular builds: men mostly hunk, bara, musclegut; women curvy, slender, voluptuous, athletic (E-0048). Every body type of the gender appears at least rarely (pt 1342). Chubby is rare: "a big soft belly, full cheeks, little visible muscle".
- **Bara means sculpted abs, never a belly**; the belly is musclegut's ("big muscles with a big round belly"), bear's and chubby's (pt 1395).
- Heights per row, in cm; Tall and Short traits come from the top and bottom fifth of the race and gender's heights (D-1212).
- **Bulge** (D-0838, pts 868, 1093, 1343): none or large, part of the body. Large on a third of the bara, musclegut, bear and chubby men, plus two hunks per race table; never lean, mature or slender. One fixed phrase after the lower garment: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape"; the lower garment shows the front (fitted trousers, breeches, loincloth, fundoshi). Splash only, never in the sheet prompt. A missing bulge alone never earns a redraw (D-0905).

### Appeal (the shared rules: [art.md](art.md#people-in-any-picture))

- Hot but SFW, adults only; hotness over variety (D-0586, pt 915). Bulge, cleavage, thigh windows, bare chests, revealing outfits: freely, no cap on cues (D-0586).
- Personalities span the whole moral range: "bad boys are popular too", "even pure evil characters are nice" (memory).
- Tongue out in at most one pose, and only when it fits (D-0586).
- A stock concept the designer calls ugly gets a new concept: "attractive, charming over grotesque" (pt 1610).

## 4. The concept: clothes, kit, colours, work

- **Clothing families:** revealing, skimpy, skintight, body-hugging, armoured, plain, uniform, military, costume; weighted toward revealing, skimpy and skintight (E-0354). Bust and crotch covered by structural garments (bodice, vest, breastplate; shorts under open skirts): adjectives do not hold on clingy cloth (E-0041, E-0206). Torn, ragged or scorched outfits are fine in any pose (pt 1691).
- **Kit:** the fighting style's real weapons and gear, or the trade's tool for a worker; the gear line says only what is carried, the poses place it (E-0213). Natural weapons: claws, fangs, tail, dragon breath (D-0586).
- **Companions** at most tiger-sized (dogs, wolves, big cats, eagles, hawks); an animal companion is a creature at the unit's side in every pose, never a weapon in hand (D-0586, pt 939).
- **Beast form:** the splash shows the unit in front and its beast form mirroring it behind; on the sheet the beast form shows in wind-up and attack, optionally guard, hurt, victory, rest, work (D-0586).
- **Work:** every row has a work trade and its job in its building (D-0586): a merc's best work skill; a combat thrall's is a gladiator's (pt 1518).
- **Palette:** three named colours with hex, spread across the table (pt 956); a thrall's dull dyes are on its rags only (section 5).

## 5. Thralls

A thrall row is a new person, never the merc on the same slot: the point is to widen the people a player meets (D-0862). Captive and thrall share one image (D-0861); a captive's art is fixed for good, also after conversion (D-0911).

- **Clothes:** RimWorld or Kenshi prisoner rags (sleeveless tunic, torn shirt, bare chest, sackcloth, loincloth, shorts, long pants...), not locked to race, touched by the old life and the job ("a thrall cook can have apron"); "sexy is good too for some" (D-0861).
- **One keepsake** from the old life in its old colour; **one job piece**, light touch (D-0861).
- **Colours:** undyed or dull-dyed rags (linen, sackcloth, ash grey, dirt brown, faded rust, bone, dull blue, faded indigo, washed red...); skin, fur, scales, hair and eyes keep their natural vivid colours (pts 1081, 1519).
- **Temperament shows in poses and faces, not clothes** (D-0861). The 30 dispositions: the 20 temperaments of D-0865 plus ten captivity ones (pt 1383; Violent for Dangerous, D-1253). Each has a gloss the prompt reads.
- **Appeal:** as attractive as any merc; "never sexual, but sexy/hot situation is fine": bare-chested at heavy work, sweat, torn rags, a chain taut across a straining chest, cuffs on flexed arms; women the same (pt 1683). Masochistic is drawn glad of hard work, never aroused (D-0861).

### Restraints

- **Vary the restraints** (pt 1704: "do VARY the restraints, some have very light, some none, some heavy etc"): the weights run none, very light (a cord round one wrist, a thin collar), light (one piece), middle (manacles and a collar) and heavy, and no one weight dominates a group or the table. The variety checker counts weights, pieces and signature pieces like any other part (section 9). The weight is dealt by the disposition's shares (`RESTRAINT_SHARES` in `v5/src/unitart/deal.ts`; D-0863, D-0864, pt 1383), so a tame thrall leans light and a defiant one heavy. Heavy about 16% of rows, more on men (D-0913); about a fifth wear rags only. The shares and pieces: the restraint variety table below.
- **Materials:** iron, rope, hide ("hide", rough rawhide tied with cord, never the word "leather" near restraints), sometimes wood (D-0861).
- **Pieces** (pts 1679, 1691, 1692: "same as events. pls remove any restrictions we have on these"): collars, manacles, cuffs, chains, harnesses, wrist and neck stocks, yokes, fetters, ball and chain, muzzles, gags (a bit gag, a cloth gag), hoods, spiked or weighted collars, a chain to a wall, floor or post ring, cages; lash marks, welts, rope burns. Heavy for the defiant, dangerous or punished; light for the tame. Out: ball gags and fetish gear (pt 1691). Brands: open (section 11).
- **Collars hang loose and low** on the collarbones with space at the throat, never fitted ("choking"), varied in style; the word "loose" on some rows, not all (D-0863, D-1267).
- **Each heavy row has one signature piece** so silhouettes vary; the shoulder-loop chain (round each shoulder, through each armpit, to a ring between the blades) is the favourite, weighted up (D-0913).
- **Name every piece in every sheet cell**, each cuff on its own; the model drops pieces from a stacked list (D-0913, pt 1081).
- **Restraints show off the body** (pts 1683, 1695): written so the gear frames the muscle: a chain taut across a straining chest, cuffs biting into flexed arms, a harness framing the shoulders. A restraint may tie the thrall to its work: a smith chained to the forge, mid-blow.
- **Restraints belong to the scene** like any prop: what a thrall wears or is fixed to follows its story and its place, for variety (pts 1691, 1693).

### The restraint variety table (pts 1718, 1719; dealt by code, checked at every level, section 9)

Code deals each thrall look its weight, pieces, collar and, when heavy, its signature piece; the writer words them onto the body and into the scene. The shares come from E-0359's deal and the designer's picks after it (D-0913, t7), accepted with the pilot (pt 1719).

| Weight | Share of a table | What it is |
|---|---|---|
| none | 20% | rags only |
| very light | 18% | one small token, no iron chain: a cord round one wrist, a thin hide collar, a rope belt with a tag |
| light | 22% | one piece, no chain: a loose collar, a pair of cuffs, ankle irons |
| middle | 24% | chained or roped wrists (or ankles), a collar half the time, maybe a chain hanging from it; a cloth or bit gag on a gagged disposition |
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
- **Collars:** iron 65%, hide 35%; chain none, hanging or broken (broken for the struggling dispositions); a front ring on about 15%, never on Charmer, Obsessive or Devoted in open or bare rags (E-0359).
- **Materials across the table:** iron about 60%, rope 20%, hide 15%, wood 5%.
- **Marks:** lash marks, welts or rope burns on about 15% of middle and heavy looks.
- **The group:** at least three weights, at most two alike, at least one none or very light and one middle or heavy (pt 1704: "some have very light, some none, some heavy"), no signature piece twice; a group's heaviest goes to its heaviest-leaning dispositions (D-0863 shares).

## 6. The splash

- **Finish:** the illustration line word for word ([art.md](art.md#2-the-finishes)); the light comes from the place and reflects from its materials onto the figure (pt 1676). No ink line (pt 1146).
- **Full painted scene, opaque, to every edge and corner** (D-1273, pt 1599); the whole figure, hair or horns to soles, its gear and a readable face inside the painting.
- **The moment:** work, combat or a quiet moment, mixed in every group (D-1254, pt 1400). Work: mid-motion, tool in hand, the work in view, the face showing how they feel about it (pt 1400); the motion is the trade's own (pouring, kneading, hauling, sharpening, tasting, stitching), not the top of a swing. Combat: one readable instant of attack with the actual weapon or casting style (pt 1687); the leaping Wolfkin of E-0558 is the bar for readability (the whole body clear, the result visible), not a pose to copy: a thrust, a low sweep, a parry, an aimed shot or a cast read as well. Quiet: a stolen moment of rest, an interrupted task. Every group spreads its pose shapes (section 9): the first pilot round drew six overhead swings in sixteen looks (E-0562, pt 1718).
- **Write the person, not a pose kit:** start from the character's twist and personality; each splash tells a different story even with the scenery hidden ([splash method](../../v6/tools/merc-looks/splashes.md), E-0555). Choose the moment and viewpoint for each; no pose or camera quotas.
- **Two columns:** the pose (`splash.pose`, no scenery in it) and the place (`splash.setting`) (D-1256). The place is chosen apart from the trade: "a gladiator can fight on a jungle causeway, salute in a colosseum or pray in a cell" (pt 1649). Necessary props stay (a smith's anvil and racked swords).
- **The place:** a whole painted room or landscape with its own materials, never "a small vignette" or a fade (D-1273). Dealt from [places.md](places.md), the one place list shared with event pictures (every combat location, building, the fort and around it); the list is inspiration, never a limit (pts 1693, 1703). It replaces the 33 venue families of E-0552's `location-pool.mjs`.
- **Blood:** a fighter's weapon may carry blood; never a beaten face, on mercs or thralls (pt 1674).
- **Readable at card size:** the attack's result visible; one beat, not several competing (E-0558).

### Approved splash examples

For people to look at; the image worker gets the words alone (pts 1650, 1676, 1687).

- [Thralls](https://chatgpt.com/space/page_1435d787dc18819184c07af4b48b7ad5) and [mercs](https://chatgpt.com/space/page_b64147d1d3048191b2c72e3127d605df) in the illustration finish: a forge, a greenhouse, snow, rain (E-0557).
- [Mid-attack mercs](https://chatgpt.com/space/page_cebdc089193c8191b3908716506c6a6b), the approved combat direction: the leaping Wolfkin (E-0558). The [archer and shield retries](https://chatgpt.com/space/page_17ac7dca96288191b1d7b99fa50495d4) lost to the originals; use the original `arrow` and `shield` rows of E-0558 `prepare.mts`.

## 7. The faces

- Four, in order: **neutral**; **happy**, a confident grin; **serious**, angry; **shocked**, flustered, comic allowed (D-0565, pt 646).
- Chest up, three-quarter view, head turned about 30 degrees right, eyes to the viewer; head and shoulders move with each expression (D-0565, D-0573).
- Squares, separated by clear gaps; one cyan line between splash and faces only (D-1213, pt 857).
- Drawn on flat magenta, each portrait outlined, keyed to transparent; delivered faces have transparent surroundings (pt 1599, D-1273; E-0557 `KEYED_PORTRAITS`).
- Thralls: the disposition's face quartet (dispositions.mjs); Defiant faces angry (D-0865).

## 8. The sprite sheet

- **Finish:** flat cel, the `MINI` line, the ink line; opaque on flat magenta with a bold near-black outline round every figure; no magenta on the character; the Background line last (D-1245, pts 924, 1057, 1077, 1692).
- **No drawn effects:** attacks are the pose and the weapon alone; the game adds effects (`NO_FX`; D-1245).
- **14 frames:** idle A, idle B (breathing in), leisure, rest A, rest B | serious, hurt, victory, work A, work B | walk A (mid-stride), walk B (passing), wind-up, attack (the wide cell) (D-0565).
- **Pose rules:** [E-0206 pose-writer-rules.md](../../experiments/E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/pose-writer-rules.md), read in full before writing or judging a pose. The core:
  - every pose fits its one narrow cell, weapon and companion included; only the attack spans two cells, reaching right (D-0569);
  - long weapons upright, planted or slung; level only in the attack (D-0569);
  - rest, work, leisure compact; no lying flat ("sleeping with one arm above one leg folded is doable", D-0568);
  - side-on facing right; feet named in every pose; raised hands at head height or below in narrow cells; carried items touch the body (E-0206);
  - solo: no second person, ghost or "the foe" (write "to the right"; E-0206);
  - serious and leisure are held, never alternated, and differ per unit, not everyone arms crossed (D-0566, D-0567);
  - work A and B: the same work and tool at the two ends of its motion, clearly moved (E-0213);
  - one small object at most in leisure, rest and work cells; the game places furniture;
  - the same clothes in every frame; hurt adds damage: men's tops burst open bare-chested, women's rips stay off bust and hips; hurt is "sexy but SFW" (memory, D-0565);
  - A and B pairs differ in silhouette (D-1266).
- **Walk:** stock step and passing, or a written walk line (pt 1371).
- **Combat thralls** do gladiator drills in their work cells (pt 1518).

## 9. Variety: the core rule

**Variety is the core rule of the table** (pt 1718: "you are missing a core rule: VARIETY. the checks should also check that the distribution (eg body type, archetype etc) are following target / good"). Every dealt or written part has a **target** and a **check**, at four levels: the **group** (five or six looks of one job), the **race and gender table** (about 255 merc looks, 105 thrall looks), the **gender** (all nine races) and the **whole table**. Code checks the counts against the targets; Opus readers check what code cannot see (same picture in other words). The rules for every art set are in [art.md](art.md#4-variety-rules-for-every-art-set). Targets scale with the table: a "per 45" count from the first table (E-0208, E-0354) is a share now.

### The targets

| Part | Target | Group | Race-gender table | Gender / all |
|---|---|---|---|---|
| **Body** | the race and gender mix of `quotas-v4.json` (E-0354; popular builds weighted, every body at least rarely, pt 1342) | at most 2 alike | each body within ±2% of its share | |
| **Lead archetypes** (mercs) | every archetype of the gender leads about equally (3 to 4 looks a table); two per look, different temperaments | 12 different leads, no temperament twice | each archetype 2 to 5 times; one archetype family at most 13% (6 of 45) | one job's lead family in at most 3 of the 9 races (E-0208 rule 7) |
| **Dispositions** (thralls) | all 30 lead about equally; all 30 mapped in every group (D-1253) | 10 different leads | each disposition leads 5 to 9 looks (about 7) | |
| **Clothing family** | the quotas-v4 mix, weighted to revealing, skimpy, skintight; military about 5% (E-0208) | no two alike | each within ±2%; subtypes spread (armour: full plate light and dark, mail, scale, brigandine, lamellar, half-plate, one-shouldered, breastplate on bare skin; military fitted or open, cavalry, infantry, naval) | |
| **Rags cut** (thralls) | fitted, covered, open, bare from the race's clothing mix (E-0359) | at least 3 cuts | each within ±5% | |
| **Dress culture** (human races) | own culture 50 to 60%, the rest spread over the other eight (E-0354) | | own 50-60%, each other 2-11% | |
| **Heritage, skin** (human races) | Northern nordic/slavic 50/50; Western european 2/3, roman 1/3; Eastern japanese, chinese, korean thirds; Southern desert, beach, tribal, indian, mediterranean fifths, skin brown 40%, tanned 29%, olive 20%, fair 11%, never black (E-0354) | | each within ±4% | |
| **Body hair** (Northern men) | standard 25%, light 25%, none 50% (E-0354) | | ±4% | |
| **Fur and hair** (kin men) | furry men with hair: wolfkin about 65%, catkin 50%, dragonkin 20%; ears-only men at most 4%; no mature furry men (E-0213, E-0354) | | ±5% | |
| **Bulge** (men) | large on a third of bara, musclegut, bear and chubby, plus about 4% of hunks (D-0838) | | ±3% | |
| **Height** | inside the race range; spread so Tall and Short come from the top and bottom fifths (D-1212) | | no 2 cm band over 15% | |
| **Weapon or tool** | the style's or trade's real kit, a different variant per look (two-handed heavy: greatsword, maul, great axe, warhammer, flail, cleaver...) | no two alike | no variant over 30% of a style's looks | no variant over 30% across a gender |
| **The moment** | fighting style combat 3, work 1, quiet 2; work skill work 3, combat 1, quiet 2; thralls work 3, quiet 2 (combat classes combat 2, work 2, quiet 1) (D-1254) | at least two kinds | ±5% of the target | |
| **Pose shape** | the splash's body shape, from the pose chart's families (below) | no two alike | no shape over 12% of the table; overhead swings and raises at most 8% | the reader: same picture across tables |
| **Place** | dealt from places.md, apart from the trade; place kinds for mercs battle 40%, fort 25%, around 15%, town 15%, world 5%; thralls fort 50%, around 25%, town 15%, battle 10% (pt 1703) | different families; at least 3 kinds | no place twice; kinds ±5%; no family over 2% | |
| **Hour and weather** | spread; the place stays visible (places.md step 4) | no hour twice in a group of 5, at most twice in 6 | no hour over 25%, night at most 20%; no weather over 30% | |
| **Palette** | three named colours as a scheme (E-0208 `color-check.mjs`) | no two schemes near (under 35) | none under 35 | none under 30 across a gender; every colour family used |
| **Person** | twists, names, old lives, keepsakes, job pieces unique (E-0208, D-0870) | | unique | twists unique across all; the audit reader: no "same guy again" in a gender |
| **Outfit** | no two outfits draw as the same garment and cut recoloured (E-0208 audit) | | the audit reader | the audit reader across a gender |
| **Appeal staples** | about one lusty woman per 45 women (always-flushed face, E-0208); a ragged outfit about one per 45 (D-0586); tongue out in at most one pose of a look | | ±1 per 45 | |
| **Work trade** (fighters) | a fighter's camp trade from its persona; no trade over 7% of a table's fighters (3 of 45, E-0208) | | ±1 per 45 | |
| **Restraints** (thralls) | the restraint variety table (section 5) | at least 3 weights, at most 2 alike, one none or very light and one middle or heavy, no signature piece twice | each weight within ±4% of its share; signature pieces within their shares | |

### Pose shapes

The splash's body shape, tagged by the writer (`splash.shape`) so code can count it; the moment and the story stay free (E-0555). The families, from the E-0213 pose chart (`experiments/E-0213-*/research/pose-chart.md`, 57 splash ideas): **overhead** (a swing or raise above the head), **side swing** (a level or low sweep), **thrust or lunge**, **leap**, **draw or aim**, **cast or channel**, **throw or toss**, **brace or block**, **haul, carry or drag**, **power stance** (planted, the weapon grounded or resting), **turn** (looking back over a shoulder), **lean** (on a wall, a weapon, a table), **sit**, **kneel or crouch**, **recline or lie**, **walk or stride**. The pilot's first round had six overhead swings in sixteen looks (E-0562); the cap is the fix.

### Who checks

- **Code** (`check-table` in the builder): every target above that is a count, at every level, and the rules of sections 3 to 5 that words can show (fields, youth words, heritage words, "hide" near restraints, bulge garments, shoulder carries, heights, the deal kept).
- **The audit reader** (Opus at low, pt 1707): one gender's same-family persona pairs and same-subtype outfit pairs, "would a player say that's the same guy again?" (E-0208 audit).
- **The picture reader** (Opus at low): the same job across the race and gender tables and men against women, "which would look like the same picture flipping through the roster?" (E-0213 variety pass, E-0555).
- **Faces:** reused facial identities across looks are told apart, keeping complexion, fur and scale colours (E-0487).
- Thralls never repeat the mercs (D-0862).

## 10. Making the set

- **Who runs each step:** [section 2](#who-runs-each-step-pt-1720).
- **Codex subscription:** one fresh `codex exec` call per image, the prompt file passed word for word (E-0553 `draw.sh` pattern; pt 1689). Splash first, then the sheet with the splash as reference.
- **Checks** (pts 1692, 1701): code first (size, separator position, panel crop, opacity to the edges, keyed share, edge touches). A vision read only when a function needs it: the sheet's height and particle-effect anchors. Egregious mistakes piggyback on that one read (an extra arm, a missing hand, broken anatomy, real clipping, a visible genital; D-1251, D-1266). No read for quality alone, so no splash or face read. Haiku when Claude runs it, Luna when the designer runs Codex (pt 1691).
- **No re-rolls on a placeholder run**; on the final set Claude proposes re-rolls and the designer picks (memory).
- **Refusals** are held, never reworded around the filter (D-1259); "slave", stacked sultry cues, and a gag plus chains together have drawn refusals (pts 245, 314, 1599).
- **Install** only passing art; keep native sources, prompts and receipts; archive originals (D-1269).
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
| Collars loose, never throat-fitted | D-0863 |
| Brands out ("too fetishy"); the event list allows them | D-0913, pt 1679 |
| Ball gags and fetish gear out | pt 1691 |
| Harness on women at most two rows a table; whip scars rarer on women; harness on heavy men only | D-0913, pt 1081 |
| Heavy restraints about 16%; weights by disposition shares | D-0863, D-0913 |
| A front ring on a collar about 15%, never on Charmer, Obsessive or Devoted in revealing clothes (Claude's) | D-0865 |
| Bare chest in thrall rags: men only | pt 1081 |
| Wooden ankle block and rope round the body dropped (read as bondage) | pt 1081 |
| Gagged dispositions drew no gag (now gags are allowed) | pt 1383 |
| Never a beaten face, on mercs too (30 rows have a split lip or bruise) | pt 1674 |
| Hurt: women's rips stay off bust and hips | memory |
| A ragged outfit about one row a table | D-0586 |
| Companion at most tiger-sized | D-0586 |
| Body hair on Northern men only | E-0206 |
| One or two ears-only kin men a race; no mature furry men (both against pt 1509 and pt 1342) | E-0354 |
| Masochistic never aroused | D-0861 |

## 12. Adding entries (pt 1719)

The designer, verbatim: "in particular add instruction if someone wants to add new entries". Every addition keeps the table varied: it is dealt and checked like the rest, never written in by hand around the deal.

**Always:**
1. A designer's ruling first gets a point (`node tools/rec.mjs point`) with the words verbatim.
2. The change goes to its one home on this page (or in the game's list, for archetypes, dispositions, races, styles and skills; or in [places.md](places.md) for places). This page is the writers' brief, so the writer sees it at once.
3. Code that holds a list or a share (the builder's deal, the checker; today E-0563 `build.py`) changes in the same commit, so the code and this page agree.
4. Deal and write only what is new; the group's existing looks go to the writer as siblings and count in the group's variety.
5. Run the section 9 checks on every group touched and on the whole race and gender table, then the readers; a small sample for the designer before drawing (pt 1676).

| To add | What to do |
|---|---|
| **More looks in a group** (a popular job, as D-1265 did for Intimidation) | Raise the group's count in section 2's table. Deal the new looks only, avoiding the group's used shapes, variants, place families, hours and bodies; one writer call writes them seeing the group. Rerun the group's mapping so the archetypes or dispositions spread over the larger group. |
| **A picture picked in play** ("add", pts 1369, 1625) | Kept exactly, art and spec. Its concept is written as a row in its group from its spec, with its dealt-style fields (body, shape, variant, place, hour, restraints) filled from what it shows, so later deals in that group avoid them. |
| **An archetype or a disposition** | Add it in the game: `archetypes.json` (name, what, gender, clashes, talk, temperament) or the engine's captivity dispositions (gloss, face quartet in `v6/tools/thrall-looks/dispositions.mjs`, restraint shares in `v5/src/unitart/deal.ts`). The table follows: the mapping gives it a look in every group; it joins the lead deal the next time a group is written. No look is redrawn for it. |
| **A fighting style, work skill or thrall class** | A new group in every race and gender (counts in section 2). Write how the style shows (its real kit and its variants, section 4 and section 9's weapon row) and its moment leaning (section 9). Pilot one group, then deal and write the rest like any other. |
| **A race** | Its look in section 3 (race table, fur or skin wording), its body mix and heights, its heritage, skin and dress targets in section 9 and its dress culture; the furry hair share if furry. Pilot one group per gender first. |
| **A body type, clothing family, pose shape, restraint piece or signature piece** | Add it to its list on this page with a share; the other shares in that list scale down to make room. Say what it is in words a picture can show. A piece that draws badly (the yoke, E-0359) is struck from the list, with the reason. |
| **A place** | [places.md](places.md) "Adding a place" (a concept: name, line, signs); the deal picks it up. |
| **A rule** | A point, then the rule in its one home here. If code can count it, add it to section 9's targets and to the checker; if only a reader can see it, add it to the readers' brief in section 9 "Who checks". |
| **A restriction lifted or added** | Section 11's table, with the point. |

