# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Muddy cart road": "A muddy cart road with deep wheel ruts, bending away between huge old oaks. Gnarled roots, brambles and toadstools.",
"Robbed coach": "A fine blue coach lying on its side in the ferns at a bend of the forest road, one wheel broken. Leather trunks broken open, with silk dresses and hat boxes spilling out.",
"Ambush gully": "A narrow gully between steep walls of brown earth and hanging roots. Fallen trunks lie across it high above, with ropes dangling from them.",
"Forest stream": "A clear stream running between ferns and mossy stones, with one huge fallen oak as a bridge over it. Little waterfalls, foxgloves and leaning birches.",
"Shooting glade": "A long grassy clearing with a row of round straw targets on wooden stands, all of them full of arrows. Barrels of spare arrows and a rack of longbows.",
"Hollow oak": "One enormous hollow oak, as wide as a house, with a doorway in its trunk and small lit windows above. Wooden shutters, thick knotted roots and stacked firewood.",
"Tree houses": "A group of wooden huts with bark roofs high up in the oaks, joined by rope bridges. Long ladders down to the ground, and baskets on ropes.",
"Treetop platform": "A broad platform of rough planks high in the crowns of the oaks, among thick branches and swaying rope bridges. A rope railing, a brass alarm bell and quivers of arrows.",
"Robbers' camp": "A round clearing with patched canvas tents, log benches and a big fire pit ringed with stones. Stolen flags hanging from the trees, a black cooking pot and heaps of sacks.",
"Root cellar": ("A low earth cellar under a giant oak, its thick roots holding up the roof. Stolen barrels, velvet armchairs, a carved wardrobe and silver candlesticks.", "a lantern hanging from a root"),
"Lantern oak": "An ancient oak with hundreds of stolen lanterns glowing in its branches, brass, iron and coloured glass. Under it a long feast table with roast boar and wine jugs, and a throne cut from a stump.",
"Robber chief's tree hall": ("A round wooden hall built around the trunk of a living oak, its branches for rafters. Stolen crystal chandeliers, rich carpets, tall golden mirrors and velvet curtains.", "the candles of the chandeliers"),
}
C = {
"Treasure chest": ("A big oak treasure chest with iron bands and a heavy lock, so full that gold coins shine through the gap under its lid.", "The lid stands wide open, and the chest is empty down to its bare boards.", .7),
"Box in a birdhouse": ("A big wooden birdhouse on a tall pole, the corner of a small iron box sticking out of its round hole.", "The birdhouse stands on its pole without a roof, its round hole empty. The little roof lies on the ground.", 2.1),
"Noble outlaw": ("A handsome elf man in a nobleman's torn green velvet jacket, sitting alone and gloomy on a log with a longbow across his knees.", "He stands at the log with a bright smile, one hand on his heart, the bow over his shoulder.", None),
"Hare poacher": ("A sly, thin man in a hat of rabbit fur, sitting on the bench of open wooden stocks and tying stolen hares into a bundle.", "He sits on the bench with a sour face, his ankles and wrists locked in the stocks, the bundle of hares beside him.", None),
"Giant truffle": ("A knobbly black truffle as big as a barrel, half dug out of a mound of earth, sparkling all over with veins of gold.", "Only the mound of earth is left, with a big empty hole in it and a few black crumbs.", .8),
"Meat smoker": ("A tall wooden rack hung with hams, sausages and trout, in the smoke of a small smouldering fire.", "The wooden rack is bare, over a heap of cold grey ashes.", 1.3),
"Straw king": ("A straw dummy of the king on a wooden post, in a ragged red cloak, stuck full of arrows. A real golden crown is sewn to its head.", "The straw king still hangs on his post, full of arrows. The crown is gone, and a few straws stick up from his bare head.", 1.3),
"Blackberry bush": ("A round, thorny bush, heavy all over with fat ripe blackberries.", "The bush has only its green leaves left, without a single berry.", 1.0),
"Robber in a snare": ("A robber in a patched hood, hanging upside down by one foot from the rope snare of a bent birch tree. His bow and arrows have fallen on the ground.", "He hangs there wound up in rope from shoulders to knees like a ham, his bow broken in two below him.", 1.9),
"Leaves full of traps": ("A long drift of autumn leaves with a dozen iron foot traps in it, their sharp teeth snapping shut one after another, the leaves flying up.", "A dozen iron foot traps lie there snapped shut, the leaves swept into a heap beside them.", .3),
"Woman swinging red lantern": ("A robber woman in a torn old coat, standing on a barrel and shouting. She swings a big glowing red lantern high above her head and waves the gang closer with her other arm.", "She sits yawning on the barrel, wrapped up in her coat, the lantern dark at her feet.", 2.0),
"Crook from hollow oak": ("The hollow trunk of a dead oak with a dark knothole low down. A long shepherd's crook darts out of the hole, its hook snatching at ankles.", "A big stone fills the knothole of the hollow trunk, and the crook lies on the ground.", 1.6),
"Staff fighter on log": ("A huge laughing man standing with his legs apart on a narrow log bridge between two thick posts, a long wooden staff held crosswise in both fists.", "The log bridge between its posts is free. The huge man sits beside it, laughing and rubbing a bump on his head.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Noble outlaw": ("A beautiful elf woman with a long auburn braid, in a noblewoman's torn green velvet jacket and riding trousers, sitting alone and gloomy on a log with a longbow across her knees.", 'She stands at the log in her torn green velvet jacket with a bright smile, one hand on her heart, the bow over her shoulder.', None),
 "Hare poacher": ('A sly, pretty woman with messy blonde hair under a hat of rabbit fur, in a brown bodice and patched skirt, sitting on the bench of open wooden stocks and tying stolen hares into a bundle.', 'She sits on the bench in her hat of rabbit fur with a sour face, her ankles and wrists locked in the wooden stocks, the bundle of hares beside her.', None),
}
