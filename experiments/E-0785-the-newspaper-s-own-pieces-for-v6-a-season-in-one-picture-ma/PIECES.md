# What folder 1's screens still need drawn (D-1103 point 4337)

Written 1 January 2027 from the code of `v6/apps/game/Board`, `Report`, `Paper`, `People`. Nothing of it is for build 0.6.3. How the game uses a piece, and what "stretched" means, stands on top of folder 5's list (E-0783 `PIECES.md`). Pieces that are on that list too are only named here, with the sizes my screens need: draw each once.

## The same pieces as on folder 5's list

| Theirs | Where in my screens | Size on the screen |
|---|---|---|
| 1 dark plate | picked weather on a notice, the squad's seats (`NoticeParts.Seats`, `Plate`) | 43 x 43; 64 to 120 x 34 |
| 6 level disc | report: signs and numbers (`FaceFrame.SmallDisc`), faces (`Printing.Disc`) | 34 to 62 |
| 13 arrow up and arrow down | weak to, resists (`UpOrDown`); report: more or less than last week (`ReportPart.Arrows`) | 14 x 14; 20 x 23 to 30 x 34 |
| 14 arrow to the right | report "this for that", a price (`GivesArrow`, `NumberText`), the way on a notice (`RouteRow`) | 9 x 12; 22 x 14; 34 x 24 |
| 20 dot for a place | the squad's seats on a notice | 19 |
| 26 tick in a disc | report: a lesson that is done (`DoneSeal`), one big one | 30 to 46 |
| 27 speech bubble and its tail | newspaper, year's page: the tail points left, or down (`RemarkBox`, `YearHead`) | 200 to 700 wide, 60 to 150 high |

## Only mine

| # | Piece | Where | Size on the screen | Stretched | Follows |
|---|---|---|---|---|---|
| 1 | **Notice**: a sheet with a carved rim, whose colour says who asks: a faction's cloth, red for a raid, grey for our own work | quest board (`NoticeCard`) | 376 x 456 | no | `screens/quest-1-selection` |
| 2 | **Brass pin** | on the notice's upper edge | 22 | no | the same |
| 3 | **Wax seal**, red, its middle empty for "85%" | the chance to win, on a notice | 78 | no | the same |
| 4 | **Plate with a light rim**, whose ground takes a colour: how hard it is, in skulls | on a notice's picture; the enemy's sign on the map | 90 to 190 x 34; 46 x 46 | sideways | the same |
| 5 | **Small prize card**, its rim takes the rarity | notices, the report's goods that run out (`PrizeTile`, `GoodTile`) | 74 x 84; 76 x 76 | both ways | the same |
| 6 | **Half-round gauge** from red to green, and by itself its **needle** with a round foot | the squad's page: chance to win, chance of wounds (`Gauge`) | 150 x 80; needle 62 long | no | `screens/quest-2-assignment` |
| 7 | **Glow ring** behind a strong foe on the way | `RouteRow` | 50 | no | `screens/quest-1-selection` |
| 8 | **Map: our fort's mark** (a small house or flag in a ring of light) and **a quest's pin** with its foot on the place | world map (`WorldMap`) | 52; 24 x 34 | no | `screens/quest-9-on-the-map` |
| 9 | **Map: footprint or dash** for the way there | the same | 10 x 8 | no | the same |
| 10 | **Card of who rose**, its rim takes the rarity (a face at the left, room at the right) | report (`RiseCard`) | 176 x 104 to 260 x 104 | sideways | `screens/week-1-merc-company` |

**Stays code:** the gauge's turning, rulers that fill, the graph of ten weeks, thin lines between parts, the shadow under a sheet.

**Worth drawing first** *(Claude's view):* 1 to 5, they are on the quest board together.
