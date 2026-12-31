# E-0418: the name lists (round 5: about 1,000 or more per race and gender; the non-human races made in the game)

> **Round 6 changed these lists (31 December 2026, D-1103 point 4200): the counts below are round 5's. What changed: `../README.md` "Round 6".** The island group is gone; desert and Mediterranean are new.

Built by `scripts/build-lists.mjs` (filters in `scripts/filters.mjs`, non-human drafts in `scripts/seeds.mjs`, family-name parts in
`scripts/compounds.mjs`) from sources fetched by `scripts/fetch-wikidata.mjs`, `scripts/wikt.mjs`, `scripts/fetch-r3.mjs` and `scripts/fetch-r4.mjs` into
`raw/` (not committed). One JSON array of names per file. The dealing rules and the rebuild steps: `../names-spec.md`.

**65,356 names in all.** Every name passed the round-1 filters; the drops are counted below.

## Per race (what a game deals from; the human races' strands together)

| Race | Men | Women | Family |
|---|---:|---:|---:|
| northern | 1,983 | 1,399 | 7,977 |
| western | 1,758 | 1,252 | 3,252 |
| eastern | 9,031 | 5,347 | 12,239 |
| southern | 667 | 506 | 4,309 |
| wolfkin | 1,112 | 1,131 | 970 |
| catfolk | 1,137 | 1,126 | 261 |
| elf | 1,288 | 1,257 | 1,054 |
| dragonkin | 1,143 | 1,141 | 705 |
| orc | 1,143 | 1,142 | 1,026 |

The designer asked for about 1,000 given names per race and gender (D-1103 point 747). Round 5 (point 762, "for southern names, yes let
common names"): the Persian-style strand keeps the common Persian given names of Arabic origin that carry no religious cue (Kamal,
Jamal, Karim, Leila); devotional names (the Prophet's family, the Imams, God's names, saints and prophets) stay out. Southern now holds
667 men's and 506 women's given names, its three strands together: still short of 1,000. Every given name
an Iranian citizen bears on Wikidata was tried (one bearer enough); a name only one citizen bears and no other source holds was mostly a
foreigner's (Hakob, Vasile, Cuyler) and stays out. The free sources hold no more names of Persian, Polynesian and island make.

**The five non-human races are made in the game** (round 5, points 762-763: "endless variety better"). Their lists here are what the
build's own run of the generator kept, a sample of the voice; the game makes its names at deal time from `generators.json` (the
drafts and training names of the letter chain, lua-namegen's filtered parts for dragonkin and orcs, the elf compound tables, the
compound family tables, each source's share), through the same filters, with no other-games blocklist (point 763).

## Counts

| List | Men | Women | Family |
|---|---:|---:|---:|
| northern nordic | 1512 | 953 | 2691 |
| northern slavic | 471 | 446 | 5286 |
| western castle | 774 | 251 | 2127 |
| western romangreek | 984 | 1001 | 1125 |
| eastern japanese | 2882 | 1643 | 11864 |
| eastern chinese | 3412 | 3117 | 282 |
| eastern korean | 2737 | 587 | 93 |
| southern persian | 247 | 178 | 916 |
| southern polynesian | 58 | 90 | 228 |
| southern island | 362 | 238 | 3165 |
| wolfkin | 1112 | 1131 | 970 |
| catfolk | 1137 | 1126 | 261 |
| elf | 1288 | 1257 | 1054 |
| dragonkin | 1143 | 1141 | 705 |
| orc | 1143 | 1142 | 1026 |

File names: `<race>-<strand>-{men,women,family}.json` for the human races, `<race>-{men,women,family}.json` for the other five.
`compound-tables.json` holds the prefix and suffix tables, their banned pairs and their counts.

## Sources

