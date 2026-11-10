---
id: D-0493
title: UI design language and the gamified screens
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer's playtest of 2026-11-09 found the game fun and the GUI a spreadsheet. The UI pass (branch `ui/night-feedback`, 24 stages, two lanes) rebuilt every GUI screen on one design language ([ui-language.md](../design/ui-language.md)): tokens, a kit of parts, wording rules, projections shown at once, phone rules. Research got its own spec ([research-screen.md](../design/research-screen.md)). This record lists what was built and the implementation choices the stages made (Claude's readings). The rules of play did not change, except the two engine pieces named below that D-0491 and D-0317 already asked for.

## Decision

### The designer's words (verbatim, 2026-11-09, typos kept)

> i think game is fun just a lot of UI issues.

> pls fix the ui, you have until tmr. it should be more gamified. right now it feels like a spreadsheet

> game ui should be gamified, not a spreadsheet simulator like it is now

> too much text overall

> for example: "Work Yard: Laborer" in base. why is the laborer even necessary here?

> the prestige/morale thing is very unclear

> also a lot of "hidden" information. for example, i assigned a merc to library. it doesnt immediatley increase the prestige.

> it should increase the PROJECTED prestige

> same with morale stuffs, and morale esp need to show the desired morale for next level up

> the BUILDING SCREN should be revamped... a grid like in loop hero

> what about the grid-based base building? so like in loop hero, when you decide to build something you have to pick a location

> yes its show only

> the reward for quest should have summary of failed/success checks too

> the reward screen should have a dialogue from each participating merc too

> pls also add a short comment from each merc in the REWARD screen

### Accepted (implementation, decided by Claude)

