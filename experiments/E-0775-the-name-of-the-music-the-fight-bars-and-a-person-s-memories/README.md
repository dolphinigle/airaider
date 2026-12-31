---
id: E-0775
title: the name of the music, the fight bars and a person's memories for v6, drawn over the concept art
date: 2026-12-31
status: running
type: research
question: Where does the name of the music stand on the fort, how do the attack bar and shield look in a fight, and how do a person's memories work in v6?
verdict:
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

**Accepted 31 December:** the place of the music's name (white, black edge, no box), the bars, the Memories page with rarities. **Open:** the list of 28 kinds (`T` in `page/index.html`): what happened, who is in it, rarity. Taken from every fact of [all-words.md](../../docs/design/v6-modules/all-words.md) section 2. Who: both sides, never those who only watched; one thing is one memory. Other than v5: a boss is not a memory beside its quest; the Doctor, the teacher, the makers of a new good and those close to somebody who leaves are in it.

## Next

The designer's word on the list; then into v6-rules.md, Records.md, v6-screens.md and v6-work.md.
