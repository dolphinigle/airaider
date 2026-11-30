# E-0418: the name lists (round 3, the final design)

Built by `scripts/build-lists.mjs` (filters in `scripts/filters.mjs`, non-human drafts in `scripts/seeds.mjs`, family-name parts in
`scripts/compounds.mjs`) from sources fetched by `scripts/fetch-wikidata.mjs`, `scripts/wikt.mjs` and `scripts/fetch-r3.mjs` into
`raw/` (not committed). One JSON array of names per file. The dealing rules and the rebuild steps: `../names-spec.md`.

**52,697 names in all.** Every name passed the round-1 filters; the drops are counted below.

## Counts

| List | Men | Women | Family |
|---|---:|---:|---:|
| northern nordic | 1594 | 988 | 2701 |
| northern slavic | 480 | 455 | 5290 |
| western castle | 774 | 211 | 2127 |
| western romangreek | 985 | 224 | 1125 |
| eastern japanese | 2887 | 1654 | 11864 |
| eastern chinese | 3412 | 3123 | 282 |
| eastern korean | 2737 | 591 | 93 |
| southern persian | 109 | 111 | 916 |
| southern polynesian | 45 | 60 | 230 |
| wolfkin | 248 | 229 | 970 |
| catfolk | 147 | 248 | 125 |
| elf | 482 | 438 | 1054 |
| dragonkin | 500 | 494 | 705 |
| orc | 498 | 465 | 1026 |

File names: `<race>-<strand>-{men,women,family}.json` for the human races, `<race>-{men,women,family}.json` for the other five.
`compound-tables.json` holds the prefix and suffix tables, their banned pairs and their counts.

## Sources

