# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1134, E-0409, E-0411, FT-050 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Quest play: built for the designer's playthrough (D-1103 points 160-162; E-0387, D-1107, D-1108), on main.** The full list: E-0387; the one ability system D-1109; hits in steps D-1111 (E-0392: easy, medium, hard packed 12/12, nightmare packed 10/12). Pages: Quest Play (https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka), Foe Archetypes (https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7), Enemy Mods (https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG); balance.md R93, R100-R102.

- **Loot playtest 1 and playtest 2** (D-1100 to D-1102): fixed and merged; open items in balancer-todo.md. The auto-player's company still empties on 2-3 of 6 seeds by week 25.

## Next

## Next

- **NOW: the goods for the real game (D-1103 points 507-587).** 112 goods by building (points 555-562); the needs table is the common pool most scenarios pick from (point 550; the default picks 1/3/3/3 a merc need, 2/4/4/4 a thrall need). A seventh need Luxury at the Dormitory (four goods fixed, six AI picks a merc), Entertainment goods only, the new Atelier (Artistry), Brewery (Roguery) and Scriptorium (Lore), every production building at T1 but the Laboratory. Page: https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq. Tiers and recipes done (points 563-589, Goods tab); the default's need goods and all toggles on the Chains tab (points 591-594; Luxury renamed Quarters), in review. Next: the paper rebalance, the build (also: research opens with any Prestige building, point 557). **Remind the designer:** relics need the new buildings' skills (point 586). Republish later: Factions, Relationships.
- **The presentation is designed and approved; the plan is next (D-1103 points 175-197).**
  - **The page:** [design/presentation.md](design/presentation.md), with links to every mock. **The plan:** [design/presentation-plan.md](design/presentation-plan.md).
  - **The order (point 199):** locations, then skill-check places, then the effects system (tried on enemies first). Claude does not look at generated images (point 197); Claude's own gpt-image spend is capped at $2 (point 200).
  - **Now, step 1 (quest locations, with the skill checks folded in):** the Quest Locations page (E-0398, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1; D-1103 points 199-214).
    - **Now (points 287-333): the presentation is in v5** (engine D-1114, stage D-1115, quest player D-1116, board/homecoming D-1117, sound D-1118, battle items shown D-1119), plus the designer's playtest fixes (points 306-331). Each checkout needs its gitignored links: `v5/public/loc`, `v5/public/sound`, `v5/public/img/units/foes/arch` (to /home/irvan/airaider-assets). **Enemy art:** E-0403's 352 normal foe sheets drawn, read and wired (bosses borrow theirs; boss art waits on the designer). **The Prestige ladder's rewards are built** (point 333, E-0406, https://claude.ai/artifact/B6kPRT6k6rLGPeX2Roezpg): a fixed table of 18 potions, 110 Skill XP, 55 gold, 13 raises at the cusps (best skill first) and 12 rares. Re-run E-0406 rewards.mts when the rungs are re-applied (the paper has 353 rungs, params 278). Balance: math only, never a bench (point 324); BT-020/021: the auto-player never builds the Warehouse or packs items. E-0401 waits on the dragon pick.

