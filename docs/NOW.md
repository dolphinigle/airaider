# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1165, E-0415, FT-053 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Quest play: built for the designer's playthrough (D-1103 points 160-162; E-0387, D-1107, D-1108), on main.** The full list: E-0387; the one ability system D-1109; hits in steps D-1111 (E-0392: easy, medium, hard packed 12/12, nightmare packed 10/12). Pages: Quest Play (https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka), Foe Archetypes (https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7), Enemy Mods (https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG); balance.md R93, R100-R102.

- **Loot playtest 1 and playtest 2** (D-1100 to D-1102): fixed and merged; open items in balancer-todo.md. The auto-player's company still empties on 2-3 of 6 seeds by week 25.

## Next

- **NOW: the designer playtests a NEW GAME on main (2026-11-28).** Built today: the goods rework D-1136 (seven needs, Quarters, the new workshops), the Market D-1138, factions' leftovers D-1137, the grace pool and manpower +1 D-1144, D-1076, the opening simulation on paper (E-0414), T1 costs wood (+clay), tier steps at the peak row, no auto-buy (points 617-622), the quest roll on the reward D-1151, one event a week from week 10 and raids from Lv 6's Prestige D-1153, XP by the skill's own level and headroom D-1158, the Broker's Hall at T2 D-1160, the limit 10 / 36 and room bands 10/20/30/40 D-1161; UI D-1143, D-1146-D-1157, D-1159; dialogue never says "check", the check's prize in its lines, the Kin notice's races by blueprint D-1163; no tier-1 good skill-gated, the Pasture starts with eggs D-1164. Not merged: `fix/medium-t1` (D-1162, withdrawn, point 655), `fix/inline` (D-1141, dropped, point 610). The opening in params.ts is TEMPORARY (point 623). Balancers: read balance.md section 1's settled rules first (point 654).
- **The presentation is designed and approved; the plan is next (D-1103 points 175-197).**
  - **The page:** [design/presentation.md](design/presentation.md), with links to every mock. **The plan:** [design/presentation-plan.md](design/presentation-plan.md).
  - **The order (point 199):** locations, then skill-check places, then the effects system (tried on enemies first). Claude does not look at generated images (point 197); Claude's own gpt-image spend is capped at $2 (point 200).
  - **Now, step 1 (quest locations, with the skill checks folded in):** the Quest Locations page (E-0398, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1; D-1103 points 199-214).
    - **Now (points 287-333): the presentation is in v5** (engine D-1114, stage D-1115, quest player D-1116, board/homecoming D-1117, sound D-1118, battle items shown D-1119), plus the designer's playtest fixes (points 306-331). Each checkout needs its gitignored links: `v5/public/loc`, `v5/public/sound`, `v5/public/img/units/foes/arch` (to /home/irvan/airaider-assets). **Enemy art:** E-0403's 352 normal foe sheets drawn, read and wired (bosses borrow theirs; boss art waits on the designer). **The Prestige ladder's rewards are built** (point 333, E-0406, https://claude.ai/artifact/B6kPRT6k6rLGPeX2Roezpg): a fixed table of 18 potions, 110 Skill XP, 55 gold, 13 raises at the cusps (best skill first) and 12 rares. Re-run E-0406 rewards.mts when the rungs are re-applied (the paper has 353 rungs, params 278). Balance: math only, never a bench (point 324); BT-020/021: the auto-player never builds the Warehouse or packs items. E-0401 waits on the dragon pick.

- **First: the loot and values rework,** step by step per [design/loot-and-values-plan.md](design/loot-and-values-plan.md).

1. **The auto-player against the paper's opening (D-1079):** it sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold); set the paper walkthrough beside it week by week and fix the habits; two policy-winter tests are skipped for it. **The designer's playtest of a NEW GAME** goes on meanwhile. After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
2. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
3. **Then feature completion.**

## Waiting on the designer

