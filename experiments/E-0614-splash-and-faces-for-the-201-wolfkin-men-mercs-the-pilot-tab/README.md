---
id: E-0614
title: Splash and faces for the 201 wolfkin men mercs, the pilot table
date: 2026-12-22
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does the agreed merc splash method (E-0613) hold over a whole table of 201, with no two pictures alike and the mix kept?
verdict: Yes. 201 written to 52/39/9, 191 facing the viewer, 23 lookalike rewrites; the designer: "looks good" after the portrait cutout wording and two outfits were fixed.
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The method was agreed on 16 looks (D-1103 point 1975). A whole table is where repeats, drifting shares and tired places would show. If they do, the brief changes before any other table is written; no other table starts before the designer's look.

## Setup

1. `write.py batch N`: 9 batches of 22 or 23 mercs with mixed jobs (code only sorts them), Opus low, E-0613's brief word for word plus: the table they belong to, big movements shared between fighters and workers, and a `shape` tag so code can count body shapes. Batch 1 first and read; then 2 to 5 at once, then 6 to 9 at once, each told every plan and place already on disk. -> `batches/`
2. `write.py count`: the mix, low poses, eyes, shapes, sentence length, repeated plans and places.
3. `write.py alike`: one Opus low reader compares all pose texts -> `alike.json`; `write.py redo` rewrites only those.
4. `sample.py`: 16 at random, half fighters and half workers, in the mix's shares, no job twice; the draw held no blade or polearm fighter, so four more at random from those jobs. Looks drawn before and the 51 large-bulge men are left out -> `sample.json`; `write.py prompts`, `draw.sh`: Codex subscription, one try each, no vision read (point 1954).

Page: the "Wolfkin splash" tab of claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM (E-0564 `build_armour.py`), with every written line under the pictures.

## Result

**The words.** 201 of 201 written, nine calls of 83 to 104 seconds.

| | Movement | Attitude | Quiet |
|---|---|---|---|
| All 201 | 104 (52%) | 79 (39%) | 18 (9%) |
| Fighters, 113 | 64 | 41 | 8 |
| Workers, 88 | 40 | 38 | 10 |

54 in a low pose (27%), 191 facing the viewer (95%), no body shape over 11%, pose sentences 20 to 28 words, no plan, place or pose twice.

**Lookalikes.** The first read named 19 of 201; six pictures were one group, a long hammer crashing down with pieces flying (each batch wrote its own, and batches written at the same time cannot see each other). Rewritten; the second read named 3 more, rewritten too (`alike-1.json`, `alike-2.json`). A third read (`last_read.py`) checked those 3 and found one still close, rewritten again (dual-wield-4; not read once more). Overhead swings fell from 8 to 4.

**Faces and places, read once** (`last-read.json`): 50 sets of four faces read like another man's, nearly always two men of the same temperament (calm, drowsy, sunny, scowling); 8 places sat in a group of four alike (palace gardens and salons at night, old-town streets, taverns, oak woods). Left as they are.

**By hand:** four places said "tiled", which reads as modern; reworded.

**The pictures.** 20 of 20 drawn on the first try, 85 to 191 seconds each. By code only: every scene solid (two have a clear sliver 4 to 6 px wide along the dividing line). The background behind the faces should be fully clear; in five (animal-handling-4, melee-unorthodox-3, dark-3, fae-1, nature-2) almost none of it is. No vision read, so nobody has looked at them before the designer. Page tested at 1300, 700 and 390 px: 36 splash pictures, none broken.

**Free choice (pt 1983).** The designer: "choosing freely is good, if you force i was mad". The writer had the mix as a guide and one variety line of Claude's (no pose shape over about one in eight of a batch, one or two overhead swings); a rewrite kept the kind the writer had chosen. Nothing was dealt.

## The designer's look (pt 1988)

**Painted squares.** The designer saw squares behind the faces and could not tell which were clear, because the page showed light grey behind every picture. By the corner pixels (`alpha.py`): 18 of 20 clear, though three of those only partly (dark-3, animal-handling-4, and haze); melee-unorthodox-3 painted solid, fae-1 painted half clear. In E-0613 the dragonkin and the elf had the same fault. Cause: the prompt said "each FILLING the entire square it occupies" and mentioned transparency mid-paragraph; the wording that fixed this for the game's redraws (E-0591 B, pt 1809) was never carried over. With it, 8 of 8 redraws are clear behind every face, the two worst included. The page now shows a pink and teal checkerboard through the clear parts.

**Clothes.** A Haiku read of the shrine keeper found a bare chest and bare thighs on a man the table covers from neck to ankles. The prompt said "sculpted abs" and had lost "falling to the ankles". Fixed for the 32 men in plain covering clothes (30, as two officers wear open jackets on purpose); bow-3's robe also got its length back. The same Haiku called the solid-painted background "clear", so its word on transparency was thrown out.

**The zweihander fencer** (two-handed-graceful-3): drawn as the table said, so the outfit itself was rewritten, in the E-0564 row and here (skintight to body-hugging; the first new colours sat 24 from two-handed-graceful-2, now none under 35), and he was redrawn.

Prompts as sent: `prompts-1/` (the first 20), `prompts-2/` (the 9 redraws, `raw/picsb/`), `prompts/` (as they would go now).

**The designer: "looks good. next pilot the thralls" (pt 1992).** Next: E-0618.
