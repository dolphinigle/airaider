---
id: E-0714
title: "Epithet names the cheap way: how few tokens a name can cost and still be good"
date: 2026-12-28
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What is the cheapest way to write the 521,504 offline epithet names that still gives good names?
verdict:                  # one line, filled in when done: the answer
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

## Next

The designer reads the six people on the page; on their word: the gap filler, then the other people, then a merge into one data file for v6.
