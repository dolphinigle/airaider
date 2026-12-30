---
id: E-0760
title: "THROWAWAY, a Windows game built on this Linux PC and started on the designer's other PC over the home network"
date: 2026-12-30
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can a Godot C# game be built for Windows on this Linux PC, fetched and started on the other PC, and reach this one?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The risky part of v6-build.md section 10a (D-1103 points 3935, 3943): no source confirmed that a C# game can be exported for Windows from Linux, and one report says it failed. If it can't, the build must happen on the Windows PC. **All code here is thrown away;** v6's own is written from scratch (the designer).

## Setup

- Tools, in `~/airaider-data/tools-v6`: Godot 4.8 .NET with its export templates (checked against the release's sums), .NET 10.
- `game/`: a window with a room picture opened by our own loader, a moving box, a save, a question to this PC, one report (Windows version, graphics card, pictures a second).
- `starter/`: a small Windows program that fetches what changed, checks each file's sum, starts the game.
- `home.py`: gives out the build and the starter, home network only. `build.sh` makes everything into `raw/`.

## Result

**On this PC, 2026-12-30:**

- **The Windows game builds on Linux:** in 13 seconds, 184 MB with .NET inside (99 MB of it Godot's own program). Without a `.sln` file the C# part is silently left out and the export still ends "with warnings" only: v6's build must check that the game's DLL is there.
- **The starter:** 11 MB, one file. First fetch 194 files, 183 MB, 2.7 s (on this PC itself, not over the network); unchanged: nothing fetched; one damaged file: only that one again.
- **The Linux twin ran** (a drawn-by-processor test screen, so its speed says nothing): our own loader opened a WebP room beside the game, never imported by Godot; it saved, reached this PC and sent its report.

**On the Windows PC:** waits for the designer. Page: http://192.168.68.84:8610 (unit `airaider-e0760-home`; stop: `systemctl --user stop airaider-e0760-home`). Reports arrive in `raw/reports.jsonl`.

## Verdict

## Next

The designer opens it on the Windows PC. Then: stop the unit, write the verdict, throw the code away.