| List | Sources |
|---|---|
| northern-nordic-men | Wiktionary: Norwegian male given names; Wiktionary: Swedish male given names; Wiktionary: Danish male given names; Wiktionary: Icelandic male given names; Wikidata: given names, language icelandic; Wikidata: given names, language norwegian; Wikidata: given names, language swedish; Wikidata: given names, language danish; Wikidata: given names, language faroese |
| northern-nordic-women | Wiktionary: Norwegian female given names; Wiktionary: Swedish female given names; Wiktionary: Danish female given names; Wiktionary: Icelandic female given names; Wikidata: given names, language icelandic; Wikidata: given names, language norwegian; Wikidata: given names, language swedish; Wikidata: given names, language danish; Wikidata: given names, language faroese |
| northern-nordic-family | Wiktionary: Norwegian surnames; Wiktionary: Swedish surnames; Wiktionary: Danish surnames; Wikidata: family names, language norwegian; Wikidata: family names, language swedish; Wikidata: family names, language danish |
| northern-slavic-men | Wiktionary: Polish male given names; Wiktionary: Czech male given names; Wiktionary: Slovak male given names; Wiktionary: Slovene male given names; Wiktionary: Serbo Croatian male given names; Wiktionary: Russian male given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian; Wikidata: given names, language polish; Wikidata: given names, language czech; Wikidata: given names, language slovak; Wikidata: given names, language slovene; Wikidata: given names, language serbian; Wikidata: given names, language croatian; Wikidata: given names, language serbocroatian; Wikidata: given names, language macedonian |
| northern-slavic-women | Wiktionary: Polish female given names; Wiktionary: Czech female given names; Wiktionary: Slovak female given names; Wiktionary: Slovene female given names; Wiktionary: Serbo Croatian female given names; Wiktionary: Russian female given names; Wikidata: given names, language russian; Wikidata: given names, language ukrainian; Wikidata: given names, language bulgarian; Wikidata: given names, language belarusian; Wikidata: given names, language polish; Wikidata: given names, language czech; Wikidata: given names, language slovak; Wikidata: given names, language slovene; Wikidata: given names, language serbian; Wikidata: given names, language croatian; Wikidata: given names, language serbocroatian; Wikidata: given names, language macedonian |
| northern-slavic-family | Wiktionary: Polish surnames (random 3000); Wiktionary: Czech surnames (random 2500); Wiktionary: Slovene surnames; Wiktionary: Serbo Croatian surnames; Wiktionary: Russian surnames |
| western-castle-men | Wiktionary: Old English male given names; Wiktionary: Old French male given names; Wiktionary: Middle English male given names; Wiktionary: English male given names from Germanic languages; Wiktionary: English male given names from Old English; Wikidata: given names, language oldenglish |
| western-castle-women | Wiktionary: Old English female given names; Wiktionary: Old French female given names; Wiktionary: Middle English female given names; Wiktionary: English female given names from Germanic languages; Wiktionary: English female given names from Old English; Wikidata: given names, language oldenglish; Wikidata: given names, language oldfrench; Wikidata: given names, language anglonorman; Wikidata: given names, language middleenglish; Wikidata: given names of medieval people (born before 1450) of the castle lands |
| western-castle-family | Wiktionary: English surnames from Old English; Wiktionary: English surnames from Middle English; Wiktionary: English surnames from Old French; Wiktionary: English surnames from Norman |
| western-romangreek-men | Wiktionary: Latin male given names; Wiktionary: Ancient Greek male given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek |
| western-romangreek-women | Wiktionary: Latin female given names; Wiktionary: Ancient Greek female given names; Wikidata: given names, language latin; Wikidata: given names, language ancientgreek; built: the feminine of each Latin nomen (Julius: Julia); built: the feminine diminutive forms of Latin cognomina (Paulina, Marcella); Wikidata: people of the old rome states (first word of the name); Wikidata: people of the old greece states (first word of the name) |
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
| southern-persian-men | Wikidata: given names, language persian; Wikidata: given names, language tajik; Wikidata: given names, language kurdish; cit:iran:m:1; Wikidata: given names, language pashto; Wikidata: given names, language dari; Wikidata: given names, language ossetian; Wikidata: given names, language middlepersian; Wikidata: given names, language oldpersian; Wikidata: given names, language parthian; Wikidata: given names, language sogdian; Wikidata: given names, language avestan; Wikidata: given names borne by citizens of afghanistan; Wikidata: given names borne by citizens of tajikistan; Wikidata: given names borne by citizens of ethpersian; Wikidata: people of the old persia states (first word of the name); Wiktionary: Tajik male given names; Wiktionary: Pashto male given names; Wiktionary: Northern Kurdish male given names; Wiktionary: Central Kurdish male given names; Wiktionary: Old Persian male given names; Wiktionary: Middle Persian male given names; Wiktionary: Parthian male given names; Wiktionary: Bactrian male given names; Wiktionary: Avestan male given names; Wiktionary: Persian male given names |
| southern-persian-women | Wikidata: given names, language persian; Wikidata: given names, language tajik; Wikidata: given names, language kurdish; cit:iran:f:1; Wikidata: given names, language pashto; Wikidata: given names, language dari; Wikidata: given names, language ossetian; Wikidata: given names, language middlepersian; Wikidata: given names, language oldpersian; Wikidata: given names, language parthian; Wikidata: given names, language sogdian; Wikidata: given names, language avestan; Wikidata: given names borne by citizens of afghanistan; Wikidata: given names borne by citizens of tajikistan; Wikidata: given names borne by citizens of ethpersian; Wikidata: people of the old persia states (first word of the name); Wiktionary: Tajik female given names; Wiktionary: Pashto female given names; Wiktionary: Northern Kurdish female given names; Wiktionary: Central Kurdish female given names; Wiktionary: Old Persian female given names; Wiktionary: Avestan female given names; Wiktionary: Persian female given names |
| southern-persian-family | Wikidata: family names, language persian; Wikidata: family names of citizens of iran |
| southern-polynesian-men | Wiktionary: Hawaiian male given names; Wikidata: given names, language hawaiian; Wikidata: given names, language maori; Wikidata: given names, language samoan; Wikidata: given names, language tongan; Wikidata: given names borne by citizens of samoa; Wikidata: given names borne by citizens of tonga; Wikidata: given names borne by citizens of tuvalu; Wikidata: given names borne by citizens of cookislands; Wikidata: given names, language tahitian; Wikidata: given names, language niuean; Wikidata: given names, language tokelauan; Wikidata: given names, language tuvaluan; Wikidata: given names, language marquesan; Wikidata: given names borne by citizens of frenchpolynesia; Wikidata: given names borne by citizens of niue; Wikidata: given names borne by citizens of tokelau; Wikidata: given names borne by citizens of ethpolynesian; Wikidata: people of the old polynesia states (first word of the name); Wiktionary: Samoan male given names; Wiktionary: Tongan male given names; Wiktionary: Rarotongan male given names; Wiktionary: Tokelauan male given names |
| southern-polynesian-women | Wiktionary: Hawaiian female given names; Wikidata: given names, language hawaiian; Wikidata: given names, language maori; Wikidata: given names, language samoan; Wikidata: given names, language tongan; Wikidata: given names borne by citizens of samoa; Wikidata: given names borne by citizens of tonga; Wikidata: given names borne by citizens of tuvalu; Wikidata: given names borne by citizens of cookislands; Wikidata: given names, language tahitian; Wikidata: given names, language niuean; Wikidata: given names, language tokelauan; Wikidata: given names, language tuvaluan; Wikidata: given names, language marquesan; Wikidata: given names borne by citizens of frenchpolynesia; Wikidata: given names borne by citizens of niue; Wikidata: given names borne by citizens of tokelau; Wikidata: given names borne by citizens of ethpolynesian; Wikidata: people of the old polynesia states (first word of the name); Wiktionary: Samoan female given names; Wiktionary: Rarotongan female given names |
| southern-polynesian-family | Wiktionary: Hawaiian surnames; Wikidata: family names of citizens of samoa; Wikidata: family names of citizens of tonga; Wikidata: family names of citizens of tuvalu; Wikidata: family names of citizens of cookislands |
| southern-island-men | Wikidata: given names, language indonesian; Wikidata: given names, language javanese; Wikidata: given names, language sundanese; Wikidata: given names, language balinese; Wikidata: given names, language malay; Wikidata: given names, language tagalog; Wikidata: given names, language filipino; Wikidata: given names, language cebuano; Wikidata: given names, language ilocano; Wikidata: given names, language tobabatak; Wikidata: given names, language minangkabau; Wikidata: given names borne by citizens of indonesia; Wikidata: given names borne by citizens of philippines; Wikidata: given names borne by citizens of ethisland; Wiktionary: Indonesian male given names; Wiktionary: Javanese male given names; Wiktionary: Malay male given names; Wiktionary: Tagalog male given names; Wiktionary: Cebuano male given names |
| southern-island-women | Wikidata: given names, language indonesian; Wikidata: given names, language javanese; Wikidata: given names, language sundanese; Wikidata: given names, language balinese; Wikidata: given names, language malay; Wikidata: given names, language tagalog; Wikidata: given names, language filipino; Wikidata: given names, language cebuano; Wikidata: given names, language ilocano; Wikidata: given names, language tobabatak; Wikidata: given names, language minangkabau; Wikidata: given names borne by citizens of indonesia; Wikidata: given names borne by citizens of philippines; Wikidata: given names borne by citizens of ethisland; Wiktionary: Indonesian female given names; Wiktionary: Javanese female given names; Wiktionary: Malay female given names; Wiktionary: Tagalog female given names; Wiktionary: Cebuano female given names |
| southern-island-family | Wiktionary: Indonesian surnames; Wiktionary: Tagalog surnames; Wiktionary: Cebuano surnames; Wiktionary: Ilocano surnames; Wikidata: family names, language indonesian; Wikidata: family names, language tobabatak; Wikidata: family names, language tagalog; Wikidata: family names, language filipino; Wikidata: family names of citizens of indonesia; Wikidata: family names of citizens of philippines; Wikidata: family names of citizens of ethisland |
| wolfkin-men | our drafts (seeds.mjs); 172 real names taken as they are (wikt:Old_Norse_male_given_names, wd:given-oldnorse:m, wikt:Gothic_male_given_names, wd:given-gothic:m, wikt:Old_High_German_male_given_names, wd:given-oldhighgerman:m); libtcod namegen set "Norse male" (jice_norse.cfg, BSD-3-Clause): 1 kept; letter chain trained on our drafts and 701 real names of the race's base (wikt:Old_Norse_male_given_names, wd:given-oldnorse:m, wikt:Gothic_male_given_names, wd:given-gothic:m, wikt:Old_High_German_male_given_names, wd:given-oldhighgerman:m, wikt:Old_English_male_given_names, wd:given-oldenglish:m) |
| wolfkin-women | our drafts (seeds.mjs); 12 real names taken as they are (wikt:Old_Norse_female_given_names, wd:given-oldnorse:f, wikt:Gothic_female_given_names, wd:given-gothic:f, wikt:Old_High_German_female_given_names, wd:given-oldhighgerman:f); letter chain trained on our drafts and 117 real names of the race's base (wikt:Old_Norse_female_given_names, wd:given-oldnorse:f, wikt:Gothic_female_given_names, wd:given-gothic:f, wikt:Old_High_German_female_given_names, wd:given-oldhighgerman:f, wikt:Old_English_female_given_names, wd:given-oldenglish:f) |
| catfolk-men | our drafts (seeds.mjs); letter chain trained on our drafts and 233 real names of the race's base (wikt:Basque_male_given_names, wd:given-egyptian:m, hist:egypt:m) |
| catfolk-women | our drafts (seeds.mjs); letter chain trained on our drafts and 68 real names of the race's base (wikt:Basque_female_given_names, wd:given-egyptian:f, hist:egypt:f) |
| elf-men | our drafts (seeds.mjs); libtcod namegen set "Fantasy male" (jice_fantasy.cfg, BSD-3-Clause): 20 kept; letter chain trained on our drafts and 495 real names of the race's base (wikt:Welsh_male_given_names, wikt:Breton_male_given_names, wikt:Old_Irish_male_given_names, wd:given-oldirish:m, wikt:Scottish_Gaelic_male_given_names, wd:given-scottishgaelic:m, hist:gael:m); 214 word compounds (compounds.mjs ELF_GIVEN: 19 x 14) |
| elf-women | our drafts (seeds.mjs); libtcod namegen set "Fantasy female" (jice_fantasy.cfg, BSD-3-Clause): 9 kept; letter chain trained on our drafts and 246 real names of the race's base (wikt:Welsh_female_given_names, wikt:Breton_female_given_names, wikt:Cornish_female_given_names, wikt:Old_Irish_female_given_names, wd:given-oldirish:f, wikt:Scottish_Gaelic_female_given_names, wd:given-scottishgaelic:f, hist:gael:f); 187 word compounds (compounds.mjs ELF_GIVEN: 19 x 14) |
| dragonkin-men | our drafts (seeds.mjs); lua-namegen syllable grammars (MIT) "dragon male", every join made once: 127 kept; letter chain trained on our drafts and 19 real names of the race's base (wd:given-akkadian:m, wd:given-sumerian:m, wd:given-hittite:m, wd:given-elamite:m, hist:neareast:m) |
| dragonkin-women | our drafts (seeds.mjs); lua-namegen syllable grammars (MIT) "dragon female", every join made once: 19 kept; letter chain trained on our drafts and 5 real names of the race's base (wd:given-akkadian:f, wd:given-sumerian:f, wd:given-hittite:f, wd:given-elamite:f, hist:neareast:f) |
| orc-men | our drafts (seeds.mjs); lua-namegen syllable grammars (MIT) "orc male 2", "ogre male", "goblin male", "hobgoblin male", every join made once: 767 kept; letter chain trained on our drafts |
| orc-women | our drafts (seeds.mjs); lua-namegen syllable grammars (MIT) "orc female 2", "ogre female", "goblin female", "hobgoblin female", every join made once: 767 kept; letter chain trained on our drafts |
| wolfkin-family | compounds.mjs: 36 prefixes x 30 suffixes |
| elf-family | compounds.mjs: 35 prefixes x 33 suffixes |
| orc-family | compounds.mjs: 34 prefixes x 35 suffixes |
| dragonkin-family | compounds.mjs: 32 prefixes x 24 suffixes |
| catfolk-family | compounds.mjs: CATFOLK_HOUSES, one word each |

