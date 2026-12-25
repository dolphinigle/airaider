---
id: E-0664
title: Place art: the Tavern and the Torture Chamber through their six tiers, each room drawn from scratch from its agreed concept
date: 2026-12-25
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Drawn from scratch from their agreed concepts, do the Tavern and the Torture Chamber climb plainly through six tiers and still read as themselves?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The six forts are accepted (D-1103 point 2408) and so are the names and room concepts (point 2431). The step after that is one building through its six tiers. If the rooms of one building look alike from tier to tier, or stop reading as a tavern or a torture chamber, the concepts need more than two sentences before the other 51 are drawn.

## Setup

- `rooms.py` writes the prompts: the agreed name and concept (E-0648 `tiers.txt`), the tier's materials named once (above the ground for the Tavern, a basement's for the Torture Chamber), a mood, "design it yourself", the measure picture (five of our people in a line, E-0651). No picture of a fort or of another tier (points 2354, 2401).
- `api.py high 3072x2048`: GPT Image 2.6 Sunburst, two takes of each, about $0.11 a picture. `trim.py` cuts the top strip to 16:9; `check.py` is Haiku's read; `show.py` makes the page's pictures.
- Outdoors through the windows is painted for now; the transparent windows come when a room is made for the game.

## Result

- **Ceiling beams at tier 1** (trials, 12 pictures, $1.02, `raw/pics/trial*`): with "the top edge cuts through the back wall" both log rooms had roof beams over the top 10%; naming the chimney and windows it cuts, and "that wall alone fills the top edge", cleaned the Torture Room and not the Tavern. So every room is drawn a sixth taller and the top strip is cut off, with no resizing.
- **All 24 drawn** (27 pictures with three redraws, $2.96; with the trials about $4.0). Haiku on the trimmed pictures: no ceiling, blood or lettering in any; the Torture Chambers empty of people; every Tavern guest a clothed adult. Redrawn: the Tavern T2a and T5b (one small guest each that Haiku could not call an adult; the guests are now "between forty and sixty, weathered humans, bearded dwarves"), the Torture Chamber T4a and the Tavern T2a (beams under the trim).
- **Open for the designer's eye:** the Torture Chamber T4a has its coal pit in the middle of the front floor, where the mercs stand (T4b's floor is clear); Haiku calls T6a an "ice throne chamber" before a torture chamber.
- On the page (E-0648, tab Six tiers), with the accepted Tavern T3 and Torture Chamber T4 beside the new takes. Waits for the designer's picks.

- **The mercs placed before the drawing (Tavern T3, `mercs.py`, 6 pictures, $0.66), waits for the designer's eye.** Five sprites on a blank floor, each with a line on who they are and what they do there. Three ways, two takes each: *in*, drawn with them; *gone*, a second call takes them out of that drawing; *out*, one call that builds the room around them and leaves them out. Our sprites then go back on the same places with nobody asked where. Haiku: with *in*, all five stayed the same people in nearly the same places and poses, every one beside the thing named for them (bar, table, rug, bench, hearth); *gone* left no trace of them (take b also lost a small table by the bench; the empty rooms are redrawn slightly, not pixel for pixel); *out* put everything at the right places too, but its bar came out taller against our people (about 75 to 80% of a person's height, against 67 to 69% in the others) and take a shows beams along the top (trimmed picture). All three: the sprites look a little pasted on, with flat light and weak shadows, as in the old way; that belongs to the game's lighting. The barkeep is clipped at the bar's back edge by hand here (`BAR`); in the game the bar is its own layer. `rooms.py` no longer rewrites the old prompts when imported.

- **The designer chose *out*, one call with the mercs left out from the start (pt 2450), and asked for the Torture Chamber and the Prison.** Both at T4, `mercs.py ask-out`, 5 rooms and 3 bar layers, $0.87. Torture Chamber, two takes: every torturer has the named thing right behind them, floor clear, no ceiling; the table comes to about the chest, not the waist as asked. Prison: take a (not on the page) painted the thralls' own things from their sprites onto the floor (rock, parcel, bowl, blocks) and had only four wide bars; "with everything they hold, sit on, lean against or brought along" and "each gap as wide as a head" cured both in take c; take b was clean with the first words. The bars need a second call (bars alone on magenta), used only as a mask so the bars' own pixels come from the room (`bars.py`); some faces are crossed by a bar. Haiku: the bunks look small beside our people. Waits for the designer's eye.

- **The Prison again, its people at the back and smaller (pt 2452),** takes d and e, $0.44 with their bars: a person 33% tall, feet at 74%. Haiku: every one by a bunk with open floor before the bars, the bars whole; in d no bar crosses a face, in e it crosses or touches three. The rock, straw, blocks and the red puddle with a bowl are the sprites' own props, not the room's. Takes a to c are off the page.

## Start here (2026-12-25, after point 2445)

The buildings' texts are final; the work is back to concept pictures. In order, the designer looking at each step before the next:

1. **The pictures above are older than the texts.** Both buildings' rooms were rewritten to show their upgrades (tiers 1 to 4) after these 24 were drawn, so the takes miss some of them (the Tavern's milk can, juice jugs, wine rack, ice bucket; the Torture Chamber's locks, acid over the chair, shock coil). Say so when asking for picks; `rooms.py` reads the new texts by itself.
2. **The mercs placed BEFORE the drawing: a test the designer asked for; done on the Tavern at tier 3 (Result, last item), on the page's first tab; the way is chosen (pt 2450), the Torture Chamber and the Prison wait for the designer.** Verbatim: "previously, we asked haiku to place the mercs on the room after we draw right? can you test if we place the emrcs BEFORE we draw, so you put five mercs in first, then ask them to draw with these mercs working / doing something there. give them more context as needed, eg for bar, one is barkeep one is customer". Sprites: E-0651 `raw/units/pub/s/<unit>-<frame>.webp`; casts: E-0651 `spots.py`; blank measures: `raw/measure-tavern-tall.png`, `raw/measure-line-tall.png` here.
3. Then other buildings at **tiers 1 to 4 only** (pt 2444), then seasons, then bulk.

Keep: only the measure picture attached, never a room, a fort or another tier (pts 2354, 2401); name the material, never design the walls; no ceiling, so draw a sixth taller and trim the top (`trim.py`); vivid, never dark; background people only in public places (pt 2336); painted windows are fine in concept pictures (pt 2432); Haiku reads the pictures; show them big. A pilot first, bulk only on the designer's yes.
