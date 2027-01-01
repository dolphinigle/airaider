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
| town | Narrow timber houses stand side by side. | Smoke rises from the chimneys. | church bell |
| castle | Grey towers stand on either side of a gate. | Flags stream from the towers. | flags flapping |
| otherworld | Pieces of land with strange trees float in the air, a great moon behind them. | The pieces rise and sink slowly. | bright shimmer |

**Which place gets which:** [kinds.md](kinds.md), made by `kinds.py`; the table for the game is `kinds.json` (360 places, every one dealt). By the place's kind; by its land's kind where that says too little; 90 by hand, by what the place is. At the end of `kinds.md`: the places no banner fits well.

**Files:** `title_rows.py` writes the rows of the five titles of E-0791 `FIVE.md` and of the place banners (`place_rows.py`) in the game's form (`v6/apps/game/Playback/Titles/TitleRow.cs`) to `airaider-data/place-banners/rows.js`, which `play.html#<key>` there plays by the game's own rules (`?name=` puts in another name); `title_rows.py file KEY..` puts rows, pictures and sounds into the assets repo (`v6/quest-ui/titles.json`, `titles/`, `titles/sound/`) and leaves every other row as it is. Sheets, prompts and stills: `airaider-data/place-banners-work/`. A faction's region has a row for each country (`faction-s-region/<country>`, with its flag) and one without a flag.

**Where each sound is from** (all cut and faded from recordings in `assets/v6/sound`, whose list has the licences):

| In `titles/sound` | Recording | Licence |
|---|---|---|
| f-fire | effect/fire-crackling-1 | Sonniss GDC |
| f-bell | ambience/church-bell-1 | Sonniss GDC |
| f-merry | the game's music `hold-peritune-folk-dance`, first 3.3 s | CC BY 4.0, PeriTune: has to be named in the credits |
| f-cheer | ambience/cheering-crowd-2 | Sonniss GDC |
| f-drum | effect/drum-beat-2, whole | BigSoundBank, CC0 or Sonniss GDC |
| f-drums-far | ambience/war-drums-far-off-1 | CC0 or Sonniss GDC |
| f-nail | effect/hammer-on-wood-3, whole | Sonniss GDC |
| f-purse | effect/bag-of-coins-drops-2, whole | Sonniss GDC |
| f-coins | effect/coins-dropped-one-by-one-1, whole | BigSoundBank or Sonniss GDC |
| f-horn, f-horn-2 | effect/horn-blown-2 and -1, whole | CC0 (VSCO 2 CE) |
| p-leaves | ambience/leaves-rustling-1, 2 to 5.4 s | Sonniss GDC |
| p-wings | ambience/wings-2 | CC0 |
| p-wind | ambience/strong-wind-1, 0 to 3.4 s | as in `sounds.json` |
| p-snow | ambience/snow-sliding-2, 0 to 0.6 s | as in `sounds.json` |
| p-parrot | ambience/parrot-3, 0 to 1.2 s | as in `sounds.json` |
| p-frogs | ambience/frogs-and-toads-1, 2 to 5.4 s | as in `sounds.json` |
| p-plop | ambience/fish-splashing-3, 0 to 0.5 s | as in `sounds.json` |
| p-corn | ambience/reeds-and-grass-1, 3.6 to 7.0 s | as in `sounds.json` |
| p-eagle | ambience/bird-of-prey-1, 0 to 0.6 s | as in `sounds.json` |
| p-rumble | ambience/deep-rumble-1, 0 to 3.4 s | as in `sounds.json` |
| p-sand | ambience/sand-blowing-1, 0.5 to 3.9 s | as in `sounds.json` |
| p-gaps | ambience/wind-moaning-through-gaps-1, 0 to 3.4 s | as in `sounds.json` |
| p-stream | ambience/stream-or-river-1, 14 to 17.4 s | as in `sounds.json` |
| p-fish | ambience/fish-splashing-1, 0 to 0.9 s | as in `sounds.json` |
| p-waves | ambience/waves-on-a-shore-1, 3.4 to 6.8 s | as in `sounds.json` |
| p-gulls | ambience/gulls-2, 0 to 1.5 s | as in `sounds.json` |
| p-ice | ambience/ice-cracking-1, 0.4 to 1.6 s | as in `sounds.json` |
| p-bats | ambience/bats-1, 1.2 to 4.0 s | as in `sounds.json` |
| p-pebbles | ambience/pebbles-or-dust-trickling-1, 4 to 5.5 s | as in `sounds.json` |
| p-torch | ambience/torch-1, 0.5 to 3.9 s | as in `sounds.json` |
| p-bell | ambience/small-bell-2, 0 to 1.7 s | as in `sounds.json` |
| p-church | ambience/church-bell-1, 0 to 3.1 s | as in `sounds.json` |
| p-flags | ambience/cloth-or-banners-flapping-1, 0 to 3.2 s | as in `sounds.json` |
| p-shimmer | ambience/bright-shimmer-1, 4.4 to 7.8 s | as in `sounds.json` |

## Result

- **The five titles are accepted** (point 4352: "five new banners look great"), in the assets since 4f3a43365.
- **The forest is accepted** (1 January 2027, the designer, passed on by folder 4: "forest banenr looks great."). Its first drawing had dark crows that vanished before the dark trees, and trees that repeated; a white pigeon, a birch and a beech were added.
- **The other 17** are drawn in the same manner, one sheet each, none drawn twice. Haiku on stills at .5, 1, 1.6 and 2.4 s: every one told at a glance, names whole, no head of the stage covered. What it asked for on the way was nearly always the same: **the small thing that moves was too small** (frog, flags, eagle, ice, falling stone, stars); they were made larger. Left as it is: the same tree or wall stands twice in a banner, as in the accepted forest. A few last touches after the last look were looked at by nobody (river: one more clump of reeds, a larger fish; jungle: a smaller parrot; desert: the sand lower). The designer has not seen the 17 yet; nobody has heard the sounds.
- **Two pictures that change places (wings up, wings down) keep one scale, not one width** (`scale` in the row): a bat with its wings down is half as wide.

## Next

The designer looks at the 17; then `status: done`.
