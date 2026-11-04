---
id: E-0064
title: v5 locked worker slots do not show idle warnings
date: 2026-11-04
status: done
type: sim
question: Do locked Jobs avoid idle warnings while purchased unstaffed slots still show them?
verdict: Locked slots avoid idle flags; purchased empty slots still warn in GUI/CLI. Subsequent D-0349 replaces the Inn tier gate.
decisions: [D-0347]
commit: b83a5b1e + idle-label fix
---

## Question

Designer, verbatim:

> inn still have "idle no worker: when the slot isnt unlocked yet

The base tile checked whether Jobs existed rather than whether any slots were owned. Correct both GUI and text base views, preserving warnings once a slot is bought.

Findings cross-check: E-0062 established a first Job can have zero slots until its T2 purchase. The display must distinguish this locked state from an unlocked but unstaffed Job. E-0051's readability principle favors a neutral locked label instead of a false idle warning.

## Setup

Two small presentation changes, no engine rule changes. Render the real shared BaseGrid and actual offline CLI for T1 locked, T2 locked, T2 purchased/empty and T2 staffed Inn states; check an ordinary unstaffed Farm still warns. Build and typecheck. No AI spend or test servers.

Rerun from repo root against this historical D-0347 checkpoint:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0064-v5-locked-worker-slots-do-not-show-idle-warnings/check.ts
```

## Result

Four real BaseGrid server renders and four actual offline CLI views pass:

| Inn state | GUI idle flag | CLI idle warning |
|---|---|---|
| T1 locked | absent; neutral slot-locked label | absent |
| T2 without purchased slot | absent; neutral slot-locked label | absent |
| T2 purchased slot, empty | present | present |
| T2 staffed | absent | absent |

An ordinary unstaffed Farm still shows its idle warning in every GUI fixture. Typecheck and production build pass. The Node render harness ignores CSS imports for the text check. No browser server or AI call. Raw HTML/CLI transcripts remain in raw/.

After verification the designer changed the opening entirely (D-0349), then requested compaction before that new work. This small generic display fix is checkpointed; the old Inn gate and these fixtures must be revisited during D-0349 implementation.


## Verdict

Idle warnings require an owned worker slot. The original display bug is fixed; the superseding opening request remains unimplemented at this checkpoint.
