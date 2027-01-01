# Folder 5: go on here (written 1 January 2027, before the restart of the PC and the change of the Claude account)

Folder 5 helps folder 1 build v6. Its session is called "V6 coordinator": find it with ListAgents; the old addresses are gone after the restart. It gives the tasks; the designer does not want to be asked about them.

## Where it stands (1 January, 22:40)

- **Build 0.6.3 is up** and the designer's PC has the new starter (124.9 GB free). Made with `release.sh --ready --known-lag`; the next build has to pass the whole check with the lag test.
- **A build after each round of the designer's feedback** from now on (folder 4 asked for it). `tools/release/release.sh` alone does all of it; `--grown <sets>` where the packer names them; the next one needs at least `sound,tables`.
- **Lags:** `kit.Turns` (v6-build.md, "What is too much for one frame"). Measure one place: `airaider-data/folder-5-v6-tools/lag1.sh "Goods page|layers"`.
- **Never edit v6 while a check or a release of this folder runs:** it compiles the files as they lie there.
- **Everything for the designer goes through folder 4.**

## Job 0, before all others: a right-click on a person opens their page (point 4369; asked by folder 1, 1 January 23:20)

- **The page** is the accepted one (point 3698, `merc/unit-page-1-merc.jpg`; 4128: at 94% of the screen over what one was doing; closing it leaves everything as it was). It is step 3.18's "a unit's page": `v6/apps/game/People/` (new), the view in `packages/simulation/Views/PersonPage.cs` (new).
- **Folder 1 makes the one rule that hears the right-click** and calls `OpenGame.OpenPerson(Id<Unit>)`; until the page is there it opens the Roster's large sheet. **My part is the real page in that place.**
- **With it, point 4358:** whoever is held shows their card at the right (the large sheet; it takes no presses, covers no room that could take them). Folder 1 has it on its list; ask before building it.
- **Measures of the picture, for a page of 1920 x 1080** (seen once, don't look again): splash 0 to 804, whole, 3:4; the carved strip 800 to 856 (`merc/strips/KIND-RARITY.webp`); paper from 854; the faces along the bottom from y 983.
  Left: shield (46, 626, 86 x 107), level in a ring (190, 680, r 44), name from x 258, y 600, 62 high, epithet in quotes y 694, stars y 744, traits as tags in rows from y 780, "195 cm, massive" and the date y 947; the small figure (677 to 809, 643 to 928) with its bubble above it.
  Middle (880 to 1381): five attributes, y 29 to 132, the main one framed; divider y 166; a framed row a skill, 98 high, 109 apart from y 203 (smaller when there are more than four): sign, name, stars, ruler, level, grey cap, bonus in green; divider y 650; the attack y 700 to 815: sign, name, "81 every 3s, 28 a second", its words.
  Right (1410 to 1895): three round buttons y 57; ruler of XP y 143, of Morale y 204 with "49 to 51/52"; what makes the Morale, two columns, y 270 to 562; the relic's place y 643 to 720; HP and wage as chips y 746 to 798, the workplace's sign (1670, 735, 110 high).
  Foot: the bio, grey, y 855 to 947, at most 930 wide; the archetype at the bottom right.
- **The buttons** come from the offers: `Retire` or `Dismiss` in one place, `LetGo`, `Stay`; each says why not (`Refusal`).

**State, 1 January 23:55:** written and being compiled: `Views/PersonPage.cs` with its tests, `People/OwnPaper.cs`, `People/PersonPopup.cs`, `OpenGame.OpenPerson`, `Gallery/PersonTrial.cs` (views `person`, `person-thrall`, `person-captive`, `person-hurt`, `person-full`). Next: pictures, a look by Haiku, the app's trial, push; then one line to folder 1, who wires the right-click. Not in it yet: changing the epithet, the small figure with its bubble, Love Interest, a captive's conversion.

**The designer's order (point 4392, by folder 1, 2 January 00:05): first all that a whole week of play needs, the small points of the screens after that, together** (one list: v6-work.md section 7b). So: the rest of 3.18 (Inventory, relics, Morale with Terror), then 3.19 "End the week?", then 3.20 the popups. Job 0b and the drawn pieces' leftovers wait for that list. No release is urgent; the next when a week can be played.

## Job 0b, later, with the list of small points: a building's page (from folder 1, points of D-1103 after playing 0.6.3)

**Pull folder 1's next push first** (Holiday Room; it changes `InsidePage`, `InsideSheet`, `RoomStage`, `IdleStrip`). 4358, the card of whoever is held, is folder 1's (`HeldCard`).
- **4378:** the tabs flat, as in E-0675 `mock/play/farm.html` (`Kit/Pieces/Tabs.cs`, so every page with tabs changes). The workers' frieze comes from folder 4 later.
- **4379:** "Empty a tile" goes; Auto and its toggles are seen only once the upgrade is bought.
- **4380:** "one more worker" leaves the Upgrades sheet and the tab's count; it is bought at the free place beside the workers.
- **4382:** every tier's row begins with the building's picture of that tier. **4383:** until folder 4's mock is accepted, a plain question before an upgrade is bought.
- **4367:** "Who works here?" with the job's skill, "level of cap" and stars, in v5's order: level, then stars, then work (`WorkerCard`, `Chooser`).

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
