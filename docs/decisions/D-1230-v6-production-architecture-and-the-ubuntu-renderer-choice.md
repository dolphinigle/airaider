---
id: D-1230
title: v6 production architecture and the Ubuntu renderer choice
status: accepted
date: 2026-12-03
decided-by: codex      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0438]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

# Airaider v6 · Production architecture

**Naming settled by the designer, 2026-12-03. Engineering decision by Codex for FT-068 and FT-031.** v5 is the final prototype. v6 is the game intended to ship on Steam. Production work starts with the mid-game vertical slice in the [Final Game Blueprint](../design/final-game.artifact.html).

> starting from v6, the design is NO LONGER for prototype but should be for the main game.

> reuse is out of question though, we're going to code from scratch.

v6 gets a fresh implementation. v5 supplies design decisions, content specifications and examples of how a week plays.

## Where a turn runs

**The player's computer runs the campaign.** The graphical game, text UI and replay tool all load the same simulation library. Inside the desktop app, a button calls a local session object. Ending a week needs neither a server connection nor a Steam login. The remote AI service owns the things that genuinely need an independent authority, including Steam identity, purchases, AI credits and paid generation. It shares versioned messages with the game and has no reason to load a campaign or simulate combat. This follows the offline ruling in D-1103 point 893 and the shipped AI boundary in D-0247.

| Part | Owns | Runs where |
|---|---|---|
| Simulation | Ruleset, campaign state, legal actions, previews, RNG, weekly resolution, battle outcomes and the facts behind the report | Linked into the Steam game, CLI and replay tests |
| Game session | The single writer for an open campaign. Orders commands, commits saves, prepares content ahead of reveal and accepts validated results | Same local library in both player interfaces |
| Desktop and text interfaces | Input and presentation. The hold shows who is working, the quest player animates an ordered fight record, and the CLI prints those same facts | Steam desktop app and developer CLI respectively |
| AI service | Steam authentication and purchases, credit ledger, moderation, private prompts, provider calls and generation jobs | Our hosted service and its workers |
| Content build and art tools | Compile scenarios and balance tables, generate or import assets, validate and package release content | Author machine or build runner. The live art worker imports the same art recipe |

**Concrete example.** Assign a merc to the hunting grounds, then send that merc on a quest. The hold's production preview and the CLI both ask the simulation how much work the remaining crew can do. On End week the simulation applies the accepted weekly order, resolves the squad and produces one record of production, injuries and rewards. The session commits the result and the presentation record together. The player can watch, skip or close the game during the fight. Reopening can show the recorded result without paying the reward twice. Implement this interaction in the first production slice. It crosses home, quest, combat, economy, presentation and saving in one week. [Weekly rules](../design/loop.md)

## Rules, content and the local interface

The small public surface is `start(ruleset, seed)`, `view(state, subject)`, `choices(state, context)`, and `apply(state, command)`. The last returns either a refusal or the next state, ordered events and preparation requests. Commands carry entity IDs and player choices. The core calculates costs, odds and payouts. A refusal consumes no dice and writes no state. Views and previews are pure reads, so opening a tooltip repeatedly cannot alter a fight. The session serializes player commands and completed preparation work against the current state.

The weekly coordinator calls game systems in the order fixed by the rules. Each system owns its state and exposes a small set of operations. For example, combat reports an injury and the roster applies it in the same transition. Events carry facts for the chronicle, playback and dependent rules. Screen navigation, frame time, audio and animation callbacks stay in the interface. Each random purpose has a named stream and explicit ordering. The same ruleset, simulation version, starting state and accepted inputs must produce the same result. v5's seeded replay caught a rounding change that sent two runs down different paths. [Findings, E-0200](../findings.md)

Authors edit typed records with stable IDs. The build derives the common balance table once from the paper. The resolver applies the base, scenario and difficulty patches in order, validates references and checks each scenario's swaps against that table. It emits a read-only ruleset with a content hash. The default scenario uses that same loader. Changing a prison scenario's rung from a recruit ticket to an equivalent captive ticket is a data edit. Introducing a new kind of combat trigger takes one simulation implementation, after which content can refer to it by ID. New goods, labels and art variants refer to content IDs rather than display names. [Blueprint, sections 3–4](../design/final-game.artifact.html)

## What crosses the network

A quest card illustrates the hard case. The engine deals the allowed twists and check skills. A preparation request identifies the card, its revision, the allowed options and its offline answer. The game can ask the service for a selection and prose while the current week is being watched. Before reveal, the session submits either the validated selection or the offline answer to the engine, which calculates the resulting odds and freezes the card. A late reply for a frozen card or superseded deal has no effect. The save and replay contain the accepted choice and text. Replaying a campaign never asks a model to recreate yesterday's answer. [Preload ruling D-0720](../design/preload.md)

The game sends the minimum typed facts for a call, plus a contract version and a stable request ID. The service authenticates the player, checks the shape and bounds, runs its template, meters actual provider use and returns a typed result. The session checks returned option IDs against the original deal. The server is the only writer of the credit ledger. Reloading an old save cannot restore spent credits. Retrying a request with the same ID resumes its result and charge. An outage uses the authored fallback. On exhausted credits the player can continue offline or buy more. Server deployment and the worker restart trial belong to the existing D-1227 proposal. [AI service design](../design/ai-server.artifact.html)

## Where scripts belong

Keep v6 together in this repo. Use these source locations under `v6/`. Each release packages only the parts it executes.

