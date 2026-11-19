---
id: D-1083
title: "Battle items start unpacked (no remembered item); the squad's item slot is an icon square with a picker"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0993]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "by default item should be nothing packed. also pls improve the "pack an item ui" so make it an icon like [] then pick from icons", "pls fix the "bandages" always get chosen too btw, default should be none."

1. Nothing is packed unless the player picks it: the remembered last item (which re-packed on quest pick, on adding a merc and on Auto-pick: the "bandages always chosen") is gone. The auto-player packs explicitly.
2. GUI: each squad merc has one square slot (dashed "+" when empty, the item's icon when packed); pressing it opens a grid of item tiles ("None" first; icon, name, upkeep, the win odds it gives, what it counters; one it can't pack greyed with the reason). The text UI says "no item (pick one below)".
