# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Red canyon road": "A deep red canyon with a sandy floor, ropes with baskets stretched from window to window high above it. Small cliff houses, cactuses and fallen rocks.",
"Canyon corn field": "A narrow strip of tall green corn beside a thin stream, at the bottom of a deep red canyon. Clay water jars, digging sticks and a feathered scarecrow.",
"Cliff of ladders": "A sheer red cliff full of small dark doors, so many long wooden ladders leaning on it that they cross like a net. Baskets on ropes and clay balconies.",
"Potters' ledge": "A long red rock ledge with hundreds of pots painted in black and white zigzags, piled up in pyramids between round clay ovens. Heaps of clay and firewood.",
"Stair cleft": "A narrow cleft in red rock with steep steps cut into it, small oil lamps in its walls. Carved spirals, a rope railing and worn hand holds.",
"City under the rock": "A whole town of square clay houses and round towers, stacked up like boxes inside one huge shallow cave in a red cliff. Ladders, small dark windows and pots.",
"Clay corn towers": ("A dry red cave full of round clay towers with tiny doors, where corn is kept. Ladders, baskets of yellow and blue cobs, and grinding stones.", "clay oil lamps on the towers"),
"White painted room": ("A square white room with red stepped patterns on its walls and three small windows. Rolled sleeping mats, painted pots and a ladder to the roof.", "a clay oil lamp in a niche"),
"Round meeting room": ("A round underground room with a stone bench along its wall, a ladder going up through a round hole in its roof. Painted animals, a fire pit and drums.", "the fire in the fire pit"),
"Eagle poles": "A spur of red rock high above a deep canyon, a row of tall wooden poles carved as eagles along its edge. Feathers on cords and small stone heaps.",
"Rock temple front": "A temple front as high as a castle, cut into a red cliff with pillars, stairs and stone suns. Carved eagles, fire bowls and long woven banners.",
"Stone eagle hall": ("A vast hall in red rock, a giant eagle with wide spread wings carved across its whole back wall. Thick pillars, painted shields and feather banners.", "big fire bowls between the pillars"),
}
C = {
"Turkey with gold chains": ("A fat turkey with a dozen thick gold chains around its neck, strutting as proudly as a chief.", "The fat turkey stands there and looks down at its bare neck.", .8),
"Box under a boulder": ("A small iron-banded box with a big lock, stuck halfway under a round red boulder.", "The round red boulder lies there alone, with nothing under it.", 1.0),
"Failed rain dancer": ("A wolfkin woman in a costume of blue feathers, sitting sadly beside a dry clay bowl, a rattle in her lap.", "She sits up laughing beside the dry clay bowl, the rattle high in the air.", None),
"Boastful knot maker": ("A grinning man in red body paint, sitting against a painted post with coils of rope around his neck and holding up an enormous knot.", "He sits tied to the painted post with all his own ropes, his hands behind it, looking glum.", 1.3),
"Rock full of turquoise": ("A round grey rock as big as a cow, broken open like an egg, bright sky-blue turquoise inside.", "The round grey rock is as hollow as an empty eggshell, without any blue in it.", 1.1),
"Oven of painted pots": ("A round clay oven as high as a person, glowing with heat, its open door full of freshly painted pots.", "The round clay oven is cold and empty behind its open door.", 1.1),
"Stone calendar": ("A round stone calendar as high as a person, with rings of small carved animals and a golden sun in its middle.", "The stone calendar has only a round hole in its middle.", 1.2),
"Bone setter": ("A strong, smiling orc woman with rolled-up sleeves beside a padded stone bench, beckoning. Bandages and steaming tea stand ready on it.", "She sits on the bench with her hands in her lap, tired and content, the tea cups empty and the bandages gone.", None),
"Lightning bird totem": ("A wooden totem of a bird with spread wings, blue lightning streaming from its beak into the points of four painted spears.", "The bird totem has lost its beak, no lightning is left, and the four spears are burnt black.", 1.8),
"Stinking well": ("A square stone well under a little roof on posts, spurting a thick gush of stinking, steaming green water.", "The well is quiet, a bucket of clear blue water on its edge.", 1.7),
"Bell with a tripwire": ("A clay bell as big as a barrel in a wooden frame. A fat lizard is caught in the cord of its clapper and tugs hard at it.", "The clay bell hangs still in its frame, its clapper wrapped thickly in white wool, the lizard gone.", 1.5),
"Woman with humming board": ("A smiling orc woman in body paint, whirling a flat wooden board around herself on a long cord, so fast that it blurs.", "She sits on the ground with closed eyes and hums, the wooden board in her lap.", None),
"Wall without a ladder": ("A high wall of red clay, its only door high up under the top, a ladder pulled up beside it on a rope.", "The ladder leans on the red wall with its feet on the ground, leading up to the open door.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Failed rain dancer": ('A wolfkin man, strong and in his prime, in a costume of blue feathers, sitting sadly beside a dry clay bowl, a rattle in his lap.', 'A wolfkin man, strong and in his prime, in a costume of blue feathers, sits up laughing beside the dry clay bowl, the rattle high in the air.', None),
 "Boastful knot maker": ('A grinning, fit woman with cropped blonde hair, in red body paint, a short leather top and a leather skirt, sitting against a painted post with coils of rope around her neck and holding up an enormous knot.', 'A fit woman with cropped blonde hair, in red body paint, a short leather top and a leather skirt, sits tied to the painted post with all her own ropes, her hands behind it, looking glum.', 1.3),
}
