# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road of tusks": "A road across a frozen yellow plain, marked on both sides by pairs of tall curved mammoth tusks stuck in the ground. Red ribbons on the tusks, frosty grass and stones.",
"Field of footprints": "A flat plain covered with round mammoth footprints as big as cartwheels, each one frozen over with shining ice. Frosty yellow grass and frozen ridges of mud.",
"Smooth rubbing rocks": "A group of giant grey boulders rubbed smooth and shiny, tufts of long brown wool in every crack. Yellow grass and patches of frost.",
"Bone tent camp": "A camp of round hide tents held up by mammoth bones, two curved tusks over every door. Drying racks, sledges and smoking fire pits on a yellow plain.",
"Inside a bone tent": ("The inside of a round tent, its walls made of stacked mammoth jaw bones and brown hides. Fur beds, clay pots and spears.", "a small smoky fire"),
"Mammoth combing stands": "Wooden stands as high as houses on both sides of a wide gap, hung with giant combs and shears, with ladders between. Heaps of brown wool, ropes and wooden buckets.",
"Frozen water hole": "A wide frozen pond with a big black hole broken in its ice, and a ring of trampled brown reeds. Thick ice slabs and frosty yellow grass.",
"Wall of frozen earth": "A high bank of frozen brown earth, with giant ribs and leg bones sticking out of it. Icicles, roots and layers of stones.",
"Dwarf tree hollow": "A hollow with a wood of tiny crooked birches, none higher than a person, between big mossy boulders. Yellow leaves, red berries and white bark.",
"Huts on runners": "A row of wooden huts on giant sledge runners, with smoking chimneys and mammoth harness hanging on their walls. Small round windows, wooden steps and coiled ropes.",
"Mammoth graveyard": "A wide shallow valley where white mammoth skeletons stand in the yellow grass as far as you can see. Great arches of ribs, long curved tusks and skulls.",
"Great tusk tent": ("An enormous round hide tent held up by a hundred white tusks that meet in a point, high above one great fire. Fur seats, painted hides and big drums.", "the great fire"),
}
C = {
"Coins in mammoth dung": ("A big, steaming brown heap of chewed straw and grass, with many gold coins shining in it.", "The brown heap has a big hole in its side and not one coin in it.", .8),
"Skull with a box": ("A mammoth's bleached skull, like an elephant's: a tall domed forehead, one big nose hole in its middle, two broken tusk stumps. A small iron box is jammed between its flat teeth.", "There is only a dark gap between the teeth of the skull.", 1.3),
"Hunter in mammoth suit": ("A dragonkin woman in the front half of a shaggy brown mammoth costume, sitting on a rock with a gloomy face. The mammoth mask lies in her lap.", "She sits there laughing, the mammoth mask pushed up on her head and a long spear over her shoulder.", None),
"Proud mammoth rider": ("A proud wolfkin man in a red leather coat, sitting on a round stone and oiling the lock of a heavy iron foot chain.", "He sits on the stone with the heavy chain locked around his ankles and his wrists roped, furious.", None),
"Curled mammoth tusk": ("A huge mammoth tusk, curled like a snail shell and shimmering like a pearl, stuck in a frozen mound of earth.", "Only the frozen mound of earth is left, with a deep hole in it.", 1.5),
"Hill of mammoth wool": ("A huge heap of soft brown mammoth wool, a wooden comb as big as a rake leaning on it.", "Only the big wooden comb is left, with a few brown hairs in its teeth.", 1.4),
"Harp of mammoth bone": ("A tall harp made of a mammoth's curved jaw bone, with shining strings of pure gold.", "The mammoth's jaw bone stands there without a single string.", 1.4),
"Tub of mammoth milk": ("A wide wooden tub of warm white milk, steaming, with a wooden ladle and a row of horn cups on its edge.", "The tub is empty, and the horn cups stand upside down on its edge.", .8),
"Warriors under a tent": ("Three angry wolfkin men tangled up in their own fallen hide tent, only their growling heads sticking out. Three axes lie out of reach.", "The tent is tied down with rope on all sides, and three sour heads look out of it. The axes are gone.", .7),
"Stone-throwing rib": ("A giant curved rib springing up and down on a wooden frame. Out of the basket at its tip it flings a hail of sharp stones.", "The rib stands still on its frame, its basket empty. The stones lie in a heap at its foot.", 1.9),
"Sniffing tracker": ("A wolfkin woman in hunting hides, down on one knee with her nose close to a fresh boot print in a patch of mud. She holds a horn at her lips.", "She sits there sneezing, with a red nose and watering eyes, the horn on the ground beside her.", None),
"Mammoth with long hair": ("An angry brown mammoth, its eyes hidden under very long hair, sweeping its huge tusks wildly from side to side.", "The mammoth stands calmly and looks around with big brown eyes, its long hair tied up in a neat red bow.", 2.0),
"Sleeping mammoth": ("An enormous old grey mammoth, fast asleep on its side like a shaggy hill, its trunk curled up.", "The mammoth stands blinking on its four thick legs, with room to walk right under its belly.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Hunter in mammoth suit": ('A brawny dragonkin man in the front half of a shaggy brown mammoth costume, sitting on a rock with a gloomy face. The mammoth mask lies in his lap.', 'A brawny dragonkin man in the front half of a shaggy brown mammoth costume sits on a rock laughing, the mammoth mask pushed up on his head and a long spear over his shoulder.', None),
 "Proud mammoth rider": ('A proud, athletic wolfkin woman with a long thick braid, in a red leather coat, sitting on a round stone and oiling the lock of a heavy iron foot chain.', 'An athletic wolfkin woman with a long thick braid, in a red leather coat, sits on a round stone with a heavy iron chain locked around her ankles and her wrists roped, furious.', None),
}
