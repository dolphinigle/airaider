---
id: E-0680
title: What the mercs say when a new Prestige tier is reached: five lines an archetype a tier
date: 2026-12-26
status: running
type: lab
question: What do the mercs say when the company reaches a new Prestige tier, each in their own voice?
verdict: trial of eight reads well; the full run waits for the archetype document
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 2768: five sentences for each archetype and Prestige tier, 15,200 in all, for the offline game and as the AI's samples.

## Setup

The pool `prestige-cheers` in `tools/pools/specs.mts`. From `v5`: `npx tsx ../tools/pools.mts write prestige-cheers [names] --nothink [--tag p1]`, `show`, `dump`, `merge`. All of it: no tag, 152 calls of about 28 s, four at once.

## Result

- **Trial 1** (`p1`, four archetypes): good voices, but the examples in the tier notes came back from everyone ("a guard nodded at me"). The notes now say how known the company is and give no example.
- **Trial 2** (`p2`, eight): five lines for every tier, voices clearly apart. Left: six of eight open tier 2 with "Nobody knows us yet".

## Next

0. The keys come from the document's 166 archetypes (16,600 lines), not from v5's 152.

1. The briefs from `docs/design/archetypes.md` once it is accepted (E-0681).
2. Tell the writer that at most one of a tier's lines says how known they are.
3. Run all, merge, read, 20 samples to the designer, a row in prompts.md section 6, real lines in E-0662's mock in place of `says.js`.
