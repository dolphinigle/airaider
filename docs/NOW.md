# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v4, **the build** (from 2026-10-24). The brainstorm phase (2026-10-19 to 2026-10-24) is closed and frozen at tag `v4-design-baseline` (D-0198 → D-0202).

**Goal:** test whether the game is fun, and work it into a vibe-coded game; if it succeeds, planning the real game starts (D-0198). **One engine, two UIs** (D-0201): a GUI for the designer, a fast text UI for Claude's playtests, same engine. Claude implements from [design/](design/README.md); the designer plays and rules.

**Start here:** [design/v4-scope.md](design/v4-scope.md): what v4 builds, what it leaves out, what it owes, what's open, and the log of changes since the baseline.

## Next: build v4 in `v4/`

Claude's plan; each step ends playable as text and playtested by playing.
0. **Engine and UI split** (D-0201): the engine takes commands and returns state and events; the text UI and the GUI only render and send commands. Generate the placeholder fight sprites once (D-0199).
1. **Fight engine:** port the abilities (E-0007 `baseline.mjs` through E-0017 `migration.md`) and the foes (E-0012), then fights with statuses (design/statuses.md), a text fight screen, and Claude's own play.
2. **Quest loop:** board, quest line, checks, rewards, retreat, Death's Door and injuries.
3. **The week and the base:** merc actions, buildings, recruiting, level ups, Forge, Mine, Merchant, Prestige and deeds.
4. **AI text:** quest cards, run lines, recruit flavor on `gpt-6-luna`; the recruit-skill switch (AI-picked vs engine-picked, v4-scope owed item 1).
5. **The designer plays;** a balance pass from play (v4-scope owed item 2); checkpoint tag `v4-playable`.

Rulings made during the build: a new decision, plus a line in v4-scope's "Changed during v4".

## Waiting on the designer

- **Three old proposed decisions**, overtaken by later rulings. Claude's recommendation for each:
  - D-0054 (time pressure through quest deadlines): accept, since D-0122's expiry is it;
  - D-0055 (the core loop): accept, since design/ is built on it;
  - D-0025 (battle skills are bases plus engine-priced modifiers): accept, since E-0007 uses it.
- **Claude's calls worth a look** (all defaults until you rule otherwise):
  - may a merc **swap ranks with an adjacent ally as its turn** (Darkest Dungeon's move)? Today a turn is an ability or a pass (D-0203);
  - reaching 0 HP while already holding 3 injuries kills (D-0203);
  - Stealth ends when the holder deals damage; token land chance is 100% on merc cards, 60% on foe cards (D-0204);
  - names: the foe mod Warded clashes with the Ward token (proposed: Spellproof); new tokens Empowered, Lingering, Echo and states Leech, Steeled, Frostguard, Vengeful came from porting the abilities (D-0204, E-0017 `migration.md`).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every new idea against it. Its Open list is v4's question list.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds); E-0017 `sim.mjs` (stack resistances).
- **v3** is playable at `../airaider-v3` (tag `v3-final`); never reused except through a v4 decision with `sources:`.
