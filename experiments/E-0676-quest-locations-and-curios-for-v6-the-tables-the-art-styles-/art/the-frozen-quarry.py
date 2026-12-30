# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Snowy stepped pit": "A deep snowy quarry pit of grey stone cut into giant steps, with ropes and long ladders running down its far side. Wooden winches, sledges and cut blocks.",
"Crane row": "A row of tall wooden cranes white with frost, a big grey stone block hanging from the rope of each. Treadwheels, coils of rope and snow-covered blocks.",
"Ice slide": "A long steep slide of smooth ice between two log walls, heavy stone sledges waiting at its foot. Iron hooks, log steps and snowy fir trees.",
"Lane of stone blocks": "A narrow lane between high walls of stacked grey stone blocks, thick snow on top of them. Icicles, wooden wedges and a forgotten handcart.",
"Stone saw shed": "A long open wooden shed with saws as long as boats, white stone slabs and a frozen water wheel. Heaps of stone chips, hammers and wedges.",
"Snow hole row": "A high snowdrift with a row of small sleeping holes dug into it, a rag for a door on each. Tin bowls, thin blankets and a cold fireplace.",
"Overseers' warm cabin": ("A cosy log cabin with a glowing iron stove, thick furs on the benches and wet boots hung up to dry. Whips on hooks, a table of sausages and steaming mugs.", "the glowing iron stove"),
"Sawn ice gorge": "A narrow gorge with straight walls of sawn blue ice, so clear that the light shines through them. Long saws, ladders and stacked ice blocks.",
"Frozen pit lake": "A frozen lake at the bottom of a stepped stone quarry, a sunken wooden crane sticking crookedly out of the ice. Trapped barrels, snapped ropes and snowdrifts.",
"Icicle cave": ("A high cave of grey rock, icicles as long as ships' masts hanging from its roof. Frozen puddles, frosted boulders and a broken wooden scaffold.", "lanterns on the scaffold"),
"Quarry master's hall": ("A tall hall cut into white rock, with square stone pillars, bear furs, red banners and a long fire pit. A heavy stone chair, iron-bound chests and drinking horns.", "the flames in the long fire pit"),
"Great stone block": "The bottom of a snowy quarry, with one perfect grey stone block as big as a house standing on log rollers, a hundred ropes around it. Winches, levers and stepped stone walls.",
}
C = {
"Rebel with a plan": ("A wolfkin man in a torn fur coat, broken shackles on his wrists, kneeling at a stone block with a map laid out in pebbles. He waves eagerly for company.", "He stands behind the stone block with a fierce grin, a pickaxe over his shoulder.", 1.0),
"Overseer in a footbath": ("A dragonkin woman in white furs, a whip in her lap, sitting on a stone block with both feet in a wooden tub of steaming water.", "She sits there furious, wound up in rope from shoulders to knees, her hands tied, her feet still in the tub.", None),
"Hollow stone block": ("A grey stone block with a square stone plug in its front, gold coins glittering in the crack around it.", "The plug lies on the ground, and the square hole in the stone block is empty.", .9),
"Box in a boulder": ("A round grey boulder with a deep crack down its middle, a small locked wooden box stuck fast in it.", "The boulder has fallen into two halves, with nothing between them.", 1.0),
"Silver fish in stone": ("A standing slab of grey stone with the skeleton of an ancient fish in it, its bones shining like pure silver.", "Only the hollow shape of a fish is left in the grey slab.", 1.2),
"Sledge of ice blocks": ("A long wooden sledge loaded with clear ice blocks packed in straw.", "The long wooden sledge is empty, with only wet straw on it.", .8),
"Little marble dancer": ("A dancer as long as an arm, finely carved out of white marble, her feet still joined to a rough stone block.", "The rough stone block is bare on top, with two little footprints in it.", 1.2),
"Sauna barrel": ("A giant wooden barrel on its side as a cosy sauna, its round door open on warm benches, white towels and a glowing stove.", "The round door is open on empty benches and wet towels, and the stove is cold.", 1.5),
"Powder under a watchtower": ("A small black wooden watchtower with a slaver's whip flag on a stone block. Six red powder tubes stick in the block, their fuses tied together.", "Smoke rises from a heap of rubble, the roof of the watchtower sitting crookedly on top of it.", 2.0),
"Exploding stone block": ("A big grey stone block stuck with red powder tubes, exploding one after another, sharp stone splinters flying out in a burst.", "The stone block lies there quiet, with only short black stubs left of its fuses.", 1.3),
"Guard with frozen tongue": ("An orc man in a guard's fur coat, his tongue frozen to a brass alarm bell on a post. He leans back with all his weight, about to pull it over.", "He sits beside the silent bell on its post, his tongue out, with a grateful smile.", 1.5),
"Grabbing stone tongs": ("Giant iron tongs hanging from a three-legged wooden frame, snapping shut on their chain, their two claws as big as a person.", "The iron tongs hang still in their frame, closed tightly around a block of stone.", 2.1),
"Fallen crane": ("A big wooden crane, fallen on its side, a high tangle of beams, iron hooks and ropes.", "The wooden crane lies there in two halves, with a wide gap between them.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Rebel with a plan": ('A wolfkin woman in a torn fur coat, broken shackles on her wrists, kneeling at a stone block with a map laid out in pebbles. She waves eagerly for company.', 'A wolfkin woman in a torn fur coat, broken shackles on her wrists, stands behind the stone block with a fierce grin, a pickaxe over her shoulder.', 1.0),
 "Overseer in a footbath": ('A dragonkin man, broad and strong, in white furs, a whip in his lap, sitting on a stone block with both feet in a wooden tub of steaming water.', 'A dragonkin man, broad and strong, in white furs, sits furious on a stone block, wound up in rope from shoulders to knees, his hands tied, his feet still in a wooden tub of steaming water.', None),
}
