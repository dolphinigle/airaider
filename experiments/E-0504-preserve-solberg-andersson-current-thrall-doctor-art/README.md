---
id: E-0504
title: Preserve Solberg Andersson current thrall doctor art
date: 2026-12-11
status: done
type: playtest
question: Can Solberg’s current northern male thrall doctor art become another compatible shared option with its concept retained?
verdict: Preserved Solberg’s complete current thrall doctor art as an additional shared option and future inspiration.
decisions: [D-1103]
commit: 24453b0a2
---

## Question

The designer, verbatim: "solberg andersson".

Apply D-1103 point 1369’s standing instruction to the latest Solberg Andersson set, `c451-mxj44y9z`. Unlike the earlier picks this is a thrall: Northern man, Doctor, slacker/casanova, a linen tunic, blue weather-charm and antler-handled herbalist’s pestle. E-0491 and E-0493 established exact-byte promotion and concept preservation. Keep existing five thrall concepts and the stock fallback.

## Setup

Promote the exact delivered art as `northerner-man/thrall-doctor-6`, retain its complete source under raw/, and add its concept to the thrall catalog and the live look inspiration table. Map the compatible Unruffled and Charmer dispositions to it. Preserve the rest of the thrall table and restraint audits. Run the existing asset checks, builder check, focused shared-look/deal tests, typecheck and production browser asset decode. No new image or model calls.

## Result

The exact nineteen WebPs, effects sidecar and written spec are installed under `northerner-man/thrall-doctor-6`, 186 cm. Assets commit `d6b2980a`. Source PNGs, original prompts, complete input/spec, run log and existing reads are snapshotted in raw/. All delivered bytes match their source SHA-256. Images have transparent alpha endpoints and maxima 254 or 255; the approved live pixels are retained unchanged. The source’s existing sheet flag (a weapon tip near the cell edge) remains in the concept provenance, not a fresh quality approval.

The canonical thrall concept and the northern male live inspiration table preserve his appearance, clothing, tool, palette and temperament. The fourteen pose descriptions are extracted from the exact original rendered prompt. No prompt text was rewritten or model call made.

Catalog delta audit: 1,890 original concepts are unchanged and the approved addition brings the total to 1,891. The five earlier doctor IDs remain. Only Unruffled and Charmer’s assignments change, from the former light-restraint look to this unrestrained look; both dispositions permit none. The base catalog has 540 none / 595 light / 453 middle / 302 heavy looks; the final catalog has 541 none with other counts unchanged. Every other group and assignment is unchanged. The builder retains the original five-look audit and records the approved addition separately; `build-table.mjs --check` passes.

The production browser lookup selects the shared set even for the normal pinned stock doctor key; nineteen images decode and the effects/spec load. Private redraws and unavailable sets retain their previous identities and fallbacks. The shared spec reader also makes this installed set available to the text UI and existing redraw commands.

Typecheck and all 25 tests across shared-merc-look, unitart/deal and cli-unit-art pass. Checks waited for the pre-existing full-suite process to finish. No full engine suite, WP golden, bench, new vision review or regeneration was run by this task.

## Verdict

Solberg’s current art is another northern male thrall Doctor option. Its exact source and concept are retained for future inspiration, with the earlier choices and private redraws preserved. D-1103 point 1404 records this pick.
