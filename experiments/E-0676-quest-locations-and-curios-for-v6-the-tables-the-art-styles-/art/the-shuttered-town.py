# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Garlic town gate": "A stone gate tower at the foot of a steep town, strings of garlic as thick as ship's ropes hung across it. Iron-bound gates, narrow windows and wooden crosses.",
"Steep street": "The foot of a steep street of stone steps, with narrow, tall timbered houses and every wooden shutter closed. Garlic braids on every door, and iron lanterns.",
"Garlic market": "A market square whose wooden stalls sell nothing but garlic, in heaps, baskets, wreaths and long white braids. Tall shuttered houses and a stone fountain.",
"Crooked lane": "A dark, narrow lane of old timbered houses whose crooked upper floors nearly touch, with a chalk sun drawn on every door. Closed shutters and hanging garlic.",
"Silver smithy": "An open-fronted stone smithy with a glowing forge, silver spoons, knives and arrowheads hanging in long rows. An anvil, bellows and a water barrel.",
"Boarded-up tavern": ("A low timbered tavern with its windows nailed shut with table tops, garlic hanging on every beam. Barrels, benches pushed against the door and tin mugs.", "one oil lamp"),
"Townsfolk's shelter": ("A big vaulted stone cellar with rows of straw beds and heaps of blankets. Bundles, water jugs and garlic wreaths.", "many small candles"),
"Chimney roofs": "Steep red tiled roofs, every chimney plugged with an iron grate and a fat bundle of garlic. Little attic windows with closed shutters, ladders and iron weathercocks.",
"Coffin maker's yard": "A yard with new coffins of pale wood stacked as high as houses, and a hanging sign shaped like a coffin. A long workbench, planks and a handcart.",
"Chained graveyard": "A hillside graveyard where every grave is wrapped in heavy iron chains and padlocks, under bare old trees. Leaning stone crosses and an iron fence.",
"Town hall": ("A high council hall of dark oak with a long judges' table and faded town flags, all its tall windows bricked up. Carved chairs and wooden galleries.", "iron chandeliers with candles"),
"Clock tower coffin": ("The inside of a wooden clock tower, with brass wheels as big as houses turning around a black coffin. Heavy chains, weights and steep ladders.", "a few oil lanterns on the beams"),
}
C = {
"Straw vampire": ("A straw vampire on a wooden post, with a black cape and paper fangs, gold coins shining through a torn seam in its belly.", "The straw vampire hangs limp on its post with an open belly, a heap of straw at its feet.", 1.2),
"Box in the well": ("A round stone well with a little wooden roof, a small locked box hanging on its rope over the dark hole.", "The rope hangs down empty over the well, and the box is gone.", 1.3),
"Bitten vampire hunter": ("A woman in a long leather coat and a wide hat, sitting on a crate and pressing a hand to a fresh, bleeding bite on her neck.", "She sits there with a fearless grin, a clean white bandage around her neck and a wooden stake ready in her hand.", None),
"False garlic seller": ("A sly red-haired woman at a small wooden stall, painting purple turnips white. Finished ones hang beside her, tied up like garlic.", "She stands at her stall with a sour face, her hands roped together and a string of her own turnips around her neck.", None),
"Pot of melted silver": ("A small clay furnace with a pot of shining melted silver on top, spoons and candlesticks sticking out of it.", "The pot on the furnace is empty with a thin silver edge, and the fire is out.", .9),
"Butcher's dog": ("A wooden rack full of fat sausages and hams. A big grey dog with a spiked collar sits before it and licks its lips.", "The dog lies in front of the empty rack, happily chewing on one sausage.", 1.1),
"Cloak on an iron spike": ("A black silk cloak with a ruby clasp, caught on a tall iron spike and flapping like a huge bat.", "The black cloak hangs limp on its spike without a clasp.", 1.3),
"Barber's chair": ("A big red leather barber's chair, with a small table of hot towels, bandages, needles and thread beside it.", "The barber's chair is empty, with used towels over its arm and nothing left on the little table.", .9),
"Stakes for a coffin": ("A big crossbow on wheels, loaded with a dozen wooden stakes and hung with garlic, pointing straight at a closed black coffin.", "The crossbow is empty, and the coffin is as full of stakes as a hedgehog.", .9),
"Window of flying flowerpots": ("A shuttered window in a leftover piece of house wall, two hands reaching out between the shutters and hurling a stream of clay flowerpots.", "The shutters of the window stand open, and the two hands wave a white handkerchief.", 1.6, "figure"),
"Man pulling out a stake": ("A round man in a red coat, pulling a wooden stake out of a skeleton in an open coffin. The skeleton is already turning into a pale vampire with fangs.", "The stake is back in its place, only a dusty skeleton lies in the coffin, and the round man wipes his forehead.", None),
"Frightened baker": ("A frightened woman in a baker's apron, white with flour, swinging a long wooden bread shovel wildly around her.", "She leans on her bread shovel and laughs with relief.", None),
"Barricade": ("A high barricade of carts, doors, chairs and church benches, all piled up and wedged together.", "There is a wide gap in the barricade, big enough to walk through.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Bitten vampire hunter": ('A rugged, handsome man with dark stubble, in a long leather coat and a wide hat, sitting on a crate and pressing a hand to a fresh, bleeding bite on his neck.', 'A rugged man with dark stubble, in a long leather coat and a wide hat, sits on a crate with a fearless grin, a clean white bandage around his neck and a wooden stake in his hand.', None),
 "False garlic seller": ('A sly, handsome man with black curls and a thin moustache, at a small wooden stall, painting purple turnips white. Finished ones hang beside him, tied up like garlic.', 'A man with black curls and a thin moustache stands at a small wooden stall with a sour face, his hands roped together and a string of white-painted turnips around his neck.', None),
}
