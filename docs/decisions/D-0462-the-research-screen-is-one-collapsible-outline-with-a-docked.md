---
id: D-0462
title: The Research screen is one collapsible outline with a docked Gold sinks list, no tabs (E-0122 hybrid, D-0453)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0460]      # items 9 and 10 only (the text Research listing, the GUI's interim boosts list); the rest of D-0460 stands
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0122]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0453 makes Research the one screen that buys every building, upgrade and endless gold-only output boost, and asks for the layout to be mocked first. The designer's rules for it, verbatim: "the alyout should mock first before u implement. in general less tabs = better. wide tree is good as long as its clearly a tree. -- the concept is: prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige." The designer then handed the mock's approval to Claude (D-0454): "i dont need to approve ht emock, u approve it."

E-0122 mocked three layouts with the real tree data: A, one wide pannable tree with no tabs and a docked Gold sinks list; B, two tabs (Tree, Boosts table); C, a collapsible outline with no tabs. Three judges scored them A 6 / 5 / 7.5, B 5 / 5 / 6, C 7 / 7 / 6 (means A 6.2, B 5.3, C 6.7), and all three named a hybrid. At real size (an auto-player save at week 241: 35 buildings, 363 tree nodes, 35 open boosts) A's and B's canvas is 10,524 px tall, Tier 4 is off-screen at 1280 px, and 105 titles clip. C stays a fixed 48 rows with every group open and never clips, but alone it hides the best gold sink behind up to 12 buildings. A's docked list, sorted by payback, is the judges' best way to find boosts. B's tab breaks "less tabs = better".

## Decision

Claude approves a hybrid built on C (D-0454). By the designer's rules: it reads as a tree (a file-explorer outline, and a tier-column tree inside each open building), it has no tabs, and the boosts are always one glance away, marked as costing no Prestige. Breakpoints and sizes below are layout values for the web CSS, not game tunables.

**1. One screen, no tabs, no modes.** There is no tab, no zoom and no pan canvas. A sticky toolbar holds the Prestige meter (held · in use · free, violet), gold, next week's projection with the entries it would dim, and three controls: Open all, Close all, Hide bought. Below it are the outline and, beside it, the Gold sinks dock.

**2. The outline (C).** It reads top to bottom:
- the relic-slot node row (its state, cost and Research button)
- the groups, which are the ledger's six categories in ledger order, the same groups as the text UI. The "Prestige" group is labelled "Prestige buildings" in both UIs, so the group's name is never confused with the currency.
- a last collapsible row, "Prestige in use (n)": the entries oldest first, each with its cost, its efficiency and Disable/Enable.

The hierarchy is carried by carets, indent and solid guide lines: group > building > the building's panel. Darkness does not carry it. A group row is a light tinted band in header weight, not a dark slab.
- **Group row:** caret, name and chips: "b/t built · k can buy · ∞ m boosts (a affordable)". "Can buy" counts only tree nodes and research or build buys offered now. Boosts are counted apart, so a group's "can buy" reaches 0 even while gold remains.
- **Building rows** come in the research order inside the group. A building whose research parent is in the same group is indented under that parent, so the outline is the research tree. A building whose parent sits in another group stays in its own group, and its locked line names the parent.
- **What a building row shows, by state:**
  - Built: a caret, then "Tier N", its efficiency when under 100%, "k can buy" and "∞ m boosts, best pays back in X wk". The chip names the best payback, not the cheapest boost.
  - Researched but not built: Build with its cost inline, and what is short, inline.
  - Can be researched: Research ◆n inline. When the button is disabled, the line says why ("needs ◆n free").
  - Locked: "research <parent> first · ◆n". The ◆ cost shows even when locked.
- Every reason is printed inline, never only in a tooltip. A built building's row also has a "card" link (rsb<n>).
- A locked reason names a building, never a research section, so the research sections' names never appear on this screen.

**3. An open building's panel**, between its row and its child buildings, in this order:
- **Output boosts · endless · gold only.** One compact row per offered boost, gold tinted, on the same solid guide line as the building's other children. Each row shows:
  - the full good name, never cut short
  - copies, and the factor (×1.6)
  - output now → next (/wk)
  - the next copy's gold, and the gain per week
  - the payback in weeks, or "not made last week"
  - a "no ◆" tag and Buy
- **The building's tree, by tier.**
  - **Wide** (the outline pane is at least 880 px): A's tier columns sit under the building's row. They read "Opened by Build", "Opened by Tier 2", "Opened by Tier 3" and "Opened by Tier 4", with connector lines from each tier step's node to the next column. Node cards are at least 200 px wide and their text wraps onto as many lines as it needs, never with an ellipsis.
  - **Narrow** (under 880 px): C's nesting (Tier 2 › Tier 3 › Tier 4).
  - **Folding:** in both forms, a tier opened by a step that has not been bought yet folds into one stub, "Opened by Tier N: k more node(s)", with the plural correct. Opening a building auto-opens the tiers that have something to buy.
- **"Unlocks"**: the building's child buildings in the same group, last, under a small label, styled as building rows. They show even when the parent is closed, indented under it, so the frame stays at about 48 rows.

