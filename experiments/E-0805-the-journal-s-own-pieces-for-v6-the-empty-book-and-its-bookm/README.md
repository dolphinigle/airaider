---
id: E-0805
title: The Journal's own pieces for v6: the empty book and its bookmarks, drawn after the accepted painting
date: 2027-01-02
status: done
type: lab
question: Can the empty book and its bookmarks be drawn so that they match the accepted painting of the Journal?
verdict: Yes, both at the first drawing; the bookmarks needed their white ground taken off and some length taken out.
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The Journal (v6-work 7.2) is a painted book. No ornament is drawn by code (D-1103 points 4191, 4337), so the book without its contents and the bookmarks have to be pictures. Do they match the accepted painting?

## Setup

Codex, `draw.sh` with `prompts/book.txt` and `prompts/marks.txt`, the accepted painting attached; one drawing each. `cut.py` takes the white ground off the sheet of bookmarks, `shorten.py` takes length out of their plain middles.

## Result

- `book`: 1672 x 941, framed as the painting is; no letters, nothing left over on the pages (Haiku).
- `paper-1` to `paper-3` (closed bookmarks), `open` (the open one, red), `tag` (a small one): whole, no seams, no white rims (Haiku).

## Verdict

Used as they are: assets `v6/journal/`, set `journal` in `v6/tools/media/sets.json`.
