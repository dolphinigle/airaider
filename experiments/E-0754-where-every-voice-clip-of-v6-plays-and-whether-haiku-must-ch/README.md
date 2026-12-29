---
id: E-0754
title: Where every voice clip of v6 plays, and whether Haiku must choose the clip for the written lines
date: 2026-12-30
status: done
type: lab
question: Where in v6 does each of the 25 kinds of voice clip play, and must an AI choose the clip for every written line?
verdict: "19 places proposed; yes, Haiku reads each of 402,000 lines once: 2.7% plainly wrong, against 27% with one kind a place"
decisions: []
commit:
---

## Question

The designer, 2026-12-30: "we have just finalized voices in the game, specifically what voices grunts etc are avilable for each merc. Pls scour the entire v6 designs / games etc, then propose with an artifact where these voices are to be used." / "And whether any haiku work is required".

## Setup

- Read: [voices.md](../../docs/design/voices.md), [sound.md](../../docs/design/sound.md), [concept-art.md](../../docs/design/concept-art.md), [v6-modules](../../docs/design/v6-modules/README.md), [v6-rules.md](../../docs/design/v6-rules.md), the 313 moments of [archetypes.md](../../docs/design/archetypes.md).
- `places.py`: the proposal itself, a row a use; `new=1` is *Claude's*, the rest was settled before.
- `trial.py label | judge | sum`: 30 of the moments, 20 lines each from E-0684 `final/`, 600 in all. Haiku and Opus (low effort) each choose one of 19 kinds for every line; "one kind a place" is the commonest answer of Haiku at that moment, as good as that way can be. Opus then reads line and kind, not told where the kind came from, and marks what a player would notice as wrong.
- `page.py`, `page.html` build `raw/page`: https://claude.ai/artifact/JzhwVgJ5YqH6fAQAX7Kns2 (slug `91b9fb64-fc31-4519-a977-bc14c0554b59`). The clips are four recorded sets of E-0749 and E-0751; the kinds beside the example lines are Haiku's (`examples.json`).

## Result

| How the clip is chosen | Plainly wrong, of 600 |
|---|---|
| Haiku reads the line | 16 (2.7%) |
| Opus reads the line | 1 (0.2%; the judge is Opus too) |
| Always Telling | 23 (3.8%), but the same three clips every time |
| One kind for each moment | 162 (27.0%) |
| By chance | 350 (58.3%) |

- Only 30% of a moment's lines share its commonest kind: archetypes answer the same news differently.
- **Size:** 386,120 lines of mercs and thralls (all but the moments with a fixed kind: their page, a job, a quest, a relic, a bed, a curio), and 16,200 of the envoys (9,900 greetings, 6,300 at quests). 600 lines took 109 s of Haiku in six calls and $0.0165 by the CLI's prices: about 1¼ hours at sixteen calls at once, about $11 by that price, on the subscription.
- One answer gives clip, face and pose *(Claude's)*.

**Found missing on the way:**
- The envoys have lines and no voice: 18, a man and a woman a faction (E-0725: "one voice a gender in each faction").
- The one line a captive says when uncovered (point 3847) is not written: about 200.
- 156 of the 1,149 Hello clips know the player already ("You again?!"), so a new recruit's greeting takes its clip from the line.
- The sound words of quest places (`places.json`) are v5's: 147 of v6's 4,320 rooms and 16 of its 4,680 curios have a name that is in it. 1,457 of the curios are people and need a man's or a woman's voice.

## Verdict

Haiku should read every written line once. The places wait for the designer.

## Next

On the designer's word: the rules into sound.md and voices.md, then the run (`trial.py`'s prompt, one archetype a call).
