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

**Next: the smaller decisions, one at a time**, most important first (designer's order for 1–2, 2026-10-30; each a short proposed decision for the designer):
1. **Combat** (in progress, D-0293): basics recorded (two locked core abilities with mods (passives dropped: traits instead), cooldowns with a global queue, no auto-attack, rare healing, damage types, dodge only, squads 1→2→3; ability level scales damage, fights are Power checks and hard quests need the foes' traits answered; stats fixed at recruitment; the goal is to reward a wide roster). Ability mods in progress (D-0294): 3–4 abilities a skill, the AI picks 1 of 3; one mod count by star, about +10% each, at most 5 (5 extremely rare); categories conversion (damage type only; no damage over time), pure damage (Leech too), one answer per quest enemy archetype. Battle mods (D-0295): the foes' archetypes a fight picks (Swarm, Single target, Evasive, Thorns, Regenerating, Boss, Weak/Resistant/Immune to each type), each with its answer. First mod list saved in D-0294 (mods are themes: a much weaker version of one, or a conversion between themes; it may grow). Battle skill archetypes ruled (D-0296): v4's 8 weapons and 5 magics, Animal Companion; damage types Physical, Fire, Frost, Lightning, Chaos. One ability per skill drafted (D-0296); tokens for buffs and debuffs (Weak 15%, Weak+ 30%, Strength +15%), skill passives, front-to-back targeting, player-set squad order; random targeting is a priced drawback and answers Single target; Evasive cuts the next hit by 75% (Foresight merged in). **Sim done (E-0029): the Power model works**: a fight is one Power check, and the right answer is a 10–40% Power discount (an immunity is the only hard gate). Its balance issues (uneven battle mods, area in 3-foe fights, Thorns, Boss) are parked for the balance pass. Brute force is bounded (optimizing is worth 4–6 levels, mostly by stacking defense) but flat across levels; **the designer wants a ramp: wrong types fine at levels 1–3, right types, gear and decent mods needed at 18 (D-0297, proposed: battle mods don't ramp; skill level is the main lever, the extras come from gear, Comfort and rooms; foes grow by a tuned table; target spread: best normal squad ~1 level, stupid-optimized 2–3, which a level of about +20% damage and HP gives; the table is balance, no rerun)**. **The combat test is done; the system is good enough** (designer). **3 abilities per skill drafted** (D-0296, for the designer's review). Tokens are enough for now; support skills, cut skills, battle mod counts, generic threats and squad growth are skipped; Boss is a climax, not a threat with an answer. **Combat isn't v5's main focus**: after the review, on to item 2..
2. **Mercs, captives and relics:** **the merc card is done (D-0298, proposed)**: level and Morale (Comfort renamed) with a level-up click gated by Morale; the merc star nudges skill stars (a tilted distribution, tested in E-0030); 0/1/2 battle skills at 50/10/40% (2 of 3 starters fight); one AI pick from one deal plus one random skill; 14 battle, 4 common (Nature, Athletics, Construction, Mining) and 14 specific skills, each with an attribute and a minimum star; star caps 4 a star + 1; XP −80% then −98% past the cap; five roleplay attributes (v4's bell curve); traits with no visible star: race, gender, background (AI-reskinned, no effect), body (attribute shifts), personality (all ten attribute pairs, plus Temperate/Greedy, Diligent/Lazy and the Mood spectrum), injury (−4 to an attribute). Incapable and renown after v5. **Next: captives and relics (D-0299, proposed)**: captives are mercs that can't quest (they level, captive-only slots, sellable); relics follow Path of Exile with a static level, graded qualities (like skills) and binary traits (what a relic is, where it goes). Since ruled: captives level by work, with Terror in place of Morale; merc-only, captive-only and either slots; relics are a level, a Type (their only trait) and graded qualities (Styles included, some Type-specific), with no mods or effects; a relic slot requires Types and wants qualities, and matches raise the room's rating, which drives what the room does. **Relic qualities in progress (D-0299, E-0031):** a relic has a star (it tilts quality stars, like a merc's), a level (it only caps those stars), a Type, Craftsmanship (always there, star-rolled), and qualities picked like merc skills (AI pick from a deal plus one random): Element ("Enchanted: Fire"), 11 Styles (named for the look, linked to races; stars mean beauty), skill qualities ("Skill: Doctor"; the engine decides which skills a Type rolls), Ornate, Enchanted. A slot requires Types; a room's wants apply to every slot (bedroom from the merc: Style + AI pick + random; work rooms: their skill + theme Style). At most one skill quality per relic. **Furniture done** (0–1 of the 18 non-battle skills). **Tool done** (exactly one skill, no Type-specific qualities). Relics have a subtype (the seed; slots never require one, a want is a bonus); Trophy is a Decor subtype. Furniture subtypes done (Bed, Seat, Table, Storage, Workbench, Light); Tool has none. Literature done (Book renamed; exactly one skill; subtypes Book, Scroll, Map, Tablet). Instrument removed as a Type. **Next: Baubles' qualities**, then Decor (Trophy subtype) (Decor skipped as hardest), item seeds per Type. Tests use Haiku or Sonnet stand-ins, never gpt-6-luna. **Then: slot design**: each building's worker slots (kind, skill, rewarded traits such as Looks) and its relic slots.
3. **Quests:** the event types, checks, branches, the retreat share, reward kinds and ticking; how much a quest shows.
4. **Recruiting:** where tickets come from, the rarity increasers, the training building.
5. **Prestige:** how it is earned and kept, what it buys (research points), how it drives the mid and late game (D-0292).
6. **The research tree:** v5's options, their order and branches (Kitchen vs Gardens).
7. **The v5 building list** and each building's upgrade tree (worker slots), with day labor's home.
8. **The Comfort ladder:** its steps; each brings new needs (Anno-style) against the mid-game plateau.
9. **Gear:** v4 kits with work mods.
10. **Unmet needs:** how long until a merc leaves; what negative gold blocks.
11. **Balance:** check odds, ticket supply, slot counts, costs; Lv 20 monumental over ~240+ weeks. Tuned in the build; E-0029's combat issues go here.

**After v5:** the AI game master; AI-chosen materials (reskins); evolving stories; relationships between mercs.

## Waiting on the designer

- **D-0289, D-0291, D-0292** (proposed): the v5 core design. D-0289's combat is all draft (designer, 2026-10-30). The core is solid: ready to accept, including Claude's additions from E-0027 and E-0028 (day labor, a retreat share, many small Prestige sources with a move preview) (gold→bulk outlet, answerable checks, partial-reward retreat, early rarity increaser, many small Prestige sources with a shortfall preview, resource-week choices, monthly captives).
- v4's still-proposed records (D-0286, D-0287, D-0288) close with v4 unless v5 brings them back (D-0290).

## Notes

- **Lessons ledger** [findings.md](findings.md) (D-0005): cross-check every v5 idea against it; v4's lessons are there.
- **Records system:** `tools/rec.mjs`, the `records` skill, hooks, and a pre-commit hook. On a fresh clone run `git config core.hooksPath tools/githooks`.
- **v4** stays playable (`cd v4 && npm run gui`, http://localhost:5174). Claude's test servers use port 5199. **v3** is at `../airaider-v3` (tag `v3-final`).
