# Brief: the four human races' unit-art tables (E-0354)

You write character tables for airaider's unit art: a turn-based medieval-fantasy mercenary-company game (a medieval-to-musket world: swords, crossbows, flintlocks, magic; nothing modern or sci-fi). Every merc shows a fixed image picked by race, gender and top skill. This is step 1 of 3: (1) the table (who each character is), (2) poses, (3) images. **Do not write poses and do not generate images.**

Humans are no longer one race. They are four races (D-0818; the table of record is `docs/design/human-races.md`, read it first): **northerner, westerner, easterner, southerner**. The old `human-man` / `human-woman` tables (E-0208) are retired; you write their replacements, four per gender, 45 rows each. The other five races' tables are in `table/` already and are **not yours to edit**; they are there so the cross-race checks see all nine races.

## Read first

1. `experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/brief.md`: **every rule there applies** (row fields, the style keys and how each style shows, adults only, hot not varied, persona spread, military, colors, D-0586 sheet rules: work trade, Beast form's `transform`, companions at most tiger size, no shoulder carries, one ragged outfit per table, tongue-out at most one row, bulge / cleavage / thigh window fine). Where this brief differs, this brief wins.
2. `experiments/E-0208-.../README.md`: the lessons. Above all: a fresh reader comparing pairs caught what the code check missed (one idea per key in every race, recolored outfits, the same hook in new words).
3. `experiments/E-0208-.../table/human-man.json` and `human-woman.json`: the old human rows. Good characters may be reused (mark `edit`, say which race they moved to); nothing is protected, every image is redrawn.
4. `docs/design/human-races.md` and `/home/irvan/.claude/projects/-home-irvan-airaider/memory/character-art-appeal.md`.
5. `quotas-v4.json` (this folder): keys and per-table body and clothing-family counts.

## The races: what they set and what they only lean

**The designer (2026-11-16, verbatim): "you DONT have to force matching clothing for races. cross clothing is fun too, e.g., a kimono on western etc. RACES should mainly affect leanings only, not making the culture them only. same with eprsoanlity, lean only not making them exclusive."**

- **The race sets the face, skin and hair** (who the person is): field `heritage`, plus `skin`. The samples (E-0354 runs s1, s2) showed that in this anime style a face only reads as a people when its line names the look and concrete features, so the row's look goes into words the pose writer can carry: open with the heritage ("a Nordic face", "a Korean face", "a Polynesian islander face") and give two or three features beyond hair and skin (a high-bridged nose, deep-set eyes, single-lidded eyes, a broad soft nose, high wide cheekbones, freckles). Write it in a new field `look`: one line, hair, skin, eyes and two or three features.
- **The skin colour is said twice, in words** (the designer: "the looks / body / somewhere for human also should indicate their skin color / race"): `look` names it ("warm golden-brown skin", "pale freckled skin", "light olive skin"), agreeing with `skin`, and so does the body: write a field `body_note`, a few words on the bare body that carry the skin and the body hair where a man has it ("broad sun-browned chest", "pale freckled shoulders, red-gold chest hair", "light olive arms and back"). The pose writer carries `look` into the face line and `body_note` into the body line, so a merc whose face is hidden by a helmet or turned away still reads as his race. The check wants the heritage word and "skin" in `look`, and `body_note` on every human row.
- **Dress leans to the race's own culture.** The designer, after the samples: "i think ur right we want good fraction to have a "fitting" from-their-culture clothes. maybe 50-60%" (this replaces the earlier double-weight rule). There are nine dress cultures, one per race: `northern`, `western`, `eastern`, `southern` (the human races, own dress described below), and the other five races' Styles: `elven` (elegant, leaf and silver, flowing), `orcish` (Martial: heavy war-gear, iron, trophies), `catfolk` (Arabesque: silks, sashes, bells, patterned), `wolfkin` (Tribal: furs, bone, beads, war paint), `dragonkin` (Ancient: old-empire bronze, scale motifs, ritual gold). Field `dress` names the one culture the outfit comes from (the nearest one, for a plain outfit). About **25 of 45 rows in the race's own dress** (check: 22 to 28) and the other 20 spread over the other eight cultures, **2-3 each** (check: 1 to 5). A Western knight in a kimono, a Southerner in Northern furs, an Eastern woman in an elven gown are all fine; cross-dress should feel like a character choice (a traveller, an exile, a fashion), not a costume swap; the person under it keeps their `heritage` looks.
- **Personality is a lean**: the leaning families below are more common in that race; every family stays open to every race.
- Clothing **families** (revealing, skimpy, armored ...) are counted per table in `quotas-v4.json`, ±1.

### Northerner (game name "Northern human")
- `heritage`: `nordic` 22-23, `slavic` 22-23 (50/50). Nordic and Viking, Slavic or Russian; includes the "Russian lady" of gacha rosters (tall, cool, voluptuous, a fur hat or greatcoat).
- Look: a cold hair palette: platinum, ice-blond, ash, strawberry, copper or flame red (gacha colors stay in these cold or fiery tones); fair to ruddy skin, freckles often; pale blue, grey or green eyes; broad high cheekbones. **The men are hairy**: body hair on at least 38 of the 45 men (Nordic and Slavic alike; the smooth few are lean, slender or young-looking hunks), named in `body_note`, about half bearded. **Body hair is a Northern lean, set per man in field `body_hair`**: `hairy` (thick chest and body hair), `light` (a light dusting or a trail) or `none` (smooth). Counts per table are in `quotas-v4.json` (`tables.<t>-man.body_hair`, ±1): Northern 11 hairy / 11 light / 23 none (a quarter, a quarter, half; Nordic and Slavic alike), Western, Eastern and Southern 1 hairy / 1 light / 43 none. `hairy` only on bara, musclegut, bear, mature or hunk men; slender and lean men are `none` or `light`. `body_note` names it when it is not `none`. The designer: "body hair exclusive for nords only", "its fien for other races to have too", "needs a similar "ideal table" for body hair", then "38 of 45 is insanely high", "i think body hair should be like 1-2 only in all other races", "or you can have LIGHT body hair on 1/4 and standard body hair on the other 1/4 so thats half". Beards and stubble are separate and fine everywhere. (In the samples the Slavic woman and the Western woman differed only by hair color: keep the two palettes apart.)
- Height lean: men mostly 180-190 cm, women 168-180 (inside the human 165-190 / 155-180).
- Own dress: furs, mail and lamellar, Viking and Slavic garments, kaftans, hussar-style officers, the greatcoat.
- Personality lean: men stoic warrior, wild barbarian, gentle giant, boisterous bruiser, daddy, drunkard; women ice queen or kuudere, onee-san (the Russian lady), hot-blooded shieldmaiden, tough survivor.

### Westerner ("Western human")
- `heritage`: `european` about 30 (medieval European; gothic and Victorian looks count here, they are a European fashion), `roman` about 15 (Greco-Roman, fair skin; olive-skinned Mediterranean looks are Southern). The designer (2026-11-16, verbatim): "western is either european or roman stuffs", after the sample's Latin face (olive skin, black hair, stubble) read as a tanned Japanese man in a kimono: "ok maybe latin is bad there". No Latin look.
- Look: fair skin, never olive (olive Mediterranean looks belong to the Southerner); a warm hair palette: chestnut, honey-brown, auburn, dark gold or black, never platinum or ice-blond (that is the Northerner's); blue, grey, green or hazel eyes; European features (a high-bridged nose, deep-set eyes). The face must say European even under borrowed dress (E-0354 sample s2).
- Own dress: knightly plate, musketeers, togas and gladiator straps, gothic and Victorian fashion, maids, courtly doublets and gowns.
- Personality lean: men knight in shining armor, gentleman, aloof prince, bishop cynic, casanova, schemer; women ojou-sama, femme fatale, gothic mysterious, strict disciplinarian, tsundere, knight.

### Easterner ("Eastern human")
- `heritage`: `japanese` 15, `chinese` 15, `korean` 15. Not Japanese alone.
- Look: fair to light tan skin, black and dark hair common, gacha colors fine.
- Height lean: men 168-185 cm, women 155-172.
- Own dress: kimono (worn off the shoulder), hakama with a bare chest, festival loincloth, samurai armor, qipao, hanfu, wuxia robes, hanbok, ninja bodysuits, shrine maidens.
- Personality lean: men samurai stoic, cool guy, sly rogue, zen master, aloof prince, lecher; women yamato nadeshiko, kuudere, genki, femme fatale (qipao), smug tease, mysterious.

### Southerner ("Southern human")
- `heritage`: `desert`, `beach` (beach or island), `tribal`, `indian` (Indian-style looks), `mediterranean` (olive-skinned Mediterranean looks; the designer: "mediterieanena like olive skinned stuff should go to southern"): 9 each.
- **Skin is varied: field `skin` brown about 18, tanned about 13, olive about 9 (the Mediterranean rows), fair about 5. Never black skin** (the designer: "southerner should NOT have black people but just brown skin"; "the body color doesnt have to always be brown"). No religious cue anywhere in a row: no prayer beads, no veils of a faith, no named gods or symbols of a real religion (D-0823). Naming a look in `look` is fine ("an Indian-style face", "a Polynesian islander face").
- Own dress: dancer silks, beachwear and sarongs, Mediterranean coastal linen and sandals, tribal loincloths, wraps and body paint, open desert robes and sashes, light armor, Indian-style saris, cholis and jewelry.
- Personality lean: men golden himbo, genki, laid-back, showman, proud tribal warrior, merchant-prince schemer; women genki, sunny tanned flirt, femme fatale dancer, proud huntress, onee-san, laid-back.

`skin` on the other three races: a short word or two (`fair`, `pale`, `olive`, `ruddy`, `light tan` ...). Every row's own description (body, clothing, details) must agree with its `heritage` and `skin`.

## The bulge (men's tables, D-0835, D-0837, D-0838)

Field `bulge` on every man's row: `none` or `large`, the men's equivalent of bust size. Counts per table are in `quotas-v4.json` (`tables.<t>-man.bulge`, ±1): `large` on **a third** of the table's bara, musclegut and bear men plus the table's `large_hunk` hunks (2); everyone else `none`. The designer: "for bulge, lets change it to 1/3 instead of half" (D-0838, after "i think half is good"); "mostly bara, muculetgut, bears, and FEW hunks"; and on a very-large size: "remove xlarge. they sometimes get too explicit or ruins the image proportions". Lean, mature and slender men are always `none`.
- Do **not** write bulge words in `clothing` (no "subtle bulge", "full at the front"): the pose writer adds the fixed phrase later.
- A `large` man's lower garment must be able to show it: fitted trousers, breeches or pants, a loincloth, breechclout or fundoshi, with nothing hanging over the front (no tabard, apron, sash end, front flap, long tunic, knee-length coat, robe, hakama, kimono or skirt; the designer: "japanese loose style clothing sometimes dont support it"). In the cross-race samples (E-0354 run bulge2) large drew faint on very baggy trousers and on skin-tight shiny leather, and was hidden by a tucked-legs leap; the designer liked the orc smith in low-slung work trousers on a rope belt ("the orc one is particularly good"). The check flags covering words on a bulge row.
- Women's rows have no `bulge` field.

## Row fields

E-0208's fields, plus `heritage`, `skin`, `look`, `body_note`, `dress` (above) and, for men, `bulge` and `body_hair`. `furry` is `none`. The table file is `table/<race>-<gender>.json` (e.g. `table/northerner-man.json`), an array of 45 rows, one per key that applies (the 28 fight styles with **Beast form**, not Natural weapons, and the 17 work skills). `name` starts with the heritage word, since the image prompt draws "an attractive <name>": "Nordic Dane-axe reaver", "Slavic frost countess", "European rose knight", "Roman ...", "Japanese ...", "Chinese ...", "Korean ...", "Desert ...", "Island ...", "Tribal ...", "Indian-style ...", "Mediterranean ..."; never "Western ..." (a context-free reader warned it draws a cowboy) nor "Latin ...".

## Spread (what the critics will hunt)

- **Each race its own take on each key**, and within a gender, the four human races must differ from each other as much as from the elves and orcs: four Firearm rows are not four musketeers in four hats.
- **One key's archetype family in at most 3 of a gender's 9 races** (checked).
- At most 6 rows of one family per table; twists distinct; no twist repeated word for word across all nine tables.
- Within a borrowed culture, vary the garment: four rows in `eastern` dress are not four kimonos (qipao, hanbok, hakama, samurai armor ...).
- Military clothing spread over several keys.
- **Colors:** the three-color scheme must differ from every other row in your gender across all nine tables (`color-check.mjs`: under 35 within a table, under 30 across tables fails). Single hexes may repeat; the gold `#c9a23a` is already on 18 rows, prefer another.

## Check your work

From the repo root: `node experiments/E-0354-*/table-check.mjs <race>-<gender> ...` until ok, then once with no arguments (cross-table rules), then `node experiments/E-0354-*/color-check.mjs` until both genders print ok. Then read your four tables against this brief yourself: setting fit, persona and look spread, the style shown, heritage and dress agreeing with the description, adults only. Fix what you find.

## Report

Per table: rows reused from the old human tables and new; counts against quota; heritage and dress tallies; the top families. Anything unresolved. Short; the tables are the result.
