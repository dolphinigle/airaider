# airaider names: the final design (E-0418 rounds 3 to 6)

The name system the real game ships (D-1103 points 730-740, 747-750, 762-763; decision D-1186). Engine-neutral: the data is plain JSON in `lists/`, the rules are
below. v5 may build it as a prototype; the real game recodes it from scratch from this file and `lists/`.

## 1. Who names what

- **The engine names every person:** recruits, thralls, captives, kin, envoys and faction leaders. The AI never writes a person's
  name. Every AI call is handed the names it needs; a reply that names a person it was not handed falls back to the stock line.
- **The AI names everything else:** foes and bosses (points 136, 273), merc abilities and relics (point 165, 737). The company's
  name and place names are outside this system.
- **Envoys and faction leaders** (decided by Claude, point 739): engine-named like recruits, from the faction's race and strand.
  One envoy per faction per game, the same person each visit; the leader is shown with the faction's title ("Jarl Halvard
  Torsvik", "Warchief Grosh Ironjaw").
- **Renaming:** the real game lets the player rename anyone (point 737); the shown name changes, the dealt name stays in the
  chronicle ("Bryn, called Wren"), and a name the player gives counts as used (round 6). v5 has no renaming (the real game's).
- **Human names are real names, dealt from lists; the five non-human races' names are made in the game** (round 5, points 762-763,
  the designer: "why not put the generator in instead?", "endless variety better"): section 3a.

## 2. The data

- One JSON array of names per file: `lists/<race>-<strand>-<kind>.json` for the four human races, `lists/<race>-<kind>.json`
  for the five others. `kind` is `men`, `women` or `family`. Every name is one word, capitalised, English letters only.
- Strands: Northern (nordic, slavic), Western (castle, romangreek), Eastern (japanese, chinese, korean), Southern (persian,
  polynesian, desert, mediterranean; the island one is out again, round 6, point 4200). Wolfkin, catfolk, elf, dragonkin and orc have one voice each.
- **Size (point 747, "like 1000 names per game", per race):** each race holds about 1,000 given names or more per gender, its
  strands together, so a game meets that many people of a race and gender before a given name could come back. The counts per
  race and the lists still short of it, with why: `lists/README.md`. Round 6: every race holds 1,000 or more per gender, Southern 1,781 men
  and 1,130 women; the five non-human races are made in the game, so they never run dry (section 3a).
- **No name is in two lists** (built that way; the build drops a name from every list that shares it), so a name tells the
  strand, the race and the gender.
- Family names of wolfkin, elves, orcs and dragonkin are compounds of a prefix and a suffix, joined at deal time by the join rules
  (section 3a); the pairs a dictionary or a name list rejects ship as banned pairs, so the game needs no dictionary. Catfolk family names are one word, the good their trade house deals in
  (decided by Claude, point 739). Prefix and suffix tables, banned pairs and why: `lists/compound-tables.json`.
- Counts, sources and licences: `lists/README.md`. Credits lines owed: section 6.
- **The generator data** (round 5): `lists/generators.json`, one entry per non-human race: for each gender the drafts and the training
  names of the letter chain (its order and how often the drafts repeat), the sound gate, the real names taken whole (wolfkin), the
  lua-namegen part grammars with their crude and English-word parts removed (dragonkin, orcs), the elf given compound tables, and each
  source's share; the compound family tables and their banned pairs; catfolk's trade-house list; and `blocked`, the real names and
  words the build's checks know that a generator could make (the game carries no dictionary). The non-human `lists/<race>-*.json`
  stay as the build's sample of each voice (the proposal page reads them); the game does not deal from them.

## 2a. The five non-human races' bases (round 4, points 748 and 750; the designer may override)

Each non-human race's generator is fixed data made once: our drafts (`scripts/seeds.mjs`) and the race's base below. Every made name
passes the same filters as the human lists; a made name that is a human list's name is out (the build also drops a real person's name
of any fetched language), except wolfkin's own archaic names.

