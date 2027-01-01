---
id: E-0791
title: The quest's big banners as one set: Combat Start, the boss, Quest Complete, Quest Failed, Blood Moon and Dread Fog, moving and with sound
date: 2027-01-01
status: running
type: lab
question: How do all the big banners of a quest look and move as one set, each at home in the game's own style?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 1 January 2027, to folder 4: "ok i think you want to mock how the quest banners look, like combat start, quet victory, etc." No ornament by code (D-1103 point 4337); no darkening and no pause in a fight (4337).

## Setup

One page, each banner played on its button over the same stage (`airaider-data/combat-start-page/` is the pattern: canvas, drawn pieces, the game's own sounds). Pieces: E-0789 (`assets/v6/quest-ui`: ribbon, clash, two swords, cloth, rod, red-moon, fog-faces, treasure) and two sheets drawn here (`prompts/`, `draw.sh`, `cut.py` to `cut/`): ribbon-lost (torn slate), ribbon-boss (black, claws), wreath, boss-skull, shield-split, rays. The first emblems sheet had a ribbon through each; drawn again without.

| Banner | What moves *(Claude's plan)* | Heard |
|---|---|---|
| Combat Start, 1.3 s | as E-0788 | sword-drawn, swords-clash |
| The boss, about 2 s | the skull drops in and lands with a jolt, the black ribbon unrolls with the boss's name, embers | great-bell-or-gong, ambience/huge-beast |
| Quest Complete, stays | the rays turn slowly, the wreath pops, the red ribbon unrolls, paper snips, the treasure rises | a victory cue, cheering-crowd, coins |
| Quest Failed, stays | the split shield falls and bounces once, the torn ribbon drops open, ash | heavy-thump-on-wood, a low bell |
| Blood Moon, about 2.5 s | the red moon rises behind everybody, the cloth, dyed dark red, rolls down from its rod: name and what it does | wolves |
| Dread Fog, about 2.5 s | the faces drift through the room, the cloth grey-green | ghostly-moan |

**The designer: "by mock i mean codex mock" (D-1103 point 4340).** So the six are painted as whole screens (`prompts/screens/`, `raw/pics/screens/`; the accepted pictures of each scene attached, `refs/`), looked at by Haiku (`look.py`). Page: https://claude.ai/artifact/8ZfshrEpMtpJJoWmj8UxFQ, source `airaider-data/quest-banners-page/`. The boss's ribbon sloped at first (`boss-sloping.png`) and is painted again.

## Next

1. The designer's word on the page. 2. Then the accepted pictures into concept-art.md, the pieces cut from them (the two sheets here where they fit) into `assets/v6/quest-ui`, the table above as timing to folder 3.
