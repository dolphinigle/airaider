# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **design** (from 2026-10-30). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). The ideas so far: [D-0289](decisions/D-0289-v5-prototype-loop-hero-style-autobattles-for-squad-picking-p.md).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Next: verify the v5 core loop

The design order (D-0289): **core game → combat → build v5**. The AI game master comes later; the core must be fun without AI. The core so far lives in **D-0289** (the loop, quests, pitch, tickets, gear) and **D-0291** (the base, Comfort, levels, work skills, roster).

**The pitch that guides the design:** "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by **finding better recruits** (stars), in one 100+ hour game.

**The spine:** level ← Comfort (weekly upkeep) ← new buildings ← gold and quest-only drops ← harder quests ← level.

**Next step (designer, 2026-10-30): verify the core gameplay loop.** Still open in the core:
1. Resources and the Comfort ladder, stretched so Lv 20 is monumental over 100+ hours.
2. Recruiting: how star odds rise, the cost of merc capacity (10–15 mercs, 10–15 captives at the end), catch-up for new recruits.
3. Captives: where they come from, how they differ from mercs.
4. Unmet needs: how long before a merc leaves; what negative gold does.

## Waiting on the designer

- **D-0289, D-0291** (proposed): the v5 core so far.
- v4's still-proposed records (D-0286, D-0287, D-0288) close with v4 unless v5 brings them back (D-0290).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
