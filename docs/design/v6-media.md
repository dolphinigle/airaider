# Pictures, sound and effects in v6

**For the builder of the picture loader, the sound and the effects.** Which files the game has, how big it becomes, how a file is found, what is open in memory when, and what must be measured first. It is item 5 of [v6-build.md](v6-build.md) section 14.

- **MB and GB are 1,000,000 and 1,000,000,000 bytes.** Counted on 31 December 2026, what was new on 1 January 2027 added, with the files' own headers. *est.* marks an estimate; how it was made stands beside it.
- *(Claude's)* marks what I settled for the builder. "(n)" is a point of [D-1103](../decisions/).
- What a picture shows stands on the art pages, what a sound is on [sound.md](sound.md), what an effect looks like on [particles.md](particles.md). Which row of a table points at which file: [v6-content.md](v6-content.md) section 4. This page says how the file is named and packed.

**In short**

| | |
|---|---|
| Finished game | about **42.6 GB** *est.*; the pictures of the events are nearly half |
| Pictures | WebP, quality 95, full size (3726). Never made smaller to save space. **The interface's own pieces (buttons, paper, frames) are lossless WebP** *(Claude's, asked by the designer on 1 January 2027)*: they are stretched, tiled and laid over each other, where small losses show, and they are too few for their size to matter. They are ordinary files of the Godot project, not in the packs |
| Packs | about 150 files of at most 512 MB; a changed picture is added at the end, so an update sends only that |
| Finding a picture | one look-up in a table in memory |
| Memory for pictures | 1,300 MB on the weakest computer, 2,500 MB on others |
| Biggest unknown | how long it takes to open a WebP picture and hand it to the graphics card (part 7) |

## 1. Every set

**Places:** `A` = `/mnt/work/airaider/assets/v6` (its own repo; a folder links to it by `tools/assets.txt`). `W` = `/mnt/work/airaider`. `X` = `/mnt/work/airaider/airaider-data/experiments`. `R` = this repo.

### People and enemies

