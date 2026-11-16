---
id: D-0836
title: "The human races as built: values, one name table, one weighted pick, stand-in names, glyphs"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The human races build (D-0818, D-0820, D-0821, D-0824 to D-0827, D-0833, D-0834; branch `code/human-peoples`, merged 2026-11-16 at 4c79816f3, full suite 902/902) made choices the records did not settle.

## Decision

1. **Values:** `northerner`, `westerner`, `easterner`, `southerner` in `RACES` (`v5/src/engine/data/content.ts`); "human" is no race value. `isHuman()` answers rules that mean any human (the Beast form group of fight styles).
2. **One name table** (`RACE_NAMES`): each race's shown name and AI mask. `raceLabel()` and `raceWord()` for the player, `raceForAi()` for every prompt, `raceFromAi()` to map an answer back (no call returns a race today). A rename is one edit there.
3. **One weighted pick** (`pickRace()`, `v5/src/engine/roster/tickets.ts`, reading `P.roster.raceWeight`): the recruit roll, a ticket's race lean and a Captive buyer's race ask. So a lean or an ask can name one human race ("Guaranteed Northern human").
4. **The mask goes to the AI** in the recruit card, the fight call's "who" line and a quest card's find words; the prompt article follows the sound ("a European").
5. **Stand-in names** (`PEOPLE_NAMES`, `v5/src/engine/text/index.ts`): a list per human race and gender (Northern Nordic and Slavic; Western medieval European, Roman and Greek; Eastern Japanese, Chinese and Korean; Southern Persian-style and Polynesian-style; no religious names); the other races share the old list.
6. **Lean flavor lines:** "Viking-built, from the cold north", "from the western kingdoms", "from the far eastern lands", "from the sunlit south".
7. **Glyphs:** ❄️ Northern, 🌇 Western, 🌅 Eastern, ☀️ Southern. The merc card and the captive card show the race as a named chip.
8. **Art** stays keyed "human" for all four (`ART_RACE`, `v5/src/engine/roster/index.ts`); a race's own set would plug in there.
9. A human's room Style deal no longer adds a second human Style: each race has one.

## Consequences

- Left as it is: the recruit prompt's dealt name initial does not follow the race; the roster's small who-row shows the race as a glyph with its name in the tip (as it did for every race before).
- Not checked: a browser look, and AI samples against the masks (whether a cheap model keeps religious or modern content out under "Persian" is unmeasured; D-0823's fallback mask stands ready).
