# The brief: finishing the plan of v6 on paper

The game is Fort Misfits, a fantasy colony simulator: weekly turns, a fort with rooms, mercenaries, captives and thralls, quests with autobattles, factions, events. v5 is a finished TypeScript prototype; v6 is written anew in C# with Godot 4.8 .NET. **All of it is on paper for now: write no game code, run no builds, start no other agents.** The designer's order (2026-12-31): bring the plan and the architecture up to date with everything decided since, and "just plan so v6 impl is good".

**Where.** Checkout: `/tmp/claude-1000/s/949761096634/scratchpad/wt-thralls` (write here, only the files named in your job). It is a partial checkout: what is missing there (other experiments, v5 screens and server) read in `/mnt/work/airaider/5`, **read only**. Finished media: `/mnt/work/airaider/assets/v6`, read only. Raw output: `/mnt/work/airaider/airaider-data/experiments`. Temporary files: `/tmp/claude-1000/s/153199383941/scratchpad`. Run no git command that changes anything. Never search the whole disk, `/mnt/work` or a big parent; give exact folders. The PC has 4 cores and other jobs run: counts and `du` at `nice -n 19`, nothing longer than a minute. Never open a picture; names, sizes and data files are enough. Contact nobody and send nothing outside.

**Read first, in full:** `docs/design/v6-build.md`, `docs/design/v6-foundations.md`, `docs/design/v6-rules.md`, `docs/design/v6-modules/README.md`, `docs/design/v6-modules/all-words.md`. Then what your job names. The rulings of 30 and 31 December (points 3850 to 4019), one a line: `/tmp/claude-1000/s/153199383941/scratchpad/pts.md`; older points: grep the number in `docs/decisions/D-1103-*.md` (huge, never read it whole).

**When sources disagree:** a newer ruling of the designer in D-1103, then v6-rules.md, then v5's code, then the older design pages. A later point may replace an earlier one: read to the end before you use one.

**How to write**
- For a programmer who has never seen v5 and builds from these pages alone. Plain whole words, short lines, tables where they help; the game's own words. No history, no praise, no filler.
- **Never invent a rule of the game or a number.** What only the builder needs, settle yourself and mark it *(Claude's)*. Give the source of what you state (a point, a page, a path).
- Every path, count and size you write is one you looked up now, not one an older page claims. Where the two differ, say so in your report.
- Link to the page that has the details; never copy it. One fact stands in one place.
- Keep to the architecture. If something does not fit it, say so with the smallest mend; don't bend it silently.
- Questions for the designer: only what a player would notice and no source answers. Look for the answer first. Few, plain, each with your proposed answer.

**End with a report under 500 words:** what you changed or wrote; what does not fit; what other pages need because of it (page, exact words); what you could not check; the questions for the designer.
