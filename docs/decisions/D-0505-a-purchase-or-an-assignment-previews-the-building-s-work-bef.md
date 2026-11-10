---
id: D-0505
title: A purchase or an assignment previews the building's work before and after
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0163]
sources: []
---

## Context

The designer wants projected values next to the number, with nothing hidden: a purchase or an assignment should move the building's work on screen before it is pressed, and say which half moved.

## Decision

- **Purchase:** `BuyPreview.work` holds `{ base, eff, wp }` before and after, read with `buildingKey` on the state stepped by the buy (the same projection as the key number). `workChange(p)` words it: "work 2.4 → 3.1 (effectiveness ×1.15 → ×1.30)", naming only the half that moved ("base 0.1 → 0.2, effectiveness ..." for a Base-raising Prestige step); '' when the work does not move (nobody works the building yet: a production building has no Base without a worker). `buyPreviewText` appends it, so the text UI's `look` and the Ready lines carry it; the GUI side panel draws it as a ⚒️ line under the gauge.
- **Assignment:** an assign choice's preview gains `from` (the building's work now) and `to` (`from` plus the worker's share, `jobOutput`). The GUI assign picker shows "from → to" beside the worker's work chip; the text card prints "A free worker adds: Mira +1.2 (work 2.4 → 3.6)" for the best three.

## Consequences

`to` adds the worker's rounded share to the rounded present figure and does not count a toggle the stock would start running or the building the worker leaves (the "Busy elsewhere" badge says it moves): the test holds it to within a rounding of the real assign. Choices cost one extra `buildingWp` per building with a free slot.
