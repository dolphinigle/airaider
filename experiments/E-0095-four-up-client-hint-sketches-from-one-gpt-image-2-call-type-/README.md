---
id: E-0095
title: Four-up client hint sketches from one gpt-image-2 call: type, element and style
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Can one gpt-image-2 call draw four client hint sketches (sculpture, painting, book, counterfeit) in a 2x2 sheet so that a reader can tell the commission type, the relic Element and the relic Style, and is one four-up call better than four separate calls?
verdict: one gpt-image-2 call can draw four hint sketches in a 2x2 sheet at $0.0079 ($0.002 per sketch), 2.4 times cheaper than four calls ($0.0047 each) with no readability loss; readers solved type and element 100% and style 94% at the plain tier, so the hints need a difficulty dial (oblique and cryptic tiers drop to 75 to 88%)
decisions: [D-0399]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399, this session): the client gives the player a sketch hint (a stick figure, a photo, anything); the player must identify (1) the relic type (book, sculpture, map...) and (2) the inspirations behind it from the list, tested for every Element and every Style of the relic qualities (D-0299: 6 Elements, 11 Styles). Also: split one call into four sketches if possible, and test one four-up call against four calls and note the prices. The designer's point is gameplay, not accuracy, so a result where everything is solved at once means the hints need a difficulty dial.

## Setup

`lab4.mjs`: 17 four-up calls (gpt-image-2, 1024x1024, quality low, jpeg) cover all 66 Element x Style pairs plus 2 repeats = 68 panels; each sheet has a sculpture, a painting, a book and a counterfeit. The same prompt for the first 8 sheets' 32 panels is also sent as 32 single calls (1024x768, the smallest size). `lab5.mjs`: two harder tiers (oblique, cryptic) for 4 sheets each. Panels are cropped by quadrant; blind zero-context Opus readers choose type (9 options), element (6) and style (11) from the image alone. Raw sheets and crops in `raw/` (gitignored). The OpenAI API key was used with the designer's go-ahead; spend about $0.35.

## Result

All calls succeeded; the quadrant crop worked every time (the model respected the 2x2 layout and drew no text). Blind readers (Opus, who saw the type, Element and Style lists), correct share:

| Set | n | Type | Element | Style | All three |
|---|---|---|---|---|---|
| Plain, four-up (66 pairs + 2) | 68 | 100% | 100% | 94% | 64 |
| Plain, four-up, same 32 combos | 32 | 100% | 100% | 88% | 28 |
| Plain, four single calls, same 32 | 32 | 100% | 100% | 88% | 28 |
| Oblique, four-up | 16 | 88% | 81% | 88% | 10 |
| Cryptic, four-up | 16 | 100% | 81% | 75% | 9 |

Chance: type 11% (nine options), Element 17%, Style 9%. The few style misses were Elven, Arabesque and Martial. Counterfeit sketches were always recognised (a relic pinned up with tracing lines and a magnifier).

Prices (gpt-image-2, quality low; image output $30 per million tokens, text input $5 per million, from the public list and not confirmed on OpenAI's page): one four-up call at 1024x1024 used 196 image output tokens and about 400 text input tokens, about $0.0079 per sheet or $0.0020 per sketch; one single call at 1024x768 (the smallest size it accepts) used 134 output and 133 input tokens, about $0.0047 per sketch. So four-up is 2.4 times cheaper per sketch, each sketch is about 500 px, and the four-up result matched the single-call result on the same combos. Spend for this experiment about $0.35.

Part 3 (wide four-up, `lab6.mjs`) and part 4 (a different art style per quadrant, `lab7.mjs`), both 1024x768 with landscape panels of about 500 x 380 px. Readers (`score3.mjs`): wide plain 32 panels, type 100%, Element 100%, Style 91% (29 fully solved); wide mixed art styles 32 panels, 97%, 97%, 91% (27 solved); wide cryptic 16 panels, 94%, 81%, 75% (9 solved). Mixed media used a real photograph, a crayon stick-figure doodle, a ballpoint sketch, a watercolour wash, a charcoal drawing and a blueprint; each read well at n = 5 or 6 (blueprint style was the weakest at 60%). Price: a wide four-up call used 134 image output tokens and about 400 text input tokens, about $0.0060 per sheet or $0.0015 per sketch (cryptic prompts about $0.0065); the art style mix does not change the price; the text prompt is now a third of the cost. Total spend for the experiment about $0.45.

Samples and a playable version: https://claude.ai/artifact/HSZ2xZA2fxEA3txQ3Feg2J . Caveats: Opus readers are strong and saw the lists, so human players will do worse; n = 16 per hard tier; one prompt per tier; the prompt named the Element and Style imagery explicitly in the plain tier.

## Verdict

Wide (1024x768) four-up sheets cost $0.0015 per sketch and read as well as square ones, and mixing art styles per quadrant costs nothing and reads as well. Four-up hint sheets are the cheap way to produce client hints (two tenths of a cent each) and they read well. The plain tier is a lookup, so difficulty has to come from the hint style (oblique, cryptic) and should be calibrated with real players, not Opus. Open for the designer: images need a plain-text fallback, and whether the Element and Style lists (6 and 11) are the right answer space for the guess.

## Next

Optional. The follow-up it suggests.
