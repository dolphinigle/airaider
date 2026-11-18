# Balance numbers: the targets and what derives from them

The one home for the balance's current numbers: the root targets a pass sets, the numbers derived from them, and today's values in the code. The method is [balance.md](balance.md) section 3; this page holds only its numbers.

Rules:
- **Root targets are few and set by the balancer** (designer, 2026-11-18: "no proposing target to me isnt the way to balance. instead, its what you should do."). The WP side comes first; the gold side comes later, derived from how valuable gold is.
- **Every other number is derived** from the targets by a script, never hand-set. A derived number that feels wrong moves a target, and the chain is redone.
- **Today's values are never typed here.** The table under "In the code today" is generated from `v5/src/engine/params.ts` by `node tools/rec.mjs index`, and `check` fails when it is stale. It shows only the WP spine and the gold peg until the walkthrough sets the targets (designer, 2026-11-18: "dont put nubmers int too much yet"). balance.md's formulas name their `params.ts` keys; read any other value there, and add a key to the marker when a pass sets it.

## Root targets

_To be set in the balance walkthrough with the designer (2026-11-18). Each row: the target, its value, and why._

## Derived numbers

_To be derived from the root targets once they are set: the script, its inputs and its outputs._

## In the code today

<!-- params:start base.wpBase base.wpPerLevel base.wpToGold base.goodValueWp -->
| params.ts | Value | Its comment |
|---|---|---|
| `base.wpBase` | `1` | balance.md / D-0302: W = wpBase + wpPerLevel × (skill − 1) |
| `base.wpPerLevel` | `0.35` | 1.0 at 1, 3.8 at 9, 5.55 at 14, 7.65 at 20 |
| `base.wpToGold` | `10` | balance.md "Peg": 1 WP = 10 gold (D-0302, D-0321) |
| `base.goodValueWp` | `[1, 2, 4, 8]` | balance.md: T1–T4 goods ≈ 1 / 2 / 4 / 8 WP (D-0302: value is computed from recipes; this is the frame) |
<!-- params:end -->
