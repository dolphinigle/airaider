# Folder 5: go on here (written 1 January 2027, before the restart of the PC and the change of the Claude account)

Folder 5 helps folder 1 build v6. Its session is called "V6 coordinator": find it with ListAgents; the old addresses are gone after the restart. It gives the tasks; the designer does not want to be asked about them.

## First, after the restart

1. Is the graphics card back (`nvidia-smi`)? Then `v6/tools/lag.sh`, with nothing else running: the lag tests of 3.15, 3.16, 3.17 and the Roster were never measured.
2. `git pull`. The new `check.sh` and `tools/env.sh` are on main: builds and checks run at the lowest priority and wait for each other (the designer's PC had lagged, load 90). Folder 1 has not run the new check as a whole: look closely at the first run. No check beside anything else.
3. Compile with `/mnt/work/airaider/airaider-data/folder-5-v6-tools/build.sh` (takes out needless usings, prints only what is wrong; no output = clean).
4. Pictures of our own app are looked at by a Haiku agent, never by Claude itself. The old one is gone: start a new one.

## Job 1: the build for the designer's starter

**0.6.2 is the newest that is up, and stays so until the steps below are done.** The next is 0.6.3.

**Why release.sh stopped on 1 January:** the whole check was green (37 parts, lag not measured), then the packer said that people, places and tables had grown by more than a tenth. Nothing was put up.

**What was found then:** `tools/release/packs.txt` lists only the 60 or so people of the fort made by hand, but since 3.15 the game founds a company with any of 6,222. Packed by today's list and started three times with a new company, 3 of 3 threw "Sequence contains no matching element" in `Fort/Figures.DrawnAs` (no fort), and one piece of music was missing each time. Logs: `folder-5-v6-tools/now-1.log` to `now-3.log`.

**Folder 1 decided:** pack people (splashes, faces, figures, sway, marks: 7.2 GB) and music, paper, land, relics (3.5 GB), about 10.7 GB. Quests come with 5.10, events with their screen. The growth is meant this time: confirm it with `--grown` for these sets and name the reason in the notes. Folder 1 tells the designer about the size.

What is left, in this order:

1. **The starter: branch `code/starter-room`, written, never compiled or tested.** It looks at the free room first and says how much is missing, starts the build that is there when a fetch fails, and its count reaches the whole size after an interruption. Merge it into main when its tests (Release.Tests) are green, then the check.
2. **Put the mended starter up alone,** with 0.6.2 still the newest (folder 1 said yes, once the tests and the check are green). release.sh can't do that yet: it only puts up starter and build together. The starter on the designer's PC replaces itself before it asks for a build; that is covered by a test here and was not seen on their PC.
3. **packs.txt:** the two lines above in place of the single people.
4. **release.sh:** stop when the disk would fall under 20 GB free (48 GB were free on 1 January); found a new company several times from the packs and stop at any missing picture or sound (today it starts once); make a build without putting it up. The links between builds are in (`cp -l`, commit 8769cdb1ea, media tests green), but release.sh has not run with them yet.
   How a new company was founded from packs: an empty `XDG_DATA_HOME`, then `"$GODOT" --headless --path apps/game -- --once --packs=<folder>`, and no line with ERROR in the log.
5. **The large build goes up only when the designer's PC has the new starter and has enough room.** If that can't be seen from here (`airaider-data/releases/from/<PC>/logs`), leave it ready and write so in docs/now/5.md.

The notes for the build ([v6-play.md](../../docs/v6-play.md)) already say that the game can close by itself now and then.

## Job 2: 3.18, then 3.19

**3.18 is begun and on main** (commit d7b5d8e073): the Roster in cards or rows, whoever is picked large beside them, opened as it was left (`v6/apps/game/People/RosterPage.cs`, `KeptList.cs`; gallery views `fort-roster`, `fort-roster-rows`).

Left in 3.18: a person's own page (portrait, paper, dates, the reasons of Morale, the strip of faces, buttons from the offers: `Dismiss`, `LetGo`, `Stay`, `Retire`, `Rehire`, `CutContact`), reached by a right click or "Open"; then the Morale page, Terror, the relics page, Inventory, the Character screen without drawing. Read first: the notes in [concept-art.md](../../docs/design/concept-art.md) (Roster, a unit's own page, Morale and Terror, relics, Inventory, Cards or rows) and "People" in [v6-screens.md](../../docs/design/v6-screens.md). In the app, views give `Command?`, yes or no, and words; the app may not use the types of Work, Needs or Items.

**3.19:** "End the week?" with Week's `EndOfWeek`, and a plain report, so that weeks can be played by hand. Agreed with folder 3: the report goes into `OpenGame.ComeHome`. `_playback.IsOver(game, week.Facts)` says yes when the quest was watched or there was none, and it says so once: remember it. Then show the report, and call `game.ArriveHome()` when it is closed. `game.WeekReading` is the game after the week, `game.Reading` before it. The report must close with Escape (folder 3's trial `Gallery/QuestWatched.cs` presses it).

After each: its row in v6-work.md, v6-go.md, docs/now/5.md, "As built" in v6-screens.md (the Roster's line is still missing there); commit, push, see that the push went through.

## Job 3: the game closes by itself now and then

- **Seen:** about 5 of 135 automatic trials under heavy load, never in 80 plain starts. A crash inside .NET (libcoreclr, on a worker thread, while the background collector runs); no unsafe code of ours. Alike: dotnet/runtime issue 139872, the same version 10.0.16. The cause is not proven.
- **Seen by folder 1 too (1 January, load about 90):** "Handle is not initialized" in `GCHandleBridge.FreeGCHandle`, once in the app's trial, which itself ended well; the same trial alone was clean. Folder 5's check had the same message once. Whether it belongs to the crash is not known.
- **The comparison was ended for the restart:** as usual 8 runs, 1 crashed (exit 134); without the background collector 8 runs, none crashed, 1 ended with a fault of the trial itself ("the gate has no job for them"). Too few to say anything. Nothing was changed in the game for it.
- **To go on:** `folder-5-v6-tools/crash/ab2.sh` (its `S=` names a folder in /tmp: give it a new one) with the copy of the built game in `airaider-data/v6-hunt`. If it helps, measure the pauses first; only then `<ConcurrentGarbageCollection>false</ConcurrentGarbageCollection>` in the app's csproj, and tell folder 1.
- **When this is over, delete `airaider-data/v6-hunt`** (2.5 GB, made by folder 5).

## Small things

- Look at the walkway's end at the palisade (`fort-new`, x 1635 to 1697) when passing there.
- Open: what a battle item does (5.10, folder 3), the storehouse woodcut behind the Goods page's top row, `BuyMissing` (6.9), carved strips for the Mail Room and the Holiday Room (v6-todo B61).
- The PNG originals of E-0783 go to the archive with the next `/cleanup`.
- Two old autostashes of 26 December belong to another session: leave them.