1. **One design language** ([ui-language.md](../design/ui-language.md)): `v5/src/web/tokens.css` holds every colour, size, radius, shadow and motion value; the kit (`v5/src/web/kit/`) holds the parts (Tip, Chip, Cost, Delta, Gauge, Ring, Pips, Badge, buttons, Tabs, Panel, ScreenHead, Drawer, Modal, Popover, Dock, Toast, PortraitCard, Slot, NodeCard, NodeChip) with a `#kit` gallery; shipped OFL fonts (no Google Fonts link). Pictures first, one key number per thing, every other fact in a tip, no crumbs, intro paragraphs, rule sentences, decision ids or tier numbers on screen.
2. **Projections at once.** Every action that changes a number shows its projection before and after: the top bar's Prestige ghost and `held → after`, each building's key-number gauge (last week filled, this week's projection as the ghost), the Morale gauge's ghost, the trainer picker's and relic sale's `◆ ▼n`, Level up's wage, HP and Power `now → after`. All from engine read helpers (`week/views.ts`: previewMorale, levelGate, levelSummary, buildingKey, prestigeBar, costView, pitXp, moraleParts, needScore, assignEffect, levelUpPreview; plus restClear, shownSquad, slotFit, attrEffects, usedAt, unplacePreview, housingCap, upgradeFee, buyerWeeks, gaugeScale), never a formula in the GUI.
3. **The Morale target.** Every merc's Morale shows as a gauge with a gold tick at the Morale its next level needs and this week's projection as the ghost (Merc card, Roster cards, Needs level-up strip, Dormitory beds); a blocked Level up shows `🔒 25.4 / 30`.
4. **No redundant labels.** A single-Job building names no Job in either UI (the Work Yard shows its workers, not "Laborer"); a step shows as Pips, never "Tier N" (D-0491); costs read in game words.
5. **The Base map** (D-0317, "a grid like in loop hero", "yes its show only"): square art cells with overlays only (name plaque, one output chip, worker faces as drag slots, status badges), a Build palette, the doors as icons and an End-week dock with the preview's warnings and `◆ now → next`. Build asks which plot: a building picked in the palette waits for a plot, or the palette opens from an empty plot and builds there. A tile drags (mouse) or is held then tapped (touch) onto another plot, swapping with the building there. The engine's new outside-choice command `place` (any plot, like `makeUntil`) and read `basePlots` hold it; the CLI's `move <building> <plot>` and a `Free plots:` line give it parity. A plot changes no number: work order stays the ledger's.
6. **The Reward** shows a checks row from `Run.checks` (each check's skill, odds, ✓ or ✗, ☠ when it ended the quest, the goer's face) and each living merc's comment in a speech bubble: the quest-run AI call writes `reward.{merc}.win` and `.loss`, else a stock line hashed per run and merc. The run's AI call is asked once the plan is confirmed; End week waits for it at most 20 s with a spinner, and with the AI off nothing waits.
7. **Research** follows research-screen.md: building-first, the research map one press away; D-0491's tree shape in the engine (no Effectiveness node; one gold-only repeatable level on every building that is neither production nor housing).
8. **Text-UI parity:** the CLI prints the same facts and the same cuts (header `Prestige held (in use, free) → after`, `N can level`, Pips, the key numbers, the Checks line, the Reward comments, the net goods change, `move`).

### Readings per stage (Claude's, accepted)

- **tokens:** old CSS variable names alias the new tokens; `--ok #2e764d`, `--warn #a54f15`, `--gold #83651e`, a shade darker than the page so text holds on every surface; screens.mjs and art.mjs take `--out` and `--save` and never write `saves/`.
- **reads:** every helper reads previewWeek's projected copy (projectHome) with setMorale on it, memoized per state; a goods building's key number is its top good's units under that good's icon; every ledger good has its own glyph (71, none shared).
- **reads-run:** `Run.checks` is written from each check's own values with no rng draw and is optional for old saves; the event banner's chips come from the same event data as its lines.
- **kit-display / kit-frames:** one tooltip layer (`#tip`, aria-label or aria-description) replaces native `title=`; ChoiceBtn drops a tip that repeats its own text; Drawer is a 420px side sheet and Popover and Drawer are bottom sheets under 700px; overlays share one focus stack (Esc closes the topmost); toasts merge the same kind within 1 s.
- **art-cuts:** building step panels re-cut at 512 px from their sheets (gutters trimmed per panel); a fixed face crop per foe family.
- **topbar:** Prestige shows ◆ free on a gauge (in use hatched, free bright, the projection as the ghost, the next rung's 🎁 tick), and held below in use shows the red signed shortfall; the projection shows only while the week is ahead; Morale shows the mean and `⤒N can level`; Terror only with thralls; one ⚙ drawer holds the AI menu, the AI log, sound and the game menu; the rail is icons.
- **base:** the + plot opens the Build palette, or Research when nothing is left to build; doors with a cell or a built building stay reachable from Rest; an empty Job slot tapped with nothing held opens the building's card; plots: the map always shows 3 free plots past the last building (`SPARE_PLOTS`), and a building built from the palette's + lands on the next plot unless a plot is picked.
- **building:** the card is one number on a big gauge (D-0492); `base.starved` (optional, per building) records goods skipped for short inputs so the ⚠ badge reads the engine's own skip set; a Prestige building's key number is its share of Prestige held; locked bought slots name why.
- **needs-prestige:** each need dial shows `needScore` now → after; the ⤒ badge walks only through listed choices to the merc; the Prestige screen is one gauge with the ladder's prizes and a tile per source.
- **board:** posters carry the win Ring (estimateQuest), risk chips red past display bands (hurt 50%, death 10%), the ⛔ gate chip, a ☠ mark on a quest-ending check; `shownSquad` rates the squad Auto-pick would send (one shared autoOrder) in both UIs.
- **reward-report:** the loot strip counts the gold up; the Base report is result tiles (gold, ◆ held on its gauge, Morale with `▲N can level`, Terror), the net goods row, a Worker of the week spotlight, and open lines only for a leaving merc, a death, a prize, a contract result and no medicine (the rest behind 📜).
- **merc / roster:** the Merc card is a hero sheet; Bio then Persona stay as one italic line (D-0344), the voice in its tip; Roster cards carry their own Morale gauge so the 🙂 sort orders by a shown number; a merc a week from leaving wears a red-ringed hunger or thirst badge.
- **jobs:** four foldable sections by buildingKey's kind; one output gauge per tile on a shared scale per section; the idle tray drops ride the Job board's own choices (D-0485).
- **stock-market:** goods grouped under the building that makes them (madeAt), their users in the tip (usedAt); a loose relic shows its best slots with the place choice's Prestige change.
- **housing-pens:** the head counts occupants over the built rooms or cells; Pens shows captives as cards with a lesson slot; buyers as small cards.
- **run:** the quest run is a full-width theatre with a path bar; a check is marked failed only on positive evidence (its record, or the run ending on it); the rest-of-quest Ring reads restClear.
- **unknowns-pull / forge:** Unknowns as a ticket shelf with one Open all; the pull screen keeps the reveal steps with no labels; the Forge's Type tiles show the engine's draft cost with that Type.
- **training-contracts:** benches with seats as slots; the trainer picker shows the building the unit leaves and its Prestige change (assignEffect); Contracts as notices with WANT, GET and the fill.
- **weekplan-events:** the Week plan as alert cards and activity lanes; the event banner folds to a pill for the week (localStorage per seed and week); the GUI drops the engine's reassurance lines from the banner's tips, the CLI keeps them.
- **cli-wording:** the report's Result line takes gold's change from the week itself (WeekReport.gold, optional); the auto-player's play is unchanged (seed 7, 20 weeks, same state).
- **research:** the two open questions of research-screen.md take Claude's leans: the screen opens on a building's tree (the Library before it stands, else the building of the first Ready buy; the last one viewed is kept per viewer) with the map one press away, and a Prestige building's gold branch is capped at 5 levels a named step (`P.base.goldBranch`, placeholders: 5% a level, 120 gold, ×1.25). The auto-player buys no gold levels yet.
- **ai-timing:** the GUI caches the planned run's reply by request id and whole prompt and hands it to the departure step; a changed plan asks again.

- **integrate:** the plots (item 5) were built here, as the designer's "yes its show only" asked and D-0317 already said; two buildings that share a pos (a hand-made save) show on the next free plot, and a move writes the shown plots back; the map's ▲N badge sits above the worker faces; the Needs dial shows a need met free by the week's event (✨ and its tip line, D-0406), which the rebuilt dial had dropped; dead CSS removed from styles.css, base.css (the old Job board, research outline and drag-slot rules) and the never-defined `snd-btn` and `emo` classes; raw hex colours outside tokens.css and kit.css 171 → 136; the Rest box's label at 12 px; goods-save.ts picks a good used more than made, so its cut stock runs low.

### Proposed (design, waiting on the designer)

- **Level cap leaves the GUI top bar.** The bar shows `⤒N can level` (levelSummary) with the lowest cap as a tip line; the CLI header keeps `Level cap N`. The designer has not ruled on removing the stat (see [NOW.md](../NOW.md) open questions).
- **The words "in use" and "free"** for Prestige everywhere (Claude's reading of D-0492).
- **Research's opening view and the 5-level cap** above stand until the designer says otherwise (research-screen.md, Open questions).

## Consequences

- design/ pages: [ui-ai.md](../design/ui-ai.md) (every GUI screen row now says what the screen shows), [base.md](../design/base.md) (the plots), [ui-language.md](../design/ui-language.md); `v5/ARCHITECTURE.md` GUI section (kit, tokens, per-screen CSS, read helpers, test flags).
- A GUI number with no engine read helper is a bug; new screens are built from the kit and tokens only.
- The GUI tests find screens by `data-testid`; the capture tool (`cap.mjs`) compares each screen's characters against the 2026-11-09 audit. Integrate capture (seed 7, week 60, 1366 px): Base 3051 → 977 characters, Board 8335 → 736, Jobs 7371 → 873, Roster 4980 → 691, Needs 4031 → 946, Market 4343 → 826, Report 3481 → 782, Merc 3088 → 572, Weekplan 2881 → 535; every stage target met; 224 shared shots 468,583 → 97,563 characters; no phone shot scrolls sideways.
