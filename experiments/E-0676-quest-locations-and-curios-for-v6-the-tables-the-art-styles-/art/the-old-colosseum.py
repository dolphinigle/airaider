# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Broken outer arches": "A giant curved wall of weathered stone arches, three floors high, a third of it fallen and red flags in the gaps. Toppled columns, ivy and rubble.",
"Grill stalls in arches": "A row of old stone arches turned into food stalls, with smoking iron grills, red awnings and heaps of clean bones. Hanging sausages and beer barrels.",
"Highest stone seats": "The topmost rows of cracked stone seats, furs and beer barrels on them, high above a ruined city. Gnawed bones, dropped mugs and dry weeds.",
"Cage cellar": ("A low brick cellar full of rusty iron cages, sand trickling down in thin streams through the planks above. Chains, straw and water bowls.", "a few smoky torches"),
"Ramp to the sand": ("A steep, vaulted stone ramp leading up to a big wooden trapdoor. Iron rings, old spears in racks and scratched walls.", "bright light around the trapdoor's edges"),
"Spiked fighting pit": "At the bottom of a deep round pit: a high wall of earth and spiked logs bends around it in a half circle, a row of torches far up along its top edge and the night above. Claw marks, broken spears and an iron gate.",
"Old sea battle pool": "A flooded stone hall under broken vaults, two half-sunken old wooden warships in green water. Marble columns, water weeds and floating planks.",
"Chapel of red hands": ("A narrow, dark stone vault covered with red hand prints, around a battered marble statue of a war god. Old helmets, broken swords and dripping wax.", "rows of candles around the statue"),
"Emperors in orc helmets": "A ruined marble staircase lined with statues of emperors, a rusty orc helmet pushed onto every head. Weeds and broken marble railings.",
"Red sand store": ("A vaulted stone store with high hills of red and yellow sand, shovels and wheelbarrows leaning on them. Wooden sieves and buckets on ropes.", "lanterns on the pillars"),
"Orcs' arena": "An old arena ringed with spiked logs and burning iron baskets, below high rows of broken stone seats. Red banners, iron gates and torn awnings.",
"Emperor's broken seat": "A half-round marble balcony with a cracked golden throne, mended with tusks and hides, under a torn purple sail. Fallen bronze eagles and heaps of furs.",
}
C = {
"Sieve of arena sand": ("A big wooden sieve on legs over a heap of red sand, many gold coins shining in it.", "The wooden sieve is empty, the heap of sand under it smooth.", 1.0),
"Box in a giant helmet": ("A giant's old bronze gladiator helmet, a small locked box shut in behind its barred visor.", "The barred visor stands open, and the giant helmet is empty.", .85),
"Gladiator on a chain": ("An orc man in old gladiator's armour, a withered wreath on his head, sitting gloomily on a broken column. One ankle is chained to it.", "He stands on the broken column with both arms in the air, the open chain below him.", 1.7),
"Vain arena champion": ("A muscular man in gilded armour, smiling at his reflection in a tall polished shield. Behind his back he drips green poison onto his sword.", "He kneels before the tall shield, his wrists shackled to its two handles, and stares at his own sour reflection.", None),
"Manticore's tail": ("The dried tail of a manticore, as thick as a tree branch, on an iron stand, its big sting glowing violet like a jewel.", "The dried tail on its stand ends in a clean stump.", 1.6),
"Grill of meat skewers": ("A long iron grill on four legs, a hundred sizzling meat skewers in neat rows over red coals.", "The long grill is bare, over cold grey ashes.", .9),
"Emperor's golden thumb": ("The big marble hand of a statue on a stone block, its thumb of solid gold pointing down.", "The marble hand on its block has only four fingers left.", 1.3),
"Fighter's corner": ("A wooden stool with a bucket of clean water, a big sponge and a stack of white towels.", "The bucket is empty, and used, crumpled towels lie over the stool.", .8),
"Keg of strength potion": ("A small iron-bound keg on a stand, glowing red potion dripping from its tap. Beside it lies a thick iron bar tied into a knot.", "The keg is dark and empty, its tap hanging open. The knotted iron bar still lies beside it.", 1.2),
"Net-throwing machine": ("A wooden machine with two long arms, flinging out a wide net full of iron hooks.", "The machine's two arms hang down, the net in a heap at its foot.", 1.9),
"Matchmaker with a slate": ("An orc woman with a piece of chalk at a big black slate. The giant she has drawn climbs out of it, made of white chalk lines, with a club.", "She grins beside the slate, which shows three little chickens drawn in chalk.", 2.0),
"Clockwork lion": ("A rusty iron lion on four wheels with a big key in its side, lunging and snapping its iron jaws.", "The iron lion stands still, its paw down and its jaws shut, a small empty keyhole in its side.", 1.4),
"Gatekeeper with a scar": ("A burly orc man on a stool before a shut iron-barred gate between two stone posts, proudly pointing at the long scar on his bare chest.", "The barred gate behind him stands wide open, and he salutes from his stool.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Gladiator on a chain": ("An orc woman, tall and athletic with short red hair, in old gladiator's armour with a leather skirt, a withered wreath on her head, sitting gloomily on a broken column. One ankle is chained to it.", "The orc woman in old gladiator's armour and a withered wreath stands on a broken column with both arms in the air, the open chain below her.", 1.7),
 "Vain arena champion": ('A muscular human woman, beautiful with long golden curls, in gilded armour, smiling at her reflection in a tall polished shield. Behind her back she drips green poison onto her sword.', 'The human woman in gilded armour kneels before a tall polished shield, her wrists shackled to its two handles, and stares at her own sour reflection.', None),
}
