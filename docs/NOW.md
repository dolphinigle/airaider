# Now

> The status board: live state only, in these four sections, under 10 KB (`rec.mjs check` enforces both). **Rewrite it, never append:** what is done leaves (its record is the decision, the experiment or the commit), deferred ideas go to [future-todo.md](future-todo.md), balance feedback to [balancer-todo.md](balancer-todo.md), working rules to `AGENTS.md`. The board before the 2026-11-18 rewrite: `git show e02a51e4e:docs/NOW.md`.

**Phase:** **v6, the real game, is planned; building is PAUSED (point 4086); what it waited for, how a captive becomes a merc or a thrall, is settled (point 4099). Before the go: the popups, then planning again with the new features (2.0, point 4133). Nobody builds until the designer says go again; then: [v6-go.md](v6-go.md).** Work on v5 has stopped (D-1103 point 3844; its last state: tag `v5-final`; its last board: [archive/v5-last-board.md](archive/v5-last-board.md)). v6 is built from scratch, system by system: [design/v6-build.md](design/v6-build.md) (approved, points 3848, 3849), on the foundations in [design/v6-foundations.md](design/v6-foundations.md). The v6 Steam client uses [Godot 4 .NET](decisions/D-1232-godot-4-net-is-the-confirmed-engine-for-the-v6-steam-client.md). Its production architecture is in [D-1230](decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md). Vision: [vision.md](vision.md); road to Steam Early Access: [grand-plan.md](grand-plan.md). Ids: take them with `rec.mjs decision|experiment|point|ft` (one counter for every folder); `code/balance-quick` holds drafts D-1011 to D-1013 and E-0374.

## In flight

Each folder's live work is in `docs/now/<folder>.md` (`~/airaider/<n>`), printed after this board at session start. Write yours there, not here.

## Next

- **What is left for v6, the core list: [v6-todo.md](v6-todo.md)** (concept art, content, future work; point 3556). When something is finished, take its row out.
- **Four folders, one coder each (D-1103 points 898, 902): moved 2026-12-02.** `~/airaider/1` (play) to `4`, on main, meeting on GitHub; AGENTS.md's Git section has the rule; `tools/setup-clone.sh <n>` makes a folder. Raw experiment output in `~/airaider-data` (linked), worktree leftovers in `~/airaider-data/leftovers`.

## Waiting on the designer

- **The word "go" for building v6** (task 2.1, [v6-go.md](v6-go.md)), not before the popups are done (v6-todo A10; point 4126) and the plan is gone through again (2.0 in [v6-work.md](design/v6-work.md) section 1a; point 4133). The plan of v6 on one page: https://claude.ai/artifact/9ABymdigqLAq1HvsQuwrR3

## Branches and worktrees

- `code/balance-quick` (branch only): the stopped pass 1, WIP 8765fea16; its simulator is reused, its numbers are not.
- `code/quest-lines` (branch only, b51613b00; D-0751, D-0752, E-0330): stale (point 892), to delete or rebuild on the designer's word.
- The old worktrees (`airaider-fix`, `-foe`, `-unit`, `-rec` and the agents') are removed, their branches kept; ten agent worktrees in folder 1's `.claude/worktrees` are still locked by a running Claude session (all merged and clean): remove them with `git worktree remove` once it ends.
- The v3 reference: tag `v3-final`. The v5 reference: tag `v5-final`.
