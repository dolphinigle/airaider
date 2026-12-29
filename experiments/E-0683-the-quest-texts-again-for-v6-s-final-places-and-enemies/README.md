---
id: E-0683
title: The quest texts again, for v6's final places and enemies
date: 2026-12-26
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the quest texts, written again for v6's 360 places in E-0673's way, come out as good as the accepted ones?
verdict: "yes: 7,740 texts, every one read by a cold reader, 65 (0.8%) written again; accepted (point 2780)"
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
- **Two core samples changed, Claude's, accepted (point 2780):** the Tribes' "Our cubs in cages" is "Our hunters in cages"; the ordinary person's dog in the silent woods (Unknown is gone, and a child spoke) is a Fae one: "My husband danced with the fairies in that old wood, and now he can’t stop. He’s in our kitchen, still dancing, and crying. Please make them let him go." The samples name v5's places in plain words.

## Result

**Trial (24 places a voice, 623 texts):** a cold Opus (low) reader failed 1 of 230 and saw 10 of 10 planted wrong ones.

**The full run (18:05 to 18:58):** 7,740 of 7,740 in `quest-texts.jsonl`, a line for each place: `id` (E-0676's file name), `place`, `enemy`, two texts a faction, four in `none`; " / " in the woods' is a line break. No gaps, no near-copies, no opening above 3.1% of a voice, no four-word phrase above 2.1%, lengths as the samples'. The reader read every text: 60 of 7,254 failed on the first read (0.8%), most the woods' verses and the Tribes' where a stranger would stop and ask; all written again and read again until none failed. It saw 254 of 256 planted wrong ones on the first read. Claude's own read of 90 at random: in voice, varied, as good as the samples; one more put out (a nephew who could be read as a child). What was put out: `raw/quests/dropped.jsonl`.

**Page:** https://claude.ai/artifact/SrXR6qyfZ9uSSfFD8BQzPH (`page.py`; 60 at random a voice, and 36 places, one an enemy, with all their texts).

**After acceptance (point 3495):** the envoy who says a text can be a man or a woman; six texts that gave it away are reworded (E-0725 has the search). Five more that named the old leaf letters and fang tokens reworded (points 3600, 3764): the alchemist's laboratory and the misty gorge (Woods), the great sphinx, the orc fortress and the tomb of traps (Tribes).

## Verdict

Same writer, same bar, same checks give the same quality on the new places. **Accepted (point 2780): "looks fine. save and record",** the two changed samples included. For v6: FT-134.
