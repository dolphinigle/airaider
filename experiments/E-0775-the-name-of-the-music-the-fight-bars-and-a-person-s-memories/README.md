---
id: E-0775
title: the name of the music, the fight bars and a person's memories for v6, drawn over the concept art
date: 2026-12-31
status: done
type: research
question: Where does the name of the music stand on the fort, how do the attack bar and shield look in a fight, and how do a person's memories work in v6?
verdict: "Accepted: the place of the music name, the fight bars, and memories with their page; the whole feature is docs/design/memories.md"
decisions: [D-1103]
commit:
---

## Question

The designer asked for all of it on one page (D-1103 point 4151).

## Setup

- `prep.py`: copies the accepted pictures and cuts small ones out of them into `raw/page/i/`; no new art. `page/index.html`: the page, everything added is HTML over the pictures; copy it to `raw/page/` before looking or updating.
- `look.mjs` (through E-0674 `heavy.sh`): overflow, cut text, errors, pictures in `raw/`. `check.py`: Haiku looks at them.
- Page: https://claude.ai/artifact/HaQmBxZxX3qUd8BufrJFv6 (tabs #music, #fight, #memories).

## Result

- **Music:** the strip above the unit cards, right end, is free on the fort early and late (proposed). The corner under the goods bar is free late too, but not with every group opened (fort-9). On a quest: top left.
- **Fight:** neither the attack bar nor the shield was on an accepted picture.
- **Memories,** three parts. *Keep:* Records' `History` does it already but for the awards of the year, birth and homecoming. *Show:* a fifth page on Character; Rare or better and firsts as cards, the rest a line a year; a press opens that week's paper; pressing somebody in "Who likes whom" shows what two share. *Recall:* a line where people speak anyway, fitting by place, enemy, people or a year ago, at most one a week; AI only. Proposed: keep and show at Early Access, recall after it. All of it is Claude's.

**Accepted 31 December:** the place of the music's name (white, black edge, no box) and the bars. **Rarity = how often it happens** (point 4153).

**Settled (points 4155, 4158, 4160, 4162, 4163):** the list `T` in `page/index.html`: what happened, who is in it with a rarity for each side, which picture. **Accepted, page and all (4166).**

**The page, third try.** The second was rejected ("the ui sucks", "really hard to read"): two columns of small lines that looked alike, icons where a picture exists. Now one column, one text edge, every picture that exists (real event pictures, places, faces from the unit art), the year week by week, filters for kind, person and rarity; the rarity as a painted border and wash, no word (point 4160). Tried on an invented life of twelve years, 186 memories: 13 to 17 a year, about four screens to scroll; nothing cut (`look.mjs`).

**The lines without AI:** `words.py` holds the list, writes `docs/design/memories.json` and the table in [memories.md](../../docs/design/memories.md), and makes every line for every pair of genders and tie: 640, none left open.

## Next

Nothing here. The feature: [memories.md](../../docs/design/memories.md). A changed kind: `words.py`, then `words.py table`.
