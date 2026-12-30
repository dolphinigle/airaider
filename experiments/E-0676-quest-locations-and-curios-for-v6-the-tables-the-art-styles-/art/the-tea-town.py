# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Tea bush terraces": "Rounded rows of green tea bushes climbing a hillside in steps, with the curved roofs of a town above. Low stone walls, big woven baskets and straw hats on poles.",
"Narrow stair street": "A steep, narrow stone stair between old wooden houses, with strings of red lanterns across it. Little balconies, potted plants and open shutters.",
"Tea market": "A small square with cloth awnings and open baskets of tea leaves in every shade of green and brown. A giant brass scale, stacked chests and wooden scoops.",
"Open teahouse": "A three-storey wooden teahouse, open along its whole front, with carved balconies and red lanterns. Low tables on every floor, porcelain pots and painted screens.",
"Firework makers' workshop": ("A long workshop with rows of paper tubes and half-built paper stars hanging from the roof. Jars of coloured powder, coils of fuse and water buckets.", "lanterns behind thick glass"),
"Tea roasting room": ("A hot brick room with a row of wide iron pans set in brick stoves. Flat baskets of drying tea leaves on the walls, bamboo brushes and sacks.", "the fires in the brick stoves"),
"Lantern loft": ("A big dark loft under old roof beams, crammed with glowing paper lanterns in every shape, such as fish, moons and flowers. Bamboo frames and rolls of paper.", "the hundreds of glowing lanterns"),
"Steaming back lane": "A crooked lane between kitchen doors, full of white steam from towers of bamboo steamers. Hanging roast ducks, stacked bowls, firewood and red lanterns.",
"Teapot shop": ("A narrow shop with thousands of small brown clay teapots on shelves up to its ceiling, and a long ladder on wheels. A wooden counter, straw and little cups.", "two paper lanterns on the counter"),
"Roof terrace": "A wooden terrace high above the curved tile roofs of a hillside town. Small trees in pots, washing on bamboo poles and a low bench.",
"Festival stairs": "The great stone stair of a town, as wide as a square, with hundreds of red lanterns and a giant paper dragon hanging above it. Wooden houses, silk banners and little food stalls.",
"Governor's hall": ("A high hall of red pillars with a judge's raised desk, a wall of letter drawers and a golden teapot as big as a hut. Carved ceiling beams and yellow silk banners.", "tall lanterns on the red pillars"),
}
C = {
"Lonely chair bearer": ("A strong wolfkin woman sitting on the front pole of a red sedan chair. She smiles hopefully and points at its empty back poles.", "She stands beside the red sedan chair with a big smile, stretching her arms, a bag on her back.", None),
"Masked assassin": ("A masked man in black eastern clothes on a stool, dripping green poison on long needles. Beside him stands a giant red paper lantern.", "He is stuck in the red lantern. His sour face, unmasked, looks out at the top and his roped hands at the bottom.", 1.2),
"Waving lucky cat": ("A huge fat cat of white porcelain, waving one paw. Gold coins stick out of the slot in its belly.", "The porcelain cat's paw hangs still, and the slot in its belly is dark and empty.", 1.0),
"Cricket fighter": ("A grinning man at a small table with a big black cricket in a tiny bamboo cage. Beside the cage stands a small locked box as the prize.", "He shrugs with empty hands. His cricket lies on its back in the cage, and the box is gone from the table.", None),
"Broken sky-blue vase": ("The big broken half of a porcelain vase on a wooden stand, glowing as blue as the summer sky, with gold glittering in every crack.", "The wooden stand is empty except for a little blue dust.", 1.2),
"Stack of tea chests": ("A tall stack of wooden tea chests painted with flowers, the top one open and heaped with fine tea leaves.", "All the painted chests stand open, with only a few loose leaves left in them.", 1.4),
"Teapot with a tail": ("A big shining golden teapot set with rubies, walking on four furry paws. The bushy tail of a raccoon dog sticks out behind.", "A sleepy raccoon dog sits there and scratches its ear, without any teapot.", .7),
"Cabinet of hundred drawers": ("A tall wooden medicine cabinet with a hundred little drawers, dried roots and healing herbs sticking out of them.", "All the little drawers hang open, and they are empty.", 1.9),
"Dragon that scares guards": ("A long red paper festival dragon on trestles, its huge mouth wide open. Two eastern palace guards tremble on their knees before it.", "The paper dragon stands there alone. Two spears, two helmets and one lost boot lie before it.", 1.5),
"Wild firework wheel": ("A big firework wheel on a wooden post, spinning madly and spitting long jets of fire and sparks.", "The wheel stands still on its post, burnt black, without a spark.", 2.0),
"Shouting lantern": ("A round red paper lantern on a wooden post with an angry, glowing face, its paper mouth wide open in a scream.", "The lantern on its post is dark, its paper eyes and mouth shut.", 1.7),
"Fan dancer": ("A smiling elf woman in flowing red silk, whirling in a dance. She slashes with two open fans edged with sharp knives.", "She bows gracefully with empty hands, both fans on the ground.", None),
"Locked street gate": ("A red wooden double gate between two posts, with a little tiled roof. A big brass lock shaped like a fish holds it shut.", "Both halves of the gate stand wide open, the brass fish hanging loose from one of them.", 2.1),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Lonely chair bearer": ('A strong wolfkin man in his prime, sitting on the front pole of a red sedan chair as high as a man. He smiles hopefully and points at its empty back poles.', 'A strong wolfkin man in his prime stands beside the same red sedan chair, which is as high as he is, with a big smile, stretching his arms, a bag on his back.', None),
 "Masked assassin": ('A masked woman in black eastern clothes, her dark hair in a high ponytail, sitting on a stool and dripping green poison on long needles. Beside her stands a giant red paper lantern.', 'A woman with dark hair in a high ponytail is stuck in a giant red paper lantern. Her sour face, unmasked, looks out at the top and her roped hands at the bottom.', 1.2),
}
