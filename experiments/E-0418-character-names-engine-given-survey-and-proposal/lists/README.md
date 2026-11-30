# E-0418 round 2: the name lists

Built by `scripts/build-lists.mjs` (filters in `scripts/filters.mjs`, non-human drafts in `scripts/seeds.mjs`, family-name parts in
`scripts/compounds.mjs`) from sources fetched by `scripts/fetch-wikidata.mjs` and `scripts/wikt.mjs` into `raw/` (not committed).
One JSON array of names per file. Rebuild: fetch, then `node scripts/build-lists.mjs && node scripts/lists-readme.mjs`.

**56,181 names in all.** Every name passed the round-1 filters; the drops are counted below.

## Counts

| List | Men | Women | Family |
|---|---:|---:|---:|
| northern nordic | 1472 | 1007 | 624 |
| northern slavic | 1609 | 1211 | 5895 |
| western castle | 773 | 234 | 2144 |
| western romangreek | 1060 | 224 | 1150 |
| eastern japanese | 2427 | 605 | 11707 |
| eastern chinese | 3419 | 3151 | 283 |
| eastern korean | 2744 | 608 | 93 |
| southern persian | 198 | 182 | 1477 |
| southern polynesian | 138 | 150 | 290 |
| wolfkin | 1179 | 261 | 970 |
| catfolk | 276 | 352 | 126 |
| elf | 1149 | 1152 | 1054 |
| dragonkin | 1190 | 771 | 705 |
| orc | 832 | 470 | 819 |

File names: `<race>-<strand>-{men,women,family}.json` for the human races, `<race>-{men,women,family}.json` for the other five.
`compound-tables.json` holds the prefix and suffix tables, their banned pairs and their counts.

## Sources

