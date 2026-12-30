# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Carved auction house front": "A huge round house of dark carved wood with a wide double door and long red banners. Two big wooden cats holding hammers sit beside the door, under brass lamps.",
"Walled crane yard": "A yard with very high mud-brick walls and an iron gate, a wooden crane lifting a giant stone head from a wagon. Crates, ropes and rolled rugs.",
"Guests' weapon cloakroom": ("A hall panelled in carved wood with rows of racks, where swords, axes and staffs hang with little blank tags. A polished counter and brass hooks.", "pierced brass lamps"),
"Packing cellar": ("A low brick cellar full of open wooden crates and hills of straw, with vases, clocks and stone lions half wrapped in paper. Ropes and handcarts.", "lanterns hanging from the beams"),
"Round corridor of doors": ("A curved corridor of dark polished wood that bends out of sight, with a row of small carved doors with brass handles.", "a brass lamp beside each door"),
"Viewing room": ("A high white room where golden masks, painted vases and strange bones stand on pedestals behind thick red ropes. Glass cases and silk curtains.", "small bright lamps above the pedestals"),
"Picture menders' workshop": ("A wooden workshop under a slanted skylight, with stacks of old golden picture frames, a broken marble horse and pots of paint. Easels and jars of brushes.", "tall work lamps beside the easels"),
"Secret bidders' balcony": ("A dark upper balcony with little booths behind carved wooden screens, light falling through their holes in patterns. Silk cushions and low stools in the booths.", "warm light through the carved screens"),
"Room of counting frames": ("A tall office of grey stone with giant wooden counting frames on its walls, their coloured beads as big as melons, above rows of desks. Scales and stacks of coins.", "a green lamp on every desk"),
"Vault with nine locks": ("A bare stone room with a huge round iron vault door, covered with nine different locks of brass, silver and gold. Thick rivets and iron bars.", "two caged lamps"),
"Hall of unsold things": ("A giant dusty wooden store full of things nobody wanted: a stuffed whale, a carousel, a whole ship and a stone giant's foot. Dust sheets and cobwebs.", "a few lanterns on long chains"),
"Golden auction stage": ("A great round hall of carved wood, rings of rich rugs, cushions and low tables rising to the roof around a small golden stage. Silk banners.", "hundreds of hanging brass lamps"),
}
C = {
"Excited auctioneer": ("A catfolk man in a silk coat, raising a golden hammer behind a small desk, his eyes wide with greed. A heap of gold lies ready on the desk.", "He proudly holds up a dirty old boot with both hands, and the gold on his desk is gone.", None),
"Painting with a hiding place": ("A big painting of a fat cat on an easel, one corner of its canvas hanging loose, a small locked box peeping out behind it.", "The canvas hangs down from the frame on the easel, and the space behind it is empty.", 1.3),
"Man holding up a vase": ("A big orc man with shaking arms and a pleading look, holding a huge painted porcelain vase above his head and about to drop it.", "The vase stands safely beside him, and he shakes out his arms with a relieved smile.", 1.5),
"Lady who buys stolen crowns": ("A haughty lady in a silk gown and a huge feathered hat, a grown woman on a velvet stool. She holds a bidding paddle, three golden crowns in her lap.", "She sits with her nose in the air and her huge hat crooked, her wrists in irons, the paddle hung around her neck.", None),
"Dragon wing on a stand": ("The red leather wing of a dragon, spread out on a wooden stand like a sail.", "Only the long bare bones of the wing are left on the wooden stand.", 1.9),
"Crate of brass pots": ("A big open wooden crate, shining brass pots, jugs and pans sticking out of its straw.", "There is nothing in the crate but straw and one pot with a hole in it.", .75),
"Necklace among bells": ("A sparkling diamond necklace on a headless bust of black velvet, red threads with tiny bells stretched all around it between four posts.", "The black velvet bust is bare, and the threads and bells still hang around it.", 1.0),
"Trolley for fainting bidders": ("A white trolley on wheels with little medicine bottles, cold drinks, pillows and rolled bandages.", "The white trolley is empty except for a few used cups and a crumpled pillow.", .8),
"Guard with monkey's paw": ("A catfolk man in a guard's armour and silks, stuck fast on legs of solid gold, furiously shaking a dried monkey's paw in his fist.", "He sleeps standing up on his golden legs, his sword and the closed monkey's paw on the ground.", None),
"Cracked cursed urn": ("A tall black urn with a crack down its side, howling purple ghosts with sharp teeth streaming out of it.", "The black urn stands there quietly, a thin line of gold where the crack was, and not one ghost is left.", 1.2),
"Usher rubbing a lamp": ("A strict catfolk woman in a black tailcoat, rubbing an old brass lamp. A huge genie with two sabres already rises out of it in blue smoke.", "The lamp stands on its cushion with a little smoke at its spout, and she bows deeply beside it.", 1.7),
"Crate with claws": ("A big wooden crate with two round holes, two long, striped, furry arms slashing out of them with sharp claws.", "The two striped paws hang down limply out of the holes of the crate, their claws drawn in.", 1.2, "figure"),
"Stuck revolving door": ("A carved revolving door in a round wooden frame, a stuffed giraffe jammed tight in it, its long neck sticking out.", "The stuffed giraffe stands beside the round frame, and the way through the door is free.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man holding up a vase": ('A tall, strong orc woman with a long black braid, a sleeveless red tunic and trousers, shaking arms and a pleading look, holding a huge painted porcelain vase above her head and about to drop it.', 'An orc woman with a long black braid and a red tunic shakes out her arms with a relieved smile, the huge painted porcelain vase standing safely beside her.', 1.5),
 "Lady who buys stolen crowns": ('A haughty, handsome lord with a trim brown moustache, in a silk coat and a huge feathered hat, sitting on a velvet stool. He holds a bidding paddle, three golden crowns in his lap.', 'A haughty man, a lord with a trim brown moustache, in a silk coat, sits with his nose in the air and his huge feathered hat crooked, his wrists in irons, the bidding paddle hung around his neck.', None),
}
