# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Black pine road": "A straight dirt road between two walls of tall black pines, with iron lanterns on posts along its edge. Bare roots, thorny bushes and dead branches.",
"Woodcutters' clearing": "A wide clearing among black pines, full of tree stumps. Stacks of black logs, a small open tool shed, saws and a chopping block with an axe.",
"Black stream": "A stream of dark water winding between mossy rocks under black pines. A small black iron bridge crosses it, iron bats sitting along its railing.",
"Wolf rocks": "Grey boulders piled up as high as a tower among black pines, with deep claw marks on them and a dark den below. Gnawed bones and tufts of grey fur.",
"Hunting towers": "Three wooden lookout huts on high stilts between black pines, with long ladders and red flags. Dark shingle roofs, narrow windows and hanging hunting horns.",
"Lodge yard": "The front of a big hunting lodge of black timber, with antlers over every window and two stone wolves at the door. Iron lanterns and a hitching rail.",
"Wolf kennels": "A long stone shed with a row of iron-barred kennels, each big enough for a bear, with straw and gnawed bones inside. Heavy chains and iron water troughs.",
"Lodge smokehouse": ("A narrow, high brick room black with soot, with hams and whole deer hanging in rows above glowing ash pits. Iron hooks, long poles and stacked firewood.", "the glowing ash pits"),
"Hunters' weapon room": ("A low timber room with crossbows, boar spears and nets covering its walls, and a row of muddy leather boots. Racks of bolts and a workbench.", "an iron lamp over the workbench"),
"Trophy room": ("A high room panelled in dark wood, with hundreds of stuffed heads on its walls, from small deer up to a dragon. Leather armchairs and glass cases.", "red candles in brass wall holders"),
"Antler hall": ("A long hall built of dark logs, with chandeliers made of antlers, a feast table and a stone fireplace as big as a cart. High-backed chairs and red banners.", "the great fire and the chandeliers"),
"Hunt master's bedroom": ("A rich bedroom of dark wood with a carved black coffin where the bed should be, on a heap of furs between two giant stuffed bears. Dark red curtains.", "tall red candles around the coffin"),
}
C = {
"Golden wolf collars": ("A wooden post hung with six heavy wolf collars of pure gold, a chain and a small lock through all of them.", "The wooden post is bare, with only the loose chain hanging from it.", 1.1),
"Box in the roots": ("A small iron box held tight between the thick roots of an old tree stump.", "The roots of the old stump are broken apart, with an empty hole where the box was.", .7),
"Sorry werewolf": ("A big grey-furred werewolf in a torn shirt and trousers, sitting on a log with drooping ears, ashamed, chicken feathers all around him.", "The werewolf sits up straight on the log with pricked ears, a toothy smile and a travel bag on his back.", None),
"Vampires' huntress": ("A cold elf woman in a red hunting coat, bite marks on her neck, sitting on a crate and polishing a round brass horn as big as a wheel.", "She sits on the crate with a sour face, the brass horn jammed tightly around her arms and her wrists roped together.", None),
"Bleeding pine": ("The tall broken trunk of a black pine, glowing red resin hanging from it in big drops like rubies.", "The broken pine trunk is pale and dry, with a few clean cuts in its bark and no resin left.", 2.0),
"Rack of furs": ("A wooden rack hung with thick wolf, fox and bear furs.", "The wooden rack is bare, with nothing on it.", 1.1),
"Monster book": ("A fat furry book with yellow eyes, sharp teeth, golden corners and a big ruby on its cover, growling on a chained reading stand.", "The reading stand is empty, with the open chain hanging from it.", 1.0),
"Hunters' stew": ("A black iron pot of thick deer stew steaming over a small fire, with a ladle and wooden bowls beside it.", "The pot is scraped clean over cold ashes, and the wooden bowls are empty.", .8),
"Holy sword in a stump": ("A silver sword with a cross for its handle, stuck deep in a black tree stump, holy white light streaming from its blade.", "The black stump is split down the middle, and the sword and its light are gone.", 1.1),
"Loose log stack": ("A high stack of heavy logs with a torn rope, the logs rolling off it and tumbling down one after the other.", "Three thick new ropes hold the high log stack tightly together.", 1.4),
"Black owl": ("A huge black owl with glowing red eyes on a dead stump, its wings half raised and its beak open to hoot.", "The black owl sleeps on the stump with its head under its wing.", 1.2),
"Chained werewolf": ("A snarling grey werewolf with red eyes, leaping forward on a long chain from an iron post and slashing with its claws.", "The werewolf lies curled up at the foot of the post, its ears flat and its claws tucked in.", 1.4),
"Coach stuck in mud": ("A tall black hunting coach with silver bats on its doors, without horses, sunk up to the axles in a heap of mud.", "The coach stands turned to the side on its muddy wheels, with plenty of room to walk past.", 1.5),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Sorry werewolf": ('A tall, russet-furred werewolf woman in a torn blouse and skirt, sitting on a log with drooping ears, ashamed, chicken feathers all around her.', 'The russet-furred werewolf woman sits up straight on the log with pricked ears, a toothy smile and a travel bag on her back, in a torn blouse and skirt.', None),
 "Vampires' huntress": ('A cold, handsome elf man with long black hair, in a red hunting coat, bite marks on his neck, sitting on a crate and polishing a round brass horn as big as a wheel.', 'The elf man with long black hair sits on the crate in his red coat with a sour face, the brass horn jammed tightly around his arms and his wrists roped together.', None),
}