- **Overnight build's questions:** balance.md section 6 points 10-20 (the moodlet floor at T1, Embassy toggles or smaller steps, couples' pace, the calm on injuries, a raid one level up unwinnable, Raided's 8 weeks, no "scary late" ramp, the Cart's size, dangers on 2-3 fights, War Room toggles); the best-skill raise now ties the specific raise's rarity (D-1120 vs point 399); the open questions in D-1121 to D-1127.

- **The quest-play playthrough, then these (balance.md section 6, points 5-9):** (5) `edgeMargin` 0.85, one injury at the balanced squad (the bare edge costs 2-3; Claude's reading of "a slight multiplier"); (6) a failed deterrent eats about all of that margin; (7) a failed reward check lowers the expected pay, outside the table (the auto-player's company empties on 1 of 6 seeds, 2-3 before tonight); (8) the Map fills a fight-pack slot; (9) a dealt line lasts 0.93-0.96 × its length. Also easy's variance, nightmare's Ironclad / Undying losses, and the economy around the new quests (the paper still models one fight a quest and is not re-applied: `--check` 24 keys differ).

- **Upgrades by half-tier (D-1103 point 661):** the fix for the bricks cycle at every tier. Claude's tables and two conditions are proposed; the build waits on the designer's go.
- **Skill gates at T2-T4 (D-1164's sweep):** D-0552's table predates the goods rework: about 45 of the new T2-T4 goods have no gate while their siblings do (T4 machinery, mail and lotions ungated against steel tools 9 and jewelry 11), and tea's gate of 3 sits at T4. The options: drop gates past T1, gate by tier, or re-gate per good by lore.
- **Today's paper questions (balance.md section 6 points 21-36):** the opening's real fix (point 27: the engine's company makes 75-80% of the T1 rows; the heuristic derives 1,215 gold); the reward check booked as passed (point 7); Lv 1 -> 2 takes two weeks (point 34); the "too much" threshold for piles (point 35); the XP boost's 0.5 / x2.5 (Claude's, D-1158).

- **The thrall rework's open consequences (E-0378 verdict):** (1) captives come at the recruits' weight, one every 25-30 weeks (the Captive Market's Trafficker now adds one a week for sale): a target "thralls held at each tier's peak" is the designer's to set; (2) the optional thrall company's nodes count in every company's weeks a level.
- **Balance pass 1 questions (E-0376, D-1044):** winter halts food 3 weeks and a tier-1 company cannot bank food (the Mess Hall serves the whole stock), so a merc can leave after the halt: keep it, start it later, or make leaving take a fourth week? A built need building's tier-1 item cannot be switched off: keep? The star cap holds low-star workers' Job skill under their level while the table assumes skill = level. The Broker's work is paid as gold, 10 a WP, at End week (D-1035). Claude's choices with no formula, flagged in the trace: the walkthrough's purchase order and makers, the office at Lv 2, the 10% trait share, `MATERIAL_WEEKS` 3, Prestige staff floored, a quest's goods = what was eaten last week.

- **Art style.** The designer, verbatim: "looking at this, i think our chosen artstyle isnt ideal for this game. the splash art is fine. the non splash art probably wants a differnt style."
- **Listen to the voice sets (E-0365):** men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.
- **Re-roll picks, by id:** thralls (gallery https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR), frames (E-0213, https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x), skill icons (E-0212). 3 human images show a bare breast; they pass under D-0907 unless the designer says otherwise.
- **The dialogue branch `code/quest-lines`** waits on the designer's read of `experiments/E-0330-*/samples.md` (see below).


## Branches and worktrees

- `code/balance-quick` (branch only, no worktree): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/quest-lines` (branch only, b51613b00; D-0751, D-0752, E-0330): built, not merged; main has moved far, so it likely needs a rebuild rather than a merge.
- `/home/irvan/airaider-fix`: the merge worktree (now on branch `paper/opening`, = main). `fix/inline` holds the dropped D-1141 work; `fix/medium-t1` the withdrawn D-1162.
- The v3 reference: tag `v3-final` (check it out in a worktree when needed).
- A worktree costs ~1.3 GB (`v5/public` art is tracked): remove each once merged.