| List | Sources |
|---|---|
| northern-nordic-men | Wiktionary: Norwegian male given names; Wiktionary: Swedish male given names; Wiktionary: Danish male given names; Wiktionary: Icelandic male given names; Wiktionary: Old Norse male given names; Wikidata: given names, language icelandic; Wikidata: given names, language oldnorse; Wikidata: given names, language norwegian; Wikidata: given names, language swedish; Wikidata: given names, language danish; Wikidata: given names, language faroese |
| northern-nordic-women | Wiktionary: Norwegian female given names; Wiktionary: Swedish female given names; Wiktionary: Danish female given names; Wiktionary: Icelandic female given names; Wiktionary: Old Norse female given names; Wikidata: given names, language icelandic; Wikidata: given names, language oldnorse; Wikidata: given names, language norwegian; Wikidata: given names, language swedish; Wikidata: given names, language danish; Wikidata: given names, language faroese |
| northern-nordic-family | Wiktionary: Norwegian surnames; Wiktionary: Swedish surnames; Wiktionary: Danish surnames; Wikidata: family names, language norwegian; Wikidata: family names, language swedish; Wikidata: family names, language danish |
| northern-slavic-men | Wiktionary: Polish male given names; Wiktionary: Czech male given names; Wiktionary: Slovak male given names; Wiktionary: Slovene male given names; Wiktionary: Serbo Croatian male given names; Wiktionary: Russian male given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian; Wikidata: given names, language polish; Wikidata: given names, language czech; Wikidata: given names, language slovak; Wikidata: given names, language slovene; Wikidata: given names, language serbian; Wikidata: given names, language croatian; Wikidata: given names, language serbocroatian; Wikidata: given names, language macedonian |
| northern-slavic-women | Wiktionary: Polish female given names; Wiktionary: Czech female given names; Wiktionary: Slovak female given names; Wiktionary: Slovene female given names; Wiktionary: Serbo Croatian female given names; Wiktionary: Russian female given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian; Wikidata: given names, language polish; Wikidata: given names, language czech; Wikidata: given names, language slovak; Wikidata: given names, language slovene; Wikidata: given names, language serbian; Wikidata: given names, language croatian; Wikidata: given names, language serbocroatian; Wikidata: given names, language macedonian |
| northern-slavic-family | Wiktionary: Polish surnames (random 3000); Wiktionary: Czech surnames (random 2500); Wiktionary: Slovene surnames; Wiktionary: Serbo Croatian surnames; Wiktionary: Russian surnames |
| western-castle-men | Wiktionary: Old English male given names; Wiktionary: Old French male given names; Wiktionary: Middle English male given names; Wiktionary: English male given names from Germanic languages; Wiktionary: English male given names from Old English; Wikidata: given names, language oldenglish |
| western-castle-women | Wiktionary: Old English female given names; Wiktionary: Old French female given names; Wiktionary: Middle English female given names; Wiktionary: English female given names from Germanic languages; Wiktionary: English female given names from Old English; Wikidata: given names, language oldenglish |
| western-castle-family | Wiktionary: English surnames from Old English; Wiktionary: English surnames from Middle English; Wiktionary: English surnames from Old French; Wiktionary: English surnames from Norman |
| western-romangreek-men | Wiktionary: Latin male given names; Wiktionary: Ancient Greek male given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek |
| western-romangreek-women | Wiktionary: Latin female given names; Wiktionary: Ancient Greek female given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek |
| western-romangreek-family | Wiktionary: Latin cognomina; Wiktionary: Latin nomina gentilia; Wikidata: family names, language greek |
| eastern-japanese-men | Wikidata: given names, language japanese; japanese-name-generator by sterpe (MIT): male.json |
| eastern-japanese-women | Wikidata: given names, language japanese; japanese-name-generator by sterpe (MIT): female.json |
| eastern-japanese-family | Wikidata: family names, language japanese; japanese-name-generator by sterpe (MIT): surnames.json |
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
| wolfkin-men | our drafts (seeds.mjs); letter chain trained on them and 132 real names of a matching sound (wikt:Old_High_German_male_given_names, wikt:Old_Saxon_male_given_names, wikt:Gaulish_male_given_names, wikt:Gothic_male_given_names); libtcod namegen set "Norse male" (jice_norse.cfg, BSD-3-Clause): 27 kept |
| wolfkin-women | our drafts (seeds.mjs); letter chain trained on them and 7 real names of a matching sound (wikt:Old_High_German_female_given_names) |
| catfolk-men | our drafts (seeds.mjs); letter chain trained on them and 25 real names of a matching sound (wikt:Basque_male_given_names) |
| catfolk-women | our drafts (seeds.mjs); letter chain trained on them and 13 real names of a matching sound (wikt:Basque_female_given_names) |
| elf-men | our drafts (seeds.mjs); letter chain trained on them and 31 real names of a matching sound (wikt:Welsh_male_given_names); libtcod namegen set "Fantasy male" (jice_fantasy.cfg, BSD-3-Clause): 57 kept |
| elf-women | our drafts (seeds.mjs); letter chain trained on them and 58 real names of a matching sound (wikt:Welsh_female_given_names, wikt:Breton_female_given_names, wikt:Cornish_female_given_names); libtcod namegen set "Fantasy female" (jice_fantasy.cfg, BSD-3-Clause): 85 kept |
| dragonkin-men | our drafts (seeds.mjs); letter chain trained on them |
| dragonkin-women | our drafts (seeds.mjs); letter chain trained on them |
| orc-men | our drafts (seeds.mjs); letter chain trained on them |
| orc-women | our drafts (seeds.mjs); letter chain trained on them |
| wolfkin-family | compounds.mjs: 36 prefixes x 30 suffixes |
| elf-family | compounds.mjs: 35 prefixes x 33 suffixes |
| orc-family | compounds.mjs: 34 prefixes x 35 suffixes |
| dragonkin-family | compounds.mjs: 32 prefixes x 24 suffixes |
| catfolk-family | compounds.mjs: CATFOLK_HOUSES, one word each |

