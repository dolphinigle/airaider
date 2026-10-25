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
4. ✅ **AI text:** quest cards, run lines, foe names and flavor picks, recruits, materials, kits on `gpt-6-luna` through a local proxy; offline fallback text; the recruit-skill switch built (AI picks are the default; side-by-side in `v4/test/recruit-switch.md`).
5. ✅ A balance pass on Claude's working numbers (`v4/test/balance/report.md`) and a first-time-player GUI review; tag **`v4-playable`**.
6. **Now: the designer plays** (`cd v4 && npm run gui`, or `npm run gui:lan` to play from another PC on the network at http://<this machine>:5174). Changes made from their play so far (2026-10-25): Sonnet as a second AI text provider (D-0211); ability details and range estimates (D-0212 → D-0214); merc HP grows with level and CON (D-0213), foe hits at the level's expected CON (D-0217); Move Ally without its attack rider (D-0215); material pulls at the Mine (D-0216); attributes shown on skills and abilities (D-0218); ability mods shown (D-0219). Next: keep taking the designer's play notes; then a balance pass from their play (owed item 2) once the open numbers below are ruled.
- **Claude's test servers use port 5199**; never start, stop or kill anything on 5174 or 3211 while the designer may be playing.

Rulings made during the build: a new decision, plus a line in v4-scope's "Changed during v4". Build playtests: E-0018.

## Waiting on the designer

**Play v4** (`cd v4 && npm install && npm run gui`, http://localhost:5174). Then these, none blocking; evidence in E-0018, `v4/test/playtest-step2-3.md` and `v4/test/balance/report.md` (P1–P6):
1. **Long quests can't be won** (a decent auto-player wins ~10–13%): the boss comes after 5–6 fights with no HP back. Boss HP 1.5 → 1 pack (D-0117), a Long line one hallway shorter, or a rest at the `???` node? (P1)
2. **Fights are short** (hallway 3.2 rounds, room 3.2, boss 3.7). Foe HP ×1.25 with foe hit 0.22 → 0.18 gives 3.8 / 4.1 / 5.0 rounds at the same win rates. (P2)
3. **First level up at low INT:** 37% of Lv 1 mercs end their first on-level win at 91–97/100 XP. Make the first quest always enough? (P3)
4. **A roster of 8 is out of reach:** gold, not beds, caps it near 5 (income 36–50 gold a week vs a 40-gold ticket plus a 31–85 hire). Cheaper hires or better Short pay? (P4)
5. **Retreat (+20 stress) is now the biggest stress source** (11 a week across the roster after the balance pass). +15 or +10? (P5)
6. **Brutes are nearly gone** from packs at the new pack budget (1%, was 15%); Shorts carry no foe mods. Lower the Brute's threat price, or give rooms more budget? (P6)
7. **Medium dips at Lv 9–10** (bench 49–40% vs 62–64% at Lv 1–8) though hits-to-down is flat (D-0217): foe HP's +1.5% a level (D-0115 → D-0178) outgrows merc damage at the top, so hallways run longer. Lower or drop the slope? (P8)
8. Should the quest preview show each check's pass and fail outcome before departure?
9. Should the board's bottom quest ignore a fresh Lv 1 recruit (about one board slot in five sits 3+ levels under the main squad, so Beneath me hits everyone)?
10. Recruit skills: keep AI-picked (more coherent with background) or engine-picked?

Names stay working until renamed: tokens Empowered, Lingering, Echo, Grievous; states Leech, Steeled, Frostguard, Vengeful; the D-0206 foe mods.

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every new idea against it. Its Open list is v4's question list.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **Reference sims:** E-0003 `partysim2.mjs`, `skills-mock2/`; E-0004 `halfstar.mjs` (rarity odds); E-0017 `sim.mjs` (stack resistances).
- **v3** is playable at `../airaider-v3` (tag `v3-final`); never reused except through a v4 decision with `sources:`.
