---
id: E-0760
title: "THROWAWAY, a Windows game built on this Linux PC and started on the designer's other PC over the home network"
date: 2026-12-30
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can a Godot C# game be built for Windows on this Linux PC, fetched and started on the other PC, and reach this one?
verdict: "Yes: built here in 13 s, fetched in 6 s, ran at 58 pictures a second on the Windows PC, saved and reached this PC"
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

**On the designer's Windows PC, 2026-12-30, "works":** Windows 10, Radeon RX 6700 XT. 183 MB fetched over the home network in about 6 s; 58 pictures a second, slowest frame 17 ms; our loader opened the room in 46 ms; saved; reached this PC. *Not seen:* a second start there (that it then fetches nothing was only tried on this PC).

## Verdict

It works: the Windows build is made on this Linux PC, no build tools are needed on the Windows one. The plan of v6-build.md section 10a stands.

## Next

v6's own starter and build are written from scratch in step 2; nothing here is copied. Kept for it: Godot 4.8 and .NET 10 in `~/airaider-data/tools-v6`. The test's page is stopped, its builds deleted; the scripts stay here only as the record.
