---
id: E-0679
title: "The Market as a menu of its own, all its goods on one sheet: concept art for v6"
date: 2026-12-26
status: done
type: lab
question: "What does the Market look like as a full-screen menu that holds every good at once?"
verdict: "Accepted: two tabs on one great sheet, what is short this week in words and all goods by their maker; the basket at the right; cards in the tier's rarity colour (called bad 2026-12-27, being redone); a switch a goods tier beside Add all"
decisions: [D-1103]
commit:
---

## Question

The designer, on the Market inside a building's sheet (E-0678): "market should be its own menu i think, theres way too many goods. not enough to be in the same "building". just make it a proper menu" (D-1103 point 2757). The designer's word settles it.

## Setup

Page: https://claude.ai/artifact/57x6z33Vq1xrbthcs5RWqg (slug `215cf9cd-5c0b-4341-9f09-747a83764b1b`). `mock/play/menu.html` (`#<tier>[-basket|-closing|-shut|-winter]`), `building.html` (`#<tier>`), `goods.js` (goods, makers, prices, rules, the example company). `python3 mock/assets.py` builds the pictures (after E-0678's `mock/assets.py frame` and `mats`), `python3 page.py` the page. **Drawn new: nothing.**

**Settled in v5:** the goods by production building, all in view (points 1338, 1340); a good sells once made, tiers open goods, nothing said of goods not made yet (1294, 1299); prices 2, 3, 4, 5 times the worth, shut in winter, a tier IV Winter Stall at double (1497); 4 weeks' stock before it closes (1520); one press for all shortages, only what this week lacks (1065, 1301). **From the accepted screens:** the goods list (point 2504: blocks after the building's picture, three columns, the storehouse woodcut behind the top row only, 2543), the tier-coloured carving, the top bar.

*Claude's, to be judged:* on a good its stock and its price; the tiles grow when there are few; the basket on a sheet at the right with the total as its button; a press puts in what the week lacks, again a week's use, 5 of what is not used; the Closed board on chains after End Week's; the Market's building keeps its room and upgrades, a button leads each way; the Upgrades page says how many kinds of goods a tier opens. *In the pictures only:* the stocks, what a week uses, what has been made. *Standing in:* the tier I room, the storehouse engraving, strips for the tier islands; the top bar says autumn in winter too.

## Result

`node mock/look.cjs <hash ...>`: nothing runs out of its box or over another on 12 views; `node mock/buy.cjs`: all shortages, more, less, buy, 4 weeks' stock, closed, the way to the building and back, every view of the page; all 121 goods at once fit (tiles 90 x 60, pictures 53; the goods list's are 46). Haiku, first look: 6 to 7 of 10, goods and prices told apart, basket clear; mended after it: tier I stood in one column, the Closed board hid goods, "4" did not say weeks. Known: the lower half is empty at tier I (an engraving there).

**Round 2 (point 2758):** "the shortage menu is bad. very unclear", "it also wont fit, i have so much i need at endgame". The top row's small marks are gone; "Short this week" is a tab of the great sheet, a card a good in words, 2 to 5 columns as they grow in number: `#4` has 31 short, 75 at once still fit, three-digit numbers whole. Goods that last a week or two are not in it: they have an hourglass on their tile under "All goods" (`#3-all`, `#4-all`). Past 14 goods the basket shows three small ones in a line, a press takes one out.

**Round 3 (point 2761):** the short list "looks good"; under "All goods" the makers lost their dark square and their hanging sign: E-0670's plain icons, cut to their edges, 72 px with a soft shadow. Rerun: all 121 goods still fit, nothing overlaps, buying works.

**Round 4 (point 2762):** accepted ("the screen looks ok") with a trash can and +1wk beside − and +, and every good's card in its tier's rarity colour (the basket's lines too). `mock/check-*.cjs` measure long lists, colours, gaps and the basket's lines.

**Round 5 (point 2856): the switches are accepted ("yes it looks good.").** The tier colours on the goods' cards are not: "this is the first time i see the color coding on the resource cards, its bad"; how the cards should look is still to come, so the saved pictures stay round 4's, without the switches, until then. The request: "add a settings that allows to only buy shortage for certain tier goods, since the markup increas as tier incresaes". Beside "Add all" a switch for each tier of goods on sale: the tier's banner, the game's on/off switch in the tier's rarity colour, "3× price" under it (goods.js `MK`: 2, 3, 4, 5; doubled at the Winter Stall). "Add all" and its gold take only the tiers switched on; none on, it is grey. Cards of a tier switched off lose their wash, their button turns from filled green to a green outline; they keep their place and can still be added by hand; the basket is left alone. *Claude's, to be judged:* the button stacks its words over its gold (as the cards' buttons do) to make the room; the row is shared, so the switches stand on "All goods" too, as "Add all" does; "✔ Added" when only the chosen tiers are in the basket; tier I has its one switch. *In the mock only:* the choice is kept until the page is left; goods stop at tier IV in v5's data, so four switches show at most (six fit, tried with made-up tiers). *The other way:* one slider "up to tier III"; it cannot leave out a cheap tier. `buy.cjs` (switches, totals, by hand, basket kept, after buying, winter), `look.cjs` (`4~34` presses switches, `4~4:75` 75 short, `^6` six tiers): nothing overlaps or leaves the sheet, 75 fit, no switch moves when pressed.

## Verdict

Accepted. Saved as `docs/img/concept-art/screens/market-*.jpg` and `building-18-market.jpg`; notes for the builder in [concept-art.md](../../docs/design/concept-art.md), "The Market". Open: whether a press on the Market's building opens the menu at once.
