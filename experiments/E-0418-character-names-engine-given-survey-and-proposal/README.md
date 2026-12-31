---
id: E-0418
title: Character names engine-given: survey and proposal
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How do the best management games name their characters, and what engine-given name system should v5 use so that the AI never writes a name?
verdict: Round 6 (v6, point 4200) - Southern 1,781 men and 1,130 women with desert and Mediterranean names, Wolfkin men about 1,170; accepted, in v6's plan (point 4210). Round 5 built into v5 (D-1186): names engine-dealt, the five non-human races generated in the game with no other-games blocklist (points 762-763), Southern's Persian-style strand takes common non-religious names of Arabic origin (Southern now 667 men, 506 women, still short of 1,000), quiet epithets. Round 4 drafted, awaiting designer review (points 747-750). Every race but Southern holds 1,000 or more given names per gender (65,943 names, free sources only); Southern humans hold 610 men and 470 women because the free sources hold no more of Persian, Polynesian and island make once the filters apply (a letter chain on their real names is the way to 1,000, left for the designer). New Island-style Southern strand; each non-human race has a real-language base (wolfkin the archaic Norse north, apart from Northern humans; catfolk Basque and Ancient Egyptian; elves Celtic plus word compounds; dragonkin and orcs lua-namegen syllable joins, MIT). Round 3: the final design, every Fort of Chains list traced to its source; rules in names-spec.md.
decisions: [D-1186]
commit: 30963864f
---

## Question

The designer (D-1103 point 730, verbatim): "i want u to in the background design names. in particular, names should be engine-given not ai-given". Point 731: "do design name system. i think fort of chains did it best. pls review others too, then ocne you feel you have a good system propose." FT-053 is the todo.

What would change the plan: a game whose names come from the AI or from free syllable joins and still read well (none found), or a settled ruling that the AI keeps naming something (found: foes and bosses, points 136, 273, 479; carried as a question).

## Setup

- **Fort of Chains, source read.** `git clone --depth 1 https://gitgud.io/darkofocdarko/fort-of-chains.git` (the old `foc` repo now only points there). Read: `src/scripts/names/` (every list file and `namegen.js`), `classes/unit/aaa_unit.js` (name fields), `classes/unit/pool/unitpool.js` (where a unit is named), `classes/cost/actor/{GenName,Nickname,FirstName,Surname}.js` (quest effects on names), `classes/title/` and `project/twee/initvars/title.twee` (titles), `project/twee/loop/roster/unit_op.twee` (the rename screen). List sizes counted by quoted entries per file.
- **Other games:** web search and wiki pages where they loaded (sources below); the rest from knowledge of the games, marked so.
- **airaider, read before designing:** `v5/src/engine/text/index.ts` (FIRST, LAST, PEOPLE_NAMES, `fallbackName`), `v5/src/engine/text/ai.ts` (recruit request and reply), `v5/src/ai/prompts/recruit.ts`, `v5/src/ai/prompts/quest.ts`, `v5/src/engine/text/atoms.ts` (INITIALS, BOSS_WORDS), `v5/src/engine/relations/kin.ts`, `v5/src/engine/factions/deals.ts` and `data/factions.ts`, `v5/src/engine/data/foes.ts` and `foes.json`, `docs/design/enemy-concepts.artifact.html`; decisions D-0251, D-0614, D-0817, D-0818, D-0820, D-0823, D-0824, D-0834, D-0836, D-1121, D-1103 points 102, 136, 165, 273, 413-421, 448-449, 478-479, 729-731; v3's GENERATION_FLOW section 4b and IMPL_NOTES #89 and #348.

## Result

### Fort of Chains (source read)

