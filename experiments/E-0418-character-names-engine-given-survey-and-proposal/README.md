---
id: E-0418
title: Character names engine-given: survey and proposal
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How do the best management games name their characters, and what engine-given name system should v5 use so that the AI never writes a name?
verdict: Round 2 drafted, awaiting designer review. Real name lists as data (about 56,000 names from Wikidata and Wiktionary through the round-1 filters as a script), compound family names for wolfkin, elf, orc and dragonkin, quiet epithets; Fort of Chains builds elf and kobold family names from parts but its lists are GPLv3 and Elder Scrolls names, so they served only as a guide and a blocklist (names-proposal.html, lists/).
decisions: []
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
