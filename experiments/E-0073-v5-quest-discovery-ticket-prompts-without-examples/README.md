---
id: E-0073
title: v5 quest discovery ticket prompts without examples
date: 2026-11-05
status: done
type: lab
question: Can short example-free instructions produce natural quest-specific discovery lines without predefining identities?
verdict: Yes in the small E test; defining the text after an unopened ticket’s kind label produced 16 discovery lines with identities left open.
decisions: [D-0357]
commit: cf01c38f
---

## Question

Designer asks to find a prompt without examples because examples get copied. Compare short natural instructions in full quest requests, with example text removed for this lab. Cross-check E-0057’s short, positive instructions and E-0040’s full quest-call context. Runtime remains unchanged pending designer review.

## Setup

Five candidates, developed in small offline rounds, on four real engine-dealt quest contexts: Humanoid fort, Undead ford, Beast woods, Unknown woods. Each controlled drop list has recruit, captive, material, relic. Twenty whole-quest artifacts, 80 ticket lines, one call per context/variant. Codex Luna low on approved subscription, never the OpenAI API key. No rerolls, runtime gates or AI quality judge.

All sample outputs, the foe-name example and the old fixed drop template are removed from lab prompts. Full prompts/schema are in prompts/. The runtime CLI baseline was rendered in full to ignored raw/; its generated tracked fixtures were restored. A separate zero-context reader audited all fields and subsequent candidate changes before live-output evaluation; [audit](samples/prompt-audit.md).

Rerun from root with `./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0073-v5-quest-discovery-ticket-prompts-without-examples/lab.mts --render` or `--variant E --live`. Existing recorded artifacts are reused instead of spending subscription calls on rerolls.

Manual criteria: quest-specific encounter/discovery, find identity left open, kind compatibility, natural wording and fewer than ten words. No fixed starting words or noun filter.

## Result

[Comparison and actual outputs](samples/comparison.md), [all requests/replies](samples/results.json).

- A/B were mixed; C’s longer clarification still named trades and item types; D drifted into some empty scenery. Those failures are retained, not hidden.
- **E selected for designer review:** 16/16 lines leave the find’s own identity unspecified and fit the quest’s scene. Maximum seven words. Mostly short location fragments, without output examples or required syntax.
- Actual E lines include “In a raider cage”, “Under the fort steps”, and “Caged beneath the burned roots”. One captive location (“Under a mushroom bed”) is odd/thin: this is a small direction test, not a broad quality guarantee.
- All 20 replies pass existing engine field checks; A/B each breach the prose-only word cap once. No runtime validation or game changes.
- 20 Codex subscription calls, reported 160,664 input / 2,390 output tokens including CLI overhead. No API-key spend. No servers started or designer ports touched.

## Verdict

Giving the field its actual display purpose works better here than abstractly asking for a discovery line: the text follows a ticket’s existing kind label, while the find itself is revealed later. Keep the instruction short and example-free. D-0357 remains proposed; show the tested wording and outputs to the designer before implementation.

## Designer review (2026-11-05) — E rejected

> thats terrible? its like irrelevant tot he quest? tell me whats the quest ai generation sequence is like.

The selected wording is not approved. The initial manual read over-weighted identity withholding and accepted shared scenery as quest relevance. Locations such as “Under the fort steps” do not explain how the find relates to the job/events. Do not use this experiment’s initial selection as a runtime recommendation. The field-validation and identity-withholding observations remain true, but the intended writing target was not achieved. D-0357 remains unresolved; next work must preserve a meaningful connection to the quest rather than merely a matching location.
