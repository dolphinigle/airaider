# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1227, E-0435, FT-067, D-1103 point 902 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Quest play: built for the designer's playthrough (D-1103 points 160-162; E-0387, D-1107, D-1108), on main.** The full list: E-0387; the one ability system D-1109; hits in steps D-1111 (E-0392: easy, medium, hard packed 12/12, nightmare packed 10/12). Pages: Quest Play (https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka), Foe Archetypes (https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7), Enemy Mods (https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG); balance.md R93, R100-R102.

- **The hold on main (D-1220; points 850, 880): play it on a NEW company.** The Jobs layer waits for the jobs board (D-1198). Art E-0430: 131 sheets pass, $2.42 of $3.50; 28 icon sheets queued (`full.mjs poll`, then cut, check, particles), then a gallery. E-0422 waits.
- **Unit art regenerate on main (D-1215, D-1221; point 873):** Redraw art on a merc's card ($0.055 live); needs the AI proxy restarted for `/ai/art`. Open: the Luna height read untested; shared sheets holding a weapon up stand short in battle.
- **Enemy types: 36 (D-1218, D-1219, D-1222, D-1223):** the other session runs the handover [design/enemy-art.md](design/enemy-art.md): the engine's 36 types built (D-1223), the 208 sheets on Batch (E-0433, running). Art setup E-0431 (https://claude.ai/artifact/FXin3285kRmPitdJ324xnn); Enemy Concepts https://claude.ai/artifact/BoHo26HZus33A5KR8j7aUK.
- **AI server (FT-064), draft page** https://claude.ai/artifact/UFCQCiJi9Uq6Y6cNPSL7C6: hosting about $8 a month; points 893-897 (offline play, $9.99 with a $2 allowance per purchase). Open: stored images, failed calls, spend caps, the box.
- **Jobs board (E-0427 v6): being built** (the designer, 2026-12-01), https://claude.ai/artifact/MX6XdHhJUx2897piZhUWPY.
- **Relics D-1178 to D-1183 and their pictures (E-0417) on main, to playtest.** Parked (D-1103 point 728): BT-022 (remind), R35/R38/R87 until the playtest.


## Next

- **Repo into 3-4 clones (D-1103 point 898): waits for the enemy-art session (E-0433) to finish and merge,** then the designer says go. The full plan (move to `~/airaider/1`, shared data folder and id counter, merge rules, per-folder setup) is in point 898; the git rule is already in AGENTS.md. Confirm the hub (Claude's pick: a local bare repo; GitHub is 4,710 commits behind).
- **NOW: the designer playtests a NEW GAME on main (2026-11-28).** Built today: the goods rework D-1136 (seven needs, Quarters, the new workshops), the Market D-1138, factions' leftovers D-1137, the grace pool and manpower +1 D-1144, D-1076, the opening simulation on paper (E-0414), T1 costs wood (+clay), tier steps at the peak row, no auto-buy (points 617-622), the quest roll on the reward D-1151, one event a week from week 10 and raids from Lv 6's Prestige D-1153, XP by the skill's own level and headroom D-1158, the Broker's Hall at T2 D-1160, the limit 10 / 36 and room bands 10/20/30/40 D-1161; UI D-1143, D-1146-D-1157, D-1159; dialogue never says "check", the check's prize in its lines, the Kin notice's races by blueprint D-1163; skill gates by the good's tier, the Pasture starts with eggs D-1164; upgrades by half-tier D-1165; a lost raid never into debt (Raided −20 when short) D-1166; skill gates 3/6/10, production toggles TX D-1167; the quest board layout fixed D-1168; the reward check booked at 30%, multipliers x1.22, loot recruits x2.5 D-1169; captive buildings at T1, iron from T2.5 in research D-1170. The opening in params.ts is TEMPORARY (point 623). Balancers: read balance.md section 1's settled rules first (point 654).
- **The presentation is built** (plan [design/presentation-plan.md](design/presentation-plan.md); engine D-1114, stage D-1115, quest player D-1116, board/homecoming D-1117, sound D-1118, battle items D-1119; skill checks folded into the locations, E-0398; effects E-0399/E-0400, foes drawn without painted effects, point 261). Left: boss art (bosses borrow the normal sheets; waits on the designer), E-0401's dragon pick. Each checkout needs its gitignored links `v5/public/loc`, `v5/public/sound`, `v5/public/img/units/foes/arch` (to /home/irvan/airaider-assets). Re-run E-0406 rewards.mts when the Prestige rungs are re-applied (the paper has 353 rungs, params 278). BT-020/021: the auto-player never builds the Warehouse or packs items.

1. **The auto-player against the paper's opening (D-1079):** it sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold); set the paper walkthrough beside it week by week and fix the habits; two policy-winter tests are skipped for it. **The designer's playtest of a NEW GAME** goes on meanwhile. After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
2. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
3. **Then feature completion.**

## Waiting on the designer

- **Overnight build's questions:** balance.md section 6 points 10-20 (the moodlet floor at T1, Embassy toggles or smaller steps, couples' pace, the calm on injuries, a raid one level up unwinnable, Raided's 8 weeks, no "scary late" ramp, the Cart's size, dangers on 2-3 fights, War Room toggles); the best-skill raise now ties the specific raise's rarity (D-1120 vs point 399); the open questions in D-1121 to D-1127.

