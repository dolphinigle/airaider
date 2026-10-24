# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v4, **the build** (from 2026-10-24). The brainstorm phase (2026-10-19 to 2026-10-24) is closed and frozen at tag `v4-design-baseline` (D-0198 → D-0202).

**Goal:** test whether the game is fun, and work it into a vibe-coded game; if it succeeds, planning the real game starts (D-0198). **One engine, two UIs** (D-0201): a GUI for the designer, a fast text UI for Claude's playtests, same engine. Claude implements from [design/](design/README.md); the designer plays and rules.

**Start here:** [design/v4-scope.md](design/v4-scope.md): what v4 builds, what it leaves out, what it owes, what's open, and the log of changes since the baseline.

## Next: build v4 in `v4/`

Claude's plan; each step ends playable as text and playtested by playing. How to run, working calls and status: `v4/NOTES.md`; the build contract: `v4/ARCHITECTURE.md` (D-0208).
0. ✅ **Engine and UI split** (D-0201, D-0208): pure TypeScript engine (`step` + `choices`), a text CLI, a React GUI. Placeholder sprites in three poses (D-0199 → D-0210), on `gpt-image-1.5` medium (D-0209).
1. ✅ **Fight engine:** 267 abilities, foes, D-0206 mods, packs, bosses, statuses, Death's Door; Darkest Dungeon-style fight screen.
2. ✅ **Quest loop:** board, reserve, quest lines, checks, rewards, retreat, wipe, XP.
3. ✅ **The week and the base:** nine buildings, week actions, Training Hall, recruiting, Forge, Mine, Merchant, Prestige and deeds; town, board, road and shop screens.
4. **AI text** (building): quest cards, run lines, recruits, materials, kits on `gpt-6-luna`; the recruit-skill switch (v4-scope owed item 1).
5. **The designer plays;** a balance pass from play (v4-scope owed item 2); checkpoint tag `v4-playable`.

Rulings made during the build: a new decision, plus a line in v4-scope's "Changed during v4". Build playtests: E-0018.

## Waiting on the designer

Questions from the build playtests (E-0018; details in `v4/test/playtest-step2-3.md`), none blocking:
1. Should the quest preview show each check's pass and fail outcome before departure?
2. Medium and Long rooms play as a retreat-or-die gate (no HP between nodes, small heals, Death's Door with Bleed or Poison nearly fatal). Intended, or should something give?
3. Should the first quest's XP reach the first level up even for a low-INT merc (today 81–97/100)?
4. Should the board's bottom quest ignore a fresh Lv 1 recruit far below the rest (Beneath me makes it unplayable for the others)?
5. Foe stars come from the threat budget, so a 1★ quest can hold a 5★ foe with three mods. Intended?
6. Barracks start at 6 beds while squads of 4 come at Tier III: start at 8, or squads of 4 later?
7. Stress outruns recovery (rest −8, Tavern 0.25 P): mercs sit at 90–100 stress by weeks 8–12. The fix touches your numbers (rest, Tavern) or Claude's working stress sizes (D-0163); see the balance pass.

Names stay working until renamed: tokens Empowered, Lingering, Echo, Grievous; states Leech, Steeled, Frostguard, Vengeful; the D-0206 foe mods.

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every new idea against it. Its Open list is v4's question list.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds); E-0017 `sim.mjs` (stack resistances).
- **v3** is playable at `../airaider-v3` (tag `v3-final`); never reused except through a v4 decision with `sources:`.
