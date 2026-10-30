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

**The driver:** levels early, then Prestige, feeding each other; the research tree is where the player chooses how to grow, and watching Prestige grow is part of the itch (D-0292).

**The core design is done (2026-10-30), pending the designer's acceptance:** D-0289 (loop, quests, pitch, tickets, Path of Exile, reward ticking), D-0291 (base, Comfort, levels, work skills, roster, gold, upgrade trees), D-0292 (Prestige). Paper-tested in E-0025, E-0026.

**Pen-and-paper test done (E-0027, 28 weeks with real dice):** quest weeks are fun (squad picked by foe type), the relic's three uses are the best decision, and the systems alone made stories (a wound one Prestige short of a cure; a hired doctor saving the star). Not working: gold piles with nothing to buy (wood gates), resource weeks have no decisions, skill checks fail quests at random, retreat forfeits everything, the recruit gacha gave nothing better than the starters in 28 weeks, and Prestige sat flat. **Replayed with the proposals (E-0028, 21 weeks):** day labor, a retreat share and small Prestige sources fix gold, retreat and Prestige pacing (now in D-0289, D-0291, D-0292). Captive slots are as limited as merc slots (designer). **The core design is solid (2026-10-30)**; what's left is balance and details.

**Then:** the designer accepts D-0289, D-0291, D-0292 → write the v5 pages in `docs/design/` → the smaller decisions below → build v5.

**The core holds for long sessions** (designer, 2026-10-30): at ~15 minutes a week, 60 hours is ~240 weeks (D-0289).

**Next: the smaller decisions, one at a time** (Claude's order, each a short proposed decision for the designer; numbers are balance and come last):
1. **The Comfort ladder:** its steps and what each adds. Each step should bring new needs (Anno-style tiers) against the mid-game plateau. It sets the building list.
2. **The v5 building list** and **each building's upgrade tree** (custom per building, worker slots), with day labor's home.
3. **The research tree:** v5's options, their order and how they branch (Kitchen vs Gardens); the Prestige sources.
4. **Work:** the list of universal and trained skills; what the talent star does beyond the cap.
5. **Captives:** slots (as scarce as mercs), labor vs servant vs sell; whether a captive can be rerolled.
6. **Relics:** the trait vocabulary (10–15) that room tastes draw on; where a relic can go.
7. **Recruiting:** where tickets come from, the rarity increasers, dismissing, the training building.
8. **Quests:** the event types, the checks, the branches, the retreat share, reward kinds and ticking; how much a quest shows.
9. **Unmet needs:** how long until a merc leaves; what negative gold blocks.
10. **The Prestige spiral guard:** Prestige buildings don't lose Prestige to a shortfall.
11. **Combat** (its own pass, with squad size), then **gear** (v4 kits with work mods).
12. **Balance:** check odds, ticket supply, slot counts, costs; numbers stretched so Lv 20 is monumental over ~240+ weeks.

**After v5:** the AI game master; AI-chosen materials (reskins); evolving stories; relationships between mercs.

## Waiting on the designer

- **D-0289, D-0291, D-0292** (proposed): the v5 core design. D-0289's combat is all draft (designer, 2026-10-30). The core is solid: ready to accept, including Claude's additions from E-0027 and E-0028 (day labor, a retreat share, many small Prestige sources with a move preview) (gold→bulk outlet, answerable checks, partial-reward retreat, early rarity increaser, many small Prestige sources with a shortfall preview, resource-week choices, monthly captives).
- v4's still-proposed records (D-0286, D-0287, D-0288) close with v4 unless v5 brings them back (D-0290).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