**Licences.** Wikidata is CC0 (no conditions). japanese-name-generator and lua-namegen (round 4: dragonkin and orc syllable grammars) are MIT and libtcod BSD-3-Clause: all three ask that their
copyright and licence notice ship with the game (the credits lines below, and the notices in the game's licence file). Wiktionary's text is CC BY-SA 4.0; only category titles were taken, and a person's
name is a fact, not a work, so the names carry no licence; Wiktionary is credited here anyway. The dictionary word lists
(`/usr/share/dict`, SCOWL) only filter. **Fort of Chains' lists are not in any file here** (GPLv3, and much of them Elder Scrolls
names): they served as a guide, and as a blocklist that keeps their invented names out of our five races. Round 3 traced each of
its lists to the original source (next section) and took the free ones from there.

## Round 4: each race's base (D-1103 points 748, 750; the designer may override)

| Race | Base | How it is used | Licence |
|---|---|---|---|
| Southern human | three strands: Persian-style, Polynesian-style, Island-style (new: Indonesian peoples, Malay, Filipino native names) | real names, filtered | Wikidata CC0; Wiktionary titles |
| Wolfkin | the old Germanic north: Old Norse, Gothic, Old High German, Old English | archaic Old Norse, Gothic and Old High German names taken whole when they fit the voice; all four train the letter chain. Northern humans keep the later, common Nordic names; the strands never share a name, and the family name tells the race (Frostpelt against Lund) | Wiktionary titles; Wikidata CC0 |
| Catfolk | Basque and Ancient Egyptian | letter-chain training only (Wikidata's people of ancient Egypt, by their usual English names) | Wiktionary titles; Wikidata CC0 |
| Elf | Welsh, Breton, Cornish, Old Irish, Scottish Gaelic; and about one name in five a word compound (Quickstag, Clearvine) from tables apart from the family parts | letter-chain training; compounds joined once and checked like the family compounds | Wiktionary titles; Wikidata CC0; our tables |
| Dragonkin | lua-namegen's "dragon" syllables (Fort of Chains' way), and the ancient Near East (Akkadian, Sumerian, Hittite, Elamite) | every prefix-suffix join once, filtered, at most two names in three; Near Eastern names train the letter chain | lua-namegen: MIT, Copyright (c) 2017 Lucas Siqueira |
| Orc | lua-namegen's orc, ogre, goblin and hobgoblin part grammars; no real people (mapping a real people to orcs reads as a slur) | every join once, filtered (no part that is an English word, no Elder Scrolls name: the Fort of Chains blocklist), at most two names in three; harsher sound: a, o, u over e and i | lua-namegen: MIT |