| Race | Base | Used as |
|---|---|---|
| Wolfkin | the old Germanic north: Old Norse, Gothic, Old High German, Old English | archaic Old Norse, Gothic and Old High German names taken whole when they fit the voice (Grimr, Ulfarr); all four train the letter chain |
| Catfolk | Basque and Ancient Egyptian | letter-chain training |
| Elf | Welsh, Breton, Cornish, Old Irish, Scottish Gaelic | letter-chain training; plus about one given name in five a word compound (Quickstag, Clearvine) from prefix and suffix tables apart from the elf family-name parts, checked like the family compounds |
| Dragonkin | lua-namegen's dragon syllables (MIT), as Fort of Chains does; the ancient Near East (Akkadian, Sumerian, Hittite, Elamite) | joined at deal time (round 5; was every join made once), at the share the build keeps; the Near Eastern names train the letter chain |
| Orc | lua-namegen's orc, ogre, goblin and hobgoblin part grammars (MIT); no real people (mapping a real people to orcs reads as a slur) | joined at deal time (round 5; no English-word part; no other-games check, point 763), at the share the build keeps; harsh sound: a, o and u over e and i, women end in -a |

**Wolfkin and Northern humans stay apart** (point 750, "how to distinguish with northmen?"): Northern Nordic keeps the later,
common Scandinavian names (Halvard, Ragnhild, Torsten); wolfkin get the old forms with their old endings (Grimr, Ulfarr, Sigridr),
shorter and harder. No name is in both lists (a name a modern Nordic list holds stays human). The family name tells the race at a
glance: wolfkin carry a pack compound (Frostpelt), Northern humans a real surname (Lund).

## 3. Dealing a name

