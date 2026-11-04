---
id: E-0074
title: v5 merc speech patterns and quest dialogue samples
date: 2026-11-05
status: done
type: lab
question: Can individual speech patterns produce short merc dialogue that clearly conveys quest events?
verdict: Events are clear in a small sample, but some speech is expository and the fixed verbal tag feels forced; designer review needed before implementation.
decisions: [D-0358]
commit: b86a14ef plus these documentation changes
---

## Question

Designer asks for actual profile/speech and quest-dialogue examples before runtime changes. Cross-check E-0040’s repeating catchphrases and E-0073’s failure to establish meaningful quest context. Preserve distinctive Persona and life-so-far Bio principles. Use Codex Luna subscription, no API key.

## Setup

Three real starter requests from seed 179772, skills fixed, full recruit-card output. Lab strips all concrete Persona/Bio examples, retaining their short field definitions; adds `speech` (distinctive phrasing/rhythm or empty) and `speechExample` (one short remark). Three calls, one artifact per profile.

Then one dialogue artifact: three event exchanges, one/two speaker-attributed sentences each, based on an authored causal quest brief (reopen an undead-blocked ford for grain wagons, cross a rotten bridge, face the undead leader). Inputs include participant IDs, names, Persona, optional speech and skills. Character sample sentences are NOT passed in, to avoid copying.

From root: `./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0074-v5-merc-speech-patterns-and-quest-dialogue-samples/lab.mts --profiles`, then `--dialogue-render`, audit, then `--dialogue`. Existing results are reused; no rerolls. Full prompts/schema and separate zero-context audits are saved. Runtime prompt baseline was already rendered in E-0073; game files unchanged.

## Result

[Readable full samples](samples/preview.md), [profiles](samples/profiles.json), [dialogue](samples/dialogue.json), [checks](samples/checks.json), [audit](samples/prompt-audit.md).

- Three profiles: Lior (wolfkin man) uses weather/fieldwork metaphors; Isolde (catfolk woman) has an empty speech pattern; Umber (human man) pauses and adds “for now.” Each has Persona, Bio and a sample line. All existing profile fields pass engine validation; new speech fields satisfy the lab schema/string checks.
- One dialogue artifact contains three correctly ordered events/six valid bubbles, with participating speaker IDs. No runtime renderer or validators were changed.
- Quest events/stakes are intelligible. Manual limitations: lines are sometimes explanatory narration voiced aloud; Lior’s metaphor habit has little effect; Umber’s “for now” is awkward. Isolde’s unmarked speech is usable. Show unedited samples and wait for the designer’s read, rather than calling this ready to ship.
- Four Codex Luna subscription calls. Usage is in checks.json and includes CLI overhead; no API-key spend, extra AI judges, runtime rewrite passes or retries.
- Authored event context is richer than current runtime; this is a sample direction, not evidence the current pipeline works unchanged. No GUI/server work or protected-port changes.

## Verdict

The shape can carry events as merc speech with speaker IDs and optional voice guidance, but dialogue tone/quirks need review. D-0358 remains proposed; game data/prompts/UI unchanged. D-0357’s quest/discovery linkage remains unresolved.

## Designer review (2026-11-05) — cheesy; rejected

> those are cheesy though? pls look at live the hero or nikke for inspirations. but ready for /compact first.

The examples are not accepted. Next direction is reference-led study of actual Live A Hero/NIKKE dialogue before another small sample pass. This review supersedes any implication that E-0074’s voices or exchanges are suitable to implement. Runtime remains unchanged. Research waits until after the explicitly requested compaction checkpoint.
