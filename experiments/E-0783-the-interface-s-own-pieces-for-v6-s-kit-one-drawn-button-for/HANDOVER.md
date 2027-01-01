# Folder 5: go on here (written 1 January 2027, before the restart of the PC and the change of the Claude account)

Folder 5 helps folder 1 build v6. Its session is called "V6 coordinator": find it with ListAgents; the old addresses are gone after the restart. It gives the tasks; the designer does not want to be asked about them.

## Where it stands (1 January, 22:40)

- **Build 0.6.3 is up** and the designer's PC has the new starter (124.9 GB free). Made with `release.sh --ready --known-lag`; the next build has to pass the whole check with the lag test.
- **A build after each round of the designer's feedback** from now on (folder 4 asked for it). `tools/release/release.sh` alone does all of it; `--grown <sets>` where the packer names them; the next one needs at least `sound,tables`.
- **Lags:** `kit.Turns` (v6-build.md, "What is too much for one frame"). Measure one place: `airaider-data/folder-5-v6-tools/lag1.sh "Goods page|layers"`.
- **Never edit v6 while a check or a release of this folder runs:** it compiles the files as they lie there.
- **Everything for the designer goes through folder 4.**

## Job 1: the drawn pieces (points 4337, 4340)

Folder 4 drew all of [PIECES.md](PIECES.md) (E-0790). They are in the Kit and on the fort's pages on the **branch `code/pieces`** (worktree `/mnt/work/airaider/airaider-data/folder-5-pieces`, only v6/apps/game), **never compiled or looked at.** New: `Kit/Framed.cs` (plate, card, stitched edge, discs). Merge folder 1's push first (ListRow and TeacherRow have the StyleBoxFlat now; SmallDisc and DoneSeal should use the disc and the tick), compile, pictures by `tools/kit.sh`, a look by Haiku, the lag test, push, remove worktree and branch.

## Job 1b: the lag test

1. **Name the pages that could not be measured,** and release.sh doesn't accept them (agreed with folder 1).
2. **The card's own time:** the patch `folder-5-v6-tools/framework-card-time.patch` prints how much of "to the card" is ours and how long the card itself takes. The suspicion: on a screen nobody sees the game waits for each picture to be finished, which a real screen doesn't ask for, so both times are added up. Measure first, then agree with folder 1.
3. Over the limit by 0 to 2 ms: the next building or its upgrades opening, a good's popup.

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
