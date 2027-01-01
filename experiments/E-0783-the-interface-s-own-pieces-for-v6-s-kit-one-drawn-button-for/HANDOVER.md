# Folder 5: go on here (written 1 January 2027, before the restart of the PC and the change of the Claude account)

Folder 5 helps folder 1 build v6. Its session is called "V6 coordinator": find it with ListAgents; the old addresses are gone after the restart. It gives the tasks; the designer does not want to be asked about them.

## Where it stands (1 January, 17:00)

- **The graphics card works.** The lag test ran on it and found six slow places; five are mended and the Goods page nearly. How: `kit.Turns` (v6-build.md, "What is too much for one frame"), and `WhoCouldWork` no longer tries everybody out.
- **Measure one place:** `airaider-data/folder-5-v6-tools/lag1.sh "Goods page|layers"`. It compiles without the lock, then waits for it. A measurement is only worth something when little else runs: the line "others used" says so.
- **Never edit v6 while a check or a release of this folder runs:** the check compiles the files as they lie there.
- **The lock:** folder 3 and folder 4 queue there too; `/proc/locks` says who holds it, `fuser` also lists those who only wait.
- **Everything for the designer goes through folder 4** (one short message with the link and the one question).

## Job 1: the build for the designer's starter

**0.6.2 is the newest that is up, and stays so until the steps below are done.** The next is 0.6.3.

**Why release.sh stopped on 1 January:** the whole check was green (37 parts, lag not measured), then the packer said that people, places and tables had grown by more than a tenth. Nothing was put up.

**What was found then:** `tools/release/packs.txt` lists only the 60 or so people of the fort made by hand, but since 3.15 the game founds a company with any of 6,222. Packed by today's list and started three times with a new company, 3 of 3 threw "Sequence contains no matching element" in `Fort/Figures.DrawnAs` (no fort), and one piece of music was missing each time. Logs: `folder-5-v6-tools/now-1.log` to `now-3.log`.

**Folder 1 decided:** pack people (splashes, faces, figures, sway, marks: 7.2 GB) and music, paper, land, relics (3.5 GB), about 10.7 GB. Quests come with 5.10, events with their screen. The growth is meant this time: confirm it with `--grown` for these sets and name the reason in the notes. Folder 1 tells the designer about the size.

What is left, in this order:

1. **The starter is up** (16:18). It writes `airaider-data/releases/from/<PC>/starter.txt` with the free room when the designer opens it; folder 4 has asked them to.
2. **Make the build:** `folder-5-v6-tools/goods-then-build.sh` measures the Goods page and then runs `tools/release/release.sh --ready --grown people,figures,sway,marks,music,paper,land,relics`. Its log: `release-063.log`. packs.txt, the 20 GB stop and the five companies are in release.sh.
3. **Put it up:** `tools/release/release.sh --up`, once starter.txt shows at least 13 GB free. Then one line to folder 4 and folder 1.

## Job 2: 3.18, then 3.19

**3.18 is begun and on main** (commit d7b5d8e073): the Roster in cards or rows, whoever is picked large beside them, opened as it was left (`v6/apps/game/People/RosterPage.cs`, `KeptList.cs`; gallery views `fort-roster`, `fort-roster-rows`).

Left in 3.18: a person's own page (portrait, paper, dates, the reasons of Morale, the strip of faces, buttons from the offers: `Dismiss`, `LetGo`, `Stay`, `Retire`, `Rehire`, `CutContact`), reached by a right click or "Open"; then the Morale page, Terror, the relics page, Inventory, the Character screen without drawing. Read first: the notes in [concept-art.md](../../docs/design/concept-art.md) (Roster, a unit's own page, Morale and Terror, relics, Inventory, Cards or rows) and "People" in [v6-screens.md](../../docs/design/v6-screens.md). In the app, views give `Command?`, yes or no, and words; the app may not use the types of Work, Needs or Items.

**3.19:** "End the week?" with Week's `EndOfWeek`, and a plain report, so that weeks can be played by hand. Agreed with folder 3: the report goes into `OpenGame.ComeHome`. `_playback.IsOver(game, week.Facts)` says yes when the quest was watched or there was none, and it says so once: remember it. Then show the report, and call `game.ArriveHome()` when it is closed. `game.WeekReading` is the game after the week, `game.Reading` before it. The report must close with Escape (folder 3's trial `Gallery/QuestWatched.cs` presses it).

After each: its row in v6-work.md, v6-go.md, docs/now/5.md, "As built" in v6-screens.md (the Roster's line is still missing there); commit, push, see that the push went through.

## Job 3: the game closes by itself now and then

- **Seen:** about 5 of 135 automatic trials under heavy load, never in 80 plain starts. A crash inside .NET (libcoreclr, on a worker thread, while the background collector runs); no unsafe code of ours. Alike: dotnet/runtime issue 139872, the same version 10.0.16. The cause is not proven.
- **Seen by folder 1 too (1 January, load about 90):** "Handle is not initialized" in `GCHandleBridge.FreeGCHandle`, once in the app's trial, which itself ended well; the same trial alone was clean. Folder 5's check had the same message once. Whether it belongs to the crash is not known.
- **The comparison was ended for the restart:** as usual 8 runs, 1 crashed (exit 134); without the background collector 8 runs, none crashed, 1 ended with a fault of the trial itself ("the gate has no job for them"). Too few to say anything. Nothing was changed in the game for it.
- **To go on:** `folder-5-v6-tools/crash/ab2.sh` (its `S=` names a folder in /tmp: give it a new one). It needs a built copy of v6 that nobody compiles in; the one of 1 January (`airaider-data/v6-hunt`, commit of about 11:00) was deleted for the disk's sake: make it anew and change the path in `ab2.sh` and `hunt3.sh`. If the setting helps, measure the pauses first; only then `<ConcurrentGarbageCollection>false</ConcurrentGarbageCollection>` in the app's csproj, and tell folder 1.

## Small things

- **Before the restart `code/starter-room` was a branch; it is merged** and can be deleted.
- Look at the walkway's end at the palisade (`fort-new`, x 1635 to 1697) when passing there.
- Open: what a battle item does (5.10, folder 3), the storehouse woodcut behind the Goods page's top row, `BuyMissing` (6.9), carved strips for the Mail Room and the Holiday Room (v6-todo B61).
- The PNG originals of E-0783 go to the archive with the next `/cleanup`.
- Two old autostashes of 26 December belong to another session: leave them.
