# What folder 5's screens still need drawn (D-1103 point 4337)

Written 1 January 2027 from the code of `v6/apps/game/Fort/Page`, `Kit/Pieces`, `People`. Nothing of it is for build 0.6.3.

**How the game uses a piece** (`Kit/Drawn.cs`): black lines on white, one drawing for all states; the game prints the ground in one colour and the lines in another. *Stretched* means that the four corners keep their shape and the plain sides between them get longer, so the sides have to be even. Sizes are for a 1920 x 1080 page; drawn four times as large they stay clean on a 4K screen. All in the one hand of the pieces that are there (`Kit/drawn`: buttons, tab, field, end-week).

| # | Piece | Where | Size on the screen | Stretched | Follows |
|---|---|---|---|---|---|
| 1 | **Dark plate** with a carved gilt rim | everything small over the painted fort: room plates, sort plate, menus, name of a building, questions, dark buttons, panels at the side (`Plates`, `RoomPlate`, `DarkButton`, `BuildQuestion`, `SidePanel`, `InsidePage.NamePlate`) | 60 to 460 wide, 24 to 60 high; the panels 456 x 800 | both ways | `screens/fort-1-busy` |
| 2 | **Round button**, its ring carved | layer buttons, filters, data view (`RoundButton`) | 40, 46, 56 | no | `screens/fort-1-busy` |
| 3 | **Ring of light** round the button that is on | the same | 50 to 66 | no | `screens/fort-5-data-view` |
| 4 | **Tier banner**, a small hanging cloth, room for I to VI | rooms, panels, goods, buildings (`TierBanner`) | 23 x 36 to 44 x 68 | no | `screens/building-1-farm` |
| 5 | **Tier seal**, wax, room for I to VI | building tree, shelf (`TierSeal`) | 36, 46 | no | `screens/build-2-building-tree` |
| 6 | **Level disc** | every small card of a person (`LevelDisc`, `Printing.Disc`) | 32, 37, 68 | no | `screens/fort-4-one-row` |
| 7 | **Count disc**, for how many wait | menus, tabs, families (`Plates.Count`, `Tabs`, `FamilyTab`) | 25, 28 | sideways, for two digits | `screens/fort-1-busy` |
| 8 | **Card of a good**, its edge takes the tier's colour | Goods page, popup's chain (`GoodCard`) | 120 x 36 to 300 x 104 | both ways | `screens/goods-1-by-workplace` |
| 9 | **The same card for what is still to come**: a worn or stitched edge in place of the dashes | goods, uses, upgrades, needs, free places, beds, tiles (`Dashed`, used 14 times) | 50 x 50 to 460 x 60 | both ways | `good-guide/05-not-made-yet` |
| 10 | **Mark "out"**, struck through | goods bar, cards, brushes (`OnPaper.Out`, `BrushRow`) | 18, 22 | no | `screens/fort-7-goods-bar` |
| 11 | **Mark "short"**, a warning triangle | the same (`OnPaper.Short`) | 26 x 22 | no | `screens/fort-7-goods-bar` |
| 12 | **Hourglass plate**, with room for a digit | the same (`OnPaper.Weeks`) | 33 x 23 | no | `screens/goods-3-out-or-short` |
| 13 | **Arrow up and arrow down**, for more and less | brushes, room plates, goods bar | 13 x 11 | no | `screens/fort-7-goods-bar` |
| 14 | **Arrow to the right**, as "then" | the note in hand, the stores (`Note.Arrow`, `StoresSheet`) | 22 x 14, 28 x 40 | the shaft | `drag-guide/01-fort` |
| 15 | **Note** beside whoever is held; green, gold or red by the rim's colour | `Held/Note` | 120 to 380 wide, 46 to 96 high | both ways | `drag-guide/01-fort` |
| 16 | **Place mark**: empty, picked, can come here, can't, can be opened | Build layer (`PlaceMark`) | 76 x 70 to 300 x 260 | both ways | `screens/build-3-layer` |
| 17 | **Cover of a tile**: a frame with a bar at its foot, and a small disc for its good | tiles (`TileCell`) | 60 to 160 square; the disc 31, 46 | no | `screens/building-1-farm` |
| 18 | **Pill** for what stops a tile | tiles | 35 to 70 wide, 31 to 48 high | sideways | `screens/building-1-farm` |
| 19 | **Seat card** and the free seat with its plus | Jobs layer, Jobs screen, squad (`SeatCard`) | 76 x 104, drawn at .33 to 1.14 | no | `screens/jobs-layer-1` |
| 20 | **Dot for a place**: taken, free, away | Jobs screen's signs (`BuildingSign`) | 14 | no | `screens/jobs-1-main` |
| 21 | **Family tab**, its upper corners round | Build layer's shelf (`FamilyTab`) | 120 to 260 x 54 | sideways | `screens/build-3-layer` |
| 22 | **Row of a building**, picked, good, best, short by colour | Jobs screen (`Workplace`) | 122 x 190, 640 x 128 | both ways | `screens/jobs-1-main` |
| 23 | **Toggle plate** | Toggles layer, a building's toggles (`TogglePlate`, `ToggleCell`) | 76 x 104; 130 x 110 | both ways | `screens/toggles-layer-1` |
| 24 | **Chain link**, seen from the front and from the side | the board "End the week" hangs from (`FortPage.Chains`) | 10 x 10, 4 x 10 | no | `screens/fort-1-busy` |
| 25 | **The flag's mound and pole** | the middle of the building tree (`TreeFlag`) | 132 x 190 | no | `screens/build-2-building-tree` |
| 26 | **Tick in a disc** | who gets a good, upgrades (`WhoGets.Ticked`, `UpgradeTile`) | 26, 30 | no | `screens/building-5-mess-hall` |
| 27 | **Speech bubble** and its tail | the fort, the quest (`SpeechBubble`) | 80 to 420 wide, 44 to 130 high | both ways; the tail by itself | `screens/midquest-1-fight` |
| 28 | **Chevron** up and down; a small arrow for the next cards | the row of people (`RowsButton`, `MoreButton`) | 22 x 11, 12 x 24 | no | `screens/fort-4-one-row` |

**Stays code:** plain fills and shades, bars that fill, the glow round a picked card, the lines of the tree and of a good's chain, the dust where somebody lands, the ring that shows where the keyboard stands.

**Worth drawing first** *(Claude's view):* 1, 2, 4, 6, 9, 10 to 13. They are on the fort's page all the time.
