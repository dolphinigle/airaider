# Moments: banner, popup or toast (the core document)

**Read this before building or drawing anything that celebrates or announces.** It says which form each moment of the game gets. Asked for by the designer on 2 January 2027 (D-1103 point 4489: "pls make a core document for this. basicallya  "toast""). How a large banner is made: [banners.md](banners.md). What is not the designer's word is marked *Claude's*. Every moment beside its concept art: https://claude.ai/artifact/1WPAtX136E5wz4gi1xR9yp

## The four forms

| Form | What it is | For |
|---|---|---|
| **Banner** | Large, over the running scene: woodcut figures moving behind a plate of its own. Gone by itself after about three seconds | the big moments |
| **Animated popup** | A popup with facts and a button, whose pictures move | a moment with something to read or choose |
| **Toast** | A small banner by the same system as the quest's banners: woodcut figures moving behind a plate of its own, two lines of words, a sound. Goes by itself. Nothing to press | a small happy moment |
| **Plain note** | One short line of text on a paper card, as built (`Kit/Layers/Toasts.cs`) | a fact with no place on the open screen ("A thrall has no bed"), never a celebration |

*Claude's test:* does the player have to read or choose something? **Popup.** If not: is it one of the rare great steps of the game? **Banner.** Otherwise a **toast.**

## Which moment gets which

| Moment | Form | State |
|---|---|---|
| A quest's moments (Combat Start, Quest Complete, its place, Blood Moon ...) | banner | built, [banners.md](banners.md) |
| **A new Prestige tier** ("Respected") | banner, over the gallery scene that is there | the designer: yes (4489) |
| **A building is finished** ("Smithy built!") | animated popup | 4489: "popup is fine, i changed my mind, but make the popup thing animatd for polish" |
| **A goal is done** | animated popup | the same words |
| **A step of a goal is done** | toast | 4734: "when you complete a step in a Goal, it should do a Toast". Not for the last step: "Goal complete" comes instead |
| **An achievement is earned** | toast | 4489: "just a small banner popup i think", "toast for achivement" |
| **A recruit is hired, a captive is taken in** | toast | 4489: "recruitin a merc / captive should become a banner too. like "popup" banner" |
| A captive changes sides, a faction's new name, a new year | **nothing** | 4489: "captive become thrall, faction new name, new year doesnt need". *Claude's reading:* a captive who becomes a merc and a new season neither, they stood in the same rows of the page |
| A small step of Prestige, retiring, coming back, a five-star find | as they are | *Claude's* advice on the page |

## The toast

**This is the concept for EVERY toast in the game, accepted by the designer** (4631: "pls remember this as the concept for TOATS in the game"). The sample to copy: https://claude.ai/artifact/7sfK2mGwXrdPkurULoYCaj

**The look: the quest's and combat's banner system, smaller** (4630: "pls use the same banner system like the quest /combat"). Everything in [banners.md](banners.md) holds: woodcut figures cut out of paper move behind a plate of its own, live words in Grenze, a row of data for the same player. A sign on chains with a face in a ring and a spinning medal was refused as "terrible". *The details below are Claude's.*

- **Size and place:** about three quarters of a quest banner (plate 610 wide on a page 1600 wide), its middle about 255 from the top; the plain notes stay at the lower right.
- **Two lines:** the name large, the deed small: "Once Upon a Time" over "Anna struck down the Dragon".
- **One plate and one set of figures for each kind:** an achievement an oak board of honour with a bronze rim and medals, a golden cup lifted behind it by partying people, fireworks, flying stars.
- **A new recruit (accepted, 4638):** a moss green tavern board with a rope rim, shields and bundles; the recruit in the middle, larger than the two who cheer, before the contract with its red seal; beer mugs, flags, oak leaves; tavern tune, stamp, clinking mugs.
- **A new captive (accepted, 4638):** a riveted iron board with cell windows; a cage falls down with the captive in it (the captive's own people and gender), shackles and keys swing beside it, chain links fly; thump, chains, keys, lock. **Nobody celebrates here** ("new captive shouldnt have celebrating merc").
- **The celebrating people of every happy toast are drawn by lot from Quest Complete's pool** (`assets/v6/quest-ui/party`, 18 kinds of body by 45 skills and styles; the designer asked for exactly this after 4631). *Claude's:* whoever it is about stands beside the middle, then the company's own people, then anybody.
- **Time:** an achievement stays 5.6 s, fading together from 5.05 s (4631: "should stay longer though for achievement"); something always moves while it stands. Other toasts 3.4 s, as the quest's.
- **Every toast has a sound, clearly heard** (4631: "definitely need sound effect"). An achievement: a bell as the plate opens, a short horn, a cheering crowd, fireworks with each burst.
- **It never stops anybody:** no darkening, no click needed, the mouse goes through it. Nothing is said only here: the achievement stands in its list, the person in the Roster.
- **Several at once** become one: five hired are "5 new mercs" with their faces in a row. Two kinds come one after the other, at most three; the rest only stands in its list.
- **One queue for all toasts** (4734: "in general toasts should have a toast queue"): one at a time, in the order things happened.
- **When it waits:** never over a banner, a popup, the report or a quest; it comes when the player is back on a page.
- **Achievements:** only the first time in all the player's games, as the list counts them.

## The animated popup

The popups stay as accepted ([concept-art.md](concept-art.md): "Smithy built!", the goal that is done): same facts, same buttons. Only their pictures move. *The movements are Claude's.*

| Popup | What moves |
|---|---|
| **Smithy built!** (accepted, 4642; sample https://claude.ai/artifact/1v1g3KSHvTCWfWd982fP6s) | The popup drops open. Two builders strike three blows, left, right, both; with each the building comes a step up out of the ground, at the third it jumps into place in a cloud of dust and the title springs in. They throw their hats, four of the company come up behind them, clear at first, and all cheer. **Everybody faces the building: who stands on the right is mirrored.** The two builders by lot from 18, one for each people and gender. Sound: three blows, a thump, a cheer, a tune |
| **A goal is done** | The garland falls open from the middle, paper rains. The people hop in and party, the seal is stamped, the star flies in and its points count up. The goals it opens slide out below, one after another |

- **The button works from the first moment.** A press during the movement takes it; nobody waits for a picture.
- **The movement tells the news once,** in about a second and a half; afterwards only the people sway.
- **Cut-outs on sticks,** 10 to 15 steps a second, as in the banners.
- **The people:** those of Quest Complete (E-0802, one for each race, gender and style), by lot, the player's own squad and workers first, so it isn't always the same four.

## The banner for a new Prestige tier

**Accepted (4641); sample: https://claude.ai/artifact/ADV7i6gJaZCGt7xXafJUpe.** The plate over the foot of the painting, 740 wide of 1600, a trumpeter at each end blowing outwards, rays behind them, petals. **What the tier brings lies on loot cards left and right of the painting** (the designer, 4641): the quests' level (8 → 9), manpower, and whatever else is shown, such as new buildings. **They are the game's own `LootCard`, never a copy for this page** (the designer, 4644).

By [banners.md](banners.md). It comes over the gallery as the cloth falls off the fort's painting, with the tier's name. *Claude's:* the plate grows with the twenty tiers, in the manner of the twenty papers of the small steps (grey twigs at Unknown to gold phoenixes at Legendary); the people of the company are the figures.

## Adding a moment

1. Find its form with the test above and add its row to the table, with the designer's words or as *Claude's*.
2. A new kind of toast is one plate and one row of data, never new code.
3. One first, moving and with its sound, to the designer; then the others.