| List | Sources |
|---|---|
| northern-nordic-men | Wiktionary: Norwegian male given names; Wiktionary: Swedish male given names; Wiktionary: Danish male given names; Wiktionary: Icelandic male given names; Wiktionary: Old Norse male given names; Wikidata: given names, language icelandic; Wikidata: given names, language oldnorse |
| northern-nordic-women | Wiktionary: Norwegian female given names; Wiktionary: Swedish female given names; Wiktionary: Danish female given names; Wiktionary: Icelandic female given names; Wiktionary: Old Norse female given names; Wikidata: given names, language icelandic; Wikidata: given names, language oldnorse |
| northern-nordic-family | Wiktionary: Norwegian surnames; Wiktionary: Swedish surnames; Wiktionary: Danish surnames |
| northern-slavic-men | Wiktionary: Polish male given names; Wiktionary: Czech male given names; Wiktionary: Slovak male given names; Wiktionary: Slovene male given names; Wiktionary: Serbo Croatian male given names; Wiktionary: Russian male given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian |
| northern-slavic-women | Wiktionary: Polish female given names; Wiktionary: Czech female given names; Wiktionary: Slovak female given names; Wiktionary: Slovene female given names; Wiktionary: Serbo Croatian female given names; Wiktionary: Russian female given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian |
| northern-slavic-family | Wiktionary: Polish surnames (random 3000); Wiktionary: Czech surnames (random 2500); Wiktionary: Slovene surnames; Wiktionary: Serbo Croatian surnames; Wiktionary: Russian surnames |
| western-castle-men | Wiktionary: Old English male given names; Wiktionary: Old French male given names; Wiktionary: Middle English male given names; Wiktionary: English male given names from Germanic languages; Wiktionary: English male given names from Old English; Wikidata: given names, language oldenglish |
| western-castle-women | Wiktionary: Old English female given names; Wiktionary: Old French female given names; Wiktionary: Middle English female given names; Wiktionary: English female given names from Germanic languages; Wiktionary: English female given names from Old English; Wikidata: given names, language oldenglish |
| western-castle-family | Wiktionary: English surnames from Old English; Wiktionary: English surnames from Middle English; Wiktionary: English surnames from Old French; Wiktionary: English surnames from Norman |
| western-romangreek-men | Wiktionary: Latin male given names; Wiktionary: Ancient Greek male given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek |
| western-romangreek-women | Wiktionary: Latin female given names; Wiktionary: Ancient Greek female given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek |
| western-romangreek-family | Wiktionary: Latin cognomina; Wiktionary: Latin nomina gentilia; Wikidata: family names, language greek |
| eastern-japanese-men | Wikidata: given names, language japanese |
| eastern-japanese-women | Wikidata: given names, language japanese |
| eastern-japanese-family | Wikidata: family names, language japanese |
| eastern-chinese-men | Wikidata: given names, language chinese; built: one or two common Chinese name syllables (build-lists.mjs) |
| eastern-chinese-women | Wikidata: given names, language chinese; built: one or two common Chinese name syllables (build-lists.mjs) |
| eastern-chinese-family | Wikidata: family names, language chinese |
| eastern-korean-men | Wikidata: given names, language korean |
| eastern-korean-women | Wikidata: given names, language korean |
| eastern-korean-family | Wikidata: family names, language korean |
| southern-persian-men | Wikidata: given names, language persian; Wikidata: given names, language tajik; Wikidata: given names, language kurdish; Wikidata: given names borne by citizens of iran |
| southern-persian-women | Wikidata: given names, language persian; Wikidata: given names, language tajik; Wikidata: given names, language kurdish; Wikidata: given names borne by citizens of iran |
| southern-persian-family | Wikidata: family names, language persian; Wikidata: family names of citizens of iran |
| southern-polynesian-men | Wiktionary: Hawaiian male given names; Wikidata: given names, language hawaiian; Wikidata: given names, language maori; Wikidata: given names, language samoan; Wikidata: given names, language tongan; Wikidata: given names borne by citizens of samoa; Wikidata: given names borne by citizens of tonga; Wikidata: given names borne by citizens of tuvalu; Wikidata: given names borne by citizens of cookislands |
| southern-polynesian-women | Wiktionary: Hawaiian female given names; Wikidata: given names, language hawaiian; Wikidata: given names, language maori; Wikidata: given names, language samoan; Wikidata: given names, language tongan; Wikidata: given names borne by citizens of samoa; Wikidata: given names borne by citizens of tonga; Wikidata: given names borne by citizens of tuvalu; Wikidata: given names borne by citizens of cookislands |
| southern-polynesian-family | Wiktionary: Hawaiian surnames; Wikidata: family names of citizens of samoa; Wikidata: family names of citizens of tonga; Wikidata: family names of citizens of tuvalu; Wikidata: family names of citizens of cookislands |
| wolfkin-men | our drafts (seeds.mjs); letter chain trained on them and 132 real names of a matching sound (wikt:Old_High_German_male_given_names, wikt:Old_Saxon_male_given_names, wikt:Gaulish_male_given_names, wikt:Gothic_male_given_names) |
| wolfkin-women | our drafts (seeds.mjs); letter chain trained on them and 7 real names of a matching sound (wikt:Old_High_German_female_given_names) |
| catfolk-men | our drafts (seeds.mjs); letter chain trained on them and 25 real names of a matching sound (wikt:Basque_male_given_names) |
| catfolk-women | our drafts (seeds.mjs); letter chain trained on them and 13 real names of a matching sound (wikt:Basque_female_given_names) |
| elf-men | our drafts (seeds.mjs); letter chain trained on them and 31 real names of a matching sound (wikt:Welsh_male_given_names) |
| elf-women | our drafts (seeds.mjs); letter chain trained on them and 58 real names of a matching sound (wikt:Welsh_female_given_names, wikt:Breton_female_given_names, wikt:Cornish_female_given_names) |
| dragonkin-men | our drafts (seeds.mjs); letter chain trained on them |
| dragonkin-women | our drafts (seeds.mjs); letter chain trained on them |
| orc-men | our drafts (seeds.mjs); letter chain trained on them |
| orc-women | our drafts (seeds.mjs); letter chain trained on them |
| wolfkin-family | compounds.mjs: 36 prefixes x 30 suffixes |
| elf-family | compounds.mjs: 35 prefixes x 33 suffixes |
| orc-family | compounds.mjs: 32 prefixes x 29 suffixes |
| dragonkin-family | compounds.mjs: 32 prefixes x 24 suffixes |
| catfolk-family | compounds.mjs: CATFOLK_HOUSES, one word each |

**Licences.** Wikidata is CC0 (no conditions). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(`/usr/share/dict`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races.

## Compound family names

| Race | Prefixes | Suffixes | Pairs | Kept |
|---|---:|---:|---:|---:|
| wolfkin | 36 | 30 | 1080 | 970 |
| elf | 35 | 33 | 1155 | 1054 |
| orc | 32 | 29 | 928 | 819 |
| dragonkin | 32 | 24 | 768 | 705 |

Catfolk use one-word trade-house names (126), no compounds.

## Drops by reason (all lists)

| Reason | Names |
|---|---:|
| too long | 15764 |
| off the race's voice | 7781 |
| hard start | 1258 |
| reads as the other gender | 1234 |
| in two strands | 1127 |
| a woman's form | 949 |
| religious cue | 845 |
| reads wrong | 745 |
| a human name | 744 |
| an English word | 711 |
| international (an English given name) | 665 |
| both genders | 504 |
| another game's name (in Fort of Chains' lists) | 459 |
| not one plain word | 285 |
| modern | 255 |
| famous | 153 |
| doubled letter at the join | 129 |
| not a Polynesian sound | 111 |
| banned pair | 105 |
| a neighbouring language's name | 99 |
| consonant pile at the join | 33 |
| a place or a famous name | 31 |
| too short | 14 |
| vowels run together | 9 |
| says it twice | 8 |
| another list has it | 1 |

Per list, with six examples of each reason: `drops.json`. "Too long" and "off the race's voice" are mostly the letter chain's
own rejects for the five non-human races (it writes about three candidates per kept name).
