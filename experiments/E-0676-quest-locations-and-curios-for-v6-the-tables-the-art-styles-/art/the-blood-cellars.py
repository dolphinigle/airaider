# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Cellar steps": "Wide worn stone steps leading down from an open street hatch into an old brick cellar, ivy hanging in from above. An iron handrail, small barrels and a barrel ramp.",
"Bottle vault": ("A narrow brick vault whose walls are thousands of dusty green bottles, stacked up to the roof. Cobwebs, wicker baskets and a small ladder.", "candles stuck in old bottles"),
"Barrel maker's workshop": ("A brick cellar workshop with half-built oak barrels, iron hoops on the walls and a long wooden bench full of tools. Stacks of curved boards.", "a small iron stove and a lamp"),
"Great wine cellar": ("A long brick cellar with a row of oak wine barrels as high as houses, a lantern on each one. Brass taps, ladders and arches of old brick.", "the lanterns on the barrels"),
"Wine press room": ("A square brick cellar with a huge wooden wine press, its screw as thick as a tree, over a deep stone tub. Baskets of dark grapes and wooden buckets.", "iron lanterns on chains"),
"Flooded cellar": ("A cellar of many low brick arches standing in still black water, old barrels floating between them. Dripping roots and rusty iron rings.", "a few lanterns hanging under the arches"),
"Buried street": ("An old street buried under a city, with crooked timbered house fronts and a dead street lamp below a low brick roof. Broken shutters, shop awnings and dusty doorsteps.", "candles in a few old windows"),
"Barrel lift shaft": "The bottom of a square shaft of old bricks, a wine barrel hanging on a rope from a crane in the street far above. Coiled ropes, stacked barrels and iron rungs.",
"Blood kitchen": ("A clean cellar kitchen of white tiles, with copper pipes, glass jars of blood on shelves and a big copper sink. Glass funnels and a steel table.", "white glass lamps"),
"Coffin racks": ("A low brick cellar with big wooden racks between fat wine barrels. On the racks lie black coffins, one above another. Thick stone pillars and coils of rope.", "a few dim red lanterns"),
"Vampires' tasting room": ("A round dome of dark brick with a ring of high-backed red velvet chairs and a long table of crystal glasses and decanters. Racks of old bottles.", "hundreds of candles"),
"Giant blood barrel": ("A huge brick cellar around one gigantic barrel of black oak, as high as a tower and carved with bats. Golden taps and winding stairs around it.", "red lanterns along the winding stairs"),
}
C = {
"Ghost gambler": ("The pale blue, see-through ghost of a man with a moustache, sitting at a small table with dice and a heap of gold, grinning.", "The pale blue ghost sits at the bare table and shrugs with empty hands.", None),
"Secret bottle rack": ("A tall wooden cabinet whose door is a rack of dusty wine bottles. It stands a little open, a small locked box inside.", "The rack of bottles stands wide open like a door, and the cabinet behind it is empty.", 1.3),
"Walled-in man": ("A square pillar of fresh bricks with a hole in it, the worried face of a man looking out.", "He stands laughing and dusty in a low ring of loose bricks, his arms stretched out.", 1.3),
"Vampires' butler": ("A stiff man in a black tailcoat with a cruel smile and bite marks on his neck, pouring blood from a decanter into crystal glasses. An open, empty barrel stands beside him.", "He stands in the barrel, only his sour face and his roped hands looking out over its edge.", None),
"Red cellar mushrooms": ("A heap of rotten wooden wine crates overgrown with fat mushrooms, which glow and sparkle like red jewels.", "Only the rotten crates are left, with pale little stumps on them.", .75),
"Big wine barrel": ("A fat oak wine barrel lying on a wooden stand, with a brass tap and a row of empty jugs at its foot.", "The jugs are gone, and the last red drop hangs from the barrel's open tap.", .9),
"Sleeping vampire": ("A handsome pale vampire with fangs, sleeping in an open black coffin on a low stand, a huge ruby ring on his folded hands.", "The vampire sleeps on in his open coffin with a smile, and the ring is gone from his folded hands.", .7),
"Blood givers' table": ("A soft red chair beside a small table with a jug of red juice and a plate of biscuits.", "The jug and the plate are empty, and crumbs lie on the soft chair.", .75),
"Kettle of garlic soup": ("A big iron kettle of boiling soup, whole garlic bulbs bobbing in it. Two pale vampires in armour reel from its steam with crossed eyes, their capes pressed to their noses.", "The kettle steams wildly, and the two vampires lie on their backs in a faint, their capes over their faces.", 1.1),
"Barrel rolled by rats": ("A huge oak wine barrel thundering along on its side, a dozen fat rats running on top of it like circus acrobats.", "The huge barrel lies still, without a single rat.", 1.4, "figure"),
"Alarm bell guard": ("A grim woman in a guard's armour with an iron collar and bite marks on her neck, pulling with both hands at the rope of a big alarm bell on a post.", "She sits beside the silent bell, smiling with a finger on her lips, and the rope hangs loose.", 1.6),
"Coffin with teeth": ("A black wooden coffin standing upright, snapping its lid like a mouth full of long, sharp teeth.", "The coffin stands with its lid shut, a heap of big teeth lying at its foot.", 1.3),
"Barrel with a door": ("A giant oak barrel lying on its side, with a small wooden door in its round end, shut with an iron lock.", "The little door in the giant barrel is open, and one can see straight through the barrel and out at its other end.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Walled-in man": ('A square pillar of fresh bricks with a big hole in it. The worried face of a pretty woman of about forty-five looks out, with greying red curls, strong cheekbones and wrinkles round her eyes.', 'The pretty woman of about forty-five with greying red curls, strong cheekbones and laugh lines, in a plain green dress, stands laughing and dusty in a low ring of loose bricks, her arms stretched out.', 1.3),
 "Vampires' butler": ('A stiff, beautiful woman in a high-collared black dress, dark hair in a tight bun, bite marks on her neck, smiling cruelly, pouring blood from a decanter into crystal glasses. An open, empty barrel stands beside her.', 'A woman with dark hair in a tight bun stands in the barrel, only her sour face and her roped hands looking out over its edge.', None),
}
