# Playing v6 on the other PC

**Once:** on the Windows PC open **http://192.168.68.84:8610**, press *Download the starter* and put `PlayFortMisfits.exe` on the desktop. Windows warns the first time, because the file is ours and not from a shop: *More info*, then *Run anyway*. If the browser holds the download back: *Keep*.

**From then on:** double-click it. It fetches what changed since the last time and starts the newest build. The small window beside the game belongs to it and closes with it.

- **The build before:** double-click *Play the build before*. It appears beside the starter once there are two builds.
- **Which build it is** stands in the game at the bottom right (0.6.0, 0.6.1 ...). Say that number when something is wrong.
- **A picture with a fault** (three arms, a wrong face): say the small ID printed on it, like `westerner-woman/alchemy-6`. It is enough to find and mend it.
- **Saves, error reports and logs** come to this PC by themselves while you play.
- **The Linux PC off, or not in the network:** the starter says so and starts the newest build it has.
- **Known: the game can close by itself now and then,** without a message. Seen in about 5 of 135 automatic trials of a minute or two, on this Linux PC without a screen and under heavy load, never in 80 mere starts; on Windows nobody has tried yet. The fault happens inside .NET, which the game runs on, and every build so far has it. It is being looked into. Start the game again: it goes on from its last save, which while playing is at most about a minute old.
- **From 0.6.3 on the game is 22.5 GB,** fetched once; later builds bring only what changed. Until then it had the pictures of about 60 people, but a new company can have any of 6,222, and then no fort was shown. Now all people are in it, the music, the voices, the papers, the lands, the relics, and all that a quest needs: its places, what stands in them, the enemies. **With 0.6.5 come the painted pictures of events:** about 20 GB more, once, so about 43 GB in all.
- **Too little room on the disk:** the starter says how much is missing and starts the build that is there. A fetch can be broken off at any time; the next start goes on from there.
- **0.6.7** (there is no 0.6.6)**:** companies of 0.6.5 don't open in it; begin a new one. New: a simpler start, quests go only by Send, what a fort level opens is shown, the tree of buildings, goals with their own pictures, [?] on manpower, and joining above the limit asks first. Companies begun in it are kept and tried with the next build
- **0.6.5:** companies of 0.6.4 don't open in it; begin a new one. New: the Mail Room, with mercs who retire and come back, the Journal, achievements, 3,300 more voice clips, and the painted pictures in the newspaper.
- **Known lag, measured in 0.6.4** (the whole lag test comes again before 0.7, D-1103 point 4500; 0.6.5 is not measured): all with the largest company there can be; a new one is far smaller. A frame should take 16.7 ms at most.
  - **Lifting somebody for the first time after the start: about 0.3 s, once.** On a quiet PC and on a busy one.
  - Giving somebody work by the hand: 19 to 25 ms on a quiet PC, 22 to 33 on a busy one. With a building's page or the Jobs screen open: 33 to 38 quiet, 31 to 50 busy. Somebody into the squad, or a tile bought: 19 to 33 quiet, 22 to 38 busy.
  - Teaching opens and a pupil is picked: 18 to 27 ms quiet, 15 to 30 busy. The captive list: 12 to 28 quiet, 21 to 33 busy. The Goods page: 14 to 21, at the limit, quiet and busy.
  - Measured on 2 January in the build we work with, not in the finished one. 0.7.0 has to pass.
- **Not measured for lag in 0.6.4:** the report, the newspaper and the old papers, the calendar, memories, a person's page, Inventory, Relics, Morale and Terror, "End the week?", Fortune, the quest board, the side quests, the Market, the Embassy, the Recruit building, the popups. A jerk there is worth a word, with the page's name.
- **Something is broken for good:** delete the folder `%LOCALAPPDATA%\FortMisfits` and start again; it fetches everything anew. Saves lie elsewhere (`%APPDATA%\FortMisfits`) and stay.

---

## For the builders

**`v6/tools/release/release.sh` makes a build and puts it up:** the checks, Windows and Linux, a start of the Linux one, up, then the number is raised by one for the next. It wants everything in `v6/` committed, and stops at the first fault, with nothing put up. `--ready` makes and tries a build without putting it up, and `--up` puts that one up later; `--starter` puts up the starter alone. **What goes into a build is in `tools/release/packs.txt`; a set nobody says anything about stops it** (a line with `- ` before it stays out on purpose). Five new companies are founded from the packs each time, and a missing picture or sound stops it; so does a disk that would have less than 20 GB free. A build that has a fault after all: delete its folder in `airaider-data/releases/builds`, and the one before is the newest again.

| What | Where |
|---|---|
| The number | `<Version>` in `v6/Directory.Build.props`, the only place. In the game: `BuildNumber.Short` for the player, `BuildNumber.Full` with the commit for saves and error reports |
| The builds, the newest two | `/mnt/work/airaider/airaider-data/releases/builds/<number>/windows` and `linux` (the Linux one starts from there: `FortMisfits`) |
| What came back from the other PC | `airaider-data/releases/from/<its name>/saves`, `reports`, `logs`; `v6/tools/again.sh <report>` plays an error again |
| Whether its starter is the new one, and its free room | `airaider-data/releases/from/<its name>/starter.txt`, written anew at each start |
| Who gives them out | the service `airaider-v6-home`, port 8610, the home network only (`systemctl --user status airaider-v6-home`) |
| The code | `v6/tools/release`: `Builds` (a build as a list of files and pieces), `Home` (this PC), `Starter` (the other one), `Release.Tests` |

- **What the game must keep to:** it writes saves into `user://saves` and error reports into `user://reports`; only these and Godot's own `logs` are sent home. It never writes into its own folder: two builds share the files that are the same.
- **Packs:** files are compared in pieces of 4 MB at the same place, so a pack that only grows at its end costs little to fetch.
- **Another address of this PC:** `Addresses` in `Starter/Program.cs`, and the first line of this page.
