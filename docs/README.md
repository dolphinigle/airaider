# Airaider docs: the map

Every piece of knowledge has exactly one home. If you are about to write something down, find its row here.

| You have… | It goes in | Format | Mutable? |
|---|---|---|---|
| What the game is for: pillars, the feel, the fun | [vision.md](vision.md) | prose | rewritten, but only to match a decision |
| Designer playtest balance feedback waiting for a later pass | [balancer-todo.md](balancer-todo.md) | curated TODO with verbatim feedback | updated as feedback arrives; no implicit approval to change balance |
| Deferred gameplay ideas such as request boards, achievements and weekly events | [future-todo.md](future-todo.md) | curated future TODO | recorded ideas only; require a design ruling before implementation |
| Where we are right now: phase, what is in flight, next steps, what waits on the designer, live branches | [NOW.md](NOW.md) | live state only, four fixed sections, under 10 KB (`check` enforces it, D-1014) | **rewritten, never appended**: done work leaves (its record is the D/E/commit) |
| The road to Steam Early Access: phases, gates, the ordered decision backlog | [grand-plan.md](grand-plan.md) | plan | updated when a gate passes or a cluster closes |
| A choice that was made, and why (design ruling, process rule, architecture) | [decisions/](decisions/README.md) `D-NNNN-slug.md` | decision record | **immutable** once accepted; replaced whole by a new record that `supersedes` it, or changed in part by one that `amends` it (the index then shows "amended by") |
| How a system works today (the spec the code is built from) | [design/](design/README.md) `<system>.md` | spec | rewritten; every rule cites the decision behind it; no build status (branches) in it |
| The balance's numbers: root targets, the numbers derived from them, today's code values | [design/balance-numbers.md](design/balance-numbers.md) (the method: [balance.md](design/balance.md)) | targets + derivation; code values generated from `params.ts`, never typed | rewritten each balance pass |
| A UI mock the designer approved, for a builder to copy (source, assets, build script) | [mocks/](mocks/production-tiles/README.md) `<feature>/` | mock | kept as the reference until the feature ships |
| A test, sim, playtest, prompt lab, judge round or research sweep | [../experiments/](../experiments/README.md) `E-NNNN-slug/` | experiment record + its files | append-only once done |
| What worked, what didn't, what's still open (lessons across tests) | [findings.md](findings.md) | one cited bullet per lesson | rewritten as evidence changes; every finished experiment must be cited |
| The goods ledger: every good, where it is made, its recipes and who consumes it (built from D-0299, D-0300, D-0301; until they are accepted it is a working view, not the spec) | [production-chains.html](production-chains.html), published at claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq | interactive page | rewritten with each goods ruling |
| The inventory system: consumables, their rarity tiers and where each drops (the designer's key reference with the goods ledger, 2026-11-19) | [design/inventory-system.artifact.html](design/inventory-system.artifact.html), published at claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd | interactive page | rewritten with each inventory ruling |
| The research screen mock: the Prestige research tree and each building's own tree (built from D-0292, D-0300, D-0303, D-0307; a mock, not the spec) | [research-mock.html](research-mock.html), published at claude.ai/artifact/Hfuo9RdbQRkyz3jCXAkiep | interactive page | rewritten with each research ruling |
| The v5 acceptance digest: each proposed v5 decision reduced to what it rules now, and Claude's unruled drafts as numbered questions (2026-11-01) | [v5-digest.html](v5-digest.html), published at claude.ai/artifact/PsMSRta6oMkZbay5sbBHrA | interactive page | replaced once the designer has ruled |
| The UI mock: v5's 15 screens and the weekly path (D-0320), the GUI's visual target; its images (mock heroes, foes, building sheets) are in [img/](img/) | [ui-mock.html](ui-mock.html), published at claude.ai/artifact/Go5S8KKqys9GzEgaSt8gAv | interactive page | the repo copy is the source; republish with its `img/` files |
| The particle system: the particle types, the vision read once per image and the renderer, shared by rooms, curios, sprites and buildings (D-1103 points 228-231) | [design/particles.artifact.html](design/particles.artifact.html) (source: `particles.page.html` + `v5/src/web/stage/particles.js`, the one source the game draws with, built by `tools/build-particles-page.py`; the read: `tools/particles-read.mjs`), published at claude.ai/artifact/LihtHssQDyXZNB1XMSwJkL | interactive page | rewritten with each particle ruling |
| The Final Game Blueprint: how the real game is built after v5 (data-driven, scenarios as patches, numbers derived per scenario), the vertical slice and every reminder for the final game (D-1103 point 334) | [design/final-game.artifact.html](design/final-game.artifact.html), published at claude.ai/artifact/DG8pxWvjQD1NGC1St7ysiJ | page | rewritten as reminders and rulings arrive |
| Core page, idea pool: merc relationships and the memory ledger (D-1103 point 337; RimWorld the starting point) | [design/relationships.artifact.html](design/relationships.artifact.html), published at claude.ai/artifact/J9gJxHN4RFrJfSMwTcpdgK | idea pool | ideas dumped in, settled ones move up |
| Core page, idea pool: factions, their reward specializations, special quests with weird mods, standing (D-1103 points 336, 337) | [design/factions.artifact.html](design/factions.artifact.html), published at claude.ai/artifact/QztaQRoBSBiGsmb7xiwtLk | idea pool | ideas dumped in, settled ones move up |
| Core page: the world map, visuals and roleplay; biomes by the base spot, pins placed after it (D-1103 points 335, 337, 451) | [design/world-map.artifact.html](design/world-map.artifact.html), published at claude.ai/artifact/2hdnUXFu8h1xyTAo61fTp7; the grid mock [design/world-map-grid.artifact.html](design/world-map-grid.artifact.html), claude.ai/artifact/DmDqpAbLqcPKHxL3ninZsf | idea pool | ideas dumped in, settled ones move up |
| Core page: memories and the chronicle, one record for reminiscing (D-1103 points 336-338, 464; FT-038) | [design/memories.artifact.html](design/memories.artifact.html), published at claude.ai/artifact/X3KLmcpimJLiysXriHD4d1 | goals proposed | ideas dumped in, settled ones move up |
| Core page, idea pool: the events redesign, designed last because events touch everything (D-1103 point 337; the built rules stay in design/events.md) | [design/events.artifact.html](design/events.artifact.html), published at claude.ai/artifact/KxhVDYd6LoNg5pK9AswFXZ | idea pool | ideas dumped in, settled ones move up |
| Outside material (other games, research, sample texts we study) and agents' read-only reviews | [reference/](reference/README.md) | notes + sources | add freely |
| Anything from v1–v4 (marked ARCHIVED, not v5 design) | [archive/](archive/README.md) (catalog by topic) | frozen | never edited; reuse an idea through a v5 decision with `sources:` |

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
