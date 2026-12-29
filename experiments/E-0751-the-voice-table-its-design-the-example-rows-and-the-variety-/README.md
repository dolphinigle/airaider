---
id: E-0751
title: The voice table: its design, the example rows and the variety checks
date: 2026-12-29
status: running
type: lab
question: How should the table of all 383 voices and their texts be made, and which checks keep it varied?
verdict:
decisions: [D-1103]
commit:
---

## Question

Point 3843: design the table (the character voice first, then all the texts) and the variety checks, before anything is filled. Settled rules: [voices.md](../../docs/design/voices.md), [tables.md](../../docs/design/tables.md).

## Setup

- `table.txt`: one entry a person: `## name | man`, `Voice | the sentence Gemini gets`, then a row a kind of noise, as in E-0749 `sets.txt`. The fights' directions are not written: code adds them.
- `variety.py`: the checks code can do; its limits stand at the top (*Claude's numbers*).
- `blind.py SEED`: "guess who": the sets without names, and everybody of their groups to choose from, for a reader (Haiku) -> `raw/blind.txt`.
- `tab.py`: the tab "The table" of https://claude.ai/artifact/FcBcK6gW4qDBqBZcP5Ddnz, built by E-0749 `page.py`.

## Result

**Proposed, nothing accepted yet.** Filled in two passes: all 383 voices side by side, then the texts. Three personalities as examples, him and her: sweetheart, the stoic, Cheerful survivor (thrall).

- **The draft voices are too alike:** 45 findings, such as 15 women in their thirties with a "low" voice. They are written again in pass 1.
- **Guess who, round 1:** 7 of 10 right. Wrong: the sweetheart him (scarves and supper belong to the team dad) and both stoics (duty lines any professional would say). Those three written again.

## Next

The designer's answer; then pass 1. Not tried yet: a gagged thrall's muffled "Mmph!" (4 sets).
