---
id: E-0561
title: The shared place list: every combat location, building and the places around the fort, for unit splashes and event pictures
date: 2026-12-17
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one place list, built from the existing text concepts (every combat location, every building, the fort and around it), serve both unit splashes and event pictures, each place with a look line a painter can use?
verdict: "Yes: 960 places in 957 families (360 combat locations written from their own concepts, E-0553 fort and event places, faction homes, old venues), one list for splashes and events"
decisions: [D-1103]       # points 1703, 1704, 1705
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 1703): "first create list of places, since it is used by both splash arts and event arts correct? starting point: each of the combat locations, plus each building, plsu some like \"outside fort\", etc base them on the text concepts. do not use vision." Point 1693 had made one pool for both; the unit splashes still dealt from E-0552's 33 venue families, and E-0553's event places covered the battle lands only by type (six each), not the 360 combat locations.

## Setup

- `build.py write`: an Opus writer (claude CLI on the subscription, effort medium, E-0553 `llm.py`), 30 locations a call, 12 calls, three at a time. Each location's concept goes in: name, line, signs, lair, land, room names (E-0398 `curios/input.json` for the 230 older ones, `docs/design/location-concepts` for the 130 drafts, `v5/src/engine/data/locations.json` for names and rooms). Out: one look line (20-35 words, own materials, holders' signs but no people, no hour or weather), one material word, inside or out.
- `build.py build`: merges those with E-0553 `places.jsonl` (read only), the nine faction homes (`worldmap.json`) and the old splash venues not already named, into `docs/design/places.json` and `docs/design/places.md` (header: `places-head.txt`, links relative to docs/design). No pictures, no vision.

## Result

- **960 places in 957 families** (`docs/design/places.json`, `places.md`):
  - 360 battle locations, one per combat location, each with its rooms as spots, its lair, its type's weather and its concept kept beside the look;
  - 323 fort building rooms and 164 around the fort and the wild near it (E-0553);
  - 58 town and road;
  - 46 battle lands by type (E-0553's 60, minus 14 that repeat a combat location's name);
  - 9 faction homes;
  - 30 old splash venues (3 of the 33 already named).
- **The writer:** 12 of 12 calls, 360 of 360 lines.
  - Lines run 23 to 36 words, most 29 to 32.
  - Every line names materials. Stone leads with 106 of the 960 places; wood is about 1 in 23.
  - No people in any line. The 12 word hits are "figure casts", "man-sized", "deserted guard posts".
- **Sampled lines hold to their concepts.** The mermen's flooded mangroves have shell-and-coral totems and a wrecked rowing boat. The insects' forest is wrapped in silk with egg sacs and a mud hive mound.
- **Three families are kept double on purpose:** the main gate, the wall walk, the thrall mines.
- No pictures were drawn and no vision was used.

## Verdict

Yes: the list exists. Its 360 combat locations are written from their own concepts, so unit splashes and event pictures can deal from one list of 960 places instead of 33 venue families. Next: switch the unit-table deal (`location-pool.mjs`) and E-0553's deal to `places.json`; grow the small groups (faction homes, town and road).
