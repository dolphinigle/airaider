# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Alchemist's front yard": "The front of a crooked brick house with a dozen chimneys, each one smoking in another colour. Round windows, copper pipes on the walls, barrels and broken flasks.",
"Glass pipe corridor": ("A narrow corridor with glass pipes all along its brick walls, red, blue and yellow liquids bubbling through them. Brass taps, dials and round glass bulbs.", "the glowing liquids in the pipes"),
"Wrecked laboratory": ("A large vaulted stone laboratory with long tables of flasks and burners, half of it smashed and dripping with bright slime. Tipped shelves, copper coils and broken glass.", "the small blue flames of the burners"),
"Potion cellar": ("A low brick cellar with racks of round potion bottles up to its roof, glowing in all colours. Corks, wax seals and small wooden barrels.", "the glowing bottles"),
"Row of smashed tanks": ("A long iron hall with two rows of glass tanks as high as trees, all broken, with bright slime hanging from their rims. Brass pipes, iron ladders and broken glass.", "iron lamps over the tanks"),
"Alchemist's furnace room": ("A brick room with a giant egg-shaped oven, blue fire burning behind its round windows. Leather bellows, coal heaps, long tongs and clay melting pots.", "the blue fire in the oven"),
"Herb loft": ("A wooden loft under a steep roof, with hundreds of bunches of dried herbs and strange roots hanging in rows. Baskets, a ladder and a big stone mortar.", "a lantern hanging from a beam"),
"Ice room": ("A cold room with walls of stacked ice blocks and frosted shelves of blue bottles. Icicles, a thick iron door and tongs on hooks.", "pale blue lamps"),
"Slime stables": ("A long stone room of glass pens like small horse stables, each smeared with slime in another colour. Buckets, mops, feeding troughs and iron doors.", "lamps between the glass pens"),
"Alchemist's study": ("A round study with high bookshelves and huge blackboards covered with chalk drawings of slimes. A cluttered desk, skulls, glass globes and a leather armchair.", "a green desk lamp"),
"Great copper still": ("A hall as high as a church around a gigantic copper still, its pipes winding through iron galleries on every floor. Brass dials, big valves and spiral stairs.", "the fire under the copper still"),
"Burst giant tank": ("A round iron hall with one enormous burst glass tank, a mountain of bright green slime spilling out of it. Bent iron hoops, snapped pipes and walkways.", "the glow of the slime"),
}
C = {
"Half-golden anvil": ("A heavy iron anvil on a wooden block, one half of it turned into shining gold.", "Only the grey iron half of the anvil is left on the wooden block.", .9),
"Box in slime tank": ("A round glass tank full of thick blue slime on an iron stand, a small locked box at its bottom.", "The glass tank is empty, a little blue slime running down its walls.", 1.3),
"Invisible assistant": ("A white coat, gloves and round glasses with nobody inside them, sitting on a stool as if worn by a person and waving for help.", "A freckled, red-haired man in the white coat sits on the stool, beaming at his own hands.", None),
"Poisoner": ("A dragonkin man in an elegant black coat, sitting at a small table and dripping green poison onto a plate of chocolates with a thin smile.", "He sits at his table with a sour face, his hands bound, a long hose wound around his chest.", None),
"Bowl of silver slime": ("A small, wobbling slime of liquid silver with two big eyes in an iron bowl on a stand, shining like a mirror.", "The iron bowl on its stand is empty, with one silver drop on its edge.", 1.1),
"Shelf of hair tonic": ("A small standing shelf of corked tonic bottles with price tags, long red hair growing down from one that has dripped.", "The shelf is empty, with long red hair still hanging down from its boards.", 1.4),
"Philosopher's stone": ("A glowing red stone in an iron claw on a stand, the tips of the claw already turned to gold.", "The iron claw with its golden tips stands open and empty.", 1.2),
"Rack of healing potions": ("A wooden rack with six round bottles of bright red healing potion, a white heart painted on each.", "All six bottles in the wooden rack are empty.", 1.0),
"Slime in plaster": ("A big green slime with an angry face, half of it already a hard white statue. White plaster pours over it from a tipped barrel.", "The whole slime is a hard white statue with a surprised face, and the barrel is empty.", 1.3),
"Foaming acid barrel": ("A wooden barrel half eaten away by its own green acid, which gushes out in a smoking, hissing stream of foam.", "The half-eaten barrel is full of a hard grey crust, and nothing flows out of it.", .9),
"Slime machine": ("A brass machine with a funnel and a turning wheel, pushing one small green slime after another out of its pipe.", "The wheel of the brass machine has fallen off, and nothing comes out of the pipe.", 1.6),
"Rabbit with wolf's teeth": ("A fluffy white rabbit as big as a pony, snapping with the wide, sharp-toothed jaws of a wolf.", "The white rabbit lies there with its mouth shut and its ears hanging down, fluffy and harmless.", 1.0),
"Door with coloured pipes": ("An iron door in a heavy iron frame, locked by glass pipes full of red, blue and yellow liquid that run all over it.", "The iron door stands wide open in its frame, its glass pipes broken and empty.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Invisible assistant": ("A woman's white coat, gloves and round glasses with nobody inside them, sitting on a stool as if worn by a person and waving for help.", 'A beautiful dark-skinned woman with long black curls, in a white coat and round glasses, sits on a stool, beaming at her own hands.', None),
 "Poisoner": ('A dragonkin woman in an elegant black dress with long sleeves, sitting at a small table and dripping green poison onto a plate of chocolates with a thin smile.', 'A dragonkin woman in an elegant black dress sits at her table with a sour face, her hands bound, a long leather hose wound around her chest.', None),
}
