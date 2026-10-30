# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **design** (from 2026-10-30). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). The ideas so far: [D-0289](decisions/D-0289-v5-prototype-loop-hero-style-autobattles-for-squad-picking-p.md).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Next: v5 key concepts

The designer's order (D-0289): the core loop first, then combat, checked early. The main work is the non-combat part (D-0290). The concept areas, roughly in order:
1. **The week:** assign → quest → base report → base actions → repeat.
2. **The base:** the grid, jobs, buildings, upkeep (Song of Syx: home jobs maintain and build).
3. **The economy:** wealth, what home makes vs what only quests bring.
4. **Mercs:** Power, traits, combat and work skills, stars, needs (the bedroom).
5. **Quests:** a board of three, a mini roguelite of battles, checks and choices, rewards.
6. **Combat:** the autobattle, 2 skills, cooldowns, impactful mods, damage types.
7. **Captives and relics.**

Each area ends as decisions, then a page in [design/](design/README.md).

## Waiting on the designer

- **D-0289** (proposed): the v5 ideas so far.
- v4's still-proposed records (D-0286 kits, D-0287 sprite poses, D-0288 quest teasers) close with v4 unless v5 brings them back (D-0290).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
