# Unfinished: hand-played text fight (2026-10-24)

Paused when the designer stopped E-0012 ("lets stop here for this"). The builder agent was stopped mid-work, and nothing here is verified.
- `play-partial.mjs`: draft of `sim/play.mjs`, a replay-based CLI (new / show / act / log).
- `play-hook-partial.patch`: its draft opt-in per-turn decision hook in `sim/engine.mjs` and `params.mjs`, reverted from `sim/` so the committed sim stays verified.

Before reuse: apply the patch, then confirm `lab quest` baselines are unchanged.
