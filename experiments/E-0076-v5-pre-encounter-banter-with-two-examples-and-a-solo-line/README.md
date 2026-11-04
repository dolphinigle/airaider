---
id: E-0076
title: v5 pre-encounter banter with two examples and a solo line
date: 2026-11-05
status: done
type: lab
question: Do two approved style examples produce natural pre-encounter party banter and exactly one sentence for a solo merc?
verdict: Party/solo format passes; generated party writing remains flatter than the accepted authored target and awaits review.
decisions: [D-0358]
commit: 43f81c9c
---

## Question

Designer approved E-0075 authored targets, verbatim:

> yea thats excellent. little banter before the encounters. if solo then just one sentence from the person. put two examples, try agn? very close tho

Two examples are now explicitly requested for the dialogue prompt; that overrides the earlier example-free direction for this call. D-0357 ticket text remains a separate unresolved, example-free task. Cross-check E-0075: direct-reply instructions without examples failed; now use the approved writing as steering, per D-0339/AGENTS, and test on different encounter settings.

## Setup

Starting commit 43f81c9c. Two offline Codex Luna subscription artifacts: one three-merc party and one solo merc; two authored pre-encounter moments each in different quests from the examples. Reuse E-0075 authored profiles (not a recruit-generation test). One shared stable system prefix contains exactly two approved exchanges, plus brief party/solo instructions. Full prompts/schema rendered and zero-context audited before live outputs. One call per artifact, no rerolls/API-key use, no runtime changes. Keep unedited outputs and offline speaker/count/order/word/sentence checks.

## Result

[All unedited results and agent read](samples/preview.md). Two artifacts, four pre-encounter moments, seven bubbles total. Party has three and two bubbles, each exchange uses different speakers; solo has one sentence in one bubble at each of its two moments. Valid IDs/order, <=24 words per bubble, punctuation sentence check and manual solo read pass.

Two Codex Luna subscription calls, 15,622 reported input / 242 output tokens including CLI overhead; no OpenAI key or other paid API calls. Exactly two approved exchanges appear in the stable shared system prefix; new bandit/orchard contexts avoid directly repeating the ford/bridge settings. Full prompts/field audit, authored fixtures and raw structured replies committed. No re-rolls, runtime edits or servers.

Quality is mixed on the agent's read: the format and immediate-event grounding hold, but party speech remains flatter than the accepted authored samples. Umber’s pay/rat line still feels like performing a trait; the captain exchange is mostly tactical reporting. Keep this distinction from the passing structural checks.

## Verdict

Two examples and a party/solo distinction give the requested format in this small trial. Writing quality is not yet established; show these actual outputs for designer review. The earlier authored target remains accepted, while the new generated candidate is unapproved. Do not ship it merely because shape checks pass.

## Next

Get the designer’s read of the fresh generated samples. Optional speech fields, speaker bubbles in both GUI/CLI and D-0357 discovery continuity remain pending. Do not add runtime rewrite/re-roll gates.
