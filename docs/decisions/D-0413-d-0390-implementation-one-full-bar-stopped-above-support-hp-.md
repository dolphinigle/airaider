---
id: D-0413
title: D-0390 implementation: one full bar, stopped above support, HP follows the working level, backed-up clamp migration
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # implementation of D-0390, which is the designer's ruling
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Job 2 of the overnight run builds D-0390 (the XP bar holds one level of overflow, for real level and every skill; support gates levelling; D-0389's "cap 5, real 6" is void). D-0390 leaves some readings open; these are the implementation choices, none of them design rulings. Before this, merc XP banked without limit and only skill XP held one bar.

## Decision

1. **"One level of overflow" is one full bar for the next level.** The merc's XP and each skill's XP stop at the XP the next level needs (`P.roster.xpBank` = 1 level's worth, so the cap is `xpToNext(level) × xpBank`). XP offered beyond that in a week is not kept; the week's event line says how much. The click leaves the bar empty (nothing carries). This costs a little at the first levels, where a week's XP can pass a 20 XP bar (the bench: mean level at week 10 is 2.3 against 2.9 before; later weeks match).
2. **Support is Morale (a captive's Terror) read live**: the highest level L with `morale >= forLevel[L]` (`supportLevel`), the same comparison as the click.
3. **A merc whose real level is above its support is frozen**: no merc XP and no skill XP accrues for it, and the XP already held stays. A skill's top is `min(merc level, support)`: skills below it still level on their own; a skill at its top holds one bar; a skill above support gains nothing. At each week's XP step every skill settles, so a bar that waited for Morale levels as soon as support catches up.
4. **HP follows the working level** `min(real level, moraleLevel)` (mercs.md line 32; D-0390: "effective level (HP, usable skill) follows support"). Wage stays on the real level. The auto-player's Power ratio uses the same HP. HP is refilled at the start of each week so it follows the new Morale. The quest board's squad sizing and level scaling still read the real level (kept as before, to leave the balance alone).
5. **The bar's state is an engine read** (`xpBar(m)`: xp, need, full, frozen, blocked, support, why; `skillBar(m, skill)`) shown by the CLI merc line and card (`FULL, HELD` / `STOPPED` / `LEVEL UP`) and the GUI merc card (chips on the XP row and the skill rows). History `xpBlocked` counts bars that are blocked (full and the click short of Morale, or frozen).
6. **Migration**: a save whose merc or skill XP is above one full bar is cut to one full bar (`clampXp`, in `upgradeSave`). `migrationNotes(raw, save)` lists what it will change (the Performance rename, and each cut bar with before and after); the loaders back the file up first (CLI `<save>.bak-<n>`, GUI `localStorage` key `airaider.v5.save.bak-<n>`) and show the notes (CLI stderr; the GUI start screen). Nothing is dropped without the backup.

## Consequences

- Params: `P.roster.xpBank`. Code: roster (`xpBar`, `skillBar`, `supportLevel`, `workingLevel`, `gainSkillXp`, `weeklyXp`, `maxHp`, `newWeekRoster`), migrate.ts, index.ts `upgradeSave`, CLI main.ts loader, GUI App.tsx/shell.tsx. Tests: test/xp.test.ts, and M2/M3/M4/M5 in test/roster.test.ts.
- design/mercs.md and training.md now say the rule is built. The Training Ground rework (D-0405) reuses `gainSkillXp` and `xpRoom`, so its pace feeds the same bars.
- Open for the designer, only if the early slowdown matters: whether the first levels (a 20 XP bar against 30 to 45 XP weeks) should keep their excess. Not asked; the rule is as D-0390 states it.
