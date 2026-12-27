# Art on paper: a drawing printed behind the facts

A light sheet of paper with a large woodcut in its background, in the subject's own three colours, faint enough to read over. Made for the right side of a unit's page; the designer: "i really like this "art on paper" thing on the right though. can you write it down as its own document in case we need it for other parts" (D-1103 point 2476). Any screen that shows facts on paper can use it.

![The wolfkin man's paper, behind a merc's facts](../img/concept-art/paper/art-on-paper-wolf.jpg)

**For a few pages only (point 2885):** a unit's page, a production building's page. The designer: "background woodchip is limtied to just a few pages". Everywhere else: the kinds below.

**Accepted:** the drawing on paper (points 2466, 2469), the colours mixed over it at random (point 2472), the strength (point 2473: number 2 of five). **Drawn:** 18, one for each race and gender, two-handed heavy (point 2542; `v6/paper-drawings/`); until the rest are drawn everybody of that race and gender uses it. **To draw:** one for each race, gender and skill or fighting style, 810 in all, the same for merc, thrall and captive: the strip beside it tells them apart (point 2515); the table is written, 810 rows ([E-0668](../../experiments/E-0668-paper-drawings-the-table-and-the-plan-for-the-line-drawings-/README.md)); eleven early ones by race and kind are in `docs/img/concept-art/paper/drawings/`. The animals are settled (point 2508, below); the style is the woodcut (points 2510, 2516).

**Paper is the whole game's look for reports and lists** (point 2496; [ui-language.md](ui-language.md) principle 12). Done: the goods list (point 2504), the end of the week (point 2529: one brown ink, fainter in the game than in its picture). Next: Morale and Terror (E-0667).

**Beside a picture** (point 2482): a strip printed from a woodblock in the same hand stands between the two, and neither the picture nor the drawing runs under it. How to write and make one: [wood-carvings.md](wood-carvings.md).

## The kinds of woodcut: names and guide (points 2889, 2892)

