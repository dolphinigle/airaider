# The quest's five big titles: for who builds them into the game (folder 4, 1 January 2027)

Accepted by the designer, moving and with sound (D-1103 point 4342). See them: https://claude.ai/artifact/8ZfshrEpMtpJJoWmj8UxFQ. Five more, for the other quest conditions, come from folder 2 in the same form ([FIVE.md](FIVE.md)).

- **The numbers:** [titles.html](titles.html) is the whole player; its table `SC` has every piece, place, time and sound. 1600 x 900: times 1.2 for 1920 x 1080. `put(name, x, y, wide, …)`: x and y are the piece's middle, `turn` is round the point `px`, `py` (0 to 1). `strip` opens the paper strip and writes the words.
- **The pieces:** `assets/v6/quest-ui/titles`, the same names as in `titles.html`; sounds in `titles/sound`. Shown at most 475 wide on 1600, so they hold for 4K.
- **They replace** the two swords (E-0788), and the cloth banners and the ribbon titles of midquest-11, 14 and 15. The boss gets none: his full-screen intro names him.

| Title | When | How long |
|---|---|---|
| Combat Start | before every fight | 1.95 s, fading from 1.5 |
| Quest Complete, Quest Failed | the quest's end | until Continue |
| Blood Moon, Dread Fog | the quest starts under it | 3.4 s, fading from 2.85 |

**What the designer asked for:**
1. Figures are paper cut-outs without a sheet behind them, and move in steps like paper on a stick, 10 to 15 pictures a second (`on(t, n)`); strip and words are smooth and level.
2. At the clash only the two riders and the burst shake. The screen, the strip and the words never do. Nothing is darkened, nothing pauses.
3. The whole title fades as one sheet, not piece by piece: draw it into one layer (a CanvasGroup) and fade that.
4. Quest Complete: six of 36 mercenaries by chance, no two of one people (`WHO`), and two of ten treasures (`HOARD`), each throwing its own things. By the game's own dice for what is only seen, never the simulation's.
5. The interface at the top stays over the title; no head on the stage is covered.

The words are live text and go through the translations: on the strip the title, for a condition a second line of icon and text (its numbers from the quest's rules, not from the picture).
- **Where the sounds come from** (for the list of licences; all from `assets/v6/sound`, but for the music): hooves = effect/hooves-on-the-ground-1, lance = effect/wood-breaks-1, steel = effect/swords-clash-1, paper = effect/paper-or-cards-rustling-1 (these four unchanged); thump = effect/heavy-thump-on-earth-1, s-cart = effect/heap-of-wood-falls-1, s-failed = effect/great-bell-or-gong-1, s-cheer = ambience/cheering-crowd-1, s-fog = ambience/ghostly-moan-1, s-moon = ambience/wolves-1, s-complete = the game's music victory-settlement-randommind-medieval-victory-theme (these seven shortened, faded out, evened in loudness).