- **Built overnight 2026-11-27 (D-1103 point 498), on main, for the designer's morning look:** memories and the chronicle D-1121; factions D-1122 (favour, the Embassy, the ladder and lanes, faction loot, blueprints, the Market without a Trader) and D-1124 (faction deals, weird mods, relation events); relationships and Morale moodlets D-1123; the world map D-1125; events D-1126 (conditions, the week's paper, rumours, the calendar with years, the director's pools) and D-1127 (threats, faction and relationship events, merc moments, company mood); point 497's fixes (Food's rule kept, point 499); the auto-player stocks its winter D-1130; the paper pass D-1128, D-1129 (rules R103-R117; E-0410's audit fixed the paper's quest fights). Each record has a CLI sample. Not built: AI lines for the paper's flavour and comment (templates; a tone pass first), browser checks of the new web screens. Pages' repo copies updated (factions, events list); the published pages wait on a republish. v5 is the final prototype (point 334); the real game's frame: the Final Game Blueprint (https://claude.ai/artifact/DG8pxWvjQD1NGC1St7ysiJ).

- **First: the loot and values rework,** step by step per [design/loot-and-values-plan.md](design/loot-and-values-plan.md).

1. **The auto-player against the paper's opening (D-1079):** it sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold); set the paper walkthrough beside it week by week and fix the habits; two policy-winter tests are skipped for it. **The designer's playtest of a NEW GAME** goes on meanwhile. After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
2. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
3. **Then feature completion.**

## Waiting on the designer

- **Overnight build's questions:** balance.md section 6 points 10-20 (the moodlet floor at T1, Embassy toggles or smaller steps, couples' pace, the calm on injuries, a raid one level up unwinnable, Raided's 8 weeks, no "scary late" ramp, the Cart's size, dangers on 2-3 fights, War Room toggles); the best-skill raise now ties the specific raise's rarity (D-1120 vs point 399); the open questions in D-1121 to D-1127.

- **The quest-play playthrough, then these (balance.md section 6, points 5-9):** (5) `edgeMargin` 0.85, one injury at the balanced squad (the bare edge costs 2-3; Claude's reading of "a slight multiplier"); (6) a failed deterrent eats about all of that margin; (7) a failed reward check lowers the expected pay, outside the table (the auto-player's company empties on 1 of 6 seeds, 2-3 before tonight); (8) the Map fills a fight-pack slot; (9) a dealt line lasts 0.93-0.96 × its length. Also easy's variance, nightmare's Ironclad / Undying losses, and the economy around the new quests (the paper still models one fight a quest and is not re-applied: `--check` 24 keys differ).

- **D-1076 (reserved): should the manpower limit fall when Prestige held falls?** Built but parked uncommitted in the git stash "D-1076 manpower follows held (awaiting designer option)" (manpower.ts, ladder.ts `rungsHeld`). Held swings with the staff on quests (seed 4: 32 -> 14 in a week; seed 3 over the limit 53 of 60 weeks), so the options are: 1 the limit by Prestige capacity with everyone home (Claude's pick), 2 the lowest held of the last weeks, 3 this week's held as asked.

- **The thrall rework's open consequences (E-0378 verdict):** (1) captives come at the recruits' weight, one every 25-30 weeks (the Captive Market's Trafficker now adds one a week for sale): a target "thralls held at each tier's peak" is the designer's to set; (2) the optional thrall company's nodes count in every company's weeks a level.
- **Balance pass 1 questions (E-0376, D-1044):** winter halts food 3 weeks and a tier-1 company cannot bank food (the Mess Hall serves the whole stock), so a merc can leave after the halt: keep it, start it later, or make leaving take a fourth week? A built need building's tier-1 item cannot be switched off: keep? The star cap holds low-star workers' Job skill under their level while the table assumes skill = level. The Broker's work is paid as gold, 10 a WP, at End week (D-1035). Claude's choices with no formula, flagged in the trace: the walkthrough's purchase order and makers, the office at Lv 2, the 10% trait share, `MATERIAL_WEEKS` 3, Prestige staff floored, a quest's goods = what was eaten last week.

- **Art style.** The designer, verbatim: "looking at this, i think our chosen artstyle isnt ideal for this game. the splash art is fine. the non splash art probably wants a differnt style."
- **Listen to the voice sets (E-0365):** men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.
- **Re-roll picks, by id:** thralls (gallery https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR), frames (E-0213, https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x), skill icons (E-0212). 3 human images show a bare breast; they pass under D-0907 unless the designer says otherwise.
- **The dialogue branch `code/quest-lines`** waits on the designer's read of `experiments/E-0330-*/samples.md` (see below).


## Branches and worktrees

- `code/balance-quick` (branch only, no worktree): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/quest-lines` (branch only, b51613b00; D-0751, D-0752, E-0330): built, not merged; main has moved far, so it likely needs a rebuild rather than a merge.
- `fix/inline` (`/home/irvan/airaider-fix`): the merge worktree.
- The v3 reference: tag `v3-final` (check it out in a worktree when needed).
- A worktree costs ~1.3 GB (`v5/public` art is tracked): remove each once merged.
