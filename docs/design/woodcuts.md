# Woodcuts and wood carvings: the core guide

Read this before asking for, drawing or placing any woodcut in v6. It names the kinds, says where each goes and gives the words for the painter. All of it is settled by the designer (D-1103 points 2885 to 2899) but for lines marked *Claude's*. Samples side by side: [Woodcut styles](https://claude.ai/artifact/Ws4jHruuqTpQtdtw7MKkS1) ([E-0692](../../experiments/E-0692-woodcut-and-wood-carving-styles-for-v6-the-core-kinds-named-/README.md)).

**The buildings' backgrounds are drawn (FT-141, section 2).** **The newspaper's adverts and small news are drawn: section 4.**

## Which one

| Name | Use it for | Style | What is left |
|---|---|---|---|
| **Vivid Woodcut, colour** | Decoration that serves as interface: dividers on a page that is a map or a game board (the research tree), the tug of war on Terror, the name of trust on the Embassy's sheet | A late Gothic book woodcut, hand-coloured | Drawn when a screen needs one |
| ~~World map~~ | Not a woodcut any more: the world map is in the sprite style (point 3138, E-0704) | | |
| **Vivid Woodcut, sepia** | Plain decoration: empty space on a sheet, a quiet week, the end of a short list; separators on a report (the end of the week) | The same drawing in one light brown ink | Drawn when a screen needs one |
| **Background Woodcut** | Faint, behind the facts, on a few pages only: a unit's page, a building's page | The merc card's fine airy line drawing with long curving plants | Units: [art-on-paper.md](art-on-paper.md). **Buildings: done, all 53 (point 3688)** |
| **Wood Carving** | The narrow strip beside a picture or at a row's left end | Cream ornament cut from a coloured ground: [wood-carvings.md](wood-carvings.md) | Nothing: 55 buildings, mercs, thralls, captives and relics are done |
| **Newspaper Engraving** | The newspaper only | Thin even pen lines, a full scene in a frame | Nothing: 404 adverts, 200 small news, 105 large pictures |

**Choosing, in order:** Is it the newspaper? Engraving. Does it stand behind words and numbers? Background Woodcut, and only on the pages named above; everywhere else the paper behind facts is clean. Does it separate or show something the player reads? Vivid, colour. Does it only fill a gap? Vivid, sepia. Does it stand beside a picture as a narrow strip? Wood Carving.

**The style is the hand; the subject is something else.** A merc's background shows an animal because it is a merc's; a building's shows its things. Do not carry a subject over with a style.

## 1. Vivid Woodcut

The designer picked it from six medieval styles (E-0690 round 8): "E looks the best"; "we want this to be the key woodchip style for the VIVID ones."

![Vivid Woodcut, colour](../img/concept-art/paper/style-vivid-colour.jpg)

![Vivid Woodcut, sepia](../img/concept-art/paper/style-vivid-sepia.jpg)

- **One style, two inks.** Coloured only where it serves as interface; otherwise sepia.
- **It stands free on clean paper:** no frame, no sky, nothing behind it; never under a word, a number or a sign.
- **Full strength.** Sepia lines average #B18051 on the cream sheet (measured on Morale); a drawing that comes out darker or redder is toned to that (E-0690 `mock/assets.py` `wood()`).
- **As separators on a page of reports they are sepia too** (points 2911 to 2932, the end-of-week report): a thin vine as long as its column, 24 to 35 px high, with one small thing in its middle; each a loose piece that goes up and down with the group under it. Not along the page's outer edge ("it makes it too busy"). Low strips (forest, fields) close a column.
- **All woodcuts on one page are one hand:** draw a new one with the page's others attached as the style, at the same scale. Drawn apart, the lines came out twice as thick and "obviously very mismatched".
- **The scene must not look like news, an event or a job to do.**
- **In a mockup sent to the artist** a stand-in is an empty space, or the accepted woodcut itself; the prompt says which.

**Asking for one:** attach the sample above in the ink you want. The prompt, with its scene in capitals:

> The attached picture shows the style: draw a new scene as if the same medieval woodcutter had cut it on the same day. Take nothing else from it.
>
> SCENE. THE SHAPE (Landscape picture, 4:3; or very wide, 3:1), THEN TWO TO FOUR PLAIN SENTENCES.
>
> STYLE. A late 15th century book woodcut like the Nuremberg Chronicle: sturdy figures in late Gothic dress, angular folds, little towers and roofs, bold carved outlines, short straight parallel cuts for shade on one side only. The scene stands free on the empty ground: no picture frame, no sky.

- **Sepia** ends: "One ink only, a light warm brown, on plain white; no other colour. No words, no letters."
- **Colour** says "bold carved dark brown outlines" and ends: "filled with a few flat matte inks: brick red, ochre yellow, leaf green, dull blue, a little violet. No gradients, no shine. Plain white ground. No words, no letters."

The research tree, Terror's tug of war, Morale and "Smithy built!" were painted in an earlier woodcut. Those pictures stay; the game's real pieces are drawn in this style (point 2895).

