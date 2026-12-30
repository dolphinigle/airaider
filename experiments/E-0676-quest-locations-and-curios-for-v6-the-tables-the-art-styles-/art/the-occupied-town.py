# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Guarded town gate": "An old stone town gate with round towers, stacks of sandbags around it and a big new blue army flag above. Two striped sentry boxes and a wooden barrier.",
"Street of sandbags": "A street of pretty painted shops, sandbags stacked up to their upper windows. Only the shop signs show above them, a golden pretzel, a boot, a pair of scissors.",
"Yard of taken bells": "A yard with high brick walls, full of bronze church bells of every size standing in rows. A smoking melting furnace, thick chains and a new cannon barrel.",
"Poster printing shop": ("A crowded printing shop with a big iron press and long lines of fresh posters hung up to dry, each with the picture of a helmet. Ink pots and stacks of paper.", "oil lamps over the press"),
"Soldiers' taproom": ("A low beamed taproom with a hundred blue army hats on hooks. Long beer tables, barrels, tin mugs and a stuffed boar in a helmet.", "iron lamps on the beams"),
"Dug-up park": "A pretty town park with army trenches dug through its flower beds. A white bandstand full of sandbags, a statue wrapped in planks and uprooted rose bushes.",
"Letter-reading office": ("A grey office with desks buried under mountains of opened letters and a row of steaming kettles. Big magnifying glasses on brass stands, and bulging mail sacks.", "green desk lamps"),
"Dance hall barracks": ("A grand dance hall with golden mirrors and red curtains, filled with straw beds and army packs. Blue coats hang from the golden wall ornaments, with boots and muskets everywhere.", "crystal lamps"),
"Secret cellar": ("A low vaulted cellar of old bricks behind a wine shelf that swings open like a door. A ring of stools around a town map, wine barrels and hidden swords.", "candles in wine bottles"),
"Canal checkpoint": "A stone bridge over a town canal with sandbags, lanterns and a small guard hut on it. Narrow old houses along the water, moored rowing boats and a striped barrier pole.",
"Cannon square": "A wide market square with an old stone fountain and a ring of big black cannons around it. Gabled town houses, closed market stalls and stacked cannonballs.",
"Occupied town hall": ("A high town hall of dark oak with painted beams, a huge blue army flag over the mayor's carved seat. Long tables full of maps, and crates of muskets.", "iron chandeliers"),
}
C = {
"Jammed shop till": ("A big brass shop till on a small wooden counter, its drawer jammed half open and overflowing with gold coins.", "The drawer of the brass till is pulled all the way out and empty.", 1.2),
"Shelf of seized parcels": ("A high wooden shelf of brown paper parcels, all tied together with one long string, a small iron box among them.", "The shelf of brown paper parcels has an empty place in the middle, the loose string hanging down.", 1.5),
"Man in false beard": ("An elf man with a crooked false beard, crouching behind a post with a wanted poster of his own face, his hands folded, begging.", "He sits there grinning with a smooth chin, a travel bag on his back. The false beard hangs on the post.", 1.3),
"Spy with a loaf": ("A man in a long coat on the bench of open wooden stocks, looking through a spyglass that is hidden in a long loaf of bread.", "He sits with both ankles locked in the stocks, his hands roped together, his loaf under his arm and a sour face.", None),
"Case of silver letters": ("A slanted wooden case with many small boxes, all heaped with tiny printing blocks of shining silver.", "All the small boxes of the slanted wooden case are empty.", 1.0),
"Army supply wagon": ("A tall army wagon with one side let down, packed with hams, flour sacks and piles of grey blankets.", "The army wagon stands open and empty except for a little straw.", 1.7),
"Golden town key": ("A golden key as long as an arm, lying on a red velvet cushion on a stone pillar, under a glass cover.", "The red velvet cushion under the glass cover on its stone pillar is empty.", 1.2),
"Tower of dumplings": ("A tower of seven round wooden baskets full of steaming dumplings, standing on a small iron stove with a fire in it.", "The seven baskets lie empty beside the cold iron stove.", 1.5),
"Soldier stuck to board": ("A man in a soldier's blue coat stuck by his back to a board of wanted posters, struggling, his paste bucket upside down on his head.", "He hangs on the board, pasted over with wanted posters from neck to boots, and squints crossly.", 1.4),
"Blind marching patrol": ("Four burly men in blue coats, their helmets slipped down over their eyes, marching hard in step with high-kicking boots.", "The four men stand quite still in a row, their helmets still over their eyes.", None),
"Frightened mayor": ("A pale wolfkin woman with a mayor's golden chain, holding open a cupboard full of weapons. Two grim men in blue coats already lift sharp halberds out of it.", "She stands with folded arms before the locked cupboard. The two men beside her look at their empty hands.", 1.3),
"Slamming barrier": ("A striped barrier pole on a post, crashing up and down on its broken hinge, a heavy iron weight on its end.", "The striped pole stands straight up on its post, quite still.", 1.8),
"Paving stone barricade": ("A high barricade of torn-up paving stones, shop boards and a bent iron street lamp.", "A clear way leads between two heaps of paving stones, the bent street lamp on top of one of them.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in false beard": ('An elf woman with a long red braid and a crooked false beard, crouching behind a post with a wanted poster of her own face, her hands folded, begging.', 'She sits there grinning with a smooth chin and a long red braid, a travel bag on her back. The false beard hangs on the post.', 1.3),
 "Spy with a loaf": ('A woman with short black hair in a long coat on the bench of open wooden stocks, looking through a spyglass that is hidden in a long loaf of bread.', 'She sits in a long coat with both ankles locked in the stocks, her hands roped together, her loaf under her arm and a sour face under short black hair.', None),
}
