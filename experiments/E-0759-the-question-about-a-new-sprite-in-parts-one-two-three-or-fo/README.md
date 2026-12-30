---
id: E-0759
title: "The question about a new sprite in parts: one, two, three or four prompts"
date: 2026-12-30
status: done
type: lab
question: Does Haiku mark a new sprite better when the one long question is asked as two, three or four short ones at the same time?
verdict: "Yes, as two prompts: effects 46 right of 61 for 25 of 42, swaying as good as alone but for loincloths, body and hands the same; a close-up puts the glow on the blade (48 of 51 for 37)"
decisions: [D-1103]
commit:
---

## Question

E-0738's question had grown to about 2,400 words, and swaying things came out shy in it (9 things found on 12 game-drawn people, 17 with a question of its own; E-0744). The designer (D-1103 point 3914): "propose what youd like to separate the prompt to. eg 2? 3? then propose what each one does and demo". If the parts agree no better with each other than the whole does with itself, only the swaying gets its own prompt.

## Setup

- `parts.py`: E-0738's own words, sorted by subject and not rewritten: **body** (points, eyes, what holds it up, others, the part that stays, what is drawn wrong), **hands** (what is held, glow, before or behind, in the air, the blow, the attack, the thing worked at), **life** (effects, what pours). Swaying is the fourth (E-0744 `swaylook.py`).
- `run.py`: 10 of E-0738's `demo16.py` people (2 drawn by the game), 3 rows each, every way read twice: whole; body + hands together; body; hands; life. 300 Haiku calls, 8 at once.
- `measure.py`: the answers of one way are merged and go through E-0738 `read.py build`. Each point is judged against the middle of the four reads of the other two ways, and against its own second read. That is agreement, not proof that a point is right.

## Result (30 December 2026)

300 calls, none failed, none asked twice.

- **Body, hands, held things: the same whichever way.** Off by over a tenth of the height: body 1 to 2%, hands 9 to 10%, held ends 8 to 11%. Body and hands apart is worse for held things (in one read only: 14%, 9% in the other two), so they stay together.
- **Effects are better in a prompt of their own** (`extras.py`: Haiku looks at each mark alone, not told who made it): one prompt 42 marks, 25 right; its own 61, 46 right. The one prompt missed the frost on an icy axe in five pictures.
- **Where the blow lands is marked far too often, and more so in the parts:** 23 marks, 5 right; 37 marks, 4 right. Asked only where the text's column names something struck (`named.py`), the right ones stay and 14 wrong ones go. The strict look also refused some that are fair (a pick against a rock). Inside the effects prompt (`final3.py`) the wrong ones went too, but the effects came out worse (40 of 68 right): not taken.
- **Swaying** (E-0744, 12 game-drawn people): 5 sway from the one prompt, 8 from its own; one tail only the one prompt found.
- **Time and cost:** slowest answer 24 s for 27 s, tokens 10% more, swaying not counted.
- `measure.py`'s "effects found" flatters the parts (two and three share the same effects answers): use `extras.py`.

**The proposal** (point 3919; page tab "The question in parts" of https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn, built by `demo.py`, words in `words.json`): prompt 1 body and hands, 2 what moves by itself, 3 what sways.

## Prompts 2 and 3 joined (point 3921)

`joined.py`: 26 people, the row with the standing picture, read twice, with a stricter rule for swaying (a fifth of the height, at most two, "find odd if it hung still").

- **Swaying:** joined and alone name the same capes, ponytails and tails, but for one tail (a loincloth was named instead). Joined leaves out most loincloths (5 people have one only when asked alone).
- **Effects** (`judge2.py fx`, blind): joined 62 marks, 46 right; alone 77, 53 right. Only this row is touched: the other two rows' effects question stays as it is.
- So joining costs little: **two prompts, not three**, with the close-up of each swaying thing after it.

## The blade's glow (point 3923)

`judge2.py glow`, 105 blades, axe heads and points, blind: circles good on 78, one on the handle on 16, beside it on 11; the dot where the handle ends is right on fewer than half. The split does not cure it. **A close-up does** (`glowlook.py`, the 51 weapons of prompt 1): Haiku draws the outline of the part, code puts the circles down its middle: good on 48 (37 before), on the handle on 1 (8 before), the dot right on 38.

## Verdict

**Two prompts (point 3924: "ok two prompts sound fine. ok ill trust the rest to u"):** body and hands; what moves. Then close-ups: of each weapon, of each swaying thing.

## Built in (30 December 2026)

- E-0738 `question.py` `main()`, `moves()`, `STRICT` (the one rule for swaying); `read.py ask()` sends both at once and joins the answers; `closeup.py`; `columns.py struck()`: the spot of the blow only in work pictures whose text names something struck.
- **Everybody read before:** E-0738 `again.py` (prompt 2 and the weapons' close-ups for the 6,212 mercs and thralls; first answers kept, `final.py build` lays the new ones over them; unit `airaider-sprite-again`, log E-0737 `raw/again.log`, stop `raw/STOP-again`). Enemies: `bulk_units.py` started again from the first file (old results: E-0744 `raw/bulk-one-prompt`), body answers kept. Then `airaider-sway-look` with the strict rule.
- Tried on 4 new people, 4 read before and 5 enemies: all complete.

## Next

When `airaider-sprite-again` has ended: `final.py build`, then the pairs. A unit drawn during the game asks the same two prompts: v6's own code takes the words from `question.py`.
