# The unit tray (FT-011, D-0700)

> The plan for the UI rework the designer asked for on 2026-11-15. Planned by a Fable brief that read the real screens; built by Opus in phases. What each phase built is in the decisions it cites.

**The designer, verbatim:** "pls add major UI rework to todolist tonight: things like rimworld, sultan game, keeps the mercs list as a "always there" (either top or bottom). i think we want similar to sultan game where we keep all mercs/thralls as cards at the bottom of the screen, filterable by idle etc. Assignments can just drag the cards to the slots eg for quests and job assignment"

**Scope.** Web UI only (`v5/src/web/`). No engine rule, command or CLI change. Every tray action sends commands the engine already lists (`assign`, `unassign`, `squad add/remove/up`, `levelUp`, `open`, `back`), found through `choices()` as `screens/jobdrag.ts` does today. The CLI already prints every tray fact (`cli/screens/base.ts` "No Job:", the roster lines, the week-plan lanes), so no CLI work. The pixel budgets below are computed from the CSS, not measured.

## Three facts that shape the design

- **Commands are listed per screen.** `assign`/`unassign` appear only on `jobs`, `building` (its own Jobs) and `training`; `squad` only on `board`. A drop elsewhere must walk listed doors, as `Base.tsx` `useJobDrag.drop` does: open `jobs`, send, `back`.
- **Housing has no assign command.** Beds fill automatically, so they are not drop targets.
- **Pens hold captives, not thralls.** Captives are not in the tray, so the pens are not drop targets.

## 1. The tray

**Position.** Bottom, full width, one dark bar. It is the only bottom bar on planning screens: it replaces the base's `EndDock`, the board's `SquadBar` dock and the Job board's idle dock. Render it in `App.tsx` after `</main>`, wrapped in the kit `Dock` (sticky bottom, sets `--k-dock-h`, so toasts, barks and `.bplace` already sit above it).

**Size.** One row, sideways scroll, never wraps.

| Viewport | Face | Card | Head | Tray height | Cards visible |
|---|---|---|---|---|---|
| 1366x768 | 64 px (`--face-xs`) | 84 x 110 | 34 | 156 (20%) | 14 |
| 1920x1080 | 112 px (`--face-sm`) | 124 x 163 | 38 | 217 (20%) | 14 |

- Why 64 at 768: 112 would cost about 210 px and leave under 500 px for the screen. 64 is also the face already used in base cells, so a card and a Job slot match.
- Add `--tray-face: var(--face-xs)` to `tokens.css`, raised to `var(--face-sm)` under `@media (min-width: 1700px) and (min-height: 1000px)`. Always pass `size="xs"` to `PortraitCard` and set `.tray .k-pc.xs, .tray .k-slot.xs { --pcs: var(--tray-face) }`. CSS only, no hook.
- Past 14 cards: the mouse wheel scrolls the row sideways, and `◀ n` / `n ▶` buttons show how many cards are off each side.
- A `▾` button folds the tray to its head (stored in localStorage `airaider.v5.tray`). Filter counts stay visible when folded.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│[All 18][💤 Idle 3][🩹 Hurt 2][⤒ Can level 1][⛓ Thralls 4]  [📍Place][⚔Power][⤒Level]  Moving Brenna: click a place (Esc)   🍽2 🧺1 ◆12→14 [End week ▸][▾]│
├──────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│◀2│ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ ┌card┐ │ 2▶│
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

```
┌──────────┐  84 x 110 (1366)
│⤒      🩹2│  top-left: ⤒ can level (a button) or 🔒 held by Morale
│   FACE   │  top-right: ONE mark, most urgent: 🚪 will leave > 🩹n injuries > ✚ unhealed
│ 7        │  level pill bottom-left; frame = star tier (thrall: purple --terror frame)
│▓▓▓▓▓▓░░░░│  HP bar, 4 px
│Brenna    │  first name (thrall: "⛓ Grol")
│⚒ Smithy  │  the fact line
└──────────┘
```

**Fact line.** Read `weekPlan(s).rows` once per state.

| Row kind | Line |
|---|---|
| idle | `💤 Idle` as an amber chip (`--warn` on `--warn-soft`) |
| work | key icon + building name |
| rest | `🛏 Infirmary` |
| teach / study | `🎓 Teaching` / `📖 Studying` |
| quest / loan | `⚔ Quest` / `🤝 On loan`, card dimmed |

On the board with a quest picked, the line becomes `⚔ 124` plus `▲` or `▼` (from `matchups(fightMerc(...), q)`). Thralls there read `⛓ no quests`, dimmed.

**Marks.** `levelSummary(s)` gives ready and blocked; `hungerPreview(s)` gives leaving.

**Thralls.** Same card, with a purple frame and `⛓` before the name. They share the row; no second tray.

