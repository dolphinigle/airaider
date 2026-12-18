# AGENTS.md

Shared working rules for coding agents in this repo. `CLAUDE.md` points here so Claude Code follows the same rules. **New here? Read `docs/NOW.md`, `docs/vision.md`, and `docs/README.md`.**

> **v6 is the production game.** Write v6 from scratch for the Steam release, starting with the mid-game vertical slice. The prototype shortcuts below apply to v5 work. See the [v6 architecture decision](docs/decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md).

> **v6 soundtrack work:** [music authoring and playback guide](v6/tools/music/README.md) (catalog, licensing, mastering, adding terrain or named-site music, export check).

> **v5 PROTOTYPE: build the core game only (designer, 2026-11-10: "rmb we are PROTOTYPING so we want the core game"; "u seem to forget that often").** Before adding anything ask: is it the core loop (base, quests, Prestige, Morale, the opening and the pressure to keep playing)? If not, cut it or leave it. Prefer changing one number to adding a rule, a rule to adding a system, and deleting to either. No polish, no chores for the player, no systems for later, no migrations, no new screens for edge cases. The smallest change that works; fun first. Agents: put this at the top of every v5 brief.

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
- **NOW.md is REWRITTEN, never appended (D-1014):** live state only, four sections (In flight / Next / Waiting on the designer / Branches and worktrees), under 10 KB; `check` enforces it. Each folder's In flight lines live in `docs/now/<folder>.md` (under 4 KB), so two folders never edit the same lines; `rec.mjs session` prints them all. Done work leaves the board (its record is the D/E/commit). Deferred ideas → `future-todo.md`, balance feedback → `balancer-todo.md`, working rules → here.
- **End of session:** rewrite `docs/NOW.md` by that rule, run `rec.mjs check`, commit.

## Working with the designer
- **Be terse.** Short answers, no preamble, no recap.
- **Ask only core design questions.** Details (edge rules, fallbacks, UI warnings, number tweaks) are yours: decide, record, and fix in play. Default to the simplest version (KISS), and to v4's way when v4 solved it (`v4/`, `docs/archive/v4/`). Never add rules nobody asked for. Unanswered points in the designer's reply mean they agree with your recommendation.
- **Small loops.** Show concrete samples (a seed and week, a screen, a fight log, numbers) and ask for a read often, instead of long solo rounds. When asked to "propose", write the proposal and stop.
- **Small changes fast** ("bam bam bam"): a change touching a handful of files is edit, test, commit. Save heavy multi-agent passes for big work. Match review depth to the request: a cursory crop check is a small spot-check, followed by the obvious fixes.
- **The designer judges design, not code.** Keep engine constraints out of design talk; the engine is yours to solve.
- **Drafts are not done.** Never call a pass done while items in it are your unreviewed drafts; list those first.
- **Improvise in drafts:** put your own ideas in design drafts, unlabeled; the designer reviews them.
- **Prompts: read [docs/design/prompts.md](docs/design/prompts.md) before writing or changing any prompt for AI text, or any sample pool** (D-1103 point 1737; the designer: "i think you should create a core PROMPT document, about how to write good writing promtps for this game ... there should be no other documents about this"). It holds what good writing is here (interesting from who they are, sensible first, plain words, nothing forced in), how a prompt is built (offline Opus writers; SIMPLE prompts for the cheap runtime models; dealt inputs and dealt sample pools, positive instructions), how it is checked (render and cold-read, the zero-context reader, samples to the designer first) and the Samples SOP. The tone is the designer's. Image prompts: [art.md](docs/design/art.md).
- **Principles, not instance-patches.** In prompts and code, fix the class, never bolt on the example that failed.
- **Art specs:** reread the earlier runs' prompt lessons (E-0041 README, findings.md) before writing any.
- **Compaction or handover:** when the designer says "ready to compact" (or a session must end mid-task), rewrite NOW.md's `In flight` section with the live state (task, open questions, next step, files and IDs in play; never a new "state at the Nth compact" section), commit, then reply "ready". On resuming, re-read NOW.md and the files it names before acting.
- Throwaway prototype: design-learning per hour beats robustness. Fun before balance.
- **The pressure principle (designer, 2026-11-10):** like RimWorld and Song of Syx, the player is never really comfortable: there is always something to do, to want, to fix. A balance pass that ends with the player idle, rich or safe has failed, whatever the pass lines say.

