---
id: E-0683
title: The quest texts again, for v6's final places and enemies
date: 2026-12-26
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the quest texts, written again for v6's 360 places in E-0673's way, come out as good as the accepted ones?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-26), verbatim: "now that locations are fixed, pls redo the quest intro text, the per faction one. pls read how it was done, and have the same quality." / "it needs to be redone because it was per location".

## Setup

E-0673's way whole (its README, "The texts", "The writer", "The bulk"; D-1103 points 2580 to 2594): `quests.py` writes (Opus medium, a voice at a time, each sees what the others said of the place and its own worn openings), `checks.py` checks, `core.py` is the accepted bar, `run.sh` does it all and resumes, `final.py` makes the one file, `page.py` the reading page.

What changed:
- **The places are E-0676 `locations.json` (point 2703), with their concept lines.** A place has ONE enemy now, so the same count, 2 a faction (none against its own people) and 4 for nobody's, is 350 x 9 x 2 + 360 x 4 = **7,740 texts** (it was 34,226 over 1,568 pairs).
- **Who the enemy is** goes to the writer and the reader whole, from `docs/design/enemy-types.md` (point 2689).
- **No children, animals' young included** (point 2690): by code (`KID`) and by the reader. "school" is allowed: a place is The gladiator school.
- A refused text goes back to the writer with the reason.
- **Two core samples changed, Claude's, for the designer to see:** the Tribes' "Our cubs in cages" is "Our hunters in cages"; the ordinary person's dog in the silent woods (Unknown is gone, and a child spoke) is a Fae one: "My husband danced with the fairies in that old wood, and now he can’t stop. He’s in our kitchen, still dancing, and crying. Please make them let him go." The samples name v5's places in plain words.

## Result

**Trial (24 places a voice, 623 texts):** a cold Opus (low) reader failed 1 of 230 and saw 10 of 10 planted wrong ones.