| Location | Responsibility and delivery |
|---|---|
| `apps/game`, `apps/cli`, `packages/session`, `packages/simulation` | Steam ships the desktop host, local libraries, compiled rulesets, localization and game-ready assets. The CLI and replay runner are developer builds of the same libraries. |
| `packages/contracts` | Language-neutral JSON Schemas for text requests, allowed selections, art jobs, errors and asset manifests. Generate the client and server types. Keep shared request/response fixtures for both builds. |
| `services/ai` | API, generation worker, ledger and Steam/provider adapters. Owns authentication and charging for live requests. |
| `packages/generation` | Private generation recipes and prompts, sheet cutter, anchor reader, checks and bundle writer. The worker and internal batch runner call the same versioned recipe. |
| `content`, `tools/content` | Authored packs, paper derivation, references, asset manifests and release packaging. These run without a player account or a live game server. |
| `tools/batch` | Runs approved studio generation batches, resumes a manifest, stages output for review and promotion into a release. Its studio budget and credentials stay separate from player credits. One-off investigations stay in the existing experiments tree. |

**Regenerating a merc.** In play, the client submits the merc's look and revision. The service returns a job ID. Its worker executes the recipe and publishes a bundle of frames, portraits, anchors, recipe version and checksums. The client verifies and saves the bundle, attaches it only to the matching revision, then acknowledges durable receipt so the server may clean up. A disconnected client resumes the same job. Duplicate worker delivery reuses the recorded stages and the ledger settles a job once. During a studio batch, the batch runner supplies the look, uses the approved batch provider and offline reader, and writes the same bundle format to staging. The artist reviews it before shipping. Fix a cutter or anchor convention once and both routes get the fix. [Unit art](../design/unit-art.md) · [AI service proposal](../design/ai-server.artifact.html)

## Saving, updates and release checks

From the first public build, a save slot carries its schema version, simulation version, scenario and ruleset hash, campaign state including RNG, frozen AI choices, outstanding job IDs, and references to locally stored generated art. Save the new snapshot atomically and keep the previous valid one. Persist a paid request's ID before sending it. Store downloaded art by hash before committing a save that references it. A failed write leaves the prior slot available and reports that progress has not been saved. A snapshot loads directly. A diagnostic replay starts from a known snapshot and applies the recorded inputs on the matching ruleset and simulation.

Keep released content manifests and migration fixtures. An update either opens the pinned compatible ruleset or migrates a copy of the slot and its content IDs, validates the result, then promotes it. If the required content is unavailable, preserve the slot and identify the missing pack. Save versions, network contract versions and art recipe versions advance independently. A server deployment must pass contract fixtures for supported released clients. A game update must load representative public saves, including one with custom art, offline.

## Engine decision and first milestone

Use **Godot 4 .NET for the Steam client and a plain C# library for the simulation and session**. The CLI references those libraries directly. Use TypeScript for the remote AI service, with language-neutral contracts across the network. Begin the production client separately from the two disposable trial projects.

The designer requested both implementations before committing to the engine, verbatim: “ok i think you can decide which one is better by just coding them. go ahead and try to code both version, with all the effects in so you know the advantage. it WILL GET DISCARDED so just code attempt it. once both done running etc and you have a conclusion which one is more suitable let me know. do know this pc is on ubuntu.”

E-0438 ran both stacks on the same Ubuntu GTX 1070. Both reached the same report and rendered the eight attacks. At native 1080p on High, Godot averaged 59.92 FPS on both runs and PixiJS averaged 58.18–58.41 FPS. Both reached the 60 Hz display ceiling at 720p. In Godot the engine updates particle motion and animation from emitter materials. The PixiJS implementation needed a particle pool and JavaScript updates, but its supplied bloom and displacement filters simplified compositing. React was a natural fit for the jobs screen. Godot's controls also handled assignment, previews, keyboard input and fullscreen. In a separate Full HD fight, median process memory was 247 MiB in Godot and 412 MiB in Electron. Godot's self-contained .NET export was about 143 MiB before the common art. Electron's unpacked runtime alone was about 279 MiB.

For a game that will author many fights and animated rooms, the native particle tooling and smaller distribution justify Godot. This choice assumes desktop Steam as the target. Integrated graphics and a densely populated hold remain separate performance checks for the production slice. The two renderers have different bloom and particle implementations, and the measurements describe these builds on this driver. [Trial, frame times and paired screenshots](../../experiments/E-0438-v6-ubuntu-engine-comparison/README.md)

Start from the blueprint's prepared tier 2–3 company. Ship one week through the hold, quest board, fight, homecoming and report in both interfaces. Use shipped content and a recorded AI response first. Four checks determine whether to expand that slice:

1. The same input transcript in desktop and CLI gives matching state and gameplay-event hashes after every accepted command. The whole week plays with the network disconnected.
2. Quit during fight playback, reload the slot and finish the report. Wages, injuries and rewards agree with uninterrupted play. Deliver a stale AI answer after reveal and confirm that the board and odds stay fixed.
3. Import one studio merc and complete one redraw using the same recipe and manifest. Interrupt the download, retry, and confirm one usable installation and one player charge against a test ledger.
4. Run the approved busy battle on integrated graphics, using its full-resolution art, effects anchors and graphics settings. Review frame times and legibility. Record the result against the early Godot check as the slice gains content.

The designer settled the naming and production scope. Codex chose the stack. D-1227's Cloud Run worker trial remains a separate deployment check.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