**The nine headings of the Embassy (points 3875 to 3878), done:** a scene of the faction's people at the left and the right, the middle open for the name of the step of favour, about 3:1, 2,172 px wide, shown across the whole sheet (658 of a screen 1,672 wide). Assets `v6/faction-woodcuts/<faction>.webp`, white ground, laid on the paper with multiply; `middle.json` says where the open middle is and the ink of the name. The name is live text, Merriweather 900, as large as fits, on one line or two; never wider than the open middle. Scenes, prompts and drawing: [E-0753](../../experiments/E-0753-the-envoys-talk-on-the-embassy-s-faction-page-100-lines-for-/README.md) `friezes.txt`, `friezes.py`, `friezes.sh`, `file_woods.py`.

## 2. Background Woodcut on a building's page

**The style is the merc card's** ("for the background ones, we want the style to mimic the one we use for merc cards"). **The subject is what is used in the building: no animals, no people** (point 2895). **Two drawings a building, one from the lower right corner, one from the upper left** (point 2899: "for building background go with two"): each is pinned to its own corner, so nothing is cut off on any screen shape.

The drawings, upper left and lower right: Smithy, Kitchen, Library.

![The drawings](../img/concept-art/paper/style-background-building.jpg)

Behind the facts of the fullest sheet (the Kitchen and Library borrow the Smithy's facts for the test):

![On the screen](../img/concept-art/paper/style-background-building-on-screen.jpg)

- **Line:** a fine old woodcut: clear, confident, even lines.
- **Paper:** open and airy; most of the sheet is empty, nothing is filled in dark.
- **Lower right:** three or four large, simple things standing together, plants running up the right edge and along the bottom.
- **Upper left:** two or three smaller things hanging, plants running along the top and down the left edge. Lighter than the other.
- **Print:** faint, three muted inks mixed over the strokes. Code does that; the drawing is pure black on white.

### Drawing them: the whole job

All of it is in `experiments/E-0692-woodcut-and-wood-carving-styles-for-v6-the-core-kinds-named-/buildings/`. On Codex, no money, about a minute a drawing, 1536 x 1024 (the samples' size; the sheet shows it 716 wide, 1432 at 4K). **Run every command from the E-0692 folder, not from `buildings/`.**

1. **Fill `table.txt`, a line a building:** `key | things at the lower right | things hanging at the upper left | plants | inks`. The keys are the 53 of the wood carvings (`experiments/E-0678-the-inside-building-screens-in-the-paper-frame-the-tavern-fi/carvings.py`, `NAMES`). Read [tables.md](tables.md) first. What is used in each building: E-0648 `tiers.txt`; the building's goods and its accepted screen (concept-art.md, "The production buildings on paper" and "The other building screens").
   - Things known at once by their outline. If it has to be explained, take another.
   - Say what each thing rests on or hangs from: "a hammer lying on the anvil", "hang from iron hooks in a wooden beam". What has no place floats. *Here this goes before tables.md's "never where things go":* that rule is for whole scenes, these are a few things on empty paper.
   - The same things for no two buildings; the upper left ones are not a second copy of the lower right ones.
   - The plants belong to the trade: hops for the Brewery, flax for the Tailor.
   - Thrall buildings: tools and iron only, nobody hurt.
   - Never drawn right: a plow, a straw hat, tin mugs, a round stone table (a birdbath), a loop of rope (a noose). Not the same tool or container as another building's; three things a drawing, four at most.
   - Inks: green where things grow or cook, red for fire and discipline, blue for books, magic and water, brown for the rest *(Claude's)*.
2. **The table is read and approved before anything is drawn** (tables.md "Before anything is drawn"; points 2831, 2836). `python3 buildings/make.py table` counts it and writes `buildings/table.json`. A fresh Opus reader reads all rows side by side. Then the designer sees the table on an artifact page, with the counts and a few rows as samples in chat. Their yes goes into D-1103 as a point, and into `art-table.json` as `"reader": "who, when, what was mended"` and `"approved": {"point": N, "words": "their own words"}`. **`draw.sh` stops without it.** Only the three samples are free to draw now.
3. `python3 buildings/make.py prompts` writes both prompts of each building.
4. **One building first:** `bash buildings/draw.sh brewery`, steps 5 to 7 for it alone (`make.py check brewery`, `make.py ink brewery`, `show.mjs brewery`), and show the designer. Then the rest: `bash buildings/draw.sh key key ...` (four at once; run it again to go on, it skips what is drawn).
5. `python3 buildings/make.py check` prints FAULT for a wrong size, a second colour, a drawing that fills its empty corner or runs to the far side. Redraw those: delete the picture and run `draw.sh` again; if it is the `-br` one, delete its `-tl` too, which was drawn from it.
6. `python3 buildings/make.py ink [key ...]`, then `node buildings/show.mjs key ...`: the building's drawings behind the fullest sheet there is, in `raw/shots/`.
7. **A Haiku agent looks** at the drawings (what floats, melts together or makes no sense; any person, animal or letter) and at the shown sheets (are all numbers easy to read). Never Opus.
8. **Where they go:** the accepted `raw/ink/<key>-br.webp` and `-tl.webp` to `/mnt/work/airaider/assets/v6/building-woodcuts/` (commit and push there), with a line `v6/building-woodcuts` both in `tools/assets.txt` and in `.gitignore`. Then FT-141 is updated.

**DONE (points 3684, 3688): all 55, 110 drawings, in the assets repo `v6/building-woodcuts/<key>-br.webp` and `-tl.webp`; look: https://claude.ai/artifact/81rgo7f276DeYKhQmsjAsT.** The steps above are for a new building or a redraw. The Farm, Smithy and Embassy have an older single drawing with plants on every side (E-0675 `wc-*.png`, E-0673); they get the two like the others. The accepted screens keep their pictures *(Claude's)*.

### On the screen

| | Lower right | Upper left |
|---|---|---|
| Pinned to | the sheet's right and bottom edge | its left and top edge |
| Size on a sheet 716 wide | 716 x 477 | 540 x 360 |
| Strength, multiplied into the paper | 27% | 35% *(Claude's; more of it is hidden under plates)* |

- **Both keep their size in the interface's units and their corner;** a wider or taller sheet only gets more clean paper between them. Never stretch, never "cover".
- Dark words over them have the white glow (ui-language.md, principle 12). Locked and greyed things stand on opaque cards of their own, or the drawing is left out there (point 2537).
- The CSS as tried: `buildings/show.mjs`. On the Smithy, 63% of the upper left lines and 93% of the lower right ones show between the plates (`buildings/seen.mjs`); if a sheet hides a drawing altogether, that is fine, nothing on the sheet moves for it.

## 3. Background Woodcut on a unit's page

An animal with the thing of the unit's skill, in the unit's three colours, plants on every side; fine as they are (point 2896), as that sheet keeps its shape. The table, the prompt, the colouring and the strengths: [art-on-paper.md](art-on-paper.md).

## 4. Newspaper Engraving

**Only in the newspaper** ("that style you used is exclusively for newspaper"). ![Newspaper Engraving](../img/concept-art/paper/style-newspaper-engraving.jpg)

- **The large picture of a week with no events:** thin, even pen lines, shade by fine parallel lines over every surface, the sky too; one dark brown; a full scene in a thin frame. Nothing in it reads as news. 105 (points 3765, 3766): `newspaper.json`, kind `large`, 1536 × 1024, brown ink on a clear ground with its thin frame.
- **Adverts and small news are drawn far simpler** (points 3727, 3732, 3734): tiny, a few strong lines, half of it bare paper. **An advert** is one thing standing free on the paper. **A small news** is a whole scene that fills its frame, twice as wide as high.
- **DONE: 404 adverts and 200 small news** (point 3766). Look: https://claude.ai/artifact/XrYVU7oUpWdCqTad8pDkPt. Files: assets `v6/newspaper/<id>.webp`, brown ink on a clear ground, and `newspaper.json` with each one's kind and line. **To make more of any of the three: [E-0735 HOWTO.md](../../experiments/E-0735-newspaper-adverts-for-v6-the-first-ten/HOWTO.md).**
- **45 more only for the New Year's paper** (point 4820): `newspaper/new-year.json`; no other week shows them, and that paper shows no others.

**On the page:**

- **Beside a small story, in the middle part** (point 4019): next to a 1-star event two large engravings without words, next to a 2-star event three adverts with their lines. Else **only in spare space at the right,** under Coming Up; none when the page is full. **In the News column only under its small events, while there is room, as on the accepted papers by stars** (4019); it is first of all for the small events, each with its full colour picture (3727).
- A box with a thin brown line; the picture above, its line under it. The advert has a little room round it; the small news touches the box at the top and both sides.
- **The words are live text, never in the picture:** Old Standard Bold (`v6/apps/game/fonts/old-standard/`, free licence, ship its `OFL.txt`; Latin, Russian, Vietnamese), brown `#73512f`, about 1.1% of the screen's width high; on one line, a long one on two lines of about the same length (*Claude's:* most are wider than the box). Only here; everything else is Merriweather.
- *Claude's:* drawn by chance, none again until all have been shown; an advert and a small news side by side where two fit. A click does nothing.

## 5. Wood Carving

Finished, nothing to change. A new building or kind of row: [wood-carvings.md](wood-carvings.md).

## What went wrong before

- "Woodcut" alone gives the painter's own idea of one, another each time. Attach the sample and use the words here.
- A newspaper engraving as decoration on a report: "style is wrong".
- Coloured woodcuts as plain decoration: "colored woodchip bad here".
- A stand-in in a mockup is painted as if it were the real thing. Leave the space empty, or put the accepted woodcut in and say in the prompt that it is final.
- The painter makes sepia darker and redder than asked: tone it by code.
- Plants on all four sides are cut off when the sheet changes shape.