- **How a name is dealt.** `generateUnitName(traits)` picks a name set by the unit's subrace, then one whole given name by gender and one whole surname, uniformly at random (`setup.rng.choice`). The unit stores `first_name`, `surname`, `name` (both) and `nickname`. The nickname starts as the given name and is what the game's text shows.
- **16 subraces, 15 name sets.** The four human regions each have their own real-world-flavoured set: Kingdom = "fantasy" (Imperial and Breton names from the Elder Scrolls lore wiki plus a generic generator), Vale = Norse given names with Finnish surnames, Desert = Arabic, Southern Sea = Japanese. Then elf (fairies share it), drow, neko (tigerkin share it), werewolf (own given names, Norse surnames), orc, demonkin, lizardkin, kobold, dragonkin, demon, angel.
- **List sizes (entries counted).** Huge for the big sets: Norse 3,460 men, 4,684 women, 3,000 surnames; fantasy 7,667 men, 1,548 women, 11,348 surnames; elf 3,331 / 2,901; Japanese 1,737 / 2,220 / 1,262; Arabic 2,066 / 2,445 / 477; drow 1,399 / 1,205 / 917; orc 1,106 / 866 / 400; werewolf 1,346 / 858; neko 741 / 695 / 212; lizardkin 546 / 551; demonkin 271 / 234 / 118.
- **Some races are syllable joins.** Angel, demon, dragonkin and kobold given names, and the elf and kobold surnames, are built from two part-lists ("Abra" + "boros"; "Moon" + "whisper").
- **Some races have no surname.** Lizardkin (Argonian-style "Ajum-Kajin"), dragonkin, demon and angel names are one word.
- **Sources are scraped.** Header comments cite the Elder Scrolls lore wiki (UESP), fantasynamegenerators.com, lua-namegen, a Japanese name generator, Wikipedia's list of angels. The Norse surname list is modern Finnish surnames and holds "Ahmed" and "Abdi".
- **No repeat check.** The function's comment says "a random (unique) name", but nothing checks. With 3,460 names, a 30-unit company shares a given name about 13% of the time; full names practically never.
- **Renaming.** The roster's "change name" screen edits only the nickname (a text box). Quest effects can set the given name (`FirstName`), the surname, the nickname, or re-deal a whole new name from traits (`GenName`, used when a unit's race changes); the unit's history records "changed name from X to Y".
- **Titles, kept apart from the name.** 106 titles, almost all granted by quest outcomes ("Brothel Owner", "Ex-Slave", "Fallen Angel", "Aspect of Wisdom", "Valuable (5000)"). Each has a description line, a slave value and skill bonuses; some are negative. A unit keeps every title it earns, but only 2 assigned ones (`TITLE_MAX_ASSIGNED = 2`) plus its latest positive and latest negative give bonuses. Titles show on the unit card, not inside the name.
- **Team names** for its quest teams: "Team" + adjective + noun from two big word lists ("Team Crimson Albatross").
- **What it does best:** a name tells the race at a glance; whole names, never AI; the player-editable nickname is the short name everyone sees; titles are earned facts with a line of their own. **Weak:** unvetted scraped lists (junk and other games' famous names), syllable joins, no repeat check, titles that mostly read as quest receipts.

### Our own history (carried rulings)

- **v3 section 4b (designer 2026-06-12):** the engine names every character; the AI is handed names. **2026-07-12, "Fort-of-Chains calibrated": no syllable or part tables** ("Branbert", "Pelllion" read as mad-libs); whole names from large curated pools, every name vetted. v3 built 700/700 human, 500 elf, 400/350 wolf, 300/300 lizard names filtered from Fort of Chains' corpora, with filters: one word, length, the name's ending must read its gender in English (the female corpus leaked Latin "-us" men), a modern blocklist (Bob, Olivia), a famous blocklist (Agamemnon, "Balgruuf" from Skyrim, Sulla), an embedded-English-word filter ("Celelruin" reads "ruin"), at most two leading consonants ("Wlveva").
- **v3 IMPL_NOTES #89:** a quest character dealt the same name as a roster merc broke a whole saga; names must be unique across everyone in the game.
- **D-0251 (designer):** merc names from the engine's lists, never the AI ("AI isnt creative at it"). Not built: today the recruit call still writes the given name, from a dealt opening ("Ka", "Bri"; `INITIALS`).
- **D-0614 (designer):** about half the greetings say the name; the name is dealt.
- **D-0817 to D-0836:** four human races; names follow each: Northern (Nordic and Slavic), Western (castle, Roman and Greek; D-0834), Eastern (Japanese, Chinese, Korean), Southern (Persian-style and Polynesian-style). **No religious names** (D-0823, D-0824). D-0836: today's stand-in lists are 12 men, 12 women and 8-11 surnames per human race; the five other races share 25 given names and 16 surnames.
- **D-1103 points 448-449 (designer):** kin; a newcomer takes the family's name, so a family name already means kin in the code.
- **D-1103 points 136, 273, 479 (designer):** the AI names the whole set of foes after the engine deals them; boss titles are stand-ins "they get replaced by ai though"; bosses "named from the premise". **This conflicts with point 730** and is the first question for the designer.
- **D-1103 point 165 (designer):** "AI will name merc ability as before"; foe abilities unnamed. Ability and relic names are item names, outside this system.
- **D-1103 points 413-421:** the nine factions and their leaders' titles (Jarl, King, Empress, Prince of the Isles, Chieftain, Bazaar Master, Elder, Hoardlord, Warchief); envoys are named by the AI today, with an engine fallback.
- **E-0013, findings:** left free, a cheap model named 8 of 21 bosses "Mother"; dealt words fixed it.

### The survey (one line each)

| Game | What it does well | What it does badly |
|---|---|---|
| **Fort of Chains** | Whole names per subrace and gender; race readable from the name; editable nickname; earned titles apart from the name. | Scraped, unvetted lists; syllable joins; no repeat check. |
| **RimWorld** | First, nickname and last name; the nickname is the shown name and the one thing the player edits; tribal pawns get one-word tribal names; many names come from a curated bank including backer-made characters. | Name and culture rarely tie to anything else. (Wiki and mod pages; rest from play.) |
| **Dwarf Fortress** | Names come from the game's languages, so every name has a meaning ("Urist Clashedpulled"); places and artifacts use the same words. | Long translated surnames are funny once and noise after; the rule is heavy for us. (From play.) |
| **Crusader Kings III** | Culture name lists; dynasties carry the family; 200+ earned epithets from events, decisions, perk trees and secrets ("the Brave", "the Scholar", "the Cannibal"); the epithet is the story. | Many are chance rolls with no warning, and some insult a ruler the player liked. (Dev diary, guide.) |
| **Battle Brothers** | Plain medieval names; each background carries its own titles ("the Butcher" style); the player edits name and title; players rename veterans after deeds. | Titles come from where a brother started, not what he did. (Dev forum; rest from play.) |
| **XCOM: Enemy Unknown / XCOM 2** | Names by nationality; at Sergeant a soldier gets a nickname from a list by class and gender (about 211 in EU2012: "Doc", "Ghost", "Big Momma"); the rank moment makes it an earned reward. | The nickname ignores what the soldier did. (UFOpaedia.) |
| **Darkest Dungeon** | Short era-fitting names; renaming in the roster is a habit players love. | Names carry no information. (From play.) |
| **Wildermyth** | Names from data files per culture, nearby places sound alike; heroes earn legacy tiers ("Folk Hero"), and transformations change how a hero is known. | Name rules undocumented; legacy titles are generic tiers. (Wiki.) |
| **Mount & Blade II** | Culture name lists; clans carry the family; nobles shown with clan and title. | Same handful of names repeat across a campaign. (From play.) |
| **Kenshi** | Random names, but named uniques and bounties make some characters famous. | Recruits' names are throwaway. (From play.) |
| **Shadow of Mordor** | Nemesis: every captain is a name plus an epithet, dealt from parts; what happens (killing the player, surviving fire) changes the epithet and the scars; the name returns, so the player remembers it. | Epithets from parts can read silly. (Press pieces.) |
| **Songs of Syx** | Citizens all have pre-made names, but the game rarely shows them; names surface only where a person matters (nobles). Lean. | Little to borrow beyond "show names only where they matter". (Wiki.) |
| **Football Manager** | Names by nationality and region from large researched lists; generated players feel real because the data is real. | Massive data effort. (From play.) |
| **Stellaris** | Name lists as plain data per species set, moddable, one file per culture. | Lists are short, so names repeat. (From play.) |
| **Free Cities** | Names by nationality from big lists; slaves can be renamed, and renaming is part of the theme. | Lists unvetted. (From play.) |

### What we take

1. **From Fort of Chains:** whole names per race and gender, the race readable from the name, an editable short name, earned marks kept apart from the name.
2. **From v3 (our own):** no syllable joins, curated and filtered lists, unique across the whole game.
3. **From CK3 and Shadow of Mordor:** the epithet is earned from what happened, from one table.
4. **From XCOM:** one clear earning moment, shown big.
5. **From CK3 and Mount & Blade:** the family name carries the family (it already does for kin).
6. **From Songs of Syx:** one table, no new system; the epithet table reads the chronicle we already keep.
7. **From the licence side:** Fort of Chains' lists lean on Elder Scrolls lore names and name generators; a commercial Steam game cannot ship another game's invented names. Human names come from real name lists; the five fantasy races' lists are written for us.

## Verdict

Proposal drafted, awaiting designer review: `names-proposal.html` (this folder). In short:

- Every name is a whole name dealt by the engine from one table: race (each human race split in its two or three strands), gender, kind (given or family). About 150 given names per race and gender and about 80 family names per race. A given name never repeats in a game; a shared family name always means kin.
- One epithet a unit at most, earned from the chronicle by one table ("Bryn the Unbroken"); a rarer one replaces a commoner one. Flavor only.
- Bosses get Name + the + Title; plain foes a species name per enemy type and archetype; envoys and faction leaders a name each per game, all engine-dealt.
- The player may rename anyone. The AI is handed every name and writes no new one.

Core questions for the designer are on the page (section 7).

## Round 2 (after the designer's notes, D-1103 point 737)

### Question

The designer, verbatim (point 737): "for names, look good, but for wolfkin for example dont you want family names to be pseudo generated too? eg instead of "greymane", let mane be a suffix and a prefix? or somethign like that? dont fort of chains do that too? also the names are usually inspired from somewhere so we can grab a HUGE list right? in paricular you should grab fort of chains' lists too i think?" Then: "epithtet is a good idea, just make suer ites not annoying"; "foes and bosses are named by ai"; "epithet flavor only. player can rename in real game, in v5 you can impl if you want."; "ability and reli cnames still ai generate".

So round 2 answers: does Fort of Chains build names from parts, and may we copy its lists? It builds the real lists as data, adds compound family names for the non-human races, and makes epithets quiet. Settled and dropped from the questions: foes and bosses stay AI-named (points 136, 273), ability and relic names stay AI-written, renaming is the real game's (v5 optional, not in this work).

### Setup

- **Fort of Chains, again** (clone of https://gitgud.io/darkofocdarko/fort-of-chains, master, v1.8.4, 2026-11-30, kept outside the repo): `LICENSE`, `README.md` (licence section), `src/scripts/names/namegen.js` and every list file's header. `scripts/foc-parts.mjs <clone>` counts its part tables. Its names were extracted to `raw/foc-names.json` (not committed) for use as a blocklist only.
- **Sources fetched** (`raw/`, not committed): `scripts/fetch-wikidata.mjs` (Wikidata SPARQL, CC0: given names by language of the name and type, family names by language, names borne by citizens of Iran, Samoa, Tonga, Tuvalu and the Cook Islands, deities and human biblical figures) and `scripts/wikt.mjs raw/wikt "<category>" ...` (Wiktionary category titles: the national given-name and surname categories, Old English, Old French, Old Norse, Latin, Ancient Greek, Hawaiian, English given names from Hebrew; the category list is in `lists/README.md`, Sources).
- **Build:** `node scripts/build-lists.mjs` (deterministic, seed 418, a few seconds on one core), then `node scripts/lists-readme.mjs` and `node scripts/embed-lists.mjs` (puts the lists into the page). Filters in `scripts/filters.mjs`: the round-1 filters as code (one plain word; length 9, family 11; at most two leading consonant sounds and only English-sayable starts; reads its gender; religious cue (Wiktionary's English names from Hebrew, Wikidata deities and biblical figures, a hand list of Islamic and other cues); famous (hand list); modern (hand list, plus modern spellings like -leigh for the Western strands); a plain English word (`/usr/share/dict`); a crude or grim word inside; strands never share a name; a name in both genders is dropped). Strand-specific: international names (an English given name not proven by an old source of the strand), Slavic and Roman women's forms of family names, Turkish, Azeri, Armenian, Hebrew and Arabic names out of the Persian list, a Polynesian syllable shape.
- **The five non-human races' given names:** our drafts (`scripts/seeds.mjs`, about 60 to 75 per race and gender) grow into full lists by a letter chain (order 2 or 3) trained on them, plus a real-name pool of a matching sound for three races (Old High German, Old Saxon and Gothic for wolfkin; Basque for catfolk; Welsh, Breton and Cornish for elves). Made once, a fixed list. A chain name is dropped if it is a real name in any fetched source, a Fort of Chains name, a dictionary proper noun, or off the race's voice (a length, syllable and ending rule per race).
- **Compound family names:** `scripts/compounds.mjs`, a prefix table and a suffix table per race; every pair joined and checked (doubled letter at the join, vowels running together, five consonants in a row, the same word twice, length 12, a plain English word, a crude reading, a famous name, a banned pair).
- **Spot-read:** 20 to 24 random names of every list, three times while tuning; the filters were fixed as classes, never by name (Gaelic and Finnish chain pools leaked real names, so the chain now drops any real name; English-adaptation sources leaked modern spellings, so the Roman and Greek strand takes classical sources only).

### Result

**Fort of Chains builds names from parts, but not for its werewolves.**

- Family names from a prefix and a suffix: elves, `_elf_surname.js`, 119 prefixes x 126 suffixes, about 15,000 pairs (Wildstalker, Keenbough, Shimmerblaze; parts from github.com/cmho/belfnames), and kobolds, `_kobold_surname.js`, 104 x 106 (Stormfeather, Rabidfoot). The join is `return \`${firstrand}${secondrand}\``, with no banned pairs and no join check.
- Given names from syllables: dragonkin (82 x 50 men, 68 x 27 women: Abravorax), demons, angels, and kobolds from a pattern generator.
- Werewolves: `werewolf_nameset` in `namegen.js` deals a whole given name from Elder Scrolls Nord names and a surname from the Norse list (3,000 modern Finnish surnames). Wolf compounds are new in our design.

**Licence: we may not copy its lists.** Its README: everything but art and credited stories is "licensed under GNU GPLv3"; the name files fall there. GPLv3 allows commercial use, but shipping GPL data makes the game GPL (whole source open, licence included), which does not fit a closed Steam game. And most lists are third-party: each header names the Elder Scrolls lore wiki (Bethesda's invented names), fantasynamegenerators.com, lua-namegen, belfnames, a Japanese generator, a Nordic social-media corpus; GPL cannot grant Bethesda's names. So its lists served only as a guide (sizes, per-race sets, compound family names) and as a blocklist: a name of theirs that no real source holds cannot enter our five races (459 drafts dropped). Attribution would only matter if we copied; we copy nothing.

**The lists** (`lists/*.json`, one array each; 56,181 names in all):

| List | Men | Women | Family |
|---|---:|---:|---:|
| Northern, Nordic | 1,472 | 1,007 | 624 |
| Northern, Slavic | 1,609 | 1,211 | 5,895 |
| Western, Castle | 773 | 234 | 2,144 |
| Western, Roman and Greek | 1,060 | 224 | 1,150 |
| Eastern, Japanese | 2,427 | 605 | 11,707 |
| Eastern, Chinese | 3,419 | 3,151 | 283 |
| Eastern, Korean | 2,744 | 608 | 93 |
| Southern, Persian-style | 198 | 182 | 1,477 |
| Southern, Polynesian-style | 138 | 150 | 290 |
| Wolfkin | 1,179 | 261 | 970 (compounds) |
| Catfolk | 276 | 352 | 126 (one-word houses) |
| Elf | 1,149 | 1,152 | 1,054 (compounds) |
| Dragonkin | 1,190 | 771 | 705 (compounds) |
| Orc | 832 | 470 | 819 (compounds) |

The smallest (Polynesian men, 138) still outlasts a game: a long game meets about 15 to 25 people per strand and gender. Chinese given names are one or two common name syllables joined, which is how Chinese names are made (about 60 syllables per gender). Slavic family names take a random 3,000 Polish and 2,500 Czech surnames so Polish does not swamp the strand.

**Compound family names:** wolfkin 36 x 30 = 1,080 pairs, 970 kept; elf 35 x 33 = 1,155, 1,054; orc 32 x 29 = 928, 819; dragonkin 32 x 24 = 768, 705. Each race owns its suffixes, so the family name tells the race. Banned pairs, with reasons, in `lists/compound-tables.json`: World of Warcraft names (Greymane, round 1's own example, is Genn Greymane; Frostmane, Blackhand, Doomhammer, Hellscream, Bladefist), Warriors cats names (Longtail, Thornclaw, Brambleclaw, Fernpelt), Marvel and Transformers (Ironfist, Ironhide), and English phrases that read wrong (Redneck, Redcoat, Backhand, Morningwood). Catfolk keep one word, the trade house's good (126).

**Drops by reason** (all lists): too long 15,764 and off the voice 7,781 (mostly the letter chain's own rejects), hard start 1,258, reads as the other gender 1,234, in two strands 1,127, a woman's form of a family name 949, religious cue 845, reads wrong 745, a human name in a non-human list 744, an English word 711, international 665, both genders 504, Fort of Chains' name 459, not one plain word 285, modern 255, famous 153, compound join rules 285 in all. Per list with examples: `lists/drops.json`.

**Epithets, quiet (the page's rules):** rare (none in the first eight weeks; a company of 12 earns about one every two months; thresholds raised: 25 quests, four wounds healed, three lost quests survived); said once, one week-report line, no popup or sound; at most one new epithet a week across the company; one per unit, kept for good (a rarer feat no longer replaces it); shown on the unit card with its reason, in the chronicle and in that one line, never in fights, the tray or quest text; the AI is handed it only for a big moment and uses it at most once; never mocking, never shared by two living units. Flavor only.

**Spot-read, honest notes:** the human lists read true to their strands; a few weak names remain (famous surnames rest on a hand list: Kierkegaard was caught only on the read; some Persian names of Arabic origin; Hawaiian forms of English names like Kimokeo). The letter-chain lists read in voice (Gorradrax, Vyraxara, Zugasha, Caelorin, Fenna) with some clumsy ones (Letharth, Norineur): the designer's sample read is the cut.

### Verdict

Round 2 drafted, awaiting designer review: `names-proposal.html` (updated in place; it deals from the real lists, all embedded, 477 KB) and `lists/`. Open for the designer, each with a recommendation on the page: (1) catfolk family names one word, not compounds (recommend one word); (2) the non-human races' given names written once by script from our drafts, then cut by the designer's sample read (recommend yes); (3) envoys and faction leaders named by the engine like recruits (recommend yes).

### Next

The designer reads the page and samples the lists. Then: a decision record (names engine-given from these lists; the epithet rules), cuts from the sample read, and the build (lists into the engine as data; the recruit call stops writing names).

## Round 3 (Fort of Chains' original sources; the final design; D-1103 points 738-740)

### Question

The designer, verbatim. Point 738: "ok i think in that case just look where fort of chains get their name lists are and see if we can get them from the original sources. pretty sure its from open source name list with free licenses." Point 739: "for those with nof ree licenses, find alternatives." (The name work is now left to us: round 2's three questions are ours to settle.) Point 740: "but do design it with the principle that it should be FINAL and usable in main game, even though we're going to recode it from scratch"; then "final means the name list and the system is good".

So round 3 answers: where does each Fort of Chains list come from, under what licence, what may a closed commercial Steam game take, what free source replaces the rest, and are the lists and rules good enough to ship.

### Setup

- **Fort of Chains** (fresh clone of https://gitgud.io/darkofocdarko/fort-of-chains, master, 2026-11-30, outside the repo): every file header in `src/scripts/names/`, `namegen.js`, `project/twee/credits.twee` ("Unit names"), `README.md` (licence), and `docs/git/gitlog.txt` (its history before the 2021-05 history rewrite; a blobless clone for the history after). No commit message names a list's source; the Norse surname file has no header.
- **Each original source's licence, read at the source:** the GitHub API and clones of lua-namegen, belfnames, fantasygen, japanese-name-generator, DnD-name-generator, TESGen, imsky/wordlists, Kroket93's repository (gone, 404) and libtcod (`LICENSE.txt`, `data/namegen/`); UESP's "Copyright and Ownership" page; Coats (2019) through its abstract and references; the Finnish names dataset on avoindata.fi. Ironsworn's name oracles (datasworn, CC BY 4.0) were checked as an alternative and fit none of our voices (Mesopotamian-sounding elves, Slavic real names for its wolf folk). fantasynamegenerators.com refuses automated reads; its policy is quoted from Fort of Chains' credits.
- **Fetched** (`raw/`, not committed): the round-2 sources again; `scripts/fetch-r3.mjs` (japanese-name-generator's three files; libtcod's Fantasy, Norse, Celtic and dwarf sets and its licence); Wikidata given names in Norwegian, Swedish, Danish, Faroese, Polish, Czech, Slovak, Slovene, Serbian, Croatian, Serbo-Croatian and Macedonian, and family names in Norwegian, Swedish and Danish (CC0); Wiktionary's Hawaiian "from English" categories. `scripts/foc-names.mjs` rebuilds the other-games blocklist from Fort of Chains' whole-name lists plus lua-namegen's (57,328 names). `scripts/tcod-namegen.mjs` reads and runs libtcod's syllable sets.
- **The licence table is data** (`scripts/foc-sources.mjs`): `lists-readme.mjs` writes it into `lists/README.md`, `embed-lists.mjs` into the page.
- **Build:** `node scripts/build-lists.mjs` (seed 418, about 4 seconds on one core), then `lists-readme.mjs` and `embed-lists.mjs`. The page loaded headless at 1280 and 390 px: no script error, no sideways scroll.
- **Spot-read:** 40 to 50 random names of every list, five times while tuning, and the Persian and Polynesian lists in full. Each weak class found was fixed as a rule (hand lists only where the class is small and was read in full).

### Result

**Where Fort of Chains' lists come from** (the full table with quotes: `lists/README.md`, "Round 3", and the page):

| Fort of Chains list | Original source | Licence | Usable for us | Free alternative taken |
|---|---|---|---|---|
| Norse given names | Coats (2019) Nordic Twitter corpus, built on the Nordic statistics offices' name lists | none found for the list; the offices' data is open (Norway, Finland: CC BY 4.0) | no | Wiktionary and Wikidata Nordic names (CC0), as before |
| Norse surnames (no header) | Finland's common surnames (the agency's "Finnish names" dataset) | CC BY 4.0 | yes with attribution; not taken (Finnish is not our strand) | Wikidata Norwegian, Swedish and Danish family names (CC0): taken |
| Japanese | github.com/sterpe/japanese-name-generator | MIT (package.json) | yes with attribution | taken from the source |
| "Arabic" | the header names UESP's Redguard page; the content is a Muslim name list of unknown origin | unknown | no | none needed (no Arabic strand) |
| "Fantasy" (Imperial, Breton) | Kroket93's repository (gone) and UESP | unreadable; UESP is CC BY-SA 2.5 but the names are Bethesda's | no | our Western strands (Wikidata, Wiktionary) |
| Elf given names | lua-namegen and UESP Altmer, Dunmer, Bosmer names | MIT on its face, but Forgotten Realms and Tolkien names inside; UESP: Bethesda's | no | libtcod "Fantasy" set (BSD-3): 142 names kept |
| Elf surnames (parts) | github.com/cmho/belfnames | no licence; World of Warcraft names by its own README | no | our own tables |
| Drow, lizardkin, demonkin | UESP; DnD-name-generator (Apache-2.0 code, names from Wizards of the Coast's books); tieflingname.com | canon, or none | no | none needed (no such races) |
| Werewolf given names | UESP Nord names | Bethesda's | no | libtcod "Norse" set (BSD-3) for wolfkin men: 27 kept; its women's set reads off the voice |
| Neko (catfolk) | UESP Khajiit names | Bethesda's | no | no free set fits; our drafts |
| Orc | lua-namegen and UESP Orc names | Elder Scrolls Orsimer names | no | no free set; our drafts; six orc suffixes from libtcod's dwarf surname parts |
| Dragonkin (parts) | lua-namegen "dragon" set | MIT on its face; parts of untraceable, likely tabletop, origin | no | our drafts |
| Demon, angel (parts) | lua-namegen; Wikipedia's list of angels; fantasygen | MIT; CC BY-SA 4.0; ISC | yes; not taken (religious, no such races) | none needed |
| Kobold | fantasynamegenerators.com, codexnomina.com, lua-namegen | a use policy for generated names, no licence for the tables | no | none needed |
| Team words | imsky/wordlists | MIT | yes; not taken (not person names) | none needed |

So the designer's guess holds for two of the sources (the Japanese generator, MIT; Finland's surname data, CC BY 4.0) and for the generator family behind the syllable sets (libtcod, BSD-3). The big lists are the Elder Scrolls lore wiki's: UESP's text is CC BY-SA 2.5, but the names are Bethesda's invented lore and stay out whatever the wiki's licence. For a closed Steam game: GPL would open the whole game; CC BY-SA needs credit and keeps a changed list under CC BY-SA (never the game's code); MIT and BSD need their notice shipped. **Credits owed:** Wikidata and Wiktionary (credited by choice), japanese-name-generator (MIT), libtcod (BSD-3); the lines are in `names-spec.md` section 6.

**Quality, tightened (point 740).** Classes fixed by rule, each counted in `lists/drops.json`: biblical, angelic and saintly stems in any language's form (Abraamios, Mikhail, Ioakeim, Izajasz; the religious cue now drops 1,315); names of Arabic make and of neighbouring peoples in the Persian strand, Iranian family names built on a religious name (Nabipour, Hosseini) and an Iranian-ending rule for family names (679 in all); Polynesian forms of English and Bible names (Kimokeo, Keoni, Sione; 251); brands and well-known places (Samsun, Colgate, Toyoda; 442); Slavic given names held by one source only, mostly diminutives (Antek, Andzia; 2,725; tried on the Nordic strand too, where it cut good Norwegian names, so it was dropped there); Nordic loan spellings with c, q, w or z (Carolin, Accacia) and medieval Latin forms of Germanic names in the Roman strand (Humbertus; 134); modern pet forms in the Castle and Nordic strands (Karli, Alesha, Rosey, Kicki); Japanese given names that are common surnames (Takahashi; 130); a Greek-script bug (the "αυ" pair read as "ay": Paylos, now Paulos); and a round-2 gender-rule bug that cut Japanese women's names ending in the letters "hiko" (Sachiko, Toshiko) and in -ki or -ya (Maki, Maya), now kept. The five non-human races: clumsy letter-chain slips out (a doubled chunk, Kikiki and Hurzurz; a letter triple no draft has, Albger and Onhask; 952), then only the 500 names closest to the drafts' sound are kept per list (a letter-triple model of the drafts scores each); a libtcod name must sound like our drafts at least as well as half the drafts do.

**The lists** (52,697 names; round 2 had 56,181: fewer, cleaner):

| List | Men | Women | Family |
|---|---:|---:|---:|
| Northern, Nordic | 1,594 | 988 | 2,701 |
| Northern, Slavic | 480 | 455 | 5,290 |
| Western, Castle | 774 | 211 | 2,127 |
| Western, Roman and Greek | 985 | 224 | 1,125 |
| Eastern, Japanese | 2,887 | 1,654 | 11,864 |
| Eastern, Chinese | 3,412 | 3,123 | 282 |
| Eastern, Korean | 2,737 | 591 | 93 |
| Southern, Persian-style | 109 | 111 | 916 |
| Southern, Polynesian-style | 45 | 60 | 230 |
| Wolfkin | 248 | 229 | 970 (compounds) |
| Catfolk | 147 | 248 | 125 (one-word houses) |
| Elf | 482 | 438 | 1,054 (compounds) |
| Dragonkin | 500 | 494 | 705 (compounds) |
| Orc | 498 | 465 | 1,026 (compounds) |

The smallest (Polynesian men, 45) still outlasts a game (a long game meets 15 to 25 people per strand and gender), but it is thin: once English and Bible forms are out, the free sources hold few native Polynesian men's names (Wiktionary's Hawaiian categories are used up; Wikidata holds a few dozen). Japanese women rose from 605 to 1,654 (japanese-name-generator), Nordic family names from 624 to 2,701 (Wikidata).

**Decided by Claude** (point 739; on the page as decisions): (1) catfolk family names are one word, the trade house's good; (2) the five non-human races' given names are fixed lists made once (our drafts, a letter chain trained on them, libtcod sets where they fit), cut by the filters and the sound ranking, never generated in play; (3) envoys and faction leaders are named by the engine, one envoy per faction per game, shown with the faction's title.

**The spec:** `names-spec.md` (this folder): who names what, the data format, dealing (strand, given names unique per game, family names only shared by kin), where names show, the epithet table and its seven quiet rules, credits, the rebuild. Engine-neutral, for v5 and the recode.

**Spot-read, honest notes:** the human strands read true; a few weak names remain where a source mixes eras (Nordic women Velinda, Olianna; Slavic calendar names Bibiana, Wirginia; Persians and Scythians recorded in Ancient Greek, Arpoxais and Bagadates, in the Roman and Greek strand). The non-human lists read in voice; catfolk women lean on -isi (Nalisi, Norisi) and wolfkin women on -aga (Risaga, Tildaga), both from our drafts' own patterns.

### Verdict

Round 3 drafted, awaiting designer review. The final design: `names-spec.md`, `lists/` and `names-proposal.html` (updated in place: Fort of Chains' sources and licences, what we took, the credits, the decided questions; 468 KB).

### Next

The designer reads the page. Then a decision record (names engine-given from these lists, the spec's rules) and the build: the lists into the engine as data; the recruit and envoy calls stop writing names.

## Round 4 (about 1,000 names per race; the Island-style strand; each race's base; D-1103 points 747-750)

### Question

The designer, verbatim. Point 747, on round 3's counts (Polynesian men 45, and the note "it outlasts a game"): "no we want like
1000 names per game." Then: "pls find more" and "per race*". Point 748: "southern should also add tropical country names like
indonesian i think. for wolfkin, catlfolk, elf, dragonkin, orc, pls suggest." Point 750, on the suggested bases: "wolfkin: yes
norse based names is a good idea. how to distinguish with northmen though? (2) yes ancient egyptian sounds good. (3) elf: yup
sounds good, also some should be some generated names like Sharpwood things like that. (4) i think made up syllables sounds
good, just copy fort of chains. its fine. (5) orc: what is ofr to fchains name generato? why cant we do similar?" The design stays
FINAL for the shipped game (point 740), so quality must hold while the lists grow.

So round 4 asks: can every race's given-name list (a human race's strands together) reach about 1,000 per gender from free
sources, with the round 1-3 filters and each race's voice intact?

### Setup

- **Fetched** (`raw/`, not committed; round 3's raw re-fetched): `scripts/fetch-r4.mjs` (Wikidata, CC0): given names by language
  for the Iranian, Polynesian, island, medieval and ancient languages; names borne by citizens of Afghanistan, Tajikistan, French
  Polynesia, Niue, Tokelau, Indonesia and the Philippines (the last two in two steps, name items then labels, since one query
  times out); names borne by people of the Iranian, Polynesian and island peoples (ethnic group); people of the old Iranian
  states, ancient Egypt, the ancient Near East, Rome, Greece and the Gaelic and Welsh kingdoms (first word of their name);
  given names of people of England and the French lands born before 1450; and lua-namegen (MIT, pinned at 162589e).
  `scripts/wikt.mjs`: Wiktionary given-name categories (Tajik, Kurdish, Pashto, Persian, Old Persian, Parthian, Samoan, Tongan,
  Rarotongan, Indonesian, Javanese, Malay, Tagalog, Cebuano, Egyptian, Akkadian, Old Irish, Scottish Gaelic, Breton, Norman,
  Serbo-Croatian), surname categories (Indonesian, Tagalog, Cebuano, Ilocano; English, German, Dutch, Italian, Spanish,
  Portuguese, French as blocklists), the "derived from" and "borrowed from" Spanish, English, Dutch, Arabic, Hebrew and Latin
  categories of Tagalog, Cebuano, Indonesian, Malay and Javanese (blocklists), and Tagalog and Cebuano nouns and adjectives.
- **A fetch bug found and fixed:** a Wikidata query that times out midway can answer 200 with a cut-off body or a Java stack
  trace. Round 4's first fetch cut given-japanese at 3,278 of 4,084 rows (378 Japanese men lost until it was caught) and given-polish
  and given-italian likewise; the fetchers now retry such answers. Round 3's "Serbo Croatian" categories had fetched nothing
  (the category is "Serbo-Croatian"); now they do (Slavic men 480 to 527).
- **Build:** `node scripts/build-lists.mjs` (seed 418, about 20 seconds on one core: the orc joins are many), then
  `lists-readme.mjs` and `embed-lists.mjs`. The page loaded headless at 1280 and 390 px: no script error (the font request is
  blocked offline), no sideways scroll.
- **Read:** every newly added Southern given name in full (Persian-style, Polynesian-style, Island-style), the Island family list
  in full once and sampled after each rule, the new Castle and Roman women in full, 30 to 70 random names of every grown list, four
  times while tuning. Weak classes were fixed by rule; hand lists only for small classes read in full.

### Result

**Per race** (the human races' strands together; `lists/README.md` has every list):

| Race | Men | Women | Family | Round 3 men / women |
|---|---:|---:|---:|---|
| Northern | 2,038 | 1,441 | 8,535 | 2,074 / 1,443 |
| Western | 1,758 | 1,252 | 3,252 | 1,759 / 435 |
| Eastern | 9,031 | 5,344 | 12,239 | 9,036 / 5,368 |
| Southern | **610** | **470** | 4,305 | 154 / 171 |
| Wolfkin | 1,112 | 1,132 | 970 | 248 / 229 |
| Catfolk | 1,146 | 1,134 | 261 | 147 / 248 |
| Elf | 1,294 | 1,262 | 1,054 | 482 / 438 |
| Dragonkin | 1,143 | 1,140 | 705 | 500 / 494 |
| Orc | 1,143 | 1,146 | 1,026 | 498 / 465 |

65,943 names in all (round 3: 52,697). Every race but Southern holds 1,000 or more per gender.

**Southern stays short** (Persian-style 191 men / 142 women, Polynesian-style 58 / 90, Island-style 361 / 238). The free
sources were widened as far as they go (Kurdish, Pashto, Dari, Tajik, Ossetian, Middle Persian and Parthian names; Afghan and
Tajik citizens; the Iranian peoples; the Sasanian and Parthian kings and nobles; Tahitian, Niuean, Tokelauan, Maori and Samoan
names and peoples; all of Indonesia's and the Philippines' named people on Wikidata). What stops the growth is the strands'
own filters, which round 4 keeps: most new Persian-script, Afghan and Tajik names are of Arabic make or religious; most Polynesian
names on Wikidata are English or Bible names in Maori or Samoan spelling (Henare Henry, Huhana Susanna); most Indonesian and
Filipino named people carry Arabic, Christian, Dutch, English or Spanish names. Wiktionary's Old Persian, Parthian and Egyptian
names are in their own scripts and unusable. **The way to 1,000** would be what the five non-human races do: a letter chain
trained on each Southern strand's real names, kept close to their sound. That makes human names up, which no human strand has
done so far, so it is left as a question for the designer, not done.

**Island-style, the new strand** (point 748; the name sits beside Persian-style and Polynesian-style): Indonesian (Javanese,
Sundanese, Balinese, Batak and others), Malay and Filipino native names. Javanese names carry it (Bambang, Sutrisno, Wibowo,
Ambarwati, Wulandari). Filters, each a rule: Arabic, Hebrew, Turkish, Persian, Spanish, Portuguese, Dutch, French, German and
Italian given names out; the words the islands' languages took from Spanish, English, Dutch, Arabic, Hebrew, Latin and Hokkien
(Wiktionary categories) out; Dutch-era and Arabic spellings out (oe, dj, tj, kh, sy, f, v, z, q); Latin church forms (-us:
Agustinus) and Spanish endings (Gaudencio, Basilia) out; one-beat names out (Chinese-Indonesian Hok, Liem); Filipino pet forms
said twice (Bongbong) and the -lyn and Mari- blends (Analyn, Maricel) out; a name found only in the Filipino sources stays only
when it is a Tagalog or Cebuano common noun or adjective (Bayani "hero", Dalisay "pure", Liwayway "dawn"), which leaves out the
Spanish pet forms (Caloy, Berting); Hindu and old Philippine gods and the wayang heroes out (Wisnu, Dewi, Arjuna, Bathala),
titles out (Raden, Sutan), famous presidents out. Island men may end in -dra, -tra, -ya, -ja, -wa and -ta (Hendra, Putra,
Wijaya), as Japanese men in -ya and -ta. Family names: Batak marga (Simanjuntak, Siregar), Minahasa fam (Lumentut, Runtuwene),
Moluccan and Papuan clan names, Javanese second names and Filipino native surnames (Dimaano, Pangilinan, Macaraig); Spanish,
English, Dutch, Chinese and Japanese surnames and Spanish word endings (Abadia, Campomanes) out.

**The five non-human races' bases** (the suggestion of point 748, ruled in point 750; written in `names-spec.md` section 2a):

- **Wolfkin:** the old Germanic north. Archaic Old Norse, Gothic and Old High German names are taken whole when they fit the
  wolfkin voice (172 men such as Grimr, Stigr, Yngvarr, Agmundr; 12 women); Old Norse, Gothic, Old High German and Old English all
  train the letter chain. **Apart from Northern humans:** the Old Norse sources left the Nordic strand (it lost 77 men and 22 women,
  all archaic forms: Eirikr, Gunnarr, Sigridr); the Nordic strand keeps the later, common names (Halvard, Ragnhild); a name a modern
  Nordic list holds stays human; the family name tells the race (Frostpelt against Lund).
- **Catfolk:** Basque and Ancient Egyptian (Wikidata's people of ancient Egypt, 488) train the letter chain.
- **Elf:** Welsh, Breton, Cornish, Old Irish and Scottish Gaelic train the chain; and word compounds (Quickstag, Truehawk,
  Clearvine, Softlily) from a quality table (19 words) and a thing-of-the-wood table (14 per gender), apart from the family-name
  parts, checked like the family compounds (banned pairs: Greenarrow, Swiftfox, Wildrose and puns). 214 men's and 187 women's
  compounds pass, about one name in six; the clean pairs run out before one in five.
- **Dragonkin:** lua-namegen's dragon syllables, every join once (126 men's names such as Iulmalax, Glauvorax; only 19 women's,
  since most of its women's joins run past nine letters), at most two names in three; Wikidata's people of the ancient Near East
  train the chain (only 64 people, so the drafts lead). Round 3's doubt about the set's origin stands, accepted by the designer.
- **Orc:** lua-namegen's orc, ogre, goblin and hobgoblin part grammars (MIT), every join once: 767 men's and 767 women's names
  kept (the two-in-three cap), filtered by rule (a part that is an English word: Dogbag, Gutrot; crude parts; the orc voice; the
  Fort of Chains blocklist, which cut 100 men's and 63 women's Elder Scrolls names such as Mogg, Urzog, Ruka). Its whole-name
  orc lists (Elder Scrolls Orsimer names) and every set whose comment cites fantasynamegenerators.com are never read. No real
  people as a base. Harsher sound: at most one e or i; the grammar's women's -ah and -gah are written -a and -ga, as our drafts
  end orc women.

**Other growth:** Roman women from the feminine of every Roman family name (Julius: Julia), as Roman women were named, and the
women's forms of cognomina that read as names (Paulina, Marcella; the body nicknames, Dentata "toothed", stay out): 224 to 1,001.
Castle women from the medieval women of England and the French lands (Hawise, Hodierna, Adeliza, Mahaut): 211 to 251 (Iberian,
Italian and German forms and men's names a few women bore, Julian, Philippe, cut). Persian-style: Kurdish (Bahoz, Berivan),
Pashto (Zalmay, Palwasha), Tajik (Jahongir, Manizha), Ossetian (Soslan) and Sasanian names (Ardashir, Hormizd, Narseh, Denag);
Greek and Latin renderings of Persian kings (Hystaspes, Mardonius) cut as round 3 cut them from the Roman strand; Georgian and
Armenian kings, Arabic names in Tajik spelling (Ibrohim, Qosim), and the Arabic qaf cut. Polynesian-style: Maori names (Aroha,
Hinerangi, Whare, Rauru) once Maori forms of English and Bible names (Henare, Rawiri, Huhana) were read in full and cut.
Non-human lists: the cap rose from 500 to 1,150; more drafts per race (about 40 to 60 each); every pair of the drafts' own halves
joined once (Bren|na + Dag|ny) beside the chain; a made name that says a chunk twice is cut (Mulkulk, Oggrogg); catfolk may use
z (the drafts do). Catfolk trade houses 125 to 261 (more goods: Myrrh, Vetiver, Lacquer).

**Decided by Claude** (details, point 739's licence): (1) a human strand is picked in proportion to its list's size, so a small
strand is met less and never runs dry first (spec section 3; the page's card deals that way); (2) the new strand is called
Island-style; (3) the Filipino native-word rule, the Roman women's rule and the elf compound tables above; (4) syllable-grammar
joins fill at most two places in three, so the drafts' own sound keeps a share.

**Spot-read, honest notes:** the non-human lists read in voice but lean on a few endings (wolfkin women -aga and -arra; dragonkin
women -yra and -essa; orc women -urga and -arga); dragonkin and elf names run long (many of nine letters). Island men are mostly
Javanese, and Filipino names are few (the native-word rule is strict). Some Island family names are still Filipino-Spanish hybrids
(Bordador) or carry a Tagalog word's meaning an English reader cannot see. Southern family names (4,305) far outnumber its given
names, as Korean family names are few the other way.

**Credits owed now** (`names-spec.md` section 6): add "Dragonkin and orc name syllables from LuaNameGen by Lucas Siqueira (MIT
License, Copyright (c) 2017 Lucas Siqueira)". No other new licence: everything else is Wikidata (CC0) or Wiktionary titles.

### Verdict

Round 4 drafted, awaiting designer review: `lists/`, `names-spec.md` (sections 1-3, 2a, 6, 7) and `names-proposal.html` (updated
in place; 579 KB). Every race but Southern holds 1,000 or more given names per gender; Southern holds 610 men and 470 women,
because the free sources hold no more names of its make once the round 1-3 filters apply.

### Next

The designer reads the page and decides whether Southern humans may take names made by a letter chain trained on their real
names (the way to 1,000), or stay at about 600 real names. Then the decision record and the build as round 3 planned.

## Round 5 (common Southern names; the generators in the game; built into v5; D-1103 points 762-763, D-1186)

### Question

The designer, verbatim. Point 762: "when yous ay "built by" for draognkin, do you mean you generate those names and put it? why not put
the generator in instead? for southern names, yes let common names." Point 763, on the other-games blocklist catching Elder Scrolls
names in the orc joins: "wtf, dont do that checking. even if it hits its fine since its based on LUA instaed which predates elder
scroll." Then: "endless variety better." So: let the Persian-style strand keep common names of Arabic origin with no religious cue,
drop the blocklist, and make every non-human name in the game at deal time; build the whole system into v5.

### Setup

- `raw/` re-fetched in full on 2026-11-30 (`fetch-r3.mjs`, `fetch-wikidata.mjs`, `fetch-r4.mjs`, `wikt.mjs` on the 150 categories the
  build reads; no FAILED query). `foc-names.mjs` no longer runs.
- `build-lists.mjs` (seed 418): the Persian-style cut split into devotional names (a religious cue, with a stem rule for their spellings)
  and other peoples' names; a name of Arabic origin common in Iran (PERSIAN_R3) passes the neighbouring-language checks, Armenian and
  Hebrew names do not; every given name an Iranian citizen bears is a candidate, one borne by a single citizen and held by no other
  source is out (it was mostly a foreigner's: Hakob, Vasile, Cuyler); variant labels ("Bijan / Bizhan") split. The other-games check is
  gone. The build writes `lists/generators.json` (section 2 of `names-spec.md`) and `lists-readme.mjs`, `embed-lists.mjs` ran after.
- v5: `v5/scripts/port-names.mjs` copies the human lists and the generator data to `v5/src/engine/data/names/`; `v5/src/engine/names/`
  deals (`index.ts`), generates (`generate.ts`) and gives epithets (`epithets.ts`).

### Result

- **Southern:** 667 men's and 506 women's given names (Persian-style 247 / 178, from 191 / 142; Polynesian-style 58 / 90; Island-style
  362 / 238). Kept by the round-5 rule, for example: Farid, Karim, Majid, Masoud, Nasser, Vahid, Kamran, Habib, Ehsan, Aida, Elham,
  Farah, Jamileh, Kiana, Maral, Reyhaneh, Saba, Sadaf, Sahar, Samira. Still short of 1,000: the free sources hold no more names of
  Persian, Polynesian and island make once foreign and devotional names are out.
- **Source drift since round 4:** a re-fetch moved a few lists (Northern Slavic men 527 to 471 and women 488 to 446, from the sources
  themselves; every other human list within a handful). Northern still holds 1,983 men and 1,399 women.
- **The generators** (v5's own run, 60 names a race and gender): wolfkin Korsk, Brovik, Gizurr, Kormakr, Hekka, Fenja, Ulfarra; catfolk
  Jurso, Kasizo, Vazo, Pashi, Nebina, Vessi; elf Oriel, Caelorin, Wisebow, Vaelwen, Iselwen, Greenrose; dragonkin Bazrax, Morvax,
  Atravorax, Zyvra, Ozvara, Kazessa; orc Rukk, Lorgobb, Uthbrog, Dagra, Zogra, Bruzga. The build's word checks ship as one `blocked`
  list (108,093 real names, dictionary words, famous and modern names within a voice's reach; the game has no dictionary).

### Verdict

Built (D-1186). Open: Southern stays short of 1,000; a generator for human names was not asked for.


## Sources

- Fort of Chains: https://gitgud.io/darkofocdarko/fort-of-chains (cloned 2026-11-30, files above).
- XCOM EU2012 nicknames: https://www.ufopaedia.org/index.php/Nicknames_(EU2012)
- RimWorld characters (nickname shown and editable): https://rimworldwiki.com/wiki/Characters
- CK3 nicknames and conditions: https://www.dbltap.com/guides/ck3-nicknames-all-epithets-and-how-to-get-them ; dev diary 112 (200+ passive nicknames): https://admin-forum.paradoxplaza.com/forum/developer-diary/dev-diary-112-year-in-review.1561106/latest
- Battle Brothers titles editable, earned for deeds: https://battlebrothersgame.com/?p=604 ; renaming veterans: https://steamcommunity.com/app/365360/discussions/0/3004425113433487357
- Wildermyth legacy tiers: https://wildermyth.com/wiki/Legacy ; name data files: https://www.nexusmods.com/wildermyth/mods/50
- Shadow of Mordor nemesis names from stored parts and events: https://www.pcgamer.com/why-hasnt-anyone-copied-shadow-of-mordors-nemesis-system ; https://www.gamesradar.com/shadow-mordor-nemesis-system-amazing-how-works
- Songs of Syx citizens have pre-generated names: https://www.songsofsyx.com/wiki/index.php/Citizen
- RimWorld name mods (vanilla tribal names, name bank limits): https://catalogue.smods.ru/archives/385373
- Round 2: Fort of Chains licence (README, LICENSE) and name files, https://gitgud.io/darkofocdarko/fort-of-chains (v1.8.4).
- Round 2: Wikidata Query Service, https://query.wikidata.org (CC0); Wiktionary name categories via the MediaWiki API, https://en.wiktionary.org (CC BY-SA 4.0, titles only); `/usr/share/dict` word lists (filter only).
- Round 3: Fort of Chains `project/twee/credits.twee` and its stored pre-2021 git log; https://github.com/sterpe/japanese-name-generator (MIT); https://github.com/libtcod/libtcod (BSD-3-Clause, `data/namegen/`); https://github.com/LukeMS/lua-namegen (MIT, README credits); https://github.com/cmho/belfnames (no licence; README); https://github.com/alxgiraud/fantasygen (ISC); https://github.com/bvezilic/DnD-name-generator (Apache-2.0; README on its data); https://github.com/KieranMcCool/TESGen (no licence); https://github.com/imsky/wordlists (MIT); https://en.uesp.net/wiki/UESPWiki:Copyright_and_Ownership (CC BY-SA 2.5); Coats (2019), Nordic Journal of Linguistics 42(1), doi 10.1017/S0332586519000039; Finnish names dataset, https://www.avoindata.fi (CC BY 4.0); Ironsworn oracles via https://github.com/rsek/datasworn (CC BY 4.0; checked, not used).
- Round 4: Wikidata Query Service (CC0) via `scripts/fetch-r4.mjs` (languages, citizens, ethnic groups, old states, medieval people); Wiktionary category titles via `scripts/wikt.mjs` (the categories are listed in Setup above); https://github.com/LukeMS/lua-namegen at 162589e62e44c7f7ff90ac0dd16662dad8492a00 (MIT, `LICENSE.txt`: "Copyright (c) 2017 Lucas Siqueira"; `data/creatures.cfg` sets "dragon male", "dragon female", "orc male 2", "orc female 2", "ogre male", "ogre female", "goblin male", "goblin female", "hobgoblin male", "hobgoblin female"; checked that none of them cites fantasynamegenerators.com, as its ifrit set does).

## Round 6 (31 December 2026: Southern and Wolfkin over 1,000; for v6)

The designer's words and ruling: D-1103 point 4200. **Accepted on samples ("sounds good", point 4210) and in v6's pages: Units.md step 16, v6-content.md "People's names".** v5 is not changed.

| People | Men | Women | How |
|---|---|---|---|
| Southern | 667 → 1,781 | 506 → 1,130 | desert 308 / 246 (Arabic-style without religious names, one spelling a name; Berber and Tuareg ones by hand), Mediterranean 1,100 / 538 (Spanish, Italian, Portuguese), Polynesian 58 → 126 / 90 → 168 by hand, Persian as it was; the island group is out; no Indian names |
| Wolfkin | about 580 → about 1,170 | as it was | the game never drew 593 of the 1,112 accepted names; they are now names taken whole (`own`, two draws in three) |
| Slavic | 471 → 874 | 446 → 694 | only names with a Slavic root, and folk forms by hand |
| Medieval European women | | 251 → 385 | names borne before 1500 |

Family names: desert 825, Mediterranean 2,701, Catfolk 261 → 595 (new trade goods, Claude's). Out: Shildknekht, Chiet, Thek and Pon (Chinese family), nine names that read as men's or as no name (Japanese women).

- **Sources:** [Namesmith](https://github.com/RPGForgeAI/namesmith) (code MIT; its names are Wikidata's, CC0) and Wikidata itself. "By hand" is Claude's knowledge, no list copied. No new credit is owed.
- **Looked at and left:** lua-namegen's cat set (MIT; Mirrtan, Miaumiah: silly), fantastical's elves (MIT; reads as Tolkien), ironarachne/namegen (Apache; holds Tolkien names and a website's), Nathan2000's generator (Elder Scrolls).
- **Built by** `scripts/round6.mts` from `lists/round6-candidates.json` and `lists/round6-families.json`. Dealt with v5's code in a scratch copy: no first name comes twice among 1,130 people of one people and gender (first at 1,131, Southern women). All 2,850 or so human looks name their heritage. Checked: 24,457 human given names, none in two lists, all one plain word of 9 letters at most.
- **For v6 besides the lists** (point 4200): a human's name follows the heritage of their picture (Units.md picks the look at step 14, the name at 16): Nordic, Slavic, European → castle, Roman, Japanese, Chinese, Korean each their own; Desert → desert and Persian; Mediterranean its own; Island, Tribal, Beach → Polynesian; Indian → Persian and desert *(Claude's)*. When a group's given names are used up: the people's other groups. When its family names are: the one used longest ago comes again (v5 always took the first of the list). A name the player gives counts as used.

**Finished lists of the five made peoples, for v6 (1 January 2027, *Claude's*):** `scripts/made-lists.mts` runs the accepted generator once, 400,000 tries a source (the last 100,000 brought 0 to 5% new names), and writes `lists/made/<people>-<men or women>.json`: each source with its share and its names. v6 deals from them with the same shares, so it has all but the rarest names the generator could make, and needs neither the letter chain nor the 788 KB of blocked words. Names: Wolfkin 1,164 men and 1,557 women, Catfolk 1,751 and 1,516, Elves 2,766 and 1,764, Dragonkin 1,688 and 1,244, Orcs 8,398 and 8,394 (cut at 8,000 from the grammar). *Found on the way: the generator was never endless; its letter chain for Wolfkin men knows 51 names beside the 1,113 real ones.*