1. The person's race comes from the game (recruit roll, faction, kin). **In v6 the strand follows the heritage of the
   person's picture (round 6; the table: `docs/design/v6-modules/Units.md` step 16).** Without a picture a human picks one strand of the race in proportion to the
   size of the strand's list for that gender (round 4: so a small strand, Polynesian-style, is met less often and never runs dry
   before its race does), unless the game weights it (a faction's home region).
2. **Given name:** uniform from the strand's list for the person's gender, never one already dealt in this game (to anyone,
   living or dead, merc or not; v3 IMPL_NOTES #89). If a list ever runs dry, the game may reuse a given name with a different
   family name.
3. **Family name:**
   - **Kin** (point 448-449) take the family name of their family. A shared family name always means kin.
   - **Anyone else** draws from the strand's family list, never a family name already held by anyone in this game; when all are
     used, the one dealt longest ago (round 6).
4. The full name is "Given Family". Given name first for every race and strand, Eastern included.
5. The deal is offline data plus a seeded random: the same seed deals the same names. Each person's deal is its own stream (the game's
   seed and the person's key: a unit's id, a kin's, a faction's envoy), never the game's main dice, so no other system's rolls move.
6. **Faction people:** each faction's leader and envoy are dealt at the game's start from its race, once.

## 3a. Making a non-human name (round 5, points 762-763)

**In v6 the game doesn't make them: it deals from finished lists** (`lists/made/`, with each source's share), which hold all but the rarest names this generator can make (README, round 6; *Claude's*). The rules below made them.

The five non-human races make their given and family names at deal time; the human races stay on their real-name lists.

1. **A source by the list's shares:** elves draw a word compound (Quickstag) one time in five; dragonkin and orcs a lua-namegen join
   at the share the build kept (orc about two in three, dragonkin about one in ten); wolfkin a real archaic name taken whole (Grimr) at
   its share; every other draw is the letter chain (order 2 or 3) trained on the drafts and the race's base.
2. **The filters, as the build runs them** (a reject draws again): one plain word; 3 to 9 letters (compounds 10); an English-sayable
   start; reads its gender; no crude, grim or religious word inside; the race's voice (length, beats, endings: `build-lists.mjs`
   VOICE); no chunk said twice; not a name of a human list, nor a real name of any fetched language, an English word, a famous or
   modern name (the build's word checks, shipped as `generators.json` `blocked`: every such word within some race's voice); and for a chain name, no letter triple, vowel pair or ending the training
   names lack, and the drafts' sound at least the build's gate (the lowest a kept chain name scored). **No other-games blocklist**
   (point 763, the designer: "dont do that checking. even if it hits its fine since its based on LUA instaed which predates elder
   scroll").
3. **Compounds** (elf given names, the four compound family names) join a random prefix and suffix by the join rules: not a banned
   pair, no doubled letter at the join, no vowels run together, no pile of five consonants, not the same word twice (family), at most
   10 letters (given) or 12 (family).
4. No given name already dealt in the game; after 600 draws (never in practice), an unused draft, else a used name.
5. lua-namegen's grammar: a rule's optional parts of 50% or more always joined, the rest left out (the build's way); an orc name's
   closing -ah is written -a.

## 4. Where names show

- Fights, the tray, quest text and most lines: the given name only.
- The unit card, the roster and the chronicle: given and family name, and the epithet if any.
- A strand never mixes inside one person: given and family name come from the same list set.

## 5. Epithets (flavor only)

No bonus, no unlock, no number. One table; the engine checks it at the week's end and writes the epithet into the chronicle.

| When it fires | Rarity | Words dealt (one per unit) |
|---|---|---|
| Won 25 quests with the company | Uncommon | the Steady, Old Hand, the Seasoned |
| Wounded and healed four times | Uncommon | the Scarred, the Stubborn, the Unbroken |
| On the squad of three lost quests, came home every time | Uncommon | the Lucky, Thrice-Spared |
| Came in as a captive and was won over, or was freed | Rare | the Unchained, Freeborn |
| A year with the company | Rare | the Faithful, the Old Guard, Greybeard (men), Greycloak (women) |
| On the squad that beat a Hard boss | Rare | the Bold, the Fearless, Giantkiller |
| A skill reaches 5 stars | Epic | the skill's own word, one per skill: Deadeye (Shooting), the Wall (Weapon and Shield), Firebrand (Fire Magic), Stormcaller (Lightning Magic), Beastfriend (Animal Handling), Silvertongue (Negotiation), Lightfingers (Roguery), Anvilhand (Smithing); v5's words for its own skill list: `v5/src/engine/names/epithets.ts` SKILL_WORD |
| On the squad that beat a Nightmare boss | Epic | a word for the boss's kind, one per enemy type: Dragonbane, Ghostbane, Bonebreaker, Witchbane; v5's words for its enemy types: `epithets.ts` FOE_WORD |
| Found a Legendary thing | Epic | Goldhand, the Finder |
| On the squad of the company's first Nightmare win | Legendary | the First, the Legend |

The quiet rules:

1. **Rare.** None in a unit's first eight weeks with the company. A full company of 12 earns about one every two months.
2. **Said once.** One week-report line ("The company has started calling Bryn the Unbroken."). No popup, no sound, no badge.
3. **One a week** across the whole company; a second waits for next week.
4. **One per unit, for good.** The first one sticks; a rarer feat never replaces it.
5. **Shown in three places:** the unit card (with its reason under it), the chronicle, that one report line. Never in fights,
   the tray or quest text.
6. **The AI says it rarely:** it is handed the epithet only for a big moment (a boss win, a death, a farewell) and uses it at
   most once there.
7. **Never mocking, never shared:** no insults; no two living units carry the same one (the next word of the row, or the
   epithet waits).

## 6. Credits owed (for the game's credits screen)

- Name data from Wikidata (CC0; no attribution required, credited anyway) and Wiktionary (CC BY-SA 4.0; only the lists of page
  titles, which are names).
- Japanese names from "japanese-name-generator" by sterpe (MIT License), https://github.com/sterpe/japanese-name-generator
- Name syllable sets from libtcod's name generator by Jice and Mingos (BSD 3-Clause License, Copyright (c) 2008-2026, Jice and
  the libtcod contributors), https://github.com/libtcod/libtcod
- Dragonkin and orc name syllables from LuaNameGen by Lucas Siqueira (MIT License, Copyright (c) 2017 Lucas Siqueira),
  https://github.com/LukeMS/lua-namegen (round 4; its part grammars only, never its whole-name lists)
- The MIT and BSD notices themselves go in the game's licence file (the licences ask that the notice ship with the work).

## 7. How the lists are made (to rebuild or extend)

Round 5: the other-games blocklist is gone (point 763), so `scripts/foc-names.mjs` is no longer needed. The build also writes
`lists/generators.json`. v5 copies the human lists and the generator data with `node scripts/port-names.mjs` (from `v5/`) into
`v5/src/engine/data/names/`.


From the E-0418 folder: `node scripts/fetch-wikidata.mjs`, `node scripts/fetch-r4.mjs` (round 4: more languages, citizens,
peoples, old states, medieval women, and lua-namegen), `node scripts/wikt.mjs raw/wikt <categories>` (the categories the
build reads; `lists/README.md`), `node scripts/fetch-r3.mjs`, `node scripts/foc-names.mjs <fort-of-chains clone> <lua-namegen
clone>` (the other-games blocklist), then `node scripts/build-lists.mjs && node scripts/lists-readme.mjs && node
scripts/embed-lists.mjs`. Deterministic (seed 418). The filters every name passes are in `scripts/filters.mjs` and
`build-lists.mjs` (`check`); `lists/drops.json` shows each drop with examples.
