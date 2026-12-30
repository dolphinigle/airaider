# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Lantern arch": "Two bent, mossy old trees that have grown together into a high arch, dozens of tiny lanterns hanging in their branches. Ferns and red mushrooms at their roots.",
"Street of little doors": "A row of thick mossy tree trunks with little painted doors, round windows and smoking chimneys in them. Tiny steps, benches and flower boxes.",
"Fairy washing lines": "A light wood of white birches, silver threads running from trunk to trunk, hung with hundreds of tiny shirts and dresses in bright silk. Tiny baskets and tubs.",
"Brook of tiny mills": "A clear brook between ferns and mossy stones, with a row of tiny wooden water mills, bridges and landing stages, none of them higher than a knee.",
"Fairy ring": "A round clearing among old mossy trees, with a wide ring of fat red mushrooms with white spots, the grass inside it trampled flat.",
"Sunken lane": "A narrow old lane between two high banks of dark earth and tangled roots, with a tiny lit window in every hole. Ferns and ivy hang over the edges.",
"Bog of wrong signposts": "A black bog with a crowd of crooked wooden signposts in it, their blank arrows all pointing straight into the water. Dead stumps, reeds and tufts of moss.",
"Tavern under the roots": ("A wide earth cave under a giant tree, made into a tavern between its thick roots. Tiny tables, acorn cups, little barrels and a bar cut from a log.", "tiny lanterns hanging from the roots"),
"Hollow tree of keys": ("The inside of a giant hollow tree, as high as a tower, its brown wood worn smooth. Thousands of stolen keys of iron, brass and gold hang on long threads.", "little lanterns among the keys"),
"Bluebell hollow": "A round hollow filled with softly glowing bluebells, under old beeches with pale, smooth trunks. Ferns and mossy roots.",
"Fairy courtroom": "A forest clearing with a half circle of high judges' seats carved into tall tree stumps. An empty cage of thorns stands in its middle, among carved wooden railings and hanging lanterns.",
"Great fairy tree": "An enormous old oak as wide as a castle, with hundreds of lit windows, carved balconies and winding stairs around its trunk. Rope bridges and lanterns in its branches.",
}
C = {
"Leprechaun with gold": ("A little old man with a red beard, a green coat and a buckled hat, hammering at a shoe on his knee. Beside him stands a black pot full of gold.", "He sits there with folded arms and a grumpy face, and the pot beside him is empty.", .6),
"Box tied to a stump": ("A small iron treasure box with a golden lock on a flat tree stump, tied down with hundreds of silver threads and tiny pegs.", "Only loose silver threads and tiny pegs are left on the stump.", .7),
"Man with a donkey's head": ("A strong man in a weaver's apron with the grey head of a donkey, sitting on a log and staring sadly at a carrot in his hand.", "He sits on the log with his own handsome human face again, laughing and feeling his ears.", None),
"Fairy key thief": ("A smug fairy with brown moth wings, a grown woman in a dark, close-fitting dress, sitting on a thick root and threading stolen keys on a long string.", "She sits there sulking, her wrists in iron cuffs, her long string of keys wound around her from shoulders to waist.", None),
"Mushroom with golden dust": ("A beautiful tall mushroom, its cap thick with glittering gold dust, a little heap of gold already under it.", "The mushroom hangs its cap, grey and dry, without a speck of gold.", 1.0),
"Basket of fairy laundry": ("A big wicker basket heaped with hundreds of tiny silk shirts and dresses in bright colours, none of them bigger than a hand.", "The wicker basket is empty except for one tiny striped sock.", .6),
"Beetles with a golden coach": ("Six shining green beetles as big as cats, harnessed to a little golden coach with curtained windows.", "The six beetles sit together in a row without a harness, and the golden coach is gone.", .55),
"Healing fairy": ("A kind fairy with leaf-green wings, a grown woman in a white apron, sitting on a big mushroom with a bag of white bandages on her knees.", "She sits on the mushroom with a contented smile, her empty bag folded beside her.", None),
"Wolf in a silver net": ("A huge grey wolf caught in a silver net, looking up for help. A torn fairy helmet lies between its paws.", "The wolf stands free and proud with one paw on the torn helmet, the silver net in shreds behind it.", .9),
"Bog light": ("A crooked dead branch, standing upright in a clump of peat, with a sly little face of blue flame on its tip. It spits a stream of balls of blue fire.", "Only a thin thread of smoke rises from the tip of the dead branch.", 1.4),
"Fairy with acorn soldiers": ("A stern fairy man in a long green coat, sprinkling silver dust on three giant acorns, which already have arms, legs and sharp little spears.", "Three plain little acorns lie at his feet, and he shakes his empty bag upside down.", None),
"Boxing hare": ("A brown hare as tall as a person, standing on its hind legs and punching hard with both front paws.", "The big hare sits on the ground with its paws down and its long ears hanging.", 1.1),
"Much too small door": ("A thick, high wall of woven branches between two tree trunks, with only one door in it, a painted one no higher than a knee.", "Above the little door there is now an opening in the woven wall, as high as a person.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man with a donkey's head": ("A strong woman in a plain dress and a weaver's apron with the grey head of a donkey, sitting on a log and staring sadly at a carrot in her hand.", "A strong woman in a plain dress and a weaver's apron sits on a log with her own beautiful human face again, chestnut hair falling loose, laughing and feeling her ears.", None),
 "Fairy key thief": ('A fairy man with brown moth wings, grown up, smug and handsome, in a dark, close-fitting doublet and hose, sitting on a thick root and threading stolen keys on a long string.', 'A fairy man with brown moth wings, in a dark doublet and hose, sits there sulking, his wrists in iron cuffs, his long string of keys wound around him from shoulders to waist.', None),
}