**Pointer.**
- **Click**: picks the card up (gold outline; the head note says `Moving Brenna: click a place`); a second click or Esc puts it down. On a screen with no drop target, a click opens the unit card popup instead.
- **Click on the board (the coordinator's amendment, D-0700):** with a quest picked, a click on a tray card puts the merc in the next free squad slot, and a click on a card already in the squad takes it out, as the old picker's click did. One click stays one click; dragging is for a chosen slot or a reorder. A card in the squad wears a green `⚔ Squad` fact line and outline. The head note says `Click a card to add it to the squad`.
- **Right-click**: the unit card popup (`useUnitCard().openUnit`), always.
- **Drag** (6 px threshold, ghost face): same as pick up, then drop.
- **⤒**: sends `levelUp`.

## 2. Filters and sort

- **Filters** (one at a time, each with a count): `All`, `💤 Idle`, `🩹 Hurt`, `⤒ Can level`, and `⛓ Thralls` only when thralls exist. An empty filter shows one line, for example `✓ Nobody idle`.
- **Sort**: `📍 Place` (idle first, then by building, away last; default off the board), `⚔ Power` (default on the board; with a quest picked it orders by the old `fitScore` first and is labelled `⚔ Fit`), `⤒ Level`.

## 3. Drag targets

**One drag system**, new `tray/drag.tsx` (a context provider in `App.tsx`). It replaces `useJobDrag` in `Base.tsx` and `useHold` in `Jobs.tsx`; move the pointer code, do not copy it.

- `hold = { unit, from: 'tray' | 'job' | 'squad', drag }`.
- Targets are found by DOM (`[data-drop]`, as `targetAt` does today).
- Lit and dim states come from the context.
- The tray root is `data-drop="bench"` (keep the literal; it now means "the tray").

**Showing a refusal.** While held, legal places are green and refused ones dimmed. The tray head note (aria-live) writes the engine's reason in red while the pointer is over a refused place. A drop or click on one raises a red toast with the same words. A legal drop gives the usual green toast.

| Screen, slot | Drop does | Full or not allowed | Take out | No-drag path |
|---|---|---|---|---|
| Base grid Job slot (`DragSlot`) | `planDrop`: `unassign` + `assign`; onto a worker, a swap | engine words ("X can't work as Smith.", "no free slot.") | drag the face to the tray, or click it then the tray | click card, click slot; an empty slot clicked with nothing held opens the building |
| Job board and Building `JobSlots` (includes Infirmary Patients and the Training Ground's Trainer; same `assign`) | same | same | the existing `×`, or drag to the tray | click card, click slot; `+` with nothing held opens the existing picker |
| Board squad slot | empty: `squad add`. Filled: `remove` it, `add`, then `up` until it sits there. Slot to slot: `up` chain (reorder) | thrall: "Thralls do not go on quests."; on loan: "X is on loan this week."; a locked slot writes its reason under itself ("Lv 5 fighter opens this") | click the filled slot (as today), or drag to the tray | click a card (adds to the next free slot); Auto-pick stays |
| Training student seat (phase 3) | the listed `open training id=<unit>` (the existing lesson picker) | "X has nothing to learn here." | existing `×` | existing `+` popover |

**Not drop targets.** Housing beds, pens, and Contracts loans (click-picked as today).

**Job drops from any screen**, new `tray/drops.ts`:
- `jobsRoute(s)`: `[]` on `jobs`; else the `jobs` door; else `back` then `jobs`. Stepped on copies.
- Plan with `planDrop` on that state.
- `act` the route and the steps, then `back`, then re-open the screen you were on (the listed `open` with the same `screen` and `id`).
- With no route (a building opened while the board is the main screen), plan on the live state.
- React 18 batches the `act`s, so no screen flashes; the base already relies on this.

**Squad drops.** `planSquad(s, unit, from, slotIndex)` in the same file, checked choice by choice on copies like `planDrop`.

## 4. Deleted or shrunk

**Phase 1**
- `screens/Base.tsx`: delete `Bench`, `EndDock`, `Leaving`, `useJobDrag`, `dropTargets`, `targetAt`, `Dnd.look`, and all `Inspector`, `hoverProps`, `useInspect`, `openCard` use. The warning chips and the End week button (with the `aiWait` spinner) move into the tray head, shown when `end` is listed. Drop the idle-count chip and the squad, loan and idle faces; the cards say it.
- `screens/base-grid.css`: delete `.bbench*`, `.bdock*`, `.dsl-look`.
- `screens/Board.tsx`: delete `Picker`, `Tile`, `Sort`, `mercActs`, `cardActions`, `Inspector` use; move `fitScore` to the tray. `SquadBar` becomes `SquadPanel`, a normal panel under the picked poster: slots, win ring, gold, warnings, Auto-pick, Skip, Send. Each slot shows face, name, HP, `⚔ Power`, and the fit and check chips the tile had. Keep the test ids `squad-bar`, `squad-slot`, `squad-fill`, `skip`, `squad-send`.
- `screens/board.css`: delete `.qb-sort`, `.qb-grid`, `.qb-tile*`, `.qb-order`, `.qb-lv`, `.qb-info`, `.qb-fit`, `.qb-dock`. Add `.qb-squad { --face-md: 112px }` and `@media (min-height: 900px) { --face-md: 144px }` (the designer's 144 ruling).
- `screens/Inspector.tsx`: delete. `screens/inspector.css`: delete `.binspect*` and `.insp-wrap`; keep `.mi*` (the popup uses it).
- `screens/Jobs.tsx`: delete `Tray`, `useHold`, `dropTargets`, `targetAt`; pass `hold` from the context. `screens/jobs.css`: delete `.jtray*`, `.jghost`.

**Phase 3**
- `screens/Roster.tsx` and `screens/roster.css`: delete. Remove `roster` from `SCREENS` in `App.tsx` (the `Stub` covers an old save) and from `DOORS` in `Base.tsx`; add `'roster'` to the board's `shown`. The Fallen drawer moves to a `🪦 n` chip in the tray head. The engine's `roster` screen stays (the unit popup's "Open card" walks through it).
- `screens/WeekPlan.tsx`: delete the lanes (`wp-lanes`); keep the alerts.
- `screens/Merc.tsx`: delete the `mc-swstrip` face strip; keep `◀ ▶`.

**Unchanged.** `Housing.tsx`, `Pens.tsx`, `EndWeekConfirm.tsx`.

**Room at 1366x768.** The stage has 768 − 56 − 156 = 556 px.
- Base: loses the bench and dock (about 124 px) and gains the tray, net −32 px. Two full rows of cells plus the top of a third; the page scrolls.
- Board: head 44 + poster about 200 + squad panel about 185 fits without scrolling.
- `shell.css`: `.app` rows `auto 1fr auto`; `.respanel` max-height also subtracts `var(--k-dock-h, 0px)`.
- `screens/base.css`: `.dragghost` z-index from 40 to above `--z-dock`, or the ghost slides under the tray.

## 5. Where the tray shows

Every `phase === 'plan'` screen. Not on the start screen, the run (`showRun`), the reward, the report or `#kit`. Popups and drawers cover it (z 800+).

## 6. Build order

**Phase 1: tray, drag to Job on the base and Job board, drag to squad.**
- New: `tray/Tray.tsx`, `tray/drag.tsx`, `tray/drops.ts`, `tray/tray.css`.
- Edit: `App.tsx`, `shell.css`, `tokens.css`, `kit/portrait.tsx` (`SlotDrop` gains `{ squad: number; unit?: string }`, giving `data-drop="squad" data-i`), `screens/jobdrag.ts` (`DropAt` gains the same), plus the phase 1 deletions.
- Tests: `test/gui/drag.mjs`, `test/gui/screens.mjs` (bench becomes `[data-testid="tray"]`, the merc-tile checks become squad-slot checks). `test/jobdrag.test.ts` must still pass.
- ⤒ works where `levelUp` is listed (the board).
- Check at 1366x768 and 1920x1080:
  - Base: tray, 14 cards, filters and End week visible without scrolling; no bench or second bar; the last grid row scrolls clear of the tray; a toast and the placing strip sit above it; the drag ghost stays above the tray.
  - Base: idle card to a slot assigns; worker to the tray unassigns; worker onto a worker swaps; a refused drop shows a red toast; click-then-click works; Esc cancels; right-click opens the card.
  - Board: poster, all squad slots and Send visible without scrolling; a click adds and removes; drag in, drag out, reorder; a thrall is refused with its sentence; no card name is clipped mid-letter (ellipsis only).
  - Run and report: no tray.

**Phase 2: every Job slot, from anywhere.**
- `jobsRoute` with the return walk. `screens/JobSlots.tsx`: workers get `grab`; `hold` comes from the context in `Building.tsx` and `Training.tsx` (trainer slot).
- A lit slot shows the held unit's work there (`preview.wp` of the planned `assign`) as `+4.2`.
- ⤒ from any screen (walk: `roster` door, `levelUp`, back, re-open).
- Wheel scroll, `◀ ▶` counts, fold.
- Check: on a building screen, a drop from another building lands and the screen does not change or jump to the top; an unhurt merc on a Patient slot is refused in words; the folded tray still shows `Idle n`.

**Phase 3: deletions.** The phase 3 list above, the student-seat drop, `test/gui/screens.mjs` roster steps. Check: no Roster door; an old save on `roster` still gets Back; the Week plan shows alerts only; the merc card's `◀ ▶` still work.

## 7. Risks

- **Fit comparison is thinner.** The picker's side-by-side chips become one `▲/▼` on the card plus full chips once slotted. Fit sort and Auto-pick cover it.
- **Hold-start cost.** `legalDrops` runs `choices()` per target; it is fine on the base today. If a hold start lags on a big base, compute on first hover.
- **Hidden cards past 14.** Mitigated by idle-first sort and always-visible counts.
- **GUI tests.** About ten `test/gui/*.mjs` scripts use the removed ids (`bench`, `merc-tile`, `roster-card`); grep and fix them per phase.

## Open for the designer (built on the recommended answer meanwhile)

1. One row of 14 cards (64 px faces at 768 tall, 112 px at 1080) with scroll past that, or two rows? Built: one row; two rows would take 30% of a 768 screen.
2. Delete the Roster screen once the tray, the right-click card and the `🪦` chip cover it? Planned: yes, in phase 3.
3. On the board a click on a tray card adds it to the squad (one click, as before); everywhere else a click picks the card up and a second click on a place drops it.
