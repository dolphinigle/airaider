# Wood carvings: how to write and make a carved strip

The other kinds of woodcut and when to use which: [woodcuts.md](woodcuts.md).

The upright woodblock strip between a picture and its paper: one ornament a building, printed on the building's tier colour. Read this before asking for a new one, for a new building or for anything else that needs a strip. (The designer, 2026-12-26: "add a guide how to write the wood carvings when we definitely need more later".)

![A sheet as it was drawn, and its six strips cut and coloured, tiers I to VI](../img/concept-art/paper/wood-carvings-sheet-and-strips.jpg)

**What exists:** all 55 buildings: 52 in [E-0678](../../experiments/E-0678-the-inside-building-screens-in-the-paper-frame-the-tavern-fi/README.md) (`strips.py` says what each shows), the farm and smithy in E-0675, the Embassy in E-0673. All accepted (D-1103 point 2736: "the wood carvings look good"); saved in `docs/img/concept-art/building-strips/`, a file a building, its six colours side by side. A person's and a relic's strips are a set of their own: [art-on-paper.md](art-on-paper.md), "A list of people or relics". The general dialog has six of its own, in red, gold and blue: `docs/img/concept-art/dialog-strips/` (point 3104, E-0703). The popups have eleven, five of them accepted: `docs/img/concept-art/popup-strips/` ([popups.md](popups.md), E-0774). Everything below is *Claude's* working method, but for the rules with a point number.

## Rules

- **Every building has its own carving** (point 2682).
- **Its ground is the colour of the building's tier** (points 2642, 2643). Code does that, so a building needs one drawing, not six.
- **It shows 56 px wide** on a 1080-high screen, 112 at 4K. Everything about the ornament follows from this.

## Choosing what it shows

Say it in one line: **one thing that winds, and one or two things it winds round.** "A grape vine winding round big foaming tankards."

1. **The things** say what is done in the building, by outline alone: tankard, anchor, scissors, open book. Take what people use or make there, from E-0648 `tiers.txt`. If you must explain it, take another.
2. **The winder** ties them into one ornament and belongs there too: sausages in the Mess Hall, thread for the Tailor, a burning fuse in the Arsenal, a clothes line in the Laundry. *A plain ribbon, cord or cloud is the weak choice:* of the popups' eleven the designer found those with a winder of their own good (tool belt, garland, fog, spiked tail), and most with a plain one not (point 4130).
3. **At most two kinds of thing.** A third makes all of them small. A thing big enough can stand without a winder: a round target in every bend, three iron bars with a padlock.
4. **Not another building's.** Read the list in `strips.py` first. Two may share a winder (ivy, rope, chain), never the things. Nearest today: Tavern and Brewery, Embassy and Broker's Hall.
5. **Not a person's or relic's sign alone:** laurel is a merc, a bare chain a thrall, bars with a knotted rope a captive, jewel, ring, goblet and key a relic.
6. **No writing, no scene, no whole figure.** A head, a fist or two clasped hands is fine.

| Works | Went wrong | Instead |
|---|---|---|
| "a bookmark ribbon winding round open books and small owls" | "spiked iron wheels" for the Torture Chamber: read as a ship's wheel | "big iron pincers and burning iron fire baskets" |
| "a ram's head in every bend" of a clover stem | "ivy growing up over open, empty iron shackles": thin, half the strip bare | "**thick** ivy with **large broad** leaves, **filling the strip**, growing over **big** open iron shackles" |

A thin plant or thread needs its size said: thick, broad, big, filling the strip.

## The prompt

Three paragraphs; only the bold parts change. `strips.py` writes it.

> A design sheet of **six** upright border strips for a fantasy game, landscape, in the style of the attached strip: bands printed from a carved woodblock, the ornament left in cream paper on a coloured ground, with thin ink lines along both sides, cut by the hand of an old master.
>
> The **six** strips stand side by side with wide white gaps between them, all perfectly straight, upright, seen flat from the front and equally wide, each about a fourteenth of the sheet wide. Each runs off the top edge and off the bottom edge, so that no end is seen, and its pattern repeats evenly, the same all the way, about three times from top to bottom. The ornament fills its strip from side to side: few, large, bold shapes, each known at once by its outline even when the strip is printed very small. From left to right: **the lines, with "; " between them**. Every strip has the same dark leaf green ground, matte printing ink, a little uneven as in a hand print; the ornament is cream with a few dark cuts.
>
> Nothing else is on the sheet: no words, no labels, no shadows. Background: pure white, opaque.

- **The picture that goes with it:** `docs/img/concept-art/merc/strips/strip-merc.webp`. It gives the hand; all 53 come from it.
- **Off both edges, repeating evenly:** otherwise there is no whole repeat to cut out.
- **Always dark green and cream:** the code tells ground from ornament by light and dark, and puts the tier's colour on the dark. Never ask for the tier's colour or a second colour.
- **Size: 1536 x 1024, up to six a sheet.** Each strip comes out 120 to 180 px wide, enough for 4K's 112. On the Codex subscription a sheet takes about a minute and a half and no money. Tell the designer the size before drawing (points 2671, 2673).

## Making it

In E-0678's folder:

1. Add a list to the end of `SHEETS` in `strips.py`: `[('key', 'the line'), ...]`. A key that is there already is redrawn: the later one takes its place. Add a new building to `NAMES` in `carvings.py`.
2. `python3 strips.py` writes `prompts/sheet-N.txt`.
3. `./draw.sh sheet-N 1536x1024 ../../docs/img/concept-art/merc/strips/strip-merc.webp`, four at once at most.
4. `python3 cut.py N`: finds the strips, cuts each to one repeat, melts the join, makes the six colours: `raw/strips/<key>-t1..6.webp`, 112 px wide. It stops if it does not find as many strips as asked for: then draw the sheet again.
5. `python3 looks.py N`: `raw/look/small-N.png` (the size on screen, doubled) and `seam-N.png` (the join, at half height).
6. `python3 carvings.py`: the page of them all, `raw/page/carvings.html`. An accepted one goes to `docs/img/concept-art/building-strips/<key>.webp` (672 wide, the six colours side by side).

On a screen: `background-size: 56px auto`, repeating downward, a soft shadow at both sides.

## Checking it

A Haiku agent looks, in this order:

1. **`small-N.png` without being told what it shows:** "what objects do you see?" If it cannot name them, or names something else, change the line, not the drawing's details.
2. **`seam-N.png`:** a jump, a doubled or half object at half height. `cut.py` prints a number for it: under 13 was always clean; up to 21 was still clean here, but look closely.
3. **All of them side by side on the page:** which is thinner or emptier than its neighbours, which two look alike.

Redraw only the ones that fail, together on one new sheet.
