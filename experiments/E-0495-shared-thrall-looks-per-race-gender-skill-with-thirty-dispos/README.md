---
id: E-0495
title: Shared thrall looks per race gender skill with thirty disposition mapping proposal
date: 2026-12-11
status: done
type: research
question: How should three to five shared thrall looks per race gender and skill cover the current thirty dispositions, and what would production require?
verdict: Five looks per group proposed; 378 groups and 30 dispositions verified, 3024–3780 fresh source calls estimated, no generation
decisions: []
commit: 9a9c518fa
---

## Question

The designer requests, verbatim: "btw can you also do the same image gen for thralls? specifically, 3-5 possible images per (skill, gender, race) and their dispotisions mapped to them? pls spawn subagent or something. do use the same rules for filing the table etc. pls make sure its on latest version where there are 30 thrall dispositions. propose first with esitmates".

Latest steering, verbatim: "just info but dangerous is being renamed to voilent". Use Violent in the proposed table, replacing Dangerous rather than adding a thirty-first disposition. The rename is being handled separately; this research does not alter the engine.

The designer clarified, verbatim: "just note for thralls we dont want to separate by combat styles, eya?". Thrall art uses only top skill, gender and race; no combat-style or weapon-style multiplier. The existing 378-group estimate already follows this scope.

## Setup

Sol inventories current runtime lists, accepted thrall art decisions, E-0359's table and existing assets. The proposal compares three, four and five looks per group, disposition compatibility, original-art reuse, production calls, measured size and subscription/time ranges. Existing merc image services continue unchanged. No new image, vision call, API spend, runtime implementation or full replacement concept table runs during this proposal.

Follow current accepted styles: painted transparent splash/faces without sprite ink; opaque magenta sprite sheets with the ink and effects instructions; one combined Luna medium sprite read after code gates. Keep native sources, exact inputs, original assets and receipts. Preserve designer-picked custom art and existing art priority. Special disposition constraints and restraint distributions must follow accepted decisions. No new visible gag is inferred from the two voice-only dispositions.

## Result

Confirmed scope: nine races, two genders, 21 top-skill groups (17 work and four combat classes), giving 378 groups and 11,340 disposition-to-look assignments. Existing E-0359 contains 378 authored stock looks. Each complete set has fourteen sprites, four faces and one splash, produced from two original source images. The proposal and measured storage audit are in proposal.md and inventory.json. Five total looks per group gives 1,890 sets, with 1,512–1,890 fresh sets depending on which stock looks qualify for reuse. That is 3,024–3,780 new source image calls, about 27–38 hours of three-worker first-attempt time, 30–57 account-wide weekly percentage points and 9–15 GB additional native-plus-export storage. Holds, repairs and review workspace are additional. Existing exports occupy 278 MB, original native pairs 1.32 GB, with override archives retained separately.

## Verdict

Recommend five total shared looks per group, varying disposition groupings and respecting restraint compatibility rather than universal five buckets. Propose two pilot groups, ten total looks with 8–10 fresh if stock qualifies, or 16–20 source calls. The independent runtime/count check confirms 378 groups, 30 dispositions and 11,340 assignments; the example maps all 30 exactly once to eligible restraint bands. D-0913 authored heavy-share targets are audited separately from disposition assignment shares. The full production concept/pose table and actual visual quality remain untested; this is a proposal, not approved art. No image, vision, runtime or production changes ran.

## Next

After approval: prepare full concept, pose and disposition-mapping tables; check coverage, variety and physical compatibility; review a small subscription pilot before bulk production.

## Validation

validation.json records the independent arithmetic, unique disposition coverage and restraint-eligibility checks. runtime-validation.json independently imports current game constants and matches the inventory, canonicalizing the pending Dangerous-to-Violent rename without creating a thirty-first row. rec.mjs check validates filing and links.
