# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Rim of the pit": ("The rim of a round pit as wide as a town, a road winding down its rock walls past hundreds of tiny lit doors. Iron railings, winches and hanging chains.", "the tiny lit doors and iron fire baskets"),
"Wall of cell doors": ("A straight high rock wall with iron cell doors in five rows, one above the other, joined by crooked ladders and iron stairs. Barred holes, chains and buckets.", "torches between the cell doors"),
"Howling gallery": ("A gallery of bare rock full of barred holes, a storm blowing out of them that makes chains and rags fly sideways. Bent iron bars and torn blankets.", "swinging iron lanterns"),
"Pit devils' canteen": ("A hot rock hall with a grill as long as a wagon, and three-pointed forks as big as oars on the wall. Iron stools, huge sausages and black kettles.", "the red coals of the grill"),
"Mud cells": ("A cave of brown, bubbling mud, with rows of barred stone cells sunk in it up to their windows. Rusty chains, planks and leaning iron posts.", "dim yellow lanterns on posts"),
"Bottle-shaped cell": ("The bottom of a deep stone cell shaped like a bottle, with smooth round walls and one small hole of light far above. Iron rings, scratch marks and a clay jug.", "light from the small hole above"),
"Broken-open cells": ("A row of rock cells whose iron bars are bent apart like grass, their torn-off iron doors thrown on one big heap. Snapped chains and overturned bunks.", "one torch still burning"),
"Red-hot cells": ("A round cave with an iron stove as big as a house, and cell doors glowing red-hot all around it. Fat stovepipes, coal heaps and shovels.", "the glowing stove and cell doors"),
"Tunnel of spoons": ("A low crooked tunnel dug by hand through brown clay, hundreds of bent spoons stuck in its walls. Bed boards for props, buckets of earth and rag ropes.", "candle stumps on spoons"),
"Chain bridge": ("A long iron bridge hanging on giant chains across the middle of a huge round pit, a red glow deep below it. Rock walls full of cell doors, and iron pillars.", "the red glow from below"),
"Prison master's platform": ("The inside of a huge dark round pit: its curved wall fills the whole picture up to the top edge, row above row of small cell doors lit by red fire. Before it stands a gigantic black desk between thick hanging chains. Key racks and iron horns.", "iron bowls of red fire"),
"Frozen hell": ("A vast black lake frozen hard at the bottom of a pit, with giant chains, doors and horns stuck in walls of blue ice. Long icicles and frozen cages.", "a cold blue glow in the ice"),
}
C = {
"Three-headed dog": ("A huge black dog with three heads in spiked collars, chained to an iron block, lunging and snapping with all its jaws.", "The huge black dog lies fast asleep in front of the iron block, its three heads resting on one another.", 1.5),
"Convict in a hole": ("A dragonkin woman in striped prison clothes, stuck up to her waist in a mound of earth, a bent spoon in one hand, the other stretched out for help.", "She stands laughing on top of the mound of earth, the bent spoon held high like a sword.", 1.0),
"Seller of false keys": ("A sly wolfkin man holding his long coat wide open, dozens of false keys hanging in its lining, a pair of iron shackles at his belt.", "He stands there shackled hand and foot with a sour face, his keys scattered all around him.", None),
"Money bag in chains": ("A leather money bag as tall as a person, wrapped in heavy chains and padlocks, gold shining through a burst seam.", "The empty leather bag hangs limp in its chains, its seam wide open.", 1.0),
"Box with an iron ball": ("A small locked box on a wooden stool, chained like a convict to an iron ball as big as a pumpkin.", "The wooden stool is empty, and the iron ball lies beside it with a loose chain.", .8),
"Basket of devils' horns": ("A tall iron basket full of curved black devils' horns, their tips glowing red.", "Only one small cracked black horn is left in the tall iron basket.", 1.0),
"Pot of hell mustard": ("A big clay pot of bright red mustard, so hot that it smokes, with a row of empty little jars.", "The empty clay pot has a hole burnt through its side, and the little jars are gone.", .9),
"King in golden shackles": ("The skeleton of a king in torn royal robes, sitting on a stone block, its wrists locked in golden shackles with rubies.", "The skeleton sits on its stone block with its free hands folded in its lap, and the golden shackles are gone.", 1.3),
"Parcel from home": ("A big open brown paper parcel on a wooden crate, with sausages, a cake and thick woollen socks in it.", "Only brown paper, string and crumbs are left on the wooden crate.", 1.0),
"Griffin in a cage": ("A proud white griffin in an iron cage, two bitten helmets with devils' horns under its claws, its head turned longingly to the lock.", "The griffin stands in front of the open cage with its wings spread and a horned helmet in its beak, eager for the fight.", 1.7),
"Cage of angry imps": ("A big iron birdcage with five little red imps with horns in it, screaming and hurling burning coals out through the bars.", "The five imps sit side by side on their perch in the cage and sulk, the coals below them black and cold.", 1.7),
"Crying pit devil": ("An ugly red pit devil as big as an ox, with horns and goat legs. He howls over a torn cloth rabbit and rings a big alarm bell.", "He hugs his mended cloth rabbit and smiles blissfully, and the big bell hangs still.", 1.6),
"Imp with a calendar": ("A closed gate of thick red iron bars between two stone posts. A little red imp with horns and a cap stands before it, pointing sternly at a big calendar.", "The red gate stands wide open between its posts, and the imp waves its cap in welcome.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Convict in a hole": ('A dragonkin man in striped prison clothes with rolled-up sleeves, broad-shouldered, stuck up to his waist in a mound of earth, a bent spoon in one hand, the other stretched out for help.', 'A dragonkin man in striped prison clothes stands laughing on top of the mound of earth, the bent spoon held high like a sword.', 1.0),
 "Seller of false keys": ('A sly wolfkin woman in a blouse, laced waistcoat and trousers, holding her long coat wide open, dozens of false keys hanging in its lining, a pair of iron shackles at her belt.', 'A wolfkin woman in a long coat, laced waistcoat and trousers stands shackled hand and foot with a sour face, her keys scattered all around her.', None),
}
