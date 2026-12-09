---
id: E-0479
title: names from parts: boss descriptors per foe type, move modifiers per trait and mod, action words per style and move
date: 2026-12-09
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do names built from two dealt parts (a boss descriptor per foe type with the dealt boss word; a move modifier per trait or mod with an action word per style and move) read as v6-quality names, with few clashing pairs, at a cost worth paying?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0478 wrote boss names (100 per foe type) and move names (300 per move) whole. The designer asked whether names should be built from parts like unit names, and ruled (2026-12-09): "boss names: ok sounds good. move names: modifier: have like 150 for every personality and every ability mod, action word list also best if we can get 100 ish for each (COMBAT STYLE x move name) combination? relic names: ok lets try this first. Epithet: ok lets try yours first."

Parts multiply: 100 descriptors × up to 22 boss words per foe type, and 150 modifiers × 100 action words per style and move. The risk is clashes: a part that reads well alone but badly with some partner ("Gentle Execution", "Hive Bishop" on a beast). If a read of random pairs finds more than about 1 in 10 clashing, or the 841 action keys cost far past ~$60, we rethink (fewer keys, or whole names).

## Setup

`tools/pools.mts` with six new specs in `tools/pools/specs.mts` (raw answers in this folder's `raw/`, a spec's `exp`): Sonnet through the claude CLI, `--effort low --nothink`, one call per key, items written "item | why" (the why dropped), code checks (Title Case, word and length caps, no boss word in a descriptor, a suffix starts "of").

| Pool | Keys | Kept a key | Goes with |
|---|---|---|---|
| boss-descriptors | 36 foe types | 100 | the dealt boss word (`BOSS_WORDS`): "Pyre Widow" |
| move-modifiers | 24 personality ends + 14 ability mods + 5 passive mods = 43 | 150 | an action word |
| move-actions | 29 styles × 29 moves = 841 | 100 | a modifier: "Furious Rank Breaker" |
| relic-prefixes | 46 relic mods | 200 | [prefix] object [suffix] |
| relic-suffixes | 46 relic mods | 200 | |
| relic-objects | 34 subtypes | 1000 | |

Pilots: tags `p1` (all six) and `p2` (moves, prompts tightened); `combine.py <tag> <n> [relic tag]` draws random pairs (`pilot-pairs*.txt`, `pilot-relics.txt`). Bulk: tag `main`. Wiring: `text/index.ts` `bossDescriptor` and `relicName`, `names/moves.ts` `pooledMoveName` (the fight call's fallback name and its one dealt example).

## Result

**Boss descriptors** read well at once (pilot: "Carrion Hunter", "Pyre Matron", "Bonfire Saint", "Torn Wing Jailer"); bulk 36 keys in one run.

**Move parts, pilot 1:** the action words drifted into objects ("Lily Pad", "Honeycomb" for a Fae heal) and opened with their own describing word ("Crimson Barrage"), so a pair stacked two ("Fuming Crimson Barrage"); the modifiers' tails went soft or fussy ("Cozy", "Motherly", "Peevish"). Pilot 2 (a noun or two nouns naming the move itself; the modifier a strong common word): the first 40 of each list pair well ("Furious Slant", "Sparing Arrow Spray", "Venom Needle Rain"); the full 150 × 100 still clash often, two classes: a soft trait on a blow or an angry one on a heal ("Pitying Crosscut", "Spiteful Elderflower Cordial"), and the long tail. Shown to the designer with a split by kind (trait × attack/help, ~60 a key) recommended; the designer: "i think its fine, these are just examples nayways ai should make better ones?" So written as asked. The combiner skips a modifier that shares a word with the action ("Rank Rank Breaker").

**Relic parts, pilot:** two parts read well ("Riding Boots of the Headsman", "Steel Flask of the Dragon"); three stack into word salad when two noun-words meet ("Pit Fighter Miracle Rancher Tonic Locket"). The designer: "oke one prefx/suffx probably best. in that case just make the number of prefix and sfufx generated the same instead of heavily towards prefix". So 200 each, and a name is [prefix] object [of ...]. A code bug dropped every "of the ..." ending in the pilot (the check wanted a capital after "of"); fixed, no rerun needed.

Cost per call (pilot): modifiers ~6-9k output tokens for 150; actions ~3-9k for 100 (one 39k outlier in p1); prefixes 12-16k for 300.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
