# Moments: banner, popup or toast (the core document)

**Read this before building or drawing anything that celebrates or announces.** It says which form each moment of the game gets. Asked for by the designer on 2 January 2027 (D-1103 point 4489: "pls make a core document for this. basicallya  "toast""). How a large banner is made: [banners.md](banners.md). What is not the designer's word is marked *Claude's*. Every moment beside its concept art: https://claude.ai/artifact/1WPAtX136E5wz4gi1xR9yp

## The four forms

| Form | What it is | For |
|---|---|---|
| **Banner** | Large, over the running scene: woodcut figures moving behind a plate of its own. Gone by itself after about three seconds | the big moments |
| **Animated popup** | A popup with facts and a button, whose pictures move | a moment with something to read or choose |
| **Toast** | A small banner that pops up, says one thing and goes by itself. Nothing to press | a small happy moment |
| **Plain note** | One short line of text on a paper card, as built (`Kit/Layers/Toasts.cs`) | a fact with no place on the open screen ("A thrall has no bed"), never a celebration |

*Claude's test:* does the player have to read or choose something? **Popup.** If not: is it one of the rare great steps of the game? **Banner.** Otherwise a **toast.**

## Which moment gets which

| Moment | Form | State |
|---|---|---|
| A quest's moments (Combat Start, Quest Complete, its place, Blood Moon ...) | banner | built, [banners.md](banners.md) |
| **A new Prestige tier** ("Respected") | banner, over the gallery scene that is there | the designer: yes (4489) |
| **A building is finished** ("Smithy built!") | animated popup | 4489: "popup is fine, i changed my mind, but make the popup thing animatd for polish" |
| **A goal is done** | animated popup | the same words |
| **An achievement is earned** | toast | 4489: "just a small banner popup i think", "toast for achivement" |
| **A recruit is hired, a captive is taken in** | toast | 4489: "recruitin a merc / captive should become a banner too. like "popup" banner" |
| A captive changes sides, a faction's new name, a new year | **nothing** | 4489: "captive become thrall, faction new name, new year doesnt need". *Claude's reading:* a captive who becomes a merc and a new season neither, they stood in the same rows of the page |
| A small step of Prestige, retiring, coming back, a five-star find | as they are | *Claude's* advice on the page |

## The toast

**The look.** A banner made small, by the same principles: a cut-out woodcut plate with no sheet of paper behind it, live words in Grenze on its calm middle, the ornament at its ends, words never touching it, drawn by an artist. *All below is Claude's, until the designer has seen one move.*

- **One plate for each kind, not for each thing:** achievements a medal on a ribbon; a recruit an inn sign with a mug; a captive a plate of iron with a shackle.
- **Who it is about is seen:** the person's face in a round frame at the left end, cut out like the rest.
- **Two lines at most:** the news large, the name or the deed small: "Dragonslayer" over "Anna killed a dragon".
- **Size and place:** about 460 wide on a page 1600 wide, half a banner. In the middle under the top bar, where no button lies; the plain notes stay at the lower right.
- **Movement:** it drops in and swings once like a sign on its hook, one small thing moves that tells the news (the medal spins, the mugs clink, the shackle snaps shut), then it is pulled up again. In .3 s, stays 3 s, out .3 s.
- **Sound:** one short sound of the thing itself: a coin's ring, two mugs, iron.
- **It never stops anybody:** no darkening, no click needed, the mouse goes through it. Nothing is said only here: the achievement stands in its list, the person in the Roster.
- **Several at once** become one: five hired are "5 new mercs" with their faces in a row. Two kinds come one after the other, at most three; the rest only stands in its list.
- **When it waits:** never over a banner, a popup, the report or a quest; it comes when the player is back on a page.
- **Achievements:** only the first time in all the player's games, as the list counts them.

## The animated popup

The popups stay as accepted ([concept-art.md](concept-art.md): "Smithy built!", the goal that is done): same facts, same buttons. Only their pictures move. *The movements are Claude's.*

| Popup | What moves |
|---|---|
| **Smithy built!** | The popup drops open. The builders left and right strike the last two hammer blows, and at the second the building jumps up between them like a stage piece in a puff of dust. Then they throw their hats and keep partying gently. Sound: two blows, a cheer |
| **A goal is done** | The garland falls open from the middle, paper rains. The people hop in and party, the seal is stamped, the star flies in and its points count up. The goals it opens slide out below, one after another |

- **The button works from the first moment.** A press during the movement takes it; nobody waits for a picture.
- **The movement tells the news once,** in about a second and a half; afterwards only the people sway.
- **Cut-outs on sticks,** 10 to 15 steps a second, as in the banners.
- **The people:** those of Quest Complete (E-0802, one for each race, gender and style), by lot, the player's own squad and workers first, so it isn't always the same four.

## The banner for a new Prestige tier

By [banners.md](banners.md). It comes over the gallery as the cloth falls off the fort's painting, with the tier's name. *Claude's:* the plate grows with the twenty tiers, in the manner of the twenty papers of the small steps (grey twigs at Unknown to gold phoenixes at Legendary); the people of the company are the figures.

## Adding a moment

1. Find its form with the test above and add its row to the table, with the designer's words or as *Claude's*.
2. A new kind of toast is one plate and one row of data, never new code.
3. One first, moving and with its sound, to the designer; then the others.
