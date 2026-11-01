---
id: D-0322
title: "v5 build: Claude builds v5 autonomously in ultracode on v4's build rules, one engine with a GUI from the UI mock and a fast agent text UI, AI modes off Luna Sonnet Haiku, balanced until the designer can play"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02          # the day it got its current status
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/v4-scope.md]
---

## Context

The design pass is done: D-0289 to D-0321 are accepted, the UI mock is done (D-0320) and the balance principles are set (D-0321). The designer, 2026-11-02: "ok sounds good. pls save and record ALL the decisions, proper for v5. i think decisions are complete. the NEXT step is for me to handle u over to ultracode to code v5, balance proper, until u think its good for me to play. pls check v4 instructions on the ultracode part of writing v4, its the same, but with v5. in particular we have mocks now. multiple ai agents, including offline non ai mode. a ui version thats VERY EASY for u (ai agent) to play fast and get repeat, and use the same system as the GUI so its a cheap way to test stuffs."

v4's build instructions, which carry over: "All done, lets get implementing the v4. remember its a PROTOTYPE, not the full game. rmb to create two uis. rmb to make the gui version gamey" (2026-10-24), and D-0201: "rmb for impl we want u to be able to playtest it yourself, so you write ONE engine system, but for ui write TWO uis: one is the GUI that i read, then another is anything that makes u able to playtest it fast, e.g., text gui or something. it HAS TO BE USING THE SAME ENGINE, only the ui diff, otherwise whats thepoint?" v4 was built on D-0208's stack, with AI providers chosen per call (D-0211, D-0275) and a contract in `v4/ARCHITECTURE.md`.

## Decision

**The design decisions are complete** (designer: "i think decisions are complete"). **Claude now builds v5 autonomously, in ultracode,** through NOW's steps 4–6 (the design pages, the build plan, the build), **and balances it until it is good for the designer to play** (designer: "code v5, balance proper, until u think its good for me to play").

**v4's build rules carry over to v5** (designer: "its the same, but with v5"):
- **It is a prototype, not the full game.** It tests whether the v5 core is fun (D-0289: the core must be fun without AI).
- **One engine, two UIs** (D-0201): the engine holds every rule, number and AI request. Both UIs only render the engine's state and choices and send commands back, so a text playtest proves the GUI's game too.
- **The GUI is gamey and follows the UI mock** (D-0320: the 15 screens and the weekly path; claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv, source docs/ui-mock.html), with the D-0319 character sheets and D-0317 building sheets.
- **The text UI is built for an AI agent:** very easy for Claude to play fast and repeat, on the same engine as the GUI, so it is the cheap way to test anything (designer: "a ui version thats VERY EASY for u (ai agent) to play fast and get repeat, and use the same system as the GUI"). Claude's working calls: one command per call against a save file; numbered choices; compact screens; a seeded new game; an auto-player that plays whole weeks for balance runs.
- **AI modes as in v4** (designer: "multiple ai agents, including offline non ai mode"): off (offline: the engine picks from its own deals and uses fallback text), Luna (gpt-6-luna, D-0124), Sonnet and Haiku (Claude stand-ins on the subscription, D-0211, D-0275). Tests, labs and balance runs use offline mode or the Claude stand-ins, never the OpenAI key (CLAUDE.md).
- **Balance follows D-0321:** pen and paper first, then the code with the text UI and the auto-player, iterating on one data file.
- **The stack and the build contract** start from v4's (D-0208, `v4/ARCHITECTURE.md`); the v5 build plan settles them (Claude's: `decided-by: claude`).

## Consequences

- NOW's next step is the build: the design pages in `docs/design/`, a build plan, then v5 in a new `v5/` folder (v4 stays frozen).
- Design gaps found while building get a proposed decision for the designer only when they are core (memory: core decisions only); details are Claude's, prototyped and fixed in play.
- The build ends with a checkpoint tag (`v5-playable`) and a note to the designer that v5 is ready to play.