Never read from lua-namegen: its whole-name orc lists ("orc male", "orc female", "orc surname": Elder Scrolls Orsimer names) and
every set whose comment cites fantasynamegenerators.com (catfolk, ifrit, kobold, oread, ratfolk, tengu and the like).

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
| Orc given names and surnames (1,106 / 866 / 400) | lua-namegen creatures.cfg and UESP Orc names. | lua-namegen: MIT on its face, but its orc lists are Elder Scrolls Orsimer names (Ghorza, Mogak, Sharamph). UESP: Bethesda's names. | **the whole-name lists: no; the part grammars: yes (round 4)** | The whole-name sets ("orc male", "orc female", "orc surname") are Elder Scrolls canon. The part grammars ("orc male 2", "orc female 2"; goblin, hobgoblin and ogre) are MIT under Lucas Siqueira's copyright and name no other source. | Round 4 (D-1103 point 750, the designer: "why cant we do similar?"): lua-namegen's orc, ogre, goblin and hobgoblin part grammars, every join made once, filtered (a part that is an English word, crude parts, the orc voice, the Fort of Chains blocklist), beside our drafts. Sets whose comment cites fantasynamegenerators.com are not read. The orc family-name suffixes take six words from libtcod's dwarf surname parts (BSD-3-Clause, Mingos). |
| Lizardkin given names (546 / 551) | UESP Argonian names. | CC BY-SA 2.5 wiki; Bethesda's names. | **no** | Another game's canon. | None needed: no lizard race. |
| Demonkin given names and surnames (271 / 234 / 118) | UESP Dremora and Daedroth names; github.com/bvezilic/DnD-name-generator tiefling lists; tieflingname.com. | UESP: Bethesda's names. DnD-name-generator: Apache-2.0 code, but its README says the names come from the D&D 5e Player's Handbook and Xanathar's Guide (Wizards of the Coast). tieflingname.com: no licence found. | **no** | Other games' canon. | None needed: no demonkin race. |
| Dragonkin given names (parts: 82 x 50 men, 68 x 27 women) | lua-namegen creatures.cfg, "dragon" set. | MIT on its face; the set's parts (Abra, Adastra, Chryso + -bazius, -boros, -vorax) read like a published tabletop dragon-name table, and the repository credits no free original. | **yes (round 4, the designer's call)** | MIT under Lucas Siqueira's copyright. Round 3 suspected a tabletop origin it could not trace; the designer accepts that (D-1103 point 750: "made up syllables sounds good, just copy fort of chains"). | Round 4: taken from lua-namegen itself (not from Fort of Chains' GPL copy): every prefix-suffix join made once, filtered, kept in the dragonkin voice, beside our drafts. |
| Demon and angel given names (parts) | lua-namegen (demons); Wikipedia "List of angels in theology" and github.com/alxgiraud/fantasygen dictionaries (angels). | lua-namegen MIT; Wikipedia CC BY-SA 4.0; fantasygen ISC. | **yes with attribution** | Free, but religious names (D-0823, D-0824) and no such race: not taken. | None needed. |
| Kobold given names and surnames (patterns and parts) | fantasynamegenerators.com kobold page; codexnomina.com; lua-namegen. | Fort of Chains quotes the site's policy: "You're free to use names on this site to name anything in any of your own works, assuming they aren't already trademarked by others of course." That covers naming things with names it generates, not copying its part tables; no licence found for those or for codexnomina. | **no** | No licence for the tables. | None needed: no kobold race. |
| Team-name adjectives and nouns | github.com/imsky/wordlists. | MIT. | **yes with attribution** | Free, but not person names: not taken. | None needed. |

