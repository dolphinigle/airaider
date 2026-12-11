---
id: E-0506
title: Thrall first-attempt production with authored vignettes
date: 2026-12-11
status: running
type: lab
question: Can untouched thrall looks with reviewed painted vignettes pass the existing first-attempt art workflow?
verdict: First-attempt production running on shared slot 2 after the first pair and combined read
decisions: [D-1253, D-1254, D-1255, D-1256]
commit:
---

## Question

The designer reopened image production after reviewing vignette samples and receiving the thrall pilot results. E-0497's pilot delivered all eight fresh pairs, with two sprite passes and six held. D-1253 asks us to show the pilot gallery and results before bulk production. The existing per-look gates contain defects in the new cohort and leave all previous sources and outcomes available.

## Setup

Of 1,513 fresh catalog IDs, eight have E-0497 pilot pairs and one has the E-0502 forge splash. Both successful and held versions count as touched. E-0503 used a personal look outside the shared catalog. All 378 historical sets remain. **1,504 IDs are wholly untouched**, with a maximum of 3,008 new image requests and 1,504 single combined sprite reads. Paid API budget is $0.

Freeze the reviewed renderer, source catalog, input checksums and exact allowlist in raw/vignette-v2. Prepare one look at a time and compare distinct spec pose and vignette fields, both image prompts and the concept against E-0501. The first normal look is Westerner woman Smithing 2, followed by one worker using the same three shared slots as E-0505. Draw transparent splash and faces in one request, then the opaque magenta, inked sprite sheet without painted effects. Preserve native sources and receipts. Use the existing code gates before a single subscription Luna-medium read of the exact sprite exports. Splash and face visual review stays pending. Quarantine holds. Stop on image refusal, infrastructure or ambiguous evidence. The one-shot run has no reroll or automatic restart.

Verify every pass again before pushing media and recording it in the portable verified-pass index. No gameplay resolver is introduced by this draw run.

## Result

The full catalog and retained source receipts establish the count above. V1 capture SHA-256 `d637370de552881d970745a45152cfe63540cdfdbda3fcd39bdd117068e5cae8` stopped at 15:20:46 UTC with 1,504 unstarted looks, zero claims, zero image requests and zero reads. The merc workers recycled shared slots faster than the thrall worker polled for them. V2 uses a queued kernel lock on shared slot 2 and binds those V1 terminal receipts. V2 plan SHA-256 `3a0e829642a16a6f435608ca60d930e4521d40827f02f78c1d21af7754186e48` uses byte-identical first-look inputs and the same E-0501 reviewed index. The first look matched both exact prompt hashes, with 723 splash words and 1,242 sheet words. The authored setting is a compact forge beside the anvil and sword rack.

Code-only checks reject a changed plan or prompt and confirm waiting on a held shared slot. A simulated combined read exercised exact serialized alpha and export evidence. An isolated Git remote accepted 21 exact export hashes before they entered the verified-pass index.

V2 service `airaider-e0506-thrall-vignette-v2.service` started at 15:22:25 UTC with invocation `267c9ff112ba4b91966b4aeb71f6d6f6`. The first worker acquired slot 2 and submitted `westerner-woman/thrall-smithing-2` at 15:27:05.616123 UTC. The native 1353 × 1162 RGBA splash returned at 15:28:16.689363 UTC with 31.49% fully transparent pixels and SHA-256 `8c8ca0447ffd64904c8293ea6a25bbc002b6a2506001aea3a64f2bc4154f1011`. The sprite request used the reviewed opaque prompt and the exact template and native splash in that order.

The first sheet passed native gates and received one combined read. Its primary wide-attack strike anchor missed the sprite, so the delivery is held. Its native sheet SHA-256 is `060b56e2298c68ec5bd4734df03258aab03497966b54d59f50f79f5c898e2495`, and its combined read SHA-256 is `a1fab3f5c8588aa5bd3a0f5c00c2f81b483a5e6f61421f3b5bdef9b6ceba773e`. The worker continued to `catkin-man/thrall-artistry-1`. Merc V2 uses slots 0 and 1 at its separate receipt-aware checkpoint. Thralls continue on slot 2.

`python3 produce.py status` reports saved request, native image, review and publication counts. The raw capture and published media index identify exact inputs, versions and verified export hashes.

[Hold diagnosis](hold-diagnosis.md) reconciles 138 completed pairs across both queues and distinguishes source layout from coordinate and delivery checks.
