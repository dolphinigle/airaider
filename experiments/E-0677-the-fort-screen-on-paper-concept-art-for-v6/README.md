---
id: E-0677
title: "The fort screen on paper: concept art for v6"
date: 2026-12-26
status: done
type: lab
question: What does the fort screen look like with the accepted top bar and the paper interface?
verdict: "works: the accepted see-through fort screen keeps everything but its top bar, which is the paper one, 48 px high (points 2722, 2723)"
decisions: [D-1103]
commit:
---

## Question

The designer: "save and record then, and update the fort screen" (D-1103 point 2715); before it, "we need to fix the concept art for the fort ui so the top bar isnt semi transparent anymore" and "to use our ui style" (point 2656). What stands where is accepted (points 2063 to 2107, 2217, 2504; E-0624, E-0649, E-0669); only the look changes.

## Result

**Round 1, refused (point 2722):** "that fort screen is terrible. all i want you to do is make the TOP BAR paper. the rest should remain as before semi transparent thing." It had put menus, layers, goods and people on paper sheets, over E-0674's fort. Kept in `raw/refused/` only.

**Round 2:** the accepted pictures `fort-1` to `fort-6` with the new bar, nothing else changed. `node mock/bar.cjs OUT` (the pictures before: `raw/look/*-base.png`; what lies under the bar is drawn 2% taller, so that nothing of the old, taller bar shows); `fort-2` and `fort-6` are E-0669's `goods.html` over the new `fort-1`. `python3 page.py OUT` makes the page, https://claude.ai/artifact/VzaoRGgEzm51TafDKzGd3P (slug `eaca1b88-c7f2-4f2a-a36f-52f594d6cec2`).

**The bar is 48 high now, 60 before (point 2723):** E-0673 `join7.py`, `join6.py`; the screens' sheets begin under it.

Accepted: "look good." (point 2723); saved as `screens/fort-1` to `fort-6`.

**End Week off the bar (point 2729), waits for the designer:** `mock/column.py` moves the goods column down under the hanging board, then `mock/bar.cjs OUT`; the board is `sign()` in E-0675 `mock/bar.py`, its red carving `sign-ew.png` by E-0673 `join5.py`. Haiku: one board, chains whole, first goods row whole, board 8/10. Not saved to `screens/` yet, nor the Embassy, farm and smithy pages renewed.
