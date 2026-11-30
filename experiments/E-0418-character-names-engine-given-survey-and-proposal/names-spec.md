# airaider names: the final design (E-0418 round 3)

The name system the real game ships (D-1103 points 730-740). Engine-neutral: the data is plain JSON in `lists/`, the rules are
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
  chronicle ("Bryn, called Wren"). v5 may skip it.

## 2. The data

- One JSON array of names per file: `lists/<race>-<strand>-<kind>.json` for the four human races, `lists/<race>-<kind>.json`
  for the five others. `kind` is `men`, `women` or `family`. Every name is one word, capitalised, English letters only.
- Strands: Northern (nordic, slavic), Western (castle, romangreek), Eastern (japanese, chinese, korean), Southern (persian,
  polynesian). Wolfkin, catfolk, elf, dragonkin and orc have one voice each.
- **No name is in two lists** (built that way; the build drops a name from every list that shares it), so a name tells the
  strand, the race and the gender.
- Family names of wolfkin, elves, orcs and dragonkin are compounds of a prefix and a suffix, joined offline and checked; the
  game ships the checked list, never joins at play time. Catfolk family names are one word, the good their trade house deals in
  (decided by Claude, point 739). Prefix and suffix tables, banned pairs and why: `lists/compound-tables.json`.
- Counts, sources and licences: `lists/README.md`. Credits lines owed: section 6.

## 3. Dealing a name

1. The person's race comes from the game (recruit roll, faction, kin). A human picks one strand of the race, evenly unless the
   game weights it (a faction's home region).
2. **Given name:** uniform from the strand's list for the person's gender, never one already dealt in this game (to anyone,
   living or dead, merc or not; v3 IMPL_NOTES #89). If a list ever runs dry, the game may reuse a given name with a different
   family name.
3. **Family name:**
   - **Kin** (point 448-449) take the family name of their family. A shared family name always means kin.
   - **Anyone else** draws from the strand's family list, never a family name already held by anyone in this game.
4. The full name is "Given Family". Given name first for every race and strand, Eastern included.
5. The deal is offline data plus a seeded random: the same seed deals the same names.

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
| A skill reaches 5 stars | Epic | the skill's own word, one per skill: Deadeye (Shooting), the Wall (Weapon and Shield), Firebrand (Fire Magic), Stormcaller (Lightning Magic), Beastfriend (Animal Handling), Silvertongue (Negotiation), Lightfingers (Roguery), Anvilhand (Smithing) |
| On the squad that beat a Nightmare boss | Epic | a word for the boss's kind, one per enemy type: Dragonbane, Ghostbane, Bonebreaker, Witchbane |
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
- The MIT and BSD notices themselves go in the game's licence file (both licences ask that the notice ship with the work).

## 7. How the lists are made (to rebuild or extend)

From the E-0418 folder: `node scripts/fetch-wikidata.mjs`, `node scripts/wikt.mjs raw/wikt <categories>` (the categories the
build reads; `lists/README.md`), `node scripts/fetch-r3.mjs`, `node scripts/foc-names.mjs <fort-of-chains clone> <lua-namegen
clone>` (the other-games blocklist), then `node scripts/build-lists.mjs && node scripts/lists-readme.mjs && node
scripts/embed-lists.mjs`. Deterministic (seed 418). The filters every name passes are in `scripts/filters.mjs` and
`build-lists.mjs` (`check`); `lists/drops.json` shows each drop with examples.
