# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: D-1065, E-0378 (list `docs/decisions` and `experiments` in every worktree first; `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Balance pass 1 round 6 is merged; the designer playtests a NEW GAME (2026-11-19).** The whole game, Lv 1-21, is derived on paper (E-0376 rounds 2-6, D-1045 to D-1062):
  - WP +0.5 a level;
  - manpower 3-8 in T1, 10-18 in T2;
  - the T1 item from the needs on at Lv 3;
  - a T1 opening with no herbs or linen;
  - Survival a common skill;
  - quest surplus counted whole, drops derived from the rows' needs;
  - Morale and Terror to reach smoothed convex;
  - the thrall peg, **a thrall's upkeep = ¾ a merc's** (designer, D-1060): a master + 4 thralls net ⅓ more per manpower, asserted by `--check` against the engine's params.

  Four independent audits were fixed through the derivation; the fifth was skipped at the designer's request for speed ("we're going to rebalance later anyways"). 71 tests are `it.skip`. Watch: a later-tier building's first tiles cost the early prices (tiles priced by tile number). **The method's hard rules** (balance.md section 0): derive, no guesswork, no benching, failures reproduced on paper, rulings verbatim.

## Next

1. **Build the thrall rework (designed 2026-11-19: D-1063, D-1064; the Production Chains artifact v178 holds the goods).** The designer, verbatim: "ok save and record, then ready for /compact. after that you can go ahead and implement, balance etc". On its own branch and worktree, Opus builders:
   - the Captive Quarters become the **Prison** (cells and the captives' pens, mirroring the Dormitory); the **Torture Chamber** holds unlimited Thrall master places and serves no need: **Control** = 4 x the masters' WP at its Effectiveness, against the thralls' summed **Defiance** (the key table's Merc WP at each thrall's earned level); short, every thrall's Terror x Control / Defiance; its toggles hides / iron / spirit essence;
   - three thrall needs replace Keep and Discipline: **Food** (Thrall Mess, new), **Discipline** (Discipline Yard, the old Chamber's goods), **Wellbeing** (Captive Yard, keeps the Warden); 2/4/4/4 items a need (D-1064's table); thralls never leave;
   - the cell relic acts as the room relic with Terror; research: Prison → Torture Chamber → Captive Yard, the Thrall Mess / Discipline Yard / Training Pit under the Prison; both UIs; the auto-player staffs masters until Control covers Defiance.
2. **Then balance it on paper** (balance.md section 0: derive, no benching): the Terror table from goods only; the dread slices at 6/18/30/42 options, U = a merc's Morale goods + staff service + wage (D-1064); the Torture Chamber's Effectiveness on the row; the cell relic per point; `--check`'s 4/3 peg read through Control.
3. **Then the designer's playtest of a NEW GAME.** After it, debug the auto-player's lag (seed 3 about a level behind the paper at week 15; the designer: "you can debug the lag once you done balancing and i playtest it").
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
