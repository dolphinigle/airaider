---
id: E-0581
title: Image prompt audit across the three game styles
date: 2026-12-19
status: done
type: research
question: Where do image prompts mix reusable rendering with scene, reference or delivery instructions?
verdict: Keep the shared style independent of subject and layout. Check the complete prompt after assembly.
decisions: [D-1103]
commit: bd016a1a7
---

## Question

D-1103 pt 1797 asks for an audit of all three styles before any further changes. Which problems can affect the next draw, and which belong to historical examples only?

## Setup

Use [OpenAI’s Image prompting guide](https://developers.openai.com/api/docs/guides/image-prompting), especially prompting fundamentals for GPT Image 2.5 and 2.6, edit constraints, reference roles and transparency. [Art §2](../../docs/design/art.md#before-changing-or-testing-a-style) records the method. The three finishes, reference limits, ink, background order and geometry are game decisions. The guide gives no universal word limit.

Review by image family, including prompt sources with no live renderer. Count historical wording separately from freshly assembled prompts. No paid, generation or vision calls. From the repo root after pt 1797, run

```sh
python3 experiments/E-0579-*/build.py
python3 experiments/E-0581-*/audit.py
v5/node_modules/.bin/tsx experiments/E-0581-*/sheets.mts
v5/node_modules/.bin/tsx experiments/E-0557-*/check.mts
```

## Result

- [audit.py](audit.py) scanned 1,827 tracked text snapshots under experiment `prompts/` directories in 48 experiments, excluding two text AI tests. 917 contain “flat color blocks”, 595 “style reference”, 111 “hand-inked” and six “one flat cut-paper shadow”. These overlapping counts locate older wording. Some cues suit icons or were deliberate controls. The sweep covers that file pattern only. We also read the relevant templates and builders, including those outside those directories.
- [sheets.mts](sheets.mts) checked final offline prompts after all substitutions. All 3,790 merc and 1,513 thrall pairs contain Clean Cel B in the splash and Shaded Mini, one quiet Idle B and a final magenta line in the sheet. The merc renderer used to lift the forearm. Thralls rewrote all fourteen poses from the table and asked for distinct limb positions in every pair. Both now use the shared idle while retaining the authored action pairs and restraint cues. Stored looks and prepared jobs are unchanged.
- The event table pilot rendered 35 cards in a temporary copy. All 35 use the Clean Cel block. 23 explain every beastfolk type. Two animal-only cards retain “depth behind the figures”. The six saved E-0578 enemy splashes have Clean Cel, full opacity and no portrait panels. All 18 revised E-0579 sheet prompts agree outside the style line within each enemy, including the new Idle B.
- E-0557 checked the full offline splash finish. The game-side suite checked live prompts, template and splash ordering, native alpha, keyed sprites and stubbed redraws. These checks establish what the model receives. The compact wording and quieter loop still need a visual trial.

## Verdict

Keep the reusable treatment short and concrete. Keep subject, composition and edit instructions separate. Read the complete prompt after assembly because later substitutions can change the result. These are text checks. Only a controlled visual comparison can show whether a shorter prompt preserves the look.

The [shared principles and comparison method](../../docs/design/art.md#before-changing-or-testing-a-style) are the outcome of this review (pt 1798). The counts above describe the material sampled. Older experiments remain evidence of how earlier art was made. The v6 direction for work still awaiting review stays open.