**4. Node look** (cards in the wide tree, rows in the outline):
- the label, its tier, and its copies (2/4 for a capped node, ×3 for an unlimited one)
- a state, one of:
  - Bought: muted, with a check
  - Buy: a button with its cost
  - short: what is short, inline ("short of 6.6 planks")
  - locked: the reason, inline
- the cost, split into a violet ◆n chip and the goods and gold in brass
- a brass-outlined "no ◆" tag on the boosts and on the slots of unlimited Jobs (D-0455)

Hide bought folds each tier's maxed nodes into one "k bought" line and closes the tiers that are fully bought. It is off by default.

**5. The Gold sinks dock (A, with B's sort).**
- **Header:** "Gold only: none uses Prestige. N open, A affordable."
- **Controls:** Payback (the default), Next cost and Building sorts; an "Affordable only" toggle.
- **Each row:** good · building · ×copies · next g · +gain/wk · payback wk · Buy. Labels are never cut short, and each row stays on one line or wraps whole fields. There is no payback bar, since the order already ranks the rows.
- **Payback:** it comes from the engine's `boostView` (`madePlain`, D-0461). A good made 0 last week shows "not made last week" and sorts last under the Payback sort.
- **Clicking** a row's good or building opens its group and building in the outline, scrolls to that boost row and highlights it for about 1.5 s.
- **After a buy:** the dock keeps its scroll position and flashes the bought row in its new place. The outline keeps its scroll and open state too.
- **Place, at 1200 px or wider:** a right-hand column about 320 px wide, sticky under the toolbar, scrolling on its own. It can be collapsed, and then the outline takes the full width and a "Gold sinks (A)" button in the toolbar brings it back.
- **Place, under 1200 px:** a collapsible block above the outline, open by default, with its list capped at about 40% of the viewport height and scrolling inside, so it stays in reach at every width.
- **Text:** no text in the dock is rotated.

**6. View state is per viewer, not game state.**
- **What is kept:** the open groups and buildings, the sort, the filters, Hide bought and the dock's collapse.
- **Where:** the web UI's own state, mirrored to `localStorage` key `airaider.v5.research`, with every read and write in try/catch.
- **First visit:** every group closed.
- **The engine:** it gets no new state and no migration from this layout.

**7. The building card** (D-0453 item 1) shows:
- its status, tier and Jobs
- a summary, "k can buy · ∞ m boosts"
- "Upgrades on Research", which opens Research with that building open and scrolled into view

In the GUI the card loses its own upgrade list (the `up<n>` buys), as the text UI already did (D-0460 item 8).

**8. Text UI, same buys and same ids** (`ru`, `bo`, research, build, `rsrelic`, `dis`/`en`, `rsb`). These replace D-0460 item 9's single listing as the default.
- `show research` prints the collapsed outline:
  - the header line and the purchase-rules line
  - the relic-slot line
  - each group as "== Group (b/t built · k can buy · ∞ m boosts, a affordable) =="
  - each building on one line, with its state, its research or build id and its chips, children indented under their parent
  - "Gold sinks, best payback first: the top 5 (show research boosts lists all N)"
  - the in-use list
- `show research <group>` adds the panel of each built building in that group: its boosts, its tree nested by tier with the same folding stub, and Unlocks.
- `show research <building>` prints that one building's panel.
- `show research boosts [cost|building] [affordable]` prints the full payback-sorted sink list with buy ids, sorted and filtered as in the dock.
- `show research all` prints every group and every built building's panel (the old full listing).
- The argument is a CLI view filter, not engine state. After a `do`, the CLI prints the default view.

**9. Replaces D-0460 item 10.** The GUI's interim plain boosts list goes. The dock and the boost strips take its place.

## Consequences

- Stage U2 builds it: `v5/src/web/screens/Research.tsx` (rewritten as outline, dock and toolbar), the GUI building card (no upgrade list; the Research link opens and scrolls to the building), `v5/src/cli/screens/base.ts` and the `show` argument in `v5/src/cli/main.ts`, `v5/test/gui/` (a Research script at 1280 and 1024: open a group and a building, buy a boost from the dock, check that the dock's scroll stays put and that no text clips), and the CLI tests that read `show research`.
- design/prestige.md (Research) and design/ui-ai.md (Research row) describe this layout as accepted, not built.
- No engine change, and no save migration (view state lives in the browser).
- The designer sees it when playtesting the night branch and can change it there.

## Options considered

- **A, the wide canvas:** it scales tall, not wide (10.5k px at a real week 241, Tier 4 off-screen at 1280), its overview zoom cannot be read, and its text clips. Only its tier columns inside one building and its dock are kept.
- **B, two tabs:** against "less tabs = better", and it splits the boosts from their buildings. Only its sort buttons are kept, moved into the dock.
- **C alone:** the best sink stays hidden behind up to 12 buildings.
- **Always C's nesting, never tier columns:** simpler, but the designer welcomed a wide tree, and two of the three judges wanted the tier columns inside an open building. A wide outline pane draws them, and a narrow one falls back to the nesting.
