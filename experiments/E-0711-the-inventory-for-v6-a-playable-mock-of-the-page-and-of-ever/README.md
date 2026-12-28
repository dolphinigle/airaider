---
id: E-0711
title: The Inventory for v6: a playable mock of the page and of every item being used
date: 2026-12-28
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How does the Inventory look in v6, and what does the player see when an item is used?
verdict: accepted (D-1103 point 3272): three columns, and the item is used in the middle of the page with no window over it; the mock is the guide, nothing painted
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 3253): "Yes do inventory next. in paritcular mock how its ui when used are" (FT-152).

## Setup

**The page:** https://claude.ai/artifact/NhvY6Q4g8itnjWxUZUnokz (slug `afc6a7cb-4c00-4e22-af6e-2b38129e3b67`, version `1798438037-7977`). Code in `mock/play/`; `python3 mock/pack.py` makes `raw/page/` (`code`: only the code), `mock/bundle.py` packs the pictures for the artifact into `raw/out/`.

- **The items are v5's** (`engine/inventory`, [currency.md](../../docs/design/currency.md)): all sixteen kinds, what each works on, their stars, rarity, gold and XP from the engine (`mock/tiers.mts` -> `tiers.json`). The people are E-0663's forty mercs, eight thralls and eight captives; relics E-0660; icons E-0670.
- **The layout is the accepted relic page's** (E-0657): the stock, the item in hand, who can use it, best first; on paper, with the unit selector's filters and one sort. An orb lists relics in place of people.
- **Using one happens in the middle of the same page,** no window: press somebody, they step in; under them what will change (and, where the player chooses, the skill or the injury); "Use". Then the sides dim, the item flies into the person and the outcome plays there: a light runs over what chance can pick and stops on one; levels fill; stars pop in; a new attack is swung; a relic spins into another. The person cheers, or is sad when a risky star goes down. A press skips it.

All of this but the rules is *Claude's*, the item names too (v5's "Volatile raise" is "Risky star", "Annul a skill" "Forget a skill", "Skill XP" a "book").

## Result

Round 1. `node look.mjs` (`all`: every item on everybody it works on, 608 uses, none sticks out of its box or breaks; numbers: single items before, during, after).

**Round 2** (point 3262, "overall they look fine. good job"): the picker's filters are the usual ones (mercs, thralls, captives; no job, on a quest, hurt; the four fighting skills) with the usual sort button; "Forget a skill" needs three skills. 606 uses checked, none breaks.

**Accepted** (point 3272): "yes you can draw the missing orb icons, and this is accepted." The orbs' icons are E-0670's `orb-0`. The checks also run on the packed page (`OUT=out node look.mjs`): 606 uses, none breaks.

**In the mock only:** XP past a skill's own cap is roughened, so are the odds; the stock is an example.

## Next

None here. Pictures of the mock: `docs/img/concept-art/inventory-guide/`; notes: concept-art.md "The Inventory, and using an item".
