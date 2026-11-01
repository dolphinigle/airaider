---
id: D-0323
title: "v5 build plan: stack, module map, stages, balance timing and the v5-playable exit check"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/v4-scope.md]
---

## Context

D-0322 hands the v5 build to Claude, in ultracode, on v4's build rules. Its step B2 is this plan. The designer, starting the build (2026-11-02): "Go ahead, audit etc, plan, ultracode the v5. as usual plan the code etc so it finish reasonably. this icnludes balancing, and its up to you if you want to do it before, after, or both the v5 or during. remember it is a PROTOTYPE. so no need to be too detailed etc, it is still in PROTOTYPE phase." And: "take note of the computer core/cpu etc": the machine has 4 cores and 31 GB, so a workflow runs about 2 agents at once.

## Decision

**The spec is `docs/design/`** (written from D-0289 to D-0322, each page verified against its decisions; each ends with a numbered **Build checklist**). Code follows design/, and design/ follows the decisions. Verifier agents audit the code against those checklists after each stage.

**Stack: v4's (D-0208), in `v5/`.** One npm package, TypeScript strict, Node 22, vitest, React + Vite. v5's GUI dev server runs on port 5175 and its AI proxy on 3212; v4 keeps 5174 and 3211. `v5/ARCHITECTURE.md` is the build contract, carried over from `v4/ARCHITECTURE.md`:
- The engine is pure, as in v4: no Node, DOM, network, `Date` or `Math.random`. State is plain JSON and is the save, with the seeded RNG inside it.
- `step(state, cmd) → { state, events }` never mutates its input; `choices(state)` lists every legal command, each as `{ id, label, cmd, preview }`.
- One engine, two UIs (D-0201). The UIs render only.
- Every rule cites its decision in a comment.

**One data file (D-0321 principle 12).** Every tunable lives in `v5/src/engine/params.ts`, one object, each entry citing its decision or `sketch`. The content tables (goods, buildings, recipes, needs, Prestige, abilities, research) are generated JSON in `v5/src/engine/data/`. `npm run port-data` builds them from the docs pages, which stay the source: `production-chains.html`, `battle-abilities.html`, `research-mock.html`.

**Module map** (`v5/src/`):
- `engine/week/`: the weekly path and End week (D-0320).
- `engine/base/`: buildings, upgrades, Jobs, work points, production, Morale, Terror, Prestige, research.
- `engine/roster/`: mercs, captives, relics, gear, tickets, level-ups.
- `engine/quest/`: the board, value budget, War Room, the run, checks, rewards.
- `engine/fight/`: the autobattle, foes, battle mods.
- `engine/text/`: fallback text and AI requests.
- `ai/`: v4's orchestrator and transports, ported, with the v5 prompts.
- `cli/`: the agent text UI, the auto-player (`policy.ts`) and the balance bench.
- `web/`: the GUI from the UI mock.
- `server/`: the AI proxy.

**The text UI is built for an agent** (D-0322). Its commands:
- `new --seed N`, `show`, `do <id…>` and `auto --weeks N` run against a save file. Every screen is compact and lists numbered choices.
- `bench --seeds N --weeks N [--set k=v]` prints the progress metrics.
- `--ai off|luna|sonnet|haiku`. Tests and balance runs use off, or the Claude stand-ins, never the OpenAI key.

**Stages.** Each stage ends playable as text and is checked by verifier agents against the design checklists before the next starts. Work runs about 2 agents at a time, and heavy commands (typecheck, vitest, bench) run one at a time.
1. **Paper balance.** One pass over the design pages sets the starting numbers in `docs/design/balance.md`. That page holds the economy sketch, the progress path in rough, and the WP-to-gold peg to try first (D-0321 principle 11).
2. **Foundation.** Scaffolding and the data port; the full state shape (types) from the design pages; `newGame` with the opening; the week loop; the CLI shell.
3. **Systems.** The base economy, the roster and the quests with the fight are built in disjoint folders on the shared types.
4. **Integration.** The whole week runs end to end. Then come the auto-player, the bench, and a checklist audit with fixes.
5. **Balance in code.** Bench sweeps tune the numbers on the progress metrics, alongside Claude's text playtests (agents playing through the CLI), iterating on `params.ts`.
6. **AI.** v4's transports and orchestrator are ported. The v5 calls are written short for cheap models (D-0278), each checked by a context-free verifier, and tested with Haiku and Sonnet stand-ins.
7. **GUI.** The 15 screens follow `docs/ui-mock.html`, checked by Playwright screenshots on port 5199. Images: building sheets made once (D-0317), and character sheets on hire or keep (D-0316, D-0319; Luna mode only, priced first).
8. **Final.** A second balance pass, full playtests, a last audit, then tag `v5-playable` and a note to the designer.

**Balance timing:** both before and after. Paper comes first, then code once the week runs end to end, then again after the GUI.

**Foe art** uses D-0319's call shape (gpt-image-2 low, 2048x1024, splash plus six poses), one normal and one boss sheet per family. This replaces D-0310's gpt-image-1-mini line, which D-0313 and D-0314 had already moved before they were superseded.

**The exit check for `v5-playable`:**
1. Typecheck, tests and build pass.
2. The bench, offline: 12 seeds × 240 weeks with the auto-player. Every seed keeps growing to the end, and growth slows but never stops. No seed has 3 weeks in a row without progress, and fewer than 1 week in 10 has none. XP, Morale and Prestige stay in step: none of them is the lone wall for long. No currency piles up with nothing to buy.
3. Two of Claude's text playtests, by playing, of 40+ weeks each, judged good and hard by D-0321 principle 1, plus one run with the Sonnet stand-in AI that ends with no errors.
4. Every GUI screen of the mock is reached and screenshotted, and one full week is played in the GUI.

## Consequences

- `v5/ARCHITECTURE.md` and `docs/design/balance.md` are written in stages 1 and 2.
- Core design gaps found while building become proposed decisions for the designer. Details are recorded as Claude's readings on the design pages.
- NOW.md tracks the stage.
