# AGENTS.md

Shared working rules for coding agents in this repo. `CLAUDE.md` points here so Claude Code follows the same rules. **New here? Read `docs/NOW.md`, `docs/vision.md`, and `docs/README.md`.**

> **PROTOTYPE: build the core game only (designer, 2026-11-10: "rmb we are PROTOTYPING so we want the core game"; "u seem to forget that often").** Before adding anything ask: is it the core loop (base, quests, Prestige, Morale, the opening and the pressure to keep playing)? If not, cut it or leave it. Prefer changing one number to adding a rule, a rule to adding a system, and deleting to either. No polish, no chores for the player, no systems for later, no migrations, no new screens for edge cases. The smallest change that works; fun first. Agents: put this at the top of every brief.

## Project status
- **airaider prototype v5:** a turn-based RimWorld with Song of Syx balancing and autobattler combat (D-0290, D-0289). The build is done and tagged `v5-playable`. The designer plays it and brings feedback; the agent balances and implements what the playtests ask for.
- Start every session with `node tools/rec.mjs session` (prints `docs/NOW.md` and the findings ledger), then read `docs/vision.md` if the area is new to you.
- **Accepted decisions are law** (`docs/decisions/`). `docs/design/` is the living spec built from them, and code follows design/. If a case isn't covered, write a *proposed* decision for the designer; design rulings stay with the designer.

