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

## Round 2: samples at places from the list (2026-12-17)

The designer: "can you sample a few events/mercs with these locations first to see what kind of writing style you need". `samples.py` writes nine prompts in the E-0559 formats (events 1536 × 1024; splashes in the unit format), each set at a place from `places.json` with its look line word for word; `draw.sh` draws them on the Codex subscription, nothing attached.

| id | kind | place (group) | tests |
|---|---|---|---|
| e1a / e1b | event | The webbed forest (battle) | A/B: the written look line against the raw concept (line; signs) |
| e2 | event | The lime burners (fort, Work Yard) | an E-0553 fort line |
| e3 | event | The wrecked galleon (wild near the fort) | an E-0553 outdoor line |
| e4 | event | The house bridge (town) | a line with "shop signs" |
| m1a / m1b | splash | The burning forest (battle) | the same A/B on a splash; "red sigils" |
| m2 | splash | The Elves' home (faction home) | a thin one-line place |
| m3 | splash | The assay office (old venue) | an old venue line, "set above the street" |

A zero-context Opus read (medium) before drawing flagged, in the place lines: "red sigils" and "shop signs" invite lettering; "set above the street" and "a tunnel street" cannot be shown; in thick fog a place's objects vanish; the raw concept's "husks, burrows" is too vague to draw; the faction homes' looks carried map notes ("a great city, north-east"), fixed at the source in `build.py`. The scene faults it found (a face under a hand, a hard light in thick fog, a catgirl's scarf "tail", a hand in a chest-up portrait) were fixed; the place lines were left as they are, since they are what is tested.

**Result:** all nine drew on the first call, 74 to 91 s each, no refusal.
- Events are 1536 × 1024; splashes are 1254 square, with the faces column about 41% magenta and none on the painted panel; all fully opaque.
- Code checks only: no vision read, since no function needs one (art.md section 7).
- The pictures are in the "Places in use" section of the [Art rules and samples](https://claude.ai/artifact/KqXMb5uVZmovBeFAFXgkHR) page; sources in `raw/pics/`.
- **The designer's read (D-1103 point 1709):** A and B are about the same; the house bridge (e4) is "very very good"; overall good. The burning forest splash lacks contrast between the unit and the place. So the place lines stay as written, and contrast is allowed when needed, not always.

## Round 3: the contrast demo (2026-12-17, point 1709)

Three more on the same call, all drawn in 77 to 96 s, no refusal, sizes and layout right:
- `m1c`: m1a's prompt plus a contrast line (a cool pale rim light tracing the outline against the warm fire, the scene a step darker and softer);
- `m1d`: no line, outfit and scale colours chosen against the place's (steel, pale blue-grey, white, silver-green against red fire);
- `e1c`: e1a plus the event contrast line.

They are on the samples page, "Contrast demo". The designer first liked the line (point 1712), then dropped it: "i think the contrast line just remove", "its fine without it" (point 1714). No prompt carries it.

## Verdict (round 2 and 3)

Places draw well from plain concrete words. The written look line and its raw concept drew about the same, so the lines stay as written. What spoils a place is words that cannot be shown, or that read as lettering. The designer prefers the raw concept in general (point 1713): `places.json` now gives each place its prompt `words` (the concept where it has one) and flags 85 places whose words may draw as lettering. No contrast line (point 1714).
