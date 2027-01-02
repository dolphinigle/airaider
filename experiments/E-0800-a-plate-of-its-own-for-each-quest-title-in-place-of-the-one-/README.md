---
id: E-0800
title: A plate of its own for each quest title, in place of the one paper strip
date: 2027-01-02
status: planned           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Why we are asking, and what result would change our minds. Write this BEFORE running.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.

## RESUME (2 January 2027, 11:10)

**The plates (points 4448, 4454): accepted; every title gets one.** Page: https://claude.ai/artifact/FzQT3r3JfzDc6iMEkmnA4d (shows the first nine, before the mended words). 31 prompts in `plates.py`, drawn by E-0791 `draw.sh` (`raw/pics/plate-*.png`; the run's log ends with ALL).
1. and 2. Done: all 31 new plates cut, measured, looked at by Haiku; the page shows every title with its plate and the twelve trial treasures. Waits for the designer's look.
3. Into the assets: the plates as `v6/quest-ui/titles/plate-<id>.webp`, the crypt's figures `crypt-1..6`, a table of `plates.json`, the row `place/crypt` (`quest-plates/crypt-row.json`) and in `places.json` the crypts, tombs and graveyards to it. titles.json has folder 3's new groups ("wolfkin-man"): keep them. A plate hangs at most at y = 388 less half its height. Then tell folder 3: the words as in `page.html` `words()`.

**Two treasures for each place (point 4451).** Trial of six places in `treasures.py`: sheets own-a, own-b, own-c (E-0791 `raw/pics`, cut to `cut/own-1..12.webp` by `cut_key.py own-b own 5 4`, `own-c own 9 4`). They are on the page; after the designer's word: the list of all 720, then draw: 180 sheets of four, 4 or 5 at a time, about 50 seconds a sheet.

**The hit pictures of projectiles (point 4455).** From folder 3, in assets `v6/quest-ui/flying/<name>.webp`, all POINT RIGHT; the new one is `<name>-hit`, same scale, coming from the left, shown a short moment where it lands. First: arrow 315x84, bolt 263x113, spear 332x76, bird 327x256 and wolf 386x207 (spirits, pale, take their magic's colour), hand 325x199 (pale too), knife 285x79, axe 301x183. Bottle and bomb burst by particles already. Less needed: bullet, stone, disc, card, net, star, egg, pan, apple, boot.
