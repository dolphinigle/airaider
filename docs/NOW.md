# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1107, E-0387 (D-1076 reserved: the manpower limit and Prestige held, awaiting the designer) (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Quest play design (D-1103 points 8-160): the overnight run (point 160).** Pages: the artifact "Quest Play" (https://claude.ai/artifact/9vTR4x1u9P2BFGgMpFFnka, `docs/design/quest-play.artifact.html`), "Foe Archetypes" (https://claude.ai/artifact/WBVCxrsRuj9LB9Z81KsYk7, `docs/design/foe-archetypes.artifact.html`), "Enemy Mods" (https://claude.ai/artifact/PwsoTFfzSgQnbsFKBcdMxG, `docs/design/enemy-mods.artifact.html`); the math balance.md 3.12 (R88-R100). **Settled today (points 132-159):** quest mods are the T3 / T4 counter mods only (spawn and targeting mods out, FT-026); easy and medium cards plain; foes per fight random 2-4; elites none on easy, sometimes on medium, always on hard and nightmare; easy's fight an elite fight of 12 s, no boss; the minion gone; standard foes plain or one ability mod, leads carry the mods; the engine deals every foe, one AI call names the set; R100 the generator (Claude's: weights, version bonus 0.5 a rarity step, spread by weight, the archetype split); twenty enemy types on the twenty Resist / Weak pairs of Physical, Fire, Frost, Storm, Dark (Spirit none), Bandits neutral, Unknown dealt (points 144-152, the table in point 150 as amended by 151); the checks: one reward check (its prize the best allowed loot piece, else 30% of the budget in gold; the engine picks the prize, then its node, then the skill), the others deterrents (HP or quest fail), intermediate fights gold only, a treasure node after the boss (points 153-156); checks easy 1, medium 1-2, hard 2-3, nightmare 2-3 (point 158). **Tonight:** (1) the 22 types and leanings into Foe Archetypes; (2) the prize → node → skill table and hazard nodes, every skill able to appear; (3) the T1 / T2 items at +10% on their carrier, derived; (4) a fresh audit, fixes derived only; then simulate / implement / paper-check the system, **R100's derived λ fix first** (point 143: HP ÷ λ, damage × λ, λ = 2N ÷ (N + 1) for one foe, H_N for N against N; never a per-fight solve), and tune on paper to a playable state. **Never:** images (points 157, 159), OpenAI spend, a solver or seed loop in place of the math cause (point 143), a new rule. Paper: E-0386 (`experiments/E-0386-*/paper*.py`). **Open:** Wounding, Slayer, Warded out; the pose set for foe sheets is a proposal (point 159).

- **Playtest 1 of the loot rework, fixed and the paper redone** (D-1100, E-0383): one balance document, [balance.md](design/balance.md) (rules R1-R87, each with its `--check`). Known: War Room tier 2 bought in T1 gives medium cards whose boxes run 12-16%; late nightmare Skill XP 4.5-5★ at Lv 20-21 (the designer to judge in play); the week preview does not foresee the ladder's goods.

- **Playtest 2 (D-1101, D-1102; 2026-11-21/22), all merged;** its fixes are in those records. Open: the auto-player's company empties on 2-3 of 6 seeds by week 25 (main too).

## Next

- **The designer's core issues for v5 after playtest 2 (D-1102 point 1): event design next** (with forecasts and a calendar, FT-023, and Enemy at the Gates, FT-024), **then the combat's presentation as the combat work's final phase** (D-1103 point 17).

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
