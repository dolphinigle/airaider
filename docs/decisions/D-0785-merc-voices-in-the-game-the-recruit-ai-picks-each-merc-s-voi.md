---
id: D-0785
title: "Merc voices in the game: the recruit AI picks each merc's voice set; faces, barks and fight beats play its clips"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0293]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0761 option A recorded one voice set per archetype and gender (E-0293: 251 sets, twelve clips each: job x2, quest x2, thanks x2, then base, happy, angry, surprised, hurt and attack sounds). The designer (verbatim): "you can then generate via BATCH overnight, and when done, wire them into the game. in particular youll have to code so ai picks which voice to assign to each merc. wiring in particular is the one that wires face expression t voices." Earlier, on the sounds: "one sound per face so four in ttoal (base, happy, angry, surprised)", "(and a \"hurt\" one too... and one grunt for attacking?)", and on the lines: "its ok what they speak is different than whats written, its just for ambience/atmosphere".

## Decision

- **The pick (designer's ask; wording Claude's):** the recruit call has a `voice` field: "the one of the archetypes you took that leads how they talk" (a context-free Opus read of the first wording, "the one of the six ... usually one you took", found it a vague second pick); the engine keeps it only when it is one of the archetypes the reply took. The merc keeps it (`Merc.voice`). With the AI off or the field rejected, the voice is the merc's first archetype (`m.archetypes[0]`, the dealt first). `voiceSetOf(m)` (engine/roster/archetypes.ts) turns it into the set id: the archetype's own name in hyphens, then the gender (`team mom` → `team-mom-dad--woman`).
- **Faces to sounds (designer's ask; mapping Claude's):** D-0565's four faces map to the four face sounds: neutral → base, happy → happy, serious → angry, shocked → surprised. The sound plays when a bubble with a face shows: a merc's card line and greeting (`SpeechBubble`), the report's first speaker, the reward's victor bubbles, the quest's speech bubbles.
- **Lines:** a bark (D-0625, D-0626: given a job, picked for a quest, given an item) plays one of the set's two job, quest or thanks takes at random.
- **Fight:** a merc shouts its attack sound on half its attacks (`ATTACK_SHOUT` 0.5, so it does not grate); a merc struck cries its hurt sound, cutting off any voice playing.
- **Playback (Claude):** one voice at a time (a new clip while one plays is dropped, a hurt cuts in); clips are Opus files in `public/audio/voice/<set>/<clip>.ogg` (`scripts/port-voices.mjs`, each set peak-normalised to -3 dBFS); the settings drawer has a voices toggle beside mute and volume. A missing set stays silent. GUI only: the CLI and the engine are silent and no game state moves (text-UI parity: voices are atmosphere, the written line stays the fact).
- Recorded on full `gpt-realtime-2.1` (D-0781).

## Consequences

The store page needs the AI disclosure for the voices (OpenAI's usage policy, Steam's AI disclosure; E-0292). On-demand voices (D-0761 option B, D-0781) reuse the same twelve-clip format and the same wiring. Older saves without `voice` fall back to the first archetype; mercs without archetypes are silent.