**Licences.** Wikidata is CC0 (no conditions). japanese-name-generator is MIT and libtcod BSD-3-Clause: both ask that their
copyright and licence notice ship with the game (the credits lines below, and the notices in the game's licence file). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(`/usr/share/dict`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races. Round 3 traced each of
its lists to the original source (next section) and took the free ones from there.

## Round 3: where Fort of Chains' lists come from

What a licence would ask of a closed commercial Steam game: MIT, BSD and ISC ask only that the notice ship with it; CC BY asks
for credit; CC BY-SA asks for credit and that the list itself, if we share it changed, stays CC BY-SA (it does not reach the
game's code); GPL would make the whole game GPL, which is why Fort of Chains' own files are out. Another game's canon names
(Elder Scrolls, World of Warcraft, Forgotten Realms, Tolkien) stay out whatever the file's licence says.

| Fort of Chains list | Original source | Licence | Usable for us | Why | Free alternative taken |
|---|---|---|---|---|---|
| Norse given names (Vale; men 3,460, women 4,684) | Coats (2019), "Language choice and gender in a Nordic social media corpus", Nordic Journal of Linguistics 42(1). Coats sorted Twitter authors by gender with the given-name lists of the Nordic statistics offices (Statistics Denmark, Norway, Sweden, Finland, Iceland). | The paper is the journal's (Cambridge University Press); no licence found for the name list Fort of Chains copied. The offices publish name statistics as open data (Statistics Norway and Statistics Finland under CC BY 4.0; Sweden, Denmark and Iceland not checked one by one). | **no** | No licence on the list as copied. It is also modern and pan-Nordic (Finnish names, Aamina, Abdi), off our Nordic voice. | Wiktionary Norwegian, Swedish, Danish, Icelandic and Old Norse given names; Wikidata Icelandic and Old Norse given names (CC0). Already our source; round 3 keeps a name only when two sources hold it or an old one does. |
| Norse surnames (Vale and werewolves; 3,000) | No header and no commit note. The content is Finland's common surnames (Aalto, Aaltonen, Korhonen; Abdi, Ahmed among them), which the Digital and Population Data Services Agency publishes as the "Finnish names" dataset on avoindata.fi. | The agency's dataset: CC BY 4.0. | **yes with attribution** | Free, but Finnish is not one of our strands (Nordic means Scandinavian here), so it is not taken. | Wiktionary Norwegian, Swedish and Danish surnames plus Wikidata family names in Norwegian, Swedish and Danish (CC0): taken in round 3. |
| Japanese given names and surnames (Southern Sea; 1,737 / 2,220 / 1,262) | github.com/sterpe/japanese-name-generator, data/names/*.json (the files are copied whole). | MIT ("license": "MIT" in its package.json; no LICENSE file; the data's own origin is not stated). | **yes with attribution** | MIT: keep the copyright and licence notice with the game. Japanese names are facts in any case. | Taken from the original repository, filtered like every list. |
| "Arabic" given names and surnames (Desert; 2,066 / 2,445 / 477) | The header names only the Elder Scrolls lore wiki's Redguard page; the content is a real-world Muslim given-name list (Aabidah, Aabirah) of unstated origin. | Unknown. | **no** | Origin unknown; and most of the names are religious, which D-0823 keeps out. | Not needed: the Southern Persian-style strand comes from Wikidata (CC0). |
| "Fantasy" given names and surnames (Kingdom; 7,667 / 1,548 / 11,348) | github.com/Kroket93/Fantasy-Name-Generator-python-script- and the Elder Scrolls lore wiki (UESP): Imperial and Breton names. | The Kroket93 repository is gone (GitHub 404 on 2026-11-30); its licence cannot be read. UESP: "The content of UESP is licensed freely under the Attribution-ShareAlike 2.5 License"; the names themselves are Bethesda's invented lore. | **no** | One part has no readable licence; the other is another game's canon (stays out whatever the licence). | Our Western strands: Old English, Old French, Middle English, Latin and Ancient Greek names from Wiktionary and Wikidata (CC0). |
| Elf given names (men 3,331, women 2,901) | github.com/LukeMS/lua-namegen data/creatures.cfg, and UESP Altmer, Dunmer and Bosmer names. | lua-namegen: MIT, but its README says the sets are adapted from libtcod and "inspired by" Tolkien, Gygax, fantasynamegenerators.com and others, and its whole-name lists hold Forgotten Realms and Tolkien names (Amlaruil, Symrustar, Theodred). UESP: CC BY-SA 2.5 wiki, Bethesda's names. | **no** | Other games' and books' canon names, whatever the label on the file. | libtcod's "Fantasy" syllable set by Jice, from his game The Cave (BSD-3-Clause): its names compete with our drafts' letter chain and must sound like the drafts; 57 men's and 85 women's names kept. |
| Elf surnames (parts: 119 x 126) | github.com/cmho/belfnames, nelves.rb. | No licence file (all rights reserved by default). Its README: the parts are drawn "from the canonical names of World of Warcraft NPCs and lore characters". | **no** | No licence, and World of Warcraft canon. | Our own prefix and suffix tables (round 2, written for us; nothing to credit). |
| Drow given names and surnames (1,399 / 1,205 / 917) | UESP Dunmer names. | CC BY-SA 2.5 wiki; Bethesda's names. | **no** | Another game's canon. | None needed: our elves are one race. |
| Werewolf given names (men 1,346, women 858) | UESP Nord names. | CC BY-SA 2.5 wiki; Bethesda's names. | **no** | Another game's canon. | libtcod's "Norse" syllable set by Jice (BSD-3-Clause) for wolfkin men: 27 names kept beside our drafts. Its women's set (Jotbava, Hagnava) reads off the voice and is not used. |
| Neko given names and surnames (catfolk; 741 / 695 / 212) | UESP Khajiit names. | CC BY-SA 2.5 wiki; Bethesda's names. | **no** | Another game's canon. | No free set fits the bazaar voice (lua-namegen's "catfolk" set is of unclear origin; libtcod has none). Our drafts stay. |
| Orc given names and surnames (1,106 / 866 / 400) | lua-namegen creatures.cfg and UESP Orc names. | lua-namegen: MIT on its face, but its orc lists are Elder Scrolls Orsimer names (Ghorza, Mogak, Sharamph). UESP: Bethesda's names. | **no** | Another game's canon. | No clean free orc set found (libtcod has none). Our drafts stay; the orc family-name suffixes take six words from libtcod's dwarf surname parts (BSD-3-Clause, Mingos). |
| Lizardkin given names (546 / 551) | UESP Argonian names. | CC BY-SA 2.5 wiki; Bethesda's names. | **no** | Another game's canon. | None needed: no lizard race. |
| Demonkin given names and surnames (271 / 234 / 118) | UESP Dremora and Daedroth names; github.com/bvezilic/DnD-name-generator tiefling lists; tieflingname.com. | UESP: Bethesda's names. DnD-name-generator: Apache-2.0 code, but its README says the names come from the D&D 5e Player's Handbook and Xanathar's Guide (Wizards of the Coast). tieflingname.com: no licence found. | **no** | Other games' canon. | None needed: no demonkin race. |
| Dragonkin given names (parts: 82 x 50 men, 68 x 27 women) | lua-namegen creatures.cfg, "dragon" set. | MIT on its face; the set's parts (Abra, Adastra, Chryso + -bazius, -boros, -vorax) read like a published tabletop dragon-name table, and the repository credits no free original. | **no** | Provenance not traceable to a free original. | No free dragon set fits. Our drafts stay. |
| Demon and angel given names (parts) | lua-namegen (demons); Wikipedia "List of angels in theology" and github.com/alxgiraud/fantasygen dictionaries (angels). | lua-namegen MIT; Wikipedia CC BY-SA 4.0; fantasygen ISC. | **yes with attribution** | Free, but religious names (D-0823, D-0824) and no such race: not taken. | None needed. |
| Kobold given names and surnames (patterns and parts) | fantasynamegenerators.com kobold page; codexnomina.com; lua-namegen. | Fort of Chains quotes the site's policy: "You're free to use names on this site to name anything in any of your own works, assuming they aren't already trademarked by others of course." That covers naming things with names it generates, not copying its part tables; no licence found for those or for codexnomina. | **no** | No licence for the tables. | None needed: no kobold race. |
| Team-name adjectives and nouns | github.com/imsky/wordlists. | MIT. | **yes with attribution** | Free, but not person names: not taken. | None needed. |

## Credits owed (for the game's credits screen)

- Name data from Wikidata (CC0) and Wiktionary (CC BY-SA 4.0).
- Japanese names from japanese-name-generator by sterpe (MIT License). https://github.com/sterpe/japanese-name-generator
- Name syllable sets from libtcod's name generator by Jice and Mingos (BSD 3-Clause License, Copyright (c) 2008-2026, Jice and the libtcod contributors). https://github.com/libtcod/libtcod

## Compound family names

| Race | Prefixes | Suffixes | Pairs | Kept |
|---|---:|---:|---:|---:|
| wolfkin | 36 | 30 | 1080 | 970 |
| elf | 35 | 33 | 1155 | 1054 |
| orc | 34 | 35 | 1190 | 1026 |
| dragonkin | 32 | 24 | 768 | 705 |

Catfolk use one-word trade-house names (125), no compounds.

## Drops by reason (all lists)

| Reason | Names |
|---|---:|
| too long | 15466 |
| off the race's voice | 12449 |
| in one source only | 2725 |
| further from the drafts' sound (a syllable-set name) | 2471 |
| further from the drafts' sound (past the cap) | 2042 |
| reads as the other gender | 1580 |
| hard start | 1320 |
| religious cue | 1315 |
| clumsy (a letter-chain slip) | 952 |
| a woman's form | 921 |
| in two strands | 909 |
| international (an English given name) | 772 |
| an English word | 755 |
| a human name | 718 |
| not of Persian make | 679 |
| reads wrong | 675 |
| both genders | 674 |
| not one plain word | 508 |
| a brand or a place | 442 |
| another game's name (in Fort of Chains' lists) | 387 |
| modern | 365 |
| a Polynesian form of an English or Bible name | 251 |
| famous | 226 |
| a loan spelling | 134 |
| doubled letter at the join | 131 |
| reads as a family name | 130 |
| not a Polynesian sound | 108 |
| banned pair | 105 |
| a neighbouring language's name | 87 |
| consonant pile at the join | 42 |
| a place or a famous name | 24 |
| too short | 15 |
| vowels run together | 10 |
| says it twice | 8 |
| another list has it | 1 |

Per list, with six examples of each reason: `drops.json`. "Too long" and "off the race's voice" are mostly the letter chain's
own rejects for the five non-human races (it writes about eight candidates per kept name; the 500 closest to our drafts' sound
are kept, and "further from the drafts' sound" counts the rest).
