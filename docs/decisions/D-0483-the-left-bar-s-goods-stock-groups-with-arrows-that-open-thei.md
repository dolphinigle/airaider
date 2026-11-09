---
id: D-0483
title: "The left bar's Goods: stock groups with arrows that open their goods, short groups open by themselves, a row opens the Stock, the head toggles a details line at one fixed width"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0458]      # item 2 only (pressing the panel opened the per-good GoodsTable in place); the rest of D-0458 stands
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0458 item 2 made the whole resource panel one press: it opened the Stock screen's per-good `GoodsTable` in place, with its own horizontal scroll. The designer's UI feedback on the night build (2026-11-09, relayed to the UI stage of branch ui/night-feedback) asked for the goods themselves on the left bar, RimWorld's way, and for the panel not to grow: "resources should be on left bar like in rimworld with the arrow you can click to expand", "goods i meant", and of the open table "when i click any of the food it becomes really wide. it shouldnt change width". The stage built it in commit 14ab21e4; this record holds the readings that replace item 2. The rest of D-0458 (the panel's place and rows, item 1; the top bar's goods line moved into it, item 3; the auto-player and the bench) is unchanged.

## Decision

The GUI's resource panel (`shell.tsx` `ResourcePanel`), under the five ration rows:

1. **Goods:** the stock beyond the rations (the engine's `goodsView`): `stockView`'s groups (Food, each maker building, Essences, Other) less the goods a ration row holds, each a header with an arrow (▸/▾) that opens its goods in place: every good held or in this week's forecast that no ration row holds, each with its count, this week's net and weeks left, red when the engine says `low`. The header reads its own goods alone: their total and this week's change, the soonest weeks left among them, red while one of them is `low`; a ration good never counts in it and never marks it (it shows once, in its ration row). A group's ration goods are named in a note ("in Rations above"), never listed twice; a group whose goods are all rations is left out (the opening shows "Nothing beyond the Rations yet"); a good no group holds goes under Other.
2. **Short groups open by themselves:** a group is open by default only while one of its goods is `low`, and its header is red then, open or closed. A group the player opened or closed stays so (localStorage `airaider.v5.goodsgroups`, a per-viewer view state, never game state), but each pick is stamped with whether the group was short when pressed and holds only while that stays true: a group closed while calm opens by itself once a good in it runs short, and a short group the player closed goes back to the default once the short ends.
3. **A row opens the Stock:** a good row or a ration row opens the Stock screen lit on its good through the listed choices (`stock`, or `back` then `stock` from a base sub-screen); where the Stock is not a step away (the board, a run, the reward, the report) the rows are plain.
4. **The head toggles details:** pressing the panel's head shows or hides a second line under each row (made, used and after this week, and where it is made), inside the same column. The panel keeps one fixed width whatever is open (the designer: "it shouldnt change width"); `GoodsTable` stays on the Stock screen only. The details state is a per-viewer localStorage convenience (`airaider.v5.respanel`).
5. **Phone width** (under 700 px): the panel sits above the screen and the groups show as chips, an open group on its own line.
6. **Text parity:** the CLI's header Goods line prints `goodsView`'s groups (its own goods' total and, while planning, change, soonest weeks and LOW; "nothing beyond the rations yet" when empty), so the ration goods show only on the Rations line above it; the Rations line is unchanged (D-0458 item 3); the Stock screen lists every good, the rations included, under `stockView`'s groups.

## Consequences

- docs/design/ui-ai.md's top-bar line now describes the groups and the details line, citing this record; ARCHITECTURE.md's web section cites it.
- `test/rations.test.ts` checks `goodsView`: the opening's empty Goods, a header counting its own goods alone, a short ration good leaving its group calm and a short own good marking it.
- `test/gui/goods.mjs` checks the groups collapsed, one opened, no ration good twice, no group of ration goods alone, the width kept, the details, the open state after a reload, Enter on a header, rows opening the Stock, a short good's group open by itself, a stored closed pick that does not hide a later short, a short group closed with its header red, plain rows on the board, and 420 px.

## Options considered

- Keep item 2's in-place `GoodsTable`: the designer's "it shouldnt change width" rules out a panel that widens or scrolls sideways.
- A short good forcing its group open whatever the pick: the player could not close it, and the arrow would do nothing.
- Headers over every good of the group, the rations included (the stage's first build): in the opening every group held ration goods only, so the Goods repeated the Rations' numbers and a short ration marked its group red a second time.
- A stored pick that wins always (the stage's first build): a group closed weeks ago hid a good that later ran short, behind a header with no warning.
