# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** prototype v5, feature build and **balance and playtest** (tag `v5-playable`). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Next free ids: list `docs/decisions` and `experiments` in every worktree first (`code/balance-quick` holds drafts D-1011 to D-1013 and E-0374).

## In flight

- **Balance walkthrough with the designer, facts first (2026-11-18).** The designer stopped balance pass 1, verbatim: "we want facts first. kill the balancer, lets do it goether first. ready for /compact then we walk with balancing together and ill teach you. you MUST learn then write down so we cahn have balancer running later without me having to coach you everytime". Claude brings the facts as they are in the tree (W, levels, Job skill against level, goods per tier with Entertainment apart, Effectiveness sources, the gold flows), learns the method and writes it in [balance.md](design/balance.md) section 3 (the method) and [balance-numbers.md](design/balance-numbers.md) (the targets and derived numbers). Taught and closed so far ("ok we are done with the core concepts"): the core concepts, summed up at the top of balance.md section 3 step 3 (WP the one value; production − consumption = progression, held on a target; the five consumption types; never double count WP; the production table by threshold levels, rows and tunables only, its values unset in balance-numbers.md). Earlier in the same step: the balancer SETS its own few root targets, the WP side first; every other number is derived; gold comes LATER, derived "by how valuable gold is". The next part, "balancing production, consumption, and growth", is being taught: the key table (balance-numbers.md "Root targets": per level, merc WP, progression = the gap to the level below, expected manpower, company WP = consumption, the Morale / Prestige split; Prestige and the need staff per company, need goods per merc; target completeness per tier and type), its threshold rows set, every level 1-21 still to list. While the designer teaches, record each line verbatim in its home, answer in a line or two, and wait: no code facts or detail questions unasked. **No balancer runs until the method is written down.**

- **Goods change (designer, 2026-11-18): meat only from the Pasture, hides only from the Hunter's Lodge ("farm" read as the Pasture), the Common Room down to 2 Entertainer slots.** Edited in `airaider-fix` (`fix/inline`); an agent is running the suite, writing D-1015 and republishing the goods ledger artifact (claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq). Then Claude merges to main. Added in the same change (designer: "for T3 entertainment add Charms.", "ok lets put hides and gems in entertainment."): the Common Room's Drums (hides, T2), Fortune Telling (charms, T3), Gem Lights (gems, T4). Not picked, not built: Bonfire, Fireworks, Music (woodenware) with Barley water or Flower cordial in the Tavern.

## Next

1. **Balance pass 1 (quick and rough), restarted on the written method.** Reuse the simulator of the stopped pass (`code/balance-quick` 8765fea16, `/home/irvan/airaider-balq`: E-0374 `sim.ts`, `paper.ts`, `probe.ts`), not its numbers. Governing: D-1007 (pressure never eases; scarcity = stock short when nobody produces; early struggle is fine while progress is made), the designer's method (20+ fast simulation rounds with no bench, then a few slow verifies), progress felt every week ("any SMALL progress is good"), BT-015, BT-016 in pass 1. Also open from the quest mods (E-0372): an empty squad wins hard too often (target ~10%), Volatile and Venomous are the extreme 3★ mods, nightmare with the matched pack is low (target ~75), medium basics injure 40% (target 1 in 4), the auto-player packs no counter and never lends a merc (draft D-1013 is its loan habit).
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
