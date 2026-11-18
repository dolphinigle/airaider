# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: list `docs/decisions` and `experiments` in every worktree first (`code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Balance pass 1 paused to design time and progress (2026-11-18).** The designer stopped the quick pass ("turn off the balancer and we should design this first"). Settled since, all in [balance.md](design/balance.md) section 3 step 3 ("Designing time") and the key table: progress paid by the quest surplus plus side incomes pegged at ½; purchases a week 2 / 1 / ½ / ⅓ price every one-time cost; the Contracts Office's prices from the peg; D-1019 (War Room and office Effectiveness raise their reward budgets, quest stars retired); nightmare odds 60. **Next with the designer: the Effectiveness split by source** (never discussed; the gold levels' price ladder with it). **Then, before relaunching the pass:** rewrite section 0's work list with all of this and fix the 11 gaps a cold read of the handover found (stale steps 3.4-3.6 and sections 5-7, prose vs script contradictions, Job skill vs level, traits counted twice, combat item sizes now Claude's, the old simulator to rebuild, params marker). The stopped pass's worktree `/home/irvan/airaider-bal1` (`code/balance-1`) holds only a draft E-0375.

## Next

1. **Balance pass 1 (quick and rough), in a fresh session, on the written method:** [balance.md](design/balance.md) section 0 is the brief. Also open from the quest mods (E-0372): an empty squad wins hard too often (target ~10%), Volatile and Venomous are the extreme 3★ mods, nightmare with the matched pack is low (target ~75), medium basics injure 40% (target 1 in 4), the auto-player packs no counter and never lends a merc (draft D-1013 is its loan habit). BT-015, BT-016 in pass 1.
2. **Merge it through `airaider-fix`** (suite under the heavy lock), fast-forward main, then tell the designer it is ready to playtest on a NEW GAME.
3. **Pass 2 after the playtest** (longer, only to "alright" and "playable"): BT-017, BT-018, the Shrine (low priority).
4. **Then feature completion.**

## Waiting on the designer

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
- `code/quest-lines` (`/home/irvan/airaider-talk`, b51613b00; D-0751, D-0752, E-0330): built, not merged; main has moved far, so it likely needs a rebuild rather than a merge.
- `fix/inline` (`/home/irvan/airaider-fix`): the merge worktree.
- `/home/irvan/airaider-v3` (detached): the v3 reference checkout.
- Cleaned 2026-11-18: 19 merged worktrees and 67 merged branches removed; the old stash kept as tag `archive/stash-night-2026-11-07`; the abandoned v3/v4 scratch diffs of `.claude/worktrees/` saved in `/home/irvan/airaider-old-worktree-patches/`.