## Working habits (moved from the old status board, 2026-11-18)
- **Answer the designer's message first, in a line, then build.**
- **Folder 1 (`~/airaider/1`) is the play folder:** the designer's live game and AI proxy run there. During a playtest, fix in another folder, push, and the play folder takes it with `git pull --rebase` (Vite reloads).
- **A builder merges main before its final suite.**
- **A scratch Vite needs its own `cacheDir`** (a `mergeConfig` file in `v5/.tmp/`) when it shares a `node_modules` with another Vite (an agent's worktree).
- **Ids come from `rec.mjs`, never by hand:** `decision`, `experiment`, `point` (a D-1103 point) and `ft` take the next number from the counter every folder shares (`~/airaider-data/ids.json`). A clash still found after a merge is renumbered. Never stash or commit another session's files.
- **Experiments' bulk output** (`raw/`) lives once in `~/airaider-data` and each folder links to it; `rec.mjs experiment` makes the link, `rec.mjs links` (run at session start) adds the ones other folders made.
- **Game media lives in its own repo:** music masters, unit art and voice clips are in [airaider-assets](https://github.com/dolphinigle/airaider-assets), cloned once at `~/airaider/assets`; each folder links the paths in `tools/assets.txt` (gitignored) there, so the machine downloads media once. `rec.mjs links` makes the links at session start and after every pull or checkout (`tools/githooks`, on with `git config core.hooksPath tools/githooks`). New media is committed and pushed in `~/airaider/assets`; a new media folder goes into `tools/assets.txt`, `.gitignore` and that repo. The pre-commit hook refuses a code commit adding over 10 MB in one file or 50 MB in all.
- **Merge conflicts in records:** generated indexes (`decisions/README.md` and the others) take either side, then `rec.mjs index`; the D-1103 log, `findings.md` and `future-todo.md` keep both sides' lines; NOW.md is rewritten from both sides.
- **Never SendMessage a running workflow agent**: it starts a second copy.

## Who thinks, who builds (designer, 2026-11-10)
- **The coordinator (the main Claude session) only coordinates**: it holds the goal, briefs agents, checks their returns against the goal, records, merges and talks to the designer. It does not do the thinking work or the bulk implementation itself.
- **OPUS ONLY (designer, 2026-11-16, verbatim: "pls fix so this repo only uses opus, not fable.")**: every Claude session and every agent in this repo runs on Opus. Never pass `model: 'fable'`; set `model: 'opus'` explicitly on every Agent and workflow agent (agents otherwise inherit the session's model). The project's `.claude/settings.json` sets `"model": "opus"`. This replaces the 2026-11-13 tenet "fable is decision maker. Opus is executor."
- **Important and core design decisions** (a system's design or redesign, a plan with real trade-offs, balance levers and economy structure, a critique or review of a subtle result, "what should we do about X" when X changes how the game plays) go to a read-only Opus agent with a clear question and a word limit; it returns designs, rulings to recommend and test plans, never edits the repo or runs benches. Resume the same agent with SendMessage for follow-ups. **v5 decision briefs carry the PROTOTYPE banner too**: recommend core-game changes only, one number over a rule, and say why a number cannot do it when it asks for a rule. Keep decision agents for core questions only, not UI layout, mocks, copy or other detail work (the designer, 2026-11-13: "why fable for ui?").
- **Opus also does the EXECUTING and the manual work**: writing code and tests, UI mocks and screens, benches, GUI scripts, asset generation, fact-finding reads, records upkeep, merges of agreed work.
- Sonnet and Haiku stay the lab writer standing in for GPT (never judges).
- A design is the designer's ruling only when they accept it (decision records); a decision agent's output is a recommendation that Claude records as `decided-by: claude` when the designer left it to Claude, and puts to the designer when it is a core design change.

## Briefing builders: how much checking a change needs (designer-approved 2026-11-11)
Benches and golden checks are slow (E-0199: `bench --quick` is ~2 min, `--full` 1-8 x 120 ~6 min at the default --jobs 3, a cached `--baseline` under a second after its first run; the WP golden test replays 6 games, ~5 min; everything heavy shares one lock). Match the check to the change; this is a prototype (see the banner):
- **UI-only change** (screens, popups, labels, tooltips, text UI lines; no engine file touched) **must be FAST** (designer 2026-11-11: "rmb ui stuff we want fast"): target minutes, not hours. Typecheck, the affected test file only (never the full suite), and one quick look (a screenshot or one existing GUI script on your own port). **No full suite, no golden check, no bench, and do not wait on the heavy lock** for these light checks (the lock is only for the full suite, benches, the golden generator). A small UI tweak (one to three files) is done inline by the coordinator, no builder; a bigger UI build goes to one Opus builder with this fast path in the brief. Say in the return which checks you skipped.
- **Small rule change** (an engine rule, a number whose effect is obvious, a habit deletion): typecheck and the full suite. **The WP golden is opt-in** (designer 2026-11-30, D-1103 point 709: "yea make it opt in"): the suite skips it; run or regenerate it (`GOLDEN=1 npx vitest run test/wp-golden.test.ts`, `npx tsx test/wp-golden-gen.ts --write`) only when the designer or Claude asks for it, never as a builder's default. **Play-through tests are opt-in too** (designer 2026-12-12, D-1103 point 1423: "can you remove playthrough tests", "dont run it every time"): a test that plays a game through with the auto-player is `playIt` / `playDescribe` (`test/play.ts`), and the whole play-through files are left out in `vitest.config.ts`; they run only with `PLAYTHROUGH=1 npx vitest run`. A new test plays as few weeks as it needs, else it is a play-through and gated. **No bench** unless the change moves the economy (gold, wages, Prestige income, Morale gates, XP).
- **Economy or balance change** (anything that moves gold, wages, Prestige, Morale gates, XP, quest pay or the opening): **pen and paper only, no bench** (designer 2026-11-19: "THE CORE MISTAKE IS AI IS BENCHING"; 2026-11-22: "rmb no benching, all pen and paper, then once done u let me know to play and then you can bench a bit while i play"). Read balance.md section 1's "Settled rules every balancer gets wrong first" before modelling anything (the squad's week is production and gold is progress; the opening covers Lv 1-2 with gold as the cushion; the opening simulation is a paper sketch; no played runs, no rules invented to fit play; D-1103 point 654). Re-derive on `tools/balance/` (balance.md section 1), `--check` clean with every rule in `docs/design/balance.md` passing, then a fresh audit of the whole rulebook, then hand it to the designer to playtest. A little benching only while the designer plays; a run that disagrees goes back to the paper, reproduced there, never patched. (Replaces the 2026-11-13 quick-bench step.)
- Always: commit a WIP early (the machine can crash and `/tmp` is wiped), stage by name, one heavy process at a time under the shared lock (`flock /tmp/airaider-heavy.lock <command>`), no save compatibility, no polish. Fixtures that auto-play N weeks drift when the auto-player changes: build the state a test needs explicitly.

## Playtesting and the text UI
- **Every player-facing feature ships in the text UI** (`v5/src/cli/`) in the same change as the GUI. Playtest by playing the text UI (`npm run -s cli -- …`), never by simulating a UI you can't drive. If the text UI can't show something, fix the text UI.
- **Browser scripts** (Playwright, on your folder's `$AIRAIDER_TEST_PORT`) copy the header of `v5/test/gui/week.mjs`: route-abort or fulfill `/ai/` and set `localStorage['airaider.v5.ai'] = 'off'`. Vite forwards `/ai/` to the designer's live proxy on 3212, whose default is the paid model.
- **UI readability:** never rotate or skew text; check text contrast on every surface. Readability beats atmosphere.

## Machine and ports
- The machine has 4 cores and 31 GB: never run two typechecks, vitest runs, Vite builds or bench sweeps at once. `npm test` already uses one worker.
- **Never touch ports 5174/3211 (v4) or 5175/3212 (the designer's v5 game and AI proxy).** Your test servers use your folder's ports, `$AIRAIDER_TEST_PORT` and a scratch proxy on `$AIRAIDER_PROXY_PORT` (5199/5198 in folder 1, 5299/5298 in folder 2, and so on; set in `.claude/settings.local.json`). Kill them by port (`fuser -k $AIRAIDER_TEST_PORT/tcp`), never `pkill -f`.

## Git (D-0003)
`main` is the trunk. Stage files by name. Commit prefixes: `decision:` `exp:` `design:` `docs:` `v5:` `tools:`. Checkpoints are annotated tags `v5-<milestone>`. Never commit secrets, `raw/`, saves or logs. Commit when a change is done and checked.

**Several clones (D-1103 points 898, 902).** `~/airaider/1` to `~/airaider/4` are clones, one coder each, never two sessions in one folder, all on `main`, meeting on GitHub (`origin`). A new folder: `tools/setup-clone.sh <n>`.
- **"update" means `git pull --rebase`** (commit your own work first). Do it at the start of every session and whenever the designer says it.
- **Commit each finished, checked change, then at once `git pull --rebase && git push`.** End every session pushed.
- **A branch only for work that would break `main` for the others midway** (a large move, a half-built system); merge it when its checks pass.
- **Conflicts:** the record indexes are rebuilt (`rec.mjs index`), never merged by hand; anything else is resolved by reading both sides. Never force-push.

## Secrets and AI spend
- **Game AI default: `gpt-6-luna` via API (D-0124, design/ui-ai.md).** The designer also approved explicitly selected `codex-luna` (`gpt-6-luna`) and `codex-sol` (`gpt-6.1-sol`) through Codex/ChatGPT subscription login (D-0336). `OPENAI_API_KEY` lives in `.env` and `~/.airaider/openai.env` (gitignored). Never print or commit it.
- **Tests, benches and labs never spend the OpenAI key.** Default: AI off (the CLI's default). The CLI's `--ai sonnet|haiku` calls the `claude` CLI directly (on the designer's Claude account; use it only once the designer OKs it); `--ai luna` spends the OpenAI key directly, so only on the designer's word. A Vite you start on your test port still forwards `/ai/` to the designer's 3212 unless started with `AI_PROXY_PORT=$AIRAIDER_PROXY_PORT`.
- **Art and images: read [docs/design/art.md](docs/design/art.md) before any image work** (D-1103 point 1689): the finishes, the rules for every picture (background line last, magenta sprite sheets with the ink line, layout lines that separate, the size in every Codex prompt), the variety rules, and how art is made and checked (Codex subscription by default, minimal vision reads on a cheap model, one read per picture version). Merc and thrall art: [docs/design/unit-art.md](docs/design/unit-art.md). The production procedures for unattended art queues stay in D-1258, D-1259, D-1260 and `v6/tools/merc-looks/README.md`.

## Art rules (designer)

**Archiving original art (D-1269).** From any current checkout as the art machine’s owner, run `python3 tools/art-archive/archive.py list` to access the private Backblaze B2 bucket `airaider` under `airaider-art/v1/`. The tool loads the shared machine credential automatically. Never print it or request keys in chat. Use [the B2 access and restore guide](tools/art-archive/README.md) for the tested restore command and handoff steps. For completed unit-art jobs, plan from receipt-matched source PNGs, including held art. Report the cohort, count, bytes, archive status, verified manifest digest and restore evidence. Keep game-ready WebPs in `airaider-assets`. Require an authorized transfer, a private bucket and the dedicated local B2 configuration. Never use the default AWS account, expose keys, upload raw trees, or infer permission to delete local files. Before replay, restore missing originals by hash. Keep prior holds and the one-vision-call rule.

**Elite enemies have independent concepts (D-1257).** Author each elite as an entirely different concept within its enemy type and archetype, with its own visual identity and poses. Shared faction and role cues stay coherent. Adding equipment, ornaments, size or palette changes to the ordinary enemy does not satisfy this rule. The legacy elite builder reproduces earlier derived designs; review and replace those concepts before future elite draws. Existing images stay preserved until a redraw is requested.

**Unit art** (merc and thrall concepts, splashes, faces, sprite sheets, appeal, thrall restraints, variety, the regeneration): [docs/design/unit-art.md](docs/design/unit-art.md). **The unit table is made first, designed by the AI to the approved distribution (code rolls nothing, only counts); the in-game art creation rules are derived from the finished table, never the reverse (D-1103 points 1749 to 1753).** The rules for every picture: [docs/design/art.md](docs/design/art.md).

## Layout
- `docs/`: vision, NOW, decisions, design, findings, reference, archive
- `experiments/`: one folder per test
- `v5/`: the game (TypeScript; engine in `src/engine`, text UI in `src/cli`, GUI in `src/web`, AI proxy in `server/`). How to play: `v5/PLAY.md`.
- Read `v5/ARCHITECTURE.md` before changing structure. The engine is pure; all tunables live in `v5/src/engine/params.ts`, citing decisions. Generated content tables in `src/engine/data/*.json` come from the docs via `npm run port-data`; hand-written lists live in `data/content.ts`.
- `tools/rec.mjs`: the records tool · `tools/githooks/`: pre-commit
- `v4/`: the v4 prototype (done, frozen; reference for "how v4 did it")
