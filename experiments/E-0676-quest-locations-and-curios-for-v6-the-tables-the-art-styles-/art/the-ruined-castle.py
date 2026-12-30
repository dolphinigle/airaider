# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Castle hill": "A grassy hill with a winding cart track, the jagged towers of a ruined stone castle on its top. Broken walls, thorn bushes and fallen blocks in the grass.",
"Broken gatehouse": "A stone castle gate between two round towers, one of them still standing, the other lying in pieces in the dry moat. A crooked drawbridge and rusty chains.",
"Ivy courtyard": "A wide castle courtyard with ivy up to its battlements, crooked stone stairs and one old chestnut tree. A broken wooden gallery, arched doorways and a stone trough.",
"Split tower": "A round stone tower split open from top to bottom, its winding stairs and fireplaces hanging in the open air. Broken floor beams, torn tapestries and heaps of fallen stone.",
"Ruined castle kitchen": ("A round stone kitchen built under one single giant chimney, its walls black with soot. Big bread ovens, rusty spits, cracked pots and a split oak table.", "daylight falling down the giant chimney"),
"Old training ground": "A walled yard with a small wooden practice castle in it, its towers leaning and stuck full of old arrows. Straw dummies, broken lances and weathered fences.",
"Castle orchard": "A walled garden of wild old apple trees, a broken stone tower looking over the wall. Red apples, leaning ladders, baskets and tall weeds.",
"Knights' bedroom": ("A long stone room with a row of broken wooden beds, an old suit of armour tucked up under the blanket in every one. Shields over the beds, chests and candlesticks.", "a candle beside every bed"),
"Ivy chapel": "A small stone chapel with tall empty windows full of ivy, the daylight shining green through the leaves. A mossy altar, broken benches and fallen roof beams.",
"Tower top": "The flat top of a high round stone tower: broken battlements bend around it in a half circle, and behind them only sky and the tips of far hills and woods deep below. A bent flagpole, a rusty signal basket and a trapdoor.",
"Roofless great hall": "A huge stone hall without a roof, with two rows of pointed arches and a long stone table on a platform. Broken high-backed chairs and rags of old banners.",
"Throne at the edge": "A stone throne room broken off in the middle, its throne at the very edge, the long royal carpet hanging down over the drop. Broken pillars, torn curtains and half a vault.",
}
C = {
"Coin soup": ("A black iron kettle bubbling over a fire, full of thin brown broth and shining gold coins. A ladle full of coins sticks out of it.", "Only thin brown broth is left in the kettle, without a single coin.", 1.0),
"Turning dummy with a box": ("A wooden practice dummy turning on a post, a shield on one arm, a small locked box with golden bands on its other hand.", "The wooden dummy holds up its shield, and its other hand is empty.", 1.1),
"Wounded knight": ("A red-haired woman in badly dented knight's armour, sitting pale and weak against a broken stone column.", "She kneels on one knee before the broken column with her sword held upright, smiling and ready.", 1.1),
"False king": ("A smug man in a cloak made of a curtain and a paper crown, sitting like a king on the bench of open wooden stocks, a box of coins on his knees.", "He sits on the bench, wrists and ankles locked in the stocks, the paper crown down over one eye.", None),
"Dragon claw in a wall": ("A dragon's claw as long as a person, gleaming black with veins of glowing gold, stuck deep in a broken block of castle wall.", "The broken block of wall has a deep, dark hole in it, and the claw is gone.", 1.3),
"Tree stump full of walnuts": ("A hollow tree stump filled to its edge with walnuts, a red squirrel on the heap with one in its paws.", "Only a small handful of walnuts is left in the hollow stump.", .7),
"Ghost of a hero": ("The pale blue, see-through ghost of a knight, kneeling and holding out a golden sword set with jewels on both hands.", "The ghost of the knight kneels there with empty hands and a happy smile.", .8),
"Old castle well": ("An old round stone well with a little wooden roof, a bucket of sparkling clear water standing on its edge.", "The bucket lies empty on its side on the edge of the old stone well.", 1.5),
"Skeletons playing cards": ("Two skeleton guards without arms, sitting at a small card table. Their own arm bones and swords lie heaped in the middle as the stake.", "The table is bare. The two skeletons sit there without arms or swords, looking glum.", None),
"Kicking skeleton dancers": ("Four skeletons dancing arm in arm in one row, kicking their bony legs high into the air with wild grins.", "Only a heap of white bones is left, with four grinning skulls on top.", None),
"Skeleton squire": ("A skeleton squire buckling thick black armour onto a skeleton knight twice his size, who already holds a burning sword.", "The black armour lies in pieces around a thin, bare skeleton with a sword that no longer burns. The squire salutes.", 1.9),
"Grabbing ivy": ("A broken stone column wrapped in dark ivy, its long shoots reaching out like arms and slashing with a rusty dagger.", "The ivy lies tightly around its stone column, and the rusty dagger lies on the ground.", 1.7),
"Fallen turret": ("The round top of a stone castle turret with battlements and a small window, fallen down in one piece and lying on its side.", "An opening as big as a door leads right through the walls of the fallen turret.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wounded knight": ("A tall, fair-haired man with a short beard, in badly dented knight's armour, sitting pale and weak against a broken stone column.", "A tall, fair-haired man with a short beard, in knight's armour, kneels on one knee before the broken column with his sword held upright, smiling and ready.", 1.1),
 "False king": ('A smug woman with piled-up auburn curls, in a plain dress, a cloak made of a curtain and a paper crown, sitting like a queen on the bench of open wooden stocks, a box of coins on her knees.', 'A woman with piled-up auburn curls, in a plain dress and a cloak made of a curtain, sits on the bench, wrists and ankles locked in the stocks, the paper crown down over one eye.', None),
}