| Set | How many | Pixels | On disk now | Where | Still to do | Its data |
|---|---|---|---|---|---|---|
| **Splash with four faces** of mercs and thralls | 6,511 (6,186 and E-0763's 325) | 1254 × 1254, clear ground. The painting is the left three quarters, the faces a strip at the right | 6,222 as WebP, about 4,000 MB (31 December) | `W/airaider-splash-v6/keyed/<race-gender>/<group-n>.webp` | Cut each into one splash (about 940 × 1254) and four faces (about 313 × 313) | none; the four faces have a fixed order ([unit-art.md](unit-art.md) section 7) |
| **Figures** of mercs and thralls, 14 poses a sheet | 6,222; E-0763's 325 are not drawn yet | about 1.32 million, cut and packed | WebP, 2,760 MB with the data | `W/airaider-sprites-v6/cast` | nothing | `<sheet>.json` beside each picture: sheet size, boxes, height, points, held things, effects ([E-0737](../../experiments/E-0737-the-sprite-pass-every-v6-sprite-sheet-cut-out-measured-and-i/README.md) "Next" 4) |
| **Enemies' splashes** | 4,608: 2,304 normal, 1,152 elite, 1,152 boss | 1254 × 1254, a few 1024 | WebP, 2,958 MB | `W/airaider-enemies-v6/splash` | nothing | none |
| **Enemies' figures,** 7 poses a sheet | 4,608 | about 1.0 million, cut and packed | WebP, 1,710 MB with the data | `W/airaider-sprites-v6/enemy` | nothing | `<sheet>.json` beside each picture, the same form |
| **What sways** on mercs, thralls, enemies and envoys: hair, capes, tails | 7,298 of 10,902 sheets, 8,695 pieces | the sprite's own | WebP, 430 MB with the data | `W/airaider-sprites-v6/sway` | nothing | `<sheet>.json`: size, and for each piece its box, root, curve, reach, seconds, lag. `<sheet>.webp` is the standing picture without the pieces, `-1.webp` a piece, `-1-move.webp` how far each point moves. The shader: E-0744 `swayplay.js`. A sheet with no file here stands still |
| **Envoys** | 72 pictures; 72 sheets | 1024 × 1536; about 1390 × 1020 | WebP, 34.6 and 33.6 MB | `A/envoys`, `A/envoys/sprites` | nothing: sheets with their data in the one form are in `W/airaider-sprites-v6/envoy` | `envoys.json`, `sprites.json` |
| **Covers of the unopened** | 1,623 | about 0.18 million | WebP, 58.6 MB | `A/covers` | nothing | `set.json` |

**Sheets as WebP, how estimated:** the 72 envoy sheets take 0.333 byte a pixel; × 1.32 million for a person, × 1.0 million for an enemy.

### Quests

| Set | How many | Pixels | On disk now | Where | Still to do | Its data |
|---|---|---|---|---|---|---|
| **Rooms** | 4,320: 360 places × 12 | 1672 × 941 | WebP, 3,507 MB | `X/E-0676-*/raw/pics/q001-r1.webp` | a home; marks into the one form | place: `R/experiments/E-0676-*/final/<place>.json`; marks `X/E-0744-*/raw/bulk/quest` |
| **Curios,** before and after | 4,680 × 2 and 721 × 2 with the other sex | about 0.35 million | WebP, 1,530 MB | `X/E-0676-*/raw/cuts/q001-c1-4-1a.webp` (`a` before, `b` after) | a home | `points.json` of E-0676: place → curio → `sheet` (the file's name), shadow, hits; new marks `X/E-0744-*/raw/bulk/curio` |

The sheets the curios were cut from (`q…-c…-…`, `q…-w…`, `q…-o…` in `raw/pics`, 2,237 MB) don't ship.

### The fort and the land

| Set | How many | Pixels | MB | Where in `A` | Its data |
|---|---|---|---|---|---|
| **Rooms,** tiers 1 to 4, above and below ground | 404, 34 front pieces, 85 other seasons; *16 and one winter one of the Holiday Room and the Mail Room are drawn from 6 January (B61)* | 1774 × 887 | 293.6 | `fort/rooms` | `rooms.json`, `effects.json`; what lies outside the Port: `outside/` |
| **Rooms with cloth that sways** | 375 files | up to 1774 × 887 | 29.9 | `fort/cloth` | `cloth.json` |
| **Pieces of the fort** | 990 for six tiers, 27 shared | 276 × 941 to 7200 × 1930 | 109.8 | `fort/t1` to `t6`, `fort/shared` | `kit.json` in each |
| **The next tier, on paper** | 212: 55 buildings × 4; 8 more with B61 | about 600 × 600 | 39.9 | `fort/increase-tier` | none: named by building and tier |
| **Decorations** | 161, in 171 files; 2 more with B61 | about 0.11 million | 11.5 | `decorations` | `decorations.json` |
| **Lands** | 14 lands, 228 files, and the clouds | mostly 3840 × 1300 to 1663 | 272.2 | `land` | `lands.json`, `effects.json` |
| **The company's flag** | 100 emblems, 300 patterns, the pole and 8 test pictures of the cloth in motion | up to 960 × 640 | 3.9 | `flag` | `flags.json` |

Tiers 5 and 6 have outside pieces but no rooms (C1 of [v6-todo.md](../v6-todo.md), after release).

### The paper, events and small pictures

| Set | How many | Pixels | On disk now | Where | Still to do | Its data |
|---|---|---|---|---|---|---|
| **Events** | 30,253 | 1536 × 1024 | WebP, 17,097 MB (607 KB each) | `W/airaider-events/pics/e0001-1.webp` | about 5,700 more *est.* (below) | E-0553 `table/final/`: `four.jsonl`, `one.jsonl`, `fame.jsonl` |
| **Drawings on paper** of people | 810: 18 × 45 | 1254 × 1254 | WebP, 504 MB | `A/paper-drawings` | nothing | none: `<race>-<man or woman>/<skill or style>` |
| **Newspaper:** adverts, fillers | 709 | 0.35 million | WebP, 102.5 MB | `A/newspaper` | nothing | `newspaper.json` |
| **Woodcuts** of buildings, of factions | 106, 4 more with B61; 9 | 1536 × 1024; 2172 × 700 | WebP, 53 MB | `A/building-woodcuts`, `A/faction-woodcuts` | nothing | none; one JSON |
| **Relics** | 2,112 | about 570 × 570 | WebP, 312.3 MB | `A/relics` | nothing | none: named by relic |
| **Icons** | 1,066 names, 1,062 files | 384 × 384 | WebP, 51.3 MB | `X/E-0670-*/raw/cut` | a home; a sheet of small ones (part 3) | `where.json`: "Goods / Cheese" → `k-0-0` |
| **World map** | 1 | 4000 × 2250 | WebP, 5.3 MB | `R/docs/img/concept-art/world` | a home | [world-map.json](world-map.json) |
| **Homes of the retired** | 43 | the fort rooms' size | one drawn, 42 from 6 January (B61, C55's session) | `A/homes` when done; E-0779 | drawing | E-0778 `homes.txt`: zones, and where the figure stands |
| **Icons of enemy types; carvings of the popups** | 36; 11 | small; 112 wide | done | `R/docs/img/concept-art/enemy-type-icons`, `popup-strips` | a home | none: named by kind |
| **Goals; treasure chests; papers of a new tier; carved strips; foyers of the reveal** | 55, 2 more with B61; 36; 24; 108, 2 more; 34 | up to 2048 × 2048 | WebP, about 38 MB | `R/docs/img/concept-art/`: `goals`, `lootbox/boxes`, `prestige`, `merc/strips` and `building-strips` and `dialog-strips`, `opening/samples` | a home. Which foyers are final: six (E-0744 `hall/`) | `boxes.json`; `hall.json` |
| **The interface's own pieces** | 18 for the Kit's first part: buttons, tab, field, switch, scroll bar, signs | up to 1471 × 376 | lossless WebP, 0.5 MB | `v6/apps/game/kit`; [E-0783](../../experiments/E-0783-the-interface-s-own-pieces-for-v6-s-kit-one-drawn-button-for/README.md) | later parts of the Kit draw their own (C37); the letter: open envelope, letter paper with its airmail edge, the stamp's frame, the wax heart (4216, 4228) | `pieces.json`: size, and how wide the corners are; between them a frame may be stretched |

**The events still missing *(est.)*:** the tables hold about 33,500 stories, and every one gets a picture of its own in the end (4065): × 607 KB = 20.4 GB. Without one today: 1,790 new stories (C55), 937 older ones, and the rest of the men-only and women-only ones (B25). Drawing stands still until the designer says so.

### Sound, music, fonts, effects

| Set | How many | Form | MB | Where | Still to do | Its data |
|---|---|---|---|---|---|---|
| **Interface, fights, weather, footsteps** | 505 files, 522 names | Ogg | 77.6 | `A/apps/game/sound` | join with the next set (part 5) | `sounds.json`: files, bus, pitch, volume; `SOURCES.json` |
| **Sounds of content** | 990 files, 463 names | Ogg, 44.1 kHz | 32.9 | `A/sound` | unheard in play | `sounds.json`: files, loop, seconds, licences |
| **Which thing has which sound** | nine files, 3.8 MB | JSON by id | | `R/experiments/E-0758-*/sounds`, `list.json`, `pose-sounds.json` | into `content/` | people, enemies, envoys, curios, quest rooms, places, fort rooms, decorations, lands |
| **Voices** | 377 sets × 50 clips = 18,850; **242 sets are there** | Ogg, 24 kHz, one channel, 1.4 s | 90.7 now, 270 *est.* | `A/voices/<set>/<kind>-<n>.ogg` | 135 sets, by themselves until 3 January (B18) | `index.json`; which clip a line takes: E-0754 `final/` |
| **Voices of the envoys; what enemies cry and how they fall; grunts at the curios** | 18 voices, 612 clips; 23 kinds, 74 recordings; 12 | Ogg | small | `A/sound/cry`, `fall`; the envoys: E-0770 | the last envoys' clips (B39) | [voices.md](voices.md) section 11 |
| **Music that plays** | 623: 394 at home, 180 in quests, 38 victories, raids | Ogg, 48 kHz, two channels, about 171 kbit/s | 2,135 | `A/apps/game/music` | names (part 5) | `library.json`, `CREDITS.txt` |
| **Music that doesn't play** | 165 exploration pieces (1837), 5 raid pieces in no list | the same | 605 | the same | leave out | |
| **Fonts** | Merriweather, Old Standard | TTF, free licence (OFL) | under 2 | `A/apps/game/fonts` | nothing | |
| **The list of effects** | 59 kinds, attacks, weather, states, traits, items | JSON | 0.04 | [particles.json](particles.json) | one scene a kind (C42) | itself |

### In the folders, but not in v6

| What | Size | Why not |
|---|---|---|
| `A/merc-looks`, `A/thrall-looks` | 8,730 MB | v5's cast: 640 × 512 poses. v6's people are new (E-0737) |
| `assets/v5` | 3,487 MB | v5's units, voices, events |
| `W/airaider-splash-v6/pics` (WebP since 31 December, 4,100 MB) and `replaced` (3,600 MB); the prompts beside the events | about 8 GB | originals and drafts |

## 2. How big the game becomes

| Set | GB | |
|---|---|---|
| **Events** | 20.4 | 17.1 measured, the rest *est.* |
| **People:** splashes and faces | 4.4 | 6,550 × 677 KB *est.* |
| People: figures | 2.9 | 2.76 measured for 6,222, with their data |
| **Quest rooms** | 3.5 | measured |
| **Enemies:** splashes | 3.0 | measured |
| Enemies: figures | 1.7 | measured, with their data |
| **Music** | 2.1 | measured, without the unplayed |
| **Curios** | 1.5 | measured |
| Drawings on paper | 0.5 | measured |
| Fort | 0.5 | measured |
| Relics | 0.3 | measured |
| Land | 0.3 | measured |
| Voices | 0.3 | *est.* |
| What sways (`sway`) | 0.4 | measured |
| Homes, the two new buildings, icons of types, carvings | 0.05 | *est.* |
| Everything else in part 1 | 0.5 | measured |
| Points, boxes and marks | 0.2 | *est.*, as JSON |
| Small copies (part 3) | 0.25 | *est.* |
| Engine and code | 0.15 | the trial build of E-0438 was 143 MiB |
| **Sum** | **about 42.6** | |

The build prints this table with every version and stops when a set grew by more than a tenth without a note *(Claude's)*.

**The rule:** a desktop game on Steam, pictures at full size, never shrunk to save space. So nothing below is needed. If the game is to be smaller, these are the ways:

| Way | Saves | What the player loses |
|---|---|---|
| Leave out what never plays: v5's looks, exploration music | already left out | nothing |
| Normal and elite enemies without a splash; the Journal shows their figure | 2.2 GB | the painting of 3,456 enemies in the Journal. In play only bosses show theirs (D-1231) |
| Two event versions in place of four | about 9 GB | the picture no longer fits who is in the story, and men or women alone can't be chosen (C27) |
| The men-only and women-only pictures as a free extra download on Steam | about 9 GB, for those who don't take it | the same, until they take it |
| WebP at quality 90 | events about 5 GB; every picture set above about 8 GB | against the rule of quality 95 (3726) |
| WebP at quality 85 | events about 8.5 GB; every picture set above about 14.5 GB | the same; nobody has looked at it yet. 95 stays for now, decided before release (4248, v6-todo C61) |
| Half the music at home | 0.7 GB | repeats sooner |

**Quality, measured 1 January 2027** (Pillow, method 4, 12 pictures by chance a set, against quality 95; the events from their PNGs, the rest from the WebP files we have): events 75% of the size at 90 and 59% at 85; people's splashes 79 and 60; enemies' splashes 78 and 58; quest rooms 81 and 63; curios and figures about 84 and 70. Likeness of 30 events by VMAF (the best it gives is 97.4): 96.5 at 90, 95.7 at 85, 95.0 at 80. AVIF as alike as WebP 80 to 85 takes about 41% of today's size, but its opening in Godot was not tried. The packer could do it, with the files of quality 95 kept as they are *(Claude's)*.

### What Steam wants

From [Valve's page on uploading](https://partner.steamgames.com/doc/sdk/uploading), read 31 December 2026:

- A file is cut into **pieces of about 1 MB;** an update sends the pieces that changed.
- **A pack that changed is built anew on the player's disk, whole.** A pack of 25 GB copies 25 GB for one picture. Valve finds one or two GB large enough.
- Things in a pack must **keep their order and place.** Whatever moves is sent again. A table of places inside the pack changes everywhere at once.
- No times or file names inside, no compression over the whole pack, no encryption: Steam does both by itself.

**Three depots** *(Claude's; Windows and Linux, 4071):* the packs, one for both systems and nearly all of the size; the program for Windows; the program for Linux (about 0.2 GB each). Languages need none: there is no text in the pictures (v6-build section 6). A depot of its own only for an extra download from the table above.

## 3. Names and packs

### Names

**A picture has one key: `<set>/<name>`.** Small letters, digits and hyphens; no ending, no size, no folder of this PC. The finished names stay as they are, since tables, marks and sounds already use them.

| Set | Key | From which row |
|---|---|---|
| `people` | `people/elf-man/throwing-5/splash`, `/face-1` to `/face-4`, `/figures` | the cast's id |
| `enemies` | `enemies/bandits-alchemist-boss-a/splash`, `/figures` | kind, archetype, rank, version |
| `envoys` | `envoys/bazaar-man1/picture`, `/figures` | the envoy's id |
| `rooms` | `rooms/q001-r1` | place number, room number |
| `curios` | `curios/q001-c1-4-1/before`, `/after` | the curio's `sheet` |
| `events` | `events/e0001-1` | event, version |
| `fort` | `fort/rooms/alchemy-lab-t1-below`, `fort/t3/crown-1` | building, tier, above or below; the piece |
| `land` | `land/taiga/winter-front` | land, season, layer |
| `icons`, `relics`, `paper`, `flag`, `covers`, `decorations`, `goals`, `chests`, `homes`, `types`, `carvings` | `icons/goods/cheese`, `relics/<id>` | the row's id |
| `music`, `sound`, `voices` | `voices/grump-him/hello-2` | the catalogue's id |
| `drawn` | `drawn/<number>/splash` | made in play |

- **No row of content holds a file name.** The key is worked out from the kind and the row's own key. Where today's file is called otherwise (woodcuts, icons, relics), a list beside the converter gives old name → key ([v6-content.md](v6-content.md) section 4), and the packer reads the same list.
- **Icons get speaking names:** `where.json` has "Goods / Cheese" as `k-0-0`; it is packed as `icons/goods/cheese`.
- **A key that doesn't exist** stops the build. In a finished game: a plain stand-in of the same shape and a line in the log, never a crash.
- **An event's version** by who is in it: 1 men only, 2 women only, 3 a man with a woman, 4 a woman with a man. The choice is Events'; the picture only gets the number.

### The table of sets

`tools/media/sets.json`, one row a set *(Claude's)*: the set, the folder its finished files lie in, how a file's name becomes a key, how it is cut into packs, which small copy is made, who owns it. **This is the only place that knows folders.** The packer, the count of the sizes and the loader while building all read it.

### The packs

**Two files a pack** *(Claude's)*:

| File | What is in it |
|---|---|
| `events-07.pack` | the files, one right after the other, unchanged: WebP, Ogg or JSON |
| `events-07.index` | one line a file, sorted by key: key, place in the pack, length, width, height, a checksum. About 60 bytes each |

- **At most 512 MB a pack.** A new file goes into the last pack of its group with room; it never changes packs.
- **Changed and new files are added at the end.** The old bytes stay where they are, unused. So nothing moves: one changed event picture sends one or two pieces of the pack and the small index, 1 to 3 MB, and Steam copies 512 MB on the player's disk at most.
- **A pack is written anew** only when a tenth of it is unused, and only with a large update.
- **The packer reads the last released packs and adds to them;** it never starts from nothing, so the released packs are kept. The same packs and the same new files always give the same result.

| Group | Cut by | Packs *est.* |
|---|---|---|
| Events | number, in order | 39 |
| People | race and gender: 18 groups; splashes and faces apart from figures | 36 |
| Enemies | the 36 kinds | 36 |
| Quests | the 10 lands: rooms and curios together, 504 MB each | 10, some two |
| Music | four seasons, quests, the rest | 6 to 8 |
| Fort; land; relics; icons; paper; covers and the rest | the set | about 10 |
| Voices; sounds | the set | 2 |
| Small copies | the set | 6 |
| Points and marks of people, enemies, rooms, curios | the set | 4 |

### Is it quick to find one picture?

Yes. With everything packed there are about 150,000 files *est.* All indexes together are about 9 MB, read once at the start into one table in memory.

**Measured** with 200,000 made-up keys, 20,000 looked up at random, in Python on this PC: 17 millionths of a second a look-up in a hash table, 62 in a sorted list. *(Not measured in C#.)* A frame has 16,000 millionths, so finding is never the question; reading and opening are (part 7).

### Small copies

With the whole fort in sight a room is less than 444 pixels wide. Opened at 1774 × 887 it takes 16 times the memory that needs. So the packer makes **a small copy beside the full picture, never in its place** *(Claude's)*. The full picture is used as soon as it is shown larger than the copy.

| Set | Small copy | Open in memory: full, small |
|---|---|---|
| Fort rooms | 444 × 222 | 6.3 MB, 0.39 MB |
| Figures of people | a quarter each way | 5.3 MB, 0.33 MB |
| Relics | 144 × 144 | 1.3 MB, 0.08 MB |
| Icons | all on sheets, 96 × 96 each | 0.59 MB, 0.04 MB |
| Events, splashes (pages of the Journal) | none at first: opened full, shrunk, the small one kept. If that is too slow (part 7): 384 × 256 beside it, about 1.2 GB more for the events | 6.3 MB, 0.39 MB |

### Pictures and voices made in play

- **Where:** `user://drawn/`, beside the saves, not in them. One file a picture, named by its content's checksum ([D-1230](../decisions/D-1230-v6-production-architecture-and-the-ubuntu-renderer-choice.md)). Written and closed **before** the save that names it.
- **What belongs together** is one bundle: splash, four faces, sheet of figures, and one data file (boxes, height, points, pairs, effects, sounds). The same forms as the cast's; the loader sees no difference.
- **The save** keeps a list: number → checksums ([Asks.md](v6-modules/Asks.md); Units keeps the number). A missing file: their own look of the cast stands in.
- **A voice made in play** (C43): the same way, 50 clips in one bundle, named like a set.
- **Nothing is deleted while any save names it.** The settings show how much room they take and offer to clear the unused *(Claude's)*. About 1.2 MB a person *est.*
- **Steam's cloud** gets the saves, not these files, until the size allowed is known *(Claude's)*. On another PC the stand-in shows. Whoever writes the page on saves should settle this.

### While building, before packing

- The loader has **three sources, asked in this order:** drawn in play, loose files, packs.
- **Loose files are only read in a working build.** It reads `sets.json` and takes the finished file from its folder. So a new picture shows at the next start, with no packing. A set still in PNG is read as PNG here.
- **The other PC** gets packs, never folders: the starter (v6-build section 13) compares the indexes and fetches only the added ends.
- A test packs three small sets and compares every file with its source, byte for byte.

## 4. What is loaded when

### What a picture takes when open

Width × height × 4 bytes, or a quarter of it in a format the graphics card reads by itself (BC7, 1 byte a pixel).

| Picture | MB open | as BC7 |
|---|---|---|
| Fort room, quest room, event, whole splash file | 6.3 | 1.6 |
| Splash cut (940 × 1254); one face | 4.7; 0.4 | 1.2; 0.1 |
| Figures of one person; of an enemy | 5.3; about 4 | 1.3; 1 |
| Curio, one state | 1.4 | 0.35 |
| One layer of land, 3840 × 1600 | 24.6 | 6.1 |
| World map | 36 | 9 |
| The largest piece of the fort, 7200 × 1930 | 55.6 | 13.9 |

**Start with plain pictures, 4 bytes a pixel** *(Claude's)*. BC7 is not a free quarter:

- Godot packs into it only in the editor: in a finished game [`Image.compress()`](https://docs.godotengine.org/en/stable/classes/class_image.html) refuses. So the files would have to lie on the disk ready made, at 1 byte a pixel. The events alone would go from 20 to 51 GB.
- Godot's own page warns of [visible faults in 2D](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html).
- It opens faster. So it stays the way out for a few small sets, if memory or time is short: land, pieces of the fort and fort rooms as BC7 take about 1.9 GB more on the disk and three quarters less memory.

### The limit

**No page promises a weakest computer.** D-1230 asks for a check on built-in graphics, D-1268 speaks of a "minimum-spec machine", neither says which. *Claude's working figure for the budgets; what Steam's page promises is settled after the game is built (4030):* Windows 10, four cores, 8 GB of memory, graphics built into the processor, 1920 × 1080, a solid-state disk with 50 GB free.

| | Weakest | Others (16 GB, or a graphics card with 4 GB) |
|---|---|---|
| **All open pictures** | **1,300 MB** | 2,500 MB |
| Being opened at the same moment, in ordinary memory | 100 MB | 200 MB |
| Sounds kept open | 32 MB | 32 MB |

It is **one limit, not one a set.** Each picture has one of three ranks:

| Rank | What | Let go |
|---|---|---|
| **Seen** | on the screen now | never |
| **Kept** | must be there at once: the interface, small copies of the fort | only with the company |
| **Ready** | seen before, or fetched ahead | the one unseen longest first |

If *seen* and *kept* alone go over the limit, small copies take the place of full pictures, the smallest on the screen first; the log says so.

### Scene by scene

| Scene | Open | MB | Fetched ahead |
|---|---|---|---|
| **Always** | paper, frames, sheets of icons, pictures of the effects | 130 *est.* | at the start |
| **Fort, the land** | the layers of this season | 100 to 170 (volcanic, the largest) | the next season's, during the season's last week |
| **Fort, the pieces** | one tier, summer or winter, and the shared ones | up to 290 | a new tier's as soon as it can be bought |
| **Fort, far:** a room at most 444 wide | small copies: 55 buildings, 72 people | 21 + 24 | nothing more |
| **Fort, close:** a room wider than that | full pictures of what is on the screen: at most 30 rooms, their front pieces, their people, their decorations | 189 + 57 + up to 382 + 14 | one room further on each side; the building under the pointer |
| **A building's menu** | its room, its workers | about 30 | nothing more |
| **Lists of people** | faces, 40 on a page | 16 | the next page |
| **Character** | one splash, one sheet, four faces | 12 | the neighbours in the list |
| **Quest board** | first room of each card's place, the enemy | about 10 a card | the picked quest's rooms |
| **The walk** | every room and curio of the quest, the squad's sheets and splashes, all its enemies, the boss's splash | under 300 | **all of it while the squad marches out;** later rooms may still come during the first ones |
| **A fight** | nothing new: it is part of the walk | about 60 of the 300 | |
| **Quest at home, raid** | the fort's own rooms, full | 6.3 a room | as the walk |
| **Mail Room; an epilogue** | six letters on a page: the homes small, six figures; opened: one home, one splash | about 45; 12 | the next page |
| **End week** | the paper: one or two large pictures (a retirement: a home and one figure), the small news | 15 to 50 | as soon as End week is pressed; the event is dealt during the week change, so its picture has the length of the animation |
| **The reveal** | a foyer, up to five covers, sheets, splashes | about 70 | when the find arrives, not when it is opened |
| **Journal** | a page of small ones, one large; the map | 10 to 45 | the next page |

**The sums on the weakest computer:** far 130 + 170 + 290 + 45 = 635 MB. Close, everything at its worst: 635 + 189 + 57 + 382 + 14 = 1,277 MB, just under the limit. On a quest the fort keeps its land, pieces and small copies: 635 + 300 = 935 MB, so coming home needs no loading.

*Where the numbers come from:* 55 buildings from `rooms.json`, each at most once (a Dormitory has several places and one picture). 72 people: about what the full fort has (63; 40 manpower, 42 on Easy, a thrall counting half). With 42 manpower in thralls only it would be 84, 64 MB more than the 382: then small copies take the place of the smallest on the screen, as above. A place shows its upper or its underground picture. 30 rooms: 1920 × 1080 at 444 pixels a room. A walk: at most 12 rooms, three in the squad, three enemies a fight ([Fight.md](v6-modules/Fight.md)).

### How the loader works

`Pictures` in `apps/game` ([v6-foundations.md](v6-foundations.md) section 6). A screen asks for a key and a size on the screen, and gets a picture that fills itself:

1. **Open already:** at once.
2. **Not open:** the small copy if there is one, else nothing with the right shape (width and height stand in the index, so nothing jumps). The full one fades in.
3. **In the background:** read, open, make the colours ready for clear edges. As many at once as cores less two, at least one.
4. **On the main thread:** a few MB a frame go to the graphics card, what is on the screen first. Godot advises [against making textures on other threads](https://docs.godotengine.org/en/stable/tutorials/performance/thread_safe_apis.html).
5. **An answer nobody waits for any more** is dropped.

- **Fetching ahead is asked by the screen's view, not guessed by the loader:** `Pictures.Ahead(keys)`. It never pushes out what is seen.
- **No picture is opened inside a click.** The lag test fails if it is.
- **A loading screen** only where part 7 shows that the time isn't there (C40). First choice is a cover the game already has: the squad marching out, the paper being printed.

## 5. Sound

**What sounds, when and how loud:** [sound.md](sound.md). **Voices:** [voices.md](voices.md) section 4 and 10. **Music:** [music.md](music.md). Here only what has to be joined.

### Who decides

- **`Playback` gets the accepted command with its facts,** in order, and asks one table: fact or command → sound, who speaks, effect. The table is content, not code.
- **A screen only makes the sounds of the interface** (press, open, move). It never plays the sound of something that happened.
- **Sound and effect come from the same call,** so they can't drift apart: the fight's record gives each blow its time; [sound.md](sound.md) "How an attack plays" gives the layers.
- **Dice for pitch and takes** are the player's machine's own, never the simulation's.

### One catalogue

Today there are two lists with two forms: 522 names (`sounds.json` of the older set: bus, pitch, volume) and 463 (`A/sound/sounds.json`: loop, seconds, licences). **The packer joins them into one** *(Claude's)*: name, files, bus, how it plays, pitch, volume, licence. A name in both: the new set's wins. A sound's key is its pool and its name, since "small bell" is in both pools.

### Buses

| Bus | What | Slider at the start |
|---|---|---|
| **Main** | all, with a limiter | .5 |
| **Effects** | effects, interface; **Voices** is a bus inside it at .85, with a switch of its own | 1 |
| **Ambience** | loops, weather; **Indoors** is a bus inside it: 1,400 Hz low-pass, .65 | .8 |
| **Music** | | .7 |

### How many at once

| | Most | When full |
|---|---|---|
| All sounds | 32 | the quietest goes *(Claude's)* |
| The same sound | one within 30 ms | dropped |
| People working | 4, nearest the middle of the screen | the rest is silent |
| Things of one room | 3 | |
| Voices | 1 | a new one waits up to a second, then is dropped |
| An effect that comes too late | 0.25 s | dropped: better silent than late |

### Ambience by zoom

The fort's screen tells the sound three things whenever the camera moves: how tall a person is on the screen, which rooms are on it, whether sky shows. Far: land and weather only. Close: rooms, workers, decorations by nearness. No sky: land and weather go through *Indoors*. An open building menu counts as closest.

### Voices

- **A line has its expression** from the content (E-0754 `final/`) or from the AI's answer. Expression and voice give the clip: `voices/<set>/<kind>-<n>`.
- **A set that isn't recorded yet** is silent.
- **The squad's sets** are read when the squad is packed; the rest on the first word. A set is 0.7 MB.

### Music

| Where | What plays | Changes |
|---|---|---|
| Fort | the season's list, one after another, with quiet between | runs on through all screens |
| Quest | one battle recording by place, looped, from first room to last (1837) | faded in at the briefing |
| Win | a cue of that land, once | begins at the last blow; fades when the screen is left |
| Raid | the raiders' own piece, else the stronghold's | |

Music is the only sound read as it plays. **`library.json` still speaks v5:** its 360 places are `<land>/<enemy>`, with `mountains-frozen-north` and `caves-undercity` for Mountains and Caves, and `unknown` for the Fae. The packer turns them into v6's places; the ten rows of `unknown` become the Fae's *(Claude's)*.

### Does the game tell what sound.md needs?

Checked against [all-words.md](v6-modules/all-words.md), [Fight.md](v6-modules/Fight.md), Quests, Week, Views.

| Needed | Carried by | |
|---|---|---|
| Squad leaves, room entered, curio, treasure, loot | `SquadLeft`, `RoomEntered`, `CurioMet`, `CheckDone`, `TreasureFound`, `PrizeFound` | yes |
| Hire, capture, thrall, won over, farewell, back from retirement | `UnitHired`, `UnitCaptured`, `ThrallMade`, `CaptiveWonOver`, `UnitLeft`, `UnitJoined` | yes |
| Tier, level, star, goal, week | `TierReached`, `SkillLevelRose`, `StarChanged`, `GoalDone`, `WeekEnded` | yes |
| Building | `BuildingBuilt`, `TierRaised`, `PlaceOpened` | yes |
| Gold goes out | every purchase's own fact with its price | yes: the table marks them |
| **Into the squad, a battle item packed (a thank-you), a merc lent** | `Seat`, `Pack`, `Lend` are commands that tell no fact | `Playback` hears accepted commands too ([v6-foundations.md](v6-foundations.md) section 6) |
| A blow's element, block, force; the enemy's cry | `Acted` (Fight section 5, rule 42) | yes |
| The weather over the fort | Factions' `Weather` (rule 3a), by the view `Outside` | yes |
| A figure's own sounds | Units' `SetSounds` | yes |
| Dodged, immune | nothing | right: nobody dodges (108). `miss` and "Evasive" are left over |

## 6. Effects

**One player for all effects** ([particles.md](particles.md) section 7): `Effects.Play(kind, box, colour, strength, how long, layer)`. Fort, quest, fight, reveal and menus all call it. It knows `particles.json` and one scene a kind; it knows no buildings, enemies or abilities.

### The data, all in one form

The form is particles.md section 8. The game reads only that; the packer turns the rest into it, old names included.

| Set | Its marks today | In the one form |
|---|---|---|
| Fort rooms, other seasons | `A/fort/rooms/effects.json` | **done** |
| Lands | `A/land/effects.json` | **done** |
| Cloth of the fort | `A/fort/cloth/cloth.json` | its own form, kept: a wave, not an effect |
| Quest rooms | `A/quests/effects.json`, 4,320 rooms | **done** |
| Curios | in `A/quests/effects.json` too, 5,401, 35,646 marks; E-0676 `points.json` for shadow and hits | **done** |
| Decorations | `A/decorations/effects.json` | **done** |
| People | `W/airaider-sprites-v6/cast`, one file a sheet | **done** |
| Enemies, envoys | `W/airaider-sprites-v6/enemy`, `envoy` | **done** |
| What sways on people | `W/airaider-sprites-v6/sway` | **done** |
| The reveal's hall | E-0744 `hall/hall.json` | by hand; six foyers |

- **The exporter** is E-0744 `export.py`, one more part a set; for people, enemies and envoys `unitgame.py`, for what sways `swaygame.py`.
- **One data file a person or enemy:** boxes, height, pairs, body points, effects, attack, sounds. As JSON 18 KB; as a plain table of numbers perhaps a fifth *est.* Start with JSON *(Claude's)*.
- **Which way a blow swings:** `swing-cases.json` is the test.

### A crowded fight

Six stand in a fight at most, plus blood, weather and the room. *(Claude's, to measure; particles.md leaves the numbers open.)*

| | Full | Half |
|---|---|---|
| Bursts at once | 12 | 6 |
| Moving bits on the screen | 2,000 | 1,000 |
| Lasting effects a person | 2, the newest | 1 |
| Lasting effects a room | 24 | 8 |
| Lights | 8 | 3 |

- When full, the room's effects go first, then the oldest lasting one, **never the blow being struck.**
- With effects off the pills still say each state.
- Far from the fort only its lights and smoke run.

### What can't be done from the marks we have

- **A moving part that isn't cut out:** the decorations' dancers, planets and fish stand still ([decorations.md](decorations.md)).
- **The Little Water Wheel's stream:** its three marks are places, not enough for water that runs; by hand.
- **Rooms and enemies whose cloth isn't cut out** don't sway; only two quest rooms do.
- **Tiers 5 and 6:** no rooms, no marks.
- **A new character before `add.sh` has run** has no trail and no place where a shot leaves. The player draws the burst at the chest until then.
- **People drawn in play without the AI's reading** take the numbers of a cast figure of that body ([Asks.md](v6-modules/Asks.md)).

## 7. To be measured in step 2, before anything is fixed

With real files, in an exported build, on this PC (GTX 1070) and on the designer's Windows PC (RX 6700 XT); there is none with built-in graphics, which is no matter (4072), so memory is held against the limits of part 4. The set: one quest's walk, and the full fort.

| | Question | Good | If not |
|---|---|---|---|
| 1 | **How long does it take to open one WebP picture** of 1672 × 941, 1536 × 1024, 3840 × 1600? Godot's opener against a C# one | a whole walk opens while the squad marches out, on two threads | the walk starts when its first two rooms are open; then the faster opener; then ready-made BC7 for that set |
| 2 | **How much can go to the graphics card in one frame** without losing it? | 8 MB a frame, about one room | fewer MB a frame, and earlier |
| 3 | **Does one layer of land (24.6 MB) or the largest piece (55.6 MB) cost a frame?** It goes up in one go | no | the packer cuts pictures over 2048 into tiles that overlap by a pixel; made during the week change |
| 4 | **What does a picture really take?** Ordinary memory after handing over; both counted together, as built-in graphics would | width × height × 4, once | let go of the ordinary copy at once; halve the limit, use small copies sooner |
| 5 | **The full fort close up:** under 1,300 MB? | yes | BC7 for land, pieces and rooms: about 500 MB less |
| 6 | **BC7 beside the original,** if it is needed: one land, one room, one figure | the designer sees no difference | don't use it; small copies sooner |
| 7 | **A page of 12 event pictures** opened full and shrunk | the page is there before it has turned | small copies on the disk, about 1.2 GB |
| 8 | **Reading all indexes at the start** | under 0.2 s | one joined index made on the player's PC at the first start |
| 9 | **Steam's update:** two builds on a test branch, one picture changed | under 5 MB sent | smaller packs |
| 10 | **An old hard disk** | the walk is still ready in time | say "solid-state disk" on the Steam page |
| 11 | **32 sounds, one from memory:** Ogg opened from bytes, not from a Godot resource | starts within one frame | short effects kept opened as raw sound |
| 12 | **The crowded fight** at full effects | no frame lost | the numbers of part 6 down |

## 8. Holes

### No home

These are finished and accepted, but lie in an experiment or among the documents. They belong in the assets repo, one folder a set (C28).

| Set | Lies in |
|---|---|
| People's splashes, faces and figures; enemies; events | bulk folders outside every repo. The WebP files, 23.7 GB, are on this disk only; the PNG originals of most are in Drive ([archive.md](../archive.md)) |
| Quest rooms and curios | E-0676 `raw` |
| Icons | E-0670 `raw/cut` |
| Goals, chests, tier papers, strips, foyers, world map, icons of enemy types, popups' carvings | `docs/img/concept-art` |
| Which thing has which sound; which line has which voice | E-0758, E-0754 |

**The great sets are too heavy for the assets repo:** it holds 17.0 GB already, 12.2 of it v5's, and they are about 36 GB more. *Claude's:* events, people, enemies and quests get folders under `/mnt/work/airaider/media/`, named in `sets.json`, with a list of checksums in the repo and the copy in Drive.

### No data file

Paper drawings, building woodcuts, relics and the pictures of the next tier have only a file name. That is enough if each name is the row's id; the build checks that every row has its picture and every picture its row.

### No owner

| What | Proposed |
|---|---|
| The joined catalogue of sounds | the packer |
| The credits screen's list | the packer, from the licences |

### Old v5 media still used

- **505 sounds** of the older set: interface, footsteps, weather, fight outcomes. Picked by the designer; they stay. Its `units.json` and `work.json` belong to v5's looks and go.
- **Enemies' cries and falls** are sound effects: `v6/sound/cry` and `fall`, 23 kinds (point 4120).
- **Fonts:** only Merriweather and Old Standard. JetBrains Mono, Source Sans 3, Spectral SC and the emoji font are v5's.

### Licences that need a credit

| What | Credit |
|---|---|
| Music, CC BY 4.0 (724 recordings) and CC BY 3.0 (39) | artist, title, licence, changes: `CREDITS.txt` has them |
| Music of YouFulca (49) and MusMus (20) | may be used in a game only, not given out as music; credited in the same file |
| Sounds from BigSoundBank | a credit ([archive.md](../archive.md)); 38 sources in `sounds.json` |
| Fonts, OFL | the licence text goes with the game |
| Sonniss, Kenney, Freesound CC0, public domain | none asked; listed all the same |

No music is used that asks for encrypted files (3609). The packs are not encrypted.
