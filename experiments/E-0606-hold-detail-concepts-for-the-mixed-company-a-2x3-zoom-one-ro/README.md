---
id: E-0606
title: Hold detail concepts for the mixed company: a 2x3 zoom, one room, the layering, the work sprites
date: 2026-12-20
status: running
type: lab
question: Built on the accepted base set (E-0605 finals, pts 1864, 1865), do a 2 × 3 room zoom, one room, a layering sheet and a work-sprite sheet for the mixed company read as the same game, closer?
verdict:
decisions: [D-1103]
commit:
---

## Question

Pt 1864 named the next concepts after the whole base: "a zoomed in to just 2x3 rooms, a zomo in to a particular room, concepts like how layering works, then concepts such as how to design work sprites". Pt 1868: the mixed company only ("the combined merc/thrall"), one picture at a time, each shown to the designer before the next is drawn ("instead of u wasting work after 1 fails"). A concept fails if it does not read as the accepted set seen closer (materials, look, figures), or if its layers are out of order.

## Setup

- **The brief per picture** from the designer's points and scene-art.md (the seven layers per storey, the tier materials of pt 1865), not from Codex records (pt 1831). One hand-written prompt per picture in `prompts/`.
- **The accepted picture attached as the reference** (E-0605's merged X3 for the T3 zoom, `raw/ref-X3.png`), so the look carries over; the prompt takes only its materials and finish, not its framing.
- **Before the draw:** two zero-context Opus readers.
- **The draw:** `bash draw.sh <id> [ref]`, one `codex exec` image call on the ChatGPT subscription, opaque.
- **After:** code checks (size, mode, `sources.sha256`); a Haiku content read against the brief; a Haiku age read figure by figure on overlapping tiles (6 × 3 tiles of 400 px at 2.5×).
- **A local miss is fixed by an edit, not a redraw:** the picture attached with a change-only prompt, then `merge.py` keeps the original's pixels except where the edit changed them (E-0605's method).

## Result

### Detail 1: the 2 × 3 zoom (Z1)

The mixed company's T3 fort, zoomed to three bays by two storeys, the bays of E-0605's X3: upper Kitchen, Smithy, Dormitory; lower Library, Mess Hall, Infirmary. The stair in front of the left bay, a walker per walkway, two decorations on the walkways. Page tab "Detail 1: 2 × 3 rooms (mixed, T3)", version 1797789662-b10d; [Z1](samples/Z1.jpg).

The readers found, all fixed before the draw:
- "three bays across the whole width" contradicted the edge slices;
- the stair "in the very front" with its foot on the walkway was ambiguous, and a full-storey flight would hide most of the Library (now narrow, across the left half of the bay, open beneath);
- decorations "in front of the walkers" would hide them (now each in a bay with no walker);
- "keep the look exactly" invited copying the reference's whole-fort framing (now materials only);
- an unnamed cuffed thrall, the healer's white apron (a red-cross risk), book spines and a globe that could grow letters.

Readers also called the 2.5-heads sprite style childlike; it is the approved style (art.md), so it stays.

Draw: 156 s, 1672 × 941 opaque RGB. Haiku read: the bays, six rooms, eight workers, two walkers, the stair and its climber all as briefed; rooms rich and clear, clearly closer than the whole fort; no letters or crosses. Age read: 18 of 18 tiles clean, every figure adult. **Miss:** the two decorations were drawn inside the rooms, and the "stuffed bear" as a live bear in the Infirmary.

Fix: one edit (`prompts/Z1e.txt`, 121 s): bear and globe out; a marble hero bust on the lower walkway and a gold-banded chest on the upper one. Merged into Z1 (7% of the frame from the edit). Haiku: both on the walkways, no seams; the Infirmary gained a bed and a herb bundle.

The designer (pt 1869): fine except the Library, "it doesnt show where the librarian works, its just a full on bookshelf". The elf was there, at a thin lectern in front of wall-to-wall shelves. Fix: a second edit (`prompts/Z1f.txt`, 118 s), merged (8% of the frame): the shelves on the back wall only, lower, with a window above; a big writing desk with open books, quill, candle and scrolls in the room's right half, clear of the stair; the librarian behind it, writing. Haiku: reads at a glance as a workplace, every item there, no seams, no readable writing. Page version 1797790048-4f18. The class rule went into scene-art.md: every room shows its worker's work place in the open floor, not only its stock.

