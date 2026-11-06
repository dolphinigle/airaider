---
id: E-0095
title: Four-up client hint sketches from one gpt-image-2 call: type, element and style
date: 2026-11-06
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Can one gpt-image-2 call draw four client hint sketches (sculpture, painting, book, counterfeit) in a 2x2 sheet so that a reader can tell the commission type, the relic Element and the relic Style, and is one four-up call better than four separate calls?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399, this session): the client gives the player a sketch hint (a stick figure, a photo, anything); the player must identify (1) the relic type (book, sculpture, map...) and (2) the inspirations behind it from the list, tested for every Element and every Style of the relic qualities (D-0299: 6 Elements, 11 Styles). Also: split one call into four sketches if possible, and test one four-up call against four calls and note the prices. The designer's point is gameplay, not accuracy, so a result where everything is solved at once means the hints need a difficulty dial.

## Setup

`lab4.mjs`: 17 four-up calls (gpt-image-2, 1024x1024, quality low, jpeg) cover all 66 Element x Style pairs plus 2 repeats = 68 panels; each sheet has a sculpture, a painting, a book and a counterfeit. The same prompt for the first 8 sheets' 32 panels is also sent as 32 single calls (1024x768, the smallest size). `lab5.mjs`: two harder tiers (oblique, cryptic) for 4 sheets each. Panels are cropped by quadrant; blind zero-context Opus readers choose type (9 options), element (6) and style (11) from the image alone. Raw sheets and crops in `raw/` (gitignored). The OpenAI API key was used with the designer's go-ahead; spend about $0.35.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
