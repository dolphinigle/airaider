---
id: E-0213
title: unit art full set: poses for all 540 E-0208 rows, variety pass, batch images, wired into the game
date: 2026-11-14
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the E-0211 method (pose-writer rules, stand-in height template) carry all 540 E-0208 rows to varied, rule-following specs and a full image set on the Batch API, ready to wire into the game?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0588]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer's job for the night of 2026-11-14: "(1) consider giving some furry men hair like in live a hero. (2) redo the raider splash, the bulge still shaped like a ball ... pls fix the POSER not the prompt. (3) pls fill the rest of the pose. pls ensure they are VARIED -- do pass after you fill in the poses to ensure variety. pls resaerach other games (live a hero, nikke) if you wnat to get pose inspirations or you want to get chart like the hero poses. (4) once done and checked, use the BATCH api to generate iamges ffor all, then wire them into the game." And: "dont forget, use the BATCH api for 50% discount."

E-0211 proved the method on 8 mercs. The open risks at 540: sameness (45 rows per table written by one hand drift to the same splash, the same leisure, the same victory), rule slips the trial caught by eye (unplaced weapons, raised arms, missing feet), and the Batch API path for sheet edits with two input images, which E-0211 never ran. A result that would change course: specs that a context-free read or the checker shows breaking the rules at scale, or batch sheets that come out worse than direct ones.

## Setup

- `research/`: pose chart (Live A Hero, NIKKE and other gacha games) and the furry-hair note, by an Opus research agent.
- `build-skeletons.py`: `specs/<race>-<gender>.json`, one spec per E-0208 table row, table text copied, the 8 E-0211 trial specs as their rows.
- Spec writers (Opus agents, one per table) fill the pose writer's fields under E-0206 `pose-writer-rules.md`; `spec-check.mjs` checks what code can see; `variety-dump.py` feeds the variety reviewers.
- `run.mjs`: the image runner (direct for tests; Batch API for the set: splashes, then sheet edits with the stand-in height template from `make-template.py` and the splash). Model gpt-image-2.5-sunburst, medium. `cost.json` logs every call.
- Bulge tests (D-0588): `tests/bulge.json`, `tests/bulge2.json`, run `bulge1` (4 direct splashes, $0.07).

## Result

**Bulge (D-0588), run `bulge1`, 4 direct splashes ($0.07).** The E-0211 raider's thin breechclout with "a subtle bulge" drew a ball; the orc's loose trousers with the same words read right. A heavy flap with no fullness word hangs flat (A, B); "the top of its front flap pushed out round and full, the heavy cloth smooth over it and falling in soft folds below" hints the fullness with no shape (C); a wrapped loincloth (D) was hidden by a raised thigh.

**Batch API sheet edit with two images, run `bt1` (1 line).** `images: [{file_id: template}, {file_id: splash}]` on `/v1/images/edits` works in a batch: the sheet matches the direct t2 sheets (heads on the line, walk, leaping attack), $0.0176 (half of direct). Turnaround for one line: about 40 minutes.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
