# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1097, E-0382 (D-1076 reserved: the manpower limit and Prestige held, awaiting the designer) (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **The loot and values rework (2026-11-20, concepts with the designer; nothing past D-1088 built).** The plan, its order and its open calls: [design/loot-and-values-plan.md](design/loot-and-values-plan.md) (D-1088 to D-1096, E-0381). **Step 1 is designed (not built):** captives in [design/captives.md](design/captives.md) (D-1094 to D-1096: skill XP priced by WP, a unit's level its top skill, Obedience trained by Intimidation, a Trainer per trainee plus a second at tier 3, the Broker's Hall's requests, the Inn and the Captive Market a free ticket a week) and relics in [design/relics.md](design/relics.md) (D-1096: a Material carries its ticket's value and rarity, Craftsmanship = the Forger's skill caps its qualities, re-forging, one relic request, one requests screen, the Contracts Office without a Job). Next to design: the loot tables (step 4). D-1093's floored Level lesson is built but superseded (the Level lesson goes with the captive build).

- **The thrall rework is built and balanced on paper (E-0378, 2026-11-19; D-1063, D-1064, D-1065); the designer playtests a NEW GAME next.** It sits on top of balance pass 1 round 6 (E-0376, D-1045 to D-1062: the whole game Lv 1-21 derived on paper).
  - Built: the Prison (cells and pens), the Torture Chamber (unlimited Thrall masters, Control = 4 x their WP at its Effectiveness against the thralls' Defiance, toggles hides / iron / spirit essence), the Thrall Mess, the Discipline Yard and the Captive Yard (Food / Discipline / Wellbeing, 2/4/4/4 items); both UIs; the auto-player staffs masters to Control.
  - Derived (balance-numbers.md "morale", "thralls"; D-1067, D-1069): a thrall gets the staff service share as Terror, its dread goods are the rest of its upkeep; thrall items on the mercs' formula (0.225 / 0.736 / 1.582 / 3.274 WP at the tier middles, [+] works as on every item); Terror to reach 17 / 50 / 88 / 157 at Lv 7 / 12 / 16 / 21; the Torture Chamber at the table's Effectiveness: a master handles 4 thralls of its level, the group netting 4/3 of the mercs a manpower point.
  - Fixed for every building: a node counts, costs and holds Prestige no earlier than its building's build tier (22 nodes were T1 purchases of T2-T3 buildings). T1 now 58 purchases, Lv 7 at week 25 (was 30), start gold 100.
  - Since (D-1066 to D-1068, the designer's): tiles cost 10 + 1 gold a tile bought (a formality price); unlimited worker slots cost the key table's price at T1 early / mid / late, T2 early / late, T3, T4, then T4 late; the places bought come from the producers row; the Morale staff serve thralls too (their share as Terror; thrall items 0.294 WP); the Inn's Kin notice (races and genders, 80 / 95 / 99%, no Prestige); the **Captive Market** (a Trafficker puts one captive up for sale a week at its sale value; it opens selling captives and the Captive buyers). D-1073: the starting manpower is 4. D-1071: three backgrounds (Freed Thrall, Shaman, Courtier). D-1072: the Reward comment talks about one dealt topic of the run. D-1070: the Apothecary (a Doctor workshop: bandages, salve, potion, poison, medicines, tea), manpower 27 / 34 at Lv 16 / 21, the Torture Chamber's Shock Collars (lightning essence). D-1069: thrall items on the mercs' formula, the Torture Chamber at the table's Effectiveness (4 thralls a master), relic slots on every building with Effectiveness, worker places from the goods.
  - Two fresh audits; every fix in the formula. 974 tests pass, 71 `it.skip` from pass 1. **The method's hard rules** (balance.md section 0): derive, no guesswork, no benching, failures reproduced on paper, rulings verbatim.

## Next

- **First: the loot and values rework,** step by step per [design/loot-and-values-plan.md](design/loot-and-values-plan.md).

0. **E-0380 done (D-1087): quests pay half gold, half varied slots; decay in the table; recruits at Lv 1 with the Training Ground's Level lesson; recruit and captive worth from the Inn.** The designer's NEW GAME playtest next; open items in E-0380's verdict (the Morale drop, the 40% example, four skipped tests).
1. **The auto-player against the paper's opening (D-1079):** it sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold); set the paper walkthrough beside it week by week and fix the habits; two policy-winter tests are skipped for it. **The designer's playtest of a NEW GAME** goes on meanwhile. After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
2. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
3. **Then feature completion.**

## Waiting on the designer

- **D-1076 (reserved): should the manpower limit fall when Prestige held falls?** Built but parked uncommitted in the git stash "D-1076 manpower follows held (awaiting designer option)" (manpower.ts, ladder.ts `rungsHeld`). Held swings with the staff on quests (seed 4: 32 -> 14 in a week; seed 3 over the limit 53 of 60 weeks), so the options are: 1 the limit by Prestige capacity with everyone home (Claude's pick), 2 the lowest held of the last weeks, 3 this week's held as asked.

- **The thrall rework's open consequences (E-0378 verdict):** (1) captives come at the recruits' weight, one every 25-30 weeks (the Captive Market's Trafficker now adds one a week for sale): a target "thralls held at each tier's peak" is the designer's to set; (2) the optional thrall company's nodes count in every company's weeks a level.
- **Balance pass 1 questions (E-0376, D-1044):** winter halts food 3 weeks and a tier-1 company cannot bank food (the Mess Hall serves the whole stock), so a merc can leave after the halt: keep it, start it later, or make leaving take a fourth week? A built need building's tier-1 item cannot be switched off: keep? The star cap holds low-star workers' Job skill under their level while the table assumes skill = level. The Broker's work is paid as gold, 10 a WP, at End week (D-1035). Claude's choices with no formula, flagged in the trace: the walkthrough's purchase order and makers, the office at Lv 2, the 10% trait share, `MATERIAL_WEEKS` 3, Prestige staff floored, a quest's goods = what was eaten last week.

- **Upgrade prices read "any of A or B".** The designer, verbatim: "why are the upgrade prices things like \"any of plank or stone\" instead of both?" … "(shelf this, focus on the spech fix first) (but dont forget to this later)". Still printed so (`v5/src/cli/views.ts`).
- **Food and "got none of the goods":** should Food use the same rule as the other needs (D-0546)?
- **The week strip:** does a failed quest show one hurt merc or the whole squad?
- **Art style.** The designer, verbatim: "looking at this, i think our chosen artstyle isnt ideal for this game. the splash art is fine. the non splash art probably wants a differnt style."
- **Listen to the voice sets (E-0365):** men https://claude.ai/artifact/Dh9q9KEx2F6v6XvniwhdSh, women https://claude.ai/artifact/MSUGLiuBYUeMKnTyoEZqNb, thralls https://claude.ai/artifact/T6dhscQLYUpuDwPeuuWpmh.
- **Re-roll picks, by id:** thralls (gallery https://claude.ai/artifact/Kq6doEhhrHS3vjFy91qQRR), frames (E-0213, https://claude.ai/artifact/UfooRLWT5iWWEVJSZjwq2x), skill icons (E-0212). 3 human images show a bare breast; they pass under D-0907 unless the designer says otherwise.
- **The dialogue branch `code/quest-lines`** waits on the designer's read of `experiments/E-0330-*/samples.md` (see below).

Claude's own small debts (not the designer's): with Prestige held below Prestige in use, every cost may read "short of Prestige" (unverified); D-0664's formulas in the open cover buildings only; the GUI check's Reward step still expects the unit card (D-0609); skill names reach the model as game words ("failing Athletics"); rain is still a common recruit remark; the human races never had a browser look or AI samples against their masks (D-0823).

## Branches and worktrees

- `code/balance-quick` (`/home/irvan/airaider-balq`): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/balance-2` (`/home/irvan/airaider-bal2`): pass 1 rounds 2-6, not merged (above). `code/balance-2a`, `code/balance-2b` (`airaider-bal2a`, `airaider-bal2b`): merged, removable. `code/balance-1` (`airaider-bal1`) holds only a draft E-0375.
- `code/quest-lines` (`/home/irvan/airaider-talk`, b51613b00; D-0751, D-0752, E-0330): built, not merged; main has moved far, so it likely needs a rebuild rather than a merge.
- `code/thrall-rework` (`/home/irvan/airaider-thrall`): the thrall rework and its paper balance (E-0378), merged to main.
- `fix/inline` (`/home/irvan/airaider-fix`): the merge worktree.
- `/home/irvan/airaider-v3` (detached): the v3 reference checkout.
- Cleaned 2026-11-18: 19 merged worktrees and 67 merged branches removed; the old stash kept as tag `archive/stash-night-2026-11-07`; the abandoned v3/v4 scratch diffs of `.claude/worktrees/` saved in `/home/irvan/airaider-old-worktree-patches/`.
