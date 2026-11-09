---
id: D-0484
title: "The left bar's Goods are the stock beyond the rations: goodsView's groups, each header over its own goods, a group of ration goods alone left out, read by the CLI header's Goods line too"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0483, D-0458, D-0348]  # D-0483 items 1, 2 (the header's total) and 6; D-0458 items 1 (the group rows) and 3 (the CLI Goods line and its engine read); D-0348's implementation detail "always show Food" only
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0483 (commit 1ea25696) put `stockView`'s groups under the five ration rows of the GUI's resource panel, each header with its group's total over every good in it, the ration goods included. The review of that build (branch ui/night-feedback) found that in the opening every group held ration goods alone, so the Goods repeated the Rations' numbers, and a short ration good marked its group red a second time. The designer had asked for the goods on the left bar ("resources should be on left bar like in rimworld with the arrow you can click to expand", "goods i meant"): the goods beyond the rations, not the rations twice. Commit b0ff3269 built the reading below; this record holds it, since D-0483 is accepted and stays as written.

## Decision

1. **The Goods are the stock beyond the rations** (the engine's `goodsView(s, expected?)`, week/index.ts): `stockView`'s groups (Food, each maker building, Essences, Other) less the goods a ration row holds (`rationView`'s). A good no group holds goes under Other. Replaces D-0483 item 1's group headers and D-0458 item 1's group rows ("the top bar's stock groups (`stockView`), each with its stock").
2. **A header reads its own goods alone:** their total and this week's change, `weeks` the soonest weeks left among them, `low` (red) while one of them is `low`. A ration good never counts in a header and never marks it; it shows once, in its ration row, and its group names it in a note ("in Rations above"). A group whose goods are all rations is left out; the opening shows "Nothing beyond the Rations yet". Replaces D-0483 item 1's header total and item 2's "its total or one of its goods is `low`": a group opens by itself only while one of its own goods is `low`. The rest of D-0483 item 2 (picks stamped with the short state, localStorage `airaider.v5.goodsgroups`) stands.
3. **Text parity:** the CLI header's `Goods:` line prints `goodsView`'s groups (each group's own total and, while planning, change, soonest weeks and LOW; "nothing beyond the rations yet" when empty), so the ration goods show only on the `Rations:` line above it. The `Rations:` line is unchanged. The Stock screen lists every good, the rations included, under `stockView`'s groups. Replaces D-0483 item 6 and D-0458 item 3's Goods line and its engine read (`stockView` for the Goods line; the Stock screen still reads `stockView`).
4. **D-0348's "always show Food"** (its Codex implementation detail) gives way to the Food ration row: the Food sum D-0348 asked for is always on the panel as the Food row, and a Food goods group shows only while it holds a food that no ration row holds. D-0348's decision (summed categories, Food together, the rest by first producer, essences together, each good in one group) stands.

D-0483 items 3 to 5 (a row opens the Stock, the head toggles the details line at one fixed width, phone width) are unchanged.

## Consequences

- docs/design/ui-ai.md's top-bar line and ARCHITECTURE.md's `goodsView` and web entries cite this record.
- `test/rations.test.ts` checks `goodsView`: the opening's empty Goods, a header counting its own goods alone, a short ration good leaving its group calm and a short own good marking it. `test/gui/goods.mjs` checks no group of ration goods alone and no ration good listed twice.

## Options considered

- Headers over every good of the group, the rations included (D-0483 as built in 1ea25696): in the opening the Goods repeated the Rations' numbers, and a short ration marked its group red a second time.
- Keep Food always visible as a goods group (D-0348's detail): in the opening it held the Food ration's goods alone, the same number as the Food row above it.
