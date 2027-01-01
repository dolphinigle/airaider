---
id: E-0793
title: The place's name opens a quest: one woodcut banner a kind of area, 18 of them
date: 2027-01-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does one small moving woodcut a kind of area, with the place's own name on the strip, open a quest well?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants a banner at the start of a quest, before anybody talks, one a biome or area ("for example [Dragon woods]"): D-1103 point 4348; the style is point 4342's. Does a calm moving woodcut of the kind of area do it? The designer judges the forest first; the other 17 follow only after that.

## Setup

Same strip, style, length and rules as the five titles (E-0791 `FIVE.md`): cut-outs drawn by Codex on the subscription, looked at by Haiku, moved by the page. No people, no story: what stands there grows out behind the strip and one thing in it moves. One short sound each, no trumpet.

**The 18** (the list is folder 4's; the sentences and sounds are Claude's):

| Banner | What is seen | What moves | Sound |
|---|---|---|---|
| forest | Old oaks and dark firs stand close together. | The trees sway and three birds fly up. | leaves, wings |
| snowy-woods | Firs stand with thick snow on their branches. | Snow slides off a branch. | snow sliding |
| jungle | Palms and broad-leaved trees are hung with creepers. | A parrot flies from one tree to another. | parrot |
| swamp | Bare crooked trees stand in reeds and dark water. | A frog jumps from one leaf to the next. | frogs |
| hills | Green hills carry hedges, a lone tree and a field of corn. | The corn bends in the wind. | breeze |
| mountains | Steep grey peaks stand one behind another. | An eagle circles before them. | bird of prey |
| volcano | A black mountain has a glowing mouth. | Smoke rises and sparks jump out. | deep rumble |
| desert | Sand dunes lie around two palms and a red rock. | Sand blows off the top of a dune. | sand blowing |
| wastes | Cracked ground carries dead trees and a big animal's ribs. | A dry bush rolls past. | wind through gaps |
| river | Willows and reeds stand at the water. | The water runs and a fish jumps. | fish splashing |
| coast | Cliffs stand over the sea. | Waves roll in and gulls glide. | waves |
| ice | Blue blocks and spikes of ice stand up. | A piece breaks off and slides down. | ice cracking |
| cave | A dark cave mouth has stone teeth above and below. | Bats fly out of it. | bats |
| ruins | Broken columns and an arch are overgrown with ivy. | A stone falls from the arch. | pebbles |
| temple | A temple front has columns, steps and two fire bowls. | The fires flicker. | small bell |
| town | Narrow timber houses stand side by side. | Smoke rises from the chimneys and a window lights up. | church bell |
| castle | Grey towers stand on either side of a gate. | Flags stream from the towers. | flags flapping |
| otherworld | Pieces of land with strange trees float in the air, a great moon behind them. | The pieces rise and sink slowly. | bright shimmer |

**Which place gets which:** [kinds.md](kinds.md), made by `kinds.py`; the table for the game is `kinds.json` (360 places, every one dealt). By the place's kind; by its land's kind where that says too little; 90 by hand, by what the place is. At the end of `kinds.md`: the places no banner fits well.

**Files:** sheets, prompts and stills in `airaider-data/place-banners-work/`, the player in `airaider-data/place-banners/places.html#forest` (`?name=` puts in another name).

## Result

Running: the forest.
