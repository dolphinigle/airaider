---
id: D-0954
title: Voice sets are voiced one call per item on the full realtime model, directed by archetype; the toolbox adds raspy on both genders, temperament words, and very deep / normal / very light pitch
status: accepted
date: 2026-11-17
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0365, E-0293, E-0291]
sources: []
---

## Context

E-0293 voiced each of the 251 voice sets (D-0761) in one take and chopped it into 12 clips by word timings; the designer found the result weird ("probably the chopper is bad"). E-0365 voiced the same sets one call per line or sound: the same price (full $0.035 a set, mini $0.011), no cutter, re-rolls one item at a time; full got 96 of 96 items clean, mini 94 of 96. Rounds 2 to 5 then tested how far the same two stock voices (cedar, coral) can play different people.

## Decision

The designer, verbatim:
- On the method: "ok per entry is DEFINITELY better. in particular, things like raspy etc is a lot clearer here. ok lets redo them with full, and probably we want to also add voices for thralls too."
- On round 3: "great: genki, kuudere, raspy. temperament in general great too. age doesnt work."
- On round 4: "chunibyou vs max are about the same, depends on the dialogue. but yea both good. ... very deep works, deep dont. very light works. i think just have very deep, normal, very light. ok i think the archetype-based one is best. eg icy, aloof noble all sounds different. fast talker doesnt work, try: sure-sure-on-it-gotcha-done maybe."

So:
- Every voice set is redone one call per item (job x2, quest x2, thanks x2, six sounds) on gpt-realtime-2.1, each call carrying the set's direction and that item's cue. No chopping.
- The direction leads with the archetype, written as a character brief with explicit per-item cues (genki, kuudere, icy, aloof noble: the designer heard them as different people on one voice).
- Toolbox, added to E-0293's approved accents and slow: raspy (now on women too, it carried per item on coral), the temperament words (giggly, sultry, sleepy, deadpan, nervous, haughty, sweet), and pitch as very deep, normal or very light only.
- Out: age words, plain "deep" and "light", the old fast-talker wording (a hyphen-joined retry is on test in E-0365 round 5).
- Thralls get voice sets too (their own plan follows).

## Consequences

E-0293's sets and run script are replaced by a per-item run (E-0365 `run.mjs`), about $8.70 for 251 sets plus the new chuunibyou ones (D-0955). The writers revise directions to the archetype-led form and may use the new toolbox words. `v5/scripts/port-voices.mjs` ports the new clips as before; D-0785's wiring is unchanged.