**Depth (pt 1870).** The designer: the Library desk "clips outside of the railing", redo the Library "so it has DEPTH like all the others"; the Smithy and Kitchen lack depth too. A Haiku read named the difference: the Mess Hall, Dormitory and Infirmary repeat furniture in rows that shrink toward a far wall, with beams and a side wall angling in, a wide floor and things at three depths; the Kitchen and Library were one wall of stock over a thin floor strip, people in a line. One edit (`prompts/Z1g.txt`, 130 s, merged: 24% of the frame) repainted the three rooms to that standard, everything inside its room behind the walkway. Haiku: all six rooms deep, the desk inside the Library, no seams, all adults. Three small slips fixed by a second edit (`prompts/Z1h.txt`, merged 5%): both walkers' boots behind the balustrades (they had stood over them since the first draw), the Smithy's tub back inside the room, the librarian's pendant (a possible cross) a round amber stone. Page version 1797791418-5b40. Rule in scene-art.md.

**Layered depth (pt 1871).** The designer: "now thats too deep. pls make it like the infirmary / dormiotyr", built as the layers: "background layer", then the worker slot, then any foregrounds. Pt 1870's far back wall and three depths overshot. Edit `prompts/Z1i.txt` (merged 21%): the Kitchen, Smithy and Library rebuilt as the room background (back wall a short way back, furniture along it, beams angling in slightly), the worker strip (one row at their stations), the foregrounds. Haiku: those three now match the Dormitory and Infirmary, but the Mess Hall (unedited) was now the one very deep room; `prompts/Z1j.txt` (merged 9%) set it to the same layers. **Age catches, recorded:** a close read called the librarian (a slim seated elf woman) borderline; she was redrawn as a broad, bearded, grown elf man standing at the desk (`prompts/Z1k.txt`). A close read of the lower walkway then called the sword walker borderline (slim, the shortest figure), though every tile read since the first draw had passed her; she was redrawn tall, broad-shouldered, in her thirties, as tall as the cook (`prompts/Z1l.txt`). Final read, person by person over the whole frame: every figure clearly adult, no letters or crosses. Shown: Z1u, page version 1797792544-1777. **Lesson:** tile reads that list flags miss a borderline figure that a person-by-person read with face and build named catches; use the latter.

### Detail 2: one room (R1)

The Smithy from detail 1 (its picture `raw/ref-Z1n.png` attached for the look), alone: three workers at their own stations (pt 1835: a human thrall at the bellows, a dragonkin merc at the anvil, an orc thrall at the grindstone), low room pieces at the floor's front, chains and a lantern hanging, the stone walkway one step lower with a boot-high balustrade, a walker, a spear rack on the walkway. Page tab "Detail 2: one room (mixed, T3)", version 1797790421-f131; [R1](samples/R1.jpg).

The readers found, all fixed before the draw: the walker (half the room tall) and the waist-high rack would cover a worker or station (now each in a named gap); "level with the floor and a little lower" contradicted itself; a treadle grindstone pulls the worker into sitting (now standing, a foot on the treadle); the "neighbouring rooms" slice invited the six-room framing back; crossguard swords hanging point down and a barred window read as crosses (now flat on pegs, an open window); a sign could carry the room's name.

Draw: 85 s, 1672 × 941 opaque RGB. Haiku: one room, every station and worker as briefed, none hidden, the depth order reads, rich; all adults, chest covered, no letters or crosses. **Two layer slips:** the walker's boots over the balustrade, the rack on the room floor. One edit (`prompts/R1e.txt`, 75 s), merged (12% of the frame): her boots behind the balusters, the rack on the walkway flagstones; no seams, nothing else changed.

**Redrawn deep (pt 1870).** The first one-room picture read flat too (Haiku: the back wall just behind the workers, a floor strip about 10% of the height, the three workers in one line), so it was redrawn from text (`prompts/R2.txt`: R1's reviewed brief with the depth paragraph and the workers at three depths; no reader pass, only that text changed) with the deep Smithy of Z1 attached. R2 (85 s): deep (beams angling in, the back wall far off, the floor about a third of the height, workers at three depths), rich, all adults, no letters. The same two layer slips came back (her boots over the balustrade, the rack on the room floor); R1's edit again (`prompts/R2e.txt`, merged 8%) put her boots behind the balusters; the rack's feet still touch the balustrade's top. A further edit (`prompts/R2f.txt`) turned the balusters into a solid parapet and is not used. Shown: R2m. **Lesson:** a boot-high rail in front of a walker is the one layer the model keeps getting wrong in a single picture; in the game the walker, rail and decoration are separate sprites, so the concept only needs it to read.

**Layered (pt 1871).** R3 from R1's brief with the three-layer paragraph (background, worker strip, foregrounds; no reader pass, only that paragraph and the walker's adult cues changed), the layered Smithy of Z1u attached. 73 s, first draw right: the layers at the right depth, the workers in one row, her boots behind the balusters, the rack on the walkway, nothing over the walkway; per person every figure clearly adult. Shown as R1 on the page.

**A decoration over the walker (pt 1872).** The designer: "need a walkway decoration too that partially overlaps with the walking girl." Edit `prompts/R3e.txt` (65 s, merged 5%): a potted palm in a terracotta pot on the walkway, left of the walking merc and in front of her, its pot and fronds over her legs and hip, she plain from the waist up. Haiku: as asked, no seams, nothing else changed, same adult. The pot came out in front of the balustrade, not behind it as the edit asked; that is the accepted layer order (scene-art.md: walkers, rail, then decorations), so it stays. Page version 1797824311-284b.

