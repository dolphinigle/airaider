---
id: E-0679
title: "The Market as a menu of its own, all its goods on one sheet: concept art for v6"
date: 2026-12-26
status: done
type: lab
question: "What does the Market look like as a full-screen menu that holds every good at once?"
verdict: "Accepted: two tabs on one great sheet, what is short this week in words and all goods by their maker; the basket at the right; cards in the tier's rarity colour; a switch a goods tier beside Add all"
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

**Round 5 (point 2856): accepted ("yes it looks good.").** The tier colours on the goods' cards, called bad for a moment, stay as they are: "actually on second look / i think its fine" (point 2863). The request: "add a settings that allows to only buy shortage for certain tier goods, since the markup increas as tier incresaes". Beside "Add all" a switch for each tier of goods on sale: the tier's banner, the game's on/off switch in the tier's rarity colour, "3× price" under it (goods.js `MK`: 2, 3, 4, 5; doubled at the Winter Stall). "Add all" and its gold take only the tiers switched on; none on, it is grey. Cards of a tier switched off lose their wash, their button turns from filled green to a green outline; they keep their place and can still be added by hand; the basket is left alone. *Claude's, to be judged:* the button stacks its words over its gold (as the cards' buttons do) to make the room; the row is shared, so the switches stand on "All goods" too, as "Add all" does; "✔ Added" when only the chosen tiers are in the basket; tier I has its one switch. *In the mock only:* the choice is kept until the page is left; goods stop at tier IV in v5's data, so four switches show at most (six fit, tried with made-up tiers). *The other way:* one slider "up to tier III"; it cannot leave out a cheap tier. `buy.cjs` (switches, totals, by hand, basket kept, after buying, winter), `look.cjs` (`4~34` presses switches, `4~4:75` 75 short, `^6` six tiers): nothing overlaps or leaves the sheet, 75 fit, no switch moves when pressed.

**Round 6 (point 2863): stronger borders, "yes looks good".** "just that green and white are almost undistinguishable"; "i suggest coloring the border in a stronger color". The goods' cards, the basket and the switches: border 4 px instead of 3, tier I `#a9a8a5` (a light grey, almost no wash), II `#1a7f28`, III `#1a6cc4`, IV `#85249a`, V `#dc9800`, VI `#bb1020`; the wash of II `#5ab83f`, of III to VI as it was; the numeral on a switch's banner dark on I and V, white on the others. Distances in CIE Lab (`mock/tier-colours.py`), border, before and after: I-II 25 to 63, II-III 52 to 106, III-IV 34 to 49, IV-V 70 to 127, V-VI 44 to 63; for red-green colour blindness (the worse of two kinds) I-II 14 to 40, III-IV 8 to 16, green against crimson 5 to 11. Wash I-II 10 to 33. Weaker than before: the washes of II and V for the colour blind (14 to 9), where the border tells them apart (24 to 26). Only this mock has them; ui-language.md and the units' colours are untouched. The notes for concept-art.md on the switches wait in `raw/concept-art-notes.patch`.

**Round 7 (point 2863), waits for the designer's look: no wash.** "i think witht his border you can just make the background not colored". Every card, the basket's lines and the switches have plain cream paper (`#fbf3df`) in round 6's borders, with a thin shadow; the paper is 12 from the sheet behind it in CIE Lab, tier I's border 29. The washes of round 6 are gone, so its wash numbers no longer count. A card of a tier switched off has no paper (the sheet shows through), a pale border, a faded picture and an outlined button. Everything fits as before.

## Verdict

Accepted, with the tier switches of round 5. Saved, as they were in round 4, as `docs/img/concept-art/screens/market-*.jpg` and `building-18-market.jpg`; notes for the builder in [concept-art.md](../../docs/design/concept-art.md), "The Market". Open: whether a press on the Market's building opens the menu at once.
