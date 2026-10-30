# Now

> The status board. Rewrite it at the end of every working session. History lives in git, decisions and experiments, not here.

**Phase:** prototype v5, **design** (from 2026-10-30). v4 is done: code frozen at tag `v4-final`, playable in `v4/`; its spec is in [archive/v4/design/](archive/v4/design/README.md) (D-0290).

**Vision:** a turn-based RimWorld, with Song of Syx balancing principles, autobattler combat (Loop Hero-like) and skill checks ([vision.md](vision.md), D-0290). The ideas so far: [D-0289](decisions/D-0289-v5-prototype-loop-hero-style-autobattles-for-squad-picking-p.md).

**Final goal: Steam Early Access** ([grand-plan.md](grand-plan.md)).

## Next: verify the v5 core loop

The design order (D-0289): **core game → combat → build v5**. The AI game master comes later; the core must be fun without AI. The core so far lives in **D-0289** (the loop, quests, pitch, tickets, gear) and **D-0291** (the base, Comfort, levels, work skills, roster).

**The pitch that guides the design:** "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." The itch is squad building by **finding better recruits** (stars), in one 100+ hour game.

**The spine:** level ← Comfort (weekly upkeep) ← new buildings ← gold and quest-only drops ← harder quests ← level.

**Loop verified on paper twice** (E-0025, E-0026): the early game holds; Comfort's per-merc breakdown points the way without a "you need X"; room tastes make relic hunting personal. Rulings since are in D-0289 (Path of Exile for relics and forging, RNG-only crafting, reward ticking, v4 rarity increasers) and D-0291 (Comfort from several sources, rooms filled with relics and captives, AI room tastes, the player dismisses, gold only from quest goods, a decent relic sell rate, farmables trade for each other).

**Still open in the core:**
1. Buildings cost gold as well as materials? (E-0026: otherwise quest-only gold never bites.)
2. Each tier's building costs its own material, so its first batch comes from a quest? Reward ticking early, or one material quest on every board until then?
3. Late idle mercs (9 of 12 a week): a second quest slot, or mercs on skilled work while captives do labor.
4. The Comfort sources list, stretched so Lv 20 is monumental over 100+ hours; a small relic-trait vocabulary for tastes.
5. Recruiting: how star odds rise, catch-up for new recruits. Captive rerolls.
6. Unmet needs: how long before a merc leaves; what negative gold blocks; shared upkeep failures that don't cascade.

## Waiting on the designer

- **D-0289, D-0291** (proposed): the v5 core so far.
- v4's still-proposed records (D-0286, D-0287, D-0288) close with v4 unless v5 brings them back (D-0290).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