## Credits owed (for the game's credits screen)

- Name data from Wikidata (CC0) and Wiktionary (CC BY-SA 4.0).
- Japanese names from japanese-name-generator by sterpe (MIT License). https://github.com/sterpe/japanese-name-generator
- Name syllable sets from libtcod's name generator by Jice and Mingos (BSD 3-Clause License, Copyright (c) 2008-2026, Jice and the libtcod contributors). https://github.com/libtcod/libtcod
- Dragonkin and orc name syllables from LuaNameGen by Lucas Siqueira (MIT License, Copyright (c) 2017 Lucas Siqueira). https://github.com/LukeMS/lua-namegen

## Compound family names

| Race | Prefixes | Suffixes | Pairs | Kept |
|---|---:|---:|---:|---:|
| wolfkin | 36 | 30 | 1080 | 970 |
| elf | 35 | 33 | 1155 | 1054 |
| orc | 34 | 35 | 1190 | 1026 |
| dragonkin | 32 | 24 | 768 | 705 |

Catfolk use one-word trade-house names (261), no compounds.

## Drops by reason (all lists)

| Reason | Names |
|---|---:|
| off the race's voice | 116024 |
| too long | 95586 |
| further from the drafts' sound (past the cap) | 34871 |
| a grammar join past the two-in-three share | 18420 |
| clumsy (a letter-chain slip) | 15232 |
| a human name | 4599 |
| reads as the other gender | 4213 |
| reads wrong | 3998 |
| hard start | 3325 |
| in one source only | 2896 |
| further from the drafts' sound (a syllable-set name) | 2637 |
| religious cue | 2506 |
| not an island sound | 2215 |
| international (an English given name) | 2119 |
| not of island make | 1951 |
| an English word | 1646 |
| not one plain word | 1579 |
| in two strands | 1192 |
| a Spanish or English form (Filipino) | 1135 |
| a woman's form | 921 |
| both genders | 860 |
| modern | 775 |
| a brand or a place | 765 |
| clumsy (a chunk said twice) | 730 |
| not of Persian make | 722 |
| a neighbouring language's name | 360 |
| famous | 330 |
| a foreign name (European, Arabic or Hebrew) | 327 |
| a Polynesian form of an English or Bible name | 292 |
| a foreign form | 222 |
| doubled letter at the join | 148 |
| not a Polynesian sound | 145 |
| a Spanish form | 139 |
| a loan spelling | 132 |
| banned pair | 132 |
| reads as a family name | 130 |
| a Greek or Latin rendering | 69 |
| a place or a famous name | 65 |
| a pet form said twice | 58 |
| consonant pile at the join | 42 |
| vowels run together | 40 |
| too short | 39 |
| not of the strand | 13 |
| says it twice | 8 |
| another list has it | 1 |

Per list, with six examples of each reason: `drops.json`. "Too long" and "off the race's voice" are mostly the letter chain's
own rejects for the five non-human races (it writes about eight candidates per kept name; round 4 keeps the 1,150 closest to our
drafts' sound per race and gender, and "further from the drafts' sound" counts the rest).