All of them side by side with samples: [Woodcut styles](https://claude.ai/artifact/Ws4jHruuqTpQtdtw7MKkS1) ([E-0692](../../experiments/E-0692-woodcut-and-wood-carving-styles-for-v6-the-core-kinds-named-/README.md)).

| Name | Use it for | Style | State |
|---|---|---|---|
| **Vivid Woodcut, colour** | Decoration that serves as interface: dividers, the tug of war | A late Gothic book woodcut, hand-coloured | Settled (points 2892, 2895) |
| **Vivid Woodcut, sepia** | Plain decoration: empty space, a quiet week, the end of a short list | The same drawing in one light brown ink | Settled (points 2892, 2895) |
| **Background Woodcut** | Faint, behind the facts, on a few pages only: a unit's page, a production building's page | The merc card's drawing (point 2892): the rest of this document | Mercs settled; buildings: Farm, Smithy and Embassy have one, 50 to draw (FT-141) |
| **Wood Carving** | The narrow strip beside a picture or a row | [wood-carvings.md](wood-carvings.md) | Done: 53 buildings, mercs, thralls, captives, relics |
| **Newspaper Engraving** | The newspaper only | Thin even pen lines, fine parallel shading over everything, a full scene in a thin frame | Style settled; many more pictures to draw (FT-147) |

### Vivid Woodcut

The designer picked it from six medieval styles (E-0690 round 8): "E looks the best"; "we want this to be the key woodchip style for the VIVID ones."

![Vivid Woodcut, colour](../img/concept-art/paper/style-vivid-colour.jpg)

![Vivid Woodcut, sepia](../img/concept-art/paper/style-vivid-sepia.jpg)

- **One style, two inks.** Coloured only where it serves as interface; otherwise sepia.
- **It stands free on clean paper:** no frame, no sky, nothing behind it; never under a word, a number or a sign.
- **Full strength.** Sepia lines average #B18051 on the cream sheet (measured on Morale); a drawing that comes out darker or redder is toned to that (E-0690 `mock/assets.py` `wood()`).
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

### Background Woodcut

The style is the merc card's; **the animal is not part of the style, only the subject a merc gets** (point 2895).

- **Line:** a fine old woodcut: clear, confident, even lines.
- **Paper:** open and airy; most of the sheet is empty, no large filled areas.
- **Layout:** one large, simple subject at the right, plants in long elegant curves.
- **Print:** faint, three muted inks mixed over the strokes ("Printing it" below).
- **Subject:** a merc, thrall or captive has an animal with the thing of their skill; **a production building has the things used there, no animal.**

**Screens of other shapes** (point 2896): plants on every side are cut off when a sheet gets wider or taller. So a building's drawing grows out of the lower right corner alone and thins out to the left and upwards. It is pinned to that corner at the sheet's full height (`background-size:auto 100%; background-position:100% 100%`): a wider sheet only gets more empty paper, a narrower one loses only empty paper. **Or two woodcuts, one at the lower right and one at the upper left,** each a drawing of its own pinned to its own corner. The merc drawings are fine as they are (point 2896): square with plants up into the upper left corner; the merc's sheet keeps its shape and is only scaled. The prompt's layout paragraph (E-0692 `prompts/bg2-*.txt`; the first and the last three are the ones below):

> Everything grows out of the lower right corner: the things are large and simple and stand together at the right, resting on the bottom edge. PLANTS spread from there in long elegant curves, up along the right edge and to the left along the bottom edge, thinner and lower the farther they go, and end before they reach the other corners. The left third and the upper left of the sheet are empty white.

## Always a woodcut

**Every drawing behind paper is a woodcut, on every screen and for every subject, so the game looks like one thing** (point 2516; picked from five styles, point 2510, E-0668). A unit's page, a report, a building's page, a letter: only the picture and the plants change. No brush drawing, plain outline, fine engraving or ornament-filled animal, and no new style for a new screen.

The style words are the same in every prompt; copy them as they stand:

> a line drawing like a fine old woodcut
>
> Clear confident lines, open and airy. Much of the sheet stays empty white, no large filled areas.
>
> The drawing is printed with one ink, pure black, on pure white: no grey, no colour.

A new drawing is held beside an accepted one before it goes in: as many lines, as thick, as much empty paper. The measure: ![the accepted woodcut](../img/concept-art/paper/woodcut-the-measure.jpg)

## What makes it work

1. **One drawing, one ink.** The picture is asked for in pure black on white. The page adds all colour, so one drawing serves every unit, and one short prompt is enough.
2. **The three colours are dealt out at random over the strokes,** so the creature itself changes colour along its lines. A colour each for creature, plants and details was tried first; mixed is "far better".
3. **Faint and dull beats rich.** The text comes first. The first version was "a bit too colorful which makes reading the text a little hard", and so were the next two.
4. **The paper keeps one even colour.** The drawing's lines fade behind the words; the paper never gets a lighter patch there (point 2439).
   Boxes on it have an outline and no fill, so the drawing runs through them (point 2485).
5. **The subject says who it is about:** the animal the race, the thing beside it the job. Merc, thrall or captive is the strip's work alone (point 2515).
6. **It must make sense at a glance.** A cat on a collar and chain was senseless: no creature wears or is tied to anything.

## The animals

Approved (point 2508), from 559 judged one by one (E-0668 `animals/`). No two races share one or have ones that look alike in line art; the writer picks the one that fits the job.

| Race | Men and women | Only men | Only women |
|---|---|---|---|
| Wolfkin | wolf (about half), fox, husky, Samoyed, borzoi, jackal | German shepherd, Doberman | |
| Catkin | house cat, lynx, tiger, snow leopard, panther, two-tailed cat, sabre-toothed tiger | lion, leopard, winged lion | long-haired cat |
| Dragonkin | horned dragon, winged dragon, wyvern, sea dragon, long Eastern dragon | armoured dragon, crocodile, T-rex | long-necked dragon, feathered dragon |
| Elf | unicorn, owl, swan, hare, swallow, moth | stag, winged stag | hind |
| Orc | boar, bison, mammoth, rhinoceros, ram, vulture, bat | | |
| Northern | bear, raven, moose, orca, walrus, seal, ermine, otter, narwhal, octopus | | |
| Eastern | crane, phoenix, carp, giant panda, red panda, monkey, tortoise, nine-tailed fox, rhinoceros beetle | | |
| Southern | elephant, cobra, peacock, camel, oryx, gazelle, parrot, giraffe, zebra, scorpion, seahorse | | |
| Western | war horse, eagle, falcon, bull, rooster, badger, hedgehog, griffin, pegasus | | |

## Asking for the drawing

On the Codex subscription, 1254 x 1254 (the page prints it at 1100), no reference picture; the first 17 were 2048 x 2048 on the paid API, larger than needed (pts 2671, 2673). The table and the text: `table/`, `prompts.py` in [E-0668](../../experiments/E-0668-paper-drawings-the-table-and-the-plan-for-the-line-drawings-/README.md). How to draw the rest: [HOWTO.md](../../experiments/E-0668-paper-drawings-the-table-and-the-plan-for-the-line-drawings-/HOWTO.md). The prompt for a unit's page, with its two changing parts in capitals; another subject changes the animal sentences and keeps the style words above:

> A decoration for the background of a sheet of paper, 1:1 square, seen flat: a line drawing like a fine old woodcut. PICTURE Around the edges grow PLANTS.
>
> The animal is very large and shown whole, toward the right of the sheet; its head is in the middle of its height, its face clear and easy to know. The things beside it are large and simple. The lowest tenth of the sheet holds only plants. The plants grow from there along the right edge, the bottom edge and up into the upper left corner, in long elegant curves; the drawing reaches all four edges.
>
> Clear confident lines, open and airy. Much of the sheet stays empty white, no large filled areas.
>
> The drawing is printed with one ink, pure black, on pure white: no grey, no colour.
>
> No words, no letters, no frame. Background: pure white, opaque.

Say the picture in plain words: "as if greeting a giant cousin" was drawn as a second animal, and the weapon was lost (E-0668).

Put the creature where the screen has the most empty paper; the text above is for the unit's page, whose lower right is the emptiest and whose lowest tenth is under the row of faces.

![A drawing as it is asked for](../img/concept-art/paper/art-on-paper-drawing-as-asked-for.png)

## Colouring it (`mock/deco.py`)

- The ink becomes a mask. Every separate stroke gets one of three colours at random; long joined lines change colour along their way, in soft-edged regions about a tenth of the sheet wide. Each colour ends up with 27 to 41% of the ink. The result is three masks a drawing, one a colour, 0.3 MB together at 1100 px.
- The subject's three colours (its palette in the unit table) are toned for print (`paint` and `STR` in `mock/play/merc.html`): the most colourful leads, too pale or too dark ones are brought to a middle lightness, and none is more colourful than 0.28 (largest minus smallest channel, 0 to 1).

## Printing it (strength 2)

| What | Value |
|---|---|
| Lines | 27% strong, multiplied into the paper |
| Lines behind words, numbers and icons | about 12% of that, with soft edges, 4 to 8 px round each |
| Tint of the whole paper | 4% of the leading colour, even, no gradient |
| Contrast behind the words, at worst | 8.5 to 1 for ink, 5.3 to 1 for the small grey words |

Strength 3 (lines 20%, tint 3%) is accepted too, for a place where 2 is still too much. Measure the contrast only right behind the words (`mock/contrast.cjs`), never over the whole sheet.

## Fainter in the game than in the concept art (point 2538)

**Text over a woodcut glows white (point 2683):** the designer: "for things with background woodchip art, if theres text, it should "glow white" to make it more readable". A soft white glow behind every dark word and number that lies on the drawing, no box; the numbers are in ui-language.md, principle 12.

**The concept pictures show most woodcuts too strong; the real game dampens them** (points 2529, 2538): the end of the week, the quest's selector, the relic screens. Start from the strengths under "Printing it", lower still behind small chips and numbers, and judge it on the real screen: the facts are read first, the picture is noticed second.

## When a paper has no woodcut (point 2537)

**Morale and Terror (point 2548): the woodcut only on the borders or in empty spaces,** as they show greyed-out goods: behind the top row, and under the people where the company leaves room.

**A paper with greyed-out things on it stays plain.** Locked, empty or switched-off items are pale, and pale lines behind them make both hard to read. So the goods list is plain paper (point 2536), with a little woodcut behind its top row only, where nothing is greyed out (point 2543). A woodcut goes only where everything on the paper is in full ink, or where the pale things stand on opaque cards of their own (*Claude's*, as in the quest's unit selector).

## A list of people or relics (points 2540, 2541)

**Rule (point 2545): a horizontal merc card always has the wood carving at its left end,** on every screen. So do a thrall's, a captive's and a relic's, each with its own carving. **The relic a merc carries has it as well, inside the merc's card** (point 2546): on the unit's own page, at the left end of the relic's card. A square picture, such as the small one of the relic a person carries on the relic page, has none (point 2551). The upright card keeps its painted band instead.

**Plain paper, and a small wood carving at the left end of each row,** as in Who stays: a strip about 20 px wide over the row's whole height, its ground in the rarity's colour, striped in two for a half star. Laurel for a merc, chain for a thrall, bars and rope for a captive, treasures (jewel, ring, goblet, key) for a relic: `docs/img/concept-art/merc/strips/KIND-RARITY[-half].webp`. No picture behind the rows. A wash on a row means something: a thrall's is pale slate-blue, the chosen one's gold. The quest's unit selector, whose cards are opaque, keeps its one woodcut behind them all (point 2534).

**The ink says the rarity (point 2535):** behind a thing with a rarity the woodcut is printed in that rarity's colour (grey, green, blue, violet, amber), in two colours for a half star (a striped band). What has no rarity (gold, Morale, the buildings) is brown. **The exception is a merc's or thrall's own page: its woodcut keeps the unit's own three colours** (point 2539; "Colouring it" above).

## Where else it could go (*Claude's* ideas, none decided)

Always as a woodcut, whatever the place.

A quest notice (the giver's own beast or the place), a building's page (its trade's tools), the paper's quiet weeks, a relic's page, the loading screen, letters and events on paper. The three colours then come from the faction, the building or the relic.
