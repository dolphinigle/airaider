# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Jungle edge": "A wall of giant jungle trees with one dark opening in it, thick green vines hanging across it like ropes. Broad leaves, red flowers and gnarled roots.",
"Wagons in the trees": "A forest road with three merchants' wooden wagons hanging high above it, lifted up into the jungle trees by thick green vines. Dangling crates, torn canvas and giant ferns.",
"Vine cutters' camp": "A round jungle clearing with hammocks on poles, a long workbench and heaps of chopped green vines as high as houses. Saws, axes, a cooking tripod and canvas roofs.",
"Brown jungle river": "A wide brown jungle river with a rope bridge that thick vines have pulled down into the water. Leaning trees, reeds and a stranded dugout boat.",
"Bent watchtower": "A tall wooden watchtower in the jungle, bent over by thick vines until its roof nearly touches the ground. Splintered beams, a dangling ladder and big-leaved bushes.",
"Squeezed trees": "Giant jungle trees squeezed so hard by thick vines that their trunks bulge like strings of sausages. Cracked bark, dripping sap and fallen branches.",
"Vine tunnel": "A long low tunnel woven out of living green vines, with green light falling through the gaps. Curling tendrils, small white flowers and knotted roots.",
"Orchid hollow": "A hollow between mossy rocks where thousands of orchids hang down in purple, white and yellow curtains. Ferns, thin vines and small trickles of water.",
"Strangled stone god": "A stone god as high as a house, sitting in the jungle with thick green vines around his neck, arms and belly. Broken steps, fallen carved blocks and stone fire bowls.",
"Warm waterfall": "A steaming waterfall dropping between giant ferns into a round green pool. Smooth wet rocks, hanging vines and big pink flowers.",
"Cracked jungle fort": "An old stone fort in the grip of green vines as thick as towers, its walls cracked open like a nut. Toppled battlements, a crushed gate and broken cannons.",
"Heart of the vines": "A deep round jungle hollow where thick green vines run together from all sides into one trunk as thick as a tower. Swollen knots, red flowers and strangled trees.",
}
C = {
"Squeezed pay wagon": ("A small iron wagon on four wheels, squeezed by thick green vines until its side has cracked, gold coins sticking out of the crack.", "The side of the iron wagon gapes wide open, with nothing inside.", 1.2),
"Vine fist": ("Thick vines growing out of the ground like a giant green arm, a small iron box held tight in its fist.", "The vines hang open like an empty green hand.", 1.4),
"Man wrapped in vines": ("A big orc man in woodcutter's clothes, standing wrapped in green vines from his boots up to his chin, very annoyed.", "He stands there free and laughing with both fists in the air, torn vines around his boots.", None),
"Druid with stolen saws": ("A wild elf woman in a dress of green leaves, sneakily taking big saws off the hooks of a tall wooden post, two more already under her arm.", "She stands tied to the tall post with thick rope, her hands behind it, and sulks under the hanging saws.", 1.4),
"Beating vine knot": ("A knot of thick green vines as big as a barrel, a heart of shining emerald glowing in its middle.", "The knot of vines is brown and slack, with a hole where the heart was.", .9),
"Cocoa tree": ("A small tree with fat red and yellow cocoa pods growing straight out of its trunk.", "The trunk of the small tree is bare except for two small green pods.", 1.9),
"Snake in a picnic basket": ("A fat green snake lying curled up in an open picnic basket, around a gleaming silver teapot.", "The green snake lies in the basket, curled up around a round grey stone.", .6),
"Rice in bamboo": ("A row of fat green bamboo tubes full of rice and chicken, steaming on an iron rack over a small fire.", "The split bamboo tubes lie empty on the iron rack, over cold ashes.", .7),
"Weed killer pump": ("A brass spray pump with a dead leaf painted on its tank, its yellow mist falling on a monster of green vines, which is already withering.", "The brass pump only drips. A heap of dry brown leaves is all that is left of the vine monster.", 1.4),
"Monkeys with coconuts": ("A short bent palm tree with five brown monkeys in it, hurling a hail of coconuts.", "The five monkeys sit in the palm tree with empty hands, the coconuts in a heap at its foot.", 2.1),
"Listening flowers": ("A bush of pale flowers shaped like ears, all turned the same way. One red flower like a trumpet rises among them, blaring.", "A thick white ball of cotton sticks in every ear flower of the bush and in the red trumpet.", 1.3),
"Rope snare": ("A thin young tree whipping down like a fishing rod, a wide open rope loop at its top snatching low above the ground.", "The thin tree stands still, a heavy log dangling in its rope loop.", 2.0),
"Wall of vines": ("Thick green vines woven tightly like a wall between two leaning trees, twisting like snakes.", "The wall of vines between the two trees has a wide hole in it, their short ends hanging limp.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man wrapped in vines": ("A tall, strong orc woman in woodcutter's clothes, her dark hair in a high ponytail, standing wrapped in green vines from her boots up to her chin, very annoyed.", 'She stands there free and laughing with both fists in the air, torn vines around her boots.', None),
 "Druid with stolen saws": ('A wild elf man with tousled brown hair, in a tunic of green leaves and trousers, sneakily taking big saws off the hooks of a tall wooden post, two more already under his arm.', 'He stands tied to the tall post with thick rope, his hands behind it, and sulks under the hanging saws.', 1.4),
}
