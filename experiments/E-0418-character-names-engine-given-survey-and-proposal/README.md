---
id: E-0418
title: Character names engine-given: survey and proposal
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: How do the best management games name their characters, and what engine-given name system should v5 use so that the AI never writes a name?
verdict: Proposal drafted, awaiting designer review. Whole names from curated lists per race (and per human people's two strands) and gender, a family name that means kin, earned epithets from one table that reads the chronicle, engine-named bosses, foes and envoys; the AI is only handed names (names-proposal.html).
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

## Next

The designer reviews the page. Then: write the lists (Claude drafts, filters, the designer reads a sample per race), a decision record, and the build (the recruit call stops writing names; the quest card call is handed foe, boss and envoy names).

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
