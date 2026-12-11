# Eight-look first-attempt pilot

[pilot-looks.json](pilot-looks.json) fixes four merc and four thrall IDs selected from the untouched inventory before any new image. It covers long gear, shield, bare-handed combat, broad and slender bodies, work and combat poses, and unbound, light and middle captive gear. The archived deferred pair is outside this sample.

The pilot allows 16 subscription image requests and eight combined Luna-medium sprite reads, with zero paid API cost. Each look has one normal splash (including faces) and one opaque-magenta sprite sheet. The first merc runs alone. Remaining workers use merc slots 0 and 1 and thrall slot 2. A hold keeps its originals and results. A provider refusal or unresolved outcome stops new requests. Splash and face vision remain deferred.

`python3 pilot.py capture` freezes the committed procedure and compares every exact inset prompt to the reviewed render index before saving the capture hash. `python3 pilot.py preflight PLAN_SHA` runs the frozen procedure on retained fixtures, with a single simulated response from a saved read and zero provider calls. The wrapper checked all 14 sprites, five splash and face cutouts, and the FX and spec sidecars before deliberately changing an exported file and confirming that the serialized receipt rejected it. Its smoke test also verified that a native hold skips vision and absent art still appears in the pilot record.

The one-shot `python3 pilot.py run PLAN_SHA PREFLIGHT_SHA` uses the reviewed capture and preflight. The final local gallery and receipt index are `raw/first-attempt-pilot-v1/index.html` and `receipt-index.json`. They list all eight candidates and point to their exact full native sources, derived art and receipts where present. Passing sets publish media first through the established checkpoint. No bulk queue is part of the pilot.

## Capture and launch

The committed layout and measurement procedure was frozen at controller commit `f083f8b28`. Capture SHA-256 `631c977c0ede7a7d37d2d920d8193c29406e8c5c8bac929efafacd9000a930b5`. The frozen, zero-provider preflight repeated the four merc/thrall combined prompt variants and saved-read replay, validated all 21 export paths, and rejected deliberately modified output bytes. Preflight SHA-256 `0baae5c490c4e45f2287d3b8711d4aec55542888b4d43c3f1def44943f97e6ec`.

The one-shot service `airaider-e0508-first-attempt-pilot-v1.service`, invocation `0bc5085599fe471c801e7108f1d60ec9`, persisted its start at 18:44:59.398637 UTC on December 11 (01:44:59 WIB on December 12). The first transparent request for `elf-woman/polearm-4` was persisted at 18:44:59.497689 UTC. Status is running. Exact sources, receipts and every outcome will be added below after terminal drain.
