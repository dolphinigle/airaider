# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v4, **the build** (from 2026-10-24). The brainstorm phase (2026-10-19 to 2026-10-24) is closed and frozen at tag `v4-design-baseline` (D-0198).

**Goal:** test whether the game is fun, and work it into a vibe-coded game; if it succeeds, planning the real game starts (D-0198). Claude implements from [design/](design/README.md); the designer plays and rules.

**Start here:** [design/v4-scope.md](design/v4-scope.md): what v4 builds, what it leaves out, what it owes, what's open, and the log of changes since the baseline.

## Next: build v4 in `v4/`

Claude's plan; each step ends playable as text and playtested by playing.
1. **Fight engine:** port the abilities (E-0007 `baseline.mjs` through E-0017 `migration.md`) and the foes (E-0012), then fights with statuses (design/statuses.md), a text fight screen, and Claude's own play.
2. **Quest loop:** board, quest line, checks, rewards, retreat, Death's Door and injuries.
3. **The week and the base:** merc actions, buildings, recruiting, level ups, Forge, Mine, Merchant, Prestige and deeds.
4. **AI text:** quest cards, run lines, recruit flavor on `gpt-6-luna`; the recruit-skill switch (AI-picked vs engine-picked, v4-scope owed item 1).
5. **The designer plays;** a balance pass from play (v4-scope owed item 2); checkpoint tag `v4-playable`.

Rulings made during the build: a decision from D-0199 on, plus a line in v4-scope's "Changed during v4".

## Waiting on the designer

- **Four old proposed decisions**, all overtaken by later rulings. Claude's recommendation for each:
  - D-0054 (time pressure through quest deadlines): accept, since D-0122's expiry is it;
  - D-0055 (the core loop): accept, since design/ is built on it;
  - D-0025 (battle skills are bases plus engine-priced modifiers): accept, since E-0007 uses it;
  - D-0043 (fight sprites): leave out of v4; keep it proposed for the real game.
- **Blood skills** (designer, 2026-10-23): Beast Blood and Ancient Blood, offered only to their races and to shapeshifters. Claude split the idea into two skills and E-0007 drafted both, so the roster would be 31. Confirm, and D-0099 gets superseded.
- **Status flags** from E-0017 `migration.md`: abilities whose old identity depended on a removed rule (listed there with fixes).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every new idea against it. Its Open list is v4's question list.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds); E-0017 `sim.mjs` (stack resistances).
- **v3** is playable at `../airaider-v3` (tag `v3-final`); never reused except through a v4 decision with `sources:`.