- **The quest-play playthrough, then these (balance.md section 6, points 5-9):** (5) `edgeMargin` 0.85, one injury at the balanced squad (the bare edge costs 2-3; Claude's reading of "a slight multiplier"); (6) a failed deterrent eats about all of that margin; (7) a failed reward check lowers the expected pay, outside the table (the auto-player's company empties on 1 of 6 seeds, 2-3 before tonight); (8) the Map fills a fight-pack slot; (9) a dealt line lasts 0.93-0.96 × its length. Also easy's variance, nightmare's Ironclad / Undying losses, and the economy around the new quests (the paper still models one fight a quest and is not re-applied: `--check` 24 keys differ).

- **Upgrades by half-tier (D-1165, points 661-669): built, for the next playtest** (test/half-tiers.test.ts).
- **New paper findings (balance.md section 6 points 39-41):** R35's dip at Lv 3 (the stall and the lost prizes), R38 at Lv 5-6 (thralls at T1), R87 (the ladder's reward table longer than the shorter game's rungs).
- **Today's paper questions (balance.md section 6 points 21-36):** the opening's real fix (point 27: the engine's company makes 75-80% of the T1 rows; the heuristic derives 1,215 gold); Lv 1 -> 2 takes two weeks (point 34); the "too much" threshold for piles (point 35); the XP boost's 0.5 / x2.5 (Claude's, D-1158).

- **The thrall rework's open consequences (E-0378 verdict):** (1) captives come at the recruits' weight, one every 25-30 weeks (the Captive Market's Trafficker now adds one a week for sale): a target "thralls held at each tier's peak" is the designer's to set; (2) the optional thrall company's nodes count in every company's weeks a level.
- **Balance pass 1 questions (E-0376, D-1044):** winter halts food 3 weeks and a tier-1 company cannot bank food (the Mess Hall serves the whole stock), so a merc can leave after the halt: keep it, start it later, or make leaving take a fourth week? A built need building's tier-1 item cannot be switched off: keep? The star cap holds low-star workers' Job skill under their level while the table assumes skill = level. The Broker's work is paid as gold, 10 a WP, at End week (D-1035). Claude's choices with no formula, flagged in the trace: the walkthrough's purchase order and makers, the office at Lv 2, the 10% trait share, `MATERIAL_WEEKS` 3, Prestige staff floored, a quest's goods = what was eaten last week.

- **Art style.** The designer, verbatim: "looking at this, i think our chosen artstyle isnt ideal for this game. the splash art is fine. the non splash art probably wants a differnt style."
- **Listen to the voice sets (E-0365):** men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.
- **Re-roll picks, by id:** thralls (gallery https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR), frames (E-0213, https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x), skill icons (E-0212). 3 human images show a bare breast; they pass under D-0907 unless the designer says otherwise.


## Branches and worktrees

- `code/balance-quick` (branch only, no worktree): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/quest-lines` (git branch only, b51613b00; D-0751, D-0752, E-0330): merc lines at quest end and when Morale holds a level, never merged; stale (point 892), to delete or rebuild on the designer's word.
- `/home/irvan/airaider-fix`: the merge worktree (now on branch `paper/opening`, = main). `fix/inline` holds the dropped D-1141 work; `fix/medium-t1` the withdrawn D-1162.
- The v3 reference: tag `v3-final` (check it out in a worktree when needed).
- A worktree costs ~1.3 GB (`v5/public` art is tracked): remove each once merged.
