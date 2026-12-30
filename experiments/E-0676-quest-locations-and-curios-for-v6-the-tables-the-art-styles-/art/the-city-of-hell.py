# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
S = "a burning orange sky"
R = {
"Hell's gate": ("A gigantic iron gate in a red rock wall, wide open, with two stone devils as high as towers. Iron spikes, huge chains and bowls of fire. A burning orange sky.", "the red glow of the sky", S),
"Street of iron towers": ("A straight street between black iron towers with hundreds of glowing windows. Iron bridges, spiked roofs and horned street lamps. A burning orange sky.", "the glowing windows and the red sky", S),
"Fountains of fire": ("A grand square with three round fountains of red stone in a row, flames shooting up from them instead of water. Bronze devils and proud red palaces. A burning orange sky.", "the flames of the fountains", S),
"Imps' post office": ("A tall hall with thousands of little letter holes, and brass slides winding down from all of them. Sacks of letters, wooden counters and tiny ladders.", "round yellow lamps"),
"Devils' shopping arcade": ("A long glass-roofed arcade of elegant shops, with horn polish, tail ribbons and red shoes in their bright windows. Golden iron arches and potted black palms. A burning orange sky.", "the bright shop windows", S),
"Lava café": ("A stone terrace of little round tables under red parasols, high above a slow river of lava. Curly iron chairs, tiny cups and a black railing. A burning orange sky.", "the glow of the lava", S),
"Hell's bank vault": ("A round steel vault with a door as thick as a wagon, its shelves full of glowing bottles, a pale soul in each. Steel ladders and a counting table.", "the glowing bottles"),
"Servants' lane": ("A crooked lane of tiny grey houses, squeezed in under a giant iron staircase with red light falling through its steps. Patched curtains, buckets and crooked stovepipes. A burning orange sky.", "red light through the staircase", S),
"Burning park": ("A neat park of trees clipped into balls and cubes, with quiet yellow flames for leaves. Black trunks, iron benches and low black hedges. A burning orange sky.", "the yellow flames of the trees", S),
"Stairs of a hundred devils": ("A red stone staircase as wide as a street, climbing up to the clouds between a hundred bronze devils. Fire bowls and black iron railings. A burning orange sky.", "the fire bowls and the red sky", S),
"Hell's trading hall": ("A huge round hall with rings of black desks rising like a theatre, brass bells and a mountain of glowing bottles. Scattered paper, golden railings and red marble pillars.", "the glowing mountain of bottles"),
"Devil lord's throne": ("A gigantic throne of black iron and gold between two waterfalls of fire. Horned pillars, golden skulls and heavy chains. A burning orange sky.", "the two waterfalls of fire", S),
}
C = {
"Imp on bottle duty": ("A tiny red imp with horns and a guard's cap, sitting wide awake in a big glass bottle on a pillar, the string of an alarm bell in its hand.", "The imp lies asleep in the glass bottle with its cap over its eyes, and the bell string hangs loose.", 1.6),
"Shaking black box": ("A black iron box as big as an oven, rattling on its chains, long tongues of red fire shooting out from under its lid.", "The black box stands quite still under three iron bands, and no light comes out of it.", 1.0),
"Soul banker": ("An elf man in a top hat and a fine tailcoat, greedily counting glowing souls in bottles, beside an iron post with a chain and collar.", "He stands chained to the iron post by the collar, his hands bound and his top hat crushed, looking very bored.", None),
"Servant with a suitcase": ("A wolfkin man in a servant's red jacket, sitting sadly on his suitcase and staring at one last glowing red word on his hand.", "He stands with the suitcase on his shoulder and holds up his bare hand with a big laugh.", None),
"Fountain of liquid gold": ("A small stone fountain with a fat bronze devil spitting a thin stream of liquid gold into a full basin.", "The bronze devil's mouth is dry, and the stone basin under it is empty.", 1.5),
"Shoe-shining chair": ("A tall red leather chair for polishing hooves, with brushes and polish tins, a small locked box as its footrest.", "The tall red chair stands there with its brushes and tins, its footrest gone.", 1.5),
"Cloth of fire": ("A shining cloth woven from real flames, hanging over a black iron stand and flickering softly.", "The black iron stand is bare, with a few glowing threads on it.", 1.4),
"Stand of horned hats": ("A tall shop stand full of brand-new black silk hats, each with two neat holes in it for horns.", "The tall hat stand is bare, and one black hat box lies open at its foot.", 1.7),
"Salamander in a golden bowl": ("A big golden bowl set with sparkling rubies on a low stand, full of glowing coals, a fat orange salamander bathing in it.", "The salamander sits blissfully in an old iron pan of glowing coals on the low stand, and the golden bowl is gone.", 1.0),
"Tub of real meadow": ("An iron tub as big as a bed, full of soft green grass and daisies, with two white pillows and a little blue butterfly.", "The grass in the iron tub is pressed flat, and the little blue butterfly sits on the last daisy.", .8),
"Skull that lights swords": ("A burning red skull on an iron pillar, its flames streaming into a ring of black swords and setting their blades ablaze.", "The skull on the iron pillar is cracked and dark, and the swords around it are cold and black.", 1.5),
"Wild revolving door": ("A revolving door of black iron, whirling like mad, each of its heavy wings set with sharp iron horns.", "The black iron door stands still, one wide opening turned towards the path.", 2.0),
"Gate of iron forks": ("A gate of giant three-pointed iron forks, planted side by side in a tight row.", "Of the middle forks only short stumps are left, a wide gap between the iron forks that still stand.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soul banker": ('An elf woman with sleek silver hair, in a top hat, a fine tailcoat and trousers, greedily counting glowing souls in bottles, beside an iron post with a chain and collar.', 'An elf woman with sleek silver hair, in a fine tailcoat and trousers, stands chained to an iron post by a collar, her hands bound and her top hat crushed, looking very bored.', None),
 "Servant with a suitcase": ("A wolfkin woman in a servant's red jacket and black skirt, sitting sadly on her suitcase and staring at one last glowing red word on her hand.", "A wolfkin woman in a servant's red jacket and black skirt stands with a suitcase on her shoulder and holds up her bare hand with a big laugh.", None),
}
