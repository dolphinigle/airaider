# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1062, E-0378 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Balance pass 1, round 6, on `code/balance-2` (`/home/irvan/airaider-bal2`, not merged).** Main still has the step-1 build from this morning, which the designer playtested and rejected. Since then the whole game, Lv 1-21, has been re-derived on paper (E-0376 rounds 2-6, D-1045 to D-1061):
  - WP +0.5 a level;
  - manpower 3-8 in T1, 10-18 in T2;
  - the T1 item from the needs on at Lv 3;
  - a T1 opening with no herbs or linen;
  - Survival a common skill, Mining specific;
  - quest surplus counted whole, drops as forms of it;
  - drops derived from the rows' needs;
  - Morale to reach smoothed convex;
  - the thrall peg, **a thrall's upkeep = ¾ a merc's** (designer, D-1060), so a master + 4 thralls net ⅓ more per manpower at every row.

  Four independent read-only audits found 8-9 defects each, all fixed through the derivation. The fourth audit's fixes are with a fresh Opus balancer now (thrall Terror including the master's service, combat relics, tiles by the tier bought in, the T1 dread item, `--check` against the engine). **The method's hard rules** (balance.md section 0, the designer's words): derive, no guesswork, no benching, failures reproduced on paper, rulings verbatim. If a pass breaks them again, the next one is paper only and the table goes to the designer.

## Next

1. **Finish round 6, then a fifth audit, then merge to main through `airaider-fix`**, and the designer playtests a NEW GAME. The seed-3 auto-player run lagged the paper by about a level at week 15. The designer, verbatim: "you can debug the lag once you done balancing and i playtest it".
2. **Design the Thrall master system (design, not balance).** The designer's direction, verbatim (D-1060): "have tharllmaster WP determines the total WP of the thralls that it can handle. so for example, when the thralls are low leveld, a high level thrallmaster can handle many. an underleved thrallmaster could barely even handle one. but when they ar ethe same (aka in balancer), then the ratio is 1 thrallmaster to 4 thralls." Also: "the \"tranlsastion from wp to thralls it can handle\" needs a design. the concept is that but the design needs to work." The open points: which WP counts, how a shortfall applies, whether several masters pool, what both UIs show. Not coded: the engine keeps one master per four thralls (D-0816).
3. **Then code it and balance it** on the peg (the balance needs no separate thrall targets: thralls are pegged to mercs).
4. **Then step 2** (only when the designer says): the fast simulation on the key table, E-0372's quest-mod misses, BT-015 to BT-018, the 71 skipped tests.
5. **Then feature completion.**

## Waiting on the designer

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
- `fix/inline` (`/home/irvan/airaider-fix`): the merge worktree.
- `/home/irvan/airaider-v3` (detached): the v3 reference checkout.
- Cleaned 2026-11-18: 19 merged worktrees and 67 merged branches removed; the old stash kept as tag `archive/stash-night-2026-11-07`; the abandoned v3/v4 scratch diffs of `.claude/worktrees/` saved in `/home/irvan/airaider-old-worktree-patches/`.
