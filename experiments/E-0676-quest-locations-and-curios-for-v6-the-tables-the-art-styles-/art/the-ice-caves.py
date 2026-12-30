# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Glacier mouth": "A huge arch of blue ice at the foot of a glacier, a grey stream running out of the dark. Boulders frozen into the ice and dripping icicles.",
"Bottom of the crevasse": "The bottom of a deep, narrow crack in a glacier, its smooth blue walls leaving only a thin strip of sky. Snow ledges and fallen blocks of ice.",
"Ice shaft": ("A wide round shaft in blue ice, with ladders and plank landings winding up its wall. Ropes, pulleys and iron spikes.", "lanterns on the landings"),
"Wavy ice cave": ("A wide low cave with a roof of smooth blue ice in soft waves, like the sea seen from below. Trapped air bubbles and low mounds of snow.", "a blue glow through the ice"),
"Icicle hall": ("A high ice cave where icicles as long as spears hang in hundreds, some grown down into thick pillars. Frozen puddles and broken icicles.", "a pale blue glow in the ice"),
"Raiders' ice larder": ("A straight tunnel in blue ice, square shelves sawn into its walls, full of hams, salted fish and small barrels. Meat hooks and wooden crates.", "an oil lamp on a shelf"),
"Forest under the ice": ("A wide cave melted around an old fir forest, the frozen trees holding up its roof of ice like pillars. Frosted ferns, bare roots and mossy stones.", "a soft green glow through the ice"),
"Glacier river": ("A round tunnel of blue ice with a fast grey river rushing through it, pebbles frozen into its walls. Drifting lumps of ice and wet boulders.", "a faint blue glow in the ice"),
"Raiders' ice camp": ("An ice cave with pointed hide tents and lines of drying socks. Rolled furs, painted shields and an iron cooking pot.", "small oil lamps on ledges of ice"),
"Frost needle cave": ("A small round cave, every wall covered with white frost needles as long as swords. Frozen drips and glittering crystals.", "a cold white glow from the frost"),
"Frozen longship": ("A vast wall of clear ice with a whole old wooden longship frozen into it, its dragon head and painted shields still bright. Trapped oars and a torn sail.", "a blue glow behind the ship"),
"Lake under the glacier": ("A vast ice cave around a still black lake, blue light falling through the thin ice of its roof. Floating ice and frozen waves of snow.", "blue light through the thin roof"),
}
C = {
"Frozen sack of gold": ("A burst sack in a lump of clear ice, a whole stream of gold coins frozen just as they were pouring out.", "The burst sack lies wet and empty in a puddle with a few bits of ice.", .8),
"Box behind icicles": ("A small locked iron box on a low block of ice, shut in by a ring of thick icicles like the bars of a cage.", "The icicles are broken off short around the low block of ice, and nothing stands on it.", 1.0),
"Woman frozen in ice": ("A dragonkin woman in a traveller's coat, frozen up to her neck in a block of clear ice and calling for help.", "She stands dripping and laughing in a puddle, both arms stretched up high.", 1.7),
"Looter in sleeping bag": ("A slim elf man in white furs, sitting in a thick fur sleeping bag and greedily counting a heap of silver cups.", "He sits laced up to his chin in the sleeping bag like a caterpillar, sour, his roped hands sticking out at the top.", None),
"Frost crystal": ("One giant snowflake of glowing, glittering blue crystal, standing upright in a lump of ice.", "Only a short blue stump is left in the lump of ice.", 1.7),
"Row of frozen geese": ("A dozen white geese, frozen stiff and covered with frost, standing in a straight row on a long wooden board like soldiers.", "The long board is bare except for a few white feathers.", .6),
"Raider knitting with gold": ("A big bearded man in raider's furs, sitting on a block of ice and knitting a sock out of shining gold thread, his tongue between his teeth.", "He knits happily on at a sock of soft grey wool. The gold thread is gone.", None),
"Little snow house": ("A small round house of snow blocks, an oil lamp and a heap of thick furs glowing warm in its doorway.", "The snow house is dark inside, its lamp burned out and its furs pressed flat.", 1.3),
"Snow troll in chains": ("A huge shaggy white snow troll, chained by its wrists to a block of ice, furiously trampling a painted round shield to pieces.", "The snow troll stands free, broken chains on its wrists, beating its chest and grinning.", 1.9),
"Cracking ice pillar": ("A thick pillar of ice full of cracks, bursting piece by piece, sharp splinters flying out of it like knives.", "The pillar of ice stands smooth and clear, without a single crack.", 2.2),
"Waking ice warrior": ("A big warrior carved out of blue ice, one rune blazing on his chest. His eyes are lit, and his cracking hand lifts an axe of ice.", "The ice warrior stands stiff with lowered axe, his eyes dull and the rune on his chest dark.", 1.9),
"Snow bear in armour": ("A white bear in leather armour, rearing up and slashing with its claws, a spiked iron collar cutting tightly into its neck.", "The white bear lies on its belly, chin on its paws and neck free, the open collar beside it.", 1.9),
"Wall of ice": ("A thick wall of clear ice between two dark rocks, a dozen broken axes stuck in it.", "The wall of ice has a wide gap in it down to the ground, broken lumps lying beside the two rocks.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman frozen in ice": ("A dragonkin man in a traveller's coat, frozen up to his neck in a block of clear ice and calling for help.", 'He stands dripping and laughing in a puddle, both arms stretched up high.', 1.7),
 "Looter in sleeping bag": ('A graceful elf woman with a long dark plait, in white furs, sitting in a thick fur sleeping bag and greedily counting a heap of silver cups.', 'She sits laced up to her chin in the sleeping bag like a caterpillar, sour, her roped hands sticking out at the top.', None),
}
