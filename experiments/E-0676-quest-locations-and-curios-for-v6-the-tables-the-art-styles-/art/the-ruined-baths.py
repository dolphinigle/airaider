# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Broken water bridge": "The high broken stone arches of an old water bridge crossing a dry valley, small lanterns burning on every pillar. Fallen blocks, thorn bushes and dry grass.",
"Fallen bath gate": "Half of a huge white marble arch between fallen columns, a string of coloured lamps hung across the gap. Carved blocks, weeds and a rolled rug.",
"Headless statue corridor": ("A long marble corridor of white statues without heads, dressed in bright scarves, necklaces and hats. Cracked arches and low stalls of trinkets.", "coloured glass lamps between the statues"),
"Rug-filled bathhouse": ("A long marble bath hall with tall windows, its big square pool empty of water and full of rugs, cushions and low tables. Brass trays and teapots.", "brass lamps standing in the pool"),
"Lamp sellers' steam room": ("A small round steam room of worn red tiles, with hundreds of coloured glass lamps hanging under its dome. Marble benches and little stalls.", "the hundreds of coloured lamps"),
"Sea picture court": "An open court of ruined marble walls, the high back wall one great picture of coloured stones: ships, waves and dolphins. Broken columns and dry basins.",
"Fig tree hall": "A roofless marble hall where big fig trees have broken up through the wall niches, their grey roots hugging the stone. Cracked statues and fallen blocks.",
"Low brick pillar cellar": ("A low, sooty space below old baths, a forest of short brick pillars. Smugglers' crates and sacks are hidden between them.", "smugglers' lamps burning far back"),
"Carpet roll store": ("A tall marble changing room, its hundred clothes niches stuffed with rolled carpets in red and blue up to the roof. Ladders and marble benches.", "brass lamps on the marble benches"),
"Cracked blue dome": "A round marble hall under a dome of blue and gold tiles, a big crack letting in a bright strip of sky and hanging ivy. Fallen tiles and slim columns.",
"Great empty pool": "The bottom of a gigantic round marble pool, empty of water, with steps rising all around it like an arena and lamps burning on each one. Cushions and dry stone fountains.",
"Marble sea god": ("A ruined marble hall with a colossal white sea god lying over a dry fountain, silk cushions heaped in his lap as a throne. Giant stone shells and a broken trident.", "lamps hung in the statue's beard"),
}
C = {
"Statue full of coins": ("A hollow marble statue of a wrestler without a head, gold coins heaped up in the hole of his neck.", "The marble wrestler stands there with a round hole in his belly and nothing inside him.", 1.1),
"Snake in a basket": ("A green snake in a wide open basket, coiled tightly around a small locked box and flicking its tongue.", "The green snake lies asleep in the basket, and the box is gone.", .5),
"Man in a towel": ("A muscular wolfkin man with nothing on but a big white towel around his hips, very embarrassed, holding it tight.", "He stands there beaming in a coat and trousers made of red carpet, the towel over his shoulder.", None),
"Assassin painting daggers": ("An elf woman in black silk with a cloth over her mouth, sitting on a cushion and painting green poison onto small daggers.", "She sits on the cushion with a furious look, roped from her shoulders to her knees, wrists too, with green paint on her nose.", None),
"Fish of golden tiles": ("A tall piece of broken wall standing on its edge, with a big fish on it made of tiny golden tiles.", "Only the grey outline of the fish is left on the piece of wall, without one golden tile.", 1.2),
"Carpets in a fountain": ("A dry round marble fountain with a dozen rolled carpets standing upright in it, like umbrellas in a stand.", "The dry fountain is empty except for one small, moth-eaten rug.", 1.2),
"Ghost emperor in a bathtub": ("The pale blue, see-through ghost of an emperor, sitting shivering in a dry marble bathtub and holding out a heavy golden crown set with jewels.", "The ghost emperor leans back in the tub with closed eyes and a happy smile, and there is no crown on his head.", .9),
"Rack of hot towels": ("A tall brass rack over a small stove, full of rolled white towels that steam, bunches of herbs between them.", "The brass rack is empty and the stove is cold, with a heap of used towels beside it.", 1.2),
"Poisoned knives": ("A wooden weapon stand with twelve curved knives and two spiked helmets, fresh green poison dripping from every blade.", "The twelve knives hang on the stand under the helmets, dry, blunt and full of notches.", 1.1),
"Steaming stone lid": ("A low round well with a stone lid full of holes, scalding white steam shooting out of every hole.", "Every hole in the well's stone lid is closed with a lump of clay, and there is no more steam.", 1.0),
"Guards in a carpet": ("A sly catfolk man in a gold waistcoat, unrolling a big carpet. Two catfolk men in guards' armour tumble out of it with drawn sabres.", "The carpet is rolled up tight and tied with rope, four boots stick out at its end, and the seller bows beside it.", None),
"Attacking carpet": ("A striped carpet rearing up like a cobra, whipping its fringed end forward.", "The striped carpet stands there as a tight, quiet roll, with a cord tied around it.", 1.4),
"Curtain of hot lamps": ("Hundreds of burning brass lamps hanging on long chains from a beam between two marble columns, a dense, glowing curtain.", "The lamps hang high up under the beam between the two columns, and the way below them is free.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a towel": ('A strong, fit wolfkin woman in a short top and a skirt, both wrapped from big white towels, very embarrassed, holding them tight.', 'A strong, fit wolfkin woman stands beaming in a coat and trousers made of red carpet, a white towel over her shoulder.', None),
 "Assassin painting daggers": ('A lean elf man with a long silver ponytail, in black silk with a cloth over his mouth, sitting on a cushion and painting green poison onto small daggers.', 'A lean elf man with a long silver ponytail, in black silk with a cloth over his mouth, sits on a cushion with a furious look, roped from his shoulders to his knees, wrists too, with green paint on his nose.', None),
}
