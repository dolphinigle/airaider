---
id: E-0519
title: Audit loose and neutral collar wording in the offline thrall table
date: 2026-12-13
status: done
type: lab
question: Can one deterministic catalog pass vary collar wording within groups without changing restraint assignments, source references or the rest of each look?
verdict: Future prompts evenly vary collar wording while retaining all other authored fields
decisions: [D-1267]
commit:
---

## Question

Does the generated catalog give future first-time thrall preparation a balanced mix of loose and neutral collar descriptions while preserving existing source versions and all functional equipment details?

## Setup

Save the pre-change catalog as raw/before.json from `c1a4e8a7f`. Regenerate with `node v6/tools/thrall-looks/build-table.mjs`, replay with `--check`, and run `v5/node_modules/.bin/tsx experiments/E-0519-*/check.mts`. The audit renders each changed splash and opaque inset sheet in full, checks every catalog field and asserts that only the collar wording differs in the full prompts. The renderings and summary are in raw/prompts/ and raw/check.json.

## Result

All 857 freshly authored collared looks previously repeated "hanging low on the collarbones with clear space at the throat" in the main restraint description. The new table has 428 loose and 429 neutral descriptions. All 378 groups have a newly authored collar, and the 325 groups with multiple newly authored collars now contain both forms. Each group differs by at most one between variants.

One table row reads "a plain loose collar of tan rough rawhide tied with cord low on the collarbones with space at the throat and separate dull riveted iron wrist manacles". Neutral rows still place the collar on the collarbones with space at the throat. The full-prompt audit verified that neutral light-collar splash and inset sheet prompts never say "loose collar". All affected splash and sheet prompts are one or two words shorter. The full render comparison found no change outside the edited text. The mapping and previous stock and approved rows matched exactly. The v8 source and review runtime hashes for the bound files still match. This audit made zero provider calls or redraw requests.

## Verdict

Use the balanced wording in the future-art catalog. Saved exact preparations, source art and review receipts keep their original version.
