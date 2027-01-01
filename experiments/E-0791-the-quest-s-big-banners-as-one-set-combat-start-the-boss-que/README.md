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

**Two more styles.** The designer on the painted cloth: "this style really conflicts with our style of the gmae"; they asked for "our ui / newspaper esque aka woodcut" and "one more style which is the sprite style", "so i can compare which one better". `styles.py` writes both prompts of each moment; every picture is an edit of the cloth one, so only the banner differs. `wood/`: cream paper, dark ink, a colour woodcut round the words (attached: woodcuts.md's vivid sample and "Smithy built!"). `sprite/`: the sprites' own rendering words, chunky shapes, thick outlines. Haiku: all words right, no face covered, 7 to 9 of 10 each; the Blood Moon on paper and the fog ribbon may slope a little.

**Cut out (point 4342).** The designer: the woodcut "definitely matches the game better. but i think we dont want FULL paper behidn it? like the drawisng should be cutouts or something?" `cutouts.py`: A `cut-strip/`, the figures cut out with a rim of paper, the words on a narrow strip; B `cut-free/`, the letters cut out too. Combat Start painted both ways; Haiku: both free of the sheet, A level, B may slope, both a little busy. The other five wait for A or B.

**A (point 4342):** "A is best. i think you want to animate it, e.g., make the horsemen joust behind the text. ok lets do in that style". All painted in A (`raw/pics/cut-strip/`). **The boss's banner is dropped:** the designer: "the boss one is wrong isnt it"; the quest's boss is The Hollow Marshal, and his accepted full-screen intro (`midquest-3`) already names him.

**The joust** (`airaider-data/quest-banners-page/joust.html`; pieces `prompts/pieces-riders.txt`, `pieces-combat.txt`, cut to `cut/w-*`), 1.9 s *(Claude's)*: the strip snaps open (.05 to .24), both riders gallop in from the edges behind it in steps of 1/15 s, like paper figures on sticks; they meet at .82 (burst, the strip jolts, a breath of standstill), ride past each other and out by 1.52, the strip closes by 1.94. Hooves, a lance that breaks, steel. Nothing is darkened; the interface lies over the riders.

## Next

1. The designer's word on the joust and the four stills. 2. Accepted: the stills into concept-art.md, the other four's pieces drawn apart and moving, all into `assets/v6/quest-ui`, timing to folder 3; its other quest ribbons follow.