## Records: where everything goes
**Record as you go, unprompted. The designer should never have to ask.** The full how-to is `.claude/skills/records/SKILL.md` (read it once; it applies to you too, reading "Claude" as yourself and "the hook" as running `rec.mjs session` / `check` by hand). The map is `docs/README.md`:
- experiments (any test, sim, bench round, playtest, lab) → `experiments/E-NNNN-slug/` (README.md is the record, with scripts and samples; `raw/` is gitignored)
- decisions → `docs/decisions/D-NNNN-slug.md` (immutable once accepted; `supersedes` to replace one whole, `amends` to change part of one, never edit it)
- lessons (works / doesn't / open) → `docs/findings.md`: **cross-check every new idea against it** before proposing or trying it
- current spec → `docs/design/` (no build status in it) · balance targets and numbers → `docs/design/balance-numbers.md` (code values generated from `params.ts`, never typed) · status → `docs/NOW.md` · outside material and agent reviews → `docs/reference/`
- v1–v4 docs → `docs/archive/` (frozen, NOT v5 design): reuse an idea only through a v5 decision with `sources:`.
- `node tools/rec.mjs decision|experiment "Title"` numbers new records; `node tools/rec.mjs finding works|fails|open "Claim. Detail" E-NNNN` adds a lesson; `node tools/rec.mjs index && node tools/rec.mjs check` before every commit (the pre-commit hook runs `check`; on a fresh clone: `git config core.hooksPath tools/githooks`).
- **"Save" or "record" from the designer** means curate the thing in its home (rewrite the current version in place, move what failed to an archive section), never blind-append a log.
- **Designer rulings are quoted verbatim** in the decision or record, typos included.
- **design/ can lag the decisions.** When a design page and an accepted decision disagree, the decision wins; fix the page in the same commit.
- **Decision authority:** design (what the game does) is `decided-by: designer` and stays `proposed` until the designer says yes. Engine and tooling choices are yours: `decided-by: codex`, accepted at once.
- **NOW.md is REWRITTEN, never appended (D-1014):** live state only, four sections (In flight / Next / Waiting on the designer / Branches and worktrees), under 10 KB; `check` enforces it. Done work leaves the board (its record is the D/E/commit). Deferred ideas → `future-todo.md`, balance feedback → `balancer-todo.md`, working rules → here.
- **End of session:** rewrite `docs/NOW.md` by that rule, run `rec.mjs check`, commit.

## Working with the designer
- **Be terse.** Short answers, no preamble, no recap.
- **Ask only core design questions.** Details (edge rules, fallbacks, UI warnings, number tweaks) are yours: decide, record, and fix in play. Default to the simplest version (KISS), and to v4's way when v4 solved it (`v4/`, `docs/archive/v4/`). Never add rules nobody asked for. Unanswered points in the designer's reply mean they agree with your recommendation.
- **Small loops.** Show concrete samples (a seed and week, a screen, a fight log, numbers) and ask for a read often, instead of long solo rounds. When asked to "propose", write the proposal and stop.
- **Small changes fast** ("bam bam bam"): a change touching a handful of files is edit, test, commit. Save heavy multi-agent passes for big work. Match review depth to the request: a cursory crop check is a small spot-check, followed by the obvious fixes.
- **The designer judges design, not code.** Keep engine constraints out of design talk; the engine is yours to solve.
- **Drafts are not done.** Never call a pass done while items in it are your unreviewed drafts; list those first.
- **Improvise in drafts:** put your own ideas in design drafts, unlabeled; the designer reviews them.
- **Writing tone is the designer's.** For AI text and quest voice, agree on 2–3 short ideal samples first, then tune the prompt toward that level. When the designer calls it acceptable for v5, ship that level and let playtest feedback drive the next refinement (D-0339).
- **Principles, not instance-patches.** In prompts and code, fix the class, never bolt on the example that failed.
- **Positive instructions, no ban lists.** In prompts, say what to do; steer voice with samples.
- **Prompts are for CHEAP models, so they are SIMPLE (D-0278; the designer again, 2026-11-14, verbatim: "in general prompts should be SIMPLE. if you over put things in prompt for CHEAP AI MODELS you are doing it wrong." "rmb we are using CHEAP AI MODELS" and "the key thing is cheap ai models need clear concise instruction. long complex bad").** A general rule for every prompt in the game: short, plain, few fields, few examples. Adding a rule, field, list or example means merging or cutting another first. When output misses, look first for what to REMOVE, or for one short dealt input, before adding instructions. Give the prompt's word count with every prompt change.
- **Prompt work:** before judging any AI output, render every touched prompt in full (`npm run -s cli -- prompts`, every variant a call has) and have a zero-context reader explain each input and output field; what it can't explain is a bug. One AI call per artifact: re-rolls, rewrite passes and AI-verifies-AI gates were measured net-negative in the runtime path (judges belong in offline labs). Blind judge rounds only confirm a direction the designer already likes.
- **Art specs:** reread the earlier runs' prompt lessons (E-0041 README, findings.md) before writing any.
- **Compaction or handover:** when the designer says "ready to compact" (or a session must end mid-task), rewrite NOW.md's `In flight` section with the live state (task, open questions, next step, files and IDs in play; never a new "state at the Nth compact" section), commit, then reply "ready". On resuming, re-read NOW.md and the files it names before acting.
- Throwaway prototype: design-learning per hour beats robustness. Fun before balance.
- **The pressure principle (designer, 2026-11-10):** like RimWorld and Song of Syx, the player is never really comfortable: there is always something to do, to want, to fix. A balance pass that ends with the player idle, rich or safe has failed, whatever the pass lines say.

## Working habits (moved from the old status board, 2026-11-18)
- **Answer the designer's message first, in a line, then build.**
- **Never edit the live checkout during a playtest.** Inline fixes and merges go through `/home/irvan/airaider-fix` (`fix/inline`): `git merge main`, `git merge --no-ff <branch>`, `npx tsc --noEmit -p .` in v5, the suite under the heavy lock, commit, then `git merge --ff-only fix/inline` on main.
- **A builder merges main before its final suite and golden check.**
- **A scratch Vite needs its own `cacheDir`** (a `mergeConfig` file in `v5/.tmp/`), because a worktree's `node_modules` is a symlink to main's.
- **With a parallel session in the checkout:** list `docs/decisions` and `experiments` in every worktree before taking an id, renumber on a clash, and never stash or commit its files.
- **Merge conflicts in records:** for `decisions/README.md`, `git checkout --ours`, then `rec.mjs index`; for NOW.md, rewrite the board from both sides.
- **Never SendMessage a running workflow agent**: it starts a second copy.

## Who thinks, who builds (designer, 2026-11-10)
- **The coordinator (the main Claude session) only coordinates**: it holds the goal, briefs agents, checks their returns against the goal, records, merges and talks to the designer. It does not do the thinking work or the bulk implementation itself.
- **OPUS ONLY (designer, 2026-11-16, verbatim: "pls fix so this repo only uses opus, not fable.")**: every Claude session and every agent in this repo runs on Opus. Never pass `model: 'fable'`; set `model: 'opus'` explicitly on every Agent and workflow agent (agents otherwise inherit the session's model). The project's `.claude/settings.json` sets `"model": "opus"`. This replaces the 2026-11-13 tenet "fable is decision maker. Opus is executor."
- **Important and core design decisions** (a system's design or redesign, a plan with real trade-offs, balance levers and economy structure, a critique or review of a subtle result, "what should we do about X" when X changes how the game plays) go to a read-only Opus agent with a clear question and a word limit; it returns designs, rulings to recommend and test plans, never edits the repo or runs benches. Resume the same agent with SendMessage for follow-ups. **Decision briefs carry the PROTOTYPE banner too**: recommend core-game changes only, one number over a rule, and say why a number cannot do it when it asks for a rule. Keep decision agents for core questions only, not UI layout, mocks, copy or other detail work (the designer, 2026-11-13: "why fable for ui?").
- **Opus also does the EXECUTING and the manual work**: writing code and tests, UI mocks and screens, benches, GUI scripts, asset generation, fact-finding reads, records upkeep, merges of agreed work.
- Sonnet and Haiku stay the lab writer standing in for GPT (never judges).
- A design is the designer's ruling only when they accept it (decision records); a decision agent's output is a recommendation that Claude records as `decided-by: claude` when the designer left it to Claude, and puts to the designer when it is a core design change.

## Briefing builders: how much checking a change needs (designer-approved 2026-11-11)
Benches and golden checks are slow (E-0199: `bench --quick` is ~2 min, `--full` 1-8 x 120 ~6 min at the default --jobs 3, a cached `--baseline` under a second after its first run; the WP golden test replays 6 games, ~5 min; everything heavy shares one lock). Match the check to the change; this is a prototype (see the banner):
- **UI-only change** (screens, popups, labels, tooltips, text UI lines; no engine file touched) **must be FAST** (designer 2026-11-11: "rmb ui stuff we want fast"): target minutes, not hours. Typecheck, the affected test file only (never the full suite), and one quick look (a screenshot or one existing GUI script on your own port). **No full suite, no golden check, no bench, and do not wait on the heavy lock** for these light checks (the lock is only for the full suite, benches, the golden generator). A small UI tweak (one to three files) is done inline by the coordinator, no builder; a bigger UI build goes to one Opus builder with this fast path in the brief. Say in the return which checks you skipped.
- **Small rule change** (an engine rule, a number whose effect is obvious, a habit deletion): typecheck, the full suite, and the golden check, regenerated only after checking the first differing week on each seed is the intended change. **No bench** unless the change moves the economy (gold, wages, Prestige income, Morale gates, XP).
- **Economy or balance change** (anything that moves gold, wages, Prestige, Morale gates, XP, quest pay or the opening): **pen and paper only, no bench** (designer 2026-11-19: "THE CORE MISTAKE IS AI IS BENCHING"; 2026-11-22: "rmb no benching, all pen and paper, then once done u let me know to play and then you can bench a bit while i play"). Read balance.md section 1's "Settled rules every balancer gets wrong first" before modelling anything (the squad's week is production and gold is progress; the opening covers Lv 1-2 with gold as the cushion; the opening simulation is a paper sketch; no played runs, no rules invented to fit play; D-1103 point 654). Re-derive on `tools/balance/` (balance.md section 1), `--check` clean with every rule in `docs/design/balance.md` passing, then a fresh audit of the whole rulebook, then hand it to the designer to playtest. A little benching only while the designer plays; a run that disagrees goes back to the paper, reproduced there, never patched. (Replaces the 2026-11-13 quick-bench step.)
- Always: commit a WIP early (the machine can crash and `/tmp` is wiped), stage by name, one heavy process at a time under the shared lock (`flock /tmp/airaider-heavy.lock <command>`), no save compatibility, no polish. Fixtures that auto-play N weeks drift when the auto-player changes: build the state a test needs explicitly.

## Playtesting and the text UI
- **Every player-facing feature ships in the text UI** (`v5/src/cli/`) in the same change as the GUI. Playtest by playing the text UI (`npm run -s cli -- …`), never by simulating a UI you can't drive. If the text UI can't show something, fix the text UI.
- **Browser scripts** (Playwright, port 5199) copy the header of `v5/test/gui/week.mjs`: route-abort or fulfill `/ai/` and set `localStorage['airaider.v5.ai'] = 'off'`. Vite forwards `/ai/` to the designer's live proxy on 3212, whose default is the paid model.
- **UI readability:** never rotate or skew text; check text contrast on every surface. Readability beats atmosphere.

## Machine and ports
- The machine has 4 cores and 31 GB: never run two typechecks, vitest runs, Vite builds or bench sweeps at once. `npm test` already uses one worker.
- **Never touch ports 5174/3211 (v4) or 5175/3212 (the designer's v5 game and AI proxy).** Your test servers use 5199, a scratch proxy 5198. Kill them by port (`fuser -k 5199/tcp`), never `pkill -f`.

## Git (D-0003)
`main` is the trunk. Stage files by name. Commit prefixes: `decision:` `exp:` `design:` `docs:` `v5:` `tools:`. Checkpoints are annotated tags `v5-<milestone>`. Never commit secrets, `raw/`, saves or logs. Commit when a change is done and checked; don't push unless asked.

## Secrets and AI spend
- **Game AI default: `gpt-6-luna` via API (D-0124, design/ui-ai.md).** The designer also approved explicitly selected `codex-luna` (`gpt-6-luna`) and `codex-sol` (`gpt-6.1-sol`) through Codex/ChatGPT subscription login (D-0336). `OPENAI_API_KEY` lives in `.env` and `~/.airaider/openai.env` (gitignored). Never print or commit it.
- **Tests, benches and labs never spend the OpenAI key.** Default: AI off (the CLI's default). The CLI's `--ai sonnet|haiku` calls the `claude` CLI directly (on the designer's Claude account; use it only once the designer OKs it); `--ai luna` spends the OpenAI key directly, so only on the designer's word. A Vite you start on 5199 still forwards `/ai/` to the designer's 3212 unless started with `AI_PROXY_PORT=5198`.
- **Images MUST be cheap (D-0209):** game-generated images always use `gpt-image-2` at `low`, one call per character at 2048x1024 (D-0319). Only art made once and reused (final UI or unit art, never placeholders) may use medium/high, and only on the designer's word. **Price every image batch first, and propose re-rolls instead of running them.** Full set runs (a whole art set, bulk re-rolls) go through the OpenAI Batch API at half price; trials, test rounds and sample checks call the API directly so the designer sees them in minutes, as do the online game's on-demand images (D-0581, D-0587).
- **A keyed background line goes last (D-1103 point 279):** every image prompt that asks for a key-colour background (the plain magenta that gets keyed out, or any other key colour) ends with its Background line, after every other line; a line placed mid-prompt and followed by others let the model paint a gradient. The live builders apply it through `tools/bg-last.mjs`. **The global rule (points 281-282): every image whose background is cut out asks the API for a transparent background (`background: 'transparent'`, PNG, gpt-image-2.5-sunburst, generations and edits) with its last line saying transparent, never a key colour** (E-0402: a location room's sky, goods icons, a merc splash with faces and a merc sheet all clean; curios, trait icons and foe sheets already so). Why: asked to keep magenta, the model sometimes repaints it as a backdrop (a person boss drawn from its splash: 7 of 7 failed on magenta, 4 of 4 clean transparent, E-0401). **No magenta anywhere (point 283):** the templates the model draws into are transparent inside their boxes, the prompts say transparent, and the cutters read the alpha (`v5/scripts/cut-unit-sheets.py` `load_sheet` / `to_rgba`; E-0384 `cut-alpha.py <sheet> <dir> <names> [grid]` for icon sheets; E-0398 `bulk.py` for rooms); the magenta keyer stays only for art drawn before.
- **Never read many images (D-1103 points 197, 203, 242):** reading images costs Claude a LOT of tokens, so a run that makes many images is NEVER inspected image by image, by Claude or any Opus agent. Checks run in code or on a cheap vision model (Haiku via the CLI), and the designer judges a gallery. Reading a few while testing, as in a trial round, is fine, though asking Haiku or another cheap vision model to look is better.

## Art rules (designer)
Unit art is hot but SFW: adults only, never childlike or petite; a bulge is fine; torn clothes only in the hurt pose, and hurt poses are sexy-SFW (men's tops burst open, women's rips stay off the bust and hips). No furry women (cat, wolf and dragon girls are human-skinned with ears, tails or horns); catkin and wolfkin men are furry, dragonkin men scaled. Hotness over variety. The game ships on Steam: keep art at full resolution. Detail: `experiments/E-0041-…/prompt.mjs`, `units.mjs` and README.

## Layout
- `docs/`: vision, NOW, decisions, design, findings, reference, archive
- `experiments/`: one folder per test
- `v5/`: the game (TypeScript; engine in `src/engine`, text UI in `src/cli`, GUI in `src/web`, AI proxy in `server/`). How to play: `v5/PLAY.md`.
- Read `v5/ARCHITECTURE.md` before changing structure. The engine is pure; all tunables live in `v5/src/engine/params.ts`, citing decisions. Generated content tables in `src/engine/data/*.json` come from the docs via `npm run port-data`; hand-written lists live in `data/content.ts`.
- `tools/rec.mjs`: the records tool · `tools/githooks/`: pre-commit
- `v4/`: the v4 prototype (done, frozen; reference for "how v4 did it")
