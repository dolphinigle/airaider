---
id: E-0754
title: Where every voice clip of v6 plays, and whether Haiku must choose the clip for the written lines
date: 2026-12-30
status: done
type: lab
question: Where in v6 does each of the 25 kinds of voice clip play, and must an AI choose the clip for every written line?
verdict: "every one of 347,424 written lines has its expression, read by Haiku: 18 of 1,200 plainly wrong; where each clip plays stands in places.py"
decisions: [D-1103]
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

**Speaking in turn (points 3890, 3891):** the page's tab `#turns` plays it on the accepted paper and report (`scenes.json`: the faces' places in the pictures and the kind for each comment). Browser check: one face at a time, in order, all quiet once the tab is left. The pause between two was 0.35 s, "way too fast"; then 1.5 s; then one at random instead of all in order (point 3894).

**Lines written again later:** the crybaby's, 69 of the coward's and 55 of the klutz's (points 3888, 3900) got their expressions anew on 2026-12-30, 2,004 lines, none missing. `run` knows a line by its place, not its words: before asking again, take the changed ones out of `raw/expr/<archetype>.jsonl`.

**The four dispositions of B37 (2026-12-31):** their 6,552 lines that need one have their expressions too; no voice is left out any more (`OLD` in `expr.py`). `raw/expr` of the coward, crybaby and klutz is a second reading, made after `final/` was built: as good, and `final` would write it over the saved one, so put those three back after it (`git checkout`).

## Verdict

Haiku should read every written line once. The places wait for the designer.

## Next

**The run (points 3879 to 3881), `expr.py`:** 341,964 lines (the everyday remark is out; the three dispositions whose lines are written again wait for B37), up to 100 lines of one personality a call, told who they are and how they talk. First two personalities, 3,760 lines: 7 of 600 plainly wrong (1.2%), $0.10, 74 s at twelve at once. **Done, 2026-12-30:** all 347,424 lines (the two gagged thralls too) in 66 minutes at sixteen at once, about $8.70 by the CLI's prices, on the subscription; none without an answer. Opus over 1,200 at random: 18 plainly wrong (1.5%). Commonest: Asking 20%, Telling 14%, Worried 10%; the rarest, Thankful, 1%. `run` goes on after a stop; `judge N`, `final` (-> `final/<archetype>.json`, in the order of E-0684 `final/`). The envoys' greetings are not read: their ten clips go by favour (point 3881, FT-178). Then the 18 voices, the captives' line.

**The comments of point 4339 (E-0684 README "RESUME"), group by group:** group 1, 1 January 2027: 58,058 lines at the 22 quest moments, 48 minutes at four calls at once, $1.58, none without an answer. The clicks written for every skill have their clip already and are not read. Group 2, 2 January: 158,340 lines at a curio, $4.59, none without an answer. Group 3, 2 January: 95,004 lines as a fight starts, $2.64, none without an answer. Group 4, 2 January: 119,132 lines at quest mods, lands and in the week, about $3.10, none without an answer; the lines of a building have the clip of a new job and are not read. Group 5 and the general shouts, 2 January: 142,129 lines, $3.98, none without an answer. All of point 4339 is done.