### Detail 3: nine more rooms (pt 1873)

The designer accepted the one-room Smithy and asked for the thrall cells, a Dormitory (resting mercs posed in their own sprites, not on its furniture), a prestige building, a morale building, the Farm, a building without workers, the Gate, the Torture Chamber and a production building, with the walkway decorations varied in kind and place and the tiers varied. From v5's `ledger.json`: Prison (no Job), Dormitory (a Maid), Museum (Prestige, one Job), Tavern (Morale, a Barkeep), Farm, Warehouse (no Job), Gate (no Job), Torture Chamber (Torturers, mercs only), Scriptorium (Scribes). Tiers: T1 cells and Farm; T2 Dormitory, Warehouse, Scriptorium; T3 Tavern, Gate; T4 Museum, Torture Chamber. Decorations from `data/decor.ts`, each room its own, at the ends, the middle or in front of a walker; four rooms with no walker.

`prepare-rooms.mjs` writes the nine from one template (the one-room Smithy's brief); each draw attaches the accepted one-room Smithy (format) and the mixed fort at that tier (materials). Two readers found, all fixed before the draw: decorations "in front of the rail" read as off the walkway; "his or her" left in the template; "stand in a row" against sitting and lying figures; the Farm's and Gate's open backs against the "back wall" line; the Prison's bars described three ways; a chest, a tree, a gong, a chandelier and rope posts that would hide people; the Torture Chamber's whip, overhead chains and leather apron reading as dungeon gear (now cuffs to a post, a brazier, keys and a ledger, a canvas apron); pages that could carry writing. **A slip, recorded:** the first regeneration failed on an unescaped apostrophe (as in E-0603); it was caught before any draw.

The Dormitory went first as the pilot (114 s): the resting men on their own bedrolls, the bunks empty; one edit moved their boots off the walkway and turned bodice knots that might read as crosses into studs. Then three at a time, 70 to 165 s each, no refusal (the cells and the Torture Chamber included). Haiku read each against its brief and person by person: every figure clearly adult, no letters or crosses; the cells and the Torture Chamber with no blood and nothing suggestive. Kept as drawn: cells (bars came iron, not timber), Tavern, Farm, Warehouse, Torture Chamber. Fixed by an edit: the Museum (the walker's boots in front of the rail, the candelabra beside him, not in front), the Gate and the Scriptorium (the walker's boots again; the lemon tree beside, not in front). **The walker's boots came in front of the rail in every first draw with a walker but the cells, Farm and Warehouse.** The first merges left a faint ghost boot by the rail; `merge.py` now widens the mask (`GROW=31`, threshold 30), which cleared it. Page tab "Detail 3: more rooms (mixed, T1 to T4)", version 1797825814-6a88; `samples/rooms/`.

**Round 2 (pt 1875).** The designer: "torture chamber doesnt have thralls. add: training pit and training grounds instead. also add embassy, thrall mess (where they leisure animation is used), and broker hall". v5's ledger: the Torture Chamber's Torturers make Control by their own work, so no captive is in it; a thrall trainee or a captive's conversion is in the Training Pit; Handlers train a captive's Obedience in the Broker's Hall; the Thrall Mess has no Job. The Torture Chamber was edited to three torturers at their own work (`prompts/rooms/torture-e.txt`, the chained captive and his post removed; Haiku: no leftover chains, no captive). Five new rooms from the same template (`node prepare-rooms.mjs round2` writes only them; round 1's prompts as drawn are in commit 9d7c7ecd0, and `torture.txt` now holds the no-captive brief): Training Pit T1, Thrall Mess T2, Training Ground T3, Broker's Hall T3, Embassy T4. The readers found: the trainees' post and dummies on the back wall out of reach (now in the row); the armour decoration reading as a knight (now an empty suit, chest high); the envoys hidden by their stands; the Broker's Hall woman tapping a cane by a cuffed man, the chain and the block reading as fetish or auction (now arms folded, rope, a strongbox); "in their own figure" and the benches in the Thrall Mess; a phantom walker clause in rooms with none. All fixed. 5 draws, 88 to 143 s, no refusal. Kept as drawn: Training Ground, Broker's Hall (nothing suggestive, the captive unhurt). Fixed by an edit: Embassy (walker's boots), Training Pit (walker's boots, the armour beside him, and a lean wolfman made broad), Thrall Mess (the cage over his boot only). Per person every figure clearly adult; no letters or crosses. Page version 1797826780-0ac1: the tab now holds fourteen rooms.

## Verdict

## Next

Wait for the designer's read of detail 3 (fourteen rooms), then the layering sheet.
