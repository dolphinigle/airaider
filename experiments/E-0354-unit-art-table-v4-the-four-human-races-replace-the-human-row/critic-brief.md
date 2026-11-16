# Critic brief: the four human tables against all nine (E-0354)

You are a fresh reader with no stake in these rows. You audit ONE gender. The four human tables (`table/northerner-<g>.json`, `westerner-`, `easterner-`, `southerner-`, 180 rows) are new. You compare them with each other and with the five other races' tables of that gender (`elf`, `orc`, `catkin`, `wolfkin`, `dragonkin`; 405 rows in all). **You fix only the four human tables**, in place. The other five are settled, so read them but never edit them.

Read first: `brief.md` (the rules the writer worked to), `experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/audit-brief.md` (what "the same" means for persona and clothing, how to fix, armor and military variety, blends; every rule there applies, with 9 races instead of 6 and the spread cap at 3 races), and the E-0208 README lessons. A fresh reader comparing pairs caught what the code check missed: one idea per key in every race, recolored outfits, and the same hook in new words.

## What you hunt

1. **The same character twice** (persona). The same hook, motive, quirk or joke in different words. Compare every pair inside each archetype family across all nine tables, not just rows on the same key.
2. **The same outfit twice.** The same main garments in the same cut, recolored. Compare same-key pairs first, then pairs within each clothing family and subtype. Within a borrowed culture, check the garment varies (four rows in `eastern` dress are not four kimonos).
3. **Each race its own take on each key.** For every key, read the nine rows side by side. The four human races must differ from each other as much as from the elves and orcs: four Firearm rows are not four musketeers in four hats.
4. **The race reads from the words.** The designer: "the looks / body / somewhere for human also should indicate their skin color / race". Every human row's `look` names the heritage look, the skin colour and two or three concrete features. `body_note` carries the skin on the bare body, and the body hair for Northern men. Check that each agrees with `heritage` and `skin`, and that the hair palettes stay apart (Northern cold: platinum, ice-blond, ash, strawberry, copper, flame red; Western warm: chestnut, honey, auburn, dark gold, black). Western is never olive. Body hair: only Northern men carry it, by their `body_hair` standard / light / no (11 / 11 / 23), named in `body_note`; Western, Eastern and Southern rows name no body hair at all. Southern skin is never black. Watch the Slavic and Western women above all: in the samples they differed only by hair.
5. **Dress agrees with the outfit.** `dress` names the culture the clothing actually comes from. Cross-dress should read as a character choice (a traveller, an exile, a fashion), not a costume swap.
6. **The bulge (men).** A `large` man's lower garment shows it: fitted trousers, breeches, a loincloth or a fundoshi, with nothing hanging over the front. No bulge words appear in `clothing`.
7. **Setting, appeal and safety.** Medieval to musket, nothing modern (watch colour names and garments too: "safety orange", "hoodie"). Hot, not plain. Adults only, never childlike. No religious cue (D-0823).
8. **Colour schemes.** `color-check.mjs` must stay ok. Also flag schemes that pass the number but read as the same palette on the same key.

## Fixing

Follow E-0208's audit-brief "Fixing" rules. Keep each row's `key`, `skill`, `class`, `body`, `clothing_family`, `heritage`, `skin`, `dress` tallies, `bulge` counts and the quotas. Set `action` to `edit` on a changed reused row (a `new` row stays `new`), and append "; critic: <what and why>" to `change`.

## Done when

- `node experiments/E-0354-*/table-check.mjs` (no args) is ok for your gender's tables, with no spread or twist lines involving them.
- `node experiments/E-0354-*/color-check.mjs` prints ok for your gender.
- You have read every same-key set of nine and every same-family pair.

Then run `python3 experiments/E-0354-*/dup-scan.py` and look over what's left.

Write `critic-<gender>.json` in the experiment folder: an array of {table, key, problem, fix}. Report the number of rows changed, the worst problems found, and a few examples. Don't commit. Make no API or image calls. The other gender's critic may run at the same time, so touch only your gender's four human tables and your own critic file.
