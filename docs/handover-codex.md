# Handover to Codex (2026-11-04)

Claude Code ran this project up to here. This page is what the next agent needs on day one. The rules are in [../AGENTS.md](../AGENTS.md); the live status board is [NOW.md](NOW.md), and it stays the source of truth after this page goes stale.

## 1. The job
The v5 prototype is built and playable (tag `v5-playable`). **The designer plays it and reports. Your job is to balance it and implement what the playtests ask for**, recording as you go. Final goal: Steam Early Access ([grand-plan.md](grand-plan.md)). Read [vision.md](vision.md) once for the game's itch: squad building by finding better recruits.

## 2. First hour
1. `node tools/rec.mjs session`: prints NOW.md and the lessons ledger (Claude's SessionStart hook did this; Codex has to run it by hand).
2. `git config core.hooksPath tools/githooks` (the pre-commit hook runs `rec.mjs check`).
3. `cd v5 && npm install`, then:
   - `npm test`: vitest (296 tests at handover, about 2 minutes, one worker). `npm run typecheck`.
   - `npm run -s cli -- new --seed 7`, then `npm run -s cli -- show`, `npm run -s cli -- do 1`: the text UI. `npm run -s cli -- help` lists every command. AI is off by default.
   - `npm run -s cli -- bench --seeds 12 --weeks 240`: the balance bench (offline; run one at a time).
   - The GUI is for the designer: `npm run gui` serves http://localhost:5175 with the AI proxy on 3212. **Don't run it, and don't touch 5175/3212**; your servers use 5199 (`npx vite --port 5199`; see AGENTS.md on browser scripts).
4. Skim [docs/README.md](README.md) (where records go) and `.claude/skills/records/SKILL.md` (how to record).

## 3. The code (v5/)
- `src/engine/`: the pure game engine (D-0208: it builds AI requests with fallbacks and validates replies; the transport lives outside). `params.ts` holds **every tunable** as one object, each citing its decision; never inline a number in code. Content tables are in `src/engine/data/*.json`.
- `src/cli/`: the text UI (`main.ts`, `screens/`), the auto-player (`policy.ts`), the bench (`bench.ts`) and the odds calibration (`calib.ts`).
- `src/web/`: the GUI (15 screens, D-0320). `src/ai/` + `server/main.ts`: the AI layer and the local proxy (Luna via the OpenAI key; Sonnet/Haiku via the `claude` CLI).
- **`v5/ARCHITECTURE.md`** is the module contract (layers, the pure engine, where tunables and data live). Read it before changing structure.
- `test/`: unit and system tests; `balance-r5…r8b.test.ts` pin earlier balance rounds' fixes; `test/gui/*.mjs` are Playwright scripts (week, retreat, screens, art, ailog); `test/prompts/` holds rendered AI prompts.
- `public/img/`: building sheets and the unit art (cut by `scripts/cut-unit-sheets.py` from E-0041's `raw/set`, which exists only on this machine).

## 4. Balancing: how it has been done
- **Principles and metrics:** [design/balance.md](design/balance.md) §1 (D-0321) and §2. Balance is measured by progress, not a schedule: no week without progress, the gap to the next goal, and XP, Morale and Prestige in step.
- **One round =** one experiment (`node tools/rec.mjs experiment "v5 balance round N: …"`), with the bench before and after, the lines that fail, the changes (in `params.ts` or engine rules), and a findings bullet. Earlier rounds: E-0039, E-0042 to E-0045. The round table is in NOW.md "How far the balancer has gone".
- **Levers:** `cli bench --set k=v` (any `params.ts` path, e.g. `--set quest.goodsDiscount=0.4`), `cli calib` (shown odds against real runs), `cli curve` (the board's odds by week, squad size and difficulty).
- **Playtests:** besides the bench, a fresh agent plays 40 weeks by hand in the text UI and scores "good for the designer to play" out of 10 (the bar since E-0043 is 7/10, its reading of D-0323's "good and hard"; round 8 scored 7 and 7). The template is E-0042's and E-0043's README (setup, the scoring line, top problems, bugs fixed with tests). Run it as a fresh Codex session with no context, briefed only with that template and the seed: a reader with no context finds what the bench can't (confusing screens, dead choices). Save to `v5/saves/playN.json`; bulk logs to the experiment's `raw/`.
- **The auto-player is part of the bench:** when the rules change, check `policy.ts` still plays them sensibly before trusting the numbers.

## 5. The queue
1. **Balance round 11: weak-only mercs as fighters.** E-0045 found the auto-player never fields a merc whose two abilities are both D-0331's weak ones, so openings with one real fighter crawl (seed 4's 19-week pile).
   - Real fighters go first **on purpose** in two places that must stay in step: the engine's `boardSquad` (`src/engine/quest/board.ts:59`), which sets the squad the board's odds are built on, and the auto-player (`src/cli/policy.ts`: `fitFighters` and every other `m.battle.length` filter, lines ~90, 95 `fighterShort`, 161, 168, 329, 503, 539, 669), plus the bench's fighter stats (`src/cli/bench.ts` ~162).
   - The likely fix: rank everyone by `power()` (`src/engine/fight/index.ts:73`, which already counts weak abilities at their half power), so a weak-only merc fills a seat a real fighter can't. Change board, policy and bench together and rewrite the comment above `fitFighters`. It is an engine and auto-player choice (`decided-by: codex`), unless it changes what the player sees on "Fill the squad" in a way the designer would notice; then show it first.
   - Then **re-bench with D-0331 to D-0334 in** (founder 4★, weak abilities, battle attributes, Berserk, INT on work skills).
2. **After that re-bench:** restore `test/balance-r7.test.ts` "check skills vary" to its old bar: at least 3 skills, the top one under 50% (it was loosened to 2 and 60% until the re-bench; the comment says why).
3. **The designer's playtest feedback**, as it comes. The loop:
   - Reproduce it in the text UI (a seed and a week), and cross-check findings.md and the decisions.
   - A number or engine fix is yours: change, test, record, commit.
   - A change to what the game does is a *proposed* decision for the designer; once accepted, update `docs/design/`, the code, the text UI and the tests in one commit.
4. **Open balance problems** (ranked, from E-0043 and E-0044; detail in NOW.md): the board flips between sure and hopeless on foes' Weak/Resist; squad order outweighs who goes, unhinted; injuries outpace one Doctor; rooms and planks limit the mid-game while gold and Prestige pile up from week ~20–32; late tier-4 gold costs; premium tickets unmeasured; Strangers pile up.

## 6. Unit art (parked)
- The 384 unit sheets are **placeholders** at gpt-image-2 low (designer: "the image themself is fine, they're placeholders"). The designer's plan: "later we get 200$ worth of api credits from openai and we'll redo them all in medium/high".
- The lasting work is E-0041's approved table `table/redo-v2.json` (body type, archetype and twist, clothing and variant, and fur, for each race, gender and skill) and the specs in `specs/`. The redo regenerates from them with E-0041's `set.mjs` (quality is hard-coded `'low'` in its request; **price the batch, and wait for the designer's go**). Recurring failures to fix in the specs first are in E-0041's README (end) and findings.md.

## 7. What changes from Claude Code
- **Hooks:** Claude ran `rec.mjs session` at start and `rec.mjs stop-hook` at the end automatically. Run `session` yourself, and `check` before ending; the git pre-commit hook still runs.
- **Memory:** Claude's private memory (working preferences the designer gave over months) is folded into AGENTS.md. `CLAUDE.md` stays for Claude Code.
- **Pages:** the claude.ai artifact links in NOW.md (digest, UI mock, abilities, dashboards) are Claude-account pages. Their sources are in the repo (`docs/*.html` and experiment folders); edit the repo copy and give the designer the local file.
- **Records:** Claude's decisions say `decided-by: claude`; yours say `decided-by: codex` (`rec.mjs` and the template accept both).
- **AI stand-ins:** Claude ran game-AI labs on Haiku or Sonnet so the OpenAI key was never spent. The CLI's `--ai sonnet|haiku` still works through the `claude` CLI, but on the designer's Claude account. Until the designer answers §8, run with AI off.

## 8. Open questions for the designer
- Which game-AI stand-in should Codex use for labs: AI off, Claude via the `claude` CLI, or a budget on the OpenAI key?
