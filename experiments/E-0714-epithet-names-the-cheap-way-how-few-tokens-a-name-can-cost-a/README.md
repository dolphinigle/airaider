---
id: E-0714
title: "Epithet names the cheap way: how few tokens a name can cost and still be good"
date: 2026-12-28
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What is the cheapest way to write the 521,504 offline epithet names that still gives good names?
verdict: "One Opus call a person, two names a line by number: 521,502 names of the 18 first epithets for 379 people, $107 at the CLI price, about 13,000 tokens a person. The 68 newer deeds, no skill: 51,160 names, $21."
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-159, D-1103 point 3283. The designer: "can you think of way to make it cheaper? this is epithet so a lot easier than dialogues". First guess, from E-0684's run: about an hour, $300 by the CLI's prices, 10% of a week, rewriting not counted.

## Setup

`names.py`: one call a person (an archetype or disposition of one gender: 379), all their epithets at once, 1,376 names. The call holds who they are and how they talk (archetypes.md), the 46 skills and styles, the deeds. Thinking off, effort low, "write straight away". `show` prints the call, `run` writes, `stats` and `read` check, `page.py` puts six people on the epithets page (E-0712).

What makes it cheap:
1. **A whole person in one call:** 688 short lines for one reading of the person; the writer sees all their names, so it does not repeat itself.
2. **No thinking, no AI reader:** a name is one to four words, so code checks it (words, length, out of place, too worn).
3. **A name may come back for another person.** The game never gives a name already worn in the company (v5's rule), so a player cannot meet it twice. That takes away the rewriting, which would have cost the most.

## Result

| Writer | Tokens a name | All 521,504, CLI prices | Reading them |
|---|---|---|---|
| Haiku | 11.1 | $3 | word salad ("Stubborn Seam", "Hundred Swing"); one of three calls stopped early |
| Sonnet | 8.5 | $47 | good, plainer; some crude words |
| **Opus** | 9.2 | **$104** (the pilot of 7) | clearly the best, above all at twenty years ("Nobody Upstairs", "Where's My Shirt", "Curtsey My Arse") |

*Read by Claude, about 20 rows by chance for each person, not blind.*

- **Without line numbers** (`--bare`, t2-opus): about an eighth fewer tokens, but one person of five lost a line in at least seven deeds, so names could slip to another skill. The numbers stay.
- **Worn words:** the ojou-sama said "Lady" in 599 of 1,368 names. With "at most ten times" in the prompt her commonest word came 19 times; `worn()` flags any word over 40, so that person is written again.
- **Out of place:** "Left It On The Bus". The prompt now names the world, and a word list drops the rest.
- 99.5% of the pilot's names passed the code checks (9,588 of 9,632); the gaps get one small call at the end.
- **The whole run:** 125 s a call, so about half an hour at 30 calls at once (150 MB each); 3 to 4% of a week's allowance at E-0684's $30 a percent.

## The whole run (2026-12-28)

- **All 379 people written, 521,502 of 521,504 names:** `final/mercs.json` (315 people) and `final/thralls.json` (64), kept apart, two names for each deed and skill; `pack.py` makes them from `raw/all`. 150,917 are different.
- **Two people lack one name each** (the death seeker man, Master; the curmudgeon man, Frying Pan): one name there instead of two.
- **Mended on the way:** 126 names of the twenty-year epithet that spoke of age, written again; what `pack.py` still lists there is almost all "Grey" as a colour. Obsessive, Schemer and Brainwashed are both a merc archetype and a thrall disposition: their thralls had taken the mercs' names and now have their own (`-thrall` files).
- **Still a little worn:** "your" 48 times for the hero worshipper and the envious one (men), "love" 41 for the casanova (women).
- The designer has seen 20 by chance and has not judged them.

## The 68 newer deeds (2026-12-29)

The designer: "yup go ahead. same thing, do it the cheap way". Each of these happens once a game, so there are two names a deed and person and none a skill: about 51,000 in place of 2.3 million. `more.py`, one call a person, 134 names, about 17 seconds.

- **Pilot of the same six people:** the first wording gave 510 different names of 804, as people shared the deed's obvious name ("Slow Candle" five times). Now the first name is about the deed and the second about this very person doing it: 642 different, and the person shows ("Nap Guard", "Do Rest, Dears", "Nobody to Hide Behind"). About $0.05 a person, so $20 at the CLI price for all.
- **The whole run (the designer: "go", point 3622):** all 379 people, 51,160 names, 21,493 different, none missing; 9 minutes, $20.65 at the CLI price. `final/mercs-once.json` (315 people) and `final/thralls-once.json` (64): `{"deeds": [...], "names": {"<archetype>|<m or w>": {"<working name>": "Name|Name"}}}`.
- **Taken out and written again:** 47 names, too suggestive or out of this world; the word list is `mend.txt`, used by `more.py mend TAG`.
- **Shared on purpose:** the first name of a deed is often the same for many people ("Weed Puller" for 375 of 379). One game shows it at most once.

## Protector, Snitch, Still in charge, and Enduring anew (2026-12-31, v6-todo B45, D-1103 point 4037)

The designer: "ok go and make the epithet lines." The same two scripts, `--people` with these eight (4 dispositions, both genders): 11,008 names by skill and 1,040 of the newer deeds, about $2.50 at the CLI price, 3 minutes.

- **Enduring was written again** (*Claude's choice*): its old names came from the text that still held the caring half, now Protector's. **Captured noble is out** of both thrall files; Still in charge is in its place. The old raw answers of both: `raw/before-b37/`.
- **The totals now:** 383 people (34 dispositions, 68 with the gender); `thralls.json` 93,568 names, `thralls-once.json` 8,840; 527,008 by skill in all, none missing.
- **Checked:** no gap, no worn word, the `mend.txt` list, and a wider list of doubtful words read by eye; eight names replaced by hand (seven that could be taken in a sexual way, one that spoke of age). About 180 names read by chance.
- `fill` also closed one gap each for the men of death seeker and curmudgeon.
- **Accepted** on 20 shown by chance: "epithet names are good." (point 4052).
- **Out since** (point 4044): Broken will, Gagged defiant and Gagged obedient. 377 people, 31 dispositions; `thralls.json` 85,312 names, `thralls-once.json` 8,060; 518,752 by skill in all.

## Already Friends, the 69th (2026-12-31, v6-todo B58, D-1103 points 4099, 4103)

One new deed, only for mercs: 630 names for the 315 people, two each. As it is one line a person, **63 people went in one call** (`more.py deed "Already Friends" once --calls 5`), same writer, no thinking: 7 calls, $0.46 at the CLI price, under 2 minutes; about $1 with the first try.

- **The first try was thrown away:** the second names were details of the person that had nothing to do with the deed ("Itchy Bandage", "No Eyebrows"), as no name could come twice. Now the second name is how this person did the deed, the two share no word, and a name may stand for up to three people.
- **By hand** *(Claude's)*: about 30 people's names mended (a name missing, a word nobody understands, too suggestive for a captive); "him" and "her" for the captive became "them", as a captive can be either.
- **Checked:** none missing, the word lists, no name a person already has; 524 different of 630; the commonest word is "friend" (68). No other name in `final/` changed. The deed stands last in the list of deeds.
- **The totals now:** `mercs-once.json` 43,470 names, `thralls-once.json` 8,060.
- "Count to Ten" still has names from when it took weeks ("Slow Simmer"); not written again.
- **The designer has not seen them yet.**
