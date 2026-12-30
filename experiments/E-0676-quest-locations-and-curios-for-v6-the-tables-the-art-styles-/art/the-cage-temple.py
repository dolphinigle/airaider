# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Olive tree steps": "Broad white marble steps leading up a green hill between gnarled old olive trees. Empty wooden cage carts beside them, clay jars and low walls of white stone.",
"Caged temple front": "A white marble temple front with tall fluted pillars, a big iron cage hanging in every space between them. Broad steps, a carved gable and marble urns.",
"Court of caged gods": "A square temple court with a row of white marble gods, each of them locked in an iron cage of its own. Cracked pillars, padlocks and dry stone basins.",
"White dove court": "A small court of white stone, its walls full of round nest holes for doves, all of them empty. White feathers, straw and a dry marble birdbath.",
"Clay offerings room": ("A narrow temple room with thousands of little clay hands, feet and hearts on its wooden shelves. Dried flowers, ribbons and small offering bowls.", "little clay oil lamps on the shelves"),
"Slavers' painted bedroom": ("A marble hall with wonderful old wall paintings of gods and feasts, a row of dirty hammocks nailed right through them. Boots, whips, empty bottles and coils of rope.", "oil lamps on hooks"),
"Hall of winches": ("A high, bare marble hall full of wooden winches and pulleys, with iron chains that run up into the dark roof. Coils of spare chain, oil cans and iron hooks.", "hanging iron lanterns"),
"Cage smith's chapel": ("A round marble chapel with a forge burning on its altar, half-finished iron cages standing around like giant birdcages. An anvil, hammers and bundles of iron bars.", "the forge fire on the altar"),
"White temple roof": "A flat roof of white marble with golden statues on its corners, green hills and the sea far below. Low carved railings, bronze fire bowls and roof tiles.",
"Oracle's cave": ("A low rock cave with painted snakes all over its walls, white steam rising from a crack in the ground. Bronze bowls, laurel wreaths and offerings of honey jars.", "small bronze oil lamps"),
"Hall of cages": ("A vast hall of white marble where iron cages hang at every height between two rows of giant pillars. Long chains and a high carved ceiling.", "great bronze fire bowls"),
"Goddess behind bars": ("A golden goddess as high as a house, sitting in a giant iron cage in a white marble hall. Tall pillars, thick chains and old offerings heaped at the bars.", "light falling on her from above"),
}
C = {
"Priest in a cage": ("An elf man in a priest's white robe, kneeling in a round iron cage and stretching one hand out through the bars for help.", "He stands in the open door of the cage with a thankful smile, a walking staff in his hand.", 1.3),
"Kidnapper with a cup": ("A woman in a pilgrim's cloak beside a stone block, offering a cup of wine with a false smile. Behind her back she hides a sack and iron shackles.", "She sits yawning and cross against the block, chained to it by an iron collar, her wrists roped together.", None),
"Giant marble foot": ("A giant white marble foot, broken off a statue at the ankle, with shining gold coins stuck between its toes.", "The marble foot stands there without a single coin between its toes.", .9),
"Cage in a cage": ("Three iron cages, one inside the other, each with its own padlock, a small locked wooden box in the smallest.", "The doors of all three cages stand open, and the box is gone.", 1.3),
"Silver dove house": ("A little white wooden dove house on a pole, its nest full of shining feathers of pure silver.", "The little dove house on its pole has nothing in its nest but straw.", 1.6),
"Chest of incense": ("An open wooden chest heaped with golden lumps of incense, a small brass dish smoking beside it.", "The wooden chest is empty, and the small brass dish has stopped smoking.", .7),
"Oracle's golden bowl": ("A golden bowl set with big rubies on three high bronze legs, a thin curl of white steam rising from it.", "Only the three bronze legs stand there, without bowl or steam.", 1.1),
"Caged spring": ("A clear spring bubbling in a white stone basin with silver cups on its edge, a padlocked iron cage over it.", "The iron cage stands wide open, and the silver cups lie in the nearly empty basin.", 1.2),
"Blessing oracle": ("A priestess in a white robe and laurel wreath on a high three-legged stool, one hand lifted in blessing, golden light streaming from it.", "She sits on the stool with a smile and both hands in her lap. The golden light is gone.", 1.3),
"Goddess in chains": ("An angry marble goddess, taller than a person, whirling the long broken ends of the iron chains on her wrists.", "The marble goddess stands still and smiles, the iron chains lying at her feet.", 1.5),
"Guard letting out a lion": ("A wolfkin man in a guard's leather armour, pulling open the door of a golden cage. A huge white lion is already pushing its roaring head and one paw out.", "The golden cage is shut with the lion inside, half a key in its lock. The guard stares at the broken-off half.", 1.4),
"Falling cage": ("A heavy iron cage crashing down from a high wooden frame on its loose chain, dust and stone chips flying up under it.", "The iron cage hangs still, high up in its wooden frame, the way under it free.", 2.2),
"Heap of broken gods": ("A high heap of broken white marble gods, with heads, arms and wings, piled up between two marble pillars.", "The way between the two pillars is free, the pieces of marble stacked beside them.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Priest in a cage": ("An elf woman in a priestess's white robe, with a long silver braid, kneeling in a round iron cage and stretching one hand out through the bars for help.", "An elf woman in a priestess's white robe, with a long silver braid, stands in the open door of a round iron cage with a thankful smile, a walking staff in her hand.", 1.3),
 "Kidnapper with a cup": ("A handsome man with dark curls in a pilgrim's cloak beside a stone block, offering a cup of wine with a false smile. Behind his back he hides a sack and iron shackles.", "A handsome man with dark curls in a pilgrim's cloak sits yawning and cross against a stone block, chained to it by an iron collar, his wrists roped together.", None),
}
