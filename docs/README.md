# Airaider docs: the map

Every piece of knowledge has exactly one home. If you are about to write something down, find its row here.

| You have… | It goes in | Format | Mutable? |
|---|---|---|---|
| What the game is for: pillars, the feel, the fun | [vision.md](vision.md) | prose | rewritten, but only to match a decision |
| Designer playtest balance feedback waiting for a later pass | [balancer-todo.md](balancer-todo.md) | curated TODO with verbatim feedback | updated as feedback arrives; no implicit approval to change balance |
| **Core list: what is left to make for v6** (concept art, content, future work; D-1103 point 3556) | [v6-todo.md](v6-todo.md) | one line a thing, linked to its details | rewritten: a finished row leaves, a new v6 wish gets a row |
| **Core document: the rules of v6** (every rule that differs from v5; for the implementor; D-1103 point 3748) | [design/v6-rules.md](design/v6-rules.md) | design | a new rule goes into its group |
| **Go: how a fresh session starts or goes on building v6** (D-1103 point 4079) | [v6-go.md](v6-go.md) | what to read, the rules of work, where it stands | rewritten: "Where it stands" by every building session |
| **How to add content to v6** (4150) | [v6-add-content.md](v6-add-content.md) | each kind: its row, words, pictures, sounds, and the check | a part by each task that brings a kind in |
| **The plan of v6, whole** (start at the build page: what is decided, the architecture, 24 modules, content, screens, media, AI, the work in order; D-1103 point 4021) | [design/v6-build.md](design/v6-build.md), then [v6-foundations](design/v6-foundations.md), [v6-modules](design/v6-modules/), [v6-content](design/v6-content.md), [v6-screens](design/v6-screens.md), [v6-media](design/v6-media.md), [v6-ai](design/v6-ai.md), [v6-work](design/v6-work.md) | design | no code before the designer's word |
| Deferred gameplay ideas such as request boards, achievements and weekly events | [future-todo.md](future-todo.md) | curated future TODO | recorded ideas only; require a design ruling before implementation |
| Where we are right now: phase, what is in flight, next steps, what waits on the designer, live branches | [NOW.md](NOW.md) | live state only, four fixed sections, under 10 KB (`check` enforces it, D-1014) | **rewritten, never appended**: done work leaves (its record is the D/E/commit) |
| What each working folder (`~/airaider/<n>`) has in flight | [now/](now/) `<folder>.md` | one file per folder, under 4 KB, printed after NOW.md at session start (D-1103 point 898) | **rewritten by that folder's sessions only** |
| The road to Steam Early Access: phases, gates, the ordered decision backlog | [grand-plan.md](grand-plan.md) | plan | updated when a gate passes or a cluster closes |
| A choice that was made, and why (design ruling, process rule, architecture) | [decisions/](decisions/README.md) `D-NNNN-slug.md` | decision record | **immutable** once accepted; replaced whole by a new record that `supersedes` it, or changed in part by one that `amends` it (the index then shows "amended by") |
| How a system works today (the spec the code is built from) | [design/](design/README.md) `<system>.md` | spec | rewritten; every rule cites the decision behind it; no build status (branches) in it |
| The balance's numbers: root targets, the numbers derived from them, today's code values | [design/balance-numbers.md](design/balance-numbers.md) (the method: [balance.md](design/balance.md)) | targets + derivation; code values generated from `params.ts`, never typed | rewritten each balance pass |
| Everything that needs concept art, done and not done, made from E-0671 `directory.txt` | [design/concept-art-directory.md](design/concept-art-directory.md) | generated list | change the text file, run its `build.py` |
| Accepted concept art: every accepted concept picture (the Hold, the Sky Isles), what it shows and the point that accepted it | [design/concept-art.md](design/concept-art.md), pictures in [img/concept-art/](img/concept-art/) | core page + picture folder | a row and a file added when the designer accepts a picture |
| A UI mock the designer approved, for a builder to copy (source, assets, build script) | [mocks/](mocks/production-tiles/README.md) `<feature>/` | mock | kept as the reference until the feature ships |
| A test, sim, playtest, prompt lab, judge round or research sweep | [../experiments/](../experiments/README.md) `E-NNNN-slug/` | experiment record + its files | append-only once done |
| What worked, what didn't, what's still open (lessons across tests) | [findings.md](findings.md) | one cited bullet per lesson | rewritten as evidence changes; every finished experiment must be cited |
| The goods ledger: every good, where it is made, its recipes and who consumes it (built from D-0299, D-0300, D-0301; until they are accepted it is a working view, not the spec) | [production-chains.html](production-chains.html), published at claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq | interactive page | rewritten with each goods ruling |
| **Voices, the core document:** the model (Gemini 3.8) and its price, the 25 kinds of noise, how to write the description, the words and the direction, four accepted sets, how to record (D-1103 points 3810, 3839) | [design/voices.md](design/voices.md) | design | rewritten as rules change |
| **Goods, the core document:** every good's concept and flavor text, what it is made from and what it does | [design/goods.md](design/goods.md) (its words: `goods.txt`) | hand-written words, facts from v5 |
| The inventory system: consumables, their rarity tiers and where each drops (the designer's key reference with the goods ledger, 2026-11-19) | [design/inventory-system.artifact.html](design/inventory-system.artifact.html), published at claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd | interactive page | rewritten with each inventory ruling |
| The research screen mock: the Prestige research tree and each building's own tree (built from D-0292, D-0300, D-0303, D-0307; a mock, not the spec) | [research-mock.html](research-mock.html), published at claude.ai/artifact/EwSPXmBASDRhNy9UtAroJs | interactive page | rewritten with each research ruling |
| The v5 acceptance digest: each proposed v5 decision reduced to what it rules now, and Claude's unruled drafts as numbered questions (2026-11-01) | [v5-digest.html](v5-digest.html), published at claude.ai/artifact/PsMSRta6oMkZbay5sbBHrA | interactive page | replaced once the designer has ruled |
| The UI mock: v5's 15 screens and the weekly path (D-0320), the GUI's visual target; its images (mock heroes, foes, building sheets) are in [img/](img/) | [ui-mock.html](ui-mock.html), published at claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv | interactive page | the repo copy is the source; republish with its `img/` files |
| **Particles, the core document: the one list of effects, what is asked of each kind of art, what the game plays by itself, their sound** (D-1103 points 3795, 3796) | [design/particles.md](design/particles.md), data `design/particles.json` | design | a kind, a look or a rule |
| v5's particle system: the particle types, the vision read once per image and the renderer, shared by rooms, curios, sprites and buildings (D-1103 points 228-231) | [design/particles.artifact.html](design/particles.artifact.html) (source: `particles.page.html` + `v5/src/web/stage/particles.js`, the one source the game draws with, built by `tools/build-particles-page.py`; the read: `tools/particles-read.mjs`), published at claude.ai/artifact/LihtHssQDyXZNB1XMSwJkL | interactive page | rewritten with each particle ruling |
| **The sprite table's columns: what the writer says is in each picture, and what the drawing leaves out** (D-1103 point 3787) | [design/sprite-columns.md](design/sprite-columns.md) | design | a list or a rule |
| **The one pass over all art for v6: effect points** (which pictures, what is asked of each, state; D-1103 point 3752) | [design/effect-points.md](design/effect-points.md) | design | a set's state changes as it is done |
| The Final Game Blueprint: how v6 is built after v5 ([production architecture, D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md), scenarios as patches, a common derived balance table), the vertical slice and every reminder for the final game (D-1103 point 334) | [design/final-game.artifact.html](design/final-game.artifact.html), published at claude.ai/artifact/DG8pxWvjQD1NGC1St7ysiJ | page | rewritten as reminders and rulings arrive |
| Core page, idea pool: merc relationships and the memory ledger (D-1103 point 337; RimWorld the starting point) | [design/relationships.artifact.html](design/relationships.artifact.html), published at claude.ai/artifact/J9gJxHN4RFrJfSMwTcpdgK | idea pool | ideas dumped in, settled ones move up |
| Core page, idea pool: factions, their reward specializations, special quests with weird mods, standing (D-1103 points 336, 337) | [design/factions.artifact.html](design/factions.artifact.html), published at claude.ai/artifact/XxAbJrEq5YUTaQm8LqnmnB | idea pool | ideas dumped in, settled ones move up |
| **Core document: the world map, the game's core map** (v6: the painted picture, nine kingdoms, 44 lands, 360 places with point and ground; D-1103 point 3208) | [design/world-map.md](design/world-map.md), data [design/world-map.json](design/world-map.json), written by E-0704 `final.py` | core document | changed only in E-0704, then `final.py` |
| v5's core page: the world map, visuals and roleplay; biomes by the base spot, pins placed after it (D-1103 points 335, 337, 451) | [design/world-map.artifact.html](design/world-map.artifact.html), published at claude.ai/artifact/2hdnUXFu8h1xyTAo61fTp7; the grid mock [design/world-map-grid.artifact.html](design/world-map-grid.artifact.html), claude.ai/artifact/DmDqpAbLqcPKHxL3ninZsf | idea pool | ideas dumped in, settled ones move up |
| **Core document: the epilogue** (a retired merc's letter, new job, zone and home; in work) | [design/epilogue.md](design/epilogue.md) | core document | rulings go in at once |
| **Core document: memories** (what counts, whose it is, its rarity, how the line is made without AI, the page; D-1103 point 4166) | [design/memories.md](design/memories.md), data [design/memories.json](design/memories.json) | core document | rulings go in at once |
| v5's core page: memories and the chronicle, one record for reminiscing (D-1103 points 336-338, 464; FT-038) | [design/memories.artifact.html](design/memories.artifact.html), published at claude.ai/artifact/X3KLmcpimJLiysXriHD4d1 | designed | ideas dumped in, settled ones move up |
| Core page: the events redesign (effects, one event table, the calendar; system proposed, D-1103 point 467), designed last because events touch everything (D-1103 point 337; the built rules stay in design/events.md) | [design/events.artifact.html](design/events.artifact.html), published at claude.ai/artifact/KxhVDYd6LoNg5pK9AswFXZ | idea pool | ideas dumped in, settled ones move up |
| **Core document: the goals that teach the game** (the tutorial and the achievements in one: the rules, 15 families, 51 paths; D-1103 point 3058) | [design/goals.md](design/goals.md), written from E-0696 `paths.py` | core document | rulings move up from "Proposed" on the designer's word |
| **Core document: family** (couples, pregnancy, birth, the children who come home; no incest; what the engine must support; D-1103 point 3998) | [design/family.md](design/family.md) | core document | rulings go in at once |
| **Core document: the epithets of v6** (the 18 deeds, what the event writer needs, the rule for the names; D-1103 point 3283) | [design/epithets.md](design/epithets.md) | design | FINAL 2026-12-28 |
| Achievement ideas: deeds turned down as epithets, kept for later (D-1103 point 3265) | [design/achievement-ideas.md](design/achievement-ideas.md) | idea list | ideas only, nothing accepted |
| **Core document: starting a new company** (the scenario and what it may change, the difficulty, your own merc and its points, the companions, the home, the name and flag; D-1103 point 2898) | [design/new-company.md](design/new-company.md), with a playable try-out at claude.ai/artifact/Ubza5EGwZfcpsx8UPqNzMX | core document | rulings move up from "Proposed" on the designer's word |
| [v5-small-touches.md](design/v5-small-touches.md) | small touches of v5's interface that v6 lacks, for after the features (4584) |
| **Core document: the fort's decorations** (157, one a goal and achievement: slots, sizes, layers, effects, motion; D-1103 point 3790) | [design/decorations.md](design/decorations.md), moving at claude.ai/artifact/WeaVgrgmcYryWr7Vz4wqBi | core document | the table comes from the game's file (E-0740 `doctable.py`) |
| Outside material (other games, research, sample texts we study) and agents' read-only reviews | [reference/](reference/README.md) | notes + sources | add freely |
| Where the pictures and sounds of finished work went (Google Drive), and how to get them back | [archive.md](archive.md) | one row a stored set | added by whoever stores a set |
| Anything from v1–v4 (marked ARCHIVED, not v5 design) | [archive/](archive/README.md) (catalog by topic) | frozen | never edited; reuse an idea through a v5 decision with `sources:` |

## Published pages (the artifact directory)

Every live page, at claude.ai/artifact/&lt;id&gt;; the same list as one page with share ticks: [page-directory.artifact.html](page-directory.artifact.html), claude.ai/artifact/XK3BgjMJGndr3NXmQxG8XH. A page's source is in the repo, so an agent reads the file and needs no access to the page. Updated 2026-12-09. Superseded trial pages are left off; their experiment records keep the links.

**For the build of factions, relationships, the world map and memories:** needed, Factions and Standing, Merc Relationships, World Map, World Map Grid (its code is the map generator) and Memories and Chronicle; helpful, Loot Catalogue (faction loot leans), Enemy Mods (faction quest mods), Quest Play, the Final Game Blueprint (build rules) and the World Map Painting Trial (only to repaint).

**Core design pages** (the spec for the build; source in `docs/design/`)

| Page | Link | Source |
|---|---|---|
| Final Game Blueprint | [DG8pxWvjQD1NGC1St7ysiJ](https://claude.ai/artifact/DG8pxWvjQD1NGC1St7ysiJ) | design/final-game.artifact.html |
| Factions and Standing | [XxAbJrEq5YUTaQm8LqnmnB](https://claude.ai/artifact/XxAbJrEq5YUTaQm8LqnmnB) | design/factions.artifact.html |
| Merc Relationships | [J9gJxHN4RFrJfSMwTcpdgK](https://claude.ai/artifact/J9gJxHN4RFrJfSMwTcpdgK) | design/relationships.artifact.html |
| World Map | [2hdnUXFu8h1xyTAo61fTp7](https://claude.ai/artifact/2hdnUXFu8h1xyTAo61fTp7) | design/world-map.artifact.html |
| World Map Grid (mock) | [DmDqpAbLqcPKHxL3ninZsf](https://claude.ai/artifact/DmDqpAbLqcPKHxL3ninZsf) | design/world-map-grid.artifact.html |
| Memories and Chronicle | [X3KLmcpimJLiysXriHD4d1](https://claude.ai/artifact/X3KLmcpimJLiysXriHD4d1) | design/memories.artifact.html |
| Events Redesign | [KxhVDYd6LoNg5pK9AswFXZ](https://claude.ai/artifact/KxhVDYd6LoNg5pK9AswFXZ) | design/events.artifact.html |
| Starting a New Company | [Ubza5EGwZfcpsx8UPqNzMX](https://claude.ai/artifact/Ubza5EGwZfcpsx8UPqNzMX) | design/new-company.md; the page in E-0693 `page/` |
| Quest Play | [9vTR4x1u9P2BFGgMpFFnka](https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka) | design/quest-play.artifact.html |
| Foe Archetypes | [WBVCxrsRuj9LB9Z81KsYk7](https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7) | design/foe-archetypes.artifact.html |
| Enemy Mods | [PwsoTFfzSgQnbsFKBcdMxG](https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG) | design/enemy-mods.artifact.html |
| Enemy Concepts | [BoHo26HZus33A5KR8j7aUK](https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK) | design/enemy-concepts.artifact.html |
| Quest Rework | [R8vjg8Nqgz79xNqdFC8QYB](https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB) | design/quest-rework.artifact.html |
| Loot Catalogue | [VdGhCdUWc6PUMQniHyZ3b4](https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4) | design/loot-catalogue.artifact.html |
| Inventory System | [GEYcpE5DyhhJgc5nnpkxHd](https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd) | design/inventory-system.artifact.html |
| Prestige ladder | [HUA39j3zZ42P8MnWPbVQB5](https://claude.ai/artifact/HUA39j3zZ42P8MnWPbVQB5) | design/prestige-ladder.artifact.html |
| Unit Effects System | [TNVFvjzDNunAumXZtJTQWR](https://claude.ai/artifact/TNVFvjzDNunAumXZtJTQWR) | design/unit-effects-system.artifact.html |
| Unit Effects | [FaG48FXj9XuNG9ZTHj7ajj](https://claude.ai/artifact/FaG48FXj9XuNG9ZTHj7ajj) | design/unit-effects.artifact.html |
| Particle System | [LihtHssQDyXZNB1XMSwJkL](https://claude.ai/artifact/LihtHssQDyXZNB1XMSwJkL) | design/particles.page.html |
| Samples SOP (an old render of what is now [prompts.md](design/prompts.md) Part 2; read prompts.md before any prompt or sample pool work, D-1103 point 1737) | [RSKmRFhBz95fJi4QCHQmF2](https://claude.ai/artifact/RSKmRFhBz95fJi4QCHQmF2) | design/samples.artifact.html, rendered from design/samples.md by E-0477 render-sop.py |

**Reference views and mocks**

| Page | Link | Source |
|---|---|---|
| Airaider Production Chains | [Lvj5kjWmbtN85Yg2YMHoZq](https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq) | production-chains.html |
| Prestige Research Mock | [EwSPXmBASDRhNy9UtAroJs](https://claude.ai/artifact/EwSPXmBASDRhNy9UtAroJs) | research-mock.html |
| v5 Screen Map (UI mock) | [Go5S8KKqys9GzEgaSt8gAv](https://claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv) | ui-mock.html |
| v5 acceptance digest | [PsMSRta6oMkZbay5sbBHrA](https://claude.ai/artifact/PsMSRta6oMkZbay5sbBHrA) | v5-digest.html |
| Loot System | [VwrCiT7wv5emkjL8F9FFcV](https://claude.ai/artifact/VwrCiT7wv5emkjL8F9FFcV) | cited in design/loot-and-values-plan.md |
| Quest Drop Table | [ACTBHRP4AhxsgKNZc2cZAQ](https://claude.ai/artifact/ACTBHRP4AhxsgKNZc2cZAQ) | cited in design/loot-and-values-plan.md |
| Captive Orders | [94n5MndonVCKdoHvj5gVuj](https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj) | cited in design/captives.md |
| Captive Request Difficulties | [LqCkHzB5wzvA6q7zmGk7NQ](https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ) | cited in design/captives.md |
| Broker's Hall and Training Pit | [2Gct2VYCJ6nA3t2negopfJ](https://claude.ai/artifact/2Gct2VYCJ6nA3t2negopfJ) | cited in design/captives.md |

**Presentation: mocks, labs and galleries** (source in the experiment named)

| Page | Link | Experiment |
|---|---|---|
| Quest Presentation | [5tFEAZjrZxVT2zbYNTSH8M](https://claude.ai/artifact/5tFEAZjrZxVT2zbYNTSH8M) | E-0395 |
| Quest Run Mock | [CVL9wYfSEs6jniZ5W3NH2E](https://claude.ai/artifact/CVL9wYfSEs6jniZ5W3NH2E) | E-0394 |
| Quest Locations | [KDdizXRfpkNVwTi889waX1](https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1) | E-0398 |
| Quest Location Samples | [St2DH29J34cKsr4B2bmDkW](https://claude.ai/artifact/St2DH29J34cKsr4B2bmDkW) | E-0398 |
| Quest Sound Board | [KgcwReQzBf3sMGNfrhKf6L](https://claude.ai/artifact/KgcwReQzBf3sMGNfrhKf6L) | E-0405 |
| Battle VFX | [2GfFQAarbCSRSGRxsUZY1W](https://claude.ai/artifact/2GfFQAarbCSRSGRxsUZY1W) | E-0397 |
| Effects Lab | [JuQ8YnQjRfjeUWfyP55KMV](https://claude.ai/artifact/JuQ8YnQjRfjeUWfyP55KMV) | E-0396 |
| Sprite Effects Lab | [FNT6bBXKtDQQLYWU93E2VS](https://claude.ai/artifact/FNT6bBXKtDQQLYWU93E2VS) | E-0389 |
| Unit Effects Trial | [7iJN9y8dsnLMtoyLLDE2gM](https://claude.ai/artifact/7iJN9y8dsnLMtoyLLDE2gM) | E-0399 |
| World Map Painting Trial | [GTonsN5UCF53LcnhR72GKM](https://claude.ai/artifact/GTonsN5UCF53LcnhR72GKM) | E-0408 |

**Art and voices** (source in the experiment named)

| Page | Link | Experiment |
|---|---|---|
| Unit Art Roster | [5QZxedoXwV5zCT3rWi5xei](https://claude.ai/artifact/5QZxedoXwV5zCT3rWi5xei) | E-0208 (rebuilt by E-0359) |
| Unit Art Set | [UfooRLWT5iWWEVJSZjwq2x](https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x) | E-0213 |
| Thrall Art Full Set | [Kq6doEhhrHS3vjFy91qQRR](https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR) | E-0359 |
| Merc Voices: Men | [Dh9q9KEx2F6v6XvniwhdSh](https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh) | E-0365 |
| Merc Voices: Women | [MSUGLiuBYUeMKnTyoEZqNb](https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb) | E-0365 |
| Thrall Voices | [T6dhscQLYUpuDwPeuuWpmh](https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh) | E-0365 |

## The flow

```
question ──► experiment (E) ──► result ──► designer ruling ──► decision (D) ──► design/ updated ──► code
```

- An experiment never changes the design by itself. Its record ends with a verdict and, if it needs one, a **proposed** decision.
- Only the designer accepts design decisions. Claude may accept implementation decisions (how the engine does it) on its own and records them the same way (`decided-by: claude`).
- When a decision is accepted, the design doc it touches is updated **in the same commit**.

## Finding the latest on a topic

1. `design/<system>.md` is the current spec; for balance numbers, `design/balance-numbers.md`.
2. To check a rule, open the decision it cites. In the [decisions index](decisions/README.md), its Status shows `superseded → D-…` (follow it) and `amended by D-…` (read those too).
3. `grep -l <topic> docs/decisions/*.md`, newest id first, for anything the spec does not cover yet.

## Precedence

Accepted decisions > design/ > code. If design/ and a decision disagree, the decision wins and design/ is the bug. If code and design/ disagree, design/ wins. If neither covers a case, write a **proposed** decision and list it in NOW.md for the designer.

## Tooling

`node tools/rec.mjs` creates records with the next free number and keeps the indexes current:

```bash
node tools/rec.mjs decision "Squad size is six"     # → docs/decisions/D-0004-squad-size-is-six.md
node tools/rec.mjs experiment "first game sim"      # → experiments/E-0001-first-game-sim/README.md
node tools/rec.mjs finding fails "Claim. Detail" E-0001   # add a lesson to findings.md
node tools/rec.mjs index                            # regenerate the index tables
node tools/rec.mjs check                            # validate fields, links, index freshness
```

The [records skill](../.claude/skills/records/SKILL.md) is the step-by-step for Claude.
