# Balance numbers: the targets and what derives from them

The one home for the balance's current numbers: the root targets a pass sets, the numbers derived from them, and today's values in the code. The method is [balance.md](balance.md) section 3; this page holds only its numbers.

Rules:
- **Root targets are few and set by the balancer** (designer, 2026-11-18: "no proposing target to me isnt the way to balance. instead, its what you should do."). The WP side comes first; the gold side comes later, derived from how valuable gold is.
- **Every other number is derived** from the targets by a script, never hand-set. A derived number that feels wrong moves a target, and the chain is redone.
- **Today's values are never typed here.** The table under "In the code today" is generated from `v5/src/engine/params.ts` by `node tools/rec.mjs index`, and `check` fails when it is stale. It shows only the WP spine and the gold peg until the walkthrough sets the targets (designer, 2026-11-18: "dont put nubmers int too much yet"). balance.md's formulas name their `params.ts` keys; read any other value there, and add a key to the marker when a pass sets it.

## Root targets

_Being set in the balance walkthrough with the designer (2026-11-18); the method is balance.md section 3 step 3. Each row: the target, its value, and why._

**The production table** (balance.md section 3 step 3.3): merc WP a week = (1 + increment × (level − 1)) × (1 + target Effectiveness), rows only at the thresholds.

| Level | Tier | Base WP (derived) | Target Effectiveness (tunable) | Merc WP a week (derived) | Progression a merc, the gap to the level below (derived) | Expected manpower (tunable) | Company WP = consumption (derived) | Morale share (tunable) | Morale WP | Prestige WP | Prestige in workers |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | T1 | 1 (fixed) | 0% (fixed) | 1.0 | 0 | 3 (the starters) | 3 | 100% (fixed) | 3 | 0 | 0 |
| 2 | T1 | 2 | 0% | 2.0 | 1.0 | 4 | 8 | 75% | 6 | 2 | 1 |
| 6 | T2 | 6 | 20% | 7.2 | 1.45 | 10 | 72 | 80% | 57.6 | 14.4 | 2 |
| 11 | T3 | 11 | 50% | 16.5 | 2.1 | 16 | 264 | 70% | 184.8 | 79.2 | 4.8 |
| 16 | T4 | 16 | 75% | 28.0 | 2.5 | 23 | 644 | 65% | 418.6 | 225.4 | 8 |
| 21 | Endgame | 21 | 100% | 42.0 | 3.0 | 30 (designer) | 1260 | 60% | 756 | 504 | 12 |

**Only the threshold rows so far: the first step.** A pass completes the table for every level 1 to 21 (designer: "you HAVE to make this table more complete (i.e., list everything)").

The first set (Claude, 2026-11-18, in the walkthrough): increment 1.0 WP a level; Effectiveness rising evenly between rows; Lv 21's manpower 30 is the designer's, and the manpower climbs at an even pace to it (designer: "the manpower should be smoother"), about 1.35 a level, rounded. Prestige and the need buildings' staff are company totals; the need goods inside Morale are per merc.

**Consumption = production at each level; progression is the gap to the level below** (designer, 2026-11-18: "we DONT want progression share -- we want consumption = production on each level ... player consuption will be at the level one below it, and the "gap" will be their progression share"). A merc at level L makes P(L) and consumes P(L − 1); progression = P(L) − P(L − 1), set by the increment and the Effectiveness gained a level.

**The proportion between the consumption types** at each level (designer, 2026-11-18): Lv 1 is 100% Morale; wages and decay are ignored as minor. Two types: Morale/Terror (Morale for mercs, Terror for thralls, one type) and Prestige. _To set._

**Target completeness** per tier and per type (Morale, Prestige): the share of a tier's kinds done to advance; a kind's budget = the type's consumption WP ÷ (completeness × kinds). _To set._

**The expected manpower at each level** (designer, 2026-11-18: "somewhere you have to multiply/divide it by the expected MANPOWER at that level"): Prestige and the need buildings' staff are company consumptions, the goods the needs draw a per-merc one; company WP = manpower × merc WP. _To set._

**Progression speed** (designer, 2026-11-18): the weeks a merc spends at each level; it sets every fixed, one-time cost (a cost = weeks of progression). _To set._

**The WP to gold rate** (designer, 2026-11-18: "you must decide what is the conversion rate from WP -> gold. 10? 100?"): every gold number = its WP × the rate. Claude's set: 10 (a Lv 1 merc's week is 10 gold, the endgame company's about 12,600: readable at both ends; a unit's size keeps small goods in whole gold).

**The production bonus a step** (designer, 2026-11-18: "eg 5%/10%"): a made good's value = (its inputs + its work) × (1 + the bonus). Claude's set: 5% (linen 2.1). A higher-tier raw good's base value may be raised (the balancer's).

Tunables still to set: the WP increment a level; the target Effectiveness at Lv 6 / 11 / 16 / 21; the share of the last tier's upgrades done at each threshold (the designer's example: 80%).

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
