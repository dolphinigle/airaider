# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Silk-covered path": "A forest path between tall dark firs, every branch wrapped in white spider silk as if snow had fallen. Red toadstools, fallen branches and an old wooden fence.",
"Sail webs": "Huge old oaks with round spider webs as big as ships' sails stretched from trunk to trunk. Gnarled roots, brambles and dead leaves caught in the threads.",
"Cocoon tree": "A forest clearing around one giant bare tree, with white silk cocoons hanging from its branches like fruit. Thick grey roots, pale grass and a ring of dark firs.",
"Webbed forest pond": "A small round forest pond, its reeds and low alder trees tied together by webs full of shining drops of water. Water lilies and a fallen trunk.",
"Field of wrapped bushes": "A wide clearing full of round bushes, each wrapped up in white spider silk, like a flock of giant sheep. Dark firs, tree stumps and loose threads of silk.",
"Webbed log huts": "Three woodcutters' log huts wrapped in white spider webs from their chimneys down to their doors. Stacked logs, a chopping block and a two-man saw.",
"Weavers' glade": "A wide forest glade with tall wooden looms, and long silk cloths in many colours hanging between the trees. Baskets of thread, dye tubs and spinning wheels.",
"Bank of burrows": "A steep bank of brown earth full of round holes, each closed with a little door of white silk. Tangled roots and small gnawed bones.",
"Wrapped watchtower": "A ruined stone watchtower among dark firs, wound in so much white spider silk that it looks like a giant cocoon. Broken battlements, arrow slits and fallen stones.",
"Silk bridge gully": "A deep green gully in a forest, spanned from edge to edge by walkways of white spider silk as wide as roads. Ferns, mossy rocks and leaning trees.",
"Great spider nest": "A gigantic funnel of white spider silk between the oldest trees of a forest, leading down into one round black hole. Thick silk ropes, small cocoons and twisted roots.",
"Hall under the webs": "A ring of giant tree trunks like a round hall, under a roof of webs so thick that only grey light comes through. Hanging cocoons, silk curtains and knotted roots.",
}
C = {
"Huntress in a cocoon": ("A white silk cocoon standing upright like a huge egg, the angry face of an elf woman in a green hunter's hat looking out of it.", "She stands laughing in the torn halves of the cocoon, her bow over her shoulder.", 1.15),
"Signpost swindler": ("A sly catfolk woman in a white silk cape, twisting a wooden signpost with two blank arrow boards the wrong way round, a finger on her smiling lips.", "She hugs the signpost with both arms, her wrists roped together on its other side, her cheek against the wood, looking sour.", 1.3),
"Coins in a web": ("A round spider web between two thin dead trees, with dozens of gold coins sticking in it like flies.", "The web hangs torn between the two dead trees, without a single coin in it.", 1.7),
"Webbed luggage": ("A pile of leather suitcases and hat boxes under thick white webs, a small iron box in the middle of it.", "The webs are slit open, and the suitcases lie apart. The iron box is gone.", .9),
"Ball of spider silk": ("A ball of shining silver spider silk, as high as a person's chest, on a broad tree stump.", "The tree stump is bare, with one silver thread left on it.", 1.1),
"Handcart of chestnuts": ("A small wooden handcart piled high with shining brown chestnuts.", "The wooden handcart is empty except for a few prickly shells.", .8),
"Spider with gold rings": ("A fat, fluffy brown spider as big as a dog, sitting on a mossy rock, with a golden ring on each of its eight legs.", "The fluffy brown spider sits on its rock looking pleased, with eight bare legs.", .9),
"Silk hammock": ("A wide, soft hammock of white spider silk between two wooden posts, with a fat pillow and a thick warm blanket in it.", "The silk hammock hangs crumpled and empty between its posts, the blanket trailing on the ground.", 1.0),
"Fire drake in webs": ("A lean red drake tied down with ropes of white silk, breathing fire at two giant spiders, which shrink back from it.", "The drake stands proud and free among rags of silk. The two spiders lie on their backs with smoking legs.", 1.3),
"Spitting spider": ("A round yellow spider as big as a barrel, spraying green poison to all sides from its jaws.", "The yellow spider sits there cross, its jaws tied shut with white silk and a neat bow.", .8),
"Spider at signal threads": ("A grey spider as big as a dog in a small web between two posts, plucking long tight threads that run up from it like harp strings.", "The long threads hang down loose from the two posts, and the grey spider in its web looks puzzled.", 1.6),
"Praying mantis": ("A green mantis, taller than a person, slashing with both its sickle arms.", "The green mantis stands there with its arms folded and its head bowed, as if praying.", 1.3),
"Webbed forest gate": ("A wooden forest gate between two thick posts, held shut under layers of white web as thick as blankets.", "The wooden gate stands wide open, with a few rags of web on its two posts.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Huntress in a cocoon": ("A white silk cocoon standing upright like a huge egg, the angry, handsome face of an elf man with blond hair and a green hunter's hat looking out of it.", "An athletic elf man with blond hair, in a green hunter's hat and leather jerkin, stands laughing in the torn halves of a white silk cocoon, his bow over his shoulder.", 1.15),
 "Signpost swindler": ('A catfolk man, sly, lean and handsome, in a white silk scarf, dark waistcoat and trousers, twisting a wooden signpost with two blank arrow boards the wrong way round, a finger on his smiling lips.', 'A catfolk man in a white silk scarf, dark waistcoat and trousers hugs a wooden signpost with both arms, his wrists roped together on its other side, his cheek against the wood, looking sour.', 1.3),
}
