# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of the black plain": "A cracked yellow plain with small pools of black tar, a long line of boots and hats stuck fast in them. Dry thorn bushes and old bones.",
"Bubbling tar field": "A flat dry plain full of round black tar pools with fat, shining bubbles rising in them. Crusted rims, cracked earth and dead grass.",
"Standing mammoth bones": "A row of whole mammoth skeletons with long curved tusks, standing upright in hard black tar up to their knees. Loose ribs and dry thorn bushes.",
"Tar diggers' huts": "A camp of low huts made of planks and hides, with wooden cranes and buckets over a pool of black tar. Barrels, shovels and tarred ropes.",
"Tar boiling yard": "An open wooden shed with a row of brick ovens and huge smoking kettles, everything in it black with soot. Ladles, barrels, firewood and thick drips of tar.",
"Bone dealer's shed": ("A long wooden shed with giant bones on every shelf and a whole tusked skeleton wired together. Skulls, saws, crates of teeth and a weighing scale.", "oil lamps on the shelves"),
"Burning tar pool": "A wide pool of black tar burning with low red flames, a thick column of black smoke above it. Charred bones, cracked rocks and glowing edges.",
"Sunken wooden fort": "The top of an old wooden fort, its towers leaning in all directions where it has sunk into black tar. Pointed logs, a torn flag and broken ladders.",
"Dripping tar cave": ("A low rock cave with long shining threads of black tar hanging from its roof, and yellow crystals on its walls. Black puddles and rough boulders.", "burning tar in stone bowls"),
"Tarred forest": "A forest of dead trees, every trunk and twig covered in shining black tar. Long black drips, tar puddles and white bird bones.",
"Backbone lake": "A huge lake of smooth black tar, the backbone and ribs of a giant beast crossing it like a bridge. A great horned skull and slow bubbles.",
"Giant tar bubble": "A deep round crater of boiling tar, one shining black bubble in its middle as high as a house. Steam, cracked rock walls and splashes of tar.",
}
C = {
"Stuck money cart": ("A small wooden cart sunk to its axles in a lump of hard black tar, four fat money bags with gold coins at their necks stuck fast on it.", "The cart is still stuck in the tar, with four flat, empty bags on it.", .9),
"Tar puppet with box": ("A clumsy puppet of sticks and shining black tar, sitting on the ground with a small wooden box on its sticky knees.", "The tar puppet sits there with nothing on its knees.", .7),
"Mammoth hunter": ("A woman in hide armour, sitting lonely on a heap of mammoth bones, a big spear across her knees, waving for company.", "She sits on the bones and laughs, the spear over her shoulder, her travel bag packed.", 1.1),
"Bone faker": ("A sly orc woman kneeling beside an open tub of tar, gluing goat horns onto a horse's skull with a tar brush.", "She stands with both feet stuck in the tub of tar, her hands roped together and her face sour.", None),
"Black mammoth tusk": ("A mammoth's skull with one huge curved tusk, black and shiny as glass, golden light glowing inside it.", "The mammoth's skull stands there with an empty round hole where its tusk was.", 1.3),
"Basket of tar torches": ("An iron basket full of new wooden torches, their heads thick with fresh black tar.", "The iron basket is empty, with a few black drops on its bars.", .9),
"Tar-covered idol": ("A small idol covered in black tar on a stone pedestal, bright gold shining through a scratch.", "The stone pedestal is empty, with black drops of tar around its edge.", 1.3),
"Tar diggers' waffle iron": ("A long waffle iron over a small fire, a high stack of thick brown waffles on a plate beside it.", "The waffle iron lies open over cold ashes, and the plate is empty.", .6),
"Tar slime in feathers": ("A wooden cart of white goose feathers, tipping over onto a big black tar slime with angry eyes, which already sticks fast in them.", "The cart is empty. Beside it lies a big ball of white feathers with two sad eyes.", 1.3),
"Burning tar mound": ("A burning mound of black tar as high as a person's chest, a rain of flaming drops splashing out of it.", "The mound of tar is black, hard and cold, with one last thin thread of smoke.", 1.1),
"Laughing hyena": ("A spotted hyena on top of a giant skull, howling with laughter. Black tar slimes creep up to it from all sides.", "The hyena lies flat on the skull with its mouth shut and its ears back. The tar slimes are gone.", 1.3),
"Tar barrel with eyes": ("An open barrel of bubbling black tar with two yellow eyes, a long sticky arm of tar striking out of it.", "The lid sits tightly on the barrel, with a few black drops around its edge.", 1.1),
"Ribs full of tar": ("A row of giant white ribs standing upright, the gaps between them filled with hard black tar.", "The hard tar has a wide hole in it between two ribs, big enough to walk through.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Mammoth hunter": ('A rugged man with long blond hair and a short beard, in hide armour, sitting lonely on a heap of mammoth bones, a big spear across his knees, waving for company.', 'A rugged man with long blond hair and a short beard, in hide armour, sits on a heap of mammoth bones and laughs, a big spear over his shoulder, his travel bag packed.', 1.1),
 "Bone faker": ("A sly orc man with a black topknot, in a patched waistcoat and trousers, kneeling beside an open tub of tar, gluing goat horns onto a horse's skull with a tar brush.", 'An orc man with a black topknot, in a patched waistcoat and trousers, stands with both feet stuck in an open tub of tar, his hands roped together and his face sour.', None),
}
