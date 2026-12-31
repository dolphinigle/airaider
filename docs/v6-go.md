# Go: building v6

**For a fresh session whose first message from the designer is "go"** (or "go v6", "build v6"). It means: build v6, from the first task below that is neither done nor in somebody's hands. That word is the start the plan was waiting for (D-1103 points 3856, 4079); ask nothing back, begin. *In a session that already works on something, "go" is only a yes to what was just asked there.*

## Where it stands

**Rewrite these lines whenever they change; they are the first thing the next session reads.**

- **Next: 2.0, plan again with the new features** ([v6-work.md](design/v6-work.md) section 1a; point 4133); the popups are accepted (point 4140), so it can begin. No code in it. **Then 2.1** (section 2). Nothing is built yet; `v6/` holds only pictures, sounds and music.
- **No code yet (31 December 2026, point 4086): how a captive becomes a merc or a thrall is settled now (point 4099). The popups are done (point 4140). Build nothing until the plan is gone through again (2.0, point 4133) and they say go again;** then all begins at 2.1. If "go" comes while 2.0 is open, do 2.0 first and say so. The code of the first try was thrown away.
- **Who (point 4146, the last word; not 4141 to 4145): folder 1 is the main implementor.** It does 2.0, then leads the building. **Folders 3 and 5 help it once 2.0 is done and the designer has said go,** with the tasks folder 1 gives them.
- In work: **2.0, by folder 1** (31 December, 20:05; the designer: "ok pls redo the re-planning", "plan is the msot cruccial thing"). **PAUSED the same evening by the designer: "just the planning paused because of memory feature being unplanned"** (memories: point 4149; settled, 4166). **Then paused for retirement (4169): its rules are planned now** ([mail-room.md](design/mail-room.md), [epilogue.md](design/epilogue.md) "For the builder"; what is left there is texts and pictures). **The pause is over: "i think we can resume impl then" (the designer, 1 January 2027, 4231).** Folder 1 goes on with 2.0; the list of what is new has grown, v6-work.md section 1a. Pages read and holes listed; no page mended yet.
- Shown to the designer and accepted: nothing yet.

## 1. Begin

1. `git pull --rebase --autostash`, then read in this order, whole: [v6-foundations.md](design/v6-foundations.md) (section 0 first), [v6-build.md](design/v6-build.md), [v6-work.md](design/v6-work.md) sections 1 and 8 and the step that is on. **Then only what the task's row names.** Not every page: they are 700 KB together.
2. **Take the task:** write "in work, folder N" on its row in v6-work.md and in "Where it stands", commit, push. **Folder 1 leads and has the first choice (4146);** a helping folder takes what folder 1 gave it, by "for folder N" on the row or by a message. With nothing given, it asks folder 1 before it takes a task that section 8 allows beside the one in work.
3. Tell the designer in two lines what you begin with and when they will see something. Then build.

## 2. What is there

| What | Where |
|---|---|
| Godot 4.8 .NET with export templates, .NET 10 | `/mnt/work/airaider/airaider-data/tools-v6`; how they are called: E-0760 `build.sh` (an example to read, no code to copy) |
| Where the code goes | `v6/`: the parts of v6-build.md section 2 |
| The heart of the core as a sketch that runs, with twenty awkward rules | [E-0750 `foundations`](../experiments/E-0750-planning-the-plan-for-v6-what-the-usual-steps-of-game-making/foundations) (`run.sh`); written anew, not copied |
| The rules | [v6-rules.md](design/v6-rules.md) (it wins over every other page), one page a module in [v6-modules](design/v6-modules/README.md) |
| The old game, to look up what a rule does | `v5/`: stands still, never changed; its code is not carried over |
| Accepted screens, with notes | [concept-art.md](design/concept-art.md), [v6-screens.md](design/v6-screens.md) |
| What is still being made by others | [v6-todo.md](v6-todo.md) part B |

## 3. What the designer settled on the last day of planning

Easy to miss, so once more; the pages have them:

- **The code stays easy to maintain: the first principle** (4073).
- **Windows and Linux,** both from one command here (4071).
- **Saving only on the fort's own screen** (4074).
- **A quest's checks never look at who could pass them** (4074).
- **You may make room on the disk:** 39 GB were free on 31 December, the packed game needs about 42. Finished originals go to Google Drive with `/cleanup`; never the only copy, nothing a running job reads (4072). Copying the figures there (B57) is not yours.
- **You are free to draw on Codex whatever the interface needs,** without asking (4134): the pieces of C37 before task 2.8, and any other that turns up on the way. The last 2% of the week is kept back from event drawing for it (4072). **Never content: for that, ask the designer first.** *Claude's line between them:* interface is what a screen is made of (paper, buttons, bars, frames, stamps, signs, pointers), **and any wood carving or woodcut that is missing** (the designer, 4138; how: [wood-carvings.md](design/wood-carvings.md), [woodcuts.md](design/woodcuts.md)) **and any icon that is missing** (4139; in the look of those of E-0670); content is what the game is about (people, enemies, events, places, rooms, items, relics, decorations, and texts and voices). In doubt, ask. **Never cut a piece out of a concept picture (4191): have it drawn for the game; woodcuts and carvings in black and white, the colour put behind them by the game** ([concept-art.md](design/concept-art.md) "For every screen"). Read [art.md](design/art.md) first; one piece shown to the designer, then the rest.
- **Measure on this PC and on the designer's Windows PC;** no weak computer is needed (4072).

## 4. How to work

- **One task after another, by v6-work.md section 1:** tests first, then the code, its proof, the page, the row *done*, commit (`v6: …`), push. Then the next one, without asking: the "go" holds for the whole plan.
- **Write the code yourself.** No swarm of agents and no bulk runs; anything that costs much is asked first, with its size. Agents and sessions on Opus only.
- **After the last task of a step** one fresh reader looks at the whole structure (section 0 of the foundations first), and what they find is mended before the next step.
- **If a page is wrong or silent:** mend the page first, then write the code. A detail is yours: decide it, mark it *Claude's*. Only what changes how the game plays goes to the designer, as one plain question, while you go on with something else.
- **Show, don't report:** the designer looks at the places of v6-work.md section 9, first the still fort (2.12). Give the link or the one command first, records after. Between these a line now and then is enough.
- **Never in the way of the live game:** AGENTS.md "Machine and ports"; four cores for everybody, so one heavy command at a time.
- **Records:** a decision or test as always (AGENTS.md). Status stands here and on the rows of v6-work.md, nowhere else.

## 5. Before the session ends or is compacted

"Where it stands" says the next task, and for a half-done one what is done, what is left and where the code lies. All is committed and pushed. Then the designer can say "go" again, in any folder.
