---
id: D-1186
title: names are dealt by the engine from the E-0418 lists, non-human names made in the game, epithets quiet
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-0251, D-0614, D-0818, D-1124]                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0418]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1103 points 729-763 are the designer's rulings on character names; E-0418 (rounds 1-5) surveyed Fort of Chains and other games,
traced Fort of Chains' lists to their free sources, and built the final lists and rules (`experiments/E-0418-character-names-engine-given-survey-and-proposal/names-spec.md`,
the spec the real game recodes from). Until now v5 dealt a stand-in name from short hand lists (D-0818's PEOPLE_NAMES, one list for the
non-human races), and the recruit call still had the AI write the given name from a dealt opening ("Ka"), against D-0251 and point 730;
the quest card call named the faction's envoy.

The designer, verbatim: point 730, "names should be engine-given not ai-given"; point 737, "epithtet is a good idea, just make suer ites
not annoying", "foes and bosses are named by ai", "epithet flavor only. player can rename in real game, in v5 you can impl if you want.",
"ability and reli cnames still ai generate"; point 740, "do design it with the principle that it should be FINAL and usable in main
game" and "final means the name list and the system is good"; point 747, "no we want like 1000 names per game", "per race*"; point 762,
"why not put the generator in instead? for southern names, yes let common names"; point 763 (on the other-games blocklist), "wtf, dont
do that checking. even if it hits its fine since its based on LUA instaed which predates elder scroll"; and, relayed for this build,
"endless variety better".

## Decision

(designer, points 729-763; the build's details are Claude's)

1. **The engine names every person:** recruits, met Strangers, captives, thralls, kin, envoys and faction leaders (v5 `engine/names`).
   The AI is handed the names it needs and never writes or completes one. Foes and bosses stay AI-named (points 136, 273); ability and
   relic names stay AI-written. No renaming in v5 (the real game's).
2. **Human races deal from the E-0418 real-name lists** (copied into `v5/src/engine/data/names/human.json` by `v5/scripts/port-names.mjs`;
   the experiment folder stays the source). Race and gender pick the lists; a strand of the race is picked in proportion to its list's
   size and kept for the given and the family name.
3. **Southern takes common names** (point 762): the Persian-style strand keeps the common Persian given names of Arabic origin with no
   religious cue (Kamal, Jamal, Karim, Leila); devotional names stay out (the Prophet's family and companions, the Imams and their titles,
   God's names and "servant of" forms, saints, prophets, the holy months). Southern now holds 667 men's and 506 women's given names (Persian-style 247 /
   178, Polynesian-style 58 / 90, Island-style 362 / 238): still short of the ~1,000 of point 747, as the free sources hold no more names
   of that make once foreign and devotional names are out (E-0418 round 5).
4. **The five non-human races' names are made at deal time** (points 762-763, "endless variety better"): wolfkin, catfolk and elf given
   names from the letter chain trained on the drafts and the race's base (wolfkin's archaic real names still drawn whole at their share;
   one elf name in five a word compound), dragonkin and orc given names from lua-namegen's syllable grammars at the share the build kept,
   the rest from the chain; the wolfkin, elf, orc and dragonkin family names joined from their prefix and suffix tables by the join
   rules; catfolk family names stay a list. Every candidate passes the build's plain filters (one word, length, start, gender, crude or
   grim words, the voice, chain slips, the drafts' sound, not a human list's name, not a real name, English word, famous or modern name
   (the build's word checks, shipped as one `blocked` list since the game has no dictionary); the compound join rules), a reject draws
   again.
   **No other-games blocklist** (point 763; dropped from the build too). The data is `generators.json` (the build's), loaded per race,
   so a race can change source without touching the deal.
5. **No given name comes back in a game** (living, gone, met, captives, kin, envoys, leaders): the state keeps every given and family
   name dealt (`s.names`). A family name is shared only by kin: a newcomer joining a family takes its name; anyone else draws one never
   dealt in the game. Kin are one people (Claude's): a newcomer's kin anchor is a merc of its race and strand, and off-screen kin are dealt
   from the family's strand.
6. **Each faction has one envoy and one leader for the game** (Claude's, point 739), dealt at a new game from its race; every faction
   quest and request is brought by that envoy; the Factions screen and the text UI show "Jarl Halvard Torsvik; a shieldbearer, Sigrid
   Lund, brings its work".
7. **Deterministic:** each person's name comes from its own seeded stream (the game's seed and the person's key), never `s.rng`, so a
   save replays the same names and no other system's dice move.
8. **The AI calls:** the recruit call's card opens with the dealt name and asks for none (its `name` field and the dealt opening are
   gone; a name in a reply is ignored); a named greeting is handed the first name; its bio names anyone else by a role. The quest card
   call hands the envoy's and the faction leader's names to the hook (anyone else by a role) and has no `envoy` field. Each changed
   prompt was read in full as rendered by a zero-context Opus agent, twice (`v5/scripts/render-name-prompts.ts`).
9. **Epithets** (names-spec.md section 5): flavor only, one table read off the chronicle at the week's end (25 quests won; wounded and
   healed four times; three lost quests survived; a captive won over; a year with the company; a Hard boss beaten; a skill at 5★; a
   Nightmare boss beaten, a word per enemy type; a Legendary find; the company's first Nightmare win). None in a unit's first eight weeks;
   at most one new across the company a week (the rarest first); one per unit for good; never shared by two living units; said once as
   one week-report line ("The company has started calling Bryn the Unbroken."), no popup or sound; shown on the unit card with its reason
   (both UIs) and in the chronicle (its own entry kind); the AI is handed it only on the departure call of a boss beaten, to say at most
   once.

## Consequences

- Amends D-0251 (the lists are now E-0418's, and the non-human races' are made), D-0614 (the greeting's name is the dealt one, handed
  whole), D-0818 (the stand-in PEOPLE_NAMES lists are gone) and D-1124 (the envoy is engine-named, one per faction per game).
- Seeded tests that pinned names moved; kin rolls move where a race's mercs span two strands (the anchor pool is now one strand).
- Credits owed for the name data are in `CREDITS.md` (repo root).
- The open question of a generator for dragonkin and orcs (point 762) is settled by point 763 and "endless variety better": all five non-human races generate.
