---
id: E-0562
title: The new unit table: rules first, then a pilot of three groups with painted places
date: 2026-12-17
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the draft table rules (unit-art.md section 2, "How the table is written") give five or six looks per group that differ from each other and draw well in painted places?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-17): "next, we want to make the unit core document, which includes the unit table yea? start by reading what we did before. the first table was really good, but we havent had the backgrounds etc yet for that one. so we want to create somethign similar, but with backgrounds and with the new rules we have (eg more per combination of merc, etc). we want to set the RULES first, before we build the table." Then: "once you have rules with several pilot examples put them in artifact and ask for my feedback".

The first table (E-0208, E-0213, E-0354) had one character per style and race and gender, and transparent splashes. The new one has five or six looks per group (D-1250, D-1253, D-1265) and painted places (D-1273, places.md). The risk: looks in one group that read as one character recoloured, or places that swamp the figure. A pilot that shows either changes the rules before any table is written.

## Setup

- Rules: `docs/design/unit-art.md` section 2 "How the table is written" (draft), written from the E-0208 brief, E-0213 writer brief, E-0354 and E-0555, plus the later points.
- `pilot.py deal` (seed 562): three groups, Orc man two-handed heavy (6 mercs), Eastern woman cooking (5 mercs), Wolfkin man mining (5 thralls). Per look: lead archetypes (two, different temperaments) or lead dispositions (two), body (race and gender mix of `quotas-v4.json`, at most two alike), clothing family, the moment by the group's leaning (fighting style: combat 3, work 1, quiet 2; work skill: work 3, combat 1, quiet 2; thrall: work 3, quiet 2), a place from places.json (different families, at least three place groups), an hour, a weather from the place, restraint weights spread in the group (at most two alike, the heaviest to the heaviest-leaning dispositions), bulge by the rule.
- `pilot.py write`: one Opus call per group at medium effort (pt 1707), the system prompt being unit-art.md sections 2 to 7 and places.md "How a picture uses a place".
- `pilot.py render`: the E-0559 unit splash format (`write2.prompt`); `draw.sh ID`: one Codex call per picture, nothing attached.

## Result

**Deal and write (2026-12-17).** The first deal drew moments by weight and restraint weights from each look's dispositions: the cooking group got no work moment and four of five thralls no restraint. Fixed in `pilot.py`: the moment mix is the leaning rounded to the group size; restraint weights are dealt for the group (at least three kinds, at most two alike) and the heaviest go to the heaviest-leaning dispositions; two lead dispositions a look, not six. The three Opus calls (medium) wrote 16 rows, 7.8k to 8.9k output tokens a group (`rows/`, as written in `raw/rows-written/`). No dealt input was traded. Each group reads as different people with different weapons or tools: the orcs carry a warhammer, a sledge maul, a bearded great axe, a flamberge, a spiked flail and a great cleaver.

**Zero-context read (Opus medium, `raw/read.txt`):** 15 of 16 prompts flagged. Sounds and purposes (rain "hissing", "the thunder", "humming", a pun, "glaring for a tarnish"); a third hand; two instants ("raised and swinging down", sparks before the blow); face lines outside the chest-up crop (a lizard on the tail, a bristled tail) or with eyes off the viewer; raw place words a picture cannot show ("singing in a chapel with no one in it", "ringing emptiness", "an empty camp" twice; "burned books", "warning plaques" as possible writing); one orc face that could read young; the bulge phrase as a filter risk (not applied: the designer's rule). All others applied in `fix1.py`. The lessons went into unit-art.md rule 7 ("Only what a picture shows") and places.md step 2.

**Draws (Codex, `draw.sh`, three at a time):** 16 of 16 on the first call, no refusal, 87 to 249 s each. `check.py`: all 1254 square, the separator full height at 73 to 75% (one at 70.4%, which the cut follows), magenta 32 to 44% of the face strip and 0.0% of the painted panel. No vision read (unit-art.md section 10). Review page: claude.ai/artifact/DeYgwVoXU33REbRAEbQPZr, waiting on the designer's read.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
