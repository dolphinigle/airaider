# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Worm-tracked dunes": "Great dunes of red sand, with the tracks of giant worms winding over them, each as wide as a road. Wind-worn rocks, dry thorn bushes and a lone dead tree.",
"Plain of funnels": "A flat yellow desert plain with dozens of deep round funnels in the sand, old camel bones lying at their edges. Dry grass, a broken wagon wheel and low rocks.",
"Sunken tent camp": "A caravan's camp of bright striped tents, half of them pulled down into the sand up to their tops. Carpets, water jars, camel saddles and leaning tent poles.",
"Rocks full of holes": "Tall red desert rocks bored through by giant worms, with so many round holes that they look like cheese. Heaps of crumbled stone and thorny bushes.",
"Shed worm skin": "The inside of a giant worm's dry, shed skin, as long as a street, like a round hall of thin yellow leather with the light shining through. Rings like ribs, and torn holes.",
"Giant worm tunnel": ("A round tunnel of hard pressed sand, as high as a church, with smooth grooves running around its walls like rings. Side tunnels, loose heaps of sand and broken stones.", "oil lanterns on iron poles"),
"Worm hunters' tower": "One very high wooden tower with a huge iron harpoon on its top, in a yard of coiled ropes and long worm bones. Ladders, winches and barrels.",
"Swallowed mud village": "A small village of mud-brick huts around a huge round hole, where its square has fallen in. Cracked walls, a broken well, clay ovens and palm-leaf awnings.",
"Cool water cave": ("A cool cave of smooth blue rock, with a clear still pool and long white roots hanging from its roof. Round water-worn stones, ferns and clay jars.", "blue glowing moss around the pool"),
"Stone beetle porch": "The porch of a temple half buried in sand, with a row of giant stone beetles between thick sandstone pillars. Carved walls, a sealed stone door and fallen blocks.",
"Great worm pit": "A gigantic round pit with sheer walls of red sand, dark round worm tunnels opening all the way up to its rim. Giant bones, broken wagons and trickling sand.",
"Dead worm's mouth": "The open mouth of a dead giant sandworm, as big as a castle gate, with ring behind ring of long teeth. Its dry, ringed hide half buried in sand, and broken harpoons.",
}
C = {
"Guide in quicksand": ("A woman in a blue desert headscarf, sunk up to her waist in a patch of wet quicksand and waiting patiently under a small sunshade.", "She stands on firm sand beside the wet patch, muddy up to her waist and laughing, the sunshade over her shoulder.", 1.0),
"Robber under a cactus": ("A sly man with a curved dagger, lying in wait, dug into the sand up to his chest, a small cactus tied on his head as a disguise.", "Only his sour face under the crooked cactus looks out of a hard heap of sand.", .7),
"Worm's spat-out ball": ("A chest-high ball of pressed sand, stuck full of bones and shining gold coins.", "Only a low heap of sand and bones is left, without one coin.", .8),
"Scorpion with a box": ("The dry, dead brown shell of a giant scorpion, still holding a small locked box in one of its claws.", "The scorpion's empty claw stands wide open. The box is gone.", 1.1),
"Ring of copper teeth": ("The round jaw of a dead giant worm, standing in the sand like a ring, full of long teeth that shine like polished copper.", "The round jawbone stands there bare, without a single tooth.", 1.4),
"Rack of worm meat": ("A wooden rack hung with long pink strips of sandworm meat, left to dry.", "The wooden rack is bare except for one tough little strip.", 1.3),
"Snake on a water pipe": ("A tall water pipe of gleaming silver, covered with big blue jewels, on a small round table. A sleepy green snake is wound around it.", "Only the green snake is left on the little round table, curled up asleep.", 1.3),
"Dew beetle": ("A black beetle as big as a pony, standing on its head, clear cool water running down its back into a clay bowl.", "The black beetle stands on all six legs, dry and content, beside the empty clay bowl.", 1.1),
"War beetle on its back": ("A war beetle as big as a cart, in spiked iron armour, lying on its back. It snaps its jaws angrily and kicks its six legs in the air.", "The war beetle lies on its back and sulks, its six legs tied together with rope in one neat bundle.", 1.1),
"Leaping sandworms": ("Three sandworms as thick as tree trunks, bursting up out of the sand one behind the other and leaping in high arcs with open jaws full of teeth.", "Only three flat heaps of sand are left.", 1.9),
"Camel with bells": ("A caravan camel hung all over with jingling brass bells. The sand beside it bulges, and a giant worm's toothed mouth rises out of it.", "The camel chews happily, all its brass bells stuffed. The sand beside it is flat.", 1.5),
"Jaws in the sand": ("A low round crater of sand, two giant curved black jaws shooting up out of its middle and snapping shut.", "The crater is filled up to its rim with smooth sand. The jaws are gone.", 1.1),
"Sandworm across the way": ("The thick, ringed body of a giant sandworm lying there like a wall, both its ends deep in the sand.", "The worm is gone. Two heaps of sand are left where its ends were, with an open way between them.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Guide in quicksand": ('A broad-shouldered man with a short black beard, in a blue desert headscarf and loose linen shirt, sunk up to his waist in a patch of wet quicksand and waiting patiently under a small sunshade.', 'A broad-shouldered man with a short black beard, in a blue desert headscarf, stands on firm sand beside a wet patch, muddy up to his waist and laughing, a small sunshade over his shoulder.', 1.0),
 "Robber under a cactus": ('A sly, beautiful woman with dark curls and a brown tunic, holding a curved dagger, lying in wait, dug into the sand up to her chest, a small cactus tied on her head as a disguise.', 'Only the sour face of a beautiful woman with dark curls, under a crooked little cactus, looks out of a hard heap of sand.', 0.7),
}
